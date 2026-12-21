// Revezamento de trabalho sem servidor. Os intervalos são apenas da demonstração.
const code=require('../montar.cjs')(false,false);
new Function('require',code+`
const assert=require('node:assert/strict');
randomSeed=9672;buildCity();resetDemo(0);observer={x:18,z:-82,w:16,e:.63,ratio:1.78};animate(0);
localLand('Oficina',false);localLand('Estação',true);localLand('Mapa',true,true);
const hired=locals.filter(r=>r.job),events=hired.map(()=>new Set());
assert.equal(hired.length,5);
let inside=new Set(),bad=[];
for(let step=0;step<=1800;step++){
 let t=step*.21;animate(t);
 for(let [i,r] of hired.entries()){
  const a=events[i];
  if(r.action==='Trabalhando')a.add(t<109?'chegou':t>294?'voltou':'posto');
  if(!busy(r)&&sessions.some(q=>q.pair.includes(r)))a.add('passeou');
  if(r.last.hidden){
   let b=busAt(t,r.last.bus);assert(hypot(b.x-r.last.x,b.z-r.last.z)<.01);
   inside.add(r.nick)
  }
  if(r.before&&hypot(r.last.x-r.before.x,r.last.z-r.before.z)>3.45)bad.push([r.name,t,r.before.action,r.action]);
  r.before=r.last
 }
}
console.log('Turnos',events.map(a=>[...a]),'circular',inside.size,'saltos',bad.slice(0,6),'rotas',navTests.fail.slice(0,3));
assert(events.every(a=>a.has('chegou')&&a.has('passeou')&&a.has('voltou')));
assert.equal(navTests.fail.length,0);assert.equal(bad.length,0)
`)(require)
