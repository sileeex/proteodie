/* Graphiques du Labo (SVG) et vue 3D de la structure prédite par AlphaFold (canvas 2D, sans bibliothèque). */
import {TABLE_A,TABLE_B,AA_NAMES,AVERAGE_COMPOSITION,RESIDUE_EQUIVALENTS,RESIDUE_MASS,noteName} from './engine.mjs';

const vesc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const canon=c=>RESIDUE_EQUIVALENTS[c]||c;
/** Hydropathie de Kyte et Doolittle (1982). */
export const KYTE_DOOLITTLE=Object.freeze({I:4.5,V:4.2,L:3.8,F:2.8,C:2.5,M:1.9,A:1.8,G:-0.4,T:-0.7,S:-0.8,W:-0.9,Y:-1.3,P:-1.6,H:-3.2,E:-3.5,Q:-3.5,D:-3.5,N:-3.5,K:-3.9,R:-4.5});
/** Couleur d'une note de la table A (grave = chaud, aigu = froid), pour relier visuellement structure et mélodie. */
export function pitchColor(midi){const t=Math.max(0,Math.min(1,(midi-57)/(74-57)));const h=28+t*220;return `hsl(${h.toFixed(0)} 70% ${(48-t*6).toFixed(0)}%)`;}
function smooth(values,win){const h=Math.floor(win/2),out=[];for(let i=0;i<values.length;i++){let s=0,n=0;for(let k=i-h;k<=i+h;k++)if(values[k]!=null){s+=values[k];n++;}out.push(n?s/n:null);}return out;}

/**
 * Pistes alignées sur la séquence (HTML + SVG) : libellés en vrai texte (jamais déformés), tracés étirés en largeur.
 * Mélodie A, hydropathie (fenêtre 9), confiance AlphaFold, rareté des codons, durée relative. Le fragment est éclairé.
 * Un repère vertical (id lx-pl) suit la lecture ; graduations en pourcentage de la longueur.
 */
export function profileTracks({sequence,start,end,codonW=null,factors=null,plddt=null}){
  const n=sequence.length,W=1000,H=54,tracks=[];
  const pitch=[...sequence].map(c=>TABLE_A[canon(c)]??null);
  tracks.push({name:'Mélodie · voix A',unit:'La3 → Ré5',values:pitch,min:56,max:75,type:'step',color:'#c2410c',fill:true});
  tracks.push({name:'Hydropathie',unit:'Kyte-Doolittle, fenêtre 9 · hydrophobe en haut',values:smooth([...sequence].map(c=>KYTE_DOOLITTLE[canon(c)]??null),9),min:-4.5,max:4.5,type:'line',zero:0,color:'#0f766e',fill:true});
  if(plddt)tracks.push({name:'Confiance de la structure',unit:'AlphaFold pLDDT · 70 = fiable',values:plddt,min:0,max:100,type:'line',ref:70,color:'#1d4ed8',fill:true});
  if(codonW)tracks.push({name:'Rareté des codons',unit:'1 − w, fenêtre 5 · rare en haut',values:smooth(codonW.map(w=>w==null?null:1-w),5),min:0,max:1,type:'line',color:'#7c3aed',fill:true});
  if(factors)tracks.push({name:'Durée relative des notes',unit:'× la durée de base',values:factors,min:Math.min(...factors.filter(v=>v!=null),1),max:Math.max(...factors.filter(v=>v!=null),1.01),type:'step',ref:1,color:'#111827'});
  const x=i=>(i/n*W),pctx=p=>((p-1)/n*100).toFixed(3);
  const row=t=>{const sy=v=>H-3-(v-t.min)/(t.max-t.min||1)*(H-6);let d='';
    t.values.forEach((v,i)=>{if(v==null){d+=' ';return;}const y=sy(v).toFixed(1);if(t.type==='step')d+=(d.trim()?' L':'M')+x(i).toFixed(1)+','+y+' L'+x(i+1).toFixed(1)+','+y;else d+=(d.trim()?' L':'M')+x(i+.5).toFixed(1)+','+y;});d=d.trim();
    const base=(t.zero??t.min),by=sy(base).toFixed(1),area=t.fill&&d?`<path d="${d} L${W},${by} L0,${by} Z" fill="${t.color}" fill-opacity=".1"/>`:'';
    const ref=t.ref!=null?`<line x1="0" x2="${W}" y1="${sy(t.ref).toFixed(1)}" y2="${sy(t.ref).toFixed(1)}" stroke="#9ca3af" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>`:'',zero=t.zero!=null?`<line x1="0" x2="${W}" y1="${by}" y2="${by}" stroke="#d1d5db" vector-effect="non-scaling-stroke"/>`:'';
    return `<div class="lx-trk"><div class="lx-trk-h"><b style="color:${t.color}">${vesc(t.name)}</b><span>${vesc(t.unit)}</span></div><div class="lx-trk-p"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${zero}${ref}${area}<path d="${d}" fill="none" stroke="${t.color}" stroke-width="1.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div></div>`;};
  const step=n>800?200:n>300?50:n>120?20:10,ticks=[];for(let i=step;i<n;i+=step)ticks.push(`<span style="left:${pctx(i+.5)}%">${i}</span>`);
  const shade=(start>1?`<i class="lx-trk-out" style="left:0;width:${pctx(start)}%"></i>`:'')+(end<n?`<i class="lx-trk-out" style="left:${pctx(end+1)}%;right:0"></i>`:'');
  return `<div class="lx-tracks2" role="img" aria-label="Profils le long de la séquence">${tracks.map(row).join('')}<div class="lx-trk-axis">${ticks.join('')}</div><div class="lx-trk-over">${shade}<i id="lx-pl" class="lx-trk-pl"></i></div></div>`;
}
/** Composition du fragment comparée à la composition moyenne des protéines (UniProtKB/Swiss-Prot). */
export function compositionChart(fragment){
  const count={};for(const c of fragment){const k=canon(c);count[k]=(count[k]||0)+1;}const n=fragment.length||1,total=Object.values(AVERAGE_COMPOSITION).reduce((a,b)=>a+b,0);
  const keys=Object.keys(AVERAGE_COMPOSITION).sort((a,b)=>TABLE_A[a]-TABLE_A[b]||a.localeCompare(b)),max=Math.max(...keys.map(k=>Math.max((count[k]||0)/n*100,AVERAGE_COMPOSITION[k]/total*100)));
  const W=420,H=150,bw=W/keys.length;
  return `<svg class="lx-chart" viewBox="0 0 ${W} ${H+28}" role="img" aria-label="Composition en acides aminés">${keys.map((k,i)=>{const p=(count[k]||0)/n*100,e=AVERAGE_COMPOSITION[k]/total*100,h=p/max*H,he=e/max*H,x=i*bw;return `<g><title>${vesc(AA_NAMES[k])} : ${p.toFixed(1)} % (moyenne ${e.toFixed(1)} %)</title><rect x="${(x+2).toFixed(1)}" y="${(H-h).toFixed(1)}" width="${(bw-4).toFixed(1)}" height="${h.toFixed(1)}" fill="${pitchColor(TABLE_A[k])}" rx="1.5"/><line x1="${(x+1).toFixed(1)}" x2="${(x+bw-1).toFixed(1)}" y1="${(H-he).toFixed(1)}" y2="${(H-he).toFixed(1)}" stroke="#111827" stroke-width="1.6"/><text x="${(x+bw/2).toFixed(1)}" y="${H+12}" text-anchor="middle" class="lx-ax">${k}</text></g>`;}).join('')}<text x="0" y="${H+26}" class="lx-tu">Barres : ce fragment · trait noir : moyenne des protéines · couleur : hauteur de la note</text></svg>`;
}
/** Répartition des notes dans les deux tables (le miroir B inverse le registre). */
export function pitchHistogram(a,b){
  const cnt=r=>{const m={};for(const n of r.notes)m[n.midi]=(m[n.midi]||0)+1;return m;};const ca=cnt(a),cb=cnt(b),all=[...new Set([...Object.keys(ca),...Object.keys(cb)].map(Number))].sort((x,y)=>x-y);
  const W=460,H=150,lab=34,bw=Math.min(40,(W-10)/Math.max(all.length,1)),x0=(W-bw*all.length)/2,max=Math.max(1,...Object.values(ca),...Object.values(cb)),na=a.notes.length||1,nb=b.notes.length||1;let s='';
  all.forEach((m,i)=>{const x=x0+i*bw,ha=(ca[m]||0)/max*(H/2-14),hb=(cb[m]||0)/max*(H/2-14);
    if(ca[m])s+=`<rect x="${(x+3).toFixed(1)}" y="${(H/2-ha).toFixed(1)}" width="${(bw-6).toFixed(1)}" height="${ha.toFixed(1)}" rx="2" fill="#c2410c"><title>A · ${noteName(m)} : ${ca[m]} (${(ca[m]/na*100).toFixed(1)} %)</title></rect>`;
    if(cb[m])s+=`<rect x="${(x+3).toFixed(1)}" y="${H/2+1}" width="${(bw-6).toFixed(1)}" height="${hb.toFixed(1)}" rx="2" fill="#4f46e5"><title>B · ${noteName(m)} : ${cb[m]} (${(cb[m]/nb*100).toFixed(1)} %)</title></rect>`;
    s+=`<text x="${(x+bw/2).toFixed(1)}" y="${H+14}" text-anchor="end" transform="rotate(-50 ${(x+bw/2).toFixed(1)} ${H+14})" class="lx-ax">${noteName(m)}</text>`;});
  return `<svg class="lx-chart" viewBox="0 0 ${W} ${H+lab}" role="img" aria-label="Histogramme des notes A et B">${s}<line x1="0" x2="${W}" y1="${H/2+.5}" y2="${H/2+.5}" stroke="#d1d5db"/><text x="0" y="12" class="lx-tu">▲ A · stimulation</text><text x="0" y="${H-4}" class="lx-tu">▼ B · inhibition</text><text x="${W}" y="12" text-anchor="end" class="lx-tu">grave → aigu</text></svg>`;
}
/** Intervalles mélodiques successifs (en demi-tons) : la « forme » de la mélodie. */
export function intervalHistogram(r){
  const m={};for(let i=1;i<r.notes.length;i++){const d=r.notes[i].midi-r.notes[i-1].midi;m[d]=(m[d]||0)+1;}const lo=-17,hi=17,W=420,H=100,bw=W/(hi-lo+1),max=Math.max(1,...Object.values(m)),tot=Math.max(1,r.notes.length-1);
  let s='';for(let d=lo;d<=hi;d++){const v=m[d]||0;if(!v)continue;const h=v/max*H,x=(d-lo)*bw;s+=`<rect x="${(x+1).toFixed(1)}" y="${(H-h).toFixed(1)}" width="${(bw-2).toFixed(1)}" height="${h.toFixed(1)}" fill="${d===0?'#6b7280':d>0?'#0f766e':'#b45309'}"><title>${d>0?'+':''}${d} demi-tons : ${v} (${(v/tot*100).toFixed(1)} %)</title></rect>`;}
  const rep=((m[0]||0)/tot*100).toFixed(0),up=Object.entries(m).filter(([d])=>d>0).reduce((s,[,v])=>s+v,0)/tot*100;
  return `<svg class="lx-chart" viewBox="0 0 ${W} ${H+26}" role="img" aria-label="Intervalles mélodiques">${s}<text x="${((0-lo+.5)*bw).toFixed(1)}" y="${H+12}" text-anchor="middle" class="lx-ax">0</text><text x="0" y="${H+12}" class="lx-ax">−17</text><text x="${W}" y="${H+12}" text-anchor="end" class="lx-ax">+17</text><text x="0" y="${H+24}" class="lx-tu">Répétitions ${rep} % · montées ${up.toFixed(0)} % · descentes ${(100-up-Number(rep)).toFixed(0)} %</text></svg>`;
}
/** Part du temps de lecture par acide aminé (montre l'effet des réglages de durée). */
export function timeShare(r){
  const s={};let t=0;for(const n of r.notes){const rs=n.residues||n.aa;for(const c of rs){const k=canon(c);s[k]=(s[k]||0)+n.duration/rs.length;}t+=n.duration;}
  const rows=Object.entries(s).sort((a,b)=>b[1]-a[1]).slice(0,10),max=rows[0]?.[1]||1,W=460,rh=19,x0=96,bw=W-x0-52;
  return `<svg class="lx-chart" viewBox="0 0 ${W} ${rows.length*rh+4}" role="img" aria-label="Part du temps par acide aminé">${rows.map(([k,v],i)=>`<text x="0" y="${i*rh+13}" class="lx-ax">${k}</text><text x="14" y="${i*rh+13}" class="lx-tu">${vesc(AA_NAMES[k])}</text><rect x="${x0}" y="${i*rh+3}" width="${bw}" height="${rh-7}" rx="2" fill="#f3f4f6"/><rect x="${x0}" y="${i*rh+3}" width="${(v/max*bw).toFixed(1)}" height="${rh-7}" rx="2" fill="${pitchColor(TABLE_A[k])}"/><text x="${W}" y="${i*rh+13}" text-anchor="end" class="lx-ax">${(v/t*100).toFixed(1)} %</text>`).join('')}</svg>`;
}
/** Matrice de points (dot plot) entre deux séquences : fenêtre de 5, au moins 4 identités. Diagonales = régions conservées. */
export function dotPlot(a,b,{win=5,min=4,size=260}={}){
  const n=a.length,m=b.length,sx=size/n,sy=size/m,pts=[];if(n*m>4e6)return '<p class="lx-muted">Séquences trop longues pour la matrice de points.</p>';
  for(let i=0;i+win<=n;i++)for(let j=0;j+win<=m;j++){let s=0;for(let k=0;k<win;k++)if(a[i+k]===b[j+k])s++;if(s>=min)pts.push(`<rect x="${(i*sx).toFixed(1)}" y="${(j*sy).toFixed(1)}" width="${Math.max(1,sx).toFixed(1)}" height="${Math.max(1,sy).toFixed(1)}"/>`);if(pts.length>40000)break;}
  return `<svg class="lx-dot" viewBox="0 0 ${size} ${size}" role="img" aria-label="Matrice de points"><rect width="${size}" height="${size}" fill="#f9fafb" stroke="#e5e7eb"/><g fill="#111827">${pts.join('')}</g></svg>`;
}


/* ===== Propriétés physico-chimiques ===== */
const PKA={N:8.6,C:3.6,K:10.8,R:12.5,H:6.5,D:3.9,E:4.1,Cy:8.5,Y:10.1};
function chargeAt(c,pH){
  const pos=(pk,n)=>n/(1+10**(pH-pk)),neg=(pk,n)=>-n/(1+10**(pk-pH));
  return pos(PKA.N,1)+pos(PKA.K,c.K||0)+pos(PKA.R,c.R||0)+pos(PKA.H,c.H||0)+neg(PKA.C,1)+neg(PKA.D,c.D||0)+neg(PKA.E,c.E||0)+neg(PKA.Cy,c.C||0)+neg(PKA.Y,c.Y||0);
}
/** Masse, point isoélectrique, charge à pH 7, GRAVY, aromaticité, indice aliphatique, coefficient d'extinction, résidus favorisant le désordre. */
export function physChem(seq){
  const s=[...String(seq)].map(canon).filter(c=>TABLE_A[c]!=null),n=s.length||1,c={};for(const x of s)c[x]=(c[x]||0)+1;
  const mw=s.reduce((m,x)=>m+(RESIDUE_MASS[x]||110),0)+18.015;
  let lo=0,hi=14;for(let i=0;i<60;i++){const mid=(lo+hi)/2;if(chargeAt(c,mid)>0)lo=mid;else hi=mid;}
  const f=k=>(c[k]||0)/n*100;
  return {length:s.length,mw,pI:(lo+hi)/2,charge7:chargeAt(c,7),gravy:s.reduce((g,x)=>g+(KYTE_DOOLITTLE[x]||0),0)/n,
    aromatic:((c.F||0)+(c.W||0)+(c.Y||0))/n,aliphatic:f('A')+2.9*f('V')+3.9*(f('I')+f('L')),
    extinction:(c.W||0)*5500+(c.Y||0)*1490+Math.floor((c.C||0)/2)*125,
    disorder:['A','R','G','Q','S','P','E','K'].reduce((d,k)=>d+(c[k]||0),0)/n,
    positive:((c.K||0)+(c.R||0))/n,negative:((c.D||0)+(c.E||0))/n};
}
/* ===== Composition par familles ===== */
export const AA_CLASSES=[['Aliphatiques','AVLIM','#b45309'],['Aromatiques','FWY','#7c3aed'],['Polaires','STNQC','#0f766e'],['Chargés +','KRH','#1d4ed8'],['Chargés −','DE','#b91c1c'],['Spéciaux','GP','#4b5563']];
/** Composition groupée par famille : barre = fréquence dans le fragment, trait = moyenne des protéines, ×n = enrichissement. */
export function compositionClasses(fragment){
  const count={};let n=0;for(const ch of fragment){const k=canon(ch);if(TABLE_A[k]==null)continue;count[k]=(count[k]||0)+1;n++;}n=n||1;
  const tot=Object.values(AVERAGE_COMPOSITION).reduce((a,b)=>a+b,0),W=460,rh=17,gh=20,max=Math.max(...Object.keys(AVERAGE_COMPOSITION).map(k=>Math.max((count[k]||0)/n*100,AVERAGE_COMPOSITION[k]/tot*100)));
  const x0=118,bw=W-x0-64;let y=4,s='';
  for(const [name,letters,col] of AA_CLASSES){
    const share=[...letters].reduce((a,k)=>a+(count[k]||0),0)/n*100,exp=[...letters].reduce((a,k)=>a+AVERAGE_COMPOSITION[k]/tot*100,0);
    s+=`<text x="0" y="${y+13}" class="lx-tl2" fill="${col}">${vesc(name)}</text><text x="${W}" y="${y+13}" text-anchor="end" class="lx-tu">${share.toFixed(1)} % (moy. ${exp.toFixed(1)} %)</text>`;y+=gh;
    for(const k of letters){const p=(count[k]||0)/n*100,e=AVERAGE_COMPOSITION[k]/tot*100,r=e?p/e:0,cls=r>=1.5?'up':r<=0.67?'down':'';
      s+=`<g><title>${vesc(AA_NAMES[k])} : ${count[k]||0} (${p.toFixed(1)} %), moyenne ${e.toFixed(1)} %</title><text x="10" y="${y+11}" class="lx-ax">${k}</text><text x="24" y="${y+11}" class="lx-tu">${vesc(AA_NAMES[k])}</text><rect x="${x0}" y="${y+2}" width="${bw}" height="${rh-6}" rx="2" fill="#f3f4f6"/><rect x="${x0}" y="${y+2}" width="${(p/max*bw).toFixed(1)}" height="${rh-6}" rx="2" fill="${col}" fill-opacity=".85"/><line x1="${(x0+e/max*bw).toFixed(1)}" x2="${(x0+e/max*bw).toFixed(1)}" y1="${y}" y2="${y+rh-2}" stroke="#111827" stroke-width="1.6"/><text x="${W}" y="${y+11}" text-anchor="end" class="lx-ratio ${cls}">${count[k]?'×'+r.toFixed(1):'—'}</text></g>`;y+=rh;}
    y+=4;
  }
  return `<svg class="lx-chart" viewBox="0 0 ${W} ${y+16}" role="img" aria-label="Composition par familles">${s}<text x="0" y="${y+12}" class="lx-tu">Trait noir : moyenne des protéines (Swiss-Prot) · ×n : enrichissement (vert ≥ ×1,5, rouge ≤ ×0,67)</text></svg>`;
}
/* ===== Mouvements mélodiques ===== */
const INTERVAL_NAMES=['unisson','seconde mineure','seconde majeure','tierce mineure','tierce majeure','quarte','triton','quinte','sixte mineure','sixte majeure','septième mineure','septième majeure','octave'];
export function intervalName(d){const a=Math.abs(d);return a<=12?INTERVAL_NAMES[a]:a+' demi-tons';}
/** Statistiques de la mélodie : répétitions, mouvements conjoints (≤ 2 demi-tons) et disjoints, saut moyen, ambitus, changements de direction, entropie. */
export function melodyStats(r){
  const m=r.notes.map(n=>n.midi),d=[];for(let i=1;i<m.length;i++)d.push(m[i]-m[i-1]);const t=Math.max(1,d.length);
  const rep=d.filter(x=>x===0).length,conj=d.filter(x=>x!==0&&Math.abs(x)<=2).length,dis=d.filter(x=>Math.abs(x)>2).length,up=d.filter(x=>x>0).length;
  let turns=0,prev=0;for(const x of d){const s=Math.sign(x);if(s&&prev&&s!==prev)turns++;if(s)prev=s;}
  const f={};for(const x of d)f[x]=(f[x]||0)+1;const H=-Object.values(f).reduce((h,v)=>h+v/t*Math.log2(v/t),0);
  const big=d.reduce((b,x)=>Math.abs(x)>Math.abs(b)?x:b,0);
  return {repeat:rep/t,conjunct:conj/t,disjunct:dis/t,up:up/t,down:(t-up-rep)/t,meanLeap:d.length?d.reduce((a,x)=>a+Math.abs(x),0)/t:0,largest:big,range:m.length?Math.max(...m)-Math.min(...m):0,turns:turns/t*100,entropy:H};
}
/** Intervalles nommés (montées à droite, descentes à gauche). */
export function intervalChart(r){
  const f={};for(let i=1;i<r.notes.length;i++){const d=r.notes[i].midi-r.notes[i-1].midi;f[d]=(f[d]||0)+1;}const t=Math.max(1,r.notes.length-1);
  const keys=[...new Set(Object.keys(f).map(Number).map(Math.abs))].sort((a,b)=>a-b),W=460,rh=16,mid=W/2,max=Math.max(1,...Object.values(f)),bw=mid-70;let y=18,s='';
  for(const a of keys){const up=a?f[a]||0:f[0]||0,dn=a?f[-a]||0:0;
    s+=`<text x="${mid}" y="${y+11}" text-anchor="middle" class="lx-ax">${a?vesc(intervalName(a)):'unisson'}</text>`;
    if(a===0){s+=`<rect x="${mid-60-(up/max*bw)/2}" y="${y+14}" width="${(up/max*bw).toFixed(1)}" height="0" />`;}
    if(dn)s+=`<rect x="${(mid-62-dn/max*bw).toFixed(1)}" y="${y+2}" width="${(dn/max*bw).toFixed(1)}" height="${rh-5}" rx="2" fill="#b45309"><title>Descente de ${vesc(intervalName(a))} : ${dn} (${(dn/t*100).toFixed(1)} %)</title></rect><text x="${(mid-66-dn/max*bw).toFixed(1)}" y="${y+11}" text-anchor="end" class="lx-tu">${(dn/t*100).toFixed(0)} %</text>`;
    if(up)s+=`<rect x="${mid+62}" y="${y+2}" width="${(up/max*bw).toFixed(1)}" height="${rh-5}" rx="2" fill="${a?'#0f766e':'#6b7280'}"><title>${a?'Montée de '+vesc(intervalName(a)):'Répétition'} : ${up} (${(up/t*100).toFixed(1)} %)</title></rect><text x="${(mid+66+up/max*bw).toFixed(1)}" y="${y+11}" class="lx-tu">${(up/t*100).toFixed(0)} %</text>`;
    y+=rh;}
  return `<svg class="lx-chart" viewBox="0 0 ${W} ${y+6}" role="img" aria-label="Intervalles mélodiques nommés"><text x="${mid-62}" y="10" text-anchor="end" class="lx-tu">← descentes</text><text x="${mid+62}" y="10" class="lx-tu">montées (et répétitions) →</text>${s}</svg>`;
}
/** Matrice des transitions entre notes : case (ligne → colonne) d'autant plus foncée que l'enchaînement est fréquent. */
export function transitionHeatmap(r,color='#c2410c'){
  const pitches=[...new Set(r.notes.map(n=>n.midi))].sort((a,b)=>a-b),idx=Object.fromEntries(pitches.map((p,i)=>[p,i])),k=pitches.length,M=Array.from({length:k},()=>Array(k).fill(0));
  for(let i=1;i<r.notes.length;i++)M[idx[r.notes[i-1].midi]][idx[r.notes[i].midi]]++;
  const max=Math.max(1,...M.flat()),cell=Math.min(30,Math.floor(300/Math.max(k,1))),off=42,W=off+k*cell+4,H=off+k*cell+4;let s='';
  pitches.forEach((p,i)=>{s+=`<text x="${off-4}" y="${off+i*cell+cell/2+4}" text-anchor="end" class="lx-ax">${noteName(p)}</text><text x="${off+i*cell+cell/2}" y="${off-6}" text-anchor="middle" class="lx-ax" transform="rotate(-45 ${off+i*cell+cell/2} ${off-6})">${noteName(p)}</text>`;});
  M.forEach((row,i)=>row.forEach((v,j)=>{const a=v/max;s+=`<rect x="${off+j*cell}" y="${off+i*cell}" width="${cell-1}" height="${cell-1}" rx="2" fill="${v?color:'#f3f4f6'}" fill-opacity="${v?(.12+a*.88).toFixed(2):1}"><title>${noteName(pitches[i])} → ${noteName(pitches[j])} : ${v}</title></rect>${v&&cell>=22?`<text x="${off+j*cell+cell/2}" y="${off+i*cell+cell/2+4}" text-anchor="middle" class="lx-cellv" fill="${a>.55?'#fff':'#374151'}">${v}</text>`:''}`;}));
  return `<svg class="lx-chart lx-heat" viewBox="0 0 ${W} ${H}" role="img" aria-label="Transitions entre notes">${s}</svg>`;
}
export function hydroColor(v){const t=Math.max(-1,Math.min(1,v/4.5));return t>=0?`hsl(28 ${(40+t*50).toFixed(0)}% ${(62-t*16).toFixed(0)}%)`:`hsl(212 ${(40-t*45).toFixed(0)}% ${(62+t*14).toFixed(0)}%)`;}

/* ===== Annotations UniProt ===== */
export const FEATURE_GROUPS=[['Domaines et régions',['Domain','Region','Repeat','Zinc finger','DNA binding','Motif','Coiled coil','Compositional bias'],'#0f766e'],['Maturation',['Signal','Propeptide','Transit peptide','Chain','Peptide'],'#b45309'],['Membrane',['Transmembrane','Intramembrane','Topological domain'],'#7c3aed'],['Structure (expérimentale)',['Helix','Beta strand','Turn'],'#db2777'],['Sites et modifications',['Active site','Binding site','Site','Modified residue','Glycosylation','Lipidation','Disulfide bond','Cross-link'],'#1d4ed8']];
export const FEATURE_FR={Domain:'domaine',Region:'région',Repeat:'répétition','Zinc finger':'doigt de zinc','DNA binding':'liaison ADN',Motif:'motif','Coiled coil':'superhélice','Compositional bias':'biais de composition',Signal:'peptide signal',Propeptide:'propeptide','Transit peptide':'peptide de transit',Chain:'chaîne mature',Peptide:'peptide',Transmembrane:'transmembranaire',Intramembrane:'intramembranaire','Topological domain':'domaine topologique',Helix:'hélice',
  'Beta strand':'brin β',Turn:'coude','Active site':'site actif','Binding site':'site de liaison',Site:'site','Modified residue':'résidu modifié',Glycosylation:'glycosylation',Lipidation:'lipidation','Disulfide bond':'pont disulfure','Cross-link':'liaison croisée'};
/** Annotations UniProt en HTML : une ligne par famille, barres cliquables (data-ft = index), libellés nets. */
export function annotationTrack(features,n,start,end){
  const groups=FEATURE_GROUPS.map(([name,types,color])=>({name,color,list:features.map((f,i)=>({...f,i})).filter(f=>types.includes(f.type))})).filter(g=>g.list.length);
  if(!groups.length)return '<p class="lx-muted">Aucune annotation détaillée dans UniProt pour cette fiche.</p>';
  const L=p=>((p-1)/n*100).toFixed(3),Wd=(a,b)=>((b-a+1)/n*100).toFixed(3);
  const rows=groups.map(g=>{
    const lanes=[];for(const f of g.list.sort((a,b)=>a.start-b.start)){let l=lanes.findIndex(e=>e<f.start-1);if(l<0){l=lanes.length;lanes.push(0);}lanes[l]=f.end;f.lane=Math.min(l,3);}
    const nl=Math.min(4,Math.max(1,lanes.length));
    const items=g.list.map(f=>{const point=f.end-f.start<2,label=(f.description||FEATURE_FR[f.type]||f.type),tip=`${FEATURE_FR[f.type]||f.type} ${f.start}${f.end!==f.start?'–'+f.end:''}${f.description?' : '+f.description:''}${f.end-f.start>=7?' · clic : écouter ce fragment':''}`;
      return point?`<button type="button" class="lx-fp lx-ft" data-ft="${f.i}" style="left:${L(f.start)}%;top:${f.lane*22+4}px;--c:${g.color}" title="${vesc(tip)}" aria-label="${vesc(tip)}"></button>`
        :`<button type="button" class="lx-fb lx-ft" data-ft="${f.i}" style="left:${L(f.start)}%;width:${Wd(f.start,f.end)}%;top:${f.lane*22+3}px;--c:${g.color}" title="${vesc(tip)}"><span>${vesc(label)}</span></button>`;}).join('');
    return `<div class="lx-arow"><div class="lx-arow-h" style="color:${g.color}">${vesc(g.name)}<small>${g.list.length}</small></div><div class="lx-arow-p" style="height:${nl*22+6}px">${items}</div></div>`;}).join('');
  const shade=(start>1?`<i class="lx-trk-out" style="left:0;width:${L(start)}%"></i>`:'')+(end<n?`<i class="lx-trk-out" style="left:${L(end+1)}%;right:0"></i>`:'');
  return `<div class="lx-ann2">${rows}<div class="lx-trk-over">${shade}<i id="lx-pl2" class="lx-trk-pl"></i></div></div>`;
}
/* ===== Motifs mélodiques récurrents ===== */
/** Suites de notes (4 à 10) qui reviennent au moins deux fois sans se chevaucher ; on garde les plus longues, puis les plus fréquentes. */
export function findMotifs(notes,{min=4,max=10,top=8}={}){
  const m=notes.map(n=>n.midi),found=[];const covered=new Set();
  for(let L=Math.min(max,Math.floor(m.length/2));L>=min;L--){
    const map=new Map();for(let i=0;i+L<=m.length;i++){const k=m.slice(i,i+L).join(',');(map.get(k)||map.set(k,[]).get(k)).push(i);}
    for(const [k,pos] of map){const occ=[];for(const p of pos)if(!occ.length||p>=occ.at(-1)+L)occ.push(p);if(occ.length<2)continue;
      const key=occ.map(p=>p+':'+L);if(occ.every(p=>covered.has(p)))continue;
      found.push({notes:k.split(',').map(Number),length:L,positions:occ.map(p=>notes[p].position),idx:occ,count:occ.length});for(const p of occ)for(let j=p;j<p+L;j++)covered.add(j);void key;}
  }
  return found.sort((a,b)=>b.length*b.count-a.length*a.count).slice(0,top);
}

/* ===== Homologie : mélodies alignées ===== */
/** Les deux mélodies (table A) colonne par colonne : trait orange = protéine 1, gris = protéine 2, bande verte = même note, trou = interruption. */
export function alignedMelodies(ra,rb){
  const n=ra.length,W=Math.max(600,n*4),H=120,lo=56,hi=75,y=m=>H-6-(m-lo)/(hi-lo)*(H-12),xa=i=>i*W/n;
  const path=s=>{let d='',pen=false;for(let i=0;i<n;i++){const c=s[i];const m=c==='-'?null:TABLE_A[canon(c)];if(m==null){pen=false;continue;}const yy=y(m).toFixed(1);d+=(pen?' L':' M')+xa(i).toFixed(1)+','+yy+' L'+xa(i+1).toFixed(1)+','+yy;pen=true;}return d.trim();};
  let same='',diffRes=0,sameNote=0;for(let i=0;i<n;i++){const p=ra[i],q=rb[i];if(p==='-'||q==='-')continue;const mp=TABLE_A[canon(p)],mq=TABLE_A[canon(q)];if(mp!=null&&mp===mq){sameNote++;same+=`<rect x="${xa(i).toFixed(1)}" y="0" width="${(W/n+.2).toFixed(1)}" height="${H}" fill="${p===q?'#dcfce7':'#bbf7d0'}"/>`;if(p!==q)diffRes++;}}
  return `<div class="lx-amel"><div class="lx-amel-leg"><span><i style="background:#c2410c"></i>protéine 1</span><span><i style="background:#6b7280"></i>protéine 2</span><span><i style="background:#dcfce7"></i>même note</span><span><i style="background:#bbf7d0"></i>même note, acides aminés différents (${diffRes})</span></div><div class="lx-amel-scroll"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="none" aria-label="Mélodies alignées">${same}<path d="${path(rb)}" fill="none" stroke="#6b7280" stroke-width="1.6"/><path d="${path(ra)}" fill="none" stroke="#c2410c" stroke-width="1.6" stroke-opacity=".9"/></svg></div></div>`;
}
/* ===== Suivi d'écoute ===== */
/** Temps écouté par jour (14 derniers jours), avec la limite quotidienne en pointillé. */
export function listeningChart(entries,limit=300,days=14){
  const day=d=>{const x=new Date(d);return `${x.getFullYear()}-${x.getMonth()+1}-${x.getDate()}`;},today=new Date(),keys=[];
  for(let i=days-1;i>=0;i--){const d=new Date(today);d.setDate(d.getDate()-i);keys.push([day(d),d]);}
  const sum=Object.fromEntries(keys.map(([k])=>[k,0]));for(const e of entries){const k=day(e.at);if(k in sum)sum[k]+=Number(e.played)||0;}
  const W=520,H=120,bw=W/days,max=Math.max(limit||0,...Object.values(sum),60),y=v=>H-18-v/max*(H-30);
  const bars=keys.map(([k,d],i)=>{const v=sum[k],x=i*bw;return `<g><title>${d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'})} : ${Math.floor(v/60)} min ${String(Math.round(v%60)).padStart(2,'0')} s</title><rect x="${(x+3).toFixed(1)}" y="${y(v).toFixed(1)}" width="${(bw-6).toFixed(1)}" height="${(H-18-y(v)).toFixed(1)}" rx="2" fill="${limit&&v>limit?'#b91c1c':'#111827'}" fill-opacity="${v?.85:.08}"/><text x="${(x+bw/2).toFixed(1)}" y="${H-4}" text-anchor="middle" class="lx-ax">${d.getDate()}</text></g>`;}).join('');
  return `<svg class="lx-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Temps d'écoute par jour">${limit?`<line x1="0" x2="${W}" y1="${y(limit).toFixed(1)}" y2="${y(limit).toFixed(1)}" stroke="#b91c1c" stroke-dasharray="4 4"/><text x="${W}" y="${(y(limit)-4).toFixed(1)}" text-anchor="end" class="lx-tu">limite ${Math.round(limit/60)} min</text>`:''}${bars}</svg>`;
}

/* ---------- Structure 3D ---------- */
const PLDDT=[[90,'#0053d6'],[70,'#65cbf3'],[50,'#ffdb13'],[0,'#ff7d45']];
export function plddtColor(v){return (PLDDT.find(([t])=>v>=t)||PLDDT[3])[1];}
/** Lit les atomes Cα d'un fichier PDB (AlphaFold : la colonne B contient le pLDDT). */
export function parseCA(pdb){
  const out=[];for(const line of String(pdb).split('\n')){if(!line.startsWith('ATOM')||line.slice(12,16).trim()!=='CA')continue;out.push({res:Number(line.slice(22,26)),x:Number(line.slice(30,38)),y:Number(line.slice(38,46)),z:Number(line.slice(46,54)),b:Number(line.slice(60,66))});}
  return out;
}
/** Structure secondaire estimée sur les seuls Cα : hélice α si d(i,i+3) ≈ 5–5,6 Å et d(i,i+4) ≈ 5,8–6,6 Å ; brin β si d(i,i+2) ≥ 6,2 Å sur au moins 3 résidus. Approximation, pas un DSSP. */
export function secondaryFromCA(atoms){
  const n=atoms.length,ss=Array(n).fill('C'),d=(i,j)=>j<n&&atoms[j].res-atoms[i].res===j-i?Math.hypot(atoms[i].x-atoms[j].x,atoms[i].y-atoms[j].y,atoms[i].z-atoms[j].z):null;
  for(let i=0;i<n;i++){const d3=d(i,i+3),d4=d(i,i+4);if(d3&&d4&&d3>4.6&&d3<5.8&&d4>5.6&&d4<6.9)for(let k=i;k<=i+3;k++)ss[k]='H';}
  for(let i=0;i<n;i++){if(ss[i]!=='C')continue;let j=i;while(j<n&&ss[j]==='C'&&(d(j,j+2)||0)>=6.2)j++;if(j-i>=3)for(let k=i;k<j+2&&k<n;k++)if(ss[k]==='C')ss[k]='E';i=j;}
  return ss;
}
export const SS_COLORS={H:'#db2777',E:'#f59e0b',C:'#94a3b8'};
export class Structure3D{
  constructor(canvas,{onPick,onHover}={}){Object.assign(this,{canvas,onPick,onHover,atoms:[],rx:-0.4,ry:0.6,zoom:1,mode:'note',sequence:'',start:1,end:0,active:-1,trail:[],spin:true,onlyFrag:false,raf:0});this.bind();}
  bind(){
    const c=this.canvas,pts=new Map();let drag=null,pinch=0;
    const dist=()=>{const [a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
    c.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});c.setPointerCapture(e.pointerId);this.spin=false;if(pts.size===2){pinch=dist();drag=null;}else drag={x:e.clientX,y:e.clientY,moved:false};});
    c.addEventListener('pointermove',e=>{
      if(!pts.has(e.pointerId)){this.hover(e);return;}
      pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pts.size===2&&pinch){const d=dist();this.zoom=Math.max(.5,Math.min(6,this.zoom*d/pinch));pinch=d;this.draw();return;}
      if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>2)drag.moved=true;this.ry+=dx*0.01;this.rx+=dy*0.01;drag.x=e.clientX;drag.y=e.clientY;this.draw();});
    const up=e=>{if(drag&&!drag.moved&&pts.size===1)this.pick(e);pts.delete(e.pointerId);if(pts.size<2)pinch=0;drag=null;};
    c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
    c.addEventListener('pointerleave',()=>{this.hoverRes=null;this.onHover?.(null);if(!this.spin)this.draw();});
    c.addEventListener('wheel',e=>{e.preventDefault();this.zoom=Math.max(.5,Math.min(6,this.zoom*(e.deltaY<0?1.1:0.9)));this.draw();},{passive:false});
  }
  // Cadrage robuste : centre et rayon calculés sur le fragment, rayon au 90e centile (une longue queue désordonnée n'écrase plus la vue).
  fit(){
    const end=this.end||this.atoms.length,sel=this.atoms.filter(a=>a.res>=this.start&&a.res<=end),src=sel.length>3?sel:this.atoms,n=src.length||1;
    const c=src.reduce((s,a)=>({x:s.x+a.x/n,y:s.y+a.y/n,z:s.z+a.z/n}),{x:0,y:0,z:0});this.c=c;
    const d=src.map(a=>Math.hypot(a.x-c.x,a.y-c.y,a.z-c.z)).sort((a,b)=>a-b);this.r=Math.max(4,d[Math.floor(d.length*.9)]||d.at(-1)||10);
  }
  set(atoms,{sequence,start,end}){this.atoms=atoms;this.ss=secondaryFromCA(atoms);this.ssBy=new Map(atoms.map((a,i)=>[a.res,this.ss[i]]));this.sequence=sequence;this.start=start;this.end=end;this.fit();this.loop();}
  reset(){this.rx=-0.4;this.ry=0.6;this.zoom=1;this.spin=true;this.fit();this.draw();}
  setRange(start,end){this.start=start;this.end=end;this.fit();this.draw();}
  setActive(res){if(res!==this.active){if(this.active>0){this.trail.unshift(this.active);this.trail=this.trail.slice(0,10);}if(res<=0)this.trail=[];this.active=res;if(!this.spin)this.draw();}}
  loop(){cancelAnimationFrame(this.raf);const step=()=>{if(!this.canvas.isConnected)return;if(this.spin){this.ry+=0.004;this.draw();}this.raf=requestAnimationFrame(step);};step();}
  project(){
    const {rx,ry}=this,cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),w=this.canvas.clientWidth,h=this.canvas.clientHeight,s=Math.min(w,h)/2/this.r*0.92*this.zoom;
    return this.atoms.map(a=>{let x=a.x-this.c.x,y=a.y-this.c.y,z=a.z-this.c.z;const x1=x*cy+z*sy,z1=-x*sy+z*cy;const y1=y*cx-z1*sx,z2=y*sx+z1*cx;return {sx:w/2+x1*s,sy:h/2-y1*s,z:z2,a};});
  }
  colorOf(a){
    if(this.mode==='plddt')return plddtColor(a.b);if(this.mode==='ss')return SS_COLORS[this.ssBy?.get(a.res)||'C'];if(this.mode==='dom')return this.domMap?.get(a.res)||'#d1d5db';const aa=canon(this.sequence[a.res-1]);
    if(this.mode==='hydro')return KYTE_DOOLITTLE[aa]!=null?hydroColor(KYTE_DOOLITTLE[aa]):'#9ca3af';
    const m=TABLE_A[aa];return m!=null?pitchColor(this.mode==="noteB"?TABLE_B[aa]-3:m):'#9ca3af';
  }
  draw(){
    const c=this.canvas,dpr=window.devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
    if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);}
    const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);if(!this.atoms.length)return;
    const p=this.project(),end=this.end||this.atoms.length,segs=[],R=this.r||1;
    for(let i=1;i<p.length;i++)if(p[i].a.res-p[i-1].a.res===1)segs.push([p[i-1],p[i]]);
    segs.sort((u,v)=>(u[0].z+u[1].z)-(v[0].z+v[1].z));
    g.lineCap='round';
    for(const [u,v] of segs){const inFrag=u.a.res>=this.start&&v.a.res<=end;if(!inFrag&&this.onlyFrag)continue;const depth=Math.max(0,Math.min(1,((u.z+v.z)/2/R+1)/2));
      const lw=(inFrag?4.2:1.6)*(.55+depth*.7)*Math.min(1.6,Math.max(.7,this.zoom**.4));
      if(inFrag){g.globalAlpha=.18*depth;g.strokeStyle='#111827';g.lineWidth=lw+2.4;g.beginPath();g.moveTo(u.sx,u.sy);g.lineTo(v.sx,v.sy);g.stroke();}
      g.globalAlpha=inFrag?.35+.65*depth:.3;g.strokeStyle=inFrag?this.colorOf(v.a):'#cbd0d8';g.lineWidth=lw;g.beginPath();g.moveTo(u.sx,u.sy);g.lineTo(v.sx,v.sy);g.stroke();}
    g.globalAlpha=1;
    const at=r=>p.find(q=>q.a.res===r);
    this.trail.forEach((r,i)=>{const q=at(r);if(!q)return;g.globalAlpha=.55*(1-i/10);g.fillStyle='#111827';g.beginPath();g.arc(q.sx,q.sy,4.5-i*.3,0,Math.PI*2);g.fill();});
    g.globalAlpha=1;const act=at(this.active);
    if(act){g.fillStyle='rgba(17,24,39,.15)';g.beginPath();g.arc(act.sx,act.sy,14,0,Math.PI*2);g.fill();g.fillStyle='#111827';g.beginPath();g.arc(act.sx,act.sy,7,0,Math.PI*2);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(act.sx,act.sy,3,0,Math.PI*2);g.fill();}
    const term=(q,label)=>{if(!q)return;g.font='600 11px -apple-system,Segoe UI,sans-serif';g.fillStyle='#fff';g.strokeStyle='#111827';g.lineWidth=1.5;g.beginPath();g.arc(q.sx,q.sy,9,0,Math.PI*2);g.fill();g.stroke();g.fillStyle='#111827';g.textAlign='center';g.textBaseline='middle';g.fillText(label,q.sx,q.sy+.5);};
    const vis=p.filter(q=>!this.onlyFrag||(q.a.res>=this.start&&q.a.res<=end));term(vis[0],'N');term(vis.at(-1),'C');
    const hv=this.hoverRes?at(this.hoverRes):null;if(hv){g.strokeStyle='#111827';g.lineWidth=2;g.beginPath();g.arc(hv.sx,hv.sy,8,0,Math.PI*2);g.stroke();}
    this.last=p;
  }
  nearest(e){if(!this.last)return null;const b=this.canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,end=this.end||this.atoms.length;let best=null,bd=196;for(const q of this.last){if(this.onlyFrag&&(q.a.res<this.start||q.a.res>end))continue;const d=(q.sx-x)**2+(q.sy-y)**2;if(d<bd){bd=d;best=q;}}return best?{res:best.a.res,b:best.a.b,x,y}:null;}
  hover(e){const n=this.nearest(e);const r=n?.res||null;if(r!==this.hoverRes){this.hoverRes=r;if(!this.spin)this.draw();}this.onHover?.(n);}
  pick(e){const n=this.nearest(e);if(n)this.onPick?.(n.res);}
}
