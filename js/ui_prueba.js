// =============================================================
//  VALDORA - Botón y atajo de la partida de prueba
//  · En la portada, un enlace discreto: "Probar como presidente electo".
//  · En la URL: ?prueba=presidente arranca directo (útil en el celular).
//    Después se limpia la URL, así recargar no pisa la partida: la
//    partida queda en el autoguardado y sigue con "Continuar".
// =============================================================

function abrirPartidaPrueba() {
  if (!partidaPresidenteElecto()) {
    modal(`<h2>No se pudo armar la partida de prueba</h2><p>La campaña automática no llegó a ganar. Probá de nuevo.</p><div class="row" style="justify-content:flex-end"><button id="mOk">Entendido</button></div>`, "aviso");
    $("#mOk").onclick = cerrarModal;
    return false;
  }
  autoguardar();
  UI.provSel = PROVINCIAS.slice().sort((a, b) => b.pob - a.pob)[0].id;
  renderJuego();
  const yo = S.jugador, P = PARTIDOS[yo.partido];
  modal(`<h2>Partida de prueba: presidente electo</h2>
    <p>La campaña se jugó sola con el motor del juego y ganaste. Sos <b>${esc(yo.nombre)}</b> (${esc(P.nombre)}) y arrancás el primer mes del mandato.</p>
    <p class="small muted">Tu bloque: ${S.dip[yo.partido] || 0} de 257 diputados y ${S.sen[yo.partido] || 0} de 72 senadores. La partida ya quedó en el autoguardado: si cerrás el navegador, seguís con "Continuar".</p>
    <div class="row" style="justify-content:flex-end"><button id="mOk">A gobernar</button></div>`, "bueno");
  $("#mOk").onclick = cerrarModal;
  return true;
}

// enlace discreto en la portada
const _renderPortadaPrueba = renderPortada;
renderPortada = function () {
  _renderPortadaPrueba.apply(this, arguments);
  const caja = document.querySelector(".portada");
  if (!caja || document.getElementById("bPrueba")) return;
  const p = document.createElement("p");
  p.className = "small";
  p.style.marginTop = "14px";
  p.innerHTML = `<button id="bPrueba" class="link-prueba" title="Salta la campaña: la juega sola y arrancás gobernando">Probar como presidente electo (saltar la campaña)</button>`;
  caja.insertBefore(p, caja.lastElementChild);
  $("#bPrueba").onclick = abrirPartidaPrueba;
};

(function () {
  let pedido = null;
  try { pedido = new URLSearchParams(location.search).get("prueba"); } catch (e) {}
  if (pedido === "presidente" || pedido === "") {
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {}
    abrirPartidaPrueba();
  } else if (!S) renderPortada();
})();
