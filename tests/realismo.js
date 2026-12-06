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
  vm.runInContext(motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;this.D=()=>DILEMAS;this.DL=()=>DILEMAS_LOCAL;this.MED=()=>MEDIDAS;", ctx);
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

if (errores.length) { console.error(errores.slice(0, 30).join("\n")); console.error(`${errores.length} errores`); process.exit(1); }
console.log("OK realismo");
