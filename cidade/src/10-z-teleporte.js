// (Mundo dos Robôs · Claudinho, 22/12/2026) Teleporte para o trabalho, a pedido do dono.
// A cidade é grande: o robô que estava no parque, num brinquedo ou num ônibus levava até mais de um minuto andando
// até a mesa, e com a página aberta por horas alguns ficavam presos no caminho. O dono quer ver o trabalho na hora:
// chegou trabalho e o robô está fora da mesa -> ele para, fala no balão que foi chamado e se teleporta para a mesa.
// Fases (só com dados de verdade, fora do modo demonstração):
//   'chama'  (TELE_CHAMA s) parado, balão "Me chamaram pra trabalhar!", anel holográfico escaneando o corpo;
//   'sai'    (TELE_SAI s)   vira dados: encolhe no feixe da cor dele e os 0/1 sobem;
//   'chega'  (TELE_CHEGA s) raio cai na mesa, onda no chão, os 0/1 descem e ele se monta já sentado.
// A chegada de carro do agente novo (15-z-ponte.js) continua a pé até a mesa. O passeio continua a pé.
// O desenho dos efeitos fica em 15-z-teleporte.js (o mesmo para os 3 temas); aqui só muda a posição, a fala e o
// tamanho (p.size, que os 3 temas já usam).
const TELE_CHAMA=1.1,TELE_SAI=.8,TELE_CHEGA=1,TELE_TOTAL=TELE_CHAMA+TELE_SAI+TELE_CHEGA;
const TELE_FALAS=['Me chamaram pra trabalhar!','Opa, me chamaram! Fui!','Trabalho novo! Partiu!','Tão me chamando, já vou!'];
let teleporteLigado=true;
function teleAtivo(){return teleporteLigado&&!demo}
function teleTamanho(p){return p.size||(typeof inOldMap==='function'&&inOldMap(p)?.803:.711)}
function teleComeca(r,p,t){
 r.tele={at:t,de:{...p,hidden:false,station:null},fala:TELE_FALAS[(r.id+floor(t))%TELE_FALAS.length]};
 r.returning=null;r.solo=null;r.rest=null
}
function teleporte(r,p,t){
 if(!teleAtivo()||r.host||!r.desk||!busy(r)){r.tele=null;return p}
 if(!r.tele){
  if(r.returning?.carro||hypot(p.x-r.desk.x,p.z-r.desk.z)<1.4)return p;
  teleComeca(r,p,t)
 }
 const v=r.tele,u=t-v.at,de=v.de;
 if(u<TELE_CHAMA)
  return {...de,pose:'stand',arms:0,speech:v.fala,tele:{fase:'chama',k:sat(u/TELE_CHAMA)},action:'Chamado para o trabalho'};
 if(u<TELE_CHAMA+TELE_SAI){
  const k=sat((u-TELE_CHAMA)/TELE_SAI);
  return {...de,pose:'stand',arms:0,speech:'',size:max(.02,teleTamanho(de)*(1-k*k*k)),tele:{fase:'sai',k},action:'Teletransportando para o trabalho'}
 }
 r.returning=null;r.solo=null;r.rest=null;
 const mesa=workSeat(r,t);
 if(u<TELE_TOTAL){
  const k=sat((u-TELE_CHAMA-TELE_SAI)/TELE_CHEGA),monta=k<.35?0:k<.8?(k-.35)/.45*1.1:1.1-.1*(k-.8)/.2;
  return {...mesa,size:max(.02,teleTamanho(mesa)*monta),tele:{fase:'chega',k},action:'Chegando ao trabalho'}
 }
 r.tele=null;
 return mesa
}
