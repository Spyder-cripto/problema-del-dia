// Portada de juegos: buscador, filtros y «Mi progreso».
// Lee las tarjetas <a class="game"> tal como están: para añadir un juego no hay que tocar este archivo.
// El progreso se guarda solo en el navegador de cada visitante (localStorage).
(function () {
  'use strict';
  var CLAVE = 'pdd-progreso-v1';
  // Tarjetas cuyo tipo no se deduce de la primera palabra de su etiqueta
  var TIPO_A_MANO = { 'hexapawn/': 'juego', 'eleusis/': 'juego', 'suma-15/': 'juego', 'juniper-green/': 'juego' };

  function llano(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function tipoDe(href, etiqueta) {
    if (TIPO_A_MANO[href]) return TIPO_A_MANO[href];
    if (/^Acertijo/.test(etiqueta)) return 'acertijo';
    if (/máquina/i.test(etiqueta.split(' · ')[0])) return 'juego';
    if (/^(Puz|Solitario|Monedas|Números|Problemas|Teoría)/.test(etiqueta)) return 'puzle';
    return 'juego';
  }
  function leer() {
    try {
      var d = JSON.parse(localStorage.getItem(CLAVE)) || {};
      return { probado: d.probado || {}, hecho: d.hecho || {} };
    } catch (e) { return { probado: {}, hecho: {} }; }
  }
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(progreso)); } catch (e) {} }
  function el(tag, clase, texto) {
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto) e.textContent = texto;
    return e;
  }

  var progreso = leer();
  var filtro = { tipo: '', estado: '' };

  var fichas = Array.prototype.map.call(document.querySelectorAll('a.game'), function (a) {
    var href = a.getAttribute('href');
    var nombre = a.querySelector('.gname').textContent;
    var etiqueta = a.querySelector('.gtag').textContent.trim();
    var caja = el('div', 'ficha');
    var boton = el('button', 'hecho');
    boton.type = 'button';
    a.parentNode.insertBefore(caja, a);
    caja.appendChild(a);
    caja.appendChild(boton);
    var f = {
      id: href, caja: caja, boton: boton, nombre: nombre.replace(/[★☆]/g, '').trim(),
      texto: llano(nombre + ' ' + a.querySelector('.ghook').textContent + ' ' + etiqueta),
      tipo: tipoDe(href, etiqueta), estrellas: (nombre.match(/★/g) || []).length
    };
    function probar() { progreso = leer(); progreso.probado[href] = 1; guardar(); pintar(); }
    a.addEventListener('click', probar);
    a.addEventListener('auxclick', function (ev) { if (ev.button === 1) probar(); });
    boton.addEventListener('click', function () {
      progreso = leer();
      if (progreso.hecho[href]) delete progreso.hecho[href]; else progreso.hecho[href] = 1;
      guardar(); pintar();
    });
    return f;
  });

  // ---- barra de herramientas ----
  var barra = el('div', 'card barra');
  var buscar = el('input');
  buscar.type = 'search';
  buscar.id = 'buscar';
  buscar.placeholder = '🔎 Buscar: nim, Gardner…';
  buscar.setAttribute('aria-label', 'Buscar un juego');
  barra.appendChild(buscar);

  function chips(campo, titulo, opciones) {
    var g = el('div', 'grp');
    g.setAttribute('role', 'group');
    g.setAttribute('aria-label', titulo);
    opciones.forEach(function (o) {
      var b = el('button', '', o[1]);
      b.type = 'button';
      b.dataset[campo] = o[0];
      b.setAttribute('aria-pressed', String(filtro[campo] === o[0]));
      b.addEventListener('click', function () {
        filtro[campo] = o[0];
        Array.prototype.forEach.call(g.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        pintar();
      });
      g.appendChild(b);
    });
    barra.appendChild(g);
  }
  chips('tipo', 'Tipo', [['', 'Todo'], ['juego', 'Juegos'], ['puzle', 'Puzles'], ['acertijo', 'Acertijos']]);
  chips('estado', 'Mi progreso', [['', 'Todos'], ['nuevo', 'Sin probar'], ['probado', 'Probados'], ['hecho', 'Hechos']]);

  var estrellas = el('select');
  estrellas.id = 'estrellas';
  estrellas.setAttribute('aria-label', 'Dificultad en estrellas');
  estrellas.appendChild(new Option('Cualquier dificultad', ''));
  [2, 3, 4, 5].forEach(function (n) {
    estrellas.appendChild(new Option('★★★★★'.slice(0, n) + ' de dificultad', String(n)));
  });
  barra.appendChild(estrellas);

  var resumen = el('p', 'resumen');
  var cuenta = el('span');
  var borrar = el('button', 'borrar', 'Borrar mi progreso');
  borrar.type = 'button';
  borrar.addEventListener('click', function () {
    if (!window.confirm('¿Borrar la lista de juegos probados y hechos en este navegador?')) return;
    progreso = { probado: {}, hecho: {} };
    guardar(); pintar();
  });
  resumen.appendChild(cuenta);
  resumen.appendChild(borrar);
  barra.appendChild(resumen);

  var nada = el('p', 'nada', 'No hay ningún juego con esa búsqueda y esos filtros.');
  nada.setAttribute('role', 'status');
  var primera = document.querySelector('h2.sec');
  primera.parentNode.insertBefore(barra, primera);
  primera.parentNode.insertBefore(nada, primera);

  function pintar() {
    var palabras = llano(buscar.value).split(/\s+/).filter(Boolean);
    var visibles = 0, probados = 0, hechos = 0;
    fichas.forEach(function (f) {
      var hecho = !!progreso.hecho[f.id];
      var probado = hecho || !!progreso.probado[f.id];
      if (probado) probados++;
      if (hecho) hechos++;
      var ok = palabras.every(function (p) { return f.texto.indexOf(p) >= 0; }) &&
        (!filtro.tipo || f.tipo === filtro.tipo) &&
        (!estrellas.value || f.estrellas === Number(estrellas.value)) &&
        (!filtro.estado || (filtro.estado === 'nuevo' ? !probado : filtro.estado === 'probado' ? probado : hecho));
      f.caja.hidden = !ok;
      if (ok) visibles++;
      f.caja.classList.toggle('es-probado', probado && !hecho);
      f.caja.classList.toggle('es-hecho', hecho);
      f.boton.textContent = hecho ? '✓ Hecho' : '○ Hecho';
      f.boton.setAttribute('aria-pressed', String(hecho));
      f.boton.setAttribute('aria-label', (hecho ? 'Quitar de hechos: ' : 'Marcar como hecho: ') + f.nombre);
    });
    // una sección sin resultados esconde también su título
    Array.prototype.forEach.call(document.querySelectorAll('h2.sec'), function (h) {
      var rejilla = h.nextElementSibling;
      var vacia = !rejilla.querySelector('.ficha:not([hidden])');
      h.hidden = rejilla.hidden = vacia;
    });
    nada.hidden = visibles > 0;
    cuenta.textContent = (visibles < fichas.length ? 'Se ven ' + visibles + '. ' : '') +
      'Mi progreso: ' + probados + ' de ' + fichas.length + ' probados, ' + hechos + ' hechos.';
    borrar.hidden = probados === 0;
  }

  buscar.addEventListener('input', pintar);
  estrellas.addEventListener('change', pintar);
  // al volver con «atrás» desde un juego, se repinta con lo guardado
  window.addEventListener('pageshow', function () { progreso = leer(); pintar(); });
  pintar();
})();
