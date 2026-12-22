import { useEffect, useState } from "react";
import { Sheet } from "./ui.jsx";

let saved = null; const subs = new Set();
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); saved = e; subs.forEach((f) => f()); });
if ("serviceWorker" in navigator && import.meta.env.PROD) addEventListener("load", () => navigator.serviceWorker.register("/sw.js").then(() => navigator.serviceWorker.ready).then(async () => {
  // Keep the files this first visit already loaded, so the app opens offline straight away.
  const c = await caches.open("bb-1"); for (const r of performance.getEntriesByType("resource")) if (r.name.startsWith(location.origin + "/assets/") && !(await c.match(r.name))) await c.add(r.name);
}).catch(() => {}));

const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const inApp = /Instagram|FBAN|FBAV|Line\/|Snapchat/.test(ua);
const installed = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

export default function Install() {
  const [gone, setGone] = useState(installed), [help, setHelp] = useState(false), [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1), done = () => { setGone(true); setHelp(false); };
    subs.add(f); addEventListener("appinstalled", done); return () => { subs.delete(f); removeEventListener("appinstalled", done); };
  }, []);
  if (gone) return null;
  async function go() {
    if (!saved) return setHelp(true);
    saved.prompt(); const { outcome } = await saved.userChoice; saved = null;
    if (outcome === "accepted") setGone(true);
  }
  const steps = inApp ? ["Tap the three dots at the top right", `Choose Open in ${ios ? "Safari" : "Chrome"}`, "Tap Get app again there"]
    : ios ? ["Tap the Share button in Safari", "Choose Add to Home Screen", "Tap Add"]
    : ["Open your browser menu", "Choose Install app, or Add to Home screen", "Tap Install"];
  return (
    <>
      <button className="getapp" onClick={go} aria-label="Install the Brief Bytes app">
        <svg className="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.500l5 5 5-5M5 20h14" /></svg><span>Get app</span>
      </button>
      {help && <Sheet onClose={() => setHelp(false)} label="Install Brief Bytes"><div className="pad howto">
        <h2>Install Brief Bytes</h2><p>It opens from your home screen like any app, and takes almost no space.</p>
        <ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
      </div></Sheet>}
    </>
  );
}
