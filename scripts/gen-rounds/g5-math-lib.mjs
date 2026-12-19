// Shared helpers for the g5-math Round 2/3/4 generators (never run on import).
import { NAMES } from "./lib.mjs";
export * from "./g4-math-lib.mjs";
export { buildR4 } from "./g3-math-r4-lib.mjs";
export const ds = (v, p = 3) => String(Number(Number(v).toFixed(p)));
export const ceil = Math.ceil;
export const fl = Math.floor;
export const ab = Math.abs;
/** Python-ready version of a displayed calculation: × ÷ − ² ³ */
export const py = (s) => s.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/²/g, "**2").replace(/³/g, "**3");
export const pyF = (s) => py(s).replace(/(\d+)\s*\/\s*(\d+)/g, "Fraction($1,$2)");
/** 7 distinct non-zero digits as a number. */
export const d7 = (r) => Number(r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 7).join(""));
import { wN } from "./g4-math-lib.mjs";
export const w7 = (n) => {
  const m = Math.floor(n / 1e6), rest = n % 1e6;
  return `${wN(m)} million` + (rest ? (rest < 100 ? " and " : ", ") + wN(rest) : "");
};
export const PL7 = ["millions", "hundred thousands", "ten thousands", "thousands", "hundreds", "tens", "ones"];
export const pickN = (r, arr, k) => r.shuffle(arr).slice(0, k);

// ---- small SVGs ----
const TX = (x, y, s, extra = "") => `<text x="${x}" y="${y}" font-size="12" font-family="sans-serif" fill="#333" ${extra}>${s}</text>`;
/** Triangle with base b and perpendicular height h marked (units cm). */
export function triSvg(b, h, unit = "cm") {
  const k = Math.min(200 / b, 110 / h), w = b * k, ht = h * k, ox = 30, oy = 20, ap = w * 0.35;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 170"><polygon points="${ox},${oy + ht} ${ox + w},${oy + ht} ${ox + ap},${oy}" fill="#d0e4ff" stroke="#333" stroke-width="2"/><line x1="${ox + ap}" y1="${oy}" x2="${ox + ap}" y2="${oy + ht}" stroke="#333" stroke-dasharray="4 3"/><rect x="${ox + ap}" y="${oy + ht - 8}" width="8" height="8" fill="none" stroke="#333"/>${TX(ox + w / 2, oy + ht + 18, `${b} ${unit}`, 'text-anchor="middle"')}${TX(ox + ap + 6, oy + ht / 2, `${h} ${unit}`)}</svg>`;
}
/** Parallelogram: base b, perpendicular height h, slant s. */
export function parSvg(b, h, s, unit = "cm") {
  const k = Math.min(170 / b, 100 / h), w = b * k, ht = h * k, ox = 30, oy = 20, sh = 40;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 170"><polygon points="${ox},${oy + ht} ${ox + w},${oy + ht} ${ox + w + sh},${oy} ${ox + sh},${oy}" fill="#d0e4ff" stroke="#333" stroke-width="2"/><line x1="${ox + sh}" y1="${oy}" x2="${ox + sh}" y2="${oy + ht}" stroke="#333" stroke-dasharray="4 3"/><rect x="${ox + sh}" y="${oy + ht - 8}" width="8" height="8" fill="none" stroke="#333"/>${TX(ox + w / 2, oy + ht + 18, `${b} ${unit}`, 'text-anchor="middle"')}${TX(ox + sh + 6, oy + ht / 2, `${h} ${unit}`)}${TX(ox + w + sh + 4, oy + ht / 2, `${s} ${unit}`)}</svg>`;
}
/** Coordinate grid -R..R with labelled points {name, x, y} and optional polygon. */
export function gridSvg(R, pts = [], poly = null) {
  const S = 15, O = 20 + R * S, W = 40 + 2 * R * S;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}">`;
  for (let i = -R; i <= R; i++) {
    const p = O + i * S;
    s += `<line x1="${p}" y1="20" x2="${p}" y2="${W - 20}" stroke="${i === 0 ? "#333" : "#ddd"}" stroke-width="${i === 0 ? 1.5 : 1}"/><line x1="20" y1="${p}" x2="${W - 20}" y2="${p}" stroke="${i === 0 ? "#333" : "#ddd"}" stroke-width="${i === 0 ? 1.5 : 1}"/>`;
    if (i !== 0 && i % 2 === 0) s += TX(p, O + 13, i, 'text-anchor="middle" font-size="10"') + TX(O - 4, p + 4, -i, 'text-anchor="end" font-size="10"');
  }
  if (poly) s += `<polygon points="${poly.map(([x, y]) => `${O + x * S},${O - y * S}`).join(" ")}" fill="#bde0fe" fill-opacity="0.6" stroke="#1d4ed8" stroke-width="2"/>`;
  for (const p of pts) s += `<circle cx="${O + p.x * S}" cy="${O - p.y * S}" r="3.5" fill="#e8590c"/>` + TX(O + p.x * S + 5, O - p.y * S - 5, p.name, 'font-size="11"');
  return s + "</svg>";
}
export { NAMES };
