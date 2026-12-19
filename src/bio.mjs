/* Outils biologiques du Labo : code génétique, vérification d'une séquence codante (CDS), usage des codons,
   durée par codon (hypothèse du « temps d'intégration »), alignement global BLOSUM62 et homologie musicale. */

const BASES='TCAG';
const AA_BY_CODON='FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
/** Code génétique standard (table 1 du NCBI), codons en ADN. */
export const GENETIC_CODE=Object.freeze(Object.fromEntries([...AA_BY_CODON].map((aa,i)=>[BASES[i>>4]+BASES[(i>>2)&3]+BASES[i&3],aa])));
export const SYNONYMS=Object.freeze(Object.entries(GENETIC_CODE).reduce((m,[c,aa])=>{(m[aa]||=[]).push(c);return m;},{}));

/** Usage des codons chez Homo sapiens, pour mille codons (base Kazusa, d'après GenBank). */
export const HUMAN_CODON_USAGE=Object.freeze({
  TTT:17.6,TCT:15.2,TAT:12.2,TGT:10.6,TTC:20.3,TCC:17.7,TAC:15.3,TGC:12.6,TTA:7.7,TCA:12.2,TAA:1.0,TGA:1.6,TTG:12.9,TCG:4.4,TAG:0.8,TGG:13.2,
  CTT:13.2,CCT:17.5,CAT:10.9,CGT:4.5,CTC:19.6,CCC:19.8,CAC:15.1,CGC:10.4,CTA:7.2,CCA:16.9,CAA:12.3,CGA:6.2,CTG:39.6,CCG:6.9,CAG:34.2,CGG:11.4,
  ATT:16.0,ACT:13.1,AAT:17.0,AGT:12.1,ATC:20.8,ACC:18.9,AAC:19.1,AGC:19.5,ATA:7.5,ACA:15.1,AAA:24.4,AGA:12.2,ATG:22.0,ACG:6.1,AAG:31.9,AGG:12.0,
  GTT:11.0,GCT:18.4,GAT:21.8,GGT:10.8,GTC:14.5,GCC:27.7,GAC:25.1,GGC:22.2,GTA:7.1,GCA:15.8,GAA:29.0,GGA:16.5,GTG:28.1,GCG:7.4,GAG:39.6,GGG:16.5});

/** Nettoie une séquence nucléique (FASTA accepté, U → T). */
export function cleanDNA(text){
  const body=String(text||'').split(/\r?\n/).filter(l=>!l.startsWith('>')).join('').replace(/\s/g,'').toUpperCase().replace(/U/g,'T');
  if(!body)throw new Error('Séquence codante vide.');
  if(body.length>100000)throw new Error('Séquence codante trop longue (100 000 bases au maximum).');
  const bad=[...new Set(body.replace(/[ACGT]/g,''))];
  if(bad.length)throw new Error(`Bases non reconnues : ${bad.slice(0,6).join(', ')}. Seules A, C, G, T (ou U) sont acceptées.`);
  return body;
}
/** Traduit une CDS (cadre 1). Renvoie protéine (avec * pour stop) et codons. */
export function translate(dna){
  const s=cleanDNA(dna),codons=[];
  for(let i=0;i+3<=s.length;i+=3)codons.push(s.slice(i,i+3));
  return {protein:codons.map(c=>GENETIC_CODE[c]).join(''),codons,remainder:s.length%3};
}
/**
 * Vérifie qu'une CDS code exactement la protéine (ou le fragment) donnée.
 * Stop final accepté. Renvoie les codons alignés sur chaque résidu, ou la liste précise des écarts.
 */
export function checkCDS(dna,protein){
  const t=translate(dna);let prot=t.protein,codons=t.codons,stop=false;
  if(prot.endsWith('*')){prot=prot.slice(0,-1);codons=codons.slice(0,-1);stop=true;}
  const issues=[];
  if(t.remainder)issues.push(`La longueur (${cleanDNA(dna).length} bases) n’est pas un multiple de 3 : ${t.remainder} base(s) en trop.`);
  const inner=prot.indexOf('*');if(inner>=0)issues.push(`Codon stop interne au codon ${inner+1}.`);
  const target=String(protein||'').toUpperCase();
  let offset=-1;
  if(prot===target)offset=0;else{const i=target.indexOf(prot);if(i>=0&&prot.length>=10)offset=i;}
  const mismatches=[];
  if(offset<0){const n=Math.min(prot.length,target.length);for(let i=0;i<n&&mismatches.length<12;i++)if(prot[i]!==target[i])mismatches.push({position:i+1,expected:target[i],got:prot[i],codon:codons[i]});
    issues.push(prot.length!==target.length?`La traduction compte ${prot.length} acides aminés, la protéine ${target.length}.`:`${mismatches.length} différence(s) entre traduction et protéine.`);}
  return {ok:!issues.length&&offset===0,partial:offset>0?{start:offset+1,end:offset+prot.length}:null,translated:prot,codons,stop,issues,mismatches,usage:codonUsage(codons)};
}
/** Comptage des codons et usage relatif au sein de chaque famille synonyme (RSCU). */
export function codonUsage(codons){
  const count={};for(const c of codons)count[c]=(count[c]||0)+1;
  const rows=Object.entries(SYNONYMS).filter(([aa])=>aa!=='*').map(([aa,list])=>{const total=list.reduce((s,c)=>s+(count[c]||0),0);return {aa,total,codons:list.map(c=>({codon:c,count:count[c]||0,rscu:total?(count[c]||0)*list.length/total:0,human:HUMAN_CODON_USAGE[c]}))};});
  const gc=codons.join('');const gc3=codons.map(c=>c[2]);
  return {rows,count,total:codons.length,gc:gc.length?[...gc].filter(b=>b==='G'||b==='C').length/gc.length:0,gc3:gc3.length?gc3.filter(b=>b==='G'||b==='C').length/gc3.length:0,cai:cai(codons)};
}
/** Adaptation relative d'un codon : fréquence / fréquence du synonyme le plus employé (même base que l'indice CAI). */
export function relativeAdaptiveness(codon,usage=HUMAN_CODON_USAGE){
  const aa=GENETIC_CODE[codon];if(!aa||aa==='*')return 1;
  const best=Math.max(...SYNONYMS[aa].map(c=>usage[c]||0));return best?(usage[codon]||0)/best:1;
}
export function cai(codons,usage=HUMAN_CODON_USAGE){
  const w=codons.filter(c=>{const aa=GENETIC_CODE[c];return aa&&aa!=='*'&&aa!=='M'&&aa!=='W';}).map(c=>Math.max(relativeAdaptiveness(c,usage),1e-3));
  return w.length?Math.exp(w.reduce((s,x)=>s+Math.log(x),0)/w.length):null;
}
/**
 * Durée relative de chaque note d'après son codon (hypothèse) : un codon rare attendrait plus longtemps son ARNt.
 * facteur = 1 + force × (1 − w), w = adaptation relative (0 à 1). Force 0 : aucun effet ; force 1 : codon le plus rare jusqu'à ×2.
 */
export function codonFactors(codons,strength=0.6,usage=HUMAN_CODON_USAGE){
  const k=Math.max(0,Math.min(3,Number(strength)||0));
  return codons.map(c=>Math.round((1+k*(1-relativeAdaptiveness(c,usage)))*1000)/1000);
}

/* ---------- Alignement ---------- */
const B62_ORDER='ARNDCQEGHILKMFPSTWYVBZX*';
const B62_ROWS=`4 -1 -2 -2 0 -1 -1 0 -2 -1 -1 -1 -1 -2 -1 1 0 -3 -2 0 -2 -1 0 -4
-1 5 0 -2 -3 1 0 -2 0 -3 -2 2 -1 -3 -2 -1 -1 -3 -2 -3 -1 0 -1 -4
-2 0 6 1 -3 0 0 0 1 -3 -3 0 -2 -3 -2 1 0 -4 -2 -3 3 0 -1 -4
-2 -2 1 6 -3 0 2 -1 -1 -3 -4 -1 -3 -3 -1 0 -1 -4 -3 -3 4 1 -1 -4
0 -3 -3 -3 9 -3 -4 -3 -3 -1 -1 -3 -1 -2 -3 -1 -1 -2 -2 -1 -3 -3 -2 -4
-1 1 0 0 -3 5 2 -2 0 -3 -2 1 0 -3 -1 0 -1 -2 -1 -2 0 3 -1 -4
-1 0 0 2 -4 2 5 -2 0 -3 -3 1 -2 -3 -1 0 -1 -3 -2 -2 1 4 -1 -4
0 -2 0 -1 -3 -2 -2 6 -2 -4 -4 -2 -3 -3 -2 0 -2 -2 -3 -3 -1 -2 -1 -4
-2 0 1 -1 -3 0 0 -2 8 -3 -3 -1 -2 -1 -2 -1 -2 -2 2 -3 0 0 -1 -4
-1 -3 -3 -3 -1 -3 -3 -4 -3 4 2 -3 1 0 -3 -2 -1 -3 -1 3 -3 -3 -1 -4
-1 -2 -3 -4 -1 -2 -3 -4 -3 2 4 -2 2 0 -3 -2 -1 -2 -1 1 -4 -3 -1 -4
-1 2 0 -1 -3 1 1 -2 -1 -3 -2 5 -1 -3 -1 0 -1 -3 -2 -2 0 1 -1 -4
-1 -1 -2 -3 -1 0 -2 -3 -2 1 2 -1 5 0 -2 -1 -1 -1 -1 1 -3 -1 -1 -4
-2 -3 -3 -3 -2 -3 -3 -3 -1 0 0 -3 0 6 -4 -2 -2 1 3 -1 -3 -3 -1 -4
-1 -2 -2 -1 -3 -1 -1 -2 -2 -3 -3 -1 -2 -4 7 -1 -1 -4 -3 -2 -2 -1 -2 -4
1 -1 1 0 -1 0 0 0 -1 -2 -2 0 -1 -2 -1 4 1 -3 -2 -2 0 0 0 -4
0 -1 0 -1 -1 -1 -1 -2 -2 -1 -1 -1 -1 -2 -1 1 5 -2 -2 0 -1 -1 0 -4
-3 -3 -4 -4 -2 -2 -3 -2 -2 -3 -2 -3 -1 1 -4 -3 -2 11 2 -3 -4 -3 -2 -4
-2 -2 -2 -3 -2 -1 -2 -3 2 -1 -1 -2 -1 3 -3 -2 -2 2 7 -1 -3 -2 -1 -4
0 -3 -3 -3 -1 -2 -2 -3 -3 3 1 -2 1 -1 -2 -2 0 -3 -1 4 -3 -2 -1 -4
-2 -1 3 4 -3 0 1 -1 0 -3 -4 0 -3 -3 -2 0 -1 -4 -3 -3 4 1 -1 -4
-1 0 0 1 -3 3 4 -2 0 -3 -3 1 -1 -3 -1 0 -1 -3 -2 -2 1 4 -1 -4
0 -1 -1 -1 -2 -1 -1 -1 -1 -1 -1 -1 -1 -1 -2 0 0 -2 -1 -1 -1 -1 -1 -4
-4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 -4 1`.split('\n').map(r=>r.trim().split(/\s+/).map(Number));
const B62_INDEX=Object.fromEntries([...B62_ORDER].map((c,i)=>[c,i]));
export function blosum62(a,b){const i=B62_INDEX[a]??B62_INDEX.X,j=B62_INDEX[b]??B62_INDEX.X;return B62_ROWS[i][j];}

/**
 * Alignement global (Needleman-Wunsch, pénalités affines de Gotoh) avec BLOSUM62.
 * Ouverture −11, extension −1 (valeurs usuelles de BLAST pour les protéines). Limité à 2 500 × 2 500.
 */
export function alignGlobal(a,b,{open=11,extend=1}={}){
  a=String(a).toUpperCase();b=String(b).toUpperCase();const n=a.length,m=b.length;
  if(!n||!m)throw new Error('Deux séquences non vides sont nécessaires.');
  if(n*m>6.25e6)throw new Error('Séquences trop longues pour l’alignement dans le navigateur (2 500 × 2 500 au maximum). Choisissez un fragment.');
  const NEG=-1e9,W=m+1,size=(n+1)*W;
  const M=new Float64Array(size).fill(NEG),X=new Float64Array(size).fill(NEG),Y=new Float64Array(size).fill(NEG);
  const PM=new Int8Array(size),PX=new Int8Array(size),PY=new Int8Array(size);
  M[0]=0;
  for(let i=1;i<=n;i++){X[i*W]=-open-(i-1)*extend;PX[i*W]=i===1?0:1;}
  for(let j=1;j<=m;j++){Y[j]=-open-(j-1)*extend;PY[j]=j===1?0:2;}
  const best3=(p,q,r)=>p>=q&&p>=r?0:q>=r?1:2;
  for(let i=1;i<=n;i++){const ai=a[i-1];for(let j=1;j<=m;j++){const k=i*W+j,d=k-W-1,u=k-W,l=k-1;
    const bm=best3(M[d],X[d],Y[d]);PM[k]=bm;M[k]=(bm===0?M[d]:bm===1?X[d]:Y[d])+blosum62(ai,b[j-1]);
    const xm=M[u]-open,xx=X[u]-extend,xy=Y[u]-open,bx=best3(xm,xx,xy);PX[k]=bx;X[k]=bx===0?xm:bx===1?xx:xy;
    const ym=M[l]-open,yx=X[l]-open,yy=Y[l]-extend,by=best3(ym,yx,yy);PY[k]=by;Y[k]=by===0?ym:by===1?yx:yy;}}
  let i=n,j=m,k=i*W+j,state=best3(M[k],X[k],Y[k]);const score=Math.max(M[k],X[k],Y[k]);
  const outA=[],outB=[];
  while(i>0||j>0){k=i*W+j;
    if(state===0){if(i===0||j===0){state=i===0?2:1;continue;}const prev=PM[k];outA.push(a[i-1]);outB.push(b[j-1]);i--;j--;state=prev;}
    else if(state===1){const prev=PX[k];outA.push(a[i-1]);outB.push('-');i--;state=prev;}
    else{const prev=PY[k];outA.push('-');outB.push(b[j-1]);j--;state=prev;}
  }
  const ra=outA.reverse().join(''),rb=outB.reverse().join('');
  return {a:ra,b:rb,score,...alignmentStats(ra,rb)};
}
export function alignmentStats(ra,rb){
  let id=0,sim=0,gaps=0,cols=0;let mid='';
  for(let i=0;i<ra.length;i++){const x=ra[i],y=rb[i];if(x==='-'||y==='-'){gaps++;mid+=' ';continue;}cols++;if(x===y){id++;mid+='|';}else if(blosum62(x,y)>0){sim++;mid+=':';}else mid+='.';}
  const len=ra.length;
  return {length:len,aligned:cols,identical:id,similar:sim,gaps,identity:len?id/len:0,similarity:len?(id+sim)/len:0,midline:mid};
}
/**
 * Homologie musicale (revendication 10 du brevet) : sur les colonnes alignées sans trou, part des notes identiques
 * (deux acides aminés différents peuvent porter la même note) et part des mouvements mélodiques de même sens.
 */
export function musicalHomology(ra,rb,table){
  const pairs=[];for(let i=0;i<ra.length;i++){const x=ra[i],y=rb[i];if(x!=='-'&&y!=='-'&&table[x]!=null&&table[y]!=null)pairs.push([table[x],table[y],x===y]);}
  if(!pairs.length)return {columns:0,sameNote:0,sameResidue:0,noteOnly:0,contour:0};
  const sameNote=pairs.filter(p=>p[0]===p[1]).length,sameResidue=pairs.filter(p=>p[2]).length;
  let agree=0,moves=0;for(let i=1;i<pairs.length;i++){const da=Math.sign(pairs[i][0]-pairs[i-1][0]),db=Math.sign(pairs[i][1]-pairs[i-1][1]);moves++;if(da===db)agree++;}
  return {columns:pairs.length,sameNote:sameNote/pairs.length,sameResidue:sameResidue/pairs.length,noteOnly:(sameNote-sameResidue)/pairs.length,contour:moves?agree/moves:0};
}
