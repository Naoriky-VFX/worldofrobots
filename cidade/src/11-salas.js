function geraltRoom(i,c){
 // Objetos no mesmo centro e com as mesmas posições de uso da planta original.
 if(i>=2&&i<=4){
  for(let x of [-8.2,8.2])for(let z of [-4.854,6.617]){
   plate(x,z,9.756,7.128,c,['','', '44243c','103048','212349'][i]);
   for(let s of sides)lightBar(x+s*3.687,.46,z+3.267,1.37,tint(c,WHITE,.413))
  }
  for(let z of [-5.633,6.28]){
   cyl(0,.493,z,2.471,.309,denim);hoop(0,.667,z,2.287,c,NEON,'thread');
   cyl(0,.72,z,1.892,.161,velvet);halo(0,.837,z,4.679,4.68,c,.71)
  }
 }
 if(i===2){
  // Palco, vinil, microfones, teclado, percussão e cabine de rádio.
  for(let x of [-11.907,-4.42,4.42,11.907])boxSound(x,-6.66,melon);
  for(let j=-10;j<=10;j++)box(-8.179+j*.277,2.063,-7.471,.209,2.88,.2,j%2?'773054':'b93767',.064);
  for(let j=0;j<4;j++){
   const x=-10.562+(j%2)*.996,z=-2.858+floor(j/2)*.678;
   cyl(x,1.121,z,.447,.659,j%2?melon:CORAL);cyl(x,1.46,z,.463,.092,porcelain);
   hoop(x,1.013,z,.451,butter,METAL)
  }
  for(let x of [-11.49,-9.139]){cyl(x,1.136,-2.477,.036,1.719,STEEL);cyl(x,1.931,-2.477,.426,.097,GOLD,METAL,'bell')}
  desk(-6.157,-1.435,3.336,.976,.415,'401e4f');
  for(let k=0;k<19;k++){
   const x=-7.69+k*.17;box(x,1.344,-1.508,.159,.084,.763,ICE,.021);
   if(k%7!==2&&k%7!==6)box(x+.066,1.454,-1.697,.096,.181,.401,nightSky,.033)
  }
  for(let j=0;j<2;j++)mic(6.267+4*j,-1.466,melon,1.61);
  flatscreen(8.2,-7.027,5.85,12,melon);
  flatscreen(-8.2,4.126,6.524,9,melon);seat3(-8.2,7.85,6.426,melon,PI);
  desk(8.208,7.293,3.831,1.993,.472,'af555e');
  for(let s of sides){
   const x=8.193+1.418*s;rod([x,1.408,6.797],[x-.218*s,2.312,6.797],.054,STEEL);
   rod([x-.218*s,2.312,6.797],[x+.676*s,1.992,7.157],.055,STEEL);
   ball(x+.643*s,2.009,7.137,.211,melon);stool(x+s*1.358,7.281,.805,iris)
  }
  for(let j=-3;j<=3;j++)box(8.2+j*.142,1.466,7.248,.126,.156,.916,j%2?denim:c,.048);
  for(let u of [-1.43,1.43])boxSound(u,6.386,butter);
  for(let j=-6;j<=6;j++)box(j*.171,1.292,6.695,.112,1,.112,'e743a6',.049);
 }else if(i===3){
  desk(-8.223,-4.04,7.431,1.323,.517,'80aea4');
  for(let j=0;j<7;j++){
   let x=-11.18+j*.97,f=confetti[j%6];
   cyl(x,1.621,-4.026,.334,.316,f,GLASS,'bell');cyl(x,1.923,-4.026,.127,.499,f,GLASS);cyl(x,2.184,-4.026,.174,.077,porcelain,NEON);
   ball(x,1.616,-3.916,.225,f,NEON);
   cyl(x,2.197,-7.213,.354,3.57,denim);cyl(x,2.302,-7.21,.366,2.414,f,GLASS);
   for(let y of [1.122,3.511])hoop(x,y,-7.21,.368,c,LAMP)
  }
  cyl(8.2,.666,-2.261,1.745,.553,denim);hoop(8.2,.964,-2.261,1.515,butter,LAMP);
  group(8.2,1.755,-2.268,0,()=>head('4391c3',c,'antena',0,'feliz'),0,0,1.117);
  flatscreen(-8.2,4.278,6.459,6,c);desk(-8.2,7.698,3.732,1.963,.381,'36547b');
  for(let j=-2;j<=2;j++){box(-8.2+j*.473,1.398,7.737,.268,.161,.638,j%2?iris:butter,.069);bead(-8.2+j*.473,1.547,7.69,.083,c,NEON)}
  for(let q of [-1,1]){
   cyl(8.15+q*2.829,.597,5.553,.714,.381,STEEL);
   hoop(8.15+q*2.829,2.172,5.553,1.391,q===1?c:butter,NEON,'tube',true)
  }
  for(let j of sides)cyl(j*1.705,2.994,-5.853,.082,4.419,'3ab8cc',METAL);
  box(0,3.011,-7.438,3.488,4.221,.233,nightSky,.107);
  for(let y of [1.016,5.222])hoop(0,y,-5.633,1.673,porcelain,NEON);
 }else if(i===4){
  for(let x of [-11.124,-4.882]){
   group(x,0,-3.1,x< -8?0:PI,()=>{
    for(let j=0;j<3;j++){let a=j*TAU/3;rod([cos(a)*.816,.422,sin(a)*.816],[0,1.926,0],.076,porcelain,METAL)}
    ball(0,1.828,0,.243,STEEL);let axis=u=>[u,2.286+.529*u,-.212*u];
    rod(axis(-.996),axis(1.459),.471,'a9b4f4',METAL,'pot');rod(axis(-1.347),axis(-.992),.19,iris,METAL);
    for(let u of [-.809,.467,1.226])rod(axis(u),axis(u+.152),.635,denim,METAL,'drum');
    rod(axis(1.459),axis(1.59),.539,TEAL,GLASS,'drum')
   })
  }
  for(let r of [1.571,2.69,3.733])hoop(8.2,.475,-4.43,r,iris,NEON,'thread');
  flatscreen(-8.2,4.567,6.793,31,iris);desk(-8.2,6.572,6.848,1.246,.369,'527699');
  for(let x of [-10.2,-6.2]){pc(x,1.296,6.459,7);stool(x,8.047,.874,iris)}
  seat3(8.2,7.527,7.346,'8d5482');picture(8.2,2.333,4.217,8.282,3.485,31,'668dbf');
  for(let v of [-1,1])pot(8.2+v*4.108,.428,7.353,1.651);
 }else if(i===1){
  for(let x of [-12.433,-5.498,5.658,12.52])boxSound(x,-6.713,c);
  flatscreen(-9.16,-6.733,5.276,12,c);
  for(let x of [-10.8,-7.4]){
   plate(x,-2.165,2.877,2.992,'76deff',denim);
   for(let s of sides){lightBar(x,.465,-2.213+.48*s,1.221,melon)}
   cyl(x,.552,7.527,1.586,.463,'382c57');hoop(x,.792,7.527,1.521,x> -9?melon:'54c1ff',NEON,'tube');
   for(let j=0;j<9;j++){let a=j*TAU/9;cyl(x+1.322*cos(a),.515,7.527+1.322*sin(a),.071,.696,porcelain)}
  }
  plate(0,-3.592,8.08,8.446,iris,'301f54');
  for(let m=0;m<5;m++){
   let x=5.707+m*1.632,k=confetti[m];
   box(x,1.864,-6.12,1.585,3.121,1.597,denim,.221);lightBar(x,3.184,-5.271,1.302,k);
   box(x,1.721,-5.32,.777,1.299,.33,k,.121);for(let s of sides)group(x+s*.486,2.09,-5.344,0,()=>box(0,0,0,.33,.71,.329,k,.14),0,s*.437);
   ball(x,2.556,-5.294,.264,porcelain);hoop(x,.462,-2.345,.563,k,NEON)
  }
  cyl(0,.858,7.253,2.622,.47,'732f56');cyl(0,1.086,7.253,2.38,.129,'188569');hoop(0,1.174,7.253,2.361,GOLD,METAL);
  
  for(let j=0;j<17;j++)cyl(sin(j*2.39)*1.771,1.231+(j%3)*.041,7.229+cos(j*2.39)*1.52,.149,.166,confetti[j%6],0,'pipe');
  for(let s of sides)stool(1.2*s,5.05,.669,melon);
  for(let x of [-3.16,3.16])stool(x,7.416,.723,melon);
  plate(8.935,7.46,8.683,5.718,'b3e45d','48993f');cyl(10.586,.447,7.413,.349,.042,nightSky);
  cyl(10.586,1.419,7.413,.042,1.857,ICE);box(10.99,2.191,7.413,.814,.447,.064,CORAL)
 }else if(i===0){
  for(let s of sides){flatscreen(10*s,-7.172,5.549,s<0?15:8,c);seat3(10*s,-2.555,5.671,s<0?'eb5785':'af6677',PI)}
  for(let x of [-11.412,-9.737])group(x,.064,2.006,0,()=>cabinet(0,0,x< -11?BLUE:melon),0,0,.817);
  for(let x of [9.753,11.958])for(let j of [-1,1]){cyl(x+j*.262,.992,2.081,.153,1.352,denim);ball(x+j*.262,1.642,2.081,.235,TEAL)}
  for(let x of [-3.079,0,3.079]){
   desk(x,-6.332,2.589,1.146,.341,'1e4760');pc(x,1.28,-6.412,6,.946);
  }
  for(let s of sides){
   for(let j=0;j<2;j++){let x=s*(4.572+j*2.417);box(x,1.06,-9.4,2.211,1.277,1.417,denim,.108);pc(x,1.708,-9.477,7-j);lightBar(x,1.278,-8.657,1.998,tones[j])}
  }
  for(let [x,g] of [[-8.6,'sinuca'],[0,'cartas'],[8.6,'tenis']])tableSport(x,7.913,g);
  for(let [j,p] of G.postos.slice(0,15).entries()){
   let x=(p.x-280)/20,z=(p.y-168)/UZ;
   hoop(x,.387,z,.55,roster[j+5][2],LAMP,'thread')
  }
 }else{
  pad(0,.394,2.783,26.46,.072,6.77,'db9659',.694,WOODMAT);
  pad(0,.493,2.879,11.87,.182,10.097,butter,1.43,METAL);pad(0,.604,2.879,11.651,.066,9.847,nightSky,1.34);
  for(let i of sides){
   const x=2.264*i,k=i===1?melon:MINT;
   pad(x,.653,2.848,3.578,.067,4.011,k,.886,NEON);pad(x,.695,2.848,3.444,.061,3.868,i>0?'56233e':'154757',.872);
   halo(x,.727,2.87,4.576,4.873,k,.315);
   for(let z of [-6.926,8.765]){
    seat3(i*9.918,z,4.83,'4c85a4',z>0?PI:0);desk(i*9.91,z+(z>0?-1.796:1.796),3.122,1.272);coffee(9.21*i,1.179,z+(z>0?-1.796:1.796),k)
   }
   for(let z of [-9.116,9.346]){pot(6.55*i,.391,z,1.847);lamp(i*7.61,z,1.196,.317)}
   cyl(i*6.257,2.632,-4.927,.212,4.518,GOLD,METAL);ball(i*6.259,5.093,-4.927,.404,butter,LAMP)
  }
  box(0,3.745,-5.111,12.088,3.285,.601,butter,.281);
  box(0,3.718,-4.937,11.812,3.011,.566,nightSky,.264);
  for(let j=0;j<3;j++)group((j-1)*3.716,3.491,-4.589,0,()=>iconHand(j,0,0,0),0,0,3.37);
  sign(0,5.876,-5.025,6,1.401,21,denim,butter);sign(0,1.16,2.863,1.429,.916,28,nightSky,butter);
  for(let i=-4;i<=4;i++){parkTree(i*2.708,-9.534,1.219,i%3===0);shrub(i*2.708,.393,-8.13,.729,i%2===0)}
 }
}
function districtMotion(t){
 indoorGames();
 const active=id=>sessions.find(q=>q.kind===id&&q.time>=0)?.time;
 for(let i=0;i<=4;i++){
  const [x,z]=centro(true,i),c=tones[i];
  group(x,0,z,0,()=>{
   if(i===2){
    group(0,2.684,-5.499,0,()=>{
     rod([0,0,-.165],[0,0,.15],2.026,'110f2a',METAL,'drum');
     for(let r=.849;r<2;r+=.248)hoop(0,0,.159,r,'38384a',0,'thread',true);
     rod([0,0,.16],[0,0,.215],.788,melon,0,'drum');star(0,0,.244,.453,ICE,NEON)
    },0,t*1.692);
    for(let j=-5;j<=5;j++){let h=.281+(.5+.5*cos(t*5+j*1.67))*2.159;box(.191*j,1.12+h*.5,6.918,.106,h,.118,j%2?butter:MINT,.048,NEON)}
    for(let j=0;j<5;j++){let u=(t*.51+j*.261)%1;ball(-10.18+j*.726,1.539+1.737*u,-3.627,.118,confetti[j],LAMP)}
   }else if(i===3){
    for(let j=0;j<20;j++){
     const a=t+j*.459,y=1.113+.21*j,x=1.278*sin(a);
     for(let s of sides)ball(s*x,y,-5.633+s*1.259*cos(a),.149,s<0?MINT:iris,NEON);
     if(!(j%2))rod([x,y,-5.633+1.259*cos(a)],[-x,y,-5.633-1.259*cos(a)],.039,c,NEON)
    }
    for(let s of sides){
     const a=[8.2+s*3.188,.737,-5.763],b=[8.2+s*2.676,3.677+.36*sin(t*2+s),-4.69],d=[8.2+s*(1.151+.546*sin(t*1.638+s)),2.47+.487*sin(t*2+s),-2.581];
     rod(a,b,.253,GOLD);rod(b,d,.228,butter);ball(...b,.401,denim);ball(...d,.28,denim);
     for(let j of sides)rod(d,add(d,[-s*.4,-.47,.276*j]),.097,porcelain)
    }
    group(8.2+2.639*sin(t*1.4),2.352+.483*cos(t*2.8),5.639+.214*cos(t*2.8),.34*sin(t),()=>{
     box(0,0,0,.959,.386,.62,ICE,.17);ball(0,0,.298,.132,BLUE,GLASS);
     for(let j of sides){box(j*.706,0,0,.671,.083,.145,denim);group(j*1.016,.107,0,t*16,()=>box(0,0,0,1.006,.052,.092,MINT,.023,NEON))}
    },0,.127*cos(t*1.4));
    group(0,2.028+.33*sin(t*1.49),6.28,t,()=>{cyl(0,.749,0,1.117,1.463,'b980ff',GLASS,'cone');group(0,0,0,0,()=>cyl(0,.813,0,1.117,1.656,c,GLASS,'cone'),PI)});
    for(let j=0;j<13;j++){let u=(t*.417+j*.164)%1;bead(-11.144+j%7*.97,2.385+u*1.364,-4.041,.102*(1-u),c,NEON)}
   }else if(i===4){
    group(0,3.124+.133*sin(t),-5.54,t*.113,()=>{
     ball(0,0,0,2.502,'b87bdf',GLASS);
     group(0,0,0,0,()=>{for(let r=2.941;r<4.32;r+=.181)hoop(0,0,0,r,r>3.865?iris:butter,LAMP,'thread')},.021,.348)
    });
    ball(8.2,1.943,-4.51,.94,butter,LAMP);
    for(let j=0;j<4;j++){let r=1.526+j*.696,a=t*(.439-j*.051)+j*2;
     ball(8.2+cos(a)*r,1.836+sin(a)*.423,-4.51+r*sin(a),.216+j*.058,confetti[j],GLASS);
     group(0,2.119,6.28,0,()=>hoop(0,0,0,2.21,confetti[j],NEON,'thread'),t*.411+j*1.392,j*.957)
    }
    ball(0,2.11,6.28,.459,MINT,LAMP)
   }else if(i===1){
    group(0,4.022,-5.11,t*.937,()=>{
     ball(0,0,0,1.125,iris,METAL);for(let j=0;j<57;j++){let u=1-j/28,v=sqrt(1-u*u);bead(1.13*v*cos(2.4*j),1.131*u,1.13*v*sin(2.4*j),.119,confetti[j%6],NEON)}
    });
    for(let j=-3;j<=3;j++)for(let l=-3;l<=3;l++){
     let k=confetti[(j*j+l+9+floor(t*2.5))%6];box(j*1.08,.471,-3.592+l*1.08,1.043,.083,1.047,k,.034,LAMP)
    }
    let u=active('g_golfe');if(u!==undefined){
     let g=tacada(u,sessions.find(q=>q.kind==='g_golfe').n);
     if(g.drop<1)ball(lerp(g.seat?11.364:6.632,10.586,g.progress),.592-g.drop*.344,lerp(7.761,7.413,g.progress)+g.off,.122*(1-g.drop),porcelain);
     if(g.drop>0&&g.fx<.6)hoop(10.586,.527,7.413,.47+g.drop*.248,LEMON,NEON,'thread')
    }
   }
  })
 }
 for(let [key,east,x,z] of [['g_tenis',true,8.6,7.96],['b_bolinha',false,6.7,5.56]]){
  const u=active(key);if(u===undefined)continue;
  const [a,b]=centro(east,0);
  const g=tenisMesa(u);
  if(!g.scored)ball(a+x+(east?2.214:3.231)*g.x,1.511+g.h,b+z+g.z,.113,WHITE,LAMP)
 }
}
