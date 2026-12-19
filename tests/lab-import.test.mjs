import test from 'node:test';
import assert from 'node:assert/strict';
import {importLabProject} from '../src/lab-import.mjs';
import {readStudioProject} from '../src/project.mjs';

const labFixtureMap={G:57,A:60,Y:72,W:74};
const labFixtureNames=['Do','Do♯','Ré','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'];
async function fixture({rhythmMode='exact',rhythmUnit='seconds',pattern='0.5 1/2 0.75 1.25',mode='A'}={}) {
  const sequence='GAYW',sourceSequence='MSGAYWQ',start=3,end=6,bpm='98',unit='1.5',a4='442',gate='0.75';
  const values=pattern.split(' ').map(part=>part.includes('/')?part.split('/').map(Number).reduce((a,b)=>a/b):Number(part));
  let time=0;
  const notes=[...sequence].map((aa,index)=>{
    const midi=mode==='A'?labFixtureMap[aa]:134-labFixtureMap[aa];
    const value=values[rhythmMode==='repeat'?index%values.length:index];
    const duration=rhythmUnit==='seconds'?value:value*Number(unit)*60/Number(bpm);
    const note={index:index+1,aa,midi,name:labFixtureNames[midi%12]+(Math.floor(midi/12)-1),hz:Number(a4)*Math.pow(2,(midi-69)/12),start_s:time,interval_s:duration,sound_s:duration*Number(gate)};
    time+=duration;return note;
  });
  const encoder=new TextEncoder(),digest=await crypto.subtle.digest('SHA-256',encoder.encode(sequence));
  const sequence_sha256=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
  return {
    schema:'proteodie-lab-project-1',software_version:'4.3.0',created_at:'2026-10-04T10:30:00.000Z',
    header:'Essai · P12345 · Homo sapiens · 3-6',sequence,sequence_length:sequence.length,sequence_sha256,
    settings:{mode,bpm,unit,a4,gate,timbre:'pluck',volume:'0.08',rhythmMode,rhythmUnit,pattern},
    provenance:{provider:'Copie déclarée',accession:'P12345',organism:'Homo sapiens',taxon_id:9606,gene:'TEST1',source_length:sourceSequence.length,selected_start:start,selected_end:end,sequence_scope:'Fragment choisi explicitement',rhythm_provenance:'Rythme musical défini par les réglages ; pas de déduction biologique.'},
    notes,total_seconds:time,mapping_source:'https://patents.google.com/patent/EP0648275B1/fr',
    mapping_interpretation:'Approximation tempérée; allégation non vérifiée.',disclaimer:'Sonification de recherche.',
    source_record:{accession:'P12345',id:'TEST1_HUMAN',name:'Essai',genes:['TEST1'],organism:'Homo sapiens',taxon:9606,sequence:sourceSequence,length:sourceSequence.length,reviewed:false,entryType:'Copie déclarée',features:[],source:{provider:'Copie locale',source_url:'https://example.invalid/source',retrieved_date:'2026-10-04',sequence_version:1}}
  };
}

test('Importe les événements Lab exacts en conservant table A, fréquences, gate et positions',async()=>{
  const original=await fixture(),project=await importLabProject(JSON.stringify(original));
  assert.equal(project.settings.table,'historical-a');
  assert.equal(project.settings.start,3);assert.equal(project.settings.end,6);
  assert.equal(project.settings.tuning,442);assert.equal(project.settings.articulation,0.75);
  assert.equal(project.settings.volume,0.08);assert.equal(project.settings.transpose,0);
  assert.equal(project.settings.rhythm,'individual');
  assert.deepEqual(project.notes.map(note=>({position:note.position,aa:note.aa,midi:note.midi,frequency:note.frequency,time:note.time,duration:note.duration,gate:note.gate})),original.notes.map(note=>({position:note.index+2,aa:note.aa,midi:note.midi,frequency:note.hz,time:note.start_s,duration:note.interval_s,gate:note.sound_s})));
  assert.equal(project.listening.profile,'velours');
  assert.match(project.migration,/resynthétisé par Protéodie Studio/);
  assert.match(project.migration,/différer du rendu Lab original/);
  assert.deepEqual(project.source.sourceOriginale,original);
  const reopened=await readStudioProject(JSON.stringify(project));
  assert.equal(reopened.migration,project.migration);
});

test('Convertit les motifs répétés en temps vers des durées individuelles exactes',async()=>{
  const original=await fixture({rhythmMode:'repeat',rhythmUnit:'beats',pattern:'1/2 2'});
  const project=await importLabProject(original);
  assert.equal(project.settings.rhythm,'individual');
  assert.deepEqual(project.notes.map(note=>note.duration),[0.45918367346938777,1.836734693877551,0.45918367346938777,1.836734693877551]);
  assert.deepEqual(project.notes.map(note=>note.time),original.notes.map(note=>note.start_s));
  assert.deepEqual(project.notes.map(note=>note.gate),original.notes.map(note=>note.sound_s));
});

test('Conserve la table B française et adapte la sinusoïde au profil Référence',async()=>{
  const original=await fixture({mode:'B',pattern:'1 1 1 1'});
  original.settings.timbre='sine';
  const project=await importLabProject(original);
  assert.equal(project.settings.table,'historical-b');
  assert.equal(project.notes[0].midi,77);
  assert.equal(project.listening.profile,'reference');
  assert.match(project.migration,/profil Lab « sine » a été adapté à « Référence pure »/);
});

test('Refuse les empreintes, fragments et événements Lab incohérents',async()=>{
  const base=await fixture();
  const badHash=structuredClone(base);badHash.sequence_sha256='0'.repeat(64);
  await assert.rejects(importLabProject(badHash),/empreinte SHA-256/);
  const badProvenance=structuredClone(base);badProvenance.provenance.selected_start=2;
  await assert.rejects(importLabProject(badProvenance),/fragment Lab ne correspond pas/);
  const badEvent=structuredClone(base);badEvent.notes[2].start_s+=0.01;
  await assert.rejects(importLabProject(badEvent),/Début de l’événement 3 incohérent/);
  const badSource=structuredClone(base);badSource.source_record.source.sequence_sha256='0'.repeat(64);
  await assert.rejects(importLabProject(badSource),/séquence source Lab ne correspond pas/);
});
