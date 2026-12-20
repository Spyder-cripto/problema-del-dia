"""Busca finales puros (solo cadenas y bucles, nada cobrado) y clasifica la
jugada óptima. Escribe candidatos_<R>x<C>.json para elegir problemas."""
import json, random, sys, collections
from tablero import Tablero, valores_jugadas
from verificar import final_seguro

R, C = int(sys.argv[1]), int(sys.argv[2])
N_BUSCA = int(sys.argv[3]) if len(sys.argv) > 3 else 400
random.seed(int(sys.argv[4]) if len(sys.argv) > 4 else 7)
tab = Tablero(R, C)
cands = []
vistos = set()
intentos = 0
while len(cands) < N_BUSCA and intentos < 300000:
    intentos += 1
    f = final_seguro(tab, con_sacrificios=False)
    if not f:
        continue
    dib, mueve, X, marc, (cad, buc) = f
    firma = (tuple(sorted(len(c) for c in cad)), tuple(sorted(len(b) for b in buc)))
    comps = [('c', c) for c in cad] + [('b', b) for b in buc]
    compde = {}
    for i, (_, cs) in enumerate(comps):
        for b in cs:
            for l in tab.lados[b]:
                if not dib[l]:
                    compde[l] = i
    v, movs = valores_jugadas(tab, dib)
    opt = [l for l, (k, val) in movs.items() if val == v]
    comp_opt = sorted(set(compde[l] for l in opt))
    # mejor valor fuera de las componentes óptimas
    fuera = [val for l, (k, val) in movs.items() if compde[l] not in comp_opt]
    margen = v - max(fuera) if fuera else 99
    # dentro de la componente óptima, ¿hay líneas peores?
    dentro_peor = [l for l, (k, val) in movs.items() if compde[l] in comp_opt and val < v]
    d = dict(bits=tab.bits(dib), mueve=mueve, valor=v, quedan=tab.NB,
             cadenas=[len(c) for c in cad], bucles=[len(b) for b in buc],
             opt=opt, comp_opt=[(comps[i][0], len(comps[i][1])) for i in comp_opt],
             margen=margen, dentro_peor=len(dentro_peor), n_opt=len(opt),
             largas=sum(1 for c in cad if len(c) >= 3))
    cands.append(d)
json.dump(cands, open(f'candidatos_{R}x{C}.json', 'w'), indent=0)
cnt = collections.Counter()
for d in cands:
    tipo = d['comp_opt'][0] if len(d['comp_opt']) == 1 else ('varias',)
    cnt[(tipo[0], tipo[1] if len(tipo) > 1 else 0)] += 1
print(len(cands), 'finales;', intentos, 'intentos')
for k, n in cnt.most_common(30):
    print(' ', k, n)
