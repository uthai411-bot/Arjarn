// Helpers for the g4-math NEW topics (t15-t25, BRIEF3 gap closing): generators, figures, dedupe.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, NAMES, choice as choice0, num, word, rng } from "./lib.mjs";
export { ROOT, NAMES, num, word, rng };

export const choice = (...a) => choice0(...a);
/** exam style: exactly 4 options, else null (the generator retries). */
export const choice4 = (...a) => {
  const q = choice0(...a);
  return q.options.length === 4 ? q : null;
};
export const ch4 = choice4;
/** explicit choice question (practice / check): options in order, answer = index. */
export const mc = (stem, options, answer, hint, solution, extra = {}) => ({ kind: "choice", stem, options, answer, hint, solution, ...extra });
export const nm = (r) => r.pick(NAMES);
export const two = (r) => {
  const a = nm(r);
  let b = nm(r);
  while (b === a) b = nm(r);
  return [a, b];
};
export const fx = (n, d) => `[[${n}/${d}]]`;
export const tbl = (header, rows, caption) => ({ header, rows, caption });
export const once = (f, n = 1) => {
  let used = 0;
  return (r) => {
    if (used >= n) return null;
    const q = f(r);
    if (q) used++;
    return q;
  };
};

/** Decimal text from an integer count of 10^-places units: dec(345, 2) -> "3.45"; trailing zeros kept only if keep. */
export const dec = (n, places, keep = false) => {
  const neg = n < 0;
  const a = Math.abs(n);
  const s = String(a).padStart(places + 1, "0");
  let out = places ? `${s.slice(0, s.length - places)}.${s.slice(s.length - places)}` : s;
  if (!keep && places) out = out.replace(/\.?0+$/, "");
  return (neg ? "-" : "") + out;
};
/** Same, always with `places` decimals (money style). */
export const dec2 = (n, places = 2) => dec(n, places, true);
export const sep = (n) => Number(n).toLocaleString("en-US");

/** Stems already used by the existing topics (t01-t14), so new stems never collide. */
export function existingStems(courseId = "g4-math") {
  const c = JSON.parse(readFileSync(join(ROOT, "public", "school", `${courseId}.json`), "utf8"));
  const s = new Set();
  for (const u of c.units)
    for (const t of u.topics) {
      if (Number(t.id.slice(1)) > 14) continue;
      for (const q of [...t.practice, ...t.check, ...(t.levels ?? []).flatMap((l) => l.practice)]) s.add(String(q.stem).trim().toLowerCase());
    }
  return s;
}

/** n unique questions; template index grows with i so a set goes from easy (first templates) to hard (last). */
export function gen(templates, n, r, used) {
  const out = [];
  const T = templates.length;
  for (let i = 0; i < n; i++) {
    const start = Math.floor((i * T) / n);
    let q = null;
    for (let tries = 0; tries < 200 && !q; tries++) {
      const f = templates[(start + (tries > 70 ? tries - 70 : 0)) % T];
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

// ---------------- figures (plain shapes and text, < 4 KB each) ----------------
export const S = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="sans-serif">${body}</svg>`;
export const TXT = (x, y, t, o = "") => `<text x="${x}" y="${y}" font-size="12" text-anchor="middle" fill="#333" ${o}>${t}</text>`;

/** A 10 x 10 hundred square with `k` small squares shaded (row by row, from the top-left). Compact (< 1 KB). */
export function hundredSvg(k) {
  let b = `<rect x="10" y="10" width="140" height="140" fill="#fff"/>`;
  const full = Math.floor(k / 10), rem = k % 10;
  if (full) b += `<rect x="10" y="10" width="140" height="${full * 14}" fill="#f2994a"/>`;
  if (rem) b += `<rect x="10" y="${10 + full * 14}" width="${rem * 14}" height="14" fill="#f2994a"/>`;
  let g = "";
  for (let i = 0; i <= 10; i++) g += `M${10 + i * 14} 10V150M10 ${10 + i * 14}H150`;
  b += `<path d="${g}" stroke="#555" stroke-width="0.8" fill="none"/>`;
  return S(160, 160, b);
}

/** Decimal number line from lo to lo+1 (or lo+span) with 10 steps; marks[i] = {v (tenths count), t label}. */
export function decLineSvg(lo, hi, stepsPer, arrowAt = null, label = "?") {
  const n = (hi - lo) * stepsPer;
  const x = (i) => (30 + (i / n) * 260).toFixed(1);
  let b = `<line x1="20" y1="50" x2="300" y2="50" stroke="#333" stroke-width="2"/>`;
  for (let i = 0; i <= n; i++) {
    const big = i % stepsPer === 0;
    b += `<line x1="${x(i)}" y1="${50 - (big ? 8 : 5)}" x2="${x(i)}" y2="${50 + (big ? 8 : 5)}" stroke="#333" stroke-width="${big ? 2 : 1.2}"/>`;
    if (big) b += TXT(x(i), 78, String(lo + i / stepsPer), 'font-weight="bold"');
  }
  if (arrowAt !== null) b += `<path d="M${x(arrowAt)} 22 L${x(arrowAt)} 42" stroke="#e0701b" stroke-width="2.5"/><path d="M${(+x(arrowAt) - 5).toFixed(1)} 36 L${x(arrowAt)} 43 L${(+x(arrowAt) + 5).toFixed(1)} 36" fill="none" stroke="#e0701b" stroke-width="2.5"/>` + TXT(x(arrowAt), 16, label, 'font-weight="bold" fill="#e0701b"');
  return S(320, 90, b);
}

/** Bar model for "times as many": bars = [{label, units, shade?}] drawn as rows of `unit`-wide boxes; qLabel after the last. */
export function timesBarsSvg(rows, unitLabel = "") {
  const mx = Math.max(...rows.map((r) => r.units));
  const u = Math.min(40, Math.floor(230 / mx));
  let b = "", y = 14;
  rows.forEach((r, i) => {
    b += TXT(48, y + 22, r.label, 'text-anchor="end"');
    for (let k = 0; k < r.units; k++) b += `<rect x="${56 + k * u}" y="${y}" width="${u}" height="30" fill="${["#d9f2e3", "#fde8d0", "#e9ddf7"][i % 3]}" stroke="#333" stroke-width="1.5"/>`;
    if (r.after) b += TXT(56 + r.units * u + 8, y + 22, r.after, 'text-anchor="start" font-weight="bold"');
    y += 42;
  });
  if (unitLabel) b += TXT(160, y + 6, unitLabel, 'font-size="11"');
  return S(320, y + 14, b);
}

/** A cuboid made of unit cubes in oblique view: l along the front, w deep, h high; faces drawn with grid lines. */
export function cuboidSvg(l, w, h, unitLabel = "", grid = true) {
  const s = Math.max(14, Math.min(30, Math.floor(200 / (l + w * 0.5)), Math.floor(150 / (h + w * 0.5))));
  const dx = s * 0.5, dy = s * 0.5, x0 = 12, yt = 12 + w * dy;
  const X = x0 + l * s, Y = yt + h * s, DX = w * dx, DY = w * dy;
  let b = `<polygon points="${x0},${yt} ${X},${yt} ${X + DX},${yt - DY} ${x0 + DX},${yt - DY}" fill="#d6ebff" stroke="#234" stroke-width="1.6"/>`;
  b += `<polygon points="${X},${yt} ${X + DX},${yt - DY} ${X + DX},${Y - DY} ${X},${Y}" fill="#6fa6d8" stroke="#234" stroke-width="1.6"/>`;
  b += `<rect x="${x0}" y="${yt}" width="${l * s}" height="${h * s}" fill="#9ec8f0" stroke="#234" stroke-width="1.6"/>`;
  let g = "";
  for (let i = 1; i < l; i++) g += `M${x0 + i * s} ${yt}V${Y}M${x0 + i * s} ${yt}l${DX} ${-DY}`;
  for (let j = 1; j < h; j++) g += `M${x0} ${yt + j * s}H${X}M${X} ${yt + j * s}l${DX} ${-DY}`;
  for (let k = 1; k < w; k++) g += `M${x0 + k * dx} ${yt - k * dy}h${l * s}M${X + k * dx} ${yt - k * dy}v${h * s}`;
  if (grid) b += `<path d="${g}" stroke="#234" stroke-width="0.9" fill="none"/>`;
  const W = Math.round(X + DX + 16), H = Math.round(Y + 16 + (unitLabel ? 14 : 0));
  if (unitLabel) b += TXT(W / 2, H - 4, unitLabel, 'font-size="11"');
  return S(W, H, b);
}

/** Layers of a cuboid shown top-down as a grid: l x w with the count in each cell. */
export function gridCellsSvg(l, w, filled = null) {
  const s = 26;
  let b = "";
  for (let j = 0; j < w; j++) for (let i = 0; i < l; i++) b += `<rect x="${10 + i * s}" y="${10 + j * s}" width="${s}" height="${s}" fill="${filled === null || j * l + i < filled ? "#f6d9a8" : "#fff"}" stroke="#555"/>`;
  return S(20 + l * s, 20 + w * s, b);
}

/** A rectangle with labelled sides (strings, may be "?"), optional diagonal-free. */
export function rectSvg(top, side, aspect = 1.6, inside = "") {
  const w = 170, h = Math.max(46, Math.min(110, Math.round(w / aspect)));
  let b = `<rect x="30" y="26" width="${w}" height="${h}" fill="#e8f1fb" stroke="#333" stroke-width="2"/>`;
  b += TXT(30 + w / 2, 18, top) + TXT(30 + w + 8, 26 + h / 2 + 4, side, 'text-anchor="start"');
  if (inside) b += TXT(30 + w / 2, 26 + h / 2 + 4, inside);
  return S(280, h + 44, b);
}

/** Polygon with n sides. regular: true gives equal sides/angles; else a squashed/irregular version. tick: mark equal sides. */
export function polySvg(n, regular = true, label = "") {
  const cx = 80, cy = 70, R = 54;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    let rr = R;
    if (!regular) rr = R * [1, 0.62, 0.95, 0.5, 0.85, 0.7, 0.9, 0.58][i % 8];
    let x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a);
    if (!regular && i % 2 === 1) x += 8;
    pts.push([x, y]);
  }
  let b = `<polygon points="${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}" fill="#e8f1fb" stroke="#333" stroke-width="2"/>`;
  if (label) b += TXT(cx, 138, label);
  return S(160, label ? 148 : 140, b);
}

/** A polygon from explicit points [[x,y],...] scaled to fit; labels optional per side midpoint. */
export function shapeSvg(points, labels = [], fill = "#e8f1fb", extra = "") {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
  const k = Math.min(190 / (maxx - minx || 1), 110 / (maxy - miny || 1));
  const P = points.map(([x, y]) => [30 + (x - minx) * k, 24 + (y - miny) * k]);
  let b = `<polygon points="${P.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}" fill="${fill}" stroke="#333" stroke-width="2"/>`;
  labels.forEach((t, i) => {
    if (t === null || t === undefined || t === "") return;
    const a = P[i], c = P[(i + 1) % P.length];
    const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
    const cxm = P.reduce((s, p) => s + p[0], 0) / P.length, cym = P.reduce((s, p) => s + p[1], 0) / P.length;
    const dx = mx - cxm, dy = my - cym, L = Math.hypot(dx, dy) || 1;
    b += TXT((mx + (dx / L) * 12).toFixed(1), (my + (dy / L) * 12 + 4).toFixed(1), t);
  });
  b += extra;
  return S(Math.round(30 + (maxx - minx) * k + 50), Math.round(24 + (maxy - miny) * k + 30), b);
}

/** Line plot with a fractional scale: lo..hi whole numbers, ticks every 1/den; data = numerators over den. */
export function plotFracSvg(lo, hi, den, data, unit = "") {
  const ticks = (hi - lo) * den;
  const step = Math.min(34, Math.floor(280 / ticks)), x = (n) => 24 + (n - lo * den) * step;
  const cnt = {};
  data.forEach((d) => (cnt[d] = (cnt[d] ?? 0) + 1));
  const maxc = Math.max(...Object.values(cnt), 1);
  const base = 16 + maxc * 17 + 10;
  let b = `<line x1="14" y1="${base}" x2="${24 + ticks * step + 12}" y2="${base}" stroke="#333" stroke-width="2"/>`;
  for (let n = lo * den; n <= hi * den; n++) {
    const whole = n % den === 0, r = n % den;
    b += `<line x1="${x(n)}" y1="${base - (whole ? 6 : 4)}" x2="${x(n)}" y2="${base + (whole ? 6 : 4)}" stroke="#333" stroke-width="${whole ? 2 : 1.3}"/>`;
    const lab = whole ? String(n / den) : den === 2 ? "½" : den === 4 ? ["", "¼", "½", "¾"][r] : den === 8 ? `${r}/8` : `${r}/${den}`;
    b += TXT(x(n), base + 20, lab, whole ? 'font-weight="bold"' : 'font-size="10"');
  }
  for (const [v, c] of Object.entries(cnt)) for (let i = 0; i < c; i++) b += TXT(x(+v), base - 7 - i * 17, "X", 'font-weight="bold" fill="#e0701b" font-size="15"');
  if (unit) b += TXT(24 + (ticks * step) / 2, base + 38, unit, 'font-size="11"');
  return S(Math.max(280, 24 + ticks * step + 30), base + 46, b);
}

/** Two parallel / perpendicular / intersecting lines drawn from a spec: kind = "parallel" | "perp" | "cross". */
export function linesSvg(kind) {
  let b = "";
  if (kind === "parallel") b = `<line x1="20" y1="35" x2="180" y2="35" stroke="#333" stroke-width="2.5"/><line x1="20" y1="75" x2="180" y2="75" stroke="#333" stroke-width="2.5"/>`;
  else if (kind === "perp") b = `<line x1="40" y1="90" x2="170" y2="90" stroke="#333" stroke-width="2.5"/><line x1="105" y1="90" x2="105" y2="15" stroke="#333" stroke-width="2.5"/><path d="M105 78 L117 78 L117 90" fill="none" stroke="#333"/>`;
  else b = `<line x1="30" y1="25" x2="170" y2="85" stroke="#333" stroke-width="2.5"/><line x1="30" y1="85" x2="170" y2="25" stroke="#333" stroke-width="2.5"/>`;
  return S(200, 110, b);
}

/** A jug / container filled to a level. cap = capacity label at top, level 0..1, mark = label at the level. */
export function jugSvg(capLabel, level, mark) {
  const top = 20, hgt = 100, x = 60, w = 70;
  const fillH = hgt * level;
  let b = `<rect x="${x}" y="${top + hgt - fillH}" width="${w}" height="${fillH}" fill="#9ec8f0"/><path d="M${x} ${top} L${x} ${top + hgt} L${x + w} ${top + hgt} L${x + w} ${top}" fill="none" stroke="#333" stroke-width="2.5"/>`;
  for (let i = 0; i <= 4; i++) b += `<line x1="${x + w}" y1="${top + hgt - (hgt * i) / 4}" x2="${x + w + 8}" y2="${top + hgt - (hgt * i) / 4}" stroke="#333"/>`;
  b += TXT(x + w + 14, top + 4, capLabel, 'text-anchor="start"') + TXT(x + w + 14, top + hgt + 4, "0", 'text-anchor="start"');
  if (mark) b += TXT(x - 8, top + hgt - fillH + 4, mark, 'text-anchor="end" font-weight="bold" fill="#1d6fb8"');
  return S(220, 140, b);
}

/** Top-view grid (counts of cubes in each cell) for 3-D building questions. cells = array of rows of numbers. */
export function topViewSvg(cells) {
  const s = 34;
  const rows = cells.length, cols = cells[0].length;
  let b = "";
  cells.forEach((row, j) => row.forEach((v, i) => {
    b += `<rect x="${10 + i * s}" y="${10 + j * s}" width="${s}" height="${s}" fill="#fff6e0" stroke="#333" stroke-width="1.5"/>` + TXT(10 + i * s + s / 2, 10 + j * s + s / 2 + 5, String(v), 'font-size="16" font-weight="bold"');
  }));
  return S(20 + cols * s, 20 + rows * s, b);
}

/** Front view: a row of columns of squares; heights = array of numbers. */
export function frontViewSvg(heights) {
  const s = 30, mx = Math.max(...heights);
  let b = "";
  heights.forEach((h, i) => {
    for (let k = 0; k < h; k++) b += `<rect x="${10 + i * s}" y="${10 + (mx - 1 - k) * s}" width="${s}" height="${s}" fill="#d6ebff" stroke="#234" stroke-width="1.5"/>`;
  });
  return S(20 + heights.length * s, 20 + mx * s, b);
}

/** Bar-model rows for a ratio/scaling table is a table block, so none here. */

// ---------------- 3-D solids drawn on paper (no gradients, plain shapes) ----------------
const ST = `stroke="#234" stroke-width="1.8"`;
/** kind: cube | cuboid | tprism | spyramid | tpyramid | cylinder | cone | sphere | hprism */
export function solidSvg(kind) {
  const P = (pts) => pts.map((p) => p.join(",")).join(" ");
  switch (kind) {
    case "cube": return cuboidSvg(2, 2, 2, "", false);
    case "cuboid": return cuboidSvg(4, 2, 2, "", false);
    case "cylinder":
      return S(140, 130, `<path d="M30 30V95A40 16 0 0 0 110 95V30" fill="#9ec8f0" ${ST}/><ellipse cx="70" cy="30" rx="40" ry="16" fill="#d6ebff" ${ST}/>`);
    case "cone":
      return S(140, 130, `<path d="M70 12L30 92A40 16 0 0 0 110 92Z" fill="#9ec8f0" ${ST}/>`);
    case "sphere":
      return S(140, 130, `<circle cx="70" cy="65" r="48" fill="#9ec8f0" ${ST}/><path d="M22 65A48 14 0 0 0 118 65" fill="none" stroke="#234" stroke-width="1" stroke-dasharray="4 3"/>`);
    case "spyramid":
      return S(170, 130, `<polygon points="${P([[20, 100], [100, 100], [140, 70], [60, 70]])}" fill="#d6ebff" ${ST}/><polygon points="${P([[20, 100], [100, 100], [80, 14]])}" fill="#9ec8f0" ${ST}/><polygon points="${P([[100, 100], [140, 70], [80, 14]])}" fill="#6fa6d8" ${ST}/><path d="M60 70L80 14M20 100L60 70M60 70L140 70" fill="none" stroke="#234" stroke-width="1.2" stroke-dasharray="4 3"/>`);
    case "tpyramid":
      return S(160, 130, `<polygon points="${P([[20, 100], [100, 100], [135, 70]])}" fill="#d6ebff" ${ST}/><polygon points="${P([[20, 100], [100, 100], [70, 14]])}" fill="#9ec8f0" ${ST}/><polygon points="${P([[100, 100], [135, 70], [70, 14]])}" fill="#6fa6d8" ${ST}/><path d="M20 100L135 70" fill="none" stroke="#234" stroke-width="1.2" stroke-dasharray="4 3"/>`);
    case "tprism":
      return S(180, 130, `<polygon points="${P([[20, 100], [90, 100], [55, 40]])}" fill="#9ec8f0" ${ST}/><polygon points="${P([[90, 100], [150, 85], [115, 25], [55, 40]])}" fill="#6fa6d8" ${ST}/><path d="M20 100L80 85M80 85L150 85M80 85L115 25" fill="none" stroke="#234" stroke-width="1.2" stroke-dasharray="4 3"/>`);
    case "hprism":
      return S(180, 130, `<polygon points="${P([[20, 70], [40, 30], [75, 30], [95, 70], [75, 110], [40, 110]])}" fill="#9ec8f0" ${ST}/><polygon points="${P([[40, 30], [60, 12], [95, 12], [115, 52], [95, 70], [75, 30]])}" fill="#d6ebff" ${ST}/><polygon points="${P([[95, 70], [115, 52], [95, 92], [75, 110]])}" fill="#6fa6d8" ${ST}/>`);
    default: return S(10, 10, "");
  }
}
