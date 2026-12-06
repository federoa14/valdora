// =============================================================
//  VALDORA - Redactor en lenguaje libre y asesor de proyectos
//  El jugador escribe "quiero una ley que..." y el asesor la lee:
//  qué hace (crear un programa, un impuesto, prohibir, penar...),
//  sobre qué área, para quién, cuánto, con qué sanción, cómo se
//  financia, dónde rige, por cuánto tiempo y por qué instrumento.
//  Con eso arma las piezas del redactor (redactor.js), conserva el
//  objeto con las palabras del jugador como artículo 1°, y propone
//  cambios concretos para mejorarla: cada sugerencia se prueba
//  antes y muestra cómo cambian la chance, el costo, el riesgo
//  judicial y la opinión pública.
// =============================================================

const OBJ_LEY_RE = [
  { id: "derogar", re: /\b(deroga\w*|anula\w* la (ley|medida)|deja\w* sin efecto|dejar sin efecto|elimina\w* la (ley|medida)|elimin\w* el decreto)\b/ },
  { id: "penas", re: /\b(pena|penas|carcel|prision|castig\w*|penaliz\w*|criminaliz\w*|imputabilidad|codigo penal|tipific\w*|delito|delitos)\b/ },
  { id: "impuestoBaja", re: /\b((baj\w*|elimin\w*|reduc\w*|exim\w*|sac\w*|quit\w*|suprim\w*|bajen) (el |la |los |las )?(\w+ )?(impuestos?|iva|ganancias|tasas?|retenciones|ingresos brutos|tributos?|alicuotas?|cargas)|exencion\w*|alivio fiscal|no paguen (el |la )?(impuesto|iva|ganancias))\b/ },
  { id: "impuestoSube", re: /\b(impuesto|impuestos|tasa especial|contribucion especial|aporte solidario|aporte extraordinario|grava\w*|gravamen|tributo|recargo|que paguen mas|cobrar(les)? (mas|un))\b/ },
  { id: "organismo", re: /\b(crea\w* (una |un |el |la )?(agencia|organismo|ente|oficina|defensoria|observatorio|consejo|instituto|comision|registro|fiscalia|tribunal|autoridad))|\b(agencia|ente regulador|defensoria|observatorio)\b/ },
  { id: "derecho", re: /\b(derecho a|derechos de|reconoc\w*|legaliz\w*|despenaliz\w*|matrimonio igualitario|identidad de genero|interrupcion (voluntaria )?del embarazo|eutanasia|muerte digna)\b/ },
  { id: "desregular", re: /\b(desregul\w*|liberar|libere\w*|liberaliz\w*|eliminar? (las |los )?(trabas|restricciones|cupos|permisos|registros)|simplific\w*|flexibiliz\w*|libre (competencia|mercado|importacion|comercio|contratacion)|desburocratiz\w*)\b/ },
  { id: "recorte", re: /\b(recort\w*|reduc\w* (el )?gasto|achic\w*|ajust\w*|elimin\w* (el |los |las )?(planes|plan|programas?|subsidios?|gastos?|fondos?|cargos|ministerios?|jubilaciones de privilegio|privilegios)|cerrar (el |los )?(organismos?|ministerios?)|baja\w* (el |los )?(subsidios?|gastos?))\b/ },
  { id: "regular", re: /\b(regul\w*|prohib\w*|control\w*|limit\w*|oblig\w*|exig\w*|restring\w*|requisitos|tope|topes|precios maximos|multar|sancionar|fiscaliz\w*|registr\w*|etiquetado|que no se pueda|que no puedan|impedir)\b/ },
  { id: "programa", re: /\b(crea\w*|ampli\w*|programa|plan|subsidi\w*|beneficio|asignacion|bono|becas?|fondo|construi\w*|financi\w*|invert\w*|dar|darle|otorg\w*|entreg\w*|garantiz\w*|promo\w*|foment\w*|incentiv\w*|apoy\w*|ayud\w*|gratis|gratuit\w*|universal)\b/ },
];

const AREA_LEY_RE = {
  constitucional: /constitucion|reforma constitucional|convencion constituyente/,
  electoral: /eleccion|electoral|\bvoto\b|boleta|\bpaso\b|partidos politicos|candidat|campanas? electoral|financiamiento de la politica|ficha limpia|reeleccion/,
  penal: /codigo penal|carcel|prision|imputab|delito|delitos|homicid|robo|narcotrafico|trata de personas|abuso sexual|condena/,
  tributaria: /impuesto|\biva\b|ganancias|tributo|alicuota|ingresos brutos|bienes personales|monotribut|retenciones|grandes fortunas/,
  laboral: /trabajad|empleo|laboral|salari|sueldo|indemniz|despid|jornada|convenio colectivo|sindica|gremi|paritari|teletrabajo|vacaciones|licencia por|aguinaldo|horas extra/,
  social: /pobre|jubila|pension|asignacion|plan social|comedor|alimentar|hambre|vivienda|alquiler|discapacid|ninez|infancia|adultos mayores|indigen|cuidados|garrafa/,
  seguridad: /seguridad|polic|gendarm|inseguridad|narco|armas de fuego|pirotecnia|ruidos molestos|transito|velocidad|alcohol al volante|alcoholemia|motochorro|cuidacoches|trapitos|boliches|nocturn|picadas|fuerzas federales|defensa nacional|militar|fronteras|servicio militar|camaras de seguridad/,
  educacion: /educa|escuela|docente|universi|alumno|estudiant|ciencia|investigador|becas?|alfabet|tecnolog|conectividad|jardin|secundari/,
  salud: /salud|hospital|medic|remedio|enfermer|vacun|prepaga|obra social|cannabis medicinal|salud mental|adicciones|tabaco|obesidad|etiquetado/,
  derechos: /\bderechos?\b|matrimonio|identidad|genero|diversidad|mujeres|igualdad|discrimina|aborto|embarazo|eutanasia|muerte digna|adopcion|consumidor|privacidad|datos personales|libertad de|cannabis|animales/,
  institucional: /transparen|corrupc|acceso a la informacion|etica publica|declaracion jurada|organismo de control|auditoria|lobby|gastos reservados|nepotismo|privilegios|jubilaciones de privilegio|cargos politicos|funcionarios/,
  ambiente: /ambient|arbolado|espacios verdes|plazas|parques|ruido|bolsas|sorbetes|bosque|glaciar|humedal|clima|contamina|residuo|basura|reciclaj|energia|renovable|miner|\bagua\b|incendio|fauna|pesca|plastico|agroquimic|litio|petrol|hidrocarbur/,
  exterior: /tratado|acuerdo (comercial|internacional)|convenio internacional|mercosur|\bonu\b|relaciones exteriores|aranceles|importacion|malvinas/,
  federal: /coparticipacion|provincias|federal|regalia|municipios|gobernadores|intendentes|capital federal/,
  economia: /econom|ferias?|horario comercial|delivery|aplicaciones|uber|taxis|remises|alquileres temporarios|kioscos|industria|pyme|empresa|comercio|precio|inflaci|inversi|produccion|\bcampo\b|agro|turismo|banco|credito|dolar|moneda|competencia|monopolio|consumo|supermercad|alimentos|exporta|emprende|software|cooperativ/,
};
// local: el intendente y el gobernador tienen menos materias
const AREA_LOCAL_EQ = { derechos: "social", penal: "seguridad", electoral: "institucional", federal: "economia", exterior: "economia", constitucional: "institucional" };
const GRUPO_POR_AREA = { social: "informales", salud: "jubilados", educacion: "jovenes", laboral: "trabajadores", economia: "empresarios", seguridad: "media", derechos: "jovenes", ambiente: "jovenes", federal: "media", tributaria: "media", institucional: "media" };

const LIMITES_LEY = [
  { re: /pena de muerte|fusila|pena capital/, txt: "La pena de muerte no se puede restablecer: lo prohíbe el Pacto de San José de Costa Rica, que tiene jerarquía constitucional (art. 4). La Justicia la anularía." },
  { re: /censur|cerrar (los )?(medios|diarios|canales)|prohibir (los )?(medios|diarios|periodistas)/, txt: "La censura previa está prohibida (arts. 14 y 32 de la Constitución). Una ley así cae en el primer amparo." },
  { re: /confisca|sin indemnizacion|quitarles (las|sus) (propiedades|casas|tierras)/, txt: "La confiscación está abolida (art. 17): una expropiación necesita ley de utilidad pública e indemnización previa." },
  { re: /retroactiv/, txt: "Una ley penal no puede aplicarse hacia atrás en perjuicio del acusado (art. 18). En otras materias, la retroactividad no puede afectar derechos adquiridos." },
  { re: /prohibir (el |al |a los )?partido|proscri/, txt: "Prohibir partidos choca con el art. 38: solo la Justicia electoral puede quitar la personería por causas previstas en la ley." },
  { re: /reeleccion indefinida|perpetu|tercer mandato/, txt: "La reelección indefinida del presidente exige reformar la Constitución (arts. 30 y 90): dos tercios del Congreso y una Convención." },
  { re: /recuperar las malvinas por la fuerza|guerra|invadir/, txt: "Una ley no puede ordenar una acción militar ofensiva: la Constitución manda recuperar Malvinas por medios pacíficos (Disposición Transitoria Primera) y la Carta de la ONU prohíbe el uso de la fuerza." },
  { re: /por raza|por religion|por nacionalidad|a los extranjeros no|prohibir la entrada de (los )?(bolivianos|paraguayos|peruanos|venezolanos|chinos)/, txt: "Las distinciones por raza, religión u origen son discriminatorias (arts. 16 y 20, y la Convención contra la Discriminación Racial). Alto riesgo de inconstitucionalidad." },
];

function nivelMonto(t) {
  if (/\b(universal|masiv\w*|para todos|todo el pais|gigante|enorme|historic\w*)\b/.test(t)) return "masivo";
  const mg = leerMagnitud(t);
  if (mg.pct != null && /%|por ciento/.test(t)) return mg.pct <= 5 ? "simbolico" : mg.pct <= 15 ? "moderado" : mg.pct <= 40 ? "fuerte" : "masivo";
  if (mg.m >= 2) return "masivo";
  if (mg.m >= 1.5) return "fuerte";
  if (mg.m <= 0.5) return "simbolico";
  return null;
}

function objetoDeTexto(texto) {
  let s = String(texto || "").trim().replace(/\s+/g, " ");
  s = s.replace(/^(yo )?(quiero|quisiera|necesito|me gustaria|propongo|vamos a|hay que|tenemos que|habria que)( (hacer|presentar|mandar|armar|impulsar|sacar|aprobar|escribir|redactar))?( (una|un|la|el))?( (ley|proyecto( de ley)?|decreto|ordenanza|norma|dnu|resolucion))?( (que|para|de|sobre|por la cual|por el cual))?\s*/i, "");
  s = s.replace(/^(sancion[aá]|aprob[aá]|hac[eé]|haceme|mand[aá]|present[aá]|redact[aá]|escrib[ií]|arm[aá]|sac[aá])\s+/i, "");
  s = s.replace(/^(una|un|la|el)?\s*(ley|proyecto( de ley)?|decreto|ordenanza|dnu)( (que|para|de|sobre|por la cual))?\s+/i, "");
  s = s.replace(/[.\s]+$/, "");
  if (s.length < 6) return "";
  return s.charAt(0).toLowerCase() + s.slice(1);
}

// el tema con las palabras del jugador, para el título: "boleto gratis", "los supermercados"
const SOBRA_TEMA = /^(ley|leyes|proyecto|programa|plan|regimen|impuesto|impuestos|tasa|contribucion|norma|decreto|nacional|provincial|municipal|todos|todas|toda|todo|cosa|cosas|gente|agencia|organismo|ente|oficina|instituto|observatorio|defensoria|consejo|comision|registro|control|piloto|prueba|universal|masivo|masiva|gratis)$/;
function temaDe(objeto) {
  const ws = String(objeto || "").replace(/[.,;:()«»"]/g, " ").split(/\s+/).filter(Boolean);
  const out = [];
  for (const w of ws) {
    const n = normOrden(w);
    const conector = /^(de|del|la|las|los|el)$/.test(n);
    const util = n.length >= 4 && !RELLENO_ORDEN.has(n) && !VERBOS_ORDEN.test(n) && !SOBRA_TEMA.test(n) && !/^(que|para|con|sin|por|los|las|una|uno|unos|unas|cada|como|cuando|donde|mas|muy)$/.test(n) && !/(ar|er|ir)$/.test(n) && !/(ue|en|an)$/.test(n);
    if (util) out.push(w);
    else if (conector && out.length) out.push(w);
    else if (out.length) break;
    if (out.filter(x => !/^(de|del|la|las|los|el)$/i.test(x)).length >= 3) break;
  }
  while (out.length && /^(de|del|la|las|los|el)$/i.test(out[out.length - 1])) out.pop();
  const tema = out.join(" ");
  return tema.length >= 4 ? tema.toLowerCase() : "";
}

// lee el pedido del jugador y lo convierte en piezas del redactor
function interpretarLey(texto, base) {
  const t = normOrden(texto);
  const local = typeof esLocal === "function" && esLocal();
  const ctx = typeof ctxLey === "function" ? ctxLey() : { modo: "nac" };
  const out = { piezas: {}, entendido: [], dudas: [], avisos: [], noEntendi: false, texto: String(texto || "").trim() };
  if (t.length < 6) { out.noEntendi = true; out.mensaje = "Escribí qué querés que haga la ley con tus palabras."; return out; }
  const p = out.piezas;
  // área: la que más se nombra
  const pts = Object.entries(AREA_LEY_RE).map(([k, re]) => [k, (t.match(new RegExp(re.source, "g")) || []).length]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
  // objetivo: el primero que aparece en el orden de prioridad
  let O = OBJ_LEY_RE.find(o => o.re.test(t));
  // "un impuesto para financiar la salud": el área es la salud, el objetivo es el impuesto
  let area = pts.length ? pts[0][0] : null;
  // los privilegios de la política: es control institucional, no un recorte social
  if (/privilegio|cargos politicos|gastos reservados|nepotismo/.test(t)) { area = "institucional"; if (!O || O.id === "recorte" || O.id === "programa") O = OBJ_LEY_RE.find(o => o.id === "regular"); }
  if (area === "tributaria" && pts.length > 1 && O && (O.id === "impuestoSube" || O.id === "impuestoBaja")) area = pts[1][0];
  if (area === "penal" && O && O.id !== "penas" && pts.length > 1 && pts[1][1] === pts[0][1]) area = pts[1][0];
  if (O && O.id === "derogar") {
    const vig = typeof vigentesDerogables === "function" ? vigentesDerogables() : [];
    const tok = t.split(" ").filter(w => w.length >= 4 && !RELLENO_ORDEN.has(w) && !/^derog|^anul|^ley$|^medida/.test(w));
    let mejor = null;
    for (const v of vig) { const n = normOrden(v.nombre); const sc = tok.filter(w => n.includes(w)).length; if (sc > 0 && (!mejor || sc > mejor.sc)) mejor = { v, sc }; }
    if (mejor) { p.objetivo = "derogar"; p.deroga = mejor.v.ref; out.entendido.push(`derogar «${mejor.v.nombre}»`); }
    else { out.dudas.push(vig.length ? "Entendí que querés derogar algo, pero no encontré qué ley o medida vigente. Elegila en «Qué deroga»." : "Entendí que querés derogar algo, pero no hay leyes ni medidas tuyas vigentes para derogar."); O = null; }
  }
  if (!area && (!O || O.id === "programa" || O.id === "regular") && !p.objetivo) {
    out.noEntendi = true;
    const unk = desconocidas(t).slice(0, 3);
    out.mensaje = `No entendí sobre qué tema es la ley${unk.length ? ` (no sé a qué te referís con «${unk.join("», «")}»)` : ""}. Contame qué querés que haga (crear, prohibir, bajar un impuesto, penar...), sobre qué tema y para quién.`;
    return out;
  }
  if (!p.objetivo) {
    if (area && !O) { O = OBJ_LEY_RE.find(o => o.id === "programa"); out.dudas.push("No me quedó claro qué hace la ley: la armé como un programa. Si es otra cosa (prohibir, un impuesto, penas), cambiá «Qué hace»."); }
    p.objetivo = O.id;
    if (!area) area = O.id === "penas" ? "penal" : O.id.startsWith("impuesto") ? "tributaria" : O.id === "derecho" ? "derechos" : O.id === "organismo" ? "institucional" : "economia";
    if (local && AREA_LOCAL_EQ[area]) area = AREA_LOCAL_EQ[area];
    if (local && !["social", "seguridad", "educacion", "salud", "economia", "tributaria", "ambiente", "institucional", "laboral"].includes(area)) area = "social";
    p.area = area;
    const nomObj = (OBJETIVOS_LEY.find(o => o.id === p.objetivo) || {}).nombre || p.objetivo;
    out.entendido.push(`${nomObj.toLowerCase()} en ${((typeof AREAS_LEY !== "undefined" && AREAS_LEY[area]) || area).toLowerCase()}`);
  }
  // destinatario
  let g = GRUPOS_ORDEN.find(x => x.re.test(t));
  if (/grandes fortunas|ricos|millonarios|grandes empresas|bancos|los que mas tienen/.test(t)) g = GRUPOS_ORDEN.find(x => x.id === "empresarios");
  if (g) { p.destinatario = g.id; out.entendido.push(`${p.objetivo === "impuestoSube" ? "lo pagan" : p.objetivo === "regular" ? "regula a" : "para"} ${nombreGrupoLey(g.id)}`); }
  else p.destinatario = "todos";
  // cuánto
  const mt = nivelMonto(t);
  if (mt) { p.monto = mt; out.entendido.push(`monto ${MONTOS_LEY[mt].n.toLowerCase()}`); }
  else p.monto = (base && base.monto) || "moderado";
  // sanción
  if (/\b(prision|carcel|penas? de|preso|presos)\b/.test(t) && p.objetivo !== "penas") { p.sancion = "penal"; out.entendido.push("con penas de prisión"); }
  else if (/\b(clausur\w*|inhabilit\w*)\b/.test(t)) { p.sancion = "clausura"; out.entendido.push("con clausuras"); }
  else if (/\b(multa\w*|sancion\w* economica)\b/.test(t)) { p.sancion = "multas"; out.entendido.push("con multas"); }
  else p.sancion = "ninguna";
  // financiamiento
  if (/\b(financ\w* con (un )?(impuesto|tasa)|con un impuesto|con una tasa|que lo paguen)\b/.test(t) && p.objetivo !== "impuestoSube") { p.fin = "impuesto"; out.entendido.push("financiada con un impuesto"); }
  else if (/\b(deuda|endeud\w*|prestamo|credito (externo|internacional)|bonos)\b/.test(t)) { p.fin = "deuda"; out.entendido.push("financiada con deuda"); }
  else if (/\b(recortando|recorte de otras|reasign\w*|sacando (plata )?de otr\w*|ahorro en otr\w*|de otras partidas)\b/.test(t)) { p.fin = "recorte"; out.entendido.push("financiada recortando otras partidas"); }
  else p.fin = "rentas";
  // alcance y vigencia
  if (/\b(piloto|prueba|en algunos (distritos|municipios|barrios)|experiencia)\b/.test(t)) { p.alcance = "piloto"; out.entendido.push("como prueba piloto"); }
  else if (!local && /\b(adhes\w*|adhieran|adherir|invitar? a las provincias)\b/.test(t)) { p.alcance = "adhesion"; out.entendido.push("con adhesión de las provincias"); }
  else p.alcance = "nacional";
  if (/\b(emergencia|transitori\w*|por (dos|2|un|1) anos?|temporal\w*|excepcional)\b/.test(t)) { p.vigencia = "emergencia"; out.entendido.push("por dos años"); }
  else p.vigencia = "permanente";
  // instrumento
  if (ctx.modo === "nac") {
    if (/\b(dnu|necesidad y urgencia)\b/.test(t)) { p.inst = "dnu"; out.entendido.push("por DNU"); }
    else if (/\bpor decreto\b|\bun decreto\b/.test(t)) { p.inst = "decreto"; out.entendido.push("por decreto"); }
    else if (/\bresolucion\b/.test(t)) { p.inst = "resolucion"; out.entendido.push("por resolución"); }
    else p.inst = "ley";
  } else p.inst = "ley";
  // título propio
  const mNom = String(texto).match(/(?:llamada|llamado|denominada|titulada)\s+[«"“]?([^»"”]{4,80})/i) || String(texto).match(/^\s*(ley (?:de|del|para) [^.,;]{4,70})/i);
  if (mNom) p.nombre = mNom[1].trim().replace(/^./, c => c.toUpperCase());
  else p.nombre = "";
  // objeto con las palabras del jugador
  p.objeto = objetoDeTexto(texto);
  p.tema = temaDe(p.objeto);
  // límites constitucionales
  for (const L of LIMITES_LEY) if (L.re.test(t)) out.avisos.push(L.txt);
  if (out.entendido.length < 2 && !out.dudas.length) out.dudas.push("Te entendí lo básico. Sumale para quién es, cuánto y con qué sanción si querés que la ajuste mejor.");
  return out;
}

// ---------- evaluación estable (mismo azar para comparar versiones) ----------
function rndSemilla(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function chanceEstable(ley, n = 140) {
  const ctx = ctxLey();
  const org = camaraOrigen(ley, ctx);
  const camaras = ctx.bicameral ? [org.c, org.c === "dip" ? "sen" : "dip"] : ["dip"];
  let p = 1;
  for (const c of camaras) {
    const rnd = rndSemilla(7919 + c.length);
    let ok = 0;
    for (let i = 0; i < n; i++) if (votarCuerpoLey(c, ley, ctx, { extra: ley.extra || 0, rnd }).aprobado) ok++;
    p *= ok / n;
  }
  return p;
}
function evaluarLeyLibre(p) {
  const ley = redactarCompuesta(p);
  const ctx = ctxLey();
  const nac = ctx.modo !== "local";
  const costo = nac ? (ley.costo || 0) + Math.max(0, ley.ef.deficit || 0) : -Math.min(0, ley.ef.caja || 0) / 20;
  const insts = typeof instrumentosPosibles === "function" ? instrumentosPosibles(ley) : [{ id: "ley", ok: true }];
  const yo = S.jugador ? S.jugador.ideo : 50;
  return { ley, chance: chanceEstable(ley), costo: Math.round(costo * 100) / 100, judicial: ley.judicial || 0, pop: ley.pop || 0, dist: Math.abs((ley.ideo || 50) - yo), insts, perdedores: Object.values(ley.grupos || {}).filter(v => v < 0).length + Object.values(ley.act || {}).filter(v => v < 0).length };
}
function popTxt(v) { return v > 3 ? "muy a favor" : v > 0 ? "a favor" : v > -3 ? "dividida" : "en contra"; }
const ORDEN_MONTO = ["simbolico", "moderado", "fuerte", "masivo"];

// propone cambios concretos y muestra qué mejora cada uno
function sugerenciasLey(p, max = 5) {
  p = { ...p };
  const ctx = ctxLey(), nac = ctx.modo === "nac", local = ctx.modo === "local";
  const ev0 = evaluarLeyLibre(p), ley0 = ev0.ley;
  const cand = [];
  const add = (patch, titulo, porque) => cand.push({ patch, titulo, porque });
  const iM = ORDEN_MONTO.indexOf(p.monto || "moderado");
  const O = p.objetivo || "programa";
  const instSel = ev0.insts.find(i => i.id === (p.inst || "ley"));
  if (p.inst && p.inst !== "ley" && instSel && !instSel.ok) { add({ inst: "ley" }, "Mandarla como proyecto de ley", instSel.por); p = { ...p, inst: "ley" }; }
  if (O === "derogar") {
    if (nac && p.inst === "ley" && ev0.chance < 0.4) { const d = ev0.insts.find(i => i.id === "decreto" && i.ok); if (d) add({ inst: "decreto" }, "Derogarla por decreto", "Si lo que derogás es una medida del Ejecutivo, alcanza con otro decreto y no dependés del Congreso."); }
  } else {
    if (iM > 0 && (ev0.costo > 0.25 || ev0.chance < 0.5 || ev0.pop < 0)) add({ monto: ORDEN_MONTO[iM - 1] }, "Bajarle el alcance", "Un proyecto más chico cuesta menos y consigue más votos de los indecisos.");
    if (iM < 3 && ev0.chance > 0.75 && ["programa", "derecho", "regular", "organismo"].includes(O)) add({ monto: ORDEN_MONTO[iM + 1] }, "Ir más a fondo", "Tiene los votos de sobra: podés ampliarla sin perder la mayoría.");
    if (ev0.costo > 0.08 && (p.fin || "rentas") === "rentas") {
      add({ fin: "recorte" }, "Financiarla recortando otras partidas", "No suma déficit; los estatales y las áreas recortadas protestan.");
      if (O !== "impuestoSube") add({ fin: "impuesto" }, "Financiarla con un impuesto específico", "No suma déficit, pero pasa a ser materia tributaria: empieza en Diputados y no admite DNU.");
      if (!local) add({ fin: "deuda" }, "Financiarla con deuda", "Baja el impacto en el déficit hoy, a costa de más deuda mañana.");
    }
    if ((p.destinatario || "todos") === "todos" && ["programa", "derecho"].includes(O) && ev0.costo > 0.12) {
      const g = GRUPO_POR_AREA[p.area] || "informales";
      add({ destinatario: g }, `Focalizarla en ${nombreGrupoLey(g)}`, "Llegar a quien más lo necesita cuesta menos y se defiende mejor.");
    }
    if (O === "impuestoSube" && ["media", "trabajadores", "jubilados", "informales", "todos"].includes(p.destinatario || "todos")) add({ destinatario: "empresarios" }, "Que lo paguen las grandes empresas", "Gravar a la clase media o a los trabajadores es impopular; a las grandes empresas, mucho menos.");
    if (["regular", "organismo"].includes(O) && (p.sancion || "ninguna") === "ninguna") add({ sancion: "multas" }, "Agregarle multas", "Sin sanción, la regulación no se cumple. Las multas la hacen efectiva sin volverla materia penal.");
    if (p.sancion === "penal" && O !== "penas") add({ sancion: "multas" }, "Cambiar la prisión por multas", "Sale de la materia penal: baja el riesgo judicial y, si sos el Ejecutivo, permite firmarla por DNU.");
    if ((p.alcance || "nacional") === "nacional" && (ev0.judicial > 0.1 || ev0.costo > 0.25 || ev0.chance < 0.4)) add({ alcance: "piloto" }, "Arrancar como prueba piloto", "Tres distritos por dos años: cuesta un tercio, baja el riesgo judicial y se evalúa antes de extenderla.");
    if (!local && (p.alcance || "nacional") === "nacional" && ev0.chance < 0.6) add({ alcance: "adhesion" }, "Que las provincias adhieran", "Respeta las autonomías: los gobernadores (y sus legisladores) acompañan más.");
  }
  if ((p.vigencia || "permanente") === "permanente" && (ev0.judicial > 0.08 || ev0.pop < 0) && O !== "derogar") add({ vigencia: "emergencia" }, "Que rija por dos años como emergencia", "Una ley temporal genera menos resistencia y la Justicia es más tolerante con la emergencia.");
  const cl = p.clausulas || [];
  if (!cl.includes("compensacion") && ev0.perdedores >= 2 && O !== "derogar") add({ clausulas: [...cl, "compensacion"] }, "Compensar a los perjudicados", "Una cláusula de compensación divide a los que se oponen. Cuesta algo de plata.");
  if (!cl.includes("revision") && ev0.judicial > 0.08) add({ clausulas: [...cl, "revision"] }, "Cláusula de revisión a los dos años", "Le da a los indecisos una salida y baja el riesgo de que la Justicia la frene.");
  if (!local && !cl.includes("fondosProv") && ev0.chance < 0.55 && ley0.costo > 0) add({ clausulas: [...cl, "fondosProv"] }, "Darle una parte de los fondos a las provincias", "Los gobernadores ordenan a sus legisladores: con plata para su provincia, votan a favor.");
  if (nac && (p.inst || "ley") === "ley" && ev0.chance < 0.35 && O !== "derogar") {
    const dec = ev0.insts.find(i => i.id === "decreto" && i.ok), dnu = ev0.insts.find(i => i.id === "dnu" && i.ok);
    if (dec) add({ inst: "decreto" }, "Hacerlo por decreto", "Con estos números el Congreso no la aprueba. Está dentro de las facultades del Ejecutivo: rige mañana.");
    else if (dnu) add({ inst: "dnu" }, "Firmarla como DNU", "El Congreso no tiene los votos, pero tampoco los dos tercios para voltear un DNU rápido. Cuesta legitimidad y la Justicia puede frenarlo.");
  }
  // probar cada cambio y medir
  const res = [];
  for (const c of cand) {
    const p1 = { ...p, ...c.patch };
    const ev1 = evaluarLeyLibre(p1);
    const firma = p1.inst && p1.inst !== "ley";
    const dCh = firma ? 0 : ev1.chance - ev0.chance;
    const score = (firma ? 25 : dCh * 100) - (ev1.costo - ev0.costo) * 40 + (ev1.pop - ev0.pop) * 3 - (ev1.judicial - ev0.judicial) * 60 + (c.patch.inst === "ley" ? 100 : 0);
    const dif = [];
    if (!firma && Math.abs(dCh) >= 0.03) dif.push(`chance ${Math.round(ev0.chance * 100)}% → ${Math.round(ev1.chance * 100)}%`);
    if (firma) dif.push("no depende del Congreso");
    if (Math.abs(ev1.costo - ev0.costo) >= 0.03) dif.push(`costo ${fmtCosto(ev0.costo, local)} → ${fmtCosto(ev1.costo, local)}`);
    if (Math.abs(ev1.judicial - ev0.judicial) >= 0.02) dif.push(`riesgo judicial ${Math.round(ev0.judicial * 100)}% → ${Math.round(ev1.judicial * 100)}%`);
    if (popTxt(ev1.pop) !== popTxt(ev0.pop)) dif.push(`opinión ${popTxt(ev0.pop)} → ${popTxt(ev1.pop)}`);
    if (c.patch.monto) dif.push(ORDEN_MONTO.indexOf(c.patch.monto) > ORDEN_MONTO.indexOf(p.monto || "moderado") ? "más impacto" : "menos impacto");
    if (!dif.length && !c.patch.inst) continue;
    res.push({ ...c, score, dif, chance: ev1.chance });
  }
  res.sort((a, b) => b.score - a.score);
  // notas fijas: lo que manda la Constitución
  const notas = [];
  if (nac || ctx.modo === "leg") {
    if (ley0.materia === "tributaria") notas.push("Por ser materia tributaria, empieza en Diputados (art. 52) y no se puede firmar por DNU (art. 99 inc. 3).");
    if (ley0.materia === "penal") notas.push("Por ser materia penal, no admite DNU (art. 99 inc. 3): tiene que votarla el Congreso.");
    if (ley0.materia === "electoral") notas.push("Las leyes electorales necesitan mayoría absoluta del total de cada cámara (art. 77) y no admiten DNU.");
    if (ley0.materia === "constitucional") notas.push("Declarar la necesidad de una reforma constitucional exige dos tercios de los miembros de cada cámara (art. 30) y después una Convención.");
    if (p.area === "exterior") notas.push("Los tratados los aprueba el Congreso (art. 75 inc. 22); el Ejecutivo los negocia y los firma.");
    if (p.area === "federal" && /coparticip/.test(normOrden(p.objeto || ""))) notas.push("La coparticipación empieza en el Senado y necesita mayoría absoluta (art. 75 inc. 2).");
  }
  if (ev0.dist > 35) notas.push(`Está lejos de tu ideología (${ley0.ideo}/100 contra ${S.jugador ? S.jugador.ideo : 50}): parte de tu propio bloque puede no acompañar.`);
  return { ev: ev0, sugerencias: res.slice(0, max), notas };
}
function fmtCosto(v, local) { return local ? `${Math.round(v * 20 * 10) / 10} de caja` : `${v > 0 ? "+" : ""}${String(Math.round(v * 100) / 100).replace(".", ",")} pts de déficit`; }
