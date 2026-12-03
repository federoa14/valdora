// =============================================================
//  VALDORA - "Que se sienta vivo"
//  Resumen del mes, deltas en la barra superior, modales con tono
//  y números flotantes sobre el mapa. Solo interfaz: no toca el motor.
// =============================================================

UI.pillAntes = null;   // valores de la barra al empezar el turno que acaba de terminar
UI.flashPend = false;  // destellar los cambios una sola vez
UI.flot = null;        // número flotante de la última acción de campaña

// etiquetas donde subir es malo; las que se reinician cada turno no muestran delta
const PILL_SUBE_MALO = /^(Inflación|Tensión|Riesgo|Desempleo|Pobreza|Deuda)/;
const PILL_SIN_DELTA = /^(Acciones|Agenda|Mes|Balotaje|Trimestre)/;

function numeroPill(txt) {
  const m = String(txt).replace(/\./g, "").replace(",", ".").match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}
function etiquetaPill(el) { return (el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild.textContent : el.textContent).trim().split(/\s+/)[0]; }

// foto de la barra superior: { etiqueta: valor }
function fotoPills() {
  const out = {};
  document.querySelectorAll("#estado .pill").forEach(p => {
    const b = p.querySelector("b"); if (!b) return;
    const et = etiquetaPill(p); if (!et || PILL_SIN_DELTA.test(et)) return;
    const v = numeroPill(b.textContent); if (v != null) out[et] = { v, txt: b.textContent, uni: p.textContent.replace(b.textContent, "").replace(et, "").trim() };
  });
  return out;
}

function claseDelta(et, d) { return (d > 0) === PILL_SUBE_MALO.test(et) ? "malo" : "bueno"; }
function fmtDelta(d) { return `${d > 0 ? "▲" : "▼"} ${fmt(Math.abs(d), Math.abs(d) < 10 && d % 1 ? 1 : 0)}`; }

// ---------- Barra superior con deltas ----------
const _renderEstadoVivo = renderEstado;
renderEstado = function () {
  _renderEstadoVivo.apply(this, arguments);
  if (!S || !UI.pillAntes) return;
  document.querySelectorAll("#estado .pill").forEach(p => {
    const b = p.querySelector("b"); if (!b) return;
    const et = etiquetaPill(p), antes = UI.pillAntes[et];
    if (!antes || PILL_SIN_DELTA.test(et)) return;
    const d = numeroPill(b.textContent) - antes.v;
    if (!isFinite(d) || Math.abs(d) < 0.05) return;
    const cl = claseDelta(et, d);
    p.insertAdjacentHTML("beforeend", ` <span class="delta ${cl}" aria-label="${d > 0 ? "subió" : "bajó"} ${fmt(Math.abs(d))}">${fmtDelta(d)}</span>`);
    if (UI.flashPend) p.classList.add("destello", cl);
  });
  UI.flashPend = false;
};

// ---------- Resumen del mes ----------
function intencionPropia() {
  if (!S || S.fase !== "campana" || !S.candidatos) return null;
  if (S.ultimaEncuesta && S.ultimaEncuesta.yo != null) return S.ultimaEncuesta.yo;
  try { const n = resultadosNacionales(S.candidatos.filter(c => c.activo)).nac; return n.yo != null ? n.yo : null; } catch (e) { return null; }
}

function envolverTurno(nombre) {
  if (typeof window[nombre] !== "function") return;
  const orig = window[nombre];
  window[nombre] = function () {
    const fase = S && S.fase, antes = fotoPills(), voto = intencionPropia(), logRef = S && S.log ? S.log[0] : null;
    const ev = orig.apply(this, arguments) || [];
    UI.pillAntes = antes; UI.flashPend = true;
    if (!S || S.perdio || S.fase !== fase || S.terminoMandato) return ev;
    renderEstado();
    const despues = fotoPills();
    const filas = [];
    for (const et in despues) {
      const a = antes[et]; if (!a) continue;
      const d = despues[et].v - a.v;
      filas.push({ et, txt: despues[et].txt, uni: despues[et].uni, d });
    }
    const voto2 = intencionPropia();
    if (voto != null && voto2 != null) filas.unshift({ et: "Encuesta", txt: fmt(voto2) + "%", uni: "", d: voto2 - voto });
    const nuevos = [];
    if (S.log) for (const l of S.log) { if (l === logRef) break; nuevos.push(l); if (nuevos.length >= 5) break; }
    if (!filas.length && !nuevos.length) return ev;
    const html = `
      <div class="resumen-grid">${filas.map(f => `
        <div class="resumen-item ${Math.abs(f.d) < 0.05 ? "" : claseDelta(f.et, f.d)}">
          <span class="small muted">${esc(f.et)}</span>
          <b>${esc(f.txt)}</b>
          <span class="delta">${Math.abs(f.d) < 0.05 ? "=" : fmtDelta(f.d)}</span>
        </div>`).join("")}</div>
      ${nuevos.length ? `<h3 style="margin-top:12px">Lo que pasó</h3><ul class="resumen-log">${nuevos.map(l => `<li class="${l.tipo || ""}">${esc(l.txt)}</li>`).join("")}</ul>` : ""}`;
    const titulo = fase === "campana" ? (S.balotaje ? "Resumen: rumbo al balotaje" : `Resumen del mes ${mesDeSemana(S.semana) - 1 || 1} de campaña`) : "Resumen del mes";
    return [{ titulo, texto: "", html, tipo: "resumen" }, ...ev];
  };
}
["terminarSemana", "terminarTrimestre", "finTrimestreLocal", "finTrimestreLeg"].forEach(envolverTurno);

// ---------- Modales con tono ----------
const ICONOS_TONO = {
  bueno: `<path d="M5 12.5l4.5 4.5L19 7.5" />`,
  malo: `<path d="M6 6l12 12M18 6L6 18" />`,
  aviso: `<path d="M12 4l9 16H3z" /><path d="M12 10v4M12 17v.5" />`,
  info: `<circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" />`,
  escandalo: `<path d="M4 19h16M6 19V9l6-4 6 4v10" /><path d="M10 13h4" />`,
  crisis: `<path d="M3 17l5-6 4 4 7-9" /><path d="M15 6h4v4" />`,
  resumen: `<rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 15v-3M12 15V9M16 15v-5" />`,
};
function tonoEvento(e) {
  const t = `${e.titulo || ""} ${e.texto || ""}`;
  if (e.tipo === "resumen") return "resumen";
  if (/esc[aá]ndalo|denuncia|coima|imputa/i.test(e.titulo || "")) return "escandalo";
  if (/crisis|corrida|estallido|saqueo|default|paro general/i.test(e.titulo || "") || (e.tipo === "malo" && /crisis|corrida|estallido/i.test(t))) return "crisis";
  return ["bueno", "malo", "aviso", "info"].includes(e.tipo) ? e.tipo : "info";
}
function cabezalTono(tono, titulo) {
  const et = { bueno: "Buenas noticias", malo: "Malas noticias", aviso: "Atención", info: "Novedades", escandalo: "Escándalo", crisis: "Crisis", resumen: "Cierre del mes" }[tono];
  return `<div class="cable cable-${tono}"><svg viewBox="0 0 24 24" class="cable-ico" aria-hidden="true">${ICONOS_TONO[tono]}</svg><div><div class="cable-et">${et}</div><h2>${esc(titulo)}</h2></div></div>`;
}

colaEventos = function (eventos, alFinal) {
  const lista = (eventos || []).filter(Boolean);
  const siguiente = () => {
    if (!lista.length) { cerrarModal(); alFinal && alFinal(); return; }
    const e = lista.shift();
    if (e.decision) { mostrarDecision(e, siguiente); return; }
    const tono = tonoEvento(e);
    modal(`${cabezalTono(tono, e.titulo)}${e.texto ? `<p>${esc(e.texto)}</p>` : ""}${e.html || ""}${(e.pasos || []).map(tablaVotacion).join("")}<div class="row" style="justify-content:flex-end"><button id="mOk">Continuar</button></div>`, tono === "resumen" ? "info resumen" : tono === "escandalo" || tono === "crisis" ? `malo ${tono}` : tono);
    $("#mOk").onclick = siguiente;
    $("#mOk").focus();
  };
  siguiente();
};

// ---------- Números flotantes en la campaña ----------
const _ejecutarAccionVivo = ejecutarAccion;
ejecutarAccion = function (id, opt = {}) {
  let p = null, v0 = null, n0 = null, cands = null;
  if (S && S.fase === "campana") {
    cands = S.candidatos.filter(c => c.activo);
    p = opt.prov ? PROVINCIAS.find(x => x.id === opt.prov) : null;
    try { if (p) v0 = resultadosProvincia(p, cands).pct.yo; n0 = resultadosNacionales(cands).nac.yo; } catch (e) { /* sin datos */ }
  }
  const r = _ejecutarAccionVivo.apply(this, arguments);
  if (r && r.ok && cands && n0 != null) {
    try {
      const c2 = S.candidatos.filter(c => c.activo);
      UI.flot = { prov: p ? p.id : null, d: p && v0 != null ? resultadosProvincia(p, c2).pct.yo - v0 : null, dn: resultadosNacionales(c2).nac.yo - n0 };
    } catch (e) { UI.flot = null; }
  }
  return r;
};

const _renderCampanaVivo = renderCampana;
renderCampana = function () {
  _renderCampanaVivo.apply(this, arguments);
  const f = UI.flot; UI.flot = null;
  if (!f) return;
  const svg = document.querySelector("#app svg.mapa");
  const sgn = d => (d >= 0 ? "+" : "−") + fmt(Math.abs(d), 1);
  if (svg && f.prov != null && f.d != null) {
    const p = PROVINCIAS.find(x => x.id === f.prov);
    if (p && p.cx != null) {
      const fs = Math.max(10, ((typeof MAPA_META !== "undefined" && MAPA_META && MAPA_META.w) || 420) / 22);
      svg.insertAdjacentHTML("beforeend", `<text class="flotante ${f.d >= 0 ? "bueno" : "malo"}" x="${p.cx}" y="${p.cy}" font-size="${fs}" text-anchor="middle">${sgn(f.d)} pts</text>`);
    }
  }
  if (svg && Math.abs(f.dn) >= 0.05) {
    const caja = svg.parentElement;
    caja.style.position = caja.style.position || "relative";
    caja.insertAdjacentHTML("beforeend", `<div class="flot-nac ${f.dn >= 0 ? "bueno" : "malo"}">Total: ${sgn(f.dn)} pts</div>`);
  }
};
