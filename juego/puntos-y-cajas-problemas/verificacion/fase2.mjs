// fase2.mjs — comprueba la máquina de juego/dots-and-boxes/ contra db.c y cs.c.
//   gcc -O2 db.c -o /tmp/db && gcc -O2 cs.c -o /tmp/cs && node fase2.mjs /tmp/db /tmp/cs [parte]
// partes: finales | posiciones | tabla3 | regla | estima   (sin parte: todas)
import { spawnSync } from 'node:child_process';
import { Cerebro, valorFinal } from '../../dots-and-boxes/cerebro.js';
import { game, buscaPar } from '../../dots-and-boxes/game.js';
const [, , DB, CS, parte] = process.argv, toca = (p) => !parte || parte === p;
const el = (a) => a[Math.random() * a.length | 0], num = (a, b) => a - b;
let mal = 0;
const di = (t, n, f) => { mal += f; console.log(`${t}: ${n} comprobados, ${f} discrepancias`); };
const c = (exe, args, lineas) => spawnSync(exe, args, { input: lineas.join('\n') + '\n', encoding: 'utf8', maxBuffer: 1e8 }).stdout.trim().split('\n');

if (toca('finales')){                     // cadenas y bucles al azar, hasta 20 cajas
  const F = [], J = [];
  while (F.length < 3000){
    const k = [], b = []; let t = 0; const m = 4 + Math.random() * 16;
    while (t < m){ const n = Math.random() < .25 ? el([4, 6, 8]) : 0; if (n) b.push(n); const q = n || 1 + (Math.random() * 7 | 0); if (!n) k.push(q); t += q; }
    if (k.length + b.length > 7) continue;
    F.push([...k.map(n => 'gg' + n), ...b.map(n => 'b' + n)].join(' ')); J.push(valorFinal(k.sort(num), b.sort(num)));
  }
  const o = c(CS, [], F).map(Number); di('Finales (cs.c)', o.length, o.filter((v, i) => v !== J[i]).length);
}
if (toca('posiciones')) for (const [R, C, q, n] of [[2, 2, 12, 300], [2, 3, 17, 300], [3, 3, 20, 400], [3, 4, 20, 400], [4, 4, 20, 400], [5, 5, 20, 300], [4, 5, 20, 300]]){
  const z = new Cerebro(R, C), P = [];
  for (let i = 0; i < n; i++){             // posiciones al azar, con y sin cajas regaladas
    const ln = new Array(z.N).fill(0), k = z.N - q + (Math.random() * 8 | 0), modo = Math.random(); z.pon(ln);
    for (let p = 0; p < k; p++){ const lib = ln.map((x, L) => x ? -1 : L).filter(L => L >= 0), s = lib.filter(L => z.segura(L)); const L = el(s.length && modo < .75 ? s : lib); z.traza(L); ln[L] = 1; }
    P.push(ln);
  }
  const o = c(DB, ['abmany', R, C], P.map(l => l.join(''))).map(x => +x.split(' ')[1]);
  di(`Posiciones ${R}x${C} (db.c)`, o.length, o.filter((v, i) => v !== z.exacto(P[i])).length);
}
if (toca('tabla3')){                       // 3×3: el Experto no pierde ni una caja frente a la tabla completa
  const z = new Cerebro(3, 3), N = 24, FULL = (1 << N) - 1, T = new Int8Array(1 << N);
  const bm = z.bl.map(ls => ls.reduce((m, L) => m | 1 << L, 0));
  const cierra = (L, m) => { let k = 0; for (const b of [z.la[L], z.lb[L]]) if (b >= 0 && (bm[b] & ~m) === 1 << L) k++; return k; };
  for (let m = FULL - 1; m >= 0; m--){ let best = -99; for (let L = 0; L < N; L++) if (!(m >> L & 1)){ const k = cierra(L, m), h = T[m | 1 << L], v = k ? k + h : -h; if (v > best) best = v; } T[m] = best; }
  let n = 0, f = 0; const fin = Date.now() + 25000;
  while (Date.now() < fin){                // partidas del Experto contra jugadas al azar o buenas a medias
    let s = game.initial('3'), m = 0; const p = Math.random(), yo = Math.random() < .5 ? 0 : 1;
    while (!game.isTerminal(s)){
      let L;
      if (s.turn === yo){ L = game.chooseMove(s, { nivel: 'experto' }); const k = cierra(L, m), h = T[m | 1 << L]; n++; if ((k ? k + h : -h) !== T[m]) f++; }
      else L = Math.random() < p ? el(game.legalMoves(s)) : game.chooseMove(s, { nivel: 'aficionado' });
      s = game.apply(s, L); m |= 1 << L;
    }
  }
  di('Jugadas del Experto en 3x3 (tabla)', n, f);
}
const azar = (z, t, quedan) => {           // posición a la que se llega jugando seguro al azar
  let s = game.initial(t); z.pon(s.lines);
  for (;;){ const g = game.legalMoves(s).filter(L => z.segura(L)); if (g.length <= quedan) return s; const L = el(g); z.traza(L); s = game.apply(s, L); }
};
if (toca('regla')) for (const t of ['3', '4', '5']){   // quién busca «par», en finales formados solo por cadenas
  const z = new Cerebro(+t, +t), fin = Date.now() + 8000; let n = 0, ok = 0;
  while (Date.now() < fin){
    const s = azar(z, t, 0), x = z.cadenas(), largas = x.filter(c => c.cajas.length > 2).length;
    if (!largas || x.some(c => c.bucle) || z.g.some(g => g > 2)) continue;
    const v = z.exacto(s.lines); if (!v) continue;
    n++; if ((largas % 2 ? 1 - buscaPar(s) : buscaPar(s)) === (v > 0 ? s.turn : 1 - s.turn)) ok++;
  }
  console.log(`Regla de la cadena larga ${t}x${t}: acierta ${(100 * ok / n).toFixed(1)} % de ${n} finales solo de cadenas`);
}
if (toca('estima')) for (const [t, seg] of [['4', 20], ['5', 14]]){   // la estimación contra el valor exacto
  const z = new Cerebro(+t, +t), fin = Date.now() + 28000, c = { mucha: [0, 0], algo: [0, 0], igualada: [0, 0] };
  while (Date.now() < fin){
    const s = azar(z, t, seg), v = z.exacto(s.lines, 15000); if (!v) continue;
    const e = z.estima(s.lines, 0, 150), k = c[Math.abs(e) > .5 ? 'mucha' : Math.abs(e) > .15 ? 'algo' : 'igualada'];
    k[1]++; if (e > 0 === v > 0) k[0]++;
  }
  console.log(`Estimación ${t}x${t} con ${seg} jugadas seguras: ` + Object.entries(c).map(([k, [a, b]]) => `${k} ${a}/${b}`).join(', '));
}
console.log(mal ? 'HAY DISCREPANCIAS' : 'TODO COINCIDE'); process.exit(mal ? 1 : 0);
