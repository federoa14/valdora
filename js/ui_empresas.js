// =============================================================
//  VALDORA - Pantallas de Hacienda ampliada, empresas del Estado,
//  inversiones y rumbo (Departamento de Economía y Estado).
//  Bloques provisorios dentro de la pestaña Economía; la pestaña
//  propia la arma Innovación con las mismas funciones.
// =============================================================
function htmlHaciendaExtra() {
  if (typeof fiscalH !== "function") return "";
  const F = fiscalH(), dt = deficitTendencia(), I = S.ind;
  const pp = v => `<span class="small muted">${v > 0 ? "+" : "−"}${fmt(Math.abs(v), 2)} pp</span>`;
  const R0 = rumbo();
  return bloque("Más decisiones fiscales", `
    <p class="small"><b>Rumbo:</b> ${esc(textoRumbo())}</p>
    ${typeof termometroMonetario === "function" ? (() => { const T = termometroMonetario(); return `<p class="small"><b>Emisión y precios:</b> ${esc(T.texto)}${T.probCorrida >= 0.02 ? ` <span class="up-bad">Riesgo de corrida contra el peso: ${Math.round(T.probCorrida * 100)}% por mes.</span>` : ""}</p>`; })() : ""}
    <div class="eco-grid">
      <div class="campo eco-control"><label>Subsidios a la energía y el transporte <span class="muted small">vigente: ${SUBSIDIOS[F.subsidios].t}</span></label><div class="row">${Object.entries(SUBSIDIOS).map(([k, n]) => `<button class="sec ${k === F.subsidios ? "actual" : ""}" data-subs="${k}" ${k === F.subsidios ? "disabled aria-pressed=\"true\"" : ""}>${n.t.split(" (")[0]} ${k === F.subsidios ? "" : pp(n.deficit - SUBSIDIOS[F.subsidios].deficit)}</button>`).join("")}</div><p class="small muted">Bajarlos ahorra mucho, pero las tarifas suben y se notan en la inflación y en la calle.</p></div>
      <div class="campo eco-control"><label>Movilidad jubilatoria <span class="muted small">vigente: ${MOVILIDAD[F.movilidad].t}</span></label><div class="row">${Object.entries(MOVILIDAD).map(([k, n]) => `<button class="sec ${k === F.movilidad ? "actual" : ""}" data-movil="${k}" ${k === F.movilidad ? "disabled aria-pressed=\"true\"" : ""}>${n.t} ${k === F.movilidad ? "" : pp(n.deficit - MOVILIDAD[F.movilidad].deficit)}</button>`).join("")}</div><p class="small muted">Es el gasto más grande del Estado. Los jubilados votan y marchan los miércoles.</p></div>
      <div class="campo eco-control"><label>Recaudación (1 casillero cada una)</label><div class="row">
        <button class="sec" data-trib="moratoria">Moratoria y blanqueo <span class="small muted">−0,35 pp por 6 meses</span></button>
        <button class="sec" data-trib="antievasion" ${F.antievasion ? "disabled" : ""}>Plan antievasión <span class="small muted">hasta −0,5 pp</span></button>
        <button class="sec" data-trib="exenciones" ${F.exenciones ? "disabled" : ""}>Eliminar exenciones (ley) <span class="small muted">−0,4 pp</span></button></div>
        <p class="small muted">${F.antievasion ? `Plan antievasión en marcha desde el mes ${F.antievasion}. ` : ""}${F.exenciones ? "Exenciones eliminadas. " : ""}Las moratorias seguidas acostumbran a no pagar.</p></div>
    </div>
    <p class="small muted">El déficit tiende a ${dt > 0 ? "" : "un superávit de "}${fmt(Math.abs(dt), 1)}% del PBI con todo lo vigente (hoy: ${I.deficit > 0 ? "déficit" : "superávit"} de ${fmt(Math.abs(I.deficit), 1)}%).</p>`);
}
function htmlEmpresasInversiones() {
  if (typeof empresas !== "function") return "";
  const E = empresas(), Inv = inversiones(), clima = climaInversion();
  const res = resultadoEmpresas();
  const filaAcc = C => { const st = E[C.id]; if (st.estado === "privatizada") return `<span class="small muted">Privatizada</span>`;
    return Object.entries(ACCIONES_EMPRESA).filter(([k]) => !st.hechas.includes(k) && !(k === "asociar" && st.estado === "mixta")).map(([k, a]) => { const p = previewEmpresa(C.id, k); return `<button class="sec ${k === "privatizar" ? "peligro" : ""}" data-emp="${C.id}" data-acc="${k}" title="${esc(p ? p.texto : a.desc)}">${a.nombre}</button>`; }).join(""); };
  const emp = bloque("Empresas del Estado", `<p class="small muted">Resultado conjunto: ${res >= 0 ? "aportan" : "le cuestan al Tesoro"} ${fmt(Math.abs(res), 2)} puntos del PBI por año. Cada acción ocupa un casillero; privatizar necesita ley de las dos cámaras. Antes de confirmar ves el efecto de cada acción.</p>
    <div class="stack">${EMPRESAS.map(C => { const st = E[C.id]; return `<div class="prog eco-tarjeta ${st.estado !== "estatal" ? "on" : ""}"><div><b>${esc(C.nombre)}</b> <span class="tag">${st.estado}</span> <span class="small muted">${C.sector} · ${n0(st.empleo)} mil empleados · ${st.estado === "privatizada" ? "sin costo para el Tesoro" : `${st.resultado >= 0 ? "aporta" : "pierde"} ${fmt(Math.abs(st.resultado), 2)}% del PBI`}${C.id === "energia" ? ` · producción ${Math.round(st.produccion)}` : ""}${st.plan ? ` · ${st.plan.tipo === "sanear" ? "en saneamiento" : "invirtiendo"}` : ""}</span><br><span class="small muted">${esc(C.desc)}</span><div class="row" style="margin-top:4px">${filaAcc(C)}</div></div></div>`; }).join("")}</div>`);
  const ofertas = Inv.ofertas.map(o => { const p = previewInversion(o.id); return `<div class="prog eco-tarjeta"><div><b>${esc(o.nombre)}</b> <span class="tag">${esc(o.sector)}</span><br><span class="small">${esc(o.origen)} · US$ ${n0(o.monto)} M · vence en el mes ${o.vence}</span><br><span class="small muted">${esc(p.texto)}</span><div class="row" style="margin-top:4px"><button data-invsi="${o.id}">Aprobar</button><button class="sec" data-invno="${o.id}">Rechazar</button></div></div></div>`; }).join("");
  const proy = Inv.proyectos.map(o => `<tr><td>${esc(o.nombre)}</td><td>US$ ${n0(o.monto)} M</td><td class="${o.estado === "frenada" ? "up-bad" : o.estado === "operando" ? "up-good" : ""}">${o.estado === "obra" ? `en obra (${Math.round(100 * o.desembolsado / o.monto)}%)` : o.estado}</td></tr>`).join("");
  const inv = bloque("Inversiones", `<p class="small">Clima de inversión: <b class="${clima >= 60 ? "up-good" : clima < 35 ? "up-bad" : ""}">${clima}/100</b>. Lo mejoran el riesgo país bajo, no tener cepo, el rumbo claro y el régimen de incentivo; lo empeoran la brecha, la inflación y la tensión social.</p>
    <div class="row"><button class="sec" id="bRIGI">${Inv.rigi ? "Derogar el régimen de incentivo (1 casillero)" : "Régimen de incentivo a grandes inversiones: ley (1 casillero)"}</button></div>
    <h4 style="margin-top:10px">Ofertas sobre la mesa</h4>${ofertas || '<p class="small muted">No hay ofertas por ahora. Llegan solas cuando el clima acompaña; capitalizar o asociar la petrolera trae su propio plan.</p>'}
    ${proy ? `<h4 style="margin-top:10px">Proyectos aprobados</h4><table class="tally eco-tabla"><tr><th>Proyecto</th><th>Monto</th><th>Estado</th></tr>${proy}</table>` : ""}`);
  return emp + inv;
}
function bindEmpresas(rerender) {
  const q = (s, f) => document.querySelectorAll(s).forEach(f);
  q("[data-subs]", b => b.onclick = () => resGestion("Subsidios", fijarSubsidios(b.dataset.subs), rerender));
  q("[data-movil]", b => b.onclick = () => resGestion("Movilidad jubilatoria", fijarMovilidad(b.dataset.movil), rerender));
  q("[data-trib]", b => b.onclick = () => resGestion("Recaudación", accionTributaria(b.dataset.trib), rerender));
  const confirmar = typeof confirmarConPreview === "function" ? confirmarConPreview : (t, p, run) => run();
  q("[data-emp]", b => b.onclick = () => { const C = EMPRESAS.find(e => e.id === b.dataset.emp); confirmar(`${C.nombre}: ${ACCIONES_EMPRESA[b.dataset.acc].nombre}`, { ...previewEmpresa(b.dataset.emp, b.dataset.acc), nota: ACCIONES_EMPRESA[b.dataset.acc].desc }, () => resGestion(C.nombre, accionEmpresa(b.dataset.emp, b.dataset.acc), rerender)); });
  q("[data-invsi]", b => b.onclick = () => { const o = inversiones().ofertas.find(x => x.id === b.dataset.invsi); confirmar(`Aprobar: ${o ? o.nombre : "inversión"}`, previewInversion(b.dataset.invsi), () => resGestion("Inversión", aceptarInversion(b.dataset.invsi), rerender)); });
  q("[data-invno]", b => b.onclick = () => resGestion("Inversión", rechazarInversion(b.dataset.invno), rerender));
  const r = document.getElementById("bRIGI"); if (r) r.onclick = () => resGestion("Régimen de incentivo", toggleRIGI(), rerender);
}
bindGestion = (orig => function (rerender) { orig(rerender); bindEmpresas(rerender); })(bindGestion);
htmlEconomia = (orig => function () {
  const h = orig();
  // las empresas y las inversiones tienen su pestaña propia (js/ui_empresas_tab.js)
  const extra = htmlHaciendaExtra(), emp = typeof htmlTabEmpresas === "function" ? `<div class="row" style="margin:8px 0"><button class="sec" data-irtab="empresas">Empresas, industria e inversiones ▸</button></div>` : htmlEmpresasInversiones();
  // después del tablero de Hacienda (o al principio si no está)
  const i = h.indexOf("Hacienda: tablero rápido");
  if (i < 0) return extra + emp + h;
  const fin = h.indexOf("</section>", i); if (fin < 0) return h + extra + emp;
  return h.slice(0, fin + 10) + extra + emp + h.slice(fin + 10);
})(htmlEconomia);
