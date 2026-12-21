
import assert from 'node:assert/strict';import {isDeepStrictEqual as eq} from 'node:util';
let pass=0,bad=0,n=0,suites=[];
export const describe=(name,cb)=>{suites.push(name);cb();suites.pop()};
export const it=(name,cb)=>{try{if(cb() instanceof Promise)throw Error('Teste async não suportado');pass++}catch(e){console.error(suites.join('/'),name,'\n',e.stack.slice(0,710));bad++}};
export function expect(actual,msg=''){function check(yes){const t=(cond,what,e)=>{n++;if(!!cond!==yes)throw Error(msg+' '+JSON.stringify(actual)?.slice(0,70)+' '+(yes?'':'not ')+what+' '+JSON.stringify(e)?.slice(0,70))};return{toBe:e=>t(Object.is(actual,e),'toBe',e),toEqual:e=>t(eq(actual,e),'toEqual',e),toMatchObject:e=>{n++;assert.partialDeepStrictEqual(actual,e)},toBeDefined:()=>t(actual!==undefined,'toBeDefined'),toBeUndefined:()=>t(actual===undefined,'toBeUndefined'),toBeNull:()=>t(actual===null,'toBeNull'),toBeGreaterThan:e=>t(actual>e,'>',e),toBeGreaterThanOrEqual:e=>t(actual>=e,'>=',e),toBeLessThan:e=>t(actual<e,'<',e),toBeLessThanOrEqual:e=>t(actual<=e,'<=',e),toMatch:e=>t(typeof e==='string'?actual.includes(e):e.test(actual),'match',e),toContain:e=>t(actual.includes(e),'includes',e)}}return{...check(true),not:check(false)}}
process.on('exit',()=>{console.log({pass,bad,assertions:n});if(bad)process.exitCode=1})

it.each=rows=>(n,cb)=>rows.forEach((r,i)=>it(n+' '+i,()=>Array.isArray(r)?cb(...r):cb(r)))
