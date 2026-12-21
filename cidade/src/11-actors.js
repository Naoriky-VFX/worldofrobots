// Trajes em volume. O visor, a cor e o objeto de cada função permanecem legíveis.
function suitHat(f,t){
 const {tipo,v,cor:c,luz:e}=f,trim=tint(c,WHITE,.52),dark=tint(c,DARK,.445);
 if(tipo===9){
  box(0,.323,-.021,1.398,.557,1.101,c,.262);
  for(let i of sides){
   group(.469*i,.531,-.027,0,()=>{
    if(v===3){
     orb(0,.298,0,.152,.42,.168,c);orb(0,.313,.108,.093,.318,.069,'ffa2bf')
    }else if(v===1||v===4){ball(0,.094,0,.22,v===4?DARK:c);orb(0,.108,.132,.124,.125,.073,v===4?STEEL:trim)}
    else if(v===0){orb(0,.104,.16,.152,.157,.14,c);ball(0,.13,.259,.085,WHITE);ball(0,.131,.322,.052,DARK)}
    else{rod([0,0,0],[0,.443,0],.239,c,0,'cone');rod([0,.061,.142],[0,.315,.073],.115,v===2?WHITE:'ff9ab8',0,'cone')}
   },-.08*cos(t*3),-i*(v===3?.219+.076*sin(t*4):.249))
  }
  if(v===0)for(let j=0;j<4;j++)rod([0,.535,.238-j*.229],[0,.826-j*.031,.211-j*.229],.162,LEMON,0,'cone');
  else if(v!==4){for(let i of sides)orb(i*.086,.493,.487,.126,.074,.074,trim);ball(0,.536,.545,.063,'422942')}
 }else if(tipo===2){
  cyl(0,.442,0,.83,.103,c);rod([0,.43,0],[.231,1.278,-.087],.564,c,0,'cone');cyl(.036,.591,0,.491,.148,GOLD);star(.275,1.196,.028,.137,e,LAMP)
 }else if(tipo===3||tipo===8){
  if(tipo===8){hoop(0,.718+.041*sin(t*2.699),0,.465,GOLD,LAMP);for(let i of sides)for(let j=0;j<3;j++)group(i*(.676+j*.125),.18+j*.086,-.338,0,()=>orb(0,0,0,.107,.277,.133,e,0,'gem'),0,-i*.773)}
  else{cyl(0,.52,0,.519,.178,GOLD);spoke(0,.513,0,7,()=>{cyl(0,.165,.437,.153,.337,GOLD,0,'cone');ball(0,.335,.437,.058,e,LAMP)});ball(0,.604,.461,.111,c)}
 }else if(tipo===1){orb(0,.482,0,.632,.242,.592,c);cyl(0,.457,0,.78,.09,dark);box(0,.58,.417,.842,.356,.23,c,.112);star(0,.583,.556,.151,GOLD)}
 else if(tipo===6||tipo===4){for(let i of sides){
  rod([i*.441,.398,.038],[i*.716,.834,.111],.193,tipo===4?e:GOLD,METAL,'cone');
  if(tipo===4)box(i*.722,0,.117,.237,.589,.439,c,.116)
 }box(0,.444,.413,.413,.244,.211,c,.1);ball(0,.448,.517,.096,e,LAMP)}
 else if(tipo===5){
  for(let i of sides){rod([.668*i,-.037,.015],[.86*i,-.037,.015],.294,c,METAL,'drum');ball(.826*i,.003,.025,.173,e,LAMP)}
  chain(Array.from({length:11},(_,j)=>[.766*cos(j*PI/10),.693*sin(j*PI/10),.014]),.082,c,0,true);
  star(-.444,.581,.334,.195,e,LAMP)
 }else{
  box(0,.344,0,1.41,.19,1.128,c,.087);
  for(let i of sides)rod([.542,.331,-.441],[.827,.241+i*.161,-.638+.096*sin(t*4)],.116,c,0,'cone');
  if(tipo===7){cyl(0,.421,0,.755,.093,dark);orb(0,.425,0,.558,.309,.527,c,0,'dome')}
  box(0,.347,.551,.391,.176,.059,ICE,.029,METAL);ball(0,.347,.579,.067,dark)
 }
}
function friendHead(t,mood){
 const tan=mood==='bravo'?'ff795d':'ffbd83',hair='542e31';
 box(0,0,0,1.116,1.049,1.009,tan,.377);
 box(0,.199,-.183,1.181,.965,.98,hair,.32);
 for(let i=0;i<9;i++){
  let j=i-4;
  group(.133*j,.539-.021*j*j,.275+.088*cos(i*3.15),.142*j,()=>orb(0,0,0,.191,.253,.246,['633534','804740','49252d'][i%3]),-.696,-.523+.26*sin(i*2))
 }
 for(let i of sides){
  orb(.545*i,-.058,0,.12,.153,.117,tan);
  box(.242*i,.011,.467,.514,.416,.17,'151629',.08);
  box(.242*i,.011,.515,.396,.302,.109,'9cd8e2',.054,GLASS);
  if(mood==='feliz')chain([[.243*i-.079,-.004,.574],[.243*i,.073,.574],[.243*i+.079,-.004,.574]],.027,DARK);
  else orb(.243*i,.027,.566,.046,.091,.023,'302637');
  rod([.222*i,.112,.582],[.147*i,.046,.582],.015,WHITE);orb(i*.338,-.201,.416,.101,.051,.031,'ff8a70');
  rod([.464*i,.016,.48],[.586*i,.018,.023],.036,DARK)
 }
 orb(0,-.159,.493,.051,.058,.054,tan);
 chain([[-.094,-.253,.469],[0,mood==='bravo'?-.221:-.319,.458],[.094,-.253,.469]],.024,'5e2c35');
}
function drawActor(r,p,t){
 const angry=p.mood==='bravo',f=angry?{...fantasias[r.suit],cor:'ff2027',luz:'ff9841'}:fantasias[r.suit],h=r.host,c=angry?'ff281c':h?'30344e':p.kit||r.col,accent=angry?'e72835':h?'55ece1':p.kit||f.cor,skin=angry?'ff533a':h?'ffb47a':'e1f3ff',pose=p.pose,mood=p.mood||'calmo',g=r.skin*2.413;
 const ct=t+g,travel=pose==='walk'||p.cheerRun,sit=p.sit||pose==='ride',dance=pose==='dance',step=p.step??(t*(9.37+.62*sin(g))+g);
 const turn=angry?.097*sin(t*26):travel?.047*sin(step):.013*cos(ct*2.43),pitch=p.tilt||0,scale=(p.size||.711)*(r.skin===3?.905:1);
 const bend=(p.bend||0)+(sit?.097:0),bob=.021*sin(ct*3.1)+(travel?.081*abs(sin(step)):0)+(dance?.052*sin(ct*9):0);
 const joint=(a,b,d,c0,c1)=>{rod(a,b,.102,c0);ball(...b,.117,c0);rod(b,d,.112,c1)};
 group(p.x,p.y,p.z,p.a,()=>{
  for(let i of sides){
   let stride=travel?.329*sin(step)*i:dance?.151*cos(ct*6)*i:0,lift=travel?.221*max(0,cos(step)*i):dance?.183*max(0,sin(ct*6)*i):0;
   if(pose==='kick'&&i===1){stride+=.467*p.hit;lift+=.274*p.hit}
   if(pose==='swim'){stride-=.202;lift+=.153*sin(ct*9+i*1.57)}
   let a=[i*.171,.534-bend+bob,0],b=[i*(sit?.269:.211),.351-bend*.3+lift*.551,sit?.251:stride*.542+.087+bend*.43],d=[i*(sit?.333:.219),sit?.261:.125+lift,sit?.452:stride];
   joint(a,b,d,DARK,h?'465371':accent);
   group(...d,0,()=>{
    box(0,0,.061,.343,.221,.465,h?'475873':c,.11);
    box(0,-.071,.061,.356,.103,.474,ICE,.05)
   },-.417*lift)
  }
  group(0,bob-bend,0,turn*1.61,()=>{
   box(0,.698,0,.751,.583,.534,h?c:accent,.18);
   box(0,.519,0,.744,.101,.542,h?'52567a':tint(accent,DARK,.335),.048);
   if(!h){box(0,.701,.253,.443,.265,.096,c,.046);box(0,.697,.306,.258,.074,.036,ICE,.017,LAMP)}
   else{for(let i of sides){rod([i*.13,.899,.286],[i*.115,.668,.294],.016,WHITE);ball(i*.296,.876,.196,.145,i<0?MINT:PINK)}}
   if(f.tipo===9&&!h){orb(0,.566,-.36,.158,.16,.159,accent);box(0,.889,0,.799,.137,.602,f.luz,.057)}
   if(!h&&f.tipo!==9){box(0,.716,-.334,.614,.508,.231,tint(accent,DARK,.21),.113);box(0,.914,0,.786,.111,.604,f.luz,.051)}
   group(.024*sin(ct*2.325),1.464+.014*sin(ct*3.37),0,(p.look||0)+.092*sin(ct*1.821),()=>{
    if(h)friendHead(t,mood);else{
     head(mood==='bravo'?tint(c,CORAL,.684):c,tint(c,ICE,.692),'mini',ct,mood);
     suitHat(p.football?{...f,cor:tint(f.cor,camisaFC[p.team],.747)}:f,ct)
    }
   },pose==='type'?.132:-.041+.031*cos(ct*1.662),.037*cos(ct*2.43)+turn)
   for(let i of sides){
    let a=[i*.328,.804,0],b=[i*.513,.599,.011],d=[i*.487,.415,.162],up=p.arms||0;
    if(travel){b[2]-=.173*i*sin(step);d[2]-=.374*i*sin(step);d[1]+=.113*abs(sin(step))}
    if(dance){up=.46+.45*sin(t*5.784+i*1.53+g);d[0]=i*.791;d[2]=.291}
    if(pose==='ride'||pose==='cheer'||pose==='dive'||dance||pose==='block'){
     b=[i*(.536+.28*up),.78+.183*up,.318];d=[i*(.475+.498*up),.744+.708*up+.079*sin(ct*7),.496-.138*up]
    }
    if(p.football&&pose==='cheer'){
     b=[i*.812,1.064,.098];d=[i*1.083,1.61+.181*sin(t*10+i+p.step),.211]
    }
    if(pose==='type'||pose==='wait'){b=[i*.463,.656,.246];d=[i*.272,.714+.059*sin(t*15+i*1.57),.642]}
    if(pose==='swim'||pose==='float'){const v=t*4.65+i*1.571;d=[i*(.722+.197*sin(v)),.859+.406*cos(v),.368+.356*sin(v)];b=[i*.569,.782+.226*cos(v),.287]}
    if(pose==='throw'){b=[i*.481,.658+.185*up,.254];d=[i*.441,.511+.597*up,.58+.202*up]}
    if(pose==='pet'||pose==='feed')d=[i*.315,.617+(p.hit||0)*.491,.716+.067*sin(ct*5)];
    if(pose==='rps'&&i===1)d=[.208,.866+.234*(1-p.hit),.49+.378*p.hit];
    if(pose==='tennis'&&i===1)d=[.449,.819+.326*p.hit,.351+.41*p.hit];
    if(pose==='drink'&&i===1)d=[.238,.769+p.hit*.352,.514+p.hit*.3];
    if(pose==='golf')d=[i*.099,.646,.457];
    if(['play','use','game','read','groom','talk','laugh','stretch','raise_hand'].includes(pose)){
     let beat=sin(t*8+i*1.521);
     d=[.341*i,.879+.164*beat,.747];b=[.482*i,.706+.063*beat,.314];
     if(pose==='game'||pose==='read'){d=[.256*i,.921+.039*beat,.622];if(i===1){box(0,.912,.677,.718,.338,.293,pose==='read'?PINK:denim,.101);for(let m of sides)ball(.176*m,.935,.819,.054,m===1?CORAL:MINT,NEON)}}
     if(pose==='raise_hand'||pose==='groom')d=[i*.721,1.139+(i===1?.518+.133*beat:.027),.428];
     if(pose==='stretch'){d=[i*.824,1.007+.759*up,.128];rod([d[0]-.256,d[1],d[2]],[d[0]+.256,d[1],d[2]],.112,STEEL);for(let s of sides)ball(d[0]+s*.256,d[1],d[2],.185,TEAL)}
     if(p.station==='banda'&&!p.seat)rod(d,add(d,[i*.114,.31+.306*beat,.456]),.037,CREAM)
    }
    if(pose==='sulk')d=[-i*.055,.736,.322];
    if(p.football&&mood==='triste'){
     if(p.sorrow===0){b=[i*.823,.903,.226];d=[i*.755,1.398+.044*sin(10*t),.392]}
     else if(p.sorrow===1){b=[i*.456,.819,.542];d=[i*.372,1.013+.046*sin(9*t),.633]}
     else{b=[i*.48,.56,.164];d=[i*.519,.384,.26]}
    }
    if(pose==='show')d=[i*.863,.847,.211];
    joint(a,b,d,h?c:accent,c);
    if(pose==='rps'&&i===1)iconHand(p.hand,...d);else ball(...d,.154,skin);
    if(i===1){
     if(pose==='tennis')playRacket(...d,p.ping,i,t);
     if(pose==='golf'){let end=[.12,.062,.33+.671*p.hit];rod(d,end,.043,ICE,METAL);box(...end,.411,.164,.163,INK,.052)}
     if(pose==='feed'&&p.z>0)orb(d[0],d[1],d[2]+.197,.177,.134,.286,p.x<-47?'8ac730':CORAL);
     if(p.item==='bread')orb(d[0],d[1]+.146,d[2],.288,.143,.182,'ffbb54');
     if(p.item==='bag'){box(d[0],d[1]-.342,d[2],.431,.419,.259,PINK,.064);hoop(d[0],d[1]-.136,d[2],.136,GOLD,METAL,'ring',true)}
     if(p.item==='juice'){cyl(d[0],d[1]+.083,d[2]+.086,.142,.393,CORAL);cyl(d[0],d[1]+.293,d[2]+.086,.168,.067,WHITE);rod([d[0],d[1]+.293,d[2]+.086],[d[0],d[1]+.49,d[2]-.055],.027,LEMON)}
    }
   }
  })
  r.point=pos(0,1.181-bend,0);r.label=pos(0,2.807-bend,0);r.label[1]=max(1.23,r.label[1])
 },pitch+(travel?.077:0),(p.bank||0)+turn,scale)
}
function feelings(r,p,t){
 if(p.hands){
  group(p.x+(p.seat?-1:1)*.938,p.y+1.731,p.z,0,()=>{
   box(0,0,0,.955,.903,.242,nightSky,.118);
   hoop(0,.036,.149,.391,p.winner===p.seat?butter:MINT,NEON,'ring',true);
   iconHand(p.hand,0,-.032,.213)
  })
 }
 if(p.football&&p.marker){
  group(p.x,p.y+1.387+.029*sin(9*t),p.z,0,()=>{
   const clr=p.marker==='in'?'41ff9b':'ff2444',s=p.marker==='in'?1:-1;
   for(let i of sides)rod([i*.146,0,0],[0,s*.145,0],.044,clr,LAMP);
   rod([0,-.128*s,0],[0,.127*s,0],.066,clr,LAMP)
  })
 }
 if(p.football&&p.mood==='triste'){
  if(p.cry)group(p.x,p.y,p.z,p.a,()=>{
   for(let i of sides)for(let j of [0,.5]){
    let u=ciclo((t+r.id*.42)*1.26+j+i*.125,1);
    orb(i*(.247+.113*u),1.297-.839*u,.764,.063,.13,.063,'39cfff',LAMP);
    ball(i*(.247+.113*u)-.012,1.326-.839*u,.821,.029,WHITE,LAMP)
   }
  },p.tilt||0,p.bank||0,p.size);
  return
 }
 if(p.fx===undefined&&!['bravo','triste'].includes(p.mood))return;
 const sec=p.fx??t;
 group(p.x,p.y,p.z,0,()=>{
  if(p.mood==='bravo'){
   halo(0,1.333,.068,1.852,1.981,CORAL,.951);
   for(let i=0;i<10;i++){
    const s=i%2?1:-1,u=(.823*sec+.171*i)%1,x=s*(.453+.536*u+.118*sin(i+u*7)),y=1.736+u*1.596,yaw=cos(.862*i);
    const size=(.073+.265*u)*min(1,4.41*(1-u));
    gem(x,y,yaw*.071,size,size*.78,size*.95,'b9c6dc',SOFT);
    ball(x+.066,y+.051,.115,size*.721,'eef7ff',SOFT)
   }
   for(let i of sides)for(let j of sides){
    let x=.516+i*.066,y=2.141+.065*sin(t*16)+j*.066;
    chain([[x+i*.157,y,.393],[x,y,.393],[x,y+j*.154,.393]],.041,CORAL,NEON,true)
   }
  }else if(p.mood==='triste'){
   for(let j=0;j<6;j++){let u=(sec*1.6+j*.186)%1;orb((j%2?1:-1)*(.382+.19*u),1.07-.926*u,.499,.055,.129,.064,'49aefe',LAMP)}
  }else if(p.mood==='feliz'&&p.fx!==undefined){
   let y=2.197+.087*cos(sec*6);
   cyl(0,y,0,.424,.203,GOLD,METAL);
   for(let j=0;j<6;j++)cyl(.365*sin(j*PI/3),y+.198,.365*cos(j*PI/3),.149,.354,butter,LAMP,'cone');
   ball(0,y,.424,.097,melon,GLASS);
   for(let j=0;j<24;j++){
    let u=(sec*.651+j*.196)%1;
    group((j%2?-1:1)*(.419+u*1.411),1.455+1.347*arc(u)-u,cos(j*2.4)*.535,u*8,()=>box(0,0,0,.082,.173,.042,confetti[j%6],.016,LAMP),u*6,j+u*10)
   }
  }
 },0,0,p.football?p.size:1)
}
