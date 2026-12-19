// Carga fixa de 60 quadros na arena, com o mapa da vila atrás.
window.__jogo.look(925,165,17);
P.lvl=25;P.fruta={id:'flame',m:1780};
BT_CHEFE.kraken={mon:'kraken'};
btCiclo=async()=>{};
tbStart({n:'Kraken Ancião',lv:25,k:1.15,boss:1,img:'kraken',mar:true},()=>{});
const st=TB;await btPrepara(st);st.now=2200;
st.F.forEach(f=>{f.x=f.hx;f.y=f.hy;f.mv=null});
const cv0=document.createElement('canvas');cv0.width=400;cv0.height=250;
const g=cv0.getContext('2d'),A=st.F[0],Tgt=st.F[1];
draw();let telas=0;
const goMap=draw;
draw=()=>{telas++;goMap()};
const t0=performance.now();
for(let j=0;j<60;j++){
 const dt=1000/60;
 if(j%20===0)Arsenal.impact(st,A,Tgt,btGolpeFruta('flame',4));
 if(typeof mapaQuadro==='function')mapaQuadro(j*dt);else {stepAnim();draw()}
 btTick(st,dt);btFxPasso(st.X,dt);btDesenha(st,g,dt);btUiQuadro(st);
}
console.log('60 quadros da arena, mapas',telas,'ms',Math.round(performance.now()-t0));
if(typeof mapaQuadro==='function'){
 if(telas>32||telas<19)throw Error('ritmo do mapa');
 TB=null;mapaQuadro(1000);
 if(telas<21)throw Error('retorno ao mapa')
}
