// =============================================================
//  VALDORA - Pantallas de inversiones y capitales (motor en
//  js/inversiones.js). Nación: pestaña Empresas e inversiones.
//  Provincia y municipio: pestaña Finanzas.
// =============================================================
function barrasClima(D) {
  const max = Math.max(10, ...D.factores.map(f => Math.abs(f.v)));
  return `<div class="inv-factores">${D.factores.map(f => {
    const w = Math.round(Math.abs(f.v) / max * 50);
    return `<div class="inv-factor" title="${esc(f.texto)}"><span class="inv-fn">${esc(f.nombre)}</span><span class="inv-eje"><i class="${f.v >= 0 ? "pos" : "neg"}" style="width:${w}%;${f.v >= 0 ? "left:50%" : `left:${50 - w}%`}"></i></span><span class="inv-fv ${Math.round(f.v) > 0 ? "up-good" : Math.round(f.v) < 0 ? "up-bad" : "muted"}">${Math.round(f.v) > 0 ? "+" : Math.round(f.v) < 0 ? "−" : ""}${Math.abs(Math.round(f.v))}</span><span class="inv-ft small muted">${esc(f.texto)}</span></div>`;
  }).join("")}</div>`;
}
function claseClima(c) { return c >= 60 ? "up-good" : c < 35 ? "up-bad" : ""; }
function etiquetaEstado(o) {
  const mes = S.mes || 1;
  if (o.conflicto) return `<span class="tag inv-tag-mala">en conflicto</span>`;
  if (o.estado === "carta") return `<span class="tag">carta de intención${o.demoras ? ` · demorada ${o.demoras} ${o.demoras === 1 ? "vez" : "veces"}` : ""}</span>`;
  if (o.estado === "obra") return `<span class="tag">en obra ${Math.round(100 * o.desembolsado / o.monto)}%</span>`;
  if (o.estado === "frenada") return `<span class="tag inv-tag-mala">frenada</span>`;
  if (o.estado === "operando") return `<span class="tag inv-tag-buena">operando desde el mes ${o.opDesde || mes}</span>`;
  return `<span class="tag inv-tag-mala">${esc(ESTADOS_INV[o.estado] || o.estado)}</span>`;
}
function htmlInversionesV2() {
  const Inv = inversiones(), C = capitales(), D = climaDesglose(), clima = D.total, E = S.eco || {}, rc = resumenCartera();
  const sectores = Object.entries(SECTORES_INV).map(([k, s]) => { const v = climaSector(k, clima); return `<span class="chip-imp ${v >= 60 ? "bueno" : v < 35 ? "malo" : ""}" title="${esc(s.desc)}">${esc(s.nombre)} ${v}</span>`; }).join(" ");
  const pideHtml = o => (o.pide || []).length ? `<ul class="small inv-pide">${o.pide.map(p => `<li><b>${esc(PIDE_INV[p].nombre)}.</b> ${esc(PIDE_INV[p].texto)}</li>`).join("")}</ul>` : `<p class="small muted">No pide condiciones especiales.</p>`;
  const ofertas = Inv.ofertas.map(o => { const p = previewInversion(o.id), cs = climaSector(o.clave || sectorDe(o), clima);
    return `<div class="prog eco-tarjeta"><div><b>${esc(o.nombre)}</b> <span class="tag">${esc((SECTORES_INV[o.clave] || {}).nombre || o.sector)}</span><br><span class="small">${esc(mayus(o.origen))} · US$ ${n0(o.monto)} M · clima del sector ${cs}/100 · vence en el mes ${o.vence}</span>
      ${pideHtml(o)}<span class="small muted">${esc(p.texto)}</span>
      <div class="row" style="margin-top:4px"><button data-invdec="${o.id}" data-modo="conceder">${(o.pide || []).length ? "Conceder y firmar" : "Firmar la carta"}</button>${(o.pide || []).length ? `<button class="sec" data-invdec="${o.id}" data-modo="contra">Contrapropuesta (${Math.round(chanceContra(o) * 100)}%)</button>` : ""}<button class="sec" data-invdec="${o.id}" data-modo="compreLocal">Exigir compre local (${Math.round(chanceContra(o, true) * 100)}%)</button><button class="sec" data-invno="${o.id}">Rechazar</button></div></div></div>`; }).join("");
  const vivos = Inv.proyectos.filter(o => !["caida", "retirada"].includes(o.estado));
  const cartera = vivos.map(o => {
    const p = previewInversion(o.id);
    const det = o.conflicto ? `${o.conflicto.txt}.${o.conflicto.dialogo ? " Hay mesa de diálogo." : ""}`
      : o.estado === "carta" ? `Decisión final esperada desde el mes ${o.fidEn}.${(o.pide || []).filter(x => !o.concedido.includes(x)).length ? " Firmó sin todo lo que pedía: puede caerse." : ""}`
      : o.estado === "obra" ? `Desembolsados US$ ${n0(o.desembolsado)} M de ${n0(o.monto)}. ${fmt(o.efEmpleo || 0, 1)} mil trabajando.`
      : o.estado === "frenada" ? "Parada hasta que mejore el clima."
      : `Exporta US$ ${n0(p.expoAnual)} M por año; ${fmt(o.efEmpleo || 0, 1)} mil puestos.${o.atrapadas > 1 ? ` Utilidades atrapadas por el cepo: US$ ${n0(o.atrapadas)} M.` : ""}`;
    const acc = o.conflicto ? `<div class="row" style="margin-top:4px">${o.conflicto.dialogo ? "" : `<button class="sec" data-invconf="${o.id}" data-modo="dialogo">Mesa de diálogo (1 casillero)</button>`}<button class="sec" data-invconf="${o.id}" data-modo="desalojo">Desalojar</button><button class="sec peligro" data-invconf="${o.id}" data-modo="suspender">Suspender el proyecto</button></div>` : "";
    return `<div class="prog eco-tarjeta ${o.estado === "operando" ? "on" : ""}"><div><b>${esc(o.nombre)}</b> ${etiquetaEstado(o)}<br><span class="small">${esc(mayus(o.origen))} · US$ ${n0(o.monto)} M${o.prov && typeof nombreProvSafe === "function" ? ` · ${esc(nombreProvSafe(o.prov))}` : ""}</span><br><span class="small muted">${esc(det)}</span>${acc}</div></div>`;
  }).join("");
  const caidas = C.caidas.slice(0, 5).map(c => `<li>Mes ${c.mes}: ${esc(c.nombre)} (${esc(c.motivo)})</li>`).join("");
  const tReal = typeof tasaReal === "function" ? tasaReal() : 0;
  const gol = `<p class="small"><b>Capitales financieros de corto plazo:</b> US$ ${n0(C.golondrina)} M adentro${Math.abs(C.flujoMes) >= 1 ? ` (${C.flujoMes > 0 ? "entraron" : "salieron"} US$ ${n0(Math.abs(C.flujoMes))} M el último mes)` : ""}. ${E.regimen === "cepo" ? "Con cepo no entran." : tReal > 8 ? `La tasa real (${fmt(tReal, 0)}% anual) los atrae; ante un susto se van de golpe.` : "La tasa real no los atrae."}</p>`;
  const tratados = Object.entries(TRATADOS_INV).filter(([, T]) => !T.eras || T.eras.includes(eraInv())).map(([k, T]) => `<button class="sec" data-invtrat="${k}" ${C.tratados[k] ? "disabled" : ""}>${C.tratados[k] ? `Tratado con ${esc(T.nombre)} vigente` : `Tratado con ${esc(T.nombre)}`}</button>`).join("");
  const mes = S.mes || 1;
  return bloque("Inversiones y capitales", `
    <div class="inv-cabeza"><div class="inv-clima"><span class="small muted">Clima de inversión</span><b class="${claseClima(clima)}">${clima}<small>/100</small></b></div>
      <div class="small"><p>Comprometido en cartas de intención: <b>US$ ${n0(rc.anunciada)} M</b> · en obra: <b>US$ ${n0(rc.obra)} M</b> · operando: <b>US$ ${n0(rc.operando)} M</b>.</p><p>Empleo que generan hoy: <b>${fmt(rc.empleo, 1)} mil</b> · exportaciones: <b>US$ ${n0(rc.expo)} M por año</b>.</p></div></div>
    <p class="small muted">Un anuncio no es plata: primero se firma una carta de intención, después la empresa toma la decisión final si el clima acompaña, la obra llega en tramos y recién operando exporta y paga impuestos. Cada paso puede demorarse o caerse.</p>
    ${barrasClima(D)}
    <p class="small" style="margin-top:6px"><b>Cómo lo ve cada sector:</b> ${sectores}</p>
    ${gol}
    <h4 style="margin-top:10px">Herramientas</h4>
    <div class="row"><button class="sec" id="bInvGira" ${mes - C.gira < 6 ? "disabled" : ""}>Gira de inversiones (1 casillero)</button><button class="sec" id="bInvAgencia" ${C.agencia ? "disabled" : ""}>${C.agencia ? "Agencia de inversiones funcionando" : "Agencia con ventanilla única (1 casillero)"}</button><button class="sec" id="bRIGI">${Inv.rigi ? "Derogar el régimen de incentivo (1 casillero)" : "Régimen de incentivo a grandes inversiones: ley (1 casillero)"}</button></div>
    <p class="small muted">Tratados bilaterales de inversión: los aprueba el Congreso, traen más ofertas de ese origen y suben la seguridad jurídica, pero habilitan demandas internacionales si cambiás las reglas.</p>
    <div class="row">${tratados}</div>
    <h4 style="margin-top:10px">Anuncios sobre la mesa</h4>${ofertas || '<p class="small muted">No hay ofertas por ahora. Llegan solas cuando el clima acompaña; la gira, la agencia, el régimen de incentivo y los tratados las multiplican.</p>'}
    ${cartera ? `<h4 style="margin-top:10px">Cartera de proyectos</h4><div class="stack">${cartera}</div>` : ""}
    ${caidas ? `<h4 style="margin-top:10px">Los que se cayeron</h4><ul class="small">${caidas}</ul>` : ""}`);
}
htmlEmpresasInversiones = (orig => function () {
  const h = orig(), i = h.indexOf('<section class="bloque"><h3>Inversiones');
  return (i >= 0 ? h.slice(0, i) : h) + htmlInversionesV2();
})(htmlEmpresasInversiones);
bindGestion = (orig => function (rerender) {
  orig(rerender);
  const q = (s, f) => document.querySelectorAll(s).forEach(f);
  const conf = typeof confirmarConPreview === "function" ? confirmarConPreview : (t, p, run) => run();
  q("[data-invdec]", b => b.onclick = () => { const id = b.dataset.invdec, modo = b.dataset.modo, o = inversiones().ofertas.find(x => x.id === id);
    conf(`${modo === "conceder" ? "Firmar" : modo === "contra" ? "Contrapropuesta" : "Compre local"}: ${o ? o.nombre : "inversión"}`, previewDecision(id, modo), () => resGestion("Inversión", decidirInversion(id, modo), rerender)); });
  q("[data-invconf]", b => b.onclick = () => resGestion("Conflicto", resolverConflictoInv(b.dataset.invconf, b.dataset.modo), rerender));
  q("[data-invtrat]", b => b.onclick = () => resGestion("Tratado de inversiones", firmarTratadoInv(b.dataset.invtrat), rerender));
  const g = document.getElementById("bInvGira"); if (g) g.onclick = () => resGestion("Gira de inversiones", giraInversiones(), rerender);
  const a = document.getElementById("bInvAgencia"); if (a) a.onclick = () => resGestion("Agencia de inversiones", crearAgencia(), rerender);
})(bindGestion);

// ---------- Provincia y municipio ----------
htmlIndustriaLocal = function () {
  if (typeof indLoc !== "function") return "";
  const L = capLoc(), mes = S.mes || 1, gob = S.cfg.objetivo === "gobernador", D = climaLocalDesglose();
  const parques = L.parques.map((p, i) => `<li>${gob ? "Polo" : "Parque"} ${i + 1}: ${mes >= p.listo ? "con lotes disponibles" : `en obra hasta el mes ${p.listo}`}</li>`).join("");
  const pideTxt = o => { const l = []; if (o.pide && o.pide !== "nada" && PIDE[o.pide]) l.push(PIDE[o.pide]); for (const k of o.pideLista || []) l.push(PIDE_LOC[k].nombre); return l.length ? l.join("; ") : "nada especial"; };
  const ofertas = L.ofertas.map(o => { enriquecerOfertaLocal(o); const c = costoAceptarLocal(o);
    return `<div class="prog eco-tarjeta"><div><b>${esc(o.nombre)}</b> <span class="tag">${o.grande ? `US$ ${n0(o.monto)} M` : `${Math.round(o.empleo * 1000)} puestos`}</span><br><span class="small">${esc(mayus(o.origen))}${o.grande ? ` · ${Math.round(o.empleo * 1000)} puestos · regalías e impuestos: ${fmt(o.rec, 2)} de caja por mes` : ` · deja ${fmt(o.rec, 2)} de caja por mes en tasas${o.exenta ? " después del primer año" : ""}`}. Vence en el mes ${o.vence}.</span><br><span class="small muted">Pide ${esc(pideTxt(o))}${c ? ` (${c} de caja)` : ""}. Trámite de ${o.tramite} ${o.tramite === 1 ? "mes" : "meses"} y obra de ${o.obra}; recién después contrata.</span>
      <div class="row" style="margin-top:4px"><button data-radsi="${o.id}">${c ? `Aceptar (${c} de caja)` : "Aceptar"}</button><button class="sec" data-radneg="${o.id}">Negociar sin conceder (${Math.round(chanceNegociarLocal(o) * 100)}%)</button><button class="sec" data-radno="${o.id}">Rechazar</button></div></div></div>`; }).join("");
  const cartera = L.cartera.map(o => `<div class="prog eco-tarjeta"><div><b>${esc(o.nombre)}</b> ${o.conflicto ? '<span class="tag inv-tag-mala">en conflicto</span>' : `<span class="tag">${o.etapa === "tramite" ? (o.grande ? "factibilidad e impacto ambiental" : "habilitación") : "en obra"} hasta el mes ${o.hasta}</span>`}<br><span class="small muted">${esc(mayus(o.origen))} · ${Math.round(o.empleo * 1000)} puestos cuando abra${o.negociada ? " · negociada: puede echarse atrás" : ""}</span>
    ${o.conflicto ? `<div class="row" style="margin-top:4px">${o.conflicto.dialogo ? "" : `<button class="sec" data-confl="${o.id}" data-modo="dialogo">Mesa de diálogo (1 casillero)</button>`}<button class="sec" data-confl="${o.id}" data-modo="desalojo">Desalojar</button><button class="sec peligro" data-confl="${o.id}" data-modo="suspender">Suspender</button></div>` : ""}</div></div>`).join("");
  const rad = L.radicadas.map(o => `<tr><td>${esc(o.nombre)}</td><td>${Math.round(o.empleo * 1000)}</td><td>${o.exenta && mes - o.desde < 12 ? "exenta" : fmt(o.rec * Math.min(1, (mes - o.desde) / 6), 2) + " por mes"}</td></tr>`).join("");
  const gest = Object.entries(GESTIONES_LOC).map(([k, G]) => { const off = (k === "ventanilla" && L.ventanilla) || (k === "infra" && L.gestiones.infra) || (k !== "ventanilla" && mes - (L.ultimaGestion[k] || -99) < 4);
    return `<button class="sec" data-gestl="${k}" ${off ? "disabled" : ""} title="${esc(G.d)}">${esc(gob ? G.gob : G.int)}</button>`; }).join("");
  const caidas = L.caidas.slice(0, 4).map(c => `<li>Mes ${c.mes}: ${esc(c.nombre)} (${esc(c.motivo)})</li>`).join("");
  return bloque(gob ? "Inversiones en la provincia" : "Inversiones en el municipio", `
    <div class="inv-cabeza"><div class="inv-clima"><span class="small muted">Clima de inversión local</span><b class="${claseClima(D.total)}">${D.total}<small>/100</small></b></div>
      <p class="small">Una empresa que acepta radicarse pasa primero por ${gob ? "la factibilidad y el impacto ambiental" : "la habilitación"}, después por la obra (con obreros que se van cuando termina) y recién al abrir contrata y paga ${gob ? "impuestos y regalías" : "tasas"}. Con mal clima se echan atrás o cierran.</p></div>
    ${barrasClima(D)}
    <h4 style="margin-top:10px">Gestiones (1 casillero cada una)</h4><div class="row">${gest}</div>
    <div class="eco-grid" style="margin-top:8px">
      <div class="campo eco-control"><label>${capFin(nombreParque())} <span class="tag">${L.parques.length}</span></label><div class="row"><button class="sec" id="fParque" ${L.parques.length >= 2 || S.ind.caja < costoParque() + 5 ? "disabled" : ""}>Construir (${costoParque()} de caja)</button></div>${parques ? `<ul class="small">${parques}</ul>` : '<p class="small muted">Necesita aprobación y un casillero. En seis meses tiene lotes con servicios.</p>'}</div>
      <div class="campo eco-control"><label>Exención para industrias nuevas <span class="tag">${L.exencion ? "vigente" : "no"}</span></label><div class="row"><button class="sec" id="fExencion">${L.exencion ? "Terminar la exención" : `Eximir de ${gob ? "ingresos brutos" : "seguridad e higiene"} un año`}</button></div><p class="small muted">Atrae más empresas, pero el primer año no dejan nada en la caja.</p></div>
    </div>
    <h4 style="margin-top:10px">Empresas y proyectos que quieren venir</h4>${ofertas || '<p class="small muted">Ninguna por ahora. Llegan más con parque, exención, buen clima y gestiones.</p>'}
    ${cartera ? `<h4 style="margin-top:10px">En trámite y en obra</h4><div class="stack">${cartera}</div>` : ""}
    ${rad ? `<h4 style="margin-top:10px">Ya funcionando</h4><table class="tally eco-tabla"><tr><th>Empresa</th><th>Puestos</th><th>Aporte</th></tr>${rad}</table>` : ""}
    ${caidas ? `<h4 style="margin-top:10px">Las que se cayeron</h4><ul class="small">${caidas}</ul>` : ""}`);
};
if (typeof bindFinanzasLocales === "function") bindFinanzasLocales = (orig => function (rerender) {
  orig(rerender);
  const q = (s, f) => document.querySelectorAll(s).forEach(f);
  q("[data-radneg]", b => b.onclick = () => resGestion("Radicación", decidirRadicacion(b.dataset.radneg, "negociar"), rerender));
  q("[data-gestl]", b => b.onclick = () => resGestion("Gestión", gestionLocal(b.dataset.gestl), rerender));
  q("[data-confl]", b => b.onclick = () => resGestion("Conflicto", resolverConflictoLocal(b.dataset.confl, b.dataset.modo), rerender));
})(bindFinanzasLocales);
