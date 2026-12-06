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
// lo que no entiende: pregunta en vez de rechazar, sin gastar la orden
S.ordenesMes = 0;
for (const o of ["hacé algo", "quiero que mejore todo", "dale gas"]) {
  const r = c.ordenJefatura(o);
  if (!r.ok && !r.pregunta) mal(`«${o}»: rechazó sin preguntar`);
  if (!r.ok && (!r.pregunta.opciones || r.pregunta.opciones.length < 4)) mal(`«${o}»: la pregunta no ofrece opciones`);
}
if (S.ordenesMes !== 0 && S.ordenesMes !== 1) mal("una pregunta gastó órdenes del mes");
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
}

if (errores.length) { console.error(errores.slice(0, 30).join("\n")); console.error(`${errores.length} errores`); process.exit(1); }
console.log("OK realismo");
