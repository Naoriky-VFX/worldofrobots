import { FURNITURE, type FurnitureKind } from '../api';
import { floorSheet, wallSheet, rectAt, type BufFurniture } from '../core/sprite';

export function lazer(kind:FurnitureKind,variant=''):BufFurniture{
  const d=FURNITURE[kind],s=d.mount==='wall'?wallSheet(2):floorSheet(d.footprint.w,d.footprint.h,31,10,4),b=s.buf;
  const W='#fcfff2',ink='#253452',a='#7ce8ff',pink='#ff5083',orange='#ff9929',Y='#ffdd43',blue='#168ce6',green='#42d496';
  const r=(x:number,y:number,w:number,h:number,c:string)=>b.rect(x,y,w,h,c);
  const drinks=(x:number,y:number)=>{for(let i=0;i<5;i++){
    const c=[pink,Y,blue,green,orange][i];r(x+5*i,y,3,5,c);r(x+5*i+1,y-2,1,6,W);b.set(x+5*i+1,y-2,ink)
  }};
  switch(kind){
    case 'sun_lounger':{
      const color=([blue,orange,green,pink])[Math.max(0,['blue','orange','green','pink'].indexOf(variant))];
      r(1,-5,14,35,ink);r(2,-4,12,31,W);
      for(let j=-4;j<27;j+=5)r(2,j,12,3,color);
      r(3,-3,10,4,W);r(1,11,14,2,orange);break
    }
    case 'beach_umbrella':
      b.ellipse(8,12,6,2,ink);r(7,-16,2,28,orange);b.ellipse(8,-13,16,9,pink);
      for(let j=0;j<9;j++){r(8-j,-21+j,1+j*2,1,W);r(8-j,-13+j,1+j*2,1,pink)}
      r(7,-24,3,3,Y);break;
    case 'pool_ladder':
      for(let x of [1,13]){r(x,-7,3,22,ink);r(x,-7,2,21,W);r(x-1,-8,3,2,a)}
      for(let y=-1;y<16;y+=5)r(3,y,11,2,a);break;
    case 'diving_board':
      r(3,0,10,18,ink);for(let j=0;j<4;j++)r(2,j*4,12,3,orange);
      r(1,9,14,20,blue);r(1,25,14,2,W);r(1,29,14,2,a);break;
    case 'bar_counter':
      r(1,1,46,15,ink);r(2,3,44,11,orange);for(let x=2;x<45;x+=4)r(x,3,2,11,Y);
      r(0,-3,48,7,'#b15844');r(0,-4,48,5,'#ffe5a3');drinks(4,-9);
      b.ellipse(38,-4,4,3,green);r(38,-11,1,6,pink);break;
    case 'bar_stool':
      b.ellipse(8,12,6,3,ink);r(6,1,4,12,blue);r(7,0,1,13,W);b.ellipse(8,1,7,4,orange);b.ellipse(8,-1,7,4,Y);break;
    case 'bar_shelf':
      r(0,-25,32,23,ink);for(let y of [-17,-6]){r(0,y,32,3,orange);drinks(4,y-5)}break;
    case 'futsal_goal':{
      const side=variant==='right'?13:1;
      for(let j=-4;j<45;j+=4)r(1,j,14,1,a);
      for(let i=2;i<16;i+=4)r(i,-4,1,48,W);
      r(side,-5,2,49,ink);r(0,-6,16,3,W);r(0,42,16,3,W);
      for(let i=0;i<16;i+=6){r(i,-6,3,3,pink);r(i,42,3,3,pink)}break
    }
    case 'tennis_net':
      for(let i=0;i<16;i+=3){r(i,-4,1,15,ink);r(0,i-4,16,1,a)}
      r(0,-5,16,2,W);if(variant==='post')r(6,-8,4,22,orange);break;
    case 'scoreboard':
      r(0,-24,32,19,orange);r(1,-23,30,17,ink);r(4,-20,9,2,green);r(19,-20,9,2,pink);b.set(16,-15,W);b.set(16,-12,W);
      s.rects={board:rectAt(s,2,-22,28,15)};break;
    case 'bot_station':{
      const c=variant||green;
      r(1,1,30,14,ink);r(0,0,32,11,c);r(1,1,30,8,W);r(7,-14,18,17,c);r(8,-13,16,14,ink);
      r(10,-10,9,1,a);r(11,-7,5,1,pink);r(10,-4,10,1,Y);r(8,5,16,3,ink);r(10,6,12,1,a);s.rects={screen:rectAt(s,8,-13,16,14)};break
    }
    case 'arcade':{
      const i=Math.max(0,['racing','dance','pinball','claw'].indexOf(variant)),c=[pink,blue,orange,green][i];
      r(0,-18,16,33,c);r(1,-14,14,26,ink);r(2,-17,12,2,Y);r(2,4,12,2,c);r(3,7,5,2,ink);
      if(i===0){b.line(3,0,7,-11,W);b.line(13,0,9,-11,W);r(6,-5,4,4,pink)}
      if(i===1)for(let j=0;j<4;j++)r(2+j*3,-5-j%2*5,3,3,[green,Y,a,pink][j]);
      if(i===2){b.line(3,-2,8,0,W);b.line(11,-3,9,0,W);b.ellipse(6,-8,2,2,pink)}
      if(i===3){r(7,-14,1,7,W);r(5,-8,6,1,a);r(4,-4,4,4,pink);r(9,-4,4,4,Y)}
      s.rects={screen:rectAt(s,2,-13,12,14)};break
    }
  }
  b.outline();return {base:s}
}
