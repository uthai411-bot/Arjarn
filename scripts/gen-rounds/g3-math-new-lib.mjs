// Helpers for the g3-math NEW topics (t15-t23): generators, figures, dedupe. Builds on the g2 helpers.
import { ROOT, NAMES, num, word, rng, choice, choice4, nm, two, fx, gen, existingStems, mc, ch4, plural, rest, dotsSvg, gridSvg, modelSvg, fracLineSvg, barsSvg } from "./g2-math-new-lib.mjs";
export { ROOT, NAMES, num, word, rng, choice, choice4, nm, two, fx, gen, existingStems, mc, ch4, plural, rest, dotsSvg, gridSvg, modelSvg, fracLineSvg, barsSvg };

/** Baht text with 2 decimals from satang: 1275 -> ฿12.75 */
export const baht = (satang) => `฿${(satang / 100).toFixed(2)}`;
/** Whole baht or 2 decimals. */
export const bw = (satang) => (satang % 100 === 0 ? `฿${satang / 100}` : baht(satang));
export const dec2 = (satang) => (satang / 100).toFixed(2);
/** Decimal text without trailing zeros noise: 12.5 -> "12.5", 12 -> "12" */
export const trim = (x) => String(Number(x.toFixed(6)));

const S = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const TXT = (x, y, t, o = "") => `<text x="${x}" y="${y}" font-size="12" text-anchor="middle" fill="#333" ${o}>${t}</text>`;

/** A rectangle with its side labels. lLab = text above (length), wLab = text on the right (width). */
export function rectSvg(lLab, wLab, aspect = 1.6, fill = "#e8f1fb") {
  const w = 170, h = Math.max(46, Math.min(110, Math.round(w / aspect)));
  let b = `<rect x="30" y="26" width="${w}" height="${h}" fill="${fill}" stroke="#333" stroke-width="2"/>`;
  b += TXT(30 + w / 2, 18, lLab) + TXT(30 + w + 8, 26 + h / 2 + 4, wLab, 'text-anchor="start"');
  return S(280, h + 44, b);
}

/** Rectangle split by one vertical line into two rectangles. aLab, bLab on top; hLab at right; inside shows the two area labels. */
export function splitRectSvg(aLab, bLab, hLab, aIn = "", bIn = "", aw = 3, bw_ = 2) {
  const total = 200, wa = Math.round((total * aw) / (aw + bw_)), wb = total - wa, h = 70;
  let b = `<rect x="30" y="30" width="${wa}" height="${h}" fill="#d9f2e3" stroke="#333" stroke-width="2"/><rect x="${30 + wa}" y="30" width="${wb}" height="${h}" fill="#fde8d0" stroke="#333" stroke-width="2"/>`;
  b += TXT(30 + wa / 2, 22, aLab) + TXT(30 + wa + wb / 2, 22, bLab) + TXT(30 + total + 8, 70, hLab, 'text-anchor="start"');
  if (aIn) b += TXT(30 + wa / 2, 70, aIn);
  if (bIn) b += TXT(30 + wa + wb / 2, 70, bIn);
  return S(300, 116, b);
}

/** Split rectangle shown as a 2-row shape: a tall rectangle cut horizontally. rows: [{h, t}] with label t on the left. */
export function stackRectSvg(topLab, rows) {
  const W = 190, tot = rows.reduce((a, r) => a + r.h, 0);
  let y = 28, b = TXT(30 + W / 2, 18, topLab);
  rows.forEach((r, i) => {
    const hh = (r.h / tot) * 100;
    b += `<rect x="30" y="${y.toFixed(1)}" width="${W}" height="${hh.toFixed(1)}" fill="${["#d9f2e3", "#fde8d0"][i % 2]}" stroke="#333" stroke-width="2"/>`;
    b += TXT(30 + W + 8, (y + hh / 2 + 4).toFixed(1), r.t, 'text-anchor="start"');
    if (r.in) b += TXT(30 + W / 2, (y + hh / 2 + 4).toFixed(1), r.in);
    y += hh;
  });
  return S(290, 28 + 100 + 14, b);
}

/** L-shape: outer W x H, a notch nw x nh removed from the top-right corner. Labels are given for the six sides (strings, may be "?"). */
export function lShapeSvg(W, H, nw, nh, labs) {
  const k = 150 / Math.max(W, H), x0 = 40, y0 = 24;
  const Wp = W * k, Hp = H * k, nwp = nw * k, nhp = nh * k;
  const pts = [[0, 0], [Wp - nwp, 0], [Wp - nwp, nhp], [Wp, nhp], [Wp, Hp], [0, Hp]].map(([x, y]) => `${(x0 + x).toFixed(1)},${(y0 + y).toFixed(1)}`).join(" ");
  let b = `<polygon points="${pts}" fill="#e8f1fb" stroke="#333" stroke-width="2"/>`;
  b += TXT((x0 + (Wp - nwp) / 2).toFixed(1), y0 - 6, labs.top); // top edge of the tall part
  b += TXT((x0 + Wp - nwp / 2).toFixed(1), (y0 + nhp - 6).toFixed(1), labs.notchW); // short horizontal edge
  b += TXT((x0 + Wp - nwp - 6).toFixed(1), (y0 + nhp / 2 + 4).toFixed(1), labs.notchH, 'text-anchor="end"'); // vertical notch edge
  b += TXT((x0 + Wp + 8).toFixed(1), (y0 + nhp + (Hp - nhp) / 2 + 4).toFixed(1), labs.right, 'text-anchor="start"');
  b += TXT((x0 + Wp / 2).toFixed(1), (y0 + Hp + 16).toFixed(1), labs.bottom);
  b += TXT((x0 - 8).toFixed(1), (y0 + Hp / 2 + 4).toFixed(1), labs.left, 'text-anchor="end"');
  return S(300, Math.round(y0 + Hp + 26), b);
}

/** A bar cut into `den` equal parts, `k` shaded; optional unequal cut points (fractions of the width). */
export function fracBarSvg(den, k, cuts = null, label = "") {
  const w = 240, h = 34, x0 = 30, y0 = 14;
  let b = "";
  const pos = cuts ?? Array.from({ length: den - 1 }, (_, i) => (i + 1) / den);
  const edges = [0, ...pos, 1];
  for (let i = 0; i < edges.length - 1; i++) b += `<rect x="${(x0 + edges[i] * w).toFixed(1)}" y="${y0}" width="${((edges[i + 1] - edges[i]) * w).toFixed(1)}" height="${h}" fill="${i < k ? "#f2994a" : "#fff"}" stroke="#333" stroke-width="1.5"/>`;
  if (label) b += TXT(x0 + w / 2, y0 + h + 18, label);
  return S(300, y0 + h + (label ? 26 : 10), b);
}

/** Two bars one above the other, to compare fractions. */
export function twoBarsSvg(d1, k1, d2, k2) {
  const w = 240, h = 28, x0 = 40;
  let b = "";
  [[d1, k1, 12], [d2, k2, 56]].forEach(([d, k, y]) => {
    for (let i = 0; i < d; i++) b += `<rect x="${(x0 + (i * w) / d).toFixed(1)}" y="${y}" width="${(w / d).toFixed(1)}" height="${h}" fill="${i < k ? "#f2994a" : "#fff"}" stroke="#333" stroke-width="1.5"/>`;
  });
  b += TXT(20, 31, "A", 'font-weight="bold"') + TXT(20, 75, "B", 'font-weight="bold"');
  return S(300, 96, b);
}

/** A shape cut into `n` parts: kind "rect" (vertical strips) or "circle" (sectors); `shade` parts coloured. unequal: for rect, cut points as fractions. */
export function partsSvg(kind, n, shade = 0, unequal = null) {
  if (kind === "circle") {
    const cx = 80, cy = 70, r = 56;
    let b = "";
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
      const p = (a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
      b += `<path d="M${cx} ${cy} L${p(a0)} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)} Z" fill="${i < shade ? "#f2994a" : "#fff"}" stroke="#333" stroke-width="1.5"/>`;
    }
    return S(160, 140, b);
  }
  const edges = [0, ...(unequal ?? Array.from({ length: n - 1 }, (_, i) => (i + 1) / n)), 1];
  let b = "";
  for (let i = 0; i < edges.length - 1; i++) b += `<rect x="${(20 + edges[i] * 180).toFixed(1)}" y="20" width="${((edges[i + 1] - edges[i]) * 180).toFixed(1)}" height="80" fill="${i < shade ? "#f2994a" : "#fff"}" stroke="#333" stroke-width="1.5"/>`;
  return S(220, 120, b);
}

/** A rectangle divided into rows x cols equal squares, with `shade` squares coloured, for fractions of an area. */

/** Line plot with a fractional scale. lo..hi in whole units, ticks every 1/den. data = numerators over den (e.g. 5 means 5/den). */
export function plotFracSvg(lo, hi, den, data, unit = "kg") {
  const ticks = (hi - lo) * den;
  const step = Math.min(34, 290 / ticks), x = (n) => (24 + (n - lo * den) * step).toFixed(1);
  const cnt = {};
  data.forEach((d) => (cnt[d] = (cnt[d] ?? 0) + 1));
  const maxc = Math.max(...Object.values(cnt), 1);
  const base = 18 + maxc * 17 + 12;
  const glyph = { 1: { 2: "½", 4: "¼" }, 2: { 4: "½" }, 3: { 4: "¾" } };
  let b = `<line x1="14" y1="${base}" x2="${(24 + ticks * step + 12).toFixed(1)}" y2="${base}" stroke="#333" stroke-width="2"/>`;
  for (let n = lo * den; n <= hi * den; n++) {
    const whole = n % den === 0;
    b += `<line x1="${x(n)}" y1="${base - (whole ? 6 : 4)}" x2="${x(n)}" y2="${base + (whole ? 6 : 4)}" stroke="#333" stroke-width="${whole ? 2 : 1.4}"/>`;
    const r = n % den;
    b += TXT(x(n), base + 20, whole ? String(n / den) : (den === 2 ? "½" : den === 4 ? ["", "¼", "½", "¾"][r] : `${r}/${den}`), whole ? 'font-weight="bold"' : 'font-size="11"');
  }
  for (const [v, c] of Object.entries(cnt)) for (let i = 0; i < c; i++) b += TXT(x(+v), base - 8 - i * 17, "X", 'font-weight="bold" fill="#e0701b" font-size="15"');
  b += TXT(24 + (ticks * step) / 2, base + 38, `${unit}`, 'font-size="11"');
  return S(Math.max(300, 24 + ticks * step + 30), base + 46, b);
}

/** A table block object. */
export const tbl = (header, rows, caption) => ({ header, rows, caption });

/** Shuffle helper returning the same array type. */
export const shuf = (r, a) => r.shuffle(a);

/** Python-safe check for a/b fractions. */
export const frac = (a, b) => `Fraction(${a},${b})`;

/** Wrap a template so it yields a question at most `n` times (default once) per run of the module. */
export const once = (f, n = 1) => {
  let used = 0;
  return (r) => {
    if (used >= n) return null;
    const q = f(r);
    if (q) used++;
    return q;
  };
};
