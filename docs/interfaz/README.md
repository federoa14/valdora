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

## Segunda tanda (aplicada)

- **Mapa grande y ficha de zona.** En campaña, "Mapa grande" pone el mapa a
  pantalla completa. Al tocar una zona se abre una ficha abajo con los
  resultados de esa zona, cuánto te conocen y sus acciones territoriales
  (recorrida, acto…), que se pueden hacer sin salir del mapa. "Todas las
  acciones" lleva a la lista completa.
- **Pestañas de gobierno agrupadas.** En el celular, las 14 pestañas del
  presidente (9 en provincia y municipio) quedan en 4 grupos: Despacho,
  Economía, Política y Estado (Despacho, Caja, Política y Territorio en lo
  local). Un punto avisa qué grupo tiene novedades. Una pestaña nueva que no
  esté en ningún grupo cae en el último, así nunca desaparece.
- **La barra inferior también aparece** como gobernador, intendente y legislador.
- **Prueba automática `npm run movil`** (`tests/movil.js`, Playwright a 390 px):
  en los cuatro cargos revisa que no haya desborde horizontal ni errores, que
  estén la barra, la ficha de zona (y que su acción gaste acciones), el mapa
  grande, Escape en el menú y que todas las pestañas sean alcanzables desde
  algún grupo. Si no hay Playwright, se saltea sin fallar.

## Tercera tanda (aplicada)

- **Barra superior plegable** en el celular: se ven la fecha y los dos
  indicadores que más se movieron el último mes (primero los que empeoraron);
  el resto aparece al tocar "+N" y se vuelve a plegar con "Menos". Ya no se
  desplaza de costado.
- **Lectores de pantalla**: una región en vivo anuncia la zona elegida y quién
  lidera ahí, las acciones que quedan y la sección abierta en el gobierno. Los
  modales leen el texto además del título, las barras de color quedan ocultas
  al lector (el nombre y el porcentaje ya están en texto) y los gráficos SVG
  tienen descripción.
- **Arranque arriba**: al pasar de la creación a la campaña (y al cambiar de
  etapa) la pantalla vuelve al principio; antes se abría a mitad de página.
- **La prueba del celular corre antes de publicar**: el flujo de GitHub Pages
  instala Chromium y ejecuta `npm run movil` después de `npm test`; si falla,
  no se publica.

## Cuarta tanda (aplicada)

- **Valdora instalable.** `manifest.webmanifest`, íconos en `icons/` (el escudo
  del juego, también en versión adaptable para Android) y `sw.js`. En Android o
  Chrome aparece "Instalar Valdora en este dispositivo" en la portada; en el
  iPhone, la pista para agregarlo desde Compartir. Instalado se abre a pantalla
  completa y **funciona sin conexión**.
- **Sin conexión, pero siempre al día.** El service worker pide primero a la red
  y sólo usa la copia guardada si no hay conexión, así cada publicación llega
  enseguida. La lista de archivos que guarda la lee del propio `index.html`:
  cuando otro departamento agrega un script, no hay que tocar nada.
- **Gestos en el mapa grande.** Pellizcar acerca (hasta 5×) manteniendo fijo el
  punto entre los dedos, arrastrar con un dedo mueve el mapa y el doble toque
  vuelve al tamaño normal. Un toque corto sigue eligiendo la zona; después de
  arrastrar no se elige ninguna sin querer.
- **Deslizar la ficha de zona hacia abajo la cierra.**
- **`npm run movil` prueba todo esto**: el pellizco, que arrastrar no elija
  zona, que deslizar cierre la ficha, el manifiesto con sus íconos y que el
  juego abra y arranque una partida sin conexión.

## Pantallas de economía (en curso con Economía)

Federico pidió más decisiones económicas. Economía arma la lógica y el HTML; acá
va que se lean y se usen bien en el celular y en la computadora:

- **Deslizadores de presupuesto e impuestos** (`.slider-row` y `.eco-control`):
  el valor cambia mientras arrastrás, hay botones − y + para mover la partida de
  a un paso con el dedo, la partida que se aparta de lo heredado se marca en
  dorado y el lector de pantalla dice el nombre y el valor.
- **Tablas anchas** (ejecución presupuestaria, `.eco-tabla`): se deslizan de
  costado dentro de su caja, con sombra que avisa que hay más, en vez de
  romper la página.
- **Tarjetas de empresas e inversiones** (`.eco-tarjeta`, dentro de
  `.eco-tarjetas` o `.eco-grid`): una por fila en el celular.
- **Barra superior plegada**: si los indicadores no entran enteros, se esconde el
  de menor prioridad en vez de cortarlos con "…".
- **Pestaña Economía en el celular**: arriba, un índice "Ir a:" salta a cada
  bloque (Hacienda, decisiones fiscales, empresas, inversiones, Banco Central).
  Cada empresa del Estado muestra sus datos y guarda los botones detrás de
  "Acciones (4)", así la lista se lee de un vistazo.
- **La prueba `npm run movil`** recorre todas las pestañas de los cuatro cargos
  (también las que se agreguen) y falla si alguna se sale del ancho del
  celular; además prueba que el botón + cambie la partida.

## Que se entienda (parte de Interfaz, junto con Innovación)

Innovación hizo el glosario, el tutorial de campaña, el tamaño de letra y el alto
contraste (`js/ui_entender.js`). Lo de Interfaz:

- **Contraste AA.** Auditoría de los colores base: el texto blanco sobre el botón
  azul daba 3,9:1 y ahora da 4,9:1 (`--accent` #2f6fd0); el rojo de alertas
  sobre los chips daba 4,2:1 y ahora 4,8:1 (`--bad` #f2766a); los botones
  rojos con texto blanco (Privatizar, "en vivo") usan un rojo más oscuro (5,4:1).
  Los colores de partido que casi no se veían sobre la pista oscura de las
  barras (Libertad Ya 2,1:1, Unión Republicana 2,9:1) se aclararon para pasar
  3:1, el mínimo para gráficos.
- **Colores para daltonismo** (Menú): los partidos pasan a la paleta Okabe-Ito,
  que se distingue con cualquier tipo de daltonismo, y el mapa marca los bordes
  en negro. Se guarda en las preferencias.
- **Tutorial al asumir.** La primera vez que llegás al gobierno (presidente,
  gobernador, intendente o legislador) un tutorial corto muestra el tablero, las
  secciones, el despacho, la economía o la caja y el fin de mes. Se puede volver
  a ver desde el Menú.
- **Glosario en el celular.** El globo ocupa el ancho de la pantalla, queda sobre
  la barra inferior y se desplaza si es largo.
- **Pantallas de caja e impuestos locales.** Las pestañas nuevas de municipio y
  provincia que tengan que ver con plata (caja, impuestos, tasas, hacienda,
  deuda, coparticipación) se agrupan solas en el grupo "Caja" del celular.
- **`npm run movil`** prueba el tutorial al asumir, la opción de daltonismo y el
  contraste del botón principal.

## Próximas propuestas

1. **Modo un pulgar** en el despacho: las opciones de cada expediente como
   tarjetas grandes que se eligen deslizando.
2. **Avisos del mes en el celular instalado**: una notificación opcional cuando
   hay expedientes urgentes sin resolver al volver al juego.
