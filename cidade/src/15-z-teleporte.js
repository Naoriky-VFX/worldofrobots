// (Mundo dos Robôs · Claudinho, 22/12/2026) Desenho do teleporte (a regra e as fases ficam em 10-z-teleporte.js).
// Uma camada transparente por cima do mapa, a mesma para os 3 temas, com a mesma conta de tela dos nomes
// (screen + viewM): acompanha zoom, arrasto e a câmera do 3D. O efeito tem cara de robô, na cor de cada um:
//   'chama'  anel holográfico subindo e descendo pelo corpo (escaneando) e um "!" piscando;
//   'sai'    feixe vertical da cor dele, linhas de varredura, o corpo vira 0 e 1 que sobem para o céu;
//   'chega'  raio caindo do céu na mesa, onda de choque no chão, os 0/1 descem e um flash em estrela na montagem.
const teleCamada=document.createElement('canvas');
teleCamada.setAttribute('aria-hidden','true');
teleCamada.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none';
screenEl.insertAdjacentElement('afterend',teleCamada);
let teleSujo=false;
function teleCor(r){
 const h=String(r.col||'').replace('#','');
 // A cor do robô clareada e puxada para o ciano do teleporte (cor escura também brilha).
 if(/^[0-9a-f]{6}$/i.test(h)){const n=parseInt(h,16),luz=[120,240,255];return [n>>16&255,n>>8&255,n&255].map((v,i)=>round(v*.6+luz[i]*.4))}
 return [90,235,255]
}
const teleRgba=(c,a)=>'rgba('+c[0]+','+c[1]+','+c[2]+','+max(0,min(1,a)).toFixed(3)+')';
function teleDesenhar(){
 const lista=characters.filter(r=>r.last?.tele&&!r.last.hidden);
 if(!lista.length&&!teleSujo)return;
 const dpr=min(window.devicePixelRatio||1,2),W=round(sw*dpr),H=round(sh*dpr);
 if(teleCamada.width!==W||teleCamada.height!==H){teleCamada.width=W;teleCamada.height=H}
 const c=teleCamada.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
 teleSujo=lista.length>0;if(!teleSujo)return;
 c.setTransform(dpr,0,0,dpr,0,0);
 const fonte=n=>'700 '+round(n)+'px ui-monospace,Consolas,monospace';
 for(const r of lista){
  const p=r.last,{fase,k}=p.tele,cor=teleCor(r),branco=[235,255,255];
  const [x,y]=screen([p.x,p.y,p.z],viewM,sw,sh),[,yTopo]=screen([p.x,p.y+2.2,p.z],viewM,sw,sh);
  const alto=max(16,y-yTopo),largo=alto*.5;
  if(x<-alto*2||x>sw+alto*2||y<-alto*3||y>sh+alto*2)continue;
  const semente=r.id*7.13;
  c.globalCompositeOperation='lighter';
  if(fase==='chama'){
   // Anel holográfico escaneando o corpo, de baixo para cima e de volta (2 passadas), mais as linhas de varredura.
   const passada=(k*2)%1,subindo=floor(k*2)%2===0,h=subindo?passada:1-passada,ya=y-h*alto*1.05,forca=.55+.45*sin(k*PI);
   c.strokeStyle=teleRgba(cor,.95*forca);c.lineWidth=max(1.5,alto*.045);
   c.beginPath();c.ellipse(x,ya,largo*.85,largo*.27,0,0,PI*2);c.stroke();
   c.fillStyle=teleRgba(cor,.18*forca);c.beginPath();c.ellipse(x,ya,largo*.85,largo*.27,0,0,PI*2);c.fill();
   for(let i=0;i<6;i++){const yy=y-alto*(i+.5)/6;c.fillStyle=teleRgba(cor,.12*forca);c.fillRect(x-largo*.55,yy,largo*1.1,max(1,alto*.02))}
   // Base de luz no chão.
   const base=c.createRadialGradient(x,y,0,x,y,largo*1.2);base.addColorStop(0,teleRgba(cor,.45*k));base.addColorStop(1,teleRgba(cor,0));
   c.fillStyle=base;c.beginPath();c.ellipse(x,y,largo*1.2,largo*.38,0,0,PI*2);c.fill();
   // "!" de alerta piscando em cima.
   c.globalCompositeOperation='source-over';
   if(floor(k*8)%2===0){c.font=fonte(alto*.42);c.textAlign='center';c.fillStyle='#ffe066';c.strokeStyle='#3a1d00';c.lineWidth=max(2,alto*.05);
    c.strokeText('!',x+largo*.75,y-alto*1.25);c.fillText('!',x+largo*.75,y-alto*1.25)}
  }else if(fase==='sai'){
   // Feixe da cor dele, afinando no fim, com núcleo branco.
   const forca=sin(min(1,k*1.25)*PI*.5+.2)*(1-max(0,k-.75)*4),topo=-20,larg=largo*(1-.65*k);
   const feixe=c.createLinearGradient(0,topo,0,y);
   feixe.addColorStop(0,teleRgba(cor,0));feixe.addColorStop(.7,teleRgba(cor,.5*forca));feixe.addColorStop(1,teleRgba(branco,.9*forca));
   c.fillStyle=feixe;c.fillRect(x-larg,topo,larg*2,y-topo);
   c.fillStyle=teleRgba(branco,.85*forca);c.fillRect(x-larg*.18,topo,larg*.36,y-topo);
   // Linhas de varredura atravessando o corpo.
   for(let i=0;i<5;i++){const yy=y-alto*ciclo(k*3+i/5,1)*1.1;c.fillStyle=teleRgba(branco,.6*forca);c.fillRect(x-largo*.7,yy,largo*1.4,max(1,alto*.025))}
   // O corpo vira 0 e 1 que sobem.
   c.font=fonte(max(8,alto*.2));c.textAlign='center';
   for(let i=0;i<16;i++){
    const s=sat(k*1.4-i*.035),lado=sin(semente+i*2.17)*largo*.8,yy=y-alto*(.2+.8*((i*.37)%1))-s*alto*3.2;
    c.fillStyle=teleRgba(i%4?cor:branco,(1-s)*.95*(s>0?1:0));c.fillText(i%2?'1':'0',x+lado*(1-s*.3),yy)
   }
  }else{
   // Raio caindo do céu (primeiro terço), depois a onda de choque e a montagem.
   const cai=sat(k/.3),forca=k<.3?1:1-sat((k-.3)/.7),topo=-20,ponta=topo+(y-topo)*cai;
   const raio=c.createLinearGradient(0,topo,0,ponta);
   raio.addColorStop(0,teleRgba(cor,0));raio.addColorStop(.8,teleRgba(cor,.6*forca));raio.addColorStop(1,teleRgba(branco,forca));
   c.fillStyle=raio;c.fillRect(x-largo*.5,topo,largo,ponta-topo);
   c.fillStyle=teleRgba(branco,forca);c.fillRect(x-largo*.1,topo,largo*.2,ponta-topo);
   if(k>=.28){
    const o=sat((k-.28)/.6);
    for(const [atraso,mult] of [[0,1],[.18,.7]]){const oo=sat(o-atraso);if(oo<=0)continue;
     c.strokeStyle=teleRgba(cor,(1-oo)*.95);c.lineWidth=max(1.5,alto*.06*(1-oo));
     c.beginPath();c.ellipse(x,y,largo*(.3+oo*2.2*mult),largo*(.1+oo*.7*mult),0,0,PI*2);c.stroke()}
    // Os 0/1 descendo e se juntando no corpo.
    c.font=fonte(max(8,alto*.2));c.textAlign='center';
    for(let i=0;i<12;i++){const s=sat(o*1.3-i*.03),lado=sin(semente+i*1.91)*largo*(1.6-s*1.4),yy=y-alto*(2.8-s*2.3)*((i*.41)%1+.3);
     c.fillStyle=teleRgba(i%3?cor:branco,(1-s)*.9);c.fillText(i%2?'0':'1',x+lado,yy)}
   }
   // Flash em estrela quando ele termina de se montar.
   if(k>.55&&k<.95){const f=sin((k-.55)/.4*PI),cx=x,cy=y-alto*.55,R=alto*.9*f;
    c.fillStyle=teleRgba(branco,.8*f);c.beginPath();
    for(let i=0;i<8;i++){const a=i*PI/4,rr=i%2?R*.22:R;c.lineTo(cx+cos(a)*rr,cy+sin(a)*rr)}c.closePath();c.fill()}
  }
 }
 c.globalCompositeOperation='source-over'
}
{
 const rotulos=updateLabels;
 updateLabels=function(){rotulos();try{teleDesenhar()}catch(e){teleSujo=false}}
}
