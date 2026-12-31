// =============================================================
//  VALDORA - Asumir directamente
//  Al crear la partida se elige: ir a elecciones (la campaña de
//  siempre) o asumir ya. Si asumís, la campaña se juega sola con
//  el motor real y arrancás en el primer mes del cargo, con el
//  Congreso, la Legislatura o el Concejo que salió de esa elección.
// =============================================================

// empuje: cuánto ayuda el piloto automático (crece si los intentos anteriores no alcanzaron)
function _semanaAsumir(empuje) {
  const yo = S.jugador, zonas = PROVINCIAS.slice().sort((a, b) => b.pob - a.pob).slice(0, 10).map(p => p.id);
  if (empuje) {
    if (S.tipoInterna === "avales") S.avales = Math.max(S.avales || 0, S.avalesNecesarios);
    if (!S.internaResuelta) { if (S.tipoInterna === "dedo") S.lealtad = 100; if (S.tipoInterna === "cerrada") S.apoyoInterno = Math.max(S.apoyoInterno || 0, 90); }
    for (const p in yo.know) yo.know[p] = Math.min(1, yo.know[p] + 0.04 * empuje);
    yo.imagen = Math.max(yo.imagen, 3 * empuje); S.riesgo = Math.min(S.riesgo || 0, 5);
  }
  for (let t = 0; S.ap > 0 && t < 14; t++) {
    const ap = S.ap;
    if (S.tipoInterna === "avales" && !S.internaResuelta && (S.avales || 0) < S.avalesNecesarios && t < 8) ejecutarAccion("avales", {});
    else if (!S.internaResuelta && S.tipoInterna === "dedo" && t < 4) ejecutarAccion("lealtad", {});
    else if (!S.internaResuelta && S.tipoInterna === "cerrada" && t < 4) ejecutarAccion("comites", {});
    else if (yo.plata < 1.5) ejecutarAccion("recaudar", {});
    else if (t % 4 === 0) ejecutarAccion("militantes", {});
    else ejecutarAccion("recorrida", { prov: zonas[(S.semana * 3 + t) % zonas.length] });
    if (S.ap === ap) break;
  }
}
function asumirDirecto(cfg) {
  for (let i = 0; i < 24; i++) {
    iniciarPartida(Object.assign({}, cfg, { precampana: 0 }));
    for (let g = 0; S.fase === "campana" && !S.perdio && g < 60; g++) { _semanaAsumir(i < 2 ? 1 : i); terminarSemana(); }
    if (S.fase !== "campana" && !S.perdio) { S.asumioDirecto = true; S.riesgo = Math.min(S.riesgo || 0, 8); log("Elegiste asumir directamente: la campaña se jugó sola y arrancás en el cargo.", "info"); return true; }
  }
  return false;
}
