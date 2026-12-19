/* Logique pure du Labo (testable sans navigateur) : lecture du lien partagé, combinaison des facteurs de durée. */
import {checkedWeights,sequenceText} from './engine.mjs';

const DUR_KEYS=['uniforme','masse','codons','cds','perso'];
const PLAN_RE=/^(x:[1-5]|t:(60|120|180|240|300))$/;
const PROFILE_KEYS=['piano','reference','velours','harpe','brevet'];

/**
 * Lit les paramètres d'un lien du Labo et renvoie seulement les réglages valides (rien n'est appliqué en silence).
 * acc, seq/name, bpm (30–300), v (1, 0,5, 0,25), s/e (fragment), d (mode de durée ou poids « W1.5,G0.8 »),
 * tie/r/m (0 ou 1), b=1 (phrasé du brevet), pat (motif), hz (400–480), p (plan), t (timbre).
 */
export function parseLabQuery(raw){
  const q=new URLSearchParams(String(raw||'').replace(/^[?#]/,'')),out={};
  const n=(k,min,max)=>{const x=Number(q.get(k));return q.has(k)&&q.get(k)!==''&&Number.isFinite(x)&&x>=min&&x<=max?x:null;};
  const acc=(q.get('acc')||'').toUpperCase();if(/^[A-Z0-9]{6,10}$/.test(acc))out.acc=acc;
  if(q.get('seq')){try{out.seq=sequenceText(q.get('seq'));out.name=(q.get('name')||'Séquence partagée').slice(0,80);}catch{}}
  const bpm=n('bpm',30,300);if(bpm)out.tempo=Math.round(bpm);
  const v=n('v',0.125,4);if([2,1,0.5,0.25,0.125].includes(v))out.subdivision=v;
  if(q.get('tb')==='us')out.tableSet='us';const tr=n('tr',-12,12);if(tr!==null&&Number.isInteger(tr))out.transpose=tr;const per=n('per',2,32);if(per!==null&&Number.isInteger(per))out.period=per;
  const s=n('s',1,30000),e=n('e',0,30000);if(s)out.start=Math.round(s);if(e!==null)out.end=Math.round(e);
  const d=q.get('d')||q.get('w');
  if(d&&DUR_KEYS.includes(d))out.durMode=d;
  else if(d){try{const w=checkedWeights(Object.fromEntries(d.split(',').map(x=>[x[0],Number(x.slice(1))])));out.custom=w;out.durMode=w?'perso':'uniforme';}catch{}}
  for(const [k,key] of [['tie','tie'],['r','reverse'],['m','shuffle']])if(q.has(k))out[key]=q.get(k)==='1';
  if(q.get('b')==='1')out.rhythmMode='brevet';
  const pat=(q.get('pat')||'').trim();if(pat&&/^(\d+(\.\d+)?\s*)+$/.test(pat)&&pat.split(/\s+/).every(x=>Number(x)>0&&Number(x)<=8)){out.rhythmMode='pattern';out.pattern=pat;}
  const hz=n('hz',400,480);if(hz)out.tuning=hz;
  if(PLAN_RE.test(q.get('p')||''))out.plan=q.get('p');
  if(PROFILE_KEYS.includes(q.get('t')))out.profile=q.get('t');
  return out;
}
/** Combine deux séries de facteurs par note (codons × rythme appliqué), bornées entre 0,05 et 20. Null si aucune. */
export function combineFactors(n,...series){
  const list=series.filter(Array.isArray);if(!list.length)return null;
  return Array.from({length:n},(_,i)=>Math.min(20,Math.max(0.05,list.reduce((p,s)=>p*(Number.isFinite(s[i])?s[i]:1),1))));
}

/* ===== Commandes en français (sans réseau) ===== */
const PROTEIN_WORDS=[[/\b(epo|[ée]rythropo[iï][ée]tine)\b/i,'P01588'],[/\binsuline\b/i,'P01308'],[/\bcytochrome\b/i,'P99999'],[/\b(m[ée]latonine|mt2|mtnr1b)\b/i,'P49286'],[/\bd[ée]fensine\b/i,'Q5MQL3'],[/\bapida[ée]cine/i,'Q06602'],[/\bspike\b/i,'P0DTC2'],[/\bh[ée]moglobine\b/i,'P69905'],[/\bcollag[èe]ne\b/i,'P02452'],[/\bcb1\b/i,'P21554'],[/\bcb2\b/i,'P34972'],[/\bvitellog[ée]nine\b/i,'Q868N5'],[/\bgel[ée]e royale\b/i,'O18330'],[/\brubisco\b/i,'P10797']];
export const SPECIES=[[/souris/i,'Mus musculus'],[/\brats?\b/i,'Rattus norvegicus'],[/\b(porc|cochon)\b/i,'Sus scrofa'],[/\b(b[œo]e?uf|vache)\b/i,'Bos taurus'],[/\bchiens?\b/i,'Canis lupus familiaris'],[/\bchats?\b/i,'Felis catus'],[/\bpoulet|poule\b/i,'Gallus gallus'],[/macaque|singe/i,'Macaca'],[/\bchevaux|cheval\b/i,'Equus caballus'],[/\bmouton\b/i,'Ovis aries'],[/ch[èe]vre/i,'Capra hircus'],[/lapin/i,'Oryctolagus cuniculus'],[/poisson[- ]z[èe]bre|danio/i,'Danio rerio'],[/\babeille\b/i,'Apis mellifera'],[/\bhumain/i,'Homo sapiens']];
const NOTE_VALUES=[[/triple[- ]croche/i,'triple'],[/double[- ]croche/i,'double'],[/\bcroches?\b/i,'croche'],[/\bnoires?\b(?! ?point)/i,'noire'],[/\bblanches?\b/i,'blanche']];
/** Interprète une demande courte en français et renvoie les mêmes clés que l'assistant IA (vide si rien n'est reconnu). */
export function parseLabCommand(text){
  const s=' '+String(text||'').toLowerCase().normalize('NFC')+' ',a={},neg=w=>new RegExp(`(sans|pas de|enl[eè]ve|retire|d[ée]sactive)\\s+(la |le |les |l')?${w}`,'i').test(s);
  const accession=String(text||'').toUpperCase().match(/\b([OPQ][0-9][A-Z0-9]{3}[0-9]|[A-NR-Z][0-9](?:[A-Z][A-Z0-9]{2}[0-9]){1,2})\b/);
  if(accession)a.protein=accession[1];else for(const [re,acc] of PROTEIN_WORDS)if(re.test(s)){a.protein=acc;break;}
  if(!a.protein){const m=s.match(/(?:charge|cherche|ouvre|prends?|prot[ée]ine)\s+(?:la |le |l'|de la |du )?([a-z0-9][\w-]{2,30})/i);if(m&&!/^(de|du|la|le|les|une|un|avec|en|pour|sur)$/.test(m[1]))a.protein=m[1];}
  const cmp=s.match(/compar\w*\s+(?:avec |à |au |aux )?(?:la |le |les |l'|une |un )?([a-zàâçéèêëîïôûùüÿœ -]{3,30})/i);
  if(cmp){for(const [re,org] of SPECIES)if(re.test(cmp[1])){a.compareSpecies=org;break;}}
  else for(const [re,org] of SPECIES)if(re.test(s)&&org!=='Homo sapiens'&&/(homolog|esp[èe]ce|chez)/.test(s)){a.compareSpecies=org;break;}
  if(/humain/.test(s)&&a.protein)a.organism='Homo sapiens';
  const bpm=s.match(/(\d{2,3})\s*(?:bpm|battements)/);if(bpm){const v=Number(bpm[1]);if(v>=30&&v<=300)a.tempo=v;}
  const nps=s.match(/(\d+(?:[.,]\d+)?)\s*notes?\s*(?:par|\/|à la)\s*s/);if(nps){const v=Number(nps[1].replace(',','.'));if(v>=1&&v<=12)a.notesPerSecond=v;}
  for(const [re,v] of NOTE_VALUES)if(re.test(s)&&!/fusion|lier|deux croches/.test(s)){a.noteValue=v;break;}
  if(/vrais codons|codons r[ée]els|\bcds\b|s[ée]quence codante/.test(s))a.durations='cds';
  else if(/codons? synonymes|nombre de codons|par codons?|selon (?:les )?codons/.test(s))a.durations='codons';
  else if(/\bmasse|lourds?\b|poids mol/.test(s))a.durations='masse';
  else if(/uniforme|toutes? (?:les )?(?:m[êe]mes?|[ée]gales)|dur[ée]es? [ée]gales/.test(s))a.durations='uniforme';
  const frag=s.match(/(?:r[ée]sidus?|fragment|positions?|de)\s+(\d{1,5})\s*(?:-|–|à|a|jusqu'à)\s*(\d{1,5})/);
  if(frag)a.fragment=[Number(frag[1]),Number(frag[2])];
  else if(/cha[iî]ne mature|forme active|sans (?:le )?peptide signal/.test(s))a.fragment='mature';
  else if(/peptide signal/.test(s))a.fragment='signal';
  else if(/prot[ée]ine enti[èe]re|enti[èe]re|compl[èe]te|pr[ée]curseur/.test(s))a.fragment='entiere';
  if(/fusion|fusionn|lier les|notes? identiques/.test(s))a.tie=!neg('fusion');
  if(/phras[ée]|cadences?/.test(s))a.patent=!neg('phras');else if(/rythme r[ée]gulier/.test(s))a.patent=false;
  const pat=s.match(/motif\s+((?:\d+(?:[.,]\d+)?\s*){2,16})/);if(pat)a.pattern=pat[1].trim().replace(/,/g,'.');
  if(/[àa] l'envers|inverse|[àa] rebours/.test(s)&&!/b \(inverse|inhibition/.test(s))a.reverse=!neg('(?:envers|inverse)');
  if(/m[ée]lang|t[ée]moin/.test(s))a.shuffle=!neg('(?:m[ée]lang|t[ée]moin)');
  if(/\bpiano\b/.test(s))a.timbre='piano';else if(/sinus/.test(s))a.timbre='reference';else if(/velours/.test(s))a.timbre='velours';else if(/harpe/.test(s))a.timbre='harpe';else if(/timbre du brevet/.test(s))a.timbre='brevet';
  const times=s.match(/(\d)\s*(?:fois|passages?)/);if(times&&Number(times[1])>=1&&Number(times[1])<=5)a.plan='x:'+times[1];
  const mins=s.match(/(\d)\s*min/);if(mins&&Number(mins[1])>=1&&Number(mins[1])<=5)a.plan='t:'+Number(mins[1])*60;
  if(/am[ée]ricain|\bus\b|2002/.test(s))a.table='us';else if(/fran[çc]ais|\bfr\b|1993/.test(s))a.table='fr';
  const tr=s.match(/transpos\w*\s*(?:de\s*)?([+-]?\s?\d{1,2})/);if(tr){const v=Number(tr[1].replace(/\s/g,''));if(v>=-12&&v<=12)a.transpose=v;}
  if(/octave (?:au-dessus|plus haut)/.test(s))a.transpose=12;if(/octave (?:au-dessous|en dessous|plus bas)/.test(s))a.transpose=-12;
  const hz=s.match(/(4[0-8]\d(?:[.,]\d)?)\s*hz/);if(hz)a.tuning=Number(hz[1].replace(',','.'));
  const tabs=[[/\b3d|structure/,'apercu'],[/onglet notes|tableau des notes/,'notes'],[/onglet dur[ée]es/,'durees'],[/codons? rares|usage des codons|onglet cds/,'cds'],[/homolog|autres? esp[èe]ces/,'homologie'],[/onglet rythme|phras[ée]s propos|propose(?:r)? (?:des )?phras/,'rythme'],[/aveugle|hypoth[èe]se|essai personnel|n-of-1/,'hypotheses'],[/carnet/,'carnet'],[/m[ée]thode|formule/,'methode']];
  for(const [re,k] of tabs)if(re.test(s)){a.tab=k;break;}
  if(a.compareSpecies&&!a.tab)a.tab='homologie';
  const todo=[];if(/rapport/.test(s))todo.push('report');if(/copie(?:r)? le lien|partage|lien de partage/.test(s))todo.push('share');if(/(trouve|cherche|charge|r[ée]cup[èe]re)\w* la cds|s[ée]quence codante/.test(s))todo.push('cds');
  if(/propose\w* (?:des |un )?(?:phras|rythme)/.test(s))todo.push('propose');if(/(lance|commence|fais)\w* (?:un )?(?:essai|test) (?:[àa] l'aveugle|en aveugle)/.test(s))todo.push('blind');if(todo.length)a.do=todo;
  if(/(?:[ée]coute|joue|lance|fais[- ]moi [ée]couter)/.test(s)){a.play=/les deux|a puis b|deux voix/.test(s)?'AB':/inhibition|voix b|\bb\b/.test(s)?'B':'A';}
  return a;
}

/* ===== Essai personnel randomisé en aveugle (N-of-1) ===== */
/** Répartition équilibrée par blocs de 2 : chaque paire de séances contient une vraie protéodie et un témoin, dans un ordre tiré au sort. */
export function makeAllocation(n,rnd=Math.random){const out=[];for(let i=0;i<n;i+=2){const pair=rnd()<.5?['vraie','temoin']:['temoin','vraie'];out.push(...pair);}return out.slice(0,n);}
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:NaN;
const sd=a=>{if(a.length<2)return NaN;const m=mean(a);return Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1));};
/** Test de permutation sur la différence des moyennes (vraie − témoin) des variations après − avant. Bilatéral. */
export function permutationTest(values,labels,{iters=5000,rnd=Math.random}={}){
  const real=values.filter((_,i)=>labels[i]==='vraie'),ctrl=values.filter((_,i)=>labels[i]==='temoin');
  const obs=mean(real)-mean(ctrl);if(!real.length||!ctrl.length)return {real,ctrl,diff:NaN,p:NaN};
  let extreme=0;const lab=[...labels];
  for(let k=0;k<iters;k++){for(let i=lab.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[lab[i],lab[j]]=[lab[j],lab[i]];}
    const r=values.filter((_,i)=>lab[i]==='vraie'),c=values.filter((_,i)=>lab[i]==='temoin');if(Math.abs(mean(r)-mean(c))>=Math.abs(obs)-1e-12)extreme++;}
  return {real,ctrl,meanReal:mean(real),meanCtrl:mean(ctrl),sdReal:sd(real),sdCtrl:sd(ctrl),diff:obs,p:(extreme+1)/(iters+1)};
}
