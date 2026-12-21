// Segunda representação, diretamente na densidade da tela. A base e o atlas continuam
// disponíveis no modo Retrô. O passante tem o mesmo ponto de apoio nas duas escalas.
let highRes=true;
const ink2='#161b35';
function portrait(c,r,p,t,x,y,s){
 const red=p.mood==='bravo',joy=p.mood==='feliz',sad=p.mood==='triste',f=fantasias[r.suit],g=t+r.id*1.789;
 const suit=red?'#fa3637':f.cor,shirt=red?suit:p.kit?'#'+p.kit:r.host?'#35405d':r.col,light=f.luz;
 const sit=p.sit||p.pose==='ride',move=p.cheerRun||['walk','run','kick'].includes(p.pose),dance=p.pose==='dance',walk=sin(p.step??g*8),side=sin(p.a),back=cos(p.a)<-.46;
 const gradient=(color,top,bottom)=>{
  let a=c.createLinearGradient(0,top,0,bottom);
  a.addColorStop(0,mix2(color,'#ffffff',.46));a.addColorStop(.28,color);a.addColorStop(.73,color);a.addColorStop(1,mix2(color,'#171d49',.42));return a
 };
 const fill=(v,line=ink2,w=.92)=>{c.fillStyle=v;c.fill();if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}};
 const rect=(x,y,w,h,rad,v,line=ink2,sw=.92)=>{c.beginPath();c.roundRect(x,y,w,h,rad);fill(v,line,sw)};
 const disc=(x,y,w,h,v,l=ink2,sz=.8)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);fill(v,l,sz)};
 const poly=(pts,v,l=ink2)=>{c.beginPath();for(let [u,b] of pts)c.lineTo(u,b);c.closePath();fill(v,l)};
 const line=(pts,v,w)=>{c.beginPath();for(let [u,b] of pts)c.lineTo(u,b);c.strokeStyle=v;c.lineWidth=w;c.stroke()};
 c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineCap='round';
 if(!['dive','ride','float','swim','throw','block'].includes(p.pose))disc(0,-.51,10.8,2.24,'#0d143c55',null);
 c.rotate(p.pose==='dive'?p.tilt*.87:p.pose==='float'||p.pose==='sunbathe'?.747:-(p.bank||0)*.7);
 if(red)c.translate(.619*sin(31*t),0);
 if(sad&&p.football)c.translate(.31*sin(15*g),.66*abs(sin(8*g)));
 c.translate(0,(sit?2:0)-(move?1.12*abs(walk):dance?1.58*abs(sin(g*6)):.237*sin(3*g)));
 for(let i of sides){
  const lift=move?max(0,i*walk)*2.9:0,kick=p.pose==='kick'&&i>0?p.hit:0,dx=3.439*i+side*(sit?2.8:move?walk*i*3.1:0)+kick*6*side;
  let yy=-4.47-lift-(sit?1.46:0)-kick*2;
  rect(dx-2.2,-9.53,4.4,5.79,1.5,'#41466b');
  rect(dx-3.1,yy,6.29,4.13,1.53,gradient(shirt,yy,yy+3.7));
  rect(dx-2.56,yy+2.63,5.16,.817,.38,'#cde6f5',null)
 }
 rect(-6.11,-16.28,12.22,11.32,3.37,gradient(shirt,-16,-5));
 rect(-5.811,-7.59,11.62,1.387,.62,'#151b40aa',null);
 rect(-3.83+side*1.238,-12.82,7.66,4.468,1.051,'#243050','#101934',.5);
 if(!back)rect(-2.257+side*1.238,-11.383,4.514,1.286,.561,light,null);
 else for(let j=0;j<2;j++)line([[-2,-11.6+j*1.8],[2,-11.6+j*1.8]],'#93a9c9',.719);
 const arms=()=>{
  for(let i of sides){
   let raised=(p.pose==='cheer'||p.pose==='dive'||p.pose==='ride'||p.pose==='block')?p.arms??1:p.pose==='raise_hand'?+(i===1):dance?.53+.47*cos(i+g*5):p.pose==='throw'?p.arms:0;
   let use=['use','type','talk','game','groom','play','tennis','golf','feed','pet','rps'].includes(p.pose);
   let u=i*(7.411+(p.football&&joy?7.92:5.46)*raised)+(move?-side*walk*i*3.24:0),v=-7.44-raised*15.721+(move?1.8*i*walk:0);
   if(use){u+=3.071*side;v-=4.5+sin(t*8+i*1.487)*1.418}
   if(p.pose==='sulk'){u=i*3.4;v=-10}
   if(p.football&&sad){
    if(p.sorrow===0){u=i*10.91;v=-19.63+sin(g*8)*.41}
    else if(p.sorrow===1){u=i*6.06;v=-14.19+cos(g*7)*.65}
    else {u=i*7.25;v=-6+sin(g*4)*.48}
   }
   if(p.pose==='swim'){u=11*i;v+=sin(g*7+i)*3}
   if(p.football&&joy&&raised>.15){
    u=i*(10.5+raised*4.464);v=-11.68-16.901*raised+1.861*cos(t*10+i+g)
   }
   let points=[[5*i,-13],[i*(7.513+raised*(p.football&&joy?6.355:4.328)),-10.74-raised*(p.football&&joy?7.833:4.474)],[u,v]];
   line(points,ink2,4.11);line(points,shirt,2.63);disc(u,v,2.479,2.486,gradient('#e1efff',v-2,v+2));
   if(i===1&&p.item==='bag'){rect(u-3,v+2,7.322,5.917,1,'#ff728e');line([[u-1,v+2],[u,-.5+v],[u+1.7,v+2]],ink2,.694)}
   if(i===1&&p.pose==='drink'){rect(u-2,v-1,4.32,4.78,1,p.item==='juice'?'#ff775a':'#ffb953');line([[u,v],[u,v-3],[u-1,v-3]],'#fff7d3',.76)}
   if(i===1&&p.pose==='tennis'){line([[u,v],[u+side*3,v-3]],ink2,1.7);disc(u+side*4,v-4,2.97,3.82,'#ef4b53')}
  }
 };
 arms();
 if(p.pose==='golf'&&!p.station){
  const v=7+8.2*p.hit,u=[[9,-12],[v,-1]];
  line(u,ink2,1.8);line(u,'#ffe7bc',.91);rect(v-1,-2.4,2.1,3.3,.8,'#6b91b0')
 }
 c.save();c.translate(side*.974,-22.8+(p.bend||0)*6+(p.tilt||0)*1.487);
 c.rotate(.029*sin(3*g)+(p.look||0)*.28+(sad?.14:0));
 let base=r.host?'#5b3428':p.football?mix2(suit,'#'+camisaFC[p.team],.839):suit,edge=mix2(base,ink2,.545);
 for(let i of sides){
  if(f.tipo===9&&!r.host){
   const pink=f.v===4?'#354260':'#ffc6b0';
   if(f.v===3){disc(i*6.38,-10.39,2.62,6.826,base);disc(i*6.38,-10.28,1.26,4.641,pink,null)}
   else if(f.v===1||f.v===4){disc(i*7.591,-7.5,3.587,3.626,f.v===4?ink2:base);disc(i*7.59,-7.5,2.06,2.036,mix2(base,ink2,.33),null)}
   else if(f.v===0){disc(i*5.4,-8,3,3,base);disc(i*5.4,-8.5,1.751,1.969,'white');disc(i*5.4,-8.51,.79,1,ink2,null)}
   else{poly([[i*10,-4],[i*9.61,-13.342],[i*3.32,-8.39]],base);poly([[i*8.41,-5],[i*8.86,-11.1],[i*5.71,-8]],pink,null)}
  }
  if(!r.host&&[4,6].includes(f.tipo))poly([[i*6,-6],[i*12,-12],[i*9,-3]],f.tipo===6?'#ffdb57':light);
  rect(i*10.56-1.848,-1.886,3.69,6.499,1.62,gradient(r.host?'#282345':shirt,-2,5))
 }
 rect(-10.711,-8.06,21.421,16.846,4.274,gradient(base,-8,8.77),ink2,1.052);
 line([[-7.181,-6.496],[-5.68,-6.827],[3.21,-6.827]],'#ffffff7a',.829);
 if(p.football&&p.no===1)rect(-9.08,-6.374,18.16,1.832,.839,'#'+camisaFC[p.team],null);
 const X=side*2.143,vm=8.849-abs(side)*1.19;
 if(back){
  rect(-6.921,-2.52,13.842,7,2.628,edge,null);
  for(let k of [-1,0,1])rect(-3.294,1+k*1.64,6.588,.72,.32,base,null);
  disc(0,6,1.03,1.031,light,null);
  if(p.football&&p.no){
   rect(-5.6,-2.86,11.2,8.53,1.21,'#'+camisaFC[p.team],ink2,.59);
   c.fillStyle='#fff';c.textAlign='center';c.font='bold 8px sans-serif';c.fillText(''+p.no,0,4.36)
  }
 }else if(r.host){
  rect(X-8.294,-3.547,16.58,11.567,3.73,'#f3b47b','#61392b');
  for(let i of sides){
   rect(X+i*4.123-3.58,-1.6,7.16,5.33,1.21,'#a7dbe9',ink2,1.153);
   disc(X+i*4.123,1.16,.851,1.171,ink2,null)
  }
  line([[X-1.628,5.012],[X,5.62],[X+1.628,5.012]],ink2,.753)
 }else{
  rect(X-vm,-3.144,vm*2,9.852,2.909,gradient('#172945',-3,6.683),'#10142c',1.051);
  rect(X-vm+1,-2.68,vm*2-2,1.043,.481,'#bfeaff4a',null);
  let eyes=red?'#fff3ab':joy?'#d6fff3':'#bffaff',blink=ciclo(g,3.78)<.097;
  for(let i of sides){
   let u=X+side*.833+i*(vm*.438);
   if(joy||red||sad||blink)line([[u-1.449,red?.5-i*1.041:2.074],[u,blink?2.074:red?.5:sad?3.49:.312],[u+1.449,red?.5+i*1.041:2.074]],eyes,1.193);
   else{disc(u,1.31,1.064,1.957,eyes,null);disc(u-.184,.423,.551,.688,'#ffffff',null)}
   disc(X+i*(vm-.996),3.396,.961,.472,'#ff8695',null)
  }
  line([[X-1.07,3.52],[X,red||sad?3.145:4.28],[X+1.07,3.52]],eyes,.72)
 }
 if(!r.host){
  if(f.tipo===9&&f.v!==0){disc(0,-5.388,2.095,1.143,mix2(suit,'#ffffff',.59),null);disc(0,-5.854,.988,.618,ink2,null)}
  if(f.tipo===2){poly([[-7,-7],[3,-16.24],[5.56,-12.22],[8,-7]],suit);rect(-11,-8,22,2.14,.924,light)}
  else if(f.tipo===3)poly([[-6,-7],[-7,-13],[-3,-10],[0,-14],[3,-10],[7,-13],[6,-7]],'#ffd665');
  else if(f.tipo===8){c.beginPath();c.ellipse(0,-11,6,1.69,0,0,TAU);c.strokeStyle='#ffdd6e';c.lineWidth=1.54;c.stroke()}
  else if(f.tipo===1||f.tipo===7){disc(0,-8.115,8.519,3.136,suit);rect(-10,-7.6,20,1.977,1,edge)}
  else if(f.tipo<7){rect(-10,-6.09,20,1.96,.861,edge,null);rect(-2.78,-6.871,5.55,3.12,.847,light)}
  disc(0,-5.267,.354,.461,ink2,null);
 }
 c.restore();
 if(p.football&&sad){
  for(let i of sides){
   if(p.sorrow===0)disc(10.84*i,-19.49+.42*sin(8*g),2.49,2.58,'#e6f4ff');
   if(p.sorrow===1)disc(5.63*i,-14.825+.57*cos(7*g),2.64,2.6,'#e6f4ff');
   if(p.cry){
    let h=ciclo(g*1.61+(i<0?.47:0),1),u=4.29*i+i*h*2.407,v=-16.785+10.328*h;
    line([[i*4.26,-17.93],[i*4.431,-15.61]],'#3fceff',1.43);
    disc(u,v,1.384*(1-.3*h),1.955,'#39ceff','#11569e',.48);disc(u-.311,v-.736,.563,.676,'#efffff',null)
   }
  }
 }
 if(p.marker){
  c.save();c.translate(0,-43.65+.87*sin(9*t));if(p.marker==='out')c.rotate(PI);
  poly([[-6,.63],[0,-5.37],[6,.63],[2.778,.63],[2.778,5.622],[-2.778,5.622],[-2.778,.63]],p.marker==='in'?'#5fffac':'#ff5267',ink2);c.restore()
 }
 if(p.fx!==undefined&&joy){
  poly([[-5,-36],[-6,-41],[-3,-38],[0,-42],[3,-38],[6,-41],[5,-36]],'#ffdc51');
  for(let j=0;j<15;j++){let w=ciclo(p.fx*1.131+j*.317,1);rect((j%2?1:-1)*(13+w*7),-29-13*arc(w)+w*23,1.174,2.516,.216,'#'+confetti[j%6],null)}
 }
 if(red){
  for(let i=0;i<8;i++){let w=ciclo(t*.972+i*.257,1);c.globalAlpha=.92-w*.87;disc((i%2?1:-1)*(9+w*5),-29-16*w,1.38+3*w,1.38+3*w,'#e2f5ff',null)}
  c.globalAlpha=1;
  for(let j of sides)for(let k of sides)line([[12+2.8*j,-33+k],[12+j,-33+k],[12+j,-33+k*2.629]],'#ff4559',1.02)
 }
 if(p.hands){
  let k=p.seat? -1:1,h=p.hands[p.seat];
  rect(k*19-5,-24,10,10,2.13,ink2,'#ffc851');
  if(!h)disc(k*19,-19,3.439,3.122,'#ffe9b8');
  else if(h===1)rect(k*19-2.717,-22.79,5.483,7.531,.841,'#ffe9b8');
  else line([[k*19-2.4,-22],[k*19,-16],[k*19+2.4,-22]],'#ffe9b8',2.1)
 }
 c.restore()
}
function mix2(a,b,u){const x=color(a),y=color(b);return '#'+x.map((q,i)=>round(lerp(q,y[i],u)*255).toString(16).padStart(2,'0')).join('')}
function crispCity(g,r,p,t,u,v,zoom,S,buf){
 const factor=(p.size||.711)*S/15.94,water=p.x>35&&p.z>20&&['swim','throw','block'].includes(p.pose),dep=p.z*pyC+p.y*pyS;
 g.save();g.scale(zoom,zoom);g.translate(u,v);
 const ox=Math.ceil(factor*23),oy=Math.ceil(factor*52);
 g.beginPath();
 for(let row=-oy;row<ox;row++){
  const j=round(v+row);if(j<0||j>=buf.h||water&&row>(p.y-.408)*pyC*S)continue;
  const limit=dep+max(0,-row/S)*.77+.411;
  let a=null;
  for(let col=-ox;col<=ox;col++){
   let i=round(u+col);
   if(col!==ox&&i>=0&&i<buf.w&&(buf.depth[j*buf.w+i]<=limit||p.pose==='ride'&&row<-3*factor)){
    if(a==null)a=col
   }else if(a!=null){g.rect(a,row,col-a,1.018);a=null}
  }
 }
 g.clip();portrait(g,r,p,t,0,0,factor);g.restore()
}

