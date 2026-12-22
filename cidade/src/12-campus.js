// As funções de desenho do Geralt e os sprites do BSPA são incorporados na montagem.
let atlasGeralt=null,origCache=null;
const muebles=new Map();
function setupOriginal(ctx){
 const img=atlasGeralt,team=G.criarCadastro().equipe.slice();
 for(let i=15;i<17;i++)team.push({...G.postos[i],indice:i,id:idsGeralt[i],cor:roster[i+5][2],nome:roster[i+5][0]});
 const fundo=G.jardim(img,false),trabalho=madeCanvas(1992,988);
 const c=trabalho.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(fundo.fundo,-fundo.fora,-fundo.fora);
 for(let a of G.alas.slice(0,6)){
  c.save();c.translate(a.x,a.y);pintarBSPA(c,a.i);c.restore();G.batentes(c,a)
 }
 const pisos=[];
 for(let i=0;i<5;i++){
  const tile=madeCanvas(i>=2?1700:1140,550),socios=team.filter(n=>n.andar===i);
  G.fundoFixo(tile,img,i,socios);
  if(i>=2){let q=tile.getContext('2d');q.setTransform(1,0,0,1,G.baseX,G.baseY);G.ambiente(q,G.lapis(q),i)}
  pisos.push({tile,props:G.decoracao(ctx,img,i,socios)})
 }
 return {ctx,team,fundo,trabalho,pisos,env:G.lapis(ctx),ator:G.efeitosDoJogo(ctx,img),...G.setSprite(ctx,img)}
}
function pintarBSPA(c,i){
 const {r,block:b,grad,glow,l}=G.lapis(c);
 const furniture=(id,x,y,size=2,variant,seed=0)=>{
  const k=id+'/'+variant+'/'+seed;
  if(!muebles.has(k)){
   const ob=B[id](variant,seed),m=madeCanvas(ob.base.buf.w,ob.base.buf.h),q=m.getContext('2d');
   for(let {buf,ax,ay} of [ob.base,ob.front].filter(Boolean)){
    const im=q.createImageData(buf.w,buf.h);im.data.set(buf.data);
    const src=madeCanvas(buf.w,buf.h);src.getContext('2d').putImageData(im,0,0);q.drawImage(src,ob.base.ax-ax,ob.base.ay-ay)
   }
   muebles.set(k,{m,ax:ob.base.ax,ay:ob.base.ay})
  }
  const {m,ax,ay}=muebles.get(k);c.drawImage(m,round(x-size*ax),round(y-size*ay),round(m.width*size),round(m.height*size))
 };
 const f=furniture,k=['#965842','#a5b8ce','#ffe2b8','#b4c2db','#e6c49f','#f3d4ae'][i],edge=['#412b52','#384766','#77434d','#2a4262','#5d3a42','#583541'][i];
 let seed=114+i;const rnd=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
 function carpet(x,y,w,h,col='#9a2946',line='#ffbe80'){
  b(x-3,y-3,w+6,h+6,'#633747',4);b(x,y,w,h,col,4);r(x+5,y+4,w-10,2,line);r(x+5,y+h-6,w-10,2,line);
  for(let j of [x+5,x+w-7])r(j,y+5,2,h-10,line);
  for(let j=x+13;j<x+w-10;j+=15){r(j,y+10,3,3,line+'88');r(j,y+h-12,3,3,line+'88')}
 }
 r(0,0,560,336,edge);r(9,8,542,318,k);
 c.save();c.beginPath();c.rect(9,8,542,318);c.clip();
 for(let j=0;j<26;j++)for(let m=-1;m<19;m++){
  const u=9+(i===0?78:34)*m+(i===0&&j%2?39:0),v=63+(i===0?14:28)*j;
  r(u,v,i===0?77:33,i===0?13:27,(i===0?'#ffc494':'#fffaff')+(rnd()>.62?'30':'13'));
  r(u,v,i===0?77:33,1,'#fffbf766');r(u,i===0?v+13:v+27,i===0?78:34,1,'#351d3b27');
  r(u,v,1,i===0?14:28,'#4517341f')
 }
 grad(5,4,550,56,[edge,'#69779d','#bec7da']);grad(7,61,546,22,['#1d123b60','#1d123b00']);
 for(let j=22;j<560;j+=48){r(j,7,2,55,'#404563');r(j+2,7,1,55,'#f1fff8')}
 for(let u of [90,232,330,476])f('windowItem',u,61,1.56);
 for(let j=0;j<6;j++){let x=41+j*96;r(x-19,9,38,5,'#28274d');r(x-17,9,34,3,'#c9fff7');glow(x,22,64,52,'#aefaff',.41)}
 f('clock',280,56,1.26);c.restore();
 if(i===2){
  carpet(165,67,227,92);carpet(162,226,236,77);
  for(let u of [58,504]){f('plantTall',u,92,2.22);f('sofa',u+3,276,1.62,'blue');f('floorLamp',u,323,1.46)}
  f('receptionDesk',276,124,2.83,2);f('plantSmall',389,113,2.1);f('plantSmall',177,112,1.94);
  f('coffeeTable',280,269,1.65,1);
 }else if(i===3){
  for(let j=0;j<7;j++)f(j===2?'counterSink':'counter',149+42*j,102,2.5,'white');
  f('coffeeMachine',152,77,1.4,1);f('microwave',350,79,1.62);f('fridge',68,100,2.37);f('waterCooler',469,105,2);
  f('vendingMachine',508,105,1.92);carpet(144,212,272,99,'#4a6496','#7ee8f6');
  for(let u of [194,278,362]){f('cafeChair',u,238,1.48,'up');f('cafeTable',u,276,2.53);f('cafeChair',u,302,1.45,'down')}
  for(let u of [56,490])f('plantTall',u,306,2.37);
 }else if(i===1){
  for(let j=0;j<4;j++)f('toiletStall',63+66*j,139,1.92,j%2);
  for(let x of [340,404,468]){f('mirror',x,87,1.88);f('sink',x,114,1.88)}
  carpet(344,122,150,23,'#5676ac','#99cbc6');for(let u of [133,224,315])f('bench',u,273,1.73);
  for(let u of [47,493])f('plantSmall',u,308,2.25);f('trashBin',508,123,1.56);
 }else if(i===0){
  carpet(28,81,202,97);carpet(300,213,218,97,'#493761','#ce7e7e');carpet(30,214,192,93);
  f('tv',114,84,2.79);f('sofa',117,159,2.449,'blue');
  for(let u of [343,404,464])f('arcade',u,114,2.16);
  f('bookshelf',272,102,1.99,2);f('pingpongTable',414,280,2.237);
  f('coffeeTable',135,255,1.55,2);for(let x of [66,210])f('armchair',x,278,2.1,'blue');
  for(let x of [255,515])f('plantTall',x,313,2)
 }else{
  for(let x of [146,270,390])for(let y of [135,270]){
   carpet(x-52,y-77,106,101,i===4?'#a0304b':'#2d686d',i===4?'#ffd4a6':'#6bf6cf');
   f('desk',x,y,2.15,'dual',floor(rnd()*6));f('officeChair',x,y+28,1.63)
  }
  for(let y of [108,291]){f('plantTall',49,y,2.17);f('bookshelf',494,y,1.89,1)}
 }
 for(let x of [1,549]){
  for(let [y,h] of [[0,166],[218,118]]){r(x,y,10,h,edge);r(x+2,y,5,h,'#8c9abe');r(x+3,y,2,h,'#ecf5ff')}
  r(x,166,10,52,'#ffdc93');r(x+4,167,2,50,'#fffedf')
 }
 r(2,326,554,7,'#343350');r(2,326,554,3,'#b9bcd2');
}
function oldActor(r,p,t,x,y){
 const n={...(r.host?G.anfitriao(true):G.equipe[(r.skin+10)%15]),id:r.key,cor:r.col,nome:r.name,raiva:p.mood==='bravo'};
 const dir=abs(cos(p.a))>.658?(cos(p.a)>0?'down':'up'):sin(p.a)<0?'left':'right';
 let pose=({dance:sin(t*6)>0?'raise_hand':'cheer',golf:'play',tennis:'play',feed:'raise_hand'})[p.pose]||p.pose;
 if(!G.poses[pose])pose='stand';
 const frame=floor(p.step!==undefined?p.step*2/PI:(p.ms??t*1000)/(p.vel||186))%G.poses[pose][1];
 let j=null;
 if(p.hands||p.fx!==undefined||['bravo','triste'].includes(p.mood)){
  const ids=['oponente','oponente'];ids[p.seat||0]=r.key;
  j={ids,fase:p.hands?'revela':'festa',ganhou:p.hands?ids[p.winner]:p.mood==='feliz'?r.key:'oponente',gestos:p.hands,dt:(p.fx??t)*1000,reacao:p.mood==='triste'?'triste':'raiva'}
 }
 return {n,x,y,dir,pose,frame,portal:1,fantasia:r.host?null:G.fantasias[r.suit],j,r,p}
}
function origPerson(c,cache,b,t){
 c.save();const {r,p}=b;const {glow}=cache.env;
 if(highRes&&cache.zoom>=.3){portrait(c,r,p,t,b.x,b.y,1.23*(p.size||.803)/.803);c.restore();return}
 glow(b.x,b.y-1,18,4,'#09142b',.58);
 if(r.host||r.skin>=5&&r.skin<20)cache.ator(b,b.j,cache.robot);
 else{
  const s=actorSprite(r,{...p,pose:b.pose,hand:p.hand??0,hit:p.hit||0},t);
  if(!cache.temp)cache.temp=madeCanvas(38,46);
  const ctx=cache.temp.getContext('2d',{willReadFrequently:true});ctx.putImageData(s,0,0);
  if(p.mood==='bravo'){ctx.globalCompositeOperation='source-atop';ctx.fillStyle='#ff2419aa';ctx.fillRect(0,0,38,46);ctx.globalCompositeOperation='source-over'}
  c.drawImage(cache.temp,round(b.x-25),round(b.y-54),50,61);
  if(b.j)cache.ator({...b,j:null},b.j?.reacao==='raiva'&&b.j.ganhou!==r.key&&!b.j.gestos?null:b.j,()=>{});
  if(p.mood==='bravo')steam2d(c,b.x,b.y,t,1)
 }
 c.restore()
}
function steam2d(c,x,y,t,s){
 c.save();c.translate(x,y);c.scale(s,s);
 for(let i=0;i<11;i++){let v=(t+i*.239)%1,k=i%2?1:-1,u=k*(10+v*13+2*sin(v*6+i)),a=-34-38*v;c.globalAlpha=1-v;
  c.fillStyle='#bed0e5';let d=4+9*v;c.fillRect(round(u-d/2),round(a),d,d);c.fillStyle='#fbffff';c.fillRect(round(u-d/2+1),round(a)-2,d-2,d-2)}
 c.restore()
}
function overlayMapsDireto(c,x,y,k,w,h,t){
 if(!atlasGeralt)return;
 const top=y+origem*pyS*k,scale=k/UX;
 if(top>=h||top+988*scale<0)return;
 if(!origCache||origCache.ctx!==c)origCache=setupOriginal(c);
 const cache=origCache,{fundo,trabalho,pisos,env,team,item}=cache;
 cache.zoom=scale;
 const estado={bolaHD:highRes?bolaNitida:null,tempo:t*1000,reduzido:false,aberto:true,lazer:[],jogos:Object.fromEntries(G.atividades.map(a=>[a.id,0])),partidas:[]};
 const atores=[];
 for(const [r,p] of poses){
  if(p.hidden)continue;let loc=inOldMap(p);if(!loc)continue;
  const {east,u,v,room}=loc;
  let lift=clampLift(p),b=oldActor(r,p,t,round(u-(room?.x||0)),round(v-(room?.y||0)-lift));
  Object.assign(b,{east,room,andar:room?.i??-1,lift});atores.push(b);
  if(east&&p.station){estado.lazer.push({id:r.key,area:p.station,fase:'lazer',lugar:p.seat});estado.jogos[p.station]=p.ms;if(p.station==='golfe')estado.tacada=tacada(p.ms/1000,sessions.find(q=>q.kind==='g_golfe')?.n||0);if(p.station==='tenis')estado.troca=tenisMesa(p.ms/1000);if(p.station==='sinuca')estado.jogada=partidaSinuca(p.ms/1000);if(p.station==='poker')estado.mao=deal(floor(p.ms/13500))}
 }
 for(const east of [true,false]){
  const left=x+eixo(east,0)*k;
  if(left>=w||left+1992*scale<0)continue;
  c.save();c.translate(round(left),round(top));c.scale(scale,scale);c.imageSmoothingEnabled=scale<.985;c.imageSmoothingQuality='low';
  c.beginPath();c.rect(0,0,1992,912);c.clip();
  if(east)c.drawImage(fundo.fundo,-fundo.fora,-fundo.fora);else c.drawImage(trabalho,0,0);
  for(const a of G.alas.slice(0,6)){
   let i=a.i;if(left+(a.x+570)*scale<0||left+(a.x-20)*scale>w||top+(a.y+370)*scale<0||top+(a.y-47)*scale>h)continue;
   const group=atores.filter(b=>b.east===east&&b.andar===i);
   c.save();c.translate(a.x,a.y);c.beginPath();c.rect(0,0,560,336);c.clip();
   let list=[];
   if(east&&i!==5){
    const {tile,props}=pisos[i];c.drawImage(tile,-G.baseX,-G.baseY);
    if(i<2)glints(c,env,estado);
    list=[...props,...(i>=2?G.atividadesDoAndar(c,env,estado,i,group,item):[]),...G.espacos(c,env,estado,i,group,item,team),...(i===0?G.lazer(c,env,estado,group,team):[])]
   }
   if(east&&i===0){
    const courier=group.find(b=>b.p.station==='entrega'&&!b.p.seat);
    if(courier&&courier.p.ms<4100){
     const sec=courier.p.ms/1e3,step=pulse(sec,1.2,3.5),u=174+40*step,v=138-11*arc(step);
     list.push({y:159,draw:()=>{env.glow(u,v,21,20,'#52faff',.7);env.l(173,139,u,v,'#afffff',1);env.block(u-5,v-4,11,8,'#ccffff',2);env.l(u-4,v-3,u,v,'#257d96');env.l(u,v,u+4,v-3,'#257d96')}})
    }
   }
   if(!east&&i===0){
    const table=group.find(b=>b.p.station==='bolinha');
    if(table){let g=tenisMesa(table.p.ms/1000);if(!g.scored){if(highRes)bolaNitida(c,414+63*g.x,236-17*g.h+g.z*12,3);else env.block(411+63*g.x,233-17*g.h+g.z*12,6,6,'#fffddc',2)}}
   }
   for(const [station,screens] of (i===0?(east?[['arcade',[[44,174,21,17],[80,174,21,17]]],['console',[[80,71,88,39]]]]:[['controles',[[343,64,26,20],[464,64,26,20]]],['sofa',[[114,51,80,41]]]]):[])){
    const visitor=group.find(b=>b.p.station===station);if(!visitor)continue;
    let g=gamePad(visitor.p.ms/1000);
    for(const [px,py,w,h] of screens)list.push({y:py+25,draw:()=>{
     env.block(px-w/2,py-h/2,w,h,'#131536',2);
     for(let m of sides)env.block(px+m*w*.399-1,py+(m<0?g.left:g.right)*h*.24-h*.127,w*.071,h*.34,m>0?'#fd739d':'#52ffca',1);
     if(!g.scored)env.block(px+g.x*w*.32-1,py+g.y*h*.24,w*.11,w*.11,'#ffe243',1);else env.glow(px,py,w*.38,h*.66,'#ffe977',.84)
    }})
   }
   for(const b of group)if(b.x>25&&b.x<535)list.push({y:b.y+b.lift,draw:()=>origPerson(c,cache,b,t)});
   for(let it of list.sort((a,b)=>a.y-b.y))it.draw();
   if(east&&i===1&&estado.tacada&&estado.tacada.phase<1.942){
    const g=estado.tacada,h=g.seat?509:407,d=g.seat?-1:1;
    const edge=h+d*(3.5-8*pulse(g.phase,.43,.92)+9*pulse(g.phase,.92,1.25));
    c.save();c.lineCap='round';c.beginPath();c.moveTo(h,265);c.lineTo(edge,271);
    c.strokeStyle='#142537';c.lineWidth=2.25;c.stroke();c.strokeStyle='#ffe2ba';c.lineWidth=1.16;c.stroke();
    env.block(edge-1.4,269,2.8,5,'#243448',1);env.block(edge-1,269,2,1.4,'#c0f7ff',.7);
    c.restore()
   }
   c.restore();G.batentes(c,a)
  }
  for(const b of atores.filter(b=>b.east===east&&(!b.room||b.x<=25||b.x>=535))){
   c.save();c.translate(b.room?.x||0,b.room?.y||0);origPerson(c,cache,b,t);c.restore()
  }
  c.restore()
 }
}
function clampLift(p){return max(0,round((p.y-(p.sit?.58:.37))*14))}
function glints(c,p,estado){const gold="#ffd683",mint="#66ffeb";
  const { r, l, glow, spot, block, ring } = p,
    t = estado.reduzido ? 0 : estado.tempo;
  // Sinais externos e luz ambiente. Não representam atividade do bot.
  for (let i = 0; i < 6; i++) {
    let x = ((t / (97 + i * 31) + i * 118) % 542) + 8,
      y = 20 + i * 7;
    r(x - 8, y + 1, 7, 1, '#83ddff7a');
    r(x - 3, y, 7, 2, '#25324e');
    r(x, y + 1, 4, 1, i % 2 ? gold : mint);
    r(x - 1, y - 1, 2, 1, '#fe91ae');
  }
  for (let i = 0; i < 21; i++) {
    let x = 30 + ((i * 137) % 503),
      y = 28 + ((i * 19) % 41);
    if (sin(t / 490 + i) > 0.63) r(x, y, 1, 2, i % 2 ? '#8af7ff' : gold);
  }
  glow(443, 125, 22, 22, '#ffb469', 0.35);
  for (const x of [196, 364]) glow(x, 297, 21, 19, x === 196 ? '#f166b4' : '#ffb058', 0.18);
}

// (Mundo dos Robôs) O Império do Geralt e as Engenhocas (mapas antigos por cima do 2D) são desenhados com milhares de
// retângulos por quadro. De longe (o campus pequeno na tela) isso era quase metade do tempo do quadro: aí eles vão para
// uma tela auxiliar, redesenhada a 15 quadros por segundo ou logo que a câmera muda; nos outros quadros a mesma imagem
// é copiada pixel a pixel. De perto, redesenha a cada quadro como antes.
const overlayFolha={cv:null,chave:'',t:-1,ret:null};
function overlayMaps(c,x,y,k,w,h,t){
 if(!atlasGeralt)return;
 const top=y+origem*pyS*k,scale=k/UX;
 if(top>=h||top+988*scale<0)return;
 const l0=x+eixo(false,0)*k,l1=x+eixo(true,0)*k,rx=max(0,floor(min(l0,l1))-2),ry=max(0,floor(top)-2);
 const rw=min(w,Math.ceil(max(l0,l1)+1992*scale)+2)-rx,rh=min(h,Math.ceil(top+912*scale)+2)-ry;
 if(rw<=0||rh<=0)return;
 const f=overlayFolha;
 if(!f.cv)f.cv=madeCanvas(1,1);
 if(f.cv.width!==w||f.cv.height!==h){f.cv.width=w;f.cv.height=h;f.chave=''}
 const chave=[x,y,k,w,h].join(),longe=scale<.35;
 if(!longe||chave!==f.chave||t<f.t||t-f.t>=1/15){
  const q=f.cv.getContext('2d');
  if(f.ret)q.clearRect(...f.ret);
  q.save();q.beginPath();q.rect(rx,ry,rw,rh);q.clip();overlayMapsDireto(q,x,y,k,w,h,t);q.restore();
  f.chave=chave;f.t=t;f.ret=[rx,ry,rw,rh]
 }
 const [a,b,cw,ch]=f.ret;c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(f.cv,a,b,cw,ch,a,b,cw,ch);c.restore()
}
