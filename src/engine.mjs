export const METHOD_URL = 'https://patents.google.com/patent/FR2691976A1/fr';
export const US_METHOD_URL = 'https://patents.google.com/patent/US20020177186A1/en';
export const TABLE_A = Object.freeze({G:57,A:60,S:64,P:65,V:65,T:65,C:65,L:67,I:67,N:67,D:67,Q:69,K:69,E:69,M:69,H:70,F:71,R:72,Y:72,W:74});
export const TABLE_B = Object.freeze(Object.fromEntries(Object.entries(TABLE_A).map(([aa,m])=>[aa,134-m])));
export const TABLE_US_A = Object.freeze({...TABLE_A,R:73,Y:73,W:75});
export const TABLE_US_B = Object.freeze({...TABLE_B,G:78,A:75});
export const TABLE_MIRROR = Object.freeze(Object.fromEntries(Object.entries(TABLE_A).map(([aa,m])=>[aa,134-m])));
export const TABLES = {'historical-a':TABLE_A,'historical-b':TABLE_B,'us-a':TABLE_US_A,'us-b':TABLE_US_B};
export const TABLE_NAMES = {'historical-a':'A · originale FR 1993','historical-b':'B · originale FR 1993','us-a':'A · variante US 2002','us-b':'B · variante US 2002'};
export const RESIDUE_EQUIVALENTS = {B:'D',Z:'E',J:'L',U:'F'};
export const RESIDUE_NOTES = {B:'Identité ambiguë D/N ; hauteur commune conservée',Z:'Identité ambiguë E/Q ; hauteur commune conservée',J:'Identité ambiguë I/L ; hauteur commune conservée',U:'Sélénocystéine (SeC), explicitement mentionnée dans le brevet'};
export const AA_NAMES = {A:'Alanine',C:'Cystéine',D:'Aspartate',E:'Glutamate',F:'Phénylalanine',G:'Glycine',H:'Histidine',I:'Isoleucine',K:'Lysine',L:'Leucine',M:'Méthionine',N:'Asparagine',P:'Proline',Q:'Glutamine',R:'Arginine',S:'Sérine',T:'Thréonine',V:'Valine',W:'Tryptophane',Y:'Tyrosine',B:'Aspartate ou asparagine',Z:'Glutamate ou glutamine',J:'Isoleucine ou leucine',U:'Sélénocystéine'};
export const DEFAULT_SETTINGS = Object.freeze({table:'historical-a',tempo:120,subdivision:0.5,tuning:440,articulation:0.85,transpose:0,timbre:'soft',volume:0.35,start:1,end:0,rhythm:'uniform',pattern:'1',durations:'',tie:false,period:0,reverse:false,weights:null,noteFactors:null});
export function sequenceText(text) {
  if(typeof text!=='string') throw new Error('La séquence doit être du texte.');
  const sequence=text.replace(/\s/g,'').toUpperCase();
  if(!sequence.length) throw new Error('La séquence est vide.');
  if(sequence.length>30000) throw new Error('Limite : 30 000 résidus par séquence. Choisissez un fragment en amont.');
  if(!/^[A-Z]+$/.test(sequence)) throw new Error('La séquence contient des chiffres, signes ou tirets. Importez des lettres d’acides aminés uniquement.');
  return sequence;
}
export function parseFasta(text) {
  if(typeof text!=='string' || text.length>2000000) throw new Error('Fichier FASTA absent ou trop volumineux (2 Mo maximum).');
  const lines=text.trim().split(/\r?\n/);const records=[];let header='',parts=[];
  const finish=()=>{if(parts.length) records.push({name:header||'Séquence importée',sequence:sequenceText(parts.join(''))});};
  for(const line of lines){if(!line.trim())continue;if(line.startsWith('>')){finish();header=line.slice(1).trim()||'Séquence sans nom';parts=[];}else {if(line.startsWith(';')) continue;parts.push(line.trim());}}
  finish();if(!records.length)throw new Error('Aucune séquence FASTA trouvée.');
  return records;
}
export function numeric(value,min,max,label,integer=false){const n=Number(value);if(!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isInteger(n)))throw new Error(`${label} : valeur attendue entre ${min} et ${max}${integer?' (entier)':''}.`);return n;}
export function patternValues(text){const p=String(text).trim().split(/[\s,;]+/).map(Number);if(!p.length||p.length>30000||p.some(n=>!Number.isFinite(n)||n<=0||n>60))throw new Error('Durées : utilisez des nombres positifs, séparés par des espaces (60 maximum par valeur).');return p;}
export function checkedSettings(input={},length){
  const s={...DEFAULT_SETTINGS,...input};if(!TABLES[s.table])throw new Error('Table inconnue.');
  s.tempo=numeric(s.tempo,30,300,'Tempo');s.subdivision=numeric(s.subdivision,0.125,4,'Unité');s.tuning=numeric(s.tuning,400,480,'Diapason');s.articulation=numeric(s.articulation,0.1,1,'Articulation');s.transpose=numeric(s.transpose,-24,24,'Transposition',true);s.volume=numeric(s.volume,0,1,'Volume');
  if(!['soft','sine','triangle'].includes(s.timbre))throw new Error('Timbre inconnu.');
  if(!['uniform','pattern','individual','brevet'].includes(s.rhythm))throw new Error('Rythme inconnu.');
  s.period=numeric(s.period,0,32,'Période',true);if(s.period===1)throw new Error('Période : 0 (automatique) ou de 2 à 32 notes.');
  if(typeof s.reverse!=='boolean')throw new Error('Sens de lecture : valeur booléenne attendue.');
  s.weights=checkedWeights(s.weights);
  if(typeof s.tie!=='boolean')throw new Error('Liaison des notes répétées : valeur booléenne attendue.');
  s.start=numeric(s.start,1,length,'Début',true);s.end=numeric(input.end===undefined?length:s.end,s.start,length,'Fin',true);
  if(s.noteFactors!=null){if(!Array.isArray(s.noteFactors)||s.noteFactors.length!==s.end-s.start+1)throw new Error(`Facteurs par note : ${s.end-s.start+1} valeurs attendues.`);if(s.noteFactors.some(x=>!Number.isFinite(x)||x<0.05||x>20))throw new Error('Facteurs par note : entre 0,05 et 20.');}
  return s;
}
export function noteName(midi){const names=['Do','Do♯','Ré','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'];return names[((midi%12)+12)%12]+(Math.floor(midi/12)-1);}
export function frequency(midi,tuning=440){return tuning*2**((midi-69)/12);}
const FIGURES=[[0.25,'double croche'],[0.5,'croche'],[0.75,'croche pointée'],[1,'noire'],[1.5,'noire pointée'],[2,'blanche'],[3,'blanche pointée'],[4,'ronde']];
export function figureName(beats){const hit=FIGURES.find(([b])=>Math.abs(b-beats)<0.0005);return hit?hit[1]:`${+beats.toFixed(3)} temps`;}
/** Fusionne les notes consécutives de même hauteur en une seule note tenue (liaison). Les résidus restent listés dans `residues`. */
export function tieRepeated(notes,s){
  const out=[];
  for(const n of notes){
    const prev=out.at(-1);
    if(prev&&prev.midi===n.midi){
      prev.duration+=n.duration;prev.gate=prev.duration*s.articulation;prev.endPosition=n.position;prev.residues+=n.aa;prev.tied+=1;
      if(n.qualification&&!prev.qualification.includes(n.qualification))prev.qualification=prev.qualification?prev.qualification+' · '+n.qualification:n.qualification;
    } else out.push({...n,endPosition:n.position,residues:n.aa,tied:1});
  }
  for(const n of out)n.figure=figureName(n.duration*s.tempo/60);
  return out;
}
export function generate(record,input={}) {
  const sequence=sequenceText(record.sequence);const s=checkedSettings(input,sequence.length);const fragment=sequence.slice(s.start-1,s.end);
  const unknown=[...new Set([...fragment].filter(x=>!TABLES[s.table][x]&&!RESIDUE_EQUIVALENTS[x]))];
  if(unknown.length)throw new Error(`Conversion indisponible pour ${unknown.join(', ')}. Aucune substitution automatique : choisissez explicitement un fragment interprétable. X et O n’ont pas de note définie.`);
  // Sens de lecture : le brevet conseille aussi de décoder la molécule dans le sens inverse.
  const order=[...fragment].map((aa,i)=>({aa,position:s.start+i}));if(s.reverse)order.reverse();
  const midis=order.map(o=>TABLES[s.table][RESIDUE_EQUIVALENTS[o.aa]||o.aa]+s.transpose);
  const phrase=s.rhythm==='brevet'?patentPhrase(midis,order.map(o=>RESIDUE_EQUIVALENTS[o.aa]||o.aa),{period:s.period,table:s.table}):null;
  const factors=s.rhythm==='uniform'?[1]:s.rhythm==='brevet'?phrase.factors:patternValues(s.rhythm==='individual'?s.durations:s.pattern);
  if(s.rhythm==='individual'&&factors.length!==fragment.length)throw new Error(`Il faut ${fragment.length} durées individuelles en secondes ; ${factors.length} reçues.`);
  let time=0;const base=order.map(({aa,position},i)=>{const midi=midis[i];const duration=s.rhythm==='individual'?factors[i]:60/s.tempo*s.subdivision*factors[i%factors.length]*(s.weights?.[RESIDUE_EQUIVALENTS[aa]||aa]??1)*(s.noteFactors?.[position-s.start]??1);const note={position,aa,qualification:RESIDUE_NOTES[aa]||'',midi,name:noteName(midi),frequency:frequency(midi,s.tuning),time,duration,gate:duration*s.articulation};if(phrase){note.velocity=phrase.velocities[i];if(phrase.measureSet.has(i))note.measureStart=true;if(phrase.cadenceSet.has(i))note.cadence=true;}time+=duration;return note;});
  const notes=s.tie&&s.rhythm!=='individual'?tieRepeated(base,s):base;
  if(time>7200)throw new Error('La séquence dépasse deux heures. Réduisez le fragment ou les durées.');
  const phraseInfo=phrase?{period:phrase.period,source:phrase.source,meter:phrase.meter,cadences:phrase.cadences.length,tempoSuggestion:phrase.tempoSuggestion,cell:phrase.cell,redundancy:phrase.redundancy}:null;
  return {notes,duration:time,settings:s,fragment,source:record,phrase:phraseInfo,timbre:patentTimbre(midis,s.table),issues:base.filter(n=>n.qualification).map(n=>({position:n.position,residue:n.aa,note:n.qualification}))};
}
export function csvFor(result){return '\uFEFFposition,acide_amine,note,midi,frequence_hz,debut_secondes,duree_secondes,son_secondes,interpretation\r\n'+result.notes.map(n=>[n.position,n.residues||n.aa,n.name,n.midi,n.frequency.toFixed(6),n.time.toFixed(6),n.duration.toFixed(6),n.gate.toFixed(6),'"'+n.qualification.replaceAll('"','""')+'"'].join(',')).join('\r\n');}
export function canonicalJSON(value){if(Array.isArray(value))return '['+value.map(canonicalJSON).join(',')+']';if(value&&typeof value==='object')return '{'+Object.keys(value).filter(k=>value[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canonicalJSON(value[k])).join(',')+'}';return JSON.stringify(value);}
export async function sha256(text){if(!globalThis.crypto?.subtle)throw new Error('Le navigateur ne fournit pas les fonctions de vérification. Ouvrez l’application depuis le lanceur local.');const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)));return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');}
export async function createProject(record,settings,title){const r=generate(record,settings),source={...structuredClone(record),sequence:sequenceText(record.sequence)};return {format:'proteodie-atelier',version:1,engineVersion:'1.0.0',title:title||record.name,createdAt:new Date().toISOString(),source,integrity:{algorithm:'SHA-256',sequence:await sha256(source.sequence),source:await sha256(canonicalJSON(source))},settings:r.settings,method:{source:r.settings.table.startsWith('us-')?US_METHOD_URL:METHOD_URL,table:r.settings.table,midiMapping:{...TABLES[r.settings.table]},residueEquivalents:{...RESIDUE_EQUIVALENTS},referenceA4Hz:r.settings.tuning,biologicalEfficacy:'not-established',rhythm:r.settings.rhythm},notes:r.notes};}
export async function readProject(text){
  if(text.length>15000000)throw new Error('Projet trop volumineux.');let p;try{p=JSON.parse(text);}catch{throw new Error('Le fichier n’est pas un JSON valide.');}
  if(!p||p.format!=='proteodie-atelier'||p.version!==1||p.engineVersion!=='1.0.0'||!p.source||!p.settings)throw new Error('Format de projet non reconnu (Protéodie Atelier v1 attendu).');
  const sequence=sequenceText(p.source.sequence);
  if(p.integrity?.algorithm!=='SHA-256'||p.integrity.sequence!==await sha256(sequence)||p.integrity.source!==await sha256(canonicalJSON(p.source)))throw new Error('Le contrôle d’intégrité du projet échoue : la séquence ou sa provenance a été modifiée, ou ses empreintes sont absentes. Importez la séquence en FASTA pour créer un nouveau projet.');
  if(typeof p.source.name!=='string'||!p.source.name.trim()||p.source.name.length>500)throw new Error('Nom de séquence absent ou invalide dans le projet.');
  const checked=generate(p.source,p.settings),expectedSource=checked.settings.table.startsWith('us-')?US_METHOD_URL:METHOD_URL;
  if(p.method?.source!==expectedSource||p.method?.table!==checked.settings.table||p.method?.referenceA4Hz!==checked.settings.tuning||p.method?.rhythm!==checked.settings.rhythm||p.method?.biologicalEfficacy!=='not-established'||canonicalJSON(p.method?.midiMapping)!==canonicalJSON(TABLES[checked.settings.table])||canonicalJSON(p.method?.residueEquivalents)!==canonicalJSON(RESIDUE_EQUIVALENTS))throw new Error('La table sauvegardée ne correspond pas à la méthode de ce moteur. Aucune conversion silencieuse n’a été appliquée.');
  if(!Array.isArray(p.notes)||p.notes.length!==checked.notes.length||p.notes.some((n,i)=>{const v=checked.notes[i];return !n||n.aa!==v.aa||n.position!==v.position||n.midi!==v.midi||n.name!==v.name||n.qualification!==v.qualification||['frequency','time','duration','gate'].some(k=>!Number.isFinite(n[k])||Math.abs(n[k]-v[k])>0.000001);} ))throw new Error('Les notes ou durées sauvegardées ne correspondent pas aux réglages du projet.');
  const original=p.source;p.source={...original,sequence,importedFromProject:true,features:Array.isArray(original.features)?original.features.filter(f=>f&&Number.isInteger(f.start)&&Number.isInteger(f.end)&&f.start>=1&&f.end>=f.start&&f.end<=sequence.length).map(f=>({type:String(f.type||'Fragment').slice(0,80),description:String(f.description||'Fragment').slice(0,300),start:f.start,end:f.end})):[]};
  for(const key of ['accession','organism','gene','source','url','retrievedAt','flag','proteinEvidence'])p.source[key]=typeof original[key]==='string'?original[key].slice(0,2000):'';
  p.title=typeof p.title==='string'?p.title.slice(0,150):p.source.name;p.settings=checked.settings;p.notes=checked.notes;return p;
}
export function midiBytes(result){
  if(result.settings.tuning!==440)throw new Error('Le MIDI conserve les notes tempérées à 440 Hz. Choisissez 440 Hz ou exportez en WAV pour garder ce diapason.');
  const ppq=960,tempo=Math.round(60000000/result.settings.tempo),ticksPerSecond=ppq*1000000/tempo;
  const vlq=n=>{let bytes=[n&127];while((n=Math.floor(n/128))>0)bytes.unshift((n&127)|128);return bytes;};
  const str=s=>Array.from(s,c=>c.charCodeAt(0));const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];
  const events=[{tick:0,order:-2,data:[0xff,0x51,3,(tempo>>>16)&255,(tempo>>>8)&255,tempo&255]},{tick:0,order:-1,data:[0xc0,0]}];
  for(const n of result.notes){events.push({tick:Math.round(n.time*ticksPerSecond),order:1,data:[0x90,n.midi,Math.max(1,Math.min(127,Math.round(80*(n.velocity??1))))]},{tick:Math.round((n.time+n.gate)*ticksPerSecond),order:0,data:[0x80,n.midi,0]});}
  events.sort((a,b)=>a.tick-b.tick||a.order-b.order);let last=0;const track=[];for(const e of events){track.push(...vlq(e.tick-last),...e.data);last=e.tick;}const ending=Math.max(last,Math.round(result.duration*ticksPerSecond));track.push(...vlq(ending-last),0xff,0x2f,0);
  return new Uint8Array([...str('MThd'),...u32(6),0,0,0,1,ppq>>8,ppq&255,...str('MTrk'),...u32(track.length),...track]);
}
export function pcmWav(samples,sampleRate=22050){const buffer=new ArrayBuffer(44+samples.length*2),v=new DataView(buffer);const put=(at,s)=>{for(let i=0;i<s.length;i++)v.setUint8(at+i,s.charCodeAt(i));};put(0,'RIFF');v.setUint32(4,36+samples.length*2,true);put(8,'WAVE');put(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sampleRate,true);v.setUint32(28,sampleRate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);put(36,'data');v.setUint32(40,samples.length*2,true);for(let i=0;i<samples.length;i++){const s=Math.max(-1,Math.min(1,samples[i]));v.setInt16(44+i*2,s<0?s*32768:s*32767,true);}return new Uint8Array(buffer);}
export function timbreSample(phase,kind){if(kind==='triangle')return (2/Math.PI)*Math.asin(Math.sin(phase));if(kind==='sine')return Math.sin(phase);return (Math.sin(phase)+0.22*Math.sin(phase*2)+0.08*Math.sin(phase*3))/1.3;}
export function envelope(time,gate){const attack=Math.min(0.012,gate/4),release=Math.min(0.05,gate/3);return Math.min(1,time/attack)*Math.min(1,Math.max(0,(gate-time)/release));}
export async function wavBytes(result,onProgress=()=>{}){
  if(result.duration>600)throw new Error('Export WAV limité à 10 minutes par fragment pour préserver la mémoire. Le MIDI et le projet restent disponibles.');
  const rate=22050,samples=new Float32Array(Math.ceil((result.duration+0.05)*rate));let count=0;
  for(const n of result.notes){const begin=Math.round(n.time*rate),length=Math.round(n.gate*rate);for(let j=0;j<length;j++){const t=j/rate;samples[begin+j]=0.5*result.settings.volume*timbreSample(2*Math.PI*n.frequency*t,result.settings.timbre)*envelope(t,n.gate);}if(++count%50===0){onProgress(count/result.notes.length);await new Promise(resolve=>setTimeout(resolve,0));}}
  onProgress(1);return pcmWav(samples,rate);
}
export function periodicity(notes,maxLag=40){const count=notes.length;if(count<8)return [];const freq=new Map();for(const n of notes)freq.set(n.midi,(freq.get(n.midi)||0)+1);const baseline=[...freq.values()].reduce((a,b)=>a+b*(b-1),0)/(count*(count-1));return Array.from({length:Math.min(maxLag,Math.floor(count/3))},(_,i)=>{const lag=i+1;let matches=0;for(let j=lag;j<count;j++)if(notes[j].midi===notes[j-lag].midi)matches++;return {lag,ratio:matches/(count-lag),baseline};});}
export function uniprotRecord(raw,retrievedAt=new Date().toISOString()){
  if(!raw.primaryAccession||!raw.sequence?.value)throw new Error('Réponse UniProt incomplète.');
  const name=raw.proteinDescription?.recommendedName?.fullName?.value||raw.proteinDescription?.submissionNames?.[0]?.fullName?.value||raw.primaryAccession;
  return {accession:raw.primaryAccession,name,gene:raw.genes?.[0]?.geneName?.value||'',organism:raw.organism?.scientificName||'',taxonId:raw.organism?.taxonId||null,reviewed:raw.entryType==='UniProtKB reviewed (Swiss-Prot)',sequence:sequenceText(raw.sequence.value),sequenceVersion:raw.entryAudit?.sequenceVersion??null,entryVersion:raw.entryAudit?.entryVersion??null,lastSequenceUpdate:raw.entryAudit?.lastSequenceUpdateDate||null,source:'UniProtKB',url:`https://www.uniprot.org/uniprotkb/${raw.primaryAccession}/entry`,retrievedAt,checksum:raw.sequence.md5||raw.sequence.crc64||null,features:(raw.features||[]).filter(f=>['Chain','Peptide','Signal','Propeptide','Transit peptide'].includes(f.type)&&f.location?.start?.modifier==='EXACT'&&f.location?.end?.modifier==='EXACT').map(f=>({type:f.type,description:f.description||f.type,start:f.location?.start?.value,end:f.location?.end?.value})).filter(f=>Number.isInteger(f.start)&&Number.isInteger(f.end))};
}

/**
 * Période musicale probable d'une suite de notes, selon la démarche décrite par le brevet FR 2 691 976 :
 * répétition de notes identiques et de contours mélodiques (signes de trois variations successives) à un décalage donné.
 * Le meilleur décalage n'est retenu que s'il dépasse le 95e centile des meilleurs scores obtenus sur des suites mélangées
 * de même composition (test de permutation, graine fixe : résultat reproductible). Sinon : null. Résultat indicatif.
 */
export function detectPeriod(notes, maxLag = 24, shuffles = 120) {
  const n = notes.length;
  if (n < 24) return null;
  const lags = [];
  for (let k = 3; k <= Math.min(maxLag, Math.floor(n / 3)); k++) lags.push(k);
  if (lags.length < 3) return null;
  const scoresOf = (midi) => {
    const sign = [];
    for (let i = 1; i < n; i++) sign.push(Math.sign(midi[i] - midi[i - 1]));
    return lags.map((k) => {
      let same = 0, count = 0, tri = 0, triCount = 0;
      for (let i = 0; i + k < n; i++) { count++; if (midi[i] === midi[i + k]) same++; }
      for (let i = 0; i + 2 + k < sign.length; i++) { triCount++; if (sign[i] !== 0 && sign[i] === sign[i + k] && sign[i + 1] === sign[i + 1 + k] && sign[i + 2] === sign[i + 2 + k]) tri++; }
      return { lag: k, score: same / (count || 1) + tri / (triCount || 1) };
    });
  };
  const observed = scoresOf(notes.map((x) => x.midi));
  const best = observed.reduce((a, b) => (b.score > a.score ? b : a));
  let seed = 123456789;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const maxima = [];
  const work = notes.map((x) => x.midi);
  for (let s = 0; s < shuffles; s++) {
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [work[i], work[j]] = [work[j], work[i]]; }
    maxima.push(Math.max(...scoresOf(work).map((x) => x.score)));
  }
  maxima.sort((a, b) => a - b);
  const threshold = maxima[Math.floor(0.95 * (maxima.length - 1))];
  if (best.score <= threshold) return null;
  // Préfère la plus petite période qui atteint presque le même score (évite 16 quand la période est 8).
  const smallest = observed.find((x) => x.lag < best.lag && best.lag % x.lag === 0 && x.score >= best.score * 0.93 && x.score > threshold);
  const chosen = smallest || best;
  return { period: chosen.lag, ratio: +(chosen.score / threshold).toFixed(2) };
}

/** Durées relatives proposées pour une période : exemple du brevet pour 8 notes (1-1-1-1-1-1-2-4), sinon dernière note allongée. */
export function suggestPattern(period) {
  if (period === 8) return [1, 1, 1, 1, 1, 1, 2, 4];
  const factors = Array(period).fill(1);
  factors[period - 1] = 2;
  return factors;
}

/** Couleurs du brevet (revendication 5), à titre d'aide visuelle. */
export const PATENT_COLORS = Object.freeze({
  G: ['rouge sombre', '#8e1b1b'], A: ['vermillon', '#e04a2f'], S: ['orangé', '#f0902b'],
  P: ['ocre', '#c9892c'], V: ['ocre', '#c9892c'], T: ['ocre', '#c9892c'], C: ['ocre', '#c9892c'],
  L: ['citron', '#d8c93a'], I: ['citron', '#d8c93a'], N: ['citron', '#d8c93a'], D: ['citron', '#d8c93a'],
  Q: ['vert', '#3f9d4e'], E: ['vert', '#3f9d4e'], K: ['vert', '#3f9d4e'], M: ['vert', '#3f9d4e'],
  H: ['émeraude', '#16a085'], F: ['bleu', '#2f6fd6'], U: ['bleu', '#2f6fd6'],
  R: ['indigo', '#4b3fa0'], Y: ['indigo', '#4b3fa0'], W: ['violet', '#8a3fc7'],
});

/**
 * Phrasé selon le brevet FR 2 691 976 (II §2-4) : période, cadences, durées par période, temps forts, mesure, tempo.
 * - Période : choisie, sinon détectée (répétitions de notes et de contours, test de permutation), sinon écart le plus
 *   fréquent entre cadences, sinon 8 (exemple du cytochrome c dans le brevet).
 * - Cadences : G-G et F suivi de S en stimulation ; fin d'une suite de R/Y en inhibition. Leur dernière note est allongée.
 * - Durées : cellule 1…1-2-4 (doubles croches, puis croche et noire en fin de période), comme l'exemple du brevet.
 * - Temps forts : première note de chaque période ; temps secondaire au milieu.
 * - Tempo : plus rapide quand la séquence est redondante, comme l'indique le brevet. Indicatif.
 */
export function patentPhrase(midis,residues,{period=0,table='historical-a'}={}){
  const n=midis.length,inhibition=String(table).endsWith('-b');
  const cadences=new Set();
  for(let i=1;i<n;i++){
    if(!inhibition){
      if(residues[i]==='G'&&residues[i-1]==='G')cadences.add(i);
      if(residues[i]==='S'&&(residues[i-1]==='F'||residues[i-2]==='F'))cadences.add(i);
    }else{
      const ry=r=>r==='R'||r==='Y';
      if(ry(residues[i])&&ry(residues[i-1])&&!ry(residues[i+1]))cadences.add(i);
    }
  }
  let P=period,source='choisie';
  if(!P){const d=detectPeriod(midis.map(midi=>({midi})));if(d){P=d.period;source='détectée';}}
  if(!P){
    const list=[...cadences].sort((a,b)=>a-b),gaps=new Map();
    for(let i=1;i<list.length;i++){const g=list[i]-list[i-1];if(g>=3&&g<=16)gaps.set(g,(gaps.get(g)||0)+1);}
    const top=[...gaps].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0];
    if(top&&top[1]>=2){P=top[0];source='cadences';}
  }
  if(!P){P=8;source='par défaut';}
  P=Math.max(2,Math.min(P,Math.max(2,n)));
  const cell=P>=4?[...Array(P-2).fill(1),2,4]:P===3?[1,1,2]:[1,2];
  const factors=[],velocities=[],measureSet=new Set();
  for(let i=0;i<n;i++){
    const k=i%P;let f=cell[k];
    if(cadences.has(i)&&f<2)f=2;
    factors.push(f);
    if(k===0)measureSet.add(i);
    velocities.push(k===0?1:k===Math.floor(P/2)?0.88:0.76);
  }
  const units=cell.reduce((a,b)=>a+b,0);
  const meter=units%2===0?`${units/2}/8`:`${units}/16`;
  let same=0,count=0;for(let i=0;i+P<n;i++){count++;if(midis[i]===midis[i+P])same++;}
  const redundancy=count?same/count:0;
  const tempoSuggestion=Math.round(Math.min(120,Math.max(60,66+90*redundancy)));
  return {period:P,source,cell,factors,velocities,measureSet,cadenceSet:cadences,cadences:[...cadences].sort((a,b)=>a-b),meter,redundancy:+redundancy.toFixed(3),tempoSuggestion};
}

// Composition moyenne des protéines (Swiss-Prot, en %), utilisée comme répartition de référence des notes.
export const AVERAGE_COMPOSITION=Object.freeze({A:8.25,R:5.53,N:4.06,D:5.45,C:1.37,Q:3.93,E:6.75,G:7.07,H:2.27,I:5.96,L:9.66,K:5.84,M:2.42,F:3.86,P:4.70,S:6.56,T:5.34,W:1.08,Y:2.92,V:6.87});

/**
 * Timbre propre à la molécule (brevet II §5) : on compare la répartition des notes de la protéine à la répartition
 * moyenne, puis on renforce ou atténue chaque harmonique selon l'abondance de la note qu'il évoque au-dessus de la tonique
 * (2 = octave, 3 = quinte, 5 = tierce, 7 = septième). Approximation : le brevet choisit ensuite un timbre naturel proche.
 */
export function patentTimbre(midis,table='historical-a'){
  if(!midis.length)return null;
  const obs=new Array(12).fill(0);for(const m of midis)obs[((m%12)+12)%12]++;
  const exp=new Array(12).fill(0),codes=TABLES[table]||TABLES['historical-a'];
  const total=Object.values(AVERAGE_COMPOSITION).reduce((a,b)=>a+b,0);
  for(const [aa,w] of Object.entries(AVERAGE_COMPOSITION))exp[((codes[aa]%12)+12)%12]+=w/total;
  const ratio=pc=>(obs[pc]/midis.length+0.01)/(exp[pc]+0.01);
  const tonic=obs.indexOf(Math.max(...obs));
  const intervals=[0,12,19,24,28,31,34,36];
  let partials=intervals.map((iv,i)=>[i+1,Math.min(2.5,Math.max(0.35,ratio((tonic+iv)%12)))/Math.pow(i+1,1.25)]);
  const first=partials[0][1];partials=partials.map(([h,a])=>[h,+(a/first).toFixed(4)]);
  const amp=h=>partials[h-1][1];
  const even=amp(2)+amp(4)+amp(6),odd=amp(3)+amp(5)+amp(7),upper=amp(4)+amp(5)+amp(6)+amp(7)+amp(8);
  const label=even>odd*1.6?'orgue, registres doux':odd>even*1.3?'clarinette':upper>0.75?'cuivre':'flûte';
  return {tonic,tonicName:noteName(60+tonic).replace(/-?\d+$/,''),partials,label};
}

/* ===== Labo : temps par acide aminé et séance d'écoute ===== */
const WEIGHT_KEYS=Object.keys(TABLE_A);
/** Poids de durée par acide aminé (0,25 à 4). Hypothèse de travail : « temps d'intégration » d'un résidu. */
export function checkedWeights(input){
  if(input===null||input===undefined)return null;
  if(typeof input!=='object'||Array.isArray(input))throw new Error('Poids par acide aminé : objet attendu.');
  const out={};
  for(const [k,v] of Object.entries(input)){
    if(!WEIGHT_KEYS.includes(k))throw new Error(`Poids : acide aminé inconnu « ${k} ».`);
    const n=Number(v);if(!Number.isFinite(n)||n<0.25||n>4)throw new Error(`Poids de ${k} : entre 0,25 et 4.`);
    if(Math.abs(n-1)>1e-9)out[k]=Math.round(n*100)/100;
  }
  const keys=Object.keys(out).sort();return keys.length?Object.fromEntries(keys.map(k=>[k,out[k]])):null;
}
// Masses des résidus (Da) et nombre de codons synonymes (code génétique standard).
export const RESIDUE_MASS=Object.freeze({G:57.05,A:71.08,S:87.08,P:97.12,V:99.13,T:101.1,C:103.14,L:113.16,I:113.16,N:114.1,D:115.09,Q:128.13,K:128.17,E:129.12,M:131.19,H:137.14,F:147.18,R:156.19,Y:163.18,W:186.21});
export const CODON_COUNT=Object.freeze({A:4,R:6,N:2,D:2,C:2,Q:2,E:2,G:4,H:2,I:3,L:6,K:2,M:1,F:2,P:4,S:6,T:4,W:1,Y:2,V:4});
export const WEIGHT_PRESETS=Object.freeze({
  uniforme:{label:'Uniforme',hint:'Même durée pour chaque acide aminé.',weights:null},
  masse:{label:'Masse',hint:'Hypothèse : un résidu plus lourd reste plus longtemps.',weights:(()=>{const mean=Object.values(RESIDUE_MASS).reduce((a,b)=>a+b,0)/20;return Object.fromEntries(Object.entries(RESIDUE_MASS).map(([k,m])=>[k,Math.round(Math.min(1.6,Math.max(0.5,m/mean))*100)/100]));})()},
  codons:{label:'Codons',hint:'Hypothèse : moins de codons synonymes, intégration plus lente.',weights:Object.fromEntries(Object.entries(CODON_COUNT).map(([k,n])=>[k,Math.round((1+(4-n)*0.15)*100)/100]))},
});
/** Séance : répète un passage complet N fois (« x:N ») ou jusqu'à une durée (« t:secondes »), dernier passage tronqué. */
export function sessionResult(result,plan='x:1'){
  const m=/^(x|t):(\d+(?:\.\d+)?)$/.exec(String(plan));if(!m)throw new Error('Plan d’écoute invalide.');
  const one=result.duration;if(!(one>0))throw new Error('Passage vide.');
  const target=m[1]==='x'?one*Math.min(20,Math.max(1,Math.round(Number(m[2])))):Math.min(600,Number(m[2]));
  if(target>600+1e-9)throw new Error('Séance limitée à 10 minutes.');
  const notes=[];let pass=0;
  for(;pass*one<target-1e-9;pass++){
    for(const n of result.notes){const time=n.time+pass*one;if(time>=target-1e-9)break;const left=target-time;notes.push({...n,time,duration:Math.min(n.duration,left),gate:Math.min(n.gate,left),pass:pass+1});}
  }
  const full=Math.floor((target+1e-9)/one);
  return {...result,notes,duration:target,session:{plan:String(plan),passes:full,partial:Math.max(0,target-full*one)>1e-6?target-full*one:0,passSeconds:one}};
}
