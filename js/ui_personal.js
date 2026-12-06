// =============================================================
//  VALDORA - Interfaz del área personal ("Mi espacio")
//  Tres pestañas: Mis datos, Mi gente y Encuestadora.
//  Botón en la barra superior, visible durante la partida.
// =============================================================

function ideoTextoP(v) { return v < 25 ? "izquierda" : v < 42 ? "centroizquierda" : v < 58 ? "centro" : v < 75 ? "centroderecha" : "derecha"; }
function nivelRiesgoP(r) { return r < 10 ? ["bajo", "up-good"] : r < 30 ? ["moderado", "muted"] : r < 60 ? ["alto", "up-bad"] : ["muy alto", "up-bad"]; }
function pctP(v) { return `${Math.round(v)}%`; }
function chanceTextoP(c) { return c > 0.8 ? "muy probable" : c > 0.55 ? "favorito" : c > 0.35 ? "competitivo" : c > 0.15 ? "difícil" : "muy difícil"; }
function chanceClaseP(c) { return c > 0.55 ? "up-good" : c > 0.3 ? "" : "up-bad"; }
function barraP(v, max, color) { return `<div class="track"><div class="fill" style="width:${Math.max(0, Math.min(100, 100 * v / max))}%;background:${color}"></div></div>`; }
function cargoActualP() {
  if (!S) return "";
  const nom = typeof nombreCargo === "function" ? nombreCargo() : S.cfg.objetivo;
  const terr = typeof nombreTerritorio === "function" ? nombreTerritorio() : "";
  const lugar = terr && terr !== "la Argentina" ? ` de ${terr}` : "";
  return S.fase === "campana" ? `Candidato a ${nom}${lugar}` : `${nom[0].toUpperCase() + nom.slice(1)}${lugar}`;
}
function avisoP(r) {
  if (!r) return;
  UI.msgPers = { txt: r.msg || (r.ok ? "Listo." : "No se pudo."), ok: !!r.ok };
}

// ---------- Mis datos ----------
function htmlMisDatos() {
  const yo = S.jugador, P = asegurarPersonal(), T = typeof asegurarTray === "function" ? asegurarTray() : null;
  const perfil = typeof perfilActual === "function" ? perfilActual() : { reconocimiento: 0, prestigio: 0, cargos: 0, completos: 0 };
  const partido = PARTIDOS[yo.partido] || { nombre: yo.partido, color: "#888" };
  const cargos = T ? T.hitos.filter(h => h.tipo === "cargo" || h.tipo === "inconcluso") : [];
  const elecciones = T ? T.hitos.filter(h => ["eleccion", "derrota", "interna", "internaPerdida"].includes(h.tipo)) : [];
  const I = imagenCargoP();
  let imagenHtml;
  if (S.fase === "campana") {
    const e = typeof encuestaConocimiento === "function" ? encuestaConocimiento().find(f => f.esJugador) : null;
    imagenHtml = e ? `<p class="small">Te conoce el <b>${pctP(e.conoce)}</b> · positiva <span class="up-good">${pctP(e.positiva)}</span> · negativa <span class="up-bad">${pctP(e.negativa)}</span></p>` : "";
  } else {
    imagenHtml = `<div class="barra"><span>Imagen</span>${barraP(I, 100, I >= 50 ? "var(--good)" : "var(--bad)")}<span class="v">${Math.round(I)}</span></div>` +
      (S.ind && S.ind.legitimidad != null ? `<div class="barra"><span>Legitimidad</span>${barraP(S.ind.legitimidad, 100, "var(--accent)")}<span class="v">${Math.round(S.ind.legitimidad)}</span></div>` : "");
  }
  const [riesgoTxt, riesgoCls] = nivelRiesgoP(S.riesgo || 0);
  const attrs = [["Carisma", yo.carisma], ["Oratoria", yo.oratoria], ["Gestión", yo.gestion], ["Negociación", yo.negociacion]];
  return `<div class="pers-ficha">
      <div class="pers-retrato">${typeof retratoSVG === "function" ? retratoSVG(yo.nombre, 72, partido.color) : ""}</div>
      <div><h3 style="margin:0">${esc(yo.nombre)}</h3>
        <p class="small" style="margin:2px 0"><b>${esc(cargoActualP())}</b></p>
        <p class="small muted" style="margin:2px 0"><span class="pers-dot" style="background:${partido.color}"></span>${esc(partido.nombre)} · ${ideoTextoP(yo.ideo)} (${Math.round(yo.ideo)}/100)</p></div>
    </div>
    <div class="grid pers-cols">
      <div><h3>Atributos</h3>${attrs.map(([n, v]) => `<div class="barra"><span>${n}</span>${barraP(v, 10, "var(--accent)")}<span class="v">${v}</span></div>`).join("")}</div>
      <div><h3>Imagen pública</h3>${imagenHtml}
        <div class="barra"><span>Reconocimiento</span>${barraP(perfil.reconocimiento, 100, "var(--gold)")}<span class="v">${perfil.reconocimiento}</span></div>
        <p class="small muted">Prestigio por trayectoria ${perfil.prestigio > 0 ? "+" : ""}${perfil.prestigio}.</p></div>
    </div>
    <h3>Trayectoria</h3>
    <p class="small">Partida ${T ? T.partida : 1}. ${cargos.length ? `Cargos: ${cargos.map(h => esc(h.txt.split(":")[0])).join(" · ")}.` : "Todavía sin cargos cumplidos."} ${elecciones.length ? `${elecciones.length} ${elecciones.length === 1 ? "elección o interna" : "elecciones e internas"} en el legajo.` : ""}</p>
    <button class="sec" id="pVerTray">Ver la trayectoria completa</button>
    <h3>Finanzas del espacio</h3>
    <table class="tally">
      <tr><td>Caja política</td><td><b>$${fmt(yo.plata, 2)} M</b></td></tr>
      <tr><td>Sueldos del equipo por mes</td><td>$${fmt(sueldosMes(), 2)} M</td></tr>
      <tr><td>Ingresos de la estructura por mes</td><td>$${fmt(ingresoMes(), 2)} M ${enCampanaP() ? '<span class="muted small">(en campaña la plata sale de recaudar)</span>' : ""}</td></tr>
      <tr><td>Riesgo de escándalo por aportes</td><td class="${riesgoCls}">${riesgoTxt} (${Math.round(S.riesgo || 0)})</td></tr>
      <tr><td>Militantes y fiscales</td><td>${Math.round(yo.militantes || 0).toLocaleString("es-AR")} · ${Math.round((yo.fiscales || 0) * 100)}% de las mesas</td></tr>
    </table>
    <h3>Aportantes y compromisos</h3>
    ${(S.favores || []).length ? `<div class="stack" style="gap:4px">${S.favores.map(f => `<div class="small">💰 <b>${esc(f.aportante)}</b>: pidió ${esc(f.favor)} ${f.cumplido ? '<span class="up-good">· cumplido</span>' : '<span class="muted">· pendiente</span>'}</div>`).join("")}</div>` : `<p class="small muted">No aceptaste aportes con favores a cambio.</p>`}
    ${(S.pactos || []).length ? `<div class="stack" style="gap:4px;margin-top:6px">${S.pactos.map(id => SECTORES[id] ? `<div class="small">🤝 <b>${esc(SECTORES[id].nombre)}</b>: ${esc(SECTORES[id].compromiso)}</div>` : "").join("")}</div>` : ""}`;
}

// ---------- Mi gente ----------
function htmlMiGente() {
  const P = asegurarPersonal(), yo = S.jugador;
  const equipo = Object.keys(ROLES_EQUIPO).map(rol => {
    const R0 = ROLES_EQUIPO[rol], m = P.equipo[rol];
    if (m) return `<div class="expediente pers-miembro">
        <div class="row" style="justify-content:space-between"><b>${R0.icono} ${esc(R0.nombre)}</b><span class="small muted">$${fmt(m.sueldo, 2)} M/mes${m.pago === false ? ' · <span class="up-bad">impago</span>' : ""}</span></div>
        <div class="row" style="gap:10px;flex-wrap:nowrap">${typeof retratoSVG === "function" ? retratoSVG(m.nombre, 36) : ""}<div><div>${esc(m.nombre)} <span class="small muted">· ${esc(RASGOS_EQUIPO[m.rasgo].nombre)}</span></div>
        <div class="small">Capacidad ${m.cap}/10 · lealtad <span class="${m.lealtad < 35 ? "up-bad" : m.lealtad > 65 ? "up-good" : ""}">${Math.round(m.lealtad)}</span> · ${m.meses || 0} ${m.meses === 1 ? "mes" : "meses"} con vos</div></div></div>
        <p class="small muted" style="margin:4px 0">${esc(R0.efecto)}</p>
        <div class="row"><button class="sec" data-pver="${rol}">Reemplazar</button><button class="sec" data-pdesp="${rol}">Despedir</button></div></div>`;
    return `<div class="expediente pers-miembro pers-vacante"><div class="row" style="justify-content:space-between"><b>${R0.icono} ${esc(R0.nombre)}</b><span class="small muted">vacante</span></div>
        <p class="small muted" style="margin:4px 0">${esc(R0.efecto)}</p><button data-pver="${rol}">Buscar candidatos</button></div>`;
  }).join("");
  let cands = "";
  if (UI.rolPers) {
    const rol = UI.rolPers, lista = candidatosRol(rol);
    cands = `<div class="card stack pers-cands"><h3>Candidatos para ${esc(ROLES_EQUIPO[rol].nombre.toLowerCase())}</h3>
      ${lista.map(c => `<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding-top:6px">
        <div><b>${esc(c.nombre)}</b> <span class="small muted">· ${esc(RASGOS_EQUIPO[c.rasgo].nombre)}: ${esc(RASGOS_EQUIPO[c.rasgo].desc)}</span>
        <div class="small">Capacidad ${c.cap}/10 · lealtad inicial ${c.lealtad} · $${fmt(c.sueldo, 2)} M por mes</div></div>
        <button data-pcontr="${rol}|${c.uid}" ${yo.plata < c.sueldo ? "disabled" : ""}>Contratar</button></div>`).join("")}
      <div class="row" style="justify-content:flex-end"><button class="sec" id="pCerrarCands">Cerrar</button></div></div>`;
  }
  const refs = P.referentes.length ? P.referentes.map(r => `<div class="row pers-ref" style="justify-content:space-between">
      <div><b>${esc(r.nombre)}</b> <span class="small muted">· ${esc(r.rol)}</span>
      <div class="small">Peso ${"●".repeat(r.peso)}${"○".repeat(5 - r.peso)} · llega a ${esc(nombreGrupoP(r.grupo))} · lealtad <span class="${r.lealtad < 35 ? "up-bad" : r.lealtad > 65 ? "up-good" : ""}">${Math.round(r.lealtad)}</span></div></div>
      <div class="row"><button class="sec" data-pat="${r.uid}">Atender ($${fmt(0.08 + r.peso * 0.04, 2)} M)</button><button class="sec" data-psol="${r.uid}">Romper</button></div></div>`).join("") : `<p class="small muted">Todavía no sumaste referentes. Te presentan donde no te conocen, mueven a su grupo social y suman militantes.</p>`;
  const ofertas = ofertasRef().map(r => {
    const ch = chanceSumarRef(r), costo = costoSumarRef(r), probado = r.intentado === turnoPersonal();
    return `<div class="row pers-ref" style="justify-content:space-between">
      <div><b>${esc(r.nombre)}</b> <span class="small muted">· ${esc(r.rol)}</span>
      <div class="small">Peso ${"●".repeat(r.peso)}${"○".repeat(5 - r.peso)} · ${esc(nombreGrupoP(r.grupo))} · ${ideoTextoP(r.ideo)} · chance ${Math.round(ch * 100)}%</div></div>
      <button data-psum="${r.uid}" ${probado || yo.plata < costo ? "disabled" : ""}>${probado ? "Volvé el mes que viene" : `Sumarlo ($${fmt(costo, 2)} M)`}</button></div>`;
  }).join("");
  const lealEq = Object.values(P.equipo), lealRef = P.referentes;
  const prom = [...lealEq, ...lealRef].length ? [...lealEq, ...lealRef].reduce((a, x) => a + x.lealtad, 0) / [...lealEq, ...lealRef].length : null;
  return `<div class="grid pers-resumen">
      <div class="small"><b>Militantes</b><br>${Math.round(yo.militantes || 0).toLocaleString("es-AR")}</div>
      <div class="small"><b>Fiscales</b><br>${Math.round((yo.fiscales || 0) * 100)}% de las mesas</div>
      <div class="small"><b>Equipo</b><br>${lealEq.length} de ${Object.keys(ROLES_EQUIPO).length} puestos</div>
      <div class="small"><b>Lealtad del entorno</b><br>${prom == null ? "—" : `<span class="${prom < 40 ? "up-bad" : prom > 65 ? "up-good" : ""}">${Math.round(prom)}/100</span>`}</div>
    </div>
    <h3>Tu equipo</h3>
    <p class="small muted">Cada mes se pagan los sueldos de la caja política. Si no hay plata la lealtad cae, y quien se va enojado puede hablar con la prensa.</p>
    ${cands}
    <div class="grid pers-equipo">${equipo}</div>
    <h3>Referentes y aliados</h3>${refs}
    <h3>Quieren hablar con vos</h3>
    <p class="small muted">Cada tres meses aparecen otros. La chance depende de tu negociación, de cuánto medís y de la distancia ideológica.</p>${ofertas}`;
}
function nombreGrupoP(id) { const g = GRUPOS.find(x => x.id === id); return g ? g.nombre.toLowerCase() : id; }

// ---------- Encuestadora ----------
function htmlEncuestadora() {
  const P = asegurarPersonal(), yo = S.jugador;
  UI.encPers = UI.encPers || { consultora: "delfos", alcance: "todos", puesto: PUESTOS_PROY.some(p => p.id === S.cfg.objetivo) ? S.cfg.objetivo : "presidente", segmentar: false };
  const F = UI.encPers, c = CONSULTORAS.find(x => x.id === F.consultora);
  const costo = costoEstudio(F.consultora, F.alcance, F.segmentar);
  const usados = estudiosEsteMes(), ciudad = ciudadBase(), puedeCiudad = !(S.cfg.objetivo === "intendente");
  const est = P.estudios[0];
  return `<p class="small muted">Contratá un estudio para medir tu proyección en cada puesto: cuánto te conocen, tu imagen, la intención de voto y la chance de ganar o de entrar por la lista. Las baratas tienen más margen de error y suelen inflar al que paga.</p>
    <div class="opciones pers-consultoras">${CONSULTORAS.map(x => `<div class="opcion ${x.id === F.consultora ? "sel" : ""}" data-pcons="${x.id}"><b>${esc(x.nombre)}</b>
      <span class="small" style="display:block">$${fmt(x.costo, 2)} M · margen ±${fmt(x.error * (1 - 0.3 * efRol("analista")), 1)}</span>
      <span class="small muted" style="display:block">${esc(x.metodo)}</span><span class="small muted" style="display:block;margin-top:3px">${esc(x.fama)}</span></div>`).join("")}</div>
    <div class="row" style="margin-top:8px">
      <label class="small">Alcance <select id="pAlc"><option value="todos" ${F.alcance === "todos" ? "selected" : ""}>Todos los puestos (×2,2)</option><option value="uno" ${F.alcance === "uno" ? "selected" : ""}>Un solo puesto</option></select></label>
      ${F.alcance === "uno" ? `<label class="small">Puesto <select id="pPuesto">${PUESTOS_PROY.map(p => `<option value="${p.id}" ${p.id === F.puesto ? "selected" : ""}>${esc(p.nombre)}</option>`).join("")}</select></label>` : ""}
      ${puedeCiudad && ciudadesMedibles().length > 1 ? `<label class="small">Ciudad base <select id="pCiudad">${ciudadesMedibles().map(x => `<option value="${x.id}" ${x.id === ciudad ? "selected" : ""}>${esc(x.nombre)}</option>`).join("")}</select></label>` : ""}
      ${c.grupos ? `<label class="small"><input type="checkbox" id="pSeg" ${F.segmentar ? "checked" : ""}> Abrir por grupo social (+$0,30 M)</label>` : ""}
    </div>
    <div class="row" style="justify-content:space-between;margin-top:8px">
      <span class="small">Costo <b>$${fmt(costo, 2)} M</b> · caja $${fmt(yo.plata, 2)} M · estudios este mes ${usados}/${ESTUDIOS_POR_MES}</span>
      <button id="pEncargar" ${yo.plata < costo || usados >= ESTUDIOS_POR_MES ? "disabled" : ""}>Encargar el estudio</button>
    </div>
    ${est ? htmlEstudio(est) : `<p class="small muted" style="margin-top:10px">Todavía no encargaste ningún estudio.</p>`}
    ${P.estudios.length > 1 ? `<h3>Estudios anteriores</h3><table class="tally"><tr><th>Cuándo</th><th>Consultora</th><th>Mejor puesto</th><th>Intención</th></tr>${P.estudios.slice(1).map(e => { const m = e.puestos.reduce((a, b) => (a.chance > b.chance ? a : b)); return `<tr><td>${esc(e.cuando)}</td><td>${esc(e.nombre)}</td><td>${esc(m.nombre)}</td><td>${fmt(m.intencion, 1)}% <span class="muted small">±${fmt(e.error, 1)}</span></td></tr>`; }).join("")}</table>` : ""}`;
}
function htmlEstudio(e) {
  const filas = e.puestos.slice().sort((a, b) => b.chance - a.chance);
  const vigente = e.turno === turnoPersonal();
  return `<div class="card stack pers-estudio" style="margin-top:10px">
    <div class="row" style="justify-content:space-between"><h3 style="margin:0">Estudio de ${esc(e.nombre)}</h3><span class="small muted">${esc(e.cuando)} · margen ±${fmt(e.error, 1)} puntos</span></div>
    <div class="pers-tabla"><table class="tally"><tr><th>Puesto</th><th>Te conoce</th><th>Imagen +/−</th><th>Intención</th><th>Techo</th><th>Chance</th></tr>
    ${filas.map(p => `<tr><td><b>${esc(p.nombre)}</b><br><span class="small muted">${esc(p.territorio)} · ${p.tipo === "ej" ? "gana uno" : "entra con ~" + p.umbral + "%"}</span></td>
      <td>${pctP(p.conoce)}</td><td><span class="up-good">${pctP(p.positiva)}</span> / <span class="up-bad">${pctP(p.negativa)}</span></td>
      <td><b>${fmt(p.intencion, 1)}%</b></td><td class="muted">${fmt(p.techo, 0)}%</td>
      <td class="${chanceClaseP(p.chance)}">${Math.round(p.chance * 100)}% <span class="small">${chanceTextoP(p.chance)}</span></td></tr>`).join("")}
    </table></div>
    ${e.grupos ? `<h3>Por grupo social (${esc(filas.find(p => p.id === e.puestos[0].id).nombre.toLowerCase())})</h3>${GRUPOS.map(g => `<div class="barra"><span>${esc(g.nombre)}</span>${barraP(e.grupos[g.id], 60, "var(--accent)")}<span class="v">${fmt(e.grupos[g.id], 0)}%</span></div>`).join("")}` : ""}
    ${e.focus ? `<h3>Lo que dicen los grupos focales</h3><div class="grid pers-cols"><div>${e.focus.fuerte.map(t => `<div class="small up-good">▲ ${esc(t)}</div>`).join("") || '<div class="small muted">Nada que te destaque todavía.</div>'}</div><div>${e.focus.debil.map(t => `<div class="small up-bad">▼ ${esc(t)}</div>`).join("") || '<div class="small muted">Sin alertas.</div>'}</div></div>` : ""}
    ${e.filtrado === "solo" ? `<p class="small up-bad">Este estudio se filtró a la prensa.</p>` : e.filtrado === "vos" ? `<p class="small muted">Lo difundiste a la prensa.</p>` : vigente ? `<div class="row" style="justify-content:flex-end"><button class="sec" id="pFiltrar" title="Si el número es bueno te instala; si descubren que la pagaste vos, papelón">Filtrarlo a la prensa</button></div>` : ""}
  </div>`;
}

// ---------- Panel ----------
function panelPersonal(tab) {
  if (!S) return;
  asegurarPersonal();
  UI.tabPers = tab || UI.tabPers || "datos";
  const tabs = [["datos", "Mis datos"], ["gente", "Mi gente"], ["encuesta", "Encuestadora"]];
  const cuerpo = UI.tabPers === "gente" ? htmlMiGente() : UI.tabPers === "encuesta" ? htmlEncuestadora() : htmlMisDatos();
  const msg = UI.msgPers; UI.msgPers = null;
  modal(`<h2>Mi espacio · ${esc(S.jugador.nombre)}</h2>
    <div class="row pers-tabs" role="tablist" style="gap:6px;flex-wrap:wrap">${tabs.map(([id, n]) => `<button role="tab" aria-selected="${UI.tabPers === id}" class="${UI.tabPers === id ? "" : "sec"}" data-ptab="${id}">${n}</button>`).join("")}</div>
    ${msg ? `<p class="small pers-msg ${msg.ok ? "up-good" : "up-bad"}" role="status">${esc(msg.txt)}</p>` : ""}
    <div class="stack pers-cuerpo" style="margin-top:10px">${cuerpo}</div>
    <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="sec" id="mCerrar">Cerrar</button></div>`);
  const re = r => { avisoP(r); renderEstado(); panelPersonal(); };
  document.querySelectorAll("[data-ptab]").forEach(b => b.onclick = () => { UI.rolPers = null; panelPersonal(b.dataset.ptab); });
  $("#mCerrar").onclick = () => { cerrarModal(); UI.rolPers = null; if (typeof renderJuego === "function") renderJuego(); };
  const vt = $("#pVerTray"); if (vt) vt.onclick = () => panelTrayectoria("cv");
  document.querySelectorAll("[data-pver]").forEach(b => b.onclick = () => { UI.rolPers = b.dataset.pver; panelPersonal(); });
  const cc = $("#pCerrarCands"); if (cc) cc.onclick = () => { UI.rolPers = null; panelPersonal(); };
  document.querySelectorAll("[data-pcontr]").forEach(b => b.onclick = () => { const [rol, uid] = b.dataset.pcontr.split("|"); UI.rolPers = null; re(contratar(rol, uid)); });
  document.querySelectorAll("[data-pdesp]").forEach(b => b.onclick = () => re(despedir(b.dataset.pdesp)));
  document.querySelectorAll("[data-psum]").forEach(b => b.onclick = () => re(sumarReferente(b.dataset.psum)));
  document.querySelectorAll("[data-pat]").forEach(b => b.onclick = () => re(atenderReferente(b.dataset.pat)));
  document.querySelectorAll("[data-psol]").forEach(b => b.onclick = () => re(soltarReferente(b.dataset.psol)));
  document.querySelectorAll("[data-pcons]").forEach(b => b.onclick = () => { UI.encPers.consultora = b.dataset.pcons; panelPersonal(); });
  const alc = $("#pAlc"); if (alc) alc.onchange = e => { UI.encPers.alcance = e.target.value; panelPersonal(); };
  const pu = $("#pPuesto"); if (pu) pu.onchange = e => { UI.encPers.puesto = e.target.value; panelPersonal(); };
  const ci = $("#pCiudad"); if (ci) ci.onchange = e => { S.personal.ciudad = e.target.value; panelPersonal(); };
  const sg = $("#pSeg"); if (sg) sg.onchange = e => { UI.encPers.segmentar = e.target.checked; panelPersonal(); };
  const en = $("#pEncargar"); if (en) en.onclick = () => { const F = UI.encPers; const r = contratarEstudio(F.consultora, { alcance: F.alcance, puesto: F.puesto, segmentar: F.segmentar }); re(r.ok ? { ok: true, msg: "El estudio llegó. Ojo con el margen de error." } : r); };
  const fl = $("#pFiltrar"); if (fl) fl.onclick = () => re(filtrarEstudio(S.personal.estudios[0].uid));
}

// botón en la barra superior, junto a Trayectoria
(function () {
  const tray = $("#btnTray");
  if (tray && !$("#btnPersonal")) tray.insertAdjacentHTML("beforebegin", `<button id="btnPersonal" class="sec oculto" title="Tus datos en la política, tu gente y la encuestadora">Mi espacio</button>`);
  const b = $("#btnPersonal"); if (b) b.onclick = () => panelPersonal();
})();
const _renderEstadoPers = renderEstado;
renderEstado = function () {
  _renderEstadoPers();
  const b = $("#btnPersonal"); if (b) b.classList.toggle("oculto", !S || !S.jugador);
};
renderEstado();
