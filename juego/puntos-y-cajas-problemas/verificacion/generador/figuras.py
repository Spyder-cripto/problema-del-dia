"""Figuras pequeñas de la teoría (genéricas, sin relación con los problemas)."""
S, M = 40, 12
TINTA = '#1f2a44'


def _base(R, C, lineas, extras='', cajas=''):
    """lineas: dict {(('h'|'v'), r, c): estilo} con estilo 'x' trazada, 'n' nueva (rosa), 'o' sin trazar."""
    W, H = 2 * M + C * S, 2 * M + R * S
    o = [f'<svg class="fig" viewBox="0 0 {W} {H}" width="{W}" height="{H}" xmlns="http://www.w3.org/2000/svg">', cajas]
    for (t, r, c), est in lineas.items():
        if t == 'h':
            x1, y1, x2, y2 = M + c * S, M + r * S, M + (c + 1) * S, M + r * S
        else:
            x1, y1, x2, y2 = M + c * S, M + r * S, M + c * S, M + (r + 1) * S
        if est == 'x':
            o.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{TINTA}" stroke-width="4" stroke-linecap="round"/>')
        elif est == 'n':
            o.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#d81b60" stroke-width="5" stroke-linecap="round"/>')
        elif est == 'v':
            o.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#16a34a" stroke-width="5" stroke-linecap="round"/>')
    o.append(extras)
    for r in range(R + 1):
        for c in range(C + 1):
            o.append(f'<circle cx="{M + c * S}" cy="{M + r * S}" r="4" fill="{TINTA}"/>')
    o.append('</svg>')
    return ''.join(o)


def _texto(x, y, t, col='#4c1d95', size=12):
    return f'<text x="{x}" y="{y}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700" font-size="{size}" fill="{col}">{t}</text>'


def _caja(r, c, col):
    return f'<rect x="{M + c * S + 3}" y="{M + r * S + 3}" width="{S - 6}" height="{S - 6}" rx="5" fill="{col}"/>'


def cadenas():
    # una cadena de 3 en horizontal (fila 0) y un bucle de 4 (2x2) al lado
    L = {}
    for c in range(3):
        L[('h', 0, c)] = 'x'; L[('h', 1, c)] = 'x'
    # bucle 2x2 en columnas 4-5, filas 0-1
    for c in (4, 5):
        L[('h', 0, c)] = 'x'; L[('h', 2, c)] = 'x'
    for r in (0, 1):
        L[('v', r, 4)] = 'x'; L[('v', r, 6)] = 'x'
    cajas = ''.join(_caja(0, c, '#c9f5b0') for c in range(3)) + ''.join(_caja(r, c, '#d9c8ff') for r in (0, 1) for c in (4, 5))
    W = 2 * M + 7 * S
    return _base(2, 7, L, _texto(M + 1.5 * S, M + 1.6 * S + 10, 'cadena de 3') + _texto(M + 5 * S, M + 2 * S + 14, 'bucle de 4'),
                 cajas).replace(f'height="{2 * M + 2 * S}"', f'height="{2 * M + 2 * S + 8}"').replace(
        f'viewBox="0 0 {W} {2 * M + 2 * S}"', f'viewBox="0 0 {W} {2 * M + 2 * S + 8}"')


def entregas():
    # dos cadenas de 2 en horizontal: arriba entrega dura (línea del medio), abajo blanda (extremo)
    L = {}
    for r0 in (0, 2):
        for c in range(2):
            L[('h', r0, c)] = 'x'; L[('h', r0 + 1, c)] = 'x'
    L[('v', 0, 1)] = 'n'
    L[('v', 2, 0)] = 'n'
    cajas = ''.join(_caja(r, c, '#ece2ff') for r in (0, 2) for c in range(2))
    ex = _texto(M + 3.4 * S, M + 0.6 * S, 'dura', '#d81b60') + _texto(M + 3.4 * S, M + 2.6 * S, 'blanda', '#d81b60')
    return _base(3, 4, L, ex, cajas)


def doble_trato():
    # cadena de 5 abierta: 3 cobradas, la línea verde deja las 2 últimas juntas
    L = {}
    for c in range(5):
        L[('h', 0, c)] = 'x'; L[('h', 1, c)] = 'x'
    for c in (1, 2, 3):
        L[('v', 0, c)] = 'x'
    L[('v', 0, 0)] = 'x'
    L[('v', 0, 5)] = 'v'
    cajas = ''.join(_caja(0, c, '#ffd1e3') for c in range(3)) + ''.join(_caja(0, c, '#c8ecff') for c in (3, 4))
    ex = _texto(M + 1.5 * S, M + 1.5 * S + 8, 'cobradas') + _texto(M + 4 * S, M + 1.5 * S + 8, 'para el rival', '#1565c0')
    return _base(2, 5, L, ex, cajas)


def doble_cruce():
    L = {('h', 0, 0): 'x', ('h', 1, 0): 'x', ('h', 0, 1): 'x', ('h', 1, 1): 'x', ('v', 0, 0): 'x', ('v', 0, 2): 'x', ('v', 0, 1): 'n'}
    cajas = _caja(0, 0, '#c8ecff') + _caja(0, 1, '#c8ecff')
    return _base(1, 2, L, '', cajas)
