// (Mundo dos Robôs · Claudinho) Ponte da cidade com o aplicativo. Só liga com ?embed=1, quando a página roda dentro do
// Mundo dos Robôs (client/src/world/cidade-viva.ts). Aberta sozinha, a cidade continua igual à do GPT.
//
// Dentro do aplicativo, quem mostra os dados é o aplicativo: cartão do agente, terminal, atividade e contas. A cidade
// fica só com o mapa, os passeios e as cenas. Por isso aqui:
//   - o clique num robô que é agente de verdade avisa o aplicativo (aoSelecionar) e não abre o cartão da cidade;
//     o morador sem emprego continua com a fichinha da cidade;
//   - o aplicativo pode seguir um agente pelo id, soltar, dar zoom, voltar à visão geral e ligar os nomes;
//   - o cabeçalho da cidade some (o aplicativo tem a barra dele) e os controles respeitam as margens dos painéis.
// Fica num arquivo próprio para a textura nova do GPT só trocar os arquivos dele.
const ponteEmbutida=typeof location!=='undefined'&&new URLSearchParams(location.search).has('embed');
const ponteAgentes=new Set;let ponteAviso=null,ponteUltimo=null;
function ponteAgenteDe(r){for(const k of [r?.job,r?.key])if(typeof k==='string'&&ponteAgentes.has(k))return k;return null}
function ponteAvisar(id){if(id===ponteUltimo)return;ponteUltimo=id;if(ponteAviso)try{ponteAviso(id)}catch{}}
if(ponteEmbutida){
 document.documentElement.classList.add('embutida');
 const estilo=document.createElement('style');
 estilo.textContent='html.embutida body{grid-template-rows:minmax(0,1fr) var(--f)}html.embutida header,html.embutida #creator,html.embutida #full,html.embutida #status{display:none}'+
  'html.embutida #zoom{top:calc(50% + var(--topo,0px) / 2);right:calc(12px + var(--direita,0px))}html.embutida #card{left:calc(17px + var(--esquerda,0px))}'+
  'html.embutida #people,html.embutida #instructions,html.embutida #scenes{margin-top:var(--topo,0px)}html.embutida footer{padding-left:calc(12px + var(--esquerda,0px));padding-right:calc(12px + var(--direita,0px))}';
 document.head.append(estilo);
 const lerEstado=liveSnapshot;
 liveSnapshot=function(s){
  const ok=lerEstado(s);
  if(ok){ponteAgentes.clear();for(const a of s.agents)if(a&&typeof a.id==='string')ponteAgentes.add(a.id)}
  return ok
 };
 const seguirRobo=followBot;
 followBot=function(k){
  const ok=seguirRobo(k),id=ok?ponteAgenteDe(characters[k]):null;
  if(id)el('card').hidden=true;
  ponteAvisar(id);return ok
 };
 const soltarRobo=unfollow;
 unfollow=function(){soltarRobo();ponteAvisar(null)};
}
// Configurações do aplicativo que a cidade entende (só dentro do aplicativo; a cidade sozinha fica igual):
//   - chegada de carro: o agente novo desce de um carro que para na rua do anel mais perto do prédio dele;
//   - ritmo dos passeios (Movimento dos robôs): velocidade de quem anda e a pausa entre um passeio e outro;
//   - ambiente(): o que está acontecendo à vista, para o aplicativo tocar os sons das rodas e da rua.
const ponteAnel=[[-60.64,14.66],[60.64,14.66],[60.64,-41.31],[94.66,-41.31],[94.66,-88.62],[-94.66,-88.62],[-94.66,-41.31],[-60.64,-41.31]].map(([x,z],i,c)=>{const [X,Z]=c[(i+1)%c.length];return {x,z,u:X-x,v:Z-z,l:hypot(X-x,Z-z)}});
const ponteVolta=ponteAnel.reduce((n,e)=>n+e.l,0),PONTE_CHEGA=3.2,PONTE_PARADO=3.4,PONTE_SAI=3.2;
const ponteRitmos={calm:[.82,1],normal:[1,0],lively:[1.2,-1]};
let ponteComCarro=true,ponteCarros=[],ponteNovos=[],pontePortas=0,ponteVelocidade=1,pontePausa=0;
// Ponto do anel (o mesmo trajeto e sentido dos carros de traffic) a `d` unidades do começo.
function ponteNoAnel(d){d=ciclo(d,ponteVolta);for(const e of ponteAnel){if(d>e.l){d-=e.l;continue}return {x:e.x+e.u*d/e.l,z:e.z+e.v*d/e.l,a:atan2(-e.u,-e.v)}}const e=ponteAnel[0];return {x:e.x,z:e.z,a:atan2(-e.u,-e.v)}}
function ponteParada(p){let melhor=null,soma=0;for(const e of ponteAnel){const s=sat(((p.x-e.x)*e.u+(p.z-e.z)*e.v)/(e.l*e.l)),x=e.x+e.u*s,z=e.z+e.v*s,d=hypot(p.x-x,p.z-z);if(!melhor||d<melhor.d)melhor={d,at:soma+s*e.l,x,z};soma+=e.l}return melhor}
// Depois do estado aplicado (prédios novos já na planta): carro para no anel e o agente desce dele até a mesa.
function ponteDescer(subs){
 const agora=worldTime;
 for(const r of ponteNovos.splice(0)){
  // Como no escritório, só o agente principal chega de carro; o subagente sai a pé.
  if(!ponteComCarro||!r.desk||subs.has(r.job)||!characters.includes(r))continue;
  const s=ponteParada(r.desk);if(!s)continue;
  let dx=r.desk.x-s.x,dz=r.desk.z-s.z;const n=hypot(dx,dz)||1;dx/=n;dz/=n;
  ponteCarros.push({at:s.at,t:agora,cor:[CORAL,ICE,TEAL,LEMON,BLUE,'a971da'][ponteCarros.length%6]});
  const calcada=motion(s.x+dx*1.25,.23,s.z+dz*1.25,atan2(dx,dz),'stand',{hidden:true});
  const rota=makePath('rua',calcada,'desk',r.desk,0,r);
  if(!rota.blocked)r.returning={at:agora+PONTE_CHEGA+.45,route:rota,carro:true}      // carro: o teleporte (10-z-teleporte.js) deixa ir a pé
 }
}
function pontePausar(par,t){
 if(!pontePausa)return;
 for(const r of par)if(r&&r.freeAt>=t)r.freeAt=pontePausa>0?r.freeAt+12+Math.random()*18:max(t+.3,r.freeAt-4)
}
if(ponteEmbutida){
 const contratar=hire;
 hire=function(...a){const r=contratar(...a);if(!demo)ponteNovos.push(r);return r};
 const lerEstadoPonte=liveSnapshot;
 liveSnapshot=function(s){const ok=lerEstadoPonte(s);if(ok)ponteDescer(new Set(s.agents.filter(a=>a?.kind==='sub').map(a=>a.id)));else ponteNovos.length=0;return ok};
 const trafego=traffic;
 traffic=function(t){
  trafego(t);
  ponteCarros=ponteCarros.filter(c=>t>=c.t-1&&t<c.t+PONTE_CHEGA+PONTE_PARADO+PONTE_SAI);
  for(const c of ponteCarros){
   const u=t-c.t;let d=c.at;
   if(u<PONTE_CHEGA){const k=1-sat(u/PONTE_CHEGA);d+=14*k*k}
   else if(u<PONTE_CHEGA+PONTE_PARADO){if(!c.porta){c.porta=true;pontePortas++}}
   else{const k=(u-PONTE_CHEGA-PONTE_PARADO)/PONTE_SAI;d-=14*k*k}
   const p=ponteNoAnel(d);vehicleBody(p.x,p.z,p.a,0,c.cor)
  }
 };
 const caminho=makePath;
 makePath=function(...a){const r=caminho(...a);if(ponteVelocidade!==1&&r)r.speed*=ponteVelocidade;return r};
 const soltarPar=release;
 release=function(q,t){const par=q?.pair?[...q.pair]:[];const v=soltarPar(q,t);pontePausar(par,t);return v};
 const voltarPar=goHome;
 goHome=function(q,t){const par=q?.pair?[...q.pair]:[];const v=voltarPar(q,t);pontePausar(par,t);return v};
}
// Layout das salas (Configurações do aplicativo). Só muda o estado que a cidade lê, antes de liveSnapshot: as salas de
// projeto viram outras salas e a cidade faz o resto como sempre (prédio novo aparece, o livre some, o robô anda até a
// mesa nova). Bots, famílias e o Geralt ficam como estão.
//   'full'       um prédio por projeto (o da cidade, sem mudança);
//   'compact'    os agentes enchem os prédios em ordem, até 6 mesas cada; o letreiro junta os projetos ("A + B");
//   'individual' cada agente principal no próprio prédio, com os subagentes dele; letreiro "Projeto · Agente".
let ponteLayout='full',ponteBruto=null;
function ponteArrumar(s){
 if(ponteLayout==='full'||!s||!Array.isArray(s.rooms)||!Array.isArray(s.agents))return s;
 const fam=new Set((Array.isArray(s.familias)?s.familias:[]).filter(f=>f&&f.tipo==='bot').map(f=>f.roomId));
 const porSala=new Map,ids=new Set;
 for(const a of s.agents){if(!a||typeof a.id!=='string'||ids.has(a.id))continue;ids.add(a.id);const l=porSala.get(a.roomId)||[];l.push(a);porSala.set(a.roomId,l)}
 const salas=new Map(s.rooms.filter(r=>r&&typeof r.id==='string').map(r=>[r.id,r]));
 for(const id of porSala.keys())if(!salas.has(id))salas.set(id,{id,name:'Equipe'});
 // O mesmo teste de bot de liveSnapshot (10-world.js).
 const projeto=id=>!fam.has(id)&&!String(id).startsWith('bot:')&&!(porSala.get(id)||[]).some(a=>a.familia&&a.familia!=='bspa');
 const rooms=[],novo=new Map;
 let cheio=null,n=0;
 for(const [id,rm] of salas){
  // Projeto sem agente não ocupa prédio nesses dois modos (no Completo a sala vazia reserva o dela).
  if(!projeto(id)){rooms.push(rm);continue}
  const time=[...(porSala.get(id)||[])].sort((a,b)=>a.id.localeCompare(b.id)),nome=plain(rm.name,'Projeto');
  if(ponteLayout==='compact'){
   for(const a of time){
    if(!cheio||cheio.n>=6){cheio={id:'layout:compacto:'+n++,n:0,nomes:[]};rooms.push(cheio)}
    if(!cheio.nomes.includes(nome))cheio.nomes.push(nome);
    cheio.n++;novo.set(a.id,cheio.id)
   }
  }else{
   // O subagente vai para o prédio do principal dele (subindo pelos parentId do mesmo projeto).
   const doTime=new Map(time.map(a=>[a.id,a]));
   const raiz=a=>{const visto=new Set;while(a.kind==='sub'&&doTime.has(a.parentId)&&!visto.has(a.id)){visto.add(a.id);a=doTime.get(a.parentId)}return a};
   for(const a of time){
    const r=raiz(a),sid='layout:individual:'+r.id;
    if(!rooms.some(q=>q.id===sid))rooms.push({id:sid,name:nome+' · '+plain(r.name,'Agente')});
    novo.set(a.id,sid)
   }
  }
 }
 // O letreiro aceita 56 letras (plain): nomes inteiros até caber, o resto vira "+N".
 const juntar=nomes=>{let t=nomes[0];for(let i=1;i<nomes.length;i++){const resto=nomes.length-i-1,u=t+' + '+nomes[i];if(u.length+(resto?(' +'+resto).length:0)>56)return t+' +'+(nomes.length-i);t=u}return t};
 return {...s,rooms:rooms.map(r=>r.nomes?{id:r.id,name:juntar(r.nomes)}:r),agents:s.agents.map(a=>a&&novo.has(a.id)?{...a,roomId:novo.get(a.id)}:a)}
}
{
 const lerEstadoLayout=liveSnapshot;
 liveSnapshot=function(s){const ok=lerEstadoLayout(ponteArrumar(s));if(ok)ponteBruto=s;return ok};
}
window.CidadePonte=Object.freeze({
 embutida:ponteEmbutida,
 /** O aplicativo recebe o id do agente seguido (ou null ao soltar). */
 aoSelecionar(cb){ponteAviso=typeof cb==='function'?cb:null},
 /** Segue o robô do agente `id`; false se ele ainda não está na cidade. */
 seguirAgente(id){
  const k=characters.findIndex(r=>ponteAgenteDe(r)===id);
  if(k<0)return false;ponteUltimo=id;return followBot(k)
 },
 soltar(){if(follow>=0)unfollow()},
 zoom(f){if(f>0)zoom(1/f)},
 visaoGeral(){jump(0)},
 nomes(v){names=!!v;press('names',names);needsPaint=true},
 /** Margens cobertas pelos painéis do aplicativo, em px. */
 margens(m){
  const s=document.documentElement.style;
  for(const [k,v] of [['topo',m?.top],['direita',m?.right],['baixo',m?.bottom],['esquerda',m?.left]])s.setProperty('--'+k,(Number(v)>0?Math.round(v):0)+'px')
 },
 /** O robô do agente está na cidade (para o aplicativo saber se dá para focar). */
 temAgente:id=>characters.some(r=>ponteAgenteDe(r)===id),
 /** Chegada de carro: o agente novo desce de um carro na rua mais perto do prédio dele. */
 chegadaDeCarro(v){ponteComCarro=!!v;if(!ponteComCarro)ponteNovos.length=0},
 /** Movimento dos robôs: 'calm' (devagar, pausas longas entre passeios), 'normal' (o da cidade) ou 'lively'. */
 ritmo(nivel){const r=ponteRitmos[nivel];if(!r)return false;[ponteVelocidade,pontePausa]=r;return true},
 /** Layout das salas: 'full' | 'compact' | 'individual'. Rearruma na hora com o último estado (sem recarregar). Sem argumento, diz o atual. */
 layout(modo){
  if(modo===undefined)return ponteLayout;
  if(!['full','compact','individual'].includes(modo))return false;
  if(modo!==ponteLayout){ponteLayout=modo;if(ponteBruto&&!demo)snapshot(ponteBruto)}
  return true
 },
 /** À vista agora: pingue-pongue, fliperamas e quantos carros de chegada já pararam (para os sons do aplicativo). */
 ambiente(){
  const ver=k=>{const v=venues[k];return !!v&&sessions.some(q=>q.kind===k&&q.time>=0)&&showActor({x:v[1],z:v[2]})};
  return {pingue:ver('ping'),fliperama:['arcade','game','g_arcade','g_console'].filter(ver).length,portas:pontePortas}
 },
 /** Tema de época (cidade/src/15-z-epoca.js): 'nenhum' | 'natal' | 'halloween'. Sem argumento, diz o atual. */
 epoca(nome){return nome===undefined?epocaAtual:epocaTrocar(nome)},
 /** Idioma (cidade/src/00-idioma.js): 'pt-BR' | 'en' | 'es' | 'fr'. Sem argumento, diz o atual. Trocar recarrega a página com ?lang=. */
 idioma(codigo){return codigo===undefined?idiomaAtual:idiomaTrocar(codigo)},
});
