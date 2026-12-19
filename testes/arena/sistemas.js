let N=0;const check=(v,n)=>{if(!v)throw new Error(n);N++};
check($('#me').innerHTML.includes('mePort'),'entrada');
openPerfil(P.uid);openMural('procura');openGolpes();closeModal();
const old={...P,corX:123,cor:42,bounty:340e9,cartazV2:0,cr:[{tx:'O Governo Central cassou o título de Corsário de Vini'}]};
cartazMigra(old);const v=old.bounty;console.log('340b =>',v);cartazMigra(old);
check(old.corBan&&old.cor===0&&v===old.bounty&&v<10e9,'migração');
check(!corImpedido({corX:3,cr:[{tx:'Vini rasgou a carta de corso'}]}),'saída livre');
P.cor=10;P.bounty=15.99e9;corCassa(t,'declaração de guerra');P.corC={t};corCarta('sim',t);check(!corPode()&&!P.cor&&P.bounty===CARTAZ_MAX,'ban e teto');
P.bounty=v;P.bq=100e6;P.bqn=3;check(cartazPronto(P.bday+2)&&cartazGanho(P)>0&&cartazGanho(P)<100e6,'grande cartaz progride');
const posters=Array.from({length:8},(_,i)=>({id:''+i,k:'f',fac:'cor',b:10-i,cor:i===1,preso:i===2}));
check(procurados(posters).top.map(x=>x.id).join('')==='0345','ranking');
console.log(navSpd(),navSt().sp);check(Math.abs(navSpd()/navSt().sp-87)<.01,'viagem');
for(const to of [2,4,17,50,73]){sceneryRoute(1,to);const path=PATHS.get(1000+to);PATHS.delete(1000+to);check(!routeFallback&&path&&JSON.stringify(path)===JSON.stringify(pathOf(1,to)),'rotas '+to)}
console.log('rotas corretas');
const a={...P,gB:['soco','soco','prever','prever'],gQ:['prever','prever'],gV:['prever','soco'],lvl:21};
btGolpesNovos(a);check(!a.gQ.length&&new Set(a.gB).size===a.gB.length&&!btGolpesNovos(a).length&&a.gV.includes('salmar'),'golpes');
let F={lado:'A',i:0,golpes:[btGolpeDe(P,'soco')],rei:btGolpeReiNv(5),hp0:100,hp:80,st:{},fo:4,bag:{remedio:1,pedra:1},rv:5,arma:'mao',pj:1},T={...F,i:1,lado:'B',fr:true,rei:null,st:{},bag:{remedio:0,pedra:0}};
let st={F:[F,T],R:btRng(38),rd:1,me:F},remote={F:JSON.parse(JSON.stringify(btSnap(st))),R:btRng(38)};
btAplicaEstado(remote,JSON.parse(JSON.stringify(btEstado(st))));
for(const action of [{k:'atk',g:F.rei,alvo:T},{k:'atk',g:F.golpes[0],alvo:T},{k:'rem'},{k:'abis',alvo:T},{k:'def'}]){
 const decoded=btAcDes(remote,remote.F[0],btAcSer(st,F,action));check(decoded.k===action.k&&decoded.g?.n===action.g?.n&&decoded.alvo?.i===action.alvo?.i,'pvp '+action.k)
}
for(const bad of [{k:'atk',g:0,alvo:0},{k:'atk',g:99,alvo:1},{k:'mc',v:123},{k:'zf',v:10},{k:'abis',alvo:0},{k:'hack'}])check(btAcDes(st,F,bad).k==='def','malformado');
F.fo=0;check(btAcDes(st,F,{k:'atk',g:-2,alvo:1}).k==='def','custo');
btEscolheAlvo(st,T);
console.log('combate OK');
for(const tab of ['cais','conto','loja','liga','mundo']){portoUI(tab);check($('#mbox').innerHTML.includes('VIDA NO PORTO'),'abrir '+tab)}
const click=key=>$('#mbox').onclick({target:{closest:()=>({dataset:{pv:key}})}});
P.gold=120;const p=portoFicha();portoUI('conto');click('cap/inicio');check(p.cap===1,'história');
P.px={'sardinha':1,'peixe-rei de escamas de prata':1};
portoUI('fogao');check($('#mbox').innerHTML.includes('pvCook'),'cozinha');
const sala=pvTurno, ctx=$('#pvCook').getContext('2d');
function toque(k){
 pvCenaSala(ctx,sala);
 const h=sala.hit.find(a=>a[4]===k);if(!h)throw Error('alvo '+k+' ausente');
 pvSalaToque(sala,h[0]+h[2]/2,h[1]+h[3]/2);
 if(sala.alvo)pvAvanca(sala,1.55)
}
pvAvanca(sala,7);
toque('m0');toque('0');toque('item2');check(sala.mao.it[2]===0,'ingrediente errado');
toque('item0');toque('item1');toque('1');pvAvanca(sala,1.5);toque('2');
check(!!sala.pan,'cozinhar');
toque('2');check(!sala.mao,'retirada precoce');
pvAvanca(sala,4.6);toque('2');toque('3');toque('3');check(sala.reserva&&!sala.mao,'reserva');
toque('m2');toque('0');for(let j=0;j<4;j++)toque('item'+j);
toque('1');pvAvanca(sala,1.5);toque('2');check(sala.pan&&sala.reserva,'dois pedidos');
toque('m1');check(!sala.mao,'bloquear terceiro pedido');
toque('3');toque('m0');check(p.cap===2&&p.pratos===1&&P.gold>120,'servir caldo');
const earned=P.gold;toque('m0');check(P.gold===earned,'sem prêmio dobrado');
pvAvanca(sala,1);toque('2');toque('3');toque('m2');
check(!P.px.sardinha&&pxN(P)===1&&p.pratos===2,'moqueca consome só comum');
portoUI('loja');click('nivel');check(p.nivel===1,'bar');click('compra/0');
toque('4');toque('item1');toque('item2');toque('item0');toque('voltar');
check(p.estoque[0]>=2&&p.estoque[1]&&p.estoque[2],'repor estoque');
toque('m1');toque('0');toque('item0');toque('item2');toque('1');pvAvanca(sala,2);toque('3');toque('m1');check(p.pratos===3,'bebida sem fogo');
const burn=pvNovoTurno(660);pvAvanca(burn,8);pvChegou(burn,'m0');pvChegou(burn,'0');pvSeparar(burn,0);pvSeparar(burn,1);pvChegou(burn,'1');pvAvanca(burn,2);pvChegou(burn,'2');
const beforeBurn=P.gold;pvAvanca(burn,24);pvAvanca(burn,24);pvCenaSala(ctx,burn);
check(burn.pan?.queimou&&P.gold===beforeBurn&&p.estoque[0]===0,'queimar uma vez');pvChegou(burn,'2');check(!burn.pan,'limpar');
openPesca();check($('#mbox').innerHTML.includes('pvCook'),'pescaria');
const pes=pvPescaNova(660);P.fol=100;pvLancar(pes);pvLancar(pes);check(P.fol===90&&pes.st==='voo','fôlego único');
function fisgar(){pes.st='fisga';pes.peixe={t:'px',x:PXV.sardinha,r:'c',n:'sardinha',sk:0};pvRecolhe(pes)}
fisgar();for(let i=0;i<120&&pes.st==='luta';i++)pvPassaPesca(pes,.05);
check(!pes.hits&&pes.st==='livre','linha arrebenta');
fisgar();pes.segura=false;for(let i=0;i<120&&pes.st==='luta';i++)pvPassaPesca(pes,.05);
check(!pes.hits&&pes.st==='livre','linha frouxa');
fisgar();for(let i=0;i<400&&pes.st==='luta';i++){pes.segura=pes.forca<.62;pvPassaPesca(pes,.05)}
pvFimPesca(pes,true,'');check(pes.hits===1&&P.px.sardinha===1,'fisgada única');
pvCenaPesca(ctx,pes);
check(pvEditoria({txt:'Mata-mata no Coliseu, sem fuga'})[0]==='coliseu','editoria');
const notas=allNews();pvLerJornal(notas);check($('#mbox').innerHTML.includes('pvNews'),'gazeta');
$('#pvNext').onclick();$('#pvPrev').onclick();$('#pvText').onclick();pvJornalPinta(ctx,660,886,[]);check(pvCapa(notas).includes('data-gazeta'),'capa');

portoUI('conto');click('cap/proteger');P.isl=p.destino;click('cap/curto');check(p.codigo===0,'ação em ilha diferente');
for(const k of ['curto','longo','curto','copiar'])click('cap/'+k);check(p.cap===5,'código');
P.isl=p.origem;portoUI('conto');click('cap/livre');check(p.cap===6&&portoReceitas(p).includes(4),'fim história');
portoUI('liga');click('frete/0');P.isl=p.carga.id;portoUI('liga');click('entrega');click('entrega');check(p.rotas===1,'frete único');
const alvo=portoAlvos()[0];check(alvo,'alvo');click('contrato/0');portoVitoria(alvo,t);portoVitoria(alvo,t);check(p.cacas===1,'prêmio único');
portoUI('mundo');click('obra');P.hp=50;click('comer');click('comer');check(P.hp===62,'refeição diária');
const solved=[[12,6,12,3,9,5,6,10,3],[10,12,6,6,9,5,3,10,10],[12,6,12,5,5,5,3,9,3]];
for(const tiles of solved)check(portoLiga(tiles).ok,'mapa solúvel');
P.st='mar';P.via={to:1};portoUI('mundo');click('tab/carta');
const board=p.carta.pecas;const shapes=mask=>mask===5||mask===10;
const solution=solved.find(t=>t.every((m,i)=>shapes(m)===shapes(board[i])));
check(!!solution,'forma das peças');
for(let i=0;i<9&&!p.cartas;i++)for(let turn=0;turn<4&&!p.cartas&&board[i]!==solution[i];turn++)click('giro/'+i);
check(p.cartas?.includes(1),'cartografia a bordo');P.via=null;
P.st='preso';check(!portoLivre()&&!pvValido(sala),'restrições');
P.st='terra';
// Resolve turns with a synthetic frame clock. Input is deterministic, effects and state use the game engine.
const results=[];
const choose=(state,unit)=>{
 const g=unit.golpes[(state.rd-1)%unit.golpes.length];
 return {k:'atk',g:btPodeGolpe(unit,g)?unit.golpes[0]:g,alvo:state.F.find(o=>o.lado!==unit.lado)}
};
btEscolha=async state=>choose(state,state.me);btFinal=async state=>{};btUiCmd=()=>{};
async function partida(seed,side,pvp){
 const fighter=(side,i,wp,sig)=>btLutador({n:side,lk:P.look,lv:25,arma:wp,esc0:1,hx:i?270:70,hy:205,x:120,y:205,vl:side,fo:4,atk:17,spd:9,dodge:.1,hp:170,hp0:170,lead:true,pj:+pvp,golpes:['soco',sig,'salmar','combo'].map(id=>btGolpeDe(P,id))},side,i);
 const list=[fighter('A',0,'esp','corrente'),fighter('B',1,'fog','faroleiro')];
 const sim=TB={F:list,A0:list[0],me:list[side],X:btFxNovo(),R:btRng(seed),now:0,esp:[],L:[],rd:0,tn:0,o:{},cena:{k:'praia'},e:1};
 if(pvp)sim.pv={troca:async st=>new Map(st.F.map(u=>[u,btAcDes(st,u,JSON.parse(JSON.stringify(btAcSer(st,u,choose(st,u)))))]))};
 let done=false,err;btCiclo(sim).then(()=>done=true,e=>{done=true;err=e});
 for(let k=0;!done&&k<6000;k++){btTick(sim,80);btFxPasso(sim.X,80);btFxDesenha($('#map').getContext('2d'),sim.X,sim.now,80);await Promise.resolve()}
 if(err)throw err;if(!done||!sim.fimR||seed===0)console.log('trace',done,sim.rd,sim.msg?.txt,sim.F.map(f=>[f.fo,f.hp,f.anim?.k,!!f.mv]),sim.esp.length);
 check(done&&sim.fimR&&sim.rd<=40&&sim.F.every(u=>Number.isFinite(u.hp)&&u.hp>=0&&u.fo>=0&&u.fo<=4),'batalha completa '+seed);
 TB=null;return [sim.rd,sim.fimR.won,...list.map(x=>x.hp)].join(',')
}
for(let i=0;i<12;i++){
 const host=await partida(i,0,true),guest=await partida(i,1,true);
 check(host===guest,'desync '+i);results.push(await partida(i,0,false))
}
console.log('12 duelos espelhados, 12 PvE',results.slice(0,3));
console.log(N,'checks OK');
