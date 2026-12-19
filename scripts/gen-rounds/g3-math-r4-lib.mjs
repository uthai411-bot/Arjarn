// Shared helpers + "mixed earlier topic" templates for the g3-math Round 4 generator (never run on import).
import { NAMES, choice as choice0, num, word, rng } from "./lib.mjs";
export { num, word, rng };

/** Exam style: exactly 4 options (null = try again). */
export const choice = (...a) => {
  const q = choice0(...a);
  return q.options.length === 4 ? q : null;
};
export const c = (n) => (Math.abs(n) >= 1000 ? Math.abs(n).toLocaleString("en-US") : String(Math.abs(n)));
export const sn = (n) => (n < 0 ? "−" : "") + c(n);
export const cnt = (k, w) => `${k} ${w}${k === 1 ? "" : "s"}`;
export const two = (r) => r.shuffle(NAMES).slice(0, 2);
export const nm = (r) => r.pick(NAMES);
export const rnd = (n, p) => Math.round(n / p) * p;
export const fx = (a, b) => `[[${a}/${b}]]`;
export const baht = (n) => `฿${c(n)}`;
export const digitsOf = (n) => String(n).split("").map(Number);
export const dig4 = (r) => {
  for (;;) {
    const n = r.int(1000, 9999);
    if (new Set(String(n)).size === 4 && !String(n).includes("0")) return n;
  }
};
export const ROMAN = [[100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
export const roman = (n) => {
  let s = "";
  for (const [v, t] of ROMAN) while (n >= v) { s += t; n -= v; }
  return s;
};
export const carryCount = (a, b) => {
  const c1 = (a % 10) + (b % 10) >= 10 ? 1 : 0;
  const c2 = (Math.floor(a / 10) % 10) + (Math.floor(b / 10) % 10) + c1 >= 10 ? 1 : 0;
  const c3 = (Math.floor(a / 100) % 10) + (Math.floor(b / 100) % 10) + c2 >= 10 ? 1 : 0;
  return [c1, c2, c3];
};
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const factorsOf = (n) => { const f = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; };

// ---- small SVGs ------------------------------------------------------------
const TXT = (x, y, s, extra = "") => `<text x="${x}" y="${y}" font-size="11" font-family="sans-serif" fill="#333" ${extra}>${s}</text>`;
/** Bar chart, scale in steps of `step`; lines every `step`. */
export function barSvg(title, cats, vals, step) {
  const top = Math.ceil(Math.max(...vals) / step) * step, lines = top / step;
  const x0 = 44, x1 = 310, y0 = 170, y1 = 30, ph = (y1 - y0) / top, bw = 40, gap = (x1 - x0) / cats.length;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">` + TXT(182, 16, title, 'text-anchor="middle"');
  for (let i = 0; i <= lines; i++) {
    const y = y0 + ph * step * i;
    s += `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#ddd"/>` + TXT(38, y + 4, step * i, 'text-anchor="end"');
  }
  s += `<line x1="${x0}" y1="${y1}" x2="${x0}" y2="${y0}" stroke="#333" stroke-width="1.5"/><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="#333" stroke-width="1.5"/>`;
  cats.forEach((k, i) => {
    const cx = x0 + gap * (i + 0.5), h = vals[i] * -ph;
    s += `<rect x="${cx - bw / 2}" y="${y0 - h}" width="${bw}" height="${h}" fill="#4f8ef7"/>` + TXT(cx, 186, k, 'text-anchor="middle"');
  });
  return s + "</svg>";
}
/** Time graph: points joined by lines; y axis lines every `step`. */
export function lineSvg(title, xs, vals, step, yLabel) {
  const top = Math.ceil(Math.max(...vals) / step) * step, lines = top / step;
  const x0 = 44, x1 = 300, y0 = 170, y1 = 30, ph = (y1 - y0) / top, gap = (x1 - x0) / (xs.length - 1);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 210">` + TXT(172, 16, title, 'text-anchor="middle"');
  for (let i = 0; i <= lines; i++) {
    const y = y0 + ph * step * i;
    s += `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#ddd"/>` + TXT(38, y + 4, step * i, 'text-anchor="end"');
  }
  s += `<line x1="${x0}" y1="${y1}" x2="${x0}" y2="${y0}" stroke="#333" stroke-width="1.5"/><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="#333" stroke-width="1.5"/>`;
  const pts = xs.map((_, i) => `${x0 + gap * i},${y0 + ph * vals[i]}`);
  s += `<polyline points="${pts.join(" ")}" fill="none" stroke="#e8590c" stroke-width="2"/>`;
  xs.forEach((k, i) => { s += `<circle cx="${x0 + gap * i}" cy="${y0 + ph * vals[i]}" r="3.5" fill="#e8590c"/>` + TXT(x0 + gap * i, 186, k, 'text-anchor="middle"'); });
  s += TXT(172, 204, yLabel, 'text-anchor="middle"');
  return s + "</svg>";
}
/** L shape: outer W x H, notch (top-right) a wide x b high removed. Labels on all six sides. */
export function lSvg(W, H, a, b) {
  const k = Math.min(200 / W, 150 / H), ox = 40, oy = 20, w = W * k, h = H * k, nw = a * k, nh = b * k;
  const P = [[0, 0], [w - nw, 0], [w - nw, nh], [w, nh], [w, h], [0, h]].map(([x, y]) => `${ox + x},${oy + y}`).join(" ");
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><polygon points="${P}" fill="#d0e4ff" stroke="#333" stroke-width="2"/>`;
  s += TXT(ox + (w - nw) / 2, oy - 5, `${W - a} cm`, 'text-anchor="middle"');
  s += TXT(ox + w - nw - 4, oy + nh / 2 + 4, `${b} cm`, 'text-anchor="end"');
  s += TXT(ox + w - nw / 2, oy + nh - 5, `${a} cm`, 'text-anchor="middle"');
  s += TXT(ox + w + 6, oy + nh + (h - nh) / 2 + 4, `${H - b} cm`);
  s += TXT(ox + w / 2, oy + h + 14, `${W} cm`, 'text-anchor="middle"');
  s += TXT(ox - 6, oy + h / 2 + 4, `${H} cm`, 'text-anchor="end"');
  return s + "</svg>";
}

// ---- mixed earlier-topic templates (each returns an exam-style question or null) -------------
export const MIX = {
  t01: [
    (r) => { const n = r.int(2100, 8800); return num(`Mali starts a counting game at ${c(n)}. She adds 1,000 and then takes away 100. Which number does she reach?`, n + 900, `${n} + 1000 - 100`, "Do the two steps one after the other.", [`${c(n)} + 1,000 = ${c(n + 1000)}.`, `${c(n + 1000)} − 100 = ${c(n + 900)}.`]); },
    (r) => { const n = dig4(r), p = r.int(0, 3), d = String(n)[p]; return num(`In the number ${c(n)}, the digit ${d} is worth ___.`, +d * 10 ** (3 - p), `${d} * ${10 ** (3 - p)}`, "Find which place the digit is in, then say its value.", [`The digit ${d} is in the ${["thousands", "hundreds", "tens", "ones"][p]} place.`, `Its value is ${c(+d * 10 ** (3 - p))}.`]); },
    (r) => { const a = r.int(2, 9), h = r.int(2, 9), t = r.int(2, 9), o = r.int(2, 9), n = a * 1000 + h * 100 + t * 10 + o; return choice(r, `Which is a correct way to partition ${c(n)}?`, `${c(a * 1000)} + ${h * 100} + ${t * 10} + ${o}`, [`${c(a * 1000)} + ${h * 10} + ${t * 100} + ${o}`, `${c(a * 1000)} + ${h} + ${t} + ${o}`, `${a * 100} + ${h * 1000} + ${t * 10} + ${o}`], "Each digit keeps its place value.", [`${a} thousands = ${c(a * 1000)}, ${h} hundreds = ${h * 100}, ${t} tens = ${t * 10}, ${o} ones = ${o}.`, `So ${c(n)} = ${c(a * 1000)} + ${h * 100} + ${t * 10} + ${o}.`]); },
  ],
  t02: [
    (r) => { const a = r.int(1200, 8800), b = r.int(1200, 8800); return num(`Round ${c(a)} and ${c(b)} to the nearest 100. Then add the rounded numbers.`, rnd(a, 100) + rnd(b, 100), `${rnd(a, 100)} + ${rnd(b, 100)}`, "Round each number first, then add.", [`${c(a)} rounds to ${c(rnd(a, 100))}.`, `${c(b)} rounds to ${c(rnd(b, 100))}.`, `${c(rnd(a, 100))} + ${c(rnd(b, 100))} = ${c(rnd(a, 100) + rnd(b, 100))}.`]); },
    (r) => { const v = r.shuffle([r.int(3000, 3400), r.int(3410, 3600), r.int(3610, 3800), r.int(3810, 3999)]); const big = Math.max(...v); return choice(r, "Which of these four numbers is the greatest?", c(big), v.filter((x) => x !== big).map(c), "Compare the hundreds digits first.", [`All start with 3 thousand, so compare the hundreds.`, `The greatest is ${c(big)}.`]); },
    (r) => { const n = r.int(1500, 8499); return num(`Round ${c(n)} to the nearest 1,000.`, rnd(n, 1000), `round(${n} / 1000) * 1000`, "Look at the hundreds digit.", [`The hundreds digit of ${c(n)} is ${Math.floor(n / 100) % 10}.`, `${Math.floor(n / 100) % 10 >= 5 ? "5 or more, so round up." : "Less than 5, so round down."}`, `${c(n)} rounds to ${c(rnd(n, 1000))}.`]); },
  ],
  t03: [
    (r) => { const s = r.int(2, 6), d = r.int(2, 4), k = r.int(2, 4); const e = s - d * k; if (e >= 0) return null; return num(`At noon it is ${s} °C. The temperature falls ${d} degrees every hour for ${k} hours. What is the temperature then (in °C)?`, e, `${s} - ${d} * ${k}`, "Find how far it falls altogether, then count down past zero.", [`${d} × ${k} = ${d * k} degrees fall.`, `${s} − ${d * k} = ${sn(e)}.`, `The temperature is ${sn(e)} °C.`]); },
    (r) => { const n = r.int(21, 98); return num(`What number is written ${roman(n)}?`, n, `${n}`, "Add the letters from left to right, but check for a small letter before a bigger one.", [`${roman(n)} = ${n}.`]); },
    (r) => { const n = r.int(34, 99); return word(`Write ${n} in Roman numerals.`, [roman(n)], "Break the number into tens and ones first.", [`${n} = ${Math.floor(n / 10) * 10} + ${n % 10}.`, `${n} is ${roman(n)} in Roman numerals.`]); },
  ],
  t04: [
    (r) => { for (let i = 0; i < 99; i++) { const a = r.int(1200, 5900), b = r.int(1200, 3900), [x, y] = carryCount(a, b); if (x && y && a + b < 9999) return num(`A zoo had ${c(a)} visitors in June and ${c(b)} visitors in July. How many visitors was that altogether?`, a + b, `${a} + ${b}`, "Add the ones first and carry.", [`${c(a)} + ${c(b)} = ${c(a + b)}.`]); } return null; },
    (r) => { const a = r.int(5100, 9400), b = r.int(1200, 4900); return a % 10 >= b % 10 ? null : num(`A rice mill had ${c(a)} kg of rice and sold ${c(b)} kg. How many kilograms are left?`, a - b, `${a} - ${b}`, "You will need to exchange in the ones column.", [`${c(a)} − ${c(b)} = ${c(a - b)}.`]); },
    (r) => { const a = r.int(2000, 4000), b = r.int(1000, 2000), d = r.int(300, 900); return num(`A shop has ${c(a)} pens. It gets ${c(b)} more, then sells ${d}. How many pens are in the shop now?`, a + b - d, `${a} + ${b} - ${d}`, "Add first, then take away.", [`${c(a)} + ${c(b)} = ${c(a + b)}.`, `${c(a + b)} − ${d} = ${c(a + b - d)}.`]); },
  ],
  t05: [
    (r) => { const a = r.int(6, 12), b = r.int(6, 12); return num(`${nm(r)} puts ${a} sweets in each of ${b} bags. How many sweets are there altogether?`, a * b, `${a} * ${b}`, "Equal groups: multiply.", [`${a} × ${b} = ${a * b}.`]); },
    (r) => { const n = r.pick([24, 30, 36, 40, 48, 42, 28]); const f = factorsOf(n).length / 2; return num(`How many factor pairs does ${n} have?`, Math.ceil(f), `len([i for i in range(1, ${n + 1}) if ${n} % i == 0]) // 2`, "List the pairs of numbers that multiply to give the number.", [`The factors of ${n} are ${factorsOf(n).join(", ")}.`, `They make ${Math.ceil(f)} pairs.`]); },
    (r) => { const a = r.int(6, 12), b = r.int(7, 12); return a === b ? null : num(`You know that ${a} × ${b} = ${a * b}. What is ${a * b} ÷ ${b}?`, a, `${a * b} // ${b}`, "Division undoes multiplication.", [`${a} × ${b} = ${a * b}, so ${a * b} ÷ ${b} = ${a}.`]); },
  ],
  t06: [
    (r) => { const a = r.int(2, 9), b = r.int(2, 9), d = r.pick([5, 10]); return num(`Work out ${a} × ${b} × ${d}.`, a * b * d, `${a} * ${b} * ${d}`, "Multiply any two of the numbers first.", [`${a} × ${b} = ${a * b}.`, `${a * b} × ${d} = ${a * b * d}.`]); },
    (r) => { const n = r.int(120, 480), k = r.int(3, 8); return num(`A box holds ${n} beads. How many beads are in ${k} boxes?`, n * k, `${n} * ${k}`, "Use short multiplication.", [`${n} × ${k} = ${n * k}.`]); },
    (r) => { const a = r.int(3, 6), b = r.int(3, 6), d = r.int(2, 4); return num(`A café has ${a} soups, ${b} main dishes and ${d} desserts. How many different meals can you make with one of each?`, a * b * d, `${a} * ${b} * ${d}`, "Multiply the number of choices.", [`${a} × ${b} = ${a * b}.`, `${a * b} × ${d} = ${a * b * d}.`]); },
  ],
  t07: [
    (r) => { const k = r.int(3, 9), q = r.int(110, 190); return num(`${c(q * k)} ÷ ${k} = ___`, q, `${q * k} // ${k}`, "Use short division from the hundreds.", [`${c(q * k)} ÷ ${k} = ${q}.`]); },
    (r) => { const k = r.int(4, 9), n = r.int(30, 80); return n % k === 0 ? null : num(`${n} children go on a trip. Each minibus holds ${k} children. How many minibuses are needed?`, Math.ceil(n / k), `-(-${n} // ${k})`, "Think about what the remainder means.", [`${n} ÷ ${k} = ${Math.floor(n / k)} remainder ${n % k}.`, "The children left over need one more minibus.", `${Math.ceil(n / k)} minibuses are needed.`]); },
    (r) => { const k = r.int(3, 9), n = r.int(40, 99); return n % k === 0 ? null : num(`What is the remainder when ${n} is divided by ${k}?`, n % k, `${n} % ${k}`, "Find the biggest multiple of the divisor that fits.", [`${k} × ${Math.floor(n / k)} = ${k * Math.floor(n / k)}.`, `${n} − ${k * Math.floor(n / k)} = ${n % k}.`]); },
  ],
  t08: [
    (r) => { const d = r.pick([4, 5, 8, 10]), nn = r.int(1, d - 1), m = r.int(3, 9), amt = d * m; return num(`Find ${fx(nn, d)} of ${amt}.`, nn * m, `${amt} // ${d} * ${nn}`, "Divide by the denominator, then multiply by the numerator.", [`${amt} ÷ ${d} = ${m}.`, `${m} × ${nn} = ${nn * m}.`]); },
    (r) => { const nn = r.int(1, 3), d = r.pick([4, 5]), k = r.int(2, 4); return num(`${fx(nn, d)} = ?/${d * k}. What number replaces the ?`, nn * k, `${nn} * ${k}`, "Multiply top and bottom by the same number.", [`${d} × ${k} = ${d * k}, so multiply the top by ${k} too.`, `${nn} × ${k} = ${nn * k}.`]); },
    (r) => { const d = r.pick([7, 9, 10, 11]), a = r.int(1, 4), b = r.int(1, 4); return num(`Work out ${fx(a, d)} + ${fx(b, d)}. Give the answer as a fraction.`, `${a + b}/${d}`, `Fraction(${a},${d}) + Fraction(${b},${d})`, "Same denominator: add the numerators only.", [`${a} + ${b} = ${a + b}.`, `The answer is ${fx(a + b, d)}.`]); },
  ],
  t09: [
    (r) => { const n = r.int(11, 99); return num(`${n} ÷ 100 = ___`, (n / 100).toString(), `${n} / 100`, "Each digit moves two places to the right.", [`${n} ÷ 100 = ${n / 100}.`]); },
    (r) => { const a = r.int(1, 8), v = [0, 1, 2, 3].map(() => `${a}.${r.int(1, 9)}${r.int(1, 9)}`); if (new Set(v).size < 4) return null; const m = Math.max(...v.map(Number)); if (v.filter((x) => Number(x) === m).length > 1) return null; return choice(r, `Which of these decimals is the greatest?`, m.toFixed(2), v.map(Number).filter((x) => x !== m).map((x) => x.toFixed(2)), "Compare the tenths first, then the hundredths.", [`All start with ${a} whole${a > 1 ? "s" : ""}, so compare the tenths and then the hundredths.`, `The greatest is ${m.toFixed(2)}.`]); },
    (r) => { const w = r.int(2, 9), t = r.int(0, 9); return num(`Round ${w}.${t} to the nearest whole number.`, t >= 5 ? w + 1 : w, `round(${w}.${t} + 1e-9)`, "Look at the tenths digit.", [`The tenths digit is ${t}.`, `${t >= 5 ? "5 or more, so round up" : "Less than 5, so round down"}: ${t >= 5 ? w + 1 : w}.`]); },
  ],
  t10: [
    (r) => { const k = r.int(2, 9), m = r.int(1, 9) * 50; return num(`Change ${k} km ${m} m into metres.`, k * 1000 + m, `${k} * 1000 + ${m}`, "1 km = 1,000 m.", [`${k} km = ${c(k * 1000)} m.`, `${c(k * 1000)} + ${m} = ${c(k * 1000 + m)} m.`]); },
    (r) => { const h = r.int(13, 22), m = r.pick([5, 10, 15, 25, 35, 40, 45, 50]); return word(`Write ${h}:${String(m).padStart(2, "0")} as a 12-hour time with pm.`, [`${h - 12}:${String(m).padStart(2, "0")} pm`, `${h - 12}:${String(m).padStart(2, "0")}pm`, `${h - 12}.${String(m).padStart(2, "0")} pm`, `${h - 12}:${String(m).padStart(2, "0")} p.m.`], "Take away 12 hours.", [`${h} − 12 = ${h - 12}.`, `${h}:${String(m).padStart(2, "0")} is ${h - 12}:${String(m).padStart(2, "0")} pm.`]); },
    (r) => { const m = r.int(2, 9), s = r.pick([10, 20, 30, 40, 45]); return num(`A video lasts ${m} minutes ${s} seconds. How many seconds is that?`, m * 60 + s, `${m} * 60 + ${s}`, "1 minute = 60 seconds.", [`${m} × 60 = ${m * 60}.`, `${m * 60} + ${s} = ${m * 60 + s} seconds.`]); },
  ],
  t11: [
    (r) => { const l = r.int(6, 19), w = r.int(3, l - 1); return num(`A rectangular field is ${l} m long and ${w} m wide. How far is it all the way round (in metres)?`, 2 * (l + w), `2 * (${l} + ${w})`, "Add all four sides.", [`${l} + ${w} + ${l} + ${w} = ${2 * (l + w)}.`]); },
    (r) => { const l = r.int(4, 9), w = r.int(2, l - 1); return num(`A rectangle is ${l} squares long and ${w} squares wide. Each square is 1 cm². What is its area in cm²?`, l * w, `${l} * ${w}`, "Count the squares in each row, then in all the rows.", [`${w} rows of ${l} squares.`, `${l} × ${w} = ${l * w} cm².`]); },
  ],
  t12: [
    (r) => { const [shape, n] = r.pick([["a rectangle that is not a square", 2], ["a square", 4], ["an equilateral triangle", 3], ["an isosceles triangle", 1]]); return num(`How many lines of symmetry does ${shape} have?`, n, `${n}`, "Imagine folding it so the two halves match.", [`${shape[0].toUpperCase() + shape.slice(1)} has ${n} line${n > 1 ? "s" : ""} of symmetry.`]); },
    (r) => { const [d, a] = r.pick([["a quadrilateral with 4 equal sides and 4 right angles", "square"], ["a triangle with 3 equal sides", "equilateral triangle"], ["a quadrilateral with only one pair of parallel sides", "trapezium"], ["a triangle with no equal sides", "scalene triangle"]]); return choice(r, `Which shape is ${d}?`, a, ["square", "equilateral triangle", "trapezium", "scalene triangle", "rhombus", "kite"].filter((x) => x !== a).slice(0, 3), "Use the properties in the table of shapes.", [`${d[0].toUpperCase() + d.slice(1)} is a ${a}.`]); },
  ],
  t13: [
    (r) => { const x = r.int(1, 8), y = r.int(1, 8), dx = r.int(1, 4), dy = r.int(1, 4); return word(`The point (${x}, ${y}) is moved ${dx} squares right and ${dy} squares up. What are its new coordinates?`, [`(${x + dx}, ${y + dy})`, `(${x + dx},${y + dy})`, `${x + dx}, ${y + dy}`, `${x + dx},${y + dy}`], "Right changes the first number. Up changes the second number.", [`x: ${x} + ${dx} = ${x + dx}.`, `y: ${y} + ${dy} = ${y + dy}.`, `The new point is (${x + dx}, ${y + dy}).`]); },
    (r) => { const x = r.int(1, 5), y = r.int(1, 5), w = r.int(2, 5), h = r.int(2, 4); return word(`Three corners of a rectangle are (${x}, ${y}), (${x + w}, ${y}) and (${x + w}, ${y + h}). What are the coordinates of the fourth corner?`, [`(${x}, ${y + h})`, `(${x},${y + h})`, `${x}, ${y + h}`, `${x},${y + h}`], "Opposite corners share an x or a y number.", [`The fourth corner is above (${x}, ${y}) and left of (${x + w}, ${y + h}).`, `It is (${x}, ${y + h}).`]); },
  ],
};
export const mix = (r, upTo, ...extra) => {
  // pick one template from each of several earlier topics
  const ids = Object.keys(MIX).filter((k) => k < upTo);
  return r.pick(ids.map((k) => r.pick(MIX[k])))(r);
};

/** Build a Round 4 bank: fns run once each (retrying while null), unique stems. */
export function buildR4(topic, fns, seed, used = new Set()) {
  const r = rng(seed);
  const out = [];
  fns.forEach((f, i) => {
    for (let k = 0; k < 600; k++) {
      let q;
      try { q = f(r); } catch (e) { throw new Error(`${topic} template ${i + 1}: ${e.message}`); }
      if (!q) continue;
      const key = String(q.stem).trim().toLowerCase();
      if (used.has(key)) continue;
      used.add(key);
      out.push(q);
      return;
    }
    console.warn(`WARN ${topic} template ${i + 1} could not produce a question`);
  });
  return out;
}
export const M = (upTo) => (r) => mix(r, upTo);

/** Four "mixed earlier topics" slots for topic `upTo`: spread over the earlier topics, most recent one first. */
export const MM = (upTo) => {
  const E = Object.keys(MIX).filter((k) => k < upTo).sort();
  const n = Number(upTo.slice(1));
  const idx = [E.length - 1, Math.floor(E.length * 0.6), Math.floor(E.length * 0.3), (n * 5) % E.length];
  return idx.map((ti, k) => (r) => MIX[E[ti]][(k + ti + n) % MIX[E[ti]].length](r));
};
