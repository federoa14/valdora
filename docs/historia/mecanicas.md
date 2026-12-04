# De la historia al juego: mecánicas para Valdora

Departamento de Historia → para el Departamento de Innovación.

Cada propuesta trae: **origen histórico** (solo para el equipo, nunca en
pantalla), **nombre ficticio** para el juego, **cómo funciona** y, cuando es
un expediente, **efectos en el formato de `js/dilemas.js`**
(`ind`, `act`, `grp`, `gob`, `dif`). Los valores son una primera
calibración: hay que balancearlos con `npm test`.

Claves usadas, tal como existen hoy en el código:

- `ind`: inflacion, desempleo, crecimiento, pobreza, deficit, deuda,
  reservas, inseguridad, imagen, legitimidad, tension
- `act`: cgt, campo, industria, mercados, movimientos, iglesia, fuerzas,
  prensa, corte, fmi, norte
- `grp`: jovenes, jubilados, trabajadores, informales, media, campo,
  empresarios, estatales

Prioridad: **A** = alto impacto y fácil de sumar con lo que ya existe;
**B** = requiere un sistema nuevo chico; **C** = sistema nuevo grande.

Lo que **ya está en el juego** y no se repite acá: paro docente, tarifas,
provincia sin sueldos, carapintadas, corrida, fondos buitre, gatillo fácil,
vacante en la Corte, vicepresidente que critica, toma de tierras, papelera,
pandemia, Mundial, sequía, saqueos, cacerolazo, eras 1983/1989/2001/2015/hoy.

---

> **Estado (dic-2026)**: implementados en `js/historia_elec.js` (voto bronca, coalición,
> entrega anticipada, PASO de medio término con corrida, pacto y bajarse del balotaje) y
> `js/historia_elec2.js` (corrida tras las PASO presidenciales y rival de la IA que se baja
> del balotaje).

## 1. Sistemas nuevos (reglas)

### 1.1 Luna de miel del plan de estabilización — **A**
- **Origen**: Austral (1985), Convertibilidad (1991), ajuste de 2024.
- **En el juego**: al lanzar un plan (ya existen en `v03.js`), la inflación
  baja fuerte durante 6–12 meses y el oficialismo recibe un **bono de voto
  en la próxima elección** (+4 a +8 puntos en medio término). Si el déficit
  sigue alto, a los 18–30 meses llega el **rebote**: inflación al doble de la
  previa, imagen −10. Si el déficit se corrige, el plan se consolida.
- **Por qué**: es el ciclo más repetido de la historia y premia planificar.

### 1.2 Ancla cambiaria y su fragilidad — **B**
- **Origen**: tablita (1978–81), Convertibilidad (1991–2001).
- **En el juego**: régimen "Paridad fija por ley". Inflación casi cero,
  pero cada **shock externo** (ver eventos 3.x) resta reservas y suma
  desempleo en vez de inflación. Salir de la paridad requiere ley y produce
  un evento de crisis bancaria si las reservas están bajas.

### 1.3 Voto bronca y antisistema — **A**
- **Origen**: legislativas 2001 (récord de blanco/nulo), "que se vayan
  todos", irrupción de outsiders (2023).
- **En el juego**: nuevo indicador **confianza en los partidos** (0–100) que
  baja con escándalos, crisis y promesas incumplidas. Debajo de 35: sube el
  voto blanco/nulo, los partidos tradicionales pierden 1 punto por cada 3 de
  caída, y aparece (o crece) un **candidato antisistema** manejado por la IA.
  El jugador también puede jugar como antisistema: bonus en redes y jóvenes,
  sin estructura de fiscales.

### 1.4 Coalición con socios que pueden irse — **A**
- **Origen**: Alianza 1999–2001 (renuncia del vice), Cambiemos, Frente de
  Todos 2021 (cartas y renuncias).
- **En el juego**: si el jugador gana en coalición, cada socio tiene
  **lealtad** (0–100) y una **línea roja** (ej.: "no a recortar
  universidades", "no a acuerdos con el Fondo"). Cruzar la línea roja baja
  lealtad −25. Debajo de 20 el socio **rompe**: se lleva su bloque, sus
  ministros renuncian y el vice (si es del socio) pasa a la oposición.

### 1.5 Doble comando — **B**
- **Origen**: 2019–2023, vicepresidenta con más votos propios que el
  presidente.
- **En el juego**: si el jugador llega por el **dedo** de un líder (ver
  1.10), ese líder conserva una "porción del gabinete" y el control de
  parte del bloque. Si la imagen del jugador cae y el líder está mejor,
  aparece el dilema "Cartas públicas" (ver 2.14).

### 1.6 Entrega anticipada y sucesión — **A**
- **Origen**: Alfonsín 1989 (entrega seis meses antes), De la Rúa 2001
  (renuncia), Duhalde 2002 (adelanta elecciones).
- **En el juego**: cuando legitimidad < 15 y tensión > 85, en vez de
  "perder" el jugador recibe un expediente: **resistir** (riesgo alto de
  caída con final malo), **adelantar elecciones** (final "salida ordenada",
  conserva prestigio para seguir la carrera) o **renunciar**. Si cae, la
  **Asamblea Legislativa** elige sucesor: podría ser un **escenario
  jugable** ("Asumís elegido por la Asamblea en plena crisis").

### 1.7 Viento de cola y viento de frente — **A**
- **Origen**: súper ciclo de la soja 2003–2011, caída de precios en 2014,
  tasas altas de la Fed en 1980–82 y 2018.
- **En el juego**: ya hay precios que fluctúan (`mundo.js`). Propuesta:
  que los **ciclos duren años** (no meses) y que la Cancillería/portal
  muestre un pronóstico de "viento" con incertidumbre. Si el jugador gasta
  todo el excedente en la bonanza, queda gasto rígido cuando se termina.

### 1.8 Estadísticas intervenidas — **B**
- **Origen**: intervención del INDEC (2007–2015).
- **En el juego**: medida "Intervenir el Instituto de Estadística". La
  inflación **oficial** baja (encuestas y prensa oficialista la usan), pero
  aparece una **inflación de consultoras** y una brecha entre ambas. La
  brecha suma desconfianza de mercados (`act.mercados −`) y el Fondo la
  castiga en las revisiones. Normalizar el instituto más tarde revela la
  inflación real de golpe.

### 1.9 Cepo y dólar paralelo — **A** (si no existe ya)
- **Origen**: 2011–2015 y 2019–2025.
- **En el juego**: cepo frena la caída de reservas, pero crea **brecha**
  (dólar paralelo). Brecha > 50% → exportadores retienen la cosecha
  (`reservas −`), inflación +, clase media enojada (`grp.media −`). Salir
  del cepo de golpe → salto de inflación de 2–3 meses.

### 1.10 Formas de elegir candidato — **A** (ampliar lo existente)
El juego ya tiene avales, dedo, cerrada y PASO. Variantes históricas:
- **Interna abierta partidaria** (PJ 1988): el candidato del interior le
  gana al aparato con carisma. Bonus a carisma y recorridas.
- **Neolemas / sin internas** (2003): el partido no resuelve la interna y
  van **tres candidatos del mismo espacio** a la general. Divide el voto.
- **Dedo invertido** (2019): el líder con más votos baja a vice y elige
  a un candidato moderado. El jugador puede *ser* el elegido (fácil de
  ganar, después tiene doble comando) o *hacer* la jugada.
- **Candidaturas testimoniales** (2009): un intendente o gobernador
  encabeza la lista legislativa para arrastrar votos y después no asume.
  Suma votos, pero la prensa lo castiga (imagen −) y el bloque pierde ese
  arrastre después.
- **PASO como encuesta oficial** (2019): el resultado de las PASO mueve
  mercados. Si el oficialismo pierde por más de 10 puntos, **corrida
  post-PASO** automática.

### 1.11 Desdoblamiento de elecciones — **A**
- **Origen**: provincias que separan su elección de la nacional
  (Buenos Aires 2025, muchas provincias desde los 90).
- **En el juego**: ya existe el expediente `desdoblar`. Propuesta: que el
  resultado provincial desdoblado **mueva la intención de voto nacional**
  (±3 puntos al ganador) y los mercados, como una "elección anticipo".

### 1.12 Reforma de las reglas electorales — **B**
- **Origen**: reforma de 1994 (balotaje 45/40+10, tercer senador),
  PASO (2009), Boleta Única de Papel (2025), proyecto de eliminar PASO
  (2026).
- **En el juego**: proyectos de ley que cambian el sistema: **boleta
  única** (baja el valor de los fiscales y del aparato, sube el de la
  imagen), **eliminar PASO**, **ficha limpia** (candidatos con condena en
  segunda instancia no pueden competir: afecta también a rivales IA),
  **reelección** (reforma constitucional con 2/3 y convencional).

### 1.13 Pacto entre rivales para reformar la Constitución — **C**
- **Origen**: Pacto de Olivos (1993).
- **En el juego**: el presidente que quiere reelección negocia con el
  líder opositor un **"núcleo de coincidencias"**: elige 3 de 6 cláusulas
  (reelección, jefe de gabinete, tercer senador, consejo de la
  magistratura, autonomía de la capital, límites a los decretos). Cada
  cláusula da algo a uno y a otro. Elección de convencionales.

### 1.14 Ampliar o purgar la Corte — **B**
- **Origen**: ampliación a 9 (1990), juicio político a la Corte (2003),
  jueces por decreto (2015), intentos de ampliación (2020–2023).
- **En el juego**: dos medidas nuevas: **ampliar la Corte por ley**
  (mayoría simple, control de fallos; `legitimidad −8`, `act.corte` y
  `act.prensa` en contra, causa por "mayoría automática" que reaparece en
  la próxima gestión) y **juicio político a los jueces** (2/3 en Diputados
  y Senado; si sale, `legitimidad +` con la mayoría y libera vacantes).

### 1.15 Grupos sociales que nacen y se apagan — **C**
- **Origen**: piqueteros (1996), asambleas barriales (2001), clubes de
  trueque, autoconvocados del campo (2008), economía de plataformas.
- **En el juego**: cuando un indicador cruza un umbral sostenido
  (desempleo > 15% por 12 meses), aparece un **nuevo actor**
  ("Movimiento de Desocupados") con su propia agenda y forma de protesta
  (cortes de ruta). Si el indicador baja, el actor se institucionaliza o
  se apaga.

---

## 2. Expedientes (dilemas de gobierno)

Formato listo para copiar a `DILEMAS`. Los textos son ficticios.

### 2.1 "Ajuste de golpe" — **A**
Origen: Rodrigazo (1975).
```js
{ id: "ajusteGolpe", titulo: "Tu ministro propone un ajuste de shock", peso: 2,
  cond: s => s.ind.deficit > 4,
  texto: "Devaluar 100% y aumentar tarifas y combustibles el mismo día. 'Es ahora o nunca', dice el ministro.",
  opciones: [
    { t: "Aplicarlo completo", pista: "Arregla las cuentas y puede desatar un paro general",
      ind: { deficit: -2, inflacion: 6, tension: 10, imagen: -6 }, act: { mercados: 20, fmi: 15, cgt: -30 },
      grp: { trabajadores: -0.5, jubilados: -0.4, empresarios: 0.2 },
      dif: [{ en: 1, texto: "La CGT para 48 horas contra el ajuste. Hasta tus propios sindicatos marchan.", ind: { tension: 6, crecimiento: -0.5 } }] },
    { t: "Hacerlo en cuotas durante un año", pista: "Más lento, menos costo social",
      ind: { deficit: -0.8, inflacion: 2, tension: 3 }, act: { mercados: 5, cgt: -8 } },
    { t: "Rechazarlo y cambiar al ministro", pista: "Sin costo hoy, la crisis queda",
      ind: { imagen: 1 }, act: { mercados: -15 },
      dif: [{ en: 2, texto: "Sin ajuste, la presión sobre el dólar se vuelve inmanejable.", ind: { reservas: -2000, inflacion: 3 } }] },
  ] },
```

### 2.2 "Retenciones móviles" — **A**
Origen: conflicto del campo (2008).
```js
{ id: "retencionesMoviles", titulo: "Retenciones que suben con el precio", peso: 2,
  texto: "Con la soja récord, Economía propone que las retenciones suban automáticamente con el precio internacional.",
  opciones: [
    { t: "Firmar la resolución", pista: "Mucha plata para el Tesoro... si el campo lo acepta",
      ind: { deficit: -1, reservas: 1500 }, act: { campo: -40, prensa: -10 }, grp: { campo: -0.8, media: -0.2 },
      dif: [{ en: 1, texto: "El campo corta las rutas. Faltan alimentos en las góndolas y las cacerolas suenan en las ciudades.", ind: { tension: 8, inflacion: 1, imagen: -5 } },
            { en: 3, texto: "La resolución llega al Senado y se define por un voto.", fx: "desempateVice" }] },
    { t: "Mandarlo como ley al Congreso", pista: "Más legítimo, menos seguro",
      ind: { legitimidad: 2 }, act: { campo: -15 }, fx: "proyectoRetenciones" },
    { t: "Descartarlo", pista: "Paz con el campo, menos caja", act: { campo: 10 } },
  ] },
```
`fx: "desempateVice"`: el voto del vicepresidente decide. Si la lealtad del
vice es baja, vota en contra: derrota política enorme (`imagen −8`,
`legitimidad −5`) y el vice queda como líder opositor.

### 2.3 "Indulto" — **B**
Origen: indultos (1989–1990), leyes de Punto Final y Obediencia Debida.
Opciones: indultar (fuerzas +30, legitimidad −10, organismos de derechos
humanos y jóvenes en contra), continuar los juicios (fuerzas −20, riesgo de
levantamiento), ley que limita los juicios (punto intermedio, desgaste en
ambos lados).

### 2.4 "Privatizar la empresa estatal" — **A**
Origen: privatizaciones 1990–1993; reestatizaciones 2008–2012.
Opciones: privatizar a precio bajo (reservas +, deuda −, estatales −0.6,
riesgo de escándalo por sobreprecio en la licitación), privatizar con
licitación transparente (más lento, menos plata), mantener estatal y
sanearla (déficit +). Espejo: **estatizar** una empresa privatizada
(mercados −25, legitimidad + con la base, juicio internacional diferido a
6–8 años: `dif` con multa en dólares).

### 2.5 "Canje compulsivo de depósitos" — **A**
Origen: Plan Bonex (1990), corralito (2001).
```js
{ id: "canjeDepositos", titulo: "Los bancos no tienen los dólares", peso: 1,
  cond: s => s.ind.reservas < 3000,
  texto: "Si los ahorristas siguen retirando, cae el sistema financiero esta semana.",
  opciones: [
    { t: "Limitar los retiros (\"cerco\")", pista: "Salva a los bancos y enfurece a la clase media",
      ind: { reservas: 2000, imagen: -12, tension: 12, crecimiento: -3 }, grp: { media: -1, jubilados: -0.5 },
      dif: [{ en: 1, texto: "Cacerolazos en todas las ciudades. Los ahorristas golpean las puertas de los bancos.", ind: { tension: 8, legitimidad: -6 } }] },
    { t: "Canjear plazos fijos por bonos a 10 años", pista: "Corta la sangría de un saque",
      ind: { reservas: 3000, inflacion: -3, imagen: -8, crecimiento: -4 }, grp: { media: -0.8 }, act: { mercados: -10 } },
    { t: "Pedir un rescate al Fondo", pista: "Plata ya, condiciones después",
      ind: { reservas: 5000, deuda: 5 }, act: { fmi: 10 }, fx: "fondoExige" },
  ] },
```

### 2.6 "Sobornos en el Senado" — **A**
Origen: caso de los sobornos por la reforma laboral (2000).
Disparo: el jugador usó "operativo compra" (ya existe en
`legislador.js`) o aprobó una ley con votos de último momento. Un
periodista lo revela. Opciones: negar todo (legitimidad −, causa judicial),
entregar al funcionario que pagó (renuncia de un ministro amigo; el socio
de coalición exige más), proponer una ley de transparencia (cuesta tiempo
de agenda). Si el vice es de otro partido de la coalición, renuncia.

### 2.7 "Recorte a las universidades" — **A**
Origen: López Murphy (2001), marchas federales universitarias (2024).
Opciones: recortar (déficit −0.4; `dif` marcha federal masiva: imagen −6,
jóvenes −0.6, media −0.3; si hay socio de coalición con esa línea roja,
lealtad −25), congelar presupuesto (desgaste lento), aumentar (déficit +).

### 2.8 "Veto y el tercio" — **A**
Origen: vetos a jubilaciones y universidades sostenidos (2024).
Cuando el jugador veta una ley popular y la oposición busca los 2/3:
opciones para **retener el tercio**: dar obras a gobernadores
(`gob +`, déficit +), cargos a legisladores puntuales (riesgo de
escándalo "los héroes"), o dejar que insistan (derrota política, pero sin
costo de escándalo).

### 2.9 "Fiesta en la residencia" — **A**
Origen: fiesta en Olivos durante la cuarentena (2020–2021),
vacunatorio VIP (2021).
Solo se dispara si hay restricciones activas (pandemia, emergencia).
Castigo multiplicado: imagen −10, legitimidad −6. Opciones: pedir perdón
en cadena nacional (imagen −3 extra hoy, se recupera más rápido), negar
(si hay foto, segundo golpe a los 2 meses), echar al funcionario
responsable (si es el ministro de Salud, cae una política central).

### 2.10 "Cuasimonedas provinciales" — **B**
Origen: Patacones, Lecops y otras (2001–2003).
Para gobernador: sin caja para sueldos, opción de emitir bonos
provinciales. Paga sueldos (tensión −), pero comercio local los toma con
descuento (inflación local +), la Nación exige rescatarlos después (`dif`).
Para presidente: muchas provincias emiten → rescatarlas con un bono
nacional (déficit +) o dejarlas (tensión +, gobernadores en contra).

### 2.11 "Intervenir el instituto de estadística" — **B** → ver 1.8.

### 2.12 "Atentado contra un edificio comunitario" — **B**
Origen: embajada de Israel (1992), AMIA (1994).
Evento grave con dilema de seguimiento: investigación con fiscal
independiente (lento, `legitimidad +` a largo plazo), encubrimiento por
presión de servicios de inteligencia (escándalo diferido en 5–10 años),
acuerdo internacional con el país sospechoso (Cancillería: alianza vs.
escándalo interno).

### 2.13 "La muerte del fiscal" — **C**
Origen: caso Nisman (2015).
Un fiscal que investigaba al gobierno aparece muerto antes de declarar
ante el Congreso. Imagen −8, tensión +8, polarización máxima: la prensa
afín y opositora cuentan historias opuestas. Opciones de comunicación
(hipótesis de suicidio, de crimen, silencio) con efectos distintos según
grupos.

### 2.14 "Cartas públicas" — **B**
Origen: cartas de la vicepresidenta tras la derrota de 2021.
Disparo: derrota en elección de medio término con doble comando (1.5).
Opciones: ceder el gabinete que pide el líder (lealtad +, imagen −,
pierde autonomía), resistir (renuncian en bloque 4 ministros, se arma un
nuevo gabinete sin experiencia, gestión −), romper (el líder se lleva
medio bloque).

### 2.15 "Plan platita" — **A**
Origen: gasto preelectoral (2021, 2023, y muchos años electorales).
Seis meses antes de una elección: bonos, exención de impuestos, devolución
del IVA. Intención de voto +3 a +6, déficit +1.5. `dif` a 3–6 meses
después de la elección: inflación +4, reservas −.

### 2.16 "La re-reelección" — **B**
Origen: intentos de re-reelección (Menem 1998, "Cristina eterna" 2012–13).
En el último año del segundo mandato: impulsar una interpretación o
reforma para un tercer mandato. Requiere Corte afín o 2/3. Efectos: base
propia +, legitimidad −10, nace un disidente del propio partido que funda
partido (rival IA nuevo con parte de tu voto).

### 2.17 "Bajarse del balotaje" — **A**
Origen: 2003.
Si el jugador sale **primero** en la general pero las encuestas de
balotaje dan derrota por más de 15 puntos: opción de retirarse. No gana,
pero el ganador asume con legitimidad −20 (útil en modo carrera para
volver en 4 años). Al revés: un rival IA puede bajarse y el jugador asume
con legitimidad baja.

### 2.18 "Pacto de balotaje" — **A**
Origen: acuerdo de 2023 con la tercera fuerza.
Entre primera y segunda vuelta: ofrecer al tercero cargos (ministerios),
un programa común o nada. Transfiere un porcentaje de sus votantes según
afinidad ideológica, pero el tercero entra a la coalición con línea roja
propia (1.4).

### 2.19 "Juicio político a la Corte" — **B** → ver 1.14.

### 2.20 "Rescate de la potencia aliada" — **B**
Origen: salvataje del Tesoro de la potencia del norte (2025); préstamo
récord del Fondo (2018).
Antes de una elección con corrida: un aliado ofrece un swap a cambio de
alineamiento (votos en organismos, limitar inversiones del rival
geopolítico). Reservas +, mercados +, `act.norte +`; la potencia del este
se enoja (Cancillería) y la oposición lo usa en campaña (soberanía).

---

## 3. Eventos aleatorios (sin dilema, o con reacción rápida)

| Id sugerido | Nombre en el juego | Origen | Efecto principal |
|---|---|---|---|
| `tequila` | Contagio de la crisis del Golfo | Efecto Tequila 1995 | reservas −, desempleo +; peor con paridad fija |
| `crisisAsiatica` | Pánico en los mercados del Pacífico | 1997–98 | mercados −, tasa de deuda + |
| `devaluaVecino` | El gran vecino devalúa | Brasil 1999 | industria −, exportaciones −, desempleo + |
| `tasasNorte` | La Reserva del Norte sube tasas | 1980–82, 2018 | deuda +, reservas −, ya existe parcialmente (`tasas`) |
| `bancoQuiebra` | Quiebra un banco grande | BIR 1980 | reservas −, tensión +, la Nación decide rescatar o no |
| `piqueteRuta` | Pueblada petrolera en el sur | Cutral Có 1996 | nace el actor piquetero si el desempleo es alto |
| `asesinatoFotografo` | Asesinan a un reportero gráfico | caso Cabezas 1997 | prensa en contra, investigación a un empresario aportante |
| `explosionFabrica` | Explota una fábrica militar | Río Tercero 1995 | escándalo de venta de armas diferido |
| `tragediaTren` | Choque de un tren en hora pico | Once 2012 | causa por subsidios mal controlados, imagen −, transporte |
| `incendioBoliche` | Incendio en un local bailable | Cromañón 2004 | para intendente: juicio político, el jefe de gobierno cae |
| `ataqueCuartel` | Copan un cuartel | La Tablada 1989 | fuerzas +, derechos humanos, tensión + |
| `masacrePuente` | Mueren dos manifestantes en un puente | Avellaneda 2002 | legitimidad −15, posible adelanto electoral |
| `atentadoLider` | Atentado contra un líder político | 2022 | tensión +, solidaridad transversal, imagen del atacado + |
| `escandaloCripto` | El presidente promociona una moneda digital | 2025 | imagen −, causa judicial, pedido de juicio político |
| `audiosCoimas` | Se filtran audios de un funcionario | 2025 | escándalo de corrupción en el área de salud/discapacidad |
| `quemaCajon` | Un dirigente quema un cajón en el cierre de campaña | 1983 | error de campaña: −3 puntos al partido del dirigente |

`quemaCajon` es un **evento de campaña**: debería entrar en el motor de
campaña, no en el despacho. `escandaloCripto` y `audiosCoimas` pegan más
fuerte si caen en los meses previos a una elección.

---

## 4. Escenarios sugeridos (eras nuevas)

Además de las 5 eras actuales:

1. **1973: el regreso del líder** — El partido proscripto vuelve. Pacto
   social de precios y salarios, violencia política, el líder envejece.
2. **1982: después de la guerra** — Un régimen militar derrotado negocia la
   salida. La oposición está en la multipartidaria. Juego de transición.
3. **1991: la paridad fija** — Inflación cero recién lograda. El desafío:
   sostenerla sin destruir el empleo, con shocks externos cada año.
4. **Asamblea Legislativa 2001** — Asumís elegido por el Congreso en medio
   de la crisis, sin votos propios. Objetivo: llegar a elecciones.
5. **2008: guerra con el campo** — Viento de cola, superávit, pero las
   retenciones móviles están por estallar.

---

## 5. Recomendaciones para el balance

- **Ganar elecciones**: la historia muestra que el oficialismo gana cuando
  (a) la inflación del año electoral baja, (b) el salario real sube o (c)
  la oposición va dividida. Sugerencia de diseño: que el jugador vea estas
  tres palancas explícitas en la pantalla de encuestas ("viento a favor:
  inflación bajando; viento en contra: oposición unida").
- **Que la caída no sea el único final malo**: entrega anticipada y
  adelanto electoral son salidas con prestigio parcial.
- **Las crisis grandes deberían ser raras** (1 cada 10–15 años de juego),
  pero los shocks chicos frecuentes.
- **Ningún plan es eterno**: todo ancla, cepo o subsidio tiene una
  duración natural y un costo diferido.
