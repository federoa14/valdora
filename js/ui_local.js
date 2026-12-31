// =============================================================
//  VALDORA - Interfaz del gobierno provincial y municipal
// =============================================================

function cuerpoLocal() { return S.cfg.objetivo === "gobernador" ? "la Legislatura" : "el Concejo Deliberante"; }

// El debate deja de ser "presidencial" en las escalas locales
const _debateEsc = debate;
debate = function () {
  const r = _debateEsc();
  if (mapaNoNacional() && r) { r.titulo = `Debate para ${nombreCargo()}`; r.texto = r.texto.replace("Debate presidencial obligatorio", `Debate de candidatos a ${nombreCargo()} de ${nombreTerritorio()}`); }
  return r;
};

const _tablaVotacionEsc = tablaVotacion;
tablaVotacion = function (v) {
  if (v.camara !== "leg" && v.camara !== "concejo") return _tablaVotacionEsc(v);
  const nombre = v.camara === "leg" ? "Legislatura" : "Concejo Deliberante";
  return `<h3 style="margin-top:10px">${nombre}: ${v.aprobado ? "APROBADO" : "RECHAZADO"}</h3>
  <p class="small muted">Afirmativos ${v.si}, negativos ${v.no}. Necesarios: ${v.necesario} de ${S.legTotal}.</p>
  <table class="tally"><tr><th>Bloque</th><th>Sí</th><th>No</th></tr>${v.detalle.map(d => `<tr><td>${PARTIDOS[d.bloque] ? PARTIDOS[d.bloque].corto : d.bloque}</td><td>${d.si}</td><td>${d.no}</td></tr>`).join("")}</table>`;
};

const _renderEstadoEsc = renderEstado;
renderEstado = function () {
  if (!S || S.fase !== "gobiernoLocal") return _renderEstadoEsc();
  const etM = etiquetaMes(mesDelMandato());
  $("#estado").innerHTML = `
    <span class="pill">${conFecha(`${etM} de 48${mandatoN() > 1 ? ` · ${mandatoN()}.º mandato` : ""}`, fechaMandato(S.mes || 1))}</span>
    <span class="pill">Caja <b>${Math.round(S.ind.caja)}</b>${(() => { const P = typeof proyeccionMesLocal === "function" ? proyeccionMesLocal() : null; return P ? ` <span class="${P.saldo >= 0 ? "up-good" : "up-bad"}" title="${P.saldo >= 0 ? "Superávit" : "Déficit"} estimado del mes">${P.saldo >= 0 ? "+" : "−"}${fmt(Math.abs(P.saldo), 1)}/mes</span>` : ""; })()}${S.finLoc && S.finLoc.fondo >= 1 ? ` · fondo ${Math.round(S.finLoc.fondo)}` : ""}</span>
    <span class="pill">Imagen <b>≈${Math.round(imagenPublicada())}%</b></span>
    <span class="pill">Tensión <b>${Math.round(S.ind.tension)}</b></span>
    <span class="pill" title="Casilleros de agenda del mes">Agenda <b>${agendaDisponible()}</b>/${agendaMax()}</span>`;
};

const _renderJuegoEsc = renderJuego;
renderJuego = function () {
  if (S && !S.perdio && S.fase === "gobiernoLocal") { renderEstado(); if (S.terminoMandato) return renderFin(true); return renderGobiernoLocal(); }
  return _renderJuegoEsc();
};

const _renderFinEsc = renderFin;
renderFin = function (completo) {
  if (!completo || !S || S.fase !== "gobiernoLocal") return _renderFinEsc(completo);
  renderEstado();
  const p = puntajeLocal(), I = S.ind, H = S.hist[0], cargo = nombreCargo();
  const juicio = p > 150 ? `Te vas como un ${cargo} recordado: ya te mencionan para la presidencia.` : p > 105 ? "Una gestión prolija. Tu territorio está mejor que cuando llegaste." : p > 70 ? "Terminaste el mandato sin grandes logros ni catástrofes." : "Terminaste, pero dejás las cuentas en rojo y la gente enojada.";
  const filas = [["Caja", "caja", ""], ["Pobreza", "pobreza", "%"], ["Desempleo", "desempleo", "%"], ["Inseguridad", "inseguridad", "/100"], ["Servicios", "servicios", "/100"], ["Deuda", "deuda", ""], ["Imagen", "imagen", "%"], ["Tensión social", "tension", ""]];
  app.innerHTML = `<div class="portada card stack" style="text-align:left"><h1>Fin del mandato</h1><p>${juicio}</p><h2>Puntaje: ${p}</h2>
    <table class="tally"><tr><th>Indicador</th><th>Al asumir</th><th>Al irte</th></tr>
    ${filas.map(([n, k, u]) => `<tr><td>${n}</td><td>${fmt(H[k], 1)}${u}</td><td>${fmt(I[k], 1)}${u}</td></tr>`).join("")}</table>
    <div class="row" style="justify-content:center;margin-top:16px"><button id="bOtra">Jugar otra vez</button></div></div>`;
  borrarPartidaEnCurso();
  $("#bOtra").onclick = () => { UI.cfg = null; renderCrear(); };
};

function renderGobiernoLocal() {
  renderEstado();
  const I = S.ind, yo = S.jugador, gob = S.cfg.objetivo === "gobernador";
  UI.tabLoc = UI.tabLoc || "despacho";
  const pend = S.expedientesLocal.filter(e => !e.resuelto).length;
  const tabs = [["despacho", `Despacho${pend ? " (" + pend + ")" : ""}`], ["resumen", "Estadísticas"], ["finanzas", "Finanzas"], ["presupuesto", "Presupuesto"], ["obras", `Obras públicas${typeof obrasEst === "function" && S.obrasPub && S.obrasPub.lics.some(licAbierta) ? " (" + S.obrasPub.lics.filter(licAbierta).length + ")" : ""}`], ["leg", gob ? "Legislatura" : "Concejo Deliberante"], ["leyes", `${gob ? "Leyes" : "Ordenanzas"}${typeof pendientesTramite === "function" && pendientesTramite() ? " (" + pendientesTramite() + ")" : ""}`], ["boletin", "Boletín Oficial"], ["conflictos", `Conflictos${conflictosActivos().length ? " (" + conflictosActivos().length + ")" : ""}`], ["nacion", `${gob ? "Gestiones ante la Nación" : "Gestiones ante la provincia"}${typeof pendientesRelLocal === "function" && pendientesRelLocal() ? " (" + pendientesRelLocal() + ")" : ""}`], ["territorio", gob ? "Ficha de la provincia" : "Ficha del municipio"]];
  const P = S.presidente;
  const ciudadReal = typeof barriosActivos === "function" && barriosActivos();
  if (ciudadReal) tabs.unshift(["ciudad", `Ciudad${S.bar.recl.length ? " (" + S.bar.recl.length + ")" : ""}`]);
  // la gobernación de Entre Ríos: el mapa real por departamentos (js/ui_zonas.js)
  const provReal = typeof escalaZonas === "function" && escalaZonas() === "gobernador";
  if (provReal) tabs.unshift(["zonas", `Provincia${zonEst().sit.length ? " (" + S.zon.sit.length + ")" : ""}`]);
  if (!UI.tabLocElegida || (UI.tabLoc === "ciudad" && !ciudadReal) || (UI.tabLoc === "zonas" && !provReal)) UI.tabLoc = ciudadReal ? "ciudad" : provReal ? "zonas" : "despacho";
  let cuerpo = "";
  if (UI.tabLoc === "ciudad") cuerpo = htmlCiudad();
  else if (UI.tabLoc === "zonas") cuerpo = htmlZonas();
  else if (UI.tabLoc === "despacho") {
    cuerpo = `<p class="small muted">Lo que llega a tu escritorio este mes. La plata depende de la coparticipación y de la Nación: no podés emitir ni fijar el tipo de cambio. Lo que no decidas se agrava.</p>
      <div class="stack">${S.expedientesLocal.map((e, i) => {
        const d = DILEMAS_LOCAL[S.cfg.objetivo].find(x => x.id === e.id);
        return `<div class="expediente ${e.resuelto ? "resuelto" : ""}"><h3>${esc(d.titulo)}</h3><p>${esc(d.texto)}</p>
          ${e.resuelto ? `<p class="small"><b>Decisión:</b> ${e.eleccion >= 0 ? esc(d.opciones[e.eleccion].t) : "sin decisión"}</p>` :
          `<div class="opciones">${d.opciones.map((o, j) => `<button class="opcion" data-lexp="${i}" data-lop="${j}"><b>${esc(o.t)}</b><span class="small muted">${esc(o.pista || "")}</span></button>`).join("")}</div>`}</div>`;
      }).join("") || '<p class="muted">No hay expedientes pendientes.</p>'}</div>
      ${S.diferidosLocal.length ? `<p class="small muted">Hay ${S.diferidosLocal.length} decisiones cuyas consecuencias todavía no llegaron.</p>` : ""}`;
  } else if (UI.tabLoc === "resumen") {
    const inds = [["caja", "Caja (fondos disponibles)", Math.round(I.caja), false], ["desempleo", "Desempleo", fmt(I.desempleo) + "%", true], ["pobreza", "Pobreza", fmt(I.pobreza) + "%", true], ["inseguridad", "Inseguridad", Math.round(I.inseguridad) + "/100", true], ["servicios", "Calidad de servicios", Math.round(I.servicios) + "/100", false], ["deuda", "Deuda", Math.round(I.deuda), true], ["imagen", "Imagen", Math.round(I.imagen) + "%", false], ["legitimidad", "Legitimidad", Math.round(I.legitimidad) + "/100", false]];
    const nivel = I.tension < 30 ? "Calma" : I.tension < 50 ? "Malestar" : I.tension < 70 ? "Conflicto" : I.tension < 85 ? "Crisis" : "Estallido";
    cuerpo = `<div class="indicadores">${inds.map(([k, l, v, malo]) => `<div class="ind"><div class="l">${l}</div><div class="n">${v}</div>${deltaInd(k, malo)}</div>`).join("")}</div>
      ${htmlEstadisticas(FILAS_EST_LOCAL, gob ? "Dirección Provincial de Estadística (ficticia)" : "Dirección Municipal de Estadística (ficticia)")}
      <h3 style="margin-top:14px">Tensión social: ${Math.round(I.tension)} (${nivel})</h3>
      <div class="tension"><div class="marca-t" style="left:calc(${I.tension}% - 2px)"></div></div>
      <p class="small muted" style="margin-top:8px">Inflación nacional: ${fmt(S.inflNacional)}% mensual (no la controlás, pero te licúa la coparticipación). ${S.sueldosImpagos ? `Meses con sueldos atrasados: ${Math.round(S.sueldosImpagos * 3)}.` : ""}${S.adhesiones.length ? ` Adhesiones a leyes nacionales: ${S.adhesiones.length}.` : ""}${S.flagsLocal.reeleccion ? " Tenés reelección habilitada." : ""}</p>
      <h3 style="margin-top:14px">Evolución</h3>
      ${htmlGraficos()}`;
  } else if (UI.tabLoc === "presupuesto") {
    cuerpo = `<p class="small muted">Subí o bajá cada partida respecto del presupuesto heredado. Gastar más mejora servicios y baja la tensión, pero vacía la caja; si la caja queda en rojo, no pagás sueldos. ${gob ? "Nueve meses sin pagar sueldos pueden terminar en intervención federal." : ""}</p>
      ${AREAS_LOCAL[S.cfg.objetivo].map(([id, n]) => `<div class="slider-row"><span>${n}</span><input type="range" min="-40" max="40" step="5" value="${S.presLocal[id]}" data-larea="${id}"><b>${S.presLocal[id] > 0 ? "+" : ""}${S.presLocal[id]}%</b></div>`).join("")}
      <p class="small muted">Recursos: coparticipación (cae con la inflación nacional y con una mala relación con el presidente), ${gob ? "ingresos brutos e inmobiliario" : "tasas municipales"} (nivel actual: +${S.tasa * 50}%) y deuda. Las tasas, el superávit y la coparticipación se manejan en la pestaña Finanzas.</p>`;
  } else if (UI.tabLoc === "leg") {
    const filas = Object.entries(S.leg).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    cuerpo = `<p class="small muted">${gob ? "La Legislatura provincial" : "El Concejo Deliberante"} aprueba adhesiones, tasas y reformas. ${S.terr && S.terr.ren === "total" ? "Se eligió completa junto con vos: no hay renovación legislativa en el mes 24." : "La mitad se renovó con tu elección; la otra mitad viene del turno anterior. Medio término en el mes 24."}${S.legSen ? " Es bicameral: cada ley pasa por Diputados y por el Senado provincial." : ""} Mayoría simple: ${Math.floor(S.legTotal / 2) + 1}; dos tercios: ${Math.ceil(S.legTotal * 2 / 3)}${S.legSen ? ` (Senado: ${Math.floor(S.legSenTotal / 2) + 1} y ${Math.ceil(S.legSenTotal * 2 / 3)})` : ""}.</p>
      <div class="terr-hemis"><div class="hemiciclo" style="max-width:420px"><h3>${gob ? (S.legSen ? "Diputados" : "Legislatura") : "Concejo"} (${S.legTotal} bancas)</h3>${hemiciclo(S.leg, S.legTotal)}</div>
      ${S.legSen ? `<div class="hemiciclo" style="max-width:420px"><h3>Senado (${S.legSenTotal} bancas)</h3>${hemiciclo(S.legSen, S.legSenTotal)}</div>` : ""}</div>
      <table class="tally"><tr><th>Bloque</th><th>Bancas</th>${S.legSen ? "<th>Senado</th>" : ""}<th>Relación</th></tr>
      ${Object.keys({ ...S.leg, ...(S.legSen || {}) }).filter(k => (S.leg[k] || 0) + ((S.legSen || {})[k] || 0) > 0).sort((a, b) => (S.leg[b] || 0) - (S.leg[a] || 0)).map(k => `<tr><td><i style="display:inline-block;width:10px;height:10px;background:${PARTIDOS[k] ? PARTIDOS[k].color : "#999"};border-radius:2px"></i> ${PARTIDOS[k] ? PARTIDOS[k].nombre : k}</td><td>${S.leg[k] || 0}</td>${S.legSen ? `<td>${S.legSen[k] || 0}</td>` : ""}<td>${k === yo.partido ? "oficialismo" : Math.round(S.legRel[k] || 0)}</td></tr>`).join("")}</table>
      <div class="row" style="margin-top:10px"><button class="sec" id="lNegociar" ${S.medidasEsteTrimestre >= 1 ? "disabled" : ""}>Repartir cargos y obras con la oposición</button></div>
      <p class="small muted">Mejora la relación con todos los bloques opositores a cambio de caja.</p>`;
  } else if (UI.tabLoc === "nacion") {
    cuerpo = htmlRelacionesLocal();
  }
  if (UI.tabLoc === "finanzas" && typeof htmlFinanzasLocales === "function") cuerpo = htmlFinanzasLocales();
  if (UI.tabLoc === "obras" && typeof htmlObras === "function") cuerpo = htmlObras();
  if (UI.tabLoc === "territorio") cuerpo = htmlFichaEnJuego();
  if (UI.tabLoc === "leyes") cuerpo = htmlLeyes();
  if (UI.tabLoc === "boletin") cuerpo = htmlBoletin();
  if (UI.tabLoc === "conflictos") cuerpo = htmlConflictos();
  app.innerHTML = `
    <div class="card stack">
      ${encabezadoPortal(esc(yo.nombre), '<button id="lFin">Terminar el mes ▸</button>')}
      <div class="tabs portal-nav">${tabs.map(([id, n]) => `<button data-ltab="${id}" class="${UI.tabLoc === id ? "on" : ""}">${n}</button>`).join("")}</div>
      <div>${cuerpo}</div>
    </div>
    <div class="card"><h3>Registro</h3><div class="log">${S.log.slice(0, 10).map(l => `<div class="${l.tipo}"><span class="t">${l.sem}</span>${esc(l.txt)}</div>`).join("")}</div></div>`;
  document.querySelectorAll("[data-ltab]").forEach(b => b.onclick = () => { UI.tabLoc = b.dataset.ltab; UI.tabLocElegida = true; renderGobiernoLocal(); });
  if (UI.tabLoc === "ciudad") bindCiudad();
  if (UI.tabLoc === "zonas") bindZonas();
  bindBoletin(renderGobiernoLocal);
  bindGestion(renderGobiernoLocal);
  bindLeyes(renderGobiernoLocal);
  if (UI.tabLoc === "nacion") bindRelacionesLocal(renderGobiernoLocal);
  if (UI.tabLoc === "finanzas" && typeof bindFinanzasLocales === "function") bindFinanzasLocales(renderGobiernoLocal);
  if (UI.tabLoc === "obras" && typeof bindObras === "function") bindObras(renderGobiernoLocal);
  document.querySelectorAll("[data-lexp]").forEach(b => b.onclick = () => {
    const r = resolverExpLocal(+b.dataset.lexp, +b.dataset.lop);
    if (r.msg || (r.pasos && r.pasos.length)) colaEventos([{ titulo: "Resultado", texto: r.msg || "Hecho.", pasos: r.pasos, tipo: r.tipo || "info" }], renderGobiernoLocal);
    else renderGobiernoLocal();
  });
  document.querySelectorAll("[data-larea]").forEach(el => el.onchange = e => { S.presLocal[el.dataset.larea] = +e.target.value; renderGobiernoLocal(); });
  document.querySelectorAll("[data-nac]").forEach(b => b.onclick = () => {
    const r = gestionarNacion(b.dataset.nac);
    log(r.msg || "", r.tipo || "info");
    colaEventos([{ titulo: "Gestión", texto: r.msg || "", pasos: r.pasos, tipo: r.tipo || "info" }], renderGobiernoLocal);
  });
  const ln = $("#lNegociar");
  if (ln) ln.onclick = () => {
    const ag = negociarLegLocal();
    if (!ag.ok) { colaEventos([{ titulo: "Agenda", texto: ag.msg, tipo: "aviso" }], renderGobiernoLocal); return; }
    S.medidasEsteTrimestre++;
    for (const k in S.legRel) if (k !== yo.partido) S.legRel[k] += 12 + (yo.negociacion - 5) * 2;
    aplicarLocal({ caja: -6, legitimidad: -1 });
    log(`Repartiste cargos y obras con la oposición en ${cuerpoLocal()}.`, "info");
    renderGobiernoLocal();
  };
  $("#lFin").onclick = () => {
    const ev = finTrimestreLocal();
    colaEventos(ev, () => { if (S.perdio) renderFin(false); else renderJuego(); });
  };
}
