// =============================================================
//  VALDORA - Mecánicas electorales del Departamento de Historia
//  1.3 voto bronca y confianza en los partidos
//  1.4 coalición con socios que tienen líneas rojas
//  1.6 entrega anticipada como salida a la caída
//  1.10 PASO de medio término que mueven los mercados
//  2.17 bajarse del balotaje · 2.18 pacto de balotaje
//  Los nombres son ficticios; el origen histórico está en docs/historia.
// =============================================================

const CONFIANZA_ERA = { "1983": 72, "1989": 50, "2001": 25, "2015": 50, hoy: 40 };
const PARTIDOS_TRADICIONALES = new Set(["MNJ", "UR", "FC"]);
const PARTIDOS_ANTISISTEMA = new Set(["LY", "NUEVO"]);

function confianzaBase() { return CONFIANZA_ERA[(S && S.cfg && S.cfg.era) || "hoy"] || 45; }
function factorBronca() { const c = S && S.confianza != null ? S.confianza : 60; return Math.max(0, Math.min(1, (45 - c) / 45)); }

// ---------- Inicio de la partida ----------
const _iniciarPartidaHist = iniciarPartida;
iniciarPartida = function (cfg) {
  _iniciarPartidaHist.apply(this, arguments);
  if (S) { S.confianza = confianzaBase(); S.pactoBalotaje = null; S.coalicion = null; }
};

// ---------- 1.3 Voto bronca ----------
// con la confianza baja, los partidos tradicionales pierden y lo nuevo o antisistema crece
const _utilidadHist = utilidad;
utilidad = function (c, grupo, prov) {
  const u = _utilidadHist.apply(this, arguments);
  if (!S || S.fase !== "campana") return u;
  const k = factorBronca();
  if (!k) return u;
  let d = 0;
  if (PARTIDOS_TRADICIONALES.has(c.partido)) d -= 0.35 * k;
  if (PARTIDOS_ANTISISTEMA.has(c.partido)) d += 0.35 * k * (grupo.id === "jovenes" ? 1.5 : 1);
  return u + d * (grupo.volatil || 1);
};

function moverConfianza(d, motivo) {
  if (S.confianza == null) S.confianza = confianzaBase();
  const antes = S.confianza;
  S.confianza = Math.max(0, Math.min(100, S.confianza + d));
  if (motivo && antes >= 35 && S.confianza < 35) log(`La confianza en los partidos cae a ${Math.round(S.confianza)}: crece el voto bronca. ${motivo}`, "aviso");
}

// ---------- 2.17 y 2.18: pacto y bajarse del balotaje ----------
const _eleccionGeneralHist = eleccionGeneral;
eleccionGeneral = function () {
  const balAntes = S.balotaje;
  const ev = _eleccionGeneralHist.apply(this, arguments);
  if (!balAntes && S.balotaje && S.fase === "campana" && !S.perdio && S.resultadoGeneral) {
    const orden = Object.entries(S.resultadoGeneral.nac).sort((a, b) => b[1] - a[1]);
    const enBal = orden.slice(0, 2).map(x => x[0]);
    const tercero = orden.find(([id]) => !enBal.includes(id));
    const rival = S.candidatos.find(c => c.id === enBal.find(id => id !== "yo"));
    if (tercero) {
      const c = S.candidatos.find(x => x.id === tercero[0]);
      S.pactoBalotaje = { tercero: c.id, nombre: c.nombre, partido: c.partido, pct: tercero[1], hecho: false, primero: orden[0][0] === "yo", rival: rival ? rival.id : null };
    }
  }
  return ev;
};

// afinidad ideológica entre el tercero y vos (0 a 1)
function afinidadTercero() {
  const P = S.pactoBalotaje; if (!P) return 0;
  const t = S.candidatos.find(c => c.id === P.tercero), yo = S.jugador;
  return Math.max(0.1, 1 - Math.abs((t ? t.ideo : 50) - yo.ideo) / 55);
}

// encuesta de balotaje: vos contra el rival
function encuestaBalotaje() {
  const cands = S.candidatos.filter(c => c.activo);
  const n = resultadosNacionales(cands).nac;
  return { yo: n.yo || 0, rival: Object.entries(n).filter(([k]) => k !== "yo").reduce((a, [, v]) => Math.max(a, v), 0) };
}
function puedeBajarse() {
  const P = S.pactoBalotaje;
  if (!P || P.hecho || !S.balotaje || S.fase !== "campana" || !P.primero) return false;
  const e = encuestaBalotaje();
  return e.rival - e.yo > 15;
}

const LINEAS_ROJAS = {
  fondo: { txt: "no firmar nada con el Fondo", viola: o => (o.act && o.act.fmi > 0) },
  social: { txt: "no recortar universidades, salarios ni planes sociales", viola: o => (o.grp && ((o.grp.estatales || 0) < -0.2 || (o.grp.jovenes || 0) < -0.2 || (o.grp.informales || 0) < -0.2)) },
  impuestos: { txt: "no subir impuestos ni retenciones", viola: o => (o.act && ((o.act.campo || 0) < -10 || (o.act.industria || 0) < -10)) || (o.grp && (o.grp.empresarios || 0) < -0.2) },
  instituciones: { txt: "no avanzar sobre la Justicia ni la prensa", viola: o => (o.act && ((o.act.corte || 0) < -10 || (o.act.prensa || 0) < -10)) },
};
function lineaRojaPara(ideo) { return ideo < 40 ? (ideo < 25 ? "fondo" : "social") : ideo > 62 ? "impuestos" : "instituciones"; }

// op: "cargos" (ministerios), "programa" (programa común) o "nada"
function pactarBalotaje(op) {
  const P = S.pactoBalotaje;
  if (!P || P.hecho) return { ok: false, msg: "No hay pacto para negociar." };
  P.hecho = true;
  const yo = S.jugador, af = afinidadTercero();
  const t = { cargos: 0.38, programa: 0.26, nada: 0 }[op] || 0;
  if (t) {
    for (const g of GRUPOS) yo.sym[g.id] = (yo.sym[g.id] || 0) + t * af;
    const linea = lineaRojaPara(PARTIDOS[P.partido] ? PARTIDOS[P.partido].ideo : 50);
    S.coalicionPend = { partido: P.partido, lider: P.nombre, lealtad: op === "cargos" ? 70 : 60, linea, ministerios: op === "cargos" };
    if (op === "cargos") { S.riesgo = (S.riesgo || 0) + 4; yo.imagen -= 1; }
    const msg = `${P.nombre} (${PARTIDOS[P.partido].corto}) te apoya en el balotaje ${op === "cargos" ? "a cambio de ministerios" : "con un programa común"}. Su línea roja: ${LINEAS_ROJAS[linea].txt}. ${af > 0.6 ? "Sus votantes te siguen sin problema." : "A muchos de sus votantes no les gusta: el traspaso es parcial."}`;
    log(msg, "bueno"); titular(R.pick(MEDIOS).nombre, `Pacto de balotaje: ${P.nombre} se suma a la campaña de ${yo.nombre}.`);
    return { ok: true, msg };
  }
  const msg = `No hacés acuerdos: llegás al balotaje sin deberle nada a nadie. ${P.nombre} deja libertad de acción a sus votantes.`;
  log(msg, "info");
  return { ok: true, msg };
}

function bajarseBalotaje() {
  if (!puedeBajarse()) return { ok: false, msg: "Solo podés bajarte si saliste primero y las encuestas del balotaje te dan más de 15 puntos abajo." };
  const P = S.pactoBalotaje, rival = S.candidatos.find(c => c.id === P.rival);
  P.hecho = true;
  S.perdio = true; S.bajoBalotaje = true;
  S.motivoDerrota = `Te bajaste del balotaje. Saliste primero, pero las encuestas te daban más de 15 puntos abajo. ${rival ? rival.nombre : "Tu rival"} asume sin segunda vuelta y con la legitimidad de origen dañada: dentro de cuatro años vas a tener revancha.`;
  log(S.motivoDerrota, "aviso");
  return { ok: true, msg: S.motivoDerrota };
}

// ---------- 1.4 Coalición con líneas rojas ----------
const _iniciarGobiernoHist = iniciarGobierno;
iniciarGobierno = function () {
  _iniciarGobiernoHist.apply(this, arguments);
  if (S.coalicionPend) {
    S.coalicion = { ...S.coalicionPend, rota: false };
    S.coalicionPend = null;
    const b = S.bloques && S.bloques[S.coalicion.partido];
    if (b) b.relacion = Math.max(b.relacion, 45);
    log(`Gobernás en coalición con ${PARTIDOS[S.coalicion.partido].nombre}${S.coalicion.ministerios ? ", que tiene ministerios en tu gabinete" : ""}. Su línea roja: ${LINEAS_ROJAS[S.coalicion.linea].txt}.`, "info");
  }
};

function romperCoalicion(motivo) {
  const C = S.coalicion; if (!C || C.rota) return null;
  C.rota = true;
  const I = S.ind, P = PARTIDOS[C.partido];
  I.legitimidad = R.clamp(I.legitimidad - 6, 0, 100); I.imagen = R.clamp(I.imagen - 3, 0, 100);
  const b = S.bloques && S.bloques[C.partido]; if (b) b.relacion = -40;
  const txt = `${P.nombre} rompe la coalición: ${motivo} ${C.ministerios ? "Sus ministros renuncian en bloque y" : ""} su bloque pasa a la oposición.`;
  log(txt, "malo"); titular(R.pick(MEDIOS).nombre, `Se rompió la coalición: ${P.corto} deja el gobierno.`);
  return { titulo: "Se rompe la coalición", texto: txt, tipo: "malo" };
}

const _resolverExpedienteHist = resolverExpediente;
resolverExpediente = function (idx, opIdx) {
  const exp = S.expedientes && S.expedientes[idx];
  const d = exp && !exp.resuelto ? DILEMAS.find(x => x.id === exp.id) : null;
  const op = d ? d.opciones[opIdx] : null;
  const r = _resolverExpedienteHist.apply(this, arguments);
  const C = S.coalicion;
  if (op && C && !C.rota) {
    if (LINEAS_ROJAS[C.linea].viola(op)) {
      C.lealtad -= 25;
      const aviso = `${PARTIDOS[C.partido].corto} acusa que cruzaste su línea roja (${LINEAS_ROJAS[C.linea].txt}). Su lealtad cae a ${Math.max(0, Math.round(C.lealtad))}.`;
      log(aviso, "malo");
      if (r) r.msg = `${r.msg || ""} ${aviso}`.trim();
      if (C.lealtad < 20) { const ev = romperCoalicion("no aceptan más que cruces sus líneas rojas."); if (ev && r) r.msg += " " + ev.texto; }
    } else C.lealtad = Math.min(100, C.lealtad + 1);
  }
  return r;
};

// ---------- 1.6, 1.10 y desgaste de la coalición: cada mes de gobierno ----------
const _terminarTrimestreHist = terminarTrimestre;
terminarTrimestre = function () {
  const mesAntes = S.mes || 1;
  const ev = _terminarTrimestreHist.apply(this, arguments) || [];
  if (!S || S.perdio || S.fase !== "gobierno") return ev;
  const I = S.ind;
  // la confianza en los partidos sigue a la imagen del gobierno y castiga los escándalos
  moverConfianza((I.imagen - 45) * 0.03 + (I.legitimidad < 40 ? -0.6 : 0.1), "La gente está harta de la política.");
  // PASO de medio término (dos meses antes de las legislativas): la gran encuesta oficial
  if (mesAntes - inicioMandato() + 1 === 22 && !S.pasoMedio) {
    S.pasoMedio = true;
    const of = R.clamp(I.imagen * 0.75 + R.gauss() * 4, 10, 60), op = R.clamp(45 - (of - 30) * 0.5 + R.gauss() * 3, 15, 55);
    const dif = of - op;
    let txt = `PASO de medio término: el oficialismo saca ${fmt(of)}% contra ${fmt(op)}% de la principal oposición.`, tipo = "info";
    if (dif < -10) {
      const caida = Math.round(I.reservas * 0.12);
      I.reservas = Math.max(0, I.reservas - caida); I.inflacion += 1.5; I.imagen = R.clamp(I.imagen - 3, 0, 100);
      if (S.actoresRel && S.actoresRel.mercados != null) S.actoresRel.mercados = R.clamp(S.actoresRel.mercados - 15, 0, 100);
      txt += ` Perder por más de 10 puntos dispara una corrida: el dólar salta, el Banco Central pierde US$ ${caida.toLocaleString("es-AR")} M de reservas y los mercados apuestan a que te vas.`;
      tipo = "malo";
    } else if (dif > 5) {
      I.reservas += 600; I.imagen = R.clamp(I.imagen + 2, 0, 100);
      if (S.actoresRel && S.actoresRel.mercados != null) S.actoresRel.mercados = R.clamp(S.actoresRel.mercados + 8, 0, 100);
      txt += " Los mercados festejan: sube la Bolsa y baja el riesgo país.";
      tipo = "bueno";
    } else txt += " Resultado ajustado: los mercados esperan la general.";
    log(txt, tipo); titular(R.pick(MEDIOS).nombre, txt.split(":")[0] + ": " + (tipo === "malo" ? "derrota del oficialismo y corrida" : tipo === "bueno" ? "el oficialismo gana" : "final abierto"));
    ev.push({ titulo: "PASO de medio término", texto: txt, tipo });
  }
  // coalición: si te va mal, el socio toma distancia
  const C = S.coalicion;
  if (C && !C.rota) {
    C.lealtad += I.imagen < 35 ? -2.5 : I.imagen > 55 ? 0.5 : -0.3;
    if (C.lealtad < 20) { const e = romperCoalicion("con tu imagen por el piso, prefieren saltar del barco."); if (e) ev.push(e); }
  }
  // entrega anticipada: al borde del estallido y sin legitimidad, aparece la salida
  const borde = ev.some(e => e && e.titulo === "Al borde del estallido");
  if (borde && I.legitimidad < 35 && !S.salidaOfrecida && !S.decisionPendiente) {
    S.salidaOfrecida = true;
    S.decisionPendiente = "salida";
    ev.push({ titulo: "¿Resistir o adelantar?", texto: "La Plaza está llena, tu legitimidad está por el piso y los gobernadores ya no atienden. Tus asesores te plantean tres salidas.", tipo: "aviso", decision: "salida",
      opciones: [["resistir", "Resistir hasta el final", "Si la tensión no baja este trimestre, caés con un final malo."], ["adelantar", "Adelantar las elecciones", "Salida ordenada: entregás el mando antes y conservás prestigio para volver."], ["renunciar", "Renunciar", "La Asamblea Legislativa elige un sucesor. La calle se calma, tu carrera queda golpeada."]] });
  }
  return ev;
};

const _resolverDecisionHist = resolverDecision;
resolverDecision = function (tipo, opcion) {
  if (tipo !== "salida") return _resolverDecisionHist.apply(this, arguments);
  S.decisionPendiente = null;
  const I = S.ind;
  if (opcion === "adelantar") {
    S.perdio = true; S.salidaOrdenada = true;
    S.motivoDerrota = "Adelantaste las elecciones y entregaste el mando antes de tiempo. No terminaste el mandato, pero evitaste el estallido: la historia te recuerda como el que eligió una salida ordenada, y tu carrera puede seguir.";
    log(S.motivoDerrota, "aviso");
    return { msg: S.motivoDerrota };
  }
  if (opcion === "renunciar") {
    S.perdio = true;
    S.motivoDerrota = "Presentaste la renuncia. La Asamblea Legislativa elige un presidente provisional para terminar el mandato. La calle se calma, pero tu nombre queda asociado a la crisis.";
    log(S.motivoDerrota, "malo");
    return { msg: S.motivoDerrota };
  }
  I.legitimidad = R.clamp(I.legitimidad + 2, 0, 100);
  const msg = "Decidís resistir. Cadena nacional, llamado al diálogo y a la calma. Si la tensión no baja antes del cierre del trimestre, no hay vuelta atrás.";
  log(msg, "aviso");
  return { msg };
};

// ---------- La confianza también se mueve en la campaña ----------
const _terminarSemanaHist = terminarSemana;
terminarSemana = function () {
  const ref = S && S.log ? S.log[0] : null;
  const ev = _terminarSemanaHist.apply(this, arguments);
  if (S && S.fase === "campana" && S.log) {
    for (const l of S.log) { if (l === ref) break; if (/ESC[ÁA]NDALO|carpeta|corrupci/i.test(l.txt)) moverConfianza(-2, "Otro escándalo más en la campaña."); }
    if (S.confianza != null) S.confianza += (confianzaBase() - S.confianza) * 0.05;
  }
  return ev;
};
