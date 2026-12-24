// Abre en Chrome las webs del mando que rechazan a los programas y enseña dónde acaban de verdad.
// Hace falta porque una web secuestrada puede contestar «prohibido» a un programa y llevar a un casino a una persona.
// Uso: NODE_PATH=<carpeta con playwright>/node_modules node mando/comprobar-cerradas.mjs [canales separados por comas]
// Sin canales, busca ella sola cuáles rechazan a los programas. Tarda un minuto y no cambia nada.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const BOTONES = new Function(html.slice(html.indexOf('const CASA'), html.indexOf('const FUNCIONES')) + ';return BOTONES')();
const canales = BOTONES.flatMap((b, c) => b.w.map(([n, u], i) => ({ ch: (c + 1) * 100 + i + 1, n, u }))).filter(x => !x.u.startsWith('https://web.archive.org/'));
const casa = u => new URL(u).hostname.replace(/^www\./, '');
const SOSPECHA = /casino|apuestas|slot|judi|poker online|betting|for sale|en venta|parked|suspend/i;
const varias = async (lista, n, f) => { const cola = [...lista]; await Promise.all(Array.from({ length: n }, async () => { while (cola.length) await f(cola.shift()); })); };
let mirar = [];
if (process.argv[2]) mirar = canales.filter(x => process.argv[2].split(',').includes(String(x.ch)));
else await varias(canales, 24, async x => {
  try { const r = await fetch(x.u, { signal: AbortSignal.timeout(12000), headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/141.0' } }); if (!r.ok) mirar.push(x); r.body?.cancel(); } catch { mirar.push(x); }
});
const b = await chromium.launch({ channel: 'chrome' }), filas = [];
await varias(mirar, 6, async x => {
  const p = await b.newPage();
  try {
    const r = await p.goto(x.u, { timeout: 15000, waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2000);
    const t = (await p.title()).slice(0, 60), otra = casa(p.url()) !== casa(x.u);
    // si pide comprobar que eres una persona, aquí no se pasa: queda para mirarla a mano
    const que = otra || SOSPECHA.test(t) ? 'OJO' : (r?.status() ?? 200) < 400 ? 'bien' : 'a mano';
    filas.push([que, x.ch, x.n, casa(p.url()), t]);
  } catch (e) { filas.push(['a mano', x.ch, x.n, casa(x.u), e.message.split('\n')[0].slice(0, 60)]); }
  await p.close();
});
await b.close();
filas.sort((a, c) => a[1] - c[1]);
for (const q of ['OJO', 'a mano', 'bien']) { const l = filas.filter(f => f[0] === q); console.log(`\n${q.toUpperCase()}: ${l.length}`); l.forEach(f => console.log('  ' + f.slice(1).join(' | '))); }
process.exit(0);
