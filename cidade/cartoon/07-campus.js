function club(dyn){
 if(!dyn){
  for(let i=0;i<5;i++)closetAt(19.8+i*1.6,5.23,sweets[i],1.06);
  for(let i=0;i<2;i++){
   bounce(3.2+i*3.4,13.803,1.051,i?pink:blue);
   gel(1.936+i*3.4,6.62,2.528,1.959,.308,D,ice);
   for(let j of sides)chain2([2.636+i*3.4,7.627+j*.365,3.2+i*3.4,7.344+j*.365,3.764+i*3.4,7.627+j*.365],i?coral:aqua,.127)
  }
  gel(1.243,2.752,7.206,2.934,.26,ink);
  for(let i of sides)for(let j of [3.48,4.91])orb2(4.826+i*2.964,j,.48,.49,'#453486',pink);
  felt(14,13.25);
  gel(19,11.67,8,3.157,.33,'#4dad54',gold,.054);
  R(19.113,11.796,7.774,2.896,.21,null,'#bdff958c',.057);
  at(24.85,13.15,()=>flag2(0),.797)
 }else{
  disco(14,5.859,7.546,5.311,freq('g_pista',t));
  L(14,2.205,14,2.836,ink,.081);
  orb2(14,3.21,1.084,1.075,lilac);
  for(let i=0;i<20;i++){
   let a=2.402*i+t*1.192,r=.949*sqrt(i/20);R(13.891+r*cos(a),3.086+r*sin(a),.233,.231,.055,sweets[i%8])
  }
  for(let i=0;i<13;i++){let h=.336+1.386*(.5+.5*sin(4*t+i*1.341));gel(2.597+.356*i,5.301-h,.268,h,.069,sweets[i%8],D,.023)}
  casino(14,13.25,max(0,t-pokerStart),true);
  let sec=freq('g_golfe',-1);
  if(sec>=0){
   let q=tacada(sec,sessions.find(q=>q.kind==='g_golfe')?.n||0),u=lerp(q.seat?25.311:20.6,24.85,q.progress),v=lerp(13.55,13.15,q.progress)+q.off*.7;
   if(q.drop<1)orb2(u,v,.132*(1-q.drop),.132*(1-q.drop),snow,D,.023)
  }
 }
}
function labBottle(x,y,c,h){
 gel(x-.144,y-h,.288,h,.07,ice);orb2(x,y-.326,.424,.456,c,D);for(let i=0;i<3;i++)E(x+.146*sin(i+y),y-h-.176-i*.286,.088,.089,c)
}
function studio(i,dyn,c){
 for(let j=0;j<4;j++){
  let x=j%2?22.2:5.8,y=j>1?12.9:5.5;
  at(x,y,()=>{
   if(!dyn){
    gel(-4.728,-2.84,9.456,5.292,.493,mix2(c,D,.718),D,.127);
    R(-4.566,-2.676,9.132,4.96,.364,null,c,.082);
    for(let u of sides)for(let v of sides)E(u*4.261,-.163+v*2.1,.088,.091,snow);
    if(i===2){
     if(!j){
      for(let k of sides){gel(3.68*k-.49,-2.225,.981,3.07,.172,ink);for(let m of [0,1])orb2(3.68*k,-1.422+m*1.483,.419,.477,D,c)}
      for(let k=-1;k<=1;k++){orb2(k*.841,-.944,.63,.607,coral);E(k*.841,-1.18,.58,.282,snow,D)}
     }else if(j<3){gel(-3.556,-2.311,7.112,3.158,.127,ink);if(j===2)couch(0,1.53,coral,5.29)}
     else {
      orb2(0,.233,3.612,1.326,'#c9774b');badge('NO AR',0,-1.711,3.24,.984,coral);
      for(let k of sides){L(k*1.892,.154,k*2.146,-.922,D,.109);gel(k*2.191-.241,-1.287,.482,.846,.238,ice)}
     }
    }else if(i===3){
     if(!j){gel(-3.44,-.528,6.88,1.396,.179,'#609db8');for(let m=-2;m<=2;m++)labBottle(m*1.211,.063,sweets[3+m],m%2?1.437:.966)}
     if(j===1)for(let m of sides)chain2([m*3.287,1,m*3.192,-1.63,m*1.776,-2.147,m*.934,-1.336],gold,.253);
     if(j===3)for(let m of [1.12,2.7,3.642])E(0,.244,m,.477*m,null,c,.079);
     if(j===2)for(let m of sides){gel(m*2.718-.35,-1.84,.7,2.21,.144,blue);for(let a=0;a<4;a++)L(m*2.718-.283,-1.387+a*.432,m*2.718+.283,-1.387+a*.432,gold,.131)}
    }else{
     R(-4.349,-2.414,8.698,4.097,.373,grad(-2.414,4.1,'#172145','#65428e'));
     for(let n=0;n<54;n++)starlet((hash(n*8)-.5)*8.126,hash(n)*3.436-2.136,.031+hash(n+7)*.083,ice);
     if(!j)for(let k of sides){for(let m of sides)L(k*1.929,-.398,k*1.929+m*.749,.851,ice,.072);at(k*1.929,-.741,()=>{gel(-1.243,-.284,2.43,.568,.128,ice);gel(.818,-.426,.374,.852,.064,blue)},1,k*.631)}
     if(j===3)for(let k of sides)E(k*2.244,.711,1.456,.65,null,k<0?aqua:pink,.173)
    }
    const title=G.atividades.filter(q=>q.andar===i)[j].nome;
    badge(title.toUpperCase(),0,2.091,7.66,.892,D,c)
   }else{
    let sec=freq('g_'+G.atividades.filter(q=>q.andar===i)[j].id,t);
    if(i===2){
     if(j<2)for(let k=-1;k<2;k++){
      let u=k*.94,v=-1.26+.534*sin(t*4+k*3);E(u,v,.198,.122,gold);L(u+.176,v,u+.176,v-.591,gold,.084);L(u+.176,v-.591,u+.43,v-.46,gold,.082)
     }
     if(j===2){let u=1.9*sin(t);E(u,-.783,1.122,1.122,'#ff619b46');emblem(u,-.775,.952,gold,true)}
     if(j===3)for(let k=-5;k<=5;k++){let h=.271+.328*sin(t*6+k)*sin(t*6+k);L(.188*k,-.002,.188*k,-h,aqua,.067)}
    }
    if(i===3&&j>0){
     let u=j===3?2.064*sin(sec*1.58):0,v=-.736+.388*cos(sec*2.564);
     sheen(u,v,1.772,aqua);
     if(j===1)emblem(0,v+.399,1.367,sea,true);
     if(j===2){orb2(0,v,1,1,gold);gel(-.476,v+.786,.952,.614,.162,blue);starlet(0,v,.63,snow)}
     if(j===3){for(let k of sides){L(u,v,u+k*1.314,v-.263,ice,.087);E(u+k*1.314,v-.295,.53,.084,snow,D,.041,t*41)}emblem(u,v,.83,aqua)}
    }
    if(i===4){
     if(j===1){orb2(0,-.623,1.187,1.151,'#f78a67');E(0,-.59,2.137,.425,null,gold,.106,-.267);orb2(2.982*cos(sec),-.663+.716*sin(sec),.274,.274,aqua)}
     if(j===2)at(2.361*sin(sec),-.635+.74*cos(sec),()=>{poly([0,-1.252,.789,.872,0,.524,-.789,.872],snow,D);orb2(0,.043,.214,.25,blue);starlet(0,.892,.353,gold)},.94,cos(sec));
     if(j===3||!j){let v=(sec*.49)%1;L(-3.353+5*v,-1.631-.477*v,-2.369+5*v,-.961-.477*v,blue,.062);starlet(-2.369+5*v,-.961-.477*v,.243,ice)}
    }
   }
  })
 }
}
