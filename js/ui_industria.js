// =============================================================
//  VALDORA - Pantallas de impuestos uno por uno, promoción por
//  industria, polos industriales y radicación de empresas
//  (Departamento de Economía y Estado; motor en js/industria.js).
//  Clases de Interfaz: .eco-grid, .eco-tarjeta, .eco-control, .eco-tabla.
// =============================================================
function htmlImpuestosNac() {
  if (typeof impuestosNac !== "function" || !S || S.fase !== "gobierno") return "";
  const N = impuestosNac();
  const fila = t => {
    const n = N.niveles[t.id] || 0, pb = n > t.min ? previewImpuesto(t.id, -1) : null, ps = n < t.max ? previewImpuesto(t.id, 1) : null;
    const lb = t.nuevo ? (n - 1 <= 0 ? "Derogar" : "Bajar") : "Bajar", ls = t.nuevo ? (n === 0 ? "Crear" : "Subir") : "Subir";
    return `<div class="campo eco-control"><label>${esc(t.nombre)} <span class="tag">${esc(t.niveles[n])}</span></label>
      <div class="row"><button class="sec" data-impn="${t.id}" data-d="-1" ${pb ? "" : "disabled"} title="${esc(pb ? pb.texto : "")}">${lb}</button><button class="sec" data-impn="${t.id}" data-d="1" ${ps ? "" : "disabled"} title="${esc(ps ? ps.texto : "")}">${ls}</button></div>
      <p class="small muted">${esc(t.desc)} Cada punto: ${fmt(t.rec, 2)} del PBI.</p></div>`;
  };
  return bloque("Impuestos uno por uno", `<p class="small muted">Cada cambio es una ley de las dos cámaras y ocupa un casillero. Subir recauda; bajar libera actividad y empleo. Revertir algo que cambiaste hace menos de un año se lee como marcha atrás. Las retenciones al agro se manejan arriba, por decreto.</p>
    <h4>Los que ya existen</h4><div class="eco-grid">${IMPUESTOS_NAC.filter(t => !t.nuevo).map(fila).join("")}</div>
    <h4 style="margin-top:10px">Impuestos nuevos</h4><div class="eco-grid">${IMPUESTOS_NAC.filter(t => t.nuevo).map(fila).join("")}
    <div class="campo eco-control"><label>Aporte de las grandes fortunas <span class="tag">${N.fortunas ? "cobrado" : "por única vez"}</span></label><div class="row"><button class="sec" id="bFortunas" ${N.fortunas ? "disabled" : ""}>Proponer la ley</button></div><p class="small muted">0,45 puntos del PBI durante seis meses. Popular; los mercados y los que tienen plata lo castigan.</p></div></div>`);
}
function htmlIndustriaNac() {
  if (typeof industria !== "function" || !S || S.fase !== "gobierno") return "";
  const In = industria(), mes = S.mes || 1;
  const promo = SECTORES_PROMO.map(P => {
    const on = In.promo[P.id], t = on ? mes - on.desde : 0, p = previewPromo(P.id, !!on);
    return `<div class="prog eco-tarjeta ${on ? "on" : ""}"><div><b>${esc(P.nombre)}</b> ${on ? `<span class="tag">promovida (${Math.min(100, Math.round(100 * t / RAMPA_PROMO))}% del efecto)</span>` : ""}<br><span class="small muted">${esc(P.desc)}</span><br><span class="small">${esc(p.texto)}</span>
      <div class="row" style="margin-top:4px">${on ? `<button class="sec peligro" data-promo="${P.id}" data-q="1">Quitar la promoción</button>` : `<button class="sec" data-promo="${P.id}">Promover (ley)</button>`}</div></div></div>`;
  }).join("");
  const polos = POLOS_NAC.map(P => {
    const pl = In.polos.find(x => x.id === P.id), p = previewPolo(P.id);
    const est = !pl ? "" : pl.estado === "obra" ? `<span class="tag">en obra (${Math.min(100, Math.round(100 * (mes - pl.desde) / P.meses))}%)</span>` : `<span class="tag">operando</span>`;
    return `<div class="prog eco-tarjeta ${pl ? "on" : ""}"><div><b>${esc(P.nombre)}</b> ${est}<br><span class="small muted">${esc(nombreProvSafe(P.prov))}</span><br><span class="small">${pl ? "" : esc(p.texto)}</span>
      ${pl ? "" : `<div class="row" style="margin-top:4px"><button class="sec" data-polo="${P.id}">Lanzar la obra</button></div>`}</div></div>`;
  }).join("");
  const at = sectoresAtrayentes(), lista = Object.keys(at);
  return bloque("Promoción por industria", `<p class="small muted">Bajarle impuestos a una industria crea empleo en dos años y trae inversiones de ese sector, pero nunca se paga sola: la mayor actividad recupera como mucho el 40% de lo que cuesta. Cada régimen es una ley y ocupa un casillero.</p><div class="stack">${promo}</div>`)
    + bloque("Polos industriales", `<p class="small muted">Obra pública en una provincia (un casillero, por decreto). Mientras se construye cuesta; inaugurado atrae empresas, empleo y le gusta al gobernador. Máximo dos en obra a la vez.${lista.length ? ` Hoy atraen inversiones de: ${lista.map(k => k.toLowerCase()).join(", ")}.` : ""}</p><div class="stack">${polos}</div>`);
}
function nombreProvSafe(id) { return typeof nombreProvId === "function" ? nombreProvId(id) : id; }
function htmlIndustriaLocal() {
  if (typeof indLoc !== "function") return "";
  const L = indLoc(), mes = S.mes || 1, gob = S.cfg.objetivo === "gobernador";
  const parques = L.parques.map((p, i) => `<li>${gob ? "Polo" : "Parque"} ${i + 1}: ${mes >= p.listo ? "con lotes disponibles" : `en obra hasta el mes ${p.listo}`}</li>`).join("");
  const ofertas = L.ofertas.map(o => `<div class="prog eco-tarjeta"><div><b>${esc(o.nombre)}</b> <span class="tag">${Math.round(o.empleo * 1000)} puestos</span><br><span class="small">Pide ${PIDE[o.pide]}${o.costo ? ` (${o.costo} de caja)` : ""}. Deja ${fmt(o.rec, 2)} de caja por mes en tasas cuando funciona${o.exenta ? ", después del primer año" : ""}. Vence en el mes ${o.vence}.</span>
    <div class="row" style="margin-top:4px"><button data-radsi="${o.id}">Aceptar</button><button class="sec" data-radno="${o.id}">Rechazar</button></div></div></div>`).join("");
  const rad = L.radicadas.map(o => `<tr><td>${esc(o.nombre)}</td><td>${Math.round(o.empleo * 1000)}</td><td>${o.exenta && mes - o.desde < 12 ? "exenta" : fmt(o.rec * Math.min(1, (mes - o.desde) / 6), 2) + " por mes"}</td></tr>`).join("");
  return bloque(gob ? "Industria en la provincia" : "Industria en el municipio", `<p class="small muted">Un ${nombreParque()} trae empresas que quieren radicarse: dan empleo y, con el tiempo, pagan tasas. La exención para industrias nuevas atrae más, pero el primer año no dejan nada.</p>
    <div class="eco-grid">
      <div class="campo eco-control"><label>${capFin(nombreParque())} <span class="tag">${L.parques.length}</span></label><div class="row"><button class="sec" id="fParque" ${L.parques.length >= 2 || S.ind.caja < costoParque() + 5 ? "disabled" : ""}>Construir (${costoParque()} de caja)</button></div>${parques ? `<ul class="small">${parques}</ul>` : '<p class="small muted">Necesita aprobación y un casillero; la obra tarda seis meses.</p>'}</div>
      <div class="campo eco-control"><label>Exención para industrias nuevas <span class="tag">${L.exencion ? "vigente" : "no"}</span></label><div class="row"><button class="sec" id="fExencion">${L.exencion ? "Terminar la exención" : `Eximir de ${gob ? "ingresos brutos" : "seguridad e higiene"} un año`}</button></div><p class="small muted">Las empresas eligen dónde radicarse según lo que les cobran.</p></div>
    </div>
    <h4 style="margin-top:10px">Empresas que quieren radicarse</h4>${ofertas || '<p class="small muted">Ninguna por ahora. Llegan más con parque, exención y buena imagen.</p>'}
    ${rad ? `<h4 style="margin-top:10px">Ya radicadas</h4><table class="tally eco-tabla"><tr><th>Empresa</th><th>Puestos</th><th>Tasas</th></tr>${rad}</table>` : ""}`);
}
// ---------- enganches ----------
if (typeof htmlHaciendaExtra === "function") htmlHaciendaExtra = (orig => function () { return orig() + htmlImpuestosNac(); })(htmlHaciendaExtra);
if (typeof htmlTabEmpresas === "function") htmlTabEmpresas = (orig => function () { return orig() + htmlIndustriaNac(); })(htmlTabEmpresas);
if (typeof htmlFinanzasLocales === "function") htmlFinanzasLocales = (orig => function () { return orig() + htmlIndustriaLocal(); })(htmlFinanzasLocales);
bindGestion = (orig => function (rerender) {
  orig(rerender);
  const q = (s, f) => document.querySelectorAll(s).forEach(f);
  const conf = typeof confirmarConPreview === "function" ? confirmarConPreview : (t, p, run) => run();
  q("[data-impn]", b => b.onclick = () => { const t = IMPUESTOS_NAC.find(x => x.id === b.dataset.impn); conf(t.nombre, previewImpuesto(t.id, +b.dataset.d), () => resGestion(t.nombre, cambiarImpuesto(t.id, +b.dataset.d), rerender)); });
  const f = document.getElementById("bFortunas"); if (f) f.onclick = () => resGestion("Aporte de las grandes fortunas", aporteFortunas(), rerender);
  q("[data-promo]", b => b.onclick = () => { const P = SECTORES_PROMO.find(x => x.id === b.dataset.promo), quitar = !!b.dataset.q; conf(`${quitar ? "Quitar" : "Promover"}: ${P.nombre}`, previewPromo(P.id, quitar), () => resGestion(P.nombre, quitar ? quitarPromo(P.id) : promoverSector(P.id), rerender)); });
  q("[data-polo]", b => b.onclick = () => { const P = POLOS_NAC.find(x => x.id === b.dataset.polo); conf(P.nombre, previewPolo(P.id), () => resGestion(P.nombre, crearPolo(P.id), rerender)); });
})(bindGestion);
if (typeof bindFinanzasLocales === "function") bindFinanzasLocales = (orig => function (rerender) {
  orig(rerender);
  const q = (s, f) => document.querySelectorAll(s).forEach(f);
  const p = document.getElementById("fParque"); if (p) p.onclick = () => resGestion("Industria", crearParqueLocal(), rerender);
  const e = document.getElementById("fExencion"); if (e) e.onclick = () => resGestion("Industria", toggleExencionLocal(), rerender);
  q("[data-radsi]", b => b.onclick = () => resGestion("Radicación", aceptarRadicacion(b.dataset.radsi), rerender));
  q("[data-radno]", b => b.onclick = () => resGestion("Radicación", rechazarRadicacion(b.dataset.radno), rerender));
})(bindFinanzasLocales);
