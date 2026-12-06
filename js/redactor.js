// =============================================================
//  VALDORA - Redactor de leyes y decretos por componentes
//  En lugar de elegir un proyecto del catálogo, el jugador arma el
//  suyo pieza por pieza: área, qué hace (crear un programa, un
//  impuesto, regular, desregular, penar, reconocer un derecho,
//  derogar una ley vigente), a quién alcanza, cuánta plata mueve,
//  qué sanción tiene, cómo se financia, dónde rige y cuánto dura.
//  Los efectos, la ubicación ideológica, la opinión pública, la
//  mayoría que exige la Constitución y el riesgo judicial salen de
//  esas piezas. El proyecto sigue el trámite normal (leyes.js) o,
//  si es un decreto, pasa por tomarMedida (engine.js).
// =============================================================

// efectos de cada área: ben = qué mejora un programa, reg = qué produce regular, costo = déficit por unidad de monto
const FX_AREA_LEY = {
  economia:       { ben: { crecimiento: 0.3, desempleo: -0.2 }, grp: { empresarios: 0.08, trabajadores: 0.04 }, act: { industria: 5 }, reg: { inflacion: -0.2, crecimiento: -0.15 }, regAct: { industria: -6, mercados: -4 }, costo: 0.15, regulado: "empresarios" },
  tributaria:     { ben: { crecimiento: 0.15 }, grp: { media: 0.06 }, act: {}, reg: { deficit: -0.1 }, regAct: { industria: -3 }, costo: 0.1, regulado: "empresarios" },
  laboral:        { ben: { desempleo: -0.2, tension: -1 }, grp: { trabajadores: 0.12 }, act: { cgt: 6 }, reg: { desempleo: 0.1, tension: -0.5 }, regAct: { cgt: 5, industria: -5 }, costo: 0.1, regulado: "empresarios" },
  social:         { ben: { pobreza: -0.8, tension: -1.5 }, grp: { informales: 0.15, jubilados: 0.05 }, act: { movimientos: 5, iglesia: 3 }, reg: { pobreza: -0.1 }, regAct: { movimientos: -3 }, costo: 0.3, regulado: "informales" },
  seguridad:      { ben: { inseguridad: -1.5 }, grp: { media: 0.05 }, act: { fuerzas: 4 }, reg: { inseguridad: -0.8, legitimidad: 0.5 }, regAct: { fuerzas: -2 }, costo: 0.15, regulado: "informales" },
  penal:          { ben: { inseguridad: -1 }, grp: { media: 0.06 }, act: { fuerzas: 2 }, reg: { inseguridad: -1.2 }, regAct: { corte: -3 }, costo: 0.08, regulado: "informales" },
  educacion:      { ben: { tension: -0.5, pobreza: -0.1 }, grp: { jovenes: 0.12, estatales: 0.06 }, act: { cgt: 2 }, reg: { legitimidad: 0.5 }, regAct: { cgt: -3 }, costo: 0.2, regulado: "estatales" },
  salud:          { ben: { tension: -0.5, pobreza: -0.2 }, grp: { jubilados: 0.1, informales: 0.06 }, act: {}, reg: { inflacion: -0.08 }, regAct: { industria: -4 }, costo: 0.2, regulado: "empresarios" },
  derechos:       { ben: { legitimidad: 1.5 }, grp: { jovenes: 0.1, media: 0.04 }, act: { iglesia: -2 }, reg: { legitimidad: 0.5 }, regAct: {}, costo: 0.03, regulado: "media" },
  electoral:      { ben: { legitimidad: 1 }, grp: { media: 0.05 }, act: {}, reg: { legitimidad: 1 }, regAct: {}, costo: 0.02, regulado: "media" },
  institucional:  { ben: { legitimidad: 2 }, grp: { media: 0.1 }, act: { prensa: 3 }, reg: { legitimidad: 1.5 }, regAct: { prensa: 2 }, costo: 0.03, regulado: "empresarios" },
  constitucional: { ben: { legitimidad: 1 }, grp: { media: 0.04 }, act: { corte: 2 }, reg: { legitimidad: 0.5 }, regAct: {}, costo: 0.02, regulado: "media" },
  ambiente:       { ben: { legitimidad: 0.5, crecimiento: -0.03 }, grp: { jovenes: 0.12 }, act: { industria: -2 }, reg: { legitimidad: 0.8, crecimiento: -0.1 }, regAct: { industria: -6, campo: -3 }, costo: 0.05, regulado: "empresarios" },
  exterior:       { ben: { reservas: 800, crecimiento: 0.15 }, grp: { empresarios: 0.06 }, act: { norte: 4 }, reg: { crecimiento: -0.05 }, regAct: { norte: -3 }, costo: 0.03, regulado: "empresarios" },
  federal:        { ben: { tension: -0.5 }, grp: {}, act: {}, reg: { legitimidad: 0.5 }, regAct: {}, costo: 0.1, regulado: "media", gob: 8 },
  // escalas locales (leyes provinciales y ordenanzas): mismas ideas, otras claves
  provincial:     { ben: { servicios: 1.5 }, grp: {}, act: {}, reg: { legitimidad: 0.5 }, regAct: {}, costo: 0.2, regulado: "empresarios" },
};

const OBJETIVOS_LEY = [
  { id: "programa", nombre: "Crear o ampliar un programa o beneficio", ideo: 34, pop: 3, judicial: 0.02 },
  { id: "recorte", nombre: "Recortar o eliminar un gasto", ideo: 70, pop: -3, judicial: 0.04 },
  { id: "impuestoSube", nombre: "Crear o subir un impuesto", ideo: 28, pop: -2, judicial: 0.12 },
  { id: "impuestoBaja", nombre: "Bajar o eliminar un impuesto", ideo: 70, pop: 3, judicial: 0.02 },
  { id: "regular", nombre: "Regular, controlar o prohibir", ideo: 36, pop: 1, judicial: 0.1 },
  { id: "desregular", nombre: "Desregular y liberar", ideo: 78, pop: -1, judicial: 0.08 },
  { id: "organismo", nombre: "Crear un organismo de control", ideo: 45, pop: 1, judicial: 0.02 },
  { id: "penas", nombre: "Endurecer penas", ideo: 72, pop: 3, judicial: 0.1 },
  { id: "derecho", nombre: "Reconocer un derecho", ideo: 34, pop: 1, judicial: 0.03 },
  { id: "derogar", nombre: "Derogar una ley o medida vigente", ideo: 50, pop: 0, judicial: 0.02 },
];
const MONTOS_LEY = { simbolico: { f: 0.4, n: "Simbólico" }, moderado: { f: 1, n: "Moderado" }, fuerte: { f: 1.8, n: "Fuerte" }, masivo: { f: 3, n: "Masivo" } };
const SANCIONES_LEY = { ninguna: "Sin sanciones", multas: "Multas", clausura: "Multas, clausuras e inhabilitaciones", penal: "Penas de prisión" };
const IND_LOCALES = ["caja", "desempleo", "pobreza", "inseguridad", "servicios", "deuda", "imagen", "legitimidad", "tension"];

const GRUPO_LEY_TXT = { jovenes: "los jóvenes", jubilados: "los jubilados", trabajadores: "los trabajadores formales", informales: "los trabajadores informales", media: "la clase media", campo: "los productores del campo", empresarios: "las empresas", estatales: "los empleados estatales" };
function nombreGrupoLey(g) { if (!g || g === "todos") return "toda la población"; if (GRUPO_LEY_TXT[g]) return GRUPO_LEY_TXT[g]; const G = GRUPOS.find(x => x.id === g); return G ? G.nombre.toLowerCase() : g; }
function r2(v) { return Math.round(v * 100) / 100; }
function areaFx(area) { return FX_AREA_LEY[area] || FX_AREA_LEY.economia; }

// leyes y medidas vigentes que se pueden derogar
function vigentesDerogables() {
  const out = [];
  const E = typeof estadoLeyes === "function" ? estadoLeyes() : null;
  if (E) for (const l of E.sanc) if (!l.derogada && !l.deroga && !l.inconstitucional) out.push({ ref: "ley:" + l.uid, nombre: l.nombre, ley: l });
  if (S.medidasActivas && typeof MEDIDAS !== "undefined" && !(typeof esLocal === "function" && esLocal())) for (const id of S.medidasActivas) { const m = MEDIDAS.find(x => x.id === id); if (m) out.push({ ref: "med:" + id, nombre: m.nombre, medida: m }); }
  return out;
}

// arma el proyecto a partir de sus piezas (no toca el estado)
function componerLey(p) {
  const local = typeof esLocal === "function" && esLocal();
  const area = p.area || "economia", A = areaFx(local && !FX_AREA_LEY[area] ? "provincial" : area);
  const O = OBJETIVOS_LEY.find(o => o.id === p.objetivo) || OBJETIVOS_LEY[0];
  const M = MONTOS_LEY[p.monto] || MONTOS_LEY.moderado, f = M.f;
  const dest = p.destinatario && p.destinatario !== "todos" ? p.destinatario : null;
  const ley = { area, id: `cmp_${O.id}_${area}${dest ? "_" + dest : ""}`, nombre: "", ideo: O.ideo, pop: O.pop, ef: {}, grupos: {}, act: {}, costo: 0, judicial: O.judicial, materia: "comun", texto: "", escala: local ? "provincial" : "nacional", compuesta: true, piezas: { ...p } };
  const sumar = (dst, src, k = 1) => { for (const x in src || {}) dst[x] = r2((dst[x] || 0) + src[x] * k); };
  const sf = Math.sqrt(f);
  // materia (decide la mayoría, la cámara de origen y si admite DNU): la pieza "qué hace" pesa más que el área
  if (area === "constitucional") ley.materia = "constitucional";
  if (area === "electoral") ley.materia = "electoral";
  if (area === "tributaria") ley.materia = "tributaria";
  if (area === "penal" || O.id === "penas") ley.materia = "penal";
  if (O.id === "impuestoSube" || O.id === "impuestoBaja") ley.materia = "tributaria";
  const quien = nombreGrupoLey(dest), areaTxt = (typeof AREAS_LEY !== "undefined" && AREAS_LEY[area]) || area;
  // el tema escrito por el jugador ("boleto gratis", "los supermercados") reemplaza al nombre genérico del área en el título
  const tema = p.tema && String(p.tema).trim().length >= 4 ? String(p.tema).trim().slice(0, 50) : "";
  let titulo = "", art1 = "";
  switch (O.id) {
    case "programa":
      sumar(ley.ef, A.ben, f); sumar(ley.grupos, A.grp, sf); sumar(ley.act, A.act, sf); ley.costo = r2(A.costo * f);
      if (dest) { ley.grupos[dest] = r2((ley.grupos[dest] || 0) + 0.12 * sf); ley.costo = r2(ley.costo * 0.7); }
      if (A.gob) ley.gob = Math.round(A.gob * sf);
      titulo = `Programa ${local ? "provincial" : "nacional"} de ${tema || areaTxt.toLowerCase()}${dest ? " para " + quien : ""}`;
      art1 = `Créase el ${titulo}, destinado a ${quien}, con el objeto de mejorar ${areaTxt.toLowerCase()}.`;
      break;
    case "recorte":
      sumar(ley.ef, A.ben, -0.7 * f); sumar(ley.grupos, A.grp, -sf); sumar(ley.act, A.act, -sf); ley.costo = r2(-A.costo * f * 0.9); ley.ef.tension = r2((ley.ef.tension || 0) + 1 * f);
      if (dest) ley.grupos[dest] = r2((ley.grupos[dest] || 0) - 0.12 * sf);
      titulo = `Racionalización del gasto en ${tema || areaTxt.toLowerCase()}`;
      art1 = `Redúcense las partidas destinadas a ${areaTxt.toLowerCase()}${dest ? " que benefician a " + quien : ""}, y suprímense los programas superpuestos.`;
      break;
    case "impuestoSube": {
      const pag = dest || A.regulado;
      ley.costo = r2(-0.25 * f); ley.ef.crecimiento = r2(-0.1 * f); ley.grupos[pag] = r2(-0.18 * sf);
      ley.act = pag === "campo" ? { campo: Math.round(-12 * sf) } : pag === "empresarios" ? { industria: Math.round(-6 * sf), mercados: Math.round(-4 * sf) } : {};
      if (pag === "empresarios" || pag === "campo") ley.pop += 4; else ley.pop -= 2;
      if (pag === "media" || pag === "trabajadores") ley.ideo += 10;
      titulo = `Contribución especial sobre ${quien === "toda la población" ? "los consumos" : quien}`;
      art1 = `Establécese una contribución especial a cargo de ${quien === "toda la población" ? "los consumidores" : quien}, cuyo producido se destina a ${areaTxt.toLowerCase()}.`;
      break; }
    case "impuestoBaja": {
      const ben = dest || A.regulado;
      ley.costo = r2(0.25 * f); ley.ef.crecimiento = r2(0.12 * f); ley.grupos[ben] = r2(0.15 * sf);
      if (ben === "empresarios" || ben === "campo") { ley.pop -= 2; ley.act = ben === "campo" ? { campo: Math.round(10 * sf) } : { industria: Math.round(5 * sf) }; } else ley.pop += 2;
      if (ben === "informales" || ben === "jubilados" || ben === "trabajadores") ley.ideo -= 25;
      titulo = `Alivio fiscal para ${quien}`;
      art1 = `Redúcense las alícuotas que pagan ${quien}, con el fin de impulsar ${areaTxt.toLowerCase()}.`;
      break; }
    case "regular": {
      const reg = dest || A.regulado;
      sumar(ley.ef, A.reg, f); sumar(ley.act, A.regAct, sf); ley.grupos[reg] = r2(-0.12 * sf); ley.grupos.media = r2((ley.grupos.media || 0) + 0.04 * sf);
      titulo = `Régimen de ${tema || "control de " + areaTxt.toLowerCase()}`;
      art1 = `Establécense requisitos, límites y controles para ${quien} en materia de ${areaTxt.toLowerCase()}.`;
      break; }
    case "desregular": {
      sumar(ley.ef, A.reg, -0.8 * f); ley.ef.crecimiento = r2((ley.ef.crecimiento || 0) + 0.2 * f); sumar(ley.act, A.regAct, -sf);
      ley.grupos.empresarios = r2((ley.grupos.empresarios || 0) + 0.12 * sf); ley.grupos.trabajadores = r2((ley.grupos.trabajadores || 0) - 0.06 * sf);
      ley.act.mercados = (ley.act.mercados || 0) + Math.round(4 * sf);
      titulo = `Libertad de ${tema || areaTxt.toLowerCase()}`;
      art1 = `Deróganse los registros, permisos y cupos que restringen ${areaTxt.toLowerCase()}, salvo los de seguridad y salud.`;
      break; }
    case "organismo":
      sumar(ley.ef, A.reg, 0.6 * f); ley.ef.legitimidad = r2((ley.ef.legitimidad || 0) + 0.8 * sf); ley.costo = r2(0.04 * f); ley.grupos.media = r2(0.06 * sf);
      titulo = `Agencia ${local ? "provincial" : "nacional"} de ${tema ? tema : "control de " + areaTxt.toLowerCase()}`;
      art1 = `Créase la ${titulo} como ente autárquico, con un directorio elegido por concurso público.`;
      break;
    case "penas":
      ley.ef.inseguridad = r2(-1 * f); sumar(ley.ef, area === "penal" || area === "seguridad" ? {} : A.reg, 0.5 * f); ley.grupos.media = r2(0.08 * sf); ley.act.fuerzas = Math.round(3 * sf); ley.act.corte = Math.round(-2 * sf);
      if (dest) ley.grupos[dest] = r2(-0.1 * sf);
      titulo = `Endurecimiento de penas en materia de ${areaTxt.toLowerCase()}`;
      art1 = `Elévanse las penas previstas en el Código Penal para los delitos vinculados a ${areaTxt.toLowerCase()}${dest ? " cometidos contra " + quien : ""}.`;
      break;
    case "derecho":
      sumar(ley.ef, A.ben, 0.5 * f); ley.ef.legitimidad = r2((ley.ef.legitimidad || 0) + 0.8 * sf); sumar(ley.grupos, A.grp, sf); ley.costo = r2(A.costo * 0.3 * f);
      if (dest) ley.grupos[dest] = r2((ley.grupos[dest] || 0) + 0.12 * sf);
      titulo = tema ? `Ley de ${tema}` : `Ley de derechos de ${quien} en ${areaTxt.toLowerCase()}`;
      art1 = `Reconócese a ${quien} el derecho de acceso pleno a ${areaTxt.toLowerCase()}, exigible ante el Estado.`;
      break;
    case "derogar": {
      const v = vigentesDerogables().find(x => x.ref === p.deroga);
      if (!v) { titulo = "Derogación (elegí qué ley derogar)"; art1 = "Derógase la ley que se indique."; ley.sinObjeto = true; break; }
      const o = v.ley || { ...v.medida, costo: 0, act: {}, pop: 0, materia: v.medida.materia === "tributaria" ? "tributaria" : "comun" };
      sumar(ley.ef, o.ef, -0.8); if (!local) ley.costo = r2(-(o.costo || 0) * 0.8);
      sumar(ley.grupos, o.grupos, -0.7); sumar(ley.act, o.act, -0.6);
      ley.ideo = Math.round(100 - (o.ideo || 50)); ley.pop = r2(-(o.pop || 0) * 0.6); ley.materia = ["tributaria", "penal", "electoral"].includes(o.materia) ? o.materia : "comun";
      ley.deroga = p.deroga; ley.id = "der_" + p.deroga.replace(":", "_");
      titulo = `Derogación de: ${v.nombre}`;
      art1 = `Derógase ${v.ley ? "la ley" : "la medida"} «${v.nombre}» y toda norma que se oponga a la presente.`;
      break; }
  }
  // sanciones por incumplimiento
  const san = p.sancion || "ninguna", arts = [art1];
  // el objeto escrito por el jugador encabeza el articulado
  if (p.objeto && String(p.objeto).trim().length >= 6 && O.id !== "derogar") { const ob = String(p.objeto).trim().slice(0, 220).replace(/[.\s]+$/, ""); arts.unshift(`Objeto: «${ob.charAt(0).toUpperCase() + ob.slice(1)}».`); }
  if (san !== "ninguna" && !["derogar", "recorte", "impuestoBaja"].includes(O.id)) {
    const efect = san === "penal" ? 1.25 : san === "clausura" ? 1.2 : 1.12;
    for (const k in ley.ef) if (O.id === "regular" || O.id === "organismo" || O.id === "penas") ley.ef[k] = r2(ley.ef[k] * efect);
    if (san === "multas") { ley.costo = r2(ley.costo - 0.03); ley.judicial += 0.02; arts.push("El incumplimiento se sanciona con multas de hasta mil salarios mínimos, actualizables."); }
    if (san === "clausura") { ley.judicial += 0.04; ley.grupos.empresarios = r2((ley.grupos.empresarios || 0) - 0.05); arts.push("El incumplimiento se sanciona con multas, clausura del establecimiento e inhabilitación de hasta diez años."); }
    if (san === "penal") { if (!["tributaria", "constitucional", "electoral"].includes(ley.materia)) ley.materia = "penal"; ley.ideo += 5; ley.judicial += 0.05; ley.pop += 0.5; ley.ef.inseguridad = r2((ley.ef.inseguridad || 0) - 0.2); arts.push("Incorpórase al Código Penal la pena de prisión de seis meses a cuatro años para quien la incumpla dolosamente."); }
  }
  // en las escalas locales el costo se paga de la caja y las claves nacionales se traducen
  if (local) {
    const ef = {};
    for (const k in ley.ef) { if (IND_LOCALES.includes(k)) ef[k] = ley.ef[k]; else if (k === "crecimiento") ef.desempleo = r2((ef.desempleo || 0) - ley.ef[k]); else if (k === "deficit") ef.caja = r2((ef.caja || 0) - ley.ef[k] * 20); }
    if (ley.costo) ef.caja = r2((ef.caja || 0) - ley.costo * 20);
    if (O.id === "programa" || O.id === "derecho") ef.servicios = r2((ef.servicios || 0) + 1 * f);
    ley.ef = ef; ley.costo = 0; ley.act = {}; ley.gob = 0;
  }
  // pieza "destinatarios" con nombre propio
  const fin = { rentas: "rentas generales", impuesto: "un impuesto específico", deuda: "endeudamiento", recorte: "la reducción de otras partidas" }[p.fin || "rentas"];
  if (ley.costo > 0 || (ley.ef.caja || 0) < 0) arts.push(`Los gastos que demande se atenderán con ${fin}.`);
  if (p.alcance === "adhesion") arts.push("Invítase a las provincias a adherir a la presente ley.");
  if (p.alcance === "piloto") arts.push("Rige como prueba piloto en tres distritos durante dos años.");
  arts.push(p.vigencia === "emergencia" ? "La presente rige por dos años desde su publicación." : "La presente rige desde su publicación en el Boletín Oficial.");
  ley.articulado = arts.map((a, i) => `Art. ${i + 1}°: ${a}`);
  ley.texto = arts[0];
  ley.nombre = (p.nombre && p.nombre.trim()) ? p.nombre.trim().slice(0, 90) : titulo;
  ley.ideo = Math.round(R.clamp(ley.ideo, 0, 100));
  ley.pop = r2(R.clamp(ley.pop, -10, 10));
  ley.judicial = r2(R.clamp(ley.judicial, 0, 0.9));
  if (O.id === "derogar" && p.deroga) ley.baseId = ley.id;
  return ley;
}

// proyecto final: piezas + financiamiento, alcance, vigencia y cláusulas del redactor clásico
function redactarCompuesta(p) {
  const base = componerLey(p);
  const ley = redactarLey(base, { intensidad: "normal", fin: p.fin, alcance: p.alcance, vigencia: p.vigencia, clausulas: (p.clausulas || []).filter(c => c !== "penal"), nombre: base.nombre });
  ley.articulado = base.articulado; ley.compuesta = true; ley.piezas = base.piezas;
  if (base.deroga) ley.deroga = base.deroga;
  if (base.sinObjeto) ley.sinObjeto = true;
  return ley;
}

// qué instrumentos admite el proyecto según la Constitución
function instrumentosPosibles(ley) {
  const ctx = typeof ctxLey === "function" ? ctxLey() : { modo: "nac" };
  if (ctx.modo !== "nac") return [{ id: "ley", ok: true }];
  const m = ley.materia, O = (ley.piezas || {}).objetivo;
  const out = [{ id: "ley", ok: true }];
  const prohibDNU = ["penal", "tributaria", "electoral", "partidos", "constitucional"].includes(m);
  out.push({ id: "dnu", ok: !prohibDNU && !(S.limitaDNU && S.dnuCount >= 2), por: prohibDNU ? `La Constitución prohíbe DNU en materia ${m} (art. 99 inc. 3).` : "La ley que limita los DNU ya no te deja firmar más." });
  const decretoOk = !["tributaria", "penal", "electoral", "constitucional"].includes(m) && !["derecho", "penas"].includes(O) && (ley.costo || 0) <= 0.35;
  out.push({ id: "decreto", ok: decretoOk, por: m === "tributaria" ? "Los impuestos los crea el Congreso, empezando por Diputados (art. 52)." : (ley.costo || 0) > 0.35 ? "Un gasto de ese tamaño necesita una ley de presupuesto." : "Un decreto no puede crear delitos, derechos ni cambiar reglas electorales: hace falta una ley." });
  const resOk = ["regular", "organismo", "programa", "derogar"].includes(O) && !["tributaria", "penal", "electoral", "constitucional"].includes(m) && (ley.costo || 0) <= 0.15;
  out.push({ id: "resolucion", ok: resOk, por: "Una resolución ministerial solo alcanza para medidas chicas de gestión, controles y programas acotados." });
  return out;
}

// el Ejecutivo firma el proyecto como decreto, DNU o resolución
function firmarCompuesta(ley, inst) {
  const chk = instrumentosPosibles(ley).find(x => x.id === inst);
  if (!chk || !chk.ok) return { ok: false, msg: chk ? chk.por : "Instrumento desconocido." };
  if (ley.sinObjeto) return { ok: false, msg: "Elegí qué ley o medida querés derogar." };
  const id = `prop_${(S.medidasPropiasN = (S.medidasPropiasN || 0) + 1)}`;
  const materia = ley.materia === "comun" ? (ley.area === "laboral" ? "laboral" : ley.area === "social" ? "social" : "economica") : ley.materia;
  const med = { id, nombre: ley.nombre, materia, ideo: ley.ideo, inst: [inst], ef: { ...ley.ef, deficit: r2((ley.ef.deficit || 0) + (ley.costo || 0)) }, grupos: { ...ley.grupos }, dinamica: true, propia: true, articulado: ley.articulado };
  if (!MEDIDAS.find(m => m.id === id)) MEDIDAS.push(med);
  S.medidasDinamicas = S.medidasDinamicas || [];
  S.medidasDinamicas.push(med);
  const r = tomarMedida(id, inst, 0);
  if (r.ok && r.aprobada) {
    if (typeof moverActor === "function") for (const a in ley.act || {}) moverActor(a, ley.act[a]);
    if (ley.gob && typeof moverGobernadores === "function") moverGobernadores(ley.gob);
    if (ley.deroga) aplicarDerogacion(ley.deroga);
    if (typeof publicarBoletin === "function") publicarBoletin(inst === "resolucion" ? "resolucion" : "decreto", ley.nombre, (ley.articulado || []).join(" "), { organismo: inst === "resolucion" ? "Jefatura de Gabinete de Ministros" : "Poder Ejecutivo Nacional" });
  }
  return r;
}

// deja sin efecto la ley o medida derogada
function aplicarDerogacion(ref) {
  const [tipo, id] = String(ref).split(":");
  if (tipo === "ley") {
    const E = estadoLeyes(), l = E.sanc.find(x => String(x.uid) === id);
    if (l) { l.derogada = true; l.hastaDerog = S.mes; E.temp = E.temp.filter(x => x.uid !== l.uid); E.jud = E.jud.filter(x => x.uid !== l.uid); }
  } else if (tipo === "med" && S.medidasActivas) S.medidasActivas = S.medidasActivas.filter(x => x !== id);
}
sancionar = (orig => function (ley) {
  const r = orig.apply(this, arguments);
  if (ley && ley.deroga && ley.estado === "sanc") aplicarDerogacion(ley.deroga);
  return r;
})(sancionar);
