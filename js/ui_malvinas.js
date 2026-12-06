// =============================================================
//  VALDORA - Interfaz de la causa Malvinas (en Cancillería)
// =============================================================

function chipsMalv(m) {
  const out = [];
  if (m.avance) out.push([m.avance > 0, `Avance ${m.avance > 0 ? "+" : ""}${m.avance}`]);
  for (const k in MALV_IND) if (m[k]) out.push([m[k] > 0, `${MALV_IND[k].c} ${m[k] > 0 ? "+" : ""}${m[k]}`]);
  return out.map(([b, t]) => `<span class="chip-imp ${b ? "bueno" : "malo"}">${b ? "▲" : "▼"} ${esc(t)}</span>`).join("");
}
function barraMalv(v, tono) { return `<div class="barra-rel"><i style="width:${Math.round(R.clamp(v, 0, 100))}%;background:${tono || "var(--accent)"}"></i></div>`; }

function htmlCausaMalvinas() {
  if (!S || S.fase !== "gobierno" || typeof malv !== "function") return "";
  const M = malv(), fa = faseMalv(M), fr = frenoMalv(M), techo = techoMalv(M);
  const pasos = MALV_FASES.map((f, i) => `<li class="${i < fa ? "hecha" : i === fa ? "actual" : ""}" title="${esc(f.d)}"><span>${i + 1}</span><small>${esc(f.n)}</small></li>`).join("");
  const isl = islenosVisibleMalv(M);
  const inds = Object.keys(MALV_IND).map(k => {
    const v = M[k], txt = k === "islenos" && !isl ? `≈ ${Math.round(R.clamp(v + ((S.mes * 7) % 9) - 4, 0, 100))} <span class="small muted">(estimado ±8)</span>` : Math.round(v);
    return `<div class="malv-ind"><div class="small muted">${esc(MALV_IND[k].n)}</div><b>${txt}</b>${barraMalv(v, v >= 50 ? "var(--good)" : v < 25 ? "var(--bad)" : "var(--warn)")}<div class="small muted">${esc(MALV_IND[k].d)}</div></div>`;
  }).join("");
  let estado = [];
  if (M.recuperadas) estado.push(M.transicion ? `<b>Tratado ratificado.</b> La transición termina en el mes ${M.transicion.hasta}.` : "<b>Las islas volvieron a la soberanía argentina.</b>");
  if (M.ocupacion) estado.push(`<span class="up-bad"><b>Islas ocupadas por la fuerza desde el mes ${M.ocupacion.desde}.</b> Sanciones y aislamiento cada mes.</span>`);
  if (M.derrota) estado.push(`<span class="up-bad">Derrota militar en el mes ${M.derrota}: el reclamo quedó destruido.</span>`);
  if (M.sinRelaciones) estado.push("Sin relaciones diplomáticas con el Reino Unido desde 1982.");
  if (M.canal) estado.push(`Canal reservado con Londres abierto desde el mes ${M.canal.desde}. <button class="sec" data-malvcerrar="1">Cerrarlo</button>`);
  for (const P of M.proyectos.filter(p => !p.hecho)) if (P.id === "cij") estado.push(`La Corte de La Haya se pronuncia en el mes ${P.hasta}.`);
  if (M.crisisUK && M.crisisUK.hasta >= S.mes) estado.push(`<span class="up-bad">Crisis británica: la guarnición está reducida hasta el mes ${M.crisisUK.hasta}.</span>`);
  estado.push(`Gobierno británico: ${M.gobUK === "laborista" ? "laborista (más abierto al diálogo)" : "conservador (prioriza a los isleños)"}.`);
  const freno = M.recuperadas ? "" : fr ? `<p class="small"><b>Qué frena el reclamo:</b> el avance no pasa de ${fr.hasta} hasta llegar a «${esc(fr.fase)}». Falta: ${esc(listaFaltaMalv(fr))}.</p>` : `<p class="small"><b>Última etapa:</b> se puede mandar el tratado de transferencia (consulta en las islas y ratificación del Congreso).</p>`;
  const recs = recomendadasMalv(3).map(a => esc(nombreAccMalv(a)));
  const vias = MALV_VIAS.map(V => {
    const accs = accionesMalv(V.id).filter(a => !a.militar && !(a.id === "relaciones" && !M.sinRelaciones && M.usadas.relaciones == null));
    const disp = accs.filter(a => !bloqueoMalv(a, M)).length;
    return `<details class="malv-via"${UI.malvVia === V.id ? " open" : ""} data-malvvia="${V.id}"><summary><b>${esc(V.n)}</b> <span class="small muted">${disp} de ${accs.length} disponibles</span></summary><p class="small muted">${esc(V.d)}</p>
      ${accs.map(a => { const b = bloqueoMalv(a, M); return `<div class="prog ${M.usadas[a.id] != null && a.unico ? "on" : ""}"><div><b>${esc(nombreAccMalv(a))}</b>${a.cd ? ` <span class="tag">cada ${a.cd} meses</span>` : a.unico ? ' <span class="tag">una vez</span>' : ""}<br><span class="small muted">${esc(a.d)}</span><div>${chipsMalv(a.m)}${typeof chipsImpacto === "function" && a.ind ? chipsImpacto({ ind: a.ind }) : ""}</div>${b ? `<span class="small muted">${esc(b)}</span>` : ""}</div><button class="${a.final ? "" : "sec"}" data-malv="${a.id}" ${b ? "disabled" : ""}>Hacer (1 casillero)</button></div>`; }).join("")}</details>`;
  }).join("");
  const mil = MALV_ACC.find(a => a.id === "militar"), bm = bloqueoMalv(mil, M);
  const militar = `<div class="malv-militar ${bm ? "" : "abierta"}"><b>Vía militar</b><p class="small muted">${esc(bm || mil.d)}</p>${bm ? "" : `<button class="peligro" data-malv="militar">Ordenar la operación militar</button>`}</div>`;
  return bloque("Causa Malvinas", `
    <p class="small muted">Una política de Estado de largo plazo: ningún gobierno la resuelve en un mandato. Cada etapa tiene condiciones; presionar suma apoyo pero aleja a Londres y a los isleños, y cooperar los acerca pero la oposición lo llama entrega. Lo avanzado sigue en el próximo mandato.</p>
    <ol class="malv-fases">${pasos}</ol>
    <div class="row" style="align-items:center;gap:10px"><div style="flex:1;min-width:160px">${barraMalv(M.avance, "var(--gold)")}</div><b>${Math.round(M.avance)}/100</b><span class="small muted">techo actual ${techo}</span></div>
    <p class="small"><b>${esc(MALV_FASES[fa].n)}.</b> ${esc(MALV_FASES[fa].d)}</p>
    ${freno}
    ${!M.recuperadas && recs.length ? `<p class="small"><b>La Cancillería sugiere:</b> ${recs.join(" · ")}.</p>` : ""}
    <div class="malv-inds">${inds}</div>
    <p class="small">${estado.join(" ")}</p>
    ${vias}
    ${militar}
    ${M.hist.length ? `<details class="malv-via"><summary><b>Historia de la causa</b></summary><div class="log small">${M.hist.slice(0, 12).map(h => `<div class="${h.tipo || ""}"><span class="t">M${h.mes}</span>${esc(h.txt)}</div>`).join("")}</div></details>` : ""}
  `, `etapa ${fa + 1} de ${MALV_FASES.length}`);
}

const _htmlCancilleriaMalv = htmlCancilleria;
htmlCancilleria = function () { return htmlCausaMalvinas() + _htmlCancilleriaMalv.apply(this, arguments); };

function rerenderMalv() { if (typeof renderJuego === "function") renderJuego(); else if (typeof renderGobierno === "function") renderGobierno(); }
document.addEventListener("toggle", e => { const d = e.target; if (d && d.dataset && d.dataset.malvvia) { if (d.open) UI.malvVia = d.dataset.malvvia; else if (UI.malvVia === d.dataset.malvvia) UI.malvVia = null; } }, true);
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-malv], [data-malvcerrar]");
  if (!t || !S) return;
  if (t.dataset.malvcerrar) return resGestion("Causa Malvinas", cerrarCanalMalv(), rerenderMalv);
  const id = t.dataset.malv;
  if (id === "militar") {
    modal(`<h2>¿Ordenar la operación militar?</h2><p>Las Fuerzas Armadas estiman muy pocas chances de sostener las islas. Seguro: sanciones de Europa y Estados Unidos, salida de capitales, caída de las reservas, aislamiento en la ONU y el fin del reclamo pacífico. Probable: muertos, derrota y juicio político. No se puede deshacer.</p><div class="row" style="justify-content:flex-end"><button class="sec" id="mNo">Cancelar</button><button class="peligro" id="mSi">Dar la orden</button></div>`, "malo");
    $("#mNo").onclick = cerrarModal; $("#mSi").onclick = () => { cerrarModal(); resGestion("Operación militar", accionMalvinas("militar"), rerenderMalv); };
    return;
  }
  resGestion("Causa Malvinas", accionMalvinas(id), rerenderMalv);
});
