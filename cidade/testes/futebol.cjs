// Executar na raiz do pacote. Os testes verificam o estado gerado pelos três HTMLs.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const variants=['2D','2D-Cartoon-HD','3D'];
const validate=`
randomSeed=1861;buildCity();resetDemo(0,'foot');
observer={x:Campo.x,z:Campo.z,w:17.9,e:.802,ratio:16/9};
const results={eventos:[],n:0,torcida:0,jogadas:0,gols:0,trocas:0,defesas:0,finais:0,quadro:0};
let eventId=0,current=null,oldScore=[0,0],restart=null,act=0,lastFrame=new Map,first=[],substituted=new Set;
for(let step=0;step<=ticks;step++){
 const t=step/10;animate(t);
 let fc=futebol,info=matchInfo.foot,ball=fc.ball;
 assert.equal(poses.length,143);assert.equal(new Set(poses.map(r=>r[0])).size,143);
 assert.equal(new Set([...specials,...incoming].map(v=>v.r)).size,specials.length+incoming.length);
 assert([ball.x,ball.z,ball.h,ball.spin].every(Number.isFinite));
 let staff=specials.filter(v=>v.kind==='foot'&&v.seat<22),crowd=specials.filter(v=>v.kind==='foot'&&v.seat>=22);
 assert.equal(staff.length,22);assert.equal(crowd.length,16);
 let inside=[0,0];
 for(let [r,p] of poses){
  const last=lastFrame.get(r);
  if(last&&(last.football==='player'||p.football==='player'))assert(distFC(p,last)<.63,'salto em '+t+' de '+r.name+' '+distFC(p,last));
  if(!p.hidden&&abs(p.x-Campo.x)<Campo.linha&&abs(p.z-Campo.z)<Campo.lado){
   assert.equal(p.football,'player','Invasão aos '+t+' s por '+r.name);
   assert.equal(p.size,.425);inside[p.team]++
  }
 }
 lastFrame=new Map(poses);
 assert(inside[0]<=11&&inside[1]<=11&&inside[0]+inside[1]>=21);
 if(fc.mode==='live'||fc.mode==='kickoff')assert.deepEqual(inside,[11,11]);
 if(fc.mode==='kickoff'){
  assert.equal(ball.x,0);assert.equal(ball.z,0);
  for(const q of fc.ps){
   assert(q.x*fc.dir(q.team)<0);
   if(q.team!==fc.kickTeam)assert(hypot(q.x,q.z)>1.89)
  }
 }
 for(let v of [...staff,...crowd]){
  const p=v.r.last;
  const side=v.seat<22?+(v.seat>=11):+((v.seat-22)%8>=4);
  assert.equal(side,p.team);assert.equal(p.football,v.seat<22?'player':'fan');
  if(fc.reacts()){
   const happy=p.team===fc.won;
   assert.equal(p.mood,happy?'feliz':'triste');
   if(!happy){assert.equal(p.pose,'sulk');assert(!p.arms&&!p.fx);assert(!p.speech?.includes('Gooool'))}
   if(happy&&fc.age>.74&&fc.age<2.81)assert.equal(p.pose,'cheer');
   results.torcida+=+(p.football==='fan')
  }else {assert.notEqual(p.pose,'cheer');assert.notEqual(p.mood,'feliz')}
 }
 for(const e of fc.events){
  if(e.n<=eventId)continue;eventId=e.n;
  if(e.type==='início'){oldScore=[0,0];substituted.clear();restart=null}
  if(e.type==='gol'){
   assert(abs(e.x)-Campo.raio>Campo.linha+.0465);
   assert(abs(e.z)+Campo.raio<Campo.poste&&e.h+Campo.raio<Campo.barra);
   oldScore[e.team]++;assert.deepEqual(e.score,oldScore);restart=1-e.team;results.gols++;
   if(e.game===1)first.push([e.type,e.t,e.team])
  }
  if(e.type==='passe'||e.type==='cruzamento'||e.type==='lançamento'){
   assert(e.to!==e.player&&e.to>=0&&ladoFC(e.player)===ladoFC(e.to));
   assert(e.dist<.46);results.jogadas++
  }
  if(e.type==='chute')assert(e.dist<.46);
  if(e.type==='defesa'){assert.equal(e.player%11,0);results.defesas++}
  if(e.type==='intervalo')restart=1-fc.opening;
  if(e.type==='saída'&&restart!=null){assert.equal(e.team,restart);restart=null}
  if(e.type==='pedido'){assert(!current);assert(!substituted.has(e.on));current={...e};assert(!['live','kickoff'].includes(fc.mode))}
  if(e.type==='saiu'){assert.equal(current.player,e.player);assert(e.z>Campo.lado);current.left=e.t}
  if(e.type==='sinal'){assert(e.t>current.left);current.sign=e.t}
  if(e.type==='entrou'){
   assert(e.t>current.sign&&abs(e.x)<.1&&e.z<Campo.lado);
   assert.equal(current.on,e.who);assert(!staff.some(s=>s.r.key===current.off));assert(staff.some(s=>s.r.key===e.who));
   substituted.add(current.off);current=null;results.trocas++;
   if(e.game===1)first.push([e.type,e.t,e.team])
  }
  if(e.type==='fim'){
   const won=oldScore[0]===oldScore[1]?null:+(oldScore[1]>oldScore[0]);
   assert.equal(e.winner,won);results.finais++;
   if(e.game===1)first.push([e.type,e.t,e.score])
  }
  results.eventos.push([e.type,e.t,e.from,e.player,e.team,e.to,e.who,e.score]);
 }
 assert.deepEqual(oldScore,info.placar);
 if(current)assert.notEqual(fc.mode,'live');
 if(fc.mode==='live')assert((fc.holder>=0)===!fc.flight);
 results.quadro++
}
assert(!navTests.fail.length,'caminhos bloqueados');
assert(results.finais>0&&results.trocas>=2&&results.gols>0&&results.defesas>0&&results.jogadas>10);
results.n=results.eventos.length;return {results,first}
`;
let ref;
for(let theme of variants){
 const script=fs.readFileSync('Cidade-Viva-'+theme+'.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
 const src=script.slice(script.indexOf("'use strict';"),script.indexOf('// Interface e câmera.'));
 const out=new Function('assert','ticks',src+validate)(assert,Number(process.argv[2]||1550));
 if(ref)assert.deepEqual(out,ref);else console.log('Primeira partida',out.first);
 ref=out;const {eventos,...counts}=out.results;console.log('OK',theme,counts);
}
console.log('OK. Mesmos eventos e identidades nos três temas.')
