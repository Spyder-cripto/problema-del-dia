# Puntos y Cajas: cómo se comprobó todo

Programas y resultados que respaldan los problemas, la teoría y la lámina de
`juego/puntos-y-cajas-problemas/`. Teoría según *Winning Ways for your
Mathematical Plays*, vol. 3, cap. 16 (Berlekamp, Conway y Guy, 2.ª ed., 2003),
redactada con palabras propias.

## Programas

| Archivo | Qué hace |
|---|---|
| `db.c` | Solver exacto (minimax con memoria sobre la máscara de líneas). Modos `table` (tablero entero), `eval`, `ab` (alfa-beta exacto con tabla de cotas). `gcc -O2 db.c -o db.exe` |
| `cs.c` | Solver de finales hechos solo de cadenas y bucles (componentes). Contrastado con `db.exe`. |
| `tablero.py` | Tablero, numeración de líneas, cadenas y bucles, puente a los dos solvers. |
| `verificar.py` | Identidad «puntos + dobles cruces = turnos» y generación de finales al azar. |
| `regla.py` | Regla de la cadena larga contra el juego perfecto: `python regla.py sin|con N semilla`. |
| `problemas.py` | Define y **verifica** los 10 problemas; si falla una comprobación, no escribe nada. |
| `finales_optimos.py`, `estructura_3x3.py`, `control.py`, `explorar.py`, `valida_ab.py`, `ver.py` | Ayudas: continuaciones óptimas, búsqueda de posiciones, validación del alfa-beta, dibujo en texto. |
| `fase2.mjs` | Comprueba la máquina del juego (`juego/dots-and-boxes/cerebro.js`) contra `db.c`, `cs.c` y la tabla completa del 3×3. |
| `generador/` | Copia de los scripts que generan las páginas (`web.py`), la teoría, la lámina PDF y las imágenes. |

## Resultados

- **Tableros pequeños** (`res_identidad.txt`): valores exactos para el primer jugador:
  1×1 −1, 1×2 0, 2×2 +2, 1×3 −1, 1×4 0, 2×3 −2, 1×5 −1, 2×4 +2, 3×3 −3 (6 a 3).
  Coinciden con los datos conocidos.
- **Identidad** (`res_identidad.txt`): 66.000 partidas al azar y heurísticas (de 1×1 a 8×8)
  y 27.000 partidas óptimas (9 tableros): las 93.000 la cumplen.
- **Regla de la cadena larga** (`regla_sin.*`, `regla_con.*`, `resumen_verificacion.json`):
  18.000 finales al azar (3×3 a 5×6, con y sin sacrificios previos). Quien tiene el control
  según la regla saca más casillas de las que quedan en el 93,4 %. Sin bucles falla o empata
  solo en 96 de 12.301 finales; con bucles, en 1.097 de 5.699.
- **Valor del control** con solo cadenas largas, Σ(a−4)+4 (si sale ≤ 0, el control vale 1 o 2):
  comprobado en 2.601 finales.
- **Problemas** (`verificacion_problemas.txt`): cada respuesta, cada jugada ganadora y cada
  afirmación de pistas y soluciones, comprobada por el solver.
- **Máquina del juego** (`fase2.mjs`): 0 discrepancias en 3.000 finales (`cs.c`), 2.300 posiciones
  de 2×2 a 5×5 (`db.c`) y 2,6 millones de jugadas del Experto en 3×3 (tabla completa).
