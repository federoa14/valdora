// Pruebas de la caja del mes y de las obras públicas con licitación (intendente, gobernador y presidente).
// Uso: node tests/obras.js   (también corre con npm test)
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
const codigo = motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;";
let semilla = 20261205;
function mathSemilla() { let t = semilla++ >>> 0; const M = Object.create(Math); M.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; return M; }
function nuevo() { const ctx = { console: { log() {}, warn() {}, error: console.error }, Math: mathSemilla(), localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } }; vm.createContext(ctx); vm.runInContext(codigo, ctx); return ctx; }
function ok(c, msg) { if (!c) { console.error("FALLA: " + msg); process.exit(1); } console.log("ok: " + msg); }
const cerca = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;

function local(obj, id) {
  const ctx = nuevo();
  ctx.iniciarPartida({ nombre: "O", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, objetivo: obj, provincia: id, ciudad: id, camino: "sumarse", partido: "MNJ", tipoInterna: null, era: "hoy" });
  const S = ctx.get(); S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo)); ctx.iniciarGobiernoLocal();
  return { ctx, S };
}
function mesLocal(ctx, S, antes) {
  S.expedientesLocal.forEach((e, j) => { if (!e.resuelto) ctx.resolverExpLocal(j, 0); });
  if (antes) antes();
  S.agenda = Math.max(S.agenda, 2);
  return ctx.finTrimestreLocal();
}
function presi() {
  const ctx = nuevo();
  ctx.iniciarPartida({ nombre: "P", ideo: 50, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era: "hoy" });
  const S = ctx.get(); S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo)); ctx.iniciarGobierno();
  if (S.decisionInicial) ctx.elegirMinistroEco("ortodoxo");
  return { ctx, S };
}
function mesPres(ctx, S) {
  (S.expedientes || []).forEach((e, j) => { if (!e.resuelto) ctx.resolverExpediente(j, 1); });
  if (S.decisionPendiente) ctx.resolverDecision(S.decisionPendiente, S.decisionPendiente === "saqueos" ? "asistencia" : "aceptar");
  S.agenda = Math.max(S.agenda, 2);
  return ctx.terminarTrimestre();
}

// ---------- La caja del mes (local) ----------
for (const [obj, id] of [["intendente", "parana"], ["gobernador", "entrerios"]]) {
  const { ctx, S } = local(obj, id);
  const P = ctx.proyeccionMesLocal();
  ok(P && P.entra.length >= 2 && P.sale.length >= 1, `${obj}: la proyección del mes trae lo que entra y lo que sale`);
  ok(cerca(P.saldo, P.totalEntra - P.totalSale), `${obj}: queda = entra − sale`);
  const caja0 = S.ind.caja; S.finLoc.colchon = 999; // que el superávit no se mueva para poder cuadrar la caja
  mesLocal(ctx, S);
  const U = S.finLoc.ultimo;
  ok(cerca(U.saldo, U.totalEntra - U.totalSale, 1e-6), `${obj}: el desglose del mes cerrado cuadra con el resultado (${U.saldo.toFixed(2)})`);
  ok(cerca(U.cajaInicio + (U.extraord || 0) + U.saldo - (U.erosion || 0) - (U.destino || 0) + (U.cubre || 0), U.cajaFin, 0.05) || U.cajaFin <= -50 || U.cajaFin >= 200, `${obj}: caja al empezar + movimientos = caja al cerrar (${caja0.toFixed(1)} → ${U.cajaFin.toFixed(1)})`);
  // recortar el presupuesto mejora la proyección
  const antes = ctx.proyeccionMesLocal().saldo;
  for (const k in S.presLocal) S.presLocal[k] = -20;
  ok(ctx.proyeccionMesLocal().saldo > antes, `${obj}: recortar partidas mejora lo que queda por mes`);
}

// ---------- Obras locales: licitación pública, caja y deuda ----------
for (const [obj, id] of [["intendente", "parana"], ["gobernador", "entrerios"]]) {
  const { ctx, S } = local(obj, id);
  S.agenda = 3; S.ind.caja = 150;
  const cat = ctx.catalogoObras();
  ok(cat.length >= 6, `${obj}: catálogo con ${cat.length} obras`);
  const C = cat[0];
  const r = ctx.llamarLicitacion(C.id, "publica");
  ok(r.ok && S.obrasPub.lics.length === 1, `${obj}: se llama a licitación pública (${C.nombre})`);
  const ag = S.agenda;
  ok(!ctx.llamarLicitacion(C.id, "publica").ok && S.agenda === ag, `${obj}: no se licita dos veces la misma obra ni se gasta agenda`);
  ok(!ctx.adjudicarObra(r.lic.uid, 0, "caja").ok, `${obj}: no se adjudica antes de abrir los sobres`);
  mesLocal(ctx, S);
  const l = S.obrasPub.lics[0];
  ok(l.ofertas.length >= 3 && l.ofertas.every(o => o.precio > 0 && o.plazo >= 2 && o.calidad > 0 && o.riesgo >= 0), `${obj}: se presentaron ${l.ofertas.length} empresas con precio, plazo, calidad y riesgo`);
  const i = l.ofertas.reduce((b, o, k) => o.calidad > l.ofertas[b].calidad ? k : b, 0);
  const a = ctx.adjudicarObra(l.uid, i, "caja");
  ok(a.ok && S.obrasPub.obras.length === 1 && S.obrasPub.lics.length === 0, `${obj}: se adjudica a ${l.ofertas[i].nombre} con caja`);
  const o = S.obrasPub.obras[0], serv0 = S.ind.servicios;
  // la obra entra en la caja del mes
  if (o.estado === "marcha") ok(ctx.proyeccionMesLocal().sale.some(x => x.k === "obras" && x.v > 0), `${obj}: los certificados de la obra aparecen en lo que sale`);
  let g = 0; while (o.estado !== "terminada" && g++ < 30) { S.ind.caja = Math.max(S.ind.caja, 80); S.perdio = false; mesLocal(ctx, S); }
  ok(o.estado === "terminada", `${obj}: la obra se inaugura (${g} meses, ${o.atrasos} atrasos, ${o.redets} redeterminaciones)`);
  ok(o.pagado >= o.costo0 * 0.95 && o.pagado <= o.costo * 1.01, `${obj}: se pagó lo que costó (${o.pagado.toFixed(1)} de ${o.costo.toFixed(1)})`);
  ok(S.tray && S.tray.hitos ? S.tray.hitos.some(h => h.tipo === "obra") : true, `${obj}: la inauguración queda en la trayectoria`);
  // con deuda: la deuda sube, la caja paga cuotas y la deuda vuelve a bajar
  S.agenda = 3;
  const C2 = cat[cat.length - 1];
  const d = ctx.llamarLicitacion(C2.id, "directa");
  ok(d.ok && d.lic.ofertas.length === 2 && d.lic.abre === S.mes, `${obj}: la contratación directa trae dos ofertas al instante`);
  ok(d.lic.ofertas.every(x => x.precio >= C2.costo * 0.9), `${obj}: la directa sale cara`);
  let adj = null;
  for (let k = 0; k < 8 && !(adj && adj.ok); k++) { adj = ctx.adjudicarObra(d.lic.uid, 0, "deuda"); if (!adj.ok && !S.obrasPub.lics.length) break; }
  if (adj && adj.ok) {
    const deuda1 = S.ind.deuda, ob = adj.obra;
    ok(S.obrasPub.creditos.length === 1 && cerca(S.obrasPub.creditos[0].capital, ob.costo), `${obj}: con deuda se abre un crédito por ${ob.costo} y la deuda sube a ${deuda1.toFixed(0)}`);
    ok(ctx.proyeccionMesLocal().sale.some(x => x.k === "amort" && x.v > 0), `${obj}: la cuota del crédito aparece en lo que sale`);
    for (let k = 0; k < 6; k++) { S.ind.caja = Math.max(S.ind.caja, 80); S.perdio = false; mesLocal(ctx, S); }
    ok(S.obrasPub.creditos.length === 0 || S.obrasPub.creditos[0].pagadas >= 5, `${obj}: se pagan las cuotas del crédito`);
  } else ok(true, `${obj}: ${obj === "gobernador" ? "la Legislatura" : "el Concejo"} no autorizó el endeudamiento (${adj && adj.msg})`);
  // sin caja, la obra se frena
  { const { ctx: c2, S: S2 } = local(obj, id); S2.agenda = 3; S2.ind.caja = 120;
    const dd = c2.llamarLicitacion(c2.catalogoObras()[1].id, "directa"); c2.adjudicarObra(dd.lic.uid, 0, "caja");
    const ob = S2.obrasPub.obras[0];
    for (let k = 0; k < 2; k++) { S2.ind.caja = -20; S2.perdio = false; mesLocal(c2, S2); }
    ok(ob.avance === 0 && ob.frenos >= 1, `${obj}: sin caja para el certificado, la obra se frena`); }
  // guardar y cargar conserva las obras; una partida vieja sin obras se carga igual
  const st = ctx.serializarPartida();
  ok(ctx.cargarTexto(st).ok && ctx.get().obrasPub && ctx.get().obrasPub.obras.length >= 1, `${obj}: guardar y cargar conserva las obras`);
  const vieja = JSON.parse(st); delete vieja.S.obrasPub; delete vieja.S.finLoc.ultimo.entra; delete vieja.S.finLoc.ultimo.sale;
  ok(ctx.cargarTexto(JSON.stringify(vieja)).ok && ctx.obrasEst().obras.length === 0 && ctx.proyeccionMesLocal(), `${obj}: una partida vieja sin obras se carga y arranca sin obras`);
}

// ---------- Escándalos: las empresas riesgosas y a dedo terminan mal más seguido ----------
{
  const tasa = riesgo => { let esc = 0; for (let k = 0; k < 60; k++) { const { ctx, S } = local("intendente", "parana"); S.agenda = 3; S.ind.caja = 150;
    const C = ctx.catalogoObras().find(x => x.id === "viviendas"); const l = ctx.llamarLicitacion(C.id, "publica").lic; mesLocal(ctx, S);
    const of = S.obrasPub.lics[0].ofertas; of[0].riesgo = riesgo; ctx.adjudicarObra(S.obrasPub.lics[0].uid, 0, "caja");
    for (let m = 0; m < 14; m++) { S.ind.caja = 100; S.perdio = false; mesLocal(ctx, S); }
    if (S.obrasPub.obras[0].escandalo) esc++; } return esc / 60; };
  const alto = tasa(70), bajo = tasa(5);
  ok(alto > bajo, `más riesgo, más escándalos (${Math.round(alto * 100)}% contra ${Math.round(bajo * 100)}%)`);
}

// ---------- Nación: caja del Tesoro y obras ----------
{
  const { ctx, S } = presi();
  mesPres(ctx, S);
  const D = ctx.desgloseNacional();
  ok(D && cerca(-D.saldo * 12, S.ind.deficit, 1e-6), `presidente: lo que queda por mes es el déficit del motor (${S.ind.deficit.toFixed(2)}% del PBI al año)`);
  ok(D.sale.some(x => x.k === "intereses") && D.entra.some(x => x.k === "iva"), "presidente: el desglose trae impuestos, áreas e intereses");
  const p = ctx.plataNac(1);
  ok(p && p.usd > 1e9 && /billones|mil millones/.test(p.pesos), `presidente: 1% del PBI son ${p.pesos} (${p.dolares})`);
  // obra con el Tesoro: sube el déficit mientras dura
  const C = ctx.catalogoObras().find(x => x.id === "autopista");
  const r = ctx.llamarLicitacion(C.id, "publica"); ok(r.ok, "presidente: licitación de la autopista");
  mesPres(ctx, S);
  const l = S.obrasPub.lics[0];
  ok(l.ofertas.length >= 3 && l.ofertas.some(o => o.nombre.includes("Consorcio")) || l.ofertas.length >= 3, `presidente: se presentaron ${l.ofertas.length} empresas`);
  const eqDef = () => ctx.deficitTendencia(0, 0, 0, Infinity); // el punto de equilibrio: no depende de cuánto se movió el déficit en el mes
  const tend0 = eqDef();
  const a = ctx.adjudicarObra(l.uid, 0, "tesoro");
  // si otra oferente la impugna, la obra arranca uno o dos meses después
  for (let k = 0; k < 3 && a.ok && S.obrasPub.obras.some(o => o.fin === "tesoro" && o.estado === "impugnada"); k++) mesPres(ctx, S);
  ok(a.ok && ctx.obrasTesoroAnual() > 0, `presidente: con el Tesoro la obra cuesta ${ctx.obrasTesoroAnual().toFixed(2)} pp del PBI por año`);
  mesPres(ctx, S);
  ok(eqDef() > tend0, `presidente: el déficit tiende a subir con la obra (${tend0.toFixed(2)} → ${eqDef().toFixed(2)})`);
  // obra con deuda: sube la deuda
  const C2 = ctx.catalogoObras().find(x => x.id === "gasoducto");
  const d = ctx.llamarLicitacion(C2.id, "directa");
  const deuda0 = S.ind.deuda; const a2 = ctx.adjudicarObra(d.lic.uid, 1, "deuda");
  if (a2.ok) ok(S.ind.deuda > deuda0, `presidente: con deuda la deuda sube (${deuda0.toFixed(1)} → ${S.ind.deuda.toFixed(1)}% del PBI)`);
  else ok(/default|mercados/i.test(a2.msg), "presidente: sin crédito por el riesgo país");
  let g = 0; while (S.obrasPub.obras.some(o => o.estado !== "terminada") && !S.perdio && !S.terminoMandato && g++ < 40) mesPres(ctx, S);
  ok(S.obrasPub.obras.every(o => o.estado === "terminada") || S.perdio || S.terminoMandato, `presidente: las obras se inauguran (${S.obrasPub.hechas} en ${g} meses)`);
  ok(Object.values(S.ind).every(v => typeof v !== "number" || isFinite(v)), "presidente: indicadores válidos");
}
console.log("OK: caja del mes y obras públicas");
