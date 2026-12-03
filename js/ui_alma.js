// =============================================================
//  VALDORA - "Que tenga alma"
//  Retratos generados, expedientes en formato carta con pista de
//  impacto, termómetro de tensión social y la voz del Operador.
//  Solo interfaz: no toca el motor.
// =============================================================

// ---------- Retratos generados por semilla (SVG en línea, sin imágenes) ----------
function semillaDe(txt) { let h = 2166136261; for (const ch of String(txt)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function azarDe(seed) { let s = seed || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 10000) / 10000; }; }

const PIELES = ["#f2d3b3", "#e5b98f", "#c99468", "#a8734b", "#7d5236", "#f6dcc4"];
const PELOS = ["#2b1d14", "#4a3020", "#7a5230", "#b08850", "#c9c3b8", "#1a1a1a", "#8c3b1f"];
const ROPAS = ["#24395e", "#3a3f4a", "#5b2a3a", "#2f4a3a", "#4a3b2a", "#1e2a44"];

function retratoSVG(nombre, tam = 40, color = null) {
  const r = azarDe(semillaDe(nombre));
  const piel = PIELES[Math.floor(r() * PIELES.length)], pelo = PELOS[Math.floor(r() * PELOS.length)], ropa = ROPAS[Math.floor(r() * ROPAS.length)];
  const estilo = Math.floor(r() * 5), anteojos = r() < 0.3, barba = r() < 0.22, cara = 13 + r() * 2.5, canas = r() < 0.2;
  const cabello = canas ? "#cfcac2" : pelo;
  const pelos = [
    `<path d="M${32 - cara} 26 q0 -14 ${cara} -14 q${cara} 0 ${cara} 14 q-4 -8 -${cara} -8 q-${cara - 4} 0 -${cara} 8z" fill="${cabello}"/>`,
    `<path d="M${31 - cara} 30 q-2 -18 ${cara + 1} -19 q${cara + 2} 1 ${cara} 19 l-3 -9 q-${cara - 3} -5 -${2 * cara - 6} 0z" fill="${cabello}"/>`,
    `<path d="M${30 - cara} 40 q-4 -28 ${cara + 2} -29 q${cara + 4} 1 ${cara} 29 l-3 0 q1 -18 -${cara - 1} -20 q-${cara - 2} 2 -${cara - 1} 20z" fill="${cabello}"/>`,
    `<path d="M${33 - cara} 22 q4 -9 ${cara - 1} -9 q${cara - 4} 0 ${cara - 2} 9z" fill="${cabello}"/>`,
    `<path d="M${32 - cara} 25 q2 -13 ${cara} -13 q${cara - 2} 0 ${cara} 13 q-3 -5 -6 -5 q-${cara - 6} -3 -${2 * cara - 6} 5z" fill="${cabello}"/>`,
  ][estilo];
  const corbata = color ? `<path d="M30 52 l2 -3 l2 3 l-1 9 l-1 1 l-1 -1z" fill="${color}"/>` : "";
  return `<svg class="retrato" viewBox="0 0 64 64" width="${tam}" height="${tam}" aria-hidden="true">
    <rect width="64" height="64" rx="32" fill="#1b3150"/>
    <path d="M10 64 q2 -16 22 -16 q20 0 22 16z" fill="${ropa}"/><path d="M26 48 l6 7 l6 -7z" fill="#e9edf3"/>${corbata}
    <rect x="28" y="38" width="8" height="9" rx="3" fill="${piel}"/>
    <ellipse cx="32" cy="29" rx="${cara}" ry="${cara + 2}" fill="${piel}"/>
    ${barba ? `<path d="M${32 - cara + 2} 32 q${cara - 2} 14 ${2 * cara - 4} 0 q-2 8 -${cara - 2} 9 q-${cara - 4} -1 -${cara - 2} -9z" fill="${cabello}" opacity=".85"/>` : ""}
    ${pelos}
    <circle cx="27" cy="29" r="1.5" fill="#1d1d1d"/><circle cx="37" cy="29" r="1.5" fill="#1d1d1d"/>
    ${anteojos ? `<g fill="none" stroke="#111" stroke-width="1.2"><circle cx="27" cy="29" r="4"/><circle cx="37" cy="29" r="4"/><path d="M31 29h2"/></g>` : ""}
    <path d="M28.5 36 q3.5 2.2 7 0" stroke="#7a3d2e" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

// las barras de encuesta llevan la cara del candidato
barras = function (datos, max = null) {
  const arr = Object.entries(datos).sort((a, b) => b[1] - a[1]);
  const m = max || Math.max(...arr.map(x => x[1]), 1);
  return arr.map(([id, v]) => {
    const c = S.candidatos.find(x => x.id === id);
    const P = PARTIDOS[c.partido];
    return `<div class="barra"><span title="${esc(P.nombre)}" class="con-retrato">${retratoSVG(c.nombre, 24, P.color)}<span>${c.esJugador ? "<b>" : ""}${esc(c.nombre)}${c.esJugador ? "</b>" : ""} <span class="muted small">${P.corto}</span></span></span><div class="track"><div class="fill" style="width:${100 * v / m}%;background:${P.color}"></div></div><span class="v">${fmt(v)}%</span></div>`;
  }).join("");
};

// ---------- Expedientes en formato carta ----------
const QUIEN_TRAE = [
  [/provincia|gobernador|intendente|coparticip|ATN/i, "Ministerio del Interior", "Ministro del Interior"],
  [/paritaria|docente|estatal|gremio|paro/i, "Secretaría de Trabajo", "Secretario de Trabajo"],
  [/tarifa|energ|petr|gas|luz/i, "Ministerio de Energía", "Secretaria de Energía"],
  [/deuda|fondo|bono|d[oó]lar|reserva|corrida|banco|retenci|impuesto|ajuste/i, "Ministerio de Economía", "Ministro de Economía"],
  [/polic|seguridad|saqueo|crimen|narco|gatillo/i, "Ministerio de Seguridad", "Ministra de Seguridad"],
  [/corte|juez|causa|fiscal|justicia/i, "Ministerio de Justicia", "Ministro de Justicia"],
  [/salud|pandemia|hospital|vacuna/i, "Ministerio de Salud", "Ministra de Salud"],
  [/campo|sequ[ií]a|soja|cosecha/i, "Ministerio de Agricultura", "Secretario de Agricultura"],
  [/prensa|medio|periodista/i, "Secretaría de Comunicación", "Vocera presidencial"],
];
function quienTrae(d) {
  const txt = `${d.titulo} ${d.texto}`;
  const q = QUIEN_TRAE.find(([re]) => re.test(txt));
  const local = S && S.cfg && (S.cfg.objetivo === "gobernador" || S.cfg.objetivo === "intendente");
  const [area, cargo] = q ? [q[1], q[2]] : [local ? "Secretaría de Gobierno" : "Jefatura de Gabinete", local ? "Secretario de Gobierno" : "Jefe de Gabinete"];
  return { area, cargo, nombre: `${cargo} ${d.id}` };
}

const NOMBRES_IND = { inflacion: "Inflación", desempleo: "Desempleo", crecimiento: "Crecimiento", pobreza: "Pobreza", deficit: "Déficit", deuda: "Deuda", reservas: "Reservas", inseguridad: "Inseguridad", imagen: "Imagen", legitimidad: "Legitimidad", tension: "Tensión", caja: "Caja", servicios: "Servicios" };
const IND_MALOS = new Set(["inflacion", "desempleo", "pobreza", "deficit", "deuda", "inseguridad", "tension"]);

// pista sin números, como en los juegos de cartas: qué se mueve y hacia dónde
function chipsImpacto(o) {
  const chips = [];
  for (const [k, v] of Object.entries(o.ind || {})) {
    if (!v || !NOMBRES_IND[k]) continue;
    const bueno = IND_MALOS.has(k) ? v < 0 : v > 0;
    chips.push(`<span class="chip-imp ${bueno ? "bueno" : "malo"}">${v > 0 ? "▲" : "▼"} ${NOMBRES_IND[k]}</span>`);
  }
  for (const [k, v] of Object.entries(o.grp || {})) {
    const g = typeof GRUPOS !== "undefined" && GRUPOS.find(x => x.id === k);
    if (v && g) chips.push(`<span class="chip-imp ${v > 0 ? "bueno" : "malo"} grupo">${v > 0 ? "♥" : "✕"} ${esc(g.nombre)}</span>`);
  }
  for (const [k, v] of Object.entries(o.act || {})) {
    const a = typeof ACTORES !== "undefined" && ACTORES.find(x => x.id === k);
    if (v && a) chips.push(`<span class="chip-imp ${v > 0 ? "bueno" : "malo"} actor">${v > 0 ? "+" : "−"} ${esc(a.nombre)}</span>`);
  }
  if (o.gob) chips.push(`<span class="chip-imp ${o.gob > 0 ? "bueno" : "malo"} actor">${o.gob > 0 ? "+" : "−"} Gobernadores</span>`);
  if (o.dif && o.dif.length) chips.push(`<span class="chip-imp diferido" title="Tiene consecuencias que llegan más adelante">⏳ Consecuencias después</span>`);
  return chips.length ? `<span class="chips-imp">${chips.join("")}</span>` : "";
}

function decorarExpedientes() {
  document.querySelectorAll("#app .expediente:not([data-alma])").forEach(ex => {
    ex.dataset.alma = "1";
    const b = ex.querySelector("[data-exp], [data-lexp]");
    let d = null;
    if (b && b.dataset.exp != null && S.expedientes) { const e = S.expedientes[+b.dataset.exp]; d = e && DILEMAS.find(x => x.id === e.id); }
    else if (b && b.dataset.lexp != null && S.expedientesLocal) { const e = S.expedientesLocal[+b.dataset.lexp]; d = e && DILEMAS_LOCAL[S.cfg.objetivo].find(x => x.id === e.id); }
    if (!d) return;
    ex.classList.add("carta");
    const q = quienTrae(d);
    const h3 = ex.querySelector("h3");
    if (h3) h3.insertAdjacentHTML("beforebegin", `<div class="carta-quien">${retratoSVG(q.nombre, 44)}<div><div class="small muted">${esc(q.area)}</div><b>${esc(q.cargo)}</b></div></div>`);
    const p = ex.querySelector("h3 + p");
    if (p) p.classList.add("carta-cita");
    ex.querySelectorAll("[data-op], [data-lop]").forEach(btn => {
      const o = d.opciones[+(btn.dataset.op != null ? btn.dataset.op : btn.dataset.lop)];
      if (o) btn.insertAdjacentHTML("beforeend", chipsImpacto(o));
    });
  });
}
let almaPend = false;
const obsAlma = new MutationObserver(() => { if (almaPend) return; almaPend = true; requestAnimationFrame(() => { almaPend = false; if (S) decorarExpedientes(); }); });
obsAlma.observe(app, { childList: true, subtree: true });

// ---------- Termómetro de tensión social ----------
function nivelTension(t) { return t < 30 ? ["Calma", "calma"] : t < 50 ? ["Malestar", "malestar"] : t < 70 ? ["Protestas", "protestas"] : t < 85 ? ["Crisis", "crisis"] : ["Estallido", "estallido"]; }
const _renderEstadoAlma = renderEstado;
renderEstado = function () {
  _renderEstadoAlma.apply(this, arguments);
  const t = S && S.fase !== "campana" && S.ind && typeof S.ind.tension === "number" ? S.ind.tension : null;
  document.body.classList.toggle("tension-alta", t != null && t >= 70);
  document.body.classList.toggle("tension-estallido", t != null && t >= 85);
  if (t == null) return;
  const pill = [...document.querySelectorAll("#estado .pill")].find(p => /^Tensión/.test(p.textContent.trim()));
  if (!pill) return;
  const [nom, cl] = nivelTension(t);
  const delta = pill.querySelector(".delta");
  pill.classList.add("termo", "termo-" + cl);
  pill.title = `Tensión social: ${Math.round(t)}/100 (${nom}). Arriba de 85 durante dos trimestres, el gobierno cae.`;
  pill.innerHTML = `<span class="termo-et">Tensión</span><span class="termo-tubo" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(t)}" aria-label="Tensión social"><span class="termo-nivel" style="width:${Math.max(3, Math.min(100, t))}%"></span><i style="left:30%"></i><i style="left:50%"></i><i style="left:70%"></i><i style="left:85%"></i></span><b>${nom}</b>${delta ? delta.outerHTML : ""}`;
};

// ---------- La voz del Operador ----------
function lineaOperador() {
  if (!S) return null;
  const R0 = azarDe(semillaDe(`${S.semana || 0}-${S.mes || 0}-${S.trimestre || 0}`));
  const pick = arr => arr[Math.floor(R0() * arr.length)];
  if (S.fase === "campana") {
    const yo = S.jugador;
    const enc = UI.pillAntes && typeof intencionPropia === "function" ? intencionPropia() : null;
    if (S.riesgo > 40) return pick(["Con tantos aportes, algún periodista ya está tirando del hilo. Yo bajaría un cambio.", "Hay mucha plata que no sabemos explicar. Que no te agarre con la boleta en la mano."]);
    if (yo.plata < 1.2) return pick(["Estamos sin un mango. Una cena con empresarios no le hace mal a nadie... bueno, a veces sí.", "La caja está seca. Sin plata no hay micros, y sin micros no hay acto."]);
    if (yo.fiscales < 0.4) return pick(["Sin fiscales, los votos se nos escurren en el conteo. Te lo digo por experiencia.", "Necesitamos gente en las mesas. El que no fiscaliza, no cuenta."]);
    if (S.balotaje) return pick(["El balotaje es otra elección: hay que hablarle al que no te votó.", "Ahora todo es de a dos. El que pierde votos en el centro, pierde."]);
    if (enc != null && enc > 35) return pick(["Vamos bien. No lo festejes en las redes que después te lo sacan en cara.", "Así como vamos, ya empiezan a llamar los que antes no atendían."]);
    return pick(["Las encuestas son como el pronóstico: aciertan cuando llueve.", "Recorré donde te falta, no donde te aplauden.", "Una buena entrevista vale más que diez spots. Una mala, también.", "El conurbano decide. Y el conurbano no perdona que no vayas."]);
  }
  const I = S.ind || {};
  if (I.tension >= 70) return pick(["La calle está caliente. Yo no anunciaría nada que suene a ajuste esta semana.", "Hay olor a diciembre. Llamá a los intendentes antes de que te llamen ellos."]);
  if (I.legitimidad != null && I.legitimidad < 30) return pick(["En el Congreso ya hablan de juicio político en voz baja. Bah, no tan baja.", "Te están contando los votos. Los de ellos, no los tuyos."]);
  if (I.inflacion > 8) return pick(["Con esta inflación, este resumen se desactualiza antes de que lo leas.", "La gente no mira el PBI: mira el changuito."]);
  if (I.caja != null && I.caja < 25) return pick(["La caja está flaca. Llamá a la Nación con cara de amigo.", "Si no hay plata para sueldos, no hay gestión que valga."]);
  if (I.imagen > 55) return pick(["La imagen sube. Aprovechá para mandar al Congreso lo que tengas cajoneado.", "Estás bien parado. Es el momento de gastar capital político, no de ahorrarlo."]);
  return pick(["Gobernar es elegir a quién enojar. Este mes elegiste bien. O no tanto.", "Los problemas que no resolvés este mes vuelven el que viene, con intereses.", "La oposición no duerme. Yo tampoco, por eso te escribo esto."]);
}
function htmlOperador() {
  const l = lineaOperador();
  return l ? `<div class="operador">${retratoSVG("El Operador · asesor", 40, "#c9a54c")}<div><div class="small muted">El Operador te dice:</div><span>«${esc(l)}»</span></div></div>` : "";
}
["terminarSemana", "terminarTrimestre", "finTrimestreLocal", "finTrimestreLeg"].forEach(nombre => {
  if (typeof window[nombre] !== "function") return;
  const orig = window[nombre];
  window[nombre] = function () {
    const ev = orig.apply(this, arguments) || [];
    const r = ev.find(e => e && e.tipo === "resumen");
    if (r) r.html = (r.html || "") + htmlOperador();
    return ev;
  };
});
