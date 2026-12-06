// coloca-123/test.mjs — pruebas de la lógica:  node juego/coloca-123/test.mjs
import * as G from './game.js';

let ok = 0, ko = 0;
const t = (c, msg) => { if (c) ok++; else { ko++; console.log('  FALLO:', msg); } };
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

console.log('== 1. El acertijo original');
const orig = G.PUZLES.facil[0];
const r0 = G.resolver(orig);
t(r0.sols.length === 1, 'solución única');
t(igual(r0.sols[0], orig.sol), 'la solución guardada es la del solucionador');
t(igual(orig.sol, [3,2,1,0,0, 0,1,3,0,2, 0,3,2,1,0, 1,0,0,2,3, 2,0,0,3,1]), 'solución conocida');
t(G.califica(orig).nivel === 1, 'se resuelve sin suponer');

console.log('== 2. Todos los puzles fijos');
for (const L of G.NIVELES) {
  const lista = G.PUZLES[L.id];
  t(lista.length === 6, L.id + ': seis puzles (' + lista.length + ')');
  lista.forEach((p, i) => {
    const nom = L.id + ' ' + (i + 1);
    t(p.n === L.n && p.k === L.k, nom + ': tamaño del nivel');
    t(p.sol.length === L.n * L.n, nom + ': solución completa');
    // la solución cumple las reglas
    const lin = G.lineas(p.n, p.pistas);
    t(lin.every(l => { const v = l.celdas.map(i => p.sol[i]).filter(Boolean); return v.length === p.k && new Set(v).size === p.k; }), nom + ': cada línea tiene 1..k una vez');
    const todas = G.pistasDe(p.sol, p.n);
    t(['arriba', 'abajo', 'izq', 'der'].every(lado => p.pistas[lado].every((c, j) => !c || c === todas[lado][j])), nom + ': las pistas coinciden con la solución');
    const r = G.resolver(p);
    t(r.sols.length === 1 && igual(r.sols[0], p.sol), nom + ': solución única');
    const c = G.califica(p);
    if (!(L.id === 'facil' && i === 0)) t(G.CRITERIOS[L.id].ok({ nivel: c.nivel, sup: c.suposiciones, pistas: G.cuentaPistas(p.pistas) }), nom + ': dificultad del nivel (' + c.nivel + '/' + c.suposiciones + ')');
    t(G.revisa(p, p.sol).resuelto, nom + ': revisa() da por buena la solución');
  });
}

console.log('== 3. revisa()');
{
  const p = orig, n = p.n;
  const vacio = Array(n * n).fill(null);
  const r = G.revisa(p, vacio);
  t(!r.resuelto && r.malas.size === 0, 'tablero vacío: ni resuelto ni errores');
  t(Object.values(r.pistas).every(e => e === '?'), 'tablero vacío: pistas sin decidir');
  // solución sin marcar las vacías: también vale
  const sinX = p.sol.map(v => v || null);
  t(G.revisa(p, sinX).resuelto, 'la solución sin marcar las vacías cuenta como resuelta');
  // repetido
  const rep = vacio.slice(); rep[0] = 1; rep[1] = 1;
  const rr = G.revisa(p, rep);
  t(rr.malas.has(0) && rr.malas.has(1), 'dos 1 en la fila 1: las dos casillas en rojo');
  // pista incumplida: la fila 1 tiene un 3 a la izquierda; poner un 1 en la primera casilla
  const pi = vacio.slice(); pi[0] = 1;
  t(G.revisa(p, pi).pistas.izq0 === 'mal', 'pista izquierda de la fila 1 incumplida');
  const pb = vacio.slice(); pb[0] = 3;
  t(G.revisa(p, pb).pistas.izq0 === 'ok', 'pista izquierda de la fila 1 cumplida');
  const px = vacio.slice(); px[0] = 0; px[1] = 3;
  t(G.revisa(p, px).pistas.izq0 === 'ok', 'una vacía marcada no tapa la pista');
  const tres = vacio.slice(); tres[0] = 0; tres[1] = 0; tres[2] = 0;
  t(G.revisa(p, tres).malas.size === 3, 'tres vacías en una fila de 5 con 3 números: error');
  // casi todo bien, un cambio: no resuelto
  const casi = p.sol.slice(); [casi[0], casi[1]] = [casi[1], casi[0]];
  t(!G.revisa(p, casi).resuelto, 'cambiar dos casillas rompe la solución');
}

console.log('== 4. Pistas razonadas: siguiéndolas se llega a la solución');
for (const L of G.NIVELES) {
  G.PUZLES[L.id].forEach((p, idx) => {
    const tab = Array(p.n * p.n).fill(null);
    let pasos = 0, malos = 0, reveladas = 0, suposiciones = 0;
    for (let guard = 0; guard < 400; guard++) {
      const h = G.pista(p, tab);
      if (h.tipo === 'nada') break;
      if (h.tipo === 'error') { malos++; break; }
      pasos++;
      if (h.revelada) reveladas++;
      if (h.supuesta != null) suposiciones++;
      if (h.v !== p.sol[h.i]) { malos++; break; }
      tab[h.i] = h.v;
    }
    t(malos === 0, L.id + ' ' + (idx + 1) + ': ninguna pista contradice la solución');
    t(reveladas === 0, L.id + ' ' + (idx + 1) + ': nunca hace falta revelar a ciegas (' + reveladas + ')');
    t(tab.every((v, i) => v === p.sol[i]), L.id + ' ' + (idx + 1) + ': se completa con pistas (' + pasos + ' pasos)');
    t(typeof G.pista(p, Array(p.n * p.n).fill(null)).texto === 'string', L.id + ' ' + (idx + 1) + ': la pista trae explicación');
  });
}
{
  const p = orig, tab = Array(25).fill(null); tab[0] = 1;
  const h = G.pista(p, tab);
  t(h.tipo === 'error' && h.i === 0, 'la pista avisa de una casilla equivocada');
}

console.log('== 5. Análisis de una línea frente a la fuerza bruta');
{
  const r = G.rng(5);
  for (let caso = 0; caso < 300; caso++) {
    const n = 5 + Math.floor(r() * 3), k = 2 + Math.floor(r() * (n - 2));
    const ctx = { k, vacias: n - k };
    const ms = [...Array(n)].map(() => { let m = 0; for (let d = 0; d <= k; d++) if (r() < 0.75) m |= 1 << d; return m || 1; });
    const a = r() < 0.5 ? 1 + Math.floor(r() * k) : 0, b = r() < 0.5 ? 1 + Math.floor(r() * k) : 0;
    // fuerza bruta
    const res = Array(n).fill(0); let alguno = false;
    const rec = (pos, v) => {
      if (pos === n) {
        const nums = v.filter(Boolean);
        if (nums.length !== k || new Set(nums).size !== k) return;
        if (a && nums[0] !== a) return;
        if (b && nums[nums.length - 1] !== b) return;
        alguno = true; v.forEach((x, i) => { res[i] |= 1 << x; }); return;
      }
      for (let d = 0; d <= k; d++) if (ms[pos] & (1 << d)) rec(pos + 1, [...v, d]);
    };
    rec(0, []);
    const got = G.analizaLinea(ctx, ms, a, b);
    t(alguno ? igual(got, res) : got === null, `línea n=${n} k=${k} a=${a} b=${b}`);
  }
}

console.log('== 6. Generador y reto del día');
{
  const a = G.genera('medio', 1234), b = G.genera('medio', 1234);
  t(igual(a.pistas, b.pistas) && igual(a.sol, b.sol), 'misma semilla, mismo puzle');
  t(G.esUnico(a), 'el generado tiene solución única');
  const c = G.genera('facil', 99);
  t(c.n === 5 && c.k === 3 && G.esUnico(c), 'fácil generado: 5×5, 1-3, único');
  const d1 = G.retoDelDia('2026-12-07'), d2 = G.retoDelDia('2026-12-07'), d3 = G.retoDelDia('2026-12-08');
  t(d1.nivel === 'facil', 'lunes 7-12-2026: nivel fácil (' + d1.nivel + ')');
  t(G.retoDelDia('2026-12-06').nivel === 'maestro', 'domingo: maestro');
  t(G.retoDelDia('2026-12-12').nivel === 'maestro', 'sábado: maestro');
  t(d1.semilla === d2.semilla && d1.semilla !== d3.semilla, 'la semilla depende solo de la fecha');
  const hoy = G.retoDelDia('2026-12-09');
  const pz = G.genera(hoy.nivel, hoy.semilla);
  t(pz && G.esUnico(pz), 'el reto del miércoles se genera y es único');
}

console.log(`\n${ok} bien, ${ko} mal`);
process.exit(ko ? 1 : 0);
