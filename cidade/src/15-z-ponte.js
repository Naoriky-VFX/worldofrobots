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
});
