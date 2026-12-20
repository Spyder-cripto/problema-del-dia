"""Busca posiciones de "lucha por el control": aún quedan jugadas seguras,
nada cobrado, y hay muy pocas jugadas que ganan. Uso: python control.py R C n semilla"""
import json, random, sys
from tablero import Tablero, eval_db
from verificar import segura

R, C = int(sys.argv[1]), int(sys.argv[2])
NQ = int(sys.argv[3]); random.seed(int(sys.argv[4]))
MINL = int(sys.argv[5]) if len(sys.argv) > 5 else 0
tab = Tablero(R, C)
res = []
intentos = 0
while len(res) < NQ and intentos < 4000:
    intentos += 1
    dib = [False] * tab.N
    hist = []
    # jugar seguro al azar hasta que queden pocas seguras
    while True:
        seg = [l for l in range(tab.N) if not dib[l] and segura(tab, dib, l)]
        if len(seg) <= random.randint(2, 6) or not seg:
            break
        l = random.choice(seg); dib[l] = True; hist.append(l)
    seg = [l for l in range(tab.N) if not dib[l] and segura(tab, dib, l)]
    if len(seg) < 2 or sum(dib) < MINL:
        continue
    v, movs = eval_db(tab, dib)
    opt = [l for l, (k, x) in movs.items() if x == v]
    seg_opt = [l for l in opt if l in seg]
    seg_mal = [l for l in seg if movs[l][1] < v]
    otros = sorted(set(x for _, x in movs.values()), reverse=True)
    segundo = otros[1] if len(otros) > 1 else None
    if v > 0 and len(opt) <= 2 and set(opt) <= set(seg) and len(seg_mal) >= 3 and (segundo is not None and segundo < 0):
        res.append(dict(bits=tab.bits(dib), valor=v, opt=opt, seguras=seg, mueve=len(hist) % 2,
                        jugadas=len(hist), segundo=segundo,
                        valores={l: movs[l][1] for l in seg}))
        print(len(res), 'v', v, 'opt', opt, 'seguras', len(seg), 'dibujadas', len(hist), flush=True)
json.dump(res, open(f'control_{R}x{C}.json', 'w'), indent=0)
