// =============================================================
//  VALDORA - Obras públicas con licitación (pedido de Federico)
//  - Catálogo de obras para el intendente, el gobernador y el presidente.
//  - Se llama a licitación pública (las ofertas se abren el mes siguiente)
//    o se contrata directo por emergencia (al instante, más caro y con más
//    riesgo). Cada empresa ofrece precio, plazo, calidad y un riesgo de
//    sobreprecio o corrupción; algunas financiaron tu campaña.
//  - Se paga con la caja (certificados de avance mes a mes) o tomando deuda
//    (el crédito paga la obra; la caja devuelve el capital en cuotas y los
//    intereses entran por la deuda). El presidente paga con el Tesoro (sube
//    el déficit mientras dura la obra) o con deuda (sube la deuda y sus
//    intereses).
//  - Durante la obra: empleo, atrasos, pedidos de redeterminación de
//    precios y escándalos. Al terminar: inauguración, efectos según la
//    calidad, mantenimiento y, si se hizo mal, roturas.
//  Montos: en lo local, en unidades de la caja del juego; en la Nación,
//  en % del PBI (el panel los traduce a pesos y dólares por mes).
// =============================================================

// costo: caja (local) o % del PBI (Nación) · plazo: meses · dur: efecto por mes mientras avanza
// fin: efecto al inaugurar · mant: costo por mes después · rinde: ingreso por mes después (local)
// perm: ajuste mensual de la economía nacional durante 36 meses después de inaugurar
const OBRAS_CATALOGO = {
  intendente: [
    { id: "bacheo", nombre: "Plan de bacheo y asfalto", costo: 12, plazo: 3, desc: "Cuadras pavimentadas y baches tapados en los barrios que más se quejan.", dur: { desempleo: -0.03 }, fin: { servicios: 4, imagen: 2 } },
    { id: "luminarias", nombre: "Luminarias LED y cámaras de seguridad", costo: 14, plazo: 4, desc: "Calles iluminadas y un centro de monitoreo. Baja el delito en la calle.", fin: { inseguridad: -5, servicios: 2, imagen: 1.5 }, mant: 0.15 },
    { id: "plazas", nombre: "Polideportivo y plazas", costo: 10, plazo: 4, desc: "Canchas, juegos y un polideportivo barrial. Se nota enseguida.", fin: { imagen: 3, tension: -2 }, mant: 0.1 },
    { id: "csalud", nombre: "Centro de salud barrial", costo: 20, plazo: 6, desc: "Atención primaria cerca de casa. Después hay que pagar médicos e insumos.", fin: { servicios: 4, pobreza: -0.5, imagen: 2 }, mant: 0.4 },
    { id: "pluviales", nombre: "Desagües pluviales", costo: 26, plazo: 7, desc: "Que los barrios bajos no se inunden con cada tormenta.", dur: { desempleo: -0.04 }, fin: { servicios: 5, imagen: 2, tension: -1 } },
    { id: "cloacas", nombre: "Red de cloacas en barrios", costo: 30, plazo: 8, desc: "Cloacas y agua corriente donde todavía hay pozos ciegos.", dur: { desempleo: -0.05 }, fin: { servicios: 6, pobreza: -1, imagen: 3 } },
    { id: "terminal", nombre: "Nueva terminal de ómnibus", costo: 34, plazo: 9, desc: "Obra de cartel: mueve el comercio y cobra tasas a las empresas de transporte.", dur: { desempleo: -0.04 }, fin: { servicios: 3, desempleo: -0.3, imagen: 3 }, mant: 0.3, rinde: 0.5 },
    { id: "viviendas", nombre: "Barrio de viviendas sociales", costo: 40, plazo: 10, desc: "Doscientas casas con servicios. Mucho empleo mientras se construye.", dur: { desempleo: -0.08 }, fin: { pobreza: -1.5, imagen: 4, tension: -3 } },
  ],
  gobernador: [
    { id: "comisarias", nombre: "Centro de monitoreo y comisarías", costo: 18, plazo: 4, desc: "Cámaras en las rutas, patrulleros y comisarías nuevas.", fin: { inseguridad: -6, imagen: 2 }, mant: 0.3 },
    { id: "escuelas", nombre: "Diez escuelas nuevas", costo: 30, plazo: 9, desc: "Edificios nuevos para terminar con las aulas container. Después hay que pagar porteros y mantenimiento.", dur: { desempleo: -0.04 }, fin: { servicios: 4, pobreza: -0.5, imagen: 3 }, mant: 0.5 },
    { id: "defensas", nombre: "Defensas contra inundaciones", costo: 30, plazo: 8, desc: "Terraplenes y estaciones de bombeo en las ciudades ribereñas.", dur: { desempleo: -0.05 }, fin: { servicios: 5, imagen: 2, tension: -2 } },
    { id: "ruta", nombre: "Pavimentación de ruta provincial", costo: 35, plazo: 8, desc: "La ruta que une los pueblos del interior: menos accidentes y la producción sale más barata.", dur: { desempleo: -0.08 }, fin: { servicios: 3, desempleo: -0.4, imagen: 3 } },
    { id: "acueducto", nombre: "Acueducto regional", costo: 40, plazo: 10, desc: "Agua potable para una decena de localidades que hoy dependen de camiones cisterna.", dur: { desempleo: -0.06 }, fin: { servicios: 6, pobreza: -1, imagen: 3 } },
    { id: "hospital", nombre: "Hospital regional", costo: 45, plazo: 12, desc: "Alta complejidad en el interior. Es la obra que más se agradece y la que más cuesta mantener.", dur: { desempleo: -0.05 }, fin: { servicios: 6, imagen: 4, pobreza: -0.5 }, mant: 0.8 },
    { id: "viviendasp", nombre: "Plan provincial de viviendas", costo: 50, plazo: 12, desc: "Mil viviendas en toda la provincia, con el instituto de la vivienda.", dur: { desempleo: -0.1 }, fin: { pobreza: -2, imagen: 4, tension: -3 } },
    { id: "puerto", nombre: "Puerto y parque logístico", costo: 55, plazo: 14, desc: "Saca la producción por el río. Cobra tasas portuarias cuando funciona.", dur: { desempleo: -0.08 }, fin: { desempleo: -0.8, servicios: 2, imagen: 3 }, mant: 0.3, rinde: 1 },
  ],
  presidente: [
    { id: "conectividad", nombre: "Red federal de fibra óptica", costo: 0.1, plazo: 9, desc: "Internet en los pueblos y escuelas que no la tienen.", fin: { imagen: 1.5 }, perm: { crecimiento: 0.08 } },
    { id: "carceles", nombre: "Cárceles federales y equipamiento de fuerzas", costo: 0.12, plazo: 10, desc: "Plazas penitenciarias nuevas y móviles para las fuerzas federales.", fin: { inseguridad: -4, imagen: 1.5 } },
    { id: "hospitales", nombre: "Hospitales de alta complejidad", costo: 0.15, plazo: 12, desc: "Cuatro hospitales en regiones sin cobertura. Después hay que sostenerlos.", fin: { imagen: 2.5, pobreza: -0.3 }, mant: 0.02 },
    { id: "autopista", nombre: "Autopista troncal", costo: 0.25, plazo: 18, desc: "Una autovía que une el puerto con el interior productivo.", dur: { desempleo: -0.2 }, fin: { imagen: 2 }, perm: { crecimiento: 0.15 } },
    { id: "aguas", nombre: "Plan nacional de agua y cloacas", costo: 0.3, plazo: 18, desc: "Agua potable y cloacas para los barrios del conurbano y las capitales del norte.", dur: { desempleo: -0.2 }, fin: { pobreza: -1, imagen: 3 } },
    { id: "puertop", nombre: "Puerto de aguas profundas", costo: 0.3, plazo: 20, desc: "Barcos más grandes y fletes más baratos para exportar.", dur: { desempleo: -0.1 }, fin: { imagen: 1.5 }, perm: { crecimiento: 0.1, reservas: 120 } },
    { id: "gasoducto", nombre: "Gasoducto troncal", costo: 0.35, plazo: 15, desc: "Lleva el gas de la cuenca neuquina a los centros industriales: menos importación de energía.", dur: { desempleo: -0.15 }, fin: { imagen: 2 }, perm: { crecimiento: 0.1, reservas: 250 } },
    { id: "viviendasn", nombre: "Plan nacional de viviendas", costo: 0.4, plazo: 18, desc: "Cincuenta mil viviendas con los municipios. Empleo en la construcción en todo el país.", dur: { desempleo: -0.35 }, fin: { pobreza: -1.5, imagen: 3, tension: -3 } },
    { id: "ferrocarril", nombre: "Ferrocarril de cargas", costo: 0.4, plazo: 24, desc: "Recuperar los ramales de carga: la cosecha llega al puerto más barata.", dur: { desempleo: -0.15 }, fin: { imagen: 2 }, perm: { crecimiento: 0.25, reservas: 100 } },
    { id: "represa", nombre: "Represa hidroeléctrica", costo: 0.6, plazo: 30, desc: "Energía propia por décadas. Es la obra más cara y la que más tarda.", dur: { desempleo: -0.2 }, fin: { imagen: 3 }, perm: { crecimiento: 0.2, reservas: 150 } },
  ],
};

// empresas que se presentan. precio y plazo: factor sobre el presupuesto oficial; calidad y riesgo de 0 a 100
const EMPRESAS_OBRA = [
  { id: "delplata", nombre: "Constructora Del Plata S.A.", precio: [0.98, 1.12], calidad: [62, 80], riesgo: [28, 45], plazo: [0.9, 1.05], aportante: "Constructora Del Plata S.A.", nota: "La constructora más grande del país. Tiene obras en todas las provincias y buenos amigos en la política." },
  { id: "vialco", nombre: "Vialco S.A.", precio: [0.92, 1.05], calidad: [55, 75], riesgo: [10, 24], plazo: [0.95, 1.15], redet: 0.06, nota: "Cumple, pero tiene fama de pedir redeterminaciones de precios a mitad de obra." },
  { id: "litoral", nombre: "Hormigones del Litoral S.R.L.", precio: [0.85, 0.98], calidad: [40, 62], riesgo: [14, 30], plazo: [1.05, 1.3], nota: "Pyme regional, barata. Suele atrasarse." },
  { id: "andina", nombre: "Ingeniería Andina S.A.", precio: [1.05, 1.2], calidad: [78, 94], riesgo: [4, 12], plazo: [0.85, 1.0], nota: "Cara y prolija: auditorías limpias y obras que duran." },
  { id: "ute", nombre: "UTE Ribera Sur", precio: [0.78, 0.9], calidad: [32, 52], riesgo: [38, 60], plazo: [0.9, 1.15], nota: "Unión transitoria armada para esta licitación. Oferta temeraria: nadie sabe quién está detrás." },
  { id: "coop", nombre: "Cooperativa de Trabajo El Progreso", precio: [0.88, 1.0], calidad: [38, 58], riesgo: [12, 26], plazo: [1.05, 1.35], solo: "local", efecto: { tension: -1.5 }, nota: "Cooperativa barrial: emplea vecinos y los movimientos sociales la apoyan." },
  { id: "centro", nombre: "Obras del Centro S.R.L.", precio: [0.95, 1.1], calidad: [48, 68], riesgo: [22, 40], plazo: [0.95, 1.15], amigo: true, nota: "Su dueño es amigo de un funcionario de tu gobierno. Se va a notar." },
  { id: "consorcio", nombre: "Consorcio Ibérico-Asiático de Infraestructura", precio: [0.9, 1.05], calidad: [65, 85], riesgo: [10, 22], plazo: [0.9, 1.05], solo: "nacion", nota: "Grupo extranjero con espalda financiera. Pide garantías y jurisdicción en el exterior." },
];

const MODALIDADES_OBRA = {
  publica: { nombre: "Licitación pública", desc: "Se publica en el Boletín Oficial y se presentan varias empresas. Las ofertas se abren el mes que viene. Precios más bajos y menos riesgo." },
  directa: { nombre: "Contratación directa por emergencia", desc: "Elegís entre dos empresas hoy mismo. Sale más caro, la oposición lo denuncia y el riesgo de sobreprecios es alto." },
};
const MAX_OBRAS_MARCHA = 4, MAX_LICITACIONES = 2, CUOTAS_CREDITO = 24;

// ---------- Estado ----------
function esPresidenteObras() { return S && S.fase === "gobierno"; }
function escalaObras() { return esPresidenteObras() ? "presidente" : (S.cfg && S.cfg.objetivo === "gobernador" ? "gobernador" : "intendente"); }
function obrasDisponibles() { return S && (S.fase === "gobierno" || S.fase === "gobiernoLocal"); }
function obrasEst() {
  if (!S.obrasPub) S.obrasPub = { lics: [], obras: [], creditos: [], n: 0, hechas: 0 };
  return S.obrasPub;
}
function catalogoObras() { return OBRAS_CATALOGO[escalaObras()] || []; }
function obraCat(id) { for (const k in OBRAS_CATALOGO) { const o = OBRAS_CATALOGO[k].find(x => x.id === id); if (o) return o; } return null; }
function obrasEnMarcha() { return obrasEst().obras.filter(o => o.estado === "marcha" || o.estado === "impugnada"); }
function mesObras() { return S.mes || 1; }
const azarEntre = (a, b) => a + R.rand() * (b - a);

// ---------- Plata: cuánto cuesta por mes ----------
// local: certificado mensual de una obra pagada con caja
function cuotaObra(o) { const resto = Math.max(1, Math.ceil(o.plazo * (1 - o.avance) - 1e-6)); return Math.max(0, o.costo - o.pagado) / resto; }
// intereses mensuales estimados por cada unidad de deuda (local: escalas.js cobra deuda × 0,05 por trimestre)
const INTERES_MES_LOCAL = 0.05 / 3;
function interesNacAnual() { return typeof interesesDeuda === "function" && S.ind.deuda > 0 ? interesesDeuda() / S.ind.deuda : 0.04; }
// costo financiero total estimado de financiar `costo` con deuda
function costoFinanciero(costo) {
  if (esPresidenteObras()) return { porAnio: costo * interesNacAnual(), texto: "" };
  // amortización lineal en 24 cuotas: saldo medio ≈ la mitad del capital durante 2 años
  const total = costo * INTERES_MES_LOCAL * (CUOTAS_CREDITO + 1) / 2;
  return { total, cuota: costo / CUOTAS_CREDITO, interesMes: costo * INTERES_MES_LOCAL };
}
// flujos del mes para la caja local (montos por mes). fijar = cierre real: anota qué se paga
function obrasFlujoLocal(fijar) {
  const E = S.obrasPub; const out = { certificados: 0, amort: 0, mant: 0, rinde: 0, frenadas: 0 };
  if (!E || esPresidenteObras()) return out;
  let caja = S.ind.caja;
  for (const o of E.obras) {
    if (o.estado === "marcha" && o.fin === "caja") {
      const c = cuotaObra(o);
      // sin caja para el certificado, la empresa no cobra y frena
      const paga = caja >= c * 0.5;
      if (paga) { out.certificados += c; caja -= c; } else out.frenadas++;
      if (fijar) o.pagoMes = paga ? c : 0;
    } else if (fijar) o.pagoMes = 0;
    if (o.estado === "terminada") { const C = obraCat(o.cat) || {}; out.mant += (C.mant || 0) * mantRelativo(o); out.rinde += (C.rinde || 0) * (o.calidad / 75); }
  }
  for (const c of E.creditos) if (c.pagadas < c.cuotas) out.amort += c.capital / c.cuotas;
  return out;
}
function mantRelativo(o) { return o.calidad < 50 ? 1.3 : o.calidad > 80 ? 0.85 : 1; }
// economía nacional: Tesoro, empleo de la obra y efectos permanentes
function obrasEcoNac() {
  const E = S.obrasPub; if (!E || !esPresidenteObras()) return {};
  const X = {}; const suma = (k, v) => { X[k] = (X[k] || 0) + v; };
  const m = mesObras();
  for (const o of E.obras) {
    const C = obraCat(o.cat) || {};
    if (o.estado === "marcha") {
      // el motor amplifica 2,5 veces lo que se suma al déficit: así la obra mueve el déficit lo que cuesta por año
      if (o.fin === "tesoro") suma("deficit", cuotaObra(o) * 12 * 0.4);
      for (const k in (C.dur || {})) suma(k, C.dur[k]);
    }
    if (o.estado === "terminada") {
      if (C.mant) suma("deficit", C.mant * 0.4 * mantRelativo(o));
      if (C.perm && m - o.terminada < 36) for (const k in C.perm) suma(k, C.perm[k] * (o.calidad / 75));
    }
  }
  return X;
}
if (typeof EXTRA_ECO !== "undefined") EXTRA_ECO.push(obrasEcoNac);
// cuánto aporta hoy el plan de obras al déficit (pp del PBI por año) y su costo mensual
function obrasTesoroAnual() { const E = S.obrasPub; if (!E) return 0; return E.obras.filter(o => o.estado === "marcha" && o.fin === "tesoro").reduce((a, o) => a + cuotaObra(o) * 12, 0); }

// ---------- Licitar ----------
function generarOfertas(C, modalidad) {
  const local = !esPresidenteObras();
  let pool = EMPRESAS_OBRA.filter(e => !e.solo || e.solo === (local ? "local" : "nacion"));
  const favor = (S.favores || []).find(f => !f.cumplido && /obra/i.test(f.favor));
  let elegidas;
  if (modalidad === "directa") {
    // a dedo: las de siempre
    const amigas = pool.filter(e => e.amigo || e.aportante || e.id === "ute");
    elegidas = []; while (elegidas.length < 2 && amigas.length) elegidas.push(amigas.splice(Math.floor(R.rand() * amigas.length), 1)[0]);
  } else {
    pool = pool.slice(); const n = 3 + (R.rand() < 0.6 ? 1 : 0) + (C.costo > (local ? 30 : 0.3) ? 1 : 0);
    elegidas = []; while (elegidas.length < n && pool.length) elegidas.push(pool.splice(Math.floor(R.rand() * pool.length), 1)[0]);
    // si una constructora aportó a tu campaña, se presenta seguro
    const ap = favor && EMPRESAS_OBRA.find(e => e.aportante === favor.aportante);
    if (ap && !elegidas.includes(ap)) elegidas[elegidas.length - 1] = ap;
  }
  return elegidas.map(e => {
    const dir = modalidad === "directa";
    const precio = C.costo * azarEntre(...e.precio) * (dir ? azarEntre(1.12, 1.3) : 0.97);
    const plazo = Math.max(2, Math.round(C.plazo * azarEntre(...e.plazo)));
    const calidad = Math.round(azarEntre(...e.calidad));
    const riesgo = Math.round(R.clamp(azarEntre(...e.riesgo) + (dir ? 15 : 0), 0, 95));
    const aporto = !!(favor && e.aportante && favor.aportante === e.aportante);
    return { emp: e.id, nombre: e.nombre, precio: Math.round(precio * (local ? 10 : 1000)) / (local ? 10 : 1000), plazo, calidad, riesgo, aporto, amigo: !!e.amigo, nota: e.nota };
  });
}
function llamarLicitacion(catId, modalidad) {
  if (!obrasDisponibles()) return { ok: false, msg: "Las obras se licitan desde el gobierno." };
  const C = catalogoObras().find(x => x.id === catId); if (!C) return { ok: false, msg: "Esa obra no existe en tu nivel de gobierno." };
  if (!MODALIDADES_OBRA[modalidad]) return { ok: false, msg: "Modalidad desconocida." };
  const E = obrasEst();
  if (E.lics.length >= MAX_LICITACIONES) return { ok: false, msg: `Ya tenés ${E.lics.length} licitaciones abiertas: adjudicá o anulá alguna antes de llamar otra.`, tipo: "aviso" };
  if (obrasEnMarcha().length >= MAX_OBRAS_MARCHA) return { ok: false, msg: `Ya hay ${MAX_OBRAS_MARCHA} obras en marcha: la administración no da abasto para controlar más.`, tipo: "aviso" };
  if (E.lics.some(l => l.cat === catId) || obrasEnMarcha().some(o => o.cat === catId)) return { ok: false, msg: "Esa obra ya está licitada o en marcha.", tipo: "aviso" };
  const hacer = () => {
    const lic = { uid: ++E.n, cat: catId, nombre: C.nombre, modalidad, mes: mesObras(), abre: mesObras() + (modalidad === "publica" ? 1 : 0), ofertas: generarOfertas(C, modalidad), oficial: C.costo };
    E.lics.push(lic);
    let msg;
    if (modalidad === "publica") {
      msg = `Llamaste a licitación pública para ${C.nombre.toLowerCase()} con un presupuesto oficial de ${fmtObra(C.costo)}. Los sobres se abren el mes que viene.`;
      if (typeof publicarBoletin === "function") publicarBoletin("resolucion", `Llamado a licitación pública: ${C.nombre}`, `Presupuesto oficial: ${fmtObra(C.costo)}. Plazo de obra: ${C.plazo} meses.`);
    } else {
      msg = `Declaraste la emergencia y vas a contratar directo ${C.nombre.toLowerCase()}. Ya tenés dos ofertas sobre la mesa. La oposición habla de "obra a dedo".`;
      S.riesgo = (S.riesgo || 0) + 3;
      if (esPresidenteObras()) aplicarEfectos({ imagen: -1, legitimidad: -1 }); else aplicarLocal({ imagen: -1, legitimidad: -1 });
      if (typeof titular === "function") titular("Diario El Faro", `Obra a dedo: ${C.nombre.toLowerCase()} se contrata sin licitación`);
    }
    log(msg, modalidad === "publica" ? "info" : "aviso");
    return { ok: true, msg, tipo: modalidad === "publica" ? "info" : "aviso", lic };
  };
  return typeof conCasillero === "function" ? conCasillero(1, hacer) : hacer();
}
function anularLicitacion(uid) {
  const E = obrasEst(), i = E.lics.findIndex(l => l.uid === uid); if (i < 0) return { ok: false, msg: "Esa licitación ya no está." };
  const l = E.lics.splice(i, 1)[0];
  const msg = `Dejaste sin efecto la licitación de ${l.nombre.toLowerCase()}.`; log(msg, "info"); return { ok: true, msg, tipo: "info" };
}
function licAbierta(l) { return mesObras() >= l.abre; }

// ¿se puede pagar? para mostrar antes de adjudicar
function evaluarFinanciamiento(precio, plazo, fin) {
  const I = S.ind;
  if (esPresidenteObras()) {
    if (fin === "deuda") {
      const E = typeof eco === "function" ? eco() : {};
      if (E.default) return { ok: false, motivo: "Estás en default: nadie te presta." };
      if ((E.riesgo || 0) > 1100) return { ok: false, motivo: `Con el riesgo país en ${Math.round(E.riesgo)} los mercados están cerrados.` };
      return { ok: true, texto: `La deuda sube ${fmt(precio, 2)}% del PBI y paga unos ${fmt(precio * interesNacAnual(), 3)} pp de intereses por año.` };
    }
    return { ok: true, texto: `El déficit sube ${fmt(precio / plazo * 12, 2)} pp del PBI por año durante ${plazo} meses.` };
  }
  if (fin === "deuda") {
    if (I.deuda + precio > 140) return { ok: false, motivo: `Con ${Math.round(I.deuda)} de deuda ningún banco te presta más.` };
    const cf = costoFinanciero(precio);
    return { ok: true, texto: `Cuota de ${fmt(cf.cuota, 2)} por mes durante ${CUOTAS_CREDITO} meses, más intereses (≈ ${fmt(cf.total, 1)} en total). Necesita ${tipoNormaObras()} de ${cuerpoObras()}.` };
  }
  const cuota = precio / plazo;
  const P = typeof proyeccionMesLocal === "function" ? proyeccionMesLocal() : null;
  const saldo = P ? P.saldo : 0, nuevo = saldo - cuota;
  const meses = nuevo < 0 ? Math.floor(Math.max(0, I.caja) / -nuevo) : Infinity;
  const alcanza = I.caja >= precio || meses >= plazo;
  return { ok: true, alcanza, cuota, texto: `Certificados de ${fmt(cuota, 2)} por mes durante ${plazo} meses. ${nuevo >= 0 ? `Aun así seguís con superávit (${fmt(nuevo, 2)} por mes).` : `Te deja en déficit de ${fmt(-nuevo, 2)} por mes: ${alcanza ? `la caja aguanta ${isFinite(meses) ? meses + " meses" : "la obra"}` : `la caja se acaba en ${meses} ${meses === 1 ? "mes" : "meses"} y la obra se frena`}.`}` };
}
function cuerpoObras() { return S.cfg.objetivo === "gobernador" ? "la Legislatura" : "el Concejo Deliberante"; }
function tipoNormaObras() { return S.cfg.objetivo === "gobernador" ? "ley" : "ordenanza"; }

function adjudicarObra(uid, idx, fin) {
  const E = obrasEst(), l = E.lics.find(x => x.uid === uid);
  if (!l) return { ok: false, msg: "Esa licitación ya no está." };
  if (!licAbierta(l)) return { ok: false, msg: `Los sobres se abren en el mes ${l.abre}.`, tipo: "aviso" };
  const of = l.ofertas[idx]; if (!of) return { ok: false, msg: "Esa oferta no existe." };
  const pres = esPresidenteObras();
  fin = pres ? (fin === "deuda" ? "deuda" : "tesoro") : (fin === "deuda" ? "deuda" : "caja");
  const ev = evaluarFinanciamiento(of.precio, of.plazo, fin);
  if (!ev.ok) return { ok: false, msg: ev.motivo, tipo: "aviso" };
  const pasos = [];
  // endeudarse en una provincia o un municipio necesita autorización de la Legislatura o del Concejo
  if (!pres && fin === "deuda" && typeof votarLegislatura === "function") {
    const v = votarLegislatura({ ideo: 50 }, -4);
    pasos.push(v);
    if (!v.aprobado) { const msg = `${cuerpoObras()[0].toUpperCase() + cuerpoObras().slice(1)} no autorizó el endeudamiento para ${l.nombre.toLowerCase()}. Podés adjudicarla con caja o volver a intentarlo.`; log(msg, "malo"); return { ok: false, msg, pasos, tipo: "malo" }; }
  }
  const C = obraCat(l.cat);
  const barata = Math.min(...l.ofertas.map(o => o.precio));
  const o = { uid: ++E.n, cat: l.cat, nombre: l.nombre, emp: of.emp, empresa: of.nombre, costo: of.precio, costo0: of.precio, plazo: of.plazo, calidad: of.calidad, riesgo: of.riesgo, fin, avance: 0, pagado: 0, estado: "marcha", desde: mesObras(), modalidad: l.modalidad, redets: 0, atrasos: 0, aporto: of.aporto, amigo: of.amigo };
  E.lics = E.lics.filter(x => x !== l);
  E.obras.push(o);
  let extra = "";
  // las que pierden pueden impugnar si no ganó la más barata
  if (l.modalidad === "publica" && of.precio > barata * 1.08 && R.rand() < 0.45) {
    o.estado = "impugnada"; o.reanuda = mesObras() + 1 + (R.rand() < 0.5 ? 1 : 0);
    extra += ` Las empresas que perdieron impugnan la adjudicación porque no elegiste la oferta más barata: la obra arranca en el mes ${o.reanuda}.`;
  }
  if (of.aporto) {
    const f = (S.favores || []).find(x => !x.cumplido && x.aportante === EMPRESAS_OBRA.find(e => e.id === of.emp).aportante);
    if (f) f.cumplido = true;
    S.riesgo = (S.riesgo || 0) + 5;
    extra += " Le cumpliste el favor a quien financió tu campaña: los periodistas ya están mirando.";
  }
  if (of.amigo) { S.riesgo = (S.riesgo || 0) + 3; extra += " En la oposición ya preguntan por el dueño de la empresa."; }
  if (fin === "deuda") {
    S.ind.deuda += of.precio;
    if (!pres) E.creditos.push({ uid: o.uid, obra: o.nombre, capital: of.precio, cuotas: CUOTAS_CREDITO, pagadas: 0 });
    extra += pres ? ` Se financia con un bono: la deuda sube ${fmt(of.precio, 2)}% del PBI.` : ` Se financia con un crédito: la caja devuelve ${fmt(of.precio / CUOTAS_CREDITO, 2)} por mes durante ${CUOTAS_CREDITO} meses, más los intereses.`;
  } else extra += pres ? " Se paga con fondos del Tesoro a medida que avanza." : " Se paga con la caja, un certificado por mes a medida que avanza.";
  const emp = EMPRESAS_OBRA.find(e => e.id === of.emp);
  if (emp && emp.efecto) { if (pres) aplicarEfectos(emp.efecto); else aplicarLocal(emp.efecto); }
  if (typeof publicarBoletin === "function") publicarBoletin("resolucion", `Adjudicación: ${o.nombre}`, `${of.nombre}, por ${fmtObra(of.precio)} y ${of.plazo} meses (${MODALIDADES_OBRA[l.modalidad].nombre.toLowerCase()}).`);
  if (typeof titular === "function") titular("Diario El Faro", `${of.nombre} construirá ${o.nombre.toLowerCase()}`);
  const msg = `Adjudicaste ${o.nombre.toLowerCase()} a ${of.nombre} por ${fmtObra(of.precio)} en ${of.plazo} meses.${extra}`;
  log(msg, of.riesgo > 40 ? "aviso" : "bueno");
  return { ok: true, msg, pasos, tipo: of.riesgo > 40 ? "aviso" : "bueno", obra: o };
}

// ---------- Mes a mes ----------
function avanzarObrasMes(ev) {
  const E = S.obrasPub; if (!E || !obrasDisponibles()) return;
  const pres = esPresidenteObras(), I = S.ind, m = mesObras();
  const aplicar = ef => pres ? aplicarEfectos(ef) : aplicarLocal(ef);
  const infl = pres ? I.inflacion : (S.inflNacional || 2);
  // cuotas de los créditos locales: bajan la deuda
  for (const c of E.creditos) if (c.pagadas < c.cuotas) { c.pagadas++; I.deuda = Math.max(0, I.deuda - c.capital / c.cuotas); }
  E.creditos = E.creditos.filter(c => c.pagadas < c.cuotas);
  // licitaciones: aviso cuando se abren los sobres
  for (const l of E.lics) if (l.abre <= m && !l.avisada && l.modalidad === "publica") { l.avisada = true; ev.push({ titulo: "Apertura de sobres", texto: `Se abrieron las ofertas para ${l.nombre.toLowerCase()}: se presentaron ${l.ofertas.length} empresas. Elegí la ganadora en Obras públicas.`, tipo: "info" }); }
  // licitaciones viejas sin adjudicar caducan
  E.lics = E.lics.filter(l => { if (m - l.abre >= 4) { ev.push({ titulo: "Licitación caída", texto: `Pasaron meses sin adjudicar ${l.nombre.toLowerCase()}: las ofertas vencieron.`, tipo: "aviso" }); return false; } return true; });
  for (const o of E.obras) {
    const C = obraCat(o.cat) || {};
    if (o.estado === "impugnada") { if (m >= o.reanuda) o.estado = "marcha"; continue; }
    if (o.estado === "terminada") {
      if (o.falla && m >= o.falla && !o.fallo) {
        o.fallo = true; aplicar(pres ? { imagen: -3, legitimidad: -2 } : { imagen: -3, servicios: -2 });
        ev.push({ titulo: "Se rompe una obra nueva", texto: `${o.nombre} empezó a fallar a pocos meses de inaugurada. ${o.empresa} culpa al proyecto; los vecinos te culpan a vos.`, tipo: "malo" });
        if (typeof titular === "function") titular("Diario El Faro", `Escándalo: ${o.nombre.toLowerCase()} ya se rompe`);
      }
      continue;
    }
    if (o.estado !== "marcha") continue;
    // pago del mes
    let pago = 0;
    if (o.fin === "caja") pago = o.pagoMes || 0;
    else pago = cuotaObra(o);
    // si ya se pagó todo (por atrasos el pago se adelanta al avance), la empresa termina sin cobrar más
    const frenada = o.fin === "caja" && pago <= 0 && o.costo - o.pagado > 1e-6;
    if (frenada) {
      o.frenos = (o.frenos || 0) + 1;
      if (o.frenos === 1 || o.frenos % 3 === 0) ev.push({ titulo: "Obra frenada", texto: `${o.empresa} paró ${o.nombre.toLowerCase()}: no hay caja para pagar el certificado del mes.`, tipo: "malo" });
      aplicar(pres ? {} : { imagen: -0.5 });
      continue;
    }
    o.pagado += pago;
    // atrasos: empresas flojas y riesgosas
    const pAtraso = 0.04 + (100 - o.calidad) / 1000 + o.riesgo / 800;
    if (R.rand() < pAtraso) {
      o.atrasos++;
      if (o.atrasos <= 2) ev.push({ titulo: "Atraso en la obra", texto: `${o.nombre}: ${o.empresa} no cumple el cronograma este mes.`, tipo: "aviso" });
    } else o.avance = Math.min(1, o.avance + 1 / o.plazo);
    // durante la obra: empleo
    if (!pres && C.dur) aplicar(C.dur);
    // redeterminación de precios: con inflación alta, las empresas piden más
    const emp = EMPRESAS_OBRA.find(e => e.id === o.emp) || {};
    const pRedet = 0.02 + (emp.redet || 0) + Math.max(0, infl - 2) * 0.012 + o.riesgo / 1500;
    if (o.avance < 1 && o.redets < 3 && R.rand() < pRedet) {
      const suba = Math.round((o.costo - o.pagado) * azarEntre(0.08, 0.18) * 100) / 100;
      if (suba > 0) {
        o.costo += suba; o.redets++;
        if (o.fin === "deuda") { I.deuda += suba; const c = E.creditos.find(x => x.uid === o.uid); if (c) c.capital += suba; }
        ev.push({ titulo: "Redeterminación de precios", texto: `${o.empresa} pidió actualizar el precio de ${o.nombre.toLowerCase()} por la inflación: la obra cuesta ${fmtObra(suba)} más (${fmtObra(o.costo)} en total).`, tipo: "aviso" });
      }
    }
    // escándalo por sobreprecios
    if (!o.escandalo && R.rand() < o.riesgo / 100 * 0.035 * (o.modalidad === "directa" ? 1.5 : 1)) {
      o.escandalo = true;
      aplicar({ imagen: -5, legitimidad: -4 });
      S.riesgo = (S.riesgo || 0) + 4;
      if (pres) S.causas = (S.causas || 0) + 1;
      const txt = `${o.empresa} y ${o.nombre.toLowerCase()}: un periodista revela sobreprecios y retornos${o.aporto ? ". La constructora había financiado tu campaña" : o.amigo ? ". El dueño es amigo de un funcionario" : ""}.`;
      ev.push({ titulo: "Escándalo en la obra pública", texto: txt + (pres ? " Un fiscal federal abre una causa." : " La oposición pide informes."), tipo: "malo" });
      if (typeof titular === "function") titular("Diario El Faro", `Sobreprecios en ${o.nombre.toLowerCase()}: apuntan a ${o.empresa}`);
      if (typeof registrarHito === "function") registrarHito({ tipo: "escandalo", txt: `Sobreprecios en ${o.nombre.toLowerCase()}`, peso: 2, valor: -3, mult: "escandalo" });
    }
    // inauguración
    if (o.avance >= 1 - 1e-9) {
      o.estado = "terminada"; o.terminada = m; E.hechas++;
      const q = 0.6 + o.calidad / 100 * 0.6;
      const ef = {}; for (const k in (C.fin || {})) ef[k] = C.fin[k] * q;
      aplicar(ef);
      if (o.calidad < 55 && R.rand() < (60 - o.calidad) / 40) o.falla = m + 4 + Math.floor(R.rand() * 7);
      const sobre = o.costo / o.costo0 - 1;
      ev.push({ titulo: "Inauguración", texto: `Cortaste la cinta de ${o.nombre.toLowerCase()}. La hizo ${o.empresa} en ${Math.max(1, m - o.desde)} meses${sobre > 0.02 ? `, con un ${Math.round(sobre * 100)}% de sobrecosto` : ""}. Calidad: ${etiquetaCalidad(o.calidad).toLowerCase()}.`, tipo: "bueno" });
      if (typeof titular === "function") titular("Diario El Faro", `Quedó inaugurada ${o.nombre.toLowerCase()}`);
      if (typeof registrarHito === "function") registrarHito({ tipo: "obra", txt: `Inauguró ${o.nombre.toLowerCase()}`, peso: 1.2, valor: 1.2 + (o.calidad - 60) / 50, mult: "obras" });
    }
  }
  // quedan solo las terminadas recientes para no inflar la partida guardada
  const viejas = E.obras.filter(o => o.estado === "terminada" && m - o.terminada > 40 && !(obraCat(o.cat) || {}).mant && !(obraCat(o.cat) || {}).rinde);
  if (viejas.length) E.obras = E.obras.filter(o => !viejas.includes(o));
}
function etiquetaCalidad(c) { return c >= 80 ? "Excelente" : c >= 65 ? "Buena" : c >= 50 ? "Regular" : "Mala"; }
function etiquetaRiesgo(r) { return r >= 40 ? "Alto" : r >= 20 ? "Medio" : "Bajo"; }
// montos legibles
function fmtObra(v) {
  if (!esPresidenteObras()) return `${fmt(v, v < 10 ? 1 : 0)} de caja`;
  const p = typeof plataNac === "function" ? plataNac(v) : null;
  return p ? `${fmt(v, 2)}% del PBI (${p.pesos})` : `${fmt(v, 2)}% del PBI`;
}

// ---------- Enganches con el cierre del mes ----------
if (typeof terminarTrimestre === "function") terminarTrimestre = (orig => function () { const ev = orig(); try { if (!S.perdio && S.fase === "gobierno") avanzarObrasMes(ev); } catch (e) { if (typeof console !== "undefined") console.error(e); } return ev; })(terminarTrimestre);
if (typeof finTrimestreLocal === "function") finTrimestreLocal = (orig => function () { const ev = orig(); try { if (!S.perdio && S.fase === "gobiernoLocal") avanzarObrasMes(ev); } catch (e) { if (typeof console !== "undefined") console.error(e); } return ev; })(finTrimestreLocal);
// cada mandato arranca sin obras propias
if (typeof iniciarGobierno === "function") iniciarGobierno = (orig => function () { const r = orig.apply(this, arguments); S.obrasPub = null; return r; })(iniciarGobierno);
if (typeof iniciarGobiernoLocal === "function") iniciarGobiernoLocal = (orig => function () { const r = orig.apply(this, arguments); S.obrasPub = null; return r; })(iniciarGobiernoLocal);
