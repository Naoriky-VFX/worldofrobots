// Prédios abertos. Os batentes laterais, piso e posições compartilham as
// dimensões da planta em pixels. A janela de cada recinto tem panorama próprio.
const velvet='201833',denim='172746',nightSky='10152c',spearmint='50ffd8',iris='a683ff',melon='ff6f95',butter='ffcf62',porcelain='e2eeff';
const tones=['48f4df','ed7dff','ff6099','41ffde','918eff','ffc760'];
function lightBar(x,y,z,w,c){
 box(x,y,z,w,.072,.096,c,.034,NEON);
}
function plate(x,z,w,d,c,mat=velvet){
 pad(x,.289,z,w,.132,d,mat,.56);
 pad(x,.367,z,w-.14,.078,d-.14,c,.45,NEON);
 pad(x,.398,z,w-.26,.06,d-.26,mat,.396);
}
function seat3(x,z,w,c,face=0){
 group(x,.291,z,face,()=>{
  box(0,.295,0,w,.57,1.47,tint(c,velvet,.44),.248,SOFT);
  box(0,.718,-.619,w,.98,.474,c,.228,SOFT);
  for(let s of sides){
   box(w*.24*s,.564,.062,w*.456,.31,1.011,tint(c,WHITE,.11),.143,SOFT);
   box((w*.5-.15)*s,.566,.051,.312,.682,1.393,c,.148,SOFT);
   group((w*.5-.5)*s,.961,-.203,0,()=>box(0,0,0,.63,.537,.23,s===1?butter:iris,.11,SOFT),.172,s*.23)
  }
 })
}
function flatscreen(x,z,w,k,c){
 group(x,.324,z,0,()=>{
  pad(0,.28,0,w+.47,.512,1.073,denim,.177);lightBar(0,.298,.566,w-.21,c);
  box(0,1.619,0,w+.31,2.363,.36,nightSky,.163);
  picture(0,1.62,.16,w,2.112,k,nightSky);
  for(let i of sides)for(let j=0;j<2;j++)ball(i*(w/2-.193),.23+.143*j,.603,.042,j?c:melon,LAMP)
 })
}
function boxSound(x,z,c){
 box(x,1.497,z,.992,2.234,.909,nightSky,.106);
 for(let j of [0,1]){
  const y=1.034+j*.976;rod([x,y,z+.46],[x,y,z+.542],.41,denim,METAL,'drum');
  hoop(x,y,z+.561,.345,c,NEON,'ring',true);ball(x,y,z+.554,.157,c,GLASS)
 }
}
function mic(x,z,c,high=1.631){
 cyl(x,.46,z,.296,.09,STEEL,METAL);cyl(x,high/2+.194,z,.044,high-.336,STEEL,METAL);
 rod([x,high,z],[x+.236,high+.109,z-.274],.115,nightSky);ball(x+.237,high+.109,z-.274,.159,c,NEON)
}
function buildDistrict(east){
 const cx=east?51:-51;
 pad(cx,.068,norte(453),99.61,.096,61.37,east?'497b62':'6d9f63',2.4,LAWN);
 for(let j of [434,852]){pad(cx,.126,norte(j),98,.159,2.921,'dfc19a',.21,STONE)}
 for(let j=0;j<=3;j++){
  const x=eixo(east,48+632*j);
  box(x,.147,norte(503),2.677,.181,58.214,'ffdda3',0,STONE);
  for(let k of [-1,1]){
   box(x+1.318*k,.254,norte(503),.089,.078,58.226,'fff3d7');
   for(let v of [122,361,523,776,897])if(k>0)lamp(x+1.38*k,norte(v),.972,.213)
  }
  for(let v=-2;v<=2;v++)box(x+v*.622,.202,-87.96,.346,.035,3.17,WHITE)
 }
 for(let i=0;i<6;i++){
  const [X,Z]=centro(east,i),c=east?tones[i]:i===0?'67cbff':i>3?'59e4d1':'ffc187';
  group(X,0,Z,0,()=>{
   const floorC=east?['172b45','312042','3e2139','133247','1e2046','365653'][i]:['965841','b2c5d2','ffdeb0','b3c1ce','d4a079','f6c487'][i];
   const wall=east?['203759','4b2861','492358','144666','2d2963','283e38'][i]:'526984';
   pad(0,.204,0,28,.289,23.37,wall,.46);
   pad(0,.325,0,27.71,.046,23.026,floorC,.336,east?0:i===0?WOODMAT:TILE);
   for(let v=-10;v<=10;v+=2)box(0,.351,v,27.218,.01,.034,tint(floorC,nightSky,.23));
   for(let u=-12;u<=12;u+=2)box(u,.351,0,.028,.01,22.7,tint(floorC,nightSky,.19));
   if(!east||i!==5){
    box(0,2.468,-11.369,27.96,4.402,.636,wall,.234);
    for(let j=-1;j<=1;j++){
     const x=j*8.89;
     if(east)picture(x,2.607,-10.966,8.426,3.38,29+(i===4?2:i===3?1:0),nightSky);
     else windowPanel(x,2.629,-10.917,7.896,2.733);
     for(let v of sides)box(x+v*4.294,2.547,-10.737,.25,4.266,.494,wall,.113);
     for(let u of [-1,1])box(x+u*2.069,2.621,-10.817,.073,3.52,.101,wall)
    }
    box(0,4.76,-11.386,28.272,.454,1.008,wall,.212);
    for(let y of [4.513,.645])lightBar(0,y,-10.601,27.12,c);
    for(let u of [-13.28,-4.36,4.36,13.28])box(u,2.48,-10.412,.08,3.29,.083,c,.039,NEON);
    sign(0,4.28,-10.61,7.318,1.838,(east?16:22)+i,denim,c)
   }
   for(let s of sides){
    const x=s*13.968;
    for(let [v,d] of [[-5.77,11.58],[7.5,8.09]]){
     box(x,.876,v,.31,1.153,d,wall,.18);box(x,1.498,v,.358,.123,d,c,.051,NEON);
     box(x,1.022,v,.365,.084,d,tint(c,wall,.61),.031)
    }
    for(let v of [-.106,3.523]){
     box(x,1.547,v,.452,2.369,.457,wall,.139);cyl(x,2.776,v,.24,.095,c,NEON);
     box(x,1.683,v,.468,1.664,.126,c,.061,NEON)
    }
    box(x,.374,1.696,.723,.071,3.145,c,.028,LAMP);
    for(let v of [-9.391,10.422])pot(12.767*s,.349,v,1.29,wall);
    bench(s*6.966,12.823,0,.203)
    for(let j=0;j<3;j++)shrub((9.285+1.203*j)*s,.184,12.759,.69,j===1);
   }
   box(0,.54,11.458,27.972,.448,.44,wall,.149);lightBar(0,.78,11.418,27.665,c);
   if(east)geraltRoom(i,c);else officeRoom(i,c)
  });
 }
}
function officeRoom(i,c){
 const ruby=i===5?'226263':'9e3651';
 function rug(x,z,w,d){pad(x,.362,z,w,.022,d,'ffdc92',.312);pad(x,.381,z,w-.191,.022,d-.191,ruby,.251)}
 for(let j of sides){lamp(11.202*j,-9.849,.862,.343);pot(j*11.95,.37,9.573,1.758,'f66766')}
 clock(4.41,3.193,-10.306);
 if(i===2){
  rug(0,-4.55,13,6.873);rug(0,6.377,12,4.526);
  pad(0,.947,-4.91,11.457,1.305,2.401,'b8502c',.389,WOODMAT);
  pad(0,1.684,-4.91,11.553,.207,2.488,'fcd59c',.405);
  for(let x=-5;x<=5;x+=.5)box(x,.984,-3.73,.232,.959,.091,'eb8752',.042,WOODMAT);
  sign(0,1.024,-3.783,3.07,.929,0,'234665',MINT);
  pc(-3.167,1.801,-4.947,6,1.329);pc(2.921,1.801,-4.947,10,1.329);bell(0,1.796,-4.337);
  for(let j of sides){pot(j*6.851,.368,-4.525,1.827,TEAL);seat3(j*9.513,6.096,5.19,melon)}
  desk(0,7.637,3.423,1.586);pot(0,1.178,7.637,.707);
 }else if(i===3){
  pad(0,1.024,-6.727,18.599,1.352,2.623,'7e5758',.247,WOODMAT);
  pad(0,1.831,-6.727,18.746,.293,2.682,porcelain,.227);
  for(let j=-4;j<=4;j++){box(j*1.99,1.087,-5.41,1.935,1.126,.088,j%2?'bf8258':'d59767',.029);box(j*1.99,1.325,-5.335,.385,.065,.063,STEEL);coffee(j*1.954,1.969,-5.752,confetti[(j+6)%6])}
  for(let j of sides){
   box(j*10.947,2.017,-7.279,2.298,3.382,2.589,j===1?TEAL:porcelain,.253);
   box(j*10.944,2.884,-5.955,2.066,1.344,.157,denim,.065);
   box(j*10.944,1.256,-5.951,2.066,1.528,.154,'9fb8c9',.066);
   box(j*4.76,2.609,-6.991,1.416,1.211,1.07,STEEL,.161);box(j*4.76,2.66,-6.483,1.24,.65,.153,nightSky,.07)
  }
  rug(0,6.692,15,6.939);
  for(let x of [-4.51,0,4.51]){cyl(x,1.276,6.379,1.758,.176,'efc08c');cyl(x,.791,6.379,.186,.879,STEEL);coffee(x,1.372,6.379,c);for(let s of sides)stool(x,6.379+2.184*s,.933,TEAL)}
 }else if(i===1){
  for(let j=0;j<4;j++){
   const x=-10.832+j*3.101;box(x,1.652,-5.369,2.926,2.689,4.182,'609bb2',.196);
   box(x,1.714,-3.276,2.593,2.432,.143,'96d9e4',.062);ball(x+.946,1.661,-3.14,.097,ICE);
   box(x,2.325,-3.178,.435,.19,.071,j===3?CORAL:TEAL)
  }
  for(let x of [3.161,7.14,10.541]){
   box(x,2.421,-5.147,2.346,2.251,.223,TEAL,.097);
   box(x,2.465,-5.014,2.09,1.94,.131,'9edbee',.06,WINDOW);
   pad(x,1.057,-4.05,2.38,.552,1.428,ICE,.38);cyl(x,1.364,-4.016,.49,.046,'accadb');rod([x,1.384,-4.482],[x,1.726,-4.482],.057,STEEL)
  }
  for(let x of [-7,-2.4,2.2])bench(x,6.313,0,.361)
 }else if(!i){
  rug(-8.1,-2.672,9.731,5.032);flatscreen(-8.12,-6.3,6.762,15,c);
  seat3(-8.1,-1.56,5.745,melon,PI);
  rug(-7.691,6.756,10.421,6.623);seat3(-11.36,6.454,4.196,BLUE,PI/2);seat3(-2.957,6.454,4.196,BLUE,-PI/2);
  desk(-7.4,5.042,2.572,1.072);coffee(-7.401,1.179,5.042,TEAL);
  for(let j=0;j<3;j++)cabinet(3+j*2.978,-5.23,confetti[j]);
  tableSport(6.7,5.564,'tenis');
  shelf(.05,.36,-8.956)
 }else{
  rug(-.56,4.321,18.527,6.995);rug(-.56,-4.953,18.527,7.213);
  for(let j of [-3.893,5.566])for(let x of [-6.502,-.51,5.522]){
   desk(x,j,4.761,2.42,.381,'e2a66d');pc(x,1.292,j-.369,x<0?6:7,1.402);coffee(x-1.643,1.304,j+.494,c);
   stool(x,j+2.232,.813,denim);box(x,1.124,j+2.622,1.116,1.22,.286,denim,.129,SOFT);
   pot(x+1.688,1.306,j-.3,.687)
  }
  for(let x of [-10.717,10.717]){shelf(x,.38,-8);shelf(x,.38,6.49);pot(x,.363,-2.331,1.37)}
 }
}
function cabinet(x,z,c){
 group(x,.355,z,0,()=>{
  box(0,1.426,0,1.994,2.852,1.361,c,.219);box(0,1.616,.586,1.73,2.229,.324,nightSky,.147);
  picture(0,1.891,.785,1.452,1.039,14,denim);
  box(0,1.159,.791,1.867,.198,.789,c,.089);lightBar(0,2.619,.781,1.619,ICE);
  rod([-.586,1.1,.997],[-.586,1.464,.929],.051,STEEL);ball(-.586,1.492,.927,.129,CORAL);
  for(let j=0;j<3;j++)cyl(.213+j*.201,1.281,.942,.067,.066,confetti[j],LAMP)
 })
}
function tableSport(x,z,game){
 const ten=game==='tenis',a=game==='sinuca',c=ten?'358cd4':a?'199b77':'833767';
 desk(x,z,4.661,2.526,.382,denim);
 box(x,1.324,z,4.58,.069,2.44,c,.029,SOFT);
 for(let i of sides){
  box(x,1.37,z+i*1.16,4.603,.047,.054,ICE);
  box(x+i*2.219,1.37,z,.053,.047,2.389,ICE)
 }
 if(ten){box(x,1.582,z,.06,.51,2.536,'23447e');box(x,1.858,z,.067,.054,2.66,ICE)}
 if(a)for(let i of [-1,0,1])for(let j of sides)cyl(x+i*2.159,1.392,z+j*1.032,.194,.039,INK);
 if(a)for(let j=0;j<6;j++)ball(x+.436+(j%3)*.228,1.475,z+j*.184-.536,.116,confetti[j]);
 if(game==='cartas')for(let j=-2;j<=2;j++){box(x+j*.536,1.394,z,.45,.044,.691,ICE,.019);ball(x+j*.536,1.439,z,.087,j%2?CORAL:INK)}
}
