// Captura da edição executável em Canvas. Os cortes mudam o enquadramento e a cena.
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('node:fs'),document={createElement:()=>createCanvas(1,1)};
const source=require('../montar-cartoon.cjs');
const main=`
atlasGeralt=img;
const cv=document.createElement('canvas'),motor=new CartoonCity(cv),fps=24,W=1280,H=720;
buildCity();
const takes=[
 [3,1.91,11.16,1.51,-140.295,9.69,'g_banda',1],
 [2.25,.3,-9,.58,-49.6,330,'',1],
 [2.25,5.3,19.4,1,-109,35,'g_pista',1],
 [4.5,4.45,28.35,1.23,-102.184,10.583,'g_golfe',1.12],
 [4.5,11.47,-52.886,.923,26.091,21.551,'foot',1.19],
 [2.5,6.32,-38.64,1.46,27.838,20.644,'tennis',1.48],
 [2.5,10.97,43.5,.78,27.448,8.961,'pool',1.21],
 [2.5,7.05,-98.796,1.312,-2.294,10.548,'',1.62],
 [3,4.19,45.5,2,-.48,9.685,'coaster',1],
 [3.25,7.6,16.5,7.37,-5,6.832,'wheel',1]
];
motor.resize(W,H);
for(let [d,a,x,y,z,w,key,rate] of takes){
 console.error(key,a);
 randomSeed=1861;resetDemo(0,key);observer=null;animate(0);motor.cache=null;
 for(let j=0;j<round(d*fps);j++){
  let t=a+j/fps*rate;
  observer=['coaster','wheel'].includes(key)?null:{x,y,z,w,e:PXANGLE,ratio:W/H};
  animate(t);
  if(['coaster','wheel'].includes(key)){
   let [p,q]=sessions.find(v=>v.kind===key).pair.map(r=>r.last);
   x=(p.x+q.x)/2;y=(p.y+q.y)/2+(key==='wheel'?.896:.559);z=(p.z+q.z)/2
  }
  if(j%4===0){cv.width=W;global.gc?.()}
  motor.g.reset();motor.paint({x,y,z,w},t,0);
  let b=Buffer.from(motor.g.getImageData(0,0,W,H).data.buffer),o=0;
  while(o<b.length)o+=fs.writeSync(1,b,o,b.length-o)
 }
}
`;
loadImage('geralt/atlas.png').then(im=>new Function('fs','document','img',source()+main)(fs,document,im)).catch(e=>{console.error(e.stack);process.exitCode=1})

