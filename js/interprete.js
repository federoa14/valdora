// =============================================================
//  VALDORA - Intérprete de órdenes en lenguaje libre
//  El presidente le escribe al Jefe de Gabinete como le hablaría:
//  "subí 20% la plata para hospitales en Salta antes de las
//  elecciones", "bajá los subsidios a la luz de a poco", "investigá
//  la obra pública". El intérprete separa la orden en partes:
//    · área (salud, energía, vivienda, corrupción, campo...)
//    · acción (aumentar, recortar, controlar, negociar, privatizar...)
//    · magnitud (un poco, a fondo, 20%, duplicar)
//    · plazo (ya, de a poco, antes de las elecciones)
//    · destinatarios (jubilados, pymes, docentes...) y provincia
//  y con eso arma propuestas cuyos efectos salen de esas partes.
//  Si no entiende, el Jefe de Gabinete pregunta en vez de rechazar.
// =============================================================

function normOrden(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[¿?¡!.,;:()"«»]/g, " ").replace(/\s+/g, " ").trim(); }

// tipo: "sector" (más plata = más servicio) o "problema" (cualquier verbo significa combatirlo)
// mas / menos / control / contra: efectos con magnitud 1 · costo: déficit por magnitud 1 si se paga con el Tesoro
// presu: partida del presupuesto que se mueve · jg: objetivo del catálogo clásico (jefatura.js)
const AREAS_ORDEN = [
  { id: "corrupcion", frase: "combatir la corrupción", mods: "institucional", nombre: "la corrupción", tipo: "problema", re: /corrupc|coima|sobreprecio|transparen|enriquecimiento|lavado|retorno|licitacion trucha|cometa/, consulta: ["Justicia", "Jefatura de Gabinete"],
    contra: { ind: { legitimidad: 2.5, imagen: 1 }, grp: { media: 0.1 }, act: { prensa: 3, industria: -2 } }, actores: ["prensa", "corte"] },
  { id: "narco", frase: "combatir el narcotráfico", mods: "controlar", nombre: "el narcotráfico", tipo: "problema", jg: "inseguridad", re: /narco|droga|cocain|marihuan|cartel|bunker|hidrovia/, consulta: ["Seguridad", "Justicia"],
    contra: { ind: { inseguridad: -2.5, imagen: 1 }, act: { fuerzas: 4 } }, actores: ["fuerzas"] },
  { id: "mar", frase: "controlar el mar y la pesca ilegal", mods: "controlar", nombre: "el control del mar y la pesca", tipo: "problema", jg: "mar", re: /pesca|pesquer|\bmar\b|maritim|barco|buque|milla|prefectura|calamar|merluza/, consulta: ["Defensa", "Seguridad", "Cancillería"],
    contra: { ind: { reservas: 250, imagen: 1 }, act: { fuerzas: 4 } }, actores: ["fuerzas"] },
  { id: "contrabando", frase: "frenar el contrabando", mods: "controlar", nombre: "el contrabando", tipo: "problema", jg: "contrabando", re: /contraband|aduana|frontera|bagayer|paso fronterizo/, consulta: ["Seguridad", "Economía"],
    contra: { ind: { deficit: -0.08, inseguridad: -1 }, act: { fuerzas: 3 }, grp: { informales: -0.05 } }, actores: ["fuerzas"] },
  { id: "evasion", frase: "combatir la evasión", mods: "controlar", nombre: "la evasión", tipo: "problema", jg: "evasion", re: /evasi|evasor|multa|fiscaliz|contribuyente|cobrar lo que deben|en negro|blanque/, consulta: ["Economía", "Justicia"],
    contra: { ind: { deficit: -0.25, imagen: 0.5 }, act: { industria: -4 }, grp: { media: 0.04, empresarios: -0.08 } }, actores: ["industria"] },
  { id: "impuestos", nombre: "los impuestos", tipo: "precio", re: /impuest|\biva\b|ganancias|tributo|alicuota|ingresos brutos|bienes personales|cheque/, consulta: ["Economía"],
    mas: { ind: { deficit: -0.3, crecimiento: -0.1 }, grp: { media: -0.08, empresarios: -0.08 }, act: { industria: -3 }, fn: ["moverImpuestos", 2] },
    menos: { ind: { deficit: 0.3, crecimiento: 0.12 }, grp: { media: 0.08, empresarios: 0.08 }, act: { industria: 3 }, fn: ["moverImpuestos", -2] }, actores: ["industria", "mercados"] },
  { id: "tarifas", nombre: "las tarifas de luz y gas", tipo: "precio", re: /tarifa|subsidios? (a|de) la (luz|energia)|subsidios? (al|del) gas|subsidios energ|boleta de (luz|gas)|precio de la (luz|nafta)|nafta|combustib/, consulta: ["Economía", "Energía"],
    mas: { ind: { deficit: -0.45, inflacion: 0.5, imagen: -2.5, tension: 2.5 }, grp: { media: -0.12 }, act: { fmi: 6, mercados: 4 } },
    menos: { ind: { deficit: 0.4, inflacion: -0.3, imagen: 2 }, grp: { media: 0.1, informales: 0.05 }, act: { fmi: -5 } }, actores: ["fmi"] },
  { id: "retenciones", nombre: "las retenciones al campo", tipo: "precio", re: /retencion|derechos de exportacion/, consulta: ["Economía", "Agricultura"],
    mas: { ind: { deficit: -0.35, crecimiento: -0.15 }, grp: { campo: -0.2 }, act: { campo: -14 }, gob: -3 },
    menos: { ind: { deficit: 0.3, reservas: 900, crecimiento: 0.2 }, grp: { campo: 0.15 }, act: { campo: 12 } }, actores: ["campo"] },
  { id: "inflacion", frase: "bajar la inflación", mods: "economia", nombre: "la inflación", tipo: "problema", jg: "inflacion", re: /inflaci|precios?\b|carestia|changuito|gondola|remarc|canasta|\bpan\b|\bleche\b|alimentos|costo de vida/, consulta: ["Economía", "Producción"],
    contra: { ind: { inflacion: -0.7, crecimiento: -0.1 }, act: { industria: -2 } }, actores: ["industria", "mercados"] },
  { id: "deficit", frase: "bajar el déficit", mods: "economia", nombre: "el déficit", tipo: "problema", jg: "deficit", re: /deficit|gasto publico|ajust|equilibr|motosierra|achicar el estado|cuentas publicas/, consulta: ["Economía", "Jefatura de Gabinete"],
    contra: { ind: { deficit: -0.4, crecimiento: -0.1, tension: 1 }, act: { mercados: 4, fmi: 4 }, grp: { estatales: -0.06 } }, actores: ["fmi", "mercados"] },
  { id: "reservas", frase: "juntar reservas", mods: "economia", nombre: "las reservas", tipo: "problema", jg: "reservas", re: /reserva|dolar|divisa|banco central|tipo de cambio|cambiari|devalu|corrida|prestamo|credito externo|swap/, consulta: ["Economía", "Cancillería"],
    contra: { ind: { reservas: 1500, inflacion: 0.2 }, act: { mercados: 3 } }, actores: ["mercados"] },
  { id: "deuda", frase: "ordenar la deuda", mods: "economia", nombre: "la deuda", tipo: "problema", re: /deuda|bonos de deuda|emitir bonos|acreedor|fondo monetario|\bfmi\b|default|refinanc|bonistas/, consulta: ["Economía", "Cancillería"],
    contra: { ind: { deuda: -1.2, reservas: 400 }, act: { fmi: 4, mercados: 4 } }, actores: ["fmi", "mercados"] },
  { id: "empleo", frase: "crear empleo", mods: "economia", nombre: "el desempleo", tipo: "problema", jg: "empleo", re: /empleo|desemple|desocup|trabajo|puestos|changa|laboral/, consulta: ["Trabajo", "Producción"],
    contra: { ind: { desempleo: -0.5, deficit: 0.1 }, act: { cgt: 3, industria: 3 } }, actores: ["cgt", "industria"] },
  { id: "salarios", fraseMas: "mejorar los salarios", nombre: "los salarios", tipo: "sector", re: /salari|sueldo|paritaria|\bbono\b|aguinaldo|poder adquisitivo|gremio|sindicat/, consulta: ["Trabajo", "Economía"],
    mas: { ind: { tension: -2, inflacion: 0.25, imagen: 1 }, grp: { trabajadores: 0.1, estatales: 0.06 }, act: { cgt: 6, industria: -3 } }, costo: 0.15,
    menos: { ind: { tension: 3, inflacion: -0.2 }, grp: { trabajadores: -0.12, estatales: -0.1 }, act: { cgt: -8 } }, actores: ["cgt"] },
  { id: "jubilados", fraseMas: "subir las jubilaciones", nombre: "las jubilaciones", tipo: "sector", re: /jubila|pension|haberes|previsi|seguridad social|movilidad/, consulta: ["Trabajo", "Economía"],
    mas: { ind: { tension: -1.5, imagen: 1.5 }, grp: { jubilados: 0.2 } }, costo: 0.3,
    menos: { ind: { tension: 3, imagen: -2 }, grp: { jubilados: -0.25 }, act: { iglesia: -4 } }, actores: ["iglesia"] },
  { id: "pobreza", frase: "bajar la pobreza", mods: "economia", nombre: "la pobreza", tipo: "problema", jg: "pobreza", re: /pobre|hambre|comedor|indigen|plan social|planes|asistencia|alimentar|olla/, consulta: ["Desarrollo Social", "Economía"], presu: "social",
    contra: { ind: { pobreza: -0.8, deficit: 0.15 }, grp: { informales: 0.1 }, act: { movimientos: 4, iglesia: 3 } }, actores: ["movimientos", "iglesia"] },
  { id: "inseguridad", frase: "bajar la inseguridad", mods: "controlar", nombre: "la inseguridad", tipo: "problema", jg: "inseguridad", re: /insegur|delito|robo|crimen|delincuen|asalto|motochorro|homicid|secuestr/, consulta: ["Seguridad", "Justicia"],
    contra: { ind: { inseguridad: -2.5, imagen: 1 }, act: { fuerzas: 3 } }, actores: ["fuerzas"] },
  { id: "seguridad", fraseMas: "reforzar las fuerzas de seguridad", nombre: "las fuerzas de seguridad", tipo: "sector", re: /\bseguridad|polic|gendarm|fuerzas federales|patrullero|comisaria|camaras/, consulta: ["Seguridad"], presu: "seguridad",
    mas: { ind: { inseguridad: -2, imagen: 1 }, act: { fuerzas: 4 } }, menos: { ind: { inseguridad: 2 }, act: { fuerzas: -6 } },
    control: { ind: { inseguridad: -1.2, legitimidad: 1 }, act: { fuerzas: -2 } }, actores: ["fuerzas"] },
  { id: "tension", frase: "calmar la calle", mods: "social", nombre: "la calle", tipo: "problema", jg: "tension", re: /tension|protesta|piquete|corte de (calle|ruta)|cortes|marcha|\bparo|conflicto social|estallido|saqueo|\bcalle\b|calm/, consulta: ["Interior", "Seguridad", "Desarrollo Social"],
    contra: { ind: { tension: -4 }, act: { movimientos: 3, cgt: 3 } }, actores: ["movimientos", "cgt"] },
  { id: "salud", nombre: "la salud pública", tipo: "sector", jg: "salud", re: /salud|hospital|remedio|medicament|medico|enfermer|vacun|guardia|prepaga|sanitari/, consulta: ["Salud"], presu: "salud",
    mas: { ind: { imagen: 1.5, tension: -1 }, grp: { jubilados: 0.08, informales: 0.05 } }, menos: { ind: { imagen: -2, tension: 1.5 }, grp: { jubilados: -0.1, informales: -0.05 } },
    control: { ind: { inflacion: -0.08, imagen: 1 }, act: { industria: -3 }, grp: { jubilados: 0.05 } }, actores: ["cgt"] },
  { id: "educacion", nombre: "la educación", tipo: "sector", jg: "educacion", re: /educa|escuela|docente|maestr|universi|alumno|colegio|aula|alfabetiz/, consulta: ["Educación"], presu: "educacion",
    mas: { ind: { imagen: 1, tension: -1 }, grp: { jovenes: 0.08, estatales: 0.06, media: 0.04 } }, menos: { ind: { imagen: -1.5, tension: 2 }, grp: { jovenes: -0.1, estatales: -0.08 } },
    control: { ind: { legitimidad: 1 }, grp: { media: 0.06, estatales: -0.05 } }, actores: ["cgt"] },
  { id: "vivienda", fraseMas: "construir más viviendas", nombre: "la vivienda", tipo: "sector", re: /vivienda|casas|alquiler|hipotec|lote|barrio popular|villa|asentamiento|techo/, consulta: ["Obras Públicas", "Desarrollo Social"], presu: "infra",
    mas: { ind: { desempleo: -0.2, pobreza: -0.25, imagen: 1 }, grp: { jovenes: 0.08, informales: 0.06 }, act: { cgt: 2 } }, menos: { ind: { desempleo: 0.15, imagen: -1 }, grp: { jovenes: -0.06 } },
    control: { ind: { inflacion: -0.05 }, grp: { jovenes: 0.06, media: -0.04 } }, actores: ["cgt"] },
  { id: "infra", fraseMas: "más obra pública", nombre: "la obra pública", tipo: "sector", re: /obra|ruta|autopista|puente|cloaca|agua potable|represa|infraestructura|pavimento|asfalto|gasoducto/, consulta: ["Obras Públicas", "Economía"], presu: "infra",
    mas: { ind: { desempleo: -0.3, crecimiento: 0.2, imagen: 1 }, gob: 4, act: { cgt: 2 } }, menos: { ind: { desempleo: 0.25, crecimiento: -0.15 }, gob: -6 },
    control: { ind: { legitimidad: 1.5, crecimiento: -0.05 }, act: { industria: -3 }, gob: -2 }, actores: ["cgt", "industria"] },
  { id: "transporte", nombre: "el transporte", tipo: "sector", re: /tren|colectivo|subte|transporte|boleto|aerolinea|vuelo|ferrocarril|micro/, consulta: ["Transporte", "Economía"], presu: "infra",
    mas: { ind: { imagen: 1, inflacion: -0.05 }, grp: { trabajadores: 0.06, informales: 0.05 } }, menos: { ind: { imagen: -1.5, tension: 1.5, inflacion: 0.1 }, grp: { trabajadores: -0.06 } },
    control: { ind: { legitimidad: 0.5 }, act: { cgt: -2 } }, actores: ["cgt"] },
  { id: "energia", nombre: "la energía", tipo: "sector", re: /energi|petrol|electric|apagon|corte de luz|\bgas\b|\bluz\b|litio|vaca muerta|renovable|nuclear|hidrocarbur/, consulta: ["Energía", "Economía"],
    mas: { ind: { crecimiento: 0.2, reservas: 400, imagen: 0.5 }, act: { industria: 3 }, gob: 3 }, costo: 0.12, menos: { ind: { crecimiento: -0.1 }, act: { industria: -3 } },
    control: { ind: { inflacion: -0.1 }, act: { industria: -4, mercados: -2 } }, actores: ["industria", "mercados"] },
  { id: "campo", fraseMas: "apoyar al campo", nombre: "el campo", tipo: "sector", re: /campo|agro|soja|cosecha|ganad|trigo|maiz|chacarer|productores rurales|sequia|tambo/, consulta: ["Agricultura", "Economía"], presu: "produccion",
    mas: { ind: { reservas: 600, crecimiento: 0.15 }, grp: { campo: 0.12 }, act: { campo: 8 } }, menos: { ind: { reservas: -300 }, grp: { campo: -0.12 }, act: { campo: -10 } },
    control: { ind: { inflacion: -0.1 }, grp: { campo: -0.1 }, act: { campo: -8 } }, actores: ["campo"] },
  { id: "industria", fraseMas: "impulsar la industria y las pymes", nombre: "la industria y las pymes", tipo: "sector", re: /industri|fabrica|pyme|produccion|exporta|emprende|comercio|economia del conocimiento|software/, consulta: ["Producción", "Economía"], presu: "produccion",
    mas: { ind: { crecimiento: 0.25, desempleo: -0.2 }, grp: { empresarios: 0.08, trabajadores: 0.04 }, act: { industria: 6 } }, menos: { ind: { crecimiento: -0.15, desempleo: 0.15 }, act: { industria: -6 } },
    control: { ind: { inflacion: -0.1 }, act: { industria: -5 }, grp: { empresarios: -0.06 } }, actores: ["industria"] },
  { id: "ciencia", nombre: "la ciencia", tipo: "sector", re: /ciencia|cientific|investigador|tecnolog|innovaci|satelite|laboratorio/, consulta: ["Ciencia"], presu: "ciencia",
    mas: { ind: { crecimiento: 0.05, imagen: 0.5 }, grp: { jovenes: 0.06, media: 0.04 } }, menos: { ind: { imagen: -1 }, grp: { jovenes: -0.06, media: -0.04 } }, actores: ["prensa"] },
  { id: "defensa", nombre: "la defensa", tipo: "sector", re: /defensa|armada|ejercito|fuerza aerea|militar|aviones? de combate|aviones? caza|\bcazas?\b|submarino|fragata|corbeta|tanques de guerra|armament|equipamiento militar|soberania/, consulta: ["Defensa"], presu: "defensa",
    mas: { ind: { legitimidad: 0.5 }, act: { fuerzas: 5, norte: 2 } }, menos: { act: { fuerzas: -6 } }, actores: ["fuerzas", "norte"] },
  { id: "ambiente", nombre: "el ambiente", tipo: "sector", re: /ambient|incendio|contamina|bosque|glaciar|miner|clima|basura|residuo|humedal|desmonte/, consulta: ["Ambiente"],
    mas: { ind: { imagen: 0.5 }, grp: { jovenes: 0.08 } }, costo: 0.05, menos: { grp: { jovenes: -0.08 }, act: { industria: 2 } },
    control: { ind: { legitimidad: 1, crecimiento: -0.05 }, grp: { jovenes: 0.1 }, act: { industria: -3 } }, actores: ["industria"] },
  { id: "exterior", fraseMas: "más acuerdos e inversiones del exterior", mods: "negociar", nombre: "las relaciones exteriores", tipo: "sector", re: /acuerdo comercial|tratado|cancill|embajad|importa|mercosur|inversion extranjera|relaciones exteriores|alianza|china|estados unidos|brasil|europa/, consulta: ["Cancillería", "Economía"],
    mas: { ind: { reservas: 500, crecimiento: 0.1 }, act: { norte: 3 } }, menos: { act: { norte: -4 } }, actores: ["norte"] },
  { id: "imagen", frase: "mejorar la imagen del gobierno", mods: "comunicar", nombre: "la imagen del gobierno", tipo: "problema", jg: "imagen", re: /imagen|popularidad|encuesta|aprobacion|comunic|redes sociales|relato|lo que hacemos|la gestion/, consulta: ["Jefatura de Gabinete", "Comunicación"],
    contra: { ind: { imagen: 2 }, act: { prensa: 2 } }, actores: ["prensa"] },
  { id: "emergencias", fraseMas: "reforzar la protección civil y los bomberos", nombre: "la protección civil", tipo: "sector", re: /bomber|defensa civil|proteccion civil|catastrofe|inundaci|evacua|rescat|terremoto|temporal|emergencia climatica/, consulta: ["Seguridad", "Interior"], presu: "seguridad",
    mas: { ind: { imagen: 1, inseguridad: -0.2 }, gob: 2 }, menos: { ind: { imagen: -1 } }, costo: 0.05, actores: ["fuerzas"] },
  { id: "genero", fraseMas: "reforzar las políticas de género", nombre: "las políticas de género", tipo: "sector", re: /genero|femicid|violencia contra las mujeres|violencia machista|ni una menos|\bmujeres\b|diversidad|lgbt|trans\b/, consulta: ["Desarrollo Social", "Justicia"],
    mas: { ind: { legitimidad: 0.5, imagen: 0.3 }, grp: { jovenes: 0.06 }, act: { iglesia: -1 } }, menos: { ind: { legitimidad: -0.5 }, grp: { jovenes: -0.06 }, act: { iglesia: 1 } }, costo: 0.03, actores: ["iglesia"] },
  { id: "discapacidad", fraseMas: "ampliar el apoyo a las personas con discapacidad", nombre: "la discapacidad", tipo: "sector", re: /discapacid|invalidez|autismo|accesibilidad|rampas|lengua de senas/, consulta: ["Desarrollo Social", "Salud"],
    mas: { ind: { imagen: 0.8, pobreza: -0.1 }, grp: { jubilados: 0.04, informales: 0.04 } }, menos: { ind: { imagen: -1.5, tension: 1 }, grp: { jubilados: -0.05 } }, costo: 0.08, actores: ["iglesia"] },
  { id: "conectividad", fraseMas: "llevar internet y conectividad", nombre: "la conectividad", tipo: "sector", re: /internet|conectividad|fibra optica|\b5g\b|telefonia|celulares|wifi|arsat/, consulta: ["Ciencia", "Obras Públicas"], presu: "ciencia",
    mas: { ind: { crecimiento: 0.06 }, grp: { jovenes: 0.06, media: 0.02 } }, menos: { grp: { jovenes: -0.05 } }, actores: ["industria"] },
  { id: "cultura", fraseMas: "impulsar la cultura, el turismo y el deporte", nombre: "la cultura y el deporte", tipo: "sector", re: /cultur|deporte|club|teatro|cine|turism|festival|museo/, consulta: ["Cultura"],
    mas: { ind: { imagen: 0.6, crecimiento: 0.03 }, grp: { jovenes: 0.05, media: 0.03 } }, costo: 0.04, menos: { ind: { imagen: -0.6 }, grp: { jovenes: -0.05 } }, actores: ["prensa"] },
];

const ACCIONES_ORDEN = [
  { id: "privatizar", re: /privatiz|vender (la|el|las|los) empresa|concesion/, txt: "privatizar" },
  { id: "estatizar", re: /estatiz|nacionaliz|expropi|recuperar (la|el) empresa/, txt: "estatizar" },
  { id: "desregular", re: /desregul|liberar|liberaliz|flexibiliz|simplific|sacar trabas|eliminar trabas|abrir la importacion/, txt: "desregular" },
  { id: "negociar", re: /negoci|acord|dialog|reuni|consens|pacto|mesa de|convoc|hablar con/, txt: "negociar" },
  { id: "comunicar", re: /comunic|anunci|explic|cadena nacional|campana de|difund|contar/, txt: "comunicar" },
  { id: "controlar", re: /control|regul|fiscaliz|audit|investig|inspecc|sancion|multa|persegu|vigil|denunci|limit|prohib|castig/, txt: "controlar" },
  { id: "reducir", re: /\bbaj|reduc|recort|achic|disminu|elimin|sac(a|ar|ale)|quit|cort|congel|fren|termin|acab|combat(?!es?\b)|luch|erradic|ajust|ahorr|\bmenos\b|que no haya|nunca mas/, txt: "reducir" },
  { id: "aumentar", re: /\bsub|aument|increment|mejor|ampli|reforz|invert|duplic|triplic|fortalec|impuls|crea|constru|promov|foment|apoy|ayud|\bda(r|le|me)?\b|otorg|financ|subsidi|\bmas\b|hac(e|er)|abr(i|ir)|garantiz|asegur|proteg|cuid|recuper|levant|poner|pone|bancar|compr/, txt: "aumentar" },
];

const GRUPOS_ORDEN = [
  { id: "jubilados", re: /jubilad|abuelo|adultos mayores|pensionad/, txt: "los jubilados" },
  { id: "jovenes", re: /joven|estudiant|pibes|chicos|juventud/, txt: "los jóvenes" },
  { id: "estatales", re: /estatal|docent|maestr|medic|enfermer|empleados publicos/, txt: "los estatales" },
  { id: "trabajadores", re: /trabajador|obrer|asalariad|gremio|sindicat/, txt: "los trabajadores" },
  { id: "informales", re: /informal|changar|desocupad|cuentapropist|cartoner|barrios populares|los que menos tienen/, txt: "los más pobres" },
  { id: "media", re: /clase media|familias|consumidores|vecinos/, txt: "la clase media" },
  { id: "campo", re: /productor|chacarer|tambero|agricultor|ganader/, txt: "los productores" },
  { id: "empresarios", re: /empresas\b|pyme|empresari|industriales|comerciant|emprendedor/, txt: "las empresas" },
];

function leerMagnitud(t) {
  const pct = t.match(/(\d{1,3})\s*(%|por ciento)/);
  if (pct) { const p = Math.min(100, +pct[1]); return { m: R.clamp(p / 15, 0.3, 2.5), pct: p, txt: `un ${p}%` }; }
  if (/triplic/.test(t)) return { m: 2.5, pct: 40, txt: "triplicando el esfuerzo" };
  if (/duplic|el doble/.test(t)) return { m: 2, pct: 40, txt: "duplicando el esfuerzo" };
  if (/a fondo|mucho|masiv|fuerte|total|todo lo posible|al maximo|drastic|con todo|shock|motosierra/.test(t)) return { m: 1.6, pct: 25, txt: "a fondo" };
  if (/un poco|leve|levemente|apenas|simbolic|un toque|moderad/.test(t)) return { m: 0.5, pct: 5, txt: "con moderación" };
  return { m: 1, pct: 10, txt: "" };
}
function leerPlazo(t) {
  if (/eleccion|antes de votar|campana electoral|antes de las legislativas/.test(t)) return { id: "electoral", txt: "antes de las elecciones" };
  if (/de a poco|gradual|largo plazo|paulatin|escalonad|en etapas|en cuotas|sin apuro/.test(t)) return { id: "gradual", txt: "de forma gradual" };
  const m = t.match(/en (\d{1,2}) (mes|meses|ano|anos)/);
  if (m) { const meses = /ano/.test(m[2]) ? +m[1] * 12 : +m[1]; return meses <= 3 ? { id: "urgente", txt: `en ${m[1]} ${m[2].replace("ano", "año")}` } : { id: "gradual", txt: `en ${m[1]} ${m[2].replace("ano", "año")}` }; }
  if (/\bya\b|urgente|inmediat|\bhoy\b|ahora|cuanto antes|de una|esta semana|este mes|rapido/.test(t)) return { id: "urgente", txt: "con urgencia" };
  return { id: "normal", txt: "" };
}
function leerProvincia(t) {
  if (typeof PROVINCIAS === "undefined") return null;
  const lista = (typeof PROVINCIAS_NACION !== "undefined" ? PROVINCIAS_NACION : PROVINCIAS);
  let mejor = null;
  for (const p of lista) {
    const n = normOrden(p.nombre).replace(/^provincia de /, "");
    if (n.length >= 4 && new RegExp("\\b" + n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b").test(t) && (!mejor || n.length > mejor.n.length)) mejor = { p, n };
  }
  return mejor ? mejor.p : null;
}

// separa la orden en partes; no toca el estado
function interpretarOrden(texto) {
  const t = normOrden(texto);
  const areas = AREAS_ORDEN.map(a => ({ a, n: (t.match(new RegExp(a.re.source, "g")) || []).length })).filter(x => x.n > 0).sort((x, y) => y.n - x.n);
  // "impuestos" se pisa con "evasión": si hay verbo de cobrar/fiscalizar, gana evasión
  let acc = ACCIONES_ORDEN.find(a => a.re.test(t)) || null;
  const grupo = GRUPOS_ORDEN.find(g => g.re.test(t)) || null;
  const mag = leerMagnitud(t), plazo = leerPlazo(t), prov = leerProvincia(t);
  let area = areas.length ? areas[0].a : null;
  // "bajar los subsidios" a la luz o al transporte es subir lo que paga la gente
  if (area && area.id === "tarifas" && /subsidi/.test(t) && acc) acc = acc.id === "reducir" ? ACCIONES_ORDEN.find(a => a.id === "aumentar") : acc.id === "aumentar" ? ACCIONES_ORDEN.find(a => a.id === "reducir") : acc;
  if (area && area.id === "seguridad" && areas.some(x => x.a.id === "inseguridad")) area = AREAS_ORDEN.find(a => a.id === "inseguridad");
  // una segunda área solo cuenta si no salió de las mismas palabras que el destinatario ("pymes", "jubilados")
  const segunda = areas.find(x => x.a !== area && x.a.id !== "seguridad" && x.a.id !== "inseguridad" && !(grupo && (t.match(new RegExp(x.a.re.source, "g")) || []).every(w => grupo.re.test(w))));
  return { t, area, segunda: segunda ? segunda.a : null, accion: acc ? acc.id : null, grupo, mag, plazo, prov, confianza: (area ? 2 : 0) + (acc ? 1 : 0) };
}

// ---------- armado de efectos ----------
function clonOp(o) { return JSON.parse(JSON.stringify(o || {})); }
function escalarOp(op, f, soloBeneficios) {
  const o = clonOp(op);
  const malos = ["inflacion", "desempleo", "pobreza", "deficit", "deuda", "inseguridad", "tension"];
  if (o.ind) for (const k in o.ind) { const bueno = malos.includes(k) ? o.ind[k] < 0 : o.ind[k] > 0; if (!soloBeneficios || bueno) o.ind[k] = k === "reservas" ? Math.round(o.ind[k] * f) : Math.round(o.ind[k] * f * 100) / 100; }
  if (o.grp) for (const k in o.grp) o.grp[k] = Math.round(o.grp[k] * Math.sqrt(f) * 100) / 100;
  if (o.act) for (const k in o.act) o.act[k] = Math.round(o.act[k] * Math.sqrt(f));
  if (o.gob) o.gob = Math.round(o.gob * Math.sqrt(f));
  if (o.dif) o.dif.forEach(d => { if (d.ind) for (const k in d.ind) d.ind[k] = k === "reservas" ? Math.round(d.ind[k] * f) : Math.round(d.ind[k] * f * 100) / 100; });
  return o;
}
function sumarOp(a, b) {
  const o = clonOp(a);
  for (const campo of ["ind", "grp", "act"]) if (b[campo]) { o[campo] = o[campo] || {}; for (const k in b[campo]) o[campo][k] = Math.round(((o[campo][k] || 0) + b[campo][k]) * 100) / 100; }
  if (b.gob) o.gob = (o.gob || 0) + b.gob;
  if (b.riesgo) o.riesgo = (o.riesgo || 0) + b.riesgo;
  if (b.dif) o.dif = [...(o.dif || []), ...b.dif];
  if (b.fx) o.fx = b.fx;
  return o;
}
// separa la mitad de los beneficios para que lleguen más tarde
function diferirMitad(op, en, texto) {
  const o = clonOp(op), tarde = {};
  if (o.ind) for (const k in o.ind) { if (["deficit", "deuda"].includes(k) && o.ind[k] > 0) continue; const v = k === "reservas" ? Math.round(o.ind[k] / 2) : Math.round(o.ind[k] / 2 * 100) / 100; o.ind[k] -= v; tarde[k] = v; }
  if (Object.keys(tarde).length) o.dif = [...(o.dif || []), { en, texto, ind: tarde }];
  return o;
}

function efectoBase(P) {
  const A = P.area, acc = P.accion;
  if (A.tipo === "problema") return clonOp(A.contra);
  if (A.tipo === "precio") return clonOp(acc === "aumentar" ? A.mas : A.menos);
  if (acc === "reducir") return clonOp(A.menos || { ind: { deficit: -0.15 } });
  if (acc === "controlar") return clonOp(A.control || A.mas);
  return clonOp(A.mas);
}

const ACCION_TXT = { aumentar: "reforzar", reducir: "recortar", controlar: "controlar y fiscalizar", negociar: "negociar", comunicar: "comunicar", privatizar: "privatizar", estatizar: "estatizar", desregular: "desregular", combatir: "combatir" };
function verboDe(P) {
  if (P.area.tipo === "problema") return P.area.id === "imagen" ? "mejorar" : P.area.id === "reservas" ? "juntar" : "combatir";
  if (P.area.tipo === "precio") return P.accion === "aumentar" ? "subir" : "bajar";
  return ACCION_TXT[P.accion] || "reforzar";
}
function del(nombre) { return nombre.replace(/^el /, "del ").replace(/^(la|las|los) /, "de $1 ").replace(/^(?!del |de )/, "de "); }
// la frase que resume la orden: "más recursos para la salud pública", "bajar la inflación"
function queOrden(P) {
  const A = P.area;
  if (A.tipo === "problema") return P.accion === "negociar" ? `negociar para ${A.frase}` : A.frase || `combatir ${A.nombre}`;
  if (A.tipo === "precio") return `${P.accion === "aumentar" ? "subir" : "bajar"} ${A.nombre}`;
  return { aumentar: A.fraseMas || `más recursos para ${A.nombre}`, reducir: `recortar el gasto ${del(A.nombre)}`, controlar: `controlar y fiscalizar ${A.nombre}`, negociar: `acuerdos sobre ${A.nombre}`, comunicar: `comunicar lo hecho en ${A.nombre}`, privatizar: `privatizar empresas ${del(A.nombre)}`, estatizar: `estatizar empresas ${del(A.nombre)}`, desregular: `desregular ${A.nombre}` }[P.accion] || `más recursos para ${A.nombre}`;
}

// propuesta "a medida": lo que pidió, con sus parámetros
function propuestaAMedida(P) {
  const A = P.area, m = P.mag.m;
  let op = escalarOp(efectoBase(P), m);
  let fn = null, ver = null;
  const gasta = A.tipo === "sector" && P.accion !== "reducir" && P.accion !== "controlar";
  if (A.presu && (gasta || P.accion === "reducir")) {
    const d = R.clamp(Math.round((P.accion === "reducir" ? -1 : 1) * P.mag.pct / 5) * 5, -40, 40) || (P.accion === "reducir" ? -5 : 5);
    fn = ["ajustarPartidaJG", `${A.presu}:${d}`]; ver = { deficit: d > 0 ? 1 : -1 };
  } else if (gasta && A.costo) op = sumarOp(op, { ind: { deficit: Math.round(A.costo * m * 100) / 100 } });
  if (op.fn) { fn = op.fn.slice(); fn[1] = Math.round(fn[1] * Math.min(2, Math.max(0.5, m))); ver = { deficit: fn[1] > 0 ? -1 : 1 }; delete op.fn; }
  const partes = [];
  if (P.grupo) { op = sumarOp(op, { grp: { [P.grupo.id]: Math.round(0.08 * m * 100) / 100 } }); partes.push(`focalizado en ${P.grupo.txt}`); if (op.ind && op.ind.deficit > 0) op.ind.deficit = Math.round(op.ind.deficit * 0.6 * 100) / 100; }
  if (P.prov) { op = escalarOp(op, 0.4); op.fx = `gobRelacion:${P.prov.id}:${Math.round(6 + 4 * m)}`; op.gob = 0; partes.push(`en ${P.prov.nombre}`); if (fn && fn[0] === "ajustarPartidaJG") { fn = null; ver = null; op = sumarOp(op, { ind: { deficit: Math.round(0.05 * m * 100) / 100 } }); } }
  op = aplicarPlazo(op, P);
  const que = queOrden(P);
  const t = capital(`${que}${P.mag.txt ? " " + P.mag.txt : ""}${partes.length ? ", " + partes.join(", ") : ""}`);
  const d = `Lo que usted pidió, tal cual: ${que}${P.plazo.txt ? " " + P.plazo.txt : ""}. ${fn && fn[0] === "ajustarPartidaJG" ? `La partida de ${nombrePartida(A.presu)} se mueve ${fn[1].split(":")[1] > 0 ? "+" : ""}${fn[1].split(":")[1]}%. ` : ""}${P.plazo.id === "gradual" ? "La mitad del resultado se ve en unos meses." : P.plazo.id === "urgente" ? "Por la urgencia sale más caro y con menos controles." : P.plazo.id === "electoral" ? "Llega a tiempo para la campaña; la cuenta viene después." : ""}`.trim();
  return { t, d, op, fn, ver, origen: "medida" };
}
function aplicarPlazo(op, P) {
  if (P.plazo.id === "urgente") { op = escalarOp(op, 1.15, true); if (op.ind && op.ind.deficit > 0) op.ind.deficit = Math.round(op.ind.deficit * 1.3 * 100) / 100; op = sumarOp(op, { ind: { legitimidad: -0.5 }, riesgo: 1 }); }
  if (P.plazo.id === "gradual") op = diferirMitad(op, 3, `Se completa la segunda etapa de lo que ordenaste sobre ${P.area.nombre}.`);
  if (P.plazo.id === "electoral") op = sumarOp(op, { ind: { imagen: 1 }, dif: [{ en: 4, texto: `Llega la factura de las medidas preelectorales sobre ${P.area.nombre}.`, ind: { deficit: 0.15, inflacion: 0.2 } }] });
  return op;
}
function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function nombrePartida(id) { const a = typeof AREAS !== "undefined" && AREAS.find(x => x.id === id); return a ? a.nombre : id; }

// variantes: el "cómo" cambia costos, plazos y quién se enoja
const MODALIDADES = {
  aumentar: [
    { id: "reasignar", t: "Reasignar partidas sin gastar más", d: "Se saca plata de otras áreas: no sube el déficit, pero los ministros recortados protestan.", f: 0.6, extra: { grp: { estatales: -0.04 } }, sinCosto: true },
    { id: "credito", t: "Con un crédito de un banco de desarrollo", d: "Un organismo multilateral financia la mayor parte. Más deuda y los primeros resultados tardan.", f: 0.9, extra: { ind: { deuda: 0.6 } }, sinCosto: true, diferir: 2 },
    { id: "ppp", t: "Asociación con empresas privadas", d: "Los privados ponen la inversión a cambio de una concesión. Menos costo fiscal; huele a negocio si sale mal.", f: 0.75, extra: { grp: { empresarios: 0.06 }, act: { industria: 3 }, riesgo: 1 }, sinCosto: true },
    { id: "provincias", t: "Convenio con los gobernadores", d: "La Nación pone la plata y las provincias ejecutan. Los gobernadores ganan poder y se acercan.", f: 0.8, extra: { gob: 5 } },
  ],
  reducir: [
    { id: "congelar", t: "Congelar vacantes y gastos nuevos", d: "Ahorro más chico y sin despidos: el área se deteriora de a poco.", f: 0.55, extra: { ind: { tension: -0.5 } } },
    { id: "auditoria", t: "Auditoría y recorte de gastos superfluos", d: "Se revisan contratos, viáticos y sobreprecios. Ahorra poco y suma imagen.", f: 0.35, extra: { ind: { imagen: 1, legitimidad: 0.5 } } },
    { id: "compensado", t: "Recortar compensando a los más afectados", d: "El ajuste va, pero con un bono para los que más pierden. Menos conflicto, menos ahorro.", f: 0.7, extra: { ind: { deficit: 0.05, tension: -1 } } },
  ],
  controlar: [
    { id: "operativo", t: "Operativo con fuerzas federales", d: "Resultados visibles en semanas; cuesta caro y hay quejas por abusos.", f: 1.1, extra: { ind: { deficit: 0.05 }, act: { fuerzas: 3, movimientos: -2 } } },
    { id: "agencia", t: "Una agencia especializada con tecnología", d: "Cruce de datos, cámaras y fiscales propios. Lento al principio, sostenido después.", f: 0.9, extra: { ind: { deficit: 0.03 } }, diferir: 2 },
    { id: "multas", t: "Multas más altas por decreto", d: "Barato y rápido; la oposición lo lleva a la Justicia.", f: 0.6, extra: { ind: { deficit: -0.04, legitimidad: -0.5 } } },
  ],
  negociar: [
    { id: "mesa", t: "Mesa de diálogo con los sectores", d: "Se sientan todos: se baja la tensión y se reparten compromisos.", f: 0.6, extra: { ind: { tension: -1.5 } } },
    { id: "acuerdoFirmado", t: "Acuerdo firmado con metas y plazos", d: "Más difícil de cerrar, pero queda por escrito y obliga a las dos partes.", f: 0.8, extra: { ind: { legitimidad: 1 } }, diferir: 1 },
  ],
  economia: [
    { id: "shock", t: "Plan de shock", d: "Todo junto y de golpe: resultados rápidos, costo social alto y riesgo de protestas.", f: 1.4, extra: { ind: { tension: 2, imagen: -1 } } },
    { id: "gradual", t: "Programa gradual con metas trimestrales", d: "Menos dolor hoy; los resultados llegan de a poco y la oposición dice que no alcanza.", f: 0.85, extra: { ind: { legitimidad: 0.5 } }, diferir: 3 },
    { id: "concertado", t: "Acuerdo con empresarios y sindicatos", d: "Se reparte el esfuerzo con un pacto social. Más lento de armar, menos conflicto.", f: 0.7, extra: { ind: { tension: -1 }, act: { cgt: 4, industria: 4 } } },
  ],
  social: [
    { id: "dialogo", t: "Mesa de diálogo con la CGT, los movimientos y la Iglesia", d: "Bono y compromisos a cambio de tregua.", f: 1, extra: { ind: { deficit: 0.1 }, act: { iglesia: 3 } } },
    { id: "protocolo", t: "Protocolo de orden público", d: "Se despejan los cortes. La clase media aplaude; puede haber choques.", f: 0.4, extra: { ind: { tension: 2, legitimidad: -1.5 }, act: { fuerzas: 4, movimientos: -8 }, grp: { media: 0.08 } } },
    { id: "anuncios", t: "Cadena nacional con anuncios concretos", d: "Hablarle al país y anunciar medidas.", f: 0.5, extra: { ind: { imagen: 1 } } },
  ],
  institucional: [
    { id: "oficina", t: "Oficina anticorrupción independiente", d: "Con un titular elegido por concurso y acceso a todas las cuentas. Lento, pero creíble.", f: 1, extra: { ind: { deficit: 0.02 } }, diferir: 2 },
    { id: "auditoriaObra", t: "Auditoría externa de los contratos del Estado", d: "Resultados en meses; puede salpicar a funcionarios propios.", f: 1.2, extra: { riesgo: 1 } },
    { id: "gestos", t: "Gestos: declaraciones juradas públicas y fin de los gastos reservados", d: "Barato y simbólico.", f: 0.5, extra: { ind: { imagen: 1 } } },
  ],
  reforma: [
    { id: "dnu", t: "Por decreto de necesidad y urgencia", d: "Rige mañana. El Congreso puede rechazarlo y la Justicia frenarlo.", f: 1, extra: { ind: { legitimidad: -1.5 } } },
    { id: "porLey", t: "Con un proyecto de ley negociado", d: "Más lento y con cambios de la oposición, pero más sólido.", f: 0.8, extra: { ind: { legitimidad: 0.5 } }, diferir: 2 },
    { id: "compensaciones", t: "De a poco y con compensaciones a los perjudicados", d: "Menos conflicto; menos impacto.", f: 0.55, extra: { ind: { tension: -1 } } },
  ],
  comunicar: [
    { id: "cadena", t: "Cadena nacional", d: "El presidente habla al país. Impacto inmediato, se gasta rápido.", f: 0.5, extra: { ind: { imagen: 1 } } },
    { id: "campana", t: "Campaña en medios y redes", d: "Pauta oficial durante un mes.", f: 0.5, extra: { ind: { imagen: 1.5, deficit: 0.03 }, act: { prensa: 3 }, riesgo: 1 } },
  ],
};

function propuestaModalidad(P, M) {
  const A = P.area;
  let op = escalarOp(efectoBase(P), P.mag.m * M.f);
  const gasta = A.tipo === "sector" && P.accion !== "reducir";
  if (gasta && !M.sinCosto) op = sumarOp(op, { ind: { deficit: Math.round((A.costo || (A.presu ? 0.12 : 0.06)) * P.mag.m * M.f * 100) / 100 } });
  if (P.accion === "reducir" && A.tipo === "sector") op = sumarOp(op, { ind: { deficit: -Math.round(0.12 * P.mag.m * M.f * 100) / 100 } });
  let fn = op.fn ? [op.fn[0], Math.round(op.fn[1] * M.f) || Math.sign(op.fn[1])] : null; delete op.fn;
  op = sumarOp(op, M.extra || {});
  if (P.prov) { op = escalarOp(op, 0.4); op.fx = `gobRelacion:${P.prov.id}:${Math.round(5 + 3 * P.mag.m)}`; op.gob = 0; }
  if (M.diferir) op = diferirMitad(op, M.diferir, `${M.t}: empiezan a verse los resultados sobre ${A.nombre}.`);
  op = aplicarPlazo(op, P);
  return { t: `${capital(queOrden(P))}: ${M.t.charAt(0).toLowerCase() + M.t.slice(1)}`, d: M.d, op, fn, ver: fn ? { deficit: fn[1] > 0 && fn[0] === "moverImpuestos" ? -1 : 1 } : null, origen: M.id };
}

function propuestasEspeciales(P) {
  const A = P.area, m = P.mag.m, out = [];
  if (P.accion === "privatizar") out.push({ t: `Licitar las empresas públicas ${del(A.nombre)}`, d: "Se licitan las empresas del área. Entran dólares y baja el gasto; los gremios y parte de la sociedad se oponen.", op: { ind: { reservas: Math.round(1500 * m), deficit: -0.2 * m, legitimidad: -1, tension: 2 }, grp: { estatales: -0.15, empresarios: 0.1 }, act: { mercados: 8, cgt: -10 } }, origen: "privatizar" });
  if (P.accion === "estatizar") out.push({ t: `Estatizar la principal empresa ${del(A.nombre)}`, d: "El Estado toma el control. Popular en algunos sectores; los mercados y los socios extranjeros lo castigan.", op: { ind: { reservas: Math.round(-1200 * m), deficit: 0.2 * m, imagen: 1.5 }, grp: { trabajadores: 0.1, empresarios: -0.15 }, act: { mercados: -10, norte: -6 } }, origen: "estatizar" });
  if (P.accion === "desregular") out.push({ t: `Desregular ${A.nombre}: decreto de libre competencia`, d: "Se eliminan trabas, registros y permisos. Más inversión; los perjudicados van a la Justicia.", op: { ind: { crecimiento: 0.25 * m, legitimidad: -1 }, grp: { empresarios: 0.12, trabajadores: -0.06 }, act: { mercados: 5, industria: 3, cgt: -5 } }, origen: "desregular" });
  return out;
}

function propuestasCatalogo(P) {
  if (!P.area.jg || typeof OBJETIVOS_JG === "undefined") return [];
  const o = OBJETIVOS_JG.find(x => x.id === P.area.jg); if (!o) return [];
  return o.propuestas.map(p => {
    let op = escalarOp(p.op, P.mag.m);
    if (P.prov) { op = escalarOp(op, 0.4); op.fx = `gobRelacion:${P.prov.id}:6`; op.gob = 0; }
    op = aplicarPlazo(op, P);
    return { t: p.t, d: p.d, op, fn: p.fn || null, ver: p.ver || null, origen: "catalogo" };
  });
}

// lo que el Jefe de Gabinete pregunta cuando no entendió
function preguntaJG(P, texto) {
  const sugeridas = ["inflacion", "inseguridad", "salud", "educacion", "empleo", "pobreza", "infra", "corrupcion", "tarifas", "reservas"].map(id => AREAS_ORDEN.find(a => a.id === id));
  if (!P.area && P.accion) {
    return { texto: `Presidente, entiendo que quiere ${ACCION_TXT[P.accion] || "actuar"}${P.mag.txt ? " " + P.mag.txt : ""}${P.plazo.txt ? " " + P.plazo.txt : ""}, pero no me queda claro sobre qué. ¿De qué área hablamos?`,
      opciones: sugeridas.map(a => ({ label: capital(a.nombre), texto: `${texto} ${a.nombre}` })) };
  }
  return { texto: "Presidente, no le entendí del todo. ¿Sobre qué tema quiere que trabajemos? Puede decírmelo con sus palabras: qué quiere lograr, cuánto y para cuándo.",
    opciones: sugeridas.map(a => ({ label: capital(a.nombre), texto: `${texto} ${a.nombre}`.trim() })) };
}

function entendidoTxt(P) {
  const partes = [queOrden(P)];
  if (P.mag.txt) partes.push(P.mag.txt);
  if (P.grupo) partes.push(`pensando en ${P.grupo.txt}`);
  if (P.prov) partes.push(`en ${P.prov.nombre}`);
  if (P.plazo.txt) partes.push(P.plazo.txt);
  return partes.join(", ");
}

// arma las propuestas a partir de la orden interpretada
function armarPropuestasOrden(P, cuantas) {
  const lista = [];
  const esp = propuestasEspeciales(P);
  if (esp.length) lista.push(...esp); else lista.push(propuestaAMedida(P));
  const cat = propuestasCatalogo(P);
  const reforma = ["privatizar", "estatizar", "desregular"].includes(P.accion);
  const accMod = reforma ? "reforma" : P.accion === "negociar" || P.accion === "comunicar" ? P.accion : P.area.tipo === "problema" ? (P.area.mods || "controlar") : P.area.tipo === "precio" ? "reforma" : P.area.mods && P.accion === "aumentar" ? P.area.mods : (MODALIDADES[P.accion] ? P.accion : "aumentar");
  const mods = accMod ? MODALIDADES[accMod].slice().sort(() => R.rand() - 0.5).map(M => propuestaModalidad(P, M)) : [];
  // si la orden coincide con el catálogo clásico, mezcla una o dos de esas con las variantes
  if (cat.length) { lista.push(cat[Math.floor(R.rand() * cat.length)]); lista.push(...mods.slice(0, 1)); lista.push(...cat); }
  else lista.push(...mods);
  // una segunda área mencionada en la misma orden: trae una propuesta para eso también
  if (P.segunda && P.area.tipo !== "precio") lista.splice(Math.min(2, lista.length), 0, { ...propuestaAMedida({ ...P, area: P.segunda, segunda: null, accion: P.segunda.tipo === "sector" ? (P.area.tipo === "precio" || !["aumentar", "reducir", "controlar"].includes(P.accion) ? "aumentar" : P.accion) : P.accion }), origen: "segunda" });
  const vistos = new Set(), out = [];
  for (const p of lista) { if (vistos.has(p.t)) continue; vistos.add(p.t); out.push(p); if (out.length >= cuantas) break; }
  return out;
}

// palanca usada por las propuestas: mueve la partida de un área del presupuesto
function ajustarPartidaJG(arg) {
  const [id, d] = String(arg).split(":");
  if (!S.presupuesto || !(id in S.presupuesto)) return { ok: false, msg: "" };
  const antes = S.presupuesto[id];
  S.presupuesto[id] = R.clamp(antes + Number(d), -40, 40);
  return { ok: true, msg: `La partida de ${nombrePartida(id)} pasa de ${antes > 0 ? "+" : ""}${antes}% a ${S.presupuesto[id] > 0 ? "+" : ""}${S.presupuesto[id]}%.` };
}
