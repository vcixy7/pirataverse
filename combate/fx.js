/* =====================================================================
   COMBATE POR TURNOS — EFEITOS VISUAIS
   Partículas num só vetor (nada de elemento HTML por faísca), efeitos
   que se desenham sozinhos até acabar, tremor de câmera, clarão e
   números de dano. Cada efeito recebe (g, t) e devolve se ainda vive.
   ===================================================================== */

function btFxNovo() { return {part: [], fx: [], shake: 0, shakeT: 0, flash: null, pausa: 0} }

// partícula: x,y em pixels de arte; v em px/ms; life em ms
function btPart(X, o) {
  if (X.part.length >= (innerWidth<600 ? 320 : 700)) return;
  X.part.push(Object.assign({vx: 0, vy: 0, g: 0, drag: 0, life: 600, t: 0, s: 1, a: 1}, o));
}
function btSolta(X, n, o, f) { for (let i = 0; i < n; i++) btPart(X, Object.assign({}, o, f(i))) }
function btTreme(X, forca, ms) { X.shake = Math.max(X.shake, forca); X.shakeT = Math.max(X.shakeT, ms || 220) }
function btClarao(X, cor, alfa, ms) { X.flash = {cor, a: alfa, t: 0, ms: ms || 160} }
const btRand = (a, b) => a + Math.random() * (b - a);

function btFxPasso(X, dt) {
  let keep=0;for (const p of X.part) { p.t += dt; p.vy += p.g * dt; if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt } p.x += p.vx * dt + (p.osc ? Math.sin(p.t / 400 + p.vy * 999) * .03 * dt : 0); p.y += p.vy * dt ; if(p.t<p.life)X.part[keep++]=p }
  X.part.length=keep;
  if (X.shakeT > 0) { X.shakeT -= dt; if (X.shakeT <= 0) X.shake = 0 }
  if (X.flash) { X.flash.t += dt; if (X.flash.t > X.flash.ms) X.flash = null }
  if (X.escuro) { const E = X.escuro; E.t += dt; E.a = E.de + (E.para - E.de) * Math.min(1, E.t / E.ms); if (E.t >= E.ms && E.para <= 0) X.escuro = null }
}
function btFxPart(g, X, fundo) {
  for (const p of X.part) { if (!!p.fundo !== !!fundo) continue; const k = 1 - p.t / p.life; let a = p.a * (p.fade === 0 ? 1 : Math.min(1, k * 1.6)); if (p.pisca) a *= .5 + .5 * Math.sin(p.t / 120);
    g.globalAlpha = Math.max(0, a); const s = p.enc ? Math.max(1, Math.round(p.s * k)) : p.s; g.fillStyle = p.cs ? p.cs[Math.min(p.cs.length - 1, Math.floor((1 - k) * p.cs.length))] : p.c; if (p.risco) g.fillRect(Math.round(p.x), Math.round(p.y), 1, 5); else if (p.w) g.fillRect(Math.round(p.x - p.w / 2), Math.round(p.y - s / 2), p.w, s); else g.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s) }
  g.globalAlpha = 1
}
// Uma animação com erro não deve prender o turno esperando o impacto.
function btFxDesenha(g, X, t, dt) {
  if (!X.fx.length) return;
  const list = X.fx; X.fx = [];
  for (const f of list) {
    f.t += dt;
    let alive = false;
    try { alive = f.d(g,f.t,f)!==false && f.t<(Number.isFinite(f.ms)&&f.ms>0?f.ms:99999) }
    catch (e) { console.warn('Efeito interrompido',e) }
    if(alive) X.fx.push(f);
    else if(f.fim){const done=f.fim; f.fim=null; done()}
  }
}
const btFx = (X, ms, d, o) => { const f = Object.assign({t: 0, ms, d}, o || {}); X.fx.push(f); return f };

/* ---------- efeitos ---------- */
// meia-lua de corte: grossa no meio, fina nas pontas, com miolo branco
function fxCorte(X, x, y, ang, raio, cor, dir) {
  dir = dir || 1;
  btFx(X, 260, (g, t) => { const k = t / 260, a0 = ang - 1.3 * dir, a1 = ang + 1.3 * dir, vis = Math.min(1, k * 4);
    for (let i = 0; i <= 26; i++) { const u = i / 26; if (u > vis) break; const a = a0 + (a1 - a0) * u, w = Math.sin(u * Math.PI) * (5 - k * 4), rr = raio * (1 + k * .15);
      for (let s = -w; s <= w; s++) { const px = x + Math.cos(a) * (rr + s), py = y + Math.sin(a) * (rr + s) * .8; g.globalAlpha = 1 - k; g.fillStyle = Math.abs(s) < w * .45 ? '#ffffff' : cor; g.fillRect(Math.round(px), Math.round(py), 2, 2) } }
    g.globalAlpha = 1 });
  btSolta(X, 10, {c: cor, life: 320, drag: .004, s: 2}, () => { const a = ang + btRand(-1, 1); return {x: x + Math.cos(a) * raio, y: y + Math.sin(a) * raio * .8, vx: Math.cos(a) * btRand(.05, .15), vy: Math.sin(a) * btRand(.05, .15)} });
}
// estrela de impacto: raios curtos, anel e faíscas
function fxImpacto(X, x, y, cor, grande) {
  const n = grande ? 10 : 7, R0 = grande ? 20 : 13;
  btFx(X, 200, (g, t) => { const k = t / 200; g.globalAlpha = 1 - k;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .3, r1 = R0 * (.3 + k * .6), r2 = R0 * (.7 + k * .8); btLine(g, x + Math.cos(a) * r1, y + Math.sin(a) * r1, x + Math.cos(a) * r2, y + Math.sin(a) * r2, i % 2 ? cor : '#ffffff') }
    if (k < .5) btDisc(g, x, y, (grande ? 7 : 5) * (1 - k * 2), '#ffffff'); g.globalAlpha = 1 });
  btSolta(X, grande ? 16 : 9, {c: cor, life: 420, g: .0005, s: 2}, () => { const a = btRand(0, 6.3), v = btRand(.06, grande ? .22 : .15); return {x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .05} });
}
// anel de choque no chão (achatado: o chão está em perspectiva)
function fxAnel(X, x, y, cor, rmax, ms) { btFx(X, ms || 380, (g, t, f) => { const k = t / f.ms, r = rmax * (.15 + k * .85); g.globalAlpha = 1 - k; for (let a = 0; a < 6.3; a += 1.5 / r) btRect(g, x + Math.cos(a) * r, y + Math.sin(a) * r * .32, 2, 1 + (k < .5 ? 1 : 0), cor); g.globalAlpha = 1 }) }
// explosão: bola de fogo que cresce, fumaça e pedaços
function fxExplosao(X, x, y, P) {
  btFx(X, 420, (g, t) => { const k = t / 420; const r = 6 + k * 22; for (let i = 0; i < P.length; i++) { const rr = r * (1 - i * .18); if (rr > 0 && k < .85) btDisc(g, x + btRand(-1, 1), y + btRand(-1, 1), rr * (1 - k * .5), P[P.length - 1 - i]) } });
  btSolta(X, 22, {cs: [P[0], P[1], P[2], P[3], '#5a4a4a', '#3a3030'], life: 700, drag: .003, g: -.00004, s: 3, enc: 1}, () => { const a = btRand(0, 6.3), v = btRand(.04, .2); return {x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7} });
  btTreme(X, 5, 260); btClarao(X, P[1], .25, 140);
}
// bala: risco de luz rápido
function fxBala(X, x0, y0, x1, y1, ms, fim) {
  ms=Number.isFinite(ms)?Math.max(1,ms):250;
  btFx(X, ms, (g, t) => { const k = Math.min(1, t / ms), x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, b = .08; btLine(g, x - (x1 - x0) * b, y - (y1 - y0) * b, x, y, '#fff2a0'); btRect(g, x - 1, y - 1, 2, 2, '#ffffff') }, {fim});
  // clarão da boca do cano
  btFx(X, 90, (g, t) => { const r = 5 * (1 - t / 90); btDisc(g, x0, y0, r + 2, '#ffb03a'); btDisc(g, x0, y0, r, '#fff6c2') });
  btSolta(X, 5, {c: '#a8a8a8', life: 500, s: 2, g: -.00008, drag: .003}, () => ({x: x0, y: y0, vx: btRand(-.02, .03), vy: btRand(-.04, 0)}));
}
// projétil de elemento: voa da mão até o alvo deixando rastro
function fxProjetil(X, el, x0, y0, x1, y1, ms, arco) {
  const P = BT_EL[el].c;
  btFx(X, ms, (g, t) => { const k = Math.min(1, t / ms), x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - (arco ? Math.sin(k * Math.PI) * 30 : 0);
    if (btK(el) === 'fogo') { btDisc(g, x, y, 7 + Math.sin(t / 30), P[3]); btDisc(g, x + 1, y - 1, 5, P[2]); btDisc(g, x + 2, y - 1, 3, P[1]); btRect(g, x + 2, y - 2, 2, 2, P[0]); btPart(X, {x: x - 4, y: y + btRand(-3, 3), vx: -.02, vy: -.02, cs: [P[1], P[2], P[3], '#4a3a3a'], life: 380, s: 3, enc: 1}) }
    else if (btK(el) === 'agua') { btDisc(g, x, y, 6, P[3]); btDisc(g, x - 1, y - 1, 4, P[2]); btRect(g, x - 2, y - 3, 2, 2, P[0]); btPart(X, {x, y, vx: btRand(-.03, .03), vy: btRand(-.02, .02), g: .0005, c: P[2], life: 400, s: 2}) }
    else if (btK(el) === 'vento') { for (let j = 0; j < 3; j++) { const a0 = -1.1 + j * .1; for (let i = 0; i < 12; i++) { const a = a0 + i * .18; btRect(g, x - 8 * j + Math.cos(a) * 10, y + Math.sin(a) * 12, 2, 1, j === 0 ? P[0] : P[2]) } } }
    else if (btK(el) === 'trevas') { const r = 8 + Math.sin(t / 50) * 2; btDisc(g, x, y, r + 2, P[2]); btDisc(g, x, y, r, P[4]); for (let i = 0; i < 6; i++) { const a = t / 90 + i; btRect(g, x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3), 2, 2, P[1]) } btPart(X, {x, y, cs: [P[1], P[2], P[3]], life: 500, s: 2, vx: btRand(-.01, .01), vy: btRand(-.01, .01)}) }
    else { btDisc(g, x, y, 5, P[2]); btDisc(g, x, y, 3, P[0]) }
  });
}
// feixe de luz: junta brilho na mão e liga até o alvo
function fxFeixe(X, el, x0, y0, x1, y1, ms) {
  const P = BT_EL[el].c;
  btFx(X, ms, (g, t) => { const k = t / ms; const ch = Math.min(1, k * 3), dur = k > .3 ? (k < .8 ? 1 : (1 - k) / .2) : 0;
    btDisc(g, x0, y0, 3 + ch * 5, P[2]); btDisc(g, x0, y0, 2 + ch * 3, P[0]);
    if (dur > 0) { const w = Math.max(1, Math.round((5 + Math.sin(t / 25) * 1.5) * dur)), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i < n; i += 1) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; btRect(g, x, y - w, 1, w * 2 + 1, P[2]); btRect(g, x, y - Math.ceil(w / 2), 1, Math.ceil(w / 2) * 2, P[0]) }
      if (Math.random() < .6) btPart(X, {x: x0 + (x1 - x0) * Math.random(), y: y0 + (y1 - y0) * Math.random(), vx: btRand(-.02, .02), vy: btRand(-.05, -.01), c: P[1], life: 400, s: 2}) }
  });
}
// relâmpago: cai do céu em zigue-zague, com galhos, e pisca a tela
function fxRaio(X, x, y, ms) {
  const P = BT_EL.raio.c; let pts = null, tk = -1;
  const novo = () => { pts = [[x + btRand(-30, 30), -4]]; while (pts[pts.length - 1][1] < y - 4) { const [px, py] = pts[pts.length - 1]; pts.push([px + btRand(-9, 9) + (x - px) * .25, py + btRand(8, 16)]) } pts.push([x, y]) };
  btFx(X, ms, (g, t) => { const s = Math.floor(t / 60); if (s !== tk) { tk = s; novo() } const k = t / ms; if (k > .75 && Math.random() < .5) return;
    for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i]; btLine(g, a - 1, b, c - 1, d, P[3]); btLine(g, a + 1, b, c + 1, d, P[3]); btLine(g, a, b, c, d, P[0]); if (i % 3 === 0) btLine(g, c, d, c + btRand(-14, 14), d + btRand(4, 12), P[2]) }
    btDisc(g, x, y, 6 + Math.sin(t / 20) * 2, P[2], 3) });
  btClarao(X, '#e8f6ff', .45, 120); btTreme(X, 4, 200);
  btSolta(X, 14, {c: P[1], life: 380, g: .0006, s: 2}, () => { const a = btRand(-3.1, 0); return {x, y, vx: Math.cos(a) * btRand(.05, .2), vy: Math.sin(a) * btRand(.05, .2)} });
}
// pontas que brotam do chão (gelo ou pedra) e quebram
function fxPontas(X, el, x, y, ms) {
  const P = BT_EL[el].c, L = []; for (let i = 0; i < 7; i++) L.push([x + (i - 3) * 7 + btRand(-2, 2), 10 + Math.random() * 18 + (3 - Math.abs(i - 3)) * 6]);
  btFx(X, ms, (g, t) => { const k = t / ms, cres = Math.min(1, k * 4), some = k > .7 ? (1 - k) / .3 : 1;
    for (const [px, h] of L) { const hh = Math.round(h * cres * some); for (let j = 0; j < hh; j++) { const w = Math.max(1, Math.round((1 - j / h) * 4)); btRect(g, px - w, y - j, w * 2, 1, j % 5 === 0 ? P[3] : P[2]); btRect(g, px - w, y - j, 1, 1, P[0]) } } }, {fim: () => btSolta(X, 18, {c: P[1], life: 500, g: .0007, s: 2}, () => ({x: x + btRand(-24, 24), y: y - btRand(0, 20), vx: btRand(-.08, .08), vy: btRand(-.18, -.04)}))});
  btTreme(X, btK(el) === 'terra' ? 6 : 3, 280);
}
// redemoinho escuro: anel que gira e afunda no alvo
function fxVortice(X, x, y, ms) {
  const P = BT_EL.trevas.c;
  btFx(X, ms, (g, t) => { const k = t / ms; for (let j = 0; j < 3; j++) { const r = (26 - j * 7) * (1 - k * .6); for (let i = 0; i < 18; i++) { const a = t / (90 - j * 20) + i / 18 * 6.28; btRect(g, x + Math.cos(a) * r, y + Math.sin(a) * r * .5, 2, 2, P[j + 1]) } } btDisc(g, x, y, 5 * (1 - k), P[4]) });
}
// garras: três riscos em sequência
function fxGarras(X, x, y, P, n) {
  for (let j = 0; j < (n || 3); j++) btFx(X, 300 + j * 90, (g, t) => { const tt = t - j * 90; if (tt < 0) return; const k = Math.min(1, tt / 120), f = tt > 160 ? 1 - (tt - 160) / 140 : 1; g.globalAlpha = Math.max(0, f);
    for (let i = 0; i < 3; i++) { const ox = x - 10 + i * 7 + j * 3, oy = y - 14; btLine(g, ox, oy, ox + 10 * k, oy + 26 * k, P[3]); btLine(g, ox + 1, oy, ox + 1 + 10 * k, oy + 26 * k, P[0]) } g.globalAlpha = 1 });
}
// mordida: duas mandíbulas que fecham
function fxMordida(X, x, y) { btFx(X, 300, (g, t) => { const k = Math.min(1, t / 140), f = t > 200 ? 1 - (t - 200) / 100 : 1; g.globalAlpha = Math.max(0, f); const ab = 16 * (1 - k);
  for (let i = 0; i < 5; i++) { const px = x - 12 + i * 6; btRect(g, px, y - 6 - ab, 4, 6, '#f4f1ea'); btRect(g, px + 1, y - 2 - ab, 2, 3, '#f4f1ea'); btRect(g, px, y + ab, 4, 6, '#f4f1ea'); btRect(g, px + 1, y - 2 + ab, 2, 3, '#f4f1ea') } g.globalAlpha = 1 }) }
// respingo: gotas que sobem e caem
function fxRespingo(X, x, y, P) { btSolta(X, 24, {c: P[2], life: 700, g: .0007, s: 2}, i => ({x: x + btRand(-6, 6), y, vx: btRand(-.1, .1), vy: btRand(-.25, -.06), c: i % 3 ? P[2] : P[0]})); fxAnel(X, x, y + 14, P[1], 26, 420) }
// rajada de vento: riscos atravessando
function fxRajada(X, x, y, P) { btFx(X, 380, (g, t) => { const k = t / 380; for (let i = 0; i < 6; i++) { const yy = y - 22 + i * 8, xx = x - 40 + k * 80 + (i % 2) * 10; btLine(g, xx, yy, xx + 18, yy - 2, i % 2 ? P[2] : P[0]) } }); btSolta(X, 12, {c: '#e8f0d0', life: 600, s: 2}, () => ({x: x + btRand(-20, 0), y: y + btRand(-20, 10), vx: btRand(.08, .18), vy: btRand(-.05, .05)})) }
// cura: cruzes verdes subindo
function fxCura(X, x, y) { btSolta(X, 12, {c: '#7aff8a', life: 900, s: 2, vy: -.04}, () => ({x: x + btRand(-12, 12), y: y + btRand(-30, 0), vx: 0})); btFx(X, 600, (g, t) => { const k = t / 600; g.globalAlpha = 1 - k; for (let i = 0; i < 4; i++) { const px = x - 12 + i * 8, py = y - 20 - k * 30 - (i % 2) * 6; btRect(g, px - 1, py - 3, 2, 6, '#7aff8a'); btRect(g, px - 3, py - 1, 6, 2, '#7aff8a') } g.globalAlpha = 1 }) }
// brilho de defesa em volta de quem se protege
function fxEscudo(X, F) { btFx(X, 700, (g, t) => { const k = t / 700, x = F.x, y = F.y - 46; g.globalAlpha = .7 * (1 - k); for (let a = 0; a < 6.3; a += .12) { const r = 30 + Math.sin(a * 6 + t / 60) * 1.5; btRect(g, x + Math.cos(a) * r * .8, y + Math.sin(a) * r, 2, 2, (Math.floor(a * 10) % 3) ? '#9ad8ff' : '#ffffff') } g.globalAlpha = 1 }) }
// aviso de golpe pesado vindo: "!" vermelho pulsando
function fxAviso(X, F) { btFx(X, 900, (g, t) => { const s = 2 + (Math.floor(t / 150) % 2); btTexto(g, '!', F.x, F.y - F.alt - 22 - Math.sin(t / 80) * 2, s, '#ff3a2a', '#1a0505') }) }

// número flutuante (dano, cura, aviso curto)
function fxNum(X, x, y, txt, cor, grande) { const vx = btRand(-.01, .01); btFx(X, 900, (g, t) => { const k = t / 900, sb = t < 160 ? Math.sin(t / 160 * Math.PI) * 6 : 0; g.globalAlpha = k > .7 ? (1 - k) / .3 : 1; btTexto(g, txt, x + vx * t, y - k * 18 - sb, grande ? 3 : 2, cor, '#120808'); g.globalAlpha = 1 }) }

// o efeito certo para cada golpe, no lugar certo
function btFxAlvo(X, fx, x, y, el, F) {
  const P = btPal(el);
  if (fx === 'corte') fxCorte(X, x, y, -.6, 16, '#d8e8ff', 1);
  else if (fx === 'corteX') { fxCorte(X, x, y, -.7, 20, '#d8e8ff', 1); setTimeout(() => fxCorte(X, x, y, .7 + Math.PI, 20, '#ffd8a0', -1), 90); btTreme(X, 4, 200) }
  else if (fx === 'impacto') fxImpacto(X, x, y, '#ffd8a0');
  else if (fx === 'tremor') { fxImpacto(X, x, y, P[2], 1); fxAnel(X, x, y + 34, P[1], 46) }
  else if (fx === 'bala') fxImpacto(X, x, y, '#fff2a0');
  else if (fx === 'explosao') fxExplosao(X, x, y, P);
  else if (fx === 'clarao') { fxImpacto(X, x, y, P[1], 1); btClarao(X, '#fffbe6', .5, 160); btSolta(X, 20, {c: P[1], life: 700, s: 2}, () => { const a = btRand(0, 6.3); return {x, y, vx: Math.cos(a) * .12, vy: Math.sin(a) * .12} }) }
  else if (fx === 'faisca') btSolta(X, 10, {c: P[0], life: 300, s: 1}, () => ({x: x + btRand(-10, 10), y: y + btRand(-20, 10), vx: btRand(-.1, .1), vy: btRand(-.1, .1)}));
  else if (fx === 'respingo') fxRespingo(X, x, y, P);
  else if (fx === 'rajada') fxRajada(X, x, y, P);
  else if (fx === 'cristal') fxImpacto(X, x, y, P[1]);
  else if (fx === 'vortice') fxVortice(X, x, y, 520);
  else if (fx === 'garras') fxGarras(X, x, y, P, typeof F === 'number' ? F : 2);
  else if (fx === 'mordida') { fxMordida(X, x, y); btTreme(X, 3, 160) }
  else if (fx === 'choque') { fxImpacto(X, x, y, P[2], 1); fxAnel(X, x, y + 30, P[1], 40); btTreme(X, 5, 240) }
  else if (fx === 'impactoG') { fxImpacto(X, x, y, '#ffd8a0', 1); btTreme(X, 3, 160) }
  else if (fx === 'estrelas') { fxImpacto(X, x, y - 6, '#ffd8a0'); fxEstrelas(X, x, y - 24) }
  else if (fx === 'furo') { fxImpacto(X, x, y, '#d8e8ff'); btFx(X, 200, (g, t) => { const k = t / 200; g.globalAlpha = 1 - k; btLine(g, x - 20 - k * 10, y, x + 24 + k * 20, y, '#ffffff'); btLine(g, x - 10, y - 1, x + 18 + k * 14, y - 1, '#a8c8ff'); g.globalAlpha = 1 }) }
  else if (fx === 'ferro') fxFerro(X, x, y);
  else if (fx === 'faiscaG') { fxImpacto(X, x, y, P[2], 1); for (let i = 0; i < 14; i++) btElPart(X, 'raio', x, y, 1); btClarao(X, '#e8f6ff', .3, 90) }
  if (el && BT_EL[el] && fx !== 'explosao' && fx !== 'respingo') for (let i = 0; i < 6; i++) btElPart(X, el, x + btRand(-6, 6), y + btRand(-6, 6), 1)
}

/* =====================================================================
   EFEITOS DOS GOLPES (uma forma por jeito de atacar; a cor vem do elemento)
   ===================================================================== */
const BT_PFERRO = ['#d8d8e8', '#8a8aa0', '#3a3a4a', '#1a1a22', '#0b0a10'];
const btPal = el => btK(el) === 'ferro' ? BT_PFERRO : (BT_EL[el] || BT_EL.fisico).c;
// partícula com a cara do elemento (fogo sobe, água cai, gelo estilhaça...)
function btElPart(X, el, x, y, forca) {
  const P = btPal(el), f = forca || 1;
  if (btK(el) === 'fogo') btPart(X, {x: x + btRand(-3, 3), y, vx: btRand(-.02, .02), vy: -btRand(.03, .08) * f, cs: [P[0], P[1], P[2], P[3], '#4a3a3a'], life: 520, s: 3, enc: 1});
  else if (btK(el) === 'agua') btPart(X, {x, y, vx: btRand(-.06, .06) * f, vy: -btRand(.02, .12) * f, g: .0006, c: Math.random() < .3 ? P[0] : P[2], life: 600, s: 2});
  else if (btK(el) === 'gelo') btPart(X, {x, y, vx: btRand(-.08, .08) * f, vy: -btRand(0, .1) * f, g: .0005, c: Math.random() < .4 ? P[0] : P[2], life: 650, s: 2});
  else if (btK(el) === 'raio') btPart(X, {x: x + btRand(-6, 6), y: y + btRand(-6, 6), vx: btRand(-.15, .15), vy: btRand(-.15, .15), c: Math.random() < .5 ? P[0] : P[2], life: 140, s: 1});
  else if (btK(el) === 'vento') btPart(X, {x, y, vx: btRand(.05, .16) * (Math.random() < .5 ? -1 : 1), vy: btRand(-.02, .02), c: P[Math.random() < .5 ? 0 : 2], life: 420, s: 1});
  else if (btK(el) === 'trevas') btPart(X, {x, y, vx: btRand(-.02, .02), vy: -btRand(.01, .04), cs: [P[1], P[2], P[3], P[4]], life: 800, s: 3, enc: 1});
  else if (btK(el) === 'terra') btPart(X, {x, y, vx: btRand(-.08, .08) * f, vy: -btRand(.05, .16) * f, g: .0008, c: Math.random() < .5 ? P[2] : P[3], life: 700, s: Math.random() < .3 ? 3 : 2});
  else if (btK(el) === 'luz') btPart(X, {x: x + btRand(-4, 4), y, vx: 0, vy: -btRand(.02, .06), c: P[Math.random() < .5 ? 0 : 2], life: 600, s: 1, pisca: 1});
  else btPart(X, {x, y, vx: btRand(-.06, .06) * f, vy: -btRand(.02, .08) * f, g: .0003, c: P[Math.random() < .5 ? 1 : 2], life: 500, s: 2});
}
// aura: o corpo pega fogo/brilha (carregando poder, buff, despertar)
function fxAura(X, F, el, ms, grande) {
  const P = btPal(el), n = grande ? 3 : 1;
  btFx(X, ms, (g, t) => { const k = t / ms, a = k < .15 ? k / .15 : k > .8 ? (1 - k) / .2 : 1;
    for (let i = 0; i < n * 2; i++) btElPart(X, el, F.x + btRand(-F.larg * .6, F.larg * .6), F.y - btRand(0, F.alt), .6);
    g.globalAlpha = .55 * a; const r = F.larg * (grande ? 1.1 : .8) + Math.sin(t / 70) * 2;
    for (let q = 0; q < 6.3; q += .09) btRect(g, F.x + Math.cos(q) * r, F.y + Math.sin(q) * r * .3, 2, 1, (Math.floor(q * 12 + t / 60) % 3) ? P[2] : P[0]);
    if (grande) { g.globalAlpha = .18 * a; btDisc(g, F.x, F.y - F.alt * .5, F.alt * .7, P[2], F.alt * .75) }
    g.globalAlpha = 1 });
}
// energia juntando na mão/corpo antes de soltar
function fxCarga(X, x, y, el, ms) {
  const P = btPal(el);
  btFx(X, ms, (g, t) => { const k = t / ms;
    if (Math.random() < .9) { const a = btRand(0, 6.3), r = btRand(40, 70); btPart(X, {x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * .7, vx: -Math.cos(a) * r / 380, vy: -Math.sin(a) * r * .7 / 380, c: P[Math.random() < .5 ? 0 : 2], life: 380, s: 2, fade: 0}) }
    btDisc(g, x, y, 2 + k * 8 + Math.sin(t / 40), P[2]); btDisc(g, x, y, 1 + k * 5, P[0]) });
}
// onda de choque que varre a arena a partir de alguém
function fxNova(X, x, y, el, ms) {
  const P = btPal(el); ms = ms || 700;
  btFx(X, ms, (g, t) => { const k = t / ms, r = 10 + k * 360;
    g.globalAlpha = 1 - k; for (let j = 0; j < 3; j++) { const rr = r - j * 7; if (rr < 4) continue; for (let a = 0; a < 6.3; a += 1.2 / rr) btRect(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr * .42, 3, 2, P[j]) }
    if (k < .25) { g.globalAlpha = (1 - k / .25) * .8; btDisc(g, x, y, 30 * (1 - k * 2), P[0], 24 * (1 - k * 2)) }
    g.globalAlpha = 1 });
  btClarao(X, P[1], .5, 200); btTreme(X, 8, 420);
  btSolta(X, 30, {life: 800, s: 2, drag: .002}, () => { const a = btRand(0, 6.3), v = btRand(.1, .3); return {x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .4, c: P[Math.floor(btRand(0, 3))]} });
}
// coluna que sobe do chão: chama, gêiser, luz, gelo, pedra, sombra
function fxPilar(X, el, x, y, ms, larg) {
  const P = btPal(el); ms = ms || 800; const W0 = larg || 12;
  if (btK(el) === 'gelo' || btK(el) === 'terra') { fxPontas(X, el, x, y, ms); return }
  btFx(X, ms, (g, t) => { const k = t / ms, cres = Math.min(1, k * 5), some = k > .65 ? (1 - k) / .35 : 1, H = 150 * cres;
    for (let j = 0; j < H; j += 2) { const yy = y - j, ond = Math.sin(j / 7 - t / 40) * 2 * (btK(el) === 'agua' || btK(el) === 'fogo' ? 1 : .3), w = Math.max(1, W0 * some * (btK(el) === 'fogo' ? (1 - j / 200) : 1) + ond);
      btRect(g, x - w, yy, w * 2, 2, P[3]); btRect(g, x - w * .65, yy, w * 1.3, 2, P[2]); btRect(g, x - w * .3, yy, w * .6, 2, P[0]) }
    if (k < .2) fxBase(g, x, y, P, k);
    if (Math.random() < .8) btElPart(X, el, x + btRand(-W0, W0), y - btRand(0, H), 1) });
  btTreme(X, 5, 300);
  function fxBase(g, x2, y2, P2, k) { for (let a = 0; a < 6.3; a += .2) btRect(g, x2 + Math.cos(a) * (W0 + 10) * (1 + k * 3), y2 + Math.sin(a) * 4 * (1 + k * 3), 2, 1, P2[1]) }
}
// chuva de poder caindo em vários pontos
function fxChuva(X, el, alvos, ms) {
  const P = btPal(el), L = []; ms = ms || 1000;
  for (let i = 0; i < 26; i++) { const T = alvos[i % alvos.length]; L.push({x: T.x + btRand(-26, 26), y: T.y + btRand(-8, 4), t0: btRand(0, ms * .6), ok: 0}) }
  btFx(X, ms + 300, (g, t) => { for (const q of L) { const u = (t - q.t0) / 260; if (u < 0) continue;
      if (u < 1) { const x = q.x - 40 * (1 - u), y = q.y - 220 * (1 - u); if (btK(el) === 'fogo') { btDisc(g, x, y, 4, P[3]); btDisc(g, x + 1, y - 1, 2, P[1]); btLine(g, x - 10, y - 26, x, y, P[2]) } else if (btK(el) === 'gelo') { btLine(g, x - 4, y - 12, x, y, P[0]); btLine(g, x - 3, y - 12, x + 1, y, P[2]) } else if (btK(el) === 'luz') { btLine(g, x - 6, y - 30, x, y, P[0]); btRect(g, x - 1, y - 1, 3, 3, P[1]) } else if (btK(el) === 'agua') { btLine(g, x - 3, y - 10, x, y, P[2]); btRect(g, x, y, 2, 2, P[0]) } else if (btK(el) === 'trevas') { btDisc(g, x, y, 3, P[3]); btRect(g, x - 1, y - 1, 2, 2, P[1]) } else if (btK(el) === 'terra') { btDisc(g, x, y, 4, P[3]); btRect(g, x - 2, y - 2, 3, 2, P[1]) } else { btDisc(g, x, y, 3, P[2]); btRect(g, x, y, 1, 1, P[0]) } }
      else if (!q.ok) { q.ok = 1; for (let j = 0; j < 4; j++) btElPart(X, el, q.x, q.y, .8); fxImpacto(X, q.x, q.y, P[1]) } } });
}
// onda que corre pelo chão (parede de fogo, maremoto, trilha de gelo, rachadura, corte de vento)
function fxOnda(X, el, x0, dir, y, v, ms) {
  const P = btPal(el);
  btFx(X, ms, (g, t) => { const fx = x0 + dir * v * t, k = t / ms, a = k > .8 ? (1 - k) / .2 : 1; g.globalAlpha = a;
    if (btK(el) === 'agua') { for (let i = 0; i < 40; i++) { const xx = fx - dir * i, h = 46 * Math.exp(-i / 14) * (1 + Math.sin(i / 3 - t / 60) * .1); btRect(g, xx, y - h, 1, h, i < 3 ? P[0] : P[2 + (i % 2)]); if (i < 6) btRect(g, xx + dir * 2, y - h - 2, 1, 3, P[0]) } btElPart(X, el, fx, y - 40, 1.2) }
    else if (btK(el) === 'fogo') { for (let i = 0; i < 60; i += 2) { const xx = fx - dir * i, h = (26 + Math.sin(i * .7 + t / 30) * 8) * (1 - i / 70); btRect(g, xx, y - h, 2, h, P[3]); btRect(g, xx, y - h * .7, 2, h * .7, P[2]); btRect(g, xx, y - h * .35, 2, h * .35, P[1]) } btElPart(X, el, fx, y - 20, 1) }
    else if (btK(el) === 'gelo' || btK(el) === 'terra') { for (let i = 0; i < Math.abs(fx - x0); i += 9) { const xx = x0 + dir * i, h = 10 + ((i * 7) % 13); for (let j = 0; j < h; j++) { const w = Math.max(1, Math.round((1 - j / h) * 3)); btRect(g, xx - w, y - j, w * 2, 1, j % 4 ? P[2] : P[3]) } } btElPart(X, el, fx, y - 4, 1.2) }
    else if (btK(el) === 'vento') { for (let j = 0; j < 4; j++) { const yy = y - 10 - j * 12; for (let i = 0; i < 26; i++) btRect(g, fx - dir * i * 2, yy + Math.sin(i / 4 + j) * 3, 2, 1, i < 4 ? P[0] : P[2]) } }
    else if (btK(el) === 'trevas') { for (let i = 0; i < 70; i++) { const xx = fx - dir * i, h = 18 * (1 - i / 70) + Math.sin(i / 4 + t / 50) * 4; btRect(g, xx, y - h, 1, h, i % 3 ? P[3] : P[2]) } btElPart(X, el, fx, y - 10, 1) }
    else { for (let i = 0; i < 30; i++) { const xx = fx - dir * i, h = 20 * (1 - i / 30); btRect(g, xx, y - h, 1, 2, P[1 + (i % 2)]) } btElPart(X, el, fx, y - 6, 1) }
    g.globalAlpha = 1 });
  btTreme(X, 4, ms * .8);
}
// tornado: nasce em quem lança, corre até o alvo e gira em volta dele
function fxTornado(X, el, x0, y0, x1, y1, ms) {
  const P = btPal(el);
  btFx(X, ms, (g, t) => { const k = t / ms, u = Math.min(1, k / .4), x = x0 + (x1 - x0) * btEase(u), y = y0 + (y1 - y0) * u, a = k > .85 ? (1 - k) / .15 : 1; g.globalAlpha = a;
    for (let j = 0; j < 70; j += 2) { const r = 6 + j * .32, q = t / 45 + j * .35; btRect(g, x + Math.cos(q) * r, y - j, 3, 2, (j / 2) % 3 ? P[2] : P[0]); btRect(g, x - Math.cos(q) * r * .8, y - j, 2, 1, P[3]) }
    if (Math.random() < .6) btElPart(X, el, x + btRand(-14, 14), y - btRand(0, 60), 1); g.globalAlpha = 1 });
}
// meia-lua que voa (corte voador, lâmina de vento)
function fxMeiaLua(X, x0, y0, x1, y1, ms, P, fim) {
  btFx(X, ms, (g, t) => { const k = Math.min(1, t / ms), x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, ang = Math.atan2(y1 - y0, x1 - x0);
    for (let i = 0; i <= 18; i++) { const u = i / 18, a = ang - 1.3 + 2.6 * u, w = Math.sin(u * Math.PI) * 4, r = 14;
      for (let s = -w; s <= w; s++) btRect(g, x + Math.cos(a) * (r + s) - Math.cos(ang) * 10, y + Math.sin(a) * (r + s), 2, 2, Math.abs(s) < w * .4 ? '#ffffff' : P[2]) }
    btLine(g, x - Math.cos(ang) * 40, y - Math.sin(ang) * 40, x - Math.cos(ang) * 14, y, P[1]) }, {fim});
}
// risco de velocidade (quem passa voando)
function fxRisco(X, x0, y0, x1, y1, cor, ms) { ms = ms || 260; btFx(X, ms, (g, t) => { const k = t / ms; g.globalAlpha = 1 - k; for (let j = -2; j <= 2; j++) btLine(g, x0, y0 + j * 6, x1, y1 + j * 6, j ? cor : '#ffffff'); g.globalAlpha = 1 }) }
// poder sendo sugado do alvo pra quem atacou
function fxDreno(X, x0, y0, x1, y1, el, ms) {
  const P = btPal(el); btFx(X, ms, () => { if (Math.random() < .8) { const vx = (x1 - x0) / 500, vy = (y1 - y0) / 500; btPart(X, {x: x0 + btRand(-8, 8), y: y0 + btRand(-8, 8), vx, vy: vy - .03, g: .00012, c: P[Math.random() < .5 ? 1 : 2], life: 520, s: 2}) } });
}
// Vontade do Rei: anéis escuros e vermelhos que cobrem tudo
function fxRei(X, x, y, ms) {
  btFx(X, ms, (g, t) => { const k = t / ms; for (let j = 0; j < 4; j++) { const kk = (k * 1.6 - j * .18); if (kk < 0 || kk > 1) continue; const r = 20 + kk * 380; g.globalAlpha = (1 - kk) * .9; for (let a = 0; a < 6.3; a += 1.5 / r) btRect(g, x + Math.cos(a) * r, y + Math.sin(a) * r * .55, 3, 3, j % 2 ? '#e5391b' : '#1a0505') } g.globalAlpha = 1 });
  btClarao(X, '#2a0000', .55, 500); btTreme(X, 6, 600);
}
// choque de Reis: as duas vontades se encontram no meio; raios pretos e vermelhos estalam entre os dois
function fxChoqueRei(X, ax, ay, bx, by, ms) {
  const mx = (ax + bx) / 2, my = (ay + by) / 2; let pts = null, tk = -1;
  const novo = () => { pts = []; for (let j = 0; j < 3; j++) { const L = [[ax, ay]]; for (let i = 1; i < 9; i++) { const k = i / 9; L.push([ax + (bx - ax) * k + btRand(-6, 6), ay + (by - ay) * k + btRand(-18, 18)]) } L.push([bx, by]); pts.push(L) } };
  btFx(X, ms, (g, t) => { const k = t / ms, s = Math.floor(t / 70); if (s !== tk) { tk = s; novo() }
    for (const [x, y, c] of [[ax, ay, '#1a0505'], [bx, by, '#e5391b']]) for (let j = 0; j < 3; j++) { const kk = ((t / 500) + j / 3) % 1, r = 12 + kk * 70; g.globalAlpha = (1 - kk) * .8 * (1 - k * .5); for (let a = 0; a < 6.3; a += 1.5 / r) btRect(g, x + Math.cos(a) * r, y + Math.sin(a) * r * .6, 2, 2, j % 2 ? c : '#5a0a0a') }
    g.globalAlpha = k > .8 && Math.random() < .5 ? 0 : 1;
    pts.forEach((L, j) => { for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, d] = L[i]; btLine(g, a, b + 1, c, d + 1, '#000000'); btLine(g, a, b, c, d, j ? '#e5391b' : '#1a0505') } });
    const r = 9 + Math.sin(t / 30) * 3 + k * 6; btDisc(g, mx, my, r + 4, '#e5391b', 2); btDisc(g, mx, my, r, '#0a0000', 2); g.globalAlpha = 1 });
  btClarao(X, '#2a0000', .6, 700); btTreme(X, 8, ms * .8);
  btSolta(X, 26, {c: '#e5391b', life: 700, g: .0002, s: 2}, () => { const a = btRand(0, 6.3); return {x: mx, y: my, vx: Math.cos(a) * btRand(.05, .25), vy: Math.sin(a) * btRand(.05, .2)} });
}
// o fundo escurece (despertar, golpe final): só os lutadores e o poder ficam claros
function fxEscuro(X, alvo, ms) { X.escuro = {de: X.escuro ? X.escuro.a : 0, para: alvo, a: X.escuro ? X.escuro.a : 0, t: 0, ms: ms || 400} }
// estrelinhas girando em volta da cabeça (tonto)
function fxEstrelas(X, x, y) { btFx(X, 900, (g, t) => { for (let i = 0; i < 3; i++) { const a = t / 140 + i * 2.1; btTexto(g, '+', x + Math.cos(a) * 12, y + Math.sin(a) * 4, 1, '#ffd23a', '#3a2a00') } }) }
// punho de ferro: risco negro com faíscas vermelhas
function fxFerro(X, x, y) { fxImpacto(X, x, y, '#1a1a22', 1); btFx(X, 320, (g, t) => { const k = t / 320; g.globalAlpha = 1 - k; for (let i = 0; i < 6; i++) { const a = i * 1.05 + .2; let px = x, py = y; for (let s = 0; s < 6; s++) { const nx = px + Math.cos(a + btRand(-.5, .5)) * 5, ny = py + Math.sin(a + btRand(-.5, .5)) * 5; btLine(g, px, py, nx, ny, s % 2 ? '#e5391b' : '#0b0a10'); px = nx; py = ny } } g.globalAlpha = 1 }); btTreme(X, 6, 260) }
