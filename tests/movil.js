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
  for (const C of CARGOS) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    const errores = [];
    p.on("pageerror", e => errores.push(e.message));
    await p.goto(URL);
    // sin tutorial para la prueba
    await p.evaluate(() => { try { localStorage.setItem(PREF_K, JSON.stringify({ tutorialVisto: true })); } catch (e) { /* */ } });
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
    // Escape cierra el menú y devuelve el foco
    await p.click("#btnMenu"); await p.keyboard.press("Escape");
    check(await p.evaluate(() => document.getElementById("modal").classList.contains("oculto")), `${C.obj}: Escape no cierra el menú`);

    // gobierno o banca
    await p.evaluate(`S.resultadoGeneral = resultadosNacionales(); ${C.inicio}; renderJuego();`);
    await p.waitForTimeout(150);
    for (let i = 0; i < 6; i++) { const ok = await p.$("#modal:not(.oculto) button"); if (!ok) break; await ok.click(); await p.waitForTimeout(60); }
    await sinDesborde(p, `${C.obj} gobierno`);
    check(await p.isVisible("#barraMovil .bm-fin"), `${C.obj} gobierno: falta la barra inferior`);
    if (C.pestanas) {
      check(await p.isVisible(".grupos-nav"), `${C.obj} gobierno: faltan los grupos de pestañas`);
      const visibles = await p.$$eval(".tabs.portal-nav button", bs => bs.filter(b => b.offsetParent).length);
      const total = await p.$$eval(".tabs.portal-nav button", bs => bs.length);
      check(visibles < total, `${C.obj} gobierno: se ven todas las pestañas sin agrupar`);
      const g = await p.$$(".grupos-nav button");
      await g[g.length - 1].click(); await p.waitForTimeout(100);
      check(await p.evaluate(() => document.querySelector(".grupos-nav button:last-child").classList.contains("on")), `${C.obj} gobierno: el grupo no cambia`);
      // ninguna pestaña queda fuera de los grupos
      const ids = await p.$$eval(".tabs.portal-nav button", bs => bs.map(b => b.dataset.tab || b.dataset.ltab));
      const vistos = new Set();
      for (let i = 0; i < (await p.$$(".grupos-nav button")).length; i++) {
        await (await p.$$(".grupos-nav button"))[i].click(); await p.waitForTimeout(60);
        (await p.$$eval(".tabs.portal-nav button", bs => bs.filter(b => b.offsetParent).map(b => b.dataset.tab || b.dataset.ltab))).forEach(x => vistos.add(x));
      }
      check(ids.every(x => vistos.has(x)), `${C.obj} gobierno: pestañas inalcanzables: ${ids.filter(x => !vistos.has(x)).join(", ")}`);
    }
    check(!errores.length, `${C.obj}: errores de página: ${errores.slice(0, 3).join(" | ")}`);
    console.log(`${C.obj}: listo`);
    await ctx.close();
  }
  await b.close();
  if (fallas.length) { console.error("FALLAS:\n- " + fallas.join("\n- ")); process.exit(1); }
  console.log("OK: interfaz del celular en los cuatro cargos.");
})().catch(e => { console.error(e); process.exit(1); });
