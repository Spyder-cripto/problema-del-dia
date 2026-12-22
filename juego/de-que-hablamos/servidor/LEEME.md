# Servidor de «¿De qué hablamos?»

Permite que cualquiera pregunte lo que quiera en el juego y le conteste Claude, sin cuenta de nada. `worker.js` guarda la clave y solo devuelve «sí», «no» o «no válida». Si falla o se acaba el cupo, el juego contesta por palabras clave.

Los nombres de los botones pueden variar un poco.

## 1. Clave de la API (platform.claude.com)

1. Crear una cuenta. Es distinta de la suscripción de claude.ai.
2. En **Billing**, comprar saldo (mínimo 5 $) y dejar **auto-reload desactivado**. Ese saldo es el tope firme: cuando se acaba, no se cobra más.
3. En **API Keys**, crear una clave y copiarla. No se pega en ningún chat ni en GitHub.

## 2. Servidor (dash.cloudflare.com, plan gratuito)

1. Crear una cuenta y entrar en **Workers & Pages**.
2. **Create application**, plantilla **Hello World**, nombre `de-que-hablamos`, **Deploy**.
3. **Edit code**: borrar lo que haya, pegar `worker.js` entero y **Deploy**.
4. En **Workers KV**, crear un espacio llamado `cuenta`.
5. En el Worker, **Settings > Bindings > Add > KV Namespace**: nombre de variable `CUENTA`, espacio `cuenta`.
6. En **Settings > Variables and Secrets**, añadir:
   - `ANTHROPIC_API_KEY`, tipo **Secret**: la clave.
   - `MODELO`, tipo texto: el identificador del modelo (lista en platform.claude.com/docs/en/models/overview).
   - Opcionales: `MAX_DIA` (900 preguntas al día entre todos; no pasar de 1000, límite gratuito de KV) y `MAX_JUGADOR` (60 por jugador y día).
7. **Deploy** y copiar la dirección, que acaba en `.workers.dev`.

## 3. Conectar el juego

Poner la dirección en `const SERVIDOR=''` de `../index.html` y publicar. Para desconectarlo, dejarla vacía.

## Mantenimiento

- Los cupos son aproximados. El tope de gasto de verdad es el saldo sin recarga.
- El servidor solo atiende a la web del juego, pero ese filtro se puede falsear desde fuera del navegador: por eso hay cupos y saldo limitado.
- No se guardan las preguntas ni las direcciones de los jugadores en Cloudflare KV, solo un contador con una huella que caduca a los dos días. Las preguntas sí se envían a la API de Anthropic.
- Al cambiar `RETOS` en `index.html`, cambiar `SECRETOS` en `worker.js`, ejecutar `node juego/de-que-hablamos/servidor/test.mjs` y volver a pegarlo en Cloudflare.
- Si no contesta: pestaña **Logs** del Worker.
