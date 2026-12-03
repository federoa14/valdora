// =============================================================
//  VALDORA - Interfaz de la noche electoral
//  Escrutinio provisorio en vivo sobre el mapa, titulares y discurso
// =============================================================

const NOCHE_VEL = { lento: 900, normal: 480, rapido: 160 };

// devuelve "general" o "balotaje" si la última jugada terminó en una elección
function nocheNueva(antes) {
  if (S.resultadoBalotaje && S.resultadoBalotaje !== antes.bal) return "balotaje";
  if (S.resultadoGeneral && S.resultadoGeneral !== antes.gen) return "general";
  return null;
}

function nombreCand(id) { const c = S.candidatos.find(x => x.id === id); return c ? c.nombre : id; }

function mostrarNoche(tipo, alFinal) {
  const res = tipo === "balotaje" ? S.resultadoBalotaje : S.resultadoGeneral;
  const zonas = PROVINCIAS.filter(p => res.porProv && res.porProv[p.id]);
  const E = armarEscrutinio(res, zonas.length ? zonas : PROVINCIAS);
  const presidencial = !(typeof mapaNoNacional === "function" && mapaNoNacional());
  const cargo = typeof nombreCargo === "function" ? nombreCargo() : "presidente";
  const territorio = typeof nombreTerritorio === "function" ? nombreTerritorio() : "la Argentina";
  const titulo = tipo === "balotaje" ? "Balotaje" : `Elección para ${cargo}`;
  const grandes = new Set(zonas.slice().sort((a, b) => b.pob - a.pob).slice(0, 5).map(z => z.id));
  const unidad = typeof unidadMapa === "function" ? unidadMapa() : "provincia";

  let cont = document.getElementById("noche");
  if (!cont) { cont = document.createElement("div"); cont.id = "noche"; document.body.appendChild(cont); }
  cont.className = "noche";
  cont.innerHTML = `
    <div class="noche-caja" role="dialog" aria-label="Noche electoral">
      <div class="noche-top">
        <div><span class="noche-vivo">EN VIVO</span> <b class="noche-tit">${esc(titulo)}</b> <span class="muted">· ${esc(territorio)}</span></div>
        <div class="noche-hora" id="nHora">18:00</div>
      </div>
      <div class="noche-avance"><div class="noche-avance-fill" id="nAvFill"></div></div>
      <div class="row small muted" style="justify-content:space-between"><span id="nAvTxt">Cerraron las mesas. Por la veda, los datos se difunden desde las 21.</span><span>Escrutinio provisorio</span></div>
      <div class="noche-grid">
        <div class="noche-mapa">${renderMapa(() => "#24344d")}</div>
        <div class="stack">
          <div class="card noche-panel">
            <h3 id="nResTit">Boca de urna</h3>
            <div id="nBarras">${barras(E.boca)}</div>
            <p class="small muted" id="nNota">Encuesta a la salida de los centros de votación. Tiene margen de error.</p>
          </div>
          <div class="card noche-panel">
            <h3>Último momento</h3>
            <div id="nTicker" class="noche-ticker"></div>
          </div>
        </div>
      </div>
      <div class="row noche-ctrl" id="nCtrl">
        <button class="sec" id="nPausa">Pausa</button>
        <button class="sec" id="nVel">Más rápido</button>
        <button id="nSaltar">Ir al resultado</button>
      </div>
      <div id="nFinal"></div>
    </div>`;
  document.querySelectorAll("#noche [data-prov]").forEach(el => { el.onclick = null; el.style.cursor = "default"; });

  const ticker = [];
  const decir = (txt, tipo = "") => { ticker.unshift({ txt, tipo, hora: $("#nHora").textContent }); if (ticker.length > 7) ticker.pop(); $("#nTicker").innerHTML = ticker.map(t => `<div class="noche-flash ${t.tipo}"><span class="t">${t.hora}</span>${esc(t.txt)}</div>`).join(""); };
  decir("Cerraron los comicios. Empieza la espera en los búnkeres.");
  const bocaLider = ordenNoche(E.boca)[0];
  $("#nHora").textContent = "21:00";
  decir(`Boca de urna: ${nombreCand(bocaLider[0])} estaría adelante con ${fmt(bocaLider[1])}%.`);

  let i = 0, vel = "normal", pausa = false, timer = null, lider = null, mitad = false, tendencia = false, terminado = false;
  const cerrados = new Set();

  const pintar = paso => {
    $("#nHora").textContent = paso.hora;
    $("#nAvFill").style.width = paso.avance.toFixed(1) + "%";
    $("#nAvTxt").textContent = `Mesas escrutadas: ${fmt(paso.avance, 2)}%`;
    for (const z of zonas) {
      const el = document.querySelector(`#noche [data-prov="${z.id}"]`);
      if (!el) continue;
      const pz = paso.porZona[z.id];
      if (!pz || !pz.pct) { el.setAttribute("fill", "#24344d"); continue; }
      const g = ordenNoche(pz.pct)[0][0];
      el.setAttribute("fill", aclarar(colorCandidato(g), 0.55 * (1 - pz.avance)));
      const t = el.querySelector("title");
      if (t) t.textContent = `${z.nombre} · ${fmt(pz.avance * 100, 0)}% escrutado · ${ordenNoche(pz.pct).slice(0, 2).map(([id, v]) => `${nombreCand(id)} ${fmt(v)}%`).join(" · ")}`;
    }
    if (Object.keys(paso.nac).length) {
      $("#nResTit").textContent = "Resultados provisorios";
      $("#nBarras").innerHTML = barras(paso.nac);
      $("#nNota").textContent = paso.avance >= 100 ? "Escrutinio provisorio terminado. El definitivo lo hace la Justicia Electoral." : "Los primeros datos llegan de los distritos chicos: el resultado todavía puede cambiar.";
    }
  };

  const comentar = paso => {
    if (!Object.keys(paso.nac).length) return;
    const ord = ordenNoche(paso.nac), [l, lv] = ord[0], dif = lv - (ord[1] ? ord[1][1] : 0);
    if (lider === null) decir(`Primeros datos oficiales: ${nombreCand(l)} adelante con ${fmt(lv)}%.`, "info");
    else if (l !== lider) decir(`¡Se da vuelta! ${nombreCand(l)} pasa al frente por ${fmt(dif)} puntos.`, l === "yo" ? "bueno" : "malo");
    lider = l;
    for (const z of zonas) {
      const pz = paso.porZona[z.id];
      if (pz && pz.avance >= 1 && !cerrados.has(z.id)) {
        cerrados.add(z.id);
        if (grandes.has(z.id)) { const g = ordenNoche(pz.pct)[0]; decir(`Terminó de contar ${z.nombre}: gana ${nombreCand(g[0])} con ${fmt(g[1])}%.`, g[0] === "yo" ? "bueno" : ""); }
      }
    }
    if (!mitad && paso.avance >= 50) { mitad = true; decir(`Con la mitad de las mesas, ${nombreCand(l)} saca ${fmt(dif)} puntos de ventaja.`); }
    if (!tendencia && paso.avance >= 80 && paso.avance < 100) {
      tendencia = true;
      if (presidencial && tipo === "general") {
        const primera = lv >= 45 || (lv >= 40 && dif >= 10);
        decir(primera ? `Tendencia: ${nombreCand(l)} ganaría en primera vuelta.` : "Tendencia: nadie llega al 45% ni al 40% con 10 de ventaja. Se encamina al balotaje.", "aviso");
      } else if (dif > 3) decir(`Tendencia irreversible a favor de ${nombreCand(l)}.`, "aviso");
      else decir("Voto a voto: la diferencia es mínima y nadie se anima a festejar.", "aviso");
    }
  };

  const avanzar = () => {
    if (terminado) return;
    if (i >= E.pasos.length) return cerrar();
    const p = E.pasos[i++];
    pintar(p); comentar(p);
    if (i >= E.pasos.length) return cerrar();
    if (!pausa) timer = setTimeout(avanzar, NOCHE_VEL[vel]);
  };

  const cerrar = () => {
    terminado = true; clearTimeout(timer);
    pintar(E.pasos[E.pasos.length - 1]);
    $("#nCtrl").classList.add("oculto");
    const desenlace = desenlaceNoche(tipo);
    const encab = {
      gano: tipo === "balotaje" || presidencial ? "¡Ganaste! Te toca subir al escenario del búnker." : "¡Ganaste la elección! Te toca hablar en el búnker.",
      balotaje: "Pasaste al balotaje. Hay que hablarle al país esta misma noche.",
      perdio: "Los números no alcanzaron. Las cámaras esperan tu discurso.",
    }[desenlace];
    decir(desenlace === "perdio" ? "Escrutinio provisorio cerrado. Silencio en tu búnker." : desenlace === "balotaje" ? "Escrutinio cerrado: habrá segunda vuelta." : "Escrutinio cerrado: hay ganador. Festejos en tu búnker.", desenlace === "perdio" ? "malo" : "bueno");
    $("#nFinal").innerHTML = `
      <div class="card noche-discurso ${desenlace === "perdio" ? "malo" : "bueno"}">
        <h3>${esc(encab)}</h3>
        <p class="small muted">¿Qué tono le das al discurso de esta noche?</p>
        <div class="opciones">${DISCURSOS[desenlace].map(d => `<button class="opcion" data-disc="${d.id}"><b>${esc(d.n)}</b><span class="small muted">${esc(d.d)}</span></button>`).join("")}</div>
      </div>`;
    document.querySelectorAll("#noche [data-disc]").forEach(b => b.onclick = () => {
      const d = aplicarDiscurso(desenlace, b.dataset.disc);
      $("#nFinal").innerHTML = `<div class="card noche-discurso"><p>${esc(d ? d.txt : "")}</p><div class="row" style="justify-content:flex-end"><button id="nSeguir">Continuar</button></div></div>`;
      $("#nSeguir").onclick = () => { cont.remove(); alFinal && alFinal(); };
      $("#nSeguir").focus();
    });
    $("#nFinal").scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  $("#nPausa").onclick = () => { pausa = !pausa; $("#nPausa").textContent = pausa ? "Seguir" : "Pausa"; if (!pausa) { clearTimeout(timer); avanzar(); } else clearTimeout(timer); };
  $("#nVel").onclick = () => { vel = vel === "normal" ? "rapido" : vel === "rapido" ? "lento" : "normal"; $("#nVel").textContent = vel === "normal" ? "Más rápido" : vel === "rapido" ? "Más lento" : "Velocidad normal"; };
  $("#nSaltar").onclick = () => { clearTimeout(timer); while (i < E.pasos.length) { const p = E.pasos[i++]; $("#nHora").textContent = p.hora; comentar(p); } cerrar(); };
  timer = setTimeout(avanzar, 1400);
}
