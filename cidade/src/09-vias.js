// Malha de navegação da cidade. No sul o volume de cada parede vem da
// própria geometria, antes de inserir os personagens ou os efeitos móveis.
let nav,navTests={total:0,fail:[],long:[]};
function mapBarriers(){
 const scale=4,W=896,H=Math.ceil((53-cityTop())*scale),N=W*H;
 const hard=new Uint8Array(N),soft=new Uint8Array(N),cost=new Float32Array(N),prev=new Int32Array(N),seen=new Uint32Array(N),closed=new Uint32Array(N);
 const x0=-112,z0=cityTop()-2;
 const X=x=>round((x-x0)*scale),Z=z=>round((z-z0)*scale),idx=(x,z)=>X(x)+Z(z)*W;
 const world=i=>[(i%W)/scale+x0,.255,floor(i/W)/scale+z0];
 let pass=0;
 function rect(x,z,w,d,v=1,extra=.346){
  let x1=max(0,Math.ceil((x-w/2-extra-x0)*scale)),x2=min(W,1+floor((x+w/2+extra-x0)*scale));
  if(x1>=x2)return;
  for(let r=max(0,Math.ceil((z-d/2-extra-z0)*scale));r<=min(H-1,floor((z+d/2+extra-z0)*scale));r++)
   (v===2?soft:hard).fill(v,r*W+x1,r*W+x2)
 }
 // Nenhum caminho público por dentro da água ou pelos jardins fechados.
 rect(0,46,230,5);rect(0,-64.6,140,39.4);rect(0,z0+.9,230,2);
 for(let s of sides)rect(109*s,-39,6,290);
 for(let s of sides){rect(102.7*s,-.58,15.4,81);for(let k=0;k<4;k++){
  const z=-4+3.47*k;for(let w=-4;w<=4;w++)for(let j=0;j<=22;j++)hard[idx(s*(94.325+j*.245),z+w*.233)]=0
 }}
 for(let j=-10;j<=43;j+=.25)if(abs(j)>1&&abs(j-14)>2.34&&abs(j-41.38)>2.27)rect(creek(j),j,4.48,.24,1,.12);
 rect(43.5,27.57,15.6,11.2);rect(45.5,-1,21.73,14.61);
 rect(25,1.9,6.09,6.23);rect(wheel[0],wheel[1],13.6,2.43);
 rect(-2.667,0,4.51,4.51);
 for(const [kind,{n,ar:a}] of fixed.items){
  if(['halo','tuft','thread','tube','face','ring'].includes(kind))continue;
  for(let o=0;o<n*STRIDE;o+=STRIDE){
   const x=a[o+12],y=a[o+13],z=a[o+14],m=a[o+15],span=j=>abs(a[o+j])+abs(a[o+4+j])+abs(a[o+8+j]);
   if(y+span(1)<.541||y-span(1)>1.42||m===LAMP||m===NEON||m===LEAF||m===GRASS||m===GLOW||m===SEA||m===WATER||z< -87&&z> -157)continue;
   const w=2*span(0),d=2*span(2);
   if(w>32||d>32)continue;
   let wall=span(1)>.16&&(kind==='box'||kind==='smooth'||kind==='bevel')&&max(w,d)>4&&min(w,d)<1;
   rect(x,z,w,d,wall?1:y+span(1)<.96?2:1,wall?.48:.331)
  }
 }
 // Faixas reservadas para portas de 3,34 m no eixo y=192. As paredes são
 // idênticas nos dois motores. Deslocamentos internos do Geralt usam rotas.js.
 for(const east of [true,false])for(let i=0;i<6;i++){
  const [x,z]=centro(east,i),l=(u,v,w,d,fl=1)=>rect(x+(u-280)/UX,z+(v-168)/UZ,w/UX,d/UZ,fl,.32);
  for(let y of [5,331])l(280,y,560,10);
  for(let u of [5,555]){l(u,84,10,168);l(u,276,10,120)}
  if(east){l(280,168,491,300);continue;}
  const blocks=[
   [[118,84,144,46],[414,92,196,52],[414,248,100,50],[126,146,130,24,2],[132,238,54,38]],
   [[158,104,224,82],[424,94,150,42],[222,255,158,32]],
   [[284,98,258,51],[84,268,72,48],[476,268,72,48]],
   [[272,80,432,48],[280,258,236,56]],
   [[150,112,100,42],[270,112,100,42],[390,112,100,42],[150,248,100,42],[270,248,100,42],[390,248,100,42]]
  ][min(i,4)];
  for(const item of blocks)l(...item);
 }
 // Reservar o gramado e os gols. Só a simulação da partida leva atletas para dentro.
 rect(Campo.x,Campo.z,13.1,9.95,1,.1);
 const offsets=[1,-1,W,-W,W+1,W-1,-W+1,-W-1];
 function startAt(point){
  let [x,,z]=point,s=idx(x,z);if(!hard[s])return s;
  let best=1e5,found=-1;
  for(let j=-13;j<=13;j++)for(let i=-13;i<=13;i++){
   let a=s+i+j*W;if(hard[a]||a<0||a>=N)continue;
   let d=i*i+j*j+(soft[a]?1:0);if(d<best){best=d;found=a}
  }
  if(found<0)return -1;
  if(best>24&&navTests.long.length<30)navTests.long.push([x,z,best]);return found
 }
 function clear(a,b){
  const dx=b%W-a%W,dz=floor(b/W)-floor(a/W),n=Math.ceil(hypot(dx,dz)*2);
  let last=a;
  for(let j=1;j<=n;j++){
   const p=a+round(dx*j/n)+W*round(dz*j/n);
   if(hard[p]||soft[p]&&!soft[a]&&!soft[b])return false;
   if(abs(p-last)>1&&abs(p-last)!==W&&(hard[last+Math.sign(dx)]||hard[last+Math.sign(dz)*W]))return false;
   last=p
  }
  return true
 }
 function route(p,q){
  ++navTests.total;
  const A=startAt(p),D=startAt(q);
  if(A<0||D<0){if(navTests.fail.length<32)navTests.fail.push([p,q]);return null}
  if(A===D)return [world(A)];
  if(clear(A,D))return [world(A),world(D)];
  let heap=[],dl=[],len=0;pass++;
  function push(index,g,par){
   const dx=abs(index%W-D%W),dz=abs(floor(index/W)-floor(D/W)),h=g+1.08*(max(dx,dz)+.4142*min(dx,dz));
   seen[index]=pass;cost[index]=g;prev[index]=par;
   let n=len++;
   while(n>0){let up=(n-1)>>1;if(dl[up]<=h)break;dl[n]=dl[up];heap[n]=heap[up];n=up}
   heap[n]=index;dl[n]=h;
  }
  push(A,0,-1);
  while(len){
   const v=heap[0];--len;
   let j=0;
   while(2*j+1<len){let c=2*j+1;if(c+1<len&&dl[c+1]<dl[c])c++;
    if(dl[c]>=dl[len])break;dl[j]=dl[c];heap[j]=heap[c];j=c
   }
   heap[j]=heap[len];dl[j]=dl[len];
   if(closed[v]===pass)continue;
   closed[v]=pass;
   if(v===D){
    let r=[];for(let u=D;u>=0;u=prev[u])r.push(u);r.reverse();
    let out=[world(A)],i=0;
    while(i<r.length-1){
     let b=i+1;while(b+1<r.length&&b-i<64&&clear(r[i],r[b+1]))b++;
     i=b;out.push(world(r[i]))
    }
    return out
   }
   for(let j=0;j<8;j++){
    const d=offsets[j],i=v+d;if(i<0||i>=N||hard[i]||closed[i]===pass)continue;
    if(j>=4&&(hard[v+Math.sign(d)*W]||hard[v+d-Math.sign(d)*W]))continue;
    const dist=cost[v]+(j<4?1:1.414214)+(soft[i]?5:0);
    if(seen[i]!==pass||cost[i]>dist+.0002)push(i,dist,v)
   }
  }
  if(navTests.fail.length<32)navTests.fail.push([p,q]);return null
 }
 nav={route,hard,soft,idx,clear,world,startAt};
}
function publicRoute(from,p,to,q,k){
 const pos3=p=>[p.x,p.y,p.z],P=pos3(p),Q=pos3(q);
 const aa=p.local&&p.east,bb=q.local&&q.east;
 if(aa&&bb)return [P,...insideRoute(true,p.local,q.local),Q];
 let a=aa?gatePath(p,k):[P],b=bb?gatePath(q,k):[Q];
 if(p.pose==='swim'&&from==='slide'){
  let s=k*2-1;a.push([43.5+2.831*s,-.12,32.55],[43.5+2.831*s,.61,33.81],[43.5+2.831*s,.255,34.86])
 }
 if(!aa&&from==='game')a.push([p.x+(k?1.94:-1.94),.32,23.148]);
 if(!bb&&to==='game')b.push([q.x+(k?1.94:-1.94),.32,23.148]);
 // Entrar e sair das fileiras pelo corredor traseiro da arquibancada.
 if(p.football==='fan')a.push([p.x,.255,18.52]);
 if(q.football==='fan')b.push([q.x,.255,18.52]);
 const way=nav.route(a.at(-1),b.at(-1));
 if(!way)return null;
 return [P,...a,...way,...b.reverse(),Q].filter((p,i,t)=>!i||hypot(...add(p,mul(t[i-1],-1)))>.006)
}
