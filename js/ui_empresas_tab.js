// =============================================================
//  VALDORA - Pestaña de Empresas del Estado e inversiones, con el
//  medidor del rumbo y la vista previa antes de confirmar.
//  Usa el motor de js/empresas.js (Departamento de Economía).
// =============================================================

function htmlRumbo() {
  if (typeof rumbo !== "function") return "";
  const R0 = rumbo(), c = Math.round(R0.congruencia || 0), d = R0.direccion || 0;
  const pos = Math.round(50 + R.clamp(d, -1, 1) * 46);
  return `<div class="rumbo card">
    <div class="row" style="justify-content:space-between;align-items:baseline"><b>Rumbo del gobierno</b><span class="small">Congruencia <b class="${c >= 65 ? "up-good" : c < 45 ? "up-bad" : ""}">${c}/100</b></span></div>
    <div class="rumbo-eje"><span class="small muted">Estado presente</span><div class="rumbo-barra"><i style="left:${pos}%"></i></div><span class="small muted">Mercado y orden fiscal</span></div>
    <div class="rumbo-cong"><i style="width:${c}%"></i></div>
    <p class="small">${esc(textoRumbo())}</p>
    <p class="small muted">Las medidas que apuntan para el mismo lado durante meses dan respaldo; los volantazos lo quitan. Suman las empresas, las inversiones, los subsidios, la movilidad, los impuestos y las políticas de cada ministerio.</p>
  </div>`;
}
function htmlTabEmpresas() {
  if (typeof htmlEmpresasInversiones !== "function") return `<p class="small muted">Sin datos de empresas.</p>`;
  return `<p class="small muted">Las empresas del Estado aportan o le cuestan al Tesoro; las inversiones traen dólares mientras se construyen y después pagan impuestos y regalías. Antes de cada decisión vas a ver su impacto.</p>
    ${htmlRumbo()}${htmlEmpresasInversiones()}`;
}

// vista previa: qué mueve la decisión antes de firmarla
function chipPreview(lbl, v, buenoSiBaja, fmtv) {
  if (v == null || !isFinite(v) || Math.abs(v) < 1e-6) return "";
  const bueno = buenoSiBaja ? v < 0 : v > 0;
  return `<span class="chip-imp ${bueno ? "bueno" : "malo"}">${lbl} ${v > 0 ? "+" : "−"}${fmtv(Math.abs(v))}</span>`;
}
function confirmarConPreview(titulo, p, run) {
  if (!p) return run();
  const chips = [
    chipPreview("Déficit", p.deficit, true, v => fmt(v, 2) + " pp"),
    chipPreview("Reservas", p.reservas, false, v => "US$ " + n0(v) + " M"),
    chipPreview("Reservas por mes", p.reservasMes, false, v => "US$ " + n0(v) + " M"),
    chipPreview("Crecimiento", p.crecimiento, false, v => fmt(v, 2) + " pp"),
    chipPreview("Empleo", p.empleo, false, v => fmt(v, 1) + " mil"),
  ].join("");
  modal(`<h2>${esc(titulo)}</h2>${p.nota ? `<p class="small muted">${esc(p.nota)}</p>` : ""}
    <div class="impacto-prev">${chips || '<span class="small muted">Sin impacto fiscal directo.</span>'}</div>
    <p>${esc(p.texto || "")}</p>
    <div class="row" style="justify-content:flex-end;gap:8px"><button class="sec" id="mNo">Cancelar</button><button id="mSi">Confirmar</button></div>`, "info");
  $("#mNo").onclick = () => cerrarModal();
  $("#mSi").onclick = () => { cerrarModal(); run(); };
}
