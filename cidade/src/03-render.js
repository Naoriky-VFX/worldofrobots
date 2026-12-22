// Desenhos dos letreiros e monitores em uma única textura.
function atlasCanvas(canvas){
 const g=canvas.getContext('2d');canvas.width=2048;canvas.height=2048;
 const tile=(n,fn)=>{g.save();g.translate((n%4)*512,floor(n/4)*256);g.beginPath();g.rect(0,0,512,256);g.clip();fn();g.restore()};
 function rect(x,y,w,h,c){g.fillStyle='#'+c;g.fillRect(x,y,w,h)}
 function label(n,str,c){
  tile(n,()=>{g.fillStyle='#'+c;g.textBaseline='middle';g.textAlign='center';g.font='bold 183px "Arial Rounded MT Bold", "Arial", "DejaVu Sans", sans-serif';g.lineJoin='round';g.strokeStyle=g.fillStyle;g.lineWidth=6;g.strokeText(str,256,128,480);g.fillText(str,256,128,480)})
 }
 for(const [i,s] of ['ENGENHOCAS','IMPÉRIO DO GERALT','PARQUE','ARCADE','CAFÉ','SUCOS'].entries())label(i,s,'fffbea');
 for(let i=6;i<16;i++)tile(i,()=>{
  rect(0,0,512,256,i===10?'fff4da':'163353');
  if(i===6||i===7){
   rect(0,0,512,30,'285881');for(let j=0;j<3;j++)rect(12+j*24,8,13,13,['ff6683','ffce45','4ffbee'][j]);
   rect(0,30,86,230,'1c456a');
   for(let k=0;k<9;k++){
    rect(13,47+k*22,38+(k*29)%29,8,'568eba');
    for(let d=0;d<3;d++)rect(112+105*d+(k*17)%33,45+k*22,38+(k*28+d*32)%57,10,['4cffff','ffc84c','6cf4a1','ff82b7','89b8ff'][(d+k*i)%5]);
   }
  }else if(i===8||i===9){
   let sky=g.createLinearGradient(0,0,0,256);sky.addColorStop(0,i===8?'#633ae0':'#ff8c80');sky.addColorStop(1,'#ffc379');g.fillStyle=sky;g.fillRect(0,0,512,256);
   g.fillStyle='#fff6b1';g.beginPath();g.arc(320,116,69,0,TAU);g.fill();
   for(let k=0;k<3;k++){g.fillStyle=['#8854b2','#52479f','#173361'][k];g.beginPath();g.moveTo(0,256);for(let j=0;j<=8;j++)g.lineTo(j*66,124+31*k+44*sin(k*41+j*12.45+j*j));g.lineTo(512,256);g.fill()}
  }else if(i===10){
   for(let j=0;j<3;j++){rect(22+j*163,19,144,15,['fdab34','26affc','1ed6b2'][j]);for(let k=0;k<6-j;k++){
    const x=25+j*163+73*(k%2),y=51+64*floor(k/2);
    rect(x,y,64,53,['ffb75f','fa7899','71c1ff','5bd8bf'][(k+j)%4]);rect(x+8,y+11,47,7,'ffffff')
   }}
  }else if(i===11||i===12){
   rect(0,0,512,256,i===11?'153358':'33155e');
   for(let j=0;j<12;j++){
    const h=i===11?27+j*12+49*sin(j*12.1):33+141*abs(cos(j*2.5));
    rect(24+j*39,230-h,28,h,i===11?'20efaa':['ee5dff','63f7ff','ffbb65'][j%3]);
   }
   rect(16,234,480,5,'b3ffff')
  }else if(i===13||i===14){
   rect(0,0,512,256,i===13?'2b1064':'003763');
   for(let j=0;j<36;j++)rect(j*137%499,j*47%242,5,6,'95eeff');
   rect(244,146,22,50,'fffad1');rect(215,164,80,19,'ff4360');rect(171,210,170,8,'62f2ff');
   for(let j=0;j<10;j++){let x=39+j%5*95,y=26+51*floor(j/5);rect(x,y,58,25,j%2?'ffba45':'ef67fb');rect(x+9,y-8,39,8,'e0f2ff');rect(x+13,y+6,9,10,'16263c');rect(x+36,y+6,9,10,'16263c')}
  }else{
   rect(0,0,512,256,'26714a');for(let k=0;k<6;k++)rect(k*86,0,39,256,'2f8a4f');
   g.lineWidth=6;g.strokeStyle='white';g.strokeRect(13,12,484,232);g.beginPath();g.arc(256,128,50,0,TAU);g.stroke();rect(253,13,6,230,'ffffff');
   for(let j=0;j<11;j++)rect((j*129)%426+43,j*76%182+24,20,20,j%2?'ff5454':'62caff')
  }
 });
 for(let [j,n] of ['CENTRAL','CLUBE','ESTÚDIO','LABORATÓRIO','OBSERVATÓRIO','JOKENPÔ','LOUNGE','BANHEIROS','RECEPÇÃO','COPA','PROJETO 01','PROJETO 02','VS'].entries())label(16+j,n,'f9fcff');
 for(let q=0;q<3;q++)tile(29+q,()=>{
  let a=3126;const rnd=()=>((a=(Math.imul(1664525,a)+1013904223)>>>0)/4294967296);
  const sky=g.createLinearGradient(0,0,0,256);
  sky.addColorStop(0,['#1e1641','#091d42','#05103b'][q]);sky.addColorStop(.66,['#eb6197','#076d84','#483682'][q]);sky.addColorStop(1,['#ffb68b','#4cfaf4','#d079ea'][q]);g.fillStyle=sky;g.fillRect(0,0,512,256);
  for(let j=0;j<231;j++)rect(512*rnd(),210*rnd(),1+rnd()*3,2,q===2?'d5d1ff':'ffdaae');
  if(!q){g.fillStyle='#ffce78';g.beginPath();g.arc(323,129,53,0,TAU);g.fill();for(let k=0;k<6;k++)rect(269,136+7*k,108,k+1,'fa8894')}
  if(q!==2)for(let k=0;k<3;k++)for(let x=0;x<512;){
   let y=84+44*k+rnd()*79,w=13+rnd()*38;rect(x,y,w,246,['4b3667','33244e','121e3c'][k]);
   if(rnd()<.33)rect(x+5,y-19,3,19,'c9eaff');
   for(let j=y+8;j<255;j+=12)for(let l=x+4;l<x+w-4;l+=9)if(rnd()<.37)rect(l,j,5,6,['ffb569','fc7fad','46ffff','6c85ff'][floor(4*rnd())]);
   x+=w+3
  }
  if(q===2)for(let k=0;k<4;k++){g.beginPath();g.strokeStyle='#b6cdff';g.lineWidth=1.5;for(let i=0;i<6;i++){let x=20+k*132+i*19,y=38+rnd()*154;g.lineTo(x,y);rect(x-3,y-3,7,7,'f5e5ff')}g.stroke()}
 });
 return canvas;
}
class Motor{
 constructor(canvas,gl,side=2048){
  this.gl=gl;this.canvas=canvas;this.side=side;this.loc=new Map();
  const shader=(type,source)=>{
   const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s
  };
  const program=(v,f)=>{
   const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
   const locs={};for(const k of ['camera','light','time','sunTex','atlas','eye','sun','night','dusk','texel','pix','width','depths','scene','focus'])locs[k]=gl.getUniformLocation(p,k);
   this.loc.set(p,locs);return p
  };
  this.solid=program(VS,FS);this.depth=program(VS,ZFS);this.post=program(QUAD,FINAL);
  this.vaos=new Map;this.objects={};
  for(const [kind,m] of Object.entries(meshes)){
   const v=gl.createBuffer(),i=gl.createBuffer();
   gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,m.v,gl.STATIC_DRAW);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.i,gl.STATIC_DRAW);
   this.objects[kind]={v,i,l:m.i.length};
  }
  this.shadow=this.texture(side,side,true,true);
  this.sunFBO=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.sunFBO);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.shadow,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);this.check();
  this.atlas=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.atlas);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlasCanvas(document.createElement('canvas')));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);
  this.fbo=gl.createFramebuffer();this.upload(fixed,false);this.version=revision;
 }
 texture(w,h,depth=false,cmp=false){
  const gl=this.gl, t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,depth?gl.DEPTH_COMPONENT24:gl.RGBA8,w,h,0,depth?gl.DEPTH_COMPONENT:gl.RGBA,depth?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,null);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,depth&&!cmp?gl.NEAREST:gl.LINEAR);
  if(cmp){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)}
  return t;
 }
 check(){const g=this.gl;if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('O navegador não conseguiu preparar a superfície 3D.')}
 resize(w,h){
  const g=this.gl;if(this.w===w&&this.h===h)return;
  this.w=w;this.h=h;this.canvas.width=w;this.canvas.height=h;
  if(this.screen){g.deleteTexture(this.screen);g.deleteTexture(this.dep)}
  this.screen=this.texture(w,h);this.dep=this.texture(w,h,true);
  g.bindFramebuffer(g.FRAMEBUFFER,this.fbo);
  g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.screen,0);
  g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,this.dep,0);this.check()
 }
 upload(parts,dynamic){
  const g=this.gl;
  for(const [kind,group] of parts.items){
   let entry=this.vaos.get(group);
   if(!entry){
    const vao=g.createVertexArray(),buffer=g.createBuffer(),mesh=this.objects[kind];
    g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,mesh.v);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,mesh.i);
    for(let i=0;i<3;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,i===2?2:3,g.FLOAT,false,32,i*12)}
    g.bindBuffer(g.ARRAY_BUFFER,buffer);
    for(let i=0;i<5;i++){g.enableVertexAttribArray(3+i);g.vertexAttribPointer(3+i,4,g.FLOAT,false,STRIDE*4,i*16);g.vertexAttribDivisor(3+i,1)}
    entry={vao,buffer,kind,len:mesh.l,cap:0};this.vaos.set(group,entry);
   }
   const n=STRIDE*group.n;
   if(n===0)continue;
   g.bindBuffer(g.ARRAY_BUFFER,entry.buffer);
   if(entry.cap<n){g.bufferData(g.ARRAY_BUFFER,group.ar.byteLength,dynamic?g.DYNAMIC_DRAW:g.STATIC_DRAW);entry.cap=group.ar.length}
   g.bufferSubData(g.ARRAY_BUFFER,0,group.ar,0,n);
  }
  g.bindVertexArray(null)
 }
 draw(parts,pass){
  const g=this.gl;
  for(const [k,v] of parts.items){
   if(!v.n||((pass===2)!==(k==='halo'))||(pass===0&&(k==='face'||k==='tuft')))continue;
   const o=this.vaos.get(v);g.bindVertexArray(o.vao);g.drawElementsInstanced(g.TRIANGLES,o.len,g.UNSIGNED_SHORT,0,v.n)
  }
 }
 nearby(parts,cam,dynamic){
  const whole=cam.w>=141;
  if(whole)return parts;
  const target=dynamic?(this.nearLive??=new Parts):(this.nearFixed??=new Parts);
  const R=cam.w*.655*(1+this.h/this.w/max(.22,sin(cam.e)))+13;
  if(!dynamic&&revision===this.campusRev&&R<this.prevCut*.959&&hypot(cam.x-this.cx,cam.z-this.cz)<this.prevCut-R)return target;
  const radius=R+(dynamic?0:6);
  if(!dynamic){this.campusRev=revision;this.prevCut=radius;this.cx=cam.x;this.cz=cam.z}
  target.clear();
  for(let [kind,{ar:a,n}] of parts.items){
   let dest=target.items.get(kind);
   if(!dest){dest={ar:new Float32Array(a.length),n:0};target.items.set(kind,dest)}
   if(dest.ar.length<a.length)dest.ar=new Float32Array(a.length);
   let count=0;
   for(let i=0;i<n*STRIDE;i+=STRIDE){
    if((abs(a[i+12]-cam.x)>radius+abs(a[i])+abs(a[i+4])+abs(a[i+8]))||(abs(a[i+14]-cam.z)>radius+abs(a[i+2])+abs(a[i+6])+abs(a[i+10])))continue;
    dest.ar.set(a.subarray(i,i+STRIDE),count*STRIDE);count++
   }
   dest.n=count
  }
  this.upload(target,dynamic);return target
 }
 paint(cam,t,style){
  const g=this.gl,w=this.w,h=this.h,f=lighting(cam,w,h,t,style,this.side);
  if(this.version!==revision){this.upload(fixed,false);this.version=revision}
  const staticPass=this.nearby(fixed,cam,false),livePass=this.nearby(live,cam,true);
  if(livePass===live)this.upload(live,true);
  const bind=(i,texture)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,texture)};
  const activate=(program,mat)=>{
   g.useProgram(program);const U=this.loc.get(program);
   if(mat)g.uniformMatrix4fv(U.camera,false,mat);
   g.uniformMatrix4fv(U.light,false,f.light);
   for(const q of ['night','dusk','time','texel','width','focus'])g.uniform1f(U[q],f[q]);
   g.uniform3fv(U.sun,f.sun);g.uniform3fv(U.eye,f.eye);g.uniform2fv(U.pix,f.pix);
   return U
  };
  bind(0,null);bind(1,null);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
  g.bindFramebuffer(g.FRAMEBUFFER,this.sunFBO);g.viewport(0,0,this.side,this.side);
  g.clear(g.DEPTH_BUFFER_BIT);activate(this.depth,f.light);this.draw(staticPass,0);this.draw(livePass,0);
  g.bindFramebuffer(g.FRAMEBUFFER,this.fbo);g.viewport(0,0,w,h);
  g.clearColor(.21,.58,.75,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  const U=activate(this.solid,f.camera);
  bind(0,this.shadow);bind(1,this.atlas);g.uniform1i(U.sunTex,0);g.uniform1i(U.atlas,1);
  this.draw(staticPass,1);this.draw(livePass,1);
  g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE);g.depthMask(false);
  this.draw(staticPass,2);this.draw(livePass,2);
  g.depthMask(true);g.disable(g.BLEND);g.disable(g.DEPTH_TEST);g.bindVertexArray(null);
  g.bindFramebuffer(g.FRAMEBUFFER,null);const P=activate(this.post);
  bind(0,this.screen);bind(1,this.dep);g.uniform1i(P.scene,0);g.uniform1i(P.depths,1);g.drawArrays(g.TRIANGLES,0,3);
  return f.camera;
 }
}
