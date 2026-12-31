// Prueba de interfaz en el celular (390 × 844, pantalla táctil) para los cuatro cargos.
// Revisa que no haya desborde horizontal ni errores, que la barra inferior aparezca,
// que la ficha de zona y el mapa grande funcionen en campaña y que las pestañas de
// gobierno se agrupen. Uso: npm run movil  (necesita Playwright con Chromium)
const path = require("path");
let chromium;
try { ({ chromium } = require("playwright")); } catch (e) {
  console.log("SALTEADA: falta Playwright (npm i -D playwright && npx playwright install chromium)");
  process.exit(0);
}

const URL = "file://" + path.join(__dirname, "..", "index.html");
const CARGOS = [
  { obj: "presidente", inicio: "finElecciones(\"yo\", \"Prueba.\")", pestanas: true },
  { obj: "gobernador", inicio: "finElecciones(\"yo\", \"Prueba.\")", pestanas: true },
  { obj: "intendente", inicio: "finElecciones(\"yo\", \"Prueba.\")", pestanas: true },
  { obj: "legislador", inicio: "S.bancasLista = { yo: 2 }; iniciarLegislatura(2)", pestanas: false },
];
const fallas = [];
const check = (ok, msg) => { if (!ok) fallas.push(msg); };

async function sinDesborde(p, donde) {
  const [sw, w] = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  check(sw <= w + 1, `${donde}: desborde horizontal (${sw}px en ${w}px)`);
}

(async () => {
  const b = await chromium.launch();
  // asumir directamente: se llega al cargo sin campaña y el mapa real responde al toque
  for (const [obj, n] of [["gobernador", 17], ["presidente", 24]]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await ctx.newPage();
    p.on("pageerror", e => fallas.push(`${obj} mapa: ${e.message}`));
    await p.goto(URL);
    await p.evaluate(() => { try { localStorage.setItem(PREF_K, JSON.stringify({ tutorialVisto: true, tutorialGobVisto: true })); } catch (e) { /* */ } });
    await p.click("#bNueva"); await p.click(`[data-obj="${obj}"]`); await p.click('[data-inicio="asumir"]'); await sinDesborde(p, `${obj} asumir directamente`);
    await p.click("#bEmpezar"); await p.waitForTimeout(300);
    for (let i = 0; i < 6; i++) { const q = await p.$("#modal:not(.oculto) .opcion, #modal:not(.oculto) button"); if (!q) break; await q.click(); await p.waitForTimeout(100); }
    check(await p.isVisible("#zPanel"), `${obj}: al asumir no se ve el mapa`);
    await p.waitForFunction(() => VZ.mapa || VZ.falla, null, { timeout: 60000 }).catch(() => fallas.push(`${obj}: el mapa no carga`));
    await p.waitForTimeout(800); await sinDesborde(p, `${obj} mapa`);
    check(await p.$$eval("#zElegir option", o => o.length) === n + 1, `${obj}: faltan zonas en la lista`);
    if (await p.evaluate(() => !!VZ.mapa)) {
      const id = obj === "presidente" ? "chubut" : "d30113"; // lejos de los botones
      await p.evaluate(() => { S.zon.sit = []; refrescarZonas(); });
      await p.evaluate(() => document.querySelector("#zHueco").scrollIntoView({ block: "start" })); await p.waitForTimeout(400);
      const [x, y] = await p.evaluate(id => { const q = VZ.mapa.zonas.find(z => z.id === id), r = VZ.host.getBoundingClientRect(), t = VZ.mapa.pantalla(q.x, q.y); return [r.left + t[0], r.top + t[1]]; }, id);
      await p.touchscreen.tap(x, y); await p.waitForTimeout(400);
      check(await p.evaluate(() => VZ.sel) === id, `${obj}: tocar el mapa no elige la zona (${await p.evaluate(() => VZ.sel)})`);
    } else await p.selectOption("#zElegir", { index: 3 });
    await p.click('#zPanel [data-z^="visitar"]'); await p.waitForTimeout(100);
    check(await p.$$eval(".bvoz", v => v.length) === 3, `${obj}: la visita no muestra a los vecinos`);
    await p.click('#zPanel [data-z="fin"]'); await sinDesborde(p, `${obj} después de visitar`);
    await ctx.close();
  }
  for (const C of CARGOS) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    const errores = [];
    p.on("pageerror", e => errores.push(e.message + " @ " + (e.stack || "").split("\n").slice(1, 4).join(" < ")));
    await p.goto(URL);
    // sin tutorial para la prueba
    await p.evaluate(gob => { try { localStorage.setItem(PREF_K, JSON.stringify({ tutorialVisto: true, tutorialGobVisto: gob })); } catch (e) { /* */ } }, C.obj !== "presidente");
    await p.click("#bNueva");
    await sinDesborde(p, `${C.obj} creación`);
    await p.click(`[data-obj="${C.obj}"]`);
    await p.click("#bEmpezar");
    await p.waitForTimeout(150);

    // campaña
    check(await p.evaluate(() => scrollY) < 50, `${C.obj} campaña: arranca a mitad de página`);
    await sinDesborde(p, `${C.obj} campaña`);
    check(await p.isVisible("#barraMovil .bm-fin"), `${C.obj} campaña: falta la barra inferior`);
    const zona = await p.$("svg.mapa [data-prov]:not(.sel)");
    await zona.dispatchEvent("click");
    await p.waitForTimeout(100);
    check(await p.isVisible("#fichaZona"), `${C.obj} campaña: tocar una zona no abre la ficha`);
    const apAntes = await p.evaluate(() => S.ap);
    const accFicha = await p.$("#fichaZona [data-fz]:not([disabled])");
    if (accFicha) {
      await accFicha.click(); await p.waitForTimeout(100);
      // algunas acciones abren una elección: se toma la primera opción
      const op = await p.$("#modal:not(.oculto) .opcion");
      if (op) { await op.click(); await p.waitForTimeout(100); }
      for (let i = 0; i < 4; i++) { const ok = await p.$("#modal:not(.oculto) #mOk, #modal:not(.oculto) button"); if (!ok) break; await ok.click(); await p.waitForTimeout(60); }
      check(await p.evaluate(() => S.ap) < apAntes, `${C.obj} campaña: la acción de la ficha no gastó acciones`);
      check(await p.isVisible("#fichaZona"), `${C.obj} campaña: la ficha se cerró después de actuar`);
    } else fallas.push(`${C.obj} campaña: la ficha no trae acciones territoriales`);
    await p.click("#fichaZona .fz-cerrar");
    await p.click(".bm-agrandar");
    check(await p.evaluate(() => getComputedStyle(document.querySelector(".card.mapa-completo")).position === "fixed"), `${C.obj} campaña: el mapa grande no ocupa la pantalla`);
    await p.click(".bm-agrandar");
    // barra superior plegada: pocos indicadores a la vista y el resto al tocar "+N"
    if (await p.$("#estado .est-mas")) {
      const vis = () => p.$$eval("#estado .pill", ps => ps.filter(x => x.offsetParent && !x.classList.contains("est-mas")).length);
      const plegada = await vis();
      check(plegada <= 3, `${C.obj} campaña: la barra superior muestra ${plegada} indicadores plegada`);
      await p.click("#estado .est-mas");
      check(await vis() > plegada, `${C.obj} campaña: "+N" no despliega la barra superior`);
      await p.click("#estado .est-mas");
    } else fallas.push(`${C.obj} campaña: la barra superior no se pliega`);
    await sinDesborde(p, `${C.obj} barra superior`);
    // lector de pantalla: elegir otra zona se anuncia
    await (await p.$("svg.mapa [data-prov]:not(.sel)")).dispatchEvent("click");
    await p.waitForTimeout(250);
    check(/Zona elegida/.test(await p.textContent("#avisoSR")), `${C.obj} campaña: el lector de pantalla no anuncia la zona`);
    check(await p.$$eval(".barra .track", ts => ts.every(t => t.getAttribute("aria-hidden") === "true")), `${C.obj} campaña: las barras de color no están ocultas al lector`);
    if (await p.isVisible("#fichaZona")) await p.click("#fichaZona .fz-cerrar");
    // gestos: pellizcar y arrastrar el mapa grande, deslizar la ficha para cerrarla
    await p.click(".bm-agrandar");
    const gestos = await p.evaluate(async () => {
      const espera = ms => new Promise(r => setTimeout(r, ms));
      const cont = document.querySelector(".card.mapa-completo #mapa");
      const r = cont.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 3;
      const toque = (el, tipo, pts) => {
        const ts = pts.map((q, i) => new Touch({ identifier: i, target: el, clientX: q[0], clientY: q[1] }));
        el.dispatchEvent(new TouchEvent(tipo, { bubbles: true, cancelable: true, touches: tipo === "touchend" ? [] : ts, targetTouches: tipo === "touchend" ? [] : ts, changedTouches: ts }));
      };
      const blanco = cont.querySelector("svg.mapa [data-prov]");
      toque(blanco, "touchstart", [[cx - 20, cy], [cx + 20, cy]]);
      toque(blanco, "touchmove", [[cx - 80, cy], [cx + 80, cy]]);
      toque(blanco, "touchend", [[cx - 80, cy], [cx + 80, cy]]);
      const zoom = UI.mapaZoom.s;
      await espera(400);
      // arrastre: no debe elegir zona
      const antes = UI.provSel;
      const otro = [...cont.querySelectorAll("svg.mapa [data-prov]")].find(x => x.dataset.prov !== antes);
      toque(otro, "touchstart", [[cx, cy]]);
      toque(otro, "touchmove", [[cx + 60, cy + 40]]);
      toque(otro, "touchend", [[cx + 60, cy + 40]]);
      otro.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      await espera(50);
      const eligioTrasArrastre = UI.provSel !== antes;
      await espera(400);
      // toque corto: abre la ficha; deslizarla hacia abajo la cierra
      otro.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      await espera(100);
      const f = document.getElementById("fichaZona");
      const abrio = !!f;
      if (f) { const fr = f.getBoundingClientRect(); const cab = f.querySelector(".fz-cab"); toque(cab, "touchstart", [[fr.left + 50, fr.top + 10]]); toque(cab, "touchmove", [[fr.left + 50, fr.top + 160]]); toque(cab, "touchend", [[fr.left + 50, fr.top + 160]]); }
      await espera(300);
      return { zoom, eligioTrasArrastre, abrio, cerro: !document.getElementById("fichaZona") };
    });
    check(gestos.zoom > 1.5, `${C.obj} campaña: pellizcar no acerca el mapa (${gestos.zoom})`);
    check(!gestos.eligioTrasArrastre, `${C.obj} campaña: arrastrar el mapa elige una zona sin querer`);
    check(gestos.abrio, `${C.obj} campaña: después del zoom un toque no abre la ficha`);
    check(gestos.cerro, `${C.obj} campaña: deslizar la ficha hacia abajo no la cierra`);
    await p.click(".bm-agrandar");
    // Escape cierra el menú y devuelve el foco
    await p.click("#btnMenu"); await p.keyboard.press("Escape");
    check(await p.evaluate(() => document.getElementById("modal").classList.contains("oculto")), `${C.obj}: Escape no cierra el menú`);
    // Mi espacio: las tres pestañas sin desborde, encargar un estudio y buscar candidatos
    // (después del pellizco la vista queda escalada: se toca por código)
    const toca = sel => p.$eval(sel, el => el.click());
    check(await p.isVisible("#btnPersonal"), `${C.obj}: falta el botón Mi espacio`);
    await p.evaluate(() => { S.jugador.plata = 20; });
    await toca("#btnPersonal"); await p.waitForTimeout(80);
    for (const t of ["datos", "gente", "encuesta"]) {
      await toca(`[data-ptab="${t}"]`); await p.waitForTimeout(60);
      if (t === "gente") { await toca('[data-pver="armador"]'); await p.waitForTimeout(60); check(await p.isVisible("[data-pcontr]"), `${C.obj}: Mi gente no muestra candidatos`); }
      if (t === "encuesta") { await toca("#pEncargar"); await p.waitForTimeout(60); check(await p.isVisible(".pers-estudio"), `${C.obj}: la encuestadora no entrega el estudio`); }
      const [sw, cw] = await p.evaluate(() => { const c = document.querySelector(".pers-cuerpo"); return [c.scrollWidth, c.clientWidth]; });
      check(sw <= cw + 1, `${C.obj}: Mi espacio (${t}) desborda (${sw}px en ${cw}px)`);
      await sinDesborde(p, `${C.obj} Mi espacio ${t}`);
    }
    await p.keyboard.press("Escape"); await p.waitForTimeout(60);
    check(await p.evaluate(() => document.getElementById("modal").classList.contains("oculto")), `${C.obj}: Escape no cierra Mi espacio`);

    // gobierno o banca
    await p.evaluate(`S.resultadoGeneral = resultadosNacionales(); ${C.inicio}; renderJuego();`);
    await p.waitForTimeout(150);
    for (let i = 0; i < 6; i++) { const ok = await p.$("#modal:not(.oculto) button"); if (!ok) break; await ok.click(); await p.waitForTimeout(60); }
    // tutorial del gobierno: aparece una vez al asumir (sólo se prueba con presidente)
    if (C.obj === "presidente") {
      await p.waitForTimeout(700);
      check(await p.isVisible(".tuto-globo"), "presidente: no aparece el tutorial del gobierno al asumir");
      for (let i = 0; i < 10 && await p.$("#tSig"); i++) { if (process.env.DBG) console.log(await p.textContent(".tuto-globo h3"), await p.evaluate(() => pasosTutorialGob().map(x => x.sel).join(" | "))); await p.click("#tSig"); await p.waitForTimeout(60); }
      check(!(await p.$("#tuto")), "presidente: el tutorial del gobierno no termina");
      check(await p.evaluate(() => JSON.parse(localStorage.getItem("valdora_prefs")).tutorialGobVisto === true), "presidente: el tutorial del gobierno no queda marcado como visto");
      // daltonismo desde el Menú
      await p.click("#btnMenu"); await p.waitForTimeout(80);
      check(await p.isVisible("#mDalton"), "presidente: falta la opción de daltonismo en el Menú");
      check(await p.isVisible("#mTutoGob"), "presidente: falta el tutorial del gobierno en el Menú");
      await p.click("#mDalton"); await p.waitForTimeout(80);
      check(await p.evaluate(() => PARTIDOS.LY.color === "#CC79A7" && document.body.classList.contains("daltonismo")), "presidente: los colores para daltonismo no se aplican");
      await p.click("#mDalton"); await p.waitForTimeout(80);
      check(await p.evaluate(() => PARTIDOS.LY.color !== "#CC79A7"), "presidente: los colores originales no vuelven");
      await p.keyboard.press("Escape");
      // contraste del botón principal (AA: 4,5)
      const cr = await p.evaluate(() => {
        const rgb = s => s.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
        const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        const b = document.querySelector("#bTrim") || document.querySelector("button:not(.sec)");
        const cs = getComputedStyle(b), a = lum(rgb(cs.color)), f = lum(rgb(cs.backgroundColor));
        return (Math.max(a, f) + 0.05) / (Math.min(a, f) + 0.05);
      });
      check(cr >= 4.5, `presidente: contraste del botón principal ${cr.toFixed(2)} < 4,5`);
    }
    await sinDesborde(p, `${C.obj} gobierno`);
    check(await p.isVisible("#barraMovil .bm-fin"), `${C.obj} gobierno: falta la barra inferior`);
    // todas las pestañas (incluidas las nuevas de Economía) entran en el ancho del celular
    for (const id of await p.$$eval(".tabs.portal-nav button, .tabs button[data-legtab]", bs => bs.map(x => x.dataset.tab || x.dataset.ltab || x.dataset.legtab))) {
      await p.evaluate(id => { const x = document.querySelector(`[data-tab="${id}"], [data-ltab="${id}"], [data-legtab="${id}"]`); x && x.click(); }, id);
      await p.waitForTimeout(60);
      await sinDesborde(p, `${C.obj} pestaña ${id}`);
    }
    // economía: índice de bloques y tarjetas de empresas plegadas que se abren al tocar
    const ecoTab = await p.$('[data-tab="economia"]');
    if (ecoTab) {
      await ecoTab.evaluate(x => x.click()); await p.waitForTimeout(120);
      if (await p.$$eval("section.bloque > h3", hs => hs.length) >= 4) check(await p.isVisible(".indice-bloques"), `${C.obj} economía: falta el índice de bloques`);
      const tog = await p.$(".eco-tarjeta .eco-toggle");
      if (tog) {
        const fila = await tog.evaluate(b => b.getAttribute("aria-controls"));
        check(!(await p.isVisible("#" + fila)), `${C.obj} economía: las acciones de la empresa no se pliegan`);
        await tog.click(); await p.waitForTimeout(80);
        check(await p.isVisible("#" + fila), `${C.obj} economía: "Acciones" no despliega los botones`);
      }
    }
    // tarjetas largas (sectores, polos): detalle recortado que se abre con "Ver detalle"
    const empTab = await p.$('[data-tab="empresas"]');
    if (empTab) {
      await empTab.evaluate(x => x.click()); await p.waitForTimeout(120);
      const vm = await p.$(".eco-vermas");
      if (vm) {
        const id = await vm.getAttribute("aria-controls");
        const alto = () => p.$eval("#" + id, e => e.getBoundingClientRect().height);
        const h0 = await alto(); await vm.click(); await p.waitForTimeout(80);
        check(await alto() > h0, `${C.obj} empresas: "Ver detalle" no abre el texto`);
      }
      await sinDesborde(p, `${C.obj} empresas`);
    }
    // presupuesto: el botón + sube la partida y el valor se ve al instante
    const presu = await p.$('[data-tab="presupuesto"], [data-ltab="presupuesto"]');
    if (presu) {
      await presu.evaluate(x => x.click()); await p.waitForTimeout(100);
      const fila = await p.$(".slider-row .ctl-paso:last-child");
      check(!!fila, `${C.obj} presupuesto: faltan los botones − y +`);
      if (fila) {
        const antes = await p.evaluate(() => JSON.stringify([S.presupuesto, S.presLocal]));
        await fila.click(); await p.waitForTimeout(150);
        check(await p.evaluate(() => JSON.stringify([S.presupuesto, S.presLocal])) !== antes, `${C.obj} presupuesto: el botón + no cambia la partida`);
      }
      await sinDesborde(p, `${C.obj} presupuesto`);
    }
    if (C.pestanas) {
      check(await p.isVisible(".grupos-nav"), `${C.obj} gobierno: faltan los grupos de pestañas`);
      const visibles = await p.$$eval(".tabs.portal-nav button", bs => bs.filter(b => b.offsetParent).length);
      const total = await p.$$eval(".tabs.portal-nav button", bs => bs.length);
      check(visibles < total, `${C.obj} gobierno: se ven todas las pestañas sin agrupar`);
      const g = await p.$$(".grupos-nav button");
      await g[g.length - 1].click(); await p.waitForTimeout(100);
      check(await p.evaluate(() => document.querySelector(".grupos-nav button:last-child").classList.contains("on")), `${C.obj} gobierno: el grupo no cambia`);
      // ninguna pestaña queda fuera de los grupos (un grupo de una sola pestaña la abre directo, sin mostrar la fila)
      const ids = await p.$$eval(".tabs.portal-nav button", bs => bs.map(b => b.dataset.tab || b.dataset.ltab));
      const vistos = new Set();
      for (let i = 0; i < (await p.$$(".grupos-nav button")).length; i++) {
        await (await p.$$(".grupos-nav button"))[i].click(); await p.waitForTimeout(60);
        (await p.$$eval(".tabs.portal-nav button", bs => bs.filter(b => b.offsetParent || b.classList.contains("on")).map(b => b.dataset.tab || b.dataset.ltab))).forEach(x => vistos.add(x));
      }
      check(ids.every(x => vistos.has(x)), `${C.obj} gobierno: pestañas inalcanzables: ${ids.filter(x => !vistos.has(x)).join(", ")}`);
    }
    check(!errores.length, `${C.obj}: errores de página: ${errores.slice(0, 3).join(" | ")}`);
    console.log(`${C.obj}: listo`);
    await ctx.close();
  }
  // aplicación instalable: manifiesto, íconos y funcionamiento sin conexión (servido por http)
  const fs = require("fs"), http = require("http");
  const raiz = path.join(__dirname, "..");
  const man = JSON.parse(fs.readFileSync(path.join(raiz, "manifest.webmanifest"), "utf8"));
  check(man.icons.some(i => i.sizes === "512x512" && i.purpose === "maskable"), "manifiesto: falta ícono adaptable de 512");
  for (const i of man.icons) check(fs.existsSync(path.join(raiz, i.src)), `manifiesto: falta ${i.src}`);
  const tipos = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml" };
  const srv = http.createServer((req, res) => {
    let f = decodeURIComponent(req.url.split("?")[0]); if (f.endsWith("/")) f += "index.html";
    const ruta = path.join(raiz, f);
    if (!ruta.startsWith(raiz) || !fs.existsSync(ruta)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": tipos[path.extname(ruta)] || "application/octet-stream" }); fs.createReadStream(ruta).pipe(res);
  }).listen(0);
  const puerto = srv.address().port;
  const ctxW = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const pw = await ctxW.newPage();
  const errW = []; pw.on("pageerror", e => errW.push(e.message));
  await pw.goto(`http://localhost:${puerto}/`);
  const listo = await pw.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise(r => setTimeout(() => r(false), 8000))]));
  check(listo, "aplicación: el service worker no se registró");
  await pw.waitForTimeout(800);
  await ctxW.setOffline(true);
  await pw.reload();
  check(await pw.isVisible("#bNueva"), "aplicación: sin conexión no abre la portada");
  await pw.click("#bNueva");
  check(await pw.isVisible("#bEmpezar"), "aplicación: sin conexión no carga el juego");
  check(!errW.length, `aplicación: errores sin conexión: ${errW.slice(0, 3).join(" | ")}`);
  await ctxW.close(); srv.close();
  console.log("aplicación instalable: listo");

  await b.close();
  if (fallas.length) { console.error("FALLAS:\n- " + fallas.join("\n- ")); process.exit(1); }
  console.log("OK: interfaz del celular en los cuatro cargos.");
})().catch(e => { console.error(e); process.exit(1); });
