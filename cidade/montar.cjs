// Node 24. Sem downloads, dependências de execução ou recursos remotos.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{stripTypeScriptTypes}=require('node:module');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),ler=f=>read('src/'+f);
function spriteBase(){
 const files=['base2d/shared/hash',...['core/color','core/pixbuf','character/objetos','character/robo','character/render'].map(n=>'base2d/client/src/art/'+n)];
 const body=files.map(n=>stripTypeScriptTypes(read(n+'.ts'),{mode:'transform'}).replace(/^import .*?;$/gm,'').replace(/^export /gm,'')).join('\n');
 const orig=(f,n)=>'const '+n+'=(()=>{'+read('base2d/'+f+'.js').replace(/^export /gm,'')+'\nreturn '+n+'})();\n';
 return 'const pixelRig=(()=>{'+body+'\nreturn {renderCharacter,POSE_FRAMES}})();\n'+orig('geralt','desenharGeralt')+orig('figurinos','roupa');
}
const sources=fs.readdirSync(path.join(__dirname,'src')).filter(n=>/^\d\d-.*\.js$/.test(n)).sort();
function bundle(pixel,view=true){
 return 'const EDICAO_PIXEL='+pixel+';\n'+(pixel?spriteBase():'')+require('./traduzir.cjs')(pixel)+sources.filter(n=>(view||!n.startsWith('15-'))&&(pixel?!n.startsWith('11-'):!n.startsWith('12-'))).map(ler).join('\n')
}
module.exports=bundle;
if(require.main===module)for(const pixel of [true,false]){
 const name=pixel?'2D':'3D',js=bundle(pixel);new Function(js);
 let doc=ler('pagina.html').replaceAll('%%MODO%%',name).replace('</head>',()=>'<!-- Licenças\n'+(read('LICENSE')+'\n'+read('../docs/LICENCAS-DE-TERCEIROS.md')).replace(/--+/g,'-')+'\n-->\n</head>').replace('/* ESTILOS */',()=>ler('ilha.css')).replace('/* APLICATIVO */',()=>js);
 fs.writeFileSync(path.join(__dirname,'Cidade-Viva-'+name+'.html'),doc);console.log(name,Buffer.byteLength(doc))
}
