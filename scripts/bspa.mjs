import {parseArgs,send} from './agent-event.mjs';
const [team,session,event,...rest]=process.argv.slice(2);
const labels={lider:'BSPA Claude (líder)',t2:'BSPA Codex',t3:'BSPA Antigravity',t4:'BSPA OpenCode',aux:'BSPA Ajudante'};
if(!Object.hasOwn(labels,team)||!session||!event||rest.some(x=>['--tool','--label','--session'].includes(x))){
 console.error('node scripts/bspa.mjs lider|t2|t3|t4|aux ID start|prompt|activity|waiting|idle|end [opções]');process.exit(2);
}
try{
 const args=parseArgs([event,'--tool','bspa-'+team,'--label',labels[team],'--session',session,...rest]);
 process.exitCode=await send(args.body,args.port);
}catch(e){console.error(e.message);process.exitCode=2}
