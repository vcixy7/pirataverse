/* =====================================================================
   COMBATE POR TURNOS — CENÁRIOS DE CADA ILHA
   Cada tipo de ilha (o th do mapa) tem o seu lugar de luta: a base
   (praia, mata, campo, cidade, deserto, neve, vulcão, caverna, doce,
   nuvem) pinta o chão e o céu; pinta() põe o que é daquela ilha
   (bolo gigante, cerejeiras, forjas, coral...); amb é o que flutua no ar
   (pétala, folha, esporo, chuva...). Festa na ilha pendura bandeirinhas
   e lanternas por cima de qualquer cenário.
   C (o que pinta() recebe): g, R(x,y,w,h,cor), r() sorteio fixo da ilha,
   W, H, hz (horizonte), VX, noite, disc, line, mix e os desenhos prontos
   (palmeira, arvore, pinheiro, morro, mar, nuvem).
   ===================================================================== */

// pirulito: anéis de duas cores e um palito
function btPirulito(C, x, y, h, rr, c1, c2) {
  C.R(x - 1, y - h, 3, h, '#f6efe6'); C.R(x + 1, y - h, 1, h, '#c8bfb4');
  const cy = y - h - rr + 2; for (let k = rr; k > 0; k -= 2) C.disc(x, cy, k, (k / 2) % 2 ? c1 : c2);
  for (let a = 0; a < 9; a += .25) { const q = a * 1.6, d = a * rr / 9.5; C.R(x + Math.cos(q) * d, cy + Math.sin(q) * d, 1, 1, '#ffffff') }
  C.R(x - rr * .5, cy - rr * .6, 2, 1, '#ffffff')
}
// bengala de doce (listrada, com o gancho em cima)
function btBengala(C, x, y, h, s) {
  const P = []; for (let i = 0; i < h; i++) P.push([x, y - i]); for (let a = 0; a <= Math.PI; a += .12) P.push([x + 6 * s - Math.cos(a) * 6 * s, y - h - Math.sin(a) * 6 * s]);
  P.forEach(([px, py], i) => C.R(px - 2 * s, py, 4 * s, 2, Math.floor(i / 4) % 2 ? '#e5391b' : '#fff6f0'))
}
// cogumelo gigante
function btCogu(C, x, y, h, w, cor) {
  C.R(x - w * .14, y - h, w * .28, h, '#efe6d0'); C.R(x - w * .14, y - h, 2, h, '#fffaf0'); C.R(x + w * .1, y - h, 2, h, '#c8bca0');
  for (let j = 0; j < w * .45; j++) { const ww = Math.round(Math.sqrt(1 - Math.pow(j / (w * .45), 2)) * w / 2); C.R(x - ww, y - h - j, ww * 2, 1, j < 3 ? C.mix(cor, '#000000', .3) : cor) }
  for (let i = 0; i < 6; i++) C.disc(x + (C.r() - .5) * w * .7, y - h - 4 - C.r() * w * .3, 1 + C.r() * 2.5, '#fff6e6')
}
// árvore em flor (cerejeira, ipê)
function btFlorida(C, x, y, s, c1, c2) {
  C.R(x - 2 * s, y - 20 * s, 4 * s, 20 * s, '#4a2e22'); C.line(x, y - 14 * s, x - 9 * s, y - 24 * s, '#4a2e22'); C.line(x, y - 16 * s, x + 10 * s, y - 26 * s, '#4a2e22');
  for (let i = 0; i < 9; i++) C.disc(x + (C.r() - .5) * 30 * s, y - 26 * s - C.r() * 12 * s, (5 + C.r() * 5) * s, i % 3 ? c1 : c2)
  for (let i = 0; i < 16; i++) C.R(x + (C.r() - .5) * 34 * s, y - 20 * s - C.r() * 22 * s, 1, 1, '#ffffff')
}
// casinha com telhado (vilas e cidades)
function btCasa(C, x, y, w, h, parede, telha, noite) {
  C.R(x, y - h, w, h, parede); C.R(x + w - 2, y - h, 2, h, C.mix(parede, '#000000', .25));
  for (let j = 0; j <= w / 2 + 2; j++) C.R(x - 2 + j, y - h - j * .7, w + 4 - j * 2, 1, j % 2 ? telha : C.mix(telha, '#000000', .18));
  C.R(x + w / 2 - 2, y - 8, 4, 8, '#3a2418'); for (let wx = x + 3; wx < x + w - 4; wx += 8) C.R(wx, y - h + 4, 3, 3, noite ? '#ffd27a' : '#2a2430')
}
// bandeirinhas (festa) e lanternas de papel
function btFesta(C) {
  const cores = ['#e5391b', '#ffd23a', '#2f9de0', '#2bb673', '#e8457a', '#ffffff'];
  for (const [y0, sag, x0, x1] of [[8, 18, -10, 410], [34, 12, 40, 360]]) {
    let n = 0; for (let x = x0; x <= x1; x += 2) { const u = (x - x0) / (x1 - x0), y = y0 + Math.sin(u * Math.PI) * sag; C.R(x, y, 2, 1, '#3a2a1a');
      if (x % 14 === 0) { const c = cores[n++ % cores.length]; for (let j = 0; j < 7; j++) C.R(x - 3 + j * .45, y + 1 + j, Math.max(1, 6 - j * .9), 1, c) } }
  }
  for (const [x, y, c] of [[70, 30, '#e5391b'], [150, 42, '#ffd23a'], [250, 42, '#e8457a'], [330, 30, '#ff8a1f']]) { C.R(x, y - 6, 1, 6, '#3a2a1a'); C.disc(x, y + 5, 6, C.mix(c, '#000000', .25), 7); C.disc(x, y + 5, 5, c, 6); C.R(x - 3, y - 1, 7, 1, '#3a2a1a'); C.R(x - 3, y + 11, 7, 1, '#3a2a1a'); C.R(x - 2, y + 2, 1, 5, '#ffffff') }
  // mesa com comes e bebes num canto
  const mx = 356, my = C.hz + 20; C.R(mx - 22, my - 10, 44, 4, '#8a5a32'); C.R(mx - 20, my - 6, 3, 10, '#5a3a20'); C.R(mx + 17, my - 6, 3, 10, '#5a3a20');
  C.R(mx - 16, my - 15, 6, 5, '#f2c230'); C.R(mx - 6, my - 14, 5, 4, '#ffffff'); C.disc(mx + 8, my - 12, 4, '#e5391b', 2); C.R(mx + 14, my - 16, 3, 6, '#7a3a1a')
}

/* ---------- as ilhas ---------- */
const BT_ILHA = {
  // ---------- praias e mar raso ----------
  tropical: {base: 'praia'},
  coral: {base: 'praia', ceu: ['#2a7ab8', '#4fa8d8', '#8ad6ef', '#d6f4f8'], chao: ['#ffe8d0', '#f8d6b8', '#f0c4a0', '#e0ae88'], amb: 'bolha',
    pinta(C) { const coral = (x, y, s, c) => { const galho = (px, py, a, n) => { if (n <= 0) return; let qx = px, qy = py; for (let i = 0; i < 6 * s; i++) { qx += Math.cos(a); qy += Math.sin(a); C.R(qx, qy, 2 * s, 2, c) } galho(qx, qy, a - .5, n - 1); galho(qx, qy, a + .5, n - 1) }; galho(x, y, -Math.PI / 2, 3); C.disc(x, y, 4 * s, C.mix(c, '#000000', .3), 2) };
      coral(20, C.H - 20, 1.6, '#ff6a6a'); coral(44, C.H - 8, 1.2, '#ffb03a'); coral(380, C.hz + 40, 1.1, '#e8457a'); coral(360, C.H - 14, 1.4, '#c87aff');
      for (const [x, y] of [[180, C.H - 10], [250, C.hz + 26]]) { for (let a = 0; a < 6.3; a += 1.26) C.line(x, y, x + Math.cos(a) * 5, y + Math.sin(a) * 4, '#ff8a3a'); C.disc(x, y, 2, '#ffb05a') }
      for (const [x, y, w] of [[90, C.hz + 30, 40], [300, C.H - 30, 30]]) { C.disc(x, y, w / 2, '#4fa8d8', w / 7); C.disc(x - 2, y - 1, w / 2 - 4, '#8ad6ef', w / 7 - 2) } }},
  rosa: {base: 'campo', chao: ['#8ac86a', '#78b85a', '#64a24a', '#4e8a3a'], amb: 'petala', petala: ['#ffb8d0', '#ffffff', '#ff8ab8'],
    pinta(C) { btFlorida(C, 24, C.H - 8, 2.2, '#f2a0c0', '#e27aa8'); btFlorida(C, 380, C.hz + 40, 1.3, '#ffc8dc', '#e8457a'); btFlorida(C, 200, C.hz + 4, .7, '#f2a0c0', '#e27aa8');
      for (let i = 0; i < 160; i++) { const y = C.hz + 4 + C.r() * (C.H - C.hz), x = C.r() * C.W, c = ['#ff8ab8', '#ffffff', '#ffd23a', '#e8457a', '#c87aff'][i % 5]; C.R(x, y, 2, 2, c); C.R(x, y + 2, 1, 2, '#3a7a2a') } }},
  cerej: {base: 'campo', ceu: ['#6a8ac8', '#9ab4e0', '#e8c8d8', '#f8e4ea'], chao: ['#a8c890', '#90b478', '#78a062', '#5e864c'], amb: 'petala', petala: ['#ffc8dc', '#ffe0ea', '#f19ac0'],
    pinta(C) { // telhado de templo ao fundo
      const tx = 300, ty = C.hz - 4; C.R(tx - 22, ty - 18, 44, 18, '#8a3a32'); C.R(tx - 22, ty - 18, 44, 2, '#5a2420'); for (let j = 0; j < 10; j++) C.R(tx - 32 + j * .6, ty - 22 - j, 64 - j * 1.2, 1, j % 2 ? '#3a3a46' : '#2a2a34'); C.R(tx - 36, ty - 22, 72, 2, '#2a2a34');
      // portal vermelho
      C.R(110, C.hz - 34, 3, 40, '#c8302a'); C.R(150, C.hz - 34, 3, 40, '#c8302a'); C.R(104, C.hz - 36, 56, 4, '#c8302a'); C.R(100, C.hz - 39, 64, 3, '#2a2a34'); C.R(108, C.hz - 28, 48, 2, '#c8302a');
      btFlorida(C, 22, C.H - 6, 2.4, '#f19ac0', '#ffc8dc'); btFlorida(C, 384, C.hz + 46, 1.5, '#f19ac0', '#ffc8dc'); btFlorida(C, 230, C.hz + 2, .8, '#f19ac0', '#ffc8dc') }},
  nuvem: {base: 'nuvem', ceu: ['#5a9ae0', '#8ac0f0', '#c0e0fa', '#eaf6ff'], chao: ['#ffffff', '#f2f6fc', '#e2eaf6', '#cad6ea'], amb: 'nuvemP',
    pinta(C) { for (let i = 0; i < 6; i++) C.nuvem(20 + i * 70 + C.r() * 20, C.hz - 6 - C.r() * 20, 1.2 + C.r(), '#ffffff', '#d6e4f4');
      for (let i = 0; i < 24; i++) { const x = C.r() * C.W, y = C.hz + 10 + C.r() * (C.H - C.hz); if (x > 40 && x < 360 && y > 150) continue; C.disc(x, y + 2, 10 + C.r() * 10, '#c6d4ea', 5); C.disc(x - 2, y - 1, 8 + C.r() * 8, '#ffffff', 4) }
      for (let y = C.hz + 6; y < C.H; y += 9) for (let x = (y * 5) % 23; x < C.W; x += 23) C.disc(x, y, 6 + (y - C.hz) / 10, '#dfe8f6', 2)
      // casinha com telhado dourado flutuando
      btCasa(C, 330, C.hz - 6, 26, 16, '#ffffff', '#f6d36b', C.noite); C.nuvem(343, C.hz - 2, .9, '#ffffff', '#d6e4f4') }},
  // ---------- doces ----------
  doce: {base: 'doce', ceu: ['#e88ab8', '#f6aecb', '#fdd2e2', '#fff0f6'], chao: ['#fff0f4', '#ffdbe8', '#f8c0d4', '#eaa2bf'], ceuN: ['#2a1a4a', '#4a2a6a', '#7a3a7a', '#a84a8a'], amb: 'granulado',
    pinta(C) { const hz = C.hz, R = C.R;
      // morrinhos de chantilly ao fundo
      C.morro(hz, 10, '#ffe6f0', .03, '#ffffff');
      // o bolo gigante
      const bx = 248, by = hz + 6;
      const andar = (w, h, y, cor, cobre) => { R(bx - w / 2, y - h, w, h, cor); R(bx + w / 2 - 4, y - h, 4, h, C.mix(cor, '#000000', .2)); R(bx - w / 2, y - h, 3, h, C.mix(cor, '#ffffff', .25));
        for (let x = -w / 2; x < w / 2; x++) { const d = 3 + Math.round(Math.abs(Math.sin(x * .55)) * 5 * (Math.abs(Math.sin(x * .13)) > .5 ? 1 : .3)); R(bx + x, y - h - 1, 1, d, cobre) } R(bx - w / 2 - 2, y - h - 3, w + 4, 3, cobre);
        for (let x = -w / 2 + 6; x < w / 2 - 4; x += 10) { C.disc(bx + x, y - h - 5, 3, '#ffffff'); C.R(bx + x - 1, y - h - 7, 2, 2, '#e5391b') } return y - h - 3 };
      let y = andar(150, 34, by, '#7a3a2a', '#fff0f4'); y = andar(108, 28, y, '#f48ab0', '#ffffff'); y = andar(66, 22, y, '#fff6e0', '#f48ab0');
      for (let i = -2; i <= 2; i++) { const cx = bx + i * 10; R(cx - 1, y - 12, 3, 12, ['#2f9de0', '#ffd23a', '#2bb673', '#e8457a', '#c87aff'][i + 2]); R(cx, y - 16, 1, 3, '#ffd23a') }
      C.disc(bx, y - 22, 6, '#c8102a'); C.R(bx - 2, y - 25, 2, 2, '#ff8a9a'); C.line(bx, y - 28, bx + 3, y - 34, '#3a7a2a');
      // pirulitos, bengalas, jujubas e rosquinha
      btPirulito(C, 26, C.H - 30, 60, 16, '#ff5a9a', '#ffffff'); btPirulito(C, 92, hz + 8, 30, 9, '#2f9de0', '#fff27a'); btPirulito(C, 382, hz + 30, 44, 12, '#2bb673', '#ffffff');
      btBengala(C, 360, C.H - 8, 50, 1.4); btBengala(C, 150, hz + 6, 22, .8);
      for (const [x, yy, c] of [[60, C.H - 8, '#2bb673'], [76, C.H - 4, '#ffd23a'], [330, hz + 40, '#e5391b'], [200, C.H - 6, '#c87aff'], [130, hz + 30, '#2f9de0']]) { for (let j = 0; j < 7; j++) R(x - 7 + j * .5, yy - j, 14 - j, 1, j > 4 ? C.mix(c, '#ffffff', .4) : c); for (let i = 0; i < 4; i++) R(x - 5 + C.r() * 10, yy - 1 - C.r() * 5, 1, 1, '#ffffff') }
      const dx = 300, dy = C.H - 18; C.disc(dx, dy, 14, '#c8864a', 6); C.disc(dx, dy - 1, 13, '#f48ab0', 5); C.disc(dx, dy - 1, 4, '#c8864a', 2); C.disc(dx, dy - 1, 3, '#ffdbe8', 1); for (let i = 0; i < 10; i++) R(dx - 11 + C.r() * 22, dy - 5 + C.r() * 7, 2, 1, ['#ffd23a', '#2f9de0', '#ffffff', '#2bb673'][i % 4]);
      // granulado no chão
      for (let i = 0; i < 320; i++) R(C.r() * C.W, hz + 4 + C.r() * (C.H - hz), 2, 1, ['#e5391b', '#ffd23a', '#2f9de0', '#2bb673', '#ffffff', '#c87aff'][i % 6]) },
    vive(g, S, t) { // chamas das velas
      const y = S.hz + 6 - 34 - 3 - 28 - 3 - 22 - 3; for (let i = -2; i <= 2; i++) { const x = 248 + i * 10, f = Math.sin(t / 90 + i) > 0 ? 1 : 0; g.fillStyle = '#ff8a1f'; g.fillRect(x - 1, y - 17 - f, 3, 3); g.fillStyle = '#fff2a0'; g.fillRect(x, y - 16 - f, 1, 2) } }},
  // ---------- matas ----------
  mata: {base: 'mata'},
  mangue: {base: 'mata', chao: ['#6a7a4a', '#5a6a3e', '#4a5a32', '#3a4a28'], amb: 'vagalume',
    pinta(C) { for (const [x, y, w] of [[80, C.hz + 26, 60], [320, C.H - 26, 50], [200, C.hz + 8, 80]]) { C.disc(x, y, w / 2, '#3a5a5a', w / 8); C.disc(x, y - 1, w / 2 - 3, '#4a7070', w / 8 - 1); C.R(x - w / 4, y - 1, w / 3, 1, '#8ab0a8') }
      for (const x of [16, 384]) for (let k = 0; k < 7; k++) { const kx = x + (k - 3) * 5; C.line(x, C.H - 50, kx, C.H - 6, '#4a3424'); C.line(x + 1, C.H - 50, kx + 1, C.H - 6, '#3a2618') } }},
  cogumelo: {base: 'mata', ceu: ['#2a3a5a', '#4a5a7a', '#7a8aa0', '#a8b8c0'], chao: ['#5f8a52', '#4f7a44', '#3f6a38', '#305a2c'], amb: 'esporo',
    pinta(C) { btCogu(C, 26, C.H - 4, 70, 70, '#c8443c'); btCogu(C, 376, C.hz + 40, 40, 46, '#e07a3a'); btCogu(C, 140, C.hz + 2, 24, 30, '#c8443c'); btCogu(C, 290, C.hz + 4, 30, 36, '#8a5ac8'); btCogu(C, 70, C.hz + 18, 14, 18, '#e8c25a') }},
  bambu: {base: 'mata', chao: ['#8ab868', '#76a456', '#628e46', '#4e7838'], amb: 'folha', folha: ['#8fcf4a', '#6aa83a'],
    pinta(C) { const vara = (x, y, h, w, c) => { for (let yy = 0; yy < h; yy++) { C.R(x, y - yy, w, 1, yy % 22 === 0 ? C.mix(c, '#000000', .35) : c); C.R(x, y - yy, 1, 1, C.mix(c, '#ffffff', .3)) } for (let k = 0; k < 4; k++) { const fy = y - 20 - k * 30; C.line(x + w, fy, x + w + 10, fy - 4, '#6aa83a'); C.line(x, fy - 8, x - 9, fy - 12, '#6aa83a') } };
      for (let i = 0; i < 14; i++) vara(i * 30 + C.r() * 10, C.hz + 2, 90, 3, '#7aa84a');
      for (const x of [6, 18, 30, 366, 380, 392]) vara(x, C.H, 250, 6, '#8fcf4a') }},
  outono: {base: 'mata', chao: ['#a89a5a', '#94844a', '#7e6e3c', '#68582e'], amb: 'folha', folha: ['#e07a2a', '#f2c230', '#c8442a'],
    pinta(C) { for (let i = 0; i < 10; i++) C.arvore(i * 42 + C.r() * 20, C.hz + 2, .8, i % 2 ? '#e07a2a' : '#f2a03a', '#c8582a'); C.arvore(16, C.H - 6, 2, '#e07a2a', '#b8482a'); C.arvore(390, C.H - 4, 1.7, '#f2a03a', '#c8582a');
      for (let i = 0; i < 200; i++) C.R(C.r() * C.W, C.hz + 6 + C.r() * (C.H - C.hz), 2, 1, ['#e07a2a', '#f2c230', '#c8442a'][i % 3]) }},
  pantano: {base: 'mata', ceu: ['#3a4a3a', '#5a6a4a', '#8a9a6a', '#a8b088'], chao: ['#4a5a34', '#3e4e2c', '#324024', '#26321c'], amb: 'neblina',
    pinta(C) { for (const [x, y, w] of [[100, C.hz + 30, 90], [300, C.H - 30, 70]]) { C.disc(x, y, w / 2, '#2a3a24', w / 8); C.disc(x, y, w / 2 - 3, '#3a4a2a', w / 8 - 1); for (let i = 0; i < 6; i++) C.disc(x + (C.r() - .5) * w * .7, y + (C.r() - .5) * 4, 3, '#5a7a3a', 1) }
      const seca = (x, y, s) => { C.R(x - 2 * s, y - 40 * s, 4 * s, 40 * s, '#2a2418'); C.line(x, y - 30 * s, x - 14 * s, y - 44 * s, '#2a2418'); C.line(x, y - 24 * s, x + 12 * s, y - 36 * s, '#2a2418'); C.line(x - 8 * s, y - 38 * s, x - 10 * s, y - 50 * s, '#2a2418') }; seca(24, C.H - 4, 1.6); seca(370, C.hz + 30, 1); seca(180, C.hz + 2, .6) }},
  sombra: {base: 'mata', ceu: ['#140c24', '#24183a', '#3a2a52', '#4a3a62'], chao: ['#4a3f5c', '#3e344e', '#322a40', '#262032'], amb: 'neblina', sempreNoite: 1,
    pinta(C) { const seca = (x, y, s) => { C.R(x - 2 * s, y - 50 * s, 4 * s, 50 * s, '#140c1c'); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * .5; C.line(x, y - 40 * s, x + Math.cos(a) * 24 * s, y - 40 * s + Math.sin(a) * 24 * s, '#140c1c') } }; seca(20, C.H - 4, 1.8); seca(380, C.hz + 36, 1.1); seca(150, C.hz + 2, .5);
      for (let i = 0; i < 5; i++) { const x = 40 + C.r() * 320, y = C.hz - 10 + C.r() * 20; C.R(x, y, 2, 1, '#ffe03a'); C.R(x + 5, y, 2, 1, '#ffe03a') } }},
  // ---------- campos ----------
  pampa: {base: 'campo', amb: 'vento',
    pinta(C) { const arau = (x, y, s) => { C.R(x - s, y - 44 * s, 2 * s + 1, 44 * s, '#4a3424'); for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .38; C.line(x, y - 40 * s, x + Math.cos(a) * 20 * s, y - 40 * s + Math.sin(a) * 8 * s, '#4a3424') }
        C.disc(x, y - 46 * s, 24 * s, '#1f4a32', 5 * s); C.disc(x, y - 48 * s, 20 * s, '#2a5a3a', 4 * s); C.disc(x - 6 * s, y - 50 * s, 10 * s, '#3a6a46', 2 * s) };
      arau(40, C.hz + 4, .8); arau(300, C.hz + 2, .6); arau(372, C.H - 8, 1.5);
      for (let i = 0; i < 4; i++) { const x = 140 + i * 30; C.R(x, C.hz + 10, 1, 8, '#6a4a2a') } C.R(140, C.hz + 12, 92, 1, '#6a4a2a') }},
  trigo: {base: 'campo', chao: ['#e8d080', '#dcc068', '#ceae54', '#bc9a42'], amb: 'vento',
    pinta(C) { // moinho
      const mx = 330, my = C.hz + 2; for (let j = 0; j < 40; j++) C.R(mx - 8 + j * .1, my - j, 16 - j * .2, 1, j % 6 ? '#e9e3d3' : '#c8c0b0'); C.R(mx - 10, my - 46, 20, 6, '#b5563c'); C.R(mx - 2, my - 8, 4, 8, '#5a3a20');
      for (let a = .3; a < 6.3; a += Math.PI / 2) C.line(mx, my - 40, mx + Math.cos(a) * 26, my - 40 + Math.sin(a) * 26, '#6a4a2a');
      for (let i = 0; i < 300; i++) { const y = C.hz + 6 + C.r() * (C.H - C.hz), x = C.r() * C.W, k = (y - C.hz) / (C.H - C.hz), h = 2 + Math.round(k * 8); C.R(x, y - h, 1, h, '#c8a040'); C.R(x, y - h - 2, 1, 2, '#f2d870') }
      for (let i = 0; i < 3; i++) btCasa(C, 30 + i * 40, C.hz + 2, 20, 12, '#e9e3d3', '#b5563c', C.noite) }},
  lavanda: {base: 'campo', chao: ['#a898d0', '#9482c0', '#7e6aac', '#685496'], amb: 'petala', petala: ['#c8a8f0', '#9a86c8'],
    pinta(C) { for (let y = C.hz + 6; y < C.H; y += 4 + Math.round((y - C.hz) * .1)) { const k = (y - C.hz) / (C.H - C.hz); for (let x = (y * 3) % 7; x < C.W; x += 3 + k * 4) { C.R(x, y - 1 - k * 4, 1 + k * 2, 2 + k * 4, k > .5 ? '#7a5ab8' : '#9a7ad0'); C.R(x, y - 2 - k * 5, 1, 1, '#d8c0ff') } }
      btCasa(C, 300, C.hz + 2, 30, 18, '#e9e3d3', '#b5563c', C.noite) }},
  savana: {base: 'campo', ceu: ['#d8883a', '#f2b05a', '#f8d68a', '#fcecc0'], chao: ['#dcc06a', '#ccac56', '#b89646', '#a08036'], amb: 'poeira',
    pinta(C) { const acacia = (x, y, s) => { C.R(x - s, y - 26 * s, 2 * s, 26 * s, '#4a3424'); C.line(x, y - 20 * s, x - 10 * s, y - 30 * s, '#4a3424'); C.line(x, y - 20 * s, x + 12 * s, y - 30 * s, '#4a3424'); for (let j = 0; j < 5 * s; j++) C.R(x - 22 * s + j, y - 32 * s - j, 44 * s - j * 2, 1, j % 2 ? '#5a7a2a' : '#4a6a24') }; acacia(320, C.hz + 2, 1.2); acacia(60, C.hz + 2, .7); acacia(380, C.H - 6, 2) }},
  jade: {base: 'campo', ceu: ['#3a7a8a', '#6aa8a8', '#a8d8c8', '#e0f2e6'], chao: ['#5aa880', '#4a9670', '#3a8260', '#2c6e50'], amb: 'folha', folha: ['#2a8a6a', '#8ad8b0'],
    pinta(C) { const tx = 90, ty = C.hz + 2; for (let k = 0; k < 3; k++) { const w = 40 - k * 10, y = ty - k * 18; C.R(tx - w / 2 + 4, y - 14, w - 8, 14, '#c8302a'); for (let j = 0; j < 6; j++) C.R(tx - w / 2 - 6 + j, y - 14 - j, w + 12 - j * 2, 1, j % 2 ? '#2a8a6a' : '#1f6a52') } C.R(tx - 1, ty - 64, 2, 10, '#e8c25a');
      for (const [x, y, s] of [[340, C.hz + 30, 1], [20, C.H - 10, 1.6]]) { for (let j = 0; j < 20 * s; j++) C.R(x - 10 * s + j * .2, y - j, 20 * s - j * .4, 1, j % 3 ? '#3aa880' : '#6ad8a8') } }},
  // ---------- cidades ----------
  cidade: {base: 'cidade'},
  colorido: {base: 'cidade', pinta(C) { const T = ['#ef6a3a', '#f2c230', '#2f9de0', '#e8457a', '#2bb673']; for (let i = 0; i < 8; i++) btCasa(C, 4 + i * 50 + C.r() * 10, C.hz + 4, 26 + C.r() * 10, 16 + C.r() * 10, C.mix(T[i % 5], '#ffffff', .55), T[(i + 2) % 5], C.noite) }},
  forte: {base: 'cidade', chao: ['#9a9a9a', '#8a8a8c', '#78787c', '#66666c'],
    pinta(C) { const y = C.hz + 2; C.R(0, y - 40, C.W, 40, '#8a8f9e'); for (let x = 0; x < C.W; x += 12) C.R(x, y - 46, 7, 6, '#8a8f9e'); for (let yy = y - 36; yy < y; yy += 7) for (let x = (yy % 14 ? 0 : 6); x < C.W; x += 12) C.R(x, yy, 11, 1, '#6a6f7e');
      for (const x of [60, 340]) { C.R(x - 16, y - 70, 32, 70, '#9aa0ae'); for (let k = -16; k < 16; k += 8) C.R(x + k, y - 76, 5, 6, '#9aa0ae'); C.R(x, y - 96, 1, 22, '#3a3a40'); C.R(x + 1, y - 96, 14, 9, '#3d5f9a'); C.R(x + 1, y - 92, 14, 1, '#ffffff') }
      const canhao = (x, yy, d) => { C.disc(x, yy, 6, '#5a3a20'); C.R(x - 2, yy - 6, 18 * d, 6, '#2a2a30'); C.R(x - 2, yy - 6, 18 * d, 1, '#5a5a62') }; canhao(24, C.H - 20, 1); canhao(380, C.H - 26, -1) }},
  ouro: {base: 'cidade', ceu: ['#c88a2a', '#e8b84a', '#f8dc8a', '#fff2c8'], chao: ['#e8cc70', '#dcb85a', '#cca448', '#b88e38'], amb: 'brilho',
    pinta(C) { for (let i = 0; i < 6; i++) btCasa(C, 10 + i * 66, C.hz + 4, 34, 22, '#fff1b8', '#d8a830', C.noite);
      for (const [x, y] of [[30, C.H - 6], [370, C.H - 14], [200, C.hz + 30]]) for (let j = 0; j < 10; j++) C.R(x - 12 + j, y - j, 24 - j * 2, 1, j % 2 ? '#ffd23a' : '#e8a820') }},
  capital: {base: 'cidade', pinta(C) { const y = C.hz + 2; // castelo no alto
      C.R(170, y - 80, 60, 80, '#c8c0b0'); for (let k = 0; k < 60; k += 10) C.R(170 + k, y - 86, 6, 6, '#c8c0b0'); for (const x of [160, 232]) { C.R(x, y - 104, 18, 104, '#d8d0c0'); for (let j = 0; j < 12; j++) C.R(x - 3 + j * .25, y - 104 - j, 24 - j * .5, 1, '#3d5f9a') } C.R(196, y - 30, 8, 30, '#3a2418');
      for (let wy = y - 70; wy < y - 34; wy += 12) for (let wx = 176; wx < 226; wx += 10) C.R(wx, wy, 3, 5, C.noite ? '#ffd27a' : '#2a2430') }},
  especiaria: {base: 'cidade', chao: ['#e0b880', '#d4a670', '#c49460', '#b08050'], amb: 'poeira',
    pinta(C) { const banca = (x, y, c1, c2) => { C.R(x, y - 26, 2, 26, '#5a3a20'); C.R(x + 38, y - 26, 2, 26, '#5a3a20'); for (let i = 0; i < 40; i += 4) C.R(x + i, y - 30, 4, 6, i % 8 ? c1 : c2); C.R(x, y - 10, 40, 4, '#8a5a32');
        for (let i = 0; i < 4; i++) { C.disc(x + 6 + i * 9, y - 12, 4, ['#e07a3a', '#f2c230', '#b5563c', '#6a3a2a'][i], 2) } }; banca(6, C.H - 30, '#e07a3a', '#f6e7c8'); banca(346, C.hz + 40, '#b5563c', '#f6e7c8'); banca(140, C.hz + 8, '#2f9de0', '#ffffff');
      for (const [x, y] of [[80, C.H - 10], [320, C.H - 8]]) { C.R(x - 8, y - 12, 16, 12, '#8a5a32'); C.R(x - 8, y - 12, 16, 2, '#5a3a20'); C.disc(x, y - 13, 6, '#c8442a', 2) } }},
  ferro: {base: 'cidade', ceu: ['#4a4a52', '#6a6a72', '#9a8a7a', '#c8a888'], chao: ['#7a7670', '#6a6660', '#5a5650', '#4a4640'], amb: 'fagulha',
    pinta(C) { for (const [x, h] of [[40, 70], [120, 50], [300, 80], [360, 60]]) { C.R(x - 6, C.hz - h, 12, h, '#4a4448'); C.R(x - 8, C.hz - h - 4, 16, 4, '#3a3438'); for (let i = 0; i < 6; i++) C.disc(x + i * 4 + C.r() * 6, C.hz - h - 10 - i * 8, 6 + i * 2, 'rgba(70,64,64,.55)') }
      const bigorna = (x, y) => { C.R(x - 12, y - 10, 24, 4, '#3a3a40'); C.R(x - 4, y - 6, 8, 6, '#2a2a30'); C.R(x - 8, y, 16, 3, '#2a2a30'); C.R(x + 12, y - 10, 5, 2, '#3a3a40') }; bigorna(30, C.H - 14); bigorna(370, C.hz + 40);
      const forno = (x, y) => { C.R(x - 16, y - 24, 32, 24, '#6a4a3a'); C.R(x - 8, y - 14, 16, 12, '#2a1410'); C.R(x - 6, y - 10, 12, 8, '#ff8a1f'); C.R(x - 4, y - 8, 8, 4, '#ffd23a') }; forno(80, C.hz + 30); forno(330, C.H - 8) }},
  // ---------- terra seca ----------
  deserto: {base: 'deserto', pinta(C) { // oásis e palmeira ao fundo
      C.disc(110, C.hz + 14, 30, '#3a8ab0', 5); C.disc(110, C.hz + 13, 26, '#5ab0d0', 3); C.palmeira(92, C.hz + 10, 30, .6); C.palmeira(130, C.hz + 12, 24, .5);
      for (let j = 0; j < 30; j++) C.R(290 - 15 + j * .5, C.hz - 2 - j, 30 - j, 1, j % 3 ? '#e2b870' : '#c8985a') }},
  sertao: {base: 'deserto', chao: ['#d8b07a', '#c89c66', '#b48654', '#9a7044'], amb: 'poeira',
    pinta(C) { for (let i = 0; i < 40; i++) { let x = C.r() * C.W, y = C.hz + 8 + C.r() * (C.H - C.hz - 8); for (let j = 0; j < 8; j++) { const nx = x + (C.r() - .5) * 8, ny = y + (C.r() - .3) * 4; C.line(x, y, nx, ny, '#8a6040'); x = nx; y = ny } }
      const seca = (x, y, s) => { C.R(x - s, y - 26 * s, 2 * s, 26 * s, '#5a4030'); C.line(x, y - 18 * s, x - 10 * s, y - 28 * s, '#5a4030'); C.line(x, y - 14 * s, x + 9 * s, y - 24 * s, '#5a4030') }; seca(300, C.hz + 4, 1); seca(30, C.hz + 30, 1.4) }},
  dunas: {base: 'deserto', chao: ['#f6eed4', '#eee2c0', '#e2d2a8', '#d4c090'], pinta(C) { C.disc(300, C.hz + 18, 50, '#3a9ad0', 6); C.disc(300, C.hz + 17, 46, '#6ac0e8', 4); for (let i = 0; i < 3; i++) C.morro(C.hz + 4, 14 - i * 3, ['#f2e8c8', '#e8dab0', '#dcc898'][i], .015 + i * .01) }},
  salina: {base: 'deserto', ceu: ['#5a9ad8', '#8ac0e8', '#c8e2f4', '#f2f8fc'], chao: ['#f8f6f0', '#eeeae0', '#e0dcd0', '#d0cabc'], amb: 'brilho',
    pinta(C) { for (const [x, y, w] of [[70, C.hz + 14, 70], [250, C.hz + 10, 90], [150, C.hz + 40, 110], [330, C.hz + 52, 80], [40, C.H - 30, 60]]) { const h = 3 + (y - C.hz) * .08; C.R(x - w / 2, y, w, h, '#a8d0e8'); C.R(x - w / 2, y, w, 1, '#e6f4fa'); C.R(x - w / 2 + 3, y + h - 1, w * .4, 1, '#d8eef8'); C.R(x - w / 2 - 1, y + h, w + 2, 1, '#c8c2b4') }
      for (const [x, y, s] of [[30, C.H - 10, 1.4], [370, C.hz + 30, 1], [180, C.hz + 4, .6]]) for (let j = 0; j < 14 * s; j++) C.R(x - 14 * s + j, y - j, 28 * s - j * 2, 1, j % 3 ? '#ffffff' : '#e6e2d8') }},
  // ---------- frio ----------
  frio: {base: 'neve', amb: 'neve'},
  gelo: {base: 'neve', ceu: ['#4a6a9a', '#7a9ac8', '#b8d0ea', '#e6f0fa'], amb: 'neve',
    pinta(C) { const ponta = (x, y, h, w) => { for (let j = 0; j < h; j++) { const ww = Math.round(w * (1 - j / h)); C.R(x - ww, y - j, ww * 2, 1, j % 5 ? '#a8e2ff' : '#e6f8ff'); C.R(x - ww, y - j, 1, 1, '#ffffff') } }; ponta(30, C.H - 4, 80, 12); ponta(52, C.H - 8, 46, 8); ponta(376, C.hz + 40, 60, 10); ponta(200, C.hz + 2, 30, 6) }},
  cristal: {base: 'neve', ceu: ['#3a3a7a', '#5a6aa8', '#9ab8e0', '#d8ecf8'], chao: ['#dceef6', '#cce2f0', '#b8d4e8', '#a0c2dc'], amb: 'brilho',
    pinta(C) { const cri = (x, y, h, w, c) => { for (let j = 0; j < h; j++) { const ww = j > h * .8 ? Math.round(w * (1 - (j - h * .8) / (h * .2))) : w; C.R(x - ww, y - j, ww, 1, c); C.R(x, y - j, ww, 1, C.mix(c, '#ffffff', .45)) } };
      cri(24, C.H - 4, 70, 9, '#7fc6ff'); cri(44, C.H - 6, 40, 6, '#c8a8ff'); cri(378, C.hz + 40, 56, 8, '#7fe6ff'); cri(360, C.hz + 46, 30, 5, '#ff9ae0'); cri(180, C.hz + 2, 24, 4, '#7fe6ff'); cri(240, C.hz, 18, 3, '#c8a8ff') }},
  // ---------- fogo e pedra ----------
  fogo: {base: 'vulcao'},
  basalto: {base: 'campo', ceu: ['#2a2a3a', '#4a4a5a', '#7a6a6a', '#a8887a'], chao: ['#3a3634', '#322e2c', '#2a2624', '#221e1c'], amb: 'poeira',
    pinta(C) { const col = (x, y, h, w) => { for (let i = 0; i < 3; i++) { const cx = x + i * w, hh = h - i * 6 + Math.round(C.r() * 8); C.R(cx, y - hh, w, hh, i % 2 ? '#2a2628' : '#3a3438'); C.R(cx, y - hh, w, 2, '#5a5458'); C.R(cx, y - hh, 1, hh, '#4a4448') } }; col(6, C.H, 90, 10); col(350, C.hz + 46, 60, 9); col(160, C.hz + 2, 26, 6) }},
  // ---------- lugares escuros ----------
  osso: {base: 'caverna', pinta(C) { // rochedo de caveira ao fundo
      const x = 200, y = C.hz - 10; C.disc(x, y - 20, 34, '#cfc6ae', 28); C.R(x - 20, y, 40, 14, '#cfc6ae'); C.disc(x - 12, y - 18, 8, '#1a1418'); C.disc(x + 12, y - 18, 8, '#1a1418'); for (let k = -3; k <= 3; k++) C.R(x + k * 5 - 1, y + 2, 3, 8, '#1a1418');
      for (let i = 0; i < 6; i++) { const bx = C.r() * C.W, by = C.hz + 20 + C.r() * (C.H - C.hz - 24); if (bx > 60 && bx < 340 && by > 160) continue; C.R(bx - 6, by, 12, 2, '#e6dcc4'); C.disc(bx - 6, by + 1, 2, '#e6dcc4'); C.disc(bx + 6, by + 1, 2, '#e6dcc4') } }},
  fantasma: {base: 'caverna', amb: 'alma', pinta(C) { // casco do navio-ilha
      for (let j = 0; j < 30; j++) C.R(60 + j, C.hz - 30 + j, 280 - j * 2, 1, j % 4 ? '#3a2e28' : '#2a201c'); C.R(196, C.hz - 90, 4, 62, '#2a201c'); for (let j = 0; j < 30; j++) C.R(200, C.hz - 86 + j, 26 - Math.abs(j - 15), 1, 'rgba(200,200,190,.35)') }},
  prisao: {base: 'caverna', pinta(C) { for (const x0 of [0, 340]) { for (let x = x0 + 6; x < x0 + 60; x += 9) { C.R(x, C.hz - 40, 3, C.H, '#3a3a40'); C.R(x, C.hz - 40, 1, C.H, '#6a6a72') } C.R(x0, C.hz - 40, 60, 4, '#2a2a30'); C.R(x0, C.hz + 30, 60, 3, '#2a2a30') } }},
  tormenta: {base: 'praia', ceu: ['#1a2230', '#2a3444', '#3a4656', '#4a5868'], chao: ['#9a9a8a', '#8a8a7a', '#7a7a6a', '#6a6a5a'], amb: 'chuva', sempreNoite: 0,
    pinta(C) { for (let i = 0; i < 5; i++) C.nuvem(40 + i * 80, 20 + C.r() * 20, 1.6, '#3a4454', '#262e3a') },
    vive(g, S, t) { const k = (t % 4200); if (k < 120) { g.fillStyle = `rgba(230,240,255,${(1 - k / 120) * .45})`; g.fillRect(0, 0, BT_W, BT_H) } }}
};
// partículas de ambiente (uma a cada tanto, por trás dos lutadores)
function btAmbPart(S, part) {
  const T = BT_ILHA[S.th] || {}, amb = T.amb, W = BT_W, hz = S.hz, R = Math.random;
  if (S.festa && R() < .3) part({x: R() * W, y: -4, vx: (R() - .5) * .03, vy: .03 + R() * .02, life: 7000, c: ['#e5391b', '#ffd23a', '#2f9de0', '#2bb673', '#e8457a'][Math.floor(R() * 5)], s: R() < .4 ? 2 : 1, fundo: 1, pisca: R() < .3});
  if (!amb) return;
  const ch = {chuva: 1, neve: .5, petala: .25, folha: .2, granulado: .2, esporo: .2, bolha: .15, brilho: .2, fagulha: .25, neblina: .06, alma: .04, nuvemP: .05, vento: .15, poeira: .15, vagalume: .18}[amb] || .15;
  if (R() > ch) return;
  if (amb === 'chuva') for (let i = 0; i < 3; i++) part({x: R() * (W + 80) - 40, y: -6, vx: -.06, vy: .45, life: 700, c: '#9ab0c8', s: 1, fundo: 0, a: .6, risco: 1});
  else if (amb === 'petala' || amb === 'folha') { const L = T[amb] || ['#ffc8dc']; part({x: R() * (W + 60), y: -4, vx: -.02 - R() * .02, vy: .02 + R() * .015, life: 9000, c: L[Math.floor(R() * L.length)], s: 2, fundo: 1, osc: 1}) }
  else if (amb === 'granulado') part({x: R() * W, y: -4, vx: 0, vy: .04, life: 6000, c: ['#e5391b', '#ffd23a', '#2f9de0', '#2bb673', '#ffffff'][Math.floor(R() * 5)], s: 1, fundo: 1});
  else if (amb === 'esporo') part({x: R() * W, y: hz + R() * 120, vx: (R() - .5) * .01, vy: -.008, life: 5000, c: R() < .5 ? '#c8ff8a' : '#8affe0', s: 1, pisca: 1, fundo: 1});
  else if (amb === 'bolha') part({x: R() * W, y: BT_H, vx: 0, vy: -.03, life: 5000, c: '#d8f4ff', s: 1, fundo: 1, a: .7});
  else if (amb === 'brilho') part({x: R() * W, y: hz + R() * (BT_H - hz), vx: 0, vy: 0, life: 700, c: '#ffffff', s: 1, pisca: 1, fundo: 1});
  else if (amb === 'fagulha') part({x: R() * W, y: BT_H, vx: (R() - .5) * .03, vy: -.05 - R() * .04, life: 3000, c: R() < .5 ? '#ff8a1f' : '#ffd23a', s: 1, fundo: 1});
  else if (amb === 'neve') part({x: R() * (W + 60) - 30, y: -4, vx: .01 + R() * .01, vy: .025 + R() * .02, life: 9000, c: '#ffffff', s: R() < .3 ? 2 : 1, fundo: 1});
  else if (amb === 'neblina' || amb === 'nuvemP') part({x: -20, y: hz + R() * 90, vx: .02 + R() * .01, vy: 0, life: 22000, c: amb === 'nuvemP' ? '#ffffff' : '#b8c0b0', s: 5, w: 50, fundo: 1, a: .12, fade: 0});
  else if (amb === 'alma') part({x: R() * W, y: hz + 20 + R() * 80, vx: (R() - .5) * .01, vy: -.01, life: 4000, c: '#9affd8', s: 2, pisca: 1, fundo: 1, a: .7});
  else if (amb === 'vento') part({x: -10, y: hz + R() * 120, vx: .2, vy: 0, life: 2400, c: '#f2f6e8', s: 1, w: 8, fundo: 1, a: .5});
  else if (amb === 'poeira') part({x: R() * W, y: hz + R() * 120, vx: .008, vy: -.003, life: 5000, c: '#e8d8b0', s: 1, fundo: 1, a: .5});
  else if (amb === 'vagalume') part({x: R() * W, y: hz + R() * 100, vx: (R() - .5) * .02, vy: (R() - .5) * .01, life: 3000, c: '#e8ff8a', s: 1, pisca: 1, fundo: 1});
}
