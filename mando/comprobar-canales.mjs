// Falla si algún canal del mando ha cambiado de sitio. El número de canal es la posición en la lista,
// así que las webs nuevas van siempre al final de su botón. No toca nada.
// Uso: node mando/comprobar-canales.mjs [antes] [después]
//   antes:   versión de git con la que comparar (si no se dice, HEAD: lo último guardado)
//   después: otra versión de git (si no se dice, el index.html tal como está ahora)
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const aqui = fileURLToPath(new URL('.', import.meta.url));
const version = v => execFileSync('git', ['-C', aqui, 'show', `${v}:mando/index.html`], { encoding: 'utf8', maxBuffer: 1 << 26 });
const canales = html => {
  const BOTONES = new Function(html.slice(html.indexOf('const CASA'), html.indexOf('const FUNCIONES')) + ';return BOTONES')();
  return new Map(BOTONES.flatMap((b, c) => b.w.map(([n, u], i) => [(c + 1) * 100 + i + 1, { n, u }])));
};
const [antes = 'HEAD', despues] = process.argv.slice(2);
const a = canales(version(antes));
const d = canales(despues ? version(despues) : readFileSync(new URL('./index.html', import.meta.url), 'utf8'));
// Es la misma web si conserva la dirección o el nombre (se puede arreglar un enlace o corregir un nombre).
const misma = (x, y) => Boolean(x && y) && (x.u === y.u || x.n === y.n);
const mal = [], avisos = [];
for (const [ch, x] of a) {
  const y = d.get(ch);
  if (misma(x, y)) continue;
  const libres = [...d].filter(([o, z]) => !misma(a.get(o), z));
  const otro = libres.find(([, z]) => z.u === x.u) || libres.find(([, z]) => z.n === x.n);
  if (otro) mal.push(`${ch} → ${otro[0]}  ${x.n}`);
  else if (!y) mal.push(`${ch} ha desaparecido  ${x.n}`);
  else avisos.push(`${ch}: tenía «${x.n}» y ahora «${y.n}»`);
}
if (avisos.length) console.log(`AVISO, webs cambiadas por otra en su mismo canal (vale si es a propósito):\n  ${avisos.join('\n  ')}`);
if (mal.length) {
  console.error(`CANALES MOVIDOS (${mal.length}):\n  ${mal.join('\n  ')}\nLas webs nuevas van al final de su botón, y una web caída se sustituye en su sitio.`);
  process.exit(1);
}
console.log(`Canales: ${a.size} antes, ${d.size} ahora. Ninguno se ha movido.`);
