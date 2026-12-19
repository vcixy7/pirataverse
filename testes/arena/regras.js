let N=0;
const assert=(v,k)=>{if(!v)throw Error(k);N++};
const zero=gnow(),before=P.isl;
P.hp=20;P.it.remedio=3;P.gold=900;P.seen=Date.now();live=true;document.hidden=false;
for(let i=0;i<48;i++)hour(zero+60*i);
assert(P.st==='terra'&&P.isl===before&&P.gold===900&&P.it.remedio===3,'não saiu, gastou ou tomou remédio');
PV.conv={};go(4);hour(zero+60*49);assert(P.isl===before&&P.st==='terra','convite');PV.conv=null;
PV.D={};go(4);hour(zero+60*50);assert(P.isl===before&&P.st==='terra','duelo');PV.D=null;
go(4);assert(P.st==='mar'&&P.via.to===4,'destino manual');seaHour(P.via.t1+1);assert(P.st==='terra'&&P.isl===4,'chegada');
document.hidden=true;assert(!noLeme(),'aba ausente');document.hidden=false;
const sample={...P,lvl:23,gB:['soco','soco'],gV:['soco','prever','prever'],gQ:['prever']};
btGolpesNovos(sample);assert(!btGolpesNovos(sample).length&&new Set(sample.gB).size===sample.gB.length,'repetição');
const fxBoard=document.createElement('canvas');fxBoard.width=400;fxBoard.height=250;const brush=fxBoard.getContext('2d');
let total=0;
for(const id in FR){
 const player={...sample,fruta:{id,m:4900}},kit=btGolpesFruta(player);assert(kit.length>0,id);
 const base={hp0:100,hp:100,lv:25,atk:20,st:{},dodge:0,mana:4,fo:4,arma:'mao',x:125,y:140,alt:100,dir:1};
 for(const g of kit){
  assert(g.fruta&&Mare.cost(g)>=2&&Mare.cost(g)<=4,id+' '+g.n);
  const F={...base};Mare.use(F,g);assert(F.intervalo&&Mare.ready(F,g),id+' spam');
  Mare.use(F,btGolpeDe(null,'soco'));assert(!F.intervalo&&F.mana===Math.min(4,6-Mare.cost(g)),id+' recarga');
  const st={now:0,R:()=>0};Arsenal.impact(st,F,base,g);st.now=200;Arsenal.effects(brush,st);
  const hit=btCalc(st,F,base,g,{certo:true});assert(hit.d*(g.hits||1)<=30,'dano '+g.n);total++
 }
}
console.log(total,'técnicas',Object.keys(FR).length,'frutas');
for(const lv of [15,22,25,28,35]){
 let w=0,turnos=0;const rounds=[];
 for(let i=0;i<500;i++){
  const st={R:btRng(i*12007+471)};
  const mk=l=>({hp:100,hp0:100,lv:l,atk:12*l/25,fo:2,mana:4,st:{},arma:'mao',dodge:.08,spd:l});
  const a=mk(25),b=mk(lv);let r=0;
  while(a.hp>0&&b.hp>0&&r<40){r++;
    for(const x of (a.spd+st.R()*8>b.spd+st.R()*8?[a,b]:[b,a])){
      const y=x===a?b:a;
      const g=x.intervalo?btGolpeDe(null,'soco'):btGolpeFruta('flame',0);
      Mare.use(x,g);const v=btCalc(st,x,y,g);if(v.d)y.hp-=v.d;if(y.hp<=0)break
    }
  }
  if(a.hp>b.hp)w++;turnos+=r;rounds.push(r)
 }
 console.log('25 x',lv,'vitórias',w/5+'%','rodadas',turnos/500,'mínimo',Math.min(...rounds));
 assert(lv===25?w>=200&&w<=300:lv<25?w>250:w<250,'níveis '+lv)
}
console.log(N,'testes de regras OK');
