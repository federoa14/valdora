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
const FASES_JUEGO = ["campana", "gobierno", "gobiernoLocal", "legislador"];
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
  const enPartida = typeof S !== "undefined" && S && FASES_JUEGO.includes(S.fase) && !S.perdio && !S.terminoMandato;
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
  if (nav && S.fase !== "campana") saltos = [{ el: nav, n: "Secciones" }];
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

// ---------- Mapa a pantalla completa y ficha de zona (celular, campaña) ----------
// Al tocar una zona en el celular se abre una ficha abajo con los resultados de esa
// zona y sus acciones territoriales, sin tener que bajar hasta "Acciones del mes".
document.addEventListener("click", e => {
  const z = e.target.closest && e.target.closest("#app svg.mapa [data-prov]");
  if (z && MOVIL_MQ.matches && S && S.fase === "campana") UI.fichaZona = true;
}, true);

function tarjetaMapa() { const svg = app.querySelector("#mapa svg.mapa"); return svg ? svg.closest(".card") : null; }

function renderMapaMovil() {
  const card = tarjetaMapa();
  const enCampana = MOVIL_MQ.matches && typeof S !== "undefined" && S && S.fase === "campana" && card;
  let ficha = document.getElementById("fichaZona");
  if (!enCampana) { if (ficha) ficha.remove(); document.body.classList.remove("mapa-completo"); UI.mapaCompleto = false; UI.fichaZona = false; return; }
  // botón para agrandar el mapa
  if (!card.querySelector(".bm-agrandar")) {
    const h = card.querySelector(":scope > h2");
    const b = document.createElement("button");
    b.className = "sec bm-agrandar";
    b.type = "button";
    b.setAttribute("aria-pressed", UI.mapaCompleto ? "true" : "false");
    b.textContent = UI.mapaCompleto ? "Cerrar mapa" : "Mapa grande";
    b.onclick = () => { UI.mapaCompleto = !UI.mapaCompleto; renderMapaMovil(); if (!UI.mapaCompleto) card.scrollIntoView({ block: "start" }); };
    h.insertAdjacentElement("afterend", b);
  }
  card.classList.toggle("mapa-completo", !!UI.mapaCompleto);
  document.body.classList.toggle("mapa-completo", !!UI.mapaCompleto);
  const ag = card.querySelector(".bm-agrandar");
  ag.textContent = UI.mapaCompleto ? "Cerrar mapa" : "Mapa grande";
  ag.setAttribute("aria-pressed", UI.mapaCompleto ? "true" : "false");

  if (!UI.fichaZona) { if (ficha) ficha.remove(); return; }
  const prov = PROVINCIAS.find(p => p.id === UI.provSel);
  if (!prov) return;
  const det = card.querySelector(":scope > .stack");
  const terr = Object.entries(ACCIONES).filter(([id, a]) => a.necesitaProv && app.querySelector(`[data-acc="${id}"]`));
  if (!ficha) {
    ficha = document.createElement("section");
    ficha.id = "fichaZona";
    ficha.setAttribute("role", "region");
    document.body.appendChild(ficha);
  }
  ficha.setAttribute("aria-label", "Ficha de " + prov.nombre);
  ficha.innerHTML = `
    <div class="fz-cab"><span class="fz-asa" aria-hidden="true"></span>
      <button class="sec fz-cerrar" type="button" aria-label="Cerrar la ficha">✕</button></div>
    <div class="fz-cuerpo">${det ? det.innerHTML : `<h3>${esc(prov.nombre)}</h3>`}</div>
    <div class="fz-acciones">
      ${terr.map(([id]) => { const o = app.querySelector(`[data-acc="${id}"]`); return `<button class="accion" data-fz="${id}" ${o.disabled ? "disabled" : ""}>${o.innerHTML}</button>`; }).join("")}
      <button class="sec" type="button" data-fz-todas>Todas las acciones</button>
    </div>`;
  ficha.querySelector(".fz-cerrar").onclick = () => { UI.fichaZona = false; ficha.remove(); };
  ficha.querySelectorAll("[data-fz]").forEach(b => b.onclick = () => { const o = app.querySelector(`[data-acc="${b.dataset.fz}"]`); if (o && !o.disabled) o.click(); });
  ficha.querySelector("[data-fz-todas]").onclick = () => {
    UI.fichaZona = false; UI.mapaCompleto = false; ficha.remove(); renderMapaMovil();
    const acc = app.querySelector("[data-acc]"); if (acc) acc.closest(".card").scrollIntoView({ block: "start" });
  };
}

// ---------- Pestañas de gobierno agrupadas (celular) ----------
// 14 pestañas en una fila con desplazamiento lateral son difíciles de encontrar:
// en el celular se muestran 4 grupos y, debajo, sólo las pestañas del grupo activo.
const GRUPOS_PESTANAS = {
  tab: [["Despacho", ["despacho", "resumen", "boletin", "prensa"]], ["Economía", ["economia", "presupuesto", "gabinete", "medidas"]], ["Política", ["congreso", "leyes", "poder", "conflictos"]], ["Estado", ["justicia", "cancilleria"]]],
  ltab: [["Despacho", ["despacho", "resumen", "boletin"]], ["Caja", ["presupuesto", "nacion"]], ["Política", ["leg", "leyes", "conflictos"]], ["Territorio", ["territorio"]]],
};
function agruparPestanas() {
  app.querySelectorAll(".grupos-nav").forEach(g => g.remove());
  const nav = app.querySelector(".tabs.portal-nav");
  if (!nav) return;
  const btns = [...nav.querySelectorAll("button")];
  btns.forEach(b => b.classList.remove("bm-oculta"));
  if (!MOVIL_MQ.matches) return;
  const clave = btns[0] && (btns[0].dataset.tab != null ? "tab" : btns[0].dataset.ltab != null ? "ltab" : null);
  if (!clave) return;
  const grupos = GRUPOS_PESTANAS[clave].map(([n, ids]) => [n, ids.slice()]);
  // pestañas nuevas que no estén en ningún grupo van al último, para que nunca desaparezcan
  btns.forEach(b => { const id = b.dataset[clave]; if (!grupos.some(g => g[1].includes(id))) grupos[grupos.length - 1][1].push(id); });
  const activa = (btns.find(b => b.classList.contains("on")) || btns[0]).dataset[clave];
  const gAct = grupos.find(g => g[1].includes(activa)) || grupos[0];
  btns.forEach(b => b.classList.toggle("bm-oculta", !gAct[1].includes(b.dataset[clave])));
  const avisos = ids => btns.filter(b => ids.includes(b.dataset[clave]) && /\(/.test(b.textContent)).length;
  const gn = document.createElement("div");
  gn.className = "tabs grupos-nav";
  gn.setAttribute("role", "tablist");
  gn.innerHTML = grupos.map(([n, ids], i) => `<button type="button" role="tab" aria-selected="${gAct[0] === n}" class="${gAct[0] === n ? "on" : ""}" data-grupo="${i}">${esc(n)}${avisos(ids) ? ' <i class="gn-punto" aria-label="con novedades">●</i>' : ""}</button>`).join("");
  nav.insertAdjacentElement("beforebegin", gn);
  gn.querySelectorAll("[data-grupo]").forEach(b => b.onclick = () => {
    const ids = grupos[+b.dataset.grupo][1];
    const dest = btns.find(x => ids.includes(x.dataset[clave]));
    if (dest) dest.click();
  });
}

const _trasRenderBase = trasRender;
trasRender = function () {
  _trasRenderBase();
  renderMapaMovil();
  agruparPestanas();
};
if (MOVIL_MQ.addEventListener) MOVIL_MQ.addEventListener("change", () => { renderMapaMovil(); agruparPestanas(); });
trasRender();
