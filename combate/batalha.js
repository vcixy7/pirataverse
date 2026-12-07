/* =====================================================================
   COMBATE POR TURNOS — ARENA, TURNOS E INTERFACE
   Fluxo: tbStart monta os lutadores -> entrada -> a cada rodada você
   escolhe (ação, parte do corpo, alvo) -> todos agem pela ordem de
   velocidade -> cada ação toca a animação e só aplica o dano no quadro
   do impacto -> fim (vitória, derrota ou fuga) -> fim(R) devolve o
   resultado pro jogo. TB é o estado da luta em andamento.
   Separação: relógio e animação (btAnima/btEspera), lógica (btCalc),
   execução visual (btExec), IA (btIA), interface (btUi*), integração
   (tbStart/tbFim).
   ===================================================================== */

const BT_PARA = {parou: 1};
var TB = null; // a luta em andamento (o jogo também lê: fechar a janela termina a luta)

/* ---------- animações por quadros-chave ----------
   keys: [momento 0..1, pose]; o que a pose não diz volta pra pose de descanso.
   ev: momentos em que algo acontece (hit = o golpe encosta, solta = o poder sai da mão)
   fica: a última pose continua depois do fim (defesa, vitória, derrota) */
const BT_ANIM = {
  corte:  {dur: 560, keys: [[.32, {aF: [2.7, .4], w: 3.7, bx: -2, cr: 2, pF: 7, pB: -7, hx: -1}], [.48, {aF: [1, .15], w: 1, bx: 4, cr: 3, pF: 12, pB: -8, hx: 2}], [.74, {aF: [.6, .2], w: .5, bx: 3, cr: 2, pF: 12, pB: -8}]], ev: {hit: .48}},
  soco:   {dur: 460, keys: [[.32, {aF: [-.3, 2.1], bx: -2, cr: 2}], [.48, {aF: [1.57, 0], bx: 5, pF: 12, pB: -6, cr: 1, hx: 1}], [.74, {aF: [1.4, .1], bx: 4, pF: 12, pB: -6}]], ev: {hit: .48}},
  tiro:   {dur: 620, keys: [[.3, {aF: [1.57, 0], w: 1.57, bx: -1}], [.46, {aF: [1.9, 0], w: 1.9, bx: -3, hx: -1}], [.7, {aF: [1.6, 0], w: 1.6}]], ev: {hit: .44}},
  rajada: {dur: 980, keys: [[.18, {aF: [1.57, 0], w: 1.57}], [.32, {aF: [1.85, 0], w: 1.85, bx: -2}], [.4, {aF: [1.57, 0], w: 1.57}], [.52, {aF: [1.85, 0], w: 1.85, bx: -2}], [.6, {aF: [1.57, 0], w: 1.57}], [.72, {aF: [1.85, 0], w: 1.85, bx: -3}], [.86, {aF: [1.6, 0], w: 1.6}]], ev: {t1: .3, t2: .5, t3: .7}},
  pesado: {dur: 980, keys: [[.3, {aF: [2.9, .3], aB: [-.8, .4], cr: 6, bx: -3, w: 3.8, pF: 8, pB: -9}], [.46, {jy: 16, aF: [3.1, .1], aB: [2.6, .3], cr: 0, w: 3.6}], [.6, {jy: 0, cr: 7, aF: [1.2, 0], aB: [-.6, .3], bx: 5, w: 1.2, pF: 14, pB: -10, hy: 2}], [.82, {cr: 5, aF: [1, .1], bx: 4, w: 1, pF: 14, pB: -10}]], ev: {hit: .6}},
  giro:   {dur: 980, keys: [[.26, {aF: [2.9, .3], w: 3.8, cr: 4, bx: -2}], [.44, {aF: [.6, .1], w: .6, bx: 5, pF: 12, pB: -8, cr: 3}], [.6, {aF: [2.6, .2], w: 3.4, bx: 4, cr: 2}], [.76, {aF: [.9, .1], w: .9, bx: 6, pF: 13, pB: -9, cr: 4}]], ev: {hit: .44}},
  lancar: {dur: 760, keys: [[.32, {aF: [2.8, .4], aB: [2.6, .4], cr: 3, bx: -2, w: 2.6}], [.5, {aF: [1.5, 0], aB: [1.3, .1], bx: 4, pF: 10, cr: 1, w: 1.6}], [.7, {aF: [1.4, .1], aB: [1.1, .2], bx: 3, pF: 10}]], ev: {solta: .5}},
  apontar:{dur: 1100, keys: [[.18, {aF: [1.57, 0], aB: [1.4, .2], bx: 2, cr: 2, pF: 9, w: 1.6}], [.85, {aF: [1.57, 0], aB: [1.4, .2], bx: 1, cr: 2, pF: 9, w: 1.6}]], ev: {solta: .22}},
  erguer: {dur: 860, keys: [[.3, {aF: [3, 0], aB: [3, 0], jy: 3, by: -1, w: 3.1}], [.82, {aF: [3, 0], aB: [3, 0], jy: 2, w: 3.1}]], ev: {solta: .36}},
  cortar: {dur: 640, keys: [[.3, {aF: [2.6, .3], bx: -2, w: 3.4}], [.5, {aF: [.4, .1], bx: 4, pF: 10, w: .5}]], ev: {solta: .5}},
  pisar:  {dur: 860, keys: [[.3, {jy: 9, pF: 6, aF: [2.2, .4], aB: [2.2, .4]}], [.5, {jy: 0, cr: 7, aF: [.9, .2], aB: [-.9, .2], hy: 2}], [.75, {cr: 5}]], ev: {solta: .5}},
  garra:  {dur: 720, keys: [[.25, {aF: [2.8, -.5], cr: 4, bx: -2}], [.45, {aF: [1, .2], bx: 6, pF: 12, cr: 3}], [.6, {aF: [2.6, -.3], bx: 5}], [.75, {aF: [.8, .2], bx: 6, pF: 12}]], ev: {hit: .45}},
  prep:   {dur: 700, keys: [[.4, {cr: 5, aF: [2.6, .6], aB: [-.9, .5], bx: -3, w: 3.6}], [1, {cr: 5, aF: [2.6, .6], aB: [-.9, .5], bx: -3, w: 3.6}]]},
  dano:   {dur: 400, keys: [[.15, {bx: -6, hx: -3, hy: 1, aF: [.6, .8], aB: [-.6, .8], cr: 2, pF: 2, pB: -9}]]},
  esquiva:{dur: 440, keys: [[.3, {bx: -10, jy: 7, pF: 0, pB: -12, aF: [1.2, .6]}], [.6, {bx: -6, jy: 0, cr: 2}]]},
  defesa: {dur: 300, keys: [[1, {aF: [1.2, 1.6], aB: [1, 1.7], cr: 4, bx: -1, w: 3}]], fica: 1},
  vitoria:{dur: 900, keys: [[.3, {jy: 12, aF: [3, 0], w: 3.1}], [.6, {jy: 0, aF: [3, 0], w: 3.1}], [1, {aF: [3, 0], w: 3.1}]], fica: 1},
  derrota:{dur: 760, keys: [[.35, {cr: 8, bx: -3, hx: -2, aF: [.2, .3], aB: [-.2, .3]}], [1, {cr: 8, bx: -3, aF: [.2, .3], aB: [-.2, .3]}]], fica: 1},
  anda:   {dur: 440, loop: 1, keys: [[0, {pF: 8, pB: -6}], [.25, {pF: 1, pB: -1, jy: 1}], [.5, {pF: -6, pB: 8}], [.75, {pF: 1, pB: -1, jy: 1}], [1, {pF: 8, pB: -6}]]},
  corre:  {dur: 300, loop: 1, keys: [[0, {pF: 11, pB: -9, bx: 3, cr: 2}], [.5, {pF: -9, pB: 11, bx: 3, cr: 2, jy: 2}], [1, {pF: 11, pB: -9, bx: 3, cr: 2}]]},
  // feras (sem esqueleto): bx/jy movem o corpo todo
  bote:   {dur: 620, keys: [[.3, {bx: -10, jy: -2}], [.5, {bx: 18, jy: 4}], [.75, {bx: 8}]], ev: {hit: .5}},
  cuspe:  {dur: 700, keys: [[.35, {bx: -8, jy: -6}], [.5, {bx: 6, jy: 2}]], ev: {solta: .5}}
};
const btEase = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function btPoseBase(F) {
  const P0 = Object.assign({}, BT_POSE0);
  if (F.arma === 'mao') { P0.aF = [.9, 1.5]; P0.aB = [.5, 1.6] }
  if (F.arma === 'fog') { P0.aF = [.55, .5]; P0.w = 1.15 }
  if (F.st.congelado) P0.cr = 2;
  return P0
}
// pose do quadro: mistura as chaves da animação em curso com a pose de descanso
function btPose(F, now) {
  const base = btPoseBase(F);
  if (!F.anim && !F.fica) { const b = Math.floor((now + F.i * 260) / 620) % 2; base.by = b; base.hy = b ? 0 : -1; if (F.def) Object.assign(base, BT_ANIM.defesa.keys[0][1]); return base }
  if (!F.anim) return Object.assign(base, F.fica);
  const A = F.anim, D = BT_ANIM[A.k]; let p = (now - A.t0) / (A.dur || D.dur); if (D.loop) p = p % 1; p = Math.max(0, Math.min(1, p));
  const ks = [[0, F.ficaAntes || {}], ...D.keys]; if (ks[ks.length - 1][0] < 1) ks.push([1, {}]);
  let i = 0; while (i < ks.length - 2 && p > ks[i + 1][0]) i++;
  const [t0, k0] = ks[i], [t1, k1] = ks[i + 1], u = btEase(Math.max(0, Math.min(1, (p - t0) / Math.max(.001, t1 - t0))));
  const val = (k, f) => k[f] != null ? k[f] : base[f], out = Object.assign({}, base);
  for (const f of ['bx', 'by', 'cr', 'jy', 'hx', 'hy', 'pF', 'pB', 'w', 'jF']) out[f] = val(k0, f) + (val(k1, f) - val(k0, f)) * u;
  for (const f of ['aF', 'aB']) { const a = val(k0, f), b = val(k1, f); out[f] = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u] }
  return out
}

/* ---------- relógio da luta: tudo espera por ele (se a aba some, a luta pausa junto) ---------- */
function btEspera(ms) { const st = TB; if (!st || st.morto) return Promise.reject(BT_PARA); return new Promise((ok, no) => st.esp.push({t: st.now + ms, ok, no})) }
// toca uma animação; devolve promessas pros eventos dela e pro fim
function btAnima(F, k, o) {
  const st = TB, D = BT_ANIM[k], dur = (o && o.dur) || D.dur; if (F.anim && BT_ANIM[F.anim.k].fica) F.fica = null;
  const A = {k, t0: st.now, dur, ev: {}, fim: null}; const prom = {};
  for (const [n, f] of Object.entries(D.ev || {})) prom[n] = new Promise((ok, no) => { A.ev[n] = {t: st.now + dur * f, ok, no} });
  prom.fim = new Promise((ok, no) => { A.fim = {t: st.now + dur, ok, no} });
  if (F.anim) { for (const e of Object.values(F.anim.ev)) e.ok(); if (F.anim.fim) F.anim.fim.ok() }
  F.ficaAntes = F.fica || null; F.anim = A; F.fica = null; return prom
}
// interromper sem deixar ninguém esperando: quem aguardava a animação ou o passo segue em frente
function btCorta(F, soAnim) { const A = F.anim; if (A) { for (const e of Object.values(A.ev)) e.ok(); A.fim.ok() } F.anim = null; if (!soAnim && F.mv) { F.mv.ok(); F.mv = null } }
function btMove(F, x, y, ms, ease) { const st = TB; if (F.mv) F.mv.ok(); const m = {x0: F.x, y0: F.y, x, y, t0: st.now, ms: Math.max(1, ms), e: ease !== false}; F.mv = m; return new Promise((ok, no) => { m.ok = ok; m.no = no }) }
const btFundo = (F, y) => { F.esc = F.esc0 * clamp(.8 + (y - 160) / 78 * .38, .78, 1.2); F.alt = 90 * F.esc; F.larg = 30 * F.esc };
function btTick(st, dt) {
  st.now += dt;
  st.esp = st.esp.filter(w => { if (st.now >= w.t) { w.ok(); return false } return true });
  for (const F of st.F) {
    if (F.mv) { const m = F.mv, k = Math.min(1, (st.now - m.t0) / m.ms), u = m.e ? btEase(k) : k; F.x = m.x0 + (m.x - m.x0) * u; F.y = m.y0 + (m.y - m.y0) * u; if (k >= 1) { F.mv = null; m.ok() } if (F.esc0) btFundo(F, F.y) }
    const A = F.anim; if (!A) continue;
    for (const [n, e] of Object.entries(A.ev)) if (st.now >= e.t) { e.ok(); delete A.ev[n] }
    if (st.now >= A.fim.t && !BT_ANIM[A.k].loop) { const D = BT_ANIM[A.k]; if (D.fica) F.fica = D.keys[D.keys.length - 1][1]; F.anim = null; A.fim.ok() }
  }
}

/* ---------- montar os lutadores ---------- */
function btArma(a) { if (!a) return 'mao'; if (a.esp && a.esp.length) return 'esp'; if (a.fog && a.fog.length) return 'fog'; return 'mao' }
function btLutador(o, lado, i) {
  const F = Object.assign({i, lado, dir: lado === 'A' ? 1 : -1, st: {}, def: 0, carga: null, down: 0, cache: new Map(), esc: 1, tipo: 'rig', arma: 'mao', flash: 0, fx: 0}, o);
  F.pal = btPaleta(F.lk, {uni: F.uni, capitao: F.capitao, pele: F.pele, roupa: F.roupa, capa: F.capaC, cab: F.cabK, brilho: F.brilho, lamina: F.lamina, chefe: F.chefe});
  F.alt = F.tipo === 'rig' ? 90 * F.esc : F.tipo === 'cosmo' ? 120 : (F.mh || 100);
  F.larg = F.tipo === 'rig' ? 30 * F.esc : F.tipo === 'cosmo' ? 90 : (F.mw || 120);
  F.hpI = F.hp; return F
}
async function btPrepara(st) {
  const jobs = [];
  for (const F of st.F) {
    if (F.tipo === 'mon') { let fr = []; try { fr = monFrames(F.monId) } catch (e) { } F.frames = fr.map(c => btOutline(c, '#0b0a10')); if (!F.frames.length) { F.tipo = 'rig'; F.lk = F.lk || randLookSeed(F.n) } else { F.mw = F.frames[0].width; F.mh = F.frames[0].height; F.alt = F.mh * .8; F.larg = F.mw * .7 } }
    if (F.tipo === 'rig') { if (F.cabK) F.cab = btCabChefe(F.cabK, F); else jobs.push(btCabeca(F.lk).then(c => { F.cab = c })) }
  }
  await Promise.all(jobs)
}
// rosto pra quem não tem (bandido de história, escolta): sempre o mesmo pro mesmo nome
function randLookSeed(n) { const r = mkS('lk:' + n); const g = r() < .35 ? 'f' : 'm'; const pk = L => L[Math.floor(r() * L.length)];
  return {g, skin: Math.floor(r() * 6), hair: Math.floor(r() * 5), hs: g === 'f' ? pk([1, 1, 2, 6, 5, 0]) : pk([0, 0, 3, 4, 5, 2]), ou: Math.floor(r() * 4), hat: pk(HATS), hatC: pk(CLR), top: pk(CLR), mark: pk(['nada', 'cicatriz', 'tapaolho', 'brinco', 'barba']), bg: '#16365c'} }

/* ---------- início ---------- */
// o: {n, lv, lk, uni, fr, mon, img, boss, k, mar, lados:{A,B}}  fim(R): devolve o resultado
function tbStart(o, fim) {
  if (TB) tbFim(true);
  const t = gnow(), isl = P.st === 'terra' ? I[P.isl] : null;
  const cenaK = o.mar || !isl ? 'navio' : (BT_TEMA[isl.th] || (isl.prisao ? 'caverna' : 'praia'));
  const hora = Math.floor(((t % 1440) + 1440) % 1440 / 60), noite = hora >= 19 || hora < 5;
  const st = {o, fim, now: 0, esp: [], F: [], X: btFxNovo(), L: [], tn: 0, rd: 0, fo: 2, morto: 0, fimR: null, msg: {txt: '', n: 0}, sel: null, cmd: null, ator: null, cena: btCena(cenaK, (isl ? isl.id * 131 : 7) + (P.mar || 1), noite), vin: btVinheta(cenaK === 'caverna')};
  TB = st;
  const myP = power(P, {crew: 1, mar: o.mar ? 1 : 0}) * spM(P);
  const meLk = P.look, meEl = P.fruta ? btElem(P.fruta.id) : null;
  if (o.lados) {
    // briga de verdade: os dois lados que o jogo montou (você, tripulação, aliados x ele, bando, escolta)
    const A = o.lados.A, B = o.lados.B, me = A[0];
    const vFull = x => x.v / (.6 + .4 * clamp(x.c == null ? 1 : x.c, .15, 1)), K = 100 / Math.max(1e-6, vFull(me));
    const mk = (x, lado, i) => btLutador({n: x.n, nk: x.n, lv: x.lv || 1, lk: x.lk || randLookSeed(x.n), uni: x.uni, arma: x.arma || 'mao', el: x.el || null, fr: !!x.el, capitao: x.capitao, eu: !!x.me,
      hp0: Math.round(vFull(x) * K), hp: Math.max(1, Math.round(x.v * K)), atk: x.pw * .3 * K, spd: (x.lv || 1) + (x.me ? hl(P, 'luta') * .5 : 0), dodge: x.me ? clamp(.06 + pasV(P, 'dodge') + LGv(P, 'dodge', 0) * .4, 0, .4) : .05 + Math.min(.12, (x.vo || 0) * .012),
      fug: x.fug || 0, lead: i === 0, boss: 0}, lado, i);
    A.slice(0, 4).forEach((x, i) => st.F.push(mk(x, 'A', i)));
    B.slice(0, 4).forEach((x, i) => st.F.push(mk(x, 'B', i)));
    st.me = st.F[0]; st.me.fo = 2; st.me.el = meEl; st.me.fr = !!P.fruta;
  } else {
    // chefão, fera, crise, história: você contra um (a conta antiga de força, comprimida)
    const fP = (8 + o.lv * 6) * (o.k || 1.35) * difF(o.lv), e = Math.pow(clamp(myP / Math.max(1, fP), .08, 12), .6);
    st.me = btLutador({n: nm(P), lv: P.lvl, lk: meLk, uni: LAW(P.fac) ? 'mar' : '', arma: btArma(P), el: meEl, fr: !!P.fruta, eu: 1, hp0: 100, hp: Math.max(15, Math.round(P.hp)), atk: 11 * e, spd: P.lvl + 3, dodge: clamp(.08 + pasV(P, 'dodge') + LGv(P, 'dodge', 0) * .4, 0, .45), lead: 1}, 'A', 0);
    st.me.fo = 2; st.F.push(st.me);
    const C = o.img && BT_CHEFE[o.img], base = {n: o.n, lv: o.lv, hp0: 100, hp: 100, atk: 11 / e, spd: o.lv, dodge: .05, lead: 1, boss: 1, gk: o.gk, fr: !!o.fr, el: o.fr ? btElem(o.fr) : null};
    let foe;
    if (o.mon || (C && C.mon)) foe = Object.assign(base, {tipo: 'mon', monId: o.mon ? monId({n: o.mon}) : C.mon, el: 'agua'});
    else if (C && C.cosmo) foe = Object.assign(base, {tipo: 'cosmo', el: 'trevas'});
    else if (C) foe = Object.assign(base, {esc: C.esc || 1, lk: C.lk || randLookSeed(o.n), cabK: C.cab, pele: C.pele, roupa: C.roupa, capaC: C.capa, brilho: C.brilho, lamina: C.lamina, arma: C.arma || 'mao', bruto: C.bruto, coroa: C.coroa, el: C.el || base.el, chefe: 1});
    else foe = Object.assign(base, {lk: o.lk || randLookSeed(o.n), uni: o.uni, arma: o.lk ? 'esp' : 'mao', capitao: !!o.lk});
    st.F.push(btLutador(foe, 'B', 0));
  }
  st.e = Math.pow(clamp(st.F.filter(f => f.lado === 'A').reduce((s, f) => s + f.atk, 0) / Math.max(.01, st.F.filter(f => f.lado === 'B').reduce((s, f) => s + f.atk, 0)), .08, 12), .6);
  // lugares na arena
  const nA = st.F.filter(f => f.lado === 'A'), nB = st.F.filter(f => f.lado === 'B');
  nA.forEach((F, k) => { const [x, y] = BT_POS.A[k]; F.hx = x; F.hy = y });
  nB.forEach((F, k) => { let [x, y] = BT_POS.B[k]; if (F.tipo === 'mon') { x = 292; y = st.cena.k === 'navio' ? st.cena.fgY - 8 : 206 } if (F.tipo === 'cosmo') { x = 290; y = 196 } if (F.esc > 1) { x = 300; y = 224 } F.hx = x; F.hy = y });
  // profundidade: quem está mais perto da tela fica maior (você na frente, inimigos ao fundo)
  for (const F of st.F) if (F.tipo === 'rig') { F.esc0 = F.esc; btFundo(F, F.hy) }
  for (const F of st.F) { F.x = F.hx + (F.lado === 'A' ? -170 : 170); F.y = F.hy; if (F.tipo === 'mon' && st.cena.k === 'navio') { F.x = F.hx; F.y = F.hy + 90 } }
  btUiMonta(st);
  btPrepara(st).then(() => { if (TB !== st) return; btLoopArranca(st); btCiclo(st).catch(e => { if (e !== BT_PARA) console.error(e) }) });
}

/* ---------- laço de desenho ---------- */
function btLoopArranca(st) {
  const cv = $('#btCv'); if (!cv) return; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; let last = performance.now();
  const quadro = ts => { if (TB !== st || st.morto) return; let dt = Math.max(0, Math.min(50, ts - last)); last = ts; if (st.X.pausa > 0) { st.X.pausa -= dt; dt = dt * .05 } btTick(st, dt); btFxPasso(st.X, dt); btDesenha(st, g, dt); btUiQuadro(st); st.raf = requestAnimationFrame(quadro) };
  st.raf = requestAnimationFrame(quadro)
}
const BT_SIL = new WeakMap();
function btSilC(c) { let s = BT_SIL.get(c); if (!s) { s = btSil(c, '#ffffff'); BT_SIL.set(c, s) } return s }
function btDesenha(st, g, dt) {
  const S = st.cena, X = st.X, now = st.now; g.save();
  if (X.shake > 0) g.translate(Math.round((Math.random() - .5) * X.shake), Math.round((Math.random() - .5) * X.shake * .6));
  g.drawImage(S.c, 0, 0); btCenaVive(g, S, now, p => btPart(X, p)); btFxPart(g, X, 1);
  const ord = [...st.F].sort((a, b) => a.y - b.y), atras = ord.filter(F => F.tipo !== 'rig' && S.fg), frente = ord.filter(F => !atras.includes(F));
  for (const F of atras) btDesenhaF(st, g, F, now);
  if (S.fg) g.drawImage(S.fg, 0, 0);
  for (const F of frente) btDesenhaF(st, g, F, now);
  btFxDesenha(g, X, now, dt); btFxPart(g, X, 0);
  // cursor de alvo
  if (st.sel && st.sel.alvo) { const T = st.sel.alvo, y = T.y - T.alt - 10 - Math.abs(Math.sin(now / 160)) * 4; g.fillStyle = '#0b0a10'; for (let i = 0; i < 6; i++) g.fillRect(Math.round(T.x - 6 + i), Math.round(y + i), 13 - i * 2, 1);
    g.fillStyle = '#ffd23a'; for (let i = 0; i < 5; i++) g.fillRect(Math.round(T.x - 5 + i), Math.round(y + i), 11 - i * 2, 1) }
  if (S.noite) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(70,90,150,.55)'; g.fillRect(0, 0, BT_W, BT_H); g.globalCompositeOperation = 'source-over' }
  g.drawImage(st.vin, 0, 0);
  if (X.flash) { const f = X.flash; g.globalAlpha = f.a * (1 - f.t / f.ms); g.fillStyle = f.cor; g.fillRect(0, 0, BT_W, BT_H); g.globalAlpha = 1 }
  if (st.fimR && !st.fimR.fug) { const ok = st.fimR.won; btTexto(g, ok ? 'VITORIA' : 'DERROTA', BT_W / 2, 30 + Math.sin(now / 300) * 2, 4, ok ? '#ffd23a' : '#e5391b', '#1a0c04') }
  g.restore()
}
function btDesenhaF(st, g, F, now) {
  const fora = F.saiu; if (fora) return;
  let x = Math.round(F.x), y = Math.round(F.y); const P = btPose(F, now), cong = F.st.congelado;
  // sombra no chão (some quando pula)
  g.globalAlpha = .35; btDisc(g, x, y, F.larg * .55 * (1 - Math.min(.5, (P.jy || 0) / 40)), '#000000', Math.max(2, F.larg * .12)); g.globalAlpha = 1;
  if (st.ator === F && !st.fimR) { g.globalAlpha = .6 + .3 * Math.sin(now / 120); for (let a = 0; a < 6.3; a += .08) btRect(g, x + Math.cos(a) * F.larg * .62, y + Math.sin(a) * F.larg * .14, 2, 1, '#ffd23a'); g.globalAlpha = 1 }
  let spr, sx, sy, w, h;
  if (F.tipo === 'rig') { spr = btRigSprite(F, P); w = BT_RW * F.esc; h = BT_RW * F.esc; sx = -BT_CX * F.esc; sy = -BT_FY * F.esc }
  else if (F.tipo === 'mon') { spr = F.frames[Math.floor(Math.max(0, now) / 170) % F.frames.length]; w = spr.width; h = spr.height; sx = -w / 2 + (P.bx || 0); sy = -h + 6 - (P.jy || 0) }
  if (F.down) g.globalAlpha = .85;
  g.save(); g.translate(x, y);
  if (F.down && F.tipo === 'rig') { const q = Math.min(1, (now - F.downT) / 500); g.rotate(-F.dir * q * Math.PI / 2); g.translate(0, -q * 4) }
  if (F.down && F.tipo !== 'rig') { const q = Math.min(1, (now - F.downT) / 900); g.translate(0, q * 50); g.globalAlpha = 1 - q * .7 }
  if (F.dir < 0) g.scale(-1, 1);
  if (F.tipo === 'cosmo') { btCosmo(g, (P.bx || 0), -(P.jy || 0), now, F.down); if (F.flash > now) { g.globalAlpha = .6; btDisc(g, 0, -70, 38, '#ffffff', 34); g.globalAlpha = 1 } }
  else { const flip = F.tipo === 'mon' && F.monVira ? -1 : 1; if (flip < 0) g.scale(-1, 1);
    g.drawImage(spr, sx, sy, w, h);
    if (F.flash > now) { g.globalAlpha = .85; g.drawImage(btSilC(spr), sx, sy, w, h); g.globalAlpha = 1 }
    if (cong) { g.globalAlpha = .35; g.drawImage(btSil(spr, '#9ad8ff'), sx, sy, w, h); g.globalAlpha = 1 }
    if (st.sel && st.sel.alvo === F && Math.floor(now / 200) % 2) { g.globalAlpha = .25; g.drawImage(btSilC(spr), sx, sy, w, h); g.globalAlpha = 1 } }
  g.restore(); g.globalAlpha = 1;
  // estado à mostra: brasas, faíscas, gotas
  if (!F.down && Math.random() < .25) { const by = y - F.alt * (.2 + Math.random() * .6), bx2 = x + (Math.random() - .5) * F.larg * .6;
    if (F.st.queima) btPart(st.X, {x: bx2, y: by, vy: -.04, cs: ['#ffd23a', '#ff8a1f', '#e5391b', '#4a3a3a'], life: 500, s: 2});
    if (F.st.choque && Math.random() < .5) btPart(st.X, {x: bx2, y: by, vx: (Math.random() - .5) * .2, vy: (Math.random() - .5) * .2, c: '#e8f6ff', life: 160, s: 1});
    if (F.st.molhado && Math.random() < .3) btPart(st.X, {x: bx2, y: by, vy: .05, g: .0004, c: '#6fd0f2', life: 400, s: 1});
    if (F.st.sangra && Math.random() < .2) btPart(st.X, {x: bx2, y: by, vy: .02, g: .0004, c: '#b8281a', life: 500, s: 1}) }
}
// pontos do corpo (mão da frente, meio do peito) em pixels da arena
const btPeito = F => ({x: F.x, y: F.y - F.alt * .55});
const btMao = F => ({x: F.x + F.dir * F.larg * .55, y: F.y - F.alt * .55});

/* ---------- a luta em si ---------- */
const btVivos = (st, l) => st.F.filter(F => F.lado === l && !F.down && !F.saiu);
async function btCiclo(st) {
  // entrada
  const el = btVivos(st, 'B'), lead = el[0];
  btMsg(st, el.length > 1 ? `<b>${esc(lead.n)}</b> e mais ${el.length - 1} entram na briga!` : lead.tipo === 'mon' ? `<b>${esc(lead.n)}</b> sai da água!` : `<b>${esc(lead.n)}</b> encara ${esc(st.me.n)}.`);
  await Promise.all(st.F.map(F => { if (F.tipo === 'rig') btAnima(F, 'anda', {dur: 440}); return btMove(F, F.hx, F.hy, F.tipo === 'mon' ? 900 : 760).then(() => { if (F.anim && F.anim.k === 'anda') btCorta(F, 1) }) }));
  if (lead.tipo === 'mon' && st.cena.k === 'navio') { btTreme(st.X, 4, 400); fxRespingo(st.X, lead.x, lead.y - 20, BT_EL.agua.c) }
  await btEspera(500);
  while (!st.fimR) {
    st.rd++;
    btMsg(st, `O que ${esc(st.me.n)} faz?`);
    const esc0 = await btEscolha(st); if (st.fimR) break;
    // ordem: quem foge, defende ou usa item vai antes; o resto pela velocidade
    const fila = st.F.filter(F => !F.down && !F.saiu).map(F => ({F, a: F === st.me ? esc0 : null, sp: F.spd + Math.random() * 8}));
    for (const q of fila) q.pri = q.a && ['fugir', 'def', 'item'].includes(q.a.k) ? 1 : 0;
    fila.sort((a, b) => b.pri - a.pri || b.sp - a.sp);
    for (const q of fila) {
      if (st.fimR) break; const F = q.F; if (F.down || F.saiu) continue;
      st.ator = F;
      if (await btPerdeVez(st, F)) { st.ator = null; continue }
      const a = q.a || btIA(st, F); if (!a) continue;
      await btExec(st, F, a);
      await btTickEstado(st, F);
      st.ator = null; btChecaFim(st); if (!st.fimR) await btEspera(240)
    }
    st.tn++; if (!st.fimR && st.rd >= 40) btAcaba(st, btVivos(st, 'B').reduce((s, F) => s + F.hp / F.hp0, 0) < st.me.hp / st.me.hp0, null);
  }
  await btFinal(st)
}
// estados que tiram a vez (choque, gelo, tontura)
async function btPerdeVez(st, F) {
  for (const k of ['congelado', 'choque', 'atordoado']) if (F.st[k] && Math.random() < BT_ST[k].perde) { btMsg(st, `${esc(F.n)} ${BT_ST[k].txt}.`); btAnima(F, 'dano'); await btEspera(700); F.st[k]--; if (F.st[k] <= 0) delete F.st[k]; return true }
  return false
}
// fim da vez de cada um: queimadura e sangue doem, e os estados vão passando
async function btTickEstado(st, F) {
  if (F.down) return;
  for (const k of Object.keys(F.st)) {
    const S = BT_ST[k]; if (S.dano) { const d = Math.max(1, Math.round(F.hp0 * S.dano)); btFere(st, F, d, S.cor); btMsg(st, `${esc(F.n)} ${S.txt} (-${d}).`); await btEspera(520); if (F.down) return }
    if (k !== 'fraco') { F.st[k]--; if (F.st[k] <= 0) delete F.st[k] }
  }
}
function btFere(st, F, d, cor, crit) {
  F.hp = Math.max(0, F.hp - d); F.flash = st.now + 110; fxNum(st.X, F.x, F.y - F.alt - 6, '-' + d, cor || (crit ? '#ffd23a' : '#ffffff'), crit);
  if (F.hp <= 0 && !F.down) { F.down = 1; F.downT = st.now; btCorta(F); F.fica = null; F.def = 0; F.carga = null; btTreme(st.X, 3, 200); btPart(st.X, {x: F.x, y: F.y, c: '#8a7a6a', life: 500, s: 3, vy: -.02}) }
}
function btChecaFim(st) { if (st.fimR) return; if (st.me.down) btAcaba(st, false, null); else if (!btVivos(st, 'B').length) btAcaba(st, true, null) }
function btAcaba(st, won, fug) { if (st.fimR) return; const B = st.F.filter(F => F.lado === 'B'), lead = B[0];
  st.fimR = {won, fug, a: Math.max(0, Math.round(st.me.hp)), a0: st.me.hp0, b: Math.round(clamp(lead.hp / lead.hp0, 0, 1) * 100), L: st.L, vida: clamp(st.me.hp / Math.max(1, st.me.hpI), 0, 1),
    hp: Object.fromEntries(st.F.filter(F => F.nk).map(F => [F.nk, clamp(F.hp / Math.max(1, F.hpI), 0, 1)])), dn: Object.fromEntries(st.F.filter(F => F.nk && F.down).map(F => [F.nk, 1]))} }

/* ---------- conta de um golpe (sem animação: é a lógica) ---------- */
function btCalc(st, A, T, hab, parte) {
  const el = hab.el || (hab.fruta ? A.el : null);
  let hit = hab.hit * (parte ? parte.hit : 1) * (A.st.cego ? BT_ST.cego.mira : 1);
  const dg = hab.pesado ? (T.def ? .75 : .1) : T.dodge + (T.def ? .3 : 0);
  if (Math.random() > hit) return {erro: 'errou'};
  if (Math.random() < dg && T.tipo !== 'cosmo') return {erro: 'esquivou'};
  const cr = Math.random() < .08 + (parte ? parte.cr : 0);
  const mult = hab.mult * (parte ? parte.mult : 1) * (cr ? 1.7 : 1) * (T.def ? .5 : 1) * (1 - .18 * Math.min(2, A.st.fraco || 0)) * (A.abis && hab.fruta ? .4 : 1) * (A.abisE ? .7 : 1) * (el === 'raio' && T.st.molhado ? 1.5 : 1);
  const d = Math.max(1, Math.round(A.atk * roll() * mult));
  const novo = []; const s = parte && parte.st || hab.st || (el && BT_EL[el].st);
  if (s && Math.random() < s[1]) novo.push(s[0]);
  return {d, cr, novo, el}
}
function btDaEstado(st, T, k) { if (k === 'fraco') { T.st.fraco = Math.min(2, (T.st.fraco || 0) + 1); return } T.st[k] = Math.max(T.st[k] || 0, BT_ST[k].t) }
const btNomeHab = (A, hab) => hab.fruta ? BT_EL[A.el || 'fisico'].v : hab.v;
function btLog(st, A, T, d, txt) { const me = st.me, lead = st.F.find(F => F.lado === 'B'); if (A === me || T === me) st.L.push([A === me ? 0 : 1, d, Math.round(me.hp), Math.round(clamp(lead.hp / lead.hp0, 0, 1) * 100), txt]) }

/* ---------- uma ação, do começo ao fim (animação + lógica no tempo certo) ---------- */
async function btExec(st, A, a) {
  const X = st.X;
  if (a.k === 'def') { A.def = 1; if (A.fo != null) A.fo = Math.min(4, A.fo + 1); btAnima(A, 'defesa'); fxEscudo(X, A); btMsg(st, `${esc(A.n)} se defende${A.eu ? ' e recupera o fôlego' : ''}.`); await btEspera(700); return }
  if (A.def) A.def = 0;
  if (a.k === 'prep') { A.carga = a.alvo; btAnima(A, A.tipo === 'rig' ? 'prep' : 'cuspe', {dur: 700}); fxAviso(X, A); btTreme(X, 2, 300); btMsg(st, `${esc(A.n)} ${A.tipo === 'mon' ? 'recua e incha o corpo' : 'firma o pé e prepara um golpe pesado'}… melhor se defender.`); await btEspera(1000); return }
  if (a.k === 'rem') { P.it.remedio--; const c = Math.round((A.hp0 - A.hp) * .5) + 10; A.hp = Math.min(A.hp0, A.hp + c); fxCura(X, A.x, A.y - A.alt * .4); fxNum(X, A.x, A.y - A.alt - 6, '+' + c, '#7aff8a'); btMsg(st, `${esc(A.n)} tomou o remédio (+${c}).`); await btEspera(900); return }
  if (a.k === 'abis') { P.it.pedra--; const T = a.alvo; T.abis = 1; await btVai(st, A, T); btAnima(A, 'soco'); await btEspera(220); fxImpacto(X, T.x, T.y - T.alt * .5, '#6a7a8a'); for (let i = 0; i < 10; i++) btPart(X, {x: T.x, y: T.y - T.alt * .5, vx: (Math.random() - .5) * .1, vy: -Math.random() * .1, c: '#5a6a7a', life: 700, s: 2}); btMsg(st, `${esc(A.n)} encostou a Pedra Abissal em ${esc(T.n)}. A fruta dele não responde mais.`); await btEspera(500); await btVolta(st, A); return }
  if (a.k === 'fugir') {
    if (A.eu) { const pf = clamp(.35 + (st.e - 1) * .25, .12, .85) * (st.o.boss ? .6 : 1); if (Math.random() < pf) { btMsg(st, `${esc(A.n)} deu as costas e correu. Escapou.`); for (const F of btVivos(st, 'A')) { F.dir = -1; btAnima(F, 'corre'); btMove(F, -60, F.y, 700, false) } await btEspera(800); btAcaba(st, false, 'A'); return }
      btMsg(st, `${esc(A.n)} tentou fugir, mas ${esc(btVivos(st, 'B')[0].n)} cortou o caminho.`); btAnima(A, 'esquiva'); await btEspera(800); return }
    btMsg(st, `${esc(A.n)} viu que não ia dar e fugiu${btVivos(st, 'B').length > 1 ? ' com os seus' : ''}!`); for (const F of btVivos(st, 'B')) { F.dir = 1; if (F.tipo === 'rig') btAnima(F, 'corre'); btMove(F, BT_W + 80, F.y, 800, false) } await btEspera(900); btAcaba(st, true, 'B'); return
  }
  // ataque (se o alvo já caiu, vai no próximo de pé)
  if (a.alvo && (a.alvo.down || a.alvo.saiu)) { const L = btVivos(st, a.alvo.lado); if (!L.length) return; a.alvo = L[0] }
  const hab = BT_HAB[a.hab], parte = a.parte ? BT_PARTE[a.parte] : null;
  if (hab.custo && A.fo != null) A.fo -= hab.custo; if (A.eu && a.hab === 'corte' || A.eu && a.hab === 'soco' || A.eu && a.hab === 'tiro') A.fo = Math.min(4, A.fo + 1);
  if (hab.pesado) A.carga = null;
  const el = hab.el || (hab.fruta ? A.el || 'fisico' : null), E = el ? BT_EL[el] : null;
  const animK = hab.fruta ? E.anim : hab.anim, traj = hab.fruta ? E.traj : hab.traj, fxK = hab.fruta ? E.fx : hab.fx;
  const alvos = hab.fruta && E.area ? btVivos(st, a.alvo.lado) : [a.alvo];
  if (hab.fruta) { btMsg(st, `${esc(A.n)} ${E.v}!`); if (A.eu) maestria(1) } else btMsg(st, `${esc(A.n)} ${parte && parte !== BT_PARTE.cor ? 'mira ' + (a.parte === 'cab' ? 'na cabeça' : 'nos braços') + ' de ' + esc(a.alvo.n) : 'vai pra cima de ' + esc(a.alvo.n)}…`);
  if (A.eu && !hab.fruta && hab !== BT_HAB.tiro && hab !== BT_HAB.pesadoF) { try { if (a.hab === 'pesado' || a.hab === 'pesadoE') treino(estilo(P), 1) } catch (e) { } }
  const res = alvos.map(T => ({T, r: btCalc(st, A, T, hab, parte)}));
  // como o golpe chega
  const animF = A.tipo === 'rig' ? animK : (hab.anim === 'cuspe' ? 'cuspe' : 'bote');
  const impacta = (T, r) => {
    if (r.erro) { if (r.erro === 'esquivou' && T.tipo === 'rig') btAnima(T, 'esquiva'); fxNum(X, T.x, T.y - T.alt - 6, r.erro === 'esquivou' ? 'ESQUIVOU' : 'ERROU', '#c8d0d8'); btLog(st, A, T, 0, r.erro); return }
    const c = btPeito(T); btFxAlvo(X, fxK, c.x, c.y, el, E);
    if (hab.tremor) btTreme(X, hab.tremor, 260); if (hab.pausa) X.pausa = hab.pausa; if (r.cr) { btClarao(X, '#ffffff', .35, 120); fxNum(X, T.x, T.y - T.alt - 22, 'CRITICO', '#ffd23a') }
    if (T.tipo === 'rig' && !T.down) btAnima(T, 'dano'); else if (!T.down) { btCorta(T); const hx = T.x; btMove(T, hx + 6 * -T.dir, T.y, 80).then(() => btMove(T, hx, T.y, 160)) }
    btFere(st, T, r.d, null, r.cr); for (const s of r.novo) btDaEstado(st, T, s);
    if (E && E.drena && A.eu) { const c2 = Math.round(r.d * E.drena); A.hp = Math.min(A.hp0, A.hp + c2); fxNum(X, A.x, A.y - A.alt - 6, '+' + c2, '#c89aff') }
    btLog(st, A, T, r.d, btNomeHab(A, hab));
  };
  if (traj === 'contato') {
    const T = alvos[0]; await btVai(st, A, T);
    const an = btAnima(A, animF); await (an.hit || an.solta || btEspera(200));
    if (fxK === 'garras') { const r = res[0].r; impacta(T, r) } else impacta(T, res[0].r);
    await an.fim; await btVolta(st, A);
  } else if (traj === 'projetil' && (a.hab === 'tiro' || a.hab === 'pesadoF')) {
    const T = alvos[0], an = btAnima(A, animF), n = hab.tiros || 1; const evs = n > 1 ? [an.t1, an.t2, an.t3] : [an.hit];
    for (let i = 0; i < n; i++) { await evs[i]; const m = btMao(A), c = btPeito(T); const dist = Math.hypot(c.x - m.x, c.y - m.y);
      if (i === 0 || !res[0].r.erro) await new Promise(ok => fxBala(X, m.x, m.y - 3, c.x + (Math.random() - .5) * 6, c.y + (Math.random() - .5) * 8, dist / .9, ok)); else await btEspera(dist / .9);
      if (i === n - 1) impacta(T, res[0].r); else if (!res[0].r.erro) { fxImpacto(X, c.x, c.y, '#fff2a0'); T.flash = st.now + 60 } }
    await an.fim;
  } else {
    const an = btAnima(A, animF); await (an.solta || an.hit); const m = A.tipo === 'rig' ? btMao(A) : btPeito(A);
    if (traj === 'projetil') { await Promise.all(res.map((q, i) => { const c = btPeito(q.T), dist = Math.hypot(c.x - m.x, c.y - m.y), ms = dist / .32; fxProjetil(X, el, m.x, m.y, c.x, c.y, ms, E && E.arco); return btEspera(ms + i * 60).then(() => impacta(q.T, q.r)) })) }
    else if (traj === 'feixe') { const q = res[0], c = btPeito(q.T); fxFeixe(X, el, m.x, m.y, c.x, c.y, 700); await btEspera(260); impacta(q.T, q.r) }
    else if (traj === 'ceu') { for (const q of res) { fxRaio(X, q.T.x, q.T.y - q.T.alt * .3, 420); await btEspera(140); impacta(q.T, q.r) }
      // o raio pula pra mais gente
      const resto = btVivos(st, a.alvo.lado).filter(F => !alvos.includes(F)).slice(0, (E.cadeia || 1) - 1); for (const T of resto) { const r = btCalc(st, A, T, Object.assign({}, hab, {mult: hab.mult * .5}), null); fxRaio(X, T.x, T.y - T.alt * .3, 300); await btEspera(120); impacta(T, r) } }
    else if (traj === 'chao') { await Promise.all(res.map((q, i) => btEspera(i * 90).then(() => { fxPontas(X, el, q.T.x, q.T.y + 2, 700); return btEspera(160).then(() => impacta(q.T, q.r)) }))) }
    await an.fim;
  }
  // mensagem do resultado
  const ok = res.filter(q => !q.r.erro), tot = ok.reduce((s, q) => s + q.r.d, 0);
  if (!ok.length) btMsg(st, `${esc(A.n)} ${res[0].r.erro === 'esquivou' ? 'atacou, mas ' + esc(res[0].T.n) + ' esquivou' : 'errou o golpe'}.`);
  else { const st0 = ok.flatMap(q => q.r.novo.map(s => `${esc(q.T.n)} ${BT_ST[s].txt}`)); btMsg(st, `${esc(A.n)} ${btNomeHab(A, hab)}${ok.length > 1 ? ` e acertou ${ok.length}` : ''}: <b>${tot}</b> de dano${ok.some(q => q.r.cr) ? ' — em cheio!' : '.'}${st0.length ? ' ' + st0[0] + '.' : ''}`) }
  for (const q of res) if (q.T.down) { btMsg(st, `<b>${esc(q.T.n)}</b> caiu!`); await btEspera(500) }
  await btEspera(380)
}
// ir até o alvo (golpe de contato) e voltar pro lugar
async function btVai(st, A, T) { if (A.tipo !== 'rig') return; const fera = T.tipo !== 'rig', x = T.x - A.dir * (T.larg * (fera ? .3 : .5) + A.larg * .5 + 8), y = fera ? Math.max(T.y + 3, A.hy - 12) : T.y + 3; const d = Math.hypot(x - A.x, y - A.y); if (d < 20) return;
  if (A.tipo === 'rig') btAnima(A, 'corre'); await btMove(A, x, y, Math.min(420, 120 + d * 1.3)); if (A.anim && A.anim.k === 'corre') btCorta(A, 1) }
async function btVolta(st, A) { if (A.down || A.saiu) return; const d = Math.hypot(A.hx - A.x, A.hy - A.y); if (d < 4) return; if (A.tipo === 'rig') { A.dir = -A.dir; btAnima(A, 'corre') } await btMove(A, A.hx, A.hy, Math.min(460, 140 + d * 1.2)); if (A.tipo === 'rig') { A.dir = A.lado === 'A' ? 1 : -1; A.anim = null } }

/* ---------- inteligência de quem não é você ---------- */
function btIA(st, F) {
  const meus = btVivos(st, F.lado), deles = btVivos(st, F.lado === 'A' ? 'B' : 'A'); if (!deles.length) return null;
  if (F.carga && !F.carga.down) return {k: 'atk', hab: 'carga', alvo: F.carga};
  F.carga = null;
  // o chefe do lado de lá foge quando apanha demais
  if (F.lado === 'B' && F.lead && F.fug && F.hp / F.hp0 < .25 && Math.random() < F.fug * .35) return {k: 'fugir'};
  const alvo = F.lado === 'B' ? (Math.random() < .65 || deles.length === 1 ? deles.find(x => x.eu) || deles[0] : deles[Math.floor(Math.random() * deles.length)]) : (Math.random() < .6 ? [...deles].sort((a, b) => a.hp / a.hp0 - b.hp / b.hp0)[0] : deles[0]);
  if (F.lado === 'A' && F.hp / F.hp0 < .3 && Math.random() < .25) return {k: 'def'};
  if (F.lado === 'B' && (F.lead || F.boss) && st.tn > 0 && Math.random() < .2) return {k: 'prep', alvo};
  if (F.el && !F.abis && Math.random() < .22) return {k: 'atk', hab: 'fruta', alvo};
  if (F.tipo === 'mon') return {k: 'atk', hab: Math.random() < .3 ? 'onda' : Math.random() < .5 ? 'investida' : 'mordida', alvo};
  if (F.tipo === 'cosmo') return {k: 'atk', hab: 'fruta', alvo};
  return {k: 'atk', hab: F.arma === 'esp' ? 'corte' : F.arma === 'fog' ? 'tiro' : 'soco', alvo}
}

/* =====================================================================
   INTERFACE: placas (vida, nível, estados), comandos, alvos, mensagem
   ===================================================================== */
function btUiMonta(st) {
  modal(`<div class="bt" id="bt"><div class="btTela" id="btTela"><canvas id="btCv" width="${BT_W}" height="${BT_H}"></canvas><div class="btEn" id="btEn"></div></div><div class="btMsg" id="btMsg"><span id="btMsgT"></span></div>
   <div class="btPn"><div class="btCmd" id="btCmd"></div><div class="btGr" id="btGr"></div></div></div>`, 'btBox');
  const box = $('#mbox');
  box.onclick = ev => { const b = ev.target.closest('[data-c]'); if (b && !b.disabled) { btClique(st, b.dataset.c, b.dataset.a); return } const pl = ev.target.closest('[data-pl]'); if (pl && st.sel) { const F = st.F[+pl.dataset.pl]; if (st.sel.ok.includes(F)) btEscolheAlvo(st, F) } };
  // tocar no lutador na tela também escolhe o alvo
  $('#btCv').onclick = ev => { if (!st.sel) return; const r = ev.target.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * BT_W, y = (ev.clientY - r.top) / r.height * BT_H;
    let best = null, bd = 1e9; for (const F of st.sel.ok) { const d = Math.abs(x - F.x) + Math.abs(y - (F.y - F.alt / 2)) * .6; if (d < bd && d < Math.max(50, F.larg)) { bd = d; best = F } } if (best) btEscolheAlvo(st, best) };
  $('#btCv').onmousemove = ev => { if (!st.sel) return; const r = ev.target.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * BT_W; let best = st.sel.alvo, bd = 1e9; for (const F of st.sel.ok) { const d = Math.abs(x - F.x); if (d < bd) { bd = d; best = F } } st.sel.alvo = best };
  btUiPlacas(st); btUiCmd(st, null)
}
function btStTags(F) { return Object.keys(F.st).map(k => `<i class="btTg" style="--c:${BT_ST[k].cor}" title="${BT_ST[k].n}">${BT_ST[k].n.slice(0, 3).toUpperCase()}${k === 'fraco' && F.st.fraco > 1 ? '²' : ''}</i>`).join('') + (F.def ? `<i class="btTg" style="--c:#9ad8ff">DEF</i>` : '') + (F.carga ? `<i class="btTg alerta" style="--c:#ff3a2a">!</i>` : '') + (F.abis ? `<i class="btTg" style="--c:#7a8a9a">ABI</i>` : '') }
function btUiPlacas(st) {
  const en = $('#btEn'), gr = $('#btGr'); if (!en || !gr) return;
  en.innerHTML = st.F.filter(F => F.lado === 'B').map(F => `<div class="btPl" data-pl="${st.F.indexOf(F)}" id="btP${F.i}B"><div class="btPh"><b>${esc(cut(F.n, 22))}</b><small>Nv ${F.lv}</small></div><div class="btBar"><i class="lag"></i><i class="hp"></i></div><div class="btTgs"></div></div>`).join('');
  gr.innerHTML = st.F.filter(F => F.lado === 'A').map(F => `<div class="btRw${F.eu ? ' eu' : ''}" data-pl="${st.F.indexOf(F)}" id="btP${F.i}A"><div class="btPh"><b>${esc(cut(F.n, 18))}</b><small>Nv ${F.lv}</small><span class="btTgs"></span></div><div class="btBar"><i class="lag"></i><i class="hp"></i></div><div class="btNum"><span class="v"></span>${F.eu ? '<span class="btFo"></span>' : ''}</div></div>`).join('');
  btUiAtual(st)
}
function btUiAtual(st) {
  for (const F of st.F) { const el = $(`#btP${F.i}${F.lado}`); if (!el) continue; const k = clamp(F.hp / F.hp0, 0, 1) * 100, hp = el.querySelector('.hp'), lag = el.querySelector('.lag');
    if (hp.dataset.k !== String(k)) { hp.style.width = k + '%'; lag.style.width = k + '%'; hp.dataset.k = String(k); hp.className = 'hp' + (k < 25 ? ' low' : k < 55 ? ' mid' : '') }
    el.classList.toggle('caido', !!F.down); el.classList.toggle('vez', st.ator === F); el.classList.toggle('alvo', !!(st.sel && st.sel.alvo === F));
    const tg = el.querySelector('.btTgs'), h = btStTags(F); if (tg.dataset.h !== h) { tg.innerHTML = h; tg.dataset.h = h }
    const v = el.querySelector('.v'); if (v) v.textContent = `${Math.ceil(F.hp)}/${F.hp0}`;
    const fo = el.querySelector('.btFo'); if (fo) { const h2 = Array.from({length: 4}, (_, j) => `<i class="${j < F.fo ? 'on' : ''}"></i>`).join(''); if (fo.dataset.h !== h2) { fo.innerHTML = h2; fo.dataset.h = h2 } } }
}
function btUiQuadro(st) {
  // mensagem que se escreve aos poucos
  const m = st.msg; if (m.n < m.txt.length) { m.n = Math.min(m.txt.length, m.n + 2); const el = $('#btMsgT'); if (el) { let s = m.txt.slice(0, m.n); const a = s.lastIndexOf('<'), b = s.lastIndexOf('>'); if (a > b) s = s.slice(0, a); el.innerHTML = s } }
  if ((st.uiT = (st.uiT || 0) + 1) % 3 === 0) btUiAtual(st)
}
function btMsg(st, h) { st.msg = {txt: h, n: 0} }
// comandos: tudo o que dá pra fazer agora (nenhum botão é enfeite: o que não dá aparece apagado e diz por quê)
function btUiCmd(st, sub) {
  const c = $('#btCmd'); if (!c) return; const me = st.me;
  const B = (k, ico, txt, nota, dis, a) => `<button class="btC" data-c="${k}"${a != null ? ` data-a="${a}"` : ''}${dis ? ' disabled' : ''}>${ic(ico)}<span>${txt}</span>${nota ? `<small>${nota}</small>` : ''}</button>`;
  if (!st.cmd) { c.innerHTML = `<div class="btEsp">${st.fimR ? '' : '…'}</div>`; return }
  const arma = P.esp && P.esp.length && ES[P.esp[0].id] ? ES[P.esp[0].id].n : P.fog && P.fog.length && AF[P.fog[0].id] ? AF[P.fog[0].id].n : null;
  if (sub === 'atk') c.innerHTML = `<div class="btHd">Onde?</div>` + Object.entries(BT_PARTE).map(([k, p]) => B('parte', p.ic, p.n, p.d, 0, k)).join('') + B('volta', 'back', 'Voltar');
  else if (sub === 'item') { const rm = P.it.remedio || 0, pd = P.it.pedra || 0, comFr = btVivos(st, 'B').filter(F => F.fr && !F.abis);
    c.innerHTML = `<div class="btHd">Item</div>` + B('rem', 'medkit', 'Remédio', `tem ${rm}`, !rm || me.hp >= me.hp0) + B('abis', 'stone', 'Pedra Abissal', pd ? (comFr.length ? 'tira a força da fruta' : 'ninguém ali tem fruta') : 'não tem', !pd || !comFr.length) + B('volta', 'back', 'Voltar') }
  else if (sub === 'alvo') c.innerHTML = `<div class="btHd">Em quem?</div>` + st.sel.ok.map(F => B('alvo', 'target', esc(cut(F.n, 18)), `${Math.ceil(F.hp)}/${F.hp0}`, 0, st.F.indexOf(F))).join('') + B('volta', 'back', 'Voltar');
  else c.innerHTML = B('m_atk', 'swords', 'Atacar', me.arma === 'esp' ? 'corte' : me.arma === 'fog' ? 'tiro' : 'soco') + B('golpe', 'burst', arma ? 'Golpe com ' + esc(cut(arma, 14)) : 'Golpe forte', '2 fôlego', me.fo < 2) +
    (P.fruta ? B('fruta', 'fruit', 'Poder da fruta', me.abis ? 'pedra abissal' : '3 fôlego · ' + BT_EL[me.el || 'fisico'].n, me.fo < 3 || me.abis) : '') + B('def', 'shield', 'Defender', '+1 fôlego') + B('m_item', 'chest', 'Item') + B('fugir', 'boot', 'Fugir');
  const f = c.querySelector('button:not([disabled])'); if (f && matchMedia('(hover:hover)').matches) f.focus({preventScroll: true})
}
// esperar a escolha do jogador
function btEscolha(st) { return new Promise((ok, no) => { st.cmd = {ok, no, k: null}; btUiCmd(st, null) }) }
function btPedeAlvo(st, acao, lado) { const ok = btVivos(st, lado || 'B'); if (ok.length === 1) { btConfirma(st, Object.assign(acao, {alvo: ok[0]})); return } st.sel = {acao, ok, alvo: ok[0]}; btMsg(st, 'Escolha o alvo: toque nele na tela ou na lista.'); btUiCmd(st, 'alvo') }
function btEscolheAlvo(st, F) { const s = st.sel; st.sel = null; btConfirma(st, Object.assign(s.acao, {alvo: F})) }
function btConfirma(st, a) { const c = st.cmd; if (!c) return; st.cmd = null; st.sel = null; btUiCmd(st, null); c.ok(a) }
function btClique(st, k, a) {
  if (k === 'fim') { tbFim(); return }
  if (!st.cmd) return; const me = st.me;
  if (k === 'volta') { st.sel = null; btMsg(st, `O que ${esc(me.n)} faz?`); btUiCmd(st, null); return }
  if (k === 'm_atk') { btUiCmd(st, 'atk'); return }
  if (k === 'm_item') { btUiCmd(st, 'item'); return }
  if (k === 'parte') { btPedeAlvo(st, {k: 'atk', hab: me.arma === 'esp' ? 'corte' : me.arma === 'fog' ? 'tiro' : 'soco', parte: a}); return }
  if (k === 'golpe') { btPedeAlvo(st, {k: 'atk', hab: me.arma === 'esp' ? 'pesadoE' : me.arma === 'fog' ? 'pesadoF' : 'pesado'}); return }
  if (k === 'fruta') { const E = BT_EL[me.el || 'fisico']; if (E.area) btConfirma(st, {k: 'atk', hab: 'fruta', alvo: btVivos(st, 'B')[0]}); else btPedeAlvo(st, {k: 'atk', hab: 'fruta'}); return }
  if (k === 'def') { btConfirma(st, {k: 'def'}); return }
  if (k === 'rem') { btConfirma(st, {k: 'rem'}); return }
  if (k === 'abis') { const ok = btVivos(st, 'B').filter(F => F.fr && !F.abis); if (ok.length === 1) btConfirma(st, {k: 'abis', alvo: ok[0]}); else { st.sel = {acao: {k: 'abis'}, ok, alvo: ok[0]}; btUiCmd(st, 'alvo') } return }
  if (k === 'alvo') { btEscolheAlvo(st, st.F[+a]); return }
  if (k === 'fugir') { btConfirma(st, {k: 'fugir'}); return }
}
// teclado: setas andam, Enter confirma, Esc volta
document.addEventListener('keydown', ev => { const st = TB; if (!st || $('#modal').hidden) return; const c = $('#btCmd'); if (!c) return;
  const L = [...c.querySelectorAll('button:not([disabled])')]; if (!L.length) return; const i = L.indexOf(document.activeElement);
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') { L[(i + 1) % L.length].focus(); ev.preventDefault() }
  else if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') { L[(i - 1 + L.length) % L.length].focus(); ev.preventDefault() }
  else if (ev.key === 'Escape' && st.cmd) { btClique(st, 'volta'); ev.preventDefault(); ev.stopPropagation() }
  if (st.sel && document.activeElement && document.activeElement.dataset.c === 'alvo') st.sel.alvo = st.F[+document.activeElement.dataset.a] }, true);

/* ---------- fim da luta ---------- */
async function btFinal(st) {
  const R = st.fimR; btUiAtual(st);
  const lado = R.won ? 'A' : 'B';
  if (!R.fug) { for (const F of btVivos(st, lado)) if (F.tipo === 'rig') btAnima(F, 'vitoria'); }
  btMsg(st, R.fug === 'A' ? `${esc(st.me.n)} saiu inteiro, mas a luta fica sem dono.` : R.fug === 'B' ? `<b class="ok">${esc(st.me.n)} venceu!</b> O outro lado fugiu.` : R.won ? `<b class="ok">${esc(st.me.n)} venceu!</b>` : `<b class="no">${esc(btVivos(st, 'B')[0] ? btVivos(st, 'B')[0].n : st.F.find(F => F.lado === 'B').n)} venceu.</b>`);
  const c = $('#btCmd'); if (c) { c.innerHTML = `<button class="btC fim" data-c="fim">${ic(R.won ? 'star' : 'skull')}<span>Continuar</span></button>`; const b = c.querySelector('button'); if (b) b.focus({preventScroll: true}) }
}
// fechou no meio: o resto da luta corre sozinho, sem animação, com as mesmas contas
function btSimula(st) {
  for (const F of st.F) { F.anim = null; F.mv = null; F.x = F.hx; F.y = F.hy }
  let n = 0; while (!st.fimR && n++ < 120) {
    for (const F of st.F.filter(F => !F.down && !F.saiu).sort((a, b) => b.spd - a.spd)) { if (st.fimR) break;
      const a = F === st.me ? {k: 'atk', hab: F.arma === 'esp' ? 'corte' : F.arma === 'fog' ? 'tiro' : 'soco', alvo: btVivos(st, 'B')[0]} : btIA(st, F); if (!a || !a.alvo) { if (a && a.k === 'fugir') btAcaba(st, true, 'B'); continue }
      const hab = BT_HAB[a.hab] || BT_HAB.soco; const r = btCalc(st, F, a.alvo, hab.custo ? BT_HAB.soco : hab, null); if (!r.erro) { a.alvo.hp = Math.max(0, a.alvo.hp - r.d); if (a.alvo.hp <= 0) a.alvo.down = 1; btLog(st, F, a.alvo, r.d, btNomeHab(F, hab)) } if (F.carga) F.carga = null; btChecaFim(st) }
    st.rd++; if (st.rd >= 40) btAcaba(st, btVivos(st, 'B').reduce((s, F) => s + F.hp / F.hp0, 0) < st.me.hp / st.me.hp0, null)
  }
  if (!st.fimR) btAcaba(st, st.me.hp > 0, null)
}
function tbFim(force) {
  const st = TB; if (!st) return;
  if (!st.fimR) { if (!force) return; btSimula(st) }
  TB = null; st.morto = 1; cancelAnimationFrame(st.raf);
  for (const w of st.esp) w.no(BT_PARA); if (st.cmd) st.cmd.no(BT_PARA);
  const R = st.fimR; if (!force) closeModal();
  if (st.o.boss) P.hp = Math.max(1, Math.min(P.hp, R.a || 1));
  st.fim(R)
}
