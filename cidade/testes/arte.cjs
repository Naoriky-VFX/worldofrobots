// Testa dois instantes de cada atividade no Cartoon HD, inclusive as salas do Geralt.
const canvas=require('@napi-rs/canvas'),fs=require('node:fs'),document={createElement:()=>canvas.createCanvas(1,1)};
const bundle=require('../montar-cartoon.cjs');
let script=`
atlasGeralt=img;
const cv=document.createElement('canvas'),motor=new CartoonCity(cv);
buildCity();motor.resize(643,362);
let shots=0;
for(let key of acts){
  randomSeed=144;resetDemo(0,key);animate(0);
  for(let t of [2.71,8.85]){
   highRes=true;
   let [,x,z]=venues[key],cam={x,z,y:1.31,w:12.65,e:PXANGLE,ratio:643/362};
   observer=cam;animate(t);
   if(riding.includes(key)||key==='g_entrega'){
    const p=sessions.find(a=>a.kind===key).last[0];cam.x=p.x;cam.z=p.z;cam.y=p.y+.69
   }
   motor.g.reset();if(shots%4===0){cv.width=643;global.gc?.()}
   motor.prev={...cam};motor.paint(cam,t,0);shots++;
   let data=motor.g.getImageData(0,0,cv.width,cv.height).data;
   let colors=new Set;for(let i=0;i<data.length;i+=356)colors.add(data[i]*65536+data[i+1]*256+data[i+2]);
   if(colors.size<8)throw Error('Poucas cores em '+key+' / '+t);
  }
}
console.log('OK Canvas Cartoon HD, atividades',acts.length,'quadros',shots)
`;
canvas.loadImage('geralt/atlas.png').then(im=>new Function('require','fs','document','img',bundle()+script)(require,fs,document,im)).catch(e=>{console.error(e.stack);process.exitCode=1})
