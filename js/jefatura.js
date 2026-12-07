// =============================================================
//  VALDORA - Órdenes al Jefe de Gabinete y áreas de control
//  El presidente escribe una orden con sus palabras; el Jefe de
//  Gabinete la interpreta, consulta a los ministros del área y vuelve
//  con 2 o 3 propuestas para elegir. Ejecutar una ocupa 1 casillero.
//  También suma expedientes de control: pesca ilegal en el mar,
//  multas a grandes evasores, contrabando y fotomultas.
// =============================================================

const OBJETIVOS_JG = [
  { id: "mar", nombre: "controlar el mar y la pesca ilegal", re: /pesca|pesquer|mar\b|maritim|marítim|barco|buque|milla|prefectura|calamar|merluza|costa/i, consulta: ["Defensa", "Seguridad", "Cancillería"],
    propuestas: [
      { t: "Operativo permanente en la milla 200", d: "Prefectura y la Armada patrullan todo el año con buques y aviones. Cada barco capturado paga una multa en dólares.", op: { ind: { reservas: 350, deficit: 0.05, imagen: 1 }, act: { fuerzas: 6 }, grp: { trabajadores: 0.05 }, dif: [{ en: 1, texto: "Prefectura captura un buque extranjero con 600 toneladas de calamar: multa millonaria y la flota se aleja de la milla 200.", ind: { reservas: 250, imagen: 1 } }] } },
      { t: "Radar satelital y multas más altas", d: "Monitoreo por satélite de las balizas y multas cinco veces más caras. Barato, pero sin barcos los infractores apagan el transpondedor.", op: { ind: { reservas: 150, deficit: 0.01 }, act: { norte: -3 } } },
      { t: "Acuerdo de pesca con los países de las flotas", d: "Cancillería negocia cupos y licencias pagas. Entra plata segura, pero la oposición habla de entregar el mar.", op: { ind: { reservas: 500, imagen: -2 }, act: { norte: 6, prensa: -4 }, grp: { trabajadores: -0.05 } } },
    ] },
  { id: "evasion", nombre: "cobrar multas y combatir la evasión", re: /multa|evasi|evasor|recaud|cobr|impuesto|afip|fiscaliz|contribuyente|blanque/i, consulta: ["Economía", "Justicia"],
    propuestas: [
      { t: "Fiscalización a los grandes contribuyentes", d: "La Agencia de Recaudación cruza datos bancarios de las 1.000 empresas más grandes. Multas e intimaciones.", op: { ind: { deficit: -0.35, imagen: 1 }, act: { industria: -6, mercados: -3 }, grp: { empresarios: -0.15, media: 0.05 } } },
      { t: "Moratoria con condonación de multas", d: "Plan de pagos en cuotas sin multas para quien se ponga al día. Entra plata rápido, pero premia al que no pagó.", op: { ind: { deficit: -0.25, reservas: 300 }, act: { industria: 4 }, grp: { media: -0.1, empresarios: 0.1 } } },
      { t: "Blanqueo de capitales", d: "Los dólares no declarados se regularizan con una alícuota baja. Sube la recaudación y las reservas; la prensa lo critica.", op: { ind: { reservas: 900, deficit: -0.15, legitimidad: -2 }, act: { mercados: 8, prensa: -5 }, grp: { media: -0.15 }, riesgo: 2 } },
    ] },
  { id: "inseguridad", nombre: "bajar la inseguridad", re: /insegur|delito|robo|crimen|narco|polic|patrull|seguridad|delincuen/i, consulta: ["Seguridad", "Justicia"],
    propuestas: [
      { t: "Saturación con fuerzas federales", d: "Gendarmería y Prefectura patrullan los barrios con más delitos. Resultados rápidos, cuesta caro.", op: { ind: { inseguridad: -4, deficit: 0.1, imagen: 2 }, act: { fuerzas: 5, movimientos: -4 } } },
      { t: "Tecnología: cámaras, 911 y lectoras de patentes", d: "Menos impacto inmediato, mejora sostenida.", op: { ind: { inseguridad: -1.5, deficit: 0.04 }, dif: [{ en: 2, texto: "El sistema de cámaras federal ya está en marcha: el delito en la vía pública baja.", ind: { inseguridad: -2 } }] } },
      { t: "Plan contra el narcotráfico en los puertos", d: "Control de contenedores y fiscales especializados en la hidrovía.", op: { ind: { inseguridad: -2, deficit: 0.06 }, act: { fuerzas: 3 }, riesgo: 1 } },
    ] },
  { id: "contrabando", nombre: "frenar el contrabando en las fronteras", re: /contraband|fronter|aduana|frontera|paso fronterizo|mercader/i, consulta: ["Seguridad", "Economía", "Defensa"],
    propuestas: [
      { t: "Aduana y Gendarmería en los pasos del norte", d: "Controles fijos y escáneres en los pasos principales. Suben la recaudación y las quejas de los comerciantes de frontera.", op: { ind: { deficit: -0.1, inseguridad: -1 }, act: { fuerzas: 3 }, grp: { informales: -0.1 } } },
      { t: "Radarización y drones", d: "Vigilancia aérea de los pasos no habilitados.", op: { ind: { inseguridad: -1.2, deficit: 0.04 } } },
      { t: "Bajar aranceles para que no convenga contrabandear", d: "Si importar es más barato, el contrabando pierde sentido. La industria nacional pone el grito en el cielo.", op: { ind: { inflacion: -0.3, deficit: 0.05 }, act: { industria: -8 }, grp: { media: 0.1, trabajadores: -0.05 } } },
    ] },
  { id: "inflacion", nombre: "bajar la inflación", re: /inflaci|precio|carestia|carestía|changuito|góndola|gondola/i, consulta: ["Economía", "Producción"],
    propuestas: [
      { t: "Acuerdo de precios con supermercados", d: "Canasta congelada por 90 días. Alivio inmediato, después rebota.", op: { ind: { inflacion: -0.8, imagen: 2 }, act: { industria: -4 }, dif: [{ en: 1, texto: "Termina el acuerdo de precios: los productos se remarcan de golpe.", ind: { inflacion: 0.6 } }] } },
      { t: "Ajuste del gasto y tasa más alta", d: "Menos emisión y tasa positiva. Baja la inflación de verdad, pero enfría la economía.", op: { ind: { inflacion: -1.2, crecimiento: -0.4, desempleo: 0.3 }, act: { mercados: 8, fmi: 6, cgt: -6 } }, fn: ["moverGasto", -3], ver: { deficit: -1 } },
      { t: "Bajar impuestos a los alimentos", d: "Sacar el IVA de la canasta básica: los precios bajan, la caja sufre.", op: { ind: { inflacion: -0.5, pobreza: -0.4 }, grp: { informales: 0.1, jubilados: 0.1 } }, fn: ["moverImpuestos", -2], ver: { deficit: 1 } },
    ] },
  { id: "empleo", nombre: "crear empleo", re: /empleo|desemple|trabajo|puestos|changa|laboral/i, consulta: ["Trabajo", "Producción", "Economía"],
    propuestas: [
      { t: "Obra pública en las provincias", d: "Rutas, viviendas y cloacas. Mucha mano de obra, mucho gasto.", op: { ind: { desempleo: -0.6, crecimiento: 0.3, deficit: 0.4 }, gob: 6, act: { cgt: 4 } } },
      { t: "Rebaja de cargas para nuevos contratos", d: "Las pymes que contraten no pagan contribuciones por dos años.", op: { ind: { desempleo: -0.4 }, act: { industria: 6 }, grp: { jovenes: 0.08 } }, fn: ["moverImpuestos", -1], ver: { deficit: 1 } },
      { t: "Reforma laboral", d: "Contratos más flexibles e indemnizaciones con fondo de cese. Las empresas contratan más; la CGT para.", op: { ind: { desempleo: -0.5, tension: 4 }, act: { cgt: -20, industria: 10, mercados: 6 }, grp: { trabajadores: -0.15, empresarios: 0.15 } } },
    ] },
  { id: "pobreza", nombre: "bajar la pobreza", re: /pobre|hambre|comedor|indigen|plan social|asistencia|alimentar/i, consulta: ["Desarrollo Social", "Economía"],
    propuestas: [
      { t: "Aumentar la asignación por hijo", d: "Llega directo a los hogares más pobres.", op: { ind: { pobreza: -1, deficit: 0.25 }, act: { movimientos: 6, iglesia: 4 }, grp: { informales: 0.15 } } },
      { t: "Tarjeta alimentaria", d: "Fondos solo para comprar alimentos.", op: { ind: { pobreza: -0.6, deficit: 0.15 }, act: { iglesia: 5 } } },
      { t: "Cooperativas de trabajo en los barrios", d: "Planes a cambio de trabajo comunitario, manejados por los movimientos sociales.", op: { ind: { pobreza: -0.5, desempleo: -0.2, deficit: 0.15 }, act: { movimientos: 10 }, grp: { media: -0.08 }, riesgo: 1 } },
    ] },
  { id: "deficit", nombre: "bajar el déficit", re: /d[eé]ficit|gasto|ajust|ahorr|equilibr|recort|achicar/i, consulta: ["Economía", "Jefatura de Gabinete"],
    propuestas: [
      { t: "Recorte de gastos de la política", d: "Menos cargos, autos oficiales y viajes. Simbólico: ahorra poco y suma imagen.", op: { ind: { deficit: -0.1, imagen: 2 }, grp: { media: 0.1 } } },
      { t: "Bajar subsidios a la energía", d: "Las tarifas suben, el Tesoro ahorra mucho.", op: { ind: { deficit: -0.6, inflacion: 0.6, imagen: -3, tension: 3 }, act: { fmi: 8, mercados: 5 }, grp: { media: -0.15 } } },
      { t: "Congelar obra pública y vacantes del Estado", d: "Ahorro fuerte; los gobernadores y los estatales se enojan.", op: { ind: { crecimiento: -0.2, desempleo: 0.2 }, gob: -8, grp: { estatales: -0.2 } }, fn: ["moverGasto", -5], ver: { deficit: -1 } },
    ] },
  { id: "reservas", nombre: "juntar reservas", re: /reserva|d[oó]lar|divisa|banco central|cambi/i, consulta: ["Economía", "Cancillería"],
    propuestas: [
      { t: "Dólar especial para exportadores", d: "Un tipo de cambio mejor por 60 días para que liquiden la cosecha.", op: { ind: { reservas: 1500, inflacion: 0.4 }, act: { campo: 8 } } },
      { t: "Swap con un país amigo", d: "Un préstamo entre bancos centrales. Rápido, pero te ata a ese país.", op: { ind: { reservas: 2500, deuda: 1 }, act: { norte: -4 } } },
      { t: "Endeudarse en el mercado", d: "Emitir un bono en dólares. Con riesgo país alto sale caro.", op: { ind: { reservas: 2000, deuda: 2 }, act: { mercados: 3 } } },
    ] },
  { id: "salud", nombre: "mejorar la salud pública", re: /salud|hospital|remedio|medicament|m[eé]dic|vacun/i, consulta: ["Salud"],
    propuestas: [
      { t: "Hospitales modulares en el interior", d: "Rápidos de instalar, mejoran la atención donde no hay nada.", op: { ind: { imagen: 2, deficit: 0.12 }, gob: 4 } },
      { t: "Compra centralizada de medicamentos", d: "La Nación compra por volumen y abarata los remedios.", op: { ind: { inflacion: -0.1, deficit: 0.05, imagen: 1 }, grp: { jubilados: 0.12 }, act: { industria: -3 } } },
      { t: "Aumento a médicos y enfermeros", d: "Frena la fuga de profesionales.", op: { ind: { deficit: 0.15, tension: -1 }, act: { cgt: 4 }, grp: { estatales: 0.1 } } },
    ] },
  { id: "educacion", nombre: "mejorar la educación", re: /educaci|escuela|docente|maestr|universid|alumno/i, consulta: ["Educación"],
    propuestas: [
      { t: "Paritaria docente nacional", d: "Aumento a los docentes con fondos nacionales. Las clases empiezan.", op: { ind: { tension: -2 }, grp: { estatales: 0.12, media: 0.05 } }, fn: ["fijarSalariosPublicos", "alta"], ver: { deficit: 1 } },
      { t: "Plan de alfabetización", d: "Que todos los chicos lean a los 8 años. Resultados a largo plazo.", op: { ind: { deficit: 0.05 }, dif: [{ en: 3, texto: "Las primeras evaluaciones del plan de alfabetización salen bien: la prensa lo destaca.", ind: { imagen: 2 } }] } },
      { t: "Más fondos a las universidades", d: "La comunidad universitaria lo celebra.", op: { ind: { deficit: 0.1, imagen: 1 }, grp: { jovenes: 0.15, media: 0.05 } } },
    ] },
  { id: "tension", nombre: "calmar la calle", re: /tensi|protesta|piquete|corte|calle|marcha|paro|conflicto/i, consulta: ["Interior", "Seguridad", "Desarrollo Social"],
    propuestas: [
      { t: "Mesa de diálogo con la CGT y los movimientos", d: "Bono de fin de año y compromiso de no despidos.", op: { ind: { tension: -6, deficit: 0.2 }, act: { cgt: 8, movimientos: 8 } } },
      { t: "Protocolo duro contra los cortes", d: "Despejar las calles siempre. La clase media lo aplaude; hay choques.", op: { ind: { tension: 2, imagen: 1, legitimidad: -2 }, act: { fuerzas: 5, movimientos: -12 }, grp: { media: 0.1, informales: -0.1 } } },
      { t: "Cadena nacional con anuncios", d: "Hablarle al país y anunciar medidas concretas.", op: { ind: { tension: -2, imagen: 1 } } },
    ] },
  { id: "imagen", nombre: "mejorar la imagen del gobierno", re: /imagen|popular|encuesta|aprobaci|votos|comunicaci/i, consulta: ["Jefatura de Gabinete", "Comunicación"],
    propuestas: [
      { t: "Gira por las provincias con inauguraciones", d: "Cortes de cinta y fotos con los gobernadores.", op: { ind: { imagen: 3, deficit: 0.08 }, gob: 5 } },
      { t: "Campaña de comunicación oficial", d: "Pauta en medios y redes.", op: { ind: { imagen: 2, deficit: 0.05 }, act: { prensa: 5 }, riesgo: 1 } },
      { t: "Cambio de gabinete", d: "Sacrificar a los ministros más desgastados para dar una señal.", op: { ind: { imagen: 2, legitimidad: 1 }, act: { prensa: 3 } } },
    ] },
];

const EJEMPLOS_ORDEN = ["Subí 20% la plata para hospitales en Salta", "¿Cómo bajamos la deuda?", "Pagá la deuda con el FMI antes de que venza", "Bajá los subsidios a la luz de a poco", "Investigá la corrupción en la obra pública", "Bajá la inflación antes de las elecciones", "Quiero más viviendas para los jóvenes"];

function nombreMinistroJG(cargo) {
  if (cargo === "Economía") return S.ministroEco ? S.ministroEco.nombre : "el equipo económico";
  if (typeof titularDe === "function") { try { const m = titularDe(cargo); if (m) return m.nombre; } catch (e) { /* sin gabinete */ } }
  return `la cartera de ${cargo}`;
}

// piensa la orden (pensamiento.js) y arma las propuestas
function ordenJefatura(texto, opts = {}) {
  if (!S || S.fase !== "gobierno") return { ok: false, msg: "Solo el presidente da órdenes a la Jefatura de Gabinete." };
  const t = String(texto || "").trim();
  if (t.length < 4) return { ok: false, msg: "Escribí la orden con tus palabras. Por ejemplo: «" + EJEMPLOS_ORDEN[0] + "»." };
  if (S.ordenesMes == null || S.ordenesMesId !== S.mes) { S.ordenesMes = 0; S.ordenesMesId = S.mes; }
  if (S.ordenesMes >= 2) return { ok: false, msg: "El Jefe de Gabinete ya está trabajando en dos órdenes este mes. Esperá al mes que viene." };
  const Z = typeof pensarOrden === "function" ? pensarOrden(t, opts) : { tipo: "orden", P: interpretarOrden(t), E: { paises: [], orgs: [] }, notas: [] };
  // no entendió: lo dice y pregunta; no gasta la orden
  if (Z.tipo === "noEntendi") return { ok: false, noEntendi: true, pregunta: Z.pregunta, msg: "El Jefe de Gabinete no entendió la orden." };
  const jg = typeof titularDe === "function" ? titularDe("Jefe de Gabinete") : null;
  const comp = jg ? jg.comp : 6;
  const cuantas = comp >= 5 ? 3 : 2;
  S.ordenesHist = S.ordenesHist || [];
  // el cerebro entendió qué quiere hacer con qué (cerebro_motor.js): opciones concretas y el estado de hoy
  if ((Z.tipo === "intencion" || Z.tipo === "panorama") && typeof ordenIntencionJG === "function") return ordenIntencionJG(Z, t, cuantas, jg);
  // lo imposible, lo inviable o lo que no le toca al presidente: explica y ofrece las vías posibles
  if (Z.tipo === "caso") {
    S.ordenesMes++;
    const C = Z.caso;
    const consultados = C.consulta.map(c => ({ cargo: c, nombre: nombreMinistroJG(c) }));
    const n = Z.veredicto === "riesgoso" ? Math.max(cuantas, 3) : cuantas + 1;
    const props = Z.alternativas.slice(0, n).map((p, i) => ({ i, t: p.t, d: p.d, op: p.op || {}, fn: p.fn || null, ver: p.ver || null, accion: p.accion || null, texto: p.texto || null, sinCasillero: !!p.sinCasillero }));
    S.ordenesHist.push({ mes: S.mes, area: "caso:" + C.id, accion: Z.veredicto });
    if (S.ordenesHist.length > 30) S.ordenesHist.shift();
    S.ordenJG = { texto: t, objetivo: "caso:" + C.id, nombre: Z.entendido, entendido: Z.entendido, veredicto: Z.veredicto, razones: Z.razones, nota: "", jg: jg ? jg.nombre : "Tu jefe de gabinete", consultados, propuestas: props, mes: S.mes, ejecutada: null };
    log(`Le ordenaste a la Jefatura de Gabinete: «${t}». Respuesta: ${VEREDICTOS[Z.veredicto].nombre.toLowerCase()}. Propone ${props.length} alternativas.`, Z.veredicto === "viable" ? "info" : "aviso");
    return { ok: true, orden: S.ordenJG };
  }
  const P = Z.P;
  if (!P.accion) P.accion = P.area.tipo === "precio" ? "reducir" : "aumentar";
  S.ordenesMes++;
  const consultados = P.area.consulta.map(c => ({ cargo: c, nombre: nombreMinistroJG(c) }));
  // memoria: insistir con lo mismo rinde menos
  const previa = S.ordenesHist.filter(o => o.area === P.area.id && S.mes - o.mes <= 6);
  const desgaste = previa.length ? Math.pow(0.75, previa.length) : 1;
  let props = armarPropuestasOrden(P, cuantas);
  if (typeof ajustarPorEntidades === "function") props = ajustarPorEntidades(props, Z.E, P);
  props = props.map((p, i) => ({ i, t: p.t, d: p.d, op: desgaste < 1 ? escalarOp(p.op, desgaste, true) : p.op, fn: p.fn || null, ver: p.ver || null }));
  S.ordenesHist.push({ mes: S.mes, area: P.area.id, accion: P.accion });
  if (S.ordenesHist.length > 30) S.ordenesHist.shift();
  const notas = [...(Z.notas || [])];
  if (previa.length) notas.push(`Ya trabajamos esto en el mes ${previa[previa.length - 1].mes}: lo que queda por hacer rinde menos.`);
  S.ordenJG = { texto: t, objetivo: P.area.id, nombre: P.area.nombre, entendido: entendidoTxt(P) + (Z.E && Z.E.paises.length && ["exterior", "defensa", "deuda", "reservas"].includes(P.area.id) ? `, con ${listaY(Z.E.paises.map(nombrePais))}` : "") + (Z.E && Z.E.monto && ["deuda", "reservas"].includes(P.area.id) ? `, por ${Z.E.monto.millones.toLocaleString("es-AR")} millones de dólares` : ""), nota: notas.join(" "), jg: jg ? jg.nombre : "Tu jefe de gabinete", consultados, propuestas: props, mes: S.mes, ejecutada: null, veredicto: "viable" };
  log(`Le ordenaste a la Jefatura de Gabinete: «${t}». Entendió: ${S.ordenJG.entendido}. Consultó a ${consultados.map(c => c.nombre).join(", ")} y trae ${props.length} propuestas.`, "info");
  return { ok: true, orden: S.ordenJG };
}

function ejecutarPropuestaJG(i) {
  const O = S.ordenJG;
  if (!O || O.ejecutada != null) return { ok: false, msg: "No hay propuestas pendientes." };
  const p = O.propuestas[i]; if (!p) return { ok: false, msg: "Propuesta desconocida." };
  // "llevar al redactor": no se ejecuta acá, se abre el redactor de leyes con el pedido escrito
  if (p.accion === "redactor" && p.sinCasillero) { O.ejecutada = i; return { ok: true, redactor: p.texto || O.texto, msg: "Te llevo al redactor de leyes con tu pedido escrito." }; }
  const hacer = () => {
    const jg = typeof titularDe === "function" ? titularDe("Jefe de Gabinete") : null;
    const f = jg && typeof factorMinistro === "function" ? factorMinistro(jg) : 1;
    // la capacidad del jefe de gabinete escala los beneficios (no los costos)
    const op = JSON.parse(JSON.stringify(p.op));
    if (op.ind) for (const k in op.ind) { const malo = ["inflacion", "desempleo", "pobreza", "deficit", "deuda", "inseguridad", "tension"].includes(k); const bueno = malo ? op.ind[k] < 0 : op.ind[k] > 0; if (bueno) op.ind[k] *= f; }
    const r = aplicarOpcion(op, { titulo: O.nombre });
    // palancas de Hacienda del Departamento de Economía (impuestos, gasto, salarios): cambian la tendencia del déficit
    let extra = "";
    if (p.fn && typeof globalThis[p.fn[0]] === "function") { const rf = globalThis[p.fn[0]](p.fn[1]); if (rf && rf.msg) extra = rf.msg; }
    if (extra) r.msg = `${r.msg || ""} ${extra}`.trim();
    O.ejecutada = i;
    if (typeof publicarBoletin === "function") publicarBoletin("resolucion", p.t, p.d, { organismo: "Jefatura de Gabinete de Ministros" });
    const msg = `Se pone en marcha: ${p.t}. ${r.msg || ""}`.trim();
    log(msg, "bueno");
    return { ok: true, msg, pasos: r.pasos || [], redactor: p.accion === "redactor" ? p.texto : null };
  };
  return typeof conCasillero === "function" ? conCasillero(1, hacer) : hacer();
}

// ---------- Expedientes de control: el Estado que fiscaliza ----------
if (typeof DILEMAS !== "undefined") DILEMAS.push(
  { id: "pescaIlegal", titulo: "Pesca ilegal en la milla 201", peso: 2,
    texto: "Prefectura detecta 300 buques extranjeros con las luces encendidas al borde de la zona exclusiva. Uno de ellos entró a pescar calamar en aguas propias y apagó el transpondedor.",
    opciones: [
      { t: "Perseguirlo, capturarlo y multarlo", pista: "Plata y soberanía; el país de la bandera protesta", ind: { reservas: 200, imagen: 2 }, act: { fuerzas: 5, norte: -2 }, dif: [{ en: 1, texto: "El armador paga la multa y el buque queda decomisado. La flota se aleja de la milla 200.", ind: { reservas: 150 } }] },
      { t: "Disparar a la proa si no se detiene", pista: "Mano dura: puede escalar en un conflicto diplomático", ind: { imagen: 3, legitimidad: -1 }, act: { fuerzas: 8, norte: -6 }, dif: [{ en: 1, texto: "El país de la flota llama a consultas a su embajador y amenaza con frenar las compras de carne.", ind: { reservas: -400, crecimiento: -0.1 }, prob: 0.6 }] },
      { t: "Escoltarlo fuera y presentar una queja", pista: "Sin riesgo diplomático; los pescadores se enojan", ind: { imagen: -1 }, act: { norte: 2 }, grp: { trabajadores: -0.05 } },
    ] },
  { id: "multasEvasores", titulo: "Las multas que nadie cobra", peso: 2,
    texto: "La Agencia de Recaudación tiene multas firmes por evasión a 40 grandes empresas que llevan años sin pagar. Algunas son aportantes de la política.",
    opciones: [
      { t: "Ejecutarlas y embargar cuentas", pista: "Mucha plata; las empresas se enojan y aparecen operaciones de prensa", ind: { deficit: -0.3, imagen: 2 }, act: { industria: -10, prensa: -4 }, grp: { media: 0.1, empresarios: -0.15 } },
      { t: "Plan de pagos sin intereses", pista: "Cobrás menos pero seguro", ind: { deficit: -0.15 }, act: { industria: 2 } },
      { t: "Dejarlas dormir", pista: "Paz con los empresarios; si se filtra, escándalo", act: { industria: 4 }, dif: [{ en: 2, texto: "Un periodista revela la lista de grandes evasores que el gobierno no cobró.", ind: { imagen: -4, legitimidad: -3 }, prob: 0.5 }] },
    ] },
  { id: "contrabandoNorte", titulo: "Contrabando en la frontera norte", peso: 1,
    texto: "Los comerciantes de las ciudades de frontera denuncian que el contrabando de cigarrillos, ropa y electrónica los funde. Gendarmería dice que le faltan móviles.",
    opciones: [
      { t: "Reforzar Gendarmería y la Aduana", pista: "Recaudás más; los bagayeros cortan la ruta", ind: { deficit: -0.05, tension: 2, inseguridad: -1 }, act: { fuerzas: 4 }, grp: { informales: -0.1 } },
      { t: "Zona franca en la frontera", pista: "Legaliza el comercio; la industria protesta", ind: { crecimiento: 0.05 }, act: { industria: -6 }, grp: { informales: 0.1 }, gob: 4 },
      { t: "Mirar para otro lado", pista: "Sin conflicto; sigue la evasión", act: { industria: -3 } },
    ] }
);

if (typeof DILEMAS_LOCAL !== "undefined") {
  DILEMAS_LOCAL.gobernador.push(
    { id: "pescaRio", titulo: "Pesca ilegal en el río", texto: "Los pescadores artesanales denuncian redes prohibidas y acopiadores que sacan miles de kilos de sábalo para exportar. Los guardaparques no dan abasto.",
      opciones: [{ t: "Operativos con la policía y Prefectura, con multas y decomisos", pista: "Cuesta, pero cuida el río y suma imagen", ind: { caja: -4, imagen: 2, servicios: 1 } },
                 { t: "Veda temporal y subsidio a los pescadores", pista: "Recupera el río; la caja paga", ind: { caja: -6, tension: -1, imagen: 1 } },
                 { t: "Cobrar un canon a los acopiadores y seguir", pista: "Entra plata; el río se vacía", ind: { caja: 5, imagen: -2 }, dif: [{ en: 2, texto: "Faltan peces y los pescadores artesanales cortan el puente.", ind: { tension: 4, imagen: -2 } }] }] },
    { id: "multasRutas", titulo: "Controles y multas en las rutas", texto: "Hubo un fin de semana con muchos accidentes en las rutas provinciales. Seguridad vial propone controles de velocidad y alcoholemia con cinemómetros.",
      opciones: [{ t: "Controles fijos y multas", pista: "Menos muertes y algo de recaudación; los camioneros protestan", ind: { caja: 3, inseguridad: -1, imagen: 1 } },
                 { t: "Solo campañas de concientización", pista: "Barato y simpático; el problema sigue", ind: { caja: -1 } },
                 { t: "Tercerizar las fotomultas a una empresa", pista: "Mucha recaudación; huele a negocio", ind: { caja: 8, imagen: -3, legitimidad: -2 } }] }
  );
  DILEMAS_LOCAL.intendente.push(
    { id: "fotomultas", titulo: "Fotomultas y estacionamiento medido", texto: "La recaudación por multas de tránsito es bajísima: nadie paga y los inspectores no alcanzan. Una empresa ofrece cámaras a cambio de un porcentaje.",
      opciones: [{ t: "Inspectores municipales y cobro con descuento por pago rápido", pista: "Ordena el tránsito; recaudás algo", ind: { caja: 3, servicios: 1 } },
                 { t: "Concesionar las cámaras a la empresa", pista: "Mucha plata; los vecinos dicen que es un curro", ind: { caja: 7, imagen: -3 } },
                 { t: "Amnistía de multas viejas", pista: "Popular; resignás ingresos", ind: { caja: -2, imagen: 2 } }] },
    { id: "bromatologia", titulo: "Control de comercios y bromatología", texto: "Se intoxicaron vecinos después de comer en un local sin habilitación. Hay cientos de comercios en la misma situación.",
      opciones: [{ t: "Clausuras y multas a los que no cumplen", pista: "Ordena; los comerciantes protestan", ind: { caja: 2, imagen: 1, tension: 1 } },
                 { t: "Plan de regularización en cuotas", pista: "Gradual y sin conflicto", ind: { caja: 1, servicios: 1 } },
                 { t: "No hacer nada", pista: "Si vuelve a pasar, te lo van a cobrar", dif: [{ en: 1, texto: "Otro caso de intoxicación: la oposición pide la interpelación del secretario de Gobierno.", ind: { imagen: -3 } }] }] }
  );
}
