// Com uma semente comum, o tema não deve interferir na simulação.
const build=require('../montar.cjs'),cartoon=require('../montar-cartoon.cjs'),assert=require('node:assert/strict');
const run=src=>new Function(src+`
randomSeed=28349;buildCity();resetDemo(0);
return sec=>{
 animate(sec);
 return [poses.map(([r,p])=>[r.key,r.suit,r.action,p.x,p.z,p.y,p.a,p.pose,p.hidden,r.speech]),matchInfo,stations.map(s=>s.stop),sessions.map(q=>[q.kind,q.time])]
}
`)();
const a=run(build(true,false)),b=run(cartoon());
for(let i=0;i<=520;i++)assert.deepEqual(a(i/4),b(i/4));
console.log('OK, 521 instantes com o mesmo elenco, movimentos, falas, partidas e atividades.');
