// Área personal: datos, equipo, referentes y encuestadora. Uso: node tests/personal.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
function ctx(store) {
  store = store || {};
  const c = { console, Math, localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } };
  vm.createContext(c);
  vm.runInContext(motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;this.set=v=>{S=v;};this.R=R;this.PUESTOS=PUESTOS_PROY;this.CONS=CONSULTORAS;this.ROLES=ROLES_EQUIPO;", c);
  return c;
}
const errores = [], mal = m => errores.push(m);
const cfg = (o = {}) => ({ nombre: "Ana Prueba", ideo: 48, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era: "hoy", objetivo: "presidente", ...o });
const finito = (v, n) => { if (!Number.isFinite(v)) mal(`${n} no es finito: ${v}`); };

// 1. proyección en todos los puestos, en los cuatro cargos y en campaña
for (const o of ["presidente", "gobernador", "intendente", "legislador"]) {
  const c = ctx(); c.iniciarPartida(cfg({ objetivo: o, camaraLeg: "dip" }));
  const S = c.get();
  if (!S.personal) mal(`${o}: sin estado personal al iniciar`);
  const pr = c.proyeccionInterna();
  if (pr.length !== c.PUESTOS.length) mal(`${o}: faltan puestos en la proyección`);
  for (const p of pr) {
    for (const k of ["intencion", "techo", "conoce", "positiva", "negativa", "chance"]) finito(p[k], `${o}/${p.id}.${k}`);
    if (p.chance < 0 || p.chance > 1) mal(`${o}/${p.id}: chance fuera de rango`);
    if (p.intencion > p.techo + 1e-9) mal(`${o}/${p.id}: intención por encima del techo`);
    if (p.positiva + p.negativa > p.conoce + 1e-6) mal(`${o}/${p.id}: imagen mayor que el conocimiento`);
  }
  // presidente es lo más difícil para alguien que recién arranca
  const pres = pr.find(p => p.id === "presidente"), conc = pr.find(p => p.id === "concejal");
  if (pres.chance > conc.chance + 0.2 && o !== "presidente") mal(`${o}: presidente más fácil que concejal`);
}

// 2. encuestadoras: costo, límite por mes y plata
{
  const c = ctx(); c.iniciarPartida(cfg()); const S = c.get();
  S.jugador.plata = 10;
  const r1 = c.contratarEstudio("zubiria", { alcance: "todos", segmentar: true });
  if (!r1.ok) mal("no se pudo contratar Zubiría: " + r1.msg);
  if (Math.abs(S.jugador.plata - (10 - (1.6 * 2.2 + 0.3))) > 1e-6) mal(`costo mal cobrado: queda ${S.jugador.plata}`);
  if (r1.ok && (!r1.est.grupos || !r1.est.focus || r1.est.puestos.length !== c.PUESTOS.length)) mal("estudio completo incompleto");
  const r2 = c.contratarEstudio("rapida", { alcance: "uno", puesto: "gobernador" });
  if (!r2.ok || r2.est.puestos.length !== 1 || r2.est.puestos[0].id !== "gobernador") mal("estudio de un puesto mal armado");
  if (c.contratarEstudio("rapida", { alcance: "uno" }).ok) mal("dejó encargar más de 2 estudios en el mes");
  c.terminarSemana();
  S.jugador.plata = 0.05;
  if (c.contratarEstudio("rapida", { alcance: "uno" }).ok) mal("dejó encargar sin plata");
}

// 3. las baratas se equivocan más e inflan al cliente
{
  const c = ctx(); c.iniciarPartida(cfg()); const S = c.get();
  const err = {}, ses = {};
  for (const id of ["rapida", "zubiria"]) {
    let e = 0, s = 0, n = 0;
    for (let i = 0; i < 150; i++) {
      S.personal.usoMes = {}; S.jugador.plata = 50;
      const r = c.contratarEstudio(id, { alcance: "uno", puesto: "presidente" });
      const p = r.est.puestos[0];
      e += Math.abs(p.intencion - p.real); s += p.intencion - p.real; n++;
    }
    err[id] = e / n; ses[id] = s / n;
  }
  if (!(err.rapida > err.zubiria)) mal(`la online no se equivoca más (${err.rapida.toFixed(2)} vs ${err.zubiria.toFixed(2)})`);
  if (!(ses.rapida > 1.5)) mal(`la online no infla al cliente (${ses.rapida.toFixed(2)})`);
  if (Math.abs(ses.zubiria) > 0.8) mal(`Zubiría sesgada (${ses.zubiria.toFixed(2)})`);
  // el analista achica el error
  S.personal.equipo.analista = { nombre: "X", rol: "analista", cap: 10, lealtad: 100, sueldo: 0.2, rasgo: "tecnico", pago: true };
  S.personal.usoMes = {}; S.jugador.plata = 50;
  const r = c.contratarEstudio("rapida", { alcance: "uno" });
  if (!(r.est.error < 5)) mal("el analista no baja el margen de error");
}

// 4. equipo: contratar, el tesorero rinde y los sueldos se pagan
{
  const c = ctx(); c.iniciarPartida(cfg()); const S = c.get();
  S.jugador.plata = 20; S.ap = 6;
  const p0 = S.jugador.plata; c.ejecutarAccion("recaudar", {}); const sin = S.jugador.plata - p0;
  const cand = c.candidatosRol("tesorero")[2];
  const rc = c.contratar("tesorero", cand.uid);
  if (!rc.ok || !S.personal.equipo.tesorero) mal("no se pudo contratar al tesorero");
  S.personal.equipo.tesorero.cap = 10; S.personal.equipo.tesorero.lealtad = 100;
  const p1 = S.jugador.plata; c.ejecutarAccion("recaudar", {}); const con = S.jugador.plata - p1;
  if (!(con > sin * 1.2)) mal(`el tesorero no rinde (${sin.toFixed(2)} → ${con.toFixed(2)})`);
  // sin plata, el sueldo no se paga y cae la lealtad
  S.personal.equipo.tesorero.cap = 1;
  S.jugador.plata = 0; const l0 = S.personal.equipo.tesorero.lealtad;
  c.mesPersonal();
  const t = S.personal.equipo.tesorero;
  if (t && !(t.lealtad < l0 - 5)) mal("impago sin castigo de lealtad");
  if (t && t.pago !== false) mal("impago no marcado");
  // despedir
  if (S.personal.equipo.tesorero) { c.despedir("tesorero"); if (S.personal.equipo.tesorero) mal("no se pudo despedir"); }
}

// 5. referentes: sumar (con suerte), atender, se enfrían
{
  const c = ctx(); c.iniciarPartida(cfg()); const S = c.get();
  S.jugador.plata = 20;
  const P = S.personal;
  if (P.ofertasRef.length !== 4) mal("no hay 4 referentes ofrecidos");
  const of = P.ofertasRef[0], mil = S.jugador.militantes;
  const rnd = c.R.rand; c.R.rand = () => 0.01;
  const r = c.sumarReferente(of.uid);
  c.R.rand = rnd;
  if (!r.ok || P.referentes.length !== 1) mal("no se sumó el referente");
  if (!(S.jugador.militantes > mil)) mal("el referente no sumó militantes");
  const ref = P.referentes[0], l0 = ref.lealtad;
  const a = c.atenderReferente(ref.uid);
  if (!a.ok || !(ref.lealtad > l0)) mal("atender no sube la lealtad");
  if (c.atenderReferente(ref.uid).ok) mal("se pudo atender dos veces el mismo mes");
  // el referente ayuda a que te conozcan
  const k1 = c.proyeccionPuesto(c.PUESTOS.find(p => p.id === "gobernador")).conoce;
  P.referentes = [];
  const k0 = c.proyeccionPuesto(c.PUESTOS.find(p => p.id === "gobernador")).conoce;
  if (!(k1 >= k0)) mal("el referente no ayuda al conocimiento");
}

// 6. gobierno: ingresos de la estructura, imagen que mueve la proyección
{
  const c = ctx(); c.iniciarPartida(cfg()); const S = c.get();
  S.resultadoGeneral = c.resultadosNacionales(S.candidatos.filter(x => x.activo)); S.perdio = false; c.iniciarGobierno();
  if (S.decisionInicial) c.elegirMinistroEco("ortodoxo");
  const pl = S.jugador.plata;
  c.terminarTrimestre();
  if (!S.perdio && !(S.jugador.plata > pl)) mal("en el gobierno la estructura no deja ingresos");
  const pres = c.PUESTOS.find(p => p.id === "presidente");
  S.ind.imagen = 80; S.imagenEncuestas = 80; const alta = c.proyeccionPuesto(pres).intencion;
  S.ind.imagen = 20; S.imagenEncuestas = 20; const baja = c.proyeccionPuesto(pres).intencion;
  if (!(alta > baja + 5)) mal(`la imagen del cargo no mueve la proyección (${alta.toFixed(1)} vs ${baja.toFixed(1)})`);
}

// 7. intendente que gobierna bien: trampolín a gobernador
{
  const c = ctx(); c.iniciarPartida(cfg({ objetivo: "intendente" })); const S = c.get();
  S.resultadoGeneral = c.resultadosNacionales(S.candidatos.filter(x => x.activo)); S.perdio = false; c.finElecciones("yo", "Prueba.");
  if (S.fase !== "gobiernoLocal") mal("no arrancó el gobierno local: " + S.fase);
  else {
    const gob = c.PUESTOS.find(p => p.id === "gobernador");
    S.ind.imagen = 85; const a = c.proyeccionPuesto(gob).intencion;
    S.ind.imagen = 25; const b = c.proyeccionPuesto(gob).intencion;
    if (!(a > b)) mal("gobernar bien la ciudad no ayuda para gobernador");
    for (let i = 0; i < 3 && !S.perdio; i++) c.finTrimestreLocal();
  }
}

// 8. tu gente viaja con el legajo
{
  const store = {};
  const c = ctx(store); c.iniciarPartida(cfg()); const S = c.get();
  S.jugador.plata = 20;
  const cand = c.candidatosRol("vocero")[1]; c.contratar("vocero", cand.uid);
  const rnd = c.R.rand; c.R.rand = () => 0.01; c.sumarReferente(S.personal.ofertasRef[0].uid); c.R.rand = rnd;
  const leg = c.guardarLegajo();
  if (!leg || !leg.gente || !leg.gente.equipo.vocero || leg.gente.referentes.length !== 1) mal("el legajo no guardó a tu gente");
  const c2 = ctx(store); c2.R.rand = () => 0.01;
  c2.iniciarPartida(cfg({ legajoId: leg.id }));
  c2.R.rand = Math.random;
  const S2 = c2.get();
  if (!S2.personal.equipo.vocero) mal("el vocero no volvió en la partida siguiente");
  if (S2.personal.referentes.length !== 1) mal("el referente no volvió en la partida siguiente");
  else if (!(S2.personal.referentes[0].lealtad < leg.gente.referentes[0].lealtad)) mal("el referente volvió igual de leal");
}

// 9. partidas guardadas viejas, sin área personal
{
  const c = ctx(); c.iniciarPartida(cfg()); const S = c.get();
  delete S.personal;
  c.mesPersonal();
  if (!S.personal || !Array.isArray(S.personal.estudios)) mal("no se armó el área personal en una partida vieja");
}

// 10. campañas completas con el equipo trabajando, sin errores
for (let i = 0; i < 6; i++) {
  const c = ctx(); c.iniciarPartida(cfg({ objetivo: ["presidente", "gobernador", "intendente"][i % 3], camino: i % 2 ? "fundar" : "sumarse", nombrePartido: "Nuevo Rumbo" })); const S = c.get();
  S.jugador.plata = 15;
  for (const rol of Object.keys(c.ROLES)) { const cs = c.candidatosRol(rol); c.contratar(rol, cs[0].uid); }
  let g = 0;
  while (S.fase === "campana" && !S.perdio && g++ < 30) {
    for (const a of ["recaudar", "militantes", "redes", "recaudar"]) c.ejecutarAccion(a, {});
    if (S.tipoInterna === "avales") for (let k = 0; k < 2; k++) c.ejecutarAccion("avales", {});
    if (g % 2) c.contratarEstudio("federal", { alcance: "todos" });
    c.terminarSemana();
    if (!Number.isFinite(S.jugador.plata) || !Number.isFinite(S.jugador.imagen)) { mal("plata o imagen inválida en campaña"); break; }
  }
}

if (errores.length) { console.error("FALLAS (" + errores.length + "):\n - " + [...new Set(errores)].join("\n - ")); process.exit(1); }
console.log("Área personal: OK (proyección por puesto, encuestadoras, equipo, referentes, gobierno, legajo y partidas viejas)");
