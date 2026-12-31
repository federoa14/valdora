// =============================================================
//  VALDORA - El territorio por zonas
//   - gobernador de Entre Ríos: los 17 departamentos
//   - presidente: las 24 jurisdicciones
//  En cada zona hay seis temas (rutas, escuelas, salud…) y un
//  humor. Se recorre, se mandan equipos, se lanzan programas, se
//  atienden situaciones y se ubica la obra pública. El humor de
//  cada zona pesa en la reelección. Los límites son reales
//  (js/geo_limites.js). No toca el DOM: la pantalla está en
//  js/ui_zonas.js y el mapa en js/ui_mapa_territorio.js.
// =============================================================

const EQUIPOS_Z = 3, VISITAS_Z = 2;

// costos: gobernador, en puntos de caja; presidente, en puntos de déficit
const TEMAS_Z = {
  gobernador: [
    { id: "rutas", nombre: "Rutas y caminos", corto: "Rutas", ico: "🛣️", area: "obras", malo: "caminos cortados", chico: { nombre: "Mandar máquinas a los caminos rurales", costo: 0.7, sube: 11 }, grande: { nombre: "Repavimentar las rutas provinciales", costo: 5, meses: 5, sube: 34 } },
    { id: "escuelas", nombre: "Escuelas", corto: "Escuelas", ico: "🏫", area: "educacion", malo: "escuelas en mal estado", chico: { nombre: "Arreglar techos y baños", costo: 0.6, sube: 11 }, grande: { nombre: "Escuelas nuevas y jornada extendida", costo: 4.5, meses: 5, sube: 34 } },
    { id: "salud", nombre: "Hospitales", corto: "Salud", ico: "🏥", area: "salud", malo: "sin médicos", chico: { nombre: "Guardias y especialistas itinerantes", costo: 0.7, sube: 10 }, grande: { nombre: "Ampliar el hospital departamental", costo: 5, meses: 5, sube: 34 } },
    { id: "seguridad", nombre: "Seguridad", corto: "Seguridad", ico: "🚓", area: "seguridad", malo: "robos y abigeato", chico: { nombre: "Operativo de la policía rural", costo: 0.5, sube: 10 }, grande: { nombre: "Comisarías, patrulleros y cámaras", costo: 3.5, meses: 4, sube: 30 } },
    { id: "servicios", nombre: "Agua y energía", corto: "Agua y luz", ico: "💧", area: "obras", malo: "sin agua ni buena luz", chico: { nombre: "Perforaciones y transformadores", costo: 0.7, sube: 10 }, grande: { nombre: "Red de agua y electrificación rural", costo: 5, meses: 5, sube: 34 } },
    { id: "trabajo", nombre: "Trabajo y producción", corto: "Trabajo", ico: "🌾", area: "social", malo: "poco trabajo", chico: { nombre: "Créditos a productores y comercios", costo: 0.6, sube: 9 }, grande: { nombre: "Parque industrial y capacitación", costo: 4.5, meses: 5, sube: 30 } },
  ],
  presidente: [
    { id: "rutas", nombre: "Rutas y trenes", corto: "Rutas", ico: "🛣️", area: "infra", malo: "rutas destruidas", chico: { nombre: "Bacheo de rutas nacionales", costo: 0.015, sube: 10 }, grande: { nombre: "Autovía y repavimentación", costo: 0.09, meses: 8, sube: 32 } },
    { id: "trabajo", nombre: "Trabajo y producción", corto: "Trabajo", ico: "🏭", area: "produccion", malo: "fábricas que cierran", chico: { nombre: "Asistencia a pymes y economías regionales", costo: 0.015, sube: 9 }, grande: { nombre: "Régimen de promoción productiva", costo: 0.08, meses: 7, sube: 30 } },
    { id: "salud", nombre: "Salud", corto: "Salud", ico: "🏥", area: "salud", malo: "hospitales saturados", chico: { nombre: "Remedios, vacunas y equipos", costo: 0.012, sube: 10 }, grande: { nombre: "Hospital regional con la provincia", costo: 0.08, meses: 8, sube: 32 } },
    { id: "escuelas", nombre: "Educación", corto: "Educación", ico: "🏫", area: "educacion", malo: "paros y aulas rotas", chico: { nombre: "Fondo para salarios docentes", costo: 0.012, sube: 10 }, grande: { nombre: "Plan federal de escuelas", costo: 0.07, meses: 7, sube: 32 } },
    { id: "seguridad", nombre: "Seguridad", corto: "Seguridad", ico: "🚓", area: "seguridad", malo: "violencia y narcotráfico", chico: { nombre: "Enviar fuerzas federales", costo: 0.012, sube: 11 }, grande: { nombre: "Comando unificado con la provincia", costo: 0.06, meses: 6, sube: 30 } },
    { id: "servicios", nombre: "Energía y agua", corto: "Energía", ico: "⚡", area: "infra", malo: "apagones", chico: { nombre: "Generación de emergencia", costo: 0.015, sube: 9 }, grande: { nombre: "Líneas de alta tensión y acueductos", costo: 0.09, meses: 8, sube: 32 } },
  ],
};
const OBRA_A_TEMA = { comisarias: "seguridad", escuelas: "escuelas", defensas: "servicios", ruta: "rutas", acueducto: "servicios", hospital: "salud", viviendasp: "humor", puerto: "trabajo", conectividad: "servicios", carceles: "seguridad", hospitales: "salud", autopista: "rutas", aguas: "servicios", puertop: "trabajo", gasoducto: "servicios", viviendasn: "humor", ferrocarril: "rutas", represa: "servicios" };

// ---------- Situaciones ----------
// {z} zona, {v} persona. Opciones: texto, costo, cambio del tema, cambio del humor, indicadores
const SITUACIONES_Z = {
  gobernador: [
    { id: "camino", serv: "rutas", t: "Un camino rural cortado en {z}", x: "Los camiones de leche no pueden salir desde el lunes. {v} tiró dos mil litros y mandó el video.", op: [["Mandar dos motoniveladoras hoy", 0.8, 12, 7], ["Pedirle ayuda a la junta de gobierno", 0.3, 4, 1], ["Esperar a que seque", 0, -4, -7]] },
    { id: "puente", serv: "rutas", t: "Un puente con el paso restringido en {z}", x: "El inspector bajó la carga máxima a la mitad. La cosecha tiene que dar un rodeo de cuarenta kilómetros.", op: [["Reforzarlo con una obra de urgencia", 1.4, 14, 7], ["Poner un puente provisorio", 0.6, 6, 2], ["Dejar el cartel", 0, -5, -6]] },
    { id: "techo", serv: "escuelas", t: "Se suspendieron las clases en {z}", x: "Se cayó parte del cielorraso de un aula. No había chicos, por una hora.", op: [["Reparar toda la escuela", 1.1, 14, 8], ["Mudar los grados a un club", 0.3, 3, 1], ["Pedir un informe", 0, -5, -8, { imagen: -0.5 }]] },
    { id: "transporte", serv: "escuelas", t: "Chicos sin transporte escolar en {z}", x: "La combi no cobra hace tres meses y dejó de pasar. Hay veinte alumnos que caminan siete kilómetros.", op: [["Pagar la deuda y sumar un recorrido", 0.7, 10, 7], ["Pagar un mes", 0.3, 4, 1], ["Decir que es tema del municipio", 0, -4, -7]] },
    { id: "guardia", serv: "salud", t: "El hospital de {z} se quedó sin anestesista", x: "Las cirugías se derivan a dos horas de ruta. {v} viajó en ambulancia y todavía espera turno.", op: [["Contratar con un plus por zona", 1.1, 13, 7], ["Rotar profesionales de Paraná", 0.4, 6, 2], ["Seguir derivando", 0, -5, -7]] },
    { id: "ambulancia", serv: "salud", t: "Una sola ambulancia para todo {z}", x: "Y está en el taller. El chofer la arregló dos veces con plata de su bolsillo.", op: [["Comprar dos unidades", 1, 12, 8], ["Alquilar una", 0.4, 5, 2], ["Pedirle una prestada al departamento vecino", 0, 0, -3]] },
    { id: "abigeato", serv: "seguridad", t: "Roban hacienda de noche en {z}", x: "Van seis campos en un mes. Los productores hacen guardia con camionetas y eso puede terminar mal.", op: [["Reforzar la brigada rural", 0.8, 12, 7, { inseguridad: -0.3 }], ["Reunirte con la sociedad rural", 0.1, 4, 3], ["Pedir que hagan la denuncia", 0, -3, -6]] },
    { id: "comisaria", serv: "seguridad", t: "Una comisaría con el patrullero parado en {z}", x: "No hay cubiertas ni nafta. Los vecinos juntaron plata para un tanque.", op: [["Reponer móviles y combustible", 0.7, 11, 6], ["Mandar un vale por este mes", 0.2, 4, 1], ["Agradecer el gesto de los vecinos", 0, -4, -8, { imagen: -0.5 }]] },
    { id: "tension", serv: "servicios", t: "Baja tensión en los campos de {z}", x: "Las bombas no arrancan y se queman los motores. «Tengo luz para el velador», dice {v}.", op: [["Cambiar los transformadores", 1, 13, 7], ["Repartir la carga por horarios", 0.2, 4, 0], ["Pasar el reclamo a la distribuidora", 0, -3, -5]] },
    { id: "pozo", serv: "servicios", t: "El agua sale salada en {z}", x: "La perforación del pueblo no da más. Se compra agua en bidones, el que puede.", op: [["Hacer una perforación nueva", 1.2, 13, 8], ["Mandar camiones cisterna", 0.5, 4, 2], ["Analizar el agua otra vez", 0, -4, -6]] },
    { id: "cosecha", serv: "trabajo", t: "Sobra fruta y faltan compradores en {z}", x: "El precio no paga ni el flete. {v} dejó la fruta en la planta y despidió a la cuadrilla.", op: [["Comprar para escuelas y comedores", 1, 11, 7, { pobreza: -0.1 }], ["Gestionar un crédito puente", 0.4, 6, 3], ["Decir que es el mercado", 0, -5, -7]] },
    { id: "frigorifico", serv: "trabajo", t: "Suspenden trabajadores en una planta de {z}", x: "Noventa familias cobran la mitad. El sindicato pide que la Provincia se siente a la mesa.", op: [["Subsidiar los sueldos tres meses", 1.3, 10, 7, { tension: -0.4 }], ["Mediar entre la empresa y el gremio", 0.1, 5, 3], ["No meterte en un tema privado", 0, -6, -7, { tension: 0.6 }]] },
  ],
  presidente: [
    { id: "ruta", serv: "rutas", t: "Camioneros cortan una ruta nacional en {z}", x: "Piden que tapen los pozos: en un mes hubo cuatro vuelcos en el mismo tramo.", op: [["Bachear ya y licitar la repavimentación", 0.025, 13, 7], ["Señalizar y bajar la velocidad máxima", 0.004, 3, 0], ["Decir que la ruta debería ser provincial", 0, -5, -7]] },
    { id: "tren", serv: "rutas", t: "Se suspendió el tren de pasajeros en {z}", x: "Las vías no están seguras. El pueblo que vivía de la estación ya hizo su propio velorio.", op: [["Reparar las vías", 0.025, 12, 8], ["Poner micros gratuitos", 0.008, 4, 3], ["Cerrar el ramal", -0.005, -7, -9]] },
    { id: "planta", serv: "trabajo", t: "Cierra una fábrica histórica en {z}", x: "Doscientos telegramas en una mañana. {v} trabajó ahí treinta y un años.", op: [["Crédito para que la compre una cooperativa", 0.02, 11, 8, { desempleo: -0.03 }], ["Seguro de desempleo extendido", 0.01, 4, 3], ["Lamentarlo en un comunicado", 0, -7, -8, { tension: 0.6 }]] },
    { id: "regional", serv: "trabajo", t: "La economía regional de {z} pide auxilio", x: "Con estos costos no conviene ni cosechar. Los productores regalan la mercadería en la plaza.", op: [["Bajar retenciones y aportes a ese sector", 0.02, 12, 7], ["Crédito blando", 0.008, 6, 2], ["Pedir paciencia", 0, -5, -6]] },
    { id: "guardias", serv: "salud", t: "Guardias desbordadas en {z}", x: "Hay camas en los pasillos. Médicos residentes hacen turnos de treinta horas.", op: [["Enviar equipos y financiar cargos", 0.02, 12, 7], ["Montar un hospital de campaña", 0.01, 7, 4], ["Recordar que la salud es provincial", 0, -5, -7, { imagen: -0.4 }]] },
    { id: "brote", serv: "salud", t: "Brote de dengue en {z}", x: "Los casos se duplicaron en diez días. Se acabó el repelente en las farmacias.", op: [["Vacunar y fumigar con la provincia", 0.018, 12, 7], ["Repartir repelente", 0.006, 4, 2], ["Esperar el frío", 0, -7, -8]] },
    { id: "paro", serv: "escuelas", t: "No empezaron las clases en {z}", x: "La provincia dice que no llega con los sueldos y el gremio no acepta la última oferta.", op: [["Girar un refuerzo para salarios", 0.02, 12, 6, { tension: -0.4 }], ["Mediar en la paritaria", 0.002, 5, 2], ["Que lo resuelva la gobernación", 0, -6, -6]] },
    { id: "banda", serv: "seguridad", t: "Balaceras en tres barrios de {z}", x: "La gobernación pide fuerzas federales. Los vecinos duermen en la pieza del fondo.", op: [["Mandar gendarmes e inteligencia criminal", 0.018, 13, 7, { inseguridad: -0.4 }], ["Aportar tecnología y patrulleros", 0.009, 7, 3], ["Criticar a la Justicia provincial", 0, -5, -6, { legitimidad: -0.5 }]] },
    { id: "frontera", serv: "seguridad", t: "Una ruta del contrabando pasa por {z}", x: "Un informe periodístico filma camiones toda la noche. Nadie los para.", op: [["Radarizar y sumar controles", 0.02, 12, 5], ["Rotar a los jefes de la zona", 0.001, 5, 3], ["Desmentir el informe", 0, -5, -5, { legitimidad: -0.7 }]] },
    { id: "apagon", serv: "servicios", t: "Cuarenta grados y sin luz en {z}", x: "Dos días de cortes. Los comercios tiraron la mercadería en la puerta de la distribuidora.", op: [["Generadores y obra en la estación transformadora", 0.025, 13, 7], ["Multar a la empresa", 0, 3, 3], ["Pedir que apaguen el aire", 0, -6, -9]] },
    { id: "gas", serv: "servicios", t: "Falta presión de gas en {z}", x: "Se cortó el suministro a la industria para que no falte en las casas.", op: [["Comprar gas y ampliar el ducto", 0.025, 12, 5], ["Cortar solo por turnos", 0, 2, -1], ["Decir que es un pico de demanda", 0, -5, -6]] },
    { id: "agua", serv: "servicios", t: "Pueblos de {z} con agua no apta", x: "Los análisis dieron mal otra vez. {v} hace cola con el bidón desde hace años.", op: [["Planta potabilizadora", 0.022, 13, 8], ["Camiones y bidones", 0.006, 4, 2], ["Pedir otro estudio", 0, -5, -7]] },
  ],
};
// Urgencias inspiradas en noticias reales: los hechos salen de la nota; las decisiones y lo que pasa después son del juego
const URGENCIAS_Z = {
  gobernador: [
    { id: "e_cortes", serv: "rutas", z: ["d30113", "d30091", "d30077", "d30042", "d30063"], ico: "🌧️", t: "Rutas y caminos cortados por los arroyos desbordados", x: "La ruta 20 en Villaguay, la 15 en Tala, la 43 en Nogoyá, la 28 en Feliciano y el camino entre Mazaruca y Médanos. Los ríos altos no dejan bajar a los arroyos.",
      op: [["Alcantarillas nuevas y equipos en los cinco puntos", 4, 16, "En una semana se vuelve a pasar. En la próxima lluvia, también."], ["Habilitar desvíos y esperar", 1, 3, "Se pasa, con una hora más de viaje."], ["Recomendar no circular", 0, -10, "Un pueblo queda aislado cuatro días y lo cuenta en vivo."]], f: ["Génesis 24", "26/12/2026", "https://genesis24.net/2026/12/26/cortes-de-rutas-en-entre-rios-los-siete-puntos-afectados-y-cuando-se-reanudaria-el-transito/"] },
    { id: "e_agro", serv: "trabajo", agua: true, z: ["d30070", "d30084", "d30021", "d30105", "d30049", "d30063"], ico: "🐄", t: "Emergencia agropecuaria en seis departamentos", x: "El Paraná y el Uruguay taparon islas y bañados. Hay que sacar cientos de miles de animales y no alcanza el pasto en tierra firme.",
      op: [["Fletes, forraje y suspensión de impuestos", 5, 14, "La hacienda sale a tiempo. Los productores discuten todo, menos eso."], ["Prorrogar vencimientos", 1.5, 3, "Alivia los papeles. Las vacas siguen en el agua."], ["Esperar los fondos de la Nación", 0, -11, "Los fondos llegan cuando baja el río."]], f: ["Estación Plus", "23/12/2026", "https://estacionplus.com.ar/contenido/95065/declararon-la-emergencia-agropecuaria-en-seis-departamentos-entrerrianos-por-las"] },
    { id: "e_escuela", serv: "escuelas", z: ["d30015"], ico: "🏫", t: "Filtraciones, luz cortada y baños clausurados en una escuela de Concordia", x: "El gremio docente denuncia que el agua entra por el techo y hace saltar la electricidad. Los días de lluvia se estudia a distancia.",
      op: [["Refacción completa en el verano", 3, 24, "Las clases empiezan con techo nuevo. Un alumno pide que llueva para probarlo."], ["Impermeabilizar y arreglar los baños", 1, 9, "Aguanta el año."], ["Sacar más fotos y tomar medidas", 0, -10, "Ya las habían sacado."]], f: ["El Diario", "18/11/2026", "https://www.eldiario.com.ar/2026/11/18/filtraciones-luz-cortada-y-banos-clausurados-la-escuela-de-concordia/"] },
    { id: "e_apicola", serv: "rutas", z: ["d30035", "d30091", "d30077"], ico: "🐝", t: "Productores y una escuela rural esperan que mejoren el camino", x: "En Federal, Tala y Nogoyá hay obras viales licitadas para llegar a las cooperativas apícolas y a una escuela agrotécnica. Falta arrancar.",
      op: [["Poner la plata y empezar todas juntas", 3, 20, "La miel sale por un camino que parece de otra provincia."], ["Empezar por la de la escuela", 1.2, 9, "Los chicos llegan. Las abejas esperan."], ["Revisar los pliegos", 0, -7, "Los pliegos quedan impecables. El camino, no."]], f: ["Examedia", "17/12/2026", "https://www.examedia.com.ar/portada/post/88448303"] },
  ],
  presidente: [
    { id: "n_litoral", serv: "servicios", agua: true, z: ["chaco", "formosa", "corrientes", "misiones", "santafe", "entrerios"], ico: "🌊", t: "Inundaciones en el Litoral: miles de evacuados", x: "Crecen el Paraná, el Paraguay y el Uruguay al mismo tiempo. Las provincias piden fondos, helicópteros y colchones, en ese orden.",
      op: [["Comité de emergencia, Fuerzas Armadas y fondos ya", 0.08, 12, "Se ve al Estado en los techos y en los centros de evacuados."], ["Girar un adelanto a cada provincia", 0.03, 3, "Alcanza para la primera semana."], ["Sobrevolar la zona", 0.002, -13, "La foto en el helicóptero no ayuda a nadie. A vos tampoco."]], f: ["InfoNews", "24/12/2026", "https://infonews.com/crisis-hidrica-argentina-inundaciones-el-nino-siete-provincias.html"] },
    { id: "n_noa", serv: "servicios", z: ["salta", "tucuman", "jujuy", "catamarca", "santiago"], ico: "⚡", t: "Dos apagones masivos en el Norte en una semana", x: "Empresas y productores reclaman inversiones en las líneas de alta tensión. Dos gobernaciones piden una auditoría técnica.",
      op: [["Plan de obras con fecha y control", 0.07, 18, "La primera torre se levanta en abril. El Norte la mira con desconfianza y con esperanza."], ["Hacer la auditoría", 0.005, 5, "El informe dice lo que todos sabían, pero ahora está firmado."], ["Culpar a la ola de calor", 0, -11, "El tercer apagón llega durante tu discurso."]], f: ["Bichos de Campo", "28/12/2026", "https://bichosdecampo.com/el-campo-y-la-industria-del-noa-reclamaron-inversiones-electricas-tras-dos-apagones-masivos-en-diciembre"] },
    { id: "n_fuego", serv: "seguridad", z: ["chubut", "rionegro", "neuquen", "lapampa", "santacruz"], ico: "🔥", t: "Incendios en la Patagonia y La Pampa", x: "El fuego avanza sobre bosques y campos. Los brigadistas llevan semanas sin relevo y cobran por contrato.",
      op: [["Aviones, brigadistas nuevos y ayuda a las familias", 0.06, 13, "Tarda, pero el frente se contiene. Los brigadistas pasan a planta."], ["Sumar dos aviones hidrantes", 0.02, 4, "Se salva un pueblo. El bosque de atrás, no."], ["Esperar la lluvia", 0, -13, "La lluvia llega en marzo."]], f: ["La Nación", "28/01/2026", "https://www.lanacion.com.ar/sociedad/incendios-en-chubut-que-se-sabe-del-avance-del-fuego-y-cuales-son-las-zonas-mas-castigadas-nid28012026/"] },
    { id: "n_ruta3", serv: "rutas", z: ["santacruz"], ico: "🚧", t: "Santa Cruz reclama una deuda para arreglar las rutas 3 y 40", x: "Vialidad provincial frena el bacheo de las rutas nacionales hasta que la Nación pague los certificados atrasados.",
      op: [["Pagar la deuda y reanudar las obras", 0.03, 22, "Vuelven las máquinas. El primer camión que pasa toca bocina."], ["Pagar la mitad", 0.012, 8, "Se arregla la mitad. La otra mitad la encuentran los turistas."], ["Discutir los números", 0, -9, "Un micro rompe dos ejes el mismo día."]], f: ["El Extremo Sur", "03/12/2025", "https://www.elextremosur.com/nota/56384-santa-cruz-le-exige-a-nacion-11-000-millones-para-reparar-las-rutas-destruidas/"] },
    { id: "n_mendoza", serv: "servicios", z: ["mendoza"], ico: "🏜️", t: "Vuelve la sequía a los ríos de Mendoza", x: "Nevó poco en la cordillera y los ríos vienen con mucha menos agua que lo normal. Los regantes ya se reparten los turnos.",
      op: [["Financiar riego por goteo y revestir canales", 0.04, 18, "Con la misma agua se riega un tercio más."], ["Emergencia hídrica y créditos", 0.012, 6, "Los viñedos chicos llegan a la vendimia."], ["Confiar en la próxima nevada", 0, -8, "La nieve no vota, pero los productores sí."]], f: ["Los Andes", "08/10/2025", "https://www.losandes.com.ar/sociedad/vuelve-la-sequia-mendoza-dos-anos-buenos-habra-menos-agua-los-rios-y-cauces-n5965703"] },
  ],
};
const VOCES_Z = {
  rutas: [["Rompí dos cubiertas esta semana. ¿A quién le mando la factura?", "Cuando llueve, acá no entra ni sale nadie."], ["Arreglaron un tramo. Justo donde termina empieza el pozo.", "Se puede andar, despacio y de día."], ["La ruta quedó buena. Ahora falta que alguien pare a comprar algo."]],
  escuelas: [["En el aula de mi hijo llueve más adentro que afuera.", "Este año tuvieron clases la mitad de los días."], ["Las maestras hacen lo que pueden. Y ponen de su bolsillo.", "Arreglaron el techo. Los baños, otro año será."], ["Mi hija es la primera de la familia que termina el secundario."]],
  salud: [["Para un especialista hay que viajar tres horas. Con dolor.", "La guardia tiene un médico y es el mismo que hace de director."], ["Atienden bien, pero hay que madrugar.", "Hay turnos, para dentro de dos meses."], ["Nació mi nieto acá mismo. Antes había que salir corriendo a la ruta."]],
  seguridad: [["Me robaron tres veces. La última me pidieron el cambio.", "Acá la policía llega cuando ya está el mate servido."], ["Está más tranquilo que antes, pero no dejo la bici afuera.", "Pasan más seguido. Habría que ver si paran."], ["Duermo con la ventana abierta. No es poco."]],
  servicios: [["Tengo luz para el velador y agua para medio balde.", "Cada tormenta son dos días sin heladera."], ["El servicio va y viene. La boleta viene siempre.", "Mejoró la presión, menos en verano."], ["Por fin abro la canilla y sale agua. Parece mentira, ¿no?"]],
  trabajo: [["Mis tres hijos se fueron. Acá no hay nada para ellos.", "Cerraron el turno noche y después el turno tarde."], ["Trabajo hay. Que alcance para llegar a fin de mes es otra cosa.", "Se mueve un poco, por temporada."], ["Tomé dos empleados. Los primeros en siete años."]],
};

// ---------- Básicos ----------
const _cl = (v, a = 3, b = 98) => R.clamp(v, a, b), _r = (v, d) => { const k = Math.pow(10, d); return Math.round(v * k) / k; };
function escalaZonas() { if (!S || !S.cfg) return null; const o = S.cfg.objetivo; if (o === "presidente" && S.fase === "gobierno") return "presidente"; if (o === "gobernador" && S.fase === "gobiernoLocal" && (S.cfg.provincia || PROV_DEFECTO) === "entrerios") return "gobernador"; return null; }
function esNacionZ() { return escalaZonas() === "presidente"; }
function temasZ() { return TEMAS_Z[escalaZonas()] || []; }
const temaZ = id => temasZ().find(t => t.id === id);
function zonaGeo(id) { return PROVINCIAS.find(p => p.id === id); }
function unidadZ() { return esNacionZ() ? "provincia" : "departamento"; }
function zonEst() { const e = escalaZonas(); if (!e) return null; if (!S.zon || S.zon.esc !== e) iniciarZonas(e); return S.zon; }
function iniciarZonas(e) {
  const nac = e === "presidente", base = { capital: 63, conurbano: 47, agro: 54, norte: 40, cuyo: 53, patagonia: 53 };
  S.zon = { esc: e, z: {}, n: 0, eq: EQUIPOS_Z, vis: VISITAS_Z, prog: [], sit: [], comp: [], usadas: [], obraEn: null, ultUrg: S.mes || 1, trato: {}, hist: [] };
  for (const p of PROVINCIAS) {
    const v = base[p.perfil] || 50, az = () => R.gauss() * 6.5, q = {};
    for (const t of TEMAS_Z[e]) q[t.id] = _cl(v + az());
    if (nac) { if (p.perfil === "patagonia") { q.rutas = _cl(q.rutas - 12); q.trabajo = _cl(q.trabajo + 6); } if (p.id === "santafe" || p.id === "buenosaires") q.seguridad = _cl(q.seguridad - 9); if (p.perfil === "norte") q.servicios = _cl(q.servicios - 5); }
    else { if (p.id === "d30063") { q.rutas = _cl(q.rutas - 16); q.servicios = _cl(q.servicios - 9); } if (p.id === "d30015") q.trabajo = _cl(q.trabajo - 12); }
    S.zon.z[p.id] = { ...q, humor: 52, visto: 0, agua: 0 };
  }
  for (const p of PROVINCIAS) S.zon.z[p.id].humor = humorZObjetivo(p.id);
  nuevasSituaciones(2);
}
function promedioZona(id) { const z = S.zon.z[id], T = TEMAS_Z[S.zon.esc]; return T.reduce((a, t) => a + z[t.id], 0) / T.length; }
function peoresTemas(id) { const z = S.zon.z[id]; return TEMAS_Z[S.zon.esc].slice().sort((a, b) => z[a.id] - z[b.id]); }
function humorZObjetivo(id) { const z = S.zon.z[id], p = peoresTemas(id), malo = (z[p[0].id] + z[p[1].id]) / 2; return _cl(promedioZona(id) * 0.45 + malo * 0.25 + (S.ind.imagen || 50) * 0.3 + 3 - 3 * S.zon.sit.filter(s => s.z === id).length); }
function promedioZ(k) { let a = 0, t = 0; for (const p of PROVINCIAS) { a += S.zon.z[p.id][k] * p.pob; t += p.pob; } return a / t; }
function datoZExacto(id) { const v = S.zon.z[id].visto; return !!v && (S.mes || 1) - v < 8; }
function nivelZ(v) { return v < 30 ? "Crítico" : v < 45 ? "Malo" : v < 60 ? "Regular" : v < 76 ? "Bueno" : "Muy bueno"; }
function subirZ(id, k, v) { const z = S.zon.z[id]; if (!z) return 0; const a = z[k]; z[k] = _cl(a + (v > 0 && k !== "humor" && a > 75 ? v * 0.6 : v)); return z[k] - a; }
function textoCostoZ(c) { return !c ? "Sin costo" : esNacionZ() ? (c < 0 ? `Déficit −${fmt(-c, 3)}% del PBI` : `Déficit +${fmt(c, 3)}% del PBI`) : `Caja −${fmt(c, 1)}`; }
function pagarZ(c) {
  if (!c) return null;
  if (esNacionZ()) { if (c > 0.02 && S.ind.deficit > 9) return { ok: false, tipo: "aviso", msg: "Con este déficit, Economía no firma un peso más. Bajá el gasto o elegí algo más barato." }; S.ind.deficit += c; return null; }
  if (S.ind.caja < c) return { ok: false, tipo: "aviso", msg: `No alcanza la caja: cuesta ${fmt(c, 1)} y tenés ${fmt(S.ind.caja, 1)}.` };
  aplicarLocal({ caja: -c }); return null;
}
function moverIndZ(ef) { if (!ef) return; for (const k in ef) if (k in S.ind) { const lim = { imagen: [3, 95], legitimidad: [0, 100], tension: [0, 100], inseguridad: [5, 100], servicios: [0, 100], pobreza: [3, 90], desempleo: [1.5, 45] }[k]; S.ind[k] += ef[k]; if (lim) S.ind[k] = R.clamp(S.ind[k], lim[0], lim[1]); } }

// ---------- Actuar en una zona ----------
function costoZ(id, tid, grande) { const M = temaZ(tid)[grande ? "grande" : "chico"], p = zonaGeo(id), k = R.clamp(0.7 + p.pob / (esNacionZ() ? 14 : 25), 0.7, esNacionZ() ? 2.4 : 1.5); return esNacionZ() ? _r(M.costo * k, 3) : Math.max(0.2, _r(M.costo * k, 1)); }
function programaZ(id, tid) { return S.zon.prog.find(p => p.z === id && p.t === tid); }
function mejorarZona(id, tid, grande) {
  const Z = zonEst(); if (!Z || !Z.z[id] || !temaZ(tid)) return { ok: false, msg: "Esa zona no existe." };
  const M = temaZ(tid)[grande ? "grande" : "chico"], c = costoZ(id, tid, grande), g = zonaGeo(id);
  if (grande) {
    if (programaZ(id, tid)) return { ok: false, tipo: "aviso", msg: "Ya hay un programa de ese tema en marcha ahí." };
    if (Z.prog.length >= 6) return { ok: false, tipo: "aviso", msg: "Tenés seis programas en marcha: no hay más equipos hasta que termine alguno." };
    const no = pagarZ(c); if (no) return no;
    Z.prog.push({ z: id, t: tid, nombre: M.nombre, desde: S.mes || 1, fin: (S.mes || 1) + M.meses, sube: M.sube }); subirZ(id, "humor", 3);
    if (esNacionZ() && S.gobernadores[id]) S.gobernadores[id].relacion = R.clamp(S.gobernadores[id].relacion + 4, -100, 100);
    log(`${g.nombre}: arrancó «${M.nombre}». Termina en ${M.meses} meses.`, "info");
    return { ok: true, tipo: "bueno", msg: `Arrancó «${M.nombre}» en ${g.nombre}. ${textoCostoZ(c)} y termina en ${M.meses} meses.` };
  }
  if (Z.eq < 1) return { ok: false, tipo: "aviso", msg: `Los ${EQUIPOS_Z} equipos del mes ya están trabajando. Vuelven a estar libres el mes que viene.` };
  const no = pagarZ(c); if (no) return no;
  Z.eq--; const s = subirZ(id, tid, M.sube); subirZ(id, "humor", 2.5);
  log(`${g.nombre}: ${M.nombre.toLowerCase()}.`, "bueno");
  return { ok: true, tipo: "bueno", msg: `El equipo trabajó en ${g.nombre}: ${temaZ(tid).nombre.toLowerCase()} +${Math.round(s)}.` };
}
function visitarZona(id) {
  const Z = zonEst(); if (!Z || !Z.z[id]) return { ok: false, msg: "Esa zona no existe." };
  if (Z.vis < 1) return { ok: false, tipo: "aviso", msg: `Ya hiciste las ${VISITAS_Z} visitas de este mes.` };
  Z.vis--; const z = Z.z[id]; z.visto = S.mes || 1; subirZ(id, "humor", 2.5);
  const o = peoresTemas(id), usados = new Set();
  const voces = [o[0], o[1], z[o[5].id] > 60 ? o[5] : o[2]].map(t => { const n = z[t.id] < 45 ? 0 : z[t.id] < 66 ? 1 : 2; let v; do v = genPersona(); while (usados.has(v)); usados.add(v); return { t: t.id, quien: v, edad: genNum(19, 81), dice: genPick(VOCES_Z[t.id][n]), nivel: n }; });
  log(`Visitaste ${zonaGeo(id).nombre} y hablaste con la gente.`, "info");
  return { ok: true, z: id, voces };
}
function responderVisita(id, tid, modo) {
  const Z = zonEst(), z = Z.z[id], g = zonaGeo(id), t = temaZ(tid);
  if (modo === "prometer") {
    if (Z.comp.some(c => c.z === id && c.t === tid)) return { ok: false, tipo: "aviso", msg: "Ya te comprometiste con eso ahí." };
    Z.comp.push({ z: id, t: tid, vence: (S.mes || 1) + 8, meta: Math.min(80, Math.round(z[tid] + 12)) }); subirZ(id, "humor", 7);
    return { ok: true, tipo: "info", msg: `Te comprometiste a mejorar ${t.nombre.toLowerCase()} en ${g.nombre} antes de ocho meses. Si no cumplís, lo van a recordar.` };
  }
  if (modo === "equipo") return mejorarZona(id, tid, false);
  subirZ(id, "humor", 3); return { ok: true, tipo: "info", msg: `Escuchaste sin prometer. En ${g.nombre} valoran que hayas ido.` };
}
// el acuerdo político: la Nación con la gobernación, la Provincia con las intendencias
function acuerdoZona(id) {
  const Z = zonEst(); if (!Z || !Z.z[id]) return { ok: false, msg: "Esa zona no existe." };
  const m = S.mes || 1, falta = Z.trato[id] ? 4 - (m - Z.trato[id]) : 0; if (falta > 0) return { ok: false, tipo: "aviso", msg: `Hubo un acuerdo hace poco. El próximo, en ${falta} ${falta > 1 ? "meses" : "mes"}.` };
  if (esNacionZ()) { if (!S.gobernadores[id]) return { ok: false, msg: "No hay con quién acordar." }; enviarATN(id); Z.trato[id] = m; subirZ(id, "humor", 2); return { ok: true, tipo: "bueno", msg: `Salieron los fondos para ${zonaGeo(id).nombre}. La relación con la gobernación sube a ${Math.round(S.gobernadores[id].relacion)} y sus legisladores escuchan.` }; }
  const no = pagarZ(1.5); if (no) return no; Z.trato[id] = m; subirZ(id, "humor", 5);
  // cada departamento tiene su banca en el Senado provincial: el acuerdo acerca a los demás bloques
  for (const k in S.legRel) if (k !== S.jugador.partido) S.legRel[k] = R.clamp(S.legRel[k] + 2, -100, 100);
  log(`Firmaste un convenio con las intendencias de ${zonaGeo(id).nombre}.`, "bueno");
  return { ok: true, tipo: "bueno", msg: `Convenio firmado con las intendencias de ${zonaGeo(id).nombre}. La gente lo nota y en la Legislatura te miran mejor.` };
}

// ---------- Situaciones ----------
function nuevasSituaciones(n) {
  const Z = S.zon, B = SITUACIONES_Z[Z.esc];
  for (let i = 0; i < n && Z.sit.filter(s => !s.urg).length < 6; i++) {
    let tot = 0; const w = PROVINCIAS.map(p => { const v = Z.sit.some(s => s.z === p.id) ? 0.05 : Math.pow(Math.max(5, 100 - promedioZona(p.id)) / 50, 2.2) * (0.5 + Math.min(12, p.pob) / 8); tot += v; return v; });
    let x = R.rand() * tot, k = 0; while (k < PROVINCIAS.length - 1 && (x -= w[k]) > 0) k++;
    const p = PROVINCIAS[k], peor = peoresTemas(p.id).slice(0, 3).map(t => t.id); let L = B.filter(b => peor.includes(b.serv) && !Z.sit.some(s => s.id === b.id)); if (!L.length) L = B.filter(b => !Z.sit.some(s => s.id === b.id)); if (!L.length) return;
    Z.sit.push({ uid: ++Z.n, id: genPick(L).id, z: p.id, v: genPersona(), vence: (S.mes || 1) + 1 });
  }
}
function fichaSituacion(s) {
  const g = zonaGeo(s.z);
  if (s.urg) { const U = URGENCIAS_Z[S.zon.esc].find(u => u.id === s.id); return { urg: true, ico: U.ico, serv: U.serv, titulo: U.t, texto: U.x, zonas: U.z, donde: U.z.map(i => zonaGeo(i).nombre).join(", "), fuente: U.f, op: U.op.map(o => ({ t: o[0], costo: o[1], sube: o[2], humor: o[2] > 0 ? o[2] * 0.5 : o[2] * 0.8, fin: o[3] })) }; }
  const T = SITUACIONES_Z[S.zon.esc].find(x => x.id === s.id), f = t => t.replace(/\{z\}/g, g.nombre).replace(/\{v\}/g, s.v);
  return { ico: temaZ(T.serv).ico, serv: T.serv, titulo: f(T.t), texto: f(T.x), zonas: [s.z], donde: g.nombre, op: T.op.map(o => ({ t: o[0], costo: o[1], sube: o[2], humor: o[3], ind: o[4] })) };
}
function resolverSituacion(uid, i) {
  const Z = zonEst(), s = Z && Z.sit.find(x => x.uid === uid); if (!s) return { ok: false, msg: "Esa situación ya no está." };
  const F = fichaSituacion(s), o = F.op[i]; if (!o) return { ok: false, msg: "Esa opción no existe." };
  const no = pagarZ(o.costo); if (no) return no;
  for (const z of F.zonas) { subirZ(z, F.serv, o.sube); subirZ(z, "humor", o.humor); if (s.urg) Z.z[z].agua *= i === 0 ? 0.4 : 0.8; if (esNacionZ() && S.gobernadores[z]) S.gobernadores[z].relacion = R.clamp(S.gobernadores[z].relacion + (i === 0 ? 4 : i === F.op.length - 1 ? -5 : 1), -100, 100); }
  moverIndZ(o.ind); if (s.urg) moverIndZ({ imagen: i === 0 ? 1.5 : i === 1 ? 0 : -2.5 }); else if (o.humor >= 5) moverIndZ({ imagen: 0.3, tension: -0.2 });
  Z.sit = Z.sit.filter(x => x !== s);
  log(`${F.titulo}. ${o.t}.`, o.humor >= 0 ? "bueno" : "malo");
  return { ok: true, tipo: o.humor >= 4 ? "bueno" : o.humor >= 0 ? "info" : "malo", msg: `${o.fin ? o.fin + " " : ""}Elegiste: ${o.t.charAt(0).toLowerCase() + o.t.slice(1)}. (${temaZ(F.serv).nombre.toLowerCase()} ${o.sube >= 0 ? "+" : "−"}${Math.abs(o.sube)}${o.costo ? ", " + textoCostoZ(o.costo).toLowerCase().replace("pbi", "PBI") : ""})` };
}
function urgenciaZonas(ev) {
  const Z = S.zon, L = URGENCIAS_Z[Z.esc].filter(u => !Z.usadas.includes(u.id)); if (!L.length) return;
  const U = genPick(L); Z.usadas.push(U.id); Z.ultUrg = S.mes || 1;
  for (const z of U.z) { subirZ(z, U.serv, -8); subirZ(z, "humor", -4); if (U.agua) Z.z[z].agua = 0.9; }
  Z.sit.push({ uid: ++Z.n, id: U.id, urg: true, z: U.z[0], v: "", vence: S.mes || 1 });
  if (typeof titular === "function") titular("Diario El Faro", U.t);
  ev.push({ titulo: `Urgencia: ${U.t}`, texto: `${U.x} Está marcada en el mapa y vence este mes. Situación inspirada en una noticia de ${U.f[0]} (${U.f[1]}).`, tipo: "malo" });
}

// ---------- Cierre de mes ----------
function avanzarZonasMes(ev) {
  const Z = S.zon, nac = esNacionZ(), mes = S.mes || 1, pres = nac ? S.presupuesto : S.presLocal, antes = {}; for (const t of temasZ()) antes[t.id] = promedioZ(t.id);
  for (const p of PROVINCIAS) { const z = Z.z[p.id]; for (const t of temasZ()) z[t.id] = _cl(z[t.id] - 0.1 + ((pres && pres[t.area]) || 0) / 50 + (50 - z[t.id]) * 0.012 + R.gauss() * 0.6); z.agua = z.agua > 0.15 ? z.agua * 0.4 : 0; }
  const li = [];
  for (const p of Z.prog) if (p.fin <= mes) { subirZ(p.z, p.t, p.sube); subirZ(p.z, "humor", 9); li.push(`${p.nombre} en ${zonaGeo(p.z).nombre}`); }
  Z.prog = Z.prog.filter(p => p.fin > mes);
  if (li.length) { moverIndZ({ imagen: Math.min(2, 0.6 * li.length) }); ev.push({ titulo: li.length > 1 ? "Programas terminados" : "Programa terminado", texto: li.join(". ") + ". Ya se nota en el mapa.", tipo: "bueno" }); }
  for (const o of (S.obrasPub && S.obrasPub.obras) || []) if (o.zona && Z.z[o.zona] && o.estado === "terminada" && !o.zonaAp) { o.zonaAp = true; subirZ(o.zona, OBRA_A_TEMA[o.cat] || "humor", 30); subirZ(o.zona, "humor", 8); }
  for (const c of Z.comp.slice()) { const g = zonaGeo(c.z), t = temaZ(c.t), fuera = () => Z.comp.splice(Z.comp.indexOf(c), 1);
    if (Z.z[c.z][c.t] >= c.meta) { subirZ(c.z, "humor", 10); moverIndZ({ imagen: 0.7, legitimidad: 0.5 }); ev.push({ titulo: `Cumpliste en ${g.nombre}`, texto: `Prometiste mejorar ${t.nombre.toLowerCase()} y se nota.`, tipo: "bueno" }); fuera(); }
    else if (c.vence <= mes) { subirZ(c.z, "humor", -13); moverIndZ({ imagen: -1.2, legitimidad: -1 }); ev.push({ titulo: `Promesa incumplida en ${g.nombre}`, texto: `Dijiste que ibas a mejorar ${t.nombre.toLowerCase()} y no pasó. En la entrada hay un cartel con tu nombre y la fecha.`, tipo: "malo" }); fuera(); } }
  const venc = Z.sit.filter(s => s.vence < mes);
  for (const s of venc) { const F = fichaSituacion(s), o = F.op[F.op.length - 1]; for (const z of F.zonas) { subirZ(z, F.serv, Math.min(-5, o.sube)); subirZ(z, "humor", -9); } moverIndZ(s.urg ? { imagen: -1.2, tension: 0.8 } : { imagen: -0.12 }); }
  if (venc.length) ev.push({ titulo: venc.length > 1 ? `${venc.length} situaciones quedaron sin respuesta` : "Una situación quedó sin respuesta", texto: venc.map(s => fichaSituacion(s).titulo).join(". ") + ". Se venció el plazo y el problema creció.", tipo: venc.some(s => s.urg) ? "malo" : "aviso" });
  Z.sit = Z.sit.filter(s => s.vence >= mes);
  for (const p of PROVINCIAS) Z.z[p.id].humor = _cl(Z.z[p.id].humor * 0.75 + humorZObjetivo(p.id) * 0.25);
  // lo que mejora en las zonas se nota, de a poco, en los indicadores generales
  const d = (k, l) => R.clamp((promedioZ(k) - antes[k]) * l, -0.05, 0.6); // descuidarlas pesa poco: ya lo cobra el humor de cada zona
  moverIndZ({ inseguridad: -d("seguridad", 0.35), imagen: R.clamp((promedioZ("humor") - 42) * 0.02, -0.08, 0.5) });
  moverIndZ(nac ? { desempleo: -d("trabajo", 0.02) } : { servicios: d("rutas", 0.1) + d("escuelas", 0.1) + d("salud", 0.1) + d("servicios", 0.1), desempleo: -d("trabajo", 0.03) });
  Z.eq = EQUIPOS_Z; Z.vis = VISITAS_Z; nuevasSituaciones(1 + (R.rand() < 0.7 ? 1 : 0));
  const f = mes - Z.ultUrg; if (!Z.sit.some(s => s.urg) && (Z.usadas.length ? f >= 5 && R.rand() < 0.35 : mes >= 2)) urgenciaZonas(ev);
  Z.hist.push({ m: mes, h: Math.round(promedioZ("humor")) }); if (Z.hist.length > 96) Z.hist.shift();
}

// ---------- Enganches ----------
const _conZonas = orig => function () {
  const Z = zonEst(), ev = orig.apply(this, arguments);
  if (Z && Array.isArray(ev) && !S.perdio && !S.terminoMandato && escalaZonas() === Z.esc) avanzarZonasMes(ev);
  return ev;
};
terminarTrimestre = _conZonas(terminarTrimestre);
finTrimestreLocal = _conZonas(finTrimestreLocal);
iniciarGobierno = (orig => function () { S.zon = null; const r = orig.apply(this, arguments); zonEst(); return r; })(iniciarGobierno);
iniciarGobiernoLocal = (orig => function () { S.zon = null; const r = orig.apply(this, arguments); zonEst(); return r; })(iniciarGobiernoLocal);
// cada obra pública queda ubicada: donde elegiste o donde más falta hace
adjudicarObra = (orig => function () {
  const r = orig.apply(this, arguments), Z = zonEst();
  if (Z && r && r.ok && r.obra) { const t = OBRA_A_TEMA[r.obra.cat] || "humor"; r.obra.zona = Z.obraEn && Z.z[Z.obraEn] ? Z.obraEn : PROVINCIAS.slice().sort((a, b) => Z.z[a.id][t] - Z.z[b.id][t])[0].id; Z.obraEn = null; r.msg += ` Se hace en ${zonaGeo(r.obra.zona).nombre}.`; }
  return r;
})(adjudicarObra);
// el humor de cada zona mueve el voto de esa zona en la reelección
calcularEleccionReel = (orig => function () {
  const Z = zonEst(); if (!Z) return orig.apply(this, arguments);
  const Rl = reel(), v = Rl.visitas, med = promedioZ("humor"); Rl.visitas = { ...v };
  for (const p of PROVINCIAS) Rl.visitas[p.id] = (v[p.id] || 0) + R.clamp((Z.z[p.id].humor - med) * 0.15, -4, 4);
  try { return orig.apply(this, arguments); } finally { Rl.visitas = v; }
})(calcularEleccionReel);
