// =============================================================
//  VALDORA - Interfaz y móvil
//  · Modales accesibles: rol de diálogo, foco adentro, Escape para cerrar
//    y el foco vuelve a donde estaba.
//  · Opciones hechas con <div> y zonas del mapa usables con teclado.
//  · Modo celular: barra inferior fija con saltos a cada sección y el
//    botón de terminar el mes siempre a mano.
//  No cambia reglas del juego: sólo se engancha a lo que ya dibuja la interfaz.
// =============================================================

const MOVIL_MQ = window.matchMedia ? window.matchMedia("(max-width: 760px)") : { matches: false, addEventListener() {} };
const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// ---------- Modales ----------
let focoPrevioModal = null;
function prepararModal() {
  const m = $("#modal"), caja = $("#modalCaja");
  if (m.classList.contains("oculto")) return;
  caja.setAttribute("role", caja.classList.contains("malo") || caja.classList.contains("aviso") ? "alertdialog" : "dialog");
  caja.setAttribute("aria-modal", "true");
  const h = caja.querySelector("h2, h3");
  if (h) { h.id = h.id || "modalTitulo"; caja.setAttribute("aria-labelledby", h.id); caja.removeAttribute("aria-label"); }
  else { caja.removeAttribute("aria-labelledby"); caja.setAttribute("aria-label", "Aviso"); }
  accesibilizar(caja);
  // si el foco ya está adentro (el usuario está eligiendo), no lo movemos
  if (caja.contains(document.activeElement)) return;
  const prim = caja.querySelector("#mOk, #mOk2, .opciones .opcion, " + FOCUSABLE);
  if (prim) prim.focus({ preventScroll: true });
}
function alAbrirOCerrarModal() {
  const abierto = !$("#modal").classList.contains("oculto");
  document.body.classList.toggle("modal-abierto", abierto);
  if (abierto) {
    if (!focoPrevioModal && !$("#modalCaja").contains(document.activeElement)) focoPrevioModal = document.activeElement;
    prepararModal();
  } else {
    const f = focoPrevioModal; focoPrevioModal = null;
    if (f && document.contains(f) && f.focus) f.focus({ preventScroll: true });
  }
}
new MutationObserver(alAbrirOCerrarModal).observe($("#modal"), { attributes: true, attributeFilter: ["class"] });
new MutationObserver(() => requestAnimationFrame(prepararModal)).observe($("#modalCaja"), { childList: true });

document.addEventListener("keydown", e => {
  const abierto = !$("#modal").classList.contains("oculto");
  if (!abierto) return;
  const caja = $("#modalCaja");
  if (e.key === "Escape") {
    // sólo cerramos si el modal ofrece una salida sin consecuencias
    const salida = caja.querySelector("#mCancel, #mCerrar");
    if (salida) { e.preventDefault(); salida.click(); }
    return;
  }
  if (e.key === "Tab") {
    const els = [...caja.querySelectorAll(FOCUSABLE)].filter(el => el.offsetParent !== null);
    if (!els.length) return;
    const pri = els[0], ult = els[els.length - 1];
    if (!caja.contains(document.activeElement)) { e.preventDefault(); pri.focus(); }
    else if (e.shiftKey && document.activeElement === pri) { e.preventDefault(); ult.focus(); }
    else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); pri.focus(); }
  }
});

// ---------- Teclado en opciones y mapa ----------
function accesibilizar(raiz) {
  if (!raiz) return;
  // tarjetas de opción hechas con <div> (creación, interna, época...)
  raiz.querySelectorAll("div.opcion:not(.pref-fila)").forEach(el => {
    if (el.dataset.a11y) return;
    el.dataset.a11y = "1";
    el.setAttribute("role", "button");
    el.tabIndex = 0;
    if (el.classList.contains("sel")) el.setAttribute("aria-pressed", "true");
  });
  // zonas del mapa
  raiz.querySelectorAll("svg.mapa [data-prov]").forEach(el => {
    if (el.dataset.a11y) return;
    el.dataset.a11y = "1";
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    const t = el.querySelector("title");
    if (t) el.setAttribute("aria-label", t.textContent);
    if (el.classList.contains("sel")) el.setAttribute("aria-pressed", "true");
  });
  const svg = raiz.querySelector("svg.mapa");
  if (svg) svg.setAttribute("role", "group");
}
document.addEventListener("keydown", e => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const el = e.target;
  if (!el || !el.getAttribute || el.getAttribute("role") !== "button" || el.tagName === "BUTTON") return;
  e.preventDefault();
  if (el.dataset.prov) UI.focoProv = el.dataset.prov;
  el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
});

// ---------- Barra inferior del celular ----------
const BOTONES_FIN = ["#bSemana", "#bTrim", "#lFin", "#legFin"];
const CORTOS = { Mapa: "Mapa", Acciones: "Acciones", Encuesta: "Encuesta", Diario: "Diario", Conocimiento: "-" };
function seccionesDePantalla() {
  // tarjetas principales con título: mapa, acciones, encuesta, diario…
  const cards = [...app.querySelectorAll(":scope > .grid > .card, :scope > .grid > .stack > .card, :scope > .stack > .card")];
  return cards.map(c => {
    const h = c.querySelector(":scope > h2, :scope > .row > h2");
    if (!h) return null;
    const pal = h.textContent.trim().split(/\s+/)[0].replace(/[^\wáéíóúñÁÉÍÓÚÑ]/g, "");
    return pal ? { el: c, n: CORTOS[pal] || pal, prio: CORTOS[pal] ? 0 : 1 } : null;
  }).filter(Boolean).filter(x => x.n !== "-")
    // primero las secciones conocidas, en el orden en que aparecen
    .sort((a, b) => a.prio - b.prio).slice(0, 4)
    .sort((a, b) => a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
}
function renderBarraMovil() {
  let barra = document.getElementById("barraMovil");
  const enPartida = typeof S !== "undefined" && S && (S.fase === "campana" || S.fase === "gobierno") && !S.perdio && !S.terminoMandato;
  const fin = BOTONES_FIN.map(s => app.querySelector(s)).find(Boolean);
  if (!MOVIL_MQ.matches || !enPartida || !fin) {
    if (barra) barra.remove();
    document.body.classList.remove("con-barra-movil");
    return;
  }
  if (!barra) {
    barra = document.createElement("nav");
    barra.id = "barraMovil";
    barra.setAttribute("aria-label", "Navegación rápida");
    document.body.appendChild(barra);
  }
  document.body.classList.add("con-barra-movil");
  delete barra.dataset.confirmado;
  const nav = app.querySelector(".tabs.portal-nav, .tabs");
  let saltos = seccionesDePantalla();
  // en el portal de gobierno las pestañas ya ordenan todo: alcanza con volver a ellas
  if (nav && S.fase === "gobierno") saltos = [{ el: nav, n: "Secciones" }];
  const zona = S.fase === "campana" && typeof PROVINCIAS !== "undefined" ? (PROVINCIAS.find(p => p.id === UI.provSel) || {}).nombre : "";
  const ap = S.fase === "campana" ? S.ap : null;
  barra.innerHTML = `
    ${zona ? `<div class="bm-zona" aria-live="polite">Zona elegida: <b>${esc(zona)}</b></div>` : ""}
    <div class="bm-fila">
      ${saltos.map((s, i) => `<button class="sec bm-salto" data-bm="${i}">${esc(s.n)}</button>`).join("")}
      <button class="bm-fin" ${fin.disabled ? "disabled" : ""}>Fin del mes ▸${ap != null ? `<small>${ap} acc. sin usar</small>` : ""}</button>
    </div>`;
  barra.querySelectorAll("[data-bm]").forEach(b => b.onclick = () => {
    const s = saltos[+b.dataset.bm];
    if (s && s.el && document.contains(s.el)) s.el.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  barra.querySelector(".bm-fin").onclick = () => {
    const f = BOTONES_FIN.map(s => app.querySelector(s)).find(Boolean);
    if (!f || f.disabled) return;
    if (S.fase === "campana" && S.ap > 0 && !barra.dataset.confirmado) {
      // en el celular es fácil tocarlo sin querer: con acciones sin usar, pedimos un segundo toque
      barra.dataset.confirmado = "1";
      const b = barra.querySelector(".bm-fin");
      b.innerHTML = `¿Seguro? Te quedan ${S.ap}`;
      b.classList.add("bm-confirmar");
      setTimeout(() => { if (document.contains(b)) renderBarraMovil(); }, 3000);
      return;
    }
    f.click();
  };
}

// ---------- Mapa en el celular: al tocar una zona, mostrarla en la barra sin perder el lugar ----------
let ultimaZona = null;
function trasRender() {
  accesibilizar(app);
  renderBarraMovil();
  // si se eligió una zona con teclado, devolver el foco a esa zona tras redibujar el mapa
  if (UI.focoProv) {
    const el = app.querySelector(`svg.mapa [data-prov="${UI.focoProv}"]`);
    UI.focoProv = null;
    if (el) el.focus({ preventScroll: true });
  }
  if (typeof S !== "undefined" && S && S.fase === "campana" && UI.provSel !== ultimaZona) {
    const b = document.querySelector("#barraMovil .bm-zona");
    if (b && ultimaZona) { b.classList.remove("bm-pulso"); void b.offsetWidth; b.classList.add("bm-pulso"); }
    ultimaZona = UI.provSel;
  }
}
let rafMovil = 0;
new MutationObserver(() => { cancelAnimationFrame(rafMovil); rafMovil = requestAnimationFrame(trasRender); }).observe(app, { childList: true });
if (MOVIL_MQ.addEventListener) MOVIL_MQ.addEventListener("change", renderBarraMovil);
trasRender();
