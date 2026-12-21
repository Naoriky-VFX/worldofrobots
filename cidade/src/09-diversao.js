// Um só resultado para os dois desenhos. Uma tacada curta ou longa permanece no gramado.
function tacada(t,n=0){
 const round=floor(t/11.5),u=t-round*11.5,first=1-round%2,seat=u<4?first:1-first,phase=u<4?u:u-4;
 const hit=1.17,v=sat((phase-hit)/2.49),d=1-(1-v)**2;
 const miss=seat===first,side=(n+round)%2?-1:1;
 const progress=d*(miss?.859:1),off=miss?side*.693*d:.092*sin(d*PI);
 const sink=hypot((1-progress)*4.97,off)<.199&&v>.832;
 return {seat,phase,progress,off,sink,drop:sink?pulse(phase,3.24,3.702):0,
  swing:sin(sat((phase-.599)/1.189)*PI),winner:sink?seat:-1,fx:phase-3.726,miss}
}
function playGolf(p,k,t,n,outside){
 const g=tacada(t,n);
 p.pose=k===g.seat?'golf':'stand';p.hit=k===g.seat?g.swing:0;p.bend=p.hit*.143;
 p.action=k!==g.seat?'Acompanhando a tacada':g.phase<1.17?'Ajustando a mira':g.sink?'Acertou o buraco!':'Seguindo a bolinha';
 p.speech=k===g.seat?(g.phase<1.02?'Lá vai!':g.miss&&g.phase>3.12?'Foi por pouco!':g.fx>0&&g.fx<2.18?'Caiu!':''):'';
 if(!outside)p.a=k? -1.76:1.75;
 if(k===g.seat&&outside&&g.drop<1)ball(15.062+6.938*g.progress,.412-g.drop*.375,p.z+g.off,.122*(1-g.drop),WHITE);
 if(g.sink&&g.fx>0)return moodRound(p,g.winner,k,g.fx);
 return p
}
function partidaSinuca(t){
 let u=t%11.5,j=u>=4.15?1:0,sec=u-4.15*j,s=j?-1:1,f=pulse(sec,1.029,1.811),v=sat((sec-1.81)/1.535),b=1-(1-v)**2;
 return {j,s,sec,white:-1.521+1.399*f+.344*b,red:.111+2.047*b,off:-(.92*b+.112),pocket:v>=.908,cue:sat(sin(sat((sec-.287)/1.519)*PI)),winner:j&&v>=.91?1:-1}
}
const cardsCache=new Map();
function deal(round){
 if(cardsCache.has(round))return cardsCache.get(round);
 let seed=(round+1)*7121,deck=Array.from({length:52},(_,i)=>i);
 for(let i=51;i;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let j=seed%(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}
 function hand(five){
  let r=five.map(x=>2+x%13).sort((a,b)=>b-a),same=five.every(x=>floor(x/13)===floor(five[0]/13));
  let counts=[...new Set(r)].map(k=>[r.filter(x=>x===k).length,k]).sort(([a,b],[c,d])=>c-a||d-b);
  let run=counts.length===5?(r[0]-r[4]===4?r[0]:r.join()==='14,5,4,3,2'?5:0):0;
  let a=counts[0][0],b=counts[1][0],rank=same&&run?8:a===4?7:a===3&&b===2?6:same?5:run?4:a===3?3:a===2&&b===2?2:a===2?1:0;
  let keys=run?[run]:counts.map(x=>x[1]);
  return Array.from({length:5},(_,i)=>keys[i]||0).reduce((s,x)=>s*15+x,rank)
 }
 let values=[];
 for(let j=0;j<4;j++){
  let all=[...deck.slice(0,5),...deck.slice(5+2*j,7+2*j)],best=0;
  for(let i=0;i<7;i++)for(let k=0;k<i;k++)best=max(best,hand(all.filter((_,q)=>q!==i&&q!==k)));
  values.push(best)
 }
 let win=max(...values),winners=values.map((v,i)=>v===win?i:-1).filter(i=>i>=0),desc=['Carta alta','Um par','Dois pares','Trinca','Sequência','Flush','Full house','Quadra','Straight flush'][floor(win/15**5)];
 let data={winners,desc,deck};if(cardsCache.size>12)cardsCache.clear();cardsCache.set(round,data);return data
}
function cardPlayers(t){
 let {winners,desc,deck}=deal(floor(t/13.5)),sec=t%13.5;
 const arr=estacoes.get('g_poker').a.lugares;
 let ps=arr.map((seat,i)=>{
  const p=campusSeat(true,{andar:1,x:seat.x,y:seat.y},'sit',[1.48,.361,-.361,-1.48][i]);
  Object.assign(p,{ms:t*1000,station:'poker',seat:i,sit:true,y:.646,size:.681,action:sec<2?'Recebendo cartas':sec<9?'Jogando fichas':'Revelando as mãos'});
  if(sec>1.2+i*1.7&&sec<2.57+i*1.7){p.pose='use';p.speech=['Eu abro!','Eu pago.','Aumento duas.','Quero ver!'][i]}
  if(sec>9.55){
   const won=winners.includes(i);p.sit=false;score(p,won,sec-9.55);p.action=won?'Venceu com '+desc:'Perdeu a mão';if(won)p.speech=winners.length>1?'Empatamos!':desc+'!'
  }return p
 });
 if(!isPixel){
  const [x,z]=centro(true,1);
  for(let j=0;j<5;j++)if(sec>2.57+j*1.32){
   box(x+(j-2)*.49,1.242,z+7.191,.443,.071,.713,ICE,.017);
   ball(x+(j-2)*.49,1.306,z+7.193,.097,deck[j]%2?CORAL:INK)
  }
  for(let i=0;i<4;i++){
   let a=ps[i],v=pulse(sec,.12+i*.359,.67+i*.359),chip=1-pulse(sec,1.28+i*1.7,1.91+i*1.7);
   const point=(p,f)=>[lerp(x,p.x,.552*f),lerp(z+7.25,p.z,.519*f)];
   let [u,w]=point(a,v);
   for(let j of sides){
    box(u+j*.207,1.34,w,.399,.062,.58,sec>9.55?WHITE:'3267cc',.027);
    if(sec>9.55)ball(u+j*.207,1.392,w,.084,deck[5+i*2+ +(j>0)]%2?CORAL:INK)
   }
   let [r,h]=sec<9.55?point(a,chip):point(ps[winners[i%winners.length]],pulse(sec,9.55,10.7));
   cyl(r+.121*i,1.362+i*.058,h+.563,.129,.128,confetti[i])
  }
 }
 return ps
}
function gamePad(t){
 const sec=t%11.5,step=floor(sec/.926),u=sec/.926-step;
 let winner=(floor(t/11.5)+1)%2,dir=winner?-1:1,s=step%2?-dir:dir;
 let x=s*((step===8?2.32:2)*u-1),y=lerp(.708*sin(step*7.19),.708*sin((step+1)*7.19),u);
 let scored=step>8||step===8&&abs(x)>1.052;
 return {winner,scored,x,y,left:x<0&&step===8?-y:y,right:x>0&&step===8?-y:y,sec}
}
function screenMatch(x,y,z,w,h,t){
 let g=gamePad(t);
 group(x,y,z,0,()=>{
  box(0,0,0,w,h,.039,'171e4b',.019);
  for(let i=0;i<5;i++)box(0,(i-2)*.191*h,.028,.013*w,.096*h,.016,'7385c2');
  for(let j of sides)box(j*.439*w,.341*h*(j<0?g.left:g.right),.031,.042*w,.257*h,.023,j<0?MINT:PINK,.008,LAMP);
  if(!g.scored)box(g.x*w*.414,g.y*h*.342,.042,.059*w,.069*w,.026,LEMON,0,LAMP);
  else for(let j=-1;j<=1;j++)star(.201*w*j,.061*sin(12*t+j),.056,.088*w,g.winner?PINK:MINT,LAMP)
 })
}
function indoorGames(){
 let get=k=>sessions.find(q=>q.kind===k&&q.time>=0)?.time;
 let [x,z]=centro(true,0),[a,b]=centro(false,0);
 let t=get('g_sinuca');
 if(t!=null){
  const q=partidaSinuca(t),s=q.s,h=1.475,c=x-8.6,d=z+7.91;
  ball(c+s*q.white,h,d,.116,WHITE);if(!q.pocket)ball(c+s*q.red,h,d+q.off,.117,CORAL);
  if(q.sec<1.811)rod([c-s*(4.266-.31*q.cue),h+.368,d],[c-s*(2.038-.327*q.cue),h,d],.054,CREAM);
  if(q.pocket&&q.sec<3.984)hoop(c+s*2.178,h,d-1.032,.253,LEMON,LAMP)
 }
 for(let key of ['g_arcade','b_controles','g_console','b_sofa','arcade','game']){
  let sec=get(key);if(sec==null)continue;
  if(key==='g_console')screenMatch(x-10,1.948,z-6.871,5.271,1.975,sec);
  else if(key==='b_sofa')screenMatch(a-8.12,1.94,b-5.927,6.5,1.94,sec);
  else if(key==='game')screenMatch(-22.634,2.477,18.767,3.976,1.833,sec);
  else for(let k of [0,1]){
   if(key==='g_arcade')screenMatch(x-11.412+k*1.675,1.89,z+2.735,1.151,.809,sec);
   else if(key==='b_controles')screenMatch(a+3+k*5.956,2.245,b-4.343,1.411,1.021,sec);
   else screenMatch(-18.852+k*1.727,1.77,21.322,1.084,.747,sec)
  }
 }
}


// Pingue-pongue nos dois prédios. O quique ocorre depois de cruzar a rede.
// A última bola escapa pela lateral da raquete. Só então se marca o ponto.
function tenisMesa(t){
 const sec=t%11.5,round=floor(t/11.5),leg=min(8,floor(sec/.911)),u=sat((sec-.911*leg)/.911);
 const s=(leg%2?-1:1)*(round%2?-1:1),last=leg===8,miss=last?pulse(u,.57,1):0;
 const x=s*(2*u-1+miss*.21),h=u<.742?.324*(1-u/.742)+arc(u/.742)*.712:.377*(u-.742)/.258;
 const z=lerp(.38*sin(leg*2.46),.38*sin((leg+1)*2.46),u)+miss*.93;
 const scored=last&&abs(x)>=1.03;
 return {x,h,z,scored,winner:s>0?0:1,s,u,sec,contact:!last&&u>.77||u<.21}
}

