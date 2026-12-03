// =============================================================
//  VALDORA - Ministerios actuales (pedido de Federico)
//  Suma Justicia y Desregulación y Transformación del Estado,
//  y nombra los ministerios como existen en cada época: en "hoy",
//  Capital Humano (con la Secretaría de Educación) y Seguridad
//  Nacional. Las decisiones de cada ministerio suman señales al
//  rumbo del gobierno (js/empresas.js, Departamento de Economía).
// =============================================================

MINISTERIOS.push(
  { id: "justicia", cargo: "Justicia", nombre: "Ministerio de Justicia", area: null,
    programas: [
      { id: "acusatorio", nombre: "Sistema acusatorio federal", costo: 0.03, ef: { inseguridad: -0.5 }, desc: "Los fiscales investigan y los juicios son orales y más rápidos. Se extiende por regiones." },
      { id: "carceles", nombre: "Ampliación de cárceles federales", costo: 0.05, ef: { inseguridad: -0.6 }, riesgo: 0.2, desc: "Más plazas y menos presos en comisarías; obra grande con riesgo en las contrataciones." },
      { id: "acceso", nombre: "Centros de Acceso a la Justicia", costo: 0.02, base: true, ef: { imagen: 0.1, pobreza: -0.03 }, desc: "Asesoramiento gratuito en los barrios. Darlo de baja enoja a las organizaciones." },
      { id: "lavado", nombre: "Unidad contra el lavado reforzada", costo: 0.01, ef: { reservas: 25 }, desc: "Rastrea dinero del narco y la evasión; recupera fondos de a poco." },
    ],
    palancas: [{ id: "jueces", nombre: "Designación de jueces", opciones: [
      { id: "concurso", t: "Por concurso, sin apuro", desc: "Lo que marca la ley. Las vacantes tardan en cubrirse." },
      { id: "acuerdo", t: "Paquete negociado con la oposición", desc: "Destraba vacantes y mejora la relación con los gobernadores; te ata a acuerdos." },
      { id: "afines", t: "Pliegos de jueces afines", desc: "Más control de los tribunales; la oposición y la prensa lo denuncian." },
    ], def: "concurso" }] },
  { id: "desregulacion", cargo: "Desregulación", nombre: "Ministerio de Desregulación y Transformación del Estado", area: null,
    programas: [
      { id: "hojarasca", nombre: "Derogación de normas obsoletas", costo: 0, ef: { crecimiento: 0.03 }, desc: "Limpia leyes y decretos que traban la actividad. Casi gratis; efecto lento." },
      { id: "organismos", nombre: "Cierre y fusión de organismos", costo: -0.06, ef: { desempleo: 0.05 }, desc: "Ahorra, pero suma despidos y los gremios estatales salen a la calle." },
      { id: "tramites", nombre: "Trámites digitales y ventanilla única", costo: 0.01, ef: { crecimiento: 0.02, imagen: 0.1 }, desc: "Abrir una empresa o exportar lleva días y no meses." },
      { id: "compras", nombre: "Compras públicas abiertas y auditadas", costo: 0, ef: { imagen: 0.05 }, desc: "Toda compra del Estado se publica. Baja el riesgo de escándalos en los ministerios." },
    ],
    palancas: [{ id: "ritmoDesreg", nombre: "Ritmo de la reforma del Estado", opciones: [
      { id: "gradual", t: "Gradual", desc: "Un área por vez. Poco ahorro y poco conflicto." },
      { id: "shock", t: "Motosierra: todo junto", desc: "Más ahorro y señal fuerte a los mercados; más conflicto en la calle." },
      { id: "consenso", t: "Con gremios y cámaras", desc: "Menos ahorro, pero sin paros." },
    ], def: "gradual" }] },
);

// nombres por época (se restauran al cambiar de partida)
const NOMBRES_MIN_ERA = {
  hoy: { seguridad: "Ministerio de Seguridad Nacional", desarrollo: "Ministerio de Capital Humano", educacion: "Secretaría de Educación (Capital Humano)", justicia: "Ministerio de Justicia", desregulacion: "Ministerio de Desregulación y Transformación del Estado" },
  2015: { desarrollo: "Ministerio de Desarrollo Social", justicia: "Ministerio de Justicia y Derechos Humanos", desregulacion: "Ministerio de Modernización" },
  otras: { justicia: "Ministerio de Justicia", desregulacion: "Secretaría de la Función Pública" },
};
const NOMBRES_MIN_ORIG = Object.fromEntries(MINISTERIOS.map(M => [M.id, M.nombre]));
function nombresMinisteriosEra() {
  const era = (S && S.cfg && S.cfg.era) || "hoy", N = NOMBRES_MIN_ERA[era] || NOMBRES_MIN_ERA.otras;
  for (const M of MINISTERIOS) M.nombre = N[M.id] || NOMBRES_MIN_ORIG[M.id];
}

// Sturzenegger es el ministro real de Desregulación
if (typeof PERSONAJES_REALES !== "undefined") {
  const st = PERSONAJES_REALES.find(p => p.id === "sturzenegger");
  if (st && !st.cargos.includes("Desregulación")) st.cargos.push("Desregulación");
}

// el gabinete suma los dos ministerios nuevos; las partidas guardadas también
const _asegurarGabineteHoy = asegurarGabinete;
asegurarGabinete = function () {
  _asegurarGabineteHoy.apply(this, arguments);
  if (!S || !S.gabinete) return;
  nombresMinisteriosEra();
  for (const c of ["Justicia", "Desregulación"]) if (!S.gabinete.find(m => m.cargo === c)) S.gabinete.push(nuevoMinistro(c));
  if (S.ministerios) for (const M of MINISTERIOS) if (!S.ministerios[M.id]) S.ministerios[M.id] = { activos: M.programas.filter(p => p.base).map(p => p.id), palancas: Object.fromEntries(M.palancas.map(p => [p.id, p.def])), cambiosMes: 0 };
};

// efectos mensuales de las palancas nuevas
const _efectosMinisteriosHoy = efectosMinisterios;
efectosMinisterios = function () {
  const X = _efectosMinisteriosHoy.apply(this, arguments);
  if (!S.ministerios || !S.ministerios.justicia) return X;
  const add = (k, v) => X[k] = (X[k] || 0) + v;
  const j = S.ministerios.justicia.palancas.jueces, d = S.ministerios.desregulacion.palancas.ritmoDesreg;
  if (j === "afines") add("inseguridad", -0.3);
  if (j === "acuerdo") add("inseguridad", -0.15);
  if (d === "shock") { add("deficit", -0.08); add("tension", 0.5); add("crecimiento", 0.02); }
  if (d === "consenso") { add("deficit", 0.02); add("tension", -0.3); }
  return X;
};
const _pasoGabineteHoy = pasoGabinete;
pasoGabinete = function (eventos) {
  const r = _pasoGabineteHoy.apply(this, arguments);
  const st = S.ministerios;
  if (st && st.justicia) {
    if (st.justicia.palancas.jueces === "afines") aplicarEfectos({ legitimidad: -0.3 });
    if (st.justicia.palancas.jueces === "acuerdo" && typeof moverGobernadores === "function") moverGobernadores(0.3);
    // compras abiertas: baja el riesgo de escándalo de todos los ministros
    if (st.desregulacion && st.desregulacion.activos.includes("compras")) for (const m of S.gabinete) m.riesgo = Math.max(0, m.riesgo - 0.25);
    if (st.desregulacion && st.desregulacion.activos.includes("organismos") && typeof moverActor === "function") moverActor("cgt", -0.5);
  }
  return r;
};

// cada decisión de ministerio suma una señal al rumbo: +1 pro mercado, -1 estatista
const RUMBO_PROGRAMAS = { hojarasca: [1, 1], organismos: [1, 2], tramites: [1, 0.5], compras: [1, 0.5], cooperativas: [-1, 1], hospitales: [-1, 0.5], tarjeta: [-1, 0.5], auh: [-1, 0.5] };
const RUMBO_PALANCAS = { "ritmoDesreg:shock": [1, 2], "ritmoDesreg:consenso": [-1, 0.5], "precios:libre": [1, 1], "precios:acuerdo": [-1, 1], "precios:publica": [-1, 1.5], "paritaria:baja": [1, 1], "paritaria:alta": [-1, 1], "planes:directa": [1, 0.5], "planes:organizaciones": [-1, 0.5] };
function senalRumbo(s, txt) { if (s && typeof registrarRumbo === "function") registrarRumbo(s[0], s[1], txt); }
const _toggleProgramaMinHoy = toggleProgramaMin;
toggleProgramaMin = function (minId, progId) {
  const st = S.ministerios && S.ministerios[minId], antes = st && st.activos.includes(progId);
  const r = _toggleProgramaMinHoy.apply(this, arguments);
  if (r && r.ok && RUMBO_PROGRAMAS[progId]) { const [sg, p] = RUMBO_PROGRAMAS[progId]; senalRumbo([antes ? -sg : sg, p], r.msg); }
  return r;
};
const _fijarPalancaHoy = fijarPalanca;
fijarPalanca = function (minId, palId, opId) {
  const r = _fijarPalancaHoy.apply(this, arguments);
  if (r && r.ok) {
    senalRumbo(RUMBO_PALANCAS[palId + ":" + opId], r.msg);
    if (palId === "jueces" && opId === "afines" && typeof moverActor === "function") moverActor("corte", -6);
    if (palId === "ritmoDesreg" && opId === "shock" && typeof moverActor === "function") { moverActor("mercados", 6); moverActor("cgt", -8); }
  }
  return r;
};
