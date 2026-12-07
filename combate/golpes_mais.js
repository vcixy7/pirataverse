/* =====================================================================
   COMBATE POR TURNOS — MAIS GOLPES
   Golpes que dependem do que o pirata carrega: estilo de espada (uma, duas,
   três ou a grande), as marcas da lâmina, o tipo e as marcas da arma de fogo,
   e um golpe só de cada espada e arma lendária. Mais os golpes extras de
   cada fruta, da Vontade e os que só o treinador ensina (pagando).

   Campos novos (além dos de golpes.js):
     est: 2 | 3 | 'g' — precisa lutar com duas, três espadas ou com a grande
     efl: marca da espada que precisa ter (k negra, m maldita, d devora, f fria,
          r rápida, h protege, q brasa, t trovão, a mar, v veneno)
     espId / fogId: só com essa espada / arma na mão (golpe próprio dela)
     ftp: 'curta' | 'par' | 'longa' | 'pesada' — o jeito de atirar
     ffl: marca da arma de fogo (x explode, q brasa, f gelo, t raio, v gás,
          p pedra abissal, i intimida, k nunca erra, r rajada)
     loja: preço no treinador (só se aprende pagando)
     sig: golpe próprio de arma lendária (a tela escurece antes)
     cura: cura essa fração da vida · foG: fôlego a mais · abisB: a bala
     tira a força da fruta de quem leva · drena: devolve parte do dano em vida
   ===================================================================== */
Object.assign(BT_GOLPE, {
  // ---------- de mão ----------
  rasteira: {n: 'Rasteira', d: 'Chuta a perna de apoio. O alvo perde força.', f: 'golpe', a: 'chute', fx: 'impacto', pw: 1.1, ac: .92, c: 1, st: ['fraco', .6], arma: 'mao', req: ['luta', 4]},
  joelhada: {n: 'Joelhada', d: 'Agarra pela gola e sobe o joelho. Costuma pegar em cheio.', f: 'golpe', a: 'pesado', fx: 'impacto', pw: 1.6, ac: .9, cr: .18, c: 1, tremor: 3, arma: 'mao', req: ['luta', 6]},
  palma: {n: 'Palma de Choque', d: 'Empurra o ar com a palma: o golpe chega sem encostar.', f: 'disparo', a: 'empurrar', fx: 'choque', pw: 1.75, ac: .9, c: 2, arma: 'mao', req: ['luta', 8]},
  milpunhos: {n: 'Mil Punhos', d: 'Cinco socos tão rápidos que parecem um só.', f: 'golpe', a: 'combo', fx: 'impacto', pw: .58, ac: .9, c: 3, hits: 5, arma: 'mao', req: ['luta', 10]},
  furacao: {n: 'Chute Furacão', d: 'Gira tão rápido que levanta um redemoinho em todos.', f: 'tornado', a: 'chute', pw: 1.35, ac: .86, c: 3, area: 1, arma: 'mao', req: ['luta', 12]},
  meteoro: {n: 'Punho Meteoro', d: 'Sobe até sumir e desce como pedra do céu. Deixa tonto.', f: 'salto', a: 'salto', fx: 'tremor', pw: 2.7, ac: .85, c: 4, tremor: 13, pausa: 160, st: ['atordoado', .4], arma: 'mao', req: ['luta', 15]},
  // ---------- de lâmina (qualquer jeito) ----------
  talho: {n: 'Talho Rápido', d: 'Dois cortes curtos, ida e volta.', f: 'golpe', a: 'corte', fx: 'corte', pw: .82, ac: .95, c: 1, hits: 2, arma: 'esp', req: ['lamina', 3]},
  meialua: {n: 'Meia-Lua', d: 'Um corte largo que voa e pega todo mundo.', f: 'voador', a: 'cortar', fx: 'corte', pw: 1.2, ac: .88, c: 2, area: 1, arma: 'esp', req: ['lamina', 5]},
  fundo: {n: 'Corte Fundo', d: 'Entra fundo. Quase sempre faz sangrar.', f: 'golpe', a: 'estocada', fx: 'corteX', pw: 1.5, ac: .9, c: 2, st: ['sangra', .85], arma: 'esp', req: ['lamina', 7]},
  cemvoo: {n: 'Cem Cortes Voadores', d: 'Corta o ar sem parar: uma chuva de cortes em todos.', f: 'voador', a: 'giro', fx: 'corte', pw: 1.45, ac: .88, c: 3, area: 1, st: ['sangra', .3], arma: 'esp', req: ['lamina', 10]},
  dragaoc: {n: 'Corte do Dragão', d: 'Gira a lâmina e o vento vira um dragão que levanta o alvo.', f: 'tornado', a: 'giro', pw: 2.1, ac: .88, c: 3, arma: 'esp', req: ['lamina', 12]},
  // duas espadas
  garrad: {n: 'Garra Dupla', d: 'Duas espadas: dois cortes cruzados de uma vez.', f: 'golpe', a: 'giro', fx: 'corteX', pw: 1.08, ac: .9, c: 2, hits: 2, st: ['sangra', .5], arma: 'esp', est: 2, req: ['lamina', 2]},
  cruzv: {n: 'Cruz Voadora', d: 'Duas espadas: o corte em X voa até o alvo.', f: 'voador', a: 'cortar', fx: 'corteX', pw: 2.15, ac: .9, c: 3, arma: 'esp', est: 2, req: ['lamina', 6]},
  // três espadas
  tresl: {n: 'Três Lâminas', d: 'Três espadas: um corte de cada.', f: 'golpe', a: 'combo', fx: 'corte', pw: .88, ac: .9, c: 2, hits: 3, arma: 'esp', est: 3, req: ['lamina', 5]},
  tornado3: {n: 'Tornado das Três Lâminas', d: 'Três espadas girando: um redemoinho de cortes em todos.', f: 'tornado', a: 'giro', pw: 1.55, ac: .88, c: 3, area: 1, st: ['sangra', .4], arma: 'esp', est: 3, req: ['lamina', 8]},
  dragao3: {n: 'Dragão de Três Cabeças', d: 'Três espadas, um passo só: o corte chega depois.', f: 'iai', a: 'iai', fx: 'corteX', pw: 3, ac: .92, c: 4, tremor: 10, pausa: 160, st: ['sangra', .8], arma: 'esp', est: 3, req: ['lamina', 12]},
  // espada grande
  partido: {n: 'Golpe Partido', d: 'Espada grande: desce com o peso todo.', f: 'golpe', a: 'pesado', fx: 'corteX', pw: 2.25, ac: .8, c: 2, tremor: 8, pausa: 110, arma: 'esp', est: 'g', req: ['lamina', 2]},
  montanha: {n: 'Corte da Montanha', d: 'Espada grande: pula e racha o chão debaixo de todos.', f: 'salto', a: 'salto', fx: 'tremor', pw: 1.75, ac: .85, c: 3, area: 1, tremor: 11, st: ['atordoado', .3], arma: 'esp', est: 'g', req: ['lamina', 6]},
  // marcas da lâmina
  lnegra: {n: 'Lâmina Negra', d: 'A lâmina negra corta até quem vira fumaça.', f: 'golpe', a: 'corte', fx: 'corteX', pw: 1.75, ac: .95, ferro: 1, c: 2, arma: 'esp', efl: 'k', req: ['lamina', 1]},
  sede: {n: 'Sede de Sangue', d: 'A espada maldita bebe: parte do dano vira vida.', f: 'golpe', a: 'giro', fx: 'corte', pw: 1.45, ac: .9, c: 2, drena: .4, arma: 'esp', efl: 'm', req: ['lamina', 1]},
  fome: {n: 'Fome da Lâmina', d: 'A espada puxa a força do alvo pra quem segura.', f: 'golpe', a: 'estocada', fx: 'vortice', pw: 1.25, ac: .92, c: 2, drena: .5, st: ['fraco', .5], arma: 'esp', efl: 'd', req: ['lamina', 1]},
  cgelo: {n: 'Corte Congelante', d: 'A lâmina fria deixa gelo no corte.', f: 'golpe', a: 'corte', fx: 'cristal', el: 'gelo', pw: 1.6, ac: .9, c: 2, st: ['congelado', .4], arma: 'esp', efl: 'f', req: ['lamina', 1]},
  veloz: {n: 'Lâmina Veloz', d: 'A espada leve corta três vezes antes de o alvo piscar.', f: 'golpe', a: 'combo', fx: 'corte', pw: .66, ac: .98, c: 1, hits: 3, arma: 'esp', efl: 'r', req: ['lamina', 1]},
  guardal: {n: 'Guarda da Lâmina', d: 'A espada protege o dono: dói menos por três rodadas.', f: 'buff', a: 'foco', buff: 'guarda', c: 1, arma: 'esp', efl: 'h', req: ['lamina', 1]},
  brasa: {n: 'Corte em Brasa', d: 'O corte voa pegando fogo.', f: 'voador', a: 'cortar', fx: 'explosao', el: 'fogo', pw: 1.7, ac: .9, c: 2, st: ['queima', .5], arma: 'esp', efl: 'q', req: ['lamina', 1]},
  ctrovao: {n: 'Corte do Trovão', d: 'Ergue a espada e o raio desce junto.', f: 'ceu', a: 'erguer', el: 'raio', pw: 1.85, ac: .9, c: 3, st: ['choque', .45], arma: 'esp', efl: 't', req: ['lamina', 2]},
  mare: {n: 'Corte da Maré', d: 'O corte vira onda e varre o chão.', f: 'onda', a: 'cortar', el: 'agua', pw: 1.4, ac: .9, c: 2, area: 1, st: ['molhado', .8], arma: 'esp', efl: 'a', req: ['lamina', 1]},
  lveneno: {n: 'Lâmina Venenosa', d: 'Um arranhão basta: o veneno faz o resto.', f: 'golpe', a: 'estocada', fx: 'furo', pw: 1.15, ac: .95, c: 1, st: ['veneno', .75], arma: 'esp', efl: 'v', req: ['lamina', 1]},
  // ---------- de arma de fogo ----------
  coronha: {n: 'Coronhada', d: 'Vira a arma e bate com a coronha. Pode deixar tonto.', f: 'golpe', a: 'soco', fx: 'impacto', pw: 1.25, ac: .92, c: 1, st: ['atordoado', .3], arma: 'fog', req: ['mira', 1]},
  duasp: {n: 'Duas Pistolas', d: 'Uma em cada mão: quatro tiros seguidos.', f: 'tiro', a: 'rajada', fx: 'bala', pw: .58, ac: .86, c: 2, hits: 4, arma: 'fog', ftp: 'par', req: ['mira', 2]},
  cruzado: {n: 'Fogo Cruzado', d: 'Duas pistolas pro alto: as balas caem em todos.', f: 'chuvaB', a: 'apontarC', fx: 'bala', pw: 1.25, ac: .86, c: 3, area: 1, arma: 'fog', ftp: 'par', req: ['mira', 6]},
  longe: {n: 'Tiro de Longe', d: 'Arma longa: respira, mira e não erra.', f: 'tiro', a: 'mirar', fx: 'bala', pw: 2, ac: .98, cr: .3, c: 2, arma: 'fog', ftp: 'longa', req: ['mira', 2]},
  perfura: {n: 'Bala Perfurante', d: 'Arma longa: a bala passa por qualquer guarda.', f: 'tiro', a: 'mirar', fx: 'furo', pw: 1.7, ac: .95, ferro: 1, c: 2, arma: 'fog', ftp: 'longa', req: ['mira', 5]},
  canhao: {n: 'Tiro de Canhão', d: 'Arma pesada: um tiro que explode e tremem as pernas.', f: 'disparo', a: 'apontarC', fx: 'explosao', pw: 2.45, ac: .8, c: 3, tremor: 9, pausa: 120, arma: 'fog', ftp: 'pesada', req: ['mira', 2]},
  semfim: {n: 'Rajada Sem Fim', d: 'Arma pesada: atira até o tambor esvaziar.', f: 'tiro', a: 'rajada', fx: 'bala', pw: .46, ac: .82, c: 3, hits: 6, tremor: 3, arma: 'fog', ftp: 'pesada', req: ['mira', 4]},
  barragem: {n: 'Barragem', d: 'Arma pesada: chove fogo em todo mundo.', f: 'chuvaB', a: 'apontarC', fx: 'explosao', pw: 1.45, ac: .85, c: 3, area: 1, tremor: 6, arma: 'fog', ftp: 'pesada', req: ['mira', 6]},
  tbrasa: {n: 'Tiro em Brasa', d: 'A bala chega pegando fogo.', f: 'tiro', a: 'tiro', fx: 'explosao', el: 'fogo', pw: 1.4, ac: .88, c: 1, st: ['queima', .6], arma: 'fog', ffl: 'q', req: ['mira', 1]},
  tgelo: {n: 'Tiro Congelante', d: 'A bala congela onde pega.', f: 'tiro', a: 'tiro', fx: 'cristal', el: 'gelo', pw: 1.45, ac: .88, c: 2, st: ['congelado', .45], arma: 'fog', ffl: 'f', req: ['mira', 1]},
  traio: {n: 'Tiro Elétrico', d: 'A bala solta faísca e trava o corpo.', f: 'tiro', a: 'tiro', fx: 'faisca', el: 'raio', pw: 1.45, ac: .88, c: 2, st: ['choque', .5], arma: 'fog', ffl: 't', req: ['mira', 1]},
  gas: {n: 'Bala de Gás', d: 'A bala estoura numa nuvem de veneno em todos.', f: 'disparo', a: 'apontar', fx: 'vortice', el: 'trevas', pw: .9, ac: .9, c: 2, area: 1, st: ['veneno', .8], arma: 'fog', ffl: 'v', req: ['mira', 1]},
  babis: {n: 'Bala Abissal', d: 'Bala de pedra abissal: a fruta de quem leva dorme.', f: 'tiro', a: 'mirar', fx: 'bala', pw: 1.2, ac: .9, c: 2, abisB: 1, arma: 'fog', ffl: 'p', req: ['mira', 1]},
  aponta: {n: 'Só Apontar', d: 'Só aponta. O alvo trava de medo.', f: 'rei', a: 'mirar', pw: .4, ac: 1, c: 2, st: ['atordoado', .65], arma: 'fog', ffl: 'i', req: ['mira', 1]},
  certeiro: {n: 'Tiro Certeiro', d: 'Essa arma não erra, e quando pega é em cheio.', f: 'tiro', a: 'mirar', fx: 'bala', pw: 1.5, ac: 1, cr: .5, c: 1, arma: 'fog', ffl: 'k', req: ['mira', 1]},
  // ---------- Vontade ----------
  chuteF: {n: 'Chute de Ferro', d: 'Vontade de Ferro na perna: acerta até quem vira fumaça.', f: 'golpe', a: 'chute', fx: 'ferro', pw: 2, ac: .98, ferro: 1, c: 2, tremor: 5, req: ['f', 3]},
  interno: {n: 'Impacto Interno', d: 'Vontade de Ferro: o golpe explode por dentro. Ignora a defesa.', f: 'golpe', a: 'pesado', fx: 'ferro', pw: 2.6, ac: 1, ferro: 1, fura: 1, c: 3, tremor: 9, pausa: 140, req: ['f', 8]},
  futuro: {n: 'Ver o Futuro', d: 'Vontade do Olhar no auge: vê o golpe e ainda recupera o fôlego.', f: 'buff', a: 'foco', buff: 'foco', foG: 1, c: 1, req: ['v', 6]},
  reiF: {n: 'Rei Envolvido', d: 'Vontade do Rei em volta do punho: nem os fortes aguentam.', f: 'rei', a: 'rei', pw: 1.7, ac: 1, c: 4, area: 1, st: ['atordoado', .8], req: ['r', 5], rv: 1},
  // ---------- só com o treinador (pagando) ----------
  respira: {n: 'Respirar Fundo', d: 'Para, respira e volta: recupera fôlego e um pouco de vida.', f: 'buff', a: 'foco', cura: .1, foG: 1, c: 0, loja: 300, req: ['lv', 3]},
  garrafa: {n: 'Garrafada', d: 'Uma garrafa na cabeça. Clássico de taverna.', f: 'golpe', a: 'soco', fx: 'estrelas', pw: 1.3, ac: .9, c: 1, st: ['atordoado', .5], loja: 350, req: ['lv', 2]},
  provoca: {n: 'Provocar', d: 'Debocha do alvo até ele perder a cabeça e a força.', f: 'rei', a: 'grito', pw: .2, ac: 1, c: 1, st: ['fraco', .9], loja: 400, req: ['lv', 4]},
  areia: {n: 'Areia nos Olhos', d: 'Joga areia na cara. O alvo erra muito mais.', f: 'disparo', a: 'lancar', fx: 'rajada', pw: .3, ac: .95, c: 1, st: ['cego', .9], loja: 500, req: ['lv', 5]},
  fumaca: {n: 'Bomba de Fumaça', d: 'Some na fumaça: quase impossível acertar por duas rodadas.', f: 'buff', a: 'lancar', buff: 'foco', c: 1, loja: 650, req: ['lv', 6]},
  ancora: {n: 'Âncora', d: 'Gira uma âncora e solta em cima do alvo.', f: 'golpe', a: 'pesado', fx: 'tremor', pw: 2.45, ac: .8, c: 3, tremor: 11, pausa: 140, st: ['atordoado', .35], loja: 2500, req: ['lv', 12]},
  canhaoM: {n: 'Bala de Canhão na Mão', d: 'Arremessa uma bala de canhão como se fosse pedra.', f: 'disparo', a: 'lancar', fx: 'explosao', pw: 2.2, ac: .85, c: 3, tremor: 8, loja: 4000, req: ['lv', 18]},
  ondaC: {n: 'Onda de Choque', d: 'Bate no chão com tudo: a onda pega todos.', f: 'onda', a: 'pisar', pw: 1.5, ac: .88, c: 3, area: 1, st: ['atordoado', .3], loja: 6000, req: ['lv', 25]}
});

/* golpe próprio de cada espada e arma lendária: aparece quando ela está na mão */
const BT_ELVX = {quake: 'terra', dark: 'trevas', light: 'luz', calm: 'fisico', flame: 'fogo', magma: 'fogo', thunder: 'raio', bubble: 'agua', snow: 'gelo', ice: 'gelo', blade: 'fisico', op: 'fisico'};
const BT_ESPSIG = {
  murakumogiri: {f: 'onda', a: 'cortar', area: 1, pw: 2.1, st: ['atordoado', .4]},
  yoru: {f: 'voador', a: 'cortar', pw: 3.1, ferro: 1},
  habakiri: {f: 'iai', a: 'iai', fx: 'corteX', pw: 2.9, ac: 1},
  ace: {f: 'feixe', a: 'cortar', grosso: 1, pw: 3, st: ['cego', .5]},
  gryphon: {f: 'rei', a: 'rei', area: 1, pw: 1.8, st: ['atordoado', .7]},
  kagutsuchi: {f: 'pilar', a: 'pisar', pw: 2.8, st: ['queima', .7]},
  raijinmaru: {f: 'ceu', a: 'erguer', grosso: 1, multi: 1, pw: 2.8, st: ['choque', .6]},
  watatsumi: {f: 'onda', a: 'cortar', area: 1, pw: 2.2, st: ['molhado', 1]},
  hakuryu: {f: 'tornado', a: 'giro', area: 1, pw: 2, st: ['congelado', .4]},
  yamikiri: {f: 'vortice', a: 'cortar', pw: 2.9, drena: .4},
  tenro: {f: 'golpe', a: 'combo', fx: 'corte', hits: 6, pw: .55, ac: .98},
  shiranui: {f: 'pilar', a: 'pisar', area: 1, pw: 2, st: ['congelado', .55]},
  enma: {f: 'pilar', a: 'erguer', pw: 3.2, st: ['queima', .6]},
  shusui: {f: 'voador', a: 'cortar', pw: 2.9, ferro: 1},
  kikoku: {f: 'golpe', a: 'iai', fx: 'corteX', pw: 2.8, st: ['atordoado', .6]},
  soulsolid: {f: 'onda', a: 'cortar', area: 1, pw: 1.9, st: ['congelado', .5]},
  durandal: {f: 'feixe', a: 'cortar', pw: 2.7},
  kitsunebi: {f: 'voador', a: 'cortar', area: 1, pw: 2, st: ['queima', .5]},
  tempestade: {f: 'ceu', a: 'erguer', grosso: 1, pw: 2.8, st: ['choque', .55]},
  kurenai: {f: 'voador', a: 'cortar', pw: 2.6, st: ['queima', .6]}
};
const BT_FOGSIG = {
  senriku: {n: 'Tiro do Horizonte', d: 'A bala sai antes do barulho e chega antes de o alvo ver.', f: 'tiro', a: 'mirar', fx: 'furo', pw: 3, ac: 1, cr: .4},
  bracodireito: {n: 'Só Aponta, e Todos Param', d: 'Nem atira: aponta, e quem estava em pé fica parado.', f: 'rei', a: 'mirar', area: 1, pw: .9, ac: 1, st: ['atordoado', .8]},
  olhodedeus: {n: 'Olho de Deus', d: 'Acerta a formiga no olho. Acerta você onde dói mais.', f: 'tiro', a: 'mirar', fx: 'bala', pw: 2.6, ac: 1, cr: .65},
  hanabi: {n: 'Fogos de Hanabi', d: 'Dança atirando: o céu enche de fogos que caem em todos.', f: 'chuvaB', a: 'apontarC', fx: 'explosao', el: 'fogo', area: 1, pw: 1.75, st: ['queima', .5]},
  burnbazooka: {n: 'Burn Bazooka', d: 'O dial de fogo empurra quem atira pra trás. Quem leva não levanta.', f: 'disparo', a: 'apontarC', fx: 'explosao', el: 'fogo', area: 1, pw: 2.25, tremor: 13, pausa: 160, st: ['queima', .6]},
  famiglia: {n: 'A Família Inteira', d: 'O tambor todo, sem parar, em quem estiver na frente.', f: 'tiro', a: 'rajada', fx: 'bala', hits: 8, pw: .45, ac: .86, tremor: 4},
  juizofinal: {n: 'Juízo Final', d: 'Bala de prata e pedra abissal: a fruta dorme e o dono cai.', f: 'tiro', a: 'mirar', fx: 'furo', pw: 2.4, ac: 1, abisB: 1},
  trovaodorei: {n: 'Trovão do Rei', d: 'O estrondo é tão alto que o raio de verdade cai junto, em todos.', f: 'ceu', a: 'apontarC', el: 'raio', area: 1, grosso: 1, pw: 2, st: ['choque', .5]}
};
// monta na primeira vez que alguém pede (os nomes das lendárias vêm do jogo, que carrega depois)
function btSigInit() {
  if (btSigInit.ok) return; let E = null, S0 = null, A0 = null; try { E = ESPEC; S0 = ES; A0 = AF } catch (e) { } if (!E || !S0) return; btSigInit.ok = 1;
  for (const [id, o] of Object.entries(BT_ESPSIG)) {
    const S = E[id] || {}, el0 = S.vx ? BT_ELVX[S.vx[1]] : null, el = el0 && el0 !== 'fisico' ? el0 : null;
    BT_GOLPE['e_' + id] = Object.assign({n: S.n || 'Golpe da Espada', d: (S.d || 'O golpe que só essa espada sabe dar.'), el, fx: el ? undefined : 'corteX', ac: .95, c: 3, tremor: 10, pausa: 150, sig: 1, arma: 'esp', espId: id, tag: S0[id] ? S0[id].n : id, req: ['lamina', 0]}, o);
  }
  // as outras espadas com grau: um golpe pelo grau, pelo tipo de lâmina e pela marca
  for (const e of Object.values(S0)) if (e.g !== 'c' && !BT_GOLPE['e_' + e.id]) BT_GOLPE['e_' + e.id] = btGolpeEspada(e);
  for (const [id, o] of Object.entries(BT_FOGSIG)) BT_GOLPE['f_' + id] = Object.assign({ac: .95, c: 3, tremor: 8, pausa: 120, sig: 1, arma: 'fog', fogId: id, tag: A0 && A0[id] ? A0[id].n : id, req: ['mira', 0]}, o);
}

/* ---------- golpe de cada espada com grau (Wazamono pra cima) ----------
   Fica no Lutar, com uma etiqueta com o nome da espada, enquanto ela está na
   cintura. Perdeu, vendeu ou roubaram: o golpe vai junto com ela. */
const BT_EGRP = {w: {pw: 1.75, c: 2, ac: .92}, r: {pw: 2.1, c: 2, ac: .93, tremor: 5}, o: {pw: 2.5, c: 3, ac: .94, tremor: 8, pausa: 120, sig: 1}, s: {pw: 2.9, c: 3, ac: .96, tremor: 10, pausa: 150, sig: 1}};
const BT_ETIPO = {
  katana: [{f: 'iai', a: 'iai', fx: 'corteX'}, 'Some e aparece atrás do alvo: o corte chega depois.', ['Corte Silencioso', 'Lua Crescente', 'Corte do Vento Parado', 'Passo e Corte', 'Flor de Aço', 'Corte da Primeira Luz', 'Asa da Garça', 'Corte do Rio', 'Lâmina da Aurora', 'Corte da Montanha Fria']],
  tachi: [{f: 'voador', a: 'cortar', fx: 'corte'}, 'O corte voa até o alvo.', ['Corte de Cavaleiro', 'Asa Cortante', 'Céu Partido', 'Corte da Estrada Longa']],
  waki: [{f: 'golpe', a: 'combo', fx: 'corte', hits: 3}, 'Três talhos curtos, um atrás do outro.', ['Três Talhos', 'Lâmina Curta', 'Ferroada Tripla', 'Chuva de Talhos']],
  sabre: [{f: 'golpe', a: 'giro', fx: 'corteX'}, 'Gira o sabre e corta em X.', ['Sabre Girado', 'Corte do Convés', 'Meia-Lua do Sabre', 'Rodamoinho de Aço', 'Corte da Abordagem']],
  cimit: [{f: 'danca', a: 'giro', fx: 'corte', area: 1}, 'Passa por todos cortando.', ['Dança da Cimitarra', 'Vento do Deserto', 'Duna Cortante']],
  florete: [{f: 'golpe', a: 'estocada', fx: 'furo', hits: 3, cr: .2}, 'Três estocadas no mesmo ponto.', ['Estocada Dupla', 'Ponta Ligeira', 'Cem Estocadas', 'Estocada do Duelista']],
  bengala: [{f: 'iai', a: 'iai', fx: 'corte'}, 'Puxa a lâmina da bengala e guarda antes de alguém ver.', ['Corte Disfarçado']],
  cutelo: [{f: 'golpe', a: 'pesado', fx: 'corteX', st: ['atordoado', .3]}, 'Desce com o peso todo. Pode deixar tonto.', ['Cutelada', 'Racha-Osso', 'Quebra-Escudo']],
  nodachi: [{f: 'onda', a: 'cortar', area: 1}, 'Um arco longo que pega todo mundo.', ['Varredura Longa', 'Corte do Horizonte', 'Grande Arco']],
  espadao: [{f: 'salto', a: 'salto', fx: 'tremor', area: 1, st: ['atordoado', .25]}, 'Pula e desce: o chão racha debaixo de todos.', ['Queda do Espadão', 'Martelo de Aço', 'Desaba-Torre', 'Racha-Chão']],
  naginata: [{f: 'tornado', a: 'giro', area: 1}, 'Gira a haste: um redemoinho de lâmina em todos.', ['Giro da Haste', 'Roda de Lâmina', 'Ceifa', 'Grande Ceifa']],
  serra: [{f: 'golpe', a: 'combo', fx: 'corteX', hits: 3, st: ['sangra', .7]}, 'Os dentes da lâmina rasgam e fazem sangrar.', ['Serra Dentada', 'Rasga-Carne']],
  cruz: [{f: 'feixe', a: 'cortar', grosso: 1}, 'Um corte em cruz que atravessa o campo.', ['Corte em Cruz']]
};
const BT_EMARCA = {
  k: [{ferro: 1}, 'A lâmina negra acerta até quem vira fumaça.', ['Corte Sombrio', 'Lâmina da Noite', 'Talho Negro', 'Corte Sem Luz', 'Sombra Afiada']],
  m: [{drena: .35}, 'A espada bebe: parte do dano vira vida.', ['Corte Faminto', 'Lâmina Sedenta', 'Talho Maldito', 'Beijo da Maldição', 'Corte do Pacto']],
  d: [{drena: .35, st: ['fraco', .5]}, 'Puxa a força do alvo pra quem segura.', ['Mordida da Lâmina', 'Corte que Devora', 'Fome de Aço', 'Talho Voraz', 'Corte Ladrão']],
  f: [{el: 'gelo', st: ['congelado', .4]}, 'Deixa gelo no corte.', ['Corte de Geada', 'Lâmina do Inverno', 'Talho Gelado', 'Sopro Branco', 'Corte da Nevasca']],
  r: [{cr: .25, rapida: 1}, 'Rápido demais pra errar.', ['Corte Ligeiro', 'Lâmina do Vento', 'Passo Veloz', 'Corte Sem Sombra', 'Talho Relâmpago']],
  h: [{fura: 1}, 'Passa por qualquer guarda.', ['Guarda Cortante', 'Corte Escudo', 'Muralha de Aço', 'Contra-Corte', 'Corte do Guardião']],
  q: [{el: 'fogo', st: ['queima', .5]}, 'O corte pega fogo.', ['Corte em Chamas', 'Lâmina Rubra', 'Talho de Brasa', 'Corte da Fornalha', 'Rastro de Fogo']],
  t: [{el: 'raio', st: ['choque', .45]}, 'O raio desce junto.', ['Corte Trovejante', 'Lâmina do Raio', 'Talho Elétrico', 'Corte da Tormenta', 'Estalo do Céu']],
  a: [{el: 'agua', st: ['molhado', .8]}, 'O corte vira onda.', ['Corte da Onda', 'Lâmina da Maré', 'Talho Salgado', 'Corte da Ressaca', 'Lâmina do Fundo do Mar']],
  v: [{st: ['veneno', .7]}, 'Deixa veneno no corte.', ['Picada da Lâmina', 'Corte Peçonhento', 'Talho da Serpente', 'Beijo de Veneno', 'Ferroada de Aço']]
};
const BT_EGRN = {w: 'Wazamono', r: 'Ryō Wazamono', o: 'Ō Wazamono', s: 'Saijō Ō Wazamono'};
function btGolpeEspada(e) {
  const G = BT_EGRP[e.g] || BT_EGRP.w, T = BT_ETIPO[e.tp] || BT_ETIPO.katana, fl = (e.fl || '')[0], M = fl && BT_EMARCA[fl];
  let h = 0; for (const ch of e.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const nomes = M ? M[2] : T[2], base = Object.assign({}, T[0]), n = base.hits || 1;
  const pw = G.pw * (base.area ? .68 : 1) * (n > 1 ? 1.1 / n : 1);
  const g = Object.assign({n: nomes[h % nomes.length], d: `${T[1]}${M ? ' ' + M[1] : ''} Golpe de espada ${BT_EGRN[e.g] || ''}.`, arma: 'esp', espId: e.id, tag: e.n, req: ['lamina', 0]}, G, base, {pw: Math.round(pw * 100) / 100});
  if (M) { Object.assign(g, M[0]); if (g.rapida) { g.ac = Math.min(1, g.ac + .05); delete g.rapida } }
  return g
}

/* ---------- mais 4 golpes de cada fruta (maestria 1, 5, 8 e 12) ---------- */
const BT_KIT2 = {
  fogo:   [{n: 'Punho de Fogo', f: 'golpe', a: 'soco', fx: 'explosao'}, {n: 'Corpo em Chamas', f: 'buff', a: 'carregar', buff: 'forte'}, {n: 'Lança de Fogo', f: 'feixe', a: 'apontar'}, {n: 'Grande Incêndio', f: 'nova', a: 'carregar'}],
  luz:    [{n: 'Chute da Luz', f: 'golpe', a: 'chute', fx: 'clarao'}, {n: 'Espelho de Luz', f: 'buff', a: 'foco', buff: 'foco'}, {n: 'Espada de Luz', f: 'golpe', a: 'corte', fx: 'corteX'}, {n: 'Mil Flechas de Luz', f: 'chuva', a: 'erguer'}],
  raio:   [{n: 'Punho Elétrico', f: 'golpe', a: 'soco', fx: 'faisca'}, {n: 'Corpo de Trovão', f: 'buff', a: 'carregar', buff: 'forte'}, {n: 'Lança de Raio', f: 'feixe', a: 'apontar'}, {n: 'Tempestade Elétrica', f: 'nova', a: 'carregar'}],
  agua:   [{n: 'Bolha', f: 'disparo', a: 'lancar', arco: 1}, {n: 'Escudo de Água', f: 'buff', a: 'foco', buff: 'guarda'}, {n: 'Chicote d’Água', f: 'golpe', a: 'cortar', fx: 'respingo', hits: 2}, {n: 'Maremoto', f: 'onda', a: 'empurrar'}],
  vento:  [{n: 'Rajada', f: 'disparo', a: 'empurrar'}, {n: 'Corpo de Fumaça', f: 'buff', a: 'foco', buff: 'foco'}, {n: 'Garra do Vento', f: 'voador', a: 'cortar'}, {n: 'Furacão', f: 'tornado', a: 'erguer'}],
  gelo:   [{n: 'Punho de Gelo', f: 'golpe', a: 'soco', fx: 'cristal'}, {n: 'Armadura de Gelo', f: 'buff', a: 'foco', buff: 'guarda'}, {n: 'Chuva de Granizo', f: 'chuva', a: 'erguer'}, {n: 'Era do Gelo', f: 'onda', a: 'pisar'}],
  trevas: [{n: 'Mão Sombria', f: 'golpe', a: 'soco', fx: 'vortice', drena: .3}, {n: 'Manto Negro', f: 'buff', a: 'foco', buff: 'guarda'}, {n: 'Gravidade', f: 'pilar', a: 'pisar'}, {n: 'Buraco Negro', f: 'vortice', a: 'empurrar', grande: 1}],
  terra:  [{n: 'Punho de Pedra', f: 'golpe', a: 'pesado', fx: 'tremor'}, {n: 'Pele de Pedra', f: 'buff', a: 'pisar', buff: 'guarda'}, {n: 'Avalanche', f: 'chuva', a: 'erguer'}, {n: 'Racha-Mundo', f: 'onda', a: 'pisar'}],
  garra:  [{n: 'Mordida Selvagem', f: 'golpe', a: 'cabecada', fx: 'mordida'}, {n: 'Fúria da Fera', f: 'buff', a: 'grito', buff: 'forte'}, {n: 'Investida Bestial', f: 'golpe', a: 'pesado', fx: 'tremor'}, {n: 'Rugido da Fera', f: 'rei', a: 'grito'}],
  fisico: [{n: 'Golpe Duplo', f: 'golpe', a: 'combo', fx: 'choque', hits: 2}, {n: 'Corpo Duro', f: 'buff', a: 'foco', buff: 'guarda'}, {n: 'Disparo de Força', f: 'disparo', a: 'empurrar'}, {n: 'Onda de Força', f: 'onda', a: 'empurrar'}]
};
// força e fôlego de cada um: o 2º é sempre um reforço em si mesmo
const BT_KIT2N = [{pw: 1.5, ac: .92, c: 1}, {c: 1}, {pw: 2.05, ac: .9, c: 2}, {pw: 1.85, ac: .86, c: 3, area: 1, tremor: 8}];
const BT_KIT2M = [1, 5, 8, 12];
const BT_KIT2D = ['O poder da fruta no punho.', 'A fruta toma conta do corpo por três rodadas.', 'O poder afiado numa ponta só.', 'O poder inteiro, em todos.'];

/* ---------- o que o pirata carrega (pra saber que golpe dá pra usar) ---------- */
const BT_FTP = {p1: 'curta', p2: 'par', lg: 'longa', pz: 'pesada'};
function btGear(a) {
  if (!a) return null; let k = null, q = null;
  try { [k, q] = armKits(a) } catch (e) { try { k = espKit(a); q = fogKit(a) } catch (e2) { } }
  return {esp: k ? {n: k.n, big: !!k.big, ids: k.ids.slice(), fl: k.ids.map(id => ES[id].fl || '').join('')} : null,
    fog: q ? {tp: BT_FTP[q.st] || 'curta', ids: q.ids.slice(), fl: q.ids.map(id => AF[id].fl || '').join('')} : null}
}
const BT_EFLN = {k: 'lâmina negra', m: 'espada maldita', d: 'espada que devora', f: 'lâmina fria', r: 'espada leve', h: 'espada que protege', q: 'lâmina em brasa', t: 'espada do trovão', a: 'espada do mar', v: 'lâmina com veneno'};
const BT_FFLN = {x: 'bala explosiva', q: 'tiro em brasa', f: 'tiro que congela', t: 'tiro elétrico', v: 'arma de gás', p: 'bala abissal', i: 'arma que intimida', k: 'arma que nunca erra', r: 'arma de rajada'};
const BT_FTPN = {curta: 'pistola', par: 'duas pistolas', longa: 'arma longa', pesada: 'arma pesada'};
// '' = dá; senão o motivo
function btGearOk(gear, g) {
  const e = gear && gear.esp, f = gear && gear.fog;
  if (g.arma === 'esp' && !e) return 'precisa de espada';
  if (g.arma === 'fog' && !f) return 'precisa de arma de fogo';
  if (g.est) { if (!e) return 'precisa de espada'; if (g.est === 'g' && !e.big) return 'precisa de espada grande'; if (g.est === 2 && (e.big || e.n < 2)) return 'precisa de duas espadas'; if (g.est === 3 && e.n < 3) return 'precisa de três espadas' }
  if (g.efl && !(e && e.fl.includes(g.efl))) return 'precisa de ' + BT_EFLN[g.efl];
  if (g.espId && !(e && e.ids.includes(g.espId))) { let n = g.espId; try { n = ES[g.espId].n } catch (x) { } return 'só com ' + n }
  if (g.ftp && !(f && f.tp === g.ftp)) return 'precisa de ' + BT_FTPN[g.ftp];
  if (g.ffl && !(f && f.fl.includes(g.ffl))) return 'precisa de ' + BT_FFLN[g.ffl];
  if (g.fogId && !(f && f.ids.includes(g.fogId))) { let n = g.fogId; try { n = AF[g.fogId].n } catch (x) { } return 'só com ' + n }
  return ''
}
const btGolpeGear = g => !!(g.est || g.efl || g.espId || g.ftp || g.ffl || g.fogId);
