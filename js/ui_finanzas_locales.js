// =============================================================
//  VALDORA - Pestaña "Finanzas" del gobierno provincial y municipal
//  (Departamento de Economía y Estado; motor en js/finanzas_locales.js)
//  Usa las clases de Interfaz: .eco-tabla, .eco-control, .eco-grid,
//  .eco-tarjeta, para que se acomode en el celular.
// =============================================================
function htmlFinanzasLocales() {
  if (typeof finLoc !== "function") return "";
  const L = finLoc(), I = S.ind, U = L.ultimo, gob = S.cfg.objetivo === "gobernador";
  const sg = v => `${v >= 0 ? "+" : "−"}${fmt(Math.abs(v), 1)}`;
  const cls = v => v >= 0 ? "up-good" : "up-bad";
  const sup = gob ? "la Nación" : "la provincia";
  // 1. la plata: cuánto entra, cuánto sale y cuánto queda (js/ui_caja.js)
  const kpis = `<div class="eco-grid">
    <div class="eco-tarjeta"><div class="small muted">Caja disponible</div><div class="n"><b class="${I.caja < 15 ? "up-bad" : ""}">${Math.round(I.caja)}</b></div><div class="small muted">colchón elegido: ${L.colchon}</div></div>
    <div class="eco-tarjeta"><div class="small muted">Fondo anticíclico</div><div class="n"><b>${Math.round(L.fondo)}</b></div><div class="small muted">a resguardo de la inflación</div></div>
    <div class="eco-tarjeta"><div class="small muted">Deuda</div><div class="n"><b>${Math.round(I.deuda)}</b></div><div class="small muted">intereses: ${fmt(I.deuda * 0.05 / 3, 1)} por mes</div></div>
  </div>`;
  const plata = (typeof htmlCajaMesLocal === "function" ? htmlCajaMesLocal() : "") + bloque("Reservas y deuda", kpis + `<p class="small muted">Si la caja queda en rojo no se pagan los sueldos; nueve meses así terminan en ${gob ? "intervención federal" : "intervención del municipio"}. Las obras se eligen y se licitan en la pestaña <button class="linkish" data-ltab="obras">Obras públicas</button>.</p>`);
  // 2. tasas e impuestos
  const trib = tributosCargo().map(t => {
    const n = L.niveles[t.id] || 0, min = t.min != null ? t.min : -1, max = t.max != null ? t.max : 3;
    const pb = previewTributo(t.id, -1), ps = previewTributo(t.id, 1);
    return `<div class="campo eco-control"><label>${esc(t.nombre)} <span class="tag">${NIVELES_TRIBUTO[n]}</span></label>
      <div class="row"><button class="sec" data-trloc="${t.id}" data-d="-1" ${n <= min ? "disabled" : ""} title="${esc(pb ? pb.texto : "")}">Bajar</button><button class="sec" data-trloc="${t.id}" data-d="1" ${n >= max ? "disabled" : ""} title="${esc(ps ? ps.texto : "")}">Subir</button></div>
      <p class="small muted">${esc(t.desc)} ${n < max ? `Subir: ${esc(ps.texto.split(". ").slice(1).join(". "))}` : ""}</p></div>`;
  }).join("");
  const impuestos = bloque(gob ? "Impuestos provinciales" : "Tasas municipales", `<p class="small muted">Cada cambio ocupa un casillero de agenda. ${gob ? "Los impuestos necesitan ley de la Legislatura" : "Las tasas necesitan ordenanza del Concejo"}: subirlos cuesta votos; bajarlos se aprueba fácil.</p>
    <div class="eco-grid">${trib}
    <div class="campo eco-control"><label>Actualización por inflación <span class="tag">${L.indexada ? "vigente" : "no"}</span></label><div class="row"><button class="sec" id="fIndexar">${L.indexada ? "Dejar de indexar" : "Atar las tasas a la inflación"}</button></div><p class="small muted">Con la inflación nacional en ${fmt(S.inflNacional)}% mensual, lo que cobrás pierde valor cada mes. Indexar lo evita, pero la boleta sube siempre.</p></div></div>`);
  // 3. superávit
  const dest = Object.entries(DESTINOS_SUPERAVIT).map(([k, d]) => `<button class="sec ${k === L.destino ? "actual" : ""}" data-fdest="${k}" ${k === L.destino ? "disabled aria-pressed=\"true\"" : ""} title="${esc(d.desc)}">${d.nombre}</button>`).join("");
  const superavit = bloque("Qué hacer con lo que sobra", `<p class="small muted">Todo lo que pase el colchón de caja se manda, de a mitades por mes, al destino que elijas. No ocupa agenda.</p>
    <div class="eco-grid">
      <div class="campo eco-control"><label>Destino del superávit</label><div class="row">${dest}</div><p class="small muted">${esc(DESTINOS_SUPERAVIT[L.destino].desc)}</p></div>
      <div class="campo eco-control"><label>Colchón de caja</label><div class="row">${COLCHONES.map(c => `<button class="sec ${c === L.colchon ? "actual" : ""}" data-fcol="${c}" ${c === L.colchon ? "disabled aria-pressed=\"true\"" : ""}>${c}</button>`).join("")}</div><p class="small muted">Lo que querés tener siempre a mano para sueldos e imprevistos.</p></div>
      <div class="campo eco-control"><label>Mover plata ahora</label><div class="row">
        <button class="sec" data-ffondo="20" ${I.caja < 30 ? "disabled" : ""}>Guardar 20 en el fondo</button>
        <button class="sec" data-ffondo="-20" ${L.fondo <= 0 ? "disabled" : ""}>Sacar 20 del fondo</button>
        <button class="sec" id="fDeuda" ${I.deuda <= 0 || I.caja < 30 ? "disabled" : ""}>Cancelar deuda con 20</button></div>
        <p class="small muted">Si la caja baja de 10, el fondo paga los sueldos solo.</p></div>
    </div>`);
  // 4. coparticipación y reclamo
  const D = L.demanda;
  const copa = bloque(`La plata de ${sup}`, `<p class="small">La coparticipación es automática, pero ${gob ? "la Casa Rosada" : "el gobernador"} decide cuándo y cuánto gira de más (ATN, adelantos, obras). Con buena relación te giran de más; con mala, te retienen.</p>
    <div class="row"><button class="sec" data-ltab="nacion">Pedir fondos a ${sup} ▸</button>
    <button class="sec peligro" id="fDemanda" ${D ? "disabled" : ""}>${gob ? "Demandar a la Nación ante la Corte Suprema" : "Demandar a la provincia ante la Suprema Corte provincial"}</button></div>
    <p class="small muted">${D ? (D.estado === "tramite" ? `Demanda en trámite desde el mes ${D.desde}: el fallo puede llegar a partir del mes ${D.resuelve - 4}.` : D.estado === "ganada" ? "Ganaste el juicio: cobrás 2 más por trimestre de coparticipación." : "Perdiste el juicio por la coparticipación.") : "Un casillero. Baja 20 la relación con tu superior; si ganás, te devuelven lo retenido y la coparticipación sube para siempre."}</p>`);
  return plata + impuestos + superavit + copa;
}
function bindFinanzasLocales(rerender) {
  const q = (s, fn) => document.querySelectorAll(s).forEach(fn);
  q("[data-trloc]", b => b.onclick = () => resGestion("Tasas e impuestos", cambiarTributo(b.dataset.trloc, +b.dataset.d), rerender));
  q("[data-fdest]", b => b.onclick = () => { fijarDestino(b.dataset.fdest); rerender(); });
  q("[data-fcol]", b => b.onclick = () => { fijarColchon(+b.dataset.fcol); rerender(); });
  q("[data-ffondo]", b => b.onclick = () => resGestion("Fondo anticíclico", moverFondo(+b.dataset.ffondo), rerender));
  const ix = document.getElementById("fIndexar"); if (ix) ix.onclick = () => resGestion("Actualización por inflación", toggleIndexacion(), rerender);
  const dd = document.getElementById("fDeuda"); if (dd) dd.onclick = () => resGestion("Deuda", cancelarDeudaAhora(20), rerender);
  const dm = document.getElementById("fDemanda"); if (dm) dm.onclick = () => resGestion("Coparticipación", demandarCoparticipacion(), rerender);
}
