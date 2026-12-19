// Helpers for the g6-math NEW topics (t19+, BRIEF3 gap closing): generators, figures, dedupe.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./lib.mjs";
export * from "./g4-math-new-lib.mjs";
import { S, TXT } from "./g4-math-new-lib.mjs";

/** Stems already used by the original topics (t01-t18), so new stems never collide. */
export function existingStems() {
  const c = JSON.parse(readFileSync(join(ROOT, "public", "school", "g6-math.json"), "utf8"));
  const s = new Set();
  for (const u of c.units)
    for (const t of u.topics) {
      if (Number(t.id.slice(1)) > 18) continue;
      for (const q of [...t.practice, ...t.check, ...(t.levels ?? []).flatMap((l) => l.practice)]) s.add(String(q.stem).trim().toLowerCase());
    }
  return s;
}
/** tidy a float (removes 470.00000000000006 noise) */
export const R = (x) => Number(Number(x).toPrecision(12));
/** minus sign for display */
export const m = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
/** signed term for display in expressions: + 3 or − 3 */
export const sg = (n) => (n < 0 ? `− ${Math.abs(n)}` : `+ ${n}`);
/** a coefficient times a letter: coef(1,'x') = 'x', coef(-1,'x') = '−x', coef(3,'x')='3x' */
export const co = (c, v = "x") => (c === 1 ? v : c === -1 ? `−${v}` : `${m(c)}${v}`);
/** linear expression a x + b as text */
export const lin = (a, b, v = "x") => `${co(a, v)}${b === 0 ? "" : ` ${sg(b)}`}`;
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const sup = (k) => String(k).replace("-", "⁻").split("").map((c) => (c === "⁻" ? c : "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c])).join("");

/** Coordinate grid with axes from -max..max (all four quadrants). pts = [{x,y,label?,color?}]; poly = [[x,y],...] closed polygon; line = [[x1,y1],[x2,y2]] */
export function coordSvg(max, pts = [], opt = {}) {
  const s = Math.floor(180 / max), o = 14 + max * s, W = 2 * max * s + 28, H = W;
  let b = "";
  for (let i = -max; i <= max; i++) {
    b += `<line x1="${o + i * s}" y1="14" x2="${o + i * s}" y2="${H - 14}" stroke="#e3e3e3"/><line x1="14" y1="${o - i * s}" x2="${W - 14}" y2="${o - i * s}" stroke="#e3e3e3"/>`;
    if (i !== 0 && (max <= 6 || i % 2 === 0)) b += TXT(o + i * s, o + 13, String(i).replace("-", "−"), 'font-size="9"') + TXT(o - 8, o - i * s + 3, String(i).replace("-", "−"), 'font-size="9"');
  }
  b += `<line x1="10" y1="${o}" x2="${W - 10}" y2="${o}" stroke="#333" stroke-width="1.8"/><line x1="${o}" y1="10" x2="${o}" y2="${H - 10}" stroke="#333" stroke-width="1.8"/>`;
  b += TXT(W - 6, o - 5, "x", 'font-weight="bold"') + TXT(o + 9, 14, "y", 'font-weight="bold"');
  const X = (x) => o + x * s, Y = (y) => o - y * s;
  if (opt.poly) b += `<polygon points="${opt.poly.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")}" fill="${opt.fill ?? "#cfe3f7"}" fill-opacity="0.7" stroke="#1d6fb8" stroke-width="2"/>`;
  if (opt.poly2) b += `<polygon points="${opt.poly2.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")}" fill="#fbd9b8" fill-opacity="0.7" stroke="#e0701b" stroke-width="2"/>`;
  if (opt.line) b += `<line x1="${X(opt.line[0][0])}" y1="${Y(opt.line[0][1])}" x2="${X(opt.line[1][0])}" y2="${Y(opt.line[1][1])}" stroke="#1d6fb8" stroke-width="2.2"/>`;
  for (const p of pts) {
    b += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4" fill="${p.color ?? "#e0701b"}"/>`;
    if (p.label) b += TXT(X(p.x) + 10, Y(p.y) - 6, p.label, 'font-weight="bold" font-size="12"');
  }
  return S(W, H, b);
}

/** Horizontal number line lo..hi with ticks every `step`; marks = [{v, open?}] drawn as circles; ray = {from, dir:1|-1, open} drawn as arrow */
export function nlineSvg(lo, hi, marks = [], ray = null, step = 1) {
  const n = (hi - lo) / step, w = 280, x = (v) => 20 + ((v - lo) / (hi - lo)) * w;
  let b = `<line x1="10" y1="40" x2="310" y2="40" stroke="#333" stroke-width="2"/>`;
  for (let i = 0; i <= n; i++) {
    const v = lo + i * step;
    b += `<line x1="${x(v)}" y1="34" x2="${x(v)}" y2="46" stroke="#333"/>` + TXT(x(v), 62, String(v).replace("-", "−"), 'font-size="11"');
  }
  if (ray) {
    const xe = ray.dir > 0 ? 306 : 14;
    b += `<line x1="${x(ray.from)}" y1="40" x2="${xe}" y2="40" stroke="#e0701b" stroke-width="5"/>`;
    b += ray.open ? `<circle cx="${x(ray.from)}" cy="40" r="6" fill="#fff" stroke="#e0701b" stroke-width="2.5"/>` : `<circle cx="${x(ray.from)}" cy="40" r="6" fill="#e0701b"/>`;
  }
  for (const k of marks) b += k.open ? `<circle cx="${x(k.v)}" cy="40" r="6" fill="#fff" stroke="#e0701b" stroke-width="2.5"/>` : `<circle cx="${x(k.v)}" cy="40" r="6" fill="#e0701b"/>`;
  return S(320, 74, b);
}

/** Dot plot: values (integers lo..hi). */
export function dotSvg(lo, hi, data, label = "") {
  const w = Math.min(34, Math.floor(280 / (hi - lo + 1))), x = (v) => 24 + (v - lo) * w + w / 2;
  const cnt = {};
  data.forEach((d) => (cnt[d] = (cnt[d] ?? 0) + 1));
  const mx = Math.max(...Object.values(cnt));
  const base = 14 + mx * 15 + 6;
  let b = `<line x1="14" y1="${base}" x2="${24 + (hi - lo + 1) * w + 8}" y2="${base}" stroke="#333" stroke-width="2"/>`;
  for (let v = lo; v <= hi; v++) b += TXT(x(v), base + 16, String(v), 'font-size="11"');
  for (const [v, c] of Object.entries(cnt)) for (let i = 0; i < c; i++) b += `<circle cx="${x(+v)}" cy="${base - 9 - i * 15}" r="5.5" fill="#e0701b"/>`;
  if (label) b += TXT(24 + ((hi - lo + 1) * w) / 2, base + 33, label, 'font-size="11"');
  return S(Math.max(240, 24 + (hi - lo + 1) * w + 20), base + (label ? 40 : 24), b);
}

/** Histogram with equal-width bars: edges = [e0,e1,...], counts per bar. */
export function histSvg(edges, counts, xlabel = "", ylabel = "Frequency") {
  const n = counts.length, mx = Math.max(...counts), top = Math.ceil(mx / 2) * 2, w = Math.min(46, Math.floor(250 / n)), H = 140, base = H - 30, sc = (base - 14) / top;
  let b = "";
  for (let v = 0; v <= top; v += top > 12 ? 4 : 2) b += `<line x1="38" y1="${base - v * sc}" x2="${40 + n * w}" y2="${base - v * sc}" stroke="#e3e3e3"/>` + TXT(30, base - v * sc + 4, String(v), 'font-size="10" text-anchor="end"');
  counts.forEach((c, i) => (b += `<rect x="${40 + i * w}" y="${base - c * sc}" width="${w}" height="${c * sc}" fill="#9ec8f0" stroke="#234" stroke-width="1.4"/>`));
  edges.forEach((e, i) => (b += TXT(40 + i * w, base + 14, String(e), 'font-size="10"')));
  b += `<line x1="40" y1="10" x2="40" y2="${base}" stroke="#333" stroke-width="1.8"/><line x1="40" y1="${base}" x2="${44 + n * w}" y2="${base}" stroke="#333" stroke-width="1.8"/>`;
  if (xlabel) b += TXT(40 + (n * w) / 2, H - 4, xlabel, 'font-size="11"');
  if (ylabel) b += `<text x="9" y="${base / 2 + 10}" font-size="10" fill="#333" transform="rotate(-90 9 ${base / 2 + 10})" text-anchor="middle">${ylabel}</text>`;
  return S(60 + n * w, H, b);
}

/** Horizontal box plot on a scale lo..hi (step ticks): five numbers [min,q1,med,q3,max]. */
export function boxSvg(lo, hi, five, step = 5, label = "") {
  const w = 270, x = (v) => 24 + ((v - lo) / (hi - lo)) * w;
  let b = `<line x1="16" y1="70" x2="304" y2="70" stroke="#333" stroke-width="1.8"/>`;
  for (let v = lo; v <= hi; v += step) b += `<line x1="${x(v)}" y1="65" x2="${x(v)}" y2="75" stroke="#333"/>` + TXT(x(v), 90, String(v), 'font-size="10"');
  const [mn, q1, md, q3, mx] = five;
  b += `<line x1="${x(mn)}" y1="40" x2="${x(q1)}" y2="40" stroke="#234" stroke-width="2"/><line x1="${x(q3)}" y1="40" x2="${x(mx)}" y2="40" stroke="#234" stroke-width="2"/>`;
  b += `<line x1="${x(mn)}" y1="30" x2="${x(mn)}" y2="50" stroke="#234" stroke-width="2"/><line x1="${x(mx)}" y1="30" x2="${x(mx)}" y2="50" stroke="#234" stroke-width="2"/>`;
  b += `<rect x="${x(q1)}" y="24" width="${x(q3) - x(q1)}" height="32" fill="#cfe3f7" stroke="#234" stroke-width="2"/><line x1="${x(md)}" y1="24" x2="${x(md)}" y2="56" stroke="#e0701b" stroke-width="3"/>`;
  if (label) b += TXT(160, 108, label, 'font-size="11"');
  return S(320, label ? 116 : 100, b);
}

/** Scatter graph: pts = [[x,y],...] on 0..xmax, 0..ymax grid; optional line [[x1,y1],[x2,y2]] (line of best fit). */
export function scatterSvg(xmax, ymax, pts, xl = "x", yl = "y", line = null, xs = 1, ys = 1) {
  const W = 250, H = 170, ox = 36, oy = H - 28, sx = (W - ox - 10) / xmax, sy = (oy - 12) / ymax;
  let b = "";
  for (let v = 0; v <= xmax; v += xs) b += `<line x1="${ox + v * sx}" y1="${oy}" x2="${ox + v * sx}" y2="12" stroke="#e8e8e8"/>` + TXT(ox + v * sx, oy + 14, String(v), 'font-size="10"');
  for (let v = 0; v <= ymax; v += ys) b += `<line x1="${ox}" y1="${oy - v * sy}" x2="${W - 10}" y2="${oy - v * sy}" stroke="#e8e8e8"/>` + TXT(ox - 6, oy - v * sy + 3, String(v), 'font-size="10" text-anchor="end"');
  b += `<line x1="${ox}" y1="10" x2="${ox}" y2="${oy}" stroke="#333" stroke-width="1.8"/><line x1="${ox}" y1="${oy}" x2="${W - 6}" y2="${oy}" stroke="#333" stroke-width="1.8"/>`;
  b += TXT(ox + (W - ox) / 2, H - 4, xl, 'font-size="11"') + `<text x="9" y="${oy / 2 + 10}" font-size="11" fill="#333" transform="rotate(-90 9 ${oy / 2 + 10})" text-anchor="middle">${yl}</text>`;
  if (line) b += `<line x1="${ox + line[0][0] * sx}" y1="${oy - line[0][1] * sy}" x2="${ox + line[1][0] * sx}" y2="${oy - line[1][1] * sy}" stroke="#1d6fb8" stroke-width="2"/>`;
  for (const [x, y] of pts) b += `<circle cx="${ox + x * sx}" cy="${oy - y * sy}" r="3.8" fill="#e0701b"/>`;
  return S(W, H, b);
}
/** ordinal: 1st, 2nd, 3rd, 4th, 11th, 21st */
export const th = (k) => k + (k % 100 >= 11 && k % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][k % 10] ?? "th");
