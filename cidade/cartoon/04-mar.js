// Porto, aeroporto e circular. As rotas, posições e ocupação são as do simulador.
function waterfront(){
 if(seen(0,-65,91,25)){
  paving(0,-65,141,38,'#6bab83',2,0,leaf);
  land(0,-57,()=>{
   gel(-68,-3.54,136,7.08,.57,'#565a77',D,.14);
   for(let s of sides){
    L(-67,3.04*s,67,3.04*s,snow,.15);
    for(let k=-22;k<=22;k++)orb2(3*k,3.51*s,.18,.138,aqua,D,.047);
    for(let j=-4;j<=4;j++)R(62*s-1.58,j*.592-.176,3.16,.352,.076,snow);
    at(58*s,0,()=>print(s<0?'09':'27',0,0,2.5),1,s*PI*.5);
    gel(s*61-1.7,-8.69,3.4,5.2,.33,'#8998a5',D);
    L(61*s,-7.8,61*s,-3.5,gold,.125)
   }
   for(let j=-12;j<=12;j++)R(4.36*j-1.32,-.086,2.64,.172,.07,snow)
  });
  paving(0,-68.4,127,6.1,'#b0c7ce',.4,1);
  L(-62,Y(-67.4),62,Y(-67.4),'#735a57',.22);L(-62,Y(-67.4),62,Y(-67.4),gold,.15);
  for(let [j,x] of gates.entries()){
   if(!seen(x,-76,10,13))continue;
   L(x,Y(-67.4),x,Y(-75),gold,.16);
   land(x,-75,()=>{
    R(-6.79,-3.27,13.58,7.6,.22,'#849eaf',D,.113);
    gel(-6.79,-6.41,13.58,5,.58,'#bfdde4',D,.179);
    R(-5.9,-5.38,11.8,4.04,.356,grad(-5.38,4.04,ink,'#536687'),D,.133);
    for(let i of sides){L(i*6.28,-5.016,i*6.28,-2.123,j%2?gold:coral,.216);L(i*5.91,-1.24,i*5.91,3.96,snow,.12)}
    gel(-6.99,-7.226,13.98,1.73,.52,j%2?sea:grape,D,.14);
    badge(flightCodes[j],0,-6.25,5.14,1.75,D);for(let i of sides)emblem(i*5.23,-6.263,.768,snow)
   })
  }
  land(-49,-75,()=>{
   gel(-9,-5.67,18,6.68,.32,'#9ceaff',D,.16);
   for(let j=-8;j<=8;j++)L(j,-4.21,j,.92,D,.104);
   for(let j of sides)gel(j*.94-.91,-2.3,1.83,3.3,.11,blue);
   gel(-9.46,-6.18,18.92,2.39,.635,'#383784',D,.175);
   badge('DATAN',1,-4.82,10,2.93,'#333477');emblem(7.78,-5.122,1.45,snow,true);
   gel(-8.46,-7.69,3.032,8.4,.441,snow,D,.165);gel(-9.276,-9.81,4.721,2.75,.612,blue,D,.18);
   gel(-9.682,-10.322,5.44,.737,.322,coral);L(-7,-10,-7,-11.438,D,.111);orb2(-7,-11.47,.236,.209,coral)
  });
  for(let x of [48,54,60])land(x,-76,()=>{
   gel(-2.174,-5.111,4.348,6.51,1.51,snow);R(-2.19,-2.32,4.38,1.041,.1,coral,D);orb2(0,-4.65,2.21,1.125,'#b3bada');E(0,-4.92,.62,.36,ink)
  });
  for(let s of sides)for(let i=0;i<9;i++)for(let j of [74,80,86])sakura(s*j,-80+i*4,1.46,(j+i)%5===0);
  for(let i=-21;i<=21;i++)if(i%5!==0)bush(i*3.1,Y(-47.18),1.31,'#47be79',true)
 }
 if(seen(-123,4,19,36)){
  paving(-116,5,10,59,'#c0ac98',.54,1);
  paving(-126,-11,13,19,'#c4c9cb',.58,1);
  for(let j=0;j<2;j++)for(let i=0;i<6;i++)land(-129.47+4.89*j,-17+i*2.41,()=>{
   gel(-2.15,-1.39,4.3,1.587,.167,sweets[(i+3*j)%8]);for(let n=-8;n<=8;n++)L(n*.227,-1.1,n*.227,-.181,'#283c6445',.084)
  });
  for(let j of sides)land(-120,-11+j*7,()=>{
   for(let i of sides)L(i,-.13,i*.39,-6,D,.42);
   L(0,0,0,-6,gold,.851);gel(-12.91,-6.34,15,.66,.14,gold,D,.111);
   L(-12.57,-6,-12.57,-3,D,.118);Q(-12.57,-3,-13,-2.16,-12.28,-2.56,ink,.109);
   gel(-.786,-6.86,2.264,2.04,.288,gold);gel(-.544,-6.64,1.31,.914,.14,sea)
  });
  badge('PORTO',-115.82,Y(-1.677),8.166,1.74);
  for(let j=0;j<=3;j++){
   let z=8+j*6.66;paving(-126,z,11.18,1.4,'#eea655',.12,2);
   for(let i=-4;i<=4;i+=2)orb2(-126+i*1.282,Y(z)-.398,.284,.38,'#ffda88')
  }
  badge('MARINA',-116,Y(6),7.495,1.62,'#135e91');
  for(let j=0;j<5;j++)palmTree(-113.16,10+j*5.22,1.32)
 }
 for(let s of sides)for(let j=0;j<4;j++){
  let z=-4+3.47*j,x=97.55*s;if(!seen(x,z,5,6))continue;
  paving(x,z,3.78,2.14,'#f2b366',.149,2);
  for(let i of sides)orb2(x+1.66*s,Y(z+.832*i)-.186,.134,.189,'#f8c777');
  land(96.33*s,z+.814,()=>{
   gel(-.52,-.93,1.04,.44,.129,ice);gel(-.55,-.537,1.1,.57,.128,blue);R(-.48,-.504,.96,.211,.073,ink);
   L(-.185,-.139,.185,-.139,snow,.061)
  })
 }
 for(let s of stations){
  const p=atCurb(s,2.22,-2.42);if(!seen(p.x,p.z,5,6))continue;
  land(p.x,p.z,()=>{
   R(-2,-1.6,4,1.81,.175,'#9ae6ffc4',D);
   for(let i of sides)gel(i*1.8-.062,-1.84,.124,2,.046,'#94b1da');
   gel(-1.75,-.39,3.5,.46,.092,gold);
   gel(-2.19,-2.215,4.38,.719,.19,sea);
   badge(s.stop.toUpperCase(),0,-1.8,3.78,.667,D);
   L(2.33,-1.38,2.33,.39,D,.083);orb2(2.33,-1.611,.345,.356,blue);print('B',2.33,-1.598,.441)
  })
 }
}
function boat(x,z,a,sec,kind=0,col='2bcbe1',go=true){
 let big=kind===2,s=[1,.586,2.44,.319][kind];if(!seen(x,z,6*s,7*s))return;
 let c=big?coral:hexa(col),u=go?sin(sec*3+x)*.058:.023*sin(sec*3);
 at(x,Y(z)+u,()=>at(0,0,()=>{
  if(go)for(let i of sides)for(let j=0;j<4;j++){
   const v=(sec*1.634+.25*j)%1;Q(i*(1.16+.6*v),-.36-v*5,i*(2+v),-3-5*v,2.69*i,-4.46-6*v,'#d1fffeb0',.15-.124*v)
  }
  shade(.25,.14,1.622,4.653);
  for(let j of [0,1]){
   g.beginPath();g.moveTo(0,4.79-.36*j);for(let i of [1,-1]){if(i===1){g.quadraticCurveTo(1.65,3.61-.33*j,1.57,.42);g.lineTo(1.54,-4.157);g.lineTo(-1.54,-4.157)}else{g.lineTo(-1.57,.42);g.quadraticCurveTo(-1.65,3.61-.33*j,0,4.79-.36*j)}}finish(j?(big?'#e19b72':snow):c,D,.092)
  }
  if(big){
   for(let i of sides)for(let j=0;j<4;j++){let y=-2.125+j*1.28;gel(i*.653-.565,y,1.13,1.13,.161,sweets[j+(i+1)]);for(let k of sides)L(i*.653+k*.224,y+.114,i*.653+k*.224,y+1,'#ffffff6c',.053)}
   gel(-1.32,-4.21,2.64,1.76,.22,snow);gel(-1.19,-3.377,2.38,.57,.122,ink);E(0,-3.95,.331,.28,coral,D)
  }else{
   gel(-1.12,-3.139,2.24,5.18,.915,c);gel(-1,-2.05,2,3.523,.871,ink);
   gel(-.916,.651,1.832,.759,.24,blue);gel(-.91,-1.771,1.82,1.896,.54,snow);
   if(kind===3)emblem(0,-.261,1.438,gold);else starlet(0,2.774,.5,c,null,5)
  }
 },s,-a),1,0,pyS)
}
function harborMotion(){for(let a of feed.boat||[])boat(...a)}
function flyOver(){
 for(let [{x,y,z,a,id,bank,pitch}] of (feed.plane||[]).slice().sort((a,b)=>a[0].y-b[0].y)){
  const small=id%2,s=small?.611:1,c=small?sea:'#4845a8',red=small?gold:'#fb3563';
  const shape=b=>{
   poly([-6,-2.07,-.46,.758,-.46,2.04,-6,-1.15,-6.26,-2.13],b||snow,b||D,.111);
   poly([-.49,-5.081,-2.4,-5.29,-2.45,-4.87,-.376,-3.93],b||c,b||D,.102)
  };
  for(let j=0;j<=1;j++){
   let X=x+(j?0:y*.32),v=V(z,j?y+1.42*s:-.19*y);
   if(!visible(X,v,8,8))continue;
   at(X,v,()=>at(0,0,()=>{
    if(!j){g.globalAlpha=.194;for(let i of sides)at(0,0,()=>shape(ink),i,0,1);R(-.96,-5.78,1.92,11.56,1,ink);return}
    for(let i of sides)at(0,0,()=>{
     gel(-3.2,-.679,.976,2.317,.438,c,D,.094);L(-3.09,1.178,-2.391,1.178,red,.183);
     shape(null);L(-5.998,-1.87,-5.78,-1.31,red,.39);
     E(-5.98,-1.97,.147,.139,sin(7*t)>0?snow:red)
    },i,0,1);
    gel(-.895,-5.392,1.79,11.07,.892,'#fffefa',D,.142);
    R(-.709,-5.4,1.418,1.836,.61,c);starlet(0,-4.5,.536,red,null,5);
    for(let i of sides)for(let j=-4;j<6;j++)E(.712*i,j*.58,.098,.183,c);
    at(0,.405,()=>print(small?'EX':'DATAN',0,0,.571,c,3.26),1,-PI/2);
    Q(-.695,4.452,0,4.917,.695,4.452,D,.468);L(0,4.162,0,5.08,snow,.089);
    gel(-.137,-5.747,.274,2.365,.11,red)
   },s*cos(bank||0),-a,s*cos(pitch||0)),1,0,pyS)
  }
 }
}
function carArt(x,z,a,kind,col,open=0,passengers=0){
 const c=hexa(col),d=[1.28,2.092,2.437][kind],bus=kind===2;
 at(x,Y(z),()=>at(0,0,()=>{
  R(-.637,-d+.077,1.368,2*d+.22,.29,'#2a19396b');
  for(let i of sides)for(let k of sides)gel(i*.543-.132,k*d*.594-.284,.264,.621,.136,ink);
  gel(-.594,-d,1.188,d*2,.214,c,D,.066);
  gel(-.55,-d+.134,1.1,2*d-.44,.21,'#294c76',ink,.04);
  for(let i of sides){
   L(i*.514,d-.663,i*.349,d-.352,'#c3fcff',.059);
   orb2(i*.376,d-.116,.118,.095,'#fff5ae',D,.035);E(i*.381,-d+.067,.122,.055,coral,D,.024);
   if(bus)for(let j=0;j<6;j++){
    let u=-1.79+j*.562;
    L(i*.546,u,i*.379,u,snow,.052);
    if(passengers>2*j+(i+1)/2)E(i*.469,u+.217,.089,.132,sweets[j])
   }
  }
  if(kind===1){gel(-.62,-d-.038,1.24,2.942,.105,snow);for(let j=0;j<4;j++)L(j*.26-.389,-1.969,j*.26-.389,.651,'#c6c6d6',.098);emblem(0,-.39,.629,c)}
  else {
   gel(-.427,-d+.446,.854,2*d-1.297,.129,bus?'#f4fff6':c,D,.045);
   if(bus){
    for(let j of [-1.106,.43]){gel(-.327,j-.287,.654,.572,.105,'#c7e7f6',D,.032);for(let n=-1;n<=1;n++)L(-.209,j+n*.127,.209,j+n*.127,D,.024)}
    if(open>.01){R(.447,.6,.278,.977,.036,ink);R(.58,.596,.137,.973,.023,gold)}
    for(let i of sides)gel(.452,1.091+(i-1)*.24+i*.45*open,.175,.47,.033,c,D,.03)
   }
  }
  if(!kind)for(let i of sides)L(i*.572,.422,i*.726,.401,D,.083)
 },1,-a),1,0,.805)
}
function petArt(kind,x,y,z,a,s,sec,walk=0,eat=0){
 let cat=kind===1,dog=kind===0,ele=kind===3,long=kind===2,spot=kind===5,big=kind>=4;
 const c=['#fff0d2','#ffb45c','#ffbf55','#96a3d2','#ff8f3b','#ffc757'][kind],dark=big?D:dog?'#b96645':ele?'#666cb1':'#ba633e';
 let sign=sin(a)>0?1:-1,h=sin(sec*11)*walk,k=sin(sec*4)*.069;
 at(x,V(z,y),()=>{
  shade(0,.03,.73,.169);
  Q(-.392,-.494,-1.12,-.454+k,-.894,-.932-k,D,.173);Q(-.392,-.494,-1.12,-.454+k,-.894,-.932-k,dark,.104);
  for(let j of sides)for(let i of sides)gel(j*.31+i*.089-.091+i*j*.198*h,-.45,.192,.512-.13*abs(h)*max(0,j*i),.09,i<0?dark:c,D,.043);
  orb2(-.047,-.519-.057*abs(h),.603,.417,c,D,.046);
  if(long||spot||big)for(let i=-2;i<=1;i++)E(i*.158-.097,-.709+.079*sin(i*3.96),.057,big&&!spot?.147:.073,dark);
  if(long)gel(.19,-1.828,.367,1.362,.182,c,D,.053);
  if(dog||cat){gel(.211,-.826,.478,.367,.13,dog?coral:sea);orb2(.54,-.51,.083,.088,gold)}
  at(.435,-.886-(long?1.064:0)+eat*.25-.064*abs(h),()=>{
   for(let i of sides){
    if(cat)poly([i*.55,-.031,i*.536,-.771,i*.084,-.434],c,D,.052);
    else if(long){L(i*.25,-.434,i*.25,-.815,dark,.092);E(i*.25,-.815,.101,.115,dark,D)}
    if(!cat)orb2(.448*i,dog?-.096:-.323,ele?.329:.192,ele?.47:dog?.361:.192,ele?'#db9bc4':dark,D,.048,i*.435);
    else poly([i*.466,-.245,i*.447,-.634,i*.216,-.398],'#ff9294');
   }
   orb2(0,0,.58,.496,c,D,.055);
   if(cat||big)for(let j=-1;j<2;j++)E(j*.134,-.391,.039,.093,dark);
   for(let i of sides){E(.249*i+.093,.012,.048,.068,ink);E(.249*i+.082,-.009,.019,.022,snow);E(.39*i+.066,.142,.079,.044,'#ff9994')}
   if(ele){Q(.083,.17,.043,.788,.438,.583,D,.259);Q(.083,.17,.043,.788,.438,.583,c,.173)}
   else{E(.105,.213,.264,.171,snow);E(.102,.119,.085,.055,D);Q(.106,.177,.128,.319,.231,.219,D,.028)}
  },1,.09*h+k)
 },sign*s,0,s)
}
function inhabitants(list){
 for(let a of feed.car||[])if(seen(a[0],a[1],3.38,5))list.push([a[1]+.113,()=>carArt(...a)]);
 for(let a of feed.pet||[])if(seen(a[1],a[3],3,8))list.push([a[3],()=>petArt(...a)]);
 for(let x of [-51.08,-39.99])if(seen(x,4,6))list.push([3.93,()=>{
  for(let j=-5;j<=5;j++)gel(x+j-.13,Y(3.93)-1.106,.266,1.18,.127,'#f2ae67',nut);
  for(let y of [.36,.923])L(x-5,Y(3.93)-y,x+5,Y(3.93)-y,nut,.104)
 }])
}
function fishArt(){
 for(let [a,b,r] of feed.lines||[])if(seen(a[0],a[2],6,8)){
  let x=a[0],y=V(a[2],a[1]),u=b[0],v=V(b[2],b[1]);
  L(x,y,u,v,D,r*2.54);if(r>.021){L(x,y,u,v,'#ffc053',r*1.4);orb2(x,y,.116,.107,sea)}
 }
 for(let [x,h,z,a,s,sec,c] of feed.peixe||[])if(seen(x,z,2,6)){
  at(x,V(z,h),()=>{
   poly([-.29,0,-.686,-.24,-.663,.249],gold,D);orb2(0,0,.455,.259,hexa(c));E(.223,-.042,.087,.095,snow,D,.03);E(.248,-.042,.043,.051,D);
   Q(-.045,-.114,-.14,.05,-.018,.178,snow,.036);starlet(.377,-.317,.122+.052*sin(t*9),snow)
  },s,a+.164*sin(t*6))
 }
}
