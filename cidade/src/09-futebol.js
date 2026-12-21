// Futebol de bairro. Uma única simulação para os três visores.
// As coordenadas são relativas ao centro do campo. As dimensões seguem fields().
const Campo=Object.freeze({x:-52.9,z:27.3,linha:5.875,lado:4.827,poste:1.925,barra:2.277,raio:.158,piso:.338,passo:1/40,tempo:48});
const coresFC=['Azul','Vermelho'], camisaFC=['0b9bef','fa384c'], numerosFC=[1,2,3,4,6,8,5,10,7,9,11];
const distFC=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const nomeFC=id=>specials.find(s=>s.kind==='foot'&&s.seat===id)?.r.name||('Camisa '+numerosFC[id%11]);
const bancoFC=team=>incoming.find(v=>v.squad===team&&!v.depart);
const ladoFC=id=>id<11?0:1;
const abrigoFC=team=>motion(Campo.x+(team?1:-1)*1.19,.334,Campo.z+5.64,PI,'stand',{size:.425,kit:camisaFC[team],team,football:'bench',action:'Reserva · '+coresFC[team]});
let futebol;
class PartidaFC{
 constructor(){
  this.frame=0;this.t=0;this.n=0;this.events=[];this.eventNo=0;
  this.ps=Array.from({length:22},(_,i)=>({id:i,k:i%11,team:ladoFC(i),x:0,z:0,vx:0,vz:0,a:0,step:i,run:0,kick:-10,stretch:0}));
  this.newGame();for(let p of this.ps){const pt=this.startPos(p);Object.assign(p,pt);p.a=atan2(-pt.x,-pt.z)}
  this.set('kickoff');this.log('saída',{team:this.kickTeam})
 }
 log(type,data={}){
  const e={n:++this.eventNo,t:this.t,game:this.n,half:this.half,type,...data};
  this.events.push(e);if(this.events.length>96)this.events.shift();return e
 }
 newGame(){
  ++this.n;this.seed=1703+911*this.n;
  this.score=[0,0];this.half=1;this.played=0;this.kickTeam=(this.n-1)%2;this.opening=this.kickTeam;
  this.won=null;this.scorer=-1;this.build=0;this.sub=null;this.used=[0,0];this.nextBench=0;this.lastTeam=-1;
  this.ball={x:0,z:0,h:Campo.piso+Campo.raio,spin:0};this.holder=-1;this.flight=null;
  this.chain=0;this.since=-1;this.previous=-1;this.contact='';this.log('início')
 }
 rand(){this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0;return this.seed/4294967296}
 dir(team){return (team?-1:1)*(this.half===1?1:-1)}
 set(m){this.mode=m;this.at=this.t}
 get age(){return this.t-this.at}
 startPos(p){
  const own=p.team===this.kickTeam,s=this.dir(p.team);
  // 4-3-3. O time sem a bola espera fora do círculo e na sua metade.
  const [x,z]=[[-5.4,0],[-3.99,-3.52],[-4.12,-1.17],[-4.12,1.17],[-3.99,3.52],[-2.14,-2.32],[own?-2.55:-3.04,0],[-2.14,2.32],[-.62,-3.73],[own?-.36:-2.01,0],[-.62,3.73]][p.k];
  return {x:x*s,z}
 }
 resetBall(){
  Object.assign(this.ball,{x:0,z:0,h:Campo.piso+Campo.raio});
  this.holder=-1;this.flight=null;this.chain=0;this.previous=-1;this.won=null;this.scorer=-1;
  this.set('kickoff');this.log('saída',{team:this.kickTeam})
 }
 aim(p,x,z){if(abs(x-p.x)+abs(z-p.z)>.005)p.want=atan2(x-p.x,z-p.z)}
 move(p,x,z,v=1.7){p.tx=x;p.tz=z;p.vmax=v}
 positions(){
  const b=this.ball,f=this.flight,att=f?f.team:ladoFC(this.holder),s=this.dir(att);
  const lead=f?f.x:b.x,far=f?f.z:b.z,bx=s*lerp(b.x,lead,.42),bz=lerp(b.z,far,.42);
  const carrier=this.ps[this.holder];
  const zone=sat((bx+3.6)/8.4),push=sat(bx,-3.6,4.6);
  let nearest=null,cost=1e3;
  for(const p of this.ps){
   if(p.team===att||!p.k)continue;
   let w=hypot(p.x-lead,p.z-far)+(p.k<5&&bx<1?1.12:0)+(p.k>7&&bx>1?.75:0);
   if(w<cost){cost=w;nearest=p}
  }
  for(const p of this.ps){
   const k=p.k,own=p.team===att;
   this.aim(p,b.x,b.z);
   if(p===carrier){
    if(!k){this.move(p,p.x,p.z);continue}
    const toward=sat((p.x*s-1.1)/3),inside=1-.61*toward;
    let z=sat(p.z*inside+(k===9?0:Math.sign(p.z)*.22),-3.91,3.91);
    let x=min(4.41,p.x*s+1.31);
    this.move(p,s*x,z,this.t<this.since+.18?.38:1.25);
    if(!p.wind)this.aim(p,s*(x+.84),z*.84);
    continue
   }
   if(f&&p.id===f.to){this.move(p,f.rx,f.rz,2.74);continue}
   if(k===0){
    const dive=!own&&f?.kind==='chute'&&this.t>f.t+f.reaction;
    let x=own?-5.28+zone*.62:5.34-.14*zone;
    let z=own?sat(bz*.17,-.72,.72):sat(bz*.32,-1.33,1.33);
    if(dive){z=f.z*.955;x=5.06;p.stretch=sat(p.stretch+.155);p.saveSide=Math.sign(z-p.z)||1;p.saveH=sat((f.h-1)*1.46)}
    this.move(p,s*x,z,dive?f.reach:1.69);continue
   }
   let x,z;
   if(own){
    // Laterais dão largura, meio-campistas oferecem apoio escalonado, pontas atacam o espaço.
    if(k<5){
     x=(k===1||k===4?-3.06:-3.87)+zone*(k===1||k===4?3.78:2.44);
     z=[0,-3.79,-1.22,1.22,3.79][k]+bz*.08
    }else if(k<8){
     x=-1.79+zone*4.09+(k===6?-.67:.14);
     z=(k-6)*2.21+bz*.173;
     if(abs(z-bz)<1.07&&bx>x+.88)x+=.646
    }else{
     x=.74+zone*3.73+(k===9?.11:-.37);
     z=(k-9)*(3.95-.43*zone)+bz*(k===9?.24:.062);
     if(k===9&&abs(bz)>1.63)z=-.33*Math.sign(bz)
    }
    // O passador não para depois de soltar a bola. Oferece a tabela.
    if(p.id===this.previous&&k>=5&&this.t-p.kick<1.88){x+=.66;z+=z>0?-.32:.32}
    const line=this.lines[att];
    if(x>0)x=min(x,max(0,bx,line)-.12);
    this.move(p,s*sat(x,-4.8,4.55),sat(z,-4.09,4.09),k>=8?2.14:1.68)
   }else{
    // Uma pressão de cada vez. A cobertura acompanha a bola sem desmontar as duas linhas.
    if(k<5){
     x=3.24+.32*push+((k===2||k===3)?.29:-.11);
     z=[0,-3.46,-1.125,1.125,3.46][k]+bz*.215
    }else if(k<8){
     x=1.37+.29*push+(k===6?.19:-.09);z=(k-6)*2.41+bz*.32
    }else{
     x=-.91+.33*push;z=(k-9)*2.92+bz*.29
    }
    if(p===nearest&&f?.kind!=='chute'&&(!carrier||carrier.k)){
     x=s*lead+.42;z=far;
     this.move(p,s*sat(x,-4.39,4.68),sat(z,-4.1,4.1),1.887)
    }else this.move(p,s*sat(x,-4.65,4.56),sat(z,-4.16,4.16),1.654)
   }
  }
 }
 integrate(){
  const dt=Campo.passo;
  for(const p of this.ps){
   const dx=p.tx-p.x,dz=p.tz-p.z,d=hypot(dx,dz),v=min(p.vmax,d*5.84)/max(.0001,d);
   const m=p.stretch>.13?.56:.268;
   p.vx=lerp(p.vx,dx*v,m);p.vz=lerp(p.vz,dz*v,m);
   p.x+=p.vx*dt;p.z+=p.vz*dt;
   if(this.mode!=='live'&&d>.41&&this.mode!=='kickoff'&&p.id!==this.sub?.id&&!(this.reacts()&&p.team!==this.won))p.want=atan2(dx,dz);
   let turn=(p.want??p.a)-p.a;
   p.a+=sat(atan2(sin(turn),cos(turn))*.32,-.228,.228);
   let speed=hypot(p.vx,p.vz);p.step+=dt*speed*7.1;p.run+=dt*speed;
   p.stretch=max(0,p.stretch-.053)
  }
  for(let n=0;n<3;n++){
   for(let i=0;i<22;i++){
    let a=this.ps[i];
    for(let j=0;j<i;j++){
     let b=this.ps[j],dx=a.x-b.x,dz=a.z-b.z;
     if(abs(dx)>1||abs(dz)>1)continue;
     let req=this.mode==='live'?.778:.83,d2=dx*dx+dz*dz;
     if(d2>=req*req)continue;
     const d=sqrt(d2)||.001;let q=(req-d)/d;
     const rank=p=>this.sub?.id===p.id?7:this.holder===p.id||this.flight?.to===p.id||p.k===0?5:1;
     let w=rank(b)/(rank(a)+rank(b));
     dx=dx||.0001;a.x+=q*w*dx;a.z+=q*w*dz;b.x-=q*(1-w)*dx;b.z-=q*(1-w)*dz
    }
   }
   for(const p of this.ps){p.x=sat(p.x,-5.56,5.56);p.z=sat(p.z,-4.32,p.id===this.sub?.id?5.63:4.32)}
  }
 }
 lanes(){
  this.lines=[0,1].map(team=>{
   let s=this.dir(team),a=-9,b=-9;
   for(let p of this.ps)if(p.team!==team){let x=s*p.x;if(x>a){b=a;a=x}else if(x>b)b=x}
   return b
  })
 }
 lane(p,x,z,loft=false){
  const bx=this.ball.x,bz=this.ball.z,dx=x-bx,dz=z-bz,D=dx*dx+dz*dz;
  let clear=4;
  for(let q of this.ps){
   if(q.team===p.team||!q.k)continue;
   const u=sat(((q.x-bx)*dx+(q.z-bz)*dz)/max(.01,D));
   if(loft&&u>.24&&u<.75)continue;
   let dist=hypot(q.x-bx-dx*u,q.z-bz-dz*u);
   clear=min(clear,dist+(u<.05?.087:0))
  }
  return clear
 }
 plan(p){
  const b=this.ball,s=this.dir(p.team),x=p.x*s;
  const rivals=this.ps.filter(q=>q.team!==p.team),gk=rivals[0];
  let pressure=min(...rivals.map(q=>distFC(q,p)));
  const goalD=hypot(5.875-x,p.z),corner=gk.z>.08?-1:gk.z<-.08?1:(p.z>0?-1:1);
  if(p.k&&x>2.13&&abs(p.z)<2.848&&goalD<4.59){
   let shots=[corner*1.46,-corner*1.32,corner*.668,0].map(z=>{
    let clear=this.lane(p,6.18*s,z),room=abs(gk.z-z);
    return {z,clear,value:min(1.22,clear)*1.77+room*.53-abs(z-b.z)*.123}
   }).sort((a,b)=>b.value-a.value);
   let q=shots[0];
   if(q.clear>.258||x>3.72||pressure<.885||this.chain>7){
    // A pontaria e a altura dependem do corredor aberto e da posição do goleiro.
    return {kind:'chute',x:6.29*s,z:sat(q.z+(this.rand()-.5)*.235,-1.5,1.5),h:.65+this.rand()*.67,to:-1}
   }
  }
  const options=[];
  for(const q of this.ps){
   if(p.team!==q.team||q===p||!q.k||distFC(p,q)<1.04)continue;
   // Conferir o penúltimo defensor no instante do passe. Pode correr além dele depois.
   if(q.x*s>max(0,s*b.x,this.lines[p.team])+.012)continue;
   const through=this.chain>=(this.build%3===1?2:3)&&q.k>=8&&x<2.7;
   const d=distFC(q,p),cross=x>1.74&&abs(b.z)>2.07&&abs(q.z)<1.82&&q.x*s>1.55;
   if(d>(p.k?6.7:8.14))continue;
   let lead=sat(d/4.89,.19,.8);
   let rx=sat(q.x+q.vx*lead*.65+s*(through?.853:q.k>=8?.36:.11),-4.63,4.63),rz=sat(q.z+q.vz*lead*.7,-4.16,4.16);
   // Alvo no espaço livre, não no marcador que acompanha o atacante.
   if(through||cross){
    let open=-1e4,free=null;
    for(let [advance,across] of [[.81,0],[.27,.54],[.24,-.57],[.06,0],[.77,.72],[.79,-.75],[-.4,.29],[-.28,-.37]]){
     const a=sat(q.x+s*advance,-4.56,4.56),c=sat(q.z+across,-4.19,4.19);
     let room=min(...rivals.map(o=>hypot(a-o.x,c-o.z)));
     const space=min(room,1.44)*2.89+min(this.lane(p,a,c,true),.79)*1.68+advance*.79-abs(c)*.19;
     if(space>open){open=space;free=[a,c]}
    }
    [rx,rz]=free
   }
   let dx=b.x-rx,dz=b.z-rz,L=max(.01,hypot(dx,dz)),tx=rx+dx*.293/L,tz=rz+dz*.293/L;
   const progress=(rx-p.x)*s,room=min(...rivals.map(a=>hypot(a.x-rx,a.z-rz)));
   let clear=this.lane(p,tx,tz),loft=(cross||through||d>3.21)&&clear<.55&&room>.698;
   if(loft)clear=this.lane(p,tx,tz,true);
   const center=rx*s>2.23&&abs(rz)<2.12;
   let value=progress*.89+min(1.46,room)*1.41+min(clear,1.21)*2.28-abs(d-2.855)*.46;
   value+=cross?2.21:center?1.21:0;
   if(through&&room>.687)value+=min(3.7,.85*this.chain);
   if(this.build%3!==1&&q.k===9&&!cross&&this.chain<5)value-=4.416;
   if(this.build%3!==1&&q.k===(this.build%3===2?10:8))value+=2.63;
   if(this.chain>=1&&q.k<5&&p.k>4&&progress<-1.29)value-=1.99;
   value+=(q.k===6&&this.chain===0?.59:0)-(q.id===this.previous?.83:0)-(loft?.54:0);
   if(room<.685)value-=2.94;
   // Um marcador encostado fecha o passe reto. Se necessário, reciclar a posse.
   const near=rivals.some(r=>{
    const ax=r.x-p.x,az=r.z-p.z,dx=tx-p.x,dz=tz-p.z;
    return ax*dx+az*dz>0&&hypot(ax,az)<1.26&&abs(ax*dz-az*dx)/max(.01,hypot(dx,dz))<.513
   });
   if(near)value-=13;
   if(clear<.392)value-=8;
   
   if(!p.k)value+=q.k<=4?4.33:0;
   if(this.chain===1&&q.k>=8&&p.k)value-=1.5;
   options.push({kind:cross?'cruzamento':loft?'lançamento':'passe',to:q.id,x:tx,z:tz,h:Campo.piso+Campo.raio,rx,rz,value,loft,clear})
  }
  const best=options.sort((a,b)=>b.value-a.value)[0];
  if(best&&(!p.k||best.value>2.66||pressure<1.03||this.t-this.since>1.34))return best;
  return null
 }

 take(p,kind){
  const old=this.flight,b=this.ball;
  if(kind==='domínio'){this.chain++;this.previous=old.from}
  else{this.chain=0;this.previous=-1;this.build++}
  this.holder=p.id;this.since=this.t;this.flight=null;this.control={x:b.x,z:b.z,h:b.h};p.wind=null;
  this.nextPlay=this.t+(!p.k?1.04:kind==='domínio'?.515:.657)+.19*this.rand();
  if(kind==='desarme'||kind==='interceptação'){this.protectedUntil=this.t+1.07;this.nextPlay=this.t+.409}
  this.contact=kind;this.log(kind,{player:p.id,team:p.team,from:old?.from,x:b.x,z:b.z,dist:distFC(p,b)})
 }
 send(p,q){
  const b=this.ball,d=hypot(q.x-b.x,q.z-b.z);
  p.kick=this.t;p.wind=null;
  // Na saída para trás, o camisa 9 usa o calcanhar ao invés de girar num quadro.
  if(this.age>.01)p.a=p.want=atan2(q.x-b.x,q.z-b.z);this.holder=-1;
  const shot=q.kind==='chute',speed=shot?6.46+this.rand()*1.45:q.loft?4.277:4.741+this.rand()*.61;
  const dur=max(.26,d/speed);
  this.flight={...q,from:p.id,team:p.team,t:this.t,x0:b.x,z0:b.z,h0:b.h,dur,
   reaction:shot?.043+.137*this.rand():0,reach:shot?2.36+this.rand()*2.29:0,
   arch:shot?.296:q.loft?1.34:.023+min(.071,d*.007)};
  this.log(q.kind,{player:p.id,to:q.to,team:p.team,x:b.x,z:b.z,dist:distFC(p,b),passes:this.chain})
 }
 carry(){
  const p=this.ps[this.holder],b=this.ball,age=this.t-this.since;
  let d=!p.k?.267:.326+.044*sin(p.step),h=!p.k?.93:Campo.piso+Campo.raio;
  let turn=p.a,u=pulse(age,0,.173);
  b.x=lerp(this.control.x,p.x+d*sin(turn),u);b.z=lerp(this.control.z,p.z+d*cos(turn),u);b.h=lerp(this.control.h,h,u);
  if(p.k&&age>.546&&this.t>=(this.protectedUntil||0)&&!p.wind){
   const thief=this.ps.find(q=>q.team!==p.team&&distFC(q,b)<.42&&q.k);
   if(thief){p.wind=null;this.take(thief,'desarme');return}
  }
  if(!p.wind&&this.t>=this.nextPlay){
   const q=this.plan(p);
   if(q){p.wind=q;this.release=this.t+(q.kind==='chute'?.178:.122)}
   else this.nextPlay=this.t+.137
  }
  if(p.wind){
   let q=p.wind;this.aim(p,q.x,q.z);
   if(this.t>=this.release){
    if(q.to>=0){
     const s=this.dir(p.team);
     if(this.ps[q.to].x*s>max(0,s*b.x,this.lines[p.team])+.018){p.wind=null;return}
    }
    this.send(p,q)
   }
  }
 }
 advanceBall(){
  let b=this.ball,f=this.flight,s=this.dir(f.team),u=sat((this.t-f.t)/f.dur);
  const q=u+.117*u*(1-u),shot=f.kind==='chute';
  b.x=lerp(f.x0,f.x,q);b.z=lerp(f.z0,f.z,q);b.h=lerp(f.h0,f.h,u)+arc(u)*f.arch;
  const rivals=this.ps.filter(p=>p.team!==f.team);
  if(u>.035){
   for(const p of rivals){
    if(!p.k){
     const reach=.361+p.stretch*.419;
     if(abs(b.x-p.x)<.299&&abs(b.z-p.z)<reach&&b.h<1.177+p.stretch*.616){
      this.take(p,'defesa');return
     }
    }else if(b.h<.874&&distFC(p,b)<(shot?.274:.342)){this.take(p,'interceptação');return}
   }
  }
  if(shot){
   // A borda traseira da bola deve superar inclusive a pintura da linha.
   if(b.x*s-Campo.raio>Campo.linha+.0465&&abs(b.z)+Campo.raio<Campo.poste&&b.h+Campo.raio<Campo.barra){
    this.score[f.team]++;this.scorer=f.from;this.won=f.team;this.kickTeam=1-f.team;
    this.net={x:b.x,z:b.z,h:b.h};this.set('goal');this.flight=null;
    this.log('gol',{team:f.team,player:f.from,x:b.x,z:b.z,h:b.h,score:this.score.slice()});return
   }
   if(u===1){this.flight=null;this.net={...b};this.kickTeam=1-f.team;this.set('out')}
   return
  }
  const receiver=this.ps[f.to];
  if(u>.53&&distFC(receiver,b)<.367&&b.h<.86){this.take(receiver,'domínio');return}
  if(u>=1){
   // Passe comprido demais. Disputa pela bola solta, sem puxá-la até o receptor.
   let closest=this.ps.slice().sort((a,b2)=>distFC(a,b)-distFC(b2,b))[0];
   if(distFC(closest,b)<.412)this.take(closest,closest.team===f.team?'domínio':'interceptação');
   else {f.rx=b.x;f.rz=b.z;this.move(receiver,b.x,b.z,2.96)}
  }
 }
 beginPlay(){
  const p=this.ps[11*this.kickTeam+9],q=this.ps[11*this.kickTeam+6];
  this.set('live');this.build++;this.chain=0;this.previous=-1;
  this.send(p,{kind:'passe',x:q.x+.303*this.dir(p.team),z:q.z,h:Campo.piso+Campo.raio,to:q.id,rx:q.x,rz:q.z})
 }
 whistle(){
  this.flight=null;this.holder=-1;this.kickTeam=1-this.opening;
  this.net={...this.ball};
  if(this.half===1){this.set('half');this.won=null;this.log('intervalo')}
  else{
   this.set('end');this.won=this.score[0]===this.score[1]?null:+(this.score[1]>this.score[0]);
   this.log('fim',{score:this.score.slice(),winner:this.won})
  }
  for(let p of this.ps)p.wind=null
 }
 // O substituto permanece no banco. O árbitro orienta a troca pela linha do meio.
 queueChange(){
  for(let team of [this.nextBench,1-this.nextBench]){
   let v=bancoFC(team);
   if(!v?.ready||this.used[team]||v.r.job)continue;
   const pool=this.ps.filter(p=>p.k&&p.team===team&&p.id!==this.scorer);
   pool.sort((a,b)=>(b.run-2.21*distFC(b,{x:0,z:5}))-(a.run-2.21*distFC(a,{x:0,z:5})));
   const p=pool[0],spot=specials.find(k=>k.kind==='foot'&&k.seat===p.id);
   this.sub={id:p.id,spot,v,team,off:spot.r.name,on:v.r.name,stage:'out',since:this.t};
   this.log('pedido',{team,player:p.id,off:spot.r.key,on:v.r.key});this.nextBench=1-team;
   return
  }
 }
 change(){
  let h=this.sub;if(!h)return;
  const p=this.ps[h.id],v=h.v,elapsed=this.t-h.since;
  if(h.stage==='out'){
   const x=.347*(h.team?1:-1);
   this.move(p,x,5.57,2.935);this.aim(p,x,5.57);
   if(p.z>5.343&&abs(p.x-x)<.175){
    h.stage='wait';h.since=this.t;this.log('saiu',{player:p.id,z:p.z,team:p.team})
   }
  }else if(h.stage==='wait'){
   this.move(p,.52*(h.team?1:-1),5.57);this.aim(p,0,7.5);
   if(elapsed>.57){
    h.stage='signal';h.since=this.t;this.log('sinal',{team:h.team,player:p.id})
   }
  }else if(h.stage==='signal'){
   this.move(p,0,5.59,1.633);
   if(elapsed>.418){
    // Troca de identidades na lateral, com ambos fora das quatro linhas.
    const r=h.spot.r;h.spot.r=v.r;
    v.r=r;v.depart=true;v.since=this.t;v.x=p.x;v.z=p.z;
    r.played=(r.played||0)+1;r.previous='foot';r.leftFC=this.n;
    p.x=h.team?1.19:-1.19;p.z=5.64;p.run=0;p.vx=p.vz=0;p.a=PI;p.kick=-10;
    h.stage='in';h.since=this.t;this.used[h.team]++;
   }
  }else if(h.stage==='in'){
   this.move(p,0,5.23,2.34);this.aim(p,0,4.86);
   if(abs(p.x)<.073){h.stage='cross';p.vx=0}
  }else if(h.stage==='cross'){
   this.move(p,0,4.142,2.268);this.aim(p,0,4.14);
   if(p.z<Campo.lado){
    h.stage='joined';h.since=this.t;
    this.log('entrou',{player:p.id,x:p.x,z:p.z,team:h.team,who:h.spot.r.key})
   }
  }else if(elapsed>.9)this.sub=null
 }
 dead(){
  const a=this.age,m=this.mode,goal=m==='goal',end=m==='end',won=this.won;
  const party=goal||end,wait=party?3.68:1.03;
  if(m==='half'&&a>=1.02&&this.half===1){this.half=2;this.played=0}
  const b=this.ball;
  if(goal){
   let v=pulse(a,0,.199),w=pulse(a,.2,.83),s=this.dir(won);
   b.x=lerp(lerp(this.net.x,6.372*s,v),6.093*s,w);
   b.z=this.net.z*(1-.104*w);b.h=lerp(this.net.h,Campo.piso+Campo.raio,pulse(a,0,.586))+.113*arc(w);
  }
  if(a<wait)this.asked=false;
  else if(!this.asked&&!end){
   this.asked=true;this.queueChange()
  }
  // Na pausa, a bola volta rolando para o centro.
  if(a>wait){
   const u=pulse(a,wait,wait+2.74);
   b.x=(goal?6.093*this.dir(won):this.net.x)*(1-u);b.z=this.net.z*(goal?.896:1)*(1-u);
   b.h=(goal?Campo.piso+Campo.raio:lerp(this.net.h,Campo.piso+Campo.raio,pulse(a,wait,wait+.36)))+.257*arc(u)
  }else if(!goal)b.h=lerp(this.net.h,Campo.piso+Campo.raio,pulse(a,0,.61));
  for(const p of this.ps){
   let at=this.startPos(p),k=p.k,win=won===p.team;
   if(a<wait){
    this.move(p,p.x,p.z,0);p.want=.15*sin(p.id);
    if(party&&win&&k&&a>.096){
     // O autor do gol corre para a arquibancada. Colegas mais próximos se juntam a ele.
     const s=this.dir(won),c=end?0:s*1.23,side=won?1:-1;
     if(k>=5){
      const order=[this.scorer%11,...[9,8,10,5,6,7].filter(i=>i!==this.scorer%11)];
      const idx=end?k-5:max(0,order.indexOf(k));
      const [u,v]=[[0,0],[-.918,.04],[.918,.04],[-.476,1.151],[.547,1.151],[1.882,.831]][idx];
      this.move(p,c+side*u,-3.793+v,2.825);
      p.want=.17*sin(p.id)
     }
    }else if(party&&!win&&k&&p.z< -2&&abs(p.x)<3.53){
     this.move(p,p.x,-1.44,1.15)
    }
   }else{
    this.move(p,at.x,at.z,2.474);
    this.aim(p,0,0)
   }
  }
  this.change();
  if(end&&a>=wait+.274){
   for(let p of this.ps)p.run=0;
   this.newGame();this.ball=b;this.set('ready');return
  }
  if(a>=wait+2.972&&!this.sub&&this.formed()){
   if(goal&&this.played>=Campo.tempo){this.whistle();return}
   this.resetBall()
  }
 }
 formed(){return this.ps.every(p=>distFC(p,this.startPos(p))<.093)}
 step(){
  this.t=++this.frame*Campo.passo;
  let b=this.ball,bx=b.x,bz=b.z;this.lanes();
  if(this.mode==='kickoff'||this.mode==='ready'){
   for(const p of this.ps){let q=this.startPos(p);this.move(p,q.x,q.z,2.72);this.aim(p,0,0)}
   if(this.mode==='ready'){
    b.x*=.913;b.z*=.913;b.h=lerp(b.h,Campo.piso+Campo.raio,.16);
    if(this.formed()&&this.age>=1.87)this.resetBall()
   }
   else if(this.mode==='kickoff'&&this.age>1.06)this.beginPlay()
  }else if(this.mode==='live'){
   this.played+=Campo.passo;
   this.positions();
   if(this.holder!==-1)this.carry();else this.advanceBall();
   if(this.mode==='live'&&this.played>Campo.tempo&&!this.flight&&(abs(b.x)<2.4||this.played>Campo.tempo+4||this.holder%11===0))this.whistle()
  }else this.dead();
  this.integrate();
  b.spin+=hypot(b.x-bx,b.z-bz)/Campo.raio
 }
 run(t){
  let last=floor(t/Campo.passo+.00001);
  while(this.frame<last)this.step()
 }

 summary(){
  const a=this.age,m=this.mode,b=this.ball,h=this.sub;
  const turn=m==='live'?(this.flight?.team??ladoFC(this.holder)):this.won??this.kickTeam;
  let phase='';
  if(h){
   if(h.stage==='out')phase='Substituição · Sai '+h.off;
   else if(h.stage==='wait')phase=h.off+' saiu · Aguarda o sinal';
   else if(h.stage==='signal')phase='Árbitro autoriza · '+h.on;
   else phase='Entra '+h.on+' · '+coresFC[h.team]
  }else if(m==='goal')phase=a<3.68?'Gol de '+nomeFC(this.scorer)+' · '+coresFC[this.won]:'Saída do '+coresFC[this.kickTeam];
  else if(m==='end')phase=this.won==null?'Fim de jogo · Empate':'Fim de jogo · Vitória do '+coresFC[this.won];
  else if(m==='half')phase='Intervalo · Troca de campo';
  else if(m==='ready')phase='Nova partida';
  else if(m==='out')phase='Bola fora';
  else if(m==='kickoff')phase='Saída do '+coresFC[this.kickTeam];
  else if(this.flight){
   let f=this.flight;
   phase=f.kind==='chute'?'Chute de '+nomeFC(f.from):f.kind==='lançamento'?'Lançamento':f.kind==='cruzamento'?'Cruzamento':'Passe de '+nomeFC(f.from)
  }else if(this.contact==='defesa')phase='Defesa de '+nomeFC(this.holder);
  else if(this.contact==='desarme'||this.contact==='interceptação')phase=nomeFC(this.holder)+' recuperou';
  else phase=nomeFC(this.holder)+' com a bola';
  const score=this.score.join('  ×  ');
  return {score,phase,turn,scored:m==='goal'&&this.reacts(),estado:m,tempo:this.half,partida:this.n,placar:this.score.slice(),
   posse:m==='live'?this.holder:-1,final:m==='end',vencedor:m==='end'?this.won:null,
   gol:m==='goal'?this.scorer:null,bola:{x:b.x+Campo.x,z:b.z+Campo.z,y:b.h},
   substituicao:h?{time:h.team,sai:h.off,entra:h.on,etapa:h.stage}:null,
   texto:'Azul  '+this.score[0]+'  ×  '+this.score[1]+'  Vermelho   ·   '+this.half+'º T   ·   '+phase}
 }
 reacts(){return (this.mode==='goal'||this.mode==='end')&&this.age<3.68&&this.won!==null}
 pose(p,info){
  const t=this.t,k=p.k,team=p.team,a=this.age,dist=t-p.kick,speed=hypot(p.vx,p.vz);
  const kit=k?camisaFC[team]:(team?'ff9130':'ffc72d');
  const actor=motion(Campo.x+p.x,Campo.piso,Campo.z+p.z,p.a,speed>.188?'walk':'stand',{
   team,football:'player',no:numerosFC[k],kit,size:.425,mood:'calmo',step:p.step,bank:.043*sin(p.step)*min(1,speed),
   action:coresFC[team]+' · '+(!k?'Goleiro':k<5?'Defesa':k<8?'Meio-campo':'Ataque')+' · '+info.phase});
  if(this.mode==='live'){
   if(p.id===this.holder){actor.hasBall=true;actor.action=coresFC[team]+' · '+(k?'Conduzindo a bola':'Bola segura')}
   if(p.id===this.flight?.to)actor.action=coresFC[team]+' · Correndo para receber';
   if(dist<.247||p.wind){
    actor.pose='kick';actor.hit=p.wind?.135:1-pulse(dist,.031,.247);
    actor.tilt=.118*actor.hit;actor.bank=-.108*actor.hit
   }
   if(k===0&&p.stretch>.062){
    actor.bank=-p.stretch*.88*this.dir(team)*(p.saveSide||1);
    actor.pose='block';actor.arms=.873;actor.y+=p.stretch*(.066+.195*p.saveH)
   }
  }
  if(this.reacts()){
   const win=this.won===team,lead=p.id===this.scorer,final=this.mode==='end';
   const r=a-(lead?0:.08+.046*(p.id%7)),style=(p.id+this.n+this.score[0])%3;
   actor.mood=win?'feliz':'triste';
   actor.action=coresFC[team]+' · '+(final?win?'Vitória':'Derrota':win?'Comemorando o gol':'Sofreu o gol');
   if(win){
    if(r>0){
     actor.arms=.94+.059*sin(6*t+p.id);actor.pose='cheer';
     actor.cheerRun=speed>.47;
     if(r>1.51)actor.a=.39*sin(p.id+.86*r);
     actor.bank=.086*sin(r*7.887+p.id);
     actor.y+=max(0,sin((r*1.256+style*.082)*TAU))*(lead?.378:.17+.052*style)*pulse(r,0,.2)*(1-pulse(r,2.87,3.68));
     if(lead||final&&k===9)actor.fx=r;
     if(r<2.19&&k===9&&final)actor.speech='Vencemos!';
     else if(lead&&r<1.93&&!final)actor.speech='Gooool!'
    }
   }else{
    actor.pose='sulk';actor.sorrow=style;actor.cry=style!==2||final||!k;actor.arms=0;
    actor.bank=(style-1)*.073;actor.bend=.08+.071*(style===2)+.023*sin(12*t+p.id);
    actor.tilt=.152+.118*style;actor.a=.313*sin(p.id)+.134*sin(5*r+p.id);
    if(r>.481&&r<2.76&&k===2)actor.speech=final?'Puxa, perdemos…':'Ah, não…'
   }
  }
  if(this.sub?.id===p.id){
   let h=this.sub;actor.speech=h.stage==='signal'?'Boa sorte!':'';
   actor.action=info.phase;actor.marker=['out','wait','signal'].includes(h.stage)?'out':'in';
   if(h.stage==='wait')actor.pose='stand'
  }
  return actor
 }
 draw(){
  const b=this.ball,info=this.summary();matchInfo.foot=info;
  group(Campo.x+b.x,b.h,Campo.z+b.z,b.spin*.377,()=>{
   ball(0,0,0,Campo.raio,WHITE);
   for(let a of [UP,FRONT,RIGHT])for(let j of sides)ball(...mul(a,.138*j),.055,INK)
  },0,b.spin);
  cyl(Campo.x+b.x,.342,Campo.z+b.z,.158,.012,'267a36');
  let out=this.ps.map(p=>this.pose(p,info));
  for(let i=0;i<16;i++){
   const row=floor(i/8),j=i%8,team=+(j>=4),t=this.t;
   const reacts=this.reacts(),happy=reacts&&team===this.won,sad=reacts&&!happy;
   const cheer=happy?pulse(this.age,.113+(i%4)*.069,.584)*(1-pulse(this.age,3,3.61)):0;
   const p=motion(Campo.x+(j-3.5)*1.251,.79+.557*row+cheer*(.183+.29*abs(sin(t*7+i))),
    Campo.z-6.29-row*1.25,.109*sin(i),cheer>.13?'cheer':sad?'sulk':'sit',{
     team,football:'fan',sit:cheer<=.13,size:.475,kit:camisaFC[team],arms:cheer,
     action:'Torcida do '+coresFC[team],mood:happy?'feliz':sad?'triste':'calmo',cry:sad&&i%3!==1,sorrow:i%3,tilt:sad?.23:0});
   if(cheer>.81&&j%4===2&&row===1)p.speech=this.mode==='end'?'Campeões!':'É gol!';
   out.push(p)
  }
  return out
 }
}
function jogarFutebol(time){
 if(!futebol||time+.0001<futebol.t)futebol=new PartidaFC();
 futebol.run(time);return futebol.draw()
}
function moverReservas(v,t,locations){
 const {r,squad}=v,bench=abrigoFC(squad),elapsed=futebol.t-(v.since||0);
 let p=bench;
 if(v.depart){
  let f=sat(elapsed/1.263);
  p=motion(Campo.x+v.x*(1-f),.334,Campo.z+lerp(v.z,7.946,f),0,'walk',
   {size:.425,kit:camisaFC[squad],football:'leaving',team:squad,step:elapsed*12,action:'Saindo de campo'});
  if(f===1){
   r.from='foot';r.rest=motion(p.x,p.y,p.z,0,'stand',{size:.425});r.freeAt=t+.15;
   incoming.splice(incoming.indexOf(v),1);return
  }
 }else if(v.route&&!v.ready){
  let u=sat((t-v.t)*v.route.speed/max(.01,v.route.len));
  if(u<1)p=onFoot(v.route,u);
  else v.ready=true
 }else if(futebol.sub?.v===v){
  p={...bench,a:PI,marker:'in',action:'Aguardando a autorização do árbitro'}
 }
 locations.set(r,p)
}
// Os moradores na calçada e nos acessos ao campo mudam gradualmente de escala.
function escalaDoCampo(p){
 if(p.football||p.hidden)return p;
 const d=max(abs(p.x-Campo.x)-6.13,abs(p.z-Campo.z)-5.27);
 if(d>2.97||p.x>Campo.x+6.65&&p.kit)return p;
 const scale=p.size||.711;
 return {...p,size:min(scale,lerp(.425,scale,pulse(d,.37,2.97)))}
}

