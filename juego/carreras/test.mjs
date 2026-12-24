// node juego/carreras/test.mjs
import * as G from './game.js';
let ok = 0, mal = 0;
const comprueba = (c, m) => { if (c) ok++; else { mal++; console.log('  ✗', m); } };
for (const c of G.CIRCUITOS){
  const t0 = Date.now(), P = G.pista(c.key), ms = Date.now() - t0;
  // Búsqueda hacia delante independiente, usando las reglas de verdad (con salidas de pista incluidas).
  const corre = (conFuera, i) => {
    const capas = [[]], visto = new Map(); let s0 = G.inicial(c.key, 1);
    [s0.coches[0].x, s0.coches[0].y] = P.salida[i]; capas[0].push(s0);
    for (let d = 0; d < 200; d++){
      for (const s of capas[d] || []){
        const a = s.coches[0], k = [a.x, a.y, a.vx, a.vy].join();
        if (visto.has(k)) continue; visto.set(k, d);
        if (!conFuera && d % 3 === 0) G.opciones(s).length === 9 || comprueba(false, 'no hay nueve opciones');
        for (const o of G.opciones(s)){
          if (!o.vale || (o.tipo === 'fuera' && !conFuera)) continue;
          const n = G.mueve(s, o.ax, o.ay); n.coches[0].camino = [];
          if (n.fin) return n.ronda;
          (capas[n.ronda - 1] ||= []).push(n);
        }
      }
    }
  };
  const limpio = corre(false, 0), sucio = corre(true, 0);
  comprueba(limpio === P.par, c.key + ': par ' + P.par + ' y búsqueda directa ' + limpio);
  comprueba(sucio >= limpio, c.key + ': sale a cuenta salirse (' + sucio + ' < ' + limpio + ')');
  comprueba(G.perfecta(c.key).length === P.par + 1, c.key + ': la trazada perfecta no dura el par');
  // partidas entre máquinas: siempre acaban, nunca dos coches en la misma casilla, siempre en pista
  const media = {}; let empates = 0, v = [0, 0], fuera = 0;
  for (const n of Object.keys(G.NIVELES)){
    let suma = 0; const T = 60;
    for (let j = 0; j < T; j++){ let s = G.inicial(c.key, 1), g = 0; while (!s.fin && g++ < 500){ const o = G.elige(s, n); s = G.mueve(s, o.ax, o.ay); } comprueba(s.fin, n + ' no acaba'); suma += s.ronda; fuera += s.coches[0].salidas; }
    media[n] = (suma / T).toFixed(1);
  }
  for (let j = 0; j < 60; j++){
    let s = G.inicial(c.key, 2), g = 0;
    while (!s.fin && g++ < 1000){
      const l = G.opciones(s).filter(o => o.vale), o = j % 2 ? G.elige(s, 'dificil') : Math.random() < 0.3 ? l[(Math.random() * l.length) | 0] : G.elige(s, 'media');
      s = G.mueve(s, o.ax, o.ay);
      const [a, b] = s.coches;
      for (const q of s.coches) if (!q.meta) comprueba(G.lugar(P, q.x, q.y) >= 0, c.key + ': coche fuera de la pista');
      if (!a.meta && !b.meta) comprueba(a.x !== b.x || a.y !== b.y, c.key + ': dos coches en el mismo punto');
    }
    comprueba(s.fin, c.key + ': carrera sin final');
    if (j % 2){ const w = G.ganador(s); if (w === null) empates++; else v[w]++; }
  }
  const D = P.salida.map(([x, y]) => P.D[G.estado(P, x, y, 0, 0)]);
  let vm = 0; const cam = G.perfecta(c.key); for (let i = 1; i < cam.length; i++) vm = Math.max(vm, Math.abs(cam[i][0] - cam[i - 1][0]), Math.abs(cam[i][1] - cam[i - 1][1]));
  comprueba(vm < G.VMAX, 'VMAX se queda corto');
  console.log(c.key, 'par', P.par, 'con salidas', sucio, 'salidas', D.join('/'), 'medias', JSON.stringify(media), 'perfecta-perfecta', v.join('-'), 'empates', empates, 'vel.máx', vm, 'fuera(IA)', fuera, ms + ' ms');
}
console.log(ok + ' bien, ' + mal + ' mal'); process.exit(mal ? 1 : 0);
