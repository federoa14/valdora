# Valdora: orden de progreso

Archivo de seguimiento. Si la sesión se corta, retomar desde la primera casilla sin marcar.
Documento de diseño: https://claude.ai/artifact/2W7cuhDDo71UUFCJoaj9xx

## Etapa 1: Diseño
- [x] Documento de diseño (país, mecanismos, instituciones, votantes, gobierno, contexto internacional, alcance)

## Etapa 2: Prototipo jugable v0.1 (carpeta `valdora/`)
- [x] `js/data.js`: provincias, grupos, partidos, medios, aportantes, medidas, eventos
- [x] `js/engine.js`: campaña, internas (avales, dedo, cerrada, PASO), elección y balotaje, Congreso, DNU, veto, economía, tensión social
- [x] `index.html` + `css/style.css` + `js/ui.js`: pantallas de creación, campaña con mapa, gobierno, fin
- [x] Prueba automática en navegador (partida completa sin errores)
- [x] Ajuste de balance (que se pueda ganar y perder)
- [x] README con instrucciones para GitHub Pages / Vercel
- [x] Publicar versión jugable: https://claude.ai/artifact/VvoNCqmDG7dHqvfwraBnWp (v0.7 publicada)

## Etapa 3: v0.2 — Gobierno profundo (prioridad de Federico: decisiones realistas en el cargo)
- [x] Despacho presidencial: expedientes por trimestre con dilemas de 3 opciones (costos, beneficios, actores)
- [x] Consecuencias diferidas (efectos que llegan 1 a 4 trimestres después)
- [x] Factores de poder con relación propia que reaccionan: CGT, campo, industria, mercados, movimientos sociales, Iglesia, fuerzas de seguridad, prensa, Corte, FMI, Estados Unidos
- [x] Gabinete: elegir ministro de Economía (ortodoxo, heterodoxo, político), desgaste, renuncias, vicepresidente con agenda propia
- [x] Congreso: comisiones y dictamen (proyectos cajoneados), sesión especial con dos tercios, ley de Presupuesto anual y prórroga
- [x] Corte: vacantes y pliegos con acuerdo de dos tercios del Senado
- [x] Probar, balancear y republicar
- [x] Sumar al documento de diseño la sección de decisiones de gobierno

## Etapa 4: v0.3

- [x] Escalas intendente y gobernador con mapa de barrios / departamentos (v0.4)
- [x] Justicia completa: causas con etapas y jueces, Consejo de la Magistratura (vacantes de la Corte ya estaban en v0.2)
- [x] Prensa con periodistas individuales, tapas, pauta oficial, conferencias y cadena nacional
- [x] Redacción de proyectos de ley propios (impuestos y programas), derogaciones y adhesión de provincias
- [x] Eras históricas elegibles (1983, 1989, 2001, 2015, hoy) con planes de estabilización (Austral, Convertibilidad, Jefes de Hogar, pesificación)
- [x] Reemplazar nombres parecidos a personas o medios reales por nombres ficticios
- [x] Probar, balancear y republicar v0.3
- [x] Subido a GitHub: https://github.com/federoa14/valdora · juego online: https://federoa14.github.io/valdora/

## Etapa 5: v0.6
- [x] Avance mes a mes en todos los cargos (48 meses de mandato, campaña de 6 meses) con economía recalibrada y partidas guardadas viejas convertidas

## Etapa 6: v0.7 — Motor legislativo
- [x] Catálogo de más de 140 proyectos de todos los tipos (nacionales, provinciales y ordenanzas), ficticios e inspirados en la historia legislativa argentina
- [x] Motor de votación por bloque: ideología, grupos sociales que representa, relación, gobernadores, disciplina, costo fiscal y quién firma
- [x] Reglas constitucionales: cámara de origen (art. 52, coparticipación), mayorías absolutas y de dos tercios (arts. 30, 75, 77, 114), sobre tablas, caducidad a los dos años
- [x] Revisora que modifica, veto total y parcial, insistencia con dos tercios, control judicial diferido
- [x] Redactor de leyes propias con pronóstico de votación, en los cuatro cargos
- [x] Proyectos de la oposición: promulgar o vetar (Ejecutivo) y votarlos en el recinto (diputado)
- [x] Prueba automática `npm test` y flujo de GitHub Pages listos para el repositorio

## Etapa 7: v0.8 — Argentina real, agenda, guardado y portal
- [x] Mapa real: 24 provincias, 526 departamentos (INDEC), 8 secciones electorales bonaerenses y barrios de 8 municipios; bancas reales (257/72 y legislaturas provinciales)
- [x] Agenda mensual limitada: campaña 6 acciones, presidente 3 casilleros (4 con gestión alta), gobernador e intendente 2
- [x] Autoguardado mensual, 3 ranuras, exportar e importar archivo .json
- [x] Portal de gobierno en azul oscuro: emblema inventado, Boletín Oficial, cuadros estadísticos, ejecución presupuestaria, sala de prensa

## Etapa 8: v0.9 — Gestión del Estado, economía y mundo
- [x] Estadísticas con 15 gráficos mes a mes (4 en cargos locales)
- [x] Jefatura de Gabinete y cinco ministerios con programas, palancas y ministros reemplazables
- [x] Economía: Banco Central ficticio, regímenes cambiarios, letras, licitaciones y rollover, bonos, default y reestructuración, impuestos por decreto y por ley, salarios y canasta
- [x] Organismos internacionales de crédito con metas y revisiones
- [x] Cancillería: países, tratados, acuerdos reservados, ONU y Consejo de Seguridad
- [x] Geopolítica real: países, bloques y organismos con sus verdaderos nombres (Estados Unidos, China, Unión Europea, Brasil, Rusia, Reino Unido, Mercosur, ONU, FMI, Reserva Federal), miembros de cada bloque, nombres y relaciones por época, crisis y acuerdos que solo aparecen cuando corresponde
- [x] Petróleo, oro, soja y tasas que fluctúan; 14 crisis internacionales y nacionales
- [x] Incertidumbre (encuestas con error, datos preliminares, percepción de actores, rumores) y conflictos sociales que escalan
- Nota de balance: 1989 y 2001 quedaron más difíciles (el bot prudente termina el mandato en ~15-20% de las partidas)

## Etapa 9: v0.10 — Provincias, municipios y sus legislaturas
- [x] `js/territorios.js`: las 24 legislaturas (uni/bicameral, bancas, renovación, premio de mayoría, senados uninominales, composición heredada aproximada) y perfil fiscal y social de cada provincia
- [x] Los 8 municipios con Concejo, renovación, premio de mayoría (Córdoba) y perfil propio
- [x] Pantalla de selección con mapa de dificultad, filtros, orden y ficha (dificultad para tu partido: Legislatura, caja y calle)
- [x] Motor: Legislaturas bicamerales en leyes, tasas y juicio político; medio término solo donde hay renovación parcial; caja según dependencia de la Nación y holgura; tensión según conflictividad; expedientes típicos de cada territorio; disciplina según el peso de los intendentes; gobernadores del oficialismo histórico al ser presidente
- [x] Prueba automática recorre las 24 provincias y los 8 municipios
- Pendiente: sumar más municipios exige cartografía de barrios

## Etapa 10: v0.11 — Trayectoria política y precampaña
- [x] `js/trayectoria.js`: hitos de la carrera (internas, precampaña, debates, elecciones, cargos y su calificación, mandatos interrumpidos, leyes, obras, escándalos, causas, medio término, cambios de partido) guardados con la partida y en un legajo persistente (`valdora_carreras`)
- [x] Reconocimiento por territorio, prestigio y efecto por grupo social en la intención de voto; estructura (plata, militantes, fiscales) y puntos de atributo por experiencia
- [x] Seguir la carrera con el mismo personaje en otro cargo; currículum de los rivales de la IA; encuesta de conocimiento e imagen
- [x] `js/precampana.js`: precampaña de 3 o 6 meses antes de las PASO o la interna, con rendimiento decreciente, rivales que todavía no largaron, desgaste y fatiga
- [x] Pantalla de trayectoria, tarjeta de conocimiento en la campaña, carreras en la creación del personaje y en la pantalla final
- [x] Prueba automática: carrera de dos partidas, efecto de escándalos por grupo, cambio de partido, guardados viejos y precampaña

## Etapa 11: v0.12 — Foco en Entre Ríos
- [x] `js/geo_er.js`: constante `SOLO_ENTRE_RIOS` (en `false` se reabren las 24 provincias y los 8 municipios del resto del país)
- [x] Gobernador: Entre Ríos fija, con mapa de sus 17 departamentos en la pantalla de inicio
- [x] Intendente: 10 ciudades entrerrianas con Concejo (renovación total y mitad más uno para el ganador), perfil fiscal y social y zonas esquemáticas
- [x] Legislador: diputado nacional (5 de 9 bancas, D'Hondt) o senador nacional (2 + 1) por Entre Ríos; el bloque se conduce en Diputados o en el Senado
- [x] Prueba automática suma las 10 ciudades, el senador y el tamaño de cada cámara
- Pendiente: diputado o senador provincial (Legislatura de Paraná) como cargo jugable; cartografía real de los barrios entrerrianos

## Etapa 12: v0.13 — Gestionar ante el superior y peso legislativo
- [x] `js/relaciones.js`: el intendente gestiona ante la provincia (o salteando al gobernador, ante la Nación) y el gobernador ante la Nación: obras, fondos, convenios, programas, deuda y adelantos como expedientes que se aprueban, se condicionan, se cajonean o se niegan
- [x] La respuesta depende de la afinidad política, el peso propio (territorio, imagen, bancas, trayectoria), la relación, la caja del superior, la tensión social y el año electoral; el mismo signo facilita pero deja favores que después se cobran
- [x] Condiciones (alinearse, cofinanciar, adherir, cargos, ir pegado a la boleta, votos en el Congreso), facturas, represalias y arrastre de un jefe impopular en las encuestas; la coparticipación municipal depende del gobernador
- [x] Legislador: peso político con cinco rangos que definen rondas de negociación, acciones por mes, comisiones y presidencias; vicepresidencia de la Cámara con peso 80
- [x] Mesa de negociación por proyecto: cada tema tiene magnitud (de menor a de fondo) y el apoyo necesario se cubre con bancas, peso y comisión, o negociando con bloques, gobernadores, la comisión, la Casa Rosada y los sectores (favores, promesas de voto o concesiones)
- [x] Promesas que se cobran y palabra del legislador; lo que se saca del Ejecutivo depende del peso y del tema; la jefatura del bloque es más estable con más peso
- [x] Hitos en la trayectoria (obras inauguradas, presidencias de comisión, figura del Congreso) y pruebas automáticas nuevas

## Etapa 13: v0.14 — Noche electoral en vivo (Departamento de Innovación)
- [x] `js/noche.js`: escrutinio provisorio por etapas que termina exactamente en el resultado oficial; los distritos chicos cargan antes y las primeras actas tienen sesgo; boca de urna con error
- [x] `js/ui_noche.js`: pantalla en vivo con reloj de 21 a 1:30, barra de mesas escrutadas, mapa que se pinta zona por zona, resultados parciales y titulares (se da vuelta, tendencia, balotaje)
- [x] Discurso de la noche según el desenlace (ganar, ir al balotaje o perder) con efecto en imagen y legitimidad
- [x] Funciona en los cuatro cargos y en el balotaje; prueba automática del escrutinio

## Etapa 14: v0.15 — Que se sienta vivo (paquete A de Referentes y Diseño)
- [x] `js/ui_vivo.js`: resumen del mes al terminar cada turno (qué cambió y lo que pasó), deltas ▲▼ y destello en la barra superior, modales con tono (buenas y malas noticias, escándalo, crisis) e ícono, números flotantes sobre el mapa tras cada acción de campaña
- [x] Barras que crecen, modales con fundido, foco visible, barra superior en una sola fila en el celular; todo respeta "reducir movimiento"

## Etapa 15: v0.16 — Que se entienda (paquete B de Referentes y Diseño)
- [x] `js/ui_entender.js`: glosario contextual (29 términos: D'Hondt, PASO, dictamen, ATN, insistencia, DNU…) que se explica al pasar el mouse, tocar o llegar con el teclado, y glosario completo en el Menú
- [x] Tutorial de la primera campaña en 7 pasos, se puede saltar y reabrir desde el Menú
- [x] Menú con tamaño de letra (A−/A+), alto contraste y opción de apagar las explicaciones; se guardan en el navegador
- [x] Frente de Trabajadores pasa a naranja para no confundirse con la Unión Republicana

## Etapa 16: v0.17 — Que tenga alma (paquete C de Referentes y Diseño)
- [x] `js/ui_alma.js`: retratos generados por código (SVG, sin imágenes) para candidatos, funcionarios y el asesor
- [x] Expedientes en formato carta: quién te lo trae, la cita y, en cada opción, una pista sin números de qué se mueve (indicadores, grupos sociales, factores de poder, consecuencias diferidas)
- [x] Termómetro de tensión social en la barra (Calma, Malestar, Protestas, Crisis, Estallido) y borde rojizo cuando la calle se calienta
- [x] La voz del Operador: un comentario con ironía rioplatense en cada resumen del mes, según cómo vas

## Etapa 17: v0.18 — Mecánicas electorales del Departamento de Historia
- [x] `js/historia_elec.js` y `js/ui_historia.js`
- [x] Voto bronca (1.3): confianza en los partidos según la época (2001 arranca en 25); debajo de 45 los partidos tradicionales pierden y lo nuevo o antisistema gana, sobre todo entre los jóvenes; los escándalos la bajan
- [x] Pacto de balotaje (2.18): ofrecer ministerios, un programa común o nada al que salió tercero; el traspaso depende de la afinidad ideológica
- [x] Bajarse del balotaje (2.17): si saliste primero y las encuestas te dan 15 puntos abajo
- [x] Coalición con línea roja (1.4): el socio del pacto entra al gobierno con lealtad; cruzar su línea roja en un expediente la baja 25 y debajo de 20 rompe y se lleva su bloque
- [x] PASO de medio término (1.10): perder por más de 10 puntos dispara una corrida; ganar trae alivio en los mercados
- [x] Entrega anticipada (1.6): al borde del estallido y sin legitimidad, elegir entre resistir, adelantar las elecciones (salida ordenada) o renunciar
- [x] Pruebas automáticas de cada mecánica

## Etapa 18: v0.19 — Órdenes al Jefe de Gabinete y áreas de control (pedido de Federico)
- [x] `js/jefatura.js` y `js/ui_jefatura.js`: en la pestaña Jefatura de Gabinete el presidente escribe una orden con sus palabras; el Jefe de Gabinete la interpreta (13 objetivos: pesca ilegal y mar, multas y evasión, inseguridad, contrabando, inflación, empleo, pobreza, déficit, reservas, salud, educación, calle, imagen), consulta a los ministros del área por su nombre y vuelve con 2 o 3 propuestas (3 si es capaz) con la pista de impacto; ejecutar una ocupa 1 casillero y su capacidad escala los beneficios
- [x] Expedientes de control: pesca ilegal en la milla 201, multas a grandes evasores y contrabando (presidente); pesca ilegal en el río y multas en las rutas (gobernador); fotomultas y bromatología (intendente)

## Etapa 19: v0.20 — Políticos reales (pedido de Federico, fichas del Departamento de Historia)
- [x] `js/reales.js`: en las épocas 2015 y hoy, los rivales de campaña, el gabinete inicial, los perfiles del ministro de Economía y dos de cada tres candidatos a ministro son políticos reales de `js/personajes_reales.js`, con rasgo, capacidad, lealtad y riesgo de su ficha; en 1983, 1989 y 2001 siguen los ficticios
- [x] Lista de medio término: cinco meses antes de las legislativas elegís quién encabeza la lista entre tres figuras reales afines (o un dirigente propio); su capacidad y perfil suman o restan en la elección
- [x] `js/ui_reales.js`: cada real muestra su trayectoria (cargo, virtudes y contras documentadas, fuentes) en los candidatos a ministro, los ministros y la elección del ministro de Economía
- [x] Cuidado: ningún escándalo u operación al azar lleva el nombre de una persona real (se reemplaza por su cargo); prueba en `tests/reales.js`

## Etapa 20: v0.21 — Ministerios actuales (pedido de Federico, con Economía)
- [x] `js/ministerios_hoy.js`: nuevos Ministerio de Justicia (sistema acusatorio, cárceles, acceso a la justicia, antilavado; designación de jueces) y de Desregulación y Transformación del Estado (normas obsoletas, cierre de organismos, trámites digitales, compras abiertas; ritmo de la reforma), con nombres por época (Capital Humano y Seguridad Nacional en "hoy"; Modernización en 2015; Función Pública antes)
- [x] Las decisiones de los ministerios suman señales al rumbo del gobierno (`registrarRumbo` de Economía); las partidas guardadas suman los ministerios nuevos solas
- [x] `js/ui_empresas_tab.js`: pestaña propia "Empresas e inversiones" con el medidor del rumbo (dirección y congruencia) y vista previa del impacto (déficit, reservas, crecimiento, empleo) antes de confirmar cada acción sobre una empresa o cada inversión, sobre el motor de `js/empresas.js`

## Etapa 21: v0.22 — Vista previa del impacto (Que se entienda, segunda vuelta)
- [x] `js/ui_preview.js`: cada medida de gobierno muestra qué mueve (inmediato y por trimestre) y a qué grupos les gusta o no; cada acción de campaña muestra qué sube y si tiene riesgo, antes de elegirla

## Etapa 22: Reelección y campaña automática (pedido de Federico)
- [x] `js/reeleccion.js`: decidir en el último año (tarjeta desde el mes 37, pregunta en el mes 41, cierre de listas en el 45); reelección indefinida en todos los cargos (pedido de Federico, dic. 2026)
- [x] La campaña la hace la gestión: intención de voto según aprobación, economía o servicios, legitimidad, tensión, escándalos y trayectoria; del mes 42 al 47 el equipo hace campaña solo y sugiere visitas por zona que se aceptan (un casillero de agenda) o se dejan pasar
- [x] Elección a fin del mes 47 con noche electoral y balotaje a fin del 48 (presidente); si se gana, nuevo mandato con el mismo estado y el contador de meses corriendo (`S.inicioMandato`, `S.mandatoN`); renovación de la Legislatura o el Congreso con la boleta
- [x] Pantalla final: presentarse a la reelección si no se hizo durante el mandato; puntaje por mandato
- [x] Prueba `tests/reeleccion.js` (cuatro cargos, guardado, límite, elección desde la pantalla final) en `npm test`

## Etapa 25: v0.26 — Ciclo político y realismo argentino
- [x] Estudio del juego contra la política argentina 1983-hoy (informe aparte con brechas e ideas priorizadas)
- [x] `js/ciclo.js`: etapas del mandato (luna de miel, año electoral, pato rengo, que pesa menos si anunciaste la reelección en la tarjeta de reelección) que mueven el apoyo en el Congreso (modelo simple y motor legislativo) y la velocidad de las causas judiciales
- [x] Calendario social: diciembres calientes (aguinaldo, salario real, pobreza), verano tranquilo, marzo de paritarias y clases; acuartelamiento policial con saqueos en diciembre
- [x] Desempate del vicepresidente en el Senado (art. 57) en las dos máquinas de votación, con "voto no positivo" si está enfrentado
- [x] Borocotazos y rupturas del bloque oficialista en Diputados (las bancas siempre suman 257)
- [x] Cinco expedientes nuevos del presidente (los que ya trajeron Narrativa y Reelección no se repiten); candidaturas testimoniales que suman en el medio término
- [x] Pruebas automáticas: etapas, desempate, conservación de bancas, todas las opciones de los expedientes nuevos y partidas viejas sin el estado nuevo

## Próximas ideas
- [x] Escala legislador / jefe de bloque (v0.5)

## v0.14: Más fácil ganar las elecciones
- [x] Medición con `npm run balance` (jugador razonable, 10 escenarios): antes ganaba el 13% de las campañas, ahora el 63%
- [x] Perillas reunidas en `BAL` (js/engine.js): conocimiento inicial, acciones de los rivales, operaciones de prensa, partido nuevo, PASO, territorio local, escándalos

## Etapa 22: v0.23 — La caja del mes y obras públicas con licitación (pedido de Federico)
- [x] `js/caja.js` y `js/ui_caja.js`: panel "La caja del mes" con lo que entra, lo que sale y lo que queda (superávit o déficit bien visible), detalle por concepto, cómo se movió la caja, cuántos meses aguanta y los últimos 12 meses; en Finanzas (provincia y municipio) y arriba de Economía (Nación, en pesos y dólares por mes); la barra superior local muestra el resultado del mes
- [x] `js/obras.js` y `js/ui_obras.js`: pestaña Obras públicas en los tres cargos ejecutivos; licitación pública (ofertas el mes siguiente) o contratación directa; empresas con precio, plazo, calidad y riesgo, vinculadas a aportantes; pago con caja o con deuda (crédito con cuotas e intereses; el presidente con el Tesoro o con deuda); impugnaciones, atrasos, redeterminaciones, escándalos, inauguración, mantenimiento y roturas
- [x] Prueba `tests/obras.js` dentro de `npm test`

## Etapa 23: v0.24 — Trámite parlamentario realista (pedido de Federico)
- [x] `js/tramite.js`: cada ordenanza o ley propia es un expediente con número, giro a una, dos o tres comisiones (Hacienda si cuesta plata, Asuntos Constitucionales si toca instituciones), presidentes de comisión por bloque y vocales por D'Hondt
- [x] Dictamen de mayoría con firmas; la comisión puede cajonearlo, pedir cambios o dictaminar con modificaciones; orden del día y votación en la sesión siguiente, en general y en particular (los artículos polémicos se pueden caer)
- [x] Congreso: media sanción, comisiones de la revisora y vuelta a la cámara de origen por art. 81 (aceptar cambios o insistir con la misma mayoría)
- [x] Pedidos sobre el expediente: funcionario en la comisión (o exponer, como jefe de bloque), negociar con un bloque (obras, cargos o cambios al texto), moción de preferencia, emplazamiento a comisiones, sobre tablas y retirar
- [x] Pedidos de informes del Concejo, la Legislatura o Diputados al Ejecutivo cuando la oposición tiene mayoría (contestar, mandar al funcionario, evasivas; ignorarlos termina en llamado a sala o interpelación); el jefe de bloque presenta pedidos de informes y proyectos de declaración
- [x] `js/ui_tramite.js`: ficha del expediente con etapas, comisiones, firmas probables y decisiones pendientes; prueba en `tests/tramite.js`

## Etapa 24: v0.25 — Área personal "Mi espacio" (pedido de Federico)
- [x] `js/personal.js` y `js/ui_personal.js`: botón "Mi espacio" en la barra superior con tres pestañas
- [x] Mis datos: ficha, cargo, ideología, atributos, imagen, reconocimiento y prestigio, cargos del legajo, caja política, sueldos e ingresos, riesgo de escándalo, aportantes con su favor y pactos sectoriales
- [x] Mi gente: equipo propio (armador, vocero, tesorero, estratega digital, abogado, analista de datos) con capacidad, rasgo, lealtad y sueldo que mejora acciones de campaña, imagen, caja y riesgo; referentes y aliados (intendentes, gremios, movimientos, rurales, pastores, streamers...) que se suman, se atienden o se van; el equipo y los referentes siguen en la próxima partida de la carrera
- [x] Encuestadora: cuatro consultoras con costo, método, margen de error, sesgo hacia el cliente y riesgo de filtración; mide conocimiento, imagen, intención, techo y chance en concejal, intendente, diputado y senador provincial, gobernador, diputado y senador nacional y presidente; apertura por grupo social y grupos focales; filtrar el estudio a la prensa
- [x] Pruebas en `tests/personal.js` y en la prueba del celular

## Realismo y variedad (órdenes libres, leyes propias, expedientes que no se repiten)
- [x] `js/interprete.js`: el Jefe de Gabinete entiende órdenes en lenguaje libre (área, acción, magnitud, plazo, destinatarios y provincia) y arma propuestas con efectos calculados de esas partes; si no entiende, pregunta
- [x] `js/redactor.js` + `js/ui_redactor.js`: "Escribir desde cero" en Leyes: proyectos y decretos por componentes (qué hace, área, para quién, cuánto, sanción, financiamiento, alcance, vigencia), con articulado, reglas constitucionales del DNU y derogación de leyes vigentes
- [x] `js/eventos_gen.js`: expedientes generados por plantillas con personas, empresas, provincias y montos, y memoria para no repetir
- [x] `tests/realismo.js` en npm test

## Etapa 28: v0.28 — Motor de pensamiento
- [x] `js/pensamiento.js`: el Jefe de Gabinete lee entidades (países, FMI/ONU/OEA, Malvinas, Congreso, Corte, medios, montos), detecta palabras que no conoce y errores de tipeo; si no entiende dice "no entendí" y pregunta, sin sustituir el pedido ni gastar la orden
- [x] 13 casos límite con veredicto (inviable, fuera de competencia, necesita ley, riesgoso, viable), razones y alternativas con efectos (incluye relaciones con países); "Llevar al redactor" para lo que necesita una ley
- [x] Notas de realismo: metas absolutas, plazos imposibles, competencias provinciales, préstamos sin programa
- [x] Correcciones del intérprete: "aviones de combate" ya no es recortar, "combatir los femicidios" refuerza el área, nuevas áreas (protección civil, género, discapacidad, conectividad)
- [x] `js/ley_libre.js`: pedido de ley en texto libre → piezas del redactor, objeto con las palabras del jugador, avisos constitucionales y sugerencias probadas con chance, costo, riesgo judicial y opinión
- [x] `tests/realismo.js` amplía la prueba: no entender, casos límite, entidades y redactor libre en los cuatro cargos

## Etapa 29: v0.29 — La causa Malvinas
- [x] `js/malvinas.js`: avance del reclamo en 7 etapas con puertas, 5 indicadores con derivas y rendimientos decrecientes, 30+ acciones en 6 vías con costos y riesgos, canal reservado con filtraciones, Corte de La Haya, tratado con consulta y Congreso, vía militar solo en escenario extremo
- [x] Eventos mensuales y expedientes de la causa (mesa de diálogo, arriendo, ultimátum, petroleras, evacuación, ejercicios, veteranos, pesquero)
- [x] La Jefatura de Gabinete explica la etapa y lo que frena el reclamo, y propone acciones ejecutables
- [x] `js/ui_malvinas.js`: panel «Causa Malvinas» en Cancillería, apto celular
- [x] `tests/malvinas.js` en npm test: sin hacer nada no avanza, una campaña constante tarda varios mandatos, la vía militar casi nunca sale


## Etapa 30: v0.30 — Inversiones y llegada de capitales
- [x] `js/inversiones.js`: clima de inversión con 9 factores (riesgo país, seguridad jurídica, cambio y cepo, impuestos, inflación, estabilidad política, conflictividad, infraestructura, incentivos) y clima por sector
- [x] Inversores por origen y sector con afinidad según alineamiento y tratados; anuncio → carta de intención → decisión final → obra por tramos → operación, con demoras y caídas
- [x] Condiciones de los inversores (estabilidad fiscal, libre giro, obra del Estado, importar sin aranceles, licencia social), contrapropuesta y compre local
- [x] Efectos reales: empleo de obra y permanente, PBI, reservas netas, giro y utilidades atrapadas, impuestos, regalías, conflictos ambientales con diálogo, desalojo o suspensión
- [x] Capitales de corto plazo, fuga, retiro de multinacionales y ampliaciones; gira, agencia con ventanilla única y tratados bilaterales aprobados por el Congreso
- [x] Provincia y municipio: clima local, radicaciones con habilitación y obra, grandes proyectos provinciales con regalías, gestiones ante la Nación o la provincia y ventanilla única
- [x] Pruebas en `tests/economia.js` y verificación en celular

## Etapa 31: v0.31 — Cerebro de comprensión
- [x] `js/cerebro.js`: normalización con jerga argentina, números en letras, corrección prudente de errores (s/c/z, b/v) y lectura de condiciones, acreedores, impuestos e instrumento (ley, decreto, DNU)
- [x] `js/cerebro_intenciones.js`: ~30 temas y ~60 intenciones (deuda, FMI, dólar, cepo, reservas, riesgo país, tasa, emisión, inflación, déficit, impuestos, jubilaciones, salarios, empleo, tarifas, seguridad, comercio, empresas públicas, Congreso, gobernadores), cada una con explicación del estado actual y opciones conectadas a palancas reales
- [x] `js/cerebro_motor.js`: elige la intención por objeto × verbo, mide la confianza, pregunta si es ambiguo, respeta condiciones («sin devaluar») y negaciones («que no suban»); deja pasar los casos límite y las áreas del intérprete general
- [x] Redactor: patrones de pedidos frecuentes con nota constitucional y sugerencia del catálogo; si no entiende el tema, el cerebro del Jefe de Gabinete lo ayuda
- [x] Pantalla: «Cómo estamos hoy» en la respuesta del Jefe de Gabinete, preguntas con opciones, notas del redactor; verificado en celular
- [x] `tests/cerebro.js` en npm test: 248 frases con tasa de comprensión (mínimo 95%) y ejecución de opciones
- [x] Enchufe opcional de IA apagado (`js/ui_ia.js`, `ia/proxy-worker.js`, `ia/LEEME.md`): sin claves en el juego, la IA solo elige intenciones del catálogo


## Etapa 32: v0.32 — La ciudad por dentro (intendencia)
- [x] Mapa 3D con calles y construcciones reales de Gualeguaychú, Concepción del Uruguay y Concordia (`tools/ciudades/`, `js/ciudad_*.js`, `js/geo_reales.js`, `js/ui_mapa3d.js`), con noche, capas y respaldo plano si no hay WebGL2
- [x] `js/barrios.js`: seis servicios por barrio, recorridas con vecinos, reclamos, urgencias basadas en noticias de 2026, innovación, equipo, concejales, promesas y entrevista
- [x] `js/comercio.js`: impuestos, programas, controles, aperturas y cierres de comercios; turismo con temporadas y fiestas
- [x] `js/ui_barrios.js`: pantalla «Ciudad», primera pestaña de la intendencia, en computadora y celular
- [x] Partidas viejas: suman barrios y comercios al cargarse
- [x] `tests/barrios.js` en npm test
- [x] Llevar la misma mirada a la provincia y a la Nación (etapa 33)

## Etapa 33: v0.33 — La provincia, el país y asumir directamente
- [x] Al elegir una zona el mapa muestra solo ese distrito, con botón para volver a ver todo
- [x] Límites reales de los 17 departamentos y las 24 jurisdicciones (`tools/territorios/`, `js/geo_limites.js`), también en los mapas de campaña
- [x] Mapa 3D con relieve, ríos, rutas y ciudades (`js/territorio_*.js`, `js/ui_mapa_territorio.js`), con respaldo plano si no hay WebGL2
- [x] `js/zonas.js`: seis temas y humor por zona, visitas, equipos, programas, situaciones, urgencias, acuerdos, obra pública ubicada y voto por zona
- [x] `js/ui_zonas.js`: pantallas «Provincia» y «País», en computadora y celular
- [x] `js/asumir.js`: al crear la partida se elige asumir directamente o ir a elecciones
- [x] `tests/zonas.js` en npm test
