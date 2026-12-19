/* Protéodie · Labo — banc d'essai scientifique (page autonome /labo).
   Une protéine, deux voix (table A « stimulation », table B « inhibition »), durées par acide aminé ou par codon,
   séquence codante vérifiée, homologies entre espèces, rythme (moteur du Lab 4.4), tests d'hypothèses et carnet.
   Aucun effet biologique n'est revendiqué : tout réglage autre que les tables du brevet est une hypothèse à tester. */
import {generate,sessionResult,WEIGHT_PRESETS,RESIDUE_MASS,CODON_COUNT,AA_NAMES,TABLE_A,TABLE_B,RESIDUE_EQUIVALENTS,noteName,csvFor,midiBytes,uniprotRecord,parseFasta,sequenceText,checkedWeights} from './engine.mjs';
import {renderPCM,wavFromPCM,softLimit} from './audio.mjs';
import {mixSampledPiano} from './piano.mjs';
import {createStudioProject,checkedListening,checkedJournal} from './project.mjs';
import {RAW_PROTEINS} from './data.mjs';
import {ATLAS_TOPICS,ATLAS_PROTEINS} from './catalogue-data.mjs';
import {LabRhythm} from './lab-rhythm.mjs';
import {LabPlayer} from './lab-player.mjs';
import {parseLabQuery,combineFactors,parseLabCommand,makeAllocation,permutationTest} from './lab-state.mjs';
import {checkCDS,codonFactors,relativeAdaptiveness,alignGlobal,musicalHomology,GENETIC_CODE} from './bio.mjs';
import {profileTracks,compositionChart,pitchHistogram,intervalHistogram,timeShare,dotPlot,parseCA,Structure3D,plddtColor,alignedMelodies,listeningChart,annotationTrack,findMotifs,FEATURE_FR,physChem,compositionClasses,melodyStats,intervalChart,transitionHeatmap,intervalName,hydroColor,pitchColor,KYTE_DOOLITTLE} from './lab-viz.mjs';

/* ---------- constantes ---------- */
const KEY='proteodie-labo-v2',DAY_KEY='proteodie-labo-day-v1',JOURNAL_KEY='proteodie-labo-journal-v1',BLIND_KEY='proteodie-labo-blind-v1',LIBRARY_KEY='proteodie-atelier-projects-v1';
const EPO={accession:'P01588',name:'Érythropoïétine',gene:'EPO',organism:'Homo sapiens',taxonId:9606,reviewed:true,sequence:'MGVHECPAWLWLLLSLLSLPLGLPVLGAPPRLICDSRVLERYLLEAKEAENITTGCAEHCSLNENITVPDTKVNFYAWKRMEVGQQAVEVWQGLALLSEAVLRGQALLVNSSQPWEPLQLHVDKAVSGLRSLTTLLRALGAQKEAISPPDAASAAPLRTITADTFRKLFRVYSNFLRGKLKLYTGEACRTGDR',source:'UniProtKB',url:'https://www.uniprot.org/uniprotkb/P01588/entry',features:[{type:'Signal',description:'Peptide signal',start:1,end:27},{type:'Chain',description:'Érythropoïétine',start:28,end:193}]};
const SEEDS=Object.fromEntries(RAW_PROTEINS.map(r=>{try{const p=uniprotRecord(r,r._retrievedAt);return [p.accession,p];}catch{return [null,null];}}).filter(([k])=>k));
const ATLAS=Object.fromEntries(ATLAS_PROTEINS.filter(p=>p?.accession&&p.sequence).map(p=>[p.accession,p]));
// Exemples : chacun répond à une question précise.
const EXAMPLES=[
  {acc:'P01588',label:'Érythropoïétine (EPO) · humain',why:'Exemple de départ du Lab 4.4. 193 acides aminés : peptide signal 1–27 puis chaîne mature. Idéal pour comparer précurseur et forme active, et vérifier la CDS.'},
  {acc:'P99999',label:'Cytochrome c · humain',why:'La protéine du brevet : sa partition sert de référence (période de la mélodie, tableau des 24 comptes reproduit par l’atelier du rythme).'},
  {acc:'P49286',label:'Récepteur de la mélatonine MT2 · humain',why:'Récepteur à 7 hélices transmembranaires : 7 pics d’hydropathie dans la Vue d’ensemble. Longue (362) : montre l’effet du tempo et du plan d’écoute.'},
  {acc:'Q5MQL3',label:'Défensine 2 · abeille',why:'Peptide antimicrobien court (104) : écoute rapide, pratique pour tester les durées par acide aminé.'},
  {acc:'Q06602',label:'Apidaecines · abeille',why:'Précurseur répétitif : des motifs reviennent, l’atelier du rythme y trouve des périodes.'},
  {acc:'P01308',label:'Insuline · humain (en ligne)',why:'Courte, très étudiée, présente chez beaucoup d’espèces : bon cas pour l’homologie (humain, porc, bœuf…).',online:true},
  {acc:'P0DTC2',label:'Protéine Spike · SARS-CoV-2 (en ligne)',why:'Très longue (1273) : test des fragments et de l’analyse limitée à 2000 notes.',online:true},
];
const VOICES={A:{table:'historical-a',name:'Stimulation',tag:'A',hint:'Table A du brevet (revendication 2)'},B:{table:'historical-b',name:'Inhibition',tag:'B',hint:'Table B, miroir 134 − A (revendication 3)'}};
const PROFILES=[['piano','Piano (échantillons)'],['reference','Sinusoïde pure'],['velours','Velours'],['harpe','Harpe'],['brevet','Timbre du brevet']];
const PLANS=[['x:1','1 passage'],['x:2','2 passages'],['x:3','3 passages'],['x:4','4 passages'],['x:5','5 passages'],['t:60','Jusqu’à 1 min'],['t:120','Jusqu’à 2 min'],['t:180','Jusqu’à 3 min'],['t:240','Jusqu’à 4 min'],['t:300','Jusqu’à 5 min']];
const LIMITS=[[300,'5 min par jour'],[600,'10 min par jour'],[900,'15 min par jour'],[0,'Sans limite']];
const DUR_MODES=[['uniforme','Uniforme (toutes égales)'],['masse','Masse du résidu'],['codons','Nombre de codons synonymes'],['cds','Codons réels de la CDS'],['perso','Personnalisé (tableau)']];
const ORDER=Object.keys(TABLE_A).sort((a,b)=>TABLE_A[a]-TABLE_A[b]||a.localeCompare(b));
const ROLL={W:1000,H:120,lo:56,hi:78};
const TABS=[['apercu','Vue d’ensemble'],['fiche','Fiche'],['notes','Notes'],['durees','Durées'],['cds','CDS et codons'],['homologie','Homologie'],['rythme','Rythme'],['hypotheses','Hypothèses'],['essai','Essai personnel'],['carnet','Carnet'],['methode','Méthode']];

/* ---------- utilitaires ---------- */
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(x,d=1)=>Number(x).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=x=>num(x*100,1)+' %';
const clock=s=>{s=Math.max(0,Math.floor(s));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;};
const fmt=s=>s<60?num(s,1)+' s':clock(s);
const $=id=>document.getElementById(id);
const opt=(v,l,cur)=>`<option value="${esc(v)}"${String(v)===String(cur)?' selected':''}>${esc(l)}</option>`;
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v??d;}catch{return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}}};
function download(data,name,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
const timeout=ms=>AbortSignal.timeout?AbortSignal.timeout(ms):undefined;

/* ---------- état ---------- */
const defaults=()=>({record:EPO,start:1,end:0,tempo:120,subdivision:0.5,durMode:'uniforme',custom:null,cdsStrength:0.6,tie:false,patent:false,reverse:false,shuffle:false,profile:'piano',plan:'x:1',limit:300,applied:{A:null,B:null},tab:'apercu',notesPage:0,rhythmVoice:'A',normalize:true,cds:null,rhythmMode:'uniform',pattern:'1 1 2',tuning:440,articulation:0.85,volume:0.35,open:{presets:false,protein:false,fragment:false,tempo:false,durees:false,ecriture:false,ecoute:false,fin:false},color3d:'note',tableSet:'fr',transpose:0,period:0,gapAB:1.2});
let S=(()=>{const v=store.get(KEY,null);if(v?.record?.sequence){try{sequenceText(v.record.sequence);const d=defaults();const s={...d,...v,applied:{...d.applied,...(v.applied||{})},open:{...d.open,...(v.open||{})}};if(!v.rhythmMode&&v.patent)s.rhythmMode='brevet';if(!TABS.some(([k])=>k===s.tab))s.tab='apercu';return s;}catch{}}const d=defaults();if(Number.isFinite(v?.limit))d.limit=v.limit;return d;})();
let res={A:{},B:{}},analysis=null,benchmark=null,search={q:'',results:null,busy:false,error:''},homology={list:null,other:null,result:null,busy:false,error:''},cdsUI={busy:false,error:'',log:''};
let pair=null,pairKind='dur:masse',pairBlind=true,tap={on:false,times:[]},journal=store.get(JOURNAL_KEY,[]),blindStats=store.get(BLIND_KEY,{tries:0,correct:0}),blind=null,today=0,entry=null,lastTick=0,saveAt=0,limitHit=false,wakeLock=null,flashTimer=0,pending=null,frame=0;
if(!Array.isArray(journal))journal=[];
{const v=store.get(DAY_KEY,null);today=v&&v.day===dayKey()?Number(v.seconds)||0:0;}
function dayKey(){const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;}
// Historique des réglages (annuler / rétablir) : seuls les réglages musicaux comptent, pas l'onglet ni l'affichage.
const UI_KEYS=['tab','notesPage','open','sideW','sideCollapsed','welcomed','color3d','frag3d','followNotes','durSort','rhythmVoice','normalize'];
let past=[],future=[],lastSnap=null,restoring=false;
function snap(){const o={};for(const [k,v] of Object.entries(S))if(!UI_KEYS.includes(k))o[k]=v;return JSON.stringify(o);}
function persist(){clearTimeout(persist.t);persist.t=setTimeout(()=>{store.set(KEY,S);const cur=snap();if(lastSnap&&cur!==lastSnap&&!restoring){past.push(lastSnap);if(past.length>50)past.shift();future=[];}lastSnap=cur;restoring=false;syncUndo();},200);}
function syncUndo(){const u=document.querySelector('[data-act="undo"]'),r=document.querySelector('[data-act="redo"]');if(u)u.disabled=!past.length;if(r)r.disabled=!future.length;}
function restoreSnap(json){const keep={};for(const k of UI_KEYS)keep[k]=S[k];S={...defaults(),...JSON.parse(json),...keep};restoring=true;lastSnap=json;analysis=null;player.stop();compute();persist();render();}
function undo(){if(!past.length)return;future.push(snap());restoreSnap(past.pop());say('Réglage annulé.');}
function redo(){if(!future.length)return;past.push(snap());restoreSnap(future.pop());say('Réglage rétabli.');}
const player=new LabPlayer({onTick:()=>tick(),onEnd:()=>tick()});

/* ---------- lien : /labo?acc=P01588&bpm=120&v=0.5&d=masse&tie=1&b=1&r=0&p=x:3&s=28&e=193&t=piano ---------- */
(function readURL(){
  const raw=location.search.slice(1)||(location.hash.match(/\?(.+)$/)||[])[1]||'';if(!raw)return;const q=parseLabQuery(raw);
  if(q.acc&&q.acc!==S.record.accession){const local=localRecord(q.acc);if(local)setRecord(local,false);else pending=q.acc;}
  if(q.seq)setRecord({accession:null,name:q.name,organism:'',sequence:q.seq,source:'Lien partagé',features:[]},false);
  for(const k of ['tempo','subdivision','start','end','durMode','custom','tie','reverse','shuffle','rhythmMode','pattern','tuning','plan','profile','tableSet','transpose','period'])if(k in q)S[k]=q[k];
  history.replaceState(null,'',location.pathname);
})();
function shareURL(){
  const q=new URLSearchParams(),r=S.record;
  if(r.accession)q.set('acc',r.accession);else if(r.sequence.length<=1200){q.set('seq',r.sequence);q.set('name',r.name.slice(0,60));}
  if(S.start>1)q.set('s',S.start);if(S.end)q.set('e',S.end);q.set('bpm',S.tempo);q.set('v',S.subdivision);
  if(S.durMode!=='uniforme')q.set('d',S.durMode==='perso'&&S.custom?Object.entries(S.custom).map(([k,x])=>k+x).join(','):S.durMode);
  if(S.tie)q.set('tie','1');if(rhythmMode()==='brevet')q.set('b','1');if(rhythmMode()==='pattern')q.set('pat',S.pattern);if(S.tuning!==440)q.set('hz',S.tuning);if(S.tableSet==='us')q.set('tb','us');if(S.transpose)q.set('tr',S.transpose);if(S.period&&rhythmMode()==='brevet')q.set('per',S.period);if(S.reverse)q.set('r','1');if(S.shuffle)q.set('m','1');if(S.plan!=='x:1')q.set('p',S.plan);q.set('t',S.profile);
  return location.origin+location.pathname+'?'+q.toString();
}

/* ---------- calcul ---------- */
function localRecord(acc){if(acc==='P01588')return EPO;return SEEDS[acc]||ATLAS[acc]||null;}
function len(){return S.record.sequence.length;}
function endPos(){return S.end||len();}
function fragKey(){return [S.record.accession||S.record.name,len(),S.start,endPos(),S.reverse,S.shuffle].join('|');}
function nps(){return S.tempo/60/S.subdivision;}
function rec(){
  if(!S.shuffle)return S.record;
  const s=S.record.sequence,a=S.start-1,b=endPos(),frag=[...s.slice(a,b)];let seed=0;for(const c of (S.record.accession||S.record.name)+b)seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};for(let i=frag.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[frag[i],frag[j]]=[frag[j],frag[i]];}
  return {...S.record,sequence:s.slice(0,a)+frag.join('')+s.slice(b)};
}
function weights(){if(S.durMode==='masse')return WEIGHT_PRESETS.masse.weights;if(S.durMode==='codons')return WEIGHT_PRESETS.codons.weights;if(S.durMode==='perso')return S.custom;return null;}
// Codons de la CDS vérifiée, indexés par position de résidu (1…n). Null si absente ou non conforme.
function codonAt(){const c=S.cds;if(!c?.codons||c.length!==len())return null;return c.codons;}
function cdsFactors(){
  if(S.durMode!=='cds'||S.shuffle)return null;const codons=codonAt();if(!codons)return null;
  return codonFactors(codons.slice(S.start-1,endPos()),S.cdsStrength);
}
function noteFactors(v){
  const n=endPos()-S.start+1,base=cdsFactors(),ap=S.applied[v]&&S.applied[v].key===fragKey()?S.applied[v]:null;
  return combineFactors(n,base,ap?.factors);
}
function rhythmMode(){return S.rhythmMode||(S.patent?'brevet':'uniform');}
function tableFor(v){return S.tableSet==='us'?(v==='A'?'us-a':'us-b'):VOICES[v].table;}
function settings(v,extra={}){return {table:tableFor(v),transpose:S.transpose||0,period:rhythmMode()==='brevet'?(S.period||0):0,tempo:S.tempo,subdivision:S.subdivision,start:S.start,end:endPos(),tie:S.tie,reverse:S.reverse,rhythm:rhythmMode(),pattern:rhythmMode()==='pattern'?S.pattern:'1',weights:weights(),noteFactors:noteFactors(v),tuning:S.tuning,articulation:S.articulation,volume:S.volume,...extra};}
function compute(){
  S.start=Math.min(Math.max(1,Math.round(S.start)||1),len());if(S.end&&(S.end<S.start||S.end>len()))S.end=0;
  for(const v of ['A','B']){try{const result=generate(rec(),settings(v));res[v]={result,session:sessionResult(result,S.plan)};}catch(e){res[v]={error:e.message};}}
  const mids=['A','B'].flatMap(v=>res[v].result?res[v].result.notes.map(n=>n.midi):[]);if(mids.length){let lo=Math.min(...mids)-1,hi=Math.max(...mids)+1;if(hi-lo<22){const pad=Math.ceil((22-(hi-lo))/2);lo-=pad;hi+=pad;}ROLL.lo=lo;ROLL.hi=hi;}
}
function planLabel(){return (PLANS.find(([p])=>p===S.plan)||[,''])[1];}

/* ---------- rendu ---------- */
const IC={link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',doc:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1.9-1.1 1.6M12 17h.01"/>',chat:'<path d="M5 5h14v10h-8l-4 4v-4H5z"/>',app:'<path d="M4 11l8-7 8 7v9H4z"/>',sliders:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',chart:'<path d="M4 20V11M10 20V4M16 20v-7M22 20H2"/>',play:'<path d="M8 5l11 7-11 7z" fill="currentColor"/>',pause:'<path d="M8 5v14M16 5v14"/>',close:'<path d="M6 6l12 12M18 6L6 18"/>',spark:'<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',flask:'<path d="M9 3h6"/><path d="M10 3v6.2L4.6 18.4A1.8 1.8 0 0 0 6.2 21h11.6a1.8 1.8 0 0 0 1.6-2.6L14 9.2V3"/><path d="M7.2 15h9.6"/>',send:'<path d="M4 12l16-8-6 16-2-7z"/>',collapse:'<path d="M15 6l-6 6 6 6M20 4v16"/>',expand:'<path d="M9 6l6 6-6 6M4 4v16"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',prev:'<path d="M15 6l-6 6 6 6"/>',next:'<path d="M9 6l6 6-6 6"/>'};
const ic=(n,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const MARK='<svg class="lx-mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#111827"/><rect x="9" y="11" width="3" height="10" rx="1.5" fill="#fff"/><rect x="14.5" y="5.5" width="3" height="21" rx="1.5" fill="#fff"/><rect x="20" y="8.5" width="3" height="15" rx="1.5" fill="#fff"/></svg>';
let sheet=false;
function paintRanges(){document.querySelectorAll('input[type=range]').forEach(r=>{const mn=Number(r.min)||0,mx=Number(r.max)||100;r.style.setProperty('--p',((Number(r.value)-mn)/(mx-mn||1)*100)+'%');});}
function render(){
  const app=$('lx'),y=scrollY,focus=document.activeElement?.id;
  app.innerHTML=`${topbar()}<div class="lx-grid${S.sideCollapsed?' collapsed':''}" style="--side-w:${Math.min(460,Math.max(240,S.sideW||300))}px"><button type="button" class="lx-rail" data-act="side-toggle" title="Afficher les réglages">${ic('expand',16)}<span>Réglages</span></button><aside class="lx-side${sheet?' open':''}" aria-label="Réglages"><div class="lx-resizer" data-resize title="Glisser pour élargir ou réduire" aria-hidden="true"></div><div class="lx-side-top"><strong>Réglages</strong><span><button type="button" class="lx-b sm" data-act="side-all" title="Tout ouvrir ou tout fermer">${Object.values(S.open||{}).some(Boolean)?'Tout fermer':'Tout ouvrir'}</button><button type="button" class="lx-b sm" data-act="side-toggle" title="Réduire la colonne des réglages" aria-label="Réduire">${ic('collapse',14)}</button></span></div><div class="lx-sheet-head"><strong>Réglages</strong><button type="button" class="lx-b sm" data-act="sheet-close">${ic('close',14)} Fermer</button></div><div class="lx-side-body">${sideHTML()}</div></aside><div class="lx-scrim" data-act="sheet-close"></div><main class="lx-main" id="lx-main">${mainHTML()}</main></div>${dock()}${chatHTML()}<div class="lx-chat-scrim" data-act="chat-close"></div>`;
  scrollTo(0,y);if(focus)$(focus)?.focus({preventScroll:true});paintRanges();mountPanel();tick();
}
function topbar(){
  const r=S.record,btn=(act,icon,label,title)=>`<button type="button" class="lx-b lx-ib" data-act="${act}" title="${title}" aria-label="${label}">${ic(icon,17)}<span class="lx-bl">${label}</span></button>`;
  return `<header class="lx-top"><a class="lx-brand" href="./" title="Retour à l’application">${MARK}<span class="lx-wm">Labo</span></a>
  <div class="lx-top-id"><strong>${esc(r.name)}</strong><span>${esc([r.gene,r.organism,r.accession,len()+' aa'].filter(Boolean).join(' · '))}${S.shuffle?' · <em class="lx-warn-t">témoin mélangé</em>':''}</span></div>
  <div class="lx-top-act">${btn('share','link','Copier le lien','Copier un lien qui garde tous les réglages')}${btn('report','doc','Rapport','Rapport imprimable : protéine, réglages, graphiques, CDS, homologie')}${btn('help','help','Aide','Comment utiliser le Labo')}<button type="button" class="lx-b lx-ib" data-act="chat-open" title="Assistant du Labo : réglages en français et questions" aria-label="Assistant">${ic('chat',17)}<span class="lx-bl">Assistant</span></button><a class="lx-b lx-ib ghost" href="./" title="Retour à l’application" aria-label="Application">${ic('app',17)}<span class="lx-bl">Application</span></a></div><span class="lx-flash" id="lx-flash" role="status"></span></header>
  <div class="lx-help" id="lx-help" hidden><ol><li><b>Protéine</b> : un exemple (avec la raison du choix), une recherche UniProt ou une séquence collée.</li><li><b>Écoutez</b> A (stimulation) et B (inhibition). <kbd>A</kbd> <kbd>B</kbd> lancent une voix, <kbd>Espace</kbd> met en pause, <kbd>Échap</kbd> arrête. Cliquez dans une partition pour vous y déplacer.</li><li><b>Réglez</b> à gauche : tempo, durées (masse, codons, CDS), fusion des notes, phrasé, plan d’écoute.</li><li><b>Analysez</b> avec les onglets : codons réels, homologie entre espèces, rythme, hypothèses. Chaque écoute va dans le carnet.</li></ol></div>`;
}
let cmd={busy:false,out:null};
const CMD_TRIES=['Insuline humaine, 5 notes par seconde, compare avec la souris','Chaîne mature, durées par vrais codons, fusion','Phrasé du brevet, 3 passages, piano, écoute les deux'];
function cmdHTML(){
  const o=cmd.out;
  return `<section class="lx-cmd" aria-label="Protéine et assistant">
  <div class="lx-tool"><form class="lx-cmd-s" data-form="search2" role="search"><span>${ic('search',15)}</span><input id="lx-q2" type="search" autocomplete="off" placeholder="Chercher une protéine dans UniProt : nom, gène ou accession" value="${esc(search.q)}" aria-label="Rechercher une protéine dans UniProt"><button class="lx-b" type="submit">${search.busy?'…':'Chercher'}</button></form>
  <select id="lx-example2" aria-label="Exemples expliqués"><option value="">Exemples expliqués…</option>${EXAMPLES.map(e=>opt(e.acc,e.label,'')).join('')}</select>
  <button type="button" class="lx-b lx-ai-btn" data-act="chat-open" title="Demander en français : réglages, comparaisons, questions">${ic('chat',15)}<span>Assistant</span></button></div>
  ${search.results?`<ul class="lx-results top">${search.results.length?search.results.map((p,i)=>`<li><button type="button" data-act="pick" data-i="${i}"><b>${esc(p.name)}</b><span>${esc([p.gene,p.organism].filter(Boolean).join(' · '))}</span><small>${esc(p.accession)} · ${p.sequence.length} aa${p.reviewed?' · Swiss-Prot':''}</small></button></li>`).join(''):'<li class="lx-muted">Aucun résultat. Essayez le nom anglais ou le gène.</li>'}</ul>`:''}${search.error?`<p class="lx-err">${esc(search.error)}</p>`:''}
  ${o&&!chat.open?`<div class="lx-cmd-out" role="status"><span class="lx-cmd-q">${esc(o.q||'')}</span>${o.items.map(x=>`<span class="lx-done${x.startsWith('✗')?' ko':''}">${esc(x.replace(/^✗ /,''))}</span>`).join('')}${o.reply?`<p>${esc(o.reply)}</p>`:''}<button type="button" class="lx-link" data-act="cmd-close">Masquer</button></div>`:''}
  </section>`;
}
function renderCmd(){const el=document.querySelector('.lx-cmd');if(el){const f=document.activeElement?.id;el.outerHTML=cmdHTML();if(f)$(f)?.focus({preventScroll:true});}}
const NOTE_VALUE={blanche:2,noire:1,croche:.5,double:.25,triple:.125};
function stateLine(){return `${S.record.name} (${S.record.accession||'séquence'}, ${len()} aa), fragment ${S.start}-${endPos()}, ${summary()}`;}
async function applyActions(a){
  const done=[];
  if(a.protein){
    const key=String(a.protein).trim(),acc=key.toUpperCase();let r=localRecord(acc);
    try{
      if(!r&&/^(?:[OPQ][0-9][A-Z0-9]{3}[0-9]|[A-NR-Z][0-9](?:[A-Z][A-Z0-9]{2}[0-9]){1,2})$/.test(acc))r=uniprotRecord(await uniprotEntry(acc));
      if(!r){const clean=key.replace(/[():"*\\]/g,' ').trim(),org=a.organism?` AND organism_name:"${String(a.organism).replace(/"/g,'')}"`:'';let list=await uniprotSearch(`(protein_name:"${clean}" OR gene_exact:"${clean}")${org} AND reviewed:true`,5);if(!list.length&&org)list=await uniprotSearch(`(protein_name:"${clean}" OR gene_exact:"${clean}") AND reviewed:true`,5);r=list[0];}
    }catch{}
    if(r){setRecord(r,false);done.push(`${r.name}${r.organism?' · '+r.organism:''} chargée`);}else done.push('✗ Protéine introuvable : '+key);
  }
  if(a.fragment){const f=t=>(S.record.features||[]).find(x=>x.type===t);
    if(Array.isArray(a.fragment)){const [s,e]=a.fragment.map(Number);if(s>=1&&e>=s&&e<=len()){S.start=s;S.end=e===len()?0:e;done.push(`résidus ${s}–${e}`);}else done.push('✗ Fragment hors de la protéine');}
    else if(a.fragment==='mature'||a.fragment==='signal'){const c=f(a.fragment==='mature'?'Chain':'Signal');if(c){S.start=c.start;S.end=c.end;done.push((a.fragment==='mature'?'chaîne mature ':'peptide signal ')+c.start+'–'+c.end);}else{const peps=(S.record.features||[]).filter(x=>x.type==='Peptide');done.push(a.fragment==='mature'&&peps.length?`✗ Pas de chaîne mature unique : la forme active est faite de ${peps.length} peptides (${peps.map(x=>x.description||x.start+'–'+x.end).join(', ')}). Choisissez-en un dans « Annotations UniProt ».`:'✗ Pas de '+(a.fragment==='mature'?'chaîne mature':'peptide signal')+' annoté');}}
    else{S.start=1;S.end=0;done.push('protéine entière');}}
  if(a.noteValue&&NOTE_VALUE[a.noteValue]){S.subdivision=NOTE_VALUE[a.noteValue];done.push('une note = '+a.noteValue);}
  if(a.tempo>=30&&a.tempo<=300){S.tempo=Math.round(a.tempo);done.push(S.tempo+' BPM');}
  if(a.notesPerSecond>=1&&a.notesPerSecond<=12){const n=Number(a.notesPerSecond);let t=Math.round(n*60*S.subdivision);if(t<30||t>300){S.subdivision=n>=4?.25:.5;t=Math.round(n*60*S.subdivision);}S.tempo=Math.max(30,Math.min(300,t));done.push(num(nps())+' notes/s');}
  if(['uniforme','masse','codons'].includes(a.durations)){S.durMode=a.durations;done.push('durées : '+a.durations);}
  if(typeof a.tie==='boolean'){S.tie=a.tie;done.push(a.tie?'fusion des notes':'sans fusion');}
  if(typeof a.patent==='boolean'){S.rhythmMode=a.patent?'brevet':'uniform';done.push(a.patent?'phrasé du brevet':'rythme régulier');}
  if(typeof a.pattern==='string'&&/^(\d+(\.\d+)?\s*)+$/.test(a.pattern.trim())){S.rhythmMode='pattern';S.pattern=a.pattern.trim();done.push('motif '+S.pattern);}
  if(typeof a.reverse==='boolean'){S.reverse=a.reverse;done.push(a.reverse?'lecture à l’envers':'sens normal');}
  if(typeof a.shuffle==='boolean'){S.shuffle=a.shuffle;done.push(a.shuffle?'témoin mélangé':'vraie séquence');}
  if(PROFILES.some(([k])=>k===a.timbre)){S.profile=a.timbre;done.push('timbre '+(PROFILES.find(p=>p[0]===a.timbre)[1]));}
  if(PLANS.some(([k])=>k===a.plan)){S.plan=a.plan;done.push(planLabel());}
  if(a.table==='us'||a.table==='fr'){S.tableSet=a.table;done.push(a.table==='us'?'tables US 2002':'tables FR 1993');}
  if(Number.isInteger(a.transpose)&&Math.abs(a.transpose)<=12){S.transpose=a.transpose;done.push('transposition '+(a.transpose>0?'+':'')+a.transpose);}
  if(a.tuning>=400&&a.tuning<=480){S.tuning=Number(a.tuning);done.push(S.tuning+' Hz');}
  if(TABS.some(([k])=>k===a.tab))S.tab=a.tab;
  analysis=null;compute();persist();render();
  if(a.durations==='cds'){if(!codonAt()&&S.record.accession)await fetchCDS();if(codonAt()){S.durMode='cds';compute();persist();render();done.push('durées par vrais codons (CDS vérifiée)');}else done.push('✗ CDS introuvable pour cette protéine');}
  if(a.compareSpecies){S.tab='homologie';render();const hit=await findOrtholog(a.compareSpecies);if(hit){runHomology(hit);done.push(`comparé à ${hit.name} · ${hit.organism} (${pct(homology.result?.aln.identity||0)} identiques)`);}else done.push('✗ Pas d’équivalent trouvé chez '+a.compareSpecies+' dans Swiss-Prot');}
  if(a.tab&&!a.compareSpecies)document.querySelector('.lx-tabs')?.scrollIntoView({behavior:'smooth',block:'start'});
  for(const d of (Array.isArray(a.do)?a.do:[])){
    if(d==='cds'&&S.record.accession){if(!codonAt())await fetchCDS();done.push(codonAt()?'CDS vérifiée : '+(S.cds?.source||''):'✗ CDS introuvable');}
    if(d==='report'){download(reportHTML(),'rapport-labo-'+(S.record.accession||'sequence')+'.html','text/html;charset=utf-8');done.push('rapport téléchargé');}
    if(d==='share'){const url=shareURL();try{await navigator.clipboard.writeText(url);done.push('lien copié');}catch{done.push('lien : '+url);}}
    if(d==='propose'){S.tab='rythme';render();proposeRhythm();done.push('phrasés proposés (onglet Rythme)');}
    if(d==='blind'){S.tab='hypotheses';render();done.push('onglet Hypothèses : lancez l’essai à l’aveugle');}
  }
  if(['A','B','AB'].includes(a.play)){await play(a.play);done.push('lecture '+(a.play==='AB'?'A puis B':a.play));}
  return done;
}
function pruneActions(a,text){
  const s=String(text).toLowerCase(),o={...a},cur=S.record,low=x=>String(x||'').toLowerCase();
  if(o.protein&&[low(cur.accession),low(cur.name),low(cur.gene)].includes(low(o.protein)))delete o.protein;
  if(o.organism&&!o.protein)delete o.organism;
  if(o.fragment==='entiere'&&S.start===1&&!S.end)delete o.fragment;
  if(Array.isArray(o.fragment)&&Number(o.fragment[0])===S.start&&Number(o.fragment[1])===endPos())delete o.fragment;
  if(o.tempo===S.tempo)delete o.tempo;if(o.notesPerSecond&&Math.abs(o.notesPerSecond-nps())<1e-6)delete o.notesPerSecond;if(o.noteValue&&NOTE_VALUE[o.noteValue]===S.subdivision)delete o.noteValue;
  if(o.durations===S.durMode)delete o.durations;if(o.tie===S.tie)delete o.tie;if(o.patent===(rhythmMode()==='brevet'))delete o.patent;if(o.reverse===S.reverse)delete o.reverse;if(o.shuffle===S.shuffle)delete o.shuffle;
  if(o.timbre===S.profile)delete o.timbre;if(o.plan===S.plan)delete o.plan;if(o.table===(S.tableSet||'fr'))delete o.table;if(o.transpose===(S.transpose||0))delete o.transpose;if(o.tuning===S.tuning)delete o.tuning;if(o.tab===S.tab)delete o.tab;
  if(o.play&&!/[ée]cout|joue|lance|entend|play/.test(s))delete o.play;
  return o;
}
let chat={open:false,msgs:(()=>{try{return JSON.parse(sessionStorage.getItem('proteodie-labo-chat')||'[]');}catch{return [];}})()};
function saveChat(){try{sessionStorage.setItem('proteodie-labo-chat',JSON.stringify(chat.msgs.slice(-40)));}catch{}}
async function runCommand(text){
  text=String(text||'').trim();if(!text||cmd.busy)return;
  const local=parseLabCommand(text),question=/\?|pourquoi|comment|qu'est|explique|quel(le)?s? /i.test(text),code=(()=>{try{return localStorage.getItem('proteodie-chat-code-v1')||'';}catch{return '';}})();
  cmd={busy:true,out:{items:['…'],reply:''}};renderCmd();
  let actions=local,reply='',extra={};
  const wantsInfo=/(à quoi sert|a quoi sert|fonction|r[ôo]le|que fait|maladie|localis|tissu|r[ée]sum|fiche|qu.est[- ]ce que (?:cette|la) prot)/i.test(text)&&!local.protein;
  const wantsDiscovery=/(quelles? prot[ée]ines?|cherche[rz]? des prot|trouve[rz]? des prot|prot[ée]ines? (?:li[ée]es?|associ[ée]es?|impliqu[ée]es?|en lien))/i.test(text);
  if(wantsDiscovery){
    chat.msgs.push({role:'user',text});chat.busy=true;renderChat();
    if(!code){chat.msgs.push({role:'assistant',reply:'La recherche par sujet passe par l’assistant en ligne : ouvrez une fois le lien d’invitation du Chat. En attendant, utilisez la recherche UniProt en haut de page.'});}
    else try{const r=await fetch('api/chat',{method:'POST',headers:{'Content-Type':'application/json','x-access-code':code},body:JSON.stringify({question:text}),signal:timeout(30000)});const d=await r.json();if(!r.ok)throw new Error(d.error||'indisponible');
      chat.msgs.push({role:'assistant',reply:String(d.text||'').replace(/\*\*?|__|`/g,'').slice(0,1200),cands:(d.candidates||[]).slice(0,6).map(c=>({acc:c.accession,name:c.name,organism:c.organism,length:c.length})),refs:(d.references||[]).slice(0,4).map(x=>({title:x.title,url:x.url,meta:[x.journal,x.year].filter(Boolean).join(' · ')}))});}
    catch(e){chat.msgs.push({role:'assistant',reply:'Recherche impossible pour le moment ('+e.message+').'});}
    chat.busy=false;saveChat();cmd={busy:false,out:null};renderCmd();if(!chat.open){chat.open=true;render();}else renderChat();return;
  }
  if(wantsInfo&&S.record.accession){await fetchFiche();extra.fiche=true;if(!code){const d=fiche.data;reply=d?.function?String(d.function).replace(/\s*\(PubMed:[^)]*\)/g,'').replace(/\s*\{ECO:[^}]*\}/g,'').slice(0,600):'Pas de fonction décrite dans UniProt.';}}
  if((!Object.keys(local).length||question||wantsInfo)&&code){
    try{const r=await fetch('api/chat',{method:'POST',headers:{'Content-Type':'application/json','x-access-code':code},body:JSON.stringify({mode:'labo',question:text,state:stateLine()+(wantsInfo?' . Données UniProt de la protéine : '+ficheContext():'')}),signal:timeout(25000)});const d=await r.json();if(!r.ok)throw new Error(d.error||'Assistant indisponible.');reply=String(d.labo?.reply||'').replace(/\*\*?|__|`/g,'');actions={...pruneActions(d.labo||{},text),...local};delete actions.reply;}
    catch(e){reply=Object.keys(local).length?'':'Assistant indisponible ('+e.message+'). Les demandes simples restent comprises sans connexion.';}
  }else if(!Object.keys(local).length&&!reply){reply=code?'':'Je n’ai pas reconnu de réglage. Pour les demandes libres et les questions, ouvrez une fois le lien d’invitation du Chat (il active l’assistant).';}
  chat.msgs.push({role:'user',text});chat.busy=true;renderChat();
  let items=[];try{items=await applyActions(pruneActions(actions,text));}catch(e){items=['✗ '+e.message];}
  const outItems=items.length?items:(reply||extra.fiche?[]:['✗ Rien à appliquer']);
  cmd={busy:false,out:{q:text,items:outItems,reply}};renderCmd();
  chat.msgs.push({role:'assistant',items:outItems,reply,...extra});chat.busy=false;saveChat();renderChat();
}
const CHAT_SUGGEST=['À quoi sert cette protéine ?','Quelles protéines sont liées au sommeil ?','Chaîne mature, durées par vrais codons, fusion','Insuline humaine, 5 notes par seconde, compare avec la souris','Propose des phrasés et copie le lien'];
function chatHTML(){
  const code=(()=>{try{return localStorage.getItem('proteodie-chat-code-v1')||'';}catch{return '';}})();
  const item=x=>{const ko=x.startsWith('✗');return `<li class="${ko?'ko':''}">${ko?ic('close',12):'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>'}<span>${esc(x.replace(/^✗ /,''))}</span></li>`;};
  const msgs=chat.msgs.map(m=>m.role==='user'?`<div class="lx-cm u"><p>${esc(m.text)}</p></div>`:`<div class="lx-cm a"><span class="lx-av" aria-hidden="true">${ic('flask',13)}</span><div>${m.reply?`<p>${esc(m.reply)}</p>`:''}${(m.items||[]).length?`<ul class="lx-cm-items">${m.items.map(item).join('')}</ul>`:''}
    ${(m.cands||[]).length?`<div class="lx-cands2">${m.cands.map(c=>`<button type="button" data-act="cand-load" data-acc="${esc(c.acc)}"><b>${esc(c.name)}</b><span>${esc(c.organism||'')} · ${esc(c.acc)}${c.length?' · '+c.length+' aa':''}</span><em>Charger</em></button>`).join('')}</div>`:''}
    ${(m.refs||[]).length?`<ul class="lx-refs">${m.refs.map(x=>`<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a><small>${esc(x.meta)}</small></li>`).join('')}</ul>`:''}
    ${m.fiche?'<button type="button" class="lx-link" data-act="tab" data-tab="fiche">Ouvrir la fiche complète</button>':''}</div></div>`).join('');
  return `<aside class="lx-chat${chat.open?' open':''}" aria-label="Assistant du Labo"><header><div><strong>Assistant</strong><small>${code?'Réglages en français et questions sur le Labo':'Réglages courants compris sans connexion'}</small></div>${chat.msgs.length?'<button type="button" class="lx-b sm ghost" data-act="chat-clear">Effacer</button>':''}<button type="button" class="lx-b sm" data-act="chat-close" aria-label="Fermer l’assistant">${ic('close',14)}</button></header>
  <div class="lx-chat-log" id="lx-chat-log">${msgs||`<div class="lx-chat-empty"><p>Écrivez ce que vous voulez régler, comparer ou comprendre. Le Labo applique les réglages et liste ce qu’il a fait.</p><div class="lx-sugg">${CHAT_SUGGEST.map(q=>`<button type="button" data-act="chat-try" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>`}${chat.busy?'<div class="lx-cm a"><span class="lx-av" aria-hidden="true">'+ic('flask',13)+'</span><div><p class="lx-typing"><i></i><i></i><i></i></p></div></div>':''}</div>
  <form class="lx-chat-f" data-form="chat"><textarea id="lx-chat-in" rows="1" placeholder="Ex. « EPO, 4 notes/s, fusion, compare avec le porc »" aria-label="Message à l’assistant"></textarea><button type="submit" class="lx-send" aria-label="Envoyer">${ic('send',16)}</button></form>
  <footer>${code?'':'Questions libres : ouvrez une fois le lien d’invitation du Chat. · '}<a class="lx-link" href="./#/chat">Chat expert avec sources ↗</a></footer></aside>`;
}
function renderChat(){const el=document.querySelector('.lx-chat');if(!el)return;const f=document.activeElement?.id;el.outerHTML=chatHTML();const log=$('lx-chat-log');if(log)log.scrollTop=log.scrollHeight;if(f)$(f)?.focus({preventScroll:true});}
function dock(){
  return `<nav class="lx-dock" aria-label="Actions rapides"><div class="lx-dock-prog"><i id="lx-dock-bar"></i></div>
  <button type="button" class="lx-dk dA" data-act="play" data-voice="A" data-dock="A"><span class="lx-dpl">${ic('play',16)}</span><span>Voix A</span></button>
  <button type="button" class="lx-dk dB" data-act="play" data-voice="B" data-dock="B"><span class="lx-dpl">${ic('play',16)}</span><span>Voix B</span></button>
  <button type="button" class="lx-dk" data-act="sheet-open">${ic('sliders',20)}<span>Réglages</span></button>
  <button type="button" class="lx-dk" data-act="chat-open">${ic('chat',20)}<span>Assistant</span></button>
  <button type="button" class="lx-dk" data-act="to-tabs">${ic('chart',20)}<span>Analyse</span></button></nav>`;
}
function quickHTML(){
  const rm=rhythmMode(),chip=(k,l,on)=>`<button type="button" class="lx-qc${on?' on':''}" data-act="qtoggle" data-k="${k}" aria-pressed="${on}">${l}</button>`;
  return `<section class="lx-quick" aria-label="Réglages rapides"><div class="lx-q-tempo"><button type="button" class="lx-round" data-act="bpm-step" data-d="-5" aria-label="Ralentir">−</button><div class="lx-q-val"><b id="lx-qbpm">${S.tempo}</b><small id="lx-qnps">BPM · ${num(nps())} notes/s</small></div><button type="button" class="lx-round" data-act="bpm-step" data-d="5" aria-label="Accélérer">+</button></div>
  <input id="lx-qtempo" class="lx-range" type="range" min="30" max="300" value="${S.tempo}" aria-label="Tempo">
  <div class="lx-q-row"><label><span>Durées</span><select id="lx-qdur">${DUR_MODES.map(([k,l])=>opt(k,l.replace(/ \(.*\)/,'')+(k==='cds'&&!codonAt()?' — CDS à charger':''),S.durMode)).join('')}</select></label><label><span>Plan d’écoute</span><select id="lx-qplan">${PLANS.map(([k,l])=>opt(k,l,S.plan)).join('')}</select></label></div>
  <div class="lx-q-chips">${chip('tie','Fusion',S.tie)}${chip('patent','Phrasé du brevet',rm==='brevet')}${chip('reverse','Inverse',S.reverse)}${chip('shuffle','Mélangé',S.shuffle)}<button type="button" class="lx-qc more" data-act="sheet-open">Plus de réglages…</button></div></section>`;
}
function field(label,html,hint=''){return `<label class="lx-f"><span>${label}</span>${html}${hint?`<small>${hint}</small>`:''}</label>`;}
const PRESET_KEY='proteodie-labo-presets-v1';
const PRESET_FIELDS=['tempo','subdivision','durMode','custom','cdsStrength','tie','rhythmMode','pattern','period','reverse','shuffle','profile','plan','limit','tableSet','transpose','tuning','articulation','volume','gapAB'];
const BUILTIN_PRESETS=[
  {name:'Brevet strict · tables FR, régulier, 4 n/s',settings:{tempo:120,subdivision:.5,durMode:'uniforme',tie:false,rhythmMode:'uniform',reverse:false,shuffle:false,tableSet:'fr',transpose:0,tuning:440}},
  {name:'Phrasé du brevet · cadences et accents',settings:{tempo:120,subdivision:.5,rhythmMode:'brevet',period:0,tie:false,tableSet:'fr',transpose:0}},
  {name:'Lab 4.4 · piano, croches, 4 n/s',settings:{tempo:120,subdivision:.5,profile:'piano',durMode:'uniforme',tie:false,rhythmMode:'uniform',plan:'x:1'}},
  {name:'Temps d’intégration · vrais codons + fusion',settings:{durMode:'cds',cdsStrength:.6,tie:true}},
  {name:'Méditatif · 2 n/s, velours, legato',settings:{tempo:120,subdivision:1,profile:'velours',articulation:1,tie:true}},
];
function presetOf(s){const o={};for(const k of PRESET_FIELDS)if(s[k]!==undefined)o[k]=structuredClone(s[k]);return o;}
function allPresets(){return [...BUILTIN_PRESETS.map(p=>({...p,builtin:true})),...store.get(PRESET_KEY,[]).filter(p=>p&&p.name&&p.settings)];}
function presetsHTML(){const all=allPresets();return `<div class="lx-presets"><div class="lx-row"><select id="lx-preset" aria-label="Préréglages">${all.map((p,i)=>`<option value="${i}">${p.builtin?'':'★ '}${esc(p.name)}</option>`).join('')}</select><button type="button" class="lx-b sm strong" data-act="preset-apply">Appliquer</button><button type="button" class="lx-b sm" data-act="preset-del" title="Supprimer ce préréglage (les vôtres seulement)">✕</button></div><div class="lx-row"><input id="lx-preset-name" maxlength="40" placeholder="Nom pour enregistrer les réglages actuels"><button type="button" class="lx-b sm" data-act="preset-save">Enregistrer</button></div></div>`;}
function sec(id,title,summary,body){return `<details class="lx-s" data-sec="${id}"${S.open[id]?' open':''}><summary><span class="lx-s-t">${title}</span><span class="lx-s-v">${summary}</span></summary><div class="lx-s-b">${body}</div></details>`;}
function sideHTML(){
  const r=S.record,chain=(r.features||[]).find(f=>f.type==='Chain'&&f.start&&f.end&&(f.start>1||f.end<len())),signal=(r.features||[]).find(f=>f.type==='Signal'),end=endPos();
  const ex=EXAMPLES.find(e=>e.acc===r.accession);
  const fragMode=S.start===1&&end===len()?'all':chain&&S.start===chain.start&&end===chain.end?'chain':signal&&S.start===signal.start&&end===signal.end?'signal':'custom';
  const w=noteFactors('A'),cdsOk=!!codonAt(),rm=rhythmMode();
  const durLabel=(DUR_MODES.find(d=>d[0]===S.durMode)||[,''])[1].replace(/ \(.*\)/,'');
  const writing=[S.tie?'fusion':'',rm==='brevet'?'phrasé':rm==='pattern'?'motif':'',S.reverse?'inverse':'',S.shuffle?'mélangé':''].filter(Boolean).join(' · ')||'régulier';
  return sec('presets','Préréglages',`${allPresets().length} disponibles`,presetsHTML())+sec('protein','Protéine',esc(r.gene||r.name.slice(0,18)),`
    ${field('Exemple',`<select id="lx-example"><option value="">Choisir un exemple…</option>${EXAMPLES.map(e=>opt(e.acc,e.label,r.accession)).join('')}</select>`,ex?esc(ex.why):'Chaque exemple est choisi pour une question précise.')}
    ${(()=>{const tp=ATLAS_TOPICS.find(x=>x.id===S.topic);return field('Sujet de l’Explorer',`<select id="lx-topic"><option value="">Choisir un sujet…</option>${ATLAS_TOPICS.map(x=>opt(x.id,x.title+' · '+x.subtitle,S.topic)).join('')}</select>`,tp?esc(tp.lead):'Les dossiers de l’application : chaque sujet propose ses protéines.')+(tp?field('Protéines du dossier',`<select id="lx-topicp"><option value="">${tp.proteinIds.length} protéine(s)…</option>${tp.proteinIds.map(id=>opt(id,(ATLAS[id]?.name||id)+' · '+id,r.accession)).join('')}</select>`):'');})()}
    <form class="lx-search" data-form="search"><input id="lx-q" type="search" placeholder="Nom, gène ou accession (EPO, CYCS…)" value="${esc(search.q)}" aria-label="Rechercher dans UniProt" autocomplete="off"><button class="lx-b" type="submit">${search.busy?'…':'Chercher'}</button></form>
    ${search.error?`<p class="lx-err">${esc(search.error)}</p>`:''}
    ${search.results?`<ul class="lx-results">${search.results.length?search.results.map((p,i)=>`<li><button type="button" data-act="pick" data-i="${i}"><b>${esc(p.name)}</b><span>${esc([p.gene,p.organism].filter(Boolean).join(' · '))}</span><small>${esc(p.accession)} · ${p.sequence.length} aa${p.reviewed?' · Swiss-Prot':''}</small></button></li>`).join(''):'<li class="lx-muted">Aucun résultat. Essayez le nom anglais ou le gène.</li>'}</ul><button type="button" class="lx-link" data-act="close-results">Fermer la liste</button>`:''}
    ${r.accession?`<p class="lx-prov">${esc(r.source||'UniProtKB')} ${r.reviewed?'· Swiss-Prot (révisée)':'· TrEMBL (non révisée)'}${r.entryVersion?` · fiche v${r.entryVersion}`:''}${r.sequenceVersion?` · séquence v${r.sequenceVersion}`:''}${r.lastSequenceUpdate?` (${esc(r.lastSequenceUpdate)})`:''}${r.retrievedAt?` · récupérée le ${new Date(r.retrievedAt).toLocaleDateString('fr-FR')}`:''} · <a href="https://www.uniprot.org/uniprotkb/${esc(r.accession)}/entry" target="_blank" rel="noopener noreferrer">fiche UniProt ↗</a></p>`:''}
    <details class="lx-paste"><summary>Coller une séquence (FASTA ou lettres)</summary><textarea id="lx-paste" rows="4" placeholder=">ma_proteine&#10;MKTAYIAKQRQISFVKSHFSRQ…"></textarea><button type="button" class="lx-b" data-act="paste">Utiliser cette séquence</button></details>`)
  +sec('fragment','Fragment',`${S.start}–${end} · ${end-S.start+1} notes`,`
    <div class="lx-row">${field('Début',`<input id="lx-start" type="number" min="1" max="${len()}" value="${S.start}">`)}${field('Fin',`<input id="lx-end" type="number" min="1" max="${len()}" value="${end}">`)}</div>
    ${field('Région',`<select id="lx-region">${opt('all',`Protéine entière (1–${len()})`,fragMode)}${chain?opt('chain',`Chaîne mature (${chain.start}–${chain.end})`,fragMode):''}${signal?opt('signal',`Peptide signal (${signal.start}–${signal.end})`,fragMode):''}${fragMode==='custom'?opt('custom',`Personnalisée (${S.start}–${end})`,fragMode):''}</select>`,'La chaîne mature est la forme active, sans le peptide signal.')}`)
  +sec('tempo','Tempo',`${S.tempo} BPM · ${num(nps())} n/s`,`
    <div class="lx-row">${field('BPM',`<input id="lx-bpm" type="number" min="30" max="300" value="${S.tempo}">`)}${field('Une note =',`<select id="lx-sub">${opt(2,'Blanche',S.subdivision)}${opt(1,'Noire',S.subdivision)}${opt(0.5,'Croche',S.subdivision)}${opt(0.25,'Double croche',S.subdivision)}${opt(0.125,'Triple croche',S.subdivision)}</select>`)}</div>
    <input id="lx-tempo" class="lx-range" type="range" min="30" max="300" value="${S.tempo}" aria-label="Tempo">
    ${field('Cadence',`<select id="lx-nps"><option value="">${num(nps())} notes par seconde</option>${[3,4,5,6].map(n=>opt(n,n+' notes par seconde','')).join('')}</select>`,'Conseil : 4 à 5 notes par seconde (120 BPM en croches = 4).')}`)
  +sec('durees','Durées',esc(durLabel),`
    ${field('Durée de chaque note',`<select id="lx-dur">${DUR_MODES.map(([k,l])=>opt(k,l+(k==='cds'&&!cdsOk?' — CDS à charger':''),S.durMode)).join('')}</select>`,durHint())}
    ${S.durMode==='cds'?field('Effet des codons rares',`<select id="lx-cdsk">${[[0.3,'Faible (jusqu’à ×1,3)'],[0.6,'Moyen (jusqu’à ×1,6)'],[1,'Fort (jusqu’à ×2)']].map(([v,l])=>opt(v,l,S.cdsStrength)).join('')}</select>`):''}
    ${S.durMode==='cds'&&!cdsOk?`<p class="lx-warn">Pas de CDS vérifiée pour cette protéine. <button type="button" class="lx-link" data-act="tab" data-tab="cds">Ouvrir l’onglet CDS</button></p>`:''}
    ${w?`<p class="lx-muted">Facteurs par note actifs (min ×${num(Math.min(...w),2)}, max ×${num(Math.max(...w),2)}).</p>`:''}`)
  +sec('ecriture','Écriture',esc(writing),`
    ${field('Rythme',`<select id="lx-rhythm">${opt('uniform','Régulier (méthode de base)',rm)}${opt('pattern','Motif personnalisé',rm)}${opt('brevet','Phrasé du brevet',rm)}</select>`,rm==='brevet'?'Périodes, cadences allongées, temps forts (Sternheimer).':rm==='pattern'?'Durées relatives répétées en boucle.':'Toutes les notes ont la même valeur.')}
    ${rm==='brevet'?field('Période du phrasé',`<select id="lx-period">${opt(0,'Automatique (détectée)',S.period||0)}${[2,3,4,5,6,7,8,9,10,11,12,14,16,20,24,32].map(n=>opt(n,n+' notes',S.period||0)).join('')}</select>`,'Le brevet découpe la mélodie en périodes ; « automatique » cherche les répétitions.'):''}
    ${rm==='pattern'?field('Motif',`<input id="lx-pattern" value="${esc(S.pattern)}" placeholder="1 1 2">`,'Ex. « 1 1 2 » : deux brèves, une longue. « 1 1 1 2 » : trois brèves, une longue.'):''}
    ${check('tie','Fusionner les notes identiques','2 croches = noire, 3 = noire pointée, 4 = blanche')}
    ${check('reverse','Lire à l’envers','Contrôle : de la fin vers le début')}
    ${check('shuffle','Témoin mélangé','Contrôle : mêmes acides aminés, ordre aléatoire')}`)
  +sec('ecoute','Écoute',`${esc((PROFILES.find(p=>p[0]===S.profile)||[,''])[1].replace(/ \(.*\)/,''))} · ${esc(planLabel())}`,`
    ${field('Timbre',`<select id="lx-profile">${PROFILES.map(([k,l])=>opt(k,l,S.profile)).join('')}</select>`)}
    ${field('Plan d’écoute',`<select id="lx-plan">${PLANS.map(([k,l])=>opt(k,l,S.plan)).join('')}</select>`)}
    ${field('Limite',`<select id="lx-limit">${LIMITS.map(([k,l])=>opt(k,l,S.limit)).join('')}</select>`)}
    ${(()=>{const longest=Math.max(res.A.session?.duration||0,res.B.session?.duration||0),left=S.limit?Math.max(0,S.limit-today):Infinity;return S.limit&&longest>left?`<p class="lx-warn">La séance (${fmt(longest)}) dépasse ce qu’il reste aujourd’hui (${clock(left)}) : la lecture s’arrêtera à la limite. Raccourcissez le fragment, accélérez le tempo ou changez de plan.</p>`:'';})()}
    <div class="lx-day"><span>Aujourd’hui</span><b id="lx-today">${clock(today)}${S.limit?' / '+clock(S.limit):''}</b><i><u id="lx-today-bar" style="width:${S.limit?Math.min(100,today/S.limit*100):0}%"></u></i></div>`)
  +sec('fin','Réglages fins',`${S.tableSet==='us'?'US 2002':'FR 1993'} · ${S.tuning} Hz${S.transpose?` · ${S.transpose>0?'+':''}${S.transpose} dt`:''} · ${({1:'legato',0.85:'normal',0.6:'détaché',0.35:'staccato'})[S.articulation]||num(S.articulation,2)}`,`
    ${field('Table du brevet',`<select id="lx-tableset">${opt('fr','Brevet français 1993 (FR 2 691 976)',S.tableSet||'fr')}${opt('us','Variante américaine 2002 (US 2002/0177186)',S.tableSet||'fr')}</select>`,S.tableSet==='us'?'Variante US : Arg et Tyr un demi-ton plus haut, Trp aussi ; en B, Gly et Ala décalés.':'Les deux tables de référence du brevet d’origine.')}
    <div class="lx-row">${field('Transposition',`<select id="lx-transpose">${[-12,-7,-5,-3,-2,-1,0,1,2,3,5,7,12].map(n=>opt(n,n===0?'Aucune':(n>0?'+':'')+n+' demi-ton'+(Math.abs(n)>1?'s':'')+(Math.abs(n)===12?' (octave)':''),S.transpose||0)).join('')}</select>`)}${field('Diapason rapide',`<select id="lx-hzp">${opt('', 'Choisir…','')}${[432,440,442,444].map(n=>opt(n,n+' Hz','')).join('')}</select>`)}</div>
    ${field('Silence entre A et B',`<select id="lx-gap">${[0.5,1.2,2,3,5].map(n=>opt(n,num(n,1)+' s',S.gapAB??1.2)).join('')}</select>`)}
    <div class="lx-row">${field('Diapason La4 (Hz)',`<input id="lx-hz" type="number" min="400" max="480" step="0.5" value="${S.tuning}">`)}${field('Articulation',`<select id="lx-art">${[[1,'Legato'],[0.85,'Normal'],[0.6,'Détaché'],[0.35,'Staccato']].map(([v,l])=>opt(v,l,S.articulation)).join('')}</select>`)}</div>
    ${field('Volume',`<input id="lx-vol" class="lx-range" type="range" min="0.05" max="0.8" step="0.05" value="${S.volume}" aria-label="Volume">`,S.tuning!==440?'Hors 440 Hz : WAV possible, MIDI indisponible (notes tempérées).':'La4 = 440 Hz : diapason de référence du brevet.')}`);
}
function durHint(){return ({uniforme:'Toutes les notes durent pareil (méthode du brevet).',masse:'Hypothèse : un résidu lourd (Trp 186 Da) dure plus qu’un léger (Gly 57 Da).',codons:'Hypothèse : moins de codons synonymes, intégration plus lente (Met, Trp : ×1,45).',cds:'Hypothèse : un codon rare attend plus longtemps son ARNt (usage des codons humains).',perso:'Vos valeurs, dans l’onglet Durées.'})[S.durMode];}
function check(key,label,hint){return `<label class="lx-c"><input type="checkbox" data-toggle="${key}"${S[key]?' checked':''}><span><b>${label}</b><small>${hint}</small></span></label>`;}
function mainHTML(){
  const welcome=cmdHTML();
  return `${welcome}${quickHTML()}<div class="lx-voices">${voice('A')}${voice('B')}</div>
  <div class="lx-bar"><button type="button" class="lx-b" data-act="play-ab">▶ A puis B</button><button type="button" class="lx-b" data-act="stop">■ Arrêter</button><span class="lx-sep"></span><button type="button" class="lx-b" data-act="undo" title="Annuler le dernier réglage (⌘Z)"${past.length?'':' disabled'}>↶ Annuler</button><button type="button" class="lx-b" data-act="redo" title="Rétablir (⇧⌘Z)"${future.length?'':' disabled'}>↷ Rétablir</button><span class="lx-sep"></span><span class="lx-muted">${esc(planLabel())} · ${num(nps())} notes/s · ${esc((PROFILES.find(p=>p[0]===S.profile)||[])[1])}</span></div>
  ${seqStrip()}
  <nav class="lx-tabs" role="tablist">${TABS.map(([k,l],i)=>`<button type="button" role="tab" aria-selected="${S.tab===k}" class="${S.tab===k?'on':''}" data-act="tab" data-tab="${k}"><span class="lx-tn">${i+1}</span>${l}</button>`).join('')}</nav>
  <section class="lx-panel" id="lx-panel" role="tabpanel">${panelHTML()}</section>
  <p class="lx-foot">Tables A et B : brevet FR 2 691 976 (J. Sternheimer). Durées par acide aminé ou par codon, plans d’écoute et phrasés proposés sont des hypothèses à tester. Aucun effet biologique n’est établi par cet outil.</p>`;
}
function voice(v){
  const m=VOICES[v],c=res[v];
  if(c.error)return `<article class="lx-v v${v}"><header><span class="lx-tag">${m.tag}</span><div><h3>${m.name}</h3><small>${m.hint}</small></div></header><p class="lx-err">${esc(c.error)}</p></article>`;
  const r=c.result,s=c.session,midis=r.notes.map(n=>n.midi),ap=S.applied[v]&&S.applied[v].key===fragKey()?S.applied[v]:null;
  return `<article class="lx-v v${v}" data-voice="${v}"><header><span class="lx-tag">${m.tag}</span><div><h3>${m.name}</h3><small>${m.hint}</small></div><button type="button" class="lx-play" data-act="play" data-voice="${v}" aria-label="Écouter la voix ${m.name}">▶</button></header>
    <dl class="lx-stats"><div><dt>Passage</dt><dd>${fmt(r.duration)}</dd></div><div><dt>Notes</dt><dd>${r.notes.length}</dd></div><div><dt>Notes/s</dt><dd>${num(r.notes.length/r.duration)}</dd></div><div><dt>Séance</dt><dd>${fmt(s.duration)}</dd></div><div><dt>Registre</dt><dd>${noteName(Math.min(...midis))}–${noteName(Math.max(...midis))}</dd></div></dl>
    <div class="lx-roll" data-seek="${v}" title="Cliquer pour écouter à partir d’ici">${roll(v,r)}${[57,60,64,67,72,77].filter(m=>m>ROLL.lo&&m<ROLL.hi).map(m=>`<span class="lx-ry" style="top:${((ROLL.hi-m+.5)/(ROLL.hi-ROLL.lo+1)*100).toFixed(1)}%">${noteName(m)}</span>`).join('')}</div>
    <div class="lx-prog"><i id="lx-bar-${v}"></i></div>
    <footer><span class="lx-now" id="lx-now-${v}">${[ap?'rythme : '+esc(ap.name):'',S.tie?'notes fusionnées':'',rhythmMode()==='brevet'?'phrasé du brevet':rhythmMode()==='pattern'?'motif '+S.pattern:'',S.shuffle?'témoin mélangé':''].filter(Boolean).join(' · ')||'Prêt'}</span>
    <select class="lx-export" data-voice="${v}" aria-label="Exporter ou envoyer la voix ${m.name}"><option value="">Exporter…</option><option value="wav">WAV (un passage)</option><option value="midi">MIDI</option><option value="csv">CSV des notes</option><option value="save">Enregistrer dans Projets</option><option value="studio">Ouvrir dans le Studio</option></select></footer></article>`;
}
function roll(v,r){
  const {W,H,lo,hi}=ROLL,rh=H/(hi-lo+1),T=r.duration||1,id='g'+v,col=v==='A'?'#c2410c':'#4f46e5';
  const grid=[60,67,72].map(m=>`<line x1="0" x2="${W}" y1="${((hi-m+.5)*rh).toFixed(1)}" y2="${((hi-m+.5)*rh).toFixed(1)}" class="lx-gl"/>`).join('');
  const notes=r.notes,many=notes.length>2500,step=many?Math.ceil(notes.length/2500):1;
  const pts=[];for(let i=0;i<notes.length;i+=step){const n=notes[i];pts.push(`${((n.time+n.duration/2)/T*W).toFixed(1)},${((hi-n.midi+.5)*rh).toFixed(1)}`);}
  const bars=many?'':notes.map(n=>`<rect x="${(n.time/T*W).toFixed(2)}" y="${((hi-n.midi)*rh+.7).toFixed(1)}" width="${Math.max(.8,n.duration/T*W-.5).toFixed(2)}" height="${(rh-1.4).toFixed(1)}"${n.velocity&&n.velocity<.95?` opacity="${(.45+n.velocity*.5).toFixed(2)}"`:''}/>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Partition, voix ${v}">${grid}<polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-opacity=".35" stroke-width="1" vector-effect="non-scaling-stroke"/><g fill="${col}">${bars}</g><rect id="lx-hl-${v}" class="lx-hl" x="-20" y="0" width="0" height="${rh.toFixed(1)}"/><line id="lx-head-${v}" class="lx-head" x1="-5" x2="-5" y1="0" y2="${H}" vector-effect="non-scaling-stroke"/></svg>`;
}
function seqStrip(){
  if(len()>4000)return '';const s=rec().sequence,codons=codonAt(),end=endPos();
  return `<details class="lx-seq-w"${len()<=600?' open':''}><summary>Séquence${codons?' · CDS vérifiée':''} <span class="lx-muted">(la lettre jouée s’allume${codons?' ; survol : codon':''})</span></summary><div class="lx-seq" id="lx-seq">${[...s].map((c,i)=>`<span${i+1<S.start||i+1>end?' class="out"':''}${codons?` title="${i+1} · ${codons[i]}"`:''}>${c}</span>`).join('')}</div></details>`;
}

/* ---------- onglets ---------- */
let struct={acc:null,atoms:null,status:'',error:'',viewer:null,loading:null};
function durationProfile(r){
  const base=60/S.tempo*S.subdivision,out=Array(len()).fill(null);
  for(const n of r.notes){const span=(n.endPosition||n.position)-n.position+1;const lo=Math.min(n.position,n.endPosition||n.position);for(let k=0;k<span;k++)out[lo-1+k]=+(n.duration/span/base).toFixed(3);}
  return out;
}
function plainNotes(v){return generate(rec(),settings(v,{tie:false,rhythm:'uniform',noteFactors:null,weights:null}));}
function tile(v,l,h=''){return `<div class="lx-tile"${h?` title="${esc(h)}"`:''}><b>${v}</b><span>${l}</span></div>`;}
function legend3d(mode){
  if(mode==='plddt')return `<div class="lx-leg"><span><i style="background:${plddtColor(95)}"></i>très fiable &gt; 90</span><span><i style="background:${plddtColor(80)}"></i>fiable</span><span><i style="background:${plddtColor(60)}"></i>faible</span><span><i style="background:${plddtColor(30)}"></i>très faible &lt; 50 (souvent désordonné)</span></div>`;
  if(mode==='dom'){const L=(annot.list||[]).filter(f=>['Domain','Region','Repeat','Zinc finger','Transmembrane','Signal','Propeptide','Coiled coil','DNA binding'].includes(f.type)&&f.end-f.start>=3),m=domMap();return L.length?`<div class="lx-leg">${L.slice(0,8).map(f=>`<span><i style="background:${m.get(f.start)||'#d1d5db'}"></i>${esc((f.description||FEATURE_FR[f.type]||f.type).slice(0,28))}</span>`).join('')}</div>`:'<div class="lx-leg"><span class="lx-muted">Pas de domaine annoté (ou annotations en cours de chargement).</span></div>';}
  if(mode==='ss')return `<div class="lx-leg"><span><i style="background:#db2777"></i>hélice α</span><span><i style="background:#f59e0b"></i>brin β (feuillet)</span><span><i style="background:#94a3b8"></i>boucle / désordonné</span><span class="lx-muted">estimé sur la géométrie des Cα</span></div>`;
  if(mode==='hydro')return `<div class="lx-leg grad"><span>hydrophile</span><i style="background:linear-gradient(90deg,${hydroColor(-4.5)},${hydroColor(0)},${hydroColor(4.5)})"></i><span>hydrophobe</span></div>`;
  return `<div class="lx-leg grad"><span>grave</span><i style="background:linear-gradient(90deg,${[57,60,64,67,69,71,74].map(m=>pitchColor(m)).join(',')})"></i><span>aigu</span></div>`;
}
function overviewTab(){
  const a=res.A.result,b=res.B.result;if(!a||!b)return `<p class="lx-err">${esc(res.A.error||res.B.error)}</p>`;
  const seq=rec().sequence,frag=seq.slice(S.start-1,endPos()),codons=codonAt(),codonW=codons?codons.map(c=>relativeAdaptiveness(c)):null,dp=durationProfile(a),varied=dp.some(v=>v!=null&&Math.abs(v-1)>1e-3);
  const color=S.color3d||'note',pc=physChem(frag),pa=plainNotes('A'),pb=plainNotes('B'),ma=melodyStats(pa),mb=melodyStats(pb),pl=struct.acc===S.record.accession&&struct.atoms?.length?plddtArray():null;
  const disordered=pl?pl.slice(S.start-1,endPos()).filter(v=>v!=null&&v<50).length:null;
  return `<div class="lx-dash">
  <section class="lx-box a-3d"><header><h4>Structure 3D prédite <small>AlphaFold</small></h4><div class="lx-row"><select id="lx-3dcolor" aria-label="Couleur de la structure">${opt('note','Couleur : note A',color)}${opt('noteB','Couleur : note B',color)}${opt('ss','Couleur : hélices / feuillets',color)}${opt('dom','Couleur : domaines UniProt',color)}${opt('hydro','Couleur : hydropathie',color)}${opt('plddt','Couleur : confiance',color)}</select></div></header>
    <div class="lx-3d-w"><div class="lx-3d-tools"><label class="lx-c inline"><input type="checkbox" id="lx-3dfrag"${S.frag3d?' checked':''}><span>Fragment seul</span></label><button type="button" class="lx-b sm" data-act="3d-reset" title="Recentrer et relancer la rotation">Recentrer</button></div><canvas id="lx-3d" aria-label="Structure 3D de la protéine, rotation à la souris"></canvas><div class="lx-3d-tip" id="lx-3d-tip" hidden></div><p class="lx-3d-msg" id="lx-3d-msg">${S.record.accession?'Chargement de la structure AlphaFold…':'Structure disponible pour une protéine UniProt (accession).'}</p></div>
    ${legend3d(color)}
    <p class="lx-cap">N et C : début et fin de la chaîne. Chaque point est un acide aminé (atome Cα). Survolez pour lire le résidu, cliquez pour l’écouter ; pendant la lecture, la note jouée s’allume et laisse une traînée. Glisser : tourner · molette ou pincement : zoom.</p></section>
  <section class="lx-box a-prof"><header><h4>Le long de la séquence</h4><span class="lx-muted">${S.start}–${endPos()} sur ${len()}</span></header>${profileTracks({sequence:seq,start:S.start,end:endPos(),codonW,factors:varied?dp:null,plddt:pl})}
    <p class="lx-cap">Mélodie, hydropathie (segments enfouis ou transmembranaires), confiance de la structure${codonW?', rareté des codons (là où le ribosome ralentirait)':''}${varied?', durée de chaque note':''}. Le trait vertical suit la lecture.</p></section>
  <section class="lx-box a-phys"><header><h4>Propriétés du fragment</h4><span class="lx-muted">${pc.length} aa</span></header><div class="lx-tiles">
    ${tile(num(pc.mw/1000,1)+' kDa','masse moléculaire','Somme des masses moyennes des résidus + eau')}${tile(num(pc.pI,2),'pI estimé','Point isoélectrique, pKa EMBOSS')}${tile((pc.charge7>0?'+':'')+num(pc.charge7,1),'charge à pH 7')}
    ${tile(num(pc.gravy,2),'GRAVY','Hydropathie moyenne de Kyte-Doolittle : positif = hydrophobe')}${tile(pct(pc.aromatic),'aromatiques','F + W + Y')}${tile(num(pc.aliphatic,0),'indice aliphatique','Ikai 1980 : stabilité thermique relative')}
    ${tile(pct(pc.disorder),'résidus « désordre »','A R G Q S P E K (Dunker 2001)')}${tile(pc.extinction.toLocaleString('fr-FR'),'ε 280 nm (M⁻¹cm⁻¹)','Trp × 5500 + Tyr × 1490 + cystines × 125')}${tile(disordered==null?'—':disordered,'résidus pLDDT &lt; 50','Régions probablement désordonnées selon AlphaFold')}</div></section>
  ${annotBox()}
  <section class="lx-box a-mel"><header><h4>La mélodie en chiffres</h4><span class="lx-muted">mélodie brute, sans fusion</span></header><div class="lx-tiles">
    ${tile(pct(ma.repeat),'notes répétées','Même note que la précédente : la fusion les transforme en notes longues')}${tile(pct(ma.conjunct),'mouvements conjoints','1 ou 2 demi-tons')}${tile(pct(ma.disjunct),'sauts','plus de 2 demi-tons')}
    ${tile(num(ma.meanLeap,1),'saut moyen (demi-tons)')}${tile(esc(intervalName(ma.largest)),'plus grand saut')}${tile(ma.range+' dt','ambitus (A)')}
    ${tile(num(ma.turns,0),'changements de sens / 100')}${tile(num(ma.entropy,2)+' bits','entropie des intervalles','Plus élevée = mélodie moins prévisible')}${tile(pct(ma.up)+' / '+pct(mb.up),'montées A / B','Le miroir B inverse montées et descentes')}</div></section>
  <section class="lx-box a-comp"><header><h4>Composition par familles</h4></header>${compositionClasses(frag)}</section>
  <section class="lx-box a-int"><header><h4>Mouvements mélodiques</h4><span class="lx-muted">voix A</span></header>${intervalChart(pa)}<p class="lx-cap">Chaque écart entre deux notes successives, nommé comme en musique. En B, montées et descentes s’échangent.</p></section>
  ${motifBox(pa)}
  <section class="lx-box a-tr"><header><h4>Transitions entre notes</h4><span class="lx-muted">voix A</span></header>${transitionHeatmap(pa)}<p class="lx-cap">Ligne : note jouée ; colonne : note suivante. Une case foncée = enchaînement fréquent, signature de la protéine.</p></section>
  <section class="lx-box a-notes"><header><h4>Notes jouées · A et B</h4></header>${pitchHistogram(a,b)}<p class="lx-cap">La table B renverse le registre : une stimulation grave devient une inhibition aiguë.</p></section>
  <section class="lx-box a-time"><header><h4>Où va le temps</h4><span class="lx-muted">voix A</span></header>${timeShare(a)}<p class="lx-cap">Les 10 acides aminés qui occupent le plus de temps, selon les durées choisies.</p></section>
  </div>`;
}
async function mountStructure(){
  const canvas=$('lx-3d'),msg=$('lx-3d-msg');if(!canvas)return;
  const acc=S.record.accession;if(!acc)return;
  const show=()=>{if(!struct.atoms?.length){if(msg)msg.textContent=struct.error||'Aucune structure.';return;}if(msg)msg.hidden=true;struct.viewer=new Structure3D(canvas,{onPick:res=>seekResidue(res),onHover:showTip});struct.viewer.mode=S.color3d||'note';struct.viewer.onlyFrag=!!S.frag3d;struct.viewer.domMap=domMap();struct.viewer.set(struct.atoms,{sequence:S.record.sequence,start:S.start,end:endPos()});};
  if(struct.acc===acc&&(struct.atoms||struct.error)){show();return;}
  struct={acc,atoms:null,status:'',error:'',viewer:null};
  try{const r=await fetch(`https://alphafold.ebi.ac.uk/api/prediction/${encodeURIComponent(acc)}`,{signal:timeout(20000)});if(!r.ok)throw new Error(r.status===404?'Pas de modèle AlphaFold pour cette accession.':'AlphaFold indisponible ('+r.status+').');
    const info=(await r.json())[0];const f=await fetch(info.pdbUrl,{signal:timeout(30000)});if(!f.ok)throw new Error('Fichier de structure indisponible.');
    if(struct.acc!==acc)return;struct.atoms=parseCA(await f.text());struct.version=info.latestVersion||'';
  }catch(e){struct.error=e.name==='TimeoutError'?'AlphaFold ne répond pas.':e.message;}
  if(struct.acc===acc&&$('lx-3d')){show();const box=document.querySelector('.lx-box-wide svg');if(box&&struct.atoms?.length){const seq=rec().sequence,codons=codonAt(),dp=durationProfile(res.A.result),varied=dp.some(v=>v!=null&&Math.abs(v-1)>1e-3);box.outerHTML=profileTracks({sequence:seq,start:S.start,end:endPos(),codonW:codons?codons.map(c=>relativeAdaptiveness(c)):null,factors:varied?dp:null,plddt:plddtArray()});}}
}
function showTip(n){const tip=$('lx-3d-tip');if(!tip)return;if(!n){tip.hidden=true;return;}const aa=S.record.sequence[n.res-1]||'?',k=RESIDUE_EQUIVALENTS[aa]||aa,cod=codonAt();tip.hidden=false;tip.style.left=Math.min(n.x+14,(tip.parentElement.clientWidth||300)-190)+'px';tip.style.top=Math.max(4,n.y-10)+'px';
  tip.innerHTML=`<b>${n.res} · ${esc(AA_NAMES[k]||aa)}</b><span>A ${TABLE_A[k]!=null?noteName(TABLE_A[k]):'—'} · B ${TABLE_B[k]!=null?noteName(TABLE_B[k]):'—'}${cod?' · '+cod[n.res-1]:''}</span><span>pLDDT ${num(n.b,0)} · hydropathie ${num(KYTE_DOOLITTLE[k]??0,1)}${n.res<S.start||n.res>endPos()?' · hors fragment':''}</span>`;}
function seekResidue(pos){
  if(pos<S.start||pos>endPos()){say(`Résidu ${pos} hors du fragment ${S.start}–${endPos()}.`);return;}
  const r=res.A.result;if(!r)return;const n=r.notes.find(x=>pos>=Math.min(x.position,x.endPosition||x.position)&&pos<=Math.max(x.position,x.endPosition||x.position));if(!n)return;
  const v=player.key==='B'?'B':'A';seek(v,n.time/r.duration+1e-6);
}
function plddtArray(){const a=Array(len()).fill(null);for(const x of struct.atoms)if(x.res>=1&&x.res<=len())a[x.res-1]=x.b;return a;}
let annot={acc:null,list:null,error:'',busy:false};
const FT_FIELDS='ft_domain,ft_region,ft_repeat,ft_zn_fing,ft_dna_bind,ft_motif,ft_coiled,ft_compbias,ft_signal,ft_propep,ft_transit,ft_chain,ft_peptide,ft_transmem,ft_intramem,ft_topo_dom,ft_helix,ft_strand,ft_turn,ft_act_site,ft_binding,ft_site,ft_mod_res,ft_carbohyd,ft_lipid,ft_disulfid,ft_crosslnk';
async function fetchAnnotations(){
  const acc=S.record.accession;if(!acc||annot.acc===acc&&(annot.list||annot.busy))return;annot={acc,list:null,error:'',busy:true};
  try{const r=await fetch(`https://rest.uniprot.org/uniprotkb/${encodeURIComponent(acc)}.json?fields=${FT_FIELDS}`,{signal:timeout(20000)});if(!r.ok)throw new Error('UniProt indisponible ('+r.status+').');
    const raw=(await r.json()).features||[],out=[];
    for(const f of raw){const s=Number(f.location?.start?.value),e=Number(f.location?.end?.value);if(!s||!e)continue;const d=(f.description||'').slice(0,80);
      if(f.type==='Disulfide bond'||f.type==='Cross-link'){out.push({type:f.type,start:s,end:s,description:d+(e!==s?` (avec ${e})`:'')});if(e!==s)out.push({type:f.type,start:e,end:e,description:d+` (avec ${s})`});}
      else out.push({type:f.type,start:s,end:e,description:d});}
    if(annot.acc===acc)annot={acc,list:out,error:'',busy:false};
  }catch(e){if(annot.acc===acc)annot={acc,list:[],error:e.name==='TimeoutError'?'UniProt ne répond pas.':e.message,busy:false};}
  if(S.tab==='apercu'&&annot.acc===S.record.accession){const box=document.querySelector('.a-ann');if(box){box.outerHTML=annotBox();}if(struct.viewer){struct.viewer.domMap=domMap();if(struct.viewer.mode==='dom')struct.viewer.draw();}}
}
const DOM_PALETTE=['#0f766e','#b45309','#7c3aed','#1d4ed8','#be123c','#4d7c0f','#0369a1','#a16207'];
function domMap(){const m=new Map();if(!annot.list)return m;let k=0;for(const f of annot.list){if(!['Domain','Region','Repeat','Zinc finger','Transmembrane','Signal','Propeptide','Coiled coil','DNA binding'].includes(f.type)||f.end-f.start<3)continue;const c=f.type==='Signal'?'#94a3b8':f.type==='Transmembrane'?'#7c3aed':DOM_PALETTE[k++%DOM_PALETTE.length];for(let r=f.start;r<=f.end;r++)if(!m.has(r))m.set(r,c);}return m;}
function annotBox(){
  const L=annot.list,big=(L||[]).map((f,i)=>({...f,i})).filter(f=>f.end-f.start>=7&&!['Helix','Beta strand','Turn','Chain'].includes(f.type));
  return `<section class="lx-box a-ann"><header><h4>Annotations UniProt <small>domaines, régions, sites</small></h4>${annot.busy?'<span class="lx-muted">chargement…</span>':''}</header>
  ${!S.record.accession?'<p class="lx-muted">Disponible pour une protéine UniProt.</p>':annot.error?`<p class="lx-err">${esc(annot.error)}</p>`:L?annotationTrack(L,len(),S.start,endPos()):'<p class="lx-muted">Chargement des annotations…</p>'}
  ${big.length?`<div class="lx-ftlist">${big.slice(0,14).map(f=>`<button type="button" class="lx-ftb${S.start===f.start&&endPos()===f.end?' on':''}" data-act="ft-play" data-ft="${f.i}" title="Écouter seulement ce fragment"><b>${esc(f.description||FEATURE_FR[f.type]||f.type)}</b><span>${esc(FEATURE_FR[f.type]||f.type)} · ${f.start}–${f.end}</span></button>`).join('')}${S.start>1||S.end?'<button type="button" class="lx-ftb all" data-act="frag-all">Toute la protéine</button>':''}</div>`:''}
  <p class="lx-cap">Cliquez une région (ou un bouton) pour n’écouter que ce domaine. Les ponts disulfure et sites sont des repères ponctuels.</p></section>`;
}
function motifBox(pa){
  const ms=findMotifs(pa.notes);
  return `<section class="lx-box a-mot"><header><h4>Motifs mélodiques récurrents</h4><span class="lx-muted">voix A, mélodie brute</span></header>
  ${ms.length?`<ul class="lx-motifs">${ms.map((m,i)=>`<li><button type="button" class="lx-b sm" data-act="motif-play" data-i="${i}" aria-label="Écouter ce motif">${ic('play',12)}</button><span class="lx-mn">${m.notes.map(x=>`<span class="lx-nchip" style="--c:${pitchColor(x)}">${noteName(x)}</span>`).join('')}</span><small>${m.length} notes × ${m.count} · résidus ${m.positions.slice(0,6).join(', ')}${m.positions.length>6?'…':''}</small></li>`).join('')}</ul>`:'<p class="lx-muted">Aucune suite de 4 notes ou plus ne revient deux fois.</p>'}
  <p class="lx-cap">Des passages de la mélodie qui reviennent à l’identique. Le brevet s’appuie sur ces répétitions pour découper les phrases.</p></section>`;
}
let fiche={acc:null,data:null,error:'',busy:false};
const FICHE_FIELDS='cc_function,cc_subcellular_location,cc_tissue_specificity,cc_disease,cc_subunit,cc_ptm,cc_induction,keyword,go,xref_pdb,xref_pfam,xref_interpro,xref_reactome,xref_string,xref_ensembl,xref_alphafolddb,xref_mim,lit_pubmed_id';
const XREF=[['PDB','Structures expérimentales (PDB)',id=>`https://www.rcsb.org/structure/${id}`],['Pfam','Familles (Pfam)',id=>`https://www.ebi.ac.uk/interpro/entry/pfam/${id}`],['InterPro','Domaines (InterPro)',id=>`https://www.ebi.ac.uk/interpro/entry/InterPro/${id}`],['Reactome','Voies métaboliques (Reactome)',id=>`https://reactome.org/content/detail/${id}`],['STRING','Interactions (STRING)',id=>`https://string-db.org/network/${id}`],['Ensembl','Gène (Ensembl)',id=>`https://www.ensembl.org/id/${id}`],['MIM','Maladies (OMIM)',id=>`https://omim.org/entry/${id}`]];
async function fetchFiche(){
  const acc=S.record.accession;if(!acc)return null;if(fiche.acc===acc&&(fiche.data||fiche.busy))return fiche.data;fiche={acc,data:null,error:'',busy:true};
  try{const r=await fetch(`https://rest.uniprot.org/uniprotkb/${encodeURIComponent(acc)}.json?fields=${FICHE_FIELDS}`,{signal:timeout(20000)});if(!r.ok)throw new Error('UniProt indisponible ('+r.status+').');const j=await r.json();
    const cm=type=>(j.comments||[]).filter(c=>c.commentType===type),txt=type=>cm(type).flatMap(c=>(c.texts||[]).map(x=>x.value)).join(' ');
    const xr=db=>(j.uniProtKBCrossReferences||[]).filter(x=>x.database===db);
    const go=xr('GO').map(x=>(x.properties||[]).find(p=>p.key==='GoTerm')?.value||'').filter(Boolean);
    const d={function:txt('FUNCTION'),tissue:txt('TISSUE SPECIFICITY'),subunit:txt('SUBUNIT'),ptm:txt('PTM'),induction:txt('INDUCTION'),
      location:[...new Set(cm('SUBCELLULAR LOCATION').flatMap(c=>(c.subcellularLocations||[]).map(l=>l.location?.value).filter(Boolean)))],
      diseases:cm('DISEASE').map(c=>({name:c.disease?.diseaseId||'',desc:c.disease?.description||'',mim:c.disease?.diseaseCrossReference?.id||''})).filter(x=>x.name),
      keywords:(j.keywords||[]).map(k=>({name:k.name,cat:k.category})),go:{P:go.filter(g=>g.startsWith('P:')).map(g=>g.slice(2)),F:go.filter(g=>g.startsWith('F:')).map(g=>g.slice(2)),C:go.filter(g=>g.startsWith('C:')).map(g=>g.slice(2))},
      xrefs:Object.fromEntries(XREF.map(([db])=>[db,xr(db).map(x=>({id:x.id,props:Object.fromEntries((x.properties||[]).map(p=>[p.key,p.value]))}))])),
      pubmed:[...new Set((j.references||[]).flatMap(r=>(r.citation?.citationCrossReferences||[]).filter(c=>c.database==='PubMed').map(c=>c.id)))]};
    if(fiche.acc===acc)fiche={acc,data:d,error:'',busy:false};
  }catch(e){if(fiche.acc===acc)fiche={acc,data:null,error:e.name==='TimeoutError'?'UniProt ne répond pas.':e.message,busy:false};}
  if(S.tab==='fiche')renderPanel();return fiche.data;
}
function ficheContext(){const d=fiche.data;if(!d)return '';return [d.function&&'Fonction '+d.function,d.location.length&&'Localisation '+d.location.join(', '),d.tissue&&'Tissus '+d.tissue,d.diseases.length&&'Maladies '+d.diseases.map(x=>x.name).join(', ')].filter(Boolean).join(' . ').replace(/\(PubMed:[^)]*\)/g,'').slice(0,1100);}
function ficheTab(){
  const r=S.record;if(!r.accession)return '<p class="lx-muted">La fiche croise les bases de données d’une protéine UniProt (accession). Chargez une protéine depuis la recherche.</p>';
  if(fiche.acc!==r.accession||fiche.busy)return '<p class="lx-muted">Chargement de la fiche UniProt…</p>';
  if(fiche.error)return `<p class="lx-err">${esc(fiche.error)}</p>`;const d=fiche.data;if(!d)return '';
  const clean=s=>esc(String(s||'').replace(/\s*\(PubMed:[^)]*\)/g,'').replace(/\s*\{ECO:[^}]*\}/g,''));
  const sec=(title,body)=>body?`<section class="lx-fs"><h4>${title}</h4>${body}</section>`:'';
  const goList=(k,label)=>d.go[k].length?`<div><h5>${label} <small>${d.go[k].length}</small></h5><ul>${d.go[k].slice(0,12).map(g=>`<li>${esc(g)}</li>`).join('')}${d.go[k].length>12?`<li class="lx-muted">+ ${d.go[k].length-12} autres</li>`:''}</ul></div>`:'';
  const xrefRows=XREF.map(([db,label,url])=>{const L=d.xrefs[db]||[];if(!L.length)return '';return `<tr><td><b>${label}</b></td><td class="mono">${L.length}</td><td>${L.slice(0,8).map(x=>`<a href="${url(x.id)}" target="_blank" rel="noopener noreferrer" title="${esc(Object.entries(x.props).filter(([k,v])=>v&&v!=='-').map(([k,v])=>k+' : '+v).join(' · '))}">${esc(x.id)}</a>`).join(' ')}${L.length>8?' …':''}</td></tr>`;}).join('');
  const kw=Object.entries(d.keywords.reduce((m,k)=>{(m[k.cat]||=[]).push(k.name);return m;},{}));
  return `<div class="lx-ph"><p>Ce que les bases de données savent de <b>${esc(r.name)}</b> (${esc(r.organism||'')}). Texte d’origine en anglais (UniProtKB), liens vers chaque base. Utile pour choisir un fragment ou une protéine à comparer.</p><div class="lx-row"><a class="lx-b" href="https://www.uniprot.org/uniprotkb/${esc(r.accession)}/entry" target="_blank" rel="noopener noreferrer">UniProt ↗</a><a class="lx-b" href="https://alphafold.ebi.ac.uk/entry/${esc(r.accession)}" target="_blank" rel="noopener noreferrer">AlphaFold ↗</a><a class="lx-b" href="https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent((r.gene||r.name)+'[Gene Name]')}" target="_blank" rel="noopener noreferrer">PubMed ↗</a></div></div>
  <div class="lx-fiche">
  ${sec('Fonction',d.function?`<p>${clean(d.function)}</p>`:'<p class="lx-muted">Non renseignée.</p>')}
  ${sec('Localisation dans la cellule',d.location.length?`<div class="lx-chips">${d.location.map(l=>`<span class="lx-chip">${esc(l)}</span>`).join('')}</div>`:'')}
  ${sec('Tissus',d.tissue?`<p>${clean(d.tissue)}</p>`:'')}
  ${sec('Maladies associées',d.diseases.length?`<ul class="lx-dis">${d.diseases.map(x=>`<li><b>${esc(x.name)}</b>${x.mim?` · <a href="https://omim.org/entry/${esc(x.mim)}" target="_blank" rel="noopener noreferrer">OMIM ${esc(x.mim)}</a>`:''}<br><span>${clean(x.desc).slice(0,280)}</span></li>`).join('')}</ul>`:'')}
  ${sec('Assemblage et modifications',[d.subunit&&`<p><b>Sous-unités :</b> ${clean(d.subunit)}</p>`,d.ptm&&`<p><b>Modifications :</b> ${clean(d.ptm)}</p>`,d.induction&&`<p><b>Induction :</b> ${clean(d.induction)}</p>`].filter(Boolean).join(''))}
  ${sec('Gene Ontology',(d.go.P.length||d.go.F.length||d.go.C.length)?`<div class="lx-go">${goList('P','Processus biologiques')}${goList('F','Fonctions moléculaires')}${goList('C','Composants cellulaires')}</div>`:'')}
  ${sec('Mots-clés',kw.length?kw.map(([c,l])=>`<p class="lx-kw"><b>${esc(c)}</b> ${l.map(x=>`<span class="lx-chip">${esc(x)}</span>`).join('')}</p>`).join(''):'')}
  ${sec('Bases de données croisées',xrefRows?`<div class="lx-tw"><table class="lx-t"><tbody>${xrefRows}</tbody></table></div>`:'')}
  ${sec('Publications citées',d.pubmed.length?`<p>${d.pubmed.length} articles référencés par UniProt : ${d.pubmed.slice(0,10).map(id=>`<a href="https://pubmed.ncbi.nlm.nih.gov/${esc(id)}/" target="_blank" rel="noopener noreferrer">${esc(id)}</a>`).join(', ')}${d.pubmed.length>10?' …':''}</p>`:'')}
  </div>`;
}
let cdsAutoFor=null;
function mountPanel(){if(S.tab==='fiche'&&S.record.accession&&fiche.acc!==S.record.accession)fetchFiche();if(S.tab==='apercu'){mountStructure();fetchAnnotations();}if(S.tab==='cds'&&S.record.accession&&!S.cds&&!cdsUI.busy&&cdsAutoFor!==S.record.accession){cdsAutoFor=S.record.accession;fetchCDS();}}

function panelHTML(){
  const i=TABS.findIndex(([k])=>k===S.tab),prev=TABS[i-1],next=TABS[i+1];
  return ({apercu:overviewTab,fiche:ficheTab,notes:notesTab,durees:dureesTab,cds:cdsTab,homologie:homologyTab,rythme:rhythmTab,hypotheses:hypoTab,essai:trialTab,carnet:journalTab,methode:methodTab})[S.tab]()
    +`<nav class="lx-pnav" aria-label="Onglet précédent ou suivant">${prev?`<button type="button" data-act="tab" data-tab="${prev[0]}">${ic('prev',15)}<span>${i}. <b>${prev[1]}</b></span></button>`:'<span></span>'}${next?`<button type="button" data-act="tab" data-tab="${next[0]}"><span>${i+2}. <b>${next[1]}</b></span>${ic('next',15)}</button>`:''}</nav>`;
}
function switchTab(k){const a=TABS.findIndex(([x])=>x===S.tab),b=TABS.findIndex(([x])=>x===k);if(b<0||a===b)return;S.tab=k;persist();const el=$('lx-panel');if(el){el.classList.remove('slide-l','slide-r');void el.offsetWidth;el.classList.add(b>a?'slide-r':'slide-l');}renderPanel();const tb=document.querySelector(`.lx-tabs [data-tab="${k}"]`);tb?.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});}
const NOTES_PER=60;
function nchip(m){return `<span class="lx-nchip" style="--c:${pitchColor(m)}">${noteName(m)}</span>`;}
function notesTab(){
  const a=res.A.result,b=res.B.result;if(!a||!b)return `<p class="lx-err">${esc(res.A.error||res.B.error)}</p>`;
  const per=NOTES_PER,pages=Math.ceil(a.notes.length/per),p=Math.min(S.notesPage,pages-1),list=a.notes.slice(p*per,p*per+per),codons=codonAt(),base=60/S.tempo*S.subdivision,maxD=Math.max(...a.notes.map(n=>n.duration));
  return `<div class="lx-ph"><p>Chaque note de la voix A (et la note miroir de B), son résidu, son codon si la CDS est vérifiée, et sa durée. Cliquez une ligne pour écouter à partir de là.${S.tie?' Fusion active : une note peut couvrir plusieurs résidus.':''}</p>
  <div class="lx-row"><label class="lx-c inline"><input type="checkbox" id="lx-follow"${S.followNotes!==false?' checked':''}><span>Suivre la lecture</span></label><button type="button" class="lx-b" data-act="notes-csv">Exporter le tableau complet (CSV)</button>${pages>1?`<div class="lx-pager"><button type="button" class="lx-b sm" data-act="page" data-d="-1"${p?'':' disabled'} aria-label="Page précédente">${ic('prev',14)}</button><span>notes ${p*per+1}–${Math.min(a.notes.length,(p+1)*per)} sur ${a.notes.length}</span><button type="button" class="lx-b sm" data-act="page" data-d="1"${p<pages-1?'':' disabled'} aria-label="Page suivante">${ic('next',14)}</button></div>`:''}</div></div>
  <div class="lx-tw lx-notes"><table class="lx-t"><thead><tr><th rowspan="2">#</th><th rowspan="2">Résidu</th>${codons?'<th rowspan="2">Codon · w</th>':''}<th colspan="2" class="ga">Voix A · stimulation</th><th colspan="2" class="gb">Voix B · inhibition</th><th rowspan="2">Début</th><th rowspan="2">Durée</th></tr><tr><th class="ga">note</th><th class="ga">Hz</th><th class="gb">note</th><th class="gb">Hz</th></tr></thead><tbody>${list.map((n,i)=>{const nb=b.notes[p*per+i],k=(n.residues||n.aa).length,cd=codons?codons[n.position-1]||'':'',w=cd?relativeAdaptiveness(cd):null,f=n.duration/base/k;
    return `<tr class="lx-go" data-act="goto" data-pos="${n.position}" data-ni="${p*per+i}" title="Écouter à partir de ce résidu"><td class="mono">${n.position}${n.endPosition&&n.endPosition!==n.position?'–'+n.endPosition:''}</td><td><b>${esc(n.residues||n.aa)}</b> <small>${esc(AA_NAMES[RESIDUE_EQUIVALENTS[n.aa]||n.aa]||'')}</small></td>${codons?`<td class="mono">${esc(cd)} <span class="lx-share sm"><i style="width:${Math.round((w||0)*100)}%;background:${w<.35?'#7c3aed':'#9ca3af'}"></i></span></td>`:''}<td>${nchip(n.midi)}</td><td class="mono">${n.frequency.toFixed(1)}</td><td>${nb?nchip(nb.midi):''}</td><td class="mono">${nb?nb.frequency.toFixed(1):''}</td><td class="mono">${num(n.time,2)} s</td><td><span class="lx-dbar"><i style="width:${(n.duration/maxD*100).toFixed(0)}%"></i></span><span class="mono">${num(n.duration,3)} s</span>${Math.abs(f-1)>.005?` <small>×${num(f,2)}</small>`:''}</td></tr>`;}).join('')}</tbody></table></div>`;
}
function dureesTab(){
  const r=res.A.result,share={},count={};let total=0;
  if(r)for(const n of r.notes){const rs=n.residues||n.aa;for(const c of rs){const k=RESIDUE_EQUIVALENTS[c]||c;share[k]=(share[k]||0)+n.duration/rs.length;count[k]=(count[k]||0)+1;}total+=n.duration;}
  const w=weights()||{},sort=S.durSort||'note',order=[...ORDER].sort((x,y)=>sort==='masse'?RESIDUE_MASS[y]-RESIDUE_MASS[x]:sort==='temps'?(share[y]||0)-(share[x]||0):sort==='duree'?(w[y]??1)-(w[x]??1):0),maxShare=Math.max(...ORDER.map(k=>share[k]||0),1e-9);
  const bar=v=>{const l=Math.log2(v),wd=Math.min(50,Math.abs(l)/1.6*50);return `<span class="lx-div"><i class="${l>=0?'up':'dn'}" style="width:${wd.toFixed(0)}%"></i></span>`;};
  return `<div class="lx-ph"><p>Le « temps d’intégration » de chaque acide aminé (piste de recherche, pas une règle du brevet). Changez une valeur : le mode passe en « Personnalisé ». Barre orange : plus long que la base ; bleue : plus court.${S.durMode==='cds'?' En mode CDS, chaque note suit son propre codon : ce tableau sert de référence.':''}</p>
  <div class="lx-row"><select id="lx-dur2" aria-label="Mode de durée" class="lx-narrow">${DUR_MODES.map(([k,l])=>opt(k,l+(k==='cds'&&!codonAt()?' — CDS à charger':''),S.durMode)).join('')}</select><button type="button" class="lx-b" data-act="dur-heavy">Lourds ×1,5 (&gt; 140 Da)</button><button type="button" class="lx-b" data-act="dur-reset">Tout à ×1</button><select id="lx-dursort" class="lx-narrow" aria-label="Trier">${[['note','Trier par note'],['masse','Trier par masse'],['temps','Trier par part du temps'],['duree','Trier par durée']].map(([k,l])=>opt(k,l,sort)).join('')}</select></div></div>
  <div class="lx-tw"><table class="lx-t lx-durt"><thead><tr><th>Acide aminé</th><th>Masse</th><th>Codons</th><th>Notes A / B</th><th>Présents</th><th>Durée ×</th><th>Part du temps (voix A)</th></tr></thead><tbody>${order.map(k=>{const v=w[k]??1;return `<tr${count[k]?'':' class="dim"'}><td><span class="lx-aa-chip" style="--c:${pitchColor(TABLE_A[k])}">${k}</span> ${esc(AA_NAMES[k])}</td><td class="mono">${num(RESIDUE_MASS[k],1)} Da</td><td class="mono">${CODON_COUNT[k]}</td><td>${nchip(TABLE_A[k])} ${nchip(TABLE_B[k])}</td><td class="mono">${count[k]||0}</td><td class="nowrap"><input class="lx-w" type="number" min="0.25" max="4" step="0.05" value="${v}" data-w="${k}" aria-label="Durée relative de ${esc(AA_NAMES[k])}"${S.durMode==='cds'?' disabled':''}>${bar(v)}</td><td><span class="lx-share wide"><i style="width:${((share[k]||0)/maxShare*100).toFixed(0)}%;background:${pitchColor(TABLE_A[k])}"></i></span>${total?num((share[k]||0)/total*100,1):0} %</td></tr>`;}).join('')}</tbody></table></div>`;
}
function cdsTab(){
  const c=S.cds,codons=codonAt();
  const usage=c?.usage;
  return `<div class="lx-ph"><p>La séquence codante (ARNm sans introns) donne le vrai codon de chaque acide aminé. Le Labo vérifie qu’elle code exactement la protéine (code génétique standard), puis peut régler la durée de chaque note sur la rareté de son codon : hypothèse du ribosome qui attend plus longtemps un ARNt rare.</p></div>
  <div class="lx-row">${S.record.accession?`<button type="button" class="lx-b strong" data-act="cds-fetch"${cdsUI.busy?' disabled':''}>${cdsUI.busy?'Recherche…':'Trouver la CDS (UniProt → ENA)'}</button>`:''}<details class="lx-inline"><summary class="lx-b">Coller une CDS</summary><textarea id="lx-cds" rows="4" placeholder=">cds&#10;ATGGGGGTGCACGAATGTCC…"></textarea><button type="button" class="lx-b" data-act="cds-check">Vérifier</button></details>${c?'<button type="button" class="lx-link" data-act="cds-clear">Retirer la CDS</button>':''}</div>
  ${cdsUI.log?`<p class="lx-muted">${esc(cdsUI.log)}</p>`:''}${cdsUI.error?`<p class="lx-err">${esc(cdsUI.error)}</p>`:''}
  ${c?`<div class="lx-cards"><div class="lx-card ${codons?'ok':'ko'}"><b>${codons?'Traduction conforme':'Non conforme'}</b><span>${esc(c.source||'CDS collée')}</span></div><div class="lx-card"><b>${c.codons?.length||0}</b><span>codons</span></div><div class="lx-card"><b>${usage?pct(usage.gc):'—'}</b><span>GC total</span></div><div class="lx-card"><b>${usage?pct(usage.gc3):'—'}</b><span>GC en 3ᵉ position</span></div><div class="lx-card"><b>${usage?.cai!=null?num(usage.cai,3):'—'}</b><span>CAI (réf. humaine)</span></div></div>
  ${c.issues?.length?`<ul class="lx-issues">${c.issues.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`:''}
  ${codons?`<div class="lx-row">${S.durMode==='cds'?'<span class="lx-okt">Durées par codon actives.</span>':'<button type="button" class="lx-b strong" data-act="use-cds">Utiliser les codons pour les durées</button>'}</div>${rareHTML(codons)}${usageHTML(usage)}`:''}`:'<p class="lx-muted">Aucune CDS chargée.</p>'}`;
}
function rareHTML(codons){
  const rare=codons.map((c,i)=>({c,i,w:relativeAdaptiveness(c)})).filter(x=>x.w<0.35&&x.i+1>=S.start&&x.i+1<=endPos());
  return `<h4>Codons rares dans le fragment (${rare.length})</h4><p class="lx-muted">Adaptation relative w &lt; 0,35 : le codon est peu employé par rapport à son meilleur synonyme chez l’humain. Ces positions sont allongées en mode CDS.</p><div class="lx-chips">${rare.slice(0,120).map(x=>`<span class="lx-chip" title="w = ${num(x.w,2)}">${x.i+1} ${GENETIC_CODE[x.c]} <b>${x.c}</b></span>`).join('')||'<span class="lx-muted">Aucun.</span>'}</div>`;
}
function usageHTML(u){
  if(!u)return '';
  return `<h4>Usage des codons (RSCU)</h4><p class="lx-muted">RSCU = 1 : usage égal entre synonymes ; &gt; 1 : codon préféré ici. Entre parenthèses : fréquence humaine pour mille codons.</p><div class="lx-usage">${u.rows.filter(r=>r.total).map(r=>`<div><b>${r.aa}</b> <small>${r.total}</small>${r.codons.map(c=>`<span class="${c.rscu>=1.3?'hi':c.rscu<0.5&&c.count===0?'zero':''}">${c.codon} ${c.count} <i>${num(c.rscu,2)}</i> <em>(${c.human})</em></span>`).join('')}</div>`).join('')}</div>`;
}
function homologyTab(){
  const h=homology,r=S.record,res2=h.result;
  return `<div class="lx-ph"><p>Le brevet relève que des protéines homologues entre espèces donnent des mélodies voisines. Le Labo aligne le fragment avec une seconde protéine (Needleman-Wunsch, BLOSUM62, trous −11/−1), puis compare les notes : plusieurs acides aminés partagent une note (Leu, Ile, Asn, Asp = Sol), l’identité musicale dépasse donc souvent l’identité des résidus.</p></div>
  <div class="lx-row">${r.gene?`<button type="button" class="lx-b strong" data-act="h-species"${h.busy?' disabled':''}>${h.busy?'Recherche…':`Autres espèces (${esc(r.gene)})`}</button>`:''}
  ${h.list?`<select id="lx-hpick"><option value="">${h.list.length} protéines trouvées…</option>${h.list.map((p,i)=>opt(i,`${p.organism} · ${p.accession} · ${p.sequence.length} aa`,'')).join('')}</select>`:''}
  ${h.list?.length?`<button type="button" class="lx-b" data-act="h-all"${h.busy?' disabled':''}>Comparer toutes les espèces</button>`:''}
  <form class="lx-search" data-form="h-acc"><input id="lx-hacc" placeholder="Accession (ex. P01315)" aria-label="Accession de la seconde protéine"><button class="lx-b" type="submit">Comparer</button></form></div>
  ${h.table?.length?`<div class="lx-tw"><table class="lx-t"><thead><tr><th>Espèce</th><th>Accession</th><th>Longueur</th><th>Identité résidus</th><th>Notes identiques</th><th>Gain musical</th><th>Contour</th><th></th></tr></thead><tbody>${h.table.map(x=>`<tr><td><i>${esc(x.p.organism)}</i></td><td>${esc(x.p.accession)}</td><td>${x.p.sequence.length}</td><td>${bar(x.identity,'#111827')}</td><td>${bar(x.sameNote,'#c2410c')}</td><td>+${pct(x.noteOnly)}</td><td>${bar(x.contour,'#4f46e5')}</td><td><button type="button" class="lx-b sm" data-act="h-see" data-i="${x.i}">Voir</button></td></tr>`).join('')}</tbody></table></div><p class="lx-muted">Triées de la plus proche à la plus éloignée. Le « gain musical » est la part des colonnes où deux acides aminés différents donnent la même note.</p>`:''}
  ${h.error?`<p class="lx-err">${esc(h.error)}</p>`:''}
  ${res2?homologyResult(res2):'<p class="lx-muted">Choisissez une seconde protéine : même gène chez une autre espèce, ou toute accession.</p>'}`;
}
function bar(v,c){return `<span class="lx-share"><i style="width:${Math.round(v*100)}%;background:${c}"></i></span>${pct(v)}`;}
function homologyResult(x){
  const o=homology.other,a=x.aln,m=x.music,blocks=[];
  for(let i=0;i<a.a.length;i+=60){const sa=a.a.slice(i,i+60),sb=a.b.slice(i,i+60);let notes='';for(let k=0;k<sa.length;k++){const p=sa[k],q=sb[k];notes+=p!=='-'&&q!=='-'&&p!==q&&TABLE_A[RESIDUE_EQUIVALENTS[p]||p]===TABLE_A[RESIDUE_EQUIVALENTS[q]||q]?'♪':' ';}blocks.push(`<pre>${esc(sa)}\n${esc(a.midline.slice(i,i+60))}\n${esc(sb)}\n<span class="lx-notes">${notes}</span></pre>`);}
  return `<div class="lx-cards"><div class="lx-card"><b>${pct(a.identity)}</b><span>identité des résidus</span></div><div class="lx-card"><b>${pct(a.similarity)}</b><span>similarité (BLOSUM62 &gt; 0)</span></div><div class="lx-card"><b>${a.gaps}</b><span>position${a.gaps>1?'s':''} en trou</span></div><div class="lx-card ok"><b>${pct(m.sameNote)}</b><span>notes identiques (colonnes alignées)</span></div><div class="lx-card"><b>+${pct(m.noteOnly)}</b><span>dues aux notes partagées</span></div><div class="lx-card"><b>${pct(m.contour)}</b><span>mouvements de même sens</span></div></div>
  <p class="lx-muted">Fragment ${S.start}–${endPos()} de ${esc(S.record.name)} (${esc(S.record.organism||'')}) contre ${esc(o.name)} (${esc(o.organism||'')}, ${esc(o.accession||'')}). Valeurs identiques en table B (miroir). Ligne du milieu : | identique, : proche, . différent ; ♪ = résidus différents mais même note.</p>
  <div class="lx-row"><button type="button" class="lx-b strong" data-act="h-play">▶ À la suite (voix A)</button><button type="button" class="lx-b strong" data-act="h-duo" title="Les deux espèces en même temps, colonne par colonne : unisson quand les notes sont identiques">▶ En duo aligné</button><button type="button" class="lx-b" data-act="h-open">Ouvrir ${esc(o.accession||'la seconde')} dans le Labo</button><button type="button" class="lx-b" data-act="h-export">Exporter l’alignement</button></div>
  <h4>Les deux mélodies alignées</h4>${alignedMelodies(a.a,a.b)}
  <div class="lx-hom"><div class="lx-aln">${blocks.join('')}</div><div class="lx-box"><h4>Matrice de points</h4>${dotPlot(S.record.sequence.slice(S.start-1,endPos()),o.sequence)}<p class="lx-cap">Horizontal : ${esc(S.record.organism||'protéine 1')} ; vertical : ${esc(o.organism||'protéine 2')}. Un point = 4 identités sur 5 résidus. La diagonale continue montre les régions conservées ; une rupture, une insertion ou une région divergente.</p></div></div>`;
}
function rhythmTab(){
  benchmark||=(()=>{try{return LabRhythm.benchmark();}catch{return null;}})();
  const v=S.rhythmVoice,a=analysis&&analysis.key===fragKey()+'|'+v+'|'+S.normalize?analysis:null,ap=S.applied[v]&&S.applied[v].key===fragKey()?S.applied[v]:null;
  return `<div class="lx-ph"><p>Moteur du Lab 4.4 : répétitions de notes et de contours (trois mouvements, quatre notes), comparées à 128 mélanges, puis découpages en phrases face à un témoin régulier.${benchmark?.pass?` <span class="lx-okt">Contrôle : tableau du brevet reproduit (${benchmark.compared_counts}/${benchmark.compared_counts}).</span>`:''}</p></div>
  <div class="lx-row"><select id="lx-rv">${opt('A','Voix A · stimulation',v)}${opt('B','Voix B · inhibition',v)}</select><label class="lx-c inline"><input type="checkbox" data-toggle="normalize"${S.normalize?' checked':''}><span>Même durée totale</span></label><button type="button" class="lx-b strong" data-act="propose">Proposer des phrasés</button>${ap?`<span class="lx-okt">Appliqué : ${esc(ap.name)}</span><button type="button" class="lx-link" data-act="unapply">Retirer</button>`:''}</div>
  ${a?.error?`<p class="lx-err">${esc(a.error)}</p>`:''}
  ${a&&!a.error?`<p class="lx-note">${a.analysis.status==='repetition_under_shuffle_model'?`Répétition nette : période ${a.analysis.top[0].lag}, p ≈ ${num(a.analysis.top[0].empirical_max_p,3)}.`:`Pas de répétition nette face aux mélanges (meilleure période ${a.analysis.top[0].lag}, p ≈ ${num(a.analysis.top[0].empirical_max_p,2)}).`} Ponctuations repérées : ${a.analysis.cadence_candidates.length}.</p>
  <div class="lx-tw"><table class="lx-t"><thead><tr><th>Proposition</th><th>Période</th><th>p</th><th>Durée</th><th>Profil des 72 premières notes</th><th></th></tr></thead><tbody>${a.proposals.candidates.map((c,i)=>`<tr${ap?.id===c.id?' class="sel"':''}><td><b>${esc(c.name)}</b></td><td>${c.period??'—'}</td><td>${c.empirical_max_p!=null?num(c.empirical_max_p,2):'—'}</td><td>${fmt(c.total_seconds)}</td><td>${bars(c.durations)}</td><td class="nowrap"><button type="button" class="lx-b sm" data-act="compare" data-i="${i}">▶ 12 s</button> <button type="button" class="lx-b sm strong" data-act="apply" data-i="${i}">Appliquer</button></td></tr>`).join('')}</tbody></table></div>
  <button type="button" class="lx-link" data-act="export-analysis">Exporter l’analyse (JSON)</button>`:''}
  <h4>Prise au clavier</h4><p class="lx-muted">Comme dans le Lab 4.4 : tapez le rythme que vous entendez (Espace, Entrée ou le bouton). Chaque frappe commence une note ; la dernière ferme la précédente. Le motif tapé devient un motif personnalisé, répété sur toute la protéine et suivant le tempo.</p>
  <div class="lx-tap">${tap.on?`<b>${Math.max(0,tap.times.length-1)}</b><span class="lx-muted">note(s) tapée(s)</span><button type="button" class="lx-b strong" data-act="tap-hit">Taper</button><button type="button" class="lx-b" data-act="tap-end"${tap.times.length<3?' disabled':''}>Terminer</button><button type="button" class="lx-link" data-act="tap-cancel">Annuler</button>`:`<button type="button" class="lx-b strong" data-act="tap-start">Nouvelle prise</button><span class="lx-muted">${rhythmMode()==='pattern'?'Motif actuel : '+esc(S.pattern):'Aucun motif tapé.'}</span>`}</div>
  <h4>Durées note par note</h4><p class="lx-muted">Un facteur par note du fragment (${endPos()-S.start+1} valeurs, ordre des résidus) : 1 = durée normale, 2 = deux fois plus long. S’applique à la voix choisie ci-dessus.</p>
  <textarea id="lx-pn" class="lx-pn" rows="3" placeholder="1 1 1.5 1 2 …"></textarea><div class="lx-row"><button type="button" class="lx-b" data-act="pn-load">Charger les valeurs actuelles</button><button type="button" class="lx-b strong" data-act="pn-apply">Appliquer à la voix ${v}</button></div>`;
}
function bars(d){const l=d.slice(0,72),mx=Math.max(...l),w=144/l.length;return `<svg class="lx-mini" viewBox="0 0 144 22" preserveAspectRatio="none" aria-hidden="true">${l.map((x,i)=>`<rect x="${(i*w).toFixed(2)}" y="${(22-x/mx*21).toFixed(1)}" width="${Math.max(.5,w-.6).toFixed(2)}" height="${(x/mx*21).toFixed(1)}"/>`).join('')}</svg>`;}
function binomialP(k,n){let p=0;const c=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r;};for(let i=k;i<=n;i++)p+=c(n,i)/2**n;return Math.min(1,p);}
const PAIRS=[['dur:masse','Durées uniformes ↔ selon la masse'],['dur:codons','Durées uniformes ↔ codons synonymes'],['dur:cds','Durées uniformes ↔ codons réels (CDS)'],['tie','Sans ↔ avec fusion des notes'],['brevet','Rythme régulier ↔ phrasé du brevet'],['tempo','Tempo actuel ↔ 25 % plus rapide'],['table','Voix A ↔ voix B']];
function pairSettings(kind,v){
  const plain={weights:null,noteFactors:null,tie:false,rhythm:'uniform'};
  if(kind==='dur:masse')return [settings(v,plain),settings(v,{...plain,weights:WEIGHT_PRESETS.masse.weights})];
  if(kind==='dur:codons')return [settings(v,plain),settings(v,{...plain,weights:WEIGHT_PRESETS.codons.weights})];
  if(kind==='dur:cds'){const c=codonAt();if(!c)throw new Error('Chargez d’abord une CDS (onglet CDS et codons).');return [settings(v,plain),settings(v,{...plain,noteFactors:codonFactors(c.slice(S.start-1,endPos()),S.cdsStrength)})];}
  if(kind==='tie')return [settings(v,{tie:false}),settings(v,{tie:true})];
  if(kind==='brevet')return [settings(v,{rhythm:'uniform'}),settings(v,{rhythm:'brevet'})];
  if(kind==='tempo')return [settings(v),settings(v,{tempo:Math.min(300,Math.round(S.tempo*1.25))})];
  return [settings('A'),settings('B')];
}
async function playPair(){
  const [s1,s2]=pairSettings(pairKind,S.rhythmVoice),cut=15,gap=1.5;const r1=generate(rec(),s1),r2=generate(rec(),s2);
  const swap=pairBlind&&Math.random()<.5,first=swap?r2:r1,second=swap?r1:r2,clip=(r,off)=>r.notes.filter(n=>n.time<cut).map(n=>({...n,time:n.time+off,duration:Math.min(n.duration,cut-n.time),gate:Math.min(n.gate,cut-n.time)}));
  const d1=Math.min(cut,first.duration),both={...first,notes:[...clip(first,0),...clip(second,d1+gap)],duration:d1+gap+Math.min(cut,second.duration)};
  pair={kind:pairKind,swap,answered:false};player.stop();player.offset=0;renderPanel();await start('pair',both,false);
}
/* ---------- Essai personnel randomisé en aveugle ---------- */
const TRIAL_KEY='proteodie-labo-essai-v1';
let T=store.get(TRIAL_KEY,null);
function saveTrial(){store.set(TRIAL_KEY,T);}
function trialShuffle(record,start,end,seed){const s=record.sequence,a=start-1,b=end,frag=[...s.slice(a,b)];let x=seed>>>0||1;const rnd=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};for(let i=frag.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[frag[i],frag[j]]=[frag[j],frag[i]];}return {...record,sequence:s.slice(0,a)+frag.join('')+s.slice(b)};}
function trialSession(i){const P=T.protocol,cond=P.allocation[i],rec=cond==='temoin'?trialShuffle(P.record,P.settings.start,P.settings.end,P.seed+i*7919):P.record;return sessionResult(generate(rec,P.settings),P.plan);}
function createTrial(){
  const v=$('lx-tvoice').value,n=Number($('lx-tn').value),q=($('lx-tq').value||'').trim().slice(0,120)||'Comment vous sentez-vous ?';
  const seed=crypto.getRandomValues(new Uint32Array(1))[0],arr=crypto.getRandomValues(new Uint32Array(n));let k=0;const rnd=()=>arr[k++%n]/4294967296;
  const st=settings(v,{shuffle:false});
  T={protocol:{createdAt:new Date().toISOString(),record:S.record,name:S.record.name,acc:S.record.accession,voice:v,settings:st,plan:S.plan,profile:S.profile,question:q,sessions:n,seed,allocation:makeAllocation(n,rnd),summary:summary()},sessions:[],active:null,unblinded:false};saveTrial();
}
function trialTab(){
  if(!T)return `<div class="lx-ph"><p><b>Tester un effet sur soi-même, sans se tromper soi-même.</b> À chaque séance, le Labo tire au sort, sans vous le dire, la vraie protéodie ou un <i>témoin</i> : mêmes acides aminés, mêmes durées, ordre mélangé. Vous notez votre état avant et après (0 à 10). À la fin, le Labo lève l’aveugle et compare les deux séries par un test de permutation. C’est la méthode « N-of-1 » des essais cliniques sur un seul patient.</p></div>
    <div class="lx-trial-new"><label class="lx-f"><span>Ce que vous notez</span><input id="lx-tq" value="Niveau d’énergie" maxlength="120"></label><label class="lx-f"><span>Voix</span><select id="lx-tvoice">${opt('A','A · stimulation','A')}${opt('B','B · inhibition','A')}</select></label><label class="lx-f"><span>Nombre de séances</span><select id="lx-tn">${[6,8,10,14,20].map(n=>opt(n,n+' séances (1 par jour conseillé)',10)).join('')}</select></label>
    <p class="lx-muted">Protéine et réglages actuels : <b>${esc(S.record.name)}</b>, ${esc(summary())}. Ils seront figés pour tout l’essai.</p><button type="button" class="lx-b strong" data-act="trial-create">Créer l’essai</button></div>`;
  const P=T.protocol,done=T.sessions.length,a=T.active,today=new Date().toDateString(),didToday=T.sessions.some(s=>new Date(s.at).toDateString()===today);
  const deltas=T.sessions.map(s=>s.after-s.before),avg=deltas.length?deltas.reduce((x,y)=>x+y,0)/deltas.length:0;
  let body='';
  if(done>=P.sessions||T.unblinded)body='';
  else if(!a)body=`<div class="lx-trial-step"><h4>Séance ${done+1} sur ${P.sessions}</h4>${didToday?'<p class="lx-warn">Une séance a déjà été faite aujourd’hui : l’idéal est d’en faire une par jour, à la même heure.</p>':''}<label class="lx-f"><span>${esc(P.question)} — <b>avant</b> la séance : <output id="lx-tbo">5</output>/10</span><input id="lx-tbefore" class="lx-range" type="range" min="0" max="10" step="1" value="5"></label><button type="button" class="lx-b strong" data-act="trial-start">${ic('play',14)} Commencer la séance (${fmt(trialSession(done).duration)})</button><p class="lx-muted">Vous ne savez pas si c’est la vraie protéodie ou le témoin : c’est voulu.</p></div>`;
  else if(a.phase==='playing')body=`<div class="lx-trial-step"><h4>Séance ${done+1} en cours…</h4><p class="lx-muted">Écoutez jusqu’au bout, puis notez.</p><button type="button" class="lx-b" data-act="trial-stop">J’ai fini d’écouter</button></div>`;
  else body=`<div class="lx-trial-step"><h4>Séance ${done+1} : après l’écoute</h4><label class="lx-f"><span>${esc(P.question)} — <b>après</b> : <output id="lx-tao">${a.before}</output>/10</span><input id="lx-tafter" class="lx-range" type="range" min="0" max="10" step="1" value="${a.before}"></label><label class="lx-f"><span>Remarque (facultatif)</span><input id="lx-tnote" maxlength="200" placeholder="Heure, contexte, sensation…"></label><button type="button" class="lx-b strong" data-act="trial-save">Enregistrer la séance</button></div>`;
  let result='';
  if(T.unblinded){
    const vals=T.sessions.map(s=>s.after-s.before),labs=T.sessions.map((s,i)=>P.allocation[i]),r=permutationTest(vals,labs,{iters:5000});
    const W=420,H=150,y=v=>H/2-v*6,dot=(v,i,c,x)=>`<circle cx="${x+((i%5)-2)*7}" cy="${y(v).toFixed(1)}" r="5" fill="${c}" fill-opacity=".8"><title>${v>0?'+':''}${v}</title></circle>`;
    result=`<h4>Résultat (aveugle levé)</h4><div class="lx-tiles">${tile((r.meanReal>0?'+':'')+num(r.meanReal,2),'variation moyenne · vraie ('+r.real.length+')')}${tile((r.meanCtrl>0?'+':'')+num(r.meanCtrl,2),'variation moyenne · témoin ('+r.ctrl.length+')')}${tile((r.diff>0?'+':'')+num(r.diff,2),'différence vraie − témoin')}${tile(num(r.p,3),'p (permutations)','Probabilité d’un écart au moins aussi grand si la vraie protéodie et le témoin ne différaient pas')}</div>
      <svg class="lx-chart" viewBox="0 0 ${W} ${H}" style="max-width:${W}px"><line x1="0" x2="${W}" y1="${H/2}" y2="${H/2}" stroke="#d1d5db"/><text x="4" y="12" class="lx-tu">mieux après ↑</text><text x="4" y="${H-4}" class="lx-tu">moins bien ↓</text>${r.real.map((v,i)=>dot(v,i,'#c2410c',W*.32)).join('')}${r.ctrl.map((v,i)=>dot(v,i,'#6b7280',W*.7)).join('')}<text x="${W*.32}" y="${H-4}" text-anchor="middle" class="lx-ax">vraie</text><text x="${W*.7}" y="${H-4}" text-anchor="middle" class="lx-ax">témoin</text></svg>
      <p class="lx-note">${r.p<=.05?'Écart net entre vraie protéodie et témoin pour vous, sur ces séances.':'Pas d’écart net entre vraie protéodie et témoin sur ces séances (compatible avec le hasard).'} Un essai sur une personne ne prouve pas un effet général ; il aide à décider pour soi, et peut être répété.</p>`;
  }
  return `<div class="lx-ph"><p><b>Essai en cours :</b> ${esc(P.name)} · voix ${P.voice} · ${esc(P.summary)} · question « ${esc(P.question)} ».</p><div class="lx-row"><button type="button" class="lx-b" data-act="trial-csv">Exporter (CSV)</button><button type="button" class="lx-link" data-act="trial-reset">Nouvel essai</button></div></div>
  <div class="lx-trial-prog"><i style="width:${done/P.sessions*100}%"></i></div><p class="lx-muted">${done}/${P.sessions} séances · variation moyenne (toutes séances, en aveugle) : ${(avg>0?'+':'')+num(avg,2)}</p>
  ${body}
  ${done?`<div class="lx-tw"><table class="lx-t"><thead><tr><th>#</th><th>Date</th><th>Avant</th><th>Après</th><th>Variation</th><th>Condition</th><th>Remarque</th></tr></thead><tbody>${T.sessions.map((s,i)=>`<tr><td>${i+1}</td><td>${new Date(s.at).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</td><td>${s.before}</td><td>${s.after}</td><td>${s.after-s.before>0?'+':''}${s.after-s.before}</td><td>${T.unblinded?(P.allocation[i]==='vraie'?'<b>vraie</b>':'témoin'):'<span class="lx-muted">masquée</span>'}</td><td><small>${esc(s.note||'')}</small></td></tr>`).join('')}</tbody></table></div>`:''}
  ${!T.unblinded&&done>=4?`<button type="button" class="lx-b ${done>=P.sessions?'strong':''}" data-act="trial-unblind">${done>=P.sessions?'Lever l’aveugle et analyser':'Lever l’aveugle maintenant ('+done+' séances)'}</button>`:''}
  ${result}`;
}
function hypoTab(){
  const {tries,correct}=blindStats,p=tries?binomialP(correct,tries):1,r=S.record,chain=(r.features||[]).find(f=>f.type==='Chain'&&(f.start>1||f.end<len()));
  const rows=[
    ['Les deux voix s’entendent-elles différemment ?','Écoute à l’aveugle : 20 s d’une voix au hasard, vous répondez A ou B. Au-delà de 8 essais, le score est comparé au hasard (test binomial).','blind','Lancer un essai'],
    ['La mélodie compte-t-elle, ou seulement la composition ?','Témoin mélangé : mêmes acides aminés, ordre aléatoire. Comparez votre ressenti avec la vraie séquence, dans le carnet.','shuffle',S.shuffle?'Revenir à la vraie séquence':'Activer le témoin'],
    ['L’ordre de lecture compte-t-il ?','Sens inverse : la chaîne lue de la fin au début.','reverse',S.reverse?'Sens normal':'Lire à l’envers'],
    ...(chain?[['Précurseur ou forme active ?',`Chaîne mature ${chain.start}–${chain.end} contre précurseur entier (avec peptide signal).`,'frag-toggle',S.start===chain.start?'Précurseur entier':'Chaîne mature']]:[]),
    ['Quel « temps d’intégration » paraît juste ?','Uniforme, masse, codons synonymes, codons réels : changez de mode et notez chaque essai.','cycle-dur','Mode suivant'],
    ['Le phrasé du brevet change-t-il la perception ?','Cadences et accents décrits par Sternheimer contre rythme régulier, à durée comparable.','patent',rhythmMode()==='brevet'?'Rythme régulier':'Phrasé du brevet'],
    ['La mélodie se conserve-t-elle entre espèces ?','Alignez la même protéine chez une autre espèce et comparez l’identité musicale.','tab-homologie','Ouvrir l’homologie'],
  ];
  return `<div class="lx-ph"><p>Des essais simples pour séparer l’effet de la protéine de celui de l’oreille et des réglages. Notez chaque écoute dans le carnet (étoiles, commentaire) pour comparer ensuite.</p></div>
  <div class="lx-blind"><div><b>Écoute à l’aveugle</b> ${tries?`<span>${correct}/${tries} justes · ${tries<8?'continuez (8 essais minimum)':p<=.05?`au-delà du hasard, p ≈ ${num(p,3)}`:`compatible avec le hasard, p ≈ ${num(p,2)}`}</span> <button type="button" class="lx-link" data-act="blind-reset">Remettre à zéro</button>`:''}</div>
  <div>${blind&&!blind.answered?`<button type="button" class="lx-b" data-act="blind-answer" data-v="A">C’était A</button> <button type="button" class="lx-b" data-act="blind-answer" data-v="B">C’était B</button> <button type="button" class="lx-link" data-act="blind-again">Réécouter</button>`:blind?.answered?`<span class="${blind.ok?'lx-okt':'lx-errt'}">${blind.ok?'Juste':'Raté'} : c’était ${blind.voice}.</span> <button type="button" class="lx-b strong" data-act="blind">Essai suivant</button>`:`<button type="button" class="lx-b strong" data-act="blind">Lancer un essai</button>`}</div></div>
  <div class="lx-blind"><div><b>Comparer deux réglages</b> <span>15 s avec chaque réglage, à la suite, sur la voix ${S.rhythmVoice}${pairBlind?', ordre tiré au hasard':''}.</span></div>
  <div class="lx-row"><select id="lx-pair" class="lx-narrow">${PAIRS.map(([k,l])=>opt(k,l,pairKind)).join('')}</select><label class="lx-c inline"><input type="checkbox" id="lx-pairblind"${pairBlind?' checked':''}><span>À l’aveugle</span></label>${pair&&!pair.answered?`<button type="button" class="lx-b" data-act="pair-answer" data-n="1">Je préfère le 1er</button><button type="button" class="lx-b" data-act="pair-answer" data-n="2">Je préfère le 2nd</button>`:`<button type="button" class="lx-b strong" data-act="pair-play">▶ Écouter les deux</button>`}${pair?.answered?`<span class="lx-okt">${esc(pair.result)}</span>`:''}</div></div>
  <div class="lx-tw"><table class="lx-t"><thead><tr><th>Question</th><th>Essai</th><th></th></tr></thead><tbody>${rows.map(([q,d,a,l])=>`<tr><td><b>${q}</b></td><td>${d}</td><td class="nowrap"><button type="button" class="lx-b sm" data-act="${a}">${l}</button></td></tr>`).join('')}</tbody></table></div>`;
}
function journalTab(){
  const files=`<div class="lx-row"><button type="button" class="lx-b" data-act="session-export">Exporter la séance (JSON)</button><button type="button" class="lx-b" data-act="session-import">Importer une séance</button></div>`;
  if(!journal.length)return files+'<p class="lx-muted">Aucune écoute pour l’instant. Chaque écoute est enregistrée ici avec ses réglages.</p>';
  const byProt=Object.entries(journal.reduce((m,e)=>{m[e.name]=(m[e.name]||0)+(Number(e.played)||0);return m;},{})).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const head=`<div class="lx-jhead"><div><h4>Temps d’écoute, 14 derniers jours</h4>${listeningChart(journal,S.limit)}</div><div><h4>Par protéine</h4><ul class="lx-jprot">${byProt.map(([n,s])=>`<li><span>${esc(n)}</span><b>${clock(s)}</b></li>`).join('')}</ul><p class="lx-muted">${journal.length} écoutes · notes moyennes ${(()=>{const r=journal.filter(e=>e.rating);return r.length?num(r.reduce((a,e)=>a+e.rating,0)/r.length,1)+' / 5':'—';})()}</p></div></div>`;
  return head+`<div class="lx-ph"><p>Écoutes et essais, avec leurs réglages. Ajoutez un ressenti (1 à 5) et un commentaire ; « Reprendre » remet exactement les mêmes réglages.</p><button type="button" class="lx-b" data-act="journal-csv">Exporter (CSV)</button></div>${files}
  <div class="lx-tw"><table class="lx-t"><thead><tr><th>Date</th><th>Protéine · voix</th><th>Réglages</th><th>Écouté</th><th>Ressenti</th><th>Commentaire</th><th></th></tr></thead><tbody>${journal.slice(0,60).map(e=>`<tr><td class="nowrap">${new Date(e.at).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</td><td><b>${esc(e.name)}</b> · ${esc(e.voice)}</td><td><small>${esc(e.summary)}</small></td><td>${clock(e.played||0)}</td><td class="nowrap">${[1,2,3,4,5].map(n=>`<button type="button" class="lx-star${(e.rating||0)>=n?' on':''}" data-act="rate" data-id="${e.id}" data-n="${n}" aria-label="${n} sur 5">★</button>`).join('')}</td><td><input class="lx-in" data-note="${e.id}" value="${esc(e.note||'')}" maxlength="300" aria-label="Commentaire"></td><td class="nowrap"><button type="button" class="lx-b sm" data-act="replay" data-id="${e.id}">Reprendre</button> <button type="button" class="lx-link" data-act="forget" data-id="${e.id}" aria-label="Supprimer">✕</button></td></tr>`).join('')}</tbody></table></div>`;
}
function methodTab(){
  return `<div class="lx-doc">
  <h4>Hauteurs</h4><p>Table A (brevet FR 2 691 976, revendication 2), La4 = 440 Hz : Gly La3 · Ala Do4 · Ser Mi4 · Pro, Val, Thr, Cys Fa4 · Leu, Ile, Asn, Asp Sol4 · Gln, Lys, Glu, Met La4 · His Si♭4 · Phe Si4 · Arg, Tyr Do5 · Trp Ré5. Table B (revendication 3) : note MIDI = 134 − note A, un miroir autour de Fa♯/Sol.</p>
  <h4>Durées</h4><p>durée = 60 / BPM × valeur de note × poids de l’acide aminé × facteur de la note. Notes par seconde = BPM / 60 / valeur (120 en croches = 4). Poids « masse » : masse / masse moyenne, borné entre ×0,5 et ×1,6. Poids « codons » : 1 + 0,15 × (4 − nombre de codons synonymes). Facteur « CDS » : 1 + force × (1 − w), où w est l’adaptation relative du codon (fréquence / fréquence du synonyme le plus employé, usage humain Kazusa).</p>
  <h4>Fusion des notes</h4><p>Deux notes identiques consécutives deviennent une seule note de durée cumulée (2 croches = noire, 3 = noire pointée, 4 = blanche).</p>
  <h4>Plan d’écoute</h4><p>Répétition d’un passage complet (×1 à ×5) ou durée cible (dernier passage coupé). Le compteur du jour additionne le temps réellement joué ; la limite par défaut est de 5 minutes, à la demande de l’auteur du Lab.</p>
  <h4>CDS</h4><p>Traduction par le code génétique standard (NCBI, table 1), stop final accepté. Recherche automatique : références EMBL de la fiche UniProt, puis séquence codante sur ENA ; seule une traduction identique à la protéine est retenue. Pas de gestion des codes mitochondriaux ni du recodage U/O.</p>
  <h4>Homologie</h4><p>Alignement global de Needleman-Wunsch avec pénalités affines (Gotoh), matrice BLOSUM62, ouverture −11, extension −1. Identité = colonnes identiques / longueur de l’alignement. Identité musicale = notes égales sur les colonnes alignées sans trou ; contour = part des mouvements (montée, descente, répétition) de même sens.</p>
  <h4>Rythme</h4><p>Moteur du Lab 4.4 : quatre indices à poids égaux (égalité des notes, triplets de signes, distance en rangs, intervalles signés), 128 permutations à graine fixe. Les découpages proposés sont des choix du logiciel, pas une prescription de Sternheimer. Une valeur p n’est jamais une probabilité d’efficacité.</p>
  <h4>Annotations et fiche</h4><p>Annotations et fiche lues en direct dans UniProtKB (REST) : domaines, régions, peptides, segments membranaires, sites, modifications ; fonction, localisation, tissus, maladies (OMIM), Gene Ontology, mots-clés et références croisées (PDB, Pfam, InterPro, Reactome, STRING, Ensembl). Textes d’origine en anglais, non traduits automatiquement.</p>
  <h4>Structure secondaire</h4><p>Estimée sur les seuls atomes Cα du modèle AlphaFold (distances i→i+3 et i→i+4 pour l’hélice α, chaîne étirée pour le brin β). Approximation utile pour se repérer, pas un calcul DSSP.</p>
  <h4>Motifs et transitions</h4><p>Motifs : suites identiques de 4 à 10 notes qui reviennent sans se chevaucher (voix A, mélodie brute). Transitions : nombre de fois où chaque note est suivie de chaque autre. Statistiques de mélodie calculées sans fusion des notes.</p>
  <h4>Essai personnel</h4><p>Essai N-of-1 randomisé en aveugle : répartition par blocs de deux (vraie protéodie ou témoin mélangé, mêmes acides aminés et mêmes durées), note avant et après de 0 à 10, comparaison des variations par test de permutation (5 000 permutations, bilatéral). Il éclaire une décision personnelle, il ne démontre pas un effet général.</p>
  <h4>Assistant</h4><p>Les demandes courantes sont interprétées dans le navigateur, sans réseau. Les questions et demandes libres passent par un modèle Mistral (code d’accès requis), qui renvoie des réglages structurés ; le Labo les vérifie, n’applique que ceux qui changent quelque chose et liste ce qu’il a fait. Les réponses sur une protéine s’appuient sur sa fiche UniProt.</p>
  <h4>Limites</h4><p>Correspondance musicale reproductible. Aucun effet biologique ou thérapeutique n’est établi. Ne modifiez pas un traitement sur la base d’une écoute.</p></div>`;
}

/* ---------- lecture ---------- */
function sessionFor(key){if(key==='AB'){const a=res.A.session,b=res.B.session;if(!a||!b)return null;const gap=Number(S.gapAB??1.2);return {...a,notes:[...a.notes,...b.notes.map(n=>({...n,time:n.time+a.duration+gap}))],duration:a.duration+gap+b.duration,split:a.duration+gap};}return res[key]?.session||null;}
async function start(key,result,log=true){
  if(S.limit&&today>=S.limit){say(`Limite du jour atteinte (${clock(S.limit)}). Modifiable dans « Écoute ».`);return;}
  limitHit=false;if(log&&['A','B','AB'].includes(key))logEntry(key);
  try{await player.play(result,S.profile,key,S.volume);}catch(e){say(e.message);}
  media(key);tick();
}
async function play(key){
  const r=sessionFor(key);if(!r){say(res[key]?.error||'Rien à jouer.');return;}
  if(player.key===key){if(player.playing){player.pause();return;}if(player.offset>0&&player.offset<r.duration-.05){await start(key,r,false);return;}}
  player.stop();player.offset=0;await start(key,r);
}
function media(key){
  try{if('mediaSession' in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:key==='blind'?'Écoute à l’aveugle':`${S.record.name} · ${key==='AB'?'A puis B':VOICES[key]?.name||'aperçu'}`,artist:'Protéodie · Labo',album:`${S.tempo} BPM`});navigator.mediaSession.setActionHandler('play',()=>play(player.key||'A'));navigator.mediaSession.setActionHandler('pause',()=>player.pause());navigator.mediaSession.setActionHandler('stop',()=>player.stop());}}catch{}
  try{if('wakeLock' in navigator&&!wakeLock)navigator.wakeLock.request('screen').then(l=>{wakeLock=l;l.addEventListener('release',()=>{wakeLock=null;});}).catch(()=>{});}catch{}
}
function seek(v,frac){
  const one=res[v]?.result;if(!one)return;const key=player.key==='AB'?'AB':v,r=sessionFor(key);let t=frac*one.duration;
  if(player.key===key){const e=player.elapsed()-(key==='AB'&&v==='B'?r.split:0),pass=Math.max(0,Math.floor(e/one.duration));if(pass*one.duration<res[v].session.duration)t+=pass*one.duration;}
  const log=player.key!==key;player.pause();player.offset=Math.min(r.duration-.05,t+(key==='AB'&&v==='B'?r.split:0));start(key,r,log);
}
function idx(notes,t){let lo=0,hi=notes.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(notes[m].time<=t)lo=m;else hi=m-1;}return lo;}
let lastSeq=-1;
function tick(){
  const key=player.key,playing=player.playing,e=player.ctx?player.elapsed():0,r=player.result;
  if(playing){const now=performance.now();if(lastTick){const dt=Math.min(.5,(now-lastTick)/1000);today+=dt;if(entry&&['A','B','AB'].includes(key))entry.played=(entry.played||0)+dt;}lastTick=now;
    if(now-saveAt>2000){saveAt=now;store.set(DAY_KEY,{day:dayKey(),seconds:Math.round(today)});store.set(JOURNAL_KEY,journal.slice(0,120));}
    if(S.limit&&today>=S.limit&&!limitHit){limitHit=true;player.pause();say(`Limite du jour atteinte (${clock(S.limit)}).`);}}
  else if(lastTick){lastTick=0;store.set(DAY_KEY,{day:dayKey(),seconds:Math.round(today)});if(entry){entry.played=Math.round(entry.played||0);store.set(JOURNAL_KEY,journal.slice(0,120));}try{wakeLock?.release();}catch{}wakeLock=null;if(blind&&!blind.answered&&S.tab==='hypotheses')renderPanel();}
  const td=$('lx-today');if(td)td.textContent=clock(today)+(S.limit?' / '+clock(S.limit):'');const tb=$('lx-today-bar');if(tb)tb.style.width=(S.limit?Math.min(100,today/S.limit*100):0)+'%';
  const ab=document.querySelector('[data-act="play-ab"]');if(ab)ab.textContent=playing&&key==='AB'?'❚❚ Pause':'▶ A puis B';
  let seqI=-1;if(!playing){const db=$('lx-dock-bar');if(db)db.style.width='0%';}
  for(const v of ['A','B']){
    const btn=document.querySelector(`.lx-play[data-voice="${v}"]`),card=document.querySelector(`.lx-v[data-voice="${v}"]`),one=res[v]?.result,sess=res[v]?.session;if(!one||!btn)continue;
    let local=null;if(key===v)local=e;else if(key==='AB'&&r){if(v==='A'&&e<res.A.session.duration)local=e;else if(v==='B'&&e>=r.split)local=e-r.split;}
    const on=local!==null&&playing;btn.textContent=on?'❚❚':'▶';btn.classList.toggle('on',on);card?.classList.toggle('playing',on);const dk=document.querySelector(`[data-dock="${v}"]`);if(dk){dk.classList.toggle('on',on);dk.querySelector('.lx-dpl').innerHTML=ic(on?'pause':'play',16);}
    const bar=$('lx-bar-'+v),head=$('lx-head-'+v),hl=$('lx-hl-'+v),now=$('lx-now-'+v);
    if(local!==null){const db=$('lx-dock-bar');if(db)db.style.width=Math.min(100,local/sess.duration*100)+'%';}
    if(local===null){if(bar)bar.style.width='0%';head?.setAttribute('x1',-5);head?.setAttribute('x2',-5);hl?.setAttribute('x',-20);continue;}
    const passes=Math.max(1,Math.ceil(sess.duration/one.duration-1e-9)),pi=Math.min(Math.floor(local/one.duration),passes-1),lp=Math.min(one.duration,local-pi*one.duration),i=idx(one.notes,lp),n=one.notes[i],{W,H,lo,hi}=ROLL,rh=H/(hi-lo+1);
    if(bar)bar.style.width=Math.min(100,local/sess.duration*100)+'%';const x=lp/one.duration*W;head?.setAttribute('x1',x);head?.setAttribute('x2',x);
    if(hl&&n){hl.setAttribute('x',n.time/one.duration*W-1);hl.setAttribute('width',Math.max(3,n.duration/one.duration*W+2));hl.setAttribute('y',(hi-n.midi)*rh);}
    const cod=codonAt();
    if(now&&n)now.textContent=playing?`${passes>1?`passage ${pi+1}/${passes} · `:''}résidu ${n.position} · ${AA_NAMES[RESIDUE_EQUIVALENTS[n.aa]||n.aa]||n.aa}${cod?' · '+cod[n.position-1]:''} · ${n.name} · ${n.frequency.toFixed(1)} Hz`:`pause · ${clock(local)} / ${clock(sess.duration)}`;
    if(playing&&n)seqI=n.position-1;
  }
  if(T?.active?.phase==='playing'&&player.key==='trial'&&!player.playing&&player.offset>0){T.active.phase='after';saveTrial();if(S.tab==='essai')renderPanel();}
  if(S.tab==='notes'&&playing&&S.followNotes!==false&&(key==='A'||key==='B'||key==='AB')){const one=res.A.result,v=key==='B'||(key==='AB'&&r&&e>=r.split)?'B':'A',loc=key==='AB'&&v==='B'?e-r.split:e,lp=loc%(res[v].result.duration||1),ni=idx(res[v].result.notes,lp),pg=Math.floor(ni/NOTES_PER);if(one&&pg!==S.notesPage){S.notesPage=pg;renderPanel();}document.querySelector('.lx-notes tr.now')?.classList.remove('now');const row=document.querySelector(`.lx-notes tr[data-ni="${ni}"]`);if(row){row.classList.add('now');const box=row.closest('.lx-tw');if(box){const top=row.offsetTop-box.clientHeight/2;if(Math.abs(box.scrollTop-top)>box.clientHeight/3)box.scrollTop=top;}}}
  if(seqI!==lastSeq){for(const id of ['lx-pl','lx-pl2']){const pl=$(id);if(pl){pl.style.display=seqI<0?'none':'block';pl.style.left=((seqI+.5)/len()*100)+'%';}}struct.viewer?.setActive(seqI+1);const seq=$('lx-seq');if(seq){seq.children[lastSeq]?.classList.remove('now');seq.children[seqI]?.classList.add('now');}lastSeq=seqI;}
}
function summary(){
  const ap=['A','B'].map(v=>S.applied[v]&&S.applied[v].key===fragKey()?`${v} : ${S.applied[v].name}`:'').filter(Boolean).join(', ');
  return [`${S.tempo} BPM · ${num(nps())} n/s`,S.tableSet==='us'?'tables US 2002':'',S.transpose?`transposé ${S.transpose>0?'+':''}${S.transpose}`:'',S.durMode!=='uniforme'?`durées : ${(DUR_MODES.find(d=>d[0]===S.durMode)||[])[1]}`:'',S.tie?'fusion':'',rhythmMode()==='brevet'?'phrasé du brevet':rhythmMode()==='pattern'?'motif '+S.pattern:'',S.reverse?'inverse':'',S.shuffle?'témoin mélangé':'',ap?'rythme '+ap:'',planLabel(),(PROFILES.find(p=>p[0]===S.profile)||[])[1],endPos()-S.start+1<len()?`résidus ${S.start}–${endPos()}`:''].filter(Boolean).join(' · ');
}
function snapshot(){const s=structuredClone(S);if(s.record.sequence.length>4000)s.record={...s.record};if(s.cds&&JSON.stringify(s.cds).length>200000)s.cds=null;return s;}
function logEntry(key){entry={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:new Date().toISOString(),name:S.record.name,acc:S.record.accession,voice:key==='AB'?'A puis B':key,summary:summary(),played:0,state:snapshot()};journal.unshift(entry);journal=journal.slice(0,120);store.set(JOURNAL_KEY,journal);if(S.tab==='carnet')renderPanel();}

/* ---------- protéines, CDS, homologie ---------- */
function setRecord(r,draw=true){
  S.record={...r,sequence:sequenceText(r.sequence)};S.start=1;S.end=S.record.sequence.length>2000?2000:0;S.applied={A:null,B:null};S.cds=null;analysis=null;homology={list:null,other:null,result:null,busy:false,error:''};cdsUI={busy:false,error:'',log:''};
  if(S.durMode==='cds')S.durMode='uniforme';
  if(draw){search.results=null;player.stop();update();if(S.record.sequence.length>2000)say('Longue protéine : 2000 premiers résidus sélectionnés.');}
}
const UNIPROT_FIELDS='accession,protein_name,gene_names,organism_name,organism_id,length,sequence,reviewed,ft_signal,ft_chain,ft_peptide,ft_propep,ft_transit';
async function uniprotEntry(acc){const r=await fetch(`https://rest.uniprot.org/uniprotkb/${encodeURIComponent(acc)}.json`,{signal:timeout(20000)});if(!r.ok)throw new Error(r.status===404?`Accession ${acc} introuvable.`:`UniProt indisponible (${r.status}).`);return r.json();}
async function uniprotSearch(query,size=12){const r=await fetch('https://rest.uniprot.org/uniprotkb/search?'+new URLSearchParams({query,fields:UNIPROT_FIELDS,format:'json',size:String(size)}),{signal:timeout(20000)});if(!r.ok)throw new Error(`UniProt indisponible (${r.status}).`);return ((await r.json()).results||[]).map(x=>{try{return uniprotRecord(x);}catch{return null;}}).filter(Boolean);}
async function loadAccession(acc){say('Chargement de '+acc+'…',true);try{const r=uniprotRecord(await uniprotEntry(acc));setRecord(r);say(r.name+' chargée.');}catch(e){say(e.name==='TimeoutError'?'UniProt ne répond pas.':e.message);}}
async function runSearch(q){
  q=q.trim();if(!q)return;search={q,results:null,busy:true,error:''};renderSide();
  try{const acc=q.toUpperCase();
    if(/^(?:[OPQ][0-9][A-Z0-9]{3}[0-9]|[A-NR-Z][0-9](?:[A-Z][A-Z0-9]{2}[0-9]){1,2})$/.test(acc))search.results=[uniprotRecord(await uniprotEntry(acc))];
    else{const clean=q.replace(/[():"*\\]/g,' ').trim();search.results=await uniprotSearch(`(protein_name:"${clean}" OR gene_exact:"${clean}") AND reviewed:true`);if(!search.results.length)search.results=await uniprotSearch(`(protein_name:"${clean}" OR gene_exact:"${clean}")`);}
  }catch(e){search.error=e.name==='TimeoutError'?'UniProt ne répond pas (20 s).':e.message;}
  search.busy=false;renderSide();
}
async function fetchCDS(){
  const acc=S.record.accession;if(!acc)return;cdsUI={busy:true,error:'',log:'Lecture des références EMBL de la fiche UniProt…'};renderPanel();
  try{
    const r=await fetch(`https://rest.uniprot.org/uniprotkb/${acc}.json?fields=xref_embl`,{signal:timeout(20000)});if(!r.ok)throw new Error('UniProt indisponible.');
    const refs=((await r.json()).uniProtKBCrossReferences||[]).filter(x=>x.database==='EMBL').map(x=>({id:x.id,props:Object.fromEntries((x.properties||[]).map(p=>[p.key,p.value]))})).filter(x=>x.props.ProteinId&&x.props.ProteinId!=='-'&&x.props.Status!=='JOINED');
    refs.sort((a,b)=>(a.props.MoleculeType==='mRNA'?0:1)-(b.props.MoleculeType==='mRNA'?0:1));
    if(!refs.length)throw new Error('Aucune séquence codante référencée pour cette fiche. Collez une CDS à la main.');
    const tried=[];
    for(const ref of refs.slice(0,8)){
      const pid=ref.props.ProteinId;cdsUI.log=`Essai ${tried.length+1} : ${pid} (${ref.props.MoleculeType||'?'}, ENA)…`;renderPanel();
      try{const f=await fetch(`https://www.ebi.ac.uk/ena/browser/api/fasta/${encodeURIComponent(pid)}`,{signal:timeout(20000)});if(!f.ok){tried.push(pid+' indisponible');continue;}
        const text=await f.text(),check=checkCDS(text,S.record.sequence);
        if(check.ok){setCDS(text,`ENA ${pid} (${ref.id}, ${ref.props.MoleculeType||'?'})`,check);cdsUI={busy:false,error:'',log:`CDS trouvée et vérifiée : ${pid}. ${tried.length?`Écartées : ${tried.join(' ; ').replace(/\.$/,'')}.`:''}`};update();return;}
        tried.push(`${pid} : ${check.issues[0]||'traduction différente'}`);
      }catch{tried.push(pid+' : erreur réseau');}
    }
    throw new Error('Aucune CDS ne code exactement cette protéine (variantes ou isoformes). Détail : '+tried.join(' ; '));
  }catch(e){cdsUI={busy:false,error:e.name==='TimeoutError'?'Service trop lent. Réessayez.':e.message,log:''};renderPanel();}
}
function setCDS(text,source,check){S.cds={source,codons:check.ok?check.codons:null,length:check.ok?check.codons.length:0,issues:check.issues,usage:check.usage};persist();}
// Nom anglais utilisable pour la recherche (les exemples hors ligne ont parfois un nom français).
function englishName(){const n=S.record.name||'';return /^[\x20-\x7e]+$/.test(n)?n.replace(/[():"*\\]/g,' ').trim():'';}
async function homologySpecies(){
  const g=(S.record.gene||'').replace(/"/g,''),nm=englishName();if(!g&&!nm){homology.error='Il faut un gène ou un nom de protéine pour chercher les autres espèces.';renderPanel();return;}
  homology.busy=true;homology.error='';renderPanel();
  try{const L0=len(),q=[g?`gene_exact:"${g}"`:'',nm?`protein_name:"${nm}"`:''].filter(Boolean).join(' OR ');
    const seen=new Set();homology.list=(await uniprotSearch(`(${q}) AND reviewed:true`,100)).filter(p=>p.accession!==S.record.accession&&!seen.has(p.accession)&&seen.add(p.accession)&&p.sequence.length>=L0*0.6&&p.sequence.length<=L0*1.6).sort((a,b)=>a.organism.localeCompare(b.organism)||Math.abs(a.sequence.length-L0)-Math.abs(b.sequence.length-L0));
    if(!homology.list.length)homology.error='Aucune autre espèce trouvée dans Swiss-Prot.';}catch(e){homology.error=e.message;}
  homology.busy=false;renderPanel();
}
/** Orthologue dans une espèce précise : gène, puis nom de la protéine, filtré par organisme ; longueur la plus proche. */
async function findOrtholog(species){
  const g=(S.record.gene||'').replace(/"/g,''),nm=englishName(),org=String(species).replace(/"/g,''),L0=len(),tries=[g&&`gene_exact:"${g}"`,nm&&`protein_name:"${nm}"`,g&&`gene:${g}*`].filter(Boolean);
  for(const q of tries){try{const list=(await uniprotSearch(`(${q}) AND organism_name:"${org}" AND reviewed:true`,10)).filter(p=>p.accession!==S.record.accession&&p.sequence.length>=L0*0.5&&p.sequence.length<=L0*2);if(list.length)return list.sort((a,b)=>Math.abs(a.sequence.length-L0)-Math.abs(b.sequence.length-L0))[0];}catch{}}
  return null;
}
function runHomology(other){
  homology.other=other;homology.error='';
  try{const frag=S.record.sequence.slice(S.start-1,endPos()).replace(/[BZJU]/g,c=>RESIDUE_EQUIVALENTS[c]);const aln=alignGlobal(frag,other.sequence.replace(/[BZJU]/g,c=>RESIDUE_EQUIVALENTS[c]));homology.result={aln,music:musicalHomology(aln.a,aln.b,TABLE_A)};}catch(e){homology.result=null;homology.error=e.message;}
  renderPanel();
}
function tapHit(){if(!tap.on)return;const now=performance.now();if(tap.times.length&&now-tap.times.at(-1)<40)return;tap.times.push(now);renderPanel();}
function tapEnd(){const d=[];for(let i=1;i<tap.times.length;i++)d.push(tap.times[i]-tap.times[i-1]);tap={on:false,times:[]};if(d.length<2){renderPanel();return;}const sorted=[...d].sort((a,b)=>a-b),med=sorted[Math.floor(sorted.length/2)];S.pattern=d.map(x=>Math.min(8,Math.max(.1,Math.round(x/med*4)/4))).join(' ');S.rhythmMode='pattern';analysis=null;update();say(`Motif de ${d.length} notes enregistré : ${S.pattern}.`);}
async function homologyAll(){
  const list=homology.list||[];if(!list.length)return;const frag=S.record.sequence.slice(S.start-1,endPos()).replace(/[BZJU]/g,c=>RESIDUE_EQUIVALENTS[c]);homology.table=[];homology.busy=true;renderPanel();
  for(let i=0;i<list.length;i++){await new Promise(r=>setTimeout(r,0));try{const aln=alignGlobal(frag,list[i].sequence.replace(/[BZJU]/g,c=>RESIDUE_EQUIVALENTS[c]));const m=musicalHomology(aln.a,aln.b,TABLE_A);homology.table.push({i,p:list[i],identity:aln.identity,similarity:aln.similarity,sameNote:m.sameNote,noteOnly:m.noteOnly,contour:m.contour});}catch{}}
  homology.table.sort((a,b)=>b.identity-a.identity);homology.busy=false;renderPanel();
}
function proposeRhythm(){
  const v=S.rhythmVoice,key=fragKey()+'|'+v+'|'+S.normalize;
  try{const plain=generate(rec(),settings(v,{tie:false,rhythm:'uniform',noteFactors:cdsFactors(),transpose:0,table:VOICES[v].table}));
    const p={sequence:plain.notes.map(n=>RESIDUE_EQUIVALENTS[n.aa]||n.aa).join(''),notes:plain.notes,settings:{mode:v},total_seconds:plain.duration,source_record:{features:S.reverse?[]:S.record.features||[]},provenance:{selected_start:S.start}};
    const a=LabRhythm.analyze(p,{maxLag:plain.notes.length>=192?48:16});analysis={key,analysis:a,proposals:LabRhythm.proposals(p,a,S.normalize),base:plain.duration/plain.notes.length,positions:plain.notes.map(n=>n.position)};
  }catch(e){analysis={key,error:/16|2000/.test(e.message)?'Il faut entre 16 et 2000 notes pour chercher des répétitions. Ajustez le fragment.':e.message};}
  renderPanel();
}
function candidateFactors(i){const c=analysis.proposals.candidates[i],n=endPos()-S.start+1,f=Array(n).fill(1);c.durations.forEach((d,k)=>{f[analysis.positions[k]-S.start]=+(d/analysis.base).toFixed(5);});return f;}

/* ---------- exports ---------- */
function stem(v){return ((S.record.accession||S.record.name).replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,50))+`_${v==='A'?'stimulation':'inhibition'}_${S.tempo}bpm`;}
async function wav(result){
  let pcm;if(S.profile==='piano'){await player.init();await player.loadPiano();const samples=new Map([...player.pianoBuffers].map(([k,b])=>[k,{data:b.getChannelData(0),rate:b.sampleRate}]));const mixed=await mixSampledPiano(result,{samples,sampleRate:48000});for(let i=0;i<mixed.length;i++)mixed[i]=softLimit(mixed[i])*0.98;pcm={samples:mixed,sampleRate:48000,duration:mixed.length/48000,peak:.98};}
  else pcm=await renderPCM(result,{profile:S.profile,sampleRate:48000,fadeSeconds:0,partials:S.profile==='brevet'?result.timbre?.partials:undefined});
  return wavFromPCM(pcm);
}
async function exportVoice(v,kind){
  const r=res[v].result;if(!r)return;
  if(kind==='wav'){say('Préparation du WAV…',true);download(await wav(structuredClone(r)),stem(v)+'.wav','audio/wav');say('WAV prêt (un passage).');}
  else if(kind==='midi')download(midiBytes(r),stem(v)+'.mid','audio/midi');
  else if(kind==='csv')download(csvFor(r),stem(v)+'.csv','text/csv;charset=utf-8');
  else if(kind==='save'){const lib=store.get(LIBRARY_KEY,[]);if(!Array.isArray(lib)||lib.length>=50)throw new Error('Bibliothèque pleine (50 projets) ou illisible.');const title=`${S.record.name} · ${VOICES[v].name} · ${S.tempo} BPM`;const p=await createStudioProject(S.record,r.settings,title,checkedListening({profile:S.profile}),checkedJournal({notes:'Créé dans le Labo : '+summary()}));p.id=crypto.randomUUID();p.updatedAt=p.createdAt;if(!store.set(LIBRARY_KEY,[p,...lib]))throw new Error('Enregistrement impossible.');say('Enregistré dans Projets.');}
  else if(kind==='studio'){location.href='./#/studio'+(S.record.accession?'?acc='+encodeURIComponent(S.record.accession):'');}
}

function reportHTML(){
  const r=S.record,a=res.A.result,b=res.B.result,seq=rec().sequence,frag=seq.slice(S.start-1,endPos()),codons=codonAt(),now=new Date();
  const stat=(x,s)=>`<tr><td>${x.settings.table==='historical-a'?'A · stimulation':'B · inhibition'}</td><td>${fmt(x.duration)}</td><td>${x.notes.length}</td><td>${num(x.notes.length/x.duration)}</td><td>${fmt(s.duration)}</td></tr>`;
  const h=homology.result,o=homology.other,an=analysis&&!analysis.error?analysis:null;
  const css='body{font:13px/1.5 -apple-system,Segoe UI,sans-serif;color:#111827;max-width:900px;margin:24px auto;padding:0 20px}h1{font-size:22px;margin:0}h2{font-size:15px;margin:22px 0 6px;border-bottom:1px solid #e5e7eb;padding-bottom:4px}table{border-collapse:collapse;width:100%;font-size:12.5px}td,th{border-bottom:1px solid #e5e7eb;padding:4px 6px;text-align:left}svg{max-width:100%;height:auto}.g{display:grid;grid-template-columns:1fr 1fr;gap:12px}.m{color:#6b7280}pre{font:11px ui-monospace,Menlo,monospace;white-space:pre-wrap;word-break:break-all}.lx-tl{font:600 15px sans-serif;fill:#374151}.lx-tu{font:12px sans-serif;fill:#6b7280}.lx-ax{font:600 11px sans-serif;fill:#4b5563}.lx-tbg{fill:#f9fafb}.lx-out{fill:#fff;fill-opacity:.7}.lx-gl{stroke:#d1d5db;stroke-dasharray:3 5}.lx-head{display:none}.lx-trk{padding:4px 0;border-bottom:1px solid #f3f4f6}.lx-trk-h{display:flex;justify-content:space-between;font-size:11px}.lx-trk-h span{color:#9ca3af}.lx-trk-p{height:48px}.lx-trk-p svg{width:100%;height:100%}.lx-trk-axis{position:relative;height:16px;font-size:10px;color:#9ca3af}.lx-trk-axis span{position:absolute;transform:translateX(-50%)}.lx-tracks2{position:relative}.lx-trk-over{display:none}@media print{body{margin:0}}';
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Rapport Labo · ${esc(r.name)}</title><style>${css}</style></head><body>
  <h1>Rapport du Labo · ${esc(r.name)}</h1><p class="m">${esc([r.gene,r.organism,r.accession,len()+' acides aminés'].filter(Boolean).join(' · '))} · fragment ${S.start}–${endPos()} (${endPos()-S.start+1} notes) · ${now.toLocaleString('fr-FR')}</p>
  <h2>Réglages</h2><p>${esc(summary())}</p><p class="m">Lien pour rouvrir : ${esc(shareURL())}</p>
  <h2>Voix</h2><table><tr><th>Voix</th><th>Passage</th><th>Notes</th><th>Notes/s</th><th>Séance</th></tr>${a?stat(a,res.A.session):''}${b?stat(b,res.B.session):''}</table>
  <h2>Le long de la séquence</h2>${profileTracks({sequence:seq,start:S.start,end:endPos(),codonW:codons?codons.map(c=>relativeAdaptiveness(c)):null,factors:a?durationProfile(a):null})}
  <div class="g"><div><h2>Composition</h2>${compositionChart(frag)}</div><div><h2>Notes A et B</h2>${a&&b?pitchHistogram(a,b):''}</div><div><h2>Intervalles (A)</h2>${a?intervalHistogram(a):''}</div><div><h2>Part du temps (A)</h2>${a?timeShare(a):''}</div></div>
  ${S.cds?`<h2>Séquence codante</h2><p>${esc(S.cds.source||'')} · ${codons?'traduction conforme':'non conforme'} · ${S.cds.codons?.length||0} codons · GC ${S.cds.usage?pct(S.cds.usage.gc):'—'} · GC3 ${S.cds.usage?pct(S.cds.usage.gc3):'—'} · CAI ${S.cds.usage?.cai!=null?num(S.cds.usage.cai,3):'—'}</p>`:''}
  ${h?`<h2>Homologie</h2><p>Contre ${esc(o.name)} (${esc(o.organism||'')}, ${esc(o.accession||'')}) : identité ${pct(h.aln.identity)}, similarité ${pct(h.aln.similarity)}, notes identiques ${pct(h.music.sameNote)} (+${pct(h.music.noteOnly)} dues aux notes partagées), contour ${pct(h.music.contour)}.</p>${homology.table?.length?`<table><tr><th>Espèce</th><th>Accession</th><th>Identité</th><th>Notes identiques</th><th>Contour</th></tr>${homology.table.map(x=>`<tr><td>${esc(x.p.organism)}</td><td>${esc(x.p.accession)}</td><td>${pct(x.identity)}</td><td>${pct(x.sameNote)}</td><td>${pct(x.contour)}</td></tr>`).join('')}</table>`:''}<pre>${esc(h.aln.a)}\n${esc(h.aln.midline)}\n${esc(h.aln.b)}</pre>`:''}
  ${an?`<h2>Rythme (moteur du Lab 4.4)</h2><p>Voix ${esc(S.rhythmVoice)} : ${an.analysis.status==='repetition_under_shuffle_model'?'répétition nette':'pas de répétition nette'} ; meilleure période ${an.analysis.top[0].lag}, p ≈ ${num(an.analysis.top[0].empirical_max_p,3)} (128 mélanges).</p>`:''}
  ${blindStats.tries?`<h2>Écoute à l’aveugle</h2><p>${blindStats.correct}/${blindStats.tries} bonnes réponses ; p ≈ ${num(binomialP(blindStats.correct,blindStats.tries),3)} (test binomial unilatéral, hasard = 1/2).</p>`:''}
  ${journal.filter(e=>e.name===r.name).length?`<h2>Carnet (cette protéine)</h2><table><tr><th>Date</th><th>Voix</th><th>Réglages</th><th>Ressenti</th><th>Commentaire</th></tr>${journal.filter(e=>e.name===r.name).slice(0,30).map(e=>`<tr><td>${new Date(e.at).toLocaleString('fr-FR')}</td><td>${esc(e.voice)}</td><td>${esc(e.summary)}</td><td>${e.rating?'★'.repeat(e.rating):''}</td><td>${esc(e.note||'')}</td></tr>`).join('')}</table>`:''}
  <h2>Séquence du fragment</h2><pre>${esc(frag)}</pre>
  <p class="m">Tables A et B : brevet FR 2 691 976. Durées par acide aminé ou par codon, plans d’écoute et phrasés proposés sont des hypothèses. Aucun effet biologique n’est établi par cet outil. Protéodie · Labo.</p></body></html>`;
}

/* ---------- rendus partiels ---------- */
function renderSide(){renderCmd();const el=document.querySelector('.lx-side-body');if(el){const f=document.activeElement?.id;el.innerHTML=sideHTML();if(f)$(f)?.focus({preventScroll:true});paintRanges();}}
function renderQuick(){const el=document.querySelector('.lx-quick');if(el)el.outerHTML=quickHTML();paintRanges();}
function renderPanel(){const el=$('lx-panel');if(el){el.innerHTML=panelHTML();mountPanel();}document.querySelectorAll('.lx-tabs [data-tab]').forEach(b=>{const on=b.dataset.tab===S.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);});}
function renderVoices(){const el=document.querySelector('.lx-voices');if(el)el.innerHTML=voice('A')+voice('B');tick();}
function update({full=true,live=true}={}){
  const was=player.playing&&['A','B','AB'].includes(player.key)?player.key:null,frac=was?player.elapsed()/(player.result?.duration||1):0;
  compute();persist();
  cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(full)render();else{renderVoices();renderPanelIf();}});
  if(was&&live){clearTimeout(update.t);update.t=setTimeout(()=>{const r=sessionFor(was);if(!r)return;player.pause();player.offset=Math.min(r.duration-.05,frac*r.duration);start(was,r,false);},140);}
}
function renderPanelIf(){if(['notes','durees','apercu'].includes(S.tab))renderPanel();const s=$('lx-today');if(s)tick();}
function say(t,keep=false){const el=$('lx-flash');if(el)el.textContent=t;clearTimeout(flashTimer);if(!keep)flashTimer=setTimeout(()=>{const e=$('lx-flash');if(e)e.textContent='';},4500);}

/* ---------- événements ---------- */
function syncTempo(except=''){for(const id of ['lx-tempo','lx-bpm','lx-qtempo']){const e=$(id);if(e&&id!==except)e.value=S.tempo;}const q=$('lx-qbpm');if(q)q.textContent=S.tempo;const n=$('lx-qnps');if(n)n.textContent='BPM · '+num(nps())+' notes/s';const c=$('lx-nps');if(c?.options[0])c.options[0].textContent=num(nps())+' notes par seconde';paintRanges();}
document.addEventListener('click',async ev=>{
  const ft=ev.target.closest?.('.lx-ft[data-ft]');if(ft){const f=annot.list?.[Number(ft.dataset.ft)];if(f&&f.end-f.start>=7){S.start=f.start;S.end=f.end>=len()?0:f.end;analysis=null;update({live:false});say(`Fragment ${f.start}–${f.end} : ${f.description||FEATURE_FR[f.type]||f.type}.`);}else if(f)say(`${FEATURE_FR[f.type]||f.type} en ${f.start}${f.description?' : '+f.description:''}`);return;}
  const sk=ev.target.closest('[data-seek]');if(sk){const b=sk.getBoundingClientRect();seek(sk.dataset.seek,Math.max(0,Math.min(.999,(ev.clientX-b.left)/b.width)));return;}
  const el=ev.target.closest('[data-act]');if(!el)return;const a=el.dataset.act;
  try{switch(a){
    case 'play':await play(el.dataset.voice);break;
    case 'play-ab':await play('AB');break;
    case 'stop':player.stop();break;
    case 'to-side':case 'sheet-open':sheet=true;document.querySelector('.lx-side')?.classList.add('open');document.body.classList.add('lx-sheet-on');break;
    case 'sheet-close':sheet=false;document.querySelector('.lx-side')?.classList.remove('open');document.body.classList.remove('lx-sheet-on');break;
    case 'to-tabs':document.querySelector('.lx-tabs')?.scrollIntoView({behavior:'smooth',block:'start'});break;
    case 'bpm-step':S.tempo=Math.max(30,Math.min(300,S.tempo+Number(el.dataset.d)));syncTempo();update({full:false});renderSide();break;
    case 'qtoggle':{const k=el.dataset.k;if(k==='patent')S.rhythmMode=rhythmMode()==='brevet'?'uniform':'brevet';else S[k]=!S[k];analysis=null;update({live:k==='tie'||k==='patent'});break;}
    case 'report':download(reportHTML(),'rapport-labo-'+(S.record.accession||'sequence')+'.html','text/html;charset=utf-8');say('Rapport téléchargé : ouvrez-le puis imprimez en PDF si besoin.');break;
    case 'notes-csv':{const a=res.A.result,b=res.B.result;if(!a||!b)break;const cod=codonAt(),q=x=>'"'+String(x??'').replace(/"/g,'""')+'"',base=60/S.tempo*S.subdivision;
      const rows=a.notes.map((n,i)=>{const nb=b.notes[i],k=(n.residues||n.aa).length,cd=cod?cod[n.position-1]:'';return [n.position,n.endPosition||n.position,n.residues||n.aa,cd,cd?num(relativeAdaptiveness(cd),3):'',n.name,n.frequency.toFixed(3),nb?.name||'',nb?nb.frequency.toFixed(3):'',n.time.toFixed(4),n.duration.toFixed(4),(n.duration/base/k).toFixed(3)];});
      download('\uFEFFposition_debut,position_fin,residu,codon,w_codon,note_A,hz_A,note_B,hz_B,debut_s,duree_s,facteur_base\r\n'+rows.map(r=>r.map(q).join(',')).join('\r\n'),'notes-'+(S.record.accession||'sequence')+'.csv','text/csv;charset=utf-8');say('Tableau exporté.');break;}
    case 'cmd-try':{const i=$('lx-cmd');if(i)i.value=el.dataset.q;await runCommand(el.dataset.q);break;}
    case 'trial-create':createTrial();renderPanel();say('Essai créé : '+T.protocol.sessions+' séances, ordre tiré au sort.');break;
    case 'trial-start':{const before=Number($('lx-tbefore').value);T.active={phase:'playing',before};saveTrial();player.stop();player.offset=0;renderPanel();await start('trial',trialSession(T.sessions.length),false);break;}
    case 'trial-stop':player.stop();if(T?.active){T.active.phase='after';saveTrial();renderPanel();}break;
    case 'trial-save':{const after=Number($('lx-tafter').value);T.sessions.push({at:new Date().toISOString(),before:T.active.before,after,note:($('lx-tnote')?.value||'').slice(0,200)});T.active=null;saveTrial();renderPanel();say('Séance enregistrée.');break;}
    case 'trial-unblind':if(confirm('Lever l’aveugle ? Vous verrez quelles séances étaient la vraie protéodie.')){T.unblinded=true;saveTrial();renderPanel();}break;
    case 'trial-reset':if(confirm('Commencer un nouvel essai ? L’essai actuel sera effacé (exportez-le avant si besoin).')){T=null;saveTrial();renderPanel();}break;
    case 'trial-csv':{const P=T.protocol,q=x=>'"'+String(x??'').replace(/"/g,'""')+'"';download('\uFEFFseance,date,avant,apres,variation,condition,remarque\r\n'+T.sessions.map((s,i)=>[i+1,s.at,s.before,s.after,s.after-s.before,T.unblinded?P.allocation[i]:'masquee',s.note||''].map(q).join(',')).join('\r\n'),'essai-personnel-'+(P.acc||'sequence')+'.csv','text/csv;charset=utf-8');break;}
    case 'chat-open':chat.open=true;document.querySelector('.lx-chat')?.classList.add('open');document.body.classList.add('lx-chat-on');setTimeout(()=>{$('lx-chat-in')?.focus();const l=$('lx-chat-log');if(l)l.scrollTop=l.scrollHeight;},250);break;
    case 'chat-close':chat.open=false;document.querySelector('.lx-chat')?.classList.remove('open');document.body.classList.remove('lx-chat-on');renderCmd();break;
    case 'chat-clear':chat.msgs=[];saveChat();renderChat();break;
    case 'cmd-close':cmd.out=null;renderCmd();break;
    case 'cand-load':{const acc=el.dataset.acc;if(!acc)break;const r=localRecord(acc);if(r)setRecord(r);else await loadAccession(acc);chat.msgs.push({role:'assistant',items:[S.record.accession===acc?S.record.name+' chargée':'✗ Chargement impossible']});saveChat();renderChat();break;}
    case 'chat-try':await runCommand(el.dataset.q);break;
    case 'side-toggle':S.sideCollapsed=!S.sideCollapsed;persist();document.querySelector('.lx-grid')?.classList.toggle('collapsed',S.sideCollapsed);struct.viewer?.draw();break;
    case 'side-all':{const any=Object.values(S.open||{}).some(Boolean);for(const k of Object.keys(S.open))S.open[k]=!any;persist();render();break;}
    case 'ft-play':{const f=annot.list?.[Number(el.dataset.ft)];if(!f)break;S.start=f.start;S.end=f.end>=len()?0:f.end;analysis=null;update({live:false});say(`Fragment ${f.start}–${f.end} : ${f.description||FEATURE_FR[f.type]||f.type}.`);setTimeout(()=>play('A'),150);break;}
    case 'frag-all':S.start=1;S.end=0;analysis=null;update({live:false});break;
    case 'motif-play':{const pa=plainNotes('A'),m=findMotifs(pa.notes)[Number(el.dataset.i)];if(!m)break;const sl=pa.notes.slice(m.idx[0],m.idx[0]+m.length),t0=sl[0].time,notes=sl.map(n=>({...n,time:n.time-t0}));const last=notes.at(-1);player.stop();player.offset=0;await start('cmp',{...pa,notes,duration:last.time+last.duration},false);break;}
    case 'undo':undo();break;
    case 'redo':redo();break;
    case 'preset-apply':{const p=allPresets()[Number($('lx-preset').value)];if(!p)break;Object.assign(S,structuredClone(p.settings));if(S.durMode==='cds'&&!codonAt())S.durMode='uniforme';analysis=null;update();say('Préréglage appliqué : '+p.name+'.');break;}
    case 'preset-save':{const name=($('lx-preset-name').value||'').trim().slice(0,40);if(!name){say('Donnez un nom au préréglage.');break;}const list=store.get(PRESET_KEY,[]).filter(x=>x.name!==name);list.unshift({name,settings:presetOf(S)});store.set(PRESET_KEY,list.slice(0,30));renderSide();say('Préréglage enregistré : '+name+'.');break;}
    case 'preset-del':{const p=allPresets()[Number($('lx-preset').value)];if(!p||p.builtin)break;store.set(PRESET_KEY,store.get(PRESET_KEY,[]).filter(x=>x.name!==p.name));renderSide();break;}
    case 'goto':seekResidue(Number(el.dataset.pos));break;
    case '3d-reset':struct.viewer?.reset();break;
    case 'help':{const h=$('lx-help');h.hidden=!h.hidden;el.setAttribute('aria-expanded',String(!h.hidden));break;}
    case 'share':{const url=shareURL();try{await navigator.clipboard.writeText(url);say('Lien copié : il rouvre ces réglages.');}catch{const i=document.createElement('input');i.value=url;i.className='lx-sharebox';i.readOnly=true;document.querySelector('.lx-top-act').prepend(i);i.select();say('Copiez le lien.');}break;}
    case 'tab':{const fromNav=el.closest('.lx-pnav,.lx-side');switchTab(el.dataset.tab);if(fromNav)document.querySelector('.lx-tabs')?.scrollIntoView({behavior:'smooth',block:'start'});break;}
    case 'tab-homologie':S.tab='homologie';renderPanel();break;
    case 'page':S.notesPage=Math.max(0,S.notesPage+Number(el.dataset.d));renderPanel();break;
    case 'pick':setRecord(search.results[Number(el.dataset.i)]);break;
    case 'close-results':search.results=null;search.error='';renderSide();break;
    case 'paste':{const t=$('lx-paste').value.trim();if(!t)break;const p=t.startsWith('>')?parseFasta(t)[0]:{name:'Séquence collée',sequence:sequenceText(t)};setRecord({accession:null,name:p.name.slice(0,80),gene:'',organism:'',sequence:p.sequence,source:'Séquence collée',features:[]});break;}
    case 'dur-reset':S.durMode='uniforme';S.custom=null;update();break;
    case 'dur-heavy':{const w={...(weights()||{})};for(const k of ORDER)if(RESIDUE_MASS[k]>140)w[k]=1.5;S.custom=checkedWeights(w);S.durMode='perso';update();break;}
    case 'cds-fetch':await fetchCDS();break;
    case 'cds-check':{const t=$('lx-cds').value.trim();if(!t)break;const c=checkCDS(t,S.record.sequence);setCDS(t,'CDS collée',c);cdsUI={busy:false,error:c.ok?'':'La CDS ne code pas exactement la protéine : '+c.issues.join(' '),log:c.ok?'CDS vérifiée : traduction identique à la protéine.':''};update();break;}
    case 'cds-clear':S.cds=null;if(S.durMode==='cds')S.durMode='uniforme';update();break;
    case 'use-cds':S.durMode='cds';update();break;
    case 'h-species':await homologySpecies();break;
    case 'h-play':{const o=homology.other;if(!o)break;const s=settings('A',{start:1,end:o.sequence.length,noteFactors:null});const r1=res.A.result,r2=generate(o,s),gap=1.5;const both={...r1,notes:[...r1.notes,...r2.notes.map(n=>({...n,time:n.time+r1.duration+gap}))],duration:r1.duration+gap+r2.duration};player.stop();player.offset=0;await start('cmp',both,false);say(`${S.record.organism||'1'} puis ${o.organism||'2'} (${fmt(both.duration)}).`);break;}
    case 'h-duo':{const x=homology.result;if(!x)break;const step=60/S.tempo*S.subdivision,gate=step*S.articulation,notes=[];let time=0;const fr=(m)=>S.tuning*2**((m-69)/12);
      for(let i=0;i<x.aln.a.length;i++){for(const [c,vel] of [[x.aln.a[i],1],[x.aln.b[i],.8]]){if(c==='-')continue;const m=TABLE_A[RESIDUE_EQUIVALENTS[c]||c];if(m==null)continue;notes.push({position:i+1,aa:c,midi:m,name:noteName(m),frequency:fr(m),time,duration:step,gate,velocity:vel*.75});}time+=step;}
      const r={...res.A.result,notes,duration:time};player.stop();player.offset=0;await start('cmp',r,false);say(`Duo aligné : ${x.aln.a.length} colonnes, unisson sur ${pct(x.music.sameNote)} des colonnes.`);break;}
    case 'h-open':if(homology.other)setRecord(homology.other);break;
    case 'h-export':{const x=homology.result,o=homology.other;download(`# ${S.record.name} ${S.record.accession||''} (${S.start}-${endPos()}) vs ${o.name} ${o.accession||''}\n# identité ${pct(x.aln.identity)} · similarité ${pct(x.aln.similarity)} · notes identiques ${pct(x.music.sameNote)} · contour ${pct(x.music.contour)}\n\n${x.aln.a}\n${x.aln.midline}\n${x.aln.b}\n`,'alignement.txt','text/plain;charset=utf-8');break;}
    case 'propose':el.disabled=true;el.textContent='Calcul…';setTimeout(proposeRhythm,20);break;
    case 'compare':{const f=candidateFactors(Number(el.dataset.i)),v=S.rhythmVoice,cf=cdsFactors();const r=generate(rec(),settings(v,{noteFactors:f.map((x,i)=>Math.min(20,Math.max(.05,x*(cf?cf[i]:1))))}));const cut=Math.min(12,r.duration),notes=r.notes.filter(n=>n.time<cut).map(n=>({...n,duration:Math.min(n.duration,cut-n.time),gate:Math.min(n.gate,cut-n.time)}));player.stop();player.offset=0;await start('cmp',{...r,notes,duration:cut},false);break;}
    case 'apply':{const i=Number(el.dataset.i),c=analysis.proposals.candidates[i];S.applied[S.rhythmVoice]=c.kind==='regular_control'?null:{id:c.id,name:c.name,key:fragKey(),factors:candidateFactors(i)};update({full:false});renderPanel();say(c.kind==='regular_control'?'Rythme régulier.':'Rythme appliqué à la voix '+S.rhythmVoice+'.');break;}
    case 'unapply':S.applied[S.rhythmVoice]=null;update({full:false});renderPanel();break;
    case 'export-analysis':download(JSON.stringify({protein:{name:S.record.name,accession:S.record.accession},fragment:[S.start,endPos()],voice:S.rhythmVoice,analysis:analysis.analysis,proposals:analysis.proposals},null,2),stem(S.rhythmVoice)+'_analyse.json','application/json');break;
    case 'blind':case 'blind-again':{if(a==='blind')blind={voice:Math.random()<.5?'A':'B',answered:false};const s=res[blind.voice]?.result;if(!s)break;if(!blind.off)blind.off=s.duration>24?Math.random()*(s.duration-20):0;const off=blind.off,cut=Math.min(20,s.duration);const notes=s.notes.filter(n=>n.time>=off&&n.time<off+cut).map(n=>({...n,time:n.time-off,duration:Math.min(n.duration,off+cut-n.time),gate:Math.min(n.gate,off+cut-n.time)}));player.stop();player.offset=0;renderPanel();await start('blind',{...s,notes,duration:cut},false);if(a==='blind')blind.off=off;break;}
    case 'blind-answer':{if(!blind||blind.answered)break;player.stop();blind.answered=true;blind.ok=el.dataset.v===blind.voice;blindStats={tries:blindStats.tries+1,correct:blindStats.correct+(blind.ok?1:0)};store.set(BLIND_KEY,blindStats);journal.unshift({id:Date.now().toString(36),at:new Date().toISOString(),name:S.record.name,acc:S.record.accession,voice:'aveugle',summary:`réponse ${el.dataset.v}, c’était ${blind.voice} (${blind.ok?'juste':'raté'}) · score ${blindStats.correct}/${blindStats.tries} · ${summary()}`,played:20,state:snapshot()});store.set(JOURNAL_KEY,journal);renderPanel();break;}
    case 'blind-reset':blindStats={tries:0,correct:0};store.set(BLIND_KEY,blindStats);blind=null;renderPanel();break;
    case 'patent':S.rhythmMode=rhythmMode()==='brevet'?'uniform':'brevet';analysis=null;update();break;
    case 'shuffle':case 'reverse':S[a]=!S[a];analysis=null;update({live:false});break;
    case 'frag-toggle':{const c=(S.record.features||[]).find(f=>f.type==='Chain');if(S.start===c.start){S.start=1;S.end=0;}else{S.start=c.start;S.end=c.end;}update({live:false});break;}
    case 'cycle-dur':{const order=['uniforme','masse','codons',...(codonAt()?['cds']:[])],i=order.indexOf(S.durMode);S.durMode=order[(i+1)%order.length];update();say('Durées : '+(DUR_MODES.find(d=>d[0]===S.durMode)||[])[1]);break;}
    case 'rate':{const e=journal.find(x=>x.id===el.dataset.id);if(e){const n=Number(el.dataset.n);e.rating=e.rating===n?0:n;store.set(JOURNAL_KEY,journal);renderPanel();}break;}
    case 'forget':journal=journal.filter(x=>x.id!==el.dataset.id);store.set(JOURNAL_KEY,journal);renderPanel();break;
    case 'replay':{const e=journal.find(x=>x.id===el.dataset.id);if(e?.state){player.stop();S={...defaults(),...structuredClone(e.state),tab:S.tab};update({live:false});scrollTo({top:0,behavior:'smooth'});say('Réglages repris.');}break;}
    case 'tap-start':tap={on:true,times:[]};renderPanel();break;
    case 'tap-hit':tapHit();break;
    case 'tap-cancel':tap={on:false,times:[]};renderPanel();break;
    case 'tap-end':tapEnd();break;
    case 'pn-load':{const v=S.rhythmVoice,n=endPos()-S.start+1,ap=S.applied[v]&&S.applied[v].key===fragKey()?S.applied[v].factors:Array(n).fill(1);$('lx-pn').value=ap.map(x=>+Number(x).toFixed(2)).join(' ');break;}
    case 'pn-apply':{const v=S.rhythmVoice,n=endPos()-S.start+1,vals=$('lx-pn').value.trim().replace(/,/g,'.').split(/\s+/).map(Number);if(vals.length!==n||vals.some(x=>!(x>=0.05&&x<=20)))throw new Error(`Il faut exactement ${n} facteurs entre 0,05 et 20 (reçu ${vals.length}).`);S.applied[v]={id:'manual',name:'Durées saisies',key:fragKey(),factors:vals};update({full:false});renderPanel();say('Durées note par note appliquées à la voix '+v+'.');break;}
    case 'session-export':download(JSON.stringify({format:'proteodie-labo-session',version:1,exportedAt:new Date().toISOString(),settings:snapshot(),journal},null,2),'seance-labo-'+(S.record.accession||'sequence')+'.json','application/json');break;
    case 'session-import':{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{try{const f=i.files[0];if(!f||f.size>5e6)throw new Error('Fichier absent ou trop volumineux (5 Mo).');const d=JSON.parse(await f.text());if(d.format!=='proteodie-labo-session'||!d.settings?.record?.sequence)throw new Error('Ce fichier n’est pas une séance du Labo.');sequenceText(d.settings.record.sequence);player.stop();S={...defaults(),...d.settings};if(Array.isArray(d.journal)){const ids=new Set(journal.map(e=>e.id));journal=[...d.journal.filter(e=>e&&e.id&&!ids.has(e.id)),...journal].slice(0,120);store.set(JOURNAL_KEY,journal);}update({live:false});say('Séance importée.');}catch(e){say(e.message);}};i.click();break;}
    case 'pair-play':await playPair();break;
    case 'pair-answer':{if(!pair||pair.answered)break;player.stop();const n=Number(el.dataset.n),label=(PAIRS.find(x=>x[0]===pair.kind)||[,''])[1].split(' ↔ '),firstIs=pair.swap?1:0,chosen=n===1?firstIs:1-firstIs;pair.answered=true;pair.result=`Préféré : ${label[chosen]}${pairBlind?` (c’était le ${n===1?'1er':'2nd'})`:''}`;journal.unshift({id:Date.now().toString(36),at:new Date().toISOString(),name:S.record.name,acc:S.record.accession,voice:'comparaison',summary:`${label.join(' ↔ ')} · préféré : ${label[chosen]}${pairBlind?' · à l’aveugle':''} · ${summary()}`,played:30,state:snapshot()});store.set(JOURNAL_KEY,journal);renderPanel();break;}
    case 'h-all':homologyAll();break;
    case 'h-see':runHomology(homology.list[Number(el.dataset.i)]);break;
    case 'journal-csv':{const q=x=>'"'+String(x??'').replace(/"/g,'""')+'"';download('﻿date,proteine,accession,voix,secondes,reglages,ressenti,commentaire\r\n'+journal.map(e=>[e.at,e.name,e.acc||'',e.voice,Math.round(e.played||0),e.summary,e.rating||'',e.note||''].map(q).join(',')).join('\r\n'),'carnet-labo.csv','text/csv;charset=utf-8');break;}
  }}catch(e){say(e.message);}
});
document.addEventListener('change',async ev=>{
  const el=ev.target;const id=el.id;
  try{
    if(el.dataset.toggle){S[el.dataset.toggle]=el.checked;if(el.dataset.toggle==='normalize'){persist();return;}analysis=null;update({live:el.dataset.toggle!=='shuffle'&&el.dataset.toggle!=='reverse'});return;}
    if(el.classList.contains('lx-export')){const v=el.dataset.voice,k=el.value;el.value='';if(k)await exportVoice(v,k);return;}
    if((id==='lx-example'||id==='lx-example2')&&el.value){const ex=EXAMPLES.find(e=>e.acc===el.value),local=localRecord(el.value);if(local)setRecord(local);else await loadAccession(el.value);if(ex)say(ex.why);return;}
    if(id==='lx-topic'){S.topic=el.value;persist();renderSide();return;}
    if(id==='lx-topicp'&&el.value){const rr=localRecord(el.value);if(rr)setRecord(rr);else await loadAccession(el.value);return;}
    if(id==='lx-region'){const r=S.record,f=t=>(r.features||[]).find(x=>x.type===t);if(el.value==='all'){S.start=1;S.end=0;}else if(el.value==='chain'){const c=f('Chain');S.start=c.start;S.end=c.end;}else if(el.value==='signal'){const c=f('Signal');S.start=c.start;S.end=c.end;}update({live:false});return;}
    if(id==='lx-start'||id==='lx-end'){const s=Math.round(Number($('lx-start').value)),e=Math.round(Number($('lx-end').value));if(s>=1&&e>=s&&e<=len()){S.start=s;S.end=e===len()?0:e;update({live:false});}else{say(`Fragment : de 1 à ${len()}, début avant la fin.`);render();}return;}
    if(id==='lx-tableset'){S.tableSet=el.value;analysis=null;update();return;}
    if(id==='lx-transpose'){S.transpose=Number(el.value);update();return;}
    if(id==='lx-hzp'&&el.value){S.tuning=Number(el.value);update();return;}
    if(id==='lx-gap'){S.gapAB=Number(el.value);persist();renderSide();return;}
    if(id==='lx-period'){S.period=Number(el.value);update();return;}
    if(id==='lx-qdur'){S.durMode=el.value;update();return;}
    if(id==='lx-qplan'){S.plan=el.value;update({full:false});renderSide();renderQuick();return;}
    if(id==='lx-sub'){S.subdivision=Number(el.value);update();return;}
    if(id==='lx-nps'&&el.value){const n=Number(el.value);let t=Math.round(n*60*S.subdivision);if(t<30||t>300){S.subdivision=n>=4?0.25:0.5;t=Math.round(n*60*S.subdivision);}S.tempo=t;update();return;}
    if(id==='lx-dur'||id==='lx-dur2'){S.durMode=el.value;if(S.durMode==='perso'&&!S.custom)S.custom=null;update();return;}
    if(id==='lx-cdsk'){S.cdsStrength=Number(el.value);update();return;}
    if(id==='lx-rhythm'){S.rhythmMode=el.value;analysis=null;update();return;}
    if(id==='lx-pattern'){const v=el.value.trim().replace(/,/g,'.');if(/^(\d+(\.\d+)?\s*)+$/.test(v)&&v.split(/\s+/).every(x=>Number(x)>0&&Number(x)<=8)){S.pattern=v;update();}else{say('Motif : nombres positifs séparés par des espaces (ex. 1 1 2).');}return;}
    if(id==='lx-hz'){const v=Number(el.value);if(v>=400&&v<=480){S.tuning=v;update();}else say('Diapason entre 400 et 480 Hz.');return;}
    if(id==='lx-art'){S.articulation=Number(el.value);update();return;}
    if(id==='lx-profile'){S.profile=el.value;persist();if(player.playing){const k=player.key,r=player.result;player.pause();await start(k,r,false);}render();return;}
    if(id==='lx-plan'){S.plan=el.value;update({full:false});renderSide();return;}
    if(id==='lx-limit'){S.limit=Number(el.value);persist();renderSide();return;}
    if(id==='lx-pair'){pairKind=el.value;pair=null;renderPanel();return;}
    if(id==='lx-pairblind'){pairBlind=el.checked;pair=null;renderPanel();return;}
    if(id==='lx-dursort'){S.durSort=el.value;persist();renderPanel();return;}
    if(id==='lx-follow'){S.followNotes=el.checked;persist();return;}
    if(id==='lx-3dfrag'){S.frag3d=el.checked;persist();if(struct.viewer){struct.viewer.onlyFrag=S.frag3d;struct.viewer.draw();}return;}
    if(id==='lx-3dcolor'){S.color3d=el.value;persist();renderPanel();return;}
    if(id==='lx-rv'){S.rhythmVoice=el.value;persist();renderPanel();return;}
    if(id==='lx-hpick'&&el.value!==''){runHomology(homology.list[Number(el.value)]);return;}
    if(el.dataset.w){const w={...(weights()||{})},k=el.dataset.w,v=Math.min(4,Math.max(.25,Number(el.value)||1));w[k]=v;S.custom=checkedWeights(w);S.durMode='perso';update({full:false});renderSide();return;}
  }catch(e){say(e.message);}
});
document.addEventListener('input',ev=>{
  const el=ev.target;
  if(el.type==='range')el.style.setProperty('--p',((Number(el.value)-Number(el.min||0))/(Number(el.max||100)-Number(el.min||0))*100)+'%');
  if(el.id==='lx-tempo'||el.id==='lx-bpm'||el.id==='lx-qtempo'){const t=Math.round(Number(el.value));if(t>=30&&t<=300){S.tempo=t;syncTempo(el.id);update({full:false});}return;}
  if(el.id==='lx-vol'){S.volume=Number(el.value);persist();if(player.master)player.master.gain.value=S.volume;return;}
  if(el.id==='lx-chat-in'){el.style.height='auto';el.style.height=Math.min(el.scrollHeight,140)+'px';}
  if(el.id==='lx-tbefore'){const o=$('lx-tbo');if(o)o.textContent=el.value;}
  if(el.id==='lx-tafter'){const o=$('lx-tao');if(o)o.textContent=el.value;}
  if(el.dataset.note){const e=journal.find(x=>x.id===el.dataset.note);if(e){e.note=el.value.slice(0,300);store.set(JOURNAL_KEY,journal);}}
});
document.addEventListener('submit',async ev=>{
  const f=ev.target.closest('[data-form]');if(!f)return;ev.preventDefault();
  if(f.dataset.form==='search')await runSearch($('lx-q').value);
  if(f.dataset.form==='search2')await runSearch($('lx-q2').value);
  if(f.dataset.form==='cmd')await runCommand($('lx-cmd').value);
  if(f.dataset.form==='chat'){const v=$('lx-chat-in').value;$('lx-chat-in').value='';await runCommand(v);}
  if(f.dataset.form==='h-acc'){const acc=$('lx-hacc').value.trim().toUpperCase();if(!acc)return;homology.busy=true;renderPanel();try{runHomology(localRecord(acc)||uniprotRecord(await uniprotEntry(acc)));}catch(e){homology.error=e.message;renderPanel();}homology.busy=false;}
});
document.addEventListener('keydown',ev=>{
  if(ev.target?.id==='lx-chat-in'&&ev.key==='Enter'&&!ev.shiftKey&&!ev.isComposing){ev.preventDefault();ev.target.closest('form').requestSubmit();return;}
  if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='z'&&!ev.target.closest?.('input,textarea')){ev.preventDefault();ev.shiftKey?redo():undo();return;}
  if(ev.metaKey||ev.ctrlKey||ev.altKey||ev.target.closest?.('input,textarea,select'))return;
  if(tap.on&&(ev.code==='Space'||ev.key==='Enter')){ev.preventDefault();tapHit();return;}if(tap.on&&ev.key==='Escape'){tap={on:false,times:[]};renderPanel();return;}
  if(ev.key==='a'||ev.key==='A'){ev.preventDefault();play('A');}else if(ev.key==='b'||ev.key==='B'){ev.preventDefault();play('B');}
  else if(ev.code==='Space'&&player.key&&!ev.target.closest?.('button')){ev.preventDefault();if(player.playing)player.pause();else play(['A','B','AB'].includes(player.key)?player.key:'A');}
  else if(ev.key==='Escape')player.stop();
});

let resizing=null;document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('[data-resize]'))return;e.preventDefault();resizing={x:e.clientX,w:S.sideW||300};document.body.classList.add('lx-resizing');});
document.addEventListener('pointermove',e=>{if(!resizing)return;S.sideW=Math.min(460,Math.max(240,resizing.w+e.clientX-resizing.x));document.querySelector('.lx-grid')?.style.setProperty('--side-w',S.sideW+'px');});
document.addEventListener('pointerup',()=>{if(!resizing)return;resizing=null;document.body.classList.remove('lx-resizing');persist();struct.viewer?.draw();});
let swipe=null;document.addEventListener('touchstart',e=>{const p=e.target.closest?.('#lx-panel');if(!p||e.target.closest('canvas,input,select,textarea,.lx-tw,.lx-aln'))return;swipe={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
document.addEventListener('touchend',e=>{if(!swipe)return;const dx=e.changedTouches[0].clientX-swipe.x,dy=e.changedTouches[0].clientY-swipe.y;swipe=null;if(Math.abs(dx)<70||Math.abs(dy)>Math.abs(dx)*.6)return;const i=TABS.findIndex(([k])=>k===S.tab),j=dx<0?i+1:i-1;if(TABS[j])switchTab(TABS[j][0]);},{passive:true});
document.addEventListener('toggle',ev=>{const d=ev.target;if(d.dataset?.sec){S.open[d.dataset.sec]=d.open;persist();}},true);

/* ---------- démarrage ---------- */
compute();lastSnap=snap();render();
if(pending)loadAccession(pending);
