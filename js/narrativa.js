// =============================================================
//  VALDORA - Departamento de Narrativa y eventos.
//  Expedientes nuevos para el despacho presidencial, la gestión
//  local (intendente y gobernador) y el bloque legislativo, con
//  titulares de prensa que salen cuando el jugador decide.
//
//  Insumos: docs/historia/mecanicas.md (expedientes 2.x y eventos 3).
//  Todos los nombres de personas, empresas y medios son ficticios.
//
//  Campo nuevo en las opciones:
//    tit: titular que publica la prensa al elegir esa opción
//    med: id del medio que lo publica (si falta, uno al azar)
// =============================================================

const NARRATIVA = {
  // ---------- Despacho presidencial ----------
  presidente: [
    { id: "ajusteGolpe", titulo: "Tu ministro propone un ajuste de shock", peso: 1.5, cond: s => s.ind.deficit > 4,
      texto: "Devaluar 100% y aumentar tarifas y naftas el mismo día. \"Es ahora o nunca, presidente. Bueno, más bien ahora\", dice el ministro, que ya tiene el pasaje a Madrid comprado por las dudas.",
      opciones: [
        { t: "Aplicarlo completo", pista: "Arregla las cuentas y puede desatar un paro general", ind: { deficit: -2, inflacion: 4, tension: 9, imagen: -6 }, act: { mercados: 20, fmi: 15, cgt: -30 }, grp: { trabajadores: -0.4, jubilados: -0.3, empresarios: 0.2 },
          dif: [{ en: 1, texto: "La CGT para 48 horas contra el ajuste. Hasta los gremios amigos marchan, aunque con bombos más bajitos.", ind: { tension: 5, crecimiento: -0.4 } }],
          tit: "Lunes negro: el gobierno devaluó, subió todo y pidió paciencia", med: "paginasur" },
        { t: "Hacerlo en cuotas durante un año", pista: "Más lento, menos costo social", ind: { deficit: -0.8, inflacion: 1.5, tension: 3 }, act: { mercados: 5, cgt: -8 },
          tit: "Ajuste en doce cuotas sin interés: la nueva receta de Economía" },
        { t: "Rechazarlo y cambiar al ministro", pista: "Sin costo hoy, la crisis queda", ind: { imagen: 1 }, act: { mercados: -15 },
          dif: [{ en: 2, texto: "Sin ajuste, la presión sobre el dólar se vuelve inmanejable.", ind: { reservas: -2000, inflacion: 2 } }],
          tit: "Se fue el ministro del shock; el dólar lo despidió con una suba", med: "faro" },
      ] },
    { id: "canjeDepositos", titulo: "Los bancos no tienen los dólares", peso: 1.5, unico: true, cond: s => s.ind.reservas < 6000,
      texto: "Colas de tres cuadras en los bancos. Un gerente de sucursal se encerró en el baño y no quiere salir. Si los ahorristas siguen retirando, el sistema cae esta semana.",
      opciones: [
        { t: "Limitar los retiros a un monto por semana", pista: "Salva a los bancos y enfurece a la clase media", ind: { reservas: 2000, imagen: -10, tension: 10, crecimiento: -1.5 }, grp: { media: -0.8, jubilados: -0.4 },
          dif: [{ en: 1, texto: "Cacerolazos en todas las ciudades. Ahorristas con paraguas golpean las persianas de los bancos.", ind: { tension: 6, legitimidad: -5 } }],
          tit: "\"El cerquito\": nadie puede sacar más de lo que entra en una billetera", med: "faro" },
        { t: "Canjear plazos fijos por bonos a 10 años", pista: "Corta la sangría de un saque", ind: { reservas: 3000, inflacion: -1.5, imagen: -7, crecimiento: -2 }, grp: { media: -0.6 }, act: { mercados: -10 },
          tit: "Te prestaste un ahorro y te devolvieron un bono: furia en las sucursales" },
        { t: "Pedir un rescate al Fondo", pista: "Plata ya, condiciones después", ind: { reservas: 5000, deuda: 5 }, act: { fmi: 10 },
          dif: [{ en: 2, texto: "Llega la misión del Fondo con la lista de condiciones. Es larga.", ind: { deficit: -0.3, tension: 3 }, act: { cgt: -8 } }],
          tit: "Salvavidas del Fondo: llegan los dólares, después llega la letra chica" },
      ] },
    { id: "recorteUniversidades", titulo: "Economía quiere recortar a las universidades", peso: 1.5, unico: true,
      texto: "Para cerrar las cuentas, Economía propone congelar el presupuesto universitario. El rector de la Universidad Nacional ya avisó que si se corta la luz, da clases en la Plaza \"y con mejor acústica\".",
      opciones: [
        { t: "Recortar", pista: "Ahorro fiscal; marcha federal garantizada", ind: { deficit: -0.3 }, grp: { jovenes: -0.5, media: -0.3, estatales: -0.2 },
          dif: [{ en: 1, texto: "Marcha federal universitaria: un millón de personas en las calles, incluidos tus sobrinos.", ind: { imagen: -6, tension: 4 } }],
          tit: "Tijera en las aulas: el gobierno recorta a las universidades", med: "paginasur" },
        { t: "Congelar y prometer una auditoría", pista: "Desgaste lento", ind: { deficit: -0.1, imagen: -1 }, grp: { jovenes: -0.2 },
          tit: "Ni recorte ni aumento: auditoría a las universidades y paciencia" },
        { t: "Aumentar el presupuesto", pista: "Popular; los números no cierran", ind: { deficit: 0.2, imagen: 2 }, act: { fmi: -5 }, grp: { jovenes: 0.3, media: 0.15 },
          tit: "Los rectores sonríen: más fondos para la universidad pública" },
      ] },
    { id: "fiestaResidencia", titulo: "Una foto de un cumpleaños en la residencia", peso: 1.2, unico: true, cond: s => s.ind.tension > 45 || s.ind.pobreza > 40,
      texto: "Circula una foto de un cumpleaños en la residencia presidencial: torta de tres pisos, mariachis y un ministro con gorrito. Afuera, los comedores reclaman alimentos.",
      opciones: [
        { t: "Pedir perdón en cadena nacional", pista: "Duele hoy, cicatriza más rápido", ind: { imagen: -4, legitimidad: 1 },
          tit: "\"Fue un error\": el presidente pidió disculpas por la fiesta" },
        { t: "Negar todo: \"es una foto vieja\"", pista: "Si aparece el video, peor", ind: { imagen: -2 },
          dif: [{ en: 1, prob: 0.6, texto: "Aparece el video de la fiesta, con audio. El mariachi también habla.", ind: { imagen: -8, legitimidad: -5 } }],
          tit: "Para la Casa Rosada la foto es vieja; la torta dice otra cosa", med: "stream" },
        { t: "Echar al funcionario que organizó la fiesta", pista: "Fusible; la oposición pide más", ind: { imagen: -3, legitimidad: 2 },
          tit: "Rodó la primera cabeza por el cumpleaños en la residencia" },
      ] },
    { id: "planPlatita", titulo: "Tu equipo propone un \"plan platita\"", peso: 1.5, cond: s => s.trimestre > 3,
      texto: "Faltan meses para la elección y las encuestas no ayudan. El jefe de campaña propone bonos, devolución del IVA y cuotas sin interés \"para que la gente sienta la mejora en el bolsillo, aunque sea un ratito\".",
      opciones: [
        { t: "Abrir la canilla", pista: "Mejora la imagen ya; la factura llega después", ind: { deficit: 1.2, imagen: 5, crecimiento: 0.4 }, act: { fmi: -10 }, grp: { jubilados: 0.2, informales: 0.25, trabajadores: 0.15 },
          dif: [{ en: 3, texto: "Pasó la elección y llegó la cuenta del plan platita: la inflación se acelera.", ind: { inflacion: 2, reservas: -1500 } }],
          tit: "Llueven bonos: el gobierno pone plata en la calle antes de votar", med: "faro" },
        { t: "Un bono chico solo para jubilados", pista: "Gesto acotado", ind: { deficit: 0.3, imagen: 1 }, grp: { jubilados: 0.2 },
          tit: "Bono para jubilados: alcanza para un asado, dicen en los centros" },
        { t: "No: \"no se compran votos\"", pista: "Prolijo; la campaña se enoja", ind: { legitimidad: 2 }, act: { fmi: 5, mercados: 5 },
          tit: "El presidente rechazó el plan platita y su jefe de campaña no atiende el teléfono" },
      ] },
    { id: "rescateAliado", titulo: "La Federación del Norte ofrece un salvavidas", peso: 1.2, unico: true, cond: s => s.ind.reservas < 12000,
      texto: "El Tesoro de la Federación del Norte ofrece un swap de 20.000 millones si el país se alinea: votar con ellos en los organismos y frenar las inversiones de la República Popular del Este.",
      opciones: [
        { t: "Aceptar el swap y alinearse", pista: "Dólares y calma; la oposición grita \"colonia\"", ind: { reservas: 6000, inflacion: -0.5, legitimidad: -2 }, act: { norte: 25, mercados: 15 }, grp: { media: 0.1, jovenes: -0.15 },
          tit: "Desembarco de dólares: el Norte rescata al gobierno y pasa la factura", med: "paginasur" },
        { t: "Aceptar el swap sin condiciones políticas", pista: "Negociación difícil; puede salir la mitad", ind: { reservas: 3000 }, act: { norte: 5, mercados: 5 },
          tit: "Swap a medias: el Norte pone la mitad y espera gestos" },
        { t: "Rechazar: \"la soberanía no se negocia\"", pista: "Épica; el mercado no aplaude", ind: { imagen: 3, reservas: -1000 }, act: { norte: -20, mercados: -10 },
          tit: "Portazo al Norte: el gobierno rechazó el salvavidas", med: "faro" },
      ] },
    { id: "tragediaTren", titulo: "Choque de un tren en hora pico", peso: 1, unico: true,
      texto: "Un tren de pasajeros no frenó en la estación terminal: hay decenas de muertos. Los peritos hablan de frenos sin mantenimiento y subsidios que se pagaban sin controlar.",
      opciones: [
        { t: "Rescindir la concesión y estatizar la línea", pista: "Señal fuerte; más gasto", ind: { deficit: 0.15, legitimidad: 2, imagen: 1 }, act: { mercados: -5, cgt: 5 },
          tit: "Tras la tragedia, el Estado se queda con el tren" },
        { t: "Echar al secretario de Transporte y auditar subsidios", pista: "Responsabilidades a la vista", ind: { imagen: -2, legitimidad: 3 },
          dif: [{ en: 2, texto: "La auditoría de subsidios llega a un juzgado federal. Hay funcionarios procesados.", ind: { imagen: -2, legitimidad: 2 } }],
          tit: "Cayó el secretario de Transporte; auditan los subsidios ferroviarios" },
        { t: "Hablar de \"accidente\" y esperar a la Justicia", pista: "Los familiares no lo perdonan", ind: { imagen: -6, legitimidad: -4, tension: 3 },
          tit: "\"Fue un accidente\", dijo el gobierno. Los familiares marcharon igual", med: "paginasur" },
      ] },
    { id: "monedaDigital", titulo: "Promocionaste una moneda digital que se derrumbó", peso: 1, unico: true, cond: s => s.trimestre > 2,
      texto: "Un tuit tuyo recomendaba una criptomoneda \"para financiar emprendedores\". Subió 4.000% en una hora y se desplomó en la siguiente. Miles de personas perdieron plata y un chico de Villa Cañada dice que puso la herencia de la abuela.",
      opciones: [
        { t: "Borrar el tuit y decir que no la conocías", pista: "Nadie te cree, pero se apaga", ind: { imagen: -5, legitimidad: -3 }, riesgo: 5,
          dif: [{ en: 1, prob: 0.5, texto: "Un fiscal imputa a tu entorno por la moneda digital. Aparecen chats de los creadores.", ind: { imagen: -4, legitimidad: -3 } }],
          tit: "El presidente borró el tuit; las capturas no se borran", med: "stream" },
        { t: "Pedir disculpas y crear una comisión investigadora", pista: "Control de daños", ind: { imagen: -3, legitimidad: 1 },
          tit: "Mea culpa presidencial por la moneda que se evaporó" },
        { t: "Echarle la culpa a los \"especuladores\"", pista: "Tu núcleo duro te banca", ind: { imagen: -4, legitimidad: -4 }, grp: { jovenes: -0.2 }, act: { prensa: -10 },
          tit: "Según la Casa Rosada, la culpa es de los que compraron" },
      ] },
    { id: "audiosCoimas", titulo: "Se filtran audios de un funcionario", peso: 1.2, cond: s => s.riesgo > 5 || s.trimestre > 4,
      texto: "Un audio de WhatsApp del titular de la Agencia de Discapacidad habla de \"un 3% para arriba\" en la compra de medicamentos. La voz es inconfundible: tiene el mismo resfrío que en la conferencia de ayer.",
      opciones: [
        { t: "Echarlo y presentar la denuncia", pista: "Cortás rápido; la causa sigue", ind: { imagen: -2, legitimidad: 2 }, riesgo: -5,
          tit: "Echaron al funcionario de los audios y lo denunció el propio gobierno" },
        { t: "Decir que los audios son falsos, hechos con IA", pista: "Si el peritaje dice que son reales, se complica", ind: { imagen: -1 },
          dif: [{ en: 1, prob: 0.7, texto: "El peritaje confirma que los audios son auténticos. Resfrío incluido.", ind: { imagen: -6, legitimidad: -4 } }],
          tit: "\"Es inteligencia artificial\": la defensa oficial ante los audios", med: "stream" },
        { t: "Respaldarlo hasta que hable la Justicia", pista: "Lealtad interna; costo afuera", ind: { imagen: -4, legitimidad: -2 }, riesgo: 3,
          tit: "El gobierno sostiene al funcionario de los audios" },
      ] },
    { id: "bancoQuiebra", titulo: "Quiebra un banco grande", peso: 1, unico: true,
      texto: "El Banco Rioplatense de Inversión, famoso por pagar tasas \"demasiado buenas para ser verdad\", cierra sus puertas. Tiene medio millón de ahorristas.",
      opciones: [
        { t: "Rescatarlo con fondos del Central", pista: "Protegés a los ahorristas; premiás a los banqueros", ind: { reservas: -2500, inflacion: 0.5, tension: -2 }, grp: { media: 0.15 },
          tit: "El Central salva al banco de las tasas mágicas" },
        { t: "Dejarlo caer y cubrir solo el seguro de depósitos", pista: "Ortodoxo; los grandes ahorristas pierden", ind: { reservas: -800, tension: 4, crecimiento: -0.3 }, act: { mercados: 5 }, grp: { media: -0.2 },
          tit: "Sin rescate: el banco cerró y los ahorristas cobran el seguro" },
        { t: "Intervenirlo y venderlo a un banco público", pista: "Intermedio; tarda meses", ind: { reservas: -1200, deficit: 0.1 }, act: { mercados: -5 },
          dif: [{ en: 2, texto: "El banco público absorbe al Rioplatense. Los ahorristas recuperan sus depósitos.", ind: { imagen: 2, tension: -2 } }],
          tit: "El banco quebrado pasa a manos públicas" },
      ] },
    { id: "privatizarEstatal", titulo: "Privatizar la telefónica estatal", peso: 1.2, unico: true,
      texto: "La Empresa Nacional de Telecomunicaciones tarda dos años en instalar una línea. Hay ofertas de capitales extranjeros, pero el gremio telefónico promete \"una resistencia histórica\".",
      opciones: [
        { t: "Vender rápido y barato", pista: "Dólares ya; sospechas de sobreprecio después", ind: { reservas: 3000, deuda: -3, deficit: -0.2 }, act: { cgt: -15, mercados: 15 }, grp: { estatales: -0.5 }, riesgo: 6,
          dif: [{ en: 3, prob: 0.5, texto: "Una investigación revela que la privatización se vendió por la mitad de su valor.", ind: { imagen: -4, legitimidad: -3 } }],
          tit: "Remate telefónico: la estatal se vendió en tiempo récord", med: "paginasur" },
        { t: "Licitación transparente y lenta", pista: "Menos plata, menos escándalo", ind: { tension: 2 }, act: { mercados: 5, cgt: -5 },
          dif: [{ en: 3, texto: "Termina la licitación de la telefónica con buena oferta y cero denuncias.", ind: { reservas: 2000, imagen: 1 } }],
          tit: "Licitación telefónica: la oposición busca el escándalo y no lo encuentra" },
        { t: "Mantenerla estatal y sanearla", pista: "Más gasto, gremio contento", ind: { deficit: 0.1 }, act: { cgt: 8 },
          tit: "La telefónica sigue siendo del Estado (y la línea, de acá a dos años)" },
      ] },
    { id: "atentadoLider", titulo: "Atentado contra una dirigente opositora", peso: 0.8, unico: true,
      texto: "Un hombre gatilló un arma a centímetros de la cara de la principal dirigente opositora. La bala no salió. El país está en shock y todos te miran.",
      opciones: [
        { t: "Cadena nacional y feriado por la paz", pista: "Gesto de unidad; tu propia tropa duda", ind: { tension: -4, legitimidad: 3 }, grp: { media: 0.1 },
          tit: "El presidente decretó feriado y llamó a la unidad nacional" },
        { t: "Visitarla en persona", pista: "Gesto humano; la foto vale oro", ind: { imagen: 3, tension: -2, legitimidad: 2 },
          tit: "La foto del día: el presidente visitó a su rival" },
        { t: "Mensaje breve y seguir con la agenda", pista: "Te acusarán de frialdad", ind: { imagen: -3, tension: 3 },
          tit: "Un comunicado de cuatro líneas: la reacción oficial al atentado", med: "paginasur" },
      ] },
  ],

  // ---------- Gobernación ----------
  gobernador: [
    { id: "cuasiProvincial", titulo: "Los comercios rechazan tus bonos", cond: s => s.ind.caja < 50,
      texto: "Los \"Patacones del Litoral\" que emitiste circulan con un 30% de descuento. El supermercado más grande de la capital colgó un cartel: \"Acá no se aceptan bonos ni promesas\".",
      opciones: [
        { t: "Rescatarlos con deuda", pista: "Fin del problema, más vencimientos", ind: { deuda: 8, imagen: 2, pobreza: -1 }, tit: "La provincia rescata sus bonos y se endeuda para hacerlo" },
        { t: "Obligar por ley a aceptarlos", pista: "Los comercios se rebelan", ind: { tension: 5, legitimidad: -3 }, tit: "Bonos por decreto: los comerciantes se rebelan" },
        { t: "Aceptarlos para pagar impuestos provinciales", pista: "Vuelven a la caja, sube la confianza", ind: { caja: -5, imagen: 2 }, tit: "Los bonos provinciales ya sirven para pagar Rentas" },
      ] },
    { id: "puebladaPetrolera", titulo: "Pueblada en la zona petrolera", cond: s => s.ind.desempleo > 7,
      texto: "Tras el cierre de una petrolera, cinco mil vecinos cortan la ruta en Cerro Bayo. Hay gomas quemadas, ollas populares y un cartel que dice \"Queremos al gobernador acá, no por Zoom\".",
      opciones: [
        { t: "Ir en persona a la ruta", pista: "Riesgo, pero te respetan", ind: { tension: -5, imagen: 3, caja: -4 }, tit: "El gobernador fue a la ruta y se sentó en la olla popular" },
        { t: "Plan de empleo provincial", pista: "Caro; destraba el conflicto", ind: { caja: -10, desempleo: -1, tension: -4 }, tit: "Plan de empleo para Cerro Bayo: se levanta el corte" },
        { t: "Desalojar la ruta con la policía", pista: "Orden; puede haber heridos", ind: { tension: 6, legitimidad: -4 }, dif: [{ en: 1, texto: "La represión en Cerro Bayo se vuelve noticia nacional.", ind: { imagen: -5 } }], tit: "Represión en la ruta petrolera" },
      ] },
    { id: "senadorRebelde", titulo: "\"Tu\" senador votó en contra", texto: "El senador nacional que pusiste en la lista votó contra la ley que te importaba. Dice que \"fue un error de botonera\". Es la tercera vez.",
      opciones: [
        { t: "Cortarle el teléfono y los fondos", pista: "Disciplina; puede romper", ind: { legitimidad: 1 }, fx: "relNacion:-5", tit: "El gobernador le soltó la mano a su senador" },
        { t: "Llamarlo a cenar a la residencia", pista: "Recomponés, pero queda la duda", ind: { caja: -1 }, tit: "Cena de reconciliación entre el gobernador y su senador díscolo" },
        { t: "Bancarlo en público", pista: "Lealtad; la Casa Rosada toma nota", ind: { imagen: -1 }, tit: "\"Fue un error de botonera\", repite el gobernador" },
      ] },
    { id: "nepotismoProv", titulo: "Tu cuñado, ministro", texto: "Un portal revela que tres de tus ministros son parientes: tu cuñado (Obras), tu prima (Turismo) y el ex novio de tu hermana (Deportes).",
      opciones: [
        { t: "Echarlos a todos", pista: "Navidad incómoda; buena prensa", ind: { legitimidad: 4, imagen: 2 }, tit: "El gobernador desarmó el \"gabinete familiar\"" },
        { t: "Defenderlos: \"son los más capaces\"", pista: "Nadie te cree", ind: { legitimidad: -4, imagen: -3 }, tit: "\"Son los mejores\": el gobernador defendió a sus parientes", med: "stream" },
        { t: "Echar solo al ex novio de tu hermana", pista: "Salomónico (y personal)", ind: { legitimidad: 1 }, tit: "Cayó el ministro de Deportes; la familia, intacta" },
      ] },
    { id: "pactoFiscal", titulo: "La Nación ofrece un pacto fiscal", texto: "La Casa Rosada ofrece adelantos de coparticipación si bajás Ingresos Brutos y apoyás el presupuesto nacional en el Congreso.",
      opciones: [
        { t: "Firmar el pacto", pista: "Caja hoy, menos autonomía", ind: { caja: 12 }, fx: "relNacion:15", tit: "La provincia firmó el pacto fiscal con la Nación" },
        { t: "Firmar con reservas y negociar obras", pista: "Intermedio", ind: { caja: 6 }, fx: "relNacion:5", tit: "Pacto fiscal \"con asterisco\": la provincia firma y pide obras" },
        { t: "Rechazarlo: \"la provincia no se vende\"", pista: "Popular en casa; la Nación castiga", ind: { imagen: 3 }, fx: "relNacion:-12", tit: "Portazo provincial al pacto fiscal" },
      ] },
  ],

  // ---------- Intendencia ----------
  intendente: [
    { id: "incendioBoliche", titulo: "Incendio en un boliche", unico: true,
      texto: "Una bengala incendió el techo de un local bailable durante un recital. Hay víctimas. El local tenía la habilitación vencida hace dos años y nadie de Inspecciones fue a controlar.",
      opciones: [
        { t: "Asumir la responsabilidad política y cesantear a Inspecciones", pista: "Duele; evita lo peor", ind: { imagen: -6, legitimidad: 3, tension: -2 }, tit: "El intendente asumió la responsabilidad política por la tragedia" },
        { t: "Cargarle todo al dueño del boliche", pista: "Los familiares van por vos", ind: { imagen: -8, legitimidad: -6, tension: 5 }, dif: [{ en: 1, texto: "El Concejo abre un juicio político por la tragedia del boliche.", ind: { legitimidad: -5, imagen: -3 } }], tit: "\"La culpa es del empresario\", dijo el intendente; los padres no le creen", med: "paginasur" },
        { t: "Clausurar todos los boliches sin habilitación", pista: "Señal fuerte; la noche se queja", ind: { imagen: -3, servicios: 2, tension: 2 }, tit: "Clausura masiva: la ciudad se queda sin noche" },
      ] },
    { id: "bacheElectoral", titulo: "El bache más famoso de la ciudad", texto: "Un bache en la avenida principal cumple un año: los vecinos le hicieron una torta, lo bautizaron \"El Intendente\" y tiene cuenta propia en redes con más seguidores que vos.",
      opciones: [
        { t: "Taparlo con acto y corte de cinta", pista: "Te van a cargar igual", ind: { caja: -1, servicios: 1, imagen: 1 }, tit: "El intendente inauguró un bache tapado. Con banda municipal" },
        { t: "Plan integral de bacheo", pista: "Caro pero se nota", ind: { caja: -6, servicios: 4, imagen: 3 }, tit: "Plan de bacheo: \"El Intendente\" fue el primero en desaparecer" },
        { t: "Reírse con los vecinos y sacarse una foto", pista: "Simpático; el bache sigue", ind: { imagen: 2, servicios: -1 }, tit: "El intendente posó con el bache y ganó seguidores" },
      ] },
    { id: "concejalCambia", titulo: "Un concejal se pasa a la oposición", texto: "El concejal Pacheco anunció que deja tu bloque \"por diferencias filosóficas\". Casualmente, la oposición le ofreció la presidencia del Concejo.",
      opciones: [
        { t: "Ofrecerle una secretaría para que vuelva", pista: "Vuelve, pero aprende a extorsionar", ind: { caja: -2 }, fx: "relLeg:5", tit: "Pacheco volvió al oficialismo con secretaría nueva" },
        { t: "Dejarlo ir y denunciar el pase", pista: "Perdés un voto, ganás relato", ind: { legitimidad: 2 }, tit: "\"Transfuguismo\": el intendente acusó a Pacheco" },
        { t: "Negociar con el resto de la oposición", pista: "Buscás reemplazo", fx: "relLeg:3", tit: "Tras el portazo de Pacheco, el intendente busca votos en la oposición" },
      ] },
    { id: "feriaFestival", titulo: "¿Traer a un artista caro para la fiesta de la ciudad?", texto: "El cantante melódico más famoso del país cobra una fortuna por cantar en la fiesta aniversario. La oposición dice que con eso se arreglan diez escuelas.",
      opciones: [
        { t: "Traerlo: la ciudad merece una fiesta", pista: "Te aplauden en el show, te critican al otro día", ind: { caja: -5, imagen: 3, tension: -2 }, tit: "Cien mil personas en la fiesta de la ciudad; la oposición sacó la calculadora" },
        { t: "Fiesta con artistas locales", pista: "Barato y simpático", ind: { caja: -1, imagen: 1 }, tit: "Una fiesta con sabor local y bandas del barrio" },
        { t: "Suspender la fiesta y arreglar escuelas", pista: "Responsable; algo amargo", ind: { servicios: 3, imagen: -1 }, tit: "Sin fiesta este año: la plata va a las escuelas" },
      ] },
    { id: "nombreCalle", titulo: "Pelea por el nombre de una calle", texto: "Un concejal propone rebautizar la avenida San Telmo con el nombre de un ex intendente que, dicen, \"hizo mucho por la ciudad\". Otros recuerdan que también hizo mucho por su cuenta bancaria.",
      opciones: [
        { t: "Aprobar el cambio de nombre", pista: "Contentás al partido; los vecinos se burlan", ind: { legitimidad: -2 }, fx: "relLeg:4", tit: "La avenida cambia de nombre y los vecinos siguen diciéndole San Telmo" },
        { t: "Consulta popular por el nombre", pista: "Participación; puede ganar un nombre absurdo", ind: { caja: -1, legitimidad: 2 }, dif: [{ en: 1, texto: "En la consulta ganó \"Avenida Bache Eterno\". El Concejo dice que no es vinculante.", ind: { imagen: 1 } }], tit: "Consulta vecinal para bautizar la avenida: todo puede pasar" },
        { t: "Vetarlo: \"hay cosas más urgentes\"", pista: "Sensato; el concejal se ofende", ind: { imagen: 1 }, fx: "relLeg:-3", tit: "\"Primero las cloacas\": el intendente vetó el cambio de nombre" },
      ] },
  ],

  // ---------- Bloque legislativo ----------
  legislador: [
    { id: "sobornosSenado", titulo: "Rumores de sobornos por una ley", texto: "Un senador de otro bloque dice en una radio que \"hubo Banelco\" para aprobar la última reforma laboral. Tu bloque la votó.",
      opciones: [
        { t: "Pedir una comisión investigadora", pista: "Imagen; tus aliados se ponen nerviosos", fx: { imagen: 5, influencia: -3, disciplina: -2 }, tit: "Un bloque pide investigar los sobornos en el Senado" },
        { t: "Negar todo y pedir pruebas", pista: "El bloque te banca; la prensa no", fx: { disciplina: 3, imagen: -4 }, tit: "\"Que muestren las pruebas\": el bloque negó los sobornos", med: "paginasur" },
        { t: "Llamarse a silencio", pista: "Esperar que pase", fx: { imagen: -1 }, tit: "Silencio de radio en el bloque tras la denuncia de sobornos" },
      ] },
    { id: "dormidoRecinto", titulo: "Un diputado se durmió en plena sesión", texto: "Una cámara de la transmisión enfocó a un diputado de tu bloque durmiendo durante el debate del presupuesto. Ya es meme y alguien le puso música de cuna.",
      opciones: [
        { t: "Pedirle que pida disculpas", pista: "Se ríe todo el país un día más", fx: { imagen: -1 }, tit: "El diputado dormilón pidió disculpas: \"estaba meditando\"", med: "stream" },
        { t: "Usarlo a favor: \"trabajamos hasta tarde\"", pista: "Algunos te creen", fx: { imagen: 1, disciplina: 1 }, tit: "\"Sesionamos 20 horas\": el bloque defendió la siesta" },
        { t: "Sacarlo de la comisión de Presupuesto", pista: "Ejemplar; se ofende", fx: { imagen: 2, disciplina: -2 }, tit: "Castigo al dormilón: lo sacaron de Presupuesto" },
      ] },
    { id: "candidatoTesti", titulo: "Una candidata testimonial", texto: "El gobernador quiere encabezar tu lista con una figura popular de la televisión que ya avisó que no piensa asumir la banca.",
      opciones: [
        { t: "Aceptar: suma votos", pista: "Más bancas, menos prestigio", fx: { influencia: 4, imagen: -3 }, tit: "Candidata testimonial: va a la lista pero no a la banca" },
        { t: "Rechazarla en público", pista: "El gobernador se enoja", fx: { imagen: 4, disciplina: -3, recursos: -1 }, tit: "El jefe de bloque dijo no a las candidaturas testimoniales" },
        { t: "Pedir que firme ante escribano que va a asumir", pista: "Ingenioso; ella dice que sí y después veremos", fx: { imagen: 1 }, tit: "La candidata firmó ante escribano. \"Después veremos\", dijo" },
      ] },
    { id: "pasillosLobby", titulo: "Un lobbista te espera en el pasillo", texto: "El representante de una cámara empresaria te invita a un \"almuerzo de trabajo\" en un restaurante caro. Quiere un artículo a medida en la ley de presupuesto.",
      opciones: [
        { t: "Ir al almuerzo y escuchar", pista: "Recursos para el bloque; riesgo de foto", fx: { recursos: 2, imagen: -2 }, tit: "Almuerzo de lobby: el jefe de bloque pidió postre" },
        { t: "Recibirlo en el despacho con la agenda pública", pista: "Transparencia", fx: { imagen: 2 }, tit: "Reunión con lobbistas, en agenda pública y con acta" },
        { t: "No recibirlo", pista: "Nada cambia", fx: {}, tit: "Al lobbista no lo atendieron; dice que volverá" },
      ] },
  ],
};

// ---------- Sumar el contenido a los mazos del juego ----------
(function sumarNarrativa() {
  const agregar = (mazo, lista) => { if (!mazo) return; for (const d of lista) if (!mazo.find(x => x.id === d.id)) mazo.push(d); };
  if (typeof DILEMAS !== "undefined") agregar(DILEMAS, NARRATIVA.presidente);
  if (typeof DILEMAS_LOCAL !== "undefined") { agregar(DILEMAS_LOCAL.gobernador, NARRATIVA.gobernador); agregar(DILEMAS_LOCAL.intendente, NARRATIVA.intendente); }
  if (typeof DILEMAS_BLOQUE !== "undefined") agregar(DILEMAS_BLOQUE, NARRATIVA.legislador);
})();

// ---------- Titulares: la prensa reacciona a cada decisión ----------
function titularDeOpcion(d, op) {
  if (!d || !op || !op.tit || typeof titular !== "function") return "";
  const m = (op.med && MEDIOS.find(x => x.id === op.med)) || R.pick(MEDIOS);
  titular(m.nombre, op.tit);
  return `${m.nombre}: «${op.tit}»`;
}
function conTitular(orig, buscar) {
  return function (idx, opIdx) {
    const d = buscar(idx), op = d && d.opciones[opIdx];
    const r = orig(idx, opIdx);
    const t = titularDeOpcion(d, op);
    if (t && r && typeof r === "object") r.msg = ((r.msg || "") + " " + t).trim();
    return r;
  };
}
// Las búsquedas leen el expediente antes de resolverlo; si ya estaba resuelto, el original no hace nada y no hay titular.
resolverExpediente = conTitular(resolverExpediente, i => { const e = S.expedientes && S.expedientes[i]; return e && !e.resuelto ? DILEMAS.find(x => x.id === e.id) : null; });
resolverExpLocal = conTitular(resolverExpLocal, i => { const e = S.expedientesLocal && S.expedientesLocal[i]; return e && !e.resuelto ? DILEMAS_LOCAL[S.cfg.objetivo].find(x => x.id === e.id) : null; });
resolverExpBloque = conTitular(resolverExpBloque, i => { const e = S.expLeg && S.expLeg[i]; return e && !e.resuelto ? DILEMAS_BLOQUE.find(x => x.id === e.id) : null; });
