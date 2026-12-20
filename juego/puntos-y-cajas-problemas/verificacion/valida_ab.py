"""Contrasta db.exe ab (alfa-beta) con db.exe eval (búsqueda completa)."""
import random, subprocess, sys
random.seed(int(sys.argv[1]) if len(sys.argv) > 1 else 3)
from tablero import Tablero, DB
def corre(modo, tab, bits):
    out = subprocess.run([DB, modo, str(tab.R), str(tab.C), bits], capture_output=True, text=True, check=True).stdout
    return [ln for ln in out.splitlines() if ln[:1] in 'VM']
tot = ok = 0
for R, C, n, minl in [(2, 3, 150, 0), (3, 3, 150, 4), (2, 4, 100, 2), (3, 4, 60, 10), (4, 4, 25, 19)]:
    tab = Tablero(R, C)
    for _ in range(n):
        k = random.randint(minl, tab.N - 1)
        lines = random.sample(range(tab.N), k)
        bits = ''.join('1' if l in lines else '0' for l in range(tab.N))
        a, b = corre('eval', tab, bits), corre('ab', tab, bits)
        tot += 1; ok += (a == b)
        if a != b: print('DIFERENCIA', R, C, bits)
    print(R, C, 'hechas', tot, 'iguales', ok, flush=True)
print('TOTAL', ok, 'de', tot, 'posiciones con todas sus jugadas iguales')
