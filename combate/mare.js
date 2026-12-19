// Maré: regras puras compartilhadas por PvE e pelos dois clientes do duelo.
const Mare=(()=>{
 const cap=(x,l,h)=>Math.min(h,Math.max(l,x));
 const cost=g=>g.fruta?g.desp||g.c>=4?4:g.c>=2?3:2:0;
 function ready(F,g){
   if(!g.fruta)return '';
   if(F.intervalo)return 'use um golpe de Lutar';
   if((F.mana??4)<cost(g))return 'precisa de '+cost(g)+' de essência';
   return ''
 }
 function use(F,g){
   if(g.fruta){F.mana=Math.max(0,(F.mana??4)-cost(g));F.intervalo=1}
   else if(g.f!=='buff'&&!g.rv&&!g.pesado){F.mana=Math.min(4,(F.mana??4)+2);F.intervalo=0}
 }
 function damage(A,T,g,mult,roll){
   // A escala de vida varia com o líder. Compare ataque/vida e preserve a vantagem de nível.
   const gap=(A.lv||1)-(T.lv||1),scale=cap(gap/(13+.55*Math.max(A.lv||1,T.lv||1)),-1,1);
   const equip=cap(Math.pow(Math.max(.001,A.atk)/Math.max(.01,T.atk),.17),.82,1.22);
   const n=Math.max(1,g.hits||1), power=Math.max(.01,mult*n);
   const peso=power<=1?power:1+Math.log(power)*.86;
   const teto=cap(.271+scale*.21,.17,.49);
   const d=cap(.101*equip*(1+.44*scale)*peso*(.9+roll*.2)*(T.boss?.91:1),.008,teto);
   return Math.max(1,Math.round(T.hp0*d/n))
 }
 function key(g){return g.n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/gi,'').toLowerCase()}
 function distinct(gs){
   const names=new Set();
   return gs.filter(g=>{if(!g)return false;const id=key(g);if(names.has(id))return false;names.add(id);return true})
 }
 function info(f){return f.intervalo?'Use Lutar':(f.mana??4)+'/4 essência'}
 return {cost,ready,use,damage,key,distinct,info}
})();

// Arte procedural: os mesmos desenhos abastecem inventário, mapa e arena.
const Arsenal=(()=>{
 const ink='#171932',gold='#ec9c38',sun='#ffe698',ivory='#fff3cc',sea='#35dfd2',dark='#273657';
 const cache=new Map(), images=new Map(),svg=(w,h,scale=1)=>{
  const c=document.createElement('canvas');c.width=w*scale;c.height=h*scale;
  const g=c.getContext('2d');g.scale(scale,scale);g.lineCap=g.lineJoin='round';return c
 };
 function brush(g){
  const path=(d,f,s=ink,t=2)=>{const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=t;g.stroke(p)}};
  const oval=(x,y,w,h,f,s=ink,t=2,r=0)=>{g.beginPath();g.ellipse(x,y,w,h,r,0,Math.PI*2);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=t;g.stroke()}};
  const line=(d,s,t)=>path(d,null,s,t);
  const grad=(x,y,a,b,...colors)=>{const v=g.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v};
  return [path,oval,line,grad]
 }
 const seed=id=>[...id].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,25);
 const gems=['#57ffe2','#ff566f','#b38dff','#6ad2ff','#91ed57'];
 function blade(id,e,T,S){
  const key='s'+id;if(cache.has(key))return cache.get(key);
  T=T||{b:40,g:12,w:5};const h=Math.round(T.b*(S.lf||1)),w=Math.min(6,Math.max(2,T.w*.68)),H=h+T.g+7;
  const c=svg(23,H,3),g=c.getContext('2d'),[p,o,l,gr]=brush(g);
  c.gy=(h+4+Math.min(T.g*.5,7))*3;g.translate(11.5,h+3);
  const tilt=Math.min(5,(T.c||0)*.85),s=S.bl||'#b4def4',j=S.gem||gems[seed(id)%5],metal=gr(-w,0,w,0,ink,s,'#92a7ca',ivory);
  p('M-1.65 0V'+T.g+'h3.3V0Z',S.hb||dark,ink,1.2);
  for(let i=2;i<T.g-1;i+=2.6)l('M-1.4 '+i+'l2.8 1.3',S.wr||gold,.85);
  o(0,T.g,2.2,1.8,gold,ink,1);o(0,T.g,1,1,j,null);
  p('M-'+w+' 0Q-'+w+' -'+h*.52+' '+(tilt-w)+' -'+(h-5)+'L'+(T.sq?tilt-w:tilt+w*.75)+' -'+h+'Q'+w+' -'+h*.56+' '+w+' 0Z',metal,ink,1.15);
  l('M0 -1Q0 -'+h/2+' '+tilt+' -'+(h-4),S.sp||dark,.7);
  l('M'+(w-.7)+' -4L'+(tilt+w*.45)+' -'+(h-4),S.ed||'#fff',.7);
  if(e.tp==='serra')for(let i=5;i<h-6;i+=3)p('M-4 -'+i+'l-2 -3h2',s,ink,.55);
  if(['s','o'].includes(e.g))for(let i=4;i<h*.6;i+=4)o(0,-i,.65,1.15,j,null);
  if(T.jp)o(0,0,6.4,1.8,S.gd||gold,ink,1);
  else p('M-10 -3L-4 -1H4L10 -3L8 1L3 2H-3L-8 1Z',gr(0,-3,0,2,sun,gold,'#a35327'),ink,1.2);
  if(seed(id)%3===1)l('M6 0Q10 8 1 '+(Math.min(T.g,13)),S.gd||gold,1.3);
  o(0,0,2.4,2.4,gold,ink,.85);o(0,0,1.3,1.35,j,ink,.5);
  if(S.tas)l('M-1 '+T.g+'q-7 -4 -5 -9T-8 -1',S.tas,1.35);
  cache.set(key,c);return c
 }
 function gun(id,e,S,one){
  const key='f'+id+!!one;if(cache.has(key))return cache.get(key);
  const rifle=S.bl>=19,n=rifle?24:12,L=n+Math.max(9,Math.round(S.bl*1.15)),pair=S.dupla&&!one;
  const c=svg(L+5,pair?31:22,3),g=c.getContext('2d'),[p,o,l,gr]=brush(g);
  c.gx=(n-5)*3;c.gy=12*3;c.mx=(L+4)*3;c.my=8*3;
  function draw(){
   g.save();g.translate(n,9);
   const len=L-n,wood=gr(0,-1,0,9,'#ffa04a',S.wd,'#462337'),brass=gr(0,-4,0,4,sun,S.tr,'#854028');
   o(-2,4,3.6,2.6,null,ink,1.4);l('M-2 2l1 2',gold,1);
   p(rifle?'M-23 3L-11 0L-8 -2H6V2L-11 3L-22 9Z':'M-11 9Q-9 4 -10 1L-6 -2H5V2H-4L-7 10Z',wood,ink,1.4);
   p('M-8 -4H'+len+'l3 -1v6h-3V0H-8Z',gr(0,-4,0,1,ivory,S.mt,dark),ink,1.15);
   if(S.dbl||S.leq)l('M2 -3L'+len+' -6',dark,2.8);
   l('M'+(len-1)+' -4v5M2 -4v5',S.tr,1.6);
   if(S.fore)l('M0 1H'+len*.61,S.wd,1.8);
   if(S.cyl)o(-2,-1,4.5,4,brass,ink,1);
   if(S.lk==='lun'||e.g==='l'&&rifle){l('M-3 -6h13',ink,3.4);l('M-3 -6H9',gold,1.5);o(10,-6,1.4,2,sea,ink,.7)}
   o(-5,0,2.3,2.35,brass,ink,.9);o(-5,0,1,1,gems[seed(id)%5],null);
   l('M-9 -3l-2 -3h3',ink,1.6);l(rifle?'M-22 4v4':'M-10 9h3',gold,1.8);
   if(S.lam)p('M4 2h'+len+'l-6 3H5Z',ivory,ink,.8);
   g.restore()
  }
  draw();if(pair){g.translate(0,10);draw()}cache.set(key,c);return c
 }
 function hand(g,F,at,u,v){
  const b=F.arma==='esp',id=F.gear?.[F.arma]?.ids?.[0];
  const c=id&&b&&ES[id]?window.mareBlade(id):id&&!b&&AF[id]?window.mareGun(id,true):b?blade('rig'+F.lado+(F.lamina||''),{tp:'sabre',g:'s'},{b:40,w:4,c:4,g:12},{bl:F.lamina||'#b9eaf6',wr:'#bc5344'}):gun('rig',{}, {bl:14,wd:'#844027',tr:gold,mt:'#7f92a8'},1);
  g.save();g.translate(at[0],at[1]);g.rotate(Math.atan2(v,u)+(b?Math.PI/2:0));g.imageSmoothingEnabled=true;
  const k=(b?39:24)/(b?c.height:c.width);g.scale(k,k);g.drawImage(c,b?-c.width/2:-c.gx,-c.gy);g.restore()
 }
 function mask(g,k){
  const [p,o,l,gr]=brush(g),rock=k==='rocha',bone=k==='caveira',frost=k==='geada';
  const tone=rock?'#fc552b':bone?'#a583fa':frost?'#30d1ee':'#ed5989',lit=rock?'#ffdc55':frost?'#dcfcff':bone?'#75ffdc':'#ffe477';
  p('M7 57Q-2 24 13 15L32 5L51 17Q64 27 57 56L47 49L43 60L20 58L15 50Z',gr(0,10,0,60,tone,ink),ink,2.5);
  p('M12 23L17 14L44 11L53 24L49 40L44 43L43 52L33 57L22 53L19 44L13 38Z',gr(20,14,38,54,rock?'#725052':bone?ivory:frost?'#eeffff':'#ffdbc1',rock?'#312133':bone?'#d2b797':frost?'#85b4dc':'#bf5461'),ink,2.3);
  for(let d of [-1,1]){
   g.save();g.translate(32,0);g.scale(d,1);
   if(bone)o(10,32,8.3,7.6,ink,ink,1,-.28);
   else p('M2 32L19 24Q18 40 5 36Z',ink);
   o(9,32,3.4,2.4,lit,null,0,-.3);o(9,32,1,2,ink,null);
   if(rock)l('M11 39L6 44L10 49L6 51M16 18l-8 4 5 4',tone,2);
   if(frost)p('M2 15Q22 23 16 53L23 42L26 24L11 11Z',lit,ink,1.3);
   if(k==='doce')p('M0 42Q8 35 16 42T29 38Q22 55 0 46Z','#632043',ink,1.4);
   g.restore()
  }
  if(bone){p('M32 36l-3 6h6Z',ink);for(let i=23;i<44;i+=4)l('M'+i+' 46v6',ink,1.3)}
  if(k!=='doce')l('M23 46Q32 51 42 45',ink,2);
  if(k==='doce')p('M5 21L13 15L10 3L49 2L47 14L58 19Q38 25 5 21Z',gr(0,2,0,21,'#ffb5de',tone,'#632043'));
  else p('M12 21L5 4L22 12L32 1L42 12L60 4L51 21Q30 15 12 21Z',gr(0,3,0,21,lit,rock?'#913945':frost?'#5596e6':gold,ink));
  p('M32 8l6 6 -6 9 -6 -9Z',lit,ink,1.6);
 }
 function head(k){const c=svg(48,35),g=c.getContext('2d');g.translate(5,-1);g.scale(.6,.6);mask(g,k);return c}
 const beasts=['kraken','serpente','carVermelho','fantasma','hidra','leviata','tubFantasma'];
 function beast(g,id,phase){
  const [p,o,l,gr]=brush(g),w=Math.sin(phase),a=Math.cos(phase),bi=3*w;
  const crab=id==='carVermelho',lev=id==='leviata',oct=id==='kraken',ghost=id==='fantasma',shark=id==='tubFantasma',hyd=id==='hidra';
  const mid=crab?'#f04738':oct?'#8b4bce':lev?'#1c5fc5':hyd?'#227b91':ghost?'#3f3976':shark?'#4072a0':'#009680',lit=crab?'#ffbf59':oct?'#ff64be':hyd?'#ff7869':'#62f9ee';
  const skin=gr(45,20,100,98,lit,mid,ink);
  function eye(x,y,d,k=1){g.save();g.translate(x,y);g.scale(d*k,k);p('M-1 3Q6 0 18 -5Q16 10 4 7Z',ivory,ink,2.6);o(8,3,4,4.5,crab?sea:gold,ink,1);o(8,3,1.3,4,ink,null);o(9,1,1,1,'white',null);g.restore()}
  function teeth(x,y,n){for(let i=0;i<n;i++)p('M'+(x+i*5)+' '+y+'l2 '+(i%2?5:8)+' 4 -'+(i%2?5:8)+'Z',ivory,ink,.8)}
  g.save();g.translate(0,bi*.45);
  if(crab||oct){
   for(let d of [-1,1]){
    g.save();g.translate(90,0);g.scale(d,1);
    for(let i=0;i<3;i++){
     const x=41+i*14,y=40+i*18+bi*(i+1);
     const t=crab?'M25 87L'+x+' '+(y+14)+'L'+(x+12)+' 105':'M12 81C'+x+' 130 '+(x+22)+' '+(y-15)+' '+x+' '+y+'q-13 10 3 14';
     l(t,ink,14-i);l(t,mid,10-i);l(t,lit,2);
    }
    if(crab){
     g.translate(62,25+bi*d);g.rotate(w*d*.12);
     p('M-1 40Q-33 25 -15 -8L-4 13L3 6L15 -12Q36 30 5 43Z',gr(-10,-6,12,40,sun,mid,'#802038'),ink,3);
     l('M-15 5Q-18 16 -9 24',ivory,3)
    }else{
     const t='M22 95C92 90 75 -3 51 '+(15+bi)+'Q36 31 53 32';
     l(t,ink,13);l(t,mid,8);l(t,lit,2);
     for(let i=0;i<5;i++)o(64-i*1.6,34+i*8+bi,2,2,ivory,ink,1)
    }
    g.restore()
   }
   p(crab?'M42 77L45 47L55 53L68 31L77 44L90 22L103 44L112 31L125 53L135 47L138 77L114 96H66Z':'M56 77Q29 16 90 8Q150 16 124 77L96 100H78Z',skin,ink,3);
   for(let d of [-1,1]){
    eye(90+d*6,60,d,1.45);
    l('M'+(90+10*d)+' 51l'+d*19+' -11',lit,2.4);
    if(oct){let t='M'+(90+d*5)+' 78q'+(d*33)+' 38 '+(d*42)+' '+(4+w*d*9);l(t,ink,15);l(t,mid,10);l(t,lit,2)}
   }
   p('M75 78L90 72L105 78L90 94Z',gold);l('M90 74V87',sun,2);
   if(oct){o(90,32,12,12,ink);o(90,32,8,8,lit);o(90,32,3,8,ink)}
  }else if(ghost){
   for(let i=0;i<3;i++){g.save();g.translate(45+42*i,i===1?6:26+bi);
    l('M0 0V71',ink,5);p('M-16 15H18Q12 36 22 49L8 43L4 50L-18 46Q-27 32 -16 15Z',gr(0,15,0,50,sea,'#229497',ink));
    l('M-20 14H21',gold,2);p('M0 1Q17 -3 31 5L23 6L27 10L0 9Z',mid);
    o(0,28,8,7,ivory);o(-3,29,2,2,ink,null);o(3,29,2,2,ink,null);g.restore()}
   p('M14 65L50 82L122 80L144 53L170 58L153 99L39 103Z',skin,ink,3);
   l('M30 78Q80 108 154 76',gold,4);for(let i=0;i<6;i++)o(57+i*16,94-i,4,3,sea)
  }else if(shark){
   p('M40 65L7 38L16 67L6 91L49 77Q117 122 168 55Q156 32 106 29L74 4L70 37Z',skin,ink,3);
   p('M51 75Q114 108 159 64L109 68Z',ivory);p('M92 62Q133 50 162 55L121 80Z','#411936');
   teeth(111,59,8);eye(125,44,-1);
   p('M92 67L45 94L66 58',mid);for(let i=0;i<3;i++)l('M'+(75+i*7)+' 39q-6 8 -3 12',sea,2)
  }else{
   for(let i=0;i<(hyd?3:1);i++){
    g.save();const d=hyd?[1,-1,0][i]:0;
    g.translate(hyd?90+d*46:84+d*15,(d?39:25)+bi*(i+1)*.55);g.scale(d===-1?-.59:hyd?.63:1,hyd?.74:1);
    const t=hyd?'M'+(d?-60:0)+' '+(d?73:94)+'Q-14 78 -1 26':'M18 90C-68 92 -31 '+(37+bi)+' -1 26';
    l(t,ink,37);l(t,mid,31);l(t,lit,6);
    if(!hyd)for(let j=0;j<5;j++)p('M'+(-45+2*j)+' '+(69-j*8)+'l-11 -11 16 4Z',lit);
    p('M-25 26L-46 4L-16 9L-21 -14L2 2L15 -15L25 9L55 14L57 30L10 28L39 46L50 41L43 53L20 55L-16 35Z',gr(0,0,0,55,lit,mid,ink),ink,3);
    if(lev){p('M-12 28L-57 25L-37 16L-62 5L-42 -6L-16 5Z',gr(-52,0,-15,23,lit,mid,ink));l('M-8 21L-44 8M-15 23L-37 22',lit,1.6);o(12,2,5,6,gold);p('M0 36L-3 61L-15 31Z',lit)}
    if(lev||hyd){l('M-4 9L-29 -16M-18 -6l-15 1',lit,5);l('M40 22Q88 6 81 45',lit,2)}
    p('M4 26L54 29L27 44Z','#86214d');teeth(14,28,7);eye(12,12,-1,1.2);o(48,19,2,2,ink,null);if(lev)l('M35 24Q69 10 74 2T86 -8',sun,2);g.restore()
   }
  }
  g.restore();
  for(let i=0;i<3;i++){const x=10+i*52;l('M'+x+' 105q12 '+(-13+w*6)+' 28 -2t28 -1',i===1?ivory:sea,3)}
  for(let i=0;i<8;i++)o(15+21*i,98+6*Math.sin(i+phase),2,1.7,ivory,null)
 }
 function frames(id,S){
  if(cache.has(id))return cache.get(id);
  const arr=Array.from({length:8},(_,i)=>{const c=svg(S.w,S.h),g=c.getContext('2d');g.scale(S.w/180,S.wl/106);beast(g,id,Math.PI*i/4);return c});
  cache.set(id,arr);return arr
 }
 const types='potion medkit map sword knife rust bell gem idol fishing compass ship amulet gun stone chest fruit b_ossos b_lava b_geada b_doce b_mare eye_cosmic'.split(' ');
 function icon(k){
  if(images.has(k))return images.get(k);
  const c=svg(64,64,2),g=c.getContext('2d'),[p,o,l,gr]=brush(g);
  const brass=gr(12,9,47,54,sun,gold,'#ad502e'),ruby=gr(10,15,41,57,'#ffb369','#ff3859','#812367'),glass=gr(10,15,47,52,ivory,sea,'#21628a'),wood=gr(25,14,41,50,'#ed944b','#864232','#45273e');
  switch(k){
   case 'potion':case 'medkit':
    p('M24 9H40V23C64 30 57 60 33 60C6 60 3 32 24 23Z',glass,ink,3);
    p('M15 37Q25 29 36 36T49 34C60 60 10 67 15 37Z',ruby,ink,1.3);
    p('M23 3H41L39 17H25Z',wood);p('M19 14H45V21H19Z',brass);
    l('M32 37v15M25 44h14',ivory,5);o(21,31,4,2,'white',null,0,-.67);break;
   case 'sword':case 'knife':case 'rust':case 'gun':{
    let b=k!=='gun',im=b?blade(k,{tp:'sabre',g:'s'},{w:6,b:k==='knife'?17:35,c:5,g:13},{bl:k==='rust'?'#b85221':'#bbffff',wr:'#e64c37'}):gun(k,{}, {bl:16,wd:'#ae5328',tr:gold,mt:sea},1);
    g.translate(32,32);g.rotate(b?.79:-.68);g.drawImage(im,b?-15:-32,b?-32:-21,b?30:64,b?64:42);break}
   case 'compass':case 'amulet':case 'gem':case 'eye_cosmic':
    o(32,9,7,6,null,ink,5);o(32,9,7,6,null,gold,2);o(32,35,25,25,brass,ink,3);o(32,35,20,20,dark);
    if(k==='eye_cosmic'){p('M11 35Q30 7 53 35Q30 63 11 35Z',ivory);o(32,35,11,13,ruby);o(32,35,4,11,ink)}
    else if(k==='compass'){for(let i=0;i<12;i++)o(32+17*Math.cos(i*.524),35+17*Math.sin(i*.524),1.3,1.3,sun,null);
     p('M46 17L37 40L18 53L27 30Z',ivory);p('M46 17L37 40L27 30Z',ruby);o(32,35,4,4,gold)}
    else{p('M32 15L48 30L32 55L16 30Z',k==='gem'?ruby:glass);p('M32 16V36L17 30Z',ivory,null);l('M17 30L32 36L48 30',sun,1.6)}break;
   case 'map':p('M4 15L23 7L40 15L59 7V50L40 58L23 50L4 58Z',brass,ink,3);l('M23 9V49M40 16V56','#a55436',1.6);
    p('M8 26L19 18L28 28L16 35L13 29Z',sea);g.setLineDash([3,5]);l('M11 46Q20 35 24 41T49 28',dark,3);g.setLineDash([]);l('M43 20L55 31M43 31L55 20','#be2245',4);break;
   case 'fishing':p('M4 24Q18 1 53 10L37 57L15 50Z',glass);for(let j=0;j<4;j++)l('M'+(7+j*6)+' 21l17 26M'+(21+j*8)+' 13l-11 30',ink,1.5);l('M42 52L58 6',ink,7);l('M42 52L58 6',gold,3);break;
   case 'ship':p('M4 40Q35 48 60 36L48 55H16Z',wood);l('M29 41V4',ink,4);p('M25 8L9 36L26 34Z',ruby);p('M32 6Q55 13 54 35H32Q41 23 32 6Z',ivory);l('M9 56q8 -4 14 0t15 0t16 0',sea,4);break;
   case 'idol':p('M13 53L16 41L7 32L11 7L54 7L57 31L47 43L53 56L11 56Z',glass,ink,3);p('M15 20L29 25V32H16ZM48 20L35 25V32H48Z',ink);l('M25 42H40',gold,5);break;
   case 'stone':p('M7 43L14 18L31 4L51 16L58 41L43 56L20 58Z',gr(0,0,48,61,'#aa79ea','#463164',ink),ink,3);l('M13 21L32 29L50 16M32 29L24 52M32 29L51 45',sea,2);break;
   case 'bell':o(32,52,7,7,gold);p('M6 49Q16 41 15 27Q31 -10 49 27Q48 42 58 49Z',brass,ink,3);l('M22 31L27 19',ivory,4);l('M11 45H53',ink,3);break;
   case 'chest':p('M6 26Q10 9 23 10H47L57 22V52L18 59L6 52Z',wood,ink,3);l('M9 31L18 38L55 31M18 38V55M11 18L44 16',gold,4);p('M30 33L41 31V43L30 45Z',brass);break;
   case 'fruit':p('M32 24C1 4 -5 51 23 58C59 68 72 8 38 19Z',gr(0,11,28,55,'#fd97ee','#8e46dd','#422073'),ink,3);
    for(let x of [20,39])l('M'+x+' 45q-13 -9 -3 -15q11 -4 10 6q-1 5 -6 1','#efacf8',3);
    l('M32 21Q29 3 46 6Q53 7 48 12',ink,7);l('M32 21Q29 3 46 6Q53 7 48 12','#96db4b',3);break;
   case 'b_mare':g.translate(0,12);g.scale(.36,.36);beast(g,'leviata',0);break;
   default:mask(g,({b_ossos:'caveira',b_lava:'rocha',b_geada:'geada',b_doce:'doce'})[k])
  }
  images.set(k,c);return c
 }
 const oldIcon=window.ic,oldDraw=window.icDraw,urls=new Map();
 window.ic=(k,sz=16,cls='')=>{
  if(!types.includes(k))return oldIcon(k,sz,cls);
  if(!urls.has(k))urls.set(k,icon(k).toDataURL());
  return '<img class="mrIcon '+cls+'" aria-hidden="true" alt="" style="width:'+sz+'px;height:'+sz+'px;vertical-align:middle;object-fit:contain;image-rendering:auto" src="'+urls.get(k)+'">'
 };
 window.icDraw=(g,k,x,y,s)=>{if(!types.includes(k))return oldDraw(g,k,x,y,s);g.drawImage(icon(k),x,y,s,s);return true};
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function impact(st,A,T,g){
  const list=st.mareFx??=[];
  if(list.length>=6)list.shift();
  list.push({t:st.now,x:T.x,y:T.y-T.alt*.45,floor:T.y,el:g.el||A.el||'fisico',dir:A.dir||1,seed:seed(g.n),k:g.desp?1.36:g.area?1.12:.92})
 }
 function effects(g,st){
  if(!st.mareFx?.length)return;
  const ms=reduce.matches?220:660;
  st.mareFx=st.mareFx.filter(e=>st.now-e.t<ms);
  for(const e of st.mareFx){
   const t=(st.now-e.t)/ms,r=1-(1-t)**3,b=btK(e.el),c=(BT_EL[e.el]||BT_EL.fisico).c;
   g.save();g.translate(e.x,e.y);g.scale(e.dir*e.k,e.k);
   const [p,o,l,gr]=brush(g);g.globalAlpha=Math.min(1,(1-t)*2.4)*.92;
   if(reduce.matches){o(0,0,22,22,null,c[1],2);g.restore();continue}
   const z=e.seed%11;
   const shine=gr(-20,-36,24,44,c[0],c[2],c[3]||dark);
   if(b==='trevas'){
    o(0,0,24*r,24*r,ink,c[1],1.2);
    for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.save();g.rotate(-r*2.6);g.scale(1-t*.6,1-t*.6);p('M0 0Q72 13 45 -55Q56 -9 0 -8Z',shine,c[2],1);g.restore()}
   }else if(b==='raio'){
    g.globalCompositeOperation='lighter';
    for(let i=-1;i<=1;i++){
     let d='M0 4';for(let j=1;j<=9;j++)d+='L'+(i*j*3.4+Math.sin(z+j*16+i+t*13)*9)+' '+(-j*17);
     l(d,c[3],6*(1-t)+1);l(d,c[0],2)
    }
   }else if(b==='terra'||b==='gelo'||b==='fogo'){
    g.translate(0,(e.floor-e.y)/e.k);
    o(0,-1,46*r,8*r,null,c[1],2);
    for(let i=-3;i<=3;i++){
     g.save();g.translate(i*12*r,0);g.rotate(i*.116);g.scale(.8,Math.max(.001,Math.sin(Math.PI*Math.min(1,t*1.03))**.6)*(1+.22*Math.sin(z+i*2)));
     if(b==='fogo'){p('M0 0C-38 -16 6 -36 -8 -81Q16 -59 7 -35L17 -55Q29 -15 0 0',gr(0,-77,0,0,c[2],c[1],c[0]),c[3],1);p('M0 0Q-12 -12 3 -38Q1 -21 9 -16Z',ivory,null)}
     else{const tip=b==='terra'?'L-12 -40L-4 -51L10 -46':'L-8 -48L4 -79L10 -45';p('M-12 0'+tip+'L11 0Z',gr(-10,0,10,0,c[3],c[1],c[2]),c[3],1.5);l('M-6 -5L-4 -41L3 -'+(b==='terra'?48:74),c[0],1.8)}
     g.restore()
    }
   }else if(b==='agua'||b==='vento'){
    for(let i=0;i<5;i++){
     g.save();g.translate(0,(2-i)*12*r);g.scale(1,.27);g.rotate(t*5+i*.87);g.beginPath();g.arc(0,0,(19+6*i)*r,0,4.7);g.strokeStyle=c[2];g.lineWidth=b==='agua'?14:5;g.stroke();g.strokeStyle=ivory;g.lineWidth=2;g.stroke();g.restore()
    }
   }else if(b==='garra'){
    for(let i=-1;i<=1;i++){g.save();g.translate(13*i,0);g.scale(r,r);p('M-45 48Q-22 -9 39 -45Q-16 -2 -45 48Z',ivory,c[2],2);g.restore()}
   }else{
    g.rotate(z+t*.5);for(let j=0;j<8;j++){g.rotate(Math.PI/4);g.save();g.scale(r,r);p('M0 4L-5 -7L0 -'+(b==='luz'?(j%2?82:50):32+(j*17+z)%20)+'L5 -8Z',shine,c[1],1);g.restore()}
   }
   for(let i=0;i<15;i++){const ang=i*2.4+z,h=r*(31+(i*17+z)%43);o(Math.sin(ang)*h,Math.cos(ang)*h+11*t*t,1+(i%2),2.7,c[i%3],null,0,-ang)}
   g.restore()
  }
 }
 return {blade,gun,hand,icon,types,head,beasts,frames,impact,effects}
})();
