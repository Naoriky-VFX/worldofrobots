// (Mundo dos Robôs · Claudinho) Tema de época na cidade: 'nenhum', 'natal' ou 'halloween'.
// Arquivo novo: não muda a arte nem as texturas do GPT. Desenha por cima do mapa, num canvas próprio (#epoca) que
// acompanha a câmera (mesma projeção `screen` dos nomes), logo depois de cada quadro da cidade.
//   Natal: neve caindo leve, árvore com presentes e cordão de luzinhas na Praça e gorro de Papai Noel nos robôs.
//   Halloween: abóboras (acesas à noite) na Praça, morcegos voando, céu arroxeado à noite e chapéu de bruxa em parte dos robôs.
// Cada tema da cidade ganha o traço dele: 2D = pixel (canvas em baixa resolução ampliado sem suavizar),
// Cartoon HD = contorno escuro arredondado, 3D = volume com luz e sombra e brilho suave.
// O aplicativo escolhe com CidadePonte.epoca('natal') (ou ?epoca=natal na URL).
function epocaNormal(v){
 v=String(v??'').trim().toLowerCase();
 if(v==='natal'||v==='christmas'||v==='xmas')return 'natal';
 if(v==='halloween')return 'halloween';
 if(v==='nenhum'||v==='none'||v==='')return 'nenhum';
 return null
}
let epocaAtual=typeof location!=='undefined'&&epocaNormal(new URLSearchParams(location.search).get('epoca'))||'nenhum';
const epocaTela=document.createElement('canvas');
epocaTela.id='epoca';epocaTela.setAttribute('aria-hidden','true');
epocaTela.style.cssText='pointer-events:none;cursor:auto;touch-action:none';
screenEl.after(epocaTela);
const epocaG=epocaTela.getContext('2d');
let epocaLimpa=true;
// Praça: centro do chafariz no chão (coordenadas do mundo).
const EPOCA_PRACA=[-2.67,0,2.05];
function epocaEstilo(){
 const cartoon=window.CidadeRobos?.tema==='2D Cartoon HD';
 if(!isPixel)return '3d';
 if(cartoon&&highRes)return 'cartoon';
 return 'pixel'
}
// Flocos e morcegos em coordenadas de tela normalizadas (0..1), sorteados uma vez.
const epocaFlocos=Array.from({length:150},(_,i)=>{const h=k=>{const s=sin(i*127.1+k*311.7)*43758.5453;return s-floor(s)};return {x:h(1),y:h(2),v:.045+h(3)*.05,f:.6+h(4)*1.2,a:.006+h(5)*.012,z:h(6),ph:h(7)*6.28}});
const epocaMorcegos=Array.from({length:9},(_,i)=>{const h=k=>{const s=sin(i*91.3+k*17.9)*24634.6345;return s-floor(s)};return {y:.06+h(1)*.38,v:.025+h(2)*.03,ph:h(3),amp:.02+h(4)*.04,s:.75+h(5)*.6,dir:i%3===0?-1:1}});
function epocaDesenhar(){
 const g=epocaG;
 if(epocaAtual==='nenhum'||!viewM){
  if(!epocaLimpa){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,epocaTela.width,epocaTela.height);epocaLimpa=true}
  return
 }
 const estilo=epocaEstilo(),PX=estilo==='pixel'?(highRes?2:3):1,dpr=estilo==='pixel'?1:min(window.devicePixelRatio||1,2);
 const W=max(1,Math.ceil(sw*dpr/PX)),H=max(1,Math.ceil(sh*dpr/PX));
 if(epocaTela.width!==W||epocaTela.height!==H){epocaTela.width=W;epocaTela.height=H}
 epocaTela.style.imageRendering=estilo==='pixel'?'pixelated':'auto';
 g.setTransform(dpr/PX,0,0,dpr/PX,0,0);g.clearRect(0,0,sw,sh);epocaLimpa=false;
 const t=simTime,noite=sat(lightVal-1,0,1),tarde=sat(lightVal,0,1),u=sw/cam.w;
 const P=p=>screen(p,viewM,sw,sh);
 const ctx={g,estilo,t,noite,tarde,u,P};
 const desenho=epocaAtual==='natal'?epocaNatal:epocaHalloween;
 desenho(ctx,'corpo');
 // À noite (e um pouco ao entardecer) o que não brilha escurece junto com a cidade.
 const sombra=noite*.5+tarde*.12;
 if(sombra>.01){g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(16,20,58,${sombra})`;g.fillRect(0,0,sw,sh);g.globalCompositeOperation='source-over'}
 if(epocaAtual==='halloween')epocaCeuHalloween(ctx);
 desenho(ctx,'luz')
}
// ---------- ajudas de desenho ----------
const EPOCA_TRACO='#282051';
function epocaContorno(c,estilo,u,fator=1){if(estilo!=='cartoon')return;c.strokeStyle=EPOCA_TRACO;c.lineWidth=max(1.2,u*.055*fator);c.lineJoin='round';c.stroke()}
function epocaVolume(c,estilo,x0,x1,claro,base,escuro){
 if(estilo!=='3d')return base;
 const gr=c.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,claro);gr.addColorStop(.45,base);gr.addColorStop(1,escuro);return gr
}
function epocaBrilho(c,x,y,r,cor,forca){
 if(forca<=.01||r<=0)return;
 const gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,cor);gr.addColorStop(1,'rgba(0,0,0,0)');
 c.globalAlpha=forca;c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1
}
function epocaNaTela([x,y],m=60){return x>-m&&x<sw+m&&y>-m&&y<sh+m}
// Ponto do anel em volta do chafariz (ângulo a, raio r, altura h).
function epocaAnel(a,r,h=0){return [EPOCA_PRACA[0]+cos(a)*r,EPOCA_PRACA[1]+h,EPOCA_PRACA[2]+sin(a)*r*.82]}
// ---------- Natal ----------
// Duas passadas: 'corpo' (escurece à noite junto com a cidade) e 'luz' (luzinhas, estrela e neve, que brilham).
function epocaNatal(k,fase){
 const {g,estilo,t,noite,u,P}=k;
 // Árvore de Natal no gramado da Praça, com presentes.
 if(u>2.2)epocaArvore(k,[EPOCA_PRACA[0]-5.6,0,EPOCA_PRACA[2]-3.1],4.6,2.9,fase);
 if(fase==='corpo'){epocaChapeus(k,'gorro');return}
 // Cordão de luzinhas pendurado em volta do chafariz (a parte de trás some atrás da estátua).
 if(u>3){
  const postes=12,R=5.7,alto=1.35,lamp=[],tapa=epocaEstatua(k);
  for(let i=0;i<postes;i++){
   const a0=i/postes*PI*2,a1=(i+1)/postes*PI*2;
   for(let j=0;j<(i===postes-1?7:6);j++){const f=j/6,a=a0+(a1-a0)*f,cai=sin(f*PI)*.42,p=P(epocaAnel(a,R,alto-cai));lamp.push({p,j,oculto:sin(a)<0&&tapa(p)})}
  }
  g.beginPath();let solto=true;
  for(const {p,oculto} of lamp){if(oculto){solto=true;continue}if(solto)g.moveTo(p[0],p[1]);else g.lineTo(p[0],p[1]);solto=false}
  g.strokeStyle=estilo==='pixel'?'#1d3a2a':'#25402fcc';g.lineWidth=max(1,u*.035);g.stroke();
  const cores=['#ff4d5e','#ffd447','#4ff58a','#5ab8ff','#ff8ae2'];
  lamp.forEach(({p,j,oculto},n)=>{
   if(j===0||oculto)return;
   const c=cores[n%cores.length],aceso=.55+.45*sin(t*2.6+n*1.7),r=max(1.5,u*.11);
   if(estilo!=='pixel')epocaBrilho(g,p[0],p[1]+r,r*(3+noite*2.5),c,(.25+noite*.55)*aceso);
   g.globalAlpha=.55+.45*aceso;g.fillStyle=c;
   if(estilo==='pixel')g.fillRect(round(p[0]-r),round(p[1]),round(r*2),round(r*2));
   else{g.beginPath();g.ellipse(p[0],p[1]+r,r*.8,r*1.05,0,0,PI*2);g.fill();epocaContorno(g,estilo,u,.5)}
   g.globalAlpha=1
  })
 }
 // Neve leve caindo (tela inteira).
 const n=round(epocaFlocos.length*sat(sw*sh/(1280*760),.35,1.4)*.7);
 g.globalAlpha=1-noite*.25;
 for(let i=0;i<n&&i<epocaFlocos.length;i++){
  const f=epocaFlocos[i];
  const y=((f.y+t*f.v)%1.08-.04)*sh,x=((f.x+sin(t*f.f+f.ph)*f.a)%1+1)%1*sw,r=1.2+f.z*2.4;
  if(estilo==='pixel'){const q=f.z>.6?4:2;g.fillStyle='#8fb4d8';g.fillRect(round(x)+1,round(y)+1,q,q);g.fillStyle='#ffffff';g.fillRect(round(x),round(y),q,q)}
  else if(estilo==='cartoon'){g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle='#ffffff';g.fill();g.strokeStyle='#9cc4ff';g.lineWidth=.8;g.stroke()}
  else epocaBrilho(g,x,y,r*1.9,'rgba(255,255,255,.95)',.45+f.z*.5)
 }
 g.globalAlpha=1
}
// Retângulo da estátua do chafariz na tela (o que fica atrás dela não aparece).
function epocaEstatua({P,u}){
 const a=P([EPOCA_PRACA[0],.2,EPOCA_PRACA[2]]),b=P([EPOCA_PRACA[0],5.6,EPOCA_PRACA[2]]),m=1.9*u;
 return ([x,y])=>abs(x-a[0])<m&&y>b[1]&&y<a[1]
}
function epocaArvore(k,base,alt,larg,fase){
 const {g,estilo,t,noite,u,P}=k;
 const b=P(base),top=P([base[0],base[1]+alt,base[2]]);if(!epocaNaTela(b,alt*u*1.5))return;
 const x=b[0],y=b[1],h=y-top[1],w=larg*u;
 if(fase==='corpo'){
  // Tronco.
  g.fillStyle=epocaVolume(g,estilo,x-w*.08,x+w*.08,'#a36b3f','#7a4a28','#4d2c16');
  g.beginPath();g.rect(x-w*.07,y-h*.16,w*.14,h*.16);g.fill();epocaContorno(g,estilo,u);
  // Três camadas.
  for(let i=0;i<3;i++){
   const y0=y-h*(.12+i*.24),y1=y-h*(.5+i*.2),ww=w*(.5-i*.12);
   g.beginPath();g.moveTo(x-ww,y0);g.quadraticCurveTo(x,y0+h*.05,x+ww,y0);g.lineTo(x,y1-h*.07);g.closePath();
   g.fillStyle=epocaVolume(g,estilo,x-ww,x+ww,'#3fc46a','#21934a','#11592c');
   if(estilo==='pixel')g.fillStyle=['#1f8a44','#25a04f','#2db55b'][i];
   g.fill();epocaContorno(g,estilo,u)
  }
  // Presentes.
  [[-.42,'#ff4d5e','#ffd447'],[.36,'#5ab8ff','#ffffff'],[.62,'#4fd17a','#ff4d5e']].forEach(([dx,c,fita],i)=>{
   const s=w*(.2-i*.03),px=x+dx*w-s/2,py=y-s*.85+(i===2?s*.2:0);
   g.fillStyle=c;g.beginPath();g.rect(px,py,s,s*.85);g.fill();epocaContorno(g,estilo,u);
   g.fillStyle=fita;g.fillRect(px+s*.42,py,s*.16,s*.85);g.fillRect(px,py+s*.32,s,s*.14);
   if(estilo==='3d'){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(px+s*.7,py,s*.3,s*.85)}
  });
  return
 }
 // Bolinhas que piscam.
 const bolas=[[-.28,.2,'#ff4d5e'],[.22,.26,'#ffd447'],[-.12,.4,'#5ab8ff'],[.18,.48,'#ff8ae2'],[-.2,.6,'#ffd447'],[.08,.66,'#ff4d5e'],[0,.32,'#ffffff'],[-.05,.78,'#5ab8ff']];
 bolas.forEach(([dx,dy,c],i)=>{
  const bx=x+dx*w,by=y-h*dy,r=max(1.5,w*.045),pisca=.6+.4*sin(t*3+i*2.1);
  if(estilo!=='pixel')epocaBrilho(g,bx,by,r*(3+noite*3),c,(.2+noite*.5)*pisca);
  g.fillStyle=c;
  if(estilo==='pixel')g.fillRect(round(bx-r),round(by-r),round(r*2),round(r*2));
  else{g.beginPath();g.arc(bx,by,r,0,PI*2);g.fill();epocaContorno(g,estilo,u,.5);if(estilo==='3d'){g.fillStyle='#ffffffaa';g.beginPath();g.arc(bx-r*.35,by-r*.35,r*.35,0,PI*2);g.fill()}}
 });
 // Estrela.
 const sx=x,sy=y-h*1.02,R=max(3,w*.11);
 if(estilo!=='pixel')epocaBrilho(g,sx,sy,R*(3+noite*2),'#fff3a0',.35+noite*.5);
 g.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?R*.45:R;g.lineTo(sx+cos(a)*r,sy+sin(a)*r)}g.closePath();
 g.fillStyle=estilo==='3d'?epocaVolume(g,estilo,sx-R,sx+R,'#fff7c2','#ffd447','#e0a000'):'#ffd447';g.fill();epocaContorno(g,estilo,u,.7)
}
// ---------- Halloween ----------
function epocaHalloween(k,fase){
 const {g,estilo,t,noite,tarde,u,P}=k;
 // Abóboras em volta do chafariz e nos cantos da Praça.
 if(u>2.2){
  const lista=[],tapa=epocaEstatua(k);
  for(let i=0;i<8;i++){const a=i/8*PI*2+.2;lista.push([epocaAnel(a,4.4,0),i%2?.55:.75,sin(a)<0])}
  for(const [dx,dz,s] of [[-5.6,-3.1,1.25],[-4.4,-2.4,.8],[5.2,-3.2,1.1],[-5.4,3.6,1],[5,3.4,.9]])lista.push([[EPOCA_PRACA[0]+dx,0,EPOCA_PRACA[2]+dz],s,false]);
  lista.map(([p,s,atras])=>[P(p),s,atras]).sort((a,b)=>a[0][1]-b[0][1]).forEach(([p,s,atras],i)=>{if(epocaNaTela(p)&&!(atras&&tapa(p)))epocaAbobora(k,p[0],p[1],s*u*.85,i,fase)})
 }
 if(fase==='corpo'){epocaChapeus(k,'bruxa');return}
 // Morcegos.
 for(const m of epocaMorcegos){
  const f=((m.ph+t*m.v)%1.2)-.1,x=(m.dir>0?f:1-f)*sw,y=(m.y+sin(t*1.7+m.ph*9)*m.amp)*sh,s=(estilo==='pixel'?11:12)*m.s*(1+min(sw,1600)/1600*.4);
  epocaMorcego(g,estilo,x,y,s,sin(t*14+m.ph*20),m.dir,noite)
 }
}
// Céu arroxeado do Halloween: forte à noite, um toque de dia e ao entardecer. Fica entre o corpo e as luzes.
function epocaCeuHalloween({g,noite,tarde}){
 const roxo=.06+tarde*.06+noite*.26;
 const ceu=g.createLinearGradient(0,0,0,sh);
 ceu.addColorStop(0,`rgba(88,28,140,${roxo*1.25})`);ceu.addColorStop(.55,`rgba(70,20,110,${roxo*.7})`);ceu.addColorStop(1,`rgba(255,120,30,${roxo*.25})`);
 g.fillStyle=ceu;g.fillRect(0,0,sw,sh);
 // Lua cheia à noite.
 if(noite>.05){const mx=sw*.86,my=sh*.16,mr=min(sw,sh)*.055;epocaBrilho(g,mx,my,mr*3.2,'rgba(255,236,190,.8)',.5*noite);g.globalAlpha=noite;g.fillStyle='#fff1c9';g.beginPath();g.arc(mx,my,mr,0,PI*2);g.fill();g.fillStyle='rgba(200,180,140,.35)';g.beginPath();g.arc(mx-mr*.3,my-mr*.2,mr*.22,0,PI*2);g.arc(mx+mr*.35,my+mr*.25,mr*.16,0,PI*2);g.fill();g.globalAlpha=1}
}
function epocaAbobora(k,x,y,s,i,fase){
 const {g,estilo,noite,t,u}=k;if(s<2)return;
 const w=s,h=s*.78,cy=y-h*.5;
 if(fase==='corpo'){
  for(const [dx,ww,c] of [[-.32,.42,'#e26a12'],[.32,.42,'#e26a12'],[0,.5,'#f7851f']]){
   g.beginPath();g.ellipse(x+dx*w,cy,w*ww,h*.5,0,0,PI*2);
   g.fillStyle=epocaVolume(g,estilo,x+dx*w-w*ww,x+dx*w+w*ww,'#ffb35a',c,'#a2430a');if(estilo==='pixel')g.fillStyle=c;
   g.fill();epocaContorno(g,estilo,u,.6)
  }
  g.fillStyle=estilo==='pixel'?'#3f7a1e':'#4f8a2a';g.fillRect(x-w*.06,cy-h*.62,w*.12,h*.2);
  return
 }
 // Rosto: escuro de dia, aceso (vela tremendo) à noite.
 if(estilo!=='pixel')epocaBrilho(g,x,cy,s*(1.3+noite*1.6),'rgba(255,150,40,.9)',noite*.55);
 g.fillStyle=noite>.1?`rgb(255,${200+round(40*sin(t*7+i))},80)`:'#4a1d06';
 const olho=(ox)=>{g.beginPath();g.moveTo(x+ox*w-w*.1,cy-h*.02);g.lineTo(x+ox*w+w*.1,cy-h*.02);g.lineTo(x+ox*w,cy-h*.22);g.closePath();g.fill()};
 olho(-.2);olho(.2);
 g.beginPath();g.moveTo(x-w*.3,cy+h*.1);for(let j=0;j<=6;j++)g.lineTo(x-w*.3+j*w*.1,cy+h*(j%2?.2:.12));g.lineTo(x+w*.3,cy+h*.1);g.quadraticCurveTo(x,cy+h*.36,x-w*.3,cy+h*.1);g.fill()
}
function epocaMorcego(g,estilo,x,y,s,bate,dir,noite){
 const cor=estilo==='3d'?'#1d1330':'#20152e',asa=bate*.55;
 g.save();g.translate(x,y);g.scale(dir,1);
 g.beginPath();
 g.moveTo(0,0);
 g.quadraticCurveTo(-s*.5,-s*(.35+asa),-s*1.15,-s*(.1+asa*.9));
 g.quadraticCurveTo(-s*.85,s*.05,-s*.75,s*.18);g.quadraticCurveTo(-s*.55,s*.02,-s*.35,s*.2);g.quadraticCurveTo(-s*.2,s*.05,0,s*.22);
 g.quadraticCurveTo(s*.2,s*.05,s*.35,s*.2);g.quadraticCurveTo(s*.55,s*.02,s*.75,s*.18);g.quadraticCurveTo(s*.85,s*.05,s*1.15,-s*(.1+asa*.9));
 g.quadraticCurveTo(s*.5,-s*(.35+asa),0,0);g.closePath();
 g.fillStyle=cor;g.fill();
 if(estilo==='cartoon'){g.strokeStyle='#8a6cff';g.lineWidth=1;g.stroke()}
 g.beginPath();g.ellipse(0,s*.05,s*.2,s*.26,0,0,PI*2);g.fill();
 g.beginPath();g.moveTo(-s*.15,-s*.12);g.lineTo(-s*.1,-s*.32);g.lineTo(-s*.03,-s*.15);g.moveTo(s*.15,-s*.12);g.lineTo(s*.1,-s*.32);g.lineTo(s*.03,-s*.15);g.fill();
 g.fillStyle=noite>.3?'#ffdd55':'#ff5a5a';g.fillRect(-s*.1,-s*.02,s*.06,s*.06);g.fillRect(s*.04,-s*.02,s*.06,s*.06);
 g.restore()
}
// ---------- chapéus nos robôs ----------
function epocaChapeus(k,tipo){
 const {g,estilo,u}=k;if(u<11)return;
 for(const r of characters){
  if(r.last?.hidden||!r.point||!r.label)continue;
  if(tipo==='bruxa'&&r.id%2)continue;
  const a=screen(r.point,viewM,sw,sh),b=screen(r.label,viewM,sw,sh);
  if(!epocaNaTela(b,30))continue;
  const x=lerp(b[0],a[0],EPOCA_CABECA[0]),y=lerp(b[1],a[1],EPOCA_CABECA[1]),s=u*EPOCA_CABECA[2]*(r.last?.size||1);
  if(tipo==='gorro')epocaGorro(g,estilo,x,y,s,u);else epocaBruxa(g,estilo,x,y,s,u)
 }
}
// Onde fica o alto da cabeça entre o rótulo (0) e o corpo (1), e o tamanho do chapéu em unidades do mundo.
// Nos 2D (pixel e Cartoon) o rótulo fica logo acima da cabeça grande: a aba vai a .16 (borda de cima da cabeça)
// e o chapéu é maior, do tamanho da cabeça (dono, 22/12: em .28 a touca caía na cara). O 3D já estava certo.
const EPOCA_CABECA=isPixel?[.16,.16,.7]:[.3,.3,.62];
function epocaGorro(g,estilo,x,y,s,u){
 const w=s,h=s*.9;
 g.beginPath();g.moveTo(x-w*.5,y);g.quadraticCurveTo(x-w*.1,y-h*1.15,x+w*.55,y-h*.75);g.quadraticCurveTo(x+w*.2,y-h*.55,x+w*.5,y);g.closePath();
 g.fillStyle=epocaVolume(g,estilo,x-w*.5,x+w*.5,'#ff6b6b','#e0202e','#8f0f18');if(estilo==='pixel')g.fillStyle='#e0202e';
 g.fill();epocaContorno(g,estilo,u,.6);
 g.fillStyle='#ffffff';
 if(estilo==='pixel'){g.fillRect(x-w*.58,y-h*.12,w*1.16,h*.24);g.fillRect(x+w*.45,y-h*.9,w*.24,w*.24)}
 else{
  g.beginPath();g.ellipse(x,y,w*.6,h*.15,0,0,PI*2);g.fill();epocaContorno(g,estilo,u,.6);
  g.beginPath();g.arc(x+w*.57,y-h*.78,w*.14,0,PI*2);g.fill();epocaContorno(g,estilo,u,.6)
 }
}
function epocaBruxa(g,estilo,x,y,s,u){
 const w=s*1.05,h=s*1.1;
 g.fillStyle=estilo==='3d'?epocaVolume(g,estilo,x-w*.7,x+w*.7,'#5a3c86','#2e1d4a','#140b22'):'#2e1d4a';
 g.beginPath();g.ellipse(x,y,w*.72,h*.13,0,0,PI*2);g.fill();epocaContorno(g,estilo,u,.6);
 g.beginPath();g.moveTo(x-w*.36,y-h*.04);g.lineTo(x+w*.06,y-h*1.05);g.quadraticCurveTo(x+w*.2,y-h*.9,x+w*.38,y-h*.98);g.quadraticCurveTo(x+w*.2,y-h*.7,x+w*.36,y-h*.04);g.closePath();
 g.fill();epocaContorno(g,estilo,u,.6);
 g.fillStyle='#ff8a1f';g.fillRect(x-w*.33,y-h*.26,w*.66,h*.12)
}
/** Liga o tema de época: 'nenhum', 'natal' ou 'halloween' (aceita também 'none' e 'christmas'). */
function epocaTrocar(nome){
 const e=epocaNormal(nome);if(!e)return false;
 epocaAtual=e;needsPaint=true;return true
}
// Desenha logo depois dos nomes, no mesmo quadro da cidade (a decoração não fica um quadro atrasada na câmera).
const epocaRotulos=updateLabels;
updateLabels=function(){epocaRotulos();try{epocaDesenhar()}catch(err){console.error(err);epocaAtual='nenhum'}};
