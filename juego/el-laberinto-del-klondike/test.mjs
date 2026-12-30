// node juego/el-laberinto-del-klondike/test.mjs — comprueba las reglas y los niveles con una segunda versión hecha aparte.
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const reglas = html.slice(html.indexOf('/* === REGLAS'), html.indexOf('/* === FIN DE LAS REGLAS'));
const dado = html.match(/function dado0\(s\)\{.*\}/)[0], niv = JSON.parse(html.match(/const NIV=(\[[^\]]+\]);/)[1]);
const J = new Function(`${reglas};${dado};return{forma,leeTab,atras,alcanza,camino,fabrica,dado0}`)();
let ok = 0, mal = 0;
const comprueba = (c, m) => { if (c) ok++; else { mal++; console.log('  ✗', m); } };

// Segunda versión: el tablero como filas centradas y los movimientos paso a paso, contando cuántos caen fuera.
const D = { NO: [-1, -1], N: [-1, 0], NE: [-1, 1], O: [0, -1], E: [0, 1], SO: [1, -1], S: [1, 0], SE: [1, 1] };
function filas(t) { const R = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].find(R => { let n = 0; for (let r = -R; r <= R; r++) n += 2 * Math.floor(Math.sqrt(R * R + 1 - r * r)) + 1; return n === t.length; });
  const f = []; let k = 0; for (let r = -R; r <= R; r++) { const a = Math.floor(Math.sqrt(R * R + 1 - r * r)); f.push(' '.repeat(R - a) + t.slice(k, k + 2 * a + 1) + ' '.repeat(R - a)); k += 2 * a + 1; } return f; }
function va(f, r, c, d) { const n = +f[r][c], [a, b] = D[d]; let fuera = 0; for (let k = 0; k < n; k++) { r += a; c += b; if ((f[r] || '')[c] === undefined || f[r][c] === ' ') fuera++; } return fuera === 0 ? [r, c] : fuera === 1 ? 'sale' : null; }
function busca(t) { // desde el corazón: mínimo, número de caminos más cortos hasta una casilla de salida, alcanzables y trampa
  const f = filas(t), R = (f.length - 1) / 2, k0 = R + ',' + R, d = new Map([[k0, 0]]), n = new Map([[k0, 1]]), sal = new Set(), de = new Map(); let q = [k0];
  while (q.length) { const w = []; for (const k of q) { const [r, c] = k.split(',').map(Number); for (const m in D) { const x = va(f, r, c, m); if (x === 'sale') sal.add(k); else if (x) { const y = x.join(); if (!de.has(y)) de.set(y, new Set()); de.get(y).add(k); if (!d.has(y)) { d.set(y, d.get(k) + 1); n.set(y, 0); w.push(y); } if (d.get(y) === d.get(k) + 1) n.set(y, n.get(y) + n.get(k)); } } } q = w; }
  const min = Math.min(...[...sal].map(k => d.get(k))) + 1, cam = [...sal].filter(k => d.get(k) + 1 === min).reduce((a, k) => a + n.get(k), 0);
  const buenas = new Set(sal); for (const k of buenas) for (const y of de.get(k) || []) buenas.add(y);
  return { min, cam, alc: d.size, trampa: d.size - buenas.size, buenas: buenas.size }; }

// 1) niveles: mínimo, camino único, solución que funciona y trampa
const MIN = [4, 5, 5, 6, 7, 8, 10, 12, 9, 20], TRAMPA = { 8: 244, 9: 261 };
niv.forEach((t, i) => { const g = J.leeTab(t), d = J.atras(g), c = J.camino(g, g.centro, d), r = busca(t), f = filas(t); let p = [g.f.R, g.f.R];
  comprueba(d[g.centro] === MIN[i] && c.length === MIN[i] && r.min === MIN[i], `nivel ${i + 1}: ${c.length} y ${r.min}, se esperaba ${MIN[i]}`);
  comprueba(r.cam === 1, `nivel ${i + 1}: ${r.cam} caminos más cortos`);
  c.forEach((m, k) => { p = va(f, ...p, m); comprueba(k === c.length - 1 ? p === 'sale' : Array.isArray(p), `nivel ${i + 1}: la solución falla en ${k + 1}`); });
  const tr = [...J.alcanza(g)].filter(x => d[x] < 0).length; comprueba(tr === r.trampa && (!TRAMPA[i] || tr === TRAMPA[i]), `nivel ${i + 1}: trampa ${tr} y ${r.trampa}`);
  console.log(`  nivel ${String(i + 1).padStart(2)}: mínimo ${r.min}, casillas ${t.length}, alcanzables ${r.alc}, trampa ${r.trampa}, salidas ${d.filter(x => x === 1).length}`); });
// 2) el de Loyd: solo 10 casillas útiles, pasadas hacia atrás, las dos soluciones y la errata de la fila 16
{ const g = J.leeTab(niv[8]), d = J.atras(g), pas = []; d.forEach(v => { if (v > 0) pas[v - 1] = (pas[v - 1] || 0) + 1; });
  comprueba(pas.join() === '42,25,4,3,2,1,1,1,1,1', `pasadas ${pas}`); comprueba(busca(niv[8]).buenas === 10, 'casillas útiles');
  for (const s of ['NO', 'SE']) { let p = [10, 10]; ['SO', 'SO', 'NE', 'NE', 'NE', 'SO', 'SO', 'SO', s].forEach(m => { p = va(filas(niv[8]), ...p, m); }); comprueba(p === 'sale', 'solución ' + s); }
  const k = g.f.en(5, -1); comprueba(niv[8][k] === '1' && d[k] < 0, 'casilla de la errata'); comprueba(busca(niv[8].slice(0, k) + '2' + niv[8].slice(k + 1)).trampa === 0, 'con la errata no hay trampa'); }
// 3) partidas al azar: mínimo en su tramo, camino único, se repiten con el mismo número y nadie se queda sin movimientos
for (const [R, lo, hi, mx, fa, veces] of [[6, 7, 9, 8, 0, 60], [8, 12, 15, 9, .02, 40]]) { let peor = 0;
  for (let s = 1; s <= veces; s++) { const hacer = () => { const az = J.dado0(s); return J.fabrica(az, R, lo + az.e(hi - lo + 1), mx, fa); }, t0 = performance.now(), t = hacer(); peor = Math.max(peor, performance.now() - t0); const r = busca(t), g = J.leeTab(t);
    comprueba(r.min >= lo && r.min <= hi && r.cam === 1 && r.buenas === r.min, `azar ${R}/${s}: ${JSON.stringify(r)}`); if (s < 4) comprueba(t === hacer(), `azar ${R}/${s} no se repite`);
    const d = J.atras(g); for (const i of J.alcanza(g)) if (d[i] < 0) comprueba(g.f.sig[i][g.num[i]].filter(x => x >= 0).length >= 2, `azar ${R}/${s}: casilla sin movimientos`); }
  console.log(`  al azar, radio ${R}: ${veces} partidas, la más lenta de preparar ${Math.round(peor)} ms`); }
console.log(`${ok} comprobaciones bien, ${mal} mal`); process.exit(mal ? 1 : 0);
