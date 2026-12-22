import { StrictMode, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/anek-latin/wdth.css";
import "./style.css";
import { rpc, examDates, store, queueSwipe, flush, pending } from "./api.js";
import { EXAMS, TOPICS, examById, examView, noteDown, facts, rank, ago, nextUpdate, daysTo, niceDate, wear, practice } from "./exams.js";
import { Logo, Icon, Sheet, DotTitle } from "./ui.jsx";
import { Scene, Mark, Marks } from "./art.jsx";
import Admin from "./admin.jsx";
import Install from "./install.jsx";

function App() {
  const [user, setUser] = useState(() => store.get("user"));
  const [view, setView] = useState(() => (location.hash.startsWith("#setup=") ? "admin" : "deck"));
  const save = (u) => { store.set("user", u); setUser(u); };
  useEffect(() => { flush(); }, []);
  useLayoutEffect(() => { if (view !== "pick") wear(user?.exam && examById(user.exam)); }, [user?.exam, view]);
  if (view === "admin") return <Admin email={user?.email} onClose={() => { history.replaceState(null, "", "/"); setView("deck"); }} />;
  if (!user) return <Login onDone={save} />;
  if (!user.exam || view === "pick") return <Pick user={user} onDone={async (exam) => { await rpc("set_exam", { p_user: user.id, p_exam: exam }); save({ ...user, exam }); setView("deck"); }} onBack={user.exam ? () => setView("deck") : null} />;
  return <Deck key={user.exam} user={user} view={view} setView={setView} onLeave={() => { store.set("user", null); setView("deck"); setUser(null); }} />;
}

function Login({ onDone }) {
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  async function go(e) {
    e.preventDefault(); const f = new FormData(e.target); setErr(""); setBusy(true);
    try { onDone(await rpc("sign_in", { p_name: f.get("name"), p_email: f.get("email") })); } catch (x) { setErr(x.message); setBusy(false); }
  }
  return (
    <main className="login">
      <DotTitle />
      <div className="login-body">
        <h1>The day’s current affairs, marked for your exam</h1>
        <form onSubmit={go} noValidate>
          <label>Name<input name="name" autoComplete="name" maxLength="60" required /></label>
          <label>Email<input name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" required /></label>
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn" disabled={busy}>{busy ? "Opening…" : "Start reading"}</button>
          <p className="fine">No password, no code. Your email only brings your saved cards back on another phone.</p>
        </form>
      </div>
    </main>
  );
}

function Pick({ user, onDone, onBack }) {
  const [sel, setSel] = useState(user.exam), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  useLayoutEffect(() => { wear(sel && examById(sel)); }, [sel]);
  async function go() { setBusy(true); setErr(""); try { await onDone(sel); } catch (x) { setErr(x.message); setBusy(false); } }
  return (
    <main className="pick">
      <header className="bar">{onBack ? <button className="ic" onClick={onBack} aria-label="Back"><Icon n="back" /></button> : <Logo />}</header>
      <h1>Which exam are you preparing for?</h1>
      <p className="lede">Your cards, colours and tips follow this choice. Change it any time.</p>
      <div className="opts" role="radiogroup" aria-label="Exam">
        {EXAMS.map((e) => (
          <button key={e.id} role="radio" aria-checked={sel === e.id} className="opt" onClick={() => setSel(e.id)}>
            <span className="tile" style={{ background: e.pen }}><Mark id={e.id} /></span><span>{e.full}</span><i className="pip" />
          </button>
        ))}
      </div>
      <div className="dock">{err && <p className="err" role="alert">{err}</p>}<button className="btn" disabled={!sel || busy} onClick={go}>{busy ? "Saving…" : sel ? `Show ${examById(sel).name} cards` : "Pick an exam"}</button></div>
    </main>
  );
}

const keep = (t) => t.replace(/-(?=\d)/g, "-\u2060"); // stop HTT-40 splitting across lines

function ExamPanel({ card, exam, dates }) {
  const v = examView(exam, card.topic), next = dates.filter((d) => d.exam === exam.id && daysTo(d.on_date) >= 0)[0];
  return (
    <div className="panel">
      <div className="yield"><Marks id={exam.id} n={v.weight} /><strong>{v.label}</strong></div>
      <p className="stages">{v.stages.map((x) => <span key={x}>{x}</span>)}</p>
      <dl>
        <dt>Where it fits</dt><dd>{v.paper}</dd>
        <dt>How it is asked</dt><dd>{v.ask}</dd>
        <dt>Practise: {practice(exam, card.topic)[0].toLowerCase()}</dt><dd>{practice(exam, card.topic)[1]}</dd>
        <dt>Note down</dt><dd><ul className="ticks">{noteDown(card.topic).map((t) => <li key={t}>{t}</li>)}</ul></dd>
        {next && <><dt>Next date</dt><dd>{next.label}, {niceDate(next.on_date)}</dd></>}
      </dl>
    </div>
  );
}

const Tag = ({ t }) => <span className={"tag c-" + t}>{TOPICS[t]}</span>;
function Words({ card, n }) {
  return (<>
    <p className="sum">{card.summary}</p>
    {(card.more || []).map((m) => <p className="sum" key={m.url}><b>{m.source} adds:</b> {m.text}</p>)}
    <div className="know"><h4>Background</h4>{facts(card).slice(0, n).map((f) => <p key={f.name}><b>{f.name}.</b> {f.fact}</p>)}</div>
  </>);
}
function Photo({ card, eager, exam }) {
  const [bad, setBad] = useState(false);
  return (
    <div className={"photo t-" + card.topic}>
      {card.image && !bad
        ? <img src={card.image} alt="" referrerPolicy="no-referrer" draggable="false" loading={eager ? "eager" : "lazy"} onError={() => setBad(true)} />
        : <span className={"nophoto c-" + card.topic}>{exam ? <Scene id={exam.id} /> : null}</span>}
    </div>
  );
}

function Card({ card, exam, pos, onSwipe, onOpen, fly }) {
  const el = useRef(null), d = useRef(null), top = pos === 0;
  const paint = (x, y, ms = 0) => {
    const n = el.current; if (!n) return;
    n.style.transition = ms ? `transform ${ms}ms cubic-bezier(.2,.8,.3,1)` : "none";
    n.style.transform = `translate(${x}px,${y}px) rotate(${x * 0.045}deg)`;
    const p = Math.min(1, Math.abs(x) / 110);
    n.style.setProperty("--save", x > 0 ? p : 0); n.style.setProperty("--del", x < 0 ? p : 0);
  };
  const leave = (dir, y = 0) => { const w = Math.max(innerWidth, 500); paint(dir * w * 1.1, y, 280); d.current = "gone"; setTimeout(() => onSwipe(card, dir > 0 ? "save" : "delete"), 190); };
  useEffect(() => { if (top && fly && d.current !== "gone") leave(fly.dir); }, [fly]);
  const h = top ? {
    onPointerDown(e) { if (d.current === "gone" || e.button > 0) return; d.current = { x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, dy: 0 }; },
    onPointerMove(e) {
      const s = d.current; if (!s || s === "gone") return;
      s.dx = e.clientX - s.x; s.dy = e.clientY - s.y;
      if (!s.on && Math.abs(s.dx) > 8) { s.on = true; try { el.current.setPointerCapture(e.pointerId); } catch {} }
      if (s.on) paint(s.dx, s.dy * 0.25);
    },
    onPointerUp() {
      const s = d.current; if (!s || s === "gone") return; d.current = null;
      if (!s.on) return;
      const v = s.dx / (performance.now() - s.t);
      if (Math.abs(s.dx) > 105 || (Math.abs(v) > 0.55 && Math.abs(s.dx) > 40)) leave(Math.sign(s.dx), s.dy * 0.4); else paint(0, 0, 320);
      s.on && (el.current.dataset.drag = "1", setTimeout(() => el.current && delete el.current.dataset.drag, 50));
    },
    onPointerCancel() { if (d.current && d.current !== "gone") { d.current = null; paint(0, 0, 320); } },
    onClick() { if (!el.current.dataset.drag && d.current !== "gone") onOpen(card); },
  } : {};
  const v = examView(exam, card.topic);
  return (
    <article ref={el} className={"card p" + pos + " c-" + card.topic} aria-hidden={!top} {...h}>
      <Photo card={card} eager exam={exam} />
      <div className="stamp save"><i /><span>Save</span></div><div className="stamp del"><i /><span>Delete</span></div>
      <div className="news">
        <p className="meta"><Tag t={card.topic} /><span>{card.source}, {ago(card.published_at)}</span></p>
        <h2>{keep(card.title)}</h2>
        <Words card={card} n={3} />
      </div>
      <button className="strip" onClick={(e) => { if (top && !el.current.dataset.drag && d.current !== "gone") { e.stopPropagation(); onOpen({ ...card, atExam: true }); } }} tabIndex={top ? 0 : -1} aria-label={`${exam.name} view: ${v.label}. Open details`}>
        <span className="strip-top"><b>{exam.name} view</b><Marks id={exam.id} n={v.weight} /><span className="stages">{v.stages.map((x) => <span key={x}>{x}</span>)}</span><Icon n="up" /></span>
        <span className="strip-ask">{v.ask}</span>
      </button>
    </article>
  );
}

function Detail({ card, exam, dates, onClose, children }) {
  const sec = useRef(null);
  useEffect(() => { if (card.atExam) sec.current.parentNode.scrollTop = sec.current.offsetTop; }, []);
  return (
    <Sheet onClose={onClose} label={card.title}>
      <div className={"c-" + card.topic}><Photo card={card} eager exam={exam} />
      <div className="pad">
        <p className="meta"><Tag t={card.topic} /><span>{card.source}, {ago(card.published_at)}</span></p>
        <h2>{keep(card.title)}</h2><Words card={card} n={4} />
        <a className="link" href={card.url} target="_blank" rel="noopener noreferrer">Read the full story at {card.source}<Icon n="out" /></a>
      </div></div>
      <section className={"exam-sec c-" + card.topic} ref={sec}><h3>{exam.name} view</h3><ExamPanel card={card} exam={exam} dates={dates} /></section>
      {children}
    </Sheet>
  );
}

function Deck({ user, view, setView, onLeave }) {
  const exam = examById(user.exam);
  const [cards, setCards] = useState(null), [err, setErr] = useState(""), [open, setOpen] = useState(null), [fly, setFly] = useState(null);
  const [undo, setUndo] = useState([]), [dates, setDates] = useState([]), [saved, setSaved] = useState(null), [done, setDone] = useState(0), [menu, setMenu] = useState(false);
  const loaded = useRef(0), gone = useRef(new Set());

  async function load() {
    setErr("");
    try {
      const skip = pending(), all = (await rpc("get_deck", { p_user: user.id })).filter((a) => !skip.has(a.id) && !gone.current.has(a.id));
      loaded.current = Date.now();
      // Keep the two cards already on screen; slot newer ones in behind them.
      setCards((c) => { const keep = (c || []).slice(0, 2), ids = new Set(keep.map((k) => k.id)); return [...keep, ...rank(all.filter((a) => !ids.has(a.id)), exam)]; });
    } catch (e) { setErr(e.message); }
  }
  const loadSaved = () => rpc("get_saved", { p_user: user.id }).then(setSaved).catch(() => setSaved((s) => s || []));
  useEffect(() => {
    load(); loadSaved(); examDates().then(setDates);
    const tick = () => { if (!document.hidden && Date.now() - loaded.current > 6e5) { flush(); load(); } };
    const t = setInterval(tick, 6e4); document.addEventListener("visibilitychange", tick); addEventListener("online", flush);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", tick); removeEventListener("online", flush); };
  }, []);

  function onSwipe(card, action) {
    gone.current.add(card.id); setFly(null);
    setCards((c) => c.filter((x) => x.id !== card.id)); setUndo((u) => [...u.slice(-19), { card, action }]); setDone((n) => n + 1);
    if (action === "save") setSaved((s) => [{ ...card, saved_at: new Date().toISOString() }, ...(s || [])]);
    queueSwipe(user.id, card.id, action);
  }
  function onUndo() {
    const last = undo.at(-1); if (!last) return;
    gone.current.delete(last.card.id); setUndo((u) => u.slice(0, -1)); setCards((c) => [last.card, ...c]); setDone((n) => n - 1);
    setSaved((s) => s?.filter((x) => x.id !== last.card.id)); queueSwipe(user.id, last.card.id, null);
  }
  const go = (dir) => cards?.length && !fly && (setOpen(null), setFly({ dir }));
  useEffect(() => {
    const k = (e) => { if (view !== "deck" || open || menu || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowUp" && cards?.[0]) setOpen(cards[0]); if (e.key === "z") onUndo(); };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  });

  if (view === "saved") return <Saved list={saved} exam={exam} dates={dates} onBack={() => setView("deck")} onRemove={(a) => { setSaved((s) => s.filter((x) => x.id !== a.id)); queueSwipe(user.id, a.id, "delete"); }} />;
  if (view === "exam") return <ExamPage exam={exam} dates={dates} onBack={() => setView("deck")} onChange={() => setView("pick")} />;

  const next = dates.filter((d) => d.exam === exam.id && daysTo(d.on_date) >= 0 && /exam|prelims/i.test(d.label))[0], n = next && daysTo(next.on_date);
  return (
    <main className="deck">
      <header className="bar">
        <button className="brand" onClick={() => setMenu(true)} aria-label="Menu"><Logo /><span>Brief Bytes</span></button>
        <button className="chip" onClick={() => setView("exam")}><Mark id={exam.id} />{exam.name}{next && <span>{n === 0 ? "today" : `${n} days`}</span>}</button>
        <button className="ic" onClick={() => setView("saved")} aria-label={`Saved cards, ${saved?.length || 0}`}><Icon n="saved" />{saved?.length > 0 && <em>{saved.length > 99 ? "99+" : saved.length}</em>}</button>
      </header>
      <div className="stage">
        <div className="stack">
          {cards === null && !err && <div className="card p0 wait"><div className="photo" /><div className="news"><i /><i /><i /></div></div>}
          {err && !cards?.length && <div className="empty"><h2>Cards did not load</h2><p>{err}</p><button className="btn" onClick={load}>Try again</button></div>}
          {cards?.length === 0 && !err && <div className="empty"><Marks id={exam.id} n={3} /><h2>You are up to date</h2><p>{done > 0 ? `You went through ${done} card${done > 1 ? "s" : ""}. ` : ""}New cards arrive at {nextUpdate()}.</p><button className="btn" onClick={() => setView("saved")}>Revise saved cards</button></div>}
          {cards?.slice(0, 3).map((c, i) => <Card key={c.id} card={c} exam={exam} pos={i} onSwipe={onSwipe} onOpen={setOpen} fly={i === 0 ? fly : null} />).reverse()}
        </div>
        {cards?.[0] && <aside className={"side c-" + cards[0].topic}><h3>{exam.name} view</h3><ExamPanel card={cards[0]} exam={exam} dates={dates} /></aside>}
      </div>
      <footer className="acts"><Scene id={exam.id} />
        <button className="act del" onClick={() => go(-1)} disabled={!cards?.length}><span className="big"><Icon n="x" /></span>Delete</button>
        <button className="act undo" onClick={onUndo} disabled={!undo.length}><span className="big"><Icon n="undo" /></span>Undo</button>
        <button className="act save" onClick={() => go(1)} disabled={!cards?.length}><span className="big"><Icon n="saved" /></span>Save</button>
      </footer>
      {open && <Detail card={open} exam={exam} dates={dates} onClose={() => setOpen(null)}><div className="two"><button className="btn line" onClick={() => go(-1)}>Delete</button><button className="btn" onClick={() => go(1)}>Save</button></div></Detail>}
      {menu && <Sheet onClose={() => setMenu(false)} label="Menu"><div className="pad menu">
        <h2>{user.name}</h2><p>{user.email}</p>
        <button onClick={() => { setMenu(false); setView("pick"); }}>Change exam<span>{exam.name}</span></button>
        <button onClick={() => { setMenu(false); setView("saved"); }}>Saved cards<span>{saved?.length || 0}</span></button>
        <button onClick={() => { setMenu(false); setView("exam"); }}>Exam dates and pattern</button>
        {user.is_admin && <button onClick={() => setView("admin")}>Admin</button>}
        <button onClick={onLeave}>Log out</button>
        <p className="fine">New cards every 2 hours, next at {nextUpdate()}. Headlines, summaries and photos belong to the publishers named on each card.</p>
      </div></Sheet>}
    </main>
  );
}

function Saved({ list, exam, dates, onBack, onRemove }) {
  const [t, setT] = useState(null), [q, setQ] = useState(""), [open, setOpen] = useState(null);
  const topics = useMemo(() => Object.keys(TOPICS).filter((k) => list?.some((a) => a.topic === k)), [list]);
  const on = topics.includes(t) ? t : null;
  const shown = (list || []).filter((a) => (!on || a.topic === on) && (a.title + a.summary).toLowerCase().includes(q.toLowerCase()));
  return (
    <main className="page">
      <header className="bar"><button className="ic" onClick={onBack} aria-label="Back to cards"><Icon n="back" /></button><h1>Saved</h1></header>
      {list?.length > 0 && <><input className="search" type="search" placeholder="Search saved cards" aria-label="Search saved cards" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="filters">{[null, ...topics].map((k) => <button key={k || "all"} aria-pressed={on === k} className={k ? "c-" + k : ""} onClick={() => setT(k)}>{k ? TOPICS[k] : "All"}</button>)}</div></>}
      {list === null && <p className="lede">Loading your cards…</p>}
      {list?.length === 0 && <div className="empty"><h2>Nothing saved yet</h2><p>Swipe a card right and it waits here for revision.</p><button className="btn" onClick={onBack}>Go to cards</button></div>}
      {list?.length > 0 && !shown.length && <p className="lede">No saved card matches that.</p>}
      <ul className="rows">{shown.map((a) => <li key={a.id}><button onClick={() => setOpen(a)}><Photo card={a} exam={exam} /><span><b>{a.title}</b><small><Tag t={a.topic} /> {ago(a.published_at)}</small></span></button></li>)}</ul>
      {open && <Detail card={open} exam={exam} dates={dates} onClose={() => setOpen(null)}><div className="two"><button className="btn line" onClick={() => { onRemove(open); setOpen(null); }}>Remove from saved</button></div></Detail>}
    </main>
  );
}

function ExamPage({ exam, dates, onBack, onChange }) {
  const mine = dates.filter((d) => d.exam === exam.id && daysTo(d.on_date) >= 0);
  return (
    <main className="page">
      <header className="bar"><button className="ic" onClick={onBack} aria-label="Back to cards"><Icon n="back" /></button><h1>{exam.full}</h1></header>
      <Scene id={exam.id} className="hero" />
      <section><h2>Dates</h2>
        {mine.length ? <ol className="dates">{mine.map((d) => <li key={d.label}><b>{daysTo(d.on_date) || "Today"}{daysTo(d.on_date) > 0 && <small>days</small>}</b><span>{d.label}<small>{niceDate(d.on_date)}</small></span></li>)}</ol> : <p>No confirmed date added yet. Check the official notice.</p>}
        {exam.site && <a className="link" href={exam.site} target="_blank" rel="noopener noreferrer">Check the official site<Icon n="out" /></a>}
      </section>
      <section><h2>What to read for</h2><ul className="weights">{Object.keys(TOPICS).sort((a, b) => exam.w[b] - exam.w[a]).map((t) => <li key={t}><Tag t={t} /><Marks id={exam.id} n={exam.w[t]} /></li>)}</ul></section>
      <section><h2>Paper pattern</h2><ul className="ticks">{exam.pattern.map((p) => <li key={p}>{p}</li>)}</ul><p className="fine">Patterns can change. The latest official notification is final.</p></section>
      <section className="tip"><h2>How to use your cards</h2><p>{exam.tip}</p></section>
      <button className="btn line" onClick={onChange}>Change exam</button>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<StrictMode><App /><Install /></StrictMode>);
