// =============================================================
//  VALDORA - La causa Malvinas: una política de Estado de largo plazo
//  El reclamo de soberanía no se gana con una orden ni en un mandato.
//  Es una campaña de años con seis indicadores:
//    · Avance del reclamo (0 a 100): la etapa en la que está la causa.
//    · Apoyo internacional, Disposición de Londres a negociar,
//      Confianza de los isleños, Presencia en el Atlántico Sur y
//      Consenso interno.
//  Cada etapa tiene una puerta: el avance no pasa de cierto punto si
//  no se cumplen sus condiciones (por ejemplo, no hay diálogo sin que
//  Londres acepte sentarse). Las acciones se reparten en seis vías
//  (foros, Londres, isleños, frente interno, Atlántico Sur, presión),
//  ocupan un casillero de agenda y tienen costos y riesgos: presionar
//  suma apoyo afuera y adentro pero aleja a Londres y a los isleños;
//  cooperar los acerca pero la oposición lo llama entrega.
//  El final posible es un tratado de transferencia de soberanía con
//  consulta en las islas y ratificación del Congreso. La vía militar
//  sigue siendo inviable salvo en un escenario extremo, y aun así sus
//  consecuencias son gravísimas.
//  Se reutilizan: la agenda (conCasillero), las relaciones con los
//  países (moverPais), el Congreso (votarCamara), los expedientes del
//  despacho (DILEMAS) y la Jefatura de Gabinete (pensamiento.js).
// =============================================================

const MALV_IND = {
  apoyo: { n: "Apoyo internacional", c: "Apoyo", d: "Países y foros que piden que se negocie la soberanía." },
  londres: { n: "Disposición de Londres a negociar", c: "Londres", d: "Cuánto acepta el Reino Unido sentarse a hablar. Sube con la cooperación y con los isleños de tu lado; baja con la presión." },
  islenos: { n: "Confianza de los isleños", c: "Isleños", d: "Lo que piensan de la Argentina los 3.500 habitantes de las islas. Londres no negocia sin ellos." },
  presencia: { n: "Presencia en el Atlántico Sur", c: "Presencia", d: "Patrullaje del mar, ciencia y logística antártica. Hay que sostenerla." },
  consenso: { n: "Consenso interno", c: "Consenso", d: "Si el reclamo es una política de Estado o la bandera de un gobierno. Sin consenso, el Congreso no ratifica nada." },
};
const MALV_BASE = {
  hoy:    { avance: 12, apoyo: 45, londres: 12, islenos: 6, presencia: 22, consenso: 55 },
  "2015": { avance: 14, apoyo: 50, londres: 6, islenos: 4, presencia: 18, consenso: 50 },
  "2001": { avance: 10, apoyo: 35, londres: 22, islenos: 9, presencia: 20, consenso: 45 },
  "1989": { avance: 4, apoyo: 30, londres: 2, islenos: 2, presencia: 25, consenso: 40, sinRelaciones: true },
  "1983": { avance: 2, apoyo: 25, londres: 0, islenos: 0, presencia: 30, consenso: 35, sinRelaciones: true },
};
const MALV_FASES = [
  { min: 0, n: "Reclamo congelado", d: "La causa está en las declaraciones de cada 2 de abril y poco más." },
  { min: 15, n: "Reclamo activo", d: "La Cancillería mueve el tema en los foros y pide negociar." },
  { min: 35, n: "Apoyo internacional", d: "La mayoría de los países pide que la Argentina y el Reino Unido negocien." },
  { min: 55, n: "Diálogo con Londres", d: "Hay una mesa con el Reino Unido, aunque todavía sin la soberanía en la agenda." },
  { min: 75, n: "Negociación de soberanía", d: "La soberanía está formalmente sobre la mesa. Se discuten plazos y garantías para los isleños." },
  { min: 90, n: "Acuerdo de transición", d: "Hay un borrador de tratado. Falta la consulta en las islas y la ratificación del Congreso." },
  { min: 100, n: "Soberanía recuperada", d: "Un tratado reconoce la soberanía argentina, con un período de transición y un estatuto para los isleños." },
];
// cada puerta frena el avance hasta que se cumplen sus condiciones
const MALV_PUERTAS = [
  { hasta: 34, req: { apoyo: 40 } },
  { hasta: 54, req: { apoyo: 50, londres: 35 }, relaciones: true },
  { hasta: 74, req: { londres: 55, islenos: 35, consenso: 50 } },
  { hasta: 89, req: { londres: 70, islenos: 50, apoyo: 65 } },
];
const MALV_VIAS = [
  { id: "foros", n: "Foros y alianzas", d: "ONU, OEA, la región y el lobby con otros países. Suben el apoyo internacional; Londres protesta." },
  { id: "londres", n: "Diálogo con Londres", d: "Negociar, cooperar y abrir canales con el Reino Unido. Acercan a Londres; la oposición habla de entrega." },
  { id: "islenos", n: "Los isleños", d: "Ganarse la confianza de los habitantes de las islas: vuelos, becas, salud y garantías por ley." },
  { id: "interno", n: "Frente interno", d: "Hacer del reclamo una política de Estado: acuerdo con la oposición, memoria y veteranos." },
  { id: "atlantico", n: "Atlántico Sur y defensa", d: "Presencia efectiva en el mar y en la Antártida. Cuesta plata; el rearme pone en guardia a Londres." },
  { id: "presion", n: "Presión", d: "Sanciones, puertos y vuelos. Suman apoyo adentro y en la región, pero alejan a Londres y a los isleños." },
];

function malvNomRegion() {
  const e = typeof eraMundo === "function" ? eraMundo() : "hoy";
  return e === "1983" ? "el Grupo de Contadora y los No Alineados" : e === "1989" ? "el Grupo de Río" : e === "2001" ? "el Mercosur y el Grupo de Río" : "la CELAC y el Mercosur";
}

const MALV_ACC = [
  // ---------- Foros y alianzas ----------
  { id: "c24", via: "foros", n: "Alegato ante el Comité de Descolonización de la ONU", cd: 12,
    d: "El canciller presenta el caso en Nueva York, con veteranos e isleños nacidos en el continente. La resolución anual insta a negociar (Res. 2065).",
    m: { apoyo: 5, avance: 3, londres: -1 }, ind: { imagen: 1 }, pais: { reinoUnido: -3 }, tit: ["Página Sur", "Malvinas: fuerte alegato argentino en el Comité de Descolonización"] },
  { id: "oea", via: "foros", n: "Declaración de la OEA", cd: 12,
    d: "La Asamblea General de la OEA aprueba por consenso una declaración que pide reanudar las negociaciones.",
    m: { apoyo: 4, avance: 2 }, pais: { brasilia: 1, norte: -1 } },
  { id: "region", via: "foros", n: "Respaldo de la región", cd: 6, nombre: () => `Respaldo de ${malvNomRegion()}`,
    d: "Una cumbre regional respalda el reclamo en su declaración final. Barato, y la relación con los vecinos mejora.",
    m: { apoyo: 4, avance: 1.5 }, pais: { brasilia: 3, uruguay: 2, andes: 2 } },
  { id: "lobby", via: "foros", n: "Gira de apoyos por África, Asia y el Caribe", cd: 8,
    d: "El canciller visita capitales que nunca se pronunciaron y ofrece cooperación técnica a cambio de su voto.",
    m: { apoyo: 6, avance: 1 }, ind: { deficit: 0.02 }, pais: { india: 3, golfo: 2, este: 2 } },
  { id: "potencias", via: "foros", n: "Pedir el respaldo de China y Rusia", cd: 12,
    d: "El Grupo de los 77 más China apoya el reclamo. Suma peso en la ONU, pero Washington y Europa toman nota.",
    m: { apoyo: 5, avance: 1 }, pais: { este: 4, eurasia: 3, norte: -4, union: -2 } },
  { id: "eeuu", via: "foros", n: "Pedir los buenos oficios de Estados Unidos", cd: 12, especial: "eeuu",
    req: () => relPais("norte") < 20 ? `La relación con Estados Unidos no alcanza (necesitás 20, tenés ${Math.round(relPais("norte"))}).` : null,
    d: "Que Washington le sugiera a Londres sentarse a hablar. Si acepta, es un empujón enorme; casi siempre se niega.",
    m: { londres: 8, avance: 3 }, pais: { norte: 2 } },
  { id: "asamblea", via: "foros", n: "Nueva resolución en la Asamblea General", cd: 24, especial: "asamblea",
    req: M => M.apoyo < 55 ? `Hace falta más apoyo internacional (55; tenés ${Math.round(M.apoyo)}): sin los votos, perder la votación es peor que no ir.` : null,
    d: "Llevar el caso a la Asamblea para una resolución nueva, la primera desde los años ochenta. Si se pierde, el reclamo retrocede.",
    m: { avance: 7, apoyo: 5, londres: 3 }, pais: { reinoUnido: -6 } },
  { id: "cij", via: "foros", n: "Opinión consultiva de la Corte Internacional de Justicia", unico: true, especial: "cij",
    req: M => !M.hitos.includes("asamblea") ? "Primero tiene que salir una resolución de la Asamblea General que pida la opinión." : M.apoyo < 60 ? `Hace falta apoyo internacional 60 (tenés ${Math.round(M.apoyo)}).` : null,
    d: "La Asamblea le pide a la Corte de La Haya que opine sobre la descolonización de las islas, como hizo con Chagos. Tarda un año y puede salir mal.",
    m: { avance: 10, londres: 10, apoyo: 8 } },
  // ---------- Diálogo con Londres ----------
  { id: "relaciones", via: "londres", n: "Restablecer relaciones bajo el paraguas de soberanía", unico: true,
    req: M => !M.sinRelaciones ? "Ya hay relaciones diplomáticas con el Reino Unido." : null,
    d: "Como en Madrid en 1989 y 1990: se reabren las embajadas y el comercio sin que nadie renuncie a su posición sobre la soberanía.",
    m: { londres: 18, islenos: 3, avance: 3, consenso: -4 }, ind: { reservas: 300, crecimiento: 0.1 }, pais: { reinoUnido: 25, union: 6 }, fx: "relaciones",
    tit: ["Diario El Faro", "Se restablecen las relaciones con el Reino Unido bajo el paraguas de soberanía"] },
  { id: "nota", via: "londres", n: "Nota formal pidiendo reanudar las negociaciones", cd: 6,
    d: "La Cancillería entrega una nota al embajador británico. No cuesta nada y deja constancia; Londres responde que no hay nada que negociar.",
    m: { avance: 1, londres: 1 }, pais: { reinoUnido: -1 } },
  { id: "mediacion", via: "londres", n: "Mediación de Brasil y la Santa Sede", cd: 12,
    req: () => relPais("brasilia") < 30 ? `La relación con Brasil no alcanza (necesitás 30, tenés ${Math.round(relPais("brasilia"))}).` : null,
    d: "Dos interlocutores que Londres respeta acercan posiciones en reuniones reservadas.",
    m: { londres: 4, avance: 1.5 }, pais: { brasilia: 2 } },
  { id: "comision", via: "londres", n: "Reunión de la comisión bilateral con el Foreign Office", cd: 6, rel: true,
    req: M => M.londres < 25 ? `Londres todavía no acepta una comisión permanente (necesitás 25, tenés ${Math.round(M.londres)}).` : null,
    d: "Vicecancilleres de los dos países revisan la agenda común: pesca, vuelos, ciencia y comercio. Rutina diplomática que sostiene la confianza.",
    m: { londres: 3, avance: 0.5 }, pais: { reinoUnido: 2 } },
  { id: "canal", via: "londres", n: "Canal reservado de negociación", especial: "canal", rel: true,
    req: M => M.canal ? "El canal reservado ya está abierto." : null,
    d: "Dos enviados se reúnen en secreto todos los meses. Acerca a Londres de a poco, pero si se filtra la oposición habla de negociar a espaldas del país.",
    m: {} },
  { id: "humanitario", via: "londres", n: "Identificar a los soldados enterrados en Darwin", unico: true, eras: ["hoy", "2015", "2001"], rel: true,
    d: "Un acuerdo humanitario con la Cruz Roja para identificar a los caídos sin nombre. Las familias lo agradecen y Londres lo valora.",
    m: { londres: 5, consenso: 6, islenos: 3 }, ind: { imagen: 2, legitimidad: 1 }, pais: { reinoUnido: 4 },
    tit: ["Página Sur", "Darwin: los caídos recuperan su nombre"] },
  { id: "ciencia", via: "londres", n: "Cooperación científica en el Atlántico Sur", unico: true, rel: true,
    d: "Campañas oceanográficas conjuntas y datos compartidos sobre pesca y clima. Bajo perfil, construye confianza.",
    m: { londres: 4, islenos: 2, apoyo: 1 }, ind: { deficit: 0.01 }, pais: { reinoUnido: 3 } },
  { id: "pesca", via: "londres", n: "Acuerdo de conservación pesquera", unico: true, rel: true,
    d: "Datos compartidos y vedas coordinadas para el calamar y la merluza. Entran dólares y se cuida el recurso; la oposición lo llama entrega.",
    m: { londres: 7, islenos: 5, presencia: 2, consenso: -4 }, ind: { reservas: 250, imagen: -1 }, pais: { reinoUnido: 5 },
    tit: ["Página Sur", "Acuerdo pesquero con Londres: la oposición denuncia una entrega"] },
  { id: "hidrocarburos", via: "londres", n: "Exploración conjunta de hidrocarburos", unico: true, rel: true,
    req: M => M.londres < 30 ? `Londres todavía no está dispuesto (necesitás 30, tenés ${Math.round(M.londres)}).` : M.usadas.sancionPetroleras ? "Sancionaste a las petroleras que operan en las islas: no hay socio que se siente." : null,
    d: "Como la declaración de 1995: una zona de cooperación con regalías compartidas, sin resignar el reclamo. Dólares y confianza a cambio de costo político.",
    m: { londres: 9, islenos: 4, consenso: -7 }, ind: { reservas: 400, crecimiento: 0.1, imagen: -2 }, pais: { reinoUnido: 6, union: 2 } },
  // ---------- Los isleños ----------
  { id: "vuelos", via: "islenos", n: "Vuelos y comunicaciones con el continente", unico: true, rel: true,
    req: M => M.usadas.cortarVuelos && S.mes - M.usadas.cortarVuelos < 24 ? "Restringiste los vuelos hace menos de dos años: nadie te cree." : null,
    d: "Un vuelo semanal desde Río Gallegos, fibra óptica y acceso a hospitales del continente. Los isleños dejan de depender solo de Londres.",
    m: { islenos: 9, londres: 4, consenso: -3 }, pais: { reinoUnido: 3 } },
  { id: "becas", via: "islenos", n: "Becas, salud y estudios para los isleños", cd: 8,
    d: "Universidades y hospitales públicos abiertos para los jóvenes y los enfermos de las islas, sin trámites.",
    m: { islenos: 5 }, ind: { deficit: 0.02 } },
  { id: "cultura", via: "islenos", n: "Diplomacia pública y cultural en inglés", cd: 6,
    d: "Campañas en inglés, intercambios deportivos y culturales, y una señal de noticias para las islas.",
    m: { islenos: 4, apoyo: 2 }, ind: { deficit: 0.01 } },
  { id: "estatuto", via: "islenos", n: "Ley de estatuto especial para los isleños", unico: true, especial: "estatuto",
    d: "Garantías por ley: idioma, derecho propio, autogobierno local, doble ciudadanía y respeto de la propiedad. Lo vota el Congreso.",
    m: { islenos: 12, londres: 6, avance: 3, consenso: 3 } },
  { id: "sondeo", via: "islenos", n: "Encuesta independiente en las islas", cd: 6, especial: "sondeo",
    d: "Una consultora extranjera mide qué piensan de verdad los isleños. Sin la encuesta, la Cancillería solo estima.",
    m: {}, ind: { deficit: 0.005 } },
  // ---------- Frente interno ----------
  { id: "acuerdoEstado", via: "interno", n: "Acuerdo de Estado con todos los partidos", cd: 18,
    d: "Una mesa con todos los bloques fija una política sobre Malvinas que no cambie con cada gobierno. Da credibilidad afuera.",
    m: { consenso: 12, apoyo: 1 }, ind: { legitimidad: 1.5, tension: -0.5 }, act: { prensa: 2 } },
  { id: "memoria", via: "interno", n: "Malvinas en las escuelas", cd: 12,
    d: "Contenidos sobre la historia, el derecho y la geografía de las islas, y la voz de los veteranos en las aulas.",
    m: { consenso: 5 }, ind: { imagen: 0.5, deficit: 0.01 } },
  { id: "veteranos", via: "interno", n: "Pensiones y salud para los veteranos", cd: 24,
    d: "Aumento de la pensión honorífica, atención en salud mental y reconocimiento a los soldados conscriptos.",
    m: { consenso: 6 }, ind: { imagen: 1.5, deficit: 0.04 }, act: { fuerzas: 2 } },
  // ---------- Atlántico Sur y defensa ----------
  { id: "patrullaje", via: "atlantico", n: "Patrullaje permanente de la milla 200", cd: 6,
    d: "Prefectura y la Armada controlan la pesca ilegal todo el año. Las multas pagan parte del costo.",
    m: { presencia: 6, londres: -1 }, ind: { reservas: 150, deficit: 0.03 }, act: { fuerzas: 3 } },
  { id: "antartida", via: "atlantico", n: "Polo logístico antártico en Ushuaia", unico: true,
    d: "Puerto, rompehielos y base de apoyo para los programas antárticos del mundo. Presencia y prestigio.",
    m: { presencia: 8, apoyo: 2 }, ind: { deficit: 0.05, desempleo: -0.05 } },
  { id: "plataforma", via: "atlantico", n: "Defender el límite de la plataforma continental", unico: true, eras: ["hoy", "2015", "2001"],
    d: "Presentar ante la comisión de la ONU el mapa de la plataforma continental, que incluye las aguas de las islas.",
    m: { apoyo: 3, presencia: 3, avance: 2 }, pais: { reinoUnido: -2 } },
  { id: "rearme", via: "atlantico", n: "Reequipar la Armada y la Fuerza Aérea", cd: 12, especial: "rearme",
    d: "Aviones, patrulleros y radares. Más presencia, pero Londres refuerza su base y los isleños se asustan.",
    m: { presencia: 10, londres: -6, islenos: -3 }, ind: { reservas: -1200 }, act: { fuerzas: 8 }, pais: { reinoUnido: -6 } },
  // ---------- Presión ----------
  { id: "sancionPetroleras", via: "presion", n: "Sanciones a las petroleras que operan en las islas", unico: true,
    req: M => M.usadas.hidrocarburos ? "Firmaste la exploración conjunta: sancionar a tus socios rompería el acuerdo." : null,
    d: "Las empresas que exploran sin permiso argentino no pueden operar en el país. Popular adentro; Londres y Europa protestan.",
    m: { londres: -6, islenos: -4, consenso: 5, avance: 1.5 }, ind: { imagen: 1 }, pais: { reinoUnido: -6, union: -2 } },
  { id: "puertos", via: "presion", n: "Cerrar los puertos de la región a la bandera de las islas", unico: true,
    req: () => relPais("brasilia") < 25 || relPais("uruguay") < 25 ? "Hace falta que Brasil y Uruguay acompañen (relación 25 o más con los dos)." : null,
    d: "El Mercosur niega sus puertos a los buques con bandera de las islas. Golpea la economía isleña y muestra a la región unida.",
    m: { londres: -7, islenos: -8, apoyo: 2, avance: 2, consenso: 4 }, pais: { reinoUnido: -8, brasilia: -1, uruguay: -1 } },
  { id: "cortarVuelos", via: "presion", n: "Restringir los vuelos y el sobrevuelo hacia las islas", unico: true,
    req: M => M.usadas.vuelos ? "Abriste los vuelos al continente: cortarlos sería castigar a los isleños que confiaron." : null,
    d: "Sin permisos de sobrevuelo para los vuelos chilenos. Presiona, pero los isleños lo viven como un castigo.",
    m: { islenos: -10, londres: -5, consenso: 4, avance: 1 }, pais: { reinoUnido: -5, andes: -2 } },
  // ---------- El final: tratado ----------
  { id: "tratado", via: "londres", n: "Tratado de transferencia de soberanía", cd: 6, especial: "tratado", final: true,
    req: M => M.faseDesde && M.faseDesde[4] != null && (S.mes || 1) - M.faseDesde[4] < 18 ? `Una negociación de soberanía no se cierra rápido: hacen falta al menos 18 meses desde que la soberanía entró en la agenda (mes ${M.faseDesde[4]}); el tratado se puede mandar desde el mes ${M.faseDesde[4] + 18}.` : M.avance < 90 ? `El reclamo tiene que estar en la etapa «Acuerdo de transición» (avance 90; hoy ${Math.round(M.avance)}).` : !cumplePuertaMalv(M, MALV_PUERTAS[3]) ? "Se cayeron las condiciones de la etapa: revisá Londres, los isleños y el apoyo internacional." : null,
    d: "Soberanía argentina con una transición de dos años y un estatuto para los isleños. Primero vota la gente de las islas, con veedores de la ONU; después lo ratifica el Congreso.",
    m: {} },
  // ---------- Vía militar: inviable salvo escenario extremo ----------
  { id: "militar", via: "atlantico", n: "Opción militar", unico: true, especial: "militar", militar: true,
    req: M => escenarioExtremoMalv(M) ? null : "Inviable: el Reino Unido tiene en las islas una base con aviones de combate, defensa antiaérea y apoyo de la OTAN, y la Constitución manda recuperarlas por medios pacíficos. Solo se abriría ante un retiro británico y con una presencia propia muy alta.",
    d: "Un desembarco aprovechando la crisis británica. Sanciones, aislamiento y muertos casi seguros; las chances de sostener las islas son mínimas.",
    m: {} },
];

// ---------- Estado ----------
function malv() {
  if (!S) return null;
  if (!S.malvinas) {
    const b = MALV_BASE[typeof eraMundo === "function" ? eraMundo() : "hoy"] || MALV_BASE.hoy;
    S.malvinas = { avance: b.avance, apoyo: b.apoyo, londres: b.londres, islenos: b.islenos, presencia: b.presencia, consenso: b.consenso,
      sinRelaciones: !!b.sinRelaciones, usadas: {}, hitos: [], hist: [], faseMax: 0, ultima: 0, canal: null, proyectos: [],
      gobUK: "conservador", crisisUK: null, refuerzo: null, sondeo: null, recuperadas: false, transicion: null, ocupacion: null, derrota: null };
    S.malvinas.faseMax = faseMalv(S.malvinas);
  }
  return S.malvinas;
}
function faseMalv(M) { M = M || malv(); let i = 0; MALV_FASES.forEach((f, j) => { if (M.avance >= f.min - 1e-9) i = j; }); return i; }
function cumplePuertaMalv(M, p) { if (p.relaciones && M.sinRelaciones) return false; return Object.keys(p.req).every(k => M[k] >= p.req[k]); }
function topeLondresMalv(M) { M = M || malv(); return R.clamp(36 + M.islenos * 1.0 + (M.gobUK === "laborista" ? 6 : 0), 0, 100); }
function techoMalv(M) { M = M || malv(); if (M.recuperadas) return 100; for (const p of MALV_PUERTAS) if (!cumplePuertaMalv(M, p)) return p.hasta; return 99; }
function puertaPendienteMalv(M) { M = M || malv(); return MALV_PUERTAS.find(p => !cumplePuertaMalv(M, p)) || null; }
// lo que hoy frena el reclamo, en palabras
function frenoMalv(M) {
  M = M || malv();
  const p = puertaPendienteMalv(M); if (!p) return null;
  const falta = Object.keys(p.req).filter(k => M[k] < p.req[k]).map(k => ({ k, n: MALV_IND[k].n, quiere: p.req[k], tiene: Math.round(M[k]) }));
  if (p.relaciones && M.sinRelaciones) falta.unshift({ k: "relaciones", n: "relaciones diplomáticas con el Reino Unido", quiere: null, tiene: null });
  const fase = MALV_FASES.find(f => f.min > p.hasta) || MALV_FASES[MALV_FASES.length - 1];
  return { hasta: p.hasta, fase: fase.n, falta };
}
function escenarioExtremoMalv(M) { M = M || malv(); return !!(M.crisisUK && M.crisisUK.hasta >= (S.mes || 1) && M.presencia >= 55 && !M.recuperadas && !M.ocupacion); }
function islenosVisibleMalv(M) { M = M || malv(); return M.sondeo && (S.mes || 1) - M.sondeo <= 6; }
function nombreAccMalv(A) { return A.nombre ? A.nombre() : A.n; }

function aplicarMalv(m, f = 1) {
  const M = malv(); if (!m) return { tope: false };
  // rendimientos decrecientes: cuanto más alto el indicador, más cuesta subirlo; Londres no va más allá de lo que aceptan los isleños
  for (const k in m) if (k !== "avance" && k in MALV_IND) {
    if (m[k] > 0) { const tope = k === "londres" ? topeLondresMalv(M) : 100; if (M[k] < tope) M[k] = Math.min(tope, M[k] + m[k] * f * Math.max(0.2, 1 - M[k] / 140)); }
    else M[k] = R.clamp(M[k] + m[k], 0, 100);
  }
  let tope = false;
  if (m.avance) {
    const v = m.avance * (m.avance > 0 ? f * 0.7 : 1), techo = techoMalv(M);
    if (v > 0) { if (M.avance + v > techo + 1e-9) tope = true; M.avance = Math.max(M.avance, Math.min(M.avance + v, techo)); }
    else M.avance = R.clamp(M.avance + v, 0, 100);
  }
  return { tope };
}
function txtMalv(m) {
  const out = [];
  if (m.avance) out.push(`Avance ${m.avance > 0 ? "+" : ""}${Math.round(m.avance * 10) / 10}`);
  for (const k in MALV_IND) if (m[k]) out.push(`${MALV_IND[k].c} ${m[k] > 0 ? "+" : ""}${Math.round(m[k] * 10) / 10}`);
  return out.join(", ");
}
function histMalv(txt, tipo) { const M = malv(); M.hist.unshift({ mes: S.mes || 1, txt, tipo: tipo || "info" }); if (M.hist.length > 40) M.hist.pop(); }

// por qué no se puede hacer una acción (o null si se puede)
function bloqueoMalv(A, M) {
  M = M || malv();
  if (M.recuperadas && !A.final) return "Las islas ya volvieron a la soberanía argentina por tratado.";
  if (M.recuperadas && A.final) return "El tratado ya está ratificado.";
  if (M.ocupacion && !A.militar) return "Con las islas ocupadas por la fuerza, nadie negocia con la Argentina.";
  if (A.eras && !A.eras.includes(eraMundo())) return "No corresponde a esta época.";
  if (A.rel && M.sinRelaciones) return "Sin relaciones diplomáticas con el Reino Unido no hay con quién hacerlo. Primero hay que restablecerlas.";
  if (A.unico && M.usadas[A.id] != null) return "Ya está hecho.";
  if (A.cd && M.usadas[A.id] != null && (S.mes || 1) - M.usadas[A.id] < A.cd) return `Se hizo en el mes ${M.usadas[A.id]}: se puede repetir desde el mes ${M.usadas[A.id] + A.cd}.`;
  if (A.req) { const r = A.req(M); if (r) return r; }
  return null;
}
function accionesMalv(via) { return MALV_ACC.filter(a => (!via || a.via === via) && (!a.eras || a.eras.includes(eraMundo()))); }
function disponiblesMalv() { const M = malv(); return accionesMalv().filter(a => !bloqueoMalv(a, M)); }

// ---------- Ejecutar una acción ----------
function accionMalvinas(id, opts = {}) {
  if (!S || S.fase !== "gobierno") return { ok: false, msg: "La política exterior la conduce el presidente." };
  const M = malv(), A = MALV_ACC.find(a => a.id === id);
  if (!A) return { ok: false, msg: "Acción desconocida." };
  const motivo = bloqueoMalv(A, M); if (motivo) return { ok: false, msg: motivo, tipo: "aviso" };
  const hacer = () => {
    const can = typeof titularDe === "function" ? titularDe("Cancillería") : null;
    const f = typeof factorMinistro === "function" ? factorMinistro(can) : 1;
    const r = A.especial ? MALV_ESP[A.especial](A, M, f) : efectoMalv(A, M, f);
    if (r.ok === false) return r;
    if (!r.reintento) M.usadas[A.id] = S.mes || 1;
    M.ultima = S.mes || 1;
    histMalv(`${nombreAccMalv(A)}. ${r.corto || ""}`.trim(), r.tipo);
    r.msg = `${r.msg} ${estadoTxtMalv()}`.trim();
    log(r.msg, r.tipo || "info");
    return r;
  };
  return opts.sinCasillero || typeof conCasillero !== "function" ? hacer() : conCasillero(1, hacer);
}
function efectoMalv(A, M, f, m) {
  m = m || A.m;
  const { tope } = aplicarMalv(m, f);
  if (A.ind) aplicarEfectos(A.ind, A.grp);
  if (A.act) for (const k in A.act) moverActor(k, A.act[k]);
  if (A.pais) for (const k in A.pais) moverPais(k, A.pais[k]);
  if (A.fx === "relaciones") M.sinRelaciones = false;
  if (A.tit && typeof titular === "function") titular(A.tit[0], A.tit[1]);
  if (typeof publicarBoletin === "function") publicarBoletin("resolucion", nombreAccMalv(A), A.d, { organismo: "Ministerio de Relaciones Exteriores" });
  const cambios = txtMalv(m);
  const fr = tope ? frenoMalv(M) : null;
  const freno = fr ? ` El avance quedó frenado en ${fr.hasta}: para pasar a «${fr.fase}» falta ${listaFaltaMalv(fr)}.` : "";
  return { ok: true, tipo: "bueno", msg: `${nombreAccMalv(A)}.${cambios ? " " + cambios + "." : ""}${freno}`, corto: cambios };
}
function listaFaltaMalv(fr) { const xs = fr.falta.map(x => x.quiere == null ? x.n : `${x.n} ${x.quiere} (hoy ${x.tiene})`); return typeof listaY === "function" ? listaY(xs) : xs.join(", "); }
function estadoTxtMalv() { const M = malv(); return `Causa Malvinas: «${MALV_FASES[faseMalv(M)].n}», avance ${Math.round(M.avance)}/100.`; }

const MALV_ESP = {
  eeuu(A, M, f) {
    moverPais("norte", 2);
    if (R.rand() < 0.3 + Math.max(0, relPais("norte") - 20) / 200) return efectoMalv(A, M, f);
    aplicarMalv({ apoyo: 1 });
    return { ok: true, tipo: "aviso", msg: "Washington escucha, pero responde que es un tema bilateral y no presiona a su aliado. Al menos quedó registrado.", corto: "Washington no se involucra" };
  },
  asamblea(A, M, f) {
    const p = R.clamp(0.25 + M.apoyo / 150, 0.2, 0.9);
    if (R.rand() < p) {
      const r = efectoMalv(A, M, f); M.hitos.push("asamblea");
      if (typeof titular === "function") titular("Diario El Faro", "La ONU vuelve a pedir que se negocie la soberanía de Malvinas");
      r.msg = `La Asamblea General aprobó la resolución por amplia mayoría. ${r.msg}`; return r;
    }
    aplicarMalv({ apoyo: -4, avance: -2 }); aplicarEfectos({ imagen: -2 });
    return { ok: true, tipo: "malo", msg: "La resolución no consiguió los votos: muchos países se abstuvieron. Londres festeja y la oposición habla de improvisación. Apoyo −4, avance −2.", corto: "La resolución no pasó" };
  },
  cij(A, M) {
    M.proyectos.push({ id: "cij", hasta: (S.mes || 1) + 12 });
    moverPais("reinoUnido", -5);
    return { ok: true, tipo: "info", msg: "La Asamblea pidió la opinión consultiva. La Corte Internacional de Justicia se pronuncia en un año: si es favorable, Londres queda muy presionado; si no, el reclamo retrocede.", corto: "Pedida la opinión a La Haya" };
  },
  canal(A, M) {
    M.canal = { desde: S.mes || 1 };
    return { ok: true, tipo: "aviso", msg: "Se abre un canal reservado con Londres: cada mes acerca posiciones. Mientras no se filtre, todo bien; podés cerrarlo cuando quieras.", corto: "Canal reservado abierto" };
  },
  estatuto(A, M, f) {
    const ley = { ideo: 50, nombre: "Ley de estatuto especial para los habitantes de las Islas Malvinas" };
    const extra = (M.consenso - 40) * 1.2;
    const v1 = votarCamara("dip", ley, { extra }), v2 = v1.aprobado ? votarCamara("sen", ley, { extra }) : null;
    const pasos = [v1, v2].filter(Boolean);
    if (v1.aprobado && v2.aprobado) { const r = efectoMalv(A, M, f); r.pasos = pasos; r.msg = `El Congreso sancionó el estatuto especial para los isleños. ${r.msg}`; return r; }
    aplicarMalv({ consenso: -3 });
    return { ok: true, tipo: "malo", pasos, msg: "El Congreso no aprobó el estatuto: la oposición lo llamó una concesión. Consenso −3. Podés volver a intentarlo con más consenso interno.", corto: "El Congreso rechazó el estatuto", reintento: true };
  },
  sondeo(A, M) {
    M.sondeo = S.mes || 1; aplicarEfectos(A.ind);
    const v = Math.round(M.islenos);
    const lectura = v < 15 ? "casi todos quieren seguir siendo británicos y desconfían de la Argentina" : v < 35 ? "la mayoría desconfía, pero crece una minoría que valora los vínculos con el continente" : v < 50 ? "están divididos: muchos aceptarían hablar con garantías" : "una mayoría aceptaría un acuerdo con garantías fuertes";
    return { ok: true, tipo: "info", msg: `La encuesta en las islas muestra una confianza de ${v}/100: ${lectura}.`, corto: `Confianza medida: ${v}` };
  },
  rearme(A, M, f) {
    const r = efectoMalv(A, M, f);
    if (R.rand() < 0.5) M.refuerzo = (S.mes || 1) + 1;
    return r;
  },
  tratado(A, M) {
    // 1. consulta en las islas con veedores de la ONU
    const pc = R.clamp((M.islenos - 20) / 45, 0.05, 0.92);
    if (R.rand() >= pc) {
      aplicarMalv({ islenos: -10, avance: -8, londres: -4 });
      const pct = Math.round(52 + R.rand() * 18);
      if (typeof titular === "function") titular("Diario El Faro", `Malvinas: el ${pct}% de los isleños rechaza el tratado`);
      return { ok: true, tipo: "malo", msg: `En la consulta con veedores de la ONU, el ${pct}% de los isleños votó en contra del tratado. Londres congela la firma. Isleños −10, avance −8, Londres −4.`, corto: "Los isleños rechazaron el tratado" };
    }
    // 2. ratificación del Congreso (art. 75 inc. 22)
    const ley = { ideo: 50, nombre: "Tratado de transferencia de soberanía de las Islas Malvinas" };
    const extra = (M.consenso - 40) * 1.4;
    const v1 = votarCamara("sen", ley, { extra }), v2 = v1.aprobado ? votarCamara("dip", ley, { extra }) : null;
    const pasos = [v1, v2].filter(Boolean);
    if (!(v1.aprobado && v2.aprobado)) {
      aplicarMalv({ consenso: -4, londres: -2 });
      return { ok: true, tipo: "malo", pasos, msg: "Los isleños aprobaron el tratado, pero el Congreso no lo ratificó: la oposición objeta la transición y el estatuto. Consenso −4. Podés volver a mandarlo en seis meses.", corto: "El Congreso no ratificó el tratado" };
    }
    M.recuperadas = true; M.avance = 100; M.transicion = { hasta: (S.mes || 1) + 24 }; M.canal = null;
    M.hitos.push("tratado");
    aplicarEfectos({ imagen: 10, legitimidad: 8, tension: -4 });
    moverPais("reinoUnido", 20); moverPais("union", 5); moverPais("norte", 5);
    if (typeof titular === "function") titular("Diario El Faro", "Histórico: el Reino Unido reconoce la soberanía argentina sobre Malvinas");
    if (typeof publicarBoletin === "function") publicarBoletin("ley", "Apruébase el Tratado de transferencia de soberanía de las Islas Malvinas, Georgias del Sur y Sandwich del Sur", "Transición de 24 meses, estatuto especial para los habitantes de las islas y garantías de idioma, derecho propio y autogobierno local.", { organismo: "Congreso de la Nación" });
    return { ok: true, tipo: "bueno", pasos, msg: "Los isleños aprobaron el tratado en la consulta y el Congreso lo ratificó. El Reino Unido reconoce la soberanía argentina: empieza una transición de dos años con un estatuto especial para los isleños.", corto: "Tratado ratificado" };
  },
  militar(A, M) {
    const crisis = M.crisisUK && M.crisisUK.hasta >= (S.mes || 1);
    const p = R.clamp(0.04 + (M.presencia - 55) / 300 + (crisis ? 0.08 : 0), 0.03, 0.25);
    // lo que pasa siempre: sanciones, aislamiento y el reclamo pacífico destruido
    aplicarEfectos({ reservas: -3500, crecimiento: -2.5, inflacion: 2, tension: 8, legitimidad: -8 });
    for (const [k, v] of Object.entries({ reinoUnido: -80, norte: -35, union: -35, japon: -15, andes: -10, brasilia: -8 })) moverPais(k, v);
    for (const [k, v] of Object.entries({ fmi: -20, mercados: -20 })) moverActor(k, v);
    M.apoyo *= 0.4; M.londres = 0; M.islenos = 0; M.canal = null;
    if (typeof crisisActivas === "function" && S.mundo) S.mundo.onf.prestigio = R.clamp(S.mundo.onf.prestigio - 25, 0, 100);
    if (R.rand() < p) {
      M.ocupacion = { desde: S.mes || 1 };
      aplicarEfectos({ imagen: 8 });
      if (typeof titular === "function") titular("Diario El Faro", "Tropas argentinas desembarcan en Malvinas");
      return { ok: true, tipo: "aviso", msg: "El desembarco sale: la guarnición reducida se rinde y la bandera flamea en Puerto Argentino. Pero el Consejo de Seguridad exige el retiro, llegan las sanciones de Europa y Estados Unidos, y Londres arma una fuerza de tareas. La plaza se llena; la economía se hunde.", corto: "Desembarco: islas ocupadas" };
    }
    M.derrota = S.mes || 1; M.avance = 0; M.consenso = Math.max(0, M.consenso - 25);
    aplicarEfectos({ imagen: -15, legitimidad: -15, tension: 10 });
    if (typeof titular === "function") titular("Página Sur", "Desastre en el Atlántico Sur");
    return { ok: true, tipo: "malo", msg: "La operación fracasa: la defensa británica derriba los aviones y hunde un buque antes del desembarco. Hay muertos, sanciones y aislamiento. El reclamo pacífico de décadas queda destruido y la oposición pide tu juicio político.", corto: "Derrota militar" };
  },
};

function cerrarCanalMalv() {
  const M = malv(); if (!M.canal) return { ok: false, msg: "No hay ningún canal reservado abierto." };
  M.canal = null; histMalv("Cerraste el canal reservado con Londres.");
  return { ok: true, msg: "Se cierra el canal reservado con Londres. Lo avanzado queda, pero se deja de acercar posiciones.", tipo: "info" };
}

// ---------- Recomendaciones: qué destraba el reclamo ----------
function recomendadasMalv(n = 3, filtro) {
  const M = malv(), fr = frenoMalv(M), disp = disponiblesMalv().filter(a => !a.militar && (!filtro || filtro(a)));
  const peso = a => {
    let s = (a.m.avance || 0) * 1.5;
    if (a.final) s += 100;
    if (!fr) s += (a.m.islenos || 0) * 1.5 + (a.m.consenso || 0) + (a.m.londres || 0) * 0.5; // última etapa: la consulta y el Congreso
    if (fr) for (const x of fr.falta) { if (x.k === "relaciones" && a.id === "relaciones") s += 50; else if (a.m[x.k] > 0) s += a.m[x.k] * 2; }
    for (const k in MALV_IND) if (a.m[k] < 0) s += a.m[k] * (M[k] + a.m[k] < 55 ? 2 : 0.5); // no romper lo que se necesita
    if (a.m.consenso > 0 && M.consenso < 55) s += a.m.consenso * 1.5;
    if (a.especial === "canal") s += fr && fr.falta.some(x => x.k === "londres") ? 10 : 3;
    if (a.especial === "sondeo") s -= 6;
    return s;
  };
  return disp.map(a => ({ a, s: peso(a) })).sort((x, y) => y.s - x.s).slice(0, n).map(x => x.a);
}

// ---------- El mes en el Atlántico Sur ----------
// azar propio de la causa: no consume la secuencia aleatoria del resto del juego
let _azarMalvN = 0;
function azarMalv() {
  let h = 2166136261 ^ ((S.mes || 1) * 7919 + (++_azarMalvN) * 104729);
  const I = S.ind || {}; h ^= Math.floor((I.reservas || 0) * 7) ^ Math.floor((I.inflacion || 0) * 1e4) ^ Math.floor((I.imagen || 0) * 1e3);
  h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function pickMalv(xs) { return xs[Math.floor(azarMalv() * xs.length)]; }
function pasoMalvinas(eventos) {
  const M = malv(), mes = S.mes || 1, mesCal = ((mes - 1) % 12) + 1; // mes del mandato 1 = diciembre
  const ev = (titulo, texto, tipo) => { eventos.push({ titulo, texto, tipo: tipo || "info" }); histMalv(texto, tipo); };
  const can = typeof titularDe === "function" ? titularDe("Cancillería") : null, f = typeof factorMinistro === "function" ? factorMinistro(can) : 1;
  const hacia = (k, base, tasa) => { M[k] = R.clamp(M[k] + (base - M[k]) * tasa, 0, 100); };
  // la transición y la ocupación tienen su propia lógica
  if (M.recuperadas) {
    if (M.transicion && mes >= M.transicion.hasta) {
      M.transicion = null; aplicarEfectos({ imagen: 6, legitimidad: 4, tension: -3 });
      if (typeof titular === "function") titular("Diario El Faro", "Se iza la bandera argentina en Puerto Argentino");
      ev("Se iza la bandera en Puerto Argentino", "Termina la transición: la bandera argentina flamea en Puerto Argentino junto a la de las islas, y el estatuto especial de los isleños entra en plena vigencia. Una causa de casi dos siglos se cerró por la vía pacífica.", "bueno");
    } else if (M.transicion) aplicarEfectos({ deficit: 0.01 });
    return;
  }
  if (M.ocupacion) {
    aplicarEfectos({ reservas: -400, crecimiento: -0.3, tension: 1 });
    if (mes - M.ocupacion.desde === 2 && !(S.expedientes || []).some(e => e.id === "malvUltimatum" && !e.resuelto)) {
      (S.expedientes = S.expedientes || []).push({ id: "malvUltimatum", resuelto: false });
      ev("La fuerza de tareas británica llega al Atlántico Sur", "El Consejo de Seguridad da un ultimátum: retiro inmediato. La flota británica está a días de las islas. Hay un expediente en el despacho.", "malo");
    }
    return;
  }
  // derivas: lo que no se sostiene, se pierde
  const baseLondres = 12 + M.islenos * 0.6 + (M.gobUK === "laborista" ? 8 : 0) - (M.sinRelaciones ? 10 : 0);
  hacia("londres", baseLondres, 0.01); hacia("apoyo", 38, 0.015);
  if (M.londres > topeLondresMalv(M)) M.londres = Math.max(topeLondresMalv(M), M.londres - 1.5); hacia("islenos", 3, 0.004); hacia("consenso", 48, 0.02); hacia("presencia", 18, 0.015);
  if (mes - (M.ultima || 0) > 8 && M.avance > 5) M.avance -= 0.4; // el reclamo se enfría si nadie lo mueve
  const techo = techoMalv(M);
  if (M.avance > techo + 1e-9) M.avance = Math.max(techo, M.avance - 0.6); // se cayó una condición de la etapa
  if (M.apoyo >= 55 && M.londres >= 40) M.avance = Math.max(M.avance, Math.min(techo, M.avance + 0.2)); // el diálogo avanza solo
  // canal reservado: acerca a Londres; puede filtrarse
  if (M.canal) {
    aplicarMalv({ londres: 0.8, avance: 0.4 }, f);
    const per = (S.periodistas || []).reduce((a, p) => a + (p.progreso || 0), 0) / Math.max(1, (S.periodistas || []).length);
    const pf = 0.035 * (1 + (mes - M.canal.desde) / 24) * (1 + per / 150) * (can && can.lealtad < 35 ? 1.6 : 1);
    if (azarMalv() < pf) {
      M.canal = null; aplicarMalv({ consenso: -9, londres: -5 }); aplicarEfectos({ imagen: -4, legitimidad: -3 });
      if (typeof moverActor === "function") moverActor("prensa", -5);
      if (typeof titular === "function") titular(pickMalv(["Diario El Faro", "Página Sur", "La Posta"]), "Exclusivo: las reuniones secretas con Londres por Malvinas");
      ev("Se filtró el canal reservado con Londres", "Un diario publica las reuniones secretas con enviados británicos. La oposición habla de negociar la soberanía a espaldas del país y pide interpelar al canciller. Consenso −9, Londres −5.", "malo");
    }
  }
  // proyectos de largo plazo: la opinión de La Haya
  for (const P of M.proyectos.filter(p => !p.hecho && mes >= p.hasta)) {
    P.hecho = true;
    if (P.id === "cij") {
      if (azarMalv() < R.clamp(0.3 + M.apoyo / 200, 0.3, 0.8)) {
        aplicarMalv({ avance: 10, londres: 10, apoyo: 8 }, f); M.hitos.push("cij"); aplicarEfectos({ imagen: 3, legitimidad: 2 });
        if (typeof titular === "function") titular("Diario El Faro", "La Corte de La Haya respalda el reclamo argentino");
        ev("La Corte de La Haya se pronuncia a favor", "La Corte Internacional de Justicia opina que la descolonización de las islas no terminó y que las partes deben negociar de buena fe. Londres queda muy presionado. Avance +10, Londres +10, apoyo +8.", "bueno");
      } else {
        aplicarMalv({ avance: -6, apoyo: -8 }); aplicarEfectos({ imagen: -2 });
        ev("La Corte de La Haya no da la razón", "La Corte Internacional de Justicia evita pronunciarse sobre la soberanía y pide respetar los deseos de los habitantes. Golpe al reclamo: avance −6, apoyo −8.", "malo");
      }
    }
  }
  // Londres refuerza su base después de un rearme
  if (M.refuerzo && mes >= M.refuerzo) {
    M.refuerzo = null; aplicarMalv({ londres: -4, islenos: -2 });
    ev("Londres refuerza su base en las islas", "El Reino Unido envía un destructor y cuatro aviones de combate más a la base de Monte Agradable, en respuesta al reequipamiento argentino. Londres −4.", "aviso");
  }
  // calendario: 2 de abril y el Comité de Descolonización en junio
  if (mesCal === 5) {
    const bueno = M.consenso >= 50;
    if (bueno) aplicarEfectos({ imagen: 1 });
    ev("2 de abril: Día del Veterano y de los Caídos", `Actos en todo el país a ${(typeof anioDeMes === "function" ? anioDeMes(mes) : 2027) - 1982} años de la guerra. ${bueno ? "Todos los partidos comparten el palco: el reclamo se vive como política de Estado." : "La oposición acusa al gobierno de usar la causa: cada partido hace su propio acto."} La causa está en la etapa «${MALV_FASES[faseMalv(M)].n}».`, bueno ? "bueno" : "info");
  }
  if (mesCal === 7 && !(M.usadas.c24 != null && mes - M.usadas.c24 < 11)) ev("Sesiona el Comité de Descolonización", "Este mes el Comité de Descolonización de la ONU trata la cuestión Malvinas. Si el canciller no presenta el alegato, el reclamo pierde visibilidad. Está en Cancillería, en la causa Malvinas.", "info");
  // elecciones en el Reino Unido
  if (mes > 6 && azarMalv() < 1 / 45) {
    const antes = M.gobUK; M.gobUK = azarMalv() < 0.5 ? "laborista" : "conservador";
    if (M.gobUK !== antes) {
      const abre = M.gobUK === "laborista";
      aplicarMalv({ londres: abre ? 6 : -6 });
      ev("Cambio de gobierno en el Reino Unido", abre ? "Gana el laborismo en el Reino Unido. El nuevo canciller británico habla de «diálogo sin precondiciones» con la Argentina. Londres +6." : "Ganan los conservadores en el Reino Unido. El nuevo primer ministro promete defender «el derecho de los isleños a decidir». Londres −6.", abre ? "bueno" : "aviso");
    }
  }
  // escenario extremo: una crisis británica abre una ventana (diplomática o, muy riesgosa, militar)
  if (M.crisisUK && mes > M.crisisUK.hasta) { M.crisisUK = null; ev("Termina la crisis británica", "El Reino Unido recompone su gobierno y vuelve a reforzar la guarnición de las islas.", "info"); }
  if (!M.crisisUK && mes > 12 && azarMalv() < 0.004) {
    M.crisisUK = { hasta: mes + 12 }; aplicarMalv({ londres: 8 });
    ev("Crisis en el Reino Unido", "Escocia vota su independencia y Londres, en plena crisis fiscal, recorta sus bases en el exterior: la guarnición de las islas queda reducida a la mitad por un año. Se abre una ventana para negociar (Londres +8). En Defensa hay quienes hablan de otra cosa.", "aviso");
  }
  // expedientes de la causa: entran al despacho con su propio azar (peso 0 en el mazo general)
  if (azarMalv() < 0.09 && typeof DILEMAS !== "undefined") {
    const recientes = (S.historialExp || []).slice(-18);
    const pos = DILEMAS.filter(d => /^malv/.test(d.id) && d.cond && d.cond(S) && !recientes.includes(d.id) && !(S.expedientes || []).some(e => e.id === d.id && !e.resuelto));
    if (pos.length) { const d = pickMalv(pos); (S.expedientes = S.expedientes || []).push({ id: d.id, resuelto: false }); (S.historialExp = S.historialExp || []).push(d.id); }
  }
  // nuevas etapas: hitos y la respuesta británica
  const fa = faseMalv(M);
  if (fa > (M.faseMax || 0)) {
    M.faseMax = fa; M.faseDesde = M.faseDesde || {}; M.faseDesde[fa] = mes; aplicarEfectos({ imagen: 1, legitimidad: 1 });
    ev(`Malvinas: el reclamo entra en la etapa «${MALV_FASES[fa].n}»`, MALV_FASES[fa].d, "bueno");
    const id = fa === 3 ? "malvMesaDialogo" : fa === 4 ? "malvLeaseback" : null;
    if (id && !(S.expedientes || []).some(e => e.id === id && !e.resuelto)) (S.expedientes = S.expedientes || []).push({ id, resuelto: false });
  }
}

// ---------- Engranajes con el resto del juego ----------
// los expedientes y las propuestas pueden mover los indicadores de la causa (op.malv) o resolver la ocupación (op.malvFx)
aplicarOpcion = (orig => function (op, d) {
  const r = orig.apply(this, arguments);
  if (op && S && S.fase === "gobierno" && (op.malv || op.malvFx)) {
    const M = malv();
    if (op.malv) aplicarMalv(op.malv);
    if (op.malvFx === "retiro") { M.ocupacion = null; M.avance = 10; aplicarMalv({ apoyo: 10 }); }
    if (op.malvFx === "onu") { M.ocupacion = null; M.avance = Math.min(60, Math.max(M.avance, 40)); aplicarMalv({ apoyo: 15, londres: 10 }); }
    if (op.malvFx === "resistir") {
      M.ocupacion = null;
      if (R.rand() < 0.12) { M.avance = 50; aplicarMalv({ londres: 15 }); aplicarEfectos({ imagen: 6 }); r.msg = `${r.msg || ""} Contra todo pronóstico, la fuerza británica no logra desembarcar y Londres acepta una negociación con mediación de la ONU.`.trim(); }
      else { M.avance = 0; M.consenso = Math.max(0, M.consenso - 25); M.derrota = S.mes || 1; aplicarEfectos({ imagen: -20, legitimidad: -22, tension: 15 }); r.msg = `${r.msg || ""} Las tropas británicas recuperan las islas tras semanas de combate. Cientos de muertos, y el gobierno queda al borde del juicio político.`.trim(); r.tipo = "malo"; }
    }
    histMalv(`${d && d.titulo ? d.titulo + ": " : ""}${op.t || "decisión"}`, r.tipo);
  }
  return r;
})(aplicarOpcion);

terminarTrimestre = (orig => function () {
  const ev = orig() || [];
  if (!S || S.fase !== "gobierno" || S.perdio || S.terminoMandato) return ev;
  try { pasoMalvinas(ev); } catch (e) { if (typeof console !== "undefined") console.error(e); }
  return ev;
})(terminarTrimestre);
iniciarGobierno = (orig => function () { orig(); if (S && S.fase === "gobierno") malv(); })(iniciarGobierno);

// la Jefatura de Gabinete ejecuta acciones de la causa (ya cobró el casillero)
function accionMalvinasJG(id) { const r = accionMalvinas(id, { sinCasillero: true }); return { msg: r.msg }; }

// ---------- Expedientes de la causa ----------
if (typeof DILEMAS !== "undefined") DILEMAS.push(
  { id: "malvMesaDialogo", titulo: "Londres acepta sentarse a hablar", peso: 0, cond: () => false,
    texto: "Por primera vez en años, el Foreign Office acepta una mesa de diálogo permanente con la Cancillería. Pone una condición: la soberanía no figura en la agenda por ahora.",
    opciones: [
      { t: "Aceptar: primero cooperación y confianza", pista: "Londres y los isleños se acercan; la oposición habla de resignar el reclamo", malv: { londres: 6, islenos: 3, consenso: -3, avance: 1 }, ind: { imagen: -1 } },
      { t: "Aceptar con el paraguas de soberanía por escrito", pista: "Equilibrado: tarda, pero nadie resigna nada", malv: { londres: 3, avance: 2 }, ind: { legitimidad: 1 } },
      { t: "Exigir que la soberanía esté en la agenda", pista: "Firmeza que se aplaude adentro; Londres se levanta de la mesa", malv: { londres: -5, consenso: 3, avance: 1 }, ind: { imagen: 1 } },
    ] },
  { id: "malvLeaseback", titulo: "La propuesta británica de arriendo", peso: 0, cond: () => false,
    texto: "Un enviado británico trae en reserva una idea que ya circuló en 1980: el Reino Unido reconocería la soberanía argentina y la Argentina le arrendaría las islas por varias décadas, con administración británica.",
    opciones: [
      { t: "Tomarla como base de negociación", pista: "Gran salto en la negociación; la oposición dice que es entregar las islas por cien años", malv: { avance: 5, londres: 5, consenso: -6 }, ind: { imagen: -1 } },
      { t: "Contrapropuesta: transición corta con estatuto", pista: "Más soberanía real, menos entusiasmo en Londres", malv: { avance: 3, londres: -2, islenos: 2 } },
      { t: "Rechazarla en público", pista: "Aplausos adentro; Londres se ofende y la mesa se enfría", malv: { londres: -10, consenso: 4, avance: -3 }, ind: { imagen: 1 } },
    ] },
  { id: "malvUltimatum", titulo: "Ultimátum en el Atlántico Sur", peso: 0, cond: () => false,
    texto: "El Consejo de Seguridad exige el retiro inmediato de las tropas de las islas. La fuerza de tareas británica está a días. Los mercados están cerrados para el país y la economía se hunde.",
    opciones: [
      { t: "Retirarse y volver a la vía diplomática", pista: "Se evita la guerra; la plaza se siente traicionada", malvFx: "retiro", ind: { imagen: -8, legitimidad: 2, tension: 4 } },
      { t: "Aceptar una administración interina de la ONU", pista: "Salida negociada: las islas quedan bajo la ONU mientras se negocia", malvFx: "onu", ind: { imagen: -3, legitimidad: 3 } },
      { t: "Resistir", pista: "Guerra abierta: casi seguro termina en derrota y muertos", malvFx: "resistir", ind: { reservas: -1500, inflacion: 2 } },
    ] },
  { id: "malvPetroleras", titulo: "Licitación petrolera en las islas", peso: 0, cond: S => S.fase === "gobierno" && !!S.malvinas && !S.malvinas.recuperadas && !S.malvinas.ocupacion && S.malvinas.londres < 60,
    texto: "El gobierno de las islas adjudica a una petrolera británica un bloque de la cuenca norte, en aguas que la Argentina reclama. La empresa cotiza en Londres y tiene socios que operan en el continente.",
    opciones: [
      { t: "Sanciones y causas penales a la empresa y sus socios", pista: "Firmeza que suma consenso; Londres y Europa protestan", malv: { londres: -5, consenso: 4, avance: 1 }, pais: { reinoUnido: -5, union: -2 }, ind: { imagen: 1 } },
      { t: "Protesta formal y denuncia ante la ONU", pista: "Marca la posición sin escalar", malv: { apoyo: 2 }, pais: { reinoUnido: -2 } },
      { t: "Ofrecer participación a la petrolera estatal", pista: "Pragmático: entra en juego la cooperación; la oposición lo llama entrega", malv: { londres: 5, islenos: 3, consenso: -5 }, ind: { reservas: 200, imagen: -2 } },
    ] },
  { id: "malvEvacuacion", titulo: "Una evacuación médica desde las islas", peso: 0, cond: S => S.fase === "gobierno" && !!S.malvinas && !S.malvinas.sinRelaciones && !S.malvinas.recuperadas && !S.malvinas.ocupacion,
    texto: "Una isleña con un infarto necesita una angioplastia urgente que no se hace en las islas. El vuelo a Chile tarda demasiado y el hospital de Río Gallegos está a una hora y media.",
    opciones: [
      { t: "Autorizar el vuelo y atenderla sin cargo", pista: "Gesto humanitario: los isleños no lo olvidan", malv: { islenos: 6, londres: 2 }, ind: { imagen: 1 } },
      { t: "Autorizarlo, pero cobrando la atención", pista: "Correcto, pero frío", malv: { islenos: 1 } },
      { t: "Exigir que el pedido lo haga el gobierno británico", pista: "Firmeza formal; si sale mal, se viraliza", malv: { islenos: -6, consenso: 1 }, dif: [{ en: 1, texto: "La prensa británica publica la demora del vuelo de la isleña: «la Argentina usó una emergencia médica».", ind: { imagen: -2 }, prob: 0.5 }] },
    ] },
  { id: "malvEjercicios", titulo: "Ejercicios militares británicos en las islas", peso: 0, cond: S => S.fase === "gobierno" && !!S.malvinas && !S.malvinas.recuperadas && !S.malvinas.ocupacion,
    texto: "El Reino Unido anuncia ejercicios con misiles en las islas y aviones de combate nuevos para la base de Monte Agradable. La oposición pide una respuesta firme.",
    opciones: [
      { t: "Denunciarlo en la ONU como militarización del Atlántico Sur", pista: "Suma apoyo regional; Londres responde con dureza", malv: { apoyo: 3, londres: -2 }, pais: { reinoUnido: -3, brasilia: 1 } },
      { t: "Responder con patrullaje propio en la milla 200", pista: "Presencia; cuesta plata y tensa la relación", malv: { presencia: 4, londres: -3 }, ind: { deficit: 0.02 }, act: { fuerzas: 3 } },
      { t: "Bajar el tono y pedir información por vía diplomática", pista: "Cuida la relación con Londres; la oposición habla de tibieza", malv: { londres: 2, consenso: -2 } },
    ] },
  { id: "malvVeteranos", titulo: "Los veteranos acampan en Plaza de Mayo", peso: 0, cond: S => S.fase === "gobierno" && !!S.malvinas,
    texto: "Un grupo de ex soldados conscriptos acampa frente a la Casa Rosada: piden que se reconozca a los que estuvieron movilizados en el continente y una pensión digna.",
    opciones: [
      { t: "Recibirlos y ampliar la pensión", pista: "Justo y popular; cuesta plata", malv: { consenso: 5 }, ind: { deficit: 0.03, imagen: 1.5 } },
      { t: "Crear una comisión para revisar los casos", pista: "Gana tiempo; nadie queda conforme", malv: { consenso: 1 } },
      { t: "Pedir que levanten el acampe", pista: "Sin costo fiscal; la imagen cae", malv: { consenso: -4 }, ind: { imagen: -2, tension: 1 } },
    ] },
  { id: "malvPesquero", titulo: "Un pesquero con licencia de las islas, en aguas argentinas", peso: 0, cond: S => S.fase === "gobierno" && !!S.malvinas && !S.malvinas.recuperadas && !S.malvinas.ocupacion && S.malvinas.presencia >= 20,
    texto: "Prefectura detecta un calamarero español con licencia del gobierno de las islas pescando en aguas de la zona económica argentina, fuera del área en disputa.",
    opciones: [
      { t: "Capturarlo y llevarlo a puerto", pista: "Soberanía efectiva y una multa en dólares; Londres protesta", malv: { presencia: 4, consenso: 2, londres: -2 }, ind: { reservas: 100, imagen: 1 }, pais: { union: -2 } },
      { t: "Escoltarlo afuera y reclamar a España", pista: "Sin escalar; los pescadores del sur se enojan", malv: { presencia: 1 }, grp: { trabajadores: -0.03 } },
      { t: "Proponer a Londres un control conjunto de la pesca", pista: "Coopera y acerca; la oposición desconfía", malv: { londres: 3, consenso: -2 } },
    ] }
);

// ---------- La Jefatura de Gabinete piensa la orden con la causa a la vista ----------
// «recuperá las Malvinas» sigue siendo inviable por la fuerza o en un mandato, pero ahora el Jefe de
// Gabinete cuenta en qué etapa está el reclamo, qué lo frena y propone las acciones que lo destraban.
(function () {
  if (typeof CASOS_LIMITE === "undefined") return;
  const C = CASOS_LIMITE.find(c => c.id === "malvinas"); if (!C) return;
  const vOrig = C.veredicto, rOrig = C.razones, aOrig = C.alternativas;
  const activa = () => !!(S && S.fase === "gobierno");
  const altDe = (A, titulo) => alt(titulo || nombreAccMalv(A), `${A.d}${txtMalv(A.m) ? ` (${txtMalv(A.m)})` : ""}`, {}, { fn: ["accionMalvinasJG", A.id], ver: A.ind ? { ...A.ind } : null });
  C.veredicto = (t, E) => { const v = vOrig(t, E); return v === "inviable" && activa() && escenarioExtremoMalv() ? "riesgoso" : v; };
  C.razones = (t, E, v) => {
    const base = rOrig(t, E, v === "riesgoso" ? "inviable" : v);
    if (!activa()) return base;
    const M = malv(), out = v === "riesgoso" ? base.slice(0, 1).concat(["Hay un escenario extremo: la crisis británica dejó la guarnición reducida. Aun así, una operación militar significa sanciones, aislamiento y muertos, y destruye décadas de reclamo pacífico."]) : base.slice();
    if (M.recuperadas) return ["Presidente, las islas ya volvieron a la soberanía argentina por tratado." + (M.transicion ? ` La transición termina en el mes ${M.transicion.hasta}.` : "")];
    const fr = frenoMalv(M);
    out.push(`Por la vía pacífica, la causa está en la etapa «${MALV_FASES[faseMalv(M)].n}» (avance ${Math.round(M.avance)}/100).${fr ? ` Lo que hoy la frena para pasar a «${fr.fase}»: ${listaFaltaMalv(fr)}.` : ""} El plan completo está en Cancillería, en la causa Malvinas.`);
    return out;
  };
  C.alternativas = (t, E, texto) => {
    const orig = aOrig(t, E, texto);
    if (!activa()) return orig;
    const M = malv();
    if (M.recuperadas) return [orig[orig.length - 1], orig[0]];
    const v = C.veredicto(t, E), out = [];
    const foro = ["c24", "asamblea", "oea"].map(id => MALV_ACC.find(a => a.id === id)).find(a => a && !bloqueoMalv(a, M));
    out.push(foro && foro.id === "c24" ? altDe(foro, `Reclamo en los foros internacionales: ${foro.n.charAt(0).toLowerCase() + foro.n.slice(1)}`) : orig[0]);
    if (v === "riesgoso") { const mil = MALV_ACC.find(a => a.id === "militar"); if (!bloqueoMalv(mil, M)) out.push(altDe(mil, "Opción militar (escenario extremo)")); }
    for (const A of recomendadasMalv(4, a => !foro || a.id !== foro.id)) if (out.length < 5) out.push(altDe(A));
    return out;
  };
})();
