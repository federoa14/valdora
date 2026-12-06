// =============================================================
//  VALDORA - Impuestos uno por uno, promoción por industria y
//  polos industriales (Departamento de Economía y Estado)
//  Nación:
//   - Impuestos con nombre (IVA, Ganancias, sociedades, cheque, bienes
//     personales, contribuciones patronales) que se suben, se bajan y se
//     revierten por ley; impuestos nuevos que se crean o se derogan
//     (dólar, servicios digitales, apuestas, carbono, aporte de las
//     grandes fortunas por única vez).
//   - Regímenes de promoción por industria: cuestan recaudación, crean
//     empleo de a poco y atraen inversiones del sector. Nunca se pagan
//     solos: recuperan como mucho el 40% de lo que cuestan.
//   - Polos industriales en las provincias: obra pública que después
//     atrae empresas, empleo y le gusta al gobernador.
//  Provincia y municipio:
//   - Parque o polo industrial, exención a las industrias nuevas y
//     empresas que piden radicarse (aceptar o rechazar).
//  Unidades: los pp son puntos del PBI "reales" y pasan al motor con
//  FISCAL (x0,4), como los subsidios de empresas.js.
// =============================================================

const FISC_I = x => x * 0.4;

// ---------- Impuestos nacionales con nombre ----------
const IMPUESTOS_NAC = [
  { id: "iva", nombre: "IVA", niveles: { "-2": "17%", "-1": "19%", "0": "21%", "1": "23%" }, min: -2, max: 1, rec: 0.7, crec: -0.05, infl: 1.2, imagen: -0.8, pobreza: 0.3, grp: { informales: -0.1, jubilados: -0.05 }, desc: "El que más recauda y el que más pagan los pobres: está en el precio de todo." },
  { id: "ganancias", nombre: "Ganancias de los asalariados", niveles: { "-2": "Eliminada para salarios", "-1": "Piso más alto", "0": "Vigente", "1": "Piso más bajo" }, min: -2, max: 1, rec: 0.45, imagen: -0.8, grp: { media: -0.2 }, actor: ["cgt", -4], desc: "La pagan los sueldos más altos. Los gremios de camioneros y bancarios la odian." },
  { id: "sociedades", nombre: "Ganancias de las empresas", niveles: { "-2": "25%", "-1": "30%", "0": "35%", "1": "40%" }, min: -2, max: 1, rec: 0.25, crec: -0.08, clima: -3, actor: ["industria", -3], desc: "Más alta espanta inversiones; más baja las atrae pero recauda menos." },
  { id: "cheque", nombre: "Impuesto al cheque", niveles: { "-2": "Eliminado", "-1": "Mitad a cuenta de Ganancias", "0": "0,6% por movimiento", "1": "1,2%" }, min: -2, max: 1, rec: 0.4, crec: -0.07, des: 0.01, desc: "Recauda fácil pero empuja a la gente a usar efectivo y frena la actividad." },
  { id: "bienes", nombre: "Bienes personales", niveles: { "-2": "Eliminado", "-1": "Alícuota baja", "0": "Vigente", "1": "Alícuota alta" }, min: -2, max: 1, rec: 0.2, imagen: 0.3, crec: -0.02, actor: ["mercados", -2], desc: "Lo pagan los que tienen patrimonio. Recauda poco y es popular subirlo." },
  { id: "aportes", nombre: "Contribuciones patronales", niveles: { "-2": "Mitad para pymes que contraten", "-1": "Rebaja para empleos nuevos", "0": "Vigente", "1": "Suba" }, min: -2, max: 1, rec: 0.45, des: 0.025, actor: ["industria", -3], desc: "Lo que paga el empleador por cada trabajador. Bajarlas abarata contratar en blanco; las paga la caja jubilatoria." },
  // impuestos que se pueden crear (arrancan en 0 = no existe)
  { id: "dolar", nuevo: true, nombre: "Impuesto al dólar (ahorro y turismo)", niveles: { "0": "No existe", "1": "30%", "2": "60%" }, min: 0, max: 2, rec: 0.22, infl: 1, imagen: -0.6, grp: { media: -0.25 }, desc: "Encarece comprar dólares y viajar. Recauda y frena la salida de divisas; la clase media lo sufre." },
  { id: "digital", nuevo: true, nombre: "Tasa a servicios digitales y plataformas", niveles: { "0": "No existe", "1": "3% de lo facturado" }, min: 0, max: 1, rec: 0.12, imagen: 0.2, desc: "Lo pagan las plataformas extranjeras de streaming, publicidad y viajes." },
  { id: "apuestas", nuevo: true, nombre: "Impuesto a las apuestas en línea", niveles: { "0": "No existe", "1": "5% de lo apostado" }, min: 0, max: 1, rec: 0.08, imagen: 0.5, desc: "Popular: casi nadie defiende a los casinos virtuales." },
  { id: "carbono", nuevo: true, nombre: "Impuesto al carbono", niveles: { "0": "No existe", "1": "Moderado", "2": "Alto" }, min: 0, max: 2, rec: 0.15, infl: 0.6, imagen: -0.3, crec: -0.02, desc: "Grava los combustibles fósiles. Sube un poco los precios y el transporte." },
];
function impuestosNac() { if (!S.impNac) { S.impNac = { niveles: {}, historial: [], fortunas: false }; for (const t of IMPUESTOS_NAC) S.impNac.niveles[t.id] = 0; } return S.impNac; }
function nivelImp(id) { return impuestosNac().niveles[id] || 0; }
function previewImpuesto(id, d) {
  const t = IMPUESTOS_NAC.find(x => x.id === id); if (!t) return null;
  const n = nivelImp(id) + d;
  return { deficit: -t.rec * d, crecimiento: (t.crec || 0) * d, desempleo: (t.des || 0) * d * 12, inflacion: (t.infl || 0) * Math.max(0, d) / 4,
    texto: `${t.nombre}: ${t.niveles[n] || n}. ${d > 0 ? "Recaudás" : "Resignás"} ${fmt(t.rec, 2)} puntos del PBI por año${t.crec ? `; el crecimiento ${t.crec * d < 0 ? "se frena" : "se acelera"} ${fmt(Math.abs(t.crec * d), 2)} puntos` : ""}${t.des ? `; el empleo en blanco ${d > 0 ? "cae" : "sube"}` : ""}${t.infl && d > 0 ? "; sube un poco los precios" : ""}. Necesita ley de las dos cámaras: chance de aprobarse ≈ ${chanceLey({ ideo: d > 0 ? 35 : 65 }, extraImpuesto(d))}%.` };
}
// los impuestos chicos y las bajas pasan más fácil; las subas de los grandes cuestan
function extraImpuesto(d) { return d < 0 ? 15 : 5; }
// estimación de la chance de que una ley pase las dos cámaras (sin tocar el estado)
function chanceLey(medida, extra) {
  if (typeof votarCamara !== "function" || !S.dip) return 50;
  let ok = 0; const n = 30;
  for (let i = 0; i < n; i++) { const vd = votarCamara("dip", medida, { extra }); if (vd.aprobado && votarCamara("sen", medida, { extra }).aprobado) ok++; }
  return Math.round(ok / n * 100);
}
function cambiarImpuesto(id, d) {
  const t = IMPUESTOS_NAC.find(x => x.id === id); if (!t) return { ok: false, msg: "Impuesto desconocido." };
  const N = impuestosNac(), act = nivelImp(id), n = act + d;
  if (n < t.min || n > t.max) return { ok: false, msg: d > 0 ? "Ya está en el máximo." : t.nuevo && act === 0 ? "Ese impuesto no existe." : "Ya está en el mínimo." };
  return conCasillero(1, () => {
    const crear = t.nuevo && act === 0 && d > 0, derogar = t.nuevo && n === 0;
    const medida = { ideo: d > 0 ? 35 : 65 }, ex = extraImpuesto(d);
    const vd = votarCamara("dip", medida, { extra: ex });
    const vs = vd.aprobado ? votarCamara("sen", medida, { extra: ex }) : null;
    const pasos = vs ? [vd, vs] : [vd];
    if (!vd.aprobado || (vs && !vs.aprobado)) { const msg = `${vd.aprobado ? "El Senado" : "Diputados"} rechazó ${crear ? "crear" : derogar ? "derogar" : d > 0 ? "subir" : "bajar"} ${t.nombre.toLowerCase().startsWith("impuesto") ? "el " + t.nombre.toLowerCase() : t.nombre}.`; log(msg, "malo"); return { ok: true, msg, pasos, tipo: "malo" }; }
    N.niveles[id] = n; N.historial.push({ mes: S.mes || 1, id, d });
    if (t.infl && d > 0 && S.eco) S.eco.ptPendiente += t.infl;
    if (t.infl && d < 0 && S.eco) S.eco.ptPendiente = Math.max(0, S.eco.ptPendiente - t.infl * 0.5);
    const grp = {}; for (const k in t.grp || {}) grp[k] = t.grp[k] * d;
    aplicarEfectos({ imagen: (t.imagen || 0) * d * 2, pobreza: (t.pobreza || 0) * d }, grp);
    if (t.actor && typeof moverActor === "function") moverActor(t.actor[0], t.actor[1] * d);
    if (typeof registrarRumbo === "function") registrarRumbo(d > 0 ? -0.4 : 0.6, 0.8, `${t.nombre}: ${t.niveles[n]}`);
    // revertir lo que subiste hace poco se lee como marcha atrás
    const reciente = N.historial.slice(0, -1).reverse().find(h => h.id === id);
    const vuelta = reciente && reciente.d === -d && (S.mes || 1) - reciente.mes <= 12;
    if (typeof titular === "function") {
      if (vuelta) titular("Diario El Faro", `Marcha atrás: el gobierno revierte el cambio en ${t.nombre.toLowerCase()}`);
      else if (crear) titular("Página Sur", `Nace un impuesto: ${t.nombre.toLowerCase()}`);
      else titular(d > 0 ? "Página Sur" : "Canal Federal Noticias", d > 0 ? `Suben ${t.nombre.toLowerCase()}: ${t.niveles[n]}` : `Baja ${t.nombre.toLowerCase()}: ${t.niveles[n]}`);
    }
    if (vuelta) aplicarEfectos({ legitimidad: -1 });
    const msg = `${crear ? "Se crea" : derogar ? "Se deroga" : "Ley sancionada:"} ${t.nombre}${derogar ? "" : ` (${t.niveles[n]})`}. ${preview(t, d)}${vuelta ? " Es una marcha atrás de un cambio reciente: los mercados y la oposición lo marcan." : ""}`;
    log(msg, d > 0 ? "aviso" : "bueno"); return { ok: true, msg, pasos, tipo: d > 0 ? "aviso" : "bueno" };
  });
  function preview(t, d) { return d > 0 ? `Entran ${fmt(t.rec, 2)} puntos del PBI por año.` : `Se resignan ${fmt(t.rec, 2)} puntos del PBI por año.`; }
}
// aporte de las grandes fortunas: por única vez (2020)
function aporteFortunas() {
  const N = impuestosNac();
  if (N.fortunas) return { ok: false, msg: "El aporte de las grandes fortunas ya se cobró: es por única vez." };
  return conCasillero(1, () => {
    const vd = votarCamara("dip", { ideo: 30 }), vs = vd.aprobado ? votarCamara("sen", { ideo: 30 }) : null;
    const pasos = vs ? [vd, vs] : [vd];
    if (!vd.aprobado || (vs && !vs.aprobado)) { const msg = "El Congreso rechazó el aporte de las grandes fortunas."; log(msg, "malo"); return { ok: true, msg, pasos, tipo: "malo" }; }
    N.fortunas = true; fiscalTemporal(-0.45, 6, "aporte de las grandes fortunas");
    if (typeof moverActor === "function") { moverActor("mercados", -8); moverActor("industria", -3); }
    if (S.eco) S.eco.riesgo += 40;
    aplicarEfectos({ imagen: 2 }, { informales: 0.2, media: 0.05 });
    if (typeof registrarRumbo === "function") registrarRumbo(-1, 1, "aporte de las grandes fortunas");
    if (typeof titular === "function") { titular("Página Sur", "Aporte solidario: los que más tienen ponen por única vez"); titular("Diario El Faro", "Impuesto a la riqueza: fuga de contribuyentes a Uruguay"); }
    const msg = "Ley sancionada: aporte de las grandes fortunas por única vez. Entran 0,45 puntos del PBI durante seis meses; algunos se mudan a Uruguay y el riesgo país sube.";
    log(msg, "aviso"); return { ok: true, msg, pasos, tipo: "aviso" };
  });
}
function efectosImpuestosNac() {
  const N = impuestosNac(); let rec = 0, crec = 0, des = 0, img = 0;
  for (const t of IMPUESTOS_NAC) { const n = N.niveles[t.id] || 0; if (!n) continue; rec += t.rec * n; crec += (t.crec || 0) * n; des += (t.des || 0) * n; img += (t.imagen || 0) * n; }
  return { rec, crec, des, img };
}

// ---------- Promoción por industria ----------
const SECTORES_PROMO = [
  { id: "conocimiento", nombre: "Economía del conocimiento (software y servicios)", costo: 0.08, empleo: 0.2, provs: ["cordoba", "caba", "santafe"], inv: "Tecnología", desc: "Programadores, diseño, biotecnología: exporta servicios y paga buenos sueldos." },
  { id: "automotriz", nombre: "Industria automotriz y autopartista", costo: 0.15, empleo: 0.25, provs: ["cordoba", "buenosaires", "santafe"], inv: "Automotriz", desc: "Muchas fábricas proveedoras y empleo industrial en el centro del país." },
  { id: "textil", nombre: "Textil y calzado", costo: 0.1, empleo: 0.2, provs: ["larioja", "catamarca", "buenosaires"], inv: "Textil", desc: "Mano de obra intensiva; compite con la importación asiática." },
  { id: "agroindustria", nombre: "Agroindustria (alimentos con valor agregado)", costo: 0.12, empleo: 0.15, provs: ["santafe", "cordoba", "entrerios"], inv: "Agroindustria", actor: ["campo", 4], desc: "Moler, envasar y exportar en vez de mandar el grano en bruto." },
  { id: "mineria", nombre: "Minería (litio, cobre, oro)", costo: 0.08, empleo: 0.08, provs: ["sanjuan", "catamarca", "jujuy", "salta"], inv: "Minería", tension: 1, desc: "Dólares y regalías para el norte y la cordillera; protestas ambientales." },
  { id: "energia", nombre: "Petróleo, gas y renovables", costo: 0.12, empleo: 0.1, provs: ["neuquen", "chubut", "rionegro", "mendoza"], inv: "Petróleo y gas", desc: "Vaca Muerta y los parques eólicos: autoabastecimiento y exportaciones." },
  { id: "turismo", nombre: "Turismo", costo: 0.06, empleo: 0.15, provs: ["rionegro", "misiones", "mendoza", "salta"], inv: "Turismo", desc: "Hoteles, guías y gastronomía en las provincias con paisajes." },
  { id: "electronica", nombre: "Electrónica (régimen fueguino)", costo: 0.2, empleo: 0.05, provs: ["tdf"], inv: "Electrónica", desc: "Ensambla celulares y televisores en el sur: caro para el Tesoro, vital para Tierra del Fuego." },
];
const RAMPA_PROMO = 24; // meses hasta que el régimen da todo el empleo
function industria() { if (!S.industria) S.industria = { promo: {}, polos: [], retiros: [] }; return S.industria; }
function previewPromo(id, quitar) {
  const P = SECTORES_PROMO.find(x => x.id === id); if (!P) return null;
  const s = quitar ? -1 : 1;
  return { deficit: s * P.costo, desempleo: -s * P.empleo, crecimiento: s * P.costo * 0.3,
    texto: quitar ? `Ahorrás ${fmt(P.costo * 0.6, 2)} puntos del PBI netos por año, pero en un año se pierde la mitad del empleo que creó (${fmt(P.empleo * 0.5, 2)} puntos de desempleo) y se enojan ${P.provs.length > 1 ? "las provincias del sector" : "en la provincia del sector"}.`
      : `Cuesta ${fmt(P.costo, 2)} puntos del PBI por año en impuestos que no se cobran; con más actividad se recupera hasta el 40%, así que el costo neto queda en ${fmt(P.costo * 0.6, 2)}. Baja el desempleo ${fmt(P.empleo, 2)} puntos en dos años y atrae inversiones de ${P.inv.toLowerCase()}. Necesita ley.` };
}
function promoverSector(id) {
  const P = SECTORES_PROMO.find(x => x.id === id); if (!P) return { ok: false, msg: "Sector desconocido." };
  const In = industria(); if (In.promo[id]) return { ok: false, msg: "Ese sector ya tiene su régimen de promoción." };
  return conCasillero(1, () => {
    const vd = votarCamara("dip", { ideo: 50 }, { extra: 10 });
    if (!vd.aprobado) { const msg = `Diputados rechazó el régimen de promoción de ${P.nombre.toLowerCase()}.`; log(msg, "malo"); return { ok: true, msg, pasos: [vd], tipo: "malo" }; }
    In.promo[id] = { desde: S.mes || 1 };
    for (const p of P.provs) if (S.gobernadores && S.gobernadores[p]) S.gobernadores[p].relacion = R.clamp(S.gobernadores[p].relacion + 8, -100, 100);
    if (typeof moverActor === "function") { moverActor("industria", 4); if (P.actor) moverActor(P.actor[0], P.actor[1]); }
    if (P.tension) aplicarEfectos({ tension: P.tension * 2 });
    if (typeof registrarRumbo === "function") registrarRumbo(0, 0, "promoción");
    if (typeof titular === "function") titular("Canal Federal Noticias", `Ley de promoción: ${P.nombre.toLowerCase()} paga menos impuestos si contrata`);
    const msg = `Ley sancionada: régimen de promoción de ${P.nombre.toLowerCase()}. ${previewPromo(id).texto.replace(" Necesita ley.", "")}`;
    log(msg, "bueno"); return { ok: true, msg, pasos: [vd], tipo: "bueno" };
  });
}
function quitarPromo(id) {
  const P = SECTORES_PROMO.find(x => x.id === id), In = industria(); if (!P || !In.promo[id]) return { ok: false, msg: "Ese sector no tiene promoción." };
  return conCasillero(1, () => {
    const vd = votarCamara("dip", { ideo: 60 });
    if (!vd.aprobado) { const msg = `Diputados no quiso derogar la promoción de ${P.nombre.toLowerCase()}: los diputados de ${P.provs.length > 1 ? "esas provincias" : "la provincia"} votaron en contra.`; log(msg, "malo"); return { ok: true, msg, pasos: [vd], tipo: "malo" }; }
    const meses = Math.min(RAMPA_PROMO, (S.mes || 1) - In.promo[id].desde);
    delete In.promo[id];
    In.retiros.push({ id, desde: S.mes || 1, empleo: P.empleo * meses / RAMPA_PROMO * 0.5 });
    for (const p of P.provs) if (S.gobernadores && S.gobernadores[p]) S.gobernadores[p].relacion = R.clamp(S.gobernadores[p].relacion - 12, -100, 100);
    if (typeof moverActor === "function") moverActor("industria", -5);
    if (typeof registrarRumbo === "function") registrarRumbo(0.6, 0.8, `derogaste la promoción de ${P.nombre.toLowerCase()}`);
    if (typeof titular === "function") titular("Página Sur", `Fin de la promoción a ${P.nombre.toLowerCase()}: temen despidos`);
    const msg = `Derogaste la promoción de ${P.nombre.toLowerCase()}. Se ahorra lo que costaba, pero parte del empleo que creó se va perdiendo durante un año.`;
    log(msg, "aviso"); return { ok: true, msg, pasos: [vd], tipo: "aviso" };
  });
}

// ---------- Polos industriales ----------
const POLOS_NAC = [
  { id: "bahia", nombre: "Polo petroquímico y del gas en Bahía Blanca", prov: "buenosaires", sector: "energia", costo: 0.18, meses: 18, empleo: 0.12 },
  { id: "cordobaTec", nombre: "Polo tecnológico de Córdoba", prov: "cordoba", sector: "conocimiento", costo: 0.08, meses: 12, empleo: 0.08 },
  { id: "rosario", nombre: "Polo agroindustrial y portuario del Gran Rosario", prov: "santafe", sector: "agroindustria", costo: 0.15, meses: 18, empleo: 0.1 },
  { id: "litio", nombre: "Polo del litio en la Puna", prov: "jujuy", sector: "mineria", costo: 0.12, meses: 18, empleo: 0.05 },
  { id: "vaca", nombre: "Polo de servicios petroleros de Vaca Muerta", prov: "neuquen", sector: "energia", costo: 0.15, meses: 15, empleo: 0.08 },
  { id: "naval", nombre: "Polo naval del Río de la Plata", prov: "buenosaires", sector: "automotriz", costo: 0.14, meses: 18, empleo: 0.1 },
  { id: "textilNOA", nombre: "Polo textil del noroeste", prov: "larioja", sector: "textil", costo: 0.08, meses: 12, empleo: 0.08 },
  { id: "fueguino", nombre: "Polo electrónico y de logística en Tierra del Fuego", prov: "tdf", sector: "electronica", costo: 0.1, meses: 12, empleo: 0.03 },
  { id: "autoCba", nombre: "Polo automotriz y autopartista de Córdoba", prov: "cordoba", sector: "automotriz", costo: 0.12, meses: 15, empleo: 0.1 },
];
function previewPolo(id) {
  const P = POLOS_NAC.find(x => x.id === id); if (!P) return null;
  return { deficit: P.costo, desempleo: -P.empleo, crecimiento: 0.06,
    texto: `Obra de ${P.meses} meses que cuesta ${fmt(P.costo, 2)} puntos del PBI por año mientras se construye. Después atrae empresas: baja el desempleo ${fmt(P.empleo, 2)} puntos en dos años, suma crecimiento y recupera algo de recaudación. ${P.sector && industria().promo[P.sector] ? "Con la promoción del sector vigente, rinde el doble de ofertas." : "Rinde más si el sector tiene régimen de promoción."}` };
}
function crearPolo(id) {
  const P = POLOS_NAC.find(x => x.id === id), In = industria(); if (!P) return { ok: false, msg: "Polo desconocido." };
  if (In.polos.some(x => x.id === id)) return { ok: false, msg: "Ese polo ya está en marcha." };
  if (In.polos.filter(x => x.estado === "obra").length >= 2) return { ok: false, msg: "Ya hay dos polos en obra: el presupuesto no da para un tercero al mismo tiempo." };
  return conCasillero(1, () => {
    In.polos.push({ id, desde: S.mes || 1, estado: "obra" });
    if (S.gobernadores && S.gobernadores[P.prov]) S.gobernadores[P.prov].relacion = R.clamp(S.gobernadores[P.prov].relacion + 15, -100, 100);
    if (typeof moverActor === "function") moverActor("industria", 3);
    if (typeof titular === "function") titular("Canal Federal Noticias", `Arranca la obra del ${P.nombre.toLowerCase()}`);
    const msg = `Lanzaste el ${P.nombre.toLowerCase()}. ${previewPolo(id).texto}`;
    log(msg, "bueno"); return { ok: true, msg, tipo: "bueno" };
  });
}

// ---------- Paso mensual (Nación) ----------
function efectosIndustriaNac(eventos) {
  const In = industria(), mes = S.mes || 1, out = { deficit: 0, crecimiento: 0, desempleo: 0 };
  for (const id in In.promo) {
    const P = SECTORES_PROMO.find(x => x.id === id), t = mes - In.promo[id].desde, r = Math.min(1, t / RAMPA_PROMO);
    out.deficit += P.costo * (1 - 0.4 * r); // el costo es entero desde el día uno; la actividad recupera hasta el 40%
    out.crecimiento += P.costo * 0.3 * r;
    if (t < RAMPA_PROMO) out.desempleo -= P.empleo / RAMPA_PROMO;
  }
  In.retiros = In.retiros.filter(x => mes - x.desde < 12);
  for (const x of In.retiros) out.desempleo += x.empleo / 12;
  for (const pl of In.polos) {
    const P = POLOS_NAC.find(x => x.id === pl.id), t = mes - pl.desde;
    if (pl.estado === "obra") {
      out.deficit += P.costo; out.crecimiento += 0.03; out.desempleo -= P.empleo * 0.1 / P.meses;
      if (t >= P.meses) { pl.estado = "operando"; pl.op = mes; if (eventos) eventos.push({ titulo: "Inauguración", texto: `Se inaugura el ${P.nombre.toLowerCase()}: llegan las primeras empresas.`, tipo: "bueno" }); aplicarEfectos({ imagen: 1.5 }); if (typeof registrarHito === "function") registrarHito({ tipo: "obra", txt: `Inauguró el ${P.nombre.toLowerCase()}`, peso: 1.5, valor: 2, mult: "obras" }); }
    } else {
      const t2 = mes - pl.op; out.deficit -= P.costo * 0.2; out.crecimiento += 0.06;
      if (t2 < 24) out.desempleo -= P.empleo * 0.9 / 24;
    }
  }
  return out;
}
// las promociones y los polos traen ofertas de su sector
const PLANTILLAS_INV_EXTRA = [
  { sector: "Textil", nombre: "Planta textil e hilandería", origen: "un grupo textil brasileño", monto: [80, 250], meses: [8, 14], empleo: 1.5, expo: 0.1, prov: "larioja" },
  { sector: "Turismo", nombre: "Complejo hotelero y centro de esquí", origen: "una cadena hotelera española", monto: [150, 500], meses: [12, 24], empleo: 1.2, expo: 0.2, prov: "rionegro" },
  { sector: "Electrónica", nombre: "Ensambladora de celulares y notebooks", origen: "una electrónica coreana", monto: [100, 350], meses: [8, 14], empleo: 1, expo: 0.05, prov: "tdf" },
  { sector: "Tecnología", nombre: "Centro de desarrollo de software", origen: "una tecnológica india", monto: [60, 200], meses: [6, 12], empleo: 1.5, expo: 0.5, prov: "cordoba" },
  { sector: "Agroindustria", nombre: "Frigorífico exportador de carne", origen: "un frigorífico chino", monto: [120, 400], meses: [10, 18], empleo: 1.2, expo: 0.5, prov: "entrerios" },
];
if (typeof PLANTILLAS_INV !== "undefined") PLANTILLAS_INV.push(...PLANTILLAS_INV_EXTRA);
function sectoresAtrayentes() {
  const In = industria(), out = {};
  for (const id in In.promo) { const P = SECTORES_PROMO.find(x => x.id === id); out[P.inv] = (out[P.inv] || 0) + 1; }
  for (const pl of In.polos) if (pl.estado === "operando") { const P = POLOS_NAC.find(x => x.id === pl.id), Sp = SECTORES_PROMO.find(x => x.id === P.sector); if (Sp) out[Sp.inv] = (out[Sp.inv] || 0) + (In.promo[P.sector] ? 2 : 1); }
  return out;
}
if (typeof pasoInversiones === "function") pasoInversiones = (orig => function (eventos) {
  orig(eventos);
  const I = inversiones(), at = sectoresAtrayentes(), sect = Object.keys(at);
  if (!sect.length || I.ofertas.length >= 3) return;
  const peso = sect.reduce((a, k) => a + at[k], 0), clima = climaInversion();
  // la promoción fiscal y el polo compensan en parte un mal clima, pero no lo anulan
  if (R.rand() < Math.min(0.35, 0.03 * peso * (0.4 + clima / 100))) {
    let x = R.rand() * peso, sec = sect[0]; for (const k of sect) { x -= at[k]; if (x <= 0) { sec = k; break; } }
    const pl = PLANTILLAS_INV.filter(p => p.sector === sec); if (!pl.length) return;
    const o = nuevaOferta(R.pick(pl));
    eventos.push({ titulo: "Oferta de inversión", texto: `Atraída por la promoción y los polos: ${o.origen} ofrece ${o.nombre.toLowerCase()} por US$ ${nUSD(o.monto)} M. Decidí en Empresas e inversiones antes del mes ${o.vence}.`, tipo: "bueno" });
  }
})(pasoInversiones);
if (typeof climaInversion === "function") climaInversion = (orig => function () {
  const c = orig(); if (!S.impNac) return c;
  return Math.round(R.clamp(c + (IMPUESTOS_NAC.find(t => t.id === "sociedades").clima * nivelImp("sociedades")), 0, 100));
})(climaInversion);
EXTRA_ECO.push(() => {
  if (!S || S.fase !== "gobierno") return {};
  const T = efectosImpuestosNac(), Iv = efectosIndustriaNac(S._eventosMes || (S._eventosMes = []));
  return { deficit: FISC_I(-T.rec + Iv.deficit), crecimiento: T.crec + Iv.crecimiento, desempleo: T.des + Iv.desempleo, imagen: T.img };
});

// ---------- Provincia y municipio: parque industrial y radicaciones ----------
const RADICACIONES = {
  intendente: [
    { nombre: "Frigorífico regional", empleo: 0.35, rec: 0.5 }, { nombre: "Planta de alimentos envasados", empleo: 0.3, rec: 0.45 },
    { nombre: "Centro logístico de una cadena de supermercados", empleo: 0.25, rec: 0.4 }, { nombre: "Fábrica de muebles", empleo: 0.15, rec: 0.25 },
    { nombre: "Metalúrgica autopartista", empleo: 0.3, rec: 0.5 }, { nombre: "Empresa de software", empleo: 0.12, rec: 0.3 }, { nombre: "Centro de atención telefónica", empleo: 0.25, rec: 0.25 },
  ],
  gobernador: [
    { nombre: "Planta automotriz", empleo: 0.4, rec: 1.2 }, { nombre: "Bodega exportadora", empleo: 0.15, rec: 0.5 }, { nombre: "Planta de biodiésel", empleo: 0.15, rec: 0.6 },
    { nombre: "Fábrica textil", empleo: 0.3, rec: 0.5 }, { nombre: "Centro de datos", empleo: 0.06, rec: 0.7 }, { nombre: "Planta procesadora de alimentos", empleo: 0.25, rec: 0.6 }, { nombre: "Proyecto minero", empleo: 0.2, rec: 1, tension: 2 },
  ],
};
const PIDE = { exencion: "exención de tasas por un año", terreno: "un terreno en el parque industrial", nada: "nada especial" };
function indLoc() { if (!S.indLoc) S.indLoc = { parques: [], exencion: false, ofertas: [], radicadas: [], seq: 0 }; return S.indLoc; }
function costoParque() { return S.cfg.objetivo === "gobernador" ? 30 : 18; }
function nombreParque() { return S.cfg.objetivo === "gobernador" ? "polo industrial provincial" : "parque industrial municipal"; }
function crearParqueLocal() {
  const L = indLoc();
  if (L.parques.length >= 2) return { ok: false, msg: "Ya tenés dos parques: alcanza para lo que llega." };
  if (S.ind.caja < costoParque() + 5) return { ok: false, msg: `No hay caja: el ${nombreParque()} cuesta ${costoParque()}.` };
  const hacer = () => {
    const v = typeof votarLegislatura === "function" ? votarLegislatura({ ideo: 55 }, 10) : { aprobado: true };
    if (!v.aprobado) { const msg = `${S.cfg.objetivo === "gobernador" ? "La Legislatura" : "El Concejo"} rechazó el ${nombreParque()}.`; log(msg, "malo"); return { ok: true, msg, pasos: [v], tipo: "malo" }; }
    aplicarLocal({ caja: -costoParque(), desempleo: -0.1 });
    L.parques.push({ desde: S.mes || 1, listo: (S.mes || 1) + 6 });
    if (typeof titular === "function") titular("Diario El Faro", `Arranca la obra del ${nombreParque()}`);
    const msg = `Lanzaste el ${nombreParque()}: ${costoParque()} de caja en calles, luz, gas y cerco. En seis meses empiezan a llegar empresas que quieren radicarse.`;
    log(msg, "bueno"); return { ok: true, msg, pasos: [v], tipo: "bueno" };
  };
  return typeof conCasillero === "function" ? conCasillero(1, hacer) : hacer();
}
function toggleExencionLocal() {
  const L = indLoc(), gob = S.cfg.objetivo === "gobernador";
  const hacer = () => {
    const v = typeof votarLegislatura === "function" ? votarLegislatura({ ideo: 58 }, L.exencion ? -5 : 12) : { aprobado: true };
    if (!v.aprobado) { const msg = `${gob ? "La Legislatura" : "El Concejo"} rechazó el cambio.`; log(msg, "malo"); return { ok: true, msg, pasos: [v], tipo: "malo" }; }
    L.exencion = !L.exencion;
    const msg = L.exencion ? `Las industrias nuevas no pagan ${gob ? "ingresos brutos" : "seguridad e higiene"} por un año: llegan más, pero al principio no dejan nada en la caja.` : "Terminó la exención para industrias nuevas.";
    log(msg, "info"); return { ok: true, msg, pasos: [v], tipo: "info" };
  };
  return typeof conCasillero === "function" ? conCasillero(1, hacer) : hacer();
}
function aceptarRadicacion(id) {
  const L = indLoc(), i = L.ofertas.findIndex(o => o.id === id); if (i < 0) return { ok: false, msg: "Esa empresa ya no está." };
  const o = L.ofertas.splice(i, 1)[0];
  if (S.ind.caja < o.costo) { L.ofertas.push(o); return { ok: false, msg: `Te pide ${PIDE[o.pide]} y no tenés ${o.costo} de caja.` }; }
  aplicarLocal({ caja: -o.costo, imagen: 1 });
  o.desde = S.mes || 1; L.radicadas.push(o);
  if (typeof titular === "function") titular("Diario El Faro", `Se radica: ${o.nombre.toLowerCase()} con ${Math.round(o.empleo * 1000)} puestos`);
  const msg = `Se radica ${o.nombre.toLowerCase()}. ${o.costo ? `Pusiste ${o.costo} de caja (${PIDE[o.pide]}). ` : ""}Contrata de a poco durante seis meses${o.exenta ? "; el primer año no paga tasas" : ""}.`;
  log(msg, "bueno"); return { ok: true, msg, tipo: "bueno" };
}
function rechazarRadicacion(id) {
  const L = indLoc(), i = L.ofertas.findIndex(o => o.id === id); if (i < 0) return { ok: false, msg: "Esa empresa ya no está." };
  const o = L.ofertas.splice(i, 1)[0]; const msg = `Rechazaste ${o.nombre.toLowerCase()}: se va al ${S.cfg.objetivo === "gobernador" ? "provincia vecina" : "municipio vecino"}.`.replace("al provincia", "a la provincia");
  log(msg, "info"); return { ok: true, msg };
}
// lo que el gobierno local cobra y gasta por la industria (flujo trimestral, como propios en escalas.js)
function industriaLocalFlujo() {
  if (!S.indLoc) return { propios: 0, gastos: 0 };
  const L = S.indLoc, mes = S.mes || 1;
  let propios = 0;
  for (const o of L.radicadas) { const t = mes - o.desde; if (o.exenta && t < 12) continue; propios += o.rec * Math.min(1, t / 6) * 3; }
  return { propios, gastos: L.parques.length * 0.6 };
}
function industriaLocalMes(ev) {
  const L = indLoc(), I = S.ind, mes = S.mes || 1, gob = S.cfg.objetivo === "gobernador";
  L.ofertas = L.ofertas.filter(o => o.vence >= mes);
  for (const p of L.parques) if (!p.avisado && mes >= p.listo) { p.avisado = true; ev.push({ titulo: "Inauguración", texto: `Se inaugura el ${nombreParque()}: ya hay lotes con servicios para las empresas.`, tipo: "bueno" }); I.imagen += 1.5; }
  const listos = L.parques.filter(p => mes >= p.listo).length;
  const p = 0.03 + listos * 0.08 + (L.exencion ? 0.05 : 0) + Math.max(-0.02, (I.imagen - 50) / 600) - (S.inflNacional > 5 ? 0.02 : 0);
  if (L.ofertas.length < 2 && R.rand() < p) {
    const B = R.pick(RADICACIONES[S.cfg.objetivo]);
    const pide = listos && R.rand() < 0.5 ? "terreno" : L.exencion ? "nada" : R.rand() < 0.5 ? "exencion" : "nada";
    const o = { id: "rad" + (++L.seq), nombre: B.nombre, empleo: B.empleo * (0.7 + R.rand() * 0.6), rec: B.rec, tension: B.tension || 0, pide, costo: pide === "terreno" ? (gob ? 6 : 4) : 0, exenta: pide === "exencion" || L.exencion, vence: mes + 3 };
    L.ofertas.push(o);
    ev.push({ titulo: "Una empresa quiere radicarse", texto: `${o.nombre}: ${Math.round(o.empleo * 1000)} puestos. Pide ${PIDE[o.pide]}${L.exencion && o.pide !== "exencion" ? " (y tiene la exención para industrias nuevas)" : ""}. Decidí en Finanzas antes del mes ${o.vence}.`, tipo: "bueno" });
  }
  for (const o of L.radicadas) { const t = mes - o.desde; if (t < 6) I.desempleo = R.clamp(I.desempleo - o.empleo / 6, 2, 30); if (t === 0 && o.tension) I.tension += o.tension; }
}
