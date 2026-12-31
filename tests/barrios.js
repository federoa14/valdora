// Pruebas de la ciudad por barrios, comercios y turismo (intendencia con mapa real).
// Uso: node tests/barrios.js   (también corre con npm test)
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
const codigo = motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;this.K={GEO_REALES,SERVICIOS_B,RECLAMOS_B,URGENCIAS_B,INNOVACION_B,PROMESAS_B,IMPUESTOS_COM,PROGRAMAS_COM,ACCIONES_TUR,TURISMO_CIUDAD,PROVINCIAS};";
let semilla = 20261231;
function mathSemilla() { let t = semilla++ >>> 0; const M = Object.create(Math); M.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; return M; }
const guion = new vm.Script(codigo);
function nuevo(ls = {}) { const ctx = { console: { log() {}, warn() {}, error: console.error }, Math: mathSemilla(), localStorage: { getItem: k => ls[k] || null, setItem: (k, v) => { ls[k] = String(v); }, removeItem: k => { delete ls[k]; } } }; vm.createContext(ctx); guion.runInContext(ctx); return ctx; }
let fallas = 0; function ok(c, msg) { if (!c) { console.error("FALLA: " + msg); fallas++; } else console.log("ok: " + msg); }
function gobierno(ciudad, ls) {
  const ctx = nuevo(ls); ctx.iniciarPartida({ nombre: "O", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, objetivo: "intendente", ciudad, camino: "sumarse", partido: "MNJ", tipoInterna: null, era: "hoy" });
  const S = ctx.get(); S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo)); ctx.iniciarGobiernoLocal(); return { ctx, S };
}
const REALES = ["gualeguaychu", "cdeluruguay", "concordia"];
const sano = S => { for (const id in S.bar.b) for (const k in S.bar.b[id]) if (!Number.isFinite(S.bar.b[id][k])) return `${id}.${k}`; for (const id in S.com.b) for (const k of ["com", "gas", "hot", "enojo"]) if (!Number.isFinite(S.com.b[id][k]) || S.com.b[id][k] < 0) return `com ${id}.${k}`; for (const k in S.ind) if (!Number.isFinite(S.ind[k])) return `ind.${k}`; return ""; };
function mes(ctx, S, antes) { S.expedientesLocal.forEach((e, j) => { if (!e.resuelto) ctx.resolverExpLocal(j, 0); }); if (antes) antes(); return ctx.finTrimestreLocal(); }

// ---------- Datos ----------
for (const c of REALES) {
  const { ctx, S } = gobierno(c), K = ctx.K, G = K.GEO_REALES[c];
  ok(G.barrios.length >= 12 && G.barrios.every(b => b.path && b.nombre && b.calles.length && b.loc), `${c}: ${G.barrios.length} barrios con trazado, calles y locales`);
  ok(Math.abs(G.barrios.reduce((a, b) => a + b.pob, 0) - 100) < 2, `${c}: la población de los barrios suma 100%`);
  ok(K.PROVINCIAS.length === G.barrios.length, `${c}: la campaña usa los mismos barrios`);
  ok(K.URGENCIAS_B[c].every(u => u.b.every(b => G.barrios.some(g => g.id === b)) && u.op.length === 3 && /^https:/.test(u.f[2])), `${c}: cada urgencia tiene barrios que existen, tres salidas y fuente`);
  ok(S.bar && S.com && !sano(S), `${c}: la gestión arranca con barrios y comercios`);
  const archivo = fs.readFileSync(path.join(J, `ciudad_${c}.js`), "utf8"), w = {}; vm.runInNewContext(archivo, { window: w });
  ok(w.CIUDAD_REAL[c].barrios.map(b => b.id).join() === G.barrios.map(b => b.id).join(), `${c}: el mapa en 3D y el motor tienen los mismos barrios`);
}
{ const { S } = gobierno("parana"); ok(!S.bar && !S.com, "paraná: las ciudades sin mapa real siguen como antes"); }

// ---------- Acciones ----------
{
  const { ctx, S } = gobierno("gualeguaychu"); S.ind.caja = 150; const b = S.bar.b.b8;
  let a = b.luz, caja = S.ind.caja; ok(ctx.mejorarBarrio("b8", "luz", false).ok && b.luz > a && S.ind.caja < caja, "una cuadrilla mejora la luz del barrio y cuesta caja");
  ctx.mejorarBarrio("b8", "calles", false); ctx.mejorarBarrio("b8", "agua", false); ok(!ctx.mejorarBarrio("b8", "salud", false).ok, "hay tres cuadrillas por mes, no más");
  ok(ctx.mejorarBarrio("b8", "luz", true).ok && !ctx.mejorarBarrio("b8", "luz", true).ok, "la mejora grande no se duplica"); a = b.luz; for (let i = 0; i < 3; i++) { S.ind.caja = 120; mes(ctx, S); } ok(b.luz > a + 15 && !S.bar.mejoras.length, "la mejora grande termina y se nota");
  const r = ctx.recorrerBarrio("b8"); ok(r.ok && r.voces.length === 3 && r.voces.every(v => v.dice && !/[{}]/.test(v.dice)) && ctx.datoExacto("b8"), "la recorrida trae tres vecinos y el dato exacto");
  ok(ctx.responderRecorrida("b8", r.peor, "prometer").ok && S.bar.comp.length === 1, "prometer deja un compromiso con fecha");
  ctx.recorrerBarrio("b2"); ok(!ctx.recorrerBarrio("b3").ok, "hay dos recorridas por mes");
  S.ind.caja = 0.1; ok(!ctx.mejorarBarrio("b1", "agua", true).ok, "sin caja no hay obra");
}
{ // todos los reclamos y urgencias, todas las opciones
  let mal = "", n = 0; for (const c of REALES) { const { ctx, S } = gobierno(c), K = ctx.K;
    const probar = r => { const F0 = ctx.fichaReclamo(r); if (/[{}]|undefined/.test(F0.titulo + F0.texto)) mal = F0.titulo; F0.op.forEach((o, i) => { S.ind.caja = 100; r.uid = ++S.bar.n; S.bar.recl.push({ ...r }); const x = ctx.resolverReclamo(r.uid, i); n++; if (!x.ok || /undefined|NaN/.test(x.msg) || S.bar.recl.some(q => q.uid === r.uid)) mal = F0.titulo + i; }); };
    if (c === "gualeguaychu") for (const T of K.RECLAMOS_B) probar({ id: T.id, b: "b4", calle: "Palavecino", v: "Ana Paz", desde: 1, vence: 2 });
    for (const U of K.URGENCIAS_B[c]) probar({ id: U.id, urg: true, agua: U.tipo === "agua", b: U.b[0], bs: U.b, v: "", desde: 1, vence: 1 }); if (sano(S)) mal = sano(S); }
  ok(!mal, `${n} salidas de reclamos y urgencias andan ${mal}`);
}
{
  const { ctx, S } = gobierno("concordia"), K = ctx.K; for (const P of K.INNOVACION_B) { S.ind.caja = 150; if (!ctx.lanzarInnovacion(P.id).ok) { while (Object.values(S.bar.inno).some(x => x !== "listo")) { S.ind.caja = 120; S.ind.tension = 20; S.ind.legitimidad = 80; mes(ctx, S); } ctx.lanzarInnovacion(P.id); } }
  for (let i = 0; i < 8; i++) { S.ind.caja = 120; mes(ctx, S); } ok(K.INNOVACION_B.every(P => S.bar.inno[P.id] === "listo"), "los ocho proyectos de innovación se terminan");
  ok(S.bar.conc.length === S.legTotal, "hay un concejal por banca"); const c = S.bar.conc.find(x => x.bloque !== "MNJ"), l = ctx.lealtadConcejal(c); S.agenda = 2; ok(ctx.negociarConcejal(c.id, "obra").ok && ctx.lealtadConcejal(c) > l, "negociar con un concejal acerca su voto");
  ok(ctx.elegirPromesas(["luz", "calles", "innova"]).ok && !ctx.elegirPromesas(["luz", "calles", "salud"]).ok, "se eligen tres promesas, una sola vez");
  ctx.prepararEntrevista(); let k = 0; while (ctx.preguntaEntrevista()) { ctx.responderEntrevista(["verdad", "maquillar", "desviar"][k++ % 3]); } ok(k === 3 && !S.bar.entre, "la entrevista tiene tres preguntas");
  S.obrasPub = null; S.agenda = 3; S.ind.caja = 150; ctx.llamarLicitacion("bacheo", "directa"); S.bar.obraEn = "b8"; const E = ctx.obrasEst(), r = ctx.adjudicarObra(E.lics[0].uid, 0, "caja"); ok(r.ok && r.obra.barrio === "b8", "la obra pública queda en el barrio elegido");
}

// ---------- Comercios y turismo ----------
{
  const correr = f => { let tot = 0; for (let k = 0; k < 6; k++) { const { ctx, S } = gobierno("gualeguaychu"); f(ctx, S); for (let i = 0; i < 18; i++) { S.ind.caja = 80; S.ind.tension = 20; S.ind.legitimidad = 80; S.inflNacional = 2.5; mes(ctx, S); } tot += ctx.totalLocales() / S.com.base; } return tot / 6; };
  const alto = correr((c, S) => { c.finLoc().niveles.higiene = 3; S.com.imp.veredas = 2; }), base = correr(() => {}), bajo = correr((c, S) => { c.finLoc().niveles.higiene = -1; S.com.imp.veredas = -1; S.com.prog = { exencion: true, credito: true, compre: true }; });
  ok(alto < base - 0.05 && bajo > base + 0.05, `impuestos altos cierran locales y los incentivos los abren (${alto.toFixed(2)} / ${base.toFixed(2)} / ${bajo.toFixed(2)})`);
  ok(base > 0.8 && base < 1.2, "sin tocar nada, la cantidad de locales no se dispara");
  const { ctx, S } = gobierno("gualeguaychu"); S.ind.caja = 150; const v = ctx.visitantesMes(); S.agenda = 2; ok(ctx.accionTurismo("promo").ok && ctx.visitantesMes() > v, "la promoción trae visitantes");
  S.agenda = 1; ok(ctx.accionTurismo("fiesta").ok && !ctx.accionTurismo("fiesta").ok, "la fiesta grande es una por año");
  S.agenda = 1; const n = S.com.b.b0.com; ok(ctx.controlarComercios("b0", true).ok && S.com.b.b0.com < n, "un operativo duro clausura locales"); ok(ctx.abrirFeria("b4").ok && !ctx.abrirFeria("b4").ok, "el paseo comercial se hace una vez por barrio");
  const t = ctx.K.TURISMO_CIUDAD; ok(REALES.every(c => t[c].temp.length === 12 && Math.abs(t[c].temp.reduce((a, x) => a + x, 0) / 12 - 1) < 0.08), "las temporadas de turismo están equilibradas");
}

// ---------- Mandato completo ----------
for (const c of REALES) for (const activo of [false, true]) {
  let im = 0, hum = 0, caja = 0, mal = "", fin = 0; const N = 5; for (let k = 0; k < N; k++) { const { ctx, S } = gobierno(c), h0 = ctx.promedioCiudad("humor"); let i = 0;
    for (; i < 47 && !S.perdio && !S.terminoMandato; i++) mes(ctx, S, () => { if (!activo) return; if (S.mes === 1) ctx.elegirPromesas(["luz", "limpieza", "cuentas"]);
      for (const r of S.bar.recl.slice()) { if (S.ind.caja > 18 || r.urg) ctx.resolverReclamo(r.uid, S.ind.caja > 25 ? 0 : 1); }
      const peor = Object.keys(S.bar.b).sort((x, y) => S.bar.b[x].humor - S.bar.b[y].humor); for (const b of peor.slice(0, 3)) if (S.ind.caja > 22) ctx.mejorarBarrio(b, ctx.peoresServicios(b)[0].id, false); if (S.ind.caja > 60) ctx.mejorarBarrio(peor[0], ctx.peoresServicios(peor[0])[0].id, true); ctx.recorrerBarrio(peor[0]); });
    mal = mal || sano(S); im += S.ind.imagen; caja += S.ind.caja; hum += ctx.promedioCiudad("humor") - h0; if (!S.perdio) fin++; }
  ok(!mal, `${c}, ${activo ? "atendiendo los barrios" : "sin mirar los barrios"}: ${fin}/${N} llegan al final, imagen ${(im / N).toFixed(0)}, caja ${(caja / N).toFixed(0)}, humor ${(hum / N).toFixed(0)} ${mal}`);
}

// ---------- Guardado ----------
{
  const ls = {}, { ctx, S } = gobierno("concordia", ls); mes(ctx, S); ctx.guardar(); const antes = JSON.stringify(S.bar); ok(ctx.cargar() && JSON.stringify(ctx.get().bar) === antes, "guardar y cargar conserva los barrios");
  const k = Object.keys(ls).find(x => x === "valdora_partida"), d = JSON.parse(ls[k]); delete d.S.bar; delete d.S.com; for (const c of d.S.candidatos) for (const o of ["know", "local"]) if (c[o]) for (const id of Object.keys(c[o])) if (+id.slice(1) > 9) delete c[o][id];
  const L2 = { [k]: JSON.stringify(d) }, c2 = nuevo(L2); ok(c2.cargar(), "carga una partida de antes de los barrios reales"); const S2 = c2.get(); ok(S2.candidatos.every(c => c.know.b16 != null), "completa los barrios nuevos en la campaña"); mes(c2, S2); ok(S2.bar && !sano(S2), "y la partida vieja sigue con barrios");
}
if (fallas) { console.error(`${fallas} fallas`); process.exit(1); } console.log("Barrios, comercios y turismo: todo bien.");
