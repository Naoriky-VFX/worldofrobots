function bloom(x,y,s,c=snow){
 if(far){E(x,y,.82*s,.75*s,c);return}
 for(let i=0;i<5;i++)E(x+s*.48*sin(1.257*i),y+s*.45*cos(1.257*i),s*.406,s*.55,c,null,0,-i*1.257);
 E(x,y,s*.332,s*.324,gold,'#ce6747',s*.071)
}
function bush(x,y,s=1,c='#55c15e',roses=false){
 shade(x,y+.081,s*.94,s*.331);
 E(x,y-.267*s,s*.95,s*.514,leaf,leaf,.07*s);
 for(let i=0;i<5;i++){
  let a=(i+1)*.525;orb2(x+s*.727*cos(a),y-s*(.097+.428*sin(a)),s*.34,s*.384,c,leaf,.035*s)
 }
 if(roses&&!far)for(let i of [-1,0,1])bloom(x+i*.49*s,y-(.33+i*.119)*s,.192*s,i===0?pink:snow)
}
function flowerBox(x,y,w,s=.72,c=coral){
 gel(x-w/2,y-.331*s,w,s*.622,s*.134,'#df8c50',nut,.055);
 for(let i=0,n=Math.ceil(w/(.78*s));i<n;i++){
  let a=x-w/2+(i+.5)*w/n;
  E(a,y-.299*s,s*.452,s*.287,i%2?'#65ca55':'#38aa63',leaf,.036);
  bloom(a,y-s*.451,s*.315,i%3===1?gold:i%3===2?snow:c)
 }
}
function sakura(x,z,s=1,rose=false,n=0){
 if(!seen(x,z,2.23*s,5.1*s))return;
 const jig=hash(x*17+z*31+n);
 const c=rose?'#ff91b5':jig>.65?'#80cf58':jig<.37?'#40bd83':'#60cb60';
 const deep=rose?'#9b4168':'#215957',dark=rose?'#dd608b':'#20896a',light=rose?'#ffc4cc':'#b8f979';
 land(x,z,()=>{
  shade(0,.009,1.172,.416);
  poly([-.41,.019,-.25,-.267,-.23,-1.525,.24,-1.523,.253,-.224,.416,.019,.051,-.032],grad(-1.5,1.64,'#73404e','#a85a3e','#e48e54'),nut,.066);
  if(!far){Q(-.124,-.192,-.064,-.536,-.129,-.959,'#ffd090',.057);L(.117,-.39,.117,-.51,nut,.066)}
  const clusters=[[-.94,-1.21,.599],[.961,-1.32,.58],[.029,-1.159,.961],[-.816,-1.956,.775],[.658,-2.071,.866],[.075,-2.579,.746],[-.26,-1.746,.961]];
  if(far){E(0,-1.783,1.524,1.394,c,deep,.121);E(-.25,-2.148,1.138,.874,light);return}
  for(const [u,v,r] of clusters)E(u,v,r,r*.886,dark,deep,.109);
  for(let [j,[u,v,r]] of clusters.entries()){
   const a=grad(v-r,r*1.81,j>=3?light:c,c,j<3?dark:c,dark);
   E(u,v,r+.012,.896*r,a);
   Q(u-r*.673,v-r*.349,u-.426*r,v-.823*r,u+.013*r,v-.665*r,'#fffdd476',.084)
  }
  for(let i=0;i<21;i++){
   let a=i*2.395,b=.265+.913*sqrt(i/21),u=b*cos(a)+.06,v=-1.847+b*.824*sin(a);
   if(rose&&i%4===1){bloom(u,v,.14,i===1?'#fffdeb':'#ffe1e2');continue}
   let k=i%2?.069:.09;
   E(u,v,k,k*.559,i%3===0?dark:light,null,0,a)
  }
  if(rose){bloom(-.6,-2.607,.202);bloom(1.169,-1.192,.135,'#ffe7f0')}
  else if(jig>.681)for(let [u,v] of [[.642,-1.153],[-.024,-2.021],[-.94,-1.56]])orb2(u,v,.152,.164,'#ff7360',nut,.032);
  for(let i of sides)E(.451*i,-.019,.203,.084,'#76c843',leaf,.031,-.594*i)
 },s)
}
function palmTree(x,z,s=1){
 if(!seen(x,z,2.67*s,5.74*s))return;
 land(x,z,()=>{
  shade(0,0,.978,.267);
  Q(0,-.1,.49,-1.65,-.153,-3.05,nut,.352);Q(0,-.12,.49,-1.65,-.153,-3.05,'#f8ae63',.205);
  for(let j=0;j<8;j++){let v=j*.116,u=(1-v)*v-.153*v*v;L(u-.101,-.224-j*.335,u+.118,-.292-j*.335,nut,.044)}
  for(let i of sides)for(let j of [-1,0,1]){
   at(-.153,-2.875,()=>{g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.541,-1.085,1.894,-.971,2.18,.324);g.quadraticCurveTo(1.201,-.229,0,.16);finish(j===1?'#23b480':'#78dd60',leaf,.075);
    Q(.098,0,1.14,-.656,1.91,.085,leaf,.049)},i,i*j*.84,1)
  }
  for(let j of [-1,0,1])orb2(-.119+j*.286,-2.702+.114*j,.223,.234,'#e88441',nut)
 },s)
}
function lantern(x,z,s=1){
 if(!seen(x,z,1.4*s,4.8*s))return;
 land(x,z,()=>{
  shade(0,0,.325,.12);
  gel(-.107,-1.967,.214,1.91,.063,'#39426a');gel(-.196,-.39,.392,.401,.071,grape);
  gel(-.142,-.51,.284,.099,.039,gold);
  gel(-.258,-2.397,.516,.613,.119,'#ffe396');
  E(0,-2.171,.146,.209,'#fffce2');
  gel(-.324,-2.48,.648,.192,.082,'#555386');
  E(0,-2.567,.118,.119,gold,D,.042)
 },s)
}
function seatAt(x,z,angle=0){
 if(!seen(x,z,2,2))return;
 at(x,Y(z),()=>{
  shade(0,0,1.17,.278);
  for(let i of sides)L(.826*i,-.912,.826*i,-.011,D,.184);
  for(let j=0;j<3;j++)gel(-1.103,-1+j*.318,2.206,.283,.072,'#f7a553',nut,.054);
  for(let i of sides)E(.841*i,-.855,.053,.053,snow,nut,.03)
 },1,angle)
}
function lampGlow(x,z,s=1){if(seen(x,z,4,7))sheen(x,Y(z)-2.048*s,2.619*s,'#ffc15c')}
function pathRoad(pts,w,c){
 const v=pts.map((a,i)=>i%2?Y(a):a);chain2(v,c,w)
}
function island(){
 const edge=cityTop(),rnd=.84;
 const h=Y(52-edge);
 for(let [gap,o,c,b] of [[8,1.3,'#37cfcc','#44cfd0'],[5,1.05,'#78e3d0','#a7f5de'],[2.8,.7,'#f4ae67','#234761'],[2,.04,'#ffe4a1','#fff7d1'],[0,0,'#8edb74','#49815c']]){
  R(-112-gap,Y(edge)-gap+o,224+2*gap,h+gap*2,23+gap,c,b,.235)
 }
 // Prados e canteiros. O desenho é determinístico e não consome o sorteio dos bots.
 if(!far)for(let x=max(-108,floor(lx/2)*2-2);x<=min(108,rx);x+=2)for(let y=max(Y(edge)+1,floor(top/1.2)*1.2-2);y<min(bottom,Y(49));y+=1.2){
  if((abs(x)>92&&(y<Y(edge+14)||y>Y(32))))continue;
  let k=hash(x*23.711+round(y*8.42));if(k<.27)continue;
  let a=x+k*1.9,b=y+hash(x+y)*.957;
  if(k>.936)bloom(a,b,.119,'#fff9c0');
  else {Q(a,b,a+.043,b-.19,a+.099,b,'#448e6145',.039);L(a+.102,b,a+.185,b-.111,'#d8f494',.046)}
 }
 for(let side of sides){
  let x=102*side;
  for(let [w,c] of [[9.323,'#fee7ad'],[8.366,'#417e85'],[8.128,'#0f9dc3'],[7.148,'#31cbd0']]){
   let pts=[];for(let z=-38;z<38;z+=.7)pts.push(x+side*3*sin(z*.18),z);pathRoad(pts,w,c)
  }
  for(let j=0;j<18;j++)sakura(x+side*(5.4+3*sin((j*4.18-38)*.18)),j*4.18-38,1.26,j%4===2);
  for(let i=0;i<6;i++)for(let j=0;j<2;j++){
   if(i<extraRows())continue;
   const u=side*(71+14*j),z=-34.918+12*i;
   if(!seen(u,z,8,10))continue;
   paving(u,z,12.71,10.568,'#ffe5af',2.3);
   R(u-5.6,Y(z)-3.1,11.2,6.2,1.71,'#7ac85b','#54945b',.118);
   if((i+j)%2===0){lake(u,z,6.782,6.892,2.34);
    for(let a=0;a<8;a++){let x=u+2.62*cos(a*2.41),v=Y(z)+1.56*sin(a*2.41);E(x,v,.492,.25,'#4cc676',leaf,.036);if(a%2)bloom(x,v-.133,.238,'#ffafcc')}
    for(let k of sides){sakura(u+k*4.18,z-2.64,1.23,k>0);seatAt(u+4.43*k,z+1.68,-.51*k)}
   }else{
    for(let k of sides){
     for(let q=-1;q<2;q++)sakura(u+k*3.966,z+q*2.85,1.072,q===0);
     for(let q=-2;q<=2;q++)bush(u+k*1.22,Y(z+q*1.35),.87,q%2?'#79c74a':'#3fc37b',true)
    }
   }
  }
 }
 const tr=[];
 for(let z=-10;z<=43;z+=.28)tr.push(creek(z),z);
 for(let [w,c] of [[5.14,'#ffe8ad'],[4.65,'#3796a4'],[4.5,'#51f2ce'],[4.08,'#1bbad3']])pathRoad(tr,w,c);
 for(let z=-7;z<=41;z+=1.1)for(let i of sides)if(seen(7,z,7)&&abs(z-14)>4&&abs(z)>1.6)bush(creek(z)+i*2.374,Y(z),.49,'#71c750',z%3<1);
 const roads=[[-105,-87.96,105,-87.96],[-118,-41.96,118,-41.96],[-60,-14,60,-14],[-60,14,60,14],[-94,41.38,94,41.38]];
 for(let x of [-94,-60,-31,30.04,60,94])roads.push([x,abs(x)===94?-87.96:-41.96,x,41.38]);
 for(let z=-157;z>=edge+2;z-=12)roads.push([-101,z,101,z]);
 if(edge< -159)for(let s of sides)roads.push([105*s,-87.96,105*s,edge+2]);
 for(let [width,c] of [[5.32,'#618960'],[5.21,'#f7daab'],[3.577,'#9c7476'],[3.362,'#e3c296'],[3.154,'#484966'],[2.94,'#66718b']])
 for(let q of roads)pathRoad(q,q[0]===q[2]?width:width*pyS,c);
 g.setLineDash([1.14,1.087]);for(let q of roads)pathRoad(q,.097,'#fff7c7');g.setLineDash([]);
 for(let x of [-60,-31,30.04,60])for(let z of [-41.96,-14,14,41.38]){
  if(!seen(x,z,5,5))continue;
  R(x-2.733,Y(z)-1.942,5.466,3.884,.33,'#697188');
  for(let s of sides)for(let i=-2;i<=2;i++){
   R(x+2.169*s-.45,Y(z+i*.584)-.113,.901,.226,.041,'#fff7db');
   R(x+i*.584-.172,Y(z+2.157*s)-.31,.344,.62,.05,'#fff7db')
  }
 }
 for(let z of [0,14,41.38]){
  let x=creek(z),h=Y(z?5.59:2.55),v=Y(z);
  if(!seen(x,z,6,7))continue;
  R(x-3.761,v-h/2,7.522,h,.145,nut,D);
  for(let i=-8;i<=8;i++)gel(x+i*.431-.21,v-h/2,.428,h,.069,i%3?'#ee974d':'#f7b86a',nut,.049);
  for(let k of sides){L(x-3.637,v+k*h/2-.364,x+3.637,v+k*h/2-.364,nut,.168);
   for(let j=-3;j<=3;j++)gel(x+j*1.154-.106,v+k*h/2-.565,.212,.641,.063,'#fff0ba',nut,.054)}
 }
 roadsides()
}
function roadsides(){
 for(let i=-22;i<=22;i++){
  let x=4.37*i;for(let z of [cityTop()+2,46+.82*sin(i*2.1)])if(abs(x)<86||z<0)sakura(x,z,1.02+hash(i)*.35,i%4===1)
 }
 for(let s of sides){
  for(let z=-38;z<41;z+=3.034)sakura(62.68*s,z,.95+hash(z)*.197,hash(z)>.823);
  for(let z=cityTop()+9;z<-41;z+=3.615)sakura(107*s,z,1.246,hash(z)>.789)
 }
 for(let z of [-14,14])for(let i=-7;i<=7;i++){
  const x=i*7.713+2.613;
  if(abs(x-30)<3.5||abs(x+31)<3.61||abs(x-7)<3.62||abs(x)>56)continue;
  for(let s of sides){
   if(z!==14||s!==-1||abs(x-25)>1.61&&abs(x+21)>1.7)lantern(x,z+2.74*s,.89);
   if(abs(x)>4.269&&abs(x+15.338)>2.55&&abs(x-43)>2.824)sakura(x+1.651,z+3.637*s,.843,i%3===0)
  }
 }
 for(let [x,z] of [[-56,-8],[-30,7],[18.6,9],[-2.4,-8.335],[-44,8.5],[-39,37.7],[.14,36.98],[-16.31,8.8]]){
  if(!seen(x,z,6.6,5))continue;
  for(let k of sides){flowerBox(x+2.17*k,Y(z),1.66,.823);sakura(x+k*3.716,z,.922,k<0)}
  seatAt(x,z)
 }
}

