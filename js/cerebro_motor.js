// =============================================================
//  VALDORA - Cerebro: motor de comprensión
//  Une la normalización (cerebro.js) con el catálogo
//  (cerebro_intenciones.js): elige la intención con más puntaje,
//  mide la confianza, pregunta si es ambiguo y se engancha delante
//  del Jefe de Gabinete (pensarOrden / ordenJefatura) y del
//  redactor de leyes (interpretarLey).
// =============================================================

function puntajeGrupo(G, t) { let s = 0; for (const [re, w] of G.obj) if (re.test(t)) s += w; return s; }
function posicionRe(re, t) { const m = t.match(re); return m ? m.index : -1; }

// devuelve { tipo: "intencion" | "panorama" | "aclarar" | null, I, G, E, N, consulta, confianza, segunda }
function entenderPedido(texto, opts = {}) {
  const N = texto && typeof texto === "object" && texto.t != null ? texto : normCerebro(texto);
  const t = N.t;
  if (t.length < 4) return { tipo: null, N };
  const consulta = V_CONSULTA.test(t);
  // las condiciones ("sin devaluar", "sin tomar deuda") no son lo que pide: se sacan antes de buscar objeto y verbo
  let tc = t;
  for (const c of CONDICIONES_CEREBRO) tc = tc.replace(new RegExp(c.re.source, "g"), " ");
  if (tc.trim().length < 4) tc = t;
  // "que no suban las tarifas" es frenarlas, no subirlas
  tc = tc.replace(/\b(que )?no (suba\w*|aumente\w*|sigan? subiendo|se dispare\w*|se escape\w*)\b/g, "frenar");
  const grupos = GRUPOS_CEREBRO.map(G => ({ G, s: puntajeGrupo(G, tc) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
  if (!grupos.length) return { tipo: null, N, consulta };
  const E = entidadesCerebro(t); E.original = N.original;
  // candidatos: intenciones de los objetos nombrados cuyo verbo aparece
  const cands = [];
  for (const { G, s } of grupos) {
    for (const I of INTENCIONES) {
      if (I.grupo !== G.id) continue;
      const ok = I.test ? I.test(tc) : (I.verbo ? I.verbo.test(tc) : false);
      if (!ok) continue;
      // verbo cerca del objeto: es de esta parte de la frase
      let cerca = 0;
      if (I.verbo) {
        const pv = posicionRe(I.verbo, tc);
        const pos = G.obj.map(([re]) => posicionRe(re, tc)).filter(p => p >= 0);
        if (pv >= 0 && pos.length && Math.min(...pos.map(p => Math.abs(p - pv))) < 40) cerca = 1.5;
      }
      cands.push({ I, G, s: s + I.peso + cerca });
    }
  }
  cands.sort((a, b) => b.s - a.s);
  const top = grupos[0];
  let elegida = cands[0] || null;
  let confianza = elegida ? Math.min(0.98, 0.55 + elegida.s / 22) : 0;
  // el objeto principal no tiene verbo propio (o el verbo es de un objeto secundario)
  if (!elegida || (elegida.G !== top.G && top.s >= puntajeGrupo(elegida.G, tc) + 2)) {
    if (top.G.defecto) { elegida = { I: INTENCION_POR_ID[top.G.defecto], G: top.G, s: top.s }; confianza = 0.6 + Math.min(0.3, top.s / 20); }
    else if (consulta) return { tipo: "panorama", G: top.G, E, N, consulta, confianza: 0.6 };
    else return { tipo: "aclarar", G: top.G, E, N, consulta, confianza: 0.35, pregunta: top.G.pregunta };
  }
  // segunda intención en otra área ("bajar la inflación y crear empleo")
  const segunda = cands.find(c => c.G.area !== elegida.G.area && c.I.id !== elegida.I.id && c.s >= 6 && c.I.verbo) || null;
  return { tipo: "intencion", I: elegida.I, G: elegida.G, E, N, consulta, confianza, segunda: segunda ? segunda.I : null };
}

// opciones de una intención, sin las que contradicen las condiciones del pedido
function opcionesIntencion(I, E, H, max) {
  let L = (I.opciones(E, H) || []).filter(Boolean);
  const vetos = E.cond.map(c => c.tag);
  const quitadas = [];
  if (vetos.length) {
    const ok = L.filter(o => !(o.tags || []).some(tg => vetos.includes(tg)));
    if (ok.length) { for (const o of L) if (!ok.includes(o)) quitadas.push(o.t); L = ok; }
  }
  // pidió "por decreto": primero lo que no pasa por el Congreso
  if (E.inst === "decreto" || E.inst === "dnu") L = [...L.filter(o => o.accion !== "redactor"), ...L.filter(o => o.accion === "redactor")];
  if (E.inst === "ley") L = [...L.filter(o => o.accion === "redactor"), ...L.filter(o => o.accion !== "redactor")];
  return { lista: L.slice(0, max), quitadas };
}

function entendidoIntencion(R) {
  const H = hoyEco(), E = R.E;
  const s = R.I.entendido(E, H);
  const extra = [];
  if (E.cond.length) extra.push(E.cond.map(c => c.txt).join(" y "));
  if (E.plazo && E.plazo.txt && E.plazo.id !== "normal" && !/venza/.test(s)) extra.push(E.plazo.txt);
  if (E.prov && !s.includes(E.prov.nombre)) extra.push(`en ${E.prov.nombre}`);
  if (R.segunda) extra.push(`y además ${R.segunda.entendido(E, H)}`);
  return s + (extra.length ? ", " + extra.join(", ") : "");
}

// ---------- Enganche con el Jefe de Gabinete ----------
const _pensarOrdenBase = typeof pensarOrden === "function" ? pensarOrden : null;
pensarOrden = function (texto, opts = {}) {
  const N = normCerebro(texto);
  if (opts.forzar && INTENCION_POR_ID[opts.forzar]) {
    const I = INTENCION_POR_ID[opts.forzar];
    const E = entidadesCerebro(N.t); E.original = N.original;
    return { tipo: "intencion", R: { tipo: "intencion", I, G: GRUPOS_CEREBRO.find(g => g.id === I.grupo), E, N, confianza: 0.95 } };
  }
  const R = entenderPedido(N, opts);
  // algunas intenciones van antes que los casos límite ("dejar de emitir" no es "emitir")
  if (R.tipo === "intencion" && R.I.antesDeCasos) return { tipo: "intencion", R, base: null, notas: [] };
  const base = _pensarOrdenBase ? _pensarOrdenBase(N.tb || N.t, opts) : null;
  if (base && base.tipo === "caso") return base;
  // el viejo intérprete tenía un caso para el texto corregido (ej. «inflasion a cero»): también vale
  const baseC = N.correcciones.length && _pensarOrdenBase ? _pensarOrdenBase(N.t, opts) : null;
  if (baseC && baseC.tipo === "caso") return baseC;
  // las advertencias del intérprete viejo sobre la misma área se conservan ("la inflación no se lleva a cero con una orden")
  const notas = base && base.tipo === "orden" && R.G && base.P && base.P.area.id === R.G.area ? (base.notas || []) : [];
  if (R.tipo === "intencion") return { tipo: "intencion", R, base, notas };
  if (R.tipo === "panorama") return { tipo: "panorama", R, base, notas };
  if (R.tipo === "aclarar" && R.pregunta) return { tipo: "noEntendi", P: base ? base.P : null, E: base ? base.E : {}, pregunta: { texto: R.pregunta.texto, noEntendi: true, aclaracion: true, desconocidas: [], opciones: R.pregunta.opciones.map(o => ({ label: o.label, texto: o.texto, aclaracion: true })) } };
  if (base && N.correcciones.length) base.correcciones = N.correcciones;
  return base;
};

// arma la orden a partir de lo entendido (lo llama ordenJefatura)
function ordenIntencionJG(Z, texto, cuantas, jg) {
  const R = Z.R, H = hoyEco(), G = R.G;
  let I, props, entendido, explica;
  const notas = [...(Z.notas || [])];
  if (Z.tipo === "panorama") {
    const ints = INTENCIONES.filter(x => x.grupo === G.id);
    props = ints.map(x => { const o = opcionesIntencion(x, R.E, H, 1).lista[0]; return o ? { ...o, t: `${capital(x.entendido(R.E, H))}: ${o.t.charAt(0).toLowerCase() + o.t.slice(1)}` } : null; }).filter(Boolean).slice(0, cuantas);
    entendido = `qué podemos hacer con ${G.nombre}`;
    explica = ints[0] ? ints[0].explica(R.E, H).filter(Boolean) : [];
    I = { id: G.id + ".panorama", consulta: (ints[0] && ints[0].consulta) || ["Economía"] };
  } else {
    I = R.I;
    const r = opcionesIntencion(I, R.E, H, cuantas);
    props = r.lista;
    if (R.segunda) { const o2 = opcionesIntencion(R.segunda, R.E, H, 1).lista[0]; if (o2 && !props.some(p => p.t === o2.t)) { props.splice(Math.min(cuantas - 1, props.length), 0, o2); props = props.slice(0, cuantas); } }
    entendido = entendidoIntencion(R);
    explica = I.explica(R.E, H).filter(Boolean);
    if (r.quitadas.length) notas.push(`Dejé afuera ${r.quitadas.length === 1 ? "una opción" : r.quitadas.length + " opciones"} porque usted pidió ${R.E.cond.map(c => c.txt).join(" y ")}.`);
  }
  if (R.N && R.N.correcciones.length) notas.push(`Entendí ${R.N.correcciones.map(c => `«${c.a}» donde escribió «${c.de}»`).join(", ")}.`);
  // el que habla es el Jefe de Gabinete: no se consulta a sí mismo
  const cons = (I.consulta || []).filter(c => c !== "Jefatura de Gabinete");
  const consultados = (cons.length ? cons : ["Economía"]).map(c => ({ cargo: c, nombre: typeof nombreMinistroJG === "function" ? nombreMinistroJG(c) : c }));
  S.ordenesHist = S.ordenesHist || [];
  const previa = S.ordenesHist.filter(o => o.area === I.id && S.mes - o.mes <= 6);
  const desgaste = previa.length ? Math.pow(0.75, previa.length) : 1;
  if (previa.length) notas.push(`Ya trabajamos esto en el mes ${previa[previa.length - 1].mes}: lo que queda por hacer rinde menos.`);
  const vistos = new Set();
  const lista = props.filter(p => !vistos.has(p.t) && vistos.add(p.t)).map((p, i) => ({ i, t: p.t, d: p.d, op: desgaste < 1 ? escalarOp(p.op || {}, desgaste, true) : (p.op || {}), fn: p.fn || null, ver: p.ver || null, accion: p.accion || null, texto: p.texto || null, sinCasillero: !!p.sinCasillero }));
  S.ordenesMes++;
  S.ordenesHist.push({ mes: S.mes, area: I.id, accion: "intencion" });
  if (S.ordenesHist.length > 30) S.ordenesHist.shift();
  S.ordenJG = { texto, objetivo: G.area, intencion: I.id, panorama: Z.tipo === "panorama", nombre: G.nombre, entendido, consulta: !!R.consulta, explica, confianza: Math.round((R.confianza || 0.7) * 100), nota: notas.join(" "), jg: jg ? jg.nombre : "Tu jefe de gabinete", consultados, propuestas: lista, mes: S.mes, ejecutada: null };
  log(`Le ${R.consulta ? "preguntaste" : "ordenaste"} a la Jefatura de Gabinete: «${texto}». Entendió: ${entendido}. Trae ${lista.length} opciones.`, "info");
  return { ok: true, orden: S.ordenJG };
}

// palancas reales del juego, sin cobrar dos veces la agenda (la orden ya ocupó su casillero)
function palancaCerebro(arg) {
  const [nombre, ...a] = String(arg).split("|");
  const args = a.map(v => (v !== "" && !isNaN(+v) ? +v : v));
  const a0 = S.agenda;
  if (a0 != null) S.agenda = a0 + 3;
  let r;
  try {
    const E = typeof eco === "function" ? eco() : {};
    switch (nombre) {
      case "retenciones": r = firmarImpuestos({ ret: R.clamp(E.ret + args[0], 0, 35) }); break;
      case "percepcion": r = firmarImpuestos({ per: R.clamp(args[0], 0, 60) }); break;
      case "subirTasa": r = fijarTasa(R.clamp(Math.round(E.tasa + args[0]), 0, 20000)); break;
      case "finFMI": case "waiver": r = { ok: true, ...(efectoEspecial(nombre) || {}) }; break;
      case "tomarMedida": r = tomarMedida(args[0], args[1]); break;
      default: r = typeof globalThis[nombre] === "function" ? globalThis[nombre](...args) : { ok: false, msg: "" };
    }
  } finally { if (a0 != null) S.agenda = a0; }
  return r || { ok: true, msg: "" };
}

// ---------- Enganche con el redactor de leyes ----------
// pedidos frecuentes que el redactor genérico no sabía leer: fijan las piezas y suman notas
const PATRONES_LEY = [
  { re: /\b(deficit cero|presupuesto equilibrado|equilibrio fiscal|responsabilidad fiscal|regla fiscal|tope (al|de) (gasto|endeudamiento)|prohib\w* el deficit)\b/, piezas: { area: "economia", objetivo: "regular" }, tema: "equilibrio fiscal", nota: "Una ley de equilibrio fiscal ata a los próximos presupuestos, pero otra ley puede cambiarla: su fuerza es política." },
  { re: /\b(deuda|fmi|bonos|acreedores|endeudamiento|vencimientos)\b/, piezas: { area: "economia", objetivo: "regular", fin: "rentas" }, tema: "administración y pago de la deuda", nota: "El Congreso arregla el pago de la deuda (art. 75 inc. 7) y todo acuerdo con el FMI necesita ley (ley 27.612)." },
  { re: /\b(banco central independiente|independencia del banco central|autonomia del banco central|carta organica)\b|\bbanco central\b.*\bindependiente\b/, piezas: { area: "economia", objetivo: "regular" }, tema: "independencia del Banco Central", nota: "La Carta Orgánica del Banco Central se cambia por ley (art. 75 inc. 6)." },
  { re: /\b(celular\w*|telefonos?)\b.*\b(aulas|escuelas|colegios|clases)\b/, piezas: { area: "educacion", objetivo: "regular" }, tema: "uso de celulares en las aulas", nota: "Las escuelas las manejan las provincias: una ley nacional puede fijar pautas e invitarlas a adherir." },
  { re: /\bblanqueo\b/, piezas: { area: "tributaria", objetivo: "impuestoBaja" }, tema: "blanqueo de capitales", catalogo: "blanqueo" },
  { re: /\bmoratoria (previsional|jubilatoria)\b|\bmoratoria\b.*\bjubil/, piezas: { area: "social", objetivo: "programa", destinatario: "jubilados" }, tema: "moratoria previsional" },
  { re: /\bmoratoria\b/, piezas: { area: "tributaria", objetivo: "impuestoBaja" }, tema: "moratoria impositiva" },
  { re: /\b(eliminar|suspender|derogar|sacar|terminar con) (las )?paso\b/, piezas: { area: "electoral", objetivo: "regular" }, tema: "eliminación de las PASO", catalogo: "eliminarPASO" },
  { re: /\bboleta unica\b/, piezas: { area: "electoral", objetivo: "regular" }, tema: "boleta única de papel", catalogo: "boletaUnica" },
  { re: /\b(82 por ciento|movilidad jubilatoria|formula de movilidad|movilidad de las jubilaciones)\b/, piezas: { area: "social", objetivo: "programa", destinatario: "jubilados" }, tema: "movilidad jubilatoria" },
  { re: /\bimputabilidad\b/, piezas: { area: "penal", objetivo: "penas" }, tema: "régimen penal juvenil", nota: "Los menores tienen las garantías de la Convención sobre los Derechos del Niño (jerarquía constitucional): conviene un régimen penal juvenil con medidas de reinserción." },
  { re: /\barancel\w*\b.*\buniversi|\buniversi\w*\b.*\barancel/, piezas: { area: "educacion", objetivo: "regular" }, tema: "aranceles universitarios", nota: "La Constitución pide gratuidad y equidad en la universidad pública (art. 75 inc. 19): arancelar a los argentinos tiene alto riesgo judicial; a los extranjeros no residentes, mucho menos." },
  { re: /\bficha limpia\b/, piezas: { area: "electoral", objetivo: "regular" }, tema: "ficha limpia" },
  { re: /\b(reforma laboral|modernizacion laboral|indemnizacion\w*|periodo de prueba|fondo de cese)\b/, piezas: { area: "laboral", objetivo: "desregular" }, tema: "modernización laboral", catalogo: "reformaLaboral" },
  { re: /\b(grandes fortunas|aporte solidario|impuesto a la riqueza)\b/, piezas: { area: "tributaria", objetivo: "impuestoSube", destinatario: "empresarios" }, tema: "aporte de las grandes fortunas" },
  { re: /\bhumedal\w*\b/, piezas: { area: "ambiente", objetivo: "regular" }, tema: "protección de los humedales" },
  { re: /\bfinanciamiento universitario\b/, piezas: { area: "educacion", objetivo: "programa" }, tema: "financiamiento universitario", catalogo: "universidades" },
  { re: /\bampliar la corte\b|\bcorte suprema (a|de) (7|9|siete|nueve)\b/, piezas: { area: "institucional", objetivo: "regular" }, tema: "ampliación de la Corte Suprema", catalogo: "ampliarCorte" },
  { re: /\bprivatiz\w*\b/, piezas: { area: "economia", objetivo: "desregular" }, tema: "privatización de empresas públicas", catalogo: "privatizar" },
  { re: /\balquiler\w*\b.*\b(liber\w*|derog\w*|desregul\w*|libre)\b|\b(liber\w*|derog\w*|desregul\w*)\b.*\balquiler\w*\b/, piezas: { area: "social", objetivo: "desregular" }, tema: "libertad de los alquileres" },
  { re: /\balquiler\w*\b.*\b(congel\w*|tope|regul\w*|control\w*)\b/, piezas: { area: "social", objetivo: "regular" }, tema: "regulación de los alquileres" },
  { re: /\bservicio militar\b/, piezas: { area: "seguridad", objetivo: "programa", destinatario: "jovenes" }, tema: "servicio cívico militar voluntario" },
  { re: /\b(cannabis|marihuana)\b/, piezas: { area: "derechos", objetivo: "derecho" }, tema: "regulación del cannabis" },
  { re: /\b(convertibilidad|dolarizacion|dolarizar)\b/, piezas: { area: "economia", objetivo: "regular" }, tema: "régimen monetario", catalogo: "convertibilidad", nota: "La moneda la fija el Congreso (art. 75 inc. 11): una convertibilidad o una dolarización exige reservas que la respalden." },
  { re: /\b(ley de medios|concentracion de medios)\b/, piezas: { area: "derechos", objetivo: "regular" }, tema: "concentración de medios", catalogo: "leyMedios" },
  { re: /\bretenciones?\b/, piezas: { area: "tributaria" }, nota: "Las retenciones también se pueden mover por decreto dentro de los topes del Código Aduanero." },
];
// el área del Jefe de Gabinete -> el área del redactor, y una palabra que el redactor reconoce
const AREA_JG_A_LEY = { deuda: "economia", reservas: "economia", inflacion: "economia", deficit: "economia", impuestos: "tributaria", evasion: "tributaria", jubilados: "social", salarios: "laboral", empleo: "laboral", tension: "seguridad", pobreza: "social", tarifas: "economia", energia: "ambiente", inseguridad: "seguridad", salud: "salud", educacion: "educacion", exterior: "exterior", imagen: "institucional" };
const PALABRA_AREA_LEY = { economia: "economia", tributaria: "impuesto", social: "plan social", laboral: "trabajadores", seguridad: "seguridad", salud: "salud", educacion: "educacion", ambiente: "ambiente", exterior: "tratado", institucional: "transparencia", penal: "delitos", electoral: "electoral", derechos: "derechos" };

const _interpretarLeyBase = typeof interpretarLey === "function" ? interpretarLey : null;
if (_interpretarLeyBase) interpretarLey = function (texto, base) {
  const N = normCerebro(texto);
  const local = typeof esLocal === "function" && esLocal();
  // "financiada con deuda" dice cómo se paga, no de qué trata
  const tp = N.t.replace(/\b(financiad\w*|pagad\w*|cubiert\w*|solventad\w*) con (deuda|bonos|endeudamiento|emision)\b/g, " ");
  const P = PATRONES_LEY.find(x => x.re.test(tp));
  let out = _interpretarLeyBase(N.t, base);
  // no entendió el tema: el patrón o el cerebro del Jefe de Gabinete saben de qué se trata
  if (out.noEntendi) {
    const R = entenderPedido(N);
    const area = P && P.piezas.area ? P.piezas.area : R.G ? AREA_JG_A_LEY[R.G.area] : null;
    if (area) {
      out = _interpretarLeyBase(`${N.t} ${PALABRA_AREA_LEY[area] || ""}`, base);
      if (out.piezas && !out.noEntendi) {
        out.piezas.area = local && typeof AREA_LOCAL_EQ !== "undefined" && AREA_LOCAL_EQ[area] ? AREA_LOCAL_EQ[area] : area;
        if (!P || !P.piezas.objetivo) out.piezas.objetivo = R.I && /bajar|frenar|recort|controlar|reforma/.test(R.I.id) ? "regular" : (out.piezas.objetivo || "programa");
        const tema = (P && P.tema) || (R.G ? R.G.nombre : "");
        out.entendido = [`${((OBJETIVOS_LEY.find(o => o.id === out.piezas.objetivo) || {}).nombre || out.piezas.objetivo).toLowerCase()} sobre ${tema}`, ...(out.entendido || []).slice(1)];
        out.dudas = (out.dudas || []).filter(d => !/no me quedó claro qué hace/i.test(d));
        if (tema) out.piezas.tema = tema;
      }
    }
  }
  // conserva las palabras del jugador para el objeto y el título
  out.texto = String(texto || "").trim();
  if (out.piezas && !out.noEntendi) { out.piezas.objeto = objetoDeTexto(texto); if (!out.piezas.tema) out.piezas.tema = temaDe(out.piezas.objeto); }
  out.info = out.info || [];
  if (P && !out.noEntendi && out.piezas) {
    const pz = out.piezas;
    if (P.piezas.area && !(local && ["electoral", "penal", "exterior", "constitucional", "federal"].includes(P.piezas.area))) pz.area = P.piezas.area;
    if (P.piezas.objetivo) pz.objetivo = P.piezas.objetivo;
    if (P.piezas.destinatario && (!pz.destinatario || pz.destinatario === "todos")) pz.destinatario = P.piezas.destinatario;
    if (P.tema) pz.tema = P.tema;
    if (P.piezas.fin) { pz.fin = P.piezas.fin; out.entendido = (out.entendido || []).filter(e => !/^financiada/i.test(e)); }
    const nomObj = (OBJETIVOS_LEY.find(o => o.id === pz.objetivo) || {}).nombre || pz.objetivo;
    out.entendido = [`${nomObj.toLowerCase()} sobre ${P.tema || ((typeof AREAS_LEY !== "undefined" && AREAS_LEY[pz.area]) || pz.area).toLowerCase()}`, ...(out.entendido || []).slice(1)];
    out.dudas = (out.dudas || []).filter(d => !/no me quedó claro qué hace|lo básico/i.test(d));
    if (P.nota) out.info.push(P.nota);
    if (P.catalogo && !local && typeof MEDIDAS !== "undefined") { const m = MEDIDAS.find(x => x.id === P.catalogo); if (m) out.info.push(`En el catálogo de medidas ya hay un proyecto armado parecido: «${m.nombre}». Podés usar ese o seguir con el tuyo.`); }
  }
  if (N.correcciones.length && !out.noEntendi) out.info.push(`Leí ${N.correcciones.map(c => `«${c.a}» donde escribiste «${c.de}»`).join(", ")}.`);
  return out;
};

// lista compacta del catálogo: la usa el enchufe opcional de IA (ia.js) para traducir pedidos raros
function catalogoIntenciones() {
  const E0 = { cond: [], paises: [], t: "", original: "", grupo: null, impuesto: null, acreedor: null, pct: null, inst: null, plazo: { id: "normal", txt: "" } };
  return INTENCIONES.map(I => ({ id: I.id, que: I.entendido(E0, hoyEco()) }));
}
