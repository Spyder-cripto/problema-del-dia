// dots-and-boxes/cerebro.js — análisis exacto y máquina de Puntos y Cajas. SIN DOM.
//
// Tablero de R×C cajas; líneas numeradas como en geom() de game.js y en db.c.
// «Grado» de una caja = líneas suyas sin trazar. Posición TRANQUILA = ninguna caja con grado 1.
//
// Tres ideas (todas contrastadas con db.c y cs.c en verificacion/fase2.mjs):
//  1. Con cajas regaladas solo hay dos planes que comparar: comérselo todo (T cajas) y
//     seguir moviendo en la posición tranquila P que queda, o dejar 2 (cadena) o 4 (bucle)
//     para que sea el rival quien mueva en P:   max(T + v, T − K − v),  K = 4 u 8.
//  2. En una posición tranquila se juega seguro o se abre una cadena. De cada cadena basta
//     una línea (la del centro si mide 2: «entrega dura»).
//  3. Si solo quedan cadenas y bucles, el valor depende únicamente de sus longitudes.

const TT_BITS = 20, TT = 1 << TT_BITS, TTM = TT - 1;
const ahora = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
class Tiempo extends Error {}

// ── 3. Finales de cadenas y bucles: valor para quien mueve ──
const memoFin = new Map();
export function valorFinal(cad, buc){            // cad, buc: longitudes ordenadas
  if (!cad.length && !buc.length) return 0;
  const k = cad.join() + '|' + buc.join();
  let best = memoFin.get(k);
  if (best !== undefined) return best;
  best = -99;
  for (let i = 0; i < cad.length; i++){
    if (i && cad[i] === cad[i - 1]) continue;
    const n = cad[i], v = valorFinal(cad.filter((_, j) => j !== i), buc);
    best = Math.max(best, -(n >= 3 ? Math.max(n + v, n - 4 - v) : n + v));
  }
  for (let i = 0; i < buc.length; i++){
    if (i && buc[i] === buc[i - 1]) continue;
    const n = buc[i], v = valorFinal(cad, buc.filter((_, j) => j !== i));
    best = Math.max(best, -Math.max(n + v, n - 8 - v));
  }
  memoFin.set(k, best);
  return best;
}

export class Cerebro {
  constructor(R, C){
    const H = (R + 1) * C, N = H + R * (C + 1), B = R * C;
    Object.assign(this, { R, C, N, B });
    this.bl = []; this.la = new Int16Array(N).fill(-1); this.lb = new Int16Array(N).fill(-1);
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++){
      const b = r * C + c, ls = [r * C + c, (r + 1) * C + c, H + r * (C + 1) + c, H + r * (C + 1) + c + 1];
      this.bl.push(ls);
      for (const L of ls) if (this.la[L] < 0) this.la[L] = b; else this.lb[L] = b;
    }
    let x = 2463534242; const rnd = () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return x | 0; };
    this.z1 = Int32Array.from({ length: N }, rnd); this.z2 = Int32Array.from({ length: N }, rnd);
    this.ln = new Uint8Array(N); this.g = new Uint8Array(B);
    // Las dos líneas de borde de una esquina son intercambiables: solo cuenta cuántas hay trazadas.
    this.esq = new Int16Array(N).fill(-1); this.par = new Int16Array(N).fill(-1); this.cu = new Uint8Array(B);
    if (R > 1 && C > 1) for (const b of [0, C - 1, B - C, B - 1]){
      const [x1, x2] = this.bl[b].filter(L => this.lb[L] < 0);
      this.esq[x1] = this.esq[x2] = b; this.par[x1] = x2; this.par[x2] = x1;
    }
    this.sim = this.simetrias();
    this.k1 = new Int32Array(TT); this.k2 = new Int32Array(TT);
    this.lo = new Int8Array(TT); this.hi = new Int8Array(TT); this.mj = new Int8Array(TT); this.hay = new Uint8Array(TT);
    this.limite = Infinity; this.nodos = 0;
    this.pon([]);
  }

  pon(lines){
    this.ln.fill(0); this.g.fill(4); this.h1 = 0; this.h2 = 0; this.quedan = this.B; this.pila = []; this.cu.fill(0); this.puestas = 0;
    for (let L = 0; L < this.N; L++) if (lines[L]) this.traza(L);
    this.pila.length = 0;
  }
  traza(L){                                        // devuelve cuántas cajas cierra
    this.ln[L] = 1; this.puestas++; this.pila.push(L);
    let z = L; const e = this.esq[L];
    if (e >= 0) z = this.cu[e]++ ? Math.max(L, this.par[L]) : Math.min(L, this.par[L]);
    this.h1 ^= this.z1[z]; this.h2 ^= this.z2[z];
    let k = 0; const a = this.la[L], b = this.lb[L];
    if (--this.g[a] === 0) k++;
    if (b >= 0 && --this.g[b] === 0) k++;
    this.quedan -= k;
    return k;
  }
  hasta(n){                                        // deshace hasta dejar n líneas en la pila
    while (this.pila.length > n){
      const L = this.pila.pop(), a = this.la[L], b = this.lb[L];
      this.ln[L] = 0; this.puestas--;
      let z = L; const e = this.esq[L];
      if (e >= 0) z = --this.cu[e] ? Math.max(L, this.par[L]) : Math.min(L, this.par[L]);
      this.h1 ^= this.z1[z]; this.h2 ^= this.z2[z];
      if (this.g[a]++ === 0) this.quedan++;
      if (b >= 0 && this.g[b]++ === 0) this.quedan++;
    }
  }
  // Giros y reflejos del tablero, como permutaciones de líneas (con las esquinas normalizadas).
  simetrias(){
    const { R, C } = this, out = [], idx = new Map();
    const clave = (y1, x1, y2, x2) => (y1 < y2 || (y1 === y2 && x1 < x2)) ? [y1, x1, y2, x2].join() : [y2, x2, y1, x1].join();
    const pts = [];
    for (let r = 0; r <= R; r++) for (let c = 0; c < C; c++) pts.push([r, c, r, c + 1]);
    for (let r = 0; r < R; r++) for (let c = 0; c <= C; c++) pts.push([r, c, r + 1, c]);
    pts.forEach((p, i) => idx.set(clave(...p), i));
    for (let t = 1; t < (R === C ? 8 : 4); t++){
      const f = (y, x) => { if (t & 1) y = R - y; if (t & 2) x = C - x; return t & 4 ? [x, y] : [y, x]; };
      const perm = pts.map(([a, b, c, d]) => idx.get(clave(...f(a, b), ...f(c, d))));
      out.push(perm.map((L, i) => this.esq[i] < 0 ? L : (i < this.par[i] ? Math.min(L, this.par[L]) : Math.max(L, this.par[L]))));
    }
    return out;
  }
  clave(){                                         // con pocas líneas, la menor de las simétricas
    let h1 = this.h1, h2 = this.h2;
    if (this.puestas * 5 > this.N * 2) return [h1, h2];
    const p = [], vista = {};
    for (let L = 0; L < this.N; L++) if (this.ln[L]){
      const e = this.esq[L];
      if (e < 0) p.push(L); else { p.push(vista[e] ? Math.max(L, this.par[L]) : Math.min(L, this.par[L])); vista[e] = 1; }
    }
    for (const m of this.sim){
      let a = 0, b = 0; for (const L of p){ a ^= this.z1[m[L]]; b ^= this.z2[m[L]]; }
      if (a < h1 || (a === h1 && b < h2)){ h1 = a; h2 = b; }
    }
    return [h1, h2];
  }
  otra(L, b){ return this.la[L] === b ? this.lb[L] : this.la[L]; }
  segura(L){ const b = this.lb[L]; return !this.ln[L] && this.g[this.la[L]] > 2 && (b < 0 || this.g[b] > 2); }
  regalos(){ for (let b = 0; b < this.B; b++) if (this.g[b] === 1) return true; return false; }

  // ── 1. Come todo lo regalado. Devuelve { T, K } (K = 0 si no se puede dejar nada) ──
  come(){
    const cola = [], com = [], ini = this.pila.length;
    for (let b = 0; b < this.B; b++) if (this.g[b] === 1) cola.push(b);
    if (!cola.length) return { T: 0, K: 0 };
    while (cola.length){
      const b = cola.pop();
      if (this.g[b] !== 1) continue;
      let L = -1; for (const l of this.bl[b]) if (!this.ln[l]) L = l;
      const o = this.otra(L, b);
      this.traza(L); com.push(b);
      if (o >= 0){ if (this.g[o] === 0) com.push(o); else if (this.g[o] === 1) cola.push(o); }
    }
    // Grupos comidos: con salida y ≥2 cajas se pueden dejar 2; sin salida, 4 si hay cuatro en fila.
    const padre = {}, dentro = new Set(com);
    for (const b of com) padre[b] = b;
    const raiz = (b) => { while (padre[b] !== b) b = padre[b]; return b; };
    const sale = [], vec = {}, internas = [];
    for (const b of com) vec[b] = 0;
    for (let i = ini; i < this.pila.length; i++){
      const L = this.pila[i], a = this.la[L], b = this.lb[L];
      if (dentro.has(a) && dentro.has(b)){ padre[raiz(a)] = raiz(b); vec[a]++; vec[b]++; internas.push(L); }
      else sale.push(dentro.has(a) ? a : b);
    }
    const tam = {}; for (const b of com) tam[raiz(b)] = (tam[raiz(b)] || 0) + 1;
    const conSalida = new Set(sale.map(raiz));
    let K = 0;
    for (const r of conSalida) if (tam[r] >= 2) K = 4;
    if (!K) for (const L of internas) if (!conSalida.has(raiz(this.la[L])) && vec[this.la[L]] > 1 && vec[this.lb[L]] > 1) K = 8;
    return { T: com.length, K };
  }

  // Cadenas y bucles de la posición: { cajas, bucle, linea } (linea = por dónde abrirla mejor).
  cadenas(){
    const visto = new Uint8Array(this.B), out = [];
    for (let s = 0; s < this.B; s++){
      if (visto[s] || this.g[s] === 0 || this.g[s] > 2) continue;
      const cajas = [s]; visto[s] = 1; let bucle = false, linea = -1;
      const libres = this.bl[s].filter(l => !this.ln[l]);
      for (let d = 0; d < libres.length; d++){
        let L = libres[d], b = s;
        if (d === 1 && bucle) break;
        for (;;){
          const o = this.otra(L, b);
          if (o < 0 || this.g[o] > 2) break;
          if (visto[o]){ bucle = o === s && cajas.length > 2; break; }
          visto[o] = 1; if (d) cajas.unshift(o); else cajas.push(o);
          linea = L; b = o;
          let sig = -1; for (const l of this.bl[o]) if (!this.ln[l] && l !== L) sig = l;
          if (sig < 0) break;
          L = sig;
        }
      }
      out.push({ cajas, bucle, linea: cajas.length === 2 ? linea : libres[0] });
    }
    return out;
  }

  // ── 2. Valor exacto de una posición TRANQUILA para quien mueve (alfa-beta con cotas) ──
  valor(alfa, beta){
    const q = this.quedan;
    if (!q) return 0;
    if (alfa >= q) return q;
    if (beta <= -q) return -q;
    if ((++this.nodos & 63) === 0 && ahora() > this.limite) throw new Tiempo();
    let simple = true;
    for (let b = 0; b < this.B; b++) if (this.g[b] > 2){ simple = false; break; }
    if (simple){
      const c = [], u = [];
      for (const x of this.cadenas()) (x.bucle ? u : c).push(x.cajas.length);
      return valorFinal(c.sort((a, b) => a - b), u.sort((a, b) => a - b));
    }
    const [h1, h2] = this.clave(), i = h1 & TTM;
    let lo = -q, hi = q, prim = -1;
    if (this.hay[i] && this.k1[i] === h1 && this.k2[i] === h2){ lo = this.lo[i]; hi = this.hi[i]; prim = this.mj[i]; }
    if (lo === hi || lo >= beta) return lo;
    if (hi <= alfa) return hi;
    const a0 = alfa; let best = -99, mejor = -1;
    for (const L of this.candidatas(prim)){
      const v = this.trasLinea(L, Math.max(alfa, best), beta);
      if (v > best){ best = v; mejor = L; if (best >= beta) break; }
    }
    if (best <= a0) hi = Math.min(hi, best); else if (best >= beta) lo = Math.max(lo, best); else lo = hi = best;
    this.hay[i] = 1; this.k1[i] = h1; this.k2[i] = h2; this.lo[i] = lo; this.hi[i] = hi; this.mj[i] = mejor;
    return best;
  }
  candidatas(prim = -1){
    const out = [];
    for (let L = 0; L < this.N; L++) if (this.segura(L) && !(this.par[L] >= 0 && this.par[L] < L && !this.ln[this.par[L]])) out.push(L);
    for (const x of this.cadenas().sort((a, b) => a.cajas.length - b.cajas.length)) out.push(x.linea);
    const p = out.indexOf(prim);
    if (p > 0){ out.splice(p, 1); out.unshift(prim); }
    return out;
  }
  // Valor, para quien la traza, de una línea que no cierra caja en una posición tranquila.
  trasLinea(L, alfa, beta){
    const n = this.pila.length;
    try {
      this.traza(L);
      const { T, K } = this.come();
      if (!T) return -this.valor(-beta, -alfa);
      if (!K) return -(T + this.valor(-beta - T, -alfa - T));
      const lo = T - K + alfa, hi = -alfa - T;     // fuera de (lo, hi) la línea no mejora alfa
      if (lo >= hi) return -(T - K / 2);
      const v = this.valor(lo, hi);
      return -Math.max(T + v, T - K - v);
    } finally { this.hasta(n); }
  }

  // Valor exacto de CUALQUIER posición para quien mueve, o null si no da tiempo.
  exacto(lines, ms = Infinity){
    this.pon(lines); this.limite = ahora() + ms;
    try {
      const { T, K } = this.come(), v = this.valor(-99, 99);
      return K ? Math.max(T + v, T - K - v) : T + v;
    } catch (e){ if (e instanceof Tiempo) return null; throw e; }
    finally { this.hasta(0); this.limite = Infinity; }
  }

  // ── Máquina ──────────────────────────────────────────────────────────────
  // nivel: 'principiante' | 'aficionado' | 'experto'. dif = mis cajas − las suyas.
  juega(lines, dif, nivel, ms = 600){
    this.pon(lines);
    try {
      if (this.regalos()) return this.conRegalos(dif, nivel, ms);
      const cand = this.candidatas(), seg = cand.filter(L => this.segura(L));
      if (nivel !== 'experto' && seg.length) return azar(seg);
      if (nivel === 'principiante') return cand[0];        // abre la cadena más corta
      return this.tranquila(dif, ms);
    } finally { this.hasta(0); this.limite = Infinity; }
  }

  conRegalos(dif, nivel, ms){
    const { T, K } = this.come();
    this.hasta(0);
    const comer = [];
    for (let b = 0; b < this.B; b++) if (this.g[b] === 1) comer.push(this.bl[b].find(l => !this.ln[l]));
    if (!K || nivel === 'principiante') return comer[0];
    for (const L of comer){                                // si comer esta no impide dejar luego, aún no hay que decidir
      this.traza(L); const r = this.come(); this.hasta(0);
      if (r.K === K) return L;
    }
    this.come();
    let dejar = false;
    const haySeguras = this.candidatas().some(L => this.segura(L));
    if (nivel === 'experto' || !haySeguras){
      this.limite = ahora() + ms * (haySeguras ? 0.5 : 1);
      const n = this.pila.length;
      // Conviene dejar solo si mover en lo que queda vale menos de −K/2.
      try { dejar = this.valor(-K / 2 - 1, -K / 2) < -K / 2; }
      catch (e){
        if (!(e instanceof Tiempo)) throw e;
        this.hasta(n);
        const yo = this.simula(dif + T, ms * 0.25).valor, el = -this.simula(-(dif + T - K), ms * 0.25).valor;
        dejar = el > yo;
      }
    }
    this.hasta(0);
    if (!dejar) return comer[0];
    for (let L = 0; L < this.N; L++){                      // entrega: no cierra nada y regala justo K/2
      if (this.ln[L] || comer.includes(L)) continue;
      const t = this.traza(L); const r = this.come(); this.hasta(0);
      if (!t && r.T === T && r.K === 0 && T === K / 2) return L;
    }
    return comer[0];
  }

  tranquila(dif, ms){
    const t0 = ahora(), cand = this.candidatas(), seg = cand.filter(L => this.segura(L));
    if (cand.length === 1) return cand[0];
    baraja(seg);
    const orden = seg.concat(cand.filter(L => !seg.includes(L)));
    const raiz = (alfa, beta) => {
      let best = -99, m = orden[0];
      for (const L of orden){ const v = this.trasLinea(L, Math.max(alfa, best), beta); if (v > best){ best = v; m = L; if (v >= beta) break; } }
      return { v: best, m };
    };
    let gana = null;
    // Primero ¿hay jugada que gana?; si sobra tiempo, la de mejor diferencia.
    if (seg.length <= 26) try {
      this.limite = t0 + ms * 0.5;
      const r = raiz(-dif - 1, -dif + 1);
      if (r.v + dif > 0) gana = r.m;
      this.limite = t0 + ms * 0.8;
      return raiz(-99, 99).m;
    } catch (e){ if (!(e instanceof Tiempo)) throw e; this.hasta(0); }
    if (gana !== null) return gana;
    return this.simula(dif, Math.max(ms * 0.4, ms - (ahora() - t0))).m;
  }

  // Estimación de −1 (pierde quien mueve) a 1 (gana), por simulación, desde cualquier posición.
  estima(lines, dif, ms){
    this.pon(lines);
    const { T, K } = this.come(), yo = this.simula(dif + T, K ? ms / 2 : ms).valor;
    const e = K ? Math.max(yo, -this.simula(-(dif + T - K), ms / 2).valor) : yo;
    this.hasta(0); return e;
  }

  // Búsqueda por simulación (UCT): partidas con jugadas seguras al azar hasta el final,
  // que se puntúa con el valor exacto. Desde la posición tranquila actual.
  simula(dif, ms){
    const fin = ahora() + ms, base = this.pila.length;
    this.limite = Infinity;
    const nuevo = () => ({ n: 0, w: 0, hijos: null });
    const raiz = nuevo();
    const premio = (d) => (d > 0 ? 1 : d < 0 ? -1 : 0) + d / 200;
    const seguras = () => { const s = []; for (let L = 0; L < this.N; L++) if (this.segura(L)) s.push(L); return s; };
    let it = 0;
    do {
      it++;
      let nodo = raiz, d = dif, vuelta = 1; const camino = [raiz];   // d: diferencia de quien mueve
      for (;;){
        if (!nodo.hijos){
          if (nodo.n < 2 && nodo !== raiz) break;
          const s = seguras();
          if (!s.length){ nodo.hijos = []; break; }
          const cortas = this.cadenas().filter(x => !x.bucle && x.cajas.length < 3).map(x => x.linea);
          nodo.hijos = baraja(s).concat(cortas).map(L => ({ L, x: nuevo() }));
        }
        if (!nodo.hijos.length) break;
        let mejor = null, mu = -Infinity; const lg = Math.log(nodo.n + 1);
        for (const h of nodo.hijos){
          const u = h.x.n ? -h.x.w / h.x.n + 0.7 * Math.sqrt(lg / h.x.n) : 1e6;
          if (u > mu){ mu = u; mejor = h; }
        }
        this.traza(mejor.L); const { T } = this.come();
        d = -(d - T); nodo = mejor.x; camino.push(nodo);
      }
      for (let s = seguras(); s.length;){
        const i = (Math.random() * s.length) | 0, L = s[i]; s[i] = s[s.length - 1]; s.pop();
        if (this.segura(L)){ this.traza(L); d = -d; vuelta = -vuelta; }
      }
      let r = vuelta * premio(d + this.valor(-99, 99));
      for (let i = camino.length - 1; i >= 0; i--){ camino[i].n++; camino[i].w += r; r = -r; }
      this.hasta(base);
    } while (ahora() < fin);
    let m = null, n = -1;
    for (const h of raiz.hijos || []) if (h.x.n > n){ n = h.x.n; m = h.L; }
    if (m === null) m = this.candidatas()[0] ?? null;
    return { m, valor: raiz.w / raiz.n, it };
  }
}
const azar = (a) => a[(Math.random() * a.length) | 0];
function baraja(a){ for (let i = a.length - 1; i > 0; i--){ const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
