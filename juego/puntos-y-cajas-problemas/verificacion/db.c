/* db.c — solver exacto de Puntos y Cajas (Dots and Boxes).
 *
 * Tablero de R filas por C columnas de CASILLAS ((R+1)x(C+1) puntos).
 * Numeración de las líneas:
 *   horizontales h(r,c), r=0..R, c=0..C-1  ->  r*C + c
 *   verticales   v(r,c), r=0..R-1, c=0..C  ->  H + r*(C+1) + c,  con H=(R+1)*C
 * Casilla (r,c): lados h(r,c), h(r+1,c), v(r,c), v(r,c+1).
 *
 * Valor de una posición = máxima diferencia (casillas propias - ajenas) que
 * puede asegurarse, de aquí al final, quien mueve. Si una jugada cierra k>0
 * casillas, el mismo jugador vuelve a mover: val = k + V(hijo); si no cierra
 * ninguna, val = -V(hijo). Completar casilla NO es obligatorio.
 *
 * Modos:
 *   db table R C [partidas semilla]   tabla completa 2^N (N<=27). Imprime el
 *        valor del tablero vacío y juega partidas ÓPTIMAS (desempates al azar)
 *        comprobando  puntos + dobles cruces = turnos.
 *   db eval  R C bits                 bits = cadena de N ceros/unos (1 = línea
 *        trazada). Búsqueda con memoria (tabla hash). Imprime el valor y el de
 *        cada jugada legal:  "V <v>"  y  "M <línea> <cierra> <valor>".
 *   db ab R C bits                    igual que eval pero con poda alfa-beta
 *        exacta (cotas en tabla hash); mismos resultados, mucho más rápido.
 *   db abmany R C                     como evalmany, con alfa-beta.
 *   db evalmany R C                   como eval, pero lee muchas cadenas por
 *        la entrada estándar (una por línea) y solo imprime "V <v>" por cada una.
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>

typedef uint64_t u64;
static int R, C, N, H, NB, D;
static u64 boxmask[64];
static int adjn[64], adj[64][2];

static void setup(int r, int c) {
    R = r; C = c; H = (R + 1) * C; N = H + R * (C + 1); NB = R * C; D = (R + 1) * (C + 1);
    if (N > 63) { fprintf(stderr, "demasiadas líneas (%d)\n", N); exit(1); }
    memset(adjn, 0, sizeof adjn);
    for (int i = 0; i < R; i++) for (int j = 0; j < C; j++) {
        int b = i * C + j;
        int l[4] = { i * C + j, (i + 1) * C + j, H + i * (C + 1) + j, H + i * (C + 1) + j + 1 };
        boxmask[b] = 0;
        for (int k = 0; k < 4; k++) { boxmask[b] |= 1ULL << l[k]; adj[l[k]][adjn[l[k]]++] = b; }
    }
}

static inline int completes(int l, u64 m) {
    int k = 0;
    for (int a = 0; a < adjn[l]; a++) { u64 bm = boxmask[adj[l][a]]; if ((bm & ~m) == (1ULL << l)) k++; }
    return k;
}

/* ---------- modo tabla ---------- */
static int8_t *T;
static u64 rng = 88172645463325252ULL;
static u64 xr(void) { rng ^= rng << 13; rng ^= rng >> 7; rng ^= rng << 17; return rng; }

static void mode_table(int games, u64 seed) {
    if (N > 27) { fprintf(stderr, "N=%d demasiado grande para la tabla\n", N); exit(1); }
    u64 full = (1ULL << N) - 1, sz = 1ULL << N;
    T = malloc(sz); if (!T) { fprintf(stderr, "sin memoria\n"); exit(1); }
    T[full] = 0;
    for (u64 m = full; m-- > 0;) {
        int best = -128;
        for (int l = 0; l < N; l++) if (!(m >> l & 1)) {
            u64 m2 = m | (1ULL << l); int k = completes(l, m);
            int v = k ? k + T[m2] : -T[m2];
            if (v > best) best = v;
        }
        T[m] = (int8_t)best;
    }
    printf("TABLERO %dx%d casillas (%d puntos, %d lineas): valor para el 1.o = %d\n", R, C, D, N, T[0]);
    /* valores de las primeras jugadas */
    printf("PRIMERAS");
    for (int l = 0; l < N; l++) printf(" %d", -T[1ULL << l]);
    printf("\n");
    if (games <= 0) return;
    rng = seed ? seed : rng;
    int ok = 0, bad = 0; long sumX = 0, sumT = 0; int maxX = 0;
    for (int g = 0; g < games; g++) {
        u64 m = 0; int turns = 1, X = 0, player = 0, score[2] = { 0, 0 };
        while (m != full) {
            int cand[64], nc = 0, best = -128;
            for (int l = 0; l < N; l++) if (!(m >> l & 1)) {
                u64 m2 = m | (1ULL << l); int k = completes(l, m);
                int v = k ? k + T[m2] : -T[m2];
                if (v > best) { best = v; nc = 0; }
                if (v == best) cand[nc++] = l;
            }
            int l = cand[xr() % nc]; int k = completes(l, m);
            m |= 1ULL << l; score[player] += k;
            if (k == 2) X++;
            if (k == 0 && m != full) { player ^= 1; turns++; }
        }
        if (turns == D + X) ok++; else bad++;
        if (score[0] - score[1] != T[0]) { fprintf(stderr, "partida no óptima?\n"); exit(2); }
        sumX += X; sumT += turns; if (X > maxX) maxX = X;
    }
    printf("OPTIMAS %d partidas: identidad cumplida %d, fallos %d; turnos medios %.3f, dobles cruces medios %.3f (max %d)\n",
           games, ok, bad, (double)sumT / games, (double)sumX / games, maxX);
}

/* ---------- modo eval (memoria hash) ---------- */
static u64 *HK; static int8_t *HV; static u64 HMASK; static long nstored = 0;
static void hinit(int bits) {
    u64 sz = 1ULL << bits; HMASK = sz - 1;
    HK = calloc(sz, sizeof(u64)); HV = malloc(sz);
    if (!HK || !HV) { fprintf(stderr, "sin memoria hash\n"); exit(1); }
}
static inline u64 hh(u64 k) { k ^= k >> 33; k *= 0xff51afd7ed558ccdULL; k ^= k >> 33; k *= 0xc4ceb9fe1a85ec53ULL; k ^= k >> 33; return k; }
static u64 FULL;
static int solve(u64 m) {
    if (m == FULL) return 0;
    u64 key = m | (1ULL << 63), i = hh(m) & HMASK;
    while (HK[i]) { if (HK[i] == key) return HV[i]; i = (i + 1) & HMASK; }
    int best = -128;
    for (int l = 0; l < N; l++) if (!(m >> l & 1)) {
        u64 m2 = m | (1ULL << l); int k = completes(l, m);
        int v = k ? k + solve(m2) : -solve(m2);
        if (v > best) best = v;
    }
    if ((u64)nstored < HMASK * 7 / 10) {
        i = hh(m) & HMASK;
        while (HK[i]) i = (i + 1) & HMASK;
        HK[i] = key; HV[i] = (int8_t)best; nstored++;
    }
    return best;
}
static u64 parse_bits(const char *s) {
    if ((int)strlen(s) < N) { fprintf(stderr, "cadena corta (%d < %d)\n", (int)strlen(s), N); exit(1); }
    u64 m = 0; for (int l = 0; l < N; l++) if (s[l] == '1') m |= 1ULL << l;
    return m;
}
static void mode_eval(const char *bits) {
    FULL = (N == 64) ? ~0ULL : ((1ULL << N) - 1);
    u64 m = parse_bits(bits);
    printf("V %d\n", solve(m));
    for (int l = 0; l < N; l++) if (!(m >> l & 1)) {
        u64 m2 = m | (1ULL << l); int k = completes(l, m);
        printf("M %d %d %d\n", l, k, k ? k + solve(m2) : -solve(m2));
    }
    printf("ESTADOS %ld\n", nstored);
}
static void mode_evalmany(void) {
    FULL = (1ULL << N) - 1;
    char buf[256];
    while (fgets(buf, sizeof buf, stdin)) {
        if ((int)strlen(buf) < N) continue;
        if (nstored > (long)(HMASK * 6 / 10)) { memset(HK, 0, (HMASK + 1) * sizeof(u64)); nstored = 0; }
        printf("V %d\n", solve(parse_bits(buf)));
        fflush(stdout);
    }
}


/* ---------- modo ab: alfa-beta exacta con tabla de cotas ---------- */
static u64 *AK; static int8_t *ALO, *AHI; static u64 AM; static long aused = 0;
static void abinit(int bits) {
    u64 sz = 1ULL << bits; AM = sz - 1;
    AK = calloc(sz, 8); ALO = malloc(sz); AHI = malloc(sz);
    if (!AK || !ALO || !AHI) { fprintf(stderr, "sin memoria ab\n"); exit(1); }
}
static int nsides(int b, u64 m) { return __builtin_popcountll(boxmask[b] & m); }
static int ab(u64 m, int alpha, int beta) {
    if (m == FULL) return 0;
    u64 key = m | (1ULL << 63), i = hh(m) & AM;
    int lo = -127, hi = 127; long slot = -1;
    while (AK[i]) { if (AK[i] == key) { lo = ALO[i]; hi = AHI[i]; slot = (long)i; break; } i = (i + 1) & AM; }
    if (lo == hi) return lo;
    if (lo >= beta) return lo;
    if (hi <= alpha) return hi;
    if (lo > alpha) alpha = lo;
    if (hi < beta) beta = hi;
    int a0 = alpha, b0 = beta;
    /* orden: cierran, seguras, el resto */
    int ord[64], no = 0, rest[64], nr = 0, seg[64], ns = 0;
    for (int l = 0; l < N; l++) if (!(m >> l & 1)) {
        if (completes(l, m)) { ord[no++] = l; continue; }
        int safe = 1;
        for (int a = 0; a < adjn[l]; a++) if (nsides(adj[l][a], m) >= 2) safe = 0;
        if (safe) seg[ns++] = l; else rest[nr++] = l;
    }
    for (int j = 0; j < ns; j++) ord[no++] = seg[j];
    for (int j = 0; j < nr; j++) ord[no++] = rest[j];
    int best = -127;
    for (int j = 0; j < no; j++) {
        int l = ord[j]; u64 m2 = m | (1ULL << l); int k = completes(l, m), v;
        if (k) v = k + ab(m2, alpha - k, beta - k);
        else v = -ab(m2, -beta, -alpha);
        if (v > best) best = v;
        if (best > alpha) alpha = best;
        if (alpha >= beta) break;
    }
    /* guardar cota */
    int nlo = lo, nhi = hi;
    if (best <= a0) { if (best < nhi) nhi = best; }
    else if (best >= b0) { if (best > nlo) nlo = best; }
    else { nlo = nhi = best; }
    if (slot >= 0) { ALO[slot] = (int8_t)nlo; AHI[slot] = (int8_t)nhi; }
    else if ((u64)aused < AM * 7 / 10) {
        i = hh(m) & AM; while (AK[i]) i = (i + 1) & AM;
        AK[i] = key; ALO[i] = (int8_t)nlo; AHI[i] = (int8_t)nhi; aused++;
    }
    return best;
}
static int abexact(u64 m) { return ab(m, -127, 127); }
static void mode_ab(const char *bits, int all) {
    FULL = (1ULL << N) - 1;
    u64 m = parse_bits(bits);
    printf("V %d\n", abexact(m));
    if (all) for (int l = 0; l < N; l++) if (!(m >> l & 1)) {
        u64 m2 = m | (1ULL << l); int k = completes(l, m);
        printf("M %d %d %d\n", l, k, k ? k + abexact(m2) : -abexact(m2));
    }
    printf("ESTADOS %ld\n", aused);
}
static void mode_abmany(void) {
    FULL = (1ULL << N) - 1;
    char buf[256];
    while (fgets(buf, sizeof buf, stdin)) {
        if ((int)strlen(buf) < N) continue;
        if (aused > (long)(AM * 6 / 10)) { memset(AK, 0, (AM + 1) * 8); aused = 0; }
        printf("V %d\n", abexact(parse_bits(buf)));
        fflush(stdout);
    }
}

int main(int argc, char **argv) {
    if (argc < 4) { fprintf(stderr, "uso: db table|eval|evalmany R C ...\n"); return 1; }
    setup(atoi(argv[2]), atoi(argv[3]));
    if (!strcmp(argv[1], "table")) mode_table(argc > 4 ? atoi(argv[4]) : 0, argc > 5 ? strtoull(argv[5], 0, 10) : 0);
    else if (!strcmp(argv[1], "eval")) { hinit(26); mode_eval(argv[4]); }
    else if (!strcmp(argv[1], "evalmany")) { hinit(26); mode_evalmany(); }
    else if (!strcmp(argv[1], "ab")) { abinit(26); mode_ab(argv[4], 1); }
    else if (!strcmp(argv[1], "abmany")) { abinit(26); mode_abmany(); }
    else { fprintf(stderr, "modo desconocido\n"); return 1; }
    return 0;
}
