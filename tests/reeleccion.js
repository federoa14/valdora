// Prueba de la reelección en los cuatro cargos: decidir, campaña automática con
// sugerencias, elección (y balotaje), segundo mandato con el contador de meses
// corriendo, reelección indefinida, guardado y la elección desde la pantalla final.
// Uso: node tests/reeleccion.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));

function nuevo() {
  const mem = {};
  const ctx = { console, Math, localStorage: { getItem(k) { return mem[k] || null; }, setItem(k, v) { mem[k] = String(v); }, removeItem(k) { delete mem[k]; } } };
  vm.createContext(ctx);
  vm.runInContext(motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;this.set=x=>{S=x;};", ctx);
  return ctx;
}
let fallas = 0;
const res = {};
function ok(c, msg) { if (!c) { fallas++; console.error("FALLA: " + msg); } }
function anotar(k) { res[k] = (res[k] || 0) + 1; }

const CFG = {
  presidente: { objetivo: "presidente", partido: "UR" },
  gobernador: { objetivo: "gobernador", provincia: "entrerios", partido: "MNJ" },
  intendente: { objetivo: "intendente", ciudad: "parana", partido: "MNJ" },
  legislador: { objetivo: "legislador", camaraLeg: "dip", partido: "MNJ" },
  senador: { objetivo: "legislador", camaraLeg: "sen", partido: "MNJ" },
};
function arrancar(ctx, tipo) {
  const c = CFG[tipo];
  ctx.iniciarPartida({ nombre: "Reelecta", ideo: 45, carisma: 7, oratoria: 7, gestion: 7, negociacion: 7, camino: "sumarse", tipoInterna: null, era: "hoy", ...c });
  const S = ctx.get();
  S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(x => x.activo));
  if (tipo === "presidente") ctx.iniciarGobierno();
  else if (c.objetivo === "legislador") { S.bancasLista = { yo: 1 }; ctx.iniciarLegislatura(1); }
  else ctx.iniciarGobiernoLocal();
  return ctx.get();
}
function mes(ctx, tipo, S, pol) {
  if (tipo === "presidente") {
    if (S.decisionInicial) ctx.elegirMinistroEco("ortodoxo");
    (S.expedientes || []).forEach((e, j) => { if (!e.resuelto) ctx.resolverExpediente(j, 1); });
    if (S.decisionPendiente) ctx.resolverDecision(S.decisionPendiente, S.decisionPendiente === "saqueos" ? "asistencia" : "aceptar");
  } else if (S.fase === "legislador") {
    S.expLeg.forEach((e, j) => ctx.resolverExpBloque(j, 0));
    S.proyLeg.forEach((p, j) => ctx.resolverProyecto(j, "favor"));
  } else S.expedientesLocal.forEach((e, j) => { if (!e.resuelto) ctx.resolverExpLocal(j, 1); });
  // la política de la prueba: mantener la gestión estable para que el resultado dependa de la imagen
  if (pol && S.ind) { S.tensionAlta = 0; S.ind.tension = Math.min(S.ind.tension, 60); S.ind.legitimidad = Math.max(S.ind.legitimidad, 50); if (S.ind.caja != null) S.ind.caja = Math.max(S.ind.caja, 40); S.sueldosImpagos = 0; S.ind.imagen = pol; }
  if (pol && S.leg2) { S.leg2.disciplina = Math.max(S.leg2.disciplina, 70); S.leg2.imagen = pol; }
  const fn = tipo === "presidente" ? "terminarTrimestre" : S.fase === "legislador" ? "finTrimestreLeg" : "finTrimestreLocal";
  return ctx[fn]();
}

for (const tipo of Object.keys(CFG)) {
  for (let i = 0; i < 6; i++) {
    const ctx = nuevo();
    let S = arrancar(ctx, tipo);
    const pol = i % 2 === 0 ? 72 : 30; // gestión muy buena o muy mala
    let pregunta = null, sugeridas = 0, aceptadas = 0, eleccion = null, mandato2 = null, mesesM1 = 0;
    for (let g = 0; g < 110 && !S.perdio && !S.terminoMandato; g++) {
      const m = ctx.mesDelMandato();
      // sugerencias del equipo: aceptar la primera de cada mes
      const R0 = S.reel;
      if (R0 && R0.sugerencias && R0.sugerencias.length) {
        sugeridas += R0.sugerencias.length;
        const r = ctx.aceptarSugerencia(R0.sugerencias[0].id);
        if (r.ok) aceptadas++;
        if (R0.sugerencias.length) ctx.rechazarSugerencia(R0.sugerencias[0].id);
      }
      const ev = mes(ctx, tipo, S, pol) || [];
      S = ctx.get();
      for (const e of ev) {
        if (e.decision === "reeleccion") {
          pregunta = pregunta || m + 1;
          ok(e.opciones && e.opciones.some(o => o[0] === "si"), "la pregunta de reelección tiene la opción de presentarse");
          // la primera vez se posterga; la segunda se acepta
          const r = ctx.resolverDecision("reeleccion", S.reel.preguntado > (pregunta || 0) ? "si" : "luego");
          ok(r && r.msg, "resolver la decisión devuelve un mensaje");
        }
        if (e.nocheReel === "general") eleccion = e;
        if (/mandato/.test(e.titulo) && /Empieza/.test(e.titulo)) mandato2 = e;
      }
      if (!mandato2) mesesM1++;
      if (mandato2 && ctx.mandatoN() === 2 && ctx.mesDelMandato() > 3) break;
    }
    if (S.perdio) { anotar(tipo + " perdió en el mandato"); continue; }
    ok(pregunta === 41, `${tipo}: la pregunta de reelección llega en el mes 41 (llegó en ${pregunta})`);
    ok(eleccion, `${tipo}: hubo elección de reelección`);
    ok(sugeridas > 0 && aceptadas > 0, `${tipo}: el equipo sugirió visitas (${sugeridas}) y se aceptaron (${aceptadas})`);
    const gano = S.reel && (mandato2 || S.reel.estado === "gano");
    if (mandato2) {
      ok(ctx.mandatoN() === 2, `${tipo}: segundo mandato`);
      ok(S.inicioMandato === 49, `${tipo}: el segundo mandato arranca en el mes 49 (${S.inicioMandato})`);
      ok(!S.terminoMandato, `${tipo}: el mandato no queda terminado`);
      ok(S.tray && !S.tray.cerrada, `${tipo}: la trayectoria sigue abierta`);
      ok(S.tray.hitos.some(h => h.tipo === "cargo") && S.tray.hitos.some(h => /Reelect/.test(h.txt)), `${tipo}: hito del primer mandato completo y de la reelección`);
      ok(isFinite(ctx.puntajeFinal ? (tipo === "presidente" ? ctx.puntajeFinal() : S.fase === "legislador" ? ctx.puntajeLeg() : ctx.puntajeLocal()) : 0), `${tipo}: puntaje del segundo mandato`);
      if (S.fase === "gobiernoLocal") ok((S.expedientesLocal || []).length > 0, `${tipo}: hay expedientes en el segundo mandato`);
      // guardado: el segundo mandato sobrevive a guardar y cargar
      ok(ctx.guardar(), `${tipo}: guardar en el segundo mandato`);
      const ctx2 = nuevo();
      ctx2.localStorage.setItem("valdora_partida", ctx.localStorage.getItem("valdora_partida"));
      ok(ctx2.cargar(), `${tipo}: cargar el segundo mandato`);
      ok(ctx2.mandatoN() === 2 && ctx2.mesDelMandato() === ctx.mesDelMandato(), `${tipo}: el mandato y el mes se conservan al cargar`);
      // sin límite: todos los cargos pueden ir por un tercer mandato
      ok(ctx.reelegible(), `${tipo}: reelección indefinida, puede ir por un tercer mandato`);
      anotar(tipo + " reelecto");
    } else {
      ok(S.terminoMandato && S.reel.estado === "perdio", `${tipo}: si no ganó, terminó el mandato con la reelección perdida`);
      ok(S.tray.hitos.some(h => /Perdió la reelección/.test(h.txt)), `${tipo}: hito de la reelección perdida`);
      anotar(tipo + " perdió la reelección");
    }
    res[`${tipo} gestión ${pol}`] = (res[`${tipo} gestión ${pol}`] || []).concat(gano ? "G" : "P");
  }
}

// la elección desde la pantalla final, si no se presentó durante el mandato
for (let i = 0; i < 6; i++) {
  const ctx = nuevo();
  let S = arrancar(ctx, "intendente");
  for (let g = 0; g < 60 && !S.perdio && !S.terminoMandato; g++) { mes(ctx, "intendente", S, 70); S = ctx.get(); }
  if (S.perdio) continue;
  ok(S.terminoMandato && ctx.puedeReelegirseAlFinal(), "al final se puede ir por la reelección si no se presentó");
  const ev = ctx.reelegirseAlFinal();
  ok(ev.length >= 1 && ev.some(e => e.nocheReel), "la elección desde el final tiene noche electoral");
  if (ctx.mandatoN() === 2) { ok(!S.terminoMandato && S.inicioMandato === 49, "ganar desde el final abre el segundo mandato"); anotar("final: reelecto"); }
  else { ok(S.reel.estado === "perdio" && !ctx.puedeReelegirseAlFinal(), "perdida la elección, no se vuelve a ofrecer"); anotar("final: perdió"); }
}

// rechazar la reelección: no hay elección y el mandato termina normalmente
{
  const ctx = nuevo();
  let S = arrancar(ctx, "presidente");
  let hubo = false;
  for (let g = 0; g < 60 && !S.perdio && !S.terminoMandato; g++) {
    const ev = mes(ctx, "presidente", S, 60) || []; S = ctx.get();
    for (const e of ev) { if (e.decision === "reeleccion") ctx.resolverDecision("reeleccion", "no"); if (e.nocheReel) hubo = true; }
  }
  if (!S.perdio) { ok(!hubo && S.terminoMandato && S.reel.estado === "no", "si no se presenta, no hay elección y termina el mandato"); ok(ctx.puedeReelegirseAlFinal(), "igual se ofrece al final"); }
}

console.log(JSON.stringify(res, null, 1));
if (fallas) { console.error(`${fallas} fallas`); process.exit(1); }
// partida guardada con el viejo tope de mandatos: nunca le preguntaron y ya pasó
// el cierre de listas; igual puede anotarse hasta el mes de la elección
{
  const ctx = nuevo(); let S = arrancar(ctx, "presidente"), hubo = false, pudo = false;
  for (let g = 0; g < 60 && !S.perdio && !S.terminoMandato && !hubo; g++) {
    const m = ctx.mesDelMandato();
    if (m <= 46 && !pudo) Object.assign(ctx.reel(), { decision: null, estado: null, preguntado: 0 });
    if (m === 46 && !pudo) {
      pudo = ctx.puedeAnunciarReel(); ok(pudo, "partida vieja: en el mes 46 todavía puede anotarse"); ok(ctx.anunciarReeleccion(true).ok, "partida vieja: anunciar después del cierre"); }
    const ev = mes(ctx, "presidente", S, 70) || []; S = ctx.get();
    if (ev.some(e => e.nocheReel)) hubo = true;
  }
  if (!S.perdio) { ok(pudo && hubo, "partida vieja: hubo elección de reelección"); anotar("partida vieja: elección"); }
}
// lo mismo, respondiendo la pregunta tardía que le hace el partido
{
  const ctx = nuevo(); let S = arrancar(ctx, "presidente"), pregunta = 0, hubo = false;
  for (let g = 0; g < 60 && !S.perdio && !S.terminoMandato && !hubo; g++) {
    if (ctx.mesDelMandato() <= 45) Object.assign(ctx.reel(), { decision: null, estado: null, preguntado: 0 });
    const ev = mes(ctx, "presidente", S, 70) || []; S = ctx.get();
    for (const e of ev) {
      if (e.decision === "reeleccion" && ctx.mesDelMandato() > 45) { pregunta = ctx.mesDelMandato(); ok(ctx.resolverDecision("reeleccion", "si").ok !== false, "partida vieja: responder sí a la pregunta tardía"); }
      if (e.nocheReel) hubo = true;
    }
  }
  if (!S.perdio) { ok(pregunta === 46 && hubo, `partida vieja: pregunta tardía en el mes ${pregunta} y elección`); anotar("partida vieja: pregunta tardía"); }
}
if (fallas) { console.error(`${fallas} fallas`); process.exit(1); }
console.log("Reelección: OK");
