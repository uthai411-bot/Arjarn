// Shared helpers for the g2-math Round 4 generator (kept apart so g2-math.mjs, which runs on import, is never imported).
import { NAMES, choice as choice0, num, word, words } from "./lib.mjs";
export { num, word, words, NAMES };

/** Exam style: a choice question always has exactly 4 options (null = skip this attempt). */
export const choice = (...args) => {
  const q = choice0(...args);
  return q.options.length === 4 ? q : null;
};
export const nm = (r) => r.pick(NAMES);
export const two = (r) => {
  const a = nm(r);
  let b = nm(r);
  while (b === a) b = nm(r);
  return [a, b];
};
export const plural = (n, s) => `${n} ${s}${n === 1 ? "" : "s"}`;
export const fx = (n, d) => `[[${n}/${d}]]`;
export const sgn = (a, b) => (a < b ? "<" : a > b ? ">" : "=");
export const digits = (n) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
export const w3 = (n) => {
  if (n === 1000) return "one thousand";
  const h = Math.floor(n / 100), rest = n % 100;
  return (h ? `${words(h)} hundred` : "") + (rest ? (h ? " and " : "") + words(rest) : "");
};
export const wAns = (n) => {
  const s = w3(n);
  return [...new Set([s, s.replace(/ and /g, " "), s.replace(/-/g, " "), s.replace(/ and /g, " ").replace(/-/g, " ")])];
};
export const tm = (h, m) => `${h}:${String(m).padStart(2, "0")}`;
export const t24 = (h, m) => `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

// carry / borrow helpers
export const carries = (a, b) => {
  const c1 = (a % 10) + (b % 10) >= 10 ? 1 : 0;
  const c2 = (Math.floor(a / 10) % 10) + (Math.floor(b / 10) % 10) + c1 >= 10 ? 1 : 0;
  return [c1, c2];
};
export const pairAdd = (r, w1, w2, lo = 100, hi = 900) => {
  for (let i = 0; i < 1500; i++) {
    const a = r.int(lo, hi), b = r.int(lo, hi);
    if (a + b > 999 || a % 100 === 0 || b % 100 === 0) continue;
    const [c1, c2] = carries(a, b);
    if (c1 === w1 && c2 === w2) return [a, b];
  }
  return null;
};
export const borrows = (a, b) => {
  const c1 = a % 10 < b % 10 ? 1 : 0;
  const c2 = Math.floor(a / 10) % 10 - c1 < Math.floor(b / 10) % 10 ? 1 : 0;
  return [c1, c2];
};
export const pairSub = (r, w1, w2, lo = 110, hi = 990) => {
  for (let i = 0; i < 2000; i++) {
    const a = r.int(lo, hi), b = r.int(100, a - 20);
    if (b < 100 || a % 100 === 0 || b % 100 === 0) continue;
    const [c1, c2] = borrows(a, b);
    if (c1 === w1 && c2 === w2) return [a, b];
  }
  return null;
};

// ---- figures
export const nlSvg = (lo, hi, minor, every, mark) => {
  const x = (v) => (20 + ((v - lo) / (hi - lo)) * 280).toFixed(1);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 80"><line x1="20" y1="45" x2="300" y2="45" stroke="#333" stroke-width="2"/>`;
  for (let v = lo; v <= hi; v += minor) {
    const big = (v - lo) % every === 0;
    s += `<line x1="${x(v)}" y1="${big ? 38 : 41}" x2="${x(v)}" y2="50" stroke="#333"/>`;
    if (big) s += `<text x="${x(v)}" y="66" font-size="11" text-anchor="middle" fill="#333">${v}</text>`;
  }
  return s + `<polygon points="${(+x(mark) - 6).toFixed(1)},8 ${(+x(mark) + 6).toFixed(1)},8 ${x(mark)},26" fill="#f2994a"/></svg>`;
};
export const stripSvg = (k) => {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 50">`;
  for (let i = 0; i < 10; i++) s += `<rect x="${10 + i * 28}" y="10" width="28" height="30" fill="${i < k ? "#f2994a" : "#fff"}" stroke="#333"/>`;
  return s + "</svg>";
};
const ROM = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
export const clockSvg = (h, m, roman) => {
  const P = (a, L) => [(70 + L * Math.sin((a * Math.PI) / 180)).toFixed(1), (70 - L * Math.cos((a * Math.PI) / 180)).toFixed(1)];
  let d = "";
  for (let i = 0; i < 60; i++) { const a = i * 6, [x1, y1] = P(a, i % 5 ? 58 : 55), [x2, y2] = P(a, 62); d += `M${x1} ${y1}L${x2} ${y2}`; }
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140"><circle cx="70" cy="70" r="64" fill="#fff" stroke="#333" stroke-width="2"/><path d="${d}" stroke="#333" stroke-width="1" fill="none"/>`;
  for (let i = 1; i <= 12; i++) { const [x, y] = P(i * 30, 44); s += `<text x="${x}" y="${(+y + 4).toFixed(1)}" font-size="${roman ? 9 : 12}" text-anchor="middle" fill="#333">${roman ? ROM[i] : i}</text>`; }
  const [hx, hy] = P(((h % 12) + m / 60) * 30, 30), [mx, my] = P(m * 6, 48);
  return s + `<line x1="70" y1="70" x2="${hx}" y2="${hy}" stroke="#333" stroke-width="4" stroke-linecap="round"/><line x1="70" y1="70" x2="${mx}" y2="${my}" stroke="#f2994a" stroke-width="2.5" stroke-linecap="round"/><circle cx="70" cy="70" r="3" fill="#333"/></svg>`;
};
export const angleSvg = (th) => {
  const vx = 70, vy = 105, x2 = (vx + 80 * Math.cos((th * Math.PI) / 180)).toFixed(1), y2 = (vy - 80 * Math.sin((th * Math.PI) / 180)).toFixed(1);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120"><polyline points="160,${vy} ${vx},${vy} ${x2},${y2}" fill="none" stroke="#333" stroke-width="2.5"/>`;
  if (th === 90) s += `<rect x="${vx}" y="${vy - 12}" width="12" height="12" fill="none" stroke="#f2994a" stroke-width="2"/>`;
  return s + "</svg>";
};
export const barSvg = (title, cats, vals, step) => {
  const max = Math.ceil(Math.max(...vals) / step) * step, y = (v) => (150 - (v / max) * 115).toFixed(1);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 310 175"><text x="170" y="14" font-size="13" text-anchor="middle" fill="#333">${title}</text>`;
  for (let v = 0; v <= max; v += step) s += `<line x1="40" y1="${y(v)}" x2="300" y2="${y(v)}" stroke="#ccc"/><text x="34" y="${(+y(v) + 4).toFixed(1)}" font-size="11" text-anchor="end" fill="#333">${v}</text>`;
  cats.forEach((c, i) => { const x = 52 + i * 62; s += `<rect x="${x}" y="${y(vals[i])}" width="36" height="${(150 - +y(vals[i])).toFixed(1)}" fill="${["#f2994a", "#56a0d3", "#6fcf97", "#bb6bd9"][i]}"/><text x="${x + 18}" y="166" font-size="11" text-anchor="middle" fill="#333">${c}</text>`; });
  return s + "</svg>";
};
export const SETS = [["Favourite fruit", ["mango", "banana", "apple", "papaya"]], ["Favourite pet", ["dog", "cat", "fish", "bird"]], ["Favourite sport", ["football", "tennis", "swimming", "running"]], ["Favourite drink", ["milk", "juice", "water", "tea"]], ["Favourite colour", ["red", "blue", "green", "yellow"]], ["Favourite animal", ["monkey", "tiger", "turtle", "panda"]]];
