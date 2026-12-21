const fs=require('node:fs'),canvas=require('@napi-rs/canvas'),document={createElement:()=>canvas.createCanvas(1,1)};
const path=process.env.BASE||'Cidade-Viva-2D.html',src=fs.readFileSync(path,'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const code=src.slice(src.indexOf("'use strict';"),src.indexOf('// Interface e câmera.'));
const frames=process.argv.slice(2).map(JSON.parse);
canvas.loadImage('geralt/atlas.png').then(img=>new Function('fs','document','img','frames',code+`
atlasGeralt=img;const cv=document.createElement('canvas'),m=new PixelCity(cv);
buildCity();randomSeed=1861;
for(let [name,x,y,z,w,time,scene='',W=960,H=round(W*.565)] of frames){
 resetDemo(0,scene);let cam=observer={x,y,z,w,ratio:W/H,a:0,e:PXANGLE};animate(0);animate(time);
 m.resize(W,H);m.g.reset();console.time(name);
 m.paint(cam,time,0);console.timeEnd(name);console.time('cached');
 m.g.reset();m.paint(cam,time,0);console.timeEnd('cached');
 console.log(w,m.S, m.tile?.S, W/w);
 fs.writeFileSync('testes/'+name+'.png',cv.toBuffer('image/png'));global.gc?.()
}
`)(fs,document,img,frames)).catch(e=>{console.error(e.stack);process.exitCode=1})

