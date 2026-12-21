// Partidas compactas. A trajetória de cada jogada também determina as poses e o placar.
const uniforms=['10b6dc','fa5563'],sports={foot:22,tennis:12},seats={foot:16,tennis:12},matchInfo={};
let matchEpoch=0;
function bleachers(){
 for(const key of Object.keys(sports)){
  const [,x,z]=venues[key],s=key==='foot'?-1:1,n=seats[key]/2;
  for(let j=0;j<2;j++){
   let u=z+s*(6.26+1.25*j),h=.472+j*.556;
   box(x,h*.5,u,n*1.27+.82,h,1.31,'576081',.09);
   strip(x,h+.023,u,n*1.27+.82,1.211,ICE);
   for(let i=0;i<n;i++){
    let w=x+(i-(n-1)/2)*1.251;
    box(w,h+.158,u,1.074,.289,.906,uniforms[+(i>=n/2)],.096);
    box(w,h+.364,u+.409*s,1.074,.588,.193,uniforms[+(i>=n/2)],.091)
   }
  }
  for(let i of sides){
   let w=x+i*(n*.632+.452);cyl(w,1.139,z+s*7.691,.06,2.163,STEEL);
   rod([w,2.158,z+s*7.691],[w,.94,z+s*5.572],.064,ICE);
   cyl(w,.467,z+s*5.572,.061,.948,STEEL)
  }
 }
}
function playSport(key,time,preview=false){
 if(key==='foot')return jogarFutebol(time);
 const T=13.4,roundId=floor(time/T),aT=time-roundId*T;
 const goal=9.44,guests=6,sign=(roundId%4===0||roundId%4===3)?1:-1;
 const [,x,z]=venues[key],turn=+(sign<0),vsign=roundId%3===1?-1:1;
 const rot=floor(roundId/2)%6;
 const from=[[0,-5.375,1.72,5,1.25],[1.66,4.115,1.715,10,1],[2.77,1.604,.43,6,1.37],[3.833,1.045,-2.384,8,2.634],[4.937,-3.913,-1.831,3,.868],[6.21,-1.487,.055,0,1.44],[7.369,-1.175,2.214,1,2.673],[8.15,.678,2.12,7,2.34],[9.44,4.82,-.641,-1,.23],[10,5.15,-.864,-1,.243]];
 let index=0;while(index<from.length-2&&aT>=from[index+1][0])index++;
 let p=from[index],q=from[index+1],u=sat((aT-p[0])/(q[0]-p[0])),bx=lerp(p[1],q[1],u),bz=lerp(p[2],q[2],u);
 const lift=.32+lerp(p[4],q[4],u)+arc(u)*(index===0?2.519:index===3||index===7?.61:1.166);
 let result=aT>=goal,scored=result,party=result?pulse(aT,goal,goal+1.64)*(1-pulse(aT,T-1.7,T-.2)):0;
 let stat=[0,0];
 for(let j=0;j<(roundId%8);j++)stat[+(j%4===1||j%4===2)]++;
 if(scored)stat[turn]++;
 if(!preview)matchInfo[key]={score:stat.join('  ×  '),phase:result?'Ponto!':['Saque','Recepção','Levantamento','Cortada','Manchete','Levantamento','Ataque','Bloqueio'][index],turn,scored};
 if(!preview)group(x+sign*bx,lift,z+bz*vsign,aT*5,()=>{
  ball(0,0,0,.219,WHITE);
  for(let a of [UP,FRONT,RIGHT])for(let j of sides)ball(...mul(a,.183*j),.082,j<0?BLUE:LEMON)
 },0,aT*6);
 if(!preview)cyl(x+sign*bx,.345,z+bz*vsign,.192,.014,'136da1');
 const out=[];
 for(let m=0;m<guests*2;m++){
  const teamId=+(m>=guests),j=m%guests,dir=teamId===turn?1:-1,own=dir===1;
  let slot=(j+rot)%6,actor=slot+(own?0:guests);
  let [X,Z]=[slot<3?-1.51:-4.048,([0,2.33,-2.375,-2.036,1.775,.155])[slot]];
  X*=dir;let phase=time*(3.4+m*.037)+m*1.3;
  X+=.208*sin(phase);
  Z+=.177*cos(phase*.61)+bz*(slot===0?.29:.097);
  let reach=0,hit=0,jump=0,pose='walk',tilt=0,bank=.056*sin(phase),arms=0;
  for(const e of from)if(e[3]===actor){
   let d=abs(e[0]-aT),near=1-pulse(d,.099,1.418);
   if(near<=reach)continue;
   reach=near;X=lerp(X,e[1]-dir*.129,near);Z=lerp(Z,e[2],near);
   hit=1-pulse(d,0,.421);
   {
    if(e[4]>2)jump=1.331*(1-pulse(d,0,.527));
    if(hit>.046||jump>.02){pose=e[4]<1.13?'block':'cheer';arms=e[4]<1.13?.153:1}
   }
  }
  const happy=own;
  if(party>0&&happy){
   let a=TAU*j/guests,r=1.185;
   X=lerp(X,-2.99+r*cos(a),party);
   Z=lerp(Z,r*sin(a),party)
  }
  X=sat(X,-5.682,5.682);Z=sat(Z,-4.36,4.36);
  let celebrate=party>.737;
  if(celebrate){pose=happy?'cheer':'sulk';arms=happy?1:0;jump=happy?.451*abs(sin(time*6+m)):.014;tilt=happy?0:.196}
  let heading=celebrate?.37*sin(m):atan2((bx-X)*sign,(bz-Z)*vsign);
  let obj=motion(x+X*sign,.336+jump,z+Z*vsign,heading,pose,{size:.509,step:phase*2.54,bank,tilt,arms,hit,kit:uniforms[teamId],mood:celebrate?(happy?'feliz':'triste'):'calmo',action:'Vôlei'+' · '+matchInfo[key].phase});
  if(celebrate&&happy&&slot===1)obj.speech='Que cortada!';
  out.push(obj)
 }
 if(preview)return out;
 // Alinhar a formação do próximo saque caminhando e liberar a zona de contato.
 if(aT>T-1.87){
  let future=playSport(key,(roundId+1)*T+.0001,true),fade=pulse(aT,T-1.87,T);
  for(let j=0;j<out.length;j++){
   let p=out[j],v=future[j];p.x=lerp(p.x,v.x,fade);p.z=lerp(p.z,v.z,fade);p.y=lerp(p.y,v.y,fade);
   if(fade>.21){p.a=atan2(v.x-p.x,v.z-p.z);p.pose='walk';p.action='Voltando à formação'}
  }
 }
 for(let pass=0;pass<3;pass++)for(let i=1;i<out.length;i++)for(let k=0;k<i;k++){
  const a=out[i],b=out[k],dx=a.x-b.x,dz=a.z-b.z,d=max(.0001,hypot(dx,dz)),req=1.072;
  if(d>=req)continue;
  const share=a.hit>.14?.1:b.hit>.14?.9:.5;
  for(const [c,n] of [[a,share],[b,share-1]]){
   c.x=sat(c.x+n*(req-d)*dx/d,x-5.645,x+5.645);c.z=sat(c.z+n*(req-d)*dz/d,z-4.263,z+4.263)
  }
 }
 let n=seats[key]/2;
 for(let i=0;i<seats[key];i++){
  let row=floor(i/n),s=1,j=i%n,team=+(j>=n/2),happy=team===turn,y=.79+.557*row;
  let joy=happy?party:0;
  let p=motion(x+(j-(n-1)*.5)*1.251,y+joy*(.14+.29*abs(sin(time*7+i))),z+s*(6.29+row*1.25),PI+.12*sin(i),joy>.21?'cheer':'sit',{sit:joy<=.21,size:.485,kit:uniforms[team],arms:joy,action:'Torcendo · '+venues[key][0],mood:joy>.21?'feliz':'calmo'});
  if(joy>.75&&j%4===0)p.speech='Aêêê!';
  out.push(p)
 }
 return out
}

