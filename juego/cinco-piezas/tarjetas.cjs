// cinco-piezas/tarjetas.cjs — imágenes para compartir:
//   - juego/cinco-piezas/preview.jpg (1200×630, tarjeta del enlace)
//   - estado_cinco_piezas.png en la raíz (1080×1920, estado de WhatsApp)
// Uso: node juego/cinco-piezas/tarjetas.cjs   (necesita Playwright; .cjs porque juego/package.json es "type": "module")
// Estados de WhatsApp: arriba tapa el nombre y la hora (~13 %) y abajo el pie (~20 %), así que el contenido va
// entre los 300 y los 1480 px. El script falla si algo se sale.
const path = require('path');
const { chromium } = require('playwright');

const DIR = __dirname, RAIZ = path.resolve(DIR, '..', '..');
const MUROS = ['D1', 'C2', 'B3', 'E4', 'A5'];
const FIJA = { glifo: '♛', k: 'B1' };   // la reina fija de salida (la página la pone igual)
const FICHA = '#2f5bd8';   // todas las piezas del mismo color, como en la página
const PIEZAS = [['♛', 'Reina', FICHA], ['♜', 'Torre', FICHA], ['♝', 'Alfil', FICHA], ['♚', 'Rey', FICHA], ['♞', 'Caballo', FICHA]];

const fuentes = `<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Figtree:wght@600;800;900&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Symbols+2&text=%E2%99%9A%E2%99%9B%E2%99%9C%E2%99%9D%E2%99%9E&display=block" rel="stylesheet">`;

function tablero(cel) {
  let s = `<div class="tab" style="grid-template-columns:${cel * .42}px repeat(5,${cel}px);grid-template-rows:${cel * .42}px repeat(5,${cel}px)"><div></div>`;
  for (const l of 'ABCDE') s += `<div class="co" style="font-size:${cel * .26}px">${l}</div>`;
  s += `<div class="rej" style="grid-column:2/span 5;grid-row:2/span 5">`;
  for (let r = 1; r <= 5; r++) for (const l of 'ABCDE') {
    const k = l + r;
    s += MUROS.includes(k) ? '<div class="c muro"></div>'
      : k === FIJA.k ? `<div class="c"><span class="ficha fija" style="width:${cel * .78}px;height:${cel * .78}px;font-size:${cel * .5}px;background:${FICHA}">${FIJA.glifo}<b style="font-size:${cel * .17}px">🔒</b></span></div>`
      : '<div class="c"></div>';
  }
  s += '</div>';
  for (let r = 1; r <= 5; r++) s += `<div class="co" style="grid-column:1;grid-row:${r + 1};font-size:${cel * .26}px">${r}</div>`;
  return s + '</div>';
}
const fichas = (t, nombres) => `<div class="fichas">${PIEZAS.slice(1).map(([g, n, c]) => `<div class="fi"><span class="ficha" style="width:${t}px;height:${t}px;font-size:${t * .62}px;background:${c}">${g}</span>${nombres ? `<small style="font-size:${t * .3}px">${n}</small>` : ''}</div>`).join('')}</div>`;

const CSS = `
*{box-sizing:border-box;margin:0}
body{font-family:'Figtree',system-ui,sans-serif;color:#1d2340;-webkit-font-smoothing:antialiased}
.lienzo{position:relative;overflow:hidden;background:#f5efe3;background-image:linear-gradient(135deg,transparent 47%,#ebe2d0 47%,#ebe2d0 53%,transparent 53%);background-size:64px 64px}
.pill{display:inline-flex;align-items:center;gap:12px;background:#fffdf8;border:3px solid #e4d8c2;border-radius:99px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#ff7a2f}
.titulo{font-family:'Bricolage Grotesque',sans-serif;font-weight:800;letter-spacing:-.02em;line-height:.95}
.sello{display:inline-block;background:#c8322b;color:#fff;font-weight:900;letter-spacing:.06em;text-transform:uppercase;border-radius:16px;transform:rotate(-2deg);box-shadow:0 6px 0 rgba(0,0,0,.18)}
.tab{display:grid}
.co{display:flex;align-items:center;justify-content:center;font-weight:800;color:#6f6a5e}
.rej{display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(5,1fr);gap:5px;padding:5px;margin:-5px;background:#1d2340;border-radius:22px;box-shadow:0 18px 40px rgba(20,20,50,.25)}
.c{background:#fff;border-radius:13px;display:flex;align-items:center;justify-content:center}
.ficha.fija{position:relative;box-shadow:0 4px 0 rgba(0,0,0,.22),0 0 0 3px #fff,0 0 0 6px #2f5bd8}.ficha.fija b{position:absolute;right:-10%;bottom:-10%;width:42%;height:42%;border-radius:50%;background:#fffdf8;display:flex;align-items:center;justify-content:center;font-family:'Noto Color Emoji',sans-serif;box-shadow:0 1px 3px rgba(0,0,0,.3)}
.c.muro{background:#1d2340;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.06) 0 9px,transparent 9px 18px)}
.fichas{display:flex;gap:22px;justify-content:center}
.fi{display:flex;flex-direction:column;align-items:center;gap:6px;font-weight:800;color:#6f6a5e}
.ficha{border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-family:'Noto Sans Symbols 2',serif;line-height:1;box-shadow:0 6px 0 rgba(0,0,0,.22),inset 0 -6px 0 rgba(0,0,0,.15);text-shadow:0 2px 0 rgba(0,0,0,.2)}
.reglas{background:#fffdf8;border:3px solid #e4d8c2;border-radius:28px;display:flex;flex-direction:column}
.regla{display:flex;align-items:center;gap:18px;font-weight:600}
.regla b{font-weight:900}
.regla .n{flex:0 0 auto;border-radius:50%;border:4px solid #1d2340;display:flex;align-items:center;justify-content:center;font-family:'Bricolage Grotesque',sans-serif;font-weight:800}
.boton{display:inline-flex;align-items:center;gap:18px;border-radius:99px;font-weight:900;color:#fff;background:linear-gradient(90deg,#ff7a2f,#c8322b);box-shadow:0 8px 0 rgba(0,0,0,.2)}
`;

const estado = `<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}<style>${CSS}
  .lienzo{width:1080px;height:1920px}
  .zona{position:absolute;left:0;right:0;top:300px;height:1180px;display:flex;flex-direction:column;align-items:center;justify-content:space-between}
  .reglas{width:900px;padding:20px 30px;gap:12px}
  .regla{font-size:31px;line-height:1.2}
  .regla .n{width:50px;height:50px;font-size:28px}
</style></head><body><div class="lienzo"><div class="zona">
  <div class="pill" style="font-size:28px;padding:10px 30px">♟ El problema del día</div>
  <div class="titulo" style="font-size:122px">Cinco piezas</div>
  <div class="sello" style="font-size:34px;padding:8px 28px">¡Dificultad máxima!</div>
  ${tablero(82)}
  ${fichas(84, false)}
  <div class="reglas">
    <div class="regla"><span class="n">1</span><div>La <b>reina</b> ya está puesta 🔒. <b>Coloca las otras cuatro.</b></div></div>
    <div class="regla"><span class="n">2</span><div>Todas las casillas blancas, <b>ocupadas o atacadas</b>.</div></div>
    <div class="regla"><span class="n">3</span><div><b>Nadie ataca a nadie.</b> Los muros tapan; el caballo salta.</div></div>
  </div>
  <div class="boton" style="font-size:46px;padding:20px 48px">👇 Enlace para jugar 👇</div>
</div></div></body></html>`;

const preview = `<!DOCTYPE html><html><head><meta charset="utf-8">${fuentes}<style>${CSS}
  .lienzo{width:1200px;height:630px;display:flex;align-items:center;gap:40px;padding:0 60px}
  .izq{flex:1;display:flex;flex-direction:column;gap:22px;align-items:flex-start}
  .fichas{gap:14px}
</style></head><body><div class="lienzo">
  <div class="izq">
    <div class="pill" style="font-size:19px;padding:7px 20px">♟ El problema del día</div>
    <div class="titulo" style="font-size:96px">Cinco piezas</div>
    <div class="sello" style="font-size:26px;padding:6px 20px">¡Dificultad máxima!</div>
    <div style="font-size:27px;font-weight:600;line-height:1.3">Que todo quede cubierto y <b style="font-weight:900">nadie se ataque</b>.<br>La reina ya está puesta. Solo hay una manera.</div>
    ${fichas(64, false)}
  </div>
  ${tablero(86)}
</div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1 });

  await page.setViewportSize({ width: 1080, height: 1920 });
  await page.setContent(estado, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const fuera = await page.evaluate(() => [...document.querySelectorAll('.zona > *')]
    .map(e => { const r = e.getBoundingClientRect(); return { t: e.className || e.tagName, top: r.top, bottom: r.bottom }; })
    .filter(r => r.top < 300 || r.bottom > 1480));
  if (fuera.length) { console.error('Se sale de la zona segura:', fuera); process.exit(1); }
  await page.screenshot({ path: path.join(RAIZ, 'estado_cinco_piezas.png') });

  await page.setViewportSize({ width: 1200, height: 630 });
  await page.setContent(preview, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(DIR, 'preview.jpg'), type: 'jpeg', quality: 86 });

  await browser.close();
  console.log('OK: estado_cinco_piezas.png y juego/cinco-piezas/preview.jpg');
})();
