// =============================================================
//  VALDORA - Área personal: tus datos, tu gente y la encuestadora
//  · Mis datos: ficha del personaje, cargo, imagen, trayectoria,
//    caja política, aportes recibidos y compromisos.
//  · Mi gente: el equipo propio (armador, vocero, tesorero,
//    estratega digital, abogado y analista de datos) con capacidad,
//    lealtad y sueldo; referentes y aliados que se suman o se van;
//    militantes, fiscales y pactos sectoriales.
//  · Encuestadora: contratar un estudio privado (costo, método,
//    margen de error y sesgo hacia el cliente) que mide tu
//    proyección en cada puesto: concejal, intendente, legislador
//    provincial, gobernador, diputado y senador nacional y presidente.
//  El equipo y los referentes viajan con el legajo: si seguís la
//  carrera, tu gente te acompaña (un poco menos leal).
//  Todos los nombres son ficticios.
// =============================================================

// ---------- Equipo propio ----------
const ROLES_EQUIPO = {
  armador:  { nombre: "Armador territorial", icono: "🧭", sueldo: 0.3, efecto: "Recorridas y actos rinden más, sumás más militantes y los referentes se mantienen leales." },
  vocero:   { nombre: "Vocero y jefe de prensa", icono: "🎙", sueldo: 0.3, efecto: "Mejores entrevistas, los golpes de prensa pegan menos y, en el cargo, algo de imagen cada mes." },
  tesorero: { nombre: "Tesorero y recaudador", icono: "💼", sueldo: 0.25, efecto: "Las cenas de recaudación dejan más y entra un aporte mensual de la estructura." },
  redes:    { nombre: "Estratega digital", icono: "📱", sueldo: 0.25, efecto: "Las campañas en redes llegan más a los jóvenes y se cuidan del escrache." },
  abogado:  { nombre: "Abogado y compliance", icono: "⚖", sueldo: 0.3, efecto: "El riesgo de escándalo por aportes baja cada mes." },
  analista: { nombre: "Analista de datos", icono: "📊", sueldo: 0.2, efecto: "Los estudios de las encuestadoras salen con menos error y menos sesgo." },
};
const RASGOS_EQUIPO = {
  leal:      { nombre: "Leal", desc: "Te sigue aunque las cosas vayan mal." },
  tecnico:   { nombre: "Técnico", desc: "Muy capaz; la lealtad depende de que le pagues." },
  ambicioso: { nombre: "Ambicioso", desc: "Rinde, pero juega para él: si se va, habla." },
  mediatico: { nombre: "Mediático", desc: "Le gusta la cámara: suma, pero se expone." },
};
const NOMBRES_PERS = ["Mariela", "Gustavo", "Rocío", "Claudio", "Lorena", "Sebastián", "Analía", "Martín", "Cecilia", "Ezequiel", "Yanina", "Leandro", "Florencia", "Darío", "Agustina", "Raúl", "Silvina", "Joaquín", "Vanesa", "Nicolás", "Graciela", "Hugo", "Belén", "Facundo"];
const APELLIDOS_PERS = ["Ibarguren", "Caballero", "Medina Roth", "Pereyra", "Galván", "Altamirano", "Zapata", "Oyarzún", "Ledesma", "Correa", "Benítez Lanza", "Rossi", "Saucedo", "Arrieta", "Villafañe", "Maciel", "Goñi", "Barrionuevo", "Kessler", "Duarte", "Echagüe", "Toledo", "Sarmiento Luna", "Ojeda"];
function nombrePersona() { return `${R.pick(NOMBRES_PERS)} ${R.pick(APELLIDOS_PERS)}`; }

// ---------- Referentes y aliados ----------
const TIPOS_REFERENTE = [
  { id: "intendente", tpl: "Intendente de {ciudad}", grupo: "trabajadores", ambito: "ciudad", peso: [3, 5] },
  { id: "concejal", tpl: "Concejal de {ciudad}", grupo: "media", ambito: "ciudad", peso: [1, 3] },
  { id: "gremio", tpl: "Secretario general del gremio {gremio}", grupo: "estatales", ambito: "provincia", peso: [2, 4] },
  { id: "movimiento", tpl: "Referente de un movimiento social de {ciudad}", grupo: "informales", ambito: "ciudad", peso: [2, 4] },
  { id: "rural", tpl: "Presidente de la Sociedad Rural de {ciudad}", grupo: "campo", ambito: "provincia", peso: [2, 4] },
  { id: "camara", tpl: "Titular de la Cámara de Comercio de {ciudad}", grupo: "empresarios", ambito: "ciudad", peso: [1, 3] },
  { id: "pastor", tpl: "Pastor evangélico de los barrios de {ciudad}", grupo: "informales", ambito: "ciudad", peso: [1, 3] },
  { id: "jubilados", tpl: "Presidenta de la federación de centros de jubilados", grupo: "jubilados", ambito: "provincia", peso: [1, 3] },
  { id: "universidad", tpl: "Dirigente estudiantil de la universidad", grupo: "jovenes", ambito: "provincia", peso: [1, 3] },
  { id: "streamer", tpl: "Streamer político con un millón de seguidores", grupo: "jovenes", ambito: "nacion", peso: [2, 4] },
  { id: "exgob", tpl: "Ex gobernador, caudillo de la vieja guardia", grupo: "jubilados", ambito: "provincia", peso: [3, 5] },
  { id: "club", tpl: "Presidente de un club de fútbol de {ciudad}", grupo: "trabajadores", ambito: "ciudad", peso: [1, 3] },
];
const GREMIOS_REF = ["docente", "de los estatales", "de la sanidad", "de la carne", "de los municipales", "de la construcción"];

// ---------- Encuestadoras para estudios privados ----------
// sesgoCliente: puntos que le "regalan" al que paga (te dicen lo que querés escuchar)
const CONSULTORAS = [
  { id: "rapida", nombre: "Encuesta Rápida Online", costo: 0.15, error: 5, sesgoCliente: 3, filtra: 0.25, grupos: false, metodo: "Panel online autoadministrado, muestra chica y sin cuotas", fama: "Barata y rápida. Suele inflar al cliente y se filtra seguido." },
  { id: "federal", nombre: "Opinión Federal", costo: 0.45, error: 3.5, sesgoCliente: 1.5, filtra: 0.12, grupos: false, metodo: "Telefónica automática (IVR) con 1.200 casos", fama: "Correcta. Tiene fama de complaciente con quien paga." },
  { id: "delfos", nombre: "Consultora Delfos", costo: 0.9, error: 2.5, sesgoCliente: 0.5, filtra: 0.07, grupos: true, metodo: "Telefónica con encuestadores, cuotas por edad y nivel socioeconómico", fama: "Seria. Abre los números por grupo social." },
  { id: "zubiria", nombre: "Zubiría & Asoc.", costo: 1.6, error: 1.8, sesgoCliente: 0, filtra: 0.03, grupos: true, focus: true, metodo: "Domiciliaria cara a cara con muestra estratificada y grupos focales", fama: "La más cara y la más precisa. Te dice la verdad aunque duela." },
];
const ESTUDIOS_POR_MES = 2;

// ---------- Puestos que se pueden medir ----------
//  ambito: dónde se vota · tipo: ejecutivo (gana uno) o legislativo (entra por lista)
//  dif: qué tan dura es la competencia · umbral: % aproximado para ganar o entrar
const PUESTOS_PROY = [
  { id: "concejal",   nombre: "Concejal",                    ambito: "ciudad",    tipo: "leg", dif: 0.15, umbral: 8 },
  { id: "intendente", nombre: "Intendente",                  ambito: "ciudad",    tipo: "ej",  dif: 0.45, umbral: 37 },
  { id: "dipProv",    nombre: "Diputado provincial",         ambito: "provincia", tipo: "leg", dif: 0.2,  umbral: 5 },
  { id: "senProv",    nombre: "Senador provincial (por tu departamento)", ambito: "depto", tipo: "ej", dif: 0.35, umbral: 40 },
  { id: "gobernador", nombre: "Gobernador",                  ambito: "provincia", tipo: "ej",  dif: 0.75, umbral: 40 },
  { id: "dipNac",     nombre: "Diputado nacional",           ambito: "provincia", tipo: "leg", dif: 0.35, umbral: 12 },
  { id: "senNac",     nombre: "Senador nacional",            ambito: "provincia", tipo: "leg", dif: 0.55, umbral: 27 },
  { id: "presidente", nombre: "Presidente",                  ambito: "nacion",    tipo: "ej",  dif: 1.1,  umbral: 42 },
];

// ---------- Estado ----------
function provBase() { return (typeof PROV_DEFECTO !== "undefined" && PROV_DEFECTO) || "buenosaires"; }
function ciudadesMedibles() {
  const ids = typeof territoriosPermitidos === "function" ? territoriosPermitidos("ciudad") : null;
  const todas = typeof CIUDADES_AR !== "undefined" ? CIUDADES_AR : [];
  return ids ? todas.filter(c => ids.includes(c.id)) : todas.slice(0, 12);
}
function ciudadBase() {
  if (S && S.cfg && S.cfg.objetivo === "intendente" && S.cfg.ciudad) return S.cfg.ciudad;
  const P = S && S.personal;
  if (P && P.ciudad) return P.ciudad;
  return (typeof CIUDAD_DEFECTO !== "undefined" && CIUDAD_DEFECTO) || (ciudadesMedibles()[0] || {}).id;
}
function nombreCiudadId(id) { const c = (typeof CIUDADES_JUGABLES !== "undefined" && CIUDADES_JUGABLES[id]) || ciudadesMedibles().find(x => x.id === id); return c ? c.nombre : id; }
function nombreProvP(id) { return typeof nombreProvId === "function" ? nombreProvId(id) : id; }

function asegurarPersonal() {
  if (!S) return null;
  if (!S.personal) S.personal = { equipo: {}, candidatos: {}, referentes: [], ofertasRef: [], estudios: [], usoMes: {}, ciudad: null, ingresos: 0, gastos: 0, uid: 1, mesesRef: 0 };
  const P = S.personal;
  for (const k of ["equipo", "candidatos", "usoMes"]) if (!P[k]) P[k] = {};
  for (const k of ["referentes", "ofertasRef", "estudios"]) if (!Array.isArray(P[k])) P[k] = [];
  if (!P.uid) P.uid = 1;
  return P;
}
// los referentes que quieren hablar con vos se generan recién cuando mirás (así el área no gasta azar si no la usás)
function ofertasRef() {
  const P = asegurarPersonal();
  if (!P.ofertasRef.length && !P.ofertasHechas) { P.ofertasRef = generarOfertasRef(); P.ofertasHechas = true; }
  return P.ofertasRef;
}
function turnoPersonal() { return (S.fase || "") + ":" + (typeof etiquetaTiempo === "function" ? etiquetaTiempo() : ""); }
function enCampanaP() { return S && S.fase === "campana"; }

// ---------- Equipo: candidatos, contratar y despedir ----------
function generarCandidatosRol(rol) {
  const base = ROLES_EQUIPO[rol], out = [];
  const rasgos = Object.keys(RASGOS_EQUIPO);
  for (let i = 0; i < 3; i++) {
    const cap = Math.round(R.clamp(4 + i * 2 + R.gauss() * 1.2, 2, 10));
    const rasgo = R.pick(rasgos);
    const lealtad = Math.round(R.clamp((rasgo === "leal" ? 78 : rasgo === "ambicioso" ? 50 : 62) + R.gauss() * 8, 25, 98));
    const sueldo = +(base.sueldo * (0.55 + cap / 10) * (rasgo === "tecnico" ? 1.15 : 1)).toFixed(2);
    out.push({ uid: "c" + rol + i + Math.floor(R.rand() * 1e5), rol, nombre: nombrePersona(), cap, rasgo, lealtad, sueldo, meses: 0 });
  }
  return out;
}
function candidatosRol(rol) {
  const P = asegurarPersonal();
  if (!P.candidatos[rol] || !P.candidatos[rol].length) P.candidatos[rol] = generarCandidatosRol(rol);
  return P.candidatos[rol];
}
function contratar(rol, uid) {
  const P = asegurarPersonal();
  const c = candidatosRol(rol).find(x => x.uid === uid);
  if (!c) return { ok: false, msg: "Ese candidato ya no está disponible." };
  if (S.jugador.plata < c.sueldo) return { ok: false, msg: `Para contratar a ${c.nombre} tenés que poder pagarle el primer mes ($${fmt(c.sueldo, 2)} M).` };
  if (P.equipo[rol]) despedir(rol, true);
  S.jugador.plata -= c.sueldo;
  P.equipo[rol] = { ...c, meses: 0, pago: true };
  P.candidatos[rol] = [];
  log(`Sumaste a ${c.nombre} como ${ROLES_EQUIPO[rol].nombre.toLowerCase()} de tu equipo.`, "info");
  return { ok: true, msg: `${c.nombre} ya trabaja con vos.` };
}
function despedir(rol, reemplazo) {
  const P = asegurarPersonal(), m = P.equipo[rol];
  if (!m) return { ok: false, msg: "No hay nadie en ese puesto." };
  delete P.equipo[rol];
  let msg = `${m.nombre} dejó el equipo.`;
  // un ambicioso o un desleal despechado puede hablar con la prensa
  if ((m.rasgo === "ambicioso" || m.lealtad < 35) && R.rand() < 0.35) {
    S.riesgo = (S.riesgo || 0) + 4; golpeImagenP(1.2);
    msg += ` Despechado, habla off the record con los periodistas.`;
    titular(R.pick(MEDIOS).nombre, `Un ex colaborador de ${S.jugador.nombre} cuenta intimidades del entorno`);
  }
  if (!reemplazo) log(msg, "aviso");
  return { ok: true, msg };
}
// cuánto rinde un rol: 0 (vacante) a ~1 (capaz y leal)
function efRol(rol) {
  const P = S && S.personal, m = P && P.equipo && P.equipo[rol];
  if (!m) return 0;
  return (m.cap / 10) * (0.6 + 0.4 * m.lealtad / 100) * (m.pago === false ? 0.5 : 1);
}
function sueldosMes() { const P = asegurarPersonal(); return Object.values(P.equipo).reduce((a, m) => a + m.sueldo, 0); }
function ingresoMes() {
  // fuera de la campaña la estructura deja algo: aportes de afiliados, del bloque y de la militancia
  const base = enCampanaP() ? 0 : 0.3 + Math.min(0.3, (S.jugador.militantes || 0) / 20000);
  return base + 0.45 * efRol("tesorero");
}

// ---------- Referentes ----------
function generarOfertasRef() {
  const ciuds = ciudadesMedibles(), out = [];
  const tipos = TIPOS_REFERENTE.slice();
  for (let i = 0; i < 4 && tipos.length; i++) {
    const t = tipos.splice(Math.floor(R.rand() * tipos.length), 1)[0];
    const ci = ciuds.length ? R.pick(ciuds) : null;
    const peso = Math.round(t.peso[0] + R.rand() * (t.peso[1] - t.peso[0]));
    out.push({
      uid: "r" + Math.floor(R.rand() * 1e7).toString(36), tipo: t.id, nombre: nombrePersona(),
      rol: t.tpl.replace("{ciudad}", ci ? ci.nombre : "la capital").replace("{gremio}", R.pick(GREMIOS_REF)),
      grupo: t.grupo, ambito: t.ambito, ciudad: ci ? ci.id : null, prov: provBase(), peso,
      ideo: Math.round(R.clamp(48 + R.gauss() * 18, 5, 95)), lealtad: 0,
    });
  }
  return out;
}
function chanceSumarRef(r) {
  const yo = S.jugador, pr = proyeccionInterna();
  const mejor = Math.max(...pr.map(p => p.chance));
  const dist = Math.abs((yo.ideo || 50) - r.ideo) / 100;
  return R.clamp(0.25 + yo.negociacion * 0.04 + mejor * 0.25 - dist * 0.5 - r.peso * 0.04 + 0.1 * efRol("armador"), 0.05, 0.92);
}
function costoSumarRef(r) { return +(0.15 + r.peso * 0.12).toFixed(2); }
function sumarReferente(uid) {
  const P = asegurarPersonal(), r = ofertasRef().find(x => x.uid === uid);
  if (!r) return { ok: false, msg: "Ya no está disponible." };
  if (r.intentado === turnoPersonal()) return { ok: false, msg: "Ya lo intentaste este mes: esperá al próximo." };
  const costo = costoSumarRef(r);
  if (S.jugador.plata < costo) return { ok: false, msg: `Hace falta $${fmt(costo, 2)} M para la reunión, los viáticos y la foto.` };
  S.jugador.plata -= costo;
  if (R.rand() < chanceSumarRef(r)) {
    P.ofertasRef = P.ofertasRef.filter(x => x !== r);
    r.lealtad = Math.round(55 + R.rand() * 20); r.desde = turnoPersonal();
    P.referentes.push(r);
    // el respaldo se nota: militancia, simpatía del grupo y un poco de imagen
    const yo = S.jugador;
    yo.militantes = (yo.militantes || 0) + 120 * r.peso;
    if (enCampanaP()) { if (yo.sym && r.grupo in yo.sym) yo.sym[r.grupo] += 0.035 * r.peso; yo.imagen += 0.3 * r.peso; }
    else subirImagenCargo(0.25 * r.peso);
    log(`${r.nombre} (${r.rol}) se suma a tu espacio.`, "bueno");
    return { ok: true, msg: `${r.nombre} se suma a tu espacio. Su gente empieza a moverse por vos.` };
  }
  r.intentado = turnoPersonal();
  return { ok: false, msg: `${r.nombre} escuchó, pidió tiempo y no firmó nada. Podés volver a intentarlo el mes que viene.` };
}
function atenderReferente(uid) {
  const P = asegurarPersonal(), r = P.referentes.find(x => x.uid === uid);
  if (!r) return { ok: false, msg: "Ese referente ya no está con vos." };
  const costo = +(0.08 + r.peso * 0.04).toFixed(2);
  if (S.jugador.plata < costo) return { ok: false, msg: `Hace falta $${fmt(costo, 2)} M.` };
  if (r.atendido === turnoPersonal()) return { ok: false, msg: "Ya lo atendiste este mes." };
  S.jugador.plata -= costo; r.atendido = turnoPersonal();
  r.lealtad = Math.min(100, r.lealtad + 12 + 4 * efRol("armador"));
  return { ok: true, msg: `Asado y foto con ${r.nombre}. Lealtad ${Math.round(r.lealtad)}.` };
}
function soltarReferente(uid) {
  const P = asegurarPersonal(), r = P.referentes.find(x => x.uid === uid);
  if (!r) return { ok: false };
  P.referentes = P.referentes.filter(x => x !== r);
  log(`Rompiste con ${r.nombre} (${r.rol}).`, "aviso");
  return { ok: true, msg: `${r.nombre} ya no está en tu espacio.` };
}

// ---------- Imagen según la fase ----------
function imagenCargoP() {
  if (!S) return null;
  if (S.fase === "legislador" && S.leg2) return S.leg2.imagen;
  if ((S.fase === "gobierno" || S.fase === "gobiernoLocal") && S.ind) return typeof imagenPublicada === "function" && S.fase === "gobierno" ? imagenPublicada() : S.ind.imagen;
  return null;
}
function subirImagenCargo(d) {
  if (S.fase === "legislador" && S.leg2) S.leg2.imagen = R.clamp(S.leg2.imagen + d, 0, 100);
  else if (S.ind && "imagen" in S.ind) S.ind.imagen = R.clamp(S.ind.imagen + d, 0, 100);
}
function golpeImagenP(d) {
  if (enCampanaP()) S.jugador.imagen -= d; else subirImagenCargo(-d);
}

// ---------- Proyección por puesto (el valor "real" que mide la encuestadora) ----------
const sat10 = x => 1 - Math.exp(-Math.max(0, x) / 10);
const logist = x => 1 / (1 + Math.exp(-x));
// ámbito donde está jugando ahora el personaje
function ambitoJuego() {
  const o = (S && S.cfg && S.cfg.objetivo) || "presidente";
  if (o === "intendente") return { nivel: "ciudad", ciudad: S.cfg.ciudad || ciudadBase(), prov: provBase() };
  if (o === "gobernador") return { nivel: "provincia", prov: S.cfg.provincia || provBase() };
  if (o === "legislador") return { nivel: "provincia", prov: (typeof PROV_LEG !== "undefined" && PROV_LEG) || provBase(), leg: true };
  return { nivel: "nacion" };
}
// conocimiento por ámbito: el que viene de la trayectoria y el de esta partida
function conocimientoAmbito(nivel, ciudad, prov) {
  const perfil = typeof perfilActual === "function" ? perfilActual() : { not: { nac: 0, prov: {}, ciudad: {} } };
  const N = perfil.not;
  let tray;
  if (nivel === "ciudad") tray = 0.5 * sat10(N.ciudad[ciudad] || 0) + 0.3 * sat10(N.prov[prov] || 0) + 0.2 * sat10(N.nac);
  else if (nivel === "provincia") {
    const ciuds = Object.entries(N.ciudad).filter(([c]) => typeof provDeCiudad === "function" && provDeCiudad(c) === prov).reduce((a, [, v]) => a + v, 0);
    tray = 0.55 * sat10(N.prov[prov] || 0) + 0.25 * sat10(N.nac) + 0.2 * sat10(ciuds);
  } else tray = 0.8 * sat10(N.nac) + 0.2 * sat10(Math.max(0, ...Object.values(N.prov)));
  // esta partida
  const A = ambitoJuego();
  let m;
  if (S.fase === "campana") m = typeof conocimientoMedio === "function" ? conocimientoMedio(S.jugador) : 0.2;
  else m = S.cfg.objetivo === "presidente" ? 0.95 : S.cfg.objetivo === "gobernador" ? 0.9 : S.cfg.objetivo === "intendente" ? 0.85 : 0.5 + Math.min(0.2, ((S.leg2 && S.leg2.influencia) || 0) / 250);
  let actual;
  if (A.nivel === "nacion") actual = nivel === "nacion" ? m : m * 0.9;
  else if (A.nivel === "provincia") actual = nivel === "nacion" ? m * (S.fase !== "campana" && S.cfg.objetivo === "gobernador" ? 0.34 : 0.18) : prov === A.prov ? (nivel === "ciudad" ? m * 0.85 : m) : m * 0.1;
  else actual = nivel === "ciudad" ? (ciudad === A.ciudad ? m : m * 0.15) : nivel === "provincia" ? m * 0.32 : m * 0.05;
  // los referentes del ámbito te presentan
  const P = asegurarPersonal();
  const cuenta = r => r.ambito === "nacion" || (r.ambito === "provincia" && nivel !== "nacion") || (r.ambito === "ciudad" && (nivel === "provincia" || r.ciudad === ciudad));
  const refs = P.referentes.filter(cuenta).reduce((a, r) => a + r.peso * r.lealtad / 100, 0);
  return R.clamp(Math.max(tray, actual) + Math.min(0.12, refs * 0.012), 0.03, 0.98);
}
function favorableAmbito(nivel, ciudad, prov) {
  const perfil = typeof perfilActual === "function" ? perfilActual() : { prestigio: 0 };
  const prest = logist(perfil.prestigio / 40);
  const vocero = 0.03 * efRol("vocero") + 0.015 * efRol("redes");
  if (S.fase === "campana") return R.clamp(logist((S.jugador.imagen || 0) / 8 + perfil.prestigio / 40) + vocero, 0.05, 0.95);
  const I = (imagenCargoP() ?? 50) / 100, A = ambitoJuego();
  const propio = A.nivel === nivel && (nivel === "nacion" || (nivel === "provincia" && prov === A.prov) || (nivel === "ciudad" && ciudad === A.ciudad));
  return R.clamp((propio ? 0.7 * I + 0.3 * prest : 0.45 * I + 0.55 * prest) + vocero, 0.05, 0.95);
}
const FUERZA_PARTIDO = { MNJ: 0.3, UR: 0.2, FC: 0.25, LY: 0.05, FT: -0.4, PROV: 0.15, NUEVO: -0.3 };
function proyeccionPuesto(pu, ciudad) {
  const yo = S.jugador, prov = provBase();
  ciudad = ciudad || ciudadBase();
  const nivel = pu.ambito === "depto" ? "ciudad" : pu.ambito;
  let k = conocimientoAmbito(nivel, ciudad, prov);
  if (pu.ambito === "depto") k = R.clamp(0.75 * k + 0.25 * conocimientoAmbito("provincia", ciudad, prov), 0.03, 0.98);
  const f = favorableAmbito(nivel, ciudad, prov);
  const ej = pu.tipo === "ej";
  const at = ej ? ((yo.carisma - 5) * 0.4 + (yo.oratoria - 5) * 0.3 + (yo.gestion - 5) * 0.3) / 5 : ((yo.negociacion - 5) * 0.4 + (yo.oratoria - 5) * 0.4 + (yo.carisma - 5) * 0.2) / 5;
  const part = (FUERZA_PARTIDO[yo.partido] ?? 0) * (ej ? 1 : 0.5) + (yo.partido === "LY" && pu.ambito === "nacion" ? 0.25 : 0);
  const centro = pu.ambito === "nacion" ? 48 : 46;
  const fit = -Math.pow(((yo.ideo ?? 50) - centro) / 25, 2) * (ej ? 0.45 : 0.15);
  const estr = R.clamp(Math.log10(Math.max(100, yo.militantes || 0) / 1500) * 0.18, -0.3, 0.3) + (yo.fiscales || 0) * 0.1 * (ej ? 1 : 0.5);
  const perfil = typeof perfilActual === "function" ? perfilActual() : { grupos: {} };
  const gtray = Object.values(perfil.grupos || {}).reduce((a, v) => a + v, 0) / Math.max(1, Object.keys(perfil.grupos || {}).length);
  const P = asegurarPersonal();
  const gente = 0.12 * (efRol("armador") + efRol("vocero")) / 2 + Math.min(0.35, P.referentes.reduce((a, r) => a + r.peso * r.lealtad / 100, 0) * 0.025);
  // trampolín: gobernar bien un escalón abajo te pone en carrera para el siguiente
  const o = S.cfg.objetivo, I = imagenCargoP();
  let tramp = 0;
  if (I != null) {
    const bien = (I - 50) / 50;
    if ((o === "intendente" && ["gobernador", "senNac", "dipNac", "senProv"].includes(pu.id)) || (o === "gobernador" && ["presidente", "senNac"].includes(pu.id)) || (o === "legislador" && ["gobernador", "senNac", "dipNac"].includes(pu.id))) tramp = 0.35 * bien;
  }
  const q = at * 0.6 + part + fit + estr + gtray * 0.8 + gente + tramp;
  const share = logist(3 * (f - 0.5) + q - pu.dif);
  const intencion = R.clamp(100 * Math.pow(k, 0.7) * share * 0.95, 0.5, 72);
  const techo = R.clamp(100 * Math.pow(0.95, 0.7) * share * 0.95, intencion, 80);
  const sd = 6 + (k < 0.35 ? 4 : 0);
  const chance = logist(1.7 * (intencion - pu.umbral) / sd);
  return { id: pu.id, nombre: pu.nombre, tipo: pu.tipo, umbral: pu.umbral, territorio: nombreAmbitoPuesto(pu, ciudad), intencion, techo, conoce: 100 * k, positiva: 100 * k * f * 0.8, negativa: 100 * k * (1 - f) * 0.8, chance, factores: { atributos: at * 0.6, partido: part, ideologia: fit, estructura: estr, trayectoria: gtray * 0.8, gente, gestion: tramp, imagen: 3 * (f - 0.5) } };
}
function nombreAmbitoPuesto(pu, ciudad) {
  if (pu.ambito === "ciudad") return nombreCiudadId(ciudad);
  if (pu.ambito === "depto") return `departamento de ${nombreCiudadId(ciudad)}`;
  if (pu.ambito === "provincia") return nombreProvP(provBase());
  return "todo el país";
}
function proyeccionInterna(ciudad) { return PUESTOS_PROY.map(pu => proyeccionPuesto(pu, ciudad)); }

// ---------- Contratar un estudio ----------
function costoEstudio(cid, alcance, segmentar) {
  const c = CONSULTORAS.find(x => x.id === cid); if (!c) return 0;
  return +(c.costo * (alcance === "todos" ? 2.2 : 1) + (segmentar && c.grupos ? 0.3 : 0)).toFixed(2);
}
function estudiosEsteMes() { const P = asegurarPersonal(); return P.usoMes[turnoPersonal()] || 0; }
function contratarEstudio(cid, opt = {}) {
  const P = asegurarPersonal(), c = CONSULTORAS.find(x => x.id === cid);
  if (!c) return { ok: false, msg: "Consultora desconocida." };
  const alcance = opt.alcance === "todos" ? "todos" : "uno";
  const puesto = alcance === "uno" ? PUESTOS_PROY.find(p => p.id === opt.puesto) || PUESTOS_PROY.find(p => p.id === S.cfg.objetivo) || PUESTOS_PROY[7] : null;
  const segmentar = !!opt.segmentar && c.grupos;
  if (opt.ciudad && ciudadesMedibles().some(x => x.id === opt.ciudad)) P.ciudad = opt.ciudad;
  const costo = costoEstudio(cid, alcance, segmentar);
  if (estudiosEsteMes() >= ESTUDIOS_POR_MES) return { ok: false, msg: `Este mes ya encargaste ${ESTUDIOS_POR_MES} estudios: el campo no da para más.` };
  if (S.jugador.plata < costo) return { ok: false, msg: `El estudio cuesta $${fmt(costo, 2)} M y tenés $${fmt(S.jugador.plata, 2)} M.` };
  S.jugador.plata -= costo;
  P.gastos = (P.gastos || 0) + costo;
  P.usoMes[turnoPersonal()] = estudiosEsteMes() + 1;
  const an = efRol("analista");
  const error = +(c.error * (1 - 0.3 * an)).toFixed(1);
  const sesgo = c.sesgoCliente * (1 - 0.5 * an);
  const ciudad = ciudadBase();
  const reales = (puesto ? [proyeccionPuesto(puesto, ciudad)] : proyeccionInterna(ciudad));
  const medido = reales.map(r => {
    const e = R.gauss() * error / 2;
    const intencion = R.clamp(r.intencion + sesgo + e, 0.5, 80);
    const pu = PUESTOS_PROY.find(p => p.id === r.id);
    const sd = 6 + (r.conoce < 35 ? 4 : 0) + error / 2;
    return { id: r.id, nombre: r.nombre, territorio: r.territorio, tipo: r.tipo, umbral: r.umbral,
      intencion, techo: Math.max(intencion, r.techo + sesgo + e * 0.5),
      conoce: R.clamp(r.conoce + R.gauss() * error / 2, 1, 99),
      positiva: R.clamp(r.positiva + sesgo * 0.6 + R.gauss() * error / 3, 0, 99),
      negativa: R.clamp(r.negativa - sesgo * 0.4 + R.gauss() * error / 3, 0, 99),
      chance: logist(1.7 * (intencion - pu.umbral) / sd), real: r.intencion, factores: r.factores };
  });
  const est = { uid: P.uid++, cuando: typeof etiquetaTiempo === "function" ? etiquetaTiempo() : "", turno: turnoPersonal(), fase: S.fase, consultora: c.id, nombre: c.nombre, costo, error, alcance, ciudad, puestos: medido, filtrado: false };
  if (segmentar) est.grupos = segmentarGrupos(medido[0], sesgo, error);
  if (c.focus) est.focus = lecturaFocal(reales);
  P.estudios.unshift(est);
  if (P.estudios.length > 12) P.estudios.length = 12;
  log(`${c.nombre} te entregó un estudio de proyección${puesto ? ` para ${puesto.nombre.toLowerCase()}` : " en todos los puestos"}.`, "info");
  // las consultoras baratas se filtran: si el número es malo, lo publican tus rivales
  const peor = medido.reduce((a, b) => (a.chance < b.chance ? a : b));
  if (R.rand() < c.filtra && peor.chance < 0.25) {
    est.filtrado = "solo"; golpeImagenP(1);
    titular(R.pick(MEDIOS).nombre, `Se filtró la encuesta interna de ${S.jugador.nombre}: ${fmt(peor.intencion, 0)}% para ${peor.nombre.toLowerCase()}`);
    log(`Se filtró tu encuesta interna de ${c.nombre}. El número no ayuda.`, "malo");
  }
  return { ok: true, est };
}
function segmentarGrupos(p, sesgo, error) {
  const yo = S.jugador, perfil = typeof perfilActual === "function" ? perfilActual() : { grupos: {} };
  const out = {};
  for (const g of GRUPOS) {
    const fit = -Math.abs((yo.ideo ?? 50) - g.ideo) / 40;
    const v = p.intencion * (1 + (perfil.grupos[g.id] || 0) * 1.4 + fit * 0.6 + ((yo.sym && yo.sym[g.id]) || 0) * 0.6 + refsGrupo(g.id) * 0.04) + R.gauss() * error / 1.5;
    out[g.id] = R.clamp(v + sesgo * 0.5, 0.5, 85);
  }
  return out;
}
function refsGrupo(gid) { const P = asegurarPersonal(); return P.referentes.filter(r => r.grupo === gid).reduce((a, r) => a + r.peso * r.lealtad / 100, 0); }
// los grupos focales dicen en palabras qué te suma y qué te resta
const TXT_FACTOR = {
  atributos: ["Te ven preparado: hablás bien y transmitís", "No terminás de transmitir: falta oratoria o carisma"],
  partido: ["El sello del partido te empuja", "El sello te pesa: muchos no votarían a tu partido"],
  ideologia: ["Te ubican cerca de lo que piensa la mayoría", "Te ven demasiado lejos del centro: techo bajo"],
  estructura: ["Tenés militancia y fiscales para cuidar los votos", "Sin estructura: nadie reparte tus boletas ni cuida las mesas"],
  trayectoria: ["Tu historia te respalda", "Tu historia te persigue"],
  gente: ["Tu gente y tus referentes suman", "Estás solo: faltan referentes que te presenten"],
  gestion: ["Tu gestión actual te pone en carrera para subir", "Tu gestión actual te hunde para el próximo escalón"],
  imagen: ["Quien te conoce te quiere", "Quien te conoce no te quiere"],
};
function lecturaFocal(reales) {
  const acc = {};
  for (const r of reales) for (const k in r.factores) acc[k] = (acc[k] || 0) + r.factores[k] / reales.length;
  const orden = Object.entries(acc).filter(([, v]) => Math.abs(v) > 0.02).sort((a, b) => b[1] - a[1]);
  const fuerte = orden.filter(([, v]) => v > 0).slice(0, 2).map(([k]) => TXT_FACTOR[k][0]);
  const debil = orden.filter(([, v]) => v < 0).slice(-2).reverse().map(([k]) => TXT_FACTOR[k][1]);
  const k = reales.reduce((a, r) => a + r.conoce, 0) / reales.length;
  if (k < 30) debil.unshift("Casi nadie te conoce: el primer problema es el conocimiento");
  return { fuerte, debil };
}
// filtrar a la prensa un estudio propio
function filtrarEstudio(uid) {
  const P = asegurarPersonal(), est = P.estudios.find(e => e.uid === uid);
  if (!est || est.filtrado) return { ok: false, msg: "Ese estudio ya se conoce." };
  if (est.turno !== turnoPersonal()) return { ok: false, msg: "Es un estudio viejo: ya no sirve para la prensa." };
  const c = CONSULTORAS.find(x => x.id === est.consultora);
  const mejor = est.puestos.reduce((a, b) => (a.chance > b.chance ? a : b));
  est.filtrado = "vos";
  if (R.rand() < (c.sesgoCliente / 6) + 0.05) {
    golpeImagenP(2); S.riesgo = (S.riesgo || 0) + 2;
    titular("Página Sur", `La encuesta que difundió ${S.jugador.nombre} es de una consultora que trabaja para su campaña`);
    log(`Se descubrió que la encuesta que filtraste la pagaste vos. Papelón.`, "malo");
    return { ok: true, msg: "La prensa descubrió que la encuesta la pagaste vos. Te sale el tiro por la culata." };
  }
  const efecto = mejor.chance > 0.5 ? 1.5 : mejor.chance > 0.25 ? 0.6 : -0.6;
  if (enCampanaP()) S.jugador.imagen += efecto; else subirImagenCargo(efecto / 2);
  titular(R.pick(MEDIOS).nombre, `Según ${c.nombre}, ${S.jugador.nombre} mide ${fmt(mejor.intencion, 0)}% para ${mejor.nombre.toLowerCase()}`);
  return { ok: true, msg: efecto > 0 ? "La encuesta circula y te instala: se habla de vos." : "El número no era tan bueno: la difusión no ayudó." };
}

// ---------- El mes: sueldos, ingresos, lealtades ----------
function mesPersonal() {
  if (!S || !S.jugador || S.perdio || S.terminoMandato) return;
  const P = asegurarPersonal(), yo = S.jugador;
  const ingreso = ingresoMes();
  yo.plata += ingreso; P.ingresos = (P.ingresos || 0) + ingreso;
  const pr = Math.max(0.05, ...proyeccionInterna().map(p => p.chance));
  for (const rol of Object.keys(P.equipo)) {
    const m = P.equipo[rol];
    m.meses = (m.meses || 0) + 1;
    if (yo.plata >= m.sueldo) { yo.plata -= m.sueldo; m.pago = true; P.gastos = (P.gastos || 0) + m.sueldo; }
    else { m.pago = false; m.lealtad -= 12; log(`No pudiste pagarle a ${m.nombre}. Su lealtad cae.`, "aviso"); }
    const deriva = (m.rasgo === "leal" ? 1 : m.rasgo === "ambicioso" ? -2 : 0) + (pr > 0.5 ? 1 : pr < 0.15 ? -1.5 : 0);
    m.lealtad = R.clamp(m.lealtad + deriva + R.gauss(), 0, 100);
    if (m.rasgo === "mediatico" && R.rand() < 0.04) { S.riesgo = (S.riesgo || 0) + 2; log(`${m.nombre} habló de más en un programa de televisión.`, "aviso"); }
    if (m.lealtad < 25 && R.rand() < 0.35) {
      const ambicioso = m.rasgo === "ambicioso";
      delete P.equipo[rol];
      log(`${m.nombre} renunció a tu equipo${ambicioso ? " y se fue a trabajar con un rival" : ""}.`, "malo");
      if (ambicioso) { S.riesgo = (S.riesgo || 0) + 4; golpeImagenP(1); }
    }
  }
  // el abogado limpia papeles: el riesgo por aportes baja
  if (S.riesgo > 0) S.riesgo *= 1 - 0.12 * efRol("abogado");
  // el vocero cuida la imagen del cargo
  if (!enCampanaP()) subirImagenCargo(0.25 * efRol("vocero"));
  // referentes: si no los atendés, se enfrían y se van
  for (const r of P.referentes.slice()) {
    r.lealtad = R.clamp(r.lealtad - 1.6 + 1.4 * efRol("armador") + (pr > 0.5 ? 1 : pr < 0.15 ? -1 : 0), 0, 100);
    if (r.lealtad < 20 && R.rand() < 0.4) {
      P.referentes = P.referentes.filter(x => x !== r);
      log(`${r.nombre} (${r.rol}) se fue de tu espacio: dice que nadie lo llamó.`, "malo");
    }
  }
  // cada tres meses aparecen otros referentes dispuestos a escucharte
  P.mesesRef = (P.mesesRef || 0) + 1;
  if (P.mesesRef >= 3) { P.mesesRef = 0; if (P.ofertasHechas) P.ofertasRef = generarOfertasRef(); }
  for (const rol in P.candidatos) if (P.candidatos[rol].length && R.rand() < 0.25) P.candidatos[rol] = [];
}
function envolverMesPersonal(n) {
  const orig = globalThis[n];
  if (typeof orig !== "function") return;
  globalThis[n] = function (...a) {
    const ev = orig.apply(this, a);
    try { mesPersonal(); } catch (e) { if (typeof console !== "undefined") console.error("personal:", e); }
    return ev;
  };
}
for (const n of ["terminarSemana", "terminarTrimestre", "finTrimestreLocal", "finTrimestreLeg"]) envolverMesPersonal(n);

// ---------- El equipo en las acciones de campaña ----------
const _ejecutarAccionPers = ejecutarAccion;
ejecutarAccion = function (id, opt = {}) {
  const yo = S.jugador;
  const antes = { plata: yo.plata, mil: yo.militantes, imagen: yo.imagen, jov: yo.sym ? yo.sym.jovenes : 0, know: opt.prov ? yo.know[opt.prov] : 0, local: opt.prov ? yo.local[opt.prov] : 0 };
  const r = _ejecutarAccionPers(id, opt);
  if (!r || !r.ok || !S || !S.personal) return r;
  const eA = efRol("armador"), eV = efRol("vocero"), eT = efRol("tesorero"), eR = efRol("redes");
  if (id === "recaudar" && eT) yo.plata += Math.max(0, yo.plata - antes.plata) * 0.35 * eT;
  if ((id === "recorrida" || id === "acto") && eA && opt.prov) {
    yo.know[opt.prov] = Math.min(1, yo.know[opt.prov] + Math.max(0, yo.know[opt.prov] - antes.know) * 0.25 * eA);
    yo.local[opt.prov] += Math.max(0, yo.local[opt.prov] - antes.local) * 0.25 * eA;
  }
  if ((id === "militantes" || id === "acto") && eA) yo.militantes += Math.max(0, yo.militantes - antes.mil) * 0.4 * eA;
  if (id === "entrevista" && eV) { const d = yo.imagen - antes.imagen; yo.imagen += d > 0 ? d * 0.3 * eV : -d * 0.35 * eV; }
  if (id === "redes" && eR) { const dj = yo.sym.jovenes - antes.jov, di = yo.imagen - antes.imagen; if (dj > 0) yo.sym.jovenes += dj * 0.3 * eR; if (di < 0) yo.imagen -= di * 0.45 * eR; }
  return r;
};

// ---------- La gente viaja con el legajo ----------
function genteParaLegajo() {
  const P = S && S.personal; if (!P) return null;
  return { equipo: Object.fromEntries(Object.entries(P.equipo).map(([k, m]) => [k, { ...m }])), referentes: P.referentes.map(r => ({ ...r })) };
}
if (typeof guardarLegajo === "function") {
  const _guardarLegajoPers = guardarLegajo;
  guardarLegajo = function () {
    const leg = _guardarLegajoPers();
    if (!leg) return leg;
    const g = genteParaLegajo();
    if (g) {
      const arr = leerCarreras().slice(), l = arr.find(x => x.id === leg.id);
      if (l) { l.gente = g; escribirCarreras(arr); leg.gente = g; }
    }
    return leg;
  };
}
const _iniciarPartidaPers = iniciarPartida;
iniciarPartida = function (cfg) {
  _iniciarPartidaPers(cfg);
  const P = asegurarPersonal();
  const leg = cfg && cfg.legajoId && typeof legajoPorId === "function" ? legajoPorId(cfg.legajoId) : null;
  if (leg && leg.gente) {
    for (const [rol, m] of Object.entries(leg.gente.equipo || {})) if (ROLES_EQUIPO[rol] && R.rand() < 0.85) P.equipo[rol] = { ...m, lealtad: Math.max(20, m.lealtad - 8), pago: true };
    P.referentes = (leg.gente.referentes || []).filter(() => R.rand() < 0.75).map(r => ({ ...r, lealtad: Math.max(15, r.lealtad - 12) }));
    const n = Object.keys(P.equipo).length + P.referentes.length;
    if (n) log(`Tu gente vuelve a acompañarte: ${Object.keys(P.equipo).length} del equipo y ${P.referentes.length} referentes.`, "bueno");
  }
};
// partidas guardadas antes: arrancan con el área personal vacía
const _cargarPers = cargar;
cargar = function () { const ok = _cargarPers(); if (ok && S) asegurarPersonal(); return ok; };
