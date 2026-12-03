// =============================================================
//  VALDORA - Personajes que vuelven y segundas partes
//  (Departamento de Narrativa).
//
//  SEGUNDAS PARTES: una opción con `sigue: { id, en }` deja
//  programado otro expediente que llega `en` meses después,
//  pase lo que pase con el azar. Son expedientes que no salen
//  solos (peso 0): solo vienen como consecuencia.
//
//  PERSONAJES: gente que se acuerda de cómo la trataste. Cada
//  expediente de personaje cambia su texto según la memoria
//  (S.personajes[id].trato y .veces) y la actualiza al decidir.
//  Todos los nombres son ficticios.
// =============================================================

const PERSONAJES = {
  vidaurre: { nombre: "Horacio Vidaurre", rol: "periodista de investigación de Página Sur", medio: "paginasur" },
  balbuena: { nombre: "Norma \"Chiche\" Balbuena", rol: "secretaria general del gremio docente nacional" },
  sallago:  { nombre: "Ramón \"el Turco\" Sallago", rol: "gobernador de Sierras Centrales" },
  pacheco:  { nombre: "Walter Pacheco", rol: "concejal que cambia de bloque según el viento" },
};
function personaje(id) {
  if (!S.personajes) S.personajes = {};
  if (!S.personajes[id]) S.personajes[id] = { trato: 0, veces: 0, ultimo: null };
  return S.personajes[id];
}
function tratar(id, d, nota) { const p = personaje(id); p.trato = R.clamp(p.trato + d, -10, 10); p.veces++; if (nota) p.ultimo = nota; }
const _P = id => (typeof S !== "undefined" && S ? personaje(id) : { trato: 0, veces: 0, ultimo: null });

// ---------- Segundas partes (presidente) ----------
const SECUELAS = [
  { id: "sec_juicioTren", titulo: "Juicio oral por la tragedia del tren", peso: 0, cond: () => false, secuela: true,
    texto: "La auditoría que ordenaste llegó a juicio oral: tres ex funcionarios de Transporte y los dueños de la concesionaria están en el banquillo. Uno de los acusados pide declarar \"para contar quién firmaba los subsidios\".",
    opciones: [
      { t: "Que declare: el Estado es querellante", pista: "Legitimidad; puede salpicar a tu propio partido", ind: { legitimidad: 4, imagen: 2 }, riesgo: 3, dif: [{ en: 1, prob: 0.4, texto: "El acusado nombra a un dirigente de tu partido en su declaración.", ind: { imagen: -3 } }], tit: "Juicio del tren: el gobierno se presentó como querellante" },
      { t: "Bajar el perfil: que la Justicia haga su trabajo", pista: "Sin riesgo; los familiares te reclaman", ind: { imagen: -1 }, tit: "Juicio del tren: la Casa Rosada guarda silencio" },
      { t: "Ley de reparación para las víctimas", pista: "Gesto humano; cuesta plata", ind: { deficit: 0.05, imagen: 3, legitimidad: 2 }, tit: "Ley de reparación para las víctimas del tren" },
    ] },
  { id: "sec_juicioCripto", titulo: "Piden tu juicio político por la moneda digital", peso: 0, cond: () => false, secuela: true,
    texto: "La oposición presentó un pedido de juicio político por la moneda digital. No tiene los dos tercios, pero quiere interpelar a tu entorno en una comisión investigadora con cámaras de televisión.",
    opciones: [
      { t: "Ir a la comisión a dar explicaciones", pista: "Riesgoso; si sale bien, se termina el tema", ind: { legitimidad: 3 }, dif: [{ en: 0, prob: 0.4, texto: "Una pregunta incómoda en la comisión se vuelve viral.", ind: { imagen: -3 } }], tit: "El entorno presidencial fue a la comisión: tres horas de preguntas" },
      { t: "Negociar con gobernadores para frenar la comisión", pista: "La frenás; quedás como que tenés algo que esconder", ind: { legitimidad: -3, deficit: 0.05 }, gob: 5, tit: "Con votos de los gobernadores, el oficialismo frenó la comisión cripto" },
      { t: "Denunciar un \"golpe institucional\"", pista: "Tu núcleo te banca; el resto se aleja", ind: { legitimidad: -4, imagen: -1 }, grp: { media: -0.2 }, tit: "\"Es un golpe\", dijo el gobierno sobre el pedido de juicio político" },
    ] },
  { id: "sec_facturaNorte", titulo: "La Federación del Norte pasa la factura", peso: 0, cond: () => false, secuela: true,
    texto: "Con el swap en las reservas, el embajador del Norte pide dos cosas: excluir a las empresas del Este de la licitación del 5G y autorizar una \"base científica\" en el sur. La República Popular del Este amenaza con dejar de comprar soja.",
    opciones: [
      { t: "Cumplir con todo", pista: "El Norte feliz; el Este y el campo enojados", ind: { reservas: 1000, legitimidad: -2 }, act: { norte: 15, campo: -10 }, tit: "El gobierno cumplió con el Norte: sin empresas del Este y con base en el sur" },
      { t: "Cumplir con el 5G y frenar la base", pista: "Intermedio", act: { norte: 5 }, tit: "5G sin el Este, pero la base del sur queda en suspenso" },
      { t: "Decir que no: \"el swap no compra soberanía\"", pista: "Épica; el Norte puede cortar el swap", ind: { imagen: 3, reservas: -2000 }, act: { norte: -25 }, tit: "Portazo a la factura del Norte" },
    ] },
  { id: "sec_reestatizar", titulo: "La telefónica privatizada se cae a pedazos", peso: 0, cond: () => false, secuela: true,
    texto: "La empresa que compró la telefónica estatal no invirtió: hay cortes en medio país y la oposición pide reestatizarla. Los dueños dicen que \"con estas tarifas no se puede\".",
    opciones: [
      { t: "Reestatizarla", pista: "Popular; juicio internacional en camino", ind: { imagen: 3, deficit: 0.1 }, act: { mercados: -20 }, dif: [{ en: 4, texto: "Un tribunal internacional condena al país a indemnizar a los ex dueños de la telefónica.", ind: { reservas: -2500 } }], tit: "Vuelve la telefónica estatal: la reestatizaron por ley" },
      { t: "Aumentar tarifas a cambio de inversiones", pista: "Los usuarios pagan más", ind: { inflacion: 0.2, imagen: -2 }, act: { mercados: 10 }, tit: "Más tarifa para la telefónica, con promesa de inversiones" },
      { t: "Multarla y exigir el plan de obras", pista: "Intermedio", ind: { legitimidad: 1 }, act: { mercados: -5 }, tit: "Multa récord a la telefónica por los cortes" },
    ] },
  { id: "sec_finCerquito", titulo: "¿Cuándo se levanta el límite a los retiros?", peso: 0, cond: () => false, secuela: true,
    texto: "Hace meses que los ahorristas solo pueden sacar un poco por semana. Los bancos dicen que si se libera de golpe, se repite la corrida. Los ahorristas golpean las cacerolas todos los jueves.",
    opciones: [
      { t: "Liberar todo de golpe", pista: "Alivio; riesgo de nueva corrida", ind: { imagen: 4, reservas: -2500, tension: -4 }, grp: { media: 0.3 }, tit: "Fin del cerquito: los ahorristas recuperan su plata" },
      { t: "Liberar en etapas durante seis meses", pista: "Prolijo y lento", ind: { tension: -2, reservas: -800 }, tit: "El cerquito se levanta de a poco" },
      { t: "Mantenerlo hasta que haya dólares", pista: "Cuida las reservas; furia de la clase media", ind: { tension: 4, imagen: -3 }, grp: { media: -0.3 }, tit: "El cerquito sigue: \"cuando haya dólares\", dicen en Economía" },
    ] },
  { id: "sec_rodrigazo", titulo: "La CGT pide la cabeza del ministro del shock", peso: 0, cond: () => false, secuela: true,
    texto: "Después del ajuste de shock, la CGT anuncia un plan de lucha \"hasta que se vaya el ministro\". Tu propio bloque empieza a dudar.",
    opciones: [
      { t: "Sostener al ministro", pista: "Coherencia; el conflicto sigue", ind: { tension: 4 }, act: { mercados: 10, cgt: -10 }, tit: "El presidente sostiene al ministro del ajuste" },
      { t: "Echarlo y nombrar a alguien más político", pista: "Paz con la CGT; los mercados dudan", fx: "ministro:heterodoxo", tit: "Cayó el ministro del ajuste" },
      { t: "Convocar a un acuerdo de precios y salarios", pista: "Intermedio, si todos firman", ind: { tension: -2, inflacion: -0.3 }, act: { cgt: 8, industria: 5 }, tit: "Mesa de acuerdo: gobierno, CGT y empresarios en la Casa Rosada" },
    ] },
  { id: "sec_resaca", titulo: "La resaca del plan platita", peso: 0, cond: () => false, secuela: true,
    texto: "Pasaron las elecciones y la plata que se puso en la calle volvió como inflación. El Fondo exige corregir y tus propios economistas dicen \"ya les avisamos\".",
    opciones: [
      { t: "Ajustar ahora, que no hay elecciones cerca", pista: "Duele; ordena las cuentas", ind: { deficit: -0.8, tension: 4, imagen: -3 }, act: { fmi: 10 }, tit: "Después de la fiesta, el ajuste" },
      { t: "Seguir con la canilla abierta", pista: "La inflación no perdona", ind: { inflacion: 1.5, imagen: 1 }, act: { fmi: -10 }, tit: "El gobierno no corrige: la inflación se acelera" },
      { t: "Ajuste gradual con acuerdo de precios", pista: "Intermedio", ind: { deficit: -0.3, inflacion: -0.3 }, tit: "Corrección gradual tras el plan platita" },
    ] },
];

// ---------- Personajes (presidente) ----------
const EXP_PERSONAJES = [
  { id: "per_vidaurre", titulo: "Horacio Vidaurre vuelve a la carga", peso: 1.5, personaje: "vidaurre",
    cond: s => s.personajes && s.personajes.vidaurre && s.personajes.vidaurre.veces > 0 && (s.riesgo > 4 || s.trimestre > 3),
    get texto() {
      const p = _P("vidaurre");
      return p.trato < 0
        ? "Horacio Vidaurre, el periodista de Página Sur al que acusaste de operar para la oposición, publica una segunda entrega: \"Sigo esperando que me desmientan con documentos\". Esta vez trae fotos."
        : "Horacio Vidaurre, el periodista de Página Sur, pide una entrevista. Dice que la última vez lo trataste bien y que quiere darte la chance de responder antes de publicar una nota sobre contratos de obra pública.";
    },
    opciones: [
      { t: "Darle la entrevista", pista: "Si respondés bien, se desinfla la nota", ind: { legitimidad: 2 }, riesgo: -3, per: ["vidaurre", 3, "entrevista"], tit: "Vidaurre entrevistó al presidente: \"respondió todo, menos lo importante\"", med: "paginasur" },
      { t: "Ignorarlo", pista: "La nota sale igual", ind: { imagen: -2 }, per: ["vidaurre", -1, "ignorado"], tit: "Vidaurre publicó sin respuesta oficial: \"llamé siete veces\"", med: "paginasur" },
      { t: "Pedirle a los medios amigos que lo desacrediten", pista: "Guerra abierta: va a volver con más", ind: { legitimidad: -3 }, act: { prensa: -10 }, per: ["vidaurre", -4, "operado"], tit: "Operación contra Vidaurre: tres medios publican su declaración jurada", med: "faro" },
    ] },
  { id: "per_balbuena", titulo: "Chiche Balbuena pide audiencia", peso: 1.2, personaje: "balbuena", cond: s => s.trimestre > 1,
    get texto() {
      const p = _P("balbuena"), retiro = S && S.memoria && S.memoria.hechos.some(h => h.tipo === "retiro" && h.clave === "docentes");
      if (retiro) return "Chiche Balbuena, la jefa del gremio docente, llega con una carpeta: \"Nos dieron un aumento y nos lo sacaron. Con este gobierno no se puede firmar nada\". Promete paro en cada inicio de clases hasta que se reponga.";
      if (p.trato > 2) return "Chiche Balbuena, la jefa del gremio docente, viene con mate y facturas: \"Usted cumplió. Ahora le pido una cosa más: el estatuto docente nacional\". Del otro lado, las provincias dicen que no lo pueden pagar.";
      return "Chiche Balbuena, la jefa del gremio docente, pide una audiencia. Lleva veinte años al frente del gremio y sobrevivió a seis ministros de Educación. Quiere saber de qué lado estás.";
    },
    opciones: [
      { t: "Recibirla y firmar un acta de compromiso", pista: "Paz en las aulas; cuesta plata", ind: { deficit: 0.1, tension: -3 }, act: { cgt: 8 }, per: ["balbuena", 3, "acta"], tit: "Balbuena salió sonriendo de la Casa Rosada: \"hay acta\"" },
      { t: "Recibirla y no prometer nada", pista: "Ni frío ni calor", ind: { tension: 1 }, per: ["balbuena", 0, "sin promesas"], tit: "Balbuena, tras la reunión: \"mucho café, poca plata\"" },
      { t: "No recibirla: \"los gremios no gobiernan\"", pista: "Tu base lo aplaude; paro asegurado", ind: { tension: 4 }, act: { cgt: -10 }, grp: { media: 0.1, estatales: -0.2 }, per: ["balbuena", -3, "portazo"], tit: "Portazo a Balbuena: el gobierno no recibió al gremio docente" },
    ] },
  { id: "per_sallago", titulo: "El Turco Sallago vuelve a golpear la puerta", peso: 1.2, personaje: "sallago",
    cond: s => s.historialExp && s.historialExp.includes("gobernadorPide") && s.trimestre > 2,
    get texto() {
      const p = _P("sallago");
      if (p.trato > 0) return "El Turco Sallago, gobernador de Sierras Centrales, ya cobró su autopista (va por la mitad). Ahora quiere un aeropuerto internacional \"para que la autopista tenga adónde ir\". A cambio, sus votos otra vez.";
      return "El Turco Sallago, gobernador de Sierras Centrales, no se olvida de que le dijiste que no. Sus diputados votan en contra de todo. Llama para \"dar vuelta la página\", pero con una lista de pedidos.";
    },
    opciones: [
      { t: "Darle lo que pide", pista: "Votos seguros; los otros gobernadores también van a pedir", ind: { deficit: 0.15 }, fx: "gobRelacion:cordoba:25", per: ["sallago", 2, "aeropuerto"], dif: [{ en: 1, texto: "Otros tres gobernadores piden \"lo mismo que Sallago\".", ind: { deficit: 0.1 } }], tit: "Sallago consiguió su aeropuerto: \"la provincia no se arrodilla, negocia\"" },
      { t: "Ofrecerle algo más chico", pista: "Intermedio", ind: { deficit: 0.05 }, fx: "gobRelacion:cordoba:8", per: ["sallago", 1, "regateo"], tit: "Ni aeropuerto ni nada: Sallago se lleva una ruta provincial" },
      { t: "Ir a la provincia a hablarle a su gente", pista: "Lo puenteás; guerra con el Turco", ind: { imagen: 2 }, fx: "gobRelacion:cordoba:-20", per: ["sallago", -3, "puenteado"], tit: "El presidente desembarcó en Sierras Centrales sin avisarle a Sallago" },
    ] },
];

// ---------- Segundas partes y personajes del gobierno local ----------
const LOCAL_EXTRA = {
  intendente: [
    { id: "sec_juicioBoliche", titulo: "Juicio político por la tragedia del boliche", peso: 0, cond: () => false, secuela: true,
      texto: "Los familiares de las víctimas juntaron las firmas y el Concejo abrió el juicio político. Te piden que te presentes a dar tu descargo.",
      opciones: [
        { t: "Presentarte y pedir perdón a los familiares", pista: "Humano; puede salvarte", ind: { legitimidad: 4, imagen: 2 }, tit: "El intendente pidió perdón ante el Concejo" },
        { t: "Mandar a tu abogado", pista: "Frío; los concejales se endurecen", ind: { legitimidad: -4, imagen: -3 }, tit: "El intendente no fue: mandó a su abogado" },
        { t: "Negociar los votos con la oposición", pista: "Te salvás; nadie te lo perdona", ind: { legitimidad: -3 }, fx: "relLeg:5", tit: "Rosca en el Concejo: el intendente zafó del juicio político" },
      ] },
    { id: "per_pacheco", titulo: "Pacheco quiere volver", peso: 1, personaje: "pacheco", cond: s => s.historialLocal && s.historialLocal.includes("concejalCambia"),
      get texto() {
        const p = _P("pacheco");
        return p.trato > 0
          ? "Walter Pacheco, al que le diste una secretaría para que volviera, ahora quiere dos. \"Los vientos cambian, intendente\", dice mientras mira el celular."
          : "Walter Pacheco, el concejal que se fue de tu bloque, se peleó con la oposición. Te manda un mensaje: \"¿Café? Sin rencores\".";
      },
      opciones: [
        { t: "Recibirlo de vuelta", pista: "Un voto más; un problema más", fx: "relLeg:4", ind: { legitimidad: -1 }, per: ["pacheco", 2, "volvió"], tit: "Pacheco volvió (otra vez) al oficialismo" },
        { t: "Dejarlo en el freezer", pista: "Ni con vos ni contra vos", per: ["pacheco", 0, "freezer"], tit: "Pacheco espera respuesta del intendente" },
        { t: "Contar en público todos sus pases", pista: "Lo terminás; los transfuguistas toman nota", ind: { imagen: 2 }, fx: "relLeg:-2", per: ["pacheco", -3, "escrachado"], tit: "El intendente enumeró los siete pases de Pacheco" },
      ] },
  ],
  gobernador: [
    { id: "sec_cunado", titulo: "La licitación del cuñado", peso: 0, cond: () => false, secuela: true,
      texto: "Tu cuñado, al que sostuviste en Obras, adjudicó una ruta a una empresa creada hace tres semanas. El fiscal de Estado pide explicaciones.",
      opciones: [
        { t: "Echarlo ahora", pista: "Tarde, pero sirve", ind: { legitimidad: 2, imagen: -2 }, tit: "Cayó el cuñado: el gobernador lo echó tras la licitación" },
        { t: "Anular la licitación y mantenerlo", pista: "Ni una cosa ni la otra", ind: { legitimidad: -1 }, tit: "Se anuló la licitación; el cuñado sigue" },
        { t: "Defender la adjudicación", pista: "Si hay causa, te salpica", ind: { legitimidad: -4, imagen: -3 }, fx: "riesgo:6", tit: "El gobernador defendió la licitación de su cuñado" },
      ] },
  ],
};

// ---------- Programar segundas partes ----------
// Qué opción de qué expediente deja una segunda parte, y a cuántos meses.
const SIGUE = {
  tragediaTren: { 1: ["sec_juicioTren", 4] },
  monedaDigital: { 0: ["sec_juicioCripto", 2], 2: ["sec_juicioCripto", 2] },
  rescateAliado: { 0: ["sec_facturaNorte", 3], 1: ["sec_facturaNorte", 5] },
  privatizarEstatal: { 0: ["sec_reestatizar", 8] },
  canjeDepositos: { 0: ["sec_finCerquito", 4] },
  ajusteGolpe: { 0: ["sec_rodrigazo", 2] },
  planPlatita: { 0: ["sec_resaca", 5] },
  incendioBoliche: { 1: ["sec_juicioBoliche", 2] },
  nepotismoProv: { 1: ["sec_cunado", 3], 2: ["sec_cunado", 4] },
};
// Qué expedientes viejos cuentan como encuentros con los personajes
const ENCUENTROS = {
  periodista: { vidaurre: [1, -4, 1] },     // echar al funcionario, acusarlo, mandar a la Oficina Anticorrupción
  gobernadorPide: { sallago: [2, -2, 1] },
  paritariaDocente: { balbuena: [2, -2, -1] },
  concejalCambia: { pacheco: [2, -2, 0] },
  paroPeseAumento: { balbuena: [-1, 3, -4] },   // sostener, conceder el 40%, retirar (expedientes de Economía)
  retrocesoSalarial: { balbuena: [-3, 2, -3] },
};

function programarSecuela(id, en) {
  if (!S.secuelas) S.secuelas = [];
  if (S.secuelas.some(x => x.id === id)) return;
  S.secuelas.push({ id, mes: (S.mes || S.trimestre || 0) + en });
}
function trasDecidir(d, op) {
  if (!d) return;
  const o = d.opciones[op];
  const s = SIGUE[d.id] && SIGUE[d.id][op];
  if (s) programarSecuela(s[0], s[1]);
  if (o && o.per) tratar(o.per[0], o.per[1], o.per[2]);
  const enc = ENCUENTROS[d.id];
  if (enc) for (const pid in enc) tratar(pid, enc[pid][op] || 0, d.id);
}
function secuelasVencidas() {
  if (!S.secuelas || !S.secuelas.length) return [];
  const ahora = S.mes || S.trimestre || 0;
  const ya = S.secuelas.filter(x => x.mes <= ahora);
  S.secuelas = S.secuelas.filter(x => x.mes > ahora);
  return ya.map(x => x.id);
}

// ---------- Sumar a los mazos y enganchar ----------
(function sumarPersonajes() {
  const agregar = (mazo, lista) => { if (mazo) for (const d of lista) if (!mazo.find(x => x.id === d.id)) mazo.push(d); };
  agregar(DILEMAS, [...SECUELAS, ...EXP_PERSONAJES]);
  if (typeof DILEMAS_LOCAL !== "undefined") { agregar(DILEMAS_LOCAL.intendente, LOCAL_EXTRA.intendente); agregar(DILEMAS_LOCAL.gobernador, LOCAL_EXTRA.gobernador); }
})();

// las secuelas que vencen se suman al despacho del mes, además del expediente al azar
generarExpedientes = (orig => function () {
  orig.apply(this, arguments);
  for (const id of secuelasVencidas()) if (DILEMAS.find(d => d.id === id)) { S.expedientes.push({ id, resuelto: false }); S.historialExp.push(id); }
})(generarExpedientes);
generarExpLocal = (orig => function () {
  orig.apply(this, arguments);
  const mazo = DILEMAS_LOCAL[S.cfg.objetivo] || [];
  for (const id of secuelasVencidas()) if (mazo.find(d => d.id === id)) { S.expedientesLocal.push({ id, resuelto: false }); S.historialLocal.push(id); }
})(generarExpLocal);

resolverExpediente = (orig => function (idx, op) {
  const e = S.expedientes && S.expedientes[idx], d = e && !e.resuelto ? DILEMAS.find(x => x.id === e.id) : null;
  const r = orig(idx, op);
  trasDecidir(d, op);
  return r;
})(resolverExpediente);
resolverExpLocal = (orig => function (idx, op) {
  const e = S.expedientesLocal && S.expedientesLocal[idx], d = e && !e.resuelto ? DILEMAS_LOCAL[S.cfg.objetivo].find(x => x.id === e.id) : null;
  const r = orig(idx, op);
  trasDecidir(d, op);
  return r;
})(resolverExpLocal);

// =============================================================
//  Políticos reales (fichas de Historia en js/personajes_reales.js)
//  Criterio acordado: los nombres reales salen en designaciones y
//  en titulares sobre decisiones del jugador, citando solo virtudes,
//  contras, hechos y frases documentadas de la ficha. Los escándalos
//  inventados del juego siempre usan personajes ficticios.
// =============================================================
function fichaReal(nombre) {
  if (typeof PERSONAJES_REALES === "undefined" || !nombre) return null;
  return PERSONAJES_REALES.find(p => p.nombre === nombre || p.id === nombre) || null;
}
// Cobertura de una designación: el medio afín cita una virtud documentada; el crítico, una contra.
function coberturaDesignacion(nombre, cargo) {
  const p = fichaReal(nombre);
  if (!p || typeof dosMiradas !== "function") return "";
  const v = p.virtudes && p.virtudes.length ? R.pick(p.virtudes) : null;
  const c = p.contras && p.contras.length ? R.pick(p.contras) : null;
  const f = p.frases && p.frases.length ? p.frases[0] : null;
  const afin = f ? `"${f.texto}": ${p.nombre} asume en ${cargo}` : `${p.nombre} asume en ${cargo}${v ? `. A favor: ${v.charAt(0).toLowerCase() + v.slice(1)}` : ""}`;
  const crit = `${p.nombre} llega a ${cargo}${c ? `. Le recuerdan: ${c.charAt(0).toLowerCase() + c.slice(1)}` : " entre dudas"}`;
  return dosMiradas(afin, crit, 0.5);
}
if (typeof reemplazarMinistro === "function") reemplazarMinistro = (orig => function (cargo, idx) {
  const r = orig(cargo, idx);
  if (!r || !r.ok) return r;
  const m = (S.gabinete || []).find(x => x.cargo === cargo);
  const t = m ? coberturaDesignacion(m.nombre, cargo) : "";
  if (t) r.msg = (r.msg + " " + t).trim();
  return r;
})(reemplazarMinistro);
if (typeof elegirMinistroEco === "function") elegirMinistroEco = (orig => function (perfilId) {
  const r = orig(perfilId);
  const t = S.ministroEco ? coberturaDesignacion(S.ministroEco.nombre, "Economía") : "";
  if (t && typeof log === "function") log(t, "info");
  if (t && r && typeof r === "object") r.msg = ((r.msg || "") + " " + t).trim();
  return r;
})(elegirMinistroEco);
