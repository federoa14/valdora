// =============================================================
//  VALDORA - Dinero, déficit y corridas (Departamento de Economía y Estado)
//  Para que las decisiones de presupuesto se sientan como en la Argentina real:
//   - Emisión para el Tesoro: la parte del déficit que financia el Banco
//     Central se acumula y, con unos seis meses de rezago, se vuelve
//     inflación. Con inflación alta la gente huye del peso y cada punto
//     emitido pesa más (2020-2023). Con superávit el Tesoro deja de emitir
//     y retira pesos: ancla las expectativas (2024).
//   - Esa emisión también presiona el dólar paralelo y las reservas
//     (la gente se cubre comprando dólares).
//   - Financiar con deuda no da inflación, pero sube el riesgo país.
//   - Multiplicador fiscal: subir o recortar el gasto mueve la actividad
//     de entrada; el efecto se diluye en un año.
//   - Corrida cambiaria (2018): con riesgo país alto o emisión fuerte y un
//     dólar que el Banco Central defiende, los depósitos y las carteras se
//     van al dólar; el Banco Central pierde una quinta parte de las reservas
//     en semanas. Con el Fondo de respaldo pierde menos.
//  Los números están en docs/economia/README.md (etapa 6).
// =============================================================

const PARTE_EMITIDA = { emision: 1, mixto: 0.5, deuda: 0.1 };
function monetario() { if (!S.mon) S.mon = { monet: 0, gastoEMA: null, corridaMes: -99, corridas: 0, efMes: {} }; return S.mon; }
function gastoPresupuesto() { return AREAS.reduce((a, ar) => a + ar.base * S.presupuesto[ar.id] / 100, 0); }
function parteEmitida() {
  const E = S.eco || {}; let p = PARTE_EMITIDA[E.financiamiento] != null ? PARTE_EMITIDA[E.financiamiento] : 0.5;
  // con un programa del Fondo vigente hay financiamiento externo: se emite menos
  if (typeof prestamoActivo === "function" && prestamoActivo("fondo") && prestamoActivo("fondo").estado === "vigente") p *= 0.6;
  return p;
}
// cuánto le pide el Tesoro al Banco Central (puntos del PBI por año); negativo = el Tesoro retira pesos
function emisionTesoro() { const d = S.ind.deficit; return d > 0 ? d * parteEmitida() : d * 0.5; }
function huidaDelPeso() { return R.clamp(1 + Math.max(0, S.ind.inflacion - 5) * 0.05, 1, 1.6); }
// lo que la emisión acumulada le agrega a la inflación mensual
function inflacionPorEmision() { const M = monetario(); // el motor ya cuenta una emisión "normal" (mitad del déficit): acá va lo que se aparta de eso
  if (M.monet < 0) return Math.max(-1, 0.5 * M.monet);
  const extra = M.monet - (M.ref || 0);
  return R.clamp(0.4 * extra * (extra > 0 ? huidaDelPeso() : 1), -1, 4); }

function pasoMonetario(eventos) {
  const M = monetario(), I = S.ind, E = S.eco || (typeof eco === "function" ? eco() : null); if (!E) return;
  const f = 1; // un paso por mes
  M.monet = M.monet * 0.85 + emisionTesoro() * 0.15; M.ref = (M.ref || 0) * 0.85 + Math.max(0, S.ind.deficit) * 0.5 * 0.15; // rezago de unos seis meses
  const g = gastoPresupuesto(); if (M.gastoEMA == null) M.gastoEMA = g;
  const dG = g - M.gastoEMA; M.gastoEMA = M.gastoEMA * 0.9 + g * 0.1;
  const ef = { inflacion: inflacionPorEmision() + Math.max(0, dG) * 0.15, crecimiento: dG * 0.6, reservas: 0 };
  // déficit persistente: los mercados descuentan que tarde o temprano se va a emitir (expectativas)
  M.defMeses = I.deficit > Math.max(2, (E.def0 != null ? E.def0 : 0) + 0.5) ? (M.defMeses || 0) + 1 : Math.max(0, (M.defMeses || 0) - 2);
  ef.inflacion += Math.min(2.5, Math.max(0, M.defMeses - 6) * 0.08);
  M.defHist = (M.defHist || []).concat(I.deficit).slice(-7);
  const subida = I.deficit - M.defHist[0];
  if (subida > 0.3) E.riesgo += subida * 25;
  if (M.defMeses > 12) E.riesgo += 5;
  // cobertura: con emisión fuerte la gente compra dólares (paralelo y reservas)
  const exceso = Math.max(0, M.monet - (M.ref || 0) - 0.2);
  if (exceso) { ef.reservas -= exceso * 150; if (E.regimen !== "flotacion") E.brecha = R.clamp(E.brecha + exceso * 1.5 * f, 0, 250); }
  // con superávit sostenido el riesgo país afloja
  if (M.monet < -0.2) E.riesgo = Math.max(150, E.riesgo - 6 * f);
  // financiar con deuda: más bonos en el mercado, más riesgo país
  if (E.financiamiento === "deuda" && I.deficit > 1) E.riesgo += (I.deficit - 1) * 10 * f;
  // ---- corrida cambiaria ----
  const fondo = typeof prestamoActivo === "function" && prestamoActivo("fondo") && prestamoActivo("fondo").estado === "vigente";
  const defiende = ["bandas", "crawling", "fijo"].includes(E.regimen);
  const umbral = Math.max(900, (E.riesgo0 || 600) + 250);
  const riesgoCorrida = defiende && !E.default && (S.mes || 1) - M.corridaMes > 24 && (S.mes || 1) > 3
    ? Math.max(0, (E.riesgo - umbral) / 2500) + Math.max(0, M.monet - 1.5) * 0.02 + Math.max(0, E.brecha - 30) * 0.001 : 0;
  M.probCorrida = R.clamp(riesgoCorrida * (fondo ? 0.5 : 1), 0, 0.2);
  if (M.probCorrida > 0 && R.rand() < M.probCorrida) {
    M.corridaMes = S.mes || 1; M.corridas++;
    const perdida = Math.round(I.reservas * (fondo ? 0.12 : 0.22)), salto = Math.round(18 + R.rand() * 22);
    I.reservas -= perdida; E.riesgo += 250; E.tasa = Math.min(120, (E.tasa || 40) + 20);
    E.tc *= 1 + salto / 100; E.ptPendiente += salto * 0.4;
    aplicarEfectos({ imagen: -6, tension: 6 }, { media: -0.2 });
    if (typeof moverActor === "function") moverActor("mercados", -10);
    if (typeof titular === "function") { titular("Diario El Faro", `Corrida contra el peso: el dólar saltó ${salto}% y el Banco Central perdió US$ ${Math.round(perdida).toLocaleString("es-AR")} M`); titular("Página Sur", "Los grandes jugadores se dolarizan y la cuenta la pagan los salarios"); }
    eventos.push({ titulo: "Corrida cambiaria", texto: `Los inversores desarman sus posiciones en pesos y corren al dólar. El Banco Central pierde US$ ${Math.round(perdida).toLocaleString("es-AR")} M de reservas, sube la tasa al ${Math.round(E.tasa)}% y el dólar salta ${salto}%. ${fondo ? "El respaldo del Fondo amortiguó el golpe." : "Sin respaldo externo, la única salida rápida es pedir un programa al Fondo, bajar el déficit o poner cepo."}`, tipo: "malo" });
  }
  M.efMes = ef;
}
simularEconomia = (orig => function () {
  if (S && S.fase === "gobierno") { S._eventosMes = S._eventosMes || []; pasoMonetario(S._eventosMes); }
  return orig();
})(simularEconomia);
EXTRA_ECO.push(() => (S && S.fase === "gobierno" && S.mon) ? S.mon.efMes || {} : {});

// para las pantallas: el termómetro del dinero
function termometroMonetario() {
  const M = monetario(), E = S.eco || {};
  return { emision: emisionTesoro(), acumulada: M.monet, inflacion: inflacionPorEmision(), parte: parteEmitida(), probCorrida: M.probCorrida || 0, huida: huidaDelPeso(),
    texto: S.ind.deficit > 0
      ? `El déficit de ${fmt(S.ind.deficit, 1)}% del PBI se cubre ${E.financiamiento === "emision" ? "con emisión" : E.financiamiento === "deuda" ? "con deuda" : "mitad con emisión y mitad con deuda"}: el Banco Central le da al Tesoro unos ${fmt(emisionTesoro(), 1)} puntos del PBI por año. La emisión de los últimos meses suma ${fmt(Math.max(0, inflacionPorEmision()), 1)} puntos a la inflación mensual${huidaDelPeso() > 1.15 ? " (y pesa más porque la gente huye del peso)" : ""}.`
      : `Con superávit el Tesoro no le pide pesos al Banco Central y retira de circulación: la emisión resta ${fmt(Math.abs(inflacionPorEmision()), 1)} puntos a la inflación mensual y el riesgo país afloja.` };
}
