// Cerebro de comprensión: banco de frases para el Jefe de Gabinete y el redactor de leyes.
// Mide la tasa de comprensión y falla si baja del mínimo o si alguna frase clave se entiende mal.
// Uso: node tests/cerebro.js        (-v muestra cada frase; --lista imprime lo que entiende sin evaluar)
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
const ctx = { console, Math, localStorage: { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = v; }, removeItem(k) { delete this._d[k]; } } };
vm.createContext(ctx);
vm.runInContext(motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;", ctx);
const c = ctx;
c.iniciarPartida({ nombre: "A", ideo: 50, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, camino: "sumarse", partido: "UR", era: "hoy" });
const S = c.get(); S.resultadoGeneral = c.resultadosNacionales(S.candidatos.filter(x => x.activo)); c.iniciarGobierno();
if (S.decisionInicial) c.elegirMinistroEco("ortodoxo");

// qué entendió, en una etiqueta: id de intención, "caso:x", "orden:área", "panorama:grupo", "aclarar:grupo" o "no"
function etiqueta(o) {
  const Z = c.pensarOrden(o);
  if (!Z) return "no";
  if (Z.tipo === "intencion") return Z.R.I.id;
  if (Z.tipo === "panorama") return "panorama:" + Z.R.G.id;
  if (Z.tipo === "caso") return "caso:" + Z.caso.id;
  if (Z.tipo === "orden") return "orden:" + Z.P.area.id;
  if (Z.tipo === "noEntendi") return Z.pregunta && Z.pregunta.aclaracion ? "aclarar" : "no";
  return "no";
}

// [frase, lo esperado]. Lo esperado puede ser una etiqueta exacta, un prefijo terminado en "*" o varias separadas por "|"
const JG = [
  // deuda: pagar, bajar, reestructurar, FMI
  ["cómo bajar la deuda", "deuda.bajar"], ["pagar la deuda antes", "deuda.pagarAntes"], ["quiero pagar la deuda antes de que venza", "deuda.pagarAntes"],
  ["cancelá la deuda con el FMI por adelantado", "deuda.pagarAntes"], ["cómo hacemos para desendeudarnos", "deuda.bajar"], ["achicá la deuda", "deuda.bajar"],
  ["hay que bajar el endeudamiento", "deuda.bajar"], ["recomprá bonos", "deuda.pagarAntes"], ["reestructurá la deuda con los bonistas", "deuda.reestructurar"],
  ["pedile una quita a los acreedores", "deuda.reestructurar"], ["patear los vencimientos para adelante", "deuda.refinanciar"], ["refinanciá los vencimientos del año que viene", "deuda.refinanciar"],
  ["rompé con el fondo", "deuda.fmiRomper"], ["echá al FMI del país", "deuda.fmiRomper"], ["negociá un nuevo acuerdo con el FMI", "deuda.fmiAcuerdo"],
  ["pedile un waiver al fondo", "deuda.fmiAcuerdo"], ["pedile plata al FMI", "deuda.tomar|deuda.fmiAcuerdo"], ["conseguime un préstamo del banco mundial", "deuda.tomar"],
  ["tomá deuda para hacer obras", "deuda.tomar"], ["salí a colocar bonos", "deuda.tomar"], ["bajá la deuda sin usar reservas", "deuda.bajar"],
  ["pagá la deuda sin tomar más deuda", "deuda.pagarAntes|deuda.bajar"], ["la deuda me preocupa, qué hacemos", "deuda.bajar|panorama:deuda"], ["qué opciones hay con la deuda", "deuda.bajar|panorama:deuda"],
  ["Pagale al Fondo antes de tiempo", "deuda.pagarAntes"], ["adelantá los pagos de la deuda", "deuda.pagarAntes"], ["saldá la deuda con el fmi", "deuda.pagarAntes"],
  ["quiero sacarme de encima al FMI", "deuda.pagarAntes|deuda.fmiRomper"], ["necesito menos deuda", "deuda.bajar"], ["que la deuda deje de crecer", "deuda.bajar"],
  ["pedile un préstamo de 5000 millones de dólares al FMI", "deuda.tomar"], ["estirá los plazos de la deuda", "deuda.refinanciar"], ["canjeá los bonos por otros más largos", "deuda.refinanciar|deuda.reestructurar"],
  ["como reducimos la deuda publica", "deuda.bajar"], ["bajemos la deuda externa", "deuda.bajar"],
  // dólar, cepo, reservas, riesgo, tasa, emisión
  ["salí del cepo", "cepo.salir"], ["levantá el cepo cambiario", "cepo.salir"], ["liberá el dólar", "cepo.salir"], ["poné cepo al dólar", "cepo.poner"],
  ["restringí la compra de dólares", "cepo.poner"], ["devaluá el peso", "dolar.devaluar"], ["devaluá un 20 por ciento", "dolar.devaluar"], ["frená el dólar", "dolar.frenar"],
  ["que no suba más el blue", "dolar.frenar"], ["bajá la brecha cambiaria", "dolar.frenar"], ["el dólar está muy alto", "dolar.frenar|aclarar"],
  ["juntame dólares", "reservas.juntar"], ["comprá reservas", "reservas.juntar"], ["necesito más reservas en el central", "reservas.juntar"],
  ["bajá el riesgo país", "riesgo.bajar"], ["cómo bajamos el riesgo pais", "riesgo.bajar"], ["que los mercados confíen en nosotros", "riesgo.bajar|inversiones.atraer"],
  ["bajá la tasa de interés", "tasa.bajar"], ["subí la tasa", "tasa.subir"], ["dejá de emitir", "emision.frenar"], ["basta de imprimir billetes", "emision.frenar"],
  ["frená la emisión", "emision.frenar"], ["que el central no le preste más al tesoro", "emision.frenar"],
  // inflación, déficit, gasto
  ["bajá la inflación", "inflacion.bajar"], ["bajá la inflasion", "inflacion.bajar"], ["cómo bajamos la inflación", "inflacion.bajar"],
  ["quiero que los precios dejen de subir", "inflacion.bajar|precios.controlar"], ["controlá los precios", "precios.controlar"], ["congelá los precios de los alimentos", "precios.controlar"],
  ["bajá la inflación sin devaluar", "inflacion.bajar"], ["bajá la inflación antes de las elecciones", "inflacion.bajar"], ["que la inflación baje a un dígito", "inflacion.bajar"],
  ["bajá el déficit", "deficit.bajar"], ["cerrá el déficit fiscal", "deficit.bajar"], ["déficit cero ya", "deficit.bajar"], ["equilibrio fiscal", "deficit.bajar"],
  ["ajustá el gasto", "deficit.bajar"], ["pasá la motosierra", "deficit.bajar"], ["gastá más para reactivar", "gasto.expandir"], ["poné plata en el bolsillo de la gente", "gasto.expandir|salarios.subir"],
  // impuestos
  ["bajá los impuestos", "impuestos.bajar"], ["bajá el IVA de los alimentos", "impuestos.bajar"], ["eliminá ganancias para los trabajadores", "impuestos.bajar"],
  ["bajale las retenciones al campo", "impuestos.bajar"], ["subí las retenciones a la soja", "impuestos.subir"], ["cobrale más a los ricos", "impuestos.subir"],
  ["impuesto a las grandes fortunas", "impuestos.subir"], ["subí bienes personales", "impuestos.subir"], ["sacá el impuesto al cheque", "impuestos.bajar"],
  ["combatí la evasión", "evasion.combatir"], ["cobrales a los evasores", "evasion.combatir"], ["hacé un blanqueo", "blanqueo.hacer"], ["blanqueo de capitales", "blanqueo.hacer"],
  ["que los que tienen dólares en el colchón los traigan", "blanqueo.hacer"],
  // jubilaciones, salarios, trabajo
  ["aumentale a los jubilados", "jub.subir"], ["subí las jubilaciones", "jub.subir"], ["dale un bono a los jubis", "jub.subir"], ["aumento a los jubilados urgente", "jub.subir"],
  ["moratoria previsional", "jub.moratoria"], ["reformá el sistema previsional", "jub.reforma"], ["subí la edad jubilatoria", "jub.reforma"],
  ["subí el salario mínimo", "salarios.minimo"], ["aumento de sueldos para todos", "salarios.subir"], ["congelá los salarios estatales", "salarios.bajar"],
  ["reforma laboral", "laboral.reforma"], ["modernizá las leyes laborales", "laboral.reforma"], ["bajá las indemnizaciones", "laboral.reforma"],
  ["creá empleo", "empleo.crear"], ["generá laburo para los jóvenes", "empleo.crear"], ["bajá el desempleo", "empleo.crear"], ["que haya más trabajo", "empleo.crear"],
  ["la CGT amenaza con un paro, qué hacemos", "paro.desactivar"], ["desactivá el paro general", "paro.desactivar"], ["negociá con los gremios", "paro.desactivar|salarios.subir"],
  ["calmá a los gremios con un bono", "paro.desactivar"],
  // social, tarifas, energía
  ["ayudá a los más pobres", "social.ayudar"], ["bajá la pobreza", "social.ayudar"], ["auditá los planes sociales", "social.auditar"], ["sacá los planes a los que no trabajan", "social.auditar"],
  ["subí la AUH", "social.ayudar"], ["segmentá las tarifas", "tarifas.segmentar"], ["bajá las tarifas de luz", "tarifas.bajar"], ["subí las tarifas", "tarifas.subir"],
  ["sacá los subsidios a la energía", "tarifas.subir"], ["invertí en energía", "energia.invertir"], ["hacé un gasoducto", "energia.invertir"], ["más petróleo en Vaca Muerta", "energia.invertir"],
  // seguridad, salud, educación
  ["bajá la inseguridad", "seguridad.bajar"], ["terminá con los narcos en Rosario", "seguridad.bajar"], ["más policías en la calle", "seguridad.bajar"], ["endurecé las penas", "penal.endurecer"],
  ["bajá la edad de imputabilidad", "penal.endurecer"], ["que no corten más las calles", "protesta.ordenar"], ["aplicá el protocolo antipiquetes", "protesta.ordenar"],
  ["bajá el precio de los remedios", "medicamentos.bajar"], ["medicamentos más baratos", "medicamentos.bajar"], ["recortale a las universidades", "universidad.recortar"],
  ["financiá las universidades", "universidad.financiar"], ["más plata para las universidades", "universidad.financiar"],
  // comercio, inversiones, empresas
  ["firmá un acuerdo comercial con Europa", "comercio.acuerdo"], ["cerrá las importaciones", "comercio.proteger"], ["abrí la economía", "comercio.abrir"], ["exportá más", "comercio.exportar"],
  ["traé inversiones", "inversiones.atraer"], ["atraé inversiones extranjeras", "inversiones.atraer"], ["atraé inversiones de China", "inversiones.atraer"],
  ["privatizá aerolíneas", "privatizar.vender"], ["privatizá las empresas públicas", "privatizar.vender"], ["saneá las empresas del estado sin venderlas", "privatizar.sanear"],
  ["estatizá la petrolera", "privatizar.estatizar"], ["Privatizá la empresa de trenes", "privatizar.vender"],
  // política
  ["conseguime votos en el congreso", "congreso.votos"], ["necesito los votos para el presupuesto", "congreso.votos"], ["alineá a los gobernadores", "gobernadores.alinear"],
  ["negociá con los gobernadores", "gobernadores.alinear"],
  // jerga y errores
  ["bajá la guita que debemos", "deuda.bajar"], ["que el blue no se dispare", "dolar.frenar"], ["poné la motosierra al gasto", "deficit.bajar"],
  ["subile la jubilacion a los abuelos", "jub.subir"], ["bajá la inflacion", "inflacion.bajar"], ["bajá el defisit", "deficit.bajar"], ["subí las jubilasiones", "jub.subir"],
  ["bajá los inpuestos", "impuestos.bajar"], ["que no aumenten las tarifas de gas", "tarifas.bajar"],
  // segunda tanda, escrita aparte
  ["quiero achicar lo que le debemos al fondo", "deuda.bajar"], ["hay que honrar la deuda y pagarla toda ya", "deuda.pagarAntes"], ["que el país deje de deber tanto", "deuda.bajar"],
  ["dame un plan para bajar la deuda en dos años", "deuda.bajar"], ["como pago los bonos que vencen en enero", "deuda.bajar|deuda.refinanciar|deuda.pagarAntes"], ["consigan financiamiento de china", "deuda.tomar"],
  ["pidan un swap a china", "reservas.juntar|deuda.tomar"], ["necesito que el dolar se quede quieto", "dolar.frenar"], ["el peso esta atrasado, hay que corregirlo", "dolar.devaluar"],
  ["unificá el tipo de cambio", "cepo.salir"], ["la inflacion sigue alta, hacé algo", "inflacion.bajar"], ["como hago para que bajen los precios del super", "inflacion.bajar|precios.controlar"],
  ["recortá los gastos de la política", "deficit.bajar"], ["eliminá ministerios", "deficit.bajar"], ["bajá las cargas sociales a las pymes", "impuestos.bajar"],
  ["sacale el IVA a la canasta básica", "impuestos.bajar"], ["subile el monotributo a los que ganan más", "impuestos.subir"], ["que paguen más los que más tienen", "impuestos.subir"],
  ["dale un aumento a los docentes", "salarios.subir"], ["mejorá los salarios de los médicos", "salarios.subir"], ["que los jubilados cobren más", "jub.subir"],
  ["que haya trabajo en el norte", "empleo.crear"], ["ayuda para los comedores", "social.ayudar"], ["cortá con los piqueteros", "protesta.ordenar"],
  ["quiero más gendarmes en Rosario", "seguridad.bajar"], ["remedios gratis para los jubilados", "medicamentos.bajar"], ["abrí las importaciones de autos", "comercio.abrir"],
  ["protegé a la industria textil", "comercio.proteger|orden:industria"], ["que vengan inversores", "inversiones.atraer"], ["vendé las empresas que pierden plata", "privatizar.vender"],
  ["necesito que el congreso apruebe el presupuesto", "congreso.votos"], ["comprá dólares para las reservas", "reservas.juntar"], ["bajen el riesgo pais a 500", "riesgo.bajar"],
  ["hay que volver a los mercados internacionales", "riesgo.bajar"], ["bajen la tasa para que haya creditos", "tasa.bajar"], ["pará la maquinita", "emision.frenar"],
  ["equilibrá las cuentas", "deficit.bajar"], ["como logramos superavit fiscal", "deficit.bajar"], ["que no se escape el dolar", "dolar.frenar"], ["renegociá con los bonistas", "deuda.reestructurar"],
  // preguntas abiertas o ambiguas: pregunta o panorama, nunca inventa
  ["cómo está la economía", "panorama:*|aclarar|no|orden:*"], ["qué hacemos con el dólar", "panorama:dolar|aclarar"], ["qué hacemos con los impuestos", "panorama:impuestos|aclarar"],
  ["hacé algo con las tarifas", "aclarar|panorama:tarifas"],
  // sin sentido: no entiende y pregunta
  ["dale gas", "no"], ["hacé algo", "no"], ["quiero que mejore todo", "no"], ["Quiero que florezcan los girasoles", "no"], ["Ocupate de lo del tema ese", "no"], ["asdf qwerty", "no"],
  // casos límite del intérprete: los siguen respondiendo los casos
  ["no paguemos la deuda", "caso:default"], ["declará el default", "caso:default"], ["imprimí billetes para pagar todo", "caso:emitir"], ["dolarizá la economía", "caso:dolarizar"],
  ["recuperá las malvinas", "caso:malvinas"], ["cerrá el congreso", "caso:cerrarCongreso"],
  // órdenes de áreas que siguen en el intérprete general
  ["Subí 20% la plata para hospitales en Salta", "orden:salud"], ["Construí rutas en Neuquén ya", "orden:*"], ["Duplicá el presupuesto de ciencia", "orden:*"],
  ["Fomentá el turismo", "orden:*"], ["Comprá aviones de combate a Estados Unidos", "orden:defensa"], ["Combatí los femicidios", "orden:genero"],
];

// redactor de leyes: [pedido, tema que tiene que entender (regex sobre lo entendido) o null si debe decir que no entendió]
const LEYES = [
  ["pagar la deuda con el FMI antes", /deuda/], ["una ley para bajar la deuda", /deuda/], ["prohibir los celulares en las aulas", /celulares/], ["déficit cero", /equilibrio fiscal/],
  ["un blanqueo de capitales", /blanqueo/], ["moratoria previsional", /moratoria/], ["eliminar las PASO", /PASO/], ["boleta única de papel", /boleta/],
  ["que los jubilados cobren el 82% movil", /movilidad|jubil/], ["bajar la edad de imputabilidad a 14", /penal juvenil/], ["aranceles en la universidad para extranjeros", /arancel/],
  ["ficha limpia", /ficha limpia/], ["reforma laboral con fondo de cese", /laboral/], ["aporte de las grandes fortunas", /fortunas/], ["ley de humedales", /humedales/],
  ["financiamiento universitario", /universitario/], ["ampliar la corte a 9 miembros", /Corte/], ["privatizar aerolíneas", /privatiz/], ["liberar los alquileres", /alquileres/],
  ["servicio militar voluntario", /militar/], ["legalizar el cannabis", /cannabis/], ["volver a la convertibilidad", /monetario/], ["independencia del banco central", /Banco Central/],
  ["bajar el IVA a los alimentos", /./], ["subir las penas por robo", /./], ["un plan de viviendas para jóvenes", /./], ["bajar la inflasion", /./],
];

// node tests/cerebro.js --probar "frase uno" "frase dos": muestra qué entiende cada una
if (process.argv.includes("--probar")) { for (const o of process.argv.slice(process.argv.indexOf("--probar") + 1)) console.log(`${etiqueta(o).padEnd(26)} ${o}`); process.exit(0); }
if (process.argv.includes("--lista")) { for (const [o] of JG) console.log(`${etiqueta(o).padEnd(26)} ${o}`); process.exit(0); }
const errores = [];
let ok = 0;
const coincide = (e, esp) => esp.split("|").some(x => x.endsWith("*") ? e.startsWith(x.slice(0, -1)) : e === x);
for (const [o, esp] of JG) {
  const e = etiqueta(o);
  if (coincide(e, esp)) ok++; else errores.push(`«${o}»: entendió ${e}, se esperaba ${esp}`);
  if (process.argv.includes("-v")) console.log(`${coincide(e, esp) ? "✓" : "✗"} ${e.padEnd(26)} ${o}`);
}
// la orden completa: con opciones reales, explicación y sin efectos rotos
const IND = ["inflacion", "desempleo", "crecimiento", "pobreza", "deficit", "deuda", "reservas", "inseguridad", "imagen", "legitimidad", "tension"];
for (const [o, esp] of JG) {
  if (/^(no|aclarar|caso|orden|panorama)/.test(esp)) continue;
  S.ordenesMes = 0; S.ordenJG = null;
  const r = c.ordenJefatura(o);
  if (!r.ok) continue;
  const O = r.orden;
  if (O.propuestas.length < 2) errores.push(`«${o}»: solo ${O.propuestas.length} opciones`);
  if (O.intencion && (!O.explica || !O.explica.length)) errores.push(`«${o}»: no explica cómo estamos hoy`);
  for (const p of O.propuestas) {
    for (const k in (p.op.ind || {})) if (!IND.includes(k) || !isFinite(p.op.ind[k])) errores.push(`«${o}»: efecto inválido ${k}`);
    if (p.fn && typeof c[p.fn[0]] !== "function") errores.push(`«${o}»: palanca inexistente ${p.fn[0]}`);
  }
}
// cada opción se puede ejecutar sin romper el juego
const muestras = ["pagar la deuda antes", "bajá el riesgo país", "salí del cepo", "subí la tasa", "bajale las retenciones al campo", "reestructurá la deuda con los bonistas", "pedile plata al FMI", "subí las jubilaciones"];
for (const o of muestras) {
  for (let i = 0; i < 3; i++) {
    const c2 = c; S.ordenesMes = 0; S.ordenJG = null;
    const r = c2.ordenJefatura(o); if (!r.ok || !r.orden.propuestas[i]) continue;
    S.agenda = null;
    let ej; try { ej = c2.ejecutarPropuestaJG(i); } catch (e) { errores.push(`«${o}» opción ${i}: ${e.message}`); continue; }
    if (ej && ej.ok === false && !/casillero|agenda/i.test(ej.msg || "")) errores.push(`«${o}» opción ${i}: no se ejecutó (${ej.msg})`);
    for (const k of IND) if (!isFinite(S.ind[k])) errores.push(`«${o}»: indicador ${k} inválido`);
  }
}
// condiciones: "sin usar reservas" saca las opciones que usan reservas
{ S.ordenesMes = 0; const r = c.ordenJefatura("pagar la deuda antes sin usar reservas"); if (!r.ok || r.orden.propuestas.some(p => /reservas/i.test(p.t) && /usando|con reservas/i.test(p.t))) errores.push("«sin usar reservas»: igual propuso usar reservas"); }
{ S.ordenesMes = 0; const r = c.ordenJefatura("bajá la inflación sin devaluar"); if (!r.ok || r.orden.propuestas.some(p => /devalu/i.test(p.t))) errores.push("«sin devaluar»: igual propuso devaluar"); }

let okL = 0;
for (const [o, re] of LEYES) {
  const L = c.interpretarLey(o);
  const txt = (L.entendido || []).join(" ") + " " + ((L.piezas && L.piezas.tema) || "");
  const bien = re ? !L.noEntendi && re.test(txt) : L.noEntendi;
  if (bien) okL++; else errores.push(`ley «${o}»: ${L.noEntendi ? "no entendió" : "entendió " + txt}`);
  if (process.argv.includes("-v")) console.log(`${bien ? "✓" : "✗"} LEY ${o} → ${L.noEntendi ? "no entendió" : (L.entendido || [])[0]}`);
}
const tasaJG = ok / JG.length, tasaL = okL / LEYES.length, total = (ok + okL) / (JG.length + LEYES.length);
console.log(`Cerebro: ${JG.length + LEYES.length} frases. Jefe de Gabinete ${ok}/${JG.length} (${Math.round(tasaJG * 100)}%), leyes ${okL}/${LEYES.length} (${Math.round(tasaL * 100)}%), total ${Math.round(total * 100)}%.`);
if (JG.length + LEYES.length < 200) errores.push(`el banco tiene ${JG.length + LEYES.length} frases (mínimo 200)`);
if (total < 0.95) errores.push(`tasa de comprensión ${Math.round(total * 100)}% (mínimo 95%)`);
const clave = ["cómo bajar la deuda", "pagar la deuda antes", "bajá el riesgo país"];
for (const k of clave) if (errores.some(e => e.startsWith(`«${k}»`))) errores.push(`frase clave mal entendida: ${k}`);
if (errores.length) { console.log(errores.join("\n")); console.log(`${errores.length} errores`); process.exit(1); }
console.log("OK cerebro");
