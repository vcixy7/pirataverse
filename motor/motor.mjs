// Era dos Piratas: servidor vivo (motor)
// Abre o próprio jogo sem tela (index.html?motor=1), manda as fichas de cada mar,
// o jogo avança cada pirata até agora, e este script grava o resultado no Supabase.
//
// A chave secreta fica SÓ aqui, no Node (variável de ambiente). Ela nunca entra na página nem no site.
//
// Variáveis:
//   SUPABASE_URL          https://SEU-PROJETO.supabase.co
//   SUPABASE_SECRET_KEY   chave secreta (sb_secret_...) ou a antiga service_role
//   MOTOR_FAKE            (só pra teste) caminho de um JSON no lugar do Supabase
//   CHROME_PATH           (opcional) caminho do Chrome/Chromium

import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MARES = [1, 2, 3, 4, 5];
const ONLINE_MS = 5 * 60e3;      // dono com o jogo aberto agora: o navegador dele é quem comanda
const DONO_MS = 30 * 864e5;      // dono sumido há mais de 30 dias: o pirata lança âncora e espera
const VISTO_MS = 45 * 864e5;     // fichas carregadas como "vizinhos" (pra interagir)

const FAKE = process.env.MOTOR_FAKE || '';
const URL_ = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
if (!FAKE && (!URL_ || !KEY)) {
  console.error('Faltam SUPABASE_URL e SUPABASE_SECRET_KEY (veja docs/SERVIDOR-VIVO.md).');
  process.exit(1);
}

/* ---------- banco ---------- */
const hdr = extra => {
  const h = {apikey: KEY, 'Content-Type': 'application/json', ...extra};
  if (KEY.startsWith('eyJ')) h.Authorization = 'Bearer ' + KEY; // chave antiga (JWT)
  return h;
};
async function rest(method, q, body, extra) {
  const r = await fetch(`${URL_}/rest/v1/${q}`, {method, headers: hdr(extra), body: body ? JSON.stringify(body) : undefined});
  const txt = await r.text();
  if (!r.ok) throw new Error(`${method} ${q.split('?')[0]}: ${r.status} ${txt.slice(0, 300)}`);
  return txt ? JSON.parse(txt) : null;
}
const sbDb = {
  async rows(mar) {
    const since = new Date(Date.now() - VISTO_MS).toISOString();
    return rest('GET', `piratas?select=id,mar,data,updated_at&mar=eq.${mar}&updated_at=gte.${encodeURIComponent(since)}&order=updated_at.desc&limit=1000`);
  },
  async dias(ids) {
    const out = new Map();
    for (let i = 0; i < ids.length; i += 80) {
      const part = ids.slice(i, i + 80);
      const r = await rest('GET', `diarios?select=id,dia&id=in.(${part.join(',')})`);
      for (const x of r || []) out.set(x.id, x.dia);
    }
    return out;
  },
  // só grava se ninguém mexeu na ficha desde que o motor leu (o dono pode ter aberto o jogo no meio)
  async save(id, upd, data) {
    const r = await rest('PATCH', `piratas?id=eq.${id}&updated_at=eq.${encodeURIComponent(upd)}&select=id`, {data}, {Prefer: 'return=representation'});
    return Array.isArray(r) && r.length > 0;
  },
  async saveDia(id, dia) {
    await rest('POST', 'diarios?on_conflict=id', {id, dia}, {Prefer: 'resolution=merge-duplicates,return=minimal'});
  },
};
// banco de mentira pra teste local
let FK = null;
const fakeDb = {
  async load() { if (!FK) FK = JSON.parse(await readFile(FAKE, 'utf8')); return FK; },
  async rows(mar) { const f = await this.load(); return f.piratas.filter(r => r.mar === mar); },
  async dias(ids) { const f = await this.load(); return new Map(f.diarios.filter(d => ids.includes(d.id)).map(d => [d.id, d.dia])); },
  async save(id, upd, data) {
    const f = await this.load(); const r = f.piratas.find(x => x.id === id);
    if (!r || r.updated_at !== upd) return false;
    r.data = data; r.updated_at = new Date().toISOString(); return true;
  },
  async saveDia(id, dia) { const f = await this.load(); const d = f.diarios.find(x => x.id === id); if (d) d.dia = dia; else f.diarios.push({id, dia}); },
  async flush() { await writeFile(FAKE, JSON.stringify(FK)); },
};
const db = FAKE ? fakeDb : sbDb;

/* ---------- quem o motor avança ---------- */
function decide(r, now) {
  const d = r.data || {};
  if (!d.n || d.gone || d.st === 'morto') return false;
  if (d.sess !== 'motor' && now - (d.seen || 0) < ONLINE_MS) return false;     // dono jogando agora
  const dono = d.donoT || (d.sess !== 'motor' ? d.seen : 0) || 0;
  if (now - dono > DONO_MS) return false;                                        // dono sumiu
  return true;
}

/* ---------- navegador ---------- */
async function browser() {
  let pw;
  try { pw = await import('playwright-core'); } catch { pw = createRequire(import.meta.url)('playwright'); }
  const chromium = pw.chromium || pw.default.chromium;
  const args = ['--no-sandbox', '--disable-gpu'];
  if (process.env.CHROME_PATH) return chromium.launch({executablePath: process.env.CHROME_PATH, args});
  try { return await chromium.launch({channel: 'chrome', args}); } catch { return chromium.launch({args}); }
}
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp'};

async function main() {
  const t0 = Date.now();
  const b = await browser();
  const page = await b.newPage({viewport: {width: 800, height: 600}});
  const erros = [];
  page.on('pageerror', e => erros.push(String(e && e.message || e)));
  // a página vem do disco (mesma versão do repositório); nada sai pra internet
  await page.route('**/*', async route => {
    const u = new URL(route.request().url());
    if (u.hostname !== 'motor.local') return route.abort();
    if (u.pathname === '/config.js') return route.fulfill({status: 200, contentType: 'text/javascript', body: 'window.MAR_CONFIG={};'});
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT)) return route.abort();
    try { route.fulfill({status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: await readFile(f)}); }
    catch { route.fulfill({status: 404, body: ''}); }
  });
  await page.goto('http://motor.local/index.html?motor=1');
  await page.waitForFunction(() => window.__motor, null, {timeout: 60e3});

  let total = 0, salvos = 0, pulados = 0, falhas = 0;
  for (const mar of MARES) {
    const rows = await db.rows(mar);
    if (!rows || !rows.length) continue;
    const now = Date.now();
    const go = rows.filter(r => decide(r, now));
    if (!go.length) continue;
    const dias = await db.dias(go.map(r => r.id));
    const goSet = new Set(go.map(r => r.id));
    const payload = rows.map(r => ({id: r.id, data: r.data, go: goSet.has(r.id), dia: goSet.has(r.id) ? (dias.get(r.id) || []) : undefined}));
    const out = await page.evaluate(o => window.__motor.run(o), {mar, rows: payload});
    const upd = new Map(rows.map(r => [r.id, r.updated_at]));
    for (const x of out) {
      total++;
      if (x.err) { falhas++; console.error(`mar ${mar}: erro ao avançar um pirata: ${x.err}`); continue; }
      let ok = false;
      try { ok = await db.save(x.id, upd.get(x.id), x.data); }
      catch (e) { falhas++; console.error(`mar ${mar}: não deu pra gravar um pirata: ${e.message.slice(0, 200)}`); continue; }
      if (!ok) { pulados++; continue; }                 // o dono abriu o jogo no meio: vale o que ele tem
      salvos++;
      try { await db.saveDia(x.id, x.dia); } catch (e) { console.error('diário:', e.message); }
    }
  }
  if (FAKE) await db.flush();
  await b.close();
  console.log(`motor: ${salvos} piratas avançados, ${pulados} pulados (dono entrou), ${falhas} com erro, em ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  if (erros.length) console.log('avisos da página:', erros.slice(0, 5).join(' | '));
  if (falhas && !salvos) process.exit(1);
}
main().catch(e => { console.error(e); process.exit(1); });
