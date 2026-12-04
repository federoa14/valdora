// =============================================================
//  VALDORA - Mecánicas electorales de Historia (segunda parte)
//  · Corrida tras las PASO presidenciales (inspirada en 2019): si
//    el oficialismo pierde las PASO por más de 10 puntos, los
//    mercados se anticipan y el ganador hereda menos reservas y
//    más inflación.
//  · Un rival de la IA se baja del balotaje (inspirada en 2003):
//    si salió primero pero las encuestas lo dan más de 15 puntos
//    abajo, puede retirarse. Ganás sin segunda vuelta, pero asumís
//    con la legitimidad de origen dañada.
//  Solo para la campaña presidencial.
// =============================================================

function esCampanaPresidencial() {
  if (typeof esLocal === "function" && esLocal()) return false;
  const o = S && S.cfg && S.cfg.objetivo;
  return !o || o === "presidente";
}

// ---------- Corrida tras las PASO presidenciales ----------
function votosPorPartido(nac) {
  const v = {};
  for (const id in nac) { const c = S.candidatos.find(x => x.id === id); if (c) v[c.partido] = (v[c.partido] || 0) + nac[id]; }
  return v;
}

const _resolverPASOHist2 = resolverPASO;
resolverPASO = function () {
  const ev = _resolverPASOHist2.apply(this, arguments);
  if (!S || S.perdio || !esCampanaPresidencial() || S.corridaPASO) return ev;
  const era = typeof eraActual === "function" ? eraActual() : null;
  const ofi = era && era.oficialismo;
  if (!ofi) return ev;
  const v = votosPorPartido(resultadosNacionales(S.candidatos.filter(c => c.activo)).nac);
  if (v[ofi] == null) return ev;
  const [opo, pOpo] = Object.entries(v).filter(([k]) => k !== ofi).sort((a, b) => b[1] - a[1])[0] || [];
  if (!opo || pOpo - v[ofi] <= 10) return ev;
  S.corridaPASO = { dif: pOpo - v[ofi], ofi, opo };
  // el oficialismo queda golpeado; el ganador de las PASO suma el efecto arrastre
  for (const c of S.candidatos) {
    if (!c.activo) continue;
    if (c.partido === ofi) c.imagen -= 2;
    if (c.partido === opo) c.imagen += 1;
  }
  const txt = `El oficialismo (${PARTIDOS[ofi].corto}) pierde las PASO por ${fmt(pOpo - v[ofi])} puntos. Al día siguiente hay corrida: el dólar salta, caen los bonos y el Banco Central vende reservas. Quien gane en octubre va a heredar ese golpe.`;
  log(txt, "aviso");
  titular(R.pick(MEDIOS).nombre, "Lunes negro después de las PASO: corrida contra el peso");
  if (ev && ev.texto) { ev.texto += " " + txt; return ev; }
  return ev || { titulo: "Corrida tras las PASO", texto: txt, tipo: "aviso" };
};

// ---------- Un rival se baja del balotaje ----------
const _eleccionGeneralHist2 = eleccionGeneral;
eleccionGeneral = function () {
  const balAntes = S.balotaje;
  const ev = _eleccionGeneralHist2.apply(this, arguments);
  if (balAntes || !S.balotaje || S.perdio || S.fase !== "campana" || !esCampanaPresidencial()) return ev;
  const P = S.pactoBalotaje;
  if (!P || P.primero || !P.rival) return ev; // solo si el rival salió primero
  const e = encuestaBalotaje();
  if (e.yo - e.rival <= 15 || R.rand() > 0.6) return ev;
  const rival = S.candidatos.find(c => c.id === P.rival);
  P.hecho = true;
  S.rivalSeBajo = { nombre: rival ? rival.nombre : "Tu rival", partido: rival ? rival.partido : null };
  if (rival) rival.activo = false;
  S.balotaje = false;
  const texto = `${ev && ev.texto ? ev.texto + " " : ""}Sorpresa: ${S.rivalSeBajo.nombre} salió primero, pero las encuestas lo daban más de 15 puntos abajo en el balotaje y se baja de la segunda vuelta. Sos presidente sin balotaje, pero con los votos de la primera vuelta y una legitimidad de origen en duda.`;
  return finElecciones("yo", texto);
};

const _iniciarGobiernoHist2 = iniciarGobierno;
iniciarGobierno = function () {
  _iniciarGobiernoHist2.apply(this, arguments);
  if (S.rivalSeBajo && !S.rivalSeBajo.aplicado) {
    S.rivalSeBajo.aplicado = true;
    S.ind.legitimidad = R.clamp(S.ind.legitimidad - 15, 0, 100);
    S.ind.imagen = R.clamp(S.ind.imagen - 4, 0, 100);
    log(`Asumís sin haber ganado un balotaje: ${S.rivalSeBajo.nombre} se bajó. La oposición dice que sos un presidente débil; vas a tener que construir legitimidad con hechos.`, "aviso");
  }
  if (S.corridaPASO && !S.corridaPASO.aplicada) {
    S.corridaPASO.aplicada = true;
    const caida = Math.round(S.ind.reservas * 0.12);
    S.ind.reservas = Math.max(0, S.ind.reservas - caida);
    S.ind.inflacion += 1.2;
    log(`Heredás la corrida de las PASO: el Banco Central perdió US$ ${caida.toLocaleString("es-AR")} M de reservas y la inflación se aceleró.`, "aviso");
  }
};
