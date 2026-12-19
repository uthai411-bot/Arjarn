// Helpers for the g5-math NEW topics (t15-t24, BRIEF3 gap closing). Re-uses the g4 helpers and figures.
import { existingStems as existingStems0 } from "./g4-math-new-lib.mjs";
export * from "./g4-math-new-lib.mjs";
import { S, TXT, dec } from "./g4-math-new-lib.mjs";

export const existingStems = () => existingStems0("g5-math");

/** integer v (scaled by 10^p) with no trailing zero in its last place. */
export const nz = (r, lo, hi) => {
  let v;
  do v = r.int(lo, hi);
  while (v % 10 === 0);
  return v;
};
/** (v / 10^p) * 10^k as text */
export const mulP = (v, p, k) => (k >= p ? String(v * 10 ** (k - p)) : dec(v, p - k));
/** (v / 10^p) / 10^k as text */
export const divP = (v, p, k) => dec(v, p + k);
export const sup = (k) => String(k).split("").map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("");
export const pow10 = (k) => `10${sup(k)}`;

/** First-quadrant grid 0..max (x across, y up) with labelled points: pts = [{x, y, label?}]; joinLine draws a line through the points. */
export function gridPtsSvg(max, pts, joinLine = false, xl = "x", yl = "y") {
  const s = Math.floor(200 / max), o = 28, H = o + max * s + 22;
  let b = "";
  const st = max > 12 ? 2 : 1;
  for (let i = 0; i <= max; i += st) {
    b += `<line x1="${o + i * s}" y1="${H - 22}" x2="${o + i * s}" y2="${H - 22 - max * s}" stroke="#ddd"/><line x1="${o}" y1="${H - 22 - i * s}" x2="${o + max * s}" y2="${H - 22 - i * s}" stroke="#ddd"/>`;
    b += TXT(o + i * s, H - 8, String(i), 'font-size="10"') + TXT(o - 9, H - 22 - i * s + 4, String(i), 'font-size="10"');
  }
  b += `<path d="M${o} ${H - 22 - max * s - 4}V${H - 22}H${o + max * s + 4}" stroke="#333" stroke-width="2" fill="none"/>`;
  b += TXT(o + max * s + 4, H - 8, xl, 'font-weight="bold"') + TXT(o - 4, H - 22 - max * s - 8, yl, 'font-weight="bold"');
  if (joinLine && pts.length > 1) b += `<polyline points="${pts.map((p) => `${o + p.x * s},${H - 22 - p.y * s}`).join(" ")}" fill="none" stroke="#1d6fb8" stroke-width="1.6"/>`;
  for (const p of pts) {
    b += `<circle cx="${o + p.x * s}" cy="${H - 22 - p.y * s}" r="4.5" fill="#e0701b"/>`;
    if (p.label) b += TXT(o + p.x * s + 9, H - 22 - p.y * s - 7, p.label, 'font-weight="bold" font-size="12"');
  }
  return S(o + max * s + 28, H, b);
}

/** Protractor: baseline with 0 on the right, scale labels every 30 degrees, ray at `a` degrees. */
export function protractorSvg(a) {
  const cx = 130, cy = 120, R = 100;
  const pt = (deg, r) => [(cx + r * Math.cos((deg * Math.PI) / 180)).toFixed(1), (cy - r * Math.sin((deg * Math.PI) / 180)).toFixed(1)];
  let b = `<path d="M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy} Z" fill="#f3f8ff" stroke="#333" stroke-width="1.5"/>`;
  for (let d = 0; d <= 180; d += 10) {
    const [x1, y1] = pt(d, R), [x2, y2] = pt(d, d % 30 === 0 ? R - 12 : R - 7);
    b += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#333"/>`;
    if (d % 30 === 0) { const [tx, ty] = pt(d, R - 22); b += TXT(tx, (+ty + 4).toFixed(1), String(d), 'font-size="10"'); }
  }
  const [rx, ry] = pt(a, R + 14);
  b += `<line x1="${cx}" y1="${cy}" x2="${rx}" y2="${ry}" stroke="#e0701b" stroke-width="2.5"/><line x1="${cx - R - 10}" y1="${cy}" x2="${cx + R + 10}" y2="${cy}" stroke="#333" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="3" fill="#333"/>`;
  return S(260, 134, b);
}

/** A net drawn as unit squares on a grid: cells = [[col,row],...]; optional triangles are not supported here. */
export function netSvg(cells, size = 28) {
  const maxc = Math.max(...cells.map((c) => c[0])) + 1, maxr = Math.max(...cells.map((c) => c[1])) + 1;
  const b = cells.map(([c, r]) => `<rect x="${10 + c * size}" y="${10 + r * size}" width="${size}" height="${size}" fill="#fde8d0" stroke="#333" stroke-width="1.5"/>`).join("");
  return S(20 + maxc * size, 20 + maxr * size, b);
}
/** tidy a float result (removes 470.00000000000006 style noise) */
export const R = (x) => Number(Number(x).toPrecision(12));
