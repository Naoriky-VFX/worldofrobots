// Uma única linha do tempo para os passageiros, os brinquedos, a bola e a água.
const isPixel=typeof EDICAO_PIXEL!=='undefined'&&EDICAO_PIXEL;
const poses=[],pulse=(t,a,b)=>ease(sat((t-a)/(b-a))),arc=u=>4*u*(1-u);
const themes=[48,56,57,54,32,59,46,8,54,55,57,58,14,37,56,55,58,32,59,54,26,57];
const idsGeralt='entrada interpretacao cena iniciativa conversa emocoes memoria pesquisa horadrim licoes geracao revisor saida reflexao regras etnografia aprender'.split(' ');
function ident(r,i){
 r.skin=i;r.suit=themes[i]??(i*17)%60;r.key=r.key||'modelo-'+i;r.family=r.family||'BSPA';r.point=r.point||ZERO;r.label=r.label||ZERO;
 return r
}
const host=()=>ident({id:22,name:'Geralt',key:'anfitriao',col:'#4de9ef',family:'Geralt',role:'Anfitrião da cidade',host:true},22);
characters.forEach((r,i)=>ident(r,i));characters.push(host());
const venues={
 pool:['Piscina',43.5,19,24.8],slide:['Toboágua',53.3,18.3,14],coaster:['Montanha-russa',45.5,10.5,26],wheel:['Roda-gigante',16.52,2.54,26],pony:['Carrossel',25,8.5,26],
 foot:['Futebol',-52.9,27.3,19],tennis:['Vôlei',-38.76,27.3,19],ping:['Pingue-pongue',-19.31,28.76,19],dance:['Pista de dança',-9.77,26.72,19],
 jump:['Pula-pula',-23.34,36.35,16],golf:['Minigolfe',18,28.72,23],rps:['Jokenpô',-2.67,4.45,19],pets:['Cães e gatos',-2.67,8.42,16],zoo:['Zoológico',-45.6,5.22,21],
 bakery:['Padaria',-25.15,2.84,18],closet:['Loja de roupas',-15.82,2.65,17],mall:['Shopping',-20.33,-5.48,20],
 arcade:['Fliperamas',-17.99,22.15,19],game:['Videogame',-23.1,22.23,18],club:['Pista da galeria',6.28,-22.8,16],lab:['Sala de apoio',15.25,-23.1,18],arena:['Arena de jogos',24.22,-22.3,17],
 bar:['Bar de sucos',34.45,24.39,16],rest:['Espreguiçadeiras',37.62,36.04,16],bspa:['Oficina das Engenhocas',-49.62,-27.502,20],
 delivery:['Entrega ao juiz',15.25,-21.54,13],study:['Teclado da galeria',8.46,-35.316,18],sky:['Luneta da galeria',21.49,-30.22,18]
};
const acts=Object.keys(venues),riding=['wheel','pony','coaster'];
function motion(x,y,z,a,pose='stand',extra={}){
 return {x,y,z,a,pose,...extra}
}
function between(p,q,u,jump=0){
 let v=ease(sat(u)),d=q.a-p.a;
 return {...(u<.5?p:q),x:lerp(p.x,q.x,v),y:lerp(p.y,q.y,v)+jump*arc(sat(u)),z:lerp(p.z,q.z,v),a:p.a+v*atan2(sin(d),cos(d)),tilt:lerp(p.tilt||0,q.tilt||0,v),bank:lerp(p.bank||0,q.bank||0,v)}
}
function ridePose(kind,t,k){
 let u=sat(t-4,0,18),s=2*k-1,v=vehicle(kind,kind==='wheel'?0:k,u);
 const w=kind==='wheel',c=kind==='coaster';
 let chair={...v,x:v.x+(w?.638*s:0),y:v.y+(w?.147:c?.059:.085),pose:'ride',size:w?.629:.68,
  arms:sat(pulse(u,.18,1.9)-pulse(u,16.3,17.89))*(.85+.15*sin(t*3+k)),mood:'feliz',look:w?-s*.31:.157*sin(t*1.56),action:w?'Acenando lá do alto':c?'Curtindo a descida':'Cavalgando no carrossel'};
 const m=t<13?t:26-t,face=t<13?PI:0;
 const [name,x,z]=venues[kind],dock=motion(chair.x,c?.789:w?.43:.413,chair.z+(c?1.838:w?1.313:1.245),face,'walk',{action:t<13?'Subindo no brinquedo':'Desembarcando'});
 if(m<3){
  const q=between(motion(x+s*1.281,.164,z,face,'walk'),dock,m/3);
  q.action=t<13?'A caminho do embarque':'Saindo do brinquedo';
  if(w)q.y=.176+.255*pulse(1.03-q.z,0,1.081);
  if(c)q.y=.164+.625*pulse(9.87-q.z,0,1.5);
  return q
 }
 if(m<4)return between(dock,chair,m-3,.326);
 return chair
}
function ringSplash(x,z,u,h=1){
 if(u<0||u>1)return;
 if(u<.97)hoop(x,.438,z,.19+u*1.113,'afffff',LAMP,'thread');
 for(let j=0;j<18;j++){
  let a=2.4*j,r=.219+u*(.9+.43*sin(j*8.78)),y=.459+h*(1+.64*sin(j*3.48))*arc(u);
  orb(x+sin(a)*r,y,z+cos(a)*r,.064*(1-u*.74),.116*(1-u*.74),.065*(1-u*.74),j%3?'8ef8ff':'f4ffff',LAMP,'pearl')
 }
}
function swimPose(t,k){
 const s=2*k-1,x=43.5+s*3.16,tt=t-k*.63,run=motion(x,.147,17.14,0,'walk',{action:'Subindo no trampolim'});
 if(tt<=3.33){
  let z=17.14+5.72*pulse(tt,0,3.04);
  return {...run,z,y:.176+1.203*pulse(z,17.916,19.777),bend:.32*pulse(tt,2.921,3.275),tilt:.31*pulse(tt,2.823,3.256),pose:tt>2.88?'ready':'walk'}
 }
 if(tt<4.721){
  const u=(tt-3.33)/1.391;
  return motion(x,1.267+1.917*arc(u)-1.754*u,22.86+2.737*u,0,'dive',{tilt:.298+1.874*pulse(u,.062,.81),arms:1,mood:'feliz',action:'Mergulho de cabeça'})
 }
 ringSplash(x,25.395,(tt-4.593)/1.247,1.183);
 let p=motion(x,-.17+.051*sin(tt*4),25.597,-s*1.093,'swim',{action:'Nadando em dupla',tilt:.107,mood:'feliz'});
 if(tt<5.827)return {...p,y:-.487-.84*pulse(tt,4.721,4.977)+1.173*pulse(tt,4.977,5.827),tilt:2.172-1.892*pulse(tt,4.721,5.77)};
 let d=pulse(tt,5.827,8.296);p.x-=s*1.38*d;p.z+=1.566*d;
 if(t>8.95&&t<17){
  const hit=floor((t-8.95)/2),u=(t-8.95)%2,attack=k===hit%2;
  p.pose=attack?'throw':'block';p.action=attack?'Jogando água no amigo':'Se defendendo dos respingos';
  p.arms=attack?pulse(u,.11,.59)-pulse(u,.73,1.348):pulse(u,.868,1.237)-pulse(u,1.476,1.937);
  p.a=-s*.979;p.tilt+=attack?.205*cos(u*4)-.173:-.394*p.arms-.148;p.y+=.076+(attack?.107*p.arms:-.076*p.arms);
  if(attack)for(let j=0;j<22;j++){
   const q=(u-.417-j*.012)/.712;
   if(q>0&&q<1)ball(p.x-s*(.522+2.993*q),.65+(.94+.344*sin(j*3.625))*arc(q)-.18*q,p.z+.418*cos(j*2.72)+.27*sin(q*PI),.043+.034*(j%3),'9bfaff',LAMP)
  }
  if(!attack)ringSplash(p.x,p.z,(u-1.095)/.882,.5);
 }else if(t>=17&&t<20){
  p.pose='float';p.tilt=-1.347*(pulse(t,17,17.89)-pulse(t,19.11,20));p.y+=.471*(-p.tilt);p.action='Boiando de barriga para cima'
 }else if(t>=20){
  let v=pulse(t,20,22.843);p.x+=s*1.051*v;p.z+=5.116*v;p.a=-s*(1-v)*1.09;
  if(t>=22.843){
   let w=pulse(t,22.843,24.8);p.y+=w*.363+arc(w)*.409;p.z+=1.868*w;p.tilt=.26*(1-w);p.pose='walk';p.action='Saindo pela escada'
  }
 }
 hoop(p.x,.444,p.z,.574+.1*sin(tt*4),'a2f6f9',0,'thread');
 return p
}
function slidePose(t,k){
 let q=t-k*2.44;
 if(q<4.4)return motion(53.439,.19+5.18*pulse(q,1.31,4.396),17.144+min(q,0)*.73+7.474*pulse(q,0,4.413),0,'walk',{action:'Subindo a escada do toboágua'});
 let u=sat((q-4.4)/3.37),[x,y,z]=slidePt(u);
 if(q<7.77)return motion(x+.636*(1-pulse(u,0,.161)),y+.401,z,PI+u*PI*1.5,'ride',{arms:1,action:'Escorregando na curva',mood:'feliz',tilt:-.27});
 const v=pulse(q,7.77,8.81);
 ringSplash(48.366,27.46,q-8.526);
 return motion(x-v*2.097-pulse(q,9,11.5)*(k?1:3.63),y+.401-2.67*v+.745*pulse(q,8.792,9.662),z+1.898*pulse(q,9,11.5),-1,'swim',{tilt:.3,action:'Caindo na piscina',mood:'feliz'})
}
function score(p,won,t){
 p.fx=t;p.mood=won?'feliz':'bravo';p.pose=won?'cheer':'sulk';p.arms=won?1:0;p.a*=.48;p.action=won?'Comemorando a vitória':'Pedindo revanche';
 if(won){p.y+=abs(sin(t*4.41))*.461;p.bank=.11*sin(t*6)}
 else p.tilt=.18;
 return p
}
function rally(kind,t,k,roundNo){
 const [,x,z]=venues[kind],s=2*k-1,ping=kind==='ping',len=ping?2.49:3.39,beat=ping?1.042:1.593;
 let local=t%(beat*4+2.735),n=floor(local/beat),u=local/beat-n,win=(roundNo+floor(t/(beat*4+2.735)))%2;
 const sign=(n%2===win?1:-1),y=ping?1.65:1.382;
 const lane=v=>v===4?0:sin(v*1.762+roundNo)*(ping?.487:1.344),l1=lane(n),l2=lane(n+1);
 const dy=ping?.477:1.546;
 let at=motion(x+s*(len+.676),.324,z+(s===sign?lerp(l1,l2,pulse(u,.282,1)):lerp(l1,l2,pulse(u,0,.768))),-s*1.224,'tennis',{action:ping?'Devolvendo a bolinha':'Rebatendo na quadra',ping});
 if(n>=4){
  let dur=local-beat*4;
  at.z=z+lerp(0,lane(0),pulse(dur,.673,2.719));
  let out=score(at,win===k,dur);
  out.y=.324+(out.y-.324)*(1-pulse(dur,2.173,2.72));
  return out
 }
 at.hit=s===sign?max(0,1-u*3.1):max(0,u*3.1-2.1);at.bank=-.075*s*at.hit;
 if(k===0){
  const sx=x+sign*len,ex=x-sign*(n===3?(ping?3.39:5.32):len),xx=lerp(sx,ex,u),zz=z+lerp(l1,l2,u);
  let height=y+dy*arc(u);
  if(ping)height=1.327+.546*abs(sin((u+.16)*TAU));
  ball(xx,height,zz,ping?.079:.12,ping?WHITE:LEMON,LAMP)
 }
 return at
}

function doing(kind,t,k,n){
 if(estacoes.has(kind))return atSite(kind,t,k,n);
 const [name,x,z]=venues[kind],s=2*k-1;
 if(riding.includes(kind))return ridePose(kind,t,k);
 if(kind==='pool')return swimPose(t,k);
 if(kind==='slide')return slidePose(t,k);
 if(kind==='foot')return abrigoFC(k);
 if(['ping','tennis'].includes(kind))return rally(kind,t,k,n);
 let p=motion(x+s*1.209,.294,z,-s*.387,'stand',{action:name});
 switch(kind){
  case 'delivery':{
   const forward=pulse(t,.2,4.1)-pulse(t,9.08,12.91),transfer=pulse(t,4.603,6.046);
   p.x=x+s*(1.11+.363*(1-forward));p.z=z+(k?0:6.836*(1-forward));p.a=k?-1.123:t<4?PI:t<9.2?1.226:0;
   p.pose=k?(t>6?'cheer':'feed'):forward>.992?'feed':'walk';p.hit=.341;p.arms=k&&t>6?.8:0;p.mood=t>6?'feliz':'calmo';
   p.action=k?(t>6?'Revisando a entrega':'Aguardando a tarefa'):(t>6?'Entrega concluída':'Levando a tarefa ao juiz');
   if(!k){const xx=lerp(p.x+.491,x+.76,transfer),yy=1.041+.473*arc(transfer);
    group(xx,yy,p.z,transfer*PI,()=>{box(0,0,0,.611,.436,.126,ICE,.054);box(0,0,.079,.352,.089,.063,BLUE);star(0,.101,-.093,.149,GOLD,LAMP)},0,.098*sin(4*t));
    for(let i=0;i<8;i++)ball(xx-.485*i/7,yy-.16+.068*sin(t*4+i),p.z,.034,MINT,LAMP)
   }break
  }
  case 'rps':case 'arena':{
   let u=t%6.33,g=n+floor(t/6.33),win=g%2;
   p.a=-s*.892;p.pose='rps';p.hand=u<2.32?0:(g+(win===k?1:0))%3;p.hit=u>2.32?1:.42+.371*sin(u*8.123);p.action='Pedra, papel e tesoura';
   if(u>3.58){let out=score(p,k===win,u-3.58);out.y=.294+(out.y-.294)*(1-pulse(u,5.734,6.33));return out}
   break
  }
  case 'club':case 'dance':{
   const b=t*5.784+k*.515;p.x=x+s*(kind==='dance'?1.898:1.779)+.493*sin(b*.49);
   p.a=-s*.298+.268*cos(b*.5)+TAU*pulse(t%6,4,5.42);p.z=z+.546*sin(b*.249);
   p.pose='dance';p.y=(kind==='dance'?.49:.389)+.181*max(0,sin(b));p.bank=.109*sin(b);p.mood='feliz';p.action='Dançando no ritmo do amigo';break
  }
  case 'jump':{
   const u=(t*(.69+k*.09)+.317*k)%1;p.y=.693+2.21*arc(u);p.pose='cheer';p.arms=arc(u);p.tilt=.103*sin(t*4);p.action='Saltando no pula-pula';p.mood='feliz';break
  }
  case 'golf':{
   p.x=x-3.668;p.z=z+2.54*s;p.a=PI/2;return playGolf(p,k,t,n,true)
  }
  case 'zoo':
   p.x=k?-40.16+.762*sin(t*.386):-51.414+1.39*sin(t*.454);p.a=PI;p.pose='feed';p.action=k?'Oferecendo fruta ao elefante':'Dando folhas à girafa';p.hit=.48+.47*sin(t*2.389);break;
  case 'pets':
   p.a=PI;p.pose='pet';p.tilt=.593;p.bend=.3;p.action=k?'Fazendo carinho no gatinho':'Brincando com o cachorro';break;
  case 'bakery':case 'bar':
   p.pose='drink';p.a=lerp(PI,k?TAU-.79:.79,pulse(t,3.54,4.33));p.hit=(1+sin(t*2.16))/2;p.item=kind==='bar'?'juice':'bread';p.action=kind==='bar'?'Tomando suco no balcão':'Dividindo o lanche';
   if(kind==='bar'){p.x=x+s*.874;p.y=.556;p.sit=true}break;
  case 'mall':{
   const u=t-k*1.474,atCounter=pulse(u,1.123,3.276)-pulse(u,7.61,10.42);
   p.x+=s*1.907*atCounter;p.z-=.676*atCounter;
   p.a=lerp(-s*.961,s*PI,atCounter);p.pose=u>3.276&&u<7.61?'use':atCounter>0?'walk':'show';p.step=u*10;
   p.action=u<3.27?'Olhando as vitrines':u<5.72?'Escolhendo um presente':u<7.12?'Pagando a compra':'Levando a sacola';
   p.item=u>=7.12?'bag':null;p.hit=u>5.71&&u<7.12?.62+.24*sin(t*8):0;p.mood='feliz';
   if(u>5.75&&u<7.26){ball(p.x,1.731,-7.376,.132,u>6.65?MINT:GOLD,LAMP);p.speech=u<6.65?'Vou levar!':'Pago!'}
   break
  }
  case 'closet':
   p.pose='show';p.a=.547*sin(t*2.126)+TAU*pulse(t%5,2.492,4.38);p.action='Experimentando uma fantasia';p.mood='feliz';break;
  case 'game':case 'arcade':
   p.pose='type';p.a=PI;p.sit=kind==='game';p.y=p.sit?.559:.296;p.x=x+s*(p.sit?.87:.864);p.action=p.sit?'Jogando em dupla no sofá':'Batendo o recorde do arcade';{let g=gamePad(t);p.hit=.5+.5*sin(t*11+k);if(g.scored)return score(p,g.winner===k,g.sec-8.2)}break;
  case 'lab':case 'bspa':case 'study':case 'sky':
   p.x=kind==='bspa'?-25.061+1.345*(-19.688+2.845*k):kind==='lab'?x+s*2.046:x+s*1.046;
   p.pose='type';p.sit=true;p.a=PI+.179*sin(t*1.296+k);p.y=kind==='bspa'?.828:.502;p.action=name+' · em atividade';break;
  case 'rest':
   p.x=x+s*.881;p.a=-.237;p.tilt=-1.024;p.pose='sunbathe';p.y=.864;p.action='Descansando na espreguiçadeira';break
 }
 return p
}
const chat={
 g_entrega:[['Elias, trouxe uma tarefa.','Recebi! Vou conferir.'],['O que achou?','Tudo certo, Theo!']] ,
 delivery:[['Trouxe a tarefa!','Vou revisar.'],['Recebeu?','Está comigo!']],
 pool:[['Vai dar um salto?','Olha a onda!'],['Lá vai água!','Agora é a minha vez!'],['Que delícia!','Vamos boiar?']],
 coaster:[['Segura firme!','Tô pronto!'],['Aaaaaah!','Uhuuu!'],['De novo?','Vem comigo!']],
 pony:[['Escolhi o azul!','Eu vou nesse!'],['Olha eu aqui!','Que volta boa!']],
 wheel:[['A cidade toda daqui!','Achei a nossa sala!'],['Olha a ponte!','E a piscina lá embaixo!']],
 rps:[['Jo… ken…','Pô!'],['Melhor de três?','Preparado!']],pets:[['Olha a patinha!','Vem, fofinho!']],
 zoo:[['Ela adora folhas!','Olha essa tromba!']],dance:[['Dois pra esquerda!','Agora gira!'],['Sabe esse passo?','Aprendi agora!']],
 bakery:[['Quer um pedaço?','Esse tá quentinho!']],closet:[['Gostou da minha?','Experimenta essa!']],
 foot:[['Toca pra mim!','Recebe!']],bar:[['Manga ou limão?','Manga, por favor!']],lab:[['Posso revisar?','Vamos juntos.']],
 ping:[['Saque curto!','Devolvi!']],tennis:[['Minha vez!','Capricha no saque!']],bspa:[['Revisamos juntos?','Já vou!']]
};
const genericTalk=[['Vamos juntos?','Bora!'],['E depois?','Uma volta na praça!'],['Gostou daqui?','Vamos voltar amanhã!'],['Você viu o gatinho?','Ele passou na ponte!'],['Mais uma?','Combinado!']];
function dialogue(kind,u,k,n,p){
 if(p.speech!==undefined)return p.speech;
 if(p.station&&G.falas[p.station]&&p.fx===undefined){
  const lines=G.falas[p.station],group=lines[(n+floor(u/8.9))%lines.length],idx=floor(u%8.9/2.87);
  return k===idx%2&&u%8.9-idx*2.87<2.58?group[idx]||'':''
 }
 const q=u%7.4-k*2.429;
 if(q<.32||q>2.539)return '';
 if(p.hands)return G.maos[p.hand]+'!';
 if(p.mood==='triste')return 'Ah… quase!';
 if(p.pose==='sulk')return 'Quero revanche!';
 if(p.pose==='cheer'&&p.fx!==undefined)return 'Ganhei!';
 const pairs=chat[kind]||genericTalk;
 return pairs[(floor(u/7.4)+n)%pairs.length][k]
}

