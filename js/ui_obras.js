// =============================================================
//  VALDORA - Pestaña "Obras públicas" (intendente, gobernador y
//  presidente). Elegís la obra según la caja o tomando deuda,
//  llamás a licitación y adjudicás entre las empresas que se
//  presentan. Motor: js/obras.js.
// =============================================================

const TXT_EFECTO_OBRA = {
  servicios: ["mejora los servicios", 1], inseguridad: ["baja la inseguridad", -1], pobreza: ["baja la pobreza", -1], desempleo: ["crea empleo", -1],
  imagen: ["suma imagen", 1], tension: ["calma la calle", -1], crecimiento: ["más crecimiento", 1], reservas: ["ahorra o trae dólares", 1], legitimidad: ["suma legitimidad", 1],
};
function textoBeneficiosObra(C) {
  const pres = esPresidenteObras();
  const lista = ef => Object.entries(ef || {}).filter(([k, v]) => TXT_EFECTO_OBRA[k] && Math.sign(v) === TXT_EFECTO_OBRA[k][1]).map(([k]) => TXT_EFECTO_OBRA[k][0]);
  const partes = [];
  const fin = [...new Set([...lista(C.fin), ...lista(C.perm)])];
  if (fin.length) partes.push(`Al inaugurar: ${fin.join(", ")}.`);
  if (C.dur) partes.push("Mientras se construye, da trabajo.");
  if (C.perm) partes.push("Los efectos en la economía duran unos tres años.");
  if (C.mant) partes.push(pres ? `Mantenerla cuesta ${fmt(C.mant, 2)}% del PBI por año.` : `Mantenerla cuesta ${fmt(C.mant, 2)} por mes.`);
  if (C.rinde) partes.push(`Cobra ${fmt(C.rinde, 2)} por mes cuando funciona.`);
  return partes.join(" ");
}
function barraCalidad(c) { return `<span class="ob-medidor" title="Calidad ${c}/100"><i style="width:${c}%" class="${c >= 65 ? "ok" : c >= 50 ? "med" : "mal"}"></i></span>`; }
function chipRiesgo(r) { const e = etiquetaRiesgo(r); return `<span class="ob-chip ${e === "Alto" ? "malo" : e === "Medio" ? "aviso" : "bueno"}" title="Riesgo de sobreprecios, retornos y escándalo">Riesgo ${e.toLowerCase()} · ${r}%</span>`; }

function htmlObras() {
  if (typeof obrasEst !== "function" || !obrasDisponibles()) return "";
  const pres = esPresidenteObras(), E = obrasEst(), I = S.ind;
  const fv = v => fmt(v, v >= 10 ? 1 : 2);
  // 1. cuánta plata hay
  let kpis;
  if (pres) {
    const D = desgloseNacional(), te = obrasTesoroAnual(), pt = plataNac(te / 12), econ = eco();
    kpis = `<div class="eco-grid">
      <div class="eco-tarjeta"><div class="small muted">Resultado del Tesoro por mes</div><div class="n"><b class="${D.saldo >= 0 ? "up-good" : "up-bad"}">${D.saldo >= 0 ? "Superávit" : "Déficit"} ${plataNac(Math.abs(D.saldo)).pesos}</b></div><div class="small muted">${fmt(Math.abs(D.deficitAnual), 1)}% del PBI al año</div></div>
      <div class="eco-tarjeta"><div class="small muted">Obras pagadas por el Tesoro</div><div class="n"><b>${te > 0 ? pt.pesos : "—"}</b></div><div class="small muted">${te > 0 ? `por mes · suben el déficit ${fmt(te, 2)} pp` : "ninguna en marcha"}</div></div>
      <div class="eco-tarjeta"><div class="small muted">Deuda pública</div><div class="n"><b>${fmt(I.deuda, 0)}% del PBI</b></div><div class="small muted">intereses ≈ ${fmt(interesNacAnual() * 100, 1)}% anual</div></div>
      <div class="eco-tarjeta"><div class="small muted">Crédito para obras</div><div class="n"><b class="${econ.default || econ.riesgo > 1100 ? "up-bad" : "up-good"}">${econ.default ? "En default" : econ.riesgo > 1100 ? "Mercados cerrados" : "Disponible"}</b></div><div class="small muted">riesgo país ${Math.round(econ.riesgo)} pb</div></div>
    </div>`;
  } else {
    const P = proyeccionMesLocal(), OB = obrasFlujoLocal(false);
    kpis = `<div class="eco-grid">
      <div class="eco-tarjeta"><div class="small muted">Caja disponible</div><div class="n"><b class="${I.caja < 15 ? "up-bad" : ""}">${Math.round(I.caja)}</b></div><div class="small muted">${S.finLoc && S.finLoc.fondo >= 1 ? `más ${Math.round(S.finLoc.fondo)} en el fondo anticíclico` : "lo que hay hoy en el banco"}</div></div>
      <div class="eco-tarjeta"><div class="small muted">Queda por mes</div><div class="n"><b class="${P.saldo >= 0 ? "up-good" : "up-bad"}">${P.saldo >= 0 ? "Superávit +" : "Déficit −"}${fv(Math.abs(P.saldo))}</b></div><div class="small muted">entra ${fv(P.totalEntra)} · sale ${fv(P.totalSale)}</div></div>
      <div class="eco-tarjeta"><div class="small muted">Comprometido en obras</div><div class="n"><b>${fv(OB.certificados + OB.amort + OB.mant)}</b></div><div class="small muted">por mes (certificados, cuotas y mantenimiento)</div></div>
      <div class="eco-tarjeta"><div class="small muted">Deuda</div><div class="n"><b>${Math.round(I.deuda)}</b></div><div class="small muted">intereses ${fv(I.deuda * INTERES_MES_LOCAL)} por mes</div></div>
    </div>`;
  }
  const intro = `<p class="small muted">Elegís la obra, la licitás y la adjudicás entre las empresas que se presentan. ${pres ? "Se paga con fondos del Tesoro (sube el déficit mientras dura) o con deuda (sube la deuda y sus intereses)." : "Se paga con la caja, un certificado por mes, o con un crédito que paga la obra y se devuelve en cuotas."} Llamar a licitación ocupa un casillero de agenda; adjudicar, no.</p>`;
  // 2. en marcha
  const marcha = obrasEnMarcha();
  const htmlMarcha = marcha.length ? marcha.map(o => {
    const meses = Math.max(0, Math.ceil(o.plazo * (1 - o.avance)));
    const cuota = cuotaObra(o);
    const estado = o.estado === "impugnada" ? `<span class="ob-chip aviso">Impugnada: arranca en el mes ${o.reanuda}</span>` : o.fin === "caja" && cuota > I.caja * 2 && I.caja < cuota ? `<span class="ob-chip malo">En riesgo de frenarse</span>` : (o.frenos && o.pagoMes === 0) ? `<span class="ob-chip malo">Frenada por falta de pago</span>` : `<span class="ob-chip bueno">En obra</span>`;
    return `<div class="ob-card">
      <div class="ob-cab"><b>${esc(o.nombre)}</b>${estado}</div>
      <div class="ob-avance" role="progressbar" aria-valuenow="${Math.round(o.avance * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.round(o.avance * 100)}%"></i><span>${Math.round(o.avance * 100)}%</span></div>
      <div class="ob-datos small"><span>${esc(o.empresa)}</span><span>Costo ${fmtObra(o.costo)}${o.costo > o.costo0 * 1.005 ? ` <span class="up-bad">(+${Math.round((o.costo / o.costo0 - 1) * 100)}%)</span>` : ""}</span><span>Faltan ≈ ${meses} ${meses === 1 ? "mes" : "meses"}</span>
      <span>${o.fin === "deuda" ? "Con deuda" : pres ? `Tesoro: ${plataNac(cuota) ? plataNac(cuota).pesos : fmt(cuota, 3)} por mes` : `Caja: ${fv(cuota)} por mes`}</span><span>Calidad ${barraCalidad(o.calidad)}</span>${chipRiesgo(o.riesgo)}</div>
    </div>`;
  }).join("") : '<p class="small muted">No hay obras en marcha.</p>';
  // 3. licitaciones
  const htmlLics = E.lics.map(l => {
    const abierta = licAbierta(l);
    if (!abierta) return `<div class="ob-card ob-lic"><div class="ob-cab"><b>${esc(l.nombre)}</b><span class="ob-chip">Licitación pública</span></div><p class="small">Se presentaron ofertas: los sobres se abren en el mes ${l.abre}. Presupuesto oficial: ${fmtObra(l.oficial)}.</p><div class="row"><button class="sec" data-obranul="${l.uid}">Anular la licitación</button></div></div>`;
    const barata = Math.min(...l.ofertas.map(o => o.precio)), mejor = Math.max(...l.ofertas.map(o => o.calidad));
    const ofertas = l.ofertas.map((of, i) => {
      const fa = evaluarFinanciamiento(of.precio, of.plazo, pres ? "tesoro" : "caja"), fb = evaluarFinanciamiento(of.precio, of.plazo, "deuda");
      const dif = of.precio / l.oficial - 1;
      const badges = [of.precio === barata ? '<span class="ob-chip bueno">La más barata</span>' : "", of.calidad === mejor ? '<span class="ob-chip bueno">Mejor calidad</span>' : "", of.aporto ? '<span class="ob-chip malo">Financió tu campaña</span>' : "", of.amigo ? '<span class="ob-chip aviso">Amigo del poder</span>' : ""].join("");
      return `<div class="ob-oferta">
        <div class="ob-cab"><b>${esc(of.nombre)}</b>${badges}</div>
        <dl class="ob-dl">
          <div><dt>Precio</dt><dd>${fmtObra(of.precio)} <span class="small ${dif > 0.02 ? "up-bad" : dif < -0.02 ? "up-good" : "muted"}">${dif >= 0 ? "+" : "−"}${Math.round(Math.abs(dif) * 100)}% del oficial</span></dd></div>
          <div><dt>Plazo</dt><dd>${of.plazo} meses</dd></div>
          <div><dt>Calidad</dt><dd>${barraCalidad(of.calidad)} ${etiquetaCalidad(of.calidad)}</dd></div>
          <div><dt>Riesgo</dt><dd>${chipRiesgo(of.riesgo)}</dd></div>
        </dl>
        <p class="small muted">${esc(of.nota)}</p>
        <div class="ob-pagar">
          <div><button data-obraadj="${l.uid}" data-of="${i}" data-fin="${pres ? "tesoro" : "caja"}">${pres ? "Pagar con el Tesoro" : "Adjudicar con caja"}</button><p class="small ${fa.alcanza === false ? "up-bad" : "muted"}">${esc(fa.texto || fa.motivo || "")}</p></div>
          <div><button class="sec" data-obraadj="${l.uid}" data-of="${i}" data-fin="deuda" ${fb.ok ? "" : "disabled"}>${pres ? "Financiar con deuda" : "Adjudicar con deuda"}</button><p class="small muted">${esc(fb.ok ? fb.texto : fb.motivo)}</p></div>
        </div>
      </div>`;
    }).join("");
    return `<div class="ob-card ob-lic"><div class="ob-cab"><b>${esc(l.nombre)}</b><span class="ob-chip">${MODALIDADES_OBRA[l.modalidad].nombre}</span><span class="small muted">presupuesto oficial ${fmtObra(l.oficial)}</span></div>
      <p class="small">${l.ofertas.length} ${l.ofertas.length === 1 ? "empresa se presentó" : "empresas se presentaron"}. Compará precio, plazo, calidad y riesgo.${l.modalidad === "publica" ? " Si no elegís la más barata, las otras pueden impugnar." : ""}</p>
      <div class="ob-ofertas">${ofertas}</div>
      <div class="row"><button class="sec" data-obranul="${l.uid}">Anular la licitación</button></div></div>`;
  }).join("");
  // 4. catálogo
  const P = pres ? null : proyeccionMesLocal();
  const lleno = E.lics.length >= MAX_LICITACIONES || marcha.length >= MAX_OBRAS_MARCHA;
  const cat = catalogoObras().map(C => {
    const ocupada = E.lics.some(l => l.cat === C.id) || marcha.some(o => o.cat === C.id);
    let plata;
    if (pres) plata = `<span class="ob-chip">Con el Tesoro: déficit +${fmt(C.costo / C.plazo * 12, 2)} pp por año</span>`;
    else {
      const cuota = C.costo / C.plazo, queda = P.saldo - cuota;
      plata = I.caja >= C.costo ? `<span class="ob-chip bueno">Alcanza con la caja</span>` : queda >= 0 || I.caja + queda * C.plazo >= 0 ? `<span class="ob-chip aviso">Se paga con lo que entra</span>` : `<span class="ob-chip malo">Con la caja no alcanza: deuda</span>`;
      plata += ` <span class="small muted">certificado ≈ ${fv(cuota)} por mes</span>`;
    }
    return `<div class="ob-card ob-cat ${ocupada ? "ocupada" : ""}">
      <div class="ob-cab"><b>${esc(C.nombre)}</b><span class="small">${fmtObra(C.costo)} · ${C.plazo} meses</span></div>
      <p class="small">${esc(C.desc)}</p>
      <p class="small muted">${esc(textoBeneficiosObra(C))}</p>
      <div>${plata}</div>
      <div class="row">${ocupada ? '<span class="small muted">Ya está licitada o en marcha.</span>' : `<button data-obralic="${C.id}" data-mod="publica" ${lleno ? "disabled" : ""} title="${esc(MODALIDADES_OBRA.publica.desc)}">Licitación pública</button><button class="sec" data-obralic="${C.id}" data-mod="directa" ${lleno ? "disabled" : ""} title="${esc(MODALIDADES_OBRA.directa.desc)}">Contratación directa</button>`}</div>
    </div>`;
  }).join("");
  const term = E.obras.filter(o => o.estado === "terminada");
  return `${intro}${kpis}
    ${bloque(`Obras en marcha (${marcha.length}/${MAX_OBRAS_MARCHA})`, `<div class="ob-grid">${htmlMarcha}</div>`)}
    ${E.lics.length ? bloque("Licitaciones abiertas", htmlLics) : ""}
    ${bloque("Elegí qué obra hacer", `<p class="small muted"><b>Licitación pública:</b> ${MODALIDADES_OBRA.publica.desc} <b>Contratación directa:</b> ${MODALIDADES_OBRA.directa.desc}${lleno ? ` <span class="up-bad">Llegaste al máximo de ${MAX_LICITACIONES} licitaciones abiertas o ${MAX_OBRAS_MARCHA} obras en marcha.</span>` : ""}</p><div class="ob-grid">${cat}</div>`)}
    ${term.length ? bloque(`Obras inauguradas (${E.hechas})`, `<ul class="small ob-term">${term.slice(-10).reverse().map(o => `<li><b>${esc(o.nombre)}</b> · ${esc(o.empresa)} · mes ${o.terminada} · calidad ${etiquetaCalidad(o.calidad).toLowerCase()}${o.costo > o.costo0 * 1.005 ? ` · sobrecosto ${Math.round((o.costo / o.costo0 - 1) * 100)}%` : ""}${o.escandalo ? ' · <span class="up-bad">con escándalo</span>' : ""}${o.fallo ? ' · <span class="up-bad">se rompió</span>' : ""}</li>`).join("")}</ul>`) : ""}`;
}
function bindObras(rerender) {
  const q = (s, fn) => document.querySelectorAll(s).forEach(fn);
  q("[data-obralic]", b => b.onclick = () => resGestion(b.dataset.mod === "publica" ? "Licitación pública" : "Contratación directa", llamarLicitacion(b.dataset.obralic, b.dataset.mod), rerender));
  q("[data-obraadj]", b => b.onclick = () => resGestion("Adjudicación", adjudicarObra(+b.dataset.obraadj, +b.dataset.of, b.dataset.fin), rerender));
  q("[data-obranul]", b => b.onclick = () => resGestion("Licitación", anularLicitacion(+b.dataset.obranul), rerender));
}
