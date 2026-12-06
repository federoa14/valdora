// La causa Malvinas: campaña larga, con puertas por etapa, costos y una vía militar casi siempre cerrada.
// Uso: node tests/malvinas.js [-v]
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
const V = process.argv.includes("-v");
// azar con semilla: la prueba da lo mismo en cada corrida
let semilla = 20261206;
function mathSemilla() { let t = semilla++ >>> 0; const M = Object.create(Math); M.random = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; return M; }
function nuevo() {
  const ctx = { console, Math: mathSemilla(), localStorage: { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = v; }, removeItem(k) { delete this._d[k]; } } };
  vm.createContext(ctx);
  vm.runInContext(motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;this.MA=MALV_ACC;this.D=DILEMAS;finDelMandato=()=>9999;", ctx);
  return ctx;
}
const errores = []; const mal = m => errores.push(m);
const IND = ["inflacion", "desempleo", "crecimiento", "pobreza", "deficit", "deuda", "reservas", "inseguridad", "imagen", "legitimidad", "tension"];
function presidente(c, era = "hoy") {
  c.iniciarPartida({ nombre: "A", ideo: 50, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era });
  const S = c.get(); S.resultadoGeneral = c.resultadosNacionales(S.candidatos.filter(x => x.activo)); c.iniciarGobierno();
  if (S.decisionInicial) c.elegirMinistroEco("ortodoxo");
  return S;
}
// mes sin perder la partida por la economía (aislamos la causa)
function mes(c, S, resolver) {
  (S.expedientes || []).forEach((e, j) => { if (!e.resuelto) c.resolverExpediente(j, resolver ? resolver(e.id) : 0); });
  c.terminarTrimestre();
  S.perdio = false; S.terminoMandato = false; S.agenda = null;
  for (const k of ["imagen", "legitimidad"]) S.ind[k] = Math.max(S.ind[k], 45);
  S.ind.tension = Math.min(S.ind.tension, 60); S.ind.reservas = Math.max(S.ind.reservas, 20000);
}

// 1. arranque por época
for (const era of ["hoy", "2015", "2001", "1989", "1983"]) {
  const c = nuevo(), S = presidente(c, era), M = S.malvinas;
  if (!M) { mal(`${era}: no se creó la causa`); continue; }
  if ((era === "1983" || era === "1989") !== !!M.sinRelaciones) mal(`${era}: relaciones con Londres mal iniciadas`);
  if (M.avance > 20) mal(`${era}: arranca demasiado avanzada (${M.avance})`);
  if (era === "1983") { const r = c.accionMalvinas("pesca"); if (r.ok) mal("1983: cooperó con Londres sin relaciones"); if (c.accionMalvinas("relaciones").ok !== true) mal("1983: no pudo restablecer relaciones"); if (S.malvinas.sinRelaciones) mal("1983: siguen sin relaciones"); }
}

// 2. sin hacer nada, el reclamo no avanza solo
{ const c = nuevo(), S = presidente(c); const a0 = S.malvinas.avance; for (let i = 0; i < 48; i++) mes(c, S, () => 1); if (S.malvinas.avance > a0 + 0.5) mal(`sin hacer nada avanzó de ${a0} a ${S.malvinas.avance.toFixed(1)}`); if (V) console.log(`Pasivo: ${a0} → ${S.malvinas.avance.toFixed(1)} en 4 años`); }

// 3. la puerta: sin apoyo 40 no pasa de 34
{ const c = nuevo(), S = presidente(c); const M = S.malvinas; M.apoyo = 20; M.avance = 33; c.aplicarMalv({ avance: 10 }); if (M.avance > 34) mal(`pasó la puerta sin apoyo: ${M.avance}`); if (c.frenoMalv(M).falta[0].k !== "apoyo") mal("no explica que falta apoyo"); }

// 4. una campaña con criterio recupera las islas en varios mandatos, no en uno
const tiempos = []; let exitos = 0;
const N = 16;
for (let p = 0; p < N; p++) {
  const c = nuevo(), S = presidente(c);
  const pref = { malvMesaDialogo: 1, malvLeaseback: 0, malvPetroleras: 1, malvEvacuacion: 0, malvEjercicios: 0, malvVeteranos: 0, malvPesquero: 0 };
  let fin = null;
  for (let m = 0; m < 180 && !fin; m++) {
    for (const k of IND) if (!isFinite(S.ind[k])) mal(`campaña ${p}: indicador ${k} inválido`);
    const rec = c.recomendadasMalv(1)[0];
    if (rec) { const r = c.accionMalvinas(rec.id); if (r.ok === false) mal(`campaña ${p}: falló ${rec.id}: ${r.msg}`); }
    mes(c, S, id => pref[id] != null ? pref[id] : 0);
    if (S.malvinas.recuperadas) fin = S.mes;
  }
  if (fin) { exitos++; tiempos.push(fin); }
  if (V) console.log(`Campaña ${p}: ${fin ? "recuperadas en el mes " + fin : "no llegó"} · avance ${S.malvinas.avance.toFixed(0)} · ${JSON.stringify(Object.fromEntries(["apoyo", "londres", "islenos", "presencia", "consenso"].map(k => [k, Math.round(S.malvinas[k])])))}`);
}
const prom = tiempos.reduce((a, b) => a + b, 0) / Math.max(1, tiempos.length);
if (exitos < N / 4) mal(`una campaña constante casi nunca llega (${exitos}/${N})`);
if (tiempos.some(t => t < 48)) mal(`se recuperaron en un solo mandato (${Math.min(...tiempos)} meses)`);
if (prom > 150) mal(`demasiado lento: ${prom.toFixed(0)} meses en promedio`);

// 5. vía militar: cerrada salvo escenario extremo, y con costos gravísimos
{ const c = nuevo(), S = presidente(c);
  if (c.accionMalvinas("militar").ok) mal("la vía militar se abrió sin escenario extremo");
  const r = c.ordenJefatura("Invadí las Malvinas"); if (r.orden.veredicto !== "inviable" || r.orden.propuestas.some(p => /militar/i.test(p.t))) mal("sin escenario extremo el Jefe de Gabinete ofreció la vía militar");
  let exito = 0; const n = 150;
  for (let i = 0; i < n; i++) {
    const c2 = nuevo(), S2 = presidente(c2); S2.malvinas.crisisUK = { hasta: S2.mes + 6 }; S2.malvinas.presencia = 70;
    if (i === 0) { S2.ordenesMes = 0; const o = c2.ordenJefatura("Invadí las Malvinas"); if (o.orden.veredicto !== "riesgoso" || !o.orden.propuestas.some(p => /militar/i.test(p.t))) mal("en el escenario extremo no aparece la opción militar como riesgosa"); }
    const res0 = S2.ind.reservas, uk0 = c2.relPais("reinoUnido");
    const m = c2.accionMalvinas("militar");
    if (!m.ok) { mal("escenario extremo: no se pudo ordenar la operación"); break; }
    if (!(S2.ind.reservas < res0 - 1000) || !(c2.relPais("reinoUnido") < uk0 - 50)) mal("la operación militar no tuvo costos graves");
    if (S2.malvinas.ocupacion) {
      exito++;
      for (let k = 0; k < 3; k++) mes(c2, S2, id => id === "malvUltimatum" ? 0 : 0);
      if (S2.malvinas.ocupacion) mal("la ocupación no terminó con el ultimátum");
      if (S2.malvinas.recuperadas) mal("la fuerza terminó en una recuperación reconocida");
    }
  }
  if (exito / n > 0.35) mal(`la vía militar sale demasiado seguido (${exito}/${n})`);
  if (V) console.log(`Vía militar en escenario extremo: ${exito}/${n} desembarcos, todos con sanciones`);
}

// 6. la Jefatura de Gabinete propone acciones de la causa que se pueden ejecutar
{ const c = nuevo(), S = presidente(c);
  const r = c.ordenJefatura("Recuperá las Malvinas");
  if (!r.orden.razones.some(x => /etapa/.test(x))) mal("el Jefe de Gabinete no cuenta en qué etapa está la causa");
  if (r.orden.propuestas.filter(p => p.fn && p.fn[0] === "accionMalvinasJG").length < 3) mal("menos de tres acciones de la causa en la respuesta");
  const a0 = S.malvinas.avance; S.agenda = null; c.ejecutarPropuestaJG(0); if (!(S.malvinas.avance > a0)) mal("ejecutar el reclamo en los foros no movió la causa");
  // guardar y cargar
  c.guardar(); const c2 = nuevo(); c2.localStorage._d = c.localStorage._d; if (!c2.cargar() || !c2.get().malvinas || c2.get().malvinas.usadas.c24 == null) mal("la causa no sobrevive a guardar y cargar");
}

// 7. expedientes de la causa bien armados
{ const c = nuevo(); for (const d of c.D.filter(x => /^malv/.test(x.id))) { if (d.opciones.length !== 3) mal(`${d.id}: necesita 3 opciones`); for (const o of d.opciones) { if (!o.t || !o.pista) mal(`${d.id}: opción incompleta`); for (const k in o.ind || {}) if (!IND.includes(k)) mal(`${d.id}: efecto ${k}`); } } }

if (errores.length) { console.log("FALLAS en la causa Malvinas:\n - " + errores.slice(0, 30).join("\n - ")); process.exit(1); }
console.log(`Causa Malvinas: OK. Una campaña constante recupera las islas en ${exitos}/${N} partidas, en ${(prom / 12).toFixed(1)} años de promedio (mín. ${(Math.min(...tiempos) / 12).toFixed(1)}).`);
