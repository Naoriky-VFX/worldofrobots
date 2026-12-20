import {rolldown} from '../node_modules/.pnpm/rolldown@1.2.16/node_modules/rolldown/dist/index.mjs';
import {writeBuildInfo} from './scripts/build-info.mjs';
for(const [input,file] of [['server/index.ts','dist/server/index.js'],['bspa-test.ts','test.local.mjs']]){
 const b=await rolldown({input,platform:'node',external:id=>!id.startsWith('.')&&!id.includes('/')&&!id.endsWith('.ts')});
 await b.write({file,format:'es',inlineDynamicImports:true});
}
writeBuildInfo('dist/build.json');
