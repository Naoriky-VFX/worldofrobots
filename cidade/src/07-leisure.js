function net(x,z,w,h,step=.242){
 for(let i of sides)box(x,.182+h*.5,z+w*.5*i,.11,h+.227,.098,INK,.045);
 for(let j=0;j<=w/step;j++)box(x,.184+h*.5,z-w*.5+j*step,.02,h,.026,WHITE);
 for(let j=0;j<=h/step;j++)box(x,.184+step*j,z,.026,.025,w,WHITE);
 box(x,.184+h,z,.053,.072,w+.14,WHITE,.023)
}
function umbrella(x,z,r=1.043,c=CORAL){
 cyl(x,.257,z,.404,.191,CREAM);cyl(x,1.375,z,.055,2.328,WOOD);
 orb(x,2.337,z,r,.638,r,c,STRIPE,'dome');
 spoke(x,2.357,z,16,i=>gem(0,0,r*.946,r*.204,.136,r*.084,i%2?WHITE:c,PAINT),PI/16);
 ball(x,3.019,z,.093,GOLD,METAL)
}
function lounger(x,z,c){
 group(x,.177,z,-.237,()=>{
  for(let j of sides){
   for(let i of sides)cyl(j*.414,.16,i*.64,.045,.332,WOOD);
   box(j*.411,.39,.155,.092,.088,1.532,WOOD,.025);
  }
  for(let j=0;j<6;j++)box(0,.412,.765-j*.223,.763,.115,.225,j%2?c:WHITE,.032);
  group(0,.448,-.467,0,()=>{for(let j=0;j<4;j++)box(0,0,-.119-j*.21,.761,.122,.211,j%2?c:ICE,.03)},.937)
 });
}

function fields(){
 for(let i of sides)group(i<0?-52.9:-38.76,0,27.3,0,()=>{
  const green=i<0,w=6.32,d=4.989;
  pad(0,.151,0,13.57,.255,11.46,WHITE,.611);
  pad(0,.263,0,13.326,.071,11.246,green?'58b829':'217bd1',.546,green?PITCH:SOFT);
  const line=(x,z,u,l)=>box(x,.311,z,u,.021,l,WHITE);
  for(let j of sides){
   line(j*5.875,0,.093,9.747);line(0,j*4.827,11.828,.087);
   if(green){
    line(4.116*j,0,.075,5.1);
    for(let s of sides){
     line(4.968*j,s*2.51,1.78,.083);box(5.832*j,1.329,s*2.005,.153,2.114,.159,WHITE,.062);
     for(let k=0;k<=7;k++)box(6.233*j,.362+.274*k,2.008*s,.83,.037,.049,ICE);
    }
    net(6.601*j,0,4.012,2.176,.283);
    for(let k=0;k<=15;k++)box(j*6.227,2.349,-2.002+k*.267,.816,.042,.036,WHITE);
    box(j*5.871,2.356,0,.187,.158,4.193,WHITE,.073)
   }else{line(0,j*3.848,11.736,.076);line(1.966*j,0,.083,7.69)}
  }
  if(green){line(0,0,.075,9.628);hoop(0,.32,0,1.891,WHITE,0,'thread');cyl(0,.329,0,.125,.03,WHITE)}
  else{line(0,0,.09,7.742);net(0,0,8.31,1.452,.22);for(let s of sides)cyl(0,1.09,s*4.16,.127,1.95,CORAL)}
  for(let s of sides){
   if(!green)bench(s*3.768,-6.955,.016);lamp(s*5.915,-6.96,1.755);lamp(s*6.002,7.055,1.476);
   bed(s*4.104,6.144,4.614,.689)
  }
  if(!green)picture(0,2.016,-6.934,2.684,1.338,11,INK);
  if(!green)for(let s of sides)cyl(s*1.078,1.037,-6.947,.061,2.05,STEEL,METAL);
 });
}
const POOL=[43.5,27.285];
function slidePt(u){
 let a=u*PI*1.5;
 return [50.463+2.34*cos(a),4.838-3.482*u,24.67-2.79*sin(a)]
}
function aquatic(){
 const [x,z]=POOL;
 pad(x,.096,z,27.349,.176,21.123,'ffce93',2.91,STONE);
 pad(x,.216,z,17.355,.237,12.586,'fdedd2',2.199,TILE);
 pad(x,.317,z,16.353,.093,11.669,'0088a8',1.989);
 pad(x,.369,z,15.991,.079,11.354,'05bfd7',1.901,WATER);
 for(let i of sides){
  for(let j of sides){
   const xx=x+2.831*i+j*.424;
   chain([[xx,.145,z+6.55],[xx,1.36,z+6.45],[xx,1.469,z+6.14],[xx,1.379,z+5.732],[xx,.234,z+5.297]],.063,ICE,METAL,true)
  }
  for(let j=0;j<4;j++)rod([x+2.831*i-.432,.542+.167*j,z+5.42],[x+2.831*i+.432,.542+.167*j,z+5.42],.046,WHITE,METAL)
 }
 for(let i of sides){
  const xx=x+i*3.16;
  box(xx,1.222,21.384,1.796,.212,3.942,'249aec',.098);
  box(xx,1.343,22.818,1.648,.071,.449,WHITE,.021);
  for(let j=0;j<4;j++)box(xx,.337+j*.236,18.381+.362*j,1.775,.267,.462,'ffc056',.065);
  box(xx,.673,20.505,1.341,1.016,1.353,'ecf6f2',.11)
 }
 for(let i=0;i<56;i++){
  const p=slidePt(i/56),q=slidePt((i+1)/56);
  rod(p,q,.679,['ff6633',LEMON,'29abff'][floor(i/10)%3],0,'drum');
  if(i%7===0)rod([p[0],.183,p[2]],p,.12,ICE,METAL);
 }
 for(let i=0;i<13;i++)box(53.439,.359+i*.371,20.517+i*.31,1.463,.35,.474,WHITE,.073);
 for(let x0 of [33.26,54.81,37.62,49.396]){
  const z0=x0>35&&x0<53?36.21:29.513;
  umbrella(x0,z0-1.22,1.639,x0<39?CORAL:GOLD);
  for(let s of sides)lounger(x0+.881*s,z0-.171,s<0?BLUE:HONEY)
 }
 for(let [u,v,s] of [[31.991,19.59,1.361],[55.148,18.951,1.423],[55.75,34.37,1.508],[32.182,33.798,1.339],[51.881,36.782,.987],[35.224,36.717,1.144]])palm(u,v,s);
 booth(34.45,22.638,1.339,1);sign(34.439,3.923,23.27,2.842,.958,5,'ea523e','ffe874');
 for(let xs of [33.579,35.328])stool(xs,24.39,.834,'ffd165');
 for(let x0 of [32.272,53.099])for(let z0 of [17.843,37.834])lamp(x0,z0,1.077,.186)
}
function arcadeCampus(){
 cutaway(-15.482,25.935,23.387,15.496,3.82,'844378','fa85c7','ae73a9',WOODMAT);
 sign(-15.946,4.318,18.672,5.12,1.473,3,'59204f','ff9cdd');
 picture(-22.634,2.477,18.692,4.068,1.942,15,INK);
 picture(-9.347,2.364,18.683,5.745,1.771,12,VIOLET);
 for(let i=0;i<4;i++)group(-18.852+i*1.727,.281,20.452,0,()=>{
  const c=[CORAL,'22bffd','ab61ff','fba630'][i];
  box(0,1.273,0,1.433,2.543,1.258,c,.149);box(0,1.219,.49,1.227,2.408,.518,'270e44',.097);
  picture(0,1.768,.796,1.117,.789,13+i%2,INK);
  box(0,2.344,.71,1.264,.249,.267,'ff87fa',.088,LAMP);
  box(0,1.164,.853,1.384,.178,.64,c,.061);
  rod([-.341,1.263,.947],[-.341,1.477,.947],.041,ICE);ball(-.341,1.477,.947,.108,CORAL);
  for(let j=0;j<3;j++)cyl(.054+j*.179,1.284,.91,.064,.084,[LEMON,MINT,PINK][j],NEON);
  box(0,.54,.783,.531,.1,.055,GOLD,.026)
 });
 for(let i of sides){
  box(-23+1.213*i,.61,22.28,2.447,.694,1.651,'ff4971',.188,SOFT);
  box(-23+1.213*i,1.24,21.717,2.453,1.3,.563,'d82c53',.238,SOFT);
  box(-23+1.882*i,1.28,22.143,.752,.646,.367,i>0?LEMON:'4bd8ef',.155,SOFT);
  for(let z0 of [20,32.525])pot(-15.46+10.804*i,.28,z0,1.24)
 }
 desk(-23,24.295,3.378,1.559,.273,'f2ac72');box(-23,1.273,24.295,1.312,.194,.55,INK,.072);
 const [x,z]=[-19.31,28.762];
 desk(x,z,5.073,2.75,.289,'0986cb');
 for(const s of sides){box(x+s*2.46,1.225,z,.057,.033,2.723,WHITE);box(x,1.228,z+s*1.311,5.049,.031,.055,WHITE)}
 box(x,1.218,z,4.986,.035,.041,WHITE);
 group(x,1.031,z,0,()=>net(0,0,2.768,.414,.139));
 pad(-9.773,.352,26.724,8.51,.176,8.931,'583076',.368);
 for(let s of sides){
  box(-9.775+s*3.684,1.876,21.519,1.062,3.16,.895,'251f45',.131);
  for(let y of [1.297,2.491])hoop(-9.775+s*3.684,y,21.985,.361,'ef4ced',LAMP,'tube',true)
 }
 group(-23.337,.03,36.352,0,()=>{
  cyl(0,.552,0,2.409,.25,'283b68');hoop(0,.699,0,2.373,'f75987');
  spoke(0,0,0,9,()=>cyl(0,.26,2.146,.085,.544,ICE,METAL));
 });
 for(let i of sides)bench(-11.4+3*i,35.4,.128*i)
}
function golf(){
 pad(18,.118,28.537,16.753,.237,14.886,'517f27',4.23);
 pad(18,.239,28.537,16.516,.099,14.631,'8ace37',4.124,PITCH);
 for(let i of sides){
  const z=28.717+2.54*i;
  cyl(22,.301,z,.348,.074,INK);cyl(22,.31,z,.256,.086,'06192c');
  cyl(22,1.349,z,.034,2.1,WHITE);rod([22,2.133,z],[22.902,2.05,z],.314,i>0?CORAL:BLUE,0,'cone')
 }
 pad(17.471,.307,28.622,6.891,.059,1.829,'ffda8b',.841,STONE);
 for(let j=0;j<6;j++)shrub(21.3+j*.929,.12,23+.293*cos(j),.624,j%3===0)
}
function gamesMotion(t){
 for(let i=0;i<6;i++)for(let j=0;j<6;j++)pad(-13.179+i*1.359,.466,23.314+j*1.362,1.302,.054,1.302,['e063ff','28e9ff','ff9927','c55bff','ff4e80','fff18e'][(i+j+floor(t*2.5))%6],.074,LAMP);
 group(41.734+.692*sin(t*.49),.503,30.265+.323*cos(t),-.649+sin(t)*.481,()=>{
  orb(0,.037,0,.416,.216,.374,LEMON);ball(0,.334,.181,.234,LEMON);orb(0,.31,.401,.165,.063,.096,'ff8515');
  for(let i of sides)bead(i*.112,.379,.362,.036,INK)
 },.065*sin(t*2));
 for(let i of sides)hoop(43.627+5.79*i,.512,29.13+sin(t*.698+i)*.528,.542,i>0?LEMON:PINK,0,'tube')
}

