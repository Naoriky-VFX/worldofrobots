// Uma reserva contém o trecho a pé, a viagem e o destino final. A posição
// durante a viagem é a do veículo. O passageiro não entra na lista de desenho.
const lineNodes=[[24.7,13.34,'Parque'],[59.34,13.34],[59.34,-42.62],[79,-42.62,'Aeroporto'],[93.34,-42.62],[93.34,-87.3],[71,-87.3,'Estúdio'],[51,-87.3,'Central'],[24,-87.3,'Clube'],[-46,-87.3,'BSPA'],[-93.34,-87.3],[-93.34,-42.62],[-59.34,-42.62],[-59.34,13.34],[-21,13.34,'Comércio']];
const stations=[],roadMap=[];let lap=0,requests=new Map(),busEpoch=0;
for(let i=0;i<lineNodes.length;i++){
 const [x,z,title]=lineNodes[i],[X,Z]=lineNodes[(i+1)%lineNodes.length],l=hypot(X-x,Z-z),a=atan2(X-x,Z-z);
 const row={x,z,a,start:lap,stop:title,dx:(X-x)/l,dz:(Z-z)/l,i:stations.length,end:lap+(title?5:0)};
 if(title)stations.push(row);
 row.until=row.end+l/8;lap=row.until;roadMap.push(row)
}
const interval=lap/4;
function atCurb(s,d=1.6,k=0){
 return motion(s.x+d*s.dz+s.dx*k,.216,s.z-d*s.dx+s.dz*k,s.a-PI/2,'stand')
}
function transitBase(){
 avenue(0,-87.96,210);
 for(let i of sides)avenue(i*94,-65,46.25,PI/2);
 for(let s of stations){
  const p=atCurb(s,2.22,-2.42);
  group(p.x,.17,p.z,s.a,()=>{
   box(0,.086,0,1.294,.166,3.71,ICE,.073);
   for(let k of sides)cyl(.468,1.155,1.477*k,.085,2.1,STEEL);
   box(.496,1.46,0,.108,1.158,2.817,'4ab9d7',.042,GLASS);box(0,2.29,0,1.636,.233,3.762,'016e99',.104);
   box(-.792,2.319,0,.057,.113,3.697,MINT,0,LAMP);
   box(0,.547,0,.55,.583,2.764,'ffae60',.133);
   cyl(.077,1.267,4.323,.067,2.534,STEEL);box(.077,2.39,4.323,.791,.813,.183,BLUE,.1);
   box(.077,2.44,4.323,.61,.459,.21,ICE,.058);box(.077,2.496,4.323,.477,.177,.233,vidro)
  });
  labelAt('Ônibus · '+s.stop,p.x,2.89,p.z,'8eeaff','local')
 }
}
function busAt(t,j){
 const u=ciclo(t-busEpoch+interval*j,lap);
 // O circular só abre a porta com pedido. A reserva cobre a espera, a
 // descida e o embarque. Sem pedido, a passagem lenta preserva os horários.
 for(const s of stations){
  let dt=u-s.start;if(dt>lap-1.25)dt-=lap;
  if(dt< -1.25||dt>6.25)continue;
  let stop=false,when=t-dt;
  for(const p of requests.values()){
   if(p.bus===j&&(abs(p.depart-when)<.001||abs(p.reach-when)<.001)){stop=true;break}
  }
  const k=dt<0?dt:dt>5?dt-5:0;
  let d=0;
  if(stop){
   d=Math.sign(k)*10*(abs(k)/1.25)**1.42;
  }else{
   // Variação suave de velocidade, sem atravessar o ponto de uma vez.
   const v=(dt+1.25)/7.5;
   d=20*(v-.5)+35*v*(1-v)*(1-2*v);
  }
  return {x:s.x+s.dx*d,z:s.z+s.dz*d,a:s.a,j,at:stop&&k===0?s.i:-1,door:stop?pulse(dt,0,.49)-pulse(dt,4.477,5):0}
 }
 const r=roadMap.find(r=>u<r.until)||roadMap[0],v=(u-r.end)*8;
 let heading=r.a,next=roadMap[(roadMap.indexOf(r)+1)%roadMap.length];
 let x=r.x+r.dx*max(0,v),z=r.z+r.dz*max(0,v);
 let d=(r.until-u)*8;
 if(d<1.57){let q=1-d/1.57;heading+=atan2(sin(next.a-r.a),cos(next.a-r.a))*q}
 return {x,z,a:heading,j,at:r.stop&&v<=0?r.i:-1,door:r.stop&&v<=0?pulse(u-r.start,0,.49)-pulse(u-r.start,4.477,5):0}
}
const nearbyStop=p=>p.local&&p.east?(p.local.andar===2?stations[2]:p.local.andar===1?stations[4]:stations[3]):p.local&&!p.east?stations[5]:stations.reduce((s,h)=>hypot(p.x-s.x,p.z-s.z)<hypot(p.x-h.x,p.z-h.z)?s:h);
function busLink(r,from,p,to,q,t,k,force=false){
 if(!p||!q||to==='g_entrega'||to==='delivery'||(!force&&(hypot(q.x-p.x,q.z-p.z)<53||roll()<.34)))return;
 const a=nearbyStop(p),b=nearbyStop(q);
 if(a===b)return;
 let curb=atCurb(a,1.811,k?.21:1.61),exit=atCurb(b,1.78,k?-.223:1.61);
 let head=makePath(from,p,'rua',curb,k,r),tail=makePath('rua',exit,to,q,k,r);
 if(head.blocked||tail.blocked)return;
 let signal=t+head.len/head.speed,depart=a.start+busEpoch+Math.ceil((signal+.72-a.start-busEpoch)/interval)*interval;
 let leg=ciclo(b.start-a.start,lap);
 if(!force&&leg>lap*.74)return;
 let bus=ciclo(-round((depart-a.start-busEpoch)/interval),4);
 let reach=depart+leg,slot=0;
 for(const [id,u] of requests){if(u.end+6<t)requests.delete(id);else if(id!==r&&abs(u.depart-depart)<.002&&u.bus===bus)slot++}
 if(slot>=4)return;
 if(slot>0){
  curb=slot===1?atCurb(a,1.811,k?.21:1.61):atCurb(a,2.81,slot===2?1.28:.12);
  for(let v of requests.values())if(v.bus===bus&&abs(v.depart-depart)<.002&&hypot(v.curb.x-curb.x,v.curb.z-curb.z)<.52)curb=atCurb(a,1.811,k?1.61:.21);
  head=makePath(from,p,'rua',curb,k,r);
  if(head.blocked||t+head.len/head.speed>depart+.3)return;
  signal=t+head.len/head.speed
 }
 const path={from,p,q,to,speed:1,head,tail,signal,depart,reach,end:reach+2.295+tail.len/tail.speed,bus,slot,a,b,curb,exit,start:t,transit:true};
 path.len=path.end-t;requests.set(r,path);return path
}
function passenger(v,t){
 if(t<v.signal)return onFoot(v.head,(t-v.start)/max(.001,v.signal-v.start));
 let enter=v.depart+2.043+v.slot*.417,leave=v.reach+.543+v.slot*.245;
 if(t<enter)return {...v.curb,pose:t>v.depart-3?'raise_hand':'stand',speech:t>v.depart-2?'Ônibus!':'',action:'Esperando o circular para '+v.b.stop};
 if(t<enter+.971)return {...between(v.curb,atCurb(v.a,.286,1.08),(t-enter)/.971),pose:'walk',step:t*12,action:'Embarcando'};
 if(t<leave){let b=busAt(t,v.bus);return motion(b.x,.702,b.z,b.a,'sit',{hidden:true,bus:v.bus,action:'No circular · destino '+v.b.stop})}
 if(t<v.reach+2.295)return {...between(atCurb(v.b,.24,1.08),v.exit,(t-leave)/(v.reach+2.295-leave)),pose:'walk',step:t*13,action:'Desembarcando em '+v.b.stop};
 return onFoot(v.tail,(t-v.reach-2.295)/max(.001,v.end-v.reach-2.295))
}
function vehicleBody(x,z,a,kind,col,open=0,passengers=0){
 let bus=kind===2,truck=kind===1,l=bus?4.87:truck?4.18:2.56;
 group(x,.213,z,a,()=>{
  box(0,.389,0,1.128,.49,l,col,.147);
  for(let s of sides){
   for(let k of sides){rod([s*.454,.225,k*l*.307],[s*.634,.225,k*l*.307],.244,INK);rod([s*.634,.225,k*l*.307],[s*.653,.225,k*l*.307],.123,ICE)}
   for(let k of sides)box(k*.348,.468,s*l*.496,.237,.134,.1,s<0?CORAL:'fff4bf',.055,NEON)
  }
  if(bus){
   box(0,.949,0,1.146,.887,l-.113,col,.116);
   box(0,1.273,0,1.167,.662,l-.174,vidro,.12,GLASS);box(0,1.717,0,1.211,.263,l-.098,marfim,.115);
   for(let s of sides){
    for(let j=-3;j<=3;j++)box(s*.582,1.254,j*.611,.064,.647,.064,ICE);
    box(s*.58,.747,0,.053,.113,4.499,LEMON,.021)
   }
   box(0,1.514,2.351,.787,.145,.086,LEMON,.04,LAMP);
   for(let k=0;k<min(5,passengers);k++)for(let i of sides)ball(i*.584,1.194,-1.69+k*.458,.11,'ffbf4d',LAMP);
   box(.601,.856,1.08,.05,1.422,1.12,INK);
   for(let i of sides)box(.64,.875,1.08+i*(.273+open*.513),.094,1.381,.514,open>.5?ICE:cab,.043,GLASS);
   strip(.741,.147,1.08,.429,1,STEEL)
  }else{
   box(0,.816,truck?1.251:-.082,1.026,.758,truck?1.536:1.699,vidro,.219);
   box(0,1.182,truck?1.215:-.112,1.064,.108,truck?1.38:1.362,col,.053);
   if(truck){box(0,.999,-.859,1.254,1.28,2.464,ICE,.091);for(let i of sides)box(i*.626,1.01,-.886,.046,.477,2.334,col)}
  }
 })
}
function traffic(t){
 for(let j=0;j<4;j++){
  const b=busAt(t,j);let count=0;
  for(const path of requests.values())if(path.bus===j&&t>=path.depart+3.014+path.slot*.417&&t<path.reach+.543+path.slot*.245)count++;
  vehicleBody(b.x,b.z,b.a,2,['13c6bc','ff9e45','7996ff','f26988'][j],b.door,count)
 }
 // Circulação no sentido oposto, com faixas distintas e espaçamento constante.
 const c=[[ -60.64,14.66],[60.64,14.66],[60.64,-41.31],[94.66,-41.31],[94.66,-88.62],[-94.66,-88.62],[-94.66,-41.31],[-60.64,-41.31]];
 let edges=c.map(([x,z],i)=>{let [u,v]=c[(i+1)%8];return [x,z,u-x,v-z,hypot(u-x,v-z)]}),len=edges.reduce((n,e)=>n+e[4],0);
 for(let i=0;i<24;i++){
  let d=ciclo(i*len/24-t*7.14,len);
  for(let [x,z,u,v,l] of edges){
   if(d>l){d-=l;continue}
   vehicleBody(x+u*d/l,z+v*d/l,atan2(-u,-v),i%6===1?1:0,[CORAL,ICE,TEAL,LEMON,BLUE,'a971da'][i%6]);break
  }
 }
}

