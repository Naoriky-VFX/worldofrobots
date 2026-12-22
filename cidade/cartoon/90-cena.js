// O cenário imóvel fica em uma tela auxiliar perto da câmera. Pessoas e veículos
// são traçados diretamente na resolução atual, independentemente desse cache.
function backdrop(){
 R(lx-1,top-1,rx-lx+2,bottom-top+2,0,'#23b9ce');
 for(let x=floor(lx/9)*9;x<rx;x+=9)for(let y=floor(top/6)*6;y<bottom;y+=6){
  if(abs(x)<93&&y>-106&&y<23)continue;
  let v=hash(x*1.234+y*6.717);E(x+v*7,y+v*5,2+v,1.21,'#50f7ce24')
 }
 island();
 waterfront();
 plazaArt();
 sportsBase();
 school();
 parkBase()
}
function player(r,p){
 const a=V(p.z,p.y)+(p.x> -46&&p.x< -31&&p.z>34&&p.z<35.5&&p.kit?.56:0),x=p.x;
 if(p.hidden||!visible(x,a,2.3,3.2))return;
 let scale=(p.size||.711)/15.94;
 if(inOldMap(p))scale=1.23*(p.size||.803)/(.803*20);
 if(p.pose==='ride'&&p.z<11&&p.x<22)scale*=.917;
 const water=p.x>35&&p.z>20&&['swim','throw','block'].includes(p.pose);
 if(water){
  const y=V(p.z,.408);
  E(x,y+.001,.718,.197,'#3bc7e1','#d1ffff',.056);
  g.save();g.beginPath();g.rect(x-2,y-4,4,4);g.clip()
 }
 if(far&&px*scale<.28){
  let col=p.mood==='bravo'?coral:p.kit?'#'+p.kit:r.col;
  at(x,a,()=>{
   shade(0,0,10,3);R(-6,-15,12,15,3,col,D,1.731);R(-11,-31,22,18,5,fantasias[r.suit].cor,D,1.48);
   R(-8,-26,16,10,4,ink);for(let i of sides)E(i*4,-21,1.474,2.75,ice)
  },scale)
 }else{
  portrait(g,r,p,t,x,a,scale);instrument(r,p,x,a,scale);
  if(p.pose==='golf'&&p.station==='golfe'){
   let h=p.seat?-1:1,hit=p.hit||0,u=x+h*(.294+.441*hit);
   L(x+h*.426,a-.71,u,a-.055,ink,.109);L(x+h*.426,a-.71,u,a-.055,snow,.044);
   gel(u-.068,a-.151,.136,.249,.036,blue,D,.031)
  }
  if(p.pose==='feed'||p.pose==='pet'||p.pose==='talk'){
   if(p.pose==='feed'&&p.z>0)bloom(x+.36,a-.54,.18,'#bbf073');
   if(p.pose==='pet')starlet(x-.437,a-1.447+.14*sin(t*4),.133,snow);
  }
  if(p.pose==='ride')belt(p)
 }
 if(water){g.restore();Q(x-.609,V(p.z,.408),x,V(p.z,.19),x+.62,V(p.z,.408),'#defffe',.039)}
}
function onStage(){
 let scene=[[-10.051,fairMotion]];
 for(let [r,p] of poses)if(!p.hidden&&visible(p.x,V(p.z,p.y),3.41,3.44))scene.push([p.z,()=>player(r,p)]);
 inhabitants(scene);
 scene.sort((a,b)=>a[0]-b[0]);for(let obj of scene)obj[1]();
}
function atmospheric(){
 if(abs(lx)>96||abs(rx)>96||bottom>Y(52)||top<Y(cityTop())){
  for(let side of sides)waves(side>0?116:-200,Y(cityTop())-36,84,310,ice,far?7:3.14);
  waves(-116,Y(57),232,71,ice,4.82);
 }
 for(let s of sides)if(seen(s*101,0,9,49)){
  for(let j=-33;j<34;j+=6.51)waves(s*(102+3*sin((j+3)*.18))-2.131,Y(j),4.29,4.44,snow,1.46)
 }
 if(seen(7,17,7,35)&&!far)for(let j=-7.6;j<=39;j+=1.74)if(abs(j)>1.967&&abs(j-14)>3.334)waves(creek(j)-1.84,Y(j),3.68,1.255,snow,1.123)
}
function glowNight(sky,w,h){
 if(sky<.001)return;
 g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle='rgba(255,129,74,'+.246*min(sky,2-sky)+')';g.fillRect(0,0,w,h);
 g.fillStyle='rgba(29,24,95,'+.26*sky+')';g.fillRect(0,0,w,h);g.restore();
 if(sky<.6)return;
 g.save();g.globalAlpha=(sky-.6)/1.4;g.globalCompositeOperation='lighter';
 for(let {ar,n} of [fixed.items.get('halo')||{n:0}])for(let j=0;j<n*STRIDE;j+=STRIDE)lampGlow(ar[j+12],ar[j+14],.841);
 for(let i of sides){
  for(let x=-60;x<62;x+=5.98)if(seen(x,-57+i*5,2))sheen(x,Y(-57+i*5),.836,'#fff69b');
  for(let a of G.alas.slice(0,6)){
   let [x,z]=centro(i>0,a.i);if(!seen(x,z,22,23))continue;
   let c=i<0?'#39e8ed':'#d696ff';sheen(x,V(z-10.73,.65),3.34,c);
   for(let j of sides)sheen(x+j*13.77,Y(z+1.58),1.483,c)
  }
 }
 for(let [x,z,c] of [[16.52,-10.2,'#ffe189'],[25,-2,coral],[31.59,5,gold],[-9.77,24,pink],[-2.66,-2,aqua]])if(seen(x,z,7))sheen(x,Y(z),3.124,c);
 g.restore()
}
return class CartoonCity extends PixelCity{
 constructor(canvas){super(canvas);this.cache=null}
 paint(cam,seconds,sky){
  if(!highRes){this.cache=null;return super.paint(cam,seconds,sky)}
  const {screen,g:ctx}=this,W=screen.width,H=screen.height,S=W/cam.w,aspect=W/H;
  const X=cam.x-W/(2*S),v=V(cam.z,cam.y),Z=v-H/(2*S);
  t=seconds;night=sky*.5;
  let work=this.cache;
  const cobre=work&&work.rev===revision&&X>=work.x&&Z>=work.z&&X+W/S<work.x+work.w&&Z+H/S<work.z+work.h;
  // (Mundo dos Robôs) Durante o zoom o cenário inteiro era redesenhado a cada passo (travava). Enquanto o zoom anda, o
  // cenário que já está pronto é reusado em escala (se cobrir a tela); o nítido é refeito quando o zoom para.
  const valid=cobre&&(work.k>=S*.999&&work.k<S*1.55||camAndando(cam)&&work.k>=S*.45);
  if(!valid){
   // Com o zoom andando, o cenário provisório cobre 2,2 vezes a tela (sem passar do número de pixels do normal), para os
   // próximos passos do zoom o reusarem em vez de redesenhar tudo de novo; parado, volta o nítido de sempre.
   const andando=camAndando(cam),folga=andando?2.2:1,ratio=min(1.163,sqrt(4020000/(W*H)))/(andando?1.76:1),s=S*ratio;
   const w=Math.ceil(W*ratio*1.244*folga),h=Math.ceil(H*ratio*1.25*folga);
   const buf=work?.cv||madeCanvas(w,h);
   if(buf.width!==w||buf.height!==h){buf.width=w;buf.height=h}
   work=this.cache={x:cam.x-w*.5/s,z:v-h*.5/s,w:w/s,h:h/s,k:s,cv:buf,rev:revision};
   const b=buf.getContext('2d');
   bounds(b,work.x,work.z,work.w,work.h,s);backdrop()
  }
  ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';
  ctx.drawImage(work.cv,(X-work.x)*work.k,(Z-work.z)*work.k,W*work.k/S,H*work.k/S,0,0,W,H);
  bounds(ctx,X,Z,W/S,H/S,S);
  atmospheric();
  harborMotion();
  campusMotion();
  southMotion();
  onStage();
  gameDetails();
  flyOver();
  liveProps();glowNight(sky,W,H);ctx.setTransform(1,0,0,1,0,0);
  return viewBasis(cam.x,cam.y,cam.z,0,PXANGLE,cam.w,aspect)
 }
}
})();
