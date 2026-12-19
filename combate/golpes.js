/* =====================================================================
   COMBATE POR TURNOS — GOLPES
   Como num jogo de monstrinhos: cada lutador leva até 4 golpes. O pirata
   aprende golpes novos treinando (luta, lâmina, mira), subindo de nível,
   acordando a Vontade e dominando a fruta (maestria). Os 4 que vão pra
   luta são escolhidos no perfil (Mais > Golpes).

   Campos de um golpe:
     n: nome · d: o que faz (aparece no menu) · el: elemento (cor, efeito, estado)
     f: forma — como o golpe acontece na tela (golpe, salto, iai, tiro, chuvaB,
        disparo, voador, feixe, ceu, chuva, pilar, onda, nova, tornado, vortice,
        buff, rei, despertar)
     a: animação do corpo · fx: efeito no impacto · pw: força · ac: acerto
     c: fôlego · st: [estado, chance] · area: pega todos do outro lado
     hits: quantas vezes bate · buff: estado que dá em si mesmo
     arma: só com essa arma na mão (mao/esp/fog) · req: [o que treina, nível]
   ===================================================================== */

const BT_GOLPE = {
  // ---------- de mão (treino de Luta) ----------
  soco:    {n: 'Soco', d: 'Direto no queixo. Não gasta fôlego e devolve um.', f: 'golpe', a: 'soco', fx: 'impacto', pw: 1, ac: .95, c: 0, arma: 'mao', req: ['luta', 0]},
  pesado:  {n: 'Punho Esmagador', d: 'Sobe no ar e desce com tudo. Pode deixar tonto.', f: 'golpe', a: 'pesado', fx: 'tremor', pw: 2, ac: .82, c: 2, st: ['atordoado', .3], tremor: 6, pausa: 90, arma: 'mao', req: ['luta', 1]},
  chute:   {n: 'Chute Giratório', d: 'Gira no calcanhar e acerta a cara.', f: 'golpe', a: 'chute', fx: 'impactoG', pw: 1.4, ac: .9, c: 1, tremor: 3, arma: 'mao', req: ['luta', 2]},
  cabeca:  {n: 'Cabeçada', d: 'Testa contra testa. Costuma deixar tonto.', f: 'golpe', a: 'cabecada', fx: 'estrelas', pw: 1.2, ac: .9, c: 1, st: ['atordoado', .4], arma: 'mao', req: ['luta', 3]},
  combo:   {n: 'Sequência de Socos', d: 'Três socos seguidos, um atrás do outro.', f: 'golpe', a: 'combo', fx: 'impacto', pw: .72, ac: .9, c: 2, hits: 3, arma: 'mao', req: ['luta', 5]},
  salto:   {n: 'Queda do Trovão', d: 'Pula alto e cai em cima de todo mundo.', f: 'salto', a: 'salto', fx: 'tremor', pw: 1.55, ac: .85, c: 3, area: 1, tremor: 9, pausa: 120, st: ['atordoado', .25], arma: 'mao', req: ['luta', 7]},
  // ---------- de lâmina (treino de Lâmina) ----------
  corte:   {n: 'Corte', d: 'Um talho limpo. Não gasta fôlego e devolve um.', f: 'golpe', a: 'corte', fx: 'corte', pw: 1.1, ac: .9, c: 0, st: ['sangra', .2], arma: 'esp', req: ['lamina', 0]},
  corteX:  {n: 'Corte em X', d: 'Dois cortes cruzados. Faz sangrar.', f: 'golpe', a: 'giro', fx: 'corteX', pw: 2, ac: .82, c: 2, st: ['sangra', .55], tremor: 5, pausa: 80, arma: 'esp', req: ['lamina', 1]},
  estoc:   {n: 'Estocada', d: 'Ponta da lâmina no ponto fraco. Quase sempre acerta e acerta em cheio.', f: 'golpe', a: 'estocada', fx: 'furo', pw: 1.3, ac: 1, cr: .25, c: 1, arma: 'esp', req: ['lamina', 2]},
  voador:  {n: 'Corte Voador', d: 'Corta o ar e o corte voa até o alvo.', f: 'voador', a: 'cortar', fx: 'corte', pw: 1.65, ac: .9, c: 2, arma: 'esp', req: ['lamina', 4]},
  danca:   {n: 'Dança das Lâminas', d: 'Passa por todos cortando.', f: 'danca', a: 'giro', fx: 'corte', pw: 1.05, ac: .88, c: 3, area: 1, st: ['sangra', .35], arma: 'esp', req: ['lamina', 6]},
  iai:     {n: 'Corte Relâmpago', d: 'Some, aparece atrás do alvo e guarda a espada. O corte chega depois.', f: 'iai', a: 'iai', fx: 'corteX', pw: 2.5, ac: .92, c: 3, tremor: 8, pausa: 140, st: ['sangra', .6], arma: 'esp', req: ['lamina', 8]},
  // ---------- de fogo (treino de Mira) ----------
  tiro:    {n: 'Tiro', d: 'Um tiro certeiro. Não gasta fôlego e devolve um.', f: 'tiro', a: 'tiro', fx: 'bala', pw: 1, ac: .88, c: 0, arma: 'fog', req: ['mira', 0]},
  rajada:  {n: 'Rajada', d: 'Descarrega a arma: três tiros.', f: 'tiro', a: 'rajada', fx: 'bala', pw: .75, ac: .82, c: 2, hits: 3, tremor: 2, arma: 'fog', req: ['mira', 1]},
  cabTiro: {n: 'Tiro na Cabeça', d: 'Mira com calma. Erra mais, mas quando pega é em cheio.', f: 'tiro', a: 'mirar', fx: 'bala', pw: 1.6, ac: .78, cr: .35, c: 1, arma: 'fog', req: ['mira', 2]},
  perna:   {n: 'Tiro na Perna', d: 'Derruba a força do alvo.', f: 'tiro', a: 'tiro', fx: 'bala', pw: .9, ac: .9, c: 1, st: ['fraco', .8], arma: 'fog', req: ['mira', 3]},
  bomba:   {n: 'Bala Explosiva', d: 'A bala estoura no alvo e queima.', f: 'tiro', a: 'tiro', fx: 'explosao', el: 'fogo', pw: 1.9, ac: .85, c: 2, st: ['queima', .45], tremor: 5, arma: 'fog', req: ['mira', 4]},
  chuvaB:  {n: 'Chuva de Balas', d: 'Atira pro alto e as balas caem em todos.', f: 'chuvaB', a: 'apontarC', fx: 'bala', pw: 1.15, ac: .85, c: 3, area: 1, arma: 'fog', req: ['mira', 5]},
  // ---------- de qualquer um ----------
  salmar: {n:'Sal da Maré', d:'Lava queimaduras e estanca sangramento. Recupera 8% da vida.', sinal:'ressaca', f:'buff', a:'foco', c:2, cura:.08, req:['lv',8]},
  corrente: {n:'Corrente de Retorno', d:'Um corte de água prepara o alvo para receber dano elétrico.', sinal:'corrente', f:'golpe', a:'corte', fx:'respingo', el:'agua', pw:1.55, ac:.94, c:2, st:['molhado',1], arma:'esp', req:['lamina',4]},
  faroleiro: {n:'Sinal do Faroleiro', d:'Um clarão atrapalha a mira do inimigo por dois turnos.', sinal:'mira', f:'tiro', a:'tiro', fx:'bala', pw:1.35, ac:.94, c:2, st:['cego',.75], arma:'fog', req:['mira',5]},
  grito:   {n: 'Grito de Guerra', d: 'Enche o peito: os próximos golpes doem mais.', f: 'buff', a: 'grito', buff: 'forte', c: 1, req: ['lv', 5]},
  // ---------- Vontade ----------
  prever:  {n: 'Prever', d: 'Vontade do Olhar: vê o golpe antes de ele vir. Esquiva muito mais.', f: 'buff', a: 'foco', buff: 'foco', c: 1, req: ['v', 1]},
  ferro:   {n: 'Punho de Ferro', d: 'Vontade de Ferro: o punho fica negro e acerta até quem vira fumaça.', f: 'golpe', a: 'pesado', fx: 'ferro', pw: 1.75, ac: 1, ferro: 1, c: 2, tremor: 6, pausa: 100, req: ['f', 1]},
  armad:   {n: 'Armadura de Ferro', d: 'Vontade de Ferro: a pele endurece. Dói menos por três rodadas.', f: 'buff', a: 'grito', buff: 'guarda', c: 1, req: ['f', 5]},
  rei:     {n: 'Pressão do Rei', d: 'Vontade do Rei: um olhar e os fracos caem tontos.', f: 'rei', a: 'rei', pw: .5, ac: 1, c: 3, area: 1, st: ['atordoado', .7], req: ['r', 1], rv: 1},
  // ---------- feras e inimigos ----------
  carga:   {n: 'Golpe Pesado', d: '', f: 'golpe', a: 'pesado', fx: 'tremor', pw: 1.9, ac: .95, c: 0, tremor: 8, pausa: 110, pesado: 1},
  mordida: {n: 'Mordida', d: '', f: 'golpe', a: 'bote', fx: 'mordida', pw: 1.1, ac: .85, c: 0, st: ['sangra', .3]},
  investida:{n: 'Investida', d: '', f: 'golpe', a: 'bote', fx: 'tremor', pw: 1.3, ac: .8, c: 1, tremor: 5},
  onda:    {n: 'Onda', d: '', f: 'onda', a: 'cuspe', el: 'agua', pw: 1, ac: .9, c: 2, area: 1, st: ['molhado', .9]},
  rugido:  {n: 'Rugido', d: '', f: 'rei', a: 'cuspe', pw: .3, ac: 1, c: 2, area: 1, st: ['fraco', .6]}
};

/* ---------- golpes da fruta ----------
   Cada elemento tem 5: o básico (maestria 0), os três com nome (maestria 3, 6 e 9,
   os mesmos nomes que o jogo já anuncia) e o despertar (maestria 15). */
const BT_KIT = {
  fogo:   [{n: 'Bola de Fogo', f: 'disparo', a: 'lancar'}, {f: 'golpe', a: 'soco', fx: 'explosao'}, {f: 'chuva', a: 'erguer'}, {f: 'onda', a: 'empurrar'}, {f: 'pilar', a: 'erguer'}],
  luz:    [{n: 'Raio de Luz', f: 'feixe', a: 'apontar'}, {f: 'golpe', a: 'chute', fx: 'clarao'}, {f: 'chuva', a: 'erguer'}, {f: 'feixe', a: 'empurrar', grosso: 1}, {f: 'pilar', a: 'erguer'}],
  raio:   [{n: 'Descarga', f: 'ceu', a: 'erguer'}, {f: 'golpe', a: 'soco', fx: 'faiscaG'}, {f: 'ceu', a: 'erguer', multi: 1}, {f: 'nova', a: 'carregar'}, {f: 'ceu', a: 'erguer', multi: 1, grosso: 1}],
  agua:   [{n: 'Jato d’Água', f: 'disparo', a: 'lancar', arco: 1}, {f: 'golpe', a: 'soco', fx: 'respingo'}, {f: 'chuva', a: 'erguer'}, {f: 'onda', a: 'empurrar'}, {f: 'tornado', a: 'erguer'}],
  vento:  [{n: 'Lâmina de Vento', f: 'voador', a: 'cortar'}, {f: 'golpe', a: 'chute', fx: 'rajada'}, {f: 'tornado', a: 'erguer'}, {f: 'onda', a: 'cortar'}, {f: 'nova', a: 'carregar'}],
  gelo:   [{n: 'Lança de Gelo', f: 'pilar', a: 'pisar'}, {f: 'golpe', a: 'soco', fx: 'cristal'}, {f: 'chuva', a: 'erguer'}, {f: 'onda', a: 'pisar'}, {f: 'nova', a: 'carregar'}],
  trevas: [{n: 'Vórtice Escuro', f: 'vortice', a: 'lancar'}, {f: 'golpe', a: 'soco', fx: 'vortice'}, {f: 'chuva', a: 'erguer'}, {f: 'vortice', a: 'empurrar', grande: 1}, {f: 'nova', a: 'carregar'}],
  terra:  [{n: 'Tremor', f: 'pilar', a: 'pisar'}, {f: 'golpe', a: 'pesado', fx: 'tremor'}, {f: 'chuva', a: 'erguer'}, {f: 'onda', a: 'pisar'}, {f: 'salto', a: 'salto'}],
  garra:  [{n: 'Garras', f: 'golpe', a: 'garra', fx: 'garras'}, {f: 'golpe', a: 'cabecada', fx: 'mordida'}, {f: 'golpe', a: 'garra', fx: 'garras', hits: 3, area: 0}, {f: 'salto', a: 'salto'}, {f: 'golpe', a: 'combo', fx: 'garras', hits: 5, area: 0}],
  fisico: [{n: 'Golpe da Fruta', f: 'golpe', a: 'pesado', fx: 'choque'}, {f: 'disparo', a: 'empurrar'}, {f: 'golpe', a: 'combo', fx: 'impacto', hits: 3, area: 0}, {f: 'nova', a: 'carregar'}, {f: 'salto', a: 'salto'}]
};
// força, acerto e fôlego de cada degrau (o que pega todo mundo bate um pouco menos em cada um)
const BT_KITN = [{pw: 1.45, ac: .92, c: 1}, {pw: 1.9, ac: .9, c: 2}, {pw: 1.5, ac: .86, c: 2, area: 1}, {pw: 1.75, ac: .86, c: 3, area: 1}, {pw: 2.4, ac: .95, c: 4, area: 1, tremor: 12, pausa: 160}];
const BT_KITM = [0, 3, 6, 9, 15]; // maestria pra aprender cada um
const BT_KITD = ['O poder básico da fruta.', 'O poder concentrado no corpo, à queima-roupa.', 'O poder cai do céu em todos.', 'O poder varre o chão de ponta a ponta.', 'Despertar: a fruta inteira de uma vez.'];

// os nomes vêm do jogo (golpes(id) dá os três da maestria 3, 6 e 9)
function btGolpeFruta(fid, k, el) {
  if (typeof BT_FRK !== 'undefined' && BT_FRK[fid]) return btGolpeFrutaP(fid, k);
  el = el || btElem(fid) || 'fisico'; if (!BT_EL[el]) el = 'fisico';
  const kel = BT_KIT[btK(el)] ? btK(el) : 'fisico';
  if (k >= 5) { const j = k - 5, K2 = BT_KIT2[kel][j], N2 = BT_KIT2N[j], E2 = BT_EL[el];
    return Object.assign({d: BT_KIT2D[j] + (K2.f !== 'buff' && E2.st ? ' Pode deixar ' + BT_ST[E2.st[0]].n.toLowerCase() + '.' : ''), el, fx: E2.fx, fruta: 1, req: ['fruta', BT_KIT2M[j]]}, N2, K2) }
  const K = BT_KIT[kel][k], N = BT_KITN[k], E = BT_EL[el];
  let nomes = []; try { nomes = golpes(fid) || [] } catch (e) { }
  const n = k === 0 ? K.n : k === 4 ? 'Despertar' : nomes[k - 1] || ['Golpe Certeiro', 'Rajada', 'Técnica Final'][k - 1];
  let ehN = '';
  try { ehN = FR[fid] ? FR[fid].n : '' } catch (e) { }
  return Object.assign({n: k === 4 && ehN ? 'Despertar: ' + ehN : n, d: BT_KITD[k] + (E.st ? ' Pode deixar ' + BT_ST[E.st[0]].n.toLowerCase() + '.' : ''), el, fx: E.fx, fruta: 1, desp: k === 4, req: ['fruta', BT_KITM[k]]}, N, K)
}

/* ---------- o que o pirata sabe ---------- */
// nível de cada coisa que ensina golpe
function btNivel(a, k) {
  try {
    if (k === 'lv') return a.lvl || 1;
    if (k === 'fruta') return a.fruta ? msLv(a) : -1;
    if (k === 'v' || k === 'f' || k === 'r') return vtL(a, k);
    return Math.floor(hl(a, k));
  } catch (e) { return 0 }
}
const BT_REQN = {luta: 'Luta', lamina: 'Lâmina', mira: 'Mira', lv: 'Nível', fruta: 'Maestria', v: 'Vontade do Olhar', f: 'Vontade de Ferro', r: 'Vontade do Rei'};
// lista de tudo: aprendido ou não (pra mostrar o que falta)
// normal = um dos 4 do Lutar (fora os da fruta e os que vêm de uma espada ou arma)
const btGolpeNormal = g => !!g && !g.fruta && !g.espId && !g.fogId && !g.efl && !g.rv;
// a Vontade do Rei não ocupa lugar dos 4: é um botão à parte (o olho), pra quem acordou. Sempre 3 de fôlego; do nível 5 em diante bate como o Rei Envolvido
// a do Rei de um NPC (nível 1 a 10): igual à do jogador
function btGolpeReiNv(L) { if (!(L >= 1)) return null; const g = L >= 5 ? Object.assign({id: 'reiF'}, BT_GOLPE.reiF) : Object.assign({id: 'rei'}, BT_GOLPE.rei); return Object.assign(g, {c: 3, rv: 1}) }
// tem a própria do Rei? (aguenta a do outro)
// o nível da do Rei de um lutador
function btReiNv(F) { if (!F) return 0; if (F.rv != null) return F.rv; if (F.eu) { try { return vtL(P, 'r') || 0 } catch (e) { return 0 } } return F.rv || 0 }
function btTemRei(T) { return btReiNv(T) >= 1 }
function btGolpeRei(a) { let L = 0; try { L = vtL(a, 'r') } catch (e) { } return btGolpeReiNv(L) }
function btGolpesTodos(a) {
  btSigInit(); const L = [], gear = btGear(a), comp = new Set((a && a.gC) || []);
  for (const [id, g] of Object.entries(BT_GOLPE)) if (g.req && btGolpeNormal(g)) L.push(Object.assign({id}, g));
  if (a && a.fruta) for (let k = 0; k < 9; k++) L.push(Object.assign({id: 'fr' + k}, btGolpeFruta(a.fruta.id, k)));
  for (const g of L) { const lv = btNivel(a, g.req[0]), arm = btGearOk(gear, g); g.nivelOk = lv >= g.req[1]; g.gearOk = !arm;
    g.sabe = g.nivelOk && !arm && (!g.loja || comp.has(g.id));
    g.falta = !g.nivelOk ? BT_REQN[g.req[0]] + ' ' + g.req[1] : arm ? arm : g.loja && !comp.has(g.id) ? 'só com o treinador' : '' }
  return L
}
// os que ele já soube e pode relembrar com o treinador (fora os 4 de agora)
function btGolpesRelembra(a) { const eq = new Set(btGolpesEquip(a)); return [...new Set(a.gV || [])].filter(id => !eq.has(id)).map(id => btGolpeDe(a, id)).filter(btGolpeNormal) }
const btGolpesSabe = a => btGolpesTodos(a).filter(g => g.sabe);
function btGolpeDe(a, id) { btSigInit(); if (/^fr\d$/.test(id)) return a && a.fruta ? Object.assign({id}, btGolpeFruta(a.fruta.id, +id[2])) : null; const g = BT_GOLPE[id]; return g ? Object.assign({id}, g) : null }

// os 4 do Lutar: o que o jogador escolheu; se faltar, completa com os melhores pra arma de agora
function btGolpesEquip(a) {
  const eq = Mare.distinct([...new Set(a.gB || [])].map(id=>btGolpeDe(a,id)).filter(btGolpeNormal)).map(g=>g.id).slice(0,4);
  if (eq.length < 4) for (const id of btGolpesAuto(a)) if(eq.length<4&&!eq.some(x=>Mare.key(btGolpeDe(a,x))===Mare.key(btGolpeDe(a,id)))) eq.push(id);
  return eq
}
// os da fruta: todos que a maestria já abriu (só pra quem comeu uma)
function btGolpesFruta(a) {
  if (!a || !a.fruta) return []; const lv = btNivel(a, 'fruta'), L = [];
  for (let k = 0; k < 9; k++) { const g = btGolpeDe(a, 'fr' + k); if (g && lv >= g.req[1]) L.push(g) }
  return Mare.distinct(L).sort((x, y) => x.req[1] - y.req[1])
}
// os das espadas com grau e das armas lendárias que estão na cintura (com o nome delas na etiqueta)
function btGolpesArma(a, arma) {
  btSigInit(); const gear = btGear(a), L = [];
  if (gear && gear.esp && (!arma || arma === 'esp')) for (const id of gear.esp.ids) { const g = btGolpeDe(a, 'e_' + id); if (g) L.push(g) }
  if (gear && gear.fog && (!arma || arma === 'fog')) for (const id of gear.fog.ids) { const g = btGolpeDe(a, 'f_' + id); if (g) L.push(g) }
  return L
}
// tudo que vai pra luta: os 4, os das armas na mão e os da fruta
function btGolpesLuta(a, arma) { arma = arma || btArma(a); return [...btGolpesEquip(a).map(id => btGolpeDe(a, id)).filter(Boolean), ...btGolpesArma(a, arma), ...btGolpesFruta(a)] }
function btGolpesAuto(a, sabe) {
  sabe = (sabe || btGolpesSabe(a)).filter(btGolpeNormal);
  const arma = btArma(a), gear = btGear(a), usa = g => (!g.arma || g.arma === arma) && !btGearOk(gear, g), forca = g => (g.pw || 0) * (g.area ? 1.3 : 1) / (1 + (g.c || 0) * .15);
  const L = sabe.filter(usa).sort((x, y) => forca(y) - forca(x));
  const base = L.find(g => !g.c), out = base ? [base.id] : [];
  const add = g => { if (g && out.length < 4 && !out.includes(g.id)) out.push(g.id) };
  for (const g of L) if (!g.buff) add(g);
  for (const g of L) add(g);
  return out
}
// O repertório é permanente. A barra tem quatro espaços e não apaga o que saiu dela.
function btGolpesNovos(a) {
  a = a || P; if (!a) return [];
  const first = !Array.isArray(a.gV), eq = btGolpesEquip(a);
  const seen = new Set([...(a.gV||[]), ...(a.gB||[]), ...(a.gQ||[])]);
  const novos = [], conhecidos=new Set((a.gNomes||[]));
  const ds=btGolpesSabe(a);
  for(const id of seen){
    const g=btGolpeDe(a,id);
    if(g&&(!g.fruta||!a.gFruta||a.gFruta===a.fruta?.id))conhecidos.add(Mare.key(g))
  }
  for(const g of ds){
    if(!first && !conhecidos.has(Mare.key(g))){
      novos.push(g.id);
      try {diary(nm(a)+' desbloqueou '+g.n+(g.fruta||eq.includes(g.id)?'!':' no repertório de golpes.'))}catch(e){}
    }
    conhecidos.add(Mare.key(g));seen.add(g.id)
  }
  a.gNomes=[...conhecidos];a.gFruta=a.fruta?.id||null; a.gB=eq; a.gV=[...seen]; a.gQ=[];
  return novos
}

















// aprender um golpe (o que vem da fila, do treinador ou de relembrar): com 4, esquece o 'sai'
function btAprende(a, id, sai) {
  if(!btGolpeNormal(btGolpeDe(a,id))) return false;
  const eq = btGolpesEquip(a).slice(), tira = () => { a.gQ = (a.gQ || []).filter(x => x !== id) }; if(eq.some(x=>Mare.key(btGolpeDe(a,x))===Mare.key(btGolpeDe(a,id)))) { tira(); return false }
  if (eq.length < 4) eq.push(id); else { const i = eq.indexOf(sai); if (i < 0) return false; eq[i] = id }
  // sempre fica pelo menos um de graça
  if (!eq.some(x => { const g = btGolpeDe(a, x); return g && !g.c })) return false;
  tira(); a.gB = eq; a.gV = [...new Set([...(a.gV || []), id])]; return true
}

// inimigos: quatro golpes pela arma, pelo nível e pela fruta
function btKitNPC(F) {
  if (F.tipo === 'mon') return ['mordida', 'investida', 'onda', 'rugido'].map(id => btGolpeDe(null, id));
  const lv = F.lv || 1, sk = Math.floor(lv / 5), ms = Math.floor(lv / 3), r = Math.random;
  btSigInit(); const pool = Object.entries(BT_GOLPE).filter(([id, g]) => g.req && !g.loja && !btGolpeGear(g) && (!g.arma || g.arma === F.arma) && ['luta', 'lamina', 'mira', 'lv'].includes(g.req[0]) && g.req[1] <= (g.req[0] === 'lv' ? lv : sk)).map(([id, g]) => Object.assign({id}, g));
  if (F.el) for (let k = 0; k < 9; k++) if ((k < 5 ? BT_KITM[k] : BT_KIT2M[k - 5]) <= ms) pool.push(Object.assign({id: 'fr' + k}, btGolpeFruta(F.frId || '', k, F.el)));
  if (F.tipo === 'cosmo') return [0, 2, 3, 4].map(k => Object.assign({id: 'fr' + k}, btGolpeFruta('', k, 'trevas')));
  const N = pool.filter(g => !g.fruta), Fr = pool.filter(g => g.fruta);
  const base = N.find(g => !g.c) || Object.assign({id: 'soco'}, BT_GOLPE.soco);
  const resto = N.filter(g => g !== base).sort(() => r() - .5).sort((a, b) => (b.pw || 0) - (a.pw || 0)).slice(0, 3);
  return [base, ...resto, ...Fr.sort((a, b) => (b.pw || 0) - (a.pw || 0)).slice(0, 4)]
}
