// =============================================================
//  VALDORA - La prensa tiene memoria (Departamento de Narrativa).
//  Registra lo que hace el gobierno (paritarias, programas,
//  presupuesto, medidas, expedientes) y, cuando algo tiene
//  consecuencias, los medios lo cuentan con DOS miradas:
//   - el medio más afín a tu ideología defiende al gobierno y
//     apunta contra el otro actor (gremios, campo, movimientos);
//   - el medio más lejano apunta contra el gobierno.
//  Cada mirada mueve un poco a los grupos que lee ese medio, así
//  que quién gana la discusión depende del alcance de cada uno.
//  Además, cada marcha atrás tiene consecuencias encadenadas.
// =============================================================

function memoria() {
  if (!S.memoria) S.memoria = { hechos: [], presu: null };
  return S.memoria;
}
function mesMem() { return S.mes || S.trimestre || 0; }
function anotarHecho(h) { const M = memoria(); h.mes = mesMem(); M.hechos.push(h); if (M.hechos.length > 80) M.hechos.shift(); return h; }
// el último hecho de un tipo y clave, opcionalmente dentro de los últimos n meses
function ultimoHecho(tipo, clave, n) {
  const M = memoria();
  for (let i = M.hechos.length - 1; i >= 0; i--) {
    const h = M.hechos[i];
    if (n != null && mesMem() - h.mes > n) return null;
    if (h.tipo === tipo && (clave == null || h.clave === clave)) return h;
  }
  return null;
}

// ---------- Las dos miradas ----------
function ideoJugador() { return S.jugador && isFinite(S.jugador.ideo) ? S.jugador.ideo : 50; }
function mediosPorCercania() {
  const yo = ideoJugador();
  return MEDIOS.slice().sort((a, b) => Math.abs(a.afinidad - yo) - Math.abs(b.afinidad - yo));
}
// Publica la versión afín y la crítica. Devuelve el texto para mostrar al jugador.
function dosMiradas(afin, critico, peso = 1) {
  const orden = mediosPorCercania(), mA = orden[0], mC = orden[orden.length - 1];
  titular(mC.nombre, critico);
  titular(mA.nombre, afin);
  // cada medio empuja a su público; la relación con la prensa inclina la balanza
  const rel = S.actoresRel && isFinite(S.actoresRel.prensa) ? (S.actoresRel.prensa - 50) / 100 : 0;
  if (S.jugador && S.jugador.sym) {
    for (const g in mA.alcance) if (g in S.jugador.sym) S.jugador.sym[g] += 0.05 * peso * mA.alcance[g] * (1 + rel);
    for (const g in mC.alcance) if (g in S.jugador.sym) S.jugador.sym[g] -= 0.05 * peso * mC.alcance[g] * (1 - rel);
  }
  const cob = { afin: { medio: mA.nombre, txt: afin }, critico: { medio: mC.nombre, txt: critico } };
  memoria().ultimaCobertura = cob;
  return `${mA.nombre} (afín): «${afin}» · ${mC.nombre} (crítico): «${critico}»`;
}
function sumarMsg(r, txt) { if (txt && r && typeof r === "object") r.msg = ((r.msg || "") + " " + txt).trim(); return r; }
function diferir(en, texto, ind, act, origen) { if (S.diferidos) S.diferidos.push({ t: S.trimestre + en, texto, ind, act, origen: origen || "La prensa" }); }

// ---------- Paritaria docente: el caso del aumento que se retira ----------
const NIVEL_PARITARIA = { baja: 0, igual: 1, alta: 2 };
function aumentoDocenteReciente(n = 6) {
  const h = ultimoHecho("palanca", "educacion.paritaria", n);
  if (h && h.a === "alta") return h;
  return S.ministerios && S.ministerios.educacion && S.ministerios.educacion.palancas.paritaria === "alta" ? { a: "alta", mes: 0 } : null;
}
function retiroAumentoDocente(como) {
  // consecuencias: los gremios endurecen, pero la discusión pública queda abierta
  if (typeof moverActor === "function") moverActor("cgt", -12);
  aplicarEfectos({ tension: 3, legitimidad: -1 }, { estatales: -0.3 });
  anotarHecho({ tipo: "retiro", clave: "docentes", como });
  // si existe el expediente de Economía "retrocesoSalarial", el paro llega como expediente y no como aviso
  if (!(typeof DILEMAS !== "undefined" && DILEMAS.some(d => d.id === "retrocesoSalarial"))) diferir(1, "Los gremios docentes, a los que les retiraste la recomposición, lanzan un paro por tiempo indeterminado. La pelea por quién tiene la culpa sigue en los medios.", { tension: 3, imagen: -1 }, { cgt: -5 }, "Marcha atrás con los docentes");
  if (R.rand() < 0.5) diferir(2, "El paro docente se desgasta: la adhesión cae al 30% y los padres apuntan contra los gremios.", { tension: -3, imagen: 2 }, null, "Marcha atrás con los docentes");
  else diferir(2, "El paro docente se endurece: marcha federal educativa con apoyo de padres y estudiantes.", { tension: 3, imagen: -3 }, null, "Marcha atrás con los docentes");
  return dosMiradas(
    R.pick(["Los gremios docentes tiraron la cuerda y se quedaron sin la recomposición", "Paro tras paro: los sindicatos hicieron caer el aumento docente", "\"Sin clases no hay aumento\": el gobierno le pone límite a los gremios"]),
    R.pick(["Marcha atrás: el gobierno les sacó el aumento a los docentes", "Duró un mes: el gobierno retiró la recomposición salarial docente", "Los docentes pierden lo que habían ganado: volantazo oficial"]), 1.5);
}

// ---------- Volantazos en las palancas de los ministerios ----------
if (typeof fijarPalanca === "function") fijarPalanca = (orig => function (minId, palId, opId) {
  const st = S.ministerios && S.ministerios[minId], antes = st && st.palancas ? st.palancas[palId] : null;
  const r = orig(minId, palId, opId);
  if (!r || !r.ok || antes === opId) return r;
  const clave = minId + "." + palId, previo = ultimoHecho("palanca", clave, 4);
  anotarHecho({ tipo: "palanca", clave, de: antes, a: opId });
  const M = ministerio(minId), Pa = M.palancas.find(p => p.id === palId), op = o => (Pa.opciones.find(x => x.id === o) || {}).t || o;
  if (clave === "educacion.paritaria" && antes === "alta" && NIVEL_PARITARIA[opId] < 2) return sumarMsg(r, retiroAumentoDocente("palanca"));
  if (clave === "educacion.paritaria" && opId === "alta")
    return sumarMsg(r, dosMiradas("Recomposición salarial docente: el gobierno cumple con las escuelas", "Aumento docente: ¿con qué plata? Los números no cierran", 0.6));
  if (previo && previo.de === opId) { // volver a lo de antes en pocos meses
    aplicarEfectos({ legitimidad: -1.5, imagen: -1 });
    return sumarMsg(r, dosMiradas(`${Pa.nombre}: el gobierno corrige y escucha`, `Volantazo en ${Pa.nombre.toLowerCase()}: de "${op(antes)}" a "${op(opId)}" en ${mesMem() - previo.mes || 1} meses`));
  }
  return r;
})(fijarPalanca);

// ---------- Programas que se lanzan y se dan de baja ----------
if (typeof toggleProgramaMin === "function") toggleProgramaMin = (orig => function (minId, progId) {
  const st = S.ministerios && S.ministerios[minId], estaba = !!(st && st.activos.includes(progId));
  const r = orig(minId, progId);
  if (!r || !r.ok) return r;
  const P = ministerio(minId).programas.find(p => p.id === progId), clave = minId + "." + progId;
  const alta = ultimoHecho("programa", clave, 6);
  anotarHecho({ tipo: "programa", clave, de: estaba ? "on" : "off", a: estaba ? "off" : "on" });
  if (estaba && alta && alta.a === "on") {
    aplicarEfectos({ legitimidad: -1.5 });
    return sumarMsg(r, dosMiradas(`Se cierra "${P.nombre}": el gobierno ordena el gasto`, `"${P.nombre}" duró ${mesMem() - alta.mes || 1} meses: otra promesa que se cae`));
  }
  if (estaba && P.base) return sumarMsg(r, dosMiradas(`Fin de "${P.nombre}": se terminan los intermediarios y el gasto sin control`, `Recorte: el gobierno da de baja "${P.nombre}" y miles se quedan sin ayuda`));
  return r;
})(toggleProgramaMin);

// ---------- Medidas que se derogan al poco tiempo ----------
if (typeof tomarMedida === "function") tomarMedida = (orig => function (id, inst, extra) {
  const r = orig(id, inst, extra);
  if (r && r.ok !== false && S.medidasActivas && S.medidasActivas.includes(id)) anotarHecho({ tipo: "medida", clave: id, a: "on" });
  return r;
})(tomarMedida);
if (typeof derogarMedida === "function") derogarMedida = (orig => function (id) {
  const r = orig(id);
  if (!r || !r.aprobada) return r;
  const m = MEDIDAS.find(x => x.id === id), alta = ultimoHecho("medida", id, 8);
  anotarHecho({ tipo: "medida", clave: id, a: "off" });
  if (alta) { aplicarEfectos({ legitimidad: -1 }); return sumarMsg(r, dosMiradas(`El gobierno reconoce el error y deroga ${m.nombre.toLowerCase()}`, `Marcha atrás: a ${mesMem() - alta.mes || 1} meses, el gobierno deroga ${m.nombre.toLowerCase()}`)); }
  return r;
})(derogarMedida);

// ---------- Expedientes: decisiones que contradicen lo hecho antes ----------
if (typeof resolverExpediente === "function") resolverExpediente = (orig => function (idx, op) {
  const e = S.expedientes && S.expedientes[idx], abierto = e && !e.resuelto;
  const aumento = abierto && e.id === "paritariaDocente" ? aumentoDocenteReciente() : null;
  const r = orig(idx, op);
  if (!abierto) return r;
  anotarHecho({ tipo: "expediente", clave: e.id, a: op });
  // le habías dado la recomposición y ahora ofrecés menos y descontás los días: es un retiro del aumento
  if (aumento && op === 1) return sumarMsg(r, retiroAumentoDocente("expediente"));
  if (aumento && op === 0) return sumarMsg(r, dosMiradas("El gobierno sostiene la educación: nuevo aumento docente", "Los gremios ganaron otra vez: dos aumentos en meses y el déficit lo paga todo el país", 0.8));
  return r;
})(resolverExpediente);

// ---------- Al cerrar el mes: paros, presión de los actores y presupuesto ----------
// Contexto que la prensa le pone a un expediente nuevo según lo que hiciste antes
function contextoExpedientes() {
  const sale = [];
  for (const e of S.expedientes || []) {
    if (e.resuelto || e.contexto) continue;
    if (e.id === "paritariaDocente" && aumentoDocenteReciente()) {
      e.contexto = true;
      sale.push(dosMiradas(
        R.pick(["Los gremios redoblan la apuesta: piden 40% después de la recomposición", "Ni la recomposición les alcanzó: los gremios docentes vuelven al paro"]),
        R.pick(["La recomposición no alcanzó: los docentes siguen sin llegar a fin de mes", "El aumento llegó tarde y corto: paro docente nacional"])));
    }
  }
  return sale;
}
// Cuando un factor de poder rompe con el gobierno (paro, lockout, corrida), la prensa reparte culpas
function coberturaActores(eventos) {
  const sale = [];
  if (typeof ACTORES === "undefined") return sale;
  for (const ev of eventos) {
    const a = ACTORES.find(x => ev.titulo && ev.titulo.startsWith(x.nombre + ":") && ev.tipo === "malo");
    if (!a || a.id === "prensa") continue;
    sale.push(dosMiradas(`${a.contra}: ${a.nombre} elige el conflicto y lo paga la gente`, `${a.contra}: el gobierno no supo negociar con ${a.nombre}`, 0.8));
  }
  return sale;
}
// Partidas del presupuesto que subieron y bajaron en pocos meses
function coberturaPresupuesto() {
  const M = memoria(), sale = [];
  if (!S.presupuesto || typeof AREAS === "undefined") return sale;
  const ahora = { ...S.presupuesto };
  if (M.presu) for (const a of AREAS) {
    const de = M.presu[a.id], to = ahora[a.id];
    if (de == null || de === to) continue;
    const previo = ultimoHecho("presupuesto", a.id, 6);
    anotarHecho({ tipo: "presupuesto", clave: a.id, de, a: to });
    if (previo && previo.a > previo.de && to < de) {
      aplicarEfectos({ legitimidad: -1 });
      sale.push(dosMiradas(`Ajuste responsable: se corrige el gasto en ${a.nombre.toLowerCase()}`, `Primero subieron, ahora recortan: marcha atrás con ${a.nombre.toLowerCase()}`));
    } else if (to - de <= -15) sale.push(dosMiradas(`Orden en las cuentas: ${a.nombre} baja ${Math.abs(to - de)} puntos`, `Motosierra en ${a.nombre.toLowerCase()}: recorte de ${Math.abs(to - de)} puntos`, 0.6));
  }
  M.presu = ahora;
  return sale;
}
if (typeof terminarTrimestre === "function") terminarTrimestre = (orig => function () {
  if (!S || S.fase !== "gobierno") return orig.apply(this, arguments);
  const presu = coberturaPresupuesto();
  const ev = orig.apply(this, arguments);
  if (!Array.isArray(ev) || S.perdio || S.terminoMandato) return ev;
  const notas = [...presu, ...coberturaActores(ev), ...contextoExpedientes()];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);
  if (notas.length) ev.push({ titulo: "Lo que dicen los medios", texto: "", html: `<ul class="resumen-log">${notas.map(n => `<li>${esc(n)}</li>`).join("")}</ul>`, tipo: "info", prensa: true });
  return ev;
})(terminarTrimestre);

// ---------- Gobierno local: la paritaria provincial ----------
if (typeof resolverExpLocal === "function") resolverExpLocal = (orig => function (idx, op) {
  const e = S.expedientesLocal && S.expedientesLocal[idx], abierto = e && !e.resuelto;
  const r = orig(idx, op);
  if (!abierto || e.id !== "paritariaProv") return r;
  const previo = ultimoHecho("expediente", "paritariaProv", 12);
  anotarHecho({ tipo: "expediente", clave: "paritariaProv", a: op });
  if (previo && previo.a === 0 && op === 1) {
    aplicarLocal({ tension: 3, legitimidad: -2 });
    return sumarMsg(r, dosMiradas("Los gremios estatales vuelven a la carga y la provincia pone un límite", "El gobernador les da la mitad de lo que había dado: marcha atrás con los estatales", 1.2));
  }
  if (previo && previo.a === 0 && op === 0) return sumarMsg(r, dosMiradas("Paz en las escuelas: otro acuerdo salarial", "Otra vez aumento: los gremios ponen la agenda y la caja paga", 0.8));
  return r;
})(resolverExpLocal);
