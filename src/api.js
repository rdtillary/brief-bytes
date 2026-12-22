const URL = "https://sxhizpyysiipdbbyqoml.supabase.co/rest/v1/";
const KEY = "sb_publishable_Sn7H2Y4_Rt1xO5DNtKMVUg_m5Ksh6yI"; // public by design: tables are locked, only functions are open
const headers = { apikey: KEY, "Content-Type": "application/json" };

export async function rpc(name, args = {}) {
  let r;
  try { r = await fetch(URL + "rpc/" + name, { method: "POST", headers, body: JSON.stringify(args) }); }
  catch { throw new Error("No connection. Check your internet and try again."); }
  const t = await r.text(), d = t ? JSON.parse(t) : null;
  if (!r.ok) throw new Error(d?.code === "P0001" ? d.message : "Something broke on our side. Try again in a minute.");
  return d;
}
export const examDates = async () => {
  try { const r = await fetch(URL + "exam_dates?select=exam,label,on_date&order=on_date", { headers }); return r.ok ? r.json() : []; } catch { return []; }
};

export const store = {
  get(k, d = null) { try { return JSON.parse(localStorage.getItem("bb." + k)) ?? d; } catch { return d; } },
  set(k, v) { try { v == null ? localStorage.removeItem("bb." + k) : localStorage.setItem("bb." + k, JSON.stringify(v)); } catch {} },
};

// Swipes are queued so a dropped connection never loses one.
let busy = false;
export function queueSwipe(user, article, action) { store.set("queue", [...store.get("queue", []), { p_user: user, p_article: article, p_action: action }]); return flush(); }
export async function flush() {
  if (busy) return; busy = true;
  try { let q; while ((q = store.get("queue", [])).length) { await rpc("swipe", q[0]); store.set("queue", store.get("queue", []).slice(1)); } }
  catch (e) { if (!/connection/.test(e.message)) store.set("queue", store.get("queue", []).slice(1)); }
  finally { busy = false; }
}
export const pending = () => new Set(store.get("queue", []).filter((q) => q.p_action).map((q) => q.p_article));
