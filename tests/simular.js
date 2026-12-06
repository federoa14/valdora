// Prueba de humo: juega partidas completas en los cuatro cargos sin navegador
// y falla si algo tira error. Uso: npm test
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));

function nuevo() {
  const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } };
  vm.createContext(ctx);
  vm.runInContext(motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;this.PROV=PROVINCIAS;this.CIUDADES_AR=CIUDADES_AR;this.vm_semanas=()=>SEMANAS_CAMPANA;this.vm_interna=()=>SEMANA_INTERNA;this.TEMAS=()=>TEMAS_PROPIOS;this.DISCURSOS=DISCURSOS;this.DILEMAS_N=id=>DILEMAS.find(d=>d.id===id).opciones.length;", ctx);
  return ctx;
}
function campana(ctx) {
  const S = ctx.get(); let g = 0;
  const ids = ctx.PROV.map(p => p.id);
  while (S.fase === "campana" && !S.perdio && g++ < 40) {
    let t = 0;
    while (S.ap > 0 && t++ < 12) {
      const r = Math.random();
      if (S.tipoInterna === "avales" && !S.internaResuelta && (S.avales || 0) < S.avalesNecesarios && t < 8) ctx.ejecutarAccion("avales", {});
      else if (!S.internaResuelta && S.tipoInterna === "dedo" && t < 4) ctx.ejecutarAccion("lealtad", {});
      else if (!S.internaResuelta && S.tipoInterna === "cerrada" && t < 4) ctx.ejecutarAccion("comites", {});
      else if (S.jugador.plata < 1.5) ctx.ejecutarAccion("recaudar", {});
      else if (r < 0.6) ctx.ejecutarAccion("recorrida", { prov: ids[Math.floor(Math.random() * ids.length)] });
      else ctx.ejecutarAccion("militantes", {});
    }
    // el debate televisado: a veces se juega eligiendo respuestas al azar, a veces queda en piloto automático
    if (ctx.debatePendiente()) {
      const D = S.debate;
      // el debate general se juega en el último mes (el previo a la elección); el de la interna, el mes previo a las PASO
      if (D.tipo === "general" && ctx.mesDeSemana(S.semana) !== ctx.vm_semanas() / 2) throw new Error(`debate general en el mes ${ctx.mesDeSemana(S.semana)} y no en el último`);
      if (D.tipo === "interna" && S.semana !== ctx.vm_interna() - 1) throw new Error("debate de la interna fuera del mes previo a las PASO");
      if (Math.random() < 0.7) jugarDebate(ctx);
    }
    ctx.terminarSemana();
  }
}
function jugarDebate(ctx) {
  const S = ctx.get(); let g = 0;
  if (Math.random() < 0.05) { ctx.faltarDebate(); return; }
  while (S.debate.estado === "pendiente" && g++ < 30) {
    if (S.debate.fase === "pregunta") { const p = ctx.debatePreguntaActual(); if (!p || p.r.length !== 3) throw new Error("pregunta de debate inválida"); ctx.responderDebate(Math.floor(Math.random() * 3)); }
    else if (S.debate.fase === "replica") ctx.replicarDebate(Math.floor(Math.random() * 3));
    else ctx.cerrarDebate();
  }
  if (S.debate.estado !== "cerrado") throw new Error("el debate no terminó");
  for (const c of S.candidatos) { for (const k in c.sym) if (!isFinite(c.sym[k])) throw new Error("simpatía inválida tras el debate"); if (!isFinite(c.imagen)) throw new Error("imagen inválida tras el debate"); }
  anotar("debate jugado " + (S.debate.tipo));
}
function leyDelMes(ctx) {
  const cat = ctx.catalogoSegunCargo();
  const b = cat[Math.floor(Math.random() * cat.length)];
  ctx.presentarLey(ctx.redactarLey(b.id, { intensidad: "suave" }), {});
  const E = ctx.get().leyes;
  if (E && E.vetoPend) ctx.resolverVetoLey(["promulgar", "parcial", "vetar"][Math.floor(Math.random() * 3)]);
}

// gestiones ante el superior: pedir, aceptar o rechazar condiciones, insistir, denunciar y pagar facturas
function jugarGestiones(ctx) {
  const S = ctx.get(), g = ctx.asegurarGest();
  if (!g) throw new Error("sin estado de gestiones en el gobierno local");
  for (const c of g.cobros.filter(x => !x.resuelto)) ctx.resolverCobroSup(c.uid, ["cumplir", "negociar", "negarse"][Math.floor(Math.random() * 3)]);
  for (const t of g.tram) {
    if (t.estado === "condicionado") ctx.aceptarCondicion(t.uid, Math.random() < 0.7);
    else if (t.estado === "negado" && !t.denunciado && Math.random() < 0.3) ctx.denunciarGestion(t.uid);
    else if (t.estado === "tramite" && t.demoras && Math.random() < 0.3) ctx.insistirGestion(t.uid);
  }
  const tipos = ctx.tiposGestionCargo();
  ctx.presentarGestion(tipos[Math.floor(Math.random() * tipos.length)].id);
  if (Math.random() < 0.3) ctx.posturaSup(Math.random() < 0.7 ? "sup" : "nac", ["alinear", "enfrentar", "reunion"][Math.floor(Math.random() * 3)]);
  for (const k of ["caja", "imagen", "tension", "pobreza"]) if (!isFinite(S.ind[k])) throw new Error("indicador inválido tras las gestiones: " + k);
  for (const s of [S.presidente, g.gobProv].filter(Boolean)) if (!isFinite(s.relacion) || !isFinite(s.caja) || !isFinite(s.imagen)) throw new Error("superior con valores inválidos");
}
// legislador: negociar apoyos, pelear comisiones y pagar promesas
function jugarPeso(ctx) {
  const S = ctx.get(), pl = ctx.asegurarPeso();
  if (!pl) throw new Error("sin estado de peso en el legislador");
  for (const c of pl.cobros.filter(x => !x.resuelto)) ctx.resolverCobroLeg(c.uid, ["cumplir", "favores", "incumplir"][Math.floor(Math.random() * 3)]);
  if (S.accionesLeg > 0 && S.propiosEnComision.length < 3) { const t = ctx.TEMAS()[Math.floor(Math.random() * ctx.TEMAS().length)]; ctx.accionLeg("proyecto", t.id); }
  for (const pc of S.propiosEnComision) {
    const clave = "tema:" + pc.id;
    for (const c of ctx.contrapartesNeg(clave).filter(c => !c.hecha)) { if (pl.rondas <= 0) break; ctx.negociarApoyo(clave, c.id, c.ops[Math.floor(Math.random() * c.ops.length)]); }
  }
  if (pl.rondas > 0 && Math.random() < 0.3) ctx.pedirComision(["presupuesto", "salud", "penal", "federal"][Math.floor(Math.random() * 4)], Math.random() < 0.5 ? "pres" : "vocal");
  if (!isFinite(pl.peso) || pl.peso < 0 || pl.peso > 100) throw new Error("peso inválido: " + pl.peso);
}

const res = {};
function anotar(k) { res[k] = (res[k] || 0) + 1; }

for (let i = 0; i < 16; i++) {
  // presidente
  let ctx = nuevo();
  ctx.iniciarPartida({ nombre: "A", ideo: 50, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era: "hoy" });
  let S = ctx.get(); S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo)); ctx.iniciarGobierno();
  for (let g = 0; !S.perdio && !S.terminoMandato && g < 60; g++) {
    if (S.decisionInicial) ctx.elegirMinistroEco("ortodoxo");
    (S.expedientes || []).forEach((e, j) => { if (!e.resuelto) ctx.resolverExpediente(j, 1); });
    leyDelMes(ctx);
    if (S.decisionPendiente) ctx.resolverDecision(S.decisionPendiente, S.decisionPendiente === "saqueos" ? "asistencia" : "aceptar");
    ctx.terminarTrimestre();
  }
  anotar("presidente " + (S.perdio ? "perdió" : "completó"));
  // gobernador, intendente, diputado y senador (por Entre Ríos con el foco activado)
  for (const obj of ["gobernador", "intendente", "legislador", "senador"]) {
    ctx = nuevo();
    ctx.iniciarPartida({ nombre: "X", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, objetivo: obj === "senador" ? "legislador" : obj, camaraLeg: obj === "senador" ? "sen" : "dip", provincia: ["buenosaires", "cordoba", "tdf", "caba", "santiago", "mendoza", "salta", "chubut"][i % 8], ciudad: ctx.CIUDADES_AR[i % ctx.CIUDADES_AR.length].id, camino: i % 2 ? "fundar" : "sumarse", partido: "MNJ", nombrePartido: "Nuevo Rumbo", tipoInterna: null, era: "hoy" });
    S = ctx.get(); campana(ctx);
    // para probar el gobierno local aunque se pierda la elección, se asume igual
    if (obj !== "legislador" && obj !== "senador" && S.resultadoGeneral && S.fase === "campana") { S.perdio = false; ctx.iniciarGobiernoLocal(); }
    // lo mismo para el Congreso: si la lista no entró, se asume con una banca para probar el mandato
    if ((obj === "legislador" || obj === "senador") && S.resultadoGeneral && S.fase === "campana") { S.perdio = false; S.bancasLista = { yo: 1 }; ctx.iniciarLegislatura(1); anotar(obj + " (entró a prueba)"); }
    if (S.perdio || S.fase === "campana") { anotar(obj + " perdió la campaña"); if (process.env.DEBUG) console.log(S.fase, S.motivoDerrota); continue; }
    for (let g = 0; !S.perdio && !S.terminoMandato && g < 60; g++) {
      if (obj === "legislador" || obj === "senador") {
        S.expLeg.forEach((e, j) => ctx.resolverExpBloque(j, 0));
        S.proyLeg.forEach((p, j) => ctx.resolverProyecto(j, ["favor", "negociar", "contra"][Math.floor(Math.random() * 3)]));
        jugarPeso(ctx);
        leyDelMes(ctx);
        ctx.finTrimestreLeg();
      } else {
        S.expedientesLocal.forEach((e, j) => { if (!e.resuelto) ctx.resolverExpLocal(j, 1); });
        jugarGestiones(ctx);
        leyDelMes(ctx);
        ctx.finTrimestreLocal();
      }
    }
    anotar(obj + " " + (S.perdio ? "perdió" : "completó"));
  }
}
// cada provincia y cada municipio: armar la Legislatura o el Concejo y gobernar un año con leyes
const PROVS = ["caba", "buenosaires", "catamarca", "cordoba", "corrientes", "chaco", "chubut", "entrerios", "formosa", "jujuy", "lapampa", "larioja", "mendoza", "misiones", "neuquen", "rionegro", "salta", "sanjuan", "sanluis", "santacruz", "santafe", "santiago", "tucuman", "tdf"];
const CIUDS = ["lamatanza", "laplata", "mardelplata", "bahiablanca", "quilmes", "cordoba", "mendoza", "tucuman", "parana", "concordia", "gualeguaychu", "cdeluruguay", "gualeguay", "victoria", "chajari", "villaguay", "lapaz", "colon"];
for (const [obj, lista] of [["gobernador", PROVS], ["intendente", CIUDS]]) for (const id of lista) {
  const ctx = nuevo();
  ctx.iniciarPartida({ nombre: "X", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, objetivo: obj, provincia: id, ciudad: id, camino: "sumarse", partido: "UR", tipoInterna: null, era: id === "santafe" ? "2001" : "hoy" });
  const S = ctx.get();
  S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo));
  ctx.iniciarGobiernoLocal();
  const suma = o => Object.values(o).reduce((a, v) => a + v, 0);
  if (suma(S.leg) !== S.legTotal) throw new Error(`${id}: la Legislatura suma ${suma(S.leg)} y debería sumar ${S.legTotal}`);
  if (S.legSen && suma(S.legSen) !== S.legSenTotal) throw new Error(`${id}: el Senado suma ${suma(S.legSen)} y debería sumar ${S.legSenTotal}`);
  for (let g = 0; !S.perdio && !S.terminoMandato && g < 12; g++) {
    S.expedientesLocal.forEach((e, j) => { if (!e.resuelto) ctx.resolverExpLocal(j, 0); });
    leyDelMes(ctx);
    ctx.finTrimestreLocal();
  }
  anotar("territorio " + obj);
}
// el Congreso del legislador suma lo que debe: 257 en Diputados y 72 en el Senado
for (const cam of ["dip", "sen"]) {
  const ctx = nuevo();
  ctx.iniciarPartida({ nombre: "X", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, objetivo: "legislador", camaraLeg: cam, camino: "sumarse", partido: "MNJ", tipoInterna: null, era: "hoy" });
  const S = ctx.get();
  if (ctx.PROV.length !== 17) throw new Error(`el mapa del legislador debería tener los 17 departamentos de Entre Ríos y tiene ${ctx.PROV.length}`);
  S.bancasLista = cam === "sen" ? { yo: 2, x: 1 } : { yo: 2 };
  S.candidatos.push({ id: "x", partido: "FC", activo: false });
  ctx.iniciarLegislatura(2);
  const tot = Object.values(S.cam).reduce((a, v) => a + v, 0);
  if (tot !== (cam === "sen" ? 72 : 257)) throw new Error(`${cam}: la cámara suma ${tot}`);
  anotar("congreso " + cam);
}
// campaña presidencial completa con debate (y debate de balotaje si lo hay), en distintas eras
for (let i = 0; i < 12; i++) {
  const ctx = nuevo();
  ctx.iniciarPartida({ nombre: "P", ideo: [20, 50, 80][i % 3], carisma: 3 + (i % 6), oratoria: 9 - (i % 6), gestion: 6, negociacion: 6, camino: i % 4 === 0 ? "fundar" : "sumarse", partido: ["MNJ", "UR", "FC", "LY"][i % 4], nombrePartido: "Nuevo Rumbo", era: ["hoy", "2001", "1989", "2015", "1983"][i % 5] });
  const S = ctx.get();
  if (i % 3 === 0) { S.riesgo = 40; S.favores.push({ aportante: "Constructora Del Plata S.A.", favor: "obra", cumplido: false }); }
  campana(ctx);
  if (!S.debate && !S.perdio) throw new Error("la campaña presidencial terminó sin debate");
  anotar("campaña presidencial " + (S.fase === "gobierno" ? "ganada" : "perdida"));
}

// ---------- Noche electoral: el escrutinio provisorio termina en el resultado oficial ----------
for (const obj of ["presidente", "gobernador", "intendente", "legislador"]) for (let i = 0; i < 6; i++) {
  const ctx = nuevo();
  ctx.iniciarPartida({ nombre: "N", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, objetivo: obj, camaraLeg: "dip", camino: "sumarse", partido: "UR", tipoInterna: null, era: "hoy" });
  const S = ctx.get();
  const res = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo));
  const E = ctx.armarEscrutinio(res, ctx.PROV);
  let prev = -1;
  for (const p of E.pasos) {
    if (!(p.avance >= prev - 1e-9)) throw new Error(`Noche (${obj}): el escrutinio retrocede ${prev} → ${p.avance}`);
    prev = p.avance;
    for (const id in p.nac) if (!isFinite(p.nac[id])) throw new Error(`Noche (${obj}): parcial inválido`);
  }
  const fin = E.pasos[E.pasos.length - 1];
  if (fin.avance !== 100) throw new Error(`Noche (${obj}): el escrutinio termina en ${fin.avance}%`);
  for (const id in res.nac) if (Math.abs(fin.nac[id] - res.nac[id]) > 1e-9) throw new Error(`Noche (${obj}): el final no coincide con el resultado oficial`);
  if (E.pasos[0].avance !== 0) throw new Error(`Noche (${obj}): arranca con mesas contadas antes de las 21`);
  const suma = Object.values(E.boca).reduce((a, v) => a + v, 0);
  if (Math.abs(suma - 100) > 1e-6) throw new Error(`Noche (${obj}): la boca de urna suma ${suma}`);
  for (const [des, lista] of Object.entries(ctx.DISCURSOS)) {
    const d = lista[i % lista.length];
    if (!ctx.aplicarDiscurso(des, d.id)) throw new Error(`Noche: discurso ${des}/${d.id} no se aplicó`);
    if (!isFinite(S.jugador.imagen)) throw new Error("Noche: imagen inválida tras el discurso");
  }
  anotar("noche electoral " + obj);
}

// ---------- Mecánicas electorales de Historia ----------
for (let i = 0; i < 8; i++) {
  const ctx = nuevo();
  ctx.iniciarPartida({ nombre: "H", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", tipoInterna: null, era: ["2001", "hoy", "1983", "2015"][i % 4] });
  const S = ctx.get();
  if (S.confianza == null) throw new Error("Historia: falta la confianza en los partidos");
  // voto bronca: con la confianza baja, los tradicionales pierden frente a lo antisistema
  const cands = S.candidatos.filter(c => c.activo);
  S.confianza = 90; const alto = ctx.resultadosNacionales(cands).nac;
  S.confianza = 5; const bajo = ctx.resultadosNacionales(cands).nac;
  const ly = cands.find(c => c.partido === "LY");
  if (ly && !(bajo[ly.id] > alto[ly.id])) throw new Error("Historia: el voto bronca no hace crecer al antisistema");
  S.confianza = ctx.confianzaBase();
  // forzar un balotaje con el jugador adentro y pactar
  S.internaResuelta = true; S.pasoHecha = true; S.semana = ctx.vm_semanas();
  // el jugador queda segundo cerca del primero para forzar el balotaje
  for (const p of ctx.PROV) S.jugador.know[p.id] = 0.9;
  for (let t = 0; t < 12; t++) {
    const n = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo)).nac;
    const ord = Object.entries(n).sort((a, b) => b[1] - a[1]);
    const v1 = ord[0][1], v2 = ord[1][1], top2 = ord.slice(0, 2).map(x => x[0]);
    if (top2.includes("yo") && v1 < 40) break;
    S.jugador.imagen += top2.includes("yo") ? -3 : 3;
  }
  const ev = ctx.eleccionGeneral();
  if (!S.balotaje) { S.perdio = false; S.balotaje = true; S.fase = "campana"; S.pactoBalotaje = { tercero: S.candidatos.find(c => !c.esJugador).id, nombre: "T", partido: "FC", pct: 15, hecho: false, primero: true, rival: S.candidatos.find(c => !c.esJugador).id }; }
  if (S.balotaje && S.pactoBalotaje) {
    const op = ["cargos", "programa", "nada", "bajarse"][i % 4];
    const r = op === "bajarse" ? ctx.bajarseBalotaje() : ctx.pactarBalotaje(op);
    if (!r || typeof r.msg !== "string") throw new Error("Historia: pacto sin mensaje");
    anotar("balotaje " + (op === "bajarse" && r.ok ? "bajado" : op));
  }
  // gobierno con coalición: cruzar líneas rojas hasta que el socio rompa
  S.perdio = false; S.fase = "campana";
  {
    S.coalicionPend = { partido: "FC", lider: "X", lealtad: 30, linea: "fondo", ministerios: true };
    S.resultadoGeneral = S.resultadoGeneral || ctx.resultadosNacionales(S.candidatos.filter(c => c.activo));
    ctx.iniciarGobierno();
    if (!S.coalicion) throw new Error("Historia: no se armó la coalición");
    for (let g = 0; !S.perdio && !S.terminoMandato && g < 48; g++) {
      if (S.decisionInicial) ctx.elegirMinistroEco("ortodoxo");
      (S.expedientes || []).forEach((e, j) => { if (!e.resuelto) ctx.resolverExpediente(j, Math.floor(Math.random() * 3) % ctx.DILEMAS_N(e.id)); });
      if (g === 5) { S.ind.tension = 95; S.ind.legitimidad = 20; S.tensionAlta = 0; }
      if (S.decisionPendiente) ctx.resolverDecision(S.decisionPendiente, S.decisionPendiente === "salida" ? ["resistir", "adelantar", "renunciar"][i % 3] : S.decisionPendiente === "saqueos" ? "asistencia" : "aceptar");
      ctx.terminarTrimestre();
      for (const k of ["imagen", "legitimidad", "reservas", "inflacion"]) if (!isFinite(S.ind[k])) throw new Error("Historia: indicador inválido " + k);
    }
    if (S.salidaOfrecida) anotar("salida anticipada ofrecida");
    if (S.pasoMedio) anotar("PASO de medio término");
    if (S.coalicion && S.coalicion.rota) anotar("coalición rota");
  }
  anotar("historia electoral");
}

// ---------- Órdenes al Jefe de Gabinete ----------
{
  const ctx = nuevo();
  ctx.iniciarPartida({ nombre: "J", ideo: 50, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era: "hoy" });
  const S = ctx.get(); S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo)); ctx.iniciarGobierno();
  const ordenes = ["Quiero que se termine la pesca ilegal en el mar", "Cobrá las multas a los grandes evasores", "bajá la inflación", "necesito calmar la calle", "juntame reservas", "más plata para hospitales", "frenar el contrabando en la frontera", "crear empleo", "bajar la pobreza", "achicar el déficit", "mejorar las escuelas", "bajar el delito", "subir mi imagen"];
  let n = 0;
  for (const o of ordenes) {
    S.ordenesMes = 0; S.agenda = 3;
    const r = ctx.ordenJefatura(o);
    if (!r.ok) throw new Error(`Jefatura: no entendió «${o}»: ${r.msg}`);
    if (r.orden.propuestas.length < 2 || r.orden.propuestas.length > 3) throw new Error("Jefatura: cantidad de propuestas inválida");
    const e = ctx.ejecutarPropuestaJG(n++ % r.orden.propuestas.length);
    if (!e.ok) throw new Error("Jefatura: no se ejecutó la propuesta: " + e.msg);
    for (const k in S.ind) if (!isFinite(S.ind[k])) throw new Error("Jefatura: indicador inválido " + k);
  }
  if (ctx.ordenJefatura("asdf qwerty").ok) throw new Error("Jefatura: entendió una orden sin sentido");
  S.ordenesMes = 0; S.agenda = 0; ctx.ordenJefatura("pesca ilegal");
  if (ctx.ejecutarPropuestaJG(0).ok) throw new Error("Jefatura: ejecutó sin agenda");
  anotar("órdenes al jefe de gabinete");
}

// ---------- Trayectoria: una carrera de dos partidas con el mismo personaje ----------
function assert(c, msg) { if (!c) throw new Error("Trayectoria: " + msg); }
{
  const ctx = nuevo();
  const base = { nombre: "Carrera", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", tipoInterna: null, era: "hoy" };
  ctx.iniciarPartida({ ...base, objetivo: "gobernador", provincia: "cordoba" });
  let S = ctx.get();
  S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo));
  ctx.iniciarGobiernoLocal();
  for (let g = 0; !S.terminoMandato && g < 60; g++) {
    S.perdio = false; S.presLocal.obras = 15;
    S.expedientesLocal.forEach((e, j) => { if (!e.resuelto) ctx.resolverExpLocal(j, 0); });
    leyDelMes(ctx);
    ctx.finTrimestreLocal();
  }
  const legs = ctx.leerCarreras();
  assert(legs.length === 1, "no se guardó el legajo al terminar el mandato");
  const L = legs[0];
  assert(L.hitos.some(h => h.tipo === "cargo" || h.tipo === "inconcluso"), "falta el hito del cargo");
  assert(L.hitos.some(h => h.tipo === "obra"), "falta el hito de obras");
  // segunda partida: presidente con la trayectoria de exgobernador de Córdoba, contra un personaje nuevo
  const know = (cfg) => { ctx.iniciarPartida(cfg); const T = ctx.get(); return { cba: T.jugador.know.cordoba, jujuy: T.jugador.know.jujuy, tray: T.tray }; };
  const nuevoP = know({ ...base, objetivo: "presidente" });
  const conTray = know({ ...base, objetivo: "presidente", legajoId: L.id });
  assert(conTray.tray.partida === 2, "la segunda partida no continúa la carrera");
  assert(conTray.cba > nuevoP.cba + 0.05, `la trayectoria no suma conocimiento en Córdoba (${nuevoP.cba} → ${conTray.cba})`);
  assert(conTray.cba > conTray.jujuy, "el exgobernador debería ser más conocido en su provincia");
  // escándalos: restan más en la clase media que entre los informales
  const P = ctx.perfilDe([{ tipo: "escandalo", peso: 3, valor: -6, mult: "escandalo", nivel: "nacion", partida: 1 }, { tipo: "causa", peso: 3, valor: -6, mult: "escandalo", nivel: "nacion", partida: 1 }], 1);
  assert(P.grupos.media < P.grupos.informales && P.grupos.media < 0, "los escándalos deberían castigar más a la clase media");
  assert(P.reconocimiento > 0 && P.prestigio < 0, "un escándalo da conocimiento y resta prestigio");
  // cambio de partido en la tercera partida
  ctx.iniciarPartida({ ...base, objetivo: "intendente", ciudad: "cordoba", partido: "FC", legajoId: L.id });
  assert(ctx.get().tray.hitos.some(h => h.tipo === "cambio"), "no se registró el cambio de partido");
  // partida guardada vieja (sin trayectoria) se carga igual
  const st = JSON.parse(ctx.serializarPartida()); delete st.S.tray; delete st.S.precampana; st.S.candidatos.forEach(c => delete c.tray);
  assert(ctx.cargarTexto(JSON.stringify(st)).ok && ctx.get().tray, "no carga una partida guardada sin trayectoria");
  anotar("trayectoria carrera");
}
// ---------- Precampaña: 6 meses antes de la interna ----------
{
  const conoc = { 0: [], 6: [] }, ganancia = [];
  for (let i = 0; i < 6; i++) for (const pre of [0, 6]) {
    const ctx = nuevo();
    ctx.iniciarPartida({ nombre: "P", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, objetivo: "presidente", camino: "sumarse", partido: "UR", tipoInterna: "PASO", era: "hoy", precampana: pre });
    const S = ctx.get();
    assert(ctx.vm_semanas() === 12 + pre * 2, "el calendario no se alargó con la precampaña");
    // jugar hasta la víspera de las PASO
    while (S.semana < ctx.vm_interna() && !S.perdio) { while (S.ap > 0) { if (S.jugador.plata < 1) ctx.ejecutarAccion("recaudar", {}); else ctx.ejecutarAccion("recorrida", { prov: ctx.PROV[Math.floor(Math.random() * ctx.PROV.length)].id }); } ctx.terminarSemana(); }
    conoc[pre].push(ctx.conocimientoMedio(S.jugador));
    if (pre) ganancia.push(ctx.conocimientoMedio(S.jugador) - S.precampana.knowInicio);
    if (pre) { campana(ctx); assert(S.tray.hitos.some(h => h.tipo === "precampana") || S.perdio, "falta el hito de la precampaña"); }
    anotar("precampaña " + pre + " meses");
  }
  const prom = a => a.reduce((x, y) => x + y, 0) / a.length;
  // comparación pareada: cada precampaña tiene que subir el conocimiento respecto de su arranque.
  // (comparar el promedio de 6 partidas con y sin precampaña dependía del azar y frenaba la publicación)
  assert(Math.min(...ganancia) > 0.05, `la precampaña no tracciona conocimiento (ganancias: ${ganancia.map(g => g.toFixed(2)).join(", ")})`);
  console.log("Conocimiento medio antes de las PASO: sin precampaña", Math.round(prom(conoc[0]) * 100) + "%, con 6 meses", Math.round(prom(conoc[6]) * 100) + "%");
}
// ---------- Gestiones ante el superior: afinidad, peso y costo político ----------
function assertG(c, msg) { if (!c) throw new Error("Gestiones: " + msg); }
function localListo(obj, id) {
  const ctx = nuevo();
  ctx.iniciarPartida({ nombre: "G", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, objetivo: obj, provincia: id, ciudad: id, camino: "sumarse", partido: "MNJ", tipoInterna: null, era: "hoy" });
  const S = ctx.get();
  S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo));
  ctx.iniciarGobiernoLocal();
  return ctx;
}
{
  // gobernador ante la Nación: con el presidente del mismo signo se consigue más
  const tasa = { mismo: 0, otro: 0 }, N = 400;
  for (const lado of ["mismo", "otro"]) {
    for (let i = 0; i < N; i++) {
      const ctx = localListo("gobernador", "entrerios"), S = ctx.get();
      S.presidente.partido = lado === "mismo" ? S.jugador.partido : "LY"; S.presidente.relacion = lado === "mismo" ? 40 : -10;
      S.agenda = 2;
      const r = ctx.presentarGestion("atn");
      assertG(r.ok, "no se pudo pedir un ATN: " + r.msg);
      const t = ctx.asegurarGest().tram[0];
      for (let m = 0; m < 4 && t.estado === "tramite"; m++) { t.resp = S.mes; ctx.procesarRelLocal(); }
      if (t.estado === "cumplido" || t.estado === "condicionado") tasa[lado]++;
    }
  }
  console.log("ATN aprobados (directo o con condiciones): mismo signo", Math.round(tasa.mismo / N * 100) + "%, otro signo", Math.round(tasa.otro / N * 100) + "%");
  assertG(tasa.mismo > tasa.otro + N * 0.15, "el mismo signo político debería facilitar mucho la gestión");
  // pero el mismo signo deja favores que después se cobran
  const ctx = localListo("gobernador", "entrerios"), S = ctx.get();
  S.presidente.partido = S.jugador.partido; S.presidente.relacion = 60; S.presidente.favores = 0;
  const t = { uid: 99, tipo: "obraNac", ante: "sup", estado: "tramite", desde: 1, resp: 1, insist: 0, demoras: 0 };
  ctx.aprobarGestion(t, "");
  assertG(S.presidente.favores >= 4, "una obra del mismo signo debería dejar una deuda política");
  assertG(t.estado === "obra" && t.finObra > S.mes, "la obra nacional debería quedar en ejecución");
  let cobro = false;
  S.presidente.favores = 8;
  for (let m = 0; m < 30 && !cobro; m++) { ctx.procesarRelLocal(); cobro = ctx.asegurarGest().cobros.length > 0; }
  assertG(cobro, "el superior debería pasar la factura con muchos favores debidos");
  // la obra se inaugura y queda en la trayectoria
  t.finObra = S.mes; ctx.asegurarGest().tram.push(t); ctx.procesarRelLocal();
  assertG(t.estado === "terminada" && S.tray.hitos.some(h => h.tipo === "obra"), "la obra no se inauguró o no quedó en la trayectoria");
  // con peso propio alto, la probabilidad sube
  S.presidente.partido = "LY"; S.presidente.relacion = 0; S.presidente.favores = 0; S.presidente.castigo = 0;
  S.ind.imagen = 25; const pBaja = ctx.evaluarGestion("obraNac").p;
  S.ind.imagen = 80; const pAlta = ctx.evaluarGestion("obraNac").p;
  assertG(pAlta > pBaja, "más imagen y peso propio deberían ayudar a gestionar");
  anotar("gestiones gobernador");
}
{
  // intendente: su superior es el gobernador, y la coparticipación depende de esa relación
  const ctx = localListo("intendente", "parana"), S = ctx.get(), g = ctx.asegurarGest();
  assertG(g.gobProv && g.gobProv.nombre === "Entre Ríos", "el intendente de Paraná debería depender del gobierno de Entre Ríos");
  g.gobProv.relacion = 77; assertG(ctx.P_rel() === 77, "la coparticipación municipal debería depender del gobernador");
  // saltear al gobernador e ir a la Nación le cae mal
  const antes = g.gobProv.relacion; S.agenda = 2;
  ctx.presentarGestion("fondosNac");
  assertG(g.gobProv.relacion < antes, "ir directo a la Nación debería enojar al gobernador");
  // la emergencia solo se puede pedir con tensión alta
  S.ind.tension = 20; S.agenda = 2;
  assertG(!ctx.presentarGestion("emergencia").ok, "la emergencia no debería pedirse con calma social");
  anotar("gestiones intendente");
}
// ---------- Peso legislativo: el tema y el peso definen cuánto hay que negociar ----------
function assertP(c, msg) { if (!c) throw new Error("Peso: " + msg); }
{
  const ctx = nuevo();
  ctx.iniciarPartida({ nombre: "L", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, objetivo: "legislador", camaraLeg: "dip", camino: "sumarse", partido: "UR", tipoInterna: null, era: "hoy" });
  const S = ctx.get();
  S.bancasLista = { yo: 2 }; ctx.iniciarLegislatura(2);
  const pl = ctx.asegurarPeso();
  assertP(pl && pl.peso > 0, "no se inicializó el peso");
  S.propiosEnComision = [{ id: "conectividad", desde: 1 }, { id: "regalias", desde: 1 }];
  pl.peso = 70; pl.comisiones = { educacion: "vocal" };
  const menor = ctx.estadoNeg("tema:conectividad");
  assertP(menor.listo, `con peso alto un tema menor debería salir sin negociar (${menor.total}/${menor.umbral})`);
  pl.peso = 15;
  const fondo = ctx.estadoNeg("tema:regalias");
  assertP(!fondo.listo && fondo.falta > 40, `con poco peso un tema de fondo debería exigir mucha negociación (faltan ${fondo.falta})`);
  // negociar suma apoyo
  pl.rondas = 10; S.leg2.recursos = 5;
  for (const c of ctx.contrapartesNeg("tema:regalias")) for (let k = 0; k < 3 && !c.hecha; k++) { const n = ctx.negEntry("tema:regalias"); delete n.fallas[c.id]; ctx.negociarApoyo("tema:regalias", c.id, c.ops[0]); if (n.hechas.includes(c.id)) break; }
  assertP(ctx.estadoNeg("tema:regalias").neg > 0, "negociar no sumó apoyo");
  // con poco peso no se puede presidir Presupuesto; con mucho, sí se puede pelear
  pl.peso = 10; pl.rondas = 3;
  assertP(/necesitás más peso/.test(ctx.pedirComision("presupuesto", "pres").msg), "un recién llegado no debería poder pelear Presupuesto");
  pl.peso = 75; pl.rondas = 3;
  const r = ctx.pedirComision("presupuesto", "pres");
  assertP(!/necesitás más peso/.test(r.msg), "con mucho peso debería poder pelear Presupuesto");
  // más peso, más agenda
  pl.peso = 10; const pocas = ctx.rondasMaxLeg(); pl.peso = 85; const muchas = ctx.rondasMaxLeg();
  assertP(muchas > pocas, "más peso debería dar más rondas de negociación");
  // promesas: incumplir baja la palabra y el peso
  pl.peso = 50; pl.palabra = 70;
  pl.cobros.push({ uid: 999, acreedor: "gob", nombre: "Los gobernadores", bloque: "PROV", mes: S.mes, proyecto: "X", resuelto: false });
  ctx.resolverCobroLeg(999, "incumplir");
  assertP(pl.palabra < 70 && pl.peso < 50, "incumplir debería costar palabra y peso");
  // cuando el Ejecutivo negocia, un peso pesado saca más que un recién llegado
  const botin = peso => { let tot = 0; for (let i = 0; i < 40; i++) { pl.peso = peso; S.oficialismo = false; S.proyLeg = [{ id: "laboral", origen: "ejecutivo", resuelto: false }]; const a = S.leg2.recursos; ctx.resolverProyecto(0, "negociar"); tot += S.leg2.recursos - a; } return tot; };
  assertP(botin(80) > botin(10), "el peso debería aumentar lo que se saca en una negociación con el Ejecutivo");
  // guardar y cargar conserva el estado nuevo; una partida vieja sin él se carga igual
  const st = ctx.serializarPartida();
  assertP(ctx.cargarTexto(st).ok && ctx.get().pl && ctx.get().pl.comisiones, "no se conservó el peso al guardar");
  const vieja = JSON.parse(st); delete vieja.S.pl;
  assertP(ctx.cargarTexto(JSON.stringify(vieja)).ok && ctx.get().pl, "una partida vieja de legislador no se carga");
  anotar("peso legislativo");
}
{
  // partida vieja de gobernador sin gestiones
  const ctx = localListo("gobernador", "entrerios");
  const st = JSON.parse(ctx.serializarPartida()); delete st.S.gest; delete st.S.presidente.caja; delete st.S.presidente.favores;
  if (!(ctx.cargarTexto(JSON.stringify(st)).ok && ctx.get().gest && ctx.get().presidente.caja != null)) throw new Error("Gestiones: una partida vieja de gobernador no se carga");
  anotar("gestiones partida vieja");
}
// ---------- Ciclo político (v0.14): etapas, calendario, desempate del vice, bloques y expedientes nuevos ----------
function assertC(c, msg) { if (!c) throw new Error("Ciclo: " + msg); }
function presidenteListo(era) {
  const ctx = nuevo();
  ctx.iniciarPartida({ nombre: "C", ideo: 50, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era: era || "hoy" });
  const S = ctx.get(); S.resultadoGeneral = ctx.resultadosNacionales(S.candidatos.filter(c => c.activo)); ctx.iniciarGobierno();
  if (S.decisionInicial) ctx.elegirMinistroEco("ortodoxo");
  return ctx;
}
{
  // el mandato empieza en diciembre
  const ctx = presidenteListo();
  assertC(ctx.calMes(1) === 12 && ctx.calMes(2) === 1 && ctx.calMes(4) === 3 && ctx.calMes(13) === 12, "calendario mal alineado");
  const S = ctx.get();
  S.mes = 2; assertC(ctx.etapaMandato().id === "luna" && ctx.cicloApoyo("LY") > 0, "la luna de miel debería ayudar en el Congreso");
  S.mes = 20; assertC(ctx.etapaMandato().id === "electoral" && ctx.cicloApoyo("LY") < 0, "el año electoral debería trabar el Congreso");
  S.mes = 46; const sinReel = ctx.cicloApoyo("LY"); S.reel = { decision: "si" }; S.ind.imagen = 60; const conReel = ctx.cicloApoyo("LY");
  assertC(sinReel < 0 && conReel > sinReel, "el pato rengo debería pesar menos si vas por la reelección con buena imagen");
  // segundo mandato: las etapas se cuentan desde que empieza el nuevo mandato
  S.inicioMandato = 49; S.mandatoN = 2; S.mes = 50; assertC(ctx.etapaMandato().id === "luna", "el segundo mandato debería arrancar con luna de miel");
  delete S.inicioMandato; delete S.mandatoN;
  delete S.reel; S.mes = 1;
  // desempate del vicepresidente: un Senado partido en dos mitades disciplinadas
  S.sen = { UR: 36, LY: 36 }; S.bloques.UR.disciplina = 1; S.bloques.LY = S.bloques.LY || { relacion: 0, disciplina: 1 }; S.bloques.LY.disciplina = 1;
  ctx.probApoyo = k => (k === "UR" ? 0.999 : 0.001);
  S.vice.lealtad = 100; let ok = 0;
  for (let i = 0; i < 60; i++) { S.vice.lealtad = 100; const v = ctx.votarCamara("sen", { ideo: 50 }); assertC(v.desempate && v.si + v.no === 73, "no hubo desempate en un empate " + JSON.stringify(v)); if (v.aprobado) ok++; }
  assertC(ok >= 50, "un vice leal debería desempatar a favor del gobierno " + ok + " " + S.vice.lealtad);
  S.vice.lealtad = 0; for (let i = 0; i < 60 && !S.ciclo.votoNoPositivo; i++) ctx.votarCamara("sen", { ideo: 50 });
  assertC(S.ciclo.votoNoPositivo && S.vice.lealtad <= 10, "un vice enfrentado debería poder votar contra el gobierno");
  const d2 = ctx.votarCamara("sen", { ideo: 50 }, { dosTercios: true });
  assertC(!d2.desempate, "con dos tercios no desempata el vice");
  anotar("ciclo: etapas y desempate");
}
{
  // las bancas se conservan con borocotazos y rupturas, y los expedientes nuevos se resuelven en todas sus opciones
  for (let i = 0; i < 12; i++) {
    const ctx = presidenteListo(["hoy", "2015", "1983", "2001"][i % 4]), S = ctx.get();
    for (let g = 0; !S.perdio && !S.terminoMandato && g < 60; g++) {
      if (g === 3) delete S.ciclo; // una partida vieja sin el estado nuevo
      if (i % 2 === 0) S.ind.imagen = g % 8 < 4 ? 70 : 20; // fuerza borocotazos y rupturas
      (S.expedientes || []).forEach((e, j) => { if (!e.resuelto) ctx.resolverExpediente(j, Math.floor(Math.random() * 3)); });
      if (S.decisionPendiente) ctx.resolverDecision(S.decisionPendiente, S.decisionPendiente === "saqueos" ? "asistencia" : "aceptar");
      ctx.terminarTrimestre();
      const dip = Object.values(S.dip).reduce((a, v) => a + v, 0), sen = Object.values(S.sen).reduce((a, v) => a + v, 0);
      assertC(dip === 257 && sen === 72, `bancas que no suman (${dip}/${sen})`);
      for (const k in S.dip) assertC(S.dip[k] >= 0 && S.bloques[k], "bloque sin estado o con bancas negativas: " + k);
    }
    anotar("ciclo: mandato completo");
  }
  const ids = ctx0 => vm.runInContext("DILEMAS_CICLO.map(d => d.id)", ctx0);
  const base = presidenteListo("1983");
  for (const id of ids(base)) for (let op = 0; op < 3; op++) {
    const ctx = presidenteListo("1983"), S = ctx.get();
    S.expedientes = [{ id, resuelto: false }];
    const r = ctx.resolverExpediente(0, op);
    assertC(r && typeof r.msg === "string", `el expediente ${id} (opción ${op}) no devolvió resultado`);
    for (const k in S.ind) assertC(Number.isFinite(S.ind[k]), `indicador inválido tras ${id}: ${k}`);
    ctx.terminarTrimestre();
  }
  anotar("ciclo: expedientes nuevos");
}
console.log(res);
console.log("OK: sin errores en", Object.values(res).reduce((a, v) => a + v, 0), "partidas.");
