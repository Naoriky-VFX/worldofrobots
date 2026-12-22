// Motor Canvas 2D. A cidade é projetada numa grade de pixels somente quando a planta muda.
// As máscaras de profundidade permitem que um personagem passe por trás de um tronco ou mergulhe.
const PXANGLE=.802,pyS=sin(PXANGLE),pyC=cos(PXANGLE);
const madeCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const spriteCache=new Map(),SPRITES_MAX=2048;
function actorSprite(r,p,t){
 let dir=abs(cos(p.a))>.653?(cos(p.a)>0?'down':'up'):sin(p.a)<0?'left':'right';
 let pose=({throw:p.arms>.35?'cheer':'swim',block:p.arms>.32?'raise_hand':'swim',dive:'cheer',ready:'stretch',feed:'raise_hand',pet:'groom',show:'groom',golf:'play'})[p.pose]||p.pose;
 if(pose==='ride'&&p.arms<.34)pose='sit';
 let held=pose==='rps'?['rock','paper','scissors'][p.hand]:pose==='drink'?p.item==='juice'?'juice':'ice_cream':pose==='play'?'paddle':p.item==='bag'?'box':'none';
 const seated=pose==='ride'||pose==='sit'||p.sit;
 if(pose==='float'||pose==='sunbathe')dir='down';
 const frame=pose==='tennis'?+(p.hit>.63):pose==='kick'?p.hit>.672?2:floor(t*6)%2:floor(p.step!==undefined?p.step*2/PI:(t+r.id*.373)*(pose==='walk'?7.5:pose==='dance'?6:4.23))%pixelRig.POSE_FRAMES[pose];
 if(!Number.isFinite(frame))throw Error('Pose sem quadros: '+pose);
 const key=[r.key,r.skin,r.suit,r.col,p.football?p.kit:'',r.token,pose,dir,frame,seated,held,r.look].join('|');
 // (Mundo dos Robôs) Cache com o mais usado por último: com 150+ robôs na tela o limite antigo (580, e aí apagava tudo)
 // fazia o cache esvaziar sem parar e cada quadro voltava a desenhar e ler (getImageData) uns 15 bonecos.
 const hit=spriteCache.get(key);if(hit){spriteCache.delete(key);spriteCache.set(key,hit);return hit}
 const cn=madeCanvas(38,46),c=cn.getContext('2d',{willReadFrequently:true}),x=19,y=41;
 if(r.host){
  let gest=({ride:'cheer',dance:'cheer',tennis:'play',swim:'walk',kick:'run'})[pose]||pose;
  desenharGeralt(c,x,y,dir,gest,frame,1,p.mood==='bravo');
  if(pose==='rps'){
   c.fillStyle='#ffe3a8';const d=dir==='right'?1:-1;
   c.fillRect(x+d*9-2,y-13,5,4);
   if(p.hand===2){c.fillRect(x+d*9-2,y-16,1,4);c.fillRect(x+d*9+2,y-16,1,4)}
   if(p.hand===1)c.fillRect(x+d*9-2,y-16,5,5)
  }
 }else{
  const a={familia:r.bot||r.skin>=5?'bot':'bspa',bspa:r.skin,botCor:p.football?'#'+p.kit:r.col,objeto:r.token,look:r.look||'m',eyes:r.key};
  const seg=pixelRig.renderCharacter({appearance:a,pose,dir,frame,held,seated,costume:['swim','sunbathe','float'].includes(pose)?'praia':undefined});
  const data=c.createImageData(seg.buf.w,seg.buf.h);data.data.set(seg.buf.data);c.putImageData(data,x-seg.ax,y-seg.ay);
  const delta=(seated?4:0)+(r.skin===3?2:0)+(pose==='dance'?-(frame%2):0);
  roupa(c,{cor:r.col},x,y+delta,dir,pose==='dance'?'stand':pose,frame,1,fantasias[r.suit]);
 }
 const img=c.getImageData(0,0,cn.width,cn.height);
 if(spriteCache.size>=SPRITES_MAX){let n=SPRITES_MAX>>3;for(const k of spriteCache.keys()){spriteCache.delete(k);if(--n<=0)break}}
 spriteCache.set(key,img);return img
}
function bufferPlane(w,h){
 const img={w,h,color:new Uint32Array(w*h),depth:new Float32Array(w*h)};
 img.depth.fill(-999);return img
}
const argb=(r,g,b)=>0xff000000|min(255,r)|min(255,g)<<8|min(255,b)<<16;
const vxP=new Float32Array(8192),vyP=vxP.slice(),vzP=vxP.slice(),litP=vxP.slice();
// Se uma única face horizontal cobre todo o recorte, basta criá-la uma
// vez. Não é preciso reprojetar bases, areia e grama que ficam por baixo.
function fundoVisivel(buf,parts,S,xx,yy){
 const {color:C,depth:D,w,h}=buf;
 let best=-Infinity,base=null;
 for(const key of ['pad','box']){
  const obj=parts.items.get(key);if(!obj)continue;
  const A=obj.ar;
  for(let i=0;i<obj.n*STRIDE;i+=STRIDE){
   if(A[i+15]===SEA||A[i+15]===STRIPE||A[i+15]===STICKER||A[i+1]||A[i+2]||A[i+4]||A[i+6]||A[i+8]||A[i+9])continue;
   const X=A[i+12],Y=A[i+13]+A[i+5],Z=A[i+14],r=max(0,-A[i+3]);
   if(Y<best||A[i]<=0||A[i+5]<=0||A[i+10]<=0)continue;
   const dx=(abs(xx+w*.5-S*X)+w*.5)/S-A[i];
   const dz=((abs(yy+h*.5-(Z*pyS-Y*pyC)*S)+h*.5)/S)/pyS-A[i+10];
   if(dx>=0||dz>=0||r&&hypot(max(0,dx+r),max(0,dz+r))>=.983*r)continue;
   best=Y;base=[A,i]
  }
 }
 if(!base)return best;
 const [A,i]=base,mat=A[i+15],k=mat===NEON||mat===LAMP?1.16:1.078;
 const R=255*k*A[i+16],G=255*k*A[i+17],B=255*(.24+.79*k)*A[i+18],col=argb(R,G,B),alt=argb(.88*R,.91*G,.94*B),grain=min(S,23);
 const tx=Int32Array.from({length:w},(_,j)=>floor((xx+j)*grain/S));
 C.fill(col);
 for(let l=0;l<h;l++){
  const z=best/pyS+(l+yy)*pyC/(S*pyS),ty=floor((l+yy)*grain/S),k=l*w;
  D.fill(z,k,k+w);
  if(mat===LAWN||mat===WATER){let a=mat===LAWN?31:7,b=mat===LAWN?17:31,d=mat===LAWN?117:113;
   for(let u=0;u<w;u++)if(abs((tx[u]*a+ty*b)%d)<4)C[k+u]=alt
  }else if(mat===TILE||mat===STONE||mat===WOODMAT){
   if(ty%(mat===WOODMAT?6:9)===0)C.fill(alt,k,k+w);
   else if(mat!==WOODMAT){let a=mat===TILE?0:floor(ty/9)*7;for(let u=0;u<w;u++)if((tx[u]+a)%(mat===TILE?14:15)===0)C[k+u]=alt}
  }else if(mat===PITCH)for(let u=0;u<w;u++)if(floor((xx+u)/(S*1.241))%2===0)C[k+u]=alt
 }
 return best
}

function raster2D(buf,parts,S,xx,yy){
 const level=parts===fixed?fundoVisivel(buf,parts,S,xx,yy):-Infinity;
 const {color:C,depth:D,w,h}=buf,grain=min(S,23);
 for(let [k,item] of parts.items){
  if(k==='halo')continue;
  let mesh=meshes[({orb:'gem',smooth:'bevel',drum:'pipe'})[k]||k],V=mesh.v,I=mesh.i,A=item.ar;
  for(let off=0;off<item.n*STRIDE;off+=STRIDE){
   const X=A[off+12],Y=A[off+13],Z=A[off+14],u=X*S-xx,v=(Z*pyS-Y*pyC)*S-yy;
   let a=A[off],b=A[off+1],c=A[off+2],d=A[off+4],e=A[off+5],f=A[off+6],g=A[off+8],l=A[off+9],m=A[off+10];
   if(Y+abs(b)+abs(e)+abs(l)<=level)continue;
   const scaleX=sqrt(a*a+b*b+c*c)||1,scaleY=sqrt(d*d+e*e+f*f)||1,scaleZ=sqrt(g*g+l*l+m*m)||1,bound=(scaleX+scaleY+scaleZ)*S*1.3;
   if(u+bound<0||u-bound>w||v+bound<0||v-bound>h||bound<.93)continue;
   if(k==='pad'||k==='box'||k==='bevel'||k==='smooth'){
    const wx=(abs(a)+abs(d)+abs(g))*S+1,hy=(abs(c*pyS-b*pyC)+abs(f*pyS-e*pyC)+abs(m*pyS-l*pyC))*S+1;
    if(u+wx<0||u-wx>w||v+hy<0||v-hy>h)continue
   }
   let R=A[off+16]*255,G=A[off+17]*255,B=A[off+18]*255,mat=A[off+15],r=A[off+3],base=Z*pyC+Y*pyS;
   if(mat===SEA){continue}
   if(mat===STICKER){R=63;G=129;B=171}
   const textura=mat===PITCH||mat===TILE||mat===STONE||mat===WATER||mat===WOODMAT||mat===LAWN||mat===STRIPE,claro=argb(.88*R,.91*G,.94*B);
   const lx=(-.43*a+.74*b+.44*c)/scaleX,ly=(-.43*d+.74*e+.44*f)/scaleY,lz=(-.43*g+.74*l+.44*m)/scaleZ;
   for(let i=0,j=0;i<V.length;i+=8,j++){
    let x=V[i],y=V[i+1],z=V[i+2];
    if(r>0){x+=r*(V[i+3]-x)/scaleX;y+=r*(V[i+4]-y)/scaleY;z+=r*(V[i+5]-z)/scaleZ}
    if(r<0){x-=r*(V[i+6]-x)/scaleX;z-=r*(V[i+7]-z)/scaleZ}
    let P=b*x+e*y+l*z,Q=c*x+f*y+m*z;
    vxP[j]=u+(a*x+d*y+g*z)*S;vyP[j]=v+(Q*pyS-P*pyC)*S;vzP[j]=base+Q*pyC+P*pyS;
    litP[j]=lx*V[i+3]+ly*V[i+4]+lz*V[i+5]
   }
   for(let i=0;i<I.length;i+=3){
    let j=I[i],o=I[i+1],q=I[i+2],x=vxP[j],y=vyP[j],bx=vxP[o]-x,by=vyP[o]-y,cx=vxP[q]-x,cy=vyP[q]-y,det=bx*cy-cx*by;
    if(det>=-.00001)continue;
    const L=max(0,Math.ceil(x+min(0,bx,cx))),T=max(0,Math.ceil(y+min(0,by,cy))),U=min(w-1,floor(x+max(0,bx,cx))),H=min(h-1,floor(y+max(0,by,cy)));
    if(L>U||T>H)continue;
    if(L>U||T>H)continue;
    const val=(litP[j]+litP[o]+litP[q])/3,bright=mat===NEON||mat===LAMP?1.16:.69+round(max(0,val+.16)*4)*.097;
    const shade=argb(R*bright,G*bright,B*(.24+.79*bright));
    const u1=cy/det,u2=-cx/det,v1=-by/det,v2=bx/det,l0=vzP[j],l1=vzP[o]-l0,l2=vzP[q]-l0;
    for(let iy=T;iy<=H;iy++){
     let s=(L-x)*u1+(iy-y)*u2,t=(L-x)*v1+(iy-y)*v2;
     for(let ix=L,index=iy*w+L;ix<=U;ix++,index++,s+=u1,t+=v1){
      if(s<-.00002||t<-.00002||s+t>1.00002)continue;
      let z=l0+s*l1+t*l2;
      if(z<D[index]-.0001)continue;
      D[index]=z;
      // (Mundo dos Robôs) Textura e listras só para os materiais que têm (o resultado é o mesmo, sem contas à toa).
      if(!textura){C[index]=shade;continue}
      const gx=ix+xx,gy=iy+yy,tx=floor(gx*grain/S),ty=floor(gy*grain/S);
      const pattern=mat===PITCH&&floor(gx/(S*1.241))%2===0||mat===TILE&&(tx%14===0||ty%9===0)||mat===STONE&&(ty%9===0||(tx+floor(ty/9)*7)%15===0)||mat===WATER&&abs((ty*31+tx*7)%113)<4||mat===WOODMAT&&ty%6===0||mat===LAWN&&abs((tx*31+ty*17)%117)<4;
      if(mat===STRIPE&&floor(atan2(ix-u,iy-v)*3.823)%2===0)C[index]=0xfff9ffff;
      else C[index]=pattern?claro:shade
     }
    }
   }
  }
 }
}
let plate2D;
function finishPlane(buf,S,xx,yy){
 const {depth:d,color:c,w,h}=buf;
 for(let i=w;i<c.length-w;i++){
  if(!c[i])continue;
  const diff=d[i]-min(d[i-1],d[i+1],d[i-w],d[i+w]);
  if(diff>.291)c[i]=0xff000000|((c[i]&0xfefefe)>>1)+0x17100b;
  else if(d[i-w-2]-d[i]>.22)c[i]=0xff000000|((c[i]&0xfefefe)>>1)+((c[i]&0xfcfcfc)>>2)
 }

 // Recorte de cada letreiro. O atlas inteiro é criado uma única vez.
 if(!plate2D){
  const sheet=atlasCanvas(madeCanvas(1,1));
  plate2D=new Uint32Array(sheet.getContext('2d').getImageData(0,0,2048,2048).data.buffer);
  sheet.width=sheet.height=1
 }
 const {ar:a,n}=fixed.items.get('face');
 for(let i=0;i<n*STRIDE;i+=STRIDE){
  if(abs(a[i])<.21)continue;
  const sw=min(768,round(abs(a[i])*2*S)),sh=min(416,round(abs(a[i+5])*2*S*pyC)),t=a[i+7];
  let x=round(a[i+12]*S-xx-sw/2),y=round((pyS*a[i+14]-pyC*a[i+13])*S-yy-sh/2);
  if(x>=w||y>=h||x+sw<0||y+sh<0||!sw||!sh)continue;
  const tx=t%4*512,ty=floor(t/4)*256;
  for(let l=max(0,-y);l<min(sh,h-y);l++){
   const line=(ty+floor((l+.5)*256/sh))*2048+tx;
   for(let j=max(0,-x);j<min(sw,w-x);j++){
    let v=plate2D[line+floor((j+.5)*512/sw)];if(v>>>24>96)c[(y+l)*w+x+j]=v
   }
  }

 }
}
// (Mundo dos Robôs) O zoom ainda está indo para o alvo, ou o dedo/mouse/teclado está movendo o mapa.
function camAndando(c){
 if(typeof target==='undefined'||!target||!target.w||!c.w)return false;
 // Seguir um robô também move a câmera, mas devagar: esse caso refaz o recorte como antes (só zoom, arrasto e setas contam).
 return abs(c.w-target.w)>target.w*.003||(typeof touches!=='undefined'&&touches.size>0)||(typeof keys!=='undefined'&&keys.size>0)
}
class PixelCity{
 constructor(c){this.screen=c;this.g=c.getContext('2d');this.rev=-1;this.layer=madeCanvas(1,1)}
 resize(w,h){if(w!==this.screen.width||h!==this.screen.height){this.screen.width=w;this.screen.height=h}}
 bake(){
  let z=cityTop();const S=this.S=min(16,max(4,floor(sqrt(6250000/(376*(105-z)*pyS)))));
  this.x0=-188*S;this.y0=2*floor((z*pyS-32)*S/2);
  let base=this.base=bufferPlane(376*S,min(15000,Math.ceil((97*pyS+5)*S)-this.y0));
  raster2D(base,fixed,S,this.x0,this.y0);finishPlane(base,S,this.x0,this.y0);
  // Nível de detalhe para o panorama. Os sprites antigos são aplicados
  // depois, na resolução da tela. Não reduzimos a nitidez do campus.
  const small=bufferPlane(base.w/2,floor(base.h/2));
  for(let j=0;j<small.h;j++)for(let i=0,a=j*small.w,b=j*2*base.w;i<small.w;i++,a++,b+=2){
   const p=base.color[b],q=base.color[b+1],r=base.color[b+base.w],s=base.color[b+base.w+1];
   const rb=(((p&0xff00ff)+(q&0xff00ff)+(r&0xff00ff)+(s&0xff00ff))>>>2)&0xff00ff;
   const g=(((p&0xff00)+(q&0xff00)+(r&0xff00)+(s&0xff00))>>>2)&0xff00;
   small.color[a]=rb|g|(p&0xff000000);small.depth[a]=base.depth[b]
  }
  this.wide={base:small,S:S*.5,x0:this.x0*.5,y0:this.y0*.5};
  this.rev=revision;this.tile=null
 }
 paint(cam,t,sky){
  if(this.rev!==revision)this.bake();
  const {screen,g}=this,W=screen.width,H=screen.height,aspect=W/H;
  const factor=W/cam.w;
  let area=cam.w>110&&factor<=this.S*.72?this.wide:this;
  // A escala vem do canvas final (incluindo DPR). Usa uma janela de alta
  // resolução, com margem de movimento e uma faixa de reuso sem ampliar.
  // Não depende de ficar parado nem da largura lógica da câmera.
  if(highRes&&factor>this.S*1.008){
   const prev=this.tile;
   const cap=sqrt(3350000/(W*H)),want=factor*min(1.145,cap);
   const s=prev&&prev.S>=factor*.999&&prev.S<=want*1.042?prev.S:want;
   const a=floor((cam.x-cam.w*.5)*s),b=floor((cam.z*pyS-cam.y*pyC-cam.w/aspect*.5)*s);
   const dw=Math.ceil(cam.w*s),dh=Math.ceil(cam.w*s/aspect);
   // (Mundo dos Robôs) Câmera em movimento (zoom, arrasto): refazer o recorte de alta resolução custa centenas de ms
   // na CPU e travava o zoom. Enquanto ela anda, reusa o recorte que já existe (ampliado, se cobrir a tela) ou o mapa
   // inteiro; o recorte nítido é refeito quando a câmera para.
   const cobre=q=>{if(!q)return false;const k=q.S,u=floor((cam.x-cam.w*.5)*k),v=floor((cam.z*pyS-cam.y*pyC-cam.w/aspect*.5)*k);
    return u>=q.x0&&v>=q.y0&&u+Math.ceil(cam.w*k)<=q.x0+q.base.w&&v+Math.ceil(cam.w*k/aspect)<=q.y0+q.base.h};
   const precisa=!prev||prev.S!==s||a<prev.x0+2||b<prev.y0+2||a+dw+2>prev.x0+prev.base.w||b+dh+2>prev.y0+prev.base.h;
   if(precisa&&camAndando(cam))area=cobre(prev)&&prev.S>=factor*.45?prev:this;
   else{
    if(precisa){
     const w=128*Math.ceil((dw+max(196,.235*dw))/128),h=128*Math.ceil((dh+max(184,.235*dh))/128);
     const x0=a-floor((w-dw)/2),y0=b-floor((h-dh)/2);
     const base=prev&&prev.base.w===w&&prev.base.h===h?prev.base:bufferPlane(w,h);
     base.color.fill(0);base.depth.fill(-999);
     // Os blocos históricos são desenhados por cima em sua própria resolução.
     const inside=!!atlasGeralt&&y0/s>origem*pyS+.25&&(y0+h)/s<origem*pyS+45.3&&
       (x0/s>1.5&&(x0+w)/s<100.5||x0/s>-100.5&&(x0+w)/s< -1.5);
     if(!inside){raster2D(base,fixed,s,x0,y0);finishPlane(base,s,x0,y0)}
     this.tile={base,S:s,x0,y0}
    }
    area=this.tile
   }
  }

  const {base,S,x0,y0}=area;
  const xx=round((cam.x-cam.w/2)*S),yy=round((cam.z*pyS-cam.y*pyC-cam.w/aspect/2)*S),w=min(base.w,128*Math.ceil((cam.w*S+1)/128)),h=min(base.h,128*Math.ceil((cam.w*S/aspect+1)/128));
  const x=max(xx,x0),y=max(yy,y0),dx=x-x0,dy=y-y0;
  if(this.layer.width!==w||this.layer.height!==h||!this.frame){
   this.layer.width=w;this.layer.height=h;this.ctx=this.layer.getContext('2d');this.image=this.ctx.createImageData(w,h);
   this.frame={w,h,color:new Uint32Array(this.image.data.buffer),depth:new Float32Array(w*h)}
  }
  const f=this.frame,layer=this.layer,vector=[];
  // (Mundo dos Robôs) Visão geral (a cidade inteira na tela): montar a camada (cópia do mapa, peças que se mexem e
  // ~150 robôs) custa mais que o quadro inteiro do 3D, e de tão longe o movimento é menor que um pixel. Com a câmera
  // parada ela é remontada a 30 quadros por segundo e reaproveitada nos outros; de perto, todo quadro, como antes.
  const chaveQ=[x,y,w,h,S,dx,dy].join(),pular=area===this.wide&&chaveQ===this.chaveQ&&t>=this.tQ&&t-this.tQ<1/30;
  if(!pular){this.chaveQ=chaveQ;this.tQ=t}
  if(!pular){
  for(let j=0;j<h;j++){
   let i=(j+dy)*base.w+dx,n=min(w,base.w-dx);
   if(n<w||j+dy>=base.h){f.color.fill(0,j*w,(j+1)*w);f.depth.fill(-999,j*w,(j+1)*w)}
   if(n>0&&j+dy<base.h){f.color.set(base.color.subarray(i,i+n),j*w);f.depth.set(base.depth.subarray(i,i+n),j*w)}
  }
  raster2D(f,live,S,x,y);
  this.ctx.putImageData(this.image,0,0);
  const ct=this.ctx;ct.imageSmoothingEnabled=false;
  for(const [r,p] of poses.slice().sort((a,b)=>a[1].z-b[1].z)){
   if(p.hidden||atlasGeralt&&inOldMap(p))continue;
   const u=round(p.x*S-x),v=round((p.z*pyS-p.y*pyC)*S-y);
   if(u< -S*2||u>w+S*2||v< -S*2||v>h+S*3)continue;
   if(highRes&&W/cam.w>=6){vector.push([r,p,p.x*S-x,(p.z*pyS-p.y*pyC)*S-y]);continue}
   const sprite=actorSprite(r,p,t),scale=(p.size||.711)*S/14.7,deep=p.z*pyC+p.y*pyS,sw=round(38*scale),sh=round(46*scale),left=u-round(sw/2),top=v-round(41*scale);
   if(!this.patch)this.patch=madeCanvas(38,46);
   const patchCtx=this.patch.getContext('2d',{willReadFrequently:true});
   if(!this.mask)this.mask=patchCtx.createImageData(38,46);
   this.mask.data.set(sprite.data);
   if(p.mood==='bravo')for(let k=0;k<this.mask.data.length;k+=4){const a=this.mask.data;a[k]=a[k]*.32+170;a[k+1]=a[k+1]*.21;a[k+2]=a[k+2]*.245}
   if(!['dive','float','sunbathe'].includes(p.pose)){
    const inWater=p.x>35&&p.z>20&&['swim','block','throw'].includes(p.pose);
    for(let row=0;row<46;row++){
     const j=top+floor((row+.5)*sh/46);
     if(j<0||j>=h||p.pose==='ride'&&j<v-3*scale)continue;
     const limit=deep+max(0,(v-j)/S)*.78+.452;
     for(let col=0;col<38;col++){
      const i=left+floor((col+.5)*sw/38);
      if(i<0||i>=w)continue;
      if(f.depth[j*w+i]>limit||inWater&&j>(p.z*pyS-.409*pyC)*S-y)this.mask.data[(row*38+col)*4+3]=0
     }
    }
   }
   patchCtx.putImageData(this.mask,0,0);
   ct.save();ct.translate(u,v);
   if(p.pose==='dive')ct.rotate(p.tilt*.87);
   else if(p.pose==='sunbathe'||p.pose==='float')ct.rotate(.835);
   else ct.rotate(-(p.bank||0));
   ct.drawImage(this.patch,left-u,top-v,sw,sh);ct.restore();
   if(p.football){
    ct.fillStyle='#'+camisaFC[p.team];ct.fillRect(u-7*scale,v-29*scale,14*scale,max(1,3*scale));
    if(p.cry)for(let i of sides){ct.fillStyle='#4bdeff';ct.fillRect(u+(i*4.4-1)*scale,v-(18-ciclo(t*1.5+i*.23,1)*7)*scale,scale*2.1,scale*3.6)}
    if(p.marker){ct.fillStyle=p.marker==='in'?'#50ffaa':'#ff3d5d';for(let i=0;i<5;i++)ct.fillRect(u-(i+.5)*scale,v-(42+(p.marker==='in'?1:-1)*(2-i))*scale,scale*(2*i+1),scale)}
   }
   if(p.mood==='bravo')steam2d(ct,u,v,t,scale*.72);
   if(p.mood==='feliz'&&p.fx!==undefined)for(let i=0;i<20;i++){let v0=(p.fx*.716+i*.159)%1;ct.fillStyle='#'+confetti[i%6];ct.fillRect(u+(i%2?1:-1)*(.42+.99*v0)*S,v-(1.93+arc(v0)*.67-v0)*S,max(1,.114*S),max(1,.221*S))}
  }
  }
  const zoom=W/(cam.w*S);g.fillStyle='#1f9fb4';g.fillRect(0,0,W,H);g.imageSmoothingEnabled=zoom<.995;g.imageSmoothingQuality='low';
  g.drawImage(layer,(x-xx)*zoom,(y-yy)*zoom,w*zoom,h*zoom);
  if(vector.length){
   g.save();g.translate((x-xx)*zoom,(y-yy)*zoom);
   for(let [r,p,u,v] of vector)crispCity(g,r,p,t,u,v,zoom,S,f);
   g.restore()
  }
  bolasDeCampo(g,cam,W,H);
  overlayMaps(g,-xx*zoom,-yy*zoom,zoom*S,W,H,t);
  if(sky>.001){
   g.fillStyle='rgba(255,132,51,'+(.24*min(sky,2-sky))+')';g.fillRect(0,0,W,H);g.fillStyle='rgba(16,20,83,'+(.317*sky)+')';g.fillRect(0,0,W,H);
   if(sky>1)for(let [k,{ar,n}] of fixed.items)if(k==='halo')for(let i=0;i<STRIDE*n;i+=STRIDE){
    const a=(ar[i+12]*S-xx)*zoom,b=((ar[i+14]*pyS-ar[i+13]*pyC)*S-yy)*zoom,r=1.67*S*zoom;
    if(a<-r||a>W+r||b<-r||b>H+r)continue;
    const grad=g.createRadialGradient(a,b,0,a,b,r);grad.addColorStop(0,'#ffcb5588');grad.addColorStop(1,'#ffdf6400');g.fillStyle=grad;g.fillRect(a-r,b-r,r*2,r*2)
   }
  }
  return viewBasis(cam.x,cam.y,cam.z,0,PXANGLE,cam.w,aspect)
 }
}
