// =============================================================
//  VALDORA - Interfaz del trámite parlamentario
//  Ficha de cada expediente (etapas, comisiones, firmas, acuerdos),
//  pedidos que se pueden hacer sobre él y pedidos de informes.
// =============================================================

const ETAPAS_TR = (ley, ctx) => {
  const X = ley.exp, bi = ctx.bicameral;
  const de = c => { const n = nombreCuerpo(c, ctx); return n === "Senado" || n === "Concejo Deliberante" ? "del " + n : n === "Legislatura" ? "de la Legislatura" : "de " + n; };
  const o = de(ley.camara), r = bi ? de(ley.camara === "dip" ? "sen" : "dip") : null;
  const et = [["mesa", "Mesa de entradas"], ["com", `Comisiones ${o}`], ["orden", "Orden del día"], ["recinto", `Recinto ${o}`]];
  if (bi) et.push(["comR", `Comisiones ${r}`], ["recintoR", `Recinto ${r}`]);
  et.push(["ejec", ctx.modo === "leg" ? "Promulgación o veto" : "Promulgación"]);
  let act;
  if (X.fase === "vuelta") act = "recinto";
  else if (X.enRevisora) act = X.fase === "orden" ? "recintoR" : "comR";
  else act = X.fase === "orden" ? "orden" : "com";
  const idx = et.findIndex(e => e[0] === act);
  return et.map((e, i) => ({ id: e[0], n: e[1], estado: i < idx ? "hecho" : i === idx ? "actual" : "falta" }));
};

function htmlExpediente(l) {
  const X = l.exp, ctx = ctxLey(), yo = S.jugador, leg = ctx.modo === "leg";
  const ops = opcionesPedido(l);
  const etapas = ETAPAS_TR(l, ctx);
  const cam = camActual(l);
  const costo = leg ? "1 acción" : "1 casillero";
  const giros = X.giros.map(g => {
    const tam = tamComision(ctx, g.cam, g.id), maj = Math.floor(tam / 2) + 1;
    const esp = g.dict ? null : Math.round(firmasEsperadas(l, g, ctx));
    return `<tr><td style="text-align:left">${esc(g.nombre)}</td><td>${esc(nombrePres(g.pres))}${g.pres === yo.partido ? " (tuyo)" : ""}</td><td>${tam}</td>
      <td class="${g.dict ? "up-good" : esp >= maj ? "up-good" : esp >= maj * 0.75 ? "" : "up-bad"}">${g.dict ? "dictamen ✓" : `${esp} de ${maj}`}</td>
      <td style="text-align:left" class="small muted">${esc(g.ultimo || "Esperando que la convoquen.")}</td></tr>`;
  }).join("");
  const acuerdos = Object.entries(X.acuerdos).filter(([, v]) => v > 0).map(([k]) => PARTIDOS[k] ? PARTIDOS[k].corto : k);
  let decision = "";
  if (X.pedidoCambios) {
    const g = X.giros.find(x => x.id === X.pedidoCambios.id);
    decision = `<div class="expediente" style="border-color:var(--warn);margin-top:8px"><b>${esc(g ? g.nombre : "La comisión")} pide cambios para firmar</b> <span class="small muted">(${X.pedidoCambios.firmas} de ${X.pedidoCambios.maj} firmas)</span>
      <p class="small">Si aceptás, el texto se modera (menos efecto, más consenso) y la firma viene en camino. Si no respondés este mes, la comisión lo vuelve a cajonear.</p>
      <div class="row" style="gap:6px"><button data-trp="${l.uid}" data-trt="cambios" data-tra="aceptar">Aceptar los cambios</button><button class="sec" data-trp="${l.uid}" data-trt="cambios" data-tra="rechazar">Defender el texto original</button></div></div>`;
  }
  if (X.fase === "vuelta" && X.vuelta && !X.vuelta.decision) {
    decision += `<div class="expediente" style="border-color:var(--warn);margin-top:8px"><b>La revisora lo modificó: vuelve a ${esc(nombreCuerpo(l.camara, ctx))} (art. 81)</b>
      <p class="small">Aceptar los cambios necesita mayoría simple. Insistir con tu texto original necesita ${X.vuelta.dosTercios ? "dos tercios, porque la revisora lo modificó con dos tercios" : "mayoría absoluta de los presentes"}; si no se junta, queda el texto de la revisora. Si no decidís, se aceptan los cambios a fin de mes.</p>
      <div class="row" style="gap:6px"><button data-trp="${l.uid}" data-trt="vuelta" data-tra="aceptar">Aceptar las modificaciones</button><button class="sec" data-trp="${l.uid}" data-trt="vuelta" data-tra="insistir">Insistir con el texto original</button></div></div>`;
  }
  const bloquesNeg = Object.keys(bancasCam(ctx, cam)).filter(k => k !== yo.partido && (bancasCam(ctx, cam)[k] || 0) > 0 && PARTIDOS[k]);
  const sel = (UI.trNeg && UI.trNeg[l.uid]) || {};
  const negHtml = ops.negociar ? `<div class="row small" style="gap:6px;flex-wrap:wrap;margin-top:6px"><b>Negociar votos:</b>
      <select data-trnb="${l.uid}">${bloquesNeg.map(k => `<option value="${k}" ${sel.k === k ? "selected" : ""}>${esc(PARTIDOS[k].nombre)} (${bancasCam(ctx, cam)[k]} bancas, relación ${Math.round(ctx.rel(k))})${X.acuerdos[k] ? " · ya acordado" : ""}</option>`).join("")}</select>
      <select data-trnm="${l.uid}">${Object.entries(MODOS_NEG_TR).map(([id, M]) => `<option value="${id}" ${sel.m === id ? "selected" : ""}>${esc(M.n)}: ${esc(M.d)}</option>`).join("")}</select>
      <button class="sec" data-trneg="${l.uid}">Negociar (${costo})</button></div>` : "";
  const nomFunc = leg ? "Exponer en la comisión (1 ronda de negociación)" : ctx.modo === "local" ? `Mandar al ${ctx.cuerpo === "leg" ? "ministro" : "secretario"} del área a la comisión (${costo})` : `Mandar al ministro a la comisión (${costo})`;
  const btn = (t, txt, on, tip) => `<button class="sec" data-trp="${l.uid}" data-trt="${t}" ${on ? "" : "disabled"} title="${esc(tip)}">${esc(txt)}</button>`;
  const pedidos = `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">
      ${btn("funcionario", nomFunc, ops.funcionario, "Una vez por mes. Sube la chance de que la comisión lo trate y firme, según tu oratoria y gestión.")}
      ${btn("preferencia", `Moción de preferencia (${costo})`, ops.preferencia, "Se vota en el recinto por mayoría simple: las comisiones lo tienen que tratar primero durante dos meses.")}
      ${btn("emplazamiento", `Emplazar a las comisiones (${costo})`, ops.emplazamiento, "Mayoría absoluta del cuerpo: las comisiones tienen que dictaminar el mes que viene. Molesta a sus presidentes.")}
      ${ops.sobreTablas ? `<button class="sec" data-lyst="${l.uid}" title="Sin dictamen: hacen falta dos tercios de los presentes.">Sobre tablas (2/3)</button>` : ""}
      <button class="sec" data-lyret="${l.uid}">Retirar</button></div>`;
  const hist = X.hist.slice(-4).reverse().map(h => `<li><span class="muted">${esc(etiquetaMes(h.mes))}:</span> ${esc(h.txt)}</li>`).join("");
  return `<div class="expediente tr-exp">
    <div class="row" style="justify-content:space-between;flex-wrap:wrap"><b>${esc(l.nombre)}</b><span class="small muted">${esc(X.num)} · presentado en ${esc(etiquetaMes(l.desde))}</span></div>
    <ol class="tr-etapas">${etapas.map(e => `<li class="${e.estado}">${esc(e.n)}</li>`).join("")}</ol>
    ${X.fase === "orden" ? `<p class="small up-good">Tiene dictamen: se vota en la sesión del mes que viene, primero en general y después artículo por artículo.</p>` : ""}
    ${X.fase === "comision" ? `<table class="tally"><tr><th style="text-align:left">Comisión</th><th>Preside</th><th>Miembros</th><th>Firmas probables</th><th style="text-align:left">Última novedad</th></tr>${giros}</table>` : ""}
    <p class="small muted">${acuerdos.length ? `Acuerdos cerrados: ${acuerdos.map(esc).join(", ")}. ` : ""}${X.preferencia >= S.mes ? "Tiene preferencia en el temario. " : ""}${X.emplazado >= S.mes ? "Las comisiones están emplazadas. " : ""}Caduca en ${etiquetaMes(l.desde + CADUCIDAD_MESES)} si no se sanciona.</p>
    ${decision}
    ${X.fase !== "vuelta" ? negHtml + pedidos : ""}
    ${hist ? `<details class="small" style="margin-top:6px"><summary>Movimientos del expediente</summary><ul>${hist}</ul></details>` : ""}
  </div>`;
}

function htmlPrevGiros(ley) {
  const ctx = ctxLey();
  const gs = preverGiros(ley);
  if (!gs.length) return "";
  return `<p class="small"><b>Giro probable:</b> ${gs.map(g => `${esc(g.nombre)} (preside probablemente ${esc(nombrePres(g.pres))}; <span class="${g.esperadas >= g.maj ? "up-good" : "up-bad"}">${g.esperadas} de ${g.maj} firmas</span> para el dictamen)`).join("; ")}.
    ${ctx.bicameral ? "Después de la media sanción pasa por las comisiones de la otra cámara." : ""} Mínimo ${ctx.bicameral ? "cuatro" : "dos"} meses hasta la sanción, salvo que se trate sobre tablas.</p>`;
}

function htmlInformes() {
  const ctx = ctxLey();
  if (ctx.modo === "leg") return "";
  const T = estadoTramite();
  const pend = T.informes.filter(i => i.estado === "pendiente");
  const viejos = T.informes.filter(i => i.estado !== "pendiente").slice(-4).reverse();
  const quien = ctx.modo === "local" ? (ctx.cuerpo === "leg" ? "la Legislatura" : "el Concejo") : "el Congreso";
  const EST = { respondido: "contestado", evasivo: "contestado con evasivas", vencido: "venció sin respuesta" };
  return `<h3>Pedidos de informes</h3>
    <p class="small muted">Cuando la oposición junta la mayoría, ${quien} te pide informes por escrito sobre tu gestión. Contestarlos en término cuida la legitimidad; ignorarlos dos veces termina en ${ctx.modo === "local" && ctx.cuerpo !== "leg" ? "un llamado a sala" : "una interpelación"}.</p>
    ${pend.length ? pend.map(i => `<div class="expediente" style="margin-bottom:6px"><b>Sobre ${esc(i.tema)}</b>${i.reiterado ? ' <span class="small up-bad">(reiterado)</span>' : ""} <span class="small muted">· lo impulsó ${esc(i.autor && PARTIDOS[i.autor] ? PARTIDOS[i.autor].corto : "la oposición")} · vence a fin de ${esc(etiquetaMes(i.plazo))}</span>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">
        <button data-inf="${i.uid}" data-infop="completo">Contestar por escrito (1 casillero)</button>
        <button class="sec" data-inf="${i.uid}" data-infop="funcionario">Mandar al funcionario a la comisión (1 casillero)</button>
        <button class="sec" data-inf="${i.uid}" data-infop="evasivas">Contestar con evasivas</button>
      </div></div>`).join("") : `<p class="small muted">No hay pedidos de informes pendientes.</p>`}
    ${viejos.length ? `<p class="small muted">Anteriores: ${viejos.map(i => `${esc(i.tema)} (${EST[i.estado] || i.estado})`).join("; ")}.</p>` : ""}`;
}

function bindTramite(rerender) {
  const mostrar = r => colaEventos([{ titulo: "Trámite parlamentario", texto: r.msg || "", pasos: r.pasos, tipo: r.tipo || "info", decision: r.decision }], rerender);
  document.querySelectorAll("[data-trp]").forEach(b => b.onclick = () => mostrar(pedidoTramite(+b.dataset.trp, b.dataset.trt, b.dataset.tra)));
  document.querySelectorAll("[data-trneg]").forEach(b => b.onclick = () => {
    const uid = +b.dataset.trneg;
    const k = document.querySelector(`[data-trnb="${uid}"]`).value, m = document.querySelector(`[data-trnm="${uid}"]`).value;
    UI.trNeg = UI.trNeg || {}; UI.trNeg[uid] = { k, m };
    mostrar(pedidoTramite(uid, "negociar", k, m));
  });
  document.querySelectorAll("[data-inf]").forEach(b => b.onclick = () => {
    const r = responderInforme(+b.dataset.inf, b.dataset.infop);
    colaEventos([{ titulo: "Pedido de informes", texto: r.msg || "", tipo: r.tipo || "info" }], rerender);
  });
}
