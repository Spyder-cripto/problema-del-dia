/* cs.c — solver exacto de finales de Puntos y Cajas formados solo por cadenas
 * y bucles (en el dual: Cuerdas y Monedas, todas las monedas de grado 1 o 2).
 *
 * Componentes:  ggN  camino de N monedas con cuerda al suelo en los dos extremos
 *               gfN  camino con un extremo al suelo y el otro suelto (capturable)
 *               ffN  camino con los dos extremos sueltos
 *               bN   bucle de N monedas
 * Lee por la entrada estándar una posición por línea (componentes separadas
 * por espacios) y escribe el valor para quien mueve: la máxima diferencia de
 * casillas que se asegura de aquí al final, sin podas heurísticas.
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>

typedef uint64_t u64;
enum { LOOP = 0, FF = 1, GF = 2, GG = 3 };
#define CODE(n, t) ((uint16_t)(((n) << 2) | (t)))
#define LEN(c) ((c) >> 2)
#define TYP(c) ((c) & 3)

static u64 *K1, *K2; static int8_t *VAL; static u64 HM; static long used = 0;
static void hinit(int bits) {
    u64 s = 1ULL << bits; HM = s - 1;
    K1 = calloc(s, 8); K2 = calloc(s, 8); VAL = malloc(s);
    if (!K1 || !K2 || !VAL) { fprintf(stderr, "sin memoria\n"); exit(1); }
}
static void hclear(void) { memset(K1, 0, (HM + 1) * 8); memset(K2, 0, (HM + 1) * 8); used = 0; }

static void sortdesc(uint16_t *a, int k) {
    for (int i = 1; i < k; i++) { uint16_t x = a[i]; int j = i - 1; while (j >= 0 && a[j] < x) { a[j + 1] = a[j]; j--; } a[j + 1] = x; }
}
static void hashes(const uint16_t *a, int k, u64 *h1, u64 *h2) {
    u64 x = 1469598103934665603ULL, y = 0x9E3779B97F4A7C15ULL ^ (u64)k;
    for (int i = 0; i < k; i++) {
        x = (x ^ a[i]) * 1099511628211ULL;
        y += (u64)a[i] * 0xBF58476D1CE4E5B9ULL; y ^= y >> 29; y *= 0x94D049BB133111EBULL; y ^= y >> 32;
    }
    *h1 = x | 1; *h2 = y;
}

static uint16_t norm(int n, int e1g, int e2g) {
    int t = (e1g && e2g) ? GG : (e1g || e2g) ? GF : FF;
    return CODE(n, t);
}

static int solve(const uint16_t *st, int k);

/* hijo: quita st[i], añade piezas p[0..np-1] */
static int child(const uint16_t *st, int k, int i, const uint16_t *p, int np) {
    uint16_t a[80]; int m = 0;
    for (int j = 0; j < k; j++) if (j != i) a[m++] = st[j];
    for (int j = 0; j < np; j++) a[m++] = p[j];
    sortdesc(a, m);
    return solve(a, m);
}

static int solve(const uint16_t *st, int k) {
    if (k == 0) return 0;
    u64 h1, h2; hashes(st, k, &h1, &h2);
    u64 idx = h1 & HM;
    while (K1[idx]) { if (K1[idx] == h1 && K2[idx] == h2) return VAL[idx]; idx = (idx + 1) & HM; }
    int best = -127;
    for (int i = 0; i < k; i++) {
        if (i > 0 && st[i] == st[i - 1]) continue;       /* componentes iguales: basta una */
        int n = LEN(st[i]), t = TYP(st[i]);
        if (t == LOOP) {
            uint16_t p = CODE(n, FF);
            int v = -child(st, k, i, &p, 1);
            if (v > best) best = v;
            continue;
        }
        int e1g = (t == GG || t == GF), e2g = (t == GG);   /* gf: el extremo izquierdo va al suelo */
        int lo = e1g ? 0 : 1, hi = e2g ? n : n - 1;
        int sym = (t == GG || t == FF);
        for (int pp = lo; pp <= hi; pp++) {
            if (sym && pp > n - pp) break;
            uint16_t piezas[2]; int np = 0, cap = 0;
            int kl = pp, kr = n - pp;
            if (kl > 0) { if (kl == 1 && !e1g) cap++; else piezas[np++] = norm(kl, e1g, 0); }
            if (kr > 0) { if (kr == 1 && !e2g) cap++; else piezas[np++] = norm(kr, 0, e2g); }
            int c = child(st, k, i, piezas, np);
            int v = cap ? cap + c : -c;
            if (v > best) best = v;
        }
    }
    if (used < (long)(HM * 7 / 10)) {
        idx = h1 & HM; while (K1[idx]) idx = (idx + 1) & HM;
        K1[idx] = h1; K2[idx] = h2; VAL[idx] = (int8_t)best; used++;
    }
    return best;
}

int main(void) {
    hinit(25);
    char line[4096];
    while (fgets(line, sizeof line, stdin)) {
        uint16_t st[80]; int k = 0, bad = 0;
        for (char *tok = strtok(line, " \t\r\n"); tok; tok = strtok(NULL, " \t\r\n")) {
            int n;
            if (!strncmp(tok, "gg", 2)) { n = atoi(tok + 2); st[k++] = CODE(n, GG); }
            else if (!strncmp(tok, "gf", 2)) { n = atoi(tok + 2); st[k++] = CODE(n, GF); }
            else if (!strncmp(tok, "ff", 2)) { n = atoi(tok + 2); if (n < 2) bad = 1; st[k++] = CODE(n, FF); }
            else if (tok[0] == 'b') { n = atoi(tok + 1); st[k++] = CODE(n, LOOP); }
            else bad = 1;
            if (k >= 64) bad = 1;
        }
        if (bad) { printf("ERR\n"); fflush(stdout); continue; }
        if (used > (long)(HM * 6 / 10)) hclear();
        sortdesc(st, k);
        printf("%d\n", solve(st, k));
        fflush(stdout);
    }
    return 0;
}
