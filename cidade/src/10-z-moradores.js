// Identidade do habitante independe do ID de trabalho recebido do aplicativo.
const nomesLocais='Pipoca Tico Amora Sol Zeca Mimo Luz Jujuba Pingo Panda Lua Farofa Bento Fubá Luma Milo Nilo Gabi Lola Tito Mel Café Caju Aurora Ravi Frida Pitanga Tina Jade Bento-02 Duda Yara Kiko Rafa Trufa Nani Flora Chico Kira Bia Yuki Tom Maia Sushi Vivi Cora Açaí Mavi Theo-B Lia Noel Nala Max Paçoca Lulu Dino Juca Joca Kadu Maya Malu Dino-B Estela Abel Kiwi Cacau Capri Bidu Roni Igor Amélia Hermes Liz Aki Otto Dalva Sushi-B Guto Lara Ruan Vini Zizi Fifi Nori Íris Koda Joia Nuno Romeu Davi Zuri Joni Tito-B Kika Apolo Pérola Nino Mel-B Tina-B Mirtilo Mila Paco Lili Naná Oli Pato Pixel Algodão Bento-Luz Foca Alex Dori Tito-Sol Nina Pétala Kaká Lino Balu Jasmim Figo Aline Atena'.split(' ');
const hobbies=['g_golfe','g_sinuca','g_arcade','mall','zoo','pool','g_banda','g_tenis','jump','g_karaoke','arcade','b_sofa','slide','pets','coaster','bakery','b_controles','g_closet','b_bolinha','g_pula','g_quimica','g_cartas','g_cinema','g_console','g_drone','b_recepcao','g_ritmo','b_cafe','game','wheel','pony','dance','golf','g_treino','g_missao','rps','closet','g_mirante','g_podcast','b_jogo'];
const locals=[],specials=[],incoming=[],newJobs=[],memoryWork=new Map();
const regular=acts.filter(k=>!['foot','tennis','g_poker','g_entrega','delivery'].includes(k));
let changeAt=8,subIndex=0,peopleTime=0,pokerStart=0,showTown='',addedRole=0;
function resident(i){
 const key='morador-'+(i+1),skin=5+i%15,hue=['#eb574d','#1fa7cf','#fa9a42','#926fe2','#e95ea4','#23996b','#eeb731','#506fd9','#a36954','#0caaaa'][i%10];
 const r=ident({name:nomesLocais[i]||'Nino '+(i+1),key,family:'Moradores',role:'Morador',id:0,col:hue,look:i%3?'m':'f',status:'idle',token:roster[skin][3],bot:true},skin);
 Object.assign(r,{uid:key,nick:r.name,baseColor:hue,homeSkin:skin,suit:i%3===0?i*13%54:54+floor(i/3+i%3*2)%6,likes:hobbies[(i*23)%hobbies.length],temper:['curioso','brincalhão','tranquilo','competitivo'][i%4],friends:{},played:0,wins:0});
 locals.push(r);return r
}
for(let i=0;i<120;i++)resident(i);
function attachResidents(){
 for(const r of locals)if(!r.job&&!characters.includes(r))characters.push(r);
 characters.forEach((r,id)=>r.id=id);castVersion++
}
function placeExtras(t,focus=''){
 requests.clear();incoming.length=0;specials.length=0;
 changeAt=t+8;subIndex=0;matchEpoch=pokerStart=peopleTime=t;busEpoch=t+4;showTown=focus;
 let list=locals.filter(r=>!r.job);while(list.length<106){let r=resident(locals.length);list.push(r)}
 attachResidents();
 for(let r of locals)r.solo=null;
 for(let r of list){r.from=null;r.rest=null;r.returning=null;r.last=null;r.freeAt=0}
 let taken=new Set(sessions.map(q=>q.kind));
 futebol=null;for(let r of list)r.leftFC=0;
 for(let [kind,n] of [['foot',38],['tennis',24],['pesca',8],['g_poker',4]])for(let j=0;j<n;j++){
  let r=list.shift();specials.push({kind,seat:j,r})
 }
 // Uma reserva de cada time fica pronta junto à linha central.
 for(let squad of [0,1])incoming.push({squad,r:list.pop(),ready:true});
 const pick=()=>list.shift();
 // Os primeiros passageiros já estão junto aos pontos na abertura.
 let lines=[['g_karaoke',0],['b_espelho',4],['g_serie',6]];
 for(let [key,idx] of lines){
  if(taken.has(key))continue;
  let q=placeJob(key,[pick(),pick()],t,2);q.last=q.pair.map((r,k)=>atCurb(stations[idx],1.8,.18+1.29*k));q.origins=['rua','rua'];q.forceBus=true;
  q.toStart=true;taken.add(key)
 }
 for(let key of [...hobbies,...regular]){
  if(list.length<2||taken.has(key))continue;
  let q=placeJob(key,[pick(),pick()],t-roll()*4,1+floor(roll()*40));
  taken.add(key)
 }
 for(let r of list)r.rest=motion(-1+roll()*5,.237,9+roll()*2,0,'talk')
}
function available(r){
 return !busy(r)&&!r.returning&&!r.solo&&!specials.some(s=>s.r===r)&&!incoming.some(s=>s.r===r)&&!sessions.some(q=>q.pair.includes(r))
}
function hire(id,name,role,groupName,desk,now,isBot){
 let elig=locals.filter(r=>!r.solo&&!r.job&&!specials.some(s=>s.r===r)&&!incoming.some(s=>s.r===r)&&!r.last?.hidden&&!r.last?.local&&!['swim','ride','dive','throw','block','float'].includes(r.last?.pose)
  &&(!r.last||!nav.hard[nav.idx(r.last.x,r.last.z)])
  &&!sessions.some(q=>q.pair.includes(r)&&(q.time<0||['pool','slide',...riding].includes(q.kind))));
 let r=elig.find(available)||elig.find(r=>!sessions.some(q=>q.pair.includes(r)&&q.time<0))||elig[0];
 if(!r){
   r=locals.find(v=>!v.solo&&!v.job&&!specials.some(s=>s.r===v)&&!incoming.some(s=>s.r===v)&&v.last?.local&&v.last.east&&!v.last.hidden&&!sessions.some(q=>q.pair.includes(v)&&q.time<0));
   if(!r){r=resident(locals.length);r.last=motion(-3,.23,8,0)}
  }
 const active=sessions.find(q=>q.pair.includes(r));
 if(active)release(active,now);
 r.shiftUntil=Infinity;r.job=id;r.key=id;r.role=role;r.family=groupName;r.jobTitle=name;r.desk=desk;r.status='working';r.bot=isBot;r.name=r.nick;r.rest=null;
 const from=r.last||motion(2.1,.23,8.38,0);
 r.returning={at:now,route:makePath('rua',from,'desk',desk,0,r)};
 if(!characters.includes(r))characters.push(r);
 newJobs.unshift({id,nome:r.nick,cargo:role,familia:groupName,morador:r.uid});newJobs.length=min(32,newJobs.length);
 return r
}
function releaseJob(r){
 Object.assign(r,{job:null,key:r.uid,status:'idle',name:r.nick,role:'Morador',bot:true,family:'Moradores',col:r.baseColor,skin:r.homeSkin,rest:r.last,desk:null,returning:null})
}
function release(q,t){
 for(let [k,r] of q.pair.entries()){
  r.rest=q.last[k]||r.last||r.desk;r.from=q.kind;r.freeAt=t+.3;
  if(q.time>0){
   let friend=q.pair[1-k],nick=friend.uid||friend.key;
   r.friends??={};r.friends[nick]=(r.friends[nick]||0)+1;
   r.played=(r.played||0)+1;r.previous=q.kind;if(r.last?.mood==='feliz')r.wins=(r.wins||0)+1
  }
 }
 sessions=sessions.filter(a=>a!==q)
}
function dispatch(t){
 const occupied=new Set([...sessions.flatMap(q=>q.pair),...specials.map(x=>x.r),...incoming.map(x=>x.r)]);
 let ready=characters.filter(r=>!r.solo&&!occupied.has(r)&&!busy(r)&&!r.returning&&t>=(r.freeAt||0)&&(r.rest||r.desk));
 if(!ready.length)return;
 if(t>=changeAt&&specials.length&&ready.length){
  let spot=specials[(subIndex*31)%specials.length];subIndex++;changeAt=t+3.9;
  if(spot.kind==='foot'&&spot.seat<22){
   // Nunca traçar uma rota até um atleta em movimento.
   const squad=ladoFC(spot.seat);
   if(!bancoFC(squad)){
    const r=ready.find(r=>r.uid&&!r.job&&r.leftFC!==futebol.n);
    if(r){
     const route=makePath(r.from||'desk',r.rest||r.desk,'troca',abrigoFC(squad),0,r);
     if(!route.blocked){
      incoming.push({squad,r,route,t,ready:false});ready=ready.filter(x=>x!==r)
     }
    }
   }
  }else if(spot.r.last&&!incoming.some(x=>x.spot===spot)){
   let r=ready.find(x=>!x.job&&x.uid)||ready.find(x=>demo&&!x.job);if(!r)return;
   let target=spot.r.last;
   // A substituição só acontece quando o novo participante chega.
   let route=makePath(r.from||'desk',r.rest||r.desk,'troca',target,0,r);
   if(!route.blocked){incoming.push({r,spot,route,t});ready=ready.filter(x=>x!==r)}
  }
 }
 let free=regular.filter(k=>!sessions.some(s=>s.kind===k));
 while(ready.length>=2&&free.length){
  let r=ready.shift(),idx=ready.findIndex(a=>!!r.uid!==!!a.uid||!!r.job!==!!a.job);
  if(idx<0)idx=floor(roll()*ready.length);
  let mate=ready.splice(idx,1)[0],pair=[r,mate];
  const positions=pair.map(a=>a.rest||a.desk);
  let kind=free.map(k=>{
   let [,x,z]=venues[k],d=positions.reduce((v,p)=>v+hypot(p.x-x,p.z-z),0);
   let bonus=pair.some(a=>a.likes===k)?22:0;
   return [k,roll()*66+(roll()<.16?.014:.179)*d-bonus+(pair.some(a=>a.previous===k)?80:0)-(outings[r.from]?.includes(k)?13:0)]
  }).sort((a,b)=>a[1]-b[1])[0][0];
  free=free.filter(a=>a!==kind);
  let q=placeJob(kind,pair,t,floor(roll()*100));
  q.origins=pair.map(a=>a.from||'desk');q.last=positions;
  reserve(q,kind,t);for(let a of pair)a.rest=null
 }
}
function occupy(t,locations){
 let time=max(0,t-matchEpoch),parts={foot:playSport('foot',time),tennis:playSport('tennis',time),pesca:fishers(max(0,t-peopleTime)),g_poker:cardPlayers(max(0,t-pokerStart))};
 for(let v of [...incoming]){
  if(v.squad!==undefined){moverReservas(v,t,locations);continue}
  const {r,spot,route}=v;
  if(busy(r)){incoming.splice(incoming.indexOf(v),1);continue}
  const seconds=t-v.t,dist=route.len/route.speed;
  let target=parts[spot.kind][spot.seat];
  let p=onFoot(route,sat(seconds/max(.001,dist)));
  if(seconds>=dist){
   const h=v.dur??=(hypot(target.x-route.q.x,target.z-route.q.z)/3+.36),frac=sat((seconds-dist)/h);
   p={...between(route.q,target,frac),pose:'walk',step:t*12};
   if(frac===1){
    let out=spot.r;out.rest=target;out.from=spot.kind;out.freeAt=t+.21;out.previous=spot.kind;out.played=(out.played||0)+1;
    spot.r=r;incoming.splice(incoming.indexOf(v),1);continue
   }
  }
  p.action='A caminho da próxima atividade';locations.set(r,p)
 }
 for(let s of specials)locations.set(s.r,parts[s.kind][s.seat]);
}
let observer=null,observationWidth=0;
function showActor(p){
 if(!observer||observer.w>=126)return true;
 const margin=observer.w*.69*(1+1/max(.235,sin(observer.e))/max(.53,observer.ratio))+4;
 return abs(p.x-observer.x)<margin&&abs(p.z-observer.z)<margin
}
function surroundings(t){
 shipping(t);traffic(t);cityPets(t);
 for(let j=0;j<5;j++)airplane(flight(j,t),t);
}
function allFlights(t){
 return flightCodes.map((nome,i)=>{const f=flight(i,t);return {nome,tipo:i%2?'Executivo':'Comercial',estado:f.step,x:f.x,y:f.y,z:f.z}})
}
resetDemo();

