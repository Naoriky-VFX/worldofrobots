// Acessórios seguem a mão e o tempo do participante, inclusive ao trocar de turno.
function instrument(r,p,x,y,s){
 const k=p.station,f=(p.ms??t*1000)/1000;
 if(!k&&p.pose!=='rps'&&p.pose!=='show')return;
 if(k==='banda'){
  const left=!p.seat,d=left?1:-1;
  at(x,y-.59,()=>{
   let c=left?'#ff527e':'#47edc3';
   at(0,0,()=>{
    gel(-.22,-.078,1.069,.156,.063,'#cc7e52',D,.041);
    gel(.764,-.12,.282,.24,.076,gold,D,.041);
    E(-.206,0,.363,.312,c,D,.052);E(.092,0,.233,.236,c,D,.043);
    E(-.061,0,.129,.125,D,snow,.027);
    for(let i of [-1,0,1])L(-.312,.036*i,.923,.036*i,snow,.011);
    for(let i=0;i<4;i++)L(.271+.113*i,-.066,.271+.113*i,.065,nut,.019);
    orb2(.416+.11*sin(3*f),.054,.116,.104,ice,D,.038);
    orb2(-.193,.134*sin(18*f),.132,.14,snow,D,.037)
   },1,-.412+sin(5*f+r.id)*.073)
  },d,0,1)
 }else if(k==='karaoke'||k==='podcast'){
  const i=p.seat?-1:1;
  L(x+.68*i,y-.49,x+.55*i,y-1.015,D,.128);orb2(x+.55*i,y-1.036,.149,.179,ice,D,.042)
 }else if(k==='treino'){
  const h=y-.441-.522*(p.arms||0);
  for(let i of sides){L(x+i*.199,h,x+i*.692,h,D,.077);for(let j of sides)gel(x+i*.453+j*.206-.078,h-.162,.156,.326,.046,coral,D,.037)}
 }else if(['cartas','poker'].includes(k)&&p.fx===undefined){
  let v=k==='poker'?max(0,t-pokerStart):f;
  if(k==='poker'&&v%13.5<.28+p.seat*.358)return;
  const a=deal(floor(v/13.5)).deck;
  for(let j of sides)at(x+j*.105,y-.448,()=>{
   gel(-.111,-.178,.222,.356,.031,snow,D,.019);
   const card=a[5+2*p.seat+(j>0?1:0)];starlet(0,0,.081,card%2?coral:ink)
  },1,j*.214)
 }else if(p.pose==='rps'&&!p.hands){
  let dir=sin(p.a)<0?-1:1,xx=x+dir*(.492+.223*p.hit),v=y-.59;
  if(p.hand===1)gel(xx-.169,v-.207,.338,.417,.091,snow,D,.04);
  else{
   if(p.hand===2)for(let j of sides)L(xx,v,xx+j*.116,v-.266,D,.081);
   orb2(xx,v,.157,.149,snow,D,.038)
  }
 }else if(k==='closet'||p.pose==='show'&&p.x> -19&&p.z>0){
  let c=sweets[floor(f*.56+r.id)%8];starlet(x-.713,y-1.337,.141,c);starlet(x+.593,y-1.998,.117,snow)
 }
}
function gallery(){
 land(8.58,-36.168,()=>{
  terminal(0,-.282,1.26,pink);
  gel(-2.471,-.67,4.943,.837,.079,D);
  for(let j=0;j<15;j++)R(-2.342+.312*j,-.553,.292,.628,.033,snow);
  for(let j=0;j<14;j++)if(j%7!==2&&j%7!==6)R(-2.12+.312*j,-.565,.165,.387,.028,D)
 });
 land(8.58,-31.49,()=>{
  gel(-2.638,-.475,5.276,1.13,.23,lilac);
  for(let j=-1;j<2;j++){
   let x=1.62*j,c=[blue,aqua,pink][j+1];
   gel(x-.661,-2.563,1.322,2.616,.462,c,D);emblem(x,-1.154,.724,snow);gel(x-.648,-2.772,1.296,.511,.144,D);L(x-.402,-2.547,x+.402,-2.547,c,.079)
  }
 });
 land(15.28,-32.712,()=>{
  E(0,0,2.682,1.71,D,lilac,.082);E(0,0,2.31,1.451,null,aqua,.098);
  sheen(0,-1.328,2.497,aqua);emblem(0,-1.386,1.996,snow,true)
 });
 land(21.61,-36.51,()=>{
  gel(-2.762,-1.724,5.524,3.487,.313,D);
  for(let i=0;i<24;i++)starlet((hash(i)-.5)*5,hash(5*i)*3-1.41,.071,ice);
  orb2(0,0,1.11,1.09,coral);E(0,0,1.766,.353,null,gold,.111,-.365)
 });
 for(let i of sides)land(21.49+i*1.47,-31.14,()=>{
  for(let j of sides)L(0,-.91,j*.75,.39,gold,.125);
  at(0,-1.014,()=>{gel(-1.12,-.359,2.24,.718,.167,ice);gel(.874,-.476,.327,.952,.124,blue)},1,-.47)
 });
 for(let i of sides)for(let j of sides)flowerBox(15.238+i*11.344,Y(-32.5+3.882*j),2.418,.806)
}
function liveProps(){
 if(seen(15.25,-20,6,9)){
  let q=sessions.find(s=>s.kind==='delivery');
  if(q?.time>=0&&q.last?.length){
   let f=pulse(q.time,4.603,6.046),p=q.last[0],x=lerp(p.x+.491,16.01,f),y=V(p.z,1.041+.473*arc(f));
   sheen(x,y,.762,aqua);gel(x-.345,y-.226,.69,.452,.064,snow);chain2([x-.32,y-.197,x,y+.016,x+.32,y-.197],blue,.041)
  }
 }
 if(seen(-20.33,-6.55,10,6)){
  for(let [r,p] of poses)if(!p.hidden&&p.action==='Pagando a compra'&&abs(p.z+6)<1.6){
   let y=V(-7.376,1.731)+.084*sin(t*4);starlet(p.x,y,.261,gold,D,5)
  }
 }
 if(seen(16.52,-4,21,20)||seen(-2.667,0,12,12)){
  for(let [x,z] of [[-9.147,4.131],[3.813,-4.131],[16.52,-4.4]]){
   if(!seen(x,z,8,8))continue;
   for(let j=0;j<11;j++){
    const q=(t*.173+hash(j+z))%1,u=x+4.227*(hash(j+x)-.5)+2.594*q+.444*sin(t+j),v=Y(z)-4.1+q*6.129;
    E(u,v,.089,.039,(x>10?'#ffe691':'#ffc5d3')+(q>.836?'73':'c5'),null,0,t*2.248+j)
   }
  }
 }
}
