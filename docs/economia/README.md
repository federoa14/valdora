# Departamento de Economía y Estado: informe 1

Objetivo: que la economía de Valdora se comporte como la argentina real (con nombres ficticios) sin dejar de ser jugable.
Diagnóstico hecho con `node tests/economia.js <era> 48`, que juega 4 años de gobierno con un jugador pasivo.

## Qué estaba mal

| Problema | Ejemplo en el juego | Qué pasa en la realidad |
|---|---|---|
| El dólar paralelo no miraba los precios | En 1989, con 30% de inflación mensual y el oficial quieto, la brecha no pasaba de 100% | Con atraso cambiario la brecha se dispara (2013, 2020, 2023) |
| Sin reservas no pasaba nada | En 2001, 1983 y 1989 las reservas quedaban en cero años enteros con el tipo de cambio intacto | El régimen se rompe: 1981, 1989, 2002, 2014, 2018 |
| Salario real siempre en 100 | En la hiperinflación de 1989 el salario real llegaba a 105 | En 1989-90 y 2002 el salario real cayó entre 25% y 40% |
| Reservas irreales | En "hoy", un jugador pasivo terminaba con US$ 170.000 M | El récord histórico fue cerca de US$ 77.000 M (2011) |
| Intereses fuera del déficit | Subía el riesgo país y el déficit no se enteraba | La deuda cara agranda el déficit financiero (bola de nieve) |
| Pobreza con techo en 70% | Se llegaba seguido | El pico histórico fue cerca de 57% (2002) |
| "Hoy" desactualizado | Dólar $1.450, riesgo 600 | 2 de diciembre de 2026: oficial récord de $1.645 y riesgo país cerca de 1.000 |

## Qué se cambió (ya aplicado)

- **Paralelo con fundamentos (1.9).** Nuevo cálculo de *atraso cambiario* (cuánto quedó el oficial detrás de los precios). La brecha lo sigue según el régimen (fuerte con cepo, nulo con flotación). Brecha por encima de 50% (o 15 puntos sobre la de arranque): los exportadores retienen la cosecha (menos reservas), sube la inflación y se enoja la clase media.
- **Devaluación administrada automática.** Con cepo o crawling, si el jugador no fija el ritmo, el Banco Central acompaña el 85% de la inflación (atraso lento, como 2011-2013). Si el jugador lo fija a mano, manda él.
- **Crisis cambiaria forzada (1.2).** Si un régimen que defiende el dólar (fijo, bandas, crawling, cepo) se queda sin reservas, el dólar salta entre 40% y 250% según el atraso y la brecha, se pasa a flotar (el cepo sigue con otro precio), y caen imagen y legitimidad. Con paridad fija hay **corralito**. Traslado a precios de 40%, o 25% con recesión profunda (2002: devaluación de 250%, inflación de 41%).
- **Salir de la paridad por ley (1.2).** Con convertibilidad vigente, abandonar el uno a uno pasa por Diputados; con pocas reservas la salida es una crisis bancaria.
- **Paritarias realistas.** Con inflación de hasta 3% mensual los salarios la acompañan; arriba de eso llegan tarde (hasta 30% de rezago), aunque se renegocia más seguido. El salario real ahora cae en las crisis y pesa más en la pobreza.
- **Atesoramiento.** Con reservas altas y dólar barato salen más dólares (importaciones, turismo, compra de dólares). Las reservas ya no crecen sin techo.
- **Bola de nieve de intereses.** Si suben la deuda o el riesgo país, sube el déficit financiero.
- **Techo social de la pobreza** cerca de 52-57%.
- **Datos de hoy** actualizados (oficial $1.645, riesgo 980) y riesgo de arranque para 2015 (480) y 2001 (1.800).
- **Planes de estabilización con luna de miel (1.1).** Plan con moneda nueva: la inflación baja fuerte durante un año. Si a los 18 meses el déficit está debajo de 2%, se consolida; si no, entre los 18 y 30 meses llega el rebote (inflación al doble de la previa, imagen −10). Si la inflación bajó, el oficialismo suma imagen en el medio término. La convertibilidad pasa a régimen fijo y no rebota: se rompe si se acaban las reservas.
- **Viento de cola y de frente (1.7).** La soja y el petróleo siguen superciclos de 6 a 10 años; Economía muestra un pronóstico que acierta 3 de cada 4 veces.
- **Estadísticas intervenidas (1.8).** Botón para intervenir o normalizar el instituto de estadística: la inflación oficial da menos de la mitad, al principio ayuda en las encuestas, pero sube el riesgo país, se enojan los mercados y el Fondo reprueba las revisiones. Normalizar revela la inflación de golpe y cuesta imagen según cuánto se escondió.

## Efecto medido (jugador pasivo, 20 mandatos por era)

| Era | Mandatos completos antes | Ahora | Reservas finales "hoy" |
|---|---|---|---|
| Hoy | 20/20 | 19-20/20 | antes ~145.000 M, ahora ~75.000 M |
| 2015 | 13/20 | ~9/20 (el cepo pasivo termina en devaluación, como en 2014) | |
| 2001, 1989, 1983 | 0/20 | 0/20 (eran y siguen siendo eras de crisis) | |

## Pruebas

`npm test` corre ahora también `tests/economia.js --test`: tablero de Hacienda, cadena salarial completa, reservas y pobreza razonables en "hoy", estallido de la paridad sin reservas, brecha que se escapa con atraso, salario real en la hiperinflación, instituto intervenido, luna de miel y rebote del plan, y superciclo.

## Etapa 2: Hacienda simple y consecuencias encadenadas (pedido de Federico)

**Tablero de Hacienda** (arriba de todo en Economía, `js/consecuencias.js`): tres controles con el efecto en el déficit al lado de cada botón y el déficit hacia el que tiende la economía si no se toca nada.
- Salarios públicos: congelar, acompañar la inflación o recomponer. Mueve juntos la paritaria docente, la pauta salarial y el costo de los estatales.
- Impuestos: subir o bajar 4 puntos de presión (≈ 0,9 puntos del PBI).
- Gasto: recorte o ampliación pareja del 5% en todas las áreas.

**Cadena salarial** (cada decisión deja memoria en los gremios, con su "palabra del gobierno" de 0 a 100):
1. Recomponer salarios calma a la mayoría: durante 4 meses el paro docente es mucho menos probable.
2. Si igual llega el paro, ahora es **"Paro docente pese al aumento"**: sostener lo dado, conceder el 40% (sienta precedente y otros gremios piden más) o **retirar la recomposición** ("con paro no hay aumento").
3. Retirar un aumento dado en los últimos 6 meses es un **retroceso**: la palabra cae 25 puntos, la CGT se enoja y al mes siguiente llega **"Los gremios responden al retroceso"**: cadena nacional para explicar que el paro anuló la recomposición (la prensa afín lo cuenta como "los gremios hicieron retroceder el aumento" y la opositora como "el gobierno culpa a los gremios"), mesa con aumento escalonado, o descontar los días de paro.
4. Con la palabra baja, los paros docentes son más probables durante el resto del mandato.

Cada paso publica titulares de medios distintos según su afinidad (Narrativa puede sumar más voces con los campos `tit`/`med` y `tit2`/`med2`).

## Etapa 3: más jugabilidad económica (pedido de Federico)

**Por qué el superávit era tan difícil.** El motor llevaba el déficit de todas las eras hacia 3% del PBI si no se hacía nada, aunque "hoy" arranca casi en equilibrio. Ahora cada era tiende a su propio déficit de arranque más 0,8 puntos (el gasto siempre empuja), y el tablero muestra el déficit de equilibrio real (antes mostraba un objetivo que el motor después multiplicaba por 2,5).

**Empresas del Estado** (`js/empresas.js`): Energía Valdora (la petrolera, 51% estatal), Aerolíneas, Trenes, Aguas, Banco de la Nación, Correo, Carbón y Medios públicos, cada una con su resultado (aporta o le cuesta al Tesoro) y empleados. Acciones: sanear (tarifas y personal, en 6 meses), capitalizar (cuesta un año de déficit; en la petrolera sube 25% la producción y trae un plan de inversión propio), sumar un socio privado (entran dólares por el 49%) o privatizar (ley de las dos cámaras). La petrolera gana más con más producción y con el barril caro.

**Inversiones:** llegan ofertas (cuenca no convencional, GNL, litio, cobre, eólicos, oleoducto, centro de datos, agroindustria, automotriz) según el clima de inversión (riesgo país, cepo, brecha, inflación, tensión, rumbo y régimen de incentivo). Aprobadas, desembolsan dólares, crecimiento y empleo mientras se construyen; terminadas, exportan y dejan impuestos y regalías (menos con el régimen de incentivo). Con mal clima se frenan. Régimen de incentivo a las grandes inversiones por ley: más y más grandes, pagan menos.

**Más Hacienda:** subsidios a la energía y el transporte (eliminar −0,8 pp con tarifazo que pasa a precios, reducir, mantener, ampliar), movilidad jubilatoria (debajo de la inflación −0,6 pp, por inflación, recuperar +0,5), moratoria y blanqueo (por seis meses; la segunda acostumbra a no pagar), plan antievasión (controles y multas, incluida la pesca ilegal: hasta −0,5 pp en un año) y eliminar exenciones (ley, −0,4 pp, gobernadores enojados).

**Rumbo y congruencia:** cada decisión económica (y los programas de los ministerios de Innovación) suma una señal pro mercado o estatista. Si van para el mismo lado varios meses, la congruencia sube: con rumbo de mercado baja el riesgo país, llegan inversiones y mejora la imagen; con rumbo estatista respaldan sindicatos y movimientos y baja la tensión. Los volantazos suben el riesgo país y restan imagen.

**Superávit medido** (`npm run superavit`, 15 mandatos, era hoy): pasivo termina con déficit de 1,2% y casi nunca está en superávit; ajuste moderado llega siempre; más gasto casi nunca. En 2001 y 1983 sólo la motosierra llega al superávit, y no alcanza para terminar el mandato.

## Próximas propuestas

1. Extender la cadena a la CGT (pauta general), jubilados y fuerzas de seguridad.
2. El jefe de Gabinete como ventanilla: darle una orden ("bajá el déficit un punto") y que vuelva con 2 o 3 propuestas armadas con los ministros.
3. Corrida post-PASO y dólar paralelo en las encuestas de la campaña.

Fuentes de calibración: cotizaciones y riesgo país del 2 de diciembre de 2026 (canal26.com, totalnewsagency.com); intervención del INDEC 2007-2015 (chequeado.com); estudios de traslado a precios y salario real en Argentina (repositorio UCA, UCEMA).

## Etapa 4: finanzas de municipio y gobernación (diciembre 2026)

Pedido de Federico: manejar más los impuestos municipales, la plata que hay, el superávit y el dinero que entra de la provincia.

Nueva pestaña **Finanzas** en el gobierno local (`js/finanzas_locales.js` + `js/ui_finanzas_locales.js`; en el celular cae en el grupo "Caja"):

- **La plata que entra y sale**: caja, fondo anticíclico, resultado del mes (superávit o déficit) y deuda; tabla con coparticipación (dependencia, licuación por inflación nacional, relación con el superior), recursos propios, tus cambios en tasas, gastos y fondos extraordinarios (ATN, adelantos, expedientes).
- **Tasas e impuestos propios con niveles** (rebajada, vigente, suba moderada, fuerte, muy alta). Intendente: ABL, seguridad e higiene, fiscalización. Gobernador: ingresos brutos, inmobiliario, sellos y automotor, Rentas. Subir o bajar ocupa un casillero y pasa por el Concejo o la Legislatura (subir cuesta votos; bajar se aprueba fácil). Cada nivel suma caja todos los meses y resta imagen; ingresos brutos y seguridad e higiene además frenan el empleo, y bajarlos lo empuja. Opción de atar las tasas a la inflación.
- **Qué hacer con lo que sobra**: todo lo que pasa el colchón de caja (40, 60 o 90) va, de a mitades por mes, al destino elegido: dejarlo en la caja (la inflación lo licúa), fondo anticíclico (conserva valor y paga los sueldos solo si la caja baja de 10), plan de obras (servicios, empleo, inauguraciones), cancelar deuda o devolverlo a los contribuyentes. Botones para guardar o sacar del fondo y cancelar deuda.
- **La plata de la provincia o la Nación**: acceso directo a las gestiones de fondos y una demanda judicial por la coparticipación (Corte Suprema o Suprema Corte provincial, como las provincias contra la Nación): baja 20 la relación, el fallo llega en 6 a 12 meses y, si se gana, devuelve lo retenido y sube la coparticipación para siempre.

Pruebas nuevas en `tests/economia.js` (bloque 14). El jugador pasivo no cambia: los niveles arrancan en "vigente" y el destino en "caja" (`npm run mandatos` con 40 partidas por estilo queda dentro del ruido).

## Etapa 5: impuestos uno por uno, industria y polos (diciembre 2026)

Pedido de Federico: poder crear impuestos nuevos, subir, bajar y revertir; aceptar inversiones en industrias, bajarle impuestos a ciertas industrias para crear empleo, y tener polos industriales, también a nivel regional. Motor en `js/industria.js`, pantallas en `js/ui_industria.js`.

**Nación** (pestaña Economía, bloque "Impuestos uno por uno"; pestaña Empresas, industria e inversiones):
- Impuestos existentes con niveles: IVA (17 a 23%), Ganancias de los asalariados, Ganancias de las empresas (sube o baja el clima de inversión), impuesto al cheque, bienes personales y contribuciones patronales (bajarlas crea empleo en blanco). Cada cambio es ley de las dos cámaras y un casillero. Revertir un cambio de menos de un año se marca como marcha atrás (titular y −1 de legitimidad).
- Impuestos que se crean y se derogan: impuesto al dólar (como el PAIS), servicios digitales, apuestas en línea, carbono. Aporte de las grandes fortunas por única vez (como en 2020).
- Promoción por industria (8 sectores: conocimiento, automotriz, textil, agroindustria, minería, energía, turismo, electrónica fueguina): cuesta recaudación desde el primer día, baja el desempleo durante dos años, suma crecimiento y trae ofertas de inversión del sector. **Nunca se paga sola**: la actividad recupera como mucho el 40% del costo (prueba: con tres sectores el desempleo baja ~0,3 puntos y el déficit sube). Derogarla devuelve la mitad del empleo creado en un año y enoja a las provincias del sector.
- Polos industriales (9, en provincias reales: Bahía Blanca, Córdoba, Gran Rosario, Puna, Vaca Muerta, Río de la Plata, noroeste, Tierra del Fuego): obra de 12 a 18 meses que cuesta, después empleo, crecimiento, algo de recaudación y ofertas del sector; el gobernador lo agradece. Máximo dos en obra.

**Provincia y municipio** (pestaña Finanzas, bloque Industria): parque industrial municipal o polo provincial (caja, votación, seis meses de obra), exención de seguridad e higiene o ingresos brutos para industrias nuevas, y empresas que piden radicarse (frigorífico, autopartista, software, bodega, planta automotriz…) con lo que piden a cambio (terreno, exención). Aceptarlas baja el desempleo en seis meses y después pagan tasas que se ven en la tabla de la plata.

Funciones para el bot de Balance: `cambiarImpuesto(id, ±1)`, `aporteFortunas()`, `promoverSector(id)`, `quitarPromo(id)`, `crearPolo(id)`; local: `crearParqueLocal()`, `toggleExencionLocal()`, `aceptarRadicacion(id)`, `rechazarRadicacion(id)`, y de la etapa 4 `cambiarTributo(id, ±1)`, `fijarDestino(d)`, `moverFondo(m)`.

## Etapa 6: que el presupuesto se sienta (dinero, deuda y corridas)

Pedido de Federico: investigar cómo se mueve de verdad la economía argentina (emisión, cepo, corridas, préstamos del Fondo) y que las decisiones de presupuesto se sientan. Motor en `js/monetario.js`.

**Qué se midió antes del cambio** (12 partidas por caso, jugador pasivo salvo el presupuesto): en la era actual subir todas las partidas 20% llevaba el déficit de 0,8 a 2,7% del PBI en dos años y la inflación apenas pasaba de 2,0 a 2,4% mensual. Financiarlo con emisión o con deuda casi no cambiaba nada (2,4 contra 2,0), y las reservas seguían subiendo igual. Gastar de más era casi gratis.

**Cómo funciona en la Argentina real** (resumen):
- La emisión para financiar al Tesoro se traslada a precios con unos 6 a 12 meses de rezago. Cuando la inflación es alta la gente se saca los pesos de encima, así que cada punto emitido pesa más (2020-2023: emisión récord e inflación de dos dígitos mensuales a fines de 2023).
- Con superávit el Tesoro deja de pedirle pesos al Banco Central y la inflación baja más rápido. En 2024 pasó de 25% mensual en diciembre de 2023 a menos de 3%, con recesión al principio (multiplicador fiscal).
- Financiar con deuda no da inflación, pero sube el riesgo país.
- En la corrida de 2018 el Banco Central perdió más de US$ 15.000 M en pocos meses y el peso se devaluó fuerte, aun con el préstamo del Fondo (Stand-By de US$ 50.000 M, ampliado a 57.000 M, con metas de déficit y revisiones trimestrales). El Fondo amortigua, pero no evita.

**Qué cambió en el juego:**
- *Emisión para el Tesoro*: la parte del déficit que financia el Banco Central (emisión 100%, mixto 50%, deuda 10%; con programa del Fondo vigente, 40% menos) se acumula con un rezago de unos seis meses. Lo que pasa de una emisión "normal" (la mitad del déficit, que el motor ya contaba) suma 0,4 puntos de inflación mensual por punto del PBI. Con inflación mayor a 5% mensual pesa hasta 60% más (huida del peso). Con superávit resta hasta 1 punto y el riesgo país baja 6 por mes.
- La emisión de más presiona el paralelo (sube la brecha si el dólar no flota) y las reservas (la gente compra dólares).
- *Deuda*: con déficit mayor a 1%, financiarlo con bonos sube el riesgo país 10 puntos por mes por cada punto de déficit.
- *Déficit persistente*: si el déficit pasa de 2% (o del déficit con que arranca la era más medio punto) durante más de seis meses, los mercados descuentan que se va a emitir: suma 0,08 puntos de inflación mensual por mes de más (hasta 2,5), y un déficit que crece sube el riesgo país. Medido a 48 meses en la era actual (16 partidas): gasto +15% sostenido termina con imagen 35 a 42 contra 46 a 48 del pasivo, inflación 3,4 a 4,5 contra 1,5 a 1,8 y riesgo país 870 a 970 contra 650 a 690.
- *Multiplicador fiscal*: subir o bajar el gasto mueve el crecimiento 0,6 puntos por punto del PBI de cambio, y el efecto se diluye en un año. Subir el gasto, además, presiona algo los precios.
- *Corrida cambiaria*: si el Banco Central defiende el dólar (bandas, crawling o paridad fija) y el riesgo país está alto o la emisión es fuerte, hay chance cada mes (hasta 20%) de una corrida. El Banco Central pierde 22% de las reservas (12% con el Fondo), el dólar salta entre 18 y 40%, sube la tasa, cae la imagen y sube la tensión. Puede haber una cada dos años como máximo. Con cepo la corrida no pasa por las reservas: se va al paralelo.
- En Hacienda (pestaña Economía) hay un renglón "Emisión y precios" que explica cuánto emite el Tesoro, cuánto suma a la inflación y, si corresponde, el riesgo de corrida del mes.

**Resultado** (12 partidas, gasto +20% en todas las áreas, inflación mensual a los 24 meses):
| Era | Pasivo | Gasto +20% mixto | +20% con emisión | +20% con deuda |
|---|---|---|---|---|
| Actual | 1,8 | 2,4 | 3,0 | 1,5 |
| 2015 | 4,8 (antes 4,6) | 7,9 | 13,1 (antes 10,8) | 5,5 |

El jugador pasivo queda igual que antes (las derrotas del pasivo en 2015 y 1983 no cambian). Lo que cambia es la diferencia entre financiar con emisión y con deuda, y cuánto se siente un presupuesto expansivo. Pruebas en `tests/economia.js` (bloque 17).
