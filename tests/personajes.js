// Personajes que vuelven y segundas partes. Uso: node tests/personajes.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
function ctx() {
  const c = { console, Math, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } };
  vm.createContext(c);
  vm.runInContext(motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;this.SIGUE=SIGUE;this.D=DILEMAS;this.DL=DILEMAS_LOCAL;this.EP=EXP_PERSONAJES;", c);
  return c;
}
function presidente() {
  const c = ctx();
  c.iniciarPartida({ nombre: "A", ideo: 50, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era: "hoy" });
  const S = c.get(); S.resultadoGeneral = c.resultadosNacionales(S.candidatos.filter(x => x.activo)); c.iniciarGobierno();
  if (S.decisionInicial) c.elegirMinistroEco("ortodoxo");
  return c;
}
const errores = [], mal = m => errores.push(m);
const mes = c => { const S = c.get(); S.expedientes.forEach((e, j) => { if (!e.resuelto) c.resolverExpediente(j, 2); }); if (S.decisionPendiente) c.resolverDecision(S.decisionPendiente, S.decisionPendiente === "saqueos" ? "asistencia" : "aceptar"); return c.terminarTrimestre(); };

// todas las segundas partes apuntan a expedientes que existen en algún mazo
{
  const c = ctx();
  const todos = [...c.D, ...c.DL.intendente, ...c.DL.gobernador].map(d => d.id);
  for (const id in c.SIGUE) { if (!todos.includes(id)) mal("SIGUE desde un expediente que no existe: " + id); for (const op in c.SIGUE[id]) if (!todos.includes(c.SIGUE[id][op][0])) mal("segunda parte inexistente: " + c.SIGUE[id][op][0]); }
}
// cada segunda parte nacional llega a su mes, aunque el azar no la elija
for (const [orig, ops] of Object.entries(ctx().SIGUE)) {
  const c = presidente(), S = c.get();
  if (!c.D.find(d => d.id === orig)) continue;
  const op = +Object.keys(ops)[0], [sec, en] = ops[op];
  S.expedientes = [{ id: orig, resuelto: false }];
  c.resolverExpediente(0, op);
  let llego = false;
  for (let g = 0; g <= en && !S.perdio && !S.terminoMandato; g++) {
    // no resolver la secuela para poder verla
    if (S.expedientes.some(e => e.id === sec)) { llego = true; break; }
    S.expedientes.forEach((e, j) => { if (!e.resuelto) c.resolverExpediente(j, 2); });
    if (S.decisionPendiente) c.resolverDecision(S.decisionPendiente, S.decisionPendiente === "saqueos" ? "asistencia" : "aceptar");
    c.terminarTrimestre();
  }
  if (!S.perdio && !llego && !S.expedientes.some(e => e.id === sec)) mal(`la segunda parte ${sec} no llegó tras ${orig}`);
  const j = S.expedientes.findIndex(e => e.id === sec && !e.resuelto);
  if (j >= 0) { const r = c.resolverExpediente(j, 0); if (!r || !r.msg) mal("la segunda parte no dio resultado: " + sec); }
}
// Vidaurre se acuerda de cómo lo trataste
{
  const c = presidente(), S = c.get();
  S.expedientes = [{ id: "periodista", resuelto: false }]; c.resolverExpediente(0, 1); // lo acusaste de operar
  const d = c.D.find(x => x.id === "per_vidaurre");
  if (d.cond(S) && S.riesgo <= 4 && S.trimestre <= 3) mal("Vidaurre vuelve demasiado pronto");
  S.riesgo = 10;
  if (!d.cond(S)) mal("Vidaurre no vuelve después de acusarlo");
  if (!/acusaste/.test(d.texto)) mal("Vidaurre no recuerda que lo acusaste: " + d.texto);
  S.expedientes = [{ id: "per_vidaurre", resuelto: false }]; c.resolverExpediente(0, 0);
  if (!(S.personajes.vidaurre.trato > -4)) mal("darle la entrevista no mejora la relación con Vidaurre");
  const c2 = presidente(), S2 = c2.get();
  S2.expedientes = [{ id: "periodista", resuelto: false }]; c2.resolverExpediente(0, 0);
  if (/acusaste/.test(c2.D.find(x => x.id === "per_vidaurre").texto)) mal("Vidaurre recuerda algo que no pasó");
}
// Balbuena recuerda el aumento retirado
{
  const c = presidente(), S = c.get();
  c.fijarPalanca("educacion", "paritaria", "alta"); mes(c);
  c.fijarPalanca("educacion", "paritaria", "baja");
  if (!/nos lo sacaron/.test(c.D.find(x => x.id === "per_balbuena").texto)) mal("Balbuena no recuerda el aumento retirado");
}
// el intendente: boliche → juicio político a los dos meses
{
  const c = ctx();
  c.iniciarPartida({ nombre: "X", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, objetivo: "intendente", camaraLeg: "dip", provincia: "cordoba", ciudad: vm.runInContext("CIUDADES_AR[0].id", c), camino: "sumarse", partido: "MNJ", nombrePartido: "Nuevo Rumbo", tipoInterna: null, era: "hoy" });
  const S = c.get(); S.resultadoGeneral = c.resultadosNacionales(S.candidatos.filter(x => x.activo)); S.perdio = false; c.iniciarGobiernoLocal();
  S.expedientesLocal = [{ id: "incendioBoliche", resuelto: false }]; c.resolverExpLocal(0, 1);
  let llego = false;
  for (let g = 0; g < 4 && !S.perdio && !S.terminoMandato; g++) {
    if (S.expedientesLocal.some(e => e.id === "sec_juicioBoliche")) { llego = true; break; }
    S.expedientesLocal.forEach((e, j) => { if (!e.resuelto) c.resolverExpLocal(j, 2); });
    c.finTrimestreLocal();
  }
  if (!llego && !S.perdio) mal("el juicio político por el boliche no llegó");
}
if (errores.length) { console.error(errores.join("\n")); console.error(`FALLA personajes: ${errores.length} problemas.`); process.exit(1); }
console.log("OK personajes: segundas partes y memoria de personajes verificadas.");
