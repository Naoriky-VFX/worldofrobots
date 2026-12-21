
import {registerHooks} from 'node:module';import {existsSync} from 'node:fs';
registerHooks({resolve(s,c,next){
 if(s.endsWith('.css'))return {url:'data:text/javascript,export default {}',shortCircuit:true};
 if(s==='vitest')return {url:new URL('./expect.mjs',import.meta.url).href,shortCircuit:true};
 if(s.startsWith('.')&&c.parentURL?.startsWith('file:')&&!s.endsWith('.ts'))for(const f of [s+'.ts',s+'/index.ts']){const url=new URL(f,c.parentURL);if(existsSync(url))return {url:url.href,shortCircuit:true}}
 return next(s,c);
}});

