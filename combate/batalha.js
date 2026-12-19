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
  // golpes novos
  chute:  {dur: 620, keys: [[.3, {bx: -3, cr: 2, kF: 6, pF: -2, aF: [.4, 1.2], aB: [-.4, 1.2]}], [.5, {bx: -5, kF: 30, pF: 22, hx: -2, aF: [-.4, .6], aB: [1, .6], cr: 0}], [.76, {bx: -4, kF: 26, pF: 20, aF: [-.3, .6], aB: [.9, .6]}]], ev: {hit: .5}},
  cabecada:{dur: 580, keys: [[.36, {bx: -4, hx: -3, hy: -2, cr: 3, aF: [-.3, .8], aB: [-.4, .8]}], [.52, {bx: 9, hx: 7, hy: 3, cr: 5, pF: 13, pB: -9, aF: [-.6, .6], aB: [-.6, .6]}], [.76, {bx: 6, hx: 4, hy: 2, cr: 4, pF: 13, pB: -9}]], ev: {hit: .52}},
  combo:  {dur: 960, keys: [[.12, {aF: [-.3, 2.1], bx: -1}], [.22, {aF: [1.57, 0], bx: 4, pF: 10}], [.32, {aF: [.2, 1.8], aB: [-.3, 2.1], bx: 2}], [.4, {aF: [.2, 1.8], aB: [1.5, 0], bx: 5, pF: 11}], [.52, {aB: [.3, 1.8], aF: [-.3, 2.1], bx: 1, cr: 3}], [.64, {aF: [1.65, 0], bx: 7, pF: 14, pB: -8, cr: 2, hx: 1}], [.84, {aF: [1.5, .1], bx: 6, pF: 14, pB: -8}]], ev: {t1: .22, t2: .4, t3: .64, hit: .22}},
  salto:  {dur: 1180, keys: [[.16, {cr: 8, aF: [-.6, .6], aB: [-.6, .6], pF: 3, pB: -3}], [.44, {jy: 62, cr: 0, aF: [3, .1], aB: [3, .1], pF: 2, pB: -2, w: 3.2}], [.6, {jy: 56, aF: [3.1, 0], aB: [3.1, 0], w: 3.2}], [.72, {jy: 0, cr: 10, aF: [1.2, .2], aB: [-1, .3], bx: 3, w: 1.2, hy: 3, pF: 10, pB: -10}], [.9, {cr: 8, pF: 10, pB: -10}]], ev: {sobe: .16, hit: .72}},
  iai:    {dur: 1100, keys: [[.15, {cr: 7, aF: [-.5, 1.8], w: 4.5, bx: -2, pF: 12, pB: -10}], [.8, {cr: 7, aF: [-.5, 1.8], w: 4.5, bx: -2, pF: 12, pB: -10, hy: 1}], [.9, {cr: 5, aF: [.2, 1.6], w: 4.2, pF: 10, pB: -9}]], ev: {hit: .82}},
  estocada:{dur: 540, keys: [[.35, {bx: -5, cr: 3, aF: [.9, 1.6], w: 1.57, pB: -9}], [.5, {bx: 11, aF: [1.57, 0], w: 1.57, pF: 17, pB: -11, cr: 4, hx: 2}], [.76, {bx: 9, aF: [1.57, 0], w: 1.57, pF: 17, pB: -11, cr: 4}]], ev: {hit: .5}},
  mirar:  {dur: 1050, keys: [[.2, {aF: [1.6, 0], aB: [1.45, .25], w: 1.6, cr: 3, hx: 1, pF: 9}], [.7, {aF: [1.6, 0], aB: [1.45, .25], w: 1.6, cr: 3, hx: 1, pF: 9}], [.78, {aF: [1.95, 0], aB: [1.6, .25], w: 1.95, bx: -3, cr: 3, pF: 9}], [.92, {aF: [1.6, 0], w: 1.6, pF: 9}]], ev: {hit: .76}},
  apontarC:{dur: 1150, keys: [[.15, {aF: [2.7, 0], w: 2.7, cr: 2}], [.25, {aF: [2.95, 0], w: 2.95, bx: -1}], [.38, {aF: [2.7, 0], w: 2.7}], [.5, {aF: [2.95, 0], w: 2.95, bx: -2}], [.63, {aF: [2.7, 0], w: 2.7}], [.75, {aF: [2.95, 0], w: 2.95, bx: -2}], [.9, {aF: [2.7, 0], w: 2.7}]], ev: {t1: .25, t2: .5, t3: .75, solta: .8}},
  grito:  {dur: 1000, keys: [[.25, {cr: 4, aF: [.3, 1.8], aB: [-.3, 1.8], hy: 2}], [.45, {jy: 3, aF: [2.2, .4], aB: [2.2, .4], hy: -3, hx: -1, by: -1}], [.85, {jy: 2, aF: [2.3, .3], aB: [2.3, .3], hy: -3}]], ev: {solta: .45}},
  foco:   {dur: 900, keys: [[.3, {cr: 3, aF: [1.1, 1.6], aB: [.9, 1.7], hy: 1}], [.85, {cr: 3, aF: [1.1, 1.6], aB: [.9, 1.7], hy: 1}]], ev: {solta: .35}},
  rei:    {dur: 1250, keys: [[.2, {cr: 2, hy: 2}], [.4, {by: -2, hy: -2, aF: [.1, .2], aB: [-.1, .2], bx: 2}], [.9, {by: -2, hy: -2, bx: 2, aF: [.1, .2], aB: [-.1, .2]}]], ev: {solta: .42}},
  carregar:{dur: 1350, keys: [[.2, {cr: 6, aF: [1.2, 1.4], aB: [1, 1.5], bx: -2}], [.65, {cr: 7, aF: [1, 1.5], aB: [.9, 1.6], bx: -2}], [.78, {jy: 6, cr: 0, aF: [2.6, .2], aB: [2.6, .2], by: -2}], [.95, {jy: 4, aF: [2.5, .2], aB: [2.5, .2]}]], ev: {solta: .78}},
  empurrar:{dur: 820, keys: [[.35, {bx: -4, cr: 4, aF: [.6, 1.9], aB: [.5, 1.9]}], [.52, {bx: 6, aF: [1.57, 0], aB: [1.5, .1], pF: 14, pB: -9, cr: 3}], [.85, {bx: 5, aF: [1.57, 0], aB: [1.5, .1], pF: 14, pB: -9, cr: 3}]], ev: {solta: .52, hit: .52}},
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
  for (const f of ['bx', 'by', 'cr', 'jy', 'hx', 'hy', 'pF', 'pB', 'w', 'jF', 'kF']) out[f] = val(k0, f) + (val(k1, f) - val(k0, f)) * u;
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
const btFundo = (F, y) => { F.esc = F.esc0 * clamp(.8 + (y - 160) / 78 * .38, .78, 1.2); F.alt = 90 * F.esc; F.larg = 30 * F.esc; if (F.zf) btZoDim(F); else if (F.mch === 4 || (F.st && F.st.encolhido)) btMchDim(F) };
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
const BT_MON_CONTORNOS = new WeakMap();
function btMonContorno(c){
  let frame=BT_MON_CONTORNOS.get(c);
  if(!frame){frame=btOutline(c, '#0b0a10');BT_MON_CONTORNOS.set(c,frame)}
  return frame
}
async function btPrepara(st) {
  const jobs = [];
  for (const F of st.F) {
    if (F.tipo === 'mon') { let fr = []; try { fr = monFrames(F.monId) } catch (e) { } F.frames = fr.map(btMonContorno); if (!F.frames.length) { F.tipo = 'rig'; F.lk = F.lk || randLookSeed(F.n) } else { F.mw = F.frames[0].width; F.mh = F.frames[0].height; F.alt = F.mh * .8; F.larg = F.mw * .7 } }
    if (F.tipo === 'rig') { if(F.cabK||F.chefe) F.cab=Arsenal.head(F.cabK||(F.coroa?'geada':'doce')); else { let c = null; try { if (F.lk) c = btCabLado(F.lk) } catch (e) { } if (c) F.cab = c; else jobs.push(btCabeca(F.lk).then(c => { F.cab = c })) } }
  }
  await Promise.all(jobs)
}
// rosto pra quem não tem (bandido de história, escolta): sempre o mesmo pro mesmo nome
function randLookSeed(n) { const r = mkS('lk:' + n); const g = r() < .35 ? 'f' : 'm'; const pk = L => L[Math.floor(r() * L.length)];
  return {g, skin: Math.floor(r() * 6), hair: Math.floor(r() * 5), hs: g === 'f' ? pk([1, 1, 2, 6, 5, 0]) : pk([0, 0, 3, 4, 5, 2]), ou: Math.floor(r() * 4), hat: pk(HATS), hatC: pk(CLR), top: pk(CLR), mark: pk(['nada', 'cicatriz', 'tapaolho', 'brinco', 'barba']), bg: '#16365c'} }

/* ---------- PvP: a mesma sorte nos dois aparelhos ---------- */
// sorteio com semente (as duas telas tiram os mesmos números na mesma ordem)
function btRng(seed) { const s = {a: seed >>> 0}; const f = () => { s.a = s.a + 0x6D2B79F5 | 0; let t = Math.imul(s.a ^ s.a >>> 15, 1 | s.a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }; f.s = s; return f }
const BT_SNAP = ['i', 'lado', 'n', 'nk', 'lv', 'lk', 'uni', 'arma', 'el', 'frId', 'fr', 'capitao', 'hp0', 'hp', 'atk', 'spd', 'dodge', 'fug', 'lead', 'boss', 'golpes', 'gear', 'msb', 'fo', 'pj', 'tipo', 'rv', 'zoId', 'rei', 'bag', 'abisE','mana','intervalo','curas'];
function btSnap(st) { return st.F.map(F => { const o = {}; for (const k of BT_SNAP) if (F[k] !== undefined) o[k] = F[k]; return o }) }
// ação <-> mensagem (golpe pelo número na lista do lutador, alvo pelo número na luta)
function btAcSer(st, F, a) { if (!a) return null; return {k: a.k, g: a.g && a.g === F.rei ? -2 : a.g ? F.golpes.indexOf(a.g) : -1, alvo: a.alvo ? st.F.indexOf(a.alvo) : -1, v: a.v} }
function btAcDes(st, F, o) {
  if (!F || F.down || F.saiu || !o) return null;
  const def = {k:'def'}, a = {k:o.k}, T = Number.isInteger(o.alvo) && st.F[o.alvo];
  const enemy = T && T.lado !== F.lado && !T.down && !T.saiu;
  switch (a.k) {
    case 'def': case 'fugir': return a;
    case 'rem': return F.bag?.remedio > 0 && !(F.curas>=2) && F.hp < F.hp0 ? a : def;
    case 'abis': return F.bag?.pedra > 0 && enemy && T.fr && !T.abis ? {...a, alvo:T} : def;
    case 'mc': return btMchPode(F).includes(o.v) ? {...a,v:o.v} : def;
    case 'zf': return !F.abis && btZoZ(F) && [0,1,2].includes(o.v) && (F.zf||0)!==o.v ? {...a,v:o.v} : def;
    case 'atk':
      a.g = o.g === -2 ? F.rei : o.g === -1 ? btBasico(F) : Number.isInteger(o.g) && F.golpes[o.g];
      if (!a.g || btPodeGolpe(F,a.g)) return def;
      if (a.g.f !== 'buff') { if (!enemy) return def; a.alvo=T }
      return a;
    default: return def
  }
}
function btBolsa(it={}) {
  return {remedio:Math.max(0,it.remedio|0),pedra:Math.max(0,it.pedra|0)}
}

// o estado de todo mundo no começo da rodada (quem manda é quem chamou pra briga)
function btEstado(st) { return st.F.map(F => [F.hp, F.fo, Object.assign({}, F.st), F.def || 0, F.down || 0, F.abis || 0, F.carga ? st.F.indexOf(F.carga) : -1, F.saiu || 0, F.zf || 0, F.mch || 0, F.mchT || 0, F.bag ? {...F.bag} : null,F.mana??4,F.intervalo||0,F.curas||0]) }
function btAplicaEstado(st, S) { (S || []).forEach((s, i) => { const F = st.F[i]; if (!F || !s) return; F.mana=clamp(s[12]??4,0,4); F.intervalo=+!!s[13]; F.curas=s[14]||0; if (s[11]) F.bag=btBolsa(s[11]); F.hp = s[0]; F.fo = s[1]; F.st = s[2] || {}; F.def = s[3]; if (s[4] && !F.down) { F.down = 1; F.downT = st.now } else if (!s[4]) F.down = 0; F.abis = s[5]; F.carga = s[6] >= 0 ? st.F[s[6]] : null; F.saiu = s[7]; if (s[8] != null && (F.zf || 0) !== s[8]) btZoSet(F, s[8]); if (s[9] != null) { F.mch = s[9]; F.mchT = s[10] || 0; btMchDim(F) } }) }
// o lado de lá (de quem está jogando nesta tela)
const btOp = st => st.me && st.me.lado === 'B' ? 'A' : 'B';
// os golpes que eu levaria pra uma luta (mandados pro outro jogador montar a luta)
function btMeuLutador() { const F = {eu: 1, tipo: 'rig', arma: btArma(P), fo: 2, gear: btGear(P), st: {}}; btMontaGolpes(F); let msb = 0; try { msb = msB(P) } catch (e) { } return {rv:F.rv, bag:btBolsa(P.it), golpes: F.golpes, gear: F.gear, msb, zo: F.zoId || null} }

/* ---------- início ---------- */
// o: {n, lv, lk, uni, fr, mon, img, boss, k, mar, lados:{A,B}}  fim(R): devolve o resultado
function tbStart(o, fim) {
  if (TB) tbFim(true);
  const t = gnow(), isl = P.st === 'terra' ? I[P.isl] : null;
  const thK = isl ? (isl.prisao ? 'prisao' : isl.th) : '', TI = BT_ILHA[thK];
  const cenaK = o.mar || !isl ? 'navio' : (TI && TI.base) || BT_TEMA[isl.th] || (isl.prisao ? 'caverna' : 'praia');
  let festa = false; if (isl && !o.mar) { try { festa = situ(isl, t).k === 'festa' } catch (e) { } try { const e = seaEvent(t); if (e && e.k === 'festa' && e.isl === isl.id) festa = true } catch (e) { } }
  const hora = Math.floor(((t % 1440) + 1440) % 1440 / 60), noite = hora >= 19 || hora < 5;
  const cz = o.pv && o.pv.cena || {k: cenaK, s: (isl ? isl.id * 131 : 7) + (P.mar || 1), noite, th: o.mar ? '' : thK, festa};
  const st = {o, fim, now: 0, esp: [], F: [], X: btFxNovo(), L: [], tn: 0, rd: 0, fo: 2, morto: 0, fimR: null, msg: {txt: '', n: 0}, sel: null, cmd: null, ator: null, cena: btCena(cz.k, cz.s, cz.noite, cz.th, cz.festa), vin: btVinheta(cz.k === 'caverna'), cz,
    pv: o.pv || null, R: o.pv ? btRng(o.pv.seed) : Math.random, flip: 0};
  TB = st;
  try { btGolpesNovos(P) } catch (e) { }
  const myP = power(P, {crew: 1, mar: o.mar ? 1 : 0}) * spM(P);
  const meLk = P.look, meEl = P.fruta ? btElem(P.fruta.id) : null;
  if (o.pv && o.pv.F) {
    // PvP, do lado de quem foi chamado: os lutadores vêm prontos de quem chamou; eu fico do meu lado da tela
    for (const s of o.pv.F) st.F.push(btLutador(Object.assign({}, s, {eu: s.pj && s.lado === o.pv.lado ? 1 : 0}), s.lado, s.i));
    st.me = st.F.find(F => F.eu) || st.F[0]; st.flip = st.me.lado === 'B' ? 1 : 0;
  } else if (o.lados) {
    // briga de verdade: os dois lados que o jogo montou (você, tripulação, aliados x ele, bando, escolta)
    const A = o.lados.A, B = o.lados.B, me = A[0];
    const vFull = x => x.v / (.6 + .4 * clamp(x.c == null ? 1 : x.c, .15, 1)), K = 100 / Math.max(1e-6, vFull(me));
    const mk = (x, lado, i) => btLutador({n: x.n, nk: x.n, lv: x.lv || 1, lk: x.lk || randLookSeed(x.n), uni: x.uni, arma: x.arma || 'mao', el: x.el || null, frId: x.frId || null, fr: !!x.el, capitao: x.capitao, eu: !!x.me,
      hp0: Math.round(vFull(x) * K), hp: Math.max(1, Math.round(x.v * K)), atk: x.pw * .3 * K, spd: (x.lv || 1) + (x.me ? hl(P, 'luta') * .5 : 0), dodge: x.me ? clamp(.06 + pasV(P, 'dodge') + LGv(P, 'dodge', 0) * .4, 0, .4) : .05 + Math.min(.12, (x.vo || 0) * .012),
      fug: x.fug || 0, lead: i === 0, boss: 0, pid: x.pid || null, rv: x.me ? 0 : (x.rei || 0)}, lado, i);
    A.slice(0, 4).forEach((x, i) => st.F.push(mk(x, 'A', i)));
    B.slice(0, 4).forEach((x, i) => st.F.push(mk(x, 'B', i)));
    st.me = st.F[0]; st.me.fo = 2; st.me.el = meEl; st.me.fr = !!P.fruta; st.me.gear = btGear(P); try { st.me.msb = msB(P) } catch (e) { }
    // PvP, do lado de quem chamou: o outro joga com os golpes que ele mesmo mandou
    if (o.pv && o.pv.rem) { const R = st.F.find(F => F.lado === 'B'); st.me.pj = 1; if (R) Object.assign(R, {pj: 1, rv:clamp(o.pv.rem.rv|0,0,10), rei:btGolpeReiNv(o.pv.rem.rv|0), bag:btBolsa(o.pv.rem.bag), golpes: o.pv.rem.golpes, gear: o.pv.rem.gear, msb: o.pv.rem.msb || 0, zoId: o.pv.rem.zo || null}) }
    // jogador que não está olhando: o pirata dele luta com os golpes dele
    for (const F of st.F) if (!F.eu && F.pid && !F.golpes) { try { const d = byUid(F.pid); if (d && d.gB) { const L = btGolpesLuta(d, F.arma).filter(g => g && !btPodeGolpe(Object.assign({}, F, {fo: 9, gear: btGear(d)}), g)); if (L.length) { F.golpes = L; F.gear = btGear(d) } } } catch (e) { } }
  } else {
    // chefão, fera, crise, história: você contra um (a conta antiga de força, comprimida)
    const fP = (8 + o.lv * 6) * (o.k || 1.35) * difF(o.lv), e = Math.pow(clamp(myP / Math.max(1, fP), .08, 12), .6);
    st.me = btLutador({n: nm(P), lv: P.lvl, lk: meLk, uni: LAW(P.fac) ? 'mar' : '', arma: btArma(P), el: meEl, fr: !!P.fruta, eu: 1, hp0: 100, hp: Math.max(15, Math.round(P.hp)), atk: 11 * e, spd: P.lvl + 3, dodge: clamp(.08 + pasV(P, 'dodge') + LGv(P, 'dodge', 0) * .4, 0, .45), lead: 1}, 'A', 0);
    st.me.fo = 2; st.me.gear = btGear(P); try { st.me.msb = msB(P) } catch (e) { } st.F.push(st.me);
    const C = o.img && BT_CHEFE[o.img], base = {n: o.n, lv: o.lv, hp0: 100, hp: 100, atk: 11 / e, spd: o.lv, dodge: .05, lead: 1, boss: 1, rv: clamp(Math.floor(((o.lv || 1) - 10) / 8), 1, 10), gk: o.gk, fr: !!o.fr, frId: o.fr || null, el: o.fr ? btElem(o.fr) : null};
    let foe;
    if (o.mon || (C && C.mon)) foe = Object.assign(base, {tipo: 'mon', monId: o.mon ? monId({n: o.mon}) : C.mon, el: 'agua'});
    else if (C && C.cosmo) foe = Object.assign(base, {tipo: 'cosmo', el: 'trevas'});
    else if (C) foe = Object.assign(base, {esc: C.esc || 1, lk: C.lk || randLookSeed(o.n), cabK: C.cab, pele: C.pele, roupa: C.roupa, capaC: C.capa, brilho: C.brilho, lamina: C.lamina, arma: C.arma || 'mao', bruto: C.bruto, coroa: C.coroa, el: C.el || base.el, chefe: 1});
    else foe = Object.assign(base, {lk: o.lk || randLookSeed(o.n), uni: o.uni, arma: o.lk ? 'esp' : 'mao', capitao: !!o.lk});
    st.F.push(btLutador(foe, 'B', 0));
  }
  st.A0 = st.F[0]; for (const F of st.F) { F.vl = st.flip ? (F.lado === 'A' ? 'B' : 'A') : F.lado; F.dir = F.vl === 'A' ? 1 : -1 }
  st.e = Math.pow(clamp(st.F.filter(f => f.lado === 'A').reduce((s, f) => s + f.atk, 0) / Math.max(.01, st.F.filter(f => f.lado === 'B').reduce((s, f) => s + f.atk, 0)), .08, 12), .6);
  // golpes e fôlego de cada um
  if (!st.me.bag) st.me.bag=btBolsa(P.it);
  for (const F of st.F) { if (F.fo == null) F.fo = 2; if (!F.golpes) btMontaGolpes(F); if (!F.eu && !F.pj && F.rv > 0 && !F.rei) F.rei = btGolpeReiNv(F.rv) }
  for (const F of st.F) {
    for(const el of [F.el,...(F.golpes||[]).map(g=>g.el)]){
      if(typeof el==='string'&&el.startsWith('fr_')&&!BT_EL[el])btElem(el.slice(3))
    }
    btZoIni(F); F.mana??=4; F.intervalo??=0; F.curas??=0;
    F.golpes=F.golpes.filter((g,i,L)=>L.findIndex(h=>Mare.key(g)===Mare.key(h)&&g.zf===h.zf&&g.mch===h.mch)===i)
  }
  // lugares na arena
  const nA = st.F.filter(f => f.vl === 'A'), nB = st.F.filter(f => f.vl === 'B');
  nA.forEach((F, k) => { const [x, y] = BT_POS.A[k]; F.hx = x; F.hy = y });
  nB.forEach((F, k) => { let [x, y] = BT_POS.B[k]; if (F.tipo === 'mon') { x = 292; y = st.cena.k === 'navio' ? st.cena.fgY - 8 : 206 } if (F.tipo === 'cosmo') { x = 290; y = 196 } if (F.esc > 1) { x = 300; y = 224 } F.hx = x; F.hy = y });
  // profundidade: quem está mais perto da tela fica maior (você na frente, inimigos ao fundo)
  for (const F of st.F) if (F.tipo === 'rig') { F.esc0 = F.esc; btFundo(F, F.hy) }
  for (const F of st.F) { F.x = F.hx + (F.vl === 'A' ? -170 : 170); F.y = F.hy; if (F.tipo === 'mon' && st.cena.k === 'navio') { F.x = F.hx; F.y = F.hy + 90 } }
  btUiMonta(st);
  btPrepara(st).catch(e=>console.warn(e)).then(() => { if (TB !== st) return; btLoopArranca(st); btCiclo(st).catch(e => { if (e !== BT_PARA && TB===st) {console.error(e);tbFim(true)} }) });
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
  // chão de cada um (a "plataforma" dos jogos de monstrinho): o pé sempre tem onde pisar
  for (const F of st.F) if (!F.saiu && F.tipo !== 'mon') btPad(g, F.hx, F.hy, F.tipo === 'cosmo' ? 60 : F.larg * .95 + 6, S.pad);
  if (X.escuro && X.escuro.a > 0) { g.fillStyle = `rgba(6,3,14,${X.escuro.a})`; g.fillRect(0, 0, BT_W, BT_H) }
  const ord = st.ordem || (st.ordem = []);
  ord.length=st.F.length;for(let i=0;i<ord.length;i++)ord[i]=st.F[i];
  ord.sort((a,b)=>a.y-b.y);
  if(S.fg) for (const F of ord) if(F.tipo!=='rig') btDesenhaF(st, g, F, now);
  if (S.fg) g.drawImage(S.fg, 0, 0);
  for (const F of ord) if(!S.fg||F.tipo==='rig') btDesenhaF(st, g, F, now);
  btFxDesenha(g, X, now, dt); Arsenal.effects(g,st); btFxPart(g, X, 0);
  // cursor de alvo
  if (st.sel && st.sel.alvo) { const T = st.sel.alvo, y = T.y - T.alt - 10 - Math.abs(Math.sin(now / 160)) * 4; g.fillStyle = '#0b0a10'; for (let i = 0; i < 6; i++) g.fillRect(Math.round(T.x - 6 + i), Math.round(y + i), 13 - i * 2, 1);
    g.fillStyle = '#ffd23a'; for (let i = 0; i < 5; i++) g.fillRect(Math.round(T.x - 5 + i), Math.round(y + i), 11 - i * 2, 1) }
  if (S.noite) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(70,90,150,.55)'; g.fillRect(0, 0, BT_W, BT_H); g.globalCompositeOperation = 'source-over' }
  g.drawImage(st.vin, 0, 0);
  if (S.escuro) { g.globalAlpha = .55; g.drawImage(btGrao(Math.floor(now / 90)), 0, 0); g.globalAlpha = 1 }
  if (st.me && !st.me.down && !st.fimR && st.me.hp / st.me.hp0 < .3) { g.globalAlpha = .45 + .25 * Math.sin(now / 260); g.drawImage(btVermelho(), 0, 0); g.globalAlpha = 1 }
  btAbertura(g, now);
  if (X.flash) { const f = X.flash; g.globalAlpha = f.a * (1 - f.t / f.ms); g.fillStyle = f.cor; g.fillRect(0, 0, BT_W, BT_H); g.globalAlpha = 1 }
  if (st.fimR && !st.fimR.fug) { const ok = st.flip ? !st.fimR.won : st.fimR.won; btTexto(g, ok ? 'VITORIA' : 'DERROTA', BT_W / 2, 30 + Math.sin(now / 300) * 2, 4, ok ? '#ffd23a' : '#e5391b', '#1a0c04') }
  g.restore()
}
function btDesenhaF(st, g, F, now) {
  const fora = F.saiu || F.oculto; if (fora) return;
  let x = Math.round(F.x), y = Math.round(F.y);
  if (F.lift) { const k = (now - F.lift.t0) / F.lift.ms; if (k >= 1) F.lift = null; else y -= Math.round(Math.sin(k * Math.PI) * 30) }
  if (F.aura && !F.down) { const m = btMao(F); for (let i = 0; i < 2; i++) btElPart(st.X, F.aura, m.x + btRand(-3, 3), m.y + btRand(-3, 3), .5) }
  let P = btPose(F, now); const cong = F.st.congelado;
  // sombra no chão (some quando pula)
  g.globalAlpha = .35; btDisc(g, x, y, F.larg * .55 * (1 - Math.min(.5, (P.jy || 0) / 40)), '#000000', Math.max(2, F.larg * .12)); g.globalAlpha = 1;
  if (st.ator === F && !st.fimR) { g.globalAlpha = .6 + .3 * Math.sin(now / 120); for (let a = 0; a < 6.3; a += .08) btRect(g, x + Math.cos(a) * F.larg * .62, y + Math.sin(a) * F.larg * .14, 2, 1, '#ffd23a'); g.globalAlpha = 1 }
  let spr, sx, sy, w, h;
  // pulo alto: o corpo sai do quadro do boneco, então o resto da altura vai pra posição na tela
  if (F.tipo === 'rig' && P.jy > 12) { y -= Math.round((P.jy - 12) * F.esc); P = Object.assign({}, P, {jy: 12}) }
  if (F.tipo === 'rig' && F.zf && !F.down && !F.abis) { const S = btZoEsc(F); spr = zoSprF(F.zoId, F.zf, F.anim && F.anim.k !== 'defesa' ? 1 : 0); w = spr.width * S; h = spr.height * S; sx = -(F.zf === 1 ? 33 : 31) * S + (P.bx || 0) * F.esc; sy = -(spr.height - 3) * S + (P.by || 0) - (P.jy || 0) * F.esc }
  else if (F.tipo === 'rig') { spr = btRigSprite(F, P); w = BT_RW * F.esc; h = BT_RW * F.esc; sx = -BT_CX * F.esc; sy = -BT_FY * F.esc;
    const kx = F.down ? 1 : F.mch === 4 ? 1.25 : F.st.encolhido ? .62 : 1, ky = F.down ? 1 : F.mch === 4 ? 1.15 : F.st.encolhido ? .62 : 1; w *= kx; sx *= kx; h *= ky; sy *= ky; if (F.mch === 4 && !F.down) y -= Math.round(Math.abs(Math.sin(now / 170)) * 5) }
  else if (F.tipo === 'mon') { spr = F.frames[Math.floor(Math.max(0, now) / 170) % F.frames.length]; w = spr.width; h = spr.height; sx = -w / 2 + (P.bx || 0); sy = -h + 6 - (P.jy || 0) }
  if (F.down) g.globalAlpha = .85;
  g.save(); g.translate(x, y);
  if (F.down && F.tipo === 'rig') { const q = Math.min(1, (now - F.downT) / 500); g.rotate(-F.dir * q * Math.PI / 2); g.translate(0, -q * 4) }
  if (F.down && F.tipo !== 'rig') { const q = Math.min(1, (now - F.downT) / 900); g.translate(0, q * 50); g.globalAlpha = 1 - q * .7 }
  if (F.dir < 0) g.scale(-1, 1);
  if (F.tipo === 'cosmo') { btCosmo(g, (P.bx || 0), -(P.jy || 0), now, F.down); if (F.flash > now) { g.globalAlpha = .6; btDisc(g, 0, -70, 38, '#ffffff', 34); g.globalAlpha = 1 } }
  else { const flip = F.tipo === 'mon' && F.monVira ? -1 : 1; if (flip < 0) g.scale(-1, 1);
    if (st.cena.rim && !F.down) { const lx = F.dir < 0 ? 1 : -1; g.globalAlpha = .55; g.drawImage(btSilCor(spr, st.cena.rim), sx + lx, sy - 1, w, h); g.globalAlpha = 1 }
    g.drawImage(spr, sx, sy, w, h);
    if (F.mch && !F.down && F.tipo === 'rig') { const tc = F.mch === 2 ? '#ff5a7a' : F.mch === 4 ? '#5a1010' : null; if (tc) { g.globalAlpha = (F.mch === 2 ? .42 : .5) + .1 * Math.sin(now / 150); g.drawImage(btSilCor(spr, tc), sx, sy, w, h); g.globalAlpha = 1 } }
    if (F.flash > now) { g.globalAlpha = .85; g.drawImage(btSilC(spr), sx, sy, w, h); g.globalAlpha = 1 }
    if (cong) { g.globalAlpha = .35; g.drawImage(btSilCor(spr, '#9ad8ff'), sx, sy, w, h); g.globalAlpha = 1 }
    if (st.sel && st.sel.alvo === F && Math.floor(now / 200) % 2) { g.globalAlpha = .25; g.drawImage(btSilC(spr), sx, sy, w, h); g.globalAlpha = 1 } }
  g.restore(); g.globalAlpha = 1;
  if (F.mch && !F.down) btMchFx(st, F, now, g);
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
  const el = btVivos(st, btOp(st)), lead = el[0];
  btMsg(st, el.length > 1 ? `<b>${esc(lead.n)}</b> e mais ${el.length - 1} entram na briga!` : lead.tipo === 'mon' ? `<b>${esc(lead.n)}</b> sai da água!` : `<b>${esc(lead.n)}</b> encara ${esc(st.me.n)}.`);
  await Promise.all(st.F.map(F => { if (F.tipo === 'rig') btAnima(F, 'anda', {dur: 440}); return btMove(F, F.hx, F.hy, F.tipo === 'mon' ? 900 : 760).then(() => { if (F.anim && F.anim.k === 'anda') btCorta(F, 1) }) }));
  if (lead.tipo === 'mon' && st.cena.k === 'navio') { btTreme(st.X, 4, 400); fxRespingo(st.X, lead.x, lead.y - 20, BT_EL.agua.c) }
  await btEspera(500);
  while (!st.fimR) {
    st.rd++; for(const F of st.F){F.def=0;if(F.abis>0)F.abis--} if (st.rd > 1) for (const F of st.F) if (!F.down) F.fo = Math.min(4, (F.fo || 0) + 1); // o fôlego volta um pouco a cada rodada
    let esc0 = null;
    if (st.me.down || st.me.saiu) { const v = btVivos(st, st.me.lado); if(!v.length){btChecaFim(st);break} btMsg(st, `${esc(st.me.n)} está no chão. ${v.length > 1 ? 'Os companheiros seguem' : esc(v[0].n) + ' segue'} na briga.`); btUiCmd(st, null); await btEspera(900) }
    else { btMsg(st, `O que ${esc(st.me.n)} faz?`); esc0 = await btEscolha(st) }
    if (st.fimR) break;
    let acoes = new Map([[st.me, esc0]]);
    if (st.pv && st.pv.troca) { acoes = await st.pv.troca(st, esc0); if (st.morto||TB!==st)return; if (st.fimR) break }
    // ordem: quem foge, defende ou usa item vai antes; o resto pela velocidade
    const fila = st.F.filter(F => !F.down && !F.saiu).map(F => ({F, a: acoes.get(F) || null, sp: F.spd + st.R() * 8}));
    for (const q of fila) q.pri = q.a && ['fugir', 'def', 'rem', 'abis'].includes(q.a.k) ? 1 : 0;
    fila.sort((a, b) => b.pri - a.pri || b.sp - a.sp);
    for (const q of fila) {
      if (st.fimR) break; const F = q.F; if (F.down || F.saiu) continue;
      st.ator = F;
      if (await btPerdeVez(st, F)) { await btTickEstado(st,F); btChecaFim(st); st.ator = null; continue }
      const a = q.a || (F.pj&&st.pv?{k:'def'}:btIA(st, F)); if (!a) continue;
      await btExec(st, F, a);
      await btTickEstado(st, F);
      st.ator = null; btChecaFim(st); if (!st.fimR) await btEspera(240)
    }
    st.tn++; if (!st.fimR && st.rd >= 40) btAcaba(st, btVidaLado(st, 'B') < btVidaLado(st, 'A'), null);
  }
  if (st.pv && st.pv.acabou) try { st.pv.acabou(st) } catch (e) { }
  await btFinal(st)
}
// estados que tiram a vez (choque, gelo, tontura)
async function btPerdeVez(st, F) {
  for (const k of ['congelado', 'choque', 'atordoado']) if (F.st[k] && st.R() < BT_ST[k].perde) { btMsg(st, `${esc(F.n)} ${BT_ST[k].txt}.`); btAnima(F, 'dano'); await btEspera(700); return true }
  return false
}
// fim da vez de cada um: queimadura e sangue doem, e os estados vão passando
async function btTickEstado(st, F) {
  if (F.down) return;
  if (F.mch && --F.mchT <= 0) { await btMchFim(st, F); if (F.down) return }
  for (const k of Object.keys(F.st)) {
    const S = BT_ST[k]; if(!S){delete F.st[k];continue} if (S.dano) { const d = Math.max(1, Math.round(F.hp0 * S.dano)); btFere(st, F, d, S.cor); btMsg(st, `${esc(F.n)} ${S.txt} (-${d}).`); await btEspera(520); if (F.down) return }
    if (k !== 'fraco') { F.st[k]--; if (F.st[k] <= 0) { delete F.st[k]; if (k === 'encolhido') btMchDim(F) } }
  }
}
function btFere(st, F, d, cor, crit) {
  F.hp = Math.max(0, F.hp - d); F.flash = st.now + 110; fxNum(st.X, F.x, F.y - F.alt - 6, '-' + d, cor || (crit ? '#ffd23a' : '#ffffff'), crit);
  if (F.hp <= 0 && !F.down) { F.down = 1; F.downT = st.now; btCorta(F); F.fica = null; F.def = 0; F.carga = null; btTreme(st.X, 3, 200); btPart(st.X, {x: F.x, y: F.y, c: '#8a7a6a', life: 500, s: 3, vy: -.02}) }
}
// a briga só acaba quando um lado inteiro está no chão: o capitão caído não encerra se alguém dele ainda está de pé
function btChecaFim(st) { if (st.fimR) return; if (!btVivos(st, 'A').length) btAcaba(st, false, null); else if (!btVivos(st, 'B').length) btAcaba(st, true, null) }
// rodada 40: ganha quem tem mais vida de pé
const btVidaLado = (st, l) => btVivos(st, l).reduce((s, F) => s + F.hp / F.hp0, 0);
function btAcaba(st, won, fug) { if (st.fimR) return; const B = st.F.filter(F => F.lado === 'B'), lead = B[0];
  const me = st.A0; st.fimR = {won, fug, a: Math.max(0, Math.round(me.hp)), a0: me.hp0, b: Math.round(clamp(lead.hp / lead.hp0, 0, 1) * 100), L: st.L, vida: clamp(me.hp / Math.max(1, me.hpI), 0, 1),
    hp: Object.fromEntries(st.F.filter(F => F.nk).map(F => [F.nk, clamp(F.hp / Math.max(1, F.hpI), 0, 1)])), dn: Object.fromEntries(st.F.filter(F => F.nk && F.down).map(F => [F.nk, 1]))} }

/* ---------- conta de um golpe (sem animação: é a lógica) ---------- */
// g: o golpe (BT_GOLPE ou da fruta) · o.certo: já acertou (2º e 3º soco da sequência)
function btCalc(st, A, T, g, o) {
  o = o || {}; const el = g.el || null;
  if (!o.certo) {
    const hit = (g.ac || .9) * (A.st.cego ? BT_ST.cego.mira : 1);
    if (hit < 1 && st.R() > hit) return {erro: 'errou'};
    const dg = g.f === 'rei' ? 0 : g.pesado ? (T.def ? .75 : .1) : (T.dodge + (T.zf === 1 ? .08 : T.zf === 2 ? -.03 : 0) + btMchEsq(T) + (T.def ? .3 : 0) + (T.st.foco ? .45 : 0)) * (g.ferro ? .5 : 1);
    if (st.R() < dg && T.tipo !== 'cosmo') return {erro: 'esquivou'};
  }
  const cr = st.R() < .07 + (g.cr || 0);
  const ms = g.fruta ? (A.msb || 0) : 0;
  const mult = (g.pw || 1) * (o.mult || 1) * (cr ? 1.32 : 1) * (T.def && !g.fura ? .5 : 1) * (1 - .18 * Math.min(2, A.st.fraco || 0)) * (A.st.forte ? 1.35 : 1) * (T.st.guarda && !g.fura ? .6 : 1)
    * (A.abis && g.fruta ? .4 : 1) * (A.abisE ? .7 : 1) * (btK(el) === 'raio' && T.st.molhado ? 1.5 : 1) * (1 + ms) * btZoAtk(A) * (T.zf === 2 ? .85 : 1) * btMchAtk(A) * (T.mch === 4 ? .8 : 1);
  const d = Mare.damage(A,T,g,mult,st.R());
  const novo = []; let s = g.st || (g.fruta && el && BT_EL[el].st);
  if (s && !o.semSt) { let ch = s[1]; if (g.f === 'rei') ch *= clamp((A.lv || 1) / Math.max(1, T.lv || 1), .2, 1.3) * (T.boss ? .4 : 1) * (g.rv && btTemRei(T) ? .25 : 1); if (st.R() < Math.min(ch,T.def?.12:.72)) novo.push(s[0]) }
  return {d, cr, novo, el}
}
function btDaEstado(st, T, k) { if (k === 'fraco') { T.st.fraco = Math.min(2, (T.st.fraco || 0) + 1); return } T.st[k] = Math.max(T.st[k] || 0, BT_ST[k].t) }
function btLog(st, A, T, d, txt) { const me = st.me, lead = st.F.find(F => F.lado === 'B'); if (A === me || T === me) st.L.push([A === me ? 0 : 1, d, Math.round(me.hp), Math.round(clamp(lead.hp / lead.hp0, 0, 1) * 100), txt]) }
// dá pra usar esse golpe agora? (devolve o motivo quando não dá)
function btPodeGolpe(F, g) {
  if (g.zf != null && (F.zf || 0) !== g.zf) return F.zf ? `só na forma ${BT_ZOF[g.zf]}` : 'transforme-se antes';
  if (F.zf === 2 && g.arma && g.arma !== 'mao') return 'fera não segura arma';
  if (g.mch && F.mch !== g.mch) return `só na Marcha ${BT_MCHN[g.mch]}`;
  if (g.arma && g.arma !== 'mao' && g.arma !== F.arma) return g.arma === 'esp' ? 'precisa de lâmina' : 'precisa de arma de fogo';
  if (g.fruta && F.abis) return 'pedra abissal';
  const motivo=Mare.ready(F,g);if(motivo)return motivo;
  if (btGolpeGear(g)) { const m = btGearOk(F.gear, g); if (m) return m }
  if (!g.fruta && (g.c || 0) > (F.fo || 0)) return 'sem fôlego';
  return ''
}
const btBasico = F => btGolpeDe(null, F.tipo === 'mon' || F.zf === 2 ? 'mordida' : F.zf === 1 ? 'soco' : F.arma === 'esp' ? 'corte' : F.arma === 'fog' ? 'tiro' : 'soco');
// os golpes de cada um na luta
function btMontaGolpes(F) {
  let L = [];
  if (F.eu) { try { L = btGolpesLuta(P, F.arma) } catch (e) { L = [] } }
  else L = btKitNPC(F).filter(Boolean);
  // os 4 do Lutar (o resto: os das armas na mão e os da fruta, que vêm junto)
  const N = L.filter(btGolpeNormal).slice(0, 4), X = L.filter(g => !btGolpeNormal(g));
  // sempre tem um golpe de graça que dá pra usar com a arma de agora
  if (!N.some(g => !g.c && !btPodeGolpe(Object.assign({}, F, {fo: 0}), g))) { const b = btBasico(F); const i = N.findIndex(g => btPodeGolpe(F, g).startsWith('precisa')); if (i >= 0) N[i] = b; else if (N.length < 4) N.unshift(b); else N[N.length - 1] = b }
  F.golpes = [...N, ...X]; if (F.eu) { try { if (P.fruta && ZO[P.fruta.id] && P.fruta.id !== 'sungod') F.zoId = P.fruta.id } catch (e) { } btZoPrep(F); btMchIni(F) } F.rei = F.eu ? btGolpeRei(P) : null; if (F.eu) { try { F.rv = vtL(P, 'r') || 0 } catch (e) { F.rv = 0 } }
}

// o olho da Vontade do Rei, em pixel art (16x12)
const BT_OLHO = (() => { const R = ['..k..........k..', '...kk......kk...', '....kkkkkkkk....', '..kkwwwwwwwwkk..', '.kwwwwrrrrwwwwk.', 'kwwwwrRRRRrwwwwk', 'kwwwrRppphRrwwwk', 'kwwwrRpppRRrwwwk', '.kwwwwrRRrwwwwk.', '..kkwwwwwwwwkk..', '....kkkkkkkk....', '................'];
  const C = {k: '#1a0606', w: '#f4ead2', r: '#d0202a', R: '#7a0a10', p: '#0b0000', h: '#ffffff'}; let o = '';
  R.forEach((l, y) => [...l].forEach((ch, x) => { if (C[ch]) o += `<rect x="${x}" y="${y}" width="1" height="1" fill="${C[ch]}"/>` }));
  return `<svg viewBox="0 0 16 12" width="40" height="30" shape-rendering="crispEdges" aria-hidden="true">${o}</svg>` })();
/* ---------- Zoan: forma humana, híbrida e fera, cada uma com os seus golpes ----------
 Humana: os golpes de sempre, sem os da fruta. Híbrida: mais rápida e certeira (golpes "Híbrida").
 Fera: mais forte e aguenta mais, mas não segura arma (golpes "Fera"). Mudar de forma gasta a vez. */
const BT_ZOF = ['humana', 'híbrida', 'fera'];
const BT_ZOMIT = ['phoenix', 'azure', 'buddha', 'sungod', 'makami', 'fox', 'orochi'];
const BT_ZOFERA = {elephant: ['Pisada', 'pisar', 'tremor'], bison: ['Chifrada', 'cabecada', 'impactoG'], tricera: ['Chifrada', 'cabecada', 'furo'], brachio: ['Pisada', 'pisar', 'tremor'], pachy: ['Cabeçada', 'cabecada', 'estrelas'],
  buddha: ['Palmada', 'empurrar', 'choque'], sungod: ['Soco Elástico', 'soco', 'impactoG'], falcon: ['Bicada', 'cabecada', 'furo'], phoenix: ['Bicada', 'cabecada', 'explosao'], ptera: ['Bicada', 'cabecada', 'furo'],
  hornet: ['Ferroada', 'estocada', 'furo'], beetle: ['Chifrada', 'cabecada', 'impactoG'], spider: ['Picada', 'cabecada', 'mordida'], anaconda: ['Bote', 'cabecada', 'mordida'], cobra: ['Bote', 'cabecada', 'mordida'], orochi: ['Bote', 'cabecada', 'mordida']};
const BT_ZOFN = {wolf: 'lobo', leopard: 'leopardo', bison: 'bisão', falcon: 'falcão', beetle: 'besouro', hornet: 'vespa gigante', bat: 'morcego gigante'};
function btZoNome(F, v) { const Z = btZoZ(F); return v === 2 && Z.f === 'hyb' && BT_ZOFN[F.zoId] ? BT_ZOFN[F.zoId] : Z.t }
function btZoZ(F) { try { return F && F.zoId && ZO[F.zoId] || null } catch (e) { return null } }
function btZoEsc(F) { const Z = btZoZ(F) || {}, mit = Z.f === 'giant' || Z.f === 'sun'; return F.esc * (F.zf === 1 ? (mit ? 1.6 : 2) : mit ? 2.1 : 1.65 * clamp(Z.big || 1.1, 1, 1.35)) }
function btZoDim(F) { const S = btZoEsc(F); F.alt = (F.zf === 1 ? 44 : 34) * S; F.larg = (F.zf === 1 ? 15 : 24) * S }
function btZoSet(F, v) { F.zf = v; F.alt = 90 * F.esc; F.larg = 30 * F.esc; if (v) btZoDim(F) }
function btZoAtk(A) { const Z = A.zf && btZoZ(A); return Z ? (A.zf === 2 ? Z.pw || 1.15 : 1 + ((Z.pw || 1.15) - 1) * .5) : 1 }
function btZoAdj(id, n) { const Z = ZO[id] || {}, pl = /s$/.test(n.split(' ')[0]), mit = BT_ZOMIT.includes(id), big = (Z.big || 1) >= 1.25 || Z.heavy;
  return n + ' ' + (mit ? (pl ? 'Ancestrais' : 'Ancestral') : big ? (pl ? 'Colossais' : 'Colossal') : (pl ? 'Selvagens' : 'Selvagem')) }
// quem tem Zoan: descobre a fruta de cada lutador e monta os golpes das formas
function btZoIni(F) {
  if (F.tipo !== 'rig') return;
  if (!F.zoId) { let id = null; try { if (F.eu) id = P.fruta && P.fruta.id; else if (F.frId) id = F.frId; else if (F.pid) { const d = byUid(F.pid); id = d && d.fruta && d.fruta.id } } catch (e) { } if (id && ZO[id] && id !== 'sungod') F.zoId = id }
  btZoPrep(F); btMchIni(F)
}
function btZoPrep(F) {
  const Z = btZoZ(F); if (!Z || !F.golpes || F.golpes.some(g => g.zf != null)) return;
  const id = F.zoId, fr = F.golpes.filter(g => g.fruta), nf = F.golpes.filter(g => !g.fruta), H = [], X = [];
  for (const g of fr) {
    if (g.f === 'buff') { H.push(Object.assign({}, g, {zf: 1, tag: 'Híbrida'})); X.push(Object.assign({}, g, {zf: 2, tag: 'Fera'})); continue }
    H.push(Object.assign({}, g, {zf: 1, tag: 'Híbrida', ac: Math.min(.99, (g.ac || .9) + .06)}));
    X.push(Object.assign({}, g, {zf: 2, tag: 'Fera', n: g.desp || /:/.test(g.n) ? g.n : btZoAdj(id, g.n), pw: (g.pw || 1) * 1.12, ac: Math.max(.6, (g.ac || .9) - .05)}))
  }
  const el = (fr[0] && fr[0].el) || F.el || null, big = (Z.big || 1) >= 1.3 || Z.f === 'giant', fe = BT_ZOFERA[id] || ['Mordida', 'cabecada', 'mordida'];
  H.unshift({n: 'Garrada Rápida', f: 'golpe', a: 'garra', fx: 'garras', el, pw: 1.05, ac: .97, c: 0, fruta: 1, zf: 1, tag: 'Híbrida', d: 'Rápido e certeiro. Não gasta fôlego e devolve um.'},
    {n: 'Fúria Híbrida', f: 'golpe', a: 'combo', fx: 'garras', el, pw: .62, ac: .96, c: 1, hits: 3, fruta: 1, zf: 1, tag: 'Híbrida', d: 'Três golpes seguidos, rápidos demais pra desviar.'});
  X.unshift({n: fe[0] + ' Feroz', f: 'golpe', a: fe[1], fx: fe[2], el, pw: 1.25, ac: .9, c: 0, fruta: 1, zf: 2, tag: 'Fera', d: 'O ataque do bicho inteiro. Não gasta fôlego e devolve um.'},
    big ? {n: 'Estouro Colossal', f: 'onda', a: 'pisar', fx: 'tremor', el, pw: 1.75, ac: .88, c: 3, area: 1, tremor: 12, fruta: 1, zf: 2, tag: 'Fera', st: ['atordoado', .3], d: 'O chão inteiro treme: pega todos e pode deixar atordoado.'}
      : {n: 'Investida Selvagem', f: 'golpe', a: 'pesado', fx: 'impactoG', el, pw: 2.25, ac: .85, c: 3, tremor: 8, fruta: 1, zf: 2, tag: 'Fera', st: ['atordoado', .35], d: 'Corre com o corpo todo pra cima do alvo. Pode deixar atordoado.'});
  F.golpes = [...nf, ...H, ...X]; F.zf = F.zf || 0
}
function btZoBotoes(me) { const Z = btZoZ(me);
  return [0, 1, 2].filter(v => v !== (me.zf || 0)).map(v => `<button class="btG" data-c="zf" data-a="${v}"${me.abis ? ' disabled' : ''} style="--c:#b56cff"><b>${v ? 'Virar ' + (v === 2 ? esc(btZoNome(me, 2)) : 'forma híbrida') : 'Voltar a humano'}</b><small><i class="btEt">${v ? 'Forma ' + BT_ZOF[v] : 'Forma humana'}</i>${v === 1 ? 'mais rápido e certeiro' : v === 2 ? 'mais forte e resistente, sem armas' : 'volta a usar as armas'}</small><em class="btPp livre" title="gasta a vez">vez</em></button>`).join('') }
async function btZoMuda(st, F, v) {
  const X = st.X, Z = btZoZ(F); v = Math.max(0, Math.min(2, v)); if (!Z || F.abis || v === (F.zf || 0)) return;
  const el = F.el && BT_EL[F.el] ? F.el : 'luz';
  btAnima(F, 'carregar', {dur: 800}); fxAura(X, F, el, 1100, true); btTreme(X, 3, 350); await btEspera(500);
  btZoSet(F, v); F.flash = st.now + 220; fxAnel(X, F.x, F.y - F.alt * .4, '#ffffff', F.larg * 2.4, 520); btTreme(X, v === 2 ? 6 : 3, 300);
  for (let i = 0; i < 16; i++) btElPart(X, el, F.x + btRand(-F.larg, F.larg), F.y - btRand(0, F.alt), .8);
  btFaixa(v ? 'Forma ' + BT_ZOF[v] : 'Forma humana', '#b56cff', F.vl || F.lado);
  btMsg(st, v ? `${esc(F.n)} virou ${esc(btZoNome(F, v))}${v === 1 ? ' (forma híbrida)' : ''}!` : `${esc(F.n)} voltou à forma humana.`);
  await btEspera(800)
}

/* ---------- Borracha: as Marchas (Dois, Três e Quatro), abertas pela maestria (3, 6 e 9) ----------
 Não é forma de Zoan: liga uma marcha, ganha golpes próprios por umas vezes e, quando acaba, o corpo cobra
 (Dois: exausto · Três: encolhe · Quatro: exausto e sem fôlego). Ligar gasta a vez. */
const BT_MCHN = {2: 'Dois', 3: 'Três', 4: 'Quatro'}, BT_MCHM = {2: 3, 3: 6, 4: 9}, BT_MCHT = {2: 5, 3: 4, 4: 3}, BT_MCHC = {2: 0, 3: 1, 4: 2};
const BT_MCHG = {
  2: [{n: 'Soco a Jato', a: 'soco', fx: 'impacto', pw: 1.35, ac: .98, c: 1, d: 'O sangue corre a jato: o soco chega antes de ser visto.'},
    {n: 'Rajada a Jato', a: 'combo', fx: 'impacto', pw: .3, ac: .95, c: 2, hits: 6, d: 'Seis socos a jato, um atrás do outro.'},
    {n: 'Bazuca a Jato', a: 'empurrar', fx: 'impactoG', pw: 2.1, ac: .9, c: 3, tremor: 6, st: ['atordoado', .3], d: 'As duas palmas juntas, a jato. Pode deixar tonto.'}],
  3: [{n: 'Punho Gigante', a: 'pesado', fx: 'impactoG', pw: 2.5, ac: .84, c: 2, tremor: 12, gig: 1, d: 'Sopra ar no osso e o braço vira um punho do tamanho de uma casa.'},
    {n: 'Martelo Gigante', f: 'onda', a: 'pisar', fx: 'tremor', pw: 1.7, ac: .88, c: 3, area: 1, tremor: 14, gig: 1, st: ['atordoado', .35], d: 'Desce o punho gigante no chão: pega todos e pode atordoar.'},
    {n: 'Rajada Gigante', a: 'combo', fx: 'impactoG', pw: .9, ac: .86, c: 3, hits: 3, gig: 1, d: 'Três punhos gigantes seguidos.'}],
  4: [{n: 'Canhão Quicante', a: 'soco', fx: 'impactoG', pw: 2.6, ac: .92, c: 2, tremor: 10, d: 'Recolhe o braço inflado e solta de uma vez.'},
    {n: 'Serpente Quicante', a: 'soco', fx: 'impacto', pw: 2, ac: .99, c: 1, ferro: 1, d: 'O soco faz curva no ar: quase não dá pra desviar.'},
    {n: 'Rajada Quicante', a: 'combo', fx: 'impactoG', pw: .62, ac: .92, c: 3, hits: 5, tremor: 8, d: 'Uma chuva de punhos inflados.'}]
};
function btMchIni(F) {
  if (F.tipo !== 'rig' || !F.golpes || F.golpes.some(g => g.mch)) return;
  let id = null, ms = 0;
  try { if (F.eu) { id = P.fruta && P.fruta.id; ms = btNivel(P, 'fruta') } else if (F.pid) { const d = byUid(F.pid); id = d && d.fruta && d.fruta.id; ms = msLv(d) } else { id = F.frId; ms = Math.floor((F.lv || 1) / 3) } } catch (e) { }
  if (id !== 'rubber') return;
  const el = (F.golpes.find(g => g.fruta) || {}).el || F.el || null, L = [];
  for (const v of [2, 3, 4]) if (ms >= BT_MCHM[v]) for (const g of BT_MCHG[v]) L.push(Object.assign({f: 'golpe', el, fruta: 1, mch: v, tag: 'Marcha ' + BT_MCHN[v]}, g));
  if (L.length) F.golpes = [...F.golpes, ...L]
}
const btMchTem = F => !!(F && F.golpes && F.golpes.some(g => g.mch));
function btMchPode(F) { if (!btMchTem(F) || F.mch || F.abis || F.st.exausto || F.down) return []; return [2, 3, 4].filter(v => F.golpes.some(g => g.mch === v) && (F.fo || 0) >= BT_MCHC[v]) }
function btMchDim(F) { const k = F.mch === 4 ? [1.15, 1.25] : F.st && F.st.encolhido ? [.62, .62] : [1, 1]; F.alt = 90 * F.esc * k[0]; F.larg = 30 * F.esc * k[1] }
const btMchAtk = A => (A.mch === 2 ? 1.2 : A.mch === 3 ? 1.2 : A.mch === 4 ? 1.4 : 1) * (A.st.encolhido ? .5 : 1) * (A.st.exausto ? .8 : 1);
const btMchEsq = T => (T.mch === 2 ? .12 : T.mch === 3 ? -.05 : T.mch === 4 ? .05 : 0) + (T.st.encolhido ? .1 : 0);
function btMchBotoes(me) {
  if (me.mch) return `<button class="btG" disabled style="--c:#ff7aa8"><b>Marcha ${BT_MCHN[me.mch]} ligada</b><small><i class="btEt">mais ${me.mchT} ${me.mchT === 1 ? 'vez' : 'vezes'}</i>depois o corpo cobra</small></button>`;
  const tem = [2, 3, 4].filter(v => me.golpes.some(g => g.mch === v)), ok = btMchPode(me);
  const info = {2: 'mais rápido e certeiro; depois fica exausto', 3: 'punhos gigantes; depois encolhe', 4: 'corpo inflado, bate e aguenta muito; depois fica sem ar'};
  return tem.map(v => { const nao = !ok.includes(v), why = me.abis ? 'pedra abissal' : me.st.exausto ? 'ainda exausto' : (me.fo || 0) < BT_MCHC[v] ? 'sem fôlego' : '';
    return `<button class="btG" data-c="mc" data-a="${v}"${nao ? ' disabled' : ''} style="--c:#ff7aa8"><b>Marcha ${BT_MCHN[v]}</b><small><i class="btEt">${BT_MCHT[v]} vezes</i>${why || info[v]}</small><em class="btPp${BT_MCHC[v] ? '' : ' livre'}" title="${BT_MCHC[v] ? 'fôlego' : 'gasta a vez'}">${BT_MCHC[v] ? '<i></i>'.repeat(BT_MCHC[v]) : 'vez'}</em></button>` }).join('') }
async function btMchLiga(st, F, v) {
  const X = st.X; if (!btMchPode(F).includes(v)) return;
  F.fo = Math.max(0, (F.fo || 0) - BT_MCHC[v]);
  btAnima(F, v === 3 ? 'erguer' : 'carregar', {dur: 800}); btTreme(X, v === 4 ? 5 : 2, 400);
  for (let i = 0; i < 20; i++) btPart(X, {x: F.x + btRand(-F.larg, F.larg), y: F.y - btRand(0, F.alt), vy: -btRand(.03, .08), vx: btRand(-.02, .02), c: i % 3 ? '#ffffff' : '#ffc0d0', life: 700, s: 2});
  await btEspera(550);
  F.mch = v; F.mchT = BT_MCHT[v] + 1; btMchDim(F); F.flash = st.now + 200;
  fxAnel(X, F.x, F.y - F.alt * .5, v === 2 ? '#ff7aa8' : v === 3 ? '#ffe0c0' : '#ff3a3a', F.larg * 2.6, 520); btTreme(X, v === 4 ? 7 : 3, 320);
  btFaixa('Marcha ' + BT_MCHN[v], '#ff7aa8', F.vl || F.lado);
  btMsg(st, v === 2 ? `${esc(F.n)} bombeou o sangue: <b>Marcha Dois</b>! O corpo solta vapor.` : v === 3 ? `${esc(F.n)} soprou ar no próprio osso: <b>Marcha Três</b>!` : `${esc(F.n)} inflou os músculos: <b>Marcha Quatro</b>! Agora quica pelo chão.`);
  await btEspera(800)
}
async function btMchFim(st, F) {
  const v = F.mch; F.mch = 0; F.mchT = 0;
  if (v === 3) { F.st.encolhido = BT_ST.encolhido.t; btMsg(st, `A Marcha Três acabou e ${esc(F.n)} encolheu feito criança!`) }
  else { F.st.exausto = v === 4 ? 3 : BT_ST.exausto.t; if (v === 4) F.fo = 0; btMsg(st, v === 4 ? `A Marcha Quatro acabou: ${esc(F.n)} desinflou e ficou sem ar.` : `A Marcha Dois acabou e ${esc(F.n)} ficou exausto.`) }
  btMchDim(F); btPart(st.X, {x: F.x, y: F.y - F.alt, vy: -.05, c: '#ffffff', life: 600, s: 3}); await btEspera(700)
}
// vapor da Marcha Dois e Quatro, punho gigante da Três na hora do golpe
function btMchFx(st, F, now, g) {
  if ((F.mch === 2 || F.mch === 4) && Math.random() < .45) btPart(st.X, {x: F.x + btRand(-F.larg * .5, F.larg * .5), y: F.y - F.alt * btRand(.3, .9), vx: btRand(-.01, .01), vy: -btRand(.03, .06), c: Math.random() < .7 ? '#ffffff' : '#f2d8e0', life: 650, s: 2});
  if (F.mch === 3 && F.anim && ['pesado', 'pisar', 'combo', 'soco', 'empurrar'].includes(F.anim.k)) {
    const p = clamp((now - F.anim.t0) / F.anim.dur, 0, 1), k = Math.sin(p * Math.PI); if (k < .1) return;
    const m = btMao(F), r = F.larg * (.5 + 1.1 * k);
    btDisc(g, m.x + F.dir * r * .6, m.y, r + 2, '#3a1a10'); btDisc(g, m.x + F.dir * r * .6, m.y, r, '#f0b48a'); btDisc(g, m.x + F.dir * r * .45, m.y - r * .35, r * .35, '#ffd2b0');
    for (let i = -1; i <= 1; i++) btRect(g, Math.round(m.x + F.dir * r * 1.05), Math.round(m.y + i * r * .4), 2, Math.max(1, Math.round(r * .25)), '#b07050')
  }
}

/* ---------- uma ação, do começo ao fim (animação + lógica no tempo certo) ---------- */
async function btExec(st, A, a) {
  const X = st.X;
  if (A.down || A.saiu || !a) return;
  if (a.k==='rem' || a.k==='abis') {
    const key=a.k==='rem'?'remedio':'pedra', T=a.alvo;
    if (!(A.bag?.[key]>0) || (a.k==='rem' ? A.hp>=A.hp0||A.curas>=2 : !T || T.down || T.saiu || T.lado===A.lado || !T.fr || T.abis)) a={k:'def'};
    else { A.bag[key]--; if(A.eu) P.it[key]=Math.max(0,(P.it[key]||0)-1) }
  }
  if ((a.k==='mc'&&!btMchPode(A).includes(a.v)) || (a.k==='zf'&&(A.abis||!btZoZ(A)||![0,1,2].includes(a.v)))) a={k:'def'};
  if (a.k === 'def') { A.def = 1; A.fo = Math.min(4, (A.fo || 0) + 1); btAnima(A, 'defesa'); fxEscudo(X, A); btMsg(st, `${esc(A.n)} se defende${A.eu ? ' e recupera o fôlego' : ''}.`); await btEspera(700); return }
  if (A.def) A.def = 0;
  if (a.k === 'prep') { A.carga = a.alvo; btAnima(A, A.tipo === 'rig' ? 'prep' : 'cuspe', {dur: 700}); fxAviso(X, A); btTreme(X, 2, 300); btMsg(st, `${esc(A.n)} ${A.tipo === 'mon' ? 'recua e incha o corpo' : 'firma o pé e prepara um golpe pesado'}… melhor se defender.`); await btEspera(1000); return }
  if (a.k === 'zf') { await btZoMuda(st, A, a.v | 0); return }
  if (a.k === 'mc') { await btMchLiga(st, A, a.v | 0); return }
  if (a.k === 'rem') { A.curas=(A.curas||0)+1; const c = Math.min(A.hp0-A.hp,Math.ceil(A.hp0*.24)); A.hp = Math.min(A.hp0, A.hp + c); fxCura(X, A.x, A.y - A.alt * .4); fxNum(X, A.x, A.y - A.alt - 6, '+' + c, '#7aff8a'); btMsg(st, `${esc(A.n)} tomou o remédio (+${c}).`); await btEspera(900); return }
  if (a.k === 'abis') { const T = a.alvo; T.abis = 2; if (T.zf) btZoSet(T, 0); if (T.mch) { T.mch = 0; T.mchT = 0; btMchDim(T) } await btVai(st, A, T); btAnima(A, 'soco'); await btEspera(220); fxImpacto(X, T.x, T.y - T.alt * .5, '#6a7a8a'); for (let i = 0; i < 10; i++) btPart(X, {x: T.x, y: T.y - T.alt * .5, vx: (Math.random() - .5) * .1, vy: -Math.random() * .1, c: '#5a6a7a', life: 700, s: 2}); btMsg(st, `${esc(A.n)} encostou a Pedra Abissal em ${esc(T.n)}. Fruta selada até o fim da próxima rodada.`); await btEspera(500); await btVolta(st, A); return }
  if (a.k === 'fugir') {
    const op = A.lado === 'A' ? 'B' : 'A', corre = () => { for (const F of btVivos(st, A.lado)) { F.dir = F.vl === 'A' ? -1 : 1; if (F.tipo === 'rig') btAnima(F, 'corre'); btMove(F, F.vl === 'A' ? -60 : BT_W + 80, F.y, 750, false) } };
    if (A.eu || A.pj) { const e = A.lado === 'A' ? st.e : 1 / Math.max(.01, st.e), pf = clamp(.35 + (e - 1) * .25, .12, .85) * (st.o.boss ? .6 : 1); if (st.R() < pf) { btMsg(st, `${esc(A.n)} deu as costas e correu. Escapou.`); corre(); await btEspera(850); btAcaba(st, A.lado === 'B', A.lado); return }
      btMsg(st, `${esc(A.n)} tentou fugir, mas ${esc((btVivos(st, op)[0] || A).n)} cortou o caminho.`); btAnima(A, 'esquiva'); await btEspera(800); return }
    btMsg(st, `${esc(A.n)} viu que não ia dar e fugiu${btVivos(st, A.lado).length > 1 ? ' com os seus' : ''}!`); corre(); await btEspera(900); btAcaba(st, A.lado === 'B', A.lado); return
  }
  await btGolpeExec(st, A, a)
}

// choque de Reis: quem tem mais Vontade (e mais vida de pé) vence; perto demais, ninguém cede.
// devolve 'A' (quem soltou vence e o golpe segue), 'R' (volta contra quem soltou) ou 'empate' (os dois recuam)
async function btChoqueRei(st, A, R) {
  const X = st.X, pa = btPeito(A), pr = btPeito(R);
  fxEscuro(X, .6, 300); fxAura(X, A, 'trevas', 1600, 1); fxAura(X, R, 'trevas', 1600, 1);
  btMsg(st, `${esc(R.n)} também tem a Vontade do Rei. <b>As duas se chocam!</b>`); btFaixa('Choque de Reis', '#e5391b', A.vl || A.lado);
  fxChoqueRei(X, pa.x, pa.y, pr.x, pr.y, 1700); await btEspera(1800); fxEscuro(X, 0, 300);
  const f = F => Math.max(1, btReiNv(F)) * (.55 + .45 * clamp(F.hp / F.hp0, 0, 1)) * (.8 + st.R() * .4);
  const a = f(A), r = f(R), dif = (a - r) / Math.max(a, r);
  if (Math.abs(dif) < .12) { A.fo = Math.max(0, (A.fo || 0) - 1); R.fo = Math.max(0, (R.fo || 0) - 1); btClarao(X, '#ffffff', .3, 200);
    btMsg(st, `Nenhum dos dois cedeu. ${esc(A.n)} e ${esc(R.n)} recuam um passo, sem fôlego.`); btLog(st, A, R, 0, 'choque de Reis'); await btEspera(900); return 'empate' }
  if (dif > 0) { R.fo = Math.max(0, (R.fo || 0) - 1); if (R.tipo === 'rig' && !R.down) btAnima(R, 'dano');
    btMsg(st, `A vontade de ${esc(A.n)} venceu o choque. ${esc(R.n)} vacilou.`); await btEspera(800); return 'A' }
  btDaEstado(st, A, 'atordoado'); if (A.tipo === 'rig' && !A.down) btAnima(A, 'dano'); fxNum(X, A.x, A.y - A.alt - 6, 'TONTO', '#f2c230');
  btMsg(st, `A vontade de ${esc(R.n)} era maior. A pressão voltou contra ${esc(A.n)}, que ficou tonto.`); btLog(st, A, R, 0, 'perdeu o choque de Reis'); await btEspera(1000); return 'R'
}
// o golpe: cada forma tem sua coreografia; o dano só entra no quadro do impacto
async function btGolpeExec(st, A, a) {
  const X = st.X, g = !a.g || btPodeGolpe(A,a.g) ? btBasico(A) : a.g;
  if(a.alvo && (a.alvo.lado===A.lado || !st.F.includes(a.alvo))) a.alvo=null;
  const lado = a.alvo ? a.alvo.lado : A.lado === 'A' ? 'B' : 'A';
  if (a.alvo && (a.alvo.down || a.alvo.saiu)) { const L = btVivos(st, lado); if (!L.length) return; a.alvo = L[0] }
  if (!a.alvo) a.alvo = btVivos(st, lado)[0];
  if (!a.alvo && g.f !== 'buff') return;
  // fôlego: o golpe de graça devolve um
  if (A.fo == null) A.fo = 2;
  A.anterior=g.n; Mare.use(A,g); if(!g.fruta) A.fo = g.c ? Math.max(0, A.fo - g.c) : g.pesado ? A.fo : Math.min(4, A.fo + 1);
  if (g.pesado) A.carga = null;
  const el = g.el || null, Pl = btPal(el || (g.ferro ? 'ferro' : 'fisico')), rig = A.tipo === 'rig', fx0 = g.fx || (el ? BT_EL[el].fx : 'impacto');
  btMsg(st, `${esc(A.n)} usou <b>${esc(g.n)}</b>!`);
  btFaixa(g.n, el ? Pl[2] : g.ferro ? '#6a6a7a' : g.buff ? '#ff9a5a' : '#c9a86a', A.vl || A.lado);
  if(g.sinal==='ressaca'){
    for(let i=0;i<3;i++){fxAnel(X,A.x,A.y-i*13,'#43ebd5',22+i*9,360);await btEspera(75)}
    delete A.st.sangra; delete A.st.queima
  } else if(g.sinal==='corrente'){
    for(let i=1;i<=5;i++){fxAnel(X,A.x+(a.alvo.x-A.x)*i/5,A.y-28-Math.sin(i*.63)*25,'#63d5ff',16,300);await btEspera(50)}
  } else if(g.sinal==='mira'){
    for(const r of [48,30,13]){fxAnel(X,a.alvo.x,a.alvo.y-a.alvo.alt*.5,'#ffb34e',r,310);await btEspera(65)}
  }
  if (A.eu) { try { if (g.fruta) maestria(1); else if (g.c >= 2 && g.req && ['luta', 'lamina', 'mira'].includes(g.req[0])) treino(g.req[0], 1) } catch (e) { } }

  // golpes em si mesmo
  if (g.f === 'buff') {
    const elA = g.buff === 'forte' ? 'fogo' : g.buff === 'guarda' ? 'ferro' : 'raio';
    const an = btAnima(A, rig ? g.a : 'cuspe'); await (an.solta || btEspera(300));
    fxAura(X, A, g.cura ? 'luz' : elA, 1000, g.buff === 'forte'); if (g.buff === 'forte') { btTreme(X, 3, 300); fxAnel(X, A.x, A.y, btPal('fogo')[1], 50, 500) } if (g.buff === 'guarda') { A.ferroT = st.now + 900 } if (g.buff === 'foco') fxAnel(X, A.x, A.y - A.alt * .9, '#e8f6ff', 30, 600);
    if (g.buff) btDaEstado(st, A, g.buff);
    let extra = g.buff ? BT_ST[g.buff].msg : '';
    if(g.fruta)Arsenal.impact(st,A,A,g); if (g.cura) { const c = Math.max(1, Math.round(A.hp0 * g.cura)); A.hp = Math.min(A.hp0, A.hp + c); fxCura(X, A.x, A.y - A.alt * .4); fxNum(X, A.x, A.y - A.alt - 6, '+' + c, '#7aff8a'); extra += ` Recuperou ${c} de vida.` }
    if (g.foG) { A.fo = Math.min(4, (A.fo || 0) + g.foG); extra += ' O fôlego voltou.' }
    await an.fim;
    btMsg(st, `${esc(A.n)} usou <b>${esc(g.n)}</b>! ${extra.trim()}`); await btEspera(500); return
  }

  // choque de Reis: se do lado de lá alguém também tem a do Rei, as duas vontades se encontram antes
  if (g.rv) { const R = btVivos(st, lado).filter(btTemRei).sort((x, y) => btReiNv(y) - btReiNv(x))[0]; if (R && await btChoqueRei(st, A, R) !== 'A') return }
  const alvos = g.area ? btVivos(st, lado) : [a.alvo];
  const n = g.hits || 1;
  // um sorteio por alvo; quem leva a sequência leva os outros socos sem novo sorteio de acerto
  const res = alvos.map(T => { const r = btCalc(st, A, T, g); const L = [r]; for (let i = 1; i < n; i++) L.push(r.erro ? r : btCalc(st, A, T, g, {certo: 1, semSt: 1})); return {T, L, r} });
  const tot = () => res.reduce((s, q) => s + q.L.reduce((s2, r) => s2 + (r.feito ? r.d : 0), 0), 0);
  const impacta = (q, i, fxK) => {
    const T = q.T, r = q.L[i || 0]; if (!r || r.feito || T.saiu) return; r.feito = 1;
    if (r.erro) { if (i) return; if (r.erro === 'esquivou' && T.tipo === 'rig') btAnima(T, 'esquiva'); fxNum(X, T.x, T.y - T.alt - 6, r.erro === 'esquivou' ? 'ESQUIVOU' : 'ERROU', '#c8d0d8'); btLog(st, A, T, 0, r.erro); return }
    const c = btPeito(T); btFxAlvo(X, fxK || fx0, c.x + btRand(-3, 3), c.y + btRand(-4, 4), el, n > 1 ? 1 : 2);
    if (g.tremor) btTreme(X, g.tremor, 260); if (g.pausa) X.pausa = g.pausa; if (r.cr) { btClarao(X, '#ffffff', .35, 120); fxNum(X, T.x, T.y - T.alt - 22, 'EM CHEIO', '#ffd23a') }
    if (T.tipo === 'rig' && !T.down) btAnima(T, 'dano'); else if (!T.down) { btCorta(T); const hx = T.hx; btMove(T, T.x + 6 * -T.dir, T.y, 80).then(() => btMove(T, hx, T.y, 160)) }
    if(g.fruta&&!i)Arsenal.impact(st,A,T,g);
    btFere(st, T, r.d, null, r.cr); for (const s of r.novo) btDaEstado(st, T, s);
    if (g.abisB && T.fr && !T.abis) { T.abis = 2; for (let i = 0; i < 8; i++) btPart(X, {x: c.x, y: c.y, vx: (Math.random() - .5) * .1, vy: -Math.random() * .1, c: '#5a6a7a', life: 600, s: 2}) }
    const dr = g.drena || (g.f === 'vortice' ? .3 : 0); if (dr && !A.down) { const c2 = Math.max(1, Math.round(r.d * dr)); A.hp = Math.min(A.hp0, A.hp + c2); fxDreno(X, c.x, c.y, A.x, A.y - A.alt * .5, el || 'trevas', 500); setTimeout(() => fxNum(X, A.x, A.y - A.alt - 6, '+' + c2, '#c89aff'), 450) }
    btLog(st, A, T, r.d, g.n);
  };
  const tudo = (q, fxK) => { for (let i = 0; i < n; i++) impacta(q, i, fxK) };

  // despertar: a tela escurece e o corpo acende antes
  if (g.sig) { fxEscuro(X, .55, 320); btAnima(A, rig ? 'foco' : 'cuspe'); fxAura(X, A, el || (g.ferro ? 'ferro' : 'fisico'), 1200, 1); btMsg(st, `${esc(A.n)} solta o golpe que só essa arma tem: <b>${esc(g.n)}</b>!`); await btEspera(900); btCorta(A, 1) }
  if (g.desp) { fxEscuro(X, .62, 380); btAnima(A, rig ? 'carregar' : 'cuspe'); fxAura(X, A, el || 'fisico', 1500, 1); fxCarga(X, A.x, A.y - A.alt * .6, el || 'fisico', 1000); btMsg(st, `${esc(A.n)} desperta a fruta: <b>${esc(g.n)}</b>!`); await btEspera(1100); btCorta(A, 1) }
  const forma = !rig && ['salto', 'danca', 'iai'].includes(g.f) ? 'golpe' : g.f;
  const anK = rig ? g.a : (['cuspe', 'bote'].includes(g.a) ? g.a : ['golpe', 'salto', 'danca', 'iai'].includes(forma) ? 'bote' : 'cuspe');
  try {
    if (forma === 'golpe') {
      const q = res[0], T = q.T; if (g.fruta && el && rig) A.aura = el; if (g.ferro) A.aura = 'ferro';
      await btVai(st, A, T);
      const an = btAnima(A, anK); const evs = n > 1 && an.t1 ? [an.t1, an.t2, an.t3] : [an.hit || an.solta || btEspera(220)];
      for (let i = 0; i < n; i++) { await (evs[i] || btEspera(120)); impacta(q, i); if (q.r.erro) break }
      await an.fim; A.aura = null; await btVolta(st, A);
    } else if (forma === 'salto') {
      const cx = alvos.reduce((s, T) => s + T.x, 0) / alvos.length, cy = alvos.reduce((s, T) => s + T.y, 0) / alvos.length;
      if (el) A.aura = el; const an = btAnima(A, 'salto'); await an.sobe;
      fxAnel(X, A.x, A.y, '#d8c8a0', 26, 300); btMove(A, cx - A.dir * (alvos.length > 1 ? 0 : alvos[0].larg * .5 + 10), cy + 3, 660);
      await an.hit; btTreme(X, g.tremor || 8, 360); fxAnel(X, A.x, A.y, Pl[1], 70, 520); fxAnel(X, A.x, A.y, Pl[0], 40, 380); if (btK(el) === 'terra') for (const T of alvos) fxPontas(X, 'terra', T.x, T.y + 2, 700);
      for (let j = 0; j < 18; j++) btElPart(X, el || 'terra', A.x + btRand(-30, 30), A.y, 1.4);
      for (const q of res) tudo(q, 'impactoG');
      await an.fim; A.aura = null; await btVolta(st, A);
    } else if (forma === 'danca') {
      btAnima(A, 'corre'); const vis = [...res].sort((p, q2) => A.dir * (p.T.x - q2.T.x));
      for (const q of vis) { const T = q.T, x1 = T.x + A.dir * (T.larg * .6 + 12); fxRisco(X, A.x, A.y - A.alt * .5, x1, T.y - T.alt * .5, '#a8c8ff', 320); await btMove(A, x1, T.y + 2, 150, false); fxCorte(X, T.x, T.y - T.alt * .55, -.6 + Math.random(), 22, '#ffffff', 1); impacta(q, 0, 'corte'); await btEspera(90) }
      const an = btAnima(A, 'giro'); await an.fim; await btVolta(st, A);
    } else if (forma === 'iai') {
      const q = res[0], T = q.T; btAnima(A, 'prep', {dur: 360}); await btEspera(380);
      const x1 = T.x + A.dir * (T.larg * .5 + A.larg * .5 + 10), y0 = A.y - A.alt * .5; A.oculto = 1; fxRisco(X, A.x, y0, x1, T.y - T.alt * .5, '#ffffff', 300); btClarao(X, '#ffffff', .25, 80);
      A.x = x1; A.y = T.y + 3; if (A.esc0) btFundo(A, A.y); await btEspera(140); A.oculto = 0;
      const an = btAnima(A, 'iai'); await btEspera(200); fxEscuro(X, .35, 200); await an.hit; fxEscuro(X, 0, 400);
      fxCorte(X, T.x, T.y - T.alt * .5, -.2, 34, '#ffffff', 1); impacta(q, 0); await an.fim; await btVolta(st, A);
    } else if (forma === 'tiro' || forma === 'chuvaB') {
      const an = btAnima(A, anK);
      if (forma === 'chuvaB') { for (const e of [an.t1, an.t2, an.t3]) { await e; const m = btMao(A); fxBala(X, m.x, m.y - 6, m.x + A.dir * 30, -20, 200, () => {}) } await an.solta;
        await Promise.all(res.map((q, i) => btEspera(i * 110 + 200).then(() => Promise.all([0, 1, 2].map(j => new Promise(ok => { const c = btPeito(q.T); fxBala(X, c.x - 40 + j * 12, -10, c.x + btRand(-8, 8), c.y + btRand(-8, 8), 260 + j * 60, ok) })))).then(() => tudo(q)))) }
      else { const q = res[0], T = q.T, evs = n > 1 && an.t1 ? [an.t1, an.t2, an.t3] : [an.hit];
        for (let i = 0; i < n; i++) { await (evs[i] || btEspera(120)); const m = btMao(A), c = btPeito(T), dist = Math.hypot(c.x - m.x, c.y - m.y);
          if (rig) btPart(X, {x: m.x + A.dir * 4, y: m.y - 3, c: '#fff2a0', life: 90, s: 3});
          await new Promise(ok => fxBala(X, m.x, m.y - 3, c.x + btRand(-3, 3) + (q.r.erro ? A.dir * 50 : 0), c.y + btRand(-6, 6) + (q.r.erro ? -24 : 0), dist / .9, ok)); impacta(q, i); if (q.r.erro) break } }
      await an.fim;
    } else {
      // poderes à distância: a mão solta, o poder viaja e chega
      const an = btAnima(A, anK);
      if (forma === 'nova') { const mm = rig ? btMao(A) : btPeito(A); fxCarga(X, A.x, A.y - A.alt * .55, el || 'fisico', 1000); fxAura(X, A, el || 'fisico', 1100) }
      await (an.solta || an.hit || btEspera(300)); const m = rig ? btMao(A) : btPeito(A);
      if (forma === 'disparo' || forma === 'vortice') await Promise.all(res.map((q, i) => { const c = btPeito(q.T), dist = Math.hypot(c.x - m.x, c.y - m.y), ms = dist / .32; return btEspera(i * 90).then(() => { fxProjetil(X, el || 'fisico', m.x, m.y, c.x, c.y, ms, g.arco); return btEspera(ms) }).then(() => { if (forma === 'vortice') fxVortice(X, c.x, c.y, 700); tudo(q) }) }));
      else if (forma === 'voador') await Promise.all(res.map((q, i) => btEspera(i * 120).then(() => new Promise(ok => { const c = btPeito(q.T); fxMeiaLua(X, m.x, m.y, c.x, c.y, Math.hypot(c.x - m.x, c.y - m.y) / .45, el ? Pl : ['#ffffff', '#e8f0ff', '#a8c8ff', '#5a7ab8', '#2a3a6a'], ok) })).then(() => tudo(q))));
      else if (forma === 'feixe') { for (const q of res) { const c = btPeito(q.T); fxFeixe(X, el || 'luz', m.x, m.y, c.x, c.y, g.grosso ? 900 : 650); if (g.grosso) { btClarao(X, Pl[0], .4, 200); fxFeixe(X, el || 'luz', m.x, m.y - 3, c.x, c.y - 3, 900) } await btEspera(240); tudo(q) } }
      else if (forma === 'ceu') { for (const q of res) { const k = g.multi ? 2 : 1; for (let j = 0; j < k; j++) { fxRaio(X, q.T.x + btRand(-6, 6), q.T.y - q.T.alt * .3, 420); if (g.grosso) btClarao(X, '#e8f6ff', .35, 100); await btEspera(130) } tudo(q) }
        // o raio pula pra mais gente
        if (btK(el) === 'raio' && !g.area) { const resto = btVivos(st, lado).filter(F => !alvos.includes(F)).slice(0, 1); for (const T of resto) { const r = btCalc(st, A, T, g, {mult: .5}); fxRaio(X, T.x, T.y - T.alt * .3, 300); await btEspera(120); impacta({T, L: [r], r}, 0) } } }
      else if (forma === 'chuva') { fxChuva(X, el || 'fisico', alvos, 1000); await btEspera(380); for (const q of res) { tudo(q); await btEspera(160) } await btEspera(300) }
      else if (forma === 'pilar') { await Promise.all(res.map((q, i) => btEspera(i * 120).then(() => { fxPilar(X, el || 'fisico', q.T.x, q.T.y + 2, 900, g.desp ? 20 : 12); return btEspera(170) }).then(() => tudo(q)))) }
      else if (forma === 'onda') { const y = alvos.reduce((s, T) => Math.max(s, T.y), 0) + 2, x0 = A.x + A.dir * 18, v = .3, far = Math.max(...alvos.map(T => Math.abs(T.x - x0))) + 80;
        fxOnda(X, el || 'agua', x0, A.dir, y, v, far / v); await Promise.all(res.map(q => btEspera(Math.abs(q.T.x - x0) / v).then(() => tudo(q)))) }
      else if (forma === 'nova') { fxNova(X, A.x, A.y - A.alt * .4, el || 'fisico', 760); await Promise.all(res.map(q => btEspera(Math.hypot(q.T.x - A.x, q.T.y - A.y) / .5).then(() => tudo(q)))) }
      else if (forma === 'tornado') { await Promise.all(res.map((q, i) => btEspera(i * 140).then(() => { fxTornado(X, el || 'vento', m.x, A.y, q.T.x, q.T.y + 2, 1300); return btEspera(520) }).then(() => { if (!q.r.erro && q.T.tipo === 'rig') q.T.lift = {t0: st.now, ms: 700}; tudo(q); return btEspera(300) }))) }
      else if (forma === 'rei') { fxRei(X, A.x, A.y - A.alt * .5, 1500); await btEspera(300); for (const q of res) { tudo(q, q.r.novo && q.r.novo.length ? 'estrelas' : 'impacto'); await btEspera(90) } }
      else for (const q of res) tudo(q);
      await an.fim;
    }
  } finally { A.aura = null; A.oculto = 0; if (g.desp || g.sig) fxEscuro(X, 0, 600) }

  // mensagem do resultado
  const ok = res.filter(q => !q.r.erro), T0 = res[0].T, d = tot();
  if (!ok.length) btMsg(st, res[0].r.erro === 'esquivou' ? `${esc(T0.n)} esquivou de <b>${esc(g.n)}</b>!` : `<b>${esc(g.n)}</b>… mas ${esc(A.n)} errou!`);
  else { const vezes = n > 1 ? ok[0].L.filter(r => r.feito && !r.erro).length : 0, st0 = ok.flatMap(q => q.r.novo.map(s => `${esc(q.T.n)} ${BT_ST[s].txt}`)), cr = ok.some(q => q.L.some(r => r.cr));
    btMsg(st, `${cr ? 'Em cheio! ' : ''}<b>${esc(g.n)}</b>${ok.length > 1 ? ` pegou ${ok.length}` : ''}${vezes > 1 ? ` — acertou ${vezes} vezes` : ''}: <b>${d}</b> de dano.${st0.length ? ' ' + st0[0] + '.' : ''}${g.abisB && ok.some(q => q.T.abis) ? ' A fruta dele dormiu.' : ''}`) }
  for (const q of res) if (q.T.down) { btMsg(st, `<b>${esc(q.T.n)}</b> caiu!`); await btEspera(500) }
  await btEspera(380)
}
// ir até o alvo (golpe de contato) e voltar pro lugar
async function btVai(st, A, T) { if (A.tipo !== 'rig') return; const fera = T.tipo !== 'rig', x = T.x - A.dir * (T.larg * (fera ? .3 : .5) + A.larg * .5 + 8), y = fera ? Math.max(T.y + 3, A.hy - 12) : T.y + 3; const d = Math.hypot(x - A.x, y - A.y); if (d < 20) return;
  btAnima(A, 'corre'); await btMove(A, x, y, Math.min(420, 120 + d * 1.3)); if (A.anim && A.anim.k === 'corre') btCorta(A, 1) }
async function btVolta(st, A) { if (A.down || A.saiu) return; const d = Math.hypot(A.hx - A.x, A.hy - A.y); if (d < 4) { A.dir = (A.vl || A.lado) === 'A' ? 1 : -1; return } if (A.tipo === 'rig') { A.dir = A.hx < A.x ? -1 : 1; btAnima(A, 'corre') } await btMove(A, A.hx, A.hy, Math.min(460, 140 + d * 1.2)); if (A.tipo === 'rig') { A.dir = (A.vl || A.lado) === 'A' ? 1 : -1; A.anim = null } }

/* ---------- inteligência de quem não é você ---------- */
function btIA(st, F) {
  const deles = btVivos(st, F.lado === 'A' ? 'B' : 'A'); if (!deles.length) return null;
  if(F.boss&&!F.carga&&!F.def&&deles.some(x=>x.carga===F)&&st.R()<.55)return {k:'def'};
  if (F.carga && !F.carga.down) return {k: 'atk', g: btGolpeDe(null, 'carga'), alvo: F.carga};
  F.carga = null;
  // o chefe do lado de lá foge quando apanha demais
  const R = st.R;
  if (F.lado === 'B' && F.lead && F.fug && !F.pj && F.hp / F.hp0 < .25 && R() < F.fug * .35) return {k: 'fugir'};
  const alvo = F.lado === 'B' ? (R() < .65 || deles.length === 1 ? deles.find(x => x.eu || x.pj) || deles[0] : deles[Math.floor(R() * deles.length)]) : (R() < .6 ? [...deles].sort((a, b) => a.hp / a.hp0 - b.hp / b.hp0)[0] : deles[0]);
  if ((F.lado === 'A' || F.pj) && F.hp / F.hp0 < .3 && R() < .25) return {k: 'def'};
  if (F.lado === 'B' && !F.pj && (F.lead || F.boss) && st.tn > 0 && R() < .18) return {k: 'prep', alvo};
  if (F.rei && !F.pj && !btPodeGolpe(F, F.rei) && st.rd - (F.reiR == null ? -9 : F.reiR) >= 3 && R() < (F.reiR == null ? .7 : .4)) { F.reiR = st.rd; return {k: 'atk', g: F.rei, alvo} }
  if (F.zoId && !F.abis && !F.pj && !F.zf && R() < .75) return {k: 'zf', v: R() < .55 ? 2 : 1};
  if (!F.pj && !F.mch) { const M = btMchPode(F); if (M.length && R() < .5) return {k: 'mc', v: M[M.length - 1 - Math.floor(R() * Math.min(2, M.length))]} }
  const L = (F.golpes || []).filter(g => !btPodeGolpe(F, g) && !(g.buff && F.st[g.buff]));
  if (!L.length) return {k: 'atk', g: btBasico(F), alvo};
  // peso: força, mais se pega vários; o de graça quando o fôlego está baixo
  const w = L.map(g => (F.anterior===g.n&&L.length>1?.16:1)*(g.buff ? (F.hp / F.hp0 > .5 ? .9 : .3) : (g.pw || 1) * (g.area && deles.length > 1 ? 1.4 : 1)) * (g.c ? 1 : F.fo < 2 ? 1.6 : .7));
  let r = R() * w.reduce((s, x) => s + x, 0), g = L[0]; for (let i = 0; i < L.length; i++) { r -= w[i]; if (r <= 0) { g = L[i]; break } }
  return {k: 'atk', g, alvo}
}

/* =====================================================================
   INTERFACE: placas (vida, nível, estados), comandos, alvos, mensagem
   ===================================================================== */
function btUiMonta(st) {
  modal(`<div class="bt" id="bt"><div class="btTela" id="btTela"><canvas id="btCv" width="${BT_W}" height="${BT_H}"></canvas><div class="btEn" id="btEn"></div><span id="mrTimer"></span><div class="btFaixa" id="btFaixa"></div></div><div class="btMsg" id="btMsg"><span id="btMsgT"></span></div>
   <div class="btPn"><div class="btCmd" id="btCmd"></div><div class="btGr" id="btGr"></div></div></div>`, 'btBox');
  const box = $('#mbox');
  box.onclick = ev => { const b = ev.target.closest('[data-c]'); if (b && !b.disabled) { btClique(st, b.dataset.c, b.dataset.a); return } const pl = ev.target.closest('[data-pl]'); if (pl && st.sel) { const F = st.F[+pl.dataset.pl]; if (st.sel.ok.includes(F)) btEscolheAlvo(st, F) } };
  // tocar no lutador na tela também escolhe o alvo
  $('#btCv').onclick = ev => { if (!st.sel) return; const r = ev.target.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * BT_W, y = (ev.clientY - r.top) / r.height * BT_H;
    let best = null, bd = 1e9; for (const F of st.sel.ok) { const d = Math.abs(x - F.x) + Math.abs(y - (F.y - F.alt / 2)) * .6; if (d < bd && d < Math.max(50, F.larg)) { bd = d; best = F } } if (best) btEscolheAlvo(st, best) };
  $('#btCv').onmousemove = ev => { if (!st.sel) return; const r = ev.target.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * BT_W; let best = st.sel.alvo, bd = 1e9; for (const F of st.sel.ok) { const d = Math.abs(x - F.x); if (d < bd) { bd = d; best = F } } st.sel.alvo = best };
  const dica = ev => { const b = ev.target.closest && ev.target.closest('.btG'); if (!b || !st.cmd || b.classList.contains('vazio')) return; const g = st.me.golpes[+b.dataset.a]; if (!g) return;
    btDica(st, `<b>${esc(g.n)}</b>${g.tag ? ' · ' + esc(g.tag) : ''} · ${g.fruta ? Mare.cost(g)+' de essência' : g.c ? g.c + ' de fôlego' : 'de graça, devolve 1 fôlego'} · ${BT_FORMA[g.f] || ''}. ${esc(g.d || '')}`) };
  box.onmouseover = dica; box.onfocusin = dica;
  btUiPlacas(st); btUiCmd(st, null)
}
function btStTags(F) { return (F.mch ? `<i class="btTg" style="--c:#ff7aa8" title="Marcha ${BT_MCHN[F.mch]}">M${F.mch}</i>` : '') + Object.keys(F.st).map(k => `<i class="btTg" style="--c:${BT_ST[k].cor}" title="${BT_ST[k].n}">${BT_ST[k].n.slice(0, 3).toUpperCase()}${k === 'fraco' && F.st.fraco > 1 ? '²' : ''}</i>`).join('') + (F.def ? `<i class="btTg" style="--c:#9ad8ff">DEF</i>` : '') + (F.carga ? `<i class="btTg alerta" style="--c:#ff3a2a">!</i>` : '') + (F.abis ? `<i class="btTg" style="--c:#7a8a9a">ABI</i>` : '') }
function btUiPlacas(st) {
  st.paineis = new WeakMap();
  const en = $('#btEn'), gr = $('#btGr'); if (!en || !gr) return;
  en.innerHTML = st.F.filter(F => (F.vl || F.lado) === 'B').map(F => `<div class="btPl" data-pl="${st.F.indexOf(F)}" id="btP${F.i}${F.lado}"><div class="btPh"><b>${esc(cut(F.n, 22))}</b><small>Nv ${F.lv}</small></div><div class="btBar"><i class="lag"></i><i class="hp"></i></div><div class="btTgs"></div></div>`).join('');
  gr.innerHTML = st.F.filter(F => (F.vl || F.lado) === 'A').map(F => `<div class="btRw${F.eu ? ' eu' : ''}" data-pl="${st.F.indexOf(F)}" id="btP${F.i}${F.lado}"><div class="btPh"><b>${esc(cut(F.n, 18))}</b><small>Nv ${F.lv}</small><span class="btTgs"></span></div><div class="btBar"><i class="lag"></i><i class="hp"></i></div><div class="btNum"><span class="v"></span>${F.eu&&F.golpes.some(g=>g.fruta)?'<span class="mrMana"></span>':''}${F.eu ? '<span class="btFo"></span>' : ''}</div></div>`).join('');
  btUiAtual(st)
}
function btUiAtual(st) {
  const paineis = st.paineis || (st.paineis = new WeakMap());
  for (const F of st.F) {
    let p = paineis.get(F);
    if (!p || !p.el.isConnected) {
      const el = $('#btP'+F.i+F.lado);
      if (!el) continue;
      const q = s => el.querySelector(s);
      p = {el,hp:q('.hp'),lag:q('.lag'),v:q('.v'),tg:q('.btTgs'),mana:q('.mrMana'),fo:q('.btFo')};
      paineis.set(F,p)
    }
    const flags=(F.down?1:0)|(st.ator===F?2:0)|(st.sel?.alvo===F?4:0)|(F.def?8:0)|(F.carga?16:0)|(F.abis?32:0);
    const tags=Object.keys(F.st).join(',')+'|'+F.st.fraco+'|'+F.mch;
    if (p.flags===flags && p.tags===tags && p.vida===F.hp && p.max===F.hp0 && p.ess===F.mana && p.folego===F.fo) continue;
    const {el,hp,lag,tg,v,mana,fo}=p, k=clamp(F.hp/F.hp0,0,1)*100;
    if (v && (p.vida!==F.hp || p.max!==F.hp0)) v.textContent=Math.ceil(F.hp)+'/'+F.hp0;
    p.flags=flags;p.tags=tags;p.vida=F.hp;p.max=F.hp0;p.ess=F.mana;p.folego=F.fo;
    if (hp.dataset.k !== String(k)) { hp.style.width = k + '%'; lag.style.width = k + '%'; hp.dataset.k = String(k); hp.className = 'hp' + (k < 25 ? ' low' : k < 55 ? ' mid' : '') }
    el.classList.toggle('caido', !!F.down); el.classList.toggle('vez', st.ator === F); el.classList.toggle('alvo', !!(st.sel && st.sel.alvo === F));
    const h = btStTags(F); if (tg.dataset.h !== h) { tg.innerHTML = h; tg.dataset.h = h }
    if(mana&&mana.dataset.v!==String(F.mana)){mana.dataset.v=F.mana;mana.textContent='Essência '+F.mana+'/4'}
    if (fo) { const h2 = Array.from({length: 4}, (_, j) => `<i class="${j < F.fo ? 'on' : ''}"></i>`).join(''); if (fo.dataset.h !== h2) { fo.innerHTML = h2; fo.dataset.h = h2 } } }
}
function btUiQuadro(st) {
  // mensagem que se escreve aos poucos
  const m = st.msg; if (m.n < m.txt.length) { m.n = Math.min(m.txt.length, m.n + 2); const el = $('#btMsgT'); if (el) { let s = m.txt.slice(0, m.n); const a = s.lastIndexOf('<'), b = s.lastIndexOf('>'); if (a > b) s = s.slice(0, a); el.innerHTML = s } }
  if ((st.uiT = (st.uiT || 0) + 1) % 3 === 0) btUiAtual(st)
}
function btMsg(st, h) { st.msg = {txt: h, n: 0} }
// o nome do golpe entra na tela, do lado de quem usou
function btFaixa(txt, cor, lado) { const f = $('#btFaixa'); if (!f) return; f.className = 'btFaixa'; void f.offsetWidth; f.textContent = txt; f.style.setProperty('--c', cor); f.className = 'btFaixa on ' + (lado === 'A' ? 'esq' : 'dir') }
// a descrição aparece na caixa de mensagem na hora (passar o dedo/mouse no golpe)
function btDica(st, h) { st.msg = {txt: h, n: h.length}; const el = $('#btMsgT'); if (el) el.innerHTML = h }
const BT_FORMA = {golpe: 'corpo a corpo', salto: 'salto', danca: 'corre cortando', iai: 'corte relâmpago', tiro: 'tiro', chuvaB: 'chuva de balas', disparo: 'à distância', voador: 'à distância', feixe: 'feixe', ceu: 'do céu', chuva: 'do céu', pilar: 'do chão', onda: 'pelo chão', nova: 'explosão', tornado: 'tornado', vortice: 'suga a vida', buff: 'em si mesmo', rei: 'pressão'};
function btGolpeInfo(g) { const el = g.el ? BT_EL[g.el].n : g.ferro ? 'ferro' : g.buff ? 'reforço' : 'físico'; return `${el}${g.area ? ' · todos' : ''}${g.hits > 1 ? ' · ' + g.hits + 'x' : ''}` }
// comandos: o menu está sempre à vista; enquanto os golpes acontecem ele fica apagado
function btUiCmd(st, sub) {
  const c = $('#btCmd'); if (!c) return; const me = st.me, liv = !!st.cmd;
  st.sub = liv ? sub : null;
  const B = (k, ico, txt, nota, dis, a, cls, sty) => `<button class="btC${cls ? ' ' + cls : ''}" data-c="${k}"${a != null ? ` data-a="${a}"` : ''}${dis || !liv ? ' disabled' : ''}${sty ? ` style="${sty}"` : ''}>${ico ? ic(ico) : ''}<span>${txt}</span>${nota ? `<small>${nota}</small>` : ''}</button>`;
  let h;
  if (liv && (sub === 'lutar' || sub === 'fruta')) {
    const fr = sub === 'fruta', zo = fr && btZoZ(me), L = me.golpes.map((g, i) => [g, i]).filter(([g]) => fr ? g.fruta && (!zo || g.zf === (me.zf || 0)) && (g.mch == null || g.mch === me.mch) : !g.fruta).sort(([x], [y]) => (y.mch || y.zf ? 1 : 0) - (x.mch || x.zf ? 1 : 0)), mc = fr && btMchTem(me), nN = L.filter(([g]) => btGolpeNormal(g)).length;
    h = `<div class="btHd">${fr ? 'Fruta' + (zo ? ' · forma ' + BT_ZOF[me.zf || 0] : me.mch ? ' · Marcha ' + BT_MCHN[me.mch] : '') : 'Golpes'} <span class="btFoH">${fr?'Essência':'Fôlego'} ${fr?me.mana:me.fo}/4 ${Array.from({length:4},(_,j)=>`<i class="${j<(fr?me.mana:me.fo)?'on':''}"></i>`).join('')}</span></div><div class="btGolp">` + L.map(([g, i]) => { const nao = btPodeGolpe(me, g), cor = g.el ? BT_EL[g.el].c[2] : g.ferro ? '#8a8aa0' : g.buff ? '#ff9a5a' : '#c9a86a';
      const pips = Array.from({length: Math.max(1, g.c || 0)}, () => `<i class="${g.c ? '' : 'z'}"></i>`).join('');
      return `<button class="btG${g.tag ? ' arma' : ''}" data-c="g" data-a="${i}"${nao ? ' disabled' : ''} style="--c:${cor}"><b>${esc(g.n)}</b><small>${g.tag ? `<i class="btEt">${esc(cut(g.tag, 22))}</i>` : ''}${nao || btGolpeInfo(g)}</small><em class="btPp${g.c ? '' : ' livre'}" title="${fr?'Essência':'Fôlego'}">${fr?'−'+Mare.cost(g):g.c?pips:'+1'}</em></button>` }).join('') + (zo ? btZoBotoes(me) : '') + (mc ? btMchBotoes(me) : '') +
      (fr ? '' : Array.from({length: Math.max(0, 4 - nN)}, () => `<button class="btG vazio" disabled><b>—</b><small>aprenda mais golpes</small></button>`).join('')) + `</div>`;
    if (!fr && me.rei) { const g = me.rei, nao = btPodeGolpe(me, g), nC = L.length + Math.max(0, 4 - nN), rows = Math.max(2, Math.ceil(nC / 2));
      h = h.replace('<div class="btGolp">', `<div class="btGolp comRei"><button class="btRei" data-c="rei"${nao ? ' disabled' : ''} style="grid-row:1 / span ${rows}" title="${esc(g.n)}: ${esc(g.d)}">${BT_OLHO}<b>Rei</b><em class="btPp">${'<i></i>'.repeat(g.c)}</em></button>`) }
    h += `` + B('volta', 'back', 'Voltar', '', 0, null, 'volta');
  } else if (liv && sub === 'item') { const rm = me.bag?.remedio || 0, pd = me.bag?.pedra || 0, comFr = btVivos(st, btOp(st)).filter(F => F.fr && !F.abis);
    h = `<div class="btHd">Item</div>` + B('rem', 'medkit', 'Remédio', `${rm} na bolsa · ${2-me.curas} usos`, !rm || me.hp >= me.hp0 || me.curas>=2) + B('abis', 'stone', 'Pedra Abissal', pd ? (comFr.length ? 'tira a força da fruta' : 'ninguém ali tem fruta') : 'não tem', !pd || !comFr.length) + B('volta', 'back', 'Voltar', '', 0, null, 'volta') }
  else if (liv && sub === 'alvo') h = `<div class="btHd">Em quem?</div>` + st.sel.ok.map(F => B('alvo', 'target', esc(cut(F.n, 18)), `${Math.ceil(F.hp)}/${F.hp0}`, 0, st.F.indexOf(F))).join('') + B('volta', 'back', 'Voltar', '', 0, null, 'volta');
  else if (st.fimR) h = '';
  else { const nF = me.golpes.filter(g => g.fruta).length, nL = me.golpes.length - nF;
    h = `<div class="btMenu${nF ? ' cf' : ''}">` + B('lutar', 'swords', 'Lutar', `${nL} golpes`, 0, null, 'm1') + (nF ? B('m_fruta', 'fruit', 'Fruta', me.abis ? 'pedra abissal' : Mare.info(me), 0, null, 'm5', `--c:${me.el && BT_EL[me.el] ? BT_EL[me.el].c[2] : '#b56cff'}`) : '') + B('m_item', 'chest', 'Item', '', 0, null, 'm2') + B('def', 'shield', 'Defender', '+1 fôlego', 0, null, 'm3') + B('fugir', 'boot', 'Fugir', '', 0, null, 'm4') + `</div>` }
  if(liv&&sub==='lutar'&&!me.golpes.some(g=>!g.fruta&&!g.rv&&g.f!=='buff'&&!g.c&&!btPodeGolpe(me,g)))
    h=h.replace('<div class="btGolp','<button class="btC" data-c="base">Ataque básico · +2 essência</button><div class="btGolp');
  if (c.dataset.h !== h) { c.innerHTML = h; c.dataset.h = h }
  c.classList.toggle('espera', !liv); if (c.parentElement) c.parentElement.classList.toggle('largo', liv && (sub === 'lutar' || sub === 'fruta'));
  if (liv) { const f = c.querySelector('button:not([disabled])'); if (f && matchMedia('(hover:hover)').matches) f.focus({preventScroll: true}) }
}
// esperar a escolha do jogador
function btEscolha(st) { const D=st.pv?.D;
  
  return new Promise((ok, no) => { st.cmd = {ok, no, k: null}; btUiCmd(st, null) }) }
function btPedeAlvo(st, acao, lado) { const ok = btVivos(st, lado || btOp(st)); if(!ok.length)return; if (ok.length === 1) { btConfirma(st, Object.assign(acao, {alvo: ok[0]})); return } st.sel = {acao, ok, alvo: ok[0]}; btMsg(st, 'Escolha o alvo: toque nele na tela ou na lista.'); btUiCmd(st, 'alvo') }
function btEscolheAlvo(st, F) { const s = st.sel; if(!st.cmd||!s||!s.ok.includes(F)||F.down||F.saiu)return; st.sel = null; btConfirma(st, Object.assign(s.acao, {alvo: F})) }
function btConfirma(st, a) { const c = st.cmd; if (!c) return; st.cmd = null; st.sel = null; btUiCmd(st, null); c.ok(a) }
function btClique(st, k, a) {
  if (k === 'fim') { tbFim(); return }
  if (!st.cmd) return; const me = st.me;
  if (k === 'volta') { st.sel = null; btMsg(st, `O que ${esc(me.n)} faz?`); btUiCmd(st, st.sub === 'alvo' && st.volta ? st.volta : null); st.volta = null; return }
  if (k === 'lutar') { btUiCmd(st, 'lutar'); btDica(st, me.fr?'Ataque físico ou de arma recupera 2 de essência.':'Escolha um golpe.'); return }
  if (k === 'm_fruta') { btUiCmd(st, 'fruta'); btDica(st, me.intervalo?'Use Lutar e ataque para reativar a fruta.':'Cada poder consome essência. Intercale com um ataque de Lutar (+2).'); return }
  if (k === 'm_item') { btUiCmd(st, 'item'); return }
  if(k==='base'){btPedeAlvo(st,{k:'atk',g:btBasico(me)});return}
  if (k === 'g') { const g = me.golpes[+a]; if (!g || btPodeGolpe(me, g)) return; st.volta = g.fruta ? 'fruta' : 'lutar';
    if (g.f === 'buff') btConfirma(st, {k: 'atk', g}); else if (g.area) btConfirma(st, {k: 'atk', g, alvo: btVivos(st, btOp(st))[0]}); else btPedeAlvo(st, {k: 'atk', g}); return }
  if (k === 'rei') { const g = me.rei; if (!g || btPodeGolpe(me, g)) return; st.volta = 'lutar'; btConfirma(st, {k: 'atk', g, alvo: btVivos(st, btOp(st))[0]}); return }
  if (k === 'zf') { if (me.abis || !btZoZ(me)||![0,1,2].includes(+a)||(me.zf||0)===+a) return; st.volta = 'fruta'; btConfirma(st, {k: 'zf', v: +a}); return }
  if (k === 'mc') { if (!btMchPode(me).includes(+a)) return; st.volta = 'fruta'; btConfirma(st, {k: 'mc', v: +a}); return }
  if (k === 'def') { btConfirma(st, {k: 'def'}); return }
  if (k === 'rem') { if(!(me.bag?.remedio>0)||me.hp>=me.hp0)return; btConfirma(st, {k: 'rem'}); return }
  if (k === 'abis') { const ok = btVivos(st, btOp(st)).filter(F => F.fr && !F.abis); if(!ok.length||!(me.bag?.pedra>0))return; st.volta = 'item'; if (ok.length === 1) btConfirma(st, {k: 'abis', alvo: ok[0]}); else { st.sel = {acao: {k: 'abis'}, ok, alvo: ok[0]}; btUiCmd(st, 'alvo') } return }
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
  const R0 = st.fimR; btUiAtual(st);
  // do ponto de vista de quem está nesta tela (no PvP, o chamado vê o resultado ao contrário)
  const R = st.flip ? Object.assign({}, R0, {won: R0.fug ? R0.fug === 'A' : !R0.won, fug: R0.fug ? (R0.fug === 'A' ? 'B' : 'A') : null}) : R0, op = btOp(st);
  const lado = R.won ? st.me.lado : op;
  if (!R.fug) { for (const F of btVivos(st, lado)) if (F.tipo === 'rig') btAnima(F, 'vitoria'); }
  btMsg(st, R.fug === 'A' ? `${esc(st.me.n)} saiu inteiro, mas a luta fica sem dono.` : R.fug === 'B' ? `<b class="ok">${esc(st.me.n)} venceu!</b> O outro lado fugiu.` : R.won ? (st.me.down ? `<b class="ok">O lado de ${esc(st.me.n)} venceu!</b> Caiu, mas os companheiros seguraram até o fim.` : `<b class="ok">${esc(st.me.n)} venceu!</b>`) : `<b class="no">${esc(btVivos(st, op)[0] ? btVivos(st, op)[0].n : st.F.find(F => F.lado === op).n)} venceu.</b>`);
  const c = $('#btCmd'); if (c) { c.classList.remove('espera'); c.dataset.h = 'fim'; c.innerHTML = `<button class="btC fim" data-c="fim">${ic(R.won ? 'star' : 'skull')}<span>Continuar</span></button>`; const b = c.querySelector('button'); if (b) b.focus({preventScroll: true}) }
}
// fechou no meio: o resto da luta corre sozinho, sem animação, com as mesmas contas
function btSimula(st) {
  for (const F of st.F) { F.anim = null; F.mv = null; F.x = F.hx; F.y = F.hy }
  let n = 0; while (!st.fimR && n++ < 120) {
    for (const F of st.F.filter(F => !F.down && !F.saiu).sort((a, b) => b.spd - a.spd)) { if (st.fimR) break;
      const a = F === st.A0 && !st.A0.down ? {k: 'atk', g: btBasico(F), alvo: btVivos(st, 'B')[0]} : btIA(st, F); if (!a || !a.alvo) { if (a && a.k === 'fugir') btAcaba(st, true, 'B'); continue }
      const g = a.g && !a.g.c && a.g.f !== 'buff' ? a.g : btBasico(F); const r = btCalc(st, F, a.alvo, g); if (!r.erro) { a.alvo.hp = Math.max(0, a.alvo.hp - r.d); if (a.alvo.hp <= 0) a.alvo.down = 1; btLog(st, F, a.alvo, r.d, g.n) } if (F.carga) F.carga = null; btChecaFim(st) }
    st.rd++; if (st.rd >= 40) btAcaba(st, btVidaLado(st, 'B') < btVidaLado(st, 'A'), null)
  }
  if (!st.fimR) btAcaba(st, btVidaLado(st, 'B') < btVidaLado(st, 'A'), null)
}
function tbFim(force) {
  const st = TB; if (!st) return;
  if (!st.fimR) { if (!force) return; if (st.pv && st.pv.sai) try { st.pv.sai(st) } catch (e) { } if(!st.pv)btSimula(st) }
  TB = null; st.morto = 1; cancelAnimationFrame(st.raf);
  for (const w of st.esp) w.no(BT_PARA); if (st.cmd) st.cmd.no(BT_PARA);
  if(st.pv&&!st.fimR){$('#modal').hidden=true;return}
  const R = st.fimR; if (!force) closeModal(); window.__xpl = Date.now();
  if (st.o.boss) P.hp = Math.max(1, Math.min(P.hp, R.a || 1));
  st.fim(R)
}
