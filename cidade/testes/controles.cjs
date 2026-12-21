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
const ctx={URLSearchParams,location:{search:''},window:win,document:doc,console:{error:e=>{console.error(e);err.push(e)},log:console.log},innerWidth:1358,matchMedia:()=>({matches:false}),requestAnimationFrame:f=>cb=f};
async function run(){
 if(mode==='2D'){
  const img=await can.loadImage(Buffer.from(src.match(/data:image\/png;base64,([a-zA-Z0-9\/=+]+)/)[1],'base64'));
  Object.defineProperty(img,'src',{set(){this.onload()}});ctx.Image=class {constructor(){return img}};
 }
 new Function(...Object.keys(ctx),src)(...Object.values(ctx));
async function tick(n=1){for(let i=0;i<n;i++){if(mode==='2D'){let s=get('world').getContext('2d');s.reset();if(ts%230===0)s.canvas.width=s.canvas.width};let run=cb;cb=null;assert(run);run(ts+=46);await new Promise(resolve=>setImmediate(resolve));if(mode==='2D'&&ts%230===0){can.clearAllCache();global.gc?.();if(process.env.TRACE_MS)console.log(ts,Math.round(process.memoryUsage().rss/1e6))}assert.equal(err.length,0)}}
await tick();let api=win.CidadeRobos;
assert(api);assert.equal(api.atividades().length,72);assert(get('loading').hidden);assert.equal(api.listar().length,143);
assert.equal(api.moradores().length,120);assert.equal(api.paradas().length,7);assert.equal(api.voos().length,5);assert.equal(api.voos().filter(f=>f.tipo==='Comercial').length,3);
if(mode==='2D'){
 get('quality').click();await tick();assert.equal(get('quality').textContent,'Retrô');
 get('quality').click();await tick();assert.equal(get('quality').textContent,'HD')
}
let search=get('findBot');search.value='Anfitriao';search.events.input();assert.equal(get('rosterList').children.filter(x=>x.familyTitle&&!x.hidden).length,1);search.value='';search.events.input();
assert.equal(api.areas().length,41);if(mode==='3D')assert(draws>1);
for(const r of api.listar().slice(0,mode==='2D'?3:20)){assert(api.seguir(r.nome));await tick();assert.equal(get('who').textContent,r.nome)}
api.soltar();assert(get('card').hidden);
for(const a of api.areas()){assert(api.visitar(a));await tick(2)}
assert(!api.visitar('X'));assert(!api.seguir(-1));
assert(api.evento({nome:'Theo',atividade:'Analisando',fala:'Engrenagens prontas!',emocao:'feliz',segundos:2,focar:true}));await tick(3);assert.equal(get('doing').textContent,'Analisando');
api.pausar();await tick();let bot=api.listar()[4].posicao;await tick(2);assert.equal(bot.join(','),api.listar()[4].posicao.join(','));
api.pausar(false);await tick(50);assert(!api.listar()[5].atividade.includes('Analisando'));
for(let id of ['roster','hidePeople','help','hideHelp','light','light','names','talk','talk','clean','restore','left','right','in','out','tour','tour','home']){get(id).click();await tick()}
const w=get('world');
const e=(x,y,id=1)=>({clientX:x,clientY:y,button:0,pointerId:id,deltaY:-60,preventDefault(){}});
w.events.pointerdown(e(123,140));w.events.pointermove(e(145,157));w.events.pointerdown(e(369,345,2));w.events.pointermove(e(411,317,2));w.events.pointerup(e(411,317,2));w.events.pointerup(e(145,157));w.events.wheel(e(233,140));await tick(5);
get('stage').clientWidth=360;get('stage').clientHeight=600;win.events.resize();await tick(5);assert.equal(get('world').width,360);
for(const key of ['q','e','m',' ','h','h','Escape','+','-','N','F','ArrowLeft']){win.events.keydown({key,preventDefault(){}});await tick(2);win.events.keyup({key})}
assert.equal(err.length,0);if(mode==='3D')assert(draws>20);console.log({result:'OK',elementos:ids.size,simulacao:ts/1000,draws,areas:api.areas().length,robo:api.listar().length});


for (const k of ['air','private','bus','porto','mar','pesca','leste','tennis','g_poker','g_entrega','g_jokenpo','g_banda','g_quimica','g_missao','b_cafe','pool','wheel','slide','coaster','foot','rps','mall','jump','delivery','bspa','rest']) {assert(api.cena(k));await tick(4)}
assert(api.simular('Equipe de teste',false));assert(api.simular('Equipe de teste',true));await tick();
assert.equal(api.salas().length,2);assert.equal(api.listar().length,143);
const rooms=Array.from({length:6},(_,i)=>({name:'Projeto '+i,id:'pro-'+i}));
rooms.push({name:'Geralt',id:'bot:geralt'});
const agents=Array.from({length:17},(_,i)=>({roomId:'bot:geralt',name:'Ator '+i,id:'bot:geralt:'+i,status:'working',familia:'geralt',botCor:'#13cacc'}));
agents.push({roomId:'pro-0',kind:'sub',id:'aux',name:'Aux',status:'working'});
const data={rooms,agents,familias:[{id:'geralt',nome:'Geralt',tipo:'bot',roomId:'bot:geralt',cor:'#46e3ee'}]};
assert(api.snapshot(data));await tick(3);
assert.equal(api.listar().length,api.moradores().length+2);assert.equal(api.salas().length,9);
assert(!api.simular('Nope'));assert(!api.cena('pool'));
assert(api.seguir('Aux'));assert(api.listar()[17].atividade.startsWith('Trabalhando'));
const poi=JSON.stringify(api.salas());assert(api.snapshot(data));await tick();assert.equal(JSON.stringify(api.salas()),poi);
let listen=null,off=api.ligar({snapshot:data,on(key,cb){assert.equal(key,'snapshot');listen=cb;return ()=>{listen=null}}});await tick();
listen({rooms:[],agents:[]});await tick(2);assert.equal(api.listar().length,api.moradores().length+1);off();assert.equal(listen,null);
console.log('OK',mode,'API e controles, atividade, expansão, snapshot, inscrição e remoção.');


}
run().catch(e=>{console.error(e.stack);process.exitCode=1})
