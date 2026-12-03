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
