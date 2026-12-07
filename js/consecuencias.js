// =============================================================
//  VALDORA - Hacienda simple y consecuencias encadenadas
//  (Departamento de Economía y Estado)
//  - Tablero de Hacienda: salarios públicos, impuestos y gasto con
//    tres botones cada uno y el déficit estimado a la vista.
//  - Cada decisión salarial deja memoria en los gremios: un aumento
//    calma, pero si al mes siguiente igual hay paro y el gobierno
//    retrocede, la pelea sigue, la prensa la cuenta con su sesgo y
//    la palabra del gobierno vale menos en la próxima paritaria.
// =============================================================

const NIVEL_SALARIO = { baja: { t: "Congelar (por debajo de la inflación)", deficit: -0.35, orden: 0 }, igual: { t: "Acompañar la inflación", deficit: 0, orden: 1 }, alta: { t: "Recomponer (recuperación salarial)", deficit: 0.45, orden: 2 } };
function hacienda() {
  if (!S.hacienda) S.hacienda = { salarios: (S.ministerios && S.ministerios.educacion && S.ministerios.educacion.palancas.paritaria) || "igual", historial: [] };
  if (!S.gremios) S.gremios = { palabra: 60, aumentoMes: null, retrocesoMes: null, precedente: 0 };
  return S.hacienda;
}
function mesesDesde(m) { return m == null ? 99 : (S.mes || 1) - m; }

// ---------- Registro de cada decisión salarial y su eco inmediato ----------
function registrarSalario(nuevo, origen) {
  const H = hacienda(), G = S.gremios, ant = H.salarios;
  if (ant === nuevo) return null;
  H.salarios = nuevo; H.historial.unshift({ mes: S.mes || 1, de: ant, a: nuevo, origen }); if (H.historial.length > 12) H.historial.pop();
  const sube = NIVEL_SALARIO[nuevo].orden > NIVEL_SALARIO[ant].orden;
  if (sube) {
    G.aumentoMes = S.mes || 1;
    G.palabra = Math.min(100, G.palabra + 5);
    if (typeof moverActor === "function") moverActor("cgt", nuevo === "alta" ? 8 : 4);
    if (typeof dosMiradas === "function") return "Los gremios toman nota: la próxima paritaria arranca con mejor clima."; // la cobertura la hace Narrativa (prensa.js)
    titular("Página Sur", nuevo === "alta" ? "Recomposición salarial para docentes y estatales: los gremios lo celebran con cautela" : "El gobierno acompañará la inflación en las paritarias estatales");
    if (nuevo === "alta") titular("Diario El Faro", "Más gasto en sueldos: ¿de dónde saldrá la plata?");
    return "Los gremios toman nota: la próxima paritaria arranca con mejor clima.";
  }
  // baja: si se había dado un aumento hace poco, es un retroceso
  if (mesesDesde(G.aumentoMes) <= 6) {
    G.retrocesoMes = S.mes || 1; G.palabra = Math.max(0, G.palabra - 25);
    (S.mundo ? (S.mundo.colaExp = S.mundo.colaExp || []) : []).push("retrocesoSalarial");
    // los efectos del retiro y las dos miradas de la prensa los pone Narrativa (prensa.js) cuando existe
    if (typeof retiroAumentoDocente === "function") return "Retroceder un aumento ya anunciado tiene costo: tu palabra con los gremios vale menos y al mes siguiente vas a tener que responderles.";
    if (typeof moverActor === "function") moverActor("cgt", -15);
    aplicarEfectos({ tension: 4, imagen: -1 });
    titular("Página Sur", "Marcha atrás: el gobierno les quita a los docentes el aumento que había anunciado");
    titular("Canal de streaming La Posta", "Paro, 40% y ahora sin nada: los gremios se quedaron sin la recomposición");
    return "Retroceder un aumento ya anunciado tiene costo: los gremios lo toman como una provocación y tu palabra vale menos en la próxima mesa.";
  }
  if (typeof moverActor === "function") moverActor("cgt", -6);
  titular("Página Sur", "Ajuste en los salarios estatales: los gremios preparan medidas");
  return "Los gremios estatales anuncian un plan de lucha.";
}

// la paritaria docente del Ministerio de Educación alimenta la misma memoria
fijarPalanca = (orig => function (minId, palId, opId) {
  const r = orig(minId, palId, opId);
  if (r && r.ok && minId === "educacion" && palId === "paritaria" && S.fase === "gobierno") { const extra = registrarSalario(opId, "educacion"); if (extra) r.msg += " " + extra; }
  return r;
})(fijarPalanca);

// ---------- Tablero de Hacienda ----------
function fijarSalariosPublicos(nivel) {
  if (!NIVEL_SALARIO[nivel]) return { ok: false, msg: "Opción desconocida." };
  const H = hacienda(); if (H.salarios === nivel) return { ok: false, msg: "Ya rige esa política salarial." };
  // pasa por la palanca del Ministerio de Educación para que la prensa y los gremios lo registren una sola vez
  const rp = typeof fijarPalanca === "function" && S.ministerios ? fijarPalanca("educacion", "paritaria", nivel) : null;
  const prensa = rp && rp.msg ? rp.msg.replace(/^Paritaria nacional docente: [^.]*\.\s*/, "") : "";
  if (S.eco) S.eco.pauta = nivel === "alta" ? "alta" : nivel === "baja" ? "baja" : "libre";
  const extra = registrarSalario(nivel, "hacienda");
  const msg = `Salarios públicos: ${NIVEL_SALARIO[nivel].t}. ${extra || ""} ${prensa}`.replace(/\s+/g, " ").trim();
  log(msg, "info"); return { ok: true, msg };
}
function moverImpuestos(d) {
  const v = R.clamp((S.impuestos || 0) + d, -20, 20); if (v === S.impuestos) return { ok: false, msg: "La presión impositiva ya está en el límite." };
  S.impuestos = v;
  if (d > 0) { titular("Diario El Faro", "Otra vuelta de tuerca: suben los impuestos"); if (typeof moverActor === "function") moverActor("industria", -3); }
  else titular("Canal de streaming La Posta", "Alivio fiscal: bajan los impuestos");
  const msg = `Presión impositiva ${v > 0 ? "+" : ""}${v}% respecto de la heredada (≈ ${fmt(Math.abs(d) * 0.22, 2)} puntos del PBI ${d > 0 ? "más" : "menos"} de recaudación). Para crear o subir un impuesto puntual hace falta una ley.`;
  log(msg, "info"); return { ok: true, msg };
}
function moverGasto(d) {
  for (const a of AREAS) S.presupuesto[a.id] = R.clamp(S.presupuesto[a.id] + d, -40, 40);
  const msg = d < 0 ? `Recorte parejo del ${-d}% en todas las partidas.` : `Aumento parejo del ${d}% en todas las partidas.`;
  titular(d < 0 ? "Página Sur" : "Diario El Faro", d < 0 ? "Motosierra pareja: recortan todas las áreas del Estado" : "El gobierno abre la billetera: más gasto en todas las áreas");
  log(msg, "info"); return { ok: true, msg };
}
// déficit esperado dentro de un año si no cambia nada (mismo cálculo que el motor).
// El motor mueve el déficit hacia un punto de equilibrio muy lento (le quedan ~46% del camino
// después de 12 meses), así que mostrar el equilibrio exagera: un déficit de 6% "tendía" a un
// superávit de 8% que en la partida nunca llega. Se proyecta el mes 12 con la misma dinámica.
const MESES_TENDENCIA = 12;
function deficitTendencia(dGasto, dImp, dSal, meses) {
  const gasto = AREAS.reduce((a, ar) => a + ar.base * R.clamp(S.presupuesto[ar.id] + (dGasto || 0), -40, 40) / 100, 0);
  const recaud = R.clamp((S.impuestos || 0) + (dImp || 0), -20, 20) / 100 * 22;
  const obj = 3 + gasto - recaud + ((S._extra && S._extra.deficit) || 0) + (dSal || 0);
  const eq = 3 + (obj - 3) / 0.4; // punto de equilibrio del motor
  const a = Math.pow(0.6, 1 / 3), k = a + 0.6 * (1 - a); // lo que queda del desvío cada mes (suav mensual de simularEconomia)
  const n = meses == null ? MESES_TENDENCIA : meses;
  return eq + (S.ind.deficit - eq) * Math.pow(k, n);
}
// frase coherente para el déficit de hoy y el de dentro de un año ("si no cambiás nada, ...")
// deficit > 0 es déficit; < 0, superávit (en % del PBI al año)
function textoTendenciaDeficit(hoy, fut, conPBI) {
  const p = v => `${fmt(Math.abs(v), 1)}%${conPBI === false ? "" : " del PBI"}`;
  const cerca = Math.abs(fut - hoy) < 0.3;
  const base = "Si no cambiás nada, dentro de un año ";
  if (hoy > 0 && fut > 0) return base + (cerca ? `el déficit seguiría cerca de ${p(fut)}.` : `el déficit ${fut < hoy ? "bajaría" : "subiría"} a cerca de ${p(fut)}.`);
  if (hoy > 0) return base + (fut > -0.1 ? "las cuentas quedarían cerca del equilibrio." : `pasarías a un superávit de cerca de ${p(fut)}.`);
  if (fut < 0) return base + (cerca ? `el superávit seguiría cerca de ${p(fut)}.` : `el superávit ${fut < hoy ? "subiría" : "bajaría"} a cerca de ${p(fut)}.`);
  return base + (fut < 0.1 ? "las cuentas quedarían cerca del equilibrio." : `volverías al déficit, de cerca de ${p(fut)}.`);
}
EXTRA_ECO.push(() => {
  if (!S || S.fase !== "gobierno" || !S.hacienda) return {};
  // el costo de la paritaria docente ya lo cuenta el gabinete; acá va el resto de los estatales
  const n = NIVEL_SALARIO[S.hacienda.salarios] || NIVEL_SALARIO.igual, docente = { baja: -0.1, igual: 0, alta: 0.15 }[S.hacienda.salarios] || 0;
  return { deficit: n.deficit - docente };
});

// ---------- Expedientes encadenados ----------
const CADENA_SALARIAL = [
  { id: "paroPeseAumento", titulo: "Paro docente pese al aumento", peso: 0, cond: () => false,
    texto: "Hace pocas semanas el gobierno otorgó una recomposición salarial a los docentes. Aun así, los gremios más combativos paran y reclaman un 40% de aumento. Los padres no saben si mandar a los chicos a la escuela.",
    opciones: [
      { t: "Sostener lo otorgado y no dar más", pista: "Firmeza: la clase media acompaña, los gremios endurecen", ind: { tension: 2, imagen: 1 }, act: { cgt: -6 }, grp: { media: 0.15, estatales: -0.15 },
        tit: "Piden 40% a un mes de cobrar la recomposición: el gobierno dice que no", med: "faro" },
      { t: "Conceder el 40%", pista: "Clases normales, pero otros gremios van a pedir lo mismo", ind: { deficit: 0.4, tension: -4 }, act: { cgt: 8, mercados: -4 }, grp: { estatales: 0.3, media: -0.1 }, fx2: "precedente",
        tit: "El gobierno cede al 40% docente y abre la puerta a otros reclamos", med: "faro" },
      { t: "Retirar la recomposición: con paro no hay aumento", pista: "Ahorro y mensaje de autoridad; conflicto largo y tu palabra con los gremios cae", ind: { deficit: -0.1, tension: 3 }, act: { cgt: -12 }, grp: { media: 0.2, jubilados: 0.05, estatales: -0.4 }, fx2: "retirar", /* titulares: los publica retiroAumentoDocente (prensa.js) con las dos miradas */ },
    ] },
  { id: "retrocesoSalarial", titulo: "Los gremios responden al retroceso salarial", peso: 0, cond: () => false,
    texto: "Tras la marcha atrás con el aumento, los gremios docentes y estatales convocan a un paro por tiempo indeterminado. La prensa se divide: unos dicen que los gremios se quedaron sin nada por ir al paro, otros que el gobierno no cumple su palabra. Hay que salir a contarlo.",
    opciones: [
      { t: "Cadena nacional: explicar que el paro anuló la recomposición", pista: "La clase media y los jubilados lo apoyan; los estatales se enojan más", ind: { imagen: 2, tension: 2 }, act: { cgt: -5, prensa: 3 }, grp: { media: 0.25, jubilados: 0.1, empresarios: 0.1, estatales: -0.3 },
        tit: "\"Con paro no hay aumento\": el gobierno expone a los gremios en cadena nacional", med: "stream", tit2: "Cadena nacional contra los maestros: el gobierno culpa a los gremios de su propia marcha atrás", med2: "paginasur" },
      { t: "Abrir una mesa con aumento escalonado", pista: "Se calma el conflicto; parte del ahorro se pierde", ind: { deficit: 0.2, tension: -4 }, act: { cgt: 8 }, grp: { estatales: 0.2 }, fx2: "palabra+",
        tit: "Tregua docente: aumento en cuotas y vuelta a clases", med: "canal9" },
      { t: "Descontar los días de paro", pista: "Autoridad y ahorro; el conflicto escala en las provincias", ind: { deficit: -0.05, tension: 5 }, act: { cgt: -10 }, grp: { media: 0.15, estatales: -0.35 }, gob: -5,
        dif: [{ en: 1, texto: "El paro docente se extiende a las provincias: escuelas cerradas en medio país.", ind: { tension: 3, imagen: -2 } }],
        tit: "Descuentan los días de paro: los gremios anuncian una marcha federal", med: "paginasur" },
    ] },
];
for (const d of CADENA_SALARIAL) if (!DILEMAS.find(x => x.id === d.id)) DILEMAS.push(d);

// el paro docente del mazo general ahora mira lo que hiciste antes
generarExpedientes = (orig => function () {
  orig();
  if (S.fase !== "gobierno" || !S.expedientes) return;
  const G = S.gremios; if (!G) return;
  const i = S.expedientes.findIndex(e => e.id === "paritariaDocente" && !e.resuelto);
  if (i >= 0 && mesesDesde(G.aumentoMes) <= 4 && !(mesesDesde(G.retrocesoMes) <= 4)) {
    // con el aumento fresco, la mayoría de los gremios no para; los combativos sí
    if (R.rand() < 0.55 - G.precedente * 0.1) S.expedientes.splice(i, 1);
    else S.expedientes[i].id = "paroPeseAumento";
  }
})(generarExpedientes);
// el paro docente de la calle también
(() => {
  const C = typeof CONFLICTOS !== "undefined" && CONFLICTOS.find(c => c.id === "docentes"); if (!C) return;
  const g = C.gatillo;
  C.gatillo = () => {
    const G = S.gremios; let p = g();
    if (G) { if (mesesDesde(G.retrocesoMes) <= 3) p += 0.3; else if (mesesDesde(G.aumentoMes) <= 4) p *= 0.4; p += (60 - G.palabra) * 0.002 + G.precedente * 0.03; }
    return Math.max(0, p);
  };
})();
// efectos especiales de la cadena y segundo titular (la otra mirada de la prensa)
resolverExpediente = (orig => function (idx, op) {
  const exp = S.expedientes && S.expedientes[idx], d = exp && !exp.resuelto && DILEMAS.find(x => x.id === exp.id), o = d && d.opciones[op];
  const r = orig(idx, op);
  if (o && CADENA_SALARIAL.includes(d)) {
    const G = S.gremios || (hacienda(), S.gremios);
    if (o.fx2 === "precedente") { G.precedente++; G.aumentoMes = S.mes || 1; }
    if (o.fx2 === "retirar") { const extra = registrarSalario("baja", "paro"); if (typeof retiroAumentoDocente === "function" && r) r.msg = ((r.msg || "") + " " + retiroAumentoDocente("expediente")).trim(); if (S.ministerios && S.ministerios.educacion) S.ministerios.educacion.palancas.paritaria = "baja"; if (extra && r) r.msg = ((r.msg || "") + " " + extra).trim(); }
    if (o.fx2 === "palabra+") G.palabra = Math.min(100, G.palabra + 15);
    if (o.tit2 && typeof dosMiradas === "function") { /* el titular afín ya salió con tit; acá va el crítico */ const orden = mediosPorCercania(); titular(orden[orden.length - 1].nombre, o.tit2); if (r) r.msg = ((r.msg || "") + ` ${orden[orden.length - 1].nombre} (crítico): «${o.tit2}»`).trim(); }
    else if (o.tit2) { const m = MEDIOS.find(x => x.id === o.med2); titular(m ? m.nombre : "Página Sur", o.tit2); if (r) r.msg = ((r.msg || "") + ` ${m ? m.nombre : "Página Sur"}: «${o.tit2}»`).trim(); }
  }
  return r;
})(resolverExpediente);
