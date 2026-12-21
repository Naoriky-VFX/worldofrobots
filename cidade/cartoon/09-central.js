function tableBall(x,y,scale,key){
 let v=freq(key,-1);if(v<0)return;let q=tenisMesa(v);
 if(!q.scored){let u=x+scale*q.x;E(u,y-.768+q.z*.56,.161,.077,'#17163d50');orb2(u,y-.932-.77*q.h+.56*q.z,.139,.139,snow,D,.028)}
}
function casino(x,y,sec,poker=false){
 at(x,y,()=>{
  let {deck,winners}=deal(floor(sec/13.5)),v=sec%13.5;
  for(let i=0;i<5;i++){
   let ix=(i-2)*.473,vis=!poker||v>2.57+i*1.32;
   gel(ix-.211,-.341,.422,.676,.052,vis?snow:grape,D,.021);
   if(vis){let c=deck[i]%2?coral:ink;print('A23456789TJQK'[deck[i]%13],ix,-.081,.263,c,.339);starlet(ix,.157,.085,c)}
  }
  for(let i=0;i<4;i++){
   let a=TAU*(i/4+.085),k=1-.36*(pulse(v,1.28+i*1.7,1.91+i*1.7)-pulse(v,9.55,10.7));
   for(let j=0;j<3;j++)orb2(1.799*cos(a)*k+j*.158,1.014*sin(a)*k-j*.106,.167,.121,v>9.55&&winners.includes(i)?gold:sweets[i],D,.027)
  }
 })
}
function felt(x,y){
 for(let j of sides)for(let i of sides)orb2(x+2.419*j,y+.891*i,.54,.416,coral);
 orb2(x,y+.232,2.705,1.763,nut);orb2(x,y,2.735,1.691,gold);
 E(x,y,2.483,1.451,'#158a80',snow,.074);E(x,y,2.199,1.249,null,'#ffed857d',.042)
}
function central(dyn){
 if(!dyn){
  for(let x of [4,24])couch(x,6.697,x<10?sea:coral,4.786);
  for(let q of G.postos.slice(0,17)){
   if(q.y>215||q.x<96||q.x>461)continue;
   let x=q.x/20,y=q.y/20;E(x,y,.865,.456,ink,aqua,.059);E(x,y,.628,.327,null,'#8bffce8a',.037)
  }
  for(let x of [23.8,26]){
   gel(x-.861,8.333,1.722,2.548,.16,ink);gel(x-.603,8.638,1.206,1.981,.121,'#676497');L(x-.681,9.232,x+.681,9.232,ice,.096)
  }
  for(let j of sides)gel(12.739+1.211*j,2.728,1.349,1.218,.211,'#202641');
  gel(3.047,11.958,4.706,2.551,.196,'#bc7440');
  R(3.254,12.103,4.292,2.179,.122,'#12996e',D);
  for(let i of sides)for(let j=-1;j<=1;j++)E(5.4+j*2.074,13.189+i*1.018,.131,.113,ink);
  felt(14,13.231);tablePing(22.6,13.949,4.832)
 }else{
  display(4,3.564,4.428,1.747,freq('g_console',t));display(24,3.564,4.428,1.747,t*.43);
  for(let x of [2.2,4])cabinet(x,10.089,x<3?coral:blue,freq('g_arcade',t));
  let u=freq('g_entrega',-1);
  if(u>0&&u<4.1){
   let v=pulse(u,1.2,3.5),x=8.7+v*2,y=6.9-.648*arc(v);
   sheen(x,y,1.478,aqua);gel(x-.41,y-.262,.822,.527,.072,snow);chain2([x-.41,y-.246,x,y+.033,x+.41,y-.246],blue,.056)
  }
  let w=freq('g_sinuca'),q=partidaSinuca(w);
  if(q.sec<1.73&&w>0){let x=5.4+q.white*q.s;L(x-q.s*(1.503+.439*q.cue),13.218,x-q.s*(.179+.44*q.cue),13.218,gold,.082)}
  orb2(5.4+q.white*q.s,13.21,.119,.123,snow,D,.034);
  if(!q.pocket)orb2(5.4+q.red*q.s,13.212+q.off,.119,.123,coral,D,.035);
  casino(14,13.21,freq('g_cartas'));tableBall(22.6,13.949,2.195,'g_tenis')
 }
}
