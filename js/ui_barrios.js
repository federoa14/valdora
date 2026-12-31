// =============================================================
//  VALDORA - Pantalla «Ciudad» de la intendencia
//  El mapa en 3D (js/ui_mapa3d.js) y, al lado, lo que se puede
//  hacer: barrios, reclamos, comercios, turismo, innovación,
//  equipo, concejo y promesas. Las reglas están en js/barrios.js
//  y js/comercio.js. El mapa se arma una vez y se vuelve a colgar
//  en cada pantalla, así no se pierde la vista.
// =============================================================

const VB = { sec: "barrio", sel: null, capa: "normal", noche: false, mapa: null, id: null, host: null, msg: null, visita: null, falla: false };
const SECCIONES_B = [["barrio", "Barrios", "🏘️"], ["reclamos", "Reclamos", "📋"], ["comercio", "Comercios", "🛍️"], ["turismo", "Turismo", "🏖️"], ["innova", "Innovación", "🛰️"], ["equipo", "Equipo", "👥"], ["concejo", "Concejo", "🏛️"], ["promesas", "Promesas", "🤞"]];
const CAPAS_B = [["normal", "Ciudad"], ...SERVICIOS_B.map(s => [s.id, s.corto]), ["humor", "Humor"], ["comercio", "Comercio"]];

const numB = (v, d = 0) => fmt(v, d);
// escala de rojo a azul: se distingue también con daltonismo, y cada barrio lleva el número escrito
function colorEscala(v) { const P = [[0, [.72, .16, .18]], [35, [.93, .48, .22]], [55, [.96, .84, .45]], [75, [.45, .71, .83]], [100, [.13, .40, .72]]]; v = Math.max(0, Math.min(100, v)); let i = 0; while (i < 3 && v > P[i + 1][0]) i++; const k = (v - P[i][0]) / (P[i + 1][0] - P[i][0]); return P[i][1].map((a, j) => a + (P[i + 1][1][j] - a) * k); }
const cssEscala = v => `rgb(${colorEscala(v).map(x => Math.round(x * 255)).join(",")})`;
function valorCapa(id, capa = VB.capa) { return capa === "comercio" ? climaNegocios(id) : S.bar.b[id][capa]; }
function textoValor(id, k) { const v = valorCapa(id, k); return datoExacto(id) || k === "comercio" ? String(Math.round(v)) : "≈" + Math.round(v / 10) * 10; }

// ---------- Estructura ----------
function htmlCiudad() {
  const B = barEst(); comEst();
  if (!VB.sel || !B.b[VB.sel]) VB.sel = null;
  return `<div class="ciudad">
    <div class="ciudad-mapa">
      <div id="bHueco" class="ciudad-hueco"></div>
      <div class="ciudad-capas" role="group" aria-label="Qué mostrar en el mapa">${CAPAS_B.map(([id, n]) => `<button type="button" data-capa="${id}" aria-pressed="${VB.capa === id}">${n}</button>`).join("")}</div>
      <div class="ciudad-mandos"><button type="button" data-cam="noche" aria-pressed="${VB.noche}" title="Día o noche" aria-label="Ver de noche">${VB.noche ? "☀️" : "🌙"}</button><button type="button" data-cam="mas" aria-label="Acercar">+</button><button type="button" data-cam="menos" aria-label="Alejar">−</button><button type="button" data-cam="giro" aria-label="Girar el mapa">↻</button><button type="button" data-cam="todo" title="Ver toda la ciudad" aria-label="Ver toda la ciudad">⤢</button></div>
      <div id="bLeyenda" class="ciudad-leyenda"></div>
      <div id="bFuente" class="ciudad-fuente"></div>
    </div>
    <div class="ciudad-lado">
      <div class="ciudad-sec" role="group" aria-label="Áreas">${SECCIONES_B.map(([id, n, i]) => `<button type="button" data-bsec="${id}" aria-pressed="${VB.sec === id}"><span aria-hidden="true">${i}</span>${n}${cuentaSec(id)}</button>`).join("")}</div>
      <div id="bAviso" class="ciudad-aviso" role="status" aria-live="polite"></div>
      <div id="bPanel" class="ciudad-panel"></div>
    </div></div>`;
}
function cuentaSec(id) { const B = S.bar, n = id === "reclamos" ? B.recl.length + (B.entre ? 1 : 0) : id === "promesas" && !B.prom ? 1 : 0; return n ? ` <b class="ciudad-n">${n}</b>` : ""; }

function bindCiudad() {
  const hueco = $("#bHueco"), id = S.bar.ciudad;
  document.querySelectorAll("[data-capa]").forEach(b => b.onclick = () => { VB.capa = b.dataset.capa; if (VB.capa === "luz") VB.noche = true; else if (VB.capa !== "normal") VB.noche = false; refrescarCiudad(); });
  document.querySelectorAll("[data-bsec]").forEach(b => b.onclick = () => { VB.sec = b.dataset.bsec; VB.visita = null; VB.msg = null; if (VB.sec === "comercio") { VB.capa = "comercio"; VB.noche = false; } else if (VB.capa === "comercio") VB.capa = "normal"; refrescarCiudad(); $("#bPanel").scrollTop = 0; });
  document.querySelectorAll("[data-cam]").forEach(b => b.onclick = () => { const m = VB.mapa, c = b.dataset.cam; if (c === "noche") { VB.noche = !VB.noche; refrescarCiudad(); } if (!m) return; if (c === "mas") m.zoom(.6); if (c === "menos") m.zoom(1.65); if (c === "giro") m.girar(Math.PI / 4); if (c === "todo") { VB.sel = null; m.irCiudad(); refrescarCiudad(); } });
  $("#bPanel").onclick = e => { const b = e.target.closest("[data-b]"); if (b && !b.disabled) accionCiudad(b.dataset.b.split("|")); };
  $("#bPanel").onchange = e => { if (e.target.id === "bElegir") { elegirBarrio(e.target.value || null, true); } };
  if (VB.id !== id || VB.falla) { if (VB.mapa) VB.mapa.destruir(); VB.mapa = null; VB.id = id; VB.falla = false; VB.host = document.createElement("div"); VB.host.className = "ciudad-host"; VB.sel = null; VB.host.innerHTML = `<p class="ciudad-carga">Levantando ${esc(ciudadActual().nombre)} casa por casa…</p>`;
    const host = VB.host;
    Mapa3D.cargar(id).then(C => new Promise(ok => setTimeout(() => ok(C), 30))).then(C => {
      if (VB.host !== host) return; let m = null; try { m = Mapa3D.crear(host, C, { alTocar: i => elegirBarrio(i >= 0 ? C.barrios[i].id : null) }); } catch (err) { console.error(err); }
      const c = host.querySelector(".ciudad-carga"); if (c) c.remove(); if (!m) return mapaPlano(host);
      VB.mapa = m; const f = $("#bFuente"); if (f) f.textContent = C.fuente; refrescarCiudad(); m.yaMismo(); m.irCiudad();
    }).catch(() => { if (VB.host === host) mapaPlano(host); });
  }
  hueco.append(VB.host);
  if (VB.mapa) $("#bFuente").textContent = VB.mapa.C.fuente;
  refrescarCiudad();
}
// sin WebGL 2 o sin el archivo de la ciudad: los barrios en plano, con las mismas acciones
function mapaPlano(host) {
  VB.falla = true; const G = geoCiudad();
  host.innerHTML = `<svg class="mapa ciudad-plano" viewBox="0 0 ${G.w} ${G.h}" role="group" aria-label="Barrios de ${esc(ciudadActual().nombre)}">${G.barrios.map(b => `<path class="prov" tabindex="0" role="button" data-plano="${b.id}" d="${b.path}" aria-label="${esc(b.nombre)}"><title>${esc(b.nombre)}</title></path>`).join("")}</svg>`;
  host.querySelectorAll("[data-plano]").forEach(p => { p.onclick = () => elegirBarrio(p.dataset.plano); p.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); elegirBarrio(p.dataset.plano); } }; });
  VB.mapa = null; refrescarCiudad();
}
function elegirBarrio(id, vuela) {
  VB.sel = id; VB.visita = null; VB.msg = null;
  if (id && !["comercio"].includes(VB.sec)) VB.sec = "barrio";
  if (VB.mapa && id && (vuela || VB.mapa.cam.d > 2600)) VB.mapa.irBarrio(geoCiudad().barrios.findIndex(b => b.id === id));
  refrescarCiudad(); const p = $("#bPanel"); if (p) p.scrollTop = 0;
}

// ---------- Volcar el estado al mapa ----------
function refrescarCiudad() {
  if (UI.tabLoc !== "ciudad" || !$("#bPanel")) return;
  const G = geoCiudad().barrios, B = S.bar, capa = VB.capa;
  document.querySelectorAll("[data-capa]").forEach(b => b.setAttribute("aria-pressed", b.dataset.capa === capa));
  document.querySelectorAll("[data-bsec]").forEach(b => { b.setAttribute("aria-pressed", b.dataset.bsec === VB.sec); const s = SECCIONES_B.find(x => x[0] === b.dataset.bsec); b.innerHTML = `<span aria-hidden="true">${s[2]}</span>${s[1]}${cuentaSec(s[0])}`; });
  const bn = document.querySelector('[data-cam="noche"]'); bn.setAttribute("aria-pressed", VB.noche); bn.textContent = VB.noche ? "☀️" : "🌙";
  $("#bLeyenda").innerHTML = capa === "normal" ? "" : `<b>${CAPAS_B.find(c => c[0] === capa)[1]}</b> <span>mal</span><i></i><span>bien</span>`;
  const m = VB.mapa;
  if (m) {
    m.estado(G.map(g => { const b = B.b[g.id]; return { luz: b.luz / 100, calles: b.calles / 100, agua: b.agua / 100, limpieza: b.limpieza / 100, inund: b.inund, asfalto: b.asf, color: capa === "normal" ? null : [...colorEscala(valorCapa(g.id)), capa === "luz" ? .28 : .9] }; }));
    m.noche(VB.noche); m.elegir(G.findIndex(g => g.id === VB.sel)); m.rotulos(capa === "normal" ? null : G.map(g => textoValor(g.id, capa))); m.marcas(marcasCiudad(m));
  } else if (VB.host) VB.host.querySelectorAll("[data-plano]").forEach(p => { p.style.fill = cssEscala(valorCapa(p.dataset.plano, capa === "normal" ? "humor" : capa)); p.classList.toggle("sel", p.dataset.plano === VB.sel); });
  $("#bPanel").innerHTML = (PANELES_B[VB.sec] || PANELES_B.barrio)();
  $("#bAviso").innerHTML = VB.msg ? `<p class="${VB.msg.tipo || "info"}">${esc(VB.msg.msg)}</p>` : "";
}
function marcasCiudad(m) {
  const G = geoCiudad().barrios, i = id => G.findIndex(g => g.id === id), out = [];
  const pone = (bid, calle, sem, clase, html, titulo, alTocar) => { const [x, y] = m.punto(i(bid), calle, sem); out.push({ x, y, z: 8, clase, html, titulo, alTocar }); };
  for (const r of S.bar.recl) { const F = fichaReclamo(r); pone(r.b, r.calle, r.uid, r.urg ? "urg" : "", `<span>${F.ico}</span>`, `${r.urg ? "Urgencia" : "Reclamo"}: ${F.titulo} (${F.barrio})`, () => { VB.sec = "reclamos"; VB.foco = r.uid; VB.msg = null; refrescarCiudad(); const el = $(`#recl${r.uid}`); if (el) el.scrollIntoView({ block: "nearest" }); }); }
  for (const o of S.bar.mejoras) pone(o.b, null, o.b.length * 31 + o.s.length * 7 + o.desde, "obra", "<span>🚧</span>", `En obra: ${o.nombre}, ${geoBarrio(o.b).nombre}. Termina en ${Math.max(1, o.fin - S.mes)} ${o.fin - S.mes > 1 ? "meses" : "mes"}`, () => elegirBarrio(o.b));
  for (const o of (S.obrasPub && S.obrasPub.obras) || []) if (o.barrio && o.estado !== "terminada") pone(o.barrio, null, o.uid * 13, "obra", "<span>🏗️</span>", `Obra pública: ${o.nombre}, ${Math.round(o.avance * 100)}%`, () => elegirBarrio(o.barrio));
  if (S.com.tur.fiesta === S.mes) pone(turCiudad().lugar, null, 77, "fiesta", "<span>🎉</span>", turCiudad().fiesta, () => { VB.sec = "turismo"; refrescarCiudad(); });
  return out;
}

// ---------- Piezas ----------
const botonB = (a, t, sub, cls = "", dis = false) => `<button type="button" class="opcion bopc ${cls}" data-b="${a}" ${dis ? "disabled" : ""}><b>${t}</b>${sub ? `<span class="small muted">${sub}</span>` : ""}</button>`;
const costoTxt = c => c ? `Caja −${numB(c, 1)}` : "Sin costo";
function barraServicio(bid, s) { const v = S.bar.b[bid][s.id], ex = datoExacto(bid), en = mejoraEnCurso(bid, s.id); return `<div class="bserv"><span class="bserv-n">${s.ico} ${s.nombre}</span><span class="bserv-v">${palabraNivel(v)} · ${ex ? Math.round(v) : "≈" + Math.round(v / 10) * 10}</span><div class="bserv-b"><i style="width:${ex ? v : Math.round(v / 10) * 10}%;background:${cssEscala(v)}"></i></div>${en ? `<span class="small bserv-o">🚧 ${esc(en.nombre)}: ${en.fin - S.mes > 1 ? `faltan ${en.fin - S.mes} meses` : "termina este mes"}</span>` : ""}</div>`; }
function selectorBarrio() { return `<label class="bsel">Barrio <select id="bElegir"><option value="">Toda la ciudad</option>${geoCiudad().barrios.map(g => `<option value="${g.id}" ${g.id === VB.sel ? "selected" : ""}>${esc(g.nombre)}</option>`).join("")}</select></label>`; }

const PANELES_B = {
  barrio() {
    const B = S.bar;
    if (VB.visita) return panelVisita();
    if (!VB.sel) {
      const G = geoCiudad().barrios.slice().sort((a, b) => B.b[a.id].humor - B.b[b.id].humor);
      return `${selectorBarrio()}<h3>Los que más te necesitan</h3><p class="small muted">Tocá un barrio en el mapa o en la lista. Tenés <b>${B.cuad}</b> cuadrillas y <b>${B.rec}</b> recorridas para este mes.</p>
        <div class="blista">${G.map(g => { const p = peoresServicios(g.id)[0]; return `<button type="button" data-b="ir|${g.id}"><b>${esc(g.nombre)}</b><span class="small muted">${p.ico} ${p.malo && B.b[g.id][p.id] < 45 ? p.malo : p.nombre + ": " + palabraNivel(B.b[g.id][p.id]).toLowerCase()}</span><span class="bhumor" style="border-color:${cssEscala(B.b[g.id].humor)}">Humor ${Math.round(B.b[g.id].humor)}</span></button>`; }).join("")}</div>`;
    }
    const g = geoBarrio(VB.sel), b = B.b[VB.sel], ex = datoExacto(VB.sel), vecinos = Math.round(g.pob * 10) / 10, orden = peoresServicios(VB.sel), foco = VB.serv && servB(VB.serv) ? servB(VB.serv) : orden[0], comp = B.comp.filter(c => c.b === VB.sel), rec = B.recl.filter(r => (r.bs || [r.b]).includes(VB.sel));
    return `${selectorBarrio()}<h3>${esc(g.nombre)}</h3><p class="small muted">${numB(vecinos, 1)}% de la población · ${numB(g.casas)} construcciones${g.tierra ? ` · ${Math.round(g.tierra * 100)}% de calles de tierra o ripio` : ""} · Humor <b>${Math.round(b.humor)}</b></p>
      ${b.inund > .15 ? `<p class="baviso malo">🌊 Hay calles bajo agua.</p>` : ""}
      ${rec.length ? `<p class="baviso">📋 ${rec.length === 1 ? "Un reclamo sin resolver" : rec.length + " reclamos sin resolver"}. <button type="button" class="link" data-b="sec|reclamos">Verlos</button></p>` : ""}
      ${botonB(`recorrer|${VB.sel}`, "🚶 Recorrer el barrio", B.rec ? `Escuchá a los vecinos. Quedan ${B.rec} este mes` : "Ya hiciste las recorridas del mes", "fuerte", !B.rec)}
      ${ex ? "" : `<p class="small muted">Los valores con ≈ son estimados. Recorrelo para saber cómo está de verdad.</p>`}
      ${SERVICIOS_B.map(s => barraServicio(VB.sel, s)).join("")}
      ${comp.map(c => `<p class="baviso">🤝 Prometiste ${servB(c.s).nombre.toLowerCase()} en ${c.meta} antes del mes ${c.vence}.</p>`).join("")}
      <h4>Mejorar</h4><div class="bchips" role="group" aria-label="Qué mejorar">${orden.map(s => `<button type="button" data-b="serv|${s.id}" aria-pressed="${s.id === foco.id}">${s.ico} ${s.corto}</button>`).join("")}</div>
      ${botonB(`mejorar|${VB.sel}|${foco.id}|0`, foco.chico.nombre, `${costoTxt(costoMejora(VB.sel, foco.id, false))} · este mes · usa 1 de ${B.cuad} cuadrillas`, "", !B.cuad)}
      ${botonB(`mejorar|${VB.sel}|${foco.id}|1`, foco.grande.nombre, `${costoTxt(costoMejora(VB.sel, foco.id, true))} · ${foco.grande.meses} meses · cambia el barrio`, "", !!mejoraEnCurso(VB.sel, foco.id))}
      ${botonB(`obraen|${VB.sel}`, B.obraEn === VB.sel ? "📍 La próxima obra pública va acá" : "Poner acá la próxima obra pública", "Vale para lo que adjudiques en la pestaña Obras públicas")}`;
  },
  reclamos() {
    const B = S.bar, q = preguntaEntrevista(), L = B.recl.slice().sort((a, b) => (b.urg ? 1 : 0) - (a.urg ? 1 : 0) || a.vence - b.vence);
    return `${q ? `<article class="brecl urgente"><h3>🎙️ En vivo: pregunta ${q.n} de ${q.de}</h3><p>«${esc(q.texto)}»</p><p class="small muted">Lo que sabés: ${palabraNivel(B.b[q.b][q.s]).toLowerCase()}.</p>${q.op.map(o => botonB(`entrev|${o[0]}`, o[1], "")).join("")}</article>` : ""}
      ${L.length ? "" : `<h3>Sin reclamos</h3><p class="muted">Por ahora nadie golpea la puerta. Es un buen momento para recorrer un barrio.</p>`}
      ${L.map(r => { const F = fichaReclamo(r), quedan = r.vence - S.mes; return `<article class="brecl ${r.urg ? "urgente" : ""} ${VB.foco === r.uid ? "foco" : ""}" id="recl${r.uid}"><p class="small muted">${r.urg ? "<b>Urgencia</b> · " : ""}${esc((F.barrios || [F.barrio]).join(", "))} · ${quedan > 0 ? `queda${quedan > 1 ? "n" : ""} ${quedan} mes${quedan > 1 ? "es" : ""}` : "vence este mes"} · <button type="button" class="link" data-b="ver|${r.uid}">ver en el mapa</button></p><h3>${F.ico} ${esc(F.titulo)}</h3><p>${esc(F.texto)}</p>
        ${F.op.map((o, i) => botonB(`resolver|${r.uid}|${i}`, esc(o.t), `${costoTxt(o.caja)}${o.caja > S.ind.caja ? " · no alcanza" : ""}`, "", o.caja > S.ind.caja)).join("")}
        ${r.urg || r.favor ? "" : `<button type="button" class="link" data-b="delegar|${r.uid}">Que lo resuelva ${esc(B.gab[servB(F.serv).sec].nombre)} (${SECRETARIAS_B.find(s => s.id === servB(F.serv).sec).nombre.toLowerCase()})</button>`}
        ${F.fuente ? `<p class="small muted">Inspirado en una noticia de <a href="${esc(F.fuente[2])}" target="_blank" rel="noopener">${esc(F.fuente[0])}</a>, ${esc(F.fuente[1])}. Las decisiones y lo que pasa después son del juego.</p>` : ""}</article>`; }).join("")}`;
  },
  comercio() {
    const C = S.com, tot = totalLocales(), d = tot - C.base, bid = VB.sel, c = bid && C.b[bid], cl = climaCiudad();
    return `${selectorBarrio()}<div class="bnum"><div><b>${tot}</b><span>locales (${d >= 0 ? "+" : "−"}${Math.abs(d)} desde que asumiste)</span></div><div><b>${C.hist.length ? `${C.ult.abren} / ${C.ult.cierran}` : "–"}</b><span>${C.hist.length ? "abrieron y cerraron el último mes" : "todavía no cerraste ningún mes"}</span></div><div><b>${palabraNivel(cl)}</b><span>clima de negocios (${Math.round(cl)})</span></div></div>
      ${c ? `<h3>${esc(geoBarrio(bid).nombre)}</h3><p>${RUBROS_COM.map(r => `${r.ico} ${c[r.id]} ${r.nombre.toLowerCase()}`).join(" · ")}</p><p class="small muted">Clima de negocios: ${Math.round(climaNegocios(bid))}. Pesan los impuestos, la seguridad, la luz, las calles y los clientes.</p>
        ${botonB(`feria|${bid}`, C.feria[bid] ? "Ya tiene paseo comercial" : "Armar un paseo comercial", `${costoTxt(1.5)} · veredas anchas, luces y feria`, "", !!C.feria[bid])}
        ${botonB(`control|${bid}|0`, "Mandar inspectores", "1 de agenda · entran multas, se enojan algunos")}
        ${botonB(`control|${bid}|1`, "Clausurar locales sin habilitación", "1 de agenda · cierra locales, más multas y orden")}` : `<p class="small muted">Elegí un barrio para armar un paseo comercial, mandar inspectores o clausurar locales sin habilitación.</p>`}
      <h3>Impuestos a comercios</h3><p class="small muted">Cada cambio pasa por el Concejo y usa 1 de agenda.</p>
      ${IMPUESTOS_COM.map(t => { const n = nivelImpuesto(t.id); return `<div class="bimp"><div><b>${t.nombre}</b><span class="small muted">${t.quien}</span></div><div class="bimp-c"><button type="button" class="sec" data-b="imp|${t.id}|-1" ${n <= t.min ? "disabled" : ""} aria-label="Bajar ${t.nombre}" title="${esc(n > t.min ? previewImpuestoCom(t.id, -1) : "Ya está en el mínimo")}">−</button><span>${nombreNivel(t.id)}</span><button type="button" class="sec" data-b="imp|${t.id}|1" ${n >= t.max ? "disabled" : ""} aria-label="Subir ${t.nombre}" title="${esc(n < t.max ? previewImpuestoCom(t.id, 1) : "Ya está en el máximo")}">+</button></div></div>`; }).join("")}
      <h3>Para que abran más</h3>${PROGRAMAS_COM.map(p => `<button type="button" class="opcion bopc ${C.prog[p.id] ? "sel" : ""}" data-b="prog|${p.id}" aria-pressed="${!!C.prog[p.id]}"><b>${p.ico} ${p.nombre}${C.prog[p.id] ? " · en marcha" : ""}</b><span class="small muted">${p.texto} ${p.efecto}. ${p.costo ? `Caja −${numB(p.costo, 2)} por mes` : "Sin costo"}.</span></button>`).join("")}
      <p class="small muted">Punto de partida: locales registrados en Overture Maps, no es un censo.</p>`;
  },
  turismo() {
    const T = S.com.tur, K = turCiudad(), m = mesCalendario(), mx = Math.max(...K.temp), falta = T.fiesta != null ? 10 - (S.mes - T.fiesta) : 0;
    return `<h3>${esc(K.gancho)}</h3><div class="bnum"><div><b>${numB(T.vis)} mil</b><span>visitantes este mes</span></div><div><b>${Math.round(T.ocup)}%</b><span>ocupación hotelera</span></div><div><b>${S.com.hist.length ? "+" + numB(T.dejan, 1) : "–"}</b><span>de caja dejaron el último mes</span></div></div>
      <div class="btemp" role="img" aria-label="Temporada a lo largo del año. Ahora es ${MESES_COM[m]}, temporada ${temporada(m)}">${K.temp.map((t, i) => `<div class="${i === m ? "hoy" : ""}"><i style="height:${Math.round(t / mx * 44)}px"></i><span>${MESES_COM[i][0].toUpperCase()}</span></div>`).join("")}</div>
      <p class="small muted">Es ${MESES_COM[m]}: temporada <b>${temporada(m)}</b>. Atractivos: ${Math.round(T.atr)} de 100 (${K.atr.join(", ")}). Lo que más espanta turistas es la costanera inundada, la basura y la inseguridad.</p>
      ${ACCIONES_TUR.map(a => { const en = T.obras.find(o => o.id === a.id), f = a.id === "fiesta", no = en || (f && falta > 0) || (a.id === "promo" && T.promo > 0) || (T.hecho[a.id] || 0) >= 2; return botonB(`tur|${a.id}`, `${a.ico} ${f ? K.fiesta : a.nombre}`, `${en ? `En marcha: termina en ${Math.max(1, en.fin - S.mes)} ${en.fin - S.mes > 1 ? "meses" : "mes"}` : f && falta > 0 ? `Vuelve en ${falta} meses` : a.id === "promo" && T.promo ? `Al aire: quedan ${T.promo} meses` : (T.hecho[a.id] || 0) >= 2 ? "Hecho" : `${a.texto} ${a.efecto}. ${costoTxt(a.costo)} · 1 de agenda${f ? ` · su fecha es ${K.meses.map(x => MESES_COM[x]).join(" o ")}` : ""}`}`, "", !!no); }).join("")}
      <h4>Ecotasa</h4><p class="small muted">Ahora: ${nombreNivel("eco").toLowerCase()}. Se cambia en Comercios, con los demás impuestos.</p>`;
  },
  innova() {
    const B = S.bar, sec = B.gab.innovacion, en = Object.values(B.inno).filter(x => x !== "listo").length;
    return `<h3>Área de Innovación</h3><p class="small muted">A cargo de <b>${esc(sec.nombre)}</b>. Lleva hasta dos proyectos a la vez (${en} en marcha). Con mala gestión se traban y cuestan más.</p>
      ${INNOVACION_B.map(p => { const e = B.inno[p.id]; return e === "listo" ? `<div class="bhecho"><b>${p.ico} ${p.nombre}</b><span class="small">✓ Funcionando. ${p.efecto}</span></div>` : botonB(`inno|${p.id}`, `${p.ico} ${p.nombre}`, `${e ? `En marcha: ${e.fin - S.mes > 1 ? `faltan ${e.fin - S.mes} meses` : "termina este mes"}${e.trabas ? ", con demoras" : ""}` : `${p.texto} ${p.efecto} ${costoTxt(p.costo)} · ${p.meses} meses`}`, "", !!e || en >= 2); }).join("")}`;
  },
  equipo() {
    return `<h3>Tu equipo</h3><p class="small muted">De cada secretaría depende que los servicios se mantengan. A cada persona se la conoce trabajando, o con una reunión.</p>
      ${SECRETARIAS_B.map(A => { const s = S.bar.gab[A.id]; return `<div class="bpers">${typeof retratoSVG === "function" ? retratoSVG(s.nombre, 46) : ""}<div><b>${esc(s.nombre)}</b><span class="small muted">${A.nombre}: ${A.atiende}</span>
        <span class="small">Gestión: ${s.visto ? `${palabraNivel(s.gestion).toLowerCase()} (${s.gestion})` : "todavía no se sabe"} · Honestidad: ${s.visto ? (s.honestidad < 40 ? "dudosa" : s.honestidad < 65 ? "aceptable" : "intachable") : "todavía no se sabe"}</span>
        <span class="bpers-a">${s.visto ? "" : `<button type="button" class="link" data-b="reunir|${A.id}">Reunirte (1 de agenda)</button>`}<button type="button" class="link" data-b="cambiar|${A.id}">Reemplazar</button></span></div></div>`; }).join("")}`;
  },
  concejo() {
    const B = S.bar, may = Math.floor(S.legTotal / 2) + 1, L = B.conc.slice().sort((a, b) => lealtadConcejal(b) - lealtadConcejal(a)), cerca = L.filter(c => lealtadConcejal(c) >= 55).length;
    return `<h3>Concejo Deliberante</h3><p class="small muted">Hoy ${cerca} de ${S.legTotal} concejales están cerca tuyo. Para una ordenanza hacen falta ${may}. Convencer a uno acerca un poco a todo su bloque.</p>
      ${L.map(c => { const l = lealtadConcejal(c), P = PARTIDOS[c.bloque] || { corto: c.bloque, color: "#888" }, ab = VB.conc === c.id, mio = c.bloque === S.jugador.partido; return `<div class="bconc"><button type="button" data-b="conc|${c.id}" aria-expanded="${ab}"><i style="background:${P.color}"></i><b>${esc(c.nombre)}</b><span class="small muted">${esc(P.corto)} · ${esc(geoBarrio(c.barrio).nombre)}</span><span class="small">${l >= 70 ? "A favor" : l >= 55 ? "Cerca" : l >= 38 ? "En duda" : "Lejos"} · ${Math.round(l)}</span></button>
        ${ab ? `<div class="bconc-a">${botonB(`negoc|${c.id}|obra`, "Una mejora en su barrio", `${costoTxt(0.8)} · 1 de agenda`)}${botonB(`negoc|${c.id}|cargo`, "Un cargo para un familiar", "Acerca mucho; sube el riesgo de escándalo")}${botonB(`negoc|${c.id}|favor`, "«Te debo una»", "Gratis hoy. Te lo va a cobrar")}</div>` : ""}</div>`; }).join("")}
      ${B.favores.length ? `<p class="small">📒 Debés ${B.favores.length} ${B.favores.length === 1 ? "favor" : "favores"}.</p>` : ""}`;
  },
  promesas() {
    const B = S.bar;
    if (!B.prom) { VB.prom = VB.prom || []; return `<h3>¿Qué prometiste?</h3><p class="small muted">Elegí tres. En el mes 46 el diario las revisa una por una, y se vota poco después.</p>${PROMESAS_B.map(p => `<button type="button" class="opcion bopc ${VB.prom.includes(p.id) ? "sel" : ""}" data-b="prom|${p.id}" aria-pressed="${VB.prom.includes(p.id)}"><b>${p.nombre}</b><span class="small muted">${p.meta}</span></button>`).join("")}<button type="button" data-b="firmar" ${VB.prom.length === 3 ? "" : "disabled"}>Firmar las tres (${VB.prom.length} de 3)</button>`; }
    return `<h3>Tus tres promesas</h3>${B.prom.map(p => { const P = PROMESAS_B.find(x => x.id === p.id), v = P.mide(), va = p.res != null ? p.res : P.ok(v); return `<div class="bhecho ${va ? "" : "no"}"><b>${P.nombre}</b><span class="small muted">${P.meta}</span><span class="small">${va ? "✓" : "✗"} ${p.res != null ? (va ? "Cumplida" : "Sin cumplir") : va ? "Hoy la estarías cumpliendo" : "Todavía no"} · va en ${Math.round(v)}</span></div>`; }).join("")}<p class="small muted">Se revisan en el mes 46 del mandato.</p>`;
  },
};
function panelVisita() {
  const V = VB.visita, g = geoBarrio(V.b);
  return `<h3>🚶 En ${esc(g.nombre)}</h3><p class="small muted">Caminaste unas cuadras y esto te dijeron. ¿Qué respondés a cada uno?</p>
    ${V.voces.map((v, i) => { const s = servB(v.s); return `<div class="bvoz"><div class="bpers">${typeof retratoSVG === "function" ? retratoSVG(v.quien, 46) : ""}<div><b>${esc(v.quien)}, ${v.edad}</b><span class="small muted">${s.ico} ${s.nombre}: ${Math.round(S.bar.b[V.b][v.s])}</span></div></div><blockquote>«${esc(v.dice)}»</blockquote>
      ${v.resp ? `<p class="small">${esc(v.resp)}</p>` : v.nivel === 2 ? `<div class="bchips"><button type="button" data-b="resp|${i}|escuchar">Agradecer</button></div>` : `<div class="bchips"><button type="button" data-b="resp|${i}|cuadrilla" ${S.bar.cuad ? "" : "disabled"}>Mandar cuadrilla (−${numB(costoMejora(V.b, v.s, false), 1)})</button><button type="button" data-b="resp|${i}|prometer">Prometerlo</button><button type="button" data-b="resp|${i}|escuchar">Solo escuchar</button></div>`}</div>`; }).join("")}
    ${botonB("fin", "Terminar la recorrida", "")}`;
}

// ---------- Acciones ----------
function accionCiudad([a, x, y, z]) {
  let r = null; VB.msg = null;
  const G = geoCiudad().barrios;
  switch (a) {
    case "ir": return elegirBarrio(x, true);
    case "sec": VB.sec = x; break;
    case "serv": VB.serv = x; break;
    case "ver": { const q = S.bar.recl.find(k => k.uid === +x); if (q && VB.mapa) { const p = VB.mapa.punto(G.findIndex(g => g.id === q.b), q.calle, q.uid); VB.sel = q.b; VB.foco = q.uid; VB.mapa.ir({ x: p[0], y: p[1], d: 330, p: .85 }); } break; }
    case "recorrer": r = recorrerBarrio(x); if (r.ok) { VB.visita = r; if (VB.mapa) { const p = VB.mapa.punto(G.findIndex(g => g.id === x), null, S.mes); VB.mapa.ir({ x: p[0], y: p[1], d: 170, p: .72 }, 1.8); } r = null; } break;
    case "resp": { const v = VB.visita.voces[+x]; r = responderRecorrida(VB.visita.b, v.s, y); if (r.ok) { v.resp = r.msg; r = null; } break; }
    case "fin": VB.visita = null; break;
    case "mejorar": r = mejorarBarrio(x, y, z === "1"); break;
    case "obraen": S.bar.obraEn = S.bar.obraEn === x ? null : x; break;
    case "resolver": r = resolverReclamo(+x, +y); break;
    case "delegar": r = delegarReclamo(+x); break;
    case "entrev": r = responderEntrevista(x); break;
    case "imp": r = cambiarImpuestoCom(x, +y); break;
    case "prog": r = alternarPrograma(x); break;
    case "feria": r = abrirFeria(x); break;
    case "control": r = controlarComercios(x, y === "1"); break;
    case "tur": r = accionTurismo(x); break;
    case "inno": r = lanzarInnovacion(x); break;
    case "reunir": r = reunirSecretario(x); break;
    case "cambiar": r = cambiarSecretario(x); break;
    case "conc": VB.conc = VB.conc === +x ? null : +x; break;
    case "negoc": r = negociarConcejal(+x, y); break;
    case "prom": VB.prom = VB.prom.includes(x) ? VB.prom.filter(p => p !== x) : VB.prom.length < 3 ? [...VB.prom, x] : VB.prom; break;
    case "firmar": r = elegirPromesas(VB.prom); if (r.ok) VB.prom = null; break;
  }
  if (r) VB.msg = r;
  renderEstado(); if (typeof trasRender === "function") trasRender();
  refrescarCiudad();
  if (r && r.pasos && r.pasos.length) colaEventos([{ titulo: "El Concejo votó", texto: r.msg, pasos: r.pasos, tipo: r.tipo }], () => {});
  else if (r) { const av = $("#bAviso"); if (av) av.scrollIntoView({ block: "nearest" }); }
}
