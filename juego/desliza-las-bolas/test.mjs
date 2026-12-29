// node juego/desliza-las-bolas/test.mjs — comprueba las reglas y los niveles con una segunda versión hecha aparte.
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const reglas = html.slice(html.indexOf('/* === REGLAS'), html.indexOf('/* === FIN DE LAS REGLAS'));
const dado = html.match(/function dado0\(s\)\{.*\}/)[0];
const J = new Function(`${reglas};${dado};return{leeTab,mueve,clave,explora,camino,faltan,alAzar,TABLEROS,dado0}`)();
let ok = 0, mal = 0;
const comprueba = (c, m) => { if (c) ok++; else { mal++; console.log('  ✗', m); } };

// Segunda versión: tablero de letras y todas las bolas dan pasos a la vez hasta que ninguna puede moverse.
const PASO = { I: [0, -1], D: [0, 1], A: [-1, 0], B: [1, 0] };
function mueve2(txt, m) { // txt: filas con # . o
  const f = txt.split('/').map(x => [...x]), n = f.length, [a, b] = PASO[m];
  const en = (r, q) => (r < 0 || q < 0 || r >= n || q >= n ? '#' : f[r][q]);
  for (;;) {
    let van = []; for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) if (f[r][q] === 'o') van.push([r, q]);
    for (let cambia = true; cambia;) { // se quedan las que chocan, y las que chocan con una que se queda
      const s = new Set(van.map(String)), v = van.filter(([r, q]) => en(r + a, q + b) === '.' || s.has(`${r + a},${q + b}`));
      cambia = v.length < van.length; van = v;
    }
    if (!van.length) return f.map(x => x.join('')).join('/');
    van.forEach(([r, q]) => { f[r][q] = '.'; }); van.forEach(([r, q]) => { f[r + a][q + b] = 'o'; });
  }
}
const sinT = t => t.replace(/T/g, '.').replace(/X/g, 'o'), meta = t => t.replace(/o/g, '.').replace(/[TX]/g, 'o');
function minimo2(t) {
  const ini = sinT(t), fin = meta(t), d = new Map([[ini, 0]]), sol = new Map([[ini, 1]]); let q = [ini];
  while (q.length) { const w = []; for (const s of q) for (const m of 'IADB') { const x = mueve2(s, m); if (!d.has(x)) { d.set(x, d.get(s) + 1); sol.set(x, 0); w.push(x); } if (d.get(x) === d.get(s) + 1) sol.set(x, sol.get(x) + sol.get(s)); } q = w; }
  return { min: d.get(fin), sol: sol.get(fin), pos: d.size, lejos: Math.max(...d.values()) };
}
const pinta = (g, b) => Array.from({ length: g.n }, (_, r) => Array.from({ length: g.n }, (_, q) => { const i = r * g.n + q; return g.muros.includes(i) ? '#' : b.includes(i) ? 'o' : '.'; }).join('')).join('/');

// 1) cada nivel: mínimo, solución que funciona, último movimiento único y cuenta de lo que falta
const MIN = [6, 8, 10, 13, 14, 18, 23, 28, 32, 38];
J.TABLEROS.forEach((t, i) => {
  const g = J.leeTab(t), c = J.camino(g), r = minimo2(t), f = J.faltan(g), mu = new Set(g.muros);
  comprueba(c.length === MIN[i] && r.min === MIN[i], `nivel ${i + 1}: ${c.length} y ${r.min}, se esperaba ${MIN[i]}`);
  let b = g.bolas, s = sinT(t); c.forEach((m, k) => { comprueba(f.get(J.clave(b)) === c.length - k, `nivel ${i + 1}: falta mal contado en ${k}`); b = J.mueve(b, m, g.n, mu); s = mueve2(s, m); comprueba(pinta(g, b) === s, `nivel ${i + 1}: las dos versiones no coinciden en ${k + 1}`); });
  comprueba(J.clave(b) === J.clave(g.metas), `nivel ${i + 1}: la solución no acaba en las T`);
  comprueba([...'IADB'].filter(m => mueve2(meta(t), m) === meta(t)).length === 1, `nivel ${i + 1}: la última dirección no es única`);
  const x = J.explora(g), muertas = [...x.dist.keys()].filter(k => !f.has(k)).length;
  console.log(`  nivel ${String(i + 1).padStart(2)}: mínimo ${r.min}, soluciones ${r.sol}, posiciones ${r.pos}, lo más lejano ${r.lejos}, sin salida ${muertas}`);
});
// 2) las reglas, en tableros al azar
const az = J.dado0(7); let v = 0;
for (let k = 0; k < 4000; k++) { const n = 4 + az.e(3), l = az.baraja([...Array(n * n).keys()]), w = az.e(9), nb = 1 + az.e(4), g = { n, muros: l.slice(0, w), bolas: l.slice(w, w + nb) }, m = 'IADB'[az.e(4)];
  comprueba(pinta(g, J.mueve(g.bolas, m, n, new Set(g.muros))) === mueve2(pinta(g, g.bolas), m), `tablero al azar ${k}`); v++; }
// 3) las partidas al azar caen siempre en su tramo y se repiten con el mismo número
for (const [lo, hi, a, b, veces] of [[8, 14, 5, 6, 40], [20, 34, 6, 8, 25]]) { let peor = 0;
  for (let s = 1; s <= veces; s++) { const t0 = performance.now(), t = J.alAzar(J.dado0(s), lo, hi, a, b, 3); peor = Math.max(peor, performance.now() - t0); const r = minimo2(t); comprueba(r.min >= lo && r.min <= hi, `azar ${s}: ${r.min}`); if (s < 4) comprueba(t === J.alAzar(J.dado0(s), lo, hi, a, b, 3), `azar ${s} no se repite`); }
  console.log(`  al azar ${lo}-${hi}: ${veces} partidas, la más lenta de preparar ${Math.round(peor)} ms`); }
// 4) el principio de la tabla de récords de la teoría, probando todos los tableros de 0 a 2 muros
const REC = JSON.parse(html.match(/const RECORD=(\[[\d,]+\])/)[1]);
for (let w = 0; w <= 2; w++) { let mx = 0; const lin = []; for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) lin.push([r * 5 + q, r * 5 + q + 1, r * 5 + q + 2], [q * 5 + r, q * 5 + r + 5, q * 5 + r + 10]);
  for (let i = 0; i < (w > 0 ? 25 : 1); i++) for (let j = w > 1 ? i + 1 : 0; j < (w > 1 ? 25 : 1); j++) { const mu = w === 0 ? [] : w === 1 ? [i] : [i, j]; for (const b of lin) if (!b.some(x => mu.includes(x))) J.explora({ n: 5, muros: mu, bolas: b }).dist.forEach(d => { if (d > mx) mx = d; }); }
  comprueba(mx === REC[w], `récord con ${w} muros: ${mx}, la teoría dice ${REC[w]}`); }
comprueba(REC[6] === 32 && Math.max(...REC) === 38 && REC.indexOf(38) === 8, 'tabla de récords');
console.log(`${ok} comprobaciones bien, ${mal} mal`); process.exit(mal ? 1 : 0);
