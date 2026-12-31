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
  tab: [["País", ["zonas"]], ["Despacho", ["despacho", "resumen", "boletin", "prensa"]], ["Economía", ["economia", "presupuesto", "obras", "gabinete", "medidas"]], ["Política", ["congreso", "leyes", "poder", "conflictos"]], ["Estado", ["justicia", "cancilleria"]]],
  ltab: [["Ciudad", ["ciudad"]], ["Provincia", ["zonas"]], ["Despacho", ["despacho", "resumen", "boletin"]], ["Caja", ["finanzas", "presupuesto", "obras", "nacion"]], ["Política", ["leg", "leyes", "conflictos"]], ["Territorio", ["territorio"]]],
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
  // las de plata (caja, impuestos, tasas, hacienda…) van al grupo económico
  const ECO_RE = /caja|impuest|tasa|tribut|hacienda|finanz|tesor|eco|presu|deuda|empresa|invers|copa|fondo|super/i;
  btns.forEach(b => {
    const id = b.dataset[clave];
    if (grupos.some(g => g[1].includes(id))) return;
    const txt = id + " " + b.textContent;
    const destino = ECO_RE.test(txt) ? grupos.find(g => /Caja|Economía/.test(g[0])) || grupos[1] : grupos[grupos.length - 1];
    destino[1].push(id);
  });
  const activa = (btns.find(b => b.classList.contains("on")) || btns[0]).dataset[clave];
  for (let i = grupos.length - 1; i >= 0; i--) if (!grupos[i][1].some(id => btns.some(b => b.dataset[clave] === id))) grupos.splice(i, 1);
  const gAct = grupos.find(g => g[1].includes(activa)) || grupos[0];
  btns.forEach(b => b.classList.toggle("bm-oculta", !gAct[1].includes(b.dataset[clave])));
  nav.classList.toggle("una-sola", (gAct[1].includes("ciudad") || gAct[1].includes("zonas")) && btns.filter(b => !b.classList.contains("bm-oculta")).length < 2);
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

// ---------- Barra superior plegable (celular) ----------
// Muestra la fecha y los dos indicadores que más se movieron en el último mes;
// el resto aparece al tocar "+N".
const PILLS_VISIBLES = 3;
function plegarEstado() {
  const est = $("#estado");
  if (!est) return;
  est.setAttribute("role", "group");
  est.setAttribute("aria-label", "Indicadores");
  const pills = [...est.querySelectorAll(":scope > .pill:not(.est-mas)")];
  est.querySelectorAll(":scope > .est-mas").forEach(b => b.remove());
  pills.forEach(p => p.classList.remove("est-oculta"));
  est.classList.remove("est-plegado", "est-abierto");
  if (!MOVIL_MQ.matches || pills.length <= PILLS_VISIBLES + 1) return;
  const mag = p => { const d = p.querySelector(".delta"); return d ? Math.abs(parseFloat((d.getAttribute("aria-label") || "").replace(/[^\d,.-]/g, "").replace(".", "").replace(",", ".")) || 1) + (d.classList.contains("malo") ? 1000 : 100) : 0; };
  const resto = pills.slice(1).map((p, i) => ({ p, i, m: mag(p) })).sort((a, b) => b.m - a.m || a.i - b.i);
  const mostrar = new Set([pills[0], ...resto.slice(0, PILLS_VISIBLES - 1).map(x => x.p)]);
  const ocultas = pills.filter(p => !mostrar.has(p));
  const abierto = !!UI.estadoAbierto;
  if (!abierto) ocultas.forEach(p => p.classList.add("est-oculta"));
  est.classList.add(abierto ? "est-abierto" : "est-plegado");
  const b = document.createElement("button");
  b.type = "button";
  b.className = "pill est-mas";
  b.setAttribute("aria-expanded", abierto ? "true" : "false");
  b.setAttribute("aria-label", abierto ? "Mostrar menos indicadores" : `Mostrar ${ocultas.length} indicadores más`);
  b.textContent = abierto ? "Menos ▴" : `+${ocultas.length} ▾`;
  b.onclick = () => { UI.estadoAbierto = !UI.estadoAbierto; plegarEstado(); est.querySelector(".est-mas").focus(); };
  est.appendChild(b);
  // plegada: si no entran enteras, se esconden las de menor prioridad en vez de cortarlas con "…"
  if (!abierto) {
    const orden = resto.map(x => x.p).filter(p => mostrar.has(p)).reverse();
    while (est.scrollWidth > est.clientWidth + 1 && orden.length) { const p = orden.shift(); p.classList.add("est-oculta"); ocultas.push(p); }
    b.textContent = `+${ocultas.length} ▾`;
    b.setAttribute("aria-label", `Mostrar ${ocultas.length} indicadores más`);
  }
}
let rafEstado = 0;
new MutationObserver(muts => {
  // sólo reaccionar cuando la barra se redibuja, no cuando agregamos el botón
  if (muts.every(m => [...m.addedNodes, ...m.removedNodes].every(n => n.classList && n.classList.contains("est-mas")))) return;
  cancelAnimationFrame(rafEstado); rafEstado = requestAnimationFrame(plegarEstado);
}).observe($("#estado"), { childList: true });
if (MOVIL_MQ.addEventListener) MOVIL_MQ.addEventListener("change", plegarEstado);
plegarEstado();

// ---------- Lectores de pantalla ----------
// Una región en vivo (invisible) anuncia lo que cambia sin mover el foco:
// la zona elegida, las acciones que quedan y la sección abierta.
const avisoSR = document.createElement("div");
avisoSR.id = "avisoSR";
avisoSR.className = "solo-lector";
avisoSR.setAttribute("aria-live", "polite");
avisoSR.setAttribute("role", "status");
document.body.appendChild(avisoSR);
function anunciar(txt) {
  if (!txt) return;
  avisoSR.textContent = "";
  setTimeout(() => { avisoSR.textContent = txt; }, 60);
}
UI.srPrev = {};
function anunciosTrasRender() {
  if (typeof S === "undefined" || !S) { UI.srPrev = {}; return; }
  const prev = UI.srPrev, now = { fase: S.fase, ap: S.ap, zona: UI.provSel, tab: UI.tabGob + "|" + UI.tabLoc + "|" + UI.tabLeg };
  const partes = [];
  if (prev.fase && prev.fase !== now.fase) partes.push(`Nueva etapa: ${S.fase === "campana" ? "campaña" : "gestión"}.`);
  if (S.fase === "campana") {
    if (prev.zona !== now.zona && typeof PROVINCIAS !== "undefined") {
      const p = PROVINCIAS.find(x => x.id === now.zona);
      if (p && prev.zona) {
        let lid = "";
        try { const pct = resultadosNacionales().porProv[p.id]; const g = Object.entries(pct).sort((a, b) => b[1] - a[1])[0]; const c = S.candidatos.find(x => x.id === g[0]); lid = ` Lidera ${c.esJugador ? "tu candidatura" : c.nombre} con ${fmt(g[1])}%.`; } catch (e) { /* sin datos */ }
        partes.push(`Zona elegida: ${p.nombre}.${lid}`);
      }
    }
    if (prev.ap != null && prev.ap !== now.ap && prev.fase === now.fase) partes.push(`Te quedan ${now.ap} acciones este mes.`);
  } else if (prev.tab && prev.tab !== now.tab) {
    const on = app.querySelector(".tabs button.on");
    if (on) partes.push(`Sección: ${on.textContent.replace(/\s+/g, " ").trim()}.`);
  }
  UI.srPrev = now;
  anunciar(partes.join(" "));
}
function describirGraficos(raiz) {
  // las barras ya tienen el nombre y el porcentaje en texto: la pista de color sobra
  raiz.querySelectorAll(".barra .track").forEach(t => t.setAttribute("aria-hidden", "true"));
  raiz.querySelectorAll(".barra").forEach(b => b.setAttribute("role", "listitem"));
  raiz.querySelectorAll(":not(.barra) + .barra, .barra:first-child").forEach(b => { if (b.parentElement && !b.parentElement.getAttribute("role")) b.parentElement.setAttribute("role", "list"); });
  // gráficos SVG sin descripción: se nombran por el título de su tarjeta o sección
  raiz.querySelectorAll("svg:not(.mapa):not([aria-label]):not([aria-hidden])").forEach(svg => {
    if (svg.closest("button")) { svg.setAttribute("aria-hidden", "true"); return; }
    const card = svg.closest(".card, section, div");
    const h = card && card.querySelector("h2, h3, h4");
    const txt = [...svg.querySelectorAll("title, text")].map(t => t.textContent.trim()).filter(Boolean).slice(0, 12).join(", ");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", (h ? "Gráfico: " + h.textContent.trim() : "Gráfico") + (txt ? ". " + txt : ""));
  });
}
const _trasRenderSR = trasRender;
trasRender = function () {
  _trasRenderSR();
  describirGraficos(document.body);
  anunciosTrasRender();
};
// el texto del modal se lee junto con el título
const _prepararModalBase = prepararModal;
prepararModal = function () {
  _prepararModalBase();
  const caja = $("#modalCaja");
  if ($("#modal").classList.contains("oculto")) return;
  const p = caja.querySelector(":scope > p, :scope > div > p");
  if (p) { p.id = p.id || "modalTexto"; caja.setAttribute("aria-describedby", p.id); } else caja.removeAttribute("aria-describedby");
  describirGraficos(caja);
};
trasRender();

// ---------- Al cambiar de etapa, arrancar arriba ----------
// Antes, al tocar "Empezar" al pie de la creación, la campaña se abría a mitad de página.
const _trasRenderEtapa = trasRender;
trasRender = function () {
  const clave = typeof S !== "undefined" && S ? S.fase + (S.perdio || S.terminoMandato ? ":fin" : "") : "sin-partida";
  if (UI.etapaPrev !== undefined && UI.etapaPrev !== clave && !document.getElementById("tuto")) window.scrollTo(0, 0);
  UI.etapaPrev = clave;
  _trasRenderEtapa();
};

// ---------- Instalar Valdora (aplicación web) ----------
// Con el service worker el juego se puede instalar y abrir sin conexión.
// En Android/Chrome aparece "Instalar Valdora" en la portada; en el iPhone,
// una pista para agregarlo desde Compartir.
let pedidoInstalar = null;
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => { /* sin service worker: el juego anda igual */ }));
}
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); pedidoInstalar = e; botonInstalar(); });
window.addEventListener("appinstalled", () => { pedidoInstalar = null; botonInstalar(); });
const esInstalada = () => (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
const esIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !/CriOS|FxiOS/.test(navigator.userAgent);
function botonInstalar() {
  const port = app.querySelector(".portada");
  const viejo = document.getElementById("instalarApp");
  if (viejo) viejo.remove();
  if (!port || esInstalada()) return;
  if (pedidoInstalar) {
    const b = document.createElement("button");
    b.id = "instalarApp"; b.className = "sec"; b.type = "button";
    b.textContent = "Instalar Valdora en este dispositivo";
    b.onclick = async () => { const p = pedidoInstalar; pedidoInstalar = null; p.prompt(); try { await p.userChoice; } catch (e) { /* */ } botonInstalar(); };
    port.appendChild(b);
  } else if (esIOS()) {
    const p = document.createElement("p");
    p.id = "instalarApp"; p.className = "small muted instalar-ios";
    p.innerHTML = "Para jugar a pantalla completa en el iPhone: tocá <b>Compartir</b> y después <b>Agregar a inicio</b>.";
    port.appendChild(p);
  }
}

// ---------- Gestos ----------
// Ficha de zona: deslizar hacia abajo para cerrarla.
document.addEventListener("touchstart", e => {
  const f = e.target.closest && e.target.closest("#fichaZona");
  if (!f || e.touches.length !== 1 || f.scrollTop > 0) return;
  UI.gestoFicha = { y0: e.touches[0].clientY, dy: 0 };
}, { passive: true });
document.addEventListener("touchmove", e => {
  const g = UI.gestoFicha, f = document.getElementById("fichaZona");
  if (!g || !f) return;
  g.dy = Math.max(0, e.touches[0].clientY - g.y0);
  f.style.transition = "none";
  f.style.transform = `translateY(${g.dy}px)`;
}, { passive: true });
document.addEventListener("touchend", () => {
  const g = UI.gestoFicha, f = document.getElementById("fichaZona");
  UI.gestoFicha = null;
  if (!g || !f) return;
  f.style.transition = "transform .18s ease-out";
  if (g.dy > 80) { f.style.transform = "translateY(110%)"; UI.fichaZona = false; setTimeout(() => f.remove(), 180); }
  else f.style.transform = "";
});

// Mapa grande: pellizcar para acercar, arrastrar con un dedo para moverse,
// doble toque para volver al tamaño normal. Un toque corto sigue eligiendo la zona.
UI.mapaZoom = UI.mapaZoom || { s: 1, x: 0, y: 0 };
function aplicarZoomMapa() {
  const svg = app.querySelector(".card.mapa-completo #mapa svg.mapa");
  if (!svg) return;
  const z = UI.mapaZoom;
  svg.style.transformOrigin = "0 0";
  svg.style.transform = z.s === 1 && !z.x && !z.y ? "" : `translate(${z.x}px, ${z.y}px) scale(${z.s})`;
}
function limitarZoom(cont) {
  const z = UI.mapaZoom, w = cont.clientWidth, h = cont.clientHeight;
  z.s = Math.min(5, Math.max(1, z.s));
  z.x = Math.min(0, Math.max(w - w * z.s, z.x));
  z.y = Math.min(0, Math.max(h - h * z.s, z.y));
  if (z.s === 1) { z.x = 0; z.y = 0; }
}
let gestoMapa = null, ultimoToqueMapa = 0;
const distancia = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
document.addEventListener("touchstart", e => {
  const cont = e.target.closest && e.target.closest(".card.mapa-completo #mapa");
  if (!cont) return;
  const r = cont.getBoundingClientRect(), z = UI.mapaZoom;
  if (e.touches.length === 2) {
    const [a, b] = e.touches;
    gestoMapa = { tipo: "pellizco", d0: distancia(a, b), s0: z.s, x0: z.x, y0: z.y, cx: (a.clientX + b.clientX) / 2 - r.left, cy: (a.clientY + b.clientY) / 2 - r.top, movio: true };
  } else if (e.touches.length === 1) {
    const ahora = Date.now();
    if (ahora - ultimoToqueMapa < 300 && z.s > 1) { UI.mapaZoom = { s: 1, x: 0, y: 0 }; aplicarZoomMapa(); UI.mapaSinClick = Date.now(); }
    ultimoToqueMapa = ahora;
    gestoMapa = { tipo: "arrastre", px: e.touches[0].clientX, py: e.touches[0].clientY, x0: z.x, y0: z.y, movio: false };
  }
}, { passive: true });
document.addEventListener("touchmove", e => {
  const cont = app.querySelector(".card.mapa-completo #mapa");
  if (!gestoMapa || !cont) return;
  const z = UI.mapaZoom, g = gestoMapa;
  if (g.tipo === "pellizco" && e.touches.length === 2) {
    const [a, b] = e.touches;
    const s = Math.min(5, Math.max(1, g.s0 * distancia(a, b) / g.d0));
    // el punto entre los dedos queda fijo
    z.x = g.cx - (g.cx - g.x0) * s / g.s0; z.y = g.cy - (g.cy - g.y0) * s / g.s0; z.s = s;
  } else if (g.tipo === "arrastre" && e.touches.length === 1 && z.s > 1) {
    const dx = e.touches[0].clientX - g.px, dy = e.touches[0].clientY - g.py;
    if (Math.abs(dx) + Math.abs(dy) > 8) g.movio = true;
    z.x = g.x0 + dx; z.y = g.y0 + dy;
  } else return;
  if (e.cancelable) e.preventDefault();
  limitarZoom(cont);
  aplicarZoomMapa();
}, { passive: false });
document.addEventListener("touchend", e => {
  if (gestoMapa && gestoMapa.movio) UI.mapaSinClick = Date.now();
  if (!e.touches.length) gestoMapa = null;
});
// después de mover o pellizcar, el toque no elige una zona
document.addEventListener("click", e => {
  if (UI.mapaSinClick && Date.now() - UI.mapaSinClick < 350 && e.target.closest && e.target.closest("#mapa")) { e.stopPropagation(); e.preventDefault(); UI.fichaZona = !!document.getElementById("fichaZona"); }
}, true);

const _trasRenderGestos = trasRender;
trasRender = function () {
  _trasRenderGestos();
  if (!app.querySelector(".card.mapa-completo")) UI.mapaZoom = { s: 1, x: 0, y: 0 };
  aplicarZoomMapa();
  botonInstalar();
};

// ---------- Controles de presupuesto, impuestos y tablas (celular y escritorio) ----------
// Pensado para las pestañas de Economía y Presupuesto y para las que se sumen:
// cualquier .slider-row o .eco-control con un deslizador recibe:
//  · el valor actualizado mientras se arrastra (antes cambiaba recién al soltar),
//  · botones − y + para ajustar de a un paso con el dedo, sin errarle,
//  · una marca cuando la partida se aparta de lo heredado.
// Las tablas que no entran en el ancho se deslizan de costado dentro de su caja.
function formatoValorSlider(input, txtPrevio) {
  const v = +input.value;
  // respetar el formato original: "+5%", "-10%", o un rótulo de una lista
  if (/%\s*$/.test(txtPrevio)) return `${v > 0 ? "+" : ""}${v}%`;
  if (/^[+-]?\d+([.,]\d+)?$/.test(txtPrevio.trim())) return String(v);
  return null; // rótulos (Nada, Baja…) los dibuja el juego al soltar
}
function mejorarControles(raiz) {
  raiz.querySelectorAll(".slider-row, .eco-control").forEach(fila => {
    const r = fila.querySelector('input[type="range"]');
    if (!r || fila.dataset.ctl) return;
    fila.dataset.ctl = "1";
    const lectura = fila.querySelector(":scope > b, :scope > .valor");
    const nombre = (fila.querySelector(":scope > span") || {}).textContent || "";
    if (nombre && !r.getAttribute("aria-label")) r.setAttribute("aria-label", nombre.trim());
    const marcar = () => fila.classList.toggle("ctl-cambiado", +r.value !== 0 && +r.min < 0);
    marcar();
    r.addEventListener("input", () => {
      marcar();
      if (!lectura) return;
      const t = formatoValorSlider(r, lectura.textContent);
      if (t != null) { lectura.textContent = t; r.setAttribute("aria-valuetext", t); }
    });
    // botones de paso
    const paso = +r.step || 1;
    const mover = d => {
      const v = Math.min(+r.max, Math.max(+r.min, +r.value + d * paso));
      if (v === +r.value) return;
      r.value = v;
      r.dispatchEvent(new Event("input", { bubbles: true }));
      r.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const caja = document.createElement("span");
    caja.className = "ctl-rango";
    r.replaceWith(caja);
    const menos = document.createElement("button"), mas = document.createElement("button");
    menos.type = mas.type = "button";
    menos.className = mas.className = "sec ctl-paso";
    menos.textContent = "−"; mas.textContent = "+";
    menos.setAttribute("aria-label", `Bajar ${nombre.trim()}`.trim());
    mas.setAttribute("aria-label", `Subir ${nombre.trim()}`.trim());
    menos.onclick = () => mover(-1); mas.onclick = () => mover(1);
    caja.append(menos, r, mas);
  });
  // tablas anchas: se deslizan dentro de su caja en vez de romper la página
  raiz.querySelectorAll("table").forEach(t => {
    if (t.parentElement.classList.contains("tabla-desliza")) return;
    const cont = t.parentElement;
    if (t.scrollWidth <= cont.clientWidth + 1) return;
    const w = document.createElement("div");
    w.className = "tabla-desliza";
    w.tabIndex = 0;
    w.setAttribute("role", "region");
    const cap = t.querySelector("caption") || t.closest(".card, .cuadro, section");
    const h = cap && (cap.tagName === "CAPTION" ? cap : cap.querySelector("h2, h3, h4, .cuadro-tit"));
    w.setAttribute("aria-label", "Tabla" + (h ? ": " + h.textContent.trim().slice(0, 60) : "") + " (se desliza de costado)");
    t.replaceWith(w); w.appendChild(t);
  });
}
const _trasRenderEco = trasRender;
trasRender = function () {
  _trasRenderEco();
  mejorarControles(app);
};
trasRender();

// ---------- Pestañas largas en el celular: índice de bloques y tarjetas plegadas ----------
// La pestaña Economía tiene muchos bloques (Hacienda, decisiones fiscales, empresas,
// inversiones, Banco Central…). En el celular:
//  · arriba aparece un índice para saltar a cada bloque;
//  · cada empresa o inversión muestra sus datos y esconde los botones hasta tocar
//    "Acciones", así la lista se lee de un vistazo.
UI.ecoAbiertas = UI.ecoAbiertas || {};
function indiceBloques() {
  app.querySelectorAll(".indice-bloques").forEach(x => x.remove());
  if (!MOVIL_MQ.matches || typeof S === "undefined" || !S || S.fase === "campana") return;
  const hs = [...app.querySelectorAll("section.bloque > h3, .eco-bloque > h3")].filter(h => h.offsetParent !== null);
  if (hs.length < 4) return;
  const nav = app.querySelector(".tabs.portal-nav") || app.querySelector(".tabs:not(.grupos-nav)");
  if (!nav) return;
  const ind = document.createElement("nav");
  ind.className = "indice-bloques";
  ind.setAttribute("aria-label", "Bloques de esta sección");
  ind.innerHTML = `<span class="small muted">Ir a:</span>` + hs.map((h, i) => {
    const t = (h.firstChild && h.firstChild.textContent || h.textContent).split(":")[0].trim();
    return `<button type="button" class="sec" data-bloque="${i}">${esc(t.length > 26 ? t.slice(0, 25) + "…" : t)}</button>`;
  }).join("");
  nav.insertAdjacentElement("afterend", ind);
  ind.querySelectorAll("[data-bloque]").forEach(b => b.onclick = () => {
    const h = hs[+b.dataset.bloque];
    if (!h) return;
    h.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
  });
}
function plegarTarjetas() {
  app.querySelectorAll(".eco-tarjeta").forEach(t => {
    const fila = [...t.querySelectorAll(".row")].find(r => r.querySelectorAll("button").length >= 2);
    const tog = t.querySelector(":scope .eco-toggle");
    if (!MOVIL_MQ.matches || !fila) { t.classList.remove("eco-plegada"); if (tog) tog.remove(); return; }
    const clave = (t.querySelector("b") || t).textContent.trim();
    const abierta = !!UI.ecoAbiertas[clave];
    t.classList.toggle("eco-plegada", !abierta);
    if (!fila.id) fila.id = "acc-" + Math.random().toString(36).slice(2, 9);
    let b = tog;
    if (!b) {
      b = document.createElement("button");
      b.type = "button"; b.className = "sec eco-toggle";
      fila.insertAdjacentElement("beforebegin", b);
      b.onclick = () => { UI.ecoAbiertas[clave] = !UI.ecoAbiertas[clave]; plegarTarjetas(); };
    }
    b.setAttribute("aria-controls", fila.id);
    b.setAttribute("aria-expanded", abierta ? "true" : "false");
    b.textContent = abierta ? "Ocultar acciones ▴" : `Acciones (${fila.querySelectorAll("button").length}) ▾`;
  });
}
const _trasRenderLargas = trasRender;
trasRender = function () {
  _trasRenderLargas();
  plegarTarjetas();
  indiceBloques();
};
if (MOVIL_MQ.addEventListener) MOVIL_MQ.addEventListener("change", () => { plegarTarjetas(); indiceBloques(); });
trasRender();

// ---------- Que se entienda: colores para daltonismo, tutorial de gobierno ----------
// Paleta Okabe-Ito: se distingue con protanopía, deuteranopía y tritanopía.
const COLORES_DALTONISMO = { MNJ: "#56B4E9", UR: "#D55E00", FC: "#F0E442", LY: "#CC79A7", FT: "#E69F00", PROV: "#009E73", NUEVO: "#FFFFFF" };
const COLORES_ORIGINALES = {};
function prefsMovil() { try { return JSON.parse(localStorage.getItem("valdora_prefs")) || {}; } catch (e) { return {}; } }
function guardarPrefMovil(k, v) { const p = prefsMovil(); p[k] = v; try { localStorage.setItem("valdora_prefs", JSON.stringify(p)); } catch (e) { /* sin almacenamiento */ } }
function aplicarDaltonismo() {
  if (typeof PARTIDOS === "undefined") return;
  const on = !!prefsMovil().daltonismo;
  for (const k in PARTIDOS) {
    if (!(k in COLORES_ORIGINALES)) COLORES_ORIGINALES[k] = PARTIDOS[k].color;
    PARTIDOS[k].color = on && COLORES_DALTONISMO[k] ? COLORES_DALTONISMO[k] : COLORES_ORIGINALES[k];
  }
  document.body.classList.toggle("daltonismo", on);
}
aplicarDaltonismo();

// Tutorial corto al asumir: dónde están los indicadores, las secciones, el despacho y el fin de mes.
function pasosTutorialGob() {
  const vis = sel => [...document.querySelectorAll(sel)].find(e => e.offsetParent !== null);
  // se guarda el selector (no el elemento): la pantalla se redibuja entre un paso y otro
  const pasos = [];
  const add = (sel, t, d) => { const el = vis(sel); if (!el) return; const uno = sel.split(",").map(x => x.trim()).find(x => document.querySelector(x) === el) || sel; pasos.push({ sel: uno, t, d }); };
  const local = S.fase === "gobiernoLocal", leg = S.fase === "legislador";
  add("#estado", "Tu tablero", "Arriba ves cómo va la gestión: el mes, tu imagen, la inflación, la tensión social y cuántos casilleros de agenda te quedan. Las flechas ▲▼ muestran lo que cambió.");
  add(".grupos-nav", "Las secciones, agrupadas", "En el celular las pestañas se agrupan: Despacho, Economía, Política y Estado. Un punto avisa dónde hay novedades.");
  add(".tabs.portal-nav, .tabs:not(.grupos-nav)", "Las secciones del gobierno", leg ? "Recinto, acciones del bloque, leyes propias y negociación: cada pestaña es una parte de tu trabajo en la Cámara." : "Cada pestaña es un área del Estado. Los números entre paréntesis son temas pendientes.");
  add('[data-tab="despacho"], [data-ltab="despacho"], [data-legtab="recinto"]', leg ? "El recinto" : "El despacho", leg ? "Acá se votan los proyectos: fijás la línea de tu bloque y cuidás la disciplina." : "Cada mes llegan expedientes con decisiones difíciles. Lo que no decidas se agrava solo, y algunas consecuencias llegan meses después.");
  if (!leg) add('[data-tab="economia"], [data-ltab="presupuesto"], .grupos-nav button:nth-child(2)', local ? "La caja" : "Economía y presupuesto", local ? "No manejás la moneda: dependés de la coparticipación y de lo que consigas del nivel superior. Si la caja queda en rojo mucho tiempo, te intervienen." : "Impuestos, partidas, empresas del Estado, inversiones y Banco Central. Al lado de cada botón ves cuánto mueve el déficit.");
  add("#bTrim, #lFin, #legFin, #barraMovil .bm-fin", "Terminar el mes", "Cuando termines de decidir, cerrá el mes: vas a ver el resumen de lo que cambió y por qué.");
  add("#btnMenu", "Ayuda siempre a mano", "En el Menú están el glosario, los tutoriales, el tamaño de letra, el alto contraste y los colores para daltonismo.");
  return pasos;
}
function tutorialGobierno() {
  if (typeof tutorial !== "function" || typeof TUTORIAL === "undefined") return;
  const pasos = pasosTutorialGob();
  if (!pasos.length) return;
  const copia = TUTORIAL.slice();
  TUTORIAL.splice(0, TUTORIAL.length, ...pasos);
  try { tutorial(); } finally { TUTORIAL.splice(0, TUTORIAL.length, ...copia); }
  guardarPrefMovil("tutorialGobVisto", true);
}
function quizasTutorialGob() {
  if (typeof S === "undefined" || !S || !["gobierno", "gobiernoLocal", "legislador"].includes(S.fase) || S.perdio || S.terminoMandato) return;
  if (prefsMovil().tutorialGobVisto || document.getElementById("tuto") || document.getElementById("noche")) return;
  if (!$("#modal").classList.contains("oculto")) return;
  setTimeout(() => { if (!prefsMovil().tutorialGobVisto && !document.getElementById("tuto") && $("#modal").classList.contains("oculto") && S && ["gobierno", "gobiernoLocal", "legislador"].includes(S.fase)) tutorialGobierno(); }, 500);
}
// al cerrarse el último aviso de la asunción, ofrecer el tutorial
new MutationObserver(() => { if ($("#modal").classList.contains("oculto")) quizasTutorialGob(); }).observe($("#modal"), { attributes: true, attributeFilter: ["class"] });

// opciones nuevas en el Menú: colores para daltonismo y el tutorial del gobierno
function sumarAlMenu() {
  const caja = $("#modalCaja");
  const h = caja.querySelector("h2");
  if (!h || h.textContent.trim() !== "Menú" || caja.querySelector("#mDalton")) return;
  const lista = caja.querySelector(".opciones");
  if (!lista) return;
  const fila = document.createElement("label");
  fila.className = "opcion pref-fila";
  fila.innerHTML = `<span><b>Colores para daltonismo</b><span class="small muted"> partidos con colores que se distinguen siempre</span></span><input type="checkbox" id="mDalton" ${prefsMovil().daltonismo ? "checked" : ""}>`;
  const antesDe = caja.querySelector("#mPortada");
  lista.insertBefore(fila, antesDe || null);
  fila.querySelector("input").onchange = e => { guardarPrefMovil("daltonismo", e.target.checked); aplicarDaltonismo(); if (S && typeof renderJuego === "function") renderJuego(); };
  if (S && S.fase !== "campana" && !caja.querySelector("#mTutoGob")) {
    const b = document.createElement("button");
    b.className = "opcion"; b.id = "mTutoGob"; b.type = "button";
    b.innerHTML = "<b>Ver el tutorial del gobierno</b>";
    lista.insertBefore(b, fila);
    b.onclick = () => { cerrarModal(); tutorialGobierno(); };
  }
}
new MutationObserver(() => requestAnimationFrame(sumarAlMenu)).observe($("#modalCaja"), { childList: true });

// ---------- Tarjetas con explicación larga (sectores, polos, inversiones) ----------
// En el celular, el texto largo de cada tarjeta (qué cuesta, qué mueve) se recorta a
// dos líneas con "Ver detalle", así se recorren las ocho industrias o los nueve polos
// sin bajar varias pantallas.
UI.ecoDetalle = UI.ecoDetalle || {};
function recortarDetalles() {
  app.querySelectorAll(".eco-tarjeta").forEach(t => {
    const clave = (t.querySelector("b") || t).textContent.trim();
    t.querySelectorAll("span.small").forEach((sp, i) => {
      const largo = sp.textContent.trim().length > 140;
      let bt = sp.nextElementSibling && sp.nextElementSibling.classList.contains("eco-vermas") ? sp.nextElementSibling : null;
      if (!MOVIL_MQ.matches || !largo) { sp.classList.remove("eco-recorte"); if (bt) bt.remove(); return; }
      const k = clave + "#" + i, abierto = !!UI.ecoDetalle[k];
      sp.classList.toggle("eco-recorte", !abierto);
      if (!sp.id) sp.id = "det-" + Math.random().toString(36).slice(2, 9);
      if (!bt) {
        bt = document.createElement("button");
        bt.type = "button"; bt.className = "eco-vermas";
        sp.insertAdjacentElement("afterend", bt);
        bt.onclick = () => { UI.ecoDetalle[k] = !UI.ecoDetalle[k]; recortarDetalles(); };
      }
      bt.setAttribute("aria-controls", sp.id);
      bt.setAttribute("aria-expanded", abierto ? "true" : "false");
      bt.textContent = abierto ? "Ver menos" : "Ver detalle";
    });
  });
}
const _trasRenderDet = trasRender;
trasRender = function () { _trasRenderDet(); recortarDetalles(); };
if (MOVIL_MQ.addEventListener) MOVIL_MQ.addEventListener("change", recortarDetalles);
trasRender();
