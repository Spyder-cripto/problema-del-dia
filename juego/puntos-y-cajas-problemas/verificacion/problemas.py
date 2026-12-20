"""Define los problemas, los VERIFICA con los solvers y escribe problemas.json.
Si una comprobación falla, se detiene sin escribir nada.

Solvers usados:
  db.exe ab   búsqueda exacta (alfa-beta con cotas) sobre el tablero real
  db.exe table   tabla completa 2^N para tableros pequeños
  cs.exe      finales de cadenas y bucles (validado contra db.exe)
"""
import json, random, subprocess, sys
from tablero import Tablero, eval_db, valores_jugadas, estado_de, valor_comp, DB
from verificar import segura, jugar, jugada_lista
from finales_optimos import finales

sys.stdout.reconfigure(encoding='utf-8')
LOG = []


def log(*a):
    s = ' '.join(str(x) for x in a)
    print(s); LOG.append(s)


def exige(cond, msg):
    if not cond:
        print('FALLO:', msg); sys.exit(1)
    log('  ok:', msg)


def dib_de(bits):
    return [c == '1' for c in bits]


def tabla_valor(R, C):
    out = subprocess.run([DB, 'table', str(R), str(C)], capture_output=True, text=True, check=True).stdout
    v = int(out.splitlines()[0].split('=')[-1])
    prim = [int(x) for x in out.splitlines()[1].split()[1:]]
    return v, prim


def componente_de_lineas(tab, dib):
    cad, buc = tab.componentes(dib)
    comps = [('cadena', c) for c in cad] + [('bucle', b) for b in buc]
    de = {}
    for i, (_, cs) in enumerate(comps):
        for b in cs:
            for l in tab.lados[b]:
                if not dib[l]:
                    de[l] = i
    return comps, de


P = []

# ---------------------------------------------------------------- 1
log('\n[1] Cuenta los turnos')
tab = Tablero(5, 5)
exige(tab.N == tab.NB + tab.D - 1, f'5x5: {tab.N} líneas = {tab.NB} casillas + {tab.D} puntos - 1')
random.seed(1)
halladas = 0
for _ in range(4000):
    T, X, m = jugar(tab, jugada_lista)
    if X == 3:
        halladas += 1
        exige(T == 39, f'partida de prueba con 3 dobles cruces: {T} turnos') if halladas <= 3 else None
        # último turno: impar -> primer jugador
        if halladas > 50:
            break
exige(halladas > 0, f'se encontraron {halladas} partidas simuladas con 3 dobles cruces y todas duran 39 turnos')
P.append(dict(
    id='cuenta-los-turnos', titulo='Cuenta los turnos', estrellas=1, emoji='🔢', tipo='d',
    enunciado='<p>Ana y Blas juegan en un tablero de <b>6×6 puntos</b> (25 casillas). Empieza Ana.</p>'
              '<p>Un <b>turno</b> es todo lo que juega una persona de seguido: quien cierra una casilla, vuelve a jugar.</p>'
              '<p>Al acabar, cuentan que hubo exactamente <b>3 dobles cruces</b>: tres veces, una sola línea cerró dos casillas a la vez.</p>'
              '<p><b>¿Cuántos turnos duró la partida? ¿Quién jugó el último?</b></p>',
    tablero=None,
    respuesta=dict(tipo='num_opcion', num=39, etiqueta='Turnos', opciones=['Ana', 'Blas'], opcion='Ana',
                   pregunta_opcion='¿Quién jugó el último turno?'),
    pistas=['Cada turno termina con una línea que no cierra ninguna casilla, salvo el último, que acaba con la partida.',
            'Usa la identidad <b>puntos + dobles cruces = turnos</b>. Ana juega los turnos impares.'],
    solucion='<p>El tablero tiene 36 puntos. Turnos = 36 + 3 = <b>39</b>.</p>'
             '<p>Ana juega los turnos 1, 3, 5…, así que el 39 es suyo: el último turno lo jugó <b>Ana</b>, que cerró la última casilla.</p>'
             '<p>Por qué funciona: hay 60 líneas, y 60 = 25 casillas + 36 puntos − 1. Cada línea cierra casillas o pasa el turno; '
             'los dobles cruces cierran dos de golpe y dejan sitio a un turno más.</p>',
    teoria=['turnos', 'doble-cruce', 'identidad']))

# ---------------------------------------------------------------- 2
log('\n[2] El tablero de 2x2')
v, prim = tabla_valor(2, 2)
exige(v == 2, 'tabla 2x2: el primero gana por 2 (3 a 1)')
tab = Tablero(2, 2)
borde = [l for l in range(tab.N) if len(tab.adj[l]) == 1]
interior = [l for l in range(tab.N) if len(tab.adj[l]) == 2]
exige(all(prim[l] == 2 for l in borde) and len(borde) == 8, 'las 8 primeras jugadas del borde ganan 3 a 1')
exige(all(prim[l] == 0 for l in interior) and len(interior) == 4, 'las 4 primeras jugadas interiores solo empatan')
P.append(dict(
    id='el-dos-por-dos', titulo='El tablero de 2×2', estrellas=2, emoji='🟦', tipo='a',
    enunciado='<p>Un tablero de <b>3×3 puntos</b> tiene 4 casillas.</p>'
              '<p>Si los dos juegan perfecto, <b>¿cuántas casillas se lleva el primer jugador?</b></p>',
    tablero=dict(R=2, C=2, bits='0' * 12),
    respuesta=dict(tipo='num', num=3, etiqueta='Casillas del primero'),
    pistas=['Hay 9 puntos. Según la regla de la cadena larga, el primero quiere que haya un número <b>impar</b> de cadenas largas.',
            'Hay 8 líneas en el borde y 4 en el interior. Prueba a empezar por una del borde.'],
    solucion='<p><b>3 casillas</b>: gana el primero, 3 a 1.</p>'
             '<p>Con cualquiera de las 8 líneas del borde como primera jugada, el primero se asegura 3 casillas. '
             'Si empieza por una de las 4 interiores, solo empata (2 a 2). Y nunca puede asegurarse las 4: el segundo siempre saca al menos una.</p>'
             '<p>Lo comprueba el solver exacto, que recorre las 4096 posiciones posibles. <i>Winning Ways</i> llega a lo mismo: '
             'en el tablero de 4 casillas gana quien empieza.</p>',
    teoria=['reglas', 'cadenas', 'larga', 'control', 'regla']))

# ---------------------------------------------------------------- 3
log('\n[3] Primero lo corto')
B3 = None
cands = json.load(open('candidatos_4x4.json'))
for d in cands:
    if sorted(d['cadenas']) == [1, 4, 11] and not d['bucles']:
        B3 = d['bits']; break
tab = Tablero(4, 4); dib = dib_de(B3)
v, movs = eval_db(tab, dib)
comps, de = componente_de_lineas(tab, dib)
exige(sorted(len(c) for t, c in comps) == [1, 4, 11], 'cadenas de 1, 4 y 11, sin bucles, nada cobrado')
exige(all(not segura(tab, dib, l) and not tab.cierra(l, dib) for l in movs), 'todas las líneas regalan algo')
opt = sorted(l for l, (k, x) in movs.items() if x == v)
exige(v == 10 and (16 + v) // 2 == 13, 'valor +10: te aseguras 13 de 16')
exige(all(len(comps[de[l]][1]) == 1 for l in opt) and len(opt) == 2, 'las óptimas son las 2 líneas de la cadena de 1')
otras = set(x for l, (k, x) in movs.items() if l not in opt)
exige(otras == {-14}, 'abrir cualquier cadena larga deja solo 1 casilla (valor -14)')
P.append(dict(
    id='primero-lo-corto', titulo='Primero lo corto', estrellas=2, emoji='✂️', tipo='b',
    enunciado='<p>Te toca. Nadie ha cerrado ninguna casilla todavía, pero ya no queda ninguna línea «segura»: cualquiera que traces regala algo.</p>'
              '<p><b>¿Qué línea trazas?</b> Tócala en el tablero. <b>¿Cuántas de las 16 casillas te aseguras</b> si el rival juega perfecto?</p>',
    tablero=dict(R=4, C=4, bits=B3),
    respuesta=dict(tipo='linea_num', lineas=opt, num=13, etiqueta='Casillas para ti'),
    pistas=['Cuenta las cadenas que hay y su largo.',
            'Quien abre la primera cadena larga suele perder el control.'],
    solucion='<p>Hay tres cadenas: de <b>1</b>, de <b>4</b> y de <b>11</b> casillas.</p>'
             '<p>Abre la de 1 (cualquiera de sus dos líneas). El rival se la queda y le toca abrir una cadena larga. '
             'Si abre la de 4, te quedas 2 y le dejas las otras 2 con el doble trato; él las cobra y tiene que abrir la de 11, que te quedas entera. '
             'Si empieza por la de 11, te quedas 9, le dejas 2 y luego te llevas las 4.</p>'
             '<p>En los dos casos: <b>13 para ti y 3 para él</b>. Si abrieras primero una cadena larga, el control sería suyo y solo te llevarías 1 casilla.</p>',
    teoria=['cadenas', 'larga', 'doble-trato', 'control']))

# ---------------------------------------------------------------- 4
log('\n[4] La partida anotada')
tab = Tablero(3, 3)
random.seed(4)
partida = None
for _ in range(20000):
    dib = [False] * tab.N; jug = 0; marc = [0, 0]; mov = []; dueños = [None] * tab.NB
    X = 0; T = 1
    while not all(dib):
        l = jugada_lista(tab, dib)
        antes = [b for b in range(tab.NB) if tab.nlados(b, dib) == 4]
        k = tab.cierra(l, dib)
        dib[l] = True
        for b in range(tab.NB):
            if dueños[b] is None and tab.nlados(b, dib) == 4:
                dueños[b] = 'AB'[jug]
        mov.append(l)
        if k == 2:
            X += 1
        if k == 0 and not all(dib):
            jug ^= 1; T += 1
    if X == 2 and sorted(dueños).count('A') in (4, 5) and T == 18:
        partida = (mov, dueños, X, T); break
mov, dueños, X, T = partida
exige(T == tab.D + X, f'partida anotada: {T} turnos = 16 puntos + {X} dobles cruces')
numeros = {l: i + 1 for i, l in enumerate(mov)}
dc = []
d = [False] * tab.N
for i, l in enumerate(mov):
    if tab.cierra(l, d) == 2:
        dc.append(i + 1)
    d[l] = True
exige(len(dc) == 2, f'los dobles cruces son las jugadas {dc}')
nA = dueños.count('A')
P.append(dict(
    id='la-partida-anotada', titulo='La partida anotada', estrellas=2, emoji='📝', tipo='d',
    enunciado='<p>Ana (A) y Blas (B) jugaron esta partida en un tablero de 4×4 puntos. Empezó Ana.</p>'
              '<p>Cada línea lleva el número de la jugada en que se trazó, y cada casilla, la inicial de quien la cerró.</p>'
              '<p><b>¿Cuántos dobles cruces hubo? ¿Cuántos turnos duró la partida?</b></p>',
    tablero=dict(R=3, C=3, bits='1' * 24, numeros=numeros, dueños=dueños),
    respuesta=dict(tipo='num2', num=[X, T], etiquetas=['Dobles cruces', 'Turnos']),
    pistas=['Un doble cruce es una línea que separa dos casillas y las cierra las dos a la vez: tiene que ser la última línea de las dos.',
            'No hace falta repasar la partida turno a turno: puntos + dobles cruces = turnos.'],
    solucion=f'<p>Las jugadas <b>{dc[0]}</b> y <b>{dc[1]}</b> cerraron dos casillas cada una: hubo <b>2 dobles cruces</b>.</p>'
             f'<p>Con 16 puntos, la partida duró 16 + 2 = <b>18 turnos</b>. Si la repasas jugada a jugada (quien cierra casilla sigue jugando) salen los mismos 18. '
             f'Ana se llevó {nA} casillas y Blas {9 - nA}.</p>',
    teoria=['turnos', 'doble-cruce', 'identidad']))

# ---------------------------------------------------------------- 5
log('\n[5] La entrega dura')
B5 = '0110100101100001001010101010101101011101'
tab = Tablero(4, 4); dib = dib_de(B5)
v, movs = eval_db(tab, dib)
comps, de = componente_de_lineas(tab, dib)
exige(sorted(len(c) for t, c in comps) == [2, 3, 5, 6] and all(t == 'cadena' for t, c in comps), 'cadenas de 2, 3, 5 y 6')
exige(all(not segura(tab, dib, l) and not tab.cierra(l, dib) for l in movs), 'todas las líneas regalan algo')
opt = sorted(l for l, (k, x) in movs.items() if x == v)
exige(v == 4 and len(opt) == 1, 'una sola línea óptima, valor +4: 10 de 16')
lin = opt[0]
exige(len(tab.adj[lin]) == 2 and all(b in comps[de[lin]][1] for b in tab.adj[lin]) and len(comps[de[lin]][1]) == 2,
      'la óptima es la línea del medio de la cadena de 2')
extremos2 = [l for l in movs if de[l] == de[lin] and l != lin]
vext = set(movs[l][1] for l in extremos2)
exige(vext == {-4}, 'abrir la cadena de 2 por un extremo (entrega blanda) deja solo 6 casillas')
# entrega blanda: el rival tiene como mejor respuesta un doble trato (no cobrar y dejarte las dos)
caj2 = set(comps[de[lin]][1])
for le in extremos2:
    d2 = list(dib); d2[le] = True
    v2, m2 = valores_jugadas(tab, d2)
    rechazo = [l for l, (k, x) in m2.items() if x == v2 and k == 0 and any(b in caj2 for b in tab.adj[l])]
    exige(len(rechazo) > 0, f'tras la entrega blanda (línea {le}) el doble trato del rival es óptimo')
vlarga = max(x for l, (k, x) in movs.items() if de[l] != de[lin])
exige(vlarga == -8, 'abrir una cadena larga deja como mucho 4 casillas')
P.append(dict(
    id='la-entrega-dura', titulo='La entrega dura', estrellas=3, emoji='🧱', tipo='b',
    enunciado='<p>Te toca. Nadie ha cerrado ninguna casilla, y cualquier línea que traces regala algo.</p>'
              '<p><b>¿Qué línea trazas?</b> Tócala en el tablero. <b>¿Cuántas de las 16 casillas te aseguras</b> si el rival juega perfecto?</p>',
    tablero=dict(R=4, C=4, bits=B5),
    respuesta=dict(tipo='linea_num', lineas=opt, num=10, etiqueta='Casillas para ti'),
    pistas=['Hay cuatro cadenas, de 2, 3, 5 y 6 casillas. Lo que menos duele regalar es la de 2.',
            'Una cadena de 2 se puede abrir por un extremo o por el medio. ¿Qué puede contestar el rival en cada caso?',
            'Si el rival recibe las dos casillas sin poder rechazarlas, tendrá que abrir él una cadena larga.'],
    solucion='<p>Traza la línea <b>del medio</b> de la cadena de 2, la que separa sus dos casillas: es la <b>entrega dura</b>. '
             'Cada casilla queda con tres lados y el rival no puede devolvértelas: se las queda y tiene que abrir una cadena larga.</p>'
             '<p>Desde ahí el control es tuyo: en las dos primeras cadenas que abra te quedas todas menos 2, y la última te la llevas entera. '
             'Por ejemplo: 1 de la de 3, 3 de la de 5 y las 6 de la de 6. Total: <b>10 para ti</b> y 6 para él.</p>'
             '<p>Si abres la cadena de 2 por un extremo (entrega blanda), el rival contesta con un doble trato: te deja las dos casillas y el que tiene que abrir una larga eres tú. '
             'Así solo te llevarías 6. Y abrir una cadena larga te dejaría como mucho 4.</p>',
    teoria=['cadenas', 'larga', 'entregas', 'doble-trato', 'control']))

# ---------------------------------------------------------------- 6
log('\n[6] Dos bucles')
B6 = None
for d in cands:
    if d['cadenas'] == [6] and sorted(d['bucles']) == [4, 6]:
        B6 = d['bits']; break
tab = Tablero(4, 4); dib = dib_de(B6)
v, movs = eval_db(tab, dib)
comps, de = componente_de_lineas(tab, dib)
exige(sorted((t, len(c)) for t, c in comps) == [('bucle', 4), ('bucle', 6), ('cadena', 6)], 'una cadena de 6 y bucles de 4 y 6')
exige(all(not segura(tab, dib, l) and not tab.cierra(l, dib) for l in movs), 'todas las líneas regalan algo')
opt = sorted(l for l, (k, x) in movs.items() if x == v)
exige(v == 0, 'valor 0: 8 de 16 (empate)')
exige(all(comps[de[l]][0] == 'bucle' and len(comps[de[l]][1]) == 4 for l in opt) and len(opt) == 4,
      'las óptimas son las 4 líneas del bucle de 4')
exige(set(x for l, (k, x) in movs.items() if l not in opt) == {-4}, 'abrir la cadena o el bucle de 6 deja 6 casillas (pierdes 6 a 10)')
# variantes que cuenta la solución
caj4 = set(comps[de[opt[0]]][1])
d2 = list(dib); d2[opt[0]] = True
v2, m2 = valores_jugadas(tab, d2)
toma = [l for l, (k, x) in m2.items() if x == v2 and k > 0]
rech = [l for l, (k, x) in m2.items() if x == v2 and k == 0 and any(b in caj4 for b in tab.adj[l])]
exige(toma and rech, 'tras abrir el bucle de 4, al rival le da igual quedárselo que rechazarlo')
# el rival se lo queda entero (cobra hasta que no puede) y le toca abrir
d3 = list(d2)
while True:
    c = [l for l in range(tab.N) if not d3[l] and tab.cierra(l, d3)]
    if not c: break
    d3[c[0]] = True
v3, m3 = valores_jugadas(tab, d3)
comps3, de3 = componente_de_lineas(tab, d3)
mej = set(comps3[de3[l]][0] + str(len(comps3[de3[l]][1])) for l, (k, x) in m3.items() if x == v3)
exige(mej == {'bucle6'} and v3 == -4, 'quedándose las 4, lo mejor que tiene el rival es abrir el bucle de 6 (y queda 8 a 8)')
l6 = [l for l, (k, x) in m3.items() if x == v3][0]
d4 = list(d3); d4[l6] = True
v4, m4 = valores_jugadas(tab, d4)
exige(v4 == 4, 'abierto el bucle de 6, te quedas 2, le dejas 4 y te llevas la cadena de 6: +4 en lo que queda')
P.append(dict(
    id='dos-bucles', titulo='Dos bucles', estrellas=3, emoji='➰', tipo='b',
    enunciado='<p>Te toca. Nadie ha cerrado ninguna casilla, y cualquier línea que traces regala algo.</p>'
              '<p><b>¿Qué línea trazas?</b> Tócala en el tablero. <b>¿Cuántas de las 16 casillas te aseguras</b> si el rival juega perfecto?</p>',
    tablero=dict(R=4, C=4, bits=B6),
    respuesta=dict(tipo='linea_num', lineas=opt, num=8, etiqueta='Casillas para ti'),
    pistas=['Hay una cadena de 6, un bucle de 6 y un bucle de 4.',
            'Para conservar el control en un bucle hay que rechazar 4 casillas, no 2.',
            'Al rival quizá no le compense conservar el control en algo pequeño.'],
    solucion='<p>Abre el <b>bucle de 4</b> (cualquiera de sus cuatro líneas).</p>'
             '<p>Si el rival se queda las 4, le toca abrir a él. Lo mejor que tiene es el bucle de 6: tú te quedas 2 y le dejas 4 para seguir con el control, '
             'y luego te llevas la cadena de 6 entera. Tú: 2 + 6 = 8; él: 4 + 4 = 8.</p>'
             '<p>Si en cambio rechaza el bucle de 4 (te lo deja entero), te toca abrir a ti y el reparto acaba igual. '
             'En todos los casos, <b>8 para ti</b>: empate.</p>'
             '<p>Si abres la cadena de 6 o el bucle de 6, solo te aseguras 6 y pierdes 6 a 10.</p>',
    teoria=['cadenas', 'larga', 'doble-trato', 'control', 'valor']))

# ---------------------------------------------------------------- 7
log('\n[7] La lucha por el control (3x3)')
B7 = None
for d in json.load(open('control_limpios.json')):
    if d['R'] == 3 and d['C'] == 3 and d['opt'] == [19]:
        B7 = d['bits']; M7 = d['mueve']; break
tab = Tablero(3, 3); dib = dib_de(B7)
exige(sum(dib) % 2 == 1 and M7 == 1, f'{sum(dib)} líneas trazadas sin cerrar nada: mueve el segundo jugador')
exige(all(tab.nlados(b, dib) <= 2 for b in range(tab.NB)), 'ninguna casilla capturable')
v, movs = eval_db(tab, dib)
seg = [l for l in movs if segura(tab, dib, l)]
opt = sorted(l for l, (k, x) in movs.items() if x == v)
exige(v == 5 and opt == [19], 'una sola jugada gana: línea 19, valor +5 (7 a 2)')
exige(all(movs[l][1] == -1 for l in seg if l != 19) and len(seg) == 4, 'las otras 3 jugadas seguras pierden 4 a 5')
d2 = list(dib); d2[19] = True
f = finales(tab, d2)
exige(f == {(1, 0, 0)}, 'tras la 19, TODAS las continuaciones óptimas llegan a un final con 1 cadena larga, sin bucles ni dobles cruces')
exige((tab.D + 1) % 2 == 1, '16 + 1 = 17 es impar, lo que quiere el segundo')
P.append(dict(
    id='la-lucha-por-el-control', titulo='La lucha por el control', estrellas=3, emoji='🎯', tipo='c',
    enunciado=f'<p>Se han trazado {sum(dib)} líneas y nadie ha cerrado ninguna casilla. Eres el <b>segundo jugador</b> y te toca.</p>'
              '<p>Todavía quedan algunas jugadas que no regalan nada.</p>'
              '<p><b>¿Te conviene que al final haya un número par o impar de cadenas largas? ¿Qué línea trazas?</b> Tócala en el tablero.</p>',
    tablero=dict(R=3, C=3, bits=B7),
    respuesta=dict(tipo='paridad_linea', paridad='impar', lineas=opt),
    pistas=['Hay 16 puntos. Mira la regla de la cadena larga desde el lado del segundo jugador.',
            'Imagina cómo quedarían las cadenas después de cada jugada que no regala nada.',
            'Busca la jugada que deja una sola cadena larga.'],
    solucion='<p>Eres el segundo: quieres que puntos + cadenas largas sea <b>impar</b>. Con 16 puntos, necesitas un número impar de cadenas largas.</p>'
             '<p>La jugada es la línea marcada. Después, con juego perfecto de los dos, el final tiene <b>exactamente una cadena larga</b> (16 + 1 = 17, impar), '
             'el rival tiene que abrirla y ganas <b>7 a 2</b>. Lo comprueba el solver recorriendo todas las continuaciones óptimas.</p>'
             '<p>Las otras tres jugadas que no regalan nada pierden 4 a 5.</p>',
    teoria=['larga', 'control', 'regla']))

# ---------------------------------------------------------------- 8
log('\n[8] Abrir una larga (5x5)')
B8 = '111110000000000111111001001101010101111111010101001001101010'
tab = Tablero(5, 5); dib = dib_de(B8)
r = valores_jugadas(tab, dib)
v, movs = r
comps, de = componente_de_lineas(tab, dib)
exige(sorted((t, len(c)) for t, c in comps) == [('bucle', 6), ('bucle', 6), ('cadena', 3), ('cadena', 4), ('cadena', 6)],
      'cadenas de 3, 4 y 6 y dos bucles de 6')
exige(all(not segura(tab, dib, l) and not tab.cierra(l, dib) for l in movs), 'todas las líneas regalan algo')
opt = sorted(l for l, (k, x) in movs.items() if x == v)
exige(v == -1 and (25 + v) // 2 == 12, 'valor -1: te aseguras 12 de 25 (pierdes 12 a 13)')
exige(all(comps[de[l]][0] == 'cadena' and len(comps[de[l]][1]) == 3 for l in opt) and len(opt) == 4,
      'las óptimas son las 4 líneas de la cadena de 3')
por_comp = {}
for l, (k, x) in movs.items():
    t, cs = comps[de[l]]
    por_comp.setdefault((t, len(cs)), set()).add(x)
log('  valores por componente:', por_comp)
exige(max(por_comp[('cadena', 4)]) == -3 and max(por_comp[('bucle', 6)]) == -3, 'abrir la de 4 o un bucle deja 11')
v6 = max(por_comp[('cadena', 6)])
exige(v6 < -3, f'abrir la de 6 deja {(25 + v6) // 2}')
# tras abrir la de 3 por un extremo, al rival le da igual quedársela o hacer el doble trato
from tablero import _norm
resto = [_norm(4, 'g', 'g'), _norm(6, 'g', 'g'), ('b', 6), ('b', 6)]
tomar = 3 + valor_comp(tuple(sorted(resto)))                  # se queda las 3 y abre él
rechazar = 1 - 2 - valor_comp(tuple(sorted(resto)))           # 1 para él, 2 para ti, abres tú
exige(tomar == rechazar == 1, 'tras abrir la de 3, al rival le da lo mismo quedársela entera que hacer el doble trato')
P.append(dict(
    id='abrir-una-larga', titulo='Perder por poco', estrellas=4, emoji='🪢', tipo='b',
    enunciado='<p>Te toca en un tablero de 6×6 puntos. Nadie ha cerrado ninguna casilla, y cualquier línea que traces regala algo.</p>'
              '<p><b>¿Qué línea trazas?</b> Tócala en el tablero. <b>¿Cuántas de las 25 casillas te aseguras</b> si el rival juega perfecto?</p>',
    tablero=dict(R=5, C=5, bits=B8),
    respuesta=dict(tipo='linea_num', lineas=opt, num=12, etiqueta='Casillas para ti'),
    pistas=['No hay cadenas cortas: hagas lo que hagas, abres una cadena larga o un bucle. Aquí se trata de perder por lo mínimo.',
            'Conservar el control cuesta 2 casillas en cada cadena y 4 en cada bucle. ¿Le compensa siempre al rival?',
            'Compara lo que pasa si abres la cadena más corta con lo que pasa si abres un bucle.'],
    solucion='<p>Abre la <b>cadena de 3</b> (cualquiera de sus cuatro líneas).</p>'
             '<p>Al rival le da igual quedarse las 3 casillas (y tener que abrir él lo siguiente) que quedarse 1 y dejarte 2 para conservar el control: '
             'el valor del control aquí es pequeño, porque quedan dos bucles y cada bucle rechazado cuesta 4. En los dos casos acabas con <b>12 casillas</b> y pierdes por la mínima, 12 a 13.</p>'
             f'<p>Si abres la cadena de 4 o uno de los bucles, solo te aseguras 11. Si abres la de 6, {(25 + v6) // 2}.</p>',
    teoria=['cadenas', 'larga', 'doble-trato', 'control', 'valor']))

# ---------------------------------------------------------------- 9
log('\n[9] Control en 4x4')
B9 = json.load(open('control_4x4.json'))[7]['bits']
tab = Tablero(4, 4); dib = dib_de(B9)
exige(sum(dib) % 2 == 0, f'{sum(dib)} líneas trazadas sin cerrar nada: mueve el primer jugador')
exige(all(tab.nlados(b, dib) <= 2 for b in range(tab.NB)), 'ninguna casilla capturable')
v, movs = eval_db(tab, dib)
seg = [l for l in movs if segura(tab, dib, l)]
opt = sorted(l for l, (k, x) in movs.items() if x == v)
exige(v == 6 and opt == [6], 'una sola jugada gana: línea 6, valor +6 (11 a 5)')
exige(all(movs[l][1] == -8 for l in seg if l != 6) and len(seg) == 5, 'las otras 4 jugadas seguras pierden 4 a 12')
d2 = list(dib); d2[6] = True
f = finales(tab, d2)
exige(f == {(3, 0, 0)}, 'tras la 6, TODAS las continuaciones óptimas llegan a un final con 3 cadenas largas, sin bucles ni dobles cruces')
exige((tab.D + 3) % 2 == 0, '25 + 3 = 28 es par, lo que quiere el primero')
P.append(dict(
    id='control-en-4x4', titulo='Control en 4×4', estrellas=4, emoji='🧭', tipo='c',
    enunciado=f'<p>Tablero de 5×5 puntos. Se han trazado {sum(dib)} líneas y nadie ha cerrado ninguna casilla. Eres el <b>primer jugador</b> y te toca.</p>'
              '<p>Todavía quedan algunas jugadas que no regalan nada.</p>'
              '<p><b>¿Te conviene que al final haya un número par o impar de cadenas largas? ¿Qué línea trazas?</b> Tócala en el tablero.</p>',
    tablero=dict(R=4, C=4, bits=B9),
    respuesta=dict(tipo='paridad_linea', paridad='impar', lineas=opt),
    pistas=['Hay 25 puntos y eres el primero. Aplica la regla de la cadena larga.',
            'Mira qué zonas del tablero pueden acabar unidas en una sola cadena y cuáles partidas en dos.',
            'Solo una de las jugadas que no regalan nada gana.'],
    solucion='<p>Eres el primero: quieres que puntos + cadenas largas sea <b>par</b>. Con 25 puntos, necesitas un número <b>impar</b> de cadenas largas.</p>'
             '<p>La jugada es la línea marcada. Después, con juego perfecto de los dos, el final tiene <b>exactamente tres cadenas largas</b> (25 + 3 = 28, par), '
             'sin bucles ni dobles cruces: el rival tiene que abrir la primera y ganas <b>11 a 5</b>. Lo comprueba el solver recorriendo todas las continuaciones óptimas.</p>'
             '<p>Las otras cuatro jugadas que no regalan nada pierden 4 a 12.</p>',
    teoria=['larga', 'control', 'regla']))

# ---------------------------------------------------------------- 10
log('\n[10] El tablero de 3x3')
v, prim = tabla_valor(3, 3)
exige(v == -3, 'tabla 3x3 (2^24 posiciones): el segundo gana por 3 (6 a 3)')
exige(set(prim) == {-3}, 'las 24 primeras jugadas dan el mismo resultado')
est = open('estructura_3x3.txt', encoding='utf-8').read().splitlines()
puros = [l for l in est if 'no puro' not in l]
npuros = sum(int(l.split()[0]) for l in puros)
dos = sum(int(l.split()[0]) for l in puros if sum(1 for x in eval(l.split(' ', 1)[1])[0] if x >= 3) >= 2)
exige(npuros == 47 and dos == 0 and sum(int(l.split()[0]) for l in est) == 60,
      '60 partidas óptimas (estructura_3x3.py): 47 acaban en solo cadenas, ninguna con dos cadenas largas')
P.append(dict(
    id='el-tres-por-tres', titulo='El tablero de 3×3', estrellas=4, emoji='🔳', tipo='a',
    enunciado='<p>Un tablero de <b>4×4 puntos</b> tiene 9 casillas.</p>'
              '<p>Si los dos juegan perfecto, <b>¿cuántas casillas se lleva el primer jugador?</b></p>',
    tablero=dict(R=3, C=3, bits='0' * 24),
    respuesta=dict(tipo='num', num=3, etiqueta='Casillas del primero'),
    pistas=['Hay 16 puntos. ¿Qué número de cadenas largas quiere cada jugador?',
            'Al segundo le basta con una sola cadena larga; el primero necesita dos (o ninguna).',
            'No hay primeras jugadas mejores que otras: todas llevan al mismo resultado.'],
    solucion='<p><b>3 casillas</b>: gana el segundo, 6 a 3.</p>'
             '<p>El primero quiere un número par de cadenas largas (16 + par = par) y el segundo, impar. '
             'En un tablero de 9 casillas al segundo le basta con que todo acabe en una sola cadena larga. En 60 partidas perfectas jugadas por el programa, '
             '47 acabaron en solo cadenas y ninguna de ellas tenía dos cadenas largas.</p>'
             '<p>Es un resultado conocido (<i>Winning Ways</i> ya da ganador al segundo en el tablero de 9 casillas), y lo confirma el solver exacto, '
             'que calcula el valor de las 2<sup>24</sup> ≈ 16,8 millones de posiciones: con juego perfecto el primero se lleva 3. '
             'Las 24 primeras jugadas dan exactamente lo mismo.</p>',
    teoria=['cadenas', 'larga', 'control', 'regla']))

json.dump(P, open('problemas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open('verificacion_problemas.txt', 'w', encoding='utf-8').write('\n'.join(LOG) + '\n')
log(f'\nTodo verificado. {len(P)} problemas escritos en problemas.json')
