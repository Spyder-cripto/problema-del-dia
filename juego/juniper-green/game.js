// juniper-green/game.js — «Juniper Green»: fichas 1..n; cada jugada debe ser divisor o
// múltiplo de la anterior y no repetir ficha. Apertura: número par. Quien no puede, pierde.
// Estado { n, turn, taken:[...] } (taken en orden de juego; la última es la que manda).
//
// Es «geografía de vértices» en un grafo no dirigido, que se resuelve exacta con
// emparejamientos: coger la ficha u GANA si y solo si algún emparejamiento máximo de las
// fichas libres deja a u sin pareja (el rival siempre tendrá que ir a una ficha emparejada
// y se le contesta con su pareja). De ahí salen la IA, la pista y «¿Quién gana?».
import { el } from '../_engine/svg.js';

const COLS = 10, C = 40, GAP = 4, PAD = 8, STEP = C + GAP;

export const CONFIGS = [
  { key: '40',  label: '40 fichas',             n: 40 },
  { key: '20',  label: '20 fichas (rápido)',    n: 20 },
  { key: '60',  label: '60 fichas',             n: 60 },
  { key: '100', label: '100 fichas (original)', n: 100 },
];
const cfg = (key) => CONFIGS.find(c => c.key === key) || CONFIGS[0];

const vecinos = (a, b) => a !== b && (a % b === 0 || b % a === 0);
const ultima = (s) => s.taken.length ? s.taken[s.taken.length - 1] : null;

// ---------- emparejamiento máximo (algoritmo de las flores, Edmonds) ----------
const LISTAS = new Map();
function lista(n){                       // vecinos de cada ficha en 1..n
  if (!LISTAS.has(n)){
    const L = [[]];
    for (let a = 1; a <= n; a++){ L.push([]); for (let b = 1; b <= n; b++) if (vecinos(a, b)) L[a].push(b); }
    LISTAS.set(n, L);
  }
  return LISTAS.get(n);
}
// Busca un camino de aumento desde `raiz`. Si lo hay, actualiza `par` y devuelve true.
function aumenta(L, libre, par, raiz){
  const N = L.length, padre = new Array(N).fill(0), base = [], visto = new Array(N).fill(false);
  for (let i = 0; i < N; i++) base.push(i);
  const cola = [raiz]; visto[raiz] = true;
  const comun = (a, b) => {
    const marca = new Set();
    for (;;){ a = base[a]; marca.add(a); if (!par[a]) break; a = padre[par[a]]; }
    for (;;){ b = base[b]; if (marca.has(b)) return b; b = padre[par[b]]; }
  };
  const senda = (flor, v, b, hijo) => {
    while (base[v] !== b){
      flor.add(base[v]); flor.add(base[par[v]]);
      padre[v] = hijo; hijo = par[v]; v = padre[par[v]];
    }
  };
  for (let q = 0; q < cola.length; q++){
    const v = cola[q];
    for (const u of L[v]){
      if (!libre[u] || base[v] === base[u] || par[v] === u) continue;
      if (u === raiz || (par[u] && padre[par[u]])){
        const b = comun(v, u), flor = new Set();
        senda(flor, v, b, u); senda(flor, u, b, v);
        for (let i = 1; i < N; i++) if (libre[i] && flor.has(base[i])){
          base[i] = b;
          if (!visto[i]){ visto[i] = true; cola.push(i); }
        }
      } else if (!padre[u]){
        padre[u] = v;
        if (!par[u]){
          for (let x = u; x;){ const p = padre[x], sig = par[p]; par[x] = p; par[p] = x; x = sig; }
          return true;
        }
        visto[par[u]] = true; cola.push(par[u]);
      }
    }
  }
  return false;
}
// Jugadas ganadoras del jugador en turno (exacto, para cualquier n).
export function ganadoras(s){
  const L = lista(s.n), libre = new Array(s.n + 1).fill(true); libre[0] = false;
  for (const t of s.taken) libre[t] = false;
  const par = new Array(s.n + 1).fill(0);
  for (let v = s.n; v >= 1; v--) if (libre[v] && !par[v]) aumenta(L, libre, par, v);
  return game.legalMoves(s).filter(u => {
    if (!par[u]) return true;
    // ¿sigue habiendo un emparejamiento igual de grande sin u? Solo puede arreglarlo su pareja.
    const p2 = par.slice(), l2 = libre.slice(), w = par[u];
    l2[u] = false; p2[u] = 0; p2[w] = 0;
    return aumenta(L, l2, p2, w);
  });
}

const alAzar = (a) => a[(Math.random() * a.length) | 0];

export const game = {
  meta: {
    nombre: 'Juniper Green',
    slug: 'juniper-green',
    subtitulo: 'Divisores y múltiplos — deja al rival sin ficha que coger',
    players: [
      { nombre: 'Azul', corto: 'Azul', color: 'var(--azul)', desc: '' },
      { nombre: 'Rojo', corto: 'Rojo', color: 'var(--rojo)', desc: '' },
    ],
    aiPlayer: 1,
    aiDriver: 'custom',
    niveles: { facil: { label: 'Fácil' }, media: { label: 'Media' }, dificil: { label: 'Difícil (no falla)' } },
    vistas: [{ key: 'jugadas', label: '📜 Jugadas' }],
    legend:
      'Coge una ficha que sea <b>divisor</b> o <b>múltiplo</b> de la última. Las que puedes coger están resaltadas. ' +
      'La primera de la partida tiene que ser <b>par</b>. Quien no puede coger ninguna, <b class="ro">pierde</b>.',
    help:
      '<p>Sobre la mesa están las fichas del 1 en adelante. Azul empieza cogiendo un número <b>par</b>. ' +
      'Desde ahí, por turnos, cada jugador coge una ficha que divida exactamente a la anterior o que sea múltiplo de ella. ' +
      'Por ejemplo, después del 12 valen el 1, 2, 3, 4, 6, 24, 36… Las fichas cogidas no vuelven.</p>' +
      '<p><b>Un consejo:</b> cuidado con el <b>1</b>. Después del 1 vale cualquier ficha, así que el rival puede coger ' +
      'un número primo grande y dejarte sin salida.</p>' +
      '<details><summary>Ver el secreto para ganar siempre</summary>' +
      '<p>Imagina las fichas libres formando parejas, de manera que en cada pareja un número divida al otro, y con ' +
      'tantas parejas como sea posible. Si coges una ficha que puede quedarse <b>sin pareja</b>, el rival tendrá que ir a ' +
      'una ficha emparejada… y tú contestas con su compañera. Siempre tendrás respuesta, así que quien se queda sin jugada es él.</p>' +
      '<p>Encontrar esas parejas a ojo es difícil, pero la máquina lo hace al instante: por eso en «Difícil» no falla, ' +
      'y por eso «⚖️ ¿Quién gana?» es exacto hasta con 100 fichas. Aun así, <b>empiezas tú y puedes ganarle</b> en todos los tableros.</p></details>',
    footer: 'Juego inventado por Richard Porteous para sus alumnos y difundido por Ian Stewart ' +
      '(<i>Investigación y Ciencia</i>, mayo de 1997) · <a href="../../">El problema del día</a>',
  },

  configs: CONFIGS,
  initial(key){ return { n: cfg(key).n, turn: 0, taken: [] }; },
  current(s){ return s.turn; },

  legalMoves(s){
    const u = ultima(s), r = [];
    for (let k = 1; k <= s.n; k++)
      if (u === null ? k % 2 === 0 : (vecinos(k, u) && !s.taken.includes(k))) r.push(k);
    return r;
  },
  apply(s, m){ return { n: s.n, turn: s.turn ^ 1, taken: s.taken.concat(m) }; },
  isTerminal(s){ return this.legalMoves(s).length === 0; },
  winner(s){ return this.isTerminal(s) ? s.turn ^ 1 : null; },
  key(s){ return s.n + '|' + ultima(s) + '|' + s.taken.slice().sort((a, b) => a - b).join(','); },

  // Fácil: al azar, evitando a veces el 1. Media: falla de vez en cuando. Difícil: perfecta.
  // Si va perdiendo, elige la jugada (que no sea el 1) con menor proporción de respuestas buenas.
  chooseMove(s, opts){
    const legal = this.legalMoves(s), nivel = (opts && opts.nivel) || 'dificil';
    if (legal.length < 2) return legal.length ? legal[0] : null;
    const sin1 = legal.filter(m => m !== 1);
    if (nivel === 'facil' && Math.random() < 0.8) return alAzar(Math.random() < 0.7 ? sin1 : legal);
    if (nivel === 'media' && Math.random() < 0.3) return alAzar(sin1);
    const g = ganadoras(s);
    if (g.length) return alAzar(g);
    let mejor = [], nota = Infinity;
    for (const m of sin1){                    // coger el 1 sería rendirse antes de tiempo
      const t = this.apply(s, m), v = ganadoras(t).length / this.legalMoves(t).length;
      if (v < nota - 1e-9){ nota = v; mejor = [m]; } else if (v < nota + 1e-9) mejor.push(m);
    }
    return alAzar(mejor);
  },
  hintMove(s){ return this.chooseMove(s, { nivel: 'dificil' }); },
  analysis(s, players){
    const gana = (w) => '<b style="color:' + players[w].color + '">' + players[w].nombre + '</b>';
    if (this.isTerminal(s)) return 'Ha ganado ' + gana(s.turn ^ 1) + '.';
    const g = ganadoras(s).length, t = this.legalMoves(s).length;
    if (!g) return 'Si nadie falla, gana ' + gana(s.turn ^ 1) + '.';
    return 'Si nadie falla, gana ' + gana(s.turn) + ': tiene ' + (g === 1 ? '1 jugada ganadora' : g + ' jugadas ganadoras') + ' de ' + t + '.';
  },

  marcador(s){
    const u = ultima(s);
    if (u === null) return '<span class="lab">Para empezar, coge un número par.</span>';
    if (this.isTerminal(s)) return '<span class="lab">No queda ningún divisor ni múltiplo de ' + u + '.</span>';
    return '<span class="lab">Última ficha: </span><b>' + u + '</b>';
  },
  textoVista(s){
    if (!s.taken.length) return 'Todavía no hay jugadas.';
    return 'Jugadas: ' + s.taken.map((t, i) => '<b class="' + (i % 2 ? 'ro' : 'az') + '">' + t + '</b>').join(' · ');
  },

  viewBox(s){
    return '0 0 ' + (PAD * 2 + COLS * STEP - GAP) + ' ' + (PAD * 2 + Math.ceil(s.n / COLS) * STEP - GAP);
  },
  render(svg, s, ctx){
    const legal = new Set(this.legalMoves(s)), u = ultima(s);
    for (let k = 1; k <= s.n; k++){
      const x = PAD + ((k - 1) % COLS) * STEP, y = PAD + (((k - 1) / COLS) | 0) * STEP;
      const orden = s.taken.indexOf(k), quien = orden < 0 ? null : orden % 2;
      const puede = legal.has(k), pulsable = puede && ctx.interactive;
      const g = el('g', { class: 'ficha' + (quien !== null ? ' cogida j' + quien : '') + (k === u ? ' ultima' : '') +
        (puede ? ' puede j' + s.turn : '') + (pulsable ? ' pulsable' : '') }, svg);
      el('rect', { x, y, width: C, height: C, rx: 8 }, g);
      const t = el('text', { x: x + C / 2, y: y + C / 2 + 6, 'text-anchor': 'middle' }, g);
      t.textContent = k;
      if (ctx.hint === k) el('rect', { class: 'halo', x: x - 1, y: y - 1, width: C + 2, height: C + 2, rx: 9 }, g);
      if (pulsable){
        g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); g.setAttribute('aria-label', 'Coger el ' + k);
        g.addEventListener('click', () => ctx.onMove(k));
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); ctx.onMove(k); } });
      }
    }
  },
};
