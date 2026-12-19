// Helpers for the g2-math NEW topics (t15-t21): question generators, figures, dedupe.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, NAMES, choice as choice0, num, word, rng } from "./lib.mjs";
export { ROOT, NAMES, num, word, rng };

/** choice with 3 or 4 options (R2/R3, practice). */
export const choice = (...a) => choice0(...a);
/** exam style: exactly 4 options, else null (generator retries). */
export const choice4 = (...a) => {
  const q = choice0(...a);
  return q.options.length === 4 ? q : null;
};
export const nm = (r) => r.pick(NAMES);
export const two = (r) => {
  const a = nm(r);
  let b = nm(r);
  while (b === a) b = nm(r);
  return [a, b];
};
export const fx = (n, d) => `[[${n}/${d}]]`;
export const bt = (n) => (Number.isInteger(n) ? `฿${n}` : `฿${n.toFixed(2)}`); // baht text, 2 decimals
export const bt2 = (cents) => `฿${(cents / 100).toFixed(2)}`; // from satang
export const money = (satang) => (satang / 100).toFixed(2);

/** Stems already used by the existing topics (t01-t14) so new stems never collide. */
export function existingStems(courseId = "g2-math") {
  const c = JSON.parse(readFileSync(join(ROOT, "public", "school", `${courseId}.json`), "utf8"));
  const s = new Set();
  for (const u of c.units)
    for (const t of u.topics) {
      if (Number(t.id.slice(1)) > 14) continue;
      for (const q of [...t.practice, ...t.check, ...(t.levels ?? []).flatMap((l) => l.practice)]) s.add(String(q.stem).trim().toLowerCase());
    }
  return s;
}

/** n unique questions, template k = floor(i * T / n) so a set goes from the first template (easy) to the last (hard). */
export function gen(templates, n, r, used) {
  const out = [];
  const T = templates.length;
  for (let i = 0; i < n; i++) {
    const start = Math.floor((i * T) / n);
    let q = null;
    for (let tries = 0; tries < 160 && !q; tries++) {
      const f = templates[(start + (tries > 60 ? tries - 60 : 0)) % T];
      const c = f(r);
      if (!c) continue;
      const k = String(c.stem).trim().toLowerCase();
      if (used.has(k)) continue;
      used.add(k);
      q = c;
    }
    if (q) out.push(q);
  }
  return out;
}

// ---------------- figures (plain shapes and text, < 4 KB) ----------------
const S = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const TXT = (x, y, t, o = "") => `<text x="${x}" y="${y}" font-size="12" text-anchor="middle" fill="#333" ${o}>${t}</text>`;

/** rows x cols dots (an array). */
export function dotsSvg(rows, cols, gap = 0) {
  const w = cols * 26 + 20, h = rows * 26 + 20;
  let b = "";
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) b += `<circle cx="${22 + j * 26}" cy="${22 + i * 26}" r="9" fill="${["#f2994a", "#56a0d3", "#6fcf97"][i % 3]}" stroke="#333"/>`;
  return S(w, h, b);
}
/** rows x cols rectangle cut into equal squares, `fill` squares coloured (row-major). */
export function gridSvg(rows, cols, fill = 0) {
  const w = cols * 30 + 20, h = rows * 30 + 20;
  let b = "";
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) b += `<rect x="${10 + j * 30}" y="${10 + i * 30}" width="30" height="30" fill="${i * cols + j < fill ? "#f2994a" : "#fff"}" stroke="#333"/>`;
  return S(w, h, b);
}
/** Number line with labelled jumps. pts = [start, p1, p2 ...]; labels[i] = text above the jump i; hideEnd shows "?" at the last stop. */
export function hopsSvg(pts, labels, hideEnd = false) {
  const lo = Math.min(...pts), hi = Math.max(...pts), span = hi - lo || 1;
  const x = (v) => (30 + ((v - lo) / span) * 260).toFixed(1);
  let b = `<line x1="14" y1="62" x2="306" y2="62" stroke="#333" stroke-width="2"/>`;
  pts.forEach((p, i) => {
    b += `<line x1="${x(p)}" y1="56" x2="${x(p)}" y2="68" stroke="#333" stroke-width="2"/>`;
    const last = i === pts.length - 1 && hideEnd;
    b += TXT(x(p), 86, last ? "?" : String(p), last ? 'font-weight="bold"' : "");
  });
  for (let i = 0; i < pts.length - 1; i++) {
    const a = +x(pts[i]), c = +x(pts[i + 1]), m = ((a + c) / 2).toFixed(1);
    b += `<path d="M${a} 58 Q${m} 14 ${c} 58" fill="none" stroke="#f2994a" stroke-width="2"/>`;
    b += TXT(m, 22, labels[i], 'fill="#b35c00"');
  }
  return S(320, 96, b);
}
/** Bar model: a total bar above parts bars. parts = [{w, t}] (t may be "?"). total = label. */
export function modelSvg(total, parts) {
  const W = 280, sum = parts.reduce((a, p) => a + p.w, 0);
  let b = `<rect x="20" y="10" width="${W}" height="34" fill="#e8f1fb" stroke="#333"/>` + TXT(160, 32, total);
  let x = 20;
  parts.forEach((p, i) => {
    const w = (p.w / sum) * W;
    b += `<rect x="${x.toFixed(1)}" y="56" width="${w.toFixed(1)}" height="34" fill="${p.t === "?" ? "#fff3e0" : ["#d9f2e3", "#fde8d0", "#e9ddf7"][i % 3]}" stroke="#333" ${p.t === "?" ? 'stroke-dasharray="4"' : ""}/>` + TXT((x + w / 2).toFixed(1), 78, p.t, p.t === "?" ? 'font-weight="bold"' : "");
    x += w;
  });
  return S(320, 102, b);
}
/** Number line 0..whole with ticks every 1/den; an arrow at k/den. showLabels: write fractions under every tick. */
export function fracLineSvg(den, whole, k, showLabels = false) {
  const x = (v) => (24 + (v / (den * whole)) * 272).toFixed(1);
  let b = `<line x1="24" y1="50" x2="296" y2="50" stroke="#333" stroke-width="2"/>`;
  for (let i = 0; i <= den * whole; i++) {
    const big = i % den === 0;
    b += `<line x1="${x(i)}" y1="${big ? 40 : 44}" x2="${x(i)}" y2="56" stroke="#333" stroke-width="${big ? 2 : 1.5}"/>`;
    if (big) b += TXT(x(i), 74, String(i / den));
    else if (showLabels) b += TXT(x(i), 74, `${i}/${den}`, 'font-size="9"');
  }
  if (k !== null) b += `<polygon points="${(+x(k) - 6).toFixed(1)},8 ${(+x(k) + 6).toFixed(1)},8 ${x(k)},28" fill="#f2994a"/>`;
  return S(320, 84, b);
}
/** Line plot: integer scale lo..hi, one X per datum stacked. */
export function plotSvg(lo, hi, data, unit = "cm") {
  const n = hi - lo + 1, step = Math.min(30, 280 / n);
  const x = (v) => (24 + (v - lo) * step).toFixed(1);
  const cnt = {};
  data.forEach((d) => (cnt[d] = (cnt[d] ?? 0) + 1));
  const maxc = Math.max(...Object.values(cnt));
  const base = 20 + maxc * 18 + 14;
  let b = `<line x1="14" y1="${base}" x2="${(24 + (n - 1) * step + 12).toFixed(1)}" y2="${base}" stroke="#333" stroke-width="2"/>`;
  for (let v = lo; v <= hi; v++) b += `<line x1="${x(v)}" y1="${base - 5}" x2="${x(v)}" y2="${base + 5}" stroke="#333"/>` + TXT(x(v), base + 20, String(v));
  for (const [v, c] of Object.entries(cnt)) for (let i = 0; i < c; i++) b += TXT(x(+v), base - 8 - i * 18, "X", 'font-weight="bold" fill="#e0701b" font-size="15"');
  b += TXT(160, base + 38, `length (${unit})`, 'font-size="11"');
  return S(Math.max(320, 24 + (n - 1) * step + 30), base + 46, b);
}
/** Pictogram: rows = [[label, count of symbols]]; each ● stands for `per`. */
export function pictoSvg(rows, per, what = "children") {
  let b = "";
  rows.forEach(([lab, n], i) => {
    b += `<text x="8" y="${30 + i * 28}" font-size="12" fill="#333">${lab}</text>`;
    for (let j = 0; j < n; j++) b += `<circle cx="${96 + j * 22}" cy="${26 + i * 28}" r="8" fill="#f2994a" stroke="#333"/>`;
  });
  b += `<text x="8" y="${30 + rows.length * 28 + 6}" font-size="12" fill="#333">Key: each ● = ${per} ${what}</text>`;
  return S(320, 40 + rows.length * 28 + 12, b);
}
/** Scaled bar chart (max 4 bars): cats, vals, step on the axis. */
export function barsSvg(title, cats, vals, step) {
  const max = Math.ceil(Math.max(...vals) / step) * step, y = (v) => (150 - (v / max) * 115).toFixed(1);
  let s = `<text x="170" y="14" font-size="13" text-anchor="middle" fill="#333">${title}</text>`;
  for (let v = 0; v <= max; v += step) s += `<line x1="40" y1="${y(v)}" x2="300" y2="${y(v)}" stroke="#ccc"/><text x="34" y="${(+y(v) + 4).toFixed(1)}" font-size="11" text-anchor="end" fill="#333">${v}</text>`;
  cats.forEach((c, i) => {
    const xx = 52 + i * 62;
    s += `<rect x="${xx}" y="${y(vals[i])}" width="36" height="${(150 - +y(vals[i])).toFixed(1)}" fill="${["#f2994a", "#56a0d3", "#6fcf97", "#bb6bd9"][i]}"/><text x="${xx + 18}" y="166" font-size="11" text-anchor="middle" fill="#333">${c}</text>`;
  });
  return S(310, 175, s);
}
/** A ruler (mm): a bar from 0 to `mm` mm drawn above a ruler marked in cm and mm. */
export function rulerSvg(mm) {
  const cmMax = Math.ceil(mm / 10) + 1, x = (v) => (20 + v * 2.6).toFixed(1);
  let b = `<rect x="14" y="40" width="${(cmMax * 26 + 12).toFixed(0)}" height="32" fill="#fff8dc" stroke="#333"/>`;
  let d = "";
  for (let m = 0; m <= cmMax * 10; m++) d += `M${x(m)} 40V${m % 10 === 0 ? 62 : m % 5 === 0 ? 54 : 49}`;
  b += `<path d="${d}" stroke="#333" fill="none"/>`;
  for (let c = 0; c <= cmMax; c++) b += TXT(x(c * 10), 70, String(c), 'font-size="10"');
  b += `<rect x="${x(0)}" y="14" width="${(mm * 2.6).toFixed(1)}" height="14" fill="#f2994a" stroke="#333"/>`;
  return S(+x(cmMax * 10) + 20, 84, b);
}
export const plural = (n, s, p) => `${n} ${n === 1 ? s : p ?? s + "s"}`;
export const rest = (arr, x) => arr.filter((v) => v !== x);

/** A choice question with a fixed order (for hand-written practice and check questions). */
export const mc = (stem, options, answer, hint, solution, extra = {}) => ({ kind: "choice", stem, options: options.map(String), answer, hint, solution, ...extra });
/** Exam-style 4-option choice from a correct value and a pool of wrong values. */
export const ch4 = (r, stem, correct, wrongs, hint, solution, extra = {}) => choice4(r, stem, correct, wrongs, hint, solution, extra);
