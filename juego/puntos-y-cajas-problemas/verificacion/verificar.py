"""Verificaciones por programa (Fase 1, punto 2).

1. Identidad  puntos + dobles cruces = turnos  en partidas completas:
   aleatorias, con un jugador "listo" (heurístico) y óptimas (las óptimas las
   juega db.exe table; aquí se recogen sus salidas).
2. Solver por componentes contra db.exe en finales de cadenas y bucles.
3. Regla de la cadena larga en finales generados al azar.

Uso:  python verificar.py  > resultados.txt
"""
import random, subprocess, sys, time, collections
from tablero import Tablero, valor_comp, estado_de, EvalMuchos, DB

random.seed(20261220)


# ---------------- jugadores ----------------
def jugada_aleatoria(tab, dib):
    libres = [l for l in range(tab.N) if not dib[l]]
    return random.choice(libres)


def segura(tab, dib, l):
    """Trazar l no deja ninguna casilla con 3 lados ni cierra ninguna."""
    for b in tab.adj[l]:
        if tab.nlados(b, dib) >= 2:
            return False
    return True


def jugada_lista(tab, dib):
    """Heurístico: cierra si puede (con doble trato si conviene de forma
    simple), si no juega seguro, y si no hay seguras abre lo más pequeño."""
    libres = [l for l in range(tab.N) if not dib[l]]
    cierran = [l for l in libres if tab.cierra(l, dib)]
    seguras = [l for l in libres if segura(tab, dib, l)]
    if cierran:
        # doble trato al azar a veces para provocar dobles cruces
        if not seguras and random.random() < 0.5:
            for l in cierran:
                b = [x for x in tab.adj[l] if tab.nlados(x, dib) == 3][0]
                # casilla vecina por la línea que falta
                otra = [x for x in tab.adj[l] if x != b]
                if otra and tab.nlados(otra[0], dib) == 2:
                    # dejar las dos últimas: trazar el lado libre lejano de la vecina
                    lib = [x for x in tab.lados[otra[0]] if not dib[x] and x != l]
                    if len(lib) == 1:
                        siguiente = [y for y in tab.adj[lib[0]] if y != otra[0]]
                        if not siguiente or tab.nlados(siguiente[0], dib) < 2:
                            return lib[0]
        return random.choice(cierran)
    if seguras:
        return random.choice(seguras)
    # abrir: la línea que entrega menos (contando a lo bruto la cadena)
    return random.choice(libres)


def jugar(tab, elegir, dib=None):
    """Juega hasta el final. Devuelve (turnos, dobles_cruces, marcador)."""
    dib = dib or [False] * tab.N
    turnos, X, jugador, marc = 1, 0, 0, [0, 0]
    quedan = dib.count(False)
    while quedan:
        l = elegir(tab, dib)
        k = tab.cierra(l, dib)
        dib[l] = True; quedan -= 1
        marc[jugador] += k
        if k == 2:
            X += 1
        if k == 0 and quedan:
            jugador ^= 1; turnos += 1
    return turnos, X, marc


def identidad():
    print('=' * 78)
    print('1. IDENTIDAD  puntos + dobles cruces = turnos')
    print('=' * 78)
    tam = [(1, 1), (1, 2), (2, 2), (1, 3), (2, 3), (3, 3), (2, 5), (3, 4), (4, 4), (3, 6), (5, 5), (4, 7), (6, 6), (7, 7), (8, 8)]
    total_ok = total = 0
    for nombre, elegir in (('aleatorias', jugada_aleatoria), ('heurísticas', jugada_lista)):
        print(f'\nPartidas {nombre}:')
        print(f'  {"tablero":>8} {"puntos":>6} {"partidas":>8} {"cumplen":>8} {"turnos medios":>14} {"d.c. medios":>11} {"d.c. máx":>8}')
        for R, C in tam:
            tab = Tablero(R, C)
            n = 3000 if tab.N <= 40 else 1000
            ok, sT, sX, mX = 0, 0, 0, 0
            for _ in range(n):
                T, X, _m = jugar(tab, elegir)
                ok += (T == tab.D + X); sT += T; sX += X; mX = max(mX, X)
            total_ok += ok; total += n
            print(f'  {R}x{C:<6} {tab.D:>6} {n:>8} {ok:>8} {sT/n:>14.3f} {sX/n:>11.3f} {mX:>8}')
    print(f'\nTotal aleatorias + heurísticas: {total_ok} de {total} partidas cumplen la identidad.')
    print('\nPartidas óptimas (db.exe table, desempates al azar entre jugadas óptimas):')
    for R, C in [(1, 1), (1, 2), (2, 2), (1, 3), (1, 4), (2, 3), (1, 5), (2, 4), (3, 3)]:
        out = subprocess.run([DB, 'table', str(R), str(C), '3000', '99'], capture_output=True, text=True).stdout
        for ln in out.splitlines():
            if not ln.startswith('PRIMERAS'):
                print('  ' + ln)


# ---------------- finales de cadenas y bucles ----------------
def final_seguro(tab, con_sacrificios=False):
    """Juega al azar sin regalar nada hasta que no quedan jugadas seguras.
    Con con_sacrificios, de vez en cuando se regala algo y se juega al azar la
    captura (para que haya dobles cruces antes del final).
    Devuelve (dib, mueve, dobles_cruces_pasados, marcador) o None si el final no
    es puro (solo cadenas y bucles, sin casillas capturables)."""
    dib = [False] * tab.N
    jugador, X, marc = 0, 0, [0, 0]
    while True:
        libres = [l for l in range(tab.N) if not dib[l]]
        cierran = [l for l in libres if tab.cierra(l, dib)]
        seguras = [l for l in libres if segura(tab, dib, l)]
        if cierran and con_sacrificios:
            # a veces cierra, a veces rechaza las dos últimas (si es posible) o juega seguro
            r = random.random()
            if r < 0.75 or not seguras:
                l = random.choice(cierran)
            else:
                l = random.choice(seguras)
        elif cierran:
            l = random.choice(cierran)
        elif seguras:
            if con_sacrificios and random.random() < 0.06:
                l = random.choice(libres)
            else:
                l = random.choice(seguras)
        else:
            break
        k = tab.cierra(l, dib)
        dib[l] = True
        marc[jugador] += k
        if k == 2:
            X += 1
        if k == 0:
            jugador ^= 1
        if all(dib):
            return None
    comp = tab.componentes(dib)
    if comp is None:
        return None
    return dib, jugador, X, marc, comp


def contraste():
    print('\n' + '=' * 78)
    print('2. SOLVER POR COMPONENTES contra db.exe (finales de cadenas y bucles)')
    print('=' * 78)
    for R, C, n in [(2, 3, 300), (3, 3, 400), (3, 4, 300), (4, 4, 200)]:
        tab = Tablero(R, C)
        ev = EvalMuchos(tab)
        hechas = iguales = 0
        intentos = 0
        t0 = time.time()
        while hechas < n and intentos < 200000:
            intentos += 1
            f = final_seguro(tab, con_sacrificios=(intentos % 2 == 0))
            if not f:
                continue
            dib, mueve, X, marc, (cad, buc) = f
            if dib.count(False) > 26:
                continue
            v1 = valor_comp(estado_de(cad, buc))
            v2 = ev.valor(dib)
            hechas += 1; iguales += (v1 == v2)
            if v1 != v2:
                print('  DISCREPANCIA', R, C, tab.bits(dib), v1, v2)
        ev.cerrar()
        print(f'  {R}x{C}: {hechas} finales, coinciden {iguales}  ({time.time()-t0:.1f} s)')


def regla_cadena_larga():
    print('\n' + '=' * 78)
    print('3. REGLA DE LA CADENA LARGA en finales al azar')
    print('=' * 78)
    print('''Finales "puros": solo quedan cadenas y bucles, ninguna casilla capturable, y
cualquier línea entrega algo. Cadena larga = 3 o más casillas. Los bucles no
cambian la paridad (cada bucle rechazado da 2 dobles cruces), así que no se cuentan.
Predicción de la regla: el 1.er jugador gana el control si
    D + (dobles cruces ya hechos) + (cadenas largas)  es par,
y el 2.º si es impar. Se compara con el juego perfecto (solver por componentes): ¿quien tiene el control
según la regla se lleva más casillas de las que quedan? Si empata en lo que queda se
cuenta aparte ("empates"); si se lleva menos, es un fallo de la regla.
''')
    tam = [(3, 3), (3, 4), (4, 4), (4, 5), (5, 5), (5, 6), (6, 6)]
    for sacr in (False, True):
        print(('Con sacrificios y dobles cruces antes del final' if sacr else
               'Sin sacrificios antes del final (nadie ha cobrado nada)'))
        print(f'  {"tablero":>8} {"finales":>7} {"aciertos":>9} {"empates":>8} {"fallos":>7}   fallos por tipo')
        for R, C in tam:
            tab = Tablero(R, C)
            n, intentos = 1500, 0
            ac = em = fa = 0
            tipos = collections.Counter()
            ejemplos = []
            while ac + em + fa < n and intentos < 400000:
                intentos += 1
                f = final_seguro(tab, con_sacrificios=sacr)
                if not f:
                    continue
                dib, mueve, X, marc, (cad, buc) = f
                largas = sum(1 for c in cad if len(c) >= 3)
                cortas = [len(c) for c in cad if len(c) < 3]
                pred = 0 if (tab.D + X + largas) % 2 == 0 else 1     # 0 = primer jugador
                v = valor_comp(estado_de(cad, buc))                  # para quien mueve
                neto_pred = v if mueve == pred else -v               # casillas restantes, a favor de pred
                if neto_pred > 0:
                    ac += 1
                elif neto_pred == 0:
                    em += 1
                else:
                    fa += 1
                if neto_pred <= 0:
                    if largas == 0:
                        t = 'sin cadenas largas'
                    elif all(len(c) == 3 for c in cad if len(c) >= 3) and not buc:
                        t = 'solo largas de 3'
                    elif buc:
                        t = 'con bucles'
                    else:
                        t = 'otras'
                    tipos[t] += 1
                    if len(ejemplos) < 4:
                        ejemplos.append((sorted(len(c) for c in cad), sorted(len(b) for b in buc), neto_pred))
            print(f'  {R}x{C:<6} {ac+em+fa:>7} {ac:>9} {em:>8} {fa:>7}   ' +
                  ', '.join(f'{k}: {v}' for k, v in tipos.most_common()))
            for cads, bucs, neto in ejemplos:
                print(f'           ej.: cadenas {cads}, bucles {bucs}: quien "tiene el control" saca {neto:+d}')
        print()


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    t0 = time.time()
    que = sys.argv[1:] or ['1', '2', '3']
    if '1' in que: identidad()
    if '2' in que: contraste()
    if '3' in que: regla_cadena_larga()
    print(f'\n(tiempo total {time.time()-t0:.0f} s)')
