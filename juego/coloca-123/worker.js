// coloca-123/worker.js — genera puzles en segundo plano para que la página no se congele.
import { genera } from './game.js?v=20261206a';

self.onmessage = e => {
  const { id, nivel, semilla } = e.data;
  try { self.postMessage({ id, puz: genera(nivel, semilla) }); }
  catch (err) { self.postMessage({ id, error: String(err) }); }
};
