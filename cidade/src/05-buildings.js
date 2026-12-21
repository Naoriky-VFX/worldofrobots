// Edifícios abertos para acompanhar as equipes por dentro.
const TEAL='26b9be',INK='24435b',LILAC='b77de6',GRAPE='562994',FRAME='40264e';
function sign(x,y,z,w,h,k,c,accent){
 group(x,y,z,0,()=>{x=y=z=0;
 box(x,y,z,w+.19,h+.19,.493,c,.24);
 box(x,y,z+.113,w,h,.372,accent,.185);
 box(x,y,z+.218,w-.125,h-.125,.25,c,.123);
 sticker(x,y,z+.353,w-.37,h-.256,k,'ffffff',.91);
 },-.185);
}
function picture(x,y,z,w,h,k,b=WOOD){
 box(x,y,z,w+.141,h+.141,.135,b,.055);
 sticker(x,y,z+.078,w,h,k,WHITE,k===10?.31:.67);
}
function clock(x,y,z){
 rod([x,y,z],[x,y,z+.14],.56,'602b43',0,'drum');
 rod([x,y,z+.11],[x,y,z+.158],.493,WHITE,0,'drum');
 for(let i=0;i<12;i++)bead(x+.404*sin(i*PI/6),y+.404*cos(i*PI/6),z+.17,.031,INK);
 chain([[x-.23,y+.189,z+.192],[x,y,z+.19],[x+.192,y+.305,z+.19]],.029,INK);ball(x,y,z+.203,.063,CORAL);
}
function shelf(x,y,z){
 box(x,y+1,z,1.572,2.03,.46,'894322',.079,WOODMAT);
 for(let j=0;j<3;j++){
  box(x,y+.1+j*.65,z+.15,1.557,.121,.52,'ed8d44',.04,WOODMAT);
  for(let k=0;k<7;k++){const h=rand(.23,.482);box(x-.581+k*.192,y+.16+j*.65+h*.5,z+.243,.164,h,.275,pick([GOLD,TEAL,PINK,BLUE,VIOLET,WHITE]),.025)}
 }
}
function desk(x,z,w,d,y=.264,top='eea45a'){
 for(let i of sides)for(let j of sides)cyl(x+i*(w*.5-.239),y+.414,z+j*(d*.5-.2),.076,.828,'513b55',METAL);
 pad(x,y+.813,z,w,.205,d,top,.181,WOODMAT);
}
function pc(x,y,z,k=6,s=1){
 group(x,y,z,0,()=>{
  pad(0,.05,0,.62,.086,.46,STEEL,.12,METAL);box(0,.4,0,.163,.66,.126,STEEL,.05);
  picture(0,.637,0,1.132,.667,k,DARK);
  box(0,.061,.46,.906,.119,.308,ICE,.055);
  for(let j=0;j<3;j++)box(0,.122,.38+j*.085,.765,.02,.039,'8491b1');
  orb(.672,.063,.448,.104,.066,.164,WHITE);
 },0,0,s)
}
function stool(x,z,h=.844,c=TEAL,y=.26){
 const l=h-y;cyl(x,y+.06,z,.268,.118,DARK,METAL);cyl(x,y+l/2,z,.08,l,STEEL,METAL);cyl(x,h-.06,z,.367,.136,c,SOFT);
}
function cutaway(x,z,w,d,h,wall,accent,floorC,style=STONE){
 group(x,0,z,0,()=>{
  pad(0,.138,0,w,.26,d,accent,.532);
  pad(0,.25,0,w-.17,.046,d-.127,floorC,.518,style);
  box(0,.248+h/2,-d/2+.16,w-.077,h,.446,wall,.216);
  box(0,h+.227,-d/2+.153,w+.035,.41,.708,accent,.202);
  box(0,h+.203,-d/2+.516,w-.582,.049,.034,ICE,.015,LAMP);
  for(let i of sides){
   const gap=min(2.42,d*.298),segment=d*.5-gap*.5-.052;
   for(let side of sides){
    let z=side*(gap*.5+segment*.5);
    box(i*(w/2-.2),.455,z,.38,.592,segment,wall,.17);
    box(i*(w/2-.2),.766,z,.478,.16,segment,accent,.079);
    cyl(i*(w/2-.2),.62,side*gap*.5,.217,.916,accent);cyl(i*(w/2-.2),1.12,side*gap*.5,.217,.085,ICE,LAMP)
   }
   box(i*(w/2-.2),.273,0,.446,.046,gap,ICE,.014,LAMP);
   box(i*(w/2-.207),h*.48+.269,-d/2+.99,.46,h*.95,1.865,accent,.223);
   box(i*(w/2-.207),h*.465+.295,-d/2+1.777,.202,h*.78,.208,accent,.091);
  }
 });
}
function windowPanel(x,y,z,w,h){
 box(x,y,z,w+.2,h+.2,.195,INK,.089);box(x,y,z+.054,w,h,.147,'3479ac',.068,WINDOW);
 box(x,y,z+.157,.088,h,.054,CREAM);box(x,y+.12,z+.155,w,.056,.054,CREAM);
 box(x,y-h/2,z+.188,w+.179,.14,.311,WHITE,.049);
}
function coffee(x,y,z,c=WHITE){
 cyl(x,y+.162,z,.122,.309,c);cyl(x,y+.318,z,.098,.017,'743419');hoop(x+.123,y+.177,z,.086,c,0,'tube',true);
}
function bsp(){
 cutaway(-15.56,-5.907,13.434,12.855,3.945,'318b92','54dfe0','83c2bc',TILE);
 const back=-11.78;
 sign(-15.39,4.483,back-.024,4.43,1.595,0,'075468','70fff7');
 picture(-19.94,2.711,back,2.475,1.54,8,'fee5ac');picture(-16.203,2.686,back,3.212,1.634,10,'557b91');
 clock(-13.701,2.813,back);windowPanel(-10.986,2.37,back,2.315,1.792);
 shelf(-20.957,.272,-10.95);pot(-19.718,.277,-11.155,1.07);
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  const x=-19.688+2.845*i,z=-9.18+3.532*j;
  desk(x,z,2.16,1.444);pc(x,1.183,z-.191,6+(i+j)%2);stool(x,z+1.16,.786,INK);
  coffee(x-.786,1.183,z+.118,i===0?LEMON:WHITE);
 }
 box(-15.494,.35,-7.46,.132,.18,8.2,TEAL,.04);
 desk(-13.73,-7.026,2.674,3.081,.264,'ffb360');
 for(let i of sides)for(let j of sides)stool(-13.76+i*.69,-7.025+j*2.012,.818,INK);
 cyl(-13.712,1.195,-6.67,.81,.111,INK);cyl(-13.712,1.273,-6.67,.722,.082,MINT,NEON);
 halo(-13.712,1.343,-6.67,1.66,1.66,MINT);
 desk(-10.883,-9.039,2.636,1.564);pc(-11.549,1.18,-9.168,11,.91);pc(-10.223,1.18,-9.168,7,.91);
 stool(-10.897,-7.915,.864,'246a83');
 pad(-10.742,.84,-5.439,2.5,1.168,2.248,TEAL,.364);
 pad(-10.742,1.435,-5.439,2.54,.148,2.316,ICE,.371);
 for(let i of sides)box(-10.74+.588*i,.833,-4.294,.838,.832,.08,INK,.04);
 for(let j=0;j<3;j++)box(-11.58+j*.25,.85,-4.242,.16,.161,.032,[LEMON,MINT,CORAL][j],.015,NEON);
 pc(-10.752,1.514,-5.593,11,1.37);
 // A luz dos abajures recorta o espaço de trabalho.
 for(let [x,z] of [[-18.313,-9.307],[-21.22,-3.022],[-14.428,-9.982],[-9.389,-2.857]]){
  lamp(x,z,.771,.277);
 }
 for(let [x,z] of [[-18.311,-5.909],[-12.978,-10.945],[-15.856,-1.253]])pot(x,.277,z,.873,'ea9562');
 // Recepção e cantina
 pad(-19.26,.851,-1.016,3.795,1.199,1.144,'ce7038',.518,WOODMAT);pad(-19.26,1.459,-1.016,3.967,.185,1.26,'ffc76c',.558,WOODMAT);
 stool(-19.108,-2.107,1.007,INK);pc(-20.226,1.545,-1.134,7,.705);bell(-18.224,1.547,-1.056);
 for(let x of [-21.448,-17.084,-9.722])pot(x,.277,-1.034,1.118);
 box(-13.007,.945,-3.254,4.209,1.44,.218,'ae5a38',.105,WOODMAT);
 box(-11.512,1.935,-3.245,.11,1.013,.132,WOOD,.047);
 sign(-11.512,2.497,-3.067,1.946,.832,4,'834334','fff390');
 pad(-13.087,.818,-1.747,4.36,1.076,1.293,WALNUT,.278,WOODMAT);pad(-13.087,1.414,-1.747,4.526,.184,1.376,'ffbe5f',.246,WOODMAT);
 box(-14.475,1.913,-1.923,.846,.811,.593,STEEL,.114,METAL);box(-14.475,1.896,-1.625,.562,.501,.108,INK,.037);
 coffee(-14.497,1.502,-1.395);coffee(-13.364,1.506,-1.602,TEAL);
 for(let j=0;j<3;j++){stool(-14.355+j*1.29,-.546,.979,GOLD);cyl(-12.435+.455*j,1.834,-1.896,.133,.634,[CORAL,TEAL,LEMON][j]);cyl(-12.435+.455*j,2.188,-1.896,.092,.149,WHITE)}
 for(let x of [-21.34,-9.697])lamp(x,-6.15,.906,.277);
 for(let x of [-20.126,-11.433])bed(x,.843,4.758,.681);
}
function bell(x,y,z){cyl(x,y+.044,z,.245,.083,INK);orb(x,y+.093,z,.223,.17,.223,GOLD,METAL,'dome');ball(x,y+.3,z,.066,GOLD)}
function wireCube(x,y,z,r,a){
 group(x,y,z,a,()=>{
  for(let i of sides)for(let j of sides){
   rod([i*r,j*r,-r],[i*r,j*r,r],.025,MINT,NEON);
   rod([i*r,-r,j*r],[i*r,r,j*r],.025,ICE,NEON);
   rod([-r,i*r,j*r],[r,i*r,j*r],.025,MINT,NEON);
   for(let k of sides)ball(i*r,j*r,k*r,.055,WHITE,NEON)
  }
  ball(0,0,0,r*.472,'21cde4',GLASS);
 },.38)
}
function geralt(){
 cutaway(0,-8.743,14.439,7.684,4.15,'703488','c474f2','ac7cc5');
 // Estúdio
 for(let j=0;j<3;j++){
  group(-6.195+j*1.238,2.725,-11.954,0,()=>{
   orb(0,0,0,.303,.354,.106,['ff7165',LEMON,TEAL][j]);orb(0,.321,0,.198,.209,.089,GOLD);
   box(0,.723,0,.103,.911,.091,WALNUT,.036);ball(0,.068,.081,.108,INK);
   box(0,1.166,0,.22,.235,.114,WOOD,.035);
  },0,(j-1)*.21)
 }
 desk(-4.987,-10.242,3.658,1.476);pc(-5.012,1.178,-10.521,12,1.268);
 for(let j=0;j<15;j++)box(-6.295+j*.186,1.295,-9.785,.168,.155,.537,WHITE,.021);
 for(let j=0;j<14;j++)if(j%7!==2&&j%7!==6)box(-6.205+j*.186,1.376,-9.887,.103,.14,.271,INK,.018);
 stool(-5.114,-9.075);pot(-6.58,.277,-8.793,.844);
 // Bancada científica
 pad(-4.886,.638,-6.392,3.795,.775,1.797,'665585',.34);
 pad(-4.886,1.032,-6.392,3.878,.143,1.834,'dcaafb',.366);
 for(let i=0;i<3;i++){
  const x=-6.08+1.19*i;let c=['37e3e3','35beff','29dfb4'][i];
  cyl(x,1.944,-6.432,.484,1.681,c,GLASS);
  for(let y of [1.154,2.797]){
   cyl(x,y,-6.432,.547,.128,ICE,METAL);
   hoop(x,y+(y<2?.096:-.096),-6.432,.485,MINT,NEON);
  }
  cyl(x,3.014,-6.432,.113,.355,STEEL,METAL);
  box(x,.636,-5.477,.707,.346,.049,INK,.02);box(x,.632,-5.443,.265,.117,.039,c,.015,NEON);
  rod([x-.302,1.329,-6.046],[x-.302,2.554,-6.046],.027,ICE,NEON);
  if(i===0)star(x,2,-5.946,.309,WHITE,NEON);
  if(i===1)group(x,2,-5.952,0,()=>head(ICE,MINT,'antena',0,'feliz'),0,0,.447);
  if(i===2)for(let s of sides)group(x+s*.126,2.045,-5.951,0,()=>gem(0,0,0,.107,.227,.073,'bdff23',LAMP),0,-s*.69);
 }
 // Observatório
 box(4.84,2.266,-12.083,3.962,3.745,.269,'21184d',.133);
 for(let j=0;j<25;j++)bead(rand(3.178,6.515),rand(.944,3.901),-11.929,rand(.019,.064),ICE,NEON);
 star(5.96,3.237,-11.824,.431,LEMON,LAMP);
 group(4.161,3.158,-11.733,0,()=>{ball(0,0,0,.361,GOLD);hoop(0,0,0,.591,CREAM,LAMP)},.285,.37);
 group(5.28,.272,-9.738,.385,()=>{
  spoke(0,0,0,3,()=>rod([0,0,.73],[0,1.556,0],.095,GOLD,METAL));ball(0,1.57,0,.264,STEEL,METAL);
  const p=u=>[u*.888,2.026+.448*u,0];
  rod(p(-1.252),p(.236),.247,VIOLET,0,'drum');rod(p(-.722),p(1.24),.426,GOLD,METAL,'pot');
  for(let i of [-.72,.37,1.16])rod(p(i),p(i+.139),.51+i*.074,'ffd062',METAL,'drum');
  rod(p(1.305),p(1.333),.488,INK,GLASS,'drum');
 });desk(4.752,-6.014,3.715,1.359);pc(4.05,1.181,-6.227,11,1.185);
 cyl(5.87,1.452,-6.103,.113,.529,GOLD,METAL);ball(5.87,2.025,-6.12,.56,'19b7eb');hoop(5.87,2.025,-6.12,.621,GOLD,METAL,'ring',true);
 for(let j=0;j<4;j++)gem(5.87+sin(j*2.2)*.411,2.037+.328*cos(j*2.2),-5.777,.18,.21,.134,'91df36');
 for(let i of sides){
  lamp(6.6*i,-5.142,.861,.288);
  lamp(6.787*i,-10.611,.758,.275);
 }
 // Cúpula do núcleo central
 cyl(0,2.319,-9.235,2.735,4.162,'673e9f',0,'drum');
 cyl(0,2.625,-9.235,2.786,3.582,'1e4c8c',WINDOW);
 for(let y of [.464,1.084,4.263,4.604]){cyl(0,y,-9.235,2.982,.325,LILAC);hoop(0,y,-9.235,2.983,'ffa8f6',LAMP,'thread')}
 spoke(0,0,-9.235,16,()=>{cyl(0,2.659,2.792,.066,3.418,'ffc35b',METAL)});
 orb(0,4.644,-9.235,2.801,1.861,2.801,'4165d5',GLASS,'dome');
 spoke(0,4.646,-9.235,12,()=>chain(Array.from({length:11},(_,i)=>[0,1.874*sin(i*PI/20),2.818*cos(i*PI/20)]),.035,'89befb',METAL));
 cyl(0,6.502,-9.235,.737,.174,ICE,METAL);orb(0,6.579,-9.235,.481,.308,.481,'896be0');
 sign(0,4.581,-6.279,4.459,1.284,1,'4e236f','f7a4ff');
 for(let i of sides){
  box(.537*i,1.092,-6.416,1.034,1.576,.198,'ffa947',.09,LAMP);
  box(.16*i,1.169,-6.309,.07,.404,.067,GOLD,.022,METAL);pot(i*2.44,.277,-5.626,1.158);
 }
 for(let i=0;i<3;i++)pad(0,.22-i*.051,-5.258+i*.328,4+i*.201,.245,.421,CREAM,.158,STONE);
}
function hologram(t){
 group(-25.061,0,-21.461,0,()=>wireCube(-13.709,2.322+sin(t)*.124,-6.656,.495,t*.65),0,0,1.345);
 group(15.238,3.845,-31.545,t*.536,()=>{
  const r=.968,V=[[0,r,0],[0,-r,0]];
  for(let k=0;k<2;k++)for(let i=0;i<5;i++){
   let a=(i+.5*k)*TAU/5;V.push([r*.8944*cos(a),r*.447*(k?-1:1),r*.8944*sin(a)]);
  }
  for(let j=0;j<V.length;j++){
   ball(...V[j],.063,WHITE,NEON);
   for(let i=0;i<j;i++)if(hypot(...add(V[i],mul(V[j],-1)))<1.099)rod(V[i],V[j],.024,'61fffa',NEON)
  }
  ball(0,0,0,.324,'13ede6',NEON);hoop(0,0,0,1.11,'24efff',NEON,'thread',true);hoop(0,0,0,1.24,MINT,NEON,'thread')
 },.176,.28)
}

