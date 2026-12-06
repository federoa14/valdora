// =============================================================
//  VALDORA - Interfaz de la reelección
//  Tarjeta en el gobierno (anunciar, intención de voto, qué suma y
//  qué resta, sugerencias del equipo), noche electoral de la
//  reelección y opción de presentarse desde la pantalla final.
// =============================================================

const UI_REEL = { desenlace: null };
const ESTADO_REEL_TXT = { campana: "En campaña", balotaje: "Balotaje", gano: "Reelecto", perdio: "Perdiste", no: "No te presentás" };

function htmlTarjetaReel() {
  const Rl = reel(), m = mesDelMandato();
  const visible = Rl.estado || (reelegible() && m >= REEL.anunciar - 4) || (!reelegible() && m >= REEL.aviso);
  if (!visible) return "";
  const proy = Math.round(proyeccionReel());
  const partes = partesReel().filter(([n]) => !/^Aprobación/.test(n)).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 4);
  const pill = Rl.estado ? ESTADO_REEL_TXT[Rl.estado] : reelegible() ? (m >= REEL.anunciar ? "Sin anunciar" : "Se define en el último año") : "Sin reelección";
  let cuerpo = "";
  if (!reelegible() && !Rl.estado) cuerpo = `<p class="small">${esc(textoLimite())}</p>`;
  else if (Rl.estado === "gano") cuerpo = `<p class="small">Ganaste la reelección. Al terminar este mandato asumís otro con el mismo país, la misma caja y tu misma gente.</p>`;
  else if (Rl.estado === "perdio") cuerpo = `<p class="small">Perdiste la reelección. Gobernás hasta el último mes y después entregás el mando.</p>`;
  else if (Rl.estado === "balotaje") { const r = S.candidatos.find(c => (Rl.balotajeIds || []).includes(c.id) && !c.esJugador); cuerpo = `<p class="small">Vas al balotaje contra <b>${esc(r ? r.nombre : "la oposición")}</b> el mes que viene. Lo que hagas este mes en el gobierno pesa en la segunda vuelta.</p>`; }
  else {
    const faltan = REEL.eleccion - m + 1;
    cuerpo = `<p class="small">Intención de voto estimada: <b>≈${proy}%</b>${Rl.estado === "campana" ? ` · elecciones en ${faltan} ${faltan === 1 ? "mes" : "meses"} (fin del mes ${REEL.eleccion})` : ""}. La campaña la hace tu gestión: ${partes.map(([n, v]) => `${esc(n.charAt(0).toLowerCase() + n.slice(1))} ${v >= 0 ? "+" : ""}${fmt(v)}`).join(", ") || "sin novedades"}.</p>`;
    if (Rl.estado === "campana") {
      if (Rl.parte) cuerpo += `<p class="small muted">${esc(Rl.parte)}</p>`;
      if (Rl.sugerencias.length) {
        const c = costoSugerencia();
        cuerpo += `<div class="stack"><b class="small">Tu equipo sugiere${c ? ` (cada visita usa ${c} casillero de agenda)` : ""}:</b>${Rl.sugerencias.map(s => `<div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="small"><b>${esc(s.titulo)}</b>. ${esc(s.desc)} <span class="muted">${esc(s.motivo)}</span></span>
          <span class="row" style="gap:6px"><button class="sec" data-rsno="${esc(s.id)}">Dejar pasar</button><button data-rssi="${esc(s.id)}">Aceptar</button></span></div>`).join("")}</div>`;
      } else if (m >= REEL.campana) cuerpo += `<p class="small muted">Este mes tu equipo no tiene visitas para sugerirte: seguí gobernando.</p>`;
      else cuerpo += `<p class="small muted">La campaña arranca en el mes ${REEL.campana}. Hasta entonces, lo que hagas en el gobierno ya cuenta.</p>`;
    } else if (Rl.estado === "no") cuerpo += `<p class="small muted">Anunciaste que no te presentás.${m <= REEL.cierreListas ? ` Podés cambiar de idea hasta el mes ${REEL.cierreListas}.` : ""}</p>`;
    else if (m < REEL.anunciar) cuerpo += `<p class="small muted">Desde el mes ${REEL.anunciar} podés anunciar si vas por otro mandato. ${esc(textoLimite())}</p>`;
    else cuerpo += `<p class="small muted">${esc(textoLimite())}</p>`;
    if (puedeAnunciarReel()) cuerpo += `<div class="row" style="justify-content:flex-end;gap:6px">${Rl.estado !== "no" ? '<button class="sec" id="bReelNo">No me presento</button>' : ""}<button id="bReelSi">Voy por la reelección</button></div>`;
    else if (Rl.estado === "campana" && m <= REEL.cierreListas) cuerpo += `<div class="row" style="justify-content:flex-end"><button class="sec" id="bReelNo">Bajarme de la reelección</button></div>`;
  }
  return `<div class="card stack reel-card" style="margin:8px 0;border-left:4px solid var(--acento, #5b9be6)">
    <div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">Reelección</h3><span class="pill">${esc(pill)}</span></div>${cuerpo}</div>`;
}
function bindTarjetaReel() {
  const listo = r => colaEventos([{ titulo: "Reelección", texto: r.msg, tipo: r.ok === false ? "aviso" : "info" }], () => renderJuego());
  const si = $("#bReelSi"); if (si) si.onclick = () => listo(anunciarReeleccion(true));
  const no = $("#bReelNo"); if (no) no.onclick = () => listo(anunciarReeleccion(false));
  document.querySelectorAll("[data-rssi]").forEach(b => b.onclick = () => listo(aceptarSugerencia(b.dataset.rssi)));
  document.querySelectorAll("[data-rsno]").forEach(b => b.onclick = () => { rechazarSugerencia(b.dataset.rsno); renderJuego(); });
}

const _renderJuegoReel = renderJuego;
renderJuego = function () {
  const r = _renderJuegoReel.apply(this, arguments);
  if (!S || S.perdio || S.terminoMandato || !enGobiernoReel()) return r;
  const html = htmlTarjetaReel(); if (!html) return r;
  const tabs = document.querySelector("#app .tabs");
  if (tabs) tabs.insertAdjacentHTML("beforebegin", html);
  else { const a = document.getElementById("app"); if (a) a.insertAdjacentHTML("afterbegin", html); }
  bindTarjetaReel();
  return r;
};

// ---------- Noche electoral de la reelección ----------
const _desenlaceNocheReel = desenlaceNoche;
desenlaceNoche = function (tipo) { return UI_REEL.desenlace || _desenlaceNocheReel(tipo); };

const _colaEventosReel = colaEventos;
colaEventos = function (eventos, alFinal) {
  const lista = (eventos || []).filter(Boolean);
  const k = lista.findIndex(e => e.nocheReel);
  if (k < 0 || typeof mostrarNoche !== "function") return _colaEventosReel(lista, alFinal);
  const e = lista[k], tipo = e.nocheReel;
  const antes = lista.slice(0, k), despues = [{ ...e, nocheReel: null }, ...lista.slice(k + 1)];
  _colaEventosReel(antes, () => {
    UI_REEL.desenlace = e.nocheDesenlace || null;
    mostrarNoche(tipo, () => { UI_REEL.desenlace = null; renderEstado(); colaEventos(despues, alFinal); });
  });
};

// ---------- Pantalla final ----------
const _renderFinReel = renderFin;
renderFin = function (completo) {
  // la tabla "al asumir / al irte" compara contra el inicio de este mandato
  let h = null;
  if (S && S.histInicio && Array.isArray(S.hist)) { h = S.hist; S.hist = h.slice(S.histInicio); }
  try { _renderFinReel.apply(this, arguments); } finally { if (h) S.hist = h; }
  if (!completo || !S || !S.reel && !enGobiernoReel()) return;
  const bOtra = $("#bOtra"); if (!bOtra) return;
  const Rl = reel();
  let html = "";
  if (puedeReelegirseAlFinal()) {
    html = `<div class="card stack" style="margin-top:14px"><h2>¿Vas por la reelección?</h2>
      <p class="small" style="margin:0;max-width:none;text-align:left">${esc(textoLimite())} No hace falta otra campaña como la primera: tu equipo la arma con la gestión que dejás. Intención de voto estimada: <b>≈${Math.round(proyeccionReel())}%</b>.</p>
      <div class="row" style="justify-content:flex-end"><button id="bReelFin">Presentarme a la reelección</button></div></div>`;
  } else if (Rl.estado === "perdio") {
    const res = S.resultadoBalotaje && Rl.balotajeIds ? S.resultadoBalotaje : S.resultadoGeneral;
    html = `<div class="card stack" style="margin-top:14px"><h2>Perdiste la reelección</h2>${res && res.nac ? barras(res.nac) : ""}<p class="small muted" style="margin:0;max-width:none;text-align:left">Podés seguir tu carrera en otro cargo o volver a intentarlo más adelante.</p></div>`;
  } else if (!reelegible() && S.cfg && S.cfg.objetivo !== "legislador") {
    html = `<div class="card stack" style="margin-top:14px"><h2>Sin reelección</h2><p class="small" style="margin:0;max-width:none;text-align:left">${esc(textoLimite())}</p></div>`;
  }
  if (!html) return;
  bOtra.parentElement.insertAdjacentHTML("beforebegin", html);
  const b = $("#bReelFin");
  if (b) b.onclick = () => {
    const ev = reelegirseAlFinal();
    colaEventos(ev, () => { if (!S.terminoMandato && !S.perdio) { if (typeof autoguardar === "function") autoguardar(); renderJuego(); } else renderFin(true); });
  };
};
