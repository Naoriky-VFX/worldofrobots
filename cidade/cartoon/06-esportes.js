// Campo e quadra usam as mesmas linhas, arquibancadas, gols e eixos das partidas.
function sportsBase(){
 for(let k of [0,1]){
  let x=k?-38.76:-52.9,z=27.3,a=k?1:-1,n=k?6:8;
  if(!seen(x,z,8,14))continue;
  paving(x,z,13.57,11.46,k?'#ffa961':'#59be65',.428,0,k?'#8e404d':leaf);
  land(x,z,()=>{
   let h=Y(k?3.848:4.827);
   for(let j=0;j<12;j++)R(-5.874+j*.979,-h,.981,2*h,0,k?(j%2?'#4bbee1':'#53c6ea'):(j%2?'#65c657':'#73d55b'));
   R(-5.875,-h,11.75,2*h,.016,null,snow,.109);
   L(0,-h,0,h,snow,.092);
   if(!k){
    E(0,0,1.89,Y(1.89),null,snow,.084);E(0,0,.117,.093,snow)
   }
   for(let s of sides){
    if(k){L(s*1.97,-h,s*1.97,h,ice,.097);continue}
    R(s<0?-5.875:4.157,-2.091,1.718,4.182,.026,null,snow,.084);
    E(s*3.677,0,.104,.095,snow);
    at(5.832*s,0,()=>{
     R(0,-2.66,.781,4.11,.067,'#144e6c40',D,.053);
     for(let j=0;j<4;j++)L(j*.251,-2.66,j*.251,1.436,'#f9ffeebb',.036);
     for(let j=-9;j<=5;j++)L(0,j*.278-.102,.774,j*.278-.102,'#f8fff3da',.032);
     L(0,-2.775,0,.198,D,.149);L(0,-2.775,0,.198,snow,.092);
     for(let i of sides){L(0,1.441*i,0,1.441*i-1.241,D,.143);L(0,1.441*i,0,1.441*i-1.241,snow,.089)}
    },s,0,1)
   }
   if(k){
    R(-.08,-4.61,.16,5.96,.043,'#1b4777');
    for(let j=0;j<28;j++)L(-.079,-4.532+j*.217,.079,-4.532+j*.217,ice,.031);
    for(let i of sides)gel(-.119,Y(4.16*i)-1.954,.238,2.024,.069,coral)
   }
  });
  for(let j=0;j<2;j++)land(x,z+a*(6.26+1.25*j),()=>{
   let h=.36+j*(k?-.168:.392);
   gel(-n*.631-.394,-.61-h,n*1.262+.788,1.21+h,.153,'#657094');
   R(-n*.631-.295,-.55-h,n*1.262+.59,1,.088,snow);
   for(let i=0;i<n;i++)gel((i-(n-1)/2)*1.251-.538,-.598-h,1.076,.88,.163,i<n*.5?'#10b6dc':coral)
  });
  for(let s of sides){let u=x+s*(n*.636+.845),v=z+a*7.082;L(u,Y(v),u,Y(v)-2.237,D,.073);poly([u,Y(v)-2.22,u+s*.894,Y(v)-1.842,u,Y(v)-1.49],s>0?coral:blue,D)}
 }
 if(seen(18,28.5,10,12)){
  paving(18,28.537,16.75,14.9,'#f5cc88',.792,1);
  for(let s of sides){
   let z=28.72+2.54*s;paving(18,z,15.61,4.948,'#69c578',1.26,0,leaf);
   land(22,z,()=>flag2(.263));
   for(let j=0;j<7;j++)E(15.72+.787*j,Y(z)-.217,.061,.049,'#f8ffe86c');
   for(let i of sides){sakura(18+6.573*i,28.6+6.194*s,.95,s<0);flowerBox(18+i*3.64,Y(28.6+6.312*s),2.564,.861)}
  }
  badge('MINIGOLFE',18,Y(21.609),6.136,1.245,leaf)
 }
 if(seen(43.5,27,16,18)){
  paving(43.5,27.285,27.34,21.123,'#ffda9c',2.717,1);
  paving(43.5,27.072,17.355,12.586,'#ffffe9',1.64,1);
  lake(43.5,27,16,11.35,1.391);
  for(let i of sides){
   let x=43.5+3.16*i;land(x,21.384,()=>{
    shade(0,0,1.013,1.388);gel(-.928,-2.204,1.856,2.938,.116,blue);
    gel(-.911,-2.365,1.822,2.87,.098,i<0?gold:pink);for(let j=0;j<4;j++)L(-.749,.196-j*.164,.749,.196-j*.164,snow,.06)
   });
   land(43.5+i*2.83,33,()=>{for(let i of sides)Q(.346*i,-.86,.646*i,-1.41,.481*i,.223,ice,.115);for(let j=0;j<3;j++)L(-.431,-.616+j*.289,.431,-.616+j*.289,D,.067)});
  }
  for(let a of [33.26,54.81,37.62,49.396]){
   let z=a>35&&a<53?36.21:29.51;
   land(a,z,()=>{
    shade(0,.07,1.396,.721);
    for(let j of sides)gel(j*.668-.501,-.83,1.002,1.91,.153,j<0?sea:coral);
    L(0,.206,0,-2.568,nut,.118);
    E(0,-2.266,1.778,1.17,snow,D,.067);
    for(let j=0;j<6;j++){let u=j*PI/3;poly([0,-2.351,1.762*cos(u),-2.26+1.123*sin(u),1.766*cos(u+.53),-2.26+1.122*sin(u+.53)],a<44?coral:blue)}
    orb2(0,-2.443,.21,.217,gold)
   })
  }
  for(let x of [31.79,56.14])for(let z of [20,35])palmTree(x,z,1.43);
  kiosk(34.45,22.638,1.18,true);
  let p=[];for(let i=0;i<=80;i++){let [x,h,z]=slidePt(i/80);p.push(x,V(z,h))}
  for(let j=0;j<9;j++)gel(52.57,Y(20.43+j*.525)-j*.39,1.684,.61,.124,'#3e92cc');
  for(let [d,c] of [[2.144,D],[1.996,coral],[1.721,snow],[1.535,'#0a8ad4'],[1.014,'#72eaf4']])chain2(p,c,d);
  for(let j=5;j<=78;j+=9)starlet(p[j*2],p[j*2+1],.17,snow)
 }
}
function flag2(h){
 E(0,-h,.302,.215,ink,leaf,.043);L(0,-h,0,-h-1.816,D,.093);L(0,-h,0,-h-1.816,snow,.051);
 poly([0,-h-1.811,.941,-h-1.801,.784,-h-1.479,.942,-h-1.161,0,-h-1.155],coral,D,.055);starlet(.382,-h-1.488,.223,snow,null,5)
}
function gameDetails(){
 fishArt();
 for(let [k,{n,ar:a}] of live.items){
  if(!['orb','pearl','gem'].includes(k))continue;
  for(let o=0;o<n*STRIDE;o+=STRIDE){
   const x=a[o+12],h=a[o+13],z=a[o+14],y=V(z,h);if(!visible(x,y,1,4)||z<20||z>34)continue;
   let r=hypot(a[o],a[o+1],a[o+2]);
   if(x<-31&&x>-61&&abs(r-(x<-46?Campo.raio:.219))<.0005){
    E(x,Y(z)-.227,.235,.109,'#16234b63');
    at(x,y,()=>{
     orb2(0,0,.251,.251,snow,D,.032);
     if(x< -46){for(let j=0;j<5;j++){let u=TAU*j/5;E(.203*cos(u),.203*sin(u),.041,.071,ink,null,0,u)}E(0,0,.077,.077,ink)}
     else {Q(-.225,.069,0,-.146,.22,.077,blue,.091);Q(0,-.219,.194,.031,.025,.213,gold,.095)}
    },x<-46?.715:1,x<-46?futebol.ball.spin:t*4.516)
   }else if(x>13&&x<23&&z>24&&z<33&&r<=.123&&h<=.414||x>-23&&x<-15&&abs(r-.079)<.001&&abs(z-28.76)<1.6){
    if(r>.001){E(x,Y(z)-.226,r,.058,'#15204063');orb2(x,y,r,r,snow,D,.018)}
   }else if(x>35&&x<52&&r<.118&&a[o+18]>.89){
    E(x,y,r,.99*r,ice,'#389fcc',.01)
   }
  }
 }
 for(let [r,p] of poses)if(p.x>35&&p.x<53&&p.z>22&&p.z<34&&seen(p.x,p.z,3,5)&&p.pose==='dive'&&p.y<1.72)for(let j=0;j<19;j++){
  let a=j*2.41,u=(j/19+t*1.7)%1;E(p.x+cos(a)*(1+u),V(p.z+.54*sin(a),.56+1.232*arc(u)),.083,.137,ice)
 }
}
