// =============================================================
//  VALDORA - Reelección: buscar otro mandato sin volver a la
//  campaña manual. Mientras gobernás, la campaña se hace sola con
//  tu gestión (aprobación, economía, servicios, leyes, escándalos);
//  tu equipo solo te sugiere visitas y vos aceptás o no.
//
//  Calendario (meses del mandato; el mes 1 es diciembre):
//   - mes 41: te preguntan si vas por la reelección (podés decidir
//     desde el mes 37 en la tarjeta de reelección)
//   - meses 42 a 47: campaña automática y sugerencias del equipo
//   - mes 45: cierre de listas y PASO (o gran encuesta en lo local)
//   - fin del mes 47 (octubre): elección general con noche electoral
//   - fin del mes 48 (noviembre): balotaje, si hace falta (presidente)
//   - si ganás, asumís otro mandato con el mismo país, Congreso,
//     gabinete y caja; el contador de meses sigue corriendo
//
//  Límites: presidente, una reelección consecutiva (art. 90; una más
//  si se aprobó la reforma); gobernador e intendente según la
//  Constitución provincial (una reelección por defecto, indefinida si
//  se reformó); diputados y senadores, sin límite.
// =============================================================

const REEL = { anunciar: 37, aviso: 41, campana: 42, cierreListas: 45, paso: 45, eleccion: 47, balotaje: 48 };
const FASES_GOB_REEL = ["gobierno", "gobiernoLocal", "legislador"];

function reel() {
  if (!S) return null;
  if (!S.reel) S.reel = { decision: null, estado: null, puntos: 0, visitas: {}, nvis: {}, sugerencias: [], historial: [], preguntado: 0 };
  return S.reel;
}
function enGobiernoReel() { return !!(S && FASES_GOB_REEL.includes(S.fase)); }

// ---------- Límites de reelección ----------
function limiteMandatos() {
  const o = S.cfg.objetivo;
  if (o === "legislador") return Infinity;
  if (o === "presidente") return 2 + (S.reeleccionHabilitada ? 1 : 0);
  if (S.flagsLocal && S.flagsLocal.reeleccion) return Infinity;
  const T = typeof territorioDeCfg === "function" ? territorioDeCfg(S.cfg) : null;
  const r = T && T.L && T.L.reeleccion ? String(T.L.reeleccion) : "";
  if (/indefinida/.test(r)) return Infinity;
  if (/no inmediata/.test(r)) return 1;
  return 2;
}
function reelegible() { return enGobiernoReel() && mandatoN() < limiteMandatos(); }
function textoLimite() {
  const o = S.cfg.objetivo, lim = limiteMandatos(), n = mandatoN();
  if (lim === Infinity) return o === "legislador" ? "Los legisladores pueden ser reelectos sin límite." : "Tenés reelección indefinida.";
  if (lim === 1) return "La Constitución provincial no permite la reelección inmediata.";
  const cargo = o === "presidente" ? "presidente" : o === "gobernador" ? "gobernador" : "intendente";
  const regla = o === "presidente" ? (S.reeleccionHabilitada ? "Con la reforma, la Constitución permite dos reelecciones seguidas." : "La Constitución permite una sola reelección consecutiva (art. 90).") : "La Constitución provincial permite una sola reelección consecutiva.";
  return n < lim ? `${regla} Estás en tu ${n}.º mandato como ${cargo}: podés ir por otro.` : `${regla} Ya cumplís ${n} mandatos seguidos: no podés presentarte de nuevo. Podés seguir tu carrera en otro cargo.`;
}

// ---------- Cuánto te vota la gente: la gestión es la campaña ----------
function aprobacionReel() { return S.fase === "legislador" ? S.leg2.imagen : S.ind.imagen; }
function partesReel() {
  const p = [], o = S.cfg.objetivo, I = S.ind, Rl = reel();
  const ap = aprobacionReel();
  p.push([`Aprobación de tu gestión (${Math.round(ap)}%)`, 8 + ap * 0.62]);
  p.push(["Aparato del Estado y candidato conocido", 2.5]);
  if (S.fase !== "legislador") {
    p.push(["Legitimidad", ((I.legitimidad != null ? I.legitimidad : 50) - 50) * 0.06]);
    if (S.fase === "gobierno") {
      p.push(["Inflación", -R.clamp((I.inflacion - 2.5) * 1.2, -3, 8)]);
      p.push(["Desempleo", -R.clamp((I.desempleo - 8) * 0.4, -2, 4)]);
      p.push(["Crecimiento", R.clamp(I.crecimiento * 0.6, -3, 3)]);
    } else {
      p.push(["Servicios y obras", R.clamp((I.servicios - 50) * 0.06, -3, 3)]);
      p.push(["Inseguridad", -R.clamp((I.inseguridad - 55) * 0.04, -2, 2)]);
      if (S.sueldosImpagos > 0 || I.caja < 0) p.push(["Sueldos atrasados y caja en rojo", -Math.min(6, (S.sueldosImpagos || 0) * 3 + (I.caja < 0 ? 2 : 0))]);
    }
    p.push(["Tensión social", -Math.max(0, I.tension - 60) * 0.12]);
    p.push(["Escándalos y aportantes", -Math.min(4, (S.riesgo || 0) * 0.03)]);
  } else {
    const L = S.leg2;
    p.push(["Influencia en la Cámara", R.clamp((L.influencia - 30) * 0.05, -2, 3)]);
    p.push(["Leyes propias y votos decisivos", Math.min(3, (L.leyesPropias || 0) * 0.5) + Math.min(2, (L.decisivo || 0) * 0.2)]);
  }
  if (typeof perfilActual === "function") { const P = perfilActual(); if (P && P.prestigio) p.push(["Trayectoria", R.clamp(P.prestigio * 0.04, -3, 3)]); }
  if (Rl.puntos) p.push(["Campaña de tu equipo y visitas", Rl.puntos]);
  return p.filter(([, v]) => Math.abs(v) >= 0.05);
}
function proyeccionReel() { return R.clamp(partesReel().reduce((a, [, v]) => a + v, 0), 6, 72); }

function rivalesReel() {
  const yo = S.jugador, prev = (S.resultadoGeneral && S.resultadoGeneral.nac) || {};
  const rs = S.candidatos.filter(c => !c.esJugador && c.partido !== yo.partido && PARTIDOS[c.partido]);
  rs.sort((a, b) => (prev[b.id] || 0) - (prev[a.id] || 0));
  return rs.slice(0, 4);
}

// arma { nac, porProv } con los mismos candidatos y zonas del mapa (sirve para la noche electoral)
function calcularEleccionReel(conRuido, balotajeIds) {
  const Rl = reel(), prev = S.resultadoGeneral || { nac: {}, porProv: {} }, pn = prev.nac || {};
  const g = s => (conRuido ? R.gauss() * s : 0);
  const rivales = balotajeIds ? S.candidatos.filter(c => !c.esJugador && balotajeIds.includes(c.id)) : rivalesReel();
  const ap = aprobacionReel();
  const yoNac = balotajeIds
    ? R.clamp(50 + (ap - 47) * 0.6 + Rl.puntos * 0.4 + ((S.ind && S.ind.legitimidad != null ? S.ind.legitimidad : 50) - 50) * 0.04 + g(2.5), 15, 85)
    : R.clamp(proyeccionReel() + g(2.2), 4, 80);
  // con la gestión en baja, el voto opositor se concentra en el principal rival (y algo en el segundo)
  const principal = rivales[0], segundo = rivales[1];
  const conc = c => c === principal ? 1 + Math.max(0, 55 - ap) * 0.04 : c === segundo ? 1 + Math.max(0, 50 - ap) * 0.015 : 1;
  const porProv = {}, acum = { yo: 0 }; let totPob = 0;
  for (const c of rivales) acum[c.id] = 0;
  for (const z of PROVINCIAS) {
    const pz = (prev.porProv && prev.porProv[z.id]) || pn;
    const desvio = pz.yo != null && pn.yo != null ? (pz.yo - pn.yo) * 0.6 : 0;
    const yz = R.clamp(yoNac + desvio + (Rl.visitas[z.id] || 0) + g(2), 3, 92);
    const pesos = rivales.map(c => Math.max(1, pz[c.id] != null ? pz[c.id] : (pn[c.id] || 4)) * (conRuido ? Math.max(0.6, 1 + R.gauss() * 0.08) : 1) * conc(c));
    const tp = pesos.reduce((a, v) => a + v, 0) || 1;
    const out = { yo: yz };
    rivales.forEach((c, i) => { out[c.id] = (100 - yz) * pesos[i] / tp; });
    porProv[z.id] = out;
    const w = z.pob || 1; totPob += w;
    for (const id in out) acum[id] += out[id] * w;
  }
  const nac = {};
  for (const id in acum) nac[id] = acum[id] / (totPob || 1);
  return { nac, porProv };
}

// ---------- La campaña automática y las sugerencias del equipo ----------
function campanaAutomaticaMes() {
  const Rl = reel(), ap = aprobacionReel();
  const pts = 0.35 + R.clamp((ap - 45) * 0.02, -0.3, 0.4);
  Rl.puntos = +(Rl.puntos + pts).toFixed(2);
  Rl.parte = pts >= 0.5 ? "Tu equipo aprovecha la buena gestión: las inauguraciones y los anuncios se convierten en campaña." : pts >= 0.25 ? "Tu equipo hace campaña con lo que hay: actos de gestión, redes y entrevistas." : "Con la imagen en baja, la campaña cuesta: tu equipo se dedica a contener a los propios.";
}

const TIPOS_SUG = {
  presidente: [["recorrida", "Recorrida por {Z}", "Caminata, mates y foto con vecinos."], ["acto", "Acto con el gobernador en {Z}", "Llena una plaza y suma aparato."], ["obra", "Inaugurar una obra en {Z}", "Rinde más, pero sale de la caja (algo de déficit)."], ["medios", "Entrevistas con medios de {Z}", "Radio y tele locales."]],
  gobernador: [["recorrida", "Recorrida por {Z}", "Caminata con los intendentes del departamento."], ["obra", "Inaugurar una obra en {Z}", "Rinde más, pero sale de la caja."], ["acto", "Acto en {Z}", "Militancia y fiscales para el día de la elección."], ["medios", "Radios de {Z}", "Entrevistas en las radios del departamento."]],
  intendente: [["recorrida", "Timbreo en {Z}", "Puerta a puerta con los concejales."], ["obra", "Inaugurar una obra en {Z}", "Rinde más, pero sale de la caja."], ["acto", "Reunión con vecinalistas de {Z}", "Los referentes del barrio mueven votos."], ["medios", "Caminata por el centro comercial de {Z}", "Comerciantes y foto en las redes."]],
  legislador: [["recorrida", "Recorrida por {Z}", "Charla con productores e intendentes."], ["acto", "Acto en {Z}", "Presentás la lista con los candidatos locales."], ["medios", "Medios de {Z}", "Entrevistas en radios y portales locales."]],
};
function generarSugerencias() {
  const Rl = reel(), proy = calcularEleccionReel(false);
  const zonas = PROVINCIAS.map(z => {
    const p = proy.porProv[z.id] || {}, riv = Math.max(0, ...Object.entries(p).filter(([k]) => k !== "yo").map(([, v]) => v));
    const margen = (p.yo || 0) - riv;
    // donde se define: zonas grandes y parejas, o donde perdés por poco
    const score = (z.pob || 1) * (1 + Math.max(0, 15 - Math.abs(margen)) / 5) / (1 + (Rl.nvis[z.id] || 0));
    return { z, score, margen };
  }).sort((a, b) => b.score - a.score);
  const tipos = TIPOS_SUG[S.cfg.objetivo] || TIPOS_SUG.presidente;
  Rl.sugerencias = zonas.slice(0, 2).map((x, i) => {
    const t = tipos[(mesDelMandato() + i * 2) % tipos.length];
    return { id: `s${S.mes}_${i}`, zona: x.z.id, nombreZona: x.z.nombre, tipo: t[0], titulo: t[1].replace("{Z}", x.z.nombre), desc: t[2],
      motivo: x.margen < 0 ? `Ahí vas ${fmt(-x.margen)} puntos abajo.` : x.margen < 8 ? `Ahí está parejo: sacás ${fmt(x.margen)} de ventaja.` : "Es de las zonas con más votantes." };
  });
}
function costoSugerencia() { return typeof agendaMax === "function" && agendaMax() > 0 ? 1 : 0; }
function aceptarSugerencia(id) {
  const Rl = reel(), s = Rl.sugerencias.find(x => x.id === id);
  if (!s) return { ok: false, msg: "Esa sugerencia ya no está." };
  const c = costoSugerencia();
  if (c && agendaDisponible() < c) return { ok: false, msg: "No te queda agenda este mes. Terminá el mes o dejá pasar la sugerencia." };
  if (c) S.agenda -= c;
  const n = Rl.nvis[s.zona] || 0;
  let bono = (s.tipo === "obra" ? 3.6 : s.tipo === "acto" ? 3 : 2.5) / (1 + 0.5 * n);
  if (s.tipo === "obra") { if (S.fase === "gobierno") S.ind.deficit += 0.03; else if (S.ind && S.ind.caja != null) S.ind.caja -= 2; }
  Rl.visitas[s.zona] = +((Rl.visitas[s.zona] || 0) + bono).toFixed(2);
  Rl.nvis[s.zona] = n + 1;
  Rl.puntos = +(Rl.puntos + 0.15).toFixed(2);
  Rl.sugerencias = Rl.sugerencias.filter(x => x.id !== id);
  const msg = `${s.titulo}: sumás alrededor de ${fmt(bono)} puntos en ${s.nombreZona}.`;
  log(`Campaña: ${msg}`, "bueno");
  return { ok: true, msg };
}
function rechazarSugerencia(id) {
  const Rl = reel();
  Rl.sugerencias = Rl.sugerencias.filter(x => x.id !== id);
  return { ok: true, msg: "Tu equipo toma nota: esta vez no." };
}

// ---------- Decidir ----------
function puedeAnunciarReel() {
  const Rl = reel(), m = mesDelMandato();
  return reelegible() && !S.terminoMandato && m >= REEL.anunciar && m <= REEL.cierreListas && Rl.estado !== "campana";
}
function anunciarReeleccion(si) {
  const Rl = reel(), m = mesDelMandato();
  if (si) {
    if (!reelegible()) return { ok: false, msg: textoLimite() };
    if (m > REEL.cierreListas) return { ok: false, msg: "Ya cerró la presentación de listas." };
    Rl.decision = "si"; Rl.estado = "campana";
    if (m >= REEL.campana && !Rl.sugerencias.length) generarSugerencias();
    log("Anunciaste que vas por la reelección. Tu equipo arma la campaña con lo que hacés en el gobierno.", "bueno");
    return { ok: true, msg: m < REEL.campana ? `Anunciaste que vas por la reelección. La campaña arranca en el mes ${REEL.campana} y la hace tu equipo con tu gestión: vos seguí gobernando. Cada tanto te van a sugerir visitas.` : "Anunciaste que vas por la reelección. Tu equipo ya está en campaña con tu gestión; mirá sus sugerencias de visitas en la tarjeta de reelección." };
  }
  Rl.decision = "no"; Rl.estado = "no"; Rl.sugerencias = [];
  log("Anunciaste que no vas a buscar la reelección.", "info");
  return { ok: true, msg: m <= REEL.cierreListas ? `No te presentás. Podés cambiar de idea hasta el mes ${REEL.cierreListas}, cuando cierran las listas.` : "No te presentás a la reelección." };
}
function preguntaReel(mn) {
  const Rl = reel(); Rl.preguntado = mn;
  const ultimo = mn >= REEL.cierreListas;
  const P = Math.round(proyeccionReel());
  return { titulo: ultimo ? "Cierran las listas: ¿vas por la reelección?" : "¿Vas por la reelección?",
    texto: `${ultimo ? "Es el último día para presentar la candidatura." : `Faltan ${REEL.eleccion - mn + 1} meses para las elecciones y el partido quiere saber si sos candidato.`} No hace falta otra campaña como la primera: tu equipo la arma con tu gestión y te sugiere visitas. Hoy la intención de voto estimada es de ${P}%. ${textoLimite()}`,
    tipo: "aviso", decision: "reeleccion",
    opciones: [["si", "Sí, voy por la reelección", "Tu equipo arranca la campaña; vos seguís gobernando."], ...(ultimo ? [] : [["luego", "Todavía no lo anuncio", "Te lo vuelven a preguntar el mes que viene."]]), ["no", "No me presento", "Terminás el mandato y después elegís cómo sigue tu carrera."]] };
}
const _resolverDecisionReel = resolverDecision;
resolverDecision = function (tipo, opcion) {
  if (tipo !== "reeleccion") return _resolverDecisionReel.apply(this, arguments);
  if (opcion === "luego") return { msg: "El partido espera tu definición. Te lo vuelven a preguntar el mes que viene." };
  return anunciarReeleccion(opcion === "si");
};

// ---------- Elecciones ----------
function textoResultado(nac) {
  return Object.entries(nac).sort((a, b) => b[1] - a[1]).map(([id, v]) => `${(S.candidatos.find(c => c.id === id) || {}).nombre || id} ${fmt(v)}%`).join(" · ");
}
function hitoReel(gano, pct, extra) {
  if (typeof registrarHito !== "function") return;
  const f = (typeof FACTOR_CARGO !== "undefined" && FACTOR_CARGO[S.cfg.objetivo]) || 1;
  if (gano) registrarHito({ tipo: "eleccion", txt: `Reelecto ${cargoTexto()} con ${fmt(pct)}%${extra || ""}`, peso: 5 * f, valor: 3.5 });
  else registrarHito({ tipo: "derrota", txt: `Perdió la reelección a ${cargoTexto()} con ${fmt(pct)}%`, peso: Math.min(5, 1 + pct / 8) * f, valor: pct >= 30 ? 0.5 : -1.5 });
  if (S.tray && S.tray.cerrada && typeof guardarLegajo === "function") guardarLegajo();
}
function pasoReel() {
  const p = calcularEleccionReel(true), o = Object.entries(p.nac).filter(([k]) => k !== "yo").sort((a, b) => b[1] - a[1])[0];
  const local = esLocal();
  const yo = p.nac.yo, op = o ? o[1] : 0, quien = o ? (S.candidatos.find(c => c.id === o[0]) || {}).nombre : "la oposición";
  return { titulo: local ? "La gran encuesta de agosto" : "PASO", tipo: yo >= op ? "bueno" : "malo",
    texto: `${local ? "La encuesta grande de tu equipo te da" : "Sin competencia interna, sacás"} ${fmt(yo)}% contra ${fmt(op)}% de ${quien}. ${yo >= op ? "Vas adelante: que la gestión no se caiga." : "Vas abajo: tu equipo te va a pedir más visitas y que la gestión mejore."}` };
}
function eleccionReel() {
  const Rl = reel(), o = S.cfg.objetivo, yo = S.jugador;
  const res = calcularEleccionReel(true);
  Rl.historial.push({ mandato: mandatoN(), anterior: S.resultadoGeneral ? { nac: S.resultadoGeneral.nac } : null });
  S.resultadoGeneral = res;
  const orden = Object.entries(res.nac).sort((a, b) => b[1] - a[1]);
  const pct = res.nac.yo, txt = textoResultado(res.nac);
  const cargo = nombreCargo();
  if (o === "legislador") {
    const C = camLeg(), votos = {};
    if (C.sen) Object.assign(votos, res.nac); else for (const id in res.nac) if (res.nac[id] >= 3) votos[id] = res.nac[id];
    const bancas = C.sen ? repartoSenado(votos) : dHondt(votos, C.bancas);
    const mias = bancas.yo || 0;
    Rl.bancas = bancas;
    if (mias) {
      Rl.estado = "gano";
      const detalle = `: tu lista mete ${mias} ${mias === 1 ? "banca" : "bancas"}`;
      hitoReel(true, pct, detalle);
      return [{ titulo: `¡Reelecto ${cargo}!`, texto: `${C.sen ? "Senadores" : "Diputados"} por ${C.prov}: ${txt}. Encabezás la lista${detalle}. Al terminar este mandato jurás otro.`, tipo: "bueno", nocheReel: "general", nocheDesenlace: "gano" }];
    }
    Rl.estado = "perdio"; hitoReel(false, pct);
    return [{ titulo: "Perdiste la reelección", texto: `${C.sen ? "Senadores" : "Diputados"} por ${C.prov}: ${txt}. Tu lista no alcanzó para una banca. Terminás el mandato y te vas.`, tipo: "malo", nocheReel: "general", nocheDesenlace: "perdio" }];
  }
  const [p1, v1] = orden[0], [p2, v2] = orden[1] || ["", 0];
  if (o === "presidente") {
    const primera = v1 >= 45 || (v1 >= 40 && v1 - v2 >= 10);
    if (!primera && (p1 === "yo" || p2 === "yo")) {
      Rl.estado = "balotaje"; Rl.balotajeIds = [p1, p2];
      const rival = S.candidatos.find(c => c.id === (p1 === "yo" ? p2 : p1));
      return [{ titulo: "¡Balotaje!", texto: `Elección general: ${txt}. Nadie llegó al 45% ni al 40% con 10 puntos de ventaja: vas al balotaje contra ${rival ? rival.nombre : "la oposición"} el mes que viene.`, tipo: "aviso", nocheReel: "general", nocheDesenlace: "balotaje" }];
    }
  }
  if (p1 === "yo") {
    Rl.estado = "gano"; hitoReel(true, pct);
    return [{ titulo: `¡Reelecto ${cargo}!`, texto: `${o === "presidente" ? "Elección general" : `Elección para ${cargo} de ${nombreTerritorio()}`}: ${txt}. ${o === "presidente" ? "Ganás en primera vuelta." : "Sos el más votado."} Al terminar este mandato asumís otro.`, tipo: "bueno", nocheReel: "general", nocheDesenlace: "gano" }];
  }
  Rl.estado = "perdio"; hitoReel(false, pct);
  return [{ titulo: "Perdiste la reelección", texto: `${o === "presidente" ? "Elección general" : `Elección para ${cargo} de ${nombreTerritorio()}`}: ${txt}. ${o === "presidente" ? "Quedaste afuera del balotaje." : "Ganó otro candidato."} Terminás el mandato y entregás el gobierno.`, tipo: "malo", nocheReel: "general", nocheDesenlace: "perdio" }];
}
function balotajeReel() {
  const Rl = reel();
  const res = calcularEleccionReel(true, Rl.balotajeIds || []);
  S.resultadoBalotaje = res;
  const pct = res.nac.yo, txt = textoResultado(res.nac).replace(/ · /g, " contra ");
  const gano = Object.entries(res.nac).sort((a, b) => b[1] - a[1])[0][0] === "yo";
  Rl.estado = gano ? "gano" : "perdio";
  hitoReel(gano, pct, gano ? " en el balotaje" : "");
  return [{ titulo: gano ? "¡Reelecto en el balotaje!" : "Perdiste el balotaje", texto: `Balotaje: ${txt}. ${gano ? "Al terminar este mandato asumís el siguiente." : "Entregás el gobierno al terminar el mandato."}`, tipo: gano ? "bueno" : "malo", nocheReel: "balotaje", nocheDesenlace: gano ? "gano" : "perdio" }];
}

// ---------- El nuevo mandato ----------
function moverBancas(cam, n, yoP) {
  const otros = Object.keys(cam).filter(k => k !== yoP);
  for (let i = 0; i < Math.abs(n); i++) {
    const k = otros.filter(o => cam[o] > 0).sort((a, b) => cam[b] - cam[a])[0];
    if (n > 0) { if (!k) break; cam[k]--; cam[yoP] = (cam[yoP] || 0) + 1; }
    else { if ((cam[yoP] || 0) <= 0 || !k) break; cam[yoP]--; cam[k]++; }
  }
}
function renovarCuerpos() {
  const yo = S.jugador, pct = (S.resultadoGeneral && S.resultadoGeneral.nac.yo) || 40; // la boleta legislativa sigue a la primera vuelta
  if (S.fase === "gobierno") {
    // con la presidencia se renuevan la mitad de Diputados y un tercio del Senado: la boleta arrastra
    const sw = (pct - 40) / 100;
    const d = Math.round(128 * sw * 0.6), s = Math.round(24 * sw * 0.5);
    moverBancas(S.dip, d, yo.partido); moverBancas(S.sen, s, yo.partido);
    return ` Con la boleta, tu bloque ${d >= 0 ? "gana" : "pierde"} ${Math.abs(d)} bancas en Diputados y ${Math.abs(s)} en el Senado: ahora tenés ${S.dip[yo.partido] || 0} diputados y ${S.sen[yo.partido] || 0} senadores.`;
  }
  if (S.fase === "gobiernoLocal") {
    const gob = S.cfg.objetivo === "gobernador";
    const rel = { ...(S.legRel || {}) };
    if (S.terr && typeof armarLegislaturaLocal === "function" && armarLegislaturaLocal()) {
      for (const k in rel) if (k in S.legRel) S.legRel[k] = rel[k];
    } else {
      moverBancas(S.leg, Math.round((pct - 40) / 100 * S.legTotal * 0.3), yo.partido);
    }
    return ` ${gob ? "La Legislatura" : "El Concejo"} se renueva con la misma boleta: tu bloque queda con ${S.leg[yo.partido] || 0} de ${S.legTotal} bancas${S.legSen ? ` y ${S.legSen[yo.partido] || 0} de ${S.legSenTotal} en el Senado provincial` : ""}.`;
  }
  if (S.fase === "legislador") {
    const nuevas = (reel().bancas || {}).yo || 0, antes = (S.bancasLista || {}).yo || 0;
    if (S.cam && nuevas !== antes) moverBancas(S.cam, nuevas - antes, yo.partido);
    S.bancasLista = reel().bancas || S.bancasLista;
    return S.cam ? ` Tu bloque queda con ${S.cam[yo.partido] || 0} ${camLeg().miembros}.` : "";
  }
  return "";
}
function nuevoMandato() {
  const Rl = reel(), n = mandatoN() + 1;
  const extra = renovarCuerpos();
  S.mandatoN = n;
  S.inicioMandato = S.mes;
  S.histInicio = Math.max(0, S.hist.length - 1);
  S.terminoMandato = false;
  S.trimestre = Math.ceil(S.mes / 3);
  delete S.listaMedio; delete S.listaOfrecida; delete S.pasoMedio;
  if (S.fase === "legislador") { S.leg2.imagen = R.clamp(S.leg2.imagen + 3, 0, 100); S.leg2.influencia = R.clamp(S.leg2.influencia + 3, 0, 100); }
  else { S.ind.imagen = R.clamp(S.ind.imagen + 3, 0, 100); S.ind.legitimidad = R.clamp(S.ind.legitimidad + 6, 0, 100); }
  if (S.fase === "gobierno" && typeof generarExpedientes === "function") generarExpedientes();
  if (S.fase === "gobiernoLocal" && typeof generarExpLocal === "function") generarExpLocal();
  if (S.fase === "legislador" && typeof generarAgendaLeg === "function") generarAgendaLeg();
  if (typeof agendaMax === "function") S.agenda = agendaMax();
  if (S.tray) S.tray.cerrada = false;
  Object.assign(Rl, { decision: null, estado: null, puntos: 0, visitas: {}, nvis: {}, sugerencias: [], balotajeIds: null, bancas: null, preguntado: 0, parte: "" });
  const txt = `Asumís tu ${n}.º mandato como ${cargoTexto()}.${extra} Seguís con el mismo gabinete, la misma caja y los mismos problemas: la luna de miel dura poco.`;
  log(txt, "bueno");
  return { titulo: `Empieza tu ${n}.º mandato`, texto: txt, tipo: "bueno" };
}

// Elección en el acto desde la pantalla final, si no te presentaste durante el mandato
function puedeReelegirseAlFinal() {
  const Rl = reel();
  return !!(S && S.terminoMandato && !S.perdio && reelegible() && !["gano", "perdio", "balotaje"].includes(Rl.estado));
}
function reelegirseAlFinal() {
  if (!puedeReelegirseAlFinal()) return [];
  const Rl = reel();
  Rl.decision = "si"; Rl.estado = "campana";
  const ev = eleccionReel();
  if (Rl.estado === "balotaje") ev.push(...balotajeReel());
  if (Rl.estado === "gano") ev.push(nuevoMandato());
  return ev;
}

// ---------- Cada mes de gobierno ----------
function reelMes(ev) {
  const Rl = reel(), mm = mesDelMandato() - 1; // el mes del mandato que acaba de terminar
  if (Rl.estado === "campana" && mm >= REEL.campana && mm <= REEL.eleccion) campanaAutomaticaMes();
  Rl.sugerencias = [];
  if (Rl.estado === "campana" && mm === REEL.paso) ev.push(pasoReel());
  if (Rl.estado === "campana" && mm === REEL.eleccion) ev.push(...eleccionReel());
  else if (Rl.estado === "balotaje" && mm >= REEL.balotaje) ev.push(...balotajeReel());
  if (S.terminoMandato) { if (Rl.estado === "gano") ev.push(nuevoMandato()); return ev; }
  const mn = mm + 1;
  if (Rl.decision == null && reelegible() && mn >= REEL.aviso && mn <= REEL.cierreListas && Rl.preguntado !== mn) ev.push(preguntaReel(mn));
  if (Rl.estado === "campana" && mn >= REEL.campana && mn <= REEL.eleccion) generarSugerencias();
  return ev;
}
function envolverMesReel(n) {
  const orig = globalThis[n];
  if (typeof orig !== "function") return;
  globalThis[n] = function (...a) {
    const antes = enGobiernoReel() && !S.terminoMandato;
    const ev = orig.apply(this, a);
    if (!antes || !S || S.perdio || !enGobiernoReel() || !Array.isArray(ev)) return ev;
    return reelMes(ev);
  };
}
for (const n of ["terminarTrimestre", "finTrimestreLocal", "finTrimestreLeg"]) envolverMesReel(n);

// ---------- Puntaje por mandato y fechas ----------
// los puntajes comparan contra el inicio del mandato en curso, no contra el primero
function conHistMandato(fn) {
  return function (...a) {
    if (!S || !S.histInicio || !Array.isArray(S.hist)) return fn.apply(this, a);
    const h = S.hist; S.hist = h.slice(S.histInicio);
    try { return fn.apply(this, a); } finally { S.hist = h; }
  };
}
for (const n of ["puntajeFinal", "puntajeLocal", "puntajeLeg"]) if (typeof globalThis[n] === "function") globalThis[n] = conHistMandato(globalThis[n]);

// partidas guardadas antes de la reelección: sin datos, arrancan en el primer mandato
const _cargarReel = cargar;
cargar = function () {
  const ok = _cargarReel.apply(this, arguments);
  if (ok && S && S.reel) { S.reel.sugerencias = S.reel.sugerencias || []; S.reel.visitas = S.reel.visitas || {}; S.reel.nvis = S.reel.nvis || {}; }
  return ok;
};
