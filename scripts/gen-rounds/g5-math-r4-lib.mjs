// Round 4 helpers for g5-math: "mixed earlier topics" templates (exam style, typed answers).
import { num, word, choice4, c, sn, nm, baht, ds, fx, mtxt, numF, lcm, gcd, rnd, ab, ceil, fl } from "./g5-math-lib.mjs";
export { buildR4 } from "./g5-math-lib.mjs";

const prop = (r, d) => { for (;;) { const n = r.int(1, d - 1); if (gcd(n, d) === 1) return n; } };
export const MIX = {
  t00: [
    (r) => { const a = r.int(210000, 480000), b = r.int(120000, 390000); return num(`A stadium sold ${c(a)} tickets in the first month and ${c(b)} in the second month. How many tickets were sold altogether?`, a + b, `${a} + ${b}`, "Add the two months.", [`${c(a)} + ${c(b)} = ${c(a + b)}.`], { unit: "tickets" }); },
    (r) => { const n = r.int(120000, 890000); return num(`Round ${c(n)} to the nearest 10,000.`, rnd(n, 10000), `round(${n} / 10000) * 10000`, "Look at the thousands digit.", [`The thousands digit is ${fl((n % 10000) / 1000)}.`, `${c(n)} rounds to ${c(rnd(n, 10000))}.`]); },
    (r) => { const a = r.int(5, 20), b = r.int(2, 9); return num(`A lift starts at floor ${b} and goes down ${a} floors. Which floor is it on? (Floors below ground are negative.)`, b - a, `${b} - ${a}`, "Count down past zero.", [`${b} − ${a} = ${sn(b - a)}.`]); },
  ],
  t01: [
    (r) => { const a = r.int(1250000, 7450000), b = r.int(100000, 900000); return num(`The population of a city is ${c(rnd(a, 10000))}. ${c(rnd(b, 10000))} people move away. How many people live there now?`, rnd(a, 10000) - rnd(b, 10000), `${rnd(a, 10000)} - ${rnd(b, 10000)}`, "Subtract the people who leave.", [`${c(rnd(a, 10000))} − ${c(rnd(b, 10000))} = ${c(rnd(a, 10000) - rnd(b, 10000))}.`], { unit: "people" }); },
    (r) => { const n = r.int(1200000, 8900000); return num(`Round ${c(n)} to the nearest 100,000.`, rnd(n, 100000), `round(${n} / 100000) * 100000`, "Look at the ten thousands digit.", [`The ten thousands digit is ${fl((n % 100000) / 10000)}.`, `${c(n)} rounds to ${c(rnd(n, 100000))}.`]); },
  ],
  t02: [
    (r) => { const a = r.int(120, 899), b = r.int(21, 79); if (b % 10 === 0) return null; return num(`Work out ${a} × ${b}.`, a * b, `${a} * ${b}`, "Use long multiplication with a placeholder zero.", [`${a} × ${b % 10} = ${a * (b % 10)}.`, `${a} × ${fl(b / 10) * 10} = ${a * fl(b / 10) * 10}.`, `${a * (b % 10)} + ${a * fl(b / 10) * 10} = ${a * b}.`]); },
    (r) => { const n = r.int(24, 85), p = r.int(14, 48); return num(`A shop sells ${n} bags of rice at ${baht(p)} each. How much money does it take?`, n * p, `${n} * ${p}`, "Multiply the number of bags by the price.", [`${n} × ${p} = ${n * p}.`], { unit: "baht" }); },
  ],
  t03: [
    (r) => { const d = r.int(12, 35), q = r.int(25, 99), n = d * q; return num(`Work out ${c(n)} ÷ ${d}.`, q, `${n} // ${d}`, "Use long division.", [`${c(n)} ÷ ${d} = ${q}.`, `Check: ${q} × ${d} = ${c(n)}.`]); },
    (r) => { const k = r.int(12, 28), n = r.int(150, 480); if (n % k === 0) return null; return num(`${n} pupils go on a trip. Each bus holds ${k} pupils. How many buses are needed?`, ceil(n / k), `-(-${n} // ${k})`, "Round up: the leftover pupils need a bus too.", [`${n} ÷ ${k} = ${fl(n / k)} remainder ${n % k}.`, `${fl(n / k) + 1} buses.`], { unit: "buses" }); },
  ],
  t04: [
    (r) => { const a = r.int(5, 40), b = r.int(2, 9), d = r.int(2, 9); return num(`Work out ${a} + ${b} × ${d}.`, a + b * d, `${a} + ${b} * ${d}`, "Multiply before you add.", [`${b} × ${d} = ${b * d}.`, `${a} + ${b * d} = ${a + b * d}.`]); },
    (r) => { const a = r.int(2, 9), b = r.int(8, 20), d = r.int(1, 7); return num(`Work out ${a} × (${b} − ${d}).`, a * (b - d), `${a} * (${b} - ${d})`, "Brackets first.", [`${b} − ${d} = ${b - d}.`, `${a} × ${b - d} = ${a * (b - d)}.`]); },
  ],
  t05: [
    (r) => { const [b, d] = r.pick([[3, 4], [2, 3], [4, 5], [3, 5], [5, 6]]), x = prop(r, b), y = prop(r, d), L = lcm(b, d); return numF(`Work out ${fx(x, b)} + ${fx(y, d)}.`, x * (L / b) + y * (L / d), L, "Find a common denominator first.", [`Common denominator: ${L}.`, `${fx(x * (L / b), L)} + ${fx(y * (L / d), L)} = ${fx(x * (L / b) + y * (L / d), L)}.`, `Simplified: ${mtxt(x * (L / b) + y * (L / d), L)}.`]); },
    (r) => { const k = r.int(2, 9), d = r.pick([5, 7, 8, 9]), n = prop(r, d); return numF(`Write ${fx(n * k, d * k)} in its simplest form.`, n, d, "Divide the top and bottom by the same number.", [`Divide both by ${k}.`, `${fx(n, d)}.`]); },
  ],
  t06: [
    (r) => { const d = r.pick([3, 4, 5, 6, 8]), n = prop(r, d), m = r.int(3, 12); return num(`Find ${fx(n, d)} of ${d * m}.`, n * m, `${d * m} // ${d} * ${n}`, "Divide by the bottom number, then multiply by the top number.", [`${d * m} ÷ ${d} = ${m}.`, `${m} × ${n} = ${n * m}.`]); },
    (r) => { const d1 = r.int(3, 8), d2 = r.int(3, 8), a = prop(r, d1), b = prop(r, d2); return numF(`Work out ${fx(a, d1)} × ${fx(b, d2)}.`, a * b, d1 * d2, "Multiply the tops and the bottoms, then simplify.", [`${a} × ${b} = ${a * b} and ${d1} × ${d2} = ${d1 * d2}.`, `${mtxt(a * b, d1 * d2)}.`]); },
  ],
  t07: [
    (r) => { const p = r.pick([10, 20, 25, 30, 40, 50, 60]), A = r.pick([40, 60, 80, 120, 200, 240, 300]); return num(`Find ${p}% of ${A}.`, (A * p) / 100, `${A} * ${p} / 100`, "Find 10% first.", [`10% of ${A} = ${A / 10}.`, `${p}% of ${A} = ${(A * p) / 100}.`]); },
    (r) => { const a = r.int(2, 9), b = r.int(11, 99), k = r.int(3, 9); if (b % 10 === 0) return null; return num(`Work out ${a}.${b} × ${k}.`, ds(Number(`${a}.${b}`) * k, 2), `${a}.${b} * ${k}`, "Ignore the decimal point, multiply, then put it back.", [`${a}${b} × ${k} = ${Number(`${a}${b}`) * k}.`, `Two decimal places: ${ds(Number(`${a}.${b}`) * k, 2)}.`]); },
  ],
  t08: [
    (r) => { const A = r.int(2, 5), B = r.int(2, 7), k = r.int(3, 12); if (A === B || gcd(A, B) !== 1) return null; return num(`Share ${(A + B) * k} stickers in the ratio ${A} : ${B}. How many stickers are in the larger share?`, Math.max(A, B) * k, `${Math.max(A, B) * k}`, "Add the parts, find one part, then multiply.", [`${A} + ${B} = ${A + B} parts.`, `1 part = ${k}.`, `Larger share: ${Math.max(A, B)} × ${k} = ${Math.max(A, B) * k}.`]); },
    (r) => { const n = r.int(3, 8), p = r.int(4, 15) * 5, m = r.int(n + 2, n + 8); return num(`${n} notebooks cost ${baht(n * p)}. How much do ${m} notebooks cost?`, m * p, `${m * p}`, "Find the cost of one first.", [`One costs ${p} baht.`, `${m} × ${p} = ${m * p}.`], { unit: "baht" }); },
  ],
  t09: [
    (r) => { const a = r.int(2, 9), x = r.int(2, 15), b = r.int(1, 20); return num(`Solve ${a}x + ${b} = ${a * x + b}.`, x, `${x}`, "Undo the + first, then undo the multiplying.", [`${a}x = ${a * x}.`, `x = ${x}.`]); },
    (r) => { const a = r.int(2, 9), b = r.int(1, 9), n = r.pick([8, 10, 12, 15]); return num(`The nth term of a sequence is ${a}n + ${b}. What is the ${n}th term?`, a * n + b, `${a * n + b}`, "Replace n with the term number.", [`${a} × ${n} = ${a * n}.`, `${a * n} + ${b} = ${a * n + b}.`]); },
  ],
  t10: [
    (r) => { const v = r.int(11, 99) / 10; return num(`Convert ${ds(v, 1)} km to metres.`, v * 1000, `${v} * 1000`, "Multiply by 1,000.", [`${ds(v, 1)} × 1,000 = ${ds(v * 1000, 3)}.`], { unit: "m" }); },
    (r) => { const l = r.int(3, 12), w = r.int(2, 9), h = r.int(2, 9); return num(`Find the volume of a cuboid ${l} cm long, ${w} cm wide and ${h} cm high.`, l * w * h, `${l * w * h}`, "Volume = length × width × height.", [`${l} × ${w} × ${h} = ${l * w * h}.`], { unit: "cm³" }); },
  ],
  t11: [
    (r) => { const b = r.int(4, 16), h = r.int(3, 12); if ((b * h) % 2) return null; return num(`A triangle has base ${b} cm and perpendicular height ${h} cm. What is its area?`, (b * h) / 2, `${b * h / 2}`, "Half × base × height.", [`½ × ${b} × ${h} = ${(b * h) / 2}.`], { unit: "cm²" }); },
    (r) => { const b = r.int(5, 15), h = r.int(3, 11); return num(`A parallelogram has base ${b} cm and perpendicular height ${h} cm. What is its area?`, b * h, `${b * h}`, "Base × perpendicular height.", [`${b} × ${h} = ${b * h}.`], { unit: "cm²" }); },
  ],
  t12: [
    (r) => { const a = r.int(30, 100), b = r.int(20, 170 - a); return num(`A triangle has angles of ${a}° and ${b}°. What is the third angle?`, 180 - a - b, `${180 - a - b}`, "Angles in a triangle add up to 180°.", [`180 − ${a} − ${b} = ${180 - a - b}.`], { unit: "°" }); },
    (r) => { const a = r.int(25, 155); return num(`Two angles lie on a straight line. One is ${a}°. What is the other?`, 180 - a, `${180 - a}`, "Angles on a straight line add up to 180°.", [`180 − ${a} = ${180 - a}.`], { unit: "°" }); },
  ],
  t13: [
    (r) => { const x = r.int(-6, 6), y = r.int(-6, 6), dx = r.int(1, 6), dy = r.int(1, 6), u = (n) => `${n} unit${n === 1 ? "" : "s"}`; return word(`The point (${sn(x)}, ${sn(y)}) is moved ${u(dx)} right and ${u(dy)} up. What are its new coordinates?`, [`(${x + dx}, ${y + dy})`, `(${x + dx},${y + dy})`, `${x + dx}, ${y + dy}`, `${x + dx},${y + dy}`, `(${(x + dx + "").replace("-", "−")}, ${(y + dy + "").replace("-", "−")})`, `(${(x + dx + "").replace("-", "−")},${(y + dy + "").replace("-", "−")})`], "Right adds to x, up adds to y.", [`x: ${sn(x)} + ${dx} = ${sn(x + dx)}.`, `y: ${sn(y)} + ${dy} = ${sn(y + dy)}.`]); },
  ],
};
const ORDER = Object.keys(MIX);
/** Four slots of mixed questions from topics before `upTo` (e.g. "t05"); t01 uses the Grade 4 set. */
export const MM = (upTo) => {
  const E = ORDER.filter((k) => k < upTo);
  const n = Number(upTo.slice(1));
  const idx = [E.length - 1, Math.floor(E.length * 0.7), Math.floor(E.length * 0.4), (n * 5) % E.length];
  return idx.map((ti, k) => (r) => MIX[E[ti]][(k + ti + n) % MIX[E[ti]].length](r));
};
