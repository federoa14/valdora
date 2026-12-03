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
      <p class="carta-cita">«Presidente: sobre su pedido de ${esc(O.nombre)}, hablé con ${esc(O.consultados.map(c => `${c.nombre} (${c.cargo})`).join(", "))}. Le traigo ${O.propuestas.length} alternativas.»</p>
      <div class="opciones">${O.propuestas.map(p => `<button class="opcion ${O.ejecutada === p.i ? "sel" : ""}" data-jgprop="${p.i}" ${O.ejecutada != null ? "disabled" : ""}><b>${esc(p.t)}</b><span class="small muted">${esc(p.d)}</span>${typeof chipsImpacto === "function" ? chipsImpacto(p.ver ? { ...p.op, ind: { ...(p.op.ind || {}), ...p.ver } } : p.op) : ""}</button>`).join("")}</div>
      ${O.ejecutada != null ? `<p class="small muted">Elegiste: <b>${esc(O.propuestas[O.ejecutada].t)}</b>. Podés dar otra orden.</p>` : `<p class="small muted">Poner en marcha una propuesta ocupa 1 casillero de agenda.</p>`}
    </div>`;
  }
  const pend = O && O.ejecutada == null;
  return `<div class="bloque jg-orden card">
    <h3>Darle una orden al Jefe de Gabinete</h3>
    <p class="small muted">Escribí con tus palabras qué querés lograr. ${jg ? esc(jg.nombre) : "Tu jefe de gabinete"} consulta a los ministros del área y vuelve con propuestas para elegir. Hasta dos órdenes por mes.</p>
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
  if (!r.ok) { modal(`<p>${esc(r.msg)}</p><div class="row" style="justify-content:flex-end"><button id="mOk">OK</button></div>`, "aviso"); $("#mOk").onclick = cerrarModal; return; }
  renderJuego();
  const el = document.querySelector(".jg-respuesta"); if (el) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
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
