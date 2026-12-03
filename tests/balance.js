// Balance electoral: juega campañas completas con un jugador "razonable" y mide la tasa de victoria.
// Uso: node tests/balance.js [partidas por escenario]
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
const codigo = motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;this.PROV=PROVINCIAS;this.GRUPOS=GRUPOS;this.SECTORES=SECTORES;";
function nuevo() {
  const ctx = { console: { log() {}, warn() {}, error: console.error }, Math, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } };
  vm.createContext(ctx); vm.runInContext(codigo, ctx); return ctx;
}
// jugador razonable: interna primero, plata suficiente, recorre donde hay más votos por ganar,
// spots a los grupos grandes, fiscales, un par de pactos afines y aportes con riesgo moderado
function jugar(ctx, ideo) {
  const S = ctx.get(); let g = 0;
  const pactos = ideo < 45 ? ["sindicatos", "movimientos"] : ideo > 60 ? ["empresarios", "campo"] : ["iglesia", "empresarios"];
  while (S.fase === "campana" && !S.perdio && g++ < 60) {
    if (S.ofertaAporte) (S.riesgo < 25 ? ctx.aceptarAporte : ctx.rechazarAporte)();
    let t = 0;
    while (S.ap > 0 && t++ < 15) {
      const yo = S.jugador;
      const interna = !S.internaResuelta;
      if (interna && S.tipoInterna === "avales" && S.avales < S.avalesNecesarios) { if (ctx.ejecutarAccion("avales", {}).ok) continue; }
      if (interna && S.tipoInterna === "dedo" && S.lealtad < 95 && t <= 3) { if (ctx.ejecutarAccion("lealtad", {}).ok) continue; }
      if (interna && S.tipoInterna === "cerrada" && t <= 3) { if (ctx.ejecutarAccion("comites", {}).ok) continue; }
      if (yo.plata < 1) { ctx.ejecutarAccion("recaudar", {}); continue; }
      const np = pactos.find(p => !S.pactos.includes(p));
      if (np && S.pactos.length < 2 && Math.random() < 0.3) { ctx.ejecutarAccion("pacto", { sector: np }); continue; }
      if (yo.fiscales < 0.7 && Math.random() < 0.4) { ctx.ejecutarAccion("militantes", {}); continue; }
      const r = Math.random();
      if (r < 0.15 && yo.plata >= 3.5) { ctx.ejecutarAccion("spot", { grupo: ["media", "informales", "jovenes", "trabajadores"][Math.floor(Math.random() * 4)] }); continue; }
      if (r < 0.3) { ctx.ejecutarAccion("redes", {}); continue; }
      let best = ctx.PROV[0], bv = -1;
      for (const p of ctx.PROV) { const v = p.pob * (1.05 - yo.know[p.id]) * (0.7 + 0.6 * Math.random()); if (v > bv) { bv = v; best = p; } }
      ctx.ejecutarAccion("recorrida", { prov: best.id });
    }
    if (ctx.debatePendiente()) { const D = S.debate; let k = 0; while (D.estado === "pendiente" && k++ < 30) { if (D.fase === "pregunta") ctx.responderDebate(Math.floor(Math.random() * 3)); else if (D.fase === "replica") ctx.replicarDebate(Math.floor(Math.random() * 3)); else ctx.cerrarDebate(); } }
    ctx.terminarSemana();
  }
  if (process.env.DBG) { const R=S.resultadoGeneral; if (R) { const o=Object.entries(R.nac).sort((a,b)=>b[1]-a[1]); console.error(S.log.filter(l=>l.tipo==="malo").map(l=>"   - "+l.txt.slice(0,90)).join("\n")); console.error(S.cfg.objetivo, S.cfg.camino, o.map(([k,v])=>k+":"+v.toFixed(1)).join(" "), "know", (Object.values(S.jugador.know).reduce((a,b)=>a+b,0)/ctx.PROV.length).toFixed(2), "img", S.jugador.imagen.toFixed(1)); } else console.error(S.cfg.objetivo, "sin general:", S.motivoDerrota); }
  return S.perdio ? (/interna|PASO del|avales|dedo|eligió|Perdiste la interna/.test(S.motivoDerrota || "") ? "interna" : "general") : "gano";
}
const N = +process.argv[2] || 60;
const ESC = [
  ["Presidente, sumarse MNJ (PASO)", { objetivo: "presidente", camino: "sumarse", partido: "MNJ", ideo: 35 }],
  ["Presidente, sumarse UR (cerrada)", { objetivo: "presidente", camino: "sumarse", partido: "UR", ideo: 50 }],
  ["Presidente, sumarse FC (dedo)", { objetivo: "presidente", camino: "sumarse", partido: "FC", ideo: 62 }],
  ["Presidente, partido nuevo", { objetivo: "presidente", camino: "fundar", ideo: 50 }],
  ["Gobernador, sumarse", { objetivo: "gobernador", camino: "sumarse", partido: "MNJ", ideo: 40, provincia: "cordoba" }],
  ["Gobernador, partido nuevo", { objetivo: "gobernador", camino: "fundar", ideo: 50, provincia: "mendoza" }],
  ["Intendente, sumarse", { objetivo: "intendente", camino: "sumarse", partido: "UR", ideo: 50, ciudad: "parana" }],
  ["Intendente, partido nuevo", { objetivo: "intendente", camino: "fundar", ideo: 45, ciudad: "rosario" }],
  ["Diputado, sumarse", { objetivo: "legislador", camaraLeg: "dip", camino: "sumarse", partido: "FC", ideo: 60 }],
  ["Diputado, partido nuevo", { objetivo: "legislador", camaraLeg: "dip", camino: "fundar", ideo: 45 }],
  ["Senador, partido nuevo", { objetivo: "legislador", camaraLeg: "sen", camino: "fundar", ideo: 50 }],
];
let tot = 0, totG = 0;
for (const [nom, c] of ESC) {
  const r = { gano: 0, interna: 0, general: 0 };
  for (let i = 0; i < N; i++) {
    const ctx = nuevo();
    ctx.iniciarPartida({ nombre: "B", carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, nombrePartido: "Nuevo Rumbo", tipoInterna: null, era: process.env.ERA || "hoy", ...c });
    r[jugar(ctx, c.ideo)]++;
  }
  tot += N; totG += r.gano;
  console.log(`${nom.padEnd(36)} gana ${String(Math.round(100 * r.gano / N)).padStart(3)}%  · pierde interna ${Math.round(100 * r.interna / N)}% · pierde general ${Math.round(100 * r.general / N)}%`);
}
const total = Math.round(100 * totG / tot);
console.log(`TOTAL: gana ${total}%`);
// guardia contra regresiones: BAL_MIN=45 npm run balance falla si el jugador razonable gana menos que eso
if (process.env.BAL_MIN && total < +process.env.BAL_MIN) { console.error(`FALLA: la tasa de victoria (${total}%) quedó debajo de ${process.env.BAL_MIN}%`); process.exit(1); }
