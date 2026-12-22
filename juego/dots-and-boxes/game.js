// dots-and-boxes/game.js — Juego: Puntos y Cajas (Dots and Boxes).
//
// Por turnos se traza una arista entre dos puntos vecinos. Quien CIERRA una caja
// (su cuarto lado) se la anota y VUELVE A JUGAR (turno extra). Cuando no quedan
// aristas, GANA quien más cajas tenga. En 3×3 y 5×5 no hay empate; en 4×4 puede haberlo.
//
// No usa la negamax del motor: hay turno extra (sin alternancia estricta) y se gana por
// puntuación. Por eso declara `meta.aiDriver:'custom'` y aporta su IA, su «¿quién gana?»
// y su pista, todo en cerebro.js. El turno extra no necesita nada del motor: `apply` no
// voltea el turno cuando se cierra una caja.

import { el } from '../_engine/svg.js';
import { Cerebro } from './cerebro.js';

const other = (p) => p ^ 1;

const PAD = 26, CELL = 56, DOT = 4.2;

// ── Geometría de líneas, cacheada por n (fuera del estado, como geom() de Havannah) ──
// Líneas horizontales H(r,c): de (fila r, col c) a (fila r, col c+1), r∈0..n, c∈0..n-1.
// Líneas verticales   V(r,c): de (fila r, col c) a (fila r+1, col c), r∈0..n-1, c∈0..n.
const _geom = {};
function geom(n){
  if (_geom[n]) return _geom[n];
  const numH = (n + 1) * n;
  const H = (r, c) => r * n + c;
  const V = (r, c) => numH + r * (n + 1) + c;
  const numLines = numH + n * (n + 1);
  const numBoxes = n * n;

  const boxLines = [];                                  // 4 líneas de cada caja (r*n+c)
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++)
    boxLines.push([H(r, c), H(r + 1, c), V(r, c), V(r, c + 1)]);

  const lineBoxes = Array.from({ length: numLines }, () => []);   // cajas que toca cada línea
  boxLines.forEach((ls, b) => ls.forEach(L => lineBoxes[L].push(b)));

  // Coordenadas de cada línea (para el render) y centro de cada caja.
  const lineGeo = new Array(numLines);
  for (let r = 0; r <= n; r++) for (let c = 0; c < n; c++){
    const L = H(r, c);
    lineGeo[L] = { horiz: true, x1: PAD + c * CELL, y1: PAD + r * CELL, x2: PAD + (c + 1) * CELL, y2: PAD + r * CELL };
  }
  for (let r = 0; r < n; r++) for (let c = 0; c <= n; c++){
    const L = V(r, c);
    lineGeo[L] = { horiz: false, x1: PAD + c * CELL, y1: PAD + r * CELL, x2: PAD + c * CELL, y2: PAD + (r + 1) * CELL };
  }
  const boxCenter = boxLines.map((_, b) => {
    const r = (b / n) | 0, c = b % n;
    return { x: PAD + (c + 0.5) * CELL, y: PAD + (r + 0.5) * CELL };
  });

  return (_geom[n] = { n, numH, H, V, numLines, numBoxes, boxLines, lineBoxes, lineGeo, boxCenter });
}

// ¿La caja b tiene sus 4 lados trazados en `lines`?
function boxDone(G, lines, b){
  const ls = G.boxLines[b];
  return lines[ls[0]] && lines[ls[1]] && lines[ls[2]] && lines[ls[3]];
}
const CONFIGS = [
  { key: '3', label: '3×3 (9 cajas)', n: 3 },
  { key: '4', label: '4×4 (16 cajas)', n: 4, empates: true },
  { key: '5', label: '5×5 (25 cajas)', n: 5 },
];
function cfg(key){ return CONFIGS.find(c => c.key === key) || CONFIGS[0]; }

// Un cerebro por tamaño (guarda lo ya calculado).
const _cer = {};
const cerebro = (n) => _cer[n] || (_cer[n] = new Cerebro(n, n));
// Tiempo de cálculo: el 3×3 se resuelve siempre entero (≈0,3 s la primera vez).
const tiempo = (n, ms) => n === 3 ? Infinity : ms;
const ventaja = (s) => s.score[s.turn] - s.score[other(s.turn)];
const cajas = (n) => n + (n === 1 ? ' caja' : ' cajas');

export const game = {
  meta: {
    nombre: 'Puntos y Cajas',
    slug: 'dots-and-boxes',
    subtitulo: 'Cierra más cajas que tu rival — y aprende a sacrificar para ganar',
    players: [
      { nombre: 'Azul', corto: 'Azul', color: 'var(--azul)', desc: 'empieza' },
      { nombre: 'Rojo', corto: 'Rojo', color: 'var(--rojo)', desc: 'responde' },
    ],
    aiPlayer: 1,
    aiDriver: 'custom',          // ← el juego aporta su IA / análisis / pista (no la negamax)
    niveles: {
      principiante: { label: 'Principiante' },
      aficionado:   { label: 'Aficionado' },
      experto:      { label: 'Experto' },
    },
    nivel: 'principiante',
    vistas: [{ key: 'cadenas', label: '⛓️ Ver cadenas' }],
    legend:
      'Por turnos trazáis una <b>arista</b> entre dos puntos vecinos. ' +
      'Quien dibuja el <b>cuarto lado</b> de una caja se la queda <b>y vuelve a jugar</b>. ' +
      'Cuando no quedan aristas, <b>gana quien más cajas tenga</b>.',
    help:
      '<p>Se juega sobre una rejilla de puntos. En tu turno trazas una arista (segmento corto) ' +
      'entre dos puntos contiguos. <b>Si tu arista completa el cuarto lado de una caja</b>, esa caja es tuya ' +
      'y <b>juegas otra vez</b> (puedes encadenar varias). Si no cierras ninguna, le toca al rival.</p>' +
      '<p>El truco no es comer todas las cajas que puedas: a menudo conviene <b>sacrificar dos</b> al final de una ' +
      'cadena (la jugada del «doble trato») para <b>conservar el turno</b> y obligar al rival a abrir la siguiente. ' +
      'Quien controla esa paridad gana las cadenas largas.</p>' +
      '<p><b>Niveles.</b> <b>Principiante</b> se come todo lo que puede: aprovéchalo. <b>Aficionado</b> juega perfecto ' +
      'los finales, cuando ya no quedan jugadas seguras. <b>Experto</b>, además, pelea antes por el control.</p>' +
      '<p><b>Ayudas.</b> «⛓️ Ver cadenas» colorea las cadenas y los bucles. «⚖️ ¿Quién gana?» da el resultado con ' +
      'juego perfecto en el 3×3 y en los finales; si no puede calcularlo, da una estimación y lo dice.</p>' +
      '<p>Para aprender: <a href="../puntos-y-cajas-problemas/teoria/">la teoría</a> y ' +
      '<a href="../puntos-y-cajas-problemas/">10 problemas de Puntos y Cajas</a>.</p>',
    footer: 'Puntos y Cajas (Édouard Lucas, «La Pipopipette», 1889) · <a href="../../">El problema del día</a>',
  },

  configs: CONFIGS,

  initial(key){
    const n = cfg(key).n;
    const G = geom(n);
    return { n, lines: new Array(G.numLines).fill(0), owner: new Array(G.numBoxes).fill(-1), score: [0, 0], turn: 0, last: null };
  },

  current(s){ return s.turn; },

  // Jugadas legales = índices de aristas sin trazar.
  legalMoves(s){
    const G = geom(s.n);
    const out = [];
    for (let L = 0; L < G.numLines; L++) if (!s.lines[L]) out.push(L);
    return out;
  },

  // PURO. Traza la arista; si cierra ≥1 caja, anota y MANTIENE el turno; si no, lo pasa.
  apply(s, L){
    const G = geom(s.n);
    const lines = s.lines.slice();
    lines[L] = 1;
    const owner = s.owner.slice();
    const score = s.score.slice();
    let cap = 0;
    for (const b of G.lineBoxes[L]) if (owner[b] === -1 && boxDone(G, lines, b)){ owner[b] = s.turn; cap++; }
    let turn = s.turn;
    if (cap > 0) score[turn] += cap;     // turno extra: NO se voltea
    else turn = other(turn);
    return { n: s.n, lines, owner, score, turn, last: L };
  },

  isTerminal(s){
    const G = geom(s.n);
    for (let L = 0; L < G.numLines; L++) if (!s.lines[L]) return false;
    return true;
  },

  // Gana quien más cajas tenga; null con la partida acabada = empate (solo en 4×4).
  winner(s){
    if (!this.isTerminal(s)) return null;
    return s.score[0] === s.score[1] ? null : s.score[0] > s.score[1] ? 0 : 1;
  },

  // Heurística de respaldo (solo la usaría la negamax del motor, que aquí NO se usa).
  evaluate(s, player){ return s.score[player] - s.score[other(player)]; },

  key(s){ return s.lines.join('') + '|' + s.turn; },

  exactOK(){ return false; },     // ← el motor NO debe resolver esto con su solver win/loss

  viewBox(s){ const w = PAD * 2 + s.n * CELL; return '0 0 ' + w + ' ' + w; },

  // ── IA (driver 'custom'): todo en cerebro.js ──
  chooseMove(s, opts){
    const moves = this.legalMoves(s);
    if (moves.length < 2) return moves.length ? moves[0] : null;
    const nivel = (opts && opts.nivel) || 'experto';
    return cerebro(s.n).juega(s.lines, ventaja(s), nivel, tiempo(s.n, (opts && opts.ms) || 600));
  },
  hintMove(s){ return this.chooseMove(s, { nivel: 'experto' }); },

  // «⚖️ ¿Quién gana?» — exacto si da tiempo; si no, estimación por la regla de la cadena larga.
  analysis(s, players){
    const quien = (p) => '<b style="color:' + players[p].color + '">' + players[p].nombre + '</b>';
    if (this.isTerminal(s)){
      const w = this.winner(s);
      return w === null ? 'Final: <b>empate</b>.' : 'Final: gana ' + quien(w) + '.';
    }
    const v = cerebro(s.n).exacto(s.lines, tiempo(s.n, 900));
    if (v !== null){
      const net = ventaja(s) + v;
      if (net === 0) return 'Con juego perfecto, <b>empate</b>.';
      return 'Con juego perfecto gana ' + quien(net > 0 ? s.turn : other(s.turn)) + ' (por ' + cajas(Math.abs(net)) + ').';
    }
    // Demasiado grande: simulación. Medida contra el valor exacto (verificacion/fase2.mjs, «estima»).
    const e = cerebro(s.n).estima(s.lines, ventaja(s), 400), p = e > 0 ? s.turn : other(s.turn), par = buscaPar(s);
    const dice = Math.abs(e) > 0.5 ? 'tiene mucha ventaja ' + quien(p) : Math.abs(e) > 0.15 ? 'va algo mejor ' + quien(p) : 'está muy igualada';
    return '<b>Estimación</b>, no es seguro: ' + dice + '. Para tener el control, ' + quien(par) +
      ' busca un número <b>par</b> de cadenas largas y ' + quien(other(par)) + ', <b>impar</b>.';
  },

  // Marcador para la línea de estado.
  marcador(s, players){
    return players.map((p, i) => '<b style="color:' + p.color + '">' + p.nombre + ' ' + s.score[i] + '</b>').join(' – ');
  },

  // Texto que acompaña a «Ver cadenas».
  textoVista(s){
    const x = cadenasDe(s), largas = x.filter(c => !c.bucle && c.cajas.length > 2).length,
      cortas = x.filter(c => !c.bucle && c.cajas.length < 3).length, bucles = x.filter(c => c.bucle).length;
    return '<span class="vk larga"></span> cadenas largas (3 o más): ' + largas +
      ' · <span class="vk corta"></span> cortas (1 o 2): ' + cortas + ' · <span class="vk bucle"></span> bucles: ' + bucles;
  },

  render(svg, s, ctx){
    const G = geom(s.n), n = s.n;

    // 1) cajas ya cerradas (color del dueño + inicial).
    for (let b = 0; b < G.numBoxes; b++){
      if (s.owner[b] === -1) continue;
      const r = (b / n) | 0, c = b % n;
      el('rect', { class: 'box b' + s.owner[b], x: PAD + c * CELL + 3, y: PAD + r * CELL + 3, width: CELL - 6, height: CELL - 6, rx: 5 }, svg);
      const ct = G.boxCenter[b];
      el('text', { class: 'boxlab', x: ct.x, y: ct.y }, svg).textContent = game.meta.players[s.owner[b]].corto[0];
    }

    // 1b) cadenas y bucles, si se piden.
    if (ctx.vistas && ctx.vistas.cadenas) for (const x of cadenasDe(s)){
      const cls = x.bucle ? 'bucle' : x.cajas.length > 2 ? 'larga' : 'corta';
      for (const b of x.cajas)
        el('rect', { class: 'vista ' + cls, x: PAD + (b % n) * CELL + 1, y: PAD + ((b / n) | 0) * CELL + 1, width: CELL - 2, height: CELL - 2 }, svg);
      const pts = x.cajas.concat(x.bucle ? [x.cajas[0]] : []).map(b => G.boxCenter[b].x + ',' + G.boxCenter[b].y).join(' ');
      el('polyline', { class: 'hilo ' + cls, points: pts }, svg);
    }

    // 2) aristas trazadas (la última, resaltada).
    for (let L = 0; L < G.numLines; L++){
      if (!s.lines[L]) continue;
      const g = G.lineGeo[L];
      el('line', { class: 'edge' + (L === s.last ? ' last' : ''), x1: g.x1, y1: g.y1, x2: g.x2, y2: g.y2 }, svg);
    }

    // 3) pista (arista sugerida).
    if (ctx.hint != null && G.lineGeo[ctx.hint]){
      const g = G.lineGeo[ctx.hint];
      el('line', { class: 'hintedge', x1: g.x1, y1: g.y1, x2: g.x2, y2: g.y2 }, svg);
    }

    // 4) zonas-clic en las aristas sin trazar.
    if (ctx.interactive){
      for (let L = 0; L < G.numLines; L++){
        if (s.lines[L]) continue;
        const g = G.lineGeo[L];
        const hit = el('line', { class: 'hit', x1: g.x1, y1: g.y1, x2: g.x2, y2: g.y2 }, svg);
        const LL = L;
        hit.addEventListener('click', () => ctx.onMove(LL));
      }
    }

    // 5) puntos (encima de todo).
    for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++)
      el('circle', { class: 'dot', cx: PAD + c * CELL, cy: PAD + r * CELL, r: DOT }, svg);
  },
};

function cadenasDe(s){ const z = cerebro(s.n); z.pon(s.lines); return z.cadenas(); }

// Regla de la cadena larga: el primero quiere que puntos + dobles cruces + cadenas largas sea
// PAR; el segundo, impar. Devuelve quién busca un número PAR de cadenas largas. La paridad de los
// dobles cruces ya hechos sale de las líneas trazadas, las cajas cerradas y el turno.
export function buscaPar(s){
  const trazadas = s.lines.reduce((a, b) => a + b, 0), cerradas = s.score[0] + s.score[1];
  return ((s.n + 1) * (s.n + 1) + cerradas + trazadas + s.turn) % 2;
}
