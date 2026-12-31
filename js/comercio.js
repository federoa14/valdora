// =============================================================
//  VALDORA - Comercios y turismo del municipio
//  (ciudades con mapa real; se apoya en js/barrios.js)
//   - comercios, gastronomía y alojamientos por barrio: abren y
//     cierran según impuestos, clientes, seguridad, luz y calles
//   - impuestos que podés subir, bajar o sacar (con ordenanza)
//   - incentivos para abrir, controles y clausuras
//   - turismo: temporada, atractivos, promoción y fiestas
//  La cantidad inicial de locales sale de Overture Maps: son los
//  registrados ahí, no un censo.
// =============================================================

const RUBROS_COM = [{ id: "com", nombre: "Comercios", ico: "🛍️" }, { id: "gas", nombre: "Bares y restaurantes", ico: "🍽️" }, { id: "hot", nombre: "Alojamientos", ico: "🛏️" }];

// rec: caja por mes y por nivel. clima: cuánto pesa en el ánimo de cada rubro. "higiene" es la tasa que ya existía en Finanzas
const IMPUESTOS_COM = [
  { id: "higiene", nombre: "Tasa de seguridad e higiene", quien: "La pagan todos los comercios sobre lo que facturan", deFinanzas: true, min: -1, max: 3, clima: { com: -7, gas: -6, hot: -5 } },
  { id: "veredas", nombre: "Mesas en la vereda y carteles", quien: "La pagan bares, restaurantes y locales con cartel", min: -1, max: 2, rec: 0.18, clima: { com: -1.5, gas: -7, hot: 0 }, niveles: { "-1": "Eliminada", 0: "Vigente", 1: "Suba", 2: "Suba fuerte" } },
  { id: "grandes", nombre: "Recargo a grandes superficies", quien: "Lo pagan hipermercados y cadenas", min: 0, max: 2, rec: 0.35, clima: { com: 2.5, gas: 0, hot: 0 }, desempleo: 0.02, niveles: { 0: "No existe", 1: "Recargo", 2: "Recargo alto" } },
  { id: "eco", nombre: "Ecotasa para turistas", quien: "La paga cada visitante por noche de alojamiento", min: 0, max: 2, rec: 0, clima: { com: 0, gas: -1, hot: -6 }, niveles: { 0: "No existe", 1: "Baja", 2: "Alta" } },
];

// programas que se prenden y se apagan. costo: caja por mes
const PROGRAMAS_COM = [
  { id: "exencion", nombre: "Dos años sin tasas para los que abren", ico: "🎟️", costo: 0.3, abre: 0.35, texto: "Todo local nuevo queda libre de tasas municipales por dos años.", efecto: "Más aperturas" },
  { id: "credito", nombre: "Créditos para emprendedores", ico: "🤝", costo: 0.35, abre: 0.25, cierra: -0.15, texto: "Préstamos chicos para equipar el local, con un tutor del municipio.", efecto: "Más aperturas y menos cierres" },
  { id: "expres", nombre: "Habilitación en 48 horas", ico: "⚡", costo: 0.12, abre: 0.2, texto: "Un solo trámite y una sola inspección. Con trámites digitales rinde el doble.", efecto: "Más aperturas" },
  { id: "compre", nombre: "Compre en la ciudad", ico: "🛒", costo: 0.22, cierra: -0.22, texto: "Descuentos con la tarjeta vecinal en comercios del barrio.", efecto: "Menos cierres" },
  { id: "tope", nombre: "Límite a nuevos hipermercados", ico: "🏬", costo: 0, cierra: -0.12, desempleo: 0.012, texto: "No se habilitan más grandes superficies. Protege al comercio chico y resigna empleo.", efecto: "Menos cierres; menos empleo de grandes cadenas" },
];

const TURISMO_CIUDAD = {
  gualeguaychu: { gancho: "Carnaval, río y termas", fiesta: "Carnaval del País", meses: [0, 1], lugar: "b10", costa: "b1", temp: [1.75, 1.8, 1.05, 0.85, 0.65, 0.6, 0.85, 0.65, 0.75, 0.95, 1, 1.15], base: 34, atr: ["Corsódromo", "Costanera y puerto", "Balnearios del río", "Termas"] },
  cdeluruguay: { gancho: "Playas del río Uruguay e historia", fiesta: "Fiesta Nacional de la Playa de Río", meses: [0, 1], lugar: "b1", costa: "b1", temp: [1.9, 1.6, 1, 0.9, 0.65, 0.6, 0.85, 0.65, 0.75, 0.95, 1, 1.15], base: 24, atr: ["Banco Pelay", "Palacio San José", "Centro histórico", "Termas"] },
  concordia: { gancho: "Termas, lago y citrus", fiesta: "Fiesta Nacional de la Citricultura", meses: [11, 0], lugar: "b0", costa: "b10", temp: [1.35, 1.25, 1, 1.05, 0.85, 0.85, 1.45, 0.95, 0.9, 1, 0.95, 1.1], base: 28, atr: ["Termas", "Castillo San Carlos", "Lago de Salto Grande", "Costanera"] },
};
const ACCIONES_TUR = [
  { id: "promo", nombre: "Campaña en Buenos Aires, Rosario y Uruguay", ico: "📣", costo: 0.9, texto: "Avisos, influencers de viajes y un puesto en la terminal.", efecto: "Más visitantes durante tres meses" },
  { id: "fiesta", nombre: "Organizar la fiesta grande", ico: "🎉", costo: 1.8, texto: "Escenario, seguridad, limpieza y transporte.", efecto: "Llena la ciudad un mes. Rinde más en su fecha" },
  { id: "playas", nombre: "Poner a punto playas y costanera", ico: "🏖️", costo: 2.4, meses: 2, sube: 9, texto: "Guardavidas, baños, sombra, luces y bajadas al río.", efecto: "Mejora los atractivos y el barrio de la costa" },
  { id: "circuito", nombre: "Circuito histórico y cultural", ico: "🏛️", costo: 1.5, meses: 3, sube: 6, texto: "Señalética, guías y museos abiertos de noche.", efecto: "Visitantes también fuera de temporada" },
  { id: "termas", nombre: "Acuerdo con termas y hoteles", ico: "♨️", costo: 1.8, meses: 3, sube: 7, texto: "Pase único, transfer y tarifas de invierno.", efecto: "Sube el invierno, que es lo más flojo" },
  { id: "calidad", nombre: "Capacitar a hoteles y restaurantes", ico: "⭐", costo: 0.8, meses: 2, sube: 4, texto: "Idiomas, atención y manejo de alimentos.", efecto: "Los que vienen vuelven y recomiendan" },
];
const MESES_COM = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

function mesCalendario(m = S.mes || 1) { if (typeof enFechaReal === "function" && enFechaReal() && S.mesesAntesDeAsumir != null) return fechaDesdeInicio(S.mesesAntesDeAsumir + m - 1).getMonth(); return (m + 10) % 12; }
function comEst() {
  if (!barEst()) return null;
  if (!S.com || S.com.ciudad !== S.bar.ciudad) {
    S.com = { ciudad: S.bar.ciudad, b: {}, imp: { veredas: 0, grandes: 0, eco: 0 }, prog: {}, feria: {}, ult: { abren: 0, cierran: 0, porB: {} }, hist: [], tur: { atr: 45, promo: 0, fiesta: null, fama: 0, obras: [], hecho: {}, vis: 0, ocup: 0, dejan: 0, invierno: 0 } };
    for (const g of geoCiudad().barrios) { const l = g.loc || [20, 4, 1]; S.com.b[g.id] = { com: Math.max(4, l[0]), gas: Math.max(1, l[1]), hot: l[2], enojo: 0 }; }
    S.com.base = totalLocales(); S.com.tur.vis = visitantesMes(); S.com.tur.ocup = ocupacionHotelera();
  }
  return S.com;
}
function totalLocales(r) { return Object.values(S.com.b).reduce((a, b) => a + (r ? b[r] : b.com + b.gas + b.hot), 0); }
function nivelImpuesto(id) { return id === "higiene" ? (finLoc().niveles.higiene || 0) : S.com.imp[id] || 0; }
function nombreNivel(id) { const t = IMPUESTOS_COM.find(x => x.id === id), n = nivelImpuesto(id); return t.deFinanzas ? NIVELES_TRIBUTO[n] : t.niveles[n]; }
const _impCom = () => IMPUESTOS_COM.reduce((a, t) => { const n = nivelImpuesto(t.id); a.com += t.clima.com * n; a.gas += t.clima.gas * n; a.hot += t.clima.hot * n; return a; }, { com: 0, gas: 0, hot: 0 });

// clima de negocios (0 a 100) de un rubro en un barrio
function climaNegocios(bid, r = "com") {
  const b = S.bar.b[bid], c = S.com.b[bid], I = S.ind, T = S.com.tur;
  const entorno = (b.seguridad * 0.4 + b.luz * 0.25 + b.limpieza * 0.15 + b.calles * 0.2 - 52) * 0.45;
  const plata = -(S.inflNacional - 3) * 2.2 - (I.desempleo - 8) * 1.4 - (I.pobreza - 35) * 0.25;
  const tur = (T.vis / Math.max(1, turCiudad().base) - 1) * (r === "hot" ? 16 : r === "gas" ? 9 : 3);
  return R.clamp(52 + entorno + plata + _impCom()[r] + tur - c.enojo - b.inund * 25 + (S.com.feria[bid] ? 6 : 0), 2, 98);
}
function climaCiudad() { let a = 0, t = 0; for (const id in S.com.b) { const n = S.com.b[id].com; a += climaNegocios(id) * n; t += n; } return a / Math.max(1, t); }

// ---------- Impuestos ----------
function previewImpuestoCom(id, d) {
  const t = IMPUESTOS_COM.find(x => x.id === id); if (t.deFinanzas) return previewTributo("higiene", d).texto;
  const caja = id === "eco" ? "más caja con cada turista" : `${d > 0 ? "+" : "−"}${fmt(t.rec, 1)} de caja por mes`;
  return `${d > 0 ? caja + "; a los que pagan no les gusta" : (id === "eco" ? "menos caja" : caja) + "; los locales respiran"}. Necesita ordenanza.`;
}
function cambiarImpuestoCom(id, d) {
  const C = comEst(), t = IMPUESTOS_COM.find(x => x.id === id); if (!C || !t) return { ok: false, msg: "Ese impuesto no existe." };
  if (t.deFinanzas) return cambiarTributo("higiene", d);
  const n = C.imp[id] + d; if (n < t.min || n > t.max) return { ok: false, tipo: "aviso", msg: d > 0 ? "Ya está en el máximo." : "Ya está en el mínimo." };
  return conCasillero(1, () => {
    const v = d > 0 ? votarLegislatura({ ideo: id === "grandes" ? 35 : 45 }, -3 * n) : votarLegislatura({ ideo: 60 }, 16);
    if (!v.aprobado) { const msg = `El Concejo Deliberante rechazó ${d > 0 ? "subir" : "bajar"} «${t.nombre}».`; log(msg, "malo"); return { ok: true, tipo: "malo", msg, pasos: [v] }; }
    C.imp[id] = n; aplicarLocal(d > 0 ? { imagen: -0.4 } : { imagen: 0.5 });
    const msg = `${t.nombre}: ${t.niveles[n].toLowerCase()}. ${d > 0 ? "Entra más plata y los que pagan ya hicieron saber su enojo." : "Entra menos plata y en la cámara de comercio brindan."}`;
    log(msg, d > 0 ? "aviso" : "bueno"); return { ok: true, tipo: d > 0 ? "aviso" : "bueno", msg, pasos: [v] };
  });
}

// ---------- Incentivos, ferias, controles y clausuras ----------
function alternarPrograma(id) {
  const C = comEst(), P = PROGRAMAS_COM.find(p => p.id === id); if (!C || !P) return { ok: false, msg: "Ese programa no existe." };
  C.prog[id] = !C.prog[id]; const msg = C.prog[id] ? `Arranca «${P.nombre}».${P.costo ? ` Cuesta ${fmt(P.costo, 2)} de caja por mes.` : ""}` : `Se termina «${P.nombre}».`;
  log(msg, "info"); return { ok: true, tipo: "info", msg };
}
function costoProgramas() { return PROGRAMAS_COM.reduce((a, p) => a + (S.com.prog[p.id] ? p.costo : 0), 0); }
function abrirFeria(bid) {
  const C = comEst(); if (!C || !C.b[bid]) return { ok: false, msg: "Ese barrio no existe." };
  if (C.feria[bid]) return { ok: false, tipo: "aviso", msg: "Ese barrio ya tiene su paseo comercial." };
  if (!pagarB(1.5)) return _sinCaja(1.5);
  C.feria[bid] = true; subirServicio(bid, "luz", 6); subirServicio(bid, "calles", 5); subirServicio(bid, "humor", 5);
  const msg = `${geoBarrio(bid).nombre} estrena paseo comercial: veredas anchas, luces y feria los sábados.`; log(msg, "bueno"); return { ok: true, tipo: "bueno", msg };
}
// control: suave = inspección con multas; duro = clausuras a los que no tienen habilitación
function controlarComercios(bid, duro) {
  const C = comEst(), c = C && C.b[bid]; if (!c) return { ok: false, msg: "Ese barrio no existe." };
  if (c.control === (S.mes || 1)) return { ok: false, tipo: "aviso", msg: "Este mes ya hubo inspectores en ese barrio." };
  return conCasillero(1, () => {
    c.control = S.mes || 1; const g = geoBarrio(bid), n = Math.max(1, Math.round((c.com + c.gas) * (duro ? 0.05 : 0.012) * (0.7 + R.rand() * 0.6))), multa = Math.round((0.4 + (c.com + c.gas) / 260) * (duro ? 0.8 : 1) * 10) / 10;
    const gas = Math.min(c.gas - 1, Math.round(n * 0.25)); c.gas -= Math.max(0, gas); c.com = Math.max(3, c.com - (n - Math.max(0, gas)));
    c.enojo = Math.min(25, c.enojo + (duro ? 9 : 4)); aplicarLocal({ caja: multa, legitimidad: duro ? 0.8 : 0.4, tension: duro ? 1 : 0.2, desempleo: n * 0.003 });
    subirServicio(bid, "salud", duro ? 6 : 3); subirServicio(bid, "seguridad", duro ? 5 : 2);
    const msg = duro ? `Clausuraste ${n} ${n === 1 ? "local" : "locales"} sin habilitación en ${g.nombre}. Entran ${fmt(multa, 1)} de caja en multas. Los que tienen los papeles en regla aplauden bajito.` : `Los inspectores recorrieron ${g.nombre}: ${fmt(multa, 1)} de caja en multas y ${n} ${n === 1 ? "local cerrado" : "locales cerrados"}.`;
    log(msg, "info"); return { ok: true, tipo: "info", msg };
  });
}

// ---------- Turismo ----------
function turCiudad() { return TURISMO_CIUDAD[S.bar.ciudad]; }
function temporada(m) { const t = turCiudad().temp[m]; return t >= 1.3 ? "alta" : t >= 0.9 ? "media" : "baja"; }
function visitantesMes() { // en miles
  const T = S.com.tur, C = turCiudad(), m = mesCalendario(), t = C.temp[m] + (t2 => t2 < 0.95 ? T.invierno * 0.25 : 0)(C.temp[m]), costa = S.bar.b[C.costa];
  const calle = ((promedioCiudad("limpieza") + promedioCiudad("seguridad") + costa.luz) / 3 - 50) / 160;
  const f = T.fiesta === (S.mes || 1) ? (C.meses.includes(m) ? 0.55 : 0.25) : 0;
  return Math.max(1, C.base * t * (0.55 + T.atr / 100) * (1 + calle + T.promo * 0.09 + T.fama / 100 + f) * (1 - costa.inund * 0.55) * (1 - nivelImpuesto("eco") * 0.04));
}
function ocupacionHotelera() { const cap = turCiudad().base * 1.95 * (totalLocales("hot") / Math.max(1, geoCiudad().barrios.reduce((a, g) => a + (g.loc ? g.loc[2] : 1), 0))); return R.clamp(S.com.tur.vis / Math.max(1, cap) * 100, 4, 100); }
function accionTurismo(id) {
  const C = comEst(), A = ACCIONES_TUR.find(a => a.id === id); if (!C || !A) return { ok: false, msg: "Esa acción no existe." };
  const T = C.tur, K = turCiudad(), mes = S.mes || 1;
  if (id === "promo" && T.promo > 0) return { ok: false, tipo: "aviso", msg: "La campaña todavía está al aire." };
  if (id === "fiesta" && T.fiesta != null && mes - T.fiesta < 10) return { ok: false, tipo: "aviso", msg: "La fiesta grande se hace una vez por año." };
  if (A.meses && (T.hecho[id] || 0) >= 2) return { ok: false, tipo: "aviso", msg: "Eso ya está hecho y funciona bien." };
  if (T.obras.some(o => o.id === id)) return { ok: false, tipo: "aviso", msg: "Ya está en marcha." };
  if (S.ind.caja < A.costo) return _sinCaja(A.costo);
  return conCasillero(1, () => {
    pagarB(A.costo); let msg;
    if (id === "promo") { T.promo = 3; msg = `Sale la campaña: «${K.gancho}». Trae visitantes por tres meses.`; }
    else if (id === "fiesta") {
      T.fiesta = mes; const enFecha = K.meses.includes(mesCalendario()), seg = promedioCiudad("seguridad"), mal = R.rand() < 0.1 + Math.max(0, 55 - seg) / 120;
      T.fama = R.clamp(T.fama + (mal ? -4 : enFecha ? 5 : 2), -15, 30); aplicarLocal(mal ? { imagen: -1.5 } : { imagen: enFecha ? 2 : 1, tension: -0.5 }); subirServicio(K.lugar, "limpieza", -6);
      msg = `${K.fiesta}: ${mal ? "vino mucha gente y la seguridad no alcanzó. Hubo corridas y la nota fue esa." : enFecha ? "la ciudad está llena y no se consigue mesa." : "salió linda, aunque fuera de fecha vino menos gente."} Quedó basura para juntar en ${geoBarrio(K.lugar).nombre}.`;
      if (typeof titular === "function") titular("Diario El Faro", mal ? `${K.fiesta}: una noche con incidentes` : `${K.fiesta}: miles de personas en la ciudad`);
    } else { T.obras.push({ id, fin: mes + A.meses }); msg = `En marcha: ${A.nombre.toLowerCase()}. Estará en ${A.meses} meses.`; }
    T.vis = visitantesMes(); log(msg, "info"); return { ok: true, tipo: "bueno", msg };
  });
}

// ---------- Mes a mes ----------
function avanzarComercioMes(ev) {
  const C = S.com, T = C.tur, mes = S.mes || 1, K = turCiudad();
  for (const o of T.obras.filter(x => x.fin <= mes)) { const A = ACCIONES_TUR.find(a => a.id === o.id); T.hecho[o.id] = (T.hecho[o.id] || 0) + 1; T.atr = Math.min(100, T.atr + A.sube); if (o.id === "termas" || o.id === "circuito") T.invierno = Math.min(2, T.invierno + 0.5); if (o.id === "playas") { subirServicio(K.costa, "luz", 10); subirServicio(K.costa, "limpieza", 10); subirServicio(K.costa, "humor", 6); } ev.push({ titulo: `Turismo: listo`, texto: `${A.nombre}. ${A.efecto}.`, tipo: "bueno" }); }
  T.obras = T.obras.filter(x => x.fin > mes);
  T.atr = Math.max(20, T.atr - 0.25); T.fama *= 0.98;
  T.vis = visitantesMes(); T.ocup = ocupacionHotelera(); T.dejan = T.vis / K.base * 0.3 + T.vis / 30 * nivelImpuesto("eco") * 0.22;
  if (T.promo > 0) T.promo--;
  // aperturas y cierres
  let abre = 0, cierra = 0; const porB = {}, P = PROGRAMAS_COM.filter(p => C.prog[p.id]);
  const mA = 1 + P.reduce((a, p) => a + (p.abre || 0) * (p.id === "expres" && S.bar.inno.tramites === "listo" ? 2 : 1), 0), mC = Math.max(0.35, 1 + P.reduce((a, p) => a + (p.cierra || 0), 0));
  const lleno = Math.pow(Math.max(0.5, totalLocales() / C.base), 1.6), azarN = x => Math.floor(x) + (R.rand() < x % 1 ? 1 : 0);
  for (const id in C.b) { const c = C.b[id]; c.enojo *= 0.75; let nb = 0;
    for (const r of RUBROS_COM) { const n = c[r.id], k = (climaNegocios(id, r.id) - 50) / 22; const a = azarN((n + 0.6) * 0.01 * Math.exp(k) * mA / lleno * (0.6 + R.rand() * 0.8)), z = Math.min(n, azarN(n * 0.01 * Math.exp(-k) * mC * (0.6 + R.rand() * 0.8))); c[r.id] = Math.max(r.id === "hot" ? 0 : 1, n + a - z); abre += a; cierra += z; nb += a - z; }
    porB[id] = nb; }
  C.ult = { abren: abre, cierran: cierra, porB };
  const tot = totalLocales(), rel = tot / C.base - 1, n = id => nivelImpuesto(id);
  // plata: impuestos nuevos, recaudación que crece o cae con los locales, turismo y programas
  C.caja = { imp: n("veredas") * 0.18 + n("grandes") * 0.35, locales: rel * 1.6, turismo: T.dejan, programas: -costoProgramas() };
  aplicarLocal({ caja: C.caja.imp + C.caja.locales + C.caja.turismo - 0.2 + C.caja.programas, desempleo: -(abre - cierra) / C.base * 7 + n("grandes") * 0.02 + (C.prog.tope ? 0.012 : 0), imagen: R.clamp((abre - cierra) / C.base * 40, -0.5, 0.5) });
  S.ind.desempleo = R.clamp(S.ind.desempleo, 2, 30); S.ind.caja = R.clamp(S.ind.caja, -50, 200);
  C.hist.push({ m: mes, n: tot, a: abre, c: cierra, v: Math.round(T.vis) }); if (C.hist.length > 60) C.hist.shift();
  const neto = abre - cierra;
  if (mes % 6 === 0) ev.push({ titulo: neto >= 0 && tot >= C.base ? "La cámara de comercio trae buenas noticias" : "La cámara de comercio está preocupada", texto: `Hay ${tot} locales; eran ${C.base} cuando asumiste. Este mes abrieron ${abre} y cerraron ${cierra}. La temporada turística está ${temporada(mesCalendario())}, con hoteles al ${Math.round(T.ocup)}%.`, tipo: tot >= C.base ? "bueno" : "aviso" });
}
finTrimestreLocal = (orig => function () {
  if (!comEst()) return orig.apply(this, arguments);
  const ev = orig.apply(this, arguments);
  if (!S.perdio && !S.terminoMandato && S.fase === "gobiernoLocal") avanzarComercioMes(ev);
  return ev;
})(finTrimestreLocal);
iniciarGobiernoLocal = (orig => function () { S.com = null; const r = orig.apply(this, arguments); comEst(); return r; })(iniciarGobiernoLocal);
