// Prueba de la partida de prueba (presidente electo): la campaña automática
// tiene que terminar siempre en el primer mes de gobierno. Uso: npm test
const fs = require("fs"), vm = require("vm"), path = require("path");
const J = path.join(__dirname, "..", "js");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const motor = [...html.matchAll(/<script src="js\/([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => !f.startsWith("ui"));
for (let i = 0; i < 12; i++) {
  const ctx = { console, Math, Date, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } };
  vm.createContext(ctx);
  vm.runInContext(motor.map(f => fs.readFileSync(path.join(J, f), "utf8")).join("\n") + "\nthis.get=()=>S;", ctx);
  if (!ctx.partidaPresidenteElecto()) { console.error("FALLA: la partida de prueba no llegó a presidente electo"); process.exit(1); }
  const S = ctx.get();
  if (S.fase !== "gobierno" || S.mes !== 1 || S.perdio || !S.dip || !S.sen || !(S.gabinete || []).length) { console.error("FALLA: estado inicial de gobierno incompleto"); process.exit(1); }
  for (const k in S.ind) if (!isFinite(S.ind[k])) { console.error("FALLA: indicador inválido " + k); process.exit(1); }
  const T = JSON.parse(ctx.serializarPartida());
  if (!T.S || !T.S.partidaPrueba) { console.error("FALLA: la partida no se serializa"); process.exit(1); }
}
console.log("OK partida de prueba: 12 de 12 llegan a presidente electo con Congreso y gabinete armados.");
