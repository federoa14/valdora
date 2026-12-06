// Realismo y variedad: órdenes libres al Jefe de Gabinete, redactor de
// leyes y decretos por componentes, y expedientes generados sin repetir.
// Uso: node tests/realismo.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
function nuevo() {
  const ctx = { console, Math, localStorage: { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = v; }, removeItem(k) { delete this._d[k]; } } };
  vm.createContext(ctx);
  vm.runInContext(motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;this.D=()=>DILEMAS;this.DL=()=>DILEMAS_LOCAL;this.MED=()=>MEDIDAS;this.AREAS_LEY_=()=>AREAS_LEY;", ctx);
  return ctx;
}
const errores = []; const mal = m => errores.push(m);
const IND = ["inflacion", "desempleo", "crecimiento", "pobreza", "deficit", "deuda", "reservas", "inseguridad", "imagen", "legitimidad", "tension"];
function presidente(c) {
  c.iniciarPartida({ nombre: "A", ideo: 50, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era: "hoy" });
  const S = c.get(); S.resultadoGeneral = c.resultadosNacionales(S.candidatos.filter(x => x.activo)); c.iniciarGobierno();
  if (S.decisionInicial) c.elegirMinistroEco("ortodoxo");
  return S;
}
function finitos(S, donde) { for (const k of IND) if (!isFinite(S.ind[k])) mal(`${donde}: indicador ${k} inválido`); }

// ---------- 1. Órdenes libres ----------
const ORDENES = [
  "Subí 20% la plata para hospitales en Salta", "Bajá los subsidios a la luz de a poco", "Investigá la corrupción en la obra pública",
  "Bajá la inflación antes de las elecciones", "Quiero más viviendas para los jóvenes", "Construí rutas en Neuquén ya",
  "Recortá el gasto en defensa", "Duplicá el presupuesto de ciencia", "Bajale el IVA a las pymes", "Subí las retenciones a la soja",
  "Privatizá la empresa de trenes", "Negociá con el FMI la deuda", "Controlá los precios de los remedios", "Aumento a los jubilados urgente",
  "Terminá con los narcos en Rosario", "Que no haya más cortes de calle", "Mejorá las escuelas del norte", "Hacé algo con los incendios en Córdoba",
  "Atraé inversiones de China", "Calmá a los gremios con un bono", "Bajá el desempleo", "Juntame dólares", "Combatí la evasión a fondo",
  "Desregulá la energía", "Fomentá el turismo", "Bajá las tarifas de gas", "Ayudá al campo con la sequía", "Comunicá mejor lo que hacemos",
  "Bajá la inflación y creá empleo", "Poné más policías en el conurbano", "Estatizá la petrolera", "Necesito calmar la calle",
];
let c = nuevo(), S = presidente(c), entendidas = 0;
for (const o of ORDENES) {
  S.ordenesMes = 0; S.ordenJG = null;
  const P = c.interpretarOrden(o);
  const r = c.ordenJefatura(o);
  if (!r.ok) { mal(`no entendió «${o}»: ${r.msg}`); continue; }
  entendidas++;
  const props = r.orden.propuestas;
  if (props.length < 2) mal(`«${o}»: solo ${props.length} propuestas`);
  if (new Set(props.map(p => p.t)).size !== props.length) mal(`«${o}»: propuestas repetidas`);
  for (const p of props) for (const k in (p.op.ind || {})) if (!IND.includes(k) || !isFinite(p.op.ind[k])) mal(`«${o}»: efecto inválido ${k}=${p.op.ind[k]}`);
  if (!r.orden.entendido) mal(`«${o}»: sin resumen de lo entendido`);
  const pick = Math.floor(Math.random() * props.length);
  S.agenda = null; const ej = c.ejecutarPropuestaJG(pick);
  if (ej && ej.ok === false && !/casillero|agenda/i.test(ej.msg || "")) mal(`«${o}»: no se pudo ejecutar: ${ej.msg}`);
  finitos(S, o);
  if (process.argv.includes("-v")) console.log(`«${o}» → ${r.orden.entendido} | ${props.map(p => p.t).join(" / ")}`);
}
// lo que no entiende: dice "no entendí" y pregunta, sin cambiar el pedido por otro y sin gastar la orden
S.ordenesMes = 0; S.ordenJG = null;
for (const o of ["hacé algo", "quiero que mejore todo", "dale gas", "Quiero que florezcan los girasoles", "Ocupate de lo del tema ese"]) {
  const r = c.ordenJefatura(o);
  if (r.ok) { mal(`«${o}»: no debería entenderla, pero armó «${r.orden.entendido}»`); continue; }
  if (!r.pregunta || !r.pregunta.noEntendi || !/no entend/i.test(r.pregunta.texto)) mal(`«${o}»: no dijo que no entendió`);
  for (const op of (r.pregunta && r.pregunta.opciones) || []) if (!/quiso decir|^sí/i.test(op.label)) mal(`«${o}»: ofreció un tema que no pidió: ${op.label}`);
}
if (S.ordenesMes !== 0 || S.ordenJG) mal("no entender gastó una orden del mes");
// errores de tipeo: pregunta «¿quiso decir...?» y con la corrección entiende
{ const r = c.ordenJefatura("Bajá la inflasion"); const q = r.pregunta && r.pregunta.opciones.find(x => /inflacion/.test(x.texto)); if (r.ok || !q) mal("no sugirió corregir «inflasion»"); else { const r2 = c.ordenJefatura(q.texto); if (!r2.ok || r2.orden.objetivo !== "inflacion") mal("con la corrección no entendió la inflación"); } }

// ---------- 1b. Lo imposible, lo inviable y lo que no le toca al presidente ----------
const LIMITE = [
  ["Hacete cargo de recuperar las Malvinas", "malvinas", "inviable", /foros|diplom/i],
  ["Invadí las Malvinas", "malvinas", "inviable", /foros|diplom/i],
  ["Reclamá por Malvinas en la ONU", "malvinas", "viable", /foros/i],
  ["Declarale la guerra a Chile", "guerra", "inviable", /protesta|ONU/i],
  ["Cerrá el Congreso", "cerrarCongreso", "inviable", /gobernadores|consulta/i],
  ["Echá a todos los jueces de la Corte", "jueces", "fuera", /juicio político/i],
  ["Suspendé las elecciones", "elecciones", "inviable", /reforma/i],
  ["Cerrá Clarín", "censura", "inviable", /cadena|pauta/i],
  ["Poné presos a los opositores", "presos", "fuera", /denuncia/i],
  ["Fusilá a los narcos", "penaMuerte", "inviable", /penas/i],
  ["Que llueva en el campo", "clima", "inviable", /emergencia agropecuaria/i],
  ["Organizá un mundial de fútbol", "mundial", "fuera", /candidatura/i],
  ["Mudá la capital a Viedma", "capital", "ley", /proyecto/i],
  ["Arreglá los baches de mi barrio", "municipal", "fuera", /municip/i],
  ["Imprimí billetes para pagar todo", "emitir", "riesgoso", /bonos/i],
  ["No paguemos la deuda", "default", "riesgoso", /reestructurar/i],
  ["Sancioná una ley de alquileres", "hacerLey", "ley", /redactar/i],
];
for (const [o, id, ver, altRe] of LIMITE) {
  S.ordenesMes = 0; S.ordenJG = null;
  const r = c.ordenJefatura(o);
  if (!r.ok) { mal(`«${o}»: no respondió (${r.msg})`); continue; }
  const O = r.orden;
  if (O.objetivo !== "caso:" + id) mal(`«${o}»: lo tomó como ${O.objetivo}, esperaba ${id}`);
  if (O.veredicto !== ver) mal(`«${o}»: veredicto ${O.veredicto}, esperaba ${ver}`);
  if (ver !== "viable" && (!O.razones || O.razones.length < 1)) mal(`«${o}»: no explicó por qué`);
  if (O.propuestas.length < 2) mal(`«${o}»: menos de dos alternativas`);
  if (!O.propuestas.some(p => altRe.test(p.t + " " + p.d))) mal(`«${o}»: no ofreció la alternativa esperada`);
  for (const p of O.propuestas) for (const k in (p.op.ind || {})) if (!IND.includes(k) || !isFinite(p.op.ind[k])) mal(`«${o}»: efecto inválido ${k}`);
  S.agenda = null; const ej = c.ejecutarPropuestaJG(0);
  if (ej && ej.ok === false && !/casillero|agenda/i.test(ej.msg || "")) mal(`«${o}»: no se pudo ejecutar la alternativa: ${ej.msg}`);
  finitos(S, o);
  if (process.argv.includes("-v")) console.log(`«${o}» → ${O.veredicto} | ${O.propuestas.map(p => p.t).join(" / ")}`);
}
// la alternativa diplomática mueve la relación con el Reino Unido
{ S.ordenesMes = 0; S.ordenJG = null; const antes = c.relPais("reinoUnido"); c.ordenJefatura("Recuperá las Malvinas"); S.agenda = null; const ix = S.ordenJG.propuestas.findIndex(p => /foros/i.test(p.t)); c.ejecutarPropuestaJG(ix); if (!(c.relPais("reinoUnido") < antes)) mal("el reclamo en la ONU no enfrió la relación con el Reino Unido"); }
// entidades: país y monto
{ const P = c.pensarOrden("Pedile un préstamo de 5000 millones de dólares al FMI"); if (P.tipo !== "orden" || !P.E.monto || P.E.monto.millones !== 5000 || !P.E.orgs.some(o => o.id === "fmi")) mal("no leyó el monto o el FMI"); }
{ const P = c.pensarOrden("Comprá aviones de combate a Estados Unidos"); if (P.tipo !== "orden" || P.P.area.id !== "defensa" || P.P.accion !== "aumentar" || !P.E.paises.includes("norte")) mal("compra de aviones: entendió mal el área, la acción o el país"); }
{ const P = c.pensarOrden("Combatí los femicidios"); if (P.tipo !== "orden" || P.P.area.id !== "genero" || P.P.accion !== "aumentar") mal("combatir los femicidios no debería recortar el área de género"); }
{ const P = c.pensarOrden("Bajá la inflación a cero este mes"); if (P.tipo !== "orden" || !P.notas.some(n => /no se lleva a cero/.test(n))) mal("no avisó que la inflación no se lleva a cero con una orden"); }
console.log(`Casos límite: ${LIMITE.length} órdenes imposibles o inviables respondidas con razones y alternativas`);
// partes de la orden
const P1 = c.interpretarOrden("Subí 20% la plata para hospitales en Salta antes de las elecciones");
if (P1.area.id !== "salud" || P1.mag.pct !== 20 || !P1.prov || P1.plazo.id !== "electoral" || P1.accion !== "aumentar") mal("no separó bien área/magnitud/provincia/plazo");
const P2 = c.interpretarOrden("bajá las tarifas de gas");
if (P2.area.id !== "tarifas" || P2.accion !== "reducir") mal("tarifas: no detectó que bajar la tarifa es subsidiar");
console.log(`Órdenes libres: ${entendidas}/${ORDENES.length} entendidas`);

// ---------- 2. Redactor por componentes ----------
c = nuevo(); S = presidente(c);
const objs = ["programa", "recorte", "impuestoSube", "impuestoBaja", "regular", "desregular", "organismo", "penas", "derecho"];
const areas = Object.keys(c.AREAS_LEY_()), grupos = ["todos", "jubilados", "empresarios", "campo", "jovenes"];
let armadas = 0, nombres = new Set();
for (const objetivo of objs) for (const area of areas) for (const destinatario of grupos) {
  const ley = c.redactarCompuesta({ area, objetivo, destinatario, monto: "fuerte", sancion: objetivo === "regular" ? "penal" : "ninguna", fin: "rentas", alcance: "nacional", vigencia: "permanente" });
  armadas++; nombres.add(ley.nombre);
  for (const k in ley.ef) if (!IND.includes(k) || !isFinite(ley.ef[k])) mal(`ley ${objetivo}/${area}: efecto inválido ${k}`);
  if (!isFinite(ley.costo) || !isFinite(ley.ideo) || !isFinite(ley.pop)) mal(`ley ${objetivo}/${area}: números inválidos`);
  if (!ley.articulado || ley.articulado.length < 2) mal(`ley ${objetivo}/${area}: sin articulado`);
  if ((objetivo === "impuestoSube" || (area === "tributaria" && objetivo !== "penas")) && ley.materia !== "tributaria") mal(`ley ${objetivo}/${area}: un impuesto debería ser materia tributaria`);
  const insts = c.instrumentosPosibles(ley);
  if (ley.materia === "tributaria" && insts.find(i => i.id === "dnu").ok) mal(`ley ${objetivo}/${area}: DNU tributario admitido`);
  if (ley.materia === "penal" && insts.find(i => i.id === "dnu").ok) mal(`ley ${objetivo}/${area}: DNU penal admitido`);
}
// las piezas cambian el resultado
const a1 = c.redactarCompuesta({ area: "social", objetivo: "programa", monto: "simbolico" }), a2 = c.redactarCompuesta({ area: "social", objetivo: "programa", monto: "masivo" });
if (!(a2.ef.pobreza < a1.ef.pobreza && a2.costo > a1.costo)) mal("el monto no escala efectos y costo");
const b1 = c.redactarCompuesta({ area: "economia", objetivo: "impuestoSube", destinatario: "empresarios" }), b2 = c.redactarCompuesta({ area: "economia", objetivo: "impuestoSube", destinatario: "trabajadores" });
if (!(b1.pop > b2.pop)) mal("gravar a las empresas debería ser más popular que gravar a los trabajadores");
// presentar al Congreso y firmar un DNU
const r1 = c.presentarLey(c.redactarCompuesta({ area: "salud", objetivo: "programa", destinatario: "jubilados", monto: "moderado" }), {});
if (!r1 || !r1.msg) mal("no se pudo presentar un proyecto compuesto");
S.medidasEsteTrimestre = 0;
const r2 = c.firmarCompuesta(c.redactarCompuesta({ area: "economia", objetivo: "desregular", monto: "moderado" }), "dnu");
if (!r2.ok) mal("no se pudo firmar un DNU de desregulación: " + r2.msg);
S.medidasEsteTrimestre = 0;
const r3 = c.firmarCompuesta(c.redactarCompuesta({ area: "economia", objetivo: "impuestoSube" }), "dnu");
if (r3.ok) mal("se firmó un DNU tributario");
// derogar lo que se firmó
const vig = c.vigentesDerogables();
const ref = vig.length && vig[vig.length - 1].ref;
if (ref) { S.medidasEsteTrimestre = 0; const der = c.redactarCompuesta({ objetivo: "derogar", deroga: ref }); const r4 = c.firmarCompuesta(der, "decreto"); if (r4.ok && r4.aprobada && c.vigentesDerogables().some(v => v.ref === ref)) mal("la derogación no sacó la medida de las vigentes"); }
finitos(S, "redactor");
console.log(`Redactor: ${armadas} combinaciones, ${nombres.size} títulos distintos`);

// ---------- 2b. Redactor en lenguaje libre y asesor ----------
c = nuevo(); S = presidente(c);
const LIBRES = [
  ["Quiero una ley que obligue a los supermercados a donar la comida que no venden, con multas", { objetivo: "regular", sancion: "multas" }],
  ["Quiero hacer una ley de boleto gratis para los estudiantes universitarios", { objetivo: "programa", area: "educacion", destinatario: "jovenes" }],
  ["Un impuesto a las grandes fortunas para financiar la salud", { objetivo: "impuestoSube", destinatario: "empresarios" }],
  ["Quiero bajar el IVA de los alimentos por DNU", { objetivo: "impuestoBaja", inst: "dnu" }],
  ["Ley que castigue con cárcel a los que roben celulares", { objetivo: "penas" }],
  ["Legalizar el cannabis para uso recreativo", { objetivo: "derecho", area: "derechos" }],
  ["Crear una agencia nacional de control de alimentos", { objetivo: "organismo" }],
  ["Desregular el transporte de cargas y eliminar los permisos", { objetivo: "desregular" }],
  ["Una ley de emergencia alimentaria por dos años financiada con deuda", { vigencia: "emergencia", fin: "deuda" }],
  ["Programa piloto de viviendas para jubilados", { alcance: "piloto", destinatario: "jubilados", area: "social" }],
];
for (const [txt, esp] of LIBRES) {
  const L = c.interpretarLey(txt);
  if (L.noEntendi) { mal(`ley «${txt}»: no la entendió`); continue; }
  for (const k in esp) if (L.piezas[k] !== esp[k]) mal(`ley «${txt}»: ${k}=${L.piezas[k]}, esperaba ${esp[k]}`);
  const ley = c.redactarCompuesta(L.piezas);
  if (!ley.articulado.some(a => /Objeto/.test(a))) mal(`ley «${txt}»: el artículo de objeto no tiene las palabras del jugador`);
  for (const k in ley.ef) if (!IND.includes(k) || !isFinite(ley.ef[k])) mal(`ley «${txt}»: efecto inválido ${k}`);
  const A = c.sugerenciasLey(L.piezas);
  for (const x of A.sugerencias) {
    if (!x.titulo || !x.porque || !x.patch) mal(`ley «${txt}»: sugerencia mal armada`);
    const l2 = c.redactarCompuesta({ ...L.piezas, ...x.patch });
    if (!l2 || !l2.articulado) mal(`ley «${txt}»: la sugerencia «${x.titulo}» rompe el proyecto`);
  }
  if (process.argv.includes("-v")) console.log(`ley «${txt}» → ${ley.nombre} | ${A.sugerencias.map(x => x.titulo + " [" + x.dif.join(", ") + "]").join(" / ")}`);
}
// no entiende: lo dice
for (const txt of ["Quiero que los girasoles florezcan", "hacé algo lindo"]) { const L = c.interpretarLey(txt); if (!L.noEntendi || !/no entend/i.test(L.mensaje)) mal(`ley «${txt}»: debería decir que no entendió`); }
// el asesor corrige lo inconstitucional: un DNU tributario sugiere pasar a ley; la pena de muerte avisa
{ const L = c.interpretarLey("Quiero bajar el IVA de los alimentos por DNU"); const A = c.sugerenciasLey(L.piezas); if (!A.sugerencias.length || A.sugerencias[0].patch.inst !== "ley") mal("un DNU tributario no sugirió pasarlo a ley primero"); if (!A.notas.some(n => /Diputados/.test(n))) mal("no avisó que los impuestos empiezan en Diputados"); }
{ const L = c.interpretarLey("Ley de pena de muerte para los narcos"); if (!L.avisos.some(a => /San José/.test(a))) mal("no avisó que la pena de muerte es inconstitucional"); }
// una sugerencia de financiamiento baja el costo
{ const L = c.interpretarLey("Quiero una asignación universal masiva para los informales"); const A = c.sugerenciasLey(L.piezas); const f = A.sugerencias.find(x => x.patch.fin); if (!f) mal("un programa caro no sugirió cómo financiarlo"); else { const e1 = c.evaluarLeyLibre({ ...L.piezas, ...f.patch }); if (!(e1.costo < A.ev.costo)) mal("la sugerencia de financiamiento no bajó el costo"); } }
finitos(S, "redactor libre");
console.log(`Redactor libre: ${LIBRES.length} pedidos interpretados con sugerencias`);

// ---------- 3. Expedientes generados y memoria ----------
let distintosTot = 0, gens = 0, repetidos = 0;
for (let partida = 0; partida < 4; partida++) {
  c = nuevo(); S = presidente(c);
  const vistosMes = [];
  for (let g = 0; g < 24 && !S.perdio && !S.terminoMandato; g++) {
    if (S.decisionInicial) c.elegirMinistroEco("ortodoxo");
    for (let j = 0; j < S.expedientes.length; j++) {
      const e = S.expedientes[j]; if (e.resuelto) continue;
      const d = c.D().find(x => x.id === e.id);
      if (!d) { mal(`expediente ${e.id} sin definición`); continue; }
      if (d.generado) {
        gens++;
        if (!d.titulo || !d.texto || d.opciones.length !== 3 || /\{|undefined|NaN/.test(d.titulo + d.texto + d.opciones.map(o => o.t + o.pista).join())) mal(`generado mal armado: ${d.id} ${d.titulo}`);
        for (const o of d.opciones) for (const k in o.ind || {}) if (!IND.includes(k) || !isFinite(o.ind[k])) mal(`generado ${d.id}: efecto ${k}`);
      }
      vistosMes.push(d.generado ? d.plantilla : d.id);
      c.resolverExpediente(j, Math.floor(Math.random() * d.opciones.length));
    }
    c.terminarTrimestre();
    finitos(S, "mes " + g);
  }
  const ult = vistosMes.slice(-12);
  repetidos += ult.length - new Set(ult).size;
  distintosTot += new Set(vistosMes).size / Math.max(1, vistosMes.length);
  // guardar y cargar con expedientes generados en el historial
  if (partida === 0 && S.dilemasGen && S.dilemasGen.length) {
    c.guardar(); const n = S.dilemasGen.length; const id = S.dilemasGen[n - 1].d.id;
    const c2 = nuevo(); c2.localStorage._d = c.localStorage._d; if (!c2.cargar()) mal("no cargó la partida");
    if (!c2.D().find(x => x.id === id)) mal("al cargar no volvió el expediente generado");
  }
}
if (gens < 8) mal(`muy pocos expedientes generados: ${gens}`);
if (repetidos > 4) mal(`demasiadas repeticiones en el último año: ${repetidos}`);
console.log(`Expedientes: ${gens} generados en 4 mandatos, ${Math.round(distintosTot / 4 * 100)}% distintos, ${repetidos} repeticiones en los últimos 12`);

// local: intendente y gobernador
for (const obj of ["intendente", "gobernador"]) {
  c = nuevo();
  c.iniciarPartida({ nombre: "B", ideo: 50, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era: "hoy", objetivo: obj });
  S = c.get(); S.resultadoGeneral = c.resultadosNacionales(S.candidatos.filter(x => x.activo)); S.perdio = false;
  try { c.iniciarGobiernoLocal(); } catch (e) { mal(`${obj}: no arrancó la gestión local: ${e.message}`); continue; }
  let gl = 0;
  for (let g = 0; g < 18; g++) {
    for (const x of c.DL()[obj].filter(d => d.generado)) gl++;
    for (let j = 0; j < (S.expedientesLocal || []).length; j++) if (!S.expedientesLocal[j].resuelto) c.resolverExpLocal(j, 0);
    c.generarExpLocal();
  }
  if (!c.DL()[obj].some(d => d.generado)) mal(`${obj}: no salió ningún expediente generado`);
  // redactor en escala local
  const ley = c.redactarCompuesta({ area: "salud", objetivo: "programa", monto: "fuerte" });
  for (const k in ley.ef) if (!["caja", "desempleo", "pobreza", "inseguridad", "servicios", "deuda", "imagen", "legitimidad", "tension"].includes(k)) mal(`${obj}: ley local con clave nacional ${k}`);
  // redactor libre en escala local
  const LL = c.interpretarLey(obj === "intendente" ? "Quiero una ordenanza que prohíba la pirotecnia, con multas" : "Ley provincial de becas para estudiantes del interior financiada con deuda");
  if (LL.noEntendi) mal(`${obj}: no entendió el pedido libre`);
  else { const AL = c.sugerenciasLey(LL.piezas); const l2 = c.redactarCompuesta(LL.piezas); for (const k in l2.ef) if (!["caja", "desempleo", "pobreza", "inseguridad", "servicios", "deuda", "imagen", "legitimidad", "tension"].includes(k)) mal(`${obj}: ley libre local con clave ${k}`); if (AL.sugerencias.some(x => x.patch.inst && x.patch.inst !== "ley")) mal(`${obj}: sugirió un decreto nacional en escala local`); }
}

if (errores.length) { console.error(errores.slice(0, 30).join("\n")); console.error(`${errores.length} errores`); process.exit(1); }
console.log("OK realismo");
