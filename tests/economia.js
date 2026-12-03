// Diagnóstico y pruebas del motor económico: juega mandatos presidenciales con un jugador pasivo
// y muestra la trayectoria de los indicadores. Uso: node tests/economia.js [era] [meses] [semilla-silenciosa]
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
const codigo = motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;";
function nuevo() { const ctx = { console: { log() {}, warn() {}, error: console.error }, Math, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } }; vm.createContext(ctx); vm.runInContext(codigo, ctx); return ctx; }
function gobierno(era, setup) {
  const ctx = nuevo();
  ctx.iniciarPartida({ nombre: "E", ideo: 50, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era });
  const S = ctx.get(); S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo)); ctx.iniciarGobierno();
  if (S.decisionInicial) ctx.elegirMinistroEco("ortodoxo");
  ctx.eco(); if (setup) setup(ctx, S);
  return { ctx, S };
}
function mes(ctx, S, accion) {
  (S.expedientes || []).forEach((e, j) => { if (!e.resuelto) ctx.resolverExpediente(j, 1); });
  if (S.decisionPendiente) ctx.resolverDecision(S.decisionPendiente, S.decisionPendiente === "saqueos" ? "asistencia" : "aceptar");
  if (accion) accion(ctx, S);
  ctx.terminarTrimestre();
}
function trayectoria(era, meses, setup, accion) {
  const { ctx, S } = gobierno(era, setup); const filas = [];
  for (let m = 1; m <= meses && !S.perdio && !S.terminoMandato; m++) {
    mes(ctx, S, accion); const I = S.ind, E = S.eco;
    filas.push({ m, infl: I.inflacion, crec: I.crecimiento, des: I.desempleo, pob: I.pobreza, def: I.deficit, deuda: I.deuda, res: I.reservas, tc: E.tc, brecha: E.brecha, riesgo: E.riesgo, tasa: E.tasa, sr: E.salarioReal, ten: I.tension, ...(E.extra || {}) });
  }
  return { filas, S, ctx };
}
module.exports = { nuevo, gobierno, mes, trayectoria };
if (require.main === module && process.argv[2] !== "--test") {
  const era = process.argv[2] || "hoy", meses = +process.argv[3] || 48;
  const { filas } = trayectoria(era, meses);
  const f = (v, d = 1) => v == null ? "-" : (+v).toFixed(d);
  console.log("mes  infl  crec  des   pob   def  deuda  reservas  tc       brecha riesgo tasa  salR  tens");
  for (const r of filas) if (r.m % 3 === 0 || r.m === 1) console.log([String(r.m).padStart(3), f(r.infl).padStart(5), f(r.crec).padStart(5), f(r.des).padStart(5), f(r.pob).padStart(5), f(r.def).padStart(5), f(r.deuda, 0).padStart(5), f(r.res, 0).padStart(9), f(r.tc, 0).padStart(8), f(r.brecha, 0).padStart(5), f(r.riesgo, 0).padStart(6), f(r.tasa, 0).padStart(5), f(r.sr, 0).padStart(5), f(r.ten, 0).padStart(5)].join(" "));
}

// ---------- Pruebas (npm test) ----------
if (require.main === module && process.argv[2] === "--test") {
  let fallas = 0; const ok = (c, m) => { if (!c) { fallas++; console.error("FALLA:", m); } else console.log("ok:", m); };
  // 1) hoy, jugador pasivo: el país no explota ni acumula reservas irreales
  let res = [], pob = [];
  for (let i = 0; i < 8; i++) { const { filas } = trayectoria("hoy", 24); const L = filas[filas.length - 1]; res.push(L.res); pob.push(L.pob); }
  const prom = a => a.reduce((x, y) => x + y, 0) / a.length;
  ok(prom(res) > 20000 && prom(res) < 120000, `hoy: reservas a 2 años razonables (${Math.round(prom(res))})`);
  ok(prom(pob) < 45, `hoy: pobreza a 2 años sin derrumbe (${prom(pob).toFixed(1)})`);
  // 2) paridad fija sin reservas: estalla con corralito y pasa a flotar
  { const { ctx, S } = gobierno("2001"); S.ind.reservas = 500; mes(ctx, S); ok(S.eco.regimen === "flotacion" && S.eco.corralito && S.eco.tc > 1.3, "2001: sin reservas estalla la paridad (corralito y devaluación)"); }
  // 3) cepo con el dólar quieto e inflación alta: el paralelo se escapa
  { const { ctx, S } = gobierno("2015"); S.eco.crawlAuto = false; S.eco.crawl = 0.5; for (let m = 0; m < 12 && !S.perdio; m++) { S.ind.inflacion = 5; S.ind.tension = 30; S.ind.reservas = Math.max(S.ind.reservas, 30000); mes(ctx, S); } ok(S.eco.brecha > 55, `cepo con atraso: el paralelo se escapa (brecha ${Math.round(S.eco.brecha)}%)`); }
  // 4) hiperinflación: el salario real cae fuerte
  { const { filas } = trayectoria("1989", 8); ok(Math.min(...filas.map(f => f.sr)) < 85, "1989: el salario real se derrumba con la hiperinflación"); }
  // 5) estadísticas intervenidas
  { const { ctx, S } = gobierno("hoy"); S.ind.inflacion = 4; S.agenda && (S.agenda.casilleros = 99); const r = ctx.intervenirEstadisticas(); mes(ctx, S); ok(r.ok && S.ind.inflacionOficial < S.ind.inflacion * 0.6, "instituto intervenido: la inflación oficial da menos que la real");
    const img = S.ind.imagen; mes(ctx, S); const r2 = ctx.normalizarEstadisticas(); ok(r2.ok === false || S.ind.imagen < img, "normalizar el instituto revela la inflación y cuesta imagen"); }
  // 6) plan de estabilización: luna de miel y rebote si no baja el déficit
  { const { ctx, S } = gobierno("1983"); ctx.iniciarPlanEstab("austral", S.ind.inflacion); const i0 = S.ind.inflacion; for (let m = 0; m < 4; m++) { S.ind.reservas = Math.max(S.ind.reservas, 20000); mes(ctx, S); }
    ok(S.ind.inflacion < i0 * 0.7, `plan: la inflación baja en la luna de miel (${i0.toFixed(1)} → ${S.ind.inflacion.toFixed(1)})`);
    S.planEstab.desde -= 30; S.ind.deficit = 6; S.ind.reservas = 20000; mes(ctx, S); ok(S.planEstab.estado === "rebote", "plan sin ajuste fiscal: rebote a los 30 meses"); }
  // 7) viento: ciclo de varios años
  { const { ctx, S } = gobierno("hoy"); const f = [0, 24, 48, 72].map(m => ctx.vientoEn(m).soja); ok(Math.max(...f) - Math.min(...f) > 0.1, "superciclo de la soja visible en 6 años"); }
  if (fallas) { console.error(`${fallas} pruebas de economía fallaron`); process.exit(1); }
  console.log("OK: economía");
}
