// Round 4 helpers for g4-math: shared mixed-in templates from earlier topics. Never run on import.
import { num, word, choice4 as choice, c, two, nm, rnd, gcd, lcm, fx, mx, mtxt, mstr, fpy, numF, factorsOf, baht, cnt, rom, wN, dig6, sgn } from "./g4-math-lib.mjs";

export const MIX = {
  t01: [
    (r) => { const n = r.int(11, 89) * 10000 + r.int(1, 9) * 1000 + r.int(1, 9) * 100, a = r.pick([1000, 10000]); return num(`A charity raises ${c(n)} baht in a year and ${c(a * 3)} baht more the next year. How many baht is that in total?`, n + a * 3, `${n} + ${a * 3}`, "Add the two amounts.", [`${c(n)} + ${c(a * 3)} = ${c(n + a * 3)}.`], { unit: "baht" }); },
    (r) => { const n = r.int(120000, 880000), u = r.pick([100, 1000, 10000]); return num(`Round ${c(n)} to the nearest ${c(u)}.`, rnd(n, u), `round(${n} / ${u}) * ${u}`, "Look at the digit to the right of the rounding place.", [`${c(n)} rounds to ${c(rnd(n, u))}.`]); },
  ],
  t02: [
    (r) => { const s = r.int(3, 9), d = r.int(s + 2, s + 12); return num(`The temperature is ${s} °C and falls ${d} degrees. What is the new temperature in °C?`, s - d, `${s} - ${d}`, "Count down through zero.", [`${s} − ${d} = ${s - d}.`]); },
    (r) => { const n = r.pick([46, 74, 89, 94, 99, 134, 240, 449, 999]); return word(`Write ${n} in Roman numerals.`, [rom(n), rom(n).toLowerCase()], "Split into hundreds, tens and ones.", [`${n} = ${rom(n)}.`]); },
  ],
  t03: [
    (r) => { const a = r.int(210000, 640000), b = r.int(110000, 280000); return num(`${c(a)} + ${c(b)} = ___`, a + b, `${a} + ${b}`, "Add in columns.", [`${c(a)} + ${c(b)} = ${c(a + b)}.`]); },
    (r) => { const a = r.int(500000, 900000), b = r.int(100000, 450000), d = r.int(10000, 60000); return num(`A factory makes ${c(a)} parts in a year and sells ${c(b)}, then scraps ${c(d)}. How many parts are left?`, a - b - d, `${a} - ${b} - ${d}`, "Take away both amounts.", [`${c(a)} − ${c(b)} = ${c(a - b)}.`, `${c(a - b)} − ${c(d)} = ${c(a - b - d)}.`], { unit: "parts" }); },
  ],
  t04: [
    (r) => { const a = r.pick([12, 18, 24, 30, 36]), b = r.pick([16, 20, 27, 42, 45]); return gcd(a, b) < 2 ? null : num(`What is the biggest common factor of ${a} and ${b}?`, gcd(a, b), `math.gcd(${a}, ${b})`, "List the factors of each number.", [`The biggest number in both lists is ${gcd(a, b)}.`]); },
    (r) => { const a = r.int(3, 9), b = r.int(2, 4); return num(`Work out ${a}² + ${b}³.`, a * a + b ** 3, `${a} ** 2 + ${b} ** 3`, "Square and cube first.", [`${a}² = ${a * a}, ${b}³ = ${b ** 3}.`, `${a * a} + ${b ** 3} = ${a * a + b ** 3}.`]); },
  ],
  t05: [
    (r) => { const a = r.int(120, 899), b = r.int(12, 45); return num(`${a} × ${b} = ___`, a * b, `${a} * ${b}`, "Long multiplication.", [`${a} × ${b % 10} = ${a * (b % 10)}.`, `${a} × ${b - (b % 10)} = ${a * (b - (b % 10))}.`, `Total ${a * b}.`]); },
    (r) => { const [p] = two(r), a = r.int(25, 98), b = r.int(12, 40); return num(`${p} buys ${b} packs of ${a} stickers. How many stickers is that?`, a * b, `${a} * ${b}`, "Multiply.", [`${a} × ${b} = ${a * b}.`], { unit: "stickers" }); },
  ],
  t06: [
    (r) => { const d = r.int(4, 9), q = r.int(150, 990), rem = r.int(1, d - 1), a = d * q + rem; return num(`${c(a)} ÷ ${d}. What is the remainder?`, rem, `${a} % ${d}`, "Short division.", [`${c(a)} ÷ ${d} = ${q} remainder ${rem}.`]); },
    (r) => { const d = r.int(4, 8), n = d * r.int(8, 15) + r.int(1, d - 1); return num(`${n} children go on a trip. Each minibus holds ${d}. How many minibuses are needed?`, Math.ceil(n / d), `-(-${n} // ${d})`, "Round up for the children left over.", [`${n} ÷ ${d} = ${Math.floor(n / d)} remainder ${n % d}.`, `One more bus: ${Math.ceil(n / d)}.`]); },
  ],
  t07: [
    (r) => { const d = r.pick([4, 5, 6, 8]), k = r.int(2, 4), a = r.int(1, d - 1); return num(`${fx(a, d)} = ${fx("n", d * k)}. What is n?`, a * k, `${a * k}`, "Multiply top and bottom by the same number.", [`${a} × ${k} = ${a * k}.`]); },
    (r) => { const d = r.pick([3, 4, 5, 8]), w = r.int(1, 5), n = w * d + r.int(1, d - 1); return num(`Write ${fx(n, d)} as a mixed number.`, mstr(n, d), fpy(n, d), "Divide the top by the bottom.", [`${n} ÷ ${d} = ${w} remainder ${n % d}.`]); },
  ],
  t08: [
    (r) => { const d = r.pick([5, 8, 9, 10]), a = r.int(1, d - 2), b = r.int(1, d - a - 1); return numF(`${fx(a, d)} + ${fx(b, d)} = ___`, a + b, d, "Add the numerators.", [`${a} + ${b} = ${a + b}.`]); },
    (r) => { const d = r.pick([3, 4, 5]), n = r.int(1, d - 1), m = r.int(2, 5); return numF(`${m} × ${fx(n, d)} = ___`, n * m, d, "Multiply the numerator by the whole number.", [`${m} × ${n} = ${n * m}.`]); },
  ],
  t09: [
    (r) => { const v = r.int(11, 99) / 10, k = r.pick([10, 100]); return num(`${v} × ${k} = ___`, Number((v * k).toFixed(3)), `${Number((v * k).toFixed(3))}`, "Move the digits left.", [`${v} × ${k} = ${Number((v * k).toFixed(3))}.`]); },
    (r) => { const km = r.int(2, 9), t = r.int(1, 9); return num(`Change ${km}.${t} km to metres.`, km * 1000 + t * 100, `${km * 1000 + t * 100}`, "1 km = 1,000 m.", [`${km}.${t} × 1,000 = ${km * 1000 + t * 100}.`]); },
  ],
  t10: [
    (r) => { const p = r.pick([10, 20, 25, 50, 75]), a = r.pick([40, 80, 120, 200, 360]); return num(`What is ${p}% of ${a}?`, a * p / 100, `${a} * ${p} / 100`, "Find 10% or 1% first.", [`${p}% of ${a} = ${a * p / 100}.`]); },
    (r) => { const q = r.pick([[1, 5, 20], [2, 5, 40], [4, 5, 80], [1, 4, 25]]); return num(`${fx(q[0], q[1])} = ___ %`, q[2], `${q[2]}`, "Make the denominator 100.", [`${fx(q[0], q[1])} = ${q[2]}%.`]); },
  ],
  t11: [
    (r) => { const l = r.int(8, 20), w = r.int(4, 9); return num(`A rectangle is ${l} cm by ${w} cm. What is its area in cm²?`, l * w, `${l} * ${w}`, "Length × width.", [`${l} × ${w} = ${l * w}.`], { unit: "cm²" }); },
    (r) => { const l = r.int(8, 20), w = r.int(4, 9); return num(`What is the perimeter of a ${l} m by ${w} m rectangle, in m?`, 2 * (l + w), `2 * (${l} + ${w})`, "Add all sides.", [`2 × ${l + w} = ${2 * (l + w)}.`], { unit: "m" }); },
  ],
  t12: [
    (r) => { const a = r.int(30, 150); return num(`Two angles on a straight line: one is ${a}°. What is the other, in degrees?`, 180 - a, `${180 - a}`, "A straight line is 180°.", [`180 − ${a} = ${180 - a}.`]); },
    (r) => { const a = r.int(80, 140), b = r.int(80, 140); return num(`Three angles round a point: ${a}°, ${b}° and one more. Find it, in degrees.`, 360 - a - b, `${360 - a - b}`, "Angles round a point make 360°.", [`${a} + ${b} = ${a + b}.`, `360 − ${a + b} = ${360 - a - b}.`]); },
  ],
  t13: [
    (r) => { const x = r.int(1, 6), y = r.int(1, 6), dx = r.int(1, 4), dy = r.int(1, 4); return num(`The point (${x}, ${y}) moves ${cnt(dx, "square")} right. What is the new x-coordinate?`, x + dx, `${x + dx}`, "Right adds to x.", [`${x} + ${dx} = ${x + dx}.`]); },
  ],
};
export const mixFrom = (r, ids) => r.pick(ids.flatMap((k) => MIX[k]))(r);
