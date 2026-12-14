// Supabase Edge Function: fetch ONE public FA Full-Time page a player pasted, parse it, cache it.
// Deliberately narrow: no search, no crawling, no following links, only fulltime.thefa.com, only team/table/fixture/result pages,
// results cached for 3 hours, and no player names are returned (data minimisation — many teams are under-18).
// Browsers can't call Full-Time directly (no CORS), which is why this runs server-side.
import { DOMParser, Element } from "https://deno.land/x/deno_dom@v0.1.45/deno-dom-wasm.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const ALLOWED = /^https:\/\/fulltime\.thefa\.com\/(displayTeam|index|table|results|fixtures|displayDivision)\.html\?/i;
const TTL_MS = 3 * 60 * 60 * 1000;
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey" };
const txt = (e: Element | null) => (e?.textContent ?? "").replace(/\s+/g, " ").trim();
const num = (s: string) => { const n = parseInt(s.replace(/[^\d-]/g, ""), 10); return isNaN(n) ? null : n; };
const isoDate = (s: string) => { const m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); if (!m) return null; const y = m[3].length === 2 ? "20" + m[3] : m[3]; return `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; };

function parse(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html")!;
  const out = { table: [] as any[], results: [] as any[], fixtures: [] as any[] };
  for (const t of doc.querySelectorAll("table") as unknown as Element[]) {
    const head = [...t.querySelectorAll("th")].map((h) => txt(h as Element).toLowerCase());
    const rows = [...t.querySelectorAll("tr")].map((r) => [...(r as Element).querySelectorAll("td")].map((c) => txt(c as Element))).filter((r) => r.length);
    // League table: identified by headers, not CSS classes (layouts vary between leagues)
    if (head.includes("pts") && (head.includes("team") || head.includes("pos"))) {
      const ix = (...k: string[]) => head.findIndex((h) => k.includes(h));
      const c = { pos: ix("pos", "#"), team: ix("team"), p: ix("p", "pld", "played"), w: ix("w", "won"), d: ix("d", "drawn"), l: ix("l", "lost"), gf: ix("f", "gf", "for"), ga: ix("a", "ga", "against"), gd: ix("gd", "+/-", "diff"), pts: ix("pts") };
      for (const r of rows) {
        const team = r[c.team >= 0 ? c.team : 1]; if (!team) continue;
        out.table.push({ pos: num(r[c.pos >= 0 ? c.pos : 0]), team, p: num(r[c.p] ?? ""), w: num(r[c.w] ?? ""), d: num(r[c.d] ?? ""), l: num(r[c.l] ?? ""), gf: c.gf >= 0 ? num(r[c.gf]) : null, ga: c.ga >= 0 ? num(r[c.ga]) : null, gd: c.gd >= 0 ? num(r[c.gd]) : null, pts: num(r[c.pts] ?? "") });
      }
      continue;
    }
    // Fixtures / results tables: a score cell "2 - 1" (result) or "v"/"vs" (fixture) between two team cells
    for (const r of rows) {
      const si = r.findIndex((x) => /^\d+\s*-\s*\d+$/.test(x) || /^v(s)?\.?$/i.test(x)); if (si < 1 || si > r.length - 2) continue;
      const date = r.map(isoDate).find(Boolean) ?? null, home = r[si - 1], away = r[si + 1];
      const m = r[si].match(/(\d+)\s*-\s*(\d+)/);
      if (m) out.results.push({ date, home, away, hs: +m[1], as: +m[2] }); else out.fixtures.push({ date, home, away });
    }
  }
  // Div-based fixture/result lists (some Full-Time pages): look for home/away/score blocks
  for (const row of doc.querySelectorAll("[class*='fixture'], [class*='result']") as unknown as Element[]) {
    const home = txt(row.querySelector("[class*='home-team']")), away = txt(row.querySelector("[class*='road-team'], [class*='away-team']")), sc = txt(row.querySelector("[class*='score']"));
    if (!home || !away) continue;
    const date = isoDate(txt(row.querySelector("[class*='datetime'], [class*='date']")) || txt(row)), m = sc.match(/(\d+)\s*-\s*(\d+)/);
    const key = `${date}|${home}|${away}`; if ([...out.results, ...out.fixtures].some((x) => `${x.date}|${x.home}|${x.away}` === key)) continue;
    if (m) out.results.push({ date, home, away, hs: +m[1], as: +m[2] }); else out.fixtures.push({ date, home, away });
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "content-type": "application/json" } });
  try {
    const { urls } = await req.json();
    const list: string[] = (Array.isArray(urls) ? urls : []).map((u: string) => String(u).trim()).filter(Boolean).slice(0, 2);
    if (!list.length || !list.every((u) => ALLOWED.test(u))) return json({ error: "Please paste a fulltime.thefa.com team, league table, fixtures or results link." }, 400);
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const merged = { table: [] as any[], results: [] as any[], fixtures: [] as any[], fetchedAt: new Date().toISOString(), cached: false };
    for (const url of list) {
      const { data: c } = await db.from("fulltime_cache").select("data,fetched_at").eq("url", url).maybeSingle();
      let data = c && Date.now() - new Date(c.fetched_at).getTime() < TTL_MS ? c.data : null;
      if (data) merged.cached = true;
      else {
        const r = await fetch(url, { headers: { "User-Agent": "ELEVN player app (single page, cached 3h)" }, signal: AbortSignal.timeout(10000) });
        if (!r.ok) return json({ error: `Full-Time returned ${r.status}. Check the link and try again later.` }, 502);
        data = parse(await r.text());
        await db.from("fulltime_cache").upsert({ url, data, fetched_at: new Date().toISOString() });
      }
      if (data.table.length) merged.table = data.table;
      merged.results.push(...data.results); merged.fixtures.push(...data.fixtures);
    }
    const uniq = (a: any[]) => a.filter((x, i) => a.findIndex((y) => y.date === x.date && y.home === x.home && y.away === x.away) === i);
    merged.results = uniq(merged.results); merged.fixtures = uniq(merged.fixtures);
    if (!merged.table.length && !merged.results.length && !merged.fixtures.length) return json({ error: "No table, results or fixtures found on that page. Try your team's page or the league table page." }, 422);
    return json(merged);
  } catch (e) { return json({ error: "Couldn't read that page: " + String(e) }, 500); }
});
