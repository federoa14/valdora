// Geopolítica real: que la Cancillería use países, bloques y organismos con
// sus verdaderos nombres, que cambien según la época y que todas las claves
// de países de crisis, acuerdos y resoluciones existan.
// Uso: node tests/geopolitica.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
const errores = [], mal = m => errores.push(m);

// 1) ningún nombre ficticio de país u organismo en el código del juego
const FICTICIOS = /Federación del Norte|República Popular del Este|Unión Continental|Brasilia del Sur|Confederación Euroasiática|Golfo de Arén|Pacto Andino|Naciones Federadas|Consejo de Paz|Mercado Común|Reserva del Norte|Fondo Monetario Mundial|\bONF\b(?!\.)/;
for (const f of fs.readdirSync(J).filter(f => f.endsWith(".js"))) {
  fs.readFileSync(path.join(J, f), "utf8").split("\n").forEach((l, i) => {
    const s = l.replace(/RESOLUCIONES_ONF|votarONF|bloqueONF|const ONF/g, "");
    const m = s.match(FICTICIOS); if (m) mal(`${f}:${i + 1}: nombre ficticio "${m[0]}"`);
  });
}

function nuevo(era) {
  const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } };
  vm.createContext(ctx);
  vm.runInContext(motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") +
    "\nthis.P=PAISES;this.A=ACUERDOS;this.SE=SECRETOS;this.RO=RESOLUCIONES_ONF;this.C=CRISIS;this.mundo=mundo;this.nombrePais=nombrePais;this.setS=x=>{S=x};", ctx);
  ctx.setS({ cfg: { era }, mes: 1 });
  return ctx;
}

// 2) nombres y miembros por época
const esperado = {
  hoy:    { eurasia: "Rusia", union: "Unión Europea", norte: "Estados Unidos", este: "China", brasilia: "Brasil", reinoUnido: "Reino Unido" },
  "1983": { eurasia: "Unión Soviética", union: "Comunidad Económica Europea" },
  "2015": { eurasia: "Rusia", union: "Unión Europea" },
};
for (const era in esperado) {
  const c = nuevo(era);
  for (const id in esperado[era]) if (c.nombrePais(id) !== esperado[era][id]) mal(`${era}: ${id} debería llamarse ${esperado[era][id]} y se llama ${c.nombrePais(id)}`);
  const ue = c.P.find(p => p.id === "union").miembros, este = c.P.find(p => p.id === "europaEste").miembros;
  if (era === "hoy" && (ue.length !== 27 || ue.includes("Reino Unido"))) mal("hoy: la Unión Europea debe tener 27 miembros y sin el Reino Unido");
  if (era === "2015" && (ue.length !== 28 || !ue.includes("Reino Unido"))) mal("2015: la Unión Europea debe tener 28 miembros con el Reino Unido");
  if (era === "1983" && (!este.includes("Alemania Oriental") || este.includes("Ucrania"))) mal("1983: Europa del Este es el Pacto de Varsovia");
  if (era === "hoy" && !["Polonia", "Ucrania", "Hungría", "Rumania"].every(x => este.includes(x))) mal("hoy: faltan países de Europa del Este");
  const M = c.mundo();
  for (const p of c.P) if (typeof M.rel[p.id] !== "number") mal(`${era}: sin relación de arranque con ${p.id}`);
  if (era === "1983" && !(M.rel.reinoUnido < -50)) mal("1983: tras Malvinas la relación con el Reino Unido arranca muy fría");
}

// 3) toda clave de país usada existe
const c = nuevo("hoy"), ids = new Set(c.P.map(p => p.id));
const chk = (donde, obj) => { for (const k in obj || {}) if (!ids.has(k)) mal(`${donde}: país desconocido ${k}`); };
for (const a of c.A) { if (!ids.has(a.pais)) mal(`acuerdo ${a.id}: país ${a.pais}`); chk(`acuerdo ${a.id}`, a.otros); }
for (const s of c.SE) { s.socios.forEach(k => ids.has(k) || mal(`secreto ${s.id}: socio ${k}`)); chk(`secreto ${s.id}`, s.rivales); }
for (const r of c.RO) { chk(`resolución ${r.id}`, r.si); chk(`resolución ${r.id}`, r.no); chk(`resolución ${r.id}`, r.abst); }
for (const C of c.C) for (const o of C.opciones || []) chk(`crisis ${C.id}`, o.paises);

if (errores.length) { console.error(errores.join("\n")); process.exit(1); }
console.log(`OK geopolítica: ${c.P.length} países y bloques reales, nombres y miembros por época, claves verificadas.`);
