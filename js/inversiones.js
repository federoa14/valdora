// =============================================================
//  VALDORA - Inversiones y llegada de capitales (Nación, provincia
//  y municipio). Se monta sobre js/empresas.js y js/industria.js.
//
//  Nación:
//   - Clima de inversión desglosado: riesgo país, seguridad jurídica,
//     tipo de cambio y cepo, impuestos, inflación, estabilidad
//     política, conflictividad, infraestructura e incentivos. Cada
//     sector lo siente distinto.
//   - Inversores por origen (Estados Unidos, Canadá, Europa, China,
//     Brasil, Asia, el Golfo, capitales locales) con afinidad según
//     el alineamiento del gobierno y los tratados firmados.
//   - Ciclo de un proyecto: anuncio → carta de intención → decisión
//     final de inversión → obra por tramos → operación. En cada paso
//     puede concretarse, demorarse o caerse.
//   - Condiciones que piden los inversores: estabilidad fiscal, libre
//     giro de divisas, infraestructura, importar bienes de capital sin
//     aranceles, licencia social. Conceder cuesta; no conceder hace
//     que se demoren o se caigan.
//   - Efectos: empleo de obra y permanente, PBI, reservas netas de
//     importaciones y giro de utilidades, impuestos, regalías a la
//     provincia y conflicto ambiental.
//   - Capitales financieros de corto plazo que entran con tasa real
//     alta y salen ante un susto; fuga, retiros y ampliaciones.
//   - Herramientas: gira de inversiones, agencia con ventanilla única,
//     tratados bilaterales de inversión (los aprueba el Congreso) y
//     el régimen de incentivo.
//  Provincia y municipio:
//   - Clima local; radicaciones con trámite, obra y apertura; grandes
//     proyectos provinciales con regalías y licencia social;
//     gestiones ante la Nación o la provincia; ventanilla única.
//  Todas las acciones devuelven { ok, msg } y son globales.
// =============================================================

// ---------- Datos ----------
const SECTORES_INV = {
  mineria: { nombre: "Minería", amb: 1, rigi: 1.6, desc: "Mira el régimen de incentivo, las retenciones y la licencia social." },
  energia: { nombre: "Energía e hidrocarburos", amb: 0.6, rigi: 1.4, desc: "Necesita estabilidad por décadas, poder exportar y caños para sacar el gas." },
  agro: { nombre: "Agro y alimentos", amb: 0.15, rigi: 0.6, desc: "Sufre las retenciones y la brecha cambiaria." },
  tecnologia: { nombre: "Tecnología", amb: 0, rigi: 0.4, desc: "Se va si no puede cobrar en dólares; viene por el talento." },
  industria: { nombre: "Industria", amb: 0.2, rigi: 0.6, desc: "Quiere mercado interno, crédito y poder importar insumos." },
  turismo: { nombre: "Turismo", amb: 0.25, rigi: 0.4, desc: "Le conviene un dólar alto y rutas o aeropuertos." },
  finanzas: { nombre: "Finanzas y servicios", amb: 0, rigi: 0.2, desc: "La primera en llegar y la primera en irse: riesgo país y brecha." },
  infraestructura: { nombre: "Infraestructura", amb: 0.35, rigi: 1.2, desc: "Puertos, caños y trenes: plazos largos y contratos que se respeten." },
};
const ORIGENES_INV = {
  norte: { nombre: "Estados Unidos", adj: "estadounidense", bloque: "norte" },
  canada: { nombre: "Canadá", adj: "canadiense", bloque: "norte" },
  europa: { nombre: "Europa", adj: "europea", bloque: "europa" },
  china: { nombre: "China", adj: "china", bloque: "china", eras: ["hoy", "2015"] },
  brasil: { nombre: "Brasil", adj: "brasileña", bloque: "region" },
  asia: { nombre: "Japón y Corea", adj: "asiática", bloque: "europa" },
  golfo: { nombre: "el Golfo", adj: "de los Emiratos", bloque: "golfo", eras: ["hoy", "2015"] },
  local: { nombre: "capitales locales", adj: "local", bloque: "local" },
};
const ORIGEN_SECTOR = {
  mineria: { canada: 3, china: 3, norte: 1.5, europa: 1, golfo: 0.6, local: 0.5 },
  energia: { norte: 3, europa: 2, china: 1.5, golfo: 1.2, local: 1.5 },
  agro: { local: 3, china: 2, brasil: 1.5, europa: 1, golfo: 0.8 },
  tecnologia: { norte: 3, europa: 1.2, asia: 1, local: 1.5 },
  industria: { brasil: 2, asia: 2, europa: 1.5, china: 1.5, norte: 1, local: 2 },
  turismo: { europa: 2.5, local: 2, norte: 1, golfo: 0.8, brasil: 1 },
  finanzas: { norte: 3, europa: 1.5, local: 1.5, golfo: 0.6 },
  infraestructura: { china: 3, europa: 1.5, norte: 1, golfo: 1, local: 1 },
};
const TIPO_EMPRESA = { mineria: "una minera", energia: "una petrolera", agro: "una agroindustrial", tecnologia: "una tecnológica", industria: "un grupo industrial", turismo: "una cadena hotelera", finanzas: "un banco", infraestructura: "un consorcio constructor" };
const PLANTILLAS_INV_V2 = [
  { sector: "Minería", clave: "mineria", nombre: "Planta de carbonato de litio en el salar", monto: [500, 1800], meses: [18, 30], empleo: 1.5, expo: 0.45, prov: "jujuy" },
  { sector: "Minería", clave: "mineria", nombre: "Mina de oro y plata en la cordillera", monto: [700, 2200], meses: [24, 36], empleo: 2, expo: 0.4, prov: "santacruz" },
  { sector: "Energía", clave: "energia", nombre: "Gasoducto troncal al norte", monto: [1500, 3500], meses: [18, 30], empleo: 3, expo: 0.15, prov: "neuquen", eras: ["hoy", "2015", "2001"] },
  { sector: "Energía", clave: "energia", nombre: "Parque solar en la Puna", monto: [250, 700], meses: [10, 18], empleo: 0.6, expo: 0.03, prov: "catamarca", eras: ["hoy", "2015"] },
  { sector: "Energía", clave: "energia", nombre: "Hidrógeno verde en la Patagonia", monto: [3000, 8000], meses: [36, 54], empleo: 4, expo: 0.25, prov: "rionegro", eras: ["hoy"] },
  { sector: "Tecnología", clave: "tecnologia", nombre: "Polo de servicios basados en el conocimiento", monto: [100, 400], meses: [6, 12], empleo: 3, expo: 0.6, prov: "caba", eras: ["hoy", "2015", "2001"] },
  { sector: "Turismo", clave: "turismo", nombre: "Hoteles y vuelos a los glaciares", monto: [200, 600], meses: [12, 24], empleo: 1.5, expo: 0.3, prov: "santacruz" },
  { sector: "Finanzas", clave: "finanzas", nombre: "Filial de un banco internacional y fintech", monto: [150, 500], meses: [6, 12], empleo: 0.8, expo: 0, prov: "caba" },
  { sector: "Infraestructura", clave: "infraestructura", nombre: "Tren de cargas y puerto de aguas profundas", monto: [1500, 4000], meses: [30, 48], empleo: 4, expo: 0.1, prov: "buenosaires" },
  { sector: "Agroindustria", clave: "agro", nombre: "Planta de leche en polvo para exportar", monto: [150, 450], meses: [10, 16], empleo: 1, expo: 0.5, prov: "santafe" },
  { sector: "Industria", clave: "industria", nombre: "Planta de baterías y autos eléctricos", monto: [600, 1600], meses: [18, 30], empleo: 2.5, expo: 0.3, prov: "cordoba", eras: ["hoy"] },
];
if (typeof PLANTILLAS_INV !== "undefined") PLANTILLAS_INV.push(...PLANTILLAS_INV_V2);
const PIDE_INV = {
  estabilidad: { nombre: "Estabilidad fiscal y regulatoria por 30 años", corto: "estabilidad fiscal", texto: "Que no le cambien impuestos ni reglas por décadas. Si lo concedés, paga menos impuestos durante la operación." },
  divisas: { nombre: "Libre giro de divisas y utilidades", corto: "libre giro de divisas", texto: "Traer y sacar dólares sin cepo. Con cepo es una excepción que la oposición llama privilegio y presiona la brecha." },
  infra: { nombre: "Obra de infraestructura a cargo del Estado", corto: "una obra del Estado", texto: "Una ruta, un caño o una línea eléctrica que la empresa no paga. Cuesta déficit por un año y medio." },
  importacion: { nombre: "Importar bienes de capital sin aranceles", corto: "importar sin aranceles", texto: "Trae las máquinas de afuera sin pagar: entran menos dólares netos durante la obra y la industria local protesta." },
  licencia: { nombre: "Licencia social: consulta y acuerdo con las comunidades", corto: "licencia social", texto: "Audiencia pública, estudio de impacto y acuerdo con las comunidades. Demora dos meses, pero baja mucho el riesgo de conflicto." },
};
const ESTADOS_INV = { carta: "Carta de intención", obra: "En obra", frenada: "Frenada", operando: "Operando", caida: "Se cayó", retirada: "Se fue del país" };
const SEGURIDAD_ERA = { hoy: 45, "2015": 35, "2001": 30, "1989": 25, "1983": 35 };
const EMPLEO_PP = 0.008; // puntos de desempleo por cada mil puestos

// ---------- Estado ----------
function capitales() {
  if (!S.capitales) S.capitales = { seguridad: SEGURIDAD_ERA[eraInv()] || 40, hechos: [], tratados: {}, agencia: null, gira: -99, golondrina: 0, flujoMes: 0, mesesMalos: 0, mesesBuenos: 0, caidas: [], conflictosMes: 0, ultimaFuga: -99, ultimoRetiro: -99, riesgoPrev: null, clima: null };
  return S.capitales;
}
function hechoSeguridad(d, txt) {
  const C = capitales(); C.seguridad = R.clamp(C.seguridad + d, 0, 100);
  C.hechos.unshift({ mes: S.mes || 1, d, txt }); if (C.hechos.length > 8) C.hechos.pop();
  if (d < 0) C.ultimoGolpe = S.mes || 1;
}
function sectorDe(o) {
  if (o.clave && SECTORES_INV[o.clave]) return o.clave;
  const s = ((o.sector || "") + " " + (o.nombre || "")).toLowerCase();
  if (/miner|litio|cobre|oro\b/.test(s)) return "mineria";
  if (/petr|gas|energ|eólic|eolic|solar|hidr[oó]geno|bioetanol/.test(s)) return "energia";
  if (/turis|hotel|esqu/.test(s)) return "turismo";
  if (/financ|banco|fintech/.test(s)) return "finanzas";
  if (/infraestr|puerto|oleoducto|tren/.test(s)) return "infraestructura";
  if (/tecno|software|datos|conocimiento|telef/.test(s)) return "tecnologia";
  if (/agro|frigor|aliment|biocomb|biodi|molienda|leche|carne|bodega/.test(s)) return "agro";
  return "industria";
}
function origenDeTexto(t) {
  t = (t || "").toLowerCase();
  if (/estadounidense|del norte/.test(t)) return "norte"; if (/canad/.test(t)) return "canada"; if (/chin/.test(t)) return "china";
  if (/europe|español|alem|franc|ital/.test(t)) return "europa"; if (/brasil/.test(t)) return "brasil"; if (/corean|asi[aá]tic|japon|india/.test(t)) return "asia";
  if (/golfo|emirat|árabe|arabe/.test(t)) return "golfo"; return "local";
}
function eraInv() { return (S && S.cfg && S.cfg.era) || "hoy"; }
function origenDisponible(k) { const O = ORIGENES_INV[k]; return O && (!O.eras || O.eras.includes(eraInv())); }
function afinidadOrigen(k) {
  const O = ORIGENES_INV[k], C = capitales(), al = S.alineamiento || "neutral";
  let f = 1;
  if (al === "norte") f *= O.bloque === "norte" ? 1.6 : O.bloque === "china" ? 0.45 : 1;
  if (al === "este") f *= O.bloque === "china" ? 1.8 : O.bloque === "norte" ? 0.6 : 1;
  if (C.tratados[O.bloque]) f *= 1.6;
  return f;
}
function elegirOrigen(clave) {
  const pesos = Object.entries(ORIGEN_SECTOR[clave] || { local: 1 }).filter(([k]) => origenDisponible(k)).map(([k, w]) => [k, w * afinidadOrigen(k)]);
  let x = R.rand() * pesos.reduce((a, p) => a + p[1], 0);
  for (const [k, w] of pesos) { x -= w; if (x <= 0) return k; }
  return pesos.length ? pesos[0][0] : "local";
}
const mayus = t => t ? t[0].toUpperCase() + t.slice(1) : t;

// ---------- Clima de inversión (Nación) ----------
function climaDesglose() {
  const E = S.eco || (typeof eco === "function" ? eco() : {}), C = capitales(), I = S.ind, R0 = typeof rumbo === "function" ? rumbo() : { congruencia: 50, direccion: 0 };
  const Inv = inversiones(), F = [];
  const add = (id, nombre, v, texto) => F.push({ id, nombre, v: Math.round(v * 10) / 10, texto });
  const riesgo = E.riesgo || 600;
  add("riesgo", "Riesgo país", E.default ? -35 : R.clamp(-(riesgo - 700) / 22, -25, 12), E.default ? "En default: nadie presta ni invierte a largo plazo." : `${Math.round(riesgo)} puntos. ${riesgo < 600 ? "El crédito es barato: los proyectos cierran." : riesgo > 1200 ? "Financiarse cuesta una fortuna." : "Caro, pero se puede."}`);
  add("seguridad", "Seguridad jurídica", (C.seguridad - 50) * 0.45, `${Math.round(C.seguridad)}/100. ${C.hechos[0] ? "Último hecho: " + C.hechos[0].txt + "." : "Respetar contratos y reglas la sube; cambiarlas de golpe la baja."}`);
  const brecha = E.brecha || 0, cepo = E.regimen === "cepo";
  add("cambio", "Tipo de cambio y cepo", -brecha * 0.35 - (cepo ? 12 : 0), cepo ? `Cepo con brecha de ${Math.round(brecha)}%: no pueden girar utilidades ni saben a qué dólar invierten.` : brecha > 15 ? `Brecha de ${Math.round(brecha)}%: dudan a qué dólar entrar.` : "Sin cepo y con brecha baja: entran y salen sin trabas.");
  const soc = typeof nivelImp === "function" && S.impNac ? nivelImp("sociedades") : 0;
  add("impuestos", "Impuestos", -soc * 3 - Math.max(0, S.impuestos || 0) * 1.2 - Math.max(0, (E.ret || 0) - 20) * 0.15, `${soc > 0 ? "Ganancias de las empresas alta. " : soc < 0 ? "Ganancias de las empresas baja. " : ""}${(E.ret || 0) > 20 ? `Retenciones del ${Math.round(E.ret)}%. ` : ""}${(S.impuestos || 0) > 0 ? "Presión impositiva por encima de la heredada." : "Presión impositiva como la heredada."}`);
  const infl = I.inflacion;
  add("inflacion", "Inflación", -Math.max(0, infl - 2) * 2.2, `${fmt(infl, 1)}% mensual. ${infl > 6 ? "Imposible planificar costos." : infl > 3 ? "Complica los números de cualquier proyecto." : "Se puede planificar."}`);
  const estab = (I.legitimidad - 50) * 0.15 + (R0.direccion > 0 ? (R0.congruencia - 50) * 0.3 : (R0.congruencia - 50) * 0.1) + (R0.premioOrden || 0) * 12 - (S.indec && S.indec.intervenido ? 8 : 0);
  add("politica", "Estabilidad política", estab, `${R0.congruencia >= 65 ? "Rumbo claro" : R0.congruencia < 45 ? "Volantazos" : "Rumbo a medias"}, legitimidad ${Math.round(I.legitimidad)}.${S.indec && S.indec.intervenido ? " Las estadísticas intervenidas espantan." : ""}`);
  add("conflicto", "Conflictividad", -Math.max(0, I.tension - 45) * 0.35 - (C.conflictosMes || 0) * 2, `Tensión social ${Math.round(I.tension)}.${C.conflictosMes ? ` ${C.conflictosMes} ${C.conflictosMes === 1 ? "conflicto" : "conflictos"} en proyectos de inversión.` : ""}`);
  const polos = S.industria && S.industria.polos ? S.industria.polos.filter(p => p.estado === "operando").length : 0, pinf = (S.presupuesto && S.presupuesto.infra) || 0;
  add("infra", "Infraestructura", R.clamp(pinf / 10 + polos * 1.5, -6, 8), `${polos ? polos + " polos industriales funcionando. " : ""}${pinf > 0 ? "Más presupuesto de obra pública." : pinf < 0 ? "Obra pública recortada: faltan rutas y energía." : "Rutas, puertos y energía como estaban."}`);
  const tratados = Object.keys(C.tratados).length, fondo = typeof prestamoActivo === "function" && prestamoActivo("fondo") && prestamoActivo("fondo").estado === "vigente";
  add("incentivos", "Incentivos", (Inv.rigi ? 10 : 0) + (C.agencia ? 3 : 0) + Math.min(6, tratados * 2) + (fondo ? 4 : 0), [Inv.rigi ? "Régimen de incentivo vigente" : "Sin régimen de incentivo", C.agencia ? "agencia con ventanilla única" : "", tratados ? `${tratados} ${tratados === 1 ? "tratado" : "tratados"} de inversión` : "", fondo ? "acuerdo con el Fondo" : ""].filter(Boolean).join(", ") + ".");
  return { total: Math.round(R.clamp(50 + F.reduce((a, f) => a + f.v, 0), 0, 100)), factores: F };
}
function climaSector(clave, base) {
  const c = base != null ? base : climaInversion(), E = S.eco || {}, Inv = inversiones(), Sx = SECTORES_INV[clave] || SECTORES_INV.industria;
  let v = c;
  if (Inv.rigi) v += (Sx.rigi - 1) * 8;
  if (clave === "mineria" || clave === "energia") v -= Math.max(0, (S.ind.tension || 0) - 55) * 0.2;
  if (clave === "agro") v -= Math.max(0, (E.ret || 0) - 15) * 0.4;
  if (clave === "finanzas") v -= Math.max(0, (E.riesgo || 600) - 800) / 40 + (E.brecha || 0) * 0.3;
  if (clave === "tecnologia") v -= (E.brecha || 0) * 0.3;
  if (clave === "industria" && (S.ind.crecimiento || 0) > 2) v += 4;
  return Math.round(R.clamp(v, 0, 100));
}
climaInversion = function () { if (!S || !S.ind) return 50; return climaDesglose().total; };

// ---------- Ofertas: anuncios con condiciones ----------
nuevaOferta = function (pl, propia) {
  const I = inversiones(), clave = pl.clave || sectorDe(pl), k = escalaUSD() * (I.rigi ? 1.3 : 1);
  const monto = Math.max(50, Math.round((pl.monto[0] + R.rand() * (pl.monto[1] - pl.monto[0])) * k / 50) * 50);
  const fijo = propia || (pl.origen && !pl.clave);
  const origenK = propia ? "local" : fijo ? origenDeTexto(pl.origen) : elegirOrigen(clave);
  const origen = fijo ? pl.origen : `${TIPO_EMPRESA[clave]} ${ORIGENES_INV[origenK].adj}`;
  const o = { id: "inv" + (++I.seq), nombre: pl.nombre, sector: pl.sector, clave, origen, origenK, monto, meses: Math.round(pl.meses[0] + R.rand() * (pl.meses[1] - pl.meses[0])),
    empleo: pl.empleo * monto / (pl.monto[1] * escalaUSD()), expo: pl.expo, prov: pl.prov, propia: !!propia, vence: (S.mes || 1) + 3, pide: propia ? [] : pedidosPara(clave, monto) };
  I.ofertas.push(o); return o;
};
function pedidosPara(clave, monto) {
  const E = S.eco || {}, I = inversiones(), Sx = SECTORES_INV[clave], grande = monto >= 900 * escalaUSD(), out = [];
  if (!I.rigi && grande && R.rand() < 0.75) out.push("estabilidad");
  if ((E.regimen === "cepo" || (E.brecha || 0) > 20) && R.rand() < 0.8) out.push("divisas");
  if (["mineria", "energia", "infraestructura", "turismo"].includes(clave) && R.rand() < 0.45) out.push("infra");
  if (["industria", "tecnologia", "energia"].includes(clave) && R.rand() < 0.35) out.push("importacion");
  if (Sx.amb >= 0.5 && R.rand() < 0.6) out.push("licencia");
  return out.slice(0, 3);
}
function costoInfra(o) { return R.clamp(o.monto / (pbiUSD() * 1000) * 100 * 0.25, 0.02, 0.15); }
previewInversion = function (id) {
  const Inv = inversiones(), o = Inv.ofertas.find(x => x.id === id) || Inv.proyectos.find(x => x.id === id); if (!o) return null;
  const cond = o.concedido || o.pide || [];
  const anual = o.monto / o.meses * 12, pbi = pbiUSD() * 1000, imp = cond.includes("importacion") ? 0.55 : 0.4;
  const expoAnual = o.monto * (o.expo || 0), tasa = (Inv.rigi || cond.includes("estabilidad")) ? 0.08 : 0.16;
  const empObra = o.empleo * 1.2, empPerm = o.empleo * 1.6 * (o.compreLocal ? 1.3 : 1);
  return { reservasMes: Math.round(o.monto / o.meses * (1 - imp)), crecimiento: anual / pbi * 100 * 0.8, empleo: empPerm, expoAnual: Math.round(expoAnual), deficit: -expoAnual * tasa / pbi * 100 - (o.propia ? 0.03 : 0),
    texto: `Primero firma una carta de intención; la decisión final llega en unos meses si el clima acompaña. En obra (${o.meses} meses): entran netos unos US$ ${nUSD(Math.round(o.monto / o.meses * (1 - imp)))} M por mes (el resto se va en máquinas importadas), suma ${fmt(anual / pbi * 100 * 0.8, 2)} puntos al crecimiento y emplea ${fmt(empObra, 1)} mil obreros. Operando: ${fmt(empPerm, 1)} mil puestos con los indirectos, exporta US$ ${nUSD(Math.round(expoAnual))} M por año y deja ${fmt(expoAnual * tasa / pbi * 100, 2)} puntos del PBI en impuestos y regalías.` };
};
function chanceContra(o, compre) {
  const cs = climaSector(o.clave || sectorDe(o)), n = (o.pide || []).length;
  return R.clamp(0.3 + (cs - 50) / 90 - n * 0.08 + (n === 0 ? 0.35 : 0) - (compre ? 0.12 : 0), 0.05, 0.95);
}
function firmarCarta(o, modo) {
  const Inv = inversiones(), C = capitales(), mes = S.mes || 1;
  o.modo = modo; o.concedido = modo === "conceder" ? (o.pide || []).slice() : [];
  o.compreLocal = modo === "compreLocal";
  o.desde = mes; o.desembolsado = 0; o.estado = "carta"; o.demoras = 0; o.efEmpleo = 0; o.atrapadas = 0;
  o.fidEn = mes + 2 + Math.floor(R.rand() * 3) + (o.concedido.includes("licencia") ? 2 : 0) - (C.agencia ? 1 : 0);
  Inv.proyectos.push(o);
  const notas = [];
  if (o.concedido.includes("estabilidad")) { notas.push("estabilidad fiscal por contrato"); titular("Página Sur", `${mayus(o.origen)} no pagará nuevos impuestos por 30 años`); }
  if (o.concedido.includes("divisas") && S.eco && S.eco.regimen === "cepo") { S.eco.brecha += 1.5; aplicarEfectos({ imagen: -0.5 }); notas.push("excepción al cepo"); titular("Radio Pampa", "Cepo para todos, menos para las multinacionales"); }
  if (o.concedido.includes("infra")) { const c = costoInfra(o); fiscalTemporal(c, 18, `obra para ${o.nombre.toLowerCase()}`); notas.push(`obra del Estado (${fmt(c, 2)} pp del PBI por año y medio)`); }
  if (o.concedido.includes("importacion")) { if (typeof moverActor === "function") moverActor("industria", -2); notas.push("importación sin aranceles"); }
  if (o.concedido.includes("licencia")) notas.push("audiencia pública y acuerdo con las comunidades");
  if (o.compreLocal) { if (typeof moverActor === "function") { moverActor("industria", 2); moverActor("cgt", 2); } notas.push("compre local y empleo local"); }
  aplicarEfectos({ imagen: 0.8 * R.clamp(o.monto / (2000 * escalaUSD()), 0.3, 2) });
  registrarRumbo(0.4, 0.6, `firmaste la carta de intención de ${o.nombre}`);
  titular("Canal Federal Noticias", `Anuncio: ${o.nombre} (US$ ${nUSD(o.monto)} M)`);
  if (S.gobernadores && S.gobernadores[o.prov]) S.gobernadores[o.prov].relacion = R.clamp(S.gobernadores[o.prov].relacion + 3, -100, 100);
  return notas;
}
function decidirInversion(id, modo) {
  const Inv = inversiones(), i = Inv.ofertas.findIndex(x => x.id === id); if (i < 0) return { ok: false, msg: "Esa oferta ya no está." };
  const o = Inv.ofertas[i];
  if (modo !== "conceder" && R.rand() > chanceContra(o, modo === "compreLocal")) {
    Inv.ofertas.splice(i, 1); capitales().caidas.unshift({ mes: S.mes || 1, nombre: o.nombre, motivo: "no aceptó la contrapropuesta" });
    const msg = `${mayus(o.origen)} no aceptó tu contrapropuesta y se lleva ${o.nombre.toLowerCase()} a otro país.`;
    titular("Diario El Faro", `Se fue: ${o.nombre.toLowerCase()} eligió otro país`); log(msg, "malo"); return { ok: true, msg, tipo: "malo" };
  }
  Inv.ofertas.splice(i, 1);
  const notas = firmarCarta(o, modo);
  const msg = `Firmaste la carta de intención de ${o.nombre}, de ${o.origen}, por US$ ${nUSD(o.monto)} M${notas.length ? ` (${notas.join("; ")})` : ""}. Es un anuncio: la plata llega cuando la empresa tome la decisión final, en unos meses.${modo !== "conceder" && (o.pide || []).length ? " Como no le diste todo lo que pedía, puede demorarse o caerse." : ""}`;
  log(msg, "bueno"); return { ok: true, msg, tipo: "bueno" };
}
aceptarInversion = function (id) { return decidirInversion(id, "conceder"); };
function previewDecision(id, modo) {
  const o = inversiones().ofertas.find(x => x.id === id); if (!o) return null;
  const nota = modo === "conceder" ? ((o.pide || []).length ? `Le das todo: ${o.pide.map(k => PIDE_INV[k].nombre.toLowerCase()).join("; ")}. Firma seguro y es difícil que se caiga.` : "No pide nada especial: firma seguro.")
    : `Chance de que acepte: ${Math.round(chanceContra(o, modo === "compreLocal") * 100)}%. ${modo === "compreLocal" ? "Exigís proveedores y trabajadores locales: más empleo y apoyo de la industria y los gremios si acepta." : "No concedés nada."} Si firma sin lo que pedía, es más fácil que se demore o se caiga.`;
  return { ...previewInversion(id), nota };
}

// ---------- Herramientas del gobierno ----------
function plantillasEra() { return PLANTILLAS_INV.filter(p => !p.eras || p.eras.includes(eraInv())); }
function giraInversiones() {
  const C = capitales(), mes = S.mes || 1;
  if (mes - C.gira < 6) return { ok: false, msg: `Ya hiciste una gira en el mes ${C.gira}: los inversores esperan resultados antes de recibirte otra vez.` };
  return conCasillero(1, () => {
    C.gira = mes;
    const clima = climaInversion(), n = clima >= 55 ? 2 : clima >= 25 ? 1 : 0, nuevas = [];
    for (let k = 0; k < n && inversiones().ofertas.length < 5; k++) nuevas.push(nuevaOferta(R.pick(plantillasEra())));
    if (S.ind.tension > 65) { aplicarEfectos({ imagen: -1 }); titular("Página Sur", "El presidente vende el país en el exterior mientras la calle arde"); }
    else titular("Diario El Faro", "Gira presidencial: reuniones con fondos y empresas en el foro internacional");
    const msg = nuevas.length ? `Gira por el foro internacional: ${nuevas.map(o => `${o.origen} ofrece ${o.nombre.toLowerCase()}`).join("; ")}. Está en Inversiones.` : `Gira por el foro internacional: te escucharon con atención, pero con este clima (${clima}/100) nadie firma nada. "Primero ordenen la casa".`;
    log(msg, nuevas.length ? "bueno" : "info"); return { ok: true, msg, tipo: nuevas.length ? "bueno" : "info" };
  });
}
function crearAgencia() {
  const C = capitales(); if (C.agencia) return { ok: false, msg: "La agencia de inversiones ya funciona." };
  return conCasillero(1, () => {
    C.agencia = S.mes || 1; fiscalTemporal(0.01, 48, "agencia de inversiones"); hechoSeguridad(3, "ventanilla única para inversores");
    titular("Canal Federal Noticias", "Nace la agencia de inversiones: un solo trámite para radicarse");
    const msg = "Creaste la agencia de promoción de inversiones con ventanilla única: un solo expediente, plazos fijos y alguien que atiende al inversor. Las decisiones finales llegan un mes antes y mejora el clima.";
    log(msg, "bueno"); return { ok: true, msg, tipo: "bueno" };
  });
}
const TRATADOS_INV = {
  norte: { nombre: "Estados Unidos y Canadá", ideo: 66 },
  europa: { nombre: "la Unión Europea", ideo: 58 },
  china: { nombre: "China", ideo: 44, eras: ["hoy", "2015"] },
  golfo: { nombre: "los Emiratos", ideo: 60, eras: ["hoy", "2015"] },
};
function firmarTratadoInv(bloque) {
  const T = TRATADOS_INV[bloque], C = capitales(); if (!T) return { ok: false, msg: "Tratado desconocido." };
  if (T.eras && !T.eras.includes(eraInv())) return { ok: false, msg: "En esta época no hay con quién firmarlo." };
  if (C.tratados[bloque]) return { ok: false, msg: "Ese tratado ya está vigente." };
  return conCasillero(1, () => {
    // los tratados internacionales los aprueba el Congreso
    const pasos = [];
    if (typeof votarCamara === "function" && S.dip) {
      for (const cam of ["sen", "dip"]) {
        const v = votarCamara(cam, { ideo: T.ideo }); pasos.push(v);
        if (!v.aprobado) { const m = `${cam === "sen" ? "El Senado" : "Diputados"} rechazó el tratado de inversiones con ${T.nombre}.`; log(m, "malo"); return { ok: true, msg: m, pasos, tipo: "malo" }; }
      }
    }
    C.tratados[bloque] = S.mes || 1; hechoSeguridad(4, `tratado de inversiones con ${T.nombre}`);
    if (bloque === "china" && typeof moverActor === "function") moverActor("norte", -6);
    if (bloque === "norte" && typeof moverActor === "function") moverActor("norte", 4);
    titular("Página Sur", `El tratado con ${T.nombre} lleva los juicios contra el Estado a tribunales internacionales`);
    const msg = `El Congreso aprobó el tratado bilateral de inversiones con ${T.nombre}: más ofertas de ese origen y mejor seguridad jurídica. A cambio, si cambiás las reglas te pueden demandar en tribunales internacionales.`;
    log(msg, "aviso"); return { ok: true, msg, pasos, tipo: "aviso" };
  });
}
toggleRIGI = (orig => function () {
  const I = inversiones(), antes = I.rigi, r = orig();
  if (antes && !I.rigi) {
    const vivos = I.proyectos.filter(o => ["carta", "obra", "operando", "frenada"].includes(o.estado)).length;
    hechoSeguridad(vivos ? -18 : -8, "derogaste el régimen de incentivo");
    if (vivos && Object.keys(capitales().tratados).length) titular("Diario El Faro", "Las empresas del régimen de incentivo preparan demandas en tribunales internacionales");
  } else if (!antes && I.rigi) hechoSeguridad(6, "régimen de incentivo por ley");
  return r;
})(toggleRIGI);
(() => {
  const marcar = (nombre, f) => { if (typeof globalThis[nombre] !== "function") return; const orig = globalThis[nombre]; globalThis[nombre] = function (...a) { const r = orig.apply(this, a); try { if (r && r.ok !== false && S.fase === "gobierno") f(a, r); } catch (e) { /* */ } return r; }; };
  marcar("declararDefault", () => hechoSeguridad(-20, "default de la deuda"));
  marcar("cambiarRegimen", a => { if (a[0] === "cepo") hechoSeguridad(-8, "cepo cambiario"); });
  marcar("intervenirEstadisticas", () => hechoSeguridad(-6, "intervención de las estadísticas"));
  marcar("normalizarEstadisticas", () => hechoSeguridad(4, "estadísticas creíbles otra vez"));
  marcar("cambiarImpuesto", a => { if (a[0] === "sociedades" && a[1] > 0) hechoSeguridad(-3, "suba de Ganancias a las empresas"); });
  marcar("accionEmpresa", a => { if (a[1] === "privatizar") hechoSeguridad(2, "privatización"); });
})();

// ---------- Paso mensual (Nación) ----------
function pasoCapitales(eventos) {
  const Inv = inversiones(), C = capitales(), mes = S.mes || 1, K = S.escalaRes || 1, clima = climaDesglose().total, E = S.eco || {};
  C.clima = clima; C.mesesMalos = clima < 25 ? C.mesesMalos + 1 : 0; C.mesesBuenos = clima >= 65 ? C.mesesBuenos + 1 : 0;
  if (mes - (C.ultimoGolpe || -99) > 12 && C.seguridad < 60) C.seguridad = Math.min(60, C.seguridad + 0.25);
  Inv.ofertas = Inv.ofertas.filter(o => { if (o.vence < mes) { log(`Se cayó la oferta: ${o.nombre}. La empresa eligió otro país.`, "info"); C.caidas.unshift({ mes, nombre: o.nombre, motivo: "nadie la contestó a tiempo" }); return false; } return true; });
  if (Inv.ofertas.length < 3 && R.rand() < 0.05 + clima / 280 + (Inv.rigi ? 0.1 : 0) + (C.agencia ? 0.03 : 0) + (C.mesesBuenos >= 6 ? 0.06 : 0)) {
    const o = nuevaOferta(R.pick(plantillasEra()));
    eventos.push({ titulo: "Oferta de inversión", texto: `${mayus(o.origen)} ofrece ${o.nombre.toLowerCase()} por US$ ${nUSD(o.monto)} M${o.pide.length ? ` y pide ${o.pide.map(p => PIDE_INV[p].corto).join(", ")}` : ""}. Decidí en Empresas e inversiones antes del mes ${o.vence}.`, tipo: "bueno" });
  }
  // la promoción por industria y los polos traen anuncios de su sector
  if (typeof sectoresAtrayentes === "function" && Inv.ofertas.length < 3) {
    const at = sectoresAtrayentes(), sect = Object.keys(at), peso = sect.reduce((a, k) => a + at[k], 0);
    if (sect.length && R.rand() < Math.min(0.35, 0.03 * peso * (0.4 + clima / 100))) {
      let x = R.rand() * peso, sec = sect[0]; for (const k of sect) { x -= at[k]; if (x <= 0) { sec = k; break; } }
      const pl = PLANTILLAS_INV.filter(p => p.sector === sec);
      if (pl.length) { const o = nuevaOferta(R.pick(pl)); eventos.push({ titulo: "Oferta de inversión", texto: `Atraída por la promoción y los polos: ${o.origen} ofrece ${o.nombre.toLowerCase()} por US$ ${nUSD(o.monto)} M. Decidí en Empresas e inversiones antes del mes ${o.vence}.`, tipo: "bueno" }); }
    }
  }
  const ef = { reservas: 0, crecimiento: 0, desempleo: 0, deficit: 0, tension: 0, imagen: 0 };
  const pbi = pbiUSD() * 1000, cepo = E.regimen === "cepo";
  let conflictos = 0;
  const empleoHacia = (o, meta, vel) => { const d = (meta - (o.efEmpleo || 0)) * vel; o.efEmpleo = (o.efEmpleo || 0) + d; ef.desempleo -= d * EMPLEO_PP; };
  for (const o of Inv.proyectos.slice()) {
    if (!o.clave) o.clave = sectorDe(o);
    if (o.efEmpleo == null) o.efEmpleo = 0;
    if (!o.concedido) o.concedido = [];
    if (o.atrapadas == null) o.atrapadas = 0;
    const cs = climaSector(o.clave, clima), Sx = SECTORES_INV[o.clave], faltan = (o.pide || []).filter(p => !o.concedido.includes(p)).length;
    if (o.conflicto) {
      conflictos++; ef.tension += 3; ef.imagen -= 0.4;
      if (mes >= o.conflicto.hasta) {
        if (!o.conflicto.dialogo && R.rand() < 0.25) { o.estado = "caida"; o.conflicto = null; C.caidas.unshift({ mes, nombre: o.nombre, motivo: "un juez la suspendió por el amparo ambiental" }); eventos.push({ titulo: "Un juez frena un proyecto", texto: `Un juez federal hizo lugar al amparo ambiental y suspendió ${o.nombre.toLowerCase()}. ${mayus(o.origen)} se retira.`, tipo: "malo" }); aplicarEfectos({ imagen: -1 }); continue; }
        eventos.push({ titulo: "Se levanta el conflicto", texto: `${o.conflicto.dialogo ? "La mesa de diálogo dio resultado" : "La protesta se fue apagando"}: sigue ${o.nombre.toLowerCase()}.`, tipo: "info" });
        o.conflicto = null; if (o.estado === "frenada") o.estado = o.desembolsado > 0 ? "obra" : "carta";
      } else continue;
    } else if ((o.estado === "obra" || o.estado === "carta") && Sx.amb > 0) {
      const gob = S.gobernadores && S.gobernadores[o.prov], p = Sx.amb * 0.022 * (o.concedido.includes("licencia") ? 0.3 : 1) * (gob && gob.relacion < 0 ? 1.4 : 1) * (S.ind.tension > 60 ? 1.3 : 1);
      if (R.rand() < p) {
        const tipos = o.clave === "mineria" ? ["Vecinos autoconvocados cortan la ruta a la mina", "Comunidades originarias denuncian que no fueron consultadas", "Ambientalistas presentan un amparo por el agua"] : ["Vecinos y ambientalistas cortan el acceso a la obra", "Un amparo ambiental pide frenar la obra", "Productores de la zona denuncian daños en el agua"];
        o.conflicto = { desde: mes, hasta: mes + 3 + Math.floor(R.rand() * 4), txt: R.pick(tipos), dialogo: false };
        if (o.estado === "obra") o.estado = "frenada";
        eventos.push({ titulo: "Conflicto en un proyecto de inversión", texto: `${o.conflicto.txt}: ${o.nombre.toLowerCase()} queda en suspenso. Podés abrir una mesa de diálogo, desalojar o suspender el proyecto (Empresas e inversiones).`, tipo: "malo" });
        titular("Página Sur", o.conflicto.txt); conflictos++;
        continue;
      }
    }
    if (o.estado === "carta") {
      if (mes < o.fidEn) continue;
      const pFid = R.clamp(0.4 + (cs - 50) / 110 - faltan * 0.09 + (o.propia ? 0.3 : 0), 0.05, 0.95);
      const pCae = R.clamp((35 - cs) / 110 + faltan * 0.04 + (o.demoras >= 3 ? 0.08 : 0) + (cepo && (o.pide || []).includes("divisas") && !o.concedido.includes("divisas") ? 0.12 : 0), 0, 0.6);
      const x = R.rand();
      if (x < pFid) {
        o.estado = "obra"; o.inicioObra = mes;
        eventos.push({ titulo: "Decisión final de inversión", texto: `${mayus(o.origen)} confirmó ${o.nombre.toLowerCase()}: empiezan a llegar los US$ ${nUSD(o.monto)} M en tramos durante ${o.meses} meses.`, tipo: "bueno" });
        titular("Diario El Faro", `Confirmado: arranca ${o.nombre.toLowerCase()}`);
        if (S.gobernadores && S.gobernadores[o.prov]) S.gobernadores[o.prov].relacion = R.clamp(S.gobernadores[o.prov].relacion + 4, -100, 100);
      } else if (x < pFid + pCae) {
        o.estado = "caida"; C.caidas.unshift({ mes, nombre: o.nombre, motivo: cs < 35 ? "no están dadas las condiciones" : faltan ? "no le dieron lo que pedía" : "cambió de planes" });
        aplicarEfectos({ imagen: -1.2 * R.clamp(o.monto / (2000 * escalaUSD()), 0.3, 2) });
        eventos.push({ titulo: "Se cayó un anuncio", texto: `${mayus(o.origen)} desistió de ${o.nombre.toLowerCase()}: ${cs < 35 ? "\"no están dadas las condiciones\"" : faltan ? "sin lo que pidió no le cierran los números" : "reasignó la plata a otro país"}. La oposición habla de "anuncios que nunca llegan".`, tipo: "malo" });
        titular("Página Sur", `El anuncio que nunca llegó: se cae ${o.nombre.toLowerCase()}`);
      } else {
        o.demoras++; o.fidEn = mes + 1 + Math.floor(R.rand() * 2);
        if (o.demoras === 1) eventos.push({ titulo: "Se demora una inversión", texto: `${mayus(o.origen)} posterga la decisión final sobre ${o.nombre.toLowerCase()}: "esperamos señales". Clima del sector: ${cs}/100.`, tipo: "info" });
      }
      continue;
    }
    if (o.estado === "obra") {
      const imp = o.concedido.includes("importacion") ? 0.55 : 0.4, d = Math.min(o.monto - o.desembolsado, o.monto / o.meses);
      o.desembolsado += d;
      ef.reservas += d * (1 - imp); ef.crecimiento += (o.monto / o.meses * 12) / pbi * 100 * 0.8 * 0.6;
      empleoHacia(o, o.empleo * 1.2, 0.25);
      if (cs < 25 && R.rand() < 0.04) { o.estado = "frenada"; eventos.push({ titulo: "Se frena una inversión", texto: `${mayus(o.origen)} frena ${o.nombre.toLowerCase()}: "no están dadas las condiciones".`, tipo: "malo" }); }
      else if (o.desembolsado >= o.monto - 0.5) {
        o.estado = "operando"; o.opDesde = mes;
        const p = previewInversion(o.id);
        eventos.push({ titulo: "Inauguración", texto: `Empieza a operar ${o.nombre.toLowerCase()}: exporta US$ ${nUSD(p.expoAnual)} M por año, emplea ${fmt(p.empleo, 1)} mil personas con los indirectos y deja impuestos y regalías.`, tipo: "bueno" });
        aplicarEfectos({ imagen: 1 });
        if (o.propia && typeof empresas === "function") empresas().energia.produccion += 10;
        if (typeof registrarHito === "function") registrarHito({ tipo: "obra", txt: `Inauguró ${o.nombre.toLowerCase()}`, peso: 1, valor: 1.5, mult: "obras" });
      }
      continue;
    }
    if (o.estado === "frenada") { empleoHacia(o, o.efEmpleo * 0.5, 0.3); if (cs > 45 && R.rand() < 0.15) o.estado = o.desembolsado > 0 ? "obra" : "carta"; continue; }
    if (o.estado === "operando") {
      const p = previewInversion(o.id), util = o.monto * 0.07 / 12;
      if (o.opDesde == null) o.opDesde = mes;
      empleoHacia(o, p.empleo, 0.12);
      ef.reservas += p.expoAnual / 12; ef.deficit += p.deficit; ef.crecimiento += p.crecimiento * 0.25;
      // giro de utilidades: con cepo quedan atrapadas y crece el reclamo
      if (cepo && !o.concedido.includes("divisas")) {
        o.atrapadas += util;
        if (o.atrapadas > o.monto * 0.07 && !o.reclamo) { o.reclamo = mes; hechoSeguridad(-2, `utilidades atrapadas de ${o.nombre.toLowerCase()}`); eventos.push({ titulo: "Utilidades atrapadas", texto: `${mayus(o.origen)} no puede girar sus ganancias por el cepo y amenaza con ir a tribunales internacionales. Las demás toman nota.`, tipo: "malo" }); }
      } else {
        ef.reservas -= util * 0.6;
        if (o.atrapadas > 0) { const sale = Math.min(o.atrapadas, util * 3); o.atrapadas -= sale; ef.reservas -= sale; }
      }
      if (mes - o.opDesde >= 6 && mes % 6 === 0 && S.gobernadores && S.gobernadores[o.prov]) S.gobernadores[o.prov].relacion = R.clamp(S.gobernadores[o.prov].relacion + 1, -100, 100);
      if (cs >= 65 && mes - o.opDesde >= 12 && !o.amplio && R.rand() < 0.02) {
        o.amplio = true;
        const base = o.monto / escalaUSD();
        const n = nuevaOferta({ nombre: `Ampliación: ${o.nombre}`, sector: o.sector, clave: o.clave, origen: o.origen, monto: [base * 0.3, base * 0.5], meses: [10, 18], empleo: o.empleo * 0.4, expo: o.expo, prov: o.prov });
        n.origen = o.origen; n.pide = []; Inv.ofertas.splice(Inv.ofertas.indexOf(n), 1); firmarCarta(n, "conceder"); n.fidEn = mes + 1;
        eventos.push({ titulo: "Amplía una inversión", texto: `${mayus(o.origen)} anuncia la ampliación de ${o.nombre.toLowerCase()} por US$ ${nUSD(n.monto)} M: le fue bien y redobla.`, tipo: "bueno" });
      } else if (C.mesesMalos >= 6 && R.rand() < 0.02) {
        o.estado = "retirada"; o.retiro = mes;
        eventos.push({ titulo: "Una empresa se va del país", texto: `${mayus(o.origen)} vende ${o.nombre.toLowerCase()} y se va: "no hay condiciones para operar". Se pierden puestos y exportaciones.`, tipo: "malo" });
        titular("Diario El Faro", `Otra que se va: ${o.origen} deja el país`);
      }
      continue;
    }
    if ((o.estado === "retirada" || o.estado === "caida") && o.efEmpleo > 0.01) empleoHacia(o, 0, 0.35);
  }
  C.conflictosMes = conflictos;
  const muertos = Inv.proyectos.filter(o => (o.estado === "caida" || o.estado === "retirada") && (o.efEmpleo || 0) <= 0.01);
  if (muertos.length > 6) { const sacar = muertos.slice(0, muertos.length - 6); Inv.proyectos = Inv.proyectos.filter(o => !sacar.includes(o)); }
  if (C.caidas.length > 8) C.caidas.length = 8;
  // multinacionales que ya estaban: con clima pésimo sostenido, alguna se va
  if (C.mesesMalos >= 6 && mes - C.ultimoRetiro >= 6 && R.rand() < 0.08) {
    C.ultimoRetiro = mes; ef.desempleo += 0.06; ef.imagen -= 0.5;
    const quien = R.pick(["una fábrica de neumáticos", "una cadena de supermercados extranjera", "una aerolínea de bajo costo", "una automotriz europea", "una farmacéutica", "una plataforma de comercio electrónico"]);
    eventos.push({ titulo: "Retiro de una multinacional", texto: `Se va del país ${quien}: cierra, despide y vende sus activos a un grupo local. "La seguridad jurídica y el cepo hacen imposible operar".`, tipo: "malo" });
    titular("Diario El Faro", `Se va ${quien}: otra señal de alarma`);
  }
  // capitales financieros de corto plazo
  const tReal = typeof tasaReal === "function" ? tasaReal() : 0, riesgo = E.riesgo || 600, salto = C.riesgoPrev != null ? riesgo - C.riesgoPrev : 0;
  const meta = cepo || E.default ? 0 : 5000 * escalaUSD() * R.clamp((tReal - 3) / 20, 0, 1) * R.clamp((1500 - riesgo) / 900, 0, 1) * (S.ind.tension > 75 ? 0.3 : 1);
  const susto = salto > 150 || (S.ind.tension > 75 && R.rand() < 0.2) || (E.brecha || 0) > 30;
  const prev = C.golondrina; C.golondrina += (meta - C.golondrina) * (susto ? 0.55 : meta > C.golondrina ? 0.12 : 0.2);
  C.flujoMes = C.golondrina - prev; ef.reservas += C.flujoMes;
  if (C.flujoMes < -400 * escalaUSD() && mes - C.ultimaFuga >= 4) {
    C.ultimaFuga = mes;
    eventos.push({ titulo: "Salida de capitales", texto: `Se van US$ ${nUSD(-C.flujoMes)} M de capitales financieros de corto plazo: desarman posiciones en pesos y compran dólares. ${susto ? "El susto del mercado los espantó." : "La tasa ya no compensa el riesgo."}`, tipo: "malo" });
    titular("Diario El Faro", "Fuga de capitales: los fondos desarman sus posiciones en pesos");
  } else if (C.flujoMes > 400 * escalaUSD() && !C.avisoEntrada) {
    C.avisoEntrada = mes;
    eventos.push({ titulo: "Llegan capitales financieros", texto: `Entraron US$ ${nUSD(C.flujoMes)} M de fondos que buscan la tasa en pesos. Engordan las reservas, pero son golondrinas: se van ante el primer susto.`, tipo: "info" });
  }
  C.riesgoPrev = riesgo;
  if ((E.brecha || 0) > 45 && S.ind.inflacion > 4 && mes - C.ultimaFuga >= 8 && R.rand() < 0.15) {
    C.ultimaFuga = mes;
    eventos.push({ titulo: "Fuga de capitales", texto: `Con una brecha de ${Math.round(E.brecha)}% los ahorristas compran dólares como pueden y los sacan del sistema. Nadie invierte en pesos.`, tipo: "malo" });
  }
  Inv.efMes = { reservas: ef.reservas / K, crecimiento: ef.crecimiento, desempleo: ef.desempleo, deficit: FISCAL(ef.deficit), tension: ef.tension, imagen: ef.imagen };
}
pasoInversiones = function (eventos) { pasoCapitales(eventos || []); };

function resolverConflictoInv(id, modo) {
  const o = inversiones().proyectos.find(x => x.id === id); if (!o || !o.conflicto) return { ok: false, msg: "Ese conflicto ya no está." };
  const mes = S.mes || 1;
  if (modo === "dialogo") return conCasillero(1, () => {
    o.conflicto.dialogo = true; o.conflicto.hasta = Math.min(o.conflicto.hasta, mes + 1 + Math.floor(R.rand() * 2));
    if (!o.concedido.includes("licencia")) o.concedido.push("licencia");
    aplicarEfectos({ imagen: 0.5 }); titular("Canal Federal Noticias", `Mesa de diálogo por ${o.nombre.toLowerCase()}`);
    const msg = `Abriste una mesa de diálogo con vecinos, comunidades y la empresa por ${o.nombre.toLowerCase()}, con estudio de impacto y audiencia pública. En uno o dos meses se destraba y baja el riesgo de otro conflicto.`;
    log(msg, "info"); return { ok: true, msg };
  });
  if (modo === "desalojo") {
    o.conflicto = null; if (o.estado === "frenada") o.estado = o.desembolsado > 0 ? "obra" : "carta";
    const repr = R.rand() < 0.3;
    aplicarEfectos({ tension: 5, imagen: -1.5, legitimidad: repr ? -2 : 0 }, { jovenes: -0.05 });
    if (typeof moverActor === "function") moverActor("fuerzas", 2);
    titular("Página Sur", repr ? `Represión en el corte contra ${o.nombre.toLowerCase()}: heridos y detenidos` : `Desalojaron el corte contra ${o.nombre.toLowerCase()}`);
    const msg = `Ordenaste liberar el acceso: ${o.nombre.toLowerCase()} sigue.${repr ? " Hubo heridos y detenidos; la oposición pide interpelar a la ministra de Seguridad." : ""}`;
    log(msg, repr ? "malo" : "aviso"); return { ok: true, msg, tipo: repr ? "malo" : "aviso" };
  }
  if (modo === "suspender") {
    o.conflicto = null; o.estado = "caida"; capitales().caidas.unshift({ mes, nombre: o.nombre, motivo: "el gobierno la suspendió por el conflicto" });
    hechoSeguridad(-3, `suspendiste ${o.nombre.toLowerCase()}`); aplicarEfectos({ tension: -2, imagen: 0.5 }, { jovenes: 0.05 });
    if (S.gobernadores && S.gobernadores[o.prov]) S.gobernadores[o.prov].relacion = R.clamp(S.gobernadores[o.prov].relacion - 8, -100, 100);
    titular("Página Sur", `Triunfo de los vecinos: el gobierno suspende ${o.nombre.toLowerCase()}`);
    const msg = `Suspendiste ${o.nombre.toLowerCase()}. Los ambientalistas lo celebran; el gobernador y los inversores, no.`;
    log(msg, "aviso"); return { ok: true, msg, tipo: "aviso" };
  }
  return { ok: false, msg: "Opción desconocida." };
}
function resumenCartera() {
  const P = inversiones().proyectos, sum = f => P.filter(f).reduce((a, o) => a + o.monto, 0);
  return { anunciada: sum(o => o.estado === "carta"), obra: sum(o => o.estado === "obra" || o.estado === "frenada"), operando: sum(o => o.estado === "operando"),
    empleo: P.reduce((a, o) => a + (o.efEmpleo || 0), 0), expo: P.filter(o => o.estado === "operando").reduce((a, o) => a + o.monto * (o.expo || 0), 0) };
}

// =============================================================
//  Provincia y municipio
// =============================================================
const SECTOR_PROV = {
  neuquen: "energia", rionegro: "energia", chubut: "energia", santacruz: "mineria", mendoza: "energia", catamarca: "mineria", jujuy: "mineria", salta: "mineria", sanjuan: "mineria",
  larioja: "industria", tdf: "industria", misiones: "turismo", corrientes: "agro", chaco: "agro", formosa: "agro", santiago: "agro", tucuman: "agro", lapampa: "agro", sanluis: "industria",
  cordoba: "industria", santafe: "agro", entrerios: "agro", buenosaires: "industria", caba: "tecnologia",
};
const GRANDES_PROV = {
  energia: [{ nombre: "Yacimiento no convencional de gas y petróleo", monto: [1500, 4000], empleo: 1.2, rec: 2.5, amb: 0.6 }, { nombre: "Parque eólico de 300 megavatios", monto: [300, 600], empleo: 0.3, rec: 0.8, amb: 0.15 }],
  mineria: [{ nombre: "Proyecto de litio en el salar", monto: [600, 1800], empleo: 0.8, rec: 2, amb: 1 }, { nombre: "Mina de cobre a cielo abierto", monto: [2000, 5000], empleo: 1.2, rec: 3, amb: 1 }],
  agro: [{ nombre: "Complejo agroindustrial exportador", monto: [200, 500], empleo: 0.6, rec: 1, amb: 0.2 }, { nombre: "Planta de bioetanol de maíz", monto: [150, 350], empleo: 0.4, rec: 0.7, amb: 0.2 }],
  industria: [{ nombre: "Planta automotriz de una marca asiática", monto: [400, 900], empleo: 1, rec: 1.4, amb: 0.1 }, { nombre: "Fábrica de electrodomésticos", monto: [100, 300], empleo: 0.6, rec: 0.8, amb: 0.05 }],
  turismo: [{ nombre: "Complejo hotelero de cinco estrellas y aeropuerto", monto: [150, 400], empleo: 0.5, rec: 0.7, amb: 0.3 }],
  tecnologia: [{ nombre: "Centro de datos y polo de software", monto: [200, 800], empleo: 0.4, rec: 0.9, amb: 0 }],
};
const PIDE_LOC = {
  estabilidadProv: { nombre: "estabilidad fiscal provincial por 30 años (paga menos ingresos brutos)" },
  ruta: { nombre: "una ruta y el tendido eléctrico hasta el proyecto" },
  licenciaLoc: { nombre: "que la provincia consiga la licencia social (audiencia y acuerdo con las comunidades)" },
};
function provLocal() { return (S.cfg && S.cfg.provincia) || (typeof PROV_DEFECTO !== "undefined" ? PROV_DEFECTO : "buenosaires"); }
function capLoc() {
  const L = indLoc();
  if (!L.cartera) { L.cartera = []; L.seguridad = 50; L.gestiones = {}; L.mesesMalos = 0; L.caidas = []; L.ventanilla = false; L.ultimaGestion = {}; }
  return L;
}
function superiorLocal() { return S.cfg.objetivo === "gobernador" ? S.presidente : (S.gest && S.gest.gobProv) || S.presidente; }
function climaLocalDesglose() {
  const L = capLoc(), I = S.ind, gob = S.cfg.objetivo === "gobernador", F = [], mes = S.mes || 1;
  const add = (id, nombre, v, texto) => F.push({ id, nombre, v: Math.round(v * 10) / 10, texto });
  const infl = S.inflNacional || 2;
  add("pais", "Economía del país", -Math.max(0, infl - 2) * 2.5, `Inflación nacional de ${fmt(infl, 1)}% mensual. ${infl > 5 ? "Nadie invierte en un país así, tampoco acá." : "El contexto nacional no espanta."}`);
  const trib = S.finLoc && S.finLoc.niveles ? Object.values(S.finLoc.niveles).reduce((a, v) => a + Math.max(0, v || 0), 0) : 0;
  add("tasas", gob ? "Impuestos provinciales" : "Tasas municipales", -trib * 3 + (L.exencion ? 6 : 0), `${trib ? "Subiste tributos: cuesta más instalarse." : "Tributos como estaban."}${L.exencion ? " Exención para industrias nuevas vigente." : ""}`);
  const listos = L.parques.filter(p => mes >= p.listo).length, gi = L.gestiones.infra ? 8 : 0;
  add("infra", "Parques e infraestructura", listos * 6 + gi + ((I.servicios != null ? I.servicios : 50) - 50) * 0.1, `${listos ? `${listos} ${gob ? "polo" : "parque"}${listos > 1 ? "s" : ""} con lotes. ` : `Sin ${gob ? "polo" : "parque"} industrial listo. `}${gi ? `Obra conseguida ante ${gob ? "la Nación" : "la provincia"}.` : ""}`);
  add("seguridad", "Seguridad jurídica local", (L.seguridad - 50) * 0.35 + (L.ventanilla ? 4 : 0), `${Math.round(L.seguridad)}/100.${L.ventanilla ? " Ventanilla única: habilitaciones rápidas." : ""}`);
  const sup = superiorLocal(), rel = sup ? sup.relacion : 0;
  add("superior", gob ? "Relación con la Nación" : "Relación con la provincia", R.clamp(rel / 10, -8, 8), rel >= 20 ? "Buena: te ayudan a traer proyectos." : rel <= -20 ? "Mala: te cajonean trámites y obras." : "Ni frío ni calor.");
  add("conflicto", "Conflictividad", -Math.max(0, I.tension - 45) * 0.4, `Tensión ${Math.round(I.tension)}.`);
  add("imagen", "Estabilidad del gobierno", (I.imagen - 50) * 0.15, `Imagen ${Math.round(I.imagen)}.`);
  if (gob) { const rigi = S.adhesiones && S.adhesiones.some(a => /rigi/.test(a)); add("rigi", "Adhesión al régimen nacional", rigi ? 8 : 0, rigi ? "La provincia adhirió al régimen de grandes inversiones." : "La provincia no adhirió al régimen nacional de grandes inversiones."); }
  return { total: Math.round(R.clamp(50 + F.reduce((a, f) => a + f.v, 0), 0, 100)), factores: F };
}
function climaLocal() { return climaLocalDesglose().total; }
function enriquecerOfertaLocal(o) {
  if (o.tramite && o.obra && o.origen && o.pideLista) return o;
  const gob = S.cfg.objetivo === "gobernador";
  o.sectorK = o.sectorK || sectorDe(o); o.origenK = o.origenK || elegirOrigen(o.sectorK);
  o.origen = o.origen || (o.grande ? `${TIPO_EMPRESA[o.sectorK]} ${ORIGENES_INV[o.origenK].adj}` : R.pick(gob ? ["un grupo nacional", "una empresa de la región", `${TIPO_EMPRESA[o.sectorK]} ${ORIGENES_INV[o.origenK].adj}`] : ["una pyme de la zona", "una empresa de otra provincia", "un grupo nacional"]));
  o.monto = o.monto || Math.max(1, Math.round(o.empleo * (gob ? 120 : 60) * (0.7 + R.rand() * 0.6)));
  o.tramite = o.tramite || (o.grande ? 2 + Math.floor(R.rand() * 3) : 1 + Math.floor(R.rand() * 2));
  o.obra = o.obra || (o.grande ? 6 + Math.floor(R.rand() * 7) : 1 + Math.floor(R.rand() * 3));
  o.pideLista = o.pideLista || [];
  return o;
}
function grandeProvincial() {
  const L = capLoc(), sec = SECTOR_PROV[provLocal()] || "industria", B = R.pick(GRANDES_PROV[sec] || GRANDES_PROV.industria);
  const monto = Math.round((B.monto[0] + R.rand() * (B.monto[1] - B.monto[0])) / 50) * 50;
  const pide = [], rigi = S.adhesiones && S.adhesiones.some(a => /rigi/.test(a));
  if (!rigi && R.rand() < 0.7) pide.push("estabilidadProv");
  if (R.rand() < 0.5) pide.push("ruta");
  if (B.amb >= 0.5 && R.rand() < 0.7) pide.push("licenciaLoc");
  const origenK = elegirOrigen(sec);
  const o = enriquecerOfertaLocal({ id: "rad" + (++L.seq), grande: true, nombre: B.nombre, empleo: B.empleo * (0.8 + R.rand() * 0.4), rec: B.rec, tension: 0, amb: B.amb, monto, pide: "nada", pideLista: pide, costo: 0, exenta: false, vence: (S.mes || 1) + 4, sectorK: sec, origenK, origen: `${TIPO_EMPRESA[sec]} ${ORIGENES_INV[origenK].adj}` });
  L.ofertas.push(o); return o;
}
function costoRutaLocal() { return S.cfg.objetivo === "gobernador" ? 10 : 5; }
function costoAceptarLocal(o) { return (o.costo || 0) + ((o.pideLista || []).includes("ruta") ? costoRutaLocal() : 0); }
function chanceNegociarLocal(o) { const n = (o.pideLista || []).length + (o.pide && o.pide !== "nada" ? 1 : 0); return R.clamp(0.35 + (climaLocal() - 50) / 90 - n * 0.08 + (n === 0 ? 0.35 : 0), 0.05, 0.95); }
function decidirRadicacion(id, modo) {
  const L = capLoc(), i = L.ofertas.findIndex(o => o.id === id); if (i < 0) return { ok: false, msg: "Esa empresa ya no está." };
  const o = enriquecerOfertaLocal(L.ofertas[i]), gob = S.cfg.objetivo === "gobernador", mes = S.mes || 1;
  let costo = costoAceptarLocal(o);
  if (modo === "aceptar" && S.ind.caja < costo) return { ok: false, msg: `Para aceptar hacen falta ${costo} de caja y no los tenés.` };
  if (modo === "negociar") {
    if (R.rand() > chanceNegociarLocal(o)) {
      L.ofertas.splice(i, 1); L.caidas.unshift({ mes, nombre: o.nombre, motivo: "no aceptó la contrapropuesta" });
      const msg = `${o.nombre} no aceptó radicarse sin lo que pedía: se va ${gob ? "a una provincia vecina" : "al municipio vecino"}.`;
      log(msg, "malo"); return { ok: true, msg, tipo: "malo" };
    }
    costo = 0; o.negociada = true; if (o.pide !== "nada") o.pide = "nada"; o.exenta = !!L.exencion;
  }
  L.ofertas.splice(i, 1);
  if (costo) aplicarLocal({ caja: -costo });
  aplicarLocal({ imagen: o.grande ? 1.5 : 0.8 });
  o.concedidoLoc = modo === "aceptar" ? o.pideLista.slice() : [];
  if (o.concedidoLoc.includes("estabilidadProv")) o.rec *= 0.65;
  o.etapa = "tramite"; o.hasta = mes + Math.max(1, o.tramite - (L.ventanilla ? 1 : 0) + (o.concedidoLoc.includes("licenciaLoc") ? 2 : 0)); o.aceptada = mes;
  L.cartera.push(o);
  if (typeof titular === "function") titular("Diario El Faro", o.grande ? `Anuncio en la provincia: ${o.nombre.toLowerCase()} por US$ ${o.monto} M` : `Se radica: ${o.nombre.toLowerCase()} con ${Math.round(o.empleo * 1000)} puestos`);
  const n = o.hasta - mes;
  const msg = `${o.grande ? "Firmaste el acuerdo por" : "Aceptaste la radicación de"} ${o.nombre.toLowerCase()} (${o.origen}).${costo ? ` Pusiste ${costo} de caja.` : ""} Primero viene el trámite de ${o.grande ? "factibilidad e impacto ambiental" : "habilitación"} (${n} ${n === 1 ? "mes" : "meses"}), después la obra y recién ahí contrata.${o.negociada ? " Como negociaste, puede echarse atrás si el clima empeora." : ""}`;
  log(msg, "bueno"); return { ok: true, msg, tipo: "bueno" };
}
aceptarRadicacion = function (id) { return decidirRadicacion(id, "aceptar"); };
const GESTIONES_LOC = {
  infra: { gob: "Pedir a la Nación una obra que destrabe inversiones", int: "Pedir a la provincia gas, energía y accesos para el parque", d: "Gasoducto, ruta o línea eléctrica. Depende de la relación; el favor se cobra." },
  proyecto: { gob: "Gestionar que un gran proyecto venga a la provincia", int: "Pedirle al gobernador que derive una empresa al municipio", d: "Si te quieren, te mandan un inversor." },
  mision: { gob: "Misión comercial al exterior con empresarios", int: "Ronda de negocios con empresas de la región", d: "Trae una oferta si el clima acompaña." },
  ventanilla: { gob: "Ventanilla única provincial para inversores", int: "Ventanilla única y habilitación en 30 días", d: "3 de caja. Trámites un mes más cortos y más seguridad jurídica." },
};
function gestionLocal(tipo) {
  const L = capLoc(), gob = S.cfg.objetivo === "gobernador", mes = S.mes || 1; if (!GESTIONES_LOC[tipo]) return { ok: false, msg: "Gestión desconocida." };
  if (tipo === "ventanilla" && L.ventanilla) return { ok: false, msg: "La ventanilla única ya funciona." };
  if (tipo === "infra" && L.gestiones.infra) return { ok: false, msg: "Esa obra ya la conseguiste." };
  if (tipo !== "ventanilla" && mes - (L.ultimaGestion[tipo] || -99) < 4) return { ok: false, msg: "Lo pediste hace poco: esperá unos meses antes de insistir." };
  if (tipo === "ventanilla" && S.ind.caja < 3) return { ok: false, msg: "No hay caja para armar la oficina (3)." };
  const hacer = () => {
    L.ultimaGestion[tipo] = mes;
    const sup = superiorLocal(), rel = sup ? sup.relacion : 0, quien = gob ? "la Nación" : "la provincia";
    if (tipo === "ventanilla") {
      aplicarLocal({ caja: -3 }); L.ventanilla = true; L.seguridad = Math.min(100, L.seguridad + 6);
      const msg = "Creaste la ventanilla única: un solo expediente y plazos fijos. Los trámites duran un mes menos y mejora la seguridad jurídica local."; log(msg, "bueno"); return { ok: true, msg, tipo: "bueno" };
    }
    if (tipo === "mision") {
      const clima = climaLocal();
      if (S.ind.tension > 65) aplicarLocal({ imagen: -1 });
      if (clima >= 45) {
        const B = R.pick(RADICACIONES[S.cfg.objetivo]);
        const o = enriquecerOfertaLocal({ id: "rad" + (++L.seq), nombre: B.nombre, empleo: B.empleo * (0.8 + R.rand() * 0.5), rec: B.rec, tension: B.tension || 0, pide: L.exencion ? "nada" : "exencion", costo: 0, exenta: !!L.exencion, vence: mes + 3 });
        L.ofertas.push(o);
        const msg = `${gob ? "La misión comercial" : "La ronda de negocios"} dio fruto: ${o.nombre.toLowerCase()} (${o.origen}) quiere radicarse. Está en Finanzas.`; log(msg, "bueno"); return { ok: true, msg, tipo: "bueno" };
      }
      const msg = `${gob ? "La misión comercial" : "La ronda de negocios"} sirvió para hacer contactos, pero con este clima (${clima}/100) nadie se comprometió.`; log(msg, "info"); return { ok: true, msg };
    }
    if (R.rand() < R.clamp(0.35 + rel / 150, 0.08, 0.85)) {
      if (sup) sup.relacion = R.clamp(sup.relacion - 3, -100, 100);
      if (tipo === "infra") { L.gestiones.infra = mes; aplicarLocal({ desempleo: -0.2 }); const msg = `${mayus(quien)} aceptó: viene la obra que faltaba para que las empresas puedan instalarse. Mejora el clima de inversión local.`; log(msg, "bueno"); return { ok: true, msg, tipo: "bueno" }; }
      let o;
      if (gob) o = grandeProvincial();
      else { const B = R.pick(RADICACIONES.intendente); o = enriquecerOfertaLocal({ id: "rad" + (++L.seq), nombre: B.nombre, empleo: B.empleo * 1.2, rec: B.rec, tension: 0, pide: "nada", costo: 0, exenta: !!L.exencion, vence: mes + 3 }); L.ofertas.push(o); }
      const msg = `${mayus(quien)} te dio una mano: ${o.origen} ofrece ${o.nombre.toLowerCase()}${o.grande ? ` (US$ ${o.monto} M)` : ""}. Está en Finanzas.`; log(msg, "bueno"); return { ok: true, msg, tipo: "bueno" };
    }
    if (sup) sup.relacion = R.clamp(sup.relacion - 2, -100, 100);
    const msg = `${mayus(quien)} te dijo que no${rel < 0 ? ": la relación está rota y lo usan para castigarte" : ": no hay fondos este año"}.`; log(msg, "malo"); return { ok: true, msg, tipo: "malo" };
  };
  return typeof conCasillero === "function" ? conCasillero(1, hacer) : hacer();
}
function resolverConflictoLocal(id, modo) {
  const L = capLoc(), o = L.cartera.find(x => x.id === id); if (!o || !o.conflicto) return { ok: false, msg: "Ese conflicto ya no está." };
  const mes = S.mes || 1;
  if (modo === "dialogo") { const hacer = () => { o.conflicto.hasta = mes + 1; o.conflicto.dialogo = true; if (!o.concedidoLoc.includes("licenciaLoc")) o.concedidoLoc.push("licenciaLoc"); const msg = `Mesa de diálogo y audiencia pública por ${o.nombre.toLowerCase()}: en un mes se destraba.`; log(msg, "info"); return { ok: true, msg }; }; return typeof conCasillero === "function" ? conCasillero(1, hacer) : hacer(); }
  if (modo === "desalojo") { o.conflicto = null; aplicarLocal({ tension: 5, imagen: -2 }); const msg = `Liberaste el acceso a ${o.nombre.toLowerCase()} con la policía: la obra sigue, pero el costo político es alto.`; log(msg, "aviso"); return { ok: true, msg, tipo: "aviso" }; }
  if (modo === "suspender") { o.conflicto = null; L.cartera = L.cartera.filter(x => x !== o); L.caidas.unshift({ mes, nombre: o.nombre, motivo: "la suspendiste por el conflicto" }); L.seguridad = Math.max(0, L.seguridad - 5); aplicarLocal({ tension: -2, imagen: 0.5 }); if (o.obraEmpleo) aplicarLocal({ desempleo: o.obraEmpleo }); const msg = `Suspendiste ${o.nombre.toLowerCase()}. Los vecinos lo festejan; los inversores toman nota.`; log(msg, "aviso"); return { ok: true, msg, tipo: "aviso" }; }
  return { ok: false, msg: "Opción desconocida." };
}
industriaLocalMes = (orig => function (ev) {
  const L = capLoc(), I = S.ind, mes = S.mes || 1, gob = S.cfg.objetivo === "gobernador", clima = climaLocal();
  L.clima = clima; L.mesesMalos = clima < 25 ? L.mesesMalos + 1 : 0;
  if (L.seguridad < 50) L.seguridad += 0.2;
  for (const o of L.cartera.slice()) {
    if (o.conflicto) {
      I.tension += 0.8;
      if (mes >= o.conflicto.hasta) { o.conflicto = null; o.hasta += 2; ev.push({ titulo: "Se destraba un proyecto", texto: `Se levantó el conflicto: sigue ${o.nombre.toLowerCase()}.`, tipo: "info" }); }
      continue;
    }
    if (o.etapa === "tramite" && mes >= o.hasta) {
      const pCae = R.clamp((35 - clima) / 100 + (o.negociada ? 0.08 : 0), 0, 0.5);
      if (R.rand() < pCae) { L.cartera = L.cartera.filter(x => x !== o); L.caidas.unshift({ mes, nombre: o.nombre, motivo: "se echó atrás en el trámite" }); I.imagen -= o.grande ? 2 : 1; ev.push({ titulo: "Se cayó una radicación", texto: `${o.nombre} se echó atrás antes de empezar la obra: "no están dadas las condiciones".`, tipo: "malo" }); continue; }
      o.etapa = "obra"; o.hasta = mes + o.obra; o.obraEmpleo = o.empleo * 0.4;
      I.desempleo = R.clamp(I.desempleo - o.obraEmpleo, 2, 30);
      ev.push({ titulo: o.grande ? "Arranca la obra de un gran proyecto" : "Empieza la obra de una planta", texto: `${o.nombre}: llegan las máquinas y los obreros. Abre en el mes ${o.hasta}.`, tipo: "bueno" });
      continue;
    }
    if (o.etapa === "obra") {
      const amb = o.amb != null ? o.amb : o.tension ? 0.6 : 0.08;
      if (R.rand() < amb * 0.05 * ((o.concedidoLoc || []).includes("licenciaLoc") ? 0.35 : 1)) {
        o.conflicto = { desde: mes, hasta: mes + 2 + Math.floor(R.rand() * 3) }; I.tension += 3;
        ev.push({ titulo: "Vecinos contra un proyecto", texto: `${o.grande ? "Asambleas y comunidades" : "Los vecinos"} cortan el acceso a ${o.nombre.toLowerCase()} por ${o.grande ? "el agua y el ambiente" : "los camiones, el olor y el ruido"}. Podés abrir el diálogo, desalojar o suspenderla (Finanzas).`, tipo: "malo" });
        continue;
      }
      if (mes >= o.hasta) {
        L.cartera = L.cartera.filter(x => x !== o);
        I.desempleo = R.clamp(I.desempleo + (o.obraEmpleo || 0), 2, 30); o.obraEmpleo = 0;
        o.desde = mes; o.etapa = "operando"; L.radicadas.push(o);
        I.imagen += o.grande ? 2 : 1;
        ev.push({ titulo: "Abre una empresa", texto: `Abrió ${o.nombre.toLowerCase()}: contrata ${Math.round(o.empleo * 1000)} personas en los próximos seis meses${o.exenta ? " (el primer año no paga tasas)" : ""}.`, tipo: "bueno" });
        if (typeof registrarHito === "function" && o.grande) registrarHito({ tipo: "obra", txt: `Inauguró ${o.nombre.toLowerCase()}`, peso: 1, valor: 1.5, mult: "obras" });
      }
    }
  }
  for (const o of L.radicadas.slice()) {
    if (mes - o.desde < 12) continue;
    if (L.mesesMalos >= 6 && R.rand() < 0.03) { L.radicadas = L.radicadas.filter(x => x !== o); I.desempleo = R.clamp(I.desempleo + o.empleo, 2, 30); I.imagen -= 1; ev.push({ titulo: "Cierra una empresa", texto: `${o.nombre} cierra y despide a ${Math.round(o.empleo * 1000)} trabajadores: "con estos costos no se puede".`, tipo: "malo" }); }
    else if (clima >= 70 && !o.amplio && R.rand() < 0.015) { o.amplio = true; o.rec *= 1.25; I.desempleo = R.clamp(I.desempleo - o.empleo * 0.3, 2, 30); ev.push({ titulo: "Amplía una empresa", texto: `${o.nombre} amplía la planta: suma ${Math.round(o.empleo * 300)} puestos.`, tipo: "bueno" }); }
  }
  orig(ev);
  if (L.ofertas.length < 2 && R.rand() < Math.max(0, (clima - 50) / 350)) {
    const B = R.pick(RADICACIONES[S.cfg.objetivo]);
    const o = { id: "rad" + (++L.seq), nombre: B.nombre, empleo: B.empleo * (0.7 + R.rand() * 0.6), rec: B.rec, tension: B.tension || 0, pide: L.exencion ? "nada" : R.rand() < 0.5 ? "exencion" : "nada", costo: 0, exenta: !!L.exencion, vence: mes + 3 };
    L.ofertas.push(o); ev.push({ titulo: "Una empresa quiere radicarse", texto: `${o.nombre}: ${Math.round(o.empleo * 1000)} puestos. Vio el buen clima para invertir. Decidí en Finanzas antes del mes ${o.vence}.`, tipo: "bueno" });
  }
  if (gob && L.ofertas.length < 3 && !L.ofertas.some(o => o.grande) && R.rand() < 0.02 + Math.max(0, clima - 40) / 600) {
    const o = grandeProvincial();
    ev.push({ titulo: "Un gran proyecto mira la provincia", texto: `${mayus(o.origen)} ofrece ${o.nombre.toLowerCase()} por US$ ${o.monto} M${o.pideLista.length ? ` y pide ${o.pideLista.map(k => PIDE_LOC[k].nombre).join("; ")}` : ""}. Decidí en Finanzas antes del mes ${o.vence}.`, tipo: "bueno" });
  }
  for (const o of L.ofertas) enriquecerOfertaLocal(o);
  if (L.caidas.length > 6) L.caidas.length = 6;
})(industriaLocalMes);
