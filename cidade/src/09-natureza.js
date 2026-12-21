function docks(){
 for(const s of sides)for(let i=0;i<4;i++){
  const z=-4+i*3.47;
  for(let j=0;j<12;j++)box(s*(95.833+j*.317),.223,z,.294,.316,3.45,j%3?'ba8052':'d49a67',.041);
  for(let h of sides)cyl(s*99.344,.426,z+h*1.512,.142,1.048,WALNUT);
  const x=96.33*s;
  box(x,.568,z+.814,1.221,.55,.922,'3cb5cd',.079);
  box(x,.877,z+.814,1.132,.106,.84,'16405d',.04);
  group(x-s*.588,1.322,z+.814,0,()=>box(0,0,0,.119,.94,.943,ICE,.057),0,s*.245)
 }
 for(const s of sides)labelAt(s<0?'Pesca oeste':'Pesca leste',s*98,2.8,-4,'90efff');
}
function peixe(x,y,z,a,size,t,col){
 group(x,y,z,a,()=>{
  orb(0,0,0,.143,.221,.468,col);
  orb(0,-.075,.048,.15,.106,.349,CREAM);
  for(let i of sides){ball(i*.114,.041,.259,.066,WHITE);ball(i*.159,.042,.281,.032,INK)}
  rod([.081*sin(t*14),0,-.7],[0,0,-.293],.213,col,0,'cone')
 },.079*sin(t*5),0,size)
}
function fishers(t){
 let rows=[];
 for(let side of sides)for(let j=0;j<4;j++){
  let off=j*5.35+(side<0?0:3.2),v=t+off,id=floor(v/21),u=v%21,s=.729+.164*((id+j)%5),c=[GOLD,'62c0dc',CORAL,MINT][(id+j)%4];
  const z=-4+j*3.47,x=98.452*side;
  const pull=pulse(u,6.821,9.3),lift=pulse(u,8.8,10.517),show=pulse(u,10.517,11.8)-pulse(u,15.8,18.111),stow=pulse(u,14.55,17.6);
  let p=motion(x,.399,z,side*PI/2+show*(j%2?1:-1)*side*1.04,'use',{size:.656,action:'Esperando o peixe morder',hit:pull});
  if(u<1.1)p.action='Lançando o anzol';
  if(u>6.821&&u<10.5){p.tilt=-.28*sin(PI*pull);p.action='Puxando a linha'}
  if(show>.39){p.pose='show';p.action='Mostrando a captura'}
  if(u>15&&u<18){p.bend=.247;p.action='Guardando o peixe na caixa'}
  if(u>11&&u<13.6)p.speech=s>1?'Olha o tamanho desse peixe!':'Peguei um!';
  if(u>16.62&&u<19.226&&j%2===0||u>6.4&&u<8.19&&j%2)p.speech=id%2?'Nossa, que peixão!':'Esse vale uma foto!';
  let cast=pulse(u,.32,1.834)-pulse(u,6.861,10.39);
  const A=[x,1.004,z-.219],B=[x+side*(.51+1.767*cast),3.376-1.33*cast+.145*sin(t*2),z-.333];
  let fx=lerp(x+side*(.61+3.724*cast),x+.41*side,lift),fy=.231+1.647*(1-cast)+.122*sin(t*7)*pulse(u,5,7),fz=z-.231;
  rod(A,B,.044,WALNUT);ball(...B,.067,GOLD);
  if(u<10.5||u>18){
   rod(B,[fx,fy,fz],.014,ICE);ball(fx,fy,fz,.087,CORAL);
   if(u>2&&u<8)hoop(fx,.119,fz,.117+.481*ciclo(t,1),ICE,0,'thread')
  }
  if(u>7.161&&u<17.57){
   let w=lerp(fx,96.33*side,stow),h=lerp(fy-.154,.94,stow),d=lerp(fz+.337*show,z+.82,stow);
   peixe(w,h,d,side*1.39,s,t,c)
  }
  if(u>17.57||id>0)peixe(96.33*side,.962,z+.79,1.53,.799,t,c);
  rows.push(p)
 }
 return rows
}
function cityPets(t){
 for(let j=0;j<10;j++){
  let x=[-36,-9,12,35,45,-49,-23,-47,10,16][j],z=[10.87,10.35,10.83,10.23,-11.4,-11.44,-11.46,37.6,18.9,18.58][j],a=.429*t+1.76*j;
  animal(j%2,x+3.12*sin(a),.158,z+.421*cos(a),atan2(3.12*cos(a),-.421*sin(a)),j%2?.629:.811,t+j,abs(cos(a)))
 }
 // Dois recintos divididos por rochas na ala dos felinos.
 for(let i=0;i<2;i++){
  let x=-51.2+i*11.26,z=-4.03;
  let w=t*.67+i*2.689;
  animal(4+i,x+1.578*sin(w),.354,z+.38*cos(w),atan2(cos(w),-.284*sin(w)),1.454,t,abs(cos(w)));
 }
}

