// carreras/game.js — «Carreras cuadriculadas» (vector rally). Lógica pura, sin DOM.
//
// Cada coche está en un punto de la cuadrícula y recuerda su último movimiento (vx,vy).
// En su turno puede repetirlo o cambiar cada coordenada en -1, 0 o +1. Si el trazo se sale
// de la pista, el coche queda parado en el borde y pierde CASTIGO turnos.
// Gana quien cruza antes la meta tras dar una vuelta (en el sentido de la marcha).
//
// Un circuito es una línea central cerrada con anchura variable: [x, y, semianchura].
// La meta está en el inicio de esa línea, así que una posición no necesita «número de vuelta»:
// está prohibido cruzar la meta hacia atrás.

export const VMAX = 10, CASTIGO = 2;
const R = 8;                       // subdivisiones por casilla del mapa de la pista
const NV = 2 * VMAX + 1;

export const CIRCUITOS = [
  { key: 'ovalo', nombre: 'El óvalo', nivel: 'fácil', w: 22, h: 28, vueltas: 3,
    p: [[4.5, 15, 2.7], [4.5, 4.5, 2.7], [17.5, 4.5, 2.7], [17.5, 23.5, 2.7], [4.5, 23.5, 2.7]] },
  { key: 'rinon', nombre: 'El riñón', nivel: 'medio', w: 22, h: 28, vueltas: 3,
    p: [[4, 15, 2.4], [4, 4, 2.4], [18, 3.6, 2.4], [18, 10, 2.4], [11, 14, 2.2], [18, 18, 2.4], [18, 24.4, 2.4], [4, 24, 2.4]] },
  { key: 'embudo', nombre: 'El embudo', nivel: 'medio', w: 22, h: 28, vueltas: 3,
    p: [[4.5, 16, 3.2], [4.5, 9, 3.2], [6, 3.5, 2.2], [13, 3.5, 1.3], [18.6, 5, 1.5], [18, 12, 2.6], [12.5, 15, 1.3], [16.5, 19, 1.6], [18, 24, 2.6], [10, 24.5, 1.6], [4.5, 23.5, 2.6]] },
  { key: 'serpiente', nombre: 'La serpiente', nivel: 'difícil', w: 23, h: 28, vueltas: 3,
    p: [[3, 14, 1.8], [3, 3, 1.8], [20, 3, 1.8], [20, 8.4, 1.8], [9, 8.4, 1.8], [9, 13.9, 1.8], [20, 13.9, 1.8], [20, 19.4, 1.8], [9, 19.4, 1.8], [9, 25, 1.8], [3, 25, 1.8]] },
];

// ---------- geometría de la pista ----------
// Redondea las esquinas (Chaikin) dejando fijo el punto de meta, que está en plena recta.
function linea(p, veces){
  let q = p.concat([p[0]]);
  for (let k = 0; k < veces; k++){
    const r = [q[0]];
    for (let i = 0; i + 1 < q.length; i++){
      const a = q[i], b = q[i + 1], mez = (t) => a.map((v, j) => v + (b[j] - v) * t);
      if (i > 0) r.push(mez(0.25));
      if (i + 2 < q.length) r.push(mez(0.75));
    }
    r.push(q[q.length - 1]); q = r;
  }
  // puntos a distancia regular, con su distancia acumulada s
  const out = []; let s = 0;
  for (let i = 0; i + 1 < q.length; i++){
    const a = q[i], b = q[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d * 4));
    for (let j = 0; j < n; j++){ const t = j / n; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, s + d * t]); }
    s += d;
  }
  return { pts: out, largo: s };
}

const PISTAS = new Map();
export function pista(key){
  if (PISTAS.has(key)) return PISTAS.get(key);
  const c = CIRCUITOS.find(x => x.key === key) || CIRCUITOS[0];
  const { pts, largo } = linea(c.p, c.vueltas);
  // mapa fino: s (distancia recorrida desde la meta) o -1 si está fuera de la pista
  const fw = c.w * R + 1, fh = c.h * R + 1, mapa = new Float32Array(fw * fh).fill(-1);
  for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++){
    const x = i / R, y = j / R; let mejor = 1e9, s = 0, d2 = 0;
    for (const q of pts){
      const dx = x - q[0], dy = y - q[1], d = dx * dx + dy * dy;
      if (d < mejor){ mejor = d; s = q[3]; d2 = q[2]; }
    }
    if (mejor <= d2 * d2) mapa[j * fw + i] = s;
  }
  // La meta es horizontal y pasa por p[0]; junto a ella, s se decide por el lado en que se está.
  const [mx, my, mw] = c.p[0];
  for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++){
    const k = j * fw + i, x = i / R, y = j / R;
    if (mapa[k] >= 0 && Math.abs(x - mx) <= mw + 1 && Math.abs(y - my) < 1.5) mapa[k] = y < my ? my - y : largo - 0.001 - (y - my);
  }
  const P = { ...c, pts, largo, mapa, fw, fh, meta: { x: mx, y: my - 0.5 / R, w: mw } };
  // salida: los dos puntos centrales justo por delante de la meta
  const sy = my - 1, sx = Math.round(mx);
  P.salida = [[sx, sy], [sx + 1, sy]].sort((a, b) => Math.abs(a[0] - mx) - Math.abs(b[0] - mx));
  P.D = distancias(P);
  // el primer coche (la persona) sale desde el mejor de los dos puntos
  P.salida.sort((a, b) => P.D[estado(P, a[0], a[1], 0, 0)] - P.D[estado(P, b[0], b[1], 0, 0)]);
  P.par = P.D[estado(P, P.salida[0][0], P.salida[0][1], 0, 0)];
  PISTAS.set(key, P);
  return P;
}
export function lugar(P, x, y){           // s del punto, o -1 si está fuera
  const i = Math.round(x * R), j = Math.round(y * R);
  return (i < 0 || j < 0 || i >= P.fw || j >= P.fh) ? -1 : P.mapa[j * P.fw + i];
}
const nPuntos = (P) => (P.w + 1) * (P.h + 1);
export const estado = (P, x, y, vx, vy) => (y * (P.w + 1) + x) * NV * NV + (vy + VMAX) * NV + vx + VMAX;

// Recorre el trazo. { tipo: 'bien' } | { tipo: 'meta', f } | { tipo: 'fuera', f, x, y, s }  (f = fracción del trazo)
export function trazo(P, x, y, dx, dy){
  const n = Math.max(Math.abs(dx), Math.abs(dy)) * R;
  let s = lugar(P, x, y), ux = x, uy = y;
  for (let i = 1; i <= n; i++){
    const f = i / n, nx = x + dx * f, ny = y + dy * f, t = lugar(P, nx, ny);
    if (t < 0) return { tipo: 'fuera', f, x: ux, y: uy, s };
    if (s - t > P.largo / 2) return { tipo: 'meta', f };
    if (t - s > P.largo / 2) return { tipo: 'fuera', f, x: ux, y: uy, s, atras: true };
    s = t; ux = nx; uy = ny;
  }
  return { tipo: 'bien' };
}

// D[estado] = mínimo de turnos hasta cruzar la meta sin salirse (65535 = imposible).
function distancias(P){
  const N = nPuntos(P), D = new Uint16Array(N * NV * NV).fill(65535), W = P.w + 1;
  const vale = new Uint8Array(N * NV * NV);        // 1 = trazo correcto, 2 = cruza la meta
  const cola = new Int32Array(N * NV * NV); let fin = 0;
  const llega = (x, y, vx, vy, d) => {             // con el trazo (vx,vy) desde (x,y): lo permiten 9 velocidades previas
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++){
      const ux = vx + a, uy = vy + b;
      if (ux < -VMAX || ux > VMAX || uy < -VMAX || uy > VMAX) continue;
      const e = estado(P, x, y, ux, uy);
      if (D[e] === 65535){ D[e] = d; cola[fin++] = e; }
    }
  };
  for (let y = 0; y <= P.h; y++) for (let x = 0; x <= P.w; x++){
    if (lugar(P, x, y) < 0) continue;
    for (let vy = -VMAX; vy <= VMAX; vy++) for (let vx = -VMAX; vx <= VMAX; vx++){
      const t = trazo(P, x, y, vx, vy).tipo;
      vale[estado(P, x, y, vx, vy)] = t === 'bien' ? 1 : t === 'meta' ? 2 : 0;
    }
  }
  for (let e = 0; e < vale.length; e++) if (vale[e] === 2){
    const pt = (e / (NV * NV)) | 0, r = e % (NV * NV);
    llega(pt % W, (pt / W) | 0, r % NV - VMAX, ((r / NV) | 0) - VMAX, 1);
  }
  for (let q = 0; q < fin; q++){                   // hacia atrás: a (x,y) con velocidad v solo se llega desde (x-vx, y-vy)
    const e = cola[q], pt = (e / (NV * NV)) | 0, r = e % (NV * NV), vx = r % NV - VMAX, vy = ((r / NV) | 0) - VMAX;
    const x = pt % W - vx, y = ((pt / W) | 0) - vy;
    if (x < 0 || y < 0 || x > P.w || y > P.h) continue;
    if (vale[estado(P, x, y, vx, vy)] === 1) llega(x, y, vx, vy, D[e] + 1);
  }
  return D;
}

// ---------- la carrera ----------
export function inicial(key, coches){
  const P = pista(key);
  return { key, turno: 0, ronda: 1, fin: false,
    coches: P.salida.slice(0, coches).map(([x, y]) => ({ x, y, vx: 0, vy: 0, espera: 0, meta: null, camino: [[x, y]], salidas: 0 })) };
}
const copia = (s) => ({ ...s, coches: s.coches.map(c => ({ ...c, camino: c.camino.slice() })) });

// Las nueve opciones del coche en turno.
export function opciones(s){
  if (s.fin) return [];
  const P = pista(s.key), c = s.coches[s.turno], r = [];
  for (let ay = -1; ay <= 1; ay++) for (let ax = -1; ax <= 1; ax++){
    const vx = c.vx + ax, vy = c.vy + ay, x = c.x + vx, y = c.y + vy, t = trazo(P, c.x, c.y, vx, vy);
    const ocupada = t.tipo === 'bien' && s.coches.some((o, i) => i !== s.turno && o.meta === null && o.x === x && o.y === y);
    const lejos = Math.abs(vx) > VMAX || Math.abs(vy) > VMAX;
    const quedan = t.tipo === 'meta' ? 1 : t.tipo === 'bien' && !lejos ? 1 + P.D[estado(P, x, y, vx, vy)] : Infinity;
    r.push({ ax, ay, vx, vy, x, y, ...{ tipo: t.tipo, f: t.f, t }, vale: !ocupada && !lejos, quedan: ocupada || quedan > 65535 ? Infinity : quedan });
  }
  return r;
}

export function mueve(s0, ax, ay){
  const o = opciones(s0).find(m => m.ax === ax && m.ay === ay);
  if (!o || !o.vale) return s0;
  const s = copia(s0), P = pista(s.key), c = s.coches[s.turno];
  if (o.tipo === 'fuera'){
    const [x, y] = borde(P, s, c, o.t);
    c.camino.push([o.t.x, o.t.y, 'fuera'], [x, y, 'vuelta']);
    Object.assign(c, { x, y, vx: 0, vy: 0, espera: CASTIGO, salidas: c.salidas + 1 });
  } else {
    if (o.tipo === 'meta') c.meta = { ronda: s.ronda, f: o.f };
    Object.assign(c, { x: o.x, y: o.y, vx: o.vx, vy: o.vy });
    c.camino.push([o.x, o.y]);
  }
  pasa(s);
  return s;
}
// Punto de la cuadrícula donde queda parado un coche que se sale: el más cercano por detrás de la salida.
function borde(P, s, c, t){
  let mejor = [c.x, c.y], dm = 2.01;
  if (t.atras) return mejor;
  for (let y = Math.floor(t.y) - 1; y <= t.y + 2; y++) for (let x = Math.floor(t.x) - 1; x <= t.x + 2; x++){
    const l = lugar(P, x, y), d = Math.hypot(x - t.x, y - t.y);
    if (l < 0 || l > t.s + 0.01 || t.s - l > P.largo / 2 || d >= dm) continue;
    if (s.coches.some(o => o !== c && o.meta === null && o.x === x && o.y === y)) continue;
    dm = d; mejor = [x, y];
  }
  return mejor;
}
function pasa(s){
  for (;;){
    s.turno++;
    if (s.turno >= s.coches.length){               // fin de la ronda: todos han tenido los mismos turnos
      if (s.coches.some(c => c.meta)){ s.fin = true; s.turno = 0; return; }
      s.turno = 0; s.ronda++;
    }
    const c = s.coches[s.turno];
    if (c.espera > 0){ c.espera--; continue; }
    return;
  }
}
// 0 | 1 | null (empate). Si los dos cruzan en la misma ronda, gana quien la cruzó antes dentro del trazo.
export function ganador(s){
  if (!s.fin) return null;
  const [a, b] = s.coches;
  if (!b) return 0;
  if (!a.meta || !b.meta) return a.meta ? 0 : 1;
  const d = a.meta.f - b.meta.f;
  return Math.abs(d) < 1e-9 ? null : d < 0 ? 0 : 1;
}
export const faltan = (s, i) => {                  // turnos mínimos que le quedan a un coche
  const c = s.coches[i], P = pista(s.key);
  return c.meta ? 0 : P.D[estado(P, c.x, c.y, c.vx, c.vy)] + c.espera;
};

// ---------- la máquina ----------
export const NIVELES = {
  facil:   { nombre: 'Tranquila', falla: 0.55, margen: 1, vmax: 3 },
  media:   { nombre: 'Rápida',    falla: 0.25, margen: 1, vmax: 5 },
  dificil: { nombre: 'Piloto perfecto', falla: 0, margen: 0, vmax: VMAX },
};
export function elige(s, nivel, azar = Math.random){
  const N = NIVELES[nivel] || NIVELES.dificil, todas = opciones(s).filter(o => o.vale);
  const ok = todas.filter(o => o.quedan < Infinity);
  if (!ok.length) return todas[(azar() * todas.length) | 0];
  const lentas = ok.filter(o => Math.max(Math.abs(o.vx), Math.abs(o.vy)) <= N.vmax), base = lentas.length ? lentas : ok;
  const min = Math.min(...base.map(o => o.quedan)), falla = azar() < N.falla;
  const cand = base.filter(o => o.quedan <= min + (falla ? N.margen : 0));
  // al cruzar la meta, mejor cuanto antes dentro del trazo
  const metas = cand.filter(o => o.tipo === 'meta');
  if (metas.length && !falla) return metas.reduce((a, b) => b.f < a.f ? b : a);
  return cand[(azar() * cand.length) | 0];
}
// Trazada perfecta desde la salida, para enseñarla al terminar.
export function perfecta(key){
  let s = inicial(key, 1);
  while (!s.fin){ const o = elige(s, 'dificil', () => 0); s = mueve(s, o.ax, o.ay); }
  return s.coches[0].camino;
}
export const estrellas = (turnos, par) => turnos <= par + 1 ? 3 : turnos <= par + 4 ? 2 : 1;
