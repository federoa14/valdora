# Valdora — simulador político

Juego web por turnos, en español, sobre el mapa real de la República Argentina (24 jurisdicciones, 526 departamentos y municipios reales) con países extranjeros y organismos internacionales reales (ONU, FMI, Mercosur) y partidos, personajes, medios y organismos nacionales ficticios. Las reglas se inspiran en la política argentina desde 1983 (internas, PASO, el "dedo", coaliciones, financiamiento, gobernadores, DNU, veto, juicio político, crisis y estallidos) y en la política internacional desde 1945.

## Cómo jugar

1. **Elegí la época**: 1983, 1989, 2001, 2015 u hoy. Cada una arranca con su economía, sus partidos y sus problemas.
2. **Creá tu personaje**: nombre, ideología y 24 puntos para carisma, oratoria, gestión y negociación.
3. **Elegí tu cargo**: presidente (mapa de provincias), gobernador de cualquiera de las 24 jurisdicciones (mapa por departamentos; Buenos Aires por sus 8 secciones electorales; Legislatura con sus bancas reales), intendente de uno de 8 municipios grandes (La Matanza, La Plata, General Pueyrredón, Bahía Blanca, Quilmes, Córdoba, Ciudad de Mendoza o San Miguel de Tucumán, mapa por barrios y Concejo Deliberante) o diputado nacional por Buenos Aires y jefe de bloque.
4. **Elegí tu camino**: fundar un partido (juntar avales, sin plata ni fiscales) o sumarte a uno existente y ganar la interna (PASO, interna cerrada o el dedo del líder).
5. **Largá la precampaña** (opcional, v0.11): hasta 6 meses antes de las PASO o de la interna, para instalarte y traccionar votos. Rinde el 75% de la campaña, repetir el mismo distrito, grupo o medio rinde cada vez menos, los rivales todavía no largaron (hacen la mitad de campaña) y arrancar tan temprano desgasta la imagen y deja fatiga para la campaña general.
6. **Hacé campaña** durante 6 meses, distrito por distrito, con 6 acciones por mes: recorridas, actos, spots, redes, entrevistas, pactos sectoriales, recaudación, militancia y operaciones de prensa. Cuidado con los aportantes: dan plata pero suman riesgo de escándalo.
7. **Ganá la elección**: para presidente, 45% o 40% con 10 puntos de ventaja (si no, balotaje); para gobernador e intendente, el más votado; para diputado, bancas por D'Hondt.
8. **Gobernás 48 meses**, un turno por mes (como presidente): cada mes llega un expediente al despacho y podés tomar una medida grande; presupuesto, impuestos, medidas por resolución, decreto, DNU o ley, un Congreso de 257 diputados y 72 senadores con bloques y gobernadores, la Corte, el Fondo, la política exterior y el medidor de tensión social.

8. **Hacé tus propias leyes** en la pestaña *Leyes* (en los cuatro cargos). Elegís una base entre más de 140 proyectos inspirados en la historia legislativa argentina (impuestos, trabajo, previsión, seguridad, Código Penal, educación, salud, derechos civiles, sistema electoral, instituciones, reforma constitucional, ambiente, tratados y federalismo; leyes provinciales y ordenanzas en los cargos locales) y la ajustás: intensidad, financiamiento, alcance, vigencia, cláusulas y negociación. El motor legislativo te muestra antes de presentarla qué cámara la trata, qué mayoría exige la Constitución, quién gana y quién pierde, el riesgo judicial y cómo votaría cada bloque. Después hace el trámite real: dictamen de comisión, media sanción, cámara revisora (que puede modificarla), veto total o parcial, insistencia con dos tercios y fallos de inconstitucionalidad meses después. La oposición también presenta sus proyectos: si sos Ejecutivo podés promulgarlos o vetarlos; si sos diputado, los votás en el recinto.

9. **La agenda es limitada.** Cada mes tenés pocos casilleros de agenda: 3 como presidente (4 con gestión alta) y 2 como gobernador o intendente. Mandar una ley, tratarla sobre tablas, enviar ATN, negociar con un bloque, una gira o cumbre, una conferencia, una cadena nacional, operar sobre una causa, derogar o gestionar ante la Nación ocupa un casillero; una medida grande ocupa dos. Hay que elegir prioridades.
10. **El portal de gobierno**: la gestión se ve como un portal oficial (ficticio) en azul oscuro, con Boletín Oficial (decretos, DNU, resoluciones, leyes, vetos, leyes provinciales y ordenanzas numeradas), cuadros estadísticos con su fuente, ejecución presupuestaria y sala de prensa.
11. **Jefatura de Gabinete y ministerios** (presidente): Seguridad, Defensa, Salud, Educación y Desarrollo Social, cada uno con su ministro (con rasgos, lealtad y riesgo de escándalo), sus indicadores, su presupuesto, programas que se lanzan o se dan de baja por resolución y decisiones de política (protocolo ante cortes, paritaria docente, precios de medicamentos, gestión de los planes).
12. **Ministerio de Economía y Banco Central** (ficticio): tasa de interés, régimen cambiario (flotación, bandas, crawling peg, cepo o tipo fijo), devaluaciones, venta de reservas, letras de liquidez, licitaciones de deuda con rollover, bonos en pesos y dólares, default y reestructuración, impuestos por decreto (retenciones, percepción al dólar) o por ley, pauta salarial, canasta básica, PBI y resultado fiscal. Créditos de organismos internacionales ficticios (Fondo Monetario Mundial, bancos de desarrollo, swap) con metas, revisiones trimestrales y suspensiones si no cumplís. No busca ser exacto: busca que las decisiones tengan consecuencias creíbles.
13. **Cancillería**: dieciséis países, bloques y regiones reales (Estados Unidos, China, Unión Europea con sus miembros, Brasil, Rusia, Países del Golfo, Chile, Reino Unido, Uruguay, Paraguay, Bolivia, Venezuela, Europa del Este con sus países, India, Japón e Israel) con nombres, miembros y relación de arranque según la época (en 1983 la Unión Soviética, la Comunidad Económica Europea y el Reino Unido sin relaciones tras Malvinas), visitas oficiales, visitas oficiales, tratados (algunos los ratifica el Congreso) y acuerdos reservados con uno o más países que no pasan por el Congreso pero pueden filtrarse. La Organización de las Naciones Unidas (ONU) vota resoluciones y podés buscar un asiento en su Consejo de Seguridad o mandar cascos azules.
14. **Crisis y mercados**: el precio del petróleo, el oro, la soja y la tasa internacional fluctúan mes a mes; aparecen crisis internacionales y nacionales (guerras, tasas del Norte, devaluación del vecino, pandemia, sequía, ciberataques, refugiados) con opciones para manejarlas.
15. **Incertidumbre y presión social**: la imagen se conoce por encuestas con margen de error y sesgo, el dato de inflación es preliminar, los factores de poder se ven como estimaciones y circulan rumores (algunos falsos). Paros, cortes, lockouts, corridas y reclamos escalan si no los atendés; responder ocupa agenda. Las estadísticas muestran gráficos mes a mes de inflación, pobreza e indigencia, empleo por sector, dólar, reservas, riesgo país, salario real, petróleo y oro.
16. **Elegir territorio (v0.10)**: como gobernador o intendente, una pantalla de selección con mapa y ficha muestra la dificultad de cada provincia y municipio *para tu partido*. Cada una de las 24 provincias tiene su Legislatura aproximada a la real: unicameral o bicameral (Buenos Aires, Catamarca, Corrientes, Entre Ríos, Mendoza, Salta, San Luis y Santa Fe), bancas, renovación total o por mitades, premio de mayoría (Chubut, Entre Ríos y Santa Fe antes de su reforma), senados uninominales por departamento, composición heredada y mayorías para leyes, vetos y juicio político. También su coparticipación, la dependencia de fondos nacionales, regalías, deuda, pobreza, conflictividad, gremios, empleo público y el peso de los intendentes, que cambian la caja, la tensión social, los expedientes que llegan y la disciplina de tus legisladores. Los 8 municipios tienen lo mismo a su escala (Concejo, premio de mayoría en Córdoba, dependencia de la provincia). Como presidente, los gobernadores tienden a ser del oficialismo histórico de cada provincia. Los datos son aproximaciones y las fuerzas reales se traducen a los partidos ficticios del juego.
17. **Foco en Entre Ríos (v0.11)**: gobernador, intendente y legislador se juegan en Entre Ríos. Como gobernador, la provincia queda fija (17 departamentos, Legislatura de 34 diputados con premio de mayoría y 17 senadores, uno por departamento). Como intendente, elegís entre 10 ciudades entrerrianas (Paraná, Concordia, Gualeguaychú, Concepción del Uruguay, Gualeguay, Victoria, Chajarí, Villaguay, La Paz y Colón), cada una con su Concejo renovado entero cada 4 años y la mitad más uno de las bancas para la lista ganadora, como manda la ley orgánica de municipios entrerriana. Como legislador, elegís ser diputado nacional (Entre Ríos elige 5 de sus 9 diputados por D'Hondt) o senador nacional (3 bancas: 2 para la lista más votada y 1 para la segunda), y conducís tu bloque en Diputados (257) o en el Senado (72). Presidente sigue siendo nacional. Para volver a abrir las 24 provincias y los municipios del resto del país, cambiá `SOLO_ENTRE_RIOS` a `false` en `js/geo_er.js`.

17. **Trayectoria y carrera (v0.11)**: todo queda en el legajo de tu personaje: internas ganadas y perdidas, la precampaña, debates, elecciones ganadas y perdidas (con el porcentaje), cargos con mandato completo y su calificación, mandatos interrumpidos, leyes y ordenanzas propias, planes de obras, escándalos, causas y condenas, legislativas de medio término y cambios de partido. Al terminar una partida, **Seguir la carrera** te deja presentarte a otro cargo con el mismo personaje. La trayectoria da *reconocimiento* (te conocen más donde gobernaste o hiciste campaña: lo bueno y lo malo te hacen conocido), *prestigio* (logros menos escándalos y fracasos) y un efecto distinto en cada grupo social: los jubilados y los empresarios premian la experiencia de gestión, los informales y los trabajadores las obras, la clase media castiga fuerte los escándalos y los cambios de partido, y los jóvenes prefieren caras nuevas. Cada mandato completo da un punto de atributo extra. Los rivales de la IA también tienen currículum (cargos, derrotas, causas) que pesa en los votos, y en la campaña hay una encuesta de conocimiento e imagen (positiva, regular y negativa) de cada candidato. Las carreras quedan en el navegador; las partidas guardadas viejas se cargan sin trayectoria y empiezan una.
18. **Mi espacio (v0.23)**: el botón de la barra superior abre tu área personal. *Mis datos*: ficha, atributos, imagen, trayectoria, caja política, aportantes y compromisos. *Mi gente*: contratás un equipo propio (armador, vocero, tesorero, estratega digital, abogado y analista de datos) que cobra sueldo de la caja, tiene lealtad y mejora tus acciones; sumás referentes y aliados que te presentan en su territorio y mueven a su grupo social, pero se enfrían si no los atendés. Tu gente te acompaña si seguís la carrera. *Encuestadora*: contratás un estudio (cuatro consultoras con distinto costo, margen de error y sesgo hacia el que paga) que mide tu proyección en cada puesto, de concejal a presidente: conocimiento, imagen, intención de voto, techo y chance de ganar o de entrar por la lista; las mejores abren por grupo social y hacen grupos focales. Podés filtrar el estudio a la prensa, y las baratas a veces se filtran solas.

18. **Noche electoral en vivo (v0.14)**: al votar, el escrutinio provisorio avanza mesa por mesa desde las 21. El mapa se pinta zona por zona con el color de quien gana, los resultados parciales cambian (las primeras actas llegan de los distritos chicos y no son representativas), y van saliendo titulares: boca de urna, "se da vuelta", tendencia y balotaje. Al final elegís el tono del discurso en el búnker, que tiene efecto en tu imagen. Se puede pausar, acelerar o saltar al resultado.

19. **Reelección sin volver a la campaña**: en el último año del mandato decidís si vas por otro (desde el mes 37 en la tarjeta de *Reelección* del gobierno; en el mes 41 te lo preguntan, y podés postergarlo hasta el cierre de listas en el mes 45). No hay que hacer otra campaña como la primera: la hace tu gestión. La intención de voto sale de tu aprobación, la economía (o los servicios, la inseguridad y los sueldos al día en lo local), la legitimidad, la tensión social, los escándalos y tu trayectoria, y la tarjeta te muestra qué suma y qué resta. Del mes 42 al 47 tu equipo hace campaña solo y cada mes te sugiere un par de visitas en las zonas donde se define la elección (recorridas, actos, inauguraciones), que podés aceptar (usan un casillero de agenda) o dejar pasar. La elección es a fin del mes 47, con noche electoral, y el balotaje a fin del 48 si sos presidente y hace falta. Si ganás, asumís otro mandato con el mismo país, gabinete, caja y leyes; la Legislatura o el Congreso se renuevan con la misma boleta. No hay límite de mandatos: intendentes, gobernadores, presidentes, legisladores y concejales pueden ser reelectos de forma indefinida. Si no te presentaste durante el mandato, la pantalla final igual te ofrece ir por la reelección.

20. **Ciclo político y realismo argentino (v0.26)**: el mandato tiene etapas que se ven arriba de la pantalla. En la *luna de miel* (primeros 6 meses) el Congreso acompaña más y los jueces federales esperan; en el *año electoral* de las legislativas el Congreso entra en modo campaña; en el *último año* llega el "pato rengo": gobernadores, legisladores y jueces negocian con quien viene, salvo que hayas anunciado la reelección y midas bien . Las etapas se cuentan dentro de cada mandato. El calendario pesa: diciembre (fin de año y aguinaldo) calienta la calle y puede traer un acuartelamiento policial con saqueos, el verano la enfría y marzo trae paritarias y comienzo de clases. En el Senado, un empate lo desempata el vicepresidente (art. 57): si está enfrentado con vos, puede votar contra su propio gobierno. Con un gobierno fuerte aparecen los *borocotazos* (diputados electos por otros que se pasan a tu bloque) y con uno débil, las *rupturas* del bloque oficialista. Cinco expedientes nuevos: candidaturas testimoniales, retenciones móviles y conflicto con el campo (por resolución o por ley, con desempate en el Senado), acuartelamiento policial, los servicios de inteligencia y, en la época de 1983, el juicio a los ex comandantes.

21. **Motor de pensamiento (v0.28)**: el Jefe de Gabinete piensa la orden antes de actuar. Lee temas, verbos, países, organismos, territorios, instituciones, montos y provincias. Si no entiende, lo dice ("no entendí"), cuenta qué sí entendió, sugiere correcciones de tipeo y pide que se lo expliquen: nunca cambia el pedido por otro ni gasta la orden. Si lo pedido es imposible, inviable o no le toca al presidente (recuperar Malvinas por la fuerza, declarar una guerra, cerrar el Congreso, echar jueces, suspender elecciones, censurar medios, meter presos a opositores, la pena de muerte, el clima, un mundial, mudar la capital, arreglar baches), explica por qué con razones constitucionales, militares y económicas y ofrece las vías posibles con su costo (reclamo en la ONU y la OEA, diplomacia, cooperación, juicio político, consulta popular, mandar un proyecto de ley...). También avisa los plazos irreales y las competencias provinciales. En la pestaña Leyes, "Escribir desde cero" acepta el pedido en texto libre ("quiero una ley que obligue a los supermercados a donar la comida, con multas"): arma las piezas, conserva el objeto con tus palabras en el artículo 1°, avisa lo inconstitucional y propone cambios concretos (bajar el alcance, financiarla, focalizarla, prueba piloto, adhesión provincial, cláusulas, cambiar el instrumento) mostrando cómo mueve cada uno la chance, el costo, el riesgo judicial y la opinión pública.
22. **La causa Malvinas (v0.29)**: en Cancillería hay una línea de juego de varios años y mandatos para recuperar las islas por la vía pacífica. Un indicador de avance (0 a 100) recorre siete etapas, de «Reclamo congelado» a «Soberanía recuperada», y cada etapa tiene una puerta: no hay diálogo si Londres no acepta sentarse, ni negociación de soberanía sin la confianza de los isleños y el consenso interno. Se mueve con cinco indicadores (apoyo internacional, disposición de Londres, confianza de los isleños, presencia en el Atlántico Sur y consenso interno) y más de treinta acciones en seis vías: foros (Comité de Descolonización, OEA, la región, giras de apoyo, Asamblea General, Corte de La Haya), diálogo con Londres (comisión bilateral, mediación, canal reservado que puede filtrarse, pesca, hidrocarburos, Darwin), los isleños (vuelos, becas, estatuto especial votado por el Congreso, encuestas), frente interno (acuerdo de Estado, escuelas, veteranos), Atlántico Sur (patrullaje, polo antártico, plataforma continental, rearme) y presión (sanciones a petroleras, puertos, vuelos). Presionar suma apoyo pero aleja a Londres y a los isleños; cooperar los acerca pero la oposición habla de entrega. Hay eventos (2 de abril, elecciones británicas, refuerzos de la base, la opinión de La Haya, licitaciones petroleras, evacuaciones médicas) y expedientes con la respuesta británica (mesa sin soberanía, propuesta de arriendo). El final es un tratado con consulta en las islas y ratificación del Congreso. La vía militar sigue siendo inviable salvo un escenario extremo (crisis británica y presencia propia alta), y aun así trae sanciones, aislamiento y casi siempre derrota. El Jefe de Gabinete, ante «recuperá las Malvinas», cuenta en qué etapa está la causa, qué la frena y propone las acciones que la destraban.
23. **Cerebro de comprensión (v0.31)**: el Jefe de Gabinete y el redactor de leyes entienden lo que se les pide aunque esté escrito con jerga, errores de ortografía o en forma de pregunta («¿cómo bajamos la deuda?», «pagá al Fondo antes de tiempo», «que el blue no se dispare», «bajá la inflación sin devaluar»). El cerebro separa qué se quiere hacer (pagar antes, reestructurar, bajar, frenar, salir del cepo…) de sobre qué (la deuda, el dólar, la tasa, las jubilaciones… unos 30 temas y 60 intenciones), respeta las condiciones («sin tomar más deuda», «sin tocar las reservas»), explica cómo estamos hoy con los números de la partida y ofrece opciones enchufadas a las palancas reales del juego (préstamos, bonos, tasa, régimen cambiario, medidas del catálogo o el redactor). Si el pedido es ambiguo pregunta con opciones; si no tiene sentido dice que no entendió. El redactor reconoce pedidos frecuentes (déficit cero, celulares en las aulas, blanqueo, moratoria, PASO, imputabilidad, Banco Central independiente…) con su nota constitucional. `tests/cerebro.js` mide la comprensión sobre 248 frases. Hay un enchufe opcional de IA, apagado, para las frases que el cerebro no entienda (ver `ia/LEEME.md`).
24. **La ciudad por dentro (v0.32)**: la intendencia abre en un mapa 3D de la ciudad. Gualeguaychú, Concepción del Uruguay y Concordia usan calles, construcciones, agua y verde reales, divididos en 14, 12 y 17 barrios. Cada barrio tiene iluminación, calles, agua, limpieza, seguridad, salud y humor propios, que se ven como capas del mapa y de noche se notan en los faroles. Se puede recorrer el barrio, escuchar a los vecinos, prometer, mandar cuadrillas y hacer obras. Hay urgencias inspiradas en noticias de 2026 de cada ciudad (con su enlace), impuestos y programas para comercios que abren o cierran según el clima de negocios, un área de turismo con temporadas y fiestas, un área de innovación, equipo, concejales y promesas que se revisan antes de votar. Las demás ciudades usan los mismos barrios y mecánicas sobre el mapa esquemático.
25. **La provincia y el país por dentro (v0.33)**: la gobernación de Entre Ríos abre en un mapa 3D con los 17 departamentos reales y la presidencia en uno con las 24 jurisdicciones, con relieve, ríos, rutas y ciudades. Cada zona tiene rutas, escuelas, salud, seguridad, agua y energía, trabajo y humor propios. Se visita, se mandan equipos, se lanzan programas, se resuelven situaciones, se acuerda con la gobernación o con las intendencias y se ubica la obra pública. Hay urgencias inspiradas en noticias reales (con su enlace) y el humor de cada zona mueve su voto en la reelección.
26. **Asumir directamente o ir a elecciones (v0.33)**: al crear la partida se elige. Si asumís, la campaña se juega sola con el motor real y arrancás en el primer mes del cargo.

## Guardar la partida

El juego se guarda solo al terminar cada mes (autoguardado). Desde el botón **Partidas** podés guardar en 3 ranuras, cargar, y **exportar la partida a un archivo `.json`** para llevarla a otra computadora o al celular e importarla allá. Todo queda en el navegador (localStorage): no hay cuentas ni servidor. Sincronizar en la nube exigiría cuentas de usuario y un servidor, que este proyecto estático no tiene.

## El mapa

`js/geo_ar.js` sale de las capas del censo 2010 del INDEC (límites de departamentos), simplificadas con mapshaper y proyectadas (Transverse Mercator centrada en -64°). Pesa unos 180 KB (≈53 KB comprimido). Los límites de provincias y departamentos son reales y completos; la población es la del censo 2022 por provincia y, por departamento, valores del censo 2022 para los más grandes y una estimación proporcional para el resto. Los barrios de los 8 municipios jugables tienen nombres reales, pero sus zonas dentro del límite real del partido son esquemáticas. Las 10 ciudades entrerrianas (`js/geo_er.js`) son más esquemáticas todavía: contorno aproximado (aplanado del lado del río) y zonas trazadas a partir de barrios reales o de zonas genéricas (norte, sur, oeste, chacras).

El tiempo avanza mes a mes en todos los cargos: la economía, la tensión y la imagen se mueven cada mes, y algunas cosas siguen un calendario (Presupuesto en septiembre, legislativas a mitad de mandato, reacciones de los factores de poder al cierre de cada trimestre).

Las tres ciudades en 3D (`js/ciudad_*.js`) salen de Overture Maps 2026-12-16.0: © colaboradores de OpenStreetMap (ODbL) y Google Open Buildings. Calles y plantas de las construcciones son las reales. La altura se estima donde no hay dato, los límites de los barrios son aproximados y la cantidad de comercios es la registrada en Overture, no un censo. Se rehacen con `tools/ciudades/bajar.py` y `tools/ciudades/generar.py`. Cada archivo se carga recién al gobernar esa ciudad.

Los mapas de Entre Ríos y de la Argentina (`js/territorio_*.js`, `js/geo_limites.js`) salen de Overture Maps 2026-12-16.0 (© colaboradores de OpenStreetMap, ODbL), con relieve de Terrain Tiles (AWS) y suelo de ESA WorldCover 2021 (CC BY 4.0). Incluyen las Islas Malvinas y no el sector antártico. La población de los departamentos entrerrianos es la del Censo 2022 (datos provisionales). Se rehacen con `tools/territorios/bajar.py` y `tools/territorios/generar.py`.

## Correrlo en tu computadora

No necesita instalar nada. Abrí `index.html` con doble clic en cualquier navegador moderno.

## Probarlo

Con Node.js 18 o más nuevo: `npm test` juega 64 partidas completas en los cuatro cargos sin navegador y falla si algo tira error.

## Publicarlo en GitHub Pages (gratis)

El repositorio ya trae el flujo `.github/workflows/pages.yml`: cada vez que se sube algo a la rama `main`, corre las pruebas y publica el juego.

1. Creá un repositorio nuevo en GitHub (por ejemplo `valdora`).
2. Subí todo el contenido de esta carpeta, incluidas las carpetas ocultas `.github` y el archivo `.nojekyll`.
   - Desde la web: botón **Add file → Upload files**, arrastrá los archivos y hacé **Commit**.
   - Desde la terminal:
     ```
     git init
     git add .
     git commit -m "Valdora v0.1"
     git branch -M main
     git remote add origin https://github.com/TU_USUARIO/valdora.git
     git push -u origin main
     ```
3. En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**. (Si preferís no usar Actions, elegí **Deploy from a branch**, rama `main`, carpeta `/ (root)`.)
4. En uno o dos minutos el juego queda en `https://TU_USUARIO.github.io/valdora/`.

## Publicarlo en Vercel

1. Entrá a vercel.com con tu cuenta de GitHub.
2. **Add New → Project**, elegí el repositorio `valdora`.
3. Framework: **Other**. Sin comando de build. **Deploy**.

## Estructura

| Archivo | Qué contiene |
| --- | --- |
| `index.html` | Página principal |
| `css/style.css` | Estilos del portal en azul oscuro |
| `js/geo_ar.js` | Mapa real: provincias, departamentos, secciones electorales bonaerenses y barrios de los municipios jugables |
| `js/data.js` | Contenido: provincias, grupos sociales, partidos, medios, aportantes, medidas, eventos |
| `js/engine.js` | Lógica: modelo de voto, campaña, internas, elecciones, Congreso, DNU, veto, economía, tensión social |
| `js/dilemas.js` | Factores de poder, gabinete y los expedientes del despacho presidencial |
| `js/gobierno2.js` | Gobierno profundo: reacciones de actores, consecuencias diferidas, comisiones, Presupuesto, Corte |
| `js/v03.js` | Justicia (causas, jueces, Consejo de la Magistratura), prensa, proyectos de ley propios, derogaciones, adhesiones y eras históricas |
| `js/hoy.js` | Era "Elecciones hoy": la campaña arranca en la fecha real del día, con la situación del país a diciembre de 2026, y los meses se muestran con su fecha |
| `js/escalas.js` | Escalas gobernador e intendente: mapas locales, Legislatura o Concejo, coparticipación, relación con la Nación, dilemas locales |
| `js/territorios.js` | Las 24 legislaturas provinciales y los 8 concejos (cámaras, bancas, renovación, premio de mayoría, composición), perfil fiscal y social de cada territorio y su dificultad |
| `js/legislador.js` | Escala diputado y jefe de bloque: lista D'Hondt, votaciones en el recinto, disciplina, interna del bloque, proyectos propios, interpelación y juicio político |
| `js/inversiones.js` | Inversiones y capitales: clima de inversión por factores, inversores por origen y sector, ciclo anuncio → carta de intención → decisión final → obra → operación, condiciones de los inversores, conflictos ambientales, capitales de corto plazo y fuga; radicaciones y grandes proyectos en provincia y municipio |
| `js/ui_inversiones.js` | Pantallas de inversiones (Empresas e inversiones en Nación, Finanzas en provincia y municipio) |
| `js/leyes_catalogo.js` | Catálogo de proyectos de ley nacionales, leyes provinciales y ordenanzas municipales |
| `js/leyes.js` | Motor legislativo: voto de cada bloque, mayorías especiales, cámara de origen y revisora, comisiones, veto, insistencia, Corte y proyectos de la oposición |
| `js/relaciones.js` | Gestiones del intendente ante la provincia y del gobernador ante la Nación (expedientes, condiciones, facturas y represalias) y peso político del legislador (rangos, comisiones, mesa de negociación por proyecto y promesas de voto) |
| `js/ciclo.js` | Ciclo político: etapas del mandato (luna de miel, año electoral, pato rengo), calendario social, desempate del vicepresidente, borocotazos y rupturas de bloque, clima político en la Justicia y expedientes nuevos |
| `js/agenda.js` | Agenda mensual limitada en todos los cargos |
| `js/portal.js` | Boletín Oficial, estadísticas oficiales y ejecución presupuestaria |
| `js/reeleccion.js` | Reelección: indefinida en todos los cargos, campaña automática con la gestión, sugerencias del equipo, elección, balotaje y nuevo mandato |
| `js/ui_reeleccion.js` | Tarjeta de reelección en el gobierno, noche electoral de la reelección y opción en la pantalla final |
| `js/guardado.js` | Autoguardado, ranuras y exportar/importar |
| `js/mundo.js` | Precios internacionales, países y bloques reales por época, la ONU y las crisis |
| `js/economia.js` | Banco Central, dólar, deuda, impuestos y organismos de crédito |
| `js/gabinete.js` | Jefatura de Gabinete y ministerios |
| `js/cancilleria.js` | Tratados, acuerdos reservados y votaciones en la ONU |
| `js/social.js` | Conflictos sociales, encuestas, datos con demora y rumores |
| `js/ui_gestion.js` | Pantallas de gabinete, economía, cancillería, conflictos y gráficos |
| `js/ui_portal.js` | Emblema, encabezado del portal, Boletín Oficial y cuadros |
| `js/ui_guardado.js` | Panel de partidas |
| `js/ui.js` | Interfaz: pantallas, mapa, hemiciclos, gráficos |
| `js/ui_local.js` | Interfaz del gobierno provincial y municipal |
| `js/ui_territorios.js` | Selector de provincia o municipio con mapa de dificultad, ficha del territorio y votaciones bicamerales provinciales |
| `js/ui_legislador.js` | Interfaz del diputado y jefe de bloque |
| `js/noche.js` | Escrutinio provisorio por etapas, boca de urna y discursos de la noche electoral |
| `js/ui_noche.js` | Pantalla de la noche electoral en vivo |
| `js/ui_relaciones.js` | Pestañas de gestiones ante el superior y de peso y negociación en el Congreso |
| `js/ui_leyes.js` | Pestaña Leyes: redactor, pronóstico de votación y seguimiento del trámite |
| `js/pensamiento.js` | Motor de pensamiento del Jefe de Gabinete: entidades, palabras desconocidas, "no entendí", casos imposibles o inviables con razones y alternativas |
| `js/ley_libre.js` | Redactor en lenguaje libre y asesor de proyectos con sugerencias medidas |
| `js/cerebro.js` | Cerebro: normalización, jerga, corrección de errores, verbos, condiciones y entidades del pedido |
| `js/cerebro_intenciones.js` | Catálogo de temas e intenciones con explicación del estado y opciones conectadas a las mecánicas |
| `js/cerebro_motor.js` | Motor que elige la intención, mide la confianza, pregunta si es ambiguo y se engancha al Jefe de Gabinete y al redactor |
| `js/geo_reales.js` | Barrios, contornos y datos de las tres ciudades reales |
| `js/ciudad_*.js` | Geometría 3D de cada ciudad real, se carga al necesitarla |
| `js/barrios.js` | Motor de barrios: servicios, recorridas, reclamos, urgencias, innovación, equipo, concejales y promesas |
| `js/comercio.js` | Motor de comercios (impuestos, programas, controles, aperturas y cierres) y turismo |
| `js/ui_mapa3d.js` | Mapa 3D de la ciudad en WebGL2, sin librerías |
| `js/ui_barrios.js` | Pantalla «Ciudad»: capas, barrios y paneles |
| `tools/ciudades/` | Descarga y conversión de los datos de las ciudades |
| `js/ui_ia.js`, `ia/` | Enchufe opcional de IA (apagado por defecto) y servidor intermedio de ejemplo |
| `tests/simular.js` | Prueba automática (`npm test`) |
| `.github/workflows/pages.yml` | Publicación automática en GitHub Pages |
| `PROGRESO.md` | Orden de progreso del proyecto |

Para agregar medidas, eventos, medios o aportantes alcanza con editar `js/data.js`. Para sumar proyectos de ley, agregá una línea en `js/leyes_catalogo.js`.

## Aviso

La geografía es la de la Argentina; partidos, medios, personajes, organismos y el emblema son ficticios. No es un sitio oficial. Los valores numéricos están pensados para balancear el juego, no son datos oficiales.
