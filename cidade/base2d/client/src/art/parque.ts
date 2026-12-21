import type { Dir, Rect, RideKind } from './api';
type Ctx=CanvasRenderingContext2D;
export function drawWater(c:Ctx,r:Rect,t:number,seed:number):void{
  c.save();c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip();c.fillStyle='#18c4db';c.fillRect(r.x,r.y,r.w,r.h);
  for(let y=3;y<r.h;y+=6)for(let x=-8;x<r.w+12;x+=19){
    const a=t*.002+x*.127+y*.101+seed;
    c.fillStyle=Math.cos(a)>.75?'#adffff':'#48dbe6';
    c.fillRect(r.x+x+Math.round(Math.sin(a)*6),r.y+y+Math.round(Math.cos(a)*2),7,1)
  }c.restore()
}
export function drawCourtLines(c:Ctx,kind:'court_tennis'|'court_futsal',r:Rect):void{
  const {x,y,w,h}=r;c.save();c.strokeStyle='#fffdf3';c.lineWidth=1;
  c.strokeRect(x+.5,y+.5,w-1,h-1);c.beginPath();c.moveTo(x+w/2,y);c.lineTo(x+w/2,y+h);c.stroke();
  if(kind==='court_futsal'){
    c.beginPath();c.arc(x+w/2,y+h/2,h*.17,0,Math.PI*2);c.stroke();
    for(const i of [0,.84])c.strokeRect(x+w*i,y+h*.254,w*.16,h*.492)
  }else{c.strokeRect(x,y+.12*h,w,h*.76);c.strokeRect(x+w*.215,y+h*.12,w*.57,h*.76);c.strokeRect(x+w*.215,y+h*.12,w*.57,h*.38)}
  c.restore()
}
export function rideSeats(kind:RideKind,t:number):{x:number;y:number;dir:Dir}[]{
  const a=t*Math.PI/9000,theta=a-.82*Math.sin(a),P=Math.PI*2;
  return Array.from({length:kind==='ferris_wheel'?8:kind==='carousel'?5:3},(_,i)=>{
    const b=kind==='ferris_wheel'?theta+P*i/8:kind==='carousel'?theta*2+P*i/5:theta-.381*i;
    const x=Math.sin(b),y=Math.cos(b);
    if(kind==='ferris_wheel')return {x:Math.round(64+47*x),y:Math.round(74+47*y),dir:'down' as Dir};
    if(kind==='carousel')return {x:Math.round(40+29*x),y:Math.round(54+11*y+3*Math.sin(b*3)),dir:(y>0?'right':'left') as Dir};
    return {x:Math.round(96+x*81),y:Math.round(65+y*31+12*Math.sin(3*b)),dir:(y>0?'right':'left') as Dir}
  })
}
export function drawRide(c:Ctx,kind:RideKind,x:number,y:number,t:number,layer:'back'|'front'):void{
  const seats=rideSeats(kind,t),colors=['#ff5675','#49b5ef','#ffbc27','#aa66db','#49ce95'];
  c.save();c.translate(x,y);c.lineWidth=3;c.strokeStyle='#ff9c26';c.lineJoin='round';
  if(layer==='back'){
    if(kind==='ferris_wheel'){
      c.beginPath();c.arc(64,69,47,0,Math.PI*2);c.stroke();
      for(const s of seats){c.beginPath();c.moveTo(64,69);c.lineTo(s.x,s.y-5);c.stroke()}
      c.strokeStyle='#773366';c.beginPath();c.moveTo(37,139);c.lineTo(64,69);c.lineTo(91,139);c.stroke()
    }else if(kind==='carousel'){
      c.fillStyle='#ffbf47';c.fillRect(37,11,6,59);c.fillRect(5,69,70,6);
      for(const s of seats)c.fillRect(s.x,21,2,s.y-21)
    }else{
      c.beginPath();
      for(let i=0;i<=120;i++){
        const b=i*Math.PI/60,u=Math.round(96+81*Math.sin(b)),v=Math.round(65+31*Math.cos(b)+12*Math.sin(3*b));
        if(i%8===0){c.fillStyle='#764562';c.fillRect(u,v,2,111-v)}
        c.lineTo(u,v)
      }c.closePath();c.stroke()
    }
  }
  seats.forEach((s,i)=>{
    c.fillStyle=colors[i%5];
    if(layer==='back')c.fillRect(s.x-11,s.y-11,22,12);
    else{c.fillRect(s.x-12,s.y-5,24,6);c.fillStyle='#fff6c9';c.fillRect(s.x-12,s.y-6,24,2)}
  });
  if(kind==='carousel'&&layer==='front')for(let i=0;i<15;i++){c.fillStyle=i%2?'#fffed4':'#fa474d';c.fillRect(3+i*5,4+Math.abs(i-7)*2,5,21-Math.abs(i-7)*2)}
  c.restore()
}
