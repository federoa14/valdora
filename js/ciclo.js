// =============================================================
//  VALDORA v0.14 - Ciclo político y realismo argentino
//  - Etapas del mandato: luna de miel, gestión, año electoral y
//    "pato rengo" (el poder se va antes que el presidente).
//  - Calendario social: diciembres calientes, verano tranquilo,
//    paritarias y comienzo de clases en marzo.
//  - Desempate del vicepresidente en el Senado (art. 57) y el
//    "voto no positivo".
//  - Borocotazos y rupturas de bloque en Diputados.
//  - Jueces federales que leen el clima político.
//  - Expedientes nuevos inspirados en 1983-hoy (todo ficticio).
// =============================================================

// El mandato empieza el 10 de diciembre: el mes 1 es diciembre.
function calMes(m) { return ((((m || 1) - 1) + 11) % 12) + 1; }
const NOMBRE_MES = ["", "enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

function cicloEstado() {
  if (!S.ciclo) S.ciclo = { borocotazos: 0, rupturas: 0, desempates: 0, votoNoPositivo: false, ultimoMovimiento: 0, diciembres: 0 };
  return S.ciclo;
}

// ---------- Etapas del mandato ----------
function etapaMandato(m) {
  m = m || (S && S.mes) || 1;
  if (m <= 6) return { id: "luna", nombre: "Luna de miel", desc: "El Congreso y los gobernadores le dan herramientas al gobierno que empieza; los jueces esperan." };
  if (m >= 37) {
    const reel = S && S.flags && S.flags.reeleccion;
    return { id: "rengo", nombre: reel ? "Último año (vas por la reelección)" : "Último año: pato rengo", desc: reel ? "Pelear la reelección te mantiene en el centro, pero cada decisión se lee en clave electoral." : "Gobernadores, legisladores y jueces ya negocian con quien viene después." };
  }
  if (m >= 19 && m <= 24) return { id: "electoral", nombre: "Año electoral (legislativas)", desc: "El Congreso entra en modo campaña: nadie quiere votar nada impopular antes de octubre." };
  return { id: "gestion", nombre: "Gestión", desc: "Etapa normal del mandato." };
}

// Ajuste a la probabilidad de que un bloque acompañe al gobierno según la etapa
function cicloApoyo(bloque) {
  if (!S || S.fase !== "gobierno" || !S.jugador) return 0;
  const m = S.mes || 1, propio = bloque === S.jugador.partido, F = S.flags || {};
  if (m <= 6) return propio ? 0 : 0.08 * (7 - m) / 6;
  if (m >= 37) {
    const avance = (m - 37) / 11; // 0 al empezar el último año, 1 en el último mes
    let pen = propio ? 0.03 * avance : 0.02 + 0.06 * avance;
    if (F.reeleccion && S.ind && S.ind.imagen >= 45) pen *= 0.5; // un presidente que puede seguir todavía asusta
    if (F.pasoOficialismo && propio) pen += 0.03; // la interna abierta divide al bloque
    if (F.delfin && propio) pen *= 0.6; // el dedo ordena al propio bloque, no a los demás
    return -pen;
  }
  if (m >= 19 && m <= 24) return propio ? 0 : -0.04;
  return 0;
}

// engine.js / gobierno2.js: votaciones del modelo simple
probApoyo = (orig => function (bloque, medida, extra = 0) {
  const p = orig(bloque, medida, extra);
  if (!p) return p;
  return R.clamp(p + cicloApoyo(bloque), 0.01, 0.99);
})(probApoyo);

// leyes.js: el motor legislativo usa un modelo logístico (z)
function cicloZLey(k, ley, ctx) {
  if (!ctx || ctx.modo !== "nac") return 0;
  return cicloApoyo(k) * 4;
}

// v03.js: velocidad de las causas judiciales según el clima político
function cicloJusticia() {
  if (!S || S.fase !== "gobierno") return 0;
  const m = S.mes || 1;
  if (m <= 6) return -0.08; // los jueces federales esperan a ver quién manda
  if (m >= 37) return 0.04 + 0.1 * (m - 37) / 11 - (S.flags && S.flags.reeleccion && S.ind.imagen >= 50 ? 0.06 : 0);
  return 0;
}

// ---------- Desempate del vicepresidente en el Senado (art. 57) ----------
// Devuelve true si el vicepresidente vota con el gobierno.
function viceVotaConGobierno() {
  const v = S.vice;
  if (!v) return R.rand() < 0.8;
  const p = v.lealtad >= 80 ? 0.995 : v.lealtad >= 60 ? 0.95 : v.lealtad >= 40 ? 0.85 : v.lealtad >= 25 ? 0.6 : 0.35;
  return R.rand() < p;
}
function registrarDesempate(conGobierno, tema) {
  const C = cicloEstado(); C.desempates++;
  const nombre = S.vice ? S.vice.nombre : "El vicepresidente";
  if (conGobierno) {
    log(`Empate en el Senado${tema ? " por " + tema : ""}. ${nombre} desempató a favor del gobierno (art. 57).`, "info");
    return;
  }
  // voto no positivo: el vicepresidente vota contra su propio gobierno
  C.votoNoPositivo = true;
  if (S.vice) S.vice.lealtad = Math.min(S.vice.lealtad, 10);
  aplicarEfectos({ imagen: -3, legitimidad: -3 });
  if (typeof moverActor === "function") moverActor("prensa", -3);
  const t = `Empate en el Senado${tema ? " por " + tema : ""}. ${nombre} desempató contra su propio gobierno: "que la historia me juzgue, mi voto no es positivo". El oficialismo queda partido.`;
  log(t, "malo");
  titular(R.pick(MEDIOS).nombre, `${nombre} votó contra el gobierno y desató una crisis en la coalición`);
}

votarCamara = (orig => function (camara, medida, opt = {}) {
  const r = orig(camara, medida, opt);
  if (camara !== "sen" || !S || S.fase !== "gobierno" || opt.dosTercios || opt.mayoriaAbsolutaTotal) return r;
  if (!r.quorum || r.si !== r.no) return r;
  // en el empate vota el presidente del Senado
  const conGob = viceVotaConGobierno();
  const votaSi = opt.contraGobierno ? !conGob : conGob;
  if (votaSi) r.si++; else r.no++;
  r.aprobado = r.si >= r.necesario;
  r.desempate = { voto: votaSi ? "si" : "no", conGobierno: conGob };
  registrarDesempate(conGob, medida && medida.nombre);
  return r;
})(votarCamara);

if (typeof votarCuerpoLey === "function") votarCuerpoLey = (orig => function (c, ley, ctx, opt = {}) {
  const r = orig(c, ley, ctx, opt);
  if (c !== "sen" || !ctx || ctx.modo === "local" || opt.dosTercios || !r.quorum || r.si !== r.no) return r;
  const may = opt.mayoria || (typeof mayoriaLey === "function" ? mayoriaLey(ley) : { tipo: "simple" });
  if (may.tipo !== "simple") return r;
  // ¿qué quiere el oficialismo nacional? lo que vota su bloque
  const pOfi = probBloqueLey(ctx.ofi, ley, ctx, opt.extra || 0, opt.insistencia);
  const gobQuiere = pOfi >= 0.5;
  const simulacion = !!opt.rnd; // los pronósticos no consumen eventos
  let conGob;
  if (ctx.modo === "nac" && S.vice) conGob = simulacion ? S.vice.lealtad >= 40 : viceVotaConGobierno();
  else conGob = simulacion ? true : R.rand() < 0.8;
  const votaSi = gobQuiere ? conGob : !conGob;
  if (votaSi) r.si++; else r.no++;
  r.aprobado = r.si >= r.necesario;
  r.desempate = { voto: votaSi ? "si" : "no", conGobierno: conGob };
  if (!simulacion) {
    if (ctx.modo === "nac") registrarDesempate(conGob, ley && ley.nombre);
    else log(`Empate en el Senado${ley && ley.nombre ? " por " + ley.nombre : ""}: la vicepresidencia de la Nación desempató por el ${votaSi ? "sí" : "no"}.`, "info");
  }
  return r;
})(votarCuerpoLey);

// ---------- Borocotazos y rupturas de bloque ----------
function asegurarBloque(k) {
  if (!S.bloques[k]) S.bloques[k] = { relacion: k === "PROV" ? 10 : -20, disciplina: k === "PROV" ? 0.5 : 0.7 };
  if (S.dip[k] == null) S.dip[k] = 0;
}
function moverBancasDip(desde, hacia, n) {
  asegurarBloque(hacia);
  n = Math.min(n, S.dip[desde] || 0);
  S.dip[desde] -= n; S.dip[hacia] = (S.dip[hacia] || 0) + n;
  return n;
}
function pasoBloques(eventos) {
  const C = cicloEstado(), I = S.ind, yo = S.jugador, m = S.mes || 1;
  if (!S.dip || m - C.ultimoMovimiento < 4) return;
  const propios = S.dip[yo.partido] || 0;
  // borocotazo: con un gobierno fuerte y caja, diputados electos por otros se pasan al oficialismo
  if (I.imagen >= 55 && C.borocotazos < 3 && m > 2 && m < 44 && R.rand() < 0.05) {
    const candidatos = Object.keys(S.dip).filter(k => k !== yo.partido && k !== "FT" && S.dip[k] > 2)
      .sort((a, b) => (S.bloques[b] ? S.bloques[b].relacion : -50) - (S.bloques[a] ? S.bloques[a].relacion : -50));
    const desde = candidatos[0];
    if (desde) {
      const n = moverBancasDip(desde, yo.partido, 1 + Math.floor(R.rand() * 3));
      if (n > 0) {
        C.borocotazos++; C.ultimoMovimiento = m;
        aplicarEfectos({ legitimidad: -1 });
        const t = `${n === 1 ? "Un diputado electo" : n + " diputados electos"} por ${PARTIDOS[desde] ? PARTIDOS[desde].nombre : desde} ${n === 1 ? "se pasa" : "se pasan"} a tu bloque. La oposición habla de "borocotazo" y de cargos a cambio de votos. Ahora tenés ${S.dip[yo.partido]} diputados.`;
        log(t, "aviso");
        eventos.push({ titulo: "Borocotazo en Diputados", texto: t, tipo: "aviso" });
      }
    }
    return;
  }
  // ruptura: con un gobierno débil (o un vicepresidente enfrentado), un sector del bloque arma rancho aparte
  const viceRoto = S.vice && S.vice.lealtad < 25;
  const pRuptura = (I.imagen <= 30 ? 0.06 : 0) + (viceRoto ? 0.04 : 0) + (m >= 40 && !(S.flags && S.flags.reeleccion) ? 0.02 : 0);
  if (propios >= 12 && C.rupturas < 3 && R.rand() < pRuptura) {
    const n = moverBancasDip(yo.partido, "PROV", Math.max(2, Math.round(propios * (0.05 + R.rand() * 0.07))));
    C.rupturas++; C.ultimoMovimiento = m;
    aplicarEfectos({ imagen: -1, legitimidad: -2 });
    const quien = viceRoto ? `que responden a ${S.vice.nombre}` : "que responden a sus gobernadores";
    const t = `Se rompe tu bloque: ${n} diputados ${quien} arman un bloque propio y anuncian que votarán "proyecto por proyecto". Te quedan ${S.dip[yo.partido]} de 257.`;
    log(t, "malo");
    eventos.push({ titulo: "Ruptura del bloque oficialista", texto: t, tipo: "malo" });
  }
}

// ---------- Calendario social ----------
function tensionCalendario() {
  const mm = calMes(S.mes || 1), I = S.ind, E = S.eco || {};
  const salario = E.salarioReal != null ? E.salarioReal : 100;
  if (mm === 12) return 6 + Math.max(0, 100 - salario) * 0.6 + Math.max(0, (I.pobreza || 30) - 35) * 0.3; // fin de año y aguinaldo
  if (mm === 1 || mm === 2) return -5; // vacaciones de verano: la política se toma licencia
  if (mm === 3) return 5; // paritarias y comienzo de clases
  if (mm === 7) return 2; // aguinaldo de mitad de año
  return 0;
}
EXTRA_ECO.push(() => (S && S.fase === "gobierno" && S.ind) ? { tension: tensionCalendario() } : {});

function pasoCalendario(eventos) {
  const C = cicloEstado(), I = S.ind, E = S.eco || {};
  const mm = calMes(S.mes || 1); // S.mes ya es el mes que empieza
  if (mm !== 12 || C.diciembres >= 2) return;
  const salario = E.salarioReal != null ? E.salarioReal : 100;
  if ((I.tension > 55 || salario < 92) && R.rand() < 0.4) {
    C.diciembres++;
    S.expedientes = S.expedientes || [];
    if (!S.expedientes.some(e => e.id === "acuartelamiento" && !e.resuelto)) {
      S.expedientes.push({ id: "acuartelamiento", resuelto: false });
      if (S.historialExp) S.historialExp.push("acuartelamiento");
    }
    eventos.push({ titulo: "Diciembre caliente", texto: "Llega diciembre con los salarios golpeados: la policía de una provincia se acuartela y hay saqueos. Tenés un expediente urgente en el despacho.", tipo: "malo" });
  }
}

terminarTrimestre = (orig => function () {
  if (!S || S.fase !== "gobierno") return orig();
  const ev = orig() || [];
  if (S.perdio || S.terminoMandato) return ev;
  const extra = [];
  try { pasoBloques(extra); pasoCalendario(extra); } catch (e) { if (typeof console !== "undefined") console.error(e); }
  return ev.concat(extra);
})(terminarTrimestre);

// candidaturas testimoniales: suman en la elección de medio término
medioTermino = (orig => function () {
  if (!S.flags || !S.flags.testimoniales) return orig();
  const img = S.ind.imagen;
  S.ind.imagen = img + 5;
  try { return orig(); } finally { S.ind.imagen = img; }
})(medioTermino);

// texto para el panel del presidente
function textoCiclo() {
  if (!S || S.fase !== "gobierno") return "";
  const e = etapaMandato(), C = cicloEstado();
  const mm = calMes(S.mes || 1);
  let t = `Etapa del mandato: <b>${e.nombre}</b> (${NOMBRE_MES[mm]}). ${e.desc}`;
  if (C.votoNoPositivo) t += " Tu vicepresidente ya votó una vez contra el gobierno.";
  return t;
}

// ---------- Expedientes nuevos (presidente) ----------
const DILEMAS_CICLO = [
  { id: "platita", titulo: "Se vienen las elecciones: piden plata en el bolsillo", peso: 3,
    cond: s => (s.mes >= 17 && s.mes <= 22) || (s.mes >= 41 && s.mes <= 46),
    texto: "Faltan pocos meses para votar. El jefe de campaña quiere un bono para jubilados y estatales, devolución de impuestos y obras inauguradas antes de la veda. Tu ministro de Economía avisa que no hay plata.",
    opciones: [
      { t: "Bono, devolución del IVA y créditos baratos", pista: "Suma votos ahora, la cuenta llega después", ind: { deficit: 0.5, imagen: 3 }, grp: { jubilados: 0.3, estatales: 0.2, informales: 0.2 }, act: { fmi: -10, mercados: -8 },
        dif: [{ en: 2, texto: "Pasadas las elecciones llega la cuenta del gasto de campaña: la inflación se acelera.", ind: { inflacion: 0.6, imagen: -1 } }] },
      { t: "Acelerar obras e inaugurar antes de la veda", pista: "Cintas y carteles; algún sobreprecio", ind: { deficit: 0.25, crecimiento: 0.15, imagen: 1.5 }, gob: 6, riesgo: 4 },
      { t: "Mantener el rumbo fiscal", pista: "Los mercados aplauden; tu tropa no", ind: { imagen: -1 }, act: { mercados: 8, fmi: 8 } },
    ] },
  { id: "testimoniales", titulo: "Candidaturas testimoniales", peso: 2, unico: true,
    cond: s => s.mes >= 17 && s.mes <= 22,
    texto: "Para ganar las legislativas, tu armador propone que gobernadores, intendentes y ministros encabecen las listas aunque no piensan asumir la banca.",
    opciones: [
      { t: "Aceptar: que encabecen los que miden", pista: "Más bancas en el medio término; la prensa lo llama estafa", ind: { legitimidad: -4, imagen: 1 }, flag: "testimoniales", gob: 4, act: { prensa: -5 } },
      { t: "Rechazar: candidatos que asuman", pista: "Prolijo, pero con listas menos conocidas", ind: { legitimidad: 2 }, act: { prensa: 3 } },
      { t: "Solo los ministros que renuncien al cargo", pista: "Un punto medio que te vacía el gabinete", ind: { imagen: 0.5 }, gob: -3 },
    ] },
  { id: "retMoviles", titulo: "Retenciones móviles y conflicto con el campo", peso: 1.5, unico: true,
    cond: s => s.mes > 3 && s.mes < 44,
    texto: "Con los granos en alza, tu ministro propone retenciones móviles por resolución. La Mesa del campo anuncia un paro con cortes de ruta por tiempo indeterminado y cacerolazos en las ciudades del interior.",
    opciones: [
      { t: "Firmar la resolución y bancarla", pista: "Caja y reservas; meses de rutas cortadas", ind: { reservas: 1200, deficit: -0.2, tension: 5, imagen: -3 }, act: { campo: -25 }, grp: { campo: -0.5, media: -0.15 },
        dif: [{ en: 1, texto: "Siguen los cortes de ruta: faltan alimentos en las góndolas y el conflicto se nacionaliza.", ind: { inflacion: 0.3, tension: 3, imagen: -2 } }] },
      { t: "Mandarlo al Congreso como ley", pista: "Lo decide el Senado; un empate lo desempata tu vice", fx: "ley:retMoviles", ind: { tension: 2 }, act: { campo: -12 } },
      { t: "Dar marcha atrás", pista: "Termina el conflicto; quedás débil", ind: { imagen: -2, legitimidad: -2 }, act: { campo: 15 } },
    ] },
  { id: "trenes", titulo: "Tragedia ferroviaria", peso: 1, unico: true,
    texto: "Un tren sin frenos choca contra el andén de la estación terminal: hay decenas de muertos. Los peritos apuntan a la falta de mantenimiento de la concesionaria, que cobra subsidios millonarios del Estado.",
    opciones: [
      { t: "Rescindir la concesión y estatizar la línea", pista: "Gesto fuerte; más gasto", ind: { deficit: 0.2, imagen: 2 }, grp: { trabajadores: 0.15 }, act: { mercados: -6 } },
      { t: "Auditoría y querella contra los responsables", pista: "Correcto, pero la causa llegará a tus funcionarios", ind: { legitimidad: 2, imagen: 1 },
        dif: [{ en: 3, texto: "La causa por la tragedia ferroviaria llega a juicio oral: un exsecretario de Transporte tuyo, en el banquillo.", ind: { imagen: -2, legitimidad: -1 } }] },
      { t: "Defender a la concesionaria y hablar de fatalidad", pista: "La sociedad no te lo perdona", ind: { imagen: -6, legitimidad: -4 }, grp: { media: -0.2, trabajadores: -0.2 }, riesgo: 6 },
    ] },
  { id: "acuartelamiento", titulo: "Acuartelamiento policial en diciembre", peso: 0, cond: () => false,
    texto: "La policía de una provincia se acuartela por salarios. Sin patrulleros en la calle hay saqueos a comercios en varias ciudades, y el reclamo se contagia a otras provincias.",
    opciones: [
      { t: "Mandar fuerzas federales y no negociar", pista: "Orden, con riesgo de muertos", ind: { inseguridad: -2, tension: 2, legitimidad: 1 }, act: { fuerzas: -12 }, gob: -4,
        dif: [{ en: 0, prob: 0.4, texto: "Hay enfrentamientos y muertos en los saqueos. Las imágenes recorren el país.", ind: { imagen: -3, tension: 3 } }] },
      { t: "Adelantar fondos para que las provincias paguen el aumento", pista: "Se calma, pero contagia otros reclamos", ind: { deficit: 0.3, tension: -4, inseguridad: -3 }, act: { fuerzas: 10 }, gob: 6,
        dif: [{ en: 1, texto: "El aumento policial dispara reclamos de docentes y médicos provinciales.", ind: { tension: 2 } }] },
      { t: "Es un problema de los gobernadores", pista: "Sin costo fiscal; el caos sigue", ind: { inseguridad: 5, imagen: -3 }, gob: -10 },
    ] },
  { id: "corridaBancaria", titulo: "Corrida contra los depósitos", peso: 2, unico: true,
    cond: s => s.ind && s.ind.reservas < 9000 * (s.escalaRes || 1) && s.ind.legitimidad < 55,
    texto: "Los ahorristas sacan sus dólares de los bancos: en un mes se fue el 10% de los depósitos. Los bancos piden restringir los retiros antes de que se caiga el sistema.",
    opciones: [
      { t: "Limitar los retiros en efectivo (corralito)", pista: "Salvás las reservas; la clase media estalla", ind: { reservas: 3000, tension: 8, imagen: -6, crecimiento: -0.6 }, grp: { media: -0.5, jubilados: -0.2 }, act: { mercados: -10, iglesia: -5 },
        dif: [{ en: 1, texto: "Cacerolazos frente a los bancos: los ahorristas atrapados se organizan y llueven amparos.", ind: { tension: 3, legitimidad: -3 } }] },
      { t: "Pedir un blindaje al Fondo", pista: "Plata fresca y condiciones", ind: { reservas: 4000, deuda: 3, legitimidad: -2 }, act: { fmi: 10, cgt: -8 },
        dif: [{ en: 2, prob: 0.5, texto: "El blindaje no alcanzó: la salida de depósitos se reanuda.", ind: { reservas: -2500 } }] },
      { t: "Garantizar los depósitos por cadena nacional", pista: "Si no te creen, perdés reservas", ind: { reservas: -3000, imagen: 1 },
        dif: [{ en: 1, prob: 0.5, texto: "Nadie te creyó: sigue la corrida contra los bancos.", ind: { reservas: -2000, tension: 3 } }] },
    ] },
  { id: "reeleccion", titulo: "¿Vas por la reelección?", peso: 4, unico: true,
    cond: s => s.mes >= 33 && s.mes <= 40,
    texto: "Se acerca el último año. La Constitución te permite un segundo mandato consecutivo. Gobernadores, intendentes y legisladores quieren saber si vas por la reelección o si hay que buscar un sucesor.",
    opciones: [
      { t: "Anunciar la candidatura a la reelección", pista: "Retenés poder si medís bien; todo se lee en clave electoral", flag: "reeleccion", ind: { legitimidad: -1 }, gob: 3 },
      { t: "Bajarte y ungir un delfín con el dedo", pista: "Ordena a tu tropa; el poder se muda a otro despacho", flag: "delfin", ind: { legitimidad: 3, imagen: 1 }, gob: -4 },
      { t: "Habilitar PASO abiertas en el oficialismo", pista: "Prolijo; tu bloque se divide en la interna", flag: "pasoOficialismo", ind: { legitimidad: 2 } },
    ] },
  { id: "inteligencia", titulo: "Los servicios de inteligencia", peso: 1.5, unico: true,
    texto: "Un exjefe de la Secretaría de Inteligencia, desplazado por tu gobierno, amenaza con difundir escuchas y carpetas sobre jueces, legisladores y periodistas. Los fondos reservados nunca se auditaron.",
    opciones: [
      { t: "Intervenir la Secretaría y auditar los fondos reservados", pista: "Gesto republicano; los servicios se vengan", ind: { legitimidad: 4, imagen: 1 }, act: { corte: 5, prensa: 4 },
        dif: [{ en: 1, prob: 0.5, texto: "Aparecen en los medios carpetas sobre funcionarios de tu gobierno: los servicios desplazados pasan factura.", ind: { imagen: -2 } }] },
      { t: "Usar las carpetas para disciplinar a jueces y gobernadores", pista: "Te temen; si se filtra, escándalo", gob: 6, act: { corte: 8 }, riesgo: 10,
        dif: [{ en: 2, prob: 0.45, texto: "Se filtran escuchas ilegales ordenadas desde la Secretaría de Inteligencia. Un fiscal investiga a tu gobierno.", ind: { imagen: -5, legitimidad: -6 } }] },
      { t: "Mirar para otro lado", pista: "Nada cambia; la amenaza queda latente", ind: { legitimidad: -1 } },
    ] },
  { id: "juicioJuntas", titulo: "Juicio a los ex comandantes", peso: 3, unico: true,
    cond: s => s.cfg && s.cfg.era === "1983" && s.mes <= 30,
    texto: "La comisión que investigó las desapariciones entregó su informe. Los organismos de derechos humanos exigen juzgar a los ex comandantes de la dictadura; en los cuarteles hay inquietud.",
    opciones: [
      { t: "Juicio en tribunales civiles", pista: "Un hito para la democracia; los cuarteles se inquietan", ind: { legitimidad: 8, imagen: 4 }, act: { fuerzas: -20 }, grp: { jovenes: 0.3, media: 0.2 },
        dif: [{ en: 4, prob: 0.6, texto: "Oficiales medios rechazan las citaciones judiciales: crece la tensión en los cuarteles.", ind: { tension: 3, legitimidad: -2 } }] },
      { t: "Que primero los juzguen los tribunales militares", pista: "Ganás tiempo; difícilmente funcione", ind: { legitimidad: -2 }, act: { fuerzas: 8 },
        dif: [{ en: 2, texto: "El tribunal militar no avanza y la causa pasa igual a la justicia civil.", ind: { imagen: -1 } }] },
      { t: "Una amnistía para pacificar", pista: "Las Fuerzas lo agradecen; la sociedad no", ind: { legitimidad: -12, imagen: -8, tension: 5 }, act: { fuerzas: 20, iglesia: 5 }, grp: { jovenes: -0.5, media: -0.3 } },
    ] },
];
if (typeof DILEMAS !== "undefined") for (const d of DILEMAS_CICLO) if (!DILEMAS.find(x => x.id === d.id)) DILEMAS.push(d);
if (typeof LEYES_DILEMA !== "undefined") LEYES_DILEMA.retMoviles = { nombre: "Ley de retenciones móviles a los granos", ideo: 32, ef: { deficit: -0.25, reservas: 800 }, grupos: { campo: -0.4 } };

// ---------- Expediente nuevo (intendente) ----------
if (typeof DILEMAS_LOCAL !== "undefined" && DILEMAS_LOCAL.intendente && !DILEMAS_LOCAL.intendente.find(d => d.id === "boliche")) DILEMAS_LOCAL.intendente.push(
  { id: "boliche", titulo: "Incendio en un local bailable", texto: "Una bengala prende fuego el techo de un boliche habilitado para mil personas que tenía tres mil adentro y la salida de emergencia cerrada. Hay muertos. Las familias marchan al municipio y señalan a los inspectores.",
    opciones: [
      { t: "Clausurar todos los locales sin habilitación y reformar el control", pista: "Caro y antipático con la noche; necesario", ind: { caja: -6, imagen: -1, legitimidad: 2 } },
      { t: "Asumir la responsabilidad política y echar al secretario de Control", pista: "Te ganás respeto; el Concejo igual te investiga", ind: { imagen: -3, legitimidad: 1 },
        dif: [{ en: 2, texto: "La comisión investigadora del Concejo cita a tus funcionarios por las habilitaciones.", ind: { imagen: -2 } }] },
      { t: "Defenderte: la culpa es de los dueños y la banda", pista: "Las familias no te lo perdonan", ind: { imagen: -8, legitimidad: -10, tension: 4 } },
    ] });
