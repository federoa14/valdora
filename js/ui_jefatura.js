// =============================================================
//  VALDORA - Interfaz de las órdenes al Jefe de Gabinete
// =============================================================

function htmlOrdenJG() {
  const O = S.ordenJG && S.ordenJG.mes === S.mes ? S.ordenJG : null;
  const jg = typeof titularDe === "function" ? titularDe("Jefe de Gabinete") : null;
  let cuerpo = "";
  if (O) {
    const V = O.veredicto && typeof VEREDICTOS !== "undefined" ? VEREDICTOS[O.veredicto] : null;
    const caso = O.razones && O.razones.length;
    const quienes = O.consultados.map(c => /^la cartera de/.test(c.nombre) ? c.nombre : `${c.nombre} (${c.cargo})`).join(", ");
    const intro = caso
      ? (O.veredicto === "viable" ? `Presidente: entendí que quiere ${O.entendido}.` : `Presidente: entendí que quiere ${O.entendido}. Se lo digo con franqueza:`)
      : O.panorama ? `Presidente: me pregunta ${O.entendido}. Hablé con ${quienes} y estas son las opciones que tenemos.`
      : O.intencion && O.consulta ? `Presidente: me pregunta cómo ${O.entendido}. Hablé con ${quienes} y estas son las opciones que tenemos.`
      : `Presidente: entendí que quiere ${O.entendido || O.nombre}. Hablé con ${quienes} y le traigo ${O.propuestas.length} alternativas.`;
    cuerpo = `<div class="jg-respuesta">
      <div class="carta-quien">${typeof retratoSVG === "function" ? retratoSVG(O.jg, 44) : ""}<div><div class="small muted">Jefatura de Gabinete</div><b>${esc(O.jg)}</b></div></div>
      <p class="carta-cita">«${esc(intro)}${O.nota ? " " + esc(O.nota) : ""}»</p>
      ${O.explica && O.explica.length ? `<p class="small"><b>Cómo estamos hoy</b></p><ul class="jg-razones small jg-hoy">${O.explica.map(r => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}
      ${V && caso ? `<div class="jg-veredicto ${V.clase}"><b>${esc(V.nombre)}</b></div>
      <ul class="jg-razones small">${O.razones.map(r => `<li>${esc(r)}</li>`).join("")}</ul>
      <p class="small"><b>${O.veredicto === "viable" ? "Cómo podemos avanzar" : "Lo que sí podemos hacer"}</b> (consulté a ${esc(O.consultados.map(c => `${c.nombre}, ${c.cargo}`).join("; "))}):</p>` : ""}
      <div class="opciones">${O.propuestas.map(p => `<button class="opcion ${O.ejecutada === p.i ? "sel" : ""}" data-jgprop="${p.i}" ${O.ejecutada != null ? "disabled" : ""}><b>${esc(p.t)}</b><span class="small muted">${esc(p.d)}</span>${typeof chipsImpacto === "function" ? chipsImpacto(p.ver ? { ...p.op, ind: { ...(p.op.ind || {}), ...p.ver } } : p.op) : ""}${chipsPaisJG(p.op)}${p.accion === "redactor" ? `<span class="small">✎ ${p.sinCasillero ? "Abre el redactor de leyes" : "Además abre el redactor de leyes"}</span>` : ""}</button>`).join("")}</div>
      ${O.ejecutada != null ? `<p class="small muted">Elegiste: <b>${esc(O.propuestas[O.ejecutada].t)}</b>. Podés dar otra orden.</p>` : `<p class="small muted">Poner en marcha una propuesta ocupa 1 casillero de agenda.</p>`}
    </div>`;
  }
  const pend = O && O.ejecutada == null;
  return `<div class="bloque jg-orden card">
    <h3>Darle una orden al Jefe de Gabinete</h3>
    <p class="small muted">Escribí con tus palabras qué querés lograr: el tema, cuánto (un poco, a fondo, 20%), para quién, dónde y para cuándo. ${jg ? esc(jg.nombre) : "Tu jefe de gabinete"} consulta a los ministros del área y vuelve con propuestas para elegir. Hasta dos órdenes por mes.</p>
    ${pend ? "" : `<div class="row jg-form"><input id="jgTexto" type="text" maxlength="160" placeholder="Por ejemplo: que se termine la pesca ilegal en el mar" aria-label="Orden al Jefe de Gabinete"><button id="jgEnviar">Dar la orden</button></div>
    <div class="row small" style="gap:6px;flex-wrap:wrap;margin-top:6px">${EJEMPLOS_ORDEN.slice(0, 4).map(e => `<button class="sec chip-ej" data-jgej="${esc(e)}">${esc(e)}</button>`).join("")}</div>`}
    ${cuerpo}
  </div>`;
}

function chipsPaisJG(op) {
  if (!op || !op.pais || typeof nombrePais !== "function") return "";
  return Object.entries(op.pais).map(([id, v]) => `<span class="chip-imp ${v > 0 ? "bueno" : "malo"}">${v > 0 ? "▲" : "▼"} ${esc(nombrePais(id))}</span>`).join("");
}

const _htmlGabineteJG = htmlGabinete;
htmlGabinete = function () {
  const base = _htmlGabineteJG.apply(this, arguments);
  if (UI.minSel && typeof ministerio === "function" && ministerio(UI.minSel)) return base;
  return htmlOrdenJG() + base;
};

function mandarOrdenJG(txt, opts) {
  const r = ordenJefatura(txt, opts || {});
  if (!r.ok && r.pregunta) return preguntarJG(r.pregunta, txt);
  if (!r.ok) { modal(`<p>${esc(r.msg)}</p><div class="row" style="justify-content:flex-end"><button id="mOk">OK</button></div>`, "aviso"); $("#mOk").onclick = cerrarModal; return; }
  renderJuego();
  const el = document.querySelector(".jg-respuesta"); if (el) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

// el Jefe de Gabinete no entendió: lo dice, cuenta qué sí entendió y pide que se lo expliquen; nunca cambia el pedido por otro
function preguntarJG(q, original) {
  const jg = typeof titularDe === "function" ? titularDe("Jefe de Gabinete") : null;
  modal(`<h3>${esc(jg ? jg.nombre : "Jefatura de Gabinete")}: ${q.aclaracion ? "una pregunta antes de seguir" : "no entendí"}</h3><p class="carta-cita">«${esc(q.texto)}»</p>
    ${original ? `<p class="small muted">Su orden: «${esc(original)}»</p>` : ""}
    ${q.opciones && q.opciones.length ? `<div class="row" style="gap:6px;flex-wrap:wrap">${q.opciones.map((o, i) => `<button class="sec" data-jgq="${i}">${esc(o.label)}</button>`).join("")}</div>` : ""}
    <div class="row" style="gap:8px;margin-top:10px"><input id="jgAclara" type="text" maxlength="160" placeholder="Explicalo con otras palabras" value="${esc(original || "")}" style="flex:1;min-width:180px"><button id="jgAclaraOk">Responder</button></div>
    <p class="small muted">Por ejemplo: «${esc(EJEMPLOS_ORDEN[Math.floor(Math.random() * EJEMPLOS_ORDEN.length)])}». La orden no se gasta hasta que la entienda.</p>
    <div class="row" style="justify-content:flex-end;margin-top:6px"><button class="sec" id="mOk">Cancelar</button></div>`, "info");
  document.querySelectorAll("#modalCaja [data-jgq]").forEach(b => b.onclick = () => { const o = q.opciones[+b.dataset.jgq]; cerrarModal(); mandarOrdenJG(o.texto, { confirmado: !!o.confirmado, forzar: o.forzar || null }); });
  const resp = () => { const v = ($("#jgAclara") || {}).value; if (v && v.trim()) { cerrarModal(); mandarOrdenJG(v); } };
  $("#jgAclaraOk").onclick = resp;
  $("#jgAclara").onkeydown = e => { if (e.key === "Enter") resp(); };
  $("#mOk").onclick = cerrarModal;
}

// llevar un pedido al redactor de leyes, ya interpretado
function abrirRedactorCon(texto) {
  UI.lyModo = "cero";
  if (typeof aplicarTextoLey === "function") aplicarTextoLey(texto);
  UI.tabGob = "leyes"; renderJuego();
  const el = document.getElementById("lyTexto"); if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
}

document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("#jgEnviar, [data-jgej], [data-jgprop]");
  if (!t || !S) return;
  if (t.id === "jgEnviar") return mandarOrdenJG(($("#jgTexto") || {}).value);
  if (t.dataset.jgej) return mandarOrdenJG(t.dataset.jgej);
  if (t.dataset.jgprop != null) {
    const r = ejecutarPropuestaJG(+t.dataset.jgprop);
    if (r.ok && r.redactor && !r.pasos) return abrirRedactorCon(r.redactor);
    modal(`<p>${esc(r.msg)}</p><div class="row" style="justify-content:flex-end">${r.ok && r.redactor ? `<button class="sec" id="mRed">Abrir el redactor de leyes</button>` : ""}<button id="mOk">Continuar</button></div>`, r.ok ? "bueno" : "aviso");
    $("#mOk").onclick = () => { cerrarModal(); renderJuego(); };
    if ($("#mRed")) $("#mRed").onclick = () => { cerrarModal(); abrirRedactorCon(r.redactor); };
  }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target && e.target.id === "jgTexto") mandarOrdenJG(e.target.value); });
