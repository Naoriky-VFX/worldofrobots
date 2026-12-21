// Camada gráfica da terceira edição. A simulação e as coordenadas pertencem ao HTML de origem.
const CartoonCity=(()=>{
 const D='#232044',plum='#512e58',snow='#fff9e8',gold='#ffbf37',coral='#ff506d',sea='#00beb8',aqua='#66ffe8',pink='#f568a8',blue='#4898ff',ice='#cbfcff',grape='#7150c9',lilac='#ab91ff',nut='#744450',leaf='#24594b',ink='#151733';
 const sweets=[coral,blue,gold,'#25c9a5',pink,grape,'#b3dd3a','#ff883d'];
 const Y=z=>z*pyS,V=(z,y=0)=>z*pyS-y*pyC;
 const hash=n=>{let k=sin(n*172.897+78.31)*4351.722;return k-floor(k)};
 const hexa=x=>typeof x==='string'&&x[0]!=='#'?'#'+x:x;
 let g,lx,rx,top,bottom,px,far,fine,t,night,deskTime;
 const visible=(x,y,w=4,h=w)=>x+w>=lx&&y+h>=top&&x-w<rx&&y-h<bottom;
 const seen=(x,z,w=4,d=w*1.23)=>visible(x,Y(z),w,d*pyS);
 function bounds(c,x,y,w,h,u){
  g=c;lx=x;rx=x+w;top=y;bottom=y+h;px=u;far=u<8;fine=u>21;
  g.setTransform(u,0,0,u,-x*u,-y*u);g.lineJoin='round';g.lineCap='round'
 }
 function finish(c,b,w){
  if(c){g.fillStyle=c;g.fill()}if(b&&w>0){g.strokeStyle=b;g.lineWidth=w;g.stroke()}
 }
 function R(x,y,w,h,r,c,b=null,d=.056){g.beginPath();g.roundRect(x,y,w,h,min(r,abs(w)/2,abs(h)/2));finish(c,b,d)}
 function E(x,y,a,b,c,s=null,d=.056,an=0){g.beginPath();g.ellipse(x,y,abs(a),abs(b),an,0,TAU);finish(c,s,d)}
 function poly(pts,c,b=null,w=.06,close=true){g.beginPath();for(let j=0;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1]);if(close)g.closePath();finish(c,b,w)}
 function chain2(pts,c,w=.06){poly(pts,null,c,w,false)}
 function L(x,y,u,v,c,w=.06){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);finish(null,c,w)}
 function Q(x,y,u,v,a,b,c,w=.06){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(u,v,a,b);finish(null,c,w)}
 function at(x,y,fn,s=1,r=0,sy=s){g.save();g.translate(x,y);if(r)g.rotate(r);if(s!==1||sy!==1)g.scale(s,sy);fn();g.restore()}
 function land(x,z,fn,s=1,h=0){at(x,V(z,h),fn,s)}
 function mask(x,y,w,h,r,fn){g.save();g.beginPath();g.roundRect(x,y,w,h,r);g.clip();fn();g.restore()}
 function grad(y,h,...cs){let a=g.createLinearGradient(0,y,0,y+h);cs.forEach((c,i)=>a.addColorStop(i/(cs.length-1),c));return a}
 function gel(x,y,w,h,r,c,b=D,d=.062){
  if(far){R(x,y,w,h,r,c,b,d);return}
  R(x,y,w,h,r,grad(y,h,mix2(c,'#ffffff',.37),c,c,mix2(c,'#282051',.37)),b,d);
  if(w>r*2.3&&h>.19)L(x+r,y+min(r,h*.19),x+w-r,y+min(r,h*.19),'#ffffff83',min(d*.71,.063))
 }
 function orb2(x,y,w,h,c,b=D,d=.056,rot=0){
  E(x,y,w,h,far?c:grad(y-h,h*2,mix2(c,'#ffffff',.39),c,c,mix2(c,plum,.29)),b,d,rot);
  if(!far)E(x-w*.32,y-h*.53,.29*w,h*.154,'#ffffffa5',null,0,-.36)
 }
 function print(s,x,y,h,c=snow,w=60,b=null){
  if(px*h<2.3)return;
  g.save();g.translate(x,y);g.scale(h/64,h/64);
  g.textAlign='center';g.textBaseline='middle';g.font='900 64px "Arial Rounded MT Bold","Trebuchet MS","DejaVu Sans",sans-serif';
  if(b){g.strokeStyle=b;g.lineWidth=8;g.strokeText(s,0,0,w*64/h)}
  g.fillStyle=c;g.fillText(s,0,0,w*64/h);g.restore()
 }
 function badge(s,x,y,w,h,c=D,f=snow){
  R(x-w/2,y-h*.41,w,h,h*.38,'#25152c4a');
  gel(x-w/2,y-h*.5,w,h,h*.36,c,ink,h*.065);
  R(x-w/2+h*.076,y-h*.42,w-h*.152,h*.84,h*.27,null,'#ffffff67',h*.034);
  print(s,x,y+h*.025,h*.526,f,w-h*.487,ink)
 }
 function starlet(x,y,r,c='#fffdeb',b=null,n=4){
  let p=[];for(let i=0;i<n*2;i++){let a=PI*i/n,k=i%2?r*.41:r;p.push(x+sin(a)*k,y-cos(a)*k)}
  poly(p,c,b,.054*r)
 }
 function sheen(x,y,r,c){
  const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c+'aa');a.addColorStop(.48,c+'37');a.addColorStop(1,c+'00');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function shade(x,y,w,h){E(x+.09,y+.037,w,h,'#32305533')}
 function emblem(x,y,s=1,c=snow,ears=false){
  at(x,y,()=>{
   if(ears)for(let i of sides){orb2(.35*i,-.56,.164,.459,c,D,.066,.095*i);E(i*.36,-.62,.075,.28,'#ffabb5')}
   else {L(0,-.36,0,-.673,D,.071);E(0,-.682,.12,.12,gold,D,.059)}
   for(let i of sides)gel(i*.641-.092,-.16,.184,.32,.074,coral,D,.055);
   gel(-.644,-.464,1.288,.94,.251,c,D,.068);
   R(-.504,-.264,1.008,.617,.215,grad(-.27,.63,'#3c547e',ink),D,.064);
   for(let i of sides){E(i*.233,.017,.056,.114,ice);E(i*.35,.158,.067,.03,'#ff8fa2')}
   Q(-.072,.115,0,.199,.072,.115,ice,.034)
  },s)
 }
 function paving(x,z,w,d,c='#ffe5ad',r=.72,mode=0,b='#bc7760'){
  if(!seen(x,z,w/2+1,d/2+1))return;
  const left=x-w/2,y=Y(z-d/2),h=d*pyS;
  R(left,y+.12,w,h,r,b,D,.058);
  R(left,y,w,h,r,c,b,.048);
  if(far)return;
  const a=mode===1?1.3:mode===2?2.76:1.36,q=mode===1?.907:mode===2?.474:.585;
  mask(left,y,w,h,r,()=>{
   g.beginPath();
   for(let i=max(0,floor((top-y)/q));i<min(h/q,(bottom-y)/q+1);i++){
    let yy=y+i*q;g.moveTo(max(lx,left),yy);g.lineTo(min(rx,left+w),yy);
    let offset=mode===1?0:i%2*a/2;
    for(let j=max(0,floor((lx-left)/a));j<(min(rx,left+w)-left)/a+1;j++){
     let xx=left+j*a+offset;g.moveTo(xx,yy);g.lineTo(xx,yy+q)
    }
   }
   finish(null,mode===1?'#30356724':'#9f65523a',.035);
   if(fine){g.translate(.022,.032);finish(null,'#ffffff50',.018)}
  })
 }
 const freq=(key,def=0)=>{let q=sessions.find(s=>s.kind===key);return q&&q.time>=0?q.time:def};
 const feed={};
 function record(name,fn){return function(...args){if(batch===live)(feed[name]??=[]).push(args);return fn(...args)}}
 // Recolhe a fase exata do veículo, a porta e os peixes no mesmo quadro do simulador.
 const prior=animate;
 animate=function(time){for(let k in feed)feed[k].length=0;return prior(time)};
 animal=record('pet',animal);ship=record('boat',ship);vehicleBody=record('car',vehicleBody);
 peixe=record('peixe',peixe);airplane=record('plane',airplane);
 const oldRod=rod;
 rod=function(a,b,r,...args){if(batch===live&&abs(a[0])>95&&abs(a[0])<103&&a[2]>-6&&a[2]<9&&(r===.044||r===.014))(feed.lines??=[]).push([a,b,r]);return oldRod(a,b,r,...args)};
 function waves(x,y,w,h,c='#cfffff',step=1.6){
  let l=max(0,floor((lx-x)/step)),k=max(0,floor((top-y)/(.58*step)));
  for(let i=l;i<(min(rx,x+w)-x)/step;i++)for(let j=k;j<(min(bottom,y+h)-y)/(.58*step);j++){
   let r=hash(i*24.937+j*56.4+9.1);
   if(r<.48)continue;
   let u=x+(i+.12+r*.63)*step,v=y+(j+.31+.24*sin(t*1.26+23*r))*step*.58;
   if(r>.945){starlet(u,v,step*(.039+.037*sin(t*2.6+i)),snow);continue}
   let len=step*r*.28;
   L(u,v,u+len,v,c+'82',step*.025);
   if(r>.821)L(u+len*.44,v+.061*step,u+len*.92,v+.061*step,c+'a0',step*.016)
  }
 }
 function lake(x,z,w,d,r){
  let y=Y(z),h=d*pyS;
  R(x-w/2-.134,y-h/2-.134,w+.268,h+.268,r+.1,'#d8fabc','#438382',.051);
  R(x-w/2,y-h/2,w,h,r,grad(y-h*.5,h,'#0992be','#1acca8','#6ee9d6'),'#316384',.069);
  R(x-w/2+.143,y-h/2+.163,w-.286,h-.306,r*.89,null,'#c5ffeb',.096)
 }

