"""Partidas óptimas en 3x3 (desempates al azar): ¿cómo es el final cuando ya
no quedan jugadas seguras? Cuenta cadenas largas, bucles y quién gana."""
import random, collections, sys
from tablero import Tablero, eval_db
from verificar import segura
random.seed(int(sys.argv[1]) if len(sys.argv) > 1 else 1)
tab = Tablero(3, 3)
cnt = collections.Counter()
G = int(sys.argv[2]) if len(sys.argv) > 2 else 60
for g in range(G):
    dib = [False] * tab.N
    while True:
        seg = [l for l in range(tab.N) if not dib[l] and segura(tab, dib, l)]
        cier = [l for l in range(tab.N) if not dib[l] and tab.cierra(l, dib)]
        if not seg and not cier:
            break
        v, movs = eval_db(tab, dib)
        opt = [l for l, (k, x) in movs.items() if x == v]
        dib[random.choice(opt)] = True
    comp = tab.componentes(dib)
    if comp is None:
        cnt['no puro'] += 1
    else:
        cad, buc = comp
        cnt[(tuple(sorted(len(c) for c in cad)), tuple(sorted(len(b) for b in buc)))] += 1
    print(g, flush=True, file=sys.stderr)
for k, n in cnt.most_common():
    print(n, k)
