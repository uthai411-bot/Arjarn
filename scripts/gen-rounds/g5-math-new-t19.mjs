// t19: dividing a whole number by a unit fraction and a unit fraction by a whole number; fractions as scaling
import { num, word, choice, mc, ch4, nm, two, tbl, sep, dec, nz, R, S, TXT } from "./g5-math-new-lib.mjs";

const barFig = (() => {
  let b = "";
  for (let k = 0; k < 2; k++) for (let c = 0; c < 3; c++) b += `<rect x="${14 + k * 120 + c * 38}" y="14" width="38" height="30" fill="${["#fde8d0", "#d9f2e3", "#e9ddf7"][c]}" stroke="#333" stroke-width="1.5"/>` + TXT(14 + k * 120 + c * 38 + 19, 34, "1/3", 'font-size="11"');
  b += TXT(130, 66, "2 wholes, each cut into thirds: 6 thirds", 'font-size="12"');
  return S(260, 78, b);
})();

export const topic = {
  title: "Dividing with unit fractions",
  goals: [
    "Divide a whole number by a unit fraction by counting how many pieces fit",
    "Divide a unit fraction by a whole number and write the answer as a fraction",
    "Check a division by multiplying, and tell whether a product will be bigger or smaller than the start",
    "Solve word problems about cutting and sharing with unit fractions",
  ],
  standard: "CCSS 5.NF.7 (divide unit fractions by whole numbers and whole numbers by unit fractions) and 5.NF.5 (multiplication as scaling); NC Y6 Maths: divide proper fractions by whole numbers; use the idea of scaling to compare sizes",
  lesson: [
    { type: "text", text: "A unit fraction has 1 on the top, such as [[1/2]], [[1/3]] or [[1/10]]. Dividing BY a unit fraction asks: how many of these pieces fit? For 4 ÷ [[1/3]], ask 'how many thirds are in 4?' Each whole has 3 thirds. So 4 wholes have 4 × 3 = 12 thirds. That means 4 ÷ [[1/3]] = 12. The answer is bigger than 4 because the pieces are small." },
    { type: "figure", svg: barFig, alt: "Two bars, each cut into three equal parts labelled one third, showing that 2 wholes contain 6 thirds." },
    { type: "example", title: "Work out 3 ÷ [[1/4]], and say how many half-metre pieces can be cut from a 5 m rope", steps: ["3 ÷ [[1/4]]: each whole has 4 quarters, and there are 3 wholes.", "3 × 4 = 12, so 3 ÷ [[1/4]] = 12.", "Rope: how many [[1/2]]s are in 5? Each metre has 2 halves, so 5 × 2 = 10 pieces.", "Check by multiplying back: 10 × [[1/2]] = 5. It works."] },
    { type: "terms", terms: [{ term: "unit fraction", meaning: "A fraction with 1 as the numerator, such as [[1/5]]." }, { term: "inverse operation", meaning: "Multiplying and dividing undo each other, so you can check a division by multiplying." }, { term: "scaling", meaning: "Making a quantity bigger or smaller by multiplying it by a number." }, { term: "equal share", meaning: "Each person gets the same amount." }] },
    { type: "text", text: "Now the other way round: a unit fraction divided by a whole number. Imagine [[1/3]] of a pizza shared equally among 4 friends. Cut each third into 4 small pieces. The whole pizza is then cut into 3 × 4 = 12 equal pieces, so each friend gets [[1/12]] of the pizza. In symbols, [[1/3]] ÷ 4 = [[1/12]]. The rule: multiply the denominator by the whole number." },
    { type: "example", title: "Work out [[1/2]] ÷ 3 and [[1/5]] ÷ 2", steps: ["[[1/2]] ÷ 3: multiply the denominator by 3: 2 × 3 = 6. So the answer is [[1/6]].", "[[1/5]] ÷ 2: 5 × 2 = 10. So the answer is [[1/10]].", "Check [[1/6]] × 3: 3 pieces of a sixth make [[3/6]] = [[1/2]]. It works.", "The answers are smaller than the start, because sharing makes smaller pieces."] },
    { type: "text", text: "A fraction can also change the size of something. This is called scaling. If you multiply a number by a fraction less than 1, the answer is smaller than the number. If you multiply by a fraction greater than 1, such as [[5/4]], the answer is bigger. If you multiply by 1 or by a fraction equal to 1, such as [[4/4]], the answer stays the same. You can compare without calculating." },
    { type: "example", title: "Without working out the answers, which of 20 × [[3/4]], 20 × [[5/4]] and 20 × [[4/4]] is biggest? Then check one of them", steps: ["[[3/4]] is less than 1, so 20 × [[3/4]] is less than 20.", "[[4/4]] is equal to 1, so 20 × [[4/4]] = 20.", "[[5/4]] is greater than 1, so 20 × [[5/4]] is more than 20. It is the biggest.", "Check: 20 ÷ 4 = 5 and 5 × 5 = 25. So 20 × [[5/4]] = 25, which is more than 20."] },
    { type: "example", title: "A 3 litre bottle of milk fills cups that each hold [[1/5]] litre. How many cups can be filled? And [[1/2]] kg of rice is shared among 4 people: how much does each get?", steps: ["Cups: 3 ÷ [[1/5]]. There are 5 fifths in each litre, so 3 × 5 = 15 cups.", "Rice: [[1/2]] ÷ 4. Multiply the denominator: 2 × 4 = 8. Each person gets [[1/8]] kg.", "Check the cups: 15 × [[1/5]] = [[15/5]] = 3 litres.", "Check the rice: 4 × [[1/8]] = [[4/8]] = [[1/2]] kg."] },
    { type: "tip", text: "Common mistakes. (1) Thinking division always makes the answer smaller. 4 ÷ [[1/4]] is 16, not 1. (2) Mixing up the two jobs: 4 ÷ [[1/4]] = 16 but [[1/4]] ÷ 4 = [[1/16]]. (3) Writing [[1/3]] ÷ 4 = [[4/3]]. The answer is a share of a third, so it must be smaller than [[1/3]]. (4) Adding the denominators instead of multiplying: [[1/3]] ÷ 4 is [[1/12]], not [[1/7]]." },
    { type: "text", text: "Go further: you can divide by fractions that are not unit fractions. How many [[3/4]]s are in 6? 6 wholes are 24 quarters. Group the quarters in threes: 24 ÷ 3 = 8. So 6 ÷ [[3/4]] = 8. Notice 6 × 4 ÷ 3 = 8. Dividing by [[3/4]] means multiplying by 4 and dividing by 3." },
    { type: "think", text: "Why does 6 ÷ [[1/2]] give a bigger number than 6, while 6 ÷ 2 gives a smaller one? What is different about the pieces?" },
  ],
  practice: [
    num("How many halves are in 3?", 6, "3 * 2", "Each whole has 2 halves.", ["3 × 2 = 6.", "There are 6 halves in 3."]),
    num("4 ÷ [[1/3]] = ___", 12, "4 * 3", "Each whole has 3 thirds.", ["4 × 3 = 12.", "4 ÷ [[1/3]] = 12."]),
    num("5 ÷ [[1/4]] = ___", 20, "5 * 4", "Each whole has 4 quarters.", ["5 × 4 = 20.", "5 ÷ [[1/4]] = 20."]),
    num("A 5 m rope is cut into pieces that are each [[1/2]] m long. How many pieces are there?", 10, "5 * 2", "How many halves are in 5?", ["5 × 2 = 10.", "There are 10 pieces."]),
    num("[[1/2]] ÷ 3 = ___", "1/6", "Fraction(1, 6)", "Cut each half into 3 equal pieces.", ["2 × 3 = 6, so each piece is [[1/6]].", "[[1/2]] ÷ 3 = [[1/6]]."]),
    num("[[1/5]] ÷ 2 = ___", "1/10", "Fraction(1, 10)", "Multiply the denominator by 2.", ["5 × 2 = 10.", "[[1/5]] ÷ 2 = [[1/10]]."]),
    mc("Which calculation is the same as 6 ÷ [[1/8]]?", ["6 × 8", "6 ÷ 8", "6 × [[1/8]]", "8 ÷ 6"], 0, "How many eighths are in 6?", ["There are 8 eighths in each whole.", "6 wholes have 6 × 8 eighths.", "So 6 ÷ [[1/8]] = 6 × 8."]),
    num("Half a pizza is shared equally among 4 friends. What fraction of the whole pizza does each friend get?", "1/8", "Fraction(1, 8)", "[[1/2]] ÷ 4.", ["[[1/2]] ÷ 4: multiply the denominator, 2 × 4 = 8.", "Each friend gets [[1/8]] of the pizza."]),
    num("[[1/3]] ÷ 4 = ___", "1/12", "Fraction(1, 12)", "3 × 4 = 12.", ["Each third is cut into 4 pieces, so the whole is cut into 12.", "[[1/3]] ÷ 4 = [[1/12]]."]),
    mc("Which answer is smaller than 20?", ["20 × [[5/4]]", "20 × [[3/4]]", "20 × [[7/6]]", "20 × [[4/4]]"], 1, "Multiplying by a fraction less than 1 gives a smaller answer.", ["[[3/4]] is less than 1.", "So 20 × [[3/4]] is less than 20.", "The others are 1 or more, so they are not smaller."]),
    num("12 × [[5/4]] = ___", 15, "12 * 5 / 4", "Divide 12 by 4, then multiply by 5.", ["12 ÷ 4 = 3.", "3 × 5 = 15.", "12 × [[5/4]] = 15, which is bigger than 12."]),
    num("A 3 litre bottle of milk fills cups that each hold [[1/5]] litre. How many cups can be filled?", 15, "3 * 5", "How many fifths are in 3?", ["3 × 5 = 15.", "15 cups can be filled."]),
    num("8 ÷ [[1/4]] − 8 × [[1/4]] = ___", 30, "8 * 4 - 8 / 4", "Work out each part separately.", ["8 ÷ [[1/4]] = 32.", "8 × [[1/4]] = 2.", "32 − 2 = 30."]),
    num("How many [[3/4]]s are in 6?", 8, "6 * 4 / 3", "6 wholes are 24 quarters. Group them in threes.", ["6 × 4 = 24 quarters.", "24 ÷ 3 = 8.", "There are 8 lots of [[3/4]] in 6."]),
  ],
  check: [
    num("7 ÷ [[1/6]] = ___", 42, "7 * 6", "How many sixths are in 7?", ["7 × 6 = 42.", "7 ÷ [[1/6]] = 42."]),
    num("[[1/4]] ÷ 3 = ___", "1/12", "Fraction(1, 12)", "Multiply the denominator by 3.", ["4 × 3 = 12.", "[[1/4]] ÷ 3 = [[1/12]]."]),
  ],
  quest: "The Giant Cake Cut",
  story: {
    hook: [
      { who: "Fah", text: "The school bakery has 3 giant cakes. Each slice must be a quarter of a cake.", mood: "curious" },
      { who: "Krit", text: "And after the party there is only one third of a cake left for four helpers.", mood: "curious" },
      { who: "Bit", text: "Bit.exe says: how many slices, and how big is each helper's share?", mood: "suspense" },
    ],
    ending: [
      { who: "Fah", text: "3 cakes ÷ 1/4 = 12 slices.", mood: "excited" },
      { who: "Krit", text: "And 1/3 ÷ 4 = 1/12 of a cake each.", mood: "excited" },
      { who: "Bit", text: "That is the same size as one slice from a cake cut into twelfths. Delicious logic.", mood: "calm" },
      { who: "teacher", text: "You drew the pieces to see how many fit. Great reasoning!", mood: "excited" },
    ],
  },
  facts: ["A tape measure marked in eighths of an inch lets builders find how many 1/8-inch steps fit in any length: that is a division by a unit fraction.", "The word 'fraction' comes from the Latin 'fractus', meaning broken."],
};

const names = ["Mali", "Ton", "Fah", "Krit", "Nok", "Pim", "Ben", "Mia"];
const fr = (n, d) => `[[${n}/${d}]]`;
const things = [["rope", "m", "pieces"], ["ribbon", "m", "strips"], ["milk", "litres", "cups"], ["juice", "litres", "cups"]];
const g = (a, b) => (b ? g(b, a % b) : a);

export const r2 = [
  (r) => { const w = r.int(2, 9), d = r.int(2, 8); return num(`${w} ÷ ${fr(1, d)} = ___`, w * d, `${w} * ${d}`, `How many pieces of size ${fr(1, d)} are in ${w} wholes?`, [`Each whole has ${d} pieces, so ${w} × ${d} = ${w * d}.`]); },
  (r) => { const w = r.int(2, 9), d = r.pick([2, 3, 4, 5, 6, 8, 10]), v = r.pick([0, 1]); const q = v ? `A jug holds ${w} litres of juice. Each cup holds ${fr(1, d)} litre. How many cups can be filled?` : `A rope is ${w} m long. It is cut into pieces that are each ${fr(1, d)} m long. How many pieces are there?`; return num(q, w * d, `${w} * ${d}`, "How many of the small pieces fit in each whole?", [`${w} × ${d} = ${w * d}.`, `The answer is ${w * d}.`]); },
  (r) => { const d = r.int(2, 8), n = r.int(2, 6); return num(`${fr(1, d)} ÷ ${n} = ___`, `1/${d * n}`, `Fraction(1, ${d * n})`, "Multiply the denominator by the whole number.", [`${d} × ${n} = ${d * n}.`, `${fr(1, d)} ÷ ${n} = ${fr(1, d * n)}.`]); },
  (r) => { const d = r.pick([3, 4, 5, 6, 8]), w = r.int(2, 9); return choice(r, `Which calculation is the same as ${w} ÷ ${fr(1, d)}?`, `${w} × ${d}`, [`${w} ÷ ${d}`, `${w} × ${fr(1, d)}`, `${d} ÷ ${w}`], `How many pieces of size ${fr(1, d)} are in ${w}?`, [`Each whole has ${d} pieces.`, `So ${w} ÷ ${fr(1, d)} = ${w} × ${d}.`]); },
  (r) => { const d = r.int(2, 6), n = r.int(2, 6), who = r.pick(names); return num(`${fr(1, d)} of a cake is shared equally among ${n} children. What fraction of the whole cake does each child get?`, `1/${d * n}`, `Fraction(1, ${d * n})`, `${fr(1, d)} ÷ ${n}.`, [`${d} × ${n} = ${d * n}.`, `Each child gets ${fr(1, d * n)} of the cake.`]); },
  (r) => { const w = r.int(10, 40), p = r.pick([[3, 4], [5, 4], [4, 3], [6, 5], [5, 3], [7, 4], [8, 5], [9, 8]]); const more = p[0] > p[1]; return choice(r, `Without calculating, is ${w} × ${fr(p[0], p[1])} bigger or smaller than ${w}?`, more ? "bigger than " + w : "smaller than " + w, [more ? "smaller than " + w : "bigger than " + w, "equal to " + w, "You cannot tell"], "Is the fraction more or less than 1?", [`${fr(p[0], p[1])} is ${more ? "more" : "less"} than 1.`, `So ${w} × ${fr(p[0], p[1])} is ${more ? "bigger" : "smaller"} than ${w}.`]); },
  (r) => { const d = r.pick([4, 5, 8]), n = r.int(5, 9), k = r.int(2, 9) * d; return num(`${k} × ${fr(n, d)} = ___`, R((k * n) / d), `${k} * ${n} / ${d}`, `Divide ${k} by ${d}, then multiply by ${n}.`, [`${k} ÷ ${d} = ${k / d}.`, `${k / d} × ${n} = ${R((k * n) / d)}.`]); },
  (r) => { const d = r.pick([2, 3, 4, 5, 6]), w = r.int(2, 7); const x = w * d; return num(`${w} ÷ (1 over ?) = ${x}. What number replaces ?`, d, `${d}`, `${w} × ? = ${x}.`, [`${w} × ${d} = ${x}.`, `The missing number is ${d}.`]); },
  (r) => { const d = r.int(2, 6), n = r.int(2, 6); return num(`How many ${fr(1, d)}s are in ${n}?`, n * d, `${n} * ${d}`, `Each whole has ${d} pieces.`, [`${n} × ${d} = ${n * d}.`]); },
];

export const r3 = [
  (r) => { const w = r.int(5, 15), d = r.pick([3, 4, 5, 6, 8, 10]), used = r.int(2, 5); const who = r.pick(names); return num(`${who} has ${w} litres of juice. Each cup holds ${fr(1, d)} litre. ${who} pours all the juice into cups and then drinks ${used * d} cups. How many cups of juice are left?`, w * d - used * d, `${w} * ${d} - ${used * d}`, "Find all the cups first.", [`${w} ÷ ${fr(1, d)} = ${w * d} cups.`, `${w * d} − ${used * d} = ${w * d - used * d}.`]); },
  (r) => { const d = r.int(2, 5), n = r.int(2, 5), m = r.int(2, 4); return num(`${fr(1, d)} ÷ ${n} ÷ ${m} = ___`, `1/${d * n * m}`, `Fraction(1, ${d * n * m})`, "Do one division at a time.", [`${fr(1, d)} ÷ ${n} = ${fr(1, d * n)}.`, `${fr(1, d * n)} ÷ ${m} = ${fr(1, d * n * m)}.`]); },
  (r) => { const a = r.pick([2, 3]), b = r.int(a + 1, 6); if (g(a, b) !== 1) return null; const w = a * r.int(2, 6); return num(`How many ${fr(a, b)}s are in ${w}?`, R((w * b) / a), `${w} * ${b} / ${a}`, `Change ${w} wholes into ${b === 4 ? "quarters" : "pieces of size " + fr(1, b)}, then group them in ${a}s.`, [`${w} wholes = ${w * b} pieces of size ${fr(1, b)}.`, `${w * b} ÷ ${a} = ${R((w * b) / a)}.`]); },
  (r) => { const [x] = two(r), d = r.pick([2, 3, 4, 5]), w = d * r.int(1, 4); return num(`${x} says ${w} ÷ ${fr(1, d)} = ${R(w / d)}. What is the correct answer?`, w * d, `${w} * ${d}`, "Dividing by a unit fraction gives MORE pieces.", [`There are ${d} pieces in each whole.`, `${w} × ${d} = ${w * d}.`]); },
  (r) => { const who = r.pick(names), m = r.int(4, 12) * 20, p = r.pick([[5, 4], [3, 2], [7, 4], [4, 5], [3, 4], [5, 8]]); const ans = (m * p[0]) / p[1]; if (!Number.isInteger(ans)) return null; return num(`${who} has ฿${m}. A friend has ${fr(p[0], p[1])} as much money as ${who}. How much does the friend have, in baht?`, ans, `${m} * ${p[0]} / ${p[1]}`, `Multiply ${m} by the fraction.`, [`${m} ÷ ${p[1]} = ${m / p[1]}.`, `${m / p[1]} × ${p[0]} = ${ans}.`], { unit: "baht" }); },
  (r) => { const d = r.pick([2, 4, 5]), n = r.int(2, 4), w = r.int(2, 9) * n; return num(`A ${w} m ribbon is cut into ${fr(1, d)} m strips. The strips are shared equally among ${n} children. How many strips does each child get?`, (w * d) / n, `${w * d} / ${n}`, "Find the number of strips first.", [`${w} ÷ ${fr(1, d)} = ${w * d} strips.`, `${w * d} ÷ ${n} = ${(w * d) / n}.`]); },
  (r) => { const d = r.int(3, 8), w = r.int(2, 6); return choice(r, `Which is bigger: ${w} ÷ ${fr(1, d)} or ${w} × ${fr(1, d)}?`, `${w} ÷ ${fr(1, d)}`, [`${w} × ${fr(1, d)}`, "They are equal", "You cannot tell"], "Work out how each compares with " + w + ".", [`${w} ÷ ${fr(1, d)} = ${w * d}.`, `${w} × ${fr(1, d)} = ${fr(w, d)}, which is less than ${w}.`, `So ${w} ÷ ${fr(1, d)} is bigger.`]); },
  (r) => { const d = r.int(2, 6), n = r.int(2, 6), w = r.int(2, 5); return num(`${fr(1, d)} of a loaf is shared equally among ${n} children, so each child's share is the same size. How many of these shares make up ${w} whole loaves?`, w * d * n, `${w} * ${d} * ${n}`, "Find the size of one share, then count how many fit in the wholes.", [`One share = ${fr(1, d)} ÷ ${n} = ${fr(1, d * n)}.`, `${w} ÷ ${fr(1, d * n)} = ${w * d * n}.`]); },
  (r) => { const bag = r.int(2, 4), d = r.int(2, 8), w = r.int(2, 6) * bag; const who = r.pick(names); return num(`${who} has ${w} kg of rice and fills bags that each hold ${fr(1, d)} kg. Each box holds ${bag} bags. How many boxes can be filled?`, (w * d) / bag, `${w * d} / ${bag}`, "Count the bags first.", [`${w} ÷ ${fr(1, d)} = ${w * d} bags.`, `${w * d} ÷ ${bag} = ${(w * d) / bag}.`]); },
];

const mixed = [
  (r) => { const a = r.pick([[1, 4, 1, 6], [1, 3, 1, 6], [1, 2, 1, 5], [2, 3, 1, 4]]); const n = a[0] * a[3] + a[2] * a[1], d = a[1] * a[3]; const gg = g(n, d); return num(`${fr(a[0], a[1])} + ${fr(a[2], a[3])} = ___ (simplest form)`, `${n / gg}/${d / gg}`, `Fraction(${a[0]}, ${a[1]}) + Fraction(${a[2]}, ${a[3]})`, "Use a common denominator.", [`${fr(a[0] * a[3], d)} + ${fr(a[2] * a[1], d)} = ${fr(n, d)}.`, `Simplest form: ${fr(n / gg, d / gg)}.`]); },
  (r) => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9); return num(`Work out ${a} × (${b} + ${c}) − ${a}.`, a * (b + c) - a, `${a} * (${b} + ${c}) - ${a}`, "Brackets first.", [`${b} + ${c} = ${b + c}.`, `${a} × ${b + c} = ${a * (b + c)}.`, `${a * (b + c)} − ${a} = ${a * (b + c) - a}.`]); },
  (r) => { const l = r.int(4, 12), w = r.int(2, 9); return num(`A parallelogram has a base of ${l} cm and a perpendicular height of ${w} cm. What is its area, in square centimetres?`, l * w, `${l} * ${w}`, "Area = base × height.", [`${l} × ${w} = ${l * w}.`], { unit: "cm²" }); },
];

export const r4 = [
  (r) => { const w = r.int(3, 12), d = r.int(2, 10); return num(`${w} ÷ ${fr(1, d)} = ___`, w * d, `${w} * ${d}`, "How many small pieces fit?", [`${w} × ${d} = ${w * d}.`]); },
  (r) => { const d = r.int(2, 9), n = r.int(2, 9); return num(`${fr(1, d)} ÷ ${n} = ___`, `1/${d * n}`, `Fraction(1, ${d * n})`, "Multiply the denominator by the whole number.", [`${d} × ${n} = ${d * n}.`, `The answer is ${fr(1, d * n)}.`]); },
  (r) => { const d = r.int(3, 8), n = r.int(2, 6); return ch4(r, `Which is the answer to ${fr(1, d)} ÷ ${n}?`, fr(1, d * n), [fr(n, d), fr(1, d + n), fr(d, n)], "Sharing a fraction makes pieces smaller.", [`${d} × ${n} = ${d * n}.`, `${fr(1, d)} ÷ ${n} = ${fr(1, d * n)}.`]); },
  (r) => { const [x] = two(r), d = r.pick([3, 4, 5]), n = r.int(2, 5); return num(`${x} says ${fr(1, d)} ÷ ${n} = ${fr(n, d)}. What is the correct answer?`, `1/${d * n}`, `Fraction(1, ${d * n})`, "The answer must be smaller than the fraction you started with.", [`${d} × ${n} = ${d * n}.`, `${fr(1, d)} ÷ ${n} = ${fr(1, d * n)}.`]); },
  (r) => { const w = r.int(4, 12), d = r.pick([2, 3, 4, 5, 8]), k = r.int(2, 5); const who = r.pick(names); return num(`${who} has ${w} m of ribbon. ${who} cuts it into ${fr(1, d)} m pieces and gives away ${k * d} pieces. How many pieces are left?`, w * d - k * d, `${w * d} - ${k * d}`, "Count all the pieces first.", [`${w} ÷ ${fr(1, d)} = ${w * d} pieces.`, `${w * d} − ${k * d} = ${w * d - k * d}.`]); },
  (r) => { const d = r.int(2, 8), n = r.int(2, 5); return num(`${fr(1, d)} of a watermelon is shared equally among ${n} friends. Each friend's share is 1 over ? of the whole watermelon. What number replaces ?`, d * n, `${d * n}`, "Multiply the denominator by the number of friends.", [`${d} × ${n} = ${d * n}.`, `Each share is ${fr(1, d * n)}, so ? is ${d * n}.`]); },
  (r) => { const w = r.int(2, 6), a = r.pick([2, 3]), b = r.int(a + 1, 7); if (g(a, b) !== 1) return null; const x = a * w; return num(`How many ${fr(a, b)}s are in ${x}?`, R((x * b) / a), `${x} * ${b} / ${a}`, "Change the whole number into pieces first.", [`${x} wholes = ${x * b} pieces of size ${fr(1, b)}.`, `${x * b} ÷ ${a} = ${R((x * b) / a)}.`]); },
  (r) => { const w = r.int(10, 60), p = r.pick([[3, 4], [5, 4], [2, 3], [5, 6], [7, 8], [9, 8]]); const more = p[0] > p[1]; return ch4(r, `Which statement is true for ${w} × ${fr(p[0], p[1])}?`, more ? `The answer is more than ${w}` : `The answer is less than ${w}`, [more ? `The answer is less than ${w}` : `The answer is more than ${w}`, `The answer is equal to ${w}`, `The answer is ${w * p[1]}`], "Compare the fraction with 1.", [`${fr(p[0], p[1])} is ${more ? "more" : "less"} than 1.`, `So the answer is ${more ? "more" : "less"} than ${w}.`]); },
  (r) => { const d = r.pick([2, 3, 4, 5]), k = r.pick([2, 3, 4]), w = k * r.int(1, 4); return num(`Work out ${w} ÷ ${fr(1, d)} ÷ ${k}.`, (w * d) / k, `${w * d} / ${k}`, "Divide by the unit fraction first, then by the whole number.", [`${w} ÷ ${fr(1, d)} = ${w * d}.`, `${w * d} ÷ ${k} = ${(w * d) / k}.`]); },
  mixed[0], mixed[1], mixed[2],
];
