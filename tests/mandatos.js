// Balance del gobierno: arranca cada cargo ya electo y juega el mandato completo con distintos estilos.
// Mide cuántos mandatos se terminan, cuánto duran los que caen, por qué caen y cómo quedan los indicadores.
// Uso: node tests/mandatos.js [mandatos por celda]   (npm run mandatos; ERA=2001 para otra era)
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
const codigo = motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") +
  "\nthis.get=()=>S;this.DILEMAS=DILEMAS;this.DL=DILEMAS_LOCAL;this.DB=DILEMAS_BLOQUE;";
function nuevo() {
  const ctx = { console: { log() {}, warn() {}, error: console.error }, Math, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } };
  vm.createContext(ctx); vm.runInContext(codigo, ctx); return ctx;
}
const azar = n => Math.floor(Math.random() * n);
// estilos de gobierno: qué opción elige en cada expediente y qué tan seguido legisla
const ESTILOS = {
  "prudente": { op: () => 1, ley: 0.5 },
  "al azar": { op: n => azar(n), ley: 0.5 },
  "siempre la primera": { op: () => 0, ley: 0.5 },
  "siempre la última": { op: n => n - 1, ley: 0.5 },
};
function ley(ctx, p) {
  if (Math.random() > p) return;
  const cat = ctx.catalogoSegunCargo(); if (!cat || !cat.length) return;
  const b = cat[azar(cat.length)];
  ctx.presentarLey(ctx.redactarLey(b.id, { intensidad: "suave" }), {});
  const E = ctx.get().leyes; if (E && E.vetoPend) ctx.resolverVetoLey("promulgar");
}
function mandato(cargo, estilo) {
  const ctx = nuevo(), E = ESTILOS[estilo];
  const obj = cargo === "senador" || cargo === "diputado" ? "legislador" : cargo;
  ctx.iniciarPartida({ nombre: "M", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, objetivo: obj, camaraLeg: cargo === "senador" ? "sen" : "dip",
    camino: "sumarse", partido: "MNJ", tipoInterna: null, era: process.env.ERA || "hoy" });
  const S = ctx.get();
  S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo));
  if (cargo === "presidente") ctx.iniciarGobierno();
  else if (obj === "legislador") { S.bancasLista = { yo: 2 }; ctx.iniciarLegislatura(2); }
  else ctx.iniciarGobiernoLocal();
  let t = 0;
  for (; !S.perdio && !S.terminoMandato && t < 60; t++) {
    if (cargo === "presidente") {
      if (S.decisionInicial) ctx.elegirMinistroEco(["ortodoxo", "heterodoxo"][azar(2)]);
      (S.expedientes || []).forEach((e, j) => { if (!e.resuelto) ctx.resolverExpediente(j, Math.min(E.op(ctx.DILEMAS.find(d => d.id === e.id).opciones.length), 9)); });
      ley(ctx, E.ley);
      if (S.decisionPendiente) ctx.resolverDecision(S.decisionPendiente, S.decisionPendiente === "saqueos" ? "asistencia" : "aceptar");
      ctx.terminarTrimestre();
    } else if (obj === "legislador") {
      S.expLeg.forEach((e, j) => { if (!e.resuelto) ctx.resolverExpBloque(j, E.op(ctx.DB.find(d => d.id === e.id).opciones.length)); });
      S.proyLeg.forEach((p, j) => ctx.resolverProyecto(j, ["favor", "negociar", "contra"][azar(3)]));
      ley(ctx, E.ley);
      ctx.finTrimestreLeg();
    } else {
      S.expedientesLocal.forEach((e, j) => { if (!e.resuelto) ctx.resolverExpLocal(j, E.op(ctx.DL[obj].find(d => d.id === e.id).opciones.length)); });
      ley(ctx, E.ley);
      ctx.finTrimestreLocal();
    }
  }
  const ind = S.ind || {};
  return { ok: !S.perdio, turnos: t, motivo: S.perdio ? String(S.motivoDerrota || "sin motivo").slice(0, 70) : null,
    imagen: ind.imagen, inflacion: ind.inflacion, tension: ind.tension, pobreza: ind.pobreza };
}
const N = +process.argv[2] || 20;
const CARGOS = ["presidente", "gobernador", "intendente", "diputado", "senador"];
const motivos = {};
console.log("Cargo".padEnd(12) + Object.keys(ESTILOS).map(e => e.padStart(20)).join("") + "   imagen final (prom.)");
for (const cargo of CARGOS) {
  let imgs = [];
  const fila = Object.keys(ESTILOS).map(estilo => {
    let ok = 0, tur = 0;
    for (let i = 0; i < N; i++) {
      const r = mandato(cargo, estilo);
      if (r.ok) ok++; else { tur += r.turnos; const k = cargo + ": " + r.motivo.replace(/[\d.,]+%?/g, "#"); motivos[k] = (motivos[k] || 0) + 1; }
      if (isFinite(r.imagen)) imgs.push(r.imagen);
    }
    const caen = N - ok;
    return (`${Math.round(100 * ok / N)}%` + (caen ? ` (caen mes ${Math.round(tur / caen)})` : "")).padStart(20);
  });
  const prom = imgs.length ? (imgs.reduce((a, b) => a + b, 0) / imgs.length).toFixed(0) : "-";
  console.log(cargo.padEnd(12) + fila.join("") + `   ${prom}`);
}
console.log("\nTerminan el mandato (%), y entre paréntesis el mes promedio (de 48) en que caen los que no terminan.");
const top = Object.entries(motivos).sort((a, b) => b[1] - a[1]).slice(0, 10);
if (top.length) { console.log("\nMotivos de caída más frecuentes:"); for (const [k, v] of top) console.log(`  ${String(v).padStart(4)}  ${k}`); }
