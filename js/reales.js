// =============================================================
//  VALDORA - Políticos reales en el juego (pedido de Federico)
//  Usa las fichas del Departamento de Historia (js/personajes_reales.js)
//  para: los rivales de la campaña, el gabinete inicial, los candidatos
//  a ministro y los perfiles del ministro de Economía.
//  Regla de cuidado: los escándalos y operaciones al azar del juego
//  nunca llevan el nombre de una persona real (se reemplaza por su cargo).
//  Solo en las épocas 2015 y hoy: en 1983, 1989 y 2001 siguen los ficticios.
// =============================================================

function realesActivos() {
  if (typeof PERSONAJES_REALES === "undefined" || !S || !S.cfg) return false;
  if (S.cfg.reales === false) return false;
  return ["hoy", "2015"].includes(S.cfg.era || "hoy");
}
function realPorNombre(nombre) { return typeof PERSONAJES_REALES !== "undefined" ? PERSONAJES_REALES.find(p => p.nombre === nombre) : null; }
function realesUsados() {
  const u = new Set();
  for (const c of (S.candidatos || [])) if (c.realId) u.add(c.realId);
  for (const m of (S.gabinete || [])) if (m.realId) u.add(m.realId);
  if (typeof PERFILES_ECONOMIA !== "undefined") for (const p of PERFILES_ECONOMIA) if (p.realId) u.add(p.realId);
  return u;
}
function elegirReal(lista, ideoRef, usados) {
  const ok = lista.filter(p => !usados.has(p.id));
  if (!ok.length) return null;
  ok.sort((a, b) => Math.abs(a.ideo - ideoRef) - Math.abs(b.ideo - ideoRef) + (R.rand() - 0.5) * 12);
  return ok[0];
}

// ---------- Rivales de la campaña ----------
const _iniciarPartidaReales = iniciarPartida;
iniciarPartida = function (cfg) {
  _iniciarPartidaReales.apply(this, arguments);
  if (!realesActivos()) return;
  const obj = S.cfg.objetivo || "presidente";
  const prov = obj === "gobernador" ? (S.cfg.provincia || (typeof PROV_DEFECTO !== "undefined" ? PROV_DEFECTO : null)) : obj === "legislador" ? (typeof PROV_LEG !== "undefined" ? PROV_LEG : null) : null;
  const cargos = obj === "presidente" ? ["presidente", "gobernador", "senador"] : obj === "gobernador" ? ["gobernador", "senador", "diputado", "Interior"] : obj === "legislador" ? (S.cfg.camaraLeg === "sen" ? ["senador", "diputado"] : ["diputado", "senador"]) : ["intendente"];
  const usados = new Set();
  const cambios = [];
  for (const c of S.candidatos) {
    if (c.esJugador) continue;
    let pool = PERSONAJES_REALES.filter(p => !p.inhabilitado && p.partidoJuego === c.partido && p.cargos.some(k => cargos.includes(k)));
    if (obj !== "presidente") pool = pool.filter(p => prov && p.provincia === prov);
    // para presidente, primero los que tienen "presidente" entre sus cargos
    if (obj === "presidente") { const pres = pool.filter(p => p.cargos.includes("presidente")); if (pres.filter(p => !usados.has(p.id)).length) pool = pres; }
    const p = elegirReal(pool, c.ideo, usados);
    if (!p) continue;
    usados.add(p.id);
    cambios.push([c.nombre, p.nombre]);
    c.nombre = p.nombre; c.realId = p.id;
  }
  if (cambios.length) for (const l of S.log) for (const [a, b] of cambios) l.txt = l.txt.split(a).join(b);
};

// ---------- Gabinete inicial y perfiles de Economía ----------
const PERFILES_ECO_ORIG = typeof PERFILES_ECONOMIA !== "undefined" ? PERFILES_ECONOMIA.map(p => ({ id: p.id, nombre: p.nombre, titulo: p.titulo })) : [];
function nombrarPerfilesEco() {
  if (typeof PERFILES_ECONOMIA === "undefined") return;
  for (const o of PERFILES_ECO_ORIG) { const p = PERFILES_ECONOMIA.find(x => x.id === o.id); p.nombre = o.nombre; p.titulo = o.titulo; delete p.realId; }
  if (!realesActivos()) return;
  const eco = PERSONAJES_REALES.filter(p => p.cargos.includes("Economía") && !p.cargos.includes("presidente") && !p.inhabilitado);
  const usados = new Set();
  const ref = { ortodoxo: 80, heterodoxo: 28, politico: 50 };
  const tit = { ortodoxo: "perfil ortodoxo", heterodoxo: "perfil heterodoxo", politico: "perfil político, con llegada a todos" };
  for (const P of PERFILES_ECONOMIA) {
    let lista = eco;
    if (P.id === "ortodoxo") lista = eco.filter(p => p.ideo >= 62);
    if (P.id === "heterodoxo") lista = eco.filter(p => p.ideo <= 45);
    if (P.id === "politico") lista = eco.filter(p => ["territorio", "negociador"].includes(p.rasgo) || p.id === "massa" || p.id === "lavagna");
    const r = elegirReal(lista.length ? lista : eco, ref[P.id] || 50, usados);
    if (!r) continue;
    usados.add(r.id);
    P.nombre = r.nombre; P.realId = r.id; if (tit[P.id]) P.titulo = tit[P.id];
  }
}

const _iniciarGobiernoReales = iniciarGobierno;
iniciarGobierno = function () {
  nombrarPerfilesEco();
  _iniciarGobiernoReales.apply(this, arguments);
  if (!realesActivos() || !S.gabinete) return;
  const yo = S.jugador, usados = realesUsados();
  for (const m of S.gabinete) {
    const pool = PERSONAJES_REALES.filter(p => p.cargos.includes(m.cargo) && !p.inhabilitado && (p.partidoJuego === yo.partido || Math.abs(p.ideo - yo.ideo) <= 18));
    const r = elegirReal(pool, yo.ideo, usados);
    if (!r) continue;
    usados.add(r.id);
    Object.assign(m, { nombre: r.nombre, realId: r.id, rasgo: r.rasgo || m.rasgo, comp: r.comp || m.comp, lealtad: r.lealtad != null ? Math.round((r.lealtad + (r.partidoJuego === yo.partido ? 78 : 62)) / 2) : m.lealtad, riesgo: r.riesgo != null ? r.riesgo : m.riesgo });
  }
};

// ---------- Candidatos a ministro: dos reales y uno de la cantera ----------
if (typeof candidatosMinistro === "function") {
  const _candidatosMinistroReales = candidatosMinistro;
  candidatosMinistro = function (cargo) {
    const nuevoCiclo = !S.candidatosMin || !S.candidatosMin[cargo] || S.candidatosMin[cargo].mes !== S.mes;
    const lista = _candidatosMinistroReales.apply(this, arguments);
    if (!nuevoCiclo || !realesActivos()) return lista;
    const yo = S.jugador, usados = realesUsados();
    const pool = PERSONAJES_REALES.filter(p => p.cargos.includes(cargo) && !p.inhabilitado);
    let puestos = 0;
    for (let i = 0; i < lista.length - 1 && puestos < 2; i++) {
      const r = elegirReal(pool, yo.ideo, usados);
      if (!r) break;
      usados.add(r.id); puestos++;
      // la lealtad depende de qué tan cerca está de vos
      const lealtad = R.clamp(Math.round((r.lealtad != null ? r.lealtad : 60) - Math.abs(r.ideo - yo.ideo) * 0.4 + (r.partidoJuego === yo.partido ? 10 : 0)), 5, 98);
      lista[i] = { ...lista[i], nombre: r.nombre, realId: r.id, rasgo: r.rasgo || lista[i].rasgo, comp: r.comp || lista[i].comp, lealtad, riesgo: r.riesgo != null ? r.riesgo : lista[i].riesgo };
    }
    return lista;
  };
}

// ---------- Armar la lista de medio término con figuras reales ----------
// Cinco meses antes de las legislativas te traen tres nombres para encabezar la lista.
// El efecto se aplica el día de la elección: suma o resta según capacidad, perfil y riesgo.
function opcionesLista() {
  const yo = S.jugador, usados = realesUsados();
  const pool = PERSONAJES_REALES.filter(p => !p.inhabilitado && p.cargos.some(k => ["senador", "diputado", "gobernador"].includes(k)) && (p.partidoJuego === yo.partido || Math.abs(p.ideo - yo.ideo) <= 15));
  const out = [];
  for (let i = 0; i < 3; i++) { const r = elegirReal(pool, yo.ideo, usados); if (!r) break; usados.add(r.id); out.push(r); }
  return out;
}
function aporteLista(p) {
  const yo = S.jugador;
  return (p.comp - 5) * 0.8 + (p.rasgo === "mediatico" ? 2 : p.rasgo === "territorio" ? 1.5 : 0) + (p.partidoJuego === yo.partido ? 1 : -1);
}
const _terminarTrimestreReales = terminarTrimestre;
terminarTrimestre = function () {
  const mesAntes = S.mes || 1;
  const ev = _terminarTrimestreReales.apply(this, arguments) || [];
  if (!S || S.perdio || S.fase !== "gobierno" || !realesActivos() || S.listaMedio || S.listaOfrecida) return ev;
  if (mesAntes - inicioMandato() + 1 >= 19 && mesAntes - inicioMandato() + 1 <= 21 && !S.decisionPendiente) {
    const ops = opcionesLista();
    if (ops.length < 2) { S.listaOfrecida = true; return ev; }
    S.listaOfrecida = true;
    S.listaOps = ops.map(p => p.id);
    S.decisionPendiente = "lista";
    ev.push({ titulo: "¿Quién encabeza la lista?", texto: "Se vienen las legislativas de medio término y el partido te pide que elijas quién encabeza la lista. Lo que se sabe de cada uno es su trayectoria pública.", tipo: "aviso", decision: "lista",
      opciones: [...ops.map(p => [p.id, `${p.nombre} (${p.espacio})`, `${p.cargoActual}. A favor: ${(p.virtudes || [])[0] || "—"}. En contra: ${(p.contras || [])[0] || "—"}.`]), ["propio", "Un dirigente propio, sin nombre conocido", "No suma ni resta: lo arma el partido."]] });
  }
  return ev;
};
const _resolverDecisionReales = resolverDecision;
resolverDecision = function (tipo, opcion) {
  if (tipo !== "lista") return _resolverDecisionReales.apply(this, arguments);
  S.decisionPendiente = null;
  const p = opcion !== "propio" && (S.listaOps || []).includes(opcion) ? realPorNombre((PERSONAJES_REALES.find(x => x.id === opcion) || {}).nombre) : null;
  S.listaMedio = p ? { id: p.id, nombre: p.nombre, aporte: aporteLista(p), riesgo: p.riesgo || 20 } : { id: "propio", nombre: "un dirigente propio", aporte: 0, riesgo: 10 };
  const msg = p ? `${p.nombre} encabeza la lista del oficialismo para el medio término.` : "La lista la encabeza un dirigente del partido, sin nombre conocido.";
  log(msg, "info");
  return { msg };
};
if (typeof medioTermino === "function") {
  const _medioTerminoReales = medioTermino;
  medioTermino = function () {
    const L = S.listaMedio;
    if (!L) return _medioTerminoReales.apply(this, arguments);
    let ajuste = L.aporte, extra = "";
    // si el candidato tiene mucho riesgo, la campaña puede salir mal (sin inventar nada: "la campaña se complica")
    if (R.rand() * 100 < L.riesgo * 0.5) { ajuste -= 3; extra = " La campaña de la lista se complicó y le costó votos."; }
    S.ind.imagen += ajuste;
    const r = _medioTerminoReales.apply(this, arguments);
    S.ind.imagen -= ajuste;
    if (r && L.id !== "propio") r.texto += ` La lista la encabezó ${L.nombre}: ${ajuste >= 1 ? "sumó votos" : ajuste <= -1 ? "restó votos" : "no movió la aguja"}.${extra}`;
    return r;
  };
}

// ---------- Cuidado: ningún escándalo al azar con nombre real ----------
const RE_ESCANDALO = /esc[aá]ndalo|sobreprecio|coima|corrupci|carpeta|soborno|imputa|indagatoria|investiga|denuncia|piden la renuncia|operaci[oó]n de prensa|sospech|fraude|enriquecimiento|lavado/i;
function rolDe(nombre) {
  const m = (S.gabinete || []).find(x => x.nombre === nombre);
  if (m) return `el área de ${m.cargo}`;
  if (S.ministroEco && S.ministroEco.nombre === nombre) return "el Ministerio de Economía";
  const c = (S.candidatos || []).find(x => x.nombre === nombre);
  if (c) return PARTIDOS[c.partido] ? `un dirigente del ${PARTIDOS[c.partido].corto}` : "un dirigente rival";
  return "un dirigente";
}
function limpiarTexto(t) {
  if (!t || typeof t !== "string" || !RE_ESCANDALO.test(t)) return t;
  for (const p of PERSONAJES_REALES) if (t.includes(p.nombre)) t = t.split(p.nombre).join(rolDe(p.nombre));
  return t;
}
function limpiarNuevos(refLog, refTit, eventos) {
  if (typeof PERSONAJES_REALES === "undefined" || !S) return;
  if (S.log) for (const l of S.log) { if (l === refLog) break; l.txt = limpiarTexto(l.txt); }
  if (S.titulares) for (const t of S.titulares) { if (t === refTit) break; t.txt = limpiarTexto(t.txt); }
  for (const e of (eventos || [])) if (e) { e.texto = limpiarTexto(e.texto); e.titulo = limpiarTexto(e.titulo); }
}
["terminarSemana", "terminarTrimestre", "finTrimestreLocal", "finTrimestreLeg", "ejecutarAccion", "resolverExpediente", "resolverExpLocal", "resolverDecision", "reemplazarMinistro"].forEach(n => {
  if (typeof globalThis[n] !== "function") return;
  const orig = globalThis[n];
  globalThis[n] = function () {
    const refLog = S && S.log ? S.log[0] : null, refTit = S && S.titulares ? S.titulares[0] : null;
    const r = orig.apply(this, arguments);
    limpiarNuevos(refLog, refTit, Array.isArray(r) ? r : r ? [r] : []);
    if (r && typeof r.msg === "string") r.msg = limpiarTexto(r.msg);
    return r;
  };
});

