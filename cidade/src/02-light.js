// Materiais da maquete, sombras projetadas e acabamento da lente.
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 a;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in vec4 bx;
layout(location=4) in vec4 by;
layout(location=5) in vec4 bz;
layout(location=6) in vec4 center;
layout(location=7) in vec4 col;
uniform mat4 camera,light;
uniform float time;
out vec3 wp,N,C,q;
out vec2 tc;
out vec4 sc;
flat out highp int mt;
flat out highp vec2 arg;
void main(){
 mat3 B=mat3(bx.xyz,by.xyz,bz.xyz);
 vec3 size=max(vec3(0.0001),vec3(length(bx.xyz),length(by.xyz),length(bz.xyz)));
 vec3 p=a;
 float r=bx.w;
 if(r>0.)p+=r*(normal-a)/size;
 if(r<0.)p.xz+=(-r)*(uv-a.xz)/size.xz;
 wp=B*p+center.xyz;
 N=normalize(B*(normal/(size*size)));
 q=a;C=col.xyz;tc=uv;mt=int(center.w+.5);arg=vec2(by.w,bz.w);
 if(mt==18){wp.x+=.085*uv.y*uv.y*sin(time*1.6+wp.z*1.55+wp.x*.73);}
 if(mt==12){wp.x+=.018*sin(time*1.24+wp.y*.5+center.x*1.6);}
 sc=light*vec4(wp,1.);
 gl_Position=camera*vec4(wp,1.);
}`;
const ZFS=`#version 300 es
precision highp float;
void main(){}`;
const FS=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
uniform sampler2DShadow sunTex;
uniform sampler2D atlas;
uniform vec3 eye,sun;
uniform float time,night,dusk,texel;
in vec3 wp,N,C,q;
in vec2 tc;
in vec4 sc;
flat in highp int mt;
flat in highp vec2 arg;
out vec4 outColor;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
 p3+=dot(p3,p3.yzx+19.19);return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float shadows(float nl){
 vec3 u=sc.xyz*.5+.5;
 if(min(min(u.x,u.y),min(1.-u.x,1.-u.y))<.003)return 1.;
 u.z-=.00022+min(.001,(1.-max(0.,nl))*.00098);
 float s=0.;
 for(int i=0;i<8;i++){
 float a=2.39996*float(i);
 vec2 o=vec2(sin(a),cos(a))*sqrt(float(i)+.5)*texel*.77;
 s+=texture(sunTex,u+vec3(o,0));
 }
 return s*.125;
}
float crest(vec2 p){
 return sin(3.*p.x+.8*sin(2.*p.y+time)+.94*time)+sin(4.3*p.y+sin(2.*p.x+time)-time*1.16)+.42*sin(p.y*8.7-p.x*5.4+time*1.7);
}
void main(){
 vec3 n=normalize(N),base=C;
 vec2 p=wp.xz;
 float emit=0.,gloss=.37,expo=50.,fres=.14;
 if(mt==14){
  float k=clamp(1.-length(tc*2.-1.),0.,1.);
  outColor=vec4(C,k*k*arg.x*(.19+night*.95+dusk*.25+(wp.x>0.&&wp.z< -46.? .49:0.)));return;
 }
 if(mt==9){
  vec2 origin=vec2(mod(arg.x,4.),floor(arg.x/4.));
  vec4 label=texture(atlas,(origin+vec2(tc.x,1.-tc.y)*.988+.006)*vec2(.25,.125));
  if(label.a<.45)discard;
  base*=label.rgb;emit=arg.y;gloss=.04;
 }
 if(mt==19){float u=atan(q.x,q.z);base=mix(C,vec3(1.,.956,.83),smoothstep(-.06,.06,cos(8.*u)));}
 if(mt==1){
  float k=noise(p*1.44)*.08+noise(p*.45)*.16+noise(p*9.)*.08;
  base=mix(base,vec3(.34,.68,.18),k*1.65);
  base*=.96+.085*noise(p*14.);
  gloss=.035;
 }
 if(mt==2){
  vec2 u=abs(n.y)>.5?p:vec2(p.x+p.y,wp.y);
  float f=noise(u*vec2(1.3,26.)+.35*noise(7.*u));
  base*=.92+.116*f;
  base+=vec3(.02,.013,.006)*sin(35.*u.y+1.2*sin(u.x*4.));
  gloss=.17;
 }
 if(mt==3||mt==17){
  vec2 u=abs(n.y)>.5?p:vec2(abs(n.x)>.6?wp.z:wp.x,wp.y);
  u*=mt==3?vec2(1.36,1.83):vec2(3.4);
  if(mt==3)u.x+=.5*mod(floor(u.y),2.);
  vec2 d=abs(fract(u)-.5);
  float j=smoothstep(.428,.498,max(d.x,d.y)+min(d.x,d.y)*.038);
  base*=.943+.092*hash(floor(u))-.128*j+.044*noise(u*14.);
  gloss=.09;
 }
 if(mt==10||mt==12||mt==18||mt==13){
  gloss=mt==12?.21:.057;expo=24.;
  if(mt==12){base*=.94+.09*noise(p*7.1+wp.y);base*=1.+.11*q.y;}
  if(mt==18){base*=.57+tc.y*.59;gloss=.095;}
  if(mt==13){base*=.97+.04*noise(p*19.)+.06*mod(floor(p.x*1.3),2.);}
 }
 if(mt==4){gloss=.34;expo=94.;fres=.43;base+=vec3(.065,.1,.145)*max(0.,n.y+.2);}
 if(mt==11){gloss=.77;expo=62.;fres=.32;}
 if(mt==8||mt==15){emit=1.;}
 if(mt==7){emit=.52+night*.58+dusk*.19;}
 if(mt==16){
  base+=vec3(.06,.17,.22)*smoothstep(-.4,.9,q.y);
  base+=vec3(.23,.26,.26)*(.055>abs(q.x-.65*q.y+.42)?.65:0.);
  gloss=.48;emit=.23+.42*night;
 }
 if(mt==5||mt==6){
  vec2 u=p*(mt==5?.76:1.);
  float a=crest(u);
  n=normalize(vec3((a-crest(u+vec2(.05,0.)))*.57,1.,(a-crest(u+vec2(0.,.05)))*.48));
  float ca=smoothstep(.74,.99,1.-abs(.5*sin(a*1.4)+.5*cos(2.*u.x+u.y*3.+time*.8)));
  float wave=noise(u*1.1-time*.12);
  base=mix(C,vec3(.24,.96,.94),.15+.18*wave+.064*a+ca*(mt==6?.26:.08));
  if(mt==5){
   float far=smoothstep(42.,64.,max(abs(wp.z),abs(wp.x)-19.));
   base=mix(base,vec3(.032,.502,.654),far*.88);
   float foam=abs(length(max(abs(p)-vec2(60.4,41.4),0.))-2.88-.09*a);
   base+=vec3(.53,.45,.33)*(1.-smoothstep(.035,.105,foam));
  }else{
   vec2 tile=fract(u*2.43+n.xz*.75);
   base+=.06*smoothstep(.45,.5,max(abs(tile.x-.5),abs(tile.y-.5)));
  }
  gloss=.78;expo=130.;fres=.27;
 }
 float nl=dot(n,sun),sky=n.y*.5+.5;
 float sh=(emit>.9||nl<-.04)?0.:shadows(nl);
 vec3 warm=mix(vec3(1.02,.966,.862),vec3(1.12,.70,.43),dusk);
 warm=mix(warm,vec3(.45,.52,.91),night);
 vec3 indirect=mix(vec3(.49,.43,.48),vec3(.643,.725,.793),sky);
 indirect=mix(indirect,vec3(.52,.43,.63),dusk*.63);
 indirect=mix(indirect,vec3(.208,.257,.484)+.07*sky,night);
 float diffuse=pow(max(0.,nl),.71);
 vec3 lightness=indirect*(.89+.11*sh)+warm*diffuse*(.423+.12*dusk)*sh;
 lightness+=vec3(.081,.064,.035)*(1.-sky)*(1.-night);
 vec3 H=normalize(eye+sun);
 float f=pow(1.-max(dot(eye,n),0.),3.);
 vec3 reflection=reflect(-eye,n);
 float spec=pow(max(dot(n,H),0.),expo);
 float side=pow(max(dot(n,normalize(vec3(.32,.69,-.65))),0.),14.);
 // Luz lilás só dentro das salas do Império do Geralt (x 1..101, depois da rua do aeroporto em z=-87,3); antes valia
 // para tudo com z<-46 e x>1 e manchava o mar e a pista do aeroporto num retângulo mais claro.
 if(mt!=5&&wp.z< -88.&&wp.z> -158.&&wp.x>1.&&wp.x<101.)lightness=mix(lightness,vec3(.71,.735,.948)*(.76+.32*sky),.51);
 vec3 result=base*lightness;
 result+=gloss*(.82*spec*sh*warm+side*vec3(.38,.52,.57));
 result+=f*fres*vec3(.73,.91,1.)*(.46+.54*sky);
 if(mt==4||mt==11||mt==0||mt==5||mt==6){
  float soft=exp(-8.*abs(reflection.y-.64));
  result+=gloss*.19*(.5+.5*reflection.y)*vec3(.64,.8,1.)*soft;
  result+=vec3(1.,.99,.87)*smoothstep(.971,.997,dot(reflection,normalize(vec3(-.45,.47,.72))))*gloss*.79;
 }
 if(mt==4)result+=.1*vec3(.62,.83,1.)*smoothstep(.2,.75,reflection.y);
 if(mt==1||mt==12||mt==18)result+=vec3(.10,.075,.0)*max(nl,0.)*sh;
 if(mt==7||mt==8)result+=vec3(.07,.04,.01);
 result=mix(result,base*(1.+.12*night),emit);
 outColor=vec4(result,1.);
}`;
const QUAD=`#version 300 es
precision highp float;
out vec2 tc;
void main(){tc=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(tc*2.-1.,0.,1.);}`;
const FINAL=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 tc;
uniform sampler2D scene,depths;
uniform vec2 pix;
uniform float width,night,dusk,quality,focus;
out vec4 frag;
float lum(vec3 p){return dot(p,vec3(.26,.61,.13));}
void main(){
 vec2 u=tc;
 vec3 c=texture(scene,u).rgb;
 float z=texture(depths,u).r;
 float ao=0.,bloom=0.;
 vec3 halo=vec3(0.);
 float sz=clamp(.39/width/pix.x,3.,32.);
 for(int i=0;i<12;i++){
  float a=2.399963*float(i);
  float r=(float(i)+.6)/12.;
  vec2 d=vec2(cos(a),sin(a))*pix;
  vec2 offset=d*(1.+sz*r*r);
  float nearZ=texture(depths,u+offset).r, farZ=texture(depths,u-offset).r;
  float dz=(z-min(nearZ,farZ))*420.;
  float k=(2.*z-nearZ-farZ)*420.;
  float dist=(1.+sz*r*r)*width*pix.x;
  ao+=smoothstep(.18,.85,k/(dist+.001))*(1.-smoothstep(.35,1.45,dz));
  vec3 lit=texture(scene,u+d*(1.5+17.*r*r)).rgb;
  halo+=lit*smoothstep(.79,1.,max(lum(lit),max(lit.g,lit.r)*.88));
 }
 float edge=abs(tc.y-.49)*2.;
 float defocus=focus*smoothstep(.61,1.02,edge);
 vec3 blur=vec3(0.);
 float w=0.;
 for(int j=0;j<8;j++){
  float a=float(j)*2.399963;
  vec2 d=vec2(cos(a),sin(a))*pix;
  vec3 other=texture(scene,u+d*(.75+defocus*.94*sqrt(float(j)+.5))).rgb;
  blur+=other;w+=1.;
 }
 c=mix(c,blur/w,.16+.76*defocus);
 c*=1.-vec3(.033,.035,.031)*min(ao,11.);
 c+=halo*(.008+.023*night+.01*dusk);
 float l=lum(c);
 c=mix(vec3(l),c,1.066);
 c=1.045*(c-.46)+.46;
 c*=1.035-.212*dot(tc-.5,tc-.5);
 c+=dusk*vec3(.052,.012,.015);
 frag=vec4(c,1.);
}`;
function lighting(cam,w,h,t,style,side){
 const dusk=max(0,1-abs(style-1)),night=max(0,style-1);
 const a=-.87-dusk*.32,e=.896-.29*dusk;
 return {camera:viewBasis(cam.x,cam.y,cam.z,cam.a,cam.e,cam.w,w/h),
 light:viewBasis(0,1,cityTop()*.5+22,a,e,max(280,150-cityTop()),1,400),
 eye:[sin(cam.a)*cos(cam.e),sin(cam.e),cos(cam.a)*cos(cam.e)],sun:[sin(a)*cos(e),sin(e),cos(a)*cos(e)],
 time:t%8192,night,dusk,texel:1/side,width:cam.w,focus:cam.w<22?.81:.56,pix:[1/w,1/h]};
}
