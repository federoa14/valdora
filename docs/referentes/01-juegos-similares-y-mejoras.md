# Departamento de Referentes y Diseño — Informe 01

**Tema:** qué hacen los juegos de simulación política más jugados y qué conviene traer a Valdora para que sea más lindo, más claro y más agradable de jugar.
**Fecha:** diciembre de 2026 · **Base revisada:** Valdora v0.13 (`main` en `0eeb072`).
**Para:** Departamento de Innovación, que consulta con Federico antes de aplicar cualquier cosa.

> Este documento no cambia código. Cada propuesta trae el archivo donde iría y un esfuerzo estimado
> (**S** = una tarde, **M** = 1 a 3 días, **L** = una semana o más).

---

## 1. Cómo se ve y se juega Valdora hoy

Revisado en `index.html`, `css/style.css` (271 líneas), los `js/ui*.js` y las capturas del proyecto
(`capturas-v011/precampana.png`, `capturas-v013/gestiones-intendente.png`, `capturas-entrerios/*`).

**Lo que ya funciona bien**

- **Identidad visual clara:** "portal de gobierno" en azul oscuro con filete dorado, tipografía serif en títulos y cifras tabulares. Se ve serio y coherente.
- **Mapa real** con color por quién lidera y tono por lo reñido, provincia seleccionada en amarillo.
- **Mucha profundidad:** Congreso con trámite real, economía, cancillería, trayectoria. En profundidad, Valdora ya está a la altura de Democracy o President Infinity.
- **Información honesta:** encuestas con margen de error y sesgo por consultora, cifras con fuente. Eso es raro y valioso.

**Lo que hace que se juegue más pesado de lo que es**

| Problema | Dónde se ve |
| --- | --- |
| **Muro de texto y botones iguales.** Todas las acciones son tarjetas rectangulares del mismo tamaño y color; no hay iconos ni jerarquía. | Acciones del mes, Gestiones, Pedir |
| **Sin feedback del turno.** Al apretar "Terminar el mes" la pantalla se redibuja y los números cambian sin decir cuánto ni por qué. El jugador tiene que comparar de memoria. | `#estado`, barras de encuesta |
| **Casi sin animación.** Hay una sola transición en todo el CSS (`opacity` del mapa). Las barras saltan, los modales aparecen de golpe. | `css/style.css` |
| **Modales genéricos.** Ganar una ley, perder una votación o un escándalo usan la misma caja con un "OK". Los momentos importantes no se sienten importantes. | `modal()` en `js/ui.js:12` |
| **Sin tutorial ni ayuda contextual.** La primera partida arranca con 15 pestañas y conceptos (D'Hondt, dictamen, coparticipación) sin explicación a mano. | Portada y creación |
| **Barra superior encima del contenido.** En la captura de precampaña la barra fija tapa el medio del mapa y de las acciones (en pantallas angostas `#estado` se parte en dos filas y crece). | `#topbar` sticky |
| **Sin sonido.** | — |
| **Colores de partidos parecidos** (rojo UR, rojo oscuro FT, rosa Ferreyra) y el mapa usa solo color para comunicar. Problema para daltónicos. | Mapa y leyenda |
| **Personajes sin cara.** Rivales, ministros, gobernadores y periodistas son solo nombres. | Encuestas, gabinete, gestiones |

---

## 2. Juegos de referencia y qué tomar de cada uno

### Democracy 4 (Positech, 2020–hoy)
- **Qué hace:** toda la política es una **red de iconos** (políticas, grupos de votantes, situaciones) unidos por flechas verdes y rojas. Al pasar el mouse por una medida se iluminan los grupos que gana y pierde. La pantalla principal *es* el modelo.
- **Por qué sirve a Valdora:** Valdora ya calcula quién gana y quién pierde con cada ley (`leyes.js` lo muestra antes de presentar). Falta **mostrarlo visualmente**.
- **Tomar:** vista previa de impacto con flechas o chips de colores sobre los 8 grupos sociales al pasar el mouse por una acción; iconos por área y por grupo.
- Ref.: [blog del autor sobre el diseño de D4](https://positech.co.uk/cliffsblog/2019/10/03/democracy-4-update), [guía de juego](https://gameplay.tips/guides/8590-democracy-4.html).

### Suzerain (Torpor Games, 2020)
- **Qué hace:** política narrativa. Cada decisión es una escena con personajes con retrato, diálogo y consecuencias que vuelven meses después. Un periódico diario resume el mundo. Las decisiones grandes se marcan con un ícono especial y la pantalla se oscurece.
- **Tomar:**
  - **El diario del día:** reemplazar el "Registro" plano por una **portada de diario ficticio** al empezar cada mes (titular, foto ilustrada, 2–3 notas de distintos medios con su sesgo). Valdora ya tiene medios con afinidad: que cada uno titule distinto el mismo hecho.
  - **Decisiones con peso:** marcar las irreversibles (DNU, veto, juicio político, default) con un estilo distinto y un "¿Estás seguro?" narrativo.
  - **Consecuencias que vuelven:** "Hace 6 meses prometiste X al sindicato…" como recordatorio en el expediente.
- Ref.: [reseña en Vice](https://www.vice.com/en/article/suzerain-game-review/), [Gaming Trend](https://gamingtrend.com/reviews/youve-got-my-vote-suzerain-review/), [Steam](https://store.steampowered.com/app/1207650/Suzerain/).

### The Political Machine 2024 (Stardock, 2024)
- **Qué hace:** campaña presidencial semana a semana sobre un mapa grande y caricaturesco. El candidato es un muñequito que **viaja** por el mapa; cada acción tiene un ícono y un número flotante (+2 en Ohio). Los temas de cada estado se ven en burbujas.
- **Tomar:**
  - **Números flotantes** sobre el distrito después de cada acción de campaña ("+1,4 pts" en verde).
  - **Ficha rápida del distrito** con los 3 temas que más le importan a ese electorado como iconos.
  - **Ritmo ágil:** la campaña se juega en pocos clics por turno; ojo con que Valdora no pida leer demasiado entre acción y acción.
- Ref.: [Wikipedia](https://en.wikipedia.org/wiki/The_Political_Machine_2024), [reseña Gaming Age](https://gaming-age.com/?p=95507), [Steam](https://store.steampowered.com/app/2512090).

### President Infinity / 270soft (simuladores electorales)
- **Qué hace:** encuestas diarias con **gráfico de líneas** por candidato, mapa que se colorea en vivo en la noche electoral, escrutinio animado distrito por distrito.
- **Tomar:**
  - **Noche electoral animada:** el escrutinio avanza mesa por mesa (10 %, 35 %, 70 %…) y el mapa se pinta de a poco, con el "boca de urna" primero. Es el clímax del juego y hoy se resuelve en un modal.
  - **Gráfico de evolución de la encuesta** durante la campaña (Valdora ya tiene gráficos mes a mes en Estadísticas; reutilizarlos).
- Ref.: [270sims](https://270sims.com/).

### Reigns (Nerial, 2016)
- **Qué hace:** cada decisión es una carta con un personaje; se desliza a izquierda o derecha. Arriba, cuatro iconos (iglesia, pueblo, ejército, tesoro) **muestran con un punto cuál se va a mover antes de decidir**, pero no cuánto.
- **Tomar:**
  - **Formato carta para los "Te pasan la factura" y dilemas** (`dilemas.js`): retrato, frase en primera persona, dos o tres respuestas. En celular, deslizar.
  - **Pista sin spoiler:** puntitos sobre los indicadores que se van a mover (imagen, caja, tensión, relación) sin decir el número.
- Ref.: [Game Developer: diseño de Reigns](https://gamedeveloper.com/design/how-i-reigns-i-lead-developer-made-politics-feel-as-goofy-as-tinder), [PC Gamer](https://pcgamer.com/how-reigns-and-its-forthcoming-sequel-make-their-tinderocracy-work).

### Frostpunk (11 bit studios, 2018)
- **Qué hace:** dos medidores grandes, **Esperanza** y **Descontento**, siempre visibles arriba, con flechas que indican tendencia. Cuando el descontento sube, la música cambia, aparecen voces de la gente y el borde de la pantalla se tiñe.
- **Tomar:** el **medidor de tensión social** de Valdora es su equivalente directo y hoy es una pastilla más ("Tensión 29"). Convertirlo en un **termómetro grande con tendencia** (▲▼), umbrales nombrados (Calma · Malestar · Protestas · Estallido) y efectos de ambiente: borde rojizo, cánticos de fondo, titulares más duros cuando sube.
- Ref.: [PC Gamer: esperanza y descontento](https://www.pcgamer.com/frostpunk-developers-on-hope-misery-and-the-ultimately-terrifying-book-of-laws), [Xbox Wire: sistema de sociedad](https://news.xbox.com/en-us/2019/10/11/frostpunk-society-system-available-today/).

### Crusader Kings III / Victoria 3 (Paradox)
- **Qué hace:** **tooltips anidados**: cualquier término subrayado se puede pasar con el mouse y abre su explicación, que a su vez tiene términos subrayados. Tutorial opcional por capas y enciclopedia in-game.
- **Tomar:** glosario contextual para la jerga argentina del juego (D'Hondt, dictamen, sobre tablas, ATN, coparticipación, insistencia, PASO, colectora). Es lo que más baja la barrera de entrada sin simplificar el modelo.
- Ref.: [Diario de desarrollo CK3 #16](https://admin-forum.paradoxplaza.com/forum/developer-diary/ck3-dev-diary-16-tutorials-and-tooltips-and-encyclopedias-oh-my.1345581), [Game Developer: tutorial de CK3](https://gamedeveloper.com/design/deep-dive-refreshing-the-crusader-kings-iii-tutorial-mode-through-optimized-ux), [NME sobre accesibilidad de Victoria 3](https://www.nme.com/features/victoria-3s-staggering-complexity-is-only-matched-by-its-excellent-accessibility-3300672).

### Tropico 6 (Limbic / Kalypso)
- **Qué hace:** humor y personalidad: un locutor de radio comenta lo que hacés, el asesor te habla en primera persona, los discursos de campaña se arman eligiendo frases.
- **Tomar:** una voz con humor rioplatense en los textos (el "operador" que te aconseja, el periodista que te chicanea). Valdora es seria; un poco de ironía hace que se lea con gusto.
- Ref.: [Gamepressure: política y constitución](https://www.gamepressure.com/tropico-6/politics-and-constitution/z8c0a4), [reseña Gaming Trend](https://gamingtrend.com/feature/reviews/el-presidente-is-back-tropico-6-review/).

### Guías de accesibilidad (Xbox, Game Accessibility Guidelines)
- Texto de al menos 14–16 px y escalable, contraste mínimo 4,5:1, **nunca comunicar solo con color**, opción de reducir movimiento, todo jugable con teclado.
- Ref.: [Xbox Accessibility Guidelines](https://learn.microsoft.com/en-us/gaming/accessibility/guidelines), [XAG 102: contraste](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102), [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/).

---

## 3. Lista priorizada de mejoras

Orden pensado por **impacto en lo agradable que se siente ÷ esfuerzo**. Los primeros diez son casi todos CSS y UI, sin tocar el motor.

| # | Mejora | Referente | Dónde | Esfuerzo |
| --- | --- | --- | --- | --- |
| 1 | **Resumen del mes** al apretar "Terminar el mes": tarjeta con lo que cambió (imagen +2, caja −15, tensión ▲4, encuesta +1,3) y por qué, antes de mostrar el mes nuevo. | Frostpunk, D4 | `ui.js` (fin de turno), lee el estado previo y el nuevo | **S** |
| 2 | **Deltas en la barra superior**: cada pastilla muestra ▲/▼ y destella verde o rojo al cambiar. | Frostpunk | `#estado`, `css/style.css` | **S** |
| 3 | **Arreglar la barra fija** que tapa contenido: compactarla en pantallas angostas (iconos + número) y que no crezca a dos filas. | — | `#topbar`, media queries | **S** |
| 4 | **Animaciones suaves**: barras que crecen (`transition: width`), modales que entran con fundido, números que cuentan hacia arriba. Respetar `prefers-reduced-motion`. | Todos | `css/style.css` | **S** |
| 5 | **Iconos** para acciones de campaña, áreas de gobierno y grupos sociales (SVG en línea, un solo set coherente, p. ej. Lucide o Tabler, licencias libres). | D4, Political Machine | `data.js` (campo `icono`), tarjetas en `ui.js` | **M** |
| 6 | **Modales con tono**: variantes visuales para victoria, derrota, escándalo y crisis (color, ícono grande, encabezado tipo cable de agencia). Ya existe el parámetro `tipo` en `modal()`; falta el estilo. | Suzerain | `modal()` y CSS | **S** |
| 7 | **Glosario contextual**: términos subrayados con explicación al pasar el mouse o tocar (D'Hondt, dictamen, ATN, insistencia, PASO, colectora…). | CK3 | nuevo `js/glosario.js` + helper en UI | **M** |
| 8 | **Vista previa de impacto** por grupo social al pasar sobre una acción, ley o pacto (chips verdes y rojos sobre los 8 grupos). | D4, Reigns | tarjetas de acción, `ui_leyes.js` | **M** |
| 9 | **Termómetro de tensión social** grande con umbrales nombrados y efecto de ambiente (borde rojizo) cuando pasa de cierto nivel. | Frostpunk | `#estado`, `social.js` (solo lectura) | **S–M** |
| 10 | **Accesibilidad de colores**: paleta de partidos más distinguible, rayado o patrón en el mapa para el segundo puesto, textos de foco visibles, tamaño de letra ajustable (A−/A+). | XAG | `css/style.css`, colores en `data.js` | **S–M** |
| 11 | **Tutorial de primera partida** opcional: 6–8 globos que marcan "esto es el mapa", "estas son tus acciones", "esto termina el mes"; se puede saltar y reabrir desde el Menú. | CK3 | nuevo `js/tutorial.js` | **M** |
| 12 | **Diario del mes**: portada de un medio ficticio al empezar cada mes, con titulares que cambian según la afinidad del medio. | Suzerain | `portal.js` / `ui_portal.js` | **M** |
| 13 | **Noche electoral animada**: boca de urna, escrutinio por tramos y mapa que se pinta de a poco; discurso de victoria o derrota. | President Infinity | pantalla de resultado en `ui.js` | **M** |
| 14 | **Números flotantes en el mapa** tras cada acción de campaña ("+1,4" sobre el distrito). | Political Machine | mapa SVG en `ui.js` | **S** |
| 15 | **Gráfico de evolución de encuestas** durante la campaña (líneas por candidato). | 270soft | panel de encuesta; reutilizar gráficos de Estadísticas | **S–M** |
| 16 | **Retratos generados** de candidatos, ministros, gobernadores y periodistas: caras simples en SVG armadas por código (forma, pelo, color) a partir de una semilla, sin imágenes externas. | Suzerain, Reigns | nuevo `js/retratos.js` | **M** |
| 17 | **Dilemas en formato carta**, con retrato y respuestas; en celular se desliza. | Reigns | `dilemas.js` + UI | **M** |
| 18 | **Sonido mínimo y opcional** (apagado por defecto, botón en el Menú): clic, campanita de expediente, aplausos al ganar, murmullo de protesta con tensión alta. WebAudio sintetizado o archivos cortos libres. | Frostpunk, Tropico | nuevo `js/sonido.js` | **M** |
| 19 | **Voz con humor**: un asesor ("el Operador") que comenta en una línea los momentos clave con ironía rioplatense. | Tropico | textos en `data.js` / `dilemas.js` | **M** |
| 20 | **Modo celular de verdad**: barra inferior con las 4–5 pestañas clave, mapa a pantalla completa con ficha deslizable desde abajo. | — | CSS + navegación | **L** |
| 21 | **Selector de dificultad** (Fácil · Normal · Realista) que ajusta la fuerza de los rivales de la IA, el ritmo de la tensión y la severidad de la prensa. Se alinea con el pedido de Federico de que ganar sea más fácil. | D4, President Infinity | creación de partida + `engine.js` | **M** |

### Paquetes sugeridos para Innovación

- **Paquete A, "Que se sienta vivo"** (≈ 2–3 días): 1, 2, 3, 4, 6, 14. Sin tocar el motor, el cambio de sensación es enorme.
- **Paquete B, "Que se entienda"** (≈ 1 semana): 7, 8, 10, 11, 21.
- **Paquete C, "Que tenga alma"** (≈ 1–2 semanas): 9, 12, 13, 16, 17, 19.
- **Paquete D, "Que se juegue en el celu"**: 18, 20.

Recomendación de este departamento: **empezar por el Paquete A**. Es barato, no cambia reglas y es lo que más se nota en los primeros cinco minutos.

---

## 4. Criterios a cuidar en cualquier cambio

1. **Seguir siendo un sitio estático** sin build ni dependencias pesadas (hoy se abre con doble clic). Iconos y retratos en SVG en línea, nada de frameworks.
2. **No romper `npm test`**: las mejoras visuales viven en los `ui*.js` y en CSS; el motor no se toca salvo para la dificultad.
3. **Respetar el tono de portal oficial** y sumar personalidad en los textos, no en adornos.
4. **Nada solo por color** y siempre con opción de reducir movimiento y apagar el sonido.
5. **Todo opcional se guarda** en las preferencias del navegador, no en la partida.
