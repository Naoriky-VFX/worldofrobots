// A ilha cresce ao norte. A face sul recorta baías e pequenas ilhas.
function ilhaNova(top,cz,H){
 const altura=H+24,z=cz+2;
 pad(0,-.69,z,235,1.28,altura,'be895c',35,STONE);
 pad(0,-.353,z,231,.69,altura-1.27,'ffda88',34,STONE);
 pad(0,-.091,z,224,.209,altura-6,'79b84a',31,LAWN);
 pad(0,-.07,-.3,129,.18,92,TURF,9,LAWN);
 for(let i=-8;i<=8;i++){
  let x=i*10.21,d=45+5.09*cos(x*.12)+2*sin(x*.24);
  cyl(x,-.42,d,10.8,.39,'ffd786',STONE);cyl(x,-.22,d,9.96,.43,'7ebe45',LAWN)
 }
 for(let s of sides){
  for(let j=-38;j<=37;j+=4.2){
   let x=s*(102+3*sin(j*.18));
   cyl(x,.032,j,4.66,.043,'fae19e');cyl(x,.076,j,4.118,.056,'14afcb',WATER);
   for(let i of sides){
    let xx=x+4.3*i;cyl(xx,.111,j,.352,.118,'a9d432');
    if(i*s>0)parkTree(xx+1.16*s,j,rand(1,1.65),random()<.21)
   }
  }
  // Jardins botânicos de ambos os lados da cidade. Os lotes permanecem livres.
  for(let r=0;r<6;r++)for(let c=0;c<2;c++){
   const x=s*(71+14*c),z=-34.918+r*12;
   if(2*r+c<2*extraRows())continue;
   pad(x,.052,z,12.57,.099,10.122,'ecd49a',2.5,STONE);
   pad(x,.124,z,11.78,.073,9.204,'64a333',2,LAWN);
   if((r+c)%2===0){
    cyl(x,.156,z,3.83,.098,'ffeed5',STONE);cyl(x,.219,z,3.45,.047,'13bcd9',WATER);
    for(let i=0;i<7;i++){
     let u=x+sin(i*2.2)*2.3,v=z+cos(i*2.2)*2.3;cyl(u,.267,v,.483,.061,'87ce3b');blossom(u,.327,v,.229,i%2?PINK:WHITE)
    }
    for(let j of sides){parkTree(x+j*4.3,z-2.54,1.16,j===1);bench(x+j*4.494,z+1.3,-j*PI/2,.172)}
   }else{
    for(let j of sides){
     for(let q=-1;q<2;q++)parkTree(x+j*3.976,z+q*2.834,1.18,q===0);
     bed(x+1.18*j,z,1.74,6.239,false);
     for(let k=0;k<5;k++)blossom(x+1.18*j,.414,z+1.196*(k-2),.461,confetti[k])
    }
   }
  }
  for(let v=top+8;v< -38;v+=3.38)parkTree(s*(108+sin(v*.65)),v,rand(1.17,1.82),random()<.21)
 }
 for(let i=-23;i<=23;i++){
  let x=4.17*i;
  for(let z of [top+2,48+3*cos(x*.11)]){
   if(z>0&&abs(x)>85)continue;
   parkTree(x,z,rand(1.13,1.754),i%5===0);
   if(i%3===0)shrub(x+1.258,.023,z-1.32,.921,true)
  }
 }
 for(let i=0;i<13;i++){
  let x=-117+i*19+5*sin(i),z=top-10-2*sin(6.31*i);
  for(let j=0;j<3;j++)gem(x+j*4,-2,z+j*1.6,rand(8,14),rand(4.2,10.3),12,pick(['4a975b','55ae47','69c54b','85bf48']))
 }
}
function oldDistricts(){
 for(let east of [true,false]){
  let cx=east?51:-51;
  labelAt(east?'Império do Geralt':'Engenhocas',cx,2.7,norte(6),east?'ba8aff':'79fada');
  for(let i=0;i<6;i++){
   const [x,z]=centro(east,i);
   labelAt(east?G.alas[i].nome:oficinas[i],x,2.1,z-10.66,east?G.alas[i].cor:'#ffe6a6','campus')
  }
  if(!isPixel)buildDistrict(east)
 }
}
