import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/chat.mjs';
import { runAgent, checkedAction, TOOLS, AGENT_SYSTEM, isSubstantive } from '../api/_agent.mjs';
import { buildIndex } from '../src/expert.mjs';

const json = (data, status = 200) => ({ ok: status < 400, status, json: async () => data });
const toolCall = (id, name, args) => ({ id, type: 'function', function: { name, arguments: JSON.stringify(args) } });

// Faux fournisseur : chaque appel au modèle renvoie la réponse suivante du scénario ; UniProt et PubMed sont simulés.
function scenario(steps, seen = { model: [], urls: [] }) {
  let i = 0;
  return async (url, init) => {
    seen.urls.push(url);
    if (url.startsWith('https://api.mistral.ai')) { seen.model.push(JSON.parse(init.body)); return json({ choices: [{ message: steps[i++] }] }); }
    if (url.includes('rest.uniprot.org/uniprotkb/search')) return json({ results: [{ primaryAccession: 'P49286', entryType: 'UniProtKB reviewed (Swiss-Prot)', proteinDescription: { recommendedName: { fullName: { value: 'Melatonin receptor type 1B' } } }, genes: [{ geneName: { value: 'MTNR1B' } }], organism: { scientificName: 'Homo sapiens' }, sequence: { length: 362 }, comments: [{ commentType: 'FUNCTION', texts: [{ value: 'High affinity receptor for melatonin.' }] }] }] });
    if (url.includes('rest.uniprot.org/uniprotkb/P49286.json')) return json({ primaryAccession: 'P49286', entryType: 'UniProtKB reviewed (Swiss-Prot)', proteinDescription: { recommendedName: { fullName: { value: 'Melatonin receptor type 1B' } } }, organism: { scientificName: 'Homo sapiens' }, sequence: { length: 362, molWeight: 40188 }, comments: [{ commentType: 'FUNCTION', texts: [{ value: 'Involved in circadian rhythm.' }] }], keywords: [{ name: 'G-protein coupled receptor' }] });
    if (url.includes('europepmc')) return json({ resultList: { result: [{ pmid: '123', title: 'Melatonin and &lt;i&gt;sleep&lt;/i&gt;', pubYear: '2020', journalInfo: { journal: { title: 'J Sleep' } }, abstractText: 'Résumé.' }] } });
    if (url.includes('esearch.fcgi')) return json({ esearchresult: { idlist: ['123'] } });
    if (url.includes('esummary.fcgi')) return json({ result: { 123: { title: 'Melatonin and sleep', source: 'J Sleep', pubdate: '2020 Jan' } } });
    return json({}, 404);
  };
}

test('agent : cherche, lit la fiche, charge et joue, puis répond', async () => {
  const seen = { model: [], urls: [] };
  const fetchImpl = scenario([
    { content: '', tool_calls: [toolCall('a1', 'chercher_proteines', { requete: 'melatonin receptor', organisme: 'Homo sapiens' }), toolCall('a2', 'chercher_publications', { requete: 'melatonin receptor sleep' })] },
    { content: '', tool_calls: [toolCall('b1', 'fiche_proteine', { accession: 'P49286' }), toolCall('b2', 'charger_proteine', { accession: 'p49286', nom: 'MT2' }), toolCall('b3', 'ecouter', { action: 'jouer' })] },
    { content: 'J’ai chargé le **récepteur MT2** et lancé l’écoute.' },
  ], seen);
  const r = await runAgent({ question: 'Fais-moi écouter une protéine du sommeil', state: 'page=chat', index: buildIndex([]), fetchImpl, key: 'k', models: ['m'] });
  assert.match(r.text, /MT2/);
  assert.deepEqual(r.ops, [{ type: 'charger_proteine', accession: 'P49286', nom: 'MT2' }, { type: 'ecouter', action: 'jouer' }]);
  assert.equal(r.candidates[0].accession, 'P49286');
  assert.deepEqual(r.references[0], { title: 'Melatonin and sleep', journal: 'J Sleep', year: '2020', url: 'https://pubmed.ncbi.nlm.nih.gov/123/' });
  assert.ok(seen.model[1].messages.some((m) => m.role === 'tool' && m.content.includes('Résumé.')), 'le résumé est donné au modèle');
  assert.equal(r.steps.length, 3);
  assert.match(r.steps[2].label, /Fiche UniProt lue/);
  const first = seen.model[0];
  assert.equal(first.tool_choice, 'any', 'au moins un outil au premier tour');
  assert.equal(seen.model[1].tool_choice, 'auto');
  assert.ok(first.tools.length === TOOLS.length);
  assert.match(first.messages[1].content, /page=chat/);
  const second = seen.model[1];
  assert.ok(second.messages.some((m) => m.role === 'tool' && m.tool_call_id === 'a1' && m.content.includes('P49286')));
});

test('agent : actions validées, arguments invalides refusés', () => {
  assert.equal(checkedAction('charger_proteine', { accession: 'pas une accession' }), null);
  assert.equal(checkedAction('ecouter', { action: 'danser' }), null);
  assert.deepEqual(checkedAction('regler', { tempo: 90, table: 'B', inutile: 1 }), { type: 'regler', tempo: 90, table: 'B' });
  assert.equal(checkedAction('regler', {}), null);
  assert.deepEqual(checkedAction('rappel', { moment: 'soir', heure: '9:30' }), { type: 'rappel', moment: 'soir', heure: '09:30', actif: true });
  assert.equal(checkedAction('exporter', { format: 'exe' }), null);
});

test('agent : le prompt ne ramène plus tout au brevet et demande d’agir avec les outils', () => {
  assert.match(AGENT_SYSTEM, /n'est qu'une source parmi d'autres/);
  assert.match(AGENT_SYSTEM, /outils d'action/);
  assert.match(AGENT_SYSTEM, /Aucun conseil médical/);
});

test('agent : dernier tour sans outils pour forcer une réponse', async () => {
  const loop = { content: '', tool_calls: [toolCall('x', 'chercher_documents', { requete: 'table B' })] };
  const seen = { model: [], urls: [] };
  const r = await runAgent({ question: 'table B ?', index: buildIndex([{ id: 'd', label: 'Doc', text: 'TABLE B\nLa table B est le miroir de la table A.' }]), fetchImpl: scenario([loop, loop, loop, loop, { content: 'Le miroir de la A.' }], seen), key: 'k', models: ['m'] });
  assert.equal(r.text, 'Le miroir de la A.');
  assert.equal(seen.model.at(-1).tool_choice, 'none');
  assert.ok(r.sources.length > 0);
});

test('API : mode agent renvoie ops et étapes ; échec rapide → réponse classique', async () => {
  const saved = { ...process.env };
  Object.assign(process.env, { MISTRAL_API_KEY: 'k'.repeat(12), CHAT_ACCESS_CODE: 'code-test' });
  const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(code) { this.code = code; return this; }, json(data) { this.body = data; return this; } };
  const req = (body) => ({ method: 'POST', headers: { host: 'site.test', origin: 'https://site.test', 'content-type': 'application/json', 'x-access-code': 'code-test', 'x-forwarded-for': '9.9.9.' + Math.floor(Math.random() * 250) }, body });
  await handler(req({ mode: 'agent', question: 'Règle le tempo à 90', state: 'page=studio', history: [{ role: 'assistant', content: 'Bonjour' }] }), res, { fetchImpl: scenario([{ content: '', tool_calls: [toolCall('t', 'regler', { tempo: 90 })] }, { content: 'Tempo réglé à 90.' }]) });
  assert.equal(res.code, 200);
  assert.equal(res.body.agent, true);
  assert.deepEqual(res.body.ops, [{ type: 'regler', tempo: 90 }]);
  // Le fournisseur refuse les outils (400) : repli sur la réponse classique.
  let n = 0;
  await handler(req({ mode: 'agent', question: 'Que dit le brevet ?' }), res, { fetchImpl: async (url, init) => { n++; const b = JSON.parse(init?.body || '{}'); return b.tools ? json({}, 400) : json({ choices: [{ message: { content: 'Réponse classique' } }] }); } });
  assert.equal(res.code, 200);
  assert.equal(res.body.text, 'Réponse classique');
  assert.ok(!res.body.agent);
  process.env = saved;
});

test('agent : salutations sans outil obligatoire, vraies questions vérifiées', () => {
  for (const q of ['Bonjour', 'Merci beaucoup !', 'Salut, ça va ?', 'ok']) assert.equal(isSubstantive(q), false, q);
  for (const q of ['Pourquoi la table B serait-elle inhibitrice ?', 'Bonjour, à quoi sert le collagène ?', 'Passe en table B, 90 BPM']) assert.equal(isSubstantive(q), true, q);
});

test('agent : comparaison entre espèces par gène puis par nom (insuline de souris = Ins1/Ins2)', async () => {
  const { comparerEspeces, latinName } = await import('../api/_agent.mjs');
  assert.equal(latinName('souris'), 'Mus musculus');
  assert.equal(latinName('chez la souris'), 'Mus musculus');
  const human = 'MALWMRLLPLLALLALWGPDPAAAFVNQHLCGSHLVEALYLVCGERGFFYTPKTRREAEDLQVGQVELGGGPGAGSLQPLALEGSLQKRGIVEQCCTSICSLYQLENYCN';
  const mouse = 'MALLVHFLPLLALLALWEPKPTQAFVKQHLCGPHLVEALYLVCGERGFFYTPKSRREVEDPQVEQLELGGSPGDLQTLALEVARQKRGIVDQCCTSICSLYQLENYCN';
  const queries = [];
  const fetchImpl = async (url) => {
    if (url.endsWith('P01308.json')) return json({ primaryAccession: 'P01308', entryType: 'UniProtKB reviewed (Swiss-Prot)', proteinDescription: { recommendedName: { fullName: { value: 'Insulin' } } }, genes: [{ geneName: { value: 'INS' } }], organism: { scientificName: 'Homo sapiens' }, sequence: { value: human, length: human.length } });
    const q = new URL(url).searchParams.get('query'); queries.push(q);
    if (q.includes('gene_exact')) return json({ results: [] });
    return json({ results: [{ primaryAccession: 'P01326', entryType: 'UniProtKB reviewed (Swiss-Prot)', proteinDescription: { recommendedName: { fullName: { value: 'Insulin-2' } } }, genes: [{ geneName: { value: 'Ins2' } }], organism: { scientificName: 'Mus musculus' }, sequence: { value: mouse, length: mouse.length } }] });
  };
  const r = await comparerEspeces({ accession: 'P01308', organisme: 'souris' }, fetchImpl);
  assert.match(queries[0], /gene_exact:"INS"/);
  assert.match(queries[1], /protein_name:"Insulin"/);
  assert.equal(r.homologue.accession, 'P01326');
  assert.ok(r.alignement.identite_pct > 70 && r.alignement.identite_pct < 100, String(r.alignement.identite_pct));
  assert.ok(r.melodie_table_A.notes_identiques_pct >= r.alignement.identite_pct, 'des acides aminés différents peuvent porter la même note');
});
