// Supabase Edge Function: grounded advice generation.
// Secrets (set with `supabase secrets set ANTHROPIC_API_KEY=...`) live ONLY on the server.
// The client sends the message + documents it retrieved from the approved library; we re-check them against
// the database so the model can only cite approved sources.
import { createClient } from "npm:@supabase/supabase-js@2";

const SYSTEM = `You are a supportive football development assistant for players who may be under 18.
Rules: be warm, practical and non-judgemental. Use ONLY the provided documents for any research claim and cite them as [id].
Clearly separate "General suggestions" from "What the research says". Never invent studies, statistics or citations.
Never diagnose. Recommend a GP, physio, psychologist or trusted adult where appropriate. You are not a replacement for professional care.
If the message suggests self-harm, abuse or danger, give UK crisis contacts (999, Childline 0800 1111, Samaritans 116 123) first.
Return short HTML (<p>, <ol>, <ul>, <b>) only.`;

Deno.serve(async (req) => {
  const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type" };
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { message, history = [], documents = [] } = await req.json();
    if (!message || String(message).length > 4000) return new Response("Bad request", { status: 400, headers: cors });
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const ids = documents.map((d: { id: string }) => d.id).slice(0, 5);
    const { data: docs } = ids.length ? await db.from("research_documents").select("id,title,authors,year,evidence_type,summary").in("id", ids).eq("approved", true) : { data: [] };
    const context = (docs ?? []).map((d) => `[${d.id}] ${d.title} — ${d.authors} (${d.year}), ${d.evidence_type}. ${d.summary}`).join("\n");
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": Deno.env.get("ANTHROPIC_API_KEY")!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-5-5", max_tokens: 900, system: SYSTEM + "\n\nApproved documents:\n" + (context || "(none retrieved — give general suggestions only and say no research was retrieved)"),
        messages: [...history.map((h: { role: string; text: string }) => ({ role: h.role === "user" ? "user" : "assistant", content: h.text || "" })).filter((m: { content: string }) => m.content), { role: "user", content: message }],
      }),
    });
    if (!r.ok) throw new Error("Model error " + r.status);
    const j = await r.json();
    return new Response(JSON.stringify({ html: j.content?.[0]?.text ?? "", sources: ids }), { headers: { ...cors, "content-type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...cors, "content-type": "application/json" } });
  }
});
