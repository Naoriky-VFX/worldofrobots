function kiosk(x,z,s=1,juice=false){
 if(!seen(x,z,5,8))return;
 const c=juice?'#ff923d':'#fe5172';
 land(x,z,()=>{
  shade(0,.026,1.65,.423);
  for(let i of sides)gel(i*1.112-.065,-2.1,.13,1.982,.058,gold,nut,.044);
  gel(-1.239,-.896,2.478,.914,.108,c);
  for(let j=0;j<6;j++)R(-1.112+j*.413,-.861,.195,.841,.026,snow);
  gel(-1.367,-.95,2.734,.192,.062,'#ffc470');
  for(let j=0;j<5;j++){
   let u=-.906+j*.458;
   gel(u-.119,-1.269,.238,.289,.053,juice?sweets[j]:snow,D,.034);
   if(juice){L(u,-1.249,u+.073,-1.482,pink,.052);L(u-.113,-1.254,u+.123,-1.254,snow,.034)}
   else orb2(u,-1.337,.136,.145,sweets[j],plum,.028)
  }
  gel(-1.5,-2.568,3,.943,.193,c,D);
  for(let i=-3;i<=3;i++){
   let a=i*.421;R(a-.211,-2.48,.422,.792,.041,i%2?snow:c);
   E(a,-1.689,.207,.188,i%2?snow:c,D,.045);R(a-.206,-1.88,.414,.195,0,i%2?snow:c)
  }
  badge(juice?'SUCOS':'DOCES',0,-2.571,1.899,.665,juice?'#ff753c':'#c82b68');
 },s)
}
function parkBase(){
 if(!seen(33,0,31,24))return;
 paving(19.593,-.3,20.284,19.63,'#fff0c0',2);
 paving(45.6,-.11,25.7,20.3,'#ffe7b1',2.03);
 for(let [x,z,s] of [[40,-2,1.4],[44,-1,1.67],[49,-3,1.52],[43,2,.85],[51,.2,.95]])sakura(x,z,s,x===49);
 for(let i of sides){
  lantern(19.593+8.862*i,-8.769,1.07);lantern(45.6+11.56*i,-8.94);
  flowerBox(19.59+7.12*i,Y(-9.4),3.19,.864);
  flowerBox(45.6+10.26*i,Y(9.37),4.26,.916);
 }
 for(let [i,[x,z]] of [[12.643,7.17],[26.43,-6.507],[54.84,7.46],[35.17,7.23]].entries())kiosk(x,z,1.161,i>1);
 if(seen(31.59,9.84,5,7))land(31.59,9.84,()=>{
  for(let s of sides){
   gel(s*2.67-.389,-2.727,.778,2.834,.259,grape);gel(s*2.67-.183,-2.523,.366,2.342,.144,gold,plum);
   for(let j=0;j<5;j++)E(s*2.67,-.395-.44*j,.089,.089,snow);
   gel(s*2.67-.5,-.292,1,.378,.12,coral);orb2(s*2.67,-2.73,.451,.49,gold)
  }
  Q(-2.66,-2.58,0,-4.9,2.66,-2.58,D,.82);Q(-2.66,-2.58,0,-4.9,2.66,-2.58,gold,.66);
  badge('PARQUE',0,-3.434,4.11,1.328,'#9e42a5');
  for(let i of sides)starlet(i*2.429,-2.914,.32,snow,D,5)
 });
 // Apoios e trilhos no mesmo traçado paramétrico do mundo.
 if(seen(45.5,-1,13,19)){
  let paths=[[],[]];
  for(let i=0;i<=210;i++)for(let j=0;j<2;j++){let [x,y,z]=rail(i*TAU/210,j?.497:-.497);paths[j].push(x,V(z,y))}
  for(let i=0;i<26;i++){
   let [x,y,z]=rail(i*TAU/26),a=Y(z),b=V(z,y);
   if(y>.71){gel(x-.187,b,.374,a-b,.102,'#ff9a50',nut,.052);gel(x-.272,a-.213,.544,.252,.074,coral)}
  }
  for(let i=0;i<210;i+=2){
   let a=paths[0][i*2],b=paths[0][2*i+1],u=paths[1][i*2],v=paths[1][i*2+1];
   L(a,b,u,v,nut,.185);L(a,b,u,v,gold,.078)
  }
  for(let p of paths){
   chain2(p,D,.298);chain2(p,coral,.202);
   chain2(p.map((k,i)=>i%2?k-.058:k),'#ffbd9c',.053)
  }
  for(let i=0;i<4;i++)gel(42.08,5.261+i*.312,6.84,.431,.069,'#fff0bd',nut);
  for(let j=0;j<5;j++)gel(41.89,4.008+j*.295,7.22,.327,.057,'#efab5a',nut,.041);
  for(let i of sides){lantern(45.5+i*3.328,7.495,.934);flowerBox(45.5+i*4.492,6.053,1.94)}
 }
 if(seen(16.52,-5,10,21)){
  const [x,z]=wheel;land(x,z,()=>{
   gel(-6.27,-1.827,12.54,5.77,1.29,'#ffce72',nut,.081);
   R(-5.938,-1.478,11.876,5.017,.91,'#ffebb3',nut,.042);
   for(let k of sides){
    L(4.36*k,.531,0,-6.042,D,.769);L(4.36*k,.531,0,-6.042,'#398ac4',.602);
    L(4.36*k,.531,0,-6.042,gold,.17);
    gel(4.36*k-.651,.21,1.302,.819,.191,coral);
    flowerBox(k*3.956,2.817,3.506,.81,pink)
   }
   for(let j=0;j<3;j++)gel(-1.998,3.37+j*.312,3.996,.35,.073,'#ffb867',nut)
  })
 }
 land(25,1.9,()=>{
  shade(0,.43,4.12,2.74);
  E(0,0,4.018,2.321,coral,D,.115);
  E(0,-.219,3.909,2.274,gold,D,.073);
  E(0,-.318,3.708,2.224,'#fde9bd',nut);
  for(let i=0;i<39;i++){let a=TAU*i/39;E(3.863*cos(a),2.241*sin(a)-.084,.071,.071,i%2?snow:'#ff916c')}
  gel(-.399,-3.777,.798,3.536,.133,coral);gel(-.17,-3.725,.34,3.418,.069,snow)
 });
}
function rideTime(k){return sat(freq(k)-4,0,18)}
function fairMotion(){
 if(!seen(33,-.3,32,25))return;
 for(let [x,z] of [[12.643,7.17],[26.43,-6.507],[54.84,7.46],[35.17,7.23]]){
  if(!seen(x,z,4,8))continue;
  const a=x+1.885,v=Y(z);
  for(let j=0;j<5;j++){
   let u=a+.471*cos(j*2.4)+.138*sin(t*1.4+x+j*.61),y=v-1.61-j*.388+.074*sin(t*2.2+j);
   Q(a,v-.191,u+.18,y+.73,u,y,D,.025);
   orb2(u,y,.311,.398,sweets[(j+3)%7],D,.043)
  }
 }
 if(seen(wheel[0],wheel[1],9,22)){
  let [x,z]=wheel,u=rideTime('wheel'),phi=rideLoop(u),v=V(z+.54,8.919);
  at(x,v,()=>{
   for(let r of [6.188,5.441,4.297]){
    E(0,0,r,r*pyC,null,D,r>5?.263:.136);
    E(0,0,r,r*pyC,null,r<6?coral:gold,r>5?.172:.076)
   }
   for(let j=0;j<32;j++){
    let a=phi+j*TAU/32,b=a+TAU/64;
    chain2([sin(a)*6.18,cos(a)*6.18*pyC,sin(b)*5.458,cos(b)*5.458*pyC,sin(a+PI/16)*6.18,cos(a+PI/16)*6.18*pyC],nut,.135);
    chain2([sin(a)*6.18,cos(a)*6.18*pyC,sin(b)*5.458,cos(b)*5.458*pyC,sin(a+PI/16)*6.18,cos(a+PI/16)*6.18*pyC],gold,.074);
    if(j%4===0){
     let h=6.18;
     for(let i of sides)L(sin(a+i*.42)*1.3,cos(a+i*.42)*1.3*pyC,sin(a)*4.296,cos(a)*4.296*pyC,coral,.123);
     L(0,0,h*sin(a),h*pyC*cos(a),D,.279);
     L(0,0,h*sin(a),h*pyC*cos(a),gold,.186);
     for(let i=0;i<8;i++)E((i*.44+1.48)*sin(a),(i*.44+1.48)*pyC*cos(a),.065,.065,snow)
    }
    E(sin(a)*6.18,cos(a)*6.18*pyC,.116,.116,(floor(t*5)+j)%4?snow:coral,nut,.031)
   }
   E(0,0,1.77,1.46,gold,D,.107);E(0,0,1.564,1.264,grape,D,.072);
   for(let j=0;j<14;j++)E(sin(j*TAU/14)*1.426,cos(j*TAU/14)*1.116,.074,.074,snow);
   emblem(0,.035,1.262,'#ffcb65')
  });
  let cars=Array.from({length:8},(_,i)=>[i,vehicle('wheel',i,u)]).sort((a,b)=>b[1].y-a[1].y);
  for(let [i,p] of cars){
   const c=sweets[i],a=i*PI/4+phi;
   L(x+6.18*sin(a),v+6.18*pyC*cos(a),p.x,V(p.z,p.y)-1.59,D,.12);
   land(p.x,p.z,()=>{
    R(-1.412,-1.437,2.824,1.813,.341,'#4a3963',D,.079);
    R(-1.29,-1.318,2.58,1.464,.239,grad(-1.32,1.44,'#4d6696','#a6e8e7','#3297af'),D);
    for(let s of sides)gel(1.314*s-.084,-1.557,.168,1.781,.072,'#ffe79b',D,.042);
    orb2(0,-1.596,1.476,.477,c,D,.077);
    gel(-1.548,-1.605,3.096,.212,.086,snow,D,.058);
    orb2(0,-2.059,.159,.138,gold);
    gel(-1.439,-.162,2.878,.646,.245,c,D,.082);L(-1.244,.274,1.244,.274,'#ffdf8a',.071);
    starlet(0,.063,.222,gold,D,5)
   },1,p.y)
  }
 }
 if(seen(45.5,-1,13,21)){
  for(let i=0;i<2;i++){
   let p=vehicle('coaster',i,rideTime('coaster'));
   at(p.x,V(p.z,p.y),()=>{
    for(let s of sides)E(s*.497,.24,.219,.21,D);
    gel(-.85,-.886,1.7,.972,.242,i?blue:coral,D,.081);
    gel(-.69,-.566,1.38,.666,.116,'#47375d');
    gel(-.883,-.18,1.766,.495,.171,i?blue:coral,D,.073)
   },1,.4*p.tilt*sin(p.a))
  }
 }
 if(seen(25,1.9,5,11)){
  for(let i=0;i<6;i++){
   let p=vehicle('pony',i,rideTime('pony'));
   at(p.x,V(p.z,p.y),()=>{
    gel(-.08,-2.675,.16,2.882,.064,gold,nut,.033);
    for(let j of sides){L(.37*j,.053,.541*j,.396,nut,.227);L(.37*j,.053,.541*j,.396,snow,.118)}
    orb2(0,0,.627,.311,snow,nut);orb2(-.59,-.035,.269,.169,sweets[i],nut);orb2(.534,-.295,.274,.375,sweets[i],nut);
    orb2(.743,-.284,.284,.254,snow,nut);E(.766,-.354,.04,.051,D)
   },sin(p.a)>0?1:-1,0,1)
  }
  at(25,V(1.9,4.37),()=>{
   E(0,0,4.046,1.525,coral,D,.092);
   for(let i=0;i<18;i++){
    let a=i*TAU/18;
    g.beginPath();g.moveTo(0,-1.549);g.ellipse(0,-.143,3.927,1.379,0,a,a+TAU/18);g.closePath();finish(i%2?'#ff486e':'#fff4d8',nut,.019)
   }
   for(let i=0;i<12;i++){
    let a=PI*i/11;orb2(cos(a)*3.815,sin(a)*1.34-.091,.469,.274,i%2?coral:'#ffdb7b',nut,.042)
   }
   orb2(0,-1.57,.295,.275,gold);
   L(0,-1.65,0,-2.656,nut,.088);
   poly([.046,-2.657,.947,-2.442+.079*sin(t*3),.046,-2.111],coral,nut)
  })
 }
}
function belt(p){
 if(p.pose!=='ride'||p.z>12)return;
 const w=p.x>31?.79:p.x<22?.622:.43,v=V(p.z,p.y);
 if(p.x>22&&p.x<31)return;
 at(p.x,v,()=>{
  gel(-w,-.235,w*2,.184,.076,'#ffc144',D,.056);
  for(let j of sides)E(w*j*.864,-.145,.047,.048,snow)
 },1,p.x>31?.35*p.tilt*sin(p.a):0)
}

