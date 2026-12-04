// =============================================================
//  VALDORA - Empresas del Estado, inversiones, más Hacienda y rumbo
//  (Departamento de Economía y Estado)
//  - Empresas públicas con resultado que entra o sale del Tesoro:
//    sanear, capitalizar, asociar con un privado o privatizar (ley).
//  - Inversiones: ofertas de empresas locales y extranjeras (y de la
//    petrolera estatal) que desembolsan dólares, empleo y crecimiento
//    mientras se construyen, y después exportan, pagan impuestos y
//    regalías. Llegan más con buen clima y con el régimen de incentivo.
//  - Hacienda: subsidios a la energía y el transporte, movilidad
//    jubilatoria, moratoria, plan antievasión y exenciones.
//  - Rumbo: si las decisiones apuntan para el mismo lado varios meses,
//    llega el respaldo (mercados o sindicatos, según el rumbo); los
//    volantazos se pagan con desconfianza.
//  Todas las acciones devuelven { ok, msg } y son globales.
// =============================================================

// una decisión que mueve el déficit en X puntos del PBI "de verdad" entra al motor como 0,4·X
// (el motor amplifica 2,5 veces los cambios permanentes del déficit objetivo)
const FISCAL = x => x * 0.4;
const nUSD = v => Math.round(v).toLocaleString("es-AR");
const escalaUSD = () => (S.escalaRes || 1) / 2.435; // los montos están en dólares de hoy; las eras viejas los achican

// ---------- Empresas del Estado ----------
// resultado: % del PBI por año (negativo = el Tesoro pone plata). empleo: miles. valor: US$ M por el paquete estatal.
const EMPRESAS = [
  { id: "energia", nombre: "Energía Valdora S.A. (EVSA)", sector: "Petróleo y gas", resultado: 0.12, empleo: 21, valor: 9000, part: 51, sensible: true, desc: "La petrolera de bandera: 51% del Estado. Paga dividendos y regalías; si invierte, produce y exporta más." },
  { id: "aerolinea", nombre: "Aerolíneas Valdorenses", sector: "Transporte aéreo", resultado: -0.06, empleo: 12, valor: 300, part: 100, sensible: true, desc: "Conecta el interior; pierde plata casi todos los años." },
  { id: "trenes", nombre: "Trenes Valdorenses", sector: "Ferrocarriles", resultado: -0.22, empleo: 23, valor: 200, part: 100, desc: "Trenes de pasajeros y de carga. La que más plata pide al Tesoro." },
  { id: "agua", nombre: "Aguas Valdorenses", sector: "Agua y cloacas", resultado: -0.08, empleo: 7, valor: 500, part: 90, sensible: true, desc: "Agua y cloacas del área metropolitana. Tarifas atrasadas." },
  { id: "banco", nombre: "Banco de la Nación Valdorense", sector: "Banca", resultado: 0.06, empleo: 17, valor: 4000, part: 100, sensible: true, desc: "El banco más grande del país: crédito al campo y a las pymes." },
  { id: "correo", nombre: "Correo Valdorense", sector: "Correo y logística", resultado: -0.03, empleo: 15, valor: 150, part: 100, desc: "Correo y paquetería con mucho personal." },
  { id: "carbon", nombre: "Yacimientos Carboníferos del Sur", sector: "Minería", resultado: -0.02, empleo: 2, valor: 50, part: 100, desc: "Una mina de carbón y una usina en la Patagonia que nunca dieron ganancia." },
  { id: "medios", nombre: "Radio y Televisión Pública", sector: "Medios", resultado: -0.04, empleo: 3, valor: 100, part: 100, desc: "Canal, radios y agencia de noticias del Estado." },
];
const ACCIONES_EMPRESA = {
  sanear: { nombre: "Plan de saneamiento", desc: "Tarifas y personal: achica la pérdida a lo largo de seis meses. Conflicto gremial." },
  capitalizar: { nombre: "Capitalizar", desc: "El Tesoro pone plata para que invierta: cuesta déficit hoy, mejora el servicio y, en la petrolera, la producción." },
  asociar: { nombre: "Sumar un socio privado", desc: "Vende hasta 49%: entran dólares y el socio trae gestión e inversión." },
  privatizar: { nombre: "Privatizar", desc: "Necesita ley del Congreso. Entra la venta, se termina la pérdida y el Estado pierde el control." },
};
function empresas() {
  if (!S.empresas) { S.empresas = {}; for (const e of EMPRESAS) S.empresas[e.id] = { estado: "estatal", resultado: e.resultado, empleo: e.empleo, inversion: 0, produccion: 100, plan: null, hechas: [] }; }
  return S.empresas;
}
function resultadoEmpresas() { const E = empresas(); return Object.values(E).reduce((a, x) => a + (x.estado === "privatizada" ? 0 : x.resultado), 0); }
function previewEmpresa(id, acc) {
  const C = EMPRESAS.find(e => e.id === id), st = empresas()[id]; if (!C || !st) return null;
  const v = Math.round(C.valor * escalaUSD() * (st.produccion / 100));
  switch (acc) {
    case "sanear": { const mejora = st.resultado < 0 ? -st.resultado * 0.6 : st.resultado * 0.2; return { deficit: -mejora, reservas: 0, empleo: -Math.round(st.empleo * 0.15), texto: `Mejora el resultado en ${fmt(mejora, 2)} puntos del PBI en seis meses; ${Math.round(st.empleo * 0.15)} mil puestos menos.` }; }
    case "capitalizar": return { deficit: 0.1, reservas: 0, empleo: 1, texto: id === "energia" ? "Cuesta 0,1 punto del PBI por un año; la producción sube 25% en dos años: más exportaciones, dividendos y un plan de inversión propio." : "Cuesta 0,1 punto del PBI por un año; mejora el servicio y achica un poco la pérdida." };
    case "asociar": return { deficit: st.resultado < 0 ? -(-st.resultado * 0.5) : 0, reservas: Math.round(v * 0.49 / (C.part / 100)), empleo: 0, texto: `Entran US$ ${nUSD(Math.round(v * 0.49 / (C.part / 100)))} M por el 49%. El socio cubre la mitad de la pérdida${id === "energia" ? " y acelera las inversiones" : ""}.` };
    case "privatizar": return { deficit: -Math.max(0, -st.resultado), reservas: v, empleo: -Math.round(st.empleo * 0.25), texto: `Entran US$ ${nUSD(v)} M y el Tesoro deja de cubrir pérdidas. El comprador recorta ${Math.round(st.empleo * 0.25)} mil puestos.` };
  }
  return null;
}
function accionEmpresa(id, acc) {
  const C = EMPRESAS.find(e => e.id === id), st = empresas()[id];
  if (!C || !ACCIONES_EMPRESA[acc]) return { ok: false, msg: "Acción desconocida." };
  if (st.estado === "privatizada") return { ok: false, msg: `${C.nombre} ya es privada.` };
  if (st.hechas.includes(acc)) return { ok: false, msg: `Ya hiciste "${ACCIONES_EMPRESA[acc].nombre}" en ${C.nombre}.` };
  if (acc === "asociar" && st.estado === "mixta") return { ok: false, msg: "Ya tiene un socio privado." };
  return conCasillero(1, () => {
    const p = previewEmpresa(id, acc), K = S.escalaRes || 1, mes = S.mes || 1;
    let msg;
    if (acc === "privatizar") {
      const pasos = [votarCamara("dip", { ideo: 66 })];
      if (pasos[0].aprobado) pasos.push(votarCamara("sen", { ideo: 66 }));
      if (!pasos[pasos.length - 1].aprobado) { const m = `El Congreso rechazó la privatización de ${C.nombre}.`; log(m, "malo"); registrarRumbo(0.3, 0.5, "intento de privatizar"); return { ok: true, msg: m, pasos, tipo: "malo" }; }
      st.estado = "privatizada"; S.ind.reservas += p.reservas; S.ind.deuda = Math.max(20, S.ind.deuda - p.reservas / K / (pbiUSD() * 10) * 0.5);
      aplicarEfectos({ desempleo: st.empleo * 0.25 * 0.01, tension: C.sensible ? 4 : 2, imagen: C.sensible ? -2 : 0 }, { estatales: -0.2, media: 0.1, empresarios: 0.15 });
      if (typeof moverActor === "function") { moverActor("mercados", 6); moverActor("cgt", -8); }
      registrarRumbo(1, 1.5, `privatizaste ${C.nombre}`);
      titular(C.sensible ? "Página Sur" : "Diario El Faro", C.sensible ? `Se vende ${C.nombre}: "es una entrega", dice la oposición` : `Privatización de ${C.nombre}: el Tesoro deja de pagar la cuenta`);
      msg = `Ley sancionada: se privatiza ${C.nombre}. ${p.texto}`;
      st.hechas.push(acc); cambioRegistrado(msg); log(msg, "aviso");
      return { ok: true, msg, pasos, tipo: "aviso" };
    }
    if (acc === "sanear") {
      st.plan = { tipo: "sanear", desde: mes, objetivo: st.resultado + (-p.deficit) }; st.empleo = Math.round(st.empleo * 0.85);
      aplicarEfectos({ tension: 2 }, { estatales: -0.1 }); if (typeof moverActor === "function") moverActor("cgt", -5);
      registrarRumbo(0.6, 1, `plan de saneamiento en ${C.nombre}`);
      msg = `Plan de saneamiento en ${C.nombre}: suben las tarifas y se achica la planta. ${p.texto}`;
    }
    if (acc === "capitalizar") {
      st.inversion += 1; fiscalTemporal(0.1, 12, `capitalización de ${C.nombre}`);
      st.resultado += id === "energia" ? 0 : 0.01; if (!C.sensible) aplicarEfectos({ imagen: 0.5 });
      if (id === "energia") { st.plan = { tipo: "expansion", desde: mes, meses: 24, base: st.produccion }; ofertaPropia(); }
      registrarRumbo(-0.6, 1, `capitalizaste ${C.nombre}`);
      msg = `Capitalización de ${C.nombre}. ${p.texto}`;
    }
    if (acc === "asociar") {
      st.estado = "mixta"; S.ind.reservas += p.reservas; if (st.resultado < 0) st.resultado *= 0.5;
      if (id === "energia") { st.plan = { tipo: "expansion", desde: mes, meses: 30, base: st.produccion }; ofertaPropia(); }
      if (typeof moverActor === "function") moverActor("mercados", 3);
      registrarRumbo(0.5, 1, `socio privado en ${C.nombre}`);
      msg = `${C.nombre} suma un socio privado. ${p.texto}`;
    }
    st.hechas.push(acc);
    if (typeof publicarBoletin === "function") publicarBoletin("decreto", `${ACCIONES_EMPRESA[acc].nombre}: ${C.nombre}`, ACCIONES_EMPRESA[acc].desc, { organismo: "Ministerio de Economía" });
    cambioRegistrado(msg); log(msg, "info");
    return { ok: true, msg };
  });
}
function pasoEmpresas() {
  const E = empresas(), mes = S.mes || 1, M = S.mundo;
  for (const C of EMPRESAS) {
    const st = E[C.id]; if (st.estado === "privatizada" || !st.plan) continue;
    const t = mes - st.plan.desde;
    if (st.plan.tipo === "sanear") { st.resultado += (st.plan.objetivo - st.resultado) * 0.25; if (t >= 6) st.plan = null; }
    if (st.plan && st.plan.tipo === "expansion") { st.produccion = st.plan.base * (1 + 0.25 * Math.min(1, t / st.plan.meses)); if (t >= st.plan.meses) st.plan = null; }
  }
  // la petrolera gana más con más producción y con el barril caro
  const en = E.energia; if (en.estado !== "privatizada") { const pet = M ? M.petroleo / M.base.petroleo : 1; en.resultado = 0.12 * (en.produccion / 100) * (0.6 + 0.4 * pet) * (en.estado === "mixta" ? 0.75 : 1); }
}

// ---------- Inversiones ----------
const PLANTILLAS_INV = [
  { sector: "Petróleo y gas", nombre: "Desarrollo de la cuenca no convencional", origen: "una petrolera estadounidense", monto: [3000, 9000], meses: [24, 42], empleo: 6, expo: 0.35, prov: "neuquen" },
  { sector: "Gas licuado", nombre: "Planta de gas natural licuado en la costa atlántica", origen: "un consorcio europeo", monto: [6000, 15000], meses: [36, 54], empleo: 8, expo: 0.3, prov: "rionegro" },
  { sector: "Minería", nombre: "Mina de litio en la Puna", origen: "una minera china", monto: [1000, 3500], meses: [24, 36], empleo: 3, expo: 0.4, prov: "catamarca" },
  { sector: "Minería", nombre: "Proyecto de cobre en la cordillera", origen: "una minera canadiense", monto: [2500, 7000], meses: [36, 48], empleo: 5, expo: 0.35, prov: "sanjuan" },
  { sector: "Energía", nombre: "Parque eólico en la Patagonia", origen: "una eléctrica europea", monto: [400, 1200], meses: [14, 24], empleo: 1, expo: 0.05, prov: "chubut" },
  { sector: "Infraestructura", nombre: "Oleoducto y puerto de exportación", origen: "un consorcio de petroleras", monto: [2000, 4500], meses: [24, 36], empleo: 4, expo: 0.2, prov: "rionegro" },
  { sector: "Tecnología", nombre: "Centro de datos para inteligencia artificial", origen: "una tecnológica del Norte", monto: [800, 2500], meses: [12, 24], empleo: 1.5, expo: 0.1, prov: "buenosaires" },
  { sector: "Agroindustria", nombre: "Planta de biocombustibles y molienda", origen: "una cerealera local", monto: [300, 900], meses: [12, 18], empleo: 1.5, expo: 0.25, prov: "santafe" },
  { sector: "Automotriz", nombre: "Nueva línea de camionetas para exportar", origen: "una automotriz asiática", monto: [400, 1100], meses: [12, 24], empleo: 2.5, expo: 0.3, prov: "cordoba" },
];
function inversiones() { if (!S.inversiones) S.inversiones = { ofertas: [], proyectos: [], rigi: false, seq: 0 }; return S.inversiones; }
function climaInversion() {
  const E = S.eco || eco(), R0 = rumbo();
  let c = 55 - (E.riesgo - 600) / 20 - E.brecha * 0.4 - (E.regimen === "cepo" ? 15 : 0) - (E.default ? 40 : 0)
    + (R0.premioOrden || 0) * 15 + (R0.direccion > 0 ? (R0.congruencia - 50) * 0.35 : (R0.congruencia - 50) * 0.1) + (inversiones().rigi ? 12 : 0)
    + (typeof prestamoActivo === "function" && prestamoActivo("fondo") && prestamoActivo("fondo").estado === "vigente" ? 4 : 0)
    - (S.indec && S.indec.intervenido ? 8 : 0) - Math.max(0, S.ind.tension - 50) * 0.3 - Math.max(0, S.ind.inflacion - 3) * 2;
  return Math.round(R.clamp(c, 0, 100));
}
function nuevaOferta(pl, propia) {
  const I = inversiones(), k = escalaUSD() * (I.rigi ? 1.3 : 1);
  const monto = Math.round((pl.monto[0] + R.rand() * (pl.monto[1] - pl.monto[0])) * k / 50) * 50;
  const o = { id: "inv" + (++I.seq), nombre: pl.nombre, sector: pl.sector, origen: pl.origen, monto, meses: Math.round(pl.meses[0] + R.rand() * (pl.meses[1] - pl.meses[0])), empleo: pl.empleo * monto / (pl.monto[1] * escalaUSD()), expo: pl.expo, prov: pl.prov, propia: !!propia, vence: (S.mes || 1) + 3 };
  I.ofertas.push(o); return o;
}
function ofertaPropia() {
  const st = empresas().energia;
  const o = nuevaOferta({ sector: "Petróleo y gas", nombre: "Plan de inversión de Energía Valdora en la cuenca no convencional", origen: st.estado === "mixta" ? "Energía Valdora y su socio privado" : "Energía Valdora", monto: [4000, 8000], meses: [24, 36], empleo: 5, expo: 0.4, prov: "neuquen" }, true);
  titular("Diario El Faro", `Energía Valdora anuncia inversiones por US$ ${nUSD(o.monto)} M`);
  return o;
}
function previewInversion(id) {
  const o = inversiones().ofertas.find(x => x.id === id) || inversiones().proyectos.find(x => x.id === id); if (!o) return null;
  const anual = o.monto / o.meses * 12, pbi = pbiUSD() * 1000;
  const expoAnual = o.monto * o.expo, tasa = inversiones().rigi ? 0.08 : 0.16;
  return { reservasMes: Math.round(o.monto / o.meses * 0.6), crecimiento: anual / pbi * 100 * 0.8, empleo: o.empleo, expoAnual: Math.round(expoAnual), deficit: -expoAnual * tasa / pbi * 100 - (o.propia ? 0.03 : 0),
    texto: `Mientras se construye (${o.meses} meses): entran unos US$ ${nUSD(Math.round(o.monto / o.meses * 0.6))} M por mes y suma ${fmt(anual / pbi * 100 * 0.8, 2)} puntos al crecimiento, con ${fmt(o.empleo, 1)} mil puestos. Terminada: exporta US$ ${nUSD(Math.round(expoAnual))} M por año y deja ${fmt(expoAnual * tasa / pbi * 100, 2)} puntos del PBI en impuestos y regalías.` };
}
function aceptarInversion(id) {
  const I = inversiones(), i = I.ofertas.findIndex(x => x.id === id); if (i < 0) return { ok: false, msg: "Esa oferta ya no está." };
  const o = I.ofertas.splice(i, 1)[0]; o.desde = S.mes || 1; o.desembolsado = 0; o.estado = "obra"; I.proyectos.push(o);
  registrarRumbo(0.4, 0.6, `aprobaste ${o.nombre}`);
  titular("Canal Federal Noticias", `Se firmó: ${o.nombre} (US$ ${nUSD(o.monto)} M)`);
  const msg = `Aprobaste ${o.nombre}, de ${o.origen}, por US$ ${nUSD(o.monto)} M. ${previewInversion(o.id).texto}`;
  log(msg, "bueno"); return { ok: true, msg, tipo: "bueno" };
}
function rechazarInversion(id) {
  const I = inversiones(), i = I.ofertas.findIndex(x => x.id === id); if (i < 0) return { ok: false, msg: "Esa oferta ya no está." };
  const o = I.ofertas.splice(i, 1)[0]; registrarRumbo(-0.3, 0.4, `rechazaste ${o.nombre}`);
  const msg = `Rechazaste ${o.nombre}. ${o.sector === "Minería" ? "Los ambientalistas lo celebran; el gobernador, no." : "La empresa busca otro país."}`;
  if (typeof moverGobernadores === "function" && o.sector === "Minería") moverGobernadores(-2);
  log(msg, "info"); return { ok: true, msg };
}
function toggleRIGI() {
  const I = inversiones();
  return conCasillero(1, () => {
    if (!I.rigi) {
      const v = votarCamara("dip", { ideo: 62 });
      if (!v.aprobado) { const m = "Diputados rechazó el régimen de incentivo a las grandes inversiones."; log(m, "malo"); return { ok: true, msg: m, pasos: [v], tipo: "malo" }; }
      I.rigi = true; registrarRumbo(1, 1.2, "régimen de incentivo a las grandes inversiones");
      titular("Diario El Faro", "Régimen de incentivo: estabilidad fiscal por 30 años para las grandes inversiones");
      titular("Página Sur", "Régimen de incentivo: beneficios para las multinacionales y poca obligación de comprar insumos locales");
      const m = "Ley sancionada: régimen de incentivo a las grandes inversiones. Llegan más y más grandes, pero pagan menos impuestos y regalías."; log(m, "aviso"); return { ok: true, msg: m, pasos: [v], tipo: "aviso" };
    }
    I.rigi = false; registrarRumbo(-1, 1.2, "derogaste el régimen de incentivo");
    const m = "Derogaste el régimen de incentivo por decreto. Los proyectos en obra lo conservan (derechos adquiridos), pero se frenan los anuncios."; log(m, "aviso"); return { ok: true, msg: m, tipo: "aviso" };
  });
}
function pasoInversiones(eventos) {
  const I = inversiones(), mes = S.mes || 1, K = S.escalaRes || 1, clima = climaInversion();
  I.ofertas = I.ofertas.filter(o => { if (o.vence < mes) { log(`Se cayó la oferta: ${o.nombre}. La empresa eligió otro país.`, "info"); return false; } return true; });
  if (I.ofertas.length < 3 && R.rand() < 0.08 + clima / 300 + (I.rigi ? 0.12 : 0)) {
    const o = nuevaOferta(R.pick(PLANTILLAS_INV));
    eventos.push({ titulo: "Oferta de inversión", texto: `${o.origen[0].toUpperCase() + o.origen.slice(1)} ofrece ${o.nombre.toLowerCase()} por US$ ${nUSD(o.monto)} M. Decidí en Economía antes del mes ${o.vence}.`, tipo: "bueno" });
  }
  let ef = { reservas: 0, crecimiento: 0, desempleo: 0, deficit: 0 }, regalias = 0;
  for (const o of I.proyectos) {
    const p = previewInversion(o.id);
    if (o.estado === "obra") {
      const d = o.monto / o.meses; o.desembolsado += d;
      ef.reservas += d * 0.6; ef.crecimiento += p.crecimiento * 0.6; ef.desempleo -= o.empleo * 0.002;
      // con mal clima algunas obras se frenan
      if (clima < 25 && R.rand() < 0.04) { o.estado = "frenada"; eventos.push({ titulo: "Se frena una inversión", texto: `${o.origen[0].toUpperCase() + o.origen.slice(1)} frena ${o.nombre.toLowerCase()}: "no están dadas las condiciones".`, tipo: "malo" }); }
      if (mes - o.desde >= o.meses) { o.estado = "operando"; eventos.push({ titulo: "Inauguración", texto: `Empieza a operar ${o.nombre.toLowerCase()}: exporta US$ ${nUSD(p.expoAnual)} M por año y deja impuestos y regalías.`, tipo: "bueno" }); if (o.propia) empresas().energia.produccion += 10; }
    } else if (o.estado === "frenada") { if (clima > 45 && R.rand() < 0.15) o.estado = "obra"; }
    else if (o.estado === "operando") { ef.reservas += p.expoAnual / 12; ef.deficit += p.deficit; ef.crecimiento += p.crecimiento * 0.25; regalias += p.expoAnual; }
  }
  if (regalias && typeof moverGobernadores === "function" && mes % 6 === 0) moverGobernadores(1);
  I.efMes = { reservas: ef.reservas / K, crecimiento: ef.crecimiento, desempleo: ef.desempleo, deficit: FISCAL(ef.deficit) };
}

// ---------- Hacienda: subsidios, jubilaciones e impuestos ----------
const SUBSIDIOS = {
  eliminar: { t: "Eliminar (tarifa plena)", deficit: -0.8, tarifazo: 3.5, tension: 8, imagen: -5, pobreza: 2.5, sigue: { tension: 9, imagen: -5 } },
  reducir: { t: "Reducir (segmentar por ingresos)", deficit: -0.4, tarifazo: 1.5, tension: 3, imagen: -2, pobreza: 1, sigue: { tension: 5, imagen: -3 } },
  mantener: { t: "Mantener", deficit: 0, tarifazo: 0, tension: 0, imagen: 0, pobreza: 0, sigue: {} },
  ampliar: { t: "Ampliar (congelar tarifas)", deficit: 0.5, tarifazo: -0.6, tension: -2, imagen: 2, pobreza: -0.5, sigue: { tension: -1.5, imagen: 1 } },
};
const MOVILIDAD = {
  debajo: { t: "Por debajo de la inflación", deficit: -0.6, sym: -0.4, sigue: { tension: 3, imagen: -2.5, pobreza: 0.02 } },
  inflacion: { t: "Por inflación", deficit: 0, sym: 0, sigue: {} },
  recuperar: { t: "Recuperar haberes", deficit: 0.5, sym: 0.35, sigue: { imagen: 1.5, tension: -1 } },
};
function fiscalH() { if (!S.fiscalExt) S.fiscalExt = { subsidios: "mantener", movilidad: "inflacion", temporales: [], antievasion: null, exenciones: false, moratorias: 0 }; return S.fiscalExt; }
function fiscalTemporal(pp, meses, txt) { fiscalH().temporales.push({ pp, hasta: (S.mes || 1) + meses, txt }); }
function fijarSubsidios(nivel) {
  const F = fiscalH(), N = SUBSIDIOS[nivel]; if (!N) return { ok: false, msg: "Opción desconocida." };
  if (F.subsidios === nivel) return { ok: false, msg: "Ya rige ese esquema de subsidios." };
  const A = SUBSIDIOS[F.subsidios], d = N.tarifazo - A.tarifazo; F.subsidios = nivel;
  if (S.eco) S.eco.ptPendiente = Math.max(0, S.eco.ptPendiente + d * 0.8); // suba (o congelamiento) de tarifas: pasa a precios
  aplicarEfectos({ tension: N.tension - A.tension, imagen: N.imagen - A.imagen, pobreza: N.pobreza - A.pobreza }, { media: (A.deficit - N.deficit) * -0.2, informales: (A.deficit - N.deficit) * -0.1 });
  registrarRumbo(N.deficit < A.deficit ? 1 : -1, 1, `subsidios: ${N.t.toLowerCase()}`);
  titular(N.deficit < A.deficit ? "Página Sur" : "Diario El Faro", N.deficit < A.deficit ? "Tarifazo: llegan boletas de luz y gas con aumentos de tres cifras" : "Vuelven los congelamientos de tarifas: la cuenta la paga el Tesoro");
  const msg = `Subsidios a la energía y el transporte: ${N.t}. ${d > 0 ? "Las tarifas suben y se nota en la inflación de los próximos meses." : d < 0 ? "Se congelan tarifas: baja un poco la inflación, sube el gasto." : ""}`.trim();
  log(msg, "info"); return { ok: true, msg };
}
function fijarMovilidad(nivel) {
  const F = fiscalH(), N = MOVILIDAD[nivel]; if (!N) return { ok: false, msg: "Opción desconocida." };
  if (F.movilidad === nivel) return { ok: false, msg: "Ya rige esa movilidad." };
  const A = MOVILIDAD[F.movilidad]; F.movilidad = nivel;
  aplicarEfectos({ imagen: (N.sym - A.sym) * 4, tension: (A.sym - N.sym) * 5 }, { jubilados: N.sym - A.sym });
  registrarRumbo(N.deficit < A.deficit ? 0.8 : -0.8, 1, `movilidad jubilatoria: ${N.t.toLowerCase()}`);
  titular(N.deficit < A.deficit ? "Radio Pampa" : "Canal Federal Noticias", N.deficit < A.deficit ? "Los jubilados, otra vez la variable de ajuste" : "Buena noticia para los jubilados: los haberes le ganan a la inflación");
  const msg = `Movilidad jubilatoria: ${N.t}.`; log(msg, "info"); return { ok: true, msg };
}
function accionTributaria(tipo) {
  const F = fiscalH();
  return conCasillero(1, () => {
    if (tipo === "moratoria") {
      F.moratorias++; fiscalTemporal(-0.35, 6, "moratoria y blanqueo");
      S.ind.reservas += 800 * escalaUSD();
      aplicarEfectos({ legitimidad: -1 }); registrarRumbo(0, 0, "moratoria");
      const msg = `Moratoria y blanqueo: entra recaudación extraordinaria por seis meses y algunos dólares del colchón.${F.moratorias > 1 ? " Pero es la segunda: los que pagan a tiempo se sienten estafados y se acostumbran a esperar la próxima." : ""}`;
      if (F.moratorias > 1) fiscalTemporal(0.1, 24, "cultura de la moratoria");
      log(msg, "info"); return { ok: true, msg };
    }
    if (tipo === "antievasion") {
      if (F.antievasion) return { ok: false, msg: "El plan antievasión ya está en marcha." };
      F.antievasion = S.mes || 1; registrarRumbo(0.2, 0.5, "plan antievasión");
      if (typeof moverActor === "function") moverActor("industria", -2);
      const msg = "Plan antievasión: cruces de datos, controles en rutas y en el mar (pesca ilegal) y multas. La recaudación sube de a poco durante un año, hasta medio punto del PBI.";
      log(msg, "info"); return { ok: true, msg };
    }
    if (tipo === "exenciones") {
      if (F.exenciones) return { ok: false, msg: "Ya eliminaste las exenciones." };
      const v = votarCamara("dip", { ideo: 55 }); if (!v.aprobado) { const m = "Diputados rechazó eliminar los regímenes de promoción: los gobernadores del sur cerraron filas."; log(m, "malo"); return { ok: true, msg: m, pasos: [v], tipo: "malo" }; }
      F.exenciones = true; if (typeof moverGobernadores === "function") moverGobernadores(-6);
      if (typeof moverActor === "function") moverActor("industria", -6);
      registrarRumbo(0.3, 0.8, "eliminaste exenciones impositivas");
      const msg = "Ley sancionada: se eliminan exenciones y regímenes de promoción. Recaudación permanente de 0,4 puntos del PBI; los gobernadores y la industria protegida, enojados.";
      log(msg, "aviso"); return { ok: true, msg, pasos: [v], tipo: "aviso" };
    }
    return { ok: false, msg: "Acción desconocida." };
  });
}
function deficitHaciendaExtra() {
  const F = fiscalH(), mes = S.mes || 1;
  F.temporales = F.temporales.filter(t => t.hasta >= mes);
  let pp = SUBSIDIOS[F.subsidios].deficit + MOVILIDAD[F.movilidad].deficit + F.temporales.reduce((a, t) => a + t.pp, 0);
  if (F.antievasion) pp -= 0.5 * Math.min(1, (mes - F.antievasion) / 12);
  if (F.exenciones) pp -= 0.4;
  pp -= resultadoEmpresas() - EMPRESAS.reduce((a, e) => a + e.resultado, 0); // mejoras de las empresas
  return pp;
}

// ---------- Rumbo y congruencia ----------
function rumbo() { if (!S.rumbo) S.rumbo = { historial: [], congruencia: 50, direccion: 0 }; return S.rumbo; }
// signo: +1 pro mercado / orden fiscal, −1 estatista / expansivo. peso: importancia.
function registrarRumbo(signo, peso, txt) { const R0 = rumbo(); if (!peso) return; R0.historial.push({ mes: S.mes || 1, signo: R.clamp(signo, -1, 1), peso, txt }); if (R0.historial.length > 40) R0.historial.shift(); }
function calcularRumbo() {
  const R0 = rumbo(), mes = S.mes || 1, h = R0.historial.filter(x => mes - x.mes <= 12);
  // los resultados también hablan: superávit sostenido o déficit que crece
  const I = S.ind; if (I.deficit < 0) h.push({ signo: 1, peso: 0.3 }); else if (I.deficit > 4) h.push({ signo: -1, peso: 0.3 });
  const tot = h.reduce((a, x) => a + x.peso, 0);
  const dir = tot ? h.reduce((a, x) => a + x.signo * x.peso, 0) / tot : 0;
  let cambios = 0; const firmes = h.filter(x => x.peso >= 0.8 && x.signo !== 0); for (let i = 1; i < firmes.length; i++) if (Math.sign(firmes[i].signo) !== Math.sign(firmes[i - 1].signo)) cambios++;
  const cong = R.clamp(50 + Math.abs(dir) * 50 * Math.min(1, tot / 4) - cambios * 6, 0, 100);
  R0.direccion = dir; R0.congruencia = Math.round(R0.congruencia + (cong - R0.congruencia) * 0.3); R0.cambios = cambios; R0.peso = tot;
  return R0;
}
function textoRumbo() {
  const R0 = rumbo(), c = R0.congruencia, d = R0.direccion;
  const lado = d > 0.25 ? "orden fiscal y mercado" : d < -0.25 ? "Estado presente y expansión" : "sin una dirección clara";
  return `${c >= 65 ? "Rumbo claro" : c >= 45 ? "Rumbo a medias" : "Volantazos"}: ${lado} (congruencia ${c}/100). ${c >= 65 ? (d > 0 ? "Los mercados y los inversores te creen: baja el riesgo país y llegan más ofertas." : "Los sindicatos y los movimientos sociales te respaldan; los mercados desconfían.") : c < 40 ? "Nadie sabe para dónde vas: sube el riesgo país y se frenan los anuncios." : "Sostené las decisiones unos meses para ganar respaldo."}`;
}
function efectosRumbo() {
  const R0 = calcularRumbo(), c = R0.congruencia, d = R0.direccion, E = S.eco, ef = {};
  if (c >= 60) {
    const f = (c - 60) / 40;
    ef.inflacion = -0.15 * f; // credibilidad: ancla expectativas
    // el respaldo es de los actores, no de los votantes: el humor social lo siguen marcando los bolsillos
    if (d > 0.25) { if (E) E.riesgo -= 12 * f; if (typeof moverActor === "function") { moverActor("mercados", 0.6 * f); moverActor("fmi", 0.3 * f); } }
    else if (d < -0.25) { if (typeof moverActor === "function") { moverActor("cgt", 0.6 * f); moverActor("movimientos", 0.4 * f); } ef.tension = -1 * f; }
  } else if (c < 40 && R0.peso >= 3) {
    const f = (40 - c) / 40; if (E) E.riesgo += 10 * f; ef.imagen = -0.5 * f; ef.legitimidad = -0.2 * f;
  }
  return ef;
}

// ---------- Enganches ----------
EXTRA_ECO.push(() => {
  if (!S || S.fase !== "gobierno") return {};
  const out = efectosRumbo();
  const inv = inversiones().efMes || {}, F = fiscalH();
  for (const src of [SUBSIDIOS[F.subsidios].sigue, MOVILIDAD[F.movilidad].sigue]) for (const k in src) out[k] = (out[k] || 0) + src[k];
  const saneando = Object.values(empresas()).filter(x => x.plan && x.plan.tipo === "sanear").length;
  if (saneando) { out.tension = (out.tension || 0) + saneando * 3; out.imagen = (out.imagen || 0) - saneando * 1.5; } // paros y despidos mientras dura el ajuste
  // premio al orden: varios meses con las cuentas en orden y un rumbo claro calman la calle y atraen inversión.
  // Pesa más cuanto peor arrancó el país (1983, 2001): estabilizar es la salida de la crisis.
  const R0 = rumbo(), Iind = S.ind;
  if (R0.tension0 == null) R0.tension0 = Iind.tension;
  R0.mesesOrden = Iind.deficit < 1 && R0.congruencia >= 60 && (R0.peso || 0) >= 2 ? (R0.mesesOrden || 0) + 1 : Math.max(0, (R0.mesesOrden || 0) - 2);
  if (R0.mesesOrden >= 3) {
    const crisis = R.clamp((R0.tension0 - 35) / 35, 0.25, 1), f = Math.min(1, (R0.mesesOrden - 2) / 8);
    out.tension = (out.tension || 0) - 18 * crisis * f; out.imagen = (out.imagen || 0) + 4 * crisis * f; out.crecimiento = (out.crecimiento || 0) + 1.5 * crisis * f;
    R0.premioOrden = f * crisis;
  } else R0.premioOrden = 0;
  const privatizadas = EMPRESAS.filter(C => C.sensible && empresas()[C.id].estado === "privatizada").length;
  if (privatizadas) out.imagen = (out.imagen || 0) - privatizadas * 0.8;
  for (const k in inv) out[k] = (out[k] || 0) + inv[k];
  out.deficit = (out.deficit || 0) + FISCAL(deficitHaciendaExtra());
  return out;
});
simularEconomia = (orig => function () {
  if (S && S.fase === "gobierno") { S._eventosMes = S._eventosMes || []; pasoEmpresas(); pasoInversiones(S._eventosMes); }
  return orig();
})(simularEconomia);

// las decisiones de los otros módulos también marcan rumbo
(() => {
  const marcar = (nombre, f) => { if (typeof globalThis[nombre] !== "function") return; const orig = globalThis[nombre]; globalThis[nombre] = function (...a) { const r = orig.apply(this, a); if (r && r.ok !== false && S.fase === "gobierno") f(a, r); return r; }; };
  marcar("moverImpuestos", a => registrarRumbo(a[0] > 0 ? -0.3 : 0.5, 0.8, "impuestos"));
  marcar("moverGasto", a => registrarRumbo(a[0] < 0 ? 1 : -1, 1, "gasto"));
  marcar("fijarSalariosPublicos", a => registrarRumbo(a[0] === "alta" ? -0.8 : a[0] === "baja" ? 0.8 : 0, 0.8, "salarios públicos"));
  marcar("cambiarRegimen", a => registrarRumbo(a[0] === "cepo" ? -1 : a[0] === "flotacion" || a[0] === "bandas" ? 1 : 0, 1, "régimen cambiario"));
  marcar("intervenirEstadisticas", () => registrarRumbo(-1, 1, "intervención de las estadísticas"));
  marcar("normalizarEstadisticas", () => registrarRumbo(1, 1, "normalización de las estadísticas"));
  marcar("pedirPrestamo", a => a[0] === "fondo" && registrarRumbo(1, 1, "acuerdo con el Fondo"));
  marcar("declararDefault", () => registrarRumbo(-1, 1.5, "default"));
})();
