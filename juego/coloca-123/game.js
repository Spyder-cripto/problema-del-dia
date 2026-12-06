// coloca-123/game.js — «Coloca 1, 2 y 3» (tipo «Easy as ABC»). Lógica pura, SIN DOM (probada en test.mjs).
//
// Tablero n×n. Hay que colocar los números 1..k de modo que cada fila y cada columna tenga cada número
// exactamente una vez; las n−k casillas restantes de cada línea quedan vacías. Las pistas del borde dicen
// el primer número que se ve desde ese lado (las casillas vacías no tapan nada).
//
// Representación:
//   - Solución / tablero completo: array de n*n con 0 (vacía) o 1..k.
//   - Tablero del jugador: array de n*n con null (sin tocar), 0 (marcada vacía, ✕) o 1..k.
//   - Pistas: { arriba:[n], abajo:[n], izq:[n], der:[n] } con 0 = sin pista.
//   - Máscara de candidatos de una casilla: bit 0 = vacía, bit d = número d.

export const NIVELES = [
  { id: 'facil',   nombre: 'Fácil',   n: 5, k: 3, puntos: 1, color: '#22b35e' },
  { id: 'medio',   nombre: 'Medio',   n: 6, k: 4, puntos: 2, color: '#2f6df0' },
  { id: 'dificil', nombre: 'Difícil', n: 7, k: 5, puntos: 3, color: '#ff8a3d' },
  { id: 'maestro', nombre: 'Maestro', n: 8, k: 4, puntos: 4, color: '#e63946' },
];
export const nivelDe = id => NIVELES.find(l => l.id === id) || NIVELES[0];

// ---------- azar con semilla (mulberry32) ----------
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hashTexto(s) {           // semilla a partir de un texto (p. ej. la fecha)
  let h = 2166136261 >>> 0;
  for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}
const barajar = (arr, r) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };

// ---------- líneas ----------
// Cada línea: { tipo:'fila'|'col', idx, celdas:[...] en orden de izquierda a derecha / de arriba abajo,
//               ini: pista al principio (izq / arriba), fin: pista al final (der / abajo) }
export function lineas(n, pistas) {
  const L = [];
  for (let r = 0; r < n; r++) L.push({ tipo: 'fila', idx: r, celdas: [...Array(n)].map((_, c) => r * n + c), ini: pistas ? pistas.izq[r] : 0, fin: pistas ? pistas.der[r] : 0, ladoIni: 'izq', ladoFin: 'der' });
  for (let c = 0; c < n; c++) L.push({ tipo: 'col', idx: c, celdas: [...Array(n)].map((_, r) => r * n + c), ini: pistas ? pistas.arriba[c] : 0, fin: pistas ? pistas.abajo[c] : 0, ladoIni: 'arriba', ladoFin: 'abajo' });
  return L;
}
// Para cada casilla, las dos líneas que la cruzan.
const lineasDeCasilla = (n, L) => { const m = [...Array(n * n)].map(() => []); L.forEach((l, li) => l.celdas.forEach(i => m[i].push(li))); return m; };

export const primeroVisible = vals => { for (const v of vals) if (v) return v; return 0; };

// Pistas completas de una solución.
export function pistasDe(sol, n) {
  const p = { arriba: [], abajo: [], izq: [], der: [] };
  for (let i = 0; i < n; i++) {
    const fila = sol.slice(i * n, i * n + n), col = [...Array(n)].map((_, r) => sol[r * n + i]);
    p.izq.push(primeroVisible(fila)); p.der.push(primeroVisible([...fila].reverse()));
    p.arriba.push(primeroVisible(col)); p.abajo.push(primeroVisible([...col].reverse()));
  }
  return p;
}
export const cuentaPistas = p => ['arriba', 'abajo', 'izq', 'der'].reduce((s, k) => s + p[k].filter(Boolean).length, 0);

// ---------- propagación de restricciones ----------
const bits = m => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
const unico = m => m && !(m & (m - 1));
const valorDe = m => 31 - Math.clz32(m);          // índice del bit (si es único)

// Contexto compartido por el solucionador, la pista y el calificador.
export function contexto(puz) {
  const { n, k, pistas } = puz;
  const L = lineas(n, pistas);
  return { n, k, L, porCasilla: lineasDeCasilla(n, L), todo: (1 << (k + 1)) - 1, vacias: n - k };
}

// Aplica las reglas hasta que no cambia nada. Modifica `m` (array de máscaras).
// Devuelve false si hay contradicción. Si se pasa `log`, apunta cada casilla que queda decidida y por qué.
export function propagar(ctx, m, log) {
  const { k, L, vacias } = ctx;
  let cambio = true;
  const fija = (i, nueva, razon) => {
    if (nueva === m[i]) return true;
    m[i] = nueva; cambio = true;
    if (!nueva) return false;
    if (log && unico(nueva)) log.push({ i, v: valorDe(nueva), razon });
    return true;
  };
  while (cambio) {
    cambio = false;
    for (let li = 0; li < L.length; li++) {
      const l = L[li], cs = l.celdas;
      // 1) un número ya colocado no puede repetirse en la línea
      for (const i of cs) {
        if (unico(m[i]) && m[i] !== 1) {
          for (const j of cs) if (j !== i && (m[j] & m[i])) {
            const antes = m[j];
            if (!fija(j, m[j] & ~m[i], { tipo: 'solo', li })) return false;
            if (antes === m[j]) continue;
          }
        }
      }
      // 2) cada número tiene que estar en la línea; si solo cabe en un sitio, va ahí
      for (let d = 1; d <= k; d++) {
        const b = 1 << d; let pos = -1, cnt = 0;
        for (const i of cs) if (m[i] & b) { cnt++; pos = i; }
        if (cnt === 0) return false;
        if (cnt === 1 && m[pos] !== b) if (!fija(pos, b, { tipo: 'unicoSitio', li, d })) return false;
      }
      // 3) exactamente n−k vacías por línea
      let puedeVacia = 0, esVacia = 0, esNumero = 0;
      for (const i of cs) { if (m[i] & 1) puedeVacia++; if (m[i] === 1) esVacia++; if (!(m[i] & 1)) esNumero++; }
      if (puedeVacia < vacias || esVacia > vacias || esNumero > k) return false;
      if (puedeVacia === vacias) { for (const i of cs) if ((m[i] & 1) && m[i] !== 1) if (!fija(i, 1, { tipo: 'vaciasJustas', li })) return false; }
      else if (esVacia === vacias) { for (const i of cs) if ((m[i] & 1) && m[i] !== 1) if (!fija(i, m[i] & ~1, { tipo: 'yaVacias', li })) return false; }
      // 4) pistas del borde: la primera casilla con número, vista desde ese lado, tiene la pista
      for (const [c, orden, lado] of [[l.ini, cs, l.ladoIni], [l.fin, [...cs].reverse(), l.ladoFin]]) {
        if (!c) continue;
        const bc = 1 << c;
        let cAntes = false, vaciasAntes = true;
        for (const i of orden) {
          let nueva = m[i];
          if (!cAntes) nueva &= (1 | bc);        // antes de la pista solo puede haber vacías
          if (!vaciasAntes) nueva &= ~bc;        // tras una casilla con número ya no puede ir la pista
          if (nueva !== m[i] && !fija(i, nueva, { tipo: 'pista', li, lado, c })) return false;
          if (m[i] & bc) cAntes = true;
          if (!(m[i] & 1)) vaciasAntes = false;
        }
      }
    }
    if (cambio || ctx.soloBasico) continue;
    // 5) análisis completo de cada línea: se prueban todas las formas de rellenarla que encajan con sus
    //    pistas y con lo ya decidido; lo que no sale en ninguna se descarta.
    for (let li = 0; li < L.length; li++) {
      const l = L[li], cs = l.celdas;
      const res = analizaLinea(ctx, cs.map(i => m[i]), l.ini, l.fin);
      if (!res) return false;
      for (let p = 0; p < cs.length; p++) {
        const i = cs[p];
        if (res[p] !== m[i] && !fija(i, res[p], { tipo: 'linea', li })) return false;
      }
    }
  }
  return true;
}

// Unión de los valores posibles de cada casilla de una línea, sobre todos sus rellenos válidos.
// ms: máscaras de la línea en orden; a: pista al principio; b: pista al final (0 = ninguna).
// Devuelve null si la línea no tiene ningún relleno válido.
export function analizaLinea(ctx, ms, a, b) {
  const { k, vacias } = ctx, n = ms.length;
  const lleno = (1 << k) - 1;
  const res = Array(n).fill(0);
  const memo = new Map();
  // estado: usados (bits de 1..k), vacías puestas, ya hubo número, ya salió la pista b (detrás solo vacías)
  const rec = (pos, usados, nv, visto, bHecho) => {
    if (pos === n) return usados === lleno && nv === vacias && (!b || bHecho);
    const key = ((((pos * (1 << k) + usados) * (vacias + 1) + nv) * 2 + visto) * 2 + bHecho);
    const g = memo.get(key);
    if (g !== undefined) return g;
    let ok = false;
    const m = ms[pos];
    // vacía
    if ((m & 1) && nv < vacias) {
      if (rec(pos + 1, usados, nv + 1, visto, bHecho)) { res[pos] |= 1; ok = true; }
    }
    if (!bHecho) {
      for (let d = 1; d <= k; d++) {
        const bit = 1 << (d - 1);
        if (!(m & (1 << d)) || (usados & bit)) continue;
        if (a && !visto && d !== a) continue;         // el primer número tiene que ser la pista a
        const nu = usados | bit;
        // la pista b es el último número: tras ella, solo vacías (y ya deben estar todos los demás)
        if (b && d === b && nu !== lleno) continue;
        if (b && nu === lleno && d !== b) continue;
        if (rec(pos + 1, nu, nv, 1, b && d === b ? 1 : 0)) { res[pos] |= 1 << d; ok = true; }
      }
    }
    memo.set(key, ok);
    return ok;
  };
  return rec(0, 0, 0, 0, 0) ? res : null;
}

// Máscaras iniciales a partir de un tablero del jugador (null = libre).
export function mascaras(ctx, tablero) {
  return [...Array(ctx.n * ctx.n)].map((_, i) => {
    const v = tablero ? tablero[i] : null;
    return v == null ? ctx.todo : (1 << v);
  });
}

// Busca soluciones (hasta `limite`). `azar`: función rng para generar tableros al azar.
export function resolver(puz, { limite = 2, tablero = null, azar = null, nodosMax = Infinity } = {}) {
  const ctx = contexto(puz);
  const sols = []; let nodos = 0, cortado = false;
  const rec = m => {
    if (sols.length >= limite || cortado) return;
    if (++nodos > nodosMax) { cortado = true; return; }
    if (!propagar(ctx, m)) return;
    let mejor = -1, mb = 99;
    for (let i = 0; i < m.length; i++) { const b = bits(m[i]); if (b > 1 && b < mb) { mb = b; mejor = i; if (b === 2) break; } }
    if (mejor < 0) { sols.push(m.map(valorDe)); return; }
    const vals = []; for (let d = 0; d <= ctx.k; d++) if (m[mejor] & (1 << d)) vals.push(d);
    if (azar) barajar(vals, azar);
    for (const d of vals) { const c = m.slice(); c[mejor] = 1 << d; rec(c); if (sols.length >= limite || cortado) return; }
  };
  rec(mascaras(ctx, tablero));
  return { sols, nodos, cortado };
}
export const esUnico = puz => { const r = resolver(puz, { limite: 2 }); return r.sols.length === 1; };

// ---------- calificación ----------
// Nivel lógico necesario: 1 = basta con las reglas directas; 2 = hace falta suponer
// («si aquí fuera X, se llega a una contradicción»); 3 = ni así (hace falta tantear a ciegas).
export function califica(puz) {
  const ctx = contexto(puz);
  const m = mascaras(ctx, null);
  let suposiciones = 0;
  if (!propagar(ctx, m)) return { nivel: 0, suposiciones };
  let nivel = 1;
  for (;;) {
    if (m.every(unico)) return { nivel, suposiciones };
    // sondeo: probar cada candidato de cada casilla abierta; los que llevan a contradicción se eliminan
    let avance = false;
    for (let i = 0; i < m.length && !avance; i++) {
      if (unico(m[i])) continue;
      for (let d = 0; d <= ctx.k; d++) {
        if (!(m[i] & (1 << d))) continue;
        const c = m.slice(); c[i] = 1 << d;
        if (!propagar(ctx, c)) { m[i] &= ~(1 << d); avance = true; suposiciones++; break; }
      }
    }
    if (!avance) return { nivel: 3, suposiciones };
    nivel = 2;
    if (!propagar(ctx, m)) return { nivel: 0, suposiciones };
  }
}

// ---------- generador ----------
export function solucionAlAzar(n, k, r) {
  const vacio = { arriba: Array(n).fill(0), abajo: Array(n).fill(0), izq: Array(n).fill(0), der: Array(n).fill(0) };
  for (;;) {
    const res = resolver({ n, k, pistas: vacio }, { limite: 1, azar: r, nodosMax: 5000 });
    if (res.sols.length) return res.sols[0];
  }
}

// Criterios de cada nivel (c = { nivel, sup, pistas } del puzle ya reducido):
//   nivel 1 = sale solo con las reglas directas y el análisis de cada línea; 2 = hace falta suponer.
//   sup = cuántas veces hay que suponer. extra = pistas que se devuelven tras dejarlo en el mínimo.
export const CRITERIOS = {
  facil:   { extra: 3, elige: 1, ok: c => c.nivel === 1, puntua: c => c.pistas },
  medio:   { extra: 0, elige: 2, ok: c => c.nivel === 1 || (c.nivel === 2 && c.sup <= 2), puntua: c => c.sup * 10 - c.pistas },
  dificil: { extra: 0, elige: 2, ok: c => c.nivel === 2 && c.sup >= 2 && c.sup <= 14, puntua: c => c.sup },
  maestro: { extra: 0, elige: 3, ok: c => c.nivel === 2 && c.sup >= 8, puntua: c => c.sup },
};

// Genera un puzle de solución única, siempre el mismo para la misma semilla.
// Devuelve { n, k, pistas, sol, nivelLogico, suposiciones }.
export function genera(nivel, semilla, { tiradas = 4000 } = {}) {
  const L = typeof nivel === 'string' ? nivelDe(nivel) : nivel;
  const C = CRITERIOS[L.id];
  const r = rng(semilla);
  const buenos = []; let mejorMalo = null;
  for (let t = 0; t < tiradas && buenos.length < C.elige; t++) {
    const sol = solucionAlAzar(L.n, L.k, r);
    const p = pistasDe(sol, L.n);
    if (!esUnico({ n: L.n, k: L.k, pistas: p })) continue;      // con todas las pistas aún hay varias soluciones
    const sitios = [];
    for (const lado of ['arriba', 'abajo', 'izq', 'der']) for (let i = 0; i < L.n; i++) sitios.push([lado, i]);
    barajar(sitios, r);
    const quitadas = [];
    for (const [lado, i] of sitios) {
      const v = p[lado][i]; p[lado][i] = 0;
      if (!esUnico({ n: L.n, k: L.k, pistas: p })) p[lado][i] = v; else quitadas.push([lado, i, v]);
    }
    for (let e = 0; e < C.extra && quitadas.length; e++) { const [lado, i, v] = quitadas.pop(); p[lado][i] = v; }
    const puz = { n: L.n, k: L.k, pistas: p, sol };
    const cal = califica(puz);
    puz.nivelLogico = cal.nivel; puz.suposiciones = cal.suposiciones;
    const c = { nivel: cal.nivel, sup: cal.suposiciones, pistas: cuentaPistas(p) };
    puz.puntos = C.puntua(c);
    if (C.ok(c)) buenos.push(puz);
    else if (cal.nivel && cal.nivel < 3 && (!mejorMalo || C.puntua(c) > mejorMalo.puntos)) mejorMalo = puz;
  }
  if (!buenos.length) return mejorMalo;
  return buenos.reduce((a, b) => (b.puntos > a.puntos ? b : a));
}

// ---------- reto del día ----------
// Lunes fácil … domingo maestro. La fecha va en hora local del visitante: 'YYYY-MM-DD'.
export const NIVEL_DEL_DIA = ['maestro', 'facil', 'medio', 'medio', 'dificil', 'dificil', 'maestro']; // índice = getDay()
export function retoDelDia(fechaISO) {
  const [y, mo, d] = fechaISO.split('-').map(Number);
  const dia = new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
  const id = NIVEL_DEL_DIA[dia];
  return { nivel: id, semilla: hashTexto('coloca-123:' + fechaISO) };
}

// ---------- comprobar el tablero del jugador ----------
// Las casillas sin tocar (null) cuentan como vacías cuando la línea ya tiene todos sus números.
// Devuelve { malas:Set(casillas), pistas:{ 'izq3': 'ok'|'mal'|'?' }, lineasMal:Set(li), completo, resuelto }.
export function revisa(puz, tablero) {
  const { n, k } = puz;
  const L = lineas(n, puz.pistas);
  const malas = new Set(), lineasMal = new Set(), estadoPistas = {};
  let completas = 0;
  L.forEach((l, li) => {
    const vals = l.celdas.map(i => tablero[i]);
    // repetidos
    for (let d = 1; d <= k; d++) {
      const pos = l.celdas.filter(i => tablero[i] === d);
      if (pos.length > 1) { pos.forEach(i => malas.add(i)); lineasMal.add(li); }
    }
    // demasiadas vacías marcadas
    const marcadas = l.celdas.filter(i => tablero[i] === 0);
    if (marcadas.length > n - k) { marcadas.forEach(i => malas.add(i)); lineasMal.add(li); }
    const nums = new Set(vals.filter(v => v));
    const llena = nums.size === k;
    if (llena && !lineasMal.has(li)) completas++;
    for (const [c, orden, lado] of [[l.ini, l.celdas, l.ladoIni], [l.fin, [...l.celdas].reverse(), l.ladoFin]]) {
      if (!c) continue;
      let est = '?';
      for (const i of orden) {
        const v = tablero[i];
        if (v === 0 || (v == null && llena)) continue;
        if (v == null) break;
        est = v === c ? 'ok' : 'mal';
        break;
      }
      if (est === '?' && llena) est = 'mal';
      estadoPistas[lado + l.idx] = est;
      if (est === 'mal') lineasMal.add(li);
    }
  });
  const resuelto = completas === L.length && lineasMal.size === 0 && Object.values(estadoPistas).every(e => e === 'ok');
  return { malas, pistas: estadoPistas, lineasMal, resuelto, completas, total: L.length };
}

// Recuento de cada número en el tablero.
export function recuento(puz, tablero) {
  const c = Array(puz.k + 1).fill(0);
  for (const v of tablero) if (v) c[v]++;
  return c;
}

// ---------- pista razonada ----------
const nombreLinea = l => (l.tipo === 'fila' ? 'la fila ' : 'la columna ') + (l.idx + 1);
const LADO = { izq: 'de la izquierda', der: 'de la derecha', arriba: 'de arriba', abajo: 'de abajo' };
const vNombre = v => v ? 'el ' + v : 'vacía (✕)';

// Siguiente paso lógico a partir del tablero del jugador.
// Devuelve { tipo:'error', i } si hay una casilla que no coincide con la solución,
//          { tipo:'paso', i, v, texto, linea, lado } con la siguiente deducción, o { tipo:'nada' }.
export function pista(puz, tablero) {
  const sol = puz.sol;
  for (let i = 0; i < tablero.length; i++) {
    const v = tablero[i];
    if (v != null && v !== sol[i]) return { tipo: 'error', i, texto: 'Esta casilla no está bien: ' + (v ? 'aquí no va el ' + v : 'esta casilla no está vacía') + '.' };
  }
  const ctx = contexto(puz);
  const m = mascaras(ctx, tablero);
  const pendiente = i => tablero[i] == null;
  // nivel 1: reglas directas
  const log = [];
  propagar(ctx, m, log);
  // preferir un número antes que una vacía (es más útil) y, a igualdad, la primera deducción
  const utiles = log.filter(e => pendiente(e.i));
  const elegido = utiles.find(e => e.v) || utiles[0];
  if (elegido) return { tipo: 'paso', i: elegido.i, v: elegido.v, ...explica(ctx, elegido) };
  // nivel 2: suposiciones. Se prueba un valor equivocado en una casilla, se ve que lleva a una
  // contradicción, se descarta y se sigue razonando hasta que alguna casilla queda decidida.
  const dondeCasilla = i => 'la fila ' + (Math.floor(i / ctx.n) + 1) + ', columna ' + (i % ctx.n + 1);
  for (let vuelta = 0; vuelta < 400; vuelta++) {
    let elim = null;
    for (let i = 0; i < m.length && !elim; i++) {
      if (unico(m[i])) continue;
      for (let d = 0; d <= ctx.k; d++) {
        if (!(m[i] & (1 << d)) || d === sol[i]) continue;
        const c = m.slice(); c[i] = 1 << d;
        if (!propagar(ctx, c)) { elim = { i, d }; break; }
      }
    }
    if (!elim) break;
    m[elim.i] &= ~(1 << elim.d);
    const sup = 'Paso de suposición: si en ' + dondeCasilla(elim.i) + ' pusieras ' + (elim.d ? 'el ' + elim.d : 'una vacía (✕)') +
      ', siguiendo las reglas alguna fila o columna se quedaría sin sitio para un número. Así que ahí no va ' + (elim.d ? 'el ' + elim.d : 'una vacía') + '. ';
    if (unico(m[elim.i]) && pendiente(elim.i)) {
      return { tipo: 'paso', i: elim.i, v: valorDe(m[elim.i]), supuesta: elim.i, texto: sup + 'Y entonces solo queda ' + vNombre(valorDe(m[elim.i])) + '.' };
    }
    const log2 = [];
    propagar(ctx, m, log2);
    const u = log2.filter(e => pendiente(e.i));
    const el = u.find(e => e.v) || u[0];
    if (el) {
      const ex = explica(ctx, el);
      return { tipo: 'paso', i: el.i, v: el.v, supuesta: elim.i, ...ex, texto: sup + 'Con eso: ' + ex.texto[0].toLowerCase() + ex.texto.slice(1) };
    }
  }
  // último recurso: decir el valor
  for (let i = 0; i < tablero.length; i++) if (pendiente(i)) return { tipo: 'paso', i, v: sol[i], revelada: true, texto: 'Aquí va ' + vNombre(sol[i]) + '.' };
  return { tipo: 'nada', texto: '¡Ya está todo colocado!' };
}

function explica(ctx, e) {
  const l = ctx.L[e.razon.li];
  const r = e.razon;
  let texto;
  switch (r.tipo) {
    case 'unicoSitio': texto = 'En ' + nombreLinea(l) + ' el ' + r.d + ' ya solo puede ir en esta casilla.'; break;
    case 'vaciasJustas': texto = nombreLinea(l)[0].toUpperCase() + nombreLinea(l).slice(1) + ' necesita ' + ctx.vacias + ' casillas vacías y solo quedan ' + ctx.vacias + ' que puedan estarlo: esta es una de ellas.'; break;
    case 'yaVacias': texto = nombreLinea(l)[0].toUpperCase() + nombreLinea(l).slice(1) + ' ya tiene sus ' + ctx.vacias + ' vacías, así que esta casilla lleva número: ' + (e.v ? 'el ' + e.v : '') + '.'; break;
    case 'linea': texto = 'Mira solo ' + nombreLinea(l) + ': con sus pistas y lo que ya está puesto, de todas las maneras de completarla, en esta casilla siempre va ' + vNombre(e.v) + '.'; break;
    case 'pista': texto = e.v
      ? 'La pista ' + r.c + ' ' + LADO[r.lado] + ' de ' + nombreLinea(l) + ', junto con lo que ya está colocado, deja aquí solo ' + vNombre(e.v) + '.'
      : 'Por la pista ' + r.c + ' ' + LADO[r.lado] + ' de ' + nombreLinea(l) + ', esta casilla tiene que quedar vacía.'; break;
    default: texto = 'En ' + nombreLinea(l) + ' ya no cabe aquí otra cosa que ' + vNombre(e.v) + ': los demás valores están en su fila o su columna, o los impiden las pistas.';
  }
  return { texto, linea: e.razon.li, lado: r.lado || null };
}

// ---------- puzles fijos (generados y verificados con genera.mjs; el fácil 1 es el original) ----------
// pistas: cadenas por lado; '.' = sin pista. sol: filas con '.' = vacía.
const P = (n, k, arriba, abajo, izq, der, sol) => {
  const dec = s => [...s].map(ch => ch === '.' ? 0 : +ch);
  return { n, k, pistas: { arriba: dec(arriba), abajo: dec(abajo), izq: dec(izq), der: dec(der) }, sol: dec(sol.replace(/\s|\//g, '')) };
};
export const PUZLES = {
  facil: [
    // Acertijo original («Coloca 1, 2 y 3», Junio Puzzles, 6-12-2026)
    P(5, 3, '3211.', '23..1', '3.31.', '.2131', '321.. .13.2 .321. 1..23 2..31'),
    P(5, 3, '..3.3', '.3..1', '1..21', '32112', '.1.23 ..312 321.. 2..31 132..'), // 12 pistas, 0 suposiciones
    P(5, 3, '3.1.2', '.2213', '1....', '2.32.', '..132 3..21 213.. 132.. .2.13'), // 11 pistas, 0 suposiciones
    P(5, 3, '.3.3.', '22.1.', '3.23.', '2...3', '3.1.2 132.. 21.3. ..321 .2.13'), // 10 pistas, 0 suposiciones
    P(5, 3, '31.31', '.2...', '...23', '2..32', '312.. 2..31 13.2. .21.3 ..312'), // 10 pistas, 0 suposiciones
    P(5, 3, '.32.3', '.2..2', '122..', '2...3', '13.2. ..213 2.3.1 31..2 .213.'), // 10 pistas, 0 suposiciones
  ],
  medio: [
    P(6, 4, '...41.', '...14.', '434..3', '1..12.', '423.1. 31.42. .412.3 2.4.31 1..342 .321.4'), // 11 pistas, 0 suposiciones
    P(6, 4, '.1....', '.2.23.', '.4222.', '.143..', '31.4.2 43..21 ..2314 241..3 .2314. 1.423.'), // 11 pistas, 0 suposiciones
    P(6, 4, '.4.3..', '..141.', '.3....', '424.4.', '1.234. 34.1.2 .13.24 ..4231 2314.. 42..13'), // 10 pistas, 0 suposiciones
    P(6, 4, '..432.', '1.2.3.', '.4.1.3', '..443.', '314.2. 4..312 2.314. 12..34 .412.3 .324.1'), // 12 pistas, 1 suposiciones
    P(6, 4, '..334.', '12....', '.3.1..', '.2.2.1', '213..4 3.1.42 4.231. 1342.. .4.123 .2.431'), // 10 pistas, 1 suposiciones
    P(6, 4, '..1333', '.4.14.', '...3.3', '.134..', '421..3 2.43.1 .1243. .3.214 143.2. 3..142'), // 12 pistas, 2 suposiciones
  ],
  dificil: [
    P(7, 5, '..5.4.2', '2..2.31', '.11..1.', '13.3...', '325.41. 14253.. ..13542 5..4123 43.12.5 .132.54 254..31'), // 13 pistas, 2 suposiciones
    P(7, 5, '2.3..3.', '3.21.2.', '.5.132.', '412..41', '21354.. 52431.. 451..32 1.52.43 .3.4215 ..21354 34..521'), // 16 pistas, 3 suposiciones
    P(7, 5, '.5152..', '33...2.', '.2..31.', '.53344.', '4.15.32 2.43.15 15.42.3 54213.. 32..154 .13254. .35.421'), // 15 pistas, 7 suposiciones
    P(7, 5, '.15..3.', '.334.4.', '..1.355', '1332...', '2.534.1 4.2153. .142.53 14.532. 3214..5 .53.214 53..142'), // 15 pistas, 9 suposiciones
    P(7, 5, '.4.1...', '.515.5.', '2.22...', '.24131.', '..21345 54.312. 215..34 .23451. 1.42.53 43.52.1 351.4.2'), // 14 pistas, 11 suposiciones
    P(7, 5, '..5441.', '35...5.', '....32.', '.43.23.', '23.4.15 12534.. 41.523. 543..21 354.1.2 ..21543 ..12354'), // 13 pistas, 13 suposiciones
  ],
  maestro: [
    P(8, 4, '2.331.24', '.32..24.', '.13..434', '42244.23', '2.3.14.. .143..2. 3412.... .2...314 132.4... ...42.31 ....3142 4..1.2.3'), // 22 pistas, 17 suposiciones
    P(8, 4, '.3131..4', '.144..2.', '..11.214', '.143134.', '.3..124. 42.3..1. ..12..34 ...14.23 342....1 21.4.3.. 1.3.24.. ..4.31.2'), // 20 pistas, 24 suposiciones
    P(8, 4, '23.1..31', '.2122...', '.2.233.2', '.344.42.', '.341.2.. 2..41.3. 1.234... ...2314. 34....21 ..3.2.14 41...3.2 .21..4.3'), // 19 pistas, 28 suposiciones
    P(8, 4, '.434.13.', '2...342.', '....1413', '.2.333.4', '34..21.. 1.3.42.. 42...3.1 2...143. .1243... ..42..13 ..13..42 .3.1..24'), // 18 pistas, 31 suposiciones
    P(8, 4, '13.143.1', '..14144.', '.3.3341.', '..121...', '1.2.43.. .341.2.. 423..1.. 3412.... ...3.421 ...43.12 .1..2.34 2...1.43'), // 19 pistas, 34 suposiciones
    P(8, 4, '..11.21.', '32424.2.', '.4.3312.', '.122234.', '241.3... 4321.... 1.342... 3.4.12.. ...3.412 .1.2..43 .2...134 ....4321'), // 21 pistas, 42 suposiciones
  ],
};

export function puzle(nivelId, num) {
  const lista = PUZLES[nivelId] || [];
  return lista[num] || null;
}
