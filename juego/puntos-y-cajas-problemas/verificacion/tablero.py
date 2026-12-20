"""Utilidades de Puntos y Cajas: tablero, jugadas, cadenas y bucles, y un
solver exacto de finales "locos" (solo cadenas y bucles) por componentes.

Numeración de líneas idéntica a db.c:
  horizontal h(r,c) -> r*C + c            (r = 0..R,   c = 0..C-1)
  vertical   v(r,c) -> H + r*(C+1) + c    (r = 0..R-1, c = 0..C)
"""
import functools, os, random, subprocess

AQUI = os.path.dirname(os.path.abspath(__file__))
DB = os.path.join(AQUI, 'db.exe')


class Tablero:
    def __init__(self, R, C):
        self.R, self.C = R, C
        self.H = (R + 1) * C
        self.N = self.H + R * (C + 1)
        self.D = (R + 1) * (C + 1)
        self.NB = R * C
        self.lados = []                      # lados[b] = 4 líneas
        self.adj = [[] for _ in range(self.N)]  # casillas de cada línea
        for i in range(R):
            for j in range(C):
                b = i * C + j
                ls = [self.h(i, j), self.h(i + 1, j), self.v(i, j), self.v(i, j + 1)]
                self.lados.append(ls)
                for l in ls:
                    self.adj[l].append(b)

    def h(self, r, c):
        return r * self.C + c

    def v(self, r, c):
        return self.H + r * (self.C + 1) + c

    def es_h(self, l):
        return l < self.H

    def extremos(self, l):
        """Puntos (fila, col) que une la línea l."""
        if l < self.H:
            r, c = divmod(l, self.C)
            return (r, c), (r, c + 1)
        r, c = divmod(l - self.H, self.C + 1)
        return (r, c), (r + 1, c)

    def cierra(self, l, dib):
        """Cuántas casillas cierra trazar l (dib = conjunto/lista bool)."""
        k = 0
        for b in self.adj[l]:
            if all(dib[x] or x == l for x in self.lados[b]):
                k += 1
        return k

    def nlados(self, b, dib):
        return sum(1 for x in self.lados[b] if dib[x])

    def bits(self, dib):
        return ''.join('1' if x else '0' for x in dib)

    # ---------- estructura de cadenas y bucles ----------
    def componentes(self, dib):
        """Si todas las casillas sin cerrar tienen exactamente 2 lados trazados,
        devuelve (cadenas, bucles) como listas de listas de casillas.
        Si no, devuelve None. En el grafo dual (monedas y cuerdas) cada casilla
        es una moneda y cada línea sin trazar una cuerda; el borde es el suelo."""
        abiertas = [b for b in range(self.NB) if self.nlados(b, dib) < 4]
        if any(self.nlados(b, dib) != 2 for b in abiertas):
            return None
        vecinos = {b: [] for b in abiertas}   # vecino: casilla o 'S' (suelo)
        for l in range(self.N):
            if dib[l]:
                continue
            a = self.adj[l]
            if len(a) == 2:
                vecinos[a[0]].append(a[1]); vecinos[a[1]].append(a[0])
            else:
                vecinos[a[0]].append('S')
        def paso(prev, cur):
            ops = list(vecinos[cur]); ops.remove(prev)
            return ops[0]
        vistos, cadenas, bucles = set(), [], []
        for b in abiertas:            # cadenas: empiezan tocando el suelo
            if b in vistos or 'S' not in vecinos[b]:
                continue
            cad, prev, cur = [b], 'S', b
            vistos.add(b)
            while True:
                n = paso(prev, cur)
                if n == 'S':
                    break
                prev, cur = cur, n
                cad.append(cur); vistos.add(cur)
            cadenas.append(cad)
        for b in abiertas:            # lo que queda son bucles
            if b in vistos:
                continue
            buc, prev, cur = [b], vecinos[b][1], b
            vistos.add(b)
            while True:
                n = paso(prev, cur)
                if n == b:
                    break
                prev, cur = cur, n
                buc.append(cur); vistos.add(cur)
            bucles.append(buc)
        return cadenas, bucles


# ---------- solver por componentes (cuerdas y monedas) ----------
# Componente: ('c', n, e1, e2) camino de n monedas con extremos 'g' (cuerda al
# suelo) o 'f' (extremo suelto: la moneda del extremo no tiene cuerda más allá);
# ('b', n) bucle de n monedas. Se normaliza e1 >= e2 ('g' > 'f').
def _norm(n, e1, e2):
    if e1 < e2:
        e1, e2 = e2, e1
    return ('c', n, e1, e2)


def _cortes(comp):
    """Lista de (monedas capturadas, componentes nuevas) por cada cuerda."""
    res = []
    if comp[0] == 'b':
        n = comp[1]
        # cortar cualquier cuerda del bucle da un camino f-n-f (todas iguales)
        return [(0, [_norm(n, 'f', 'f')])] if n >= 2 else [(1, [])]
    _, n, e1, e2 = comp
    # cuerdas: posiciones 0..n (0 = antes de la moneda 1). Existen la 0 si e1='g'
    # y la n si e2='g'; las internas 1..n-1 siempre.
    pos = list(range(1, n))
    if e1 == 'g':
        pos.insert(0, 0)
    if e2 == 'g':
        pos.append(n)
    vistos = set()
    for p in pos:
        izq = (p, e1, 'f')       # monedas 1..p
        der = (n - p, 'f', e2)   # monedas p+1..n
        cap, nuevas = 0, []
        for (k, a, b) in (izq, der):
            if k == 0:
                continue
            if k == 1 and a == 'f' and b == 'f':
                cap += 1
            else:
                nuevas.append(_norm(k, a, b))
        clave = (cap, tuple(sorted(nuevas)))
        if clave in vistos:
            continue
        vistos.add(clave)
        res.append((cap, nuevas))
    return res


@functools.lru_cache(maxsize=None)
def valor_comp_py(estado):
    """estado = tupla ordenada de componentes. Devuelve la diferencia máxima
    que asegura quien mueve (de aquí al final)."""
    if not estado:
        return 0
    mejor = None
    lista = list(estado)
    hechos = set()
    for i, comp in enumerate(lista):
        if comp in hechos:
            continue
        hechos.add(comp)
        resto = lista[:i] + lista[i + 1:]
        for cap, nuevas in _cortes(comp):
            hijo = tuple(sorted(resto + nuevas))
            v = cap + valor_comp_py(hijo) if cap else -valor_comp_py(hijo)
            if mejor is None or v > mejor:
                mejor = v
    return mejor


def estado_de(cadenas, bucles):
    return tuple(sorted([_norm(len(c), 'g', 'g') for c in cadenas] + [('b', len(b)) for b in bucles]))


# ---------- puente con db.exe ----------
def eval_db(tab, dib):
    out = subprocess.run([DB, 'ab', str(tab.R), str(tab.C), tab.bits(dib)],
                         capture_output=True, text=True, check=True).stdout.split('\n')
    v, movs = None, {}
    for ln in out:
        p = ln.split()
        if not p:
            continue
        if p[0] == 'V':
            v = int(p[1])
        elif p[0] == 'M':
            movs[int(p[1])] = (int(p[2]), int(p[3]))
    return v, movs


class EvalMuchos:
    """Proceso db.exe evalmany abierto para evaluar muchas posiciones."""
    def __init__(self, tab):
        self.p = subprocess.Popen([DB, 'evalmany', str(tab.R), str(tab.C)], stdin=subprocess.PIPE,
                                  stdout=subprocess.PIPE, text=True, bufsize=1)
        self.tab = tab

    def valor(self, dib):
        self.p.stdin.write(self.tab.bits(dib) + '\n'); self.p.stdin.flush()
        return int(self.p.stdout.readline().split()[1])

    def cerrar(self):
        self.p.stdin.close(); self.p.wait()


def estado_tablero(tab, dib):
    """Convierte una posición en estado de componentes si todas las casillas
    abiertas tienen 1 o 2 cuerdas (2 o 3 lados trazados). Las casillas con 3
    lados son extremos sueltos ('f'). Devuelve None si hay casillas con 0 o 1
    lados (nudos de grado 3 o 4, fuera del alcance de este solver)."""
    abiertas = [b for b in range(tab.NB) if tab.nlados(b, dib) < 4]
    vec = {b: [] for b in abiertas}
    for l in range(tab.N):
        if dib[l]:
            continue
        a = tab.adj[l]
        if len(a) == 2:
            vec[a[0]].append(a[1]); vec[a[1]].append(a[0])
        else:
            vec[a[0]].append('S')
    if any(len(vec[b]) not in (1, 2) for b in abiertas):
        return None
    vistos, comps = set(), []

    def recorrer(b):
        # b es un extremo: grado 1 (suelto) o toca el suelo
        n = 1
        # extremo inicial
        if len(vec[b]) == 1:
            e1 = 'f'
            sig = vec[b][0]
            if sig == 'S':
                return (1, 'f', 'g')
        else:
            e1 = 'g'
            ops = list(vec[b]); ops.remove('S'); sig = ops[0]
            if sig == 'S':
                return (1, 'g', 'g')
        prev, cur = b, sig
        vistos.add(cur)
        while True:
            n += 1
            if len(vec[cur]) == 1:
                return (n, e1, 'f')
            ops = list(vec[cur]); ops.remove(prev); sig = ops[0]
            if sig == 'S':
                return (n, e1, 'g')
            prev, cur = cur, sig
            vistos.add(cur)

    for b in abiertas:
        if b in vistos:
            continue
        if len(vec[b]) == 1 or 'S' in vec[b]:
            vistos.add(b)
            n, e1, e2 = recorrer(b)
            comps.append(_norm(n, e1, e2))
    for b in abiertas:
        if b in vistos:
            continue
        n, prev, cur = 1, vec[b][1], b
        vistos.add(b)
        while True:
            ops = list(vec[cur]); ops.remove(prev); sig = ops[0]
            if sig == b:
                break
            prev, cur = cur, sig
            vistos.add(cur); n += 1
        comps.append(('b', n))
    return tuple(sorted(comps))


def valores_jugadas(tab, dib):
    """Valor (para quien mueve) de cada línea libre, con el solver por
    componentes. Devuelve (valor, {línea: (cierra, valor)}) o None."""
    e = estado_tablero(tab, dib)
    if e is None:
        return None
    res = {}
    for l in range(tab.N):
        if dib[l]:
            continue
        k = tab.cierra(l, dib)
        d2 = list(dib); d2[l] = True
        e2 = estado_tablero(tab, d2)
        v2 = valor_comp(e2)
        res[l] = (k, k + v2 if k else -v2)
    return valor_comp(e), res


# ---------- puente con cs.exe (mismo solver, en C) ----------
_CS = None


def texto_estado(estado):
    out = []
    for c in estado:
        if c[0] == 'b':
            out.append('b%d' % c[1])
        else:
            out.append(c[2] + c[3] + str(c[1]))
    return ' '.join(out)


@functools.lru_cache(maxsize=None)
def valor_comp(estado):
    global _CS
    if _CS is None:
        _CS = subprocess.Popen([os.path.join(AQUI, 'cs.exe')], stdin=subprocess.PIPE,
                               stdout=subprocess.PIPE, text=True, bufsize=1)
    _CS.stdin.write(texto_estado(estado) + '\n'); _CS.stdin.flush()
    return int(_CS.stdout.readline())
