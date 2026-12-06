// Prueba del trámite parlamentario: expediente, giro a comisiones, dictamen,
// orden del día, revisora con art. 81, pedidos sobre el expediente y pedidos de informes.
// Uso: node tests/tramite.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
let fallas = 0;
const ok = (c, m) => { if (!c) { fallas++; console.log("FALLA: " + m); } else console.log("ok: " + m); };

function nuevo(obj, extra = {}) {
  const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } };
  vm.createContext(ctx);
  vm.runInContext(motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;", ctx);
  ctx.iniciarPartida({ nombre: "T", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, objetivo: obj, camaraLeg: extra.cam || "dip", camino: "sumarse", partido: "MNJ", tipoInterna: null, era: "hoy" });
  const S = ctx.get();
  S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo));
  if (obj === "presidente") ctx.iniciarGobierno();
  else if (obj === "legislador") { S.bancasLista = { yo: 1 }; ctx.iniciarLegislatura(1); }
  else ctx.iniciarGobiernoLocal();
  S.agenda = 20; S.accionesLeg = 20;
  return { ctx, S };
}
const run = (ctx, code) => vm.runInContext(code, ctx);
const presentar = (ctx, id, op = {}) => ctx.presentarLey(ctx.redactarLey(id || ctx.catalogoSegunCargo()[0].id, op), {});
const mio = S => S.leyes.tram.find(l => l.propia && l.exp);

// 1) presentar: número de expediente y giro, sin dictamen en el mismo mes
for (const obj of ["intendente", "gobernador", "presidente", "legislador"]) {
  const { ctx, S } = nuevo(obj);
  const r = presentar(ctx);
  const l = mio(S);
  ok(l && /Expte\./.test(l.exp.num) && l.exp.giros.length >= 1 && l.exp.giros.every(g => g.pres && g.nombre), `${obj}: el proyecto entra con número de expediente y se gira a comisiones (${l && l.exp.num}; ${l && l.exp.giros.map(g => g.nombre).join(", ")})`);
  ok(l && l.exp.fase === "comision" && !l.exp.giros.some(g => g.dict) && /mesa de entradas/i.test(r.msg), `${obj}: no hay dictamen el mismo mes que se presenta`);
}

// 2) un proyecto que cuesta plata también va a Hacienda / Presupuesto
{ const { ctx, S } = nuevo("intendente");
  presentar(ctx, "boletoEstudiantil");
  ok(mio(S).exp.giros.some(g => /Hacienda/.test(g.nombre)), "ordenanza con costo: giro a Hacienda y Presupuesto"); }

// 3) comisión con dictamen → orden del día → se vota el mes siguiente (Concejo unicameral)
{ let llego = false, votoMesSiguiente = true;
  for (let k = 0; k < 15 && !llego; k++) {
    const { ctx, S } = nuevo("intendente");
    presentar(ctx, "presupuestoParticipativo");
    const l = mio(S);
    l.exp.acuerdos = { FC: 60, UR: 60, LY: 60 }; l.exp.emplazado = S.mes + 5;
    for (let m = 0; m < 6 && S.leyes.tram.includes(l); m++) {
      const antes = l.exp.fase;
      ctx.finTrimestreLocal();
      if (antes === "comision" && l.exp.fase === "orden" && l.estado !== "comision") votoMesSiguiente = false;
      if (l.estado === "sanc") llego = true;
    }
  }
  ok(llego && votoMesSiguiente, "con dictamen entra en el orden del día y el Concejo la sanciona después"); }

// 4) Congreso: media sanción, revisora con nuevas comisiones; vuelta a origen por art. 81
{ const { ctx, S } = nuevo("presidente");
  presentar(ctx, "conocimiento");
  const l = mio(S); const cam0 = l.camara;
  l.exp.fase = "orden"; l.exp.ordenMes = S.mes - 1; l.exp.acuerdos = { FC: 80, UR: 80, LY: 80, PROV: 80, FT: 80 };
  const r = ctx.avanzarLey(l);
  ok(l.exp.enRevisora && l.exp.camRev !== cam0 && l.exp.fase === "comision" && l.exp.giros.every(g => g.cam === l.exp.camRev) && /Media sanción/.test(r.msg), "media sanción: pasa a la revisora y se gira a sus comisiones");
  // forzar una vuelta con cambios y aceptar
  l.exp.fase = "vuelta"; l.exp.enRevisora = false; l.exp.vuelta = { mes: S.mes, dosTercios: false, decision: null };
  const r2 = ctx.pedidoTramite(l.uid, "vuelta", "aceptar");
  ok(l.estado === "sanc" || l.estado === "rech", `art. 81: la cámara de origen decide sobre los cambios (${r2.msg.slice(0, 70)}…)`); }

// 5) pedidos sobre el expediente: negociar, preferencia, emplazamiento, funcionario, cambios
{ const { ctx, S } = nuevo("presidente");
  presentar(ctx, "conocimiento");
  const l = mio(S); const k = Object.keys(S.dip).find(x => x !== "MNJ" && S.dip[x] > 0);
  const p0 = ctx.probBloqueLey(k, l, ctx.ctxLey());
  l.exp.acuerdos[k] = 28;
  ok(ctx.probBloqueLey(k, l, ctx.ctxLey()) > p0, "un acuerdo con un bloque sube su chance de votar a favor");
  const ag = S.agenda;
  const f = ctx.pedidoTramite(l.uid, "funcionario");
  ok(S.agenda === ag - 1 && l.exp.funcMes === S.mes && l.exp.apoyoCom > 0 && f.msg, "mandar al ministro a la comisión ocupa agenda y suma apoyo");
  const f2 = ctx.pedidoTramite(l.uid, "funcionario");
  ok(/ya fueron/.test(f2.msg) && S.agenda === ag - 1, "una sola visita a la comisión por mes");
  const pr = ctx.pedidoTramite(l.uid, "preferencia");
  ok(pr.pasos.length === 1 && l.exp.prefUsada, "moción de preferencia: se vota en el recinto");
  const em = ctx.pedidoTramite(l.uid, "emplazamiento");
  ok(em.pasos.length === 1 && l.exp.emplUsado, "emplazamiento a comisiones: se vota con mayoría absoluta");
  const n = ctx.pedidoTramite(l.uid, "negociar", Object.keys(S.dip).find(x => x !== "MNJ" && x !== k && S.dip[x] > 0), "obras");
  ok(n.msg && /Acuerdo|no aceptó/.test(n.msg), "negociar con un bloque: obras para sus distritos");
  S.agenda = 0;
  ok(/agenda/.test(ctx.pedidoTramite(l.uid, "negociar", k, "cargos").msg), "sin agenda no se negocia");
  S.agenda = 5;
  l.exp.pedidoCambios = { id: l.exp.giros[0].id, mes: S.mes, firmas: 10, maj: 16 };
  const id0 = l.ideo;
  ctx.pedidoTramite(l.uid, "cambios", "aceptar");
  ok(!l.exp.pedidoCambios && l.exp.giros[0].bonus >= 25 && Math.abs(l.ideo - 50) <= Math.abs(id0 - 50), "aceptar los cambios de la comisión modera el texto y acerca la firma"); }

// 6) sobre tablas: con expediente solo saltea la comisión de la cámara donde está
{ const { ctx, S } = nuevo("presidente");
  presentar(ctx, "teletrabajo");
  const l = mio(S); l.exp.acuerdos = { FC: 90, UR: 90, LY: 90, PROV: 90, FT: 90 };
  S.leyes.mes = 0; ctx.tratarSobreTablas(l.uid);
  ok(l.estado === "rech" || (l.exp.enRevisora && l.estado === "comision"), "sobre tablas en el Congreso: si sale, solo es media sanción"); }

// 7) pedidos de informes al Ejecutivo cuando la oposición tiene mayoría
{ const { ctx, S } = nuevo("intendente");
  for (const k in S.leg) S.leg[k] = k === "MNJ" ? 2 : 6;
  let llego = false;
  for (let m = 0; m < 30 && !llego; m++) { ctx.finTrimestreLocal(); if (S.tramite.informes.some(i => i.estado === "pendiente")) llego = true; if (S.perdio || S.terminoMandato) break; }
  ok(llego, "con mayoría opositora el Concejo aprueba pedidos de informes");
  const i = S.tramite.informes.find(x => x.estado === "pendiente");
  if (i) { S.agenda = 3; const lg = S.ind.legitimidad; const r = ctx.responderInforme(i.uid, "completo"); ok(i.estado === "respondido" && S.agenda === 2 && r.msg, "contestar el pedido por escrito ocupa un casillero"); }
  // vencer un pedido sin respuesta
  S.tramite.informes.push({ uid: 999, tema: "x", desde: S.mes, plazo: S.mes - 1, estado: "pendiente" });
  const lg = S.ind.legitimidad;
  run(ctx, "procesarInformes(ctxLey())");
  ok(S.tramite.informes.find(x => x.uid === 999).estado === "vencido" && S.ind.legitimidad < lg, "un pedido que vence sin respuesta cuesta legitimidad"); }

// 8) jefe de bloque: pedido de informes y declaración
{ const { ctx, S } = nuevo("legislador");
  const a = S.accionesLeg;
  const r = ctx.accionLeg("informes"); ok(r.msg && S.accionesLeg === a - 1, "legislador: pedido de informes al Ejecutivo usa una acción");
  const d = ctx.accionLeg("declaracion"); ok(d.msg && S.accionesLeg === a - 2, "legislador: proyecto de declaración");
  ok(/Ya presentaste/.test(ctx.accionLeg("declaracion").msg), "una declaración por mes"); }

// 9) partida vieja: un proyecto propio sin expediente lo recibe al pasar el mes y el guardado se puede cargar
{ const { ctx, S } = nuevo("gobernador");
  presentar(ctx);
  const l = mio(S); delete l.exp; delete S.tramite;
  ctx.finTrimestreLocal();
  ok(!S.leyes.tram.includes(l) || l.exp, "partida vieja: el proyecto en trámite recibe su expediente");
  ok(S.tramite && Array.isArray(S.tramite.informes), "partida vieja: se crea el estado de pedidos de informes"); }

if (fallas) { console.log(`${fallas} pruebas del trámite fallaron`); process.exit(1); }
console.log("OK: trámite parlamentario");
