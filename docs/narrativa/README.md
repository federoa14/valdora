# Departamento de Narrativa y eventos

Escribimos lo que le pasa al jugador: expedientes, titulares, personajes y la
tapa del diario. Tono argentino, con humor, y nombres ficticios.

## Qué entregamos (etapa 1)

**26 expedientes nuevos** en `js/narrativa.js`, tomados de las secciones 2 y 3
de `docs/historia/mecanicas.md`:

| Cargo | Expedientes |
|---|---|
| Presidente (12) | Ajuste de shock, Bancos sin dólares (el "cerquito"), Recorte a universidades, Foto del cumpleaños en la residencia, Plan platita, Salvavidas de la Federación del Norte, Choque de tren, Moneda digital que se derrumba, Audios del 3%, Quiebra del Banco Rioplatense, Privatizar la telefónica, Atentado contra una dirigente opositora |
| Gobernador (5) | Bonos que nadie acepta, Pueblada petrolera en Cerro Bayo, "Tu" senador votó en contra, Gabinete familiar, Pacto fiscal con la Nación |
| Intendente (5) | Incendio en un boliche, El bache con cuenta en redes, El concejal Pacheco se pasa, El cantante caro para la fiesta, Pelea por el nombre de una avenida |
| Jefe de bloque (4) | Rumores de sobornos, El diputado dormido, La candidata testimonial, El lobbista del pasillo |

Cada opción tiene su **titular**: al decidir, un medio lo publica y aparece en
el cartel de resultado y en la sección de prensa (campos `tit` y `med`).

**El diario del mes** (`js/diario.js`): al cerrar cada mes de gestión, en los
cuatro cargos, sale una tapa con el título del indicador que más se movió,
los titulares del mes y una columna de color (horóscopo político, deportes,
cartas de lectores). Es decorativa: no cambia números.

**Tests**: `tests/narrativa.js` (corre con `npm test`) revisa que cada
expediente tenga tres opciones, claves, actores, grupos y efectos que existan,
que no haya ids repetidos, que cada decisión publique su titular y que el
diario salga una vez por mes sin `undefined` ni `NaN`.

## La prensa tiene memoria (etapa 2)

Pedido de Federico: que cada decisión tenga consecuencias y que los medios las
cuenten. `js/prensa.js` registra lo que hace el gobierno y reacciona:

- **El caso docente.** Si diste la recomposición salarial y al mes llega el
  paro, la prensa lo cuenta ("los gremios redoblan la apuesta"). Si después
  retirás el aumento (bajando la paritaria o con "ofrecer 20% y descontar los
  días"), sale con dos miradas: el medio afín dice que los gremios tiraron la
  cuerda y se quedaron sin nada; el crítico habla de marcha atrás. Los gremios
  se enojan y quedan encadenados un paro por tiempo indeterminado y, un
  trimestre después, o se desgasta (los padres culpan a los gremios) o se
  endurece (marcha federal educativa).
- **Volantazos**: volver a la opción anterior de una política en pocos meses.
- **Programas** que se lanzan y se dan de baja enseguida, o recortes de
  programas históricos.
- **Medidas** que se derogan a los pocos meses.
- **Presupuesto**: partidas que suben y después bajan, o recortes fuertes.
- **Factores de poder**: cuando la CGT para, el campo hace lockout o los
  mercados corren, un medio culpa al actor y el otro al gobierno.
- **Gobernador**: dar el aumento a los estatales y después ofrecer la mitad.

Cómo se elige quién cuenta qué: el medio de línea editorial más cercana a tu
ideología es el afín y el más lejano es el crítico. Cada uno mueve un poco a
los grupos que lo leen (su alcance), y una buena relación con la prensa
inclina la balanza. Nadie tiene la verdad: la sociedad escucha a los dos.

Test: `tests/prensa.js`.

## Personajes que vuelven y segundas partes (etapa 3)

`js/personajes.js`. **Personajes con memoria** (ficticios): Horacio Vidaurre
(periodista de Página Sur), Chiche Balbuena (gremio docente), el Turco Sallago
(gobernador de Sierras Centrales) y Walter Pacheco (concejal que cambia de
bloque). Cada uno guarda cómo lo trataste y su expediente cambia de texto:
Vidaurre vuelve con fotos si lo acusaste de operar; Balbuena dice "nos dieron
un aumento y nos lo sacaron" si retiraste la recomposición; Sallago pide un
aeropuerto si ya le diste la autopista.

**Segundas partes**: algunas decisiones dejan programado otro expediente que
llega meses después sí o sí: juicio por el tren, pedido de juicio político por
la moneda digital, la factura del Norte por el swap, la telefónica privatizada
que se cae, el fin del "cerquito", la CGT contra el ministro del shock, la
resaca del plan platita, el juicio político por el boliche y la licitación del
cuñado. Se configuran en `SIGUE`.

Test: `tests/personajes.js`.

## Políticos reales (etapa 4)

Con las fichas de Historia (`js/personajes_reales.js`): cuando designás a un
político real (ministro o el de Economía), la prensa lo cuenta con dos
miradas. El medio afín cita una virtud documentada o su frase pública
conocida, y el crítico cita una contra documentada de la ficha. Criterio:
los nombres reales solo aparecen en designaciones y titulares sobre tus
decisiones, con hechos de la ficha; los escándalos inventados del juego
siempre usan personajes ficticios (lo verifica `tests/personajes.js`).

## Cómo sumar un expediente

Agregalo a la lista del cargo en `NARRATIVA` (`js/narrativa.js`) con el mismo
formato que `DILEMAS`, y poné un `tit` en cada opción. El test avisa si algo
está mal armado.

## Qué podemos sumar después

1. **Personajes recurrentes**: el periodista que te persigue, el gobernador
   que siempre pide, el vice que habla de más. Que vuelvan con memoria de lo
   que elegiste antes.
2. **Expedientes encadenados**: la segunda parte de una decisión (la auditoría
   del tren llega a juicio, la moneda digital termina en juicio político).
3. **Eventos de campaña** de la tabla 3 de Historia, como el dirigente que
   quema un cajón en el cierre (necesita un gancho en el motor de campaña).
4. **Tapas por era**: titulares y columnas de color distintos para 1983,
   1989, 2001 y hoy.
5. **Afinidad de cada medio**: que el diario cuente la misma noticia con el
   sesgo de quien lo publica.
