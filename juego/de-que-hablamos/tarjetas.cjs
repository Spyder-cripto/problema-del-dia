// Genera estado_de_que_hablamos.png (raíz, 1080×1920) con el reto 1.
// Uso: node juego/de-que-hablamos/tarjetas.cjs
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const BANDERAS = [['lu', 5], ['ch', 3], ['es', 2], ['de', 2], ['mc', 1]];
const svg = c => 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(__dirname, 'banderas', c + '.svg')).toString('base64');
const html = `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;background:radial-gradient(circle at 50% 0,#0f7f86,#0b2545 75%);color:#fff;font:700 42px/1.3 system-ui,sans-serif;text-align:center}
#c{position:absolute;top:300px;left:70px;right:70px}
.e{color:#ffc93c;font-size:52px;letter-spacing:14px;line-height:1}
h1{font:800 104px/1.05 Georgia,serif;color:#ffd54f;margin:16px 0 26px}
ul{list-style:none;padding:26px 0;width:560px;margin:0 auto 28px;background:#fff;border-radius:36px}
li{display:flex;align-items:center;justify-content:space-between;padding:9px 90px}
img{width:148px;height:111px;border-radius:10px;box-shadow:0 0 0 2px #0003}
li b{font:800 92px/1 Georgia,serif;color:#6d28d9}
.b{display:inline-block;margin-top:26px;background:#d81b60;border-radius:28px;padding:18px 44px;font-size:46px;font-weight:800}
</style><div id="c"><div class="e">★★★★★</div><h1>¿De qué hablamos?</h1>
<ul>${BANDERAS.map(([c, n]) => `<li><img src="${svg(c)}"><b>${n}</b></li>`).join('')}</ul>
<p>¿Te atascas? Pregunta.<br>Solo te diremos <span style="color:#ffd54f">sí</span> o <span style="color:#ffd54f">no</span>.</p>
<div class="b">👇 Enlace para jugar 👇</div></div>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  const f = await p.evaluate(() => document.getElementById('c').getBoundingClientRect().bottom);
  console.log('fondo del contenido:', f);
  if (f > 1480) throw new Error('El contenido se sale de la zona segura de WhatsApp');
  await p.screenshot({ path: path.join(__dirname, '../../estado_de_que_hablamos.png') });
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
