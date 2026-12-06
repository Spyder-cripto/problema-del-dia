// coloca-123/genera.mjs — genera los puzles fijos de cada nivel y los escribe en game.js.
//   node juego/coloca-123/genera.mjs
// Cada nivel: 6 puzles ordenados de menos a más difícil (el Fácil 1 es el acertijo original y no se toca).
// Solo escribe si todos tienen solución única y su dificultad encaja con el nivel.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as G from './game.js';

const ruta = fileURLToPath(new URL('./game.js', import.meta.url));
const POR_NIVEL = 6, CANDIDATOS = { facil: 10, medio: 12, dificil: 12, maestro: 12 };

const cod = puz => {
  const s = a => a.map(v => v || '.').join('');
  const filas = [];
  for (let r = 0; r < puz.n; r++) filas.push(puz.sol.slice(r * puz.n, r * puz.n + puz.n).map(v => v || '.').join(''));
  return `P(${puz.n}, ${puz.k}, '${s(puz.pistas.arriba)}', '${s(puz.pistas.abajo)}', '${s(puz.pistas.izq)}', '${s(puz.pistas.der)}', '${filas.join(' ')}')`;
};

const bloque = ['export const PUZLES = {'];
for (const L of G.NIVELES) {
  const lista = [];
  const vistos = new Set();
  for (let s = 1; lista.length < CANDIDATOS[L.id]; s++) {
    const p = G.genera(L.id, G.hashTexto(`fijo:${L.id}:${s}`));
    const c = G.califica(p);
    const key = cod(p);
    if (vistos.has(key) || !G.esUnico(p) || !G.CRITERIOS[L.id].ok({ nivel: c.nivel, sup: c.suposiciones, pistas: G.cuentaPistas(p.pistas) })) continue;
    vistos.add(key);
    lista.push({ p, sup: c.suposiciones, pistas: G.cuentaPistas(p.pistas) });
  }
  // menos pistas y menos suposiciones primero; nos quedamos con un abanico repartido
  lista.sort((a, b) => a.sup - b.sup || b.pistas - a.pistas);
  const quiero = L.id === 'facil' ? POR_NIVEL - 1 : POR_NIVEL;
  const elegidos = [];
  for (let i = 0; i < quiero; i++) elegidos.push(lista[Math.round(i * (lista.length - 1) / Math.max(1, quiero - 1))]);
  bloque.push(`  ${L.id}: [`);
  if (L.id === 'facil') {
    bloque.push(`    // Acertijo original («Coloca 1, 2 y 3», Junio Puzzles, 6-12-2026)`);
    bloque.push(`    ${cod(G.PUZLES.facil[0])},`);
  }
  for (const e of elegidos) bloque.push(`    ${cod(e.p)}, // ${e.pistas} pistas, ${e.sup} suposiciones`);
  bloque.push('  ],');
  console.log(L.id, elegidos.map(e => `${e.pistas}p/${e.sup}s`).join('  '));
}
bloque.push('};');

const src = readFileSync(ruta, 'utf8');
const a = src.indexOf('export const PUZLES = {'), b = src.indexOf('};', a) + 2;
writeFileSync(ruta, src.slice(0, a) + bloque.join('\n') + src.slice(b));
console.log('game.js actualizado');
