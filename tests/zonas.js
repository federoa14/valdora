// Provincia y país por zonas reales, y la opción de asumir directamente. Uso: npm test
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui")).map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n");
const ok = (c, m) => { if (!c) { console.error("FALLA: " + m); process.exit(1); } };
function nuevo() { const x = { console, Math, Date, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } }; vm.createContext(x); vm.runInContext(motor + "\nthis.get=()=>S;this.PROV=PROVINCIAS;this.GEO=GEO_AR;this.URG=URGENCIAS_Z;this.CIUD=CIUDADES_ER;", x); return x; }
const base = { nombre: "Prueba", ideo: 45, carisma: 6, oratoria: 6, gestion: 6, negociacion: 6, partido: "MNJ", nombrePartido: "Partido Nuevo", tipoInterna: null, era: "hoy", legajoId: null, precampana: 6 };

// límites reales completos y mapas 3D con las mismas zonas
const g = nuevo();
ok(g.GEO.nacion.provincias.length === 24 && g.GEO.deptos.entrerios.deptos.length === 17, "tienen que ser 24 jurisdicciones y 17 departamentos");
for (const [n, L] of [["argentina", g.GEO.nacion.provincias], ["entrerios", g.GEO.deptos.entrerios.deptos]]) {
  const w = {}; vm.runInNewContext(fs.readFileSync(path.join(J, `territorio_${n}.js`), "utf8"), { window: w }); const T = w.TERRITORIO_REAL[n];
  ok(T.zonas.map(z => z.id).sort().join() === L.map(p => p.id).sort().join(), n + ": las zonas del mapa no coinciden con las del juego");
  ok(L.every(p => p.path.length > 30 && isFinite(p.cx)) && T.ciudades.length > 60 && T.rutas.length && T.rios.length, n + ": faltan límites, ciudades, rutas o ríos");
  const km = T.zonas.reduce((a, z) => a + z.km2, 0); ok(n === "argentina" ? km > 2.7e6 && km < 2.9e6 : km > 74000 && km < 84000, `${n}: superficie rara (${km} km²)`);
}
for (const e in g.URG) { const ids = (e === "presidente" ? g.GEO.nacion.provincias : g.GEO.deptos.entrerios.deptos).map(p => p.id); for (const u of g.URG[e]) ok(u.z.every(z => ids.includes(z)), "urgencia en una zona que no existe: " + u.id); }

// asumir directamente: todos los cargos, partidos, caminos y tipos de interna
const casos = []; for (const objetivo of ["presidente", "gobernador", "intendente", "legislador"]) { for (const partido of ["MNJ", "UR", "FC", "LY", "FT"]) casos.push({ objetivo, camino: "sumarse", partido }); casos.push({ objetivo, camino: "fundar" }); for (const tipoInterna of ["PASO", "cerrada", "dedo"]) casos.push({ objetivo, camino: "sumarse", tipoInterna }); }
casos.push({ objetivo: "legislador", camino: "sumarse", camaraLeg: "sen" }, { objetivo: "presidente", camino: "sumarse", era: "1989" }, { objetivo: "gobernador", camino: "sumarse", era: "2001" }, { objetivo: "intendente", camino: "sumarse", ciudad: "gualeguaychu" });
const F = { presidente: "gobierno", gobernador: "gobiernoLocal", intendente: "gobiernoLocal", legislador: "legislador" };
for (const c of casos) { const cfg = { camaraLeg: "dip", ciudad: "parana", provincia: "entrerios", ...base, ...c }; ok(g.asumirDirecto(cfg), "no se pudo asumir: " + JSON.stringify(c)); const S = g.get(); ok(S.fase === F[c.objetivo] && !S.perdio && S.asumioDirecto, "quedó en otra fase: " + JSON.stringify(c) + S.fase); ok(JSON.parse(g.serializarPartida()).S, "no se guarda"); }

// un mandato entero usando las zonas
for (const objetivo of ["gobernador", "presidente"]) for (let k = 0; k < 2; k++) {
  const x = nuevo(); ok(x.asumirDirecto({ ...base, objetivo, camino: "sumarse", provincia: "entrerios" }), "asumir");
  let S = x.get(), n = x.PROV.length; ok(Object.keys(S.zon.z).length === n && n === (objetivo === "presidente" ? 24 : 17), "zonas incompletas");
  const z0 = x.PROV[0].id, a = S.zon.z[z0].rutas; ok(x.mejorarZona(z0, "rutas", false).ok && S.zon.z[z0].rutas > a, "mandar un equipo no mejora"); ok(x.mejorarZona(z0, "salud", true).ok, "no arranca el programa"); ok(!x.mejorarZona(z0, "salud", true).ok, "programa repetido");
  ok(x.visitarZona(z0).voces.length === 3 && x.responderVisita(z0, "rutas", "prometer").ok, "visita"); ok(x.acuerdoZona(z0).ok && !x.acuerdoZona(z0).ok, "acuerdo");
  let meses = 0, urg = 0;
  for (; meses < 46 && !S.perdio && !S.terminoMandato; meses++) {
    for (const s of S.zon.sit.slice()) { if (s.urg) urg++; if ((meses + s.uid) % 4) x.resolverSituacion(s.uid, s.uid % 2); }
    const p = x.PROV[meses % n]; x.mejorarZona(p.id, "trabajo", false);
    objetivo === "presidente" ? x.terminarTrimestre() : x.finTrimestreLocal(); S = x.get();
    for (const id in S.zon.z) for (const q in S.zon.z[id]) ok(isFinite(S.zon.z[id][q]), `valor inválido ${id}.${q}`); for (const q in S.ind) ok(isFinite(S.ind[q]), "indicador inválido " + q);
  }
  ok(meses < 3 || urg, "nunca hubo una urgencia"); const r = x.calcularEleccionReel(false); ok(isFinite(r.nac.yo) && !Object.values(S.reel.visitas).some(v => !isFinite(v)), "la reelección no cierra");
  console.log(`  ${objetivo}: ${meses} meses, humor ${Math.round(x.promedioZ("humor"))}, imagen ${Math.round(S.ind.imagen)}${S.perdio ? ", terminó antes" : ""}`);
}
console.log(`OK zonas: 24 provincias y 17 departamentos reales; asumir directamente anda en ${casos.length} combinaciones.`);
