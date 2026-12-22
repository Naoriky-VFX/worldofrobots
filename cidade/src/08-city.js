// Planta. A extensão ao norte acrescenta quarteirões sem deslocar as salas antigas.
const lots=[],titles=[],districts=[];
let revision=0,plotsChanged=false;
function extraRows(){return max(0,...lots.filter(l=>l.used).map(l=>floor(l.slot/2)-1))}
function cityTop(){return -159-12*max(0,extraRows()-6)}
function lotXY(bot,i){
 if(i<4)return [(bot?39:-23)+i%2*14,-22.918-floor(i/2)*12];
 const j=i-4,row=floor(j/2),s=bot?1:-1;
 return row<6?[s*(71+14*(j%2)),-34.918+12*row]:[(bot?39:-23)+i%2*14,-163-12*(row-6)]
}
function colorFor(s){let n=0;for(let c of s)n=(n*33+c.charCodeAt(0))>>>0;return confetti[n%confetti.length]}
// (Mundo dos Robôs) Lotes por salão (08-salao.js): um salão ocupa 1 lote ou filas inteiras de 2, e todos os lotes dele
// apontam para o mesmo `hall` (desenhado uma vez, pelo primeiro lote).
const halls=new Map;
function plantar(pedidos){
 const antes=new Map([...halls].map(([k,h])=>[k,{bot:h.bot,slots:h.slots}]));
 const pos=salaoAlocar(pedidos,antes),velho=JSON.stringify([...halls.values()].map(h=>[h.key,h.bot,h.slots,h.title,h.c]));
 lots.length=0;halls.clear();
 for(const p of pedidos){
  const slots=pos.get(p.key),r=salaoRetangulo(slots.map(s=>lotXY(p.bot,s))),c=p.cor||colorFor(p.key);
  const h={key:p.key,bot:p.bot,slots,title:p.title,c,...r};h.mesas=salaoMesas(h);halls.set(p.key,h);
  slots.forEach((s,i)=>{const [x,z]=lotXY(p.bot,s);lots.push({slot:s,key:p.key,bot:p.bot,x,z,used:true,title:p.title,c,hall:h,first:i===0})})
 }
 if(JSON.stringify([...halls.values()].map(h=>[h.key,h.bot,h.slots,h.title,h.c]))!==velho)plotsChanged=true
}
function lotFor(key,title,bot=false,cor=''){
 // Modo demonstração: um lote a mais, os outros ficam onde estão.
 const pedidos=[...halls.values()].filter(h=>h.key!==key).map(h=>({key:h.key,bot:h.bot,lotes:h.slots.length,title:h.title,cor:h.c}));
 pedidos.push({key,bot,lotes:1,title,cor});plantar(pedidos);return lots.find(l=>l.key===key)
}
function labelAt(text,x,y,z,c,kind='place'){titles.push({text,x,y,z,c,kind})}
function campusBlock(x,z,c,h={w:11.927,d:8.952,cols:1,filas:1,x:0,z:0,mesas:null}){
 const w=h.w,d=h.d;
 cutaway(x,z,w,d,2.966,tint(c,DARK,.414),c,tint(c,WHITE,.607),TILE);
 for(let k=0;k<h.cols;k++){
  const cx=x-(h.cols-1)*7+k*14;
  picture(cx,2.073,z-d/2+.509,2.664,1.339,10,CREAM);
  for(let i of sides)windowPanel(cx+3.51*i,2.07,z-d/2+.56,2.882,1.572);
 }
 for(let i of sides){
  pot(x+i*(w/2-.795),.298,z+d/2-1.055,.913);
  lamp(x+(w/2-1.964)*i,z+d/2+.442,.764);
 }
 const mesas=h.mesas||salaoMesas({x:0,z:0,w,d,cols:1,filas:1});
 for(const m of mesas){
  const u=x+m.x-h.x,v=z+m.z-h.z-1.151;
  desk(u,v,2.284,1.35,.285,'efa76b');pc(u,1.205,v-.212,(m.c+m.f)%2?6:7,.937);
  stool(u,v+1.151,.703,c)
 }
}
function govBuildings(){
 // Bairros de trabalho e terrenos de reserva
 group(-25.061,0,-21.461,0,bsp,0,0,1.345);
 group(15.238,0,-23.734,0,geralt,0,0,1.326);
 for(let j=0;j<3;j++){
  const x=6.284+8.97*j;
  cutaway(x,-22.776,8.462,8.177,2.879,['71376a','403474','316451'][j],['fb7ec6','9f8bff','41d9be'][j],['bb72a4','958dde','70bf93'][j],j===0?WOODMAT:TILE);
  if(j<2){
   for(let s of sides){
    picture(x+1.992*s,2.021,-26.257,2.557,1.382,j===0?12:11,DARK);
    if(j===0){
     for(let m=-1;m<2;m++)for(let n=-1;n<2;n++)pad(x+2.041*s+1.065*m,.331,-22.862+1.19*n,.997,.102,1.121,pick(['fd5a99','f2b4dd','8b8cff','4acee8']),.091,LAMP)
    }else{
     desk(x+2.038*s,-24.183,2.586,1.251);pc(x+2.058*s,1.176,-24.297,6);stool(x+2.046*s,-23.109,.744,LILAC)
    }
    pot(x+3.287*s,.277,-19.748,.866)
   }
  }else{
   picture(x,2.088,-26.29,3.896,1.47,14,INK);
   cyl(x,.353,-22.333,2.366,.112,'2e524e');hoop(x,.438,-22.333,2.179,'fff8ac',LAMP,'thread');
   for(let i of sides)bench(x+3.158*i,-22,-i*PI*.5,.272)
  }
  labelAt(['Dança','Apoio','Arena'][j],x,3.78,-26.48,LILAC,'local')
 }
 for(let bot of [false,true])for(let slot=0;slot<max(4,2*(2+extraRows()));slot++){
  const l=lots.find(q=>q.used&&q.bot===bot&&q.slot===slot);
  const [x,z]=lotXY(bot,slot);
  if(l){
   const h=l.hall;
   if(l.first){group(h.x,0,h.z,0,()=>campusBlock(0,0,l.c,h));labelAt(l.title,h.x,3.996,h.z-h.d/2+.455,l.c,'building')}
  }else{
   pad(x,.081,z,11.707,.151,8.647,'f5dda3',.627);pad(x,.17,z,11.234,.059,8.209,'8dce48',.637,PITCH);
   for(let j of sides)for(let k of sides)cyl(x+j*5.195,.541,z+k*3.55,.11,.75,WOOD,WOODMAT);
   for(let j of sides){box(x,.229,z+j*3.641,10.531,.058,.088,WHITE);box(x+j*5.19,.234,z,.088,.058,7.307,WHITE)}
   for(let i=0;i<2;i++)box(x,.257,z,i?1.882:.451,.074,i?.456:1.871,WHITE,.036);
   tree(x-4.317,z-2.734,1.011);
   if((slot+1)%4===0){
    const u=x+2.857,v=z-1.339;
    box(u,2.797,v,.49,5.416,.523,GOLD,.084);box(u-1.582,5.22,v,6.298,.392,.447,'ffb121',.057);
    box(u,4.421,v+.421,1.226,1.039,.963,'ffc123',.133);box(u,4.498,v+.895,.983,.603,.082,BLUE,.026,WINDOW);
    rod([u,6.239,v],[u-4.472,5.339,v],.041,INK);
    rod([u-4.434,5.122,v],[u-4.434,2.118,v],.026,INK);box(u-4.434,2.121,v,.44,.421,.4,GOLD,.084);
    for(let j=0;j<3;j++)box(u-j*1.066,.465,v+1.946,1.009,.642,.955,WOOD,.076,WOODMAT)
   }
  }
 }
}
function parkTree(x,z,s=1,pink=false){
 const cf=pink?'ff7f99':pick(['429933','58a12a','68aa24','74a91b','287c43']);
 cyl(x,.844*s,z,.272*s,1.787*s,BARK,WOODMAT,'bell');
 gem(x,2.072*s,z,1.274*s,1.278*s,1.217*s,cf);
 for(let i=0;i<9;i++){const a=i*2.408,b=i*.129,rad=sqrt(1-b*b*.86);
  gem(x+cos(a)*s*rad,1.776*s+s*b*1.506,z+sin(a)*s*rad,.622*s,.628*s,.618*s,tint(cf,pink?'ffd5db':'c6eb3a',.027+i*.043))}
}
function avenue(x,z,length,rot=0){
 group(x,0,z,rot,()=>{
  box(0,.041,0,length,.105,5.838,'e8c49e',0,STONE);
  box(0,.097,0,length,.028,2.777,'52637a',0,SOFT);
  for(let s of sides)box(0,.116,1.311*s,length,.026,.071,'ffe2a3');
  for(let j=-length*.5+1.112;j<length/2;j+=2.274)box(j,.123,0,1.089,.019,.063,'fff3cc')
 })
}
function creek(z){return 6.807+.964*sin(z*.147)}
function ground(){
 const top=cityTop(),cz=(44+top)*.5,H=44-top;
 box(0,-1,0,550,.2,550,'0ea4b1',0,SEA);
 ilhaNova(top,cz,H);
 for(let j=-10;j<=43;j++){
  let x=creek(j);cyl(x,.033,j,2.765,.034,'f8db85',STONE);cyl(x,.06,j,2.311,.043,'0ca9c7',WATER);
  if(abs(j-14)>3.7&&abs(j-41)>3.8&&abs(j)>2.611)for(let s of sides){
   const u=x+s*rand(2.19,2.53);
   gem(u,.129,j,.377,.31,.508,pick(['b38a77','bfb6b4','8b9991']),SOFT);
   if(random()<.57)shape('tuft',u+.291*s,.123,j,.542,.849,.471,'57aa23',GRASS)
  }
 }
 for(let z of [-14,14,-41.96,41.382])avenue(0,z,121.342);
 for(let x of [-60,-31,30.04,60])avenue(x,0,84,PI/2);
 for(let x of [-94,94])avenue(x,-1,84,PI/2);
 for(let i=-157;i>=top+2;i-=12)avenue(0,i,201);
 for(let s of sides)avenue(s*89.5,-41.96,58.6);
 if(top< -159)for(let s of sides)avenue(s*105.05,(top-87.96)/2,-88-top,PI/2);
 for(let z of [-14,14,-41.96,41.382])for(let x of [-60,-31,30.04,60]){
  box(x,.155,z,6.036,.061,5.938,'52637a');for(let j=-2;j<=2;j++)for(let s of sides){
   box(x+.539*j,.193,z+2.117*s,.318,.04,.927,ICE);box(x+2.139*s,.19,z+.546*j,.939,.04,.282,ICE)
  }
 }
 for(let z of [0,14,41.38]){
  const x=creek(z),w=z===0?2.686:5.678;
  for(let j=-10;j<=10;j++)box(x+.341*j,.146,z,.33,.145,w,'cd7c37',.036,WOODMAT);
  for(let s of sides){
   let zz=z+s*(w*.5-.108);
   rod([x-3.55,.881,zz],[x+3.55,.881,zz],.086,CREAM);
   for(let j=-3;j<=3;j++)cyl(x+1.16*j,.516,zz,.106,.91,WALNUT,WOODMAT);
   for(let j of sides)lamp(x+3.51*j,zz,.861,.171)
  }
 }
 for(let j=0;j<45;j++){
  let x=-58.177+j*2.664;
  if(abs(x-7)>3.26)for(let z of [top+.276,43.763])parkTree(x+rand(-.286,.286),z,rand(.89,1.393),j%8===2)
 }
 for(let s of sides)for(let z=-39.357;z<41;z+=2.618)parkTree(s*62.51,z,rand(.857,1.348),random()<.11);
 // Calçadas, jardins, luminárias.
 for(let z of [-14,14])for(let i=-7;i<=7;i++){
  const x=i*7.713+2.613;
  if(abs(x-30)<3.5||abs(x+31)<3.61||abs(x-7)<3.62||abs(x)>56)continue;
  for(let s of sides){
   if(z!==14||s!==-1||abs(x-25)>1.61&&abs(x+21)>1.7)lamp(x,z+2.74*s,1.031,.116);
   if(abs(x)>4.269&&abs(x+15.338)>2.55&&abs(x-43)>2.824)parkTree(x+1.651,z+3.637*s,.878,i%3===0)
  }
 }
 for(let i=0;i<590;i++){
  const x=rand(-59,59),z=pick([rand(9.191,11.002),rand(-11.02,-9.412),rand(37.55,38.54),rand(-39.443,-38.52)]);
  if(abs(x-7)<3.79||abs(abs(x)-31)<3.69||abs(x)<5.377)continue;
  shape('tuft',x,.029,z,.373,rand(.26,.478),.373,pick(['78bb14','348321']),GRASS);
  if(i%8===0)blossom(x,.068,z,.229,pick([WHITE,LEMON,'ff6f90']))
 }
 for(let [x,z] of [[-56,-8],[-30,7],[18.6,9],[-2.4,-8.335],[-44,8.5],[-39,37.7],[.14,36.98],[-16.31,8.8]]){
  for(let s of sides){shrub(x+s*2.34,.071,z,.727,s>0);parkTree(x+s*3.943,z,.953,s<0)}bench(x,z)
 }
 group(-2.667,.015,0,0,plaza,0,0,1.095);
 pad(-2.657,.063,9,4.571,.123,6.711,CREAM,.581,STONE);
 pad(-2.657,.063,-9,4.571,.123,6.711,CREAM,.581,STONE);
 for(let x of [1.36,4.519])for(let z of [-36.8,-31,22,25.4,29,33])parkTree(x,z,1.07,random()<.3);
 for(let j=0;j<6;j++){cyl(14+j*1.613,.026,37.22,2.126,.042,'14acc5',WATER);shrub(13+j*1.718,.066,38.597,.611)}
}
function shops(){
 for(let k=0;k<2;k++)group(-25.15+k*9.326,0,1.638,0,()=>{
  const c=k?'ee5494':'ed7630';
  cutaway(0,0,8.688,8.172,3.387,k?'944676':'ac6142',c,k?'f09acc':'ffd1a2',WOODMAT);
  for(let i=-5;i<=5;i++){
   group(.713*i,3.293,-2.525,0,()=>box(0,0,0,.741,.241,2.456,i%2?WHITE:c,.109),.254);
   box(i*.714,2.866,-1.348,.762,.448,.272,i%2?CREAM:c,.132)
  }
  if(k){
   box(0,4.227,-2.336,2.102,1.462,.862,'f53f92',.142);hoop(0,5.028,-2.336,.433,GOLD,0,'tube',true);
   for(let i of sides){
    rod([i*3.372,.273,-1.531],[i*3.372,2.176,-1.531],.073,ICE);
    rod([i*3.372,2.147,-1.531],[i*3.372,2.147,1.146],.074,ICE);
    for(let j=0;j<6;j++)box(i*3.372,1.578,-1.302+j*.409,1.008,1.031,.203,confetti[j],.091)
   }
   windowPanel(0,1.543,-3.487,2.363,2.483);
  }else{
   for(let i=-4;i<=4;i++)group(i*.392,4.555-.055*i*i,-2.561,0,()=>orb(0,0,0,.486,.694-abs(i)*.115,.554,i%2?'ec8735':'ffc465'),0,-i*.213);
   desk(0,-.54,6.861,1.243);
   for(let j=0;j<10;j++)orb(-2.857+j*.618,1.307,-.54,.276,.172,.196,j%2?'c56b26':'ffa93b')
  }
  for(let i of sides)pot(3.56*i,.278,3.098,1.064);
 });
 group(-20.331,0,-6.552,0,()=>{
  cutaway(0,0,17.368,6.024,3.103,'3f6684','61d5d3','b8dace',TILE);
  for(let j=-2;j<=2;j++){windowPanel(j*3.152,1.923,-2.527,2.689,2.066);desk(j*3.128,-1,2.621,1.257);pc(j*3.114,1.193,-1.192,8+(j+2)%7)}
  labelAt('Shopping',-20.33,4.141,-9.23,TEAL,'local')
 });
 labelAt('Padaria',-25.151,5.531,-.37,HONEY,'local');labelAt('Fantasias',-15.82,5.892,-.37,PINK,'local');
}


// Animais com patas alternadas, orelhas e cauda articuladas.
function animal(kind,x,y,z,a,s,t,walk=0,eat=0){
 group(x,y,z,a,()=>{
  const giraffe=kind===2,elephant=kind===3,cat=kind===1||kind>3,c=['f19842','faf1d3','ffbe37','8eacc5','f18628','edba4b'][kind],accent=['80472e','bc6726','944423','657d9f','402427','50331c'][kind];
  const h=giraffe?1.401:elephant?.967:.486;
  const bob=.043*sin(t*3.4)+.052*walk*abs(sin(t*6.81));
  for(let i of sides)for(let j of sides){
   const start=[i*.222,h-.047,.311*j],step=walk*sin(t*6.81)*i*j,end=[i*.223,.097+max(0,step*.135),j*.325+step*.173];
   rod(start,end,elephant?.178:giraffe?.081:.095,c);gem(...end,.121,.09,.16,accent,SOFT)
  }
  orb(0,h+bob,0,.358,elephant?.477:.331,.613,c,SOFT,'gem');
  if(kind>=4)for(let i of sides)for(let j=-2;j<=2;j++){
   let z=j*.17,u=i*(.344-abs(j)*.029);
   if(kind===4)rod([u*.716,h+.251,z],[u,h-.09,z+.081],.055,INK);
   else for(let l of sides)ball(u,h+.117*l,z+.061*l,.059,INK)
  }
  if(giraffe)for(let i=0;i<7;i++)bead(sin(i*5.3)*.318,h+.158*cos(i*2.44),.311*cos(i*5.33),.096,accent);
  chain([[0,h,-.39],[0,h+.228,-.642],[.188*sin(t*5),h+.624,-.833]],cat?.083:.067,accent,0,true);
  group(0,h+.149+bob,.41,.22*sin(t*.9),()=>{
   let top=giraffe?1.768:.383;
   if(giraffe){rod([0,0,0],[0,top,.311],.141,c);for(let i=0;i<5;i++)bead(.109*sin(i*2),.114+i*.317,.11+i*.055,.073,accent)}
   orb(0,top,.236,.395,.369,.393,c,0,'gem');
   for(let i of sides){
    gem(i*.36,top+.054,.171,elephant?.36:.122,elephant?.412:.223,.105,accent,SOFT);
    if(cat||giraffe)cyl(.218*i,top+.309,.181,.166,.395,c,0,'cone');
    ball(i*.139,top+.044,.581,.056,INK);bead(i*.142,top+.061,.629,.018,WHITE)
   }
   if(elephant)chain([[0,top,.526],[0,top-.464,.711],[0,top-.621,1],[0,top-.384+.12*sin(t*2.1),1.194]],.109,c,0,true);
   else{gem(0,top-.102,.588,.193,.129,giraffe?.26:.159,WHITE,SOFT);ball(0,top-.074,giraffe?.812:.717,.063,INK)}
  },eat+(giraffe?.211:.069))
 },0,0,s)
}
function zoo(){
 pad(-45.347,.094,-.451,23.626,.158,17.78,'e9b877',2.83,STONE);
 for(let k of sides){
  const x=-45.537+5.545*k;
  for(let j=-5;j<=5;j++)gem(x+j*.856,.431,-3.067,.55,.636,.429,'8896a1',SOFT);
  pad(x,.167,-2.068,10.198,.224,11.894,'6d881b',2.091);
  pad(x,.267,-2.068,9.972,.089,11.566,'a8cf39',1.948,LAWN);
  if(k===1)pad(x,.323,-1.447,7.099,.067,6.362,'18b7cb',2.596,WATER);
  for(let i=0;i<13;i++){
   let xx=x-4.947+i*.823;
   cyl(xx,.841,3.934,.095,1.392,WOOD,WOODMAT);cyl(xx,1.566,3.934,.113,.094,CREAM)
  }
  for(let j of sides){
   for(let i=0;i<11;i++)cyl(x+4.948*j,.745,3.303-i*1.003,.082,1.19,WOOD,WOODMAT);
   for(let y of [.619,1.379]){
    rod([x+4.934*j,y,-6.799],[x+4.934*j,y,3.873],.065,WALNUT);
    if(j<0)rod([x-4.997,y,3.925],[x+4.997,y,3.925],.071,WALNUT)
   }
   tree(x+j*3.231,-5.344,1.319);pot(x+4.24*j,.181,5.934,1.132)
  }
  for(let j=0;j<7;j++)gem(x+(j-3)*1.33,.376,-6.061,1.36,rand(1.163,2.047),1.26,'889579',SOFT)
 }
 for(let x of [-56.526,-35.073])lamp(x,6.322,1.22,.172)
}
function creatures(t,feed=0,pat=0){
 animal(2,-51.414+1.39*sin(t*.454),.343,.651+1.035*feed,-.21,1.436,t,.436,feed*.742);
 animal(2,-48.149,.327,-2.11,-.813,.998,t,.08,.04);
 animal(3,-40.162+.762*sin(.386*t),.355,-.224+feed*1.74,.117,1.713,t,.477,.277);
 animal(3,-42.387,.354,-2.263,.14,1.051,t,.32,.084);
 const paths=[[-24,13.96,8.563],[-47,14.766,9.157],[23,-13.518,9.245],[35,14.32,6.736],[-16,-13.276,9.057],[11,41.857,9.136]];
 paths.forEach(([x,z,r],j)=>{
  const a=t*(.217+j*.008)+j*7.523;
  animal(j%2,x+r*sin(a),.127,z+.672*cos(a),atan2(r*cos(a),-.672*sin(a)),j%2?.66:.86,t+j*.76,1);
 });
 for(let i of sides)animal(i<0?0:1,-2.667+i*1.046,.147,6.793+pat*.529,-i*.348,i<0?.967:.796,t,.16,.382*pat);
}
function buildCity(){
 seed=91487;batch=fixed;fixed.clear();titles.length=0;
 ground();govBuildings();shops();zoo();parks();arcadeCampus();fields();golf();aquatic();
 for(let [name,x,y,z,c] of [['Neurônia IA',-45.89,7.998,-37,TEAL],['Robótica Aurora',-16,4,-39,TEAL],['Sinapse Labs',15.149,8.541,-37,LILAC],['AutoMente Automação',46,4.7,-39.063,MINT],['Zoológico',-45.3,4,-8.335,'ffc747'],['Comércio',-20,4.44,-8.46,'ffa481'],['Praça',-2.664,4.074,-5.844,ICE],['Parque',26.627,8.432,-4.97,'ff96ce'],['Montanha-russa',45,6.714,-7.667,'ffba7b'],['Esportes',-46,3.019,20.135,'b3f785'],['Arcade',-15.484,5.664,19.791,PINK],['Golfe',18.217,2.99,22.171,'b1fa7f'],['Clube aquático',43.66,4.071,18.661,'92faff']])labelAt(name,x,y,z,c);
 newDistricts();mapBarriers();oldDistricts();revision++;plotsChanged=false
}

