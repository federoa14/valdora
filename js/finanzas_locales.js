// =============================================================
//  VALDORA - Finanzas de la provincia y del municipio
//  (Departamento de Economía y Estado)
//  - Tasas e impuestos propios con niveles (ABL, seguridad e higiene,
//    ingresos brutos, inmobiliario, sellos) que pasan por el Concejo
//    o la Legislatura.
//  - La plata que entra: coparticipación, recursos propios y fondos
//    extraordinarios, con el detalle del último mes y la proyección.
//  - Qué hacer con el superávit: dejarlo en la caja (la inflación
//    lo licúa), fondo anticíclico, obras, cancelar deuda o devolverlo
//    a los contribuyentes.
//  - Reclamo judicial por la coparticipación (la Corte Suprema con
//    las provincias; la Suprema Corte provincial con los municipios).
//  Los montos están en la unidad de la "caja" del juego. Los flujos
//  (copa, propios, gastos) son trimestrales: el motor los multiplica
//  por f = 1/3 cada mes (ver finTrimestreLocal en escalas.js).
// =============================================================

const TRIBUTOS_LOCALES = {
  intendente: [
    { id: "abl", nombre: "Tasa de servicios (alumbrado, barrido y limpieza)", corto: "ABL", rec: 3, imagen: -1.2, tension: 0.8, desc: "La pagan todos los vecinos con la boleta. Es la tasa que más se nota." },
    { id: "higiene", nombre: "Tasa de seguridad e higiene", corto: "Seguridad e higiene", rec: 2.5, imagen: -0.5, tension: 0.3, desempleo: 0.03, desc: "La pagan comercios e industrias sobre lo que facturan. Si es alta, los negocios se van al municipio vecino." },
    { id: "fiscal", nombre: "Cobro a morosos, multas e inspecciones", corto: "Fiscalización", rec: 1.5, imagen: -0.3, tension: 0.2, gasto: 0.5, ejecutivo: true, min: 0, max: 2, desc: "Inspectores, fotomultas y juicios de apremio. No necesita ordenanza, pero los inspectores cuestan." },
  ],
  gobernador: [
    { id: "iibb", nombre: "Ingresos brutos", corto: "Ingresos brutos", rec: 5, imagen: -0.8, tension: 0.3, desempleo: 0.05, desc: "El impuesto provincial más grande: grava la facturación de todas las empresas. Subirlo frena la actividad; bajarlo la empuja." },
    { id: "inmob", nombre: "Inmobiliario urbano y rural", corto: "Inmobiliario", rec: 3, imagen: -1, tension: 0.5, desc: "Lo pagan los dueños de casas y campos. El campo corta rutas cuando sube el rural." },
    { id: "sellos", nombre: "Sellos y automotor", corto: "Sellos y automotor", rec: 2, imagen: -0.6, tension: 0.2, desc: "Contratos, escrituras y patentes de autos." },
    { id: "fiscal", nombre: "Rentas: cobro a morosos y antievasión", corto: "Fiscalización", rec: 2, imagen: -0.3, tension: 0.2, gasto: 0.6, ejecutivo: true, min: 0, max: 2, desc: "Cruces de datos, embargos y planes de pago. No necesita ley, pero Rentas necesita gente." },
  ],
};
const NIVELES_TRIBUTO = { "-1": "Rebajada", "0": "Vigente", "1": "Suba moderada", "2": "Suba fuerte", "3": "Muy alta" };

const DESTINOS_SUPERAVIT = {
  caja: { nombre: "Dejarlo en la caja", desc: "Disponible para cualquier urgencia, pero la inflación se come lo que sobra." },
  fondo: { nombre: "Fondo anticíclico", desc: "Se invierte a resguardo de la inflación y paga los sueldos solo cuando la caja se queda sin plata." },
  obras: { nombre: "Plan de obras", desc: "Asfalto, cloacas y escuelas: mejoran los servicios y dan empleo. Se inaugura." },
  deuda: { nombre: "Cancelar deuda", desc: "Menos vencimientos e intereses para los años que vienen." },
  alivio: { nombre: "Devolverlo a los contribuyentes", desc: "Descuentos por pago puntual y bonificaciones: los vecinos lo agradecen." },
};
const COLCHONES = [40, 60, 90];

function esGobLocal() { return S && S.fase === "gobiernoLocal" && (S.cfg.objetivo === "gobernador" || S.cfg.objetivo === "intendente"); }
function tributosCargo() { return TRIBUTOS_LOCALES[S.cfg.objetivo] || []; }
function finLoc() {
  if (!S.finLoc) {
    S.finLoc = { niveles: {}, indexada: false, destino: "caja", colchon: 60, fondo: 0, obrasAcum: 0, ultimo: null, historia: [], cajaCierre: S.ind ? S.ind.caja : 100, demanda: null, copaExtra: 0 };
    for (const t of tributosCargo()) S.finLoc.niveles[t.id] = 0;
  }
  return S.finLoc;
}
function nombreConcejo() { return S.cfg.objetivo === "gobernador" ? "la Legislatura" : "el Concejo Deliberante"; }
function tipoNorma() { return S.cfg.objetivo === "gobernador" ? "ley" : "ordenanza"; }
function sumaTributos(campo) { const L = finLoc(); return tributosCargo().reduce((a, t) => a + (L.niveles[t.id] || 0) * (t[campo] || 0), 0); }

// ---------- Cambiar una tasa o un impuesto ----------
function previewTributo(id, d) {
  const t = tributosCargo().find(x => x.id === id); if (!t) return null;
  const L = finLoc(), n = (L.niveles[id] || 0) + d;
  const mes = t.rec * d / 3, img = t.imagen * d * 2.5;
  const partes = [`${mes >= 0 ? "+" : "−"}${fmt(Math.abs(mes), 1)} de caja por mes`, `imagen ${img >= 0 ? "+" : "−"}${fmt(Math.abs(img), 1)} a la larga`];
  if (t.desempleo) partes.push(d > 0 ? "frena un poco el empleo" : "empuja un poco el empleo");
  if (t.gasto) partes.push(`cuesta ${fmt(t.gasto * d / 3, 1)} por mes en personal`);
  return { nivel: n, texto: `${t.corto}: ${NIVELES_TRIBUTO[n] || n}. ${partes.join(", ")}.${t.ejecutivo ? "" : ` Necesita ${tipoNorma()} de ${nombreConcejo()}.`}` };
}
function cambiarTributo(id, d) {
  const t = tributosCargo().find(x => x.id === id); if (!t) return { ok: false, msg: "Ese tributo no existe en tu nivel de gobierno." };
  const L = finLoc(), act = L.niveles[id] || 0, n = act + d;
  if (n < (t.min != null ? t.min : -1) || n > (t.max != null ? t.max : 3)) return { ok: false, msg: d > 0 ? "Ya está en el máximo que se puede cobrar." : "Ya está en el mínimo." };
  const hacer = () => {
    let v = null;
    if (!t.ejecutivo && typeof votarLegislatura === "function") {
      // subir cuesta votos (más cuanto más alto); bajar se aprueba fácil
      v = d > 0 ? votarLegislatura({ ideo: 45 }, -4 * n) : votarLegislatura({ ideo: 62 }, 18);
      if (!v.aprobado) { const msg = `${capFin(nombreConcejo())} rechazó ${d > 0 ? "la suba" : "la baja"} de ${t.corto.toLowerCase()}.`; log(msg, "malo"); return { ok: true, msg, pasos: [v], tipo: "malo" }; }
    }
    L.niveles[id] = n;
    // el anuncio pega de entrada; el resto llega mes a mes
    aplicarLocal({ imagen: t.imagen * d * 1.5, tension: Math.max(0, t.tension * d) });
    if (d > 0 && id === "inmob") aplicarLocal({ tension: 2 });
    const msg = d > 0 ? `${t.corto}: ${NIVELES_TRIBUTO[n].toLowerCase()}. Entra más plata desde este mes; los contribuyentes protestan.`
      : `${t.corto}: ${(NIVELES_TRIBUTO[n] || "").toLowerCase()}. Entra menos plata, pero el anuncio cae bien${t.desempleo ? " y los negocios respiran" : ""}.`;
    if (typeof titular === "function" && !t.ejecutivo) titular("Diario El Faro", d > 0 ? `Aprobaron la suba de ${t.corto.toLowerCase()}: llegan boletas más caras` : `Baja ${t.corto.toLowerCase()}: alivio para ${id === "abl" || id === "inmob" ? "los vecinos" : "comercios y empresas"}`);
    log(msg, d > 0 ? "aviso" : "bueno");
    return { ok: true, msg, pasos: v ? [v] : [], tipo: d > 0 ? "aviso" : "bueno" };
  };
  return typeof conCasillero === "function" ? conCasillero(1, hacer) : hacer();
}
function capFin(s) { return s[0].toUpperCase() + s.slice(1); }

// actualización automática por inflación: la tasa deja de licuarse
function toggleIndexacion() {
  const L = finLoc();
  const hacer = () => {
    if (L.indexada) { L.indexada = false; aplicarLocal({ imagen: 1 }); const msg = "Las tasas dejan de actualizarse solas: la inflación vuelve a licuarlas."; log(msg, "info"); return { ok: true, msg, tipo: "info" }; }
    const v = typeof votarLegislatura === "function" ? votarLegislatura({ ideo: 52 }, -3) : { aprobado: true };
    if (!v.aprobado) { const msg = `${capFin(nombreConcejo())} rechazó atar las tasas a la inflación.`; log(msg, "malo"); return { ok: true, msg, pasos: [v], tipo: "malo" }; }
    L.indexada = true; aplicarLocal({ imagen: -2 });
    const msg = "Las tasas y los impuestos propios se actualizan cada mes con la inflación: la recaudación deja de licuarse. Los vecinos ven la boleta subir todos los meses.";
    log(msg, "aviso"); return { ok: true, msg, pasos: [v], tipo: "aviso" };
  };
  return typeof conCasillero === "function" ? conCasillero(1, hacer) : hacer();
}

// ---------- Superávit: destino, colchón y fondo ----------
// el fondo anticíclico conserva su valor real: se invierte ajustado por inflación
function fijarDestino(d) {
  if (!DESTINOS_SUPERAVIT[d]) return { ok: false, msg: "Destino desconocido." };
  const L = finLoc(); L.destino = d;
  const msg = `Lo que sobre por encima de ${L.colchon} de caja va a: ${DESTINOS_SUPERAVIT[d].nombre.toLowerCase()}.`;
  log(msg, "info"); return { ok: true, msg, tipo: "info" };
}
function fijarColchon(c) { const L = finLoc(); if (COLCHONES.includes(+c)) L.colchon = +c; return { ok: true, msg: `Colchón de caja: ${L.colchon}.`, tipo: "info" }; }
function moverFondo(monto) {
  const L = finLoc(), I = S.ind;
  if (monto > 0) {
    const m = Math.min(monto, Math.max(0, I.caja - 10));
    if (m <= 0) return { ok: false, msg: "No hay caja para guardar.", tipo: "aviso" };
    I.caja -= m; L.fondo += m;
    const msg = `Guardaste ${Math.round(m)} en el fondo anticíclico.`; log(msg, "info"); return { ok: true, msg, tipo: "info" };
  }
  const m = Math.min(-monto, L.fondo);
  if (m <= 0) return { ok: false, msg: "El fondo anticíclico está vacío.", tipo: "aviso" };
  L.fondo -= m; I.caja += m;
  const msg = `Sacaste ${Math.round(m)} del fondo anticíclico.`; log(msg, "info"); return { ok: true, msg, tipo: "info" };
}
function cancelarDeudaAhora(monto) {
  const I = S.ind, m = Math.min(monto, Math.max(0, I.caja - 15), I.deuda / 0.6);
  if (m <= 1) return { ok: false, msg: I.deuda <= 0 ? "No tenés deuda." : "No hay caja suficiente para cancelar deuda sin quedarte sin sueldos.", tipo: "aviso" };
  I.caja -= m; I.deuda = Math.max(0, I.deuda - m * 0.6);
  const msg = `Cancelaste deuda con ${Math.round(m)} de caja: los vencimientos bajan.`; log(msg, "bueno"); return { ok: true, msg, tipo: "bueno" };
}

// ---------- Reclamo judicial por la coparticipación ----------
function demandarCoparticipacion() {
  const L = finLoc();
  if (L.demanda) return { ok: false, msg: L.demanda.estado === "tramite" ? "La demanda ya está en trámite." : "Ya litigaste por la coparticipación en este mandato." };
  return (typeof conCasillero === "function" ? conCasillero : (c, fn) => fn())(1, () => {
    const gob = S.cfg.objetivo === "gobernador";
    L.demanda = { estado: "tramite", desde: S.mes || 1, resuelve: (S.mes || 1) + 6 + Math.floor(R.rand() * 7) };
    const sup = gob ? S.presidente : (S.gest && S.gest.gobProv) || S.presidente;
    if (sup) sup.relacion = R.clamp(sup.relacion - 20, -100, 100);
    aplicarLocal({ imagen: 2 });
    const msg = gob ? "Demandaste a la Nación ante la Corte Suprema por la coparticipación retenida. La Casa Rosada no te lo perdona; el fallo puede tardar meses."
      : "Demandaste a la provincia ante la Suprema Corte provincial por los giros de coparticipación. El gobernador toma nota; el fallo puede tardar meses.";
    if (typeof titular === "function") titular("Diario El Faro", gob ? "La provincia lleva a la Nación a la Corte por la coparticipación" : "El municipio demanda a la provincia por la coparticipación");
    log(msg, "aviso"); return { ok: true, msg, tipo: "aviso" };
  });
}

// ---------- Paso mensual (lo llama finTrimestreLocal) ----------
// Desglose de la caja: de dónde viene la plata y en qué se va, en montos por mes.
// Recibe los flujos trimestrales de flujosBaseLocal (escalas.js) y devuelve los ajustados.
// fijar = true solo en el cierre real del mes (las obras anotan qué certificados se pagan).
function desgloseLocal(a, fijar) {
  const L = finLoc(), f = a.f || 1 / 3, gob = S.cfg.objetivo === "gobernador";
  const tribRec = sumaTributos("rec");
  const indexa = L.indexada ? a.ingresos * (1 - a.ff.dep) * 0.015 * S.inflNacional : 0;
  const gastoFiscal = sumaTributos("gasto");
  const copa = a.copa + (L.copaExtra || 0);
  const IL = typeof industriaLocalFlujo === "function" ? industriaLocalFlujo() : { propios: 0, gastos: 0 };
  // obras (js/obras.js): montos por mes
  const OB = typeof obrasFlujoLocal === "function" ? obrasFlujoLocal(fijar) : { certificados: 0, amort: 0, mant: 0, rinde: 0, frenadas: 0 };
  const propios = a.propios + tribRec + indexa + IL.propios + OB.rinde / f;
  const gastos = a.gastos + gastoFiscal + IL.gastos + (OB.certificados + OB.amort + OB.mant) / f;
  const sup = gob ? "la Nación" : "la provincia";
  const fila = (k, n, v, q) => ({ k, n, v, q });
  const funcionamiento = a.funcionamiento != null ? a.funcionamiento + (a.partidas || 0) : a.gastos - (a.intereses || 0);
  const entra = [
    fila("copa", `Coparticipación de ${sup}`, copa * f, `Depende ${Math.round(a.ff.dep * 100)}% de esto. La inflación nacional la licúa; con buena relación con ${gob ? "el presidente" : "el gobernador"} te giran de más, con mala te retienen.${L.copaExtra ? " Incluye lo que ganaste en la Justicia." : ""}`),
    fila("propios", gob ? "Impuestos provinciales que ya se cobraban" : "Tasas municipales que ya se cobraban", a.propios * f, "La recaudación propia de base, antes de tus cambios."),
    fila("tributos", "Tus cambios en tasas e impuestos", (tribRec + indexa) * f, L.indexada ? "Incluye la actualización automática por inflación." : "Se suben o bajan más abajo, en esta pestaña."),
    fila("industria", "Empresas radicadas (tasas)", IL.propios * f, "Lo que pagan las industrias que se instalaron."),
    fila("rinde", "Obras que generan ingresos", OB.rinde, "Peajes, terminal, puerto o parque logístico ya inaugurados."),
  ].filter(x => Math.abs(x.v) > 0.005 || x.k === "copa" || x.k === "propios");
  const sale = [
    fila("funcionamiento", "Sueldos, servicios y partidas", funcionamiento * f, `Lo que cuesta mantener el Estado funcionando. Con el presupuesto ${a.gastoProm > 0 ? "ampliado" : a.gastoProm < 0 ? "recortado" : "heredado"}${a.gastoProm ? ` (${a.gastoProm > 0 ? "+" : ""}${fmt(a.gastoProm, 0)}% promedio)` : ""}: se mueve en la pestaña Presupuesto.`),
    fila("intereses", "Intereses de la deuda", (a.intereses || 0) * f, `Deuda de ${Math.round(S.ind.deuda)}: cada 10 de deuda cuesta ${fmt(10 * 0.05 / 3, 2)} por mes.`),
    fila("fiscal", "Inspectores y personal de Rentas", gastoFiscal * f, "El costo de la fiscalización que elegiste."),
    fila("parques", "Mantenimiento de parques industriales", IL.gastos * f, ""),
    fila("obras", "Obras en marcha pagadas con caja", OB.certificados, `Los certificados de avance que se pagan este mes${OB.frenadas ? ` (${OB.frenadas} ${OB.frenadas === 1 ? "obra frenada" : "obras frenadas"} por falta de caja)` : ""}. Se manejan en la pestaña Obras públicas.`),
    fila("amort", "Cuotas de créditos para obras", OB.amort, "Devolución del capital de los préstamos que tomaste para obras."),
    fila("mant", "Mantenimiento de obras terminadas", OB.mant, "Hospitales, escuelas y centros de salud cuestan todos los meses."),
  ].filter(x => Math.abs(x.v) > 0.005 || x.k === "funcionamiento");
  const totalEntra = entra.reduce((s, x) => s + x.v, 0), totalSale = sale.reduce((s, x) => s + x.v, 0);
  return { copa, propios, gastos, entra, sale, totalEntra, totalSale, saldo: totalEntra - totalSale, tribRec, indexa, IL, OB };
}
function finanzasLocalesMes(a) {
  if (!esGobLocal()) return { copa: a.copa, propios: a.propios, gastos: a.gastos, imagen: 0, tension: 0 };
  const L = finLoc(), I = S.ind;
  const extraord = I.caja - L.cajaCierre; // gestiones, expedientes, leyes y represalias desde el cierre anterior
  const D = desgloseLocal(a, !!a.fijar);
  const f = a.f;
  L.ultimo = { mes: S.mes || 1, entra: D.entra, sale: D.sale, totalEntra: D.totalEntra, totalSale: D.totalSale, cajaInicio: L.cajaCierre,
    copa: D.copa * f, propios: a.propios * f, tributos: (D.tribRec + D.indexa) * f, industria: D.IL.propios * f, gastos: D.gastos * f, extraord, saldo: (D.copa + D.propios - D.gastos) * f,
    dep: a.ff.dep, erosion: a.ff.erosion * S.inflNacional, relacion: P_rel(), infl: S.inflNacional };
  return { copa: D.copa, propios: D.propios, gastos: D.gastos, imagen: sumaTributos("imagen") * 2.5 + (L.indexada ? -1 : 0), tension: sumaTributos("tension") * 2 };
}
// proyección del mes que viene con lo que está decidido hoy (presupuesto, tasas, obras), sin imprevistos
function proyeccionMesLocal() {
  if (!esGobLocal() || typeof flujosBaseLocal !== "function") return null;
  return desgloseLocal({ ...flujosBaseLocal(), f: S.paso || 1 / 3 }, false);
}
// después de mover la caja: inflación sobre lo ocioso, destino del superávit, fondo que cubre sueldos, fallo judicial
function finanzasLocalesDespues(ev) {
  if (!esGobLocal()) return;
  const L = finLoc(), I = S.ind, f = S.paso || 1 / 3;
  const mov = { erosion: 0, destino: 0, cubre: 0 };
  if (typeof industriaLocalMes === "function") industriaLocalMes(ev);
  // los negocios sienten ingresos brutos y seguridad e higiene
  const dDes = sumaTributos("desempleo"); if (dDes) I.desempleo = R.clamp(I.desempleo + dDes * f * 3, 2, 30);
  // la plata ociosa por encima del colchón pierde contra la inflación
  const exceso = Math.max(0, I.caja - L.colchon);
  if (exceso > 0) {
    if (L.destino === "caja") { mov.erosion = exceso * S.inflNacional / 100 * 0.6; I.caja -= mov.erosion; }
    else {
      let t = exceso * 0.5;
      const destino = L.destino === "deuda" && I.deuda <= 0.5 ? "fondo" : L.destino;
      I.caja -= t; mov.destino = t;
      if (destino === "fondo") L.fondo = Math.min(200, L.fondo + t);
      else if (destino === "obras") {
        I.servicios = R.clamp(I.servicios + t / 8, 0, 100); I.desempleo = R.clamp(I.desempleo - t / 80, 2, 30); I.imagen += t / 12;
        L.obrasAcum += t;
        if (L.obrasAcum >= 30) { L.obrasAcum -= 30; ev.push({ titulo: "Inauguración con fondos propios", texto: "Cortaste la cinta de una obra pagada con el superávit: sin pedirle nada a nadie.", tipo: "bueno" }); if (typeof registrarHito === "function") registrarHito({ tipo: "obra", txt: "Inauguró una obra pagada con fondos propios", peso: 1, valor: 1.2, mult: "obras" }); }
      } else if (destino === "deuda") I.deuda = Math.max(0, I.deuda - t * 0.6);
      else if (destino === "alivio") { I.imagen += t / 6; I.tension = Math.max(0, I.tension - t / 10); }
    }
  }
  // el fondo anticíclico paga los sueldos antes de que falten
  if (I.caja < 10 && L.fondo > 0) {
    const t = Math.min(L.fondo, 25 - I.caja); L.fondo -= t; I.caja += t; mov.cubre = t;
    ev.push({ titulo: "El fondo anticíclico paga los sueldos", texto: `La caja no alcanzaba: usaste ${Math.round(t)} del fondo y los estatales cobran en término. Quedan ${Math.round(L.fondo)} guardados.`, tipo: "bueno" });
  }
  // fallo por la coparticipación
  const D = L.demanda;
  if (D && D.estado === "tramite" && (S.mes || 1) >= D.resuelve) {
    const gob = S.cfg.objetivo === "gobernador";
    const p = 0.5 + (gob ? 0.1 : 0) + Math.max(-0.15, Math.min(0.15, (I.legitimidad - 60) / 200));
    if (R.rand() < p) {
      D.estado = "ganada"; L.copaExtra = 2; I.caja += 20;
      ev.push({ titulo: gob ? "La Corte te da la razón" : "La Suprema Corte provincial falla a tu favor", texto: `El fallo ordena devolver lo retenido (20 de caja) y recalcular los giros: la coparticipación sube para siempre.`, tipo: "bueno" });
      if (typeof titular === "function") titular("Diario El Faro", gob ? "Fallo histórico: la Corte ordena a la Nación devolver fondos a la provincia" : "La Justicia ordena a la provincia pagarle al municipio");
    } else {
      D.estado = "perdida"; I.imagen -= 2;
      ev.push({ titulo: "Perdiste el juicio por la coparticipación", texto: "El tribunal rechazó la demanda: no hay plata extra y la relación con tu superior quedó dañada.", tipo: "malo" });
    }
  }
  if (L.ultimo) { Object.assign(L.ultimo, mov); L.ultimo.cajaFin = I.caja; L.historia.push({ mes: L.ultimo.mes, saldo: L.ultimo.saldo, entra: L.ultimo.totalEntra, sale: L.ultimo.totalSale, caja: I.caja, fondo: L.fondo }); if (L.historia.length > 24) L.historia.shift(); }
  L.cajaCierre = I.caja;
}
// proyección del próximo mes con lo vigente (sin imprevistos)
function proyeccionLocal() {
  const L = finLoc(); if (!L.ultimo) return null;
  return L.ultimo.saldo;
}
// el último saldo positivo cuenta como superávit; negativo como déficit
function resultadoLocal() { const L = finLoc(); return L.ultimo ? L.ultimo.saldo : 0; }

// la caja de cierre arranca con el gobierno
if (typeof iniciarGobiernoLocal === "function") iniciarGobiernoLocal = (orig => function () { const r = orig(); S.finLoc = null; finLoc(); return r; })(iniciarGobiernoLocal);
