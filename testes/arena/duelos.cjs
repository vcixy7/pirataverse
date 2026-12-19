// npm install --no-save @napi-rs/canvas. Executar a partir da raiz do jogo.
const base=require('fs').readFileSync(__dirname+'/porto.cjs','utf8').split('console.time(')[0];
function client(uid,fruta){
 return eval(base.replace("fs.readFileSync(path.join(__dirname,(process.argv[2]||'sistemas')+'.js'),'utf8')","setup.toString().slice(setup.toString().indexOf('{')+1,-1)")+
   ';c.id=uid;c.fruta=fruta;c.testRun();c.testCode();c')
}
function setup(){
 P.n=P.uid=store.uid=window.id;P.lvl=25;P.fruta={id:window.fruta,m:1800};P.it.remedio=2;P.it.pedra=1;P.gB=['soco','chute','pesado'];P.hp=100;
 PV.ok=true;PV.bc={postMessage:m=>window.tx(m)};
 window.api={P,PV,recv:pvRecv,known:p=>OTH.set(p.uid,p),invite:u=>pvBriga({t:'p',uid:u},u),accept:()=>$('#pvS').onclick(),
 frame:()=>{
  const st=TB;if(!st||st.morto)return;
  btTick(st,70);btFxPasso(st.X,70);
  if(st.cmd){
   const me=st.me,gs=me.golpes;
   const k=gs.findIndex(g=>g.fruta&&!btPodeGolpe(me,g)&&g.f!=='buff'&&(!g.zf||g.zf===me.zf));
   if(st.rd===2&&me.hp<me.hp0&&me.lado==='B')btClique(st,'rem');
   else if(st.rd===3&&me.lado==='A')btClique(st,'def');
   else btClique(st,'g',k<0?0:k)
  }
 },
 get:()=>TB,finish:()=>tbFim(),abort:()=>closeModal(),check:()=>{step();go(1);if(P.isl!==2||P.st!=='terra')throw Error('saiu da ilha')}
 }
}
async function main(){
 const a=client('jogador-a','flame'),b=client('jogador-b','ice');await Promise.resolve();
 const A=a.api,B=b.api,cp=o=>JSON.parse(JSON.stringify(o)),assert=(x,t)=>{if(!x)throw Error(t)};
 A.known(cp(B.P));B.known(cp(A.P));
 let timers=new Map(),n=0,now=0,net=[],dropped=new Set(),lasts={},msgs={};
 for(const [c,other]of [[a,B],[b,A]]){
  c.setInterval=(fn,ms)=>{timers.set(++n,{fn,t:now+ms,ms});return n};
  c.setTimeout=(fn,ms)=>{timers.set(++n,{fn,t:now+ms,ms:0});return n};
  c.clearInterval=c.clearTimeout=id=>timers.delete(id);
  c.tx=m=>{
   msgs[m.t]=(msgs[m.t]||0)+1;
   if(m.t==='sim')lasts.sim=cp(m);
   if(['sim','cmd','rd','ack','go','ini'].includes(m.t)&&!dropped.has(m.t)){dropped.add(m.t);return}
   for(let j of [1,7])net.push({other,m:cp(m),when:now+j*70})
  }
 }
 async function tick(){
  now+=70;
  for(const [id,x]of [...timers])if(x.t<=now&&timers.has(id)){if(x.ms)x.t+=x.ms;else timers.delete(id);x.fn()}
  let ready=net.filter(x=>x.when<=now);net=net.filter(x=>x.when>now);
  for(const {other,m}of ready)other.recv(m);
  for(let j=0;j<4;j++)await Promise.resolve()
 }
 A.invite(B.P.uid);for(let i=0;i<18;i++)await tick();assert(B.PV.inv,'convite');B.accept();
 for(let i=0;i<2600;i++){
  await tick();if(A.get()&&B.get()){
   A.check();B.check();A.frame();if(i%4!==0)B.frame();
   const X=A.get(),Y=B.get();
   if(process.argv[2]==="queda"&&X.rd>=2&&Y.rd>=2){B.abort();for(let j=0;j<16;j++)await tick();assert(!A.get()&&!B.get()&&!A.PV.D&&!B.PV.D&&A.P.isl===2&&B.P.isl===2,"saída não liberou o duelo");console.log("saída OK");return}
   if(X.fimR&&Y.fimR){
    const summ=z=>JSON.stringify([z.rd,z.fimR.won,z.F.map(f=>[f.hp,f.fo,f.mana,f.intervalo,f.bag])]);
    console.log('host',summ(X),'guest',summ(Y),msgs);
    assert(summ(X)===summ(Y),'estados divergentes');
    assert(dropped.size===6,'faltou simular perda');A.finish();B.finish();
    assert(!A.PV.D&&!B.PV.D&&!A.get()&&!B.get(),'limpeza');console.log('duelo confirmado');return
   }
  }
 }
 console.log(msgs,A.get()?.rd,B.get()?.rd,A.PV.D?.w?.k,B.PV.D?.w?.k);throw Error('sem resultado')
}
main().catch(e=>{console.error(e);process.exitCode=1})
