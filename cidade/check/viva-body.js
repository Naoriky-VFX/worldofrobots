const assert=require('node:assert/strict');
randomSeed=1861;buildCity();resetDemo(0);observer={x:22,z:0,w:11,e:.62,ratio:1.76};
assert.equal(characters.length,143);
let p0=sessions.find(q=>q.kind==='g_karaoke').pair[0];
let stats={board:0,exit:0,game:new Set,fast:0,goals:new Set(),visits:new Set()};
let bad=[],aboard=new Map();
let boardAt=0,alightAt=0;
assert.equal(locals.length,120);
assert.equal(stations.length,7);
assert.equal(busAt(6,0).door,0,'Ponto sem pedido');
assert.equal(tenisMesa(8.3).scored,true);
assert.equal(tenisMesa(19.8).winner,1);
assert.equal(tenisMesa(5).scored,false);
for(let i=0;i<80;i++){let h=deal(i);assert.equal(new Set(h.deck).size,52);assert(h.winners.length>=1&&h.winners.length<=4)}

let initial=specials.map(s=>s.r.uid);
for(let frame=0;frame<=1700;frame++){
 let t=frame*.12;animate(t);
 if(frame===0){
    let path=requests.get(p0);assert(path);assert.equal(path.a.stop,'Parque');assert.equal(path.b.stop,'Estúdio');assert.equal(busAt(path.depart+1,0).door,1);
    assert.equal(passenger(path,path.depart-.19).pose,'raise_hand');assert.equal(passenger(path,path.reach+1.7).pose,'walk');
  }
  assert.equal(poses.length,143);assert.equal(new Set(characters.map(r=>r.key)).size,143);
 assert.equal(specials.filter(x=>x.kind==='foot').length,38);
 assert.equal(specials.filter(x=>x.kind==='tennis').length,24);
 assert.equal(specials.filter(x=>x.kind==='g_poker').length,4);
 let held=sessions.flatMap(q=>q.pair).concat(specials.map(x=>x.r),incoming.map(x=>x.r));
 assert.equal(new Set(held).size,held.length);
 for(let [r,p] of poses){
  assert([p.x,p.y,p.z,p.a].every(Number.isFinite),r.name);
  if(p.hidden){assert.equal(r.action.startsWith('No circular'),true);
   let b=busAt(t,p.bus);assert(hypot(b.x-p.x,b.z-p.z)<.002);
   if(!r.prev?.hidden){
    const v=requests.get(r);assert(v);assert.equal(b.at,v.a.i);assert(b.door>.79);
    assert(!aboard.has(r));aboard.set(r,v);stats.board++;if(r===p0&&boardAt===0)boardAt=t
   }
  }else if(r.prev?.hidden){
   const v=aboard.get(r);assert(v);const b=busAt(t,v.bus);assert.equal(b.at,v.b.i);assert(b.door>.79);
   aboard.delete(r);stats.exit++;if(r===p0&&!alightAt)alightAt=t
  }
  if(r.prev){
   const d=hypot(p.x-r.prev.x,p.z-r.prev.z);
   if(d>2.7){stats.fast++;if(bad.length<8)bad.push([r.name,t,d,r.prev.action,r.action])}
  }
  r.prev=p
 }
 for(let q of sessions)if(q.time>0)stats.game.add(q.kind);
 for(let k of Object.keys(sports))if(matchInfo[k].scored)stats.goals.add(k);
 if(frame%20===0)stats.visits.add(p0.action);
 if(frame%100===0)for(let g of live.items.values())assert(g.ar.subarray(0,g.n*STRIDE).every(Number.isFinite));
}
console.log({embarcados:stats.board,desembarques:stats.exit,atividades:stats.game.size,placar:[...stats.goals],partidaMutavel:specials.filter((s,i)=>s.r.uid!==initial[i]).length,saltos:stats.fast,bloqueios:navTests.fail.length,passageiro:[...stats.visits].slice(0,13)});console.log(bad,navTests.fail.slice(0,2));
assert.equal(stats.board-stats.exit,aboard.size);
assert(stats.visits.has('Karaokê'));
assert(boardAt>6&&alightAt>38);
assert(locals.some(r=>r.purchases>0));console.log('Saídas e entradas conferidas com porta aberta, ainda em trânsito:',aboard.size);
assert.equal(stats.fast,0);assert(stats.board>5&&stats.exit>3&&stats.goals.size===2);
for(let id=0;id<5;id++){
 let inAir=false,returned=false;
 for(let u=0;u<145;u+=.1){let f=flight(id,flyEpoch+id*46+u);if(f.y>20)inAir=true;if(inAir&&f.y===0&&f.step==='No hangar')returned=true}
 assert(returned)
}
for(let k of acts){
 resetDemo(0,k);
 for(let t of [0,.8,3.6,8.5,12.4]){
  animate(t);assert.equal(poses.length,143);for(let [r,p] of poses)assert([p.x,p.y,p.z,p.a].every(Number.isFinite))
 }
}
assert.equal(tacada(3.7).winner,-1);assert.equal(tacada(7.757).drop,1);
assert.equal(tacada(19.31).winner,1);assert(partidaSinuca(7.677).pocket);
// Nova tarefa durante a viagem. A identidade permanece vinculada ao ônibus até a parada.
resetDemo(0);animate(0);let worker=sessions.find(q=>q.kind==='g_karaoke').pair[0];
let contract=requests.get(worker);worker.desk=campusSeat(true,G.postos[1]);
for(let i=1;i<=1000;i++){
 let t=i/10;
 if(i===107)worker.status='working';
 animate(t);
 if(t>7.3&&t<contract.reach+.51)assert(worker.last.hidden,'Desaparecimento prematuro da viagem');
 if(t>contract.reach+2.4)assert(!worker.last.hidden)
}
assert.equal(worker.action,'Trabalhando');worker.desk=null;worker.status='idle';
resetDemo(0);animate(0);animate(12.4);
let pop=characters.length;
localLand('Time alfa',false);localLand('Teste de bot',true);localLand('Memória visual',true,true);
assert.equal(newJobs.length,5);assert.equal(locals.filter(r=>r.job).length,5);assert.equal(characters.length,pop);
for(let i=0;i<210;i++)animate(12.4+i*.48);
for(let r of locals.filter(r=>r.job))assert.equal(r.action,'Trabalhando');
console.log('OK 5 contratações locais, 65 atividades, 5 voos, golfe e sinuca');
let data={rooms:[{id:'bot:geralt',name:'Geralt'}],agents:idsGeralt.map(k=>({id:'bot:geralt:'+k,roomId:'bot:geralt',status:'working'}))};
assert(liveSnapshot(data));animate(120);
data.agents.push({id:'bot:geralt:estetica',roomId:'bot:geralt',funcao:'Estética',status:'working',name:'Estética'});
assert(liveSnapshot(data));let hired=characters.find(a=>a.job==='bot:geralt:estetica');
assert(hired&&hired.nick);for(let i=0;i<220;i++){if(i%20===0)assert(liveSnapshot(data));animate(120+i*.485)}
assert.equal(hired.action,'Trabalhando');assert.equal(hired,characters.find(r=>r.key==='bot:geralt:estetica'));
data.agents.pop();assert(liveSnapshot(data));animate(234);assert(!hired.job&&characters.includes(hired));
console.log('OK novo nódulo, reconexões, liberação do mesmo morador. Falhas de percurso',navTests.fail.length)

assert.equal(navTests.fail.length,0)
