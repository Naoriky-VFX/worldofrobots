// Identidades da Etapa A · V2. A posição é independente da identidade.
const roster=[["Claude","Líder · Estrela","#F2A65A","estrela"],
["Codex","Visor frontal","#5FD3B0","visor"],
["Antigravity","Antena suspensa","#A98BFF","flutua"],
["Ajudante","Corpo compacto","#9DB3C6","mini"],
["OpenCode","Duas antenas","#4FA3FF","dupla"],
["Heitor","Percepção","#00CFEA","antena"],
["Rafael Lucas","Interpretação","#397CFF","cartoes"],
["Leandro","Juiz de cena","#CD8856","claquete"],
["Bianca","Iniciativa","#9EDD21","seta"],
["Elias","Juiz da conversa","#AC65FF","balao"],
["Raka Docinho","Emoções","#FF459B","coracao"],
["Bigode","Memória e estudo","#FFCA05","livro"],
["Med","Pesquisa","#24DF7C","lupa"],
["Wagner","Juiz Horadrim","#FF3B51","carimbo"],
["Cecília","Lições","#EAF5FF","lousa"],
["Alice","Geração","#FF821D","cubo_luz"],
["Joaquim","Revisor universal","#0DEBBB","prancheta"],
["Efenex","Fala","#FF9380","microfone"],
["Yuri","Reflexão noturna","#858DFB","lua"],
["Naoriky","Regras e notas","#9CB8D3","fichario"],
["Theo","Etnografia","#D97706","lupa"],
["Caio","Aprender com a galera","#14B8A6","caderninho"]];
const characters=roster.map(([name,role,col,token],id)=>({id,name,role,col,token,point:ZERO,label:ZERO,action:'',speech:'',family:id<5?'BSPA':'Geralt'}));
const clients=new Map();
function head(c,led,key,t,mood){
 const light=tint(c,WHITE,.17),dark=tint(c,INK,.29),glass='070e29',e=led;
 // A concha arredondada é dividida em face, friso e fones.
 box(0,0,0,1.364,1.063,1.074,c,.382);
 box(0,-.009,.264,1.285,.923,.646,light,.3);
 box(0,-.014,.409,1.202,.816,.483,dark,.239,METAL);
 box(0,-.006,.471,1.127,.744,.421,glass,.21,GLASS);
 for(let i of sides){
  rod([i*.596,.003,-.018],[i*.752,.003,-.018],.256,dark,METAL,'drum');
  rod([i*.718,.003,-.018],[i*.785,.003,-.018],.2,light,0,'drum');
  rod([i*.786,.003,-.018],[i*.795,.003,-.018],.111,e,LAMP);
  const x=i*.235;
  if(mood==='feliz'||mood==='triste'){
   const d=mood==='feliz'?1:-1;
   chain([[x-.098,-.035*d,.689],[x,.065*d,.69],[x+.098,-.035*d,.688]],.039,e,NEON,true);
   ball(x-.098,-.035*d,.688,.039,e,NEON);ball(x+.098,-.035*d,.688,.039,e,NEON);
  }else if(mood==='bravo'){
   rod([x-.083*i,-.035,.689],[x+.085*i,.098,.689],.057,'ff7755',NEON)
  }else if(sin(t*1.741+.181)>.997)box(x,0,.689,.19,.044,.051,e,.015,NEON);
  else {
   orb(x,.012,.689,.073,.15,.038,e,NEON,'gem');
   bead(x-.017,.092,.725,.023,WHITE,NEON)
  }
  if(mood==='feliz'||key==='coracao')orb(i*.371,-.137,.672,.062,.034,.015,'ff8194',NEON,'gem')
 }
 if(mood==='feliz')chain([[-.061,-.126,.69],[0,-.172,.69],[.062,-.126,.69]],.017,e,NEON);
 if(mood==='triste')chain([[-.065,-.175,.69],[0,-.128,.69],[.065,-.175,.69]],.017,e,NEON);
 if(key==='mini')return;
 // Acessórios da equipe.
 if(key==='coracao'){
  for(let i of sides)group(.246+i*.155,.541,.216,0,()=>orb(0,0,0,.176,.153,.101,'ff2869'),0,i*.391);
  ball(.246,.528,.321,.101,'ff9cae');
  for(let i of sides)ball(i*.443,.463,-.024,.095,'ffbaeb')
 }else if(key==='visor'){
  cyl(0,.465,0,.436,.127,'208579');orb(0,.446,.256,.63,.103,.522,'24cd91');
  box(0,.518,.558,.291,.107,.068,LEMON,.031,LAMP)
 }else if(key==='dupla'||key==='fichario'||key==='caderninho'){
  for(let i of sides){rod([i*.303,.429,.007],[i*.413,.723,.008],.052,STEEL,METAL);ball(i*.413,.742,.008,.095,i>0?GOLD:e,LAMP)}
 }else if(key==='flutua'||key==='cubo_luz'){
  group(0,.78+.063*sin(t*3),0,t*1.55,()=>box(0,0,0,.289,.289,.289,light,.044,LAMP),.653,.767);
  hoop(0,.597,0,.259,e,NEON);
 }else if(key==='claquete'||key==='livro'||key==='lousa'){
  if(key==='livro'){cyl(0,.436,0,.664,.101,'ff940d');orb(0,.416,0,.567,.271,.528,LEMON,0,'dome')}
  else cyl(0,.51,0,.495,.16,DARK);
  if(key==='livro')group(0,.683,0,.22,()=>{box(0,0,0,.53,.059,.463,'763541',.025);box(0,.062,0,.497,.08,.437,CREAM,.021);box(0,.13,0,.53,.051,.463,'be383a',.027)});
  if(key==='lousa')group(0,.661,0,0,()=>{box(0,0,0,.857,.053,.339,'204239',.021);for(let j=0;j<3;j++)box(-.23+.183*j,.033,0,.081,.026,.179,WHITE)},.33);
  if(key==='claquete')group(0,.687,.016,0,()=>{box(0,0,0,.822,.159,.205,DARK,.035);for(let j=0;j<4;j++)group(-.284+.199*j,0,.104,0,()=>box(0,0,0,.091,.149,.018,WHITE),0,-.368)},0,.17)
 }else if(key==='microfone'){
  for(let i of sides)rod([i*.648,.003,.032],[i*.786,.003,.032],.333,'792d84',0,'drum');
  chain([[.734,0,.026],[.697,-.29,.44],[.378,-.195,.657]],.033,INK);ball(.368,-.197,.699,.078,DARK)
 }else if(key==='carimbo'){
  cyl(0,.544,0,.349,.091,'55162e');cyl(0,.637,0,.148,.167,WOOD);orb(0,.736,0,.286,.086,.23,GOLD)
 }else if(key==='lupa'){
  cyl(0,.457,0,.748,.067,'f2b34a');orb(0,.461,0,.529,.27,.529,'ffdc7b',0,'dome');cyl(0,.56,0,.492,.1,dark)
 }else if(key==='cartoes'||key==='prancheta'){
  for(let i of sides)group(i*.101,.591,0,i*.241,()=>{box(0,0,0,.401,.071,.507,WHITE,.026);box(0,.039,0,.33,.024,.392,i>0?LEMON:PINK,.011)},.167,.129*i)
 }else{
  rod([0,.455,0],[0,.763,0],.049,STEEL,METAL);cyl(0,.553,0,.125,.096,dark,METAL);
  if(key==='estrela')star(0,.828,0,.262,LEMON,LAMP);
  else if(key==='lua'){ball(0,.818,0,.182,GOLD,LAMP);ball(.066,.868,.057,.157,'5f4fbb')}
  else if(key==='seta')rod([0,.615,0],[0,.972,0],.188,'c2ff59',LAMP,'cone');
  else if(key==='balao'){orb(0,.806,0,.241,.164,.09,WHITE);for(let i=-1;i<=1;i++)bead(.102*i,.812,.083,.03,VIOLET)}
  else ball(0,.813,0,.143,e,LAMP)
 }
}
function iconHand(choice,x,y,z){
 const m='fff8ee';
 if(choice===0)ball(x,y,z,.174,m);
 if(choice===1){box(x,y,z,.31,.327,.159,m,.079);for(let i=0;i<4;i++)box(x-.126+i*.085,y+.17,z,.071,.208,.088,m,.032)}
 if(choice===2){ball(x,y,z,.151,m);for(let i of sides){rod([x,y+.055,z],[x+.117*i,y+.299,z],.05,m);ball(x+.117*i,y+.298,z,.052,m)}}
}
function playRacket(ex,y,z,ping,i,t){
 const r=ping?.232:.32;
 group(ex,y,z,-i*.827,()=>{
  rod([0,0,0],[i*.126,.278,0],.046,'ff994c');
  const x=.178*i;hoop(x,.399,0,r,ping?'c5314e':'ffb51b',0,'ring',true);
  if(ping)rod([x,.399,-.037],[x,.399,.037],r,'ff3a53',SOFT,'drum');
  else for(let j=-3;j<=3;j++){
   let k=j*r*.217,l=sqrt(r*r-k*k);
   rod([x+k,.399-l,0],[x+k,.399+l,0],.012,WHITE);
   rod([x-l,.399+k,0],[x+l,.399+k,0],.012,ICE);
  }
 },.374*sin(t*(ping?3.767:2.218)),i*.112)
}
