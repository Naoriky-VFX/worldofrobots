// Coordenadas em metros da maquete. Y é a altura e +Z aponta para a orla.
const PI=Math.PI,TAU=2*PI,{sin,cos,sqrt,abs,min,max,floor,round,hypot,pow,atan2}=Math;
const sat=(v,a=0,b=1)=>min(b,max(a,v)), lerp=(a,b,k)=>a+(b-a)*k, ease=k=>k*k*(3-2*k);
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>mul(a,1/(hypot(...a)||1)), lerp3=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
let seed=84726;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const rand=(a,b)=>a+(b-a)*random(),pick=L=>L[floor(random()*L.length)];
const colors=new Map;
function color(hex){
 if(typeof hex!=='string')return hex;
 if(colors.has(hex))return colors.get(hex);
 const n=parseInt(hex.replace('#',''),16),v=[(n>>16)/255,((n>>8)&255)/255,(n&255)/255];
 colors.set(hex,v);return v;
}
const tint=(c,b,k)=>lerp3(color(c),color(b),k);
const WHITE='fff8e8',ICE='ecfaff',DARK='18233e',STEEL='60799a',GOLD='ffb51e',MINT='51ffe7',PINK='ff4f85',CORAL='f74650',BLUE='2485ec',VIOLET='8644d0',WALNUT='84452e',WOOD='d57b37',LEMON='ffdc40';
// Índices de material compartilhados com o sombreador.
const PAINT=0,LAWN=1,WOODMAT=2,STONE=3,GLASS=4,SEA=5,WATER=6,LAMP=7,NEON=8,STICKER=9,SOFT=10,METAL=11,LEAF=12,PITCH=13,GLOW=14,FOAM=15,WINDOW=16,TILE=17,GRASS=18;
const UP=[0,1,0],RIGHT=[1,0,0],FRONT=[0,0,1],ZERO=[0,0,0];
function createMeshes(){
 const out={};
 let V=[],I=[];
 function save(name){out[name]={v:new Float32Array(V),i:new Uint16Array(I)};V=[];I=[]}
 function grid(nx,ny,fn){
  const k=V.length/8;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const [p,n,uv]=fn(i/nx,j/ny,i,j);
   V.push(...p,...n,...(uv||[i/nx,j/ny]));
   if(i<nx&&j<ny){let a=k+j*(nx+1)+i,b=a+nx+1;I.push(a,a+1,b,b,a+1,b+1)}
  }
 }
 for(const [name,ns,nt] of [['orb',20,14],['gem',10,7],['pearl',7,5],['dome',44,22]]){
  grid(ns,nt,(u,v)=>{
   const b=(name==='dome'?v*.5:v-.5)*PI,a=u*TAU,n=[cos(b)*sin(a),sin(b),cos(b)*cos(a)];
   return [n,n];
  });save(name);
 }
 for(const [kind,n] of [['box',0],['bevel',1],['smooth',3]]){
  const len=n*2+1;
  for(let face=0;face<6;face++)grid(len,len,(_,__,i,j)=>{
   const a=face%3,b=(a+1)%3,c=(a+2)%3,side=face>=3?-1:1;
   const p=[0,0,0],q=[0,0,0];
   p[a]=q[a]=side;p[b]=(i<=n?-1:1)*side;p[c]=j<=n?-1:1;
   if(n){q[b]=side*(i<=n?i/n-1:(i-n-1)/n);q[c]=j<=n?j/n-1:(j-n-1)/n}
   return [p,unit(q)];
  });save(kind);
 }
 for(const [kind,r,count] of [['pipe',1,10],['drum',1,28],['cone',0.025,22],['pot',1.32,18],['bell',.48,24]]){
  grid(count,1,(u,v)=>{let a=u*TAU,l=lerp(1,r,v);return [[l*sin(a),v*2-1,l*cos(a)],unit([sin(a),(1-r)*.5,cos(a)])]});
  for(let k of [-1,1])grid(count,1,(u,v)=>{let a=u*TAU,l=(k<0?1:r)*(k<0?v:1-v);return [[l*sin(a),k,l*cos(a)],[0,k,0]]});
  save(kind);
 }
 // Placas finas com cantos em arco, inclusive nas faixas largas de piso.
 for(let j=0;j<4;j++){
  const pt=(u,v,n,mid=false)=>{
   const a=(j+u)*PI/2, x=sin(a),z=cos(a);
   return [mid?[0,v,0]:[j<2?1:-1,v,(j===0||j===3)?1:-1],n||[x,0,z],mid?[0,0]:[x,z]]
  };
  grid(7,1,(u,v)=>pt(u,2*v-1));
  for(const k of [-1,1])grid(7,1,(u,v)=>pt(u,k,[0,k,0],k===1?v===1:v===0));
  const next=(j+1)%4;
  function edge(u,v,n,mid=false) {
   const f=u?next:j, a=next*PI/2, x=sin(a),z=cos(a);
   return [mid?[0,v,0]:[f<2?1:-1,v,(f===0||f===3)?1:-1],n||[x,0,z],mid?[0,0]:[x,z]]
  }
  grid(1,1,(u,v)=>edge(u,v*2-1));
  for(const k of [-1,1])grid(1,1,(u,v)=>edge(u,k,[0,k,0],k===1?v===1:v===0));
 }
 save('pad');
 for(const [k,r,n] of [['ring',.055,40],['tube',.22,28],['thread',.022,48]]){
  grid(n,8,(u,v)=>{
   const a=u*TAU,b=v*TAU,l=1+r*cos(b);
   return [[sin(a)*l,sin(b)*r,cos(a)*l],[sin(a)*cos(b),sin(b),cos(a)*cos(b)]];
  });save(k);
 }
 grid(1,1,(u,v)=>[[u*2-1,v*2-1,0],FRONT]);save('face');
 grid(1,1,(u,v)=>[[u*2-1,0,1-v*2],UP]);save('halo');
 // Cinco folhas curvadas por tufo.
 for(let j=0;j<5;j++)grid(1,2,(u,v)=>{
  const a=2.4*j,l=v*v*(.44+j*.1),w=(u-.5)*.39*(1-v*v);
  return [[cos(a)*l+sin(a)*w,v*(1-.1*j),sin(a)*l-cos(a)*w],unit([cos(a)*.65,.57+v,sin(a)*.65])];
 });save('tuft');
 return out;
}
const meshes=createMeshes();
const STRIDE=20;
class Parts{
 constructor(){this.items=new Map;this.total=0}
 clear(){for(const group of this.items.values())group.n=0;this.total=0}
 put(kind,X,Y,Z,P,c,m,r,v,k){
  let group=this.items.get(kind);
  if(!group){group={n:0,ar:new Float32Array(STRIDE*32)};this.items.set(kind,group)}
  let i=STRIDE*group.n++,a=group.ar;
  if(i+STRIDE>a.length){const q=new Float32Array(a.length*2);q.set(a);group.ar=a=q}
  a[i++]=X[0];a[i++]=X[1];a[i++]=X[2];a[i++]=r;
  a[i++]=Y[0];a[i++]=Y[1];a[i++]=Y[2];a[i++]=v;
  a[i++]=Z[0];a[i++]=Z[1];a[i++]=Z[2];a[i++]=k;
  a[i++]=P[0];a[i++]=P[1];a[i++]=P[2];a[i++]=m;
  const col=color(c);a[i++]=col[0];a[i++]=col[1];a[i++]=col[2];a[i++]=1;this.total++;
 }
}
const fixed=new Parts,live=new Parts;let batch=fixed;
let xf=[RIGHT,UP,FRONT,ZERO,1];
function vec(x,y,z){
 let [a,b,c]=xf;return [a[0]*x+b[0]*y+c[0]*z,a[1]*x+b[1]*y+c[1]*z,a[2]*x+b[2]*y+c[2]*z];
}
function pos(x,y,z){return add(xf[3],vec(x,y,z))}
function group(x,y,z,ry,fn,rx=0,rz=0,scale=1){
 const old=xf,p=pos(x,y,z),a=cos(ry),b=sin(ry),c=cos(rx),d=sin(rx),e=cos(rz),f=sin(rz);
 const X=mul(vec(a*e+b*d*f,c*f,-b*e+a*d*f),scale);
 const Y=mul(vec(-a*f+b*d*e,c*e,b*f+a*d*e),scale);
 const Z=mul(vec(b*c,-d,a*c),scale);
 xf=[X,Y,Z,p,old[4]*scale];fn();xf=old;
}
function shape(k,x,y,z,w,h,d,c,m=0,r=0,v=0,t=0){
 batch.put(k,mul(xf[0],w),mul(xf[1],h),mul(xf[2],d),pos(x,y,z),c,m,r*xf[4],v,t);
}
function box(x,y,z,w,h,d,c,r=0,m=0){
 const a=min(r,w*.499,h*.499,d*.499);
 shape(a>.115?'smooth':a>0?'bevel':'box',x,y,z,w*.5,h*.5,d*.5,c,m,a);
}
function pad(x,y,z,w,h,d,c,r=.25,m=0){shape('pad',x,y,z,w/2,h/2,d/2,c,m,-min(r,w*.499,d*.499))}
function orb(x,y,z,w,h,d,c,m=0,k='orb'){shape(k,x,y,z,w,h,d,c,m)}
function ball(x,y,z,r,c,m=0){shape(r<.052?'pearl':r<.17?'gem':'orb',x,y,z,r,r,r,c,m)}
function cyl(x,y,z,r,h,c,m=0,k=r<.15?'pipe':'drum'){shape(k,x,y,z,r,h/2,r,c,m)}
function rod(a,b,r,c,m=0,type='pipe',v=0){
 const p=pos(...a),q=pos(...b),dif=add(q,mul(p,-1)),n=unit(dif);
 const u=unit(cross(n,abs(n[2])>.96?RIGHT:FRONT)),rad=r*xf[4];
 if(dot(dif,dif)<1e-10)return;
 batch.put(type,mul(u,rad),mul(dif,.5),mul(cross(u,n),rad),mul(add(p,q),.5),c,m,0,v,0);
}
function chain(pts,r,c,m=0,join=false){
 for(let i=1;i<pts.length;i++){rod(pts[i-1],pts[i],r,c,m);if(join&&i<pts.length-1)ball(...pts[i],r,c,m)}
}
function hoop(x,y,z,r,c,m=0,k='ring',front=false){
 if(front)group(x,y,z,0,()=>shape(k,0,0,0,r,r,r,c,m),PI/2);
 else shape(k,x,y,z,r,r,r,c,m);
}
function sticker(x,y,z,w,h,i,c='ffffff',glow=0){shape('face',x,y,z,w/2,h/2,.01,c,STICKER,0,i,glow)}
function halo(x,y,z,w,d,c,intensity=.75){shape('halo',x,y,z,w,.01,d,c,GLOW,0,intensity)}
function spoke(x,y,z,count,f,phase=0){for(let i=0;i<count;i++)group(x,y,z,phase+i*TAU/count,()=>f(i))}
function star(x,y,z,s,c=GOLD,m=0){
 for(let j=0;j<5;j++){const a=j*TAU/5;rod([x,y,z],[x+sin(a)*s,y+cos(a)*s,z],s*.43,c,m,'cone')}
 ball(x,y,z,s*.53,c,m);
}
function viewBasis(cx,cy,cz,angle,pitch,width,aspect,depth=420){
 const R=[cos(angle),0,-sin(angle)],E=[sin(angle)*cos(pitch),sin(pitch),cos(angle)*cos(pitch)];
 const U=cross(E,R),P=[cx,cy,cz],A=mul(R,2/width),B=mul(U,2*aspect/width),C=mul(E,-2/depth);
 return new Float32Array([A[0],B[0],C[0],0,A[1],B[1],C[1],0,A[2],B[2],C[2],0,-dot(A,P),-dot(B,P),-dot(C,P),1]);
}
function screen(p,M,w,h){
 const u=i=>p[0]*M[i]+p[1]*M[4+i]+p[2]*M[8+i]+M[12+i];
 return [(1+u(0))*w*.5,(1-u(1))*h*.5,u(2)];
}
