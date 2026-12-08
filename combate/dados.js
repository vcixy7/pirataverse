/* =====================================================================
   COMBATE POR TURNOS — DADOS
   Tudo o que define uma luta sem desenhar nada: elementos, estados,
   habilidades e cenários. Para criar uma habilidade nova basta somar
   uma entrada em BT_HAB: a arena lê os campos e monta a animação.
   ===================================================================== */

// tela interna da arena (pixels de arte); o CSS só amplia, sem borrar
const BT_W = 400, BT_H = 250;

/* ---------- elementos dos poderes ----------
   c: paleta (clara -> escura) · fx: efeito no alvo · traj: como chega
   ('projetil' sai da mão e voa, 'feixe' liga a mão ao alvo, 'ceu' cai de cima,
    'chao' brota do chão, 'contato' vai até o alvo)
   area: atinge todos do outro lado · st: estado que pode deixar [nome, chance] */
const BT_EL = {
  fogo:   {n: 'fogo',        c: ['#fff6c2', '#ffd23a', '#ff8a1f', '#e5391b', '#7a1d10'], fx: 'explosao', traj: 'projetil', st: ['queima', .55], anim: 'lancar', v: 'lançou uma bola de fogo'},
  luz:    {n: 'luz',         c: ['#ffffff', '#fffbd6', '#ffe97a', '#f2c230', '#9a7a10'], fx: 'clarao', traj: 'feixe', st: ['cego', .35], anim: 'apontar', v: 'disparou um feixe de luz'},
  raio:   {n: 'relâmpago',   c: ['#ffffff', '#e8f6ff', '#9ad8ff', '#4fa8ff', '#2a4ab8'], fx: 'faisca', traj: 'ceu', st: ['choque', .45], anim: 'erguer', v: 'chamou um raio', cadeia: 2},
  agua:   {n: 'água',        c: ['#ffffff', '#c6f0ff', '#6fd0f2', '#2f8fd0', '#1a4f8a'], fx: 'respingo', traj: 'projetil', st: ['molhado', .8], anim: 'lancar', v: 'soltou um jato d’água', arco: 1},
  vento:  {n: 'vento',       c: ['#ffffff', '#e8fff4', '#bdeedd', '#7fc9b0', '#3f7a6a'], fx: 'rajada', traj: 'projetil', st: ['fraco', .3], anim: 'cortar', v: 'cortou o ar', area: 1},
  gelo:   {n: 'gelo',        c: ['#ffffff', '#e6f8ff', '#a8e2ff', '#5fb0e8', '#2a5f9a'], fx: 'cristal', traj: 'chao', st: ['congelado', .4], anim: 'erguer', v: 'ergueu lanças de gelo'},
  trevas: {n: 'trevas',      c: ['#e6c8ff', '#a873c9', '#6a3a9a', '#3a1a5a', '#140a24'], fx: 'vortice', traj: 'projetil', st: ['fraco', .4], anim: 'lancar', v: 'abriu um buraco escuro', drena: .3},
  terra:  {n: 'tremor',      c: ['#f2e2c0', '#c9a470', '#8a6a42', '#5a4228', '#2e2014'], fx: 'tremor', traj: 'chao', st: ['atordoado', .3], anim: 'pisar', v: 'rachou o chão', area: 1},
  fisico: {n: 'força',       c: ['#ffffff', '#ffe9c8', '#ffb86b', '#e5702b', '#8a3a10'], fx: 'choque', traj: 'contato', st: null, anim: 'pesado', v: 'soltou o poder da fruta'},
  garra:  {n: 'fera',        c: ['#ffffff', '#ffe0d0', '#ff9a7a', '#d8402a', '#6a1a10'], fx: 'garras', traj: 'contato', st: ['sangra', .5], anim: 'garra', v: 'virou fera e rasgou', golpes: 3}
};
// que elemento cada fruta solta (o que não está aqui segue a família: Zoan é fera, o resto é força)
const BT_FREL = {
  flame: 'fogo', magma: 'fogo', heat: 'fogo', bomb: 'fogo', phoenix: 'fogo',
  light: 'luz', buddha: 'luz',
  thunder: 'raio', magnet: 'raio',
  bubble: 'agua', swamp: 'agua', mochi: 'agua',
  smoke: 'vento', gas: 'vento', sand: 'vento', float: 'vento', calm: 'vento', paw: 'vento',
  ice: 'gelo', snow: 'gelo',
  dark: 'trevas', shadow: 'trevas', hollow: 'trevas', soul: 'trevas', venom: 'trevas', gravity: 'trevas', bat: 'trevas',
  quake: 'terra', stone: 'terra', forest: 'terra', spike: 'terra', ton: 'terra', weight: 'terra', castle: 'terra'
};
function btElemBase(id) {
  if (!id) return null;
  if (BT_FREL[id]) return BT_FREL[id];
  const f = typeof FR !== 'undefined' && FR[id];
  return f && f.cat === 'bi' ? 'garra' : 'fisico';
}
// cada fruta tem o próprio elemento (cor e estado dela), com a forma de um dos de cima (frutas.js)
function btElem(id) { const b = btElemBase(id); return b && typeof btElemFr === 'function' ? btElemFr(id, b) : b }
// a forma do elemento: o da fruta desenha como o elemento-base dele
const btK = el => (el && BT_EL[el] && BT_EL[el].like) || el;

/* ---------- estados ----------
   t: quantas vezes dura · dano: fração da vida máxima por vez · perde: chance de perder a vez
   cor e ícone aparecem na placa de quem está com ele */
const BT_ST = {
  queima:    {n: 'Queimando',  cor: '#ff8a1f', t: 2, dano: .06, txt: 'está queimando'},
  sangra:    {n: 'Sangrando',  cor: '#d8402a', t: 2, dano: .04, txt: 'está sangrando'},
  choque:    {n: 'Em choque',  cor: '#9ad8ff', t: 1, perde: .4, txt: 'tremeu com o choque e não se mexeu'},
  congelado: {n: 'Congelado',  cor: '#a8e2ff', t: 1, perde: .5, txt: 'ficou preso no gelo'},
  atordoado: {n: 'Tonto',      cor: '#f2c230', t: 1, perde: .35, txt: 'ficou tonto e perdeu a vez'},
  cego:      {n: 'Ofuscado',   cor: '#fffbd6', t: 2, mira: .7, txt: 'não enxerga direito'},
  molhado:   {n: 'Encharcado', cor: '#6fd0f2', t: 2, txt: 'está encharcado'},
  veneno:    {n: 'Envenenado', cor: '#7ad04a', t: 3, dano: .05, txt: 'sente o veneno'},
  fraco:     {n: 'Enfraquecido', cor: '#a873c9', t: 9, txt: 'perdeu força'},
  exausto:   {n: 'Exausto',    cor: '#b0a090', t: 2, txt: 'está sem ar depois da marcha'},
  encolhido: {n: 'Encolhido',  cor: '#ffb07a', t: 2, txt: 'encolheu feito criança'},
  // os que a gente põe em si mesmo (Grito, Prever, Armadura)
  forte:     {n: 'Furioso',    cor: '#ff6a3a', t: 3, bom: 1, txt: 'está com o sangue fervendo', msg: 'Os próximos golpes doem mais.'},
  guarda:    {n: 'Blindado',   cor: '#8a8aa0', t: 3, bom: 1, txt: 'está com a pele dura', msg: 'Vai doer bem menos nele.'},
  foco:      {n: 'Atento',     cor: '#9ad8ff', t: 2, bom: 1, txt: 'vê tudo antes de acontecer', msg: 'Vai ser difícil acertar.'}
};

/* ---------- habilidades ----------
   anim: animação de quem usa · fx: efeito no alvo · traj: caminho (contato/projetil/feixe/ceu/chao)
   mult: força do golpe · hit: chance de acertar · custo: fôlego · st: estado [nome, chance]
   tremor: força do tremor da câmera · pausa: congela o impacto (ms) · el: elemento (cores e efeito)
   nome/v: o que aparece na caixa de mensagem */
const BT_HAB = {
  soco:     {nome: 'Soco',          anim: 'soco',   fx: 'impacto', traj: 'contato', mult: 1,    hit: .92, v: 'acertou um soco'},
  corte:    {nome: 'Corte',         anim: 'corte',  fx: 'corte',   traj: 'contato', mult: 1.1,  hit: .88, v: 'cortou', st: ['sangra', .2]},
  tiro:     {nome: 'Tiro',          anim: 'tiro',   fx: 'bala',    traj: 'projetil', mult: 1,   hit: .85, v: 'atirou'},
  pesado:   {nome: 'Golpe forte',   anim: 'pesado', fx: 'tremor',  traj: 'contato', mult: 2,    hit: .8,  custo: 2, tremor: 6, pausa: 90, v: 'soltou o golpe mais forte que sabe', st: ['atordoado', .25]},
  pesadoE:  {nome: 'Corte em X',    anim: 'giro',   fx: 'corteX',  traj: 'contato', mult: 2,    hit: .8,  custo: 2, tremor: 5, pausa: 80, v: 'desceu a lâmina com tudo', st: ['sangra', .5]},
  pesadoF:  {nome: 'Rajada',        anim: 'rajada', fx: 'bala',    traj: 'projetil', mult: .75, hit: .8,  custo: 2, tiros: 3, tremor: 2, v: 'descarregou a arma'},
  fruta:    {nome: 'Poder da fruta', anim: 'lancar', fx: 'explosao', traj: 'projetil', mult: 2.6, hit: .9, custo: 3, tremor: 5, pausa: 70, fruta: 1},
  carga:    {nome: 'Golpe pesado',  anim: 'pesado', fx: 'tremor',  traj: 'contato', mult: 1.9,  hit: .95, tremor: 8, pausa: 110, v: 'acertou o golpe pesado', pesado: 1},
  mordida:  {nome: 'Mordida',       anim: 'bote',   fx: 'mordida', traj: 'contato', mult: 1.1,  hit: .85, v: 'mordeu', st: ['sangra', .3]},
  investida:{nome: 'Investida',     anim: 'bote',   fx: 'tremor',  traj: 'contato', mult: 1.25, hit: .8,  tremor: 5, v: 'avançou com o corpo todo'},
  onda:     {nome: 'Onda',          anim: 'cuspe',  fx: 'respingo', traj: 'projetil', mult: 1,  hit: .9,  el: 'agua', v: 'jogou uma onda', st: ['molhado', .9]}
};
// partes do corpo no Atacar: [chance de acertar, força, chance extra de crítico]
const BT_PARTE = {
  cab: {n: 'Cabeça', d: 'difícil, dói mais', hit: .65, mult: 1.55, cr: .15, ic: 'target'},
  cor: {n: 'Corpo',  d: 'certeiro',          hit: 1,   mult: 1,    cr: 0,   ic: 'fist'},
  bra: {n: 'Braços', d: 'tira a força dele', hit: .88, mult: .75,  cr: 0,   ic: 'hand', st: ['fraco', 1]}
};

/* ---------- cenários ----------
   Cada tema de ilha cai num cenário. No mar, contra fera, é o convés. */
const BT_TEMA = {
  tropical: 'praia', coral: 'praia', rosa: 'praia', doce: 'praia', cerej: 'praia', nuvem: 'praia',
  mata: 'mata', mangue: 'mata', cogumelo: 'mata', pampa: 'mata', trigo: 'mata',
  cidade: 'cidade', colorido: 'cidade', forte: 'cidade', ouro: 'cidade',
  sertao: 'deserto', dunas: 'deserto', deserto: 'deserto',
  frio: 'neve', gelo: 'neve',
  fogo: 'vulcao',
  sombra: 'caverna', fantasma: 'caverna', prisao: 'caverna', osso: 'caverna'
};
// horizonte de cada cenário e se é ao ar livre (a noite escurece o céu)
const BT_CENA = {
  praia:   {hz: 112, fora: 1, n: 'praia'},
  mata:    {hz: 118, fora: 1, n: 'mata'},
  cidade:  {hz: 116, fora: 1, n: 'cidade'},
  deserto: {hz: 110, fora: 1, n: 'deserto'},
  neve:    {hz: 114, fora: 1, n: 'neve'},
  vulcao:  {hz: 116, fora: 1, n: 'vulcão'},
  caverna: {hz: 120, fora: 0, n: 'caverna'},
  navio:   {hz: 120, fora: 1, n: 'convés'},
  campo:   {hz: 116, fora: 1, n: 'campo'},
  doce:    {hz: 112, fora: 1, n: 'doces'},
  nuvem:   {hz: 118, fora: 1, n: 'nuvens'}
};

// onde cada um fica na arena (pé no chão): o seu lado à esquerda, perto; o deles à direita, mais longe
const BT_POS = {
  A: [[112, 238], [52, 214], [176, 206], [36, 186]],
  B: [[294, 196], [354, 178], [238, 174], [318, 160]]
};

/* ---------- chefões sem forma de fera: o corpo é montado com as peças de sempre ----------
   cab: cabeça desenhada à parte (no lugar do retrato) · esc: escala inteira (fica nítido) */
const BT_CHEFE = {
  b_ossos: {cab: 'caveira', esc: 2, pele: '#e6dcc4', roupa: '#3a2a4a', capa: '#2a1a3a', arma: 'esp', lamina: '#9fb0a0'},
  b_lava:  {cab: 'rocha', esc: 2, pele: '#5a3a2a', roupa: '#3a2620', brilho: '#ff8a1f', arma: 'mao', bruto: 1},
  b_geada: {esc: 2, lk: {g: 'f', skin: 0, hair: 5, hs: 1, ou: 2, hat: 'nada', top: '#9ad8ff', mark: 'nada', cp: 1, cc: '#e6f8ff', ct: '#9ad8ff'}, coroa: '#bdeeff', arma: 'mao', el: 'gelo'},
  b_doce:  {esc: 2, lk: {g: 'm', skin: 1, hair: 3, hs: 0, ou: 1, hat: 'cartola', hatC: '#e58aa8', top: '#f2a8c8', mark: 'bigode', cp: 'plumas', cc: '#fff0f6', ct: '#f2a8c8'}, arma: 'esp', lamina: '#ffd6e8'},
  b_mare:  {mon: 'leviata'},
  eye_cosmic: {cosmo: 1}
};
