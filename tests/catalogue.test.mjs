import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {searchCatalogue,renderCatalogue} from '../src/catalogue.mjs';
import {ATLAS_TOPICS,ATLAS_PROTEINS,ATLAS_SOURCES} from '../src/catalogue-data.mjs';
import {generate} from '../src/engine.mjs';
import {renderApiculture} from '../src/apiculture.mjs';
import {APICULTURE} from '../src/data.mjs';
import {VEGETAL_RESEARCH,PLANT_PROTEINS} from '../src/vegetal-data.mjs';
import {renderVegetal} from '../src/vegetal.mjs';
test('Atlas : chaque sujet pointe vers des séquences et des sources utilisables',()=>{
 assert.equal(ATLAS_TOPICS.length,10);assert.equal(ATLAS_PROTEINS.length,14);
 for(const topic of ATLAS_TOPICS){assert.ok(topic.known&&topic.unknown);for(const id of topic.proteinIds){const p=ATLAS_PROTEINS.find(p=>p.accession===id);assert.ok(p);const r=generate(p,{});assert.equal(r.notes.length,p.sequence.length);}for(const id of topic.refs)assert.match(ATLAS_SOURCES.find(s=>s.id===id)?.url||'',/^https:\/\//);}
});
test('Végétal : les sources, les SHA et les fragments restent liés à la bonne espèce',()=>{
 assert.equal(VEGETAL_RESEARCH.sources.length,6);
 assert.equal(searchCatalogue(ATLAS_TOPICS,'','vegetal').length,3);
 assert.equal(searchCatalogue(ATLAS_TOPICS,'ERD10')[0].id,'vegetal_stress-hydrique');
 for(const p of PLANT_PROTEINS){assert.equal(p.taxonId,3702);assert.equal(createHash('sha256').update(p.sequence).digest('hex'),p.referenceSequenceSHA256);const result=generate(p,{});assert.equal(result.notes.length,p.sequence.length);}
 const rubisco=PLANT_PROTEINS.find(p=>p.accession==='P10797');assert.equal(rubisco.sequence.length,181);assert.equal(generate(rubisco,{start:55,end:181}).notes.length,127);
 for(const topic of VEGETAL_RESEARCH.dossiers){for(const id of topic.sources)assert.ok(VEGETAL_RESEARCH.sources.find(s=>s.id===id));for(const id of topic.accessions)assert.ok(PLANT_PROTEINS.find(p=>p.accession===id));}
 assert.deepEqual(VEGETAL_RESEARCH.dossiers.find(d=>d.id==='defenses').accessions,[]);
});
test('Végétal : les trois dossiers se rendent, les boutons chargent leurs séquences, les données sont échappées',()=>{
 for(const topic of VEGETAL_RESEARCH.dossiers){const html=renderVegetal({data:VEGETAL_RESEARCH,records:PLANT_PROTEINS,topic:topic.id},helpers);assert.ok(html.includes(escapeHTML(topic.observation)));assert.match(html,/data-plantload="P42759"/);assert.match(html,/data-plantload="P10797"/);}
 const data=structuredClone(VEGETAL_RESEARCH);data.dossiers[0].observation='<script>alert(1)</script>';const html=renderVegetal({data,records:PLANT_PROTEINS},helpers);assert.ok(!html.includes('<script>'));assert.match(html,/&lt;script&gt;/);
});
test('Catalogue : accents, gènes, identifiants, filtre abeille et absence de résultat',()=>{
 assert.equal(searchCatalogue(ATLAS_TOPICS,'collagene')[0].id,'collagene');assert.equal(searchCatalogue(ATLAS_TOPICS,'CYTOCHROME C')[0].id,'cytochrome_c');assert.equal(searchCatalogue(ATLAS_TOPICS,'INMT')[0].id,'dmt');assert.equal(searchCatalogue(ATLAS_TOPICS,'P99999')[0].id,'cytochrome_c');assert.equal(searchCatalogue(ATLAS_TOPICS,'','abeille').length,2);assert.equal(searchCatalogue(ATLAS_TOPICS,'DMT','abeille').length,0);assert.equal(searchCatalogue(ATLAS_TOPICS,'abcxyz').length,0);
});
test('Les sept séquences intégrées conservent SHA, version et longueur ; CYCS mature explicite',async()=>{
 const data=JSON.parse(await readFile(new URL('../data/catalogue/sequences.json',import.meta.url),'utf8'));
 for(const source of data.records){const p=ATLAS_PROTEINS.find(p=>p.accession===source.uniprot_accession);assert.equal(p.sequence.length,source.length_aa);assert.equal(createHash('sha256').update(p.sequence).digest('hex'),source.sha256_amino_acids);assert.equal(p.sequenceVersion,source.uniprot_sequence_version);}
 const cycs=ATLAS_PROTEINS.find(p=>p.gene==='CYCS');assert.equal(cycs.sequence.length,105);const mature=generate(cycs,{start:2,end:105});assert.equal(mature.notes.length,104);assert.equal(mature.notes[0].position,2);
});
const escapeHTML=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const helpers={esc:escapeHTML,external:(url,label)=>`<a href="${escapeHTML(url)}">${escapeHTML(label)}</a>`,button:(action,label,icon,cls,attrs='')=>`<button data-action="${escapeHTML(action)}" ${attrs}>${escapeHTML(label)}</button>`,pageHead:()=>'<h1>Rubrique</h1>'};
test('Rendus Atlas et Apiculture : textes échappés, données accessibles et branches complètes',()=>{
 const html=renderCatalogue({topics:ATLAS_TOPICS,proteins:ATLAS_PROTEINS,sources:ATLAS_SOURCES,query:'<script>',selected:'cytochrome_c'},helpers);assert.ok(!html.includes('<script>'));assert.match(html,/105 aa/);assert.match(html,/P99999/);
 for(const tab of ['dossiers','proteines','sources','explorer','sequences','publications'])assert.ok(renderApiculture({data:APICULTURE,seeds:ATLAS_PROTEINS,tab,query:''},helpers).length>5000);
 const all=renderApiculture({data:APICULTURE,seeds:ATLAS_PROTEINS,tab:'publications'},helpers);for(const s of APICULTURE.sources)assert.ok(all.includes(escapeHTML(s.titre)));
 const filtered=renderApiculture({data:APICULTURE,seeds:ATLAS_PROTEINS,tab:'publications',query:'<script>nomatch'},helpers);assert.ok(!filtered.includes('<script>'));assert.match(filtered,/Aucune publication/);
});
