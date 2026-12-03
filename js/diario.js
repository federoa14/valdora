// =============================================================
//  VALDORA - El diario del mes (Departamento de Narrativa).
//  Al cerrar cada mes de gestión (presidente, gobernador,
//  intendente o legislador) sale una tapa de diario con:
//   - el título principal, según el indicador que más se movió
//   - los titulares que publicó la prensa durante el mes
//   - una columna de color (chimentos, clima, fútbol), ficticia.
//  Se carga después de todos los módulos que envuelven el turno.
// =============================================================

// Cómo lee la prensa cada indicador. sube/baja: titular según hacia dónde se movió.
// malo: true si que suba es una mala noticia. umbral: cambio mínimo para ser tapa.
const DIARIO_IND = {
  inflacion:   { umbral: 0.4, malo: true,  sube: ["Los precios no dan tregua: la inflación del mes fue de {v}%", "Remarcadores en horas extra: inflación de {v}%"], baja: ["Respiro en las góndolas: la inflación bajó a {v}%", "La inflación afloja: {v}% en el mes"] },
  desempleo:   { umbral: 0.3, malo: true,  sube: ["Crece la desocupación: ya es de {v}%"], baja: ["Baja el desempleo: {v}%, el mejor dato en meses"] },
  crecimiento: { umbral: 0.4, malo: false, sube: ["La economía repunta: crecimiento de {v}%"], baja: ["La actividad se frena: crecimiento de {v}%"] },
  pobreza:     { umbral: 1,   malo: true,  sube: ["La pobreza trepa al {v}%"], baja: ["La pobreza baja al {v}%"] },
  reservas:    { umbral: 1500, malo: false, sube: ["Entran dólares: las reservas suben a {v} millones"], baja: ["Se van los dólares: las reservas caen a {v} millones"] },
  tension:     { umbral: 5,   malo: true,  sube: ["Clima caliente en las calles: crece la conflictividad"], baja: ["Vuelve la calma a las calles"] },
  imagen:      { umbral: 4,   malo: false, sube: ["La imagen del gobierno sube a {v} puntos"], baja: ["Se desploma la imagen oficial: {v} puntos"] },
  inseguridad: { umbral: 4,   malo: true,  sube: ["Preocupación por la inseguridad: los delitos en alza"], baja: ["Bajan los delitos en las grandes ciudades"] },
  caja:        { umbral: 8,   malo: false, sube: ["Mejora la caja: el Tesoro respira"], baja: ["La caja en rojo: no sobra un peso para fin de mes"] },
  servicios:   { umbral: 4,   malo: false, sube: ["Los vecinos notan la mejora en los servicios"], baja: ["Quejas vecinales: los servicios empeoran"] },
  deuda:       { umbral: 4,   malo: true,  sube: ["La deuda sigue creciendo: ya es de {v}"], baja: ["Baja el peso de la deuda"] },
  legitimidad: { umbral: 4,   malo: false, sube: ["Crece la confianza en las instituciones"], baja: ["Crisis de confianza: cae la legitimidad del gobierno"] },
};

// Para el legislador: los indicadores del bloque
const DIARIO_LEG = {
  imagen:     { umbral: 3, sube: ["Tu bloque gana imagen pública"], baja: ["Cae la imagen de tu bloque en las encuestas"] },
  influencia: { umbral: 3, sube: ["Tu bloque gana peso en el Congreso"], baja: ["Tu bloque pierde influencia en las votaciones"] },
  disciplina: { umbral: 4, sube: ["Tu bloque vota alineado como nunca"], baja: ["Rebelión en el bloque: los díscolos se multiplican"] },
};

// Columna de color: nada de esto cambia el juego, le da vida a la tapa.
const DIARIO_COLOR = [
  "Horóscopo político: los nacidos bajo el signo de la rosca tendrán un mes de reuniones a puertas cerradas.",
  "Deportes: el clásico de la capital terminó 0 a 0 y los dos técnicos dijeron que merecieron ganar. Como en el Congreso.",
  "Clima: se espera una ola de calor y otra de rumores en la Casa Rosada.",
  "Espectáculos: la vedette más famosa del país anunció que \"no descarta\" ser candidata. Ya tiene más militantes que tres partidos.",
  "Tecnología: un diputado descubrió que tenía el micrófono abierto durante toda la sesión. El país también.",
  "Sociedad: vuelve la moda de los bombos. Los fabricantes celebran el año electoral.",
  "Encuesta de la redacción: el 64% cree que las encuestas están compradas. El 36% restante trabaja en una encuestadora.",
  "Gastronomía: el choripán de la marcha del jueves fue elegido el mejor del año por un jurado de militantes.",
  "Curiosidades: un intendente del interior inauguró la misma plaza por tercera vez. Dice que es \"una plaza en etapas\".",
  "Turismo: récord de funcionarios fotografiados en el exterior durante el fin de semana largo.",
  "Cartas de lectores: \"Señor director, ¿alguien sabe para qué sirve el Consejo Económico y Social?\"",
  "Mercados: el dólar paralelo, el oficial, el tarjeta, el MEP y el blue se reunieron en un café. No se pusieron de acuerdo.",
  "Educación: una escuela de Villa Cañada ganó la olimpíada de matemática. Ofrecieron a los alumnos el Ministerio de Economía.",
  "Exterior: la Federación del Norte \"sigue con atención\" lo que pasa en el país. Nadie sabe bien qué significa.",
];

function _escD(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]); }

function fotoDiario() {
  if (S.fase === "legislador" && S.leg2) return { imagen: S.leg2.imagen, influencia: S.leg2.influencia, disciplina: S.leg2.disciplina };
  return Object.assign({}, S.ind || {});
}

function fmtDiario(k, v) {
  if (k === "reservas") return Math.round(v).toLocaleString("es-AR");
  return fmt(v, Math.abs(v) < 20 ? 1 : 0);
}

// Arma la tapa con lo que cambió desde la foto anterior y los titulares nuevos.
function armarDiario(antes, despues, nuevosTit) {
  const reglas = S.fase === "legislador" ? DIARIO_LEG : DIARIO_IND;
  const cambios = [];
  for (const k in reglas) {
    if (!(k in antes) || !(k in despues)) continue;
    const d = despues[k] - antes[k], r = reglas[k];
    const umbral = k === "reservas" ? Math.max(r.umbral, Math.abs(antes[k]) * 0.06) : r.umbral;
    if (!isFinite(d) || Math.abs(d) < umbral) continue;
    const plantilla = R.pick(d > 0 ? r.sube : r.baja);
    cambios.push({ k, peso: Math.abs(d) / umbral, txt: plantilla.replace("{v}", fmtDiario(k, despues[k])), malo: r.malo === undefined ? d < 0 : (d > 0) === r.malo });
  }
  cambios.sort((a, b) => b.peso - a.peso);
  const medio = R.pick(MEDIOS).nombre;
  let tapa, bajada;
  if (cambios.length) { tapa = cambios[0].txt; bajada = cambios[0].malo ? "Preocupación en el gobierno; la oposición ya prepara el comunicado." : "En el gobierno festejan; la oposición dice que es \"un veranito\"."; }
  else if (nuevosTit.length) { tapa = nuevosTit[0].txt; bajada = `Según ${nuevosTit[0].medio}.`; nuevosTit = nuevosTit.slice(1); }
  else { tapa = "Un mes tranquilo: no pasó nada (y eso, acá, es noticia)"; bajada = "Los analistas no saben qué hacer con tanto tiempo libre."; }
  const secundarias = [...cambios.slice(1, 3).map(c => ({ txt: c.txt, medio })), ...nuevosTit.slice(0, 3)];
  return { medio, fecha: typeof etiquetaTiempo === "function" ? etiquetaTiempo() : "", tapa, bajada, secundarias, color: R.pick(DIARIO_COLOR) };
}

function htmlDiario(d) {
  return `<div class="diario">
    <div class="diario-cab"><b>${_escD(d.medio)}</b><small>${_escD(d.fecha)}</small></div>
    <h2 class="diario-tapa">${_escD(d.tapa)}</h2>
    <p class="diario-bajada">${_escD(d.bajada)}</p>
    ${d.secundarias.length ? `<ul class="diario-sec">${d.secundarias.map(s => `<li>${_escD(s.txt)}${s.medio && s.medio !== d.medio ? ` <small>(${_escD(s.medio)})</small>` : ""}</li>`).join("")}</ul>` : ""}
    <p class="diario-color">${_escD(d.color)}</p>
  </div>`;
}

// Envuelve el cierre de mes de cada cargo para agregar la tapa al final de los eventos.
function conDiario(orig) {
  return function () {
    const fase = S && S.fase;
    if (!S || !["gobierno", "gobiernoLocal", "legislador"].includes(fase)) return orig.apply(this, arguments);
    if (!S.diario) S.diario = { foto: fotoDiario(), ref: S.titulares && S.titulares[0] ? S.titulares[0].txt + "|" + S.titulares[0].sem : null };
    const ev = orig.apply(this, arguments);
    if (!Array.isArray(ev) || S.perdio || S.terminoMandato || S.fase !== fase) return ev;
    const nuevos = [];
    for (const t of (S.titulares || [])) { if (t.txt + "|" + t.sem === S.diario.ref) break; nuevos.push(t); if (nuevos.length >= 6) break; }
    const despues = fotoDiario();
    const d = armarDiario(S.diario.foto, despues, nuevos);
    S.diario = { foto: despues, ref: S.titulares && S.titulares[0] ? S.titulares[0].txt + "|" + S.titulares[0].sem : null, ultimo: d };
    ev.push({ titulo: `El diario del mes: ${d.medio}`, texto: "", html: htmlDiario(d), tipo: "info", diario: true });
    return ev;
  };
}
if (typeof terminarTrimestre === "function") terminarTrimestre = conDiario(terminarTrimestre);
if (typeof finTrimestreLocal === "function") finTrimestreLocal = conDiario(finTrimestreLocal);
if (typeof finTrimestreLeg === "function") finTrimestreLeg = conDiario(finTrimestreLeg);
