// =============================================================
//  VALDORA - Panel "La caja del mes" (pedido de Federico)
//  Cuánto entra, cuánto sale y cuánto queda por mes, con el
//  superávit o el déficit bien a la vista. Se usa en Finanzas
//  (provincia y municipio) y arriba de Economía (Nación).
//  Motor: js/caja.js y desgloseLocal en js/finanzas_locales.js.
// =============================================================

// componente común: tres tarjetas (entra, sale, queda), dos barras y el detalle
function htmlBalanceMes(o) {
  const fv = o.fmtv, sub = o.fmtSub || (() => "");
  const sup = o.saldo >= 0, max = Math.max(o.totalEntra, o.totalSale, 1e-9);
  const lista = (filas, tot, signo) => {
    const mx = Math.max(...filas.map(x => Math.abs(x.v)), 1e-9);
    return `<ul class="caja-lista">${filas.map(x => `<li>
      <div class="cl-fila"><span class="cl-n">${esc(x.n)}</span><b class="cl-v ${x.v < 0 ? "neg" : ""}">${x.v < 0 ? "−" : signo}${fv(Math.abs(x.v))}</b></div>
      <div class="cl-barra"><i class="${signo === "+" ? "cb-entra" : "cb-sale"}" style="width:${Math.round(Math.abs(x.v) / mx * 100)}%"></i></div>
      ${x.q ? `<div class="small muted cl-q">${esc(x.q)}${sub(x.v) ? ` · ${sub(Math.abs(x.v))}` : ""}</div>` : sub(x.v) ? `<div class="small muted cl-q">${sub(Math.abs(x.v))}</div>` : ""}
    </li>`).join("")}<li class="cl-total"><div class="cl-fila"><span class="cl-n">Total</span><b class="cl-v">${signo}${fv(tot)}</b></div></li></ul>`;
  };
  return `<section class="bloque caja-mes">
    <h3>${o.titulo} ${o.periodo ? `<span class="small muted">${o.periodo}</span>` : ""}</h3>
    <div class="caja-tiles" role="group" aria-label="Resumen de la caja del mes">
      <div class="caja-tile entra"><span class="ct-l">Entra</span><b class="ct-v">+${fv(o.totalEntra)}</b><span class="ct-s">${o.subEntra || sub(o.totalEntra) || "por mes"}</span></div>
      <div class="caja-tile sale"><span class="ct-l">Sale</span><b class="ct-v">−${fv(o.totalSale)}</b><span class="ct-s">${o.subSale || sub(o.totalSale) || "por mes"}</span></div>
      <div class="caja-tile queda ${sup ? "sup" : "def"}"><span class="ct-l">Queda</span><b class="ct-v">${sup ? "Superávit" : "Déficit"} ${sup ? "+" : "−"}${fv(Math.abs(o.saldo))}</b><span class="ct-s">${o.subQueda || sub(Math.abs(o.saldo)) || "por mes"}</span></div>
    </div>
    <div class="caja-barras" aria-hidden="true">
      <div class="cb-fila"><span>Entra</span><div class="cb-pista"><i class="cb-entra" style="width:${Math.round(o.totalEntra / max * 100)}%"></i></div></div>
      <div class="cb-fila"><span>Sale</span><div class="cb-pista"><i class="cb-sale" style="width:${Math.round(o.totalSale / max * 100)}%"></i>${!sup ? `<em class="cb-hueco" style="left:${Math.round(o.totalEntra / max * 100)}%;width:${Math.round((o.totalSale - o.totalEntra) / max * 100)}%" title="Lo que falta"></em>` : ""}</div></div>
    </div>
    ${o.aviso ? `<p class="caja-aviso ${o.avisoTipo || ""}">${o.aviso}</p>` : ""}
    <div class="caja-cols">
      <div><h4>De dónde viene la plata</h4>${lista(o.entra, o.totalEntra, "+")}</div>
      <div><h4>En qué se va</h4>${lista(o.sale, o.totalSale, "−")}</div>
    </div>
    ${o.pie || ""}
  </section>`;
}
// barras de los últimos meses: verde superávit, rojo déficit
function htmlHistorialSaldo(vals, etiqueta, fv) {
  if (!vals || vals.length < 2) return `<p class="small muted">El historial aparece al cerrar el segundo mes.</p>`;
  const v = vals.slice(-12), mx = Math.max(...v.map(x => Math.abs(x.v)), 1e-9);
  const W = 12 * 26, H = 70, mid = H / 2, bw = 18;
  const barras = v.map((x, i) => { const h = Math.max(1, Math.abs(x.v) / mx * (mid - 4)); const y = x.v >= 0 ? mid - h : mid; return `<rect x="${i * 26 + 4}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="2" class="${x.v >= 0 ? "hs-sup" : "hs-def"}"><title>Mes ${x.mes}: ${x.v >= 0 ? "superávit" : "déficit"} ${fv(Math.abs(x.v))}</title></rect>`; }).join("");
  return `<div class="hist-saldo"><div class="small muted">${etiqueta}</div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${etiqueta}"><line x1="0" x2="${W}" y1="${mid}" y2="${mid}" class="hs-eje"/>${barras}</svg>
    <div class="hs-ref small muted"><span>mes ${v[0].mes}</span><span>mes ${v[v.length - 1].mes}</span></div></div>`;
}

// ---------- Provincia y municipio ----------
function htmlCajaMesLocal() {
  if (typeof proyeccionMesLocal !== "function") return "";
  const L = finLoc(), I = S.ind, U = L.ultimo, P = proyeccionMesLocal();
  if (!P) return "";
  const fv = v => fmt(v, v >= 10 ? 1 : 2);
  const sg = v => `${v >= 0 ? "+" : "−"}${fv(Math.abs(v))}`;
  const meses = mesesDeCaja(P.saldo);
  const gob = S.cfg.objetivo === "gobernador";
  let aviso = "", avisoTipo = "";
  if (P.saldo < 0) {
    avisoTipo = meses < 6 ? "malo" : "aviso";
    aviso = I.caja <= 0 ? `<b>La caja está en rojo:</b> los sueldos no se pagan en término. Nueve meses así terminan en ${gob ? "intervención federal" : "la intervención del municipio"}.`
      : `<b>A este ritmo la caja alcanza para ${meses} ${meses === 1 ? "mes" : "meses"}.</b> Hay que gastar menos, cobrar más, pedir fondos o pasar obras a deuda.`;
  } else aviso = `<b>Te sobra plata todos los meses.</b> Lo que pase el colchón de ${L.colchon} va a: ${DESTINOS_SUPERAVIT[L.destino].nombre.toLowerCase()}. También podés usarlo en obras públicas.`;
  const subU = k => U ? `el mes pasado: ${k === "q" ? sg(U.saldo) : (k === "e" ? "+" : "−") + fv(k === "e" ? (U.totalEntra != null ? U.totalEntra : U.copa + U.propios + U.tributos + U.industria) : (U.totalSale != null ? U.totalSale : U.gastos))}` : "estimado, sin imprevistos";
  // movimiento de la caja del último mes cerrado
  let mov = "";
  if (U) {
    const fin = U.cajaFin != null ? U.cajaFin : I.caja;
    const pasos = [["Caja al empezar el mes", U.cajaInicio != null ? U.cajaInicio : fin - U.saldo - (U.extraord || 0), "base"]];
    if (Math.abs(U.extraord || 0) > 0.05) pasos.push(["Fondos extraordinarios y decisiones (ATN, expedientes, leyes)", U.extraord, ""]);
    pasos.push([U.saldo >= 0 ? "Superávit del mes" : "Déficit del mes", U.saldo, ""]);
    if (U.erosion > 0.05 && L.destino === "caja") pasos.push(["La inflación se comió lo que sobraba", -U.erosion, ""]);
    if (U.destino > 0.05) pasos.push([`Superávit enviado a: ${DESTINOS_SUPERAVIT[L.destino].nombre.toLowerCase()}`, -U.destino, ""]);
    if (U.cubre > 0.05) pasos.push(["El fondo anticíclico puso para sueldos", U.cubre, ""]);
    pasos.push(["Caja al cerrar el mes", fin, "total"]);
    mov = `<div class="caja-mov"><h4>Cómo se movió la caja el mes pasado</h4><table class="tally eco-tabla">${pasos.map(([n, v, t]) => `<tr class="${t}"><td>${esc(n)}</td><td class="${t ? "" : v >= 0 ? "up-good" : "up-bad"}">${t ? fv(v) : sg(v)}</td></tr>`).join("")}</table></div>`;
  }
  const hist = htmlHistorialSaldo(L.historia.map(h => ({ mes: h.mes, v: h.saldo })), "Resultado de cada mes (últimos 12)", fv);
  return htmlBalanceMes({
    titulo: "La caja del mes", periodo: `${typeof etiquetaMes === "function" ? etiquetaMes(S.mes || 1) : "Este mes"} · estimado con lo que decidiste hasta ahora`,
    entra: P.entra, sale: P.sale, totalEntra: P.totalEntra, totalSale: P.totalSale, saldo: P.saldo, fmtv: fv,
    subEntra: subU("e"), subSale: subU("s"), subQueda: subU("q"), aviso, avisoTipo,
    pie: `<div class="caja-pie">${mov}${hist}</div>`,
  });
}

// ---------- Nación ----------
function htmlCajaNacional() {
  if (typeof desgloseNacional !== "function") return "";
  const D = desgloseNacional(); if (!D) return "";
  const pl = v => { const p = plataNac(v); return p ? p.pesos : fmt(v, 2) + "% PBI"; };
  const sub = v => { const p = plataNac(v); return p ? `${p.dolares} · ${fmt(v * 12, 2)}% del PBI al año` : ""; };
  const fin = { emision: "emisión del Banco Central (más inflación)", mixto: "mitad emisión y mitad deuda", deuda: "deuda en el mercado (más intereses)" }[D.financiamiento] || "deuda";
  const sup = { deuda: "pagar deuda", reservas: "comprar reservas", impuestos: "bajar impuestos", gasto: "más gasto social y obras" }[D.superavit] || "pagar deuda";
  const t = D.tendencia;
  const aviso = D.saldo < 0
    ? `<b>Faltan ${pl(-D.saldo)} por mes</b> (déficit de ${fmt(-D.saldo * 12, 1)}% del PBI al año) y se cubren con ${fin}. Si no cambiás nada, el déficit tiende a ${t > 0 ? fmt(t, 1) + "% del PBI" : "un superávit de " + fmt(-t, 1) + "%"}.`
    : `<b>Sobran ${pl(D.saldo)} por mes</b> (superávit de ${fmt(D.saldo * 12, 1)}% del PBI al año) y se usan para ${sup}. Si no cambiás nada, ${t > 0 ? "el resultado tiende a un déficit de " + fmt(t, 1) + "%" : "el superávit tiende a " + fmt(-t, 1) + "% del PBI"}.`;
  const prim = D.primario;
  const hist = htmlHistorialSaldo((S.hist || []).filter(h => h.deficit != null).map(h => ({ mes: h.t, v: -h.deficit })), "Resultado financiero de cada mes, en % del PBI anual (últimos 12)", v => fmt(v, 1) + "%");
  return htmlBalanceMes({
    titulo: "La caja del Tesoro", periodo: "por mes, con el resultado de hoy",
    entra: D.entra, sale: D.sale, totalEntra: D.totalEntra, totalSale: D.totalSale, saldo: D.saldo, fmtv: pl, fmtSub: sub,
    aviso, avisoTipo: D.saldo < 0 ? (D.deficitAnual > 4 ? "malo" : "aviso") : "",
    pie: `<p class="small muted">Resultado primario (antes de pagar intereses): <b class="${prim > 0 ? "up-bad" : "up-good"}">${prim > 0 ? "déficit" : "superávit"} de ${fmt(Math.abs(prim), 1)}% del PBI</b>. Los ingresos por impuesto son una estimación según su peso habitual en la recaudación.</p>${hist}`,
  });
}
