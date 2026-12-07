// =============================================================
//  VALDORA - Interfaz del redactor por componentes
//  Suma a la pestaña "Leyes" un modo "Escribir desde cero": el
//  proyecto se arma pieza por pieza y se ve el articulado, los
//  efectos, la mayoría que exige y qué instrumentos admite.
// =============================================================

function estadoUIRedactor() {
  if (!UI.lyc) UI.lyc = { area: "social", objetivo: "programa", destinatario: "todos", monto: "moderado", sancion: "ninguna", fin: "rentas", alcance: "nacional", vigencia: "permanente", deroga: "", inst: "ley", nombre: "" };
  return UI.lyc;
}

function htmlRedactorCero() {
  const u = estadoUIRedactor();
  const ctx = ctxLey(), local = ctx.modo === "local";
  const areas = local ? ["social", "seguridad", "educacion", "salud", "economia", "tributaria", "ambiente", "institucional", "laboral"] : Object.keys(AREAS_LEY);
  if (!areas.includes(u.area)) u.area = areas[0];
  const vig = vigentesDerogables();
  if (u.objetivo === "derogar" && !vig.some(v => v.ref === u.deroga)) u.deroga = vig.length ? vig[0].ref : "";
  const ley = redactarCompuesta(u);
  const insts = instrumentosPosibles(ley);
  if (!insts.some(i => i.id === u.inst && i.ok)) u.inst = "ley";
  const prev = preverLey(ley);
  const chk = puedePresentarLey();
  const sel = (id, val, ops, attr = "") => `<select id="${id}" data-lyc ${attr}>${ops.map(([v, n]) => `<option value="${esc(v)}" ${v === val ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>`;
  const cuerpoTxt = local ? (ctx.cuerpo === "leg" ? "la Legislatura" : "el Concejo") : ctx.modo === "leg" ? (ctx.propia === "sen" ? "el Senado" : "Diputados") : "el Congreso";
  const nomInst = { ley: `Proyecto de ley en ${cuerpoTxt}`, dnu: "Decreto de necesidad y urgencia", decreto: "Decreto", resolucion: "Resolución ministerial" };
  const efMostrar = ctx.modo === "nac" ? { ...ley.ef, deficit: (ley.ef.deficit || 0) + (ley.costo || 0) } : ley.ef;
  const firmar = u.inst !== "ley";
  const puede = firmar ? !(S.medidasEsteTrimestre >= 1) : chk.ok;
  const motivo = firmar ? "Ya tomaste la medida grande de este mes." : chk.msg;
  const L = u.lectura;
  const asesor = typeof sugerenciasLey === "function" ? sugerenciasLey(u) : null;
  UI.lySug = asesor ? asesor.sugerencias : [];
  const tipoNorma = local ? (ctx.cuerpo === "leg" ? "ley provincial" : "ordenanza") : "ley";
  return `<h3>Escribir un proyecto desde cero</h3>
    <div class="ley-libre">
      <label class="small" for="lyTexto"><b>Contá qué ${tipoNorma} querés, con tus palabras</b></label>
      <textarea id="lyTexto" rows="2" maxlength="300" placeholder="Por ejemplo: quiero una ley que obligue a los supermercados a donar la comida que no venden, con multas">${esc(u.texto || "")}</textarea>
      <div class="row" style="gap:6px;margin-top:4px;flex-wrap:wrap"><button id="lyInterpretar">Interpretar y sugerir</button>${u.texto ? `<button class="sec" id="lyLimpiar">Borrar</button>` : ""}</div>
      ${L ? (L.noEntendi ? `<p class="small ley-noentendi"><b>${esc(L.mensaje)}</b></p>` : `<div class="ley-lectura small">
        <p><b>Entendí:</b> ${L.entendido.map(e => `<span class="chip-ley">${esc(e)}</span>`).join(" ")}</p>
        ${L.dudas.map(d => `<p class="muted">${esc(d)}</p>`).join("")}
        ${L.avisos.map(a => `<p class="up-bad"><b>Ojo:</b> ${esc(a)}</p>`).join("")}
        ${(L.info || []).map(a => `<p class="muted">${esc(a)}</p>`).join("")}
        <p class="muted">Abajo quedaron las piezas armadas: cambiá lo que quieras o aplicá una sugerencia.</p>
      </div>`) : ""}
    </div>
    <p class="small muted">También podés armarlo pieza por pieza. Los efectos, quién gana y quién pierde, la mayoría que exige la Constitución y el riesgo de que la Justicia lo frene salen de lo que elijas.</p>
    <div class="row" style="flex-wrap:wrap;gap:8px">
      <label class="small">Qué hace ${sel("lycObjetivo", u.objetivo, OBJETIVOS_LEY.filter(o => o.id !== "derogar" || vig.length).map(o => [o.id, o.nombre]))}</label>
      ${u.objetivo === "derogar" ? `<label class="small">Qué deroga ${sel("lycDeroga", u.deroga, vig.map(v => [v.ref, v.nombre]))}</label>` : `<label class="small">Área ${sel("lycArea", u.area, areas.map(a => [a, AREAS_LEY[a] || a]))}</label>
      <label class="small">${u.objetivo === "impuestoSube" ? "Quién paga" : u.objetivo === "regular" ? "A quién regula" : "Para quién"} ${sel("lycDest", u.destinatario, [["todos", "Toda la población"], ...GRUPOS.map(g => [g.id, g.nombre])])}</label>
      <label class="small">Cuánto ${sel("lycMonto", u.monto, Object.entries(MONTOS_LEY).map(([k, v]) => [k, v.n]))}</label>`}
    </div>
    <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:6px">
      ${u.objetivo === "derogar" ? "" : `<label class="small">Sanción ${sel("lycSancion", u.sancion, Object.entries(SANCIONES_LEY))}</label>`}
      <label class="small">Financiamiento ${sel("lycFin", u.fin, [["rentas", "Rentas generales"], ["impuesto", "Impuesto específico"], ["deuda", "Endeudamiento"], ["recorte", "Recorte de otras partidas"]])}</label>
      <label class="small">Alcance ${sel("lycAlc", u.alcance, local ? [["nacional", "Todo el territorio"], ["piloto", "Prueba piloto"]] : [["nacional", "Todo el país"], ["adhesion", "Adhesión provincial"], ["piloto", "Prueba piloto"]])}</label>
      <label class="small">Vigencia ${sel("lycVig", u.vigencia, [["permanente", "Permanente"], ["emergencia", "Por dos años"]])}</label>
      ${ctx.modo === "nac" ? `<label class="small">Instrumento ${sel("lycInst", u.inst, insts.map(i => [i.id, nomInst[i.id] + (i.ok ? "" : " (no admitido)")]))}</label>` : ""}
    </div>
    <div class="row" style="gap:8px;margin-top:6px"><input id="lycNom" placeholder="Título propio (opcional): ${esc(ley.nombre)}" value="${esc(u.nombre)}" style="flex:1;min-width:200px"><button id="lycEnviar" ${puede && !ley.sinObjeto ? "" : "disabled"}>${firmar ? `Firmar ${u.inst === "dnu" ? "el DNU" : u.inst === "decreto" ? "el decreto" : "la resolución"}` : `Presentar en ${esc(cuerpoTxt)}`}</button></div>
    ${puede ? "" : `<p class="small muted">${esc(motivo)}</p>`}
    ${ctx.modo === "nac" ? `<p class="small muted">${insts.filter(i => !i.ok).map(i => `${nomInst[i.id]}: ${esc(i.por)}`).join(" ")}</p>` : ""}
    <div class="expediente">
      <h3>${esc(ley.nombre)}</h3>
      <div class="small" style="font-family:Georgia,serif;line-height:1.5">${(ley.articulado || []).map(a => `<p style="margin:2px 0">${esc(a)}</p>`).join("")}</div>
      ${ley.clausulas && ley.clausulas.length ? `<p class="small muted">Cláusulas: ${ley.clausulas.map(esc).join("; ")}.</p>` : ""}
      ${(u.clausulas || []).length ? `<div class="row small" style="gap:6px;flex-wrap:wrap">${u.clausulas.map(c => `<button class="sec chip-ej" data-lycl="${esc(c)}">✕ ${esc({ compensacion: "Quitar la compensación", revision: "Quitar la revisión", fondosProv: "Quitar los fondos a provincias" }[c] || c)}</button>`).join("")}</div>` : ""}
      <p class="small"><b>Efectos esperados:</b> ${fmtEf(efMostrar)}</p>
      ${prev.ganadores.length ? `<p class="small"><b>Ganan:</b> <span class="up-good">${prev.ganadores.map(esc).join(", ")}</span></p>` : ""}
      ${prev.perdedores.length ? `<p class="small"><b>Pierden:</b> <span class="up-bad">${prev.perdedores.map(esc).join(", ")}</span></p>` : ""}
      <p class="small muted">Ubicación ideológica ${ley.ideo}/100 · opinión pública ${ley.pop > 3 ? "muy a favor" : ley.pop > 0 ? "a favor" : ley.pop > -3 ? "dividida" : "en contra"} · riesgo de inconstitucionalidad ${Math.round(prev.riesgoJud * 100)}%${ctx.modo === "leg" ? ` · riesgo de veto ${Math.round(prev.veto * 100)}%` : ""}</p>
      ${firmar ? `<p class="small"><b>Firma:</b> ${u.inst === "dnu" ? "rige desde mañana; si las dos cámaras lo rechazan, cae (ley 26.122), y la Justicia puede suspenderlo. Cuesta legitimidad." : u.inst === "decreto" ? "rige desde mañana, dentro de las facultades del Ejecutivo." : "rige desde mañana con un alcance menor (70% del efecto)."}</p>`
        : `<p class="small"><b>Trámite:</b> ${esc(prev.origen.txt || "")} Necesita ${esc(prev.mayoria.txt)}.</p>
      ${prev.porCamara.map(c => `<p class="small">${esc(c.nombre)}: ${c.esperados} votos esperados de ${c.total} · chance ${Math.round(c.chance * 100)}%</p>`).join("")}`}
    </div>
    ${asesor ? `<div class="ley-asesor">
      <h3>Cómo mejorarla</h3>
      ${asesor.notas.map(n => `<p class="small muted">${esc(n)}</p>`).join("")}
      ${asesor.sugerencias.length ? `<div class="opciones">${asesor.sugerencias.map((x, i) => `<button class="opcion" data-lysug="${i}"><b>${esc(x.titulo)}</b><span class="small muted">${esc(x.porque)}</span>${x.dif.length ? `<span class="small">${esc(x.dif.join(" · "))}</span>` : ""}<span class="small"><u>Aplicar</u></span></button>`).join("")}</div>`
        : `<p class="small">Así como está, el proyecto está bien armado: no encuentro cambios que lo mejoren sin desvirtuarlo.</p>`}
    </div>` : ""}`;
}

function bindRedactorCero(rerender) {
  if (!document.getElementById("lycEnviar")) return;
  const u = estadoUIRedactor();
  const val = id => { const el = document.getElementById(id); return el ? el.value : null; };
  const leer = () => {
    const o = val("lycObjetivo"); if (o) u.objetivo = o;
    if (val("lycArea")) u.area = val("lycArea");
    if (val("lycDest")) u.destinatario = val("lycDest");
    if (val("lycMonto")) u.monto = val("lycMonto");
    if (val("lycSancion")) u.sancion = val("lycSancion");
    if (val("lycDeroga") != null) u.deroga = val("lycDeroga");
    u.fin = val("lycFin"); u.alcance = val("lycAlc"); u.vigencia = val("lycVig");
    if (val("lycInst")) u.inst = val("lycInst");
    u.nombre = val("lycNom") || "";
    rerender();
  };
  document.querySelectorAll("[data-lyc]").forEach(x => x.onchange = leer);
  const interpretar = () => { const v = ($("#lyTexto") || {}).value || ""; aplicarTextoLey(v); rerender(); const el = document.querySelector(".ley-lectura, .ley-noentendi"); if (el) el.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
  if ($("#lyInterpretar")) $("#lyInterpretar").onclick = interpretar;
  if ($("#lyTexto")) $("#lyTexto").onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); interpretar(); } };
  if ($("#lyLimpiar")) $("#lyLimpiar").onclick = () => { u.texto = ""; u.lectura = null; u.objeto = ""; u.tema = ""; rerender(); };
  document.querySelectorAll("[data-lysug]").forEach(b => b.onclick = () => { const x = (UI.lySug || [])[+b.dataset.lysug]; if (!x) return; Object.assign(u, x.patch); rerender(); });
  document.querySelectorAll("[data-lycl]").forEach(b => b.onclick = () => { u.clausulas = (u.clausulas || []).filter(c => c !== b.dataset.lycl); rerender(); });
  $("#lycNom").onchange = () => { u.nombre = $("#lycNom").value; };
  const mostrar = r => colaEventos([{ titulo: u.inst === "ley" ? "Trámite legislativo" : "Boletín Oficial", texto: r.msg, pasos: r.pasos, tipo: r.tipo || (r.aprobada === false ? "malo" : "info"), decision: r.decision }], rerender);
  $("#lycEnviar").onclick = () => {
    u.nombre = $("#lycNom").value;
    const ley = redactarCompuesta(u);
    const r = u.inst === "ley" ? presentarLey(ley, {}) : firmarCompuesta(ley, u.inst);
    u.nombre = ""; if (r.ok !== false) { u.texto = ""; u.lectura = null; u.objeto = ""; u.tema = ""; u.clausulas = []; }
    mostrar(r.msg ? r : { msg: "No se pudo.", tipo: "aviso" });
  };
}

// interpreta lo que el jugador escribió y arma las piezas
function aplicarTextoLey(texto) {
  const u = estadoUIRedactor();
  u.texto = String(texto || "").trim();
  if (!u.texto || typeof interpretarLey !== "function") { u.lectura = null; return null; }
  const L = interpretarLey(u.texto, u);
  u.lectura = L;
  if (!L.noEntendi) { Object.assign(u, L.piezas); u.clausulas = []; }
  return L;
}

// modo de la pestaña: catálogo o desde cero
const _htmlLeyesCero = htmlLeyes;
htmlLeyes = function () {
  const modo = UI.lyModo || "catalogo";
  const sw = `<div class="row" style="gap:6px;margin-bottom:8px"><button class="${modo === "catalogo" ? "" : "sec"}" data-lymodo="catalogo">Partir del catálogo</button><button class="${modo === "cero" ? "" : "sec"}" data-lymodo="cero">Escribir desde cero</button></div>`;
  const base = _htmlLeyesCero.apply(this, arguments);
  if (modo !== "cero") return sw + base;
  const i0 = base.indexOf("<h3>Redactar un proyecto</h3>");
  const marcas = ["<h3>Tus expedientes</h3>", "<h3>En trámite</h3>"];
  const i1 = marcas.map(m => base.indexOf(m)).find(i => i > 0);
  if (i0 < 0 || !i1) return sw + htmlRedactorCero() + base;
  return sw + base.slice(0, i0) + htmlRedactorCero() + base.slice(i1);
};
const _bindLeyesCero = bindLeyes;
bindLeyes = function (rerender) {
  document.querySelectorAll("[data-lymodo]").forEach(b => b.onclick = () => { UI.lyModo = b.dataset.lymodo; rerender(); });
  if ((UI.lyModo || "catalogo") !== "cero") return _bindLeyesCero.apply(this, arguments);
  bindRedactorCero(rerender);
  // sin el formulario del catálogo, el bind original no llega a los botones del trámite
  const mostrar = r => colaEventos([{ titulo: "Trámite legislativo", texto: r.msg, pasos: r.pasos, tipo: r.tipo || "info", decision: r.decision }], rerender);
  document.querySelectorAll("[data-lyst]").forEach(b => b.onclick = () => mostrar(tratarSobreTablas(+b.dataset.lyst)));
  document.querySelectorAll("[data-lyret]").forEach(b => b.onclick = () => mostrar(retirarLey(+b.dataset.lyret)));
  if (typeof bindTramite === "function") bindTramite(rerender);
};
