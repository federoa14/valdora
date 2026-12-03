// =============================================================
//  VALDORA - Rendimiento decreciente en la campaña (Departamento de Balance)
//  Repetir la misma táctica rinde cada vez menos: la gente se cansa de verte
//  siempre en el mismo canal, el mismo medio o la misma provincia. Sin esto,
//  hacer solo "redes" o solo "entrevistas" ganaba 80-100% de las campañas,
//  mucho más que jugar variado (ver docs/balance/02-informe.md).
//  Solo recorta las ganancias (conocimiento, simpatía, voto local, imagen);
//  los golpes en contra se aplican completos. La fatiga se va recuperando
//  semana a semana.
// =============================================================
const RENDIMIENTO = {
  porUso: 0.3,      // cada uso reciente de la misma táctica resta este tanto: factor = 1 / (1 + porUso * usos)
  recupera: 0.35,   // cuánto queda de la fatiga de cada táctica al pasar la semana
  avisoDebajo: 0.6, // con un factor menor a este se avisa en el mensaje de la acción
  // las tácticas que se cansan; la clave incluye el destino (la provincia, el grupo) cuando corresponde
  clave: {
    recorrida: o => "recorrida:" + o.prov,
    acto: o => "acto:" + o.prov,
    spot: o => "spot:" + o.grupo,
    redes: () => "redes",
    entrevista: () => "entrevista",
  },
  // recorrer siempre la misma provincia cansa el doble (sin esto, recorrer solo la más poblada ganaba 90%)
  pesoUso: { recorrida: 2, redes: 1.5, entrevista: 1.5 },
};

function factorRendimiento(clave) {
  const f = (S.fatigaTactica && S.fatigaTactica[clave]) || 0;
  return 1 / (1 + RENDIMIENTO.porUso * f);
}

const _ejecutarAccionRend = ejecutarAccion;
ejecutarAccion = function (id, opt = {}) {
  const fclave = RENDIMIENTO.clave[id];
  if (!S || S.fase !== "campana" || !fclave || !S.jugador) return _ejecutarAccionRend(id, opt);
  const yo = S.jugador, clave = fclave(opt);
  const antes = { know: { ...yo.know }, sym: { ...yo.sym }, local: { ...yo.local }, imagen: yo.imagen };
  const r = _ejecutarAccionRend(id, opt);
  if (!r || r.ok === false) return r;
  const factor = factorRendimiento(clave);
  S.fatigaTactica = S.fatigaTactica || {};
  const peso = id === "recorrida" && typeof mapaNoNacional === "function" && mapaNoNacional() ? 1 : (RENDIMIENTO.pesoUso[id] || 1);
  S.fatigaTactica[clave] = (S.fatigaTactica[clave] || 0) + peso;
  if (factor < 1) {
    for (const m of ["know", "sym", "local"]) for (const k in yo[m]) {
      const d = yo[m][k] - (antes[m][k] || 0);
      if (d > 0) yo[m][k] = (antes[m][k] || 0) + d * factor;
    }
    const di = yo.imagen - antes.imagen;
    if (di > 0) yo.imagen = antes.imagen + di * factor;
    if (factor < RENDIMIENTO.avisoDebajo && r.msg) r.msg += " Rinde menos que antes: ya te vieron mucho en lo mismo, probá otra cosa.";
  }
  return r;
};

const _terminarSemanaRend = terminarSemana;
terminarSemana = function (...a) {
  if (S && S.fatigaTactica) for (const k in S.fatigaTactica) {
    S.fatigaTactica[k] *= RENDIMIENTO.recupera;
    if (S.fatigaTactica[k] < 0.05) delete S.fatigaTactica[k];
  }
  return _terminarSemanaRend.apply(this, a);
};
