// =============================================================
//  VALDORA - El mundo: petróleo, oro, granos y tasas internacionales
//  que fluctúan; crisis internacionales y nacionales que llegan al
//  despacho como expedientes. Países, bloques y organismos reales
//  (ONU, FMI, Mercosur), con nombres y relaciones según la época.
// =============================================================

const MUNDO_BASE = {
  hoy:    { petroleo: 72, oro: 3200, soja: 400, tasa: 4.25, oroTon: 61.7, exportadorEnergia: true },
  "1983": { petroleo: 29, oro: 420,  soja: 280, tasa: 9.5,  oroTon: 137,  exportadorEnergia: false },
  "1989": { petroleo: 18, oro: 380,  soja: 250, tasa: 9,    oroTon: 137,  exportadorEnergia: false },
  "2001": { petroleo: 20, oro: 280,  soja: 170, tasa: 2,    oroTon: 0.9,  exportadorEnergia: true },
  "2015": { petroleo: 45, oro: 1100, soja: 330, tasa: 0.5,  oroTon: 61.7, exportadorEnergia: false },
};
const OZ_POR_TON = 32150.7;

// países, bloques y organismos reales. Los nombres, los miembros y la
// relación de arranque cambian según la época de la partida.
const EU_MIEMBROS = {
  "1983": ["Alemania Occidental", "Francia", "Italia", "Países Bajos", "Bélgica", "Luxemburgo", "Reino Unido", "Irlanda", "Dinamarca", "Grecia"],
  "1989": ["Alemania Occidental", "Francia", "Italia", "España", "Países Bajos", "Bélgica", "Luxemburgo", "Reino Unido", "Irlanda", "Dinamarca", "Grecia", "Portugal"],
  "2001": ["Alemania", "Francia", "Italia", "España", "Países Bajos", "Bélgica", "Luxemburgo", "Reino Unido", "Irlanda", "Dinamarca", "Grecia", "Portugal", "Austria", "Suecia", "Finlandia"],
  "2015": ["Alemania", "Francia", "Italia", "España", "Países Bajos", "Bélgica", "Luxemburgo", "Reino Unido", "Irlanda", "Dinamarca", "Grecia", "Portugal", "Austria", "Suecia", "Finlandia", "Polonia", "República Checa", "Eslovaquia", "Hungría", "Eslovenia", "Estonia", "Letonia", "Lituania", "Malta", "Chipre", "Rumania", "Bulgaria", "Croacia"],
  hoy:    ["Alemania", "Francia", "Italia", "España", "Países Bajos", "Bélgica", "Luxemburgo", "Irlanda", "Dinamarca", "Grecia", "Portugal", "Austria", "Suecia", "Finlandia", "Polonia", "República Checa", "Eslovaquia", "Hungría", "Eslovenia", "Estonia", "Letonia", "Lituania", "Malta", "Chipre", "Rumania", "Bulgaria", "Croacia"],
};
const PAISES = [
  { id: "norte", nombre: "Estados Unidos", bloque: "Occidente", capital: "Washington",
    desc: "Primera potencia militar y financiera. Tiene el voto decisivo en el FMI y su Reserva Federal fija la tasa del mundo." },
  { id: "este", nombre: "China", bloque: "Oriente", capital: "Pekín",
    desc: "Fábrica del mundo y principal comprador de soja y carne. Ofrece swaps, represas y trenes.",
    descEra: { "1983": "Recién abierta al mundo. Compra granos y busca socios fuera de la órbita soviética.", "1989": "Reformas de mercado y represión en Tiananmén. Compra granos y aceites." } },
  { id: "union", nombre: "Unión Europea", nombreEra: { "1983": "Comunidad Económica Europea", "1989": "Comunidad Económica Europea" }, bloque: "Occidente", capital: "Bruselas",
    miembrosEra: EU_MIEMBROS,
    desc: "Mercado grande y exigente en normas ambientales y sanitarias. Negocia el acuerdo con el Mercosur desde 1999.",
    descEra: { "1983": "Sancionó a la Argentina durante la guerra de Malvinas. Gran comprador de carne con cuotas.", "1989": "Mercado grande que protege a su campo con subsidios." } },
  { id: "brasilia", nombre: "Brasil", bloque: "Región", capital: "Brasilia",
    desc: "El gran vecino y socio del Mercosur. Primer destino de las exportaciones industriales: lo que le pasa, te pasa.",
    descEra: { "1983": "Vecino y rival histórico. Ambos países salen de dictaduras y empiezan a integrarse.", "1989": "Socio del programa de integración que dará origen al Mercosur." } },
  { id: "eurasia", nombre: "Rusia", nombreEra: { "1983": "Unión Soviética", "1989": "Unión Soviética" }, bloque: "Oriente", capital: "Moscú",
    desc: "Potencia energética y nuclear, en guerra con Ucrania y bajo sanciones de Occidente. Vende fertilizantes, gas y la vacuna que supo comprar la Argentina.",
    descEra: { "1983": "Superpotencia del bloque comunista. Primer comprador de granos argentinos desde el embargo de 1980.", "1989": "Superpotencia en reforma (perestroika). Sigue comprando granos.", "2001": "Se recupera de su propia crisis de 1998. Exporta energía y armas.", "2015": "Sancionada por Occidente tras anexar Crimea. Busca socios en América del Sur." } },
  { id: "golfo", nombre: "Países del Golfo", bloque: "Otros",
    miembros: ["Arabia Saudita", "Emiratos Árabes Unidos", "Qatar", "Kuwait", "Baréin", "Omán"],
    desc: "Monarquías petroleras del Golfo Pérsico con fondos soberanos que buscan dónde invertir." },
  { id: "andes", nombre: "Chile", bloque: "Región", capital: "Santiago",
    desc: "Vecino del oeste: cobre, litio, gas y la salida al Pacífico por los corredores bioceánicos.",
    descEra: { "1983": "Gobernado por Pinochet. El conflicto por el canal de Beagle casi termina en guerra en 1978; el Papa media.", "1989": "Vuelve a la democracia. Quedan pendientes los límites de los Hielos Continentales." } },
  { id: "reinoUnido", nombre: "Reino Unido", bloque: "Occidente", capital: "Londres",
    desc: "Ocupa las Islas Malvinas, Georgias y Sandwich del Sur. Cualquier acercamiento pasa por el reclamo de soberanía.",
    descEra: { "1983": "Ganó la guerra de Malvinas hace un año. No hay relaciones diplomáticas.", "1989": "Sin relaciones diplomáticas desde 1982; se negocia retomarlas con el \"paraguas\" de soberanía." } },
  { id: "uruguay", nombre: "Uruguay", bloque: "Región", capital: "Montevideo",
    desc: "Vecino y socio del Mercosur. Comparten el Río de la Plata, el río Uruguay y una frontera muy transitada.",
    descEra: { "1983": "Vecino que todavía vive bajo dictadura. Comparten el Río de la Plata y el río Uruguay.", "1989": "Vecino democrático. Comparten el Río de la Plata y la represa de Salto Grande." } },
  { id: "paraguay", nombre: "Paraguay", bloque: "Región", capital: "Asunción",
    desc: "Socio del Mercosur y de la represa de Yacyretá. Por la hidrovía sale buena parte de su comercio.",
    descEra: { "1983": "Gobernado por Stroessner. Socio de la represa de Yacyretá, todavía en obra.", "1989": "Acaba de caer Stroessner. Socio de la represa de Yacyretá, todavía en obra." } },
  { id: "bolivia", nombre: "Bolivia", bloque: "Región", capital: "La Paz",
    desc: "Vecino del norte y vértice del triángulo del litio con Chile y la Argentina. Fue proveedor clave de gas." },
  { id: "venezuela", nombre: "Venezuela", bloque: "Región", capital: "Caracas",
    desc: "Potencia petrolera del Caribe. Su crisis empujó a millones a emigrar, muchos hacia la Argentina.",
    descEra: { "1983": "Democracia petrolera. Apoyó a la Argentina en Malvinas.", "1989": "Democracia petrolera sacudida por el Caracazo.", "2001": "Gobierno de Chávez. Ofrece petróleo y compra de bonos." } },
  { id: "europaEste", nombre: "Europa del Este", bloque: "Otros",
    miembrosEra: {
      "1983": ["Polonia", "Alemania Oriental", "Checoslovaquia", "Hungría", "Rumania", "Bulgaria"],
      "1989": ["Polonia", "Alemania Oriental", "Checoslovaquia", "Hungría", "Rumania", "Bulgaria"],
      "2001": ["Polonia", "Ucrania", "República Checa", "Eslovaquia", "Hungría", "Rumania", "Bulgaria", "Moldavia", "Bielorrusia", "Estonia", "Letonia", "Lituania"],
      "2015": ["Polonia", "Ucrania", "República Checa", "Eslovaquia", "Hungría", "Rumania", "Bulgaria", "Moldavia", "Bielorrusia", "Estonia", "Letonia", "Lituania"],
      hoy:    ["Polonia", "Ucrania", "República Checa", "Eslovaquia", "Hungría", "Rumania", "Bulgaria", "Moldavia", "Bielorrusia", "Estonia", "Letonia", "Lituania"] },
    desc: "Mesa de la Cancillería para los países entre Alemania y Rusia: Ucrania en guerra, Polonia en pleno crecimiento, comunidades de inmigrantes en Misiones y el sur.",
    descEra: { "1983": "Los países del Pacto de Varsovia, bajo la órbita soviética. Compran granos y carne con acuerdos de trueque.", "1989": "Cae el Muro de Berlín y estos países salen de la órbita soviética." } },
  { id: "india", nombre: "India", bloque: "Otros", capital: "Nueva Delhi",
    desc: "El país más poblado del mundo. Gran comprador de aceite de soja y socio en litio y energía nuclear." },
  { id: "japon", nombre: "Japón", bloque: "Occidente", capital: "Tokio",
    desc: "Tercera economía del mundo. Invierte en autos, pesca y minería, y presta a tasas bajas." },
  { id: "israel", nombre: "Israel", bloque: "Otros", capital: "Jerusalén",
    desc: "Socio en tecnología, agua y defensa. Los atentados a la Embajada (1992) y a la AMIA (1994) siguen marcando la relación.",
    descEra: { "1983": "Proveedor de armamento de las Fuerzas Armadas.", "1989": "Proveedor de armamento y socio comercial menor." } },
];
// relación de arranque por época (-100 a 100)
const REL_ERA = {
  hoy:    { norte: 10, este: 5, union: 10, brasilia: 25, eurasia: 0, golfo: 5, andes: 20, reinoUnido: -15, uruguay: 30, paraguay: 25, bolivia: 15, venezuela: -10, europaEste: 5, india: 10, japon: 15, israel: 10 },
  "1983": { norte: -10, este: 10, union: -5, brasilia: 15, eurasia: 20, golfo: 0, andes: -25, reinoUnido: -70, uruguay: 20, paraguay: 10, bolivia: 10, venezuela: 25, europaEste: 10, india: 5, japon: 10, israel: 0 },
  "1989": { norte: 5, este: 10, union: 10, brasilia: 30, eurasia: 15, golfo: 0, andes: 5, reinoUnido: -50, uruguay: 25, paraguay: 15, bolivia: 10, venezuela: 15, europaEste: 5, india: 5, japon: 15, israel: 5 },
  "2001": { norte: 25, este: 10, union: 15, brasilia: 15, eurasia: 5, golfo: 0, andes: 20, reinoUnido: -5, uruguay: 20, paraguay: 15, bolivia: 15, venezuela: 10, europaEste: 5, india: 5, japon: 15, israel: 10 },
  "2015": { norte: -5, este: 25, union: 5, brasilia: 25, eurasia: 20, golfo: 5, andes: 15, reinoUnido: -30, uruguay: 15, paraguay: 10, bolivia: 25, venezuela: 30, europaEste: 0, india: 5, japon: 10, israel: -10 },
};
function eraMundo() { return (typeof S !== "undefined" && S && S.cfg && S.cfg.era) || "hoy"; }
PAISES.forEach(p => {
  const nom = p.nombre, desc = p.desc;
  Object.defineProperty(p, "nombre", { get() { return (this.nombreEra && this.nombreEra[eraMundo()]) || nom; }, enumerable: true });
  Object.defineProperty(p, "desc", { get() { return (this.descEra && this.descEra[eraMundo()]) || desc; }, enumerable: true });
  if (p.miembrosEra) Object.defineProperty(p, "miembros", { get() { return this.miembrosEra[eraMundo()] || this.miembrosEra.hoy; }, enumerable: true });
});
const ONF = { corto: "ONU", nombre: "Organización de las Naciones Unidas", consejo: "Consejo de Seguridad" };

function mundoBaseEra() { return MUNDO_BASE[(S && S.cfg && S.cfg.era) || "hoy"] || MUNDO_BASE.hoy; }
function mundo() {
  if (S.mundo) { const base = REL_ERA[eraMundo()] || REL_ERA.hoy; for (const k in base) if (!(k in S.mundo.rel)) S.mundo.rel[k] = base[k]; return S.mundo; }
  const b = mundoBaseEra();
  S.mundo = {
    petroleo: b.petroleo, oro: b.oro, soja: b.soja, tasa: b.tasa, oroTon: b.oroTon,
    base: { petroleo: b.petroleo, oro: b.oro, soja: b.soja, tasa: b.tasa },
    prev: { petroleo: b.petroleo, oro: b.oro, soja: b.soja, tasa: b.tasa },
    shock: { petroleo: 1, oro: 1, soja: 1, tasa: 0 },
    crisis: [], historialCrisis: [], ultimaCrisis: 0,
    rel: Object.assign({}, REL_ERA[eraMundo()] || REL_ERA.hoy),
    acuerdos: [], secretos: [], prestamos: [],
    onf: { consejo: false, candidatura: null, votos: [], cascos: 0, prestigio: 50 },
    efMes: {},
  };
  return S.mundo;
}
function relPais(id) { const M = mundo(); if (id === "norte" && S.actoresRel && "norte" in S.actoresRel) return (S.actoresRel.norte - 50) * 2; return M.rel[id] || 0; }
function moverPais(id, d) {
  const M = mundo();
  if (id === "norte" && typeof moverActor === "function" && S.actoresRel && "norte" in S.actoresRel) moverActor("norte", d / 2);
  M.rel[id] = R.clamp((M.rel[id] || 0) + d, -100, 100);
}
function nombrePais(id) { const p = PAISES.find(x => x.id === id); return p ? p.nombre : id; }

// ---------- Crisis ----------
// shock: multiplicadores de precios mientras dura · mes: efecto mensual en indicadores
// dilema: expediente que llega al despacho cuando arranca
const CRISIS = [
  { id: "guerraEste", tipo: "internacional", titulo: "Rusia lanza una nueva ofensiva en Ucrania", dur: [8, 20], peso: 1, eras: ["hoy"],
    texto: "Rusia lanza una ofensiva de gran escala sobre Ucrania. Se disparan el petróleo, el gas y los granos; Estados Unidos y la Unión Europea preparan nuevas sanciones y Polonia pide refuerzos a la OTAN.",
    shock: { petroleo: 1.28, soja: 1.18, oro: 1.07, tasa: 0.3 }, mes: { inflacion: 0.15 },
    opciones: [
      { t: "Condenar la invasión y sumarse a las sanciones", pista: "Occidente lo valora; perdés fertilizantes rusos y un comprador", ind: { reservas: -300, legitimidad: 1 }, paises: { norte: 15, union: 15, europaEste: 12, eurasia: -40 } },
      { t: "Condenar en la ONU, sin sanciones", pista: "La posición tradicional", ind: { legitimidad: 1 }, paises: { norte: 3, union: 5, europaEste: 4, eurasia: -10 } },
      { t: "Neutralidad: seguir comerciando con todos", pista: "Ganás mercados; Washington toma nota", ind: { reservas: 500 }, paises: { norte: -15, union: -10, europaEste: -12, eurasia: 20 } },
    ] },
  { id: "golfo", tipo: "internacional", titulo: "Escalada militar en el Golfo Pérsico", dur: [3, 10], peso: 1,
    texto: "Ataques cruzados entre Irán e Israel, con buques de Estados Unidos en la zona, amenazan el estrecho de Ormuz, por donde pasa un quinto del petróleo mundial. Los mercados huyen al oro.",
    shock: { petroleo: 1.35, oro: 1.1, tasa: 0.25 }, mes: { inflacion: 0.1 },
    opciones: [
      { t: "Evacuar a los argentinos de la zona", pista: "Operativo costoso, buena imagen", ind: { reservas: -150, imagen: 2 } },
      { t: "Ofrecer mediación en la ONU", pista: "Prestigio internacional si sale bien", ind: { legitimidad: 1 }, onf: 6, paises: { golfo: 10 } },
      { t: "Alinearse con Estados Unidos e Israel", pista: "Washington lo agradece; riesgo de represalias (la Argentina ya sufrió dos atentados)", paises: { norte: 12, israel: 10, golfo: -10 }, ind: { inseguridad: 2 } },
    ] },
  { id: "guerraComercial", tipo: "internacional", titulo: "Guerra comercial entre Estados Unidos y China", dur: [6, 18], peso: 1.1, eras: ["hoy", "2015"],
    texto: "Estados Unidos pone aranceles del 60% a todo lo que viene de China, que responde dejando de comprarle soja. Washington y Pekín te piden definiciones.",
    shock: { soja: 1.08, tasa: 0.2 }, mes: { crecimiento: -0.05 },
    opciones: [
      { t: "Vender más soja y carne a China", pista: "Entran dólares; Washington se enoja", ind: { reservas: 900 }, paises: { este: 15, norte: -12 } },
      { t: "Aranceles a las importaciones chinas", pista: "La industria festeja, Washington también; Pekín retalia", ind: { inflacion: 0.2 }, grp: { empresarios: 0.1 }, paises: { norte: 12, este: -20 } },
      { t: "Equidistancia: negociar con los dos", pista: "Nadie te premia, nadie te castiga", ind: { legitimidad: 1 } },
    ] },
  { id: "pandemia", tipo: "internacional", titulo: "Nueva pandemia respiratoria", dur: [5, 10], peso: 0.55, unico: true,
    texto: "La Organización Mundial de la Salud declara la pandemia por un virus respiratorio nuevo. Los hospitales del AMBA empiezan a llenarse y el ministerio de Salud pide decisiones ya.",
    shock: { petroleo: 0.7, soja: 0.95, oro: 1.12, tasa: -0.5 }, mes: { crecimiento: -0.35, tension: 0.8 },
    opciones: [
      { t: "Cuarentena estricta nacional", pista: "Salva vidas al principio; la economía se hunde", ind: { crecimiento: -3, desempleo: 1.5, deficit: 1.5, imagen: 6, tension: -4 }, dif: [{ en: 2, texto: "La cuarentena larga cansa: crece el malestar y la economía no repunta.", ind: { imagen: -8, tension: 8 } }] },
      { t: "Restricciones focalizadas y testeo", pista: "Equilibrio; exige un ministerio de Salud con presupuesto", ind: { crecimiento: -1.2, deficit: 0.8, imagen: 2 }, salud: true },
      { t: "Sin restricciones: la economía no para", pista: "Hospitales colapsados, imagen en riesgo", ind: { crecimiento: -0.4, imagen: -9, legitimidad: -4, tension: 4 } },
    ] },
  { id: "devalBrasilia", tipo: "regional", titulo: "Devaluación brusca en Brasil", dur: [3, 8], peso: 1,
    texto: "El real brasileño cae 30% en una semana. Sus autos y textiles llegan más baratos y tus exportaciones industriales se frenan.",
    shock: {}, mes: { crecimiento: -0.12, reservas: -120 },
    opciones: [
      { t: "Licencias de importación para proteger la industria", pista: "La UIA aplaude; Brasil protesta en el Mercosur", grp: { empresarios: 0.15 }, ind: { inflacion: 0.2 }, paises: { brasilia: -15 } },
      { t: "Acompañar con el tipo de cambio", pista: "Devaluás para no perder competitividad", eco: { salto: 8 } },
      { t: "Negociar cupos en el Mercosur", pista: "Lento pero sin pelea", paises: { brasilia: 8 }, ind: { crecimiento: -0.2 } },
    ] },
  { id: "tasasNorte", tipo: "internacional", titulo: "La Reserva Federal sube fuerte las tasas", dur: [6, 14], peso: 0.9,
    texto: "La Reserva Federal de Estados Unidos sube la tasa para frenar su inflación. El dólar se fortalece en el mundo y los capitales salen de los emergentes.",
    shock: { tasa: 1.4, oro: 0.95, soja: 0.94 }, mes: {} },
  { id: "contagio", tipo: "internacional", titulo: "Contagio financiero en los emergentes", dur: [2, 6], peso: 0.7,
    texto: "El default de un país emergente grande dispara la venta de bonos de toda la región. Tu riesgo país salta sin que hayas hecho nada.",
    shock: { tasa: 0.8, oro: 1.05 }, mes: { reservas: -350 } },
  { id: "alimentos", tipo: "internacional", titulo: "Crisis alimentaria mundial", dur: [4, 10], peso: 0.7,
    texto: "Malas cosechas en el hemisferio norte disparan los precios de los granos. Exportar es un gran negocio, pero la comida sube en las góndolas.",
    shock: { soja: 1.3 }, mes: { inflacion: 0.2 },
    opciones: [
      { t: "Subir las retenciones mientras dure", pista: "Recaudás y desacoplás precios; el campo se enoja", ind: { deficit: -0.4, inflacion: -0.2 }, act: { campo: -15 }, grp: { campo: -0.3 } },
      { t: "Cupos de exportación de trigo y maíz", pista: "Baja el pan; los productores pierden", ind: { inflacion: -0.3, reservas: -400 }, act: { campo: -10 } },
      { t: "Dejar que el mercado funcione", pista: "Entran dólares; sube la canasta", ind: { reservas: 800, pobreza: 1 } },
    ] },
  { id: "golpeVecino", tipo: "regional", titulo: "Golpe de Estado en un país vecino", dur: [3, 8], peso: 0.6,
    texto: "Militares y policías amotinados derrocan al presidente de Bolivia. Miles cruzan la frontera por La Quiaca y el Mercosur convoca a una cumbre de urgencia.",
    shock: {}, mes: {},
    opciones: [
      { t: "No reconocer al gobierno de facto y pedir sanciones en la OEA y la ONU", pista: "Coherencia democrática", ind: { legitimidad: 3 }, paises: { bolivia: -10, venezuela: 5 }, onf: 4 },
      { t: "Reconocer a las nuevas autoridades", pista: "Pragmatismo; críticas internas", ind: { legitimidad: -4 }, paises: { bolivia: 10, norte: 3 } },
      { t: "Ofrecer asilo al presidente depuesto", pista: "Gesto fuerte; tensión diplomática", ind: { imagen: 2 }, paises: { bolivia: -20 } },
    ] },
  { id: "refugiados", tipo: "regional", titulo: "Éxodo masivo desde Venezuela", dur: [6, 14], peso: 0.6, eras: ["hoy", "2015"],
    texto: "El colapso económico de Venezuela empuja a cientos de miles a emigrar. Llegan por la frontera norte y por Ezeiza, muchos con títulos universitarios.",
    shock: {}, mes: {},
    opciones: [
      { t: "Regularización amplia y permisos de trabajo", pista: "Mano de obra calificada; costos sociales al principio", ind: { crecimiento: 0.2, deficit: 0.1, legitimidad: 1 } },
      { t: "Visas humanitarias con cupo", pista: "Equilibrio", ind: { legitimidad: 1 } },
      { t: "Cerrar la frontera", pista: "Popular en algunos sectores; críticas de la ONU", paises: { venezuela: -10 }, ind: { imagen: 1, legitimidad: -2 }, onf: -5 },
    ] },
  { id: "olaPolar", tipo: "nacional", titulo: "Ola polar y falta de gas", dur: [2, 3], peso: 0.8, cond: () => true,
    texto: "El invierno más frío en décadas dispara el consumo. No alcanza el gas: hay que elegir entre importar a precio récord o cortar a las industrias.",
    shock: {}, mes: {},
    opciones: [
      { t: "Importar barcos de gas licuado", pista: "Se van reservas", ind: { reservas: -1400, deficit: 0.2 } },
      { t: "Cortar el gas a las industrias", pista: "Hogares calefaccionados; fábricas paradas", ind: { crecimiento: -0.6 }, act: { industria: -12 } },
      { t: "Pedir gas a Bolivia y Chile", pista: "Depende de la relación", paises: { bolivia: -3, andes: -3 }, ind: { reservas: -500 } },
    ] },
  { id: "sequia", tipo: "nacional", titulo: "Sequía histórica en la zona núcleo", dur: [6, 9], peso: 0.8,
    texto: "La peor sequía en 60 años destruye media cosecha de soja y maíz. Faltarán miles de millones de dólares de exportaciones.",
    shock: {}, mes: { reservas: -600, crecimiento: -0.15 },
    opciones: [
      { t: "Emergencia agropecuaria: prórrogas y créditos", pista: "El campo lo valora; cuesta déficit", ind: { deficit: 0.3 }, act: { campo: 12 } },
      { t: "Bajar retenciones para que se venda lo que hay", pista: "Entran dólares antes, se pierde recaudación", ind: { reservas: 800, deficit: 0.4 }, act: { campo: 15 } },
      { t: "Esperar la próxima campaña", pista: "Sin costo fiscal", act: { campo: -6 } },
    ] },
  { id: "ciberataque", tipo: "nacional", titulo: "Ciberataque a organismos públicos", dur: [1, 2], peso: 0.5,
    texto: "Un grupo de hackers cifra los sistemas de la agencia de recaudación y del registro de personas y pide un rescate en criptomonedas.",
    shock: {}, mes: {},
    opciones: [
      { t: "No pagar y restaurar desde cero", pista: "Semanas sin sistemas; dignidad", ind: { deficit: 0.15, imagen: -1 } },
      { t: "Pagar el rescate en secreto", pista: "Rápido; si se sabe, escándalo", ind: { reservas: -40 }, riesgo: 8 },
      { t: "Pedir ayuda al FBI y a Estados Unidos", pista: "Eficaz; acceso a datos sensibles", paises: { norte: 6 }, riesgo: 3 },
    ] },
  { id: "cascos", tipo: "internacional", titulo: "La ONU pide cascos azules", dur: [12, 24], peso: 0.5,
    texto: "El Consejo de Seguridad aprueba una misión de paz en la República Centroafricana y le pide a la Argentina un batallón y un hospital reubicable.",
    shock: {}, mes: {},
    opciones: [
      { t: "Enviar el batallón y el hospital", pista: "Prestigio internacional; cuesta presupuesto de Defensa", ind: { deficit: 0.05, legitimidad: 1 }, onf: 10, cascos: 600 },
      { t: "Enviar solo el hospital", pista: "Aporte humanitario", onf: 5, cascos: 80 },
      { t: "Declinar", pista: "Sin costo", onf: -3 },
    ] },
];

// los expedientes de crisis viven en DILEMAS, pero no salen al azar: los dispara la crisis
CRISIS.forEach(c => { if (c.opciones && typeof DILEMAS !== "undefined" && !DILEMAS.find(d => d.id === "cr_" + c.id)) DILEMAS.push({ id: "cr_" + c.id, titulo: c.titulo, texto: c.texto, peso: 0, cond: () => false, opciones: c.opciones, crisis: true }); });

function crisisActivas() { return mundo().crisis.filter(c => c.hasta >= (S.mes || 1)); }
function iniciarCrisis(id, eventos) {
  const M = mundo(), C = CRISIS.find(x => x.id === id); if (!C) return;
  const dur = C.dur[0] + Math.floor(R.rand() * (C.dur[1] - C.dur[0] + 1));
  M.crisis.push({ id, desde: S.mes || 1, hasta: (S.mes || 1) + dur });
  M.historialCrisis.push(id); M.ultimaCrisis = S.mes || 1;
  if (C.opciones) (M.colaExp = M.colaExp || []).push("cr_" + id); // entra al despacho al empezar el mes
  const txt = `${C.texto}${C.opciones ? " El expediente está en tu despacho." : ""}`;
  log(`${C.titulo}. ${C.texto}`, "malo");
  if (typeof titular === "function") titular(R.pick(["Diario El Faro", "La Posta", "Canal Federal Noticias", "Página Sur"]), C.titulo);
  if (eventos) eventos.push({ titulo: (C.tipo === "nacional" ? "Emergencia nacional: " : "Crisis internacional: ") + C.titulo, texto: txt, tipo: "malo" });
}
function sortearCrisis(eventos) {
  const M = mundo(), mes = S.mes || 1;
  if (mes < 3 || crisisActivas().length >= 2 || mes - M.ultimaCrisis < 3) return;
  if (R.rand() > 0.17) return;
  const invierno = [6, 7, 8].includes(((mes - 1 + 11) % 12) + 1);
  const posibles = CRISIS.filter(c => !crisisActivas().some(a => a.id === c.id) && !(c.unico && M.historialCrisis.includes(c.id)) && (c.id !== "olaPolar" || invierno) && (!c.eras || c.eras.includes(eraMundo())) && M.historialCrisis.slice(-3).indexOf(c.id) < 0);
  const tot = posibles.reduce((a, c) => a + c.peso, 0);
  let r = R.rand() * tot;
  for (const c of posibles) { r -= c.peso; if (r <= 0) { iniciarCrisis(c.id, eventos); return; } }
}

// ---------- Precios internacionales ----------
function pasoMundo(eventos) {
  const M = mundo(), B = M.base;
  M.prev = { petroleo: M.petroleo, oro: M.oro, soja: M.soja, tasa: M.tasa };
  const sh = { petroleo: 1, oro: 1, soja: 1, tasa: 0 };
  for (const a of crisisActivas()) { const C = CRISIS.find(x => x.id === a.id); if (!C) continue; for (const k in C.shock) { if (k === "tasa") sh.tasa += C.shock[k]; else sh[k] *= C.shock[k]; } }
  M.shock = sh;
  const paso = (v, base, s, sig) => Math.max(base * 0.3, v * Math.exp(R.gauss() * sig + 0.18 * Math.log(base * s / v)));
  const V = typeof vientoFactor === "function" ? vientoFactor() : { soja: 1, petroleo: 1 }; // superciclos de varios años
  M.petroleo = paso(M.petroleo, B.petroleo, sh.petroleo * V.petroleo, 0.065);
  M.oro = paso(M.oro, B.oro * (1 + 0.004 * ((S.mes || 1) - 1)), sh.oro, 0.035); // el oro tiende a subir de a poco
  M.soja = paso(M.soja, B.soja, sh.soja * V.soja, 0.05);
  M.tasa = R.clamp(M.tasa + R.gauss() * 0.12 + 0.2 * (B.tasa + sh.tasa - M.tasa), 0, 20);
  sortearCrisis(eventos);
}
// efectos de los precios internacionales sobre la economía (se suman a los objetivos del mes)
EXTRA_ECO.push(() => {
  if (!S || S.fase !== "gobierno" || !S.mundo) return {};
  const M = S.mundo, B = M.base, eb = mundoBaseEra(), K = S.escalaRes || 1;
  const dPet = M.petroleo / B.petroleo - 1, dSoja = M.soja / B.soja - 1, dTasa = M.tasa - B.tasa;
  const valOro = M.oroTon * OZ_POR_TON * (M.oro - M.prev.oro) / 1e6; // revaluación de las reservas en oro (US$ M)
  const ef = {
    inflacion: (M.petroleo / M.prev.petroleo - 1) * 1.6 + Math.max(0, dSoja) * 0.25,
    crecimiento: dSoja * 1.2 - dTasa * 0.25 + (eb.exportadorEnergia ? dPet * 0.6 : -dPet * 0.8),
    reservas: (eb.exportadorEnergia ? dPet * 900 : -dPet * 700) + dSoja * 2200 - dTasa * 250 + valOro / K,
    deficit: -dSoja * 0.35 + dTasa * 0.08,
  };
  for (const a of crisisActivas()) { const C = CRISIS.find(x => x.id === a.id); if (C && C.mes) for (const k in C.mes) ef[k] = (ef[k] || 0) + C.mes[k] * (k === "reservas" ? 1 : 3); }
  M.efMes = ef;
  return ef;
});

// opciones de los expedientes de crisis: efectos propios del mundo
resolverExpediente = (orig => function (idx, op) {
  const exp = S.expedientes && S.expedientes[idx];
  const r = orig(idx, op);
  if (exp && exp.id && exp.id.startsWith("cr_")) {
    const C = CRISIS.find(c => "cr_" + c.id === exp.id), o = C && C.opciones[op];
    if (o) {
      if (o.paises) for (const k in o.paises) moverPais(k, o.paises[k]);
      if (o.onf) mundo().onf.prestigio = R.clamp(mundo().onf.prestigio + o.onf, 0, 100);
      if (o.cascos) mundo().onf.cascos += o.cascos;
      if (o.eco && typeof devaluar === "function" && o.eco.salto) devaluar(o.eco.salto, true);
      if (o.salud && typeof ministerio === "function") { const m = ministerio("salud"); if (m && S.presupuesto.salud < 0) aplicarEfectos({ imagen: -3 }); }
    }
  }
  return r;
})(resolverExpediente);

function pesosRelacion(v) { return v > 50 ? "aliado" : v > 20 ? "buena" : v > -20 ? "normal" : v > -50 ? "fría" : "hostil"; }
