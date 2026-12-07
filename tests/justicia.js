// Pruebas de la Justicia federal: las condenas dependen de las pruebas de participación real,
// y la condena de un ministro nunca se toma como condena del presidente.
// Uso: node tests/justicia.js   (también corre con npm test)
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
const codigo = motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;";
let semilla = 20261207;
function mathSemilla() { let t = semilla++ >>> 0; const M = Object.create(Math); M.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; return M; }
function nuevo() { const ctx = { console: { log() {}, warn() {}, error: console.error }, Math: mathSemilla(), localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } }; vm.createContext(ctx); vm.runInContext(codigo, ctx); return ctx; }
function ok(c, msg) { if (!c) { console.error("FALLA: " + msg); process.exit(1); } console.log("ok: " + msg); }

function presi() {
  const ctx = nuevo();
  ctx.iniciarPartida({ nombre: "Presi Prueba", ideo: 50, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era: "hoy" });
  const S = ctx.get(); S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo)); ctx.iniciarGobierno();
  if (S.decisionInicial) ctx.elegirMinistroEco("ortodoxo");
  S.agenda = 99;
  return { ctx, S };
}
// lleva la causa hasta que se cierre y devuelve todos los eventos que produjo
function hastaElFinal(ctx, S, c) {
  const ev = [];
  for (let i = 0; i < 12 && !c.cerrada; i++) {
    for (const otra of S.causasJ) if (otra !== c) otra.cerrada = true; // aislar la causa bajo prueba
    c.avance = 0.999;
    ev.push(...ctx.avanzarCausas());
  }
  return ev;
}
const esJuicio = e => /juicio político/i.test(e.titulo || "") || /Destituido/.test(e.titulo || "");

// ---------- 1. Presidente limpio: nunca lo condenan ----------
{
  let condenas = 0, juicios = 0, sobreseidos = 0, absueltos = 0;
  for (let k = 0; k < 40; k++) {
    const { ctx, S } = presi();
    S.riesgo = 0; S.favores = []; S.huellaJudicial = 0;
    const c = ctx.nuevaCausa("denuncia", { presidente: true });
    const ev = hastaElFinal(ctx, S, c);
    if (c.resultado === "condena") condenas++;
    if (c.resultado === "sobreseimiento") sobreseidos++;
    if (c.resultado === "absolucion") absueltos++;
    if (ev.some(esJuicio) || S.perdio) juicios++;
  }
  ok(condenas === 0, `presidente sin aportes ni coimas: 0 condenas en 40 causas (sobreseído ${sobreseidos}, absuelto ${absueltos})`);
  ok(juicios === 0, "presidente limpio: ninguna causa termina en juicio político");
  ok(sobreseidos > 20, "presidente limpio: la mayoría de las causas se cierran por sobreseimiento");
}

// ---------- 2. Condenan a un ministro: no es una condena al presidente ----------
for (const renuncio of [false, true]) {
  let vistos = 0;
  for (let k = 0; k < 30 && vistos < 5; k++) {
    const { ctx, S } = presi();
    S.riesgo = 0; S.favores = [];
    const m = S.gabinete[0]; m.riesgo = 95;
    const c = ctx.nuevaCausa("denuncia");
    c.imputado = { tipo: "ministro", nombre: m.nombre, cargo: m.cargo };
    c.culpa = 1; c.pruebas = 0.95; c.juez.afinidad = -0.5;
    if (renuncio) ctx.accionCausa(c.id, "renuncia");
    const leg0 = S.ind.legitimidad;
    const ev = hastaElFinal(ctx, S, c);
    if (c.resultado !== "condena") continue;
    vistos++;
    const sentencia = ev.find(e => /Sentencia/.test(e.texto || ""));
    ok(!ev.some(esJuicio) && !S.perdio && !S.forzarJuicio, `ministro${renuncio ? " ya renunciado" : " en funciones"} condenado: no hay juicio político al presidente`);
    ok(sentencia && sentencia.texto.includes(c.imputado.nombre) && !sentencia.texto.includes(S.jugador.nombre) && /no tuya/.test(sentencia.texto), `el texto de la sentencia nombra al ministro, no al presidente`);
    ok(leg0 - S.ind.legitimidad < 12, `la condena del ministro cuesta poco: legitimidad ${leg0.toFixed(1)} → ${S.ind.legitimidad.toFixed(1)}`);
    ok(!((S.tray && S.tray.hitos) || []).some(h => /Condenado por la Justicia/.test(h.txt || "")), "la trayectoria del presidente no registra una condena propia");
  }
  ok(vistos >= 3, `se probaron condenas de ministros${renuncio ? " renunciados" : ""} (${vistos})`);
}

// ---------- 3. Presidente que cobró: lo pueden condenar y procede el juicio político ----------
{
  let condenas = 0, juicios = 0, conMotivo = 0;
  for (let k = 0; k < 30; k++) {
    const { ctx, S } = presi();
    S.riesgo = 60; S.favores = [{ aportante: "Aportante anónimo (\"cuevas\")", favor: "x" }, { aportante: "Empresario de juego Lito Báez", favor: "y" }];
    const c = ctx.nuevaCausa("denuncia", { presidente: true });
    const ev = hastaElFinal(ctx, S, c);
    if (c.resultado === "condena") { condenas++; if (!S.tray.hitos.some(h => /Condenado por la Justicia/.test(h.txt))) { console.error("FALLA: la condena propia no quedó en la trayectoria"); process.exit(1); } }
    const j = ev.filter(esJuicio);
    if (j.length) { juicios++; if (j.some(e => /por la condena por/.test(e.texto || "") || /por la condena por/.test(S.motivoDerrota || ""))) conMotivo++; }
  }
  ok(condenas >= 15, `presidente con coimas y aportes truchos: lo condenan en ${condenas} de 30 causas`);
  ok(juicios === condenas, "cada condena propia del presidente abre el juicio político (y solo esas)");
  ok(conMotivo === juicios, "el juicio político dice que es por la condena del presidente");
}

// ---------- 4. El descargo ayuda al inocente y casi nada al culpable ----------
{
  const { ctx, S } = presi();
  const a = ctx.nuevaCausa("denuncia", { presidente: true }); a.culpa = 0.05; a.pruebas = 0.4;
  const b = ctx.nuevaCausa("denuncia", { presidente: true }); b.culpa = 0.9; b.pruebas = 0.4;
  ctx.accionCausa(a.id, "defensa"); ctx.accionCausa(b.id, "defensa");
  ok(0.4 - a.pruebas > 2 * (0.4 - b.pruebas), `descargo: inocente baja ${(0.4 - a.pruebas).toFixed(2)}, culpable ${(0.4 - b.pruebas).toFixed(2)}`);
}

// ---------- 5. Partidas viejas: causas sin pruebas guardadas siguen andando ----------
{
  const { ctx, S } = presi();
  S.riesgo = 0; S.favores = [];
  const c = ctx.nuevaCausa("denuncia", { presidente: true });
  delete c.culpa; delete c.pruebas;
  S.forzarJuicio = false;
  const ev = hastaElFinal(ctx, S, c);
  ok(c.cerrada && c.resultado !== "condena" && !ev.some(esJuicio), `causa de una partida vieja se completa y termina en ${c.resultado}`);
}

// ---------- 6. Juicio político por mal desempeño sigue existiendo ----------
{
  const { ctx } = presi();
  const e = ctx.juicioPolitico();
  ok(/mal desempeño/.test(e.texto || ""), "el juicio político por legitimidad en el piso es por mal desempeño");
}
console.log("Justicia: todo en orden.");
