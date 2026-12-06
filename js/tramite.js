// =============================================================
//  VALDORA - Trámite parlamentario realista (pedido de Federico)
//  Cada proyecto propio (ordenanza, ley provincial o ley nacional)
//  se vuelve un expediente que avanza mes a mes:
//   1. Mesa de entradas: número de expediente y giro a una, dos o
//      tres comisiones según el tema (Hacienda si cuesta plata,
//      Asuntos Constitucionales si toca instituciones).
//   2. Comisiones: cada una tiene presidente de un bloque y vocales
//      repartidos por D'Hondt. El presidente decide si lo pone en el
//      temario; el dictamen de mayoría necesita la firma de más de la
//      mitad de los miembros. La comisión puede pedir cambios.
//   3. Orden del día: el dictamen espera las observaciones y se vota
//      en la sesión del mes siguiente, en general y en particular
//      (los artículos polémicos pueden caerse con una mayoría justa).
//   4. Cámara revisora (Congreso): vuelve a pasar por comisiones; si
//      lo modifica, vuelve a la de origen, que acepta los cambios o
//      insiste con su texto con la misma mayoría (art. 81).
//  Pedidos que se pueden hacer sobre un expediente: mandar a un
//  funcionario (o exponer vos) en la comisión, negociar con un bloque
//  (obras, cargos o cambios al texto), moción de preferencia, moción
//  de emplazamiento a las comisiones, sobre tablas y retirar.
//  Además, los cuerpos mandan pedidos de informes al Ejecutivo y el
//  jefe de bloque puede presentar pedidos de informes y declaraciones.
// =============================================================

// ---------- Comisiones de cada cuerpo ----------
const COM_SEN_NOMBRE = { presupuesto: "Presupuesto y Hacienda", constitucionales: "Asuntos Constitucionales", penal: "Justicia y Asuntos Penales", general: "Legislación General", trabajo: "Trabajo y Previsión Social", exteriores: "Relaciones Exteriores y Culto", salud: "Salud", educacion: "Educación y Cultura", federal: "Coparticipación Federal de Impuestos", ambiente: "Ambiente y Desarrollo Sustentable" };
const COM_LEGISLATURA = [
  { id: "hacienda", nombre: "Hacienda, Presupuesto y Cuentas", areas: ["tributaria", "economia"] },
  { id: "constitucionales", nombre: "Asuntos Constitucionales y Juicio Político", areas: ["constitucional", "electoral", "institucional"] },
  { id: "general", nombre: "Legislación General", areas: ["penal", "derechos", "provincial", "laboral"] },
  { id: "seguridad", nombre: "Seguridad y Justicia", areas: ["seguridad"] },
  { id: "educacion", nombre: "Educación, Ciencia y Tecnología", areas: ["educacion"] },
  { id: "salud", nombre: "Salud Pública y Desarrollo Social", areas: ["salud", "social"] },
  { id: "municipales", nombre: "Asuntos Municipales y Federales", areas: ["federal"] },
  { id: "produccion", nombre: "Producción, Ambiente y Economías Regionales", areas: ["ambiente"] },
];
const COM_CONCEJO = [
  { id: "hacienda", nombre: "Hacienda y Presupuesto", areas: ["tributaria", "economia"] },
  { id: "gobierno", nombre: "Gobierno, Legislación y Asuntos Constitucionales", areas: ["institucional", "federal", "constitucional", "electoral", "penal", "derechos"] },
  { id: "obras", nombre: "Obras y Servicios Públicos", areas: ["ambiente"] },
  { id: "planeamiento", nombre: "Planeamiento y Desarrollo Urbano", areas: [], ids: ["codigoUrbano", "ferias", "apps"] },
  { id: "social", nombre: "Acción Social, Salud y Educación", areas: ["social", "salud", "educacion"] },
  { id: "seguridad", nombre: "Seguridad Ciudadana y Tránsito", areas: ["seguridad"] },
];
const MODOS_NEG_TR = {
  obras: { n: "Obras para sus distritos", d: "Sale de la caja (o del déficit): los más votos", b: 0.12, acuerdo: 28 },
  cargos: { n: "Cargos en el Estado", d: "Lugares en organismos: cuesta legitimidad", b: 0.08, acuerdo: 24 },
  cambios: { n: "Aceptar sus cambios al texto", d: "El proyecto se acerca a su ideología", b: 0.18, acuerdo: 20 },
};

function estadoTramite() {
  if (!S.tramite) S.tramite = { informes: [], n: 0, ignorados: 0, informesLeg: [], declMes: 0 };
  return S.tramite;
}

function listaComisiones(ctx, cam) {
  if (ctx.modo === "local") return ctx.cuerpo === "leg" ? COM_LEGISLATURA : COM_CONCEJO;
  return COMISIONES_LEG.map(c => ({ id: c.id, nombre: cam === "sen" ? (COM_SEN_NOMBRE[c.id] || c.nombre) : c.nombre, areas: c.areas }));
}
function tamComision(ctx, cam, id) {
  const impar = n => n % 2 ? n : n + 1;
  if (ctx.modo === "local") {
    const t = ctx.tot.dip || 9;
    return ctx.cuerpo === "leg" ? impar(R.clamp(Math.round(t / 4), 5, 11)) : impar(R.clamp(Math.round(t / 3), 3, 7));
  }
  if (cam === "sen") return id === "presupuesto" ? 19 : 17;
  return id === "presupuesto" ? 49 : 31;
}
function bancasCam(ctx, cam) { return (cam === "sen" ? ctx.sen : ctx.dip) || {}; }

// reparto D'Hondt de los lugares de una comisión
function dhondtTr(bancas, n) {
  const r = {}, ks = Object.keys(bancas).filter(k => bancas[k] > 0);
  ks.forEach(k => r[k] = 0);
  for (let i = 0; i < n; i++) {
    let mejor = null, q = -1;
    for (const k of ks) { const c = bancas[k] / (r[k] + 1); if (c > q) { q = c; mejor = k; } }
    if (mejor) r[mejor]++;
  }
  return r;
}
function miembrosComision(ctx, g) { return dhondtTr(bancasCam(ctx, g.cam), tamComision(ctx, g.cam, g.id)); }

function presidenteComision(ctx, cam, id, prevision) {
  if (ctx.modo === "leg" && cam === ctx.propia && S.pl && S.pl.comisiones && S.pl.comisiones[id] === "pres") return S.jugador.partido;
  const b = bancasCam(ctx, cam);
  const ks = Object.keys(b).filter(k => b[k] > 0);
  if (prevision) return ks.sort((x, y) => b[y] - b[x])[0]; // para el pronóstico: el bloque más grande, sin tirar dados
  // los bloques grandes se quedan con las presidencias; Presupuesto y Constitucionales casi siempre son del más grande
  const w = ks.map(k => Math.pow(b[k], ["presupuesto", "hacienda", "constitucionales"].includes(id) ? 2.2 : 1.5) * (ctx.modo === "leg" && k === ctx.yo ? 0.6 : 1));
  let x = R.rand() * w.reduce((a, v) => a + v, 0);
  for (let i = 0; i < ks.length; i++) { x -= w[i]; if (x <= 0) return ks[i]; }
  return ks[0];
}

// a qué comisiones va un proyecto (giro)
function girosPara(ley, ctx, cam, prevision = false) {
  const lista = listaComisiones(ctx, cam);
  const ids = [];
  const cab = lista.find(c => (c.ids || []).includes(ley.baseId)) || lista.find(c => c.areas.includes(ley.area)) || lista.find(c => ["general", "gobierno"].includes(c.id)) || lista[0];
  ids.push(cab.id);
  const local = ctx.modo === "local";
  const cuesta = local ? (ley.ef && ley.ef.caja < 0) || ley.materia === "tributaria" : (ley.costo || 0) > 0.04 || (ley.ef && ley.ef.deficit > 0) || ley.materia === "tributaria";
  const hac = lista.find(c => ["presupuesto", "hacienda"].includes(c.id));
  if (cuesta && hac && !ids.includes(hac.id)) ids.push(hac.id);
  const inst = lista.find(c => ["constitucionales", "gobierno"].includes(c.id));
  if (inst && !ids.includes(inst.id) && (ley.delegacion || ["constitucional", "electoral", "penal", "magistratura"].includes(ley.materia))) ids.push(inst.id);
  return ids.slice(0, 3).map(id => {
    const c = lista.find(x => x.id === id);
    return { id, nombre: c.nombre, cam, pres: presidenteComision(ctx, cam, id, prevision), dict: false, bonus: 0, reuniones: 0, ultimo: "" };
  });
}

function numeroExp(ctx) {
  const anio = typeof anioDeMes === "function" ? anioDeMes(S.mes || 1) : 2027;
  const n = 1000 + Math.floor(R.rand() * 8000);
  if (ctx.modo === "local") return ctx.cuerpo === "leg" ? `Expte. ${n} (Poder Ejecutivo)` : `Expte. ${n}/${String(anio).slice(2)} (Departamento Ejecutivo)`;
  if (ctx.modo === "nac") return `Expte. ${n}-PE-${anio}`;
  return `Expte. ${n}-${ctx.propia === "sen" ? "S" : "D"}-${anio}`;
}

function crearExpediente(ley, ctx) {
  ley.exp = { num: numeroExp(ctx), fase: "comision", enRevisora: false, camRev: null, giros: girosPara(ley, ctx, ley.camara), desdeFase: S.mes, acuerdos: {}, fallas: {}, apoyoCom: 0, preferencia: 0, emplazado: 0, prefUsada: false, emplUsado: false, funcMes: 0, pedidoCambios: null, vuelta: null, ordenMes: 0, hist: [] };
  return ley.exp;
}
function camActual(ley) { const X = ley.exp; return X && X.enRevisora ? X.camRev : ley.camara; }
function nombrePres(k) { return PARTIDOS[k] ? PARTIDOS[k].corto : k; }
function notaTr(titulo, texto, ok = true) { return { tipo: "nota", titulo, texto, ok }; }
function histExp(ley, txt) { if (ley.exp) { ley.exp.hist.push({ mes: S.mes, txt }); if (ley.exp.hist.length > 14) ley.exp.hist.shift(); } }

// el bloque k con los acuerdos que cerraste para este proyecto
function acuerdoTr(ley, k) { return ley && ley.exp && ley.exp.acuerdos ? (ley.exp.acuerdos[k] || 0) : 0; }
probBloqueLey = (orig => function (k, ley, ctx, extra = 0, insistencia = false) {
  return orig(k, ley, ctx, extra + acuerdoTr(ley, k), insistencia);
})(probBloqueLey);

// en el modo legislador, los acuerdos de la mesa de negociación también pesan en las firmas
function conAcuerdosLeg(ley, ctx, fn) {
  if (ctx.modo !== "leg" || !S.pl || !S.pl.neg) return fn();
  const N = S.pl.neg["ley:" + ley.uid];
  if (!N || !N.bloques) return fn();
  const viejo = { ...S.relBloques };
  for (const k in N.bloques) S.relBloques[k] = (S.relBloques[k] || 0) + N.bloques[k];
  try { return fn(); } finally { S.relBloques = viejo; }
}

// ---------- Comisión: ¿lo trata? ¿firman? ----------
function pTratarComision(ley, g, ctx) {
  const X = ley.exp;
  if (X.emplazado && X.emplazado >= S.mes) return 1;
  let p = 0.22;
  if (g.pres === ley.autor) p += 0.4;
  else {
    const P = PARTIDOS[g.pres] || { ideo: 50 };
    p += (1 - Math.abs((P.ideo || 50) - ley.ideo) / 40) * 0.2;
    p += ctx.rel(g.pres) / 300;
    if (g.pres === ctx.ofi && ley.autor !== ctx.ofi) p -= 0.15; // el oficialismo cajonea lo ajeno
    if (X.acuerdos[g.pres]) p += 0.2;
  }
  if (X.preferencia && X.preferencia >= S.mes) p += 0.25;
  if (ley.urgencia) p += 0.1;
  p += g.bonus / 100 + X.apoyoCom / 150;
  p -= ((typeof magLey === "function" ? magLey(ley) : 3) - 3) * 0.05;
  if (X.giros.length >= 3) p -= 0.08;
  // el temario está lleno: cada proyecto propio más en trámite compite por la misma agenda
  const enCola = estadoLeyes().tram.filter(l => l.propia && l.exp && l.exp.fase === "comision").length;
  p -= Math.max(0, enCola - 1) * 0.06;
  if (typeof anioElectoral === "function" && anioElectoral()) p -= 0.1; // en año electoral el Congreso casi no sesiona
  if (ctx.modo === "leg" && typeof ajusteDictamenNeg === "function") p += ajusteDictamenNeg("ley:" + ley.uid) * 0.6;
  return R.clamp(p, 0.03, 0.95);
}
function extraFirmas(ley, g) { const X = ley.exp; return (ley.extra || 0) + X.apoyoCom * 0.5 + g.bonus * 0.5 + (X.emplazado && X.emplazado >= S.mes ? 8 : 0); }
function firmasEsperadas(ley, g, ctx) {
  const m = miembrosComision(ctx, g);
  return conAcuerdosLeg(ley, ctx, () => Object.keys(m).reduce((a, k) => a + m[k] * probBloqueLey(k, ley, ctx, extraFirmas(ley, g)), 0));
}
function reunionComision(ley, g, ctx) {
  const m = miembrosComision(ctx, g);
  const tam = Object.values(m).reduce((a, v) => a + v, 0);
  const maj = Math.floor(tam / 2) + 1;
  let firmas = 0;
  conAcuerdosLeg(ley, ctx, () => {
    for (const k in m) {
      if (!m[k]) continue;
      const p = probBloqueLey(k, ley, ctx, extraFirmas(ley, g));
      const disc = ctx.disc(k);
      firmas += R.rand() < p ? m[k] : Math.round(m[k] * (1 - disc) * 0.5);
    }
  });
  return { firmas, maj, tam };
}

// un mes de trabajo en comisiones (las de la cámara donde está el expediente)
function tratarEnComision(ley, ctx) {
  const X = ley.exp, pasos = [];
  let novedad = false, tipo = "info";
  const nomCam = nombreCuerpo(camActual(ley), ctx);
  for (const g of X.giros) {
    if (g.dict) continue;
    if (X.pedidoCambios && X.pedidoCambios.id === g.id) continue; // espera tu respuesta
    const pt = pTratarComision(ley, g, ctx);
    if (R.rand() >= pt) {
      g.ultimo = g.pres === ley.autor ? "No hubo reunión este mes." : `${nombrePres(g.pres)} no lo puso en el temario.`;
      continue;
    }
    g.reuniones++;
    const r = reunionComision(ley, g, ctx);
    if (r.firmas >= r.maj) {
      g.dict = true; novedad = true;
      const conCambios = r.firmas < r.maj + Math.max(1, Math.round(r.tam * 0.1)) && R.rand() < 0.5;
      if (conCambios) { moderarLey(ley, 0.9, 0.92); }
      g.ultimo = `Dictamen de mayoría con ${r.firmas} de ${r.tam} firmas${conCambios ? ", con modificaciones al texto" : ""}.`;
      pasos.push(notaTr(`Comisión de ${g.nombre}`, g.ultimo, true));
      histExp(ley, `${g.nombre} (${nomCam}): ${g.ultimo}`);
    } else if (r.firmas >= Math.ceil(r.maj * 0.75)) {
      X.pedidoCambios = { id: g.id, mes: S.mes, firmas: r.firmas, maj: r.maj };
      g.ultimo = `Faltan ${r.maj - r.firmas} firmas: la comisión pide cambios para firmar.`;
      novedad = true; tipo = "aviso";
      pasos.push(notaTr(`Comisión de ${g.nombre}`, `Se reunió y juntó ${r.firmas} de las ${r.maj} firmas. Los vocales piden cambios al texto para firmar el dictamen. Decidí si los aceptás.`, false));
      histExp(ley, `${g.nombre}: pide cambios (${r.firmas}/${r.maj} firmas).`);
    } else {
      g.ultimo = `Se trató, pero solo ${r.firmas} de ${r.maj} firmas: dictamen de minoría.`;
      pasos.push(notaTr(`Comisión de ${g.nombre}`, g.ultimo, false));
      histExp(ley, `${g.nombre}: ${g.ultimo}`);
    }
  }
  if (X.giros.every(g => g.dict)) {
    X.fase = "orden"; X.ordenMes = S.mes; novedad = true; tipo = "bueno";
    histExp(ley, `Con dictamen: entra en el orden del día de ${nomCam}.`);
    return { pasos, novedad, tipo, dictamen: true, msg: `Tiene dictamen de ${X.giros.length > 1 ? "todas las comisiones" : "comisión"}: entra en el orden del día y se vota en la próxima sesión de ${nomCam}.` };
  }
  const faltan = X.giros.filter(g => !g.dict).map(g => g.nombre);
  return { pasos, novedad, tipo, dictamen: false, msg: `Sigue en comisión (falta dictamen de ${faltan.join(" y ")}).` };
}

function moderarLey(ley, fIdeo, fEf) {
  ley.ideo = Math.round(50 + (ley.ideo - 50) * fIdeo);
  for (const k in ley.ef) ley.ef[k] *= fEf;
  if (ley.costo > 0) ley.costo = Math.round(ley.costo * fEf * 100) / 100;
}

// votación en particular: con una mayoría justa, los artículos polémicos se caen
const CLAUSULAS_POLEMICAS = [
  [/sanciones penales/i, "las sanciones penales", ley => { ley.judicial = Math.max(0, ley.judicial - 0.04); if (ley.ef.inseguridad) ley.ef.inseguridad *= 0.3; }],
  [/Delega/i, "la delegación de facultades", ley => { ley.delegacion = false; ley.judicial = Math.max(0, ley.judicial - 0.08); }],
  [/impuesto específico/i, "el impuesto que lo financiaba", (ley, ctx) => { if (ctx.modo === "local") ley.ef.caja = (ley.ef.caja || 0) - 2; else ley.costo = (ley.costo || 0) + 0.1; }],
  [/endeudamiento/i, "la autorización de deuda", (ley, ctx) => { if (ctx.modo === "local") ley.ef.caja = (ley.ef.caja || 0) - 2; else ley.costo = (ley.costo || 0) + 0.08; }],
  [/fondos va a las provincias/i, "el reparto de fondos a las provincias", ley => { ley.fondosGob = false; ley.gob = Math.max(0, (ley.gob || 0) - 6); }],
];
function votoParticular(ley, v, ctx) {
  const margen = (v.si - v.necesario) / Math.max(1, v.si + v.no);
  if (margen > 0.08) return null;
  const caidas = [];
  for (const [re, nombre, fx] of CLAUSULAS_POLEMICAS) {
    const i = (ley.clausulas || []).findIndex(c => re.test(c));
    if (i >= 0 && R.rand() < 0.5) { fx(ley, ctx); ley.clausulas.splice(i, 1); caidas.push(nombre); }
  }
  if (caidas.length) return notaTr("Votación en particular", `Aprobado en general, pero en particular se cayeron ${caidas.join(" y ")}.`, false);
  if (R.rand() < 0.35) { for (const k in ley.ef) ley.ef[k] *= 0.9; return notaTr("Votación en particular", "En particular se aprobaron cambios en varios artículos: la ley sale un poco más moderada.", false); }
  return null;
}

// ---------- Enganches con el motor de leyes ----------
pDictamen = (orig => function (ley, ctx, c) {
  if (ley && ley._dictamenListo) return 1;
  return orig(ley, ctx, c);
})(pDictamen);

avanzarLey = (orig => function (ley, primera = false, sobreTablas = false) {
  if (!ley || !ley.propia) return orig(ley, primera, sobreTablas);
  const ctx = ctxLey();
  if (primera && !ley.exp) {
    const X = crearExpediente(ley, ctx);
    const giros = X.giros.map(g => `${g.nombre} (preside ${nombrePres(g.pres)})`);
    histExp(ley, `Ingresó como ${X.num} y se giró a ${X.giros.map(g => g.nombre).join(", ")}.`);
    const texto = `Ingresó por mesa de entradas como ${X.num} y se giró a ${giros.length === 1 ? "la comisión de " + giros[0] : giros.length + " comisiones: " + giros.join(", ")}.${giros.length >= 3 ? " Con tres giros, sacarle dictamen va a costar." : ""} Sin dictamen no llega al recinto: las comisiones lo tratan a partir del mes que viene.`;
    return { msg: texto, pasos: [notaTr("Mesa de entradas", texto, true)], tipo: "info", sigue: true };
  }
  if (!ley.exp) return orig(ley, primera, sobreTablas);
  // con expediente: solo se vota si tiene dictamen, si vuelve de la revisora o si es sobre tablas
  if (!sobreTablas && !["orden", "vuelta"].includes(ley.exp.fase)) {
    const r = tratarEnComision(ley, ctx);
    return { msg: r.msg, pasos: r.pasos, tipo: r.tipo, sigue: true, novedad: r.novedad };
  }
  ley._dictamenListo = !sobreTablas;
  let r;
  try { r = orig(ley, false, sobreTablas); } finally { delete ley._dictamenListo; }
  if (r && r.pasos) r.pasos = r.pasos.filter(p => p.tipo !== "comision");
  return r;
})(avanzarLey);

votarTramite = (orig => function (ley, ctx, pasos, sobreTablas) {
  const X = ley && ley.exp;
  if (!X) return orig(ley, ctx, pasos, sobreTablas);
  const extra = ley.extra || 0;
  // vuelve de la revisora con cambios (art. 81)
  if (X.fase === "vuelta" && X.vuelta) {
    const V = X.vuelta, nomO = nombreCuerpo(ley.camara, ctx);
    const insistir = V.decision === "insistir";
    if (!insistir) moderarLey(ley, 0.85, 0.85);
    const may = insistir ? (V.dosTercios ? { tipo: "dosTercios" } : { tipo: "absoluta" }) : { tipo: "simple" };
    const v = votarCuerpoLey(ley.camara, ley, ctx, { extra: extra + (insistir ? 0 : 12), mayoria: may, dosTercios: insistir && V.dosTercios ? "presentes" : undefined, etiqueta: insistir ? "insistencia en el texto original" : "acepta las modificaciones" });
    if (insistir && !V.dosTercios) { v.necesario = Math.floor((v.si + v.no) / 2) + 1; v.aprobado = v.quorum && v.si >= v.necesario; }
    pasos.push(v);
    X.vuelta = null;
    if (!v.aprobado) {
      if (insistir) { moderarLey(ley, 0.85, 0.85); return promulgacion(ley, ctx, pasos, `${nomO} no juntó la mayoría para insistir: queda sancionado el texto de la revisora (art. 81).`); }
      return cerrarLey(ley, "rech", pasos, `${nomO} no aceptó las modificaciones de la revisora.`);
    }
    return promulgacion(ley, ctx, pasos, insistir ? `${nomO} insistió con su texto original con la mayoría necesaria (art. 81).` : `${nomO} aceptó las modificaciones de la revisora: sanción definitiva.`);
  }
  const cam = camActual(ley), nom = nombreCuerpo(cam, ctx);
  const opt = sobreTablas ? { extra, dosTercios: "presentes", etiqueta: "sobre tablas" } : { extra, etiqueta: X.enRevisora ? "cámara revisora" : undefined };
  const v = votarCuerpoLey(cam, ley, ctx, opt);
  pasos.push(v);
  if (X.enRevisora) {
    const dosT = v.si >= Math.ceil((v.si + v.no) * 2 / 3);
    const cerca = !v.aprobado && v.quorum && v.si >= v.necesario * 0.85;
    const justo = v.aprobado && v.si < v.necesario * 1.12;
    if ((cerca && R.rand() < 0.6) || (justo && R.rand() < 0.5)) {
      moderarLey(ley, 0.85, 0.85);
      X.fase = "vuelta"; X.enRevisora = false; X.vuelta = { mes: S.mes, dosTercios: dosT && v.aprobado, decision: null };
      const nomO = nombreCuerpo(ley.camara, ctx);
      const txt = `${nom} lo aprobó con modificaciones${X.vuelta.dosTercios ? " por dos tercios" : ""}: vuelve a ${nomO}, que puede aceptar los cambios o insistir con el texto original${X.vuelta.dosTercios ? " (para insistir necesita dos tercios)" : " con mayoría absoluta"} (art. 81).`;
      pasos.push(notaTr("Vuelve a la cámara de origen", txt, true));
      histExp(ley, txt);
      return { msg: txt, pasos, tipo: "aviso", sigue: true, novedad: true };
    }
    if (!v.aprobado) return cerrarLey(ley, "rech", pasos, `Tenía media sanción, pero ${nom} lo rechazó${v.quorum ? "" : " (no hubo quórum)"}. No puede volver a tratarse este año (art. 81).`);
    const part = votoParticular(ley, v, ctx); if (part) pasos.push(part);
    return promulgacion(ley, ctx, pasos, `${nom} lo aprobó sin cambios: sanción definitiva.`);
  }
  if (!v.aprobado) return cerrarLey(ley, "rech", pasos, `${nom} lo rechazó${v.quorum ? "" : " (no hubo quórum)"}.`);
  const part = votoParticular(ley, v, ctx); if (part) pasos.push(part);
  if (ctx.bicameral) {
    X.enRevisora = true; X.camRev = cam === "dip" ? "sen" : "dip"; X.fase = "comision"; X.desdeFase = S.mes;
    X.giros = girosPara(ley, ctx, X.camRev); X.pedidoCambios = null; X.preferencia = 0; X.emplazado = 0; X.prefUsada = false; X.emplUsado = false; X.apoyoCom = 0;
    const nomR = nombreCuerpo(X.camRev, ctx);
    const txt = `Media sanción en ${nom}${sobreTablas ? " (sobre tablas)" : ""}. Pasa a ${nomR}, que lo gira a ${X.giros.map(g => g.nombre).join(", ")}.`;
    histExp(ley, txt);
    return { msg: txt, pasos, tipo: "bueno", sigue: true, novedad: true };
  }
  return promulgacion(ley, ctx, pasos, `${nom} lo sancionó${sobreTablas ? " sobre tablas" : ""}.`);
})(votarTramite);

// ---------- Paso mensual de los expedientes ----------
procesarLeyesMes = (orig => function () {
  const E = estadoLeyes(), ctx = ctxLey(), ev = [];
  // partidas viejas: los proyectos propios sin expediente lo reciben ahora
  for (const l of E.tram) if (l.propia && !l.exp) crearExpediente(l, ctx);
  const mios = E.tram.filter(l => l.exp);
  E.tram = E.tram.filter(l => !l.exp);
  let res;
  try { res = orig(); } finally { E.tram = [...mios, ...E.tram]; }
  for (const ley of mios) {
    if (!E.tram.includes(ley)) continue;
    const X = ley.exp;
    if (S.mes - ley.desde >= CADUCIDAD_MESES && X.fase !== "vuelta") {
      E.tram = E.tram.filter(x => x !== ley); ley.estado = "caduco"; ley.hasta = S.mes; E.rech.push(ley);
      ev.push({ titulo: "Proyecto caducado", texto: `"${ley.nombre}" (${X.num}) perdió estado parlamentario: pasaron dos años sin sanción.`, tipo: "malo" });
      continue;
    }
    if (X.pedidoCambios && X.pedidoCambios.mes < S.mes - 1) { X.pedidoCambios = null; histExp(ley, "No respondiste el pedido de cambios: la comisión lo volvió a cajonear."); }
    if (X.fase === "vuelta" && X.vuelta && X.vuelta.mes < S.mes) {
      if (!X.vuelta.decision) X.vuelta.decision = "aceptar";
      const r = avanzarLey(ley);
      ev.push({ titulo: `Tu proyecto vuelve a ${nombreCuerpo(ley.camara, ctx)}`, texto: r.msg, pasos: r.pasos, tipo: r.tipo, decision: r.decision });
      continue;
    }
    if (X.fase === "orden" && X.ordenMes < S.mes) {
      const r = avanzarLey(ley);
      ev.push({ titulo: `Se votó tu proyecto: ${ley.nombre}`, texto: r.msg, pasos: r.pasos, tipo: r.tipo, decision: r.decision });
      continue;
    }
    if (X.fase === "comision") {
      const r = avanzarLey(ley);
      if (r.novedad) ev.push({ titulo: `Comisiones: ${ley.nombre}`, texto: r.msg, pasos: r.pasos, tipo: r.tipo });
    }
  }
  return [...(res || []), ...ev, ...procesarInformes(ctx)];
})(procesarLeyesMes);

// ---------- Pedidos sobre un expediente ----------
function leyTram(uid) { return estadoLeyes().tram.find(l => l.uid === uid && l.exp); }
function pagarPedido(tipo, fn) {
  const ctx = ctxLey();
  if (ctx.modo === "leg") {
    if (tipo === "funcionario") {
      if (!S.pl || S.pl.rondas <= 0) return { ok: false, msg: "No te quedan rondas de negociación este mes.", tipo: "aviso", pasos: [] };
      const r = fn(); if (!r || r.ok !== false) S.pl.rondas--; return r;
    }
    if (S.accionesLeg <= 0) return { ok: false, msg: "Ya usaste las acciones de este mes.", tipo: "aviso", pasos: [] };
    const r = fn(); if (!r || r.ok !== false) S.accionesLeg--; return r;
  }
  if (typeof conCasillero === "function") return conCasillero(1, fn);
  return fn();
}
function moverRel(k, d, ctx) {
  if (!k || k === S.jugador.partido) return;
  if (ctx.modo === "nac" && S.bloques[k]) S.bloques[k].relacion = R.clamp(S.bloques[k].relacion + d, -100, 100);
  else if (ctx.modo === "local") S.legRel[k] = (S.legRel[k] || 0) + d;
  else if (ctx.modo === "leg" && S.relBloques) S.relBloques[k] = R.clamp((S.relBloques[k] || 0) + d, -60, 80);
}
function opcionesPedido(ley) {
  const X = ley.exp, ctx = ctxLey(), enCom = X.fase === "comision";
  const exec = ctx.modo !== "leg";
  return {
    funcionario: enCom && X.funcMes !== S.mes,
    negociar: exec && ["comision", "orden"].includes(X.fase),
    preferencia: enCom && !X.prefUsada,
    emplazamiento: enCom && !X.emplUsado && X.giros.some(g => !g.dict),
    sobreTablas: ["comision", "orden"].includes(X.fase),
  };
}
// una moción de procedimiento se vota con menos carga ideológica que el proyecto
function votarMocion(ley, ctx, cam, may, etiqueta) {
  const l2 = { ...ley, ideo: Math.round(50 + (ley.ideo - 50) * 0.6), pop: (ley.pop || 0) + 1 };
  return votarCuerpoLey(cam, l2, ctx, { extra: (ley.extra || 0) + 10, mayoria: { tipo: may }, etiqueta });
}

function pedidoTramite(uid, tipo, a, b) {
  const ley = leyTram(uid);
  if (!ley) return { msg: "Ese expediente ya no está en trámite.", tipo: "aviso", pasos: [] };
  const X = ley.exp, ctx = ctxLey(), yo = S.jugador, cam = camActual(ley), nomCam = nombreCuerpo(cam, ctx);
  const ops = opcionesPedido(ley);
  if (tipo === "cambios") {
    const pc = X.pedidoCambios; if (!pc) return { msg: "La comisión no está esperando una respuesta.", tipo: "aviso", pasos: [] };
    const g = X.giros.find(x => x.id === pc.id); X.pedidoCambios = null;
    if (a === "aceptar") {
      moderarLey(ley, 0.82, 0.85); ley.pop = Math.round(((ley.pop || 0) + 0.5) * 10) / 10;
      if (g) { g.bonus += 25; g.ultimo = "Aceptaste los cambios: la firma del dictamen viene en camino."; }
      histExp(ley, `Aceptaste los cambios que pidió ${g ? g.nombre : "la comisión"}.`);
      return { msg: `Aceptaste los cambios de ${g ? g.nombre : "la comisión"}: el proyecto sale más moderado y con buenas chances de dictamen el mes que viene.`, tipo: "info", pasos: [] };
    }
    if (g) { g.ultimo = "Rechazaste los cambios: sigue sin las firmas."; moverRel(g.pres, -2, ctx); }
    histExp(ley, "Rechazaste los cambios de la comisión.");
    return { msg: "Defendiste el texto original. La comisión no firma por ahora; podés negociar o pedir un emplazamiento.", tipo: "info", pasos: [] };
  }
  if (tipo === "vuelta") {
    if (X.fase !== "vuelta" || !X.vuelta) return { msg: "El proyecto no está esperando esa decisión.", tipo: "aviso", pasos: [] };
    X.vuelta.decision = a === "insistir" ? "insistir" : "aceptar";
    const r = avanzarLey(ley);
    return { msg: r.msg, pasos: r.pasos, tipo: r.tipo, decision: r.decision };
  }
  if (tipo === "funcionario") {
    if (!ops.funcionario) return { msg: "Este mes ya fueron a la comisión por este proyecto.", tipo: "aviso", pasos: [] };
    return pagarPedido("funcionario", () => {
      X.funcMes = S.mes;
      const ok = R.rand() < R.clamp(0.45 + (yo.oratoria - 5) * 0.06 + (yo.gestion - 5) * 0.04, 0.15, 0.9);
      X.apoyoCom += ok ? 12 : 3;
      const quien = ctx.modo === "leg" ? "Expusiste" : ctx.modo === "local" ? (ctx.cuerpo === "leg" ? "El ministro del área expuso" : "El secretario del área expuso") : "El ministro del área expuso";
      if (!ok && ctx.modo !== "leg" && S.ind) S.ind.imagen -= 0.5;
      const txt = ok ? `${quien} en la reunión de comisión y respondió todas las preguntas: varios vocales se mostraron dispuestos a firmar.` : `${quien} en la comisión, pero se enredó con las preguntas de la oposición. Sumó poco.`;
      histExp(ley, txt);
      return { msg: txt, tipo: ok ? "bueno" : "malo", pasos: [] };
    });
  }
  if (tipo === "negociar") {
    if (!ops.negociar) return { msg: "En esta etapa no hay nada que negociar.", tipo: "aviso", pasos: [] };
    const k = a, M = MODOS_NEG_TR[b];
    if (!M || !PARTIDOS[k] || k === yo.partido) return { msg: "No se puede negociar eso.", tipo: "aviso", pasos: [] };
    if (X.fallas[k] === S.mes) return { msg: `El bloque ${PARTIDOS[k].corto} ya te dijo que no este mes.`, tipo: "aviso", pasos: [] };
    if (X.acuerdos[k] >= 40) return { msg: `Con el bloque ${PARTIDOS[k].corto} ya está todo cerrado para este proyecto.`, tipo: "aviso", pasos: [] };
    return pagarPedido("negociar", () => {
      const afin = Math.max(0, 1 - Math.abs((PARTIDOS[k].ideo || 50) - ley.ideo) / 50);
      const mag = typeof magLey === "function" ? magLey(ley) : 3;
      const ch = R.clamp(0.3 + ctx.rel(k) / 120 + (yo.negociacion - 5) * 0.05 + afin * 0.25 - mag * 0.03 + M.b, 0.08, 0.92);
      if (R.rand() >= ch) {
        X.fallas[k] = S.mes; moverRel(k, -2, ctx);
        histExp(ley, `El bloque ${PARTIDOS[k].corto} rechazó negociar (${M.n.toLowerCase()}).`);
        return { msg: `El bloque ${PARTIDOS[k].nombre} no aceptó: "${b === "cambios" ? "Los cambios no alcanzan" : "No nos vamos a vender por tan poco"}". Podés volver a intentar el mes que viene.`, tipo: "malo", pasos: [] };
      }
      X.acuerdos[k] = (X.acuerdos[k] || 0) + M.acuerdo;
      if (b === "obras") { if (ctx.modo === "nac") { S.ind.deficit += 0.04; Object.values(S.gobernadores || {}).filter(g => g.partido === k).forEach(g => g.relacion = R.clamp(g.relacion + 4, -100, 100)); } else S.ind.caja -= 2; }
      if (b === "cargos") { S.ind.legitimidad -= 1; S.ind.imagen -= 0.5; }
      if (b === "cambios") { ley.ideo = Math.round(ley.ideo + ((PARTIDOS[k].ideo || 50) - ley.ideo) * 0.3); for (const e in ley.ef) ley.ef[e] *= 0.9; }
      moverRel(k, 3, ctx);
      const txt = `Acuerdo con el bloque ${PARTIDOS[k].nombre} (${M.n.toLowerCase()}): se comprometen a acompañar el proyecto en la comisión y en el recinto.`;
      histExp(ley, txt);
      return { msg: txt, tipo: "bueno", pasos: [] };
    });
  }
  if (tipo === "preferencia") {
    if (!ops.preferencia) return { msg: "Ya pediste preferencia para este proyecto.", tipo: "aviso", pasos: [] };
    return pagarPedido("preferencia", () => {
      X.prefUsada = true;
      const v = votarMocion(ley, ctx, cam, "simple", "moción de preferencia");
      if (v.aprobado) { X.preferencia = S.mes + 2; histExp(ley, "Se aprobó una moción de preferencia: las comisiones tienen que tratarlo pronto."); return { msg: `${nomCam} aprobó la moción de preferencia: el proyecto queda primero en el temario de las comisiones por dos meses.`, tipo: "bueno", pasos: [v] }; }
      histExp(ley, "Se rechazó la moción de preferencia.");
      return { msg: `${nomCam} rechazó la moción de preferencia.`, tipo: "malo", pasos: [v] };
    });
  }
  if (tipo === "emplazamiento") {
    if (!ops.emplazamiento) return { msg: "Ya pediste emplazar a las comisiones por este proyecto.", tipo: "aviso", pasos: [] };
    return pagarPedido("emplazamiento", () => {
      X.emplUsado = true;
      const v = votarMocion(ley, ctx, cam, "absoluta", "emplazamiento a comisiones");
      const presis = [...new Set(X.giros.filter(g => !g.dict && g.pres !== yo.partido).map(g => g.pres))];
      if (v.aprobado) {
        X.emplazado = S.mes + 1; presis.forEach(k => moverRel(k, -6, ctx));
        histExp(ley, "Se emplazó a las comisiones: tienen que dictaminar en la próxima reunión.");
        return { msg: `${nomCam} emplazó a las comisiones con mayoría absoluta: están obligadas a reunirse y dictaminar el mes que viene. ${presis.length ? "A " + presis.map(nombrePres).join(" y ") + " no les gustó que les marquen la agenda." : ""}`, tipo: "bueno", pasos: [v] };
      }
      presis.forEach(k => moverRel(k, -3, ctx));
      histExp(ley, "Fracasó el emplazamiento a las comisiones.");
      return { msg: `No juntaste la mayoría absoluta para emplazar a las comisiones.`, tipo: "malo", pasos: [v] };
    });
  }
  return { msg: "", tipo: "info", pasos: [] };
}

function pendientesTramite() {
  if (!S || !S.leyes) return 0;
  const n = (S.leyes.tram || []).filter(l => l.exp && (l.exp.pedidoCambios || (l.exp.fase === "vuelta" && l.exp.vuelta && !l.exp.vuelta.decision))).length;
  return n + ((S.tramite && S.tramite.informes) || []).filter(i => i.estado === "pendiente").length;
}

// pronóstico de las comisiones para la ficha del redactor
function preverGiros(ley) {
  const ctx = ctxLey(), l = JSON.parse(JSON.stringify(ley));
  l.camara = camaraOrigen(l, ctx).c;
  const giros = girosPara(l, ctx, l.camara, true);
  return giros.map(g => {
    const tam = tamComision(ctx, g.cam, g.id);
    l.exp = { acuerdos: {}, apoyoCom: 0, emplazado: 0, giros };
    return { ...g, tam, maj: Math.floor(tam / 2) + 1, esperadas: Math.round(firmasEsperadas(l, g, ctx)) };
  });
}
// =============================================================
//  Pedidos de informes
// =============================================================
const TEMAS_INFORME = {
  intendente: ["las contrataciones directas de la Secretaría de Obras", "el estado de la deuda flotante con proveedores", "el servicio de recolección de residuos", "el gasto en pauta publicitaria", "el aumento de la planta de personal", "el plan de bacheo y alumbrado", "las habilitaciones comerciales"],
  gobernador: ["la ejecución del presupuesto provincial", "el uso de los fondos de la coparticipación a municipios", "las licitaciones de la obra pública", "el gasto en pauta oficial", "la situación de la caja de jubilaciones", "el plan provincial de seguridad", "los nombramientos en el Estado"],
  nac: ["el uso de los fondos reservados", "la ejecución del Presupuesto", "las reservas del Banco Central", "la distribución de los ATN a las provincias", "los subsidios a la energía y el transporte", "las contrataciones de la obra pública", "el gasto en pauta oficial"],
};
function temaInforme(ctx) {
  const lista = ctx.modo === "nac" ? TEMAS_INFORME.nac : TEMAS_INFORME[S.cfg.objetivo] || TEMAS_INFORME.intendente;
  if (S.ind && S.ind.inseguridad > 60) return ctx.modo === "nac" ? "el plan nacional contra el narcotráfico" : "el plan de seguridad y las cámaras";
  return R.pick(lista);
}
function shareOposicion(ctx) {
  const b = ctx.dip || {}; const tot = ctx.tot.dip || 1;
  return Object.keys(b).filter(k => k !== S.jugador.partido).reduce((a, k) => a + (b[k] || 0), 0) / tot;
}
function cuerpoInf(ctx) { return ctx.modo === "local" ? (ctx.cuerpo === "leg" ? "La Legislatura" : "El Concejo Deliberante") : "La Cámara de Diputados"; }
function moverRelOposicion(d, ctx) { for (const k of Object.keys(ctx.dip || {})) moverRel(k, d, ctx); }

function procesarInformes(ctx) {
  if (ctx.modo === "leg") return procesarInformesLeg();
  const T = estadoTramite(), ev = [];
  // los que vencieron sin respuesta
  for (const i of T.informes.filter(x => x.estado === "pendiente" && x.plazo < S.mes)) {
    i.estado = "vencido"; T.ignorados++;
    S.ind.legitimidad -= 1.5; moverRelOposicion(-3, ctx);
    if (T.ignorados >= 2) {
      T.ignorados = 0; S.ind.imagen -= 2; S.ind.legitimidad -= 3;
      const txt = ctx.modo === "local"
        ? (ctx.cuerpo === "leg" ? "La Legislatura aprobó la interpelación de tu ministro: pasó una tarde respondiendo preguntas y la oposición habla de juicio político." : "El Concejo aprobó un llamado a sala: tu secretario tuvo que ir a dar explicaciones en sesión especial y la oposición se llevó los titulares.")
        : "Diputados aprobó la interpelación del Jefe de Gabinete (art. 71 y 101) y la oposición junta firmas para una moción de censura.";
      ev.push({ titulo: ctx.modo === "local" ? (ctx.cuerpo === "leg" ? "Interpelación" : "Llamado a sala") : "Interpelación en el Congreso", texto: txt, tipo: "malo" });
    } else ev.push({ titulo: "Pedido de informes sin respuesta", texto: `Venció el plazo para contestar el pedido de informes sobre ${i.tema}. ${cuerpoInf(ctx)} te acusa de esconder información.`, tipo: "malo" });
  }
  // un pedido nuevo: hace falta que la oposición junte la mayoría para aprobarlo
  const pend = T.informes.filter(x => x.estado === "pendiente").length;
  const sh = shareOposicion(ctx);
  // el pedido es un proyecto de resolución: si el oficialismo tiene mayoría propia, no prospera (y no se tira el dado)
  const prob = sh >= 0.5 ? 0.16 : sh > 0.45 ? 0.05 : 0;
  if (pend < 2 && prob > 0 && R.rand() < prob) {
    const tema = temaInforme(ctx);
    const autor = Object.keys(ctx.dip || {}).filter(k => k !== S.jugador.partido && (ctx.dip[k] || 0) > 0).sort((a, b) => ctx.dip[b] - ctx.dip[a])[0];
    T.informes.push({ uid: ++T.n, tema, autor, desde: S.mes, plazo: S.mes + 1, estado: "pendiente" });
    ev.push({ titulo: "Pedido de informes", texto: `${cuerpoInf(ctx)} aprobó un pedido de informes${autor && PARTIDOS[autor] ? ` impulsado por ${PARTIDOS[autor].corto}` : ""} sobre ${tema}. Tenés hasta fin del mes que viene para contestarlo (pestaña ${ctx.modo === "local" && ctx.cuerpo !== "leg" ? "Ordenanzas" : "Leyes"}).`, tipo: "aviso" });
  }
  if (T.informes.length > 12) T.informes = T.informes.slice(-12);
  return ev;
}

function responderInforme(uid, op) {
  const T = estadoTramite(), ctx = ctxLey(), yo = S.jugador;
  const i = T.informes.find(x => x.uid === uid && x.estado === "pendiente");
  if (!i) return { msg: "Ese pedido ya no espera respuesta.", tipo: "aviso", pasos: [] };
  if (op === "evasivas") {
    i.estado = "evasivo"; S.ind.legitimidad -= 1; moverRelOposicion(-3, ctx);
    if (R.rand() < 0.35) { T.informes.push({ uid: ++T.n, tema: i.tema, autor: i.autor, desde: S.mes, plazo: S.mes + 1, estado: "pendiente", reiterado: true }); return { msg: `Contestaste con generalidades. La oposición no se conformó y aprobó un nuevo pedido, más duro, sobre ${i.tema}.`, tipo: "malo", pasos: [] }; }
    return { msg: "Contestaste con generalidades. La oposición protesta, pero el tema se enfría.", tipo: "info", pasos: [] };
  }
  const fn = () => {
    if (op === "funcionario") {
      const ok = R.rand() < R.clamp(0.45 + (yo.oratoria - 5) * 0.07 + (yo.gestion - 5) * 0.03, 0.15, 0.9);
      i.estado = "respondido";
      if (ok) { S.ind.imagen += 1.5; S.ind.legitimidad += 2; moverRelOposicion(4, ctx); return { msg: `Mandaste al funcionario responsable a la comisión: contestó con datos sobre ${i.tema} y le sacó el tema a la oposición.`, tipo: "bueno", pasos: [] }; }
      S.ind.imagen -= 2; return { msg: `El funcionario fue a la comisión, pero no tenía los números y quedó expuesto. El video circula.`, tipo: "malo", pasos: [] };
    }
    i.estado = "respondido";
    if (R.rand() < (yo.gestion < 5 ? 0.3 : 0.1)) { S.ind.imagen -= 1.5; return { msg: `Contestaste por escrito, pero la respuesta mostró desprolijidades en ${i.tema} y la oposición las salió a mostrar.`, tipo: "malo", pasos: [] }; }
    S.ind.legitimidad += 1.5; moverRelOposicion(3, ctx);
    return { msg: `Contestaste por escrito y en término el pedido sobre ${i.tema}. Los bloques valoran la transparencia.`, tipo: "bueno", pasos: [] };
  };
  return typeof conCasillero === "function" ? conCasillero(1, fn) : fn();
}

// ---------- Jefe de bloque: pedidos de informes y declaraciones ----------
const DECLARACIONES = ["de beneplácito por el premio internacional de un científico de tu provincia", "de repudio a las amenazas contra un periodista", "de interés por la fiesta provincial de tu distrito", "de beneplácito por el ascenso del club de tu ciudad", "de preocupación por el cierre de una fábrica en tu provincia", "de adhesión al día de la lucha contra la trata"];
function apoyoResolucionLeg(contraOfi) {
  const yo = S.jugador, C = camLeg();
  let si = 0;
  for (const k in S.cam) {
    const n = S.cam[k] || 0; if (!n) continue;
    if (k === yo.partido) { si += n * (0.6 + S.leg2.disciplina / 250); continue; }
    if (contraOfi && k === S.presNac.partido) { si += n * 0.08; continue; }
    si += n * R.clamp(0.45 + (S.relBloques[k] || 0) / 100 + (R.rand() - 0.5) * 0.3, 0.05, 0.95);
  }
  return { si: Math.round(si), nec: Math.floor(C.total * 0.92 / 2) + 1 };
}
accionLeg = (orig => function (tipo, arg) {
  if (tipo !== "informes" && tipo !== "declaracion") return orig(tipo, arg);
  if (S.accionesLeg <= 0) return { msg: "Ya usaste las acciones de este mes.", tipo: "aviso" };
  const T = estadoTramite(), C = camLeg();
  if (tipo === "declaracion") {
    if (T.declMes === S.mes) return { msg: "Ya presentaste una declaración este mes: una más no suma nada.", tipo: "aviso" };
    S.accionesLeg--; T.declMes = S.mes;
    const tema = R.pick(DECLARACIONES);
    if (R.rand() < 0.9) { aplicarLeg({ imagen: 1, influencia: 1 }); for (const k in S.relBloques) S.relBloques[k] = R.clamp(S.relBloques[k] + 1, -60, 80); const msg = `${C.sen ? "El Senado" : "Diputados"} aprobó tu proyecto de declaración ${tema}. Poco costo y una buena foto en tu provincia.`; log(msg, "bueno"); return { msg, tipo: "bueno", pasos: [] }; }
    const msg = `Tu proyecto de declaración ${tema} quedó en comisión: alguien pidió revisarlo.`; log(msg, "info"); return { msg, tipo: "info", pasos: [] };
  }
  if ((T.informesLeg || []).filter(x => !x.resuelto).length >= 2) return { msg: "Ya tenés dos pedidos de informes esperando respuesta del Ejecutivo.", tipo: "aviso" };
  S.accionesLeg--;
  const tema = R.pick(TEMAS_INFORME.nac);
  const a = apoyoResolucionLeg(!S.oficialismo);
  if (S.oficialismo) {
    aplicarLeg({ relPres: -8, imagen: 1 });
    const msg = `Pediste informes a tu propio gobierno sobre ${tema}. La Casa Rosada lo toma como un mensaje: te muestra independiente, pero te enfría con el presidente.`;
    T.informesLeg.push({ tema, desde: S.mes, resp: S.mes + 2, resuelto: false }); log(msg, "info");
    return { msg, tipo: "info", pasos: [] };
  }
  if (a.si >= a.nec) {
    aplicarLeg({ imagen: 2, influencia: 2, relPres: -6 }); S.presNac.imagen = R.clamp(S.presNac.imagen - 1, 10, 80);
    T.informesLeg.push({ tema, desde: S.mes, resp: S.mes + 2, resuelto: false });
    const msg = `${C.sen ? "El Senado" : "Diputados"} aprobó tu pedido de informes al Poder Ejecutivo sobre ${tema} (${a.si} votos, hacían falta ${a.nec}). El Jefe de Gabinete tiene que contestar por escrito.`;
    log(msg, "bueno"); return { msg, tipo: "bueno", pasos: [] };
  }
  aplicarLeg({ influencia: -1 });
  const msg = `Tu pedido de informes sobre ${tema} no pasó: el oficialismo lo bloqueó (${a.si} votos de ${a.nec}).`;
  log(msg, "malo"); return { msg, tipo: "malo", pasos: [] };
})(accionLeg);

function procesarInformesLeg() {
  const T = estadoTramite(), ev = [];
  for (const i of (T.informesLeg || []).filter(x => !x.resuelto && x.resp <= S.mes)) {
    i.resuelto = true;
    if (R.rand() < (S.leg2.relPres > 0 ? 0.6 : 0.3)) ev.push({ titulo: "Respuesta del Ejecutivo", texto: `La Jefatura de Gabinete contestó tu pedido de informes sobre ${i.tema}. Las respuestas son generales, pero quedan por escrito.`, tipo: "info" });
    else { aplicarLeg({ imagen: 1, influencia: 1 }); ev.push({ titulo: "El Ejecutivo no contestó", texto: `Venció el plazo y nadie contestó tu pedido de informes sobre ${i.tema}. Tenés letra para pedir la interpelación.`, tipo: "bueno" }); }
  }
  if (T.informesLeg && T.informesLeg.length > 10) T.informesLeg = T.informesLeg.slice(-10);
  return ev;
}

// partidas guardadas viejas
cargar = (orig => function () { const ok = orig(); if (ok && S) estadoTramite(); return ok; })(cargar);
