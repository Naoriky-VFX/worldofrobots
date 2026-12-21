// Vegetação, orla, praça das conversas e fonte de circuitos.
const TURF='99cc32',BARK='99522b',CREAM='ffe3aa',SAND='efba80',HONEY='ffaa27',STRIPE=19;
const sides=[-1,1], confetti=[GOLD,CORAL,'24c6ff','ff68c4','90df27',VIOLET];
const gem=(x,y,z,w,h,d,c,m=LEAF)=>orb(x,y,z,w,h,d,c,m,'gem');
const bead=(x,y,z,r,c,m=0)=>shape('pearl',x,y,z,r,r,r,c,m);
function shrub(x,y,z,r=.48,rose=false){
 const c=rose?pick(['ff6487','fc7698','ff8bb7']):pick(['449528','388b1f','579a1c','60a428']);
 gem(x,y+.42*r,z,r,.79*r,r*.88,c);
 for(let j=0;j<6;j++){
  const a=j*2.4,v=.32+j*.092,u=sqrt(1-v*v);
  gem(x+cos(a)*r*u*.82,y+(.41+v*.77)*r,z+sin(a)*r*u*.78,r*.46,r*.42,r*.49,tint(c,rose?'ffdad6':'c3ea37',j*.059));
 }
}
function tree(x,z,s=1,pink=false){
 group(x,0,z,rand(0,TAU),()=>{
  cyl(0,.77,0,.27,1.75,BARK,WOODMAT,'bell');
  for(const i of sides)rod([0,.71,0],[.6*i,1.64,.17],.14,BARK,WOODMAT,'cone');
  shrub(0,1.16,0,1.14,pink);
  shrub(-.6,1.29,.31,.63,pink);shrub(.69,1.24,-.18,.62,pink);
  shrub(.05,1.95,-.08,.81,pink);
  for(let j=0;j<24;j++){
   let a=j*2.4,v=rand(-.31,.95),u=sqrt(1-v*v);
   gem(1.185*cos(a)*u,1.855+v*1.228,1.159*sin(a)*u,.225,.175,.216,pink?pick(['ffb3c6','ffcece','ff88ad']):pick(['a2d934','67bc25','85b820','489d39']));
  }
 },0,0,s);
}
function pot(x,y,z,s=.85,c=CREAM){
 group(x,y,z,0,()=>{
  cyl(0,.24,0,.253,.46,c,0,'pot');cyl(0,.45,0,.359,.095,c);cyl(0,.51,0,.31,.035,'6a4129');
  for(let j=0;j<9;j++)group(0,.5,0,j*2.4,()=>group(0,0,0,0,()=>{
   gem(0,.37,0,.155,.44,.13,['55a923','95cf1c','2d8e43'][j%3]);
  },j*.13+.09));
 },0,0,s);
}
function blossom(x,y,z,r,c){
 const l=r*1.72;
 gem(x,y+r*.41,z,r*.95,.7*r,r,'489623');
 for(let k=0;k<5;k++){let a=k*1.256637;shape('pearl',x+r*.62*cos(a),y+l*.7+r*.13*sin(a),z+r*.62*sin(a),r*.51,r*.29,r*.49,c,SOFT)}
 bead(x,y+l*.795,z,.39*r,GOLD);
}
function bed(x,z,w,d,flowers=true){
 const n=round(max(w,d)*1.52),r=min(.56,min(w,d)*.46);
 pad(x,.07,z,w,.14,d,'659b26',.47,LAWN);
 for(let j=0;j<n;j++){
  const u=(j+.5)/n-.5;
  let xx=x+(w>d?u*w:rand(-.14,.14)),zz=z+(w>d?rand(-.14,.14):u*d);
  gem(xx,.28,zz,r*1.05,r*.91,r, pick(['3b922d','6daa13','3e9726']));
  if(flowers)for(let i=0;i<3;i++){
   const a=j*2.33+i*2.1;
   blossom(xx+cos(a)*r*.59,.19+r*.62,zz+sin(a)*r*.61,rand(.118,.187),pick([WHITE,LEMON,'ff5e93',WHITE,'fe5880','ff9214']));
  }
 }
}
function palm(x,z,s=1){
 group(x,0,z,rand(0,TAU),()=>{
  for(let i=0;i<10;i++)cyl(sin(i*.4)*.19,.18+.26*i,0,.238-.005*i,.32,i%2?'bf7430':'d68a3f',WOODMAT,'pot');
  spoke(0,2.66,0,10,i=>{
   const l=i%2?.77:1,h=i%2?.48:0;
   group(0,.19+h*.5,.56*l,0,()=>gem(0,0,0,.315,.163,.77*l,i%2?'81be10':'4da620'),-.31-h);
   group(0,.12+h,1.32*l,0,()=>gem(0,0,0,.27,.152,.57*l,i%2?'96c813':'6cb71f'),.67);
   if(!(i%3))ball(.15,-.12,.21,.184,'874127');
  });
 },0,0,s);
}
function lamp(x,z,s=1,y=0){
 group(x,y,z,0,()=>{
  cyl(0,.095,0,.298,.19,'6c4134');cyl(0,.22,0,.22,.19,GOLD,METAL,'bell');
  cyl(0,.89,0,.089,1.29,'7f4628',METAL);cyl(0,1.53,0,.248,.16,GOLD,METAL);
  box(0,1.806,0,.505,.536,.49,'fff194',.129,LAMP);
  cyl(0,2.08,0,.295,.15,HONEY,METAL,'bell');ball(0,2.19,0,.072,GOLD);
  halo(0,.177,0,1.85,1.85,'ffad39',1.02);
 },0,0,s)
}
function bench(x,z,a=0,y=.05){
 group(x,y,z,a,()=>{
  for(let i of sides){
   box(i*.822,.27,0,.119,.54,.61,'524341',.04,METAL);
   box(i*.822,.86,-.32,.086,.854,.102,'4b4148',.037);
   box(i*.99,.635,0,.086,.34,.102,'4b4148',.03);
   box(i*.99,.822,0,.117,.077,.645,'734432',.03);
  }
  for(let j=0;j<3;j++)box(0,.508,j*.235-.211,2.09,.127,.211,'e59547',.033,WOODMAT);
  for(let j=0;j<2;j++)box(0,.84+j*.26,-.277,2.09,.236,.136,'eb9d48',.037,WOODMAT);
 });
}
function plaza(){
 cyl(0,.071,.05,5.983,.075,CREAM,STONE);cyl(0,.095,.05,5.67,.08,'efbe91',STONE);
 for(let i of sides){
  bench(i*3.37,-2.93,-i*.55,.13);
  bench(i*4.23,4.3,-i*.38,.083);
  tree(i*6.3,-2.96,1.02,true);tree(6.81*i,4.27,.803);
  bed(i*5.79,-1.18,1.68,2.51);bed(i*6.04,3.38,2.29,.86);
  bed(i*2.43,5.039,2.49,.922);bed(i*4.78,5.16,2,.735);
  bed(i*4.4,-4.19,4.58,.928);
  for(const [x,z] of [[2.29,-3.87],[4.72,-2.23],[5.365,.31],[4.738,3.05],[2.75,4.769],[7.428,2.635]])lamp(i*x,z,.94,.125)
 }
 for(let i of sides){
  for(let j=0;j<14;j++){
   const x=rand(5.476,7.276)*i,z=rand(-4.442,-2.021);
   blossom(x,.046,z,.193,pick([WHITE,LEMON,PINK]));
  }
  for(let j=0;j<110;j++){
   const x=rand(2.22,7.597)*i,z=rand(-4.466,4.843);
   if(hypot(x,z)>5.67&&abs(z-1.78)>1.141)shape('tuft',x,.08,z,.289,rand(.193,.492),.266,pick(['479921','77b71f','8bcb2e']),GRASS);
  }
 }
 // A base da fonte tem dois espelhos d'água.
 for(const [r,y,h,c,m] of [[2.31,.22,.19,'f2be76',3],[2.26,.429,.269,'fff0ca',3],[2.12,.558,.08,'00c5d8',6],[1.283,.824,.5,'36dbea',4],[1.39,1.075,.184,WHITE,11],[1.26,1.167,.052,'0ccefa',6],[.547,1.448,.732,'009fd7',11],[.76,1.813,.18,ICE,11]])
  cyl(0,y,-.31,r,h,c,m);
 hoop(0,.55,-.31,2.22,CREAM);hoop(0,.617,-.31,1.43,'95fffa',NEON,'thread');
 hoop(0,1.173,-.31,1.329,MINT,NEON,'thread');
 spoke(0,.59,-.31,20,()=>rod([0,.495,1.35],[0,0,1.42],.028,'9efbff',NEON));
 group(0,2.66,-.31,0,()=>head(ICE,'9fffff','antena',0,'calmo'),-.075,0,1.74);
 for(let i of sides)for(let j=0;j<4;j++){
  let a=i*(.733+j*.193);const x=sin(a)*2.74,z=cos(a)*2.74-.31;
  cyl(x,.28,z,.375,.297,CREAM,STONE);shrub(x,.302,z,.32,true)
 }
}
function jets(t){
 spoke(0,.571,-.31,10,i=>{
  const a=.9+sin(2*t+i*.7)*.26;
  const loc=u=>[0,.522*(1-u)+a*u*(1-u),.99+.893*u];
  chain(Array.from({length:8},(_,j)=>loc(j/7)),.025,'6feaff',NEON);
  ball(...loc((i*.131+t*1.3)%1),.054,'dcffff',NEON);
  hoop(0,.033,1.884,.101+(t*.52+i*.036)% .122,'d4ffff',NEON);
 });
}

