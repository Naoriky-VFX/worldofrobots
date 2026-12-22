'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),can=require('@napi-rs/canvas');
const mode=process.argv[2]||'3D';const page=fs.readFileSync(process.env.CARTOON?'Cidade-Viva-2D-Cartoon-HD.html':'Cidade-Viva-'+mode+'.html','utf8'),src=page.match(/<script>([\s\S]*?)<\/script>/)[1];
const listeners=new Map();
const ids=new Map();
class NodeElem{
 constructor(name='n'){
 this.name=name;this.children=[];this.style={setProperty(k,v){this[k]=v}};this.classList=new Set;this.classList.toggle=(v,enable)=>enable?this.classList.add(v):this.classList.delete(v);this.classList.remove=(v)=>this.classList.delete(v);this.offsetHeight=25;this.hidden=false;this.clientWidth=1360;this.clientHeight=728;this.events={};this.textContent='';
 }
 setAttribute(k,v){this[k]=v}
 setPointerCapture(){}
 getBoundingClientRect(){return {left:0,top:0}}
 get firstElementChild(){return this.children.at(0)}
 get lastElementChild(){return this.children.at(-1)}
 addEventListener(k,f){this.events[k]=f}
 click(){if(this.onclick)this.onclick();if(this.events.click)this.events.click()}
 append(...arr){this.children.push(...arr)}
 replaceChildren(...c){this.children=c} remove(){} getContext(k){return k==='2d'?(this.draw??=can.createCanvas(1440,900)).getContext('2d'):mockGL}
}
let err=[],cb,ts=0,draws=0;
let glCounter=0,enumCounter=100;
const mockGL=new Proxy({getParameter:()=>4096,getShaderParameter:()=>true,getProgramParameter:()=>true,getUniformLocation:()=>++glCounter,checkFramebufferStatus:()=>36053,FRAMEBUFFER_COMPLETE:36053,drawElementsInstanced:()=>draws++},{get(obj,k){if(k in obj)return obj[k];if(k===k.toUpperCase())return obj[k]=enumCounter++;if(k.startsWith('create'))return ()=>glCounter++;return ()=>{}}});
for(const m of page.matchAll(/\sid="([^"]+)"([^>]*)>/g)){
 assert(!ids.has(m[1]),'id duplicado: '+m[1]);const b=new NodeElem(m[1]);b.hidden=m[2].includes('hidden');ids.set(m[1],b)
}
const get=(k)=>{assert(ids.has(k),k);return ids.get(k)};
get('status').append(new NodeElem);get('loading').append(new NodeElem,new NodeElem);
const doc={getElementById:get,body:new NodeElem,documentElement:new NodeElem,createElement:k=>k==='canvas'?can.createCanvas(1,1):new NodeElem(k)};
const win=new NodeElem('window');win.devicePixelRatio=1;
const ctx={URLSearchParams,location:{search:''},window:win,document:doc,console:{error:e=>{console.error(e);err.push(e)},log:console.log},innerWidth:1358,matchMedia:()=>({matches:true}),requestAnimationFrame:f=>cb=f};
async function run(){
 if(mode==='2D'){
  const img=await can.loadImage(Buffer.from(src.match(/data:image\/png;base64,([a-zA-Z0-9\/=+]+)/)[1],'base64'));
  Object.defineProperty(img,'src',{set(){this.onload()}});ctx.Image=class {constructor(){return img}};
 }
 get('stage').clientWidth=756;get('stage').clientHeight=430;
 new Function(...Object.keys(ctx),src.replace("bindControls();bindMotion();","window.debugView=()=>({...cam});bindControls();bindMotion();"))(...Object.values(ctx));
async function tick(n=1){for(let i=0;i<n;i++){if(mode==='2D'){let s=get('world').getContext('2d');s.reset();if(ts%230===0)s.canvas.width=s.canvas.width};let run=cb;cb=null;assert(run);run(ts+=46);await new Promise(resolve=>setImmediate(resolve));if(mode==='2D'&&ts%230===0){can.clearAllCache();global.gc?.();if(process.env.TRACE_MS)console.log(ts,Math.round(process.memoryUsage().rss/1e6))}assert.equal(err.length,0)}}
await tick();
const api=win.CidadeRobos,world=get('world'),events=world.events;
const point=(x,y,id=1)=>({button:0,clientX:x*.84+47,clientY:y*.84+91,pointerId:id,cancelable:true,target:world,preventDefault(){}});
world.getBoundingClientRect=()=>({left:47,top:91,width:756*.84,height:430*.84});
let checks=0,merr=0;
function drag(dx,dy=0,tag=false){
 const a=win.debugView(),ev=tag?get('over').events:events;
 const start=point(378,227);
 if(tag)start.target={onclick(){throw Error('Clique indevido na etiqueta')}};
 ev.pointerdown(start);
 for(let j=1;j<=8;j++)events.pointermove(point(378+dx*j/9,227+dy*j/9));
 events.pointerup(point(378+dx,227+dy));
 const b=win.debugView();
 assert.equal(b.w,a.w,'o gesto não altera a escala');
 const xx=a.x-b.x,zz=a.z-b.z;
 let sx=(xx*Math.cos(a.a)-zz*Math.sin(a.a))*756/a.w;
 let sy=Math.sin(a.e)*(xx*Math.sin(a.a)+zz*Math.cos(a.a))*756/a.w;
 let err=Math.hypot(sx-dx,sy-dy);
 assert(err<1e-6,JSON.stringify({dx,dy,sx,sy,a,b}));merr=Math.max(err,merr);checks++
}
for(let zone of ['Cidade','Futebol','Engenhocas','Império do Geralt','Circular','Arcade','Ponte','Parque']){
 if(!api.visitar(zone))continue;
 await tick();
 let state=win.debugView();
 drag(-165);await tick();drag(165);drag(0,28);drag(0,-28);
 const end=win.debugView();assert(Math.hypot(state.x-end.x,state.z-end.z)<.00001);
 await tick()
}
drag(-107,49,true);drag(107,-49);
for(let kind of ['coaster','wheel','pool','bus']){
 assert(api.cena(kind));await tick(2);drag(-108);const b=win.debugView();await tick(2);assert(Math.abs(b.x-win.debugView().x)<.00001);drag(108)
}
api.seguir(4);await tick();drag(-103);await tick();drag(103);
get('out').click();await tick();drag(-199);drag(199);
get('in').click();await tick();drag(-199);drag(199);
api.pausar();await tick();drag(-71);await tick();drag(71);
events.pointerdown(point(22,78));events.pointercancel(point(24,78));drag(-153);drag(153);
events.pointerdown(point(22,78));events.lostpointercapture(point(24,78));drag(-153);drag(153);
assert(!err.length);console.log('OK',process.env.CARTOON?'Cartoon HD':mode,checks,'arrastos. Maior erro, em pixels',merr)
}
run().catch(e=>{console.error(e.stack);process.exitCode=1})

