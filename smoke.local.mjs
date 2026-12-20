import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const dir=mkdtempSync(join(tmpdir(),'bspa-check-'));
const env={...process.env,USERPROFILE:dir,HOME:dir,HABBLAUD_HOST:'127.0.0.1',HABBLAUD_PORT:'49731',HABBLAUD_WORLD:'0',HABBLAUD_DATA_DIR:dir};
const child=spawn(process.execPath,['dist/server/index.js'],{env,stdio:'inherit',windowsHide:true});
try{
for(let i=0;i<60;i++){
 if(child.exitCode!==null)throw Error('server exit');
 await new Promise(r=>setTimeout(r,500));
 const res=await fetch('http://127.0.0.1:49731/').catch(()=>null);
 if(!res)continue;
 console.log('HTML',res.status);
 const cli=spawn(process.execPath,['scripts/bspa.mjs','t2','teste-local','start','--title','BSPA'],{env,stdio:'inherit',windowsHide:true});
 const code=await new Promise(r=>cli.once('exit',r));console.log('BSPA CLI',code);process.exitCode=code;break;
}
}finally{child.kill()}
