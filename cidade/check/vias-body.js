const assert=require('node:assert/strict');
buildCity();batch=live;
let trips=0,segments=0,violations=0,samples=0;
let book=[],reported=new Set();
function analyze(points,start,end){
 trips++;
 if(!points){if(reported.size<20&&!reported.has(start+end))console.log('bloqueado',start,end);reported.add(start+end);return}
 const finish=points.at(-1);
 for(let j=1;j<points.length;j++){
  segments++;
  const [x,y,z]=points[j-1],[u,v,w]=points[j],steps=Math.ceil(hypot(x-u,z-w)*7);
  for(let k=0;k<=steps;k++){
   const t=k/(steps||1),a=lerp(x,u,t),b=lerp(z,w,t);samples++;
   let label='';
   if(b<=-91.33){
    const dx=(a-(a>0?51:-51))*UX+996,dy=(b-origem)*UZ;
    let i=round((dx-364)/632),l=round((dy-228)/412);
    if(i<0||i>2||l<0||l>1)continue;
    const r=dx-84-i*632,s=dy-60-l*412;
    if(r>=-4&&r<=564&&s>=-4&&s<=340&&((r<13||r>547)&&(s<171||s>213)||s<8||s>328))label='campus';
   }else if(nav.hard[nav.idx(a,b)]&&hypot(a-points[0][0],b-points[0][2])>1.15&&hypot(a-finish[0],b-finish[2])>1.15&&!(start==='slide'&&b>28&&b<34.9&&a>38&&a<50))label='sul';
   if(label){
    violations++;const id=label+round(a)+'/'+round(b);
    if(!reported.has(id)&&reported.size<20)console.log(label,start,end,[a,b].map(v=>v.toFixed(2)),[x,z,u,w].map(v=>v.toFixed(2)));
    reported.add(id);break
   }
  }
 }
}
for(let seat=0;seat<2;seat++){
 const start=acts.map(key=>doing(key,venues[key][3],seat,5)),dest=acts.map(key=>doing(key,0,seat,5));
 for(let i=0;i<acts.length;i++){
  for(let j=0;j<acts.length;j++){
   if(i===j)continue;
   const q=publicRoute(acts[i],start[i],acts[j],dest[j],seat);analyze(q,acts[i],acts[j]);
  }
  const desk=campusSeat(true,G.postos[i%17]);analyze(publicRoute('desk',desk,acts[i],dest[i],seat),'desk',acts[i]);
  analyze(publicRoute(acts[i],start[i],'desk',desk,seat),acts[i],'desk')
 }
}
console.log({trips,segments,samples,violations,blocked:navTests.fail.length});console.log(navTests.fail.slice(0,3));
assert(!navTests.fail.length&&!violations);
