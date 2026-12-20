"""Genera la web del conjunto «Puntos y Cajas: problemas» en el estilo de los
retos del hub. Lee ../solver/problemas.json (ya verificado) y escribe en
C:/Proyectos/problema-del-dia/juego/puntos-y-cajas-problemas/."""
import html, json, os, shutil, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'solver'))
from tablero import Tablero
from teoria import SECCIONES, ETIQ, FUENTE
import figuras

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = r'C:/Proyectos/problema-del-dia/juego/puntos-y-cajas-problemas'
URL = 'https://spyder-cripto.github.io/problema-del-dia/juego/puntos-y-cajas-problemas/'
P = json.load(open(os.path.join(AQUI, '..', 'solver', 'problemas.json'), encoding='utf-8'))
VERSION_OG = 1

FONDO = 'linear-gradient(160deg,#ffd1e3,#ffe0b8 18%,#fff3a6 34%,#c9f5b0 50%,#b5ecff 68%,#d9c8ff 84%,#ffd1f0)'
CSS = '''*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:%s;color:#1f2a44;font:17px/1.5 system-ui,sans-serif}
main{max-width:560px;margin:0 auto;padding:24px 14px 48px;text-align:center}
h1{font:800 2.6rem/1.05 Georgia,serif;color:#6d28d9;margin:8px 0 16px}
.card{background:#ffffffe6;border-radius:22px;padding:18px 14px;margin-bottom:16px;box-shadow:0 8px 0 #0000000f}
.card p{margin:8px 4px}
button{font:800 1rem system-ui;border:0;border-radius:12px;padding:12px 18px;margin:5px;cursor:pointer;background:#ffcf4d;color:#6b3500}
#ok{background:#d81b60;color:#fff}
#bd{background:#c9f5b0;color:#14532d}
.caja{margin-top:12px;padding:10px 12px;border-radius:12px;background:#e8f1ff;text-align:left}
.caja p{margin:6px 0}
a{color:#4c1d95;font-weight:700}
.teclas{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:12px}
.teclas button{margin:0;padding:12px 0;font-size:1.25rem;background:#ece2ff;color:#4c1d95;touch-action:manipulation}
.teclas #reiniciar{grid-column:span 2;font-size:1rem;background:#ffe9b0;color:#7a3d00}
.teclas #deshacer{grid-column:span 3;font-size:1rem;background:#dce8ff}
.campo{display:flex;align-items:center;gap:10px;margin:8px 0}
.campo label{flex:0 0 auto;font-weight:700;color:#4c1d95;min-width:8.5em;text-align:right}
.campo input{flex:1;min-width:0;font:800 1.4rem system-ui;text-align:center;padding:10px;border:2px solid #8e44ff;border-radius:10px;background:#fff;color:#1f2a44}
.campo input.activo{background:#f8f2ff;box-shadow:0 0 0 3px #d9c8ff}
.opciones{margin:6px 0 10px}
.opciones p{margin:4px 0;font-weight:700;color:#4c1d95}
.opciones button{background:#ece2ff;color:#4c1d95}
.opciones button[aria-pressed="true"]{background:#6d28d9;color:#fff}
.tablero{margin:6px auto 10px;max-width:420px}
.tablero svg{width:100%%;height:auto;display:block;touch-action:manipulation}
.libre{stroke:#c9b8f2;stroke-width:3;stroke-dasharray:2 7;stroke-linecap:round}
.toque{stroke:transparent;stroke-width:24;stroke-linecap:round;cursor:pointer;outline:none}
.toque:hover+.libre,.toque:focus-visible+.libre{stroke:#a78bfa;stroke-dasharray:none}
.libre.sel{stroke:#d81b60;stroke-width:8;stroke-dasharray:none}
.libre.buena{stroke:#16a34a;stroke-width:8;stroke-dasharray:none}
.elegida{min-height:1.5em;color:#9d174d;font-weight:700;font-size:.95rem}
.estrellas{font-size:2rem;color:#e08a00;letter-spacing:4px;margin:-8px 0 12px}
''' % FONDO

ESTRELLAS = lambda n: '★' * n + '☆' * (4 - n)
NIVEL = {1: 'Fácil', 2: 'Media', 3: 'Difícil', 4: 'Muy difícil'}


def cabecera(titulo, desc, url, img, extra_css=''):
    return f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(titulo)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta property="og:title" content="{html.escape(titulo)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}?v={VERSION_OG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<style>
{CSS}{extra_css}</style>
</head>
'''


# ---------------------------------------------------------------- tablero SVG
S, M = 64, 22


def svg_tablero(R, C, bits, numeros=None, dueños=None, interactivo=False, buenas=()):
    tab = Tablero(R, C)
    W, H = 2 * M + C * S, 2 * M + R * S
    out = [f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" role="img" '
           f'aria-label="Tablero de {R + 1}×{C + 1} puntos">']
    out.append(f'<rect x="0" y="0" width="{W}" height="{H}" rx="18" fill="#fffdf6"/>')
    if dueños:
        for b, d in enumerate(dueños):
            r, c = divmod(b, C)
            x, y = M + c * S, M + r * S
            fondo, tinta = ('#ffd1e3', '#c2185b') if d == 'A' else ('#c8ecff', '#1565c0')
            out.append(f'<rect x="{x + 4}" y="{y + 4}" width="{S - 8}" height="{S - 8}" rx="8" fill="{fondo}"/>')
            out.append(f'<text x="{x + S / 2}" y="{y + S / 2 + 2}" text-anchor="middle" dominant-baseline="middle" '
                       f'font-family="Georgia,serif" font-weight="800" font-size="30" fill="{tinta}" opacity=".55">{d}</text>')
    for l in range(tab.N):
        (r1, c1), (r2, c2) = tab.extremos(l)
        x1, y1, x2, y2 = M + c1 * S, M + r1 * S, M + c2 * S, M + r2 * S
        if bits[l] == '1':
            out.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#1f2a44" stroke-width="6" stroke-linecap="round"/>')
        else:
            if interactivo:
                desc = f'Línea {"horizontal" if tab.es_h(l) else "vertical"} de la fila {r1 + 1}, columna {c1 + 1}'
                out.append(f'<line class="toque" data-l="{l}" tabindex="0" role="button" aria-label="{desc}" '
                           f'x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/>')
            cls = 'libre buena' if l in buenas else 'libre'
            out.append(f'<line class="{cls}" id="l{l}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"/>')
    if numeros:
        for l, n in numeros.items():
            l = int(l)
            (r1, c1), (r2, c2) = tab.extremos(l)
            x, y = M + (c1 + c2) * S / 2, M + (r1 + r2) * S / 2
            out.append(f'<circle cx="{x}" cy="{y}" r="13" fill="#fff" stroke="#1f2a44" stroke-width="2"/>')
            out.append(f'<text x="{x}" y="{y + 1}" text-anchor="middle" dominant-baseline="middle" '
                       f'font-family="system-ui,sans-serif" font-weight="800" font-size="14" fill="#1f2a44">{n}</text>')
    for r in range(R + 1):
        for c in range(C + 1):
            out.append(f'<circle cx="{M + c * S}" cy="{M + r * S}" r="6.5" fill="#1f2a44"/>')
    out.append('</svg>')
    return ''.join(out)


# ---------------------------------------------------------------- página de problema
def pagina_problema(p, i):
    t = p.get('tablero')
    resp = p['respuesta']
    interactivo = resp['tipo'] in ('linea_num', 'paridad_linea')
    tablero = ''
    if t:
        tablero = '<div class="tablero">' + svg_tablero(t['R'], t['C'], t['bits'], t.get('numeros'), t.get('dueños'),
                                                        interactivo) + '</div>'
        if interactivo:
            tablero += '<div class="elegida" id="elegida" aria-live="polite">Toca una línea del tablero.</div>'
    campos, opciones = '', ''
    if resp['tipo'] in ('num', 'num_opcion', 'linea_num'):
        campos = f'<div class="campo"><label for="c0">{resp["etiqueta"]}</label><input id="c0" inputmode="none" autocomplete="off"></div>'
    elif resp['tipo'] == 'num2':
        campos = ''.join(f'<div class="campo"><label for="c{k}">{e}</label><input id="c{k}" inputmode="none" autocomplete="off"></div>'
                         for k, e in enumerate(resp['etiquetas']))
    if resp['tipo'] == 'num_opcion':
        opciones = (f'<div class="opciones" id="opc"><p>{resp["pregunta_opcion"]}</p>' +
                    ''.join(f'<button type="button" aria-pressed="false">{o}</button>' for o in resp['opciones']) + '</div>')
    if resp['tipo'] == 'paridad_linea':
        opciones = ('<div class="opciones" id="opc"><p>¿Cuántas cadenas largas te conviene que haya?</p>'
                    '<button type="button" aria-pressed="false">Par</button><button type="button" aria-pressed="false">Impar</button></div>')
    teclas = '<div class="teclas" id="teclas"></div>' if campos else ''
    n = len(p['pistas'])
    pistas = ''.join(f'<div class="caja" id="p{k + 1}" hidden><b>Pista {k + 1}.</b> {h}</div>' for k, h in enumerate(p['pistas']))
    cfg = dict(tipo=resp['tipo'], num=resp.get('num'), opcion=resp.get('opcion'), paridad=resp.get('paridad'),
               lineas=resp.get('lineas'), npistas=n)
    sig = P[i + 1] if i + 1 < len(P) else None
    ant = P[i - 1] if i > 0 else None
    nav = []
    if ant:
        nav.append(f'<a href="../{ant["id"]}/">← {html.escape(ant["titulo"])}</a>')
    if sig:
        nav.append(f'<a href="../{sig["id"]}/">{html.escape(sig["titulo"])} →</a>')
    desc = f'Problema de Puntos y Cajas ({NIVEL[p["estrellas"]].lower()}), con pistas y solución.'
    return cabecera(p['titulo'], desc, URL + p['id'] + '/', URL + 'preview.jpg') + f'''<body>
<main>
<p style="margin:0;font-weight:800;color:#e08a00;letter-spacing:2px;font-size:.85rem">PUNTOS Y CAJAS · PROBLEMA {i + 1}</p>
<h1>{html.escape(p["titulo"])}</h1>
<div class="estrellas" role="img" aria-label="Nivel {p["estrellas"]} de 4">{ESTRELLAS(p["estrellas"])}</div>
<div class="card">
{p["enunciado"]}
{tablero}
{opciones}
{campos}
{teclas}
<button id="ok">Comprobar</button><button id="bp">💡 Pista 1 de {n}</button><button id="bd">📐 Ver solución</button>
<div class="caja" id="res" role="status" hidden></div>
{pistas}
<div class="caja" id="demo" hidden>{p["solucion"]}</div>
</div>
<p><a href="../teoria/?r={p["id"]}" style="display:inline-block;background:#6d28d9;color:#fff;border-radius:12px;padding:12px 18px;text-decoration:none">📘 Teoría de este problema</a></p>
<p style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">{" ".join(nav)}</p>
<a href="../">↑ Todos los problemas</a>
</main>
<script>const CFG={json.dumps(cfg, ensure_ascii=False)};</script>
<script src="../comun.js"></script>
</body>
</html>
'''


# ---------------------------------------------------------------- índice
def pagina_indice():
    filas = ''.join(
        f'<a class="r" href="{p["id"]}/"><span>{p["emoji"]}</span><div>{i + 1}. {html.escape(p["titulo"])}<br>'
        f'<small style="color:#e08a00;letter-spacing:2px">{ESTRELLAS(p["estrellas"])}</small></div></a>'
        for i, p in enumerate(P))
    extra = ('h2{color:#6d28d9;margin:22px 0 8px;font-size:1.5rem}'
             '.r{display:flex;align-items:center;gap:12px;background:#ffffffe6;border-radius:16px;padding:14px 16px;margin:8px 0;'
             'text-align:left;font-size:1.15rem;text-decoration:none;box-shadow:0 5px 0 #0000000f}.r span{font-size:1.6rem}'
             '.intro{text-align:left}')
    return cabecera('Puntos y Cajas: problemas', 'Diez problemas de cadenas, control y dobles cruces, de una a cuatro estrellas.',
                    URL, URL + 'preview.jpg', extra) + f'''<body>
<main>
<h1>Puntos y Cajas: problemas</h1>
<div class="card intro">
<p>El juego de los cuadraditos: por turnos se trazan líneas entre puntos vecinos, y quien cierra una casilla se la queda y vuelve a jugar.</p>
<p>Detrás hay mucha teoría: cadenas, control, el doble trato y una identidad sorprendente con los dobles cruces. Estos diez problemas la ponen a prueba. Cada solución está comprobada con un programa que juega perfecto.</p>
</div>
<h2>Problemas</h2>
{filas}
<h2>Para estudiar</h2>
<a class="r" href="teoria/"><span>📘</span><div>Teoría</div></a>
<a class="r" href="lamina_puntos_y_cajas.pdf"><span>📄</span><div>Lámina de teoría (PDF)</div></a>
<a class="r" href="../dots-and-boxes/"><span>🎮</span><div>Jugar a Puntos y Cajas</div></a>
<p style="font-size:.85rem;color:#4b5563;text-align:left">Teoría basada en {FUENTE}</p>
<a href="../">← Juegos</a> · <a href="../../">El problema del día</a>
</main>
</body>
</html>
'''


# ---------------------------------------------------------------- teoría
def pagina_teoria():
    secs = []
    for k, (sid, tit, col, cuerpo, fig) in enumerate(SECCIONES):
        f = getattr(figuras, fig.replace('-', '_'))() if fig else ''
        secs.append(f'<section id="{sid}" style="border-color:{col}"><h2 style="background:{col}">{k + 1}. {tit}</h2>'
                    f'<div>{cuerpo}{f}</div></section>')
    mapa = {p['id']: [p['titulo'], p['teoria']] for p in P}
    extra = ('''main{max-width:1000px;padding:18px 10px 30px;text-align:left}h1{text-align:center;font-size:2rem;margin:6px 0 14px}
.g{columns:300px;column-gap:12px}section{break-inside:avoid;background:#fffffff0;border:3px solid;border-radius:16px;overflow:hidden;margin-bottom:12px;scroll-margin-top:8px}
section h2{margin:0;padding:8px 12px;color:#fff;font-size:1.05rem}section>div{padding:2px 12px 8px}section p{margin:8px 0}
.e{background:#eef2ff;border-radius:10px;padding:8px;text-align:center;font-weight:700}.fig{display:block;margin:8px auto;max-width:100%;height:auto}
.pie{text-align:center}''')
    return cabecera('Teoría de Puntos y Cajas', 'Reglas, cadenas, control, doble trato, dobles cruces y la regla de la cadena larga.',
                    URL + 'teoria/', URL + 'preview.jpg', extra) + f'''<body>
<main>
<h1>Teoría de Puntos y Cajas</h1>
<div class="g">{"".join(secs)}</div>
<p style="font-size:.85rem;color:#4b5563">Fuente: {FUENTE} Todo lo que se afirma aquí está en esa obra o se ha comprobado con un programa.</p>
<p class="pie"><a href="../">← Todos los problemas</a> · <a href="../lamina_puntos_y_cajas.pdf">📄 Lámina en PDF</a></p>
</main>
<script>(()=>{{const M={json.dumps(mapa, ensure_ascii=False)};const r=new URLSearchParams(location.search).get('r');if(!M[r])return;const [n,ids]=M[r];
document.querySelectorAll('section').forEach(s=>{{if(!ids.includes(s.id))s.remove();else{{const h=s.querySelector('h2');h.textContent=h.textContent.replace(/^\\d+\\. /,'')}}}});
document.querySelector('h1').textContent='Teoría: '+n;document.title='Teoría: '+n;
if(ids.length<3){{const g=document.querySelector('.g');g.style.maxWidth='460px';g.style.margin='auto';g.style.columns='1'}}
document.querySelector('.pie').innerHTML='<a href="../'+r+'/">← Volver al problema</a> · <a href="./">Teoría completa</a>'}})()</script>
</body>
</html>
'''


def main():
    os.makedirs(SALIDA, exist_ok=True)
    for i, p in enumerate(P):
        d = os.path.join(SALIDA, p['id'])
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(pagina_problema(p, i))
    os.makedirs(os.path.join(SALIDA, 'teoria'), exist_ok=True)
    open(os.path.join(SALIDA, 'teoria', 'index.html'), 'w', encoding='utf-8').write(pagina_teoria())
    open(os.path.join(SALIDA, 'index.html'), 'w', encoding='utf-8').write(pagina_indice())
    shutil.copy(os.path.join(AQUI, 'comun.js'), os.path.join(SALIDA, 'comun.js'))
    print('escrito en', SALIDA)


if __name__ == '__main__':
    main()
