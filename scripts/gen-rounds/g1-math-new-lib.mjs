// Shared helpers for the new G1 maths topics (t15-t21): question makers and small SVG figures.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, rng, NAMES, num, choice, word, words } from "./lib.mjs";

export { ROOT, rng, NAMES, num, choice, word, words };

/** Evaluate a simple arithmetic expression (same text is used as the Python check). */
export const ev = (e) => Function(`"use strict";return (${e})`)();

/** Number question whose answer is computed from `expr` (valid in JS and Python: + - * and brackets). */
export const n = (stem, expr, hint, sol, extra = {}) => num(stem, ev(expr), expr, hint, sol, extra);

/** Choice with exactly 4 options (null if there are not three different wrong answers). */
export function ch4(r, stem, correct, wrongs, hint, sol, extra) {
  const u = [...new Set(wrongs.map(String))].filter((w) => w !== String(correct));
  return u.length < 3 ? null : choice(r, stem, correct, u, hint, sol, extra);
}
/** Choice with 3 options. */
export function ch3(r, stem, correct, wrongs, hint, sol, extra) {
  const u = [...new Set(wrongs.map(String))].filter((w) => w !== String(correct));
  return u.length < 2 ? null : choice(r, stem, correct, u.slice(0, 2), hint, sol, extra);
}

export const cap = (s) => s[0].toUpperCase() + s.slice(1);
export const names = (r, k = 3) => r.shuffle(NAMES).slice(0, k);
export const THINGS = ["stickers", "marbles", "shells", "apples", "pencils", "stones", "cards", "balloons", "coins", "flowers"];
/** "one hundred and twelve" for 101..120, words(n) below 100. */
export const say = (v) => (v > 100 ? `one hundred and ${words(v - 100)}` : words(v));

const key = (s) => String(s).trim().toLowerCase();

/** Stems already used anywhere in the course file (practice, check and all existing rounds). */
export function usedStems(courseId, skip = []) {
  const course = JSON.parse(readFileSync(join(ROOT, "public", "school", `${courseId}.json`), "utf8"));
  const used = new Set();
  for (const u of course.units)
    for (const t of u.topics) {
      for (const q of [...t.practice, ...t.check]) used.add(key(q.stem));
      if (!skip.includes(t.id)) for (const l of t.levels ?? []) for (const q of l.practice) used.add(key(q.stem));
    }
  return used;
}

/**
 * Fill `count` questions from the makers (each maker: r => question | null). Makers are tried in rounds, so every
 * maker is used about equally; the result is sorted by maker order (easiest maker first).
 */
export function fill(r, used, makers, count) {
  const got = [];
  const per = Array(makers.length).fill(0);
  let guard = 0;
  while (got.length < count && guard++ < 40000) {
    const mi = got.length % makers.length;
    // keep going round the makers; if one cannot produce a new stem, move on
    let q = null;
    for (let tries = 0; tries < 80 && !q; tries++) {
      const c = makers[mi](r);
      if (!c) continue;
      const k = key(c.stem);
      if (used.has(k)) continue;
      used.add(k);
      q = c;
    }
    if (!q) {
      // this maker is exhausted: drop it for good
      makers = makers.filter((_, i) => i !== mi);
      per.splice(mi, 1);
      if (!makers.length) break;
      continue;
    }
    per[mi]++;
    got.push({ mi, q });
  }
  got.sort((a, b) => a.mi - b.mi);
  return got.map((g) => g.q);
}

// ---------------------------------------------------------------- figures
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`;

/** A ten-frame style row: `tens` full bars of 10 squares and `ones` single squares. */
export function tenAndOnes(ones, tens = 1) {
  let b = "";
  for (let t = 0; t < tens; t++)
    for (let i = 0; i < 10; i++) b += `<rect x="${6 + i * 14}" y="${6 + t * 18}" width="12" height="12" fill="#4f8ef7"/>`;
  const y = 6 + tens * 18;
  for (let i = 0; i < ones; i++) b += `<rect x="${6 + i * 14}" y="${y}" width="12" height="12" fill="#f7a24f"/>`;
  return svg(150, y + 18, b);
}

/** A ten-frame (2 rows x 5) with `a` blue and `b` orange counters. */
export function tenFrame(a, b) {
  let s = "";
  for (let i = 0; i < 10; i++) {
    const x = 8 + (i % 5) * 26, y = 8 + Math.floor(i / 5) * 26;
    s += `<rect x="${x}" y="${y}" width="24" height="24" fill="#fff" stroke="#555"/>`;
    if (i < a) s += `<circle cx="${x + 12}" cy="${y + 12}" r="9" fill="#4f8ef7"/>`;
    else if (i < a + b) s += `<circle cx="${x + 12}" cy="${y + 12}" r="9" fill="#f7a24f"/>`;
  }
  return svg(140, 66, s);
}

/** Counters in pairs: shows `k` dots in pairs; the last dot is alone when k is odd. */
export function pairsFig(k) {
  let s = "";
  for (let i = 0; i < k; i++) {
    const pair = Math.floor(i / 2), side = i % 2;
    const x = 16 + pair * 36 + side * 14, y = 20;
    s += `<circle cx="${x}" cy="${y}" r="6" fill="${i === k - 1 && k % 2 ? "#e0533d" : "#4f8ef7"}"/>`;
  }
  return svg(Math.max(60, 16 + Math.ceil(k / 2) * 36), 40, s);
}

/** An object of `len` units drawn above `len` unit squares (iterated units, no gaps, no overlaps). */
export function iterFig(len, unitLabel = "") {
  const u = 22, w = len * u + 20;
  let s = `<rect x="10" y="8" width="${len * u}" height="14" rx="3" fill="#e9c46a" stroke="#555"/>`;
  for (let i = 0; i < len; i++) s += `<rect x="${10 + i * u}" y="30" width="${u}" height="${u}" fill="#8ecae6" stroke="#333"/>`;
  if (unitLabel) s += `<text x="10" y="68" font-size="10" fill="#333">${unitLabel}</text>`;
  return svg(w, unitLabel ? 74 : 62, s);
}

/** Two bars (objects A and B) of different lengths, labelled. Lengths are in units. */
export function barsFig(items) {
  const u = 18;
  const maxL = Math.max(...items.map((i) => i.len));
  let s = "";
  items.forEach((it, k) => {
    const y = 6 + k * 26;
    s += `<rect x="30" y="${y}" width="${it.len * u}" height="16" rx="3" fill="${it.color ?? "#4f8ef7"}"/><text x="6" y="${y + 13}" font-size="13" fill="#222">${it.name}</text>`;
  });
  return svg(40 + maxL * u, 12 + items.length * 26, s);
}

/** Block diagram: one square per thing. cats = [{name, n}]. */
export function blocksFig(cats, title = "") {
  const sz = 22, gap = 6, left = 10, top = title ? 22 : 8;
  const maxN = Math.max(...cats.map((c) => c.n));
  const h = top + maxN * sz + 30;
  const w = left * 2 + cats.length * (sz + gap + 24);
  const colors = ["#4f8ef7", "#f7a24f", "#5fbf7f", "#c77dd7"];
  let s = title ? `<text x="${left}" y="14" font-size="12" font-weight="bold" fill="#222">${title}</text>` : "";
  cats.forEach((c, i) => {
    const x = left + i * (sz + gap + 24);
    for (let k = 0; k < c.n; k++) s += `<rect x="${x}" y="${top + (maxN - 1 - k) * sz}" width="${sz}" height="${sz}" fill="${colors[i % 4]}" stroke="#fff"/>`;
    s += `<text x="${x + sz / 2}" y="${top + maxN * sz + 16}" font-size="11" text-anchor="middle" fill="#222">${c.name}</text>`;
  });
  return svg(w, h, s);
}
export const blocksAlt = (cats, title = "") => `A block diagram${title ? ` called ${title}` : ""}, one block for each one: ${cats.map((c) => `${c.name} ${c.n}`).join(", ")}.`;

/** Grid shape made of unit squares: cells = [[x,y],...]. */
export function cellsFig(cells, color = "#8ecae6") {
  const u = 24;
  const mx = Math.max(...cells.map((c) => c[0])) + 1, my = Math.max(...cells.map((c) => c[1])) + 1;
  let s = "";
  for (const [x, y] of cells) s += `<rect x="${8 + x * u}" y="${8 + y * u}" width="${u}" height="${u}" fill="${color}" stroke="#333"/>`;
  return svg(16 + mx * u, 16 + my * u, s);
}
/** Number of corners of a grid shape (no pinch points allowed). */
export function cornersOf(cells) {
  const set = new Set(cells.map((c) => `${c[0]},${c[1]}`));
  const has = (x, y) => (set.has(`${x},${y}`) ? 1 : 0);
  let k = 0;
  const mx = Math.max(...cells.map((c) => c[0])) + 2, my = Math.max(...cells.map((c) => c[1])) + 2;
  for (let x = 0; x <= mx; x++)
    for (let y = 0; y <= my; y++) {
      const c = has(x - 1, y - 1) + has(x, y - 1) + has(x - 1, y) + has(x, y);
      if (c === 1 || c === 3) k++;
    }
  return k;
}

/** A polygon figure from points, with optional dashed join line. */
export const poly = (pts, fill = "#8ecae6") => `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${fill}" stroke="#333" stroke-width="2"/>`;
export { svg };
