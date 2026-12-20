"""Textos de la teoría (página web y lámina). Redacción propia.
Cada apartado: (id, título, color, html, figura). Las figuras se dibujan en figuras.py."""

SECCIONES = [
    ('reglas', 'Reglas del juego', '#d81b60', '''
<p>Se juega en una rejilla rectangular de puntos. Por turnos, cada jugador une dos puntos <b>vecinos</b> (en horizontal o en vertical) con una línea.</p>
<p>Quien traza el <b>cuarto lado</b> de una casilla se la queda y <b>vuelve a jugar</b>. Si una línea cierra dos casillas a la vez, se queda las dos.</p>
<p>Cerrar una casilla <b>no es obligatorio</b>. Cuando ya están todas las líneas, gana quien tiene más casillas.</p>
<p class="e">m × n casillas: (m+1)(n+1) puntos y m(n+1) + n(m+1) líneas</p>''', None),

    ('turnos', 'Jugadas y turnos', '#e07000', '''
<p>Una <b>jugada</b> es una línea. Un <b>turno</b> es la serie de jugadas seguidas de un mismo jugador.</p>
<p>Todo turno acaba con una jugada que no cierra ninguna casilla, salvo el último, que acaba con la partida.</p>
<p>El primer jugador juega los turnos 1, 3, 5…; el segundo, los turnos pares.</p>''', None),

    ('cadenas', 'Cadenas y bucles', '#0e8a4e', '''
<p>Una jugada es <b>segura</b> si no deja ninguna casilla con tres lados. Al principio casi todas lo son; al final, ninguna.</p>
<p>Una <b>cadena</b> es una fila de casillas unidas, cada una con dos lados trazados, cuyos extremos dan al borde (o a una casilla con menos lados). Trazar cualquier línea de una cadena la <b>abre</b>: el rival puede cobrarla casilla a casilla.</p>
<p>Un <b>bucle</b> es una cadena cerrada sobre sí misma.</p>''', 'cadenas'),

    ('larga', 'Cadena larga y cadena corta', '#1565c0', '''
<p>Una cadena es <b>larga</b> si tiene <b>3 o más</b> casillas, y <b>corta</b> si tiene 1 o 2.</p>
<p>En una cadena larga, abra el rival por donde abra, puedes quedarte todas menos dos y terminar tu turno dentro de la misma cadena. En una de 2 el rival puede impedirlo (ver «Entrega dura»).</p>
<p>En un tablero rectangular los bucles tienen al menos 4 casillas y cuentan como largos.</p>''', None),

    ('entregas', 'Entrega dura y entrega blanda', '#6d28d9', '''
<p>Una cadena de 2 se puede abrir de dos maneras:</p>
<p><b>Entrega dura:</b> trazar la línea del <b>medio</b>, la que separa las dos casillas. Cada una queda con tres lados y el rival no puede devolvértelas a cambio del turno.</p>
<p><b>Entrega blanda:</b> trazar una línea de un <b>extremo</b>. El rival puede no cobrar y trazar la línea del otro extremo: te deja las dos casillas, que se cierran con una sola línea, y tras cobrarlas te toca mover a ti.</p>''', 'entregas'),

    ('doble-trato', 'Jugada de doble trato', '#b91c5c', '''
<p>Cuando te abren una cadena larga, puedes cobrar todas sus casillas menos las <b>dos últimas</b> y terminar con la línea del extremo: quedan dos casillas que se cierran con una sola línea.</p>
<p>El rival se queda esas dos, pero después <b>le toca mover a él</b>.</p>
<p>En un bucle se hace igual dejando <b>cuatro</b>: cobras todas menos cuatro y trazas la línea del medio de esas cuatro, que quedan como dos parejas.</p>''', 'doble-trato'),

    ('doble-cruce', 'Doble cruce', '#9a3412', '''
<p>Un <b>doble cruce</b> es una jugada que cierra <b>dos casillas</b> con una sola línea.</p>
<p>Casi siempre lo hace quien acepta las dos casillas de un doble trato. Un bucle rechazado produce dos dobles cruces.</p>''', 'doble-cruce'),

    ('identidad', 'Puntos + dobles cruces = turnos', '#0f766e', '''
<p>En cualquier partida, sea cual sea la forma del tablero:</p>
<p class="e">puntos + dobles cruces = turnos</p>
<p>Por qué: en una rejilla, líneas = casillas + puntos − 1. Cada línea o cierra casillas o termina un turno (menos la última). Las que cierran son casillas − dobles cruces, y las que terminan un turno son turnos − 1. Igualando, sale la identidad.</p>''', None),

    ('control', 'El control', '#a16207', '''
<p>Tiene el <b>control</b> quien consigue que el rival tenga que abrir la primera cadena larga.</p>
<p>Para <b>conservarlo</b>, hace el doble trato en cada cadena larga menos en la última, que se lleva entera. Le cuesta 2 casillas por cadena y 4 por bucle.</p>
<p>Las cadenas cortas se van regalando antes: normalmente el rival las cobra y después le toca abrir a él, así que cada cadena corta cambia quién tendrá que abrir la primera larga.</p>''', None),

    ('regla', 'Regla de la cadena larga', '#4338ca', '''
<p>El último turno es de quien tiene el control al final. Por la identidad, el primer jugador juega el último turno si <b>puntos + dobles cruces</b> es impar.</p>
<p>Si el control no cambia de manos, cada cadena larga menos la última da un doble cruce, y cada bucle, dos (uno si es lo último). De ahí la regla:</p>
<p class="e">1.º: quiere puntos + cadenas largas <b>par</b><br>2.º: quiere puntos + cadenas largas <b>impar</b></p>
<p>Los bucles no cambian la paridad. Los dobles cruces que ya se hayan hecho se suman a las cadenas largas. Es una guía, no una ley: puede fallar cuando al que lleva el control no le compensa conservarlo.</p>''', None),

    ('valor', '¿Compensa el control?', '#be123c', '''
<p>Cuando te abren una cadena larga puedes quedártela entera (y abrir tú lo siguiente) o hacer el doble trato (regalas 2 y abre el rival).</p>
<p>Llama V a la ventaja que sacarías en lo que queda si le toca abrir al rival. Sin contar las casillas que te llevas en los dos casos, el doble trato te deja V − 2 (regalas 2 y luego ganas V) y quedártela entera, 2 − V. El doble trato conviene si <b>V &gt; 2</b>; si V = 2, da igual.</p>
<p>Si solo quedan cadenas largas de a, b, c… casillas, el control vale</p>
<p class="e">(a − 4) + (b − 4) + (c − 4) + … + 4</p>
<p>cuando sale positivo; si no, vale 1 o 2. Con bucles vale menos, porque cada bucle rechazado cuesta 4.</p>''', None),
]

ETIQ = {s[0]: s[1] for s in SECCIONES}

FUENTE = ('E. R. Berlekamp, J. H. Conway y R. K. Guy, <i>Winning Ways for Your Mathematical Plays</i>, vol. 3, 2.ª ed. (A K Peters, 2003), '
          'cap. 16, «Dots-and-Boxes». Lectura recomendada: E. R. Berlekamp, <i>The Dots and Boxes Game: Sophisticated Child\'s Play</i> (A K Peters, 2000).')
