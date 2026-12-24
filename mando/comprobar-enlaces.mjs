// Mira todas las webs del mando y enseña las que no abren, han cambiado de dueño o llevan a otro sitio.
// Uso: node mando/comprobar-enlaces.mjs [--informe fichero.md]      (tarda un minuto; no cambia nada)
// GitHub lo pasa solo el día 1 de cada mes (.github/workflows/enlaces-mando.yml) y abre un aviso si hay algo.
// Un 403, 402 o 429 casi siempre es que la web no deja entrar a programas: en el navegador abre bien.
// OJO: dos webs secuestradas por un casino contestaban así (24-dic-2026). Esas se miran con comprobar-cerradas.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const BOTONES = new Function(html.slice(html.indexOf('const CASA'), html.indexOf('const FUNCIONES')) + ';return BOTONES')();
const canales = BOTONES.flatMap((b, c) => b.w.map(([n, u], i) => ({ ch: (c + 1) * 100 + i + 1, n, u })));
if (process.env.PRUEBA === 'true') canales.push({ ch: 0, n: 'Prueba del aviso (no es una web del mando)', u: 'https://no-existe.invalid/' });
const casa = u => new URL(u).hostname.replace(/^www\./, '');
const SOSPECHA = /casino|apuestas|slot|judi|poker online|betting|for sale|en venta|parked|domain not available|not found|no encontrada|suspend|desactivado/i;
// Llevan a otra casa y está bien: ya se ha mirado. Si un día llevan a una distinta, avisa.
const CONOCIDAS = { 111: 'youtube.com', 1044: 'blog.wolfram.com' };
// En casa abren bien, pero no contestan a los ordenadores de GitHub: allí no cuentan como caídas (si cambian de dueño, sí avisa).
const SOLO_EN_CASA = process.env.GITHUB_ACTIONS ? [128, 245] : [];
const cerradas = [], copias = canales.filter(x => x.u.startsWith('https://web.archive.org/'));
const espera = ms => new Promise(r => setTimeout(r, ms));
// null si va bien; si no, { tipo: 'caida' | 'rara', que }
async function mira(x) {
  try {
    const r = await fetch(x.u, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/141.0', accept: 'text/html,*/*' } });
    const titulo = ((await r.text()).match(/<title[^>]*>([^<]*)/i) || [])[1]?.replace(/\s+/g, ' ').trim().slice(0, 70) || '';
    const cerrada = [401, 402, 403, 429].includes(r.status);
    if (!r.ok && !cerrada) return { tipo: 'caida', que: 'error ' + r.status };
    if (SOSPECHA.test(titulo)) return { tipo: 'rara', que: 'ahora se titula: ' + titulo };
    if (casa(r.url) !== casa(x.u) && casa(r.url) !== CONOCIDAS[x.ch]) return { tipo: 'rara', que: 'lleva a ' + casa(r.url) };
    if (cerrada) cerradas.push(x.ch);
    return null;
  } catch (e) { return { tipo: 'caida', que: e.cause?.code || e.name }; }
}
async function tanda(lista, alaVez) {
  const cola = [...lista], mal = [];
  await Promise.all(Array.from({ length: alaVez }, async () => { while (cola.length) { const x = cola.shift(), r = await mira(x); if (r) mal.push({ ...x, ...r }); } }));
  return mal;
}
// al Archivo de Internet no se le puede preguntar tan seguido: sus copias no se miran
let mal = await tanda(canales.filter(x => !copias.includes(x)), 24);
// las que fallan se miran otras dos veces, con calma: muchas veces es un momento malo de esa web
for (const ms of [5000, 15000]) if (mal.length) { await espera(ms); mal = await tanda(mal, 6); }
mal = mal.filter(x => !(x.tipo === 'caida' && SOLO_EN_CASA.includes(x.ch))).sort((a, b) => a.ch - b.ch);
const de = t => mal.filter(x => x.tipo === t);
const ver = (t, l) => { console.log(`\n${t}: ${l.length}`); l.forEach(x => console.log(`  ${x.ch} | ${x.n} | ${x.u} | ${x.que}`)); };
ver('NO ABREN', de('caida')); ver('SOSPECHOSAS', de('rara'));
console.log(`\nNo dejan mirar a programas (suelen ir bien): ${[...new Set(cerradas)].sort((a, b) => a - b).join(' ')}\nCopias antiguas del Archivo (no se miran): ${copias.length}. Canales: ${canales.length}.`);
const i = process.argv.indexOf('--informe');
if (i > 0) {
  // va a un aviso público: todo entre comillas de código, para que no salga ningún enlace que se pueda pulsar
  const c = t => '`' + String(t).replace(/[`|\r\n]/g, ' ') + '`';
  const tabla = (t, l) => l.length ? `### ${t}\n\n| Canal | Web | Dirección | Qué pasa |\n|---|---|---|---|\n${l.map(x => `| ${x.ch} | ${c(x.n)} | ${c(x.u)} | ${c(x.que)} |`).join('\n')}\n\n` : '';
  writeFileSync(process.argv[i + 1], mal.length ? `${tabla('Han cambiado de dueño o llevan a otro sitio', de('rara'))}${tabla('No abren', de('caida'))}`
    + 'Antes de cambiar nada, conviene abrirlas en el navegador: alguna puede fallar solo desde GitHub.\nCómo se arreglan: apartado «Mando a distancia» de `MANTENIMIENTO.md`.\n' : '');
}
process.exit(0);
