function booth(x,z,s=.91,k=0){
 group(x,0,z,0,()=>{
  box(0,.573,0,2.41,1.114,1.189,'f14754',.099);
  for(let i=-2;i<=2;i++)box(i*.46,.6,.602,.238,.903,.034,CREAM,.011);
  box(0,1.143,0,2.564,.194,1.351,'ffc04e',.08);
  for(let i of sides)cyl(i*1.095,1.701,-.354,.068,1.791,GOLD,METAL);
  for(let i=-3;i<=3;i++){
   const c=i%2?CORAL:WHITE;
   group(i*.39,2.554,0,0,()=>box(0,0,0,.404,.18,1.904,c,.077),.267);
   box(i*.39,2.21,.88,.401,.417,.232,c,.11)
  }
  for(let i=-2;i<=2;i++){
   const x=i*.407,c=confetti[i+2+k];
   cyl(x,1.446,0,.123,.421,c);cyl(x,1.686,0,.157,.086,WHITE);
   if(!k)ball(x,1.805,0,.144,c);
   else rod([x,1.714,0],[x+.075,1.972,0],.031,PINK)
  }
 },0,0,s);
}

// Centro do veículo e tangente usados tanto pela carroceria quanto pelo passageiro.
const wheel=[16.52,-5.084],pony=[25,1.9],railCenter=[45.5,-1],RIDE=18;
function rideLoop(t){
 const v=sat(t/RIDE);return TAU*(v-sin(TAU*v)*.82/TAU);
}
function rail(a,d=0){
 const s=sin(a),c=cos(a),u=sat((1-c)*1.02);
 return [railCenter[0]+(10+d)*s,.565+u*(3.64-1.73*cos(3*a+.59)+1.196*sin(2*a-.521)),railCenter[1]+(6.45+d)*c]
}
function vehicle(kind,k,t){
 const a=rideLoop(t);
 if(kind==='coaster'){
  let v=a+(k===0?.102:-.102)+.09*sin(a*2)*sin(a*.5);
  const p=rail(v),d=add(rail(v+.004),mul(rail(v-.004),-1));
  return {x:p[0],y:p[1]+.462,z:p[2],a:atan2(d[0],d[2]),tilt:-atan2(d[1],hypot(d[0],d[2])),bank:.09*sin(2*v)}
 }
 if(kind==='wheel'){
  const b=a+k*TAU/8;
  const bank=.046*sin(2*b)+.018*sin(t*1.5+k)*sin(a/2);
  return {x:wheel[0]+sin(b)*6.18+sin(bank)*1.729,y:8.919-cos(b)*6.18-cos(bank)*1.729,z:wheel[1]+2.044,a:0,tilt:0,bank}
 }
 const b=a*2+(k-.5)*TAU/6;
 return {x:pony[0]+sin(b)*2.72,y:1.19+.226*sin(a*7+k),z:pony[1]+cos(b)*2.72,a:b+PI*.5,tilt:0,bank:0}
}
function parks(){
 for(const [x,z,w,d] of [[19.593,-.3,20.284,19.63],[45.6,-.11,25.7,20.3]]){
  pad(x,.059,z,w,.117,d,'ffdaac',3,STONE);
  for(let i of sides)for(let j of sides){lamp(x+i*(w/2-1.28),z+j*(d/2-1.316),1.15,.12)}
 }
 // Pórtico de entrada
 group(31.59,0,9.84,0,()=>{
  for(const i of sides){
   box(i*2.68,1.75,0,.77,3.45,.846,GRAPE,.221);
   box(i*2.68,1.789,.426,.238,3.131,.11,'ffeb75',.049,LAMP);
   for(let y of [.286,3.39])box(i*2.68,y,0,1.02,.451,.997,GOLD,.17);
   ball(i*2.68,3.904,0,.359,LEMON,LAMP)
  }
  const arch=Array.from({length:21},(_,j)=>[(j-10)*.26,3.45+1.31*(1-pow((j-10)/10,2)),0]);
  chain(arch,.321,LILAC,0,true);chain(arch.map(p=>add(p,[0,.18,.169])),.117,GOLD,0,true);
  sign(0,4.617,.238,4.12,1.301,2,'67378f','ffb14f')
 });
 for(const [x,z] of [[12.643,7.17],[26.43,-6.507],[54.84,7.46],[35.17,7.23]]){
  booth(x,z,1.217,x>30?1:0);
  for(let j=0;j<5;j++){
   let a=[x+1.917+.461*cos(j*2.4),2.41+j*.404,z+.353*sin(j*2.4)];
   rod([x+1.863,.12,z],a,.014,WHITE);orb(...a,.315,.437,.306,confetti[j]);
  }
 }
 wheelFrame();
 // Dois trilhos e plataforma de embarque
 for(let i of sides)chain(Array.from({length:167},(_,j)=>rail(TAU*j/166,.497*i)),.109,CORAL);
 for(let i=0;i<106;i++){
  const b=TAU*i/106;rod(rail(b,-.521),rail(b,.521),.073,GOLD,METAL);
  if(i%4===0){let [x,y,z]=rail(b);rod([x,.154,z],[x,y,z],.149,CREAM);cyl(x,.306,z,.253,.31,'ff565a')}
 }
 pad(45.5,.419,7.153,7.268,.697,2.278,'d99047',.31,WOODMAT);
 for(let j=0;j<4;j++)box(45.5,.664-j*.15,8.329+j*.341,6.84,.257,.382,CREAM,.054);
 for(let i of sides){cyl(45.46+i*3.26,1.89,7.113,.09,2.397,'ff5d34');ball(45.46+i*3.26,3.2,7.113,.205,LEMON,LAMP)}
 for(let [x,z,s] of [[40,-2,1.4],[44,-1,1.67],[49,-3,1.52],[43,2,.85],[51,.2,.95]])tree(x,z,s);
 group(pony[0],.11,pony[1],0,()=>{
  for(const [r,y,h,c] of [[3.9,.212,.33,'ed493b'],[3.813,.399,.145,'ffd576'],[3.716,.511,.096,WHITE],[.539,2.327,3.992,'f64553'],[3.888,4.212,.4,'ed3541']])cyl(0,y,0,r,h,c);
  cyl(0,5.481,0,3.91,2.148,'ef2857',STRIPE,'cone');ball(0,6.596,0,.299,GOLD,METAL);
  rod([0,6.76,0],[0,7.79,0],.063,GOLD);rod([0,7.473,0],[1.004,7.343,0],.314,'ff5a93',0,'cone');
  spoke(0,0,0,20,i=>{orb(0,4.154,3.78,.588,.378,.171,i%2?'ff4978':'fa3b45');orb(0,4.155,3.957,.427,.239,.08,GOLD);ball(0,4.15,4.018,.137,WHITE,LAMP)});
  spoke(0,0,0,34,()=>bead(0,.274,3.873,.086,WHITE,NEON))
 });
}
function moveRides(times){
 wheelCars(times.wheel);
 for(let k=0;k<2;k++){
  const p=vehicle('coaster',k,times.coaster);
  group(p.x,p.y,p.z,p.a,()=>{
   const c=k?BLUE:CORAL;
   box(0,0,0,1.546,.41,1.654,c,.154);
   box(0,.526,-.618,1.246,.857,.24,'512946',.113);
   box(0,.26,-.067,1.157,.127,.961,'4c2953',.061);
   for(let i of sides){
    for(let j of sides)rod([i*.412,-.244,j*.493],[i*.654,-.244,j*.493],.192,INK);
    box(i*.649,.376,0,.262,.371,1.592,c,.107);ball(i*.432,.123,.809,.111,'fff997',LAMP)
   }
   box(0,.346,.643,1.462,.37,.321,c,.128);rod([-.681,.615,.438],[.681,.615,.438],.066,LEMON,METAL);
  },p.tilt,p.bank)
 }
 for(let j=0;j<6;j++){
  const p=vehicle('pony',j,times.pony);
  group(p.x,p.y,p.z,p.a,()=>{
   const c=confetti[j];cyl(0,2.38-p.y,-.533,.046,3.464,GOLD,METAL);
   orb(0,0,0,.317,.268,.637,WHITE);orb(0,.201,0,.32,.14,.334,c);
   rod([0,.12,.436],[0,.543,.648],.18,ICE);orb(0,.604,.766,.162,.214,.31,WHITE);orb(0,.611,.57,.197,.24,.187,c);
   for(let i of sides){
    bead(i*.13,.682,.792,.043,INK);rod([i*.083,.723,.57],[i*.136,.983,.514],.093,WHITE,0,'cone');
    for(let k of sides){rod([i*.164,-.083,.346*k],[i*.153,-.368,.519*k],.077,WHITE);ball(i*.153,-.368,.519*k,.106,GOLD)}
   }
   rod([0,.113,-.498],[0,-.18,-.928],.117,c)
  })
 }
}

// Aros dianteiro e traseiro, eixo passante e oito gôndolas penduradas.
const enamel='13659a',brass='ffad1c',lemonLight='fff49b',rouge='ed3b43';
function wheelFrame(){
 const [x,z]=wheel;
 group(x,0,z,0,()=>{
  pad(0,.187,1.186,12.519,.286,7.928,'dc7456',1.275,STONE);
  pad(0,.339,1.186,12.234,.131,7.647,'ffe595',1.265,STONE);
  for(let s of sides){
   for(let k of sides){
    const l=[4.168*s,.453,k*1.278-.29],h=[0,8.919,k*.66-.29];
    rod(l,h,.273,enamel,METAL);rod(add(l,[0,0,.223]),add(h,[0,0,.224]),.097,brass,METAL);
    for(let j=0;j<13;j++)bead(...add(lerp3(l,h,(j+1)/15),[0,0,.318]),.097,lemonLight,LAMP);
    box(l[0],.809,l[2],1.186,.756,1.421,rouge,.213);
    box(l[0],1.157,l[2],1.282,.194,1.521,lemonLight,.091)
   }
   rod([4.168*s,.607,-1.56],[4.168*s,.607,.99],.188,rouge,METAL);
   for(let j=0;j<7;j++){
    const u=s*(2.194+j*.55);cyl(u,.966,3.74,.075,1.065,enamel);ball(u,1.522,3.74,.129,'fff7ad',LAMP)
   }
   for(let y of [.847,1.293])rod([s*2.183,y,3.74],[s*5.556,y,3.74],.069,brass,METAL);
   for(let x0 of [s*2.174,s*5.593])cyl(x0,.996,3.718,.133,1.151,enamel);
   for(let j=0;j<3;j++)box(s*(2.696+j*1.161),.446,3.079,1.071,.043,.438,j===1?rouge:ICE,.019);
   cyl(s*5.372,.516,2.109,.564,.294,'b14a4d');
   for(let j=0;j<7;j++){let a=TAU*j/7;rod([s*5.372,.559,2.109],[s*5.372+cos(a)*.459,1.216,sin(a)*.476+2.109],.144,'469359',0,'pot');ball(s*5.372+cos(a)*.463,1.281,sin(a)*.484+2.109,.155,j%2?'ff6782':lemonLight)}
  }
  for(let j=0;j<3;j++){box(0,.282-j*.072,5.087+.352*j,4.127,.199,.456,'c07555',.073,WOODMAT);box(0,.386-.072*j,5.163+.352*j,4.13,.031,.075,lemonLight)}
  rod([0,8.919,-1.314],[0,8.919,1.167],.973,rouge,METAL,'drum');
  rod([0,8.919,.961],[0,8.919,1.518],1.638,enamel,METAL,'drum');
  hoop(0,8.919,1.5,1.569,'ffc942',LAMP,'ring',true);
  for(let j=0;j<20;j++)bead(1.412*sin(j*PI/10),8.919+1.412*cos(j*PI/10),1.527,.082,lemonLight,LAMP);
  group(0,8.914,1.689,0,()=>head('ffb621','fffcb9','mini',.521,'feliz'),0,0,1.512);
  star(0,10.052,1.843,.388,lemonLight,LAMP);
  for(let i of sides){hoop(0,8.919,.58*i,6.184,brass,METAL,'ring',true);hoop(0,8.919,.58*i,5.476,rouge,METAL,'thread',true)}
  hoop(0,8.919,.614,4.28,brass,METAL,'thread',true)
 })
}

function wheelCars(t){
 const [x,z]=wheel,phase=rideLoop(t),pivot=8.919;
 const posW=(a,r,d=.61)=>[x+r*sin(a),pivot-r*cos(a),z+d];
 for(let j=0;j<32;j++){
  const a=phase+j*TAU/32,step=TAU/32;
  const l=posW(a,6.18),h=posW(a+step/2,5.476);
  rod(l,h,.061,brass,METAL);rod(h,posW(a+step,6.18),.062,brass,METAL);rod(l,posW(a+step,6.18,-.59),.047,'e76227',METAL);
  bead(...posW(a,6.18,.826),.108,j%4===floor(t*5)%4?'ff7538':'fffcb4',LAMP);
  for(let k=0;k<2;k++)bead(...posW(a+step*k/2,5.464,.719),.078,j%3?'fffbb6':'fff6e4',LAMP)
 }
 for(let j=0;j<8;j++){
  let a=phase+j*TAU/8,c=['ff435b','0ab6ff','ff9d16','be62ed','13cf9c','ff6caa','5372ff','eb5331'][j],p=vehicle('wheel',j,t);
  for(let s of sides){
   rod(posW(a,1.16,.541*s),posW(a,6.208,.541*s),.128,brass,METAL);
   rod(posW(a+s*.474,1.581),posW(a,4.284),.082,s<0?brass:'fff411',METAL)
  }
  for(let i=0;i<10;i++)bead(...posW(a,1.743+i*.392,.683),.071,(i+j+floor(5*t))%3?'fff5a5':'ff853d',LAMP);
  rod(posW(a,6.18,-.792),posW(a,6.18,2.146),.125,enamel,METAL,'drum');
  ball(...posW(a,6.18,2.176),.182,brass,METAL);
  group(p.x,p.y,p.z,0,()=>{
   box(0,-.203,0,2.987,.674,1.764,c,.288);
   box(0,-.354,.02,2.989,.109,1.768,'ffeebc',.05);
   box(0,.144,-.266,2.755,.221,1.117,'452e55',.098);
   box(0,.508,-.701,2.711,.738,.341,tint(c,DARK,.25),.151,SOFT);
   for(let k of sides){
    for(let l of sides){box(k*1.293,.872,l*.554,.117,1.754,.124,'ffe9ad',.054);ball(k*1.293,.59,l*.554,.098,brass)}
    box(1.344*k,.277,-.012,.218,.389,1.454,c,.094);
    box(k*.636,.231,-.201,1.222,.214,1.031,tint(c,WHITE,.16),.102,SOFT)
   }
   box(0,.343,.802,2.688,.224,.133,c,.064);rod([-1.36,.544,.724],[1.36,.544,.724],.054,brass,METAL);
   star(0,-.061,.921,.195,lemonLight,LAMP);
   if(isPixel){rod([0,1.6,-.591],[0,2.03,-1.03],.131,'b76a2d');ball(0,2.028,-1.03,.212,GOLD)}
   if(!isPixel||j!==0){
    box(0,1.784,0,3.012,.192,1.785,ICE,.089);
    orb(0,1.795,0,1.493,.435,.876,c,0,'dome');
    for(let k=-4;k<5;k++)bead(k*.298,1.844,.857,.064,k%2?lemonLight:c,LAMP);
    ball(0,2.235,0,.142,brass,METAL)
   }else{box(0,1.766,-.78,2.866,.139,.137,c,.056);orb(0,1.91,-.731,1.487,.426,.349,c,0,'dome');box(0,1.792,-.707,2.936,.093,.681,ICE,.041)}
  },0,p.bank)
 }
}
