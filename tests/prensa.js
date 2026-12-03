// La prensa tiene memoria: el caso del aumento docente que se retira, volantazos,
// programas que duran poco y la cobertura con dos miradas (medio afín y crítico).
// Uso: node tests/prensa.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
function nuevo(ideo = 50) {
  const c = { console, Math, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } };
  vm.createContext(c);
  vm.runInContext(motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;this.MED=MEDIOS;", c);
  c.iniciarPartida({ nombre: "A", ideo, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era: "hoy" });
  const S = c.get(); S.resultadoGeneral = c.resultadosNacionales(S.candidatos.filter(x => x.activo)); c.iniciarGobierno();
  if (S.decisionInicial) c.elegirMinistroEco("ortodoxo");
  return c;
}
const errores = [], mal = m => errores.push(m);
const mes = c => { const S = c.get(); S.expedientes.forEach((e, j) => { if (!e.resuelto) c.resolverExpediente(j, 2); }); if (S.decisionPendiente) c.resolverDecision(S.decisionPendiente, S.decisionPendiente === "saqueos" ? "asistencia" : "aceptar"); return c.terminarTrimestre(); };

// 1) Aumento docente por la palanca y, al mes, paro: la prensa le pone contexto al expediente nuevo
{
  const c = nuevo(), S = c.get();
  vm.runInContext("DILEMAS.find(d => d.id === 'paritariaDocente').peso = 1e6", c);
  c.fijarPalanca("educacion", "paritaria", "alta");
  S.historialExp = [];
  const ev = mes(c);
  if (!S.expedientes.some(e => e.id === "paritariaDocente")) mal("no salió el paro docente forzado");
  const nota = ev.find(e => e.prensa);
  if (!nota || !/gremios|recomposición/i.test(nota.html)) mal("sin nota de prensa sobre el paro pese a la recomposición");
}
// 2) Retirar el aumento en el expediente: titulares opuestos, CGT enojada y consecuencias diferidas
for (const ideo of [20, 80]) {
  const c = nuevo(ideo), S = c.get();
  c.fijarPalanca("educacion", "paritaria", "alta"); mes(c);
  S.expedientes = [{ id: "paritariaDocente", resuelto: false }];
  const cgt = S.actoresRel.cgt, dif = S.diferidos.length;
  const r = c.resolverExpediente(0, 1);
  if (!/afín/.test(r.msg) || !/crítico/.test(r.msg)) mal(`ideo ${ideo}: el resultado no muestra las dos miradas: ${r.msg}`);
  const [t1, t2] = S.titulares;
  if (!t1 || !t2 || t1.medio === t2.medio) mal(`ideo ${ideo}: las dos miradas deberían salir en medios distintos`);
  if (!/gremio|sindicat|límite/i.test(t1.txt)) mal(`ideo ${ideo}: el medio afín debería apuntar a los gremios: ${t1.txt}`);
  if (!/marcha atrás|retiró|sacó|volantazo|pierden/i.test(t2.txt)) mal(`ideo ${ideo}: el medio crítico debería hablar de marcha atrás: ${t2.txt}`);
  if (!(S.actoresRel.cgt < cgt)) mal("los gremios no reaccionaron al retiro del aumento");
  if (S.diferidos.length < dif + 2) mal("el retiro del aumento no dejó consecuencias encadenadas");
  const afin = c.MED.slice().sort((a, b) => Math.abs(a.afinidad - ideo) - Math.abs(b.afinidad - ideo))[0].nombre;
  if (t1.medio !== afin) mal(`ideo ${ideo}: el afín debería ser ${afin} y fue ${t1.medio}`);
}
// 3) Retirar el aumento con la palanca también es noticia
{
  const c = nuevo(), S = c.get();
  c.fijarPalanca("educacion", "paritaria", "alta"); mes(c);
  const r = c.fijarPalanca("educacion", "paritaria", "baja");
  if (!/Marcha atrás|retiró|sacó|pierden|Duró/i.test(r.msg)) mal("bajar la paritaria tras la recomposición no fue noticia: " + r.msg);
}
// 4) Programa que dura poco y volantazo en otra palanca
{
  const c = nuevo(), S = c.get();
  c.toggleProgramaMin("educacion", "alfabetizacion"); mes(c);
  const r = c.toggleProgramaMin("educacion", "alfabetizacion");
  if (!/duró/i.test(r.msg)) mal("programa que se da de baja enseguida sin cobertura: " + r.msg);
  c.fijarPalanca("desarrollo", "planes", "directa"); mes(c);
  const prev = c.get().ministerios.desarrollo.palancas.planes;
  const r2 = c.fijarPalanca("desarrollo", "planes", "organizaciones");
  const r3 = c.fijarPalanca("desarrollo", "planes", "directa");
  if (!/Volantazo|corrige/i.test(r3.msg)) mal("volver a la opción anterior en pocos meses sin cobertura: " + r3.msg);
}
// 5) Presupuesto: subir y bajar la misma partida
{
  const c = nuevo(), S = c.get();
  mes(c); S.presupuesto.educacion = 20; mes(c); S.presupuesto.educacion = 0;
  const ev = mes(c);
  if (!ev.some(e => e.prensa && /educación/i.test(e.html))) mal("subir y bajar el presupuesto de educación no fue noticia");
}
// 6) Una partida larga con todo esto no rompe nada
for (let i = 0; i < 4; i++) {
  const c = nuevo(30 + i * 15), S = c.get();
  for (let g = 0; g < 24 && !S.perdio && !S.terminoMandato; g++) {
    if (g % 3 === 0) c.fijarPalanca("educacion", "paritaria", ["alta", "baja", "igual"][g % 3 === 0 ? (g / 3) % 3 : 0]);
    if (g % 5 === 0) S.presupuesto.salud = (g % 10 === 0 ? 15 : -10);
    mes(c);
    for (const k in S.jugador.sym) if (!isFinite(S.jugador.sym[k])) mal("simpatía inválida " + k);
    for (const k in S.ind) if (typeof S.ind[k] === "number" && !isFinite(S.ind[k])) mal("indicador inválido " + k);
  }
}
if (errores.length) { console.error(errores.join("\n")); console.error(`FALLA prensa: ${errores.length} problemas.`); process.exit(1); }
console.log("OK prensa: marcha atrás docente, volantazos, programas, presupuesto y dos miradas verificados.");
