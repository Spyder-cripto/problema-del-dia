// Mira todas las webs del mando y enseña las que no abren, han cambiado de dueño o llevan a otro sitio.
// Uso: node mando/comprobar-enlaces.mjs        (tarda un minuto; no cambia nada)
// Un 403, 402 o 429 casi siempre es que la web no deja entrar a programas: en el navegador abre bien.
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const BOTONES = new Function(html.slice(html.indexOf('const CASA'), html.indexOf('const FUNCIONES')) + ';return BOTONES')();
const canales = BOTONES.flatMap((b, c) => b.w.map(([n, u], i) => ({ ch: (c + 1) * 100 + i + 1, n, u })));
const casa = u => new URL(u).hostname.replace(/^www\./, '');
const SOSPECHA = /casino|apuestas|slot|judi|poker online|betting|for sale|en venta|parked|domain not available|not found|no encontrada|suspend|desactivado/i;
const caidas = [], raras = [], cerradas = [], copias = canales.filter(x => x.u.startsWith('https://web.archive.org/'));
const cola = canales.filter(x => !copias.includes(x));   // al Archivo de Internet no se le puede preguntar tan seguido
async function mira(x) {
  try {
    const r = await fetch(x.u, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/141.0', accept: 'text/html,*/*' } });
    if ([401, 402, 403, 429].includes(r.status)) return cerradas.push(x.ch);
    const titulo = ((await r.text()).match(/<title[^>]*>([^<]*)/i) || [])[1]?.trim().slice(0, 70) || '';
    if (!r.ok) caidas.push([x.ch, x.n, x.u, 'error ' + r.status]);
    else if (SOSPECHA.test(titulo)) raras.push([x.ch, x.n, x.u, titulo]);
    else if (casa(r.url) !== casa(x.u)) raras.push([x.ch, x.n, x.u, 'lleva a ' + r.url]);
  } catch (e) { caidas.push([x.ch, x.n, x.u, e.cause?.code || e.name]); }
}
await Promise.all(Array.from({ length: 24 }, async () => { while (cola.length) await mira(cola.shift()); }));
const ver = (t, l) => { console.log(`\n${t}: ${l.length}`); l.sort((a, b) => a[0] - b[0]).forEach(x => console.log('  ' + x.join(' | '))); };
ver('NO ABREN', caidas); ver('SOSPECHOSAS', raras);
console.log(`\nNo dejan mirar a programas (suelen ir bien): ${cerradas.sort((a, b) => a - b).join(' ')}\nCopias antiguas del Archivo: ${copias.length}. Canales: ${canales.length}.`);
process.exit(0);
