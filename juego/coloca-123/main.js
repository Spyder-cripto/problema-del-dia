// coloca-123/main.js — interfaz de «Coloca 1, 2 y 3». La lógica vive en game.js (probada en test.mjs).
import { NIVELES, nivelDe, PUZLES, lineas, revisa, recuento, pista as pedirPista, genera, retoDelDia } from './game.js?v=20261206a';

const $ = id => document.getElementById(id);
const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const LADOS = ['arriba', 'abajo', 'izq', 'der'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const URL_JUEGO = 'https://spyder-cripto.github.io/problema-del-dia/juego/coloca-123/';

// ---------- título multicolor ----------
{
  const t = $('titulo'), txt = t.textContent; t.textContent = '';
  for (const linea of ['Coloca', '1, 2 y 3']) {
    const d = h('span', 'linea-t');
    for (const ch of linea) { const s = h('span', null, ch); if (ch === ' ') s.style.marginRight = '.08em'; d.appendChild(s); }
    t.appendChild(d);
  }
  t.setAttribute('aria-label', txt);
}

// ---------- almacenamiento ----------
const CLAVE = 'coloca-123-v1';
let datos = { progreso: {}, hechos: {}, dias: [], vivo: false };
try { const d = JSON.parse(localStorage.getItem(CLAVE)); if (d && typeof d === 'object') datos = { ...datos, ...d }; } catch (e) { /* sin almacenamiento */ }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { /* lleno o bloqueado */ } };

// ---------- fechas ----------
const hoyISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fechaBonita = iso => { const [y, m, d] = iso.split('-').map(Number); const f = new Date(y, m - 1, d); return `${DIAS[f.getDay()]} ${d} de ${MESES[m - 1]}`; };
const diaAnterior = iso => { const [y, m, d] = iso.split('-').map(Number); const f = new Date(y, m - 1, d - 1); return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`; };
function racha() {
  const set = new Set(datos.dias || []);
  let dia = hoyISO(); if (!set.has(dia)) dia = diaAnterior(dia);
  let n = 0; while (set.has(dia)) { n++; dia = diaAnterior(dia); }
  return n;
}

// ---------- estado ----------
let modo = null;            // { tipo:'fijo', nivel, num } | { tipo:'dia', fecha } | { tipo:'azar', nivel, semilla }
let puz = null, L = null, lin = [], clave = '';
let tab = [], notas = [], sel = null, notasOn = false;
let hist = [], rehacer = [], pistas = 0, segundos = 0, resuelto = false, vista = false;
let marcas = null;          // resultado de revisa() que se está enseñando
let pistaActual = null;     // pista enseñada (aún sin colocar)
let ultimoNivel = 'facil';
let celdas = [], pcs = {}, teclas = {};

// ---------- trabajador para generar ----------
let worker = null, pedidos = 0;
const esperas = new Map();
try {
  worker = new Worker(new URL('./worker.js?v=20261206a', import.meta.url), { type: 'module' });
  worker.onmessage = e => { const f = esperas.get(e.data.id); if (f) { esperas.delete(e.data.id); f(e.data); } };
  worker.onerror = () => { worker = null; };
} catch (e) { worker = null; }
function generar(nivel, semilla) {
  return new Promise(res => {
    const local = () => setTimeout(() => res(genera(nivel, semilla)), 30);
    if (!worker) return local();
    const id = ++pedidos;
    const t = setTimeout(() => { if (esperas.has(id)) { esperas.delete(id); local(); } }, 20000);
    esperas.set(id, d => { clearTimeout(t); if (d.puz) res(d.puz); else local(); });
    try { worker.postMessage({ id, nivel, semilla }); } catch (e) { esperas.delete(id); clearTimeout(t); local(); }
  });
}
const cache = new Map();

// ---------- cargar un puzle ----------
const claveDe = m => m.tipo === 'fijo' ? `${m.nivel}-${m.num + 1}` : m.tipo === 'dia' ? `dia-${m.fecha}` : `azar-${m.nivel}-${m.semilla}`;

async function cargar(m, { url = true } = {}) {
  modo = m;
  $('generando').hidden = true;
  if (m.tipo !== 'dia') ultimoNivel = m.nivel;
  pintarSelector();
  let p;
  if (m.tipo === 'fijo') p = PUZLES[m.nivel][m.num];
  else {
    const nivel = m.tipo === 'dia' ? retoDelDia(m.fecha).nivel : m.nivel;
    const semilla = m.tipo === 'dia' ? retoDelDia(m.fecha).semilla : m.semilla;
    const k = nivel + ':' + semilla;
    if (cache.has(k)) p = cache.get(k);
    else {
      $('generando').hidden = false;
      $('genTexto').textContent = nivel === 'maestro' || nivel === 'dificil' ? 'Creando un puzzle con una sola solución… (los grandes tardan unos segundos)' : 'Creando un puzzle con una sola solución…';
      p = await generar(nivel, semilla);
      cache.set(k, p);
      if (modo !== m) return;   // el jugador ha cambiado de puzle mientras tanto
      $('generando').hidden = true;
    }
  }
  puz = p; L = nivelDe(NIVELES.find(l => l.n === p.n && l.k === p.k).id);
  lin = lineas(puz.n, puz.pistas);
  clave = claveDe(m);
  const g = datos.progreso[clave];
  tab = g && g.tab && g.tab.length === p.n * p.n ? g.tab.slice() : Array(p.n * p.n).fill(null);
  notas = g && g.notas && g.notas.length === p.n * p.n ? g.notas.slice() : Array(p.n * p.n).fill(0);
  pistas = g ? g.pistas || 0 : 0; segundos = g ? g.t || 0 : 0; vista = !!(g && g.vista);
  hist = []; rehacer = []; sel = null; marcas = null; pistaActual = null;
  resuelto = revisa(puz, tab).resuelto;
  if (url) ponerURL();
  construirTablero();
  construirTeclado();
  pintarSelector();
  pintar();
  mensaje(resuelto ? (vista ? 'Este ya lo has visto resuelto.' : '¡Este ya lo tienes resuelto! 🎉') : '', resuelto ? 'ok' : '');
}

function ponerURL() {
  let q = '';
  if (modo.tipo === 'fijo') q = modo.nivel === 'facil' && modo.num === 0 ? '' : `?nivel=${modo.nivel}&n=${modo.num + 1}`;
  else if (modo.tipo === 'dia') q = '?reto';
  else q = `?nivel=${modo.nivel}&azar=${modo.semilla}`;
  try { history.replaceState(null, '', location.pathname + q); } catch (e) { /* visor sin historial */ }
}

// ---------- selector ----------
function pintarSelector() {
  // reto del día
  const hoy = hoyISO(), r = retoDelDia(hoy), lv = nivelDe(r.nivel);
  const hecho = datos.hechos[`dia-${hoy}`];
  const b = $('btnReto'); b.innerHTML = '';
  b.append(h('span', 'ico', hecho ? '✅' : '🗓️'));
  const tx = h('span', 'txt'); tx.append(h('b', null, 'Reto del día · ' + lv.nombre), h('small', null, `${fechaBonita(hoy)} · ${lv.n}×${lv.n}${hecho ? ' · ¡hecho!' : ' · nuevo cada día'}`));
  b.append(tx);
  const rc = racha(); if (rc) b.append(h('span', 'racha', `🔥 ${rc}`));
  b.classList.toggle('activo', !!modo && modo.tipo === 'dia');
  b.title = rc ? `Racha: ${rc} día${rc > 1 ? 's' : ''} seguidos resolviendo el reto` : 'Un puzzle nuevo cada día, el mismo para todo el mundo';

  // niveles
  const nv = $('niveles'); nv.innerHTML = '';
  for (const l of NIVELES) {
    const bt = h('button', 'nv'); bt.type = 'button'; bt.style.setProperty('--c', l.color);
    bt.setAttribute('role', 'tab');
    const act = modo && modo.tipo !== 'dia' && modo.nivel === l.id;
    bt.classList.toggle('activo', act); bt.setAttribute('aria-selected', act);
    const hechos = PUZLES[l.id].filter((_, i) => datos.hechos[`${l.id}-${i + 1}`]).length;
    bt.append(h('span', null, l.nombre), h('small', null, `${l.n}×${l.n} · 1-${l.k} · ${hechos}/${PUZLES[l.id].length}`));
    const pts = h('span', 'pts'); for (let i = 1; i <= 4; i++) pts.append(h('i', i <= l.puntos ? '' : 'off')); bt.append(pts);
    bt.onclick = () => {
      // el primero sin resolver del nivel
      let num = PUZLES[l.id].findIndex((_, i) => !datos.hechos[`${l.id}-${i + 1}`]); if (num < 0) num = 0;
      cargar({ tipo: 'fijo', nivel: l.id, num });
    };
    nv.append(bt);
  }

  // números del nivel + azar
  const ns = $('nums'); ns.innerHTML = '';
  const nivel = modo && modo.tipo !== 'dia' ? modo.nivel : ultimoNivel;
  PUZLES[nivel].forEach((_, i) => {
    const k = `${nivel}-${i + 1}`, hc = datos.hechos[k];
    const bt = h('button', 'num'); bt.type = 'button';
    bt.append(h('span', null, String(i + 1)));
    if (hc) { bt.classList.add('hecho'); bt.append(h('small', null, hc.estrellas ? '★'.repeat(hc.estrellas) : '✓')); }
    if (modo && modo.tipo === 'fijo' && modo.nivel === nivel && modo.num === i) bt.classList.add('activo');
    bt.setAttribute('aria-label', `${nivelDe(nivel).nombre} ${i + 1}${hc ? ', resuelto' : ''}`);
    bt.onclick = () => cargar({ tipo: 'fijo', nivel, num: i });
    ns.append(bt);
  });
  const az = h('button', 'num azar'); az.type = 'button';
  az.append(h('span', null, '🎲'), h('span', null, modo && modo.tipo === 'azar' ? 'Otro' : 'Al azar'));
  if (modo && modo.tipo === 'azar') az.classList.add('activo');
  az.title = 'Un puzzle nuevo de este nivel, recién creado (y con una sola solución)';
  az.onclick = () => cargar({ tipo: 'azar', nivel, semilla: 1 + Math.floor(Math.random() * 999999) });
  ns.append(az);

  // subtítulo
  const st = $('subtitulo'); st.innerHTML = '';
  if (!modo) return;
  const lvm = nivelDe(modo.tipo === 'dia' ? retoDelDia(modo.fecha).nivel : modo.nivel);
  if (modo.tipo === 'fijo') st.append(document.createTextNode(`${lvm.nombre} ${modo.num + 1}`), h('small', null, modo.nivel === 'facil' && modo.num === 0 ? 'El acertijo original' : `${lvm.n}×${lvm.n} · números del 1 al ${lvm.k} · ${lvm.n - lvm.k} vacías por línea`));
  else if (modo.tipo === 'dia') st.append(document.createTextNode(`Reto del ${fechaBonita(modo.fecha)}`), h('small', null, `${lvm.nombre} · ${lvm.n}×${lvm.n} · el mismo para todo el mundo`));
  else st.append(document.createTextNode(`${lvm.nombre} al azar · nº ${modo.semilla}`), h('small', null, `${lvm.n}×${lvm.n} · recién creado, con una sola solución`));
}

// ---------- tablero ----------
function construirTablero() {
  const tb = $('tablero'); tb.innerHTML = ''; tb.style.setProperty('--n', puz.n);
  celdas = []; pcs = {};
  const n = puz.n;
  const pon = (el, r, c) => { el.style.gridRow = r; el.style.gridColumn = c; tb.append(el); };
  for (const lado of LADOS) {
    for (let i = 0; i < n; i++) {
      const v = puz.pistas[lado][i];
      const d = h('div', 'pc');
      if (v) {
        const s = h('span', 'p' + v, String(v));
        s.setAttribute('aria-label', `Pista ${ {arriba: 'de arriba', abajo: 'de abajo', izq: 'de la izquierda', der: 'de la derecha'}[lado] }: ${v}`);
        d.append(s); pcs[lado + i] = s;
      }
      if (lado === 'arriba') pon(d, 1, i + 2); else if (lado === 'abajo') pon(d, n + 2, i + 2);
      else if (lado === 'izq') pon(d, i + 2, 1); else pon(d, i + 2, n + 2);
    }
  }
  const rj = h('div', 'rejilla');
  for (let i = 0; i < n * n; i++) {
    const b = h('button', 'c'); b.type = 'button';
    b.setAttribute('aria-label', `Fila ${Math.floor(i / n) + 1}, columna ${i % n + 1}`);
    b.onclick = () => { sel = i; pintar(); };
    const nt = h('span', 'notas'); b.append(nt);
    rj.append(b); celdas.push(b);
  }
  tb.append(rj);
}

function construirTeclado() {
  const tc = $('teclado'); tc.innerHTML = ''; teclas = {};
  const fila1 = h('div', 'digitos'), fila2 = h('div', 'herramientas');
  for (let d = 1; d <= puz.k; d++) {
    const b = h('button', 'tecla t' + d, String(d)); b.type = 'button';
    b.append(h('span', 'cuenta'));
    b.onclick = () => poner(d); b.setAttribute('aria-label', 'Número ' + d);
    fila1.append(b); teclas[d] = b;
  }
  const herr = (ico, et, f, aria, cls = '') => {
    const b = h('button', 'herr ' + cls); b.type = 'button';
    b.append(h('span', 'hi', ico), h('span', 'he', et)); b.onclick = f; b.setAttribute('aria-label', aria);
    fila2.append(b); return b;
  };
  teclas[0] = herr('✕', 'Vacía', () => poner(0), 'Marcar casilla vacía', 'vacia');
  teclas[0].append(h('span', 'cuenta'));
  herr('⌫', 'Borrar', borrar, 'Borrar casilla');
  teclas.lapiz = herr('✏️', 'Notas', () => { notasOn = !notasOn; pintar(); }, 'Modo notas', 'lapiz');
  tc.append(fila1, fila2);
}

// ---------- jugadas ----------
const foto = () => ({ tab: tab.slice(), notas: notas.slice() });
function cambia(fn) {
  if (resuelto || !puz) return;
  const antes = foto();
  fn();
  if (antes.tab.join() === tab.join() && antes.notas.join() === notas.join()) return;
  hist.push(antes); if (hist.length > 500) hist.shift();
  rehacer = [];
  trasCambio();
}
function trasCambio() {
  marcas = null; pistaActual = null;
  guardarProgreso();
  const r = revisa(puz, tab);
  if (r.resuelto) { ganar(); return; }
  if (!datos.vivo) mensaje('', '');
  else mensaje(r.malas.size || Object.values(r.pistas).includes('mal') ? 'Ojo: hay algo que no cuadra (en rojo).' : '', 'mal');
  pintar();
}
function poner(v) {
  if (sel == null) { mensaje('Primero toca una casilla del tablero.', 'info'); return; }
  const i = sel;
  if (notasOn && tab[i] != null && !resuelto) { mensaje('Para apuntar notas, primero borra lo que hay en la casilla (⌫).', 'info'); return; }
  cambia(() => {
    if (notasOn) { notas[i] ^= (1 << v); return; }
    if (tab[i] === v) { tab[i] = null; return; }
    tab[i] = v; notas[i] = 0;
    if (v) {   // quitar ese número de las notas de su fila y su columna
      const n = puz.n, r = Math.floor(i / n), c = i % n;
      for (let j = 0; j < n; j++) { notas[r * n + j] &= ~(1 << v); notas[j * n + c] &= ~(1 << v); }
    }
  });
}
function borrar() { if (sel == null) return; const i = sel; cambia(() => { if (tab[i] != null) tab[i] = null; else notas[i] = 0; }); }
function deshacer() { if (!hist.length || resuelto) return; rehacer.push(foto()); const f = hist.pop(); tab = f.tab; notas = f.notas; trasCambio(); }
function rehacerJ() { if (!rehacer.length || resuelto) return; hist.push(foto()); const f = rehacer.pop(); tab = f.tab; notas = f.notas; trasCambio(); }

function guardarProgreso() {
  if (!clave) return;
  datos.progreso[clave] = { tab, notas, pistas, t: segundos, vista };
  // no acumular partidas al azar sin fin
  const azar = Object.keys(datos.progreso).filter(k => k.startsWith('azar-'));
  if (azar.length > 20) delete datos.progreso[azar[0]];
  const dias = Object.keys(datos.progreso).filter(k => k.startsWith('dia-')).sort();
  if (dias.length > 14) delete datos.progreso[dias[0]];
  guardar();
}

// ---------- comprobar, pista, solución ----------
function comprobar() {
  if (!puz || resuelto) return;
  const r = revisa(puz, tab);
  marcas = r; pistaActual = null;
  const malasPistas = Object.values(r.pistas).filter(e => e === 'mal').length;
  const puestos = tab.filter(v => v).length, total = puz.n * puz.k;
  if (r.malas.size || malasPistas) {
    const partes = [];
    if (r.malas.size) partes.push('hay casillas que chocan (números repetidos o demasiadas vacías)');
    if (malasPistas) partes.push(malasPistas === 1 ? 'una pista del borde no se cumple' : `${malasPistas} pistas del borde no se cumplen`);
    mensaje('Hay errores: ' + partes.join(' y ') + '. Los tienes en rojo.', 'mal');
  } else {
    mensaje(`De momento no hay contradicciones. Llevas ${puestos} de ${total} números.`, 'info');
  }
  pintar();
}

function darPista() {
  if (!puz || resuelto) return;
  if (pistaActual) { colocarPista(); return; }
  const p = pedirPista(puz, tab);
  if (p.tipo === 'nada') return;
  pistas++; guardarProgreso();
  pistaActual = p; marcas = null; sel = p.i;
  const caja = $('mensaje'); caja.className = 'mensaje pista'; caja.innerHTML = '';
  caja.append(h('span', null, (p.tipo === 'error' ? '🔎 ' : '💡 ') + p.texto));
  const fb = h('div', 'fila-b');
  if (p.tipo === 'error') {
    const b = h('button', null, '⌫ Borrarla'); b.onclick = () => { const i = p.i; pistaActual = null; cambia(() => { tab[i] = null; }); }; fb.append(b);
  } else {
    const b = h('button', null, '✔ Colocar ' + (p.v ? 'el ' + p.v : 'la vacía')); b.onclick = colocarPista; fb.append(b);
  }
  const c = h('button', 'sec2', 'Cerrar'); c.onclick = () => { pistaActual = null; mensaje('', ''); pintar(); }; fb.append(c);
  caja.append(fb);
  pintar();
}
function colocarPista() {
  const p = pistaActual; if (!p) return;
  pistaActual = null;
  if (p.tipo === 'error') { cambia(() => { tab[p.i] = null; }); return; }
  sel = p.i;
  cambia(() => { tab[p.i] = p.v; notas[p.i] = 0; });
}

function verSolucion() {
  if (!puz || resuelto) return;
  dialogo([h('h2', null, '¿Ver la solución?'), h('p', null, 'Se rellenará el tablero y este puzzle no contará como resuelto. Si prefieres, prueba antes con 💡 Pista: te explica el siguiente paso.')], [
    ['Seguir pensando', 'verde', cerrarDialogo],
    ['Ver solución', 'rojo', () => {
      cerrarDialogo();
      hist.push(foto());
      tab = puz.sol.slice(); vista = true; resuelto = true; marcas = null; pistaActual = null;
      guardarProgreso(); pintar();
      mensaje('Esta es la solución. Puedes deshacer para volver a tu tablero, o probar otro puzzle.', 'info');
    }],
  ]);
}

function reiniciar() {
  if (!puz) return;
  dialogo([h('h2', null, '¿Empezar de nuevo?'), h('p', null, 'Se borra el tablero, las notas, el tiempo y las pistas de este puzzle.')], [
    ['Cancelar', 'gris', cerrarDialogo],
    ['Empezar de nuevo', 'rojo', () => {
      cerrarDialogo();
      tab = Array(puz.n * puz.n).fill(null); notas = Array(puz.n * puz.n).fill(0);
      hist = []; rehacer = []; pistas = 0; segundos = 0; resuelto = false; vista = false; marcas = null; pistaActual = null; sel = null;
      guardarProgreso(); pintar(); mensaje('', '');
    }],
  ]);
}

// ---------- victoria ----------
const estrellasDe = p => p === 0 ? 3 : p <= 2 ? 2 : 1;
const reloj = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function nombrePuzle() {
  if (modo.tipo === 'fijo') return `${nivelDe(modo.nivel).nombre} ${modo.num + 1}`;
  if (modo.tipo === 'dia') return `Reto del día (${nivelDe(retoDelDia(modo.fecha).nivel).nombre}, ${modo.fecha.split('-').reverse().join('-')})`;
  return `${nivelDe(modo.nivel).nombre} al azar nº ${modo.semilla}`;
}
function ganar() {
  resuelto = true; marcas = null; pistaActual = null; sel = null;
  const est = vista ? 0 : estrellasDe(pistas);
  const previo = datos.hechos[clave];
  const nuevoRecord = !previo || !previo.tiempo || segundos < previo.tiempo;
  if (!vista) {
    datos.hechos[clave] = { estrellas: Math.max(est, previo ? previo.estrellas || 0 : 0), tiempo: previo && previo.tiempo ? Math.min(previo.tiempo, segundos) : segundos };
    if (modo.tipo === 'dia' && modo.fecha === hoyISO()) { datos.dias = [...new Set([...(datos.dias || []), modo.fecha])].slice(-400); }
  }
  guardarProgreso();
  pintar(); pintarSelector();
  // ola de colores
  celdas.forEach((c, i) => { c.style.setProperty('--retardo', ((Math.floor(i / puz.n) + i % puz.n) * 0.05) + 's'); c.classList.add('gana'); });
  confeti();
  mensaje('¡Resuelto! 🎉', 'ok');
  const cuerpo = [h('h2', null, '¡Resuelto!')];
  const e = h('div', 'estrellas'); for (let i = 1; i <= 3; i++) { const s = h('span', i <= est ? '' : 'apagada', '⭐'); e.append(s); } cuerpo.push(e);
  cuerpo.push(h('p', null, `${nombrePuzle()} en ${reloj(segundos)}${pistas ? `, con ${pistas} pista${pistas > 1 ? 's' : ''}` : ', sin pistas'}.`));
  if (previo && previo.tiempo && !nuevoRecord) cuerpo.push(h('p', null, `Tu mejor tiempo aquí: ${reloj(previo.tiempo)}.`));
  else if (previo && previo.tiempo) cuerpo.push(h('p', null, '🏅 ¡Nuevo récord personal!'));
  if (modo.tipo === 'dia') { const rc = racha(); if (rc > 1) cuerpo.push(h('p', null, `🔥 Racha de ${rc} días seguidos.`)); }
  const sig = siguiente();
  const botones = [['🔗 Compartir', '', compartir]];
  if (sig) botones.push([sig.texto, 'verde', () => { cerrarDialogo(); cargar(sig.modo); }]);
  botones.push(['Cerrar', 'gris', cerrarDialogo]);
  setTimeout(() => dialogo(cuerpo, botones), 650);
}
function siguiente() {
  if (modo.tipo === 'fijo') {
    const lista = PUZLES[modo.nivel];
    if (modo.num + 1 < lista.length) return { texto: `Siguiente: ${nivelDe(modo.nivel).nombre} ${modo.num + 2} →`, modo: { tipo: 'fijo', nivel: modo.nivel, num: modo.num + 1 } };
    const i = NIVELES.findIndex(l => l.id === modo.nivel);
    if (i + 1 < NIVELES.length) return { texto: `¡A por el nivel ${NIVELES[i + 1].nombre}! →`, modo: { tipo: 'fijo', nivel: NIVELES[i + 1].id, num: 0 } };
    return { texto: '🎲 Uno Maestro al azar', modo: { tipo: 'azar', nivel: 'maestro', semilla: 1 + Math.floor(Math.random() * 999999) } };
  }
  const nivel = modo.tipo === 'dia' ? retoDelDia(modo.fecha).nivel : modo.nivel;
  return { texto: '🎲 Otro al azar', modo: { tipo: 'azar', nivel, semilla: 1 + Math.floor(Math.random() * 999999) } };
}

async function compartir() {
  const base = URL_JUEGO + (modo.tipo === 'fijo' ? (modo.nivel === 'facil' && modo.num === 0 ? '' : `?nivel=${modo.nivel}&n=${modo.num + 1}`) : modo.tipo === 'dia' ? '?reto' : `?nivel=${modo.nivel}&azar=${modo.semilla}`);
  const hc = datos.hechos[clave];
  const lv = nivelDe(modo.tipo === 'dia' ? retoDelDia(modo.fecha).nivel : modo.nivel);
  const colores = ['🟥', '🟦', '🟩', '🟪', '🟧'].slice(0, lv.k).join('');
  const texto = hc && resuelto && !vista
    ? `🧩 Coloca 1, 2 y 3 · ${nombrePuzle()}\n${'⭐'.repeat(hc.estrellas || 1)} en ${reloj(segundos)} ${colores}\n¿Lo sacas tú?`
    : `🧩 Coloca 1, 2 y 3 · ${nombrePuzle()} ${colores}\n¿Lo sacas tú?`;
  try {
    if (navigator.share) { await navigator.share({ title: 'Coloca 1, 2 y 3', text: texto, url: base }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(texto + '\n' + base); mensaje('📋 Copiado: pégalo donde quieras.', 'ok'); }
  catch (e) { mensaje('Enlace: ' + base, 'info'); }
}

// ---------- confeti ----------
function confeti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const capa = h('div', 'confeti'); document.body.append(capa);
  const cols = ['#e63946', '#ff8a3d', '#f2b41b', '#22b35e', '#2f6df0', '#9b6bff'];
  for (let i = 0; i < 90; i++) {
    const c = h('i'); c.style.left = Math.random() * 100 + 'vw'; c.style.background = cols[i % cols.length];
    c.style.animationDelay = Math.random() * 0.8 + 's'; c.style.animationDuration = 2.2 + Math.random() * 1.4 + 's';
    if (i % 3 === 0) c.style.borderRadius = '50%';
    capa.append(c);
  }
  setTimeout(() => capa.remove(), 4800);
}

// ---------- diálogo ----------
let focoPrevio = null;
function dialogo(cuerpo, botones) {
  const caja = $('caja'); caja.innerHTML = '';
  cuerpo.forEach(e => caja.append(e));
  caja.querySelector('h2').id = 'cajaTitulo';
  const fb = h('div', 'botones');
  botones.forEach(([t, cls, f]) => { const b = h('button', cls, t); b.type = 'button'; b.onclick = f; fb.append(b); });
  caja.append(fb);
  focoPrevio = document.activeElement;
  $('capa').hidden = false;
  fb.querySelector('button').focus();
}
function cerrarDialogo() { $('capa').hidden = true; if (focoPrevio && focoPrevio.focus) focoPrevio.focus(); }
$('capa').addEventListener('click', e => { if (e.target.id === 'capa') cerrarDialogo(); });

// ---------- pintar ----------
function mensaje(t, cls) { const m = $('mensaje'); m.textContent = t; m.className = 'mensaje' + (t && cls ? ' ' + cls : ''); }

function pintar() {
  if (!puz) return;
  const n = puz.n;
  const vivo = datos.vivo && !resuelto;
  const r = vivo ? revisa(puz, tab) : marcas;
  const sr = sel == null ? -1 : Math.floor(sel / n), sc = sel == null ? -1 : sel % n;
  const vSel = sel == null ? null : tab[sel];
  const lineaPista = pistaActual && pistaActual.linea != null ? new Set(lin[pistaActual.linea].celdas) : null;
  celdas.forEach((b, i) => {
    const v = tab[i];
    if (v == null) b.removeAttribute('data-v'); else b.dataset.v = v;
    let txt = b.querySelector('.num-v');
    if (!txt) { txt = h('span', 'num-v'); b.prepend(txt); }
    txt.textContent = v ? String(v) : '';
    const nt = b.querySelector('.notas'); nt.innerHTML = '';
    if (v == null && notas[i]) for (const d of [1, 2, 3, 4, 5, 0]) if (notas[i] & (1 << d)) nt.append(h('i', 'n' + d, d ? String(d) : '✕'));
    b.classList.toggle('sel', i === sel);
    b.classList.toggle('linea', sel != null && i !== sel && (Math.floor(i / n) === sr || i % n === sc));
    b.classList.toggle('mismo', vSel != null && vSel !== 0 && v === vSel && i !== sel);
    b.classList.toggle('mal', !!(r && r.malas.has(i)));
    b.classList.toggle('pista', !!(pistaActual && pistaActual.i === i));
    b.classList.toggle('supuesta', !!(pistaActual && pistaActual.supuesta === i && pistaActual.i !== i));
    b.classList.toggle('pista-linea', !!(lineaPista && lineaPista.has(i) && pistaActual.i !== i));
    if (!resuelto) b.classList.remove('gana');
    b.setAttribute('aria-label', `Fila ${Math.floor(i / n) + 1}, columna ${i % n + 1}: ${v == null ? 'sin rellenar' : v === 0 ? 'vacía' : v}`);
  });
  for (const [k, s] of Object.entries(pcs)) {
    const e = r ? r.pistas[k] : null;
    s.classList.toggle('ok', e === 'ok' || (resuelto && !!s.textContent));
    s.classList.toggle('mal', e === 'mal');
    const lado = k.replace(/\d+$/, ''), idx = +k.match(/\d+$/)[0];
    const marcada = pistaActual && pistaActual.lado && pistaActual.linea != null &&
      lin[pistaActual.linea].tipo === (lado === 'izq' || lado === 'der' ? 'fila' : 'col') && lin[pistaActual.linea].idx === idx && pistaActual.lado === lado;
    s.classList.toggle('marcada', !!marcada);
  }
  // teclado
  const cnt = recuento(puz, tab);
  const vacias = tab.filter(v => v === 0).length;
  for (let d = 1; d <= puz.k; d++) {
    const t = teclas[d]; if (!t) continue;
    const c = t.querySelector('.cuenta'); c.textContent = `${cnt[d]}/${n}`;
    c.className = 'cuenta' + (cnt[d] === n ? ' llena' : cnt[d] > n ? ' pasa' : '');
    t.classList.toggle('completo', cnt[d] === n);
  }
  if (teclas[0]) teclas[0].querySelector('.cuenta').textContent = `${vacias}/${n * (n - puz.k)}`;
  if (teclas.lapiz) { teclas.lapiz.classList.toggle('on', notasOn); teclas.lapiz.setAttribute('aria-pressed', notasOn); }
  document.body.classList.toggle('modo-notas', notasOn);
  $('btnDeshacer').disabled = !hist.length || (resuelto && !vista);
  $('btnRehacer').disabled = !rehacer.length || resuelto;
  $('btnComprobar').disabled = resuelto;
  $('btnPista').disabled = resuelto;
  $('btnPista').lastChild.nodeValue = pistaActual ? 'Colocar' : 'Pista';
  $('btnSolucion').disabled = resuelto;
  pintarDatos();
}
function pintarDatos() {
  const d = $('datos'); d.innerHTML = '';
  const dato = (t, v) => { const e = h('span', 'dato'); e.append(document.createTextNode(t + ' '), h('b', null, v)); d.append(e); };
  dato('⏱', reloj(segundos));
  dato('💡', String(pistas));
  dato('', vista ? 'solución vista' : resuelto ? '⭐'.repeat(estrellasDe(pistas)) : '⭐'.repeat(estrellasDe(pistas)) + ' en juego');
  const hc = datos.hechos[clave];
  if (hc && hc.tiempo) dato('🏅', reloj(hc.tiempo));
}

// ---------- reloj ----------
setInterval(() => {
  if (!puz || resuelto || document.hidden || !$('capa').hidden || !$('generando').hidden) return;
  segundos++;
  if (segundos % 5 === 0) guardarProgreso();
  pintarDatos();
}, 1000);

// ---------- botones y teclado ----------
$('btnDeshacer').onclick = () => {
  if (resuelto && vista) {   // volver de «ver solución» al tablero propio
    const f = hist.pop(); if (!f) return; tab = f.tab; notas = f.notas; resuelto = false; trasCambio(); return;
  }
  deshacer();
};
$('btnRehacer').onclick = rehacerJ;
$('btnComprobar').onclick = comprobar;
$('btnPista').onclick = darPista;
$('btnSolucion').onclick = verSolucion;
$('btnReiniciar').onclick = reiniciar;
$('btnCompartir').onclick = compartir;
$('btnReto').onclick = () => cargar({ tipo: 'dia', fecha: hoyISO() });
$('chkVivo').checked = !!datos.vivo;
$('chkVivo').onchange = e => { datos.vivo = e.target.checked; guardar(); marcas = null; pintar(); };

document.addEventListener('keydown', e => {
  if (!$('capa').hidden) { if (e.key === 'Escape') cerrarDialogo(); return; }
  if (!puz || e.altKey) return;
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); e.shiftKey ? rehacerJ() : $('btnDeshacer').click(); return; }
  if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); rehacerJ(); return; }
  if (e.ctrlKey || e.metaKey) return;
  if (/^[1-9]$/.test(k) && +k <= puz.k) { e.preventDefault(); poner(+k); return; }
  if (k === 'x' || k === '0' || k === ' ') { e.preventDefault(); poner(0); return; }
  if (k === 'backspace' || k === 'delete') { e.preventDefault(); borrar(); return; }
  if (k === 'n') { notasOn = !notasOn; pintar(); return; }
  if (k === 'h') { darPista(); return; }
  const mv = { arrowup: [-1, 0], arrowdown: [1, 0], arrowleft: [0, -1], arrowright: [0, 1] }[k];
  if (mv) {
    e.preventDefault();
    const n = puz.n; const r0 = sel == null ? 0 : Math.floor(sel / n), c0 = sel == null ? 0 : sel % n;
    sel = sel == null ? 0 : ((r0 + mv[0] + n) % n) * n + (c0 + mv[1] + n) % n;
    pintar(); celdas[sel].focus({ preventScroll: true });
  }
});

// ---------- leyenda de niveles ----------
{
  const ln = $('leyendaNiveles');
  for (const l of NIVELES) {
    const d = h('div'); d.style.setProperty('--c', l.color);
    const extra = { facil: 'Para empezar; se sale razonando línea a línea.', medio: 'Menos pistas; hay que cruzar filas y columnas.', dificil: 'Alguna vez hay que suponer y ver que algo no encaja.', maestro: 'Cuatro vacías por línea y muy pocas pistas: muchas suposiciones encadenadas.' }[l.id];
    d.append(h('b', null, l.nombre), h('span', null, `${l.n}×${l.n}, números del 1 al ${l.k}, ${l.n - l.k} vacías por línea. ${extra}`));
    ln.append(d);
  }
}

// ---------- arranque ----------
{
  const q = new URLSearchParams(location.search);
  const nivel = NIVELES.some(l => l.id === q.get('nivel')) ? q.get('nivel') : 'facil';
  if (q.has('reto')) cargar({ tipo: 'dia', fecha: hoyISO() });
  else if (q.has('azar') && +q.get('azar') > 0) cargar({ tipo: 'azar', nivel, semilla: Math.floor(+q.get('azar')) });
  else {
    const n = Math.min(PUZLES[nivel].length, Math.max(1, parseInt(q.get('n') || '1', 10) || 1)) - 1;
    cargar({ tipo: 'fijo', nivel, num: n }, { url: false });
  }
}
