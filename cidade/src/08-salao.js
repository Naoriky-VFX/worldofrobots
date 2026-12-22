// (Mundo dos Robôs · Claudinho) Salão que cresce com a equipe. Igual nos 3 mapas (o 2D e o 3D desenham em 08-city.js,
// o Cartoon em cartoon/05-sul.js; as mesas saem daqui para os três).
//   - até 6 agentes: um lote, como sempre;
//   - mais de 6: a sala ocupa os lotes vizinhos e vira um salão único (sem parede no meio, nome uma vez só):
//     12 = 2 lotes lado a lado, 24 = bloco de 2x2, 36 = 2x3... Quando a equipe diminui, o salão encolhe;
//   - os lotes andam em pares (fila de 2). As filas vizinhas sem rua no meio formam uma área: A (filas 0-1, perto da
//     praça), B (filas 2-7, na lateral) e C (cada fila do norte, que tem rua entre uma e outra). Salão que não cabe numa
//     área vai para a seguinte, sem virar "Nome · 2";
//   - o coordenador senta na mesa da frente, no meio; os ajudantes em volta.
// Só funções puras (testadas em cidade/salao.test.ts).
const SALAO_MESAS=6,SALAO_DX=14,SALAO_DZ=12,SALAO_W=11.927,SALAO_D=8.952;
/** Lotes de uma equipe de n agentes: 1 até 6; acima, filas inteiras de 2 lotes. */
function salaoLotes(n){const l=Math.ceil(Math.max(1,n)/SALAO_MESAS);return l<=1?1:2*Math.ceil(l/2)}
/** Área da fila: filas da mesma área ficam encostadas (sem rua no meio). */
function salaoArea(fila){return fila<2?'A':fila<8?'B':'C'+fila}
/**
 * Escolhe os lotes. pedidos: [{key,bot,lotes}] na ordem da planta; antes: Map key -> {bot,slots} da última vez.
 * Devolve Map key -> slots (índices de lotXY). Quem não mudou de tamanho fica onde estava; quem cresceu tenta crescer
 * no lugar; o resto pega o primeiro espaço livre (salões maiores primeiro, para acharem filas juntas).
 */
function salaoAlocar(pedidos,antes){
 const out=new Map,ocupado={false:new Set,true:new Set};
 const livre=(bot,s)=>!ocupado[bot].has(s),pegar=(p,slots)=>{for(const s of slots)ocupado[p.bot].add(s);out.set(p.key,slots)};
 // 1. mesmo tamanho e lugar livre: fica
 for(const p of pedidos){
  const a=antes&&antes.get(p.key);
  if(a&&a.bot===p.bot&&a.slots.length===p.lotes&&a.slots.every(s=>livre(p.bot,s)))pegar(p,a.slots.slice())
 }
 const resto=pedidos.filter(p=>!out.has(p.key)).map((p,i)=>({p,i})).sort((a,b)=>b.p.lotes-a.p.lotes||a.i-b.i).map(v=>v.p);
 for(const p of resto){
  const a=antes&&antes.get(p.key),perto=a&&a.bot===p.bot?a.slots[0]:-1;
  if(p.lotes===1){
   let s=perto>=0&&livre(p.bot,perto)?perto:0;
   if(s===0)while(!livre(p.bot,s))s++;
   pegar(p,[s]);continue
  }
  const filas=p.lotes/2,cabe=f0=>{
   for(let f=f0;f<f0+filas;f++){if(salaoArea(f)!==salaoArea(f0))return false;if(!livre(p.bot,2*f)||!livre(p.bot,2*f+1))return false}
   return true
  };
  const tentar=(f0)=>{const slots=[];for(let f=f0;f<f0+filas;f++)slots.push(2*f,2*f+1);return slots};
  let achou=-1;
  // perto de onde já estava (crescer no lugar)
  if(perto>=0){const f=Math.floor(perto/2);for(let f0=f;f0>f-filas&&f0>=0;f0--)if(cabe(f0)){achou=f0;break}}
  if(achou<0)for(let f0=0;f0<64;f0++)if(cabe(f0)){achou=f0;break}
  // Nenhuma área com filas juntas livres (só acontece com dezenas de salões): o norte, fila depois de fila.
  if(achou<0){let f0=8;for(;;f0++){let ok=true;for(let f=f0;f<f0+filas;f++)if(!livre(p.bot,2*f)||!livre(p.bot,2*f+1))ok=false;if(ok)break}achou=f0}
  pegar(p,tentar(achou))
 }
 return out
}
/** Retângulo do salão a partir das posições dos lotes ([x,z] de cada um). */
function salaoRetangulo(pos){
 const xs=pos.map(p=>p[0]),zs=pos.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
 const cols=Math.round((x1-x0)/SALAO_DX)+1,filas=Math.round((z1-z0)/SALAO_DZ)+1;
 return {x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0+SALAO_W,d:z1-z0+SALAO_D,cols,filas}
}
/**
 * Mesas do salão, já na ordem de quem senta: a primeira é a da frente, no meio (o coordenador), e as outras seguem pela
 * distância até ela (os ajudantes em volta). Cada lote tem 3 colunas e 2 fileiras de mesas; no salão as fileiras se
 * espalham por igual na fundura. A frente é a parede do fundo (norte), para onde as mesas olham.
 * Devolve [{x,z}] com o assento (a mesa fica 1.151 à frente).
 */
function salaoMesas(r){
 const ncol=3*r.cols,nfil=2*r.filas,fundo=r.z-r.d/2,passo=nfil>1?(r.d-5.321)/(nfil-1):0,out=[];
 for(let f=0;f<nfil;f++)for(let c=0;c<ncol;c++){
  const lote=Math.floor(c/3),x=r.x-(r.cols-1)*SALAO_DX/2+lote*SALAO_DX+(c%3-1)*3.512;
  out.push({x,z:fundo+1.928+1.151+f*passo,f,c})
 }
 const meio=(ncol-1)/2,frente=out.filter(m=>m.f===0).sort((a,b)=>Math.abs(a.c-meio)-Math.abs(b.c-meio)||a.c-b.c)[0];
 return out.sort((a,b)=>Math.hypot(a.x-frente.x,a.z-frente.z)-Math.hypot(b.x-frente.x,b.z-frente.z)||a.f-b.f||a.c-b.c)
}
/**
 * Ordem de quem senta: o coordenador primeiro (principal; sem principal na sala, o subagente que mais tem ajudantes
 * aqui), depois os ajudantes dele, e assim por diante.
 */
function salaoOrdem(time){
 const ids=new Set(time.map(a=>a.id)),filhos=new Map;
 for(const a of time)if(a.parentId&&ids.has(a.parentId)){const l=filhos.get(a.parentId)||[];l.push(a);filhos.set(a.parentId,l)}
 const total=a=>{let n=0;const v=[a];for(let i=0;i<v.length&&i<500;i++)for(const f of filhos.get(v[i].id)||[]){n++;v.push(f)}return n};
 const raizes=time.filter(a=>!a.parentId||!ids.has(a.parentId)).sort((a,b)=>(a.kind==='main'?0:1)-(b.kind==='main'?0:1)||total(b)-total(a)||a.id.localeCompare(b.id));
 const out=[],visto=new Set,ir=a=>{if(visto.has(a.id))return;visto.add(a.id);out.push(a);for(const f of (filhos.get(a.id)||[]).sort((x,y)=>x.id.localeCompare(y.id)))ir(f)};
 for(const a of raizes)ir(a);
 for(const a of time)if(!visto.has(a.id))out.push(a);
 return out
}
/**
 * Equipes que ganham lote. temLugar(a) = o robô já tem lugar marcado num prédio próprio (o Geralt no Império):
 * esse não conta, e a sala só com eles não ganha lote. Sala sem ninguém também não (lote vazio fica sem nome).
 */
function salaoEquipes(salas,porSala,ehBot,temLugar){
 const out=[];
 for(const [id,rm] of salas){
  const todos=porSala.get(id)||[],time=todos.filter(a=>!temLugar(a));
  const campus=todos.filter(temLugar);
  if(!time.length){if(campus.length)out.push({id,bot:true,time:[],campus,semLote:true});continue}
  out.push({id,bot:ehBot(id,rm),time:salaoOrdem(time),campus})
 }
 return out
}
