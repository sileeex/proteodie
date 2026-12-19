/* Moteur de rythme du Protéodie Lab 4.4 (Christophe), porté en module : analyse des répétitions, propositions de phrasés,
   contrôle du tableau du brevet et plan d'écoute. Les pondérations et règles de durée sont des choix de ce logiciel,
   pas le procédé complet du brevet. Aucune inférence biologique. */
const LAB_SCALE=[57,60,64,65,67,69,70,71,72,74];
const LAB_REFERENCE={
 sequence:'GDVEKGKKIFIMKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGYSYTAANKNKGIIWGEDTLMEYLENPKKYIPGTKMIFVGIKKKEERADLIAYLKKATNE',
 note_counts:[19,15,15,20,19,15,17,21,14,17,18,13],
 contour_counts:[1,7,4,6,5,10,8,13,5,4,4,4],
 pattern:[1,1,1,1,1,1,2,4],
 source:'https://patents.google.com/patent/EP0648275B1/fr',
 locator:'Tableau p. 6 et figure 1 p. 14, fascicule B1 (17 pages).',
 scope:'Séquence de 104 positions transcrite depuis la figure, sans méthionine initiale. Le motif du texte est pédagogique ; pas une transcription intégrale de toutes les nuances de la partition.'
};
const LAB_MAP={G:57,A:60,S:64,P:65,V:65,T:65,C:65,L:67,I:67,N:67,D:67,Q:69,K:69,E:69,M:69,H:70,F:71,U:71,R:72,Y:72,W:74};
function lab_features(ranks){
 const steps=ranks.slice(1).map((v,i)=>v-ranks[i]);
 // THREE successive signed movements require FOUR successive notes.
 const contours=[];
 for(let i=0;i<steps.length-2;i++)contours.push((Math.sign(steps[i])+1)*9+(Math.sign(steps[i+1])+1)*3+Math.sign(steps[i+2])+1);
 return {ranks,steps,contours};
}
function lab_rows(ranks,maxLag,minLag=2){
 const f=lab_features(ranks),out=[];
 for(let lag=minLag;lag<=maxLag;lag++){
  const n=ranks.length-lag,cn=f.contours.length-lag,sn=f.steps.length-lag;
  if(n<1||cn<1||sn<1)continue;
  let count=0,distance=0,contourCount=0,stepDistance=0;
  for(let i=0;i<n;i++){count+=+(ranks[i]===ranks[i+lag]);distance+=Math.abs(ranks[i]-ranks[i+lag]);}
  for(let i=0;i<cn;i++)contourCount+=+(f.contours[i]===f.contours[i+lag]);
  for(let i=0;i<sn;i++)stepDistance+=Math.abs(f.steps[i]-f.steps[i+lag]);
  const identity=count/n,contour=contourCount/cn,d=distance/n,sd=stepDistance/sn;
  out.push({lag,note_pairs:n,contour_pairs:cn,note_match_count:count,contour_match_count:contourCount,note_match_fraction:identity,contour_match_fraction:contour,mean_rank_distance:d,mean_signed_step_difference:sd,score:(identity+contour+1-d/9+1-sd/18)/4});
 }
 return out;
}
function lab_markers(sequence,mode,featuresList=[],start=1){
 const out=[];
 for(let i=0;i<sequence.length;i++){
  if(mode==='A'&&sequence.slice(i,i+2)==='GG')out.push({start:i+1,end:i+2,kind:'GG',weight:1});
  if(mode==='A'&&sequence[i]==='F'){
   const d=sequence.slice(i+1,i+5).indexOf('S');
   if(d>=0)out.push({start:i+1,end:i+d+2,kind:'F puis S (fenêtre 4)',weight:1});
  }
  if(mode==='B'&&/[RY]/.test(sequence[i])&&(i===0||!/[RY]/.test(sequence[i-1]))){
   let j=i+1;while(j<sequence.length&&/[RY]/.test(sequence[j]))j++;
   if(j-i>=3)out.push({start:i+1,end:j,kind:'Suite de ≥ 3 R/Y',weight:1});
  }
 }
 for(const f of featuresList){
  if(!/signal/i.test(f.type||''))continue;
  const e=Number(f.end)-start+1;
  if(Number.isInteger(e)&&e>0&&e<=sequence.length)out.push({start:e,end:e,kind:'Fin du signal annoté',weight:1.5});
 }
 return out;
}
function lab_analyze(p,opts={}){
 if(!p||!Array.isArray(p.notes)||p.notes.length<16)throw Error('Au moins 16 notes pour cette analyse. Une séquence plus courte reste écoutable.');
 if(p.notes.length>2000)throw Error('Analyse limitée à 2 000 notes complètes : choisissez un fragment. Aucune fin de séquence ne sera ignorée en silence.');
 if(!['A','B'].includes(p.settings?.mode))throw Error('Table musicale inconnue.');
 const scale=p.settings.mode==='A'?LAB_SCALE:LAB_SCALE.map(x=>134-x).sort((a,b)=>a-b);
 const ranks=p.notes.map(n=>scale.indexOf(n.midi));if(ranks.some(x=>x<0))throw Error('Note extérieure à la table.');
 const bound=Number(opts.maxLag||16);if(![16,48].includes(bound))throw Error('Exploration attendue : 16 ou 48.');
 const maxLag=Math.min(bound,Math.floor(ranks.length/4)),raw=lab_rows(ranks,maxLag),seed0=20261004;
 let seed=seed0;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
 const nullMax=[];
 for(let s=0;s<128;s++){
  const r=ranks.slice();for(let i=r.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[r[i],r[j]]=[r[j],r[i]];}
  nullMax.push(Math.max(...lab_rows(r,maxLag).map(x=>x.score)));
 }
 const ranked=raw.map(x=>({...x,empirical_max_p:(1+nullMax.filter(v=>v>=x.score-1e-12).length)/129})).sort((a,b)=>b.score-a.score||a.lag-b.lag);
 return {schema:'proteodie-rhythm-analysis-2',method_version:'2.0.0',sequence:p.sequence,mode:p.settings.mode,n_used:ranks.length,max_lag:maxLag,seed:seed0,shuffle_count:128,scale_midi:scale,
  scoring:'Moyenne à poids égaux de 4 indices : égalité des notes, triplets de signes (4 notes), 1 − distance moyenne en rangs / 9, 1 − différence moyenne des intervalles signés / 18. Choix du logiciel.',
  null_model:'128 permutations uniformes de l’ordre ; composition conservée. Comparaison au maximum sur tous les décalages examinés ; ni modèle évolutif ni preuve biologique. Le test porte sur les répétitions, pas sur la justesse des durées proposées.',
  source:LAB_REFERENCE.source,source_locator:'II.2–4 ; paramètres et pondérations propres au logiciel',
  cadence_rule:'GG en A ; F suivi de S dans les 4 résidus suivants (fenêtre choisie ici) ; séries ≥ 3 R/Y en B ; fin de signal seulement si annotée. Ces marqueurs sont des indices, pas des prescriptions.',
  cadence_candidates:lab_markers(p.sequence,p.settings.mode,p.source_record?.features||[],p.provenance?.selected_start||1),raw,top:ranked.slice(0,5),null_max_scores:nullMax,
  status:ranked[0].empirical_max_p<=.05?'repetition_under_shuffle_model':'no_clear_repetition_under_shuffle_model',
  biological_confidence:null,clinical_recommendation:null};
}
function lab_phraseEnds(n,period,cadences){
 const score=Array(n).fill(0);cadences.forEach(x=>{if(x.end>=1&&x.end<=n)score[x.end-1]+=x.weight;});
 const lo=Math.max(2,period-2),hi=period+2,dp=Array(n+1).fill(-Infinity),prev=Array(n+1).fill(-1);dp[0]=0;
 for(let j=1;j<=n;j++){
  for(let len=1;len<=hi&&len<=j;len++){
   if(len<lo&&j!==n)continue;
   const i=j-len;if(!Number.isFinite(dp[i]))continue;
   const value=dp[i]+(j<n?score[j-1]:0)-.6*(len-period)**2/period-.4;
   if(value>dp[j]+1e-12){dp[j]=value;prev[j]=i;}
  }
 }
 if(prev[n]<0)throw Error('Découpage impossible.');
 const ends=[];for(let j=n;j>0;j=prev[j])ends.unshift(j);
 return {ends,cadence_weights:score};
}
function lab_proposals(p,a,normalize=true){
 if(!p||p.sequence!==a.sequence||p.settings.mode!==a.mode)throw Error('Analyse périmée : recalculez pour cette séquence et cette table.');
 const n=p.notes.length,base=p.total_seconds/n;
 const candidates=[{id:'regular',name:'Témoin régulier',kind:'regular_control',durations:Array(n).fill(base),total_seconds:p.total_seconds,period:null,explanation:'Toutes les notes ont la même durée ; cadence moyenne identique au projet au moment du calcul.'}];
 for(const row of a.top.slice(0,3)){
  const partition=lab_phraseEnds(n,row.lag,a.cadence_candidates),weights=Array(n).fill(1);let from=0;
  for(const end of partition.ends){weights[end-1]=2;if(end-from>=3&&partition.cadence_weights[end-1]>0)weights[end-2]=1.5;from=end;}
  const rawTotal=weights.reduce((s,w)=>s+w,0)*base,factor=normalize?p.total_seconds/rawTotal:1;
  const durations=weights.map(w=>w*base*factor),total=durations.reduce((s,v)=>s+v,0);
  if(durations.some(v=>v<.02||v>64)||total>600)continue;
  candidates.push({id:'period-'+row.lag,name:'Essai · période '+row.lag,kind:'experimental_proposal',period:row.lag,empirical_max_p:row.empirical_max_p,
   phrase_ends:partition.ends,weights,durations,total_seconds:total,normalization:normalize?'same_total_duration_as_baseline':'same_unaccented_base_duration',
   explanation:'Découpage autour de '+row.lag+' résidus (±2), favorisant les ponctuations candidates. Dernière note ×2 ; avant-dernière ×1,5 si ponctuation repérée. Paramètres inventés pour cet essai musical, pas prescrits par Sternheimer.',
   method:'Dynamic programming; endpoint cadence weight − 0.6 × (length − period)^2 / period − 0.4 per phrase.',source:LAB_REFERENCE.source,clinical_effect:'not_established'});
 }
 return {schema:'proteodie-rhythm-proposals-1',sequence:p.sequence,mode:p.settings.mode,baseline_total_seconds:p.total_seconds,normalize_total:normalize,candidates};
}
function lab_benchmark(){
 const ranks=[...LAB_REFERENCE.sequence].map(x=>LAB_SCALE.indexOf(LAB_MAP[x])),r=lab_rows(ranks,12,1);
 const comparisons=r.map((x,i)=>({lag:x.lag,expected_notes:LAB_REFERENCE.note_counts[i],actual_notes:x.note_match_count,expected_contours:LAB_REFERENCE.contour_counts[i],actual_contours:x.contour_match_count,pass:x.note_match_count===LAB_REFERENCE.note_counts[i]&&x.contour_match_count===LAB_REFERENCE.contour_counts[i]}));
 return {schema:'proteodie-patent-benchmark-1',pass:comparisons.every(x=>x.pass),compared_counts:24,sequence:LAB_REFERENCE.sequence,positions:104,comparisons,source:LAB_REFERENCE.source,locator:LAB_REFERENCE.locator,scope:'Validation des comptes de répétitions uniquement : ni validation des durées proposées, ni effet biologique.'};
}
function lab_plan(native,value='x:1'){
 if(!Number.isFinite(native)||native<=0||native>600.000001)throw Error('Durée native invalide.');
 if(!/^(x:[1-5]|t:(60|120|180|240))$/.test(String(value)))throw Error('Plan de lecture invalide.');
 const [type,v]=String(value).split(':'),number=Number(v),total=type==='x'?native*number:number;
 const full=type==='x'?number:Math.floor((total+1e-9)/native),partial=type==='x'?0:Math.max(0,total-full*native);
 return {kind:type==='x'?'cycles':'time',value:String(value),count:type==='x'?number:null,target_seconds:total,native_seconds:native,complete_cycles:full,partial_seconds:partial<1e-8?0:partial,clinical_dose:false};
}

export const LabRhythm=Object.freeze({features:lab_features,rows:lab_rows,analyze:lab_analyze,proposals:lab_proposals,markers:lab_markers,benchmark:lab_benchmark,plan:lab_plan,REFERENCE:LAB_REFERENCE,VERSION:'2.0.0'});
