/* Lecteur autonome du Labo : Web Audio, piano échantillonné ou timbres de synthèse, lecture programmée note à note. */
import {AUDIO_PROFILES,renderNote,softLimit} from './audio.mjs';
import {PIANO_SAMPLE_NAMES,pianoSampleFor,PIANO_RELEASE_SECONDS,PIANO_TAIL_SECONDS,PIANO_GAIN} from './piano.mjs';

export class LabPlayer{
  constructor({onTick=()=>{},onEnd=()=>{},pianoBase='piano/'}={}){Object.assign(this,{onTick,onEnd,pianoBase,ctx:null,playing:false,offset:0,origin:0,result:null,profile:'piano',key:null,nodes:new Set(),buffers:new Map(),request:0,next:0});}
  async init(){
    if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)throw new Error('Ce navigateur ne prend pas en charge la lecture audio.');
      this.ctx=new C({latencyHint:'interactive'});this.master=this.ctx.createGain();this.pre=this.ctx.createGain();this.shaper=this.ctx.createWaveShaper();
      this.master.connect(this.pre);this.pre.connect(this.shaper);this.shaper.connect(this.ctx.destination);}
    await this.ctx.resume();
  }
  setLimiter(profile){const ring=(AUDIO_PROFILES[profile]?.ringSeconds||0)>0||profile==='piano';this.pre.gain.value=ring?0.5:1;if(ring){const n=2049,curve=new Float32Array(n);for(let i=0;i<n;i++)curve[i]=softLimit(2*(2*i/(n-1)-1))*0.98;this.shaper.curve=curve;}else this.shaper.curve=null;}
  async loadPiano(){
    if(this.pianoBuffers?.size===PIANO_SAMPLE_NAMES.length)return;
    this.pianoLoading||=Promise.all(PIANO_SAMPLE_NAMES.map(async name=>{const r=await fetch(this.pianoBase+name+'.mp3');if(!r.ok)throw new Error('Échantillon de piano introuvable : '+name);return [name,await this.ctx.decodeAudioData(await r.arrayBuffer())];})).then(list=>{this.pianoBuffers=new Map(list);}).finally(()=>{this.pianoLoading=null;});
    await this.pianoLoading;
  }
  elapsed(){return this.playing?Math.min(this.result.duration,Math.max(0,this.ctx.currentTime-this.origin)):this.offset;}
  damp(key,voice,when){this.ringing||=new Map();const prev=this.ringing.get(key);if(prev&&prev!==voice&&this.nodes.has(prev)){try{prev.gain.gain.cancelScheduledValues(when);prev.gain.gain.setTargetAtTime(0,when,.025);prev.node.stop(when+.15);}catch{}}this.ringing.set(key,voice);}
  track(node,gain){const voice={node,gain};this.nodes.add(voice);node.onended=()=>{node.disconnect();gain.disconnect();this.nodes.delete(voice);};return voice;}
  schedule(n,when,offset=0){
    if(n.gate-offset<=0)return;
    if(this.profile==='piano'&&this.pianoBuffers){const plan=pianoSampleFor(n.midi,n.frequency),buffer=this.pianoBuffers.get(plan.name);if(buffer){
      const node=this.ctx.createBufferSource(),gain=this.ctx.createGain(),hold=when+Math.max(0,n.gate-offset),level=PIANO_GAIN*(n.velocity??1);
      node.buffer=buffer;node.playbackRate.value=plan.rate;node.connect(gain);gain.connect(this.master);
      gain.gain.setValueAtTime(offset>0?0:level,when);if(offset>0)gain.gain.linearRampToValueAtTime(level,when+.004);gain.gain.setValueAtTime(level,hold);gain.gain.setTargetAtTime(0,hold,PIANO_RELEASE_SECONDS);
      node.start(when,Math.min(offset*plan.rate,Math.max(0,buffer.duration-.01)));node.stop(hold+PIANO_TAIL_SECONDS);this.damp(n.midi,this.track(node,gain),when);return;}}
    const profile=this.profile==='piano'?'velours':this.profile,parts=profile==='brevet'?this.result?.timbre?.partials:undefined,rate=this.ctx.sampleRate;
    const key=[n.frequency,n.gate,profile,rate,parts?JSON.stringify(parts):''].join('/');let buffer=this.buffers.get(key);
    if(!buffer){const samples=renderNote({frequency:n.frequency,gate:n.gate,profile,sampleRate:rate,volume:1,partials:parts});buffer=this.ctx.createBuffer(1,samples.length,rate);buffer.copyToChannel(samples,0);if(this.buffers.size>=48)this.buffers.delete(this.buffers.keys().next().value);if(samples.length<rate*10)this.buffers.set(key,buffer);}
    const node=this.ctx.createBufferSource(),gain=this.ctx.createGain(),v=n.velocity??1;node.buffer=buffer;node.connect(gain);gain.connect(this.master);
    if(offset>0){gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(v,when+.004);}else gain.gain.value=v;
    node.start(when,Math.min(offset,buffer.duration));const voice=this.track(node,gain);if((AUDIO_PROFILES[profile]?.ringSeconds||0)>0)this.damp(n.frequency,voice,when);
  }
  async play(result,profile='piano',key=null,volume=0.35){
    const request=++this.request;await this.init();
    if(profile==='piano'){try{await this.loadPiano();}catch{/* repli : synthèse */}}
    if(request!==this.request)return;
    this.halt();this.result=result;this.profile=profile;this.key=key;this.setLimiter(profile);this.master.gain.value=volume;
    if(this.offset>=result.duration)this.offset=0;this.origin=this.ctx.currentTime+.035-this.offset;
    this.next=result.notes.findIndex(n=>n.time+n.duration>this.offset);if(this.next<0)this.next=result.notes.length;this.playing=true;
    const tick=()=>{if(!this.playing)return;const now=this.ctx.currentTime,el=Math.max(0,now-this.origin);
      while(this.next<result.notes.length&&result.notes[this.next].time<el+.18){const n=result.notes[this.next++];this.schedule(n,Math.max(now,this.origin+n.time),Math.max(0,el-n.time));}
      if(el>=result.duration){this.pause();this.offset=result.duration;this.onEnd(this.key);}
    };
    tick();this.timer=setInterval(tick,25);this.ui=setInterval(()=>this.onTick(),60);this.onTick();
  }
  halt(){clearInterval(this.timer);clearInterval(this.ui);for(const v of [...this.nodes]){try{const now=this.ctx.currentTime;v.gain.gain.cancelScheduledValues(now);v.gain.gain.setTargetAtTime(0,now,.003);v.node.stop(now+.02);}catch{}}this.nodes.clear();this.ringing?.clear();}
  pause(){this.request++;if(this.playing)this.offset=this.elapsed();this.playing=false;this.halt();this.onTick();}
  stop(){this.pause();this.offset=0;this.key=null;this.onTick();}
}
