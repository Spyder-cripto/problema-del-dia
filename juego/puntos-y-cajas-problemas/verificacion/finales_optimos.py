"""Enumera TODAS las continuaciones óptimas (para los dos jugadores) desde una
posición hasta el momento en que ya no quedan jugadas seguras ni capturas, y
devuelve el conjunto de finales: (puro, cadenas largas, bucles, dobles cruces
por el camino)."""
import functools
from tablero import eval_db
from verificar import segura


def finales(tab, dib):
    memo = {}

    def rec(bits):
        if bits in memo:
            return memo[bits]
        d = [c == '1' for c in bits]
        seg = [l for l in range(tab.N) if not d[l] and segura(tab, d, l)]
        cier = [l for l in range(tab.N) if not d[l] and tab.cierra(l, d)]
        if (not seg and not cier) or all(d):
            comp = tab.componentes(d)
            if comp is None:
                r = {('no puro',)}
            else:
                cad, buc = comp
                r = {(sum(1 for c in cad if len(c) >= 3), len(buc), 0)}
            memo[bits] = r
            return r
        v, movs = eval_db(tab, d)
        out = set()
        for l, (k, x) in movs.items():
            if x != v:
                continue
            d2 = list(d); d2[l] = True
            for f in rec(tab.bits(d2)):
                if f[0] == 'no puro':
                    out.add(f)
                else:
                    out.add((f[0], f[1], f[2] + (1 if k == 2 else 0)))
        memo[bits] = out
        return out

    return rec(tab.bits(dib))
