// Servidor intermedio para el enchufe de IA de Valdora (Cloudflare Worker).
// La clave de la API vive acá como secreto (ANTHROPIC_API_KEY), nunca en el juego.
// Recibe { texto, modo, catalogo } y devuelve { intencion, texto_canonico }.
// Instalar: ver ia/LEEME.md.
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

const Respuesta = z.object({
  intencion: z.string().nullable(), // id del catálogo o null si ninguna encaja
  texto_canonico: z.string(), // el pedido reescrito en palabras simples, en castellano
});

const SISTEMA = `Sos el traductor de pedidos de un juego de política argentina. El jugador escribe con sus palabras (con jerga, errores o rodeos) lo que le pide al Jefe de Gabinete o la ley que quiere.
Tu tarea: elegir del catálogo la intención que corresponde y reescribir el pedido en una frase simple y directa.
Si ninguna intención encaja de verdad, devolvé intencion null: no fuerces una parecida ni inventes temas que el jugador no pidió.`;

const ORIGEN = "https://federoa14.github.io"; // cambiá por el dominio donde publicás el juego

export default {
  async fetch(req, env) {
    const cors = { "access-control-allow-origin": ORIGEN, "access-control-allow-methods": "POST", "access-control-allow-headers": "content-type" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return new Response("solo POST", { status: 405, headers: cors });
    let body;
    try { body = await req.json(); } catch { return new Response("JSON inválido", { status: 400, headers: cors }); }
    const texto = String(body.texto || "").slice(0, 300);
    const catalogo = Array.isArray(body.catalogo) ? body.catalogo.slice(0, 200).map(c => `${String(c.id).slice(0, 40)}: ${String(c.que).slice(0, 120)}`).join("\n") : "";
    if (!texto) return new Response("falta texto", { status: 400, headers: cors });

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const r = await client.messages.parse({
        model: "claude-opus-5-5",
        max_tokens: 2000,
        output_config: { effort: "low", format: zodOutputFormat(Respuesta) },
        system: [{ type: "text", text: SISTEMA }, { type: "text", text: "Catálogo de intenciones:\n" + catalogo, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: `Modo: ${body.modo === "ley" ? "redactor de leyes" : "orden al Jefe de Gabinete"}\nPedido del jugador: ${texto}` }],
      });
      if (r.stop_reason === "refusal" || !r.parsed_output) return Response.json({ intencion: null, texto_canonico: null }, { headers: cors });
      return Response.json(r.parsed_output, { headers: cors });
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) return new Response("límite de uso", { status: 429, headers: cors });
      return new Response("error", { status: 502, headers: cors });
    }
  },
};
