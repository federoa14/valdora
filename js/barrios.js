// =============================================================
//  VALDORA - La ciudad por barrios (solo intendencia, en las
//  ciudades con mapa real: ver js/geo_reales.js)
//   - seis servicios por barrio y el humor de los vecinos
//   - cuadrillas, mejoras grandes y recorridas
//   - reclamos con plazo, urgencias tomadas de noticias reales
//   - área de innovación, secretarios, concejales uno por uno,
//     promesas de campaña, obras ubicadas y entrevistas
//  No toca el DOM. La pantalla está en js/ui_barrios.js.
// =============================================================

const SERVICIOS_B = [
  { id: "luz", nombre: "Iluminación", corto: "Luz", ico: "💡", area: "alumbrado", sec: "servicios", malo: "a oscuras", bueno: "bien iluminado",
    chico: { nombre: "Cambiar lámparas quemadas", costo: 1, sube: 13 }, grande: { nombre: "Plan LED para todo el barrio", costo: 5, meses: 3, sube: 38 } },
  { id: "calles", nombre: "Calles", corto: "Calles", ico: "🛣️", area: "obras", sec: "obras", malo: "calles rotas", bueno: "calles en buen estado",
    chico: { nombre: "Bacheo y repaso de calles de tierra", costo: 1.2, sube: 11 }, grande: { nombre: "Asfalto y cordón cuneta", costo: 9, meses: 4, sube: 36 } },
  { id: "agua", nombre: "Agua, cloacas y desagües", corto: "Agua", ico: "🚰", area: "obras", sec: "obras", malo: "sin desagües", bueno: "red en buen estado",
    chico: { nombre: "Limpiar zanjas y destapar cañerías", costo: 1.2, sube: 10 }, grande: { nombre: "Ampliar la red de agua y cloacas", costo: 10, meses: 4, sube: 36 } },
  { id: "limpieza", nombre: "Limpieza", corto: "Limpieza", ico: "🧹", area: "recoleccion", sec: "servicios", malo: "con basurales", bueno: "limpio",
    chico: { nombre: "Operativo de limpieza", costo: 0.8, sube: 14 }, grande: { nombre: "Contenedores y recolección diaria", costo: 4, meses: 2, sube: 34 } },
  { id: "seguridad", nombre: "Seguridad", corto: "Seguridad", ico: "🛡️", area: "seguridad", sec: "seguridad", malo: "inseguro", bueno: "tranquilo",
    chico: { nombre: "Corredor seguro a la salida de la escuela", costo: 1, sube: 10 }, grande: { nombre: "Cámaras y guardia urbana", costo: 5, meses: 3, sube: 32 } },
  { id: "salud", nombre: "Salud", corto: "Salud", ico: "🩺", area: "social", sec: "social", malo: "sin atención cerca", bueno: "bien atendido",
    chico: { nombre: "Operativo de salud en la plaza", costo: 1, sube: 10 }, grande: { nombre: "Centro de salud del barrio", costo: 8, meses: 4, sube: 38 } },
];
const servB = id => SERVICIOS_B.find(s => s.id === id);
// los costos de barrio, contra una caja que mueve unos 9 puntos por mes
const COSTO_B = 0.5, r1 = v => Math.round(v * 10) / 10;
const CUADRILLAS_MES = 3, RECORRIDAS_MES = 2;
const OBRA_A_SERVICIO = { bacheo: "calles", luminarias: "luz", plazas: "humor", csalud: "salud", pluviales: "agua", cloacas: "agua", terminal: "calles", viviendas: "humor" };

const SECRETARIAS_B = [
  { id: "obras", nombre: "Obras públicas", atiende: "calles y agua" }, { id: "servicios", nombre: "Servicios públicos", atiende: "luz y limpieza" },
  { id: "seguridad", nombre: "Seguridad", atiende: "seguridad" }, { id: "social", nombre: "Salud y desarrollo social", atiende: "salud" },
  { id: "innovacion", nombre: "Innovación", atiende: "proyectos de tecnología" },
];

// ---------- Innovación: cada proyecto cambia algo que se ve ----------
const INNOVACION_B = [
  { id: "telegestion", nombre: "Luces LED con telegestión", ico: "💡", costo: 3, meses: 3, texto: "Cada farol avisa solo cuando se apaga.", efecto: "La iluminación deja de caer y mejora un poco cada mes en toda la ciudad." },
  { id: "sensores", nombre: "Sensores en el río y los arroyos", ico: "🌊", costo: 2.5, meses: 3, texto: "Miden la altura del agua y avisan antes de que llegue a las casas.", efecto: "Las crecientes hacen la mitad de daño." },
  { id: "app", nombre: "App de reclamos del vecino", ico: "📱", costo: 1.5, meses: 2, texto: "Foto, ubicación y seguimiento de cada pedido.", efecto: "Tenés un mes más para resolver cada reclamo y ves el estado exacto de todos los barrios." },
  { id: "semaforos", nombre: "Semáforos inteligentes", ico: "🚦", costo: 3, meses: 4, texto: "Se coordinan según el tránsito y dan paso a las ambulancias.", efecto: "Calles, seguridad y salud mejoran un poco cada mes." },
  { id: "tramites", nombre: "Trámites digitales", ico: "🖥️", costo: 2, meses: 3, texto: "Habilitaciones, tasas y turnos sin hacer cola.", efecto: "Entra algo más de plata todos los meses y sube la legitimidad." },
  { id: "gps", nombre: "Camiones de basura con GPS", ico: "🚛", costo: 1.5, meses: 2, texto: "Se sabe por dónde pasó cada camión y por dónde no.", efecto: "La limpieza mejora un poco cada mes en toda la ciudad." },
  { id: "solar", nombre: "Paneles solares en edificios municipales", ico: "☀️", costo: 4.5, meses: 4, texto: "Escuelas, centros de salud y oficinas generan parte de su energía.", efecto: "Baja la factura de luz: ahorro fijo todos los meses." },
  { id: "datos", nombre: "Portal de datos abiertos", ico: "📊", costo: 0.8, meses: 2, texto: "Gastos, sueldos y licitaciones a la vista de todos.", efecto: "Sube la legitimidad y baja el riesgo de escándalos." },
];

// ---------- Promesas ----------
const _bs = () => Object.values(S.bar.b), _prom = k => _bs().reduce((a, b) => a + b[k], 0) / Math.max(1, _bs().length);
const PROMESAS_B = [
  { id: "luz", nombre: "Luz en todas las cuadras", meta: "Ningún barrio con iluminación menor a 50", mide: () => Math.min(..._bs().map(b => b.luz)), ok: v => v >= 50 },
  { id: "calles", nombre: "Calles sin pozos", meta: "Promedio de calles de 65 o más", mide: () => _prom("calles"), ok: v => v >= 65 },
  { id: "agua", nombre: "Que no se inunde ningún barrio", meta: "Ningún barrio con agua y desagües menor a 45", mide: () => Math.min(..._bs().map(b => b.agua)), ok: v => v >= 45 },
  { id: "limpieza", nombre: "Ni un basural", meta: "Ningún barrio con limpieza menor a 50", mide: () => Math.min(..._bs().map(b => b.limpieza)), ok: v => v >= 50 },
  { id: "seguridad", nombre: "Barrios más tranquilos", meta: "Promedio de seguridad de 65 o más", mide: () => _prom("seguridad"), ok: v => v >= 65 },
  { id: "salud", nombre: "Un centro de salud cerca", meta: "Inaugurar dos centros de salud", mide: () => S.bar.cuenta.salud || 0, ok: v => v >= 2 },
  { id: "cuentas", nombre: "Cuentas ordenadas", meta: "Terminar con caja positiva y menos deuda que al asumir", mide: () => S.ind.caja, ok: v => v > 0 && S.ind.deuda <= S.bar.deuda0 },
  { id: "innova", nombre: "Una ciudad moderna", meta: "Poner en marcha tres proyectos de innovación", mide: () => Object.values(S.bar.inno).filter(x => x === "listo").length, ok: v => v >= 3 },
];

// ---------- Reclamos de los vecinos ----------
// {b} barrio, {c} calle, {v} vecino o vecina. Opciones: caja (costo), s (servicio del reclamo), h (humor), ind (indicadores)
const RECLAMOS_B = [
  { id: "farol", serv: "luz", t: "Cuadra a oscuras en {c}", x: "{v} junta firmas: en {c} hay seis lámparas quemadas y ya hubo dos arrebatos.", op: [["Mandar la cuadrilla esta semana", 0.8, 12, 7], ["Cambiar solo las de la esquina", 0.3, 4, 1], ["Contestar que está en el cronograma", 0, -2, -5]] },
  { id: "cable", serv: "luz", t: "Un poste a punto de caerse en {c}", x: "El poste de {c} quedó inclinado después de la última tormenta. Los chicos pasan por abajo para ir a la escuela.", op: [["Reemplazarlo ya", 1, 9, 7], ["Vallar y pedirle a la empresa de energía", 0.2, 2, 0], ["Esperar el informe técnico", 0, -4, -7, { imagen: -0.5 }]] },
  { id: "pozo", serv: "calles", t: "El pozo de {c} se tragó una moto", x: "{v} terminó en la guardia. El pozo tiene un cartel pintado por los vecinos: «Bienvenidos a la pileta».", op: [["Bachear la cuadra entera", 1.2, 11, 7], ["Tapar el pozo con tierra", 0.3, 3, 0], ["Pagarle el arreglo de la moto y nada más", 0.3, -1, -1]] },
  { id: "barro", serv: "calles", t: "No entra la ambulancia por {c}", x: "Llovió y {c} es puro barro. El remis te deja a tres cuadras y la ambulancia no quiere entrar.", op: [["Entoscar y abrir cunetas", 1.5, 14, 8], ["Pasar la máquina una vez", 0.5, 5, 2], ["Pedir paciencia hasta que seque", 0, -3, -7]] },
  { id: "loma", serv: "calles", t: "Piden un reductor de velocidad en {c}", x: "Corren picadas en {c} los viernes a la noche. La comisión vecinal quiere un lomo de burro; los colectiveros, no.", op: [["Hacer el reductor y señalizar", 0.6, 5, 6], ["Poner controles de tránsito", 0.4, 2, 2, { inseguridad: -0.4 }], ["No hacer nada para no pelear con nadie", 0, -2, -4]] },
  { id: "cloaca", serv: "agua", t: "Desborda la cloaca en {c}", x: "Hace nueve días que corre agua servida por {c}. {v} no puede abrir la ventana.", op: [["Destapar y cambiar el tramo roto", 1.6, 13, 8], ["Mandar el camión desagotador", 0.5, 4, 2], ["Echarle la culpa a la gestión anterior", 0, -5, -7, { imagen: -0.4 }]] },
  { id: "presion", serv: "agua", t: "Sale un hilo de agua en {b}", x: "A la tarde no sube el agua a los tanques. «Me baño a las cinco de la mañana», cuenta {v}.", op: [["Instalar una bomba de refuerzo", 1.5, 12, 7], ["Repartir agua con camiones", 0.7, 2, 3], ["Pedir que cuiden el agua", 0, -3, -6]] },
  { id: "zanja", serv: "agua", t: "Zanja tapada en {c}", x: "Con dos horas de lluvia el agua entra a cuatro casas de {c}. Los vecinos ya tienen las bolsas de arena listas.", op: [["Limpiar todas las zanjas del barrio", 1, 11, 7], ["Destapar solo esa cuadra", 0.4, 4, 2], ["Prometer un estudio hidráulico", 0, -3, -4]] },
  { id: "basural", serv: "limpieza", t: "Un basural le gana a la vereda en {c}", x: "Empezó con unas ramas y ya hay heladeras. {v} cuenta que descargan de noche, desde una camioneta.", op: [["Limpiar y poner un punto verde", 1, 15, 8], ["Limpiar una vez", 0.5, 7, 2], ["Multar a quien tira, si aparece", 0.1, -2, -3]] },
  { id: "camion", serv: "limpieza", t: "El camión de la basura no pasa por {b}", x: "Tercera semana sin recolección regular. Los perros hacen el resto.", op: [["Reforzar el recorrido con horas extra", 0.8, 11, 6], ["Reunirte con el gremio de recolectores", 0.2, 5, 2, { tension: -0.5 }], ["Descontar el día a quien faltó", 0, 2, 0, { tension: 1.2 }]] },
  { id: "poda", serv: "limpieza", t: "Ramas acumuladas en {c}", x: "Podaron hace un mes y las ramas siguen ahí. Apareció una víbora y ahora el barrio entero opina.", op: [["Sacar todo con la chipeadora", 0.6, 9, 5], ["Pedir que cada uno embolse lo suyo", 0, -1, -4]] },
  { id: "robos", serv: "seguridad", t: "Tres robos en una semana en {c}", x: "El kiosco de {v} bajó la persiana a las siete. El grupo de WhatsApp del barrio ya habla de justicia por mano propia.", op: [["Guardia urbana fija dos meses", 1.2, 12, 7, { inseguridad: -0.5 }], ["Pedir más patrulleros a la Provincia", 0, 3, 1], ["Decir que la seguridad es provincial", 0, -4, -7, { imagen: -0.5 }]] },
  { id: "terreno", serv: "seguridad", t: "Un terreno abandonado preocupa a {b}", x: "El baldío de {c} tiene pastos de dos metros. Los vecinos cruzan la calle para no pasar cerca.", op: [["Desmalezar y cobrarle al dueño", 0.6, 9, 6], ["Intimar al dueño por carta", 0, 1, -2], ["Expropiarlo para hacer una plaza", 2, 10, 10, { tension: 0.6 }]] },
  { id: "salita", serv: "salud", t: "Sin pediatra en {b}", x: "La salita atiende dos mañanas por semana. {v} hizo cola desde las cinco y no consiguió turno.", op: [["Contratar pediatra y enfermería", 1.4, 13, 8], ["Sumar un operativo mensual", 0.5, 5, 3], ["Derivar todo al hospital", 0, -5, -6]] },
  { id: "dengue", serv: "salud", t: "Mosquitos y miedo al dengue en {b}", x: "Hay patios inundados y cubiertas con agua. En la escuela ya faltan chicos con fiebre.", op: [["Fumigar y descacharrar casa por casa", 1.1, 12, 7], ["Repartir repelente y folletos", 0.4, 4, 2], ["Esperar a que baje la temperatura", 0, -6, -7]] },
  { id: "perros", serv: "salud", t: "Jauría suelta en {c}", x: "Once perros sin dueño y un cartero que ya no quiere entrar. Las proteccionistas piden castraciones, no jaulas.", op: [["Móvil de castración gratuito", 0.7, 8, 6], ["Llevarlos a un refugio", 0.4, 4, -1], ["Dejarlo para más adelante", 0, -3, -4]] },
];

// ---------- Urgencias: situaciones inspiradas en noticias de cada ciudad ----------
// Los hechos salen de la nota citada; las decisiones y lo que pasa después son del juego.
const URGENCIAS_B = {
  gualeguaychu: [
    { id: "g_creciente", tipo: "agua", b: ["b8", "b1", "b2"], ico: "🌊", t: "El río Gualeguaychú pasó el nivel de evacuación", x: "El agua corta calles en Munilla, por Goldaracena, Chalup y Tala. Hay familias que ya se fueron por su cuenta y otras que no quieren dejar la casa sola.",
      op: [["Evacuar y abrir dos centros con comida y abrigo", 5, 10, "La mayoría sale a tiempo. Una vecina te abraza en el gimnasio: «Por lo menos vinieron»."], ["Ayudar solo a quienes lo pidan", 2, -2, "Alcanza para la primera noche. A la segunda hay que salir con botes."], ["Esperar a que baje", 0, -14, "El agua entra a más casas y la foto de una familia en el techo recorre el país."]],
      f: ["Elonce", "30/12/2026", "https://www.elonce.com/sociedad/la-creciente-del-rio-supero-los-4-15-metros-y-obligo-a-cortar-calles-en-un-barrio-de-gualeguaychu.htm"] },
    { id: "g_demaria", serv: "luz", b: ["b5"], ico: "💡", t: "Vecinos piden luz y controles en el bulevar De María", x: "Después de un choque fatal, el barrio reclama iluminación y controles de velocidad. Piden una reunión esta semana, no una nota.",
      op: [["Iluminar el bulevar y poner reductores", 3.5, 26, "En un mes el bulevar tiene luz. En la primera noche hay mates en la vereda."], ["Controles de velocidad los fines de semana", 0.8, 7, "Bajan las corridas mientras está el control. Cuando se va, vuelven."], ["Responder que la obra ya está en estudio", 0, -8, "Cortan el bulevar con velas. La nota sale en todos los medios."]],
      f: ["GualeDigital", "27/12/2026", "https://gualedigital.com.ar/tras-el-siniestro-fatal-vecinos-reclaman-iluminacion-y-controles-en-boulevard-de-maria/"] },
    { id: "g_casas", serv: "seguridad", b: ["b12"], ico: "🏠", t: "Sesenta casas terminadas a medias y sin entregar", x: "Tres años de espera. Las viviendas se deterioran y las familias amenazan con ocuparlas. La obra depende de varios organismos.",
      op: [["Poner plata municipal y terminar los servicios", 6, 14, "Se entregan las primeras veinte. El resto ya tiene fecha."], ["Gestionar con la Provincia y cuidar el predio", 1.5, 3, "Ganás tiempo, pero la fecha sigue sin aparecer."], ["Decir que no es tema del municipio", 0, -10, "Las familias acampan en la puerta de la Municipalidad."]],
      f: ["R2820", "24/12/2026", "https://www.r2820.com/noticias/2026/12/24/124621-las-ramas-tres-anos-de-espera-y-casas-que-se-deterioran-sin-ser-entregadas-a-60-familias"] },
    { id: "g_ripio", serv: "calles", b: ["b4", "b11"], ico: "🚜", t: "Cuatro zonas piden que repasen las calles de tierra", x: "Los Paraísos, Palavecino y Calle de las Tropas juntan pedidos. Hay una sola motoniveladora en condiciones.",
      op: [["Alquilar dos máquinas y hacer todo junto", 3, 18, "En dos semanas se puede circular. Hasta la próxima lluvia fuerte, por lo menos."], ["Ir zona por zona con la máquina propia", 1, 7, "Los primeros están conformes. Los últimos cuentan los días."], ["Priorizar solo el acceso principal", 0.4, -3, "El colectivo entra; las calles internas siguen igual."]],
      f: ["R2820", "29/11/2026", "https://www.r2820.com/noticias/2026/11/29/122580-por-pedido-de-vecinos-repasan-calles-de-tierra-y-ripio-en-cuatro-zonas-de-la-ciudad"] },
    { id: "g_redes", serv: "agua", b: ["b9", "b13"], ico: "🚰", t: "Cientos de roturas en un mes en agua y cloacas", x: "Las cuadrillas no dan abasto: más de quinientas intervenciones en octubre. La red es vieja y cada arreglo rompe un metro más allá.",
      op: [["Renovar los tramos más viejos", 6, 24, "Bajan las roturas a la mitad."], ["Sumar una cuadrilla de guardia", 2, 9, "Se atiende más rápido, aunque la red sigue siendo la misma."], ["Seguir emparchando", 0, -7, "En la tercera rotura de la misma cuadra ya nadie te cree."]],
      f: ["El Día", "Octubre de 2026", "https://www.eldiaonline.com/realizaron-mas-de-580-intervenciones-en-las-redes-de-agua-y-cloacas-durante-octubre"] },
    { id: "g_caniles", serv: "salud", b: ["b6"], ico: "🐕", t: "La Justicia pide informes por los caniles", x: "Un juzgado intimó al municipio a informar cómo están las obras del refugio de animales. Hay plazo y hay cámaras.",
      op: [["Terminar la obra y abrirla a las proteccionistas", 2, 12, "El juzgado da por cumplida la intimación."], ["Contestar en regla y hacer lo mínimo", 0.6, 3, "El expediente sigue abierto."], ["Apelar", 0.2, -6, "Los animales siguen igual y la foto del canil te persigue.", { legitimidad: -2 }]],
      f: ["Diario El Argentino", "2026", "https://diarioelargentino.com/gualeguaychu/caniles-en-gualeguaychu-la-justicia-intimo-al-municipio-a-informar-sobre-las-obras.htm"] },
  ],
  cdeluruguay: [
    { id: "u_creciente", tipo: "agua", b: ["b10", "b1"], ico: "🌊", t: "El río Uruguay sigue creciendo", x: "Más de cien milímetros en una semana, granizo y el río arriba de los cinco metros. En las zonas bajas ya hay familias que tienen que salir.",
      op: [["Evacuar y sostener a cada familia hasta que baje", 5, 10, "Once familias duermen secas. Cuando vuelven, encuentran una cuadrilla limpiando."], ["Repartir colchones y bolsas de arena", 2, -2, "Algunas casas zafan. Otras, no."], ["Monitorear la situación", 0, -14, "El agua no lee los partes. Hay que evacuar de noche."]],
      f: ["03442", "24/12/2026", "https://03442.com.ar/2026/12/concepcion-del-uruguay-el-rio-uruguay-alcanzo-los-529-metros-y-sigue-en-creciente-tras-el-temporal/"] },
    { id: "u_oeste", serv: "calles", b: ["b9", "b7"], ico: "🌧️", t: "La zona oeste: intransitable, anegada y sin luz", x: "Los vecinos de Las Lomas mandan videos: autos encajados, agua en los patios y cuadras enteras a oscuras.",
      op: [["Plan de emergencia: ripio, cunetas y faroles", 5, 20, "Tres semanas de máquinas. No es asfalto, pero se puede salir de casa."], ["Entoscar solo las calles del colectivo", 2, 8, "El colectivo vuelve a entrar."], ["Pedir que esperen a que seque", 0, -10, "El próximo video lo filman en la puerta de tu despacho."]],
      f: ["03442", "26/12/2026", "https://03442.com.ar/2026/12/reclamos-vecinales-en-la-zona-oeste-de-concepcion-del-uruguay-calles-intransitables-anegamientos-y-falta-de-luces-ver-videos/"] },
    { id: "u_150", serv: "luz", b: ["b11"], ico: "💡", t: "150 Viviendas reclama por las luces públicas", x: "Varias cuadras del barrio llevan semanas a oscuras. Los que vuelven tarde del trabajo caminan con la linterna del celular.",
      op: [["Recambio completo a LED", 3.5, 28, "El barrio amanece con luz nueva. Literalmente: la dejaron prendida de día."], ["Reparar las que se puedan", 1, 10, "Vuelven a andar la mitad."], ["Pasar el pedido a la cooperativa", 0, -8, "La cooperativa te lo devuelve con sello de recibido."]],
      f: ["03442", "15/12/2026", "https://03442.com.ar/2026/12/vecinos-del-barrio-150-viviendas-reclaman-por-luces-publicas/"] },
    { id: "u_basural", serv: "limpieza", b: ["b6", "b7"], ico: "🗑️", t: "Un basural invade la calle sobre 12 de Octubre", x: "Empezó como un montículo y ya ocupa media calzada. Los vecinos denuncian que descargan camiones de noche.",
      op: [["Limpiar, iluminar y poner cámara", 2.5, 24, "Al mes hay pasto donde había basura. La cámara multa a un volquetero."], ["Limpiar una vez por semana", 1, 9, "Se limpia los lunes. Los martes ya hay bolsas."], ["Poner un cartel de prohibido", 0.1, -7, "El cartel termina adentro del basural."]],
      f: ["El Monterizo", "28/12/2026", "https://elmonterizo.com/vecinos-de-concepcion-del-uruguay-denuncian-un-basural-que-ya-invade-la-calle"] },
    { id: "u_derrame", serv: "agua", b: ["b0"], ico: "🚱", t: "Derrame cloacal en pleno centro", x: "En Ugarteche y 8 de Junio corre líquido cloacal frente a los comercios. Los gastronómicos piden una respuesta hoy.",
      op: [["Romper y cambiar la cañería", 4, 22, "Dos semanas de calle cortada y después nadie se acuerda. Así son las buenas obras."], ["Bombear y desinfectar", 1.2, 6, "El olor se va el jueves y vuelve el sábado."], ["Esperar el informe del ente", 0, -9, "Los comerciantes sirven café con barbijo como protesta."]],
      f: ["La Pirámide", "07/10/2026", "https://www.lapiramide.net/noticias/2026/10/07/360489-derrame-cloacal-genera-preocupacion-en-pleno-centro-de-concepcion-del-uruguay"] },
    { id: "u_tanque", serv: "agua", b: ["b4", "b1"], ico: "🚰", t: "Miles de litros de agua potable se pierden en un viejo tanque", x: "Un vecino filmó el derroche en el antiguo tanque ferroviario. Mientras tanto, hay barrios con poca presión.",
      op: [["Reparar el tanque y sumarlo a la red", 3, 16, "Sube la presión en medio barrio."], ["Cerrar la llave", 0.3, 5, "Se corta el derroche."], ["Discutir de quién es el tanque", 0, -6, "El agua sigue corriendo mientras se discute."]],
      f: ["03442", "Octubre de 2026", "https://03442.com.ar/2026/10/concepcion-del-uruguay-alertan-por-un-masivo-derroche-de-agua-potable-en-el-antiguo-tanque-ferroviario-ver-video/"] },
  ],
  concordia: [
    { id: "c_tormenta", tipo: "agua", b: ["b13", "b0", "b6"], ico: "⛈️", t: "160 milímetros en una tormenta: desborda el Manzores", x: "Las bombas de la Defensa Sur trabajan al máximo. Carretera La Cruz quedó sin energía por seguridad y hay calles del centro bajo agua.",
      op: [["Bombas extra, evacuación y cuadrillas toda la noche", 6, 9, "A la mañana hay barro, pero no hay heridos."], ["Atender primero a Carretera La Cruz", 3, 0, "La zona más baja sale a tiempo. El centro te reclama la demora."], ["Confiar en las bombas", 0, -15, "Una bomba se para a las tres de la mañana."]],
      f: ["Mirador Provincial", "30/12/2026", "https://www.miradorprovincial.com/2026/12/30/fuertes-lluvias-en-concordia-ocasionaron-anegamientos-e-inundaciones/"] },
    { id: "c_rio", tipo: "agua", b: ["b13", "b1", "b10"], ico: "🌊", t: "Familias evacuadas por la crecida del río Uruguay", x: "El río pasó el nivel de evacuación. Hay más de veinte familias en centros municipales y otras tantas se fueron con parientes.",
      op: [["Sostener los centros y ayudar a la vuelta", 5, 10, "Cuando baja el agua, cada familia vuelve con colchones, lavandina y un número para llamar."], ["Dar ayuda por una semana", 2, -2, "La semana termina antes que la creciente."], ["Pedir que se arreglen con familiares", 0, -14, "La respuesta la dan los clubes y las parroquias. Y lo cuentan."]],
      f: ["Mirador Provincial", "28/12/2026", "https://www.miradorprovincial.com/2026/12/28/el-rio-sigue-creciendo-en-concordia-y-detallaron-cuantas-familias-fueron-evacuadas/"] },
    { id: "c_mosquitos", serv: "salud", b: ["b11"], ico: "🦟", t: "Mosquitos y abandono en Centenario", x: "Una pileta abandonada, montículos de tierra en Nogoyá y Teniente Ibáñez, y nadie que fumigue. Los vecinos sacan fotos con fecha.",
      op: [["Fumigar, vaciar la pileta y limpiar", 2, 22, "Se puede volver a cenar en el patio."], ["Fumigar una vez", 0.6, 7, "Dura lo que dura el veneno."], ["Repartir folletos", 0.1, -7, "Los usan para espantar mosquitos."]],
      f: ["El Diario", "17/12/2026", "https://www.eldiario.com.ar/2026/12/17/mosquitos-y-abandono-en-el-barrio-centenario-de-concordia-el-reclamo-vecinal/"] },
    { id: "c_cloacal", serv: "agua", b: ["b12", "b8"], ico: "⚖️", t: "La Justicia ordena frenar un derrame cloacal", x: "Un fallo obliga al municipio a detener un derrame que daña el ambiente. Hay plazos y multas por cada día de demora.",
      op: [["Hacer la obra que pide el fallo", 6, 24, "El arroyo tarda en limpiarse, pero el caño ya no pierde."], ["Obra provisoria y pedido de prórroga", 2, 7, "El juzgado te da tres meses. Los vecinos, menos."], ["Apelar", 0.3, -10, "Perdés la apelación y pagás la multa.", { legitimidad: -3, caja: -1 }]],
      f: ["Concordia1021digital", "21/10/2026", "https://concordia1021digital.com.ar/2026/10/21/la-justicia-ordeno-a-la-municipalidad-de-concordia-frenar-un-derrame-cloacal-que-produce-dano-ambiental/"] },
    { id: "c_compras", serv: "limpieza", b: ["b0"], ico: "🧾", t: "Preguntan por las compras de la emergencia hídrica", x: "Un medio publica que se gastaron más de cien millones en compras de urgencia y pide las facturas. La oposición quiere una sesión especial.",
      op: [["Publicar todas las facturas", 0.3, 4, "Aparece un sobreprecio chico y lo denunciás vos.", { legitimidad: 4, imagen: 1 }], ["Contestar con un comunicado", 0, 0, "El tema baja de la tapa, no del Concejo.", { legitimidad: -1 }], ["No responder", 0, -4, "El silencio ocupa tres notas más.", { legitimidad: -4, imagen: -2 }]],
      f: ["El Diario", "15/12/2026", "https://www.eldiario.com.ar/2026/12/15/los-128-millones-de-la-emergencia-hidrica-en-concordia-y-ahora-que/"] },
    { id: "c_tierras", serv: "agua", b: ["b9", "b2"], ico: "🏚️", t: "Lotes entregados sin agua ni luz", x: "Familias que recibieron terrenos denuncian que no hay ningún servicio. Algunas ya levantaron la casilla.",
      op: [["Llevar agua, luz y apertura de calles", 6, 20, "El loteo pasa a ser barrio."], ["Canillas comunitarias y un cronograma", 1.8, 8, "Hay agua a cien metros. Falta el resto."], ["Frenar las entregas y revisar todo", 0.3, -4, "Se ordena el registro, pero las familias siguen sin agua.", { legitimidad: 1 }]],
      f: ["Examedia", "2026", "https://www.examedia.com.ar/portada/post/88405768"] },
    { id: "c_corte", serv: "luz", b: ["b14", "b16"], ico: "⚡", t: "Falla una línea aérea y media ciudad queda a oscuras", x: "El corte dura horas. El servicio no es del municipio, pero el teléfono que suena es el tuyo.",
      op: [["Generadores para hospital, bombas y semáforos", 2, 10, "Se nota poco. Eso es lo bueno."], ["Reclamar a la distribuidora en público", 0, 3, "La empresa promete una inversión."], ["Avisar que no es competencia municipal", 0, -7, "Tenías razón. Nadie te la da."]],
      f: ["Elonce", "02/10/2026", "https://www.elonce.com/temas/falla"] },
  ],
};

// ---------- Lo que dicen los vecinos en las recorridas ----------
const VOCES_B = {
  luz: [["De noche no salgo ni a sacar la basura. En {c} no anda una sola lámpara.", "Mi hija me llama desde la parada y viene hablando hasta la puerta. Está todo oscuro."], ["Pusieron luces, pero la mitad titila.", "La avenida está bien. Las de adentro, según el día."], ["Desde que hay luz volvimos a sacar las sillas a la vereda."]],
  calles: [["Rompí el tren delantero en {c}. ¿A quién le mando la factura?", "Cuando llueve, el chico va a la escuela con bolsas en las zapatillas."], ["Taparon un pozo y dejaron otro al lado.", "Se puede andar, despacito."], ["La calle quedó bien. Ahora pasan demasiado rápido, vea."]],
  agua: [["Con dos gotas ya tengo el agua en la cocina.", "La cloaca de {c} se tapa cada quince días. El olor no se lo deseo a nadie."], ["La presión sube y baja, como todo.", "Limpiaron la zanja. Habría que hacerlo antes de que llueva."], ["Este año no entró el agua. Toco madera."]],
  limpieza: [["El baldío de {c} es un basural y hay ratas así.", "El camión pasa cuando quiere. Los perros pasan siempre."], ["Limpian, pero a la semana está igual.", "Faltan contenedores. La gente deja la bolsa donde puede."], ["El barrio está limpio. Dígales a los muchachos del camión."]],
  seguridad: [["Me robaron dos veces en el año. La segunda ya ni hice la denuncia.", "Cierro el negocio a las siete porque después no queda nadie."], ["Hay días tranquilos y días que no.", "La guardia pasa, saluda y sigue."], ["Se puede caminar. No es poco."]],
  salud: [["Para un turno hay que ir a las cinco de la mañana. Y rezar.", "La salita está cerrada más días que abierta."], ["Atienden bien, pero falta pediatra.", "Hay turnos, dentro de un mes."], ["La doctora de la salita conoce a mis hijos por el nombre."]],
};

// ---------- Básicos ----------
function hayBarriosReales() { return !!(S && S.cfg && S.cfg.objetivo === "intendente" && typeof GEO_REALES !== "undefined" && GEO_REALES[ciudadActual().id]); }
function barriosActivos() { return hayBarriosReales() && S.fase === "gobiernoLocal"; }
function geoCiudad() { return GEO_REALES[ciudadActual().id]; }
function geoBarrio(id) { return geoCiudad().barrios.find(b => b.id === id); }
const _acB = (v, a = 3, b = 98) => R.clamp(v, a, b);
function calleDe(bid) { const l = geoBarrio(bid).calles.filter(c => !/^Calle \d+$|ex \d+|Pista|^\d+ de[l]? Oeste/i.test(c)); return genPick(l.length ? l : geoBarrio(bid).calles.concat("la calle principal")); }

function barEst() {
  if (!barriosActivos()) return null;
  if (!S.bar || S.bar.ciudad !== ciudadActual().id) iniciarBarrios();
  return S.bar;
}
function iniciarBarrios() {
  const base = { capital: 66, conurbano: 53, agro: 50, norte: 41 };
  S.bar = { ciudad: ciudadActual().id, b: {}, n: 0, cuad: CUADRILLAS_MES, rec: RECORRIDAS_MES, mejoras: [], recl: [], comp: [], usadas: [], conc: [], gab: {}, prom: null, promN: mandatoN(), inno: {}, cuenta: {}, favores: [], deuda0: S.ind.deuda, entre: null, ultUrg: S.mes || 1, hist: [] };
  for (const g of geoCiudad().barrios) {
    const v = base[g.perfil] || 50, az = () => R.gauss() * 7, t = g.tierra == null ? 0.4 : g.tierra;
    S.bar.b[g.id] = { luz: _acB(v + az()), calles: _acB((v + 88 - 58 * t) / 2 + az() * 0.6), agua: _acB(v + 3 - Math.min(26, g.agua * 80) + az()), limpieza: _acB(v + az()), seguridad: _acB(v - 2 + az()), salud: _acB(v + az()), humor: 55, visto: 0, inund: 0, asf: 0 };
    S.bar.b[g.id].humor = humorObjetivo(g.id);
  }
  for (const s of SECRETARIAS_B) S.bar.gab[s.id] = nuevoSecretario();
  armarConcejales();
  nuevosReclamos(2);
}
function nuevoSecretario() { return { nombre: genPersona(), gestion: Math.round(R.clamp(55 + R.gauss() * 17, 15, 95)), honestidad: Math.round(R.clamp(62 + R.gauss() * 20, 8, 98)), desde: S.mes || 1, visto: false }; }
function promedioBarrio(id) { const b = S.bar.b[id]; return SERVICIOS_B.reduce((a, s) => a + b[s.id], 0) / SERVICIOS_B.length; }
function peoresServicios(id) { const b = S.bar.b[id]; return SERVICIOS_B.slice().sort((x, y) => b[x.id] - b[y.id]); }
function promedioCiudad(k) { let a = 0, t = 0; for (const g of geoCiudad().barrios) { const v = S.bar.b[g.id][k]; a += v * g.pob; t += g.pob; } return a / t; }
function humorObjetivo(id) { const p = peoresServicios(id).map(s => S.bar.b[id][s.id]); const malo = (p[0] + p[1]) / 2; return _acB(promedioBarrio(id) * 0.5 + malo * 0.3 + (S.ind.imagen || 50) * 0.2 + 4 - 3 * S.bar.recl.filter(r => r.b === id).length); }
// los datos exactos se conocen después de recorrer el barrio (o con la app de reclamos)
function datoExacto(id) { const v = S.bar.b[id].visto; return S.bar.inno.app === "listo" || (v && (S.mes || 1) - v < 8); }
function palabraNivel(v) { return v < 30 ? "Crítico" : v < 45 ? "Malo" : v < 60 ? "Regular" : v < 76 ? "Bueno" : "Muy bueno"; }
function pagarB(c) { if (!c) return true; if (S.ind.caja < c) return false; aplicarLocal({ caja: -c }); return true; }
const _sinCaja = c => ({ ok: false, tipo: "aviso", msg: `No alcanza la caja: cuesta ${fmt(c, 1)} y tenés ${fmt(S.ind.caja, 1)}.` });
function subirServicio(bid, sid, v) { const b = S.bar.b[bid]; if (!b) return 0; if (sid === "humor") { b.humor = _acB(b.humor + v); return v; } const a = b[sid]; b[sid] = _acB(a + (v > 0 ? v * (a > 75 ? 0.6 : 1) : v)); return b[sid] - a; }

// ---------- Mejorar un barrio ----------
function costoMejora(bid, sid, grande) { const M = servB(sid)[grande ? "grande" : "chico"], k = R.clamp(0.7 + geoBarrio(bid).pob / 22, 0.75, 1.35); return Math.max(0.2, r1(M.costo * k * COSTO_B)); }
function mejoraEnCurso(bid, sid) { return S.bar.mejoras.find(m => m.b === bid && m.s === sid); }
function mejorarBarrio(bid, sid, grande) {
  const B = barEst(); if (!B || !B.b[bid] || !servB(sid)) return { ok: false, msg: "Ese barrio no existe." };
  const M = servB(sid)[grande ? "grande" : "chico"], c = costoMejora(bid, sid, grande), g = geoBarrio(bid);
  if (grande) {
    if (mejoraEnCurso(bid, sid)) return { ok: false, tipo: "aviso", msg: "Ya hay una obra de ese servicio en marcha en el barrio." };
    if (B.mejoras.length >= 5) return { ok: false, tipo: "aviso", msg: "Tenés cinco obras de barrio en marcha: no hay más equipos hasta que termine alguna." };
    if (!pagarB(c)) return _sinCaja(c);
    B.mejoras.push({ b: bid, s: sid, nombre: M.nombre, desde: S.mes || 1, fin: (S.mes || 1) + M.meses, sube: M.sube });
    subirServicio(bid, "humor", 3);
    log(`${g.nombre}: arrancó «${M.nombre}». Termina en ${M.meses} meses.`, "info");
    return { ok: true, tipo: "bueno", msg: `Arrancó «${M.nombre}» en ${g.nombre}. Cuesta ${fmt(c, 1)} de caja y termina en ${M.meses} meses.` };
  }
  if (B.cuad < 1) return { ok: false, tipo: "aviso", msg: `Las ${CUADRILLAS_MES} cuadrillas del mes ya están trabajando. Vuelven a estar libres el mes que viene.` };
  if (!pagarB(c)) return _sinCaja(c);
  B.cuad--;
  const ef = 0.75 + S.bar.gab[servB(sid).sec].gestion / 200, sub = subirServicio(bid, sid, M.sube * ef);
  subirServicio(bid, "humor", 2.5);
  log(`${g.nombre}: ${M.nombre.toLowerCase()}.`, "bueno");
  return { ok: true, tipo: "bueno", msg: `La cuadrilla trabajó en ${g.nombre}: ${servB(sid).nombre.toLowerCase()} +${Math.round(sub)}.` };
}

// ---------- Recorridas ----------
function recorrerBarrio(bid) {
  const B = barEst(); if (!B || !B.b[bid]) return { ok: false, msg: "Ese barrio no existe." };
  if (B.rec < 1) return { ok: false, tipo: "aviso", msg: `Ya hiciste las ${RECORRIDAS_MES} recorridas de este mes.` };
  B.rec--;
  const b = B.b[bid]; b.visto = S.mes || 1; subirServicio(bid, "humor", 2);
  const orden = peoresServicios(bid), usados = new Set();
  const elegidos = [orden[0], orden[1], b[orden[5].id] > 60 ? orden[5] : orden[2]];
  const voces = elegidos.map(s => { const n = b[s.id] < 45 ? 0 : b[s.id] < 66 ? 1 : 2; let v; do v = genPersona(); while (usados.has(v)); usados.add(v); return { s: s.id, quien: v, edad: genNum(19, 81), dice: genPick(VOCES_B[s.id][n]).replace("{c}", calleDe(bid)), nivel: n }; });
  log(`Recorriste ${geoBarrio(bid).nombre} y hablaste con los vecinos.`, "info");
  return { ok: true, b: bid, voces, peor: orden[0].id };
}
function responderRecorrida(bid, sid, modo) {
  const B = barEst(), g = geoBarrio(bid), s = servB(sid), b = B.b[bid];
  if (modo === "prometer") {
    if (B.comp.some(c => c.b === bid && c.s === sid)) return { ok: false, tipo: "aviso", msg: "Ya te comprometiste con eso en este barrio." };
    B.comp.push({ b: bid, s: sid, vence: (S.mes || 1) + 5, desde: b[sid], meta: Math.min(80, Math.round(b[sid] + 12)) });
    subirServicio(bid, "humor", 7);
    return { ok: true, tipo: "info", msg: `Te comprometiste a mejorar ${s.nombre.toLowerCase()} en ${g.nombre} antes de cinco meses. Si no cumplís, lo van a recordar.` };
  }
  if (modo === "cuadrilla") return mejorarBarrio(bid, sid, false);
  subirServicio(bid, "humor", 3);
  return { ok: true, tipo: "info", msg: `Escuchaste sin prometer. En ${g.nombre} valoran que hayas ido.` };
}

// ---------- Reclamos ----------
function plazoReclamo() { return S.bar.inno.app === "listo" ? 3 : 2; }
function nuevosReclamos(n) {
  const B = S.bar, G = geoCiudad().barrios;
  for (let i = 0; i < n && B.recl.filter(r => !r.urg).length < 6; i++) {
    // los barrios con peor servicio reclaman más
    let tot = 0; const pesos = G.map(g => { const w = B.recl.some(r => r.b === g.id) ? 0.1 : Math.pow(Math.max(5, 100 - promedioBarrio(g.id)) / 50, 2.4) * (0.6 + g.pob / 12); tot += w; return w; });
    let x = R.rand() * tot, k = 0; while (k < G.length - 1 && (x -= pesos[k]) > 0) k++;
    const g = G[k], peor = peoresServicios(g.id).slice(0, 3).map(s => s.id);
    let L = RECLAMOS_B.filter(r => peor.includes(r.serv) && !B.recl.some(q => q.id === r.id) && !(r.id === "barro" && (g.tierra || 0) < 0.3)); if (!L.length) L = RECLAMOS_B.filter(r => !B.recl.some(q => q.id === r.id)); if (!L.length) return;
    const T = genPick(L);
    B.recl.push({ uid: ++B.n, id: T.id, b: g.id, calle: calleDe(g.id), v: genPersona(), desde: S.mes || 1, vence: (S.mes || 1) + plazoReclamo() - 1 });
  }
}
function fichaReclamo(r) {
  const g = geoBarrio(r.b);
  if (r.urg) { const U = (URGENCIAS_B[S.bar.ciudad] || []).find(u => u.id === r.id); return { r, urg: true, ico: U.ico, serv: U.serv || "agua", titulo: U.t, texto: U.x, barrio: g.nombre, barrios: U.b.map(x => geoBarrio(x).nombre), fuente: U.f, op: U.op.map(o => ({ t: o[0], caja: r1(o[1] * 0.6), serv: o[2], humor: o[2] > 0 ? o[2] * 0.5 : o[2] * 0.8, fin: o[3], ind: o[4] })) }; }
  if (r.favor) return { r, ico: "🤝", serv: null, titulo: `${r.v} viene a cobrar el favor`, texto: `En su momento le dijiste «te debo una». Hoy pide que el municipio contrate a tres personas de su equipo.`, barrio: g.nombre, op: [{ t: "Cumplir", caja: 0.6, serv: 0, humor: 0, ind: { legitimidad: -1.5 }, fav: 1 }, { t: "Ofrecerle una obra para su barrio", caja: 1.2, serv: 8, humor: 5, fav: 1 }, { t: "Decirle que no", caja: 0, serv: 0, humor: 0, fav: -1 }] };
  const T = RECLAMOS_B.find(x => x.id === r.id), f = t => t.replace("{b}", g.nombre).replace(/\{c\}/g, r.calle).replace(/\{v\}/g, r.v);
  return { r, ico: servB(T.serv).ico, serv: T.serv, titulo: f(T.t), texto: f(T.x), barrio: g.nombre, op: T.op.map(o => ({ t: o[0], caja: o[1] ? Math.max(0.1, r1(o[1] * COSTO_B)) : 0, serv: o[2], humor: o[3], ind: o[4] })) };
}
function sacarReclamo(uid) { S.bar.recl = S.bar.recl.filter(r => r.uid !== uid); }
function resolverReclamo(uid, i) {
  const B = barEst(), r = B && B.recl.find(x => x.uid === uid); if (!r) return { ok: false, msg: "Ese reclamo ya no está." };
  const F = fichaReclamo(r), o = F.op[i]; if (!o) return { ok: false, msg: "Esa opción no existe." };
  if (!pagarB(o.caja)) return _sinCaja(o.caja);
  const donde = F.urg ? F.r.bs : [r.b];
  if (F.serv && o.serv) for (const b of donde) subirServicio(b, F.serv, o.serv);
  for (const b of donde) subirServicio(b, "humor", o.humor);
  if (o.ind) aplicarLocal(o.ind);
  if (F.urg) {
    aplicarLocal({ imagen: o.serv >= 8 ? 1.5 : o.serv > -3 ? 0 : -3 });
    if (r.agua) for (const b of donde) B.b[b].inund = i === 0 ? B.b[b].inund * 0.4 : i === 1 ? B.b[b].inund * 0.8 : 1;
  }
  else if (!r.favor && o.humor >= 5) aplicarLocal({ imagen: 0.35, tension: -0.25 });
  if (r.favor) { const c = B.conc.find(x => x.id === r.conc); if (c) moverConcejal(c, o.fav > 0 ? 8 : -45); }
  sacarReclamo(uid);
  const ef = [F.serv && o.serv ? `${servB(F.serv).nombre.toLowerCase()} ${o.serv > 0 ? "+" : "−"}${Math.abs(Math.round(o.serv))}` : "", o.caja ? `caja −${fmt(o.caja, 1)}` : ""].filter(Boolean).join(", ");
  const msg = `${o.fin ? o.fin + " " : ""}Elegiste: ${o.t.toLowerCase()}.${ef ? ` (${ef})` : ""}`;
  log(`${F.barrio}: ${F.titulo}. ${o.t}.`, o.humor >= 0 ? "bueno" : "malo");
  return { ok: true, tipo: o.humor >= 4 ? "bueno" : o.humor >= 0 ? "info" : "malo", msg };
}
// el secretario decide por vos: según su capacidad elige bien o mal, y a veces gasta de más
function delegarReclamo(uid) {
  const B = barEst(), r = B && B.recl.find(x => x.uid === uid); if (!r) return { ok: false, msg: "Ese reclamo ya no está." };
  if (r.urg || r.favor) return { ok: false, tipo: "aviso", msg: "Esto lo tenés que decidir vos." };
  const F = fichaReclamo(r), sec = B.gab[servB(F.serv).sec]; sec.visto = true;
  let i = R.rand() * 100 < sec.gestion ? 0 : R.rand() < 0.6 ? 1 : F.op.length - 1; i = Math.min(i, F.op.length - 1);
  while (i < F.op.length - 1 && F.op[i].caja > S.ind.caja) i++;
  const extra = sec.honestidad < 40 && F.op[i].caja ? Math.round(F.op[i].caja * 4) / 10 : 0;
  const res = resolverReclamo(uid, i); if (!res.ok) return res;
  if (extra) { aplicarLocal({ caja: -extra }); S.riesgo = (S.riesgo || 0) + 1; }
  res.msg = `${sec.nombre} se hizo cargo. ${res.msg}${extra ? ` La factura vino ${fmt(extra, 1)} más cara de lo previsto.` : ""}`;
  return res;
}
function nuevaUrgencia(ev) {
  const B = S.bar, L = URGENCIAS_B[B.ciudad] || [], libres = L.filter(u => !B.usadas.includes(u.id));
  // agotadas las noticias, las crecientes pueden volver
  const U = libres.length ? (B.usadas.length === 0 && libres.find(u => u.tipo === "agua")) || genPick(libres) : R.rand() < 0.5 ? genPick(L.filter(u => u.tipo === "agua")) : null;
  if (!U || B.recl.some(r => r.id === U.id)) return;
  if (!B.usadas.includes(U.id)) B.usadas.push(U.id); B.ultUrg = S.mes || 1;
  const sens = B.inno.sensores === "listo" && U.tipo === "agua" ? 0.5 : 1;
  for (const b of U.b) { subirServicio(b, U.serv || "agua", -9 * sens); subirServicio(b, "humor", -5 * sens); if (U.tipo === "agua") B.b[b].inund = 0.85 * sens; }
  B.recl.push({ uid: ++B.n, id: U.id, urg: true, agua: U.tipo === "agua", b: U.b[0], bs: U.b.slice(), calle: null, v: "", desde: S.mes || 1, vence: S.mes || 1 });
  if (typeof titular === "function") titular("Diario El Faro", U.t);
  ev.push({ titulo: `Urgencia: ${U.t}`, texto: `${U.x}${sens < 1 ? " Los sensores avisaron a tiempo: el daño es la mitad." : ""} Está marcada en el mapa de la ciudad y vence este mes. Situación inspirada en una noticia de ${U.f[0]} (${U.f[1]}).`, tipo: "malo" });
}

// ---------- Innovación ----------
function lanzarInnovacion(id) {
  const B = barEst(), P = INNOVACION_B.find(p => p.id === id); if (!B || !P) return { ok: false, msg: "Ese proyecto no existe." };
  if (B.inno[id]) return { ok: false, tipo: "aviso", msg: B.inno[id] === "listo" ? "Ese proyecto ya funciona." : "Ese proyecto ya está en marcha." };
  if (Object.values(B.inno).filter(x => x !== "listo").length >= 2) return { ok: false, tipo: "aviso", msg: "El equipo de Innovación lleva dos proyectos a la vez, no más." };
  if (!pagarB(P.costo)) return _sinCaja(P.costo);
  B.inno[id] = { fin: (S.mes || 1) + P.meses, trabas: 0 };
  log(`Innovación: arrancó «${P.nombre}».`, "info");
  return { ok: true, tipo: "bueno", msg: `Arrancó «${P.nombre}». Si no hay trabas, funciona en ${P.meses} meses.` };
}
function avanzarInnovacion(ev) {
  const B = S.bar, sec = B.gab.innovacion, listo = id => B.inno[id] === "listo";
  for (const P of INNOVACION_B) {
    const e = B.inno[P.id]; if (!e || e === "listo" || S.mes < e.fin) continue;
    if (e.trabas < 2 && R.rand() < 0.42 - sec.gestion / 250) { e.trabas++; e.fin = S.mes + 1; const x = Math.round(P.costo * 2) / 10; aplicarLocal({ caja: -x }); ev.push({ titulo: "Innovación: se traba un proyecto", texto: `«${P.nombre}» se demora un mes y cuesta ${fmt(x, 1)} más: ${genPick(["el proveedor entregó equipos equivocados", "el sistema no habla con el que ya usa el municipio", "faltó capacitar al personal"])}.`, tipo: "aviso" }); continue; }
    B.inno[P.id] = "listo"; aplicarLocal({ imagen: 1 });
    if (P.id === "tramites") aplicarLocal({ legitimidad: 2 });
    if (P.id === "datos") { aplicarLocal({ legitimidad: 4 }); S.riesgo = Math.max(0, (S.riesgo || 0) * 0.6); }
    if (typeof titular === "function") titular("Diario El Faro", `Ya funciona: ${P.nombre.toLowerCase()}`);
    ev.push({ titulo: `Ya funciona: ${P.nombre}`, texto: P.efecto, tipo: "bueno" });
  }
  if (listo("tramites")) aplicarLocal({ caja: 0.2 });
  if (listo("solar")) aplicarLocal({ caja: 0.3 });
}

// ---------- Secretarios ----------
function reunirSecretario(id) {
  const s = barEst().gab[id]; if (!s) return { ok: false, msg: "No existe esa secretaría." };
  if (s.visto) return { ok: false, tipo: "aviso", msg: "Ya conocés bien su trabajo." };
  return conCasillero(1, () => { s.visto = true; return { ok: true, tipo: "info", msg: `Pasaste una tarde con ${s.nombre} y revisaste su área. Gestión: ${palabraNivel(s.gestion).toLowerCase()}. ${s.honestidad < 40 ? "Hay facturas que no cierran." : "Los números cierran."}` }; });
}
function cambiarSecretario(id) {
  const B = barEst(), v = B.gab[id], A = SECRETARIAS_B.find(x => x.id === id); if (!v) return { ok: false, msg: "No existe esa secretaría." };
  if ((S.mes || 1) === v.desde && v.cambio) return { ok: false, tipo: "aviso", msg: "Acaba de asumir. Dale al menos un mes." };
  B.gab[id] = { ...nuevoSecretario(), cambio: true }; aplicarLocal({ legitimidad: -1, tension: 0.5 });
  log(`${v.nombre} dejó ${A.nombre}. Asume ${B.gab[id].nombre}.`, "info");
  return { ok: true, tipo: "info", msg: `${v.nombre} deja ${A.nombre} y asume ${B.gab[id].nombre}. Todavía no sabés cómo trabaja.` };
}

// ---------- Concejales, uno por uno ----------
function armarConcejales() {
  const B = S.bar, G = geoCiudad().barrios, out = [];
  for (const k of Object.keys(S.leg)) { const ya = B.conc.filter(c => c.bloque === k); for (let i = 0; i < S.leg[k]; i++) out.push(ya[i] || { id: ++B.n, nombre: genPersona(), bloque: k, barrio: genPick(G).id, off: Math.round(R.gauss() * 14), trato: 0 }); }
  B.conc = out;
}
function lealtadConcejal(c) { return c.bloque === S.jugador.partido ? R.clamp(82 + c.off * 0.5, 20, 100) : R.clamp(50 + (S.legRel[c.bloque] || 0) * 0.5 + c.off * 0.7, 0, 100); }
// convencer a uno mueve a su bloque: así cuenta en todas las votaciones del Concejo
function moverConcejal(c, d) { c.off = R.clamp(c.off + d, -80, 80); if (c.bloque !== S.jugador.partido) S.legRel[c.bloque] = R.clamp((S.legRel[c.bloque] || 0) + d / Math.max(1, Math.sqrt(S.leg[c.bloque] || 1)) * 0.6, -100, 100); }
function negociarConcejal(id, modo) {
  const B = barEst(), c = B.conc.find(x => x.id === id); if (!c) return { ok: false, msg: "Ese concejal ya no está." };
  if (c.trato && S.mes - c.trato < 3) return { ok: false, tipo: "aviso", msg: "Hablaron hace poco. Esperá un par de meses." };
  if (modo === "obra" && S.ind.caja < 0.8) return _sinCaja(0.8);
  return conCasillero(1, () => {
    c.trato = S.mes || 1; const g = geoBarrio(c.barrio);
    if (modo === "obra") { const s = peoresServicios(c.barrio)[0]; aplicarLocal({ caja: -0.8 }); subirServicio(c.barrio, s.id, 12); subirServicio(c.barrio, "humor", 3); moverConcejal(c, 24); return { ok: true, tipo: "bueno", msg: `${c.nombre} consigue una mejora de ${s.nombre.toLowerCase()} para ${g.nombre} y lo cuenta como propio. Su voto está más cerca.` }; }
    if (modo === "cargo") { moverConcejal(c, 32); S.riesgo = (S.riesgo || 0) + 4; aplicarLocal({ legitimidad: -1.5, caja: -0.5 }); return { ok: true, tipo: "aviso", msg: `Un familiar de ${c.nombre} entra al municipio. Ganás el voto y un tema para los periodistas.` }; }
    moverConcejal(c, 16); B.favores.push({ conc: c.id, mes: (S.mes || 1) + genNum(3, 6) }); return { ok: true, tipo: "info", msg: `«Te debo una», le decís a ${c.nombre}. Lo anota.` };
  });
}

// ---------- Promesas ----------
function elegirPromesas(ids) {
  const B = barEst(); if (B.prom) return { ok: false, tipo: "aviso", msg: "Ya elegiste tus promesas." };
  ids = [...new Set(ids)].filter(i => PROMESAS_B.some(p => p.id === i)); if (ids.length !== 3) return { ok: false, tipo: "aviso", msg: "Elegí tres promesas." };
  B.prom = ids.map(id => ({ id, res: null })); log(`Tus tres promesas: ${ids.map(i => PROMESAS_B.find(p => p.id === i).nombre.toLowerCase()).join(", ")}.`, "info");
  return { ok: true, tipo: "info", msg: "Quedaron por escrito. En el mes 46 el diario las va a revisar una por una." };
}
function evaluarPromesas(ev) {
  const B = S.bar; if (!B.prom || B.prom.some(p => p.res != null)) return;
  let bien = 0; const li = B.prom.map(p => { const P = PROMESAS_B.find(x => x.id === p.id); p.res = !!P.ok(P.mide()); if (p.res) bien++; return `${P.nombre}: ${p.res ? "cumplida" : "sin cumplir"}`; });
  aplicarLocal({ imagen: bien * 3 - (3 - bien) * 3, legitimidad: bien * 2 - (3 - bien) * 2 });
  if (typeof titular === "function") titular("Diario El Faro", `El intendente cumplió ${bien} de sus 3 promesas`);
  ev.push({ titulo: `El diario revisa tus promesas: ${bien} de 3`, texto: li.join(". ") + ".", tipo: bien >= 2 ? "bueno" : bien ? "aviso" : "malo" });
}

// ---------- Entrevista en vivo ----------
function prepararEntrevista() {
  const B = S.bar, G = geoCiudad().barrios.slice().sort(() => R.rand() - 0.5), Q = [];
  for (const g of G) { if (Q.length >= 3) break; const s = Q.length === 1 ? peoresServicios(g.id)[5] : peoresServicios(g.id)[0]; if (Q.some(q => q.s === s.id)) continue; Q.push({ b: g.id, s: s.id }); }
  B.entre = { q: Q, i: 0, res: [], mes: S.mes || 1, vecino: genPersona() };
}
function preguntaEntrevista() { const E = S.bar && S.bar.entre; if (!E || E.i >= E.q.length) return null; const q = E.q[E.i], g = geoBarrio(q.b), s = servB(q.s); return { ...q, n: E.i + 1, de: E.q.length, texto: `Intendente, hablemos de ${s.nombre.toLowerCase()} en ${g.nombre}. ¿Cómo está hoy ese barrio?`, op: [["verdad", "Contar cómo está de verdad"], ["maquillar", "Decir que está todo bien"], ["desviar", "Hablar de otra cosa"]] }; }
function responderEntrevista(modo) {
  const B = S.bar, E = B && B.entre; if (!E || E.i >= E.q.length) return { ok: false, msg: "La entrevista terminó." };
  const q = E.q[E.i++], v = B.b[q.b][q.s], g = geoBarrio(q.b), s = servB(q.s); let msg, tipo = "info";
  if (modo === "verdad") { aplicarLocal(v >= 60 ? { imagen: 1.5, legitimidad: 1 } : { imagen: -0.3, legitimidad: 2 }); if (v < 60) subirServicio(q.b, "humor", 3); msg = v >= 60 ? "Los datos te dan la razón y se nota." : "No es cómodo, pero en el barrio agradecen que no los tomen por tontos."; tipo = "bueno"; }
  else if (modo === "maquillar") {
    if (v >= 60) { aplicarLocal({ imagen: 1.5 }); msg = "Era cierto, así que nadie discute."; tipo = "bueno"; }
    else if (R.rand() < (v < 45 ? 0.8 : 0.45)) { aplicarLocal({ imagen: -3, legitimidad: -3 }); subirServicio(q.b, "humor", -8); msg = `Entra un llamado al aire. Es ${genPersona()}, de ${g.nombre}: «Venga a ver, intendente. ${genPick(VOCES_B[q.s][v < 45 ? 0 : 1]).replace("{c}", calleDe(q.b))}»`; tipo = "malo"; }
    else { aplicarLocal({ imagen: 1 }); msg = "Pasa. Esta vez no llamó nadie."; }
  } else { aplicarLocal({ imagen: -0.6 }); msg = "Hablás dos minutos de la herencia recibida. El periodista mira la hora."; }
  E.res.push(modo); const fin = E.i >= E.q.length; if (fin) { log(`Diste una entrevista en vivo: ${E.res.filter(x => x === "verdad").length} de ${E.q.length} respuestas de frente.`, "info"); B.entre = null; }
  return { ok: true, tipo, msg, fin };
}

// ---------- Cierre de mes ----------
function avanzarBarriosMes(ev, antes) {
  const B = S.bar, G = geoCiudad().barrios, L = id => B.inno[id] === "listo", mes = S.mes || 1;
  if (B.promN !== mandatoN()) { B.promN = mandatoN(); B.prom = null; B.deuda0 = S.ind.deuda; B.cuenta = {}; }
  // desgaste, presupuesto y capacidad de cada secretaría
  const extra = { luz: L("telegestion") ? 0.9 : 0, limpieza: L("gps") ? 0.8 : 0, calles: L("semaforos") ? 0.3 : 0, seguridad: L("semaforos") ? 0.3 : 0, salud: L("semaforos") ? 0.2 : 0 };
  for (const g of G) { const b = B.b[g.id];
    for (const s of SERVICIOS_B) b[s.id] = _acB(b[s.id] - 0.1 + (S.presLocal[s.area] || 0) / 45 + (B.gab[s.sec].gestion - 50) / 90 + (extra[s.id] || 0) + (50 - b[s.id]) * 0.012 + R.gauss() * 0.5);
    b.inund = b.inund > 0.15 ? b.inund * 0.35 : 0; }
  // mejoras que terminan
  const hechas = [];
  for (const m of B.mejoras) if (m.fin <= mes) { subirServicio(m.b, m.s, m.sube); subirServicio(m.b, "humor", 9); if (m.s === "calles") B.b[m.b].asf = Math.min(1, (B.b[m.b].asf || 0) + 0.6); B.cuenta[m.s] = (B.cuenta[m.s] || 0) + 1; hechas.push(`${m.nombre} en ${geoBarrio(m.b).nombre}`); }
  B.mejoras = B.mejoras.filter(m => m.fin > mes);
  if (hechas.length) { aplicarLocal({ imagen: 0.8 * hechas.length }); ev.push({ titulo: hechas.length > 1 ? "Mejoras terminadas" : "Mejora terminada", texto: hechas.join(". ") + ". Ya se ve en el mapa.", tipo: "bueno" }); }
  // obras públicas inauguradas
  for (const o of (S.obrasPub && S.obrasPub.obras) || []) if (o.barrio && o.estado === "terminada" && !o.barAp) { o.barAp = true; const s = OBRA_A_SERVICIO[o.cat] || "humor"; subirServicio(o.barrio, s, 32); subirServicio(o.barrio, "humor", 8); if (o.cat === "luminarias") subirServicio(o.barrio, "seguridad", 10); if (s === "calles") B.b[o.barrio].asf = 1; if (s === "salud") B.cuenta.salud = (B.cuenta.salud || 0) + 1; }
  // compromisos de las recorridas
  for (const c of B.comp.slice()) { const g = geoBarrio(c.b), s = servB(c.s);
    if (B.b[c.b][c.s] >= c.meta) { subirServicio(c.b, "humor", 10); aplicarLocal({ imagen: 0.8, legitimidad: 0.5 }); ev.push({ titulo: `Cumpliste en ${g.nombre}`, texto: `Prometiste mejorar ${s.nombre.toLowerCase()} y se nota. Los vecinos lo cuentan.`, tipo: "bueno" }); B.comp.splice(B.comp.indexOf(c), 1); }
    else if (c.vence <= mes) { subirServicio(c.b, "humor", -14); aplicarLocal({ imagen: -1.5, legitimidad: -1 }); ev.push({ titulo: `Promesa incumplida en ${g.nombre}`, texto: `Dijiste que ibas a mejorar ${s.nombre.toLowerCase()} y no pasó. En la plaza hay un cartel con tu nombre y la fecha.`, tipo: "malo" }); B.comp.splice(B.comp.indexOf(c), 1); } }
  // reclamos vencidos
  const venc = B.recl.filter(r => r.vence < mes);
  for (const r of venc) {
    const F = fichaReclamo(r);
    if (r.urg) { const o = F.op[F.op.length - 1]; for (const b of r.bs) { subirServicio(b, F.serv, o.serv); subirServicio(b, "humor", -12); if (r.agua) B.b[b].inund = 0.9; } aplicarLocal({ imagen: -2.5, tension: 1.5 }); ev.push({ titulo: `Sin respuesta: ${F.titulo}`, texto: "Pasó el mes y nadie decidió. El problema creció solo.", tipo: "malo" }); }
    else if (r.favor) { const c = B.conc.find(x => x.id === r.conc); if (c) moverConcejal(c, -30); }
    else { subirServicio(r.b, F.serv, -6); subirServicio(r.b, "humor", -8); aplicarLocal({ imagen: -0.4 }); }
  }
  const comunes = venc.filter(r => !r.urg && !r.favor);
  if (comunes.length) ev.push({ titulo: comunes.length > 1 ? `${comunes.length} reclamos quedaron en un cajón` : "Un reclamo quedó en un cajón", texto: comunes.map(r => { const F = fichaReclamo(r); return `${F.titulo} (${F.barrio})`; }).join(". ") + ". Se venció el plazo y el problema empeoró.", tipo: "aviso" });
  B.recl = B.recl.filter(r => r.vence >= mes);
  // favores que se cobran
  for (const f of B.favores.filter(x => x.mes <= mes)) { const c = B.conc.find(x => x.id === f.conc); if (c) B.recl.push({ uid: ++B.n, id: "favor", favor: true, conc: c.id, b: c.barrio, calle: null, v: c.nombre, desde: mes, vence: mes + 1 }); }
  B.favores = B.favores.filter(x => x.mes > mes);
  avanzarInnovacion(ev);
  for (const s of Object.values(B.gab)) { if (mes - s.desde >= 4) s.visto = true; if (s.honestidad < 35) S.riesgo = (S.riesgo || 0) + 0.25; }
  // humor de los vecinos y su efecto en toda la ciudad
  for (const g of G) B.b[g.id].humor = _acB(B.b[g.id].humor * 0.72 + humorObjetivo(g.id) * 0.28);
  const d = (k, l) => R.clamp((promedioCiudad(k) - antes[k]) * l, -0.9, 0.9);
  aplicarLocal({ servicios: d("luz", 0.12) + d("calles", 0.12) + d("agua", 0.12) + d("limpieza", 0.12) + d("salud", 0.12), inseguridad: -d("seguridad", 0.45) - d("luz", 0.1), imagen: R.clamp((promedioCiudad("humor") - 46) * 0.03, -0.35, 0.8) });
  // en los barrios conformes, más vecinos pagan las tasas
  B.cobro = R.clamp((promedioCiudad("humor") - 42) * 0.06, -0.2, 1.4); aplicarLocal({ caja: B.cobro });
  const I = S.ind; I.servicios = R.clamp(I.servicios, 0, 100); I.inseguridad = R.clamp(I.inseguridad, 5, 100); I.imagen = R.clamp(I.imagen, 3, 95); I.legitimidad = R.clamp(I.legitimidad, 0, 100); I.caja = R.clamp(I.caja, -50, 200);
  if (B.conc.length !== Object.values(S.leg).reduce((a, n) => a + n, 0) || Object.keys(S.leg).some(k => B.conc.filter(c => c.bloque === k).length !== S.leg[k])) armarConcejales();
  // lo que llega este mes
  B.cuad = CUADRILLAS_MES; B.rec = RECORRIDAS_MES;
  nuevosReclamos(1 + (R.rand() < 0.75 ? 1 : 0) + (promedioCiudad("humor") < 45 && R.rand() < 0.6 ? 1 : 0));
  const faltan = mes - B.ultUrg; if (!B.recl.some(r => r.urg) && (B.usadas.length === 0 ? mes >= 2 : faltan >= 2 && R.rand() < 0.2 + faltan * 0.08)) nuevaUrgencia(ev);
  const mm = mesDelMandato(); if (mm % 9 === 6) { prepararEntrevista(); ev.push({ titulo: "Te invitan a una entrevista en vivo", texto: "En el canal que ven en los barrios te esperan tres preguntas sobre zonas concretas de la ciudad. Está en la pestaña Ciudad y vale hasta fin de mes.", tipo: "info" }); } else B.entre = null;
  if (mm === 46) evaluarPromesas(ev);
  B.hist.push({ m: mes, h: Math.round(promedioCiudad("humor")) }); if (B.hist.length > 96) B.hist.shift();
}

// ---------- Enganches ----------
finTrimestreLocal = (orig => function () {
  const B = barEst(); if (!B) return orig.apply(this, arguments);
  const antes = {}; for (const s of SERVICIOS_B) antes[s.id] = promedioCiudad(s.id);
  const ev = orig.apply(this, arguments);
  if (!S.perdio && !S.terminoMandato && S.fase === "gobiernoLocal") avanzarBarriosMes(ev, antes);
  return ev;
})(finTrimestreLocal);
iniciarGobiernoLocal = (orig => function () { const r = orig.apply(this, arguments); S.bar = null; barEst(); return r; })(iniciarGobiernoLocal);
// cada obra pública queda ubicada en un barrio: el que elegiste o el que más la necesita
adjudicarObra = (orig => function () {
  const r = orig.apply(this, arguments), B = barEst();
  if (B && r && r.ok && r.obra) { const s = OBRA_A_SERVICIO[r.obra.cat], G = geoCiudad().barrios; r.obra.barrio = r.obra.cat === "terminal" ? G[0].id : B.obraEn && B.b[B.obraEn] ? B.obraEn : G.slice().sort((a, b) => B.b[a.id][s] - B.b[b.id][s])[0].id; r.msg += ` Se hace en ${geoBarrio(r.obra.barrio).nombre}.`; }
  return r;
})(adjudicarObra);
// partidas guardadas antes de tener los barrios reales: se completan los barrios nuevos
cargar = (orig => function () {
  const ok = orig.apply(this, arguments);
  if (ok && hayBarriosReales()) {
    const ids = PROVINCIAS.map(p => p.id);
    const completar = o => { if (!o || typeof o !== "object" || Array.isArray(o)) return; const v = Object.values(o); if (!v.length || !("b0" in o)) return; const nums = v.filter(x => typeof x === "number"); const m = nums.length ? nums.reduce((a, x) => a + x, 0) / nums.length : null; for (const id of ids) if (!(id in o)) o[id] = m != null ? m : JSON.parse(JSON.stringify(v[0])); };
    for (const c of [...(S.candidatos || []), S.jugador].filter(Boolean)) for (const k in c) completar(c[k]);
    for (const k in S) if (k !== "bar" && k !== "candidatos" && k !== "jugador") completar(S[k]);
    if (S.resultadoGeneral) for (const k in S.resultadoGeneral) completar(S.resultadoGeneral[k]);
  }
  return ok;
})(cargar);
