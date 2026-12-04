// =============================================================
//  VALDORA - Vista previa del impacto ("Que se entienda")
//  Muestra qué mueve cada medida de gobierno y cada acción de
//  campaña antes de elegirla, con los chips de ui_alma.js:
//  dirección y no números, como en los juegos de cartas.
// =============================================================

// acciones de campaña: lo que mueve cada una y su riesgo
const PISTAS_ACCION = {
  recorrida: { mas: ["Conocimiento en la provincia", "Intención de voto en la provincia"] },
  acto: { mas: ["Intención de voto en la provincia", "Militancia"], riesgo: "Si va poca gente, la foto del acto vacío te baja la imagen" },
  spot: { mas: ["Simpatía del grupo elegido", "Conocimiento en todo el país"], riesgo: "A veces lo critican por oportunista" },
  redes: { mas: ["Jóvenes", "Conocimiento en todo el país"], riesgo: "Puede viralizarse un video viejo en tu contra" },
  entrevista: { mas: ["Imagen", "Grupos que miran ese medio"], riesgo: "Si el medio te es hostil y tu oratoria floja, te sale mal" },
  pacto: { mas: ["Grupos del sector"], menos: ["Libertad en el gobierno: el compromiso se cobra"] },
  recaudar: { mas: ["Plata de campaña"] },
  militantes: { mas: ["Militancia", "Fiscales de mesa"] },
  operacion: { mas: ["Baja la imagen del rival"], riesgo: "Una de cada cuatro se descubre: escándalo y te baja la imagen" },
  avales: { mas: ["Avales para la interna"] },
  lealtad: { mas: ["Lealtad del líder del partido"] },
  comites: { mas: ["Apoyo interno", "Militancia"] },
};
function htmlPistaAccion(id) {
  const P = PISTAS_ACCION[id]; if (!P) return "";
  return `<span class="pista-acc">${(P.mas || []).map(t => `<span class="chip-imp bueno">▲ ${esc(t)}</span>`).join("")}${(P.menos || []).map(t => `<span class="chip-imp malo">▼ ${esc(t)}</span>`).join("")}${P.riesgo ? `<span class="chip-imp riesgo" title="${esc(P.riesgo)}">⚠ Riesgo</span>` : ""}</span>`;
}
// medidas de gobierno: efectos inmediatos, por trimestre y grupos
function impactoMedida(m) {
  const ind = { ...(m.ef || {}) };
  for (const k in (m.dur || {})) if (k !== "n" && typeof m.dur[k] === "number") ind[k] = (ind[k] || 0) + m.dur[k];
  return { ind, grp: m.grupos || {} };
}
function decorarPreview(raiz) {
  if (!raiz || !raiz.querySelectorAll || typeof chipsImpacto !== "function") return;
  // medidas
  if (typeof MEDIDAS !== "undefined") raiz.querySelectorAll("[data-medida]:not([data-prev]), [data-derogar]:not([data-prev])").forEach(b => {
    b.dataset.prev = "1";
    const fila = b.closest(".row[style*='border-bottom']") || b.parentElement && b.parentElement.parentElement;
    if (!fila || fila.dataset.prevFila) return;
    fila.dataset.prevFila = "1";
    const m = MEDIDAS.find(x => x.id === (b.dataset.medida || b.dataset.derogar)); if (!m) return;
    const chips = chipsImpacto(impactoMedida(m)); if (!chips) return;
    const izq = fila.firstElementChild; if (izq) izq.insertAdjacentHTML("beforeend", `<div class="impacto-prev chico">${chips}</div>`);
  });
  // acciones de campaña
  raiz.querySelectorAll(".acciones .accion[data-acc]:not([data-prev])").forEach(b => {
    b.dataset.prev = "1";
    const h = htmlPistaAccion(b.dataset.acc); if (h) b.insertAdjacentHTML("beforeend", h);
    const P = PISTAS_ACCION[b.dataset.acc]; if (P && P.riesgo) b.title = (b.title ? b.title + " " : "") + "Riesgo: " + P.riesgo + ".";
  });
}
(function () {
  if (typeof MutationObserver === "undefined" || typeof document === "undefined") return;
  let pend = false;
  const obs = new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; decorarPreview(document.body); }); });
  const arrancar = () => { obs.observe(document.body, { childList: true, subtree: true }); decorarPreview(document.body); };
  if (document.body) arrancar(); else document.addEventListener("DOMContentLoaded", arrancar);
})();
