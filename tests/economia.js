// Diagnóstico y pruebas del motor económico: juega mandatos presidenciales con un jugador pasivo
// y muestra la trayectoria de los indicadores. Uso: node tests/economia.js [era] [meses] [semilla-silenciosa]
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
const codigo = motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;";
// en las pruebas (--test) cada partida usa una semilla fija: el resultado no depende del azar
let semilla = 20261204;
function mathSemilla() { let t = semilla++ >>> 0; const M = Object.create(Math); M.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; return M; }
function nuevo() { const ctx = { console: { log() {}, warn() {}, error: console.error }, Math: process.argv[2] === "--test" ? mathSemilla() : Math, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } }; vm.createContext(ctx); vm.runInContext(codigo, ctx); return ctx; }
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
  { const { ctx, S } = gobierno("2015"); S.eco.crawlAuto = false; S.eco.crawl = 0.5; for (let m = 0; m < 12 && !S.perdio; m++) { S.ind.inflacion = 5; S.ind.tension = 30; S.ind.reservas = Math.max(S.ind.reservas, 30000); mes(ctx, S); } ok(S.eco.atraso > 20 && S.eco.brecha > 35, `cepo con atraso: el paralelo se escapa (atraso ${Math.round(S.eco.atraso)}%, brecha ${Math.round(S.eco.brecha)}%)`); }
  // 4) hiperinflación: el salario real cae fuerte
  { const { filas } = trayectoria("1989", 8); ok(Math.min(...filas.map(f => f.sr)) < 85, "1989: el salario real se derrumba con la hiperinflación"); }
  // 5) estadísticas intervenidas
  { const { ctx, S } = gobierno("hoy"); S.ind.inflacion = 4; S.agenda && (S.agenda.casilleros = 99); const r = ctx.intervenirEstadisticas(); mes(ctx, S); ok(r.ok && S.ind.inflacionOficial < S.ind.inflacion * 0.6, "instituto intervenido: la inflación oficial da menos que la real");
    mes(ctx, S); S.agenda = 9; const img = S.ind.imagen; const r2 = ctx.normalizarEstadisticas(); ok(r2.ok && S.ind.imagen < img, "normalizar el instituto revela la inflación y cuesta imagen"); }
  // 6) plan de estabilización: luna de miel y rebote si no baja el déficit
  { const { ctx, S } = gobierno("1983"); ctx.iniciarPlanEstab("austral", S.ind.inflacion); const i0 = S.ind.inflacion; for (let m = 0; m < 4; m++) { S.ind.reservas = Math.max(S.ind.reservas, 20000); mes(ctx, S); }
    ok(S.ind.inflacion < i0 * 0.8, `plan: la inflación baja en la luna de miel (${i0.toFixed(1)} → ${S.ind.inflacion.toFixed(1)})`);
    S.planEstab.desde -= 30; S.ind.deficit = 6; S.ind.reservas = 20000; mes(ctx, S); ok(S.planEstab.estado === "rebote", "plan sin ajuste fiscal: rebote a los 30 meses"); }
  // 7) viento: ciclo de varios años
  { const { ctx, S } = gobierno("hoy"); const f = [0, 24, 48, 72].map(m => ctx.vientoEn(m).soja); ok(Math.max(...f) - Math.min(...f) > 0.1, "superciclo de la soja visible en 6 años"); }
  // 8) cadena salarial: aumento → paro pese al aumento → retiro → respuesta de los gremios y prensa dividida
  { const { ctx, S } = gobierno("hoy"); const r = ctx.fijarSalariosPublicos("alta"); ok(r.ok && S.ministerios.educacion.palancas.paritaria === "alta", "Hacienda: recomponer salarios mueve la paritaria docente");
    // el paro del mazo general llega con el aumento fresco: se convierte en "paro pese al aumento" o no ocurre
    vm.runInContext("for (const d of DILEMAS) { d._p = d.peso; d.peso = d.id === 'paritariaDocente' ? 1000 : 0.0001; }", ctx);
    const vistos = { paroPeseAumento: 0, paritariaDocente: 0, nada: 0 };
    for (let k = 0; k < 40; k++) { S.historialExp = []; S.gremios.aumentoMes = S.mes; ctx.generarExpedientes(); const ids = S.expedientes.map(e => e.id); if (ids.includes("paroPeseAumento")) vistos.paroPeseAumento++; else if (ids.includes("paritariaDocente")) vistos.paritariaDocente++; else vistos.nada++; }
    vm.runInContext("for (const d of DILEMAS) d.peso = d._p;", ctx);
    ok(vistos.paroPeseAumento > 0 && vistos.nada > 0 && vistos.paritariaDocente === 0, `con el aumento fresco el paro docente cambia: ${JSON.stringify(vistos)}`);
    S.expedientes = [{ id: "paroPeseAumento", resuelto: false }];
    const i = S.expedientes.findIndex(e => e.id === "paroPeseAumento"); const def0 = S.ind.deficit;
    const rr = ctx.resolverExpediente(i, 2);
    ok(S.hacienda.salarios === "baja" && S.gremios.retrocesoMes != null && S.gremios.palabra < 60, "retirar el aumento tras el paro queda registrado como retroceso");
    ok(S.titulares.some(t => /gremio|sindicat|sin clases/i.test(t.txt)) && S.titulares.some(t => /marcha atrás|retiró|sacó|volantazo|pierden|duró/i.test(t.txt)), "la prensa cuenta el retiro con dos miradas: los gremios (afín) y la marcha atrás (crítico)");
    mes(ctx, S); ok(S.expedientes.some(e => e.id === "retrocesoSalarial"), "al mes siguiente los gremios responden al retroceso (expediente encadenado)");
    const j = S.expedientes.findIndex(e => e.id === "retrocesoSalarial" && !e.resuelto); if (j >= 0) { ctx.resolverExpediente(j, 0); ok(S.titulares.some(t => /cadena nacional/i.test(t.txt)) && S.titulares.some(t => /culpa a los gremios/.test(t.txt)), "cadena nacional: dos miradas de la prensa"); } }
  // 9) Hacienda: impuestos y gasto mueven el déficit estimado en la dirección correcta
  { const { ctx, S } = gobierno("hoy"); const d0 = ctx.deficitTendencia(); ctx.moverImpuestos(4); const d1 = ctx.deficitTendencia(); ctx.moverGasto(-5); const d2 = ctx.deficitTendencia(); ok(d1 < d0 && d2 < d1, `Hacienda: subir impuestos y recortar bajan el déficit (${d0.toFixed(2)} → ${d1.toFixed(2)} → ${d2.toFixed(2)})`); }
  // 10) empresas del Estado: sanear achica la pérdida
  { const { ctx, S } = gobierno("hoy"); S.agenda = 9; const r0 = S.empresas ? S.empresas.trenes.resultado : -0.22; const r = ctx.accionEmpresa("trenes", "sanear"); for (let m = 0; m < 7; m++) mes(ctx, S);
    ok(r.ok && S.empresas.trenes.resultado > r0 * 0.6 && ctx.deficitHaciendaExtra() < -0.1, `empresas: el saneamiento de los trenes baja la pérdida (${r0} → ${S.empresas.trenes.resultado.toFixed(3)})`); }
  // 11) inversiones: una obra aprobada trae dólares y crecimiento
  { const { ctx, S } = gobierno("hoy"); const o = ctx.nuevaOferta(ctx.PLANTILLAS_INV ? ctx.PLANTILLAS_INV[0] : vm.runInContext("PLANTILLAS_INV[0]", ctx)); ctx.aceptarInversion(o.id);
    const p = S.inversiones.proyectos[0]; ok(p.estado === "carta" && p.desembolsado === 0, "inversiones: aprobar firma una carta de intención, todavía sin plata");
    // con buen clima la decisión final llega y empieza a desembolsar
    for (let m = 0; m < 14 && p.estado === "carta"; m++) { S.eco.riesgo = 450; S.capitales.seguridad = 70; mes(ctx, S); }
    if (p.estado === "obra") mes(ctx, S);
    ok(p.desembolsado > 0 && S.inversiones.efMes.crecimiento > 0, `inversiones: tras la decisión final la obra desembolsa dólares y suma crecimiento (${p.estado})`); }
  // 11b) clima desglosado, contrapropuesta, conflicto y escala local
  { const { ctx, S } = gobierno("hoy"); const D = ctx.climaDesglose(); ok(D.factores.length >= 8 && D.total >= 0 && D.total <= 100, `clima de inversión con ${D.factores.length} factores (${D.total}/100)`);
    const c0 = D.total; S.eco.regimen = "cepo"; S.eco.brecha = 60; ok(ctx.climaDesglose().total < c0 - 15, "el cepo con brecha alta hunde el clima de inversión");
    const s0 = S.capitales.seguridad; S.agenda = 9; vm.runInContext("capitales().tratados = {}", ctx); ctx.hechoSeguridad(-10, "prueba"); ok(S.capitales.seguridad === s0 - 10, "la seguridad jurídica registra los golpes");
    const { ctx: c2, S: s2 } = gobierno("hoy"); vm.runInContext("var _o = nuevaOferta(PLANTILLAS_INV.find(p => p.clave === 'mineria')); _o.pide = ['licencia']; firmarCarta(_o, 'conceder'); _o.conflicto = { desde: S.mes, hasta: S.mes + 5, txt: 'corte', dialogo: false };", c2);
    s2.agenda = 9; const pr = vm.runInContext("_o", c2); const r = c2.resolverConflictoInv(pr.id, "dialogo"); ok(r.ok && pr.conflicto.dialogo && pr.conflicto.hasta <= s2.mes + 2, "mesa de diálogo acorta el conflicto");
    const { ctx: c3, S: s3 } = gobierno("hoy"); s3.ind.inflacion = 1.5; s3.eco.riesgo = 400; s3.capitales = null; let entra = 0; for (let m = 0; m < 6; m++) { vm.runInContext("S.eco.tasa = 60; S.eco.riesgo = 400;", c3); mes(c3, s3); entra += s3.capitales.flujoMes; }
    ok(entra > 0, `con tasa real alta y riesgo bajo entran capitales financieros (US$ ${Math.round(entra)} M)`); }
  // 12) subsidios: eliminarlos ahorra 0,8 pp y sube las tarifas
  { const { ctx, S } = gobierno("hoy"); const pt = S.eco.ptPendiente; ctx.fijarSubsidios("eliminar"); ok(Math.abs(ctx.deficitHaciendaExtra() + 0.8) < 0.01 && S.eco.ptPendiente > pt, "subsidios: eliminarlos ahorra 0,8 pp y el tarifazo pasa a precios"); }
  // 13) rumbo: decisiones en la misma dirección dan congruencia; los volantazos la bajan
  { const { ctx, S } = gobierno("hoy"); for (let m = 0; m < 6; m++) { ctx.registrarRumbo(1, 1, "a"); mes(ctx, S); } const alta = ctx.rumbo().congruencia;
    for (let m = 0; m < 6; m++) { ctx.registrarRumbo(m % 2 ? 1 : -1, 1, "b"); mes(ctx, S); } const baja = ctx.rumbo().congruencia;
    ok(alta >= 65 && baja < alta - 15, `rumbo: congruencia ${alta} con rumbo firme y ${baja} con volantazos`); }
  // 14) finanzas locales: tasas, superávit, fondo anticíclico y coparticipación
  { const local = (obj) => { const ctx = nuevo(); ctx.iniciarPartida({ nombre: "L", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, objetivo: obj, camaraLeg: "dip", camino: "sumarse", partido: "MNJ", tipoInterna: null, era: "hoy" });
      const S = ctx.get(); S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo)); ctx.iniciarGobiernoLocal(); return { ctx, S }; };
    const corre = (ctx, S, n, antes) => { for (let m = 0; m < n && !S.perdio && !S.terminoMandato; m++) { S.expedientesLocal.forEach((e, j) => { if (!e.resuelto) ctx.resolverExpLocal(j, 0); }); if (antes) antes(); ctx.finTrimestreLocal(); } };
    // la misma partida con y sin suba de la tasa: la caja termina más alta con la tasa
    const cajaCon = (subir) => { let c = 0; for (let k = 0; k < 12; k++) { const { ctx, S } = local("intendente"); S.agenda = 9; vm.runInContext("S.finLoc.colchon = 999;" + (subir ? "S.finLoc.niveles.abl = 2; S.finLoc.niveles.higiene = 1;" : ""), ctx); corre(ctx, S, 6); c += S.ind.caja; } return c / 12; };
    const sin = cajaCon(false), con = cajaCon(true);
    ok(con > sin + 8, `intendente: subir ABL y seguridad e higiene engorda la caja (${sin.toFixed(0)} → ${con.toFixed(0)})`);
    { const { ctx, S } = local("gobernador"); S.agenda = 9; const r = ctx.cambiarTributo("iibb", -1); ok(r.ok && r.pasos.length === 1, "gobernador: bajar ingresos brutos pasa por la Legislatura"); }
    { const { ctx, S } = local("intendente"); S.ind.caja = 160; ctx.fijarDestino("fondo"); corre(ctx, S, 3, () => { S.ind.caja = Math.max(S.ind.caja, 120); });
      ok(S.finLoc.fondo > 20 && S.finLoc.ultimo && S.finLoc.ultimo.destino > 0, `superávit al fondo anticíclico (${S.finLoc.fondo.toFixed(0)})`);
      const f0 = S.finLoc.fondo; corre(ctx, S, 1, () => { S.ind.caja = -5; }); ok(S.finLoc.fondo < f0 && S.ind.caja >= 0, "el fondo anticíclico paga los sueldos cuando la caja se vacía"); }
    { const { ctx, S } = local("intendente"); S.ind.caja = 160; S.ind.deuda = 30; ctx.fijarDestino("deuda"); corre(ctx, S, 3, () => { S.ind.caja = Math.max(S.ind.caja, 120); }); ok(S.ind.deuda < 20, `superávit a cancelar deuda (${S.ind.deuda.toFixed(0)})`); }
    { const { ctx, S } = local("gobernador"); S.agenda = 9; const rel = S.presidente.relacion; const r = ctx.demandarCoparticipacion(); const D = S.finLoc.demanda; ok(r.ok && S.presidente.relacion < rel && D.estado === "tramite", "demanda por la coparticipación: baja la relación con la Nación");
      corre(ctx, S, D.resuelve + 1); ok(D.estado !== "tramite", `la Corte falla (${D.estado})`); } }
  // 15) impuestos uno por uno, promoción por industria y polos
  { const { ctx, S } = gobierno("hoy"); S.agenda = 9;
    const base = ctx.efectosImpuestosNac().rec; vm.runInContext("S.impNac.niveles.iva = 1; S.impNac.niveles.dolar = 1;", ctx);
    ok(ctx.efectosImpuestosNac().rec > base + 0.8, "subir el IVA y crear el impuesto al dólar recaudan");
    // votar: con agenda alcanza para intentarlo y el resultado queda registrado
    const r = ctx.cambiarImpuesto("ganancias", -1); ok(r.ok && r.pasos.length >= 1, "bajar Ganancias pasa por el Congreso");
    // promoción: crea empleo y cuesta más de lo que recupera (efecto directo, mes a mes durante dos años)
    { const { ctx: c, S: s } = gobierno("hoy"); vm.runInContext("industria().promo.automotriz = { desde: S.mes }; industria().promo.textil = { desde: S.mes };", c);
      let des = 0, def = 0; const m0 = s.mes; for (let m = 0; m < 30; m++) { s.mes = m0 + m; const e = c.efectosIndustriaNac([]); des += e.desempleo; def += e.deficit; } s.mes = m0;
      ok(des < -0.4, `promoción por industria: baja el desempleo (${des.toFixed(2)} puntos en 30 meses)`);
      const costoBruto = 30 * (0.15 + 0.1); ok(def > costoBruto * 0.6 - 0.01, `promoción por industria: no se paga sola (costo neto ${def.toFixed(2)} de ${costoBruto.toFixed(2)} pp-mes)`); }
    { const { ctx: c, S: s } = gobierno("hoy"); s.agenda = 9; const rp = c.crearPolo("cordobaTec"); for (let m = 0; m < 13; m++) mes(c, s); ok(rp.ok && s.industria.polos[0].estado === "operando", "el polo tecnológico se inaugura al terminar la obra"); } }
  // 16) industria local: parque, radicación y tasas
  { const ctx = nuevo(); ctx.iniciarPartida({ nombre: "L", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, objetivo: "intendente", camaraLeg: "dip", camino: "sumarse", partido: "MNJ", tipoInterna: null, era: "hoy" });
    const S = ctx.get(); S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo)); ctx.iniciarGobiernoLocal();
    vm.runInContext("indLoc().parques.push({ desde: 1, listo: 1 }); indLoc().exencion = false; indLoc().ofertas.push({ id: 'radT', nombre: 'Frigorífico de prueba', empleo: 0.3, rec: 0.5, tension: 0, pide: 'terreno', costo: 4, exenta: false, vence: 99 });", ctx);
    let acept = 0; const d0 = S.ind.desempleo;
    for (let m = 0; m < 9 && !S.perdio; m++) { S.ind.caja = Math.max(S.ind.caja, 60); S.expedientesLocal.forEach((e, j) => { if (!e.resuelto) ctx.resolverExpLocal(j, 0); }); for (const o of S.indLoc.ofertas.slice()) { if (ctx.aceptarRadicacion(o.id).ok) acept++; } ctx.finTrimestreLocal(); }
    ok(acept >= 1 && S.finLoc.ultimo.industria > 0, `parque industrial: se radican empresas y pagan tasas (${acept} radicadas, ${S.finLoc.ultimo.industria.toFixed(2)} por mes)`); }
  // 16b) inversiones locales: gran proyecto provincial con trámite, obra y apertura
  { const ctx = nuevo(); ctx.iniciarPartida({ nombre: "G", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, objetivo: "gobernador", camaraLeg: "dip", camino: "sumarse", partido: "MNJ", tipoInterna: null, era: "hoy" });
    const S = ctx.get(); S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo)); ctx.iniciarGobiernoLocal();
    const D = ctx.climaLocalDesglose(); ok(D.factores.length >= 7, `clima local con ${D.factores.length} factores (${D.total}/100)`);
    S.ind.caja = 200; const o = ctx.grandeProvincial(); o.amb = 0; const r = ctx.decidirRadicacion(o.id, "aceptar");
    ok(r.ok && S.indLoc.cartera.length === 1 && S.indLoc.cartera[0].etapa === "tramite", "el gran proyecto entra en trámite, no contrata todavía");
    let abrio = false, cayo = false; for (let m = 0; m < 20 && !abrio && !cayo && !S.perdio; m++) { S.ind.caja = Math.max(S.ind.caja, 100); S.ind.tension = 30; S.expedientesLocal.forEach((e, j) => { if (!e.resuelto) ctx.resolverExpLocal(j, 0); }); ctx.finTrimestreLocal(); abrio = S.indLoc.radicadas.some(x => x.id === o.id); cayo = !S.indLoc.cartera.some(x => x.id === o.id) && !abrio; }
    ok(abrio || cayo, `el gran proyecto termina su ciclo (${abrio ? "abrió" : "se cayó"})`);
    S.agenda = 9; const g = ctx.gestionLocal("ventanilla"); ok(g.ok && S.indLoc.ventanilla, "ventanilla única provincial"); }
  // 17) dinero: financiar el déficit con emisión da más inflación que con deuda; corrida con riesgo alto
  { const infl = fin => { let x = 0; for (let k = 0; k < 4; k++) { const { filas } = trayectoria("2015", 18, (c, s) => { for (const a in s.presupuesto) s.presupuesto[a] = 20; s.eco.financiamiento = fin; }); x += filas[filas.length - 1].infl / 4; } return x; };
    const ie = infl("emision"), id = infl("deuda");
    ok(ie > id + 1, `financiar con emisión da más inflación que con deuda (${ie.toFixed(1)} contra ${id.toFixed(1)} mensual)`);
    const { ctx, S } = gobierno("hoy"); let hubo = false, r0 = 0;
    for (let m = 0; m < 24 && !hubo && !S.perdio; m++) { S.eco.regimen = "bandas"; S.eco.riesgo = 3000; r0 = S.ind.reservas; mes(ctx, S); hubo = S.mon.corridas > 0; }
    ok(hubo && (S.ind.reservas < r0 || r0 === 0), "con riesgo país altísimo y el dólar defendido llega la corrida y se van reservas"); }
  if (fallas) { console.error(`${fallas} pruebas de economía fallaron`); process.exit(1); }
  console.log("OK: economía");
}
