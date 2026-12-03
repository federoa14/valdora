// =============================================================
//  VALDORA - Indicadores de los ministerios nuevos (Justicia y
//  Desregulación y Transformación del Estado)
// =============================================================
const _indicadoresMinHoy = indicadoresMin;
indicadoresMin = function (id) {
  const st = S.ministerios && S.ministerios[id];
  if (!st || (id !== "justicia" && id !== "desregulacion")) return _indicadoresMinHoy.apply(this, arguments);
  const on = p => st.activos.includes(p), meses = Math.max(0, (S.mes || 1) - 1);
  if (id === "justicia") {
    const j = st.palancas.jueces, vac = Math.round(R.clamp(32 - meses * (j === "concurso" ? 0.4 : j === "acuerdo" ? 1 : 1.3), 3, 40));
    return [["Vacantes en juzgados federales", vac + "%"], ["Duración de una causa penal", (on("acusatorio") ? 2.1 : 3.8).toLocaleString("es-AR") + " años"], ["Presos alojados en comisarías", n0(on("carceles") ? 1200 : 4300)], ["Relación con la Corte", Math.round(relActor("corte"))]];
  }
  const ritmo = st.palancas.ritmoDesreg, k = ritmo === "shock" ? 2 : ritmo === "consenso" ? 0.6 : 1;
  return [["Normas derogadas", n0(on("hojarasca") ? Math.round(meses * 18 * k) : 0)], ["Organismos cerrados o fusionados", n0(on("organismos") ? Math.round(meses * 0.8 * k) : 0)], ["Días para abrir una empresa", on("tramites") ? "3" : "25"], ["Compras del Estado publicadas", on("compras") ? "100%" : "41%"]];
};
