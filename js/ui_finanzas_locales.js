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
  // 1. la plata
  const kpis = `<div class="eco-grid">
    <div class="eco-tarjeta"><div class="small muted">Caja disponible</div><div class="n"><b>${Math.round(I.caja)}</b></div><div class="small muted">colchón elegido: ${L.colchon}</div></div>
    <div class="eco-tarjeta"><div class="small muted">Fondo anticíclico</div><div class="n"><b>${Math.round(L.fondo)}</b></div><div class="small muted">a resguardo de la inflación</div></div>
    <div class="eco-tarjeta"><div class="small muted">Resultado del último mes</div><div class="n"><b class="${U ? cls(U.saldo) : ""}">${U ? (U.saldo >= 0 ? "Superávit " : "Déficit ") + fmt(Math.abs(U.saldo), 1) : "—"}</b></div><div class="small muted">ingresos menos gastos corrientes</div></div>
    <div class="eco-tarjeta"><div class="small muted">Deuda</div><div class="n"><b>${Math.round(I.deuda)}</b></div><div class="small muted">intereses: ${fmt(I.deuda * 0.05 / 3, 1)} por mes</div></div>
  </div>`;
  const filas = U ? [
    [`Coparticipación de ${sup}`, U.copa, `Depende ${Math.round(U.dep * 100)}% de esto. La inflación nacional (${fmt(U.infl)}% mensual) la licúa ${Math.round(Math.min(100, U.erosion * 100))}%. Relación con ${gob ? "el presidente" : "el gobernador"}: ${Math.round(U.relacion)}${U.relacion > 30 ? " (te giran de más)" : U.relacion < -30 ? " (te retienen giros)" : ""}.${L.copaExtra ? " Incluye lo que ganaste en la Justicia." : ""}`],
    ["Recursos propios de base", U.propios, gob ? "Lo que ya cobraba Rentas antes de tus cambios." : "Lo que ya cobraba el municipio antes de tus cambios."],
    ["Tus cambios en tasas e impuestos", U.tributos, L.indexada ? "Incluye la actualización automática por inflación." : "Subilos o bajalos abajo."],
    ["Gastos: sueldos, partidas e intereses", -U.gastos, "Los movés en la pestaña Presupuesto."],
    ["Fondos extraordinarios y decisiones del mes", U.extraord, `ATN, adelantos, expedientes, leyes y represalias. Se piden en ${gob ? "Gestiones ante la Nación" : "Gestiones ante la provincia"}.`],
  ] : [];
  const tabla = U ? `<table class="tally eco-tabla"><tr><th>Concepto</th><th>Último mes</th><th>Qué lo mueve</th></tr>
    ${filas.map(([n, v, q]) => `<tr><td>${n}</td><td class="${cls(v)}">${sg(v)}</td><td class="small muted">${q}</td></tr>`).join("")}
    ${U.erosion > 0 || U.destino || U.cubre ? `<tr><td>Superávit: ${L.destino === "caja" ? "licuado por la inflación" : "enviado a " + DESTINOS_SUPERAVIT[L.destino].nombre.toLowerCase()}</td><td>${sg(-(U.erosion || U.destino || 0))}</td><td class="small muted">${U.cubre ? `El fondo puso ${fmt(U.cubre, 1)} para sueldos.` : "Lo que pasó el colchón."}</td></tr>` : ""}</table>`
    : '<p class="small muted">El detalle aparece al cerrar el primer mes.</p>';
  const plata = bloque("La plata que entra y sale", kpis + tabla + `<p class="small muted">Si la caja queda en rojo no se pagan los sueldos; nueve meses así terminan en ${gob ? "intervención federal" : "intervención del municipio"}.</p>`);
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
