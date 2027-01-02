# Mantenimiento — "El problema del día"

Guía para retomar y mantener el proyecto en frío. Todo vive en un único **`index.html`** (HTML + CSS + JS + datos).

- **Repo:** `Spyder-cripto/problema-del-dia`
- **Live:** https://spyder-cripto.github.io/problema-del-dia/ (GitHub Pages, rama `main`, raíz)
- **Local:** `C:\Proyectos\problema-del-dia\` (rama `main`; desde el 2026-11-29). La copia de `C:\Proyectos\TRIPLEX\problema-del-dia\` está en una rama vieja de una sesión en la nube (`ccr-31a185a8-8tectq`, 86 commits por detrás de `main`): no trabajar en ella.
- **Correo de los commits:** `273578028+Spyder-cripto@users.noreply.github.com` (puesto en la configuración local del repo), nunca el Gmail.
- **Serie iniciada:** 2026-06-17 (día 1 = "La herencia de las ovejas"). La constante `INICIO` en `index.html` fija el día 1.

## Qué es

Una web estática que muestra **un acertijo matemático cada día**. El problema cambia solo a medianoche (hora **local del visitante**), calculado en JS por la fecha — no hay backend ni publicación manual. Hay **63 problemas** (a 2026-06-19; eran 40, +23 reabastecidos ese día — ver sección al final); el ciclo dura ~62 días y luego repite.

## Modelo de datos (en `index.html`)

- **`PROBLEMAS`** — array de objetos. Campos: `titulo`, `fuente`, `enun`, `sol`, y opcional `fig` (SVG de una figura geométrica que se muestra junto a la solución).
- **`ORDEN`** — array de índices = la secuencia diaria. Diseñada para que **las categorías se alternen** (nunca dos iguales seguidas, ni en el cierre cíclico). Contiene TODOS los problemas activos (los 40 menos los excluidos). Día N de la serie = `ORDEN[(N-1) % ORDEN.length]`.
- **`EXCLUIDOS`** — índices retirados de la rotación (p. ej. `[28]`, "Calcetines a oscuras", demasiado fácil).
- **`SEQ`** = `ORDEN` + (cualquier índice que no esté en ORDEN ni en EXCLUIDOS, anexado al final). Hoy ORDEN ya contiene todo, así que SEQ = ORDEN (39).
- **`TIPO`** — `{índice: categoría}`. Categorías válidas (con color en `CLASE_TIPO`): **Geometría, Números, Lógica, Probabilidad, Combinatoria, Ingenio**. NO existe "Álgebra" (usar "Números").
- **`DIF`** — `{índice: 1|2|3|4}` (1=Fácil, 2=Media, 3=Difícil, **4=Muy difícil**, añadido 2026-06-19). Se pinta como **escala de 4 puntos**: `"●".repeat(d) + "○".repeat(4 - d)` → Media `●●○○`, Difícil `●●●○`, Muy difícil `●●●●`. Hay `DIF_NOMBRE[4]="Muy difícil"` y CSS `.dif.d4` (rojo `--hard`, negrita). **OJO:** la fórmula antes era `repeat(3 - d)`; con `d=4` eso lanzaba `RangeError` (repeat negativo) — por eso se cambió el 3 por 4.
- **`PISTAS`** — `{índice: [..]}`. **Muy difícil → 2; Difícil → 2 pistas; Media → 1; Fácil → 0.** Respeta el número según la dificultad. (El nº de botones lo decide `PISTAS[idx].length`, no `DIF`.)
- **`DIBUJOS`** — `{índice: "SVG"}` garabato infantil (viewBox 0 0 100 100, va sobre `PAPEL`). Si falta, usa `DEFECTO` (carita). 
- **`INICIO`** — fecha del día 1 (en el `index.html` es `"2026-06-01"`).
- **`OVERRIDES`** — mapa `{ "YYYY-MM-DD": índice }` (añadido 2026-06-19) para **forzar un problema concreto en una fecha concreta**, con prioridad sobre el ciclo y SIN tocar `ORDEN`. La función `idxDeDia(i)` lo consulta; `generate_preview.py` también (para que la tarjeta de ese día coincida). **No se aplica en modo `?ver`** (ahí mandas tú el problema). El día así forzado **salta** el problema que tocaba por ciclo (no lo recoloca: ese problema reaparece en la siguiente vuelta del ciclo). Útil para repetir/cambiar un día puntual; es inocuo dejar entradas pasadas (solo afectan a esa fecha exacta, que no se repite hasta dentro de un ciclo entero). Estado actual: `{}` (sin overrides; el del `{"2026-06-20": 43}` se retiró el 2026-06-20 para que ese día volviera al ciclo).
- **`?ver=N`** — parámetro de URL para **previsualizar** cualquier problema (la web normal no deja navegar a días futuros; el botón "Siguiente" se desactiva al llegar a hoy). Ej.: `...github.io/problema-del-dia/?ver=30`.

## Diseño

- Paleta (light): `--bg #f3efe6`, `--bg2 #ece5d6`, `--card #fffdf8`, `--ink #2b2620`, `--muted #857c6e`, `--accent #9a6f2e` (oro), `--accent-2 #1f5fa6` (azul), `--hard #c0432f`. Hay modo oscuro (segundo `:root`).
- Pills de categoría: `.t-geo` azul, `.t-num` verde, `.t-log` morado, `.t-prob` naranja, `.t-comb` rosa, `.t-ing` oro.
- Tipografía serif del sistema (sin Google Fonts a propósito): `--display` (Palatino/Iowan/Georgia) para títulos, `--body` (Georgia) para texto.
- Título del problema (`h2`): 2.1rem (móvil 1.7rem). Enunciado justificado (`text-align:justify; hyphens:auto`).
- Dibujo: iconito 56px a la izquierda del título, rotado -4°.

## Botones interactivos (¡no perder este detalle!)

Pista y solución **alternan mostrar/ocultar al hacer clic**, cambiando icono Y texto:
- 💡 *Ver solución* ⇄ 🙈 *Ocultar solución* (panel **oro**)
- 💭 *Pista 1* ⇄ 🙈 *Ocultar pista 1* (panel **azul**)
- 💭 *Pista 2* ⇄ 🙈 *Ocultar pista 2*

## Cómo AÑADIR un problema nuevo (sin romper nada)

El JS y los datos están en el mismo `<script>`. **Un error de sintaxis (p. ej. una coma que falta) tumba el script entero y la tarjeta sale vacía.**

1. Añade el objeto al final del array `PROBLEMAS` (antes del `];`). Recibe el siguiente índice libre.
2. Añade su entrada en `TIPO`, `DIF`, `PISTAS` (2 si es difícil) y `DIBUJOS`.
3. **Inserta su índice en `ORDEN`** en una posición donde su categoría NO coincida con la anterior ni la siguiente (mantener la alternancia). NO lo dejes solo anexado al final.
4. **Reglas de los strings:**
   - `enun` se pinta con `textContent` → **PROHIBIDO HTML** (las etiquetas saldrían literales). Texto plano.
   - `sol` usa `innerHTML` → sí admite `<b>`, `<i>`.
   - Los strings JS van entre comillas dobles → dentro usa « » y nunca `"`.
   - **CUIDADO con las comas** entre objetos del array y entre entradas de los mapas.

### VALIDACIÓN OBLIGATORIA antes de publicar

Regex (contar títulos/comillas) **NO** detecta comas que faltan. Validar de verdad:

```bash
# 1) sintaxis JS
python -c "import re;open('_c.js','w',encoding='utf-8').write(max(re.findall(r'<script>(.*?)</script>', open('index.html',encoding='utf-8').read(), re.S), key=len))"
node --check _c.js

# 2) runtime: ejecutar render() con un DOM simulado (detecta datos rotos)
#    (ver el runner usado el 2026-06-18: stub de document/window/location + eval del script + render())
```
Solo publicar si `node --check` pasa Y `render()` corre sin throw.

## Tarjetas de compartir (Open Graph)

`generate_preview.py` (en el repo) parsea `index.html`, calcula el problema de hoy (TZ Europe/Madrid) y genera:
- **`preview.png`** 1200×630 (horizontal, para enlaces): fondo crema + rejilla, barra superior oro→azul, antetítulo "EL PROBLEMA DEL DÍA" en oro, título grande, píldora de categoría, "Dificultad ●●●", enlace al pie, y el garabato (SVG→PNG vía cairosvg) rotado -5° arriba a la derecha. **La tarjeta NO lleva enunciado** (solo título/categoría/dificultad/dibujo/enlace).
- **`preview_sq.png`** 1080×1080 (cuadrada, para estados de WhatsApp): título arriba, dibujo en medio, etiquetas abajo, todo centrado.

`cairosvg` solo está en el runner de la nube (Ubuntu), no en local. La **GitHub Action** `.github/workflows/preview.yml` (cron 22:10 y 23:10 UTC ≈ 00:10 Madrid, cubre DST, + `workflow_dispatch`, + `push` sobre `index.html`/`generate_preview.py`) regenera las imágenes y commitea con cache-buster `og:image -> preview.png?v=YYYYMMDD`. El commit del bot lleva **`[skip ci]`** para no entrar en bucle.

### Archivo de tarjetas por problema (`tarjetas/`)
`python generate_preview.py --todas` genera, para CADA problema en rotación, `tarjetas/dia-NN.png` (horizontal) y `tarjetas/dia-NN-sq.png` (cuadrada, para estados de WhatsApp), más una **galería** `tarjetas/index.html` con miniatura + descargas + enlace `?ver=` de cada uno. La Action lo ejecuta automáticamente, así que **hay tarjeta de los 39 problemas** (no solo del de hoy), y se regeneran solas cuando cambian los problemas o el `INICIO`. Galería pública: `…github.io/problema-del-dia/tarjetas/`. Tarjeta de un día: `…/tarjetas/dia-NN-sq.png`. (NN = nº de día en la serie; depende de `INICIO`/`ORDEN`, por eso se regeneran al cambiarlos.) **Uso de Fali:** comparte la cuadrada en su estado de WhatsApp junto al enlace `?ver=idx` del problema.

## Publicar

`git add … && git commit && git push`. El repo tiene `http.sslVerify=false` (por la interceptación HTTPS de Avast). Pages reconstruye en ~1-2 min. Para forzar la regeneración de la preview a mano: `workflow_dispatch` de la Action.

## Los 10 problemas difíciles añadidos el 2026-06-18 (índices 30-39, dif 3)

Minados y adaptados de la biblioteca de mate descargada (ver carpeta `D:\libros_maravillosos\Matemáticas` — movida de `Downloads` el 2026-06-19):

| idx | título | categoría | fuente |
|----|--------|-----------|--------|
| 30 | El triángulo de un séptimo | Geometría | Instantáneas matemáticas (Steinhaus) |
| 31 | Un hilo para todas las diagonales | Combinatoria | Instantáneas matemáticas |
| 32 | Las tablas garantizadas | Ingenio | Instantáneas matemáticas |
| 33 | Las tres hermanas y los pollos | Números | Álgebra recreativa (Perelman) |
| 34 | La palabra en una sola pregunta | Ingenio | Juegos matemáticos recreativos (Guik) |
| 35 | Los maridos celosos | Lógica | El laberinto y otros juegos (Lucas/Tartaglia) |
| 36 | La araña y la mosca | Geometría | Matemáticas e imaginación (Dudeney/Kasner) |
| 37 | El juego interrumpido | Probabilidad | Matemáticas e imaginación (Pascal-Fermat) |
| 38 | El huerto de Pólya | Geometría | Instantáneas matemáticas |
| 39 | La corneja y el jarro | Ingenio | Geometría recreativa (Perelman) |

El script que los insertó: `add_problemas.py` (cuidado: tuvo el bug de las comas, corregido a mano después).

## Los 23 problemas añadidos el 2026-06-19 (índices 40-62)

Reabastecimiento grande (40 → 63) minado de **`D:\libros_maravillosos\Matemáticas`** (los libros se movieron de `Downloads` a `D:` el 2026-06-19) con **2 workflows (ultracode)**: (1) 16 lectores → curador → **verificación adversaria** (cada acertijo resuelto desde cero) → selección; (2) un redactor + un revisor de gotchas por problema. Mezcla **10 Media / 10 Difícil / 3 Muy difícil**, las 6 categorías cubiertas. Enunciados con redacción propia (respeta copyright), soluciones verificadas. Scripts del lote en `C:\Proyectos\TRIPLEX\`: `armar_problemas.py` (+ `_nuevos_src.json` / `_nuevos_final.json`). `ORDEN` recalculado sobre los 62 activos con alternancia (0 adyacencias).

| idx | título | categoría | dificultad | fuente |
|----|--------|-----------|-----------|--------|
| 40 | La paradoja del ascensor de Gamow | Probabilidad | Media | Que las matemáticas te acompañen (Clara Grima) |
| 41 | ¿Quién siente más frío? | Ingenio | Media | Matemática Recreativa (Perelman) |
| 42 | Las cajas sin etiqueta correcta | Lógica | Media | El encanto de la matemática (Pappas) |
| 43 | La moneda que rueda | Geometría | Difícil | Matemática Recreativa (Perelman) |
| 44 | El intercambio de las manecillas | Números | Difícil | Álgebra recreativa (Perelman) |
| 45 | El río y los dos ferrys | Números | Difícil | Nuevos Acertijos de Sam Loyd (Gardner) |
| 46 | El secreto del balón de fútbol | Geometría | Difícil | Ingeniosos encuentros entre juegos y matemáticas (Stewart) |
| 47 | Los piratas democráticos | Lógica | Difícil | Locos por las matemáticas (Stewart) |
| 48 | ¿Quién gana al Chomp? | Combinatoria | Muy difícil | Locos por las matemáticas (Stewart) |
| 49 | Cuadrar el cuadrado | Geometría | Muy difícil | Locos por las matemáticas (Stewart) |
| 50 | ¿Quién pasa el aro más fácilmente? | Probabilidad | Difícil | Matemática Recreativa (Perelman) |
| 51 | La forma de la metralla | Geometría | Media | Geometría Recreativa (Perelman) |
| 52 | La correa y las tres poleas | Geometría | Difícil | Geometría Recreativa (Perelman) |
| 53 | El horizonte de Gogol | Números | Media | Geometría Recreativa (Perelman) |
| 54 | Cubos bicolores | Combinatoria | Difícil | Matemática para Divertirse (Gardner) |
| 55 | Eva habladora | Números | Difícil | Miscelánea matemática (Gardner) |
| 56 | Los números que se tienen amistad | Números | Media | Miscelánea matemática (Gardner) |
| 57 | El nenúfar y la profundidad del lago | Geometría | Media | Acertijos de Sam Loyd (Gardner) |
| 58 | La pelota perfecta | Geometría | Media | Acertijos de Sam Loyd (Gardner) |
| 59 | Cinco niñas y diez pesadas | Números | Difícil | Nuevos Acertijos de Sam Loyd (Gardner) |
| 60 | Cuántos cuadrados hay en un tablero | Números | Media | El encanto de la matemática (Pappas) |
| 61 | El sorteo justo con moneda trucada | Probabilidad | Media | Que las matemáticas te acompañen (Clara Grima) |
| 62 | La zanja más astuta | Geometría | Muy difícil | Locos por las matemáticas (Stewart) |

## Juego de Hackenbush (`juego/`)

Página independiente jugable en `juego/index.html` (URL `…/problema-del-dia/juego/`), enlazada desde la principal ("🎮 Juega a Hackenbush", bajo el botón de compartir). Es el juego de Conway: cortar palitos de colores por turnos, con la regla del derrumbe. Tiene su propio HTML/CSS/JS (estética del sitio, modo oscuro). **Funciones:** posiciones en el objeto `PRESETS` + array `ORDER`; el selector las agrupa por `nivel` (Fácil/Media/Difícil/Genio/**Diabólico**) + **🗓️ Reto del día** + opción **Editor**. Modos 2 jugadores y **contra la máquina** (IA óptima por **minimax memoizado** `canWin(edges,turno)`). El juego maneja **grafos arbitrarios** (árboles, bosques y **ciclos**) — el derrumbe es por accesibilidad al suelo (`groundedSet`).

### Motor v2 (formas canónicas + infinitesimales) — `2026-06-19`
El botón **"⚖️ ¿Quién gana?"** da el **valor exacto** y el resultado. El motor calcula la **forma canónica** del juego (números surreales dyádicos **y** infinitesimales: ∗k, ↑, ↓, ↑∗, ⇑, ⇑∗, número+infinitesimal como 1∗/¼∗…). Para que sea rápido en el navegador hay **despacho por composición** (`valueLabel`): rojo-azul puro → valor diádico rápido; todo verde → **Grundy/mex** (∗k); mixto pequeño (≤9-10 aristas) → forma canónica completa; mixto grande → solo resultado por minimax. **Validación:** el motor se construyó con un *workflow* de **4 implementaciones independientes** (definición recursiva de ≤, juego-diferencia, casos especiales, algoritmo de Siegel) que **coincidieron en las 18 posiciones de una batería** (consenso 18/18, sin discrepancias) + auto-checks deterministas (G+(−G)=0, Grundy/mex para verdes, diádico para rojo-azul, tricotomía). Etiquetas humanas vía `labelOf` (números exactos + diccionario perezoso de infinitesimales `ensureNamed`). Hay una librería node reutilizable (regenerable; los `_*.js` del directorio están en `.gitignore`).

**Modo 😈 misère** (quien no puede mover GANA): casilla que invierte la regla. Implementación: `canWin` con el caso base volteado (sin jugadas → `misere?true:false`) y `doCut` que asigna `st.winner = misere ? st.turn : mover`. IA, pista y "¿Quién gana?" lo respetan (el valor surreal no aplica en misère → muestra solo el resultado).

**Roster actual (22 posiciones, validadas en node — valor y nº de jugadas ganadoras):**

| nivel | clave | nombre | valor | resultado |
|---|---|---|---|---|
| Fácil | caraacara | Cara a cara | 0 | gana el 2º (espejo) |
| Fácil | media | La media justa | ½ | Azul |
| Media | tira | Tira y afloja | 0 | gana el 2º |
| Media | chispa | Chispa verde | ∗ | gana el 1º (Nim 1·2) |
| Difícil | torcido | El árbol torcido | −⅛ | Rojo · **1 jugada gana** |
| Difícil | ramaesc | La rama escondida | ½ | Azul · **1 jugada gana** |
| Genio | mixto | El duelo del genio | ∗ | siempre Azul |
| Genio | sumacruel | La suma imposible | ⅛ | Azul · 1 de muchas |
| Genio | hidrahielo | La hidra de hielo | 1/16 | Azul · **1 jugada gana** (9 aristas) |
| Genio | roble | El roble de Conway | ⅛ | Azul · **1 jugada gana** (11 aristas) |
| Genio | abismo | El abismo | **−1/64** | Rojo · **1 jugada gana** (11 aristas) |
| Genio | balanza | La balanza del diablo | ∗ | gana el 1º · **1 de 9** (la ramita verde) |
| Genio | abanico | El cuarteto verde | ∗ | gana el 1º (Nim verde 1·2·3·4) |
| Diabólico | soplo | El soplo | **↑** | Azul · **1 jugada gana** (bosque ↑∗+∗) |
| Diabólico | corriente | La corriente | **⇑** | Azul (↑∗+↑∗) |
| Diabólico | ventisca | La ventisca | **⇑∗** | Azul (↑∗+↑∗+∗) |
| Diabólico | marea | La marea | **⇓∗** | Rojo (↓∗+↓∗+∗) |
| Diabólico | anillo | El anillo encantado | **⇑** | Azul · 1 gana · **ciclo** (triáng. verde-azul-verde) |
| Diabólico | conway | El triángulo de Conway | **∗** | gana el 1º · **ciclo** (fusión) |
| Diabólico | amuleto | El amuleto | **½∗** | Azul · 1 gana · **ciclo** |
| Diabólico | rombo | El rombo tramposo | **¼∗** | Azul · 1 gana · **ciclo** (4) |
| Diabólico | diablo | El rombo del diablo | **−¼∗** | Rojo · 1 gana · **ciclo** (4) |

Las de Genio (7-11 aristas) son **árboles ramificados con jugada ganadora ÚNICA**. Las de **Diabólico** son **infinitesimales** (bosques de gadgets: tallo verde-azul=↑∗, verde-rojo=↓∗, verde=∗) y **ciclos** (triángulos/rombos coloreados que dan ∗, ½∗, ¼∗, ⇑…). Todas se diseñan/verifican en node con el motor v2 (`evalFull`) antes de pegar los literales con coordenadas.

**🗓️ Reto del día + compartir:** array `RETOS` (pool de las más duras); `retoKey()` rota por fecha **local** (cambia a medianoche, como los acertijos). Opción "Reto del día" en el selector + botón. **Enlaces:** `?reto` abre el reto de hoy, `?pos=clave` abre una posición concreta (botón 🔗 copia el enlace). El reto no revela el valor (sin spoiler).

**Mejoras de juego (2026-06-19):**
1. **💡 Pista** (`showHint`/`winningMove`): resalta con halo dorado pulsante el palito que gana con juego perfecto para quien mueve; si el turno ya está perdido, lo dice.
2. **Editor con RAMAS y CICLOS** (grafo): `editClick` sobre un grafo `editNodes`/`editEdges`. **Modelo:** pincha el **suelo** → clava una base (queda anclada); toca el **vacío** hacia arriba → crece un palito desde el ancla y re-ancla en la punta (encadena); **toca un nudo existente** → mueve el ancla ahí (ramificar). Con **🔗 Unir nudos** (`linkMode`) tocas dos nudos y nace una arista entre ellos → **ciclos**. `▶ Jugar` poda lo desanclado (`groundedSet`) y juega. (Evita multi-aristas entre los mismos 2 nudos: se solaparían al dibujarse en línea recta.)
3. **Caída animada** (`ghosts`): los trozos que se desprenden al cortar caen con fade (translateY+rotate, ~0.42 s) antes de re-renderizar.
4. **Contador de jugadas + Deshacer** en partida (`history`/`snapshot`/`restore`/`undoMove`): en modo IA, Deshacer revierte la ronda entera.
5. **Bug corregido (la congelación):** `commitCut` hacía el render final con `lock=true` (durante la animación) y al desbloquear NO redibujaba → tras responder la IA los palitos quedaban sin manejador de clic. Fix: bloquear antes de animar y **re-renderizar al desbloquear** (`setTimeout`→`lock=false; render()`).

**Validar en node antes de publicar:** (1) `node --check` del `<script>` extraído; (2) ejecutar el IIFE con un DOM simulado (stub de document/createElementNS/getElementById…) para que `loadPreset`→`render` corran sin throw; (3) para el motor v2 y el roster, recomputar con la librería (`evalFull`) el valor canónico y nº de jugadas ganadoras de cada preset (la batería de 18 tiene oráculo fijo; números ½,⅛,1/16,1/64 y nimbers/infinitesimales ∗k,↑,⇑,↑∗ exactos). **OJO rendimiento:** la forma canónica de posiciones mixtas grandes (>10 aristas) explota (abanico de 10 verdes tardaba 64 s) → el despacho rápido lo evita; mantener los niveles mixtos pequeños. **No depende de la GitHub Action (es estático) → NO hay cache-buster:** forzar recarga (Ctrl+F5) o abrir con `?v=N`. Surgió el 2026-06-19 al explorar a Conway tras bajar *Winning Ways Vol.1* a `Downloads\Conway`.

## Siete segmentos (`juego/siete-segmentos/`)

Puzzle en solitario: **series lógicas con dígitos de display** (URL `…/problema-del-dia/juego/siete-segmentos/`), enlazado desde la tarjeta 📟 de «Acertijos clásicos» en `juego/index.html`. **25 retos en 4 niveles** (Fácil 6, Medio 6, Difícil 6, Experto 7). Estética propia de neón multicolor (cada segmento tiene su color), por eso NO usa `_engine/style.css`; fuentes Bungee + Outfit de Google Fonts.

- **Archivos:** `game.js` = datos (`PUZZLES`) + lógica pura sin DOM (`eqState`, `decode`, `comprobarRespuesta`, `comprobarPalillos`, solucionador `solucionesPalillos`); `main.js` = interfaz; `test.mjs` = batería (`node juego/siete-segmentos/test.mjs`, 201 pruebas).
- **Tipos de reto (`kind`):** `series` (se escribe el término que falta), `eqs` («suma de luces»: superponer segmentos), `odd` (tocar el intruso) y `match` (igualdad de palillos: mover exactamente `k` segmentos). En `match` el estado es un conjunto de claves `'pos:seg'` (pos 0 = primer número, 1 = signo con barras `h`/`v`, 2 = segundo número, 3 = resultado; el `=` es fijo).
- **Convenio de dígitos:** el **7 usa 3 segmentos** (abc) y el 6 y el 9 usan 6. Cambiarlo rompe la mitad de las series.
- **Campos útiles:** `base` (la sucesión real; la explicación la dibuja con su recuento), `totals: true` (los términos son los segmentos de `base`; el test lo recalcula), `mode: 'off' | 'cum'`, `alt` (mensajes para respuestas casi correctas), 3 `hints`, `why`.
- **Añadir un reto:** añadir el objeto en su nivel con `id` nuevo (no reutilizar ids: las estrellas se guardan por id en `localStorage`, clave `siete-segmentos-v2`) y pasar `test.mjs`. Para palillos el test exige **solución única** con `k` movimientos y ninguna con menos.
- **Estrellas:** 3 sin pistas, 2 con 1-2, 1 con 3; ver la solución (con doble confirmación) no suma. Cada reto tiene enlace propio con `#id` (p. ej. `#e7`).
- **Compartir:** `index.html` lleva etiquetas Open Graph con `preview.jpg` (1200×630, 82 KB) para que el enlace salga con tarjeta en WhatsApp. **En los estados de WhatsApp, el enlace dentro del pie de una foto no siempre se puede pulsar:** compartirlo como estado de texto (solo el enlace) y la tarjeta pone la imagen. Si se cambia `preview.jpg`, subir el `?v=` de `og:image` para que WhatsApp no use la copia vieja. `estado_siete_segmentos.png` (raíz, 1080×1080) es la imagen suelta para subir como foto.

## Balanzas imposibles (`juego/balanzas/`)

Colección de **10 acertijos de balanzas** de dificultad máxima, al estilo de los de Junio Puzzles pero con láminas originales (URL `…/problema-del-dia/juego/balanzas/`). Enlazada desde la tarjeta ⚖️ de «Acertijos clásicos» en `juego/index.html`. Cada lámina pregunta cuántos objetos hay en un recipiente con «?».

- **Página:** `juego/balanzas/index.html` es un único archivo con las 10 láminas en SVG dentro. **No se edita a mano:** se genera con `python3 juego/balanzas/generador/generar.py` (necesita `sympy`).
- **Selector y enlaces:** cada lámina tiene su ancla (`#puerto`, `#taller`, `#nieve`, `#circo`, `#selva`, `#golosinas`, `#laboratorio`, `#castillo`, `#mar`, `#jardin`). Las resueltas se marcan en verde con `localStorage` (clave `balanzas-resueltos`).
- **Páginas individuales (para compartir de una en una):** `juego/balanzas/<id>/index.html` (p. ej. `…/juego/balanzas/castillo/`) muestra **solo esa lámina**, sin selector ni enlaces a las demás (solo «← El problema del día»). Cada carpeta lleva su `preview.jpg` (tarjeta del enlace con esa lámina y su pregunta) y su `estado.png` (**1080×1920 vertical**, para estados de WhatsApp). Se generan a la vez que la colección. **Zonas libres en los estados:** WhatsApp tapa la franja de arriba (nombre y hora, ~13 %) y la de abajo (el texto o enlace del pie, ~20 %), así que todo el contenido va entre los 300 y los 1480 px; no poner nada importante fuera. En vez de la dirección, el estado pone «👇 Enlace para jugar 👇», que apunta al enlace que se pega en el pie.
- **Teoría (`juego/balanzas/teoria/`):** página «Cómo se resuelven las balanzas» con 12 apartados ilustrados en el estilo de las láminas (palanca, vigas colgantes y objetos en el eje, globos, plano inclinado, polea fija, polea móvil y polipasto, torno, engranajes, palanca acodada y viga inclinada, bisagra y dinamómetro, barra con dos cuerdas, cuerda compartida), más «El método» y «Trampas típicas». **Regla:** cada ejemplo de la teoría debe ser lo más distinto posible de los acertijos. No repite números de los acertijos (ni de los dibujos ni de preguntas, pistas, soluciones, pesos o respuestas), salvo algunos del 1 al 10 en cuentas sencillas (`PERMITIDOS` en el comprobador; ahora 1-5). Por eso los ejemplos usan 14, 21, 22, 24… y las distancias van escritas con cotas en vez de contarse en puntos. `generador/comprobar_teoria.py` lo comprueba: ejecutarlo después de cambiar la teoría o los acertijos. Cada lámina (colección e individual) termina con «📘 Teoría para resolverlo» y enlaces a los apartados que necesita (diccionario `TEORIA` de `datos.py`). Tiene su `preview.jpg` y su `estado.png`.
- **Por lámina:** reglas comunes + reglas propias, comprobador de respuesta con mensajes para las trampas típicas (campo `trampas`), 2 pistas y solución paso a paso con la tabla de pesos.
- **Mecanismos:** polea móvil, doble polea (÷4), polipasto de 4 tramos, torno de dos radios, engranajes con tambores, rampas (6/10, 3-4-5, 2/5 y dos laderas enfrentadas), palanca acodada (se mide con azulejos o tablas de valla), viga inclinada, trapecio colgado de dos vigas, cuerda compartida entre dos vigas (por arriba o anclada al fondo), polea montada en la viga y anclada al suelo, palanca con bisagra y dinamómetro, contrapeso, globos y boyas, y vigas colgantes con un objeto justo bajo el eje (no las inclina, pero pesa para la de arriba).

### Generador (`juego/balanzas/generador/`)
- `lib.py`: motor de dibujo. Cada viga (`Beam`) **registra sus cargas mientras se dibuja**, así que las ecuaciones salen del mismo código que la lámina y no pueden contradecirse.
- `p1_puerto.py` … `p10_jardin.py`: una lámina por archivo (`build()`). El puzle 1 es anterior al motor y sus ecuaciones están a mano en `p1_ecuaciones.py`.
- `datos.py`: títulos, preguntas, reglas, respuesta, trampas, pistas, pasos de la solución y distractores (lista `PUZLES`).
- `build_page.py`: monta la colección (`build(..., web=True)` para la web; sin `web` produce la versión de artefacto de claude.ai) y las páginas individuales (`build_single`).
- `generar.py`: dibuja los SVG en `generador/svg/`, **resuelve cada lámina con sympy** y exige que la solución sea única y positiva, que coincida con `datos.py` y que **no sobre ninguna ecuación**. Si todo cuadra, escribe la colección, las 10 páginas individuales y `tarjetas.json`; si algo falla, no toca ninguna página.
- `tarjetas.cjs` (Playwright): lee `tarjetas.json` y regenera todas las imágenes para compartir: `juego/balanzas/preview.jpg` y `estado_balanzas.png` (raíz, también 1080×1920) de la colección, y `preview.jpg` + `estado.png` de cada lámina. Uso: `node juego/balanzas/generador/tarjetas.cjs` (después de `generar.py`). Si se cambia una `preview.jpg` ya compartida, subir el `?v=` de `og:image` en `build_page.py` para que WhatsApp no use la copia vieja.
- Los scripts de node son `.cjs` porque `juego/package.json` declara `"type": "module"`.
- `teoria.py`: textos y figuras de la página de teoría (`SECCIONES`, `METODO`, `TRAMPAS`); las figuras reutilizan los objetos de `p1_puerto.py` y una pesa con su valor escrito. Si se añade un apartado, darle etiqueta en `ETIQUETAS`.
- `proximamente.cjs`: genera `estado_balanzas_proximamente.png` (raíz, 1080×1920), el estado «Próximamente…» con las diez láminas amontonadas y la del circo encima. La posición de cada lámina está fija en `MONTON`.
- `descargas.py`: prepara `juego/balanzas/descargas/` con las 13 imágenes de estado renombradas (`imagen_estado_whatsapp_NN_<título>.png`, más teoría, colección y «Próximamente…») y `balanzas_imposibles_enlaces.pdf` (A4, enlaces pulsables, miniatura de cada lámina, sin soluciones). Ejecutarlo después de `generar.py`, `tarjetas.cjs` y `proximamente.cjs`.
- `estado_teoria.py`: imagen de estado con la teoría que necesita una lámina (tres tarjetas: dibujo + regla en grande), en `descargas/imagen_estado_whatsapp_teoria_NN_<título>.png`. Las tarjetas de cada lámina se definen en `CARTAS` (ahora solo el taller). Falla si el contenido se sale de la zona segura de WhatsApp.
- `render.cjs`: exporta una lámina a PNG (`node render.cjs svg/03-nieve.svg salida.png 2`).

**Añadir una lámina:** copiar un `pN_*.py` como plantilla, añadir su entrada en `datos.py` (con `svg="svg/NN-id.svg"`) y en `MODULOS` de `generar.py`, y la unidad (el objeto que vale 1) en `UNIDADES`. Ejecutar `generar.py`: solo publica si la nueva lámina tiene solución única y todas sus ecuaciones hacen falta.

## Coloca 1, 2 y 3 (`juego/coloca-123/`)

Puzzle tipo «Easy as ABC» (URL `…/problema-del-dia/juego/coloca-123/`), enlazado desde la tarjeta 1️⃣ de «Acertijos clásicos» en `juego/index.html`. Cada fila y columna lleva los números 1..k una vez; el resto de casillas quedan vacías. Las pistas del borde dicen el primer número que se ve desde ese lado. Estética propia multicolor (Bowlby One + Figtree, como Caballeros), con modo oscuro automático; NO usa `_engine/style.css`.

- **Niveles (`NIVELES` en `game.js`):** Fácil 5×5 con 1-3 · Medio 6×6 con 1-4 · Difícil 7×7 con 1-5 · **Maestro 8×8 con 1-4** (cuatro vacías por línea). Con 7×7/1-5 y 8×8/1-6 las pistas del borde casi nunca dan solución única; 8×8/1-5 tampoco (0 de 1500 tableros al azar), por eso el Maestro usa 1-4.
- **El Fácil 1 es el acertijo original** (Junio Puzzles, 6-12-2026). Los demás (6 por nivel, 24 en total) los genera `genera.mjs` y los escribe en el bloque `PUZLES` de `game.js`: no se editan a mano.
- **Archivos:** `game.js` = lógica pura (solucionador, generador, calificador, pista razonada, `revisa`); `main.js` = interfaz; `worker.js` = genera en segundo plano (Web Worker de módulo; si falla, se genera en el hilo principal); `test.mjs` = batería (`node juego/coloca-123/test.mjs`, ~590 pruebas); `tarjetas.cjs` = `preview.jpg` + `estado_coloca_123.png` y `estado_coloca_123_maestro.png` (raíz, 1080×1920, contenido dentro de 300-1480 px; falla si se sale). El estado del Maestro enseña el Maestro 1: su enlace es `…/juego/coloca-123/?nivel=maestro&n=1`. `estado_coloca_123_reto.png` es el del reto del día: no enseña ningún puzzle concreto (el tablero es decorativo, un relleno al azar a medio hacer), así que vale para cualquier día con el enlace `…/juego/coloca-123/?reto`, que abre el reto de hoy.
- **Solucionador:** máscaras de candidatos por casilla (bit 0 = vacía) + propagación (repetidos, único sitio, vacías contadas, pistas) + **análisis completo de cada línea** (`analizaLinea`: todos los rellenos de la línea compatibles con sus pistas, con memo) + búsqueda. `test.mjs` compara `analizaLinea` con fuerza bruta.
- **Dificultad (`califica`):** nivel 1 = sale con la propagación; nivel 2 = hace falta suponer (probar un valor, llegar a contradicción, descartarlo); `suposiciones` = cuántas veces. `CRITERIOS` fija qué vale para cada nivel (Fácil: nivel 1 + 3 pistas de regalo; Medio: nivel 1 o ≤2 suposiciones; Difícil: 2-14; Maestro: ≥8, se elige el más duro de 3).
- **Reto del día:** `retoDelDia(fecha)` → semilla = hash de la fecha local y nivel por día de la semana (L fácil, M-X medio, J-V difícil, S-D maestro). Se genera en el navegador y es el mismo para todo el mundo (el generador es determinista: no usa tiempos). Racha de días seguidos en `localStorage`.
- **Al azar:** `?nivel=medio&azar=12345` reproduce el mismo puzzle (enlace compartible). Fijos: `?nivel=dificil&n=3`. Reto: `?reto`.
- **Pista razonada:** si hay una casilla mal, la señala; si no, da la siguiente deducción con su porqué (regla, pista del borde o «mira solo esta fila»), y si hace falta, el paso de suposición. El test comprueba que encadenando pistas se resuelven los 24 sin revelar nada a ciegas.
- **Otras funciones:** notas (lápiz), ✕ para marcar vacías (no es obligatorio: una línea con todos sus números cuenta el resto como vacío), deshacer/rehacer, ayuda en vivo, comprobar sin destripar, estrellas (3 sin pistas, 2 con 1-2, 1 con más), récord de tiempo, guardado del progreso por puzzle (`localStorage`, clave `coloca-123-v1`), compartir (Web Share o portapapeles), confeti.
- **Cambiar los puzzles fijos:** tocar `CRITERIOS`/semillas y ejecutar `node juego/coloca-123/genera.mjs` y después `test.mjs`. Si cambia `game.js` o `main.js`, subir el `?v=` de los `import` (en `main.js`, `worker.js` e `index.html`) para saltarse la caché.

## Cinco piezas (`juego/cinco-piezas/`)

Puzzle de ajedrez en solitario (antetítulo «♟ Reto de ajedrez»; la pieza ♛ se llama **dama**, no «reina», en toda la página) (URL `…/problema-del-dia/juego/cinco-piezas/`), enlazado desde la tarjeta ♟️ de `juego/index.html`. Basado en un reto de **Kurchan Puzzles**: tablero 5×5 con muros en D1, C2, B3, E4 y A5; hay que poner dama, torre, alfil, rey y caballo para que todas las casillas blancas queden ocupadas o atacadas sin que ninguna pieza ataque a otra. Los muros cortan a dama, torre y alfil; el caballo salta.

- **Pieza fija de salida:** el original pinta un punto en 11 casillas sin explicarlo y dice que la solución es única, pero tal cual tiene **144 soluciones**. Primero se usó la regla «en las casillas con punto no va pieza» (luego mostrada como 9 casillas enmarcadas); desde el 2026-12-19 se quitó y el puzzle **empieza con la dama fija en B1** (se distingue por estar **subrayada**; no se puede mover ni quitar; no sale en la caja). La página no lleva cartel de «Dificultad máxima» ni enlaces a «Más juegos» / «El problema del día» (se quitaron a petición; sigue enlazada desde `juego/index.html`). Con eso la solución es **única**: ♛B1 ♜E5 ♝B4 ♚D3 ♞A4. De las 11 piezas sueltas que dejan solución única, la dama en B1 es la que más colocaciones sin ataques permite (767), o sea, la más difícil. Otras que también valen: ♝C4, ♚A4, ♚C3, ♚D3, ♞D3, ♛A2, ♛D3, ♜B2, ♜B5, ♜D4. Para cambiarla, tocar `FIJA` y `SOLUCION` en `index.html` (y las pistas y la solución explicada) y `FIJA` en `tarjetas.cjs`.
- **Página:** un único `index.html` (HTML + CSS + JS, sin dependencias salvo Google Fonts: Bricolage Grotesque, Figtree y Noto Sans Symbols 2 recortada a los cinco glifos de las piezas). Tocar pieza → tocar casilla, o arrastrar (eventos de puntero). Tocar una pieza del tablero la elige para moverla; tocar su hueco de abajo la devuelve. Al empezar no hay ningún punto; al poner piezas, todas las piezas y sus puntos van del **mismo color** (`--ficha`, azul); cada casilla atacada muestra **un solo punto**: si después la ataca otra pieza, no se añade nada (el mapa `COLOR` y `est.orden` quedan por si se quiere volver a colores por pieza; los puntos nuevos aparecen con animación). Los ataques **siempre se ven**: no hay botón para ocultarlos; los puntos de una pieza solo desaparecen al quitarla o moverla (la dama fija no se puede quitar); las piezas atacadas salen en rojo. Con ratón, al pasar por encima se ve la vista previa de ataques. 3 pistas (cada vez más claras), solución con confirmación, reloj, mejor marca y progreso en `localStorage` (clave `cinco-piezas-v2`; la v1 era de la versión con casillas enmarcadas), confeti y compartir.
- **Comprobar la unicidad en la propia página:** `window.__cinco` expone `analiza`, `ataques`, `BLANCAS`, `FIJA` y `SOLUCION`; con la dama en B1, recorrer todas las colocaciones de las otras cuatro piezas en casillas blancas debe dar exactamente 1 resuelta.
- **Al resolverlo (sin haber pulsado «Ver solución»):** ventana de victoria, **papelillos** (función `confeti`: dos cañones desde las esquinas de abajo y una lluvia desde arriba, ~6 s) y **fanfarria** (`fanfarria`: tresillo de sol, do-mi-sol y do agudo largo con acorde, sintetizada con Web Audio, sin archivos de sonido). Como los navegadores solo dejan sonar tras un toque, el `AudioContext` se crea/reanuda en cada `pointerdown`/`keydown` (`despiertaAudio`). Con el móvil en silencio no suena.
- **Tema oscuro / claro:** botón redondo arriba a la derecha. Se empieza en **oscuro** (icono 🌙); al pulsarlo pasa a **claro** (icono ☀️) y viceversa. Ya no sigue el tema del sistema: el tema va en `html[data-tema]` (los colores oscuros están en `html[data-tema="oscuro"]`), lo pone un `<script>` del `<head>` antes de pintar y se guarda en `localStorage` (clave `cinco-piezas-tema`).
- **Imágenes:** `node juego/cinco-piezas/tarjetas.cjs` genera `juego/cinco-piezas/preview.jpg` (1200×630) y `estado_cinco_piezas.png` (raíz, 1080×1920, contenido entre 300 y 1480 px; falla si se sale). El estado no enseña la solución; su etiqueta de arriba es «♟ Reto de ajedrez». Si se cambia `preview.jpg`, subir el `?v=` de `og:image`.

## Puntos y Cajas: problemas (`juego/puntos-y-cajas-problemas/`)

**10 problemas** de Puntos y Cajas (★ a ★★★★, sobre 4) basados en la teoría de *Winning Ways*, vol. 3, cap. 16 (texto propio, fuente citada). Enlazada desde la tarjeta 🔲 de `juego/index.html` (justo después de «Retos matemáticos»). Es distinta del juego `juego/dots-and-boxes/` (siguiente apartado).

- **No se edita a mano:** las páginas (`index.html`, una carpeta por problema, `teoria/`) se generan con `web.py` desde el taller `C:\Proyectos\dots-and-boxes` (`solver/problemas.py` verifica y escribe `problemas.json`; `web/web.py` escribe aquí). Copia de los scripts en `verificacion/generador/`. Lógica común de los problemas en `comun.js` (teclado, selección de líneas, pistas de una en una, comprobación).
- **Teoría:** `teoria/` con 11 apartados; cada problema enlaza a `teoria/?r=<id>`, que solo enseña los apartados que necesita.
- **Lámina PDF:** `lamina_puntos_y_cajas.pdf` (estilo de las láminas de la Serie 21, numerada 57). Solo teoría, sin ayudas para los problemas.
- **Verificación:** `verificacion/` (solvers en C y Python, resultados y `README.md`). Ningún problema se publica sin pasar `problemas.py`.
- **Imágenes:** `preview.jpg` (1200×630, `og:image` con `?v=1`) y `estado_puntos_y_cajas.png` en la raíz (1080×1920, problema «La entrega dura», contenido entre 300 y 1480 px, sin pastilla de enlace).

## Puntos y Cajas: el juego (`juego/dots-and-boxes/`)

Tableros de 3×3, 4×4 (puede haber empate) y 5×5, y tres niveles de máquina.

- **`cerebro.js`:** análisis exacto y máquina, sin dibujo. **Principiante** se come todo; **Aficionado** juega perfecto cuando ya no quedan jugadas seguras; **Experto** además busca el control (cálculo exacto si da tiempo y, si no, simulación; unos 0,6 s por jugada, y el 3×3 siempre exacto).
- **`game.js`:** reglas, dibujo, «⛓️ Ver cadenas» y «⚖️ ¿Quién gana?» (exacto si se puede calcular en 0,9 s; si no, estimación por simulación y lo dice).
- **Motor (`_engine/ui.js`):** añadidos opcionales `meta.niveles`, `meta.nivel`, `meta.vistas`, `marcador()`, `textoVista()` y empate (`winner()` = `null` con la partida acabada; la config lleva `empates: true` para `contract_test.mjs`).
- **Comprobar tras tocar `cerebro.js`:** `node fase2.mjs <db> <cs>` en `puntos-y-cajas-problemas/verificacion/` (compara con los solvers en C) y `node juego/_engine/contract_test.mjs dots-and-boxes`.

## ¿De qué hablamos? (`juego/de-que-hablamos/`)

Cinco banderas con un número: hay que adivinar qué cuenta, con preguntas de sí o no. Reto 1: victorias en Eurovisión. Reto 2 (`?reto=2`): sedes de los Juegos Olímpicos de verano.

- **Datos:** array `RETOS` en `index.html`: `lista` (completa, sale en la solución), `visibles` (las 5 que se enseñan, cada una con su SVG en `banderas/`), `valora` (corrige la respuesta escrita) y `nota`.
- **Servidor con IA (opcional):** `servidor/` (ver su `LEEME.md`). Si `SERVIDOR` en `index.html` está vacío, no se usa. Al cambiar `RETOS`, actualizar también `SECRETOS` en `servidor/worker.js` y volver a pegarlo en Cloudflare.
- **La lista de preguntas** muestra solo lo que escribe el jugador, literal, con su sí o no; nunca la pregunta interpretada, porque da pistas.
- **Negaciones:** las preguntas en negativo («¿No es deporte?») no se contestan ni cuentan: se piden en afirmativo. **Partida guardada** en `localStorage` (`dqh0`, `dqh1`); **Compartir** solo sale si se acierta y no revela la solución.
- **Preguntas libres sin servidor:** `preguntas.js`: `TEMAS` asocia palabras a una pregunta clara y su respuesta en cada reto; si se añade un reto, hay que añadir una columna, una lista en `PROPIOS` (temas que solo valen en ese reto, por delante de `TEMAS`), una fila en `AGENDA` y sus países en `GRUPOS`. Países, años y números se calculan de `lista`. `GRUPOS` calcula continentes, UE, idiomas, etc. Corrige erratas y, si preguntan «¿tiene que ver con X?» por un tema que no conoce, contesta que no: por eso lo relacionado con un reto tiene que estar en `TEMAS`. Las preguntas de prueba están en `preguntas-prueba.txt` (pregunta|reto 1|reto 2). Al tocarlo: `node juego/de-que-hablamos/test.mjs` y subir el `?v=` del script.
- **Retos:** 1 Eurovisión, 2 Juegos Olímpicos, 3 Oscar a la película internacional, 4 Premio Cervantes, 5 fronteras de Sudamérica (cuenta países, no años). `servidor/worker.js` repite los datos.
- **Actualizar** cada marzo (Oscar), cada mayo (Eurovisión), cada noviembre (Cervantes) y en 2028 (Los Ángeles): `lista`, `nota` y, en `preguntas.js`, lo que lleve fecha; si cambia un país visible, también las imágenes.
- **Imágenes:** `mejorada.svg` (cartel de los cinco retos; quitarlo cuando deje de ser novedad) y `node juego/de-que-hablamos/tarjetas.cjs` para `preview.jpg` (1200×630; subir su `?v=`) y `estado_de_que_hablamos.png`, `_2` a `_5` y `_mejorada` (raíz, 1080×1920, contenido entre 300 y 1480 px).

## Reabastecer problemas

Antes de que el ciclo de ~62 días repita demasiado, minar más acertijos de la biblioteca (`D:\libros_maravillosos\Matemáticas`: Perelman, Gardner, Sam Loyd/Dudeney, Malba Tahan, Ignátiev, Yaglom, Steinhaus, Guik, Lucas, Paenza…). Adaptar (reescribir, no copiar; respeta copyright) y seguir el procedimiento de "Cómo añadir un problema".

## El faro de Siracusa (22-dic-2026)

Acertijo en `juego/faro-de-siracusa/` (un solo `index.html` y `preview.png`), enlazado desde la tarjeta 🗼. **No editar a mano:** se genera en el taller local `acertijo-dificil-2/web` (`plantilla.html` + `montar.js`; prueba con `probar.js`, que admite la dirección publicada). Las pistas y la solución van codificadas para no destriparlas al ver el código. Imagen de estado: `estado_faro_de_siracusa.png`.

## La torre de Leonardo (22-dic-2026)

Acertijo en `juego/torre-de-leonardo/` (un solo `index.html` y `preview.png`), enlazado desde la tarjeta 🧱. **No editar a mano:** se genera en el taller local `torre-de-leonardo/web` (`montar.js`, que parte de la plantilla del faro; prueba con `probar.js`, que admite la dirección publicada). Las pistas y la solución van codificadas para no destriparlas al ver el código. Imagen de estado: `estado_torre_de_leonardo.png`.

## El solitario de Leibniz (22-dic-2026)

Acertijo en `juego/solitario-de-leibniz/` (un solo `index.html` y `preview.png`), enlazado desde la tarjeta 🃏. **No editar a mano:** se genera en el taller local `solitario-de-leibniz/web` (`plantilla.html` + `montar.js`; prueba con `probar.js`, que admite la dirección publicada). Las pistas y la solución van codificadas para no destriparlas al ver el código. Imagen de estado: `estado_solitario_de_leibniz.png`.

## La trampa del caballero de Méré (23-dic-2026)

Acertijo en `juego/trampa-de-mere/` (un solo `index.html` y `preview.png`), enlazado desde la tarjeta 🎭. **No editar a mano:** se genera en el taller local `trampa-de-mere/web` (`plantilla.html` + `montar.js`; prueba con `probar.js`, que admite la dirección publicada). Las pistas y la solución van codificadas para no destriparlas al ver el código. Imagen de estado: `estado_trampa_de_mere.png`.

## Juniper Green (`juego/juniper-green/`)

Juego de divisores y múltiplos para dos o contra la máquina (motor común `_engine/`, tarjeta 🌿 en `juego/index.html`, canal 415 del mando). Tableros de 40, 20, 60 y 100 fichas; se abre con número par.

- **Teoría exacta:** `ganadoras(s)` usa emparejamientos máximos (algoritmo de las flores): coger una ficha gana si algún emparejamiento máximo de las fichas libres la deja sin pareja. De ahí salen la IA «Difícil», la pista y «¿Quién gana?».
- **Pruebas:** `node juego/juniper-green/test.mjs` la compara con fuerza bruta en todas las posiciones de 2 a 14 fichas y en partidas al azar hasta 26. En todos los tableros ofrecidos puede ganar quien empieza (la persona): si se añade un tamaño, el test lo exige.
- **Errata del artículo** (Ian Stewart, *Investigación y Ciencia*, mayo 1997): da el tablero de 9 fichas como victoria del primero; con la apertura par gana el segundo.

## Carreras cuadriculadas (`juego/carreras/`)

«Vector rally» en papel cuadriculado: contrarreloj, contra la máquina o para dos (tarjeta 🏎️ en `juego/index.html`, canal 429 del mando). Interfaz propia (`main.js`); reglas en `game.js`, sin DOM.

- **Circuitos (`CIRCUITOS`):** línea central cerrada `[x, y, semianchura]`; el primer punto es la meta y debe estar en una recta vertical que se recorre hacia arriba. Tramos vecinos separados más que la suma de sus semianchuras. Enlace directo: `?pista=serpiente`.
- **Máquina:** `distancias` calcula, hacia atrás desde la meta, los turnos mínimos desde cada posición y velocidad. De ahí salen el piloto perfecto, la pista, «lo mínimo posible» y la trazada perfecta.
- **Salirse:** el coche queda parado en el borde y pierde `CASTIGO` = 2 turnos. Con 1 salía a cuenta estrellarse para frenar en La serpiente.
- **Pruebas:** `node juego/carreras/test.mjs` compara el mínimo con una búsqueda hacia delante independiente y exige que salirse nunca compense. Pasarlo al añadir o tocar un circuito.
- **Récords** en `localStorage`, clave `carreras-v1`.

## Mando a distancia (`mando/`)

Directorio de webs con forma de mando. Los datos están en `BOTONES` de `mando/index.html`; el número de canal es la posición en la lista, así que **las webs nuevas van siempre al final de su botón** y, para no mover números ya conocidos, conviene sustituir una web caída por otra en vez de borrarla.

- **Canales que no se mueven:** antes de publicar un cambio del mando, `node mando/comprobar-canales.mjs` lo compara con lo último guardado y falla si alguna web ha cambiado de número (para revisar algo ya guardado: `node mando/comprobar-canales.mjs HEAD~1 HEAD`). `base-puzles-libros/alta.py` lo pasa solo y añade cada juego al final del botón «Juegos».
- **Webs caídas:** `node mando/comprobar-enlaces.mjs` enseña las que no abren, las que han cambiado de dueño (el 24-dic-2026 tres llevaban a casinos) y las que redirigen. Si la web se ha mudado, se pone la dirección nueva; si ha muerto, una copia de `https://web.archive.org/web/FECHA/…`, **abriéndola antes**: algunas copias recientes ya son del dueño nuevo. El mando marca solo esas copias como «copia antigua».
- **Webs que rechazan a los programas:** de vez en cuando, `NODE_PATH=…/node_modules node mando/comprobar-cerradas.mjs` las abre en Chrome y marca «OJO» si acaban en otro sitio. Los canales 112 y 127 contestaban «prohibido» a los programas y llevaban a un casino a las personas; ahora van a copias de 2022.
- **Repaso automático:** el día 1 de cada mes, `.github/workflows/enlaces-mando.yml` pasa ese programa y abre el aviso «Enlaces del mando por revisar» en Issues si encuentra algo; cuando todo va bien, lo cierra. A mano: Actions → «Enlaces del mando» → Run workflow. Para quitarlo, se borra ese archivo. Si una web lleva a otra casa y está bien, se apunta en `CONOCIDAS`.
- **Enlaces:** `mando/?canal=415` abre en ese canal; `#mis=…` lleva favoritos y webs propias a otro aparato (van dentro del enlace; se pregunta antes de añadirlos).
- **Webs que añade la persona:** del x51 en adelante, en su `localStorage`. Si una web fija nueva llega a ese número, la de la persona se muda sola (`libre`).
- **Acceso directo en el móvil:** `app.webmanifest` + `icono-180/192/512.png` (se sacan de `icono.svg`). El botón «Poner el mando en la pantalla de inicio» usa el aviso de instalación de Chrome y, si no lo hay, explica los pasos. No sale si ya se abre como aplicación.

## Doce juegos sacados de los libros (24-dic-2026)

Sección «📚 Sacados de los libros» de `juego/index.html`: `el-dado-que-gira`, `las-tortitas`, `las-fichas-de-tait`, `temor-al-cuadrado`, `el-acertijo-del-reve`, `los-lobos-y-la-oveja`, `el-tablero-infectado`, `el-camino-negro`, `el-solitario-de-saltos`, `el-policia-y-el-ladron`, `las-jarras`, `mancala`. Añadidos después: `voltea-el-bloque`, `la-rueda-de-flandes`, `la-estrella-del-templo`, `la-linea-que-no-se-cierra`, `la-liebre-y-los-perros`, `grafos-con-gracia`, `el-37-y-el-22`, `la-cuadrilla-de-los-saltamontes`, `la-gran-mudanza`, `el-solitario-bulgaro`, `el-nim-disfrazado`, `el-jardin-de-la-princesa`, `el-pastel-de-la-discordia`, `las-monedas-del-emperador`, `el-nim-caprichoso`, `los-peones-de-dawson`, `los-otros-tres-en-raya`, `el-juego-de-la-ele`, `el-devorador-de-casillas`, `animales-en-raya`, `konane`, `el-futbol-del-filosofo`, `teeko`, `safragat`.

`tangram-eclipse` (26-dic-2026): tarjeta en «🎮 Ya puedes jugar», sin la base común (taller propio). En el mando, al final de su botón para no mover canales.

`cinco-en-raya` (27-dic-2026): tarjeta en «🎮 Ya puedes jugar», sin la base común. Se monta con `python construir.py` en `C:\Proyectos\cinco-en-raya` y se copian `web/index.html` y `web/preview.png`. En el mando, al final de su botón. Es distinto del `gomoku` antiguo, que sigue en su sitio.

`sesenta-figuras` (28-dic-2026; desde el 29-dic son 40 figuras y se llama «Cuarenta figuras», pero la carpeta conserva el nombre para no romper enlaces; esa misma tarde se cambiaron 15 y se quitaron las series): tarjeta en «🎮 Ya puedes jugar», sin la base común. Se monta en `C:\Proyectos\sesenta-figuras\src` con `SF=40 bash todo.sh`, y se copian `nueva/index.html` y `nueva/preview.png` (`node web.js recogida`). Desde el 28-dic pregunta antes de empezar si se quieren dejar las respuestas, sin nombre ni fecha; van a la base de Macedonia, cajón `sesenta`. Reglas y pasos en `C:\Proyectos\sesenta-figuras\servidor\LEEME.md`. En el mando, al final de su botón. Es un test no oficial: sin nombres de asociaciones, sin CI y sin percentil.

- **Sin enlace «Más juegos»:** el 2-ene-2027 se quitó de todos los juegos en este repositorio y, en el PC, de `base-puzles-libros` y de los talleres con código propio (`cinco-en-raya`, `tangram-eclipse`, `acertijo-dificil-2`, `torre-de-leonardo`, `solitario-de-leibniz` y `trampa-de-mere`). Comprobado: los 42 juegos publicados que se montan desde ellos salen idénticos a la web. Ojo: muchos talleres guardan un `index.html` montado antes de esa fecha, aún con el enlace; **volver a montarlo antes de copiarlo aquí**. Los juegos nuevos tampoco lo llevan.
- **No editar aquí el `index.html` de cada juego:** se monta desde su taller `C:\Proyectos\<carpeta>` (`juego.js` + `ficha.json`) con la base común `C:\Proyectos\base-puzles-libros` (`montar.js`). Después se copian `index.html` y `preview.png`.
- **Pruebas:** `node probar.js` en el taller; `node probar.js vivo` contra la web publicada. Reglas decididas y comprobaciones, en `FICHA.md` de cada taller.

## Portada de juegos: buscador y «Mi progreso» (`juego/portada.js`)

Se monta solo sobre las tarjetas `<a class="game">` de `juego/index.html`: **añadir un juego no cambia**. Necesita `.gname`, `.ghook` y `.gtag`.

- **Tipo** (Juegos / Puzles / Acertijos): sale de la etiqueta `.gtag`. Si una nueva cae mal, apuntarla en `TIPO_A_MANO`.
- **Dificultad:** cuenta las ★ del nombre; los juegos sin estrellas no salen al filtrar por dificultad.
- **Progreso:** `localStorage`, clave `pdd-progreso-v1`, por `href` de la tarjeta (renombrar una carpeta pierde su marca). «Probado» = se ha abierto desde esta portada; «Hecho» = lo marca el visitante.

## La caja de música (29-dic-2026)

Puzle de oído con **web y repositorio propios** (`Spyder-cripto/la-caja-de-musica`, https://spyder-cripto.github.io/la-caja-de-musica/); aquí solo están su tarjeta 🎶 en `juego/index.html` y su canal en el mando. **No editar a mano:** se genera en el taller local `la-caja-de-musica` (`construir.js`; pruebas en `pruebas/`).

## El teatro de las tres sombras (29-dic-2026)

Puzle en tres dimensiones con **web y repositorio propios** (`Spyder-cripto/teatro-de-sombras`, https://spyder-cripto.github.io/teatro-de-sombras/); aquí solo están su tarjeta 🎭 en `juego/index.html` y su canal en el mando. **No editar a mano:** se genera en el taller local `teatro-de-sombras` (`construir.js`; pruebas en `pruebas/`).

## Desliza las bolas (`juego/desliza-las-bolas/`, 29-dic-2026)

Puzle de bolas que se deslizan todas a la vez, sacado de «Desliza las bolas» (blog *Acertijos y más cosas*, 26-mar-2022; es el nivel 9). Usa la base común de `base-puzles-libros`, pero **se hizo en la nube y no tiene taller en el PC: aquí sí se edita `index.html`**. Lo propio del juego empieza en `=== REGLAS`, después de la base.

- **Tableros:** la lista `TABLEROS`, con las filas separadas por `/` (`#` muro, `o` bola, `T` destino, `X` bola que sale de un destino). El mínimo, la solución, las pistas y «¿Voy bien?» se calculan solos al cargar.
- **Pruebas:** `node juego/desliza-las-bolas/test.mjs` compara las reglas y los mínimos con una segunda versión independiente.
- **Récord:** se revisaron todos los tableros de 5 × 5 con tres bolas seguidas en la salida, de 0 a 22 muros. El máximo es 38 movimientos, con 8 muros (nivel 10); con 6 muros es 32, el del blog. Esos números están en `RECORD`; la prueba solo rehace los de 0 a 2 muros.

## El taller del relojero (30-dic-2026)

Puzle de engranajes con **web y repositorio propios** (`Spyder-cripto/el-taller-del-relojero`, https://spyder-cripto.github.io/el-taller-del-relojero/); aquí solo están su tarjeta ⚙️ en `juego/index.html` y su canal en el mando. **No editar a mano:** se genera en el taller local `el-taller-del-relojero` (`construir.js`; pruebas en `pruebas/`).

## El laberinto del Klondike (`juego/el-laberinto-del-klondike/`, 30-dic-2026)

El laberinto de números de Sam Loyd (*Back from the Klondike*, 1898), sacado de «Klondike difícil» (blog *Acertijos y más cosas*, 6-mar-2014; es el nivel 9). Usa la base común de `base-puzles-libros`, pero **se hizo en la nube y no tiene taller en el PC: aquí sí se edita `index.html`**. Lo propio del juego empieza en `=== REGLAS`, después de la base.

- **Tableros:** la lista `NIV`, con las cifras seguidas, fila a fila. El radio se deduce del número de casillas (37, 57, 89, 121, 161, 213, 325…). El mínimo, la solución, las pistas y «¿Voy bien?» se calculan solos al cargar.
- **Laberintos nuevos:** `fabrica(az, radio, mínimo, cifra mayor, salidas falsas)` traza primero el camino bueno y rellena el resto para que todo desvío caiga en la trampa. Es lo que usan los niveles al azar.
- **Marcas de colores:** el botón «Marcar» pinta casillas; se guardan en `localStorage` solo para el último tablero pintado.
- **Pruebas:** `node juego/el-laberinto-del-klondike/test.mjs` compara las reglas y los mínimos con una segunda versión independiente.

## El castillo de los ecos (30-dic-2026)

Puzle de tiempo con **web y repositorio propios** (`Spyder-cripto/el-castillo-de-los-ecos`, https://spyder-cripto.github.io/el-castillo-de-los-ecos/); aquí solo están su tarjeta 🏰 en `juego/index.html` y su canal en el mando. **No editar a mano:** se genera en el taller local `el-castillo-de-los-ecos` (`construir.js`; pruebas en `pruebas/`).

## El laberinto de las vacas (30-dic-2026)

Laberinto lógico con **web y repositorio propios** (`Spyder-cripto/el-laberinto-de-las-vacas`, https://spyder-cripto.github.io/el-laberinto-de-las-vacas/); aquí solo están su tarjeta 🐄 en `juego/index.html` y su canal en el mando. **No editar a mano:** se genera en el taller local `el-laberinto-de-las-vacas` (`construir.js`; pruebas en `pruebas/`).

## El rey que no puede seguir recto (30-dic-2026)

Puzle de recorridos con **web y repositorio propios** (`Spyder-cripto/el-rey-que-no-puede-seguir-recto`, https://spyder-cripto.github.io/el-rey-que-no-puede-seguir-recto/); aquí solo están su tarjeta 🤴 en `juego/index.html` y su canal en el mando. **No editar a mano:** se genera en el taller local `el-rey-que-no-puede-seguir-recto` (`construir.js`; pruebas en `pruebas/`).

## El truco de las cinco cartas (30-dic-2026)

Juego de códigos con baraja española, con **web y repositorio propios** (`Spyder-cripto/el-truco-de-las-cinco-cartas`, https://spyder-cripto.github.io/el-truco-de-las-cinco-cartas/); aquí solo están su tarjeta 🪄 en `juego/index.html` y su canal en el mando. **No editar a mano:** se genera en el taller local `el-truco-de-las-cinco-cartas` (`construir.js`; pruebas en `pruebas/`).

## Reinas en paz (30-dic-2026)

Puzle de colocar, con **web y repositorio propios** (`Spyder-cripto/reinas-en-paz`, https://spyder-cripto.github.io/reinas-en-paz/); aquí solo están su tarjeta 👸 en `juego/index.html` y su canal en el mando. **No editar a mano:** se genera en el taller local `reinas-en-paz` (`construir.js`; pruebas en `pruebas/`).

## Ni tres en línea (30-dic-2026)

Puzle de colocar y duelo, con **web y repositorio propios** (`Spyder-cripto/ni-tres-en-linea`, https://spyder-cripto.github.io/ni-tres-en-linea/); aquí solo están su tarjeta 🐧 en `juego/index.html` y su canal en el mando. **No editar a mano:** se genera en el taller local `ni-tres-en-linea` (`construir.js`; pruebas en `pruebas/`).

## La mesa que gira (30-dic-2026)

Repo propio `Spyder-cripto/la-mesa-que-gira`. Tarjeta 🐱 la primera en `juego/index.html` y canal 480 en `mando/index.html`.

El mando se pone al día solo (`alDia`): si se marca un canal que no conoce, o se vuelve a él tras más de diez minutos, mira la fecha de la web publicada y, si es más nueva, se recarga.

## El rastro del caracol (30-dic-2026)

Sudoku con laberinto, con **web y repositorio propios** (`Spyder-cripto/el-rastro-del-caracol`, https://spyder-cripto.github.io/el-rastro-del-caracol/). Tarjeta 🐌 la primera en `juego/index.html` y canal 481 en `mando/index.html`. **No editar a mano:** se genera en el taller local `el-rastro-del-caracol` (`construir.js`; pruebas en `pruebas/`).

## El código y el mentiroso (`juego/el-codigo-y-el-mentiroso/`, 2-ene-2027)

Mastermind de tres cifras en el que miente una pista (o dos). Variante de un «Averigua el código» de Junio Puzzles (31-dic-2026). Usa la base común de `base-puzles-libros`, pero **se hizo en la nube y no tiene taller en el PC: aquí sí se edita `index.html`**. Lo propio del juego empieza en `=== REGLAS`, después de la base; en la base solo cambia una línea de `final()`, que usa `J.txtMin` para hablar de intentos.

- **Puzles:** la lista `PUZLES`. `182:02` es la pista 182 con 0 cifras en su sitio y 2 descolocadas; el número de detrás dice cuántas pistas mienten. El código, quién miente, las pistas de ayuda y la solución explicada se calculan solos al cargar (salvo los textos de «Nadie miente», «Solo dos pistas» y «La trampa»).
- **Choques:** grupos de pistas que no pueden ser verdad a la vez. El tamaño del más pequeño mide la dificultad, y es lo que pide `alAzar` en las partidas al azar.
- **Un puzle nuevo con dos mentiras** no puede tener códigos con los que mienta solo una o ninguna: la explicación de la «única pareja» dejaría de ser verdad. La prueba lo comprueba.
- **Enlace directo al puzle publicado en redes:** `?n=5` («El original»).
- **Pruebas:** `node juego/el-codigo-y-el-mentiroso/test.mjs` lo repasa todo con una segunda versión independiente, incluida la tabla de mínimos de la teoría.
