// carreras/main.js — interfaz. Las reglas están en game.js.
import { el, clear } from '../_engine/svg.js';
import * as G from './game.js';

const $ = (id) => document.getElementById(id);
const CLAVE = 'carreras-v1';
let datos = { mejor: {} };
try { const d = JSON.parse(localStorage.getItem(CLAVE)); if (d && d.mejor) datos = d; } catch (e) { /* sin almacenamiento */ }
const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { /* se juega igual */ } };

const NOMBRES = ['Azul', 'Rojo'];
const FLECHAS = ['↖', '↑', '↗', '←', '•', '→', '↙', '↓', '↘'];
const DICE = ['arriba e izquierda', 'arriba', 'arriba y derecha', 'izquierda', 'seguir igual', 'derecha', 'abajo e izquierda', 'abajo', 'abajo y derecha'];
const TECLAS = { q: 0, w: 1, e: 2, a: 3, s: 4, d: 5, z: 6, x: 7, c: 8, arrowup: 1, arrowleft: 3, arrowright: 5, arrowdown: 7, ' ': 4 };

const q = new URLSearchParams(location.search);
let key = G.CIRCUITOS.some(c => c.key === q.get('pista')) ? q.get('pista') : G.CIRCUITOS[0].key;
let modo = 'solo', nivel = 'facil', s, previas, ayudas, consejo, verPerfecta, espera = 0, nuevoRecord;

for (const c of G.CIRCUITOS) $('circuito').add(new Option(c.nombre + ' (' + c.nivel + ')', c.key));
for (const n in G.NIVELES) $('nivel').add(new Option(G.NIVELES[n].nombre, n));
$('circuito').value = key; $('modo').value = modo; $('nivel').value = nivel;

const botones = FLECHAS.map((f, i) => {
  const b = document.createElement('button');
  b.textContent = f; b.setAttribute('aria-label', DICE[i]); b.addEventListener('click', () => juega(i));
  b.addEventListener('pointerenter', () => resalta(i)); b.addEventListener('pointerleave', () => resalta(-1));
  $('volante').appendChild(b); return b;
});

const maquina = () => modo === 'ia' && s.turno === 1;
const puedo = () => !s.fin && !maquina();

function empieza(){
  espera++; s = G.inicial(key, modo === 'solo' ? 1 : 2);
  previas = []; ayudas = false; consejo = -1; verPerfecta = false; nuevoRecord = false;
  pinta();
}
function juega(i){
  if (!puedo()) return;
  const n = G.mueve(s, i % 3 - 1, ((i / 3) | 0) - 1);
  if (n === s) return;
  previas.push(s); s = n; consejo = -1; acaba(); pinta(); sigue();
}
function sigue(){
  if (s.fin || !maquina()) return;
  const t = ++espera;
  setTimeout(() => {
    if (t !== espera) return;
    const o = G.elige(s, nivel); s = G.mueve(s, o.ax, o.ay); pinta(); sigue();
  }, 380);
}
function acaba(){
  if (!s.fin || modo !== 'solo' || ayudas) return;
  const m = datos.mejor[key];
  if (!m || s.ronda < m){ nuevoRecord = true; datos.mejor[key] = s.ronda; guarda(); }
}

// ---------- textos ----------
function velocidad(c){
  const p = [];
  if (c.vy) p.push(Math.abs(c.vy) + (c.vy < 0 ? ' ↑' : ' ↓'));
  if (c.vx) p.push(Math.abs(c.vx) + (c.vx < 0 ? ' ←' : ' →'));
  return p.length ? 'velocidad ' + p.join(' y ') : 'parado';
}
function texto(){
  const P = G.pista(key), nombre = (i) => '<b class="c' + i + '">' + (modo === 'ia' ? (i ? 'La máquina' : 'Tú') : NOMBRES[i]) + '</b>';
  const mejor = datos.mejor[key];
  if (s.fin && modo === 'solo'){
    const e = G.estrellas(s.ronda, P.par);
    return '🏁 <b>¡Meta en ' + s.ronda + ' turnos!</b> ' + '⭐'.repeat(e) + '<br><span class="lab">' +
      (s.ronda <= P.par ? 'Es imposible hacerlo en menos. ¡Vuelta perfecta!' : 'Lo mínimo posible son ' + P.par + '.') +
      (ayudas ? ' Con pistas o deshacer no cuenta como récord.' : nuevoRecord ? ' ¡Tu mejor marca!' : ' Tu mejor marca: ' + mejor + '.') + '</span>';
  }
  if (s.fin){
    const w = G.ganador(s);
    const [a, b] = s.coches;
    return (w === null ? '🏁 <b>¡Empate!</b>' : '🏁 ' + nombre(w) + (modo === 'ia' && !w ? ' ganas' : ' gana') + ' 🏆') + '<br><span class="lab">En ' + s.ronda + ' turnos' +
      (a.meta && b.meta ? (w === null ? ', a la vez.' : ', por milímetros: los dos cruzaron en la misma ronda.') : '. Lo mínimo posible son ' + P.par + '.') + '</span>';
  }
  const c = s.coches[s.turno];
  let r = 'Turno ' + s.ronda + ' · ' + (modo === 'solo' ? '' : nombre(s.turno) + ' · ') + velocidad(c) + '<br>';
  const o = maquina() ? [] : G.opciones(s).filter(m => m.vale);
  if (maquina()) r += '<span class="lab">Conduce la máquina…</span>';
  else if (consejo >= 0) r += '<span class="lab">💡 Lo mejor es: ' + DICE[consejo] + '. Quedan ' + G.faltan(s, s.turno) + ' turnos como mínimo.</span>';
  else if (o.every(m => m.tipo === 'fuera')) r += '<span class="aviso">¡Demasiado rápido! Te sales seguro.</span>';
  else if (o.every(m => m.quedan === Infinity)) r += '<span class="aviso">¡Ya no te da tiempo a frenar!</span>';
  else if (c.salidas && c.camino[c.camino.length - 1][2]) r += '<span class="lab">Te saliste: arrancas desde el borde.</span>';
  else if (s.ronda === 1) r += '<span class="lab">Elige hacia dónde arrancar.' + (modo === 'solo' && mejor ? ' Tu mejor marca: ' + mejor + '.' : '') + '</span>';
  return r;
}

// ---------- dibujo ----------
const svg = $('pista');
function rastro(camino, cls){
  const g = el('g', { class: cls }, svg);
  el('polyline', { class: 'rastro', points: camino.map(p => p[0] + ',' + p[1]).join(' ') }, g);
  for (const p of camino){
    if (p[2] === 'fuera') aspa(p[0], p[1], .32, 'cruz', g);
    else el('circle', { class: 'punto', cx: p[0], cy: p[1], r: .17 }, g);
  }
}
function aspa(x, y, r, cls, g){ el('path', { class: cls, d: `M${x - r} ${y - r}l${2 * r} ${2 * r}M${x + r} ${y - r}l${-2 * r} ${2 * r}` }, g); }
function rayas(P, cls){
  let d = '';
  for (let x = 0; x <= P.w; x++) d += `M${x} -.6V${P.h + .6}`;
  for (let y = 0; y <= P.h; y++) d += `M-.6 ${y}H${P.w + .6}`;
  el('path', { class: 'cuadros ' + cls, d }, svg);
}
function banda(P, cls, extra){
  const g = el('g', { class: cls }, svg), n = P.pts.length;
  for (let i = 0; i < n; i++){ const a = P.pts[i], b = P.pts[(i + 1) % n]; el('path', { d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, 'stroke-width': 2 * a[2] + extra }, g); }
}
let marcas = [];
function resalta(i){ marcas.forEach((m, j) => m && m.classList.toggle('sobre', j === i)); }
function pinta(){
  const P = G.pista(key);
  clear(svg); marcas = [];
  svg.setAttribute('viewBox', `-.6 -.6 ${P.w + 1.2} ${P.h + 1.2}`);
  svg.classList.toggle('activa', puedo());
  rayas(P, ''); banda(P, 'filo', .3); banda(P, 'suelo', 0); rayas(P, 'encima');
  const m = P.meta, lado = 2 * m.w / 12;
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) el('rect', { class: (i + j) % 2 ? 'm1' : 'm0', x: m.x - m.w + i * lado, y: m.y - .25 + j * .25, width: lado, height: .25 }, svg);
  const fx = m.x - m.w + .75; el('path', { class: 'flecha', d: `M${fx} ${m.y - 3}v-1.7m-.45 .5l.45 -.5l.45 .5` }, svg);

  s.coches.forEach((c, i) => rastro(c.camino, 'j' + i));
  if (verPerfecta) rastro(G.perfecta(key), 'perf');
  const ops = G.opciones(s), mio = puedo();
  if (mio){
    const c = s.coches[s.turno], g = el('g', { class: 'j' + s.turno }, svg);
    if (c.vx || c.vy) el('path', { class: 'guia', d: `M${c.x} ${c.y}l${c.vx} ${c.vy}` }, g);
    ops.forEach((o, i) => {
      if (!o.vale) return;
      if (o.tipo === 'fuera') aspa(o.x, o.y, .2, 'opx', g);
      else marcas[i] = el('circle', { class: 'op' + (o.tipo === 'meta' ? ' fin' : '') + (i === consejo ? ' pista' : ''), cx: o.x, cy: o.y, r: .3 }, g);
    });
  }
  s.coches.forEach((c, i) => {
    const giro = c.vx || c.vy ? Math.atan2(c.vy, c.vx) * 180 / Math.PI : -90;
    const g = el('g', { class: 'coche j' + i, transform: `translate(${c.x} ${c.y}) rotate(${giro})` }, svg);
    el('rect', { x: -.55, y: -.33, width: 1.1, height: .66, rx: .2 }, g);
    el('rect', { class: 'luna', x: .06, y: -.2, width: .2, height: .4, rx: .06 }, g);
  });
  botones.forEach((b, i) => {
    const o = ops[i];
    b.disabled = !mio || !o || !o.vale;
    b.className = !mio || !o ? '' : i === consejo ? 'pista' : o.tipo === 'fuera' ? 'mal' : o.tipo === 'meta' ? 'fin' : '';
    b.setAttribute('aria-label', DICE[i] + (mio && o && o.tipo === 'fuera' ? ' (te sales)' : ''));
  });
  $('estado').innerHTML = texto();
  $('bpista').disabled = !mio; $('bdeshacer').disabled = !previas.length;
  $('bpista').hidden = s.fin; $('bperfecta').hidden = !s.fin; $('bperfecta').setAttribute('aria-pressed', String(verPerfecta));
}

// ---------- controles ----------
svg.addEventListener('click', (e) => {              // vale con tocar cerca: se toma el destino más próximo
  if (!puedo()) return;
  const t = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  let mejor = -1, d = 0.95;
  G.opciones(s).forEach((o, i) => { const k = Math.hypot(o.x - t.x, o.y - t.y); if (o.vale && k < d){ d = k; mejor = i; } });
  if (mejor >= 0) juega(mejor);
});
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('select,summary,a')) return;
  const k = e.key.toLowerCase();
  if (!(k in TECLAS) || (k === ' ' && e.target.closest('button'))) return;
  e.preventDefault(); juega(TECLAS[k]);
});
$('bpista').addEventListener('click', () => {
  if (!puedo()) return;
  const o = G.elige(s, 'dificil', () => 0);
  consejo = (o.ay + 1) * 3 + o.ax + 1; ayudas = true; pinta();
});
$('bdeshacer').addEventListener('click', () => { if (!previas.length) return; espera++; s = previas.pop(); consejo = -1; ayudas = true; verPerfecta = false; pinta(); });
$('breiniciar').addEventListener('click', empieza);
$('bperfecta').addEventListener('click', () => { verPerfecta = !verPerfecta; pinta(); });
$('circuito').addEventListener('change', (e) => { key = e.target.value; const u = new URL(location.href); u.searchParams.set('pista', key); history.replaceState(null, '', u); empieza(); });
$('modo').addEventListener('change', (e) => { modo = e.target.value; $('lnivel').hidden = modo !== 'ia'; empieza(); });
$('nivel').addEventListener('change', (e) => { nivel = e.target.value; empieza(); });
empieza();
