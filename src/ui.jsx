import { useEffect, useRef } from "react";
const P = {
  x: "M6 6l12 12M18 6L6 18", back: "M15 5l-7 7 7 7", up: "M6 15l6-6 6 6", out: "M8 16L17 7M9 7h8v8",
  undo: "M4 9h10a5 5 0 0 1 0 10H8M4 9l4-4M4 9l4 4", saved: "M7 4h10a1 1 0 0 1 1 1v15l-6-4.5L6 20V5a1 1 0 0 1 1-1z",
};
export const Icon = ({ n }) => <svg className={"i i-" + n} viewBox="0 0 24 24" aria-hidden="true"><path d={P[n]} /></svg>;
export const Logo = () => <svg className="logo" viewBox="0 0 34 42" role="img" aria-label="Brief Bytes"><path d="M4 2.5h15.5a8.25 8.25 0 0 1 0 16.5H4z" /><path className="fill" d="M4 23.5h18.5a8.25 8.25 0 0 1 0 16.5H4z" /></svg>;
export const Bubbles = ({ n }) => <span className="bubs" aria-hidden="true">{[1, 2, 3].map((i) => <i key={i} className={i <= n ? "on" : ""} />)}</span>;

export function Sheet({ onClose, label, children }) {
  const r = useRef(null);
  useEffect(() => { const d = r.current; d.showModal(); return () => d.close(); }, []);
  return <dialog ref={r} className="sheet" aria-label={label} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === r.current && onClose()}><div className="sheet-in"><button className="ic close" onClick={onClose} aria-label="Close"><Icon n="x" /></button>{children}</div></dialog>;
}

// The name, answered on an OMR sheet: each letter is a 4 by 7 block of filled bubbles.
const L = { B: "1110100110011110100110011110", R: "1110100110011110110010101001", I: "111010010010010010111", E: "1111100010001110100010001111", F: "1111100010001110100010001000", Y: "1001100110010110001000100010", T: "111010010010010010010", S: "0111100010000110000100011110" };
function dots(word) { const out = []; let x = 0; for (const c of word) { const w = L[c].length / 7; [...L[c]].forEach((b, i) => b === "1" && out.push([x + (i % w), Math.floor(i / w)])); x += w + 1; } return { out, w: x - 1 }; }
export function DotTitle() {
  const a = dots("BRIEF"), b = dots("BYTES"), W = Math.max(a.w, b.w) + 2, H = 19, on = new Set([...a.out.map(([x, y]) => `${x + 1},${y + 1}`), ...b.out.map(([x, y]) => `${x + 1},${y + 10}`)]);
  const c = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) c.push([x, y, on.has(`${x},${y}`)]);
  return <svg className="dots" viewBox={`0 0 ${W * 10} ${H * 10}`} role="img" aria-label="Brief Bytes">{c.map(([x, y, f]) => <circle key={x + "," + y} cx={x * 10 + 5} cy={y * 10 + 5} r="3.7" className={f ? "on" : ""} style={f ? { animationDelay: `${x * 28 + y * 9}ms` } : null} />)}</svg>;
}
