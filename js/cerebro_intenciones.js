// =============================================================
//  VALDORA - Cerebro: catálogo de objetos e intenciones
//  Cada objeto (grupo) dice cómo se lo nombra y qué preguntar si no
//  queda claro qué hacer con él. Cada intención dice qué verbo la
//  dispara, cómo explica la situación con los números de la partida
//  y qué opciones concretas ofrece, enchufadas a las palancas
//  reales del juego (palancaCerebro) o al redactor de leyes.
// =============================================================

// obj: [regex, peso] · pregunta: qué preguntar si no queda claro qué hacer · defecto: intención si no hay verbo
const GRUPOS_CEREBRO = [
  { id: "deuda", area: "deuda", nombre: "la deuda", obj: [[/\bdeuda\w*\b/, 4], [/\b(acreedores|bonistas|vencimientos|desendeud\w*|endeud\w*|club de paris|bonos (del tesoro|soberanos|en dolares)|pagar? (los|al|el) (bonos|fmi))\b/, 3], [/\bfmi\b/, 2], [/\b(prestamo|prestamos|credito externo|financiamiento externo|financiamiento)\b/, 2], [/\b(bonos?|deber tanto|debemos tanto|lo que debemos|que debemos|lo que se debe|default|cesacion de pagos)\b/, 2]], defecto: "deuda.bajar" },
  { id: "dolar", area: "reservas", nombre: "el dólar", obj: [[/\b(dolar|tipo de cambio|cambiari\w*|devalu\w*|brecha|cepo|corrida|bandas cambiarias|flotacion|cotizacion|peso argentino|el peso|apreciacion|atraso cambiario|dolar paralelo|compra de dolares|comprar dolares)\b/, 3]],
    pregunta: { texto: "Presidente, entiendo que habla del dólar, pero no me queda claro qué quiere: ¿frenar la suba, devaluar para ganar competitividad o cambiar el régimen cambiario?",
      opciones: [{ label: "Frenar la suba del dólar", texto: "frenar la suba del dólar" }, { label: "Devaluar", texto: "devaluar el peso" }, { label: "Salir del cepo o de las bandas", texto: "liberar el dólar y salir del cepo" }, { label: "Juntar reservas", texto: "juntar reservas" }] } },
  { id: "reservas", area: "reservas", nombre: "las reservas", obj: [[/\b(reservas|divisas|dolares en el banco central|caja del banco central)\b/, 4], [/\bswap\b/, 2], [/\bdolares\b/, 1]], defecto: "reservas.juntar" },
  { id: "riesgo", area: "deuda", nombre: "el riesgo país", obj: [[/\briesgo pais\b/, 6], [/\b(volver a los mercados|acceso al credito|salir a los mercados|confianza de los mercados|los mercados|credibilidad)\b/, 4]], defecto: "riesgo.bajar" },
  { id: "tasa", area: "inflacion", nombre: "la tasa de interés", obj: [[/\b(tasas? de interes|tasa de politica monetaria|plazo fijo|plazos fijos|credito barato|creditos baratos|la tasa|las tasas)\b/, 4]],
    pregunta: { texto: "Presidente, ¿quiere subir la tasa para frenar la inflación y el dólar, o bajarla para que haya crédito y actividad?", opciones: [{ label: "Subir la tasa", texto: "subir la tasa de interés" }, { label: "Bajar la tasa", texto: "bajar la tasa de interés" }] } },
  { id: "emision", area: "inflacion", nombre: "la emisión", obj: [[/\b(emision|emitir|imprimir (billetes|pesos|plata)|base monetaria|asistencia al tesoro|financiar al tesoro|prest\w* (mas )?al tesoro|adelantos transitorios)\b/, 4]], defecto: "emision.frenar" },
  { id: "inflacion", area: "inflacion", nombre: "la inflación", obj: [[/\binflaci\w*\b/, 5], [/\b(precios?|carestia|remarc\w*|canasta basica|costo de vida|precios del supermercado|gondola)\b/, 2]], defecto: "inflacion.bajar" },
  { id: "deficit", area: "deficit", nombre: "el déficit", obj: [[/\b(deficit|superavit|equilibrio fiscal|cuentas publicas|gasto publico|gasto del estado|ajuste del gasto|achicar el estado|el gasto|plan de estimulo)\b/, 4], [/\b(reactiv\w*|gast\w* mas|mas gasto|gastos?|ministerios|las cuentas|la politica|privilegios|plata en el bolsillo|plata en la calle)\b/, 3]], defecto: "deficit.bajar" },
  { id: "impuestos", area: "impuestos", nombre: "los impuestos", obj: [[/\b(impuest\w*|iva|ganancias|tributo\w*|alicuota\w*|ingresos brutos|bienes personales|monotribut\w*|cargas sociales|contribuciones patronales|presion (fiscal|tributaria|impositiva)|aporte solidario|grandes fortunas|percepcion\w*)\b/, 4], [/\b(los ricos|los que mas tienen|los millonarios)\b/, 3], [/\bretencion\w*\b/, 4]],
    pregunta: { texto: "Presidente, ¿quiere bajar los impuestos o subirlos? Y si puede, dígame cuál (IVA, Ganancias, retenciones, Bienes Personales...).", opciones: [{ label: "Bajar impuestos", texto: "bajar los impuestos" }, { label: "Subir impuestos", texto: "subir los impuestos" }, { label: "Bajar retenciones", texto: "bajar las retenciones" }] } },
  { id: "evasion", area: "evasion", nombre: "la evasión", obj: [[/\b(evasi\w*|evasor\w*|en negro|fuga de capitales|plata negra|lavado)\b/, 4]], defecto: "evasion.combatir" },
  { id: "blanqueo", area: "impuestos", nombre: "el blanqueo", obj: [[/\b(blanqueo|blanquear|colchon|inocencia fiscal)\b/, 6], [/\bmoratoria (impositiva|fiscal|tributaria)\b/, 6]], defecto: "blanqueo.hacer" },
  { id: "jubilaciones", area: "jubilados", nombre: "las jubilaciones", obj: [[/\b(jubila\w*|pension\w*|haberes|previsional\w*|movilidad|82 por ciento|anses|edad jubilatoria)\b/, 4]], defecto: "jub.subir" },
  { id: "salarios", area: "salarios", nombre: "los salarios", obj: [[/\b(salari\w*|sueldo\w*|paritaria\w*|aguinaldo|poder adquisitivo|aumento de sueldo)\b/, 4], [/\b(docentes|medicos|estatales|enfermeros|empleados publicos)\b/, 1]], defecto: "salarios.subir" },
  { id: "laboral", area: "empleo", nombre: "las reglas laborales", obj: [[/\b(reforma laboral|ley laboral|indemnizacion\w*|periodo de prueba|convenios colectivos|ultraactividad|leyes laborales|flexibilizacion laboral|modernizacion laboral|juicios laborales)\b/, 6]], defecto: "laboral.reforma" },
  { id: "empleo", area: "empleo", nombre: "el empleo", obj: [[/\b(empleo|desemple\w*|desocupa\w*|trabajo|puestos de trabajo|fuentes de trabajo)\b/, 3]], defecto: "empleo.crear" },
  { id: "paro", area: "tension", nombre: "el conflicto sindical", obj: [[/\b(paro|paro general|huelga|paros|medidas de fuerza|conflicto gremial|conflicto sindical)\b/, 5], [/\bsindicatos\b/, 3]], defecto: "paro.desactivar" },
  { id: "social", area: "pobreza", nombre: "la ayuda social", obj: [[/\b(asignacion universal por hijo|asignacion por hijo|tarjeta alimentar|planes sociales|ayuda social|comedores|merenderos|ollas populares)\b/, 4], [/\b(pobreza|pobres|hambre|indigencia)\b/, 3]], defecto: "social.ayudar" },
  { id: "tarifas", area: "tarifas", nombre: "las tarifas", obj: [[/\b(tarifa\w*|boleta de (luz|gas|agua)|factura de (luz|gas)|subsidios? (a la|de la|al|del) (luz|gas|energia|transporte|agua)|subsidios energeticos|suba de tarifas|precio de la nafta|nafta|combustibles?)\b/, 4]],
    pregunta: { texto: "Presidente, ¿quiere bajar las tarifas (más subsidio) o actualizarlas para bajar el gasto en subsidios?", opciones: [{ label: "Bajar las tarifas", texto: "bajar las tarifas de luz y gas" }, { label: "Actualizar las tarifas", texto: "subir las tarifas y bajar los subsidios" }, { label: "Subsidio solo a quien lo necesita", texto: "segmentar los subsidios a la energía por ingresos" }] } },
  { id: "energia", area: "energia", nombre: "la energía", obj: [[/\b(vaca muerta|gasoducto|oleoducto|gnl|gas licuado|litio|petroleo|hidrocarburos|mineria|cobre|renovables|parques eolicos|cortes de luz|apagon\w*)\b/, 4], [/\benergia\b/, 2]], defecto: "energia.invertir" },
  { id: "inseguridad", area: "inseguridad", nombre: "la inseguridad", obj: [[/\b(insegur\w*|delito\w*|delincuen\w*|robos?|asaltos?|motochorros?|homicidios?|crimen|crimenes|secuestros?|entraderas?)\b/, 4], [/\b(policias?|gendarm\w*|fuerzas federales|patrulleros?|camaras de seguridad)\b/, 3], [/\b(narco\w*|droga\w*|bunker\w*)\b/, 3]], defecto: "seguridad.bajar" },
  { id: "penal", area: "inseguridad", nombre: "las penas", obj: [[/\b(imputabilidad|codigo penal|penas|condenas|carcel\w*|prision|reincidencia|salidas transitorias|juicio en ausencia)\b/, 5]], defecto: "penal.endurecer" },
  { id: "protesta", area: "tension", nombre: "la protesta", obj: [[/\b(piquetes|cortes de calle|cortes de ruta|corte de calle|corte de ruta|protestas?|manifestacion\w*|movilizacion\w*|marchas?|estallido|saqueos?|antipiquetes|protocolo|cort\w* (mas )?(las |la )?(calles?|rutas?))\b/, 4]], defecto: "protesta.ordenar" },
  { id: "medicamentos", area: "salud", nombre: "los medicamentos", obj: [[/\b(medicament\w*|remedios?|farmacia\w*|genericos|laboratorios)\b/, 5]], defecto: "medicamentos.bajar" },
  { id: "universidad", area: "educacion", nombre: "las universidades", obj: [[/\b(universidad\w*|universitari\w*|facultad\w*)\b/, 4]], defecto: "universidad.financiar" },
  { id: "comercio", area: "exterior", nombre: "el comercio exterior", obj: [[/\b(importaci\w*|importar|importados|aranceles?|export\w*|abr\w* la economia|apertura comercial|libre comercio|acuerdo comercial|balanza comercial|proteccionismo)\b/, 4]],
    pregunta: { texto: "Presidente, ¿quiere abrir la importación para que bajen los precios, protegerla para cuidar la industria, o impulsar las exportaciones?", opciones: [{ label: "Abrir la importación", texto: "abrir las importaciones" }, { label: "Proteger la industria", texto: "subir aranceles para proteger la industria" }, { label: "Impulsar exportaciones", texto: "aumentar las exportaciones" }, { label: "Un acuerdo comercial", texto: "firmar un acuerdo comercial" }] } },
  { id: "inversiones", area: "exterior", nombre: "las inversiones", obj: [[/\b(inversion\w* (extranjera|privada|del exterior)|inversores|inversiones|que vengan capitales|traer capitales|atraer capitales|rigi)\b/, 3]], defecto: "inversiones.atraer" },
  { id: "privatizar", area: "deficit", nombre: "las empresas públicas", obj: [[/\b(privatiz\w*|empresas (publicas|del estado|estatales)|aerolineas|correo argentino|trenes argentinos|petrolera estatal|vend\w* (las )?empresas|empresas que pierden|empresas deficitarias|estatiz\w*|nacionaliz\w*|expropi\w*)\b/, 4]],
    pregunta: { texto: "Presidente, ¿quiere privatizar las empresas públicas o sanearlas sin venderlas?", opciones: [{ label: "Privatizar", texto: "privatizar las empresas públicas" }, { label: "Sanearlas sin venderlas", texto: "sanear las empresas públicas sin privatizarlas" }] } },
  { id: "congreso", area: "imagen", nombre: "los votos en el Congreso", obj: [[/\b(votos en el congreso|conseguir los votos|los votos|que el congreso apruebe|que salga la ley|mayoria en el congreso|quorum|los bloques)\b/, 4]], defecto: "congreso.votos" },
  { id: "gobernadores", area: "imagen", nombre: "los gobernadores", obj: [[/\b(gobernador\w*|coparticipacion|fondos a las provincias|aportes del tesoro|atn)\b/, 3]], defecto: "gobernadores.alinear" },
];

// ---- ayudas para armar opciones ----
function opc(t, d, op, x = {}) { return { t, d, op: op || {}, ...x }; }
function palanca(nombre, ...args) { return ["palancaCerebro", [nombre, ...args].join("|")]; }
function aRedactor(t, d, texto, op) { return opc(t, d, op || {}, { accion: "redactor", texto, sinCasillero: true }); }
function medidaDisponible(id) { if (typeof MEDIDAS === "undefined" || typeof S === "undefined" || !S) return null; const m = MEDIDAS.find(x => x.id === id); if (!m || (S.medidasActivas || []).includes(id)) return null; return m; }
function opMedida(id, inst, t, d) {
  const m = medidaDisponible(id); if (!m) return null;
  const i = inst && m.inst.includes(inst) ? inst : m.inst[0];
  const extra = i === "ley" ? " Va al Congreso: puede no salir." : i === "dnu" ? " Rige ya; el Congreso puede rechazarlo." : "";
  return opc(t || m.nombre, `${d || ""}${extra} Cuenta como la medida grande del mes.`.trim(), {}, { fn: palanca("tomarMedida", id, i), ver: m.ef ? { ...m.ef } : null, tags: ["medida"] });
}
const tieneP = id => typeof prestamoActivo === "function" && !!prestamoActivo(id);

// ---- intenciones ----
// id, grupo, verbo (regex) o test(t), peso, consulta (ministros), entendido(E,H), explica(E,H) -> líneas, opciones(E,H) -> lista
const INTENCIONES = [
  // ===== DEUDA =====
  { id: "deuda.pagarAntes", grupo: "deuda", consulta: ["Economía", "Banco Central"], peso: 6,
    verbo: /\b(precancel\w*|cancelacion anticipada|pago anticipado|rescate anticipado|recompr\w*|recompra de bonos|comprar (deuda|bonos|nuestros bonos))\b/,
    test: t => (V_PAGAR.test(t) && V_ANTES.test(t)) || /\bsald\w* (la |toda la )?deuda\b/.test(t) || /\b(precancel|cancelacion anticipada|pago anticipado|recompr\w*|recompra de bonos)/.test(t),
    entendido: E => `pagar la deuda${E.acreedor ? " con " + E.acreedor.txt : ""} antes de que venza`,
    explica: (E, H) => [
      `Hoy la deuda pública es ${pctTxt(H.deuda, 0)} del PBI y vencen unos ${usdTxt(H.venc)} por trimestre. Las reservas son ${usdTxt(H.reservas)}.`,
      H.superavit ? `Tenemos superávit (${pctTxt(-H.deficit)} del PBI): hay plata propia para adelantar pagos sin emitir.` : `Hoy hay déficit (${pctTxt(H.deficit)} del PBI): para pagar antes hay que usar reservas, ahorrar o vender activos; si no, se paga con más deuda.`,
      "Pagar antes solo baja la deuda de verdad si se paga con ahorro propio. Si se usan reservas, baja la deuda pero se debilita la defensa del peso.",
    ],
    opciones: (E, H) => {
      const pago = Math.round(Math.min(H.reservas * 0.18, E.monto ? E.monto.millones : 9000) / H.K);
      const out = [];
      if (!E.acreedor || E.acreedor.id === "fmi") out.push(opc("Cancelar por adelantado la deuda con el FMI usando reservas", `Como en 2006: se paga de una vez con unos ${usdTxt(pago * H.K)} del Banco Central. Se terminan las revisiones y las metas del Fondo; quedan menos reservas para defender el peso.`, { ind: { reservas: -pago, deuda: -Math.round(pago * H.K / 3000 * 10) / 10, imagen: 2, legitimidad: 1 }, act: { fmi: 4, mercados: H.reservas < 25000 ? -6 : 2 } }, { fn: H.fmi ? palanca("finFMI") : null, tags: ["reservas-"] }));
      if (H.superavit) out.push(opc("Recomprar bonos en el mercado con el superávit", "El Tesoro usa el superávit para comprar bonos propios que cotizan bajo: se rescata deuda con descuento y baja el riesgo país.", { ind: { deuda: -1.6, deficit: 0.15 }, act: { mercados: 8 } }));
      else out.push(opc("Ahorrar primero y usar el superávit para recomprar deuda", "Se recorta el gasto hasta pasar a superávit y ese ahorro va a recomprar bonos con descuento. Duele hoy; la deuda baja de verdad.", { ind: { deficit: -0.45, tension: 1.5, imagen: -1 }, act: { mercados: 6, fmi: 3 }, dif: [{ en: 2, texto: "Con el superávit acumulado, el Tesoro recompra bonos con descuento.", ind: { deuda: -2 } }] }, { tags: ["ajuste"] }));
      out.push(opc("Canjear los vencimientos cercanos por bonos más largos y baratos", "No se paga antes, pero se cambia deuda cara de corto plazo por deuda a más años y menor tasa: baja la carga sin usar reservas.", { ind: { deuda: -0.6, deficit: -0.05 }, act: { mercados: 4 }, dif: [{ en: 1, texto: "El canje de deuda cierra con buena adhesión: se despejan los vencimientos de los próximos años.", ind: { deuda: -0.5 } }] }));
      out.push(opc("Pagar con lo que entre de privatizaciones y concesiones", "Se venden participaciones del Estado y lo recaudado va directo a cancelar deuda. Los gremios se oponen.", { ind: { reservas: 600, deuda: -2.2, tension: 2, legitimidad: -0.5 }, grp: { estatales: -0.1 }, act: { mercados: 8, cgt: -8 } }, { tags: ["privatizar"] }));
      return out;
    } },
  { id: "deuda.reestructurar", grupo: "deuda", consulta: ["Economía", "Cancillería"], peso: 5,
    verbo: /\b(reestructur\w*|quita|haircut|renegoci\w*|negociar con (los )?(acreedores|bonistas))\b/,
    entendido: E => `reestructurar la deuda${E.acreedor ? " con " + E.acreedor.txt : ""} (quita y más plazo)`,
    explica: (E, H) => [`El riesgo país está en ${Math.round(H.riesgo)} puntos y la deuda es ${pctTxt(H.deuda, 0)} del PBI.`, H.enDefault ? "Estamos en default: reestructurar es la única salida para volver al crédito." : H.riesgo < 1200 ? "Con este riesgo país todavía nos financian: una reestructuración con quita asusta más de lo que ayuda. Conviene un canje voluntario." : "Con este riesgo país los mercados están cerrados: una reestructuración ordenada tiene sentido."],
    opciones: (E, H) => {
      const out = [];
      if (H.enDefault || H.riesgo >= 1200) {
        out.push(opc("Ofrecer a los bonistas una quita del 30% y más plazo", "Negociación de cuatro meses. Si adhieren, baja la deuda y se vuelve al crédito.", {}, { fn: palanca("reestructurar", 30), ver: { deuda: -1 } }));
        out.push(opc("Ofrecer una quita agresiva del 50%", "Ahorro grande si sale; los fondos más duros litigan y la negociación se puede trabar.", { act: { mercados: -6 } }, { fn: palanca("reestructurar", 50), ver: { deuda: -1 } }));
      } else out.push(opc("Canje voluntario: más plazo sin quita", "Se ofrece cambiar bonos que vencen pronto por otros más largos. No asusta y despeja vencimientos.", { ind: { deuda: -0.6 }, act: { mercados: 3 }, dif: [{ en: 1, texto: "El canje voluntario de deuda supera el 80% de adhesión.", ind: { deuda: -0.4 } }] }));
      out.push(opc("Renegociar con el FMI: más plazo y metas más laxas", "Se pide pasar a un programa de facilidades extendidas: pagos a 10 años a cambio de reformas.", { ind: { deficit: -0.05 }, act: { fmi: 3 }, dif: [{ en: 2, texto: "El directorio del FMI aprueba estirar los plazos de pago.", ind: { deuda: -0.8, reservas: 500 } }] }, { tags: ["fmi"] }));
      out.push(opc("Reperfilar solo los vencimientos en pesos", "Se patean los pagos de corto plazo en pesos. Rápido; los ahorristas se asustan.", { ind: { deficit: -0.15, inflacion: 0.3 }, act: { mercados: -6 } }));
      return out;
    } },
  { id: "deuda.refinanciar", grupo: "deuda", consulta: ["Economía"], peso: 5,
    verbo: /\b(refinanc\w*|pate\w*|estir\w*|extend\w* (los )?plazos?|alarg\w*|mas largos|posterg\w* (los )?vencimientos|reperfil\w*|rollear|roll ?over|canje\w*|canjear|despejar (los )?vencimientos)\b/,
    entendido: () => "refinanciar la deuda y estirar los vencimientos",
    explica: (E, H) => [`Vencen unos ${usdTxt(H.venc)} por trimestre. El riesgo país es ${Math.round(H.riesgo)}: ${H.riesgo > 1100 ? "hoy no podemos colocar deuda nueva en dólares en el mercado." : "podemos salir al mercado, aunque a tasa alta."}`],
    opciones: (E, H) => [
      opc("Canje de bonos: cambiar los que vencen pronto por otros a 10 años", "Se despejan los vencimientos sin pagar con reservas. Algo más de interés total.", { ind: { deficit: -0.05 }, act: { mercados: 3 }, dif: [{ en: 1, texto: "El canje despeja los vencimientos de los próximos tres años.", ind: { deuda: -0.4 } }] }),
      H.riesgo <= 1100 && !H.enDefault ? opc("Colocar un bono nuevo en dólares para pagar los que vencen", "Licitación de un bono a 2035. Entran dólares y se paga lo que vence; la deuda no baja.", {}, { fn: palanca("colocarBono", "usd"), ver: { reservas: 1, deuda: 1 }, tags: ["deuda+"] }) : null,
      opc("Bono en pesos ajustado por inflación en el mercado local", "Los bancos y fondos locales refinancian en pesos. Más intereses, menos presión sobre el dólar.", {}, { fn: palanca("colocarBono", "ars"), ver: { deficit: -1, deuda: 1 }, tags: ["deuda+"] }),
      opc("Pedirle al FMI un programa extendido para refinanciar sus vencimientos", "El Fondo presta para pagarle al Fondo, a cambio de metas fiscales y de reservas.", { act: { fmi: 3 }, dif: [{ en: 2, texto: "El FMI aprueba refinanciar los vencimientos del programa anterior.", ind: { reservas: 800 } }] }, { tags: ["fmi"] }),
    ] },
  { id: "deuda.fmiRomper", grupo: "deuda", consulta: ["Economía", "Cancillería"], peso: 7,
    verbo: /\b(romp\w* con el fmi|ech\w* al fmi|ir(nos|se) del fmi|sal\w* del fmi|cort\w* con el fmi|chau fmi|termin\w* con el fmi|independiz\w* del fmi|sac\w* de encima al fmi|que se vaya el fmi|fmi afuera|fuera el fmi)\b/,
    entendido: () => "terminar la relación con el FMI",
    explica: () => ["Salir del programa no borra la deuda con el Fondo: hay que seguir pagándola o cancelarla. Se gana libertad para la política económica; se pierden los desembolsos y la señal a los mercados."],
    opciones: (E, H) => [
      opc("Cancelar toda la deuda con el FMI con reservas", "Como en 2006: se paga y se terminan las revisiones. Cuesta reservas.", { ind: { reservas: -Math.round(H.reservas * 0.2 / H.K), deuda: -3, imagen: 2 }, act: { fmi: -2, mercados: -2 } }, { fn: H.fmi ? palanca("finFMI") : null, tags: ["reservas-"] }),
      opc("Dar por terminado el programa y pagar en los plazos originales", "Sin desembolsos nuevos ni metas. Los mercados lo leen mal.", { ind: { imagen: 1 }, act: { fmi: -10, mercados: -8 } }, { fn: H.fmi ? palanca("finFMI") : null }),
      !tieneP("swap") ? opc("Reemplazar al FMI con el swap de China", "Reservas al instante para no depender del Fondo. Más dependencia de China.", {}, { fn: palanca("pedirPrestamo", "swap"), ver: { reservas: 1 }, tags: ["deuda+"] }) : null,
    ] },
  { id: "deuda.fmiAcuerdo", grupo: "deuda", consulta: ["Economía", "Cancillería"], peso: 4,
    test: t => /\bfmi\b/.test(t) && /\b(negoci\w*|acord\w*|acuerdo|firm\w*|volver|renegoci\w*|metas|waiver|perdon|revision\w*|programa)\b/.test(t),
    entendido: () => "negociar con el FMI",
    explica: (E, H) => [H.fmi ? "Tenemos un programa vigente con el Fondo: cada trimestre revisan la meta de déficit y de reservas." : "Hoy no tenemos un programa nuevo vigente con el Fondo, pero sí deuda vieja con él.", `Resultado fiscal: ${fiscalTxt(H)} del PBI. Reservas: ${usdTxt(H.reservas)}.`],
    opciones: (E, H) => [
      H.fmi ? opc("Pedir un waiver (perdón) por las metas incumplidas", "Si el Fondo confía, perdona el desvío y gira el desembolso; si no, lo suspende.", {}, { fn: palanca("waiver"), ver: { reservas: 1 } }) : opc("Firmar un programa nuevo con el FMI", "Hasta US$ 15.000 M con revisiones trimestrales. Lo aprueba el Congreso (ley 27.612).", {}, { fn: palanca("pedirPrestamo", "fondo"), ver: { reservas: 1, deuda: 1, imagen: -1 }, tags: ["deuda+", "fmi"] }),
      opc("Renegociar las metas: más gradualismo fiscal", "Se acuerdan metas de déficit más laxas a cambio de reformas. Más aire hoy, menos credibilidad.", { ind: { deficit: 0.1, tension: -1 }, act: { fmi: -2, mercados: -3 } }),
      opc("Sobrecumplir las metas para ganar confianza", "Ajuste extra: el Fondo adelanta desembolsos y baja el riesgo país.", { ind: { deficit: -0.35, tension: 1.5, imagen: -1 }, act: { fmi: 8, mercados: 6 } }, { tags: ["ajuste"] }),
      opc("Negociar con apoyo de Estados Unidos en el directorio", "Gestión política en Washington para mejores condiciones. Mejora con el Norte; China toma nota.", { act: { fmi: 5, norte: 4 }, pais: { norte: 4, este: -2 } }),
    ] },
  { id: "deuda.tomar", grupo: "deuda", consulta: ["Economía", "Cancillería"], peso: 4,
    verbo: /\b((ped\w*|pid\w*|tom\w*|sac\w*|consegu\w*|consig\w*) (un |mas |nuevo |nueva )?(prestamo|credito|financiamiento|plata|deuda)|endeudar\w*|emitir deuda|colocar (deuda|bonos)|salir a los mercados|nuevo prestamo|que nos presten|financiarnos)\b/,
    entendido: E => `conseguir financiamiento nuevo${E.acreedor ? " con " + E.acreedor.txt : ""}${E.monto ? " por " + E.monto.txt : ""}`,
    explica: (E, H) => [`La deuda es ${pctTxt(H.deuda, 0)} del PBI y el riesgo país ${Math.round(H.riesgo)} puntos.`, "Cada préstamo trae condiciones: el FMI pide metas de déficit y reservas (y el acuerdo lo aprueba el Congreso, ley 27.612); los bancos de desarrollo exigen ejecutar la obra o el programa que financian."],
    opciones: (E, H) => {
      const pref = E.acreedor ? E.acreedor.id : null;
      const L = [
        { id: "fondo", t: "Pedir un programa al FMI", d: "Hasta US$ 15.000 M en tramos, con revisiones trimestrales y meta de déficit. Lo aprueba el Congreso.", ver: { reservas: 1, deuda: 1, imagen: -1 }, k: "fmi" },
        { id: "swap", t: "Activar el swap con China", d: "Engrosa las reservas al instante. Si se enfría la relación con China, pueden no renovarlo.", ver: { reservas: 1 }, k: "china" },
        { id: "bmd", t: "Crédito de un banco de desarrollo para programas sociales", d: "US$ 2.000 M a tasa baja; exige no recortar la partida social.", ver: { reservas: 1, deuda: 1 }, k: "organismos" },
        { id: "brd", t: "Crédito de un banco regional para obras", d: "US$ 1.500 M para infraestructura; exige ejecutar la obra.", ver: { reservas: 1, deuda: 1 }, k: "organismos" },
      ].filter(x => !tieneP(x.id));
      L.sort((a, b) => (b.k === pref) - (a.k === pref));
      const out = L.map(x => opc(x.t, x.d, {}, { fn: palanca("pedirPrestamo", x.id), ver: x.ver, tags: ["deuda+", x.k === "fmi" ? "fmi" : ""] }));
      if (H.riesgo <= 1100 && !H.enDefault) out.splice(1, 0, opc("Colocar un bono en dólares en el mercado", "US$ 2.500 M a la tasa que pague el riesgo país. Sin condiciones, pero caro.", {}, { fn: palanca("colocarBono", "usd"), ver: { reservas: 1, deuda: 1 }, tags: ["deuda+"] }));
      return out;
    } },
  { id: "deuda.bajar", grupo: "deuda", consulta: ["Economía", "Jefatura de Gabinete"], peso: 3,
    verbo: /\b(baj\w*|reduc\w*|achic\w*|disminu\w*|desendeud\w*|pag\w*|cancel\w*|sald\w*|ordenar?|ordena\w*|resolver?|solucion\w*|arregl\w*|liberarnos|sostenible|menos deuda|que no crezca)\b/,
    entendido: E => `${/\bpag/.test(E.t) ? "pagar y bajar" : "bajar"} la deuda`,
    explica: (E, H) => [
      `Hoy la deuda es ${pctTxt(H.deuda, 0)} del PBI, con vencimientos de unos ${usdTxt(H.venc)} por trimestre y riesgo país de ${Math.round(H.riesgo)} puntos.`,
      "La deuda baja de verdad de tres maneras: gastando menos de lo que entra (superávit) para pagar, creciendo más rápido que la deuda, o negociando quitas. Todo lo demás la patea para adelante.",
      H.superavit ? `Ya tenemos superávit (${pctTxt(-H.deficit)}): se puede usar para recomprar deuda.` : `Con déficit de ${pctTxt(H.deficit)} la deuda sigue creciendo: el primer paso es cerrar ese agujero.`,
    ],
    opciones: (E, H) => [
      H.superavit ? opc("Usar el superávit para recomprar deuda", "Se rescatan bonos con descuento: baja la deuda y el riesgo país.", { ind: { deuda: -1.6, deficit: 0.12 }, act: { mercados: 8 } })
        : opc("Superávit primario y que todo el ahorro vaya a pagar deuda", "Recorte de gastos y subsidios hasta pasar a superávit; lo que sobra va a pagar. Doloroso, pero baja la deuda de verdad.", { ind: { deficit: -0.5, tension: 2, imagen: -1.5 }, grp: { estatales: -0.08 }, act: { mercados: 6, fmi: 5 }, dif: [{ en: 2, texto: "El ahorro fiscal empieza a usarse para pagar deuda.", ind: { deuda: -2 } }] }, { tags: ["ajuste"] }),
      H.riesgo >= 1200 || H.enDefault ? opc("Reestructurar con quita del 30% y más plazo", "Se negocia con los bonistas una reducción del capital.", {}, { fn: palanca("reestructurar", 30), ver: { deuda: -1 } })
        : opc("Canje voluntario: más plazo y menos interés", "Con este riesgo país no conviene pedir quita: un canje estira plazos y baja la tasa.", { ind: { deuda: -0.8 }, act: { mercados: 3 } }),
      opc("Crecer para licuar la deuda: plan de inversiones y exportaciones", "Si el PBI crece más rápido que la deuda, su peso cae solo. Resultados en años.", { ind: { crecimiento: 0.3, deficit: 0.05 }, act: { industria: 4, campo: 3 }, dif: [{ en: 4, texto: "El crecimiento sostenido reduce el peso de la deuda sobre el PBI.", ind: { deuda: -1.5 } }] }),
      opc("Privatizar y usar lo recaudado para pagar", "Venta de participaciones del Estado; todo va a cancelar deuda.", { ind: { reservas: 600, deuda: -2.2, tension: 2 }, grp: { estatales: -0.1 }, act: { mercados: 8, cgt: -8 } }, { tags: ["privatizar"] }),
      opc("Cancelar deuda con el FMI usando reservas", "Baja la deuda externa y se terminan las revisiones; quedan menos reservas.", { ind: { reservas: -Math.round(H.reservas * 0.15 / H.K), deuda: -2, imagen: 1.5 }, act: { mercados: -2 } }, { tags: ["reservas-"] }),
      opc("Aporte extraordinario de las grandes fortunas para pagar", "Un impuesto por única vez destinado a la deuda. Necesita ley.", { ind: { deficit: -0.25, imagen: 1 }, grp: { empresarios: -0.12 }, act: { industria: -5, mercados: -4 } }, { tags: ["impuestos+"] }),
    ] },

  // ===== DÓLAR Y RESERVAS =====
  { id: "cepo.salir", grupo: "dolar", consulta: ["Economía", "Banco Central"], peso: 7,
    verbo: /\b((levant\w*|sac\w*|sal\w* del|elimin\w*|termin\w* con el|quit\w*|fuera el|chau) (el )?cepo|unific\w* (el )?(dolar|tipo de cambio)|liber\w* (el )?(dolar|tipo de cambio|cambio)|flotacion libre|que flote|dejar flotar|libre flotacion|salir de las bandas)\b/,
    entendido: () => "liberar el dólar y salir del cepo",
    explica: (E, H) => [`Régimen actual: ${nombreRegimen(H.regimen)}, brecha ${pctTxt(H.brecha, 0)}.`, H.regimen === "cepo" ? "Al salir del cepo el oficial salta hacia el paralelo: suben los precios unos meses, pero vuelven las inversiones y las exportaciones." : "No estamos en cepo: liberar del todo es pasar a flotación libre."],
    opciones: (E, H) => [
      H.regimen !== "flotacion" ? opc("Flotación libre de un día para el otro", "Se unifica el dólar. Salto inicial y más inflación unos meses; vuelven las inversiones.", {}, { fn: palanca("cambiarRegimen", "flotacion"), ver: { inflacion: 1, imagen: -1 } }) : null,
      H.regimen !== "bandas" ? opc("Salir con bandas cambiarias", "El dólar flota entre un piso y un techo. Menos salto; si toca el techo, se venden reservas.", {}, { fn: palanca("cambiarRegimen", "bandas"), ver: { inflacion: 1 } }) : null,
      opc("Salida gradual: primero empresas, después personas", "Se liberan pagos de importaciones y dividendos de a poco. Más lento, menos sobresalto.", { ind: { crecimiento: 0.1, reservas: -300 }, act: { industria: 4, mercados: 4 } }),
      !tieneP("fondo") ? opc("Salir con un préstamo del FMI que respalde las reservas", "Los dólares del Fondo dan poder de fuego para que el salto sea chico.", {}, { fn: palanca("pedirPrestamo", "fondo"), ver: { reservas: 1, deuda: 1 }, tags: ["deuda+", "fmi"] }) : null,
    ] },
  { id: "cepo.poner", grupo: "dolar", consulta: ["Economía", "Banco Central"], peso: 7,
    verbo: /\b((pon\w*|met\w*|volver al|vuelva el|impon\w*|establec\w*) (el |un )?cepo|control de cambios|restring\w* (la )?compra de dolares|prohibir comprar dolares|limitar (la )?compra de dolares)\b/,
    entendido: () => "poner un cepo cambiario",
    explica: (E, H) => [`Reservas: ${usdTxt(H.reservas)}. El cepo protege las reservas en el corto plazo, pero crea brecha, frena importaciones y desalienta a los exportadores.`],
    opciones: (E, H) => [
      H.regimen !== "cepo" ? opc("Cepo y desdoblamiento por comunicación del Banco Central", "Rige mañana. Se cortan las compras para ahorro; aparece el dólar paralelo.", {}, { fn: palanca("cambiarRegimen", "cepo"), ver: { reservas: 1, crecimiento: -1 }, tags: ["cepo"] }) : null,
      opc("Un cepo suave: percepción del 30% al dólar ahorro", "Encarece la compra sin prohibirla.", {}, { fn: palanca("percepcion", 30), ver: { reservas: 1, imagen: -1 } }),
      opc("Cupos solo para importaciones no esenciales", "Se priorizan los dólares para insumos y energía.", { ind: { reservas: 600, crecimiento: -0.1, inflacion: 0.1 }, act: { industria: -3 } }),
    ] },
  { id: "dolar.devaluar", grupo: "dolar", consulta: ["Economía", "Banco Central"], peso: 6,
    verbo: /\b(devalu\w*|subir el dolar|suba el dolar|dolar mas alto|correccion cambiaria|salto cambiario|corregir el atraso|atraso cambiario|atrasad\w*|correg\w*|ganar competitividad|un dolar mas competitivo)\b/,
    entendido: E => `devaluar el peso${E.pct ? ` un ${E.pct}%` : ""}`,
    explica: (E, H) => [`El dólar oficial está en ${dolarTxt(H)} (brecha ${pctTxt(H.brecha, 0)}). Una devaluación mejora a los exportadores y suma reservas, pero se traslada a precios: más inflación en los meses siguientes y caída del salario real.`, H.regimen === "flotacion" ? "Con flotación libre no se devalúa por decreto: habría que cambiar de régimen." : ""].filter(Boolean),
    opciones: (E, H) => {
      const p = E.pct ? R.clamp(E.pct, 5, 80) : 20, out = [];
      if (H.regimen !== "flotacion") {
        out.push(opc(`Devaluar ${p}% de una vez`, "Salto único: se corrige el atraso, suben las reservas y los precios en los meses siguientes.", {}, { fn: palanca("devaluar", p), ver: { reservas: 1, inflacion: 1, imagen: -1 }, tags: ["devaluar"] }));
        out.push(opc(`Devaluar ${Math.max(5, Math.round(p / 2))}% y compensar a los más pobres`, "Salto más chico con un bono para jubilados y AUH. Menos golpe social, más gasto.", { ind: { deficit: 0.12, pobreza: -0.3 } }, { fn: palanca("devaluar", Math.max(5, Math.round(p / 2))), ver: { reservas: 1, inflacion: 1 }, tags: ["devaluar"] }));
      }
      if (H.regimen !== "crawling") out.push(opc("Pasar a devaluaciones mensuales pequeñas (crawling peg)", "El dólar sube un poco cada mes: sin saltos, pero la inflación tarda más en bajar.", {}, { fn: palanca("cambiarRegimen", "crawling"), ver: { inflacion: 1 }, tags: ["devaluar"] }));
      if (H.regimen !== "flotacion") out.push(opc("Dejar flotar el peso", "Que lo fije el mercado. No se pierden reservas defendiéndolo; cada salto pasa a precios.", {}, { fn: palanca("cambiarRegimen", "flotacion"), ver: { inflacion: 1 }, tags: ["devaluar"] }));
      return out;
    } },
  { id: "dolar.frenar", grupo: "dolar", consulta: ["Economía", "Banco Central"], peso: 4,
    verbo: /\b(baj\w*|fren\w*|calm\w*|conten\w*|contene\w*|estabiliz\w*|par\w* (el|la) (dolar|corrida|suba)|que no (suba|se dispare|se escape)|evit\w* (la |una )?(corrida|devaluacion|suba)|controla\w*|domar|quiet\w*|estable|que no se mueva|achicar la brecha|bajar la brecha|cerrar la brecha|defender el peso|fortalecer el peso|se dispara|se escapa|sube mucho|esta subiendo)\b/,
    entendido: () => "frenar la suba del dólar",
    explica: (E, H) => [`El dólar oficial está en ${dolarTxt(H)}, con una brecha de ${pctTxt(H.brecha, 0)} con el paralelo. Régimen: ${nombreRegimen(H.regimen)}. Tasa: ${Math.round(H.tasa)}% anual (inflación anual ${Math.round(H.inflAnual)}%).`, `Reservas: ${usdTxt(H.reservas)}. Vender reservas calma rápido pero se agota; subir la tasa funciona si queda por encima de la inflación.`],
    opciones: (E, H) => [
      opc("Que el Banco Central venda reservas", `Venta de unos ${usdTxt(1000)} para calmar el mercado. Efecto inmediato; se pierden reservas.`, {}, { fn: palanca("intervenir", 1000), ver: { reservas: -1 }, tags: ["reservas-"] }),
      opc("Subir la tasa de interés 10 puntos", "Hace más atractivo quedarse en pesos. Frena el dólar y la inflación; enfría la actividad.", {}, { fn: palanca("subirTasa", 10), ver: { inflacion: -1, crecimiento: -1 } }),
      opc("Absorber pesos con letras del Banco Central", "Se retiran pesos de la calle para que no vayan al dólar. Cuesta intereses (déficit cuasifiscal).", {}, { fn: palanca("moverLetras", 1), ver: { inflacion: -1 } }),
      opc("Percepción del 30% a la compra de dólares", "Encarece el dólar para ahorro y turismo. Baja la demanda; la clase media se enoja.", {}, { fn: palanca("percepcion", 30), ver: { reservas: 1, imagen: -1 }, tags: ["cepo"] }),
      H.regimen !== "cepo" ? opc("Volver al cepo", "Control de cambios: protege las reservas pero aparece la brecha y se frenan las importaciones.", {}, { fn: palanca("cambiarRegimen", "cepo"), ver: { reservas: 1, crecimiento: -1 }, tags: ["cepo"] }) : null,
    ] },
  { id: "reservas.juntar", grupo: "reservas", consulta: ["Economía", "Banco Central"], peso: 3,
    verbo: /\b(junt\w*|acumul\w*|recompon\w*|sub\w*|aument\w*|consegu\w*|compr\w*|engrosar|fortalec\w*|recuper\w*|que entren|traer|entren dolares)\b/,
    entendido: () => "juntar reservas",
    explica: (E, H) => [`Las reservas son ${usdTxt(H.reservas)}. Entran dólares por exportaciones, préstamos, inversiones o comprándolos con pesos (que después hay que absorber).`],
    opciones: (E, H) => [
      opc("Que el Banco Central compre dólares en el mercado", "Compra de unos US$ 1.000 M emitiendo pesos. Suben las reservas; algo más de inflación.", {}, { fn: palanca("intervenir", -1000), ver: { reservas: 1, inflacion: 1 }, tags: ["emision"] }),
      opc("Bajar retenciones para que el campo liquide la cosecha", "Con 5 puntos menos de retenciones los productores venden: entran dólares, se recauda menos.", {}, { fn: palanca("retenciones", -5), ver: { reservas: 1, deficit: 1 } }),
      !tieneP("swap") ? opc("Activar el swap con China", "Reservas al instante a cambio de depender de la relación con China.", {}, { fn: palanca("pedirPrestamo", "swap"), ver: { reservas: 1 }, tags: ["deuda+"] }) : null,
      opc("Blanqueo para que los dólares del colchón entren al sistema", "Necesita ley. Entran depósitos en dólares; la oposición habla de premiar a los evasores.", { ind: { reservas: 800, legitimidad: -1 }, act: { mercados: 3 } }),
      opc("Adelanto de exportaciones de energía y minería", "Acuerdos con petroleras y mineras para adelantar ventas. Entran dólares ya, se pagan con producción futura.", { ind: { reservas: 900 }, act: { industria: 3 } }),
    ] },
  { id: "riesgo.bajar", grupo: "riesgo", consulta: ["Economía"], peso: 3,
    verbo: /\b(baj\w*|reduc\w*|mejor\w*|volver a los mercados|salir a los mercados|acceso al credito|perforar|que caiga)\b/,
    entendido: () => "bajar el riesgo país",
    explica: (E, H) => [`El riesgo país está en ${Math.round(H.riesgo)} puntos (por encima de 1.100 los mercados en dólares están cerrados).`, "Baja cuando los inversores creen que el país va a pagar: superávit, reservas que suben y reglas estables."],
    opciones: (E, H) => [
      opc("Sobrecumplir la meta fiscal", "Superávit más alto que el prometido: es la señal más fuerte para los bonistas.", { ind: { deficit: -0.35, tension: 1.5 }, act: { mercados: 8, fmi: 5 } }, { tags: ["ajuste"] }),
      opc("Recomprar bonos para mostrar capacidad de pago", "Usar parte de las reservas o del superávit para rescatar deuda barata.", { ind: { deuda: -1, reservas: -400 }, act: { mercados: 7 } }, { tags: ["reservas-"] }),
      aRedactor("Ley de responsabilidad fiscal que prohíba el déficit", "Ata a este gobierno y a los próximos. Te llevo al redactor para armarla.", "Quiero una ley de responsabilidad fiscal que prohíba el déficit"),
      opc("Acumular reservas comprando dólares", "Más reservas, más capacidad de pago.", {}, { fn: palanca("intervenir", -1000), ver: { reservas: 1 } }),
    ] },
  { id: "tasa.bajar", grupo: "tasa", consulta: ["Banco Central", "Economía"], peso: 4, verbo: /\b(baj\w*|reduc\w*|abarat\w*|credito barato|creditos baratos|que haya credito)\b/,
    entendido: () => "bajar la tasa de interés",
    explica: (E, H) => [`La tasa está en ${Math.round(H.tasa)}% anual y la inflación anual en ${Math.round(H.inflAnual)}%. Bajarla reactiva el crédito, pero si queda por debajo de la inflación, la gente se pasa al dólar.`],
    opciones: () => [opc("Bajar la tasa 10 puntos", "Más crédito y actividad; riesgo de presión sobre el dólar y la inflación.", {}, { fn: palanca("subirTasa", -10), ver: { crecimiento: 1, inflacion: 1 } }), opc("Bajar la tasa 5 puntos", "Paso prudente.", {}, { fn: palanca("subirTasa", -5), ver: { crecimiento: 1 } }), opc("Líneas de crédito a tasa subsidiada para pymes", "Sin tocar la tasa general: el banco público presta barato a las pymes.", { ind: { crecimiento: 0.12, deficit: 0.06 }, grp: { empresarios: 0.06 }, act: { industria: 4 } })] },
  { id: "tasa.subir", grupo: "tasa", consulta: ["Banco Central", "Economía"], peso: 4, verbo: V_SUBIR,
    entendido: () => "subir la tasa de interés",
    explica: (E, H) => [`La tasa está en ${Math.round(H.tasa)}% anual y la inflación anual en ${Math.round(H.inflAnual)}%: la tasa real es ${Math.round(H.tasa - H.inflAnual)}%.`],
    opciones: () => [opc("Subir la tasa 10 puntos", "Frena el dólar y la inflación; encarece el crédito y enfría la actividad.", {}, { fn: palanca("subirTasa", 10), ver: { inflacion: -1, crecimiento: -1 } }), opc("Subir la tasa 5 puntos", "Señal moderada.", {}, { fn: palanca("subirTasa", 5), ver: { inflacion: -1 } }), opc("Que el Banco Central fije la tasa siguiendo la inflación", "Piloto automático: tasa real levemente positiva.", {}, { fn: palanca("fijarTasa", "auto"), ver: { inflacion: -1 } })] },
  { id: "emision.frenar", grupo: "emision", consulta: ["Banco Central", "Economía"], peso: 5, antesDeCasos: true,
    verbo: /\b(deja\w* de emitir|no emit\w*|emision cero|cort\w* la emision|fren\w* la emision|baj\w* la emision|menos emision|apagar la maquina|sin emitir|que no se emita|no imprimir)\b/,
    entendido: () => "dejar de emitir para financiar al Tesoro",
    explica: (E, H) => [H.superavit ? "Con superávit el Tesoro no necesita emisión: lo que queda es la compra de dólares y los intereses de las letras." : `Con déficit de ${pctTxt(H.deficit)} el Tesoro se financia en parte con emisión: dejar de emitir obliga a cerrar el déficit o a tomar deuda.`],
    opciones: () => [
      opc("Déficit cero: el Tesoro no gasta lo que no tiene", "Se recorta lo necesario para no pedirle pesos al Banco Central. Baja la inflación; sube el conflicto.", { ind: { deficit: -0.5, inflacion: -0.5, tension: 2 }, act: { mercados: 6, fmi: 5, cgt: -4 } }, { tags: ["ajuste"] }),
      opc("Financiar el déficit con bonos en pesos en lugar de emisión", "Más deuda, menos inflación.", {}, { fn: palanca("colocarBono", "ars"), ver: { deuda: 1, inflacion: -1 }, tags: ["deuda+"] }),
      opc("Absorber los pesos que sobran con letras", "Se esteriliza la emisión pasada. Cuesta intereses.", {}, { fn: palanca("moverLetras", 2), ver: { inflacion: -1 } }),
    ] },

  // ===== INFLACIÓN Y PRECIOS =====
  { id: "precios.controlar", grupo: "inflacion", consulta: ["Economía", "Producción"], peso: 6,
    verbo: /\b(congel\w*|precios maximos|precios cuidados|control\w* (de )?(los )?precios|acuerdo de precios|ley de abastecimiento|formadores de precios|que no remarquen|multar a los que remarcan|controla\w* a los supermercados)\b/,
    entendido: () => "controlar los precios",
    explica: (E, H) => [`La inflación es ${pctTxt(H.infl)} mensual (${Math.round(H.inflAnual)}% anual).`, "Los controles de precios ayudan unos meses si van con orden fiscal y monetario; solos, terminan en faltantes y remarcaciones cuando se levantan."],
    opciones: () => [
      opMedida("precios", "resolucion", "Acuerdo de precios con supermercados y alimenticias", "Una canasta de productos con precio pactado por seis meses."),
      opc("Congelamiento de precios por 90 días", "Resolución de Comercio Interior con multas. Efecto inmediato; faltantes y remarcación al salir.", { ind: { inflacion: -0.6, imagen: 1.5 }, act: { industria: -6 }, dif: [{ en: 3, texto: "Termina el congelamiento: faltantes en góndola y remarcaciones.", ind: { inflacion: 0.5 } }] }),
      opc("Abrir la importación de alimentos y productos de consumo", "Competencia externa para disciplinar precios. La industria local protesta.", { ind: { inflacion: -0.35, reservas: -300 }, act: { industria: -5 }, grp: { media: 0.05 } }),
      opc("Fiscalizar a los formadores de precios con la Ley de Abastecimiento", "Inspecciones y multas a las grandes empresas. Pelea con el sector.", { ind: { inflacion: -0.2, imagen: 1 }, act: { industria: -6 } }),
    ] },
  { id: "inflacion.bajar", grupo: "inflacion", consulta: ["Economía", "Banco Central"], peso: 3, verbo: V_BAJAR,
    entendido: E => `bajar la inflación${E.pct ? ` al ${E.pct}%` : ""}`,
    explica: (E, H) => [`La inflación es ${pctTxt(H.infl)} mensual (${Math.round(H.inflAnual)}% anual). Resultado fiscal: ${fiscalTxt(H)} del PBI. Tasa: ${Math.round(H.tasa)}% anual.`, H.deficit > 0.5 ? "Con este déficit, lo primero es dejar de financiarlo con emisión: sin eso, cualquier otra medida dura poco." : "Las cuentas están más o menos ordenadas: la clave es la tasa, el dólar y las expectativas."],
    opciones: () => [
      opc("Ancla fiscal: déficit cero y fin de la emisión para el Tesoro", "Es lo que más baja la inflación en el mediano plazo. Costo social y conflicto.", { ind: { deficit: -0.5, inflacion: -0.7, tension: 2, imagen: -1 }, act: { mercados: 6, fmi: 6, cgt: -5 } }, { tags: ["ajuste"] }),
      opc("Tasa de interés por encima de la inflación", "Que convenga ahorrar en pesos. Frena precios y dólar; enfría la economía.", {}, { fn: palanca("subirTasa", 10), ver: { inflacion: -1, crecimiento: -1 } }),
      opc("Plan de estabilización con metas públicas", "Déficit cero, dólar con bandas y acuerdo salarial. Si se cumple, la inflación cae rápido.", { ind: { inflacion: -0.9, deficit: -0.3, tension: 1, crecimiento: -0.2 }, act: { mercados: 5, fmi: 5 }, dif: [{ en: 2, texto: "El plan de estabilización gana credibilidad: bajan las expectativas de inflación.", ind: { inflacion: -0.5 } }] }, { tags: ["ajuste"] }),
      opMedida("precios", "resolucion", "Acuerdo de precios y salarios", "Pacto social de seis meses con empresarios y sindicatos para cortar la inercia."),
      opc("Abrir importaciones para que bajen los precios", "Más competencia; la industria protesta.", { ind: { inflacion: -0.35, reservas: -300 }, act: { industria: -5 } }),
    ] },

  // ===== FISCAL =====
  { id: "gasto.expandir", grupo: "deficit", consulta: ["Economía", "Jefatura de Gabinete"], peso: 5, verbo: /\b(gast\w* mas|mas gasto|aument\w* el gasto|sub\w* el gasto|plan de estimulo|estimul\w*|reactiv\w*|poner plata en la calle|plata en el bolsillo|que circule la plata)\b/,
    entendido: () => "aumentar el gasto para reactivar la economía",
    explica: (E, H) => [`Hoy el resultado fiscal es ${fiscalTxt(H)} del PBI. Más gasto reactiva, pero si se financia con emisión vuelve como inflación.`],
    opciones: () => [
      opc("Plan de obra pública federal", "Empleo rápido en la construcción y obras en las provincias.", { ind: { desempleo: -0.3, crecimiento: 0.2 }, gob: 4 }, { fn: ["ajustarPartidaJG", "infra:10"], ver: { deficit: 1 } }),
      opc("Bono a jubilados y beneficiarios de la AUH", "Plata que se gasta enseguida en consumo.", { ind: { deficit: 0.15, pobreza: -0.5, imagen: 1.5 }, grp: { jubilados: 0.1, informales: 0.08 } }),
      opc("Créditos a tasa subsidiada para pymes y vivienda", "El banco público presta barato.", { ind: { crecimiento: 0.15, deficit: 0.08 }, grp: { empresarios: 0.06, media: 0.04 }, act: { industria: 4 } }),
    ] },
  { id: "deficit.bajar", grupo: "deficit", consulta: ["Economía", "Jefatura de Gabinete"], peso: 3, verbo: /\b(baj\w*|reduc\w*|achic\w*|recort\w*|elimin\w*|cerr\w*|equilibr\w*|ajust\w*|ordenar?|ordena\w*|llegar al superavit|tener superavit|deficit cero|gastar menos|ahorr\w*)\b/,
    entendido: () => "bajar el déficit",
    explica: (E, H) => [`El resultado fiscal es ${fiscalTxt(H)} del PBI.`, "Se cierra gastando menos, recaudando más o creciendo. Cada camino tiene perdedores distintos."],
    opciones: () => [
      opc("Recortar 10% la obra pública", "La partida de infraestructura baja; los gobernadores protestan.", { ind: { desempleo: 0.1 }, gob: -4 }, { fn: ["ajustarPartidaJG", "infra:-10"], ver: { deficit: -1 }, tags: ["ajuste"] }),
      opc("Bajar los subsidios a la energía y el transporte", "Lo que más pesa en el gasto. Suben las tarifas y la inflación unos meses.", { ind: { deficit: -0.45, inflacion: 0.4, imagen: -2, tension: 2 }, act: { fmi: 5, mercados: 4 } }, { tags: ["ajuste"] }),
      opc("Congelar vacantes y contratos del Estado", "Sin despidos: el Estado se achica por jubilaciones y renuncias.", { ind: { deficit: -0.12, tension: 0.5 }, grp: { estatales: -0.05 } }, { tags: ["ajuste"] }),
      opc("Combatir la evasión y cobrar las deudas impositivas", "Más recaudación sin subir alícuotas. Resultados graduales.", { ind: { deficit: -0.2, imagen: 0.5 }, act: { industria: -3 } }),
      opc("Subir la presión impositiva", "Más recaudación; frena la actividad y enoja a la clase media.", {}, { fn: ["moverImpuestos", 2], ver: { deficit: -1 }, tags: ["impuestos+"] }),
    ] },
  { id: "impuestos.subir", grupo: "impuestos", consulta: ["Economía"], peso: 4, verbo: /\b(sub\w*|aument\w*|cre\w*|grav\w*|cobr\w* (mas|un)|que paguen (mas|los que mas tienen)|nuevo impuesto|mas impuestos|grandes fortunas|aporte solidario|impuesto a la riqueza)\b/,
    entendido: E => `${E.impuesto && E.impuesto.id === "fortunas" ? "crear" : "subir"} ${E.impuesto ? E.impuesto.txt : "los impuestos"}${E.grupo ? " a " + E.grupo.txt : ""}`,
    explica: (E, H) => [`Resultado fiscal: ${fiscalTxt(H)} del PBI.`, "Los impuestos los crea o sube el Congreso, empezando por Diputados (art. 52); un DNU no puede tocarlos (art. 99 inc. 3). Solo las retenciones y la percepción al dólar se mueven por decreto, con topes."],
    opciones: (E, H) => {
      const I = E.impuesto, out = [];
      if (I && I.decreto === "ret") out.push(opc(`Subir las retenciones ${E.pct || 5} puntos por decreto`, `Pasan de ${H.ret}% a ${Math.min(35, H.ret + (E.pct || 5))}%. Recauda; el campo se moviliza.`, {}, { fn: palanca("retenciones", E.pct || 5), ver: { deficit: -1, reservas: -1 } }));
      if (I && I.decreto === "per") out.push(opc("Subir la percepción al dólar ahorro", "Más recaudación y menos demanda de dólares.", {}, { fn: palanca("percepcion", Math.min(60, (H.per || 0) + 15)), ver: { reservas: 1, imagen: -1 } }));
      if (I && I.ley) out.push(aRedactor(`Redactar el proyecto: ${I.id === "fortunas" ? "aporte de las grandes fortunas" : "subir " + I.txt}`, "Te llevo al redactor de leyes con el pedido armado, con la chance de aprobación y el costo político.", `Quiero una ley que ${I.id === "fortunas" ? "cree un impuesto a las grandes fortunas" : "suba " + I.txt}${E.grupo ? " a " + E.grupo.txt : ""}`));
      if (!I || I.id === "iva") out.push(opMedida("subaIVA", "ley", "Proyecto de ley para subir el IVA", "Recauda mucho; lo pagan todos, incluidos los más pobres."));
      out.push(opc("Subir la presión impositiva general", "Más recaudación por facultades delegadas; frena la actividad.", {}, { fn: ["moverImpuestos", 2], ver: { deficit: -1 }, tags: ["impuestos+"] }));
      out.push(opc("Cobrar lo que se evade antes de subir alícuotas", "Fiscalización y cruce de datos: más recaudación sin impuestos nuevos.", { ind: { deficit: -0.2 }, act: { industria: -3 } }));
      return out;
    } },
  { id: "impuestos.bajar", grupo: "impuestos", consulta: ["Economía"], peso: 4, verbo: /\b(baj\w*|reduc\w*|elimin\w*|sac\w*|quit\w*|suprim\w*|exim\w*|alivi\w*|que paguen menos|menos impuestos|achic\w*)\b/,
    entendido: E => `bajar ${E.impuesto ? E.impuesto.txt : "los impuestos"}${E.grupo ? " a " + E.grupo.txt : ""}`,
    explica: (E, H) => {
      const I = E.impuesto, L = [`Resultado fiscal: ${fiscalTxt(H)} del PBI. Bajar impuestos sin bajar gastos agranda el déficit.`];
      if (I && I.decreto === "ret") L.push(`Las retenciones están en ${H.ret}% y se pueden bajar por decreto (Código Aduanero).`);
      else if (I && I.provincial) L.push("Ingresos Brutos es un impuesto provincial: la Nación no lo puede bajar, pero puede acordarlo con los gobernadores (consenso fiscal).");
      else if (I && I.ley) L.push(`${capital(I.txt)} se cambia por ley, empezando por Diputados (art. 52). Un DNU no puede tocar impuestos (art. 99 inc. 3).`);
      return L;
    },
    opciones: (E, H) => {
      const I = E.impuesto, out = [];
      if (I && I.decreto === "ret") {
        const d = -Math.min(H.ret, E.pct || 5);
        out.push(opc(`Bajar las retenciones ${-d} puntos por decreto`, `Pasan de ${H.ret}% a ${H.ret + d}%. El campo liquida más dólares; se recauda menos.`, {}, { fn: palanca("retenciones", d), ver: { reservas: 1, deficit: 1 } }));
        out.push(opc("Eliminar las retenciones a las economías regionales y la industria", "Solo quedan para la soja. Costo fiscal chico; el interior lo agradece.", { ind: { deficit: 0.08, crecimiento: 0.08 }, grp: { campo: 0.06 }, act: { campo: 5 } }));
        out.push(opc("Cronograma de baja gradual de retenciones", "Un punto por trimestre, anunciado. Previsible para el campo.", { ind: { deficit: 0.04 }, act: { campo: 8 }, dif: [{ en: 3, texto: "Se cumple la baja de retenciones anunciada: el campo siembra más.", ind: { reservas: 500, crecimiento: 0.1 } }] }));
        return out;
      }
      if (I && I.decreto === "per") out.push(opc("Eliminar la percepción a la compra de dólares", "Se abarata el dólar ahorro y turismo. Sube la demanda de dólares.", {}, { fn: palanca("percepcion", 0), ver: { reservas: -1, imagen: 1 } }));
      if (I && I.provincial) out.push(opc("Consenso fiscal con los gobernadores para bajar Ingresos Brutos", "La Nación compensa parte de la baja con fondos. Necesita la firma de cada provincia.", { ind: { deficit: 0.1, crecimiento: 0.1 }, gob: 4, act: { industria: 4 } }));
      if (I && I.id === "ganancias") out.push(opMedida("bajaGanancias", "ley", "Proyecto de ley para bajar Ganancias", "Sube el piso del impuesto para los trabajadores."));
      if (I && I.ley) out.push(aRedactor(`Redactar mi proyecto para bajar ${I.txt}`, "Te llevo al redactor de leyes con el pedido armado: vas a ver la chance en el Congreso y el costo.", `Quiero una ley que baje ${I.txt}${E.grupo ? " a " + E.grupo.txt : ""}`));
      if (!I || !I.decreto) out.push(opc("Bajar la presión impositiva general", "Baja de alícuotas por facultades delegadas. Alivio para todos; menos recaudación.", {}, { fn: ["moverImpuestos", -2], ver: { deficit: 1, crecimiento: 1 } }));
      out.push(opc("Bajarlos compensando con recorte de gastos", "Por cada peso de baja, un peso menos de gasto: no sube el déficit.", { ind: { crecimiento: 0.1, tension: 1 }, grp: { media: 0.06, estatales: -0.06 }, act: { industria: 4 } }, { tags: ["ajuste"] }));
      return out;
    } },
  { id: "evasion.combatir", grupo: "evasion", consulta: ["Economía", "Justicia"], peso: 2, verbo: null,
    entendido: () => "combatir la evasión",
    explica: () => ["La evasión se combate con cruce de datos, controles y una vía para regularizar a los que quieren pagar."],
    opciones: () => [
      opc("Cruce de datos masivo de la agencia de recaudación", "Bancos, billeteras virtuales y tarjetas contra lo declarado. Más recaudación de a poco.", { ind: { deficit: -0.2, imagen: 0.5 }, act: { industria: -3 }, dif: [{ en: 2, texto: "El cruce de datos detecta miles de evasores: crece la recaudación.", ind: { deficit: -0.1 } }] }),
      opc("Operativos a grandes evasores con la Justicia", "Allanamientos y embargos. Mucha plata y ruido político.", { ind: { deficit: -0.3, imagen: 2 }, act: { industria: -8, prensa: -2 }, grp: { empresarios: -0.12 } }),
      opc("Moratoria con condonación de intereses", "Los que deben se ponen al día en cuotas. Recauda ya; premia al que no pagó.", { ind: { deficit: -0.15, legitimidad: -0.5 }, act: { industria: 3 } }),
    ] },
  { id: "blanqueo.hacer", grupo: "blanqueo", consulta: ["Economía"], peso: 2, verbo: null,
    entendido: E => /moratoria/.test(E.t) ? "una moratoria impositiva" : "un blanqueo de capitales",
    explica: () => ["Un blanqueo o una moratoria se hace por ley del Congreso: es materia tributaria y no admite DNU (art. 99 inc. 3)."],
    opciones: () => [opMedida("blanqueo", "ley", "Proyecto de ley de blanqueo de capitales", "Entran dólares del colchón y del exterior pagando una tasa baja."), aRedactor("Redactar mi propia versión en el redactor de leyes", "Ajustás la tasa, para quién y los controles antes de mandarlo.", "Quiero una ley de blanqueo de capitales con una tasa especial"), opc("Moratoria impositiva en cuotas", "Plan de pagos para deudores. Recauda ya; los cumplidores se quejan.", { ind: { deficit: -0.15, legitimidad: -0.5 } })] },

  // ===== JUBILACIONES =====
  { id: "jub.moratoria", grupo: "jubilaciones", consulta: ["Trabajo", "Economía"], peso: 7, verbo: /\bmoratoria\w*\b/,
    entendido: () => "una moratoria previsional para los que no tienen aportes",
    explica: () => ["Una moratoria deja jubilarse a quienes no completaron 30 años de aportes, pagándolos en cuotas. Es por ley."],
    opciones: () => [aRedactor("Redactar la ley de moratoria previsional", "La ajustás en el redactor: a quién alcanza, cuántas cuotas y cómo se financia.", "Quiero una ley de moratoria previsional para que puedan jubilarse quienes no tienen 30 años de aportes"), opc("Pensión universal para el adulto mayor reforzada", "En vez de moratoria, una pensión del 80% de la mínima para los que no llegan.", { ind: { deficit: 0.12, pobreza: -0.3, imagen: 1 }, grp: { jubilados: 0.12 } })] },
  { id: "jub.reforma", grupo: "jubilaciones", consulta: ["Trabajo", "Economía"], peso: 5,
    verbo: /\b(reform\w*|edad jubilatoria|recort\w*|baj\w*|ajust\w*|achic\w*|jubilaciones de privilegio|regimenes especiales|privilegio\w*|sistema privado|afjp|capitalizacion|sostenib\w*|desfinanci\w*)\b/,
    entendido: E => /privilegio/.test(E.t) ? "eliminar las jubilaciones de privilegio" : "reformar el sistema jubilatorio",
    explica: () => ["El sistema previsional es el gasto más grande del Estado. Cualquier reforma necesita ley del Congreso y enfrenta a los jubilados, los gremios y la Iglesia."],
    opciones: () => [
      opc("Eliminar las jubilaciones de privilegio", "Popular y barato: jueces, diplomáticos y ex funcionarios pasan al régimen general. Necesita ley.", { ind: { deficit: -0.05, legitimidad: 1.5, imagen: 1.5 }, act: { corte: -4 } }),
      aRedactor("Redactar una reforma previsional", "Edad, fórmula, regímenes especiales: la armás en el redactor y ves la chance.", "Quiero una ley de reforma previsional que elimine los regímenes especiales y ordene el sistema"),
      opc("Cambiar la fórmula de movilidad para que no crezca el gasto", "Ahorro fiscal grande; los jubilados pierden y se movilizan.", { ind: { deficit: -0.35, tension: 3, imagen: -3 }, grp: { jubilados: -0.25 }, act: { iglesia: -4, cgt: -4 } }, { tags: ["ajuste"] }),
    ] },
  { id: "jub.subir", grupo: "jubilaciones", consulta: ["Trabajo", "Economía"], peso: 3, verbo: V_SUBIR,
    entendido: E => `subir las jubilaciones${E.pct ? ` un ${E.pct}%` : ""}${E.inst ? " por " + ({ decreto: "decreto", dnu: "DNU", ley: "ley", resolucion: "resolución" })[E.inst] : ""}`,
    explica: (E, H) => [`Las jubilaciones se actualizan por ley de movilidad. Un aumento extra cuesta: cada 10% más sobre todas es cerca de 0,3 puntos del PBI de déficit, que hoy es ${pctTxt(H.deficit)}.`, E.inst === "dnu" || E.inst === "decreto" ? "Por decreto se puede dar un bono o un aumento extraordinario; cambiar la fórmula de movilidad es por ley." : ""].filter(Boolean),
    opciones: E => {
      const p = E.pct || 10;
      return [
        opc("Bono por decreto a las jubilaciones mínimas", "Un bono mensual a los que cobran la mínima: llega rápido y cuesta menos que un aumento general.", { ind: { deficit: Math.round(0.12 * p / 10 * 100) / 100, tension: -1, imagen: 1.5 }, grp: { jubilados: 0.15 } }),
        opMedida("aumentoJub", E.inst === "ley" ? "ley" : E.inst === "dnu" ? "dnu" : "decreto", "Aumento extraordinario a todos los jubilados", "Sube el haber de todos."),
        aRedactor("Cambiar la fórmula de movilidad por ley", "Que las jubilaciones le ganen a la inflación de forma permanente. Lo armás en el redactor.", `Quiero una ley que cambie la fórmula de movilidad para que las jubilaciones suban ${p}% por encima de la inflación`),
        opc("Aumento financiado con un recorte en otra área", "No suma déficit; el área recortada protesta.", { ind: { tension: -0.5, imagen: 1 }, grp: { jubilados: 0.12, estatales: -0.05 } }),
      ];
    } },

  // ===== SALARIOS Y TRABAJO =====
  { id: "salarios.minimo", grupo: "salarios", consulta: ["Trabajo"], peso: 7, verbo: /\bsalario minimo\b/,
    entendido: () => "subir el salario mínimo",
    explica: () => ["El salario mínimo lo fija el Consejo del Salario (empresarios, sindicatos y Gobierno); si no hay acuerdo, laudea el Gobierno."],
    opciones: () => [opc("Convocar al Consejo del Salario", "Negociación tripartita: aumento acordado, sin conflicto.", { ind: { tension: -1, inflacion: 0.1 }, grp: { trabajadores: 0.06, informales: 0.04 }, act: { cgt: 4 } }), opc("Laudar un aumento fuerte por resolución", "Si no hay acuerdo, decide el Gobierno. Los empresarios protestan.", { ind: { tension: -1.5, inflacion: 0.25, imagen: 1 }, grp: { trabajadores: 0.1 }, act: { cgt: 6, industria: -5 } })] },
  { id: "salarios.bajar", grupo: "salarios", consulta: ["Trabajo", "Economía"], peso: 4, verbo: /\b(congel\w*|baj\w*|recort\w*|techo|tope|ajust\w*|pon\w* un limite|que no suban|frenar)\b/,
    entendido: () => "poner un techo a los aumentos salariales",
    explica: () => ["Un techo a las paritarias ayuda a bajar la inflación, pero los gremios lo resisten y el salario real cae."],
    opciones: () => [opc("Pauta salarial del 1% mensual para los estatales", "El Estado da el ejemplo con sus empleados. Ahorro y conflicto.", { ind: { deficit: -0.1, inflacion: -0.1, tension: 2 }, grp: { estatales: -0.12 }, act: { cgt: -6 } }, { tags: ["ajuste"] }), opc("No homologar paritarias por encima de la inflación esperada", "Trabajo no firma los acuerdos privados altos.", { ind: { inflacion: -0.2, tension: 2 }, grp: { trabajadores: -0.08 }, act: { cgt: -8, industria: 3 } }), opc("Acuerdo de precios y salarios con la CGT y los empresarios", "Todos ceden un poco a cambio de bajar la inflación.", { ind: { inflacion: -0.25, tension: -1 }, act: { cgt: 3, industria: 3 } })] },
  { id: "salarios.subir", grupo: "salarios", consulta: ["Trabajo", "Economía"], peso: 2, verbo: null,
    entendido: E => `mejorar los salarios${E.grupo ? " de " + E.grupo.txt : ""}${E.pct ? ` un ${E.pct}%` : ""}`,
    explica: (E, H) => [`Inflación: ${pctTxt(H.infl)} mensual. Un aumento por encima de la inflación mejora el poder adquisitivo, pero si es por decreto y general, se traslada a precios.`],
    opciones: E => {
      const est = (E.grupo && E.grupo.id === "estatales") || /docente|medic|enfermer|estatal|empleados publicos/.test(E.t);
      const out = [];
      if (est) out.push(opc(`Oferta en la paritaria estatal del ${E.pct || 8}%`, "Cierra el conflicto con los gremios estatales. Sube el gasto.", { ind: { deficit: Math.round(0.02 * (E.pct || 8) * 100) / 100, tension: -1.5 }, grp: { estatales: 0.12 }, act: { cgt: 4 } }));
      if (/docente/.test(E.t)) out.push(opc("Fondo nacional de incentivo docente", "La Nación pone un plus para los docentes de todas las provincias.", { ind: { deficit: 0.08, tension: -1 }, grp: { estatales: 0.08, jovenes: 0.04 }, gob: 3 }));
      out.push(opc("Bono de suma fija por decreto para los trabajadores", "Llega rápido; las pymes protestan porque lo pagan ellas.", { ind: { tension: -1.5, inflacion: 0.2, imagen: 1 }, grp: { trabajadores: 0.1 }, act: { cgt: 5, industria: -4 } }));
      out.push(opc("Subir el piso de Ganancias para los salarios", "Más bolsillo sin que lo pague el empleador. Necesita ley; cuesta recaudación.", { ind: { deficit: 0.12, imagen: 1.5 }, grp: { trabajadores: 0.1, media: 0.06 }, act: { cgt: 4 } }));
      out.push(opc("Paritarias libres con pauta de inflación", "Que cada gremio negocie con referencia a la inflación esperada.", { ind: { tension: -1 }, act: { cgt: 3 } }));
      return out;
    } },
  { id: "laboral.reforma", grupo: "laboral", consulta: ["Trabajo", "Producción"], peso: 2, verbo: null,
    entendido: () => "una reforma laboral",
    explica: () => ["Cambiar indemnizaciones, período de prueba o convenios colectivos necesita ley. Un DNU es posible, pero la Justicia laboral suele frenarlo."],
    opciones: () => [opMedida("reformaLaboral", "ley", "Reforma laboral por proyecto de ley", "Período de prueba, fondo de cese y convenios por empresa."), opMedida("reformaLaboral", "dnu", "Reforma laboral por DNU", "Rige ya; los gremios van a la Justicia."), opc("Blanqueo laboral: perdón de deudas a quien registre empleados", "Más trabajo registrado sin tocar derechos. Bajo conflicto.", { ind: { desempleo: -0.1, deficit: 0.04 }, grp: { informales: 0.06, empresarios: 0.05 } }), aRedactor("Redactar mi propia reforma laboral", "La armás en el redactor.", "Quiero una ley de modernización laboral que cree un fondo de cese laboral")] },
  { id: "empleo.crear", grupo: "empleo", consulta: ["Trabajo", "Producción"], peso: 2, verbo: null,
    entendido: () => "crear empleo",
    explica: (E, H) => [`El desempleo es ${pctTxt(H.desempleo)}. El empleo crece con actividad: obra pública, crédito, menos costo laboral o exportaciones.`],
    opciones: () => [opc("Plan de obra pública con mano de obra local", "Empleo rápido en la construcción.", { ind: { desempleo: -0.3, crecimiento: 0.15 }, gob: 3 }, { fn: ["ajustarPartidaJG", "infra:10"], ver: { deficit: 1 } }), opc("Baja de cargas sociales para los nuevos empleos", "Contratar sale más barato por tres años. Menos recaudación.", { ind: { desempleo: -0.3, deficit: 0.1 }, grp: { empresarios: 0.08 }, act: { industria: 5 } }), opc("Programa de primer empleo para jóvenes", "El Estado paga parte del sueldo del primer año.", { ind: { desempleo: -0.2, deficit: 0.06 }, grp: { jovenes: 0.1 } }), opc("Convertir los planes sociales en empleo", "Los beneficiarios cobran el plan como parte de un sueldo en blanco.", { ind: { desempleo: -0.2, pobreza: -0.2 }, grp: { informales: 0.06 }, act: { movimientos: -3, industria: 3 } })] },
  { id: "paro.desactivar", grupo: "paro", consulta: ["Trabajo", "Interior"], peso: 2, verbo: null,
    entendido: () => "desactivar el conflicto sindical",
    explica: () => ["Un paro se desactiva negociando, dictando la conciliación obligatoria o aguantándolo con costo de imagen."],
    opciones: () => [opc("Dictar la conciliación obligatoria", "15 días de tregua obligatoria mientras se negocia.", { ind: { tension: -2 }, act: { cgt: -2 } }), opc("Mesa con la CGT: bono y compromiso de no despidos", "Se levanta el paro a cambio de concesiones.", { ind: { tension: -3, deficit: 0.08 }, act: { cgt: 6 } }), opc("Aguantar el paro y descontar el día", "Firmeza; si el paro es masivo, pierde el gobierno.", { ind: { tension: 2, imagen: -1 }, act: { cgt: -10 }, grp: { media: 0.04 } })] },

  // ===== SOCIAL =====
  { id: "social.auditar", grupo: "social", consulta: ["Desarrollo Social"], peso: 5,
    verbo: /\b(audit\w*|revis\w*|control\w*|recort\w*|elimin\w*|sac\w*|intermediar\w*|gerentes de la pobreza|punteros|curros?|transparent\w*)\b/,
    entendido: () => "ordenar y auditar los planes sociales",
    explica: (E, H) => [`La pobreza es ${pctTxt(H.pobreza, 0)}. Recortar sin red sube la tensión; auditar y sacar intermediarios ahorra sin dejar a nadie afuera.`],
    opciones: () => [opc("Pago directo sin intermediarios", "La plata va a la cuenta del beneficiario, sin pasar por organizaciones. Los movimientos sociales protestan.", { ind: { deficit: -0.05, legitimidad: 1, imagen: 1 }, act: { movimientos: -8 } }), opc("Auditoría de todos los planes con cruce de datos", "Se dan de baja los que no cumplen requisitos.", { ind: { deficit: -0.1, imagen: 1, tension: 1 }, act: { movimientos: -5 } }, { tags: ["ajuste"] }), opc("Convertir planes en empleo registrado", "Los beneficiarios cobran el plan como parte de un sueldo.", { ind: { desempleo: -0.2, pobreza: -0.2 }, act: { movimientos: -3, industria: 3 } })] },
  { id: "social.ayudar", grupo: "social", consulta: ["Desarrollo Social", "Economía"], peso: 2, verbo: null,
    entendido: E => /hambre|comedor|merendero|olla/.test(E.t) ? "que no haya hambre" : "reforzar la ayuda social y bajar la pobreza",
    explica: (E, H) => [`La pobreza es ${pctTxt(H.pobreza, 0)}. Lo más rápido es reforzar la AUH y la Tarjeta Alimentar: llegan directo y sin intermediarios.`],
    opciones: () => [opMedida("auh", "dnu", "Aumento de la Asignación Universal por Hijo", "La forma más directa de bajar la indigencia infantil."), opc("Refuerzo de la Tarjeta Alimentar", "Más plata para comprar alimentos.", { ind: { pobreza: -0.6, deficit: 0.1, tension: -1 }, grp: { informales: 0.1 } }), opc("Fondos a comedores y merenderos", "Rápido, a través de municipios e iglesias.", { ind: { pobreza: -0.3, deficit: 0.05, tension: -1 }, act: { iglesia: 3, movimientos: 3 } }), opc("Plan de empleo en barrios populares", "Trabajo en obras de urbanización.", { ind: { pobreza: -0.4, desempleo: -0.15, deficit: 0.1 }, grp: { informales: 0.08 } })] },

  // ===== TARIFAS Y ENERGÍA =====
  { id: "tarifas.segmentar", grupo: "tarifas", consulta: ["Energía", "Economía"], peso: 7, verbo: /\b(segment\w*|focaliz\w*|tarifa social|solo a (los )?que lo necesitan|por ingresos)\b/,
    entendido: () => "segmentar los subsidios a la energía por ingresos",
    explica: () => ["Hoy los subsidios llegan también a quienes podrían pagar. Segmentar ahorra sin golpear a los que menos tienen."],
    opciones: () => [opc("Quitar el subsidio a los hogares de ingresos altos", "El 30% de mayores ingresos paga la tarifa plena.", { ind: { deficit: -0.2, imagen: -0.5 }, grp: { media: -0.06 }, act: { fmi: 3 } }), opc("Tarifa social ampliada para jubilados y AUH", "Protege a los vulnerables antes de actualizar.", { ind: { deficit: 0.05, pobreza: -0.1 }, grp: { jubilados: 0.06, informales: 0.06 } }), opc("Subsidio solo al consumo básico", "Lo que se consume por encima del básico se paga entero.", { ind: { deficit: -0.15 }, grp: { media: -0.04 } })] },
  { id: "tarifas.subir", grupo: "tarifas", consulta: ["Energía", "Economía"], peso: 5, verbo: /\b(sub\w*|actualiz\w*|aument\w*|sinceri\w*|(quit\w*|sac\w*|baj\w*|recort\w*|elimin\w*|achic\w*) (los |el )?subsidio\w*|que paguen lo que cuesta)\b/,
    entendido: () => "actualizar las tarifas y bajar los subsidios",
    explica: () => ["Los subsidios a la energía son uno de los gastos más grandes. Bajarlos ordena las cuentas, pero sube la inflación unos meses y golpea a la clase media."],
    opciones: () => [opc("Actualización de golpe con tarifa social", "Ahorro grande; protegidos los que menos tienen.", { ind: { deficit: -0.45, inflacion: 0.5, imagen: -2.5, tension: 2.5 }, act: { fmi: 6, mercados: 4 } }, { tags: ["ajuste"] }), opc("Actualización gradual: un aumento por mes durante un año", "Menos golpe; el ahorro llega de a poco.", { ind: { deficit: -0.2, inflacion: 0.2, imagen: -1 }, dif: [{ en: 3, texto: "Se completa la actualización de tarifas: baja el gasto en subsidios.", ind: { deficit: -0.2 } }] }, { tags: ["ajuste"] }), opc("Segmentar: tarifa plena para los de más ingresos", "Ahorro con menos costo social.", { ind: { deficit: -0.2, imagen: -0.5 }, grp: { media: -0.06 } })] },
  { id: "tarifas.bajar", grupo: "tarifas", consulta: ["Energía", "Economía"], peso: 4, verbo: /\b(baj\w*|reduc\w*|congel\w*|abarat\w*|que no suban|fren\w*)\b/,
    entendido: () => "bajar o congelar las tarifas",
    explica: () => ["Bajar tarifas alivia a las familias y baja la inflación, pero lo paga el Tesoro con más subsidios."],
    opciones: () => [opc("Congelar las tarifas seis meses", "Alivio inmediato; sube el gasto en subsidios.", { ind: { deficit: 0.3, inflacion: -0.3, imagen: 2 }, grp: { media: 0.08 }, act: { fmi: -5 } }), opc("Bajar el IVA de las facturas de luz y gas", "Necesita ley. Baja la tarifa sin subsidiar a las empresas.", { ind: { deficit: 0.15, inflacion: -0.15, imagen: 1 } }), opc("Tarifa social ampliada", "Solo para los que más lo necesitan.", { ind: { deficit: 0.08, pobreza: -0.15 }, grp: { jubilados: 0.06, informales: 0.06 } })] },
  { id: "energia.invertir", grupo: "energia", consulta: ["Energía", "Economía"], peso: 2, verbo: null,
    entendido: E => /cortes de luz|apagon/.test(E.t) ? "terminar con los cortes de luz" : "impulsar la energía y los recursos naturales",
    explica: () => ["La energía puede ser la mayor fuente de dólares del país: Vaca Muerta, el litio y el cobre necesitan inversión, rutas y gasoductos."],
    opciones: () => [opc("Régimen de incentivo a las grandes inversiones", "Estabilidad fiscal y cambiaria por 30 años para proyectos grandes. Necesita ley.", { ind: { crecimiento: 0.25, reservas: 600 }, act: { industria: 4, mercados: 5 }, dif: [{ en: 4, texto: "Llegan las primeras grandes inversiones en energía y minería.", ind: { reservas: 1500, crecimiento: 0.2 } }] }), opc("Licitar un gasoducto nuevo", "Más gas para la industria y para exportar.", { ind: { desempleo: -0.1, crecimiento: 0.1 }, gob: 3 }, { fn: ["ajustarPartidaJG", "infra:5"], ver: { deficit: 1 } }), opc("Acuerdo con fondos del Golfo para una planta de GNL", "Inversión extranjera en gas licuado.", { ind: { reservas: 800, crecimiento: 0.15 }, pais: { golfo: 5 } })] },

  // ===== SEGURIDAD =====
  { id: "penal.endurecer", grupo: "penal", consulta: ["Justicia", "Seguridad"], peso: 2, verbo: null,
    entendido: E => /imputabilidad/.test(E.t) ? "bajar la edad de imputabilidad" : "endurecer las penas",
    explica: () => ["Las penas y la edad de imputabilidad están en el Código Penal: solo se cambian por ley del Congreso. Un DNU no puede tocar materia penal (art. 99 inc. 3)."],
    opciones: E => [aRedactor(/imputabilidad/.test(E.t) ? "Redactar el proyecto para bajar la edad de imputabilidad" : "Redactar el proyecto para endurecer las penas", "Te llevo al redactor con tu pedido escrito: vas a ver la chance en el Congreso y el riesgo judicial.", E.original), opMedida("codigoPenal", "ley", "Mandar la reforma integral del Código Penal", "Penas más duras para los delitos violentos."), opc("Más fuerzas federales en las zonas calientes mientras tanto", "Resultados en semanas.", { ind: { inseguridad: -2, deficit: 0.1, imagen: 1 }, act: { fuerzas: 4 } })] },
  { id: "protesta.ordenar", grupo: "protesta", consulta: ["Seguridad", "Interior"], peso: 2, verbo: null,
    entendido: () => "ordenar la protesta y los cortes",
    explica: (E, H) => [`La tensión social está en ${Math.round(H.tension)}/100. Despejar a la fuerza calma a la clase media pero puede escalar; dialogar baja la tensión pero cuesta plata.`],
    opciones: () => [opc("Protocolo antipiquetes", "Las fuerzas federales despejan los cortes. Puede haber choques.", { ind: { tension: 2, legitimidad: -1.5 }, act: { fuerzas: 4, movimientos: -8 }, grp: { media: 0.08 } }), opc("Mesa de diálogo con las organizaciones", "Compromisos a cambio de levantar los cortes.", { ind: { tension: -3, deficit: 0.06 }, act: { movimientos: 5 } }), opc("Quitar el plan a quien corte la calle", "Desalienta los cortes; los movimientos lo denuncian.", { ind: { tension: 1, imagen: 1 }, act: { movimientos: -10 }, grp: { media: 0.06 } })] },
  { id: "seguridad.bajar", grupo: "inseguridad", consulta: ["Seguridad", "Justicia"], peso: 2, verbo: null,
    entendido: E => `bajar la inseguridad${/narco|droga|bunker/.test(E.t) ? " y el narcotráfico" : ""}`,
    explica: E => [E.prov ? `La policía de ${E.prov.nombre} depende del gobernador: la Nación puede mandar fuerzas federales y plata, no darle órdenes.` : "La seguridad en las calles es sobre todo de las policías provinciales; la Nación tiene las fuerzas federales y el combate al narcotráfico."],
    opciones: E => [opc(`Desembarco de fuerzas federales${E.prov ? " en " + E.prov.nombre : ""}`, "Gendarmería y Prefectura saturan las zonas calientes.", { ind: { inseguridad: -2, deficit: 0.08, imagen: 1 }, act: { fuerzas: 4 } }), opMedida("planSeguridad", "decreto", "Plan federal de seguridad", "Coordinación con las provincias, cámaras y patrulleros."), opc("Cámaras, reconocimiento facial y centro de monitoreo", "Tecnología para prevenir y esclarecer.", { ind: { inseguridad: -1, legitimidad: -0.3 } }, { fn: ["ajustarPartidaJG", "seguridad:5"], ver: { deficit: 1 } }), opc("Golpe a las finanzas del narcotráfico", "Lavado de dinero y decomiso de bienes: lento pero de fondo.", { ind: { inseguridad: -1.2, legitimidad: 1 }, act: { fuerzas: 2 } })] },

  // ===== SALUD Y EDUCACIÓN =====
  { id: "medicamentos.bajar", grupo: "medicamentos", consulta: ["Salud", "Producción"], peso: 2, verbo: null,
    entendido: () => "bajar el precio de los medicamentos",
    explica: () => ["Los medicamentos pesan mucho en el gasto de los jubilados. Se abaratan con genéricos, compras centralizadas o importación."],
    opciones: () => [opc("Receta por nombre genérico obligatoria", "El médico receta la droga, no la marca: el paciente elige la más barata.", { ind: { inflacion: -0.05, imagen: 1 }, grp: { jubilados: 0.06 }, act: { industria: -4 } }), opc("Compras centralizadas del Estado para la obra social de jubilados y los hospitales", "Más poder de negociación con los laboratorios.", { ind: { deficit: -0.04, imagen: 0.5 }, grp: { jubilados: 0.05 }, act: { industria: -3 } }), opc("Abrir la importación de medicamentos aprobados afuera", "Competencia para los laboratorios locales.", { ind: { inflacion: -0.05 }, grp: { jubilados: 0.05 }, act: { industria: -5 } })] },
  { id: "universidad.recortar", grupo: "universidad", consulta: ["Educación", "Economía"], peso: 4, verbo: /\b(baj\w*|recort\w*|audit\w*|arancel\w*|cobrar|achic\w*|ajust\w*)\b/,
    entendido: () => "revisar el gasto universitario",
    explica: () => ["Las universidades nacionales dependen del presupuesto nacional y son autónomas (art. 75 inc. 19): se las puede auditar y financiar, no intervenir."],
    opciones: () => [opc("Auditar las universidades", "Control de matrícula y gastos. Choque con rectores y estudiantes.", { ind: { deficit: -0.03, tension: 1.5 }, grp: { jovenes: -0.06 } }), aRedactor("Arancelar a los estudiantes extranjeros no residentes", "Necesita ley; lo armás en el redactor.", "Quiero una ley que arancele la universidad para los estudiantes extranjeros no residentes"), opc("Recortar la partida de educación 10%", "Ahorro; marcha federal universitaria.", { ind: { tension: 3, imagen: -2 }, grp: { jovenes: -0.12 } }, { fn: ["ajustarPartidaJG", "educacion:-10"], ver: { deficit: -1 }, tags: ["ajuste"] })] },
  { id: "universidad.financiar", grupo: "universidad", consulta: ["Educación", "Economía"], peso: 2, verbo: null,
    entendido: () => "financiar las universidades",
    explica: () => ["Las universidades nacionales dependen del presupuesto nacional. Los aumentos pasan por la partida de educación o por una ley de financiamiento."],
    opciones: () => [opMedida("universidades", "ley", "Ley de financiamiento universitario", "Actualiza los fondos de las universidades por inflación."), opc("Subir 10% la partida de educación", "Más fondos para universidades y escuelas.", { grp: { jovenes: 0.08, estatales: 0.05 } }, { fn: ["ajustarPartidaJG", "educacion:10"], ver: { deficit: 1 } }), opc("Becas para estudiantes de carreras estratégicas", "Ingeniería, enfermería, programación.", { ind: { deficit: 0.03 }, grp: { jovenes: 0.08 } })] },

  // ===== COMERCIO E INVERSIONES =====
  { id: "comercio.acuerdo", grupo: "comercio", consulta: ["Cancillería", "Producción"], peso: 6, verbo: /\b(acuerdo comercial|tratado|libre comercio|firm\w*|acord\w*|negoci\w*)\b/,
    entendido: E => `un acuerdo comercial${E.paises.length ? " con " + listaY(E.paises.map(nombrePais)) : ""}`,
    explica: () => ["Los tratados los negocia y firma el Ejecutivo, pero los aprueba el Congreso (art. 75 inc. 22). Hace falta buena relación con el otro país."],
    opciones: E => { const p = E.paises[0]; const out = []; if (p) out.push(opc(`Viaje oficial a ${nombrePais(p)} para destrabar el acuerdo`, "Reuniones con el jefe de Estado y empresarios. Mejora la relación.", {}, { fn: palanca("visitaOficial", p), ver: { imagen: 1 } })); out.push(opc("Avanzar con el acuerdo Mercosur–Unión Europea", "Baja aranceles agrícolas e industriales. El campo gana; parte de la industria pierde.", { ind: { crecimiento: 0.2, reservas: 300 }, act: { campo: 5, industria: -4 }, pais: { union: 4 } })); out.push(opc("Acuerdos sectoriales rápidos (carne, litio, servicios)", "Menos ambicioso, pero sin pasar por el Congreso.", { ind: { reservas: 300, crecimiento: 0.08 }, act: { campo: 2 } })); return out; } },
  { id: "comercio.proteger", grupo: "comercio", consulta: ["Producción"], peso: 5, verbo: /\b(proteg\w*|cerr\w*|fren\w*|sub\w* (los )?aranceles|restring\w*|cuidar la industria|defender la industria|licencias)\b/,
    entendido: () => "proteger la industria de las importaciones",
    explica: () => ["Proteger cuida empleo industrial, pero encarece productos y puede traer represalias de los socios."],
    opciones: () => [opc("Subir aranceles a productos terminados", "Protege a la industria; suben precios.", { ind: { inflacion: 0.15, desempleo: -0.1 }, act: { industria: 6 }, grp: { media: -0.04 } }), opc("Licencias de importación para sectores sensibles", "Textiles, calzado, electrónica.", { ind: { reservas: 300, inflacion: 0.1 }, act: { industria: 5 } }), opc("Compre nacional en las compras del Estado", "El Estado prioriza proveedores locales.", { ind: { desempleo: -0.05 }, act: { industria: 4 } })] },
  { id: "comercio.abrir", grupo: "comercio", consulta: ["Producción", "Cancillería"], peso: 4, verbo: /\b(abr\w*|liber\w*|baj\w* (los )?aranceles|facilit\w*|elimin\w* (las )?trabas|apertura)\b/,
    entendido: () => "abrir la importación",
    explica: () => ["Abrir baja precios y da acceso a insumos, pero la industria local pierde mercado y empleo."],
    opciones: () => [opc("Bajar aranceles a insumos y bienes de capital", "Abarata producir; la industria mano de obra intensiva pierde.", { ind: { inflacion: -0.15, crecimiento: 0.1, reservas: -200 }, act: { industria: -2 } }), opc("Apertura general de importaciones", "Más competencia y precios más bajos.", { ind: { inflacion: -0.35, reservas: -400, desempleo: 0.1 }, act: { industria: -6 }, grp: { media: 0.06 } }), opc("Eliminar licencias y trámites de importación", "Menos burocracia.", { ind: { crecimiento: 0.08, inflacion: -0.1 }, act: { industria: -2, mercados: 3 } })] },
  { id: "comercio.exportar", grupo: "comercio", consulta: ["Producción", "Cancillería"], peso: 4, verbo: /\b(export\w*|vender (al|afuera)|mercados externos|abrir mercados)\b/,
    entendido: () => "aumentar las exportaciones",
    explica: () => ["Exportar más es la forma más sana de juntar dólares."],
    opciones: () => [opc("Bajar retenciones a las exportaciones industriales", "Más competitividad para la industria que vende afuera.", { ind: { deficit: 0.05, reservas: 400, crecimiento: 0.1 }, act: { industria: 4 } }), opc("Misiones comerciales con empresas a Asia y Europa", "Abrir mercados para carne, alimentos y servicios.", { ind: { reservas: 300, crecimiento: 0.05 }, act: { industria: 2, campo: 2 } }), opc("Bajar 5 puntos las retenciones al agro", "El campo vende más.", {}, { fn: palanca("retenciones", -5), ver: { reservas: 1, deficit: 1 } })] },
  { id: "inversiones.atraer", grupo: "inversiones", consulta: ["Economía", "Cancillería"], peso: 2, verbo: null,
    entendido: E => `atraer inversiones${E.paises.length ? " de " + listaY(E.paises.map(nombrePais)) : ""}`,
    explica: (E, H) => [`Las inversiones llegan con reglas estables, acceso a los dólares y un riesgo país bajo (hoy ${Math.round(H.riesgo)}).`],
    opciones: E => { const p = E.paises[0]; const out = [opc("Régimen de incentivo a las grandes inversiones (por ley)", "Estabilidad fiscal y cambiaria por 30 años.", { ind: { crecimiento: 0.2, reservas: 500 }, act: { mercados: 5, industria: 3 }, dif: [{ en: 4, texto: "Se anuncian las primeras inversiones bajo el nuevo régimen.", ind: { reservas: 1200, crecimiento: 0.2 } }] }), opc("Liberar el giro de dividendos de las empresas", "Las que ya están reinvierten si pueden sacar sus ganancias.", { ind: { reservas: -400, crecimiento: 0.15 }, act: { mercados: 6, industria: 4 } })]; if (p) out.unshift(opc(`Viaje oficial a ${nombrePais(p)} con una agenda de inversiones`, "Reuniones con empresas y fondos de inversión.", {}, { fn: palanca("visitaOficial", p), ver: { imagen: 1 } })); return out; } },
  { id: "privatizar.sanear", grupo: "privatizar", consulta: ["Economía"], peso: 5, verbo: /\b(sane\w*|que no pierdan|sin privatizar|mejorar la gestion|profesionaliz\w*)\b/,
    entendido: () => "sanear las empresas públicas sin venderlas",
    explica: () => ["Las empresas públicas con pérdida se financian con el Tesoro. Se pueden ordenar con gestión profesional y metas."],
    opciones: () => [opc("Directorios profesionales con metas de gestión", "Concurso para los gerentes y metas públicas.", { ind: { deficit: -0.06, legitimidad: 1 } }), opc("Cortar las transferencias del Tesoro en dos años", "Que se financien con lo que facturan.", { ind: { deficit: -0.15, tension: 1 }, act: { cgt: -4 } }, { tags: ["ajuste"] })] },
  { id: "privatizar.estatizar", grupo: "privatizar", consulta: ["Economía", "Jefatura de Gabinete"], peso: 6, verbo: /\b(estatiz\w*|nacionaliz\w*|expropi\w*|recuperar para el estado)\b/,
    entendido: E => `estatizar ${/petrol|ypf/.test(E.t) ? "la petrolera" : /tren/.test(E.t) ? "los trenes" : /aerol|avion/.test(E.t) ? "la aerolínea" : "una empresa"}`,
    explica: () => ["Expropiar exige una ley del Congreso que declare la utilidad pública y pagar una indemnización justa (art. 17 de la Constitución).", "Los mercados lo leen como un riesgo para la propiedad: suben el riesgo país y el juicio de los accionistas."],
    opciones: () => [aRedactor("Ley de expropiación con utilidad pública e indemnización", "Va al Congreso. Es el único camino constitucional.", "ley que declare de utilidad publica y sujeta a expropiacion la empresa con indemnizacion previa"), opc("Comprar acciones en el mercado hasta tener el control", "Más caro y lento, sin juicio.", { ind: { reservas: -900, deficit: 0.15 }, act: { mercados: -4 } }), opc("Ponerle metas y control estatal sin expropiar", "Regulación y un director por el Estado.", { ind: { imagen: 1 }, act: { mercados: -2, industria: -2 } })] },
  { id: "privatizar.vender", grupo: "privatizar", consulta: ["Economía", "Jefatura de Gabinete"], peso: 4, verbo: /\b(privatiz\w*|vend\w*|concesion\w*|licit\w*)\b/,
    entendido: () => "privatizar empresas públicas",
    explica: () => ["Privatizar una empresa pública necesita una ley del Congreso que la declare sujeta a privatización. Entran dólares y baja el gasto; los gremios y parte de la sociedad se oponen."],
    opciones: () => [opMedida("privatizar", "ley", "Proyecto de ley de privatizaciones", "Lista de empresas a vender o concesionar."), opc("Concesionar la gestión sin vender la propiedad", "Los privados operan y pagan un canon. Menos resistencia.", { ind: { deficit: -0.08, reservas: 300 }, act: { mercados: 4, cgt: -4 } }), opc("Sanearlas primero para venderlas mejor", "Un año de ajuste interno para que valgan más.", { ind: { deficit: -0.06, tension: 1 }, grp: { estatales: -0.06 } })] },

  // ===== POLÍTICA =====
  { id: "congreso.votos", grupo: "congreso", consulta: ["Interior", "Jefatura de Gabinete"], peso: 2, verbo: null,
    entendido: () => "conseguir los votos en el Congreso",
    explica: () => ["Los votos se consiguen negociando con los bloques y, sobre todo, con los gobernadores que mandan sobre sus legisladores."],
    opciones: () => [opc("Negociar con los gobernadores: obras a cambio de votos", "Fondos para sus provincias; sus legisladores acompañan.", { ind: { deficit: 0.12 }, gob: 8 }), opc("Convocar a sesiones extraordinarias con temario propio", "Fijás la agenda y obligás a votar a la vista de todos.", { ind: { legitimidad: 0.5, imagen: 0.5 } }), opc("Ofrecer cargos en organismos a los bloques dialoguistas", "Funciona; si se filtra, es un escándalo.", { ind: { legitimidad: -0.5 }, gob: 3, riesgo: 1 })] },
  { id: "gobernadores.alinear", grupo: "gobernadores", consulta: ["Interior", "Economía"], peso: 2, verbo: null,
    entendido: () => "mejorar la relación con los gobernadores",
    explica: () => ["Los gobernadores manejan a sus legisladores. Se los gana con fondos, obras y respeto por sus decisiones."],
    opciones: () => [opc("Aportes del Tesoro a las provincias", "Plata discrecional: apoyo rápido.", { ind: { deficit: 0.1 }, gob: 8, riesgo: 1 }), opc("Pacto fiscal: más coparticipación a cambio de bajar Ingresos Brutos", "Acuerdo de fondo con todos los gobernadores.", { ind: { deficit: 0.1, crecimiento: 0.05 }, gob: 6 }), opc("Plan de obras federales repartido por provincia", "Obras con cartel y foto con el gobernador.", { ind: { desempleo: -0.1 }, gob: 5 }, { fn: ["ajustarPartidaJG", "infra:5"], ver: { deficit: 1 } })] },
];
const INTENCION_POR_ID = {};
for (const I of INTENCIONES) INTENCION_POR_ID[I.id] = I;
