// Genera docs/historia/personajes-reales.md a partir de js/personajes_reales.js
// Uso: node tools/fichas_md.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const R = path.join(__dirname, "..");
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(R, "js/personajes_reales.js"), "utf8") + ";this.P=PERSONAJES_REALES;", ctx);
const P = ctx.P;
const grupos = [["LY", "Gobierno nacional (La Libertad Avanza y aliados)"], ["FC", "PRO y aliados"], ["UR", "Unión Cívica Radical"], ["MNJ", "Peronismo"], ["PROV", "Partidos provinciales y peronismo no kirchnerista"], ["FT", "Izquierda"]];
let md = `# Personajes reales de la política argentina

Departamento de Historia. Fichas que usa el juego (\`js/personajes_reales.js\`, constante
\`PERSONAJES_REALES\`) para ofrecer ministros y candidatos reales. **Este archivo se genera
con \`node tools/fichas_md.js\`**: para corregir una ficha, editá el .js y regenerá.

## Criterios

- Solo hechos de la trayectoria pública documentada: cargos, gestiones, resultados,
  votaciones y causas judiciales **con su estado real** a diciembre de 2026.
- Las contras son resultados o críticas documentadas, no opiniones del juego.
- Capacidad (1-10), lealtad (0-100) y riesgo (0-60) son calibraciones de juego sobre
  ese registro, no juicios sobre las personas.
- Los escándalos aleatorios del juego (coimas, audios, etc.) **nunca** usan estos nombres:
  siguen con personajes ficticios.
- Si una persona está inhabilitada para ser candidata (por ejemplo, por condena firme),
  el juego no la ofrece como candidata.

Total: ${P.length} fichas.
`;
for (const [k, t] of grupos) {
  const L = P.filter(p => p.partidoJuego === k); if (!L.length) continue;
  md += `\n## ${t}\n`;
  for (const p of L) {
    md += `\n### ${p.nombre}\n\n`;
    md += `- **Hoy**: ${p.cargoActual}. **Espacio**: ${p.espacio}.${p.inhabilitado ? " **Inhabilitada/o para ser candidata/o.**" : ""}\n`;
    md += `- **Cargos posibles en el juego**: ${p.cargos.join(", ")}${p.provincia ? ` (provincia: ${p.provincia})` : ""}\n`;
    md += `- **Ideología** ${p.ideo}/100 · **Rasgo** ${p.rasgo} · **Capacidad** ${p.comp} · **Lealtad** ${p.lealtad} · **Riesgo** ${p.riesgo}\n`;
    md += `- **Virtudes**: ${p.virtudes.join("; ")}.\n`;
    md += `- **Contras**: ${p.contras.join("; ")}.\n`;
    if (p.hechos.length) md += `- **Trayectoria**: ${p.hechos.join("; ")}.\n`;
    if (p.frases.length) md += `- **Frases**: ${p.frases.map(f => `"${f.texto}" (${f.contexto})`).join("; ")}.\n`;
    md += `- **Fuentes**: ${p.fuentes.map(u => `[${new URL(u).hostname.replace("www.", "")}](${u})`).join(", ")}\n`;
  }
}
fs.writeFileSync(path.join(R, "docs/historia/personajes-reales.md"), md);
console.log("ok", P.length);
