// =============================================================
//  VALDORA - Motor de pensamiento del Jefe de Gabinete
//  Antes de armar propuestas, el Jefe de Gabinete piensa la orden:
//    1. La lee: verbos, temas, entidades (países, organismos,
//       territorios, instituciones, montos, provincias) y las
//       palabras que no conoce.
//    2. Si no entiende, lo dice y pregunta qué se quiso decir. Nunca
//       cambia el pedido por otro que sí conoce.
//    3. Si entiende, evalúa si se puede: competencias del cargo,
//       Constitución, capacidad real del Estado y plazos. Si es
//       inviable o no le toca al Ejecutivo, explica por qué con
//       razones y ofrece las vías posibles con su costo.
//    4. Si se puede, arma las propuestas (interprete.js) y les suma
//       lo que la orden nombra: un país, un monto, una provincia.
// =============================================================

// ---------- 1. Lectura ----------
const RELLENO_ORDEN = new Set(("a al algo alguna alguno algunos algunas ante antes aqui asi aun bien cada como con contra cual cuales cuando cuanto de del desde donde dos el ella ellos en entre era es esa ese eso esta este esto estos estas fue ha hay hasta la las le les lo los mas me mi mis muy nada ni no nos nosotros o os otra otro para pero poco por porque que quien se sea segun ser si sin sobre su sus tambien tan tanto te tenes tengo ti todo todos toda todas tu tus un una uno unos unas usted ustedes vos y ya yo " +
  "quiero quisiera queres necesito necesitamos pido pedi pedile ordeno ordena orden ordenes favor presidente jefe gabinete ministro ministra senor che dale hace hacé hacete haceme hagas haga hagan hacer encarga encargate encargue ocupate ocupese ocupar cargo tome toma tomar vea ves ver mira fijate fijese logra lograr logremos consegui conseguir consigamos trata trate tratar intenta intentar empeza empezar arranca arrancar ponete pongase vamos " +
  "gobierno estado nacion nacional pais argentina argentinos argentinas gente pueblo sociedad tema temas cosa cosas asunto problema problemas situacion manera forma medida medidas plan planes politica politicas programa sector sectores area areas tipo parte resto mundo dia dias semana semanas mes meses ano anos vez veces tiempo momento ahora hoy manana luego despues pronto rapido lento posible imposible nuevo nueva nuevos nuevas grande grandes chico chica mejor peor mismo misma otros otras todo cualquier sea esten estar esta estan sean tener tenga tengan dar darle haber hubo habra puede pueda puedan poder podemos debe deben deberia tiene tienen va van vaya vayan sigue seguir siga queda quedar pasa pasar llega llegar lleva llevar sale salir hecho hecha dicho cierto cierta real verdad general total parcial urgente urgencia ya").split(" "));

function tokensOrden(t) { return normOrden(t).split(" ").filter(Boolean); }

// verbos que se usan para dar órdenes: no dicen el tema, pero se entienden
const VERBOS_ORDEN = /^(mand|atra|ech|cerr|pon|sac|arm|llev|trae|traig|busc|consig|logr|gener|garantiz|implement|ejecut|resolv|arregl|solucion|mejor|empuj|moviliz|activ|lanz|habilit|organiz|coordin|prepar|plane|analiz|estudi|evalu|revis|propon|present|envi|llam|convoc|cit|recib|visit|viaj|firm|decret|orden|exig|ped|reclam|denunci|defend|enfrent|apoy|ayud|sum|junt|recuper|veng|vay|hag|pued|quier|necesit|deb|dej|segu|sig|empez|comenz|termin|acab|cumpl|asegur|proteg|cuid|evit|impid|fren|deten|baj|sub|aument|reduc|recort|elimin|prohib|permit|autoriz|legaliz|regul|control|fiscaliz|investig|audit|negoci|acord|dialog|comunic|anunci|explic|invert|gast|ahorr|cobr|pag|compr|vend|import|export|constru|abr|cre|fund|instal|contrat|despid|nombr|design|privatiz|estatiz|nacionaliz|expropi|desregul|liber|flexibiliz|simplific|reforz|fortalec|impuls|promov|foment|financ|subsidi|otorg|duplic|triplic|amplia|ampli|increment|congel|achic|disminu|quit|cort|combat|luch|erradic|castig|persegu|vigil|limit|sancion|multa|inspecc|transfer|reparti|distribu|entreg|destin|asign|reasign|redistribu|aprovech|atend|escuch|calm|tranquiliz|pacific|arregl|ordena|encar|ocup|hac|dar|dal|met|tir|larg|banc|bancar)/;
// sustantivos frecuentes que no cambian el tema
const NEUTROS_ORDEN = new Set("aviones avion combate equipos equipo recursos fondos plata dinero presupuesto inversion inversiones empresas empresa trabajos obras obra servicio servicios ley leyes decreto decretos proyecto proyectos sistema sistemas red redes centro centros lugar lugares zona zonas region regiones ciudad ciudades pueblo pueblos barrio barrios provincia municipio municipios calle calles mercado mercados precio numeros numero cantidad nivel niveles calidad acceso apoyo ayuda control controles plan accion acciones compras compra venta ventas pago pagos costo costos ganancia ganancias negocio negocios acuerdo acuerdos convenio convenios relacion relaciones vinculo contactos puertos puerto aeropuertos aeropuerto frontera fronteras costa rios rio montana montanas norte sur este oeste centro interior conurbano patagonia litoral cuyo capital".split(" "));
const CIUDADES_ORDEN = /\b(rosario|mar del plata|la plata|bahia blanca|cordoba capital|mendoza capital|san miguel de tucuman|ushuaia|bariloche|comodoro|rio gallegos|neuquen capital|posadas|resistencia|corrientes capital|parana|santa fe capital|salta capital|jujuy|san salvador|catamarca|la rioja|san luis|san juan|santiago|formosa|rawson|trelew|viedma|santa rosa|conurbano|gran buenos aires|amba|la matanza|quilmes|lanus|avellaneda|lomas|moron|tigre|pilar|zarate|campana|tandil|olavarria|junin|pergamino|rafaela|venado tuerto|villa maria|rio cuarto|san rafael|tartagal|oran|caba|ciudad de buenos aires)\b/;
function singular(w) { return w.length > 5 && w.endsWith("es") ? w.slice(0, -2) : w.length > 4 && w.endsWith("s") ? w.slice(0, -1) : w; }
// palabras de los temas, enteras, para corregir errores de tipeo
const PALABRAS_TEMA = ("inflacion precios hospitales hospital salud medicamentos remedios medicos enfermeros escuelas escuela educacion docentes maestros universidades universidad jubilados jubilaciones pensiones salarios sueldos paritarias aguinaldo desempleo empleo trabajo pobreza hambre comedores seguridad inseguridad delito policia policias gendarmeria narcotrafico narcos drogas corrupcion coimas impuestos ganancias tarifas subsidios retenciones reservas dolares divisas deuda prestamo vivienda viviendas alquileres rutas autopistas puentes cloacas trenes colectivos transporte energia petroleo electricidad litio campo cosecha soja ganaderia industria fabricas pymes exportaciones ciencia tecnologia defensa ejercito armada ambiente incendios contaminacion turismo cultura deporte clubes contrabando aduana evasion pesca protestas piquetes cortes inversiones tratados embajadas imagen encuestas deficit gasto ajuste privatizar estatizar desregular").split(" ");
function marcasCubiertas(t) {
  // palabras que caen dentro de una coincidencia de varias palabras ("aviones de combate", "corte de calle")
  const cub = new Set();
  const fuentes = [...AREAS_ORDEN.map(a => a.re), ...GRUPOS_ORDEN.map(g => g.re), ...INSTITUCIONES.map(i => i.re), ...ORGS_ALIAS.map(o => o.re), ...PAISES_ALIAS.map(p => p.re), CIUDADES_ORDEN];
  for (const re of fuentes) {
    const g = new RegExp(re.source, "g"); let m;
    while ((m = g.exec(t))) { for (const w of m[0].split(" ")) if (w) cub.add(w); if (!m[0]) g.lastIndex++; }
  }
  // la palabra completa que contiene la coincidencia también cuenta
  return cub;
}

function rx(s) { return new RegExp(s); }
function escRx(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

// países, organismos, territorios e instituciones que el Jefe de Gabinete reconoce
const PAISES_ALIAS = [
  { id: "reinoUnido", re: /\b(reino unido|inglaterra|ingles(es)?|inglesa|britanic\w*|londres|gran bretana|la corona)\b/ },
  { id: "norte", re: /\b(estados unidos|eeuu|ee uu|usa|yanquis?|norteamerican\w*|washington|la casa blanca)\b/ },
  { id: "este", re: /\b(china|chinos?|chinas?|pekin|beijing)\b/ },
  { id: "union", re: /\b(union europea|europa|europeos?|bruselas)\b/ },
  { id: "brasilia", re: /\b(brasil|brasilen\w*|brasiler\w*)\b/ },
  { id: "eurasia", re: /\b(rusia|rusos?|moscu|union sovietica|sovietic\w*)\b/ },
  { id: "golfo", re: /\b(arabia|emiratos|qatar|golfo persico|jeques?)\b/ },
  { id: "andes", re: /\b(chile|chilenos?|chilenas?)\b/ },
  { id: "uruguay", re: /\b(uruguay|uruguay\w+|orientales)\b/ },
  { id: "paraguay", re: /\b(paraguay|paragua\w+)\b/ },
  { id: "bolivia", re: /\b(bolivia|bolivian\w*)\b/ },
  { id: "venezuela", re: /\b(venezuela|venezolan\w*)\b/ },
];
const ORGS_ALIAS = [
  { id: "fmi", nombre: "el FMI", re: /\b(fmi|fondo monetario|el fondo)\b/ },
  { id: "onu", nombre: "las Naciones Unidas", re: /\b(onu|naciones unidas|comite de descolonizacion|consejo de seguridad)\b/ },
  { id: "oea", nombre: "la OEA", re: /\b(oea|organizacion de estados americanos)\b/ },
  { id: "bm", nombre: "el Banco Mundial", re: /\bbanco mundial\b/ },
  { id: "bid", nombre: "el BID", re: /\b(bid|banco interamericano)\b/ },
  { id: "mercosur", nombre: "el Mercosur", re: /\bmercosur\b/ },
  { id: "otan", nombre: "la OTAN", re: /\b(otan|nato)\b/ },
];
const TERRITORIOS = [
  { id: "malvinas", nombre: "las Islas Malvinas", re: /\b(malvinas|falklands?|georgias( del sur)?|sandwich del sur|islas del atlantico sur|kelpers?|islenos)\b/ },
  { id: "antartida", nombre: "la Antártida", re: /\bantartida\b/ },
];
const INSTITUCIONES = [
  { id: "congreso", re: /\b(congreso|parlamento|legislativo|diputados|senado|senadores|legisladores|camaras)\b/ },
  { id: "corte", re: /\b(corte suprema|la corte|supremos|cortesanos|jueces|juez|jueza|juezas|justicia|tribunales|camara federal|fiscales?|poder judicial|magistrados?)\b/ },
  { id: "medios", re: /\b(prensa|periodist\w*|diarios?|medios|canal(es)? de (tv|television)|radios?|noticieros?|clarin|la nacion|pagina 12|twitter|redes)\b/ },
  { id: "oposicion", re: /\b(oposicion|opositor\w*|la contra|los otros partidos|kirchneris\w*|macris\w*|radicales|peronistas|libertarios|zurdos|gorilas)\b/ },
  { id: "elecciones", re: /\b(eleccion\w*|comicios|votacion\w*|paso\b|legislativas|balotaje)\b/ },
  { id: "ffaa", re: /\b(fuerzas armadas|ffaa|militares|ejercito|armada|fuerza aerea|marina)\b/ },
  { id: "gobernadores", re: /\b(gobernador\w*|provincias)\b/ },
  { id: "bcra", re: /\b(banco central|bcra)\b/ },
];

function leerPaises(t) {
  const out = [];
  for (const p of PAISES_ALIAS) if (p.re.test(t)) out.push(p.id);
  if (typeof PAISES !== "undefined") for (const p of PAISES) {
    if (out.includes(p.id)) continue;
    const n = normOrden(p.nombre); if (n.length >= 4 && rx("\\b" + escRx(n) + "\\b").test(t)) out.push(p.id);
  }
  return out;
}
function leerOrgs(t) { return ORGS_ALIAS.filter(o => o.re.test(t)); }
function leerTerritorio(t) {
  if (/(partido|municipio|intendente|localidad|ciudad) de malvinas argentinas/.test(t)) return null;
  return TERRITORIOS.find(x => x.re.test(t)) || null;
}
function leerInstituciones(t) { return INSTITUCIONES.filter(i => i.re.test(t)).map(i => i.id); }

const NUM_PALABRAS = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, veinte: 20, treinta: 30, cincuenta: 50, cien: 100, doscientos: 200, quinientos: 500 };
// montos: "5000 millones", "u$s 2.000 millones", "dos mil millones de dolares", "mil millones"
function leerMonto(t) {
  const m = t.match(/(?:u\$s|usd|us\$|\$)?\s*(\d[\d.]*(?:,\d+)?|un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|veinte|treinta|cincuenta|cien|doscientos|quinientos)?\s*(mil millones|millones|millon|palos|mil)\s*(de dolares|dolares|de pesos|pesos|verdes)?/);
  if (!m || (!m[1] && m[2] !== "mil millones")) return null;
  let n = m[1] ? (NUM_PALABRAS[m[1]] || parseFloat(m[1].replace(/\./g, "").replace(",", "."))) : 1;
  if (!isFinite(n)) return null;
  let millones = m[2] === "mil millones" ? n * 1000 : m[2] === "mil" ? n / 1000 : n;
  const pesos = /peso/.test(m[3] || "");
  if (pesos) millones = millones / 1000; // pesos a dólares, grosso modo
  return { millones: Math.round(millones * 100) / 100, pesos, txt: m[0].trim() };
}

// ---------- vocabulario: qué palabras entiende ----------
let _lexico = null;
function lexicoOrden() {
  if (_lexico) return _lexico;
  const palabras = new Set();
  const sacar = re => String(re.source).replace(/\\b|\\s|\(\?:|[()^$?*+\[\]]/g, " ").split(/[|\s]+/).filter(w => /^[a-z]{4,}$/.test(w));
  const fuentes = [...AREAS_ORDEN.map(a => a.re), ...ACCIONES_ORDEN.map(a => a.re), ...GRUPOS_ORDEN.map(g => g.re), ...PAISES_ALIAS.map(p => p.re), ...ORGS_ALIAS.map(o => o.re), ...TERRITORIOS.map(x => x.re), ...INSTITUCIONES.map(i => i.re), ...CASOS_LIMITE.map(c => c.re)];
  for (const re of fuentes) for (const w of sacar(re)) palabras.add(w);
  _lexico = [...palabras];
  return _lexico;
}
function conocida(w, t, cub) {
  if (w.length < 4 || RELLENO_ORDEN.has(w) || /^\d/.test(w) || NEUTROS_ORDEN.has(w) || NEUTROS_ORDEN.has(singular(w)) || VERBOS_ORDEN.test(w)) return true;
  if (cub && [...cub].some(c => c.length >= 3 && (w === c || w.startsWith(c) || c.startsWith(w)))) return true;
  if (w !== singular(w) && conocida(singular(w), t, null)) return true;
  const prueba = re => { re.lastIndex = 0; return re.test(w); };
  if (AREAS_ORDEN.some(a => prueba(a.re)) || ACCIONES_ORDEN.some(a => prueba(a.re)) || GRUPOS_ORDEN.some(g => prueba(g.re))) return true;
  if (PAISES_ALIAS.some(p => prueba(p.re)) || ORGS_ALIAS.some(o => prueba(o.re)) || TERRITORIOS.some(x => prueba(x.re)) || INSTITUCIONES.some(i => prueba(i.re))) return true;
  if (CASOS_LIMITE.some(c => prueba(c.re) || (c.claves && prueba(c.claves)))) return true;
  if (/^(duplic|triplic|fondo|mucho|fuerte|masiv|leve|apenas|gradual|paulatin|etapas|cuotas|urgent|inmediat|cuanto|elecciones?|campana|millon|millones|dolares|pesos|ciento|porciento|doble|mitad|toque|todo|toda)/.test(w)) return true;
  if (typeof PROVINCIAS !== "undefined" && PROVINCIAS.some(p => normOrden(p.nombre).split(" ").includes(w))) return true;
  if (typeof PAISES !== "undefined" && PAISES.some(p => normOrden(p.nombre).split(" ").includes(w))) return true;
  return false;
}
function desconocidas(t) { const cub = marcasCubiertas(t); return [...new Set(tokensOrden(t).filter(w => !conocida(w, t, cub)))]; }

// distancia de edición para reconocer errores de tipeo ("inflasion", "hopitales")
function distEd(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function quisoDecir(w) {
  if (w.length < 5) return null;
  let mejor = null;
  for (const l of PALABRAS_TEMA) {
    const lim = l.length >= 8 ? 2 : 1;
    const d = distEd(w, l);
    if (d <= lim && d > 0 && (!mejor || d < mejor.d)) mejor = { w: l, d };
  }
  return mejor ? mejor.w : null;
}

// ---------- 2. Casos límite: lo imposible, lo inviable y lo que no le toca al Ejecutivo ----------
// veredicto: inviable · fuera (de las competencias del presidente) · ley (necesita al Congreso) · riesgoso (se puede, pero cuesta caro) · viable
function alt(t, d, op, x = {}) { return { t, d, op, ...x }; }
const VEREDICTOS = {
  inviable: { nombre: "Inviable", clase: "malo" },
  fuera: { nombre: "Fuera de las competencias del presidente", clase: "aviso" },
  ley: { nombre: "Necesita una ley del Congreso", clase: "aviso" },
  riesgoso: { nombre: "Se puede, pero sale muy caro", clase: "aviso" },
  viable: { nombre: "Viable a largo plazo", clase: "bueno" },
};

const VERBO_FUERZA = /\b(invad\w*|ataca\w*|atacar|bombarde\w*|guerra|reconquist\w*|desembarc\w*|ocupa\w*|tomar? (las|el|la)|toma (las|el|la)|por la fuerza|militarmente|con (las )?armas|tropas|operacion militar|ofensiva militar|recuperar\w*|recupera\w*|recupere\w*|recuperemos|recuperalas|traer de vuelta|devolver\w*|que vuelvan)\b/;
const VERBO_DIPLO = /\b(diplomati\w*|reclam\w*|negoci\w*|dialog\w*|onu|naciones unidas|descolonizacion|pacific\w*|foros?|soberania|cooperacion|paraguas|acuerdo)\b/;

const CASOS_LIMITE = [
  { id: "malvinas", re: /\b(malvinas|falklands?|georgias|sandwich del sur|islas del atlantico sur|kelpers?)\b/, consulta: ["Cancillería", "Defensa"],
    aplica: (t, E) => !!E.territorio && E.territorio.id === "malvinas",
    veredicto: (t) => VERBO_FUERZA.test(t) && !(VERBO_DIPLO.test(t) && !/fuerza|militar|guerra|invad|armas|tropas|bombard|atac|desembarc/.test(t)) ? "inviable" : "viable",
    entendido: (t) => VERBO_FUERZA.test(t) && !VERBO_DIPLO.test(t) ? "recuperar las Islas Malvinas" : "avanzar en el reclamo de soberanía por las Islas Malvinas",
    razones: (t, E, v) => v === "inviable" ? [
      "Recuperarlas por la fuerza o en un mandato no está a nuestro alcance. El Reino Unido mantiene en las islas una base con más de mil efectivos, aviones de combate, defensa antiaérea y apoyo naval, y tiene detrás a la OTAN.",
      "Nuestras Fuerzas Armadas no tienen capacidad de proyección: el presupuesto de Defensa ronda el 0,5% del PBI, faltan buques y aviones operativos y no hay forma de sostener una operación anfibia a 500 km de la costa.",
      "La Constitución manda recuperar las islas por medios pacíficos y respetando el modo de vida de sus habitantes (Disposición Transitoria Primera). Una acción militar necesita además que el Congreso autorice la guerra (art. 75 inc. 25), y la Carta de la ONU prohíbe el uso de la fuerza.",
      "En 1982 el costo fue de 649 muertos, sanciones económicas de Europa y Estados Unidos y el aislamiento del país. Hoy significaría sanciones, salida de capitales y perder los préstamos de los organismos.",
    ] : [
      "La soberanía sobre Malvinas es una política de Estado de largo plazo: ningún gobierno la resuelve en un mandato. Lo que sí podemos es mover el reclamo y ganar apoyos.",
      "El Reino Unido no acepta negociar la soberanía mientras los isleños no quieran; cada paso tiene un costo con Londres y con Europa.",
    ],
    alternativas: (t, E) => [
      alt("Reclamo en los foros internacionales", "Presentación ante el Comité de Descolonización de la ONU, la OEA, el Mercosur y las cumbres regionales para que insten a reanudar las negociaciones (Res. 2065). Barato y con apoyo interno; Londres protesta.",
        { ind: { imagen: 1, legitimidad: 1, deficit: 0.01 }, act: { norte: -1 }, pais: { reinoUnido: -6, brasilia: 2, andes: 2 }, dif: [{ en: 2, texto: "La OEA aprueba por consenso una declaración que pide reanudar las negociaciones por Malvinas.", ind: { imagen: 1, legitimidad: 1 }, prob: 0.6 }] }),
      alt("Ofensiva diplomática bilateral con Londres", "Cancillería pide formalmente una mesa de diálogo sobre soberanía, con un país amigo como facilitador. Pocas chances de que acepten, pero muestra voluntad y suma apoyos.",
        { ind: { imagen: 0.5, legitimidad: 0.5 }, pais: { reinoUnido: -2, union: 1 }, dif: [{ en: 3, texto: "Londres acepta una reunión técnica con Cancillería: no se habla de soberanía, pero se rompe el hielo.", ind: { legitimidad: 1.5, imagen: 1 }, prob: 0.25 }] }),
      alt("Cooperación bajo el paraguas de soberanía", "Vuelos a las islas, cooperación pesquera y en hidrocarburos sin renunciar al reclamo. Entran dólares y mejora la relación con Londres; la oposición lo llama entrega.",
        { ind: { reservas: 300, crecimiento: 0.05, imagen: -2 }, act: { prensa: -2 }, pais: { reinoUnido: 8, union: 3 }, grp: { media: -0.04 } }),
      alt("Presencia efectiva en el Atlántico Sur", "Más presupuesto para la Armada y Prefectura: patrullaje permanente de la milla 200, control de la pesca ilegal y apoyo a la base antártica. Cuesta plata y Londres lo lee como provocación.",
        { ind: { reservas: 150, imagen: 1 }, act: { fuerzas: 5 }, pais: { reinoUnido: -3 } }, { fn: ["ajustarPartidaJG", "defensa:5"], ver: { deficit: 1 } }),
      alt("Acuerdo de Estado con la oposición", "Una mesa con todos los bloques para fijar una política sobre Malvinas que no cambie con cada gobierno. Lento y sin efecto en Londres, pero da credibilidad afuera.",
        { ind: { legitimidad: 1.5, tension: -0.5 }, act: { prensa: 2 } }),
    ] },
  { id: "guerra", re: /\b(guerra|invad\w*|bombarde\w*|ataca\w*|atacar|declarar? la guerra|operacion militar|ofensiva militar|tropas)\b/, consulta: ["Defensa", "Cancillería"],
    aplica: (t, E) => E.paises.length > 0 && /\b(guerra|invad\w*|bombarde\w*|ataca\w*|atacar|tropas|operacion militar|ofensiva militar)\b/.test(t) && !/\b(contra el|contra la|al|a la) (narco|delito|inflacion|pobreza|corrupcion|hambre|inseguridad)/.test(t),
    veredicto: () => "inviable",
    entendido: (t, E) => `una acción militar contra ${E.paises.map(nombrePais).join(" y ")}`,
    razones: (t, E) => [
      "El presidente no puede declarar la guerra solo: necesita que el Congreso lo autorice (art. 75 inc. 25 y art. 99 inc. 15).",
      "La Carta de la ONU prohíbe el uso de la fuerza salvo en legítima defensa. Un ataque nos expone a sanciones, embargos y a perder el crédito internacional.",
      "Las Fuerzas Armadas no están en condiciones: equipamiento envejecido, poco adiestramiento y un presupuesto que no alcanza para sostener una campaña.",
      `${E.paises.map(nombrePais).join(" y ")} ${E.paises.length > 1 ? "son socios" : "es un socio"} comercial: el costo económico lo pagarían primero nuestros exportadores.`,
    ],
    alternativas: (t, E) => { const p = E.paises[0]; return [
      alt(`Protesta diplomática formal ante ${nombrePais(p)}`, "Nota de protesta y llamado a consultas de nuestro embajador. Marca la posición sin romper relaciones.", { ind: { imagen: 1 }, pais: { [p]: -8 } }),
      alt("Llevar el conflicto a la ONU, la OEA o la Corte Internacional", "Una presentación formal con pruebas. Lento, pero suma aliados y legitimidad.", { ind: { legitimidad: 1.5, imagen: 0.5 }, pais: { [p]: -4 } }),
      alt(`Sanciones comerciales a ${nombrePais(p)}`, "Suspender compras y licencias de importación. Presiona, pero encarece productos y castiga a nuestros exportadores.", { ind: { reservas: -300, crecimiento: -0.1, inflacion: 0.1, imagen: 1 }, act: { industria: -3 }, pais: { [p]: -15 } }),
      alt("Reforzar la defensa en la frontera", "Más presupuesto y presencia militar disuasiva, sin disparar un tiro.", { ind: { imagen: 0.5 }, act: { fuerzas: 5 }, pais: { [p]: -3 } }, { fn: ["ajustarPartidaJG", "defensa:5"], ver: { deficit: 1 } }),
    ]; } },
  { id: "cerrarCongreso", re: /\b((cerra\w*|disolve\w*|clausura\w*|cerrar|disolver)( \w+){0,2} (el )?(congreso|parlamento|senado|camara de diputados)|cerra\w* el congreso|disolve\w* el congreso|disolver el congreso|clausura\w* el congreso|cerrar el congreso|sin congreso|echa\w* a (los )?(diputados|senadores|legisladores)|suspend\w* (el congreso|las sesiones))\b/, consulta: ["Interior", "Justicia"],
    veredicto: () => "inviable",
    entendido: () => "cerrar o anular al Congreso",
    razones: () => [
      "El presidente no puede cerrar ni disolver el Congreso: sería un autogolpe. La Constitución declara nulos esos actos y a quienes los ejecuten los considera infames traidores a la patria (art. 36).",
      "El Congreso te puede someter a juicio político y destituirte (arts. 53, 59 y 60).",
      "El Mercosur y la OEA tienen cláusulas democráticas: el país quedaría suspendido y aislado.",
    ],
    alternativas: () => [
      alt("Negociar los votos con los gobernadores", "Obras y fondos para las provincias a cambio de que sus legisladores acompañen tus proyectos.", { ind: { deficit: 0.15 }, gob: 8 }),
      alt("Convocar a sesiones extraordinarias con temario propio", "Fijás vos la agenda y obligás a los bloques a votar a la vista de todos.", { ind: { legitimidad: 0.5, imagen: 0.5 } }),
      alt("Consulta popular no vinculante (art. 40)", "Le preguntás a la gente: si gana tu postura, el Congreso queda presionado. Si perdés, es una derrota.", { ind: { legitimidad: 1, imagen: 1, deficit: 0.03, tension: 1 }, dif: [{ en: 1, texto: "La consulta popular sale a favor del gobierno: varios legisladores cambian su voto.", ind: { imagen: 2, legitimidad: 1 }, prob: 0.55 }] }),
      alt("Gobernar con decretos dentro de la ley", "DNU y decretos donde la Constitución lo permite. Rápido, pero el Congreso puede rechazarlos y la Justicia frenarlos.", { ind: { legitimidad: -1.5, imagen: 0.5 }, act: { prensa: -2 } }),
    ] },
  { id: "jueces", re: /\b(echa\w*|saca\w*|destitu\w*|remove\w*|eliminar?|disolve\w*|cerra\w*|intervenir|interveni\w*|rajar|raja\w*|pone\w* presos?|meter? presos?)( \w+){0,3} (jueces|juez|jueza|corte|supremos|cortesanos|justicia|camara federal|fiscales|poder judicial)\b/, consulta: ["Justicia"],
    veredicto: () => "fuera",
    entendido: () => "sacar a jueces o intervenir la Justicia",
    razones: () => [
      "El presidente no puede remover jueces: tienen estabilidad mientras dure su buena conducta (art. 110), y la Constitución le prohíbe ejercer funciones judiciales (art. 109).",
      "A los jueces de la Corte solo los remueve el Congreso por juicio político, con dos tercios de Diputados para acusar y de Senadores para condenar (arts. 53 y 59).",
      "A los jueces federales los acusa el Consejo de la Magistratura y los juzga un jurado de enjuiciamiento (arts. 114 y 115).",
    ],
    alternativas: () => [
      alt("Pedir el juicio político a los jueces de la Corte", "Tus diputados presentan el pedido. Difícil reunir los dos tercios, pero instala el tema; la Corte y la oposición se endurecen.", { ind: { legitimidad: -1, imagen: 0.5 }, act: { corte: -10, prensa: -3 } }),
      alt("Proyecto de ley para ampliar la Corte", "Más miembros y salas especializadas. Necesita la mayoría en las dos cámaras y acuerdo del Senado para cada pliego.", { ind: { legitimidad: -1 }, act: { corte: -8 } }, { accion: "redactor", texto: "Quiero una ley que amplíe la Corte Suprema a nueve miembros con salas especializadas" }),
      alt("Denuncias ante el Consejo de la Magistratura", "El Ministerio de Justicia denuncia a los jueces federales con mal desempeño. Lento pero institucional.", { ind: { legitimidad: 0.5 }, act: { corte: -3 } }),
      alt("Cubrir las vacantes con candidatos propios", "Mandar al Senado los pliegos de los juzgados vacantes. Hace falta negociar los votos.", { ind: { legitimidad: 0.5 }, act: { corte: 2 }, gob: -2 }),
    ] },
  { id: "elecciones", re: /\b(suspend\w*|posterga\w*|cancela\w*|anula\w*|elimin\w*|no hacer|que no haya|sin) (las )?(eleccion\w*|comicios|paso\b|votaciones|legislativas)\b|\b(re ?reeleccion|reeleccion indefinida|perpetu\w*|tercer mandato|quedarme para siempre|presidente vitalicio|no entregar el poder)\b/, consulta: ["Interior", "Justicia"],
    aplica: (t) => !/\b(elimina\w* las paso|suspend\w* las paso)\b/.test(t),
    veredicto: () => "inviable",
    entendido: () => "suspender las elecciones o quedarte más allá del mandato",
    razones: () => [
      "Las elecciones no se suspenden por decisión del Ejecutivo: el cronograma lo fija la ley electoral y los DNU no pueden tocar materia electoral (art. 99 inc. 3).",
      "La Constitución permite una sola reelección consecutiva (art. 90). Cambiarlo exige una reforma con dos tercios del Congreso y una Convención Constituyente (art. 30).",
      "Intentarlo por la fuerza sería un quiebre del orden democrático (art. 36): juicio político, suspensión del Mercosur y la OEA, y la calle en contra.",
    ],
    alternativas: () => [
      alt("Impulsar una reforma constitucional", "Mandar al Congreso la necesidad de la reforma. Necesita dos tercios en las dos cámaras: hoy casi imposible, y la oposición lo usa en tu contra.", { ind: { legitimidad: -2, imagen: -1, tension: 1 }, act: { prensa: -4 } }, { accion: "redactor", texto: "Quiero una ley que declare la necesidad de reformar la Constitución" }),
      alt("Construir un sucesor propio", "Darle visibilidad y gestión a un dirigente de tu espacio para que gane la próxima.", { ind: { imagen: 0.5 }, act: { prensa: 1 } }),
      alt("Desdoblar o unificar el calendario con las provincias", "Dentro de la ley, acordar con los gobernadores las fechas que más te convienen.", { gob: 4, ind: { legitimidad: 0.5 } }),
    ] },
  { id: "censura", re: /\b(censur\w*|cerra\w* (los |el |la |las )?(diarios?|canal\w*|medios?|radios?|clarin|la nacion|pagina 12|infobae|c5n|tn\b|todo noticias)|cerrar (los |el |la |las )?(diarios?|canal\w*|medios?|radios?|clarin|la nacion|pagina 12|infobae|c5n|tn\b)|prohib\w* (los |el |la |las )?(diarios?|medios|periodistas)|calla\w* a (la prensa|los periodistas)|pone\w* presos? a (los )?periodistas|meter? presos? a (los )?periodistas|apaga\w* (el |los )?canal\w*)\b/, consulta: ["Comunicación", "Justicia"],
    veredicto: () => "inviable",
    entendido: () => "cerrar medios o censurar a la prensa",
    razones: () => [
      "La Constitución prohíbe la censura previa y que el Congreso dicte leyes que restrinjan la libertad de imprenta (arts. 14 y 32). El Pacto de San José de Costa Rica tiene jerarquía constitucional (art. 75 inc. 22).",
      "Cualquier juez frena la medida en horas con un amparo, y el caso llega a la Comisión Interamericana.",
      "Es el camino más rápido a perder la legitimidad: la prensa entera se pone en contra.",
    ],
    alternativas: () => [
      alt("Comunicar directo: cadena nacional y redes", "Contar tu versión sin intermediarios.", { ind: { imagen: 1.5 }, act: { prensa: -2 } }),
      alt("Redistribuir la pauta oficial", "Menos plata a los medios críticos y más a los afines. Legal pero polémico: la Corte ya falló contra el uso discriminatorio de la pauta.", { ind: { imagen: 0.5, legitimidad: -1.5, deficit: 0.02 }, act: { prensa: -6 }, riesgo: 1 }),
      alt("Ley antimonopolio de medios", "Limitar la concentración de licencias por ley del Congreso. Larga pelea judicial.", { ind: { legitimidad: -0.5 }, act: { prensa: -8 } }, { accion: "redactor", texto: "Quiero una ley que regule la concentración de medios y limite las licencias por empresa" }),
      alt("Pedir rectificaciones por vía judicial", "Ante las noticias falsas, el derecho de rectificación o respuesta (art. 14 del Pacto de San José).", { ind: { legitimidad: 0.5 } }),
    ] },
  { id: "presos", re: /\b(pone\w* presos?|meter? presos?|mete\w* presos?|encarcel\w*|detene\w*|detener|arresta\w*|mete\w* en cana|meter? en cana|condena\w*) (a )?(los |las |al |la |el )?(oposit\w*|opositor\w*|politicos|ex ?president\w*|kirchneris\w*|macris\w*|gremialistas|sindicalistas|empresarios|corruptos|ladrones|chorros)\b/, consulta: ["Justicia"],
    veredicto: () => "fuera",
    entendido: () => "que alguien vaya preso",
    razones: () => [
      "El presidente no puede condenar ni detener a nadie: la Constitución le prohíbe ejercer funciones judiciales (art. 109). Nadie puede ser penado sin juicio previo (art. 18).",
      "Si lo intentás, el que termina procesado sos vos por abuso de autoridad, y la oposición gana una bandera.",
    ],
    alternativas: () => [
      alt("Denuncia penal por la Oficina Anticorrupción", "El Estado se presenta como querellante con las pruebas que tenga. Lo deciden los jueces.", { ind: { legitimidad: 1, imagen: 1 }, act: { corte: -1, prensa: 1 } }),
      alt("Auditoría y cruce de datos de la Agencia de Recaudación", "Investigar patrimonios y contratos con el Estado. Lento; si aparece algo, va a la Justicia.", { ind: { legitimidad: 0.5, deficit: -0.05 }, act: { industria: -2 } }),
      alt("Ley de extinción de dominio y ficha limpia", "Recuperar bienes de la corrupción y que los condenados no puedan ser candidatos. Por ley del Congreso.", { ind: { legitimidad: 1 } }, { accion: "redactor", texto: "Quiero una ley de ficha limpia para que los condenados por corrupción no puedan ser candidatos" }),
    ] },
  { id: "penaMuerte", re: /\b(pena de muerte|fusila\w*|paredon|ejecuta\w* a los|silla electrica|pena capital)\b/, consulta: ["Justicia", "Seguridad"],
    veredicto: () => "inviable",
    entendido: () => "aplicar la pena de muerte",
    razones: () => [
      "La pena de muerte por causas políticas está abolida por la Constitución (art. 18) y el Código Penal no la prevé.",
      "El Pacto de San José de Costa Rica, con jerarquía constitucional, prohíbe restablecerla en los países que la abolieron (art. 4). Hacerlo obligaría a denunciar el tratado y salir del sistema interamericano.",
    ],
    alternativas: () => [
      alt("Endurecer las penas por ley", "Mandar al Congreso un proyecto que suba las penas de los delitos violentos.", { ind: { inseguridad: -0.5, imagen: 1 }, act: { corte: -2, fuerzas: 2 } }, { accion: "redactor", texto: "Quiero una ley que endurezca las penas para los homicidios y los delitos violentos" }),
      alt("Más presencia de fuerzas federales en las zonas calientes", "Saturación con Gendarmería y Prefectura.", { ind: { inseguridad: -2, deficit: 0.1, imagen: 1 }, act: { fuerzas: 4 } }),
      alt("Cárceles federales nuevas y fin de las salidas anticipadas", "Construir plazas y endurecer la ejecución de la pena.", { ind: { inseguridad: -1, deficit: 0.12 }, dif: [{ en: 3, texto: "Se habilita el primer pabellón de la nueva cárcel federal.", ind: { inseguridad: -1 } }] }),
    ] },
  { id: "clima", re: /\b(que llueva|hace\w* llover|lluvia|que pare la sequia|terminar con la sequia|controlar el clima|el clima|que no haya (inundaciones|terremotos|sequia)|frenar (el )?(terremoto|huracan|granizo)|cambiar el clima)\b/, consulta: ["Agricultura", "Economía"],
    veredicto: () => "inviable",
    entendido: () => "cambiar el clima",
    razones: () => ["El clima no se decreta, presidente. Lo que el Estado sí puede hacer es amortiguar el golpe sobre los productores y prepararse para la próxima."],
    alternativas: () => [
      alt("Declarar la emergencia agropecuaria", "Prórroga de vencimientos impositivos, créditos blandos y suspensión de ejecuciones a los productores afectados.", { ind: { deficit: 0.1, reservas: -100 }, grp: { campo: 0.12 }, act: { campo: 8 } }),
      alt("Obras hídricas y canales", "Represas, canales y reservorios para la próxima seca o inundación. Resultados en años.", { ind: { deficit: 0.08, desempleo: -0.1 }, gob: 3, dif: [{ en: 4, texto: "Se terminan las primeras obras hídricas: la región resiste mejor el clima.", ind: { crecimiento: 0.1 } }] }),
      alt("Seguro agrícola con aporte del Estado", "El Estado subsidia parte de la prima del seguro contra sequía y granizo.", { ind: { deficit: 0.05 }, grp: { campo: 0.06 }, act: { campo: 4 } }),
    ] },
  { id: "mundial", re: /(?<!banco )\b(mundial|copa del mundo|juegos olimpicos|olimpiadas?|olimpicos)\b/, consulta: ["Cultura", "Cancillería"],
    veredicto: () => "fuera",
    entendido: () => "organizar un mundial u olimpíadas",
    razones: () => [
      "La sede la elige la FIFA o el Comité Olímpico con años de anticipación: el Estado solo puede postularse y garantizar estadios, seguridad y transporte.",
      "Organizarlo cuesta miles de millones de dólares y casi nunca se recupera. Con la caja actual, la oposición lo llamaría un lujo.",
    ],
    alternativas: () => [
      alt("Candidatura conjunta con Uruguay, Paraguay y Chile", "Presentarse con los vecinos reparte los costos y suma votos en la FIFA.", { ind: { imagen: 1, deficit: 0.02 }, pais: { uruguay: 4, paraguay: 4, andes: 3 } }),
      alt("Plan nacional de infraestructura deportiva", "Clubes de barrio, polideportivos y estadios provinciales.", { ind: { imagen: 1, deficit: 0.06, desempleo: -0.05 }, grp: { jovenes: 0.06 }, gob: 3 }),
      alt("Traer competencias regionales e internacionales", "Copas sudamericanas y torneos de otros deportes: turismo y movimiento sin el costo de un mundial.", { ind: { imagen: 0.5, crecimiento: 0.03 }, grp: { jovenes: 0.04 } }),
    ] },
  { id: "capital", re: /\b(muda\w*|traslada\w*|mover|move\w*|cambia\w*) (la )?capital\b|\bnueva capital\b/, consulta: ["Interior", "Obras Públicas"],
    veredicto: () => "ley",
    entendido: () => "trasladar la Capital Federal",
    razones: () => [
      "La Capital se fija por una ley especial del Congreso, previa cesión de las legislaturas provinciales del territorio (art. 3). En 1987 se aprobó el traslado a Viedma y nunca se ejecutó por falta de plata.",
      "Mudar ministerios, Congreso y tribunales cuesta varios puntos del PBI.",
    ],
    alternativas: () => [
      alt("Mandar el proyecto de traslado al Congreso", "Lo redactamos y lo presentamos. Largo debate; los gobernadores del interior lo apoyan.", { gob: 3 }, { accion: "redactor", texto: "Quiero una ley que traslade la Capital Federal al interior del país" }),
      alt("Desconcentrar ministerios en el interior", "Mudar organismos nacionales a distintas provincias. Más barato y simbólico.", { ind: { deficit: 0.05, imagen: 1 }, gob: 6, grp: { estatales: -0.05 } }),
    ] },
  { id: "municipal", re: /\b(bache\w*|recoleccion|basura de la calle|alumbrado|semaforos?|poda|veredas?|cordon cuneta|zanjas?|estacionamiento medido|habilitacion de comercios|ferias? de la plaza)\b/, consulta: ["Interior", "Obras Públicas"],
    aplica: (t) => !/\b(programa|plan|fondo|financ|convenio|nacion)\b/.test(t),
    veredicto: () => "fuera",
    entendido: (t) => "resolver un servicio municipal",
    razones: () => ["Baches, alumbrado, recolección, poda y semáforos son servicios de los municipios: los presta y los cobra el intendente. La Nación no tiene cuadrillas ni presupuesto para eso, pero puede financiar."],
    alternativas: () => [
      alt("Fondo nacional de obras municipales", "Transferencias a los intendentes para pavimento, luminarias LED y recolección. Ganás intendentes; la oposición habla de reparto discrecional.", { ind: { deficit: 0.08, imagen: 0.5, desempleo: -0.05 }, gob: 4, riesgo: 1 }),
      alt("Convenio con los municipios más grandes", "La Nación pone la plata, los municipios ejecutan y rinden cuentas.", { ind: { deficit: 0.05 }, gob: 3 }),
    ] },
  { id: "emitir", re: /\b(imprimi\w*|imprimir|emiti\w*|emitir|maquinita|darle a la maquina|fabricar) (billetes|plata|pesos|dinero|moneda)?\b/, consulta: ["Economía"],
    aplica: (t) => /\b(billete|maquinita|maquina|plata|pesos|dinero|moneda|para pagar|sin limite|todo lo que haga falta)\b/.test(t) && !/\bbonos?\b/.test(t),
    veredicto: () => "riesgoso",
    entendido: () => "emitir pesos para financiar el gasto",
    razones: () => [
      "Se puede: el Banco Central le gira utilidades y adelantos al Tesoro. Pero emitir sin respaldo es la forma más rápida de acelerar la inflación y de que se escapen los dólares.",
      "Con la emisión de 1989 y 2023 la inflación se fue a tres dígitos o más. Los primeros en pagarlo son los jubilados y los informales.",
    ],
    alternativas: () => [
      alt("Emitir sin límite para pagar todo", "Lo que pidió, tal cual. El déficit se cubre, pero la inflación se dispara y las reservas caen.", { ind: { deficit: -0.6, inflacion: 3, reservas: -1500, pobreza: 1.5, imagen: -2 }, act: { mercados: -12, fmi: -10 }, dif: [{ en: 2, texto: "La emisión llega a los precios: remarcaciones diarias y el dólar paralelo se dispara.", ind: { inflacion: 2, tension: 3 } }] }),
      alt("Adelantos transitorios moderados del Banco Central", "Emisión acotada, dentro de los límites de la Carta Orgánica.", { ind: { deficit: -0.2, inflacion: 0.8, reservas: -300 }, act: { mercados: -3 } }),
      alt("Financiarse con bonos en pesos", "Deuda en el mercado local en vez de emisión. Más intereses, menos inflación.", { ind: { deficit: -0.15, deuda: 1, inflacion: 0.1 }, act: { mercados: 2 } }),
    ] },
  { id: "default", re: /\b(no paga\w*|no pague\w*|no pagar|deja\w* de pagar|defol\w*|default|repudia\w*|desconoce\w*)( (la |las )?(deuda|bonos|fmi|fondo|acreedores|bonistas))?\b/, consulta: ["Economía", "Cancillería"],
    aplica: (t) => /\b(deuda|bonos|fmi|fondo|acreedores|bonistas|default|defol)\b/.test(t),
    veredicto: () => "riesgoso",
    entendido: () => "dejar de pagar la deuda",
    razones: () => [
      "Se puede declarar la cesación de pagos, como en 2001, pero los acreedores litigan en Nueva York, se corta el crédito externo por años y las empresas tampoco consiguen financiamiento.",
      "La deuda con el FMI no se puede defaultear sin quedar fuera del sistema financiero internacional.",
    ],
    alternativas: () => [
      alt("Declarar el default", "Lo que pidió. Se libera caja en lo inmediato, pero se corta el crédito y huyen los capitales.", { ind: { deficit: -0.4, reservas: 800, crecimiento: -0.8, imagen: 2, legitimidad: -1 }, act: { mercados: -25, fmi: -20, norte: -6 }, dif: [{ en: 2, texto: "Los fondos litigan en Nueva York y embargan activos del país en el exterior.", ind: { reservas: -600, crecimiento: -0.3 } }] }),
      alt("Reestructurar con los bonistas", "Canje con quita y más plazo. Meses de negociación; los mercados lo prefieren al default.", { ind: { deuda: -3, reservas: 300 }, act: { mercados: 4, fmi: 3 }, dif: [{ en: 3, texto: "Cierra el canje de deuda con amplia adhesión.", ind: { deuda: -2 } }] }),
      alt("Reperfilar los vencimientos en pesos", "Patear los vencimientos de corto plazo. Rápido, pero asusta a los ahorristas.", { ind: { deficit: -0.15, inflacion: 0.3 }, act: { mercados: -6 } }),
    ] },
  { id: "dolarizar", re: /\b(dolariz\w*|eliminar el peso|cerrar el banco central|dinamitar el banco central|chau peso)\b/, consulta: ["Economía"],
    veredicto: (t) => (typeof S !== "undefined" && S && S.ind && S.ind.reservas > 60000) ? "ley" : "inviable",
    entendido: () => "dolarizar la economía",
    razones: () => [
      `Para dolarizar hay que cambiar todos los pesos en circulación por dólares. Con ${typeof S !== "undefined" && S && S.ind ? Math.round(S.ind.reservas).toLocaleString("es-AR") : "las"} millones de reservas no alcanza: haría falta un préstamo enorme que nadie ofrece hoy.`,
      "Cerrar el Banco Central o cambiar la moneda requiere una ley del Congreso (art. 75 inc. 6 y 11).",
      "Sin moneda propia, el país pierde la herramienta para responder a una crisis o a una sequía.",
    ],
    alternativas: () => [
      alt("Competencia de monedas", "Permitir contratos y pagos en dólares por decreto. Los que tienen dólares los usan; la demanda de pesos cae.", { ind: { inflacion: -0.2, legitimidad: -0.5 }, act: { mercados: 5 }, grp: { media: 0.05 } }),
      alt("Plan de estabilización con ancla fiscal", "Déficit cero y fin de la emisión antes de pensar en dolarizar.", { ind: { inflacion: -1, crecimiento: -0.3, tension: 2 }, act: { mercados: 6, fmi: 6, cgt: -5 } }),
      alt("Mandar al Congreso una ley de convertibilidad o dolarización", "Lo redactamos; necesita reservas y votos.", { act: { mercados: 3 } }, { accion: "redactor", texto: "Quiero una ley que establezca la convertibilidad del peso con respaldo en reservas" }),
    ] },
  { id: "hacerLey", re: /\b(sanciona\w*|aproba\w*|vota\w*|pasa\w*|saca\w*) (una |la |el )?(ley|leyes|codigo|presupuesto)\b|\b(cambia\w*|modifica\w*|reforma\w*) (el codigo|la constitucion|la ley)\b|\b(hace\w*|haceme|redacta\w*|escribi\w*|arma\w*|manda\w*|presenta\w*) (una |un )?(ley|proyecto de ley)\b/, consulta: ["Jefatura de Gabinete", "Justicia"],
    veredicto: () => "ley",
    entendido: () => "sancionar o cambiar una ley",
    razones: () => [
      "Las leyes las sanciona el Congreso, no la Jefatura de Gabinete. El presidente puede mandar proyectos, promulgarlos o vetarlos (art. 77 a 83).",
      "Si es urgente y no es materia penal, tributaria, electoral ni de partidos, se puede firmar un DNU, que el Congreso puede rechazar después (art. 99 inc. 3).",
    ],
    alternativas: (t, E, texto) => [
      alt("Redactar el proyecto y mandarlo al Congreso", "Te llevo al redactor de leyes con tu pedido escrito para que lo ajustes y lo presentes.", {}, { accion: "redactor", texto, sinCasillero: true }),
      alt("Negociar antes con los gobernadores", "Que sus legisladores lo acompañen desde el principio.", { gob: 5, ind: { deficit: 0.08 } }),
    ] },
];

// ---------- 3. Pensar la orden ----------
function pensarOrden(texto, opts = {}) {
  const t = normOrden(texto);
  const E = { paises: leerPaises(t), orgs: leerOrgs(t), territorio: leerTerritorio(t), inst: leerInstituciones(t), monto: leerMonto(t) };
  // casos límite: van primero, porque cambian la respuesta
  for (const C of CASOS_LIMITE) {
    C.re.lastIndex = 0;
    if (!C.re.test(t)) continue;
    if (C.aplica && !C.aplica(t, E)) continue;
    const v = C.veredicto(t, E);
    return { tipo: "caso", caso: C, veredicto: v, entendido: C.entendido(t, E), razones: C.razones(t, E, v), alternativas: C.alternativas(t, E, String(texto || "").trim()), E, t };
  }
  const P = interpretarOrden(texto);
  // "combatí los femicidios", "terminá con los incendios": pelear contra un problema de un área es reforzarla, no recortarla
  if (P.area && P.area.tipo === "sector" && P.accion === "reducir") {
    const malas = MALES_AREA[P.area.id];
    if ((malas && malas.test(t)) || /\b(combat\w*|luch\w*|erradic\w*|terminar? con|termina con|acaba\w* con|frena\w*|prevenir|preveni\w*|evita\w*)\b/.test(t)) P.accion = P.area.control && /\b(control|fiscaliz|persegu)/.test(t) ? "controlar" : "aumentar";
  }
  if (/^(dale|metele|hace|hacelo|vamos)( (gas|nomas|para adelante|con todo|algo|eso|lo que sea))?$/.test(t)) P.area = null;
  const unk = desconocidas(t);
  const tipeo = unk.map(w => ({ w, s: quisoDecir(w) })).filter(x => x.s);
  // no entendió el tema: lo dice y pregunta, sin reemplazar el pedido
  if (!P.area) {
    // si nombra un país u organismo, el tema es la relación exterior o la deuda
    if (E.orgs.some(o => o.id === "fmi" || o.id === "bm" || o.id === "bid")) P.area = AREAS_ORDEN.find(a => a.id === "deuda");
    else if (E.paises.length || E.orgs.length) P.area = AREAS_ORDEN.find(a => a.id === "exterior");
  }
  if (!P.area) return { tipo: "noEntendi", P, E, pregunta: preguntaNoEntendi(P, texto, unk, tipeo) };
  // entendió un tema, pero hay palabras centrales que no conoce: confirma antes de actuar
  const hits = (t.match(new RegExp(P.area.re.source, "g")) || []).length;
  if (!opts.confirmado && ((unk.length >= 2 && hits <= 1) || (tipeo.length && hits <= 1 && unk.length >= 1))) {
    return { tipo: "noEntendi", P, E, pregunta: preguntaConfirmar(P, texto, unk, tipeo) };
  }
  return { tipo: "orden", P, E, notas: notasRealismo(P, t, E) };
}

// palabras que nombran el problema de un área (no el área misma)
const MALES_AREA = { genero: /femicid|violencia/, ambiente: /incendio|contamina|desmonte|basural|derrame/, energia: /apagon|corte de luz|cortes de luz/, salud: /dengue|epidemia|pandemia|enfermedad|brote/, educacion: /desercion|analfabet|abandono escolar/, vivienda: /asentamiento|villa|deficit habitacional|toma de tierras/, emergencias: /inundaci|catastrofe|terremoto|temporal/, transporte: /accidente|siniestro/, discapacidad: /discrimina/, conectividad: /brecha digital/ };

function listaY(xs) { return xs.length <= 1 ? (xs[0] || "") : xs.slice(0, -1).join(", ") + " y " + xs[xs.length - 1]; }

function lindo(w) { return w; }
function preguntaNoEntendi(P, texto, unk, tipeo) {
  const partes = [];
  if (P.accion) partes.push(`que quiere ${ACCION_TXT[P.accion] || "actuar"}`);
  if (P.mag.txt) partes.push(P.mag.txt);
  if (P.grupo) partes.push(`pensando en ${P.grupo.txt}`);
  if (P.prov) partes.push(`en ${P.prov.nombre}`);
  if (P.plazo.txt) partes.push(P.plazo.txt);
  const raras = unk.filter(w => w.length >= 4).slice(0, 3);
  let txt = "Presidente, no entendí lo que me pide.";
  if (partes.length) txt += ` Entiendo ${partes.join(", ")}, pero no sobre qué tema.`;
  if (raras.length) txt += ` No sé a qué se refiere con «${raras.join("», «")}».`;
  txt += " ¿Me lo explica con otras palabras? Dígame qué quiere lograr, sobre qué tema y, si puede, cuánto y para cuándo.";
  const opciones = tipeo.slice(0, 3).map(x => ({ label: `¿Quiso decir «${x.s}»?`, texto: String(texto).replace(new RegExp(x.w, "i"), x.s) }));
  return { texto: txt, noEntendi: true, desconocidas: raras, opciones };
}
function preguntaConfirmar(P, texto, unk, tipeo) {
  const raras = unk.slice(0, 3);
  const tema = queOrden({ ...P, accion: P.accion || (P.area.tipo === "precio" ? "reducir" : "aumentar") });
  const txt = `Presidente, no estoy seguro de haberle entendido. Reconozco que habla de ${P.area.nombre}, pero no sé qué quiere decir con «${raras.join("», «")}». No quiero hacer otra cosa que la que me pidió: ¿se trata de ${tema}, o me lo explica de otra forma?`;
  const opciones = [...tipeo.slice(0, 2).map(x => ({ label: `¿Quiso decir «${x.s}»?`, texto: String(texto).replace(new RegExp(x.w, "i"), x.s) })), { label: `Sí: ${tema}`, texto: String(texto), confirmado: true }];
  return { texto: txt, noEntendi: true, desconocidas: raras, opciones };
}

// realismo: plazos imposibles, competencias provinciales, metas absolutas
function notasRealismo(P, t, E) {
  const notas = [];
  const absoluto = /\b(a cero|cero|erradic\w*|elimin\w*|termina\w* con|acaba\w* con|que no (haya|exista)|nunca mas|del todo|por completo|100 ?%)\b/.test(t);
  if (absoluto && P.area.tipo === "problema" && ["inflacion", "pobreza", "empleo", "inseguridad", "corrupcion", "narco", "evasion", "deficit", "tension", "contrabando"].includes(P.area.id))
    notas.push(`Le soy franco: ${P.area.nombre} no se lleva a cero con una orden. Ningún país lo logró de un mes para otro; lo que sí puedo es bajarlo de forma sostenida.`);
  if (P.plazo.id === "urgente" && ["vivienda", "infra", "educacion", "ciencia", "energia", "transporte"].includes(P.area.id))
    notas.push("Las obras y las reformas de fondo tardan años: este mes se puede licitar, anunciar y arrancar, pero los resultados llegan más adelante.");
  if (P.prov && ["seguridad", "inseguridad", "educacion", "salud"].includes(P.area.id))
    notas.push(`La policía, las escuelas y los hospitales de ${P.prov.nombre} los maneja el gobernador: la Nación puede poner plata, fuerzas federales o firmar un convenio, no darles órdenes.`);
  if (E.monto && ["deuda", "reservas", "exterior"].includes(P.area.id) && E.monto.millones > 20000)
    notas.push(`Un préstamo de ${E.monto.millones.toLocaleString("es-AR")} millones de dólares no existe sin un programa con el FMI aprobado por el Congreso (ley 27.612), con metas de déficit y de reservas.`);
  if (P.area.id === "defensa" && E.paises.length)
    notas.push(`Una compra de armamento a ${listaY(E.paises.map(nombrePais))} necesita la licencia del país vendedor y suele venir con condiciones políticas.`);
  return notas;
}

// lo que la orden nombra (país, monto) se suma a las propuestas
function ajustarPorEntidades(props, E, P) {
  const pais = E.paises[0];
  const fmi = E.orgs.find(o => o.id === "fmi");
  return props.map(p => {
    const op = clonOp(p.op);
    let t = p.t;
    if (pais && ["exterior", "defensa", "deuda", "reservas", "comercio", "energia", "campo", "industria"].includes(P.area.id)) {
      op.pais = { ...(op.pais || {}), [pais]: (op.pais && op.pais[pais] || 0) + 4 };
      if (!new RegExp(nombrePais(pais), "i").test(t)) t = `${t} (con ${nombrePais(pais)})`;
    }
    if (fmi && ["deuda", "reservas"].includes(P.area.id)) { op.act = { ...(op.act || {}), fmi: (op.act && op.act.fmi || 0) + 3 }; }
    if (E.monto && ["deuda", "reservas"].includes(P.area.id) && op.ind && op.ind.reservas > 0) {
      const objetivo = Math.min(E.monto.millones, 25000);
      const f = R.clamp(objetivo / Math.max(1, op.ind.reservas), 0.3, 6);
      op.ind.reservas = Math.round(op.ind.reservas * f);
      if (f > 1) op.ind.deuda = Math.round(((op.ind.deuda || 0) + objetivo / 2500) * 100) / 100;
    }
    return { ...p, t, op };
  });
}

// los aliados extranjeros: una propuesta puede mover la relación con un país
const _aplicarOpcionPens = aplicarOpcion;
aplicarOpcion = function (op, d) {
  const r = _aplicarOpcionPens.apply(this, arguments);
  if (op && op.pais && typeof moverPais === "function") {
    const ms = [];
    for (const id in op.pais) { moverPais(id, op.pais[id]); ms.push(`${nombrePais(id)} ${op.pais[id] > 0 ? "+" : ""}${op.pais[id]}`); }
    if (ms.length) r.msg = `${r.msg || ""} Relaciones: ${ms.join(", ")}.`.trim();
  }
  return r;
};
