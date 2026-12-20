// Lógica común de los problemas de Puntos y Cajas. CFG lo define cada página.
(() => {
const $ = i => document.getElementById(i);
const campos = [...document.querySelectorAll('.campo input')];
let activo = campos[0] || null, sel = null, opcion = null, vistas = 0;
const previos = [];
const limpia = () => { $('res').hidden = true; };
const activa = c => { activo = c; campos.forEach(x => x.classList.toggle('activo', x === c)); };
campos.forEach(c => { c.addEventListener('focus', () => activa(c)); c.addEventListener('input', limpia); });
if (activo) activa(activo);

// teclado
if ($('teclas')) {
  const boton = (t, id, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (id) b.id = id; b.onclick = fn; $('teclas').appendChild(b); };
  for (const d of '1234567890') boton(d, '', () => { if (activo && activo.value.length < 4) { previos.push([activo, activo.value]); activo.value += d; limpia(); } });
  boton('↩ Deshacer', 'deshacer', () => { const p = previos.pop(); if (p) { p[0].value = p[1]; activa(p[0]); } else if (activo) activo.value = activo.value.slice(0, -1); limpia(); });
  boton('⟲ Reiniciar', 'reiniciar', () => reiniciar());
}

// opciones (Ana/Blas, Par/Impar)
const opc = $('opc') ? [...$('opc').querySelectorAll('button')] : [];
opc.forEach(b => b.onclick = () => { opcion = b.textContent; opc.forEach(x => x.setAttribute('aria-pressed', x === b)); limpia(); });

// tablero
const elegida = $('elegida');
const marca = l => {
  document.querySelectorAll('.libre.sel').forEach(x => x.classList.remove('sel'));
  sel = l;
  if (l !== null) $('l' + l).classList.add('sel');
  if (elegida) elegida.textContent = l === null ? 'Toca una línea del tablero.' : 'Línea elegida (tócala otra vez para quitarla).';
  limpia();
};
document.querySelectorAll('.toque').forEach(t => {
  const l = +t.dataset.l;
  const f = () => marca(sel === l ? null : l);
  t.addEventListener('click', f);
  t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
});

// pistas y solución
const pistas = () => {
  for (let i = 1; i <= CFG.npistas; i++) $('p' + i).hidden = vistas < i;
  $('bp').textContent = vistas < CFG.npistas ? '💡 Pista ' + (vistas + 1) + ' de ' + CFG.npistas : '🙈 Ocultar pistas';
};
$('bp').onclick = () => { vistas = (vistas + 1) % (CFG.npistas + 1); pistas(); };
const verDemo = v => {
  $('demo').hidden = !v;
  $('bd').textContent = v ? '🙈 Ocultar solución' : '📐 Ver solución';
  (CFG.lineas || []).forEach(l => $('l' + l).classList.toggle('buena', v));
};
$('bd').onclick = () => verDemo($('demo').hidden);

function reiniciar() {
  campos.forEach(c => c.value = ''); previos.length = 0; if (campos[0]) activa(campos[0]);
  opcion = null; opc.forEach(x => x.setAttribute('aria-pressed', 'false'));
  if (elegida) marca(null);
  vistas = 0; pistas(); verDemo(false); limpia();
}

// comprobar
$('ok').onclick = () => {
  const r = $('res'); r.hidden = false;
  const v = campos.map(c => c.value.trim());
  const di = t => { r.textContent = t; };
  const t = CFG.tipo;
  if (t === 'linea_num' || t === 'paridad_linea') {
    if (sel === null) return di('Toca una línea del tablero.');
    if (t === 'paridad_linea' && !opcion) return di('Elige par o impar.');
    if (t === 'linea_num' && v[0] === '') return di('Escribe cuántas casillas te aseguras.');
    const lineaBien = CFG.lineas.includes(sel);
    const otroBien = t === 'linea_num' ? +v[0] === CFG.num : opcion.toLowerCase() === CFG.paridad;
    if (lineaBien && otroBien) return di('🎉 ¡Correcto!');
    if (t === 'paridad_linea') {
      if (!otroBien && !lineaBien) return di('Ni la paridad ni la línea. Inténtalo de nuevo.');
      if (!otroBien) return di('La línea es buena, pero revisa la paridad.');
      return di('La paridad es correcta, pero esa línea no gana. Prueba otra.');
    }
    if (!lineaBien) return di('Esa línea no es la mejor. Prueba otra.');
    return di('La línea es buena, pero el número de casillas no.');
  }
  if (v.some(x => x === '')) return di(campos.length > 1 ? 'Rellena los dos números.' : 'Escribe un número.');
  if (t === 'num') return di(+v[0] === CFG.num ? '🎉 ¡Correcto!' : 'No es ' + v[0] + '. Inténtalo de nuevo.');
  if (t === 'num2') {
    const ok = v.map((x, i) => +x === CFG.num[i]);
    if (ok.every(x => x)) return di('🎉 ¡Correcto!');
    if (ok.some(x => x)) return di('Uno de los dos números es correcto; el otro, no.');
    return di('Ninguno de los dos números es correcto.');
  }
  if (t === 'num_opcion') {
    if (!opcion) return di('Elige también quién jugó el último turno.');
    const a = +v[0] === CFG.num, b = opcion === CFG.opcion;
    if (a && b) return di('🎉 ¡Correcto!');
    if (a) return di('El número de turnos es correcto, pero no quién jugó el último.');
    if (b) return di('Has acertado quién jugó el último turno, pero no el número de turnos.');
    return di('No es correcto. Inténtalo de nuevo.');
  }
};
pistas();
})();
