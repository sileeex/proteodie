import {createProject,readProject,canonicalJSON,sha256,TABLE_NAMES} from './engine.mjs';

export const STUDIO_VERSION='2.0.0';
export const PROFILE_LABELS={reference:'Référence pure',velours:'Velours',bois:'Bois',piano:'Piano',harpe:'Harpe',brevet:'Timbre du brevet','legacy-soft':'Doux · version 1','legacy-sine':'Sinusoïde · version 1','legacy-triangle':'Triangle · version 1'};
export function checkedListening(input={}) {
  const profile=input.profile||'reference';
  if(!PROFILE_LABELS[profile])throw new Error('Profil sonore inconnu.');
  if(input.sampleRate!==undefined&&input.sampleRate!==48000)throw new Error('Ce studio exporte le WAV à 48 000 Hz.');
  if(input.fadeSeconds!==undefined&&input.fadeSeconds!==0)throw new Error('Fondu global incompatible avec cette version.');
  return {profile,sampleRate:48000,fadeSeconds:0,renderer:'proteodie-pcm-2.0.0'};
}
export function checkedJournal(input={}) {
  return {device:typeof input.device==='string'?input.device.slice(0,100):'',notes:typeof input.notes==='string'?input.notes.slice(0,10000):''};
}
export async function createStudioProject(record,settings,title,listening={},journal={}) {
  const p=await createProject(record,settings,title);
  p.version=2;p.engineVersion=STUDIO_VERSION;p.listening=checkedListening(listening);p.journal=checkedJournal(journal);
  p.integrity.studio=await sha256(canonicalJSON({settings:p.settings,method:p.method,notes:p.notes,listening:p.listening,journal:p.journal}));
  return p;
}
export async function readStudioProject(text) {
  let input;try{input=JSON.parse(text);}catch{throw new Error('Le fichier n’est pas un JSON valide.');}
  if(input?.format!=='proteodie-atelier')throw new Error('Format de projet Protéodie non reconnu.');
  if(input.version===1) {
    const p=await readProject(text);
    return {...p,listening:checkedListening({profile:'legacy-'+p.settings.timbre}),journal:checkedJournal(),migration:'Projet v1 ouvert : notes et réglages conservés, son recalculé à 48 kHz selon le profil V1. Le triangle est approché par des harmoniques sous Nyquist.'};
  }
  if(input.version!==2||input.engineVersion!==STUDIO_VERSION)throw new Error('Version de projet non prise en charge.');
  const listening=checkedListening(input.listening),journal=checkedJournal(input.journal);
  if(canonicalJSON(listening)!==canonicalJSON(input.listening)||canonicalJSON(journal)!==canonicalJSON(input.journal))throw new Error('Réglages d’écoute ou carnet incompatibles.');
  const studioHash=await sha256(canonicalJSON({settings:input.settings,method:input.method,notes:input.notes,listening:input.listening,journal:input.journal}));
  if(input.integrity?.studio!==studioHash)throw new Error('Le contrôle d’intégrité des réglages sonores ou du carnet échoue.');
  const checked=await readProject(JSON.stringify({...input,version:1,engineVersion:'1.0.0'}));
  return {...checked,version:2,engineVersion:STUDIO_VERSION,listening,journal};
}
export async function mergeLibraryBackup(existing,data) {
  if(data?.format!=='proteodie-library'||data.version!==2||!Array.isArray(data.projects)||data.projects.length>50)throw new Error('Sauvegarde de bibliothèque invalide.');
  const fingerprint=p=>{const source={...p.source};delete source.importedFromProject;return canonicalJSON({title:p.title,source,settings:p.settings,method:p.method,listening:p.listening||checkedListening({profile:'legacy-'+p.settings.timbre}),journal:p.journal||checkedJournal()});};
  const seen=new Set(existing.map(fingerprint)),ids=new Set(existing.map(p=>p.id)),incoming=[];
  for(const raw of data.projects){
    const checked=await readStudioProject(JSON.stringify(raw)),key=fingerprint(checked);
    if(seen.has(key))continue;
    const p=await createStudioProject(checked.source,checked.settings,checked.title,checked.listening,checked.journal);
    p.id=typeof raw.id==='string'&&raw.id&&!ids.has(raw.id)?raw.id:crypto.randomUUID();
    p.createdAt=checked.createdAt;p.updatedAt=checked.updatedAt||checked.createdAt;
    seen.add(key);ids.add(p.id);incoming.push(p);
  }
  if(existing.length+incoming.length>50)throw new Error('La restauration dépasserait 50 projets. Aucun projet n’a été ajouté.');
  return {projects:[...incoming,...existing],added:incoming.length};
}
export function signalSummary(result) {
  if(!result?.notes?.length)return null;
  const frequencies=result.notes.map(n=>n.frequency);
  return {min:Math.min(...frequencies),max:Math.max(...frequencies),count:result.notes.length,unique:new Set(result.notes.map(n=>n.midi)).size,wavBytes:44+Math.ceil(result.duration*48000)*2};
}
export function auditionExcerpt(result,maxSeconds=8) {
  const notes=[];let end=0;
  for(const n of result.notes){if(n.time>=maxSeconds)break;const duration=Math.min(n.duration,maxSeconds-n.time),gate=Math.min(n.gate,duration);notes.push({...n,duration,gate});end=n.time+duration;}
  return {...result,notes,duration:end};
}
function htmlEscape(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export function traceabilityHTML(project) {
  const e=htmlEscape,p=project,s=p.settings,source=p.source,profile=PROFILE_LABELS[p.listening?.profile]||'Profil v1';
  return `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(p.title)} — traçabilité Protéodie</title><style>body{font:15px/1.6 system-ui,sans-serif;color:#26382e;margin:40px auto;padding:0 24px;max-width:1000px}h1{font:38px Georgia,serif}h2{margin-top:35px}table{border-collapse:collapse;width:100%;font-size:12px}th,td{text-align:left;padding:7px;border-bottom:1px solid #dce2da}code,pre{overflow-wrap:anywhere;white-space:pre-wrap;font-size:12px}aside{padding:15px;background:#f2f4ee;border-left:3px solid #9cae91}dt{font-weight:700}dd{margin:0 0 10px}.print{background:#26382e;color:white;border:0;padding:12px;cursor:pointer}@media print{.print{display:none}body{margin:0;max-width:none}tr{break-inside:avoid}}</style><body><button class="print" onclick="window.print()">Imprimer / enregistrer en PDF</button><p>PROTÉODIE · FICHE DE TRAÇABILITÉ</p><h1>${e(p.title)}</h1><p>Créée le ${e(p.createdAt)} · moteur ${e(p.engineVersion)} · format ${e(p.version)}</p><aside>Cette fiche documente une sonification. Elle ne démontre pas d’effet biologique. Les empreintes vérifient la cohérence du projet, pas l’authenticité de sa provenance.</aside><h2>Source</h2><dl><dt>Protéine</dt><dd>${e(source.name)} · ${e(source.accession||'import utilisateur')}</dd><dt>Organisme et séquence</dt><dd>${e(source.organism||'Non renseigné')} · ${source.sequence.length} résidus · version ${e(source.sequenceVersion??'non renseignée')}</dd><dt>Consultation</dt><dd>${e(source.retrievedAt||'non renseignée')}<br>${e(source.url||'FASTA local')}</dd><dt>Empreinte SHA-256 de la séquence</dt><dd><code>${e(p.integrity.sequence)}</code></dd></dl><h2>Conversion et écoute</h2><dl><dt>Convention</dt><dd>${e(TABLE_NAMES[s.table])} · ${e(p.method.source)}</dd><dt>Fragment inclusif</dt><dd>${s.start}–${s.end} · ${p.notes.length} notes</dd><dt>Rythme</dt><dd>${e(s.rhythm)} · ${s.tempo} BPM · unité ${s.subdivision} · motif ${e(s.pattern)}<br>Durées individuelles : ${e(s.durations||'sans objet')}</dd><dt>Fréquences</dt><dd>La4 ${s.tuning} Hz · transposition ${s.transpose} demi-tons · articulation ${s.articulation}</dd><dt>Synthèse</dt><dd>${e(profile)} · volume ${s.volume} · WAV PCM mono 48 000 Hz / 16 bits. Le MIDI utilise le timbre du lecteur MIDI, pas celui du WAV.${p.listening?.profile?.startsWith('legacy-')?' Profil V1 : paramètres conservés, rendu resynthétisé à 48 kHz. Le triangle est une approximation harmonique sous Nyquist ; ce fichier n’est pas identique au WAV v1.':''}</dd></dl>${source.migration?'<aside>'+e(source.migration)+'</aside>':''}<h2>Carnet</h2><p>Matériel déclaré : ${e(p.journal?.device||'non renseigné')}</p><pre>${e(p.journal?.notes||'Aucune observation.')}</pre><h2>Événements exportés</h2><table><thead><tr><th>Position</th><th>Résidu</th><th>Note</th><th>Hz</th><th>Début (s)</th><th>Durée (s)</th><th>Son (s)</th><th>Interprétation</th></tr></thead><tbody>${p.notes.map(n=>`<tr><td>${n.position}</td><td>${n.aa}</td><td>${e(n.name)}</td><td>${n.frequency.toFixed(6)}</td><td>${n.time.toFixed(6)}</td><td>${n.duration.toFixed(6)}</td><td>${n.gate.toFixed(6)}</td><td>${e(n.qualification)}</td></tr>`).join('')}</tbody></table><h2>Séquence source conservée</h2><pre>${e(source.sequence)}</pre><h2>Intégrité du projet</h2><pre>${e(JSON.stringify(p.integrity,null,2))}</pre><p>Le projet JSON est le fichier réimportable de référence. Cette fiche est un document de consultation.</p></body></html>`;
}
