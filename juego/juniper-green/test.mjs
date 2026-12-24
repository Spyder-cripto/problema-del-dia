// node juego/juniper-green/test.mjs — compara la teoría de las parejas con fuerza bruta.
import { game, ganadoras, CONFIGS } from './game.js';
let ok = 0, mal = 0;
const comprueba = (c, m) => { if (c) ok++; else { mal++; console.log('  ✗', m); } };

function fuerza(n){
  const memo = new Map();
  const gana = (s) => {
    const k = game.key(s);
    if (!memo.has(k)) memo.set(k, game.legalMoves(s).some(m => !gana(game.apply(s, m))));
    return memo.get(k);
  };
  return gana;
}
// 1) todas las posiciones alcanzables con pocas fichas; 2) partidas al azar con más.
let vistas = 0;
for (let n = 2; n <= 14; n++){
  const gana = fuerza(n), hechas = new Set();
  const recorre = (s) => {
    const k = game.key(s); if (hechas.has(k)) return; hechas.add(k); vistas++;
    const real = game.legalMoves(s).filter(m => !gana(game.apply(s, m)));
    comprueba(real.join() === ganadoras(s).join(), 'n=' + n + ' tras ' + s.taken);
    for (const m of game.legalMoves(s)) recorre(game.apply(s, m));
  };
  recorre({ n, turn: 0, taken: [] });
}
for (let n = 16; n <= 26; n += 2){
  const gana = fuerza(n);
  for (let p = 0; p < 12; p++){
    let s = { n, turn: 0, taken: [] };
    while (!game.isTerminal(s)){
      const l = game.legalMoves(s);
      if (s.taken.length >= 2) comprueba(l.filter(m => !gana(game.apply(s, m))).join() === ganadoras(s).join(), 'n=' + n + ' tras ' + s.taken);
      s = game.apply(s, l[(Math.random() * l.length) | 0]);
    }
  }
}
// 3) datos del artículo: con 3 y 8 gana el primero; con 2, 4, 5, 6 y 7, el segundo; 22 y 26 ganan con 40.
//    El artículo pone también el 9 como victoria del primero, pero la fuerza bruta (punto 1) da el segundo.
const abre = (n) => ganadoras({ n, turn: 0, taken: [] });
for (const n of [3, 8]) comprueba(abre(n).length > 0, 'n=' + n + ' debería ganarlo el primero');
for (const n of [2, 4, 5, 6, 7, 9]) comprueba(!abre(n).length, 'n=' + n + ' debería ganarlo el segundo');
comprueba(abre(40).includes(22) && abre(40).includes(26), 'con 40 ganan 22 y 26');
// 4) en todos los tableros puede ganar quien empieza, y la máquina perfecta gana a la que juega al azar.
for (const c of CONFIGS){
  console.log(c.n + ' fichas: aperturas ganadoras', abre(c.n).join(' '));
  comprueba(abre(c.n).length > 0, c.n + ' fichas: el primero debería poder ganar');
  for (let p = 0; p < 40; p++){
    let s = game.initial(c.key);
    while (!game.isTerminal(s)){
      const l = game.legalMoves(s);
      s = game.apply(s, s.turn === 0 ? game.chooseMove(s, { nivel: 'dificil' }) : l[(Math.random() * l.length) | 0]);
    }
    comprueba(game.winner(s) === 0, c.n + ': la jugadora perfecta pierde');
  }
}
console.log(vistas + ' posiciones exhaustivas · ' + ok + ' bien, ' + mal + ' mal');
process.exit(mal ? 1 : 0);
