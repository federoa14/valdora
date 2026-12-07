// =============================================================
//  VALDORA - La caja del mes: cuánto entra, cuánto sale y cuánto
//  queda (pedido de Federico). Motor de los números del panel.
//  - Provincia y municipio: el desglose real lo arma
//    finanzas_locales.js (desgloseLocal) al cerrar cada mes.
//  - Nación: traduce el resultado fiscal del motor (% del PBI por
//    año) a plata por mes, en pesos y en dólares, con el detalle de
//    los ingresos y de los gastos por área del Presupuesto.
// =============================================================

// plata de un porcentaje del PBI anual, en la moneda de la época y en dólares
function plataNac(pct) {
  if (typeof pbiUSD !== "function" || typeof eco !== "function") return null;
  const E = eco(), era = typeof ecoEra === "function" ? ecoEra() : { moneda: "$" };
  const usd = pct / 100 * pbiUSD() * 1e9; // pbiUSD está en miles de millones de dólares
  const loc = usd * E.tc;
  return { usd, loc, pesos: fmtPlataGrande(loc, era.moneda), dolares: fmtPlataGrande(usd, "US$") };
}
// como lo escribe la prensa argentina: "$44.000 millones", "US$ 2.200 millones", "$1,2 billones"
function fmtPlataGrande(v, mon) {
  const a = Math.abs(v), s = v < 0 ? "−" : "", m = mon === "$" ? "$" : mon + " ";
  if (a >= 1e12) return `${s}${m}${fmt(a / 1e12, a >= 1e14 ? 0 : a >= 1e13 ? 1 : 2)} billones`;
  if (a >= 1e9) return `${s}${m}${(Math.round(a / 1e8) * 100).toLocaleString("es-AR")} millones`;
  if (a >= 1e6) return `${s}${m}${Math.round(a / 1e6).toLocaleString("es-AR")} millones`;
  return `${s}${m}${Math.round(a).toLocaleString("es-AR")}`;
}

// composición aproximada de la recaudación nacional (participaciones típicas)
const RECAUDACION_NAC = [
  ["iva", "IVA", 0.32, "Lo pagan todos en cada compra."],
  ["seg", "Aportes y contribuciones a la seguridad social", 0.27, "Sale de los sueldos en blanco: pagan las jubilaciones."],
  ["gan", "Ganancias", 0.2, "Empresas y sueldos altos."],
  ["ret", "Derechos de exportación (retenciones)", 0.07, "Sobre todo la soja: se fijan por decreto."],
  ["otros", "Débitos y créditos, combustibles, bienes personales y otros", 0.14, ""],
];
// gasto primario que no está en las áreas del Presupuesto (peso relativo frente a las áreas)
const PESO_JUBILACIONES = 6.7;

// Nación: desglose del mes en % del PBI por mes (el panel lo pasa a plata)
function desgloseNacional() {
  if (!S || S.fase !== "gobierno") return null;
  const I = S.ind, E = typeof eco === "function" ? eco() : {};
  const ingresosAnual = 22 * (1 + (S.impuestos || 0) / 100);
  const intereses = typeof interesesDeuda === "function" ? interesesDeuda() : 0;
  const obras = typeof obrasTesoroAnual === "function" ? obrasTesoroAnual() : 0;
  const totalGasto = ingresosAnual + I.deficit;
  const primario = Math.max(0, totalGasto - intereses - obras);
  // los derechos de exportación pesan según la alícuota vigente frente a la inicial
  const rr = E.ret0 ? E.ret / E.ret0 : 1;
  const pesos = RECAUDACION_NAC.map(([k, n, w, q]) => [k, n, k === "ret" ? w * rr : w, q]);
  const sumaW = pesos.reduce((a, x) => a + x[2], 0);
  const entra = pesos.map(([k, n, w, q]) => ({ k, n, v: ingresosAnual * w / sumaW / 12, q })).filter(x => x.v > 1e-6);
  const areas = AREAS.map(a => ({ a, w: a.base * (100 + (S.presupuesto[a.id] || 0)) / 100 }));
  const sumaA = areas.reduce((s, x) => s + x.w, 0) + PESO_JUBILACIONES;
  const sale = [
    { k: "jub", n: "Jubilaciones, pensiones y asignaciones", v: primario * PESO_JUBILACIONES / sumaA / 12, q: "El gasto más grande del Estado: se ajusta por ley de movilidad." },
    ...areas.map(({ a, w }) => ({ k: a.id, n: a.nombre, v: primario * w / sumaA / 12, q: (S.presupuesto[a.id] || 0) ? `Partida ${S.presupuesto[a.id] > 0 ? "+" : ""}${S.presupuesto[a.id]}% en el Presupuesto.` : "Partida heredada." })),
    { k: "obras", n: "Plan de obras públicas (licitaciones)", v: obras / 12, q: "Lo que el Tesoro paga este mes por las obras en marcha." },
    { k: "intereses", n: "Intereses de la deuda", v: intereses / 12, q: `Deuda de ${fmt(I.deuda, 0)}% del PBI con riesgo país de ${Math.round(E.riesgo || 0)} puntos.` },
  ].filter(x => x.v > 1e-6 || x.k === "intereses");
  const totalEntra = entra.reduce((s, x) => s + x.v, 0), totalSale = sale.reduce((s, x) => s + x.v, 0);
  const tend = typeof deficitTendencia === "function" ? deficitTendencia() : I.deficit;
  return { entra, sale, totalEntra, totalSale, saldo: totalEntra - totalSale, deficitAnual: I.deficit, primario: I.deficit - intereses, tendencia: tend, financiamiento: E.financiamiento, superavit: E.superavit };
}
// meses que aguanta la caja local al ritmo actual (Infinity si hay superávit)
function mesesDeCaja(saldoMes) { const c = S.ind.caja; if (saldoMes >= 0) return Infinity; return c <= 0 ? 0 : Math.floor(c / -saldoMes); }
