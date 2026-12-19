// Shared helpers for the g6-math Round 2/3/4 generators (never run on import).
export * from "./g5-math-lib.mjs";
import { sn, c } from "./g5-math-lib.mjs";
/** Signed number in brackets for display: (−3) */
export const P = (x) => (x < 0 ? `(${sn(x)})` : `${x}`);
/** Python-safe signed number: (-3) */
export const pe = (x) => (x < 0 ? `(${x})` : `${x}`);
export const sup = (n) => ({ 2: "²", 3: "³", 4: "⁴", 5: "⁵" }[n] ?? `^${n}`);
/** decimal string from an integer scaled by 10^p, trailing zeros trimmed */
export const dec = (iv, p) => {
  const neg = iv < 0, s = String(Math.abs(iv)).padStart(p + 1, "0");
  let t = p ? `${s.slice(0, -p)}.${s.slice(-p)}` : s;
  if (p) t = t.replace(/0+$/, "").replace(/\.$/, "");
  return (neg ? "−" : "") + t;
};
/** show a decimal with exactly p places */
export const decf = (iv, p) => { const s = String(Math.abs(iv)).padStart(p + 1, "0"); return (iv < 0 ? "−" : "") + (p ? `${s.slice(0, -p)}.${s.slice(-p)}` : s); };
export const price = (n) => `฿${c(n)}`;
export const prim = (n) => { const f = []; for (let p = 2; n > 1; p++) while (n % p === 0) { f.push(p); n /= p; } return f; };
/** prime factorisation text: 2² × 3 × 5 */
export const pf = (n) => { const f = prim(n), m = new Map(); f.forEach((p) => m.set(p, (m.get(p) ?? 0) + 1)); return [...m].map(([p, e]) => (e === 1 ? `${p}` : e <= 5 ? `${p}${sup(e)}` : `${p}^${e}`)).join(" × "); };
export const pfRep = (n) => prim(n).join(" × ");
/** simple stacked complex-fraction picture: top and bottom are strings like "2/3" or "4" */
export function cfSvg(top, bot) {
  const piece = (s, y) => {
    const m = String(s).match(/^(?:(\d+) )?(\d+)\/(\d+)$/);
    if (!m) return `<text x="45" y="${y + 6}" font-size="18" text-anchor="middle">${s}</text>`;
    const w = m[1] ? `<text x="28" y="${y + 6}" font-size="18" text-anchor="middle">${m[1]}</text>` : "";
    const cx = m[1] ? 56 : 45;
    return `${w}<text x="${cx}" y="${y - 4}" font-size="14" text-anchor="middle">${m[2]}</text><line x1="${cx - 8}" y1="${y}" x2="${cx + 8}" y2="${y}" stroke="#333" stroke-width="1.5"/><text x="${cx}" y="${y + 15}" font-size="14" text-anchor="middle">${m[3]}</text>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 120" font-family="sans-serif" fill="#333"><line x1="8" y1="60" x2="82" y2="60" stroke="#333" stroke-width="2.5"/>${piece(top, 30)}${piece(bot, 92)}</svg>`;
}
export const cfFig = (top, bot) => ({ figure: cfSvg(top, bot), figureAlt: `A complex fraction: ${top} on top of the long main bar and ${bot} underneath.` });
/** placeholder in a Round 4 list: replaced by a template from an earlier topic */
export const MIX = Symbol("mix");
export const fem = (r) => r.pick(["Mali", "Fah", "Ana", "Mia", "Nok", "Pim", "Lina", "Noi", "Dao"]);
export const mal = (r) => r.pick(["Ton", "Krit", "Leo", "Ben", "Arun"]);
// ---- algebra answer forms ----
const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
/** terms: [[coef, "x"], [coef, ""]...] */
const tt = (co, v) => { const a = Math.abs(co); return (a === 1 && v ? "" : String(a)) + v; };
export const algShow = (terms) => { const t = terms.filter(([co]) => co !== 0); if (!t.length) return "0"; return t.map(([co, v], i) => (i === 0 ? (co < 0 ? "−" : "") : co < 0 ? " − " : " + ") + tt(co, v)).join(""); };
export const algAnswers = (terms) => { const t = terms.filter(([co]) => co !== 0), out = new Set(); for (const p of perms(t)) { const s = p.map(([co, v], i) => (i === 0 ? (co < 0 ? "-" : "") : co < 0 ? " - " : " + ") + tt(co, v)).join(""); out.add(s.replace(/-/g, "−")); out.add(s); out.add(s.replace(/ /g, "")); out.add(s.replace(/ /g, "").replace(/-/g, "−")); } return [...out]; };
/** typographic clean-up: a hyphen before a digit that starts a number becomes a minus sign */
const mfix = (s) => (typeof s === "string" ? s.replace(/(^|[\s(=:,;])-(?=\d)/g, "$1−") : s);
export const fixQ = (q) => {
  if (!q) return q;
  q.stem = mfix(q.stem);
  q.hint = mfix(q.hint);
  q.solution = q.solution.map(mfix);
  if (q.options) q.options = q.options.map(mfix);
  if (q.table) q.table = { ...q.table, header: q.table.header.map(mfix), rows: q.table.rows.map((r) => r.map(mfix)) };
  return q;
};
const TXs = (x, y, s, extra = "") => `<text x="${x}" y="${y}" font-size="12" font-family="sans-serif" fill="#333" ${extra}>${s}</text>`;
/** Trapezium: parallel sides top a, bottom b, perpendicular height h. */
export function trapSvg(a, b, h, unit = "cm") {
  const k = Math.min(200 / Math.max(a, b), 100 / h), ox = 30, oy = 20, wb = b * k, wa = a * k, ht = h * k, off = (wb - wa) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 170"><polygon points="${ox},${oy + ht} ${ox + wb},${oy + ht} ${ox + off + wa},${oy} ${ox + off},${oy}" fill="#d0e4ff" stroke="#333" stroke-width="2"/><line x1="${ox + off}" y1="${oy}" x2="${ox + off}" y2="${oy + ht}" stroke="#333" stroke-dasharray="4 3"/>${TXs(ox + off + wa / 2, oy - 5, `${a} ${unit}`, 'text-anchor="middle"')}${TXs(ox + wb / 2, oy + ht + 18, `${b} ${unit}`, 'text-anchor="middle"')}${TXs(ox + off + 6, oy + ht / 2, `${h} ${unit}`)}</svg>`;
}
/** L-shape: outer W by H with a w by h notch cut from the top-right corner. */
export function lShapeSvg(W, H, w, h, unit = "m") {
  const k = Math.min(180 / W, 120 / H), ox = 40, oy = 20, X = (v) => ox + v * k, Y = (v) => oy + v * k;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 170"><polygon points="${X(0)},${Y(0)} ${X(W - w)},${Y(0)} ${X(W - w)},${Y(h)} ${X(W)},${Y(h)} ${X(W)},${Y(H)} ${X(0)},${Y(H)}" fill="#d0e4ff" stroke="#333" stroke-width="2"/>${TXs(X(W / 2), Y(H) + 16, `${W} ${unit}`, 'text-anchor="middle"')}${TXs(X(0) - 6, Y(H / 2), `${H} ${unit}`, 'text-anchor="end"')}${TXs(X(W - w / 2), Y(h) - 4, `${w} ${unit}`, 'text-anchor="middle"')}${TXs(X(W - w) - 4, Y(h / 2) + 4, `${h} ${unit}`, 'text-anchor="end"')}</svg>`;
}
