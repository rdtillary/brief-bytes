// Reads the RSS feeds listed in public.feeds, keeps exam-worthy stories, files each under a topic.
const URL_ = Deno.env.get("SUPABASE_URL")!, KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = (path: string, init: RequestInit = {}) =>
  fetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", ...(init.headers || {}) } });

const TOPICS: Record<string, RegExp[]> = {
  polity: [/\b(supreme court|high court|constitution\w*|parliament|lok sabha|rajya sabha|governor|election commission|collegium|ordinance|attorney general|cag|lokpal|delimitation|speaker|chief justice|attorney)\b/gi, /\b(bill|bills|act|amendment|tribunal|judges?|article \d+|cabinet|niti aayog|president murmu|vice[- ]president|panchayat\w*|census|federal\w*|model code|by-?elections?|upsc|gazette)\b/gi],
  economy: [/\b(rbi|reserve bank|gdp|inflation|repo rate|monetary policy|fiscal|gst|sebi|nabard|npci|upi|current account|forex|disinvestment|union budget|finance commission|wpi|cpi|msme\w*)\b/gi, /\b(exports?|imports?|tariffs?|econom\w+|bank\w*|bonds?|rupee|tax\w*|infrastructure|manufactur\w+|crore|trade|fdi|subsid\w+|semiconductor\w*|railways?|coal|crude|credit|gold)\b/gi],
  world: [/\b(united nations|unsc|un security council|g20|g7|brics|quad|nato|asean|saarc|bimstec|sco|wto|imf|world bank|who|unesco|bilateral|treaty|mea|jaishankar|foreign (minister|secretary|ministry)|secretary[- ]general|european union|icj)\b/gi, /\b(summit|sanctions?|ceasefire|diplomat\w*|ambassador|embassy|pact|agreement|president|prime minister|nuclear|refugees?|border|strait|china|pakistan|bangladesh|sri lanka|nepal|russia|ukraine|iran|israel)\b/gi],
  environment: [/\b(climate|biodiversity|wildlife|national park|tiger reserve|sanctuary|ramsar|wetlands?|cop\d+|unfccc|iucn|emissions?|renewable|green hydrogen|cyclone|monsoon|imd|mangroves?|ngt)\b/gi, /\b(pollution|forests?|species|solar|wind energy|carbon|aqi|air quality|earthquake|floods?|drought|elephants?|tigers?|glaciers?|conservation|ecolog\w+|environment\w*|landslides?)\b/gi],
  science: [/\b(isro|nasa|satellites?|gaganyaan|chandrayaan|aditya-l1|quantum|genome|crispr|vaccines?|icmr|csir|space station|spacex|artificial intelligence|nobel)\b/gi, /\b(scientists?|researchers?|rockets?|launch vehicle|lunar|moon|mars|physics|dna|cells?|virus|disease|technology|\bai\b|telescope|study|spacecraft|orbit|fossils?)\b/gi],
  defence: [/\b(drdo|indian (army|navy|air force)|iaf|ins [a-z]+|missiles?|brahmos|agni|tejas|rafale|scorpene|submarines?|bsf|crpf|coast guard|defence (ministry|minister|acquisition)|theatre command|hal|lac|loc|joint exercise)\b/gi, /\b(military|army|navy|naval|air force|defence|warships?|fighter|aircraft|drones?|troops|soldiers?|radar|artillery|frigate|security forces|ammunition|exercise|combat|weapons?)\b/gi],
  schemes: [/\b(yojana|scheme|pm[- ]?(kisan|awas|jay|shri|surya)|ayushman|mgnrega|mission|digital india|aadhaar|swachh|jal jeevan|anganwadi|ncert|ugc|nep|cbse|nmc)\b/gi, /\b(welfare|beneficiar\w+|farmers?|health ministry|education ministry|women|tribal|hospitals?|nutrition|housing|literacy|pension|employment|skill)\b/gi],
  culture: [/\b(padma|bharat ratna|unesco heritage|heritage|archaeolog\w+|asi|sahitya akademi|jnanpith|geographical indication|gi tag|classical language|excavat\w+|booker|oscars?|gallantry|award\w*)\b/gi, /\b(festival|temple|museum|monuments?|manuscripts?|ancient|dance|literature|inscription|century|honou?red|folk|tradition\w*)\b/gi],
  sports: [/\b(olympics?|asian games|commonwealth games|world championships?|world cup|grand slam|davis cup|chess|fide|bwf|bcci|khel ratna|arjuna award|grandmaster|paralympic\w*|national games|thomas cup|wtc)\b/gi, /\b(gold medal|silver medal|bronze|medals?|champion\w*|title|final|record|wins?|won|hockey|badminton|wrestl\w+|boxing|athletics|shooting)\b/gi],
};
const JUNK = /\b(horoscope|box office|trailer|bigg boss|ott|recipe|watch:|live updates?|live score|live:|photos?:|quiz|web series|actress|actor|bollywood|tollywood|kollywood|rape[ds]?|raped|murder\w*|suicide|stabbed|molest\w*|dowry|playing xi|dream11|transfer news|ipl auction|gold (rate|price) today|petrol.*price today|stocks? to (buy|watch)|share price|sensex|nifty|lottery|weather today|viral|astrolog\w*|wordle|crossword|admit card|answer key|check steps|cutoff|premier league|la liga|serie a|captain|t20i?s?|odis?|ipl|isl|innings|vijay hazare|ranji|test win|sacks?|unbeaten|man(chester)? united|coffee-table|column|snapshots|highlights|in review|full interview|mark carney|bout|clean sweep|spinners?|u-19|knight riders|wasim akram|wickets?|gang|arrested|held for|dies? after|killed in (road|car|bus)|accident|morning briefing|top news|newsletter|podcast|opinion|editorial|letters to)\b/i;
const LOCAL = /\b(stages? protest|dharna|mla|collector|corporation commissioner|tahsildar|rowdy|police station|civic body|traffic|bandh|slams?|hits out|lashes|mocks?|taunts?|jibe|dig at|accuses?|alleges?|lash out|fraud|seize[sd]?|busts?|shooting)\b/i;

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", ndash: "–", mdash: "–", hellip: "…" };
const decode = (s: string) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&(\w+);/g, (m, n) => ENT[n] ?? m);
const tag = (x: string, t: string) => { const m = x.match(new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`, "i")); return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, "").trim() : ""; };
const text = (s: string) => decode(decode(s).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

function image(x: string): string | null {
  const c = [...x.matchAll(/<(?:media:content|media:thumbnail|enclosure)\b[^>]*?\burl=["']([^"']+)["']/gi)].map((m) => m[1]);
  const i = decode(tag(x, "description") + tag(x, "content:encoded")).match(/<img[^>]+src=["']([^"']+)["']/i);
  if (i) c.push(i[1]);
  const u = c.map((v) => decode(v).trim()).find((v) => /^https:\/\//.test(v) && !/\.(mp4|mp3|m3u8)/i.test(v));
  return u || null;
}
// Whole sentences up to ~110 words
function shorten(s: string) {
  s = s.replace(/\s*(The post .* appeared first on .*|Read more.*|\[…\]|\[\.\.\.\])$/i, "").trim();
  if (s.split(" ").length <= 110) return /[.!?…”"]$/.test(s) ? s : s + ".";
  let out = "";
  for (const p of s.match(/[^.!?]+(?:[.!?]+(?=\s|$)|[.!?](?=\S)[^.!?]*)+|.+$/g) || [s]) { if ((out + p).split(" ").length > 110) break; out += p; }
  return out.trim() || s.split(" ").slice(0, 100).join(" ") + "…";
}
function classify(title: string, summary: string, def: string | null) {
  let best = "", top = 0;
  for (const [k, [strong, weak]] of Object.entries(TOPICS)) {
    const u = (r: RegExp, s: string) => new Set((s.match(r) || []).map((v) => v.toLowerCase())).size;
    let n = u(strong, title) * 3 + u(weak, title) * 1.5 + u(strong, summary) * 2 + u(weak, summary) * 0.5;
    if (k === def) n += 1.5;
    if (n > top) { top = n; best = k; }
  }
  return { topic: best, score: Math.round(top) };
}
const STOP = new Set("the a an of in to for and on at with by from as is are be its it after over amid says will new india indian india's".split(" "));
const words = (t: string) => new Set(t.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)));
const same = (a: Set<string>, b: Set<string>) => { let n = 0; for (const w of a) if (b.has(w)) n++; return n >= 3 ? n / Math.min(a.size, b.size) : 0; };

Deno.serve(async (req) => {
  const ok = await (await db("rpc/ingest_allowed", { method: "POST", body: JSON.stringify({ p_secret: req.headers.get("x-ingest-secret") || "" }) })).json();
  if (ok !== true) return new Response("Forbidden", { status: 403 });
  const feeds = await (await db("feeds?active=eq.true&select=*")).json();
  const since = new Date(Date.now() - 4 * 864e5).toISOString();
  const seen = (await (await db(`articles?select=id,url,title,summary,more&published_at=gt.${since}&limit=1000&order=published_at.desc`)).json()).map((a: any) => ({ ...a, w: words(a.title) }));

  const batches = await Promise.all(feeds.map(async (f: any) => {
    let status = "", rows: any[] = [];
    try {
      const r = await fetch(f.url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; BriefBytes/1.0; RSS reader)" }, signal: AbortSignal.timeout(20000) });
      const items = (await r.text()).match(/<item[ >][\s\S]*?<\/item>/gi) || [];
      for (const x of items.slice(0, 60)) {
        const title = text(tag(x, "title")).replace(/\s*[|:]\s*(Explained|Report|Data)$/i, ""), summary = shorten(text(tag(x, "description")));
        const url = decode(tag(x, "link")).split("#")[0].trim(), t = Date.parse(tag(x, "pubDate"));
        if (!/^https:\/\//.test(url) || title.length < 25 || summary.length < 70 || isNaN(t) || t < Date.now() - 2 * 864e5) continue;
        if (JUNK.test(title) || LOCAL.test(title) || /[\u0900-\u097F]/.test(title)) continue;
        const c = classify(title, summary, f.default_topic);
        if (!c.topic || c.score < f.min_score) continue;
        rows.push({ url, title, summary, image: image(x), source: f.name.split(":")[0], topic: c.topic, score: Math.min(c.score, 12), published_at: new Date(Math.min(t, Date.now())).toISOString() });
      }
      status = `${r.status}: kept ${rows.length} of ${items.length}`;
    } catch (e) { status = "error: " + String(e).slice(0, 120); }
    await db(`feeds?id=eq.${f.id}`, { method: "PATCH", body: JSON.stringify({ last_status: status, last_run: new Date().toISOString() }) });
    return { feed: f.name, status, rows };
  }));

  const fresh: any[] = [], grown = new Set<any>();
  for (const a of batches.flatMap((b) => b.rows).sort((a, b) => +!!b.image - +!!a.image || b.score - a.score)) {
    const w = words(a.title);
    if (seen.some((s: any) => s.url === a.url || s.more.some((m: any) => m.url === a.url))) continue;
    const twin = seen.map((s: any) => ({ s, n: same(s.w, w) })).sort((x: any, y: any) => y.n - x.n)[0];
    if (twin?.n >= 0.45) {
      // Same story from another report: keep what it adds, if we are sure it is the same and it says something new.
      const t = twin.s, had = words([t.summary, ...t.more.map((m: any) => m.text)].join(" ")), add = words(a.summary);
      const fresh_ = [...add].filter((v) => !had.has(v)).length / add.size;
      if (twin.n >= 0.6 && t.more.length < 2 && fresh_ > 0.45) { t.more.push({ source: a.source, url: a.url, text: a.summary }); if (t.id) grown.add(t); }
      continue;
    }
    a.more = []; fresh.push(a); seen.push(Object.assign(a, { w }));
  }
  for (const a of fresh) delete a.w;
  for (const t of grown) await db(`articles?id=eq.${t.id}`, { method: "PATCH", body: JSON.stringify({ more: t.more }) });
  let error = null;
  if (fresh.length) {
    const r = await db("articles?on_conflict=url", { method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=minimal" }, body: JSON.stringify(fresh) });
    if (!r.ok) error = await r.text();
  }
  const detail = { feeds: batches.map((b) => `${b.feed} ${b.status}`), error };
  await db("ingest_runs", { method: "POST", body: JSON.stringify({ added: error ? 0 : fresh.length, detail }) });
  return Response.json({ added: fresh.length, ...detail });
});
