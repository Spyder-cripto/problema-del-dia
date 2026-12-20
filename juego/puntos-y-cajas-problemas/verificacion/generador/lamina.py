"""Lámina A4 de teoría de Puntos y Cajas, en el estilo de la Serie 21
(Matemáticas recreativas). HTML -> PDF con Chrome sin cabecera -> PNG.
Uso: python lamina.py  (escribe lamina_puntos_y_cajas.html/.pdf/.png)"""
import json, os, subprocess, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'solver'))
from tablero import Tablero

AQUI = os.path.dirname(os.path.abspath(__file__))
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
F = 'C:/Windows/Fonts/'
DATOS = json.load(open(os.path.join(AQUI, '..', 'solver', 'resumen_verificacion.json'), encoding='utf-8'))

TINTA = '#2d3250'
CAJAS = {  # fondo, borde
    'naranja': ('#ffe8cf', '#efa04b'), 'azul': ('#d6ebff', '#59a7e8'), 'verde': ('#e9f6db', '#3fa15b'),
    'rosa': ('#ffdbe6', '#e8709a'), 'dorado': ('#fff4c3', '#c89a0e'), 'turquesa': ('#d6f4e9', '#4dbf9a'),
    'codigo': ('#dbebff', '#4b8cef')}
PILDORAS = ['#fff0a8', '#cfe6ff', '#ffc8da', '#b5ebbf', '#e6ddff', '#ffc889']


def pild(t, borde, k):
    return f'<span class="pl" style="background:{PILDORAS[k % 6]};border-color:{borde}">{t}</span>'


def caja(titulo, color, filas, extra=''):
    fondo, borde = CAJAS[color]
    cuerpo = ''.join(f'<div class="fi">{pild(a, borde, k)} {b}</div>' for k, (a, b) in enumerate(filas))
    return (f'<div class="caja" style="background:{fondo};border-color:{borde}"><h2 style="background:{borde}">{titulo}</h2>'
            f'{cuerpo}{extra}</div>')


def diagrama():
    """Final de 3x4 casillas: cadenas de 1, 2 y 5 y un bucle de 4 (posición de ejemplo, no es de ningún problema)."""
    bits = '0000111000011111010111010110100'
    tab = Tablero(3, 4)
    comp = {0: ('#ffc8da', '1'), 1: ('#fff0a8', '2'), 2: ('#fff0a8', '2'), 3: ('#b5ebbf', '5'), 7: ('#b5ebbf', '5'),
            6: ('#b5ebbf', '5'), 10: ('#b5ebbf', '5'), 11: ('#b5ebbf', '5'), 4: ('#a9d4ff', 'b'), 8: ('#a9d4ff', 'b'),
            9: ('#a9d4ff', 'b'), 5: ('#a9d4ff', 'b')}
    S, M = 30, 8
    o = [f'<svg viewBox="0 0 {2 * M + 4 * S} {2 * M + 3 * S}" width="{2 * M + 4 * S}" height="{2 * M + 3 * S}" xmlns="http://www.w3.org/2000/svg">']
    for b, (col, _) in comp.items():
        r, c = divmod(b, 4)
        o.append(f'<rect x="{M + c * S + 2}" y="{M + r * S + 2}" width="{S - 4}" height="{S - 4}" rx="3" fill="{col}"/>')
    for l in range(tab.N):
        if bits[l] == '1':
            (r1, c1), (r2, c2) = tab.extremos(l)
            o.append(f'<line x1="{M + c1 * S}" y1="{M + r1 * S}" x2="{M + c2 * S}" y2="{M + r2 * S}" stroke="{TINTA}" stroke-width="2.6" stroke-linecap="round"/>')
    for r in range(4):
        for c in range(5):
            o.append(f'<circle cx="{M + c * S}" cy="{M + r * S}" r="2.6" fill="{TINTA}"/>')
    o.append('</svg>')
    return ''.join(o)


def html():
    d = DATOS
    cab = f'''<div class="cab">
<div class="num">57</div>
<div class="tit"><h1>PUNTOS Y CAJAS</h1><p>Cadenas, control, dobles cruces y la regla de la cadena larga</p></div>
<div class="der"><div class="nivel">NIVEL: AVANZADO</div><div>Matemáticas recreativas · Lámina 57</div></div>
</div>'''
    ban = f'''<div class="ban">
<h2>Un juego de niños con teoría de mayores</h2>
<div class="bc">
<div class="bi">
<div class="fi">{pild('Tablero', '#796bdf', 0)} rejilla de puntos; cada turno une dos vecinos.</div>
<div class="fi">{pild('Premio', '#796bdf', 1)} quien cierra el 4.º lado se queda la casilla y repite.</div>
<div class="fi">{pild('Libre', '#796bdf', 2)} cerrar no es obligatorio.</div>
<div class="fi">{pild('Final', '#796bdf', 3)} gana quien tiene más casillas.</div>
</div>
<div class="bd"><div class="dt">Final típico: todo son cadenas y bucles</div>{diagrama()}
<div class="ley"><span style="background:#ffc8da">cadena de 1</span> <span style="background:#fff0a8">de 2</span> <span style="background:#b5ebbf">de 5</span> <span style="background:#a9d4ff">bucle de 4</span></div></div>
<div class="bt"><div class="dt" style="color:#e8704b">Medidas de un tablero de m × n casillas</div>
<table><tr><th>casillas</th><th>puntos</th><th>líneas</th></tr>
<tr><td>m·n</td><td>(m+1)(n+1)</td><td>m(n+1)+n(m+1)</td></tr>
<tr><td>2·2 = 4</td><td>9</td><td>12</td></tr><tr><td>3·3 = 9</td><td>16</td><td>24</td></tr>
<tr><td>4·4 = 16</td><td>25</td><td>40</td></tr><tr><td>5·5 = 25</td><td>36</td><td>60</td></tr></table>
<p class="nota">Siempre: líneas = casillas + puntos − 1.</p></div>
</div></div>'''
    c1 = caja('Cadenas y bucles', 'naranja', [
        ('Segura', 'jugada que no deja ninguna casilla con 3 lados.'),
        ('Cadena', 'casillas en fila con 2 lados cada una; sus extremos dan al borde.'),
        ('Abrir', 'trazar una línea suya: el rival puede cobrarla entera.'),
        ('Bucle', 'cadena cerrada; en una rejilla tiene 4 o más casillas.'),
        ('Larga', '3 o más casillas (los bucles cuentan como largos).'),
        ('Corta', '1 o 2 casillas.')])
    c2 = caja('Entregas y doble trato', 'azul', [
        ('Entrega dura', 'abrir una de 2 por el medio: no hay forma de devolverla.'),
        ('Entrega blanda', 'abrirla por un extremo: el rival puede rechazarla.'),
        ('Doble trato', 'cobrar todas menos 2 y dejar esas dos unidas.'),
        ('En un bucle', 'se dejan 4: dos parejas, cada una con una línea.'),
        ('Doble cruce', 'una sola línea cierra dos casillas.'),
        ('Quién lo hace', 'casi siempre, quien acepta un doble trato.')])
    c3 = caja('Turnos y dobles cruces', 'verde', [
        ('Turno', 'jugadas seguidas de un jugador; acaba al no cerrar nada.'),
        ('Impares', 'los turnos 1, 3, 5… son del primer jugador.'),
        ('Identidad', '<b>puntos + dobles cruces = turnos</b>, en cualquier partida.'),
        ('Prueba', 'cada línea cierra algo o acaba un turno (menos la última).'),
        ('Cuenta', 'casillas − dobles cruces + turnos − 1 = líneas.'),
        ('Comprobado', f'{d["identidad_partidas"]:,}'.replace(',', '.') + ' partidas simuladas, ningún fallo.')])
    c4 = caja('El control', 'rosa', [
        ('Control', 'que el rival tenga que abrir la primera cadena larga.'),
        ('Conservarlo', 'doble trato en todas las largas menos la última.'),
        ('Coste', '2 casillas por cadena y 4 por bucle.'),
        ('Cortas', 'cada una que se regala cambia quién abre la primera larga.'),
        ('¿Compensa?', 'el doble trato conviene si lo que queda vale más de 2.'),
        ('Solo largas', 'el control vale (a−4)+(b−4)+…+4 si es positivo; si no, 1 o 2.')])
    c5 = caja('Regla de la cadena larga', 'dorado', [
        ('1.er jugador', 'quiere puntos + cadenas largas <b>par</b>.'),
        ('2.º jugador', 'quiere puntos + cadenas largas <b>impar</b>.'),
        ('Por qué', 'el último turno es de quien tiene el control al final.'),
        ('Bucles', 'no cambian la paridad (dan 2 dobles cruces).'),
        ('Ya hechos', 'los dobles cruces pasados se suman a las cadenas.'),
        ('Guía', 'no es una ley: puede fallar si no compensa el control.')])
    pt = d['regla_mal_pct_por_tablero']
    n = lambda x: f'{x:,}'.replace(',', '.')
    pc = lambda x: f'{x}'.replace('.', ',')
    c6 = caja('Cuándo falla la regla', 'turquesa', [
        ('Prueba', f'{n(d["regla_finales"])} finales al azar (de 3×3 a 5×6), juego perfecto.'),
        ('Acierta', f'{pc(d["regla_acierto_pct"])} %: quien tiene el control según la regla saca más.'),
        ('Sin bucles', f'falla o empata solo en {d["regla_fallos_sin_bucles"]} de {n(d["regla_sin_bucles"])}.'),
        ('Con bucles', f'falla o empata en {n(d["regla_mal_con_bucles"])} de {n(d["regla_con_bucles"])}.'),
        ('Tamaño', f'fallos y empates: {pc(pt["3x4"])} % en 3×4; {pc(pt["5x6"])} % en 5×6.'),
        ('Moraleja', 'cuenta cadenas, pero calcula si el control compensa.')])
    c7 = caja('Fuentes y comprobaciones', 'naranja', [
        ('Winning Ways', 'Berlekamp, Conway y Guy, vol. 3, cap. 16 (2.ª ed., 2003).'),
        ('Berlekamp', '<i>The Dots and Boxes Game</i> (A K Peters, 2000).'),
        ('Solver', 'minimax exacto con memoria sobre las líneas trazadas.'),
        ('Finales', 'solver de cadenas y bucles, contrastado con el exacto.'),
        ('Valor del control', 'fórmula comprobada en ' + f'{d["formula_casos"]:,}'.replace(',', '.') + ' finales de solo cadenas largas.'),
        ('Hecho a mano', 'textos y figuras propios; diagramas reconstruidos.')])
    codigo = '''<span class="k">import</span> random
<span class="k">def</span> partida(m, n):          <span class="c"># m x n casillas, jugadas al azar</span>
    H = [(r, c, <span class="s">'h'</span>) <span class="k">for</span> r <span class="k">in</span> range(m+1) <span class="k">for</span> c <span class="k">in</span> range(n)]
    V = [(r, c, <span class="s">'v'</span>) <span class="k">for</span> r <span class="k">in</span> range(m) <span class="k">for</span> c <span class="k">in</span> range(n+1)]
    lados = {(r, c): {(r, c, <span class="s">'h'</span>), (r+1, c, <span class="s">'h'</span>), (r, c, <span class="s">'v'</span>), (r, c+1, <span class="s">'v'</span>)}
             <span class="k">for</span> r <span class="k">in</span> range(m) <span class="k">for</span> c <span class="k">in</span> range(n)}
    hecho, turnos, dobles = set(), 1, 0
    <span class="k">for</span> i, l <span class="k">in</span> enumerate(random.sample(H + V, len(H + V))):
        hecho.add(l)
        k = sum(1 <span class="k">for</span> s <span class="k">in</span> lados.values() <span class="k">if</span> l <span class="k">in</span> s <span class="k">and</span> s <= hecho)
        dobles += (k == 2)
        <span class="k">if</span> k == 0 <span class="k">and</span> len(hecho) < len(H + V): turnos += 1
    <span class="k">return</span> (m+1)*(n+1) + dobles == turnos  <span class="c"># siempre True</span>
print(all(partida(5, 5) <span class="k">for</span> _ <span class="k">in</span> range(1000)))'''
    c8 = f'''<div class="caja" style="background:{CAJAS["codigo"][0]};border-color:{CAJAS["codigo"][1]}"><h2 style="background:{CAJAS["codigo"][1]}">Código (Python): comprobar la identidad</h2>
<pre>{codigo}</pre></div>'''
    css = f'''@font-face{{font-family:DV;src:url('file:///{F}DejaVuSans.ttf')}}
@font-face{{font-family:DV;font-weight:bold;src:url('file:///{F}DejaVuSans-Bold.ttf')}}
@font-face{{font-family:DVM;src:url('file:///{F}DejaVuSansMono.ttf')}}
@page{{size:595.28pt 841.89pt;margin:0}}
*{{box-sizing:border-box}}html,body{{margin:0;padding:0}}
body{{width:595.28pt;height:841.89pt;overflow:hidden;background:#fffbef;font-family:DV,'DejaVu Sans',sans-serif;color:{TINTA};
-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.hoja{{position:relative;width:595.28pt;height:841.89pt;padding:16pt 16pt 14pt;display:flex;flex-direction:column;gap:10pt}}
.cab{{height:62pt;flex:none;display:flex;align-items:center;gap:12pt;background:#e6ddff;border:2pt solid #8e7cdf;border-radius:12pt;padding:0 0 0 14pt}}
.num{{width:42pt;height:42pt;border-radius:50%;background:#ffe0d0;border:1.3pt solid #e8704b;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:22pt;color:{TINTA};flex:none}}
.tit{{flex:1}}.tit h1{{margin:0;font-size:21pt;line-height:1;color:#4b3ba8;letter-spacing:.3pt}}.tit p{{margin:5pt 0 0;font-size:8.2pt}}
.der{{text-align:right;font-size:7.4pt;padding-right:2pt;align-self:stretch;display:flex;flex-direction:column;justify-content:space-around;padding-top:6pt;padding-bottom:6pt}}
.nivel{{display:inline-block;background:#b5ebbf;border:1.2pt solid #3fa15b;color:#0f5a2a;font-weight:bold;border-radius:7pt;padding:3pt 22pt;font-size:9pt;margin-right:12pt}}
.ban{{flex:none;height:150pt;background:#e6e1ff;border:1.8pt solid #796bdf;border-radius:12pt;padding:7pt 8pt}}
.ban h2,.caja h2{{margin:0 0 5pt;height:16pt;line-height:16pt;border-radius:8pt;text-align:center;color:#fff;font-size:9pt}}
.ban h2{{background:#796bdf}}
.bc{{display:flex;gap:10pt;align-items:flex-start}}.bi{{flex:1.15;font-size:6.4pt}}.bd{{flex:.95;text-align:center}}.bt{{flex:1.05;font-size:6pt}}
.dt{{font-weight:bold;font-size:5.6pt;color:#4b3ba8;margin:1pt 0 3pt}}
.ley{{font-size:5pt;margin-top:2pt}}.ley span{{border-radius:3pt;padding:0 3pt}}
.bt table{{border-collapse:collapse;width:100%;font-size:5.8pt}}.bt th{{text-align:left;color:#4b3ba8;padding:1pt 2pt}}.bt td{{padding:1.4pt 2pt;color:#4b3ba8}}
.bt tr:nth-child(2) td{{color:#3fa15b;font-weight:bold}}.nota{{margin:4pt 0 0;font-size:5.6pt;color:#4b3ba8}}
.rej{{flex:1 1 0;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,minmax(0,1fr)) minmax(0,1.08fr);gap:10pt}}
.caja{{border:1.8pt solid;border-radius:12pt;padding:7pt 8pt 5pt;font-size:7.05pt;line-height:1.25;overflow:hidden}}
.fi{{margin:0 0 3.6pt}}
.pl{{display:inline-block;font-weight:bold;font-size:6.9pt;border:.9pt solid;border-radius:5pt;padding:0 3pt;margin-right:3pt;line-height:1.35}}
pre{{margin:0;background:#1f263f;border:1pt solid #0f1328;border-radius:7pt;color:#f4f4f4;font-family:DVM,monospace;font-size:4.75pt;line-height:1.42;padding:6pt 7pt;height:calc(100% - 22pt);overflow:hidden}}
pre .k{{color:#ff9cc2}}pre .s{{color:#ffc46b}}pre .c{{color:#7fd99a}}'''
    return f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Lámina 57 · Puntos y Cajas</title><style>{css}</style></head>
<body><div class="hoja">{cab}{ban}<div class="rej">{c1}{c2}{c3}{c4}{c5}{c6}{c7}{c8}</div></div></body></html>'''


def main():
    h = os.path.join(AQUI, 'lamina_puntos_y_cajas.html')
    pdf = os.path.join(AQUI, 'lamina_puntos_y_cajas.pdf')
    open(h, 'w', encoding='utf-8').write(html())
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
                    f'--print-to-pdf={pdf}', '--virtual-time-budget=3000', 'file:///' + h.replace('\\', '/')],
                   check=True, capture_output=True, timeout=120)
    import fitz
    doc = fitz.open(pdf)
    assert len(doc) == 1, f'{len(doc)} páginas'
    doc[0].get_pixmap(dpi=150).save(os.path.join(AQUI, 'lamina_puntos_y_cajas.png'))
    fuentes = set(f[3] for f in doc[0].get_fonts())
    print('PDF de 1 página; fuentes:', fuentes)


if __name__ == '__main__':
    main()
