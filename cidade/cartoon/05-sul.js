// Mobília em unidades projetadas, compartilhada entre os dois bairros.
function terminal(x,y,s,c=sea){
 at(x,y,()=>{
  shade(0,.128,1.318,.269);gel(-1.3,-.815,2.6,.949,.168,'#f0ac6e');
  R(-.245,-.928,.49,.427,.065,D);gel(-.922,-1.84,1.844,1.19,.135,ink);
  R(-.797,-1.735,1.594,.937,.096,grad(-1.74,1.04,blue,D));
  for(let i=0;i<3;i++)L(-.63,-1.51+.195*i,-.063+.25*(i%2),-1.51+.195*i,i%2?gold:aqua,.064);
  emblem(.51,-1.244,.299,c);
  gel(-.695,-.51,1.39,.296,.066,snow,D,.04);orb2(.973,-.352,.131,.118,ice,D,.036);
  gel(-.674,.075,1.348,.74,.241,c)
 },s)
}
function display(x,y,w,h,sec=0){
 gel(x-w*.546,y-h*.628,w*1.092,h*1.255,h*.171,D);
 R(x-w*.5,y-.5*h,w,h,.093,grad(y-.5*h,h,'#141333','#383173'));
 if(far)return;
 let q=gamePad(sec);
 for(let i=-2;i<=2;i++)R(x-.018*w,y+i*h*.2-h*.042,.036*w,h*.084,.1,'#ffffff78');
 for(let i of sides)R(x+i*w*.414-w*.03,y+(i>0?q.right:q.left)*h*.24-h*.174,w*.06,h*.348,.072,i>0?coral:aqua);
 if(!q.scored)orb2(x+q.x*w*.348,y+q.y*h*.24,h*.096,h*.096,gold,null);else starlet(x,y,h*.397,gold,null,5)
}
function cabinet(x,y,c,sec=0,s=1){
 at(x,y,()=>{
  shade(0,0,.792,.153);gel(-.668,-2.38,1.336,2.38,.163,D);
  gel(-.59,-1.122,1.18,1.083,.125,c);R(-.23,-.58,.46,.302,.051,D);L(-.08,-.443,.08,-.443,gold,.037);
  display(0,-1.61,1.09,.72,sec);gel(-.74,-2.69,1.48,.622,.145,c);
  for(let j=-1;j<=1;j++)starlet(j*.39,-2.369,.184,snow,D,5);
  gel(-.699,-1.194,1.398,.4,.087,c);L(-.32,-1.032,-.32,-1.304,D,.085);orb2(-.32,-1.262,.117,.117,coral,D,.035);
  for(let i=0;i<2;i++)orb2(.136+i*.253,-1,.089,.073,i?gold:aqua,D,.027)
 },s)
}
function couch(x,y,c,w=5){
 at(x,y,()=>{
  R(-2.8,-1.146,5.6,1.74,.34,'#30224574');
  for(let i of sides){gel(i*1.237-1.239,-1.77,2.478,1.5,.228,c);gel(i*1.173-1.179,-.788,2.358,1.144,.211,c);
   gel(2.433*i-.325,-1.09,.65,1.443,.237,c);at(i*1.657,-.838,()=>gel(-.406,-.436,.812,.817,.214,i>0?gold:sea),1,i*.24)}
 },w/5.615)
}
function disco(x,y,w,h,sec){
 R(x-w/2-.178,y-h/2-.178,w+.356,h+.356,.308,ink,lilac,.061);
 const c=[coral,gold,aqua,pink,'#c96bfa','#fff8a3','#488eff'];
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  let v=c[(i*2+floor(sec*3)+j*3)%7];
  R(x+(i-3)*w/6+.026,y+(j-3)*h/6+.026,w/6-.052,h/6-.052,.057,v)
 }
}
function tablePing(x,y,w=5.07){
 at(x,y,()=>{
  for(let i of sides)gel(i*2.12-.103,-.4,.206,1.394,.063,D);
  gel(-2.558,-1.883,5.116,2.308,.122,'#1373c9');
  R(-2.489,-1.8,4.978,2.036,.049,'#348ee1',snow,.079);L(-2.49,-.807,2.49,-.807,snow,.052);
  L(0,-2.286,0,.157,ink,.111);L(.034,-2.251,.034,-.216,ice,.057);
  for(let i of [-2.286,-.216])orb2(0,i,.082,.098,ink)
 },w/5.07)
}
function bounce(x,y,s,c){
 at(x,y,()=>{shade(0,.099,1.56,.822);orb2(0,-.293,1.5,.984,c);E(0,-.355,1.113,.694,grad(-1.1,1.48,ink,'#433872'),D);E(0,-.355,.893,.525,null,'#ffffff55',.049);starlet(0,-.329,.424,'#ffffff50',null,5)},s)
}
function closetAt(x,y,c,s=1){
 at(x,y,()=>{
  gel(-.732,-1.67,1.464,2.43,.13,'#362458');L(-.62,-1.34,.62,-1.34,c,.094);
  Q(.053,-.97,.28,-1.541,-.046,-1.331,gold,.058);
  poly([-.258,-.96,-.702,-.62,-.51,-.338,-.344,-.427,-.344,.172,.344,.172,.344,-.427,.51,-.338,.702,-.62,.258,-.96],c,D,.073);
  Q(-.224,-.95,0,-.635,.224,-.95,snow,.072);starlet(0,-.326,.18,snow);
  E(0,1.28,.531,.27,'#ffffff19',c)
 },s)
}
function roomFloor(x,z,w,d,c,f,title){
 paving(x,z,w,d,f,.51,1,c);
 land(x,z-d/2,()=>{
  let h=Y(d);
  gel(-w/2,-1.33,w,2.346,.278,mix2(c,D,.57));
  for(let i of sides){
   gel(i*(w/2-.09)-.088,-.426,.176,h+.426,.081,c);
   gel(i*w*.315-w*.128,-.993,w*.256,1.55,.166,'#388ab6');
   for(let j of sides)L(i*w*.315+j*w*.036,-.941,i*w*.315+j*w*.036,.54,ice,.09);
   L(i*w*.311,-.213,i*w*.341,-.67,'#ffffff84',.112)
  }
  gel(-w/2-.09,-1.616,w+.18,.396,.131,c);
  badge(title,0,-.822,min(w*.45,title.length*.737+1.14),min(1.491,w*.143),mix2(c,D,.52))
 })
}
function projects(){
 roomFloor(-46,-29.5,18,17,sea,'#bce8dd','ENGENHOCAS');
 for(let x of [-51.54,-47.71])for(let z of [-33.81,-29.06])terminal(x,Y(z),1.19);
 terminal(-39.715,Y(-33.765),1.18,blue);terminal(-39.715,Y(-28.841),1.27,blue);
 land(-43.55,-30.891,()=>{gel(-1.575,-1.679,3.15,3.27,.296,'#ef9456');orb2(0,0,1.135,.792,D);E(0,-.113,.96,.623,aqua);for(let i of sides)for(let j of sides)orb2(i*.918,j*1.812,.491,.347,blue)});
 gel(-53.691,Y(-23.446)-.741,5.452,1.328,.294,'#ffcf60');terminal(-51.371,Y(-23.411),.816,blue);
 gel(-45.202,Y(-23.741)-.675,5.593,1.35,.281,nut);badge('CAFÉ',-42.4,Y(-23.95)-1.29,3.416,1.064,nut);for(let i of sides){orb2(-42.483+i*.844,Y(-23.82)-.317,.381,.254,snow);E(-42.483+i*.844,Y(-23.82)-.385,.269,.121,nut)}
 roomFloor(15.238,-32.5,26,11,lilac,'#9984cb','IMPÉRIO DO GERALT');
 gallery();
 for(let j=0;j<3;j++){
  const x=6.284+8.97*j;
  roomFloor(x,-22.776,8.462,8.177,[pink,lilac,sea][j],['#cc85b8','#8d83ce','#7bd69d'][j],['DANÇA','APOIO','ARENA'][j]);
  for(let i of sides){if(j===1)terminal(x+2.038*i,Y(-24.183),1.081,lilac);else if(!j)disco(x+2*i,Y(-22.862),3.5,2.774,1)}
  if(j===2){E(x,Y(-22.333),2.36,1.719,'#237972',snow,.122);starlet(x,Y(-22.333),1.11,gold,null,5)}
 }
 for(let bot of [false,true])for(let slot=0;slot<max(4,2*(2+extraRows()));slot++){
  let [x,z]=lotXY(bot,slot);
  const l=lots.find(q=>q.used&&q.bot===bot&&q.slot===slot),c=l?hexa(l.c):bot?pink:sea;
  if(l){
   // (Mundo dos Robôs) Salão: desenhado uma vez, pelo primeiro lote (08-salao.js).
   const h=l.hall;if(!l.first||!seen(h.x,h.z,h.w/2+1,h.d/2+1))continue;
   roomFloor(h.x,h.z,h.w,h.d,c,mix2(c,snow,.71),l.title);
   for(const m of h.mesas)terminal(m.x,Y(m.z-1.151),.916,c)
  }else{
   if(!seen(x,z,7,10))continue;
   paving(x,z,11.8,8.73,'#ffdf9c');let y=Y(z);
   R(x-5.54,y-2.873,11.08,5.746,.586,'#76cc72',leaf,.061);
   g.setLineDash([.41,.29]);R(x-5.14,y-2.55,10.28,5.1,.384,null,snow,.102);g.setLineDash([]);
   for(let i of sides)for(let j of sides)gel(x+5.09*i-.128,y+2.51*j-.473,.256,.638,.062,'#df9457');
   E(x,y,1.185,.87,'#effda5',leaf);L(x-.577,y,x+.577,y,leaf,.255);L(x,y-.495,x,y+.495,leaf,.255);
   sakura(x-3.796,z-1.689,1.106,bot);flowerBox(x+3.026,y+1.979,2.78,.77,c);
   if(slot%4===3){
    gel(x+2.758,y-4.73,.412,4.526,.117,gold);L(x+3,y-5.11,x-1.55,y-4.265,D,.088);gel(x-1.88,y-4.432,6.42,.38,.124,gold);
    gel(x+2.066,y-3.891,1.482,1.544,.235,gold);gel(x+2.28,y-3.75,.981,.74,.072,blue);L(x-1.51,y-4.06,x-1.51,y-2.155,D,.064);orb2(x-1.51,y-2.1,.225,.251,gold)
   }
  }
 }
}
function plazaArt(){
 if(top<Y(-15))projects();
 if(seen(-2.667,0,12,17)){
  let x=-2.667;
  paving(x,0,5.82,23,'#ffd796');E(x,0,6.68,4.951,'#ffdb9e',nut,.09);E(x,0,5.83,4.313,'#ffeece','#ffb472',.18);
  for(let s of sides)for(let j of sides){sakura(x+6.48*s,j*4.131,1.264,true);seatAt(x+4.421*s,3.527*j,s*.764*j)}
  orb2(x,0,2.593,1.898,'#f0bd74');E(x,-.166,2.334,1.62,'#42dfe4',snow,.156);
  gel(x-.521,-2.36,1.042,2.333,.262,'#ffc681');orb2(x,-2.187,1.47,.713,'#f5d67f');E(x,-2.346,1.352,.48,sea,snow,.083);emblem(x,-3.136,1.035,snow,true)
 }
 if(seen(-45,0,14,15)){
  paving(-45.347,-.45,23.62,17.78);
  for(let x of [-51.08,-39.99]){
   paving(x,-2,10.211,11.89,'#96d864',1.461,0,leaf);
   if(x>-44)lake(x,-1.447,8.92,6,1.796);
   for(let i of sides){palmTree(x+i*3.66,-5.479,1.173);bush(x+4.21*i,Y(2.684),1.042,'#51bd72',true)}
   for(let i=-5;i<6;i++)orb2(x+i*.872,Y(-3.063)+.164*sin(11*i),.615,.419,'#bea39f',nut)
  }
  badge('ZOO',-45.55,Y(-8.4),5,1.742,leaf)
 }
 if(seen(-20,0,12,16)){
  roomFloor(-20.33,-6.55,17.37,6.024,coral,'#ffe2b4','SHOPPING');
  for(let i=-2;i<=2;i++)terminal(-20.33+3.02*i,Y(-7.391),.864,sweets[i+2]);
  for(let j=0;j<=1;j++){
   let x=j?-15.82:-25.15,c=j?pink:'#ea803b';
   roomFloor(x,1.638,8.68,8.17,c,j?'#ffbdde':'#ffdeb3',j?'MODA':'PÃES');
   let y=Y(-1.64);
   for(let i=-6;i<=6;i++)gel(x+.631*i-.315,y-.543,.63,.879,.213,i%2?snow:c,plum,.042);
   if(j)for(let i=-2;i<=2;i++)closetAt(x+1.52*i,Y(.617),sweets[i+1+2],.941);
   else {
    gel(x-3.714,Y(1.14)-.926,7.428,1.561,.196,'#d48b54');
    for(let k=-2;k<=2;k++){gel(x+k*1.368-.631,-.481,1.262,1.16,.194,snow);
     for(let a of sides){orb2(x+k*1.368+.267*a,.068,.243,.48,'#ffb83c',nut,.039,.335);for(let i=-1;i<2;i++)L(x+k*1.368+.267*a-.09,.194*i,x+k*1.368+.267*a+.083,.194*i+.068,snow,.043)}}
   }
  }
 }
 if(seen(-15.48,27,15,14)){
  roomFloor(-15.48,25.935,23.38,15.49,pink,'#c988bc','FLIPERAMA');
  couch(-22.78,Y(22.81),coral,5.1);
  gel(-24.611,Y(24.22)-.48,3.662,1.31,.182,'#f6ab5f');
  for(let s of sides){gel(-9.77+s*3.711-.529,Y(21)-2.441,1.058,2.742,.147,ink);
   for(let j=0;j<=1;j++)orb2(-9.77+s*3.711,Y(21)-1.816+j*1.265,.434,.466,'#533585',pink)}
  tablePing(-19.31,Y(28.762));bounce(-23.337,Y(36.35),1.62,pink);
  for(let i of sides){bush(-15.48+10.73*i,Y(32.22),1,'#7bd337',true);lantern(-15.48+10.816*i,34.831,.976)}
 }
}
function southMotion(){
 if(seen(-2.667,0,4,8))for(let i of sides)for(let j of sides){
  let x=-2.667,a=-2.319+j*.197,b=.842*j;
  Q(x+1.166*i,a,x+2.26*i,-2.953,x+1.793*i,b,ice,.082);
  let u=(t*1.34+i*.215+j*.262+1)%1;E(x+i*(1.166*(1-u)**2+2*2.26*u*(1-u)+1.793*u*u),a*(1-u)**2-5.906*u*(1-u)+b*u*u,.083,.106,snow);
  E(x+i*1.793,b,.324+.108*sin(t*7),.119,null,ice,.045)
 }
 if(seen(-15.48,26,15,15)){
  if(seen(-22.634,18.69,3,5))display(-22.634,Y(18.69)-.403,4.329,2.222,freq('game',t));
  for(let i=0;i<4;i++){let x=-18.85+i*1.727;if(seen(x,20.45,2,6))cabinet(x,Y(20.45),sweets[i],freq('arcade',t)+i%2*.016)}
  disco(-9.77,Y(26.72),7.99,6.267,t)
 }
 if(seen(-39,-1,6,6))waves(-43.12,Y(-3.3),6.63,3.08,ice,1.33);
 if(seen(43.5,27,13,12))waves(36.48,Y(22.84),14.52,6.481,ice,1.413)
}
