import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {TABLE_A,TABLE_B,TABLE_US_A,TABLE_US_B,DEFAULT_SETTINGS,frequency,parseFasta,generate,createProject,readProject,midiBytes,wavBytes,csvFor,uniprotRecord,periodicity} from '../src/engine.mjs';
const raw=JSON.parse(await readFile(new URL('../data/uniprot/P49286.json',import.meta.url)));
const protein=uniprotRecord(raw,'2026-10-03T19:25:00Z');
const short={name:'Test',sequence:'MSENGSFANC',features:[],source:'test'};
test('Tables françaises et variantes US : valeurs historiques distinctes',()=>{assert.deepEqual([...('GASPVTC LIND QKEM HFRYW'.replaceAll(' ',''))].map(a=>TABLE_A[a]),[57,60,64,65,65,65,65,67,67,67,67,69,69,69,69,70,71,72,72,74]);assert.equal(TABLE_B.G,77);assert.equal(TABLE_B.A,74);assert.equal(TABLE_B.R,62);assert.equal(TABLE_B.W,60);assert.equal(TABLE_US_A.R,73);assert.equal(TABLE_US_A.W,75);assert.equal(TABLE_US_B.G,78);assert.equal(TABLE_US_B.A,75);for(const a of Object.keys(TABLE_A))assert.equal(TABLE_A[a]+TABLE_B[a],134);});
test('Tempérament, octave et diapason sont explicites',()=>{assert.equal(frequency(57),220);assert.equal(frequency(69),440);assert.equal(frequency(81),880);assert.equal(frequency(69,432),432);});
test('Le snapshot réel MT2 conserve sa version et ses 362 résidus',()=>{assert.equal(protein.accession,'P49286');assert.equal(protein.taxonId,9606);assert.equal(protein.sequenceVersion,1);const r=generate(protein);assert.equal(r.notes.length,362);assert.equal(r.duration,90.5);assert.deepEqual(r.notes.slice(0,10).map(n=>n.midi),[69,64,69,67,57,64,71,60,67,65]);assert.equal(r.notes.at(-1).position,362);});
test('Découpage inclusif conserve les indices et les notes du précurseur',()=>{const full=generate(protein),part=generate(protein,{start:12,end:28});assert.equal(part.notes.length,17);assert.equal(part.notes[0].position,12);assert.deepEqual(part.notes.map(n=>n.midi),full.notes.slice(11,28).map(n=>n.midi));});
test('FASTA multiple : deux séquences distinctes, en-têtes préservés',()=>{const records=parseFasta('>Un exemple\nmsa\n>Autre\nGGG\n');assert.deepEqual(records,[{name:'Un exemple',sequence:'MSA'},{name:'Autre',sequence:'GGG'}]);assert.throws(()=>parseFasta('>Empty'),/Aucune/);assert.throws(()=>parseFasta('MS1A'),/chiffres/);});
test('X et O restent sans note implicite ; aucun caractère n’est supprimé',()=>{for(const x of ['X','O'])assert.throws(()=>generate({sequence:'MA'+x}),new RegExp(x));assert.throws(()=>generate({sequence:'M-A'}),/chiffres/);assert.throws(()=>generate({sequence:'MA*'}),/chiffres/);assert.equal(generate({sequence:'XMAO'},{start:2,end:3}).fragment,'MA');});
test('U est documenté, B/Z/J restent ambigus et conservent leurs lettres',()=>{for(const table of ['historical-a','historical-b','us-a','us-b']){const r=generate({sequence:'UBZJ'},{table}),known=generate({sequence:'FDEL'},{table});assert.deepEqual(r.notes.map(n=>n.midi),known.notes.map(n=>n.midi));assert.equal(r.fragment,'UBZJ');assert.equal(r.issues.length,4);assert.ok(r.notes.every(n=>n.qualification));assert.match(csvFor(r),/Sélénocystéine/);}});
test('Motif rythmique et durées saisies gardent les temps exacts',()=>{let r=generate({sequence:'AAAA'},{rhythm:'pattern',pattern:'1 2',tempo:120,subdivision:.5});assert.deepEqual(r.notes.map(n=>n.duration),[.25,.5,.25,.5]);assert.equal(r.duration,1.5);r=generate({sequence:'AA'},{rhythm:'individual',durations:'.2 .7',tempo:80});assert.ok(Math.abs(r.duration-.9)<1e-9);assert.throws(()=>generate({sequence:'AAA'},{rhythm:'individual',durations:'1 2'}),/3 durées/);assert.throws(()=>generate(short,{rhythm:'pattern',pattern:'1 -1'}),/positifs/);});
test('Réglages malformés sont refusés, sans données musicales invalides',()=>{for(const settings of [{tempo:0},{start:0},{end:100},{start:4,end:2},{tuning:NaN},{table:'wrong'},{volume:2},{transpose:1.2}])assert.throws(()=>generate(short,settings));});
test('Projet JSON réimporté : source, convention, notes et réglages conservés',async()=>{const p=await createProject(protein,{start:12,end:35,table:'us-b',rhythm:'pattern',pattern:'1 2 1'},'Test');const q=await readProject(JSON.stringify(p));assert.equal(q.source.sequence,protein.sequence);assert.deepEqual(q.settings,p.settings);assert.deepEqual(q.notes,p.notes);assert.equal(q.source.importedFromProject,true);assert.match(q.method.source,/US2002/);assert.equal(q.method.midiMapping.G,78);await assert.rejects(readProject('{}'),/Format/);await assert.rejects(readProject('null'),/Format/);await assert.rejects(readProject('{bad'),/JSON/);const resaved=await createProject(q.source,q.settings,q.title);assert.equal((await readProject(JSON.stringify(resaved))).notes.length,24);});
test('Import refuse les altérations de séquence, provenance, table et événements',async()=>{const p=await createProject(short,{},'Contrôle intégrité');for(const mutate of [p=>p.source.sequence='WSENGSFANC',p=>p.source.accession='FAUX',p=>delete p.integrity]){const q=structuredClone(p);mutate(q);await assert.rejects(readProject(JSON.stringify(q)),/intégrité/);}for(const mutate of [p=>p.method.midiMapping.R=1,p=>p.method.residueEquivalents.U='A',p=>p.method.referenceA4Hz=432,p=>p.method.biologicalEfficacy='established']){const q=structuredClone(p);mutate(q);await assert.rejects(readProject(JSON.stringify(q)),/table/);}for(const mutate of [p=>p.notes[0].midi=1,p=>p.notes[0].time=.05,p=>p.notes[0].name='Do0',p=>p.notes[0].qualification='Erreur',p=>p.settings.tempo=130]){const q=structuredClone(p);mutate(q);await assert.rejects(readProject(JSON.stringify(q)),/notes ou durées/);}});
function decodeMidi(bytes){const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);assert.equal(new TextDecoder().decode(bytes.slice(0,4)),'MThd');assert.equal(v.getUint32(4),6);const ppq=v.getUint16(12);assert.equal(v.getUint32(18),bytes.length-22);let i=22,tick=0,tempo=500000;const on=[],off=[];const vlq=()=>{let n=0,b;do{b=bytes[i++];n=n*128+(b&127);}while(b&128);return n;};while(i<bytes.length){tick+=vlq();const status=bytes[i++];if(status===0xff){const type=bytes[i++],len=vlq();if(type===0x51)tempo=bytes[i]*65536+bytes[i+1]*256+bytes[i+2];i+=len;}else if(status===0xc0){i++;}else{const pitch=bytes[i++],velocity=bytes[i++];(status===0x90&&velocity?on:off).push({tick,pitch});}}return {on,off,ppq,tempo,endTick:tick};}
test('MIDI parsé indépendamment : notes, durées et durée finale concordent',()=>{const r=generate(short,{tempo:137,rhythm:'pattern',pattern:'1 2 0.5'});const m=decodeMidi(midiBytes(r));assert.equal(m.on.length,10);assert.deepEqual(m.on.map(n=>n.pitch),r.notes.map(n=>n.midi));for(let i=0;i<10;i++){assert.ok(Math.abs(m.on[i].tick/m.ppq*m.tempo/1e6-r.notes[i].time)<.001);assert.ok(Math.abs((m.off[i].tick-m.on[i].tick)/m.ppq*m.tempo/1e6-r.notes[i].gate)<.001);}assert.ok(Math.abs(m.endTick/m.ppq*m.tempo/1e6-r.duration)<.001);assert.throws(()=>midiBytes(generate(short,{tuning:432})),/440/);});
test('WAV : mono PCM16, fréquence réelle à 440 Hz et enveloppe bornée',async()=>{const bytes=await wavBytes(generate({sequence:'M'},{tempo:60,subdivision:1,articulation:1,timbre:'sine',volume:.4}));const v=new DataView(bytes.buffer);assert.equal(new TextDecoder().decode(bytes.slice(0,4)),'RIFF');assert.equal(v.getUint16(22,true),1);assert.equal(v.getUint32(24,true),22050);assert.equal(v.getUint16(34,true),16);assert.equal(v.getUint32(40,true),bytes.length-44);let crossings=0,prev=0,peak=0;for(let j=44;j<bytes.length;j+=2){const x=v.getInt16(j,true);peak=Math.max(peak,Math.abs(x));const sec=(j-44)/2/22050;if(sec>.1&&sec<.9&&prev<=0&&x>0)crossings++;prev=x;}assert.ok(Math.abs(crossings/.8-440)<2);assert.ok(peak<=6600);assert.ok(Math.abs((bytes.length-44)/2/22050-1.05)<.0001);});
test('CSV contient chaque événement sans perte de position',()=>{const r=generate(short,{start:2,end:6});const lines=csvFor(r).trim().split('\r\n');assert.equal(lines.length,6);assert.equal(lines[1].split(',')[0],'2');assert.equal(lines.at(-1).split(',')[0],'6');});
test('Exploration des répétitions est descriptive et bornée',()=>{const result=periodicity(generate({sequence:'MAMAMAMAMAMA'}).notes);assert.equal(result.find(x=>x.lag===2).ratio,1);assert.equal(result.find(x=>x.lag===1).ratio,0);assert.deepEqual(periodicity(generate({sequence:'MA'}).notes),[]);});

test('liaison : les notes consécutives de même hauteur fusionnent, sans changer la durée totale', async () => {
  const { generate } = await import('../src/engine.mjs');
  const record = { sequence: 'GGGGAA', name: 'test' };
  const plain = generate(record, { tempo: 120, subdivision: 0.5 });
  const tied = generate(record, { tempo: 120, subdivision: 0.5, tie: true });
  assert.equal(plain.notes.length, 6);
  assert.equal(tied.notes.length, 2);
  assert.equal(tied.notes[0].figure, 'blanche');
  assert.equal(tied.notes[0].residues, 'GGGG');
  assert.equal(tied.notes[1].figure, 'noire');
  assert.ok(Math.abs(tied.duration - plain.duration) < 1e-9);
  assert.ok(Math.abs(tied.notes[1].time - 1) < 1e-9);
  assert.equal(generate(record, { tempo: 120, subdivision: 0.5, tie: true, rhythm: 'individual', durations: '1 1 1 1 1 1' }).notes.length, 6);
});

test('table A : fréquences identiques à celles énoncées dans la vidéo pédagogique (La 440)', () => {
  const hz = (aa) => +frequency(TABLE_A[aa], 440).toFixed(1);
  assert.equal(hz('G'), 220);
  assert.equal(hz('A'), 261.6);
  assert.equal(hz('S'), 329.6);
  for (const aa of 'PVTC') assert.equal(hz(aa), 349.2);
  for (const aa of 'LIND') assert.equal(hz(aa), 392);
  for (const aa of 'QKEM') assert.equal(hz(aa), 440);
  assert.equal(hz('H'), 466.2);
  assert.equal(hz('F'), 493.9);
  for (const aa of 'RY') assert.equal(hz(aa), 523.3);
  assert.equal(hz('W'), 587.3);
  assert.equal(+frequency(TABLE_B.G, 440).toFixed(1), 698.5);
});

test('période : une suite de 8 notes répétée est retrouvée, un bruit sans structure ne donne rien', async () => {
  const { detectPeriod, suggestPattern, PATENT_COLORS } = await import('../src/engine.mjs');
  const cell = [60, 64, 67, 65, 69, 62, 71, 60];
  const periodic = Array.from({ length: 96 }, (_, i) => ({ midi: cell[i % 8] }));
  assert.equal(detectPeriod(periodic).period, 8);
  let seed = 7;
  const noise = Array.from({ length: 96 }, () => { seed = (seed * 1103515245 + 12345) % 2147483648; return { midi: 55 + (seed % 17) }; });
  assert.equal(detectPeriod(noise), null);
  assert.equal(detectPeriod(periodic.slice(0, 10)), null);
  assert.deepEqual(suggestPattern(8), [1, 1, 1, 1, 1, 1, 2, 4]);
  assert.deepEqual(suggestPattern(5), [1, 1, 1, 1, 2]);
  assert.equal(Object.keys(PATENT_COLORS).length, 21);
  assert.equal(PATENT_COLORS.W[0], 'violet');
  assert.equal(PATENT_COLORS.P[1], PATENT_COLORS.C[1]);
});

test('phrasé du brevet : cellule 1-1-1-1-1-1-2-4, mesure 6/8, temps forts, cadences, tempo suggéré', async () => {
  const { generate, patentPhrase, patentTimbre, midiBytes } = await import('../src/engine.mjs');
  const cytC = 'GDVEKGKKIFVQKCAQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGYSYTAANKNKGIIWGEDTLMEYLENPKKYIPGTKMIFVGIKKKEERADLIAYLKKATNE';
  const r = generate({ sequence: cytC, name: 'cytochrome c' }, { rhythm: 'brevet', subdivision: 0.25, tempo: 90 });
  assert.equal(r.phrase.period, 8);
  assert.equal(r.phrase.meter, '6/8');
  assert.deepEqual(r.phrase.cell, [1, 1, 1, 1, 1, 1, 2, 4]);
  const unit = 60 / 90 * 0.25;
  assert.ok(Math.abs(r.notes[7].duration - 4 * unit) < 1e-9 || r.notes[7].cadence);
  assert.ok(r.notes[0].measureStart && r.notes[8].measureStart);
  assert.ok(r.notes[0].velocity > r.notes[1].velocity);
  const gg = r.notes.findIndex((n, i) => i > 0 && n.aa === 'G' && r.notes[i - 1].aa === 'G');
  assert.ok(gg > 0 && r.notes[gg].cadence, 'la cadence G-G doit être marquée');
  assert.ok(r.notes[gg].duration >= 2 * unit - 1e-9, 'la note de cadence doit être allongée');
  assert.ok(r.phrase.tempoSuggestion >= 60 && r.phrase.tempoSuggestion <= 120);
  // Inhibition : les suites de R/Y forment les cadences.
  const inh = patentPhrase([60, 62, 72, 72, 65], ['A', 'G', 'R', 'Y', 'V'], { table: 'historical-b', period: 4 });
  assert.deepEqual(inh.cadences, [3]);
  // Période choisie par l'utilisateur.
  assert.equal(generate({ sequence: cytC, name: 'c' }, { rhythm: 'brevet', period: 5 }).phrase.period, 5);
  assert.throws(() => generate({ sequence: cytC, name: 'c' }, { rhythm: 'brevet', period: 1 }), /Période/);
  // MIDI : vélocités des temps forts et faibles.
  const midi = midiBytes(r);
  assert.ok(midi.includes(80) && midi.includes(61));
  // Timbre : le brevet annonce pour le cytochrome c une tonalité de la et un timbre d'orgue.
  const timbre = r.timbre;
  assert.equal(timbre.tonicName, 'La');
  assert.match(timbre.label, /orgue/);
  assert.equal(timbre.partials.length, 8);
  assert.equal(timbre.partials[0][1], 1);
  assert.equal(patentTimbre([]), null);
});

test('sens inverse : la séquence est lue de la fin vers le début, positions conservées', async () => {
  const { generate } = await import('../src/engine.mjs');
  const r = generate({ sequence: 'GASP', name: 't' }, { reverse: true });
  assert.deepEqual(r.notes.map((n) => n.aa).join(''), 'PSAG');
  assert.deepEqual(r.notes.map((n) => n.position), [4, 3, 2, 1]);
  assert.throws(() => generate({ sequence: 'GASP', name: 't' }, { reverse: 'oui' }), /booléenne/);
});

test('labo : poids par acide aminé, préréglages, séance d’écoute', async () => {
  const { generate, checkedWeights, WEIGHT_PRESETS, sessionResult } = await import('../src/engine.mjs');
  const rec = { sequence: 'GAWG', name: 't' };
  const base = generate(rec, { tempo: 120, subdivision: 0.5 });
  const heavy = generate(rec, { tempo: 120, subdivision: 0.5, weights: { W: 2 } });
  assert.ok(Math.abs(heavy.notes[2].duration - 2 * base.notes[2].duration) < 1e-9);
  assert.ok(Math.abs(heavy.notes[0].duration - base.notes[0].duration) < 1e-9);
  assert.equal(checkedWeights({ A: 1, G: 1 }), null);
  assert.throws(() => checkedWeights({ X: 2 }), /inconnu/);
  assert.throws(() => checkedWeights({ A: 9 }), /0,25 et 4/);
  assert.ok(WEIGHT_PRESETS.masse.weights.W > 1 && WEIGHT_PRESETS.masse.weights.G < 1);
  assert.ok(WEIGHT_PRESETS.codons.weights.M > WEIGHT_PRESETS.codons.weights.L);
  const s3 = sessionResult(base, 'x:3');
  assert.equal(s3.notes.length, 12);
  assert.ok(Math.abs(s3.duration - 3 * base.duration) < 1e-9);
  const t = sessionResult(base, 't:1.6');
  assert.equal(t.session.passes, 1);
  assert.ok(t.session.partial > 0);
  assert.ok(t.notes.every((n) => n.time + n.duration <= 1.6 + 1e-9));
});

test('facteurs par note (codons, rythme appliqué) : indexés par position, compatibles avec le sens inverse', async () => {
  const { generate } = await import('../src/engine.mjs');
  const rec = { sequence: 'GAWGA', name: 't' };
  const r = generate(rec, { start: 2, end: 4, noteFactors: [1, 3, 1] });
  assert.equal(r.notes[1].aa, 'W'); assert.ok(Math.abs(r.notes[1].duration - 3 * r.notes[0].duration) < 1e-9);
  const rev = generate(rec, { start: 2, end: 4, noteFactors: [1, 3, 1], reverse: true });
  assert.equal(rev.notes.find((n) => n.aa === 'W').duration, r.notes[1].duration);
  assert.throws(() => generate(rec, { noteFactors: [1, 2] }), /5 valeurs/);
});
