const fs=require('fs'),can=require('@napi-rs/canvas'),document={createElement:()=>can.createCanvas(2,2)};
const source=require('../montar-cartoon.cjs');
const args=process.argv.slice(2).map(JSON.parse);
new Function('document','fs','args',source()+`
const screen1=document.createElement('canvas');let c=new CartoonCity(screen1);buildCity();
for(let [name,x,y,z,w,time=4,scene='',W=960,sky=0,H=Math.round(W*.56)] of args){
 let cam={x,y,z,w,a:0,e:PXANGLE};observer={...cam,ratio:W/H};randomSeed=1861;resetDemo(0,scene);animate(0);animate(time);
 c.resize(W,H);c.g.reset();console.time(name);c.paint(cam,time,sky);console.timeEnd(name);
 fs.writeFileSync('testes/'+name+'.png',screen1.toBuffer('image/png'))
}
`)(document,fs,args)
