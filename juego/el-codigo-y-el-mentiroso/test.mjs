// node juego/el-codigo-y-el-mentiroso/test.mjs — comprueba las reglas y los puzles con una segunda versión hecha aparte.
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const reglas = html.slice(html.indexOf('/* === REGLAS'), html.indexOf('/* === FIN DE LAS REGLAS'));
const dado = html.match(/function dado0\(s\)\{.*\}/)[0];
const J = new Function(`${reglas};${dado};return{CODS,aciertos,leePistas,mienten,codigos,choques,trios,sitios,alAzar,PUZLES,dado0}`)();
let ok = 0, mal = 0;
const comprueba = (c, m) => { if (c) ok++; else { mal++; console.log('  ✗', m); } };

// Segunda versión: códigos como textos de tres letras y pistas como textos «182:02».
const COD = []; for (let i = 0; i < 1000; i++) { const t = String(i).padStart(3, '0'); if (new Set(t).size === 3) COD.push(t); }
const dice = (g, c) => { const b = [...g].filter((x, i) => c[i] === x).length, t = new Set(g + c).size; return `${b}${6 - t - b}`; };
const falsas = (txt, c) => txt.split(' ').map((p, i) => (dice(p.slice(0, 3), c) === p.slice(4) ? 0 : i + 1)).filter(Boolean);
const soluciones = (txt, L) => COD.filter(c => falsas(txt, c).length === L);
const compatibles = l => COD.some(c => !falsas(l.join(' '), c).length);
const grupos = (l, k) => (k === 0 ? [[]] : l.flatMap((x, i) => grupos(l.slice(i + 1), k - 1).map(g => [x, ...g])));
const choqueMenor = txt => { const l = txt.split(' '); for (let k = 2; k <= l.length; k++) if (grupos(l, k).some(g => !compatibles(g))) return k; return 0; };

// 1) las reglas: los 720 × 720 casos
comprueba(J.CODS.length === 720 && COD.length === 720, 'hay 720 códigos');
let dif = 0; for (const g of J.CODS) for (const c of J.CODS) if (J.aciertos(g, c).join('') !== dice(g.join(''), c.join(''))) dif++;
comprueba(!dif, `${dif} casos en que las dos versiones no coinciden`);

// 2) cada puzle: solución única, quién miente, trampas y tamaño del choque menor
const ESPERO = [['453', '', 0, 0], ['739', '2', 0, 2], ['872', '1', 0, 2], ['427', '2', 0, 2], ['810', '3', 0, 2], ['461', '2', 2, 0], ['307', '4', 1, 0], ['519', '3', 0, 3], ['876', '35', 0, 3], ['910', '2', 0, 4]];
comprueba(J.PUZLES.length === ESPERO.length, 'número de puzles');
J.PUZLES.forEach(([txt, L], i) => {
  const [c, f, trampas, ch] = ESPERO[i], s = soluciones(txt, L), k = J.choques(J.leePistas(txt)), n = `puzle ${i + 1}`;
  comprueba(s.length === 1 && s[0] === c, `${n}: soluciones ${s}`);
  comprueba(J.codigos(J.leePistas(txt), L).map(x => x.join('')).join() === c, `${n}: la web da otra solución`);
  comprueba(falsas(txt, c).join('') === f, `${n}: mienten ${falsas(txt, c)}`);
  if (L) comprueba(soluciones(txt, 0).length === trampas, `${n}: ${soluciones(txt, 0).length} trampas`);
  comprueba(choqueMenor(txt) === ch && (k[0] ? k[0].length : 0) === ch, `${n}: choque menor ${choqueMenor(txt)}`);
  const P = txt.split(' ');
  k.forEach(g => { comprueba(!compatibles(g.map(j => P[j])) && g.every(x => compatibles(g.filter(y => y !== x).map(j => P[j]))), `${n}: ${g} no es un choque mínimo`); });
  if (L && !trampas) comprueba([...Array(L).keys()].every(m => !soluciones(txt, m).length), `${n}: hay códigos con menos mentiras`);
  if (i === 8) comprueba(k.length === 9 && k.every(g => g.length === 3), `${n}: chocan nueve de los diez tríos`);
  if (L && !trampas) comprueba(grupos(P.map((_, j) => j + 1), L).filter(x => k.every(g => g.some(j => x.includes(j + 1)))).map(x => x.join('')).join() === f, `${n}: los choques no señalan a ${f}`);
  console.log(`  ${n}: ${txt} → ${c}${f ? `, miente${f.length > 1 ? 'n' : ''} ${[...f].join(' y ')}` : ''}`);
});

// la teoría no destripa ningún nivel: su ejemplo es otro puzle
const EJ = html.match(/const EJEMPLO="([^"]+)"/)[1], teoria = html.slice(html.indexOf('J.teoria=['), html.indexOf('/* ---- mejoras sobre la base'));
comprueba(!J.PUZLES.some(([t]) => t === EJ) && !teoria.includes('PUZLES') && !ESPERO.some(([c]) => teoria.includes(c)), 'la teoría destripa un nivel');
comprueba(soluciones(EJ, 1).join() === '392' && falsas(EJ, '392').join() === '2' && !soluciones(EJ, 0).length, 'ejemplo de la teoría: solución');
comprueba(soluciones(EJ.slice(0, 13), 0).join() === '792' && J.choques(J.leePistas(EJ)).map(g => g.map(i => i + 1).join('')).join() === '24,123', 'ejemplo de la teoría: choques');

// 3) las partidas al azar: solución única, sin trampa, con su tipo de choque, y se repiten con el mismo número
for (const [k, L, lim, cif, veces] of [[4, 1, -2, 6, 150], [4, 1, 3, 5, 150]]) { let peor = 0;
  for (let s = 1; s <= veces; s++) { const t0 = performance.now(), t = J.alAzar(J.dado0(s), k, L, lim, cif); peor = Math.max(peor, performance.now() - t0);
    const ch = choqueMenor(t); comprueba(t.split(' ').length === k && soluciones(t, L).length === 1 && !soluciones(t, 0).length && (lim < 0 ? ch === -lim : ch >= lim), `azar ${s}: ${t}`);
    if (s < 4) comprueba(t === J.alAzar(J.dado0(s), k, L, lim, cif), `azar ${s} no se repite`); }
  console.log(`  al azar (${lim}): ${veces} partidas, la más lenta de preparar ${Math.round(peor)} ms`); }

// 4) la tabla de la teoría: mínimo de pistas según las mentiras. Basta fijar la primera pista en 012, porque cambiar cifras o posiciones no altera nada.
const TIPOS = ['00', '10', '01', '20', '11', '02', '12', '03'], N = 720, W = 23;
const masc = g => TIPOS.map(t => { const m = new Uint32Array(W); COD.forEach((c, i) => { if (dice(g, c) === t) m[i >> 5] |= 1 << (i & 31); }); return m; });
const M = COD.map(masc), pop = x => { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; };
const FIN = (1 << (N & 31)) - 1, todo = i => (i === W - 1 ? FIN : -1);
const cuenta = [0, 0, 0], formas = [];
for (let h = 1; h < N; h++) for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { const n = [0, 0, 0];
  for (let i = 0; i < W; i++) { const x = M[0][a][i], y = M[h][b][i]; n[0] += pop(x & y); n[1] += pop(x ^ y); n[2] += pop(~(x | y) & todo(i)); }
  n.forEach((v, L) => { if (v === 1) { cuenta[L]++; if (L === 1) formas.push(`${COD[h]}:${TIPOS[a]}${TIPOS[b]}`); } }); }
comprueba(cuenta[0] > 0 && cuenta[1] === 6 && cuenta[2] === 0, `con dos pistas: ${cuenta}`);
comprueba(formas.sort().join() === '021:0312,021:1203,102:0312,102:1203,210:0312,210:1203', `los de dos pistas y una mentira: ${formas}`);
let tres = 0; // tres pistas y dos mentiras: en cuanto sobran dos códigos, se deja
for (let h = 1; h < N; h++) for (let k = h + 1; k < N; k++) for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) for (let c = 0; c < 8; c++) { const x = M[0][a], y = M[h][b], z = M[k][c]; let n = 0;
  for (let i = 0; i < W && n < 2; i++) { const u = x[i], v = y[i], w = z[i]; n += pop(((u ^ v ^ w) & ~(u & v & w)) & todo(i)); } if (n === 1) tres++; }
comprueba(tres === 0, `tres pistas y dos mentiras: ${tres}`);
comprueba(soluciones('364:20 509:11 421:11 823:11', 2).join() === '128' || soluciones('291:20 438:02 725:20 952:11', 2).join() === '251', 'cuatro pistas y dos mentiras: falta un ejemplo');
console.log(`${ok} comprobaciones bien, ${mal} mal`); process.exit(mal ? 1 : 0);
