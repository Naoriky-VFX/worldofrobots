// A fila da cidade é apenas visual. As tarefas pertencem ao aplicativo de origem.
let sessions=[],demo=true,worldTime=0,castVersion=1,randomSeed=(Math.random()*4294967296)>>>0,seq=0,pendingView=null;
const roll=()=>{randomSeed=(Math.imul(randomSeed,1664525)+1013904223)>>>0;return randomSeed/4294967296};
const original=[
 ['pool',1,10,1.8],['coaster',8,16,3.48],['wheel',3,7,9.25],['g_pista',13,11,3.12],['g_banda',2,15,3.42],['b_cafe',5,4,2.5],['g_planetario',14,21,6.15],['g_console',9,6,1.3],['b_sofa',18,20,4.15],['g_jokenpo',22,17,.65],['g_montagem',12,19,1.35]
];
function workSeat(r,t){
 return {...r.desk,pose:r.status==='offline'?'sleep':r.status==='waiting'?'wait':'type',sit:true,look:.14*sin(t*1.621+r.id),action:stateName(r)}
}
const stateName=r=>({working:'Trabalhando',shell:'Executando comando',done:'Tarefa concluída',waiting:'Aguardando',offline:'Desconectado',idle:'Livre'}[r.status]||'No posto');
const busy=r=>r.status&&r.status!=='done'&&r.status!=='idle';
function placeJob(kind,pair,start,n=0){
 const q={kind,pair,start,n,paths:[],last:[],time:0};sessions.push(q);return q
}
function resetDemo(t=0,focus=''){
 if(!demo)return false;
 sessions=[];
 if(['foot','tennis','g_poker'].includes(focus))focus='';
 const cast=original.map(row=>row.slice());
 if(focus==='delivery'||focus==='g_entrega'){cast[9][1]=5;cast[9][2]=9;cast[5][1]=22;cast[7][1]=17}
 for(let [kind,a,b,offset] of cast){
  const key=focus&&!original.some(v=>v[0]===focus)&&kind==='g_jokenpo'?focus:kind;
  placeJob(key,[characters[a],characters[b]],t-(focus===key?0:offset),floor(roll()*97))
 }
 if(focus==='g_entrega'&&nav){
  const q=sessions.find(z=>z.kind==='g_entrega');
  q.last=[atSite('b_cafe',0,0,0),atSite('g_entrega',0,1,0)];
  q.origins=['b_cafe','g_entrega'];reserve(q,'g_entrega',t)
 }
 Object.assign(characters[0],{desk:motion(-39.715,.927,-32.102,PI,'type'),status:'working'});
 placeExtras(t,focus);return true
}
// Inicialização após carregar os moradores.
function itineraryFor(from,p,to,q,k){return publicRoute(from,p,to,q,k)}
function makePath(from,p,to,q,k,r){
 const planned=itineraryFor(from,p,to,q,k),points=planned||[[p.x,p.y,p.z]],lengths=[0];if(points.length<2)points.push(points[0]);
 for(let j=1;j<points.length;j++)lengths.push(lengths[j-1]+hypot(...add(points[j],mul(points[j-1],-1))));
 return {p,q,points,lengths,from,blocked:!planned,len:lengths.at(-1),speed:3.61+.325*sin(r.skin*1.947),to}
}
function onFoot(path,progress){
 const {len,points,lengths,p,q}=path;
 if(path.blocked)return {...p,action:'Aguardando caminho livre'};
 let dist=sat(progress)*len,j=1;
 while(j<points.length-1&&lengths[j]<dist)j++;
 let v=lerp3(points[j-1],points[j],sat((dist-lengths[j-1])/max(.001,lengths[j]-lengths[j-1])));
 const yaw=j=>atan2(points[j][0]-points[j-1][0],points[j][2]-points[j-1][2]);
 let a=yaw(j);
 if(j<points.length-1){let d=yaw(j+1)-a;a+=atan2(sin(d),cos(d))*pulse(dist-lengths[j],-.57,0)}
 let out=motion(...v,a,'walk',{step:dist*5.021,action:path.to==='desk'?'Voltando ao trabalho':path.to==='rua'?'Indo para a parada':path.to==='troca'?'Entrando no jogo':'A caminho de '+venues[path.to]?.[0]});
 if(dist<.581)out=between(p,out,dist/.581);
 if(len-dist<.634)out=between(out,q,1-(len-dist)/.634);
 return out
}
const outings={pool:['bar','rest','golf'],slide:['rest','bar'],wheel:['pony','rps','coaster'],coaster:['pool','wheel','pony'],pony:['coaster','pool','wheel'],dance:['arcade','jump','game'],jump:['dance','ping'],rps:['pets','closet','wheel'],foot:['tennis','ping'],tennis:['foot','zoo'],ping:['jump','dance'],lab:['club','arena','study'],zoo:['bakery','mall'],pets:['closet','rps'],closet:['bakery','dance'],bar:['pool','slide'],game:['dance','ping'],golf:['pool','slide'],bakery:['mall','closet'],club:['arena','sky'],arena:['study','lab']};
function reserve(q,kind,t,prev=q.kind){
 q.kind=kind;q.sales=[];q.n++;q.paths=q.pair.map((r,k)=>{
  let from=q.origins?.[k]||prev,p=q.last[k]||r.desk,dest=doing(kind,0,k,q.n);
  return (kind!=='g_entrega'&&busLink(r,from,p,kind,dest,t,k,q.forceBus))||makePath(from,p,kind,dest,k,r)
 });q.origins=null;q.forceBus=false;
 q.leave=t;q.start=q.paths.some(path=>path.blocked)?Infinity:t+max(...q.paths.map(a=>a.len/a.speed));q.time=0;q.atRevision=revision
}
function goHome(q,t){
 for(let [j,r] of q.pair.entries()){
  const path=q.paths[j];
  // A dupla se separa. Só quem está embarcando ou em trânsito conclui
  // a viagem. O colega a pé pode voltar para o posto imediatamente.
  if(path?.transit&&t<path.end&&t>=path.depart-.95){
   r.solo=path;r.rest=null;r.from=null;continue
  }
  if(path?.transit&&t<path.depart-.95)requests.delete(r);
  if(!r.desk){r.rest=q.last[j]||r.last;r.from=q.kind;r.freeAt=t+.3;continue}
  const last=q.last[j]||r.desk;
  let route;
  // Se uma nova tarefa chegar no meio de uma caminhada, o caminho seguro
  // de volta começa pelo trecho já percorrido até a última porta.
  if(t<q.start&&path&&(!path.transit||t<path.signal)){
   const old=path.transit?path.head:path,walked=min(old.len,max(0,t-q.leave)*old.speed);
   const head=old.points.filter((_,i)=>old.lengths[i]<walked).reverse();
   const back=makePath(old.from||'retorno',old.p,'desk',r.desk,j,r);
   const points=[[last.x,last.y,last.z],...head,...back.points],lengths=[0];
   for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+hypot(...add(points[i],mul(points[i-1],-1))));
   route={...back,p:last,points,lengths,len:lengths.at(-1)}
  }else route=makePath(path?.transit&&t<path.depart?'rua':q.kind,last,'desk',r.desk,j,r);
  r.returning={route,at:t};r.freeAt=t+route.len/route.speed+6
 }
 sessions=sessions.filter(v=>v!==q)
}
function localLand(name,bot=false,node=false){
 if(!demo)return false;
 const num=++seq,title=String(name||((bot?'Bot ':'Projeto ')+num)).trim().slice(0,39);
 const l=lotFor('local-'+num,title,bot);if(plotsChanged)buildCity();
 for(let j=0;j<(bot?1:3);j++){
  const id=(node?'bot:geralt:':'local:')+num+'-'+j;
  const r=hire(id,title,node?'Nódulo RNA · '+title:bot?'Bot de IA':roster[j][1],node?'Geralt':title,deskOf(l,j),worldTime,bot);
  r.shiftUntil=worldTime+112+roll()*27
 }
 attachResidents();return l
}
function deskOf(l,k){return motion(l.x+[-3.512,0,3.512][k%3],.491,l.z-1.397+3.631*floor(k/3),PI,'type',{sit:true})}
const plain=(s,d='')=>typeof s==='string'?s.replace(/[\r\n\t]/g,' ').trim().slice(0,56)||d:d;
const safeHex=(c,d)=>typeof c==='string'&&/^#[\da-f]{6}$/i.test(c)?c:d;
function team(a){
 if(Number.isInteger(a.equipe)&&a.equipe>=0&&a.equipe<5)return a.equipe;
 const key=plain(a.account).toLowerCase(),p=plain(a.provider).toLowerCase();
 return a.kind==='sub'||key.includes('bspa-aux')?3:key.includes('t4')||p==='opencode'||key.startsWith('opencode')?4:key.includes('t3')||p==='grok'||p==='antigravity'||key.startsWith('antigravity')?2:key.includes('t2')||p==='codex'?1:0
}
function liveSnapshot(snapshot){
 if(!snapshot||!Array.isArray(snapshot.rooms)||!Array.isArray(snapshot.agents))return false;
 const switched=demo;
 if(demo){sessions=[];clients.clear();characters.length=0;lots.length=0;halls.clear();demo=false;plotsChanged=true}
 const prev=new Map(characters.map(r=>[r.key,r])),families=new Map((Array.isArray(snapshot.familias)?snapshot.familias:[]).filter(f=>f&&f.tipo==='bot').map(f=>[f.roomId,f]));
 const byRoom=new Map(),keys=new Set,agents=[],used=new Map(),now=worldTime;
 for(const a of snapshot.agents){
  if(!a||typeof a.id!=='string'||keys.has(a.id))continue;
  keys.add(a.id);agents.push(a);const list=byRoom.get(a.roomId)||[];list.push(a);byRoom.set(a.roomId,list)
 }
 for(let r of locals)if(r.job&&!keys.has(r.job))releaseJob(r);
 const rooms=new Map(snapshot.rooms.filter(r=>r&&typeof r.id==='string').map(r=>[r.id,r]));
 for(const [id,list] of byRoom)if(!rooms.has(id))rooms.set(id,{id,name:'Equipe'});
 // (Mundo dos Robôs) Uma sala = um salão que cresce com a equipe (08-salao.js), sem "Nome · 2". Quem já tem lugar marcado
 // no prédio próprio (o Geralt no Império) não ganha lote, e sala sem ninguém não ocupa lote (o lote vazio fica sem nome).
 const geraltDe=a=>a.id.startsWith('bot:geralt:')?idsGeralt.indexOf(a.id.split(':')[2]):-1;
 const ehBot=id=>!!families.get(id)||String(id).startsWith('bot:')||!!byRoom.get(id)?.some(a=>a.familia&&a.familia!=='bspa');
 const pedidos=[];
 for(const e of salaoEquipes(rooms,byRoom,ehBot,a=>geraltDe(a)>=0)){
  const f=families.get(e.id),rm=rooms.get(e.id),title=plain(f?.nome,plain(rm.name,e.bot?'Bot':'Projeto'));
  const key=JSON.stringify([e.id,e.bot]);
  used.set(key,{bot:e.bot,title,cor:safeHex(f?.cor,''),team:e.time,campus:e.campus,semLote:!!e.semLote});
  if(!e.semLote)pedidos.push({key,bot:e.bot,lotes:salaoLotes(e.time.length),title,cor:safeHex(f?.cor,'')})
 }
 plantar(pedidos);
 const cast=[];
 for(const [key,o] of used){
  const hall=halls.get(key);
  [...o.team,...o.campus].forEach((a,k)=>{
   const ger=geraltDe(a);
   const h=ger>=0?ger+5:o.bot?5+k%17:team(a),base=roster[h];
   const m=hall&&hall.mesas[k%hall.mesas.length];
   let desk=ger>=0?campusSeat(true,G.postos[ger]):motion(m.x,.491,m.z,PI,'type',{sit:true});
   let r=prev.get(a.id)||memoryWork.get(a.id);
   if(r&&r.job!==a.id&&r.uid)r=null;
   if(!r&&ger<0&&(!switched||a.id.startsWith('bot:geralt:')))r=hire(a.id,a.name,a.funcao||'Agente',o.title,desk,now,o.bot);
   r??=ident({key:a.id,freeAt:now+3+k*.647},h);
   if(r.uid)memoryWork.set(a.id,r);
   if(r.desk&&(r.desk.x!==desk.x||r.desk.z!==desk.z)&&!sessions.some(q=>q.pair.includes(r))){
    r.returning={at:now,route:makePath('desk',r.last||r.desk,'desk',desk,k%2,r)}
   }
   Object.assign(r,{id:cast.length,name:plain(a.name,ger>=0||!o.bot?base[0]:'Robô'),family:o.title,role:plain(a.funcao||(o.bot?'':[a.role,a.title].filter(v=>typeof v==='string'&&v.trim()).join(' · ')),ger>=0||!o.bot?base[1]:'Bot de IA'),token:plain(a.objeto,ger>=0||!o.bot?base[3]:'nenhum'),col:safeHex(a.botCor,o.bot?safeHex(o.cor,base[2]):base[2]),bot:o.bot,look:a.look==='f'?'f':'m',status:plain(a.status,'idle'),desk});
   if(r.uid){r.jobTitle=r.name;r.name=r.nick+' · '+r.name}
   cast.push(r)
  })
 }
 const h=prev.get('anfitriao')||host();h.id=cast.length;h.desk=motion(-5.433,.188,5.201,.344,'stand');h.status='idle';cast.push(h);
 for(const q of [...sessions])if(q.pair.some(r=>!cast.includes(r)&&!r.uid))goHome(q,now);
 characters.length=0;for(const r of cast)characters.push(r);
 if(switched)placeExtras(now);else attachResidents();
 if(plotsChanged){
  buildCity();
  for(const r of cast)if(r.returning&&r.desk){
   const v=r.returning;
   if(v.at===now)r.returning={at:now,route:makePath('desk',v.route.p,'desk',r.desk,0,r)}
  }
 }
 return true
}
function animate(t){
 worldTime=t;if(plotsChanged)buildCity();batch=live;live.clear();poses.length=0;
 let times={wheel:0,coaster:0,pony:0},feed=0,pat=0;
 const locations=new Map();
 // A agenda de exemplo só vale para os empregos locais. Em produção decide o store.
 for(let r of characters)if(r.solo){
  const v=r.solo,end=v.reach+2.295;
  if(t<end){locations.set(r,passenger(v,t));continue}
  r.rest=t>=v.end?v.q:t<=end+.26?v.exit:passenger(v,t);r.from=t>=v.end?v.to:'rua';r.freeAt=t+.15;r.solo=null
 }
 if(demo)for(let r of locals)if(r.job&&t>=r.shiftUntil&&!r.returning&&!r.solo){
  if(busy(r)&&r.action!=='Trabalhando')continue;
  r.status=busy(r)?'idle':'working';r.shiftUntil=t+(busy(r)?100:120)+roll()*28
 }
 occupy(t,locations);
 for(let q of [...sessions]){
  if(q.toStart){q.toStart=false;reserve(q,q.kind,t)}
  if(t>=q.start+venues[q.kind][3]){
   if(q.pair.some(busy))goHome(q,t);else release(q,t)
  }
 }
 dispatch(t);
 for(const q of [...sessions]){
  if(q.atRevision!==revision&&q.start===Infinity&&q.last.length===2){
   let old=q.paths;q.paths=old.map((a,i)=>{
    if(!a.blocked&&!q.last[i].local&&inOldMap(q.last[i])?.east)return a;
    return makePath('retorno',q.last[i],q.kind,a.q,i,q.pair[i])
   });
   q.atRevision=revision;q.leave=t;q.start=q.paths.some(p=>p.blocked)?Infinity:t+max(...q.paths.map(p=>p.len/p.speed))
  }
  let u=t-q.start;
  if(q.pair.some(busy)&&(teleAtivo()||(!riding.includes(q.kind)||u<0||u>=26)&&(!(q.kind==='pool'||q.kind==='slide')||u<0||u>=venues[q.kind][3]))){goHome(q,t);continue}

  if(u>=0){
   if(riding.includes(q.kind))times[q.kind]=sat(u-4,0,RIDE);
   if(q.kind==='zoo')feed=pulse(u,0,3)-pulse(u,17,21);
   if(q.kind==='pets')pat=pulse(u,0,2)-pulse(u,13,16)
  }
  q.time=u;
  q.pair.forEach((r,k)=>{
   let p;
   if(u<0){
    const path=q.paths[k],arrival=min(q.start,q.leave+path.len/path.speed);
    p=path.transit?passenger(path,t):onFoot(path,(t-q.leave)/max(.001,arrival-q.leave));
    if(t>=arrival&&!path.blocked)p={...path.q,pose:path.q.sit?'sit':'stand',action:'Esperando o amigo',arms:0,station:null};
   }
   else{
    p=doing(q.kind,u,k,q.n);
    if(q.kind==='mall'&&p.item==='bag'&&!(q.sales??=[])[k]){q.sales[k]=true;r.purchases=1+(r.purchases||0)}
    p.speech=dialogue(q.kind,u,k,q.n,p);
    const mate=q.pair[1-k];if(u>1.1&&u<3.32&&k===0&&r.friends?.[mate.uid||mate.key]>0)p.speech='Olha quem voltou, '+(mate.nick||mate.name)+'!';
    if((q.kind==='closet'||q.kind==='g_closet')&&u>2&&!r.host)r.suit=((q.n*17+k*13+floor(u/4)*7)%60)
   }
   q.last[k]=p;locations.set(r,p)
  })
 }
 surroundings(t);if(!isPixel)districtMotion(t);else for(let q of sessions)if(q.time>=0&&['arcade','game'].includes(q.kind)){if(q.kind==='game')screenMatch(-22.634,2.477,18.767,3.976,1.833,q.time);else for(let k=0;k<2;k++)screenMatch(-18.852+k*1.727,1.77,21.322,1.084,.747,q.time)}moveRides(times);gamesMotion(t);hologram(t);group(-2.667,.015,0,0,()=>jets(t),0,0,1.095);creatures(t,feed,pat);
 for(let r of characters){
  let p=locations.get(r);
  if(!p&&r.solo)p=passenger(r.solo,t);
  if(!p&&r.rest&&busy(r)&&r.desk&&!r.returning){r.returning={route:makePath(r.from,r.rest,'desk',r.desk,0,r),at:t};r.rest=null}
  if(!p&&r.returning){
   const {route,at}=r.returning,v=(t-at)*route.speed/max(.001,route.len);
   if(route.blocked){p=onFoot(route,0);if(t-at>3)r.returning={route:makePath(route.from,route.p,'desk',r.desk,r.id%2,r),at:t}}else if(v>=1)r.returning=null;else p=onFoot(route,v)
  }
  if(!p&&r.rest&&!busy(r))p={...r.rest,pose:'stand',speech:'',action:'Escolhendo o próximo passeio',mood:'calmo',fx:undefined,station:null};
  if(!p)p=r.host||!r.desk?{...(r.desk||r.last||motion(1,.28,8,0)),hidden:false,action:'Recebendo a turma'}:workSeat(r,t);
  p=teleporte(r,p,t);
  p=escalaDoCampo(p);
  let ov=clients.get(r.key);
  if(ov&&ov.until<=t){clients.delete(r.key);ov=null}
  r.speech=ov?.text||p.speech||'';r.action=ov?.action||p.action||p.pose;
  if(busy(r)&&p.action!==stateName(r))r.action=stateName(r)+' · '+r.action;
  if(ov?.emotion)p.mood=ov.emotion;
  r.last=p;poses.push([r,p]);
  r.point=[p.x,max(.62,p.y+.785),p.z];r.label=[p.x,max(1.32,p.y+2.046),p.z];
  if(!isPixel&&!p.hidden&&showActor(p)){drawActor(r,p,t);feelings(r,p,t)}
 }
}
