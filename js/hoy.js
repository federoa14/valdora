// =============================================================
//  VALDORA - "Elecciones hoy": la era actual arranca en la fecha
//  real del día en que se juega. La campaña empieza hoy (sin
//  esperar el calendario oficial), con el país como está hoy, y
//  los meses de campaña y de mandato se muestran con su fecha.
// =============================================================
const MESES_NOMBRE = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DIAS_NOMBRE = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

function fechaLarga(d) { return `${DIAS_NOMBRE[d.getDay()]} ${d.getDate()} de ${MESES_NOMBRE[d.getMonth()]} de ${d.getFullYear()}`; }
function fechaCorta(d) { return `${d.getDate()} de ${MESES_NOMBRE[d.getMonth()]} de ${d.getFullYear()}`; }

// Situación del país al 3 de diciembre de 2026 (último dato disponible), traducida a la escala del juego:
// inflación 2,2% mensual (oct-2026), desocupación 7,9% (2.º trim.), pobreza 32,3% (1.er sem.),
// reservas brutas cerca de USD 48.700 millones (nov-2026), superávit fiscal y deuda alta con el Fondo.
// Crecimiento, imagen, legitimidad, inseguridad y tensión son estimaciones del Departamento de Historia.
const SITUACION_HOY = {
  fecha: "2026-12-03",
  ind: { inflacion: 2.2, desempleo: 7.9, crecimiento: 1.5, pobreza: 32, deficit: 0.2, deuda: 80, reservas: 48700,
         inseguridad: 55, imagen: 47, legitimidad: 65, tension: 40 },
  oficialismo: "LY",
  // Ventaja o desventaja de arranque de cada partido en la intención de voto, por el clima político de hoy:
  // calibrado para que LY arranque cerca de 35% y MNJ cerca de 30% (el oficialismo sacó ~40% en el medio término de 2025):
  // el oficialismo liberal viene de ganar el medio término, el movimiento popular es la primera oposición
  // pero llega dividido, y la centroderecha y el partido centenario quedaron absorbidos o sin candidato fuerte.
  sesgo: { LY: 1.5, MNJ: -0.25, FC: -0.5, UR: -0.3, FT: 0 },
};
// Balance: el clima nacional pesa de lleno en la presidencial; en una provincia, una ciudad o una lista
// legislativa pesa mucho menos (el candidato oficialista local no es el presidente). Sin este ajuste el
// oficialismo sacaba 55-60% en las elecciones locales y el jugador ganaba 1-5% de las gobernaciones.
// Además, el candidato del jugador no hereda el desgaste de su partido (es una cara nueva) y el viento a favor
// del oficialismo se modera un poco (arranca primero, ~30% contra ~29% del MNJ, en vez de sacar ventaja imbatible).
// Medido con npm run balance (Departamento de Balance, docs/balance/01-informe.md).
const HOY_BAL = { sesgoLocal: 0.2, sesgoOficialismo: 0.85, desgasteJugador: 0, knowOfiNac: 0.75, knowOfiLocal: 0.3 };
function factorClimaHoy() { return mapaNoNacional() ? HOY_BAL.sesgoLocal : 1; }

(function prepararEraHoy() {
  const era = ERAS.find(e => e.id === "hoy");
  if (!era) return;
  const hoy = new Date();
  era.nombre = `Elecciones hoy: ${fechaCorta(hoy)}`;
  era.desc = "Normal. La campaña empieza hoy, sin esperar el calendario oficial, con el país como está: inflación de 2,2% mensual, pobreza de 32%, desocupación de 7,9%, un gobierno liberal antisistema que ganó el medio término y una oposición peronista dividida. Cada mes del juego es un mes real a partir de hoy.";
  era.ind = { ...SITUACION_HOY.ind };
  era.fechaReal = true;
  era.sesgo = SITUACION_HOY.sesgo;
  era.oficialismo = SITUACION_HOY.oficialismo;
})();

function enFechaReal() { return !!(S && S.fechaInicio); }
// mes del calendario real que corresponde a "n meses después del inicio" (0 = el mes en que empezó la partida)
function fechaDesdeInicio(n) {
  const d = new Date(S.fechaInicio + "T12:00:00");
  d.setDate(1); d.setMonth(d.getMonth() + n);
  return d;
}
function mesReal(n) { const d = fechaDesdeInicio(n); return `${MESES_NOMBRE[d.getMonth()]} ${d.getFullYear()}`; }
// mes real de un mes de campaña (1 = el mes en que arrancó)
function fechaCampana(mesCamp) { return enFechaReal() ? mesReal(mesCamp - 1) : ""; }
// mes real de un mes de mandato (1 = el primer mes de gobierno)
function fechaMandato(mes) { return enFechaReal() && S.mesesAntesDeAsumir != null ? mesReal(S.mesesAntesDeAsumir + mes - 1) : ""; }
function conFecha(txt, fecha) { return fecha ? `${txt} · ${fecha}` : txt; }

// ---------- Inicio de la partida ----------
iniciarPartida = (orig => function (cfg) {
  orig(cfg);
  const era = ERAS.find(e => e.id === (cfg.era || "hoy"));
  if (!era || !era.fechaReal) return;
  const hoy = new Date();
  S.fechaInicio = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
  // el oficialismo arranca conocido en todo el país
  const ofi = S.candidatos.find(c => !c.esJugador && c.partido === era.oficialismo);
  const piso = mapaNoNacional() ? HOY_BAL.knowOfiLocal : HOY_BAL.knowOfiNac;
  if (ofi) for (const k in ofi.know) ofi.know[k] = Math.max(ofi.know[k], piso);
  const totalMeses = (typeof SEMANAS_CAMPANA !== "undefined" ? SEMANAS_CAMPANA : 12) / 2;
  log(`Hoy, ${fechaLarga(hoy)}, vamos a elecciones: no se espera el calendario oficial. La elección general es en ${mesReal(totalMeses - 1)}. Gobierna ${PARTIDOS[era.oficialismo].nombre}, que viene de ganar el medio término.`, "info");
})(iniciarPartida);

// ---------- Clima político de hoy en la intención de voto ----------
utilidad = (orig => function (c, grupo, prov) {
  let u = orig(c, grupo, prov);
  if (S && S.fechaInicio) {
    const era = eraActual();
    if (era && era.sesgo) { let b = (era.sesgo[c.partido] || 0) * factorClimaHoy();
      if (c.partido === era.oficialismo) b *= HOY_BAL.sesgoOficialismo;
      if (c.esJugador && b < 0) b *= HOY_BAL.desgasteJugador;
      u += b * grupo.volatil; }
  }
  return u;
})(utilidad);

// ---------- Fecha real del inicio del mandato ----------
function anotarAsuncion() {
  if (!enFechaReal() || S.mesesAntesDeAsumir != null) return;
  // la campaña transcurrió hasta el mes de la elección (o del balotaje); se asume al mes siguiente
  S.mesesAntesDeAsumir = mesDeSemana(Math.max(1, (S.semana || 1) - 1));
}
iniciarGobierno = (orig => function () { anotarAsuncion(); orig(); if (enFechaReal()) log(`Asumís en ${fechaMandato(1)}.`, "info"); })(iniciarGobierno);
if (typeof iniciarGobiernoLocal === "function") iniciarGobiernoLocal = (orig => function () { anotarAsuncion(); orig(); if (enFechaReal()) log(`Asumís en ${fechaMandato(1)}.`, "info"); })(iniciarGobiernoLocal);
if (typeof iniciarLegislatura === "function") iniciarLegislatura = (orig => function (m) { anotarAsuncion(); return orig(m); })(iniciarLegislatura);

// ---------- Etiquetas de tiempo con fecha real ----------
etiquetaTiempo = (orig => function () {
  const t = orig();
  if (!enFechaReal()) return t;
  if (S.fase === "campana") return conFecha(t, fechaCampana(mesDeSemana(S.semana)));
  if (S.mes) return conFecha(t, fechaMandato(S.mes));
  return t;
})(etiquetaTiempo);
