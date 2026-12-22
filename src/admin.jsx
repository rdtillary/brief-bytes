import { useEffect, useState } from "react";
import { rpc, store } from "./api.js";
import { EXAMS, TOPICS, ago, niceDate } from "./exams.js";
import { examDates } from "./api.js";
import { Icon, Logo } from "./ui.jsx";

export default function Admin({ email, onClose }) {
  const code = location.hash.startsWith("#setup=") ? location.hash.slice(7) : null;
  const [token, setToken] = useState(() => (code ? null : store.get("admin")));
  const enter = (t) => { store.set("admin", t); history.replaceState(null, "", "/"); setToken(t); };
  return (
    <main className="page admin">
      <header className="bar"><button className="ic" onClick={onClose} aria-label="Back to cards"><Icon n="back" /></button><h1>Admin</h1><Logo /></header>
      {token ? <Panel token={token} onEnd={() => { store.set("admin", null); setToken(null); }} /> : <Gate code={code} email={email} onDone={enter} />}
    </main>
  );
}

function Gate({ code, email, onDone }) {
  const [err, setErr] = useState("");
  async function go(e) {
    e.preventDefault(); const f = new FormData(e.target), p = f.get("pass"); setErr("");
    try {
      if (code) { if (p !== f.get("again")) return setErr("The two passcodes do not match."); onDone(await rpc("admin_setup", { p_code: code, p_passcode: p })); }
      else { const t = await rpc("admin_login", { p_email: f.get("email"), p_passcode: p }); t ? onDone(t) : setErr("That email and passcode do not match."); }
    } catch (x) { setErr(x.message); }
  }
  return (
    <form className="stackform" onSubmit={go}>
      <h2>{code ? "Choose your admin passcode" : "Enter your admin passcode"}</h2>
      {!code && <label>Email<input name="email" type="email" defaultValue={email} autoComplete="username" required /></label>}
      <label>Passcode<input name="pass" type="password" minLength="8" autoComplete={code ? "new-password" : "current-password"} required /></label>
      {code && <label>Passcode again<input name="again" type="password" autoComplete="new-password" required /></label>}
      {err && <p className="err" role="alert">{err}</p>}
      <button className="btn">{code ? "Set passcode" : "Open admin"}</button>
      {code && <p className="fine">Use at least 8 characters. This link works once.</p>}
    </form>
  );
}

function Panel({ token, onEnd }) {
  const [o, setO] = useState(null), [arts, setArts] = useState([]), [q, setQ] = useState(""), [msg, setMsg] = useState(""), [dates, setDates] = useState([]);
  const call = async (name, args = {}) => { try { return await rpc(name, { p_token: token, ...args }); } catch (e) { setMsg(e.message); if (/session ended/.test(e.message)) onEnd(); throw e; } };
  const load = () => call("admin_overview").then(setO).catch(() => {});
  const find = (s = q) => call("admin_articles", { p_query: s }).then(setArts).catch(() => {});
  useEffect(() => { load(); find(""); examDates().then(setDates); }, []);
  const act = async (name, args, ok, then) => { try { await call(name, args); setMsg(ok); then?.(); } catch {} };
  const flag = (a, k) => act("admin_flag", { p_article: a.id, p_pinned: k === "pinned" ? !a.pinned : a.pinned, p_hidden: k === "hidden" ? !a.hidden : a.hidden }, k === "pinned" ? (a.pinned ? "Unpinned" : "Pinned to the top") : a.hidden ? "Showing again" : "Hidden from everyone", find);
  function add(e) {
    e.preventDefault(); const t = e.target, f = Object.fromEntries(new FormData(t));
    act("admin_add", { p_title: f.title, p_summary: f.summary, p_topic: f.topic, p_url: f.url, p_image: f.image, p_source: f.source }, "Card added and pinned", () => { t.reset(); find(); });
  }
  function addDate(e) {
    e.preventDefault(); const t = e.target, f = Object.fromEntries(new FormData(t));
    act("admin_date", { p_exam: f.exam, p_label: f.label, p_date: f.date }, "Date saved", () => { t.reset(); examDates().then(setDates); });
  }
  if (!o) return <p className="lede">{msg || "Loading…"}</p>;
  return (
    <>
      {msg && <p className="toast" role="status" onClick={() => setMsg("")}>{msg}</p>}
      <dl className="stats">{[["Readers", o.users], ["Active today", o.active], ["Live cards", o.cards], ["Saves", o.saves]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <section><h2>News updates</h2>
        <button className="btn" onClick={() => act("admin_refresh", {}, "Fetching. New cards show in about 20 seconds.", () => setTimeout(() => { load(); find(); }, 20000))}>Fetch news now</button>
        <ul className="plain">{o.runs.map((r) => <li key={r.ran_at}><span>{ago(r.ran_at)}</span><b>{r.added} new cards</b></li>)}</ul>
      </section>
      <section><h2>Cards</h2>
        <form className="inline" onSubmit={(e) => { e.preventDefault(); find(); }}><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search headlines" aria-label="Search headlines" /><button className="btn">Search</button></form>
        <ul className="plain cards">{arts.map((a) => <li key={a.id} className={a.hidden ? "off" : ""}><span>{a.title}<small>{TOPICS[a.topic]}, {a.source}, {ago(a.published_at)}</small></span><button onClick={() => flag(a, "pinned")}>{a.pinned ? "Unpin" : "Pin"}</button><button onClick={() => flag(a, "hidden")}>{a.hidden ? "Show" : "Hide"}</button></li>)}</ul>
      </section>
      <section><h2>Add a card</h2><form className="stackform" onSubmit={add}>
        <label>Headline<input name="title" required /></label><label>Summary<textarea name="summary" rows="4" maxLength="500" required /></label>
        <label>Topic<select name="topic">{Object.entries(TOPICS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Link to the story<input name="url" type="url" placeholder="https://" required /></label><label>Photo link (optional)<input name="image" type="url" placeholder="https://" /></label><label>Source name<input name="source" /></label>
        <button className="btn">Add card</button></form></section>
      <section><h2>Exam dates</h2>
        <ul className="plain">{dates.map((d) => <li key={d.exam + d.label}><span>{EXAMS.find((e) => e.id === d.exam)?.name}: {d.label}<small>{niceDate(d.on_date)}</small></span><button onClick={() => act("admin_date", { p_exam: d.exam, p_label: d.label, p_date: null }, "Date removed", () => examDates().then(setDates))}>Remove</button></li>)}</ul>
        <form className="stackform" onSubmit={addDate}><label>Exam<select name="exam">{EXAMS.map((e) => <option key={e.id} value={e.id}>{e.full}</option>)}</select></label><label>What happens<input name="label" placeholder="Tier I exam" required /></label><label>Date<input name="date" type="date" required /></label><button className="btn">Save date</button></form></section>
      <section><h2>Sources</h2><ul className="plain">{o.feeds.map((f) => <li key={f.id} className={f.active ? "" : "off"}><span>{f.name}<small>{f.last_status || "Not run yet"}</small></span><button onClick={() => act("admin_feed", { p_feed: f.id, p_active: !f.active }, f.active ? "Source paused" : "Source on", load)}>{f.active ? "Pause" : "Turn on"}</button></li>)}</ul></section>
      <section><h2>Readers</h2><ul className="plain">{o.people.map((p) => <li key={p.email}><span>{p.name}<small>{p.email}</small></span><span>{EXAMS.find((e) => e.id === p.exam)?.name || "No exam"}<small>{p.saves} saved, {ago(p.last_seen)}</small></span></li>)}</ul></section>
      <button className="btn line" onClick={onEnd}>Lock admin</button>
    </>
  );
}
