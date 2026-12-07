// =============================================================
//  VALDORA - Enchufe opcional de IA para entender pedidos raros
//  APAGADO por defecto. El juego nunca guarda ni manda claves: solo
//  habla con un servidor propio (ver ia/LEEME.md) que tiene la clave.
//  Se usa únicamente cuando el cerebro local no entendió.
//  Para prenderlo (consola del navegador):
//    localStorage.setItem("valdora_ia", JSON.stringify({ endpoint: "https://tu-proxy.workers.dev" }))
//  Para apagarlo: localStorage.removeItem("valdora_ia")
// =============================================================

function configIA() {
  try { const c = JSON.parse(localStorage.getItem("valdora_ia") || "null"); return c && /^https:\/\//.test(c.endpoint || "") ? c : null; } catch (e) { return null; }
}

// pide al servidor que traduzca el pedido a una intención del catálogo; null si no hay IA o falla
async function iaInterpretar(texto, modo) {
  const C = configIA(); if (!C) return null;
  try {
    const ctl = typeof AbortController === "function" ? new AbortController() : null;
    const tm = ctl ? setTimeout(() => ctl.abort(), 12000) : null;
    const r = await fetch(C.endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ texto: String(texto).slice(0, 300), modo, catalogo: catalogoIntenciones() }), signal: ctl ? ctl.signal : undefined });
    if (tm) clearTimeout(tm);
    if (!r.ok) return null;
    const j = await r.json();
    // solo vale una intención que exista en el catálogo: la IA no puede inventar efectos
    const intencion = j && INTENCION_POR_ID[j.intencion] ? j.intencion : null;
    const canon = j && typeof j.texto_canonico === "string" ? j.texto_canonico.slice(0, 200) : null;
    return intencion || canon ? { intencion, texto_canonico: canon } : null;
  } catch (e) { return null; }
}

// Jefe de Gabinete: si el cerebro no entendió y hay IA, prueba con ella antes de preguntar
if (typeof mandarOrdenJG === "function") {
  const _mandarOrdenJGBase = mandarOrdenJG;
  mandarOrdenJG = function (txt, opts) {
    opts = opts || {};
    if (!configIA() || opts.forzar || opts.sinIA) return _mandarOrdenJGBase(txt, opts);
    const Z = typeof pensarOrden === "function" ? pensarOrden(txt, opts) : null;
    if (!Z || Z.tipo !== "noEntendi" || (Z.pregunta && Z.pregunta.aclaracion)) return _mandarOrdenJGBase(txt, opts);
    iaInterpretar(txt, "jefatura").then(R => {
      if (R && R.intencion) return _mandarOrdenJGBase(txt, { ...opts, forzar: R.intencion });
      if (R && R.texto_canonico) return _mandarOrdenJGBase(R.texto_canonico, { ...opts, sinIA: true });
      return _mandarOrdenJGBase(txt, { ...opts, sinIA: true });
    });
  };
}

// Redactor: si no entendió el tema, la IA reescribe el pedido en palabras simples y se vuelve a leer
if (typeof aplicarTextoLey === "function") {
  const _aplicarTextoLeyBase = aplicarTextoLey;
  aplicarTextoLey = function (texto) {
    const L = _aplicarTextoLeyBase(texto);
    if (L && L.noEntendi && configIA()) {
      iaInterpretar(texto, "ley").then(R => {
        if (!R || !R.texto_canonico) return;
        const L2 = _aplicarTextoLeyBase(R.texto_canonico);
        if (L2 && !L2.noEntendi) { L2.texto = String(texto).trim(); L2.info = [...(L2.info || []), `Lo leí como: «${R.texto_canonico}».`]; estadoUIRedactor().texto = L2.texto; renderJuego(); }
      });
    }
    return L;
  };
}
