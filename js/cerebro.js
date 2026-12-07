// =============================================================
//  VALDORA - Cerebro: entender lo que se pide
//  Capa de comprensión que se pone delante del Jefe de Gabinete y
//  del redactor de leyes. En vez de buscar solo el "tema", entiende
//  la intención completa:
//    1. Normaliza: tildes, mayúsculas, jerga ("guita", "el blue",
//       "laburo", "los jubis"), errores de tipeo ("inflasion",
//       "jubilasiones") y números escritos con letras.
//    2. Reconoce objeto + intención ("deuda" + "pagar antes",
//       "dólar" + "frenar", "jubilaciones" + "subir por decreto"),
//       condiciones ("sin subir impuestos", "sin endeudarnos"),
//       entidades (montos, porcentajes, plazos, acreedores, sector,
//       provincia, instrumento) y si es una pregunta ("¿cómo...?").
//    3. Calcula la confianza: si entiende, responde con lo que
//       entendió, cómo estamos hoy (con los números de la partida) y
//       opciones concretas con costo y efecto, enchufadas a las
//       palancas reales del juego (préstamos, bonos, tasa, régimen
//       cambiario, retenciones, medidas, presupuesto...). Si es
//       ambiguo, hace UNA pregunta específica ("¿frenar el dólar o
//       devaluar?"). Nunca cambia el pedido por otro.
//  Lo que no está en este catálogo sigue yendo al intérprete por
//  áreas (interprete.js / pensamiento.js).
// =============================================================

// ---------- 1. Normalización ----------
const JERGA_CEREBRO = [
  [/\b(guita|mangos?|morlacos?|biyuya|la tarasca)\b/g, "plata"],
  [/\bpalos? verdes\b/g, "millones de dolares"],
  [/\bpalos\b/g, "millones"],
  [/\b(verdes|verdolagas|dolares? billete)\b/g, "dolares"],
  [/\b(el blue|dolar blue|blue|dolar paralelo|el paralelo|contado con liqui|contado con liquidacion|ccl|dolar mep|el mep|dolar tarjeta)\b/g, "dolar paralelo"],
  [/\blucas?\b/g, "mil pesos"],
  [/\b(laburo|laburos|changuitas?)\b/g, "trabajo"],
  [/\b(laburantes?|laburadores?)\b/g, "trabajadores"],
  [/\blaburar\b/g, "trabajar"],
  [/\b(la yuta|la cana|los canas|la bonaerense|la federal)\b/g, "la policia"],
  [/\bmilicos?\b/g, "militares"],
  [/\b(chorros?|choros?|malandras?|pibes chorros)\b/g, "delincuentes"],
  [/\b(meter? en cana|mete\w* en cana|en cana)\b/g, "presos"],
  [/\bbondis?\b/g, "colectivos"],
  [/\b(jubis|jubilas|abuelos|los viejos|adultos mayores)\b/g, "jubilados"],
  [/\b(planeros|planes sociales|los planes)\b/g, "planes sociales"],
  [/\btarifazos?\b/g, "suba de tarifas"],
  [/\b(motosierra|licuadora|licuacion)\b/g, "ajuste del gasto"],
  [/\b(bicicleta financiera|carry trade|timba financiera)\b/g, "especulacion financiera"],
  [/\b(el fondo monetario internacional|fondo monetario internacional|el fondo monetario|fondo monetario|el fondo)\b/g, "el fmi"],
  [/\b(al|del) fondo\b(?! de)/g, "$1 fmi"],
  [/\b(la maquinita|darle a la maquina)\b/g, "emitir pesos"],
  [/\b(gremialistas|los gremios|la cgt)\b/g, "sindicatos"],
  [/\b(piqueteros|piquetes)\b/g, "piquetes cortes de calle"],
  [/\b(ypf|la petrolera)\b/g, "petrolera estatal"],
  [/\b(el changuito|el carrito)\b/g, "precios del supermercado"],
  [/\b(conurba|el gran buenos aires|gba)\b/g, "conurbano"],
  [/\bla casta\b/g, "los privilegios de la politica"],
  [/\bauh\b/g, "asignacion universal por hijo"],
  [/\b(afip|arca)\b/g, "agencia de recaudacion"],
  [/\bbcra\b/g, "banco central"],
  [/\bdnu\b/g, "decreto de necesidad y urgencia"],
];
const NUM_LETRAS = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, quince: 15, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50, cien: 100 };
function numerosEnLetras(t) {
  t = t.replace(/\b(un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|quince|veinte|treinta|cuarenta|cincuenta|cien) mil millones\b/g, (m, n) => `${NUM_LETRAS[n] * 1000} millones`);
  t = t.replace(/\b(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|quince|veinte|treinta|cuarenta|cincuenta|cien)( por ciento)/g, (m, n, r) => `${NUM_LETRAS[n]}${r}`);
  t = t.replace(/\b(\d+)\s*%/g, "$1 por ciento");
  return t;
}
// palabras comunes que no hay que "corregir" aunque se parezcan a un tema
const NO_CORREGIR = new Set("duda dudas media medio casa cosas causa campo campa cargo carga cargos cargas parte partes pague pagos plazo plazos tasas tarde temas tienda tierra tierras tiempo bajas bajos bajar subir subas suben metas meter medir mayor menor menos poner tomar tomas tener lograr llevar mismo misma ciudad nacion banco bancos fondos fondo precio precios costo costos ideas dinero gente pueblo pobre pobres salud salir saldo saldar sueldo sueldos suelo plata plano planes plan clima calle calles comer comida empresa obras vamos venta ventas votos voto valor valores bueno buena malo mala junto junta juntar juego quiero quiere girasoles girasol florezcan flores deuda deudas ajuste reserva".split(" "));

let _vocabCerebro = null;
function vocabCerebro() {
  if (_vocabCerebro) return _vocabCerebro;
  const v = new Set();
  const sacar = re => String(re.source).replace(/\\b|\\w\*|\\w\+|\\s|\(\?:|\(\?!|\(\?=|[()^$?*+\[\]{}.,0-9]/g, " ").split(/[|\s]+/).filter(w => /^[a-z]{5,}$/.test(w));
  for (const G of GRUPOS_CEREBRO) for (const [re] of G.obj) for (const w of sacar(re)) v.add(w);
  if (typeof PALABRAS_TEMA !== "undefined") for (const w of PALABRAS_TEMA) if (w.length >= 5) v.add(w);
  for (const w of "inflacion jubilaciones jubilados reservas impuestos retenciones salarios paritarias desempleo pobreza inseguridad narcotrafico corrupcion presupuesto subsidios tarifas devaluacion devaluar exportaciones importaciones inversiones privatizar privatizaciones universidades hospitales escuelas docentes policia gendarmeria seguridad educacion vivienda alquileres transporte energia petroleo gasoducto ganancias monotributo moratoria blanqueo emision superavit deficit acreedores bonistas prestamo prestamos vencimientos cancelar anticipadamente adelantado refinanciar reestructurar recomprar dolar dolares flotacion competitividad femicidio femicidios violencia genero mujeres muerte presos opositores periodistas militares".split(" ")) v.add(w);
  _vocabCerebro = [...v];
  return _vocabCerebro;
}
function distLev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// errores de ortografía frecuentes: s/c/z, b/v, ll/y, h muda
function fonetica(w) { return w.replace(/h/g, "").replace(/z/g, "s").replace(/c(?=[ei])/g, "s").replace(/v/g, "b").replace(/ll/g, "y").replace(/qu/g, "k").replace(/c(?=[aou])/g, "k"); }
function corregirPalabra(w) {
  if (w.length < 5 || NO_CORREGIR.has(w) || /\d/.test(w)) return null;
  const V = vocabCerebro();
  if (V.includes(w) || V.includes(w.replace(/e?s$/, ""))) return null;
  if (typeof RELLENO_ORDEN !== "undefined" && RELLENO_ORDEN.has(w)) return null;
  if (typeof NEUTROS_ORDEN !== "undefined" && NEUTROS_ORDEN.has(w)) return null;
  const fw = fonetica(w);
  let mejor = null, empate = false;
  for (const v of V) {
    if (Math.abs(v.length - w.length) > 2) continue;
    const d = fonetica(v) === fw ? 0.5 : distLev(w, v);
    // prudente: en palabras cortas solo errores de ortografía (s/c/z, b/v); con letras de más o de menos, solo en palabras largas
    const lim = w.length >= 10 ? 2 : w.length >= 7 ? 1 : 0.5;
    if (d > lim || d === 0) continue;
    // plural o conjugación de una palabra conocida: no es un error
    if (d >= 1 && d === Math.abs(v.length - w.length) && (v.startsWith(w) || w.startsWith(v))) continue;
    if (!mejor || d < mejor.d) { mejor = { v, d }; empate = false; }
    else if (d === mejor.d && v !== mejor.v && v.slice(0, 4) !== mejor.v.slice(0, 4)) empate = true;
  }
  if (!mejor || empate) return null;
  if (typeof VERBOS_ORDEN !== "undefined" && VERBOS_ORDEN.test(w) && mejor.d >= 1) return null;
  return mejor.v;
}
// texto -> forma canónica + lo que se corrigió
function normCerebro(texto) {
  let t = normOrden(texto);
  const correcciones = [];
  t = t.split(" ").map(w => { const c = corregirPalabra(w); if (c) { correcciones.push({ de: w, a: c }); return c; } return w; }).join(" ");
  const jerga = x => { for (const [re, rep] of JERGA_CEREBRO) x = x.replace(re, rep); return numerosEnLetras(x).replace(/\s+/g, " ").trim(); };
  t = jerga(t);
  // tb: sin correcciones, para el intérprete viejo (que tiene sus propias sugerencias)
  return { t, tb: jerga(normOrden(texto)), original: String(texto || "").trim(), correcciones };
}

// ---------- 2. Verbos, condiciones y entidades ----------
const V_SUBIR = /\b(sub\w*|aument\w*|increment\w*|elev\w*|suba\w*|mejor\w*|ampli\w*|reforz\w*|duplic\w*|triplic\w*|actualiz\w*|recompon\w*|recuper\w*|indexa\w*|dar\w* (un |mas )?aumento|mas plata|que cobren mas|que ganen mas)\b/;
const V_BAJAR = /\b(baj\w*|reduc\w*|disminu\w*|achic\w*|recort\w*|fren\w*|conten\w*|contene\w*|dom\w*|combat\w*|luch\w*|ataca\w*|terminar? con|termina\w* con|acabar? con|acaba\w* con|que no (suba|siga|aumente)|que deje de|menos|desacelera\w*|calma\w*|estabiliz\w*|ordenar?|ordena\w*)\b/;
const V_PAGAR = /\b(pag\w*|cancel\w*|sald\w*|devolv\w*|liquid\w*|honr\w*|cumpli\w* con)\b/;
const V_ANTES = /\b(antes( de tiempo| de que venza| del vencimiento| de lo previsto)?|anticipad\w*|adelant\w*|por adelantado|precancel\w*|de una vez|toda la deuda|pagarla toda|pagar\w* todo|la totalidad|de un saque|entera|por completo|cuanto antes|lo antes posible|ya mismo)\b/;
const V_CONSULTA = /^(como|que (hacemos|hago|podemos|opciones|se puede|conviene|me recomendas|harias)|cual|cuales|cuanto|conviene|se puede|podemos|puedo|hay (forma|manera|alguna)|de que (forma|manera)|me (decis|explicas|recomendas)|recomendame|explicame|decime)\b|\b(como (hago|hacemos|podemos|puedo|se puede|haria|harias|bajo|bajamos|pago|pagamos|logro|logramos|consigo|conseguimos|subo|subimos|freno|frenamos|evito|evitamos|salimos|salgo)|que (hacemos|hago|podemos hacer|opciones|alternativas|se puede hacer|me recomendas|harias|proponen|propones)|conviene|es posible|hay alguna (forma|manera)|alguna idea)\b/;

const CONDICIONES_CEREBRO = [
  { id: "sinDeuda", tag: "deuda+", re: /\b(sin (tomar |pedir |sacar )?(mas |nueva )?(deuda|endeudar\w*|prestamos?|credito)|no (quiero |queremos )?(tomar|mas|nueva) deuda|sin pedir(le)? (plata|prestado))\b/, txt: "sin tomar más deuda" },
  { id: "sinImpuestos", tag: "impuestos+", re: /\b(sin (subir|aumentar|crear|mas|nuevos) impuestos|no (quiero |queremos )?(subir|aumentar) (los )?impuestos)\b/, txt: "sin subir impuestos" },
  { id: "sinAjuste", tag: "ajuste", re: /\b(sin (ajuste|ajustar|recort\w*|ajuste del gasto|despidos|despedir|tocar el gasto|achicar)|no (quiero |queremos )?(ajustar|recortar|despedir))\b/, txt: "sin ajustar el gasto" },
  { id: "sinDevaluar", tag: "devaluar", re: /\b(sin devaluar|no (quiero |queremos )?devaluar|sin devaluacion|sin tocar el dolar)\b/, txt: "sin devaluar" },
  { id: "sinReservas", tag: "reservas-", re: /\b(sin (usar|tocar|gastar|quemar) (las )?reservas|no (quiero |queremos )?(usar|tocar|gastar|quemar) (las )?reservas)\b/, txt: "sin tocar las reservas" },
  { id: "sinEmision", tag: "emision", re: /\b(sin emitir|sin emision|sin imprimir|no (quiero |queremos )?emitir)\b/, txt: "sin emitir" },
  { id: "sinFMI", tag: "fmi", re: /\b(sin (el |ir al )?fmi|no (quiero |queremos )?(ir al|volver al) fmi)\b/, txt: "sin el FMI" },
  { id: "sinPrivatizar", tag: "privatizar", re: /\b(sin (privatizar|vender (las )?empresas)|no (quiero |queremos )?privatizar)\b/, txt: "sin privatizar" },
  { id: "sinCepo", tag: "cepo", re: /\b(sin cepo|no (quiero |queremos )?(un )?cepo)\b/, txt: "sin cepo" },
];
const ACREEDORES = [
  { id: "fmi", re: /\bfmi\b/, txt: "el FMI" },
  { id: "bonistas", re: /\b(bonistas|bonos|privados|fondos de inversion|acreedores privados)\b/, txt: "los bonistas" },
  { id: "paris", re: /\bclub de paris\b/, txt: "el Club de París" },
  { id: "china", re: /\b(swap|china|chinos)\b/, txt: "China" },
  { id: "organismos", re: /\b(bid|banco mundial|organismos|caf|banco interamericano)\b/, txt: "los organismos multilaterales" },
];
const IMPUESTOS_CEREBRO = [
  { id: "iva", re: /\biva\b|impuesto al valor agregado/, txt: "el IVA", ley: true },
  { id: "ganancias", re: /\bganancias\b|impuesto al salario|cuarta categoria/, txt: "Ganancias", ley: true },
  { id: "bienes", re: /bienes personales/, txt: "Bienes Personales", ley: true },
  { id: "iibb", re: /ingresos brutos/, txt: "Ingresos Brutos", provincial: true },
  { id: "cheque", re: /impuesto al cheque|debitos y creditos/, txt: "el impuesto al cheque", ley: true },
  { id: "ret", re: /\bretencion\w*|derechos de exportacion/, txt: "las retenciones", decreto: "ret" },
  { id: "per", re: /percepcion\w*|impuesto pais|recargo al dolar/, txt: "la percepción al dólar", decreto: "per" },
  { id: "mono", re: /monotribut\w*/, txt: "el monotributo", ley: true },
  { id: "cargas", re: /cargas sociales|contribuciones patronales|aportes patronales|costo laboral/, txt: "las cargas sociales", ley: true },
  { id: "fortunas", re: /grandes fortunas|aporte solidario|los ricos|millonarios|impuesto a la riqueza/, txt: "un impuesto a las grandes fortunas", ley: true },
];
function leerCondiciones(t) { return CONDICIONES_CEREBRO.filter(c => c.re.test(t)); }
function leerAcreedor(t) { return ACREEDORES.find(a => a.re.test(t)) || null; }
function leerImpuesto(t) { return IMPUESTOS_CEREBRO.find(i => i.re.test(t)) || null; }
function leerInstrumento(t) {
  if (/\bdecreto de necesidad y urgencia\b/.test(t)) return "dnu";
  if (/\bpor decreto\b|\bun decreto\b|\bdecreta\w*\b/.test(t)) return "decreto";
  if (/\bpor ley\b|\buna ley\b|\bproyecto de ley\b/.test(t)) return "ley";
  if (/\bresolucion\b/.test(t)) return "resolucion";
  return null;
}
function entidadesCerebro(t) {
  const E = { paises: typeof leerPaises === "function" ? leerPaises(t) : [], orgs: typeof leerOrgs === "function" ? leerOrgs(t) : [], monto: typeof leerMonto === "function" ? leerMonto(t) : null };
  E.mag = typeof leerMagnitud === "function" ? leerMagnitud(t) : { m: 1, pct: 10, txt: "" };
  E.plazo = typeof leerPlazo === "function" ? leerPlazo(t) : { id: "normal", txt: "" };
  E.prov = typeof leerProvincia === "function" ? leerProvincia(t) : null;
  E.grupo = typeof GRUPOS_ORDEN !== "undefined" ? GRUPOS_ORDEN.find(g => g.re.test(t)) || null : null;
  E.acreedor = leerAcreedor(t);
  E.impuesto = leerImpuesto(t);
  E.inst = leerInstrumento(t);
  E.cond = leerCondiciones(t);
  const p = t.match(/\b(\d{1,3}) por ciento\b/);
  E.pct = p ? +p[1] : null;
  E.t = t;
  return E;
}

// ---------- 3. Estado de la partida, para explicar con números ----------
function hoyEco() {
  const ok = typeof S !== "undefined" && S && S.ind;
  const E = ok && typeof eco === "function" ? eco() : {};
  const K = ok ? (S.escalaRes || 1) : 1;
  return {
    K, deuda: ok ? S.ind.deuda : 80, reservas: ok ? S.ind.reservas : 40000, deficit: ok ? S.ind.deficit : 0, infl: ok ? S.ind.inflacion : 2,
    inflAnual: ok && typeof inflAnual === "function" ? inflAnual() : 27, desempleo: ok ? S.ind.desempleo : 7, pobreza: ok ? S.ind.pobreza : 30, tension: ok ? S.ind.tension : 40,
    riesgo: E.riesgo || 900, tc: E.tc || 1000, regimen: E.regimen || "bandas", brecha: E.brecha || 0, tasa: E.tasa || 40, ret: E.ret != null ? E.ret : 26, per: E.per || 0,
    venc: ok && typeof vencimientosUSD === "function" ? vencimientosUSD() : 4000, fmi: ok && typeof prestamoActivo === "function" ? !!prestamoActivo("fondo") : false,
    enDefault: !!E.default, superavit: ok ? S.ind.deficit < 0 : false,
  };
}
const usdTxt = v => `US$ ${Math.round(v).toLocaleString("es-AR")} M`;
const pctTxt = (v, d = 1) => `${fmt(v, d)}%`;
function nombreRegimen(r) { return typeof REGIMENES !== "undefined" && REGIMENES[r] ? REGIMENES[r].nombre.toLowerCase() : r; }
function fiscalTxt(H) { return H.superavit ? `superávit de ${pctTxt(-H.deficit)}` : `déficit de ${pctTxt(H.deficit)}`; }
function dolarTxt(H) { return typeof fmtTC === "function" ? fmtTC(H.tc) : String(Math.round(H.tc)); }
