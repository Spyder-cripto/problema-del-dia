"""Imagen de estado de WhatsApp (1080x1920) de «La entrega dura» y tarjeta
Open Graph (1200x630) del conjunto. Chrome sin cabecera hace las capturas."""
import json, os, shutil, subprocess, sys
sys.path.insert(0, os.path.dirname(__file__))
from web import svg_tablero, P, SALIDA, FONDO

AQUI = os.path.dirname(os.path.abspath(__file__))
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
F = 'C:/Windows/Fonts/'


def captura(html, png, w, h):
    ruta = os.path.join(AQUI, '_captura.html')
    open(ruta, 'w', encoding='utf-8').write(html)
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--window-size={w},{h}',
                    '--force-device-scale-factor=1', f'--screenshot={png}', '--virtual-time-budget=2000',
                    'file:///' + ruta.replace('\\', '/')], check=True, capture_output=True, timeout=120)
    os.remove(ruta)


def estado():
    p = next(x for x in P if x['id'] == 'la-entrega-dura')
    t = p['tablero']
    svg = svg_tablero(t['R'], t['C'], t['bits'])
    html = f'''<!doctype html><html><head><meta charset="utf-8"><style>
html,body{{margin:0;width:1080px;height:1920px;overflow:hidden}}
body{{background:{FONDO};font-family:system-ui,'Segoe UI',sans-serif;color:#1f2a44;text-align:center}}
.z{{position:absolute;left:0;right:0;top:300px;height:1180px;display:flex;flex-direction:column;align-items:center;justify-content:center}}
.st{{font-size:84px;color:#e08a00;letter-spacing:10px;line-height:1}}
.et{{font-weight:800;color:#8e44ff;letter-spacing:6px;font-size:36px;margin:26px 0 6px}}
h1{{font:800 118px/1.05 Georgia,serif;color:#6d28d9;margin:0 0 26px}}
.tb{{width:640px;background:#ffffffcc;border-radius:36px;padding:18px;box-shadow:0 14px 0 #0000000f}}
.tb svg{{width:100%;height:auto;display:block}}
.q{{font-weight:800;font-size:46px;line-height:1.3;margin-top:34px;color:#2b2a5e}}
.q b{{color:#d81b60}}
</style></head><body><div class="z">
<div class="st">★★★☆</div>
<div class="et">PUNTOS Y CAJAS</div>
<h1>La entrega dura</h1>
<div class="tb">{svg}</div>
<div class="q">Te toca. Cualquier línea regala algo.<br><b>¿Qué línea trazas?</b><br>¿Cuántas casillas te aseguras?</div>
</div></body></html>'''
    png = os.path.join(AQUI, 'estado_puntos_y_cajas_entrega_dura.png')
    captura(html, png, 1080, 1920)
    return png


def tarjeta():
    p = next(x for x in P if x['id'] == 'primero-lo-corto')
    t = p['tablero']
    svg = svg_tablero(t['R'], t['C'], t['bits'])
    html = f'''<!doctype html><html><head><meta charset="utf-8"><style>
html,body{{margin:0;width:1200px;height:630px;overflow:hidden}}
body{{background:{FONDO};font-family:system-ui,'Segoe UI',sans-serif;color:#1f2a44;display:flex;align-items:center;gap:40px;padding:0 60px;box-sizing:border-box}}
.tx{{flex:1}}.et{{font-weight:800;color:#e08a00;letter-spacing:5px;font-size:28px}}
h1{{font:800 92px/1.02 Georgia,serif;color:#6d28d9;margin:14px 0 22px}}
p{{font-size:32px;font-weight:700;margin:0;color:#2b2a5e}}
.tb{{width:470px;background:#ffffffcc;border-radius:30px;padding:14px}}.tb svg{{width:100%;height:auto;display:block}}
</style></head><body><div class="tx"><div class="et">10 PROBLEMAS · ★ A ★★★★</div><h1>Puntos y Cajas</h1>
<p>Cadenas, control, doble trato y dobles cruces.</p></div><div class="tb">{svg}</div></body></html>'''
    png = os.path.join(AQUI, '_preview.png')
    captura(html, png, 1200, 630)
    from PIL import Image
    Image.open(png).convert('RGB').save(os.path.join(SALIDA, 'preview.jpg'), quality=86)
    os.remove(png)


if __name__ == '__main__':
    png = estado()
    from PIL import Image
    im = Image.open(png); print('estado', im.size)
    tarjeta(); print('tarjeta escrita')
