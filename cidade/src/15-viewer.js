// Interface e câmera. A leitura de dados externos é opcional.
const el=id=>document.getElementById(id);
const icons={
 day:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
 dusk:'M2 17h20M6 21h12M7 13a5 5 0 0 1 10 0M12 2v3m9 1-2 2M3 6l2 2M2 13h2m16 0h2',
 moon:'M20.8 14A9 9 0 0 1 10 3.2 9.05 9.05 0 1 0 20.8 14Z',
 people:'M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM12 7V3H9m-1 9v3m8-3v3M3 13H1m20 0h2',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3v.1',
 play:'M7 4v16l13-8Z',pause:'M8 5v14m8-14v14',
 tour:'M9 15l6-2 2-6-6 2-2 6Zm13-3A10 10 0 1 1 2 12a10 10 0 1 1 20 0Z',
 names:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm3 5h10M7 14h6',
 talk:'M5 4h14q3 0 3 3v8q0 3-3 3h-8l-6 4v-4q-3 0-3-3V7q0-3 3-3ZM7 11h.1m4.8 0h.1m4.8 0h.1',
 close:'M6 6l12 12M6 18 18 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 left:'M3 4v6h6M3 10a9 9 0 1 1 2 8',right:'M21 4v6h-6m6 0a9 9 0 1 0-2 8',
 home:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16',
 full:'M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5',
 clean:'M3 4h18v16H3ZM3 9h18M8 9v11'
};
function svg(k){return `<svg viewBox="0 0 24 24" aria-hidden="true" width="19" height="19" fill="none" stroke="currentColor" stroke-width="${k==='pause'?3.4:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`}
function icon(id,k,label=''){el(id).innerHTML=svg(k)+(label?'<span>'+label+'</span>':'')}
const screenEl=el('world'),stageEl=el('stage'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const stops=[
 ['Cidade',-9,.58,-49.6,323,176,.773,0],
 ['Engenhocas',-51,.55,norte(485),103,51.93,.756,0],
 ['Projetos',-16.1,.51,-28.762,29.3,19.78,.805,0],
 ['Império do Geralt',51,.55,norte(485),103,51.93,.756,0],
 ['Bots',46,.474,-28.7,29.36,19.78,.805,0],
 ['Zoo',-45.5,1.32,-.91,28.54,17.18,.687,-.028],
 ['Comércio',-20,1.46,-1.472,21.76,14.96,.751,0],
 ['Praça',-2.67,1.116,2.424,16.77,12.768,.623,.012],
 ['Parque',20.132,5.366,-.816,27.986,20.38,.46,.016],
 ['Montanha-russa',45.5,2.183,-.484,26.62,16,.526,-.16],
 ['Esportes',-45.8,.875,27.09,30.684,12.83,.695,.024],
 ['Arcade',-15.56,1.28,27.845,26.84,16.493,.696,.082],
 ['Golfe',18,.768,28.084,20.777,13,.749,.041],
 ['Piscina',43.5,1.116,26.52,23.03,16.71,.67,-.08],
 ['Neurônia IA',-46,1.55,-29.5,24,19,.714,.033],
 ['Sinapse Labs',15.26,1.712,-28.87,30.48,20.88,.735,-.03],
 ['Roda-gigante',16.52,7.77,-5,20,17.681,.251,-.093],
 ['Bairros',0,.69,norte(483),207,57,.77,0],
 ['Centro',0,1,0,133,70,.752,0],
 ...[true,false].flatMap(east=>[2,3,4,1,0,5].map(i=>{
  const [x,z]=centro(east,i);return [east?G.alas[i].nome:oficinas[i],x,1.37,z-.46,29.71,19.58,.705,0]
 }))
,...visitas];
function siteCam(k){
 if(k==='foot'||k==='tennis')return stops[k==='foot'?37:38];
 if(estacoes.has(k)){
  const {a,i,east}=estacoes.get(k);
  const pos=a.lugares,duel=a.id==='jokenpo'||a.id==='jogo';
  const [x,z]=centro(east,i),l=pos[0],r=pos[a.id==='poker'?3:1];
  const size=duel?8.451:max(10.143,abs(l.x-r.x)/UX+5.078);
  return [a.nome,x+((l.x+r.x)*.5-280)/UX,duel?1.948:1.459,z+((l.y+r.y)*.5-168)/UZ-(duel?0:.956),size,duel?5.624:7.182,duel?.409:.535,0]
 }
 let [title,x,z]=venues[k],w=9,h=6,pitch=.531,y=1.12;
 if(k==='pool'){w=13;h=9;z=25;pitch=.61}
 if(k==='slide'){w=16;h=14;x=50;z=24;y=2.3}
 if(k==='ping')w=10.98;
 if(k==='zoo'){w=18.987;z=3.75}
 if(k==='golf'){w=13.73;h=9.6}
 if(k==='delivery'){z=-19.411;h=8.457;w=10.481}
 if(k==='rps'||k==='pets'){w=6.976;h=5.244;pitch=.581}
 if(k==='coaster')return stops[9];
 if(k==='wheel'){w=19.738;h=17.593;z=-4.69;y=7.736;pitch=.299}
 if(k==='pony'){w=10.813;h=8.447;z=1.966;pitch=.344}
 if(k==='jump'){h=7.236;y=1.955}
 return [title,x,y,z,w,h,pitch,0]
}
const itinerary=[stops[0],stops[31],stops[39],stops[32],stops[33],stops[34],stops[37],stops[38],stops[17],stops[3],stops[19],stops[20],stops[21],stops[22],stops[23],stops[24],stops[1],stops[18],stops[16],siteCam('pool'),siteCam('coaster'),stops[1],stops[3],stops[7],stops[8],stops[10],stops[11],stops[5],stops[6],stops[13]];
let selectedScene='',labelsAt=-1,castAt=-1,disconnect=null,stream=null,connection='',lastCast='',titlesUI=[];
const normalizeBot=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let rosterRows=[];
function filterRoster(){
 const tokens=normalizeBot(el('findBot').value).trim().split(/\s+/);
 let visible=0;
 for(let {head,button,terms} of rosterRows){
  if(head)head.hidden=true;
  if(!button)continue;
  button.hidden=!tokens.every(k=>terms.includes(k));
  if(!button.hidden){visible++;button.familyTitle.hidden=false}
 }
 el('noBot').hidden=visible>0
}
function rebuildCast(){
 const signature=JSON.stringify(characters.map(r=>[r.key,r.role,r.name,r.family,r.col]));
 castAt=castVersion;
 if(signature===lastCast)return;
 lastCast=signature;el('rosterList').replaceChildren();
 for(let item of overlays){item.tag.remove();item.bubble.remove()}
 overlays.length=0;
 let family=null,heading=null;rosterRows=[];
 for(let [index,r] of characters.entries()){
  if(family!==r.family){
   family=r.family;
   const h=document.createElement('h3');h.textContent=family;el('rosterList').append(h);heading=h;rosterRows.push({head:h})
  }
  const b=document.createElement('button'),avatar=document.createElement('span'),desc=document.createElement('span'),small=document.createElement('small');
  avatar.className='bot';desc.textContent=r.name;small.textContent=r.role;desc.append(small);b.append(avatar,desc);
  b.style.setProperty('--color',r.col);b.onclick=()=>followBot(index);el('rosterList').append(b);b.familyTitle=heading;
  rosterRows.push({button:b,terms:normalizeBot([r.name,r.family,r.role,r.jobTitle,r.temper,r.uid?'Morador':''].join(' '))});
  const tag=document.createElement('span'),bubble=document.createElement('span');
  tag.className='tag';tag.textContent=r.name;tag.onclick=()=>followBot(index);bubble.className='bubble';tag.hidden=bubble.hidden=true;
  for(const u of [tag,bubble]){u.style.setProperty('--color',r.col);el('over').append(u)}
  overlays.push({tag,bubble,xy:[0,0]})
 }
 filterRoster();icon('roster','people',(characters.length-1)+' robôs');
 el('creator').hidden=el('watch').hidden=!demo;
 if(!demo)el('about').textContent='As salas e os estados vêm do aplicativo. As falas e os deslocamentos são animações locais. As mudanças de roupa duram até recarregar a página.'
}
function updatePlaces(){
 if(labelsAt!==revision){
  labelsAt=revision;for(const node of titlesUI)node.remove();titlesUI=[];
  titles.forEach((k,i)=>{
   const b=document.createElement('span');b.className='district';b.textContent=k.text;b.hidden=true;
   b.style.setProperty('--color',typeof k.c==='string'?'#'+k.c.replace('#',''):'#7dead2');
   b.onclick=()=>{let z=stops.findIndex(s=>s[0]===k.text);
    if((k.kind==='place'||k.kind==='campus')&&z>=0)jump(z);else{detach();fit([k.text,k.x,1.2,k.z+3.2,15.39,9.554,.731,0])}}
   el('over').append(b);titlesUI.push(b)
  });
 }
 let rects=[];
 titles.forEach((k,i)=>{
  const b=titlesUI[i],w=min(198,20+k.text.length*6.533),[x,y]=screen([k.x,k.y,k.z],viewM,sw,sh);
  let show=k.kind==='campus'?cam.w>24&&cam.w<188:k.kind==='place'?cam.w>71&&sw>=570:k.kind==='building'?cam.w<93:cam.w<43&&cam.w>12;
  b.hidden=quiet||!show||y<15||x<w/2||x>sw-w/2||y>sh-6||rects.some(([u,v,d])=>abs(x-u)<(d+w)/2&&abs(y-v)<25);
  if(!b.hidden){rects.push([x,y,w]);b.style.transform=`translate(${round(x)}px,${round(y)}px) translate(-50%,-50%)`}
 })
}
function expand(t,bot,node=false){
 const lot=localLand(t,bot,node);if(!lot)return false;
 detach();closeSide();
 const i=characters.findIndex(r=>r.job===newJobs[0]?.id);
 if(bot&&i>=0)followBot(i);else fit([lot.title,lot.x,1.398,lot.z,15.416,10.2,.71,0]);
 tell(newJobs.slice(0,bot?1:3).map(x=>x.nome).join(', ')+' → '+lot.title,4.7);return true
}
function watch(k){
 if(specialScene(k))return true;
 if(!demo||!acts.includes(k))return false;
 detach();closeSide();paused=false;syncPlayback();resetDemo(simTime,k);selectedScene=k;
 const row=siteCam(k);if(k==='g_entrega'){const p=sessions.find(q=>q.kind===k).last[0];fit([row[0],p.x,1,p.z,13.66,8.98,.67,0])}else fit(row);tell(row[0],1.42);return true
}
function sceneCamera(){
 if(['foot','tennis','g_poker'].includes(selectedScene))return;
 let q=sessions.find(s=>s.kind===selectedScene),k=selectedScene;
 if(k==='g_entrega'&&q){
  if(q.time<0){
   const a=q.last[0];target.x=a.x;target.y=.982;target.z=a.z;target.w=max(13.43,8.611*ratio);return
  }
  if(q.time<venues[k][3]){fit(siteCam(k));return}
 }
 if(!q||q.time<0||q.time>=venues[selectedScene][3]){selectedScene='';return}
 if(k==='wheel'&&(q.time<=4.438||q.time>21.681)){fit(siteCam(k));return}
 if(!['pool','wheel','coaster','pony','slide','delivery'].includes(k))return;
 let [a,b]=q.last;if(!a||!b)return;
 const water=k==='pool',track=k==='coaster',wheelRide=k==='wheel',moving=q.time>3&&q.time<23;
 let z=(a.z+b.z)*.5,x=(a.x+b.x)*.5,y=max(.882,(a.y+b.y)*.5+.824);
 let w=k==='delivery'?lerp(11.262,6.885,pulse(q.time,1,4)-pulse(q.time,9,12)):water?(q.time>7&&q.time<21?8.52:12.815):track?11.612:wheelRide?lerp(24.76,6.123,pulse(q.time,4.4,7.946)-pulse(q.time,18.532,21.672)):k==='slide'?15.84:9.466;
 if(wheelRide){const p=pulse(q.time,4.4,7.946)-pulse(q.time,18.532,21.672);x=lerp(16.52,x,p);z=lerp(-4.69,z,p);y=lerp(7.736,y,p)}
 target.x=x;target.z=z;target.y=y;
 target.w=max(w,ratio*max(w*.591,abs(a.y-b.y)+4.243));
 if(!isPixel){
  target.a=track&&moving?a.a-1.21:wheelRide?-.028:0;
  target.e=water?.471:wheelRide?.245:k==='pony'?.249:.547
 }
}
function snapshot(s){
 const active=characters[follow]?.key,ok=liveSnapshot(s);
 if(!ok)return false;
 trackingVehicle='';selectedScene='';connection='Conectado';rebuildCast();syncPlayback();needsPaint=true;
 if(active){let i=characters.findIndex(a=>a.key===active);if(i<0)unfollow();else if(i!==follow||el('who').textContent!==characters[i].name)followBot(i)}
 return true
}
function ligar(store){
 if(typeof store?.on!=='function')return false;
 if(disconnect)disconnect();if(stream)stream.close();
 snapshot(store.snapshot||{rooms:[],agents:[]});
 const undo=store.on('snapshot',s=>snapshot(s||store.snapshot));
 disconnect=()=>{if(typeof undo==='function')undo();connection='Desconectado';syncPlayback()};return disconnect
}
function ingest(){
 if(typeof location==='undefined'||new URLSearchParams(location.search).get('fonte')!=='app')return;
 snapshot({rooms:[],agents:[]});connection='Aguardando aplicativo';syncPlayback();
 if(!/^https?:$/.test(location.protocol)||typeof EventSource==='undefined'){connection='Sem servidor';tell('Use o mesmo servidor do aplicativo para receber dados.',5);syncPlayback();return}
 stream=new EventSource('/api/stream');
 stream.addEventListener('snapshot',e=>{try{if(!snapshot(JSON.parse(e.data)))throw Error('formato')}catch{connection='Dados incompatíveis';syncPlayback()}});
 stream.onerror=()=>{connection='Conexão interrompida';syncPlayback()}
}

const shortcuts=[],overlays=[],keys=new Set(),touches=new Map();
let drawable,sw=1,sh=1,ratio=1,res=1,limit=1,viewM=null,savedAspect=1;
let cam={},target={},zone=0,follow=-1,tour=-1,tourAt=0,simTime=.39,last=0,clockTime=0;
let paused=reduced,talking=true,names=false,sky=0,lightVal=0,quiet=false;
let noticeUntil=0,needsPaint=true,slow=0,fast=0,first=true;
const press=(id,value)=>el(id).setAttribute('aria-pressed',String(value));
const doIt=(id,f)=>el(id).addEventListener('click',f);
const shortest=a=>atan2(sin(a),cos(a));
function tell(s,duration=1.92){el('notice').textContent=s;el('notice').classList.add('on');noticeUntil=clockTime+duration}
function closeSide(){
 el('people').hidden=el('instructions').hidden=el('scenes').hidden=true;el('watch').setAttribute('aria-expanded','false');
 el('roster').setAttribute('aria-expanded','false');el('help').setAttribute('aria-expanded','false')
}
function pane(menu,b){
 const show=el(menu).hidden;closeSide();el(menu).hidden=!show;el(b).setAttribute('aria-expanded',String(show))
}
function setZone(k){zone=k;shortcuts.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===k)))}
function unfollow(){follow=-1;el('card').hidden=true}
function endTour(){if(tour<0)return;tour=-1;press('tour',false);icon('tour','tour','Passeio')}
function detach(keep=false){
 trackingVehicle='';
 selectedScene='';endTour();setZone(-1);if(!keep)unfollow();needsPaint=true
}
function fit(row){
 let [name,x,y,z,w,h,e,a]=row;
 if(row===stops[0]){const extent=-159-cityTop();z-=extent*.5;h+=extent*.75}
 if(row===stops[2]||row===stops[4]){if(extraRows()){let used=lots.filter(l=>l.used&&l.bot===(row===stops[4]));if(used.length){let xx=used.map(l=>l.x),zz=used.map(l=>l.z);x=(max(...xx)+min(...xx))/2;z=(max(...zz)+min(...zz))/2;w=max(...xx)-min(...xx)+20;h=(max(...zz)-min(...zz))*.74+15}}}
 if(isPixel){a=0;e=PXANGLE}
 target={x,y,z,w:max(w,h*ratio),a,e};needsPaint=true
}
function jump(k,immediate=false){
 if(!stops[k])return false;trackingVehicle='';
 selectedScene='';endTour();unfollow();closeSide();setZone(k);fit(stops[k]);if(immediate)cam={...target};
 if(!immediate&&k!==0)tell(stops[k][0],1.3);return true
}
function tourStep(i){
 tour=i%itinerary.length;tourAt=clockTime;
 const row=itinerary[tour];trackingVehicle='';setZone(stops.indexOf(row));fit(row);tell(row[0],2.2)
}
function toggleTour(){
 if(tour>=0){endTour();return}
 selectedScene='';paused=false;syncPlayback();unfollow();closeSide();press('tour',true);icon('tour','pause','Encerrar');tourStep(0)
}
function syncPlayback(){
 icon('pause',paused?'play':'pause');el('pause').setAttribute('aria-label',paused?'Retomar animações':'Pausar animações');
 el('mode').textContent=paused?'Em pausa':demo?'Simulação local':connection;el('status').firstElementChild.style.background=paused?'#ffce79':''
}
function followBot(k){
 const r=characters[k];if(!r)return false;
 detach();closeSide();follow=k;
 target={x:r.point[0],y:r.point[1],z:r.point[2],w:max(7.72,5.232*ratio),a:0,e:isPixel?PXANGLE:.591};
 el('dress').hidden=!!r.host;
 el('dress').textContent='Trocar fantasia · '+fantasias[r.suit].nome;
 el('card').hidden=false;el('who').textContent=r.name;el('role').textContent=r.family+' · '+r.role+(r.uid?' · '+r.temper+' · gosta de '+venues[r.likes][0]:'');el('doing').textContent=r.action;
 el('avatar').style.setProperty('--color',r.col);needsPaint=true;return true
}
function setSky(i){
 if(i%3===2&&curfew==null)curfew=simTime;
 if(i%3!==2&&curfew!=null){curfew=null;flyEpoch=simTime}
 sky=i%3;icon('light',['day','dusk','moon'][sky],['Dia','Entardecer','Noite'][sky]);
 el('light').setAttribute('aria-label','Iluminação · '+['Dia','Entardecer','Noite'][sky]);needsPaint=true
}
function toggleQuiet(){
 quiet=!quiet;document.body.classList.toggle('quiet',quiet);closeSide();resizeView()
}
function bindControls(){
 for(let i of [0,1,3,31,10,36,32,33,34,35,37,38,39,40,18,24,16,17,2,4,8,13,5,6,7,9,11,12,14,15,19,20,21,22,23,25,26,27,28,29,30]){
  const row=stops[i];
  const b=document.createElement('button');b.textContent=row[0];b.onclick=()=>jump(i);el('places').append(b);shortcuts[i]=b
 }
 rebuildCast();
 document.body.classList.toggle('pixel',isPixel);
 sceneChips();
 const groups=[['Geralt · praça e central',k=>/^g_/.test(k)&&[0,5].includes(estacoes.get(k).i)],['Clube',k=>estacoes.get(k)?.east&&estacoes.get(k).i===1],['Estúdio, laboratório e observatório',k=>estacoes.get(k)?.east&&[2,3,4].includes(estacoes.get(k).i)],['Escritório BSPA',k=>k.startsWith('b_')],['Cidade e parque',k=>!estacoes.has(k)]];
 for(let [title,keep] of groups){
  const name=document.createElement('strong');name.textContent=title;el('sceneList').append(name);
  for(const k of ['g_jokenpo','g_entrega','wheel',...acts.filter(k=>!['g_jokenpo','g_entrega','wheel'].includes(k))].filter(keep)){
  if(specialsMenu[k])continue;const b=document.createElement('button');b.textContent=venues[k][0];b.onclick=()=>watch(k);el('sceneList').append(b)
  }
 }
 el('findBot').addEventListener('input',filterRoster);doIt('watch',()=>pane('scenes','watch'));doIt('closeScene',closeSide);
 doIt('dress',()=>{const r=characters[follow];if(!r||r.host)return;r.suit=(r.suit+1)%60;el('dress').textContent='Trocar fantasia · '+fantasias[r.suit].nome;needsPaint=true});
 if(isPixel){el('quality').hidden=false;press('quality',true);doIt('quality',()=>{highRes=!highRes;el('quality').textContent=highRes?'HD':'Retrô';press('quality',highRes);needsPaint=true;tell(highRes?'Desenho em alta definição':'Pixel art original')})}
 doIt('addNode',()=>{if(!demo)return;let name=window.prompt('Função do novo nódulo do Geralt','Nova memória');if(name)expand(name,true,true)});
 for(const [id,bot] of [['addProject',false],['addBot',true]])doIt(id,()=>{
  if(!demo)return;let title=window.prompt(bot?'Nome do bot de teste':'Nome do projeto de teste',(bot?'Bot ':'Projeto ')+(seq+1));if(title!==null)expand(title,bot)
 });
 for(const [id,k,text] of [['in','plus'],['out','minus'],['left','left'],['right','right'],['home','home'],['tour','tour','Passeio'],['names','names','Nomes'],['talk','talk','Falas'],['help','help'],['full','full'],['clean','clean'],['restore','clean'],['hidePeople','close'],['hideHelp','close'],['unfollow','close']])icon(id,k,text);
 syncPlayback();setSky(0);
 doIt('light',()=>setSky(sky+1));doIt('roster',()=>pane('people','roster'));doIt('help',()=>pane('instructions','help'));
 for(const id of ['hidePeople','hideHelp'])doIt(id,closeSide);
 for(const id of ['home','logo'])doIt(id,()=>jump(0));
 doIt('unfollow',()=>unfollow());doIt('tour',toggleTour);
 doIt('pause',()=>{paused=!paused;syncPlayback();needsPaint=true});
 doIt('names',()=>{names=!names;press('names',names);needsPaint=true});
 doIt('talk',()=>{talking=!talking;press('talk',talking);needsPaint=true});
 doIt('in',()=>zoom(.756));doIt('out',()=>zoom(1.323));doIt('left',()=>rotate(-PI/6));doIt('right',()=>rotate(PI/6));
 doIt('clean',toggleQuiet);doIt('restore',toggleQuiet);
 doIt('full',async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else toggleQuiet()}
  catch(e){tell('Tela cheia indisponível. Use H para ocultar os menus.')}
 })
}
function pointerLoc(e){
 const r=screenEl.getBoundingClientRect();
 return [(e.clientX-r.left)*sw/(r.width||sw),(e.clientY-r.top)*sh/(r.height||sh)]
}
function pan(dx,dy){
 // A projeção é ortográfica. A mesma distância em tela desloca a cena
 // nos dois sentidos mesmo quando a câmera 3D já foi girada.
 const v=target.w/sw,u=dy/max(.17,sin(target.e)),turn=target.a;
 const margin=min(28,target.w*.1);
 target.x=sat(target.x-v*(dx*cos(turn)+u*sin(turn)),-180-margin,180+margin);
 target.z=sat(target.z-v*(-dx*sin(turn)+u*cos(turn)),cityTop()-19-margin,86+margin);
 needsPaint=true
}
function takeCamera(){
 // Na primeira amostra do arrasto, partir da vista exibida. Cancela também
 // a transição de uma visita ou de um veículo antes de calcular o delta.
 if(cam.w)target={...cam};
 detach()
}
function syncPan(){
 // Responde inclusive se o gesto terminar antes da próxima animação.
 if(cam.w){Object.assign(cam,target);needsPaint=true}
}

function zoom(f,x=sw*.5,y=sh*.5){
 detach(true);const old=target.w;target.w=sat(old*f,3.47,max(365,ratio*(109-cityTop())));
 if(follow<0)pan((x-sw*.5)*(1-old/target.w),(y-sh*.5)*(1-old/target.w))
}
function rotate(a,b=0){if(isPixel)return;detach(true);target.a=shortest(target.a+a);target.e=sat(target.e+b,.225,1.465)}
function hit(x,y){
 let best=-1,minD=Infinity;
 for(let r of characters){
  const p=overlays[r.id].xy,d=hypot(x-p[0],(y-p[1])*.82);
  if(!r.last?.hidden&&d<max(12,sw/cam.w*.85)&&d<minD){best=r.id;minD=d}
 }
 if(best>=0){followBot(best);return}
 for(let j=1;j<stops.length;j++){
  const [,px,py,pz,w,h]=stops[j],p=screen([px,py,pz],viewM,sw,sh);
  let v=hypot((x-p[0])/(w*.56),(y-p[1])/(h*.53))*cam.w/sw;
  if(v<1.17&&v<minD){best=j;minD=v}
 }
 if(best>=0&&best!==zone)jump(best);else zoom(.585,x,y)
}
function bindMotion(){
 const c=screenEl;
 c.addEventListener('contextmenu',e=>e.preventDefault());
 c.addEventListener('dragstart',e=>e.preventDefault());
 function wheel(e){
  e.preventDefault();
  if(!e.ctrlKey&&(Math.abs(e.deltaX||0)>Math.abs(e.deltaY||0)||e.shiftKey)){
   detach();let k=e.deltaMode===1?16:e.deltaMode===2?sw:1;
   pan(-(e.deltaX||e.deltaY)*k,0);syncPan();return
  }
  zoom(Math.exp(sat(e.deltaY*(e.deltaMode? .035:.00137),-.475,.475)),...pointerLoc(e))
 }
 function down(e){
  closeSide();
  if(e.cancelable)e.preventDefault();
  try{c.setPointerCapture(e.pointerId)}catch{}
  const p=pointerLoc(e),tag=e.target!==c&&typeof e.target?.onclick==='function'?e.target:null;
  touches.set(e.pointerId,{p,start:p,tag,drag:false,orbit:!isPixel&&(e.button===2||!!e.shiftKey)});
  if(touches.size===2){takeCamera();for(let v of touches.values())v.drag=true}
 }
 function move(e){
  const it=touches.get(e.pointerId);if(!it)return;
  if(e.cancelable)e.preventDefault();
  const p=pointerLoc(e),[x,y]=it.p,dx=p[0]-x,dy=p[1]-y;
  if(!it.drag){
   if(hypot(p[0]-it.start[0],p[1]-it.start[1])<3)return;
   takeCamera();it.drag=true
  }
  if(touches.size>1){
   const other=Array.from(touches.values()).find(q=>q!==it).p;
   const ax=x-other[0],ay=y-other[1],bx=ax+dx,by=ay+dy;
   zoom(max(8,hypot(ax,ay))/max(8,hypot(bx,by)),(x+other[0])/2,(y+other[1])/2);
   rotate(shortest(atan2(by,bx)-atan2(ay,ax)));pan(dx*.5,dy*.5)
  }else if(it.orbit)rotate(-dx*.008,dy*.006);else pan(dx,dy);
  it.p=p;syncPan()
 }
 function up(e){
  const it=touches.get(e.pointerId);if(!it)return;
  const p=pointerLoc(e);
  if(p[0]!==it.p[0]||p[1]!==it.p[1])move(e);
  touches.delete(e.pointerId);
  if(!it.drag&&!it.orbit&&viewM){if(it.tag)it.tag.onclick();else hit(...p)}
 }
 const cancel=e=>touches.delete(e.pointerId);
 for(const node of [c,el('over')]){
  node.addEventListener('wheel',wheel,{passive:false});
  node.addEventListener('pointerdown',down);
  node.addEventListener('pointermove',move);
  node.addEventListener('pointerup',up);
  node.addEventListener('pointercancel',cancel)
 }
 // A etiqueta pode desaparecer durante a captura. O clique já foi tratado
 // acima e só é emitido por toque curto, nunca ao soltar um arrasto.
 el('over').addEventListener('click',e=>{if(e.detail){e.preventDefault();e.stopImmediatePropagation()}},true);
 c.addEventListener('lostpointercapture',cancel);
 window.addEventListener('pointerup',up);
 window.addEventListener('pointercancel',cancel);
 window.addEventListener('pointermove',e=>{if(touches.has(e.pointerId)&&e.target!==c&&e.target?.parentNode!==el('over'))move(e)});

 window.addEventListener('blur',()=>{touches.clear();keys.clear()});
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.target===el('findBot')&&e.key!=='Escape')return;
  const k=e.key.toLowerCase();
  if(k==='escape'){
   if(quiet)toggleQuiet();else if(!el('people').hidden||!el('instructions').hidden||!el('scenes').hidden)closeSide();else if(follow>=0)unfollow();else jump(0);return
  }
  const commands={m:'home',f:'talk',n:'names',' ':'pause',h:'clean',q:'left',e:'right','+':'in','=':'in','-':'out'};
  if(k in commands){e.preventDefault();if(!e.repeat||'qe+-='.includes(k))el(commands[k]).click()}
  if(k.startsWith('arrow')){e.preventDefault();keys.add(k)}
 });
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
 window.addEventListener('resize',resizeView);
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{
  if(stageEl.clientWidth!==sw||stageEl.clientHeight!==sh)resizeView()
 }).observe(stageEl)
}

function updateLabels(){
 updatePlaces();const used=[];
 for(let r of characters){
  const o=overlays[r.id],{tag,bubble}=o;
  o.xy=screen(r.point,viewM,sw,sh);let [x,y]=screen(r.label,viewM,sw,sh);
  const visible=!r.last?.hidden&&x>0&&x<sw&&y>-32&&y<sh-6;
  tag.hidden=!names||!visible||quiet;
  bubble.hidden=!talking||!r.speech||!visible||quiet||cam.w>39||used.some(([u,v])=>abs(u-x)<151&&abs(v-y)<42);
  if(tag.hidden&&bubble.hidden)continue;
  let w=24+r.name.length*7;x=sat(x,w/2+3,sw-w/2-3);y=max(28,y);
  if(!tag.hidden){
   if(used.some(([u,v,rw])=>abs(u-x)<.5*(w+rw)&&abs(v-y)<21))y=max(23,y-24);
   if(used.some(([u,v,rw])=>abs(u-x)<.5*(w+rw)&&abs(v-y)<21))tag.hidden=true;
   else{
    used.push([x,y,w]);tag.style.transform=`translate(${round(x)}px,${round(y)}px) translate(-50%,-100%)`;
    y-=24
   }
  }
  if(!bubble.hidden){
   used.push([x,y,155]);if(bubble.textContent!==r.speech)bubble.textContent=r.speech;
   const margin=min(121,sw*.435);x=sat(x,margin,sw-margin);
   if(!tag.hidden&&y<34)tag.hidden=true;
   bubble.style.transform=`translate(${round(x)}px,${max(bubble.offsetHeight+7,round(y))}px) translate(-50%,-100%)`
  }
 }
}
function resizeView(){
 sw=max(1,stageEl.clientWidth);sh=max(1,stageEl.clientHeight);ratio=sw/sh;
 limit=min(window.devicePixelRatio||1,2.15,sqrt(3300000/(sw*sh)));
 if(zone>=0)fit(stops[zone]);else if(tour>=0)fit(itinerary[tour]);else if(cam.w)target.w*=max(1,ratio)/max(1,savedAspect);
 savedAspect=ratio;needsPaint=true;res=limit
}
function frame(ms){
 const delta=last>0?(ms-last)*.001:0,dt=sat(delta,0,.087);last=ms;
 clockTime+=dt;
 if(!paused)simTime+=dt;
 if(noticeUntil&&clockTime>noticeUntil){el('notice').classList.remove('on');noticeUntil=0}
 if(keys.size){
  detach();let d=sw*dt*.524;
  pan(d*(keys.has('arrowleft')-keys.has('arrowright')),d*(keys.has('arrowup')-keys.has('arrowdown')))
 }
 if(tour>=0&&!paused){
  const step=clockTime-tourAt;
  if(step>6.2)tourStep(tour+1);
  else if(!reduced&&!isPixel)target.a=itinerary[tour][7]+.198*(step/6.2-.5)
 }else if(tour>=0)tourAt+=dt;
 const d=abs(cam.x-target.x)+abs(cam.z-target.z)+abs(cam.y-target.y)+abs(cam.w-target.w)+abs(shortest(target.a-cam.a))+abs(cam.e-target.e)+abs(lightVal-sky);
 if(!paused||d>.00045||needsPaint){
  observer={...cam,ratio};if(!paused||first||needsPaint)animate(simTime);
  if(castAt!==castVersion)rebuildCast();
  if(trackingVehicle)vehicleCam();else if(selectedScene)sceneCamera();
  if(follow>=0){
   const r=characters[follow];if(!r.host&&el('dress').textContent!=='Trocar fantasia · '+fantasias[r.suit].nome)el('dress').textContent='Trocar fantasia · '+fantasias[r.suit].nome;[target.x,target.y,target.z]=r.point;
   if(el('doing').textContent!==r.action)el('doing').textContent=r.action
  }
  const k=reduced||first?1:1-Math.exp(-dt*(tour>=0?2.76:touches.size?24:8.88));
  for(let name of ['x','y','z','w','e'])cam[name]=lerp(cam[name],target[name],k);
  cam.a=shortest(cam.a+shortest(target.a-cam.a)*k);
  lightVal=lerp(lightVal,sky,k);
  if(!paused&&delta>.047){slow++;fast=0}else if(!paused&&delta>0&&delta<.021){fast++;slow=0}else{slow=fast=0}
  if(!isPixel&&slow>45){res=max(min(limit,.745),res*.866);slow=0}
  if(fast>175){res=min(limit,res*1.111);fast=0}
  drawable.resize(max(1,round(sw*res)),max(1,round(sh*res)));
  viewM=drawable.paint(cam,simTime,lightVal);updateLabels();showInfo();
  if(first){el('loading').hidden=true;first=false}
  needsPaint=false
 }
 requestAnimationFrame(loop)
}
function fail(err){
 console.error(err);const p=el('loading');p.hidden=false;
 p.firstElementChild.textContent=isPixel?'O 2D não iniciou':'O 3D não iniciou';
 p.lastElementChild.textContent=isPixel?String(err.message||err):'Abra o HTML baixado em uma janela do Chrome, Edge ou Firefox com WebGL 2 e aceleração gráfica disponíveis. Detalhe técnico · '+String(err.message||err).slice(0,330)
}
function loop(ms){try{frame(ms)}catch(err){fail(err)}}
function setup(){
 const g=isPixel?null:screenEl.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 if(!isPixel&&!g)throw Error('WebGL 2 indisponível');
 buildCity();animate(simTime);drawable=isPixel?new PixelCity(screenEl):new Motor(screenEl,g,min(g.getParameter(g.MAX_TEXTURE_SIZE),innerWidth<720?1536:2048));
 bindControls();bindMotion();resizeView();jump(0,true);
 screenEl.addEventListener('webglcontextlost',e=>{e.preventDefault();fail(Error('O contexto gráfico foi interrompido.'))});
 screenEl.addEventListener('webglcontextrestored',()=>{drawable=new Motor(screenEl,g);first=needsPaint=true});
 // API no mesmo documento. O integrador envia dados próprios e controla a câmera.
 window.CidadeRobos=window[isPixel?'MundoDosRobos2D':'MundoDosRobos3D']=Object.freeze({
  versao:'4.0.0',atividades:()=>[...acts,...Object.keys(specialsMenu).filter(k=>!acts.includes(k))].map(id=>({id,nome:specialsMenu[id]||venues[id][0]})),snapshot,ligar,
  voos:()=>allFlights(simTime),placares:()=>JSON.parse(JSON.stringify(matchInfo)),
  moradores:()=>locals.map(r=>({id:r.uid,nome:r.nick,emprego:r.job||null,atividade:r.action,partidas:r.played,compras:r.purchases||0,afinidades:{...r.friends},preferencia:venues[r.likes][0],noOnibus:!!r.last?.hidden})),
  contratacoes:()=>newJobs.map(j=>({...j})),simularNodulo:n=>expand(n,true,true),
  paradas:()=>stations.map(s=>s.stop),
  cena:watch,simular:expand,
  salas:()=>[...halls.values()].map(h=>({titulo:h.title,bot:h.bot,posicao:[h.x,h.z],lotes:h.slots.length,mesas:h.mesas.length})),
  listar:()=>characters.map(({id,name,role,family,action,point})=>({id,nome:name,funcao:role,grupo:family,atividade:action,posicao:[...point]})),
  areas:()=>stops.map(x=>x[0]),
  visitar:area=>jump(typeof area==='number'?area:stops.findIndex(x=>x[0]===area)),
  seguir:who=>followBot(typeof who==='number'?who:characters.findIndex(x=>x.name===who)),
  soltar:unfollow,
  luz:n=>{if(![0,1,2].includes(n))return false;setSky(n);return true},
  pausar:(valor=true)=>{paused=!!valor;syncPlayback();needsPaint=true},
  evento(evt){
   if(!evt)return false;
   const r=typeof evt.id==='number'?characters[evt.id]:characters.find(x=>x.key===evt.id||x.name===evt.nome);
   if(!r)return false;
   const dur=Number(evt.segundos);
   clients.set(r.key,{text:String(evt.fala||'').slice(0,96),action:String(evt.atividade||'').slice(0,96),
    emotion:['calmo','feliz','triste','bravo'].includes(evt.emocao)?evt.emocao:'',
    until:simTime+sat(Number.isFinite(dur)?dur:6,1,120)});
   if(evt.focar)followBot(r.id);needsPaint=true;return true
  }
 });
 ingest();requestAnimationFrame(loop)
}
try{
 if(isPixel&&typeof Image!=='undefined'){
  const img=new Image();img.onload=()=>{atlasGeralt=img;try{setup()}catch(err){fail(err)}};img.onerror=()=>fail(Error('Não foi possível carregar a arte incorporada.'));img.src=G.atlasURL
 }else setup()
}catch(err){fail(err)}

