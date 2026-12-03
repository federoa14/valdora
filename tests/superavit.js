// Balance fiscal: ¿se puede llegar al superávit? Juega mandatos presidenciales con distintas políticas fiscales
// y mide en cuántos se llega al superávit, cuántos meses dura, y qué pasa con la imagen y la tensión.
// La meta: alcanzable con una política coherente, pero no gratis (pasivo no debería lograrlo siempre).
// Uso: node tests/superavit.js [mandatos por celda]   (npm run superavit; ERA=2001 para otra era)
const { gobierno, mes } = require("./economia.js");
const POLITICAS = {
  "pasivo": null,
  "ajuste moderado": (ctx, S) => { if (S.mes === 1) { ctx.moverImpuestos(5); ctx.moverGasto(-10); } },
  "motosierra": (ctx, S) => { if (S.mes === 1) { ctx.moverImpuestos(5); ctx.moverGasto(-30); } },
  "más gasto": (ctx, S) => { if (S.mes === 1) ctx.moverGasto(15); },
};
const N = +process.argv[2] || 20, ERAS = (process.env.ERA || "hoy,2001,1983").split(",");
console.log("Era / política".padEnd(26) + "llega al superávit  meses en superávit  termina  déficit final  imagen  tensión");
for (const era of ERAS) for (const nom in POLITICAS) {
  let llega = 0, meses = 0, termina = 0, def = 0, img = 0, ten = 0;
  for (let i = 0; i < N; i++) {
    const { ctx, S } = gobierno(era);
    let m = 0, alguna = false;
    for (; m < 48 && !S.perdio && !S.terminoMandato; m++) { mes(ctx, S, POLITICAS[nom]); if (S.ind.deficit < 0) { alguna = true; meses++; } }
    if (alguna) llega++; if (!S.perdio) termina++;
    def += S.ind.deficit; img += S.ind.imagen; ten += S.ind.tension;
  }
  const p = x => (Math.round(100 * x / N) + "%").padStart(10);
  console.log(`${era} · ${nom}`.padEnd(26) + p(llega) + (meses / N).toFixed(0).padStart(18) + p(termina).padStart(11) + (def / N).toFixed(1).padStart(14) + (img / N).toFixed(0).padStart(9) + (ten / N).toFixed(0).padStart(9));
}
