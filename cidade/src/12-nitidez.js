// A posição é da mesma matriz de jogo que o 3D utiliza. Não projetamos uma
// segunda trajetória. O traço acompanha a densidade da tela e a rotação da bola.
function bolaNitida(c,x,y,r,sport=0,ang=0,col=null){
 if(r<=.01)return;
 c.save();c.translate(x,y);c.scale(r,r);c.rotate(ang);
 const disc=(u,v,d,k)=>{c.fillStyle=k;c.beginPath();c.arc(u,v,d,0,TAU);c.fill()};
 const a=c.createRadialGradient(-.34,-.44,.06,0,0,1);
 a.addColorStop(0,'#ffffff');a.addColorStop(.68,'#fffdf1');a.addColorStop(1,'#adc4df');
 disc(0,0,1,col||a);if(col)disc(-.24,-.32,.214,"#ffffff89");c.strokeStyle='#293055';c.lineWidth=min(.23,max(.064,.87/r));c.stroke();c.clip();
 if(sport===1){
  for(let j=0;j<6;j++){
   let u=j*TAU/5,d=j===5?0:.981;
   c.beginPath();for(let k=0;k<5;k++){let v=k*TAU/5+u;c.lineTo(d*cos(u)+.336*cos(v),d*sin(u)+.336*sin(v))}
   c.fillStyle='#202542';c.fill();
   if(j!==5){c.beginPath();c.moveTo(.254*cos(u),.254*sin(u));c.lineTo(.97*cos(u),.97*sin(u));c.strokeStyle='#313c5266';c.lineWidth=.05;c.stroke()}
  }
 }else if(sport===2)for(let j=0;j<3;j++){
  c.rotate(TAU/3);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.236,-.68,1.233,-.636);c.strokeStyle=j===2?'#218bd9':'#ffba14';c.lineWidth=.316;c.stroke()
 }
 c.restore()
}
function bolasDeCampo(g,cam,W,H){
 const f=W/cam.w;if(!highRes||f<3.6||cam.z-H/f>38||cam.z+H/f<18)return;
 for(let kind of ['orb','gem','pearl']){
  const item=live.items.get(kind);if(!item)continue;
  const {ar:a,n}=item;
  for(let i=0;i<n*STRIDE;i+=STRIDE){
   const x=a[i+12],y=a[i+13],z=a[i+14];if(z<21||z>34||x>23||x< -61)continue;
   const r=hypot(a[i],a[i+1],a[i+2]);
   const soccer=x< -46&&abs(z-Campo.z)<5&&abs(r-Campo.raio)<.00015,field=soccer||x>=-46&&x< -31&&abs(r-.219)<.00015,ping=x> -24&&x< -15&&abs(z-28.76)<1.8&&abs(r-.079)<.0001&&a[i+15]===LAMP;
   const golf=x>=15&&x<=22.3&&r<=.1221&&y<.413&&abs(y-.037-.375*r/.122)<.0003;
   if(!field&&!ping&&!golf)continue;
   const u=W/2+(x-cam.x)*f,v=H/2+((z-cam.z)*pyS-(y-cam.y)*pyC)*f;
   if(u< -r*f||u>W+r*f||v< -r*f||v>H+r*f)continue;
   const rad=field?max(1.41,(soccer?.178:.252)*f):ping?max(1.245,r*f):r*max(13,f);
   bolaNitida(g,u,v,rad,field?(x<-46?1:2):0,atan2(a[i+1],a[i]))
  }
 }
}
