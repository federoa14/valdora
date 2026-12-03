// =============================================================
//  VALDORA - "Que se entienda"
//  Glosario contextual, tutorial de la primera partida, tamaño de letra
//  y ajustes de accesibilidad. Solo interfaz; preferencias en el navegador.
// =============================================================

const GLOSARIO = {
  "D'Hondt": "Sistema para repartir bancas: los votos de cada lista se dividen por 1, 2, 3… y las bancas van a los cocientes más altos. Favorece un poco a las listas grandes.",
  "PASO": "Primarias abiertas, simultáneas y obligatorias. Todos votan, cada partido define su candidato y hay que superar el 1,5% para seguir. Funcionan como una gran encuesta.",
  "balotaje": "Segunda vuelta entre los dos más votados. Para presidente se evita con 45%, o con 40% y 10 puntos de ventaja sobre el segundo.",
  "dictamen": "Opinión de la comisión que estudia un proyecto. Sin dictamen el proyecto queda cajoneado, salvo que se trate sobre tablas con dos tercios.",
  "sobre tablas": "Tratar un proyecto en el recinto sin dictamen de comisión. Exige dos tercios de los presentes.",
  "quórum": "La mitad más uno de los miembros de una cámara. Sin quórum no hay sesión.",
  "dos tercios": "Mayoría especial que piden la Constitución y los reglamentos para insistir tras un veto, tratar sobre tablas, juicio político o reformar la Constitución.",
  "insistencia": "Cuando el Ejecutivo veta una ley, el Congreso puede insistir con dos tercios en las dos cámaras y la ley queda firme.",
  "veto": "El Ejecutivo rechaza una ley sancionada, total o parcialmente. Vuelve al Congreso, que puede insistir con dos tercios.",
  "DNU": "Decreto de necesidad y urgencia. El Ejecutivo legisla sin el Congreso, pero no puede tocar materia penal, tributaria, electoral ni de partidos, y el Congreso puede rechazarlo.",
  "ATN": "Aportes del Tesoro Nacional: fondos que la Nación reparte a las provincias a discreción. Sirven para premiar o castigar gobernadores.",
  "coparticipación": "Reparto de los impuestos nacionales entre la Nación y las provincias (y de las provincias con sus municipios) según una ley y sus coeficientes.",
  "colectora": "Lista de otro partido que lleva al mismo candidato en la categoría principal. Suma votos sin compartir estructura.",
  "avales": "Firmas de afiliados o adherentes que exige la Justicia Electoral para reconocer un partido nuevo o una candidatura.",
  "juicio político": "Proceso para destituir al presidente, ministros o jueces. Diputados acusa con dos tercios y el Senado juzga con dos tercios.",
  "interna cerrada": "Elección del candidato donde solo votan los afiliados del partido. Pesa el aparato: comités, punteros y militancia.",
  "medio término": "Elecciones legislativas a la mitad del mandato. Renuevan la mitad de Diputados y un tercio del Senado.",
  "fiscales": "Personas que controlan las mesas el día de la elección. Sin fiscales se pierden votos en el escrutinio.",
  "boca de urna": "Encuesta a la salida de los centros de votación. Por la veda, se difunde recién tres horas después del cierre.",
  "Legislatura": "El Poder Legislativo de una provincia. Algunas tienen una sola cámara y otras, Diputados y Senado.",
  "Concejo": "Concejo Deliberante: el órgano legislativo del municipio. Aprueba ordenanzas, tasas y el presupuesto municipal.",
  "ordenanza": "Norma que dicta el Concejo Deliberante de un municipio.",
  "cepo": "Restricción para comprar dólares. Frena la salida de reservas pero abre una brecha con el dólar paralelo.",
  "reservas": "Dólares y oro del Banco Central. Sostienen el tipo de cambio y pagan deuda; cuando se acaban, llega la corrida.",
  "riesgo país": "Sobretasa que pagan los bonos del país sobre los del Tesoro de Estados Unidos. Mide cuánto desconfían los mercados.",
  "rollover": "Porcentaje de la deuda que vence y se renueva con deuda nueva. Si es bajo, hay que pagar con reservas o emitir.",
  "tensión social": "Medidor del malestar en la calle (0 a 100). Por encima de 85 durante dos trimestres, el gobierno cae.",
  "legitimidad": "Cuánto aceptan tu autoridad las instituciones y la sociedad. Si se derrumba, llegan los pedidos de juicio político.",
  "disciplina": "Qué tanto votan tus legisladores como manda el bloque. Baja con derrotas, promesas incumplidas y gobernadores enojados.",
};

// ---------- Preferencias (en el navegador) ----------
const PREF_K = "valdora_prefs";
function leerPrefs() { try { return JSON.parse(localStorage.getItem(PREF_K)) || {}; } catch (e) { return {}; } }
function guardarPref(k, v) { const p = leerPrefs(); p[k] = v; try { localStorage.setItem(PREF_K, JSON.stringify(p)); } catch (e) { /* sin almacenamiento */ } }
function aplicarPrefs() {
  const p = leerPrefs();
  const z = p.letra || 1;
  document.documentElement.style.setProperty("--zoom-letra", z);
  document.body.classList.toggle("letra-grande", z > 1.05);
  document.body.classList.toggle("sin-glosario", p.glosario === false);
  document.body.classList.toggle("alto-contraste", !!p.contraste);
}

// ---------- Glosario contextual ----------
const GLOS_TERMINOS = Object.keys(GLOSARIO).sort((a, b) => b.length - a.length);
const GLOS_RE = new RegExp(`(^|[^\\wáéíóúñÁÉÍÓÚÑ])(${GLOS_TERMINOS.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?=$|[^\\wáéíóúñÁÉÍÓÚÑ])`, "i");
const GLOS_SALTAR = new Set(["BUTTON", "SELECT", "OPTION", "INPUT", "TEXTAREA", "A", "ABBR", "SCRIPT", "STYLE", "H1", "LABEL"]);

function claveGlosario(txt) { return GLOS_TERMINOS.find(t => t.toLowerCase() === txt.toLowerCase()); }

function marcarGlosario(raiz) {
  if (!raiz || leerPrefs().glosario === false) return;
  const vistos = new Set();
  const walker = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      for (let e = n.parentElement; e && e !== raiz.parentElement; e = e.parentElement) {
        if (GLOS_SALTAR.has(e.tagName) || e.closest("svg") || e.classList.contains("glos-pop")) return NodeFilter.FILTER_REJECT;
      }
      return GLOS_RE.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    },
  });
  const nodos = []; let n; while ((n = walker.nextNode())) nodos.push(n);
  for (const nodo of nodos) {
    const m = nodo.nodeValue.match(GLOS_RE); if (!m) continue;
    const clave = claveGlosario(m[2]); if (!clave || vistos.has(clave)) continue;
    vistos.add(clave);
    const ini = m.index + m[1].length;
    const resto = nodo.splitText(ini); resto.splitText(m[2].length);
    const ab = document.createElement("abbr");
    ab.className = "glos"; ab.tabIndex = 0; ab.dataset.g = clave; ab.textContent = resto.nodeValue;
    ab.setAttribute("aria-label", `${resto.nodeValue}: ${GLOSARIO[clave]}`);
    resto.parentNode.replaceChild(ab, resto);
  }
}

let globoGlos = null;
function mostrarGlos(ab) {
  ocultarGlos();
  const clave = ab.dataset.g; if (!GLOSARIO[clave]) return;
  globoGlos = document.createElement("div");
  globoGlos.className = "glos-pop"; globoGlos.setAttribute("role", "tooltip");
  globoGlos.innerHTML = `<b>${esc(clave)}</b><span>${esc(GLOSARIO[clave])}</span>`;
  document.body.appendChild(globoGlos);
  const r = ab.getBoundingClientRect(), g = globoGlos.getBoundingClientRect();
  const x = Math.max(8, Math.min(window.innerWidth - g.width - 8, r.left + r.width / 2 - g.width / 2));
  const y = r.bottom + 8 + g.height > window.innerHeight ? r.top - g.height - 8 : r.bottom + 8;
  globoGlos.style.left = x + "px"; globoGlos.style.top = Math.max(8, y) + "px";
}
function ocultarGlos() { if (globoGlos) { globoGlos.remove(); globoGlos = null; } }
document.addEventListener("mouseover", e => { const ab = e.target.closest && e.target.closest("abbr.glos"); if (ab) mostrarGlos(ab); });
document.addEventListener("mouseout", e => { if (e.target.closest && e.target.closest("abbr.glos")) ocultarGlos(); });
document.addEventListener("focusin", e => { if (e.target.matches && e.target.matches("abbr.glos")) mostrarGlos(e.target); });
document.addEventListener("focusout", e => { if (e.target.matches && e.target.matches("abbr.glos")) ocultarGlos(); });
document.addEventListener("click", e => { const ab = e.target.closest && e.target.closest("abbr.glos"); if (ab) { e.stopPropagation(); mostrarGlos(ab); } else ocultarGlos(); }, true);
document.addEventListener("keydown", e => { if (e.key === "Escape") ocultarGlos(); });
window.addEventListener("scroll", ocultarGlos, { passive: true });

// se marca lo que se dibuja en la pantalla y en los modales
let glosPend = false;
function programarGlosario() {
  if (glosPend) return; glosPend = true;
  requestAnimationFrame(() => { glosPend = false; obsGlos.disconnect(); marcarGlosario(app); marcarGlosario($("#modalCaja")); obsGlos.observe(app, { childList: true, subtree: true }); obsGlos.observe($("#modalCaja"), { childList: true, subtree: true }); });
}
const obsGlos = new MutationObserver(programarGlosario);
obsGlos.observe(app, { childList: true, subtree: true });
obsGlos.observe($("#modalCaja"), { childList: true, subtree: true });

function verGlosario() {
  modal(`<h2>Glosario</h2><p class="small muted">Los términos subrayados con puntos en el juego muestran su explicación al pasar el mouse, al tocarlos o al llegar con el teclado.</p>
    <dl class="glos-lista">${Object.keys(GLOSARIO).sort((a, b) => a.localeCompare(b, "es")).map(k => `<dt>${esc(k)}</dt><dd>${esc(GLOSARIO[k])}</dd>`).join("")}</dl>
    <div class="row" style="justify-content:flex-end"><button id="mOk">Cerrar</button></div>`);
  $("#mOk").onclick = cerrarModal;
}

// ---------- Tutorial de la primera partida ----------
const TUTORIAL = [
  { sel: "#estado", t: "Tu tablero", d: "Arriba ves cómo estás: el mes, las acciones que te quedan, la plata, la militancia y el riesgo. Las flechas ▲▼ muestran cuánto cambió cada cosa en el último mes." },
  { sel: "#app svg.mapa", t: "El mapa", d: "Cada zona se pinta con el color de quien lidera; más claro es más reñido. Tocá una zona para elegirla: las recorridas y los actos se hacen ahí." },
  { sel: "[data-acc]", t: "Tus acciones", d: "Cada mes tenés pocas acciones. Algunas son en la zona elegida (recorrida, acto) y otras son nacionales (spots, redes, entrevistas). Cuestan acciones y plata." },
  { sel: ".barra", t: "Las encuestas", d: "Cada consultora tiene su margen de error y su sesgo. No te fíes de una sola: cambiala y compará." },
  { sel: ".col-log", t: "El diario", d: "Acá queda todo lo que pasa: titulares, escándalos, pactos y la interna. Si algo te sorprende, mirá acá." },
  { sel: "#bSemana", t: "Terminar el mes", d: "Cuando gastes tus acciones, cerrá el mes. Vas a ver un resumen de lo que cambió y por qué. Después de las PASO viene la general y, si hace falta, el balotaje." },
  { sel: "#btnMenu", t: "Ayuda siempre a mano", d: "En el Menú están el glosario, este tutorial, el tamaño de letra y cómo se juega. Las palabras subrayadas con puntos se explican solas al tocarlas." },
];

function tutorial(desde = 0) {
  let i = desde;
  const pasos = TUTORIAL.filter(p => document.querySelector(p.sel));
  if (!pasos.length) return;
  let capa = document.getElementById("tuto");
  if (!capa) { capa = document.createElement("div"); capa.id = "tuto"; document.body.appendChild(capa); }
  const fin = () => { capa.remove(); document.querySelectorAll(".tuto-foco").forEach(e => e.classList.remove("tuto-foco")); guardarPref("tutorialVisto", true); };
  const ver = () => {
    document.querySelectorAll(".tuto-foco").forEach(e => e.classList.remove("tuto-foco"));
    const p = pasos[i], el = document.querySelector(p.sel);
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.classList.add("tuto-foco");
    capa.innerHTML = `<div class="tuto-globo" role="dialog" aria-label="Tutorial">
      <div class="small muted">Paso ${i + 1} de ${pasos.length}</div>
      <h3>${esc(p.t)}</h3><p>${esc(p.d)}</p>
      <div class="row" style="justify-content:space-between"><button class="sec" id="tSaltar">Saltar</button>
      <span class="row" style="gap:6px">${i ? '<button class="sec" id="tAtras">Atrás</button>' : ""}<button id="tSig">${i === pasos.length - 1 ? "¡A jugar!" : "Siguiente"}</button></span></div></div>`;
    $("#tSaltar").onclick = fin;
    $("#tSig").onclick = () => { if (i >= pasos.length - 1) fin(); else { i++; ver(); } };
    const at = $("#tAtras"); if (at) at.onclick = () => { i--; ver(); };
    $("#tSig").focus();
  };
  ver();
}

// la primera campaña arranca con el tutorial (se puede saltar y reabrir desde el Menú)
const _renderCampanaEnt = renderCampana;
renderCampana = function () {
  _renderCampanaEnt.apply(this, arguments);
  if (!leerPrefs().tutorialVisto && !document.getElementById("tuto") && $("#modal").classList.contains("oculto")) setTimeout(() => { if (!leerPrefs().tutorialVisto && S && S.fase === "campana" && !document.getElementById("noche") && $("#modal").classList.contains("oculto")) tutorial(); }, 400);
};

// ---------- Menú: ayuda, glosario, tutorial y accesibilidad ----------
$("#btnMenu").onclick = () => {
  const p = leerPrefs(), z = p.letra || 1;
  modal(`<h2>Menú</h2><div class="opciones">
    <button class="opcion" id="mAyuda"><b>Cómo se juega</b></button>
    <button class="opcion" id="mGlos"><b>Glosario</b><span class="small muted">D'Hondt, dictamen, ATN, insistencia, PASO y más.</span></button>
    ${S && S.fase === "campana" ? '<button class="opcion" id="mTuto"><b>Ver el tutorial</b></button>' : ""}
    <div class="opcion pref-fila"><b>Tamaño de letra</b><span class="row" style="gap:6px"><button class="sec" id="mMenos" aria-label="Achicar la letra">A−</button><span id="mZoom">${Math.round(z * 100)}%</span><button class="sec" id="mMas" aria-label="Agrandar la letra">A+</button></span></div>
    <label class="opcion pref-fila"><span><b>Explicar términos</b><span class="small muted"> al pasar el mouse o tocar</span></span><input type="checkbox" id="mGlosOn" ${p.glosario === false ? "" : "checked"}></label>
    <label class="opcion pref-fila"><span><b>Alto contraste</b><span class="small muted"> bordes y textos más marcados</span></span><input type="checkbox" id="mContraste" ${p.contraste ? "checked" : ""}></label>
    <button class="opcion" id="mPortada"><b>Volver a la portada</b><span class="small muted">Lo no guardado se pierde.</span></button>
  </div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="sec" id="mCancel">Cerrar</button></div>`);
  $("#mCancel").onclick = cerrarModal;
  $("#mPortada").onclick = () => { cerrarModal(); renderPortada(); };
  $("#mAyuda").onclick = ayuda;
  $("#mGlos").onclick = verGlosario;
  const mt = $("#mTuto"); if (mt) mt.onclick = () => { cerrarModal(); tutorial(); };
  const zoom = d => { const v = Math.max(0.85, Math.min(1.4, Math.round(((leerPrefs().letra || 1) + d) * 100) / 100)); guardarPref("letra", v); aplicarPrefs(); $("#mZoom").textContent = Math.round(v * 100) + "%"; };
  $("#mMenos").onclick = () => zoom(-0.1); $("#mMas").onclick = () => zoom(0.1);
  $("#mGlosOn").onchange = e => { guardarPref("glosario", e.target.checked); aplicarPrefs(); if (e.target.checked) programarGlosario(); };
  $("#mContraste").onchange = e => { guardarPref("contraste", e.target.checked); aplicarPrefs(); };
};

aplicarPrefs();
programarGlosario();
