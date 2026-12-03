// =============================================================
//  VALDORA - Noche electoral: escrutinio provisorio en vivo
//  Arma el escrutinio por etapas a partir del resultado final
//  (que ya calculó el motor) y aplica el discurso de la noche.
// =============================================================

const NOCHE_PASOS = 36;

// zonas: [{ id, nombre, pob }]; res: { nac, porProv }
function armarEscrutinio(res, zonas) {
  const ids = Object.keys(res.nac);
  const pobMax = Math.max(...zonas.map(z => z.pob || 0), 0.001);
  // cada zona empieza a cargar actas en su momento: los distritos chicos y rurales llegan antes,
  // los grandes centros urbanos tardan más y definen la noche
  const ritmo = {};
  for (const z of zonas) {
    const peso = (z.pob || 0) / pobMax;
    const inicio = Math.min(0.45, Math.max(0, 0.05 + peso * 0.22 + R.rand() * 0.18));
    const dur = Math.min(1 - inicio, 0.35 + peso * 0.25 + R.rand() * 0.2);
    ritmo[z.id] = { inicio, dur };
  }
  // las primeras actas no son representativas: cada candidato arranca con un sesgo que se diluye
  const sesgo = Object.fromEntries(ids.map(id => [id, R.gauss() * 0.14]));
  const parcialZona = (z, a) => {
    const fin = (res.porProv && res.porProv[z.id]) || res.nac;
    const out = {}; let tot = 0;
    for (const id of ids) { const v = Math.max(0.01, (fin[id] || 0) * (1 + sesgo[id] * (1 - a))); out[id] = v; tot += v; }
    for (const id of ids) out[id] = 100 * out[id] / tot;
    return out;
  };
  const totPob = zonas.reduce((s, z) => s + (z.pob || 0), 0) || 1;
  const pasos = [];
  for (let i = 0; i <= NOCHE_PASOS; i++) {
    const t = i / NOCHE_PASOS;
    const porZona = {};
    const acum = Object.fromEntries(ids.map(id => [id, 0]));
    let pesoContado = 0;
    for (const z of zonas) {
      const r = ritmo[z.id];
      const a = i === NOCHE_PASOS ? 1 : Math.max(0, Math.min(1, (t - r.inicio) / r.dur));
      const pct = a > 0 ? (a === 1 ? ((res.porProv && res.porProv[z.id]) || res.nac) : parcialZona(z, a)) : null;
      porZona[z.id] = { avance: a, pct };
      if (pct) { const w = (z.pob || 0) * a; pesoContado += w; for (const id of ids) acum[id] += (pct[id] || 0) * w; }
    }
    const nac = {};
    if (i === NOCHE_PASOS) Object.assign(nac, res.nac);
    else if (pesoContado > 0) for (const id of ids) nac[id] = acum[id] / pesoContado;
    pasos.push({ t, avance: i === NOCHE_PASOS ? 100 : 100 * pesoContado / totPob, nac, porZona, hora: horaNoche(t) });
  }
  // boca de urna: la difunden los canales recién a las 21 por la veda; tiene su error
  const boca = {}; let tb = 0;
  for (const id of ids) { boca[id] = Math.max(0.5, res.nac[id] + R.gauss() * 2.2); tb += boca[id]; }
  for (const id of ids) boca[id] = 100 * boca[id] / tb;
  return { pasos, boca, ids };
}

// las mesas cierran a las 18; los datos oficiales empiezan a las 21 y la noche termina pasada la 1
function horaNoche(t) {
  const min = 21 * 60 + Math.round(t * 270);
  const h = Math.floor(min / 60) % 24, m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function ordenNoche(nac) { return Object.entries(nac).sort((a, b) => b[1] - a[1]); }

// qué pasó en la noche, para elegir el discurso: "gano", "balotaje" o "perdio"
function desenlaceNoche(tipo) {
  if (S.perdio) return "perdio";
  if (tipo === "general" && S.balotaje && S.fase === "campana") return "balotaje";
  return "gano";
}

const DISCURSOS = {
  gano: [
    { id: "conciliador", n: "Conciliador", d: "Agradecer a todos, también a los que no te votaron. Arrancás con más legitimidad.", txt: "En el búnker pide unidad nacional y agradece a los que no lo votaron." },
    { id: "triunfal", n: "Triunfalista", d: "Festejar arriba del escenario con la militancia. Más imagen entre los tuyos, menos con el resto.", txt: "Festeja a lo grande en el búnker: baila arriba del escenario y le dedica el triunfo a la militancia." },
    { id: "gestion", n: "Sobrio, de gestión", d: "Hablar poco y anunciar las primeras medidas. Un poco de todo.", txt: "Da un discurso breve y anuncia las primeras medidas de gobierno." },
  ],
  balotaje: [
    { id: "amplio", n: "Llamar a todos", d: "Hablarle a los votantes de los que quedaron afuera. Sumás imagen para la segunda vuelta.", txt: "Convoca a los votantes de los candidatos que quedaron afuera: «el balotaje es de todos»." },
    { id: "polarizar", n: "Polarizar", d: "Plantear el balotaje como un todo o nada contra el rival. Movilizás a los tuyos y golpeás al otro.", txt: "Plantea la segunda vuelta como una elección entre dos modelos de país y apunta contra su rival." },
  ],
  perdio: [
    { id: "reconoce", n: "Reconocer la derrota", d: "Llamar al ganador y felicitarlo. Quedás bien parado para la próxima.", txt: "Reconoce la derrota, felicita al ganador y promete seguir desde el llano." },
    { id: "denuncia", n: "Denunciar irregularidades", d: "Hablar de mesas sin fiscales y no reconocer hasta el escrutinio definitivo. La prensa no te lo perdona.", txt: "No reconoce la derrota y denuncia irregularidades en mesas sin fiscales hasta el escrutinio definitivo." },
  ],
};

function aplicarDiscurso(desenlace, id) {
  const d = (DISCURSOS[desenlace] || []).find(x => x.id === id);
  if (!d) return null;
  const yo = S.jugador;
  const ind = S.ind && typeof S.ind.imagen === "number" ? S.ind : null;
  const sumar = (k, v) => { if (ind && typeof ind[k] === "number") ind[k] = R.clamp(ind[k] + v, 0, 100); };
  if (id === "conciliador") { sumar("legitimidad", 3); sumar("imagen", 1); }
  if (id === "triunfal") { sumar("imagen", 3); sumar("legitimidad", -2); }
  if (id === "gestion") { sumar("imagen", 1); sumar("legitimidad", 1); }
  if (id === "amplio") yo.imagen += 2;
  if (id === "polarizar") { yo.imagen += 1; const r = S.candidatos.find(c => c.activo && !c.esJugador); if (r) r.imagen -= 2; }
  if (id === "reconoce") yo.imagen += 2;
  if (id === "denuncia") yo.imagen -= 3;
  const medio = typeof MEDIOS !== "undefined" && MEDIOS.length ? R.pick(MEDIOS).nombre : "La prensa";
  titular(medio, `${yo.nombre}: ${d.txt.charAt(0).toLowerCase() + d.txt.slice(1)}`);
  log(`Discurso de la noche electoral (${d.n.toLowerCase()}): ${d.txt}`, desenlace === "perdio" ? "info" : "bueno");
  S.discursoNoche = { desenlace, id };
  return d;
}
