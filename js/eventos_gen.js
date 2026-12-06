// =============================================================
//  VALDORA - Expedientes generados por plantillas, con memoria
//  Además del mazo fijo, cada mes puede llegar un expediente armado
//  en el momento: una plantilla (una fábrica que cierra, un juez que
//  pide un pliego, una inundación, una denuncia en un medio) se
//  completa con personas, empresas, provincias, montos y el contexto
//  económico del momento. Una memoria evita repetir plantillas y
//  baja la frecuencia de los expedientes fijos que ya salieron.
//  Todos los nombres de personas y empresas son ficticios.
// =============================================================

const GEN_NOMBRES = ["Marcela", "Horacio", "Silvina", "Gustavo", "Lorena", "Ricardo", "Analía", "Jorge", "Patricia", "Martín", "Verónica", "Daniel", "Claudia", "Sergio", "Graciela", "Pablo", "Mónica", "Fernando", "Natalia", "Ezequiel", "Carolina", "Raúl", "Florencia", "Néstor", "Romina", "Hugo", "Valeria", "Oscar", "Julieta", "Walter"];
const GEN_APELLIDOS = ["Ibarguren", "Saldívar", "Montenegro", "Arrieta", "Bustamante", "Quiroga", "Echeverry", "Lafuente", "Peralta", "Sosa Ríos", "Ocampo", "Villafañe", "Garmendia", "Cabral", "Funes", "Arismendi", "Toledo", "Barrionuevo", "Ledesma", "Zabala", "Irigoyen", "Maldonado", "Benítez", "Achával", "Correa", "Navarro", "Urquiza", "Roldán", "Etcheverría", "Paz"];
const GEN_EMPRESAS = {
  industria: ["Metalúrgica {A}", "Textil {A} Hermanos", "Frigorífico {L}", "Autopartes {L}", "Papelera {A}"],
  energia: ["Petrolera {L}", "Energía {L} S.A.", "Hidroeléctrica {L}"],
  mineria: ["Minera {L}", "Litio {L}"],
  obra: ["Constructora {A}", "{A} & Asociados Obras", "Viales {L}"],
  servicios: ["Aguas {L}", "Distribuidora {L} de Electricidad", "Telecom {L}"],
  agro: ["Cerealera {L}", "Aceitera {A}", "Cooperativa Agrícola {L}"],
};
const GEN_LUGARES = ["Andina", "del Plata", "Austral", "Pampeana", "del Litoral", "Patagónica", "del Norte", "Cuyana", "Mesopotámica", "del Sur"];
const GEN_SINDICATOS = ["la Unión Obrera Metalúrgica", "el gremio de los camioneros", "los bancarios", "el sindicato de la carne", "los aceiteros", "la federación docente", "los estatales nacionales", "el gremio de la construcción", "los aeronáuticos", "la federación de trabajadores de la salud"];

function genPick(arr) { return arr[Math.floor(R.rand() * arr.length)]; }
function genPersona() { return `${genPick(GEN_NOMBRES)} ${genPick(GEN_APELLIDOS)}`; }
function genEmpresa(rubro) { return genPick(GEN_EMPRESAS[rubro] || GEN_EMPRESAS.industria).replace("{A}", genPick(GEN_APELLIDOS)).replace("{L}", genPick(GEN_LUGARES)); }
function genProvincia() { const L = typeof PROVINCIAS_NACION !== "undefined" ? PROVINCIAS_NACION : PROVINCIAS; return genPick(L.filter(p => p.id !== "caba" && !/Ciudad/.test(p.nombre))) || L[0]; }
function genMedio() { return typeof MEDIOS !== "undefined" ? genPick(MEDIOS) : { id: "faro", nombre: "Diario El Faro" }; }
function genPais() { const P = typeof PAISES !== "undefined" ? PAISES.filter(p => p.nombre) : []; return P.length ? genPick(P) : { id: "norte", nombre: "un país del norte" }; }
function genNum(min, max, paso = 1) { return Math.round((min + R.rand() * (max - min)) / paso) * paso; }
function fmtMill(n) { return n >= 1000 ? `${(n / 1000).toLocaleString("es-AR", { maximumFractionDigits: 1 })} mil millones` : `${n} millones`; }
// el contexto del momento, en palabras
function genContexto() {
  const I = S.ind || {};
  if (I.inflacion > 8) return "en plena disparada de precios";
  if (I.tension > 65) return "con la calle caliente";
  if (I.reservas != null && I.reservas < 6000) return "con el Banco Central casi sin dólares";
  if (I.desempleo > 11) return "con el desempleo en alza";
  if (I.crecimiento > 3) return "en un momento de crecimiento";
  return genPick(["en una semana cargada de noticias", "a días de una sesión clave en el Congreso", "mientras la oposición busca instalar agenda", "en medio de la discusión del presupuesto"]);
}

// ---------- Plantillas del despacho presidencial ----------
const PLANTILLAS_NAC = [
  { id: "cierreFabrica", peso: 1.2, gen() {
    const e = genEmpresa("industria"), p = genProvincia(), n = genNum(300, 2400, 50);
    return { titulo: `${e} anuncia el cierre de su planta en ${p.nombre}`, texto: `La empresa dice que con estos costos no le cierran los números y despedirá a ${n} trabajadores. El intendente pide que intervenga la Nación y ${genPick(GEN_SINDICATOS)} amenaza con tomar la fábrica. Todo pasa ${genContexto()}.`,
      opciones: [
        { t: "Rescatarla con un crédito blando y reducción de cargas", pista: "Salvás los empleos; otras empresas van a pedir lo mismo", ind: { deficit: 0.06 + n / 40000, desempleo: -0.05 }, act: { cgt: 4, industria: 3 }, fx: `gobRelacion:${p.id}:6`, tit: `El gobierno salvó a ${e}: crédito blando para no cerrar` },
        { t: "Promover una cooperativa de los trabajadores", pista: "Épica y barata; puede fracasar en un año", ind: { deficit: 0.02 }, act: { cgt: 2, movimientos: 3 }, dif: [{ en: 4, texto: `La cooperativa que reemplazó a ${e} no consigue capital de trabajo y suspende a la mitad.`, ind: { desempleo: 0.03 }, prob: 0.5 }], tit: `Los trabajadores de ${e} se quedan con la fábrica` },
        { t: "No intervenir: es una decisión privada", pista: "Sin costo fiscal; el gremio te lo va a cobrar", ind: { desempleo: 0.05, tension: 1.5 }, act: { cgt: -6, mercados: 2 }, grp: { trabajadores: -0.05 }, tit: `Cierra ${e}: el gobierno dijo que no puede hacer nada` },
      ] };
  } },
  { id: "pliegoJuez", peso: 0.9, gen() {
    const j = genPersona(), p = genProvincia();
    return { titulo: `Hay que cubrir un juzgado federal en ${p.nombre}`, texto: `El Consejo de la Magistratura te mandó una terna. ${j} salió primero en el concurso pero tiene fama de independiente; el tercero de la lista es cercano a tu partido y el gobernador lo empuja. El juzgado tiene causas de corrupción de la gestión anterior.`,
      opciones: [
        { t: `Proponer a ${j}, el primero del concurso`, pista: "Prolijo y bien visto; no sabés cómo va a fallar", ind: { legitimidad: 2 }, act: { corte: 3, prensa: 2 }, fx: `gobRelacion:${p.id}:-4`, tit: `El gobierno respetó el orden del concurso para el juzgado de ${p.nombre}` },
        { t: "Proponer al tercero, el amigo del gobernador", pista: "Ganás un aliado; la prensa habla de colonizar la Justicia", ind: { legitimidad: -2 }, act: { prensa: -4 }, fx: `gobRelacion:${p.id}:10`, riesgo: 1, tit: `Polémica: eligen al tercero de la terna para un juzgado federal` },
        { t: "Dejar la vacante sin cubrir por ahora", pista: "Sin costo hoy; las causas se demoran", act: { corte: -2 }, tit: "Juzgados vacíos: la Justicia federal sigue con subrogantes" },
      ] };
  } },
  { id: "inundacion", peso: 1, gen() {
    const p = genProvincia(), n = genNum(800, 9000, 100);
    return { titulo: `Inundaciones en ${p.nombre}: ${n.toLocaleString("es-AR")} evacuados`, texto: `Llovió en dos días lo que llueve en tres meses. Hay rutas cortadas, campos bajo el agua y barrios enteros evacuados. El gobernador pide fondos de emergencia y la oposición recuerda que las obras hídricas están paradas.`,
      opciones: [
        { t: "Ir al lugar, declarar la emergencia y mandar fondos", pista: "Presencia y plata; cuesta, pero suma", ind: { deficit: 0.08, imagen: 2 }, act: { fuerzas: 2 }, fx: `gobRelacion:${p.id}:10`, tit: `El presidente recorrió las zonas inundadas de ${p.nombre}` },
        { t: "Mandar ayuda con las Fuerzas Armadas y Desarrollo Social", pista: "Eficaz y más barato; sin foto propia", ind: { deficit: 0.03, imagen: 0.5 }, act: { fuerzas: 4 }, fx: `gobRelacion:${p.id}:4` },
        { t: "Que se arregle la provincia con su fondo de emergencia", pista: "Ahorrás; el gobernador lo va a decir en todos lados", ind: { imagen: -2 }, fx: `gobRelacion:${p.id}:-12`, tit: `${p.nombre} bajo el agua y sin ayuda de la Nación` },
      ] };
  } },
  { id: "denunciaMedio", peso: 1.1, gen() {
    const m = genMedio(), f = genPersona(), e = genEmpresa("obra"), monto = genNum(20, 400, 5);
    return { titulo: `${m.nombre} denuncia a un funcionario tuyo`, texto: `Según la investigación, ${f}, secretario de Obras Públicas, adjudicó contratos por ${fmtMill(monto)} de pesos a ${e}, una empresa de un cuñado suyo. Él lo niega y dice que es una operación de prensa.`,
      opciones: [
        { t: `Pedirle la renuncia a ${f} hoy`, pista: "Cortás el escándalo; perdés a un operador", ind: { legitimidad: 1.5, imagen: 1 }, act: { prensa: 3 }, tit: `Renunció ${f} tras la denuncia de ${m.nombre}`, med: m.id },
        { t: "Sostenerlo hasta que hable la Justicia", pista: "Lealtad; si aparecen pruebas, te salpica", act: { prensa: -3 }, dif: [{ en: 2, texto: `Aparecen transferencias de ${e} a una cuenta vinculada con ${f}. El escándalo te alcanza.`, ind: { imagen: -4, legitimidad: -3 }, prob: 0.45 }], riesgo: 1, tit: `El gobierno respalda a ${f}: "Es una operación"` },
        { t: "Atacar al medio y hablar de operación", pista: "Tu núcleo duro lo festeja; el resto, no", ind: { legitimidad: -1.5 }, act: { prensa: -8 }, grp: { media: -0.05 }, tit: `Guerra abierta entre el gobierno y ${m.nombre}`, med: m.id },
      ] };
  } },
  { id: "inversionExtranjera", peso: 1, gen() {
    const pa = genPais(), e = genEmpresa(genPick(["mineria", "energia"])), p = genProvincia(), u = genNum(400, 5000, 100);
    return { titulo: `Una empresa de ${pa.nombre} quiere invertir US$ ${u} millones en ${p.nombre}`, texto: `${e}, con capitales de ${pa.nombre}, pide estabilidad fiscal por 30 años, libre giro de dividendos y exenciones aduaneras. Los ambientalistas de ${p.nombre} se oponen y el gobernador está a favor.`,
      opciones: [
        { t: "Darle todo lo que pide", pista: "Llegan los dólares; la oposición habla de entrega", ind: { reservas: u, crecimiento: 0.1, legitimidad: -1 }, act: { mercados: 5, norte: pa.id === "norte" ? 4 : -2 }, fx: `gobRelacion:${p.id}:8`, grp: { jovenes: -0.05 }, tit: `Llega una inversión de US$ ${u} millones con beneficios por 30 años` },
        { t: "Negociar: menos años y control ambiental", pista: "Puede bajarse; si acepta, sale prolijo", ind: { reservas: Math.round(u * 0.5), crecimiento: 0.05 }, fx: `gobRelacion:${p.id}:4`, dif: [{ en: 1, texto: `${e} acepta las condiciones y confirma la segunda etapa de la inversión.`, ind: { reservas: Math.round(u * 0.3) }, prob: 0.6 }] },
        { t: "Rechazarla: no a cualquier precio", pista: "Coherencia; perdés dólares y al gobernador", act: { mercados: -4 }, fx: `gobRelacion:${p.id}:-8`, grp: { jovenes: 0.05 }, tit: `El gobierno rechazó una inversión millonaria en ${p.nombre}` },
      ] };
  } },
  { id: "paroSindicato", peso: 1.1, gen() {
    const s = genPick(GEN_SINDICATOS), d = genNum(24, 96, 24), pct = genNum(15, 45, 5);
    return { titulo: `Paro de ${d} horas: ${s.replace(/^(la|el|los) /, "")} piden ${pct}% de aumento`, texto: `${capitalGen(s)} para ${d} horas ${genContexto()}. Dicen que el salario quedó muy atrás de los precios. Las cámaras empresarias ofrecen la mitad y piden que el gobierno no homologue nada por encima de la pauta.`,
      opciones: [
        { t: "Laudar a favor del gremio", pista: "Se levanta el paro; presiona los precios", ind: { tension: -3, inflacion: 0.15 }, act: { cgt: 6, industria: -4 }, grp: { trabajadores: 0.05 } },
        { t: "Dictar la conciliación obligatoria", pista: "Ganás 15 días; el conflicto vuelve", ind: { tension: -1 }, dif: [{ en: 1, texto: `Vence la conciliación obligatoria y ${s} vuelven al paro.`, ind: { tension: 2, crecimiento: -0.05 }, prob: 0.6 }] },
        { t: "Respaldar la pauta y descontar los días", pista: "Disciplina salarial; la CGT se endurece", ind: { tension: 3, inflacion: -0.1 }, act: { cgt: -8, mercados: 3 }, grp: { trabajadores: -0.05 }, tit: "El gobierno descuenta los días de paro y no afloja con la pauta" },
      ] };
  } },
  { id: "gobernadorPide", peso: 1, cond: s => Object.keys(s.gobernadores || {}).length > 0, gen() {
    const p = genProvincia(), monto = genNum(30, 250, 10);
    return { titulo: `El gobernador de ${p.nombre} pide un adelanto de coparticipación`, texto: `No le alcanza para pagar los sueldos de este mes: necesita ${fmtMill(monto)} de pesos. A cambio, ofrece los votos de sus diputados en la próxima sesión. Otros gobernadores miran qué hacés.`,
      opciones: [
        { t: "Dárselo a cambio de los votos", pista: "Ganás diputados; el resto va a pedir lo mismo", ind: { deficit: 0.03 + monto / 4000 }, fx: `gobRelacion:${p.id}:14`, gob: 1, tit: `Adelanto de fondos para ${p.nombre}: los diputados votarán con el gobierno` },
        { t: "Dárselo con condiciones de ajuste", pista: "Se lo das, pero le exigís bajar el gasto", ind: { deficit: 0.02 }, fx: `gobRelacion:${p.id}:4`, act: { fmi: 2 } },
        { t: "Negárselo: que ordene sus cuentas", pista: "Firmeza fiscal; un enemigo en el Senado", fx: `gobRelacion:${p.id}:-12`, act: { mercados: 2 }, tit: `La Nación le negó el auxilio a ${p.nombre}` },
      ] };
  } },
  { id: "apagones", peso: 0.8, cond: s => s.mes > 2, gen() {
    const e = genEmpresa("servicios"), h = genNum(80, 600, 10);
    return { titulo: `Apagones: ${h} mil hogares sin luz en plena ola de calor`, texto: `${e} dice que las tarifas congeladas no le permiten invertir. Los vecinos cortan avenidas con cacerolas y los intendentes piden que la Nación intervenga la empresa.`,
      opciones: [
        { t: "Multar a la empresa y obligarla a resarcir", pista: "Popular; la empresa amenaza con ir a juicio", ind: { imagen: 1.5 }, act: { mercados: -3 }, grp: { media: 0.05 }, tit: `Multa récord a ${e} por los cortes` },
        { t: "Intervenir la empresa", pista: "Mano dura; el Estado se hace cargo del problema", ind: { imagen: 1, deficit: 0.08 }, act: { mercados: -8, norte: -2 }, tit: `El gobierno intervino ${e}` },
        { t: "Autorizar una suba de tarifas atada a inversiones", pista: "Arregla el fondo; hoy es impopular", ind: { inflacion: 0.2, imagen: -2, deficit: -0.05 }, act: { mercados: 4, fmi: 3 }, grp: { media: -0.06 }, dif: [{ en: 3, texto: `Con las inversiones de ${e}, este verano hubo muchos menos cortes.`, ind: { imagen: 1 } }] },
      ] };
  } },
  { id: "tomaTierras", peso: 0.8, gen() {
    const p = genProvincia(), f = genNum(120, 1500, 10);
    return { titulo: `Toma de tierras en ${p.nombre}: ${f} familias`, texto: `Un predio fiscal fue ocupado por ${f} familias sin vivienda. Un juez ordenó el desalojo, los movimientos sociales resisten y los vecinos de la zona reclaman orden.`,
      opciones: [
        { t: "Ejecutar el desalojo con fuerzas federales", pista: "Orden; puede haber heridos", ind: { tension: 2, legitimidad: -1 }, act: { fuerzas: 3, movimientos: -8 }, grp: { media: 0.06, informales: -0.08 }, tit: `Desalojaron la toma de ${p.nombre}: hubo incidentes` },
        { t: "Ofrecer lotes con servicios en otro lugar", pista: "Salida pacífica; cuesta y otros toman para conseguir lo mismo", ind: { deficit: 0.05, tension: -2, pobreza: -0.05 }, act: { movimientos: 5 }, dif: [{ en: 2, texto: "Aparecen nuevas tomas en otras provincias que esperan el mismo trato.", ind: { tension: 1.5 }, prob: 0.4 }] },
        { t: "Pedir tiempo al juez y armar una mesa", pista: "Ganás tiempo; nadie queda conforme", ind: { tension: -0.5 }, act: { iglesia: 2 } },
      ] };
  } },
  { id: "corridaRumor", peso: 0.8, cond: s => s.ind.reservas < 14000, gen() {
    const b = `Banco ${genPick(GEN_LUGARES)}`, m = genMedio();
    return { titulo: "Rumores de devaluación y salida de depósitos", texto: `Un audio que circula por WhatsApp dice que el lunes habrá devaluación. En ${b} se retiraron ${genNum(80, 600, 10)} millones de dólares en dos días. ${m.nombre} pregunta si el Banco Central tiene con qué responder.`,
      opciones: [
        { t: "Subir la tasa de interés de golpe", pista: "Frena la salida; enfría la economía", ind: { reservas: 800, crecimiento: -0.2, inflacion: -0.1 }, act: { mercados: 5 } },
        { t: "Salir a desmentirlo en conferencia", pista: "Barato; si no te creen, empeora", dif: [{ en: 0, texto: "El mercado no compra la desmentida y la salida de depósitos sigue.", ind: { reservas: -900 }, prob: 0.45 }], tit: "\"No va a haber devaluación\", dijo el gobierno" },
        { t: "Endurecer el cepo", pista: "Corta la sangría; nace un dólar paralelo más caro", ind: { reservas: 500, crecimiento: -0.1, inflacion: 0.2 }, act: { mercados: -5 }, grp: { media: -0.06 } },
      ] };
  } },
  { id: "embajadaPide", peso: 0.7, gen() {
    const pa = genPais();
    return { titulo: `${pa.nombre} pide tu voto en un organismo internacional`, texto: `La embajada de ${pa.nombre} quiere que votes con ellos una resolución que divide a la región. Insinúan que de eso depende un crédito y la apertura de su mercado para la carne.`,
      opciones: [
        { t: "Votar con ellos", pista: "Ganás un socio; otros te lo cobran", ind: { reservas: 600 }, act: { norte: pa.id === "norte" ? 6 : -4 } },
        { t: "Abstenerse", pista: "Neutralidad: nadie gana, nadie pierde", ind: { legitimidad: 0.5 } },
        { t: "Votar en contra, con la región", pista: "Coherencia regional; perdés el crédito", act: { norte: pa.id === "norte" ? -6 : 3 }, grp: { media: 0.03 } },
      ] };
  } },
  { id: "escandaloFoto", peso: 0.7, gen() {
    const f = genPersona(), lugar = genPick(["un yate en el Caribe", "un casino en Punta del Este", "una fiesta privada en plena veda", "un viaje en primera clase pago por una empresa contratista"]);
    return { titulo: `Se viraliza una foto de ${f} en ${lugar}`, texto: `${f}, funcionario de segunda línea de tu gobierno, aparece en ${lugar}. Las redes explotan y la oposición pide explicaciones en el Congreso.`,
      opciones: [
        { t: "Echarlo en el día", pista: "Corte rápido", ind: { imagen: 0.5 }, act: { prensa: 2 } },
        { t: "Pedir que dé explicaciones públicas", pista: "Si convence, zafás; si no, se estira", dif: [{ en: 1, texto: `Las explicaciones de ${f} empeoran todo: aparecen más fotos.`, ind: { imagen: -2 }, prob: 0.5 }] },
        { t: "Minimizar: es su vida privada", pista: "Te queda pegado", ind: { imagen: -1.5, legitimidad: -1 }, tit: `"Es su vida privada": el gobierno defendió a ${f}` },
      ] };
  } },
  { id: "sequiaAgro", peso: 0.7, cond: s => true, gen() {
    const p = genProvincia(), pct = genNum(20, 50, 5);
    return { titulo: `Sequía: se pierde el ${pct}% de la cosecha en ${p.nombre}`, texto: `Los productores piden la emergencia agropecuaria, prórroga de impuestos y bajar retenciones. Sin cosecha, entran menos dólares este año.`,
      opciones: [
        { t: "Emergencia agropecuaria y prórroga de impuestos", pista: "Alivio al campo; menos recaudación", ind: { deficit: 0.06, reservas: -300 }, act: { campo: 8 }, fx: `gobRelacion:${p.id}:6`, grp: { campo: 0.08 } },
        { t: "Créditos del Banco Nación a tasa cero", pista: "Ayuda focalizada", ind: { deficit: 0.04 }, act: { campo: 4 } },
        { t: "Nada extra: el clima no se compensa", pista: "Ahorrás; el campo se moviliza", ind: { reservas: -600 }, act: { campo: -8 }, grp: { campo: -0.08 }, tit: "Productores autoconvocados cortan rutas por la sequía" },
      ] };
  } },
];

// ---------- Plantillas de gestión local ----------
const PLANTILLAS_LOCAL = {
  gobernador: [
    { id: "lgFabrica", gen() { const e = genEmpresa("industria"), n = genNum(120, 900, 10); return { titulo: `${e} suspende a ${n} operarios`, texto: `La fábrica más grande del interior provincial frena la producción. El intendente de la ciudad te pide que medies y el gremio amenaza con cortar la ruta.`,
      opciones: [{ t: "Exención de ingresos brutos por un año", pista: "Salvás empleos; la caja sufre", ind: { caja: -4, desempleo: -0.2 } }, { t: "Mediar entre la empresa y el gremio", pista: "Sin plata; puede no alcanzar", ind: { tension: -1 }, dif: [{ en: 2, texto: `${e} confirma despidos pese a la mediación.`, ind: { desempleo: 0.3, imagen: -1 } }] }, { t: "No intervenir", pista: "El gremio corta la ruta", ind: { tension: 3, imagen: -1 } }] }; } },
    { id: "lgIntendente", gen() { const i = genPersona(); return { titulo: `El intendente ${i} rompe con vos`, texto: `${i}, intendente de una ciudad importante, anuncia que arma su propio espacio y critica tu gestión. Se lleva concejales y dos legisladores.`,
      opciones: [{ t: "Ofrecerle obras para su ciudad", pista: "Lo recuperás; otros aprenden que funciona", ind: { caja: -4, legitimidad: 1 } }, { t: "Cortarle los fondos discrecionales", pista: "Disciplina; la ciudad lo va a sentir", ind: { caja: 2, imagen: -1, tension: 1 } }, { t: "Ignorarlo", pista: "Sin costo hoy", ind: { legitimidad: -1 } }] }; } },
    { id: "lgInundacion", gen() { const n = genNum(200, 3000, 50); return { titulo: `Desborde del río: ${n} evacuados`, texto: `Las lluvias desbordaron el río y hay barrios enteros bajo el agua. La oposición recuerda que la obra de defensa está paralizada.`,
      opciones: [{ t: "Emergencia hídrica y fondos propios", pista: "Presencia; la caja paga", ind: { caja: -6, imagen: 2 } }, { t: "Pedir ayuda a la Nación", pista: "Depende de tu relación con el presidente", fx: "pedirNacion" }, { t: "Que los municipios se arreglen", pista: "Ahorrás; te lo van a cobrar", ind: { imagen: -3, tension: 2 } }] }; } },
    { id: "lgDenuncia", gen() { const f = genPersona(), m = genMedio(); return { titulo: `${m.nombre} apunta contra tu ministro de Obras`, texto: `Según la denuncia, ${f} pagó certificados de obra por trabajos que no se hicieron. La Legislatura pide su interpelación.`,
      opciones: [{ t: `Echar a ${f}`, pista: "Cortás el escándalo", ind: { legitimidad: 1, imagen: 1 } }, { t: "Sostenerlo", pista: "Si aparecen pruebas, te salpica", dif: [{ en: 2, texto: `Aparecen pruebas contra ${f}.`, ind: { imagen: -4, legitimidad: -3 } }] }, { t: "Auditoría externa", pista: "Prolijo y lento", ind: { caja: -1, legitimidad: 1 } }] }; } },
    { id: "lgMinera", gen() { const e = genEmpresa("mineria"), u = genNum(200, 2000, 50); return { titulo: `${e} quiere explotar una mina en la provincia`, texto: `Promete US$ ${u} millones de inversión y regalías, pero las asambleas ambientales de la zona se oponen.`,
      opciones: [{ t: "Aprobar el proyecto", pista: "Regalías y empleo; protestas ambientales", ind: { caja: 6, desempleo: -0.3, tension: 2 } }, { t: "Consulta popular", pista: "Legitimidad; resultado incierto", ind: { legitimidad: 2 } }, { t: "Rechazarlo", pista: "Paz con los ambientalistas; sin regalías", ind: { imagen: 1 } }] }; } },
  ],
  intendente: [
    { id: "liBache", gen() { const b = genPick(["el centro", "la zona norte", "los barrios del sur", "la avenida principal", "el acceso a la ciudad"]); return { titulo: `Los vecinos de ${b} reclaman por los baches y la luz`, texto: `Un video de un auto cayendo en un pozo se hizo viral. La oposición en el Concejo pide un plan de emergencia vial.`,
      opciones: [{ t: "Plan de bacheo de emergencia", pista: "Se ve rápido; la caja paga", ind: { caja: -4, servicios: 2, imagen: 1 } }, { t: "Bacheo con una cuadrilla municipal más", pista: "Más lento, más barato", ind: { caja: -2, servicios: 1 } }, { t: "Esperar el presupuesto del año que viene", pista: "Te lo van a recordar", ind: { imagen: -2 } }] }; } },
    { id: "liBasura", gen() { const e = genEmpresa("servicios"); return { titulo: `Paro de recolectores: la basura se acumula`, texto: `Los trabajadores de ${e}, que tiene la concesión, no cobraron. La empresa dice que el municipio le debe tres meses.`,
      opciones: [{ t: "Pagar la deuda con la empresa", pista: "Se levanta el paro", ind: { caja: -5, servicios: 1 } }, { t: "Municipalizar la recolección", pista: "Control propio; más empleados", ind: { caja: -3, servicios: 2, tension: -1 } }, { t: "Intimar a la empresa a cumplir", pista: "La basura sigue unos días", ind: { servicios: -2, imagen: -1 } }] }; } },
    { id: "liComercio", gen() { const c = genPersona(); return { titulo: "La cámara de comercio pide bajar las tasas", texto: `${c}, presidente de la cámara, dice que cerraron 60 locales en el año y pide bajar la tasa de seguridad e higiene.`,
      opciones: [{ t: "Bajarla a los comercios chicos", pista: "Alivio; menos caja", ind: { caja: -3, desempleo: -0.1, imagen: 1 } }, { t: "Moratoria de deudas con el municipio", pista: "Entra algo de plata", ind: { caja: 2 } }, { t: "No tocar nada", pista: "La caja no se toca", ind: { imagen: -1 } }] }; } },
    { id: "liInseguridad", gen() { const b = genPick(["la zona de la estación", "los barrios del oeste", "el centro comercial", "la costanera"]); return { titulo: `Ola de robos en ${b}`, texto: "Los vecinos se organizan por WhatsApp y piden más presencia policial. La policía es provincial, pero te lo reclaman a vos.",
      opciones: [{ t: "Cámaras y guardia urbana municipal", pista: "Visible; cuesta", ind: { caja: -4, inseguridad: -1.5, imagen: 1 } }, { t: "Pedir más patrulleros al gobernador", pista: "Depende de tu relación", ind: { inseguridad: -0.5 } }, { t: "Iluminación y poda en las calles", pista: "Barato y útil", ind: { caja: -1, inseguridad: -0.7, servicios: 1 } }] }; } },
    { id: "liDenuncia", gen() { const f = genPersona(); return { titulo: `Denuncia contra tu secretario ${f}`, texto: `Un concejal opositor denuncia que ${f} cobraba coimas por habilitaciones comerciales.`,
      opciones: [{ t: "Apartarlo y abrir un sumario", pista: "Prolijo", ind: { legitimidad: 1 } }, { t: "Defenderlo", pista: "Riesgo si es cierto", dif: [{ en: 2, texto: `La Justicia imputa a ${f} por las coimas.`, ind: { imagen: -3, legitimidad: -2 } }] }, { t: "Ventanilla única digital de habilitaciones", pista: "Corta el problema de raíz", ind: { caja: -2, legitimidad: 1.5, servicios: 1 } }] }; } },
  ],
};

function capitalGen(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ---------- memoria ----------
function memoriaGen() { if (!S.memGen) S.memGen = { plantillas: {}, n: 0 }; if (!S.dilemasGen) S.dilemasGen = []; return S.memGen; }
function elegirPlantilla(lista) {
  const M = memoriaGen(), mes = S.mes || 1;
  const pos = lista.filter(p => (!p.cond || p.cond(S)) && !(M.plantillas[p.id] != null && mes - M.plantillas[p.id] < 10));
  if (!pos.length) return null;
  const tot = pos.reduce((a, p) => a + (p.peso || 1), 0);
  let r = R.rand() * tot;
  for (const p of pos) { r -= (p.peso || 1); if (r <= 0) return p; }
  return pos[0];
}
function registrarGen(scope, d) {
  memoriaGen();
  S.dilemasGen.push({ scope, d });
  if (S.dilemasGen.length > 40) S.dilemasGen.shift();
  const mazo = scope === "nac" ? DILEMAS : DILEMAS_LOCAL[scope];
  if (mazo && !mazo.find(x => x.id === d.id)) mazo.push(d);
}
function crearExpGenerado(scope) {
  const lista = scope === "nac" ? PLANTILLAS_NAC : (PLANTILLAS_LOCAL[scope] || []);
  const P = elegirPlantilla(lista); if (!P) return null;
  const M = memoriaGen();
  const base = P.gen();
  const d = { ...base, id: `gen_${P.id}_${++M.n}`, peso: 0, cond: () => false, generado: true, plantilla: P.id };
  // limpiar efectos nulos
  for (const o of d.opciones) for (const k in o.ind || {}) o.ind[k] = Math.round(o.ind[k] * 100) / 100;
  M.plantillas[P.id] = S.mes || 1;
  registrarGen(scope, d);
  return d;
}
// cuántas veces salió cada expediente fijo
function vecesVisto(hist, id) { let n = 0; for (const x of hist || []) if (x === id) n++; return n; }

// ---------- enganche con el despacho presidencial ----------
generarExpedientes = (orig => function () {
  memoriaGen();
  // los expedientes fijos que ya salieron pesan menos cada vez
  const viejos = [];
  for (const d of DILEMAS) { const n = vecesVisto(S.historialExp, d.id); if (n && d.peso > 0) { viejos.push([d, d.peso]); d.peso = d.peso / (1 + 1.5 * n); } }
  try { orig.apply(this, arguments); } finally { for (const [d, p] of viejos) d.peso = p; }
  if (!S.expedientes || !S.expedientes.length) return;
  const primero = S.expedientes[0], dPrim = DILEMAS.find(x => x.id === primero.id);
  const repetido = dPrim && vecesVisto(S.historialExp, dPrim.id) >= 2;
  // los que responden a la situación (tienen condición) o vienen forzados con mucho peso no se reemplazan
  const fijo = dPrim && (dPrim.crisis || dPrim.unico || dPrim.peso >= 5 || (dPrim.cond && !repetido));
  if (!fijo && (repetido || R.rand() < 0.6)) {
    const g = crearExpGenerado("nac");
    if (g) { S.expedientes[0] = { id: g.id, resuelto: false }; S.historialExp.push(g.id); }
  }
})(generarExpedientes);

generarExpLocal = (orig => function () {
  memoriaGen();
  orig.apply(this, arguments);
  const scope = S.cfg && S.cfg.objetivo;
  if (!PLANTILLAS_LOCAL[scope] || !S.expedientesLocal || !S.expedientesLocal.length) return;
  const primero = S.expedientesLocal[0];
  if (vecesVisto(S.historialLocal, primero.id) >= 2 || R.rand() < 0.45) {
    const g = crearExpGenerado(scope);
    if (g) { S.expedientesLocal[0] = { id: g.id, resuelto: false }; S.historialLocal.push(g.id); }
  }
})(generarExpLocal);

// eventos del mes: los que salieron hace poco pesan menos
elegirEvento = (orig => function () {
  if (!S.memEvGob) S.memEvGob = [];
  const viejos = [];
  for (const e of EVENTOS_GOB) { const n = S.memEvGob.filter(x => x === e.id).length; if (n) { viejos.push([e, e.peso]); e.peso = e.peso / (1 + 2 * n); } }
  let ev;
  try { ev = orig.apply(this, arguments); } finally { for (const [e, p] of viejos) e.peso = p; }
  if (ev) { S.memEvGob.push(ev.id); if (S.memEvGob.length > 8) S.memEvGob.shift(); }
  return ev;
})(elegirEvento);

// partidas guardadas: los expedientes generados vuelven a sus mazos
cargar = (orig => function () {
  const ok = orig.apply(this, arguments);
  if (ok && S && S.dilemasGen) for (const { scope, d } of S.dilemasGen) {
    const mazo = scope === "nac" ? DILEMAS : (DILEMAS_LOCAL[scope] || null);
    if (mazo && !mazo.find(x => x.id === d.id)) mazo.push({ ...d, cond: () => false });
  }
  return ok;
})(cargar);
