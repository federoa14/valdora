// Políticos reales en el juego. Uso: node tests/reales.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
function ctx() {
  const c = { console, Math, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } };
  vm.createContext(c);
  vm.runInContext(motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;this.PR=PERSONAJES_REALES;this.PE=PERFILES_ECONOMIA;this.RASGOS=RASGOS;this.MIN=MINISTERIOS;", c);
  return c;
}
const errores = [], mal = m => errores.push(m);
const cfg = era => ({ nombre: "A", ideo: 50, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era });
const nombres = c => new Set(c.PR.map(p => p.nombre));

// rivales reales en hoy y 2015; ficticios en 1983
for (const era of ["hoy", "2015", "1983"]) {
  for (let k = 0; k < 5; k++) {
    const c = ctx(); c.iniciarPartida(cfg(era)); const S = c.get(), N = nombres(c);
    const reales = S.candidatos.filter(x => !x.esJugador && N.has(x.nombre));
    if (era === "1983" && reales.length) mal(`1983 con rivales reales: ${reales.map(x => x.nombre)}`);
    if (era !== "1983" && !reales.length) mal(`${era} sin rivales reales`);
    if (reales.some(x => c.PR.find(p => p.nombre === x.nombre).inhabilitado)) mal("rival inhabilitado");
    if (new Set(reales.map(x => x.nombre)).size !== reales.length) mal("rival repetido");
  }
}
// con reales apagado, nada
{ const c = ctx(); c.iniciarPartida({ ...cfg("hoy"), reales: false }); const N = nombres(c); if (c.get().candidatos.some(x => !x.esJugador && N.has(x.nombre))) mal("reales:false y hay reales"); }

// gobierno: gabinete, perfiles de Economía, candidatos a ministro, sanitizador, lista de medio término
for (let k = 0; k < 6; k++) {
  const c = ctx(); c.iniciarPartida(cfg("hoy")); const S = c.get(), N = nombres(c);
  S.resultadoGeneral = c.resultadosNacionales(S.candidatos.filter(x => x.activo)); S.perdio = false; c.iniciarGobierno();
  if (!c.PE.some(p => p.realId)) mal("perfiles de Economía sin reales");
  if (S.decisionInicial) c.elegirMinistroEco("ortodoxo");
  if (!S.gabinete.some(m => m.realId)) mal("gabinete sin reales");
  for (const m of S.gabinete) if (!c.RASGOS[m.rasgo]) mal("rasgo inválido en gabinete: " + m.rasgo);
  const cands = c.candidatosMinistro("Seguridad");
  if (!cands.some(x => N.has(x.nombre))) mal("candidatos a Seguridad sin reales");
  if (!cands.some(x => !N.has(x.nombre))) mal("candidatos a Seguridad sin uno de la cantera");
  if (cands.length !== 3) mal("no son 3 candidatos");
  // sanitizador: un escándalo al azar con el nombre de un ministro real
  const real = S.gabinete.find(m => m.realId);
  if (real) {
    const txt = `Escándalo: denuncian sobreprecios en el área de ${real.nombre}.`;
    if (c.limpiarTexto(txt).includes(real.nombre)) mal("el sanitizador dejó un nombre real en un escándalo");
    if (!c.limpiarTexto(`Asume ${real.nombre}.`).includes(real.nombre)) mal("el sanitizador borró un nombre en un texto neutro");
  }
  // meses: la lista de medio término aparece y se resuelve
  let vista = false;
  for (let g = 0; g < 26 && !S.perdio && !S.terminoMandato; g++) {
    S.expedientes.forEach((e, j) => { if (!e.resuelto) c.resolverExpediente(j, 0); });
    if (S.decisionPendiente === "lista") { vista = true; c.resolverDecision("lista", S.listaOps[0]); if (!S.listaMedio || !N.has(S.listaMedio.nombre)) mal("la lista no quedó con el real elegido"); }
    else if (S.decisionPendiente) c.resolverDecision(S.decisionPendiente, S.decisionPendiente === "saqueos" ? "asistencia" : "aceptar");
    S.ind.tension = Math.min(S.ind.tension, 50); S.ind.legitimidad = Math.max(S.ind.legitimidad, 50);
    const ev = c.terminarTrimestre() || [];
    for (const e of ev) for (const p of c.PR) if (/esc[aá]ndalo|coima|sobreprecio/i.test(e.texto || "") && (e.texto || "").includes(p.nombre)) mal("evento de escándalo con nombre real: " + e.texto);
    for (const l of S.log) for (const p of c.PR) if (/esc[aá]ndalo|coima|sobreprecio/i.test(l.txt) && l.txt.includes(p.nombre)) { mal("log de escándalo con nombre real: " + l.txt); break; }
  }
  if (!vista && !S.perdio && S.mes > 22) mal("no apareció la lista de medio término (mes " + S.mes + ")");
}

// ministerios actuales: Justicia y Desregulación, nombres por época y partidas viejas
for (const era of ["hoy", "1983"]) {
  const c = ctx(); c.iniciarPartida(cfg(era)); const S = c.get();
  S.resultadoGeneral = c.resultadosNacionales(S.candidatos.filter(x => x.activo)); S.perdio = false; c.iniciarGobierno();
  if (S.decisionInicial) c.elegirMinistroEco("ortodoxo");
  for (const k of ["Justicia", "Desregulación"]) if (!S.gabinete.find(m => m.cargo === k)) mal(`${era}: falta ${k} en el gabinete`);
  const nom = id => c.MIN.find(M => M.id === id).nombre;
  if (era === "hoy" && nom("desarrollo") !== "Ministerio de Capital Humano") mal("hoy sin Capital Humano");
  if (era === "1983" && nom("desregulacion") !== "Secretaría de la Función Pública") mal("1983 con nombre moderno: " + nom("desregulacion"));
  const antes = c.efectosMinisterios().deficit || 0;
  if (!c.toggleProgramaMin("desregulacion", "organismos").ok) mal("no se pudo cerrar organismos");
  if (!((c.efectosMinisterios().deficit || 0) < antes)) mal("cerrar organismos no baja el déficit");
  if (!c.fijarPalanca("justicia", "jueces", "acuerdo").ok) mal("no se pudo fijar la palanca de jueces");
  if (!c.fijarPalanca("desregulacion", "ritmoDesreg", "shock").ok) mal("no se pudo fijar el ritmo");
  // una partida guardada antes de los ministerios nuevos
  delete S.ministerios.justicia; delete S.ministerios.desregulacion; S.gabinete = S.gabinete.filter(m => m.cargo !== "Justicia");
  c.asegurarGabinete();
  if (!S.ministerios.justicia || !S.gabinete.find(m => m.cargo === "Justicia")) mal("la partida vieja no recupera Justicia");
  for (let g = 0; g < 3; g++) { S.expedientes.forEach((e, j) => { if (!e.resuelto) c.resolverExpediente(j, 0); }); if (S.decisionPendiente) c.resolverDecision(S.decisionPendiente, "aceptar"); c.terminarTrimestre(); }
  for (const k in S.ind) if (typeof S.ind[k] === "number" && !isFinite(S.ind[k])) mal(`${era}: indicador ${k} no es un número`);
}
if (errores.length) { console.log([...new Set(errores)].slice(0, 20).join("\n")); process.exit(1); }
console.log("OK: políticos reales (rivales, gabinete, Economía, candidatos, lista de medio término, escándalos sin nombres reales) y ministerios actuales");
