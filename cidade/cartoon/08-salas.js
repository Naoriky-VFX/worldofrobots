// A unidade gráfica corresponde a 20 pixels da planta de navegação.
function school(){
 if(top>Y(-88))return;
 for(let east of [false,true]){
  let X=east?51:-51,y=Y(origem),color=east?'#cb76ff':'#38e2cf';
  if(!seen(X,-122,51,38))continue;
  R(X-49.8,y,99.6,45.6,1.51,east?'#79c973':'#a8d569',leaf,.136);
  for(let v of [431,858])paving(X,norte(v),98.3,4.377,east?'#ffe7bf':'#ffda9c',.212);
  for(let u of [47,682,1310,1945]){
   let x=eixo(east,u);
   paving(x,norte(462),2.337,61.123,east?'#ffe5b5':'#ffdd99',.286);
   for(let v of [104,342,561,767,891])lantern(x+.864,norte(v),.77)
  }
  for(let a of G.alas.slice(0,6)){
   const [cx,cz]=centro(east,a.i);if(!seen(cx,cz,17.84,19))continue;
   for(let i of sides){
    for(let j of [0,1,2,3])bush(cx+14.54*i,Y(cz)+j*3.912-6.03,.762,'#3fb66e',true);
    for(let j of [-1,1])flowerBox(cx+8.832*i,Y(cz)+8.883*j,6.742,.668,east?pink:gold)
   }
   room(east,a,false)
  }
  for(let j=-14;j<=14;j++){
   let x=X+j*3.25;
   if(abs(j)>2&&abs(abs(j)-5)>.71)sakura(x,norte(900),.84+j%2*.094,j%3===0);
   if(j%2===0)bush(x,y+1.03,1.163,'#44b574',true)
  }
  badge(east?'IMPÉRIO DO GERALT':'ENGENHOCAS',X,y+44.721,10.39,1.64,east?'#682c8f':'#18777c',snow);
  for(let i of sides)emblem(X+i*4.282,y+44.649,.919,color,east)
 }
}
function campusMotion(){
 if(top>Y(-88))return;
 for(let east of [false,true])for(let a of G.alas.slice(0,6)){
  let [x,z]=centro(east,a.i);if(seen(x,z,14.1,13.56))room(east,a,true)
 }
}
function room(east,a,dyn){
 const i=a.i,x=eixo(east,a.x),y=Y(norte(a.y)),c=east?a.cor:[blue,sea,gold,coral,sea,blue][i];
 if(!dyn){
  let tile=east?['#43416c','#562f7d','#6b365f','#23527a','#343c78','#5d3158'][i]:['#eed2a4','#d0f1f4','#f5daae','#ffd69f','#cce6e2','#c4d7ec'][i];
  paving(x+14,norte(a.y+168),28,336/UZ,tile,.26,1,D);
 }
 at(x,y,()=>{
  if(!dyn){
   for(let j of sides){
    let u=14+j*13.826;
    for(let [v,h] of [[0,8.362],[10.864,5.879]]){gel(u-.186,v,.372,h,.138,D);L(u,v+.069,u,v+h-.091,c,.092)}
    gel(u-.247,8.226,.494,2.7,.149,c);R(u-.252,8.56,.504,1.913,.098,snow);
    gel(14+10.81*j-2.81,16.242,5.62,.439,.1,D);
    for(let k=0;k<3;k++)L(14+10.81*j-1.223+k*.66,16.442,14+10.81*j-.754+k*.66,16.442,c,.081);
    for(let h of [3.072,15.994]){gel(u-j*.86-.31,h-.618,.62,.594,.133,'#ffa76a');for(let k=-1;k<=1;k++)orb2(u-.86*j+k*.267,h-.838,.191,.487,k?'#51bf82':'#afe659',leaf,.034,k*.587)}
   }
   gel(-.161,-.235,28.322,2.812,.339,east?'#29214d':'#bb7856');
   for(let j=0;j<4;j++){
    let u=.366+j*6.876;R(u,.065,6.591,2.147,.132,grad(.065,2.15,...(east?['#2a2460','#c553ae']:['#68cee8','#fff0ae'])),D,.079);
    for(let k=0;k<10;k++){
     let h=.381+hash(k+11*j+13*i)*1.021,l=u+k*.636+.09;
     R(l,2.101-h,.572,h,.045,east?'#2e2f62':'#6b99b5');
     if(!far)for(let r=0;r<2;r++)for(let n=0;n<3;n++)if(hash(n+3*r+j+k)>.355)R(l+.105+.228*r,2.18-h+.254*n,.12,.136,.023,east?(n%2?pink:gold):ice)
    }
    L(u+.046,2.163,u+6.51,2.163,c,.081);L(u+.232,.164,u+6.316,.164,c,.086)
   }
   const title=(east?a.nome:oficinas[i]).toUpperCase(),w=min(14,max(7.46,title.length*.742));
   badge(title,14,1.068,w,2.243,east?'#281a48':'#254262',c);
   for(let j of sides){if(title.length<=6)starlet(14+j*(w/2-.51),1.051,.243,c);L(14+w/2*j,2.421,14+13.614*j,2.421,c,.068)}
  }
  if(!east)office(i,dyn,c);
  else if(i===0)central(dyn);
  else if(i===1)club(dyn);
  else if(i===5)arena(dyn,14,10.447,1);
  else studio(i,dyn,c)
 })
}
function arena(dyn,x,y,s){
 at(x,y,()=>{
  if(!dyn){
   for(let j of sides){
    gel(j*8.699-1.86,-4.36,3.72,7.44,.49,D);
    for(let i=0;i<=2;i++)orb2(j*8.699,-2.916+2.297*i,1.03,1.021,'#4c316b',j>0?pink:aqua,.14)
   }
   E(0,.389,6.36,4.281,ink,lilac,.172);E(0,0,6.19,4.17,'#55428b',lilac,.116);
   for(let j of sides){let c=j>0?pink:aqua;E(j*2,0,1.66,1.037,D,c,.126);E(j*2,0,1.342,.817,null,c,.063);starlet(4.823*j,0,.531,c,null,5)}
   badge('JOKENPÔ',0,-5.62,7.839,1.821,'#572c8c')
  }else{
   for(let j=0;j<24;j++){let v=j*TAU/24;E(5.84*cos(v),3.824*sin(v),.134,.102,(floor(t*4)+j)%3?ice:coral)}
   print('VS',0,-.13,.961,gold,1.167,D)
  }
 },s)
}
function office(i,dyn,c){
 if(!i){
  if(!dyn){
   R(1.833,4.2,8.71,4.61,.335,'#68b8c7',D,.1);couch(5.9,7.36,coral,7.443);
   for(let j of sides)couch(6.95+j*3.15,13.245,j>0?sea:blue,4.69);
   gel(5.672,12.32,2.676,1.991,.193,'#cf804b');orb2(7,12.824,.483,.245,snow);
   tablePing(20.7,12.482,6.081)
  }else {
   display(5.9,3.569,5.764,2.497,freq('b_sofa',t));
   for(let j of sides)cabinet(20.6+2.601*j,5.31,j>0?blue:coral,freq('b_controles',t),1.33);
   tableBall(20.7,12.482,3.15,'b_bolinha')
  }
 }else if(i===2){
  if(!dyn){
   gel(7.421,4.106,13.159,2.361,.383,sea);badge('ENGENHOCAS',14,5.565,4.357,1.026);
   for(let j of sides){terminal(14+4.216*j,5.151,.865,coral);couch(14+10.727*j,6.862,blue,4.328)}
  }
  arena(dyn,14,12.942,.808)
 }else if(dyn)return;
 else if(i===1){
  for(let j=0;j<3;j++){let x=3.521+3.674*j;gel(x-1.529,2.81,3.058,4.316,.321,'#9ae1e4');gel(x-1.32,3.068,2.64,3.814,.167,'#57b7d2');L(x+1.051,4.434,x+1.051,5.501,snow,.137)}
  for(let j of sides){let x=21+2*j;gel(x-1.804,2.654,3.608,2.77,.338,ice);L(x-.956,4.454,x+.431,3.032,snow,.202);orb2(x,5.392,1.821,.848,snow);E(x,5.32,1.32,.504,'#83d5e9',D);L(x,4.496,x,5.232,D,.14);gel(x-1.42,11.017,2.84,3.41,.421,ice);orb2(x,13.269,1.19,1.103,snow);E(x,13.351,.757,.79,'#9ddae2',D)}
  flowerBox(8,14.193,7,1.614)
 }else if(i===3){
  gel(3.112,3.179,21.745,2.176,.263,'#c06c43');
  for(let j=0;j<5;j++){
   let x=5.14+j*4.284;gel(x-1.327,2.93,2.654,1.862,.212,sweets[j]);R(x-.947,3.382,1.894,1.328,.194,D);
   E(x+.417,4.26,.281,.265,null,snow,.099);gel(x-.437,3.923,.874,.783,.162,snow)
  }
  for(let j of sides)for(let k=-1;k<=1;k++)orb2(14+3.267*k,12.114+j*1.923,.894,.581,coral);
  orb2(14,12.114,6.566,1.923,'#c67950');for(let j=-2;j<=2;j++){orb2(14+j*2.25,12.114,.954,.736,snow);orb2(14+j*2.25,12.114,.658,.451,gold)}
 }else{
  for(let j=0;j<2;j++)for(let k=-1;k<=1;k++)terminal(13.5+k*6,5.65+j*6.75,1.53,c);
  for(let j of sides){gel(14+j*11.813-1.093,4,2.186,3.9,.197,nut);for(let k=-2;k<=2;k++)gel(14+j*11.813-.902,5.524+.699*k,1.804,.669,.111,'#e9b275')}
 }
}
