import {createStudioProject} from './project.mjs';

const labMaximumBytes=5_000_000;
const labMaximumSequence=5_000;
const labMaximumSourceSequence=30_000;
const labMap=Object.freeze({G:57,A:60,S:64,P:65,V:65,T:65,C:65,L:67,I:67,N:67,D:67,Q:69,K:69,E:69,M:69,H:70,F:71,U:71,R:72,Y:72,W:74});
const labNoteNames=Object.freeze(['Do','Do♯','Ré','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si']);
const labMappingSource='https://patents.google.com/patent/EP0648275B1/fr';

function labObject(value,label) {
  if(!value||typeof value!=='object'||Array.isArray(value))throw new Error(`${label} absent ou invalide.`);
  return value;
}
function labFinite(value,label,min=-Infinity,max=Infinity) {
  const number=Number(value);
  if(!Number.isFinite(number)||number<min||number>max)throw new Error(`${label} invalide.`);
  return number;
}
function labInteger(value,label,min,max) {
  if(!Number.isInteger(value)||value<min||value>max)throw new Error(`${label} invalide.`);
  return value;
}
function labClose(actual,expected,label) {
  if(typeof actual!=='number'||!Number.isFinite(actual)||Math.abs(actual-expected)>1e-8*Math.max(1,Math.abs(expected)))throw new Error(`${label} incohérent dans le projet Lab.`);
}
function labParse(input) {
  let parsed;
  if(typeof input==='string') {
    if(new TextEncoder().encode(input).byteLength>labMaximumBytes)throw new Error('Projet Lab trop volumineux (5 Mo maximum).');
    try{parsed=JSON.parse(input);}catch{throw new Error('Le fichier Lab n’est pas un JSON valide.');}
  } else {
    try {
      const serialized=JSON.stringify(input);
      if(typeof serialized!=='string'||new TextEncoder().encode(serialized).byteLength>labMaximumBytes)throw new Error('Projet Lab trop volumineux (5 Mo maximum).');
      parsed=JSON.parse(serialized);
    } catch(error) {
      if(error instanceof Error&&error.message==='Projet Lab trop volumineux (5 Mo maximum).')throw error;
      throw new Error('Le projet Lab doit être un objet JSON valide.');
    }
  }
  return labObject(parsed,'Projet Lab');
}
function labRhythmValues(pattern) {
  if(typeof pattern!=='string'||!pattern.trim())throw new Error('Motif rythmique Lab absent ou invalide.');
  const tokens=pattern.trim().split(/[\s;,]+/).filter(Boolean);
  if(!tokens.length||tokens.length>labMaximumSequence)throw new Error('Motif rythmique Lab invalide.');
  return tokens.map(token=>{
    let value;
    if(/^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/.test(token)) {
      const [numerator,denominator]=token.split('/').map(Number);
      if(denominator===0)throw new Error('Fraction rythmique Lab invalide.');
      value=numerator/denominator;
    } else if(/^\d+(?:\.\d+)?$/.test(token))value=Number(token);
    else throw new Error(`Durée Lab invalide : ${token}.`);
    if(!Number.isFinite(value)||value<0.02||value>64)throw new Error(`Durée Lab hors limites : ${token}.`);
    return value;
  });
}
async function labHash(text) {
  if(!globalThis.crypto?.subtle)throw new Error('Impossible de vérifier l’empreinte Lab dans cet environnement.');
  const digest=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
}
function labValidateSource(project,sequence) {
  const source=labObject(project.source_record,'Enregistrement source Lab');
  if(typeof source.sequence!=='string'||!source.sequence.length||source.sequence.length>labMaximumSourceSequence||!/^[A-Z]+$/.test(source.sequence))throw new Error('La séquence source Lab est absente, trop longue ou mal formée.');
  if(source.length!==undefined&&source.length!==source.sequence.length)throw new Error('La longueur déclarée de la source Lab ne correspond pas à sa séquence.');
  if(typeof source.name!=='string'||!source.name.trim()||typeof source.accession!=='string'||typeof source.organism!=='string')throw new Error('Les identifiants textuels de la source Lab sont incomplets.');
  if(source.taxon!==null&&source.taxon!==undefined&&!Number.isInteger(source.taxon))throw new Error('Le taxon de la source Lab est invalide.');
  labObject(source.source,'Métadonnées de source Lab');
  if(!Array.isArray(source.genes)||source.genes.some(gene=>typeof gene!=='string')||!Array.isArray(source.features))throw new Error('Les annotations de la source Lab sont incomplètes.');
  const provenance=labObject(project.provenance,'Provenance Lab');
  const start=labInteger(provenance.selected_start,'Début du fragment Lab',1,source.sequence.length);
  const end=labInteger(provenance.selected_end,'Fin du fragment Lab',start,source.sequence.length);
  if(source.sequence.slice(start-1,end)!==sequence)throw new Error('Le fragment Lab ne correspond pas aux positions déclarées dans sa source.');
  if(provenance.source_length!==undefined&&provenance.source_length!==source.sequence.length)throw new Error('La longueur source déclarée dans la provenance Lab est incohérente.');
  if(provenance.accession!==undefined&&provenance.accession!==(source.accession||''))throw new Error('L’accession de la provenance Lab ne correspond pas à la source.');
  if(provenance.organism!==undefined&&provenance.organism!==source.organism)throw new Error('L’organisme de la provenance Lab ne correspond pas à la source.');
  if(provenance.taxon_id!==undefined&&source.taxon!==undefined&&provenance.taxon_id!==source.taxon)throw new Error('Le taxon de la provenance Lab ne correspond pas à la source.');
  const genes=source.genes.join(', ');
  if(provenance.gene!==undefined&&provenance.gene!==genes)throw new Error('Le gène de la provenance Lab ne correspond pas à la source.');
  return {source,start,end,provenance};
}
async function labValidateEvents(project,sequence,settings) {
  if(sequence.length>labMaximumSequence)throw new Error('Le fragment Lab dépasse 5 000 résidus.');
  if(!/^[A-Z]+$/.test(sequence)||[...sequence].some(residue=>labMap[residue]===undefined))throw new Error('La séquence Lab contient un résidu que ce format ne convertit pas.');
  if(project.sequence_length!==sequence.length)throw new Error('La longueur de la séquence Lab est incohérente.');
  if(typeof project.header!=='string'||typeof project.created_at!=='string'||!Number.isFinite(Date.parse(project.created_at)))throw new Error('L’en-tête ou la date de création Lab est invalide.');
  if(project.mapping_source!==labMappingSource)throw new Error('La source de la table Lab est absente ou non prise en charge.');
  if(typeof project.mapping_interpretation!=='string'||typeof project.disclaimer!=='string')throw new Error('Les mentions de méthode du projet Lab sont absentes.');
  if(!Object.hasOwn(project,'sequence_sha256'))throw new Error('Le champ d’empreinte SHA-256 manque au projet Lab.');
  if(project.sequence_sha256!==null) {
    if(typeof project.sequence_sha256!=='string'||! /^[0-9a-f]{64}$/.test(project.sequence_sha256))throw new Error('L’empreinte SHA-256 Lab est mal formée.');
    if(await labHash(sequence)!==project.sequence_sha256)throw new Error('L’empreinte SHA-256 de la séquence Lab ne correspond pas.');
  }
  const config=labObject(settings,'Réglages Lab');
  if(!['A','B'].includes(config.mode))throw new Error('Table Lab non prise en charge.');
  if(!['repeat','exact'].includes(config.rhythmMode)||!['beats','seconds'].includes(config.rhythmUnit))throw new Error('Mode rythmique Lab non pris en charge.');
  if(!['pluck','sine'].includes(config.timbre))throw new Error('Timbre Lab non pris en charge.');
  const bpm=labFinite(config.bpm,'Tempo Lab',30,300),unit=labFinite(config.unit,'Unité rythmique Lab',0.125,4);
  const tuning=labFinite(config.a4,'Diapason Lab',400,480),gate=labFinite(config.gate,'Articulation Lab',0.2,1);
  const volume=labFinite(config.volume,'Volume Lab',0.01,0.25);
  const pattern=labRhythmValues(config.pattern);
  if(config.rhythmMode==='exact'&&pattern.length!==sequence.length)throw new Error('Le nombre de durées exactes du projet Lab ne correspond pas à sa séquence.');
  const notes=project.notes;
  if(!Array.isArray(notes)||notes.length!==sequence.length)throw new Error('La liste d’événements Lab ne correspond pas à la séquence.');
  let time=0;
  for(let index=0;index<sequence.length;index++) {
    const residue=sequence[index],row=labObject(notes[index],`Événement Lab ${index+1}`);
    const midi=config.mode==='A'?labMap[residue]:134-labMap[residue];
    const factor=pattern[config.rhythmMode==='repeat'?index%pattern.length:index];
    const duration=config.rhythmUnit==='seconds'?factor:factor*unit*60/bpm;
    if(duration<0.02||duration>60)throw new Error(`Durée Lab non représentable dans Studio à l’événement ${index+1}.`);
    if(row.index!==index+1||row.aa!==residue||row.midi!==midi)throw new Error(`Position, résidu ou note incohérent à l’événement Lab ${index+1}.`);
    const expectedName=labNoteNames[midi%12]+(Math.floor(midi/12)-1);
    if(row.name!==expectedName)throw new Error(`Nom de note incohérent à l’événement Lab ${index+1}.`);
    labClose(row.hz,tuning*Math.pow(2,(midi-69)/12),`Fréquence de l’événement ${index+1}`);
    labClose(row.start_s,time,`Début de l’événement ${index+1}`);
    labClose(row.interval_s,duration,`Durée de l’événement ${index+1}`);
    labClose(row.sound_s,duration*gate,`Gate de l’événement ${index+1}`);
    time+=duration;
  }
  if(time>600)throw new Error('Le projet Lab dépasse la limite de 10 minutes de son format.');
  labClose(project.total_seconds,time,'Durée totale');
  return {bpm,unit,tuning,gate,volume,pattern,time};
}

export async function importLabProject(input) {
  const project=labParse(input);
  if(project.schema!=='proteodie-lab-project-1')throw new Error('Format de projet Protéodie Lab non reconnu.');
  if(project.software_version!=='4.3.0')throw new Error('Version de projet Lab non prise en charge.');
  if(typeof project.sequence!=='string'||!project.sequence.length)throw new Error('Séquence Lab absente.');
  const {source,start,end,provenance}=labValidateSource(project,project.sequence);
  const sourceHash=source.source.sequence_sha256;
  if(sourceHash!==undefined&&sourceHash!==null&&(typeof sourceHash!=='string'||! /^[0-9a-f]{64}$/.test(sourceHash)||await labHash(source.sequence)!==sourceHash))throw new Error('L’empreinte SHA-256 de la séquence source Lab ne correspond pas.');
  const checked=await labValidateEvents(project,project.sequence,project.settings);
  const labSettings=project.settings;
  const table=labSettings.mode==='A'?'historical-a':'historical-b';
  const durations=project.notes.map(note=>String(note.interval_s)).join(' ');
  const settings={table,tempo:checked.bpm,subdivision:checked.unit,tuning:checked.tuning,articulation:checked.gate,transpose:0,timbre:labSettings.timbre==='sine'?'sine':'soft',volume:checked.volume,start,end,rhythm:'individual',pattern:'1',durations};
  const profile=labSettings.timbre==='sine'?'reference':'velours';
  const originalName=source.name.trim();
  const migration=`Projet Protéodie Lab ${project.software_version} importé. Le rythme est conservé événement par événement en durées individuelles. Le profil Lab « ${labSettings.timbre} » a été adapté à « ${profile==='reference'?'Référence pure':'Velours'} ». Le son a été resynthétisé par Protéodie Studio et peut différer du rendu Lab original.`;
  const metadata=source.source;
  const record={
    name:originalName,
    accession:typeof source.accession==='string'?source.accession:'',
    gene:source.genes.join(', '),
    organism:typeof source.organism==='string'?source.organism:'',
    taxonId:source.taxon??null,
    sequence:source.sequence,
    sequenceVersion:metadata.sequence_version??null,
    entryVersion:metadata.entry_version??null,
    lastSequenceUpdate:metadata.last_sequence_update??null,
    reviewed:source.reviewed===true,
    source:typeof metadata.provider==='string'?metadata.provider:'Protéodie Lab',
    url:typeof metadata.source_url==='string'?metadata.source_url:(typeof metadata.url==='string'?metadata.url:''),
    retrievedAt:typeof metadata.retrieved_date==='string'?metadata.retrieved_date:(typeof metadata.retrievedAt==='string'?metadata.retrievedAt:''),
    features:source.features,
    sourceOriginale:project,
    migration
  };
  const title=(start===1&&end===source.sequence.length?originalName:`${originalName} · ${start}–${end}`).slice(0,150);
  const result=await createStudioProject(record,settings,title,{profile},{});
  result.migration=migration;
  result.source.sourceOriginale=project;
  return result;
}
