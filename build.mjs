import {readFile,writeFile,mkdir,cp,rm,readdir} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {scrubPersonal} from './src/sanitize.mjs';
const root=dirname(fileURLToPath(import.meta.url));
const dest=join(root,'dist');await mkdir(dest,{recursive:true});
await cp(join(root,'src'),dest,{recursive:true});
await cp(join(root,'public'),dest,{recursive:true});
const PUBLIC=process.env.PROTEODIE_PUBLIC==='1';
// Version du cache hors ligne : change à chaque construction pour que les mises à jour arrivent.
{const sw=join(dest,'sw.js');await writeFile(sw,(await readFile(sw,'utf8')).replace('__BUILD__',Date.now().toString(36)));}
if(PUBLIC){
  // Version en ligne : aucune pièce personnelle, aucun chemin local, aucun fichier exécutable.
  const docs=join(dest,'documents');
  for(const name of ['conversation.txt','export-chat-source.json','message-pere.opus','message-pere-transcription.txt','Proteodies Article Nexus(1).pdf','MT2.mp3','432(2).mp3','528(2).mp3','432_528(2).mp3','Proteodie_Lab_4_3.html','exemple-tracabilite-v2.html'])await rm(join(docs,name),{force:true});
  for(const name of await readdir(docs)){
    if(!/\.(txt|json|csv)$/.test(name))continue;
    const path=join(docs,name);
    const clean=scrubPersonal(await readFile(path,'utf8'));
    await writeFile(path,clean);
  }
  for(const name of ['Proteodie_Atelier.html','Proteodie_Studio.html','sanitize.mjs'])await rm(join(dest,name),{force:true});
  await writeFile(join(dest,'robots.txt'),'User-agent: *\nDisallow: /\n');
}
const names=['engine.mjs','audio.mjs','project.mjs','lab-import.mjs','data.mjs','catalogue-data.mjs','catalogue.mjs','apiculture.mjs','vegetal-data.mjs','vegetal.mjs','expert.mjs','palette.mjs','piano.mjs','landscape.mjs','moment.mjs','reminders.mjs','lab-state.mjs','app.mjs'];
const code=(await Promise.all(names.map(n=>readFile(join(root,'src',n),'utf8')))).map(s=>s.replace(/^import .*;\r?\n/gm,'').replace(/^export /gm,'')).join('\n');
const css=(await Promise.all(['style.css','catalogue.css','apiculture.css','vegetal.css','design.css','scene.css'].map(n=>readFile(join(root,'src',n),'utf8')))).join('\n').replace("@import url('data:text/css,');",'');
const html=await readFile(join(root,'src/index.html'),'utf8');
const portable=html.replace('<link rel="stylesheet" href="style.css">',()=>`<style>${css}</style>`).replace('<link rel="stylesheet" href="catalogue.css">','').replace('<link rel="stylesheet" href="apiculture.css">','').replace('<link rel="stylesheet" href="vegetal.css">','').replace('<link rel="stylesheet" href="design.css">','').replace('<link rel="stylesheet" href="scene.css">','').replace('<script type="module" src="app.mjs"></script>',()=>`<script type="module">${code.replace(/<\/script/gi,'<\\/script')}</script>`);
if(!PUBLIC){await writeFile(join(dest,'Proteodie_Atelier.html'),portable);await writeFile(join(dest,'Proteodie_Studio.html'),portable);}
console.log('Application prête : dist/index.html et dist/Proteodie_Studio.html (autonome, alias Atelier conservé).');
