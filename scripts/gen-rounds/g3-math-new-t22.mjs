// t22: Comparing fractions and fractions beyond one whole
import { num, word, choice, mc, ch4, nm, two, tbl, once, fracLineSvg, twoBarsSvg } from "./g3-math-new-lib.mjs";

const FR = (a, b) => `Fraction(${a},${b})`;
const mixed = (n, d) => (n % d === 0 ? String(n / d) : n > d ? `${Math.floor(n / d)} ${n % d}/${d}` : `${n}/${d}`);
const mixedRich = (n, d) => (n > d && n % d ? `[[${Math.floor(n / d)} ${n % d}/${d}]]` : n % d === 0 ? String(n / d) : `[[${n}/${d}]]`);
const f = (a, b) => `[[${a}/${b}]]`;
const D = [2, 3, 4, 5, 6, 8, 10];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

export const topic = {
  title: "Comparing fractions and fractions beyond one whole",
  goals: [
    "Compare fractions with the same denominator or the same numerator, and use 1/2 as a benchmark",
    "Order fractions and write them with the symbols <, > and =",
    "Write a fraction bigger than 1 as an improper fraction or a mixed number, and change between the two",
    "Add and subtract fractions with the same denominator, including answers bigger than 1",
  ],
  standard: "CCSS 3.NF.3d (compare fractions with the same numerator or denominator) and 3.NF.3c (whole numbers as fractions); NC Y4 Maths: add and subtract fractions with the same denominator, including answers greater than one whole",
  lesson: [
    { type: "text", text: "How do you decide which of two fractions is bigger? First, always check that both fractions are of the same whole. Then use one of three simple rules. Rule 1: when the denominators are the same, the pieces are the same size, so the fraction with more pieces (the bigger numerator) is bigger. 5/8 is bigger than 3/8. Rule 2: when the numerators are the same, you have the same NUMBER of pieces, so the fraction with the bigger pieces is bigger. Bigger pieces come from a SMALLER denominator. So 2/3 is bigger than 2/5. Rule 3: use a benchmark such as 1/2. If one fraction is below 1/2 and the other is above it, the answer is clear." },
    { type: "figure", svg: twoBarsSvg(8, 3, 4, 3), alt: "Two equal bars. Bar A is cut into eight equal parts with three shaded. Bar B is cut into four equal parts with three shaded. Bar B has more shaded." },
    { type: "text", text: "The picture compares 3/8 with 3/4. Both have 3 shaded parts. But the quarters in bar B are bigger than the eighths in bar A, so 3/4 is greater than 3/8. We write 3/8 < 3/4, using the symbols < (less than), > (greater than) and = (equal to)." },
    { type: "example", title: "Compare 5/8 and 3/8", steps: ["The denominators are the same: both are eighths.", "Compare the numerators: 5 is more than 3.", "5/8 > 3/8."] },
    { type: "example", title: "Compare 2/3 and 2/5", steps: ["The numerators are the same: both are 2.", "Thirds are bigger pieces than fifths, because 3 is smaller than 5.", "2/3 > 2/5."] },
    { type: "example", title: "Compare 3/8 and 5/6 using 1/2", steps: ["Half of 8 is 4, and 3 is less than 4, so 3/8 < 1/2.", "Half of 6 is 3, and 5 is more than 3, so 5/6 > 1/2.", "So 3/8 < 5/6."] },
    { type: "text", text: "Now think about fractions bigger than one whole. When the numerator is bigger than the denominator, the fraction is more than 1. 4/4 is one whole. 5/4 is one whole and one more quarter. We can write this as an improper fraction, 5/4, or as a mixed number, 1 1/4, which has a whole number and a fraction. Both mean the same amount." },
    { type: "figure", svg: fracLineSvg(4, 2, 5, true), alt: "A number line from 0 to 2 cut into quarters, with marks labelled 1/4 up to 7/4 and an arrow at 5/4, one quarter past 1." },
    { type: "example", title: "Write 7/4 as a mixed number", steps: ["4 quarters make 1 whole.", "7 quarters is 4 quarters and 3 more quarters.", "That is 1 whole and 3/4.", "7/4 = 1 3/4."] },
    { type: "example", title: "Write 2 1/3 as an improper fraction", steps: ["Each whole is 3/3, so 2 wholes is 6/3.", "Add the 1/3: 6/3 + 1/3 = 7/3.", "2 1/3 = 7/3."] },
    { type: "text", text: "To add fractions with the same denominator, add the numerators and keep the denominator. The denominator tells the size of the pieces, and the size does not change when you join pieces. If your answer is more than 1, you can write it as a mixed number." },
    { type: "example", title: "Add 3/5 + 4/5", steps: ["Add the numerators: 3 + 4 = 7. Keep the denominator 5.", "3/5 + 4/5 = 7/5.", "5/5 is one whole, so 7/5 = 1 2/5."] },
    { type: "example", title: "Subtract from a whole: 1 − 3/8", steps: ["Write 1 as eighths: 1 = 8/8.", "8/8 − 3/8 = 5/8.", "1 − 3/8 = 5/8."] },
    {
      type: "terms",
      terms: [
        { term: "improper fraction", meaning: "A fraction whose numerator is bigger than or equal to its denominator, such as 7/4." },
        { term: "mixed number", meaning: "A whole number and a fraction together, such as 1 3/4." },
        { term: "benchmark fraction", meaning: "An easy fraction like 1/2 that you use to judge how big another fraction is." },
        { term: "compare", meaning: "Decide whether one number is less than (<), greater than (>) or equal to (=) another." },
      ],
    },
    { type: "tip", text: "Common mistakes. (1) Thinking a bigger denominator makes a bigger fraction. 1/8 is smaller than 1/4. (2) Adding the denominators: 3/5 + 4/5 is 7/5, NOT 7/10. (3) Writing 7/4 as 1 7/4. Take out the whole parts first: 7/4 = 1 3/4. (4) Comparing fractions of different wholes. Always ask: is it the same whole?" },
    { type: "text", text: "Go further: order 3/4, 1/2 and 5/8 from smallest to largest. Change them all into eighths: 3/4 = 6/8, 1/2 = 4/8, and 5/8 stays. Now they have the same denominator, so compare the numerators: 4, 5, 6. The order is 1/2, 5/8, 3/4." },
    { type: "think", text: "Pia says 3/4 of a small pizza is more than 1/2 of a huge pizza. Could she be right? What must be true for a comparison of fractions to make sense?" },
  ],
  practice: [
    mc("Which sign makes this true? 5/8 ___ 3/8", ["<", ">", "="], 1, "Same denominator: compare the numerators.", ["Both are eighths.", "5 is more than 3.", "5/8 > 3/8."]),
    mc("Which sign makes this true? 2/5 ___ 2/3", ["<", ">", "="], 0, "Same numerator: which pieces are bigger, fifths or thirds?", ["Both have 2 parts.", "Thirds are bigger than fifths.", "2/5 < 2/3."]),
    mc("Which sign makes this true? 1/4 ___ 1/6", ["<", ">", "="], 1, "Which unit fraction is bigger?", ["Quarters are bigger pieces than sixths.", "1/4 > 1/6."]),
    mc("Which of these fractions with numerator 3 is the smallest?", ["3/4", "3/8", "3/5", "3/3"], 1, "Same numerator: the biggest denominator gives the smallest pieces.", ["All have 3 parts.", "Eighths are the smallest pieces.", "3/8 is the smallest."]),
    mc("Which sign makes this true? 5/6 ___ 3/8 (use 1/2 to help)", ["<", ">", "="], 1, "Is each fraction more or less than half?", ["5/6 is more than half, because 5 is more than 3.", "3/8 is less than half, because 3 is less than 4.", "5/6 > 3/8."]),
    num("How many quarters are in 2 wholes?", 8, "2 * 4", "Each whole is 4/4.", ["1 whole = 4 quarters.", "2 × 4 = 8.", "There are 8 quarters in 2 wholes."]),
    num("Write 7/4 as a mixed number.", "1 3/4", FR(7, 4), "How many wholes are in 7 quarters?", ["4 quarters make 1 whole.", "7 − 4 = 3 quarters are left.", "7/4 = 1 3/4."]),
    num("Write 2 1/3 as an improper fraction.", "7/3", FR(7, 3), "Change the wholes into thirds.", ["2 wholes = 6/3.", "6/3 + 1/3 = 7/3.", "2 1/3 = 7/3."]),
    num("[[3/5]] + [[4/5]] = ___", "7/5", FR(7, 5), "Add the numerators. Keep the denominator.", ["3 + 4 = 7.", "The denominator stays 5.", "3/5 + 4/5 = 7/5, which is 1 2/5."]),
    num("[[5/8]] + [[6/8]] = ___", "11/8", FR(11, 8), "Add the numerators.", ["5 + 6 = 11.", "5/8 + 6/8 = 11/8.", "That is 1 3/8."]),
    num("1 − [[3/8]] = ___", "5/8", FR(5, 8), "Write 1 as 8/8 first.", ["1 = 8/8.", "8/8 − 3/8 = 5/8."]),
    mc("Which of these fractions with denominator 6 or 4 is greater than 1?", ["5/6", "6/6", "7/6", "3/4"], 2, "The numerator must be bigger than the denominator.", ["6/6 is exactly 1.", "5/6 and 3/4 are less than 1.", "7/6 is more than 1."]),
    num("Ben says 3/5 + 4/5 = 7/10. What is the correct answer? Write an improper fraction.", "7/5", FR(7, 5), "Do the pieces change size when you join them?", ["The denominator stays 5.", "3 + 4 = 7.", "The correct answer is 7/5."]),
    mc("Which fraction is in the middle when you order 3/4, 1/2 and 5/8?", ["3/4", "1/2", "5/8", "They are all equal"], 2, "Change them all into eighths.", ["3/4 = 6/8, 1/2 = 4/8 and 5/8.", "In order: 4/8, 5/8, 6/8.", "The middle one is 5/8."]),
    num("Fah drinks [[3/4]] l of water in the morning and [[2/4]] l in the afternoon. How many litres does she drink? Write it as a mixed number.", "1 1/4", FR(5, 4), "Add the quarters.", ["3 + 2 = 5 quarters.", "5/4 = 1 1/4.", "She drinks 1 1/4 litres."], { unit: "litres" }),
  ],
  check: [
    mc("Which fraction is greater: 3/5 or 3/8?", ["3/5", "3/8", "They are equal"], 0, "Same numerator: bigger pieces make the bigger fraction.", ["Fifths are bigger than eighths.", "So 3/5 is greater than 3/8."]),
    num("[[2/3]] + [[2/3]] = ___. Write it as a mixed number.", "1 1/3", FR(4, 3), "Add the numerators and keep the denominator.", ["2 + 2 = 4.", "2/3 + 2/3 = 4/3.", "4/3 = 1 1/3."]),
  ],
  quest: "The Pie Stall Showdown",
  story: {
    hook: [
      { who: "narrator", text: "The fair on Treasure Isle II has two stalls selling bean pie.", mood: "excited" },
      { who: "Win", text: "Stall A gives 4/7 of a pie. Stall B gives 4/9 of the same pie.", mood: "curious" },
      { who: "Nok", text: "Nine is bigger than seven. So B gives more, right?", mood: "curious" },
      { who: "Hoot", text: "Hoo! Check the pieces before you choose!", mood: "suspense" },
    ],
    ending: [
      { who: "Nok", text: "Both have 4 pieces. Which pieces are bigger, sevenths or ninths?", mood: "curious" },
      { who: "Win", text: "Sevenths! Fewer cuts mean bigger pieces. So Stall A gives more.", mood: "excited" },
      { who: "narrator", text: "Stall A hands over a warm pie and a tiny key.", mood: "hype" },
      { who: "teacher", text: "You did not trust the bigger number. You checked the size of the pieces. Great thinking!", mood: "excited" },
    ],
  },
  facts: ["The word fraction comes from the Latin word frangere, which means to break.", "In music, a whole note lasts as long as two half notes or four quarter notes."],
};

export const r2 = [
  (r) => { const d = r.pick([5, 6, 8, 10, 12]), a = r.int(1, d - 1); let b = r.int(1, d - 1); if (a === b) b = a === 1 ? 2 : a - 1; const s = a > b ? ">" : "<"; return choice(r, `Which sign makes this true? ${f(a, d)} ___ ${f(b, d)}`, s, ["<", ">", "="].filter((x) => x !== s), "Same denominator: compare the numerators.", [`Both are ${d === 12 ? "twelfths" : `parts of size 1/${d}`}.`, `${a} is ${a > b ? "more" : "less"} than ${b}.`, `${f(a, d)} ${s} ${f(b, d)}.`]); },
  (r) => { const n = r.int(1, 5); const [d1, d2] = r.pick([[3, 5], [4, 6], [5, 8], [2, 3], [4, 8], [3, 4], [6, 10], [5, 10]]); if (n >= d1 || n >= d2) return null; const s = d1 < d2 ? ">" : "<"; return choice(r, `Which sign makes this true? ${f(n, d1)} ___ ${f(n, d2)}`, s, ["<", ">", "="].filter((x) => x !== s), "Same numerator: compare the size of the pieces.", [`Both have ${n} parts.`, `${d1 < d2 ? "Smaller" : "Bigger"} denominators mean ${d1 < d2 ? "bigger" : "smaller"} pieces.`, `${f(n, d1)} ${s} ${f(n, d2)}.`]); },
  (r) => { const d = r.pick([4, 5, 6, 8, 10]), a = r.int(1, d - 1), b = r.int(1, d - 1), c = r.int(1, d - 1); if (new Set([a, b, c]).size < 3) return null; const mx = Math.max(a, b, c); return choice(r, `Which of these fractions with denominator ${d} is the greatest?`, f(mx, d), [a, b, c].filter((x) => x !== mx).map((x) => f(x, d)), "Same denominator: look at the numerators.", [`All are parts of size 1/${d}.`, `The biggest numerator is ${mx}.`, `${f(mx, d)} is the greatest.`]); },
  (r) => { const n = r.int(2, 5), ds = r.shuffle([3, 4, 5, 6, 8, 10].filter((d) => d > n)).slice(0, 3); if (ds.length < 3) return null; const mn = Math.max(...ds); return choice(r, `Which of these fractions with numerator ${n} is the smallest?`, f(n, mn), ds.filter((x) => x !== mn).map((x) => f(n, x)), "Same numerator: the biggest denominator gives the smallest pieces.", [`All have ${n} parts.`, `1/${mn} is the smallest piece.`, `${f(n, mn)} is the smallest.`]); },
  (r) => { const d = r.pick([6, 8, 10, 12]), a = d / 2 + r.int(1, d / 2 - 1), d2 = r.pick([6, 8, 10, 12]), b = r.int(1, d2 / 2 - 1); const s = ">"; return choice(r, `Use 1/2 to help. Which sign makes this true? ${f(a, d)} ___ ${f(b, d2)}`, s, ["<", "="], "Is each fraction more or less than half?", [`${f(a, d)} is more than 1/2 because ${a} is more than ${d / 2}.`, `${f(b, d2)} is less than 1/2 because ${b} is less than ${d2 / 2}.`, `${f(a, d)} > ${f(b, d2)}.`]); },
  (r) => { const w = r.int(2, 5), d = r.pick([2, 3, 4, 5, 6, 8, 10]); return num(`How many ${{ 2: "halves", 3: "thirds", 4: "quarters", 5: "fifths", 6: "sixths", 8: "eighths", 10: "tenths" }[d]} are in ${w} wholes?`, w * d, `${w} * ${d}`, `Each whole is ${d}/${d}.`, [`1 whole = ${d} parts.`, `${w} × ${d} = ${w * d}.`]); },
  (r) => { const d = r.pick([3, 4, 5, 6, 8]), n = d + r.int(1, d - 1) + (r.next() < 0.3 ? d : 0); return num(`Write [[${n}/${d}]] as a mixed number.`, mixed(n, d), FR(n, d), `How many wholes are in ${n} parts of size 1/${d}?`, [`${d} parts make 1 whole.`, `${n} = ${Math.floor(n / d)} × ${d} + ${n % d}.`, `${n}/${d} = ${mixed(n, d)}.`]); },
  (r) => { const d = r.pick([3, 4, 5, 6, 8]), w = r.int(1, 3), k = r.int(1, d - 1); return num(`Write ${mixedRich(w * d + k, d)} as an improper fraction.`, `${w * d + k}/${d}`, FR(w * d + k, d), "Change the wholes into parts first.", [`${w} whole${w > 1 ? "s" : ""} = ${w * d}/${d}.`, `${w * d}/${d} + ${k}/${d} = ${w * d + k}/${d}.`]); },
  (r) => { const d = r.pick([4, 5, 6, 8, 10]), a = r.int(Math.ceil(d / 2), d - 1), b = r.int(d - a + 1, d - 1); return num(`${f(a, d)} + ${f(b, d)} = ___. Write an improper fraction.`, `${a + b}/${d}`, FR(a + b, d), "Add the numerators and keep the denominator.", [`${a} + ${b} = ${a + b}.`, `${f(a, d)} + ${f(b, d)} = ${f(a + b, d)}.`, `That is ${mixed(a + b, d)}.`]); },
  (r) => { const d = r.pick([4, 5, 6, 8, 10]), a = r.int(Math.ceil(d / 2), d - 1), b = r.int(d - a + 1, d - 1); return num(`${f(a, d)} + ${f(b, d)} = ___. Write a mixed number.`, mixed(a + b, d), FR(a + b, d), "Add the numerators, then take out the whole.", [`${a} + ${b} = ${a + b}, so the sum is ${a + b}/${d}.`, `${d}/${d} = 1 whole.`, `${a + b}/${d} = ${mixed(a + b, d)}.`]); },
  (r) => { const d = r.pick([3, 4, 5, 6, 8, 10]), a = r.int(1, d - 1); return num(`1 − ${f(a, d)} = ___`, `${d - a}/${d}`, FR(d - a, d), `Write 1 as ${d}/${d}.`, [`1 = ${d}/${d}.`, `${d}/${d} − ${a}/${d} = ${d - a}/${d}.`]); },
  (r) => { const d = r.pick([3, 4, 5, 6, 8]), n = r.int(d + 1, 2 * d - 1); return choice(r, `Which of these fractions with denominator ${d} is greater than 1?`, f(n, d), [f(d - 1, d), f(d - 2 > 0 ? d - 2 : 1, d), f(d, d + 1)], "A fraction more than 1 has a numerator bigger than its denominator.", [`${n} is bigger than ${d}.`, `${f(n, d)} is more than 1.`]); },
  (r) => { const d = r.pick([4, 5, 6, 8, 10]), n = d + r.int(1, d - 1); return num(`The arrow is on the number line from 0 to 2. What fraction does it point to?`, `${n}/${d}`, FR(n, d), "Count the equal parts from 0.", [`Each whole is cut into ${d} equal parts.`, `The arrow is ${n} parts from 0.`, `The arrow points to ${n}/${d}.`], { figure: fracLineSvg(d, 2, n), figureAlt: `A number line from 0 to 2 with each whole cut into ${d} equal parts and an arrow at mark ${n}.` }); },
  (r) => { const d = r.pick([4, 5, 6, 8]), a = r.int(2, d - 1), b = r.int(2, d - 1), n1 = nm(r); return num(`${n1} walks ${f(a, d)} km to the shop and ${f(b, d)} km to the park. How many km does ${n1} walk? Write an improper fraction.`, `${a + b}/${d}`, FR(a + b, d), "Add the numerators.", [`${a} + ${b} = ${a + b}.`, `${n1} walks ${a + b}/${d} km.`], { unit: "km" }); },
  (r) => { const d = r.pick([3, 4, 5, 6, 8, 10]), a = r.int(1, d - 1), b = r.int(1, d - 1), n1 = nm(r); if (a + b >= d) return null; return num(`${n1} eats ${f(a, d)} of a cake and a friend eats ${f(b, d)} of it. What fraction of the cake is left?`, `${d - a - b}/${d}`, FR(d - a - b, d), "Add what is eaten, then take it from the whole.", [`${a} + ${b} = ${a + b} parts are eaten.`, `${d} − ${a + b} = ${d - a - b}.`, `${d - a - b}/${d} is left.`]); },
];

export const r3 = [
  (r) => { const d = r.pick([8, 12]), s = d === 8 ? [[3, 4], [1, 2], [5, 8], [7, 8], [1, 4]] : [[2, 3], [1, 2], [3, 4], [5, 6], [1, 4]]; const three = r.shuffle(s).slice(0, 3); const order = [...three].sort((x, y) => x[0] / x[1] - y[0] / y[1]); const mid = order[1]; const word_ = d === 8 ? "eighths" : "twelfths"; return choice(r, `Which fraction is in the middle when you order ${three.map(([a, b]) => f(a, b)).join(", ")} from smallest to greatest?`, f(mid[0], mid[1]), [order[0], order[2]].map(([a, b]) => f(a, b)), `Change them all into ${word_}.`, [`In ${word_}: ${three.map(([a, b]) => `${(a * d) / b}/${d}`).join(", ")}.`, `The order is ${order.map(([a, b]) => `${a}/${b}`).join(", ")}.`, `The middle fraction is ${mid[0]}/${mid[1]}.`]); },
  (r) => { const d = r.pick([3, 4, 5, 6, 8]), w = r.int(1, 3), a = r.int(1, d - 1), b = r.int(1, d - 1); if (a === b) return null; const s = a > b ? ">" : "<"; return choice(r, `Which sign makes this true? ${mixedRich(w * d + a, d)} ___ ${mixedRich(w * d + b, d)}`, s, ["<", ">", "="].filter((x) => x !== s), "Same whole number: compare the fraction parts.", [`Both have ${w} whole${w > 1 ? "s" : ""}.`, `Compare ${a}/${d} and ${b}/${d}.`, `The sign is ${s}.`]); },
  (r) => { const d = r.pick([5, 6, 8, 10]), a = r.int(2, d - 1), b = r.int(2, d - 1), c = r.int(2, d - 1); const t = a + b + c; return num(`${f(a, d)} + ${f(b, d)} + ${f(c, d)} = ___. Write the answer as a mixed number.`, mixed(t, d), FR(t, d), "Add all three numerators.", [`${a} + ${b} + ${c} = ${t}.`, `The sum is ${t}/${d}.`, `${t}/${d} = ${mixed(t, d)}.`]); },
  (r) => { const d = r.pick([5, 6, 8, 10]), a = r.int(1, d - 1); return num(`${f(a, d)} + ___ = 1. Write the missing fraction.`, `${d - a}/${d}`, FR(d - a, d), "How many more parts make the whole?", [`1 = ${d}/${d}.`, `${d} − ${a} = ${d - a}.`, `The missing fraction is ${d - a}/${d}.`]); },
  (r) => { const d = r.pick([4, 5, 6, 8]), w = r.int(2, 3), a = r.int(1, d - 1); return num(`${w} − ${f(a, d)} = ___. Write a mixed number.`, mixed((w - 1) * d + (d - a), d), FR((w - 1) * d + (d - a), d), `Take 1 whole and write it as ${d}/${d}.`, [`${w} = ${w - 1} + ${d}/${d}.`, `${d}/${d} − ${a}/${d} = ${d - a}/${d}.`, `${w} − ${a}/${d} = ${mixed((w - 1) * d + (d - a), d)}.`]); },
  (r) => { const d = r.pick([4, 5, 6, 8, 10]), a = r.int(2, d - 1), n1 = nm(r); const t = a + a; return num(`${n1} runs ${f(a, d)} of a lap, then runs ${f(a, d)} of a lap again. How many laps is that in all? Write a mixed number or fraction.`, t >= d ? mixed(t, d) : `${t}/${d}`, FR(t, d), "Double the fraction.", [`${a} + ${a} = ${t}.`, `${t}/${d} laps.`], { unit: "laps" }); },
  (r) => { const d = r.pick([3, 4, 5, 6, 8]), k = r.int(1, d - 1); return word(`Ton says ${f(d + k, d)} is the same as 1 ${f(d + k, d)}. Is he right? Type yes or no.`, ["no"], "A mixed number takes out the whole part first.", [`${d + k}/${d} = 1 ${k}/${d}.`, `Ton wrote the improper fraction again after the 1.`, "So he is not right."]); },
  (r) => { const a = r.pick([[1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]]), n1 = nm(r); const [p, q] = a; const [p2, q2] = r.pick([[1, 2], [1, 2], [1, 2]]); const less = 2 * p < q; return word(`Is ${f(p, q)} more or less than ${f(1, 2)}? Type more or less.`, [less ? "less" : "more"], "Double the numerator and compare it with the denominator.", [`Double ${p} is ${2 * p}.`, `${2 * p} is ${less ? "less" : "more"} than ${q}.`, `${p}/${q} is ${less ? "less" : "more"} than 1/2.`]); },
  (r) => { const d = r.pick([2, 3, 4, 5, 6, 8]), k = r.int(2, 4); return num(`A recipe needs ${f(1, d)} kg of flour for one loaf. How much flour is needed for ${d + k} loaves? Write a mixed number.`, mixed(d + k, d), FR(d + k, d), `You need ${d + k} pieces of size 1/${d}.`, [`${d + k} × 1/${d} = ${d + k}/${d}.`, `${d + k}/${d} = ${mixed(d + k, d)}.`], { unit: "kg" }); },
  (r) => { const d = r.pick([4, 5, 6, 8]), a = r.int(1, d - 1), b = r.int(1, d - 1); if (a === b) return null; const [n1, n2] = two(r); const w = a > b ? n1 : n2; return word(`${n1} eats ${f(a, d)} of a pizza. ${n2} eats ${f(b, d)} of the same pizza. Who eats more? Type ${n1} or ${n2}.`, [w], "Same denominator: compare the numerators.", [`${a} and ${b} are numerators of equal-sized pieces.`, `${a > b ? n1 : n2} ate more.`]); },
];

export const r4 = [
  (r) => { const d = r.pick([5, 6, 8, 10, 12]), a = r.int(1, d - 1); let b = r.int(1, d - 1); if (a === b) return null; const s = a > b ? ">" : "<"; return ch4(r, `Which comparison is correct?`, `${f(a, d)} ${s} ${f(b, d)}`, [`${f(a, d)} ${s === ">" ? "<" : ">"} ${f(b, d)}`, `${f(a, d)} = ${f(b, d)}`, `${f(a, d + 1)} ${s} ${f(b, d)}`].filter((x) => x), "Same denominator: compare the numerators.", [`${a} is ${a > b ? "more" : "less"} than ${b}.`, `${f(a, d)} ${s} ${f(b, d)}.`]); },
  (r) => { const d = r.pick([4, 5, 6, 8, 10]), a = r.int(2, d - 1), b = r.int(2, d - 1); return num(`${f(a, d)} + ${f(b, d)} = ___`, `${a + b}/${d}`, FR(a + b, d), "Add the numerators.", [`${a} + ${b} = ${a + b}.`, `${a + b}/${d}.`]); },
  (r) => { const d = r.pick([4, 5, 6, 8, 10]), n = d + r.int(1, d - 1) + d * r.int(0, 1); return num(`Write ${f(n, d)} as a mixed number.`, mixed(n, d), FR(n, d), "Take out the whole parts.", [`${n} ÷ ${d} = ${Math.floor(n / d)} remainder ${n % d}.`, `${f(n, d)} = ${mixed(n, d)}.`]); },
  (r) => { const d = r.pick([4, 5, 6, 8, 10]), a = r.int(2, d - 1), b = r.int(2, d - 1), bad = a + b; const s = `${a + b}/${d * 2}`; return word(`Mia says ${f(a, d)} + ${f(b, d)} = [[${a + b}/${d * 2}]]. Which part did she get wrong? Type numerator or denominator.`, ["denominator", "the denominator"], "Do the pieces change size when you join them?", [`The denominator stays ${d}.`, `${a} + ${b} = ${a + b}, so the answer is ${a + b}/${d}.`, "Mia added the denominators, so the denominator is wrong."]); },
  (r) => { const d = r.pick([4, 5, 6, 8]), k = r.int(1, d - 1); return ch4(r, `Which is the same as ${f(d + k, d)}?`, `1 ${f(k, d)}`, [`1 ${f(d + k, d)}`, `${f(k, d)}`, `2 ${f(k, d)}`], "Take out one whole.", [`${d}/${d} is 1 whole.`, `${f(d + k, d)} = 1 ${f(k, d)}.`]); },
  (r) => { const d = r.pick([4, 5, 6, 8, 10]), a = r.int(1, d - 1); return num(`1 − ${f(a, d)} = ___`, `${d - a}/${d}`, FR(d - a, d), `Write 1 as ${d}/${d}.`, [`${d}/${d} − ${a}/${d} = ${d - a}/${d}.`]); },
  (r) => { const d = r.pick([4, 5, 8, 10]), k = r.int(1, d - 1), m = r.int(2, 8); return num(`Find ${f(k, d)} of ${d * m}.`, k * m, `${k * m}`, `Find 1/${d} of ${d * m} first.`, [`${d * m} ÷ ${d} = ${m}.`, `${k} × ${m} = ${k * m}.`]); },
  (r) => { const a = r.int(2, 9), b = r.int(3, 9), c = r.int(2, 9); return num(`Work out ${a} × ${b} + ${c}.`, a * b + c, `${a} * ${b} + ${c}`, "Multiply first.", [`${a} × ${b} = ${a * b}.`, `${a * b} + ${c} = ${a * b + c}.`]); },
  (r) => { const d = r.pick([3, 4, 5, 6, 8]), a = r.int(1, d - 1), b = r.int(1, d - 1); if (a === b) return null; const hi = Math.max(a, b), lo = Math.min(a, b); return num(`${f(hi, d)} is how many parts of size ${f(1, d)} more than ${f(lo, d)}?`, hi - lo, `${hi - lo}`, "Subtract the numerators.", [`${hi} − ${lo} = ${hi - lo}.`, `It is ${hi - lo} parts more.`]); },
  (r) => { const n = r.int(1, 5), d1 = r.int(n + 1, 7); let d2 = r.int(n + 1, 9); if (d1 === d2) return null; const big = Math.min(d1, d2); return ch4(r, `Which is greater: ${f(n, d1)} or ${f(n, d2)}?`, f(n, big), [f(n, Math.max(d1, d2)), "They are equal", "You cannot tell"], "Same numerator: which pieces are bigger?", [`Both have ${n} part${n > 1 ? "s" : ""}.`, `The smaller denominator ${big} gives bigger pieces.`, `${f(n, big)} is greater.`]); },
  (r) => { const d = r.pick([4, 5, 6, 8]), a = r.int(2, d - 1), b = r.int(2, d - 1), n1 = nm(r); return num(`${n1} pours ${f(a, d)} l of juice and then ${f(b, d)} l more. How many litres is that? Write a mixed number or fraction.`, a + b >= d ? mixed(a + b, d) : `${a + b}/${d}`, FR(a + b, d), "Add the fractions.", [`${a} + ${b} = ${a + b}.`, `${a + b}/${d} = ${mixed(a + b, d)}.`], { unit: "litres" }); },
];
