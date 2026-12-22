// Um sistema de coordenadas, uma população e dois desenhos. As salas históricas
// continuam em pixels locais também para os obstáculos e trajetos originais.
const UX=20,UZ=UX*sin(.802),origem=-87.96-942/UZ;
const eixo=(leste,u)=>(leste?51:-51)+(u-996)/UX, norte=v=>origem+v/UZ;
const centro=(leste,i)=>[eixo(leste,G.alas[i].x+280),norte(G.alas[i].y+168)];
const gPath=G.navegar({porId:new Map()},true),estacoes=new Map();
const oficinas=['Lounge','Banheiros','Recepção','Copa','Sala de projeto 1','Sala de projeto 2'];
const bspaRooms=[
 ['recepcao','Recepção',2,220,152,340,152,'talk'],['cafe','Copa',3,166,136,362,136,'drink'],
 ['espelho','Espelhos',1,380,132,460,132,'groom'],['sofa','TV e videogame',0,88,146,148,146,'game'],
 ['bolinha','Tênis de mesa',0,336,248,492,248,'play'],['conversa','Conversa no lounge',0,76,264,202,264,'talk'],
 ['jogo','Jokenpô nas Engenhocas',2,226,260,334,260,'rps'],['controles','Arcade das Engenhocas',0,360,132,464,132,'use'],
 ['equipe','Projeto em equipe',4,150,148,270,148,'type'],['revisao','Revisão em dupla',5,150,148,270,148,'type']
];
function registerSite(east,a){
 const k=(east?'g_':'b_')+a.id,i=a.andar||0,c=centro(east,i);
 estacoes.set(k,{east,a,i});venues[k]=[a.nome,c[0]+(a.x-280)/UX,c[1]+(a.y-168)/UZ,a.id==='jokenpo'||a.id==='jogo'?24:23];acts.push(k);
}
for(const a of [...G.atividades,G.arena(true)])registerSite(true,a);
for(const [id,nome,andar,x,y,x1,y1,pose] of bspaRooms)registerSite(false,{id,nome,andar,x:(x+x1)/2,y:(y+y1)/2,pose,lugares:[{x,y},{x:x1,y:y1}]});
registerSite(true,{id:'entrega',nome:'Da copa ao juiz',andar:0,x:194,y:156,lugares:[{x:164,y:156,dir:'right'},{x:224,y:156,dir:'left'}]});
const dirAngle={up:PI,down:0,left:-PI/2,right:PI/2};
function gardenXY(east,local){
 const q=G.projetar(local);return [eixo(east,q.x),.244,norte(q.y)]
}
function campusSeat(east,local,pose='type',a=PI){
 return motion(...gardenXY(east,local),a,pose,{east,local,sit:pose==='type',size:.803})
}
function inOldMap(p){
 const u=(p.x-(p.x>0?51:-51))*UX+996,v=(p.z-origem)*UZ;
 if(u<0||u>=1992||v<0||v>=912)return;
 const room=G.alas.slice(0,6).find(a=>u>=a.x&&u<a.x+560&&v>=a.y&&v<a.y+336);
 return {east:p.x>0,u,v,room}
}
function insideRoute(east,a,b){
 if(east){
  if(a.andar===b.andar&&a.x===b.x&&a.y===b.y)return [gardenXY(true,a)];
  const pts=gPath.entreLocais(a,b)||gPath.entreLocais(b,a)?.slice().reverse();if(pts)return pts.map(x=>gardenXY(true,x))
 }
 const xy=q=>gardenXY(east,q);
 if(a.andar===b.andar)return [xy(a),xy({...a,y:192}),xy({...b,y:192}),xy(b)];
 const {x,y,via}=G.travessia(a,b)[0];
 return [a,{...a,y:192},x,...via,y,{...b,y:192},b].map(xy)
}
function gatePath(p,k){
 const {east,local}=p,a=G.alas[local.andar],lado=local.x<280?-1:1,door=G.porta(a,lado);
 const out=insideRoute(east,local,door),u=a.x+(lado<0?-36:596),x=eixo(east,u)+(.44*k-.22);
 out.push([x,.24,norte(a.y+192)],[x,.224,norte(846)],[x,.22,-87.96+(k-.5)*1.46]);
 return out
}
const victoryGames=['sinuca','tenis','poker','cartas','console','arcade','golfe','sofa','bolinha','ritmo','pista','controles'];
function moodRound(p,win,k,sec,sad=false){
 score(p,win===k,sec);p.fx=sec;p.winner=win;p.sad=sad;
 if(sad&&win!==k){p.mood='triste';p.action='Consolado pelo amigo';p.tilt=.29}
 return p
}
function atSite(key,t,k,n){
 const {a,east,i}=estacoes.get(key),id=a.id,s=2*k-1,ms=t*1000;
 const seat=a.lugares[id==='poker'&&k?3:k],local={andar:i,x:seat.x,y:seat.y};
 const action=east&&i>=2&&i<=4?G.acaoNoSetor(id,k,ms,false,true):{};
 const dir=action.dir||seat.dir,p=campusSeat(east,local,action.pose||a.pose||'stand',dir?dirAngle[dir]:-s*.981);
 Object.assign(p,{station:id,seat:k,ms,action:a.nome,vel:action.vel||185,look:sin(t*1.52+k)*.19});
 p.y+=((id==='jokenpo'?.483:.143)-(action.dy||0)/14);p.sit=['type','sit','sleep'].includes(p.pose);
 if(p.pose==='cheer')p.arms=.85;
 if(p.pose==='drink'){p.item='juice';p.hit=abs(sin(1.3*t));p.a=-s*.33}
 if(p.pose==='groom'||p.pose==='type'||!east&&['use','game'].includes(p.pose))p.a=PI;
 if(id==='entrega'){
  p.pose=t>4&&t<8?'cheer':t>1?'talk':'use';p.a=-s*1.12;p.arms=.712;p.mood=t>4?'feliz':'calmo';
  p.action=k?t>3.6?'Analisando a mensagem':'Esperando a entrega':t>3.6?'Entrega concluída':'Entregando a mensagem';
  if(!k&&t<4.1&&!isPixel){
   const step=pulse(t,1.2,3.5),u=p.x+.481+step*2.07;
   rod([p.x+.331,1.341,p.z],[u,1.36,p.z],.047,MINT,NEON);
   for(let j=0;j<6;j++)star(u-.08*j,1.38+.169*sin(t*6+j),p.z,.067,MINT,LAMP);
   group(u,1.465+.467*arc(step),p.z,t*.47,()=>{box(0,0,0,.509,.447,.26,TEAL,.077);box(0,0,.125,.381,.281,.056,ICE,.026,LAMP)})
  }
 }
 if(['jogo','jokenpo'].includes(id)){
  const sec=t%8,rd=n+floor(t/8),draw=rd%5===4&&t>=8,hand=rd%3;
  const hands=[hand,draw?hand:(hand+(rd%2?1:2))%3],win=G.resultado(...hands);
  p.a=-s*1.14;p.pose='rps';p.hand=sec<2.1?0:hands[k];p.hit=sec<2.1?.48-.429*cos(sec*3*TAU/2.1):1;
  p.action=sec<2.1?'Jô… ken… pô!':G.maos[p.hand];p.y+=.083*(1-p.hit);
  if(sec>=2.1&&sec<4.1){p.hands=hands;p.winner=win;p.fx=sec-2.1}
  if(sec>=4.1&&win>=0)return moodRound(p,win,k,sec-4.1,rd%3===2&&t>=8);
  if(win<0&&sec>4.1){p.pose='laugh';p.mood='feliz';p.action='Empate! De novo?'}
  return p
 }
 const u=t*5.42+k*.82;
 if(id==='pula'){let v=(t*.712+k*.37)%1;p.pose='cheer';p.arms=arc(v);p.y+=.24+2.17*arc(v);p.bank=.18*sin(u*.5);p.mood='feliz'}
 if(['ritmo','pista'].includes(id)){
  p.pose='dance';p.a=.33*sin(u*.46)-s*.22+TAU*pulse(t%6,3.93,5.4);p.bank=.144*sin(u);p.x+=.367*cos(u*.58);p.y+=.155*abs(sin(u));p.mood='feliz'
 }
 if(id==='treino'){p.pose='stretch';p.arms=.5+.5*cos(t*2.8);p.bend=.164*(1-p.arms)}
 if(id==='closet'){p.pose='groom';p.a=TAU*pulse(t%4,1,2.1);p.mood='feliz'}
 if(id==='golfe')return playGolf(p,k,t,n,false);
 if(id==='sinuca'){
  let cue=partidaSinuca(t);p.pose=k===cue.j?'use':'stand';p.a=-s*PI/2;p.hit=cue.cue;p.bend=k===cue.j?.187:0;
  p.action=cue.pocket?'Bola na caçapa':k===cue.j?'Preparando a tacada':'Observando o jogo';
  if(cue.winner>=0)return moodRound(p,cue.winner,k,cue.sec-3.2);
  return p
 }
 if(['serie','cinema','mirante','sofa','console'].includes(id)){p.sit=true;p.y+=.381;if(id==='serie')p.pose=t%8>6?'laugh':'sit';if(id==='console')p.pose='game'}
 if(id==='arcade')p.pose='use';
 if(id==='cartas'||id==='poker'||id==='sinuca'){p.pose='use';p.a=-s*1.37;p.hit=.5+.5*sin(t*3+k*PI)}
 if(id==='tenis'||id==='bolinha'){
  const g=tenisMesa(t);
  p.pose='tennis';p.ping=true;p.a=-s*1.481;p.hit=g.contact?pulse(g.x*s,.42,1):0;
  p.action=p.hit>.48?'Rebatendo a bolinha':'Acompanhando a jogada';
  if(g.scored)return moodRound(p,g.winner,k,max(0,g.sec-8.12));
  return p
 }
 if(['arcade','controles','sofa','console'].includes(id)){
  const g=gamePad(t);if(g.scored)return moodRound(p,g.winner,k,g.sec-8.2);return p
 }
 if(victoryGames.includes(id)&&t%11.5>8.2)return moodRound(p,(n+floor(t/11.5))%2,k,t%11.5-8.2,n%3===0);
 return p
}
for(const [id,phrases] of Object.entries(G.falasNovas))chat['g_'+id]=phrases;
for(const [id,phrases] of Object.entries({
 g_jokenpo:[['Valendo o último pão de queijo?','Só se for o crocante!'],['Agora eu te pego…','Dessa vez eu vou de papel.'],['É a melhor de três!','Já virou melhor de cinco!']],
 g_pista:[['Olha o passinho!','Agora gira!']],g_poker:[['Tá blefando?','Só um pouquinho.']],g_treino:[['Mais uma série?','Respira, conta até três!']],b_cafe:[['Um café com leite?','E um pão de queijo!']],b_recepcao:[['Vamos conhecer o estúdio?','É só atravessar a alameda!']],g_console:[['Pegou o controle?','Eu sou o azul!']],g_serie:[['Só mais um episódio?','Você disse isso faz três!']],g_pula:[['Olha a altura!','Minha vez!']],g_tenis:[['Olha o saque!','Na quina!']]
}))chat[id]=phrases;
