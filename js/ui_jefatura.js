// =============================================================
//  VALDORA - Interfaz de las órdenes al Jefe de Gabinete
// =============================================================

function htmlOrdenJG() {
  const O = S.ordenJG && S.ordenJG.mes === S.mes ? S.ordenJG : null;
  const jg = typeof titularDe === "function" ? titularDe("Jefe de Gabinete") : null;
  let cuerpo = "";
  if (O) {
    cuerpo = `<div class="jg-respuesta">
      <div class="carta-quien">${typeof retratoSVG === "function" ? retratoSVG(O.jg, 44) : ""}<div><div class="small muted">Jefatura de Gabinete</div><b>${esc(O.jg)}</b></div></div>
      <p class="carta-cita">«Presidente: entendí que quiere ${esc(O.entendido || O.nombre)}. Hablé con ${esc(O.consultados.map(c => `${c.nombre} (${c.cargo})`).join(", "))} y le traigo ${O.propuestas.length} alternativas.${O.nota ? " " + esc(O.nota) : ""}»</p>
      <div class="opciones">${O.propuestas.map(p => `<button class="opcion ${O.ejecutada === p.i ? "sel" : ""}" data-jgprop="${p.i}" ${O.ejecutada != null ? "disabled" : ""}><b>${esc(p.t)}</b><span class="small muted">${esc(p.d)}</span>${typeof chipsImpacto === "function" ? chipsImpacto(p.ver ? { ...p.op, ind: { ...(p.op.ind || {}), ...p.ver } } : p.op) : ""}</button>`).join("")}</div>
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

const _htmlGabineteJG = htmlGabinete;
htmlGabinete = function () {
  const base = _htmlGabineteJG.apply(this, arguments);
  if (UI.minSel && typeof ministerio === "function" && ministerio(UI.minSel)) return base;
  return htmlOrdenJG() + base;
};

function mandarOrdenJG(txt) {
  const r = ordenJefatura(txt);
  if (!r.ok && r.pregunta) return preguntarJG(r.pregunta);
  if (!r.ok) { modal(`<p>${esc(r.msg)}</p><div class="row" style="justify-content:flex-end"><button id="mOk">OK</button></div>`, "aviso"); $("#mOk").onclick = cerrarModal; return; }
  renderJuego();
  const el = document.querySelector(".jg-respuesta"); if (el) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

// el Jefe de Gabinete no entendió: pregunta en vez de rechazar
function preguntarJG(q) {
  const jg = typeof titularDe === "function" ? titularDe("Jefe de Gabinete") : null;
  modal(`<h3>${esc(jg ? jg.nombre : "Jefatura de Gabinete")}</h3><p class="carta-cita">«${esc(q.texto)}»</p>
    <div class="row" style="gap:6px;flex-wrap:wrap">${q.opciones.map((o, i) => `<button class="sec" data-jgq="${i}">${esc(o.label)}</button>`).join("")}</div>
    <div class="row" style="gap:8px;margin-top:10px"><input id="jgAclara" type="text" maxlength="160" placeholder="O explicalo de otra forma" style="flex:1;min-width:180px"><button id="jgAclaraOk">Responder</button></div>
    <div class="row" style="justify-content:flex-end;margin-top:6px"><button class="sec" id="mOk">Cancelar</button></div>`, "info");
  document.querySelectorAll("#modalCaja [data-jgq]").forEach(b => b.onclick = () => { cerrarModal(); mandarOrdenJG(q.opciones[+b.dataset.jgq].texto); });
  const resp = () => { const v = ($("#jgAclara") || {}).value; if (v && v.trim()) { cerrarModal(); mandarOrdenJG(v); } };
  $("#jgAclaraOk").onclick = resp;
  $("#jgAclara").onkeydown = e => { if (e.key === "Enter") resp(); };
  $("#mOk").onclick = cerrarModal;
}

document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("#jgEnviar, [data-jgej], [data-jgprop]");
  if (!t || !S) return;
  if (t.id === "jgEnviar") return mandarOrdenJG(($("#jgTexto") || {}).value);
  if (t.dataset.jgej) return mandarOrdenJG(t.dataset.jgej);
  if (t.dataset.jgprop != null) {
    const r = ejecutarPropuestaJG(+t.dataset.jgprop);
    modal(`<p>${esc(r.msg)}</p><div class="row" style="justify-content:flex-end"><button id="mOk">Continuar</button></div>`, r.ok ? "bueno" : "aviso");
    $("#mOk").onclick = () => { cerrarModal(); renderJuego(); };
  }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target && e.target.id === "jgTexto") mandarOrdenJG(e.target.value); });
