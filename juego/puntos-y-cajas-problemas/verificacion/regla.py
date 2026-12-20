"""Regla de la cadena larga en finales al azar (versión con resumen JSON).
Uso: python regla.py sin|con N semilla  -> regla_<modo>.txt y regla_<modo>.json

Final "puro": solo cadenas y bucles, ninguna casilla capturable; cualquier línea
regala algo. Predicción de la regla: el 1.er jugador tiene el control si
D + dobles cruces ya hechos + cadenas largas es par (si no, el 2.º).
Se compara con el juego perfecto (cs.exe): ¿el que tiene el control según la
regla se lleva más casillas de las que quedan?"""
import collections, json, random, sys, time
from tablero import Tablero, valor_comp, estado_de
from verificar import final_seguro

modo, N, semilla = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
random.seed(semilla)
sacr = modo == 'con'
TAM = [(3, 3), (3, 4), (4, 4), (4, 5), (5, 5), (5, 6)]
res = {}
lineas = []
p = lambda s: (print(s, flush=True), lineas.append(s))
p(f'Regla de la cadena larga, {"con" if sacr else "sin"} sacrificios antes del final, {N} finales por tablero')
p(f'{"tablero":>8} {"finales":>7} {"aciertos":>8} {"empates":>7} {"fallos":>6} | {"sin bucles":>10} {"fallan":>6} | {"sin largas":>10}')
for R, C in TAM:
    tab = Tablero(R, C)
    t0 = time.time()
    c = collections.Counter()
    ejemplos = []
    while c['finales'] < N:
        f = final_seguro(tab, con_sacrificios=sacr)
        if not f:
            continue
        dib, mueve, X, marc, (cad, buc) = f
        largas = sum(1 for x in cad if len(x) >= 3)
        pred = 0 if (tab.D + X + largas) % 2 == 0 else 1
        v = valor_comp(estado_de(cad, buc))
        neto = v if mueve == pred else -v
        c['finales'] += 1
        c['aciertos' if neto > 0 else 'empates' if neto == 0 else 'fallos'] += 1
        if not buc:
            c['sin_bucles'] += 1
            if neto <= 0:
                c['sin_bucles_mal'] += 1
                if len(ejemplos) < 6:
                    ejemplos.append(dict(cadenas=sorted(len(x) for x in cad), neto=neto, X=X))
        if largas == 0:
            c['sin_largas'] += 1
            if neto <= 0:
                c['sin_largas_mal'] += 1
    res[f'{R}x{C}'] = dict(c, ejemplos_sin_bucles=ejemplos, segundos=round(time.time() - t0))
    p(f'{R}x{C:<6} {c["finales"]:>7} {c["aciertos"]:>8} {c["empates"]:>7} {c["fallos"]:>6} | {c["sin_bucles"]:>10} '
      f'{c["sin_bucles_mal"]:>6} | {c["sin_largas"]:>10} ({c["sin_largas_mal"]} mal)   [{time.time() - t0:.0f} s]')
    for e in ejemplos[:3]:
        p(f'         sin bucles y falla: cadenas {e["cadenas"]}, dobles cruces previos {e["X"]}, quien tiene el control saca {e["neto"]:+d}')
json.dump(res, open(f'regla_{modo}.json', 'w'), indent=1)
open(f'regla_{modo}.txt', 'w', encoding='utf-8').write('\n'.join(lineas) + '\n')
