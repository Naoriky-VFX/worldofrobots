// Incorpora a arte dos dois projetos mantendo os arquivos de origem separados.
const fs=require('node:fs'),path=require('node:path'),{stripTypeScriptTypes}=require('node:module');
function pack(sources,pixel){
 let all='(()=>{const __loaded={};\n';
 for(const loc of sources){
  let id=path.basename(loc).split('.')[0],body=fs.readFileSync(path.join(__dirname,loc),'utf8');
  if(loc.endsWith('.ts'))body=stripTypeScriptTypes(body,{mode:'transform'});
  const deps=[...body.matchAll(/^export (?:function|class|const|let) (\w+)/gm)].map(t=>t[1]);
  if(id==='conversas')deps.push('falas');
  if(id==='planta')deps.push('altura');
  if(id==='paleta')deps.push(...'branco ciano amarelo rosa lavanda azul verde'.split(' '));
  if(id==='cenario')deps.push('baseY');
  if(id==='atlas')body=body.replace(/^export const atlasURL = .*$/m,'export const atlasURL='+JSON.stringify(pixel?'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'geralt/atlas.png')).toString('base64'):'')+';');
  body=body.replace(/import\s*{([^}]+)}\s*from\s*['"]([^'"]+)['"];?/g,(_,what,dep)=>'const {'+what.replace(/\s+as\s+/g,':')+'}=__loaded["'+path.basename(dep,'.js')+'"];').replace(/^export /gm,'');
  all+='__loaded["'+id+'"]=(()=>{\n'+body+'\nreturn {'+deps.join(',')+'}})();\n'
 }
 return all+'return Object.assign({},...Object.values(__loaded))})();\n'
}
module.exports=pixel=>{
 const src='atlas equipe planta cadastro rotas gestos jokenpo falas-setores conversas'+(pixel?' figurinos geralt cenario jardim emocao paleta estudio laboratorio observatorio alas clube lazer':'');
 let out='const G='+pack(src.split(' ').map(x=>'geralt/'+x+'.js'),pixel);
 if(pixel)out+='const B='+pack(['base2d/shared/hash.ts',...'api core/color core/pixbuf core/sprite furniture/kit furniture/common furniture/office furniture/wall'.split(' ').map(x=>'base2d/client/src/art/'+x+'.ts')],pixel);
 return out
}
