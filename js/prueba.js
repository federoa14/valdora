// =============================================================
//  VALDORA - Partida de prueba: presidente electo
//  Juega la campaña presidencial en piloto automático con el
//  motor real (mismas acciones, internas, debates y elecciones
//  que una partida normal) hasta ganar, y deja la partida en el
//  primer mes del mandato: Congreso, gobernadores, gabinete e
//  indicadores armados. Sirve para probar el gobierno sin jugar
//  seis meses de campaña. Se abre con ?prueba=presidente o desde
//  el panel de Partidas.
// =============================================================

const CFG_PRUEBA = { nombre: "Julia Montenegro", ideo: 45, carisma: 7, oratoria: 6, gestion: 6, negociacion: 5,
  objetivo: "presidente", camino: "sumarse", partido: "MNJ", nombrePartido: "", tipoInterna: null, era: "hoy", precampana: 0, legajoId: null };

// una semana de campaña con criterio razonable: inscribirse o ganar la interna, plata, y recorrer las provincias grandes
function _semanaPrueba() {
  const prov = PROVINCIAS.slice().sort((a, b) => b.pob - a.pob).slice(0, 10).map(p => p.id);
  let t = 0;
  while (S.ap > 0 && t++ < 14) {
    const ap = S.ap;
    if (S.tipoInterna === "avales" && !S.internaResuelta && (S.avales || 0) < S.avalesNecesarios && t < 8) ejecutarAccion("avales", {});
    else if (!S.internaResuelta && S.tipoInterna === "dedo" && t < 4) ejecutarAccion("lealtad", {});
    else if (!S.internaResuelta && S.tipoInterna === "cerrada" && t < 4) ejecutarAccion("comites", {});
    else if (S.jugador.plata < 1.5) ejecutarAccion("recaudar", {});
    else if (t % 4 === 0) ejecutarAccion("militantes", {});
    else ejecutarAccion("recorrida", { prov: prov[(S.semana * 3 + t) % prov.length] });
    if (S.ap === ap) break; // la acción no se pudo hacer: no insistir
  }
}

// juega campañas automáticas hasta ganar (o hasta agotar los intentos); devuelve true si quedó como presidente electo
function partidaPresidenteElecto(cfg) {
  const base = Object.assign({}, CFG_PRUEBA, cfg || {});
  for (let intento = 1; intento <= 25; intento++) {
    iniciarPartida(Object.assign({}, base));
    let g = 0;
    while (S.fase === "campana" && !S.perdio && g++ < 60) { _semanaPrueba(); terminarSemana(); }
    if (S.fase === "gobierno" && !S.perdio) {
      S.partidaPrueba = true;
      log("Partida de prueba: la campaña se jugó en piloto automático. Arrancás como presidente electo, con el mandato por empezar.", "info");
      return true;
    }
  }
  return false;
}
