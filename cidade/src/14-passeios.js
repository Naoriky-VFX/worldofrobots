const visitas=[
 ['Aeroporto',0,1.4,-65.18,146,36,.819,0],
 ['Porto',-131.41,1.56,-10,39.6,28.4,.78,-.123],
 ['Marina',-130,.77,18.26,42.5,22.5,.842,0],
 ['Pesca oeste',-99.45,1.23,1.25,23,12.4,.724,.093],
 ['Pesca leste',99.45,1.23,1.25,23,12.4,.724,-.093],
 ['Circular',24.7,.891,13,13.6,8.633,.858,3.075],
 ['Futebol',-52.9,1.11,25.86,17.9,12.43,.805,0],
 ['Vôlei',-38.76,1.11,28.75,17.9,12.43,.805,0],
 ['Hangares',-27,2.34,-75.487,49,16,.498,-.072],
 ['Oceano',44,.28,72,55,21,.679,0]
];
const specialsMenu={air:'Voo comercial',private:'Jato particular',bus:'Viagem de ônibus',porto:'Petroleiro no cais',mar:'Passeio de iate',pesca:'Pesca em grupo',leste:'Pesca leste',foot:'Futebol 11 × 11',tennis:'Vôlei 6 × 6',g_poker:'Pôquer a quatro',g_sinuca:'Sinuca',g_golfe:'Golfe do Clube',arcade:'Fliperama',mall:'Compras'};
let watchAt=0,trackingVehicle='',trackedBot=null;
function specialScene(k){
 if(!demo||!specialsMenu[k]||acts.includes(k))return false;
 detach();closeSide();paused=false;syncPlayback();watchAt=simTime;trackingVehicle=k;
 if(k==='air'||k==='private'){
  setSky(0);flyEpoch=simTime-(k==='air'?0:46);fit(stops[31])
 }else if(k==='bus'){
  resetDemo(simTime);trackedBot=sessions.find(q=>q.kind==='g_karaoke')?.pair[0];fit(stops[36])
 }else if(k==='porto'){seaStart=simTime-21;fit(stops[32])}
 else if(k==='mar'){seaStart=simTime-26;fit(stops[33])}
 else{peopleTime=simTime;fit(stops[k==='pesca'?34:35])}
 tell(specialsMenu[k]);return true
}
function vehicleCam(){
 const k=trackingVehicle;
 if(k==='air'||k==='private'){
  let f=flight(k==='air'?0:1,simTime);let w=f.y>1?45:32;
  fit(['',f.x,f.y+1.83,f.z,w,18,.627,-.219]);if(simTime-watchAt>=114)trackingVehicle=''
 }else if(k==='bus'&&trackedBot?.last){
  const p=trackedBot.last,elapsed=simTime-watchAt;
  const s=pulse(elapsed,10,15),e=.902-.264*s;
  fit(['',p.x,1.02,p.z,11.63,6.911,e,3.075*(1-s)]);
  if(!p.hidden&&simTime-watchAt>14&&p.action!=='Embarcando'&&p.action!=='Desembarcando em Estúdio'&&simTime-watchAt>52)trackingVehicle=''
 }
}
function showInfo(){
 let o=el('now'),u='',k=trackingVehicle||selectedScene,s=stops[zone]?.[0]||'';
 if(k==='air'||k==='private'||s==='Aeroporto'||s==='Hangares'){
  let n=k==='air'?0:k==='private'?1:flightCodes.findIndex((_,id)=>flight(id,simTime).step!=='No hangar');
  const hours=480+floor(ciclo(simTime-flyEpoch,334)*2);
  let clock=sky===2?'Noite':String(floor(hours/60)).padStart(2,'0')+':'+String(hours%60).padStart(2,'0');
  u=clock+'  ·  '+(n<0?'Pátio em repouso':(n%2?'Executivo ':'Datan ')+flightCodes[n]+'  ·  '+flight(n,simTime).step)
 }else if(k==='bus'&&trackedBot)u=trackedBot.name+'  ·  '+trackedBot.action;
 else if(s==='Esportes')u='Futebol   '+matchInfo.foot.score+'      •      Vôlei   '+matchInfo.tennis.score;
 else if(s==='Vôlei'||s==='Futebol'||k==='foot'||k==='tennis'||cam.w<24&&abs(cam.x-Campo.x)<6.1&&abs(cam.z-Campo.z)<6.4){
  let kind=s==='Vôlei'||k==='tennis'?'tennis':'foot',info=matchInfo[kind];u=kind==='foot'?info.texto:venues[kind][0]+'   '+info.score+'   ·   '+info.phase
 }else if(k==='g_poker'){
  let t=simTime-pokerStart,d=deal(floor(t/13.5));u='Pôquer   ·   '+(t%13.5>9.55?d.desc+'   ·   '+d.winners.map(i=>specials.filter(x=>x.kind==='g_poker')[i].r.name).join(' e '):'Quatro na mesa')
 }else if(['g_golfe','g_sinuca','g_arcade','arcade','golf','game','g_console','b_controles'].includes(k)){
  let q=sessions.find(q=>q.kind===k);if(q?.time>=0){
   let winner=q.last.findIndex(p=>p?.fx!==undefined&&p.mood==='feliz');
   u=venues[k][0]+'  ·  '+(winner>=0?q.pair[winner].name+' venceu':k==='g_golfe'||k==='golf'?q.pair[tacada(q.time).seat].name+' na tacada':'Partida em andamento')
  }
 }
 o.classList.toggle('partida',!!u&&u===matchInfo.foot?.texto);
 o.hidden=quiet||!u||follow>=0||clockTime<noticeUntil;
 if(o.textContent!==u)o.textContent=u
}
function sceneChips(){
 let label=document.createElement('strong');label.textContent='Destaques da cidade';el('sceneList').append(label);
 for(let [k,v] of Object.entries(specialsMenu)){
  let b=document.createElement('button');b.textContent=v;b.onclick=()=>watch(k);el('sceneList').append(b)
 }
}

