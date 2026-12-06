// coloca-123/tarjetas.cjs — imágenes para compartir:
//   - juego/coloca-123/preview.jpg (1200×630, tarjeta del enlace)
//   - estado_coloca_123.png en la raíz (1080×1920, estado de WhatsApp)
//   - estado_coloca_123_maestro.png en la raíz (1080×1920, estado del nivel Maestro con el Maestro 1)
//   - estado_coloca_123_reto.png en la raíz (1080×1920, estado del reto del día; vale para cualquier día: el enlace ?reto abre el de hoy)
// Uso: node juego/coloca-123/tarjetas.cjs   (necesita Playwright; .cjs porque juego/package.json es "type": "module")
// Estados de WhatsApp: arriba tapa el nombre y la hora (~13 %) y abajo el pie (~20 %), así que el contenido va
// entre los 300 y los 1480 px.
const path = require('path');
const { chromium } = require('playwright');

const DIR = __dirname, RAIZ = path.resolve(DIR, '..', '..');
const COL = { 1: '#e63946', 2: '#2f6df0', 3: '#22b35e', 4: '#9b6bff', 5: '#ff8a3d' };
const NIVEL_COL = { facil: '#22b35e', medio: '#2f6df0', dificil: '#ff8a3d', maestro: '#e63946' };

const fuentes = `<link href="https://fonts.googleapis.com/css2?family=Bowlby+One&family=Figtree:wght@600;800;900&display=swap" rel="stylesheet">`;
const titulo = (lineas) => lineas.map(l => `<div class="tl">${[...l].map((ch, i) => `<span style="color:${['#e63946', '#ff8a3d', '#ffc83d', '#22c065', '#4f86ff', '#a77bff'][i % 6]}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('')}</div>`).join('');

// Tablero con pistas. cel = lado de casilla; valores opcionales para enseñar alguna casilla rellena.
function tablero(p, cel, valores = {}, proporcion = 0.7) {
  const n = p.n, pc = Math.round(cel * proporcion);
  const circ = v => v ? `<div class="pcir" style="width:${pc * .88}px;height:${pc * .88}px;font-size:${pc * .56}px;color:${COL[v]};border-color:${COL[v]}">${v}</div>` : '';
  let s = `<div class="tab" style="grid-template-columns:${pc}px repeat(${n},${cel}px) ${pc}px;grid-template-rows:${pc}px repeat(${n},${cel}px) ${pc}px">`;
  for (let i = 0; i < n; i++) {
    s += `<div class="pc" style="grid-row:1;grid-column:${i + 2}">${circ(p.pistas.arriba[i])}</div>`;
    s += `<div class="pc" style="grid-row:${n + 2};grid-column:${i + 2}">${circ(p.pistas.abajo[i])}</div>`;
    s += `<div class="pc" style="grid-row:${i + 2};grid-column:1">${circ(p.pistas.izq[i])}</div>`;
    s += `<div class="pc" style="grid-row:${i + 2};grid-column:${n + 2}">${circ(p.pistas.der[i])}</div>`;
  }
  s += `<div class="rej" style="grid-column:2/span ${n};grid-row:2/span ${n};grid-template-columns:repeat(${n},1fr)">`;
  for (let i = 0; i < n * n; i++) {
    const v = valores[i];
    s += v ? `<div class="c lleno" style="background:linear-gradient(160deg,${COL[v]}cc,${COL[v]});font-size:${cel * .52}px">${v}</div>` : `<div class="c"></div>`;
  }
  return s + '</div></div>';
}

const CSS = `
*{box-sizing:border-box;margin:0}
body{font-family:'Figtree',system-ui,sans-serif;color:#f6f1ff;-webkit-font-smoothing:antialiased}
.lienzo{position:relative;overflow:hidden;background:#14102b;background-image:radial-gradient(rgba(255,255,255,.08) 1.4px,transparent 2px),radial-gradient(1200px 700px at 80% 10%,rgba(155,107,255,.28),transparent 60%),radial-gradient(900px 700px at 10% 90%,rgba(47,109,240,.22),transparent 60%);background-size:30px 30px,auto,auto}
.tl{font-family:'Bowlby One','Arial Black',sans-serif;text-transform:uppercase;line-height:.98;letter-spacing:.01em;white-space:nowrap}
.pill{display:inline-flex;align-items:center;gap:14px;border:2px solid rgba(255,255,255,.22);background:rgba(255,255,255,.07);border-radius:99px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#ffc83d}
.franja{display:flex;border-radius:99px;overflow:hidden}.franja i{flex:1}
.tab{display:grid}
.pc{display:flex;align-items:center;justify-content:center}
.pcir{border-radius:50%;border:5px solid;background:#211b47;display:flex;align-items:center;justify-content:center;font-family:'Bowlby One',sans-serif}
.rej{display:grid;gap:6px;padding:6px;background:#0b0820;border-radius:22px;margin:-6px;box-shadow:0 20px 50px rgba(0,0,0,.45),0 0 0 3px rgba(255,255,255,.12)}
.c{background:#fffdf8;border-radius:12px}
.c.lleno{display:flex;align-items:center;justify-content:center;color:#fff;font-family:'Bowlby One',sans-serif;text-shadow:0 3px 0 rgba(0,0,0,.25)}
.niveles{display:flex;gap:16px;justify-content:center}
.nv{border-radius:22px;border:4px solid;background:rgba(255,255,255,.06);display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;line-height:1.05}
.nv small{font-weight:800;opacity:.85}
.pts{display:flex;gap:6px;margin-top:8px}.pts i{border-radius:50%}
.boton{display:inline-flex;align-items:center;gap:18px;border-radius:99px;font-weight:900;color:#14102b;background:linear-gradient(90deg,#ffc83d,#ff8a3d);box-shadow:0 8px 0 rgba(0,0,0,.25)}
`;

function niveles(escala) {
  const L = [['facil', 'Fácil', '5×5', 1], ['medio', 'Medio', '6×6', 2], ['dificil', 'Difícil', '7×7', 3], ['maestro', 'Maestro', '8×8', 4]];
  return `<div class="niveles">${L.map(([id, nom, tam, p]) => `<div class="nv" style="border-color:${NIVEL_COL[id]};width:${220 * escala}px;height:${128 * escala}px;font-size:${38 * escala}px">
    <span style="color:${NIVEL_COL[id]}">${nom}</span><small style="font-size:${27 * escala}px">${tam}</small>
    <span class="pts">${[1, 2, 3, 4].map(i => `<i style="width:${13 * escala}px;height:${13 * escala}px;background:${NIVEL_COL[id]};opacity:${i <= p ? 1 : .25}"></i>`).join('')}</span></div>`).join('')}</div>`;
}

(async () => {
  const G = await import(path.join(DIR, 'game.js'));
  const orig = G.PUZLES.facil[0];
  const browser = await chromium.launch();

  // ---------- estado 1080×1920 ----------
  const estado = `<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}<style>${CSS}
    .lienzo{width:1080px;height:1920px}
    .zona{position:absolute;left:0;right:0;top:300px;height:1180px;display:flex;flex-direction:column;align-items:center;justify-content:space-between}
  </style></head><body><div class="lienzo"><div class="zona">
    <div class="pill" style="font-size:30px;padding:12px 30px">🧩 El problema del día · 4 niveles</div>
    <div style="text-align:center;font-size:112px">${titulo(['Coloca', '1, 2 y 3'])}</div>
    <div class="franja" style="width:760px;height:12px">${['#e63946', '#ff8a3d', '#ffc83d', '#22c065', '#4f86ff', '#a77bff'].map(c => `<i style="background:${c}"></i>`).join('')}</div>
    ${tablero(orig, 74)}
    ${niveles(1)}
    <div style="font-size:36px;font-weight:800;text-align:center;line-height:1.3;color:#e9e3ff">Reto del día · puzzles infinitos<br>y pistas que te explican el porqué</div>
    <div class="boton" style="font-size:48px;padding:20px 48px">👇 Enlace para jugar 👇</div>
  </div></div></body></html>`;

  // ---------- tarjeta del enlace 1200×630 ----------
  const preview = `<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}<style>${CSS}
    .lienzo{width:1200px;height:630px;display:flex;align-items:center;gap:36px;padding:0 54px}
    .izq{flex:1;display:flex;flex-direction:column;gap:22px;align-items:flex-start}
  </style></head><body><div class="lienzo">
    <div class="izq">
      <div class="pill" style="font-size:20px;padding:8px 20px">🧩 El problema del día</div>
      <div style="font-size:86px">${titulo(['Coloca', '1, 2 y 3'])}</div>
      <div style="font-size:27px;font-weight:800;color:#e9e3ff;line-height:1.3">Cada número una vez por fila y columna.<br>Las pistas dicen cuál se ve primero.</div>
      ${niveles(0.62)}
    </div>
    ${tablero(orig, 70)}
  </div></body></html>`;

  // ---------- estado del nivel Maestro 1080×1920 ----------
  const mae = G.PUZLES.maestro[0];
  const estadoMaestro = `<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}<style>${CSS}
    .lienzo{width:1080px;height:1920px;background:#2a0712;background-image:radial-gradient(rgba(255,255,255,.07) 1.4px,transparent 2px),radial-gradient(1000px 800px at 50% 45%,rgba(230,57,70,.38),transparent 65%),radial-gradient(900px 600px at 90% 5%,rgba(255,138,61,.22),transparent 60%);background-size:30px 30px,auto,auto}
    .pcir{background:#3a0d1b;border-width:4px}
    .rej{box-shadow:0 20px 60px rgba(0,0,0,.55),0 0 0 4px #e63946,0 0 40px rgba(230,57,70,.55)}
    .zona{position:absolute;left:0;right:0;top:300px;height:1180px;display:flex;flex-direction:column;align-items:center;justify-content:space-between}
    .sello{display:inline-flex;align-items:center;gap:16px;background:#e63946;color:#fff;border-radius:18px;padding:10px 26px;font-family:'Bowlby One',sans-serif;font-size:46px;letter-spacing:.03em;box-shadow:0 6px 0 rgba(0,0,0,.3);transform:rotate(-2deg)}
  </style></head><body><div class="lienzo"><div class="zona">
    <div class="pill" style="font-size:30px;padding:12px 30px">🧩 El problema del día · Nivel Maestro</div>
    <div style="text-align:center;font-size:84px">${titulo(['Coloca 1, 2 y 3'])}</div>
    <div class="sello">Nivel Maestro · 8×8</div>
    ${tablero(mae, 70, {}, 0.86)}
    <div style="font-size:40px;font-weight:900;text-align:center;line-height:1.25">Cuatro vacías por fila. ${G.cuentaPistas(mae.pistas)} pistas.<br>Una sola solución. <span style="color:#ffc83d">¿Te atreves?</span></div>
    <div class="boton" style="font-size:48px;padding:20px 48px">👇 Enlace para jugar 👇</div>
  </div></div></body></html>`;

  // ---------- estado del reto del día 1080×1920 ----------
  // El tablero es decorativo: un relleno al azar a medio hacer, que no es ninguno de los puzzles del juego.
  const deco = G.solucionAlAzar(5, 3, G.rng(20261207));
  const verDeco = new Set([0, 2, 6, 8, 11, 13, 17, 19, 21, 24]);   // casillas que se enseñan con su número
  const interrog = new Set([4, 12, 20]);                           // casillas con «?»
  const miniTab = `<div class="mini">${deco.map((v, i) => verDeco.has(i) && v
    ? `<div class="mc lleno" style="background:linear-gradient(160deg,${COL[v]}cc,${COL[v]})">${v}</div>`
    : interrog.has(i) ? `<div class="mc preg">?</div>` : `<div class="mc"></div>`).join('')}</div>`;
  const SEMANA = [['L', 'facil'], ['M', 'medio'], ['X', 'medio'], ['J', 'dificil'], ['V', 'dificil'], ['S', 'maestro'], ['D', 'maestro']];
  const NOM = { facil: 'Fácil', medio: 'Medio', dificil: 'Difícil', maestro: 'Maestro' };
  const estadoReto = `<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}<style>${CSS}
    .lienzo{width:1080px;height:1920px;background:#0b1836;background-image:radial-gradient(rgba(255,255,255,.07) 1.4px,transparent 2px),radial-gradient(900px 700px at 50% 42%,rgba(47,109,240,.40),transparent 65%),radial-gradient(700px 500px at 85% 8%,rgba(255,200,61,.20),transparent 60%),radial-gradient(700px 600px at 10% 95%,rgba(34,192,101,.18),transparent 60%);background-size:30px 30px,auto,auto,auto}
    .zona{position:absolute;left:0;right:0;top:300px;height:1180px;display:flex;flex-direction:column;align-items:center;justify-content:space-between}
    .cal{position:relative;width:560px;background:#fffdf8;border-radius:34px;box-shadow:0 24px 60px rgba(0,0,0,.5);overflow:visible;transform:rotate(-2deg)}
    .cal .cab{height:118px;border-radius:34px 34px 0 0;background:linear-gradient(100deg,#e63946,#ff8a3d 30%,#ffc83d 50%,#22c065 70%,#2f6df0);display:flex;align-items:center;justify-content:center;gap:16px;color:#fff;font-family:'Bowlby One',sans-serif;font-size:54px;text-shadow:0 3px 0 rgba(0,0,0,.25)}
    .cal .anilla{position:absolute;top:-26px;width:26px;height:62px;border-radius:13px;background:#2b2b3a;box-shadow:inset 0 -6px 0 rgba(0,0,0,.35),0 0 0 6px #0b1836}
    .mini{display:grid;grid-template-columns:repeat(5,70px);gap:8px;padding:34px 0 38px;justify-content:center}
    .mc{width:70px;height:70px;border-radius:14px;background:#efe6d6}
    .mc.lleno{display:flex;align-items:center;justify-content:center;color:#fff;font-family:'Bowlby One',sans-serif;font-size:38px;text-shadow:0 3px 0 rgba(0,0,0,.25)}
    .mc.preg{display:flex;align-items:center;justify-content:center;color:#9b6bff;font-family:'Bowlby One',sans-serif;font-size:40px;background:#f1e9ff;border:4px dashed #9b6bff}
    .semana{display:flex;gap:12px}
    .dia{width:124px;border-radius:22px;border:4px solid;background:rgba(255,255,255,.07);display:flex;flex-direction:column;align-items:center;padding:12px 0 12px}
    .dia b{font-family:'Bowlby One',sans-serif;font-size:46px;line-height:1}
    .dia small{font-weight:900;font-size:21px;margin-top:6px}
  </style></head><body><div class="lienzo"><div class="zona">
    <div class="pill" style="font-size:30px;padding:12px 30px">🧩 El problema del día</div>
    <div style="text-align:center;font-size:84px">${titulo(['Coloca 1, 2 y 3'])}</div>
    <div class="cal">
      <span class="anilla" style="left:120px"></span><span class="anilla" style="right:120px"></span>
      <div class="cab">🗓️ Reto del día</div>
      ${miniTab}
    </div>
    <div class="semana">${SEMANA.map(([d, id]) => `<div class="dia" style="border-color:${NIVEL_COL[id]}"><b style="color:${NIVEL_COL[id]}">${d}</b><small style="color:${NIVEL_COL[id]}">${NOM[id]}</small></div>`).join('')}</div>
    <div style="font-size:40px;font-weight:900;text-align:center;line-height:1.25">Un puzzle nuevo cada día,<br>el mismo para todos. <span style="color:#ffc83d">¡No rompas la racha! 🔥</span></div>
    <div class="boton" style="font-size:48px;padding:20px 48px">👇 Enlace para jugar 👇</div>
  </div></div></body></html>`;

  for (const [html, w, hgt, salida, tipo] of [
    [estado, 1080, 1920, path.join(RAIZ, 'estado_coloca_123.png'), 'png'],
    [estadoMaestro, 1080, 1920, path.join(RAIZ, 'estado_coloca_123_maestro.png'), 'png'],
    [estadoReto, 1080, 1920, path.join(RAIZ, 'estado_coloca_123_reto.png'), 'png'],
    [preview, 1200, 630, path.join(DIR, 'preview.jpg'), 'jpeg'],
  ]) {
    const page = await browser.newPage({ viewport: { width: w, height: hgt }, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const fuera = await page.evaluate(() => {   // comprobar la zona segura del estado
      const z = document.querySelector('.zona'); if (!z) return null;
      return [...z.children].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), Math.round(r.left), Math.round(r.right)]; });
    });
    if (fuera) {
      const mal = fuera.filter(([t, b, l, r]) => t < 300 || b > 1480 || l < 0 || r > 1080);
      if (mal.length) throw new Error('El estado se sale de la zona segura: ' + JSON.stringify(mal));
    }
    await page.screenshot({ path: salida, type: tipo, ...(tipo === 'jpeg' ? { quality: 86 } : {}) });
    console.log('escrito', path.relative(RAIZ, salida));
    await page.close();
  }
  await browser.close();
})();
