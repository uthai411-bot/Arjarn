// t20: interpreting expressions without calculating, mental strategies, arithmetic-test fluency
import { num, word, choice, mc, ch4, nm, two, tbl, sep, dec, nz, R } from "./g5-math-new-lib.mjs";

export const topic = {
  title: "Expressions and fast mental maths",
  goals: [
    "Read and write expressions with brackets, and say what they mean without working them out",
    "Compare expressions by size without calculating",
    "Use partitioning, factors, compensation, doubling and halving and percentage tricks to calculate in your head",
    "Work through a mixed arithmetic test accurately and quickly, using estimates and inverse checks",
  ],
  standard: "CCSS 5.OA.1 and 5.OA.2 (use parentheses; write and interpret numerical expressions without evaluating them); NC Y6 Maths: perform mental calculations, including with mixed operations and large numbers; use estimation to check answers; use the order of operations",
  lesson: [
    { type: "text", text: "An expression is a calculation written down but not worked out yet, such as 2 × (8 + 7). You can understand what an expression means without finding its value. Brackets tell you what to do first. The expression 2 × (8 + 7) says: 'add 8 and 7, then multiply the result by 2'. It means twice as much as the sum of 8 and 7. Reading expressions in words is a useful skill, because it helps you spot short cuts." },
    { type: "example", title: "Write each instruction as an expression", steps: ["'Subtract 4 from 15, then divide by 11' is (15 − 4) ÷ 11. The brackets make sure the subtraction happens first.", "'Double the sum of 9 and 6' is 2 × (9 + 6).", "'Add 5 to the product of 3 and 8' is 3 × 8 + 5. No brackets are needed because multiplication comes first anyway.", "Check by saying the expression back in words."] },
    { type: "example", title: "Which is bigger, without calculating: 4 × (126 + 37) or 126 + 37?", steps: ["Both contain (126 + 37). Call that number N.", "The first expression is 4 × N. The second is N.", "4 × N is four times as big as N, so it is bigger.", "Also, (126 + 37) ÷ 4 would be smaller, and (126 + 37) − 10 would be smaller too. We never needed to add 126 and 37."] },
    { type: "terms", terms: [{ term: "expression", meaning: "Numbers and operations written together, with no equals sign, such as 3 × (12 − 7)." }, { term: "evaluate", meaning: "Work out the value of an expression." }, { term: "partitioning", meaning: "Splitting a number into parts that are easier to work with, such as 18 = 10 + 8." }, { term: "compensate", meaning: "Change a number to a friendlier one, then correct the answer by the same amount." }] },
    { type: "text", text: "Now for mental calculation. You do not always need a written method. Choose the trick that fits the numbers. PARTITION and use the distributive idea: 18 × 7 = 10 × 7 + 8 × 7 = 70 + 56 = 126. COMPENSATE: 99 × 6 = 100 × 6 − 6 = 594. USE FACTORS: 35 × 12 = 35 × 4 × 3 = 140 × 3 = 420. DOUBLE AND HALVE: 15 × 18 = 30 × 9 = 270. PERCENTAGES: find 10% by dividing by 10, 5% is half of that, and add them up for other percentages." },
    { type: "table", table: { header: ["Trick", "Use it when", "Example"], rows: [["Partition", "one number is 11 to 19", "13 × 6 = 60 + 18 = 78"], ["Compensate", "a number is just below or above a round number", "99 × 4 = 400 − 4 = 396"], ["Factors", "one number splits into small factors", "45 × 12 = 45 × 3 × 4 = 540"], ["Double and halve", "one number is even, the other is easy to double", "25 × 36 = 50 × 18 = 100 × 9 = 900"], ["Percentage parts", "5%, 15%, 35%", "15% of 240 = 24 + 12 = 36"]], caption: "A toolkit for mental maths." } },
    { type: "example", title: "Work out 15% of 240, and 35 × 12", steps: ["10% of 240 = 24.", "5% of 240 is half of 24, which is 12.", "15% = 10% + 5% = 24 + 12 = 36.", "35 × 12 = 35 × 4 × 3 = 140 × 3 = 420."] },
    { type: "text", text: "Arithmetic tests mix all four operations, so the order of operations matters: brackets first, then powers, then multiplication and division from left to right, then addition and subtraction from left to right. A few habits help in a timed test: read the signs carefully, estimate before you calculate, write the key step down, and check with the inverse operation (undo what you did) if time allows. If a question is slow, move on and come back." },
    { type: "example", title: "Work out 3 + 4 × (12 − 7)² ÷ 10", steps: ["Brackets: 12 − 7 = 5.", "Powers: 5² = 25.", "Multiply and divide from the left: 4 × 25 = 100, then 100 ÷ 10 = 10.", "Add: 3 + 10 = 13.", "Estimate check: 4 × 25 ÷ 10 is about 10, and adding 3 gives about 13."] },
    { type: "tip", text: "Common mistakes. (1) Ignoring brackets: 2 × (8 + 7) is 30, not 23. (2) Working left to right without the rules: 3 + 4 × 5 is 23, not 35. (3) Using a trick that does not fit: compensating on 47 × 6 is harder than partitioning. (4) Forgetting to correct after compensating: 99 × 6 is 594, not 600. Always ask 'did I add or take away the right amount at the end?'" },
    { type: "text", text: "Go further: you can use what an expression means to avoid long work. If 45 + 27 = 72, then 9 × (45 + 27) is 9 × 72 = 648. Also, 9 × (45 + 27) is 8 more lots of 72 than 45 + 27 itself, so it is 8 × 72 = 576 bigger. Thinking about structure is faster than calculating from scratch." },
    { type: "think", text: "Mali says 'I do not need to calculate 12 × (35 + 9) to know it is 12 times as big as 35 + 9.' Is she right? How can that idea help you check an answer?" },
  ],
  practice: [
    mc("Which expression matches 'add 8 and 7, then multiply by 2'?", ["2 × (8 + 7)", "2 × 8 + 7", "8 + 7 × 2", "(8 × 7) + 2"], 0, "The adding must happen first, so it needs brackets.", ["'Add 8 and 7' is (8 + 7).", "Then multiply by 2: 2 × (8 + 7)."]),
    mc("Which expression matches 'subtract 4 from 15, then divide by 11'?", ["15 − 4 ÷ 11", "(15 − 4) ÷ 11", "11 ÷ (15 − 4)", "(4 − 15) ÷ 11"], 1, "The subtraction happens first.", ["'Subtract 4 from 15' is 15 − 4.", "Put it in brackets and divide by 11: (15 − 4) ÷ 11."]),
    num("2 × (8 + 7) = ___", 30, "2 * (8 + 7)", "Brackets first.", ["8 + 7 = 15.", "2 × 15 = 30."]),
    mc("Without calculating, which is bigger than 126 + 37?", ["4 × (126 + 37)", "(126 + 37) ÷ 4", "(126 + 37) − 10", "(126 + 37) × 1"], 0, "Which one makes the sum 4 times as big?", ["4 × (126 + 37) is four lots of the sum.", "The other three are smaller than or equal to 126 + 37.", "So 4 × (126 + 37) is the bigger one."]),
    num("Use partitioning: 18 × 7 = ___", 126, "18 * 7", "18 = 10 + 8.", ["10 × 7 = 70 and 8 × 7 = 56.", "70 + 56 = 126."]),
    num("Use compensation: 99 × 6 = ___", 594, "99 * 6", "99 is 1 less than 100.", ["100 × 6 = 600.", "Take away one lot of 6: 600 − 6 = 594."]),
    num("35 × 12 = ___", 420, "35 * 12", "Split 12 into 4 × 3.", ["35 × 4 = 140.", "140 × 3 = 420."]),
    num("Double and halve: 15 × 18 = ___", 270, "15 * 18", "Double 15 and halve 18.", ["15 × 18 = 30 × 9.", "30 × 9 = 270."]),
    num("Find 15% of 240.", 36, "15 * 240 / 100", "Find 10% and 5%.", ["10% of 240 = 24.", "5% of 240 = 12.", "24 + 12 = 36."]),
    num("Work out 3 + 4 × (12 − 7)² ÷ 10.", 13, "3 + 4 * (12 - 7) ** 2 / 10", "Brackets, then powers, then × and ÷.", ["12 − 7 = 5, and 5² = 25.", "4 × 25 = 100, and 100 ÷ 10 = 10.", "3 + 10 = 13."]),
    num("7 × 4 + 7 × 6 = ___", 70, "7 * 4 + 7 * 6", "7 × 4 + 7 × 6 is 7 × (4 + 6).", ["4 + 6 = 10.", "7 × 10 = 70."]),
    mc("Which pair has equal values, without calculating?", ["6 × 15 and 3 × 30", "6 × 15 and 3 × 15", "6 × 15 and 12 × 30", "6 × 15 and 6 × 30"], 0, "If you halve one number and double the other, the product stays the same.", ["6 × 15: halve 6 to make 3 and double 15 to make 30.", "So 6 × 15 = 3 × 30.", "The other pairs are not equal."]),
    num("4 × 36 × 25 = ___", 3600, "4 * 36 * 25", "4 × 25 = 100.", ["4 × 25 = 100.", "100 × 36 = 3,600."]),
    num("6 × ___ + 6 × 9 = 6 × 20", 11, "20 - 9", "6 × (a + 9) = 6 × 20, so a + 9 = 20.", ["6 × ___ + 6 × 9 = 6 × (___ + 9).", "___ + 9 = 20.", "The missing number is 11."]),
  ],
  check: [
    num("98 × 7 = ___", 686, "98 * 7", "98 is 2 less than 100.", ["100 × 7 = 700.", "2 × 7 = 14, so 700 − 14 = 686."]),
    num("5 × (9 + 3) − 20 = ___", 40, "5 * (9 + 3) - 20", "Brackets, then multiply, then subtract.", ["9 + 3 = 12.", "5 × 12 = 60.", "60 − 20 = 40."]),
  ],
  quest: "The Speed Test Showdown",
  story: {
    hook: [
      { who: "Bit", text: "Calculating... calculating... I need two whole minutes for 99 × 6.", mood: "sad" },
      { who: "Fah", text: "The school maths showdown gives you 60 seconds and no pencil.", mood: "suspense" },
      { who: "Krit", text: "Is there a faster way to do 99 × 6, or 15 × 18, or 15% of 240?", mood: "curious" },
    ],
    ending: [
      { who: "Krit", text: "99 × 6 is 100 × 6 take 6, so 594.", mood: "excited" },
      { who: "Fah", text: "15 × 18 doubles and halves to 30 × 9 = 270. And 15% is 10% plus 5%.", mood: "excited" },
      { who: "Bit", text: "My processor just did a happy dance.", mood: "hype" },
      { who: "teacher", text: "You chose a strategy that fitted each number. That is real mathematical thinking.", mood: "excited" },
    ],
  },
  facts: ["Mental-maths champions can multiply huge numbers in their heads, using the same partitioning ideas you just practised.", "The brackets we use in maths first appeared in print in the 1500s; before that people wrote words to show which part to do first."],
};

const names = ["Mali", "Ton", "Fah", "Krit", "Nok", "Pim", "Ben", "Mia"];
const g = (a, b) => (b ? g(b, a % b) : a);

export const r2 = [
  (r) => { const a = r.int(3, 20), b = r.int(3, 20), k = r.int(2, 9); const kind = r.pick(["sum", "diff"]); if (kind === "diff" && a === b) return null; const hi = Math.max(a, b), lo = Math.min(a, b); return kind === "sum" ? choice(r, `Which expression matches 'add ${a} and ${b}, then multiply by ${k}'?`, `${k} × (${a} + ${b})`, [`${k} × ${a} + ${b}`, `${a} + ${b} × ${k}`, `(${a} × ${b}) + ${k}`], "The adding happens first, so it needs brackets.", [`'Add ${a} and ${b}' is (${a} + ${b}).`, `Multiply by ${k}: ${k} × (${a} + ${b}).`]) : choice(r, `Which expression matches 'subtract ${lo} from ${hi}, then multiply by ${k}'?`, `(${hi} − ${lo}) × ${k}`, [`${hi} − ${lo} × ${k}`, `${lo} − ${hi} × ${k}`, `(${lo} − ${hi}) × ${k}`], "The subtracting happens first.", [`'Subtract ${lo} from ${hi}' is ${hi} − ${lo}.`, `Put brackets round it and multiply by ${k}.`]); },
  (r) => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9); return num(`${a} × (${b} + ${c}) = ___`, a * (b + c), `${a} * (${b} + ${c})`, "Brackets first.", [`${b} + ${c} = ${b + c}.`, `${a} × ${b + c} = ${a * (b + c)}.`]); },
  (r) => { const a = r.int(100, 450), b = r.int(20, 90), k = r.int(3, 9); const bigger = r.pick([true, false]); return bigger ? choice(r, `Without calculating, which is bigger than ${a} + ${b}?`, `${k} × (${a} + ${b})`, [`(${a} + ${b}) ÷ ${k}`, `(${a} + ${b}) − ${k}`, `(${a} + ${b}) ÷ 1`], "Which one makes the sum several times as big?", [`${k} × (${a} + ${b}) is ${k} lots of the sum.`, "The others are smaller than or equal to the sum."]) : choice(r, `Without calculating, which is smaller than ${a} + ${b}?`, `(${a} + ${b}) ÷ ${k}`, [`${k} × (${a} + ${b})`, `(${a} + ${b}) × 1`, `(${a} + ${b}) + ${k}`], "Which one splits the sum into smaller parts?", [`Dividing the sum by ${k} makes it smaller.`, "The others are bigger than or equal to the sum."]); },
  (r) => { const a = r.int(12, 19), b = r.int(3, 9); return num(`Use partitioning: ${a} × ${b} = ___`, a * b, `${a} * ${b}`, `Split ${a} into 10 and ${a - 10}.`, [`10 × ${b} = ${10 * b} and ${a - 10} × ${b} = ${(a - 10) * b}.`, `${10 * b} + ${(a - 10) * b} = ${a * b}.`]); },
  (r) => { const k = r.pick([99, 101, 98, 199, 49, 51]), b = r.int(3, 9); const round = k < 60 ? 50 : k < 150 ? 100 : 200; return num(`Use compensation: ${k} × ${b} = ___`, k * b, `${k} * ${b}`, `${k} is close to ${round}.`, [`${round} × ${b} = ${round * b}.`, `${k} is ${Math.abs(round - k)} ${k < round ? "less" : "more"} than ${round}, so ${k < round ? "subtract" : "add"} ${Math.abs(round - k)} × ${b} = ${Math.abs(round - k) * b}.`, `${round * b} ${k < round ? "−" : "+"} ${Math.abs(round - k) * b} = ${k * b}.`]); },
  (r) => { const a = r.pick([15, 25, 35, 45, 12, 14, 16]), b = r.pick([12, 14, 16, 18]); return num(`${a} × ${b} = ___`, a * b, `${a} * ${b}`, "Split one number into factors, or partition it.", [`${a} × ${b} = ${a * b}.`]); },
  (r) => { const p = r.pick([5, 10, 15, 20, 25, 30, 35]), a = r.int(2, 9) * 40; return num(`Find ${p}% of ${a}.`, (p * a) / 100, `${p} * ${a} / 100`, "Use 10% and 5% as building blocks.", [`10% of ${a} = ${a / 10}.`, `${p}% of ${a} = ${(p * a) / 100}.`]); },
  (r) => { const a = r.int(3, 20), b = r.int(2, 9), c = r.int(2, 9), d = r.int(2, 9); return num(`${a} + ${b} × ${c} − ${d} = ___`, a + b * c - d, `${a} + ${b} * ${c} - ${d}`, "Multiply first.", [`${b} × ${c} = ${b * c}.`, `${a} + ${b * c} = ${a + b * c}, then − ${d} = ${a + b * c - d}.`]); },
  (r) => { const a = r.int(3, 9), b = r.int(2, 9), c = r.int(b + 3, b + 12); return num(`${a} × ___ + ${a} × ${b} = ${a} × ${c}`, c - b, `${c} - ${b}`, `${a} × (___ + ${b}) = ${a} × ${c}.`, [`___ + ${b} = ${c}.`, `The missing number is ${c - b}.`]); },
];

export const r3 = [
  (r) => { const a = r.int(2, 9), b = r.int(3, 9), c = r.int(1, b - 1), d = r.int(2, 3), e = r.pick([2, 4, 5]); const x = a + (4 * (b - c) ** d) / e; if (!Number.isInteger(x)) return null; return num(`${a} + 4 × (${b} − ${c})${d === 2 ? "²" : "³"} ÷ ${e} = ___`, x, `${a} + 4 * (${b} - ${c}) ** ${d} / ${e}`, "Brackets, powers, then × and ÷, then +.", [`${b} − ${c} = ${b - c}, and ${b - c}${d === 2 ? "²" : "³"} = ${(b - c) ** d}.`, `4 × ${(b - c) ** d} = ${4 * (b - c) ** d}, then ÷ ${e} = ${(4 * (b - c) ** d) / e}.`, `${a} + ${(4 * (b - c) ** d) / e} = ${x}.`]); },
  (r) => { const a = r.pick([25, 50, 15, 35, 45]), b = r.pick([12, 14, 16, 18, 24, 36]); return num(`${a} × ${b} = ___ (use a mental trick)`, a * b, `${a} * ${b}`, "Try doubling one number and halving the other, or use factors.", [`${a} × ${b} = ${a * b}.`]); },
  (r) => { const a = r.int(21, 49), b = r.int(21, 49), k = r.int(3, 9); return num(`${a} + ${b} = ${a + b}. Without adding again, work out ${k} × (${a} + ${b}).`, k * (a + b), `${k} * ${a + b}`, "Use the sum you already know.", [`${k} × (${a} + ${b}) = ${k} × ${a + b}.`, `${k} × ${a + b} = ${k * (a + b)}.`]); },
  (r) => { const a = r.int(21, 49), b = r.int(21, 49), k = r.int(3, 9); return num(`${a} + ${b} = ${a + b}. How much bigger is ${k} × (${a} + ${b}) than ${a} + ${b}?`, (k - 1) * (a + b), `${k - 1} * ${a + b}`, `${k} lots of the sum is ${k - 1} lots more than one lot.`, [`${k} × ${a + b} − ${a + b} = ${k - 1} × ${a + b}.`, `${k - 1} × ${a + b} = ${(k - 1) * (a + b)}.`]); },
  (r) => { const [x] = two(r), a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9); return num(`${x} works out ${a} + ${b} × ${c} and gets ${(a + b) * c}. Type the correct answer.`, a + b * c, `${a} + ${b} * ${c}`, "Multiplication comes before addition.", [`${b} × ${c} = ${b * c}.`, `${a} + ${b * c} = ${a + b * c}.`]); },
  (r) => { const p = r.pick([15, 35, 45, 5, 25]), a = r.int(2, 9) * 60; const who = r.pick(names); return num(`A tablet costs ฿${a * 10}. ${who} gets ${p}% off. How much is the discount, in baht?`, (p * a * 10) / 100, `${p} * ${a * 10} / 100`, "Use 10% and 5% as building blocks.", [`10% of ${a * 10} = ${a}.`, `${p}% of ${a * 10} = ${(p * a * 10) / 100}.`], { unit: "baht" }); },
  (r) => { const k = r.pick([99, 98, 101, 102, 999]), b = r.int(12, 46); return num(`${k} × ${b} = ___`, k * b, `${k} * ${b}`, "Use a round number near " + k + ".", [`${k} × ${b} = ${k * b}.`]); },
  (r) => { const a = r.int(3, 9), b = r.int(3, 9), c = r.int(2, 9); return choice(r, `Which expression has the same value as ${a} × ${b} + ${a} × ${c}?`, `${a} × (${b} + ${c})`, [`(${a} + ${b}) × ${c}`, `${a} × ${b} × ${c}`, `${a} + ${b} × ${c}`], "Both products share the factor " + a + ".", [`${a} × ${b} + ${a} × ${c} = ${a} × (${b} + ${c}).`]); },
  (r) => { const n = r.int(2, 9), who = r.pick(names); return num(`${who} buys ${n * 4} boxes. Each box holds 25 pencils. How many pencils is that?`, n * 4 * 25, `${n * 4} * 25`, "4 boxes make 100 pencils.", [`${n * 4} ÷ 4 = ${n}, so there are ${n} lots of 4 boxes.`, `${n} × 100 = ${n * 100}.`]); },
];

const mixed = [
  (r) => { const a = r.int(100, 999), b = r.int(12, 49); return num(`${a} × ${b} = ___`, a * b, `${a} * ${b}`, "Use long multiplication, and estimate first.", [`${a} × ${b} = ${a * b}.`]); },
  (r) => { const q = r.int(120, 480), d = r.int(12, 24); return num(`${q * d} ÷ ${d} = ___`, q, `${q * d} // ${d}`, "Use long division.", [`${q * d} ÷ ${d} = ${q}.`]); },
  (r) => { const a = r.int(11, 49), b = r.int(2, 9); return num(`${(a / 10).toFixed(1)} × ${b} = ___`, R((a * b) / 10), `${a / 10} * ${b}`, "Multiply the digits, then put the decimal point back.", [`${a} × ${b} = ${a * b}.`, `One decimal place: ${R((a * b) / 10)}.`]); },
];

export const r4 = [
  (r) => { const a = r.int(3, 9), b = r.int(2, 9), c = r.int(2, 9); return ch4(r, `Which expression means 'multiply the sum of ${a} and ${b} by ${c}'?`, `${c} × (${a} + ${b})`, [`${c} × ${a} + ${b}`, `${a} + ${b} × ${c}`, `${c} + (${a} × ${b})`], "The sum happens first.", [`'The sum of ${a} and ${b}' is (${a} + ${b}).`, `Multiply it by ${c}.`]); },
  (r) => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9), d = r.int(2, 9); return num(`${a} × (${b} + ${c}) − ${d} × ${a} = ___`, a * (b + c) - d * a, `${a} * (${b} + ${c}) - ${d} * ${a}`, "Brackets and multiplication first.", [`${b} + ${c} = ${b + c}, so ${a} × ${b + c} = ${a * (b + c)}.`, `${d} × ${a} = ${d * a}.`, `${a * (b + c)} − ${d * a} = ${a * (b + c) - d * a}.`]); },
  (r) => { const k = r.pick([99, 98, 101, 999, 49]), b = r.int(12, 38); return num(`Work out ${k} × ${b} in your head.`, k * b, `${k} * ${b}`, "Use a nearby round number.", [`${k} × ${b} = ${k * b}.`]); },
  (r) => { const a = r.pick([25, 50, 15, 45, 35]), b = r.pick([12, 16, 18, 24, 32, 44]); return num(`Work out ${a} × ${b} in your head.`, a * b, `${a} * ${b}`, "Use factors, or double and halve.", [`${a} × ${b} = ${a * b}.`]); },
  (r) => { const p = r.pick([15, 35, 45, 65, 85]), a = r.int(2, 9) * 80; return num(`Find ${p}% of ${a}.`, (p * a) / 100, `${p} * ${a} / 100`, "Build the percentage from 10% and 5%.", [`10% of ${a} = ${a / 10}.`, `${p}% of ${a} = ${(p * a) / 100}.`]); },
  (r) => { const a = r.int(2, 9), b = r.int(3, 7), c = r.int(1, 4), d = r.pick([2, 4, 5]); const x = a * (b + c) ** 2 / d; if (!Number.isInteger(x)) return null; return num(`${a} × (${b} + ${c})² ÷ ${d} = ___`, x, `${a} * (${b} + ${c}) ** 2 / ${d}`, "Brackets, then the power, then × and ÷ from the left.", [`${b} + ${c} = ${b + c}, and ${b + c}² = ${(b + c) ** 2}.`, `${a} × ${(b + c) ** 2} = ${a * (b + c) ** 2}.`, `${a * (b + c) ** 2} ÷ ${d} = ${x}.`]); },
  (r) => { const a = r.int(21, 69), b = r.int(21, 69), k = r.int(4, 9); return num(`${a} + ${b} = ${a + b}. Use this to work out ${k} × (${a} + ${b}) − ${a + b}.`, (k - 1) * (a + b), `${k - 1} * ${a + b}`, `${k} lots of ${a + b} take away one lot.`, [`${k} × ${a + b} − ${a + b} = ${k - 1} × ${a + b}.`, `${k - 1} × ${a + b} = ${(k - 1) * (a + b)}.`]); },
  (r) => { const [x] = two(r), a = r.int(10, 30), b = r.int(2, 9), c = r.int(2, 9); return num(`${x} works out ${a} − ${b} + ${c} and gets ${a - (b + c)}. Type the correct answer.`, a - b + c, `${a} - ${b} + ${c}`, "Work from left to right.", [`${a} − ${b} + ${c} = ${a - b} + ${c} = ${a - b + c}.`, `${x} did the addition first, which is wrong.`]); },
  (r) => { const a = r.int(3, 9), b = r.int(3, 9), c = r.int(2, 9); return ch4(r, `Which has the same value as ${a} × ${b} + ${a} × ${c}?`, `${a} × (${b} + ${c})`, [`(${a} + ${b}) × ${c}`, `${a} × ${b} × ${c}`, `${a} + ${b} × ${c}`], "Both products share a factor.", [`${a} × ${b} + ${a} × ${c} = ${a} × (${b} + ${c}).`]); },
  mixed[0], mixed[1], mixed[2],
];
