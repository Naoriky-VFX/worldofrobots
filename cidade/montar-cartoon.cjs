// O 2D revisado já incorpora as correções de nitidez e de câmera. Execute montar.cjs primeiro.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const r=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const base=r('Cidade-Viva-2D.html');
if(!base.includes('function takeCamera()')) throw Error('Execute node montar.cjs antes.');
function build(){
 let s=base;
 const rep=(a,b)=>{if(!s.includes(a))throw Error('Não encontrado '+a);s=s.replace(a,()=>b)};
 const files=fs.readdirSync(path.join(__dirname,'cartoon')).filter(f=>f.endsWith('.js')).sort();
 rep('const visitas=[',files.map(f=>r('cartoon/'+f)).join('\n')+'\nconst visitas=[');
 rep('new PixelCity(screenEl)','new CartoonCity(screenEl)');
 rep("if(f.v===3){disc(i*6.38,-10.39,2.62,6.826,base);disc(i*6.38,-10.28,1.26,4.641,pink,null)}", "if(f.v===3){c.save();c.translate(i*6.38,-5.7);c.rotate((move?.113*walk:.033*sin(g*2+i))+(joy?.115*i:0));disc(0,-4.69,2.62,6.826,gradient(base,-11.5,1.98));disc(0,-4.58,1.26,4.641,pink,null);c.restore()}");
 rep("if(i===1&&p.pose==='drink'){rect", "if(i===1&&p.item==='bread'){disc(u,v,3.67,2.28,'#f7a34d');for(let j=-1;j<2;j++)line([[u+j*1.64-.31,v-1],[u+j*1.64+.31,v]],'#ffedab',.62)}else if(i===1&&p.pose==='drink'){rect");
 rep('Mundo dos Robôs 2D · Cidade Viva', 'Mundo dos Robôs · 2D Cartoon HD · Cidade Viva');
 rep('<b>2D</b>', '<b>2D Cartoon HD</b>');
 rep('Alternar entre alta definição e pixel art','Alternar entre Cartoon HD e Retrô');
 rep("tell(highRes?'Desenho em alta definição'", "tell(highRes?'Cartoon HD'");
 rep('versao:\'4.0.0\',atividades:',"versao:'4.0.0',tema:'2D Cartoon HD',atividades:");
 rep('ingest();requestAnimationFrame(loop)', 'window.MundoDosRobosCartoon=window.CidadeRobos;ingest();requestAnimationFrame(loop)');
 rep('</style>',r('cartoon/tema.css')+'\n</style>');
 return s
}
function source(view=false){
 const code=build().match(/<script>([\s\S]*?)<\/script>/)[1];
 return view?code:code.slice(code.indexOf("'use strict';"),code.indexOf('// Interface e câmera.'))
}
module.exports=source;
if(require.main===module){
 const html=build();new Function(source(true));fs.writeFileSync(path.join(__dirname,'Cidade-Viva-2D-Cartoon-HD.html'),html);console.log('2D Cartoon HD',Buffer.byteLength(html))
}
