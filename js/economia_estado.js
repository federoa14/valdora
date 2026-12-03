// =============================================================
//  VALDORA - Departamento de Economía y Estado
//  Sistemas de docs/historia/mecanicas.md:
//   1.1 Luna de miel (y rebote) de los planes de estabilización
//   1.2 Ancla cambiaria: la paridad fija se sale por ley
//   1.7 Viento de cola y de frente: superciclos de varios años
//   1.8 Estadísticas intervenidas: inflación oficial y de consultoras
//  (1.9 cepo y paralelo, y la crisis cambiaria forzada, viven en economia.js)
// =============================================================

// ---------- 1.7 Viento de cola y de frente ----------
// La soja y el petróleo siguen ciclos de 6 a 10 años alrededor del precio de base
// (súper ciclo 2003-2011, caída de 2014). Los shocks de meses se montan encima.
function viento() {
  const M = S.mundo || (typeof mundo === "function" ? mundo() : null); if (!M) return null;
  if (!M.viento) M.viento = { fase: R.rand() * Math.PI * 2, periodo: 72 + Math.round(R.rand() * 48), amp: 0.18 + R.rand() * 0.1, fasePet: R.rand() * Math.PI * 2, periodoPet: 60 + Math.round(R.rand() * 48) };
  return M.viento;
}
function vientoEn(mes) {
  const V = viento(); if (!V) return { soja: 1, petroleo: 1 };
  return { soja: 1 + V.amp * Math.sin(V.fase + 2 * Math.PI * mes / V.periodo), petroleo: 1 + V.amp * 0.8 * Math.sin(V.fasePet + 2 * Math.PI * mes / V.periodoPet) };
}
function vientoFactor() { return vientoEn(S.mes || 1); }
// pronóstico con incertidumbre: tendencia a 12 meses, a veces se equivoca
function pronosticoViento() {
  const hoy = vientoEn(S.mes || 1).soja, luego = vientoEn((S.mes || 1) + 12).soja;
  const estado = hoy > 1.08 ? "viento de cola" : hoy < 0.92 ? "viento de frente" : "viento calmo";
  const V = viento(); V.pron = V.pron || {};
  if (V.pron.mes !== (S.mes || 1)) V.pron = { mes: S.mes || 1, acierta: R.rand() < 0.75 };
  const sube = (luego > hoy) === V.pron.acierta;
  return { estado, hoy, texto: `${estado[0].toUpperCase() + estado.slice(1)} para las exportaciones agrícolas (soja ${hoy >= 1 ? "+" : "−"}${Math.round(Math.abs(hoy - 1) * 100)}% sobre su precio normal). Las consultoras esperan que en el próximo año ${sube ? "mejore" : "empeore"}; aciertan tres de cada cuatro veces.` };
}

// ---------- 1.1 Planes de estabilización ----------
// Austral, Convertibilidad, 2024: la inflación baja fuerte 6 a 12 meses y el oficialismo cosecha
// votos en el medio término. Si el déficit no se corrige, a los 18-30 meses llega el rebote.
function iniciarPlanEstab(tipo, inflPrevia) {
  S.planEstab = { tipo, desde: S.mes || 1, infl0: Math.max(1, inflPrevia), estado: "luna" };
  log("Arranca la luna de miel del plan: las expectativas se anclan y la inflación baja mes a mes. Si el déficit no baja, el plan se agota en un año y medio.", "aviso");
}
function mesesPlan() { return S.planEstab ? (S.mes || 1) - S.planEstab.desde : null; }
tomarMedida = (orig => function (id, inst, extra) {
  const infl = S.ind.inflacion;
  const r = orig(id, inst, extra);
  const m = MEDIDAS.find(x => x.id === id);
  if (r && r.ok && r.aprobada && m && (m.especial === "austral" || m.especial === "convertibilidad") && S.fase === "gobierno") {
    iniciarPlanEstab(m.especial, infl);
    if (m.especial === "convertibilidad" && S.eco) { S.eco.regimen = "fijo"; S.eco.regimenDesde = S.mes || 1; cambioRegistrado("Convertibilidad: el peso queda atado al dólar por ley."); }
  }
  return r;
})(tomarMedida);
function pasoPlanEstab(eventos) {
  const P = S.planEstab; if (!P || P.estado === "consolidado" || P.estado === "agotado") return;
  const t = mesesPlan();
  if (P.estado === "luna" && t >= 18) {
    if (S.ind.deficit <= 2) { P.estado = "consolidado"; eventos.push({ titulo: "El plan de estabilización se consolida", texto: "Con las cuentas ordenadas, la inflación baja dejó de ser una promesa: se convierte en la nueva normalidad.", tipo: "bueno" }); return; }
    if (P.tipo === "convertibilidad") return; // la convertibilidad no rebota: se rompe por falta de reservas
    if (t >= 30 || R.rand() < 0.15) {
      P.estado = "rebote"; P.reboteDesde = S.mes || 1;
      aplicarEfectos({ imagen: -10 });
      eventos.push({ titulo: "Se agota el plan: vuelve la inflación", texto: `Sin bajar el déficit, el ancla no aguanta. Los precios se remarcan y la inflación vuelve a duplicar la de antes del plan (${fmt(P.infl0)}% mensual).`, tipo: "malo" });
      if (typeof titular === "function") titular("Diario El Faro", "Fin de la luna de miel: la inflación vuelve con fuerza");
    }
  } else if (P.estado === "rebote" && (S.mes || 1) - P.reboteDesde >= 6) P.estado = "agotado";
}
EXTRA_ECO.push(() => {
  const P = S && S.fase === "gobierno" && S.planEstab; if (!P) return {};
  const t = mesesPlan();
  if (P.estado === "luna" && P.tipo === "austral") return { inflacion: -P.infl0 * 0.75 * Math.max(0.35, 1 - t / 18) };
  if (P.estado === "consolidado" && P.tipo === "austral") return { inflacion: -P.infl0 * 0.3 };
  if (P.estado === "rebote") return { inflacion: P.infl0 * 1.2, tension: 2 };
  return {};
});
// bono de voto en el medio término si la inflación bajó de verdad
medioTermino = (orig => function () {
  const P = S.planEstab, t = mesesPlan();
  const bono = P && P.estado !== "rebote" && P.estado !== "agotado" && t >= 3 && t <= 24 && S.ind.inflacion < P.infl0 * 0.6 ? 6 : 0;
  S.ind.imagen += bono;
  const r = orig();
  S.ind.imagen -= bono;
  if (bono) r.texto += " La baja de la inflación pesó en las urnas.";
  return r;
})(medioTermino);

// ---------- 1.2 Salir de la paridad fija requiere ley ----------
cambiarRegimen = (orig => function (r) {
  const E = eco();
  if (E.regimen === "fijo" && r !== "fijo" && S.convertibilidad) {
    const v = typeof votarCamara === "function" ? votarCamara("dip", { ideo: 50 }) : { aprobado: true };
    if (!v.aprobado) { const msg = "Diputados rechazó derogar la ley de convertibilidad: la paridad sigue."; log(msg, "malo"); return { ok: true, msg, pasos: [v], tipo: "malo" }; }
    S.convertibilidad = false;
    if (S.ind.reservas < 10000 * (S.escalaRes || 1)) {
      const ev = []; crisisCambiaria(ev, "salida"); S._eventosMes = (S._eventosMes || []).concat(ev);
      return { ok: true, msg: "El Congreso deroga la paridad, pero con pocas reservas la salida es una crisis bancaria: " + ev[0].texto, pasos: [v], tipo: "malo" };
    }
  }
  return orig(r);
})(cambiarRegimen);

// ---------- 1.8 Estadísticas intervenidas ----------
const INSTITUTO = "Instituto Nacional de Estadística";
function intervenirEstadisticas() {
  return conCasillero(1, () => {
    const X = S.indec = S.indec || { oculto: 0 };
    if (X.intervenido) return { ok: false, msg: "El instituto ya está intervenido." };
    X.intervenido = true; X.desde = S.mes || 1; X.veces = (X.veces || 0) + 1;
    if (typeof moverActor === "function") { moverActor("mercados", -10); moverActor("fmi", -10); }
    aplicarEfectos({ legitimidad: -3 });
    titular("Diario El Faro", `Desplazan a los técnicos del ${INSTITUTO}`);
    if (typeof publicarBoletin === "function") publicarBoletin("resolucion", `Intervención del ${INSTITUTO}`, "Se designa un nuevo equipo para la elaboración del índice de precios.", { organismo: "Ministerio de Economía" });
    const msg = "Intervenís el instituto de estadística: desde el próximo mes la inflación oficial va a dar menos de la mitad. Las consultoras privadas van a publicar la suya.";
    log(msg, "aviso"); return { ok: true, msg, tipo: "aviso" };
  });
}
function normalizarEstadisticas() {
  return conCasillero(1, () => {
    const X = S.indec; if (!X || !X.intervenido) return { ok: false, msg: "El instituto funciona con normalidad." };
    X.intervenido = false;
    const golpe = Math.min(12, 2 + X.oculto * 0.25);
    aplicarEfectos({ imagen: -golpe, legitimidad: 4 });
    if (typeof moverActor === "function") { moverActor("mercados", 10); moverActor("fmi", 8); }
    if (S.eco) S.eco.riesgo = Math.max(150, S.eco.riesgo - 80);
    const real = S.ind.inflacion;
    X.oculto = 0; S.ind.inflacionOficial = real;
    titular("Diario El Faro", `El ${INSTITUTO} reconoce una inflación de ${fmt(real)}% mensual`);
    const msg = `Normalizás el instituto: vuelven los técnicos y la inflación real (${fmt(real)}% mensual) aparece de golpe en las estadísticas. Los mercados lo celebran; la oposición, también.`;
    log(msg, "aviso"); return { ok: true, msg, tipo: "aviso" };
  });
}
function estadisticasIntervenidas() { return !!(S.indec && S.indec.intervenido); }
EXTRA_ECO.push(() => {
  const X = S && S.fase === "gobierno" && S.indec; if (!X || !X.intervenido) return {};
  const t = (S.mes || 1) - X.desde, brecha = Math.max(0, S.ind.inflacion - (S.ind.inflacionOficial || S.ind.inflacion));
  const credibilidad = Math.max(0, 1 - t / 24); // al principio a algunos los convence; con el tiempo nadie le cree
  return { imagen: Math.min(4, brecha * 1.5) * credibilidad, legitimidad: -0.3 };
});
function pasoEstadisticas() {
  const I = S.ind, X = S.indec;
  I.inflacionConsultoras = I.inflacion;
  if (X && X.intervenido) {
    I.inflacionOficial = Math.max(0.5, I.inflacion * 0.45);
    X.oculto += I.inflacion - I.inflacionOficial;
    if (S.eco) S.eco.riesgo += 6; // los bonos atados a la inflación pagan menos: los acreedores desconfían
    if (typeof moverActor === "function") moverActor("mercados", -0.8);
  } else I.inflacionOficial = I.inflacion;
}

// ---------- Enganche mensual ----------
simularEconomia = (orig => function () {
  orig();
  if (!S || S.fase !== "gobierno") return;
  S._eventosMes = S._eventosMes || [];
  pasoPlanEstab(S._eventosMes);
  pasoEstadisticas();
  const P = vientoFactor(); S.ind.viento = P.soja;
})(simularEconomia);

// las decisiones nuevas también ocupan agenda (ya envueltas en conCasillero)
