// =============================================================
//  VALDORA - Fichas de políticos reales en la interfaz
//  Cuando un candidato a ministro, un ministro o un perfil de
//  Economía es una persona real, se muestra su trayectoria
//  pública: cargo, virtudes y contras documentadas y fuentes.
// =============================================================

function fichaRealPorNombre(nombre) {
  if (typeof PERSONAJES_REALES === "undefined" || !nombre) return null;
  return PERSONAJES_REALES.find(p => p.nombre === nombre.trim()) || null;
}
function htmlFichaReal(p) {
  const li = a => (a || []).map(x => `<li>${esc(x)}</li>`).join("");
  const fuentes = (p.fuentes || []).slice(0, 3).map((u, i) => { let h = ""; try { h = new URL(u).hostname.replace(/^www\./, ""); } catch (e) { h = "fuente " + (i + 1); } return `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(h)}</a>`; }).join(" · ");
  return `<details class="ficha-real"><summary>Trayectoria real · ${esc(p.espacio || "")}</summary>
    <p class="small">${esc(p.cargoActual || "")}</p>
    <div class="fr-cols"><div><b class="fr-mas">A favor</b><ul>${li(p.virtudes)}</ul></div><div><b class="fr-menos">En contra</b><ul>${li(p.contras)}</ul></div></div>
    ${fuentes ? `<p class="small muted">Fuentes: ${fuentes}</p>` : ""}</details>`;
}
function resumenRealCorto(p) {
  const v = (p.virtudes || []).slice(0, 2), c = (p.contras || []).slice(0, 2);
  return `<span class="fr-corto small"><span class="muted">${esc(p.cargoActual || "")}</span>${v.map(x => `<span class="fr-mas">+ ${esc(x)}</span>`).join("")}${c.map(x => `<span class="fr-menos">− ${esc(x)}</span>`).join("")}</span>`;
}
function decorarReales(raiz) {
  if (typeof PERSONAJES_REALES === "undefined" || !raiz || !raiz.querySelectorAll) return;
  raiz.querySelectorAll(".cand:not([data-fr]), .min-ficha:not([data-fr])").forEach(el => {
    el.dataset.fr = "1";
    const b = el.querySelector("b"); const p = b && fichaRealPorNombre(b.textContent);
    if (!p) return;
    const btn = el.querySelector("button");
    if (btn && el.classList.contains("cand")) btn.insertAdjacentHTML("beforebegin", htmlFichaReal(p)); else el.insertAdjacentHTML("beforeend", htmlFichaReal(p));
  });
  raiz.querySelectorAll("[data-eco]:not([data-fr])").forEach(el => {
    el.dataset.fr = "1";
    const P = typeof PERFILES_ECONOMIA !== "undefined" ? PERFILES_ECONOMIA.find(x => x.id === el.dataset.eco) : null;
    const p = P && P.realId ? PERSONAJES_REALES.find(x => x.id === P.realId) : null;
    if (p) el.insertAdjacentHTML("beforeend", resumenRealCorto(p));
  });
}
(function () {
  if (typeof MutationObserver === "undefined" || typeof document === "undefined") return;
  let pend = false;
  const obs = new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; decorarReales(document.body); }); });
  const arrancar = () => { obs.observe(document.body, { childList: true, subtree: true }); decorarReales(document.body); };
  if (document.body) arrancar(); else document.addEventListener("DOMContentLoaded", arrancar);
})();
