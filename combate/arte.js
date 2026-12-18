/* =====================================================================
   COMBATE POR TURNOS — ARTE
   Pixel art feita em código: o lutador é montado com o retrato do
   pirata (cabeça) e um corpo articulado (tronco, braços, pernas e arma)
   que muda de pose a cada quadro. Também pinta os cenários e a fonte
   pixelada dos números. Nada aqui sabe de regras de luta.
   ===================================================================== */

const btCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c };
const btMix = (a, b, t) => { const p = x => [parseInt(x.slice(1, 3), 16), parseInt(x.slice(3, 5), 16), parseInt(x.slice(5, 7), 16)]; const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('') };
const btSh = (c, k) => { try { return dkc(c, k) } catch (e) { return c } };
const BT_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const btBy = (x, y) => (BT_BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
// gerador com semente (cenário igual pra mesma ilha)
function btRnd(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000 } }

/* ---------- traços de pixel ---------- */
function btRect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h) }
// segmento grosso: sombra de um lado e cor por cima (dá volume ao braço e à perna)
function btSeg(g, x0, y0, x1, y1, w, c, cs) {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), h = w / 2;
  if (cs) { g.fillStyle = cs; for (let i = 0; i <= n; i++) { const t = i / n; g.fillRect(Math.round(x0 + (x1 - x0) * t - h) + 1, Math.round(y0 + (y1 - y0) * t - h), w, w) } }
  g.fillStyle = c; for (let i = 0; i <= n; i++) { const t = i / n; g.fillRect(Math.round(x0 + (x1 - x0) * t - h), Math.round(y0 + (y1 - y0) * t - h), w - (cs ? 1 : 0), w) }
}
// linha fina de 1 pixel
function btLine(g, x0, y0, x1, y1, c) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); g.fillStyle = c; for (let i = 0; i <= n; i++) { const t = i / n; g.fillRect(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), 1, 1) } }
// disco cheio, feito de linhas (sem borda borrada)
function btDisc(g, cx, cy, r, c, ry) { ry = ry == null ? r : ry; g.fillStyle = c; for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) { const k = 1 - (y * y) / (ry * ry); if (k < 0) continue; const w = Math.round(r * Math.sqrt(k)); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1) } }
// contorno escuro de 1 pixel em volta do desenho (o que deixa o sprite "recortado")
function btOutline(src, col) {
  const s = btCanvas(src.width, src.height), sg = s.getContext('2d'); sg.drawImage(src, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = col; sg.fillRect(0, 0, s.width, s.height);
  const c = btCanvas(src.width, src.height), g = c.getContext('2d'); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(s, dx, dy); g.drawImage(src, 0, 0); return c
}
// silhueta de uma cor (piscar branco ao levar golpe, sombra no chão)
function btSil(src, col) { const s = btCanvas(src.width, src.height), g = s.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, s.width, s.height); return s }

/* ---------- cabeça: o próprio retrato do pirata, sem fundo e sem ombros ---------- */
const BT_CAB = new Map();
function btCabeca(L) {
  if (window.pirateHead) return Promise.resolve(window.pirateHead(L));
  const key = JSON.stringify(L); if (BT_CAB.has(key)) return BT_CAB.get(key);
  const pr = new Promise(ok => {
    let v = avatar(L, 48).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    v = v.replace(/<rect width="48" height="48" fill="url\(#[^)]+\)"\/>/, '').replace(/<rect [^>]*fill="rgba\((4,14,30,\.28|255,230,160,\.35)\)"\/>/g, '').replace(/<rect x="0" y="33" width="48" height="1" fill="rgba\(255,255,255,\.12\)"\/>/, '');
    const im = new Image(); const c = btCanvas(48, 35);
    im.onload = () => { const t = btCanvas(48, 48); t.getContext('2d').drawImage(im, 0, 0, 48, 48); c.getContext('2d').drawImage(t, 0, 0, 48, 35, 0, 0, 48, 35); ok(c) };
    im.onerror = () => ok(c);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(v);
  });
  BT_CAB.set(key, pr); if (BT_CAB.size > 60) BT_CAB.delete(BT_CAB.keys().next().value); return pr
}
// cabeça da luta: o mesmo pirata do retrato, mas de três-quartos, olhando pro mesmo lado que o corpo (direita)
const BT_CABL = new Map();
function btCabLado(L0) {
  if (window.pirateHead) return window.pirateHead(L0);
  const L = (typeof lkFx === 'function' ? lkFx(L0) : L0) || {}, key = JSON.stringify(L); if (BT_CABL.has(key)) return BT_CABL.get(key);
  const c = btCanvas(48, 35), g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h) }, rows = (sp, col) => { for (const [y, a, b] of sp) R(a, y, b - a + 1, 1, col) };
  const sk = SKIN[L.skin] || SKIN[2], sk2 = btSh(sk, .86), sk3 = btSh(sk, .72), hr = HAIR[L.hair] || HAIR[0], hr2 = btSh(hr, .72), hr3 = btSh(hr, 1.25);
  const hc = L.hatC || '#8b5a2b', hc2 = btSh(hc, .72), hc3 = btSh(hc, 1.22), hs = L.hs != null ? L.hs : (L.g === 'f' ? 1 : 0), h = L.hat, dk = '#2a1a10';
  // atrás de tudo: cabelo comprido, rabo de cavalo, black power
  if (hs === 1) { R(9, 13, 9, 22, hr2); R(10, 13, 7, 21, hr); R(11, 15, 2, 16, hr3) }
  if (hs === 2) { R(4, 16, 5, 14, hr); R(5, 17, 2, 11, hr3); R(4, 29, 4, 2, hr2); R(8, 14, 4, 4, '#c0392b'); R(8, 17, 4, 1, btSh('#c0392b', .7)) }
  if (hs === 5) for (let y = 1; y < 27; y++) { const w = Math.sqrt(Math.max(0, 169 - (y - 12) * (y - 12))); if (!w) continue; const a = Math.round(22 - w - 1), b = y < 15 ? Math.round(22 + w + 1) : Math.min(Math.round(22 + w), 18); if (b >= a) R(a, y, b - a + 1, 1, hr) }
  // pescoço e cabeça (a nuca à esquerda, o nariz à direita)
  R(19, 27, 8, 8, sk); R(19, 28, 8, 2, sk3); R(19, 27, 2, 8, sk2);
  rows([[9, 18, 29], [10, 15, 32], [11, 14, 33], [12, 13, 34], [13, 13, 34], [14, 13, 34], [15, 13, 34], [16, 13, 34], [17, 13, 34], [18, 13, 34], [19, 13, 34], [20, 13, 34], [21, 13, 35], [22, 13, 36], [23, 13, 35], [24, 14, 34], [25, 14, 34], [26, 15, 34], [27, 16, 33], [28, 17, 32], [29, 19, 31], [30, 21, 29]], sk);
  R(13, 14, 2, 11, sk2); R(14, 25, 2, 2, sk2); R(17, 28, 4, 1, sk2); R(19, 29, 3, 1, sk2); R(29, 30, 1, 1, sk2);
  // orelha
  R(17, 18, 4, 6, sk); R(17, 18, 1, 6, sk2); R(18, 19, 2, 4, sk2); R(19, 20, 1, 2, sk3);
  // olhos (os dois olham pra direita), sobrancelhas, nariz e boca
  R(25, 19, 4, 3, '#f4f1ea'); R(27, 19, 2, 3, dk); R(27, 19, 1, 1, '#ffffff'); R(25, 22, 4, 1, sk2);
  R(32, 19, 2, 3, '#f4f1ea'); R(33, 19, 1, 3, dk); R(32, 22, 2, 1, sk2);
  R(24, 17, 5, 1, hs === 4 ? sk3 : hr2); R(31, 17, 3, 1, hs === 4 ? sk3 : hr2);
  R(34, 21, 1, 2, sk3); R(33, 23, 3, 1, sk2);
  R(26, 24, 3, 1, 'rgba(230,110,110,.35)');
  R(29, 26, 4, 1, '#7a2e2a'); R(33, 25, 1, 1, '#7a2e2a'); R(30, 27, 3, 1, sk2);
  // cabelo por cima (cobre a nuca, deixa a orelha e o rosto)
  if (hs === 0 || hs === 1 || hs === 2 || hs === 6) {
    rows([[8, 18, 29], [9, 15, 32], [10, 13, 34], [11, 12, 35], [12, 11, 35], [13, 11, 33], [14, 11, 31], [15, 11, 24], [16, 11, 22], [17, 11, 21], [18, 11, 16], [19, 11, 16], [20, 11, 16], [21, 11, 16], [22, 12, 16], [23, 12, 16], [24, 13, 16]], hr);
    R(26, 15, 3, 1, hr); R(30, 15, 3, 1, hr); R(33, 14, 2, 2, hr); R(21, 16, 2, 4, hr);
    R(11, 14, 2, 10, hr2); R(12, 24, 4, 1, hr2); R(18, 9, 8, 1, hr3); R(15, 10, 5, 1, hr3); R(28, 10, 4, 1, hr3);
    if (hs === 1) { R(11, 18, 6, 13, hr); R(12, 20, 2, 9, hr3) }
    if (hs === 6) { R(12, 3, 8, 6, hr); R(13, 2, 6, 1, hr); R(14, 4, 3, 1, hr3); R(12, 8, 8, 1, hr2) }
  }
  if (hs === 3) { R(13, 11, 21, 4, sk2); R(14, 5, 18, 7, hr); R(16, 4, 14, 1, hr); R(18, 3, 9, 1, hr); R(17, 5, 11, 2, hr3); R(14, 11, 18, 1, hr2) }
  if (hs === 4) { R(25, 10, 5, 1, btSh(sk, 1.25)); R(28, 11, 3, 1, btSh(sk, 1.15)) }
  if (hs === 5) { for (let y = 1; y < 16; y++) { const w = Math.sqrt(Math.max(0, 169 - (y - 12) * (y - 12))); const a = Math.round(22 - w - 1), b = Math.round(Math.min(22 + w + 1, y < 13 ? 40 : 30 - (y - 13) * 3)); if (b >= a) R(a, y, b - a + 1, 1, hr) } for (let k = 0; k < 16; k++) R(10 + ((k * 7) % 25), 3 + ((k * 5) % 19), 1, 1, hr2); for (let k = 0; k < 6; k++) R(16 + k * 3, 3 + (k % 2), 2, 1, hr3) }
  // marcas
  for (const m of [L.mark, L.mark2].filter((v, k, a) => v && v !== 'nada' && a.indexOf(v) === k)) {
    if (m === 'barba') { rows([[24, 21, 23], [25, 21, 34], [26, 20, 34], [27, 18, 33], [28, 18, 32], [29, 19, 31], [30, 20, 29], [31, 22, 27]], hr); R(29, 26, 4, 1, '#7a2e2a'); R(28, 25, 6, 1, hr2); for (let k = 0; k < 5; k++) R(20 + k * 3, 29 + (k % 2), 1, 1, hr2) }
    if (m === 'bigode') { R(28, 24, 7, 2, hr); R(27, 25, 1, 2, hr); R(29, 24, 5, 1, hr3) }
    if (m === 'tapaolho') { R(24, 18, 6, 5, '#111111'); R(25, 19, 4, 3, '#2a2a2a'); btLine(g, 12, 14, 23, 18, '#111111'); R(30, 17, 5, 1, '#111111') }
    if (m === 'cicatriz') { for (let k = 0; k < 7; k++) R(23 + k, 16 + k, 1, 1, '#9b3b2b'); R(26, 19, 1, 1, '#c86a5a') }
    if (m === 'brinco') { R(18, 24, 2, 3, '#ffcf3a'); R(18, 25, 1, 1, '#b88a10') }
    if (m === 'corte') { for (let k = 0; k < 5; k++) { R(21 + k, 22 + k, 1, 1, '#9b3b2b'); R(25 - k, 22 + k, 1, 1, '#9b3b2b') } }
    if (m === 'sardas') for (const [x, y] of [[25, 23], [27, 24], [26, 25], [31, 23], [32, 24], [30, 21]]) R(x, y, 1, 1, btSh(sk, .62))
  }
  // chapéu
  if (h === 'couro') { R(5, 11, 38, 3, hc2); R(4, 10, 4, 2, hc); R(40, 10, 4, 2, hc); R(7, 11, 34, 2, hc); R(13, 3, 22, 9, hc); R(14, 2, 20, 1, hc); R(13, 9, 22, 2, hc2); R(14, 3, 6, 2, hc3); R(24, 4, 6, 4, '#f4f1ea'); R(25, 5, 1, 1, '#111'); R(28, 5, 1, 1, '#111'); R(25, 8, 4, 1, '#f4f1ea') }
  if (h === 'jangadeiro') { rows([[2, 23, 24], [3, 22, 25], [4, 21, 26], [5, 20, 27], [6, 18, 29], [7, 17, 30], [8, 15, 32], [9, 13, 34], [10, 11, 36], [11, 8, 39], [12, 5, 42], [13, 3, 44]], hc); rows([[6, 23, 25], [8, 22, 26], [10, 20, 28], [12, 18, 30]], hc3); R(12, 12, 24, 1, hc2); for (let k = 0; k < 6; k++) R(9 + k * 6, 13, 1, 1, hc2) }
  if (h === 'bandana') { R(11, 8, 24, 7, hc); R(12, 7, 22, 1, hc); R(11, 14, 24, 1, hc2); for (let k = 0; k < 5; k++) R(15 + k * 4, 9 + (k % 2) * 2, 2, 2, '#f4f1ea'); R(7, 11, 5, 4, hc); R(5, 14, 3, 6, hc2); R(7, 15, 2, 6, hc) }
  if (h === 'tricorne') { R(6, 9, 36, 5, hc); R(4, 7, 6, 4, hc); R(38, 7, 6, 4, hc); R(16, 4, 16, 6, hc); R(18, 3, 12, 1, hc); R(6, 13, 36, 1, '#ffcf3a'); R(4, 7, 6, 1, '#ffcf3a'); R(38, 7, 6, 1, '#ffcf3a'); R(18, 5, 6, 2, hc3); R(25, 9, 4, 3, '#f4f1ea') }
  if (h === 'bone') { R(12, 5, 21, 10, hc); R(13, 4, 19, 1, hc); R(12, 13, 21, 2, hc2); R(30, 13, 12, 2, hc2); R(31, 12, 10, 1, hc); R(23, 6, 5, 4, '#f4f1ea'); R(14, 6, 5, 2, hc3) }
  if (h === 'turbante') { R(11, 4, 25, 11, hc); R(12, 3, 23, 1, hc); R(11, 14, 25, 1, hc2); for (let k = 0; k < 4; k++) R(12 + k * 5, 5 + k * 2, 7, 1, hc2); R(13, 5, 6, 2, hc3); R(27, 8, 4, 4, '#ffcf3a'); R(28, 9, 2, 2, '#c0392b') }
  if (h === 'palha') { const st2 = btSh(hc, .78), st3 = btSh(hc, 1.15); rows([[3, 18, 29], [4, 16, 31], [5, 15, 32], [6, 15, 32], [7, 14, 33], [8, 14, 33], [9, 14, 33]], hc); R(14, 9, 20, 3, L.hb || '#8b5a2b'); rows([[12, 4, 43], [13, 3, 44]], hc); R(5, 14, 38, 1, st2); for (let k = 0; k < 7; k++) R(17 + k * 2, 4 + (k % 3), 1, 1, st2); for (let k = 0; k < 9; k++) R(5 + k * 4, 12 + (k % 2), 2, 1, st3) }
  if (h === 'pluma') { R(4, 11, 40, 3, hc); R(3, 12, 2, 1, hc); R(43, 12, 2, 1, hc); R(14, 4, 20, 7, hc); R(15, 3, 18, 1, hc); R(14, 9, 20, 2, hc2); R(16, 4, 6, 2, hc3); for (let k = 0; k < 9; k++) R(13 - k, 9 - k, 3, 2, '#f4f1ea'); R(10, 9, 6, 1, '#d8d2c4') }
  if (h === 'cowboy') { R(15, 3, 18, 9, hc); R(16, 2, 16, 1, hc); R(23, 2, 2, 3, hc2); R(15, 9, 18, 2, '#2a2a30'); for (let k = 0; k < 6; k++) R(16 + k * 3, 10, 1, 1, '#c0392b'); R(8, 11, 32, 3, hc); R(4, 9, 5, 3, hc); R(39, 9, 5, 3, hc); R(8, 13, 32, 1, hc2); R(17, 5, 4, 3, hc3) }
  if (h === 'cartola') { R(16, 0, 16, 12, hc); R(16, 0, 16, 1, hc3); R(16, 7, 16, 2, '#2f6fd0'); R(26, 6, 5, 4, '#c9a640'); R(27, 7, 3, 2, '#9ad8ff'); R(9, 11, 30, 3, hc); R(9, 13, 30, 1, hc2); R(17, 1, 3, 5, hc3) }
  if (h === 'gorromed') { R(15, 1, 18, 11, hc); R(16, 0, 16, 1, hc); R(15, 9, 18, 2, hc2); R(10, 11, 28, 3, hc); R(10, 13, 28, 1, hc2); for (let k = 0; k < 5; k++) { R(22 + k, 2 + k, 2, 1, '#f4f1ea'); R(27 - k, 2 + k, 2, 1, '#f4f1ea') } }
  if (h === 'bicorne') { rows([[3, 18, 29], [4, 15, 32], [5, 13, 34], [6, 11, 36], [7, 9, 38], [8, 6, 41], [9, 4, 43], [10, 3, 44], [11, 3, 44], [12, 4, 43]], hc); R(3, 12, 42, 1, '#ffcf3a'); R(6, 8, 6, 1, '#ffcf3a'); R(36, 8, 6, 1, '#ffcf3a'); R(24, 5, 6, 4, '#f4f1ea'); R(25, 6, 1, 1, '#111'); R(28, 6, 1, 1, '#111'); R(16, 4, 4, 2, hc3) }
  // óculos
  if (L.ol === 'oc') { const lc = L.oc || '#333'; R(24, 19, 6, 3, '#141418'); R(25, 19, 4, 2, lc); R(25, 19, 1, 1, btSh(lc, 1.4)); R(31, 19, 3, 3, '#141418'); R(32, 19, 1, 2, lc); R(30, 19, 1, 1, '#141418'); R(19, 19, 5, 1, '#141418') }
  if (L.ol === 'gog') { R(11, 13, 23, 1, '#3a2a1a'); R(23, 11, 6, 4, '#c9a640'); R(24, 12, 4, 2, '#9ad8ff'); R(24, 12, 1, 1, '#fff'); R(30, 11, 4, 4, '#c9a640'); R(31, 12, 2, 2, '#9ad8ff') }
  BT_CABL.set(key, c); if (BT_CABL.size > 80) BT_CABL.delete(BT_CABL.keys().next().value); return c
}
// cabeças de chefão desenhadas à mão
function btCabChefe(k, F) {
  const c = btCanvas(48, 35), g = c.getContext('2d'), R = (x, y, w, h, col) => btRect(g, x, y, w, h, col);
  if (k === 'caveira') {
    const b = '#e6dcc4', b2 = '#b8ab8c', b3 = '#fff8e6', d = '#1a1014';
    btDisc(g, 24, 17, 11, b2, 11); btDisc(g, 23, 16, 10, b, 10); R(16, 22, 16, 6, b); R(18, 28, 12, 5, b2); R(19, 28, 10, 4, b);
    for (let k2 = 0; k2 < 5; k2++) { R(19 + k2 * 2, 28, 1, 3, d) } R(18, 27, 12, 1, d);
    R(16, 16, 6, 6, d); R(26, 16, 6, 6, d); R(18, 18, 2, 2, '#ff3a2a'); R(28, 18, 2, 2, '#ff3a2a'); R(18, 18, 1, 1, '#ffd0a0'); R(28, 18, 1, 1, '#ffd0a0');
    R(23, 23, 2, 3, d); R(16, 10, 4, 2, b3); R(14, 13, 2, 4, b3); for (let i = 0; i < 5; i++) R(30 - i, 8 + i, 1, 1, b2);
    // coroa
    const o = '#d8a830', o2 = '#8a6a10'; R(13, 4, 22, 4, o); R(13, 7, 22, 1, o2); for (const x of [13, 19, 25, 31]) { R(x, 0, 3, 4, o); R(x + 1, 0, 1, 1, '#fff0a0') } R(22, 4, 4, 3, '#c0392b'); R(23, 4, 1, 1, '#ff9a8a')
  } else if (k === 'rocha') {
    const r1 = '#6a4a36', r2 = '#4a3224', r3 = '#8a6a50', gl = F.brilho || '#ff8a1f';
    for (let y = 3; y < 33; y++) { const w = y < 8 ? 8 + y * 1.5 : y > 27 ? 34 - (y - 27) * 2 : 19; R(24 - w, y, w * 2, 1, (y % 7 === 0) ? r2 : r1) }
    R(8, 12, 32, 4, r2); R(10, 11, 28, 2, r3);
    R(14, 16, 7, 4, '#2a1408'); R(27, 16, 7, 4, '#2a1408'); R(15, 17, 5, 2, gl); R(28, 17, 5, 2, gl); R(16, 17, 2, 1, '#fff2a0'); R(29, 17, 2, 1, '#fff2a0');
    R(16, 25, 16, 3, '#2a1408'); R(17, 26, 14, 1, gl);
    btLine(g, 20, 4, 17, 11, gl); btLine(g, 31, 6, 34, 12, gl); btLine(g, 10, 22, 14, 30, gl); btLine(g, 37, 21, 33, 30, gl);
  }
  return c
}

/* ---------- o lutador ----------
   Tela local 112x112, virado pra direita, pé no chão em (56,103).
   Pose (tudo opcional): bx/by deslocam o tronco · cr agacha · jy pula · hx/hy mexem a cabeça
   aF/aB: [ombro, cotovelo] do braço da frente e de trás (0 = pendurado, positivo = pra frente, PI = pra cima)
   pF/pB: quanto o pé da frente/de trás sai do lugar · w: ângulo da arma · rot: tomba (derrota) */
const BT_RW = 112, BT_FY = 103, BT_CX = 56;
const BT_POSE0 = {bx: 0, by: 0, cr: 0, jy: 0, hx: 0, hy: 0, jF: 0, kF: 0, aF: [.25, .35], aB: [-.2, .3], pF: 5, pB: -5, w: 2.4};

function btPaleta(L, o) {
  o = o || {}; L = L || {};
  const sk = o.pele || SKIN[L.skin] || SKIN[2], tp = o.roupa || L.top || '#c0392b', mar = o.uni === 'mar' && !o.chefe;
  const pantsL = ['#3b3a44', '#4a3a2a', '#2e3b4e', '#5a4630', '#3a2e36'];
  const pt = mar ? '#2f4f9a' : o.calca || pantsL[(strH(JSON.stringify(L)) >>> 3) % pantsL.length];
  const capa = o.capa || (L.cp ? (L.cc || '#efe9dc') : null) || (o.capitao ? (mar ? '#f0ece2' : '#5a1a1a') : null);
  return {
    sk, sk2: btSh(sk, .82), sk3: btSh(sk, 1.12), tp, tp2: btSh(tp, .74), tp3: btSh(tp, 1.22), ou: L.ou || 0, mar,
    pt, pt2: btSh(pt, .7), pt3: btSh(pt, 1.3), bt: '#241814', bt2: '#4a3226', belt: '#3a2616',
    capa, capa2: capa && btSh(capa, .72), capa3: capa && btSh(capa, 1.15), capaT: L.ct || null,
    lam: o.lamina || '#d8dde6', ossos: o.cab === 'caveira', rocha: o.cab === 'rocha', brilho: o.brilho
  }
}

// IK de duas partes: joelho entre o quadril e o pé (o pé fica plantado)
function btIK(hx, hy, fx, fy, a, b, frente) {
  let dx = fx - hx, dy = fy - hy, d = Math.hypot(dx, dy); const m = a + b - .2; if (d > m) { fx = hx + dx / d * m; fy = hy + dy / d * m; dx = fx - hx; dy = fy - hy; d = m }
  const mx = hx + dx / 2, my = hy + dy / 2, h = Math.sqrt(Math.max(0, a * a - (d / 2) * (d / 2))); let nx = -dy / d, ny = dx / d; if ((nx > 0) !== (frente > 0)) { nx = -nx; ny = -ny }
  return [mx + nx * h, my + ny * h, fx, fy]
}

function btRigPinta(g, F, p) {
  const C = F.pal, R = (x, y, w, h, c) => btRect(g, x, y, w, h, c);
  const jy = Math.round(p.jy || 0), cr = Math.round(p.cr || 0), bx = Math.round(p.bx || 0), by = Math.round(p.by || 0), bru = F.bruto ? 3 : 0;
  const tx = BT_CX + bx, ty = 49 + cr + by - jy, hipY = 71 + cr - jy, hxo = Math.round(bx * .5);
  const hL = [BT_CX - 5 + hxo, hipY], hR = [BT_CX + 5 + hxo, hipY];
  const fyF = BT_FY - 4 - Math.max(0, jy - (p.jF || 0)) - Math.round(p.kF || 0), fyB = BT_FY - 4 - jy;
  const legB = btIK(hL[0], hL[1], hL[0] + (p.pB == null ? -5 : p.pB), fyB, 14, 14, 1), legF = btIK(hR[0], hR[1], hR[0] + (p.pF == null ? 5 : p.pF), fyF, 14, 14, 1);
  const sF = [tx + 11 + bru, ty + 3], sB = [tx - 11 - bru, ty + 3];
  const arm = (s, a) => { const e = [s[0] + Math.sin(a[0]) * 11, s[1] + Math.cos(a[0]) * 11]; const h = [e[0] + Math.sin(a[0] + a[1]) * 10, e[1] + Math.cos(a[0] + a[1]) * 10]; return [e, h] };
  const [eB, hB] = arm(sB, p.aB || BT_POSE0.aB), [eF, hF] = arm(sF, p.aF || BT_POSE0.aF);
  const mang = C.capa ? [C.capa, C.capa2] : C.ossos ? [C.sk, C.sk2] : C.rocha ? [C.sk, C.sk2] : C.mar ? ['#f0ece2', '#c8c2b4'] : C.ou === 3 ? [C.sk, C.sk2] : C.ou === 0 ? [C.tp, C.tp2] : C.ou === 2 ? ['#ece5d6', '#c8c0ae'] : [C.tp, C.tp2];
  const aw = C.ossos ? 3 : 5 + (bru ? 2 : 0);
  // capa por trás de tudo
  if (C.capa) { for (let y = ty + 2; y < ty + 42; y++) { const k = (y - ty) / 42, hw = Math.round(12 + bru + k * 6); R(tx - hw, y, hw * 2, 1, C.capa2) } }
  // braço de trás (mais escuro: está mais longe)
  const armDraw = (s, e, h, back) => {
    const m1 = back ? btSh(mang[0], .8) : mang[0], m2 = back ? btSh(mang[1], .8) : mang[1];
    btSeg(g, s[0], s[1], e[0], e[1], aw, m1, m2);
    const fore = (C.ou === 0 && !C.capa && !C.mar) || C.ou === 3 || C.ossos || C.rocha ? [back ? btSh(C.sk, .85) : C.sk, C.sk2] : [m1, m2];
    btSeg(g, e[0], e[1], h[0], h[1], aw - 1, fore[0], fore[1]);
    if (C.rocha && C.brilho) btRect(g, e[0] - 1, e[1] - 1, 2, 2, C.brilho);
  };
  armDraw(sB, eB, hB, 1); R(hB[0] - 2, hB[1] - 2, 4, 4, btSh(C.sk, .85));
  // pernas
  const leg = (h, L, back) => { const c1 = back ? btSh(C.pt, .82) : C.pt, c2 = back ? btSh(C.pt2, .82) : C.pt2; const cs = C.ossos ? [C.sk, C.sk2] : C.rocha ? [C.sk, C.sk2] : [c1, c2];
    btSeg(g, h[0], h[1], L[0], L[1], C.ossos ? 4 : 6 + (bru ? 2 : 0), cs[0], cs[1]); btSeg(g, L[0], L[1], L[2], L[3], C.ossos ? 3 : 5 + (bru ? 1 : 0), cs[0], cs[1]);
    const bxo = Math.round(L[2]) - 3, byo = Math.round(L[3]) - 1; R(bxo, byo, 8 + bru, 5, back ? '#1a120e' : C.bt); R(bxo, byo, 8 + bru, 1, C.bt2); R(bxo + 1, byo + 4, 8 + bru, 1, '#0e0806') };
  leg(hL, legB, 1); leg(hR, legF, 0);
  // tronco
  for (let i = 0; i < 23; i++) {
    const y = ty + i, hw = Math.round(13 + bru - 3 * (i / 22)), x0 = tx - hw, w = hw * 2;
    let base = C.ou === 3 || C.ossos || C.rocha ? C.sk : C.ou === 1 || C.ou === 2 ? '#ece5d6' : C.tp; if (C.mar) base = '#f0ece2';
    if (C.ossos) base = C.tp;
    R(x0, y, w, 1, base); R(x0 + w - 3, y, 3, 1, btSh(base, .78)); R(x0, y, 2, 1, btSh(base, 1.12));
    if (C.ou === 0 && !C.mar && !C.ossos && !C.rocha && i < 5) R(tx - (5 - i), y, (5 - i) * 2, 1, C.sk);
    if (C.ou === 1 && !C.mar) { R(x0, y, hw - 3, 1, C.tp); R(tx + 3, y, hw - 3, 1, C.tp); R(x0 + w - 3, y, 3, 1, C.tp2) }
    if (C.ou === 2 && !C.mar) { R(tx - 6, y, 2, 1, '#d8a830'); R(tx + 4, y, 2, 1, '#d8a830') }
    if (C.ou === 3 && !C.ossos && !C.rocha) { R(x0, y, 5, 1, C.tp); R(x0 + w - 5, y, 5, 1, C.tp2) }
  }
  if (C.mar) { for (let i = 0; i < 5; i++) R(tx - 12 + i, ty + i, 24 - i * 2, 1, '#2f4f9a'); R(tx - 2, ty + 5, 4, 3, '#c0392b') }
  if (C.ou === 1 && !C.mar) for (const yy of [6, 11, 16]) R(tx - 4, ty + yy, 1, 1, '#ffcf3a');
  if (C.ou === 2 && !C.mar) { R(tx - 15 - bru, ty, 6, 3, '#d8a830'); R(tx + 9 + bru, ty, 6, 3, '#d8a830') }
  if (C.ou === 3 && !C.ossos && !C.rocha) { R(tx - 3, ty + 12, 2, 1, C.sk2); R(tx + 1, ty + 12, 2, 1, C.sk2); R(tx - 3, ty + 15, 2, 1, C.sk2); R(tx + 1, ty + 15, 2, 1, C.sk2) }
  if (C.ossos) { for (let k = 0; k < 4; k++) { R(tx - 9, ty + 4 + k * 4, 18, 2, C.sk); R(tx - 9, ty + 5 + k * 4, 18, 1, C.sk2) } R(tx - 1, ty + 2, 2, 19, C.sk) }
  if (C.rocha) { btLine(g, tx - 8, ty + 3, tx - 3, ty + 12, C.brilho); btLine(g, tx + 6, ty + 5, tx + 2, ty + 16, C.brilho); btLine(g, tx - 4, ty + 15, tx + 4, ty + 20, C.brilho) }
  // cinto
  R(tx - 11 - bru, ty + 19, 22 + bru * 2, 3, C.belt); R(tx - 2, ty + 19, 4, 3, '#c9a640'); R(tx - 1, ty + 20, 2, 1, C.belt);
  // capa: abas da frente e gola
  if (C.capa) {
    const ct = C.capaT || C.capa3;
    for (let y = ty; y < ty + 42; y++) { const k = Math.max(0, (y - ty - 20) / 22), sp = Math.round(k * 5); R(tx - 14 - bru - sp, y, 5, 1, C.capa); R(tx + 9 + bru + sp, y, 5, 1, C.capa2); R(tx - 10 - bru - sp, y, 1, 1, ct); R(tx + 9 + bru + sp, y, 1, 1, ct) }
    R(tx - 12 - bru, ty - 3, 6, 4, C.capa3); R(tx + 6 + bru, ty - 3, 6, 4, C.capa)
  }
  // cabeça
  const hx = tx - 24 + Math.round(p.hx || 0), hy = ty - 34 + Math.round(p.hy || 0);
  if (F.cab) g.drawImage(F.cab, hx, hy);
  if (F.coroa) { const c = F.coroa; for (let k = 0; k < 5; k++) { R(hx + 13 + k * 5, hy + 1 - (k % 2) * 3, 3, 6 + (k % 2) * 3, c); R(hx + 14 + k * 5, hy + 1 - (k % 2) * 3, 1, 2, '#ffffff') } R(hx + 12, hy + 6, 24, 2, btSh(c, .8)) }
  // arma (antes da mão da frente: a mão segura por cima)
  const wa = p.w == null ? 2.4 : p.w, dx = Math.sin(wa), dy = Math.cos(wa);
  if (F.arma === 'esp' && p.sem !== 1) {
    const x0 = hF[0], y0 = hF[1];
    btSeg(g, x0 - dx * 2, y0 - dy * 2, x0 - dx * 6, y0 - dy * 6, 3, '#3a2216');
    btRect(g, x0 - dx * 7 - 1, y0 - dy * 7 - 1, 3, 3, '#d8a830');
    btSeg(g, x0 + dx * 3, y0 + dy * 3, x0 + dx * 29, y0 + dy * 29, 3, C.lam, btSh(C.lam, .62));
    btLine(g, x0 + dx * 4 - dy, y0 + dy * 4 + dx, x0 + dx * 27 - dy, y0 + dy * 27 + dx, '#ffffff');
    btLine(g, x0 + dx * 2 - dy * 4, y0 + dy * 2 + dx * 4, x0 + dx * 2 + dy * 4, y0 + dy * 2 - dx * 4, '#d8a830');
  } else if (F.arma === 'fog' && p.sem !== 1) {
    const x0 = hF[0], y0 = hF[1];
    btSeg(g, x0 + dx * 2, y0 + dy * 2, x0 + dx * 13, y0 + dy * 13, 3, '#3a3d46', '#22242a');
    btLine(g, x0 + dx * 3 - dy, y0 + dy * 3 + dx, x0 + dx * 12 - dy, y0 + dy * 12 + dx, '#7a808c');
    btSeg(g, x0, y0, x0 + dy * 5 - dx, y0 - dx * 5 - dy, 3, '#7a4a24', '#4a2a14');
    btRect(g, x0 + dx * 13 - 1, y0 + dy * 13 - 1, 2, 2, '#c9a640');
  }
  armDraw(sF, eF, hF, 0);
  const hs = F.arma === 'mao' ? 5 : 4; R(hF[0] - hs / 2, hF[1] - hs / 2, hs, hs, C.ossos ? C.sk : C.sk); R(hF[0] - hs / 2, hF[1] - hs / 2, hs, 1, C.sk3);
  if (F.arma === 'mao' && !C.ossos && !C.rocha) R(hF[0] - hs / 2, hF[1] + hs / 2 - 2, hs, 1, '#e8e2d4');
  if (C.rocha && C.brilho) R(hF[0] - 1, hF[1] - 1, 2, 2, C.brilho);
}

// sprite de uma pose (com contorno), guardado pra não redesenhar quadro a quadro
function btRigSprite(F, p) {
  const q = v => Math.round(v * 20) / 20;
  const key = [p.bx, p.by, p.cr, p.jy, p.hx, p.hy, p.pF, p.pB, p.jF, p.kF, p.sem].map(v => Math.round(v || 0)).join(',') + '|' + [p.aF[0], p.aF[1], p.aB[0], p.aB[1], p.w].map(q).join(',');
  let c = F.cache.get(key); if (c) return c;
  const s = btCanvas(BT_RW, BT_RW); btRigPinta(s.getContext('2d'), F, p); c = btOutline(s, '#0b0a10');
  F.cache.set(key, c); if (F.cache.size > 160) F.cache.delete(F.cache.keys().next().value); return c
}

/* ---------- o Devorador de Estrelas: um olho do tamanho de um navio ---------- */
function btCosmo(g, x, y, t, f) {
  const ox = Math.round(x), oy = Math.round(y - 70), pal = ['#1a0a2a', '#3a1a5a', '#6a3a9a', '#a873c9'];
  for (let k = 0; k < 9; k++) { // tentáculos
    const a0 = -Math.PI * .95 + k * (Math.PI * 1.9 / 8); let px = ox + Math.cos(a0) * 34, py = oy + Math.sin(a0) * 30;
    for (let s = 0; s < 14; s++) { const a = a0 + Math.sin(t / 400 + k + s * .35) * .35; const w = Math.max(1, 6 - s * .4); px += Math.cos(a) * 3.2; py += Math.sin(a) * 3.2 + .4; btRect(g, px - w / 2, py - w / 2, w, w, s < 4 ? pal[2] : s < 9 ? pal[1] : pal[0]) }
  }
  btDisc(g, ox, oy, 38, '#0b0a10', 34); btDisc(g, ox, oy, 36, '#e8e0f0', 32); btDisc(g, ox - 4, oy - 4, 28, '#fffaff', 24);
  for (let k = 0; k < 7; k++) { let a = k * .9, px = ox + Math.cos(a) * 34, py = oy + Math.sin(a) * 30; for (let s = 0; s < 8; s++) { a += Math.sin(k + s) * .4; px -= Math.cos(a) * 2; py -= Math.sin(a) * 2; btRect(g, px, py, 1, 1, '#c84a6a') } }
  const lx = Math.sin(t / 900) * 6 + (f ? -8 : 0), ly = Math.cos(t / 1300) * 4;
  btDisc(g, ox + lx, oy + ly, 17, '#3a1a5a', 17); btDisc(g, ox + lx, oy + ly, 14, '#7b4fc9', 14); btDisc(g, ox + lx - 2, oy + ly - 2, 9, '#a873c9', 9);
  btRect(g, ox + lx - 2, oy + ly - 12, 4, 24, '#0b0a10'); btRect(g, ox + lx - 1, oy + ly - 14, 2, 28, '#0b0a10');
  btRect(g, ox + lx - 9, oy + ly - 9, 4, 4, '#ffffff'); btRect(g, ox + lx + 6, oy + ly + 5, 2, 2, '#ffffff');
  const pis = (Math.sin(t / 2600) > .96) ? 1 : 0; if (pis) { btDisc(g, ox, oy, 37, '#2a1a3a', 33) }
}

/* ---------- fonte pixelada 3x5 (números e avisos sobre os lutadores) ---------- */
const BT_FONTE = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111',
  '-': '000000111000000', '+': '000010111010000', '!': '010010010000010', '.': '000000000000010', ' ': '000000000000000',
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101011001', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', X: '101101010101101', Z: '111001010100111'
};
function btTexto(g, s, x, y, esc, cor, borda) {
  s = String(s).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const w = s.length * 4 * esc - esc; let cx = Math.round(x - w / 2); const pass = (col, ox, oy) => { g.fillStyle = col; let px = cx;
    for (const ch of s) { const b = BT_FONTE[ch] || BT_FONTE[' ']; for (let i = 0; i < 15; i++) if (b[i] === '1') g.fillRect(px + (i % 3) * esc + ox, Math.round(y) + Math.floor(i / 3) * esc + oy, esc, esc); px += 4 * esc } };
  if (borda) for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) pass(borda, ox, oy);
  pass(cor, 0, 0)
}

/* =====================================================================
   CENÁRIOS: fundo pintado uma vez por luta + camada da frente (amurada do navio)
   ===================================================================== */
function btCena(k, seed, noite, th, festa) {
  const T = (typeof BT_ILHA !== 'undefined' && BT_ILHA[th]) || {}; if (T.sempreNoite) noite = 1;
  const D = BT_CENA[k] || BT_CENA.praia, W = BT_W, H = BT_H, hz = D.hz, r = btRnd(seed + 7);
  const c = btCanvas(W, H), g = c.getContext('2d'), R = (x, y, w, h, col) => btRect(g, x, y, w, h, col);
  const im = g.createImageData(W, H), px = im.data;
  const put = (x, y, col) => { const i = (y * W + x) * 4; px[i] = parseInt(col.slice(1, 3), 16); px[i + 1] = parseInt(col.slice(3, 5), 16); px[i + 2] = parseInt(col.slice(5, 7), 16); px[i + 3] = 255 };
  // degradê em faixas com pontilhado (o jeito antigo de fazer degradê em pixel art)
  const faixa = (y0, y1, cols) => { const n = cols.length - 1; for (let y = y0; y < y1; y++) { const t = (y - y0) / Math.max(1, y1 - y0) * n, i = Math.min(n - 1, Math.floor(t)), f = t - i; for (let x = 0; x < W; x++) put(x, y, f > btBy(x, y) ? cols[i + 1] : cols[i]) } };
  const ceuN = ['#060a1c', '#0c1430', '#18224a', '#2a3460'];
  const CE = {
    praia: ['#2f5f9a', '#4f86c0', '#86b8de', '#cfe6ef'], mata: ['#3a6a7a', '#5f9a8a', '#a8d0a0', '#d8ecc0'], cidade: ['#3a4a7a', '#7a6a9a', '#d89a7a', '#f2c890'],
    deserto: ['#5a8ac0', '#9ac0d8', '#f2dca0', '#f8e8c0'], neve: ['#5a6a8a', '#8a9ab8', '#c0cadc', '#e6ecf4'], vulcao: ['#1a0a0a', '#4a1410', '#8a2a14', '#d8582a'],
    caverna: ['#050405', '#0c0a0c', '#141014', '#1a1418'], navio: ['#2f5f9a', '#4f86c0', '#86b8de', '#cfe6ef'], campo: ['#3a72b0', '#5f98cc', '#9cc8e4', '#dcefd8']
  };
  const ceu = T.ceu || CE[k] || CE.praia;
  faixa(0, hz, noite && D.fora && k !== 'vulcao' ? T.ceuN || ceuN : ceu);
  const CH = { // chão: de longe (claro e frio) pra perto (quente e escuro)
    praia: ['#e8d8a8', '#e2c890', '#d6b478', '#c49e64'], mata: ['#5a7a3a', '#4a6a2e', '#3c5a26', '#2e4a1e'], cidade: ['#7a7a80', '#6a6870', '#58565e', '#46444c'],
    deserto: ['#f0d8a0', '#e6c488', '#d8b070', '#c49a5a'], neve: ['#e6eef6', '#d6e2ee', '#c0d0e2', '#a8bcd4'], vulcao: ['#3a2a26', '#2e201c', '#241814', '#1a100c'],
    caverna: ['#2a2622', '#24201c', '#1c1814', '#141010'], navio: ['#2a6f9a', '#236088', '#1c5278', '#164468'], campo: ['#8cc060', '#78ae50', '#629a42', '#4e8434']
  };
  faixa(hz, H, T.chao || CH[k] || CH.praia);
  // granulado no chão
  for (let i = 0; i < 1400; i++) { const x = Math.floor(r() * W), y = hz + 2 + Math.floor(r() * (H - hz - 2)); const i4 = (y * W + x) * 4; const d = r() < .5 ? .86 : 1.1; px[i4] = Math.min(255, px[i4] * d); px[i4 + 1] = Math.min(255, px[i4 + 1] * d); px[i4 + 2] = Math.min(255, px[i4 + 2] * d) }
  g.putImageData(im, 0, 0);
  const VX = W / 2, VY = hz - 40; // ponto de fuga
  // estrelas e lua / sol
  if (D.fora && noite && k !== 'vulcao') { for (let i = 0; i < 70; i++) R(Math.floor(r() * W), Math.floor(r() * (hz - 10)), 1, 1, r() < .2 ? '#ffffff' : '#8a9ac8'); btDisc(g, 318, 34, 11, '#f4f0dc'); btDisc(g, 322, 31, 9, ceuN[1]) }
  else if (D.fora && k !== 'mata' && k !== 'vulcao' && k !== 'caverna') { const sx = k === 'deserto' ? 300 : 320, sy = k === 'deserto' ? 34 : 30; btDisc(g, sx, sy, 18, btMix(ceu[2], '#fff6d0', .35)); btDisc(g, sx, sy, 13, btMix(ceu[3], '#fffbe6', .6)); btDisc(g, sx, sy, 9, '#fffdf0') }
  const nuvem = (x, y, s, col, col2) => { for (let i = 0; i < 6; i++) { const cx = x + (i - 2.5) * 7 * s, cy = y - Math.sin(i / 5 * Math.PI) * 6 * s; btDisc(g, cx, cy + 2, 7 * s, col2, 5 * s); btDisc(g, cx, cy, 7 * s, col, 5 * s) } };
  if (D.fora && k !== 'caverna' && k !== 'vulcao' && !noite) { nuvem(70 + r() * 40, 26 + r() * 10, 1, '#f4f8fa', '#c8dceb'); nuvem(210 + r() * 40, 44 + r() * 8, .7, '#eef4f8', '#c0d4e4') }
  // morros ao longe (silhueta que sobe e desce)
  const morro = (y, amp, col, fr, top) => { let h = 0; for (let x = 0; x < W; x++) { h = Math.sin(x * fr + seed) * amp + Math.sin(x * fr * 2.7 + seed * 2) * amp * .4; const yy = Math.round(y - Math.abs(h)); R(x, yy, 1, hz - yy + 1, col); if (top && h * h > amp * amp * .5) R(x, yy, 1, 2, top) } };
  const mar = (y0, y1, a, b) => { for (let y = y0; y < y1; y++) R(0, y, W, 1, btMix(a, b, (y - y0) / (y1 - y0))); for (let i = 0; i < 60; i++) { const y = y0 + Math.floor(r() * (y1 - y0)); R(Math.floor(r() * W), y, 2 + Math.floor(r() * 6), 1, '#d8f0ff') } };
  const palmeira = (x, y, h, s) => {
    let px2 = x, py2 = y; for (let i = 0; i < h; i++) { const w = Math.max(2, Math.round((5 - i / h * 2) * s)); px2 += Math.sin(i / h * 1.3) * .5 * s; py2 -= 1; R(px2 - w / 2, py2, w, 1, i % 5 === 0 ? '#5a3a1a' : '#7a5228'); }
    for (let k2 = 0; k2 < 7; k2++) { const a = -Math.PI + k2 * (Math.PI / 6) + .1; let fx = px2, fy = py2; for (let j = 0; j < 16 * s; j++) { fx += Math.cos(a) * 1.3; fy += Math.sin(a) * 1.3 + j * .07; R(fx, fy, 2, 2, j % 3 ? '#2f7a3a' : '#1f5a2a'); if (j % 2) R(fx, fy + 2, 1, 2, '#1f5a2a') } }
    btDisc(g, px2, py2 + 2, 3 * s, '#5a3a1a')
  };
  const pinheiro = (x, y, h, neve) => { R(x - 1, y - 6, 3, 6, '#3a2618'); for (let i = 0; i < 4; i++) { const yy = y - 6 - i * h / 5, w = (4 - i) * h / 9; for (let j = 0; j < h / 4; j++) { const ww = Math.round(w * (j / (h / 4))); R(x - ww, yy - h / 4 + j, ww * 2 + 1, 1, j % 3 ? '#1f4a3a' : '#2a5a46'); if (neve && j < 2) R(x - ww, yy - h / 4 + j, ww * 2 + 1, 1, '#eef4fa') } } };
  const arvore = (x, y, s, col, col2) => { R(x - 2 * s, y - 18 * s, 4 * s, 18 * s, '#3a2818'); R(x - 2 * s, y - 18 * s, 1 * s, 18 * s, '#5a4028'); for (let i = 0; i < 6; i++) { btDisc(g, x + (r() - .5) * 22 * s, y - 24 * s - r() * 14 * s, (8 + r() * 6) * s, col2); } for (let i = 0; i < 5; i++) btDisc(g, x + (r() - .5) * 18 * s, y - 27 * s - r() * 14 * s, (6 + r() * 5) * s, col) };
  const sombraChao = () => { for (let y = hz; y < H; y++) { const a = (y - hz) / (H - hz); if (a < .15) R(0, y, W, 1, 'rgba(0,0,0,' + (.12 - a * .6).toFixed(3) + ')') } };

  if (k === 'praia' || k === 'navio') {
    const top = k === 'navio' ? hz + 30 : hz;
    if (k === 'praia') { mar(hz - 24, hz, '#3a7aa8', '#4f9ac0'); morro(hz - 24, 8, '#3a5a4a', .03); palmeira(64, hz - 24, 12, .5); for (let x = 0; x < W; x++) R(x, hz + Math.round(Math.sin(x / 9) * 1.5), 1, 2, '#f8f4e6') }
    else { mar(hz - 30, top + 40, '#2a6f9a', '#1c5278') }
    if (k === 'praia') { palmeira(22, H - 34, 70, 1.25); palmeira(372, hz + 34, 44, .9); for (let i = 0; i < 26; i++) { const x = r() * W, y = hz + 30 + r() * (H - hz - 34); R(x, y, 2, 1, '#fff4dc'); R(x + 1, y + 1, 1, 1, '#b8946a') } for (const [x, y] of [[180, H - 12], [330, H - 20], [96, hz + 24]]) { btDisc(g, x, y, 5, '#8a8078', 3); btDisc(g, x - 1, y - 1, 4, '#a8a096', 2) } }
  }
  if (k === 'mata') {
    morro(hz, 24, '#2a4a3a', .021); for (let i = 0; i < 12; i++) arvore(i * 36 + r() * 20, hz + 2, .8, '#2f5a38', '#24462c');
    for (let i = 0; i < 4; i++) { const x0 = 60 + i * 90; for (let y = 0; y < hz + 40; y++) { const x = x0 + y * .45; g.fillStyle = 'rgba(255,248,200,.06)'; g.fillRect(Math.round(x), y, 10, 1) } }
    // trilha
    for (let y = hz; y < H; y++) { const k2 = (y - hz) / (H - hz), w = 30 + k2 * 220; R(VX - w / 2 + Math.sin(y / 14) * 6, y, w, 1, btMix('#6a5a3a', '#5a4a2e', k2)) }
    for (let i = 0; i < 260; i++) { const x = r() * W, y = hz + r() * (H - hz); const k2 = (y - hz) / (H - hz), h = 1 + Math.round(k2 * 4); R(x, y - h, 1, h, r() < .5 ? '#5f8a3a' : '#3a6a2a') }
    arvore(14, H - 6, 2, '#2a5a30', '#1c4424'); arvore(392, H - 4, 1.7, '#2a5a30', '#1c4424');
  }
  if (k === 'cidade') {
    for (let i = 0; i < 11; i++) { const x = i * 38 + r() * 10, w = 30 + r() * 14, h = 24 + r() * 34, y = hz - h, col = ['#5a4a5a', '#6a5a6a', '#4a3e52'][i % 3]; R(x, y, w, h, col); R(x + w - 3, y, 3, h, btSh(col, .8));
      for (let j = 0; j <= w / 2 + 2; j++) R(x - 2 + j, y - j * .6, w + 4 - j * 2, 1, j % 2 ? '#7a3a2a' : '#8a4a32');
      for (let wy = y + 6; wy < hz - 6; wy += 9) for (let wx = x + 4; wx < x + w - 6; wx += 8) R(wx, wy, 3, 4, noite ? (r() < .6 ? '#ffd27a' : '#2a2430') : '#2a2430');
      if (r() < .5) R(x + w * .7, y - 12, 4, 10, '#4a3a3a') }
    // calçamento em perspectiva
    let n = 0; for (let y = hz + 2; y < H; y += Math.max(2, Math.round(2 + (y - hz) * .09))) { const k2 = (y - hz) / (H - hz), sw = 6 + k2 * 22, h = Math.max(1, Math.round(1 + k2 * 5)); n++; for (let x = -((n % 2) * sw / 2); x < W; x += sw) { R(x + 1, y, sw - 2, h, btMix('#8a8890', '#6a6872', k2)); R(x + 1, y + h - 1, sw - 2, 1, btMix('#5a5862', '#3a3842', k2)) } }
    const poste = (x) => { R(x, hz - 4, 3, 76, '#22202a'); R(x - 4, hz - 10, 11, 7, '#22202a'); R(x - 3, hz - 9, 9, 5, noite ? '#ffe08a' : '#c8c0a0') }; poste(30); poste(366);
    for (const [x, y] of [[54, H - 34], [344, H - 40]]) { R(x, y, 20, 24, '#6a4626'); R(x, y + 5, 20, 2, '#3a2616'); R(x, y + 16, 20, 2, '#3a2616'); R(x + 16, y, 4, 24, '#4a3018') }
  }
  if (k === 'deserto') {
    morro(hz, 10, '#d8b878', .012); morro(hz, 6, '#c8a468', .02);
    for (let y = hz + 6; y < H; y += 7) for (let x = 0; x < W; x++) if (Math.sin(x / 11 + y) > .7) R(x, y + Math.round(Math.sin(x / 15) * 2), 1, 1, '#b8945a');
    const cacto = (x, y, s) => { R(x - 3 * s, y - 30 * s, 6 * s, 30 * s, '#3a7a4a'); R(x - 3 * s, y - 30 * s, 2 * s, 30 * s, '#5a9a5a'); R(x - 11 * s, y - 20 * s, 8 * s, 4 * s, '#3a7a4a'); R(x - 11 * s, y - 28 * s, 4 * s, 10 * s, '#3a7a4a'); R(x + 3 * s, y - 16 * s, 7 * s, 4 * s, '#3a7a4a'); R(x + 6 * s, y - 24 * s, 4 * s, 10 * s, '#3a7a4a') };
    cacto(36, H - 26, 1.3); cacto(360, hz + 24, .7);
    R(300, H - 18, 14, 4, '#f2ead8'); R(312, H - 21, 6, 6, '#f2ead8'); R(314, H - 19, 2, 2, '#3a2a1a');
  }
  if (k === 'neve') {
    for (let x = 0; x < W; x++) { const h = 30 + Math.abs(Math.sin(x / 38 + seed)) * 40 + Math.sin(x / 13) * 4, y = Math.round(hz - h); R(x, y, 1, hz - y, '#6a7a96'); R(x, y, 1, Math.round(h * .25), '#eef4fa') }
    for (let i = 0; i < 9; i++) pinheiro(i * 46 + r() * 20, hz + 2, 28, 1);
    for (let i = 0; i < 40; i++) btDisc(g, r() * W, hz + 10 + r() * (H - hz), 6 + r() * 10, '#c8d6e6', 2);
    pinheiro(20, H - 4, 90, 1); pinheiro(384, H - 10, 70, 1);
  }
  if (k === 'vulcao') {
    for (let x = 0; x < W; x++) { const d = Math.abs(x - 250), h = Math.max(0, 92 - d * .6) + Math.sin(x / 7) * 2, y = Math.round(hz - h); R(x, y, 1, hz - y, '#2a1410'); if (d < 18 && h > 80) R(x, y, 1, 3, '#ff8a1f') }
    for (let i = 0; i < 3; i++) { let x = 250 + (i - 1) * 8, y = hz - 88; for (let j = 0; j < 70; j++) { x += (r() - .5) * 3 + (i - 1) * .5; y += 1.2; R(x, y, 2, 2, j % 4 ? '#e5591b' : '#ffb03a') } }
    for (let i = 0; i < 6; i++) btDisc(g, 230 + r() * 60, 10 + r() * 30, 14 + r() * 10, 'rgba(40,20,20,.55)');
    for (let i = 0; i < 14; i++) { let x = r() * W, y = hz + 8 + r() * (H - hz - 10); for (let j = 0; j < 20; j++) { x += (r() - .5) * 4 + 1.5; y += (r() - .5) * 2; R(x, y, 1 + (y - hz) / 60, 1, j % 3 ? '#e5591b' : '#ffd23a') } }
  }
  if (k === 'caverna') {
    // arcos de pedra que se afundam (o túnel)
    const arco = (s, col, col2) => { const cx = VX, cy = hz - 6, rx = 40 + s * 150, ry = 44 + s * 150, th = 4 + s * 26;
      for (let a = Math.PI; a <= Math.PI * 2 + .01; a += .015) { for (let t = 0; t < th; t += 1) { const x = cx + Math.cos(a) * (rx + t), y = cy + Math.sin(a) * (ry + t) * .78; R(x, y, 2, 2, ((Math.floor(a * 40 / (1 + s)) + Math.floor(t / (3 + s * 4))) % 2) ? col : col2) } }
      for (const sgn of [-1, 1]) for (let y = cy; y < H; y++) for (let t = 0; t < th; t++) { const x = cx + sgn * (rx + t); R(x, y, 1, 1, ((Math.floor(y / (4 + s * 10)) + Math.floor(t / (3 + s * 4))) % 2) ? col : col2) } };
    for (let i = 0; i < 4; i++) { const s = i / 3; arco(s, btMix('#2a2420', '#7a6e5e', s), btMix('#1e1a16', '#5a5044', s)) }
    let n = 0; for (let y = hz + 4; y < H; y += Math.max(2, Math.round(2 + (y - hz) * .1))) { const k2 = (y - hz) / (H - hz), sw = 8 + k2 * 28, h = Math.max(1, Math.round(1 + k2 * 6)); n++; for (let x = -((n % 2) * sw / 2); x < W; x += sw) { R(x + 1, y, sw - 2, h, btMix('#4a4438', '#5e5648', k2)); R(x + 1, y + h - 1, sw - 2, 1, '#1e1a16') } }
    for (let y = 0; y < 60; y++) { const w = 90 - y; if (w > 0) R(VX - w / 2, hz - 40 + y * .6, w, 1, 'rgba(0,0,0,.35)') }
    for (const x of [44, 356]) { R(x - 2, hz + 6, 5, 20, '#3a2616'); R(x - 4, hz + 4, 9, 3, '#5a3a1a') }
  }
  if (k === 'navio') {
    // convés em perspectiva (tábuas que fogem pro horizonte)
    const dy0 = hz + 62; for (let y = dy0; y < H; y++) { const k2 = (y - dy0) / (H - dy0); R(0, y, W, 1, btMix('#7a5232', '#5a3a20', k2)) }
    for (let i = -12; i <= 12; i++) btLine(g, VX + i * 14, dy0, VX + i * 46, H, '#3a2414');
    for (let y = dy0 + 6; y < H; y += 9 + Math.round((y - dy0) * .2)) for (let x = (y * 7) % 37; x < W; x += 60) R(x, y, 1, 1, '#2a180c');
    R(0, dy0, W, 2, '#3a2414');
    R(18, 0, 10, dy0 + 2, '#5a3a20'); R(18, 0, 3, dy0 + 2, '#7a5232'); for (let i = 0; i < 5; i++) btLine(g, 28, 10 + i * 8, 120 + i * 30, dy0, '#2a1a10');
    R(330, dy0 - 18, 22, 24, '#6a4626'); R(330, dy0 - 13, 22, 2, '#3a2616'); R(330, dy0 - 2, 22, 2, '#3a2616');
  }
  if (k === 'campo') { morro(hz, 16, btMix((T.chao || CH.campo)[0], '#3a5a7a', .35), .018); morro(hz, 8, btMix((T.chao || CH.campo)[0], '#2a4a3a', .2), .03);
    for (let i = 0; i < 220; i++) { const x = r() * W, y = hz + 4 + r() * (H - hz); const k2 = (y - hz) / (H - hz), h = 1 + Math.round(k2 * 4); R(x, y - h, 1, h, btSh((T.chao || CH.campo)[1], .75)) } }
  if (k === 'navio') { // vela, cordas e um barco ao longe
    for (let j = 0; j < 70; j++) { const w = 46 + Math.sin(j / 70 * Math.PI) * 10; R(28, 6 + j, w, 1, j % 9 ? '#efe6d0' : '#d8ccb0') } R(28, 6, 3, 70, '#c8bca0'); btLine(g, 28, 6, 120, hz + 60, '#3a2414');
    const bx = 300, by = hz - 30; for (let j = 0; j < 6; j++) R(bx - 20 + j, by + j, 40 - j * 2, 1, '#2a2a3a'); R(bx - 1, by - 26, 2, 26, '#2a2a3a'); for (let j = 0; j < 18; j++) R(bx + 1, by - 24 + j, 14 - Math.abs(j - 9), 1, '#d8d4c8'); R(bx - 1, by - 30, 8, 4, '#1a1a1a') }
  const C = {g, R, r, W, H, hz, VX, noite: !!noite, seed, disc: (x, y, rr, c, ry) => btDisc(g, x, y, rr, c, ry), line: (a, b, c2, d, e) => btLine(g, a, b, c2, d, e), mix: btMix, palmeira, arvore, pinheiro, morro, mar, nuvem};
  if (T.pinta) T.pinta(C);
  if (festa && typeof btFesta === 'function') btFesta(C);
  sombraChao();
  // camada da frente: só o navio tem (a amurada esconde o corpo da fera que sai da água)
  let fg = null, fgY = 0;
  if (k === 'navio') { fg = btCanvas(W, H); const fgc = fg.getContext('2d'); fgY = hz + 62; const y0 = fgY - 14;
    btRect(fgc, 0, y0, W, 4, '#8a5e36'); btRect(fgc, 0, y0, W, 1, '#b08050'); btRect(fgc, 0, y0 + 4, W, 1, '#3a2414');
    for (let x = 6; x < W; x += 18) { btRect(fgc, x, y0 + 4, 4, 10, '#6a4626'); btRect(fgc, x, y0 + 4, 1, 10, '#8a5e36') }
    btRect(fgc, 0, fgY - 1, W, 3, '#5a3a20') }
  return {k, c, fg, fgY, hz, noite: !!noite && D.fora, th: th || '', festa: !!festa, rim: k === 'caverna' ? '#ffb05a' : noite && D.fora ? '#8aa8e8' : btMix(ceu[3], '#ffffff', .35), escuro: k === 'caverna' || ['sombra', 'fantasma', 'pantano', 'tormenta'].includes(th) || (!!noite && D.fora), pad: T.pad || (k === 'navio' ? ['#9a6a42', '#7a5232', '#4a3018'] : (() => { const c = T.chao || CH[k] || CH.praia; return [btMix(c[0], '#ffffff', .3), c[2], btMix(c[3], '#000000', .35)] })())}
}
// detalhes que mexem: água, tocha, brasa, neve, vaga-lume (desenhados por cima do fundo, a cada quadro)
function btCenaVive(g, S, t, part) {
  const W = BT_W, hz = S.hz;
  if (S.k === 'praia' || S.k === 'navio') { const y0 = S.k === 'navio' ? hz - 30 : hz - 24, y1 = S.k === 'navio' ? hz + 48 : hz; g.fillStyle = '#e8f8ff'; for (let i = 0; i < 18; i++) { const y = y0 + ((i * 37) % (y1 - y0)), x = ((i * 97 + t * (.01 + i % 3 * .006)) % (W + 20)) - 10; if (Math.sin(t / 300 + i) > .2) g.fillRect(Math.round(x), y, 3 + i % 4, 1) } }
  if (S.k === 'praia') { g.fillStyle = 'rgba(248,244,230,.8)'; for (let x = 0; x < W; x += 2) g.fillRect(x, hz + 1 + Math.round(Math.sin(x / 9 + t / 500) * 1.5 + Math.sin(t / 900) * 1), 2, 1) }
  if (S.k === 'caverna') for (const x of [44, 356]) { const f = Math.sin(t / 70 + x) * 1.5; g.fillStyle = 'rgba(255,160,60,.10)'; for (let rr = 28; rr > 6; rr -= 6) { g.beginPath(); g.arc(x, hz - 2, rr + f, 0, 7); g.fill() } btRect(g, x - 3, hz - 2 + f * .3, 7, 6, '#e5591b'); btRect(g, x - 2, hz - 6 + f, 5, 6, '#ffb03a'); btRect(g, x - 1, hz - 8 + f, 3, 4, '#fff2a0') }
  if (S.k === 'cidade' && S.noite) { g.fillStyle = 'rgba(255,224,138,.10)'; for (const x of [31, 367]) { g.beginPath(); g.arc(x + 1, hz - 6, 18 + Math.sin(t / 200) * 1, 0, 7); g.fill() } }
  const TI = typeof BT_ILHA !== 'undefined' && BT_ILHA[S.th];
  if (TI && TI.vive) TI.vive(g, S, t);
  if (S.k === 'navio') { g.fillStyle = '#f4f4f0'; for (let i = 0; i < 3; i++) { const x = ((t * (.012 + i * .004) + i * 140) % (W + 40)) - 20, y = 30 + i * 14 + Math.sin(t / 400 + i) * 4, w = Math.sin(t / 140 + i * 2) > 0 ? 1 : 0; g.fillRect(Math.round(x - 3), Math.round(y - w), 3, 1); g.fillRect(Math.round(x + 1), Math.round(y - w), 3, 1); g.fillRect(Math.round(x), Math.round(y), 1, 1) } }
  if (S.festa && S.noite) { g.fillStyle = 'rgba(255,200,120,.12)'; for (const [x, y] of [[70, 35], [150, 47], [250, 47], [330, 35]]) { g.beginPath(); g.arc(x, y, 14 + Math.sin(t / 300 + x) * 1.5, 0, 7); g.fill() } }
  if ((TI && TI.amb) || S.festa) { if (part && typeof btAmbPart === 'function') btAmbPart(S, part); if (TI && TI.amb) return }
  const amb = {vulcao: 'brasa', neve: 'neve', mata: 'vagalume', caverna: 'poeira', deserto: 'poeira'}[S.k];
  if (amb && part && Math.random() < (amb === 'neve' ? .5 : .18)) {
    if (amb === 'brasa') part({x: Math.random() * W, y: BT_H + 2, vx: (Math.random() - .5) * .02, vy: -.03 - Math.random() * .04, life: 4000, c: Math.random() < .5 ? '#ff8a1f' : '#ffd23a', s: 1, fundo: 1});
    if (amb === 'neve') part({x: Math.random() * (W + 60) - 30, y: -4, vx: .01 + Math.random() * .01, vy: .025 + Math.random() * .02, life: 9000, c: '#ffffff', s: Math.random() < .3 ? 2 : 1, fundo: 1});
    if (amb === 'vagalume') part({x: Math.random() * W, y: hz + Math.random() * 100, vx: (Math.random() - .5) * .02, vy: (Math.random() - .5) * .01, life: 3000, c: '#e8ff8a', s: 1, pisca: 1, fundo: 1});
    if (amb === 'poeira') part({x: Math.random() * W, y: hz + Math.random() * 120, vx: .008, vy: -.003, life: 5000, c: S.k === 'deserto' ? '#f8e8c0' : '#8a8070', s: 1, fundo: 1, a: .5});
  }
}
// escurece as bordas (a luz fica no meio, onde a luta acontece)
// plataforma sob cada lutador: um ovo achatado de chão mais claro, com borda escura
function btPad(g, x, y, r, P) {
  if (P === 0) return; P = P || ['#c9b88a', '#a8966a', '#6a5a3a']; const ry = Math.max(4, r * .24);
  g.globalAlpha = .55; btDisc(g, x, y + 2, r + 2, P[2], ry + 2); g.globalAlpha = .7; btDisc(g, x, y + 1, r, P[1], ry); g.globalAlpha = .45; btDisc(g, x - r * .12, y, r * .72, P[0], ry * .62); g.globalAlpha = 1
}
// abertura da luta: faixas pretas que se abrem
function btAbertura(g, now) {
  const k = now / 650; if (k >= 1) return; const u = btEase(Math.max(0, k)), h = Math.round((1 - u) * BT_H / 2);
  g.fillStyle = '#05030a'; g.fillRect(0, 0, BT_W, h); g.fillRect(0, BT_H - h, BT_W, h);
  for (let i = 0; i < 8; i++) { const y = (i % 2 ? BT_H - h : h) + (i % 2 ? -1 : 0) - (i >> 1) * 3 * (i % 2 ? -1 : 1); g.fillStyle = i < 2 ? '#c9a86a' : 'rgba(201,168,106,.25)'; g.fillRect(0, y, BT_W, 1) }
}
// silhueta colorida guardada (luz de contorno)
const BT_SILK = new WeakMap();
function btSilCor(c, cor) { let m = BT_SILK.get(c); if (!m) { m = {}; BT_SILK.set(c, m) } return m[cor] || (m[cor] = btSil(c, cor)) }
// granulado de filme (lugares escuros) e a borda vermelha de quem está quase caindo
let BT_GRAO = null;
function btGrao(i) { if (!BT_GRAO) { BT_GRAO = [0, 1, 2].map(() => { const c = btCanvas(BT_W, BT_H), g = c.getContext('2d'); for (let n = 0; n < 1600; n++) { g.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.35)' : 'rgba(255,240,220,.10)'; g.fillRect(Math.floor(Math.random() * BT_W), Math.floor(Math.random() * BT_H), 1, 1) } return c }) } return BT_GRAO[i % 3] }
let BT_VERM = null;
function btVermelho() { if (!BT_VERM) { const c = btCanvas(BT_W, BT_H), g = c.getContext('2d'), gr = g.createRadialGradient(BT_W / 2, BT_H / 2, BT_H * .35, BT_W / 2, BT_H / 2, BT_W * .62); gr.addColorStop(0, 'rgba(120,0,0,0)'); gr.addColorStop(1, 'rgba(150,10,10,.75)'); g.fillStyle = gr; g.fillRect(0, 0, BT_W, BT_H); BT_VERM = c } return BT_VERM }
function btVinheta(forte) { const c = btCanvas(BT_W, BT_H), g = c.getContext('2d'); const gr = g.createRadialGradient(BT_W / 2, BT_H * .62, BT_H * .3, BT_W / 2, BT_H * .55, BT_W * .62); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(4,2,8,${forte ? .78 : .45})`); g.fillStyle = gr; g.fillRect(0, 0, BT_W, BT_H); return c }
