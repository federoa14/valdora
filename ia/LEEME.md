# Enchufe opcional de IA (apagado)

El juego entiende los pedidos con su propio cerebro (`js/cerebro*.js`), sin internet y gratis. Este enchufe es un refuerzo para las frases que el cerebro no entiende: las manda a un modelo de lenguaje que elige una intención del catálogo del juego. La IA **no inventa efectos**: solo puede elegir una intención que ya existe, y el juego arma las opciones con sus propias reglas.

Está **apagado**. No se activa solo ni gasta nada.

## Qué hace falta para prenderlo

1. **Una cuenta en la consola de Anthropic** (platform.claude.com) con una forma de pago y una clave de API. Conviene fijar ahí un tope de gasto mensual.
2. **Un servidor intermedio** que guarde la clave: `proxy-worker.js` está listo para Cloudflare Workers (tiene plan gratis). La clave va como secreto del servidor, nunca dentro del juego, porque el juego es público y cualquiera podría leerla.
   ```
   npm create cloudflare@latest valdora-ia   # elegir "Hello World Worker"
   # copiar proxy-worker.js como src/index.js
   npm i @anthropic-ai/sdk zod
   npx wrangler secret put ANTHROPIC_API_KEY
   npx wrangler deploy
   ```
   Cambiá `ORIGEN` en el archivo por la dirección donde está publicado el juego.
3. **Prenderlo en el navegador** (consola de desarrollador, en la página del juego):
   ```
   localStorage.setItem("valdora_ia", JSON.stringify({ endpoint: "https://valdora-ia.TU_USUARIO.workers.dev" }))
   ```
   Para apagarlo: `localStorage.removeItem("valdora_ia")`.

## Cuánto cuesta

El ejemplo usa Claude Opus 5.5 (US$ 4 por millón de tokens de entrada y US$ 20 por millón de salida, precios de noviembre de 2026). Cada consulta manda el catálogo (unos 2.000 tokens, que se cachean) más la frase, y recibe una respuesta corta: del orden de **un centavo de dólar por consulta**, y solo cuando el cerebro local no entendió. Un modelo más chico (Haiku) costaría mucho menos; se cambia en la línea `model:` del servidor.

## Privacidad

Lo único que sale del juego es la frase que escribió el jugador y el catálogo de intenciones. Nada de la partida ni datos personales.
