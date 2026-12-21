// Transporte e orla. Metros da maquete, eixo longitudinal local +Z.
const asfalto='424f68', oceano='10a7bf', marfim='fff4dc', vidro='274461', cab='72dbee';
const ciclo=(x,n)=>((x%n)+n)%n;
function curva(list,t){
 let i=0;while(i<list.length-2&&list[i+1][0]<t)i++;
 let a=list[i],b=list[i+1],l=list[max(i-1,0)],r=list[min(i+2,list.length-1)],dt=b[0]-a[0],s=sat((t-a[0])/dt);
 return a.slice(1).map((_,j)=>{j++;return lerp(a[j],b[j],ease(s))+s*(1-s)*dt*((1-s)*(b[j]-l[j])/(b[0]-l[0])-s*(r[j]-a[j])/(r[0]-a[0]))})
}
function strip(x,y,z,w,d,c,m=0){box(x,y,z,w,.037,d,c,0,m)}
const gates=[-26,18,-9,33,7],flightCodes=['DT 301','EX 08','DT 502','EX 19','DT 807'];
function airport(){
 pad(0,.098,-64.6,141,.22,39.2,'72ae4d',6,LAWN);
 pad(0,.216,-70.7,130,.097,21,'98a3ad',3,STONE);
 pad(0,.277,-57,137,.09,9.6,'dfeddf',1);
 pad(0,.32,-57,136,.08,9.16,asfalto,1);
 strip(0,.378,-53,134,.084,WHITE);strip(0,.378,-61,134,.084,WHITE);
 for(let s of sides){
  strip(s*47,.388,-57,.38,7.77,WHITE);
  for(let j=-3;j<=3;j++)strip(52*s,.389,-57+j*.85,4,.405,WHITE);
  for(let j=0;j<2;j++)strip(40*s,.391,-57+2.3*(j*2-1),3.6,.61,WHITE);
  strip(s*61,.31,-63,7,10,'626b7b');strip(s*61,.343,-64.6,.14,6.7,LEMON);
  for(let j=-31;j<=31;j++)cyl(j*2,.431,-57+4.88*s,.087,.14,abs(j)<23?ICE:CORAL,NEON);
  for(let j=0;j<6;j++)lamp(s*(49+j*3),-83.19,.81,.15);
  for(let j=0;j<13;j++)parkTree(s*(73+4*(j%4)),-82+j*2.88,1.2+sin(j)*.27,j%5===0);
  for(let j=0;j<22;j++){cyl(s*69,.865,-81+j*1.593,.061,1.33,STEEL);box(s*69,1.48,-81+j*1.593,.092,.081,1.6,ICE)}
 }
 for(let j=-9;j<=9;j++)strip(j*4.14,.385,-57,2,.19,WHITE);
 strip(0,.304,-67.4,127,5.5,'5a6576');strip(0,.343,-67.4,122,.12,LEMON);
 for(let [i,x] of gates.entries()){
  let c=i%2?'18b5c6':'404797';
  strip(x,.328,-71.36,.14,7.62,LEMON);
  for(let s of sides){box(x+s*6.416,2.264,-78.9,.366,4,7.161,c,.104);box(x+6.22*s,2.29,-75.31,.18,4,.18,ICE,.04,LAMP)}
  box(x,2.166,-82.16,12.68,3.94,.24,vidro);
  box(x,4.294,-78.9,13.62,.527,7.467,marfim,.148);
  box(x,4.177,-75.114,13.56,.798,.313,c,.09);
  for(let k=-5;k<=5;k++)box(x+k,4.59,-78.87,.083,.067,6.83,'9cb7c8');
  box(x,4.255,-74.927,3,.266,.133,LEMON,.06,LAMP)
 }
 group(-50,.278,-76,0,()=>{
  box(0,1.73,0,17,3.5,6.1,vidro,.336);box(0,3.5,0,18.1,.427,7.34,ICE,.213);
  for(let i=-7;i<=7;i++)box(i*1.066,1.773,3.094,.94,2.369,.121,cab,.048,GLASS);
  box(0,1.01,3.246,2.6,2.03,.445,asfalto,.142);
  for(let s of sides)box(s*.576,1.01,3.504,.983,1.858,.076,'34b1c9',.048,GLASS);
  box(0,2.79,3.771,5.9,.246,1.773,'ffc752',.111);
  cyl(-4.9,5.76,0,.941,4.6,ICE);cyl(-4.9,7.865,0,2.09,.496,vidro);
  cyl(-4.9,8.883,0,1.973,1.676,'2d83ae',GLASS);cyl(-4.9,9.72,0,2.2,.238,ICE);
  for(let j=0;j<8;j++)cyl(-4.9+1.975*cos(j*.785),8.86,1.976*sin(j*.785),.072,1.78,WHITE);
  ball(-4.9,10.363,0,.781,ICE);cyl(-4.9,11.28,0,.05,1.6,STEEL);ball(-4.9,12.11,0,.148,CORAL,NEON)
 });
 for(let x of [48,54,60]){cyl(x,1.304,-77,2.486,2.2,ICE);cyl(x,1.69,-77,2.509,.459,CORAL);cyl(x,2.591,-77,.57,.425,STEEL)}
 for(let s of sides)for(let j=0;j<15;j++)parkTree((j*4.16+3)*s,-47.1,1+sin(j)*.25,j%4===0);
 labelAt('Aeroporto',-7,5,-78,'ffdf88');
}
const circuit=[[23,40,0,-57],[27,92,7,-57],[33,141,19,-19],[39,111,26,36],[45,52,29,62],[52,-12,27,25],[59,-67,25,-7],[66,-113,20,15],[73,-154,15,-19],[78,-130,10,-55],[83,-78,3.4,-57],[87,-34,0,-57]];
let flyEpoch=-20,curfew=null;
function flight(i,t){
 const gate=gates[i],u=ciclo(t-flyEpoch-i*46,334),active=u<113&&(curfew==null||t-u<curfew),idle={x:gate,z:-75.26,y:0,a:0,step:'No hangar',id:i,u};
 if(!active)return idle;
 let x=gate,z=-75.26,y=0,a=0,pitch=0,bank=0,step;
 if(u<5){z+=7.86*pulse(u,0,5);a=-PI/2*pulse(u,3.35,5);step='Saindo do hangar'}
 else if(u<14){x=lerp(gate,-61,pulse(u,5,14));z=-67.4;a=-PI/2*(1-pulse(u,12.8,14));step='Taxiando'}
 else if(u<17){x=-61;z=lerp(-67.4,-57,pulse(u,14,17));a=PI/2*pulse(u,15.7,17);step='Alinhamento'}
 else if(u<23){let v=(u-17)/6;x=-61+101*v*v;z=-57;a=PI/2;pitch=-.118*pulse(u,21.7,23);step='Decolagem'}
 else if(u<87){
  let P=curva(circuit,u),n=curva(circuit,u+.02),l=curva(circuit,u-.02);
  x=P[0];y=max(0,P[1]);z=P[2];a=atan2(n[0]-l[0],n[2]-l[2]);pitch=-.14*(1-pulse(u,27,36))+.088*pulse(u,72,80)-.166*pulse(u,84,87);
  let d1=atan2(n[0]-x,n[2]-z),d0=atan2(x-l[0],z-l[2]);bank=sat(-sin(d1-d0)*31,-.44,.44)*pulse(u,24,28)*(1-pulse(u,77,83));
  step=u<33?'Subindo':u<74?'Sobrevoando a ilha':u<85?'Aproximação':'Pouso'
 }else if(u<96){x=lerp(-34,61,1-((96-u)/9)**2);z=-57;a=PI/2+PI/2*pulse(u,94.6,96);pitch=-.078*(1-pulse(u,87,88.1));step='Frenagem'}
 else if(u<99){x=61;z=lerp(-57,-67.4,pulse(u,96,99));a=PI+PI/2*pulse(u,98,99);step='Saindo da pista'}
 else if(u<108){x=lerp(61,gate,pulse(u,99,108));z=-67.4;a=PI*1.5+PI/2*pulse(u,106.8,108);step='Retorno ao pátio'}
 else{z=-67.4-7.86*pulse(u,108,113);a=0;step='Estacionando'}
 return {x,y,z,a,pitch,bank,step,id:i,u}
}
function airplane(f,t){
 const {x,z,y,a,pitch,bank,id:i,u}=f,c=i%2?'1495b4':'37358b',pink=i%2?'ffb745':'ef2b63',s=i%2?.611:1;
 group(x,y+1.484*s+.36,z,a,()=>{
  orb(0,0,0,.908,.924,5.781,WHITE);
  rod([0,0,-3],[0,.088,3],.899,WHITE,0,'drum');
  orb(0,.189,4.3,.792,.441,.776,vidro);orb(0,-.183,4.739,.664,.523,.967,ICE);
  for(let k of sides){
   
   group(k*2.587,0,-.345,k*.445,()=>{box(0,0,0,6.56,.193,1.378,'dae8f3',.079);box(0,.116,.51,6.2,.056,.187,ICE);box(k*3.19,.347,.03,.129,.77,1.377,pink,.056);ball(k*3.23,.737,.633,.086,k<0?CORAL:MINT,LAMP)},0,.042*k);
   group(k*1.188,.246,-4.152,.313*k,()=>box(0,0,0,2.11,.148,.795,c,.069));
   const e=i%2?1.032:2.28,v=i%2?-2.8:.906;
   rod([e*k,-.475,v-.827],[e*k,-.475,v+.826],.436,c,0,'drum');
   rod([e*k,-.475,v+.824],[e*k,-.475,v+.927],.368,STEEL);
   rod([e*k,-.475,v+.927],[e*k,-.475,v+.938],.296,DARK);
   ball(e*k,-.475,v+.948,.109,ICE);
   for(let j=-6;j<8;j++)ball(k*.865,.264,j*.407,.112,vidro);
   box(k*.895,-.073,-.67,.055,.16,6.24,pink,.024);
   if(y<3){let h=1-pulse(y,.35,3);for(let j of [-.932,3.347]){
    let w=k*(j>0?.108:.521);cyl(w,-.714*h,j,.053,1.1*h,STEEL);orb(w,-1.266*h,j,.131,.228,.227,INK)
   }}
  }
  group(0,1.266,-4.47,0,()=>{box(0,0,0,.237,2.461,1.351,c,.104);box(0,.453,.018,.258,.34,1.368,pink,.042);ball(0,1.131,.17,.115,WHITE,LAMP)},.38);
  if(sin(5*t)>0)ball(0,.936,-.454,.083,CORAL,LAMP)
 },pitch||0,bank||0,s)
}
function marina(){
 // Píeres em cotas distintas para navios de cabotagem e barcos de recreio.
 pad(-116,-.42,5,10,1.09,59,'8c9aae',2,STONE);
 box(-126,-.21,-10.9,13,.61,18.88,'7f93a4');strip(-126,.116,-10.9,11,16,'b6bdc8');
 for(let j=0;j<3;j++){
  let x=-123,z=-16+5*j;
  for(let i=0;i<2;i++)for(let l=0;l<2;l++){
   box(x-i*2.5,.91+l*1.6,z,2.24,1.509,4.263,[CORAL,TEAL,'3899ee',LEMON][(i+j+l)%4],.073);
   for(let f=-3;f<=3;f++)box(x-i*2.5+1.12,1+l*1.6,z+f*.48,.087,1.22,.081,ICE)
  }
  for(let i of [-1,1])cyl(-129+i*1.1,2.79,z,.154,5.333,'ffbf35');
  box(-129,5.579,z,2.733,.54,.643,GOLD,.07);
  rod([-129,5.84,z],[-136,10.716,z],.326,GOLD);
  chain([[-128,5.946,z],[-130,11.419,z],[-136,10.706,z],[-136,6.58,z]],.061,DARK);
  box(-136,6.37,z,1.17,.3,.39,STEEL)
 }
 for(let i=0;i<4;i++){
  let z=8+6.661*i;
  box(-126,-.274,z,11.18,.791,1.39,WALNUT);
  for(let j=0;j<17;j++)box(-121-j*.621,.162,z,.574,.117,1.433,'edb477',.038);
  for(let j of [-131,-126,-121]){cyl(j,.126,z,.197,1.678,STEEL);ball(j,1.036,z,.186,ICE,LAMP)}
 }
 for(let i=0;i<8;i++)palm(-115,3+4*i,.977,i%2?'fc8289':ICE);
 labelAt('Porto',-129,9,-11,'ffc166');labelAt('Marina',-126,1.8,20,'70e9ff')
}
function ship(x,z,a,t,kind=0,c='2bcbe1',moving=true){
 let cargo=kind===2,jet=kind===3,s=[1,.67,2.48,.334][kind];
 group(x,-.654+.052*sin(t*2+x),z,a,()=>{
  orb(0,-.088,0,1.72,.498,4.586,cargo?'bb4040':c);
  box(0,.32,-.655,3.227,.648,6.697,cargo?vidro:WHITE,.221);
  orb(0,.389,2.106,1.629,.362,2.337,cargo?vidro:WHITE);
  if(cargo){
   strip(0,.663,.031,2.93,5.48,'ed913e');box(0,1.211,-2.964,2.8,1.32,1.574,WHITE,.114);box(0,1.97,-2.923,3,.35,1.692,vidro,.095);box(0,2.19,-2.895,3.13,.129,1.774,WHITE);
   for(let j=-1;j<3;j++)for(let k of sides)cyl(.721*k,.863,j*1.033,.601,.41,ICE);
   for(let k of sides)rod([.307*k,1.171,-1.97],[.307*k,1.171,3.32],.104,STEEL);
   cyl(0,2.176,-3.38,.283,1.398,CORAL);cyl(0,2.853,-3.38,.301,.238,INK)
  }else if(jet){
   box(0,1.05,0,1.658,1.153,4.7,c,.4);orb(0,1.472,1.432,1.113,.978,1.197,vidro);orb(0,2.13,-.35,.723,1.042,.659,c);box(0,3.237,-.259,1.567,1.363,1.342,WHITE,.431);box(0,3.24,.399,1.385,.906,.28,vidro,.137);
   for(let j of sides)ball(j*.32,3.277,.527,.136,MINT,LAMP)
  }else{
   box(0,.748,-.5,2.644,.327,4.2,c,.156);box(0,1.292,.19,2.469,.793,2.467,vidro,.301,GLASS);
   box(0,1.734,.124,2.609,.168,2.72,ICE,.084);
   if(!kind){box(0,2.127,-.607,1.731,.666,1.542,cab,.237);box(0,2.477,-.617,1.907,.18,1.833,WHITE,.087);cyl(0,2.827,-.666,.051,1.293,STEEL)}
   for(let k of sides)for(let j=-2;j<=2;j++)ball(k*1.593,.399,j*.948,.107,vidro)
  }
  if(moving)for(let k of sides)for(let j=0;j<15;j++)orb(k*(1.141+.236*j),-.13,-1.883-j*.68,.188+.129*sin(j*2-t*6),.081,.774,'befaff',0,'gem')
 },.018*sin(t*1.42),.034*cos(t*1.6+x),s)
}
let seaStart=0;
function shipping(t){
 t-=seaStart;
 let v=ciclo(t+10,115),s=curva([[0,-159,-28],[12,-145,-42],[18,-138,-32],[29,-138,-11],[48,-138,-11],[58,-138,16],[75,-145,44],[84,-156,56],[99,-163,33],[115,-159,-28]],v);
 if(v>29&&v<48)s=[-138,-11];
 let angle=v<29?-.02:v<78?-.1:v<87?-PI*pulse(v,78,87):v<111?PI:PI+PI*pulse(v,111,115);
 ship(s[0],s[1],angle,t,2,ICE,v<29||v>48);
 for(let j=0;j<3;j++){
  let u=ciclo(t+j*29,87),z=11.3+6.66*j;
  let f=p=>curva([[0,-125.8,z],[34,-125.8,z],[39,-136,z],[51,-146,38],[64,-172,29],[77,-149,z-6],[84,-136,z],[87,-125.8,z]],p);
  const [x,w]=u<34?[-125.8,z]:f(u),[a,b]=f(u+.01);
  ship(x,w,u<34?PI/2:atan2(a-x,b-w),t,0,[CORAL,BLUE,TEAL][j],u>34)
 }
 for(let j=0;j<10;j++){
  let k=(j<5?1:-1),u=t*(.063+.013*(j%4))+j*2.52;
  let x=(j%5<3?k*(135+13*cos(u)):56*k+47*sin(u)),z=(j%5<3?-80+38*sin(u):74+6*cos(u));
  ship(x,z,j%5<3?atan2(-13*k*sin(u),38*cos(u)):atan2(47*cos(u),-6*sin(u)),t,j%3===0?1:3,[CORAL,LEMON,BLUE][j%3])
 }
}
function newDistricts(){
 airport();marina();transitBase();bleachers();docks();
}

