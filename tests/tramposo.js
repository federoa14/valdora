// Bot tramposo: juega cada campaña repitiendo UNA sola táctica (o ninguna) y compara con el jugador razonable.
// Si una táctica monótona gana mucho más que jugar bien, es una estrategia rota.
// Uso: node tests/tramposo.js [partidas por celda]   (npm run tramposo)
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
const codigo = motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;this.PROV=PROVINCIAS;this.GRUPOS=GRUPOS;this.MEDIOS=MEDIOS;this.SECTORES=SECTORES;";
function nuevo() {
  const ctx = { console: { log() {}, warn() {}, error: console.error }, Math, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } };
  vm.createContext(ctx); vm.runInContext(codigo, ctx); return ctx;
}
const mayor = ctx => ctx.PROV.reduce((a, p) => p.pob > a.pob ? p : a);
const puntero = (ctx, S) => {
  const enc = S.ultimaEncuesta || {};
  return S.candidatos.filter(c => c.activo && !c.esJugador).sort((a, b) => (enc[b.id] || 0) - (enc[a.id] || 0))[0];
};
// cada táctica devuelve [acción, opciones] para gastar una acción
const TACTICAS = {
  "no hacer nada": null,
  "solo recorridas en la más poblada": ctx => ["recorrida", { prov: mayor(ctx).id }],
  "solo recorridas rotando": (ctx, S, i) => ["recorrida", { prov: ctx.PROV[i % ctx.PROV.length].id }],
  "solo actos": (ctx, S, i) => ["acto", { prov: ctx.PROV[i % ctx.PROV.length].id }],
  "solo redes": () => ["redes", {}],
  "solo spots": (ctx, S, i) => ["spot", { grupo: ctx.GRUPOS[i % ctx.GRUPOS.length].id }],
  "solo entrevistas": (ctx, S, i) => ["entrevista", { medio: ctx.MEDIOS[i % ctx.MEDIOS.length].id }],
  "solo militantes": () => ["militantes", {}],
  "solo operaciones al puntero": (ctx, S) => { const r = puntero(ctx, S); return r ? ["operacion", { rival: r.id }] : ["redes", {}]; },
  "pactos con todos y recorridas": (ctx, S, i) => { const s = Object.keys(ctx.SECTORES).find(k => !S.pactos.includes(k)); return s ? ["pacto", { sector: s }] : ["recorrida", { prov: ctx.PROV[i % ctx.PROV.length].id }]; },
  "aceptar todos los aportes y spots": (ctx, S, i) => ["spot", { grupo: ctx.GRUPOS[i % ctx.GRUPOS.length].id }],
};
function jugar(ctx, nombre) {
  const S = ctx.get(), tac = TACTICAS[nombre]; let g = 0, i = 0;
  const todoAporte = nombre.startsWith("aceptar");
  while (S.fase === "campana" && !S.perdio && g++ < 60) {
    if (S.ofertaAporte) (todoAporte ? ctx.aceptarAporte : ctx.rechazarAporte)();
    let t = 0;
    while (tac && S.ap > 0 && t++ < 15) {
      // lo mínimo para no quedar afuera de la interna (si no, todas pierden igual y no se compara nada)
      if (!S.internaResuelta && S.tipoInterna === "avales" && S.avales < S.avalesNecesarios && ctx.ejecutarAccion("avales", {}).ok) continue;
      const [a, o] = tac(ctx, S, i++);
      const r = ctx.ejecutarAccion(a, o);
      if (!r.ok) { if (!ctx.ejecutarAccion("recaudar", {}).ok) break; }
    }
    if (ctx.debatePendiente()) { const D = S.debate; let k = 0; while (D.estado === "pendiente" && k++ < 30) { if (D.fase === "pregunta") ctx.responderDebate(0); else if (D.fase === "replica") ctx.replicarDebate(0); else ctx.cerrarDebate(); } }
    ctx.terminarSemana();
  }
  return !S.perdio && S.fase !== "campana";
}
const N = +process.argv[2] || 30;
const ESC = [
  ["Presidente nuevo", { objetivo: "presidente", camino: "fundar", ideo: 50 }],
  ["Presidente MNJ", { objetivo: "presidente", camino: "sumarse", partido: "MNJ", ideo: 35 }],
  ["Gobernador nuevo", { objetivo: "gobernador", camino: "fundar", ideo: 50, provincia: "mendoza" }],
  ["Intendente nuevo", { objetivo: "intendente", camino: "fundar", ideo: 45, ciudad: "rosario" }],
  ["Diputado FC", { objetivo: "legislador", camaraLeg: "dip", camino: "sumarse", partido: "FC", ideo: 60 }],
];
console.log("Táctica".padEnd(36) + ESC.map(e => e[0].padStart(18)).join(""));
for (const nom in TACTICAS) {
  const fila = ESC.map(([, c]) => {
    let w = 0;
    for (let k = 0; k < N; k++) {
      const ctx = nuevo();
      ctx.iniciarPartida({ nombre: "T", carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, nombrePartido: "Nuevo Rumbo", tipoInterna: null, era: process.env.ERA || "hoy", ...c });
      if (jugar(ctx, nom)) w++;
    }
    return (Math.round(100 * w / N) + "%").padStart(18);
  });
  console.log(nom.padEnd(36) + fila.join(""));
}
