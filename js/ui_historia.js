// =============================================================
//  VALDORA - Interfaz de las mecánicas electorales de Historia
//  Confianza en los partidos, pacto y bajada del balotaje,
//  coalición en la barra y decisiones con opciones propias.
// =============================================================

const _renderEstadoHist = renderEstado;
renderEstado = function () {
  _renderEstadoHist.apply(this, arguments);
  const el = $("#estado"); if (!S || !el) return;
  if (S.fase === "campana" && S.confianza != null) {
    const c = Math.round(S.confianza);
    el.insertAdjacentHTML("beforeend", `<span class="pill ${c < 35 ? "pill-bronca" : ""}" title="Confianza en los partidos. Debajo de 45 crece el voto bronca: los partidos tradicionales pierden y lo nuevo o antisistema gana, sobre todo entre los jóvenes.">Confianza <b>${c}</b></span>`);
  }
  if (S.fase === "gobierno" && S.coalicion) {
    const C = S.coalicion, P = PARTIDOS[C.partido];
    el.insertAdjacentHTML("beforeend", C.rota
      ? `<span class="pill" title="La coalición se rompió">Coalición <b>rota</b></span>`
      : `<span class="pill" title="Lealtad de ${esc(P.nombre)}. Línea roja: ${esc(LINEAS_ROJAS[C.linea].txt)}. Debajo de 20 rompe.">Socio ${esc(P.corto)} <b>${Math.round(C.lealtad)}</b></span>`);
  }
};

// decisiones con sus propias opciones (por ejemplo, la entrega anticipada)
const _mostrarDecisionHist = mostrarDecision;
mostrarDecision = function (e, siguiente) {
  if (!e.opciones) return _mostrarDecisionHist.apply(this, arguments);
  modal(`<h2>${esc(e.titulo)}</h2><p>${esc(e.texto)}</p><div class="opciones">${e.opciones.map(([v, n, d]) => `<button class="opcion" data-op="${v}"><b>${esc(n)}</b>${d ? `<span class="small muted">${esc(d)}</span>` : ""}</button>`).join("")}</div>`, "aviso");
  document.querySelectorAll("#modalCaja [data-op]").forEach(b => b.onclick = () => {
    const r = resolverDecision(e.decision, b.dataset.op);
    modal(`<p>${esc(r.msg)}</p><div class="row" style="justify-content:flex-end"><button id="mOk">Continuar</button></div>`, S.perdio ? "malo" : "info");
    $("#mOk").onclick = siguiente;
  });
};

// tarjeta de balotaje en la campaña: pactar con el tercero o bajarse
const _renderCampanaHist = renderCampana;
renderCampana = function () {
  _renderCampanaHist.apply(this, arguments);
  const P = S && S.pactoBalotaje;
  if (!P || P.hecho || !S.balotaje) return;
  const acc = document.querySelector("#app .acciones");
  const card = acc && acc.closest(".card");
  if (!card) return;
  const t = PARTIDOS[P.partido];
  const af = afinidadTercero();
  const bajar = puedeBajarse();
  card.insertAdjacentHTML("afterbegin", `
    <div class="pacto card">
      <div class="carta-quien">${typeof retratoSVG === "function" ? retratoSVG(P.nombre, 44, t.color) : ""}<div><div class="small muted">Salió tercero con ${fmt(P.pct)}%</div><b>${esc(P.nombre)} · ${esc(t.corto)}</b></div></div>
      <p>Tiene la llave del balotaje. ${af > 0.6 ? "Sus votantes están cerca de vos." : af > 0.35 ? "Sus votantes dudan entre los dos." : "Sus votantes están lejos de vos: el traspaso va a ser chico."} ¿Qué le ofrecés?</p>
      <div class="opciones dos">
        <button class="opcion" data-pacto="cargos"><b>Ministerios en tu gobierno</b><span class="small muted">El mayor traspaso de votos. Entra a la coalición con su línea roja y más riesgo.</span></button>
        <button class="opcion" data-pacto="programa"><b>Un programa común</b><span class="small muted">Traspaso menor. Entra a la coalición con su línea roja.</span></button>
        <button class="opcion" data-pacto="nada"><b>Nada: ir solo</b><span class="small muted">Sin deudas con nadie. Su gente vota libre.</span></button>
        ${bajar ? `<button class="opcion peligro-op" data-pacto="bajarse"><b>Bajarte del balotaje</b><span class="small muted">Las encuestas te dan más de 15 puntos abajo. No ganás, pero el ganador asume debilitado y vos volvés en cuatro años.</span></button>` : ""}
      </div>
    </div>`);
  card.querySelectorAll("[data-pacto]").forEach(b => b.onclick = () => {
    const r = b.dataset.pacto === "bajarse" ? bajarseBalotaje() : pactarBalotaje(b.dataset.pacto);
    if (S.perdio) return colaEventos([{ titulo: "Te bajaste del balotaje", texto: r.msg, tipo: "aviso" }], () => renderFin(false));
    colaEventos([{ titulo: "Pacto de balotaje", texto: r.msg, tipo: b.dataset.pacto === "nada" ? "info" : "bueno" }], renderJuego);
  });
};
