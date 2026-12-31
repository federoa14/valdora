// =============================================================
//  VALDORA - Pantallas «Provincia» (gobernación) y «País»
//  (presidencia): el mapa 3D con los límites reales y, al lado,
//  lo que se puede hacer en cada departamento o provincia.
//  Las reglas están en js/zonas.js. El mapa se arma una vez y se
//  vuelve a colgar en cada pantalla, así no se pierde la vista.
// =============================================================

const VZ = { sec: "zona", sel: null, capa: "normal", noche: false, mapa: null, id: null, host: null, msg: null, visita: null, falla: false, tema: null, foco: null };
const SECCIONES_Z = () => [["zona", esNacionZ() ? "Provincias" : "Departamentos", "🗺️"], ["sit", "Situaciones", "📋"], ["marcha", "En marcha", "🏗️"]];
const CAPAS_Z = () => [["normal", "Mapa"], ["humor", "Humor"], ...temasZ().map(t => [t.id, t.corto]), ...(esNacionZ() ? [["gob", "Gobernaciones"]] : [])];
const idMapaZ = () => esNacionZ() ? "argentina" : "entrerios";
const nombreMapaZ = () => esNacionZ() ? "la Argentina" : "Entre Ríos";
const colorPartidoZ = id => { const g = S.gobernadores && S.gobernadores[id], c = (g && PARTIDOS[g.partido] && PARTIDOS[g.partido].color) || "#999999", n = parseInt(c.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
function valorZ(id, capa) { return capa === "gob" ? (S.gobernadores[id] ? (S.gobernadores[id].relacion + 100) / 2 : 50) : S.zon.z[id][capa]; }
function textoZ(id, capa) { if (capa === "gob") { const g = S.gobernadores[id]; return g ? PARTIDOS[g.partido].corto : "–"; } const v = valorZ(id, capa); return capa === "humor" || datoZExacto(id) ? String(Math.round(v)) : "≈" + Math.round(v / 10) * 10; }

function htmlZonas() {
  const Z = zonEst(); if (!VZ.sel || !Z.z[VZ.sel]) VZ.sel = null;
  if (VZ.capa !== "normal" && !CAPAS_Z().some(c => c[0] === VZ.capa)) VZ.capa = "normal";
  return `<div class="ciudad territorio">
    <div class="ciudad-mapa">
      <div id="zHueco" class="ciudad-hueco"></div>
      <div class="ciudad-capas" role="group" aria-label="Qué mostrar en el mapa">${CAPAS_Z().map(([id, n]) => `<button type="button" data-zcapa="${id}" aria-pressed="${VZ.capa === id}">${n}</button>`).join("")}</div>
      <div class="ciudad-mandos"><button type="button" data-zcam="noche" aria-pressed="${VZ.noche}" title="Día o noche" aria-label="Ver de noche">${VZ.noche ? "☀️" : "🌙"}</button><button type="button" data-zcam="mas" aria-label="Acercar">+</button><button type="button" data-zcam="menos" aria-label="Alejar">−</button><button type="button" data-zcam="giro" data-cam="giro" aria-label="Girar el mapa">↻</button><button type="button" data-zcam="todo" title="Ver todo el mapa" aria-label="Ver todo el mapa">⤢</button></div>
      <div id="zLeyenda" class="ciudad-leyenda"></div><div id="zFuente" class="ciudad-fuente"></div>
    </div>
    <div class="ciudad-lado">
      <div class="ciudad-sec tres" role="group" aria-label="Áreas">${SECCIONES_Z().map(([id, n, i]) => `<button type="button" data-zsec="${id}" aria-pressed="${VZ.sec === id}"></button>`).join("")}</div>
      <div id="zAviso" class="ciudad-aviso" role="status" aria-live="polite"></div>
      <div id="zPanel" class="ciudad-panel"></div>
    </div></div>`;
}
function bindZonas() {
  const id = idMapaZ();
  document.querySelectorAll("[data-zcapa]").forEach(b => b.onclick = () => { VZ.capa = b.dataset.zcapa; if (VZ.capa !== "normal") VZ.noche = false; refrescarZonas(); });
  document.querySelectorAll("[data-zsec]").forEach(b => b.onclick = () => { VZ.sec = b.dataset.zsec; VZ.visita = null; VZ.msg = null; refrescarZonas(); $("#zPanel").scrollTop = 0; });
  document.querySelectorAll("[data-zcam]").forEach(b => b.onclick = () => { const m = VZ.mapa, c = b.dataset.zcam; if (c === "noche") { VZ.noche = !VZ.noche; if (VZ.noche) VZ.capa = "normal"; refrescarZonas(); } if (c === "todo") { VZ.sel = null; VZ.visita = null; refrescarZonas(); } if (!m) return; if (c === "mas") m.zoom(.6); if (c === "menos") m.zoom(1.65); if (c === "giro") m.girar(Math.PI / 4); if (c === "todo") m.irTodo(); });
  $("#zPanel").onclick = e => { const b = e.target.closest("[data-z]"); if (b && !b.disabled) accionZona(b.dataset.z.split("|")); };
  $("#zPanel").onchange = e => { if (e.target.id === "zElegir") elegirZona(e.target.value || null); };
  if (VZ.id !== id || VZ.falla) {
    if (VZ.mapa) VZ.mapa.destruir(); Object.assign(VZ, { mapa: null, id, falla: false, sel: null, visita: null, msg: null, host: document.createElement("div") }); VZ.host.className = "ciudad-host"; VZ.host.innerHTML = `<p class="ciudad-carga">Desplegando el mapa de ${nombreMapaZ()}…</p>`;
    const host = VZ.host, nombres = Object.fromEntries(PROVINCIAS.map(p => [p.id, p.id === "tdf" ? "Tierra del Fuego" : p.corto || p.nombre]));
    MapaTerritorio.cargar(id).then(T => new Promise(ok => setTimeout(() => ok(T), 30))).then(T => {
      if (VZ.host !== host) return; let m = null; try { m = MapaTerritorio.crear(host, T, { nombre: nombreMapaZ(), nombres, alTocar: i => elegirZona(i >= 0 ? T.zonas[i].id : null) }); } catch (err) { console.error(err); }
      const c = host.querySelector(".ciudad-carga"); if (c) c.remove(); if (!m) return zonasPlano(host); VZ.mapa = m; const f = $("#zFuente"); if (f) f.textContent = T.fuente; refrescarZonas();
    }).catch(() => { if (VZ.host === host) zonasPlano(host); });
  }
  $("#zHueco").append(VZ.host); if (VZ.mapa) $("#zFuente").textContent = VZ.mapa.T.fuente;
  refrescarZonas();
}
// sin WebGL 2 o sin el archivo del mapa: los mismos límites en plano, con las mismas acciones
function zonasPlano(host) {
  VZ.falla = true; const M = MAPA_META;
  host.innerHTML = `<svg class="mapa ciudad-plano" viewBox="0 0 ${M.w} ${M.h}" role="group" aria-label="Mapa de ${nombreMapaZ()}">${PROVINCIAS.map(p => (p.marcador ? `<circle class="prov" tabindex="0" role="button" data-zplano="${p.id}" cx="${p.cx}" cy="${p.cy}" r="8" aria-label="${esc(p.nombre)}">` : `<path class="prov" tabindex="0" role="button" data-zplano="${p.id}" d="${p.path}" fill-rule="evenodd" aria-label="${esc(p.nombre)}">`) + `<title>${esc(p.nombre)}</title></${p.marcador ? "circle" : "path"}>`).join("")}</svg>`;
  host.querySelectorAll("[data-zplano]").forEach(p => { p.onclick = () => elegirZona(p.dataset.zplano); p.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); elegirZona(p.dataset.zplano); } }; });
  VZ.mapa = null; refrescarZonas();
}
// al elegir una zona el mapa muestra solo esa; sin zona, vuelve a verse todo
function elegirZona(id) {
  const antes = VZ.sel; VZ.sel = id; VZ.visita = null; VZ.msg = null; if (id) VZ.sec = "zona";
  if (VZ.mapa) { if (id) VZ.mapa.irZona(VZ.mapa.zonas.findIndex(q => q.id === id)); else if (antes) VZ.mapa.irTodo(); }
  refrescarZonas(); const p = $("#zPanel"); if (p) p.scrollTop = 0;
}

function refrescarZonas() {
  if (!$("#zPanel")) return; const Z = S.zon, capa = VZ.capa;
  document.querySelectorAll("[data-zcapa]").forEach(b => b.setAttribute("aria-pressed", b.dataset.zcapa === capa));
  document.querySelectorAll("[data-zsec]").forEach(b => { const s = SECCIONES_Z().find(x => x[0] === b.dataset.zsec), n = s[0] === "sit" ? Z.sit.length : 0; b.setAttribute("aria-pressed", s[0] === VZ.sec); b.innerHTML = `<span aria-hidden="true">${s[2]}</span>${s[1]}${n ? ` <b class="ciudad-n">${n}</b>` : ""}`; });
  const bn = document.querySelector('[data-zcam="noche"]'); bn.setAttribute("aria-pressed", VZ.noche); bn.textContent = VZ.noche ? "☀️" : "🌙";
  $("#zLeyenda").innerHTML = capa === "normal" ? "" : capa === "gob" ? [...new Set(Object.values(S.gobernadores).map(g => g.partido))].map(k => `<span><b style="color:${PARTIDOS[k].color}">■</b> ${esc(PARTIDOS[k].corto)}</span>`).join("") : `<b>${CAPAS_Z().find(c => c[0] === capa)[1]}</b> <span>mal</span><i></i><span>bien</span>`;
  const m = VZ.mapa;
  if (m) {
    const L = m.zonas; m.colorear(L.map(q => capa === "gob" ? [...colorPartidoZ(q.id), .8] : capa !== "normal" ? [...colorEscala(valorZ(q.id, capa)), .82] : Z.z[q.id].agua > .15 ? [.25, .5, .68, .5] : null));
    m.rotulos(capa === "normal" ? null : L.map(q => textoZ(q.id, capa))); m.noche(VZ.noche); m.elegir(L.findIndex(q => q.id === VZ.sel)); m.marcas(marcasZonas(m));
  } else if (VZ.host) VZ.host.querySelectorAll("[data-zplano]").forEach(p => { const id = p.dataset.zplano; p.style.fill = capa === "gob" ? `rgb(${colorPartidoZ(id).map(v => Math.round(v * 255))})` : cssEscala(valorZ(id, capa === "normal" ? "humor" : capa)); p.classList.toggle("sel", id === VZ.sel); p.style.opacity = VZ.sel && id !== VZ.sel ? .15 : 1; });
  $("#zPanel").innerHTML = PANELES_Z[VZ.sec](); $("#zAviso").innerHTML = VZ.msg ? `<p class="${VZ.msg.tipo || "info"}">${esc(VZ.msg.msg)}</p>` : "";
}
const obrasZ = () => ((S.obrasPub && S.obrasPub.obras) || []).filter(o => o.zona && o.estado !== "terminada" && S.zon.z[o.zona]);
const mesesTxt = n => n > 1 ? `faltan ${n} meses` : "termina este mes";
function marcasZonas(m) {
  const out = [], i = id => m.zonas.findIndex(q => q.id === id), pone = (id, sem, clase, html, titulo, alTocar) => { const [x, y] = m.punto(i(id), sem); out.push({ x, y, clase, html, titulo, alTocar }); };
  for (const s of S.zon.sit) { const F = fichaSituacion(s); for (const z of F.zonas) pone(z, s.uid, s.urg ? "urg" : "", `<span>${F.ico}</span>`, `${s.urg ? "Urgencia" : "Situación"}: ${F.titulo} (${zonaGeo(z).nombre})`, () => { VZ.sec = "sit"; VZ.foco = s.uid; VZ.msg = null; refrescarZonas(); const el = $(`#sit${s.uid}`); if (el) el.scrollIntoView({ block: "nearest" }); }); }
  for (const p of S.zon.prog) pone(p.z, p.desde * 13 + p.t.length * 7, "obra", "<span>🚧</span>", `${p.nombre}, ${zonaGeo(p.z).nombre}: ${mesesTxt(p.fin - S.mes)}`, () => elegirZona(p.z));
  for (const o of obrasZ()) pone(o.zona, o.uid * 31, "obra", "<span>🏗️</span>", `Obra pública: ${o.nombre}, ${zonaGeo(o.zona).nombre}, ${Math.round(o.avance * 100)}%`, () => elegirZona(o.zona));
  return out;
}

// ---------- Paneles ----------
const botonZ = (a, t, sub, cls = "", dis = false) => `<button type="button" class="opcion bopc ${cls}" data-z="${a}" ${dis ? "disabled" : ""}><b>${t}</b>${sub ? `<span class="small muted">${sub}</span>` : ""}</button>`;
const selectorZ = () => `<label class="bsel">${esNacionZ() ? "Provincia" : "Departamento"} <select id="zElegir"><option value="">${esNacionZ() ? "Todo el país" : "Toda la provincia"}</option>${PROVINCIAS.slice().sort((a, b) => a.nombre.localeCompare(b.nombre)).map(p => `<option value="${p.id}" ${p.id === VZ.sel ? "selected" : ""}>${esc(p.nombre)}</option>`).join("")}</select></label>`;
function barraTema(id, t) { const v = S.zon.z[id][t.id], ex = datoZExacto(id), n = ex ? Math.round(v) : Math.round(v / 10) * 10, p = programaZ(id, t.id); return `<div class="bserv"><span class="bserv-n">${t.ico} ${t.nombre}</span><span class="bserv-v">${nivelZ(v)} · ${ex ? n : "≈" + n}</span><div class="bserv-b"><i style="width:${n}%;background:${cssEscala(v)}"></i></div>${p ? `<span class="small bserv-o">🚧 ${esc(p.nombre)}: ${mesesTxt(p.fin - S.mes)}</span>` : ""}</div>`; }
const PANELES_Z = {
  zona() {
    const Z = S.zon, nac = esNacionZ(); if (VZ.visita) return panelVisitaZ();
    if (!VZ.sel) { const L = PROVINCIAS.slice().sort((a, b) => Z.z[a.id].humor - Z.z[b.id].humor);
      return `${selectorZ()}<h3>Donde más te necesitan</h3><p class="small muted">Tocá ${nac ? "una provincia" : "un departamento"} en el mapa o en la lista. Tenés <b>${Z.eq}</b> equipos y <b>${Z.vis}</b> visitas para este mes.</p>
        <div class="blista">${L.map(p => { const t = peoresTemas(p.id)[0], z = Z.z[p.id]; return `<button type="button" data-z="ir|${p.id}"><b>${esc(p.nombre)}</b><span class="small muted">${t.ico} ${z[t.id] < 45 ? t.malo : t.nombre + ": " + nivelZ(z[t.id]).toLowerCase()}</span><span class="bhumor" style="border-color:${cssEscala(z.humor)}">Humor ${Math.round(z.humor)}</span></button>`; }).join("")}</div>`; }
    const id = VZ.sel, p = zonaGeo(id), z = Z.z[id], ex = datoZExacto(id), o = peoresTemas(id), f = (VZ.tema && temaZ(VZ.tema)) || o[0], sit = Z.sit.filter(s => fichaSituacion(s).zonas.includes(id)), g = nac && S.gobernadores[id], q = VZ.mapa && VZ.mapa.zonas.find(x => x.id === id), trato = Z.trato[id] ? 4 - (S.mes - Z.trato[id]) : 0;
    return `${selectorZ()}<p class="small"><button type="button" class="link" data-z="ir|">‹ Volver a ver ${nac ? "todo el país" : "toda la provincia"}</button></p><h3>${esc(p.nombre)}</h3><p class="small muted">${fmt(p.pob, 1)}% de la población${q ? ` · ${numB(q.km2)} km²` : ""}${nac ? ` · ${p.dip} diputados y 3 senadores` : " · 1 banca en el Senado provincial"} · Humor <b>${Math.round(z.humor)}</b></p>
      ${g ? `<p class="small">Gobierna: <i class="terr-punto" style="background:${PARTIDOS[g.partido].color}"></i> ${esc(PARTIDOS[g.partido].nombre)}. Relación: <b>${Math.round(g.relacion)}</b></p>` : ""}
      ${z.agua > .15 ? `<p class="baviso malo">🌊 Hay zonas bajo agua.</p>` : ""}${sit.length ? `<p class="baviso">📋 ${sit.length === 1 ? "Una situación espera respuesta" : sit.length + " situaciones esperan respuesta"}. <button type="button" class="link" data-z="sec|sit">Ver</button></p>` : ""}
      ${botonZ(`visitar|${id}`, "🚐 Visitar y escuchar", Z.vis ? `Hablá con la gente del lugar. Quedan ${Z.vis} este mes` : "Ya hiciste las visitas del mes", "fuerte", !Z.vis)}
      ${ex ? "" : `<p class="small muted">Los valores con ≈ son estimados. Con una visita sabés cómo está de verdad.</p>`}
      ${temasZ().map(t => barraTema(id, t)).join("")}
      ${Z.comp.filter(c => c.z === id).map(c => `<p class="baviso">🤝 Prometiste llevar ${temaZ(c.t).nombre.toLowerCase()} a ${c.meta} antes del mes ${c.vence}.</p>`).join("")}
      <h4>Mejorar</h4><div class="bchips" role="group" aria-label="Qué mejorar">${o.map(t => `<button type="button" data-z="tema|${t.id}" aria-pressed="${t.id === f.id}">${t.ico} ${t.corto}</button>`).join("")}</div>
      ${botonZ(`mejorar|${id}|${f.id}|0`, f.chico.nombre, `${textoCostoZ(costoZ(id, f.id, false))} · este mes · usa 1 de ${Z.eq} equipos`, "", !Z.eq)}
      ${botonZ(`mejorar|${id}|${f.id}|1`, f.grande.nombre, `${textoCostoZ(costoZ(id, f.id, true))} · ${f.grande.meses} meses · cambio de fondo`, "", !!programaZ(id, f.id))}
      <h4>Acordar</h4>${botonZ(`acuerdo|${id}`, nac ? "Enviar fondos a la gobernación" : "Convenio con las intendencias", trato > 0 ? `Hubo un acuerdo hace poco: el próximo, en ${trato} ${trato > 1 ? "meses" : "mes"}` : nac ? "Déficit +0,08% del PBI · mejora la relación y acerca votos en el Congreso" : `${textoCostoZ(1.5)} · mejora el humor y la relación con la Legislatura`, "", trato > 0)}
      ${botonZ(`obraen|${id}`, Z.obraEn === id ? "📍 La próxima obra pública va acá" : "Poner acá la próxima obra pública", "Vale para la próxima que adjudiques en Obras públicas")}`;
  },
  sit() {
    const L = S.zon.sit.slice().sort((a, b) => (b.urg ? 1 : 0) - (a.urg ? 1 : 0) || a.vence - b.vence);
    return (L.length ? "" : `<h3>Nada urgente</h3><p class="muted">Por ahora no hay situaciones abiertas. Es un buen momento para visitar ${esNacionZ() ? "una provincia" : "un departamento"}.</p>`) + L.map(s => { const F = fichaSituacion(s), q = s.vence - S.mes; return `<article class="brecl ${s.urg ? "urgente" : ""} ${VZ.foco === s.uid ? "foco" : ""}" id="sit${s.uid}"><p class="small muted">${s.urg ? "<b>Urgencia</b> · " : ""}${esc(F.donde)} · ${q > 0 ? "queda 1 mes" : "vence este mes"} · <button type="button" class="link" data-z="ver|${s.uid}">ver en el mapa</button></p><h3>${F.ico} ${esc(F.titulo)}</h3><p>${esc(F.texto)}</p>
      ${F.op.map((o, i) => botonZ(`resolver|${s.uid}|${i}`, esc(o.t), textoCostoZ(o.costo) + (!esNacionZ() && o.costo > S.ind.caja ? " · no alcanza" : ""), "", !esNacionZ() && o.costo > S.ind.caja)).join("")}
      ${F.fuente ? `<p class="small muted">Inspirado en una noticia de <a href="${esc(F.fuente[2])}" target="_blank" rel="noopener">${esc(F.fuente[0])}</a>, ${esc(F.fuente[1])}. Las decisiones y lo que pasa después son del juego.</p>` : ""}</article>`; }).join("");
  },
  marcha() {
    const Z = S.zon, O = obrasZ(), fila = (t, s, id) => `<div class="blista"><button type="button" data-z="ir|${id}"><b>${esc(t)}</b><span class="small muted">${esc(s)}</span></button></div>`;
    return `<h3>En marcha</h3>${Z.prog.length || O.length || Z.comp.length ? "" : `<p class="muted">Todavía no lanzaste nada. Elegí ${esNacionZ() ? "una provincia" : "un departamento"} y empezá por lo que peor está.</p>`}
      ${Z.prog.map(p => fila("🚧 " + p.nombre, `${zonaGeo(p.z).nombre} · ${mesesTxt(p.fin - S.mes)}`, p.z)).join("")}${O.map(o => fila("🏗️ " + o.nombre, `${zonaGeo(o.zona).nombre} · obra pública, ${Math.round(o.avance * 100)}%`, o.zona)).join("")}
      ${Z.comp.length ? `<h4>Compromisos</h4>${Z.comp.map(c => fila(`🤝 ${temaZ(c.t).nombre} a ${c.meta}`, `${zonaGeo(c.z).nombre} · antes del mes ${c.vence}`, c.z)).join("")}` : ""}`;
  },
};
function panelVisitaZ() {
  const V = VZ.visita; return `<h3>🚐 En ${esc(zonaGeo(V.z).nombre)}</h3><p class="small muted">Esto te dijeron. ¿Qué respondés a cada uno?</p>
    ${V.voces.map((v, i) => { const t = temaZ(v.t); return `<div class="bvoz"><div class="bpers">${typeof retratoSVG === "function" ? retratoSVG(v.quien, 46) : ""}<div><b>${esc(v.quien)}, ${v.edad}</b><span class="small muted">${t.ico} ${t.nombre}: ${Math.round(S.zon.z[V.z][v.t])}</span></div></div><blockquote>«${esc(v.dice)}»</blockquote>
      ${v.resp ? `<p class="small">${esc(v.resp)}</p>` : v.nivel === 2 ? `<div class="bchips"><button type="button" data-z="resp|${i}|escuchar">Agradecer</button></div>` : `<div class="bchips"><button type="button" data-z="resp|${i}|equipo" ${S.zon.eq ? "" : "disabled"}>Mandar un equipo</button><button type="button" data-z="resp|${i}|prometer">Prometerlo</button><button type="button" data-z="resp|${i}|escuchar">Solo escuchar</button></div>`}</div>`; }).join("")}${botonZ("fin", "Terminar la visita", "")}`;
}
function accionZona([a, x, y, z]) {
  let r = null; VZ.msg = null; const i = id => VZ.mapa ? VZ.mapa.zonas.findIndex(q => q.id === id) : -1;
  switch (a) {
    case "ir": return elegirZona(x || null);
    case "sec": VZ.sec = x; break;
    case "tema": VZ.tema = x; break;
    case "ver": { const s = S.zon.sit.find(q => q.uid === +x); if (s) { VZ.foco = s.uid; const varias = fichaSituacion(s).zonas.length > 1; VZ.sel = varias ? null : s.z; if (VZ.mapa) varias ? VZ.mapa.irTodo() : VZ.mapa.irZona(i(s.z)); } break; }
    case "visitar": r = visitarZona(x); if (r.ok) { VZ.visita = r; if (VZ.mapa) VZ.mapa.irZona(i(x)); r = null; const p = $("#zPanel"); p.scrollTop = 0; } break;
    case "resp": { const v = VZ.visita.voces[+x]; r = responderVisita(VZ.visita.z, v.t, y); if (r.ok) { v.resp = r.msg; r = null; } break; }
    case "fin": VZ.visita = null; break;
    case "mejorar": r = mejorarZona(x, y, z === "1"); break;
    case "acuerdo": r = acuerdoZona(x); break;
    case "obraen": S.zon.obraEn = S.zon.obraEn === x ? null : x; break;
    case "resolver": r = resolverSituacion(+x, +y); break;
  }
  if (r) VZ.msg = r;
  renderEstado(); if (typeof trasRender === "function") trasRender(); refrescarZonas();
  if (r) { const av = $("#zAviso"); if (av) av.scrollIntoView({ block: "nearest" }); }
}
