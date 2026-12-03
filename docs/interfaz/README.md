# Departamento de Interfaz y móvil

Qué revisé, qué cambié y qué propongo. Reparto con Innovación: ellos hicieron el
tutorial, el glosario, el tamaño de letra y el alto contraste (`js/ui_entender.js`);
acá va el modo celular y la accesibilidad (`js/ui_movil.js` y el bloque
`/* Interfaz y móvil */` al final de `css/style.css`).

## Problemas encontrados (probado a 390 × 844, pantalla táctil)

1. **Terminar el mes quedaba lejos.** En campaña el botón está debajo del mapa y
   de todas las acciones: había que bajar unos 2.000 px cada mes.
2. **Los deslizadores de atributos e ideología se cortaban.** Cada movimiento
   redibujaba toda la pantalla de creación y en el celular el arrastre se perdía
   después de un paso.
3. **Opciones que no se podían usar con teclado.** Época, objetivo, camino,
   partido y precampaña son tarjetas `<div>` sin rol ni foco; el mapa tampoco.
4. **Modales sin semántica de diálogo.** Sin `role="dialog"`, el foco quedaba
   detrás del modal, Escape no hacía nada y al cerrar el foco se perdía.
5. **Botones de "Continuar" fuera de la vista** cuando el modal trae tablas de
   votación largas.
6. **Blancos táctiles chicos** (botones de pestañas, selects) y zoom automático de
   iOS al escribir el nombre (letra menor a 16 px).

## Lo que ya está aplicado

- **Barra inferior en el celular** (≤ 760 px, sólo durante la partida): saltos a
  Mapa, Acciones, Encuesta y Diario, la zona elegida en el mapa y el botón
  **Fin del mes** con las acciones sin usar. Si quedan acciones pide un segundo
  toque para no cerrar el mes sin querer. En gobierno salta a las pestañas.
  Funciona con los botones de presidente, gobernador, intendente y legislador.
- **Deslizadores**: al arrastrar sólo cambia el número; se redibuja al soltar.
- **Teclado**: tarjetas de opción y zonas del mapa con `role="button"`, foco
  visible y Enter o Espacio; al elegir una zona con teclado el foco vuelve a ella.
- **Modales**: rol `dialog`/`alertdialog` con título, foco en el primer botón,
  Tab que no se escapa, Escape cierra sólo si hay "Cancelar" o "Cerrar" (nunca
  saltea una decisión) y el foco vuelve a donde estaba.
- **Celular**: modales como hoja inferior con el botón de seguir fijo abajo,
  tarjetas de opción en una columna, blancos de 44 px en pantallas táctiles,
  letra de 16 px en campos y el tutorial que no queda tapado por la barra.

Todo se engancha a la interfaz existente sin tocar reglas del juego. Cambio en
código ajeno: sólo los dos manejadores de deslizadores en `renderCrear` (`js/ui.js`).

## Próximas propuestas

1. **Mapa a pantalla completa con ficha deslizable** al tocar una zona (resultados
   y acciones de esa zona sin salir del mapa).
2. **Pestañas de gobierno agrupadas** en el celular: hoy son 14 en una fila con
   desplazamiento; agruparlas en 4 (Despacho, Economía, Política, Estado).
3. **Barra superior plegable**: en el celular los indicadores se desplazan de
   costado; mostrar los tres que más cambiaron y el resto al tocar.
4. **Lectores de pantalla**: anunciar el resumen del mes y los resultados con
   `aria-live`, y dar texto alternativo a los gráficos de barras.
5. **Prueba automática de interfaz** con Playwright a 390 px: sin desborde
   horizontal, sin errores de consola y la barra presente en los cuatro cargos.
