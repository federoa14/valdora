// Revisa el contenido narrativo: que todos los expedientes estén bien armados
// (ids únicos, tres opciones, efectos sobre claves que existen) y que la prensa
// publique un titular al decidir y una tapa de diario al cerrar el mes.
// Uso: node tests/narrativa.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
if (!motor.includes("narrativa.js") || !motor.includes("diario.js")) throw new Error("narrativa.js o diario.js no están en index.html");
function nuevo() {
  const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } };
  vm.createContext(ctx);
  vm.runInContext(motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") +
    "\nthis.get=()=>S;this.N=NARRATIVA;this.D=DILEMAS;this.DL=DILEMAS_LOCAL;this.DB=DILEMAS_BLOQUE;this.ACT=ACTORES;this.G=GRUPOS;this.LD=LEYES_DILEMA;", ctx);
  return ctx;
}
const errores = [];
const mal = m => errores.push(m);
const ctx = nuevo();
const IND_NAC = ["inflacion", "desempleo", "crecimiento", "pobreza", "deficit", "deuda", "reservas", "inseguridad", "imagen", "legitimidad", "tension"];
const IND_LOC = ["caja", "desempleo", "pobreza", "inseguridad", "servicios", "deuda", "imagen", "legitimidad", "tension"];
const LEG = ["imagen", "influencia", "disciplina", "recursos", "relPres"];
const actores = ctx.ACT.map(a => a.id), grupos = ctx.G.map(g => g.id);
const FX_NAC = ["gobRelacion", "intervencion", "default", "pliego", "vice", "ministro", "waiver", "finFMI", "dnuTributario", "ley", "delegacion"];
const FX_LOC = ["pedirNacion", "gendarmeria", "relNacion", "desdoblar", "pegarse", "impagos", "adherir", "reforma", "consulta", "subirTasa", "humor", "riesgo", "relLeg"];

function revisarMazo(nombre, mazo, claves, nac) {
  const ids = new Set();
  for (const d of mazo) {
    if (ids.has(d.id)) mal(`${nombre}: id repetido ${d.id}`); ids.add(d.id);
    if (!d.titulo || !d.texto) mal(`${nombre}/${d.id}: falta título o texto`);
    if (!Array.isArray(d.opciones) || d.opciones.length !== 3) mal(`${nombre}/${d.id}: necesita tres opciones`);
    for (const o of d.opciones || []) {
      if (!o.t || !o.pista) mal(`${nombre}/${d.id}: opción sin texto o pista`);
      const efs = [o.ind, ...(o.dif || []).map(x => x.ind)].filter(Boolean);
      if (!nac && nombre === "bloque") efs.push(o.fx || {}, ...(o.dif || []).map(x => x.fx).filter(Boolean));
      for (const ef of efs) for (const k in ef) { if (!claves.includes(k)) mal(`${nombre}/${d.id}: clave desconocida ${k}`); if (!isFinite(ef[k])) mal(`${nombre}/${d.id}: valor inválido en ${k}`); }
      for (const k in o.act || {}) if (!actores.includes(k)) mal(`${nombre}/${d.id}: actor desconocido ${k}`);
      for (const k in o.grp || {}) if (!grupos.includes(k)) mal(`${nombre}/${d.id}: grupo desconocido ${k}`);
      for (const df of o.dif || []) { if (!df.texto || !(df.en >= 0)) mal(`${nombre}/${d.id}: consecuencia diferida mal armada`); for (const k in df.act || {}) if (!actores.includes(k)) mal(`${nombre}/${d.id}: actor desconocido ${k}`); }
      if (typeof o.fx === "string") {
        const [t, a] = o.fx.split(":");
        if (!(nac ? FX_NAC : FX_LOC).includes(t)) mal(`${nombre}/${d.id}: efecto especial desconocido ${o.fx}`);
        if (t === "ley" && !ctx.LD[a]) mal(`${nombre}/${d.id}: ley inexistente ${a}`);
      }
      if (o.med && !["faro", "canal9", "paginasur", "continental", "stream", "agro"].includes(o.med)) mal(`${nombre}/${d.id}: medio desconocido ${o.med}`);
    }
  }
}
revisarMazo("presidente", ctx.D, IND_NAC, true);
revisarMazo("gobernador", ctx.DL.gobernador, IND_LOC, false);
revisarMazo("intendente", ctx.DL.intendente, IND_LOC, false);
revisarMazo("bloque", ctx.DB, LEG, false);
// el contenido narrativo nuevo tiene que estar en los mazos y traer titular en cada opción
for (const [k, mazo] of [["presidente", ctx.D], ["gobernador", ctx.DL.gobernador], ["intendente", ctx.DL.intendente], ["legislador", ctx.DB]])
  for (const d of ctx.N[k]) { if (!mazo.includes(d)) mal(`narrativa/${d.id}: no se sumó al mazo ${k}`); if (d.opciones.some(o => !o.tit)) mal(`narrativa/${d.id}: opción sin titular`); }

// Un mandato presidencial corto: cada expediente narrativo publica su titular y cada mes sale el diario
let titulares = 0, diarios = 0;
for (let i = 0; i < 6; i++) {
  const c = nuevo();
  c.iniciarPartida({ nombre: "A", ideo: 50, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era: "hoy" });
  const S = c.get(); S.resultadoGeneral = c.resultadosNacionales(S.candidatos.filter(x => x.activo)); c.iniciarGobierno();
  for (let g = 0; g < 12 && !S.perdio && !S.terminoMandato; g++) {
    if (S.decisionInicial) c.elegirMinistroEco("ortodoxo");
    // forzar un expediente narrativo por mes para probarlos todos
    const d = c.N.presidente[(i * 12 + g) % c.N.presidente.length];
    S.expedientes.push({ id: d.id, resuelto: false });
    S.expedientes.forEach((e, j) => {
      if (e.resuelto) return;
      const op = (g + j) % 3, nar = c.N.presidente.find(x => x.id === e.id);
      const r = c.resolverExpediente(j, op);
      if (nar) { if (!r.msg.includes(nar.opciones[op].tit)) mal(`sin titular en ${e.id}`); if (S.titulares[0].txt !== nar.opciones[op].tit) mal(`titular no publicado en ${e.id}`); titulares++; }
    });
    if (S.decisionPendiente) c.resolverDecision(S.decisionPendiente, S.decisionPendiente === "saqueos" ? "asistencia" : "aceptar");
    const ev = c.terminarTrimestre();
    if (!S.perdio && !S.terminoMandato) {
      const dia = ev.filter(e => e.diario);
      if (dia.length !== 1) mal(`mes ${g}: se esperaba un diario y hubo ${dia.length}`);
      else { diarios++; if (!/diario-tapa/.test(dia[0].html) || /undefined|NaN/.test(dia[0].html)) mal("diario mal armado: " + dia[0].html); }
    }
  }
}
// un expediente ya resuelto no repite titular
{
  const c = nuevo();
  c.iniciarPartida({ nombre: "A", ideo: 50, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era: "hoy" });
  const S = c.get(); S.resultadoGeneral = c.resultadosNacionales(S.candidatos.filter(x => x.activo)); c.iniciarGobierno();
  S.expedientes = [{ id: "bancoQuiebra", resuelto: false }];
  c.resolverExpediente(0, 0); const n = S.titulares.length; c.resolverExpediente(0, 1);
  if (S.titulares.length !== n) mal("un expediente resuelto dos veces publicó dos titulares");
}
// geopolítica con países reales: los textos narrativos no usan los nombres ficticios viejos
{
  const viejos = /Federación del Norte|República Popular del Este|Unión Continental|Brasilia del Sur|Río Bravo do Sur|Fondo Monetario Mundial/;
  for (const f of ["narrativa.js", "personajes.js", "diario.js", "prensa.js", "dilemas.js"]) {
    const t = fs.readFileSync(path.join(J, f), "utf8"), m = t.match(viejos);
    if (m) mal(`${f}: usa el país ficticio "${m[0]}"`);
  }
}
if (errores.length) { console.error(errores.slice(0, 30).join("\n")); console.error(`FALLA: ${errores.length} problemas en el contenido narrativo.`); process.exit(1); }
console.log(`OK narrativa: ${ctx.N.presidente.length + ctx.N.gobernador.length + ctx.N.intendente.length + ctx.N.legislador.length} expedientes nuevos, ${titulares} titulares y ${diarios} diarios verificados.`);
