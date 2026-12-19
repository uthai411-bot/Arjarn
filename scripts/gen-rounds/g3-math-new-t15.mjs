// t15: Fast times tables and number patterns (MTC style recall, strategies, patterns in the table)
import { num, word, choice, mc, ch4, nm, two, tbl, once } from "./g3-math-new-lib.mjs";

export const topic = {
  title: "Fast times tables and number patterns",
  goals: [
    "Recall multiplication and division facts up to 12 × 12 quickly",
    "Use a trick to find a fact you forget (× 9, × 11, × 12, × 6, × 7)",
    "Spot and explain patterns in the multiplication table, such as odd and even products",
    "Answer a mixed 25-question times-table check in a few seconds each",
  ],
  standard: "NC Y4 Maths: recall multiplication and division facts up to 12 × 12 (the Year 4 Multiplication Tables Check format); CCSS 3.OA.7 fluency and 3.OA.9 patterns in the multiplication table",
  lesson: [
    { type: "text", text: "You already know how multiplication works. Now it is time to make it fast. When you know your times tables without thinking, your brain is free for the hard part of a problem. In England, children in Year 4 take a Multiplication Tables Check. It has 25 questions, and each one lasts only 6 seconds. All the facts are from the tables up to 12 × 12." },
    { type: "text", text: "Fast comes in three steps. First KNOW the facts you are sure of. Next, when a fact will not come, use a TRICK to build it from a fact you do know. Last, TIME yourself: a few minutes every day beats one long session. Be accurate first and fast second." },
    {
      type: "table",
      table: tbl(
        ["Table", "Trick", "Example"],
        [
          ["× 9", "Times 10, then take away the number", "9 × 7 = 70 − 7 = 63"],
          ["× 11", "Times 10, then add the number", "11 × 8 = 80 + 8 = 88"],
          ["× 12", "Times 10, then add times 2", "12 × 7 = 70 + 14 = 84"],
          ["× 6", "Times 5, then add one more group", "6 × 8 = 40 + 8 = 48"],
          ["× 7", "Times 5, then add times 2", "7 × 6 = 30 + 12 = 42"],
        ],
        "Five tricks for the harder tables",
      ),
    },
    { type: "example", title: "Trick for 9 × 7", steps: ["9 is one less than 10.", "10 × 7 = 70.", "Take away one group of 7: 70 − 7 = 63.", "9 × 7 = 63."] },
    { type: "example", title: "Trick for 12 × 8", steps: ["Split 12 into 10 and 2.", "10 × 8 = 80 and 2 × 8 = 16.", "Add the two parts: 80 + 16 = 96.", "12 × 8 = 96."] },
    { type: "example", title: "Trick for 7 × 6", steps: ["Split 7 into 5 and 2.", "5 × 6 = 30 and 2 × 6 = 12.", "30 + 12 = 42.", "7 × 6 = 42."] },
    {
      type: "terms",
      terms: [
        { term: "multiple", meaning: "A number in a times table. 42 is a multiple of 6 and of 7." },
        { term: "product", meaning: "The answer to a multiplication." },
        { term: "square number", meaning: "A number you get by multiplying a number by itself. 7 × 7 = 49, so 49 is a square number." },
        { term: "turn-around fact", meaning: "Multiplying works in either order. 6 × 9 and 9 × 6 are both 54." },
      ],
    },
    { type: "text", text: "The times-table grid is full of patterns, and patterns make facts easier to remember. Look at the 9 times table. The tens digit goes up by one each time and the ones digit goes down by one. The two digits always add up to 9." },
    {
      type: "table",
      table: tbl(
        ["9 ×", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
        [["product", "9", "18", "27", "36", "45", "54", "63", "72", "81", "90"]],
        "Digits of every product add up to 9",
      ),
    },
    { type: "text", text: "More patterns. Every multiple of 5 ends in 0 or 5. Every multiple of 10 ends in 0. Every product in the 2, 4, 6, 8, 10 and 12 tables is even. The square numbers 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144 run down the middle of the grid. And because 3 × 8 = 8 × 3, the grid looks the same on both sides of that middle line. You only need to learn about half of the facts." },
    {
      type: "example",
      title: "Is 7 × 9 odd or even? Can you tell without multiplying?",
      steps: ["An odd number is an even number plus 1. So 7 = 6 + 1.", "7 × 9 = 6 × 9 + 1 × 9.", "6 × 9 is even, because it is made of pairs. 1 × 9 = 9 is odd.", "Even + odd = odd, so 7 × 9 is odd. (Check: 63 is odd.)"],
    },
    { type: "example", title: "Is 72 in the 9 times table?", steps: ["Add the digits: 7 + 2 = 9.", "9 is a multiple of 9, so the pattern says yes.", "Check: 9 × 8 = 72. Yes."] },
    { type: "tip", text: "Common mistakes. (1) 7 × 8 is 56, not 54. Remember the staircase 5, 6, 7, 8: 56 = 7 × 8. (2) Mixing up 6 × 9 = 54 and 7 × 8 = 56. (3) Saying 12 × 12 = 124. Use 10 × 12 = 120 and 2 × 12 = 24, so 12 × 12 = 144. If an answer feels strange, use a trick to check it." },
    { type: "text", text: "Go further: practise like a champion. Ask a grown-up to read you 25 mixed facts, with about 6 seconds for each one. Note the facts you missed. Pick three of those each day, find a trick for each one, and then try again the next day. Within a week the list will shrink." },
    { type: "think", text: "Why is a product always even when one of the numbers you multiply is even? Draw it as an array of dots to help you explain." },
  ],
  practice: [
    num("Work out 6 × 7.", 42, "6 * 7", "Think 5 × 7 plus one more 7.", ["5 × 7 = 35.", "35 + 7 = 42.", "6 × 7 = 42."]),
    num("9 × 8 = ___", 72, "9 * 8", "Use 10 × 8 and take away one 8.", ["10 × 8 = 80.", "80 − 8 = 72.", "9 × 8 = 72."]),
    num("11 × 9 = ___", 99, "11 * 9", "Use 10 × 9 and add one more 9.", ["10 × 9 = 90.", "90 + 9 = 99.", "11 × 9 = 99."]),
    num("12 × 6 = ___", 72, "12 * 6", "Split 12 into 10 and 2.", ["10 × 6 = 60 and 2 × 6 = 12.", "60 + 12 = 72.", "12 × 6 = 72."]),
    num("8 × 8 = ___", 64, "8 * 8", "Double 4 × 8, which is 32.", ["4 × 8 = 32.", "Double 32 is 64.", "8 × 8 = 64."]),
    num("56 ÷ 7 = ___", 8, "56 // 7", "Think: 7 times what number makes 56?", ["7 × 8 = 56.", "So 56 ÷ 7 = 8."]),
    num("___ × 8 = 96", 12, "96 // 8", "Divide 96 by 8, or use 10 × 8 and 2 × 8.", ["10 × 8 = 80 and 2 × 8 = 16.", "80 + 16 = 96, so the missing number is 12.", "12 × 8 = 96."]),
    mc("Which trick finds 9 × 6?", ["10 × 6, then add 6", "10 × 6, then take away 6", "9 + 6", "5 × 6, then add 9"], 1, "9 is one less than 10.", ["9 is 10 − 1.", "So 9 × 6 = 10 × 6 − 6 = 60 − 6.", "9 × 6 = 54. The trick is 10 × 6, then take away 6."]),
    word("Is the product 7 × 9 odd or even? Type the word.", ["odd"], "Odd × odd gives which kind of number?", ["7 and 9 are both odd.", "An odd number times an odd number is odd.", "7 × 9 = 63, which is odd."]),
    mc("Which number is in the 9 times table?", ["54", "56", "58", "62"], 0, "The digits of a multiple of 9 add up to 9.", ["5 + 4 = 9, so 54 passes the digit test.", "5 + 6 = 11, 5 + 8 = 13 and 6 + 2 = 8 do not.", "9 × 6 = 54, so 54 is in the 9 times table."]),
    num("Count in 9s: 9, 18, 27, 36, ___", 45, "36 + 9", "Add 9 each time. The digits still add to 9.", ["36 + 9 = 45.", "4 + 5 = 9, which fits the pattern.", "The next number is 45."]),
    word("Ton says 7 × 8 = 54. Type the correct answer.", ["56"], "Remember the staircase 5, 6, 7, 8.", ["5 × 8 = 40 and 2 × 8 = 16.", "40 + 16 = 56.", "7 × 8 = 56."]),
    num("Use 5 × 8 = 40 to work out 6 × 8.", 48, "40 + 8", "6 is one more than 5. Add one more group of 8.", ["5 × 8 = 40.", "One more group of 8: 40 + 8 = 48.", "6 × 8 = 48."]),
    mc("Which number is NOT in the 6 times table?", ["54", "48", "40", "66"], 2, "Divide each number by 6, or count in 6s.", ["6 × 9 = 54, 6 × 8 = 48 and 6 × 11 = 66.", "40 ÷ 6 leaves a remainder.", "40 is not in the 6 times table."]),
    num("A box holds 12 eggs. How many eggs are in 7 boxes?", 84, "12 * 7", "Use 10 × 7 and 2 × 7.", ["10 × 7 = 70 and 2 × 7 = 14.", "70 + 14 = 84.", "7 boxes hold 84 eggs."], { unit: "eggs" }),
  ],
  check: [
    num("Work out 9 × 12.", 108, "9 * 12", "Use 10 × 12 and take away one 12.", ["10 × 12 = 120.", "120 − 12 = 108.", "9 × 12 = 108."]),
    mc("Which product is odd?", ["6 × 9", "8 × 7", "7 × 9", "12 × 5"], 2, "An even factor always gives an even product.", ["6 × 9, 8 × 7 and 12 × 5 each have an even number in them, so they are even.", "7 and 9 are both odd, and odd × odd is odd.", "7 × 9 = 63 is the odd product."]),
  ],
  quest: "The Six-Second Door",
  story: {
    hook: [
      { who: "narrator", text: "Hoot's old map had a twin! A bonus map shows Treasure Isle II.", mood: "excited" },
      { who: "Nok", text: "The first door has a counter. 25 questions, only 6 seconds each!", mood: "suspense" },
      { who: "Win", text: "I always get stuck on 8 × 11. I can't wait 6 seconds.", mood: "sad" },
      { who: "Hoot", text: "Is there a way to be quick that isn't just luck?", mood: "curious" },
    ],
    ending: [
      { who: "Win", text: "10 × 8 is 80. Add one more 8. Easy!", mood: "excited" },
      { who: "Nok", text: "For nines I take one group away from ten groups.", mood: "calm" },
      { who: "narrator", text: "Click! The door swings open before the counter reaches 6.", mood: "hype" },
      { who: "teacher", text: "You used tricks and patterns, not just memory. That is how fast learners do it!", mood: "excited" },
    ],
  },
  facts: ["In England, children in Year 4 take a times tables check: 25 questions, and 6 seconds for each one.", "12 × 12 = 144 is called a gross, which is a dozen dozens. Shops once counted pencils and buttons by the gross."],
};

const pf = (r, lo = 3, hi = 12) => {
  const a = r.int(lo, hi), b = r.int(lo, hi);
  return [a, b, a * b];
};
const hardPair = (r) => {
  const a = r.pick([6, 7, 8, 9, 11, 12]), b = r.int(3, 12);
  return [a, b, a * b];
};

export const r2 = [
  (r) => { const [a, b, p] = pf(r, 3, 10); return num(`${a} × ${b} = ___`, p, `${a} * ${b}`, "Use a trick if the fact will not come.", [`${a} × ${b} = ${p}.`]); },
  (r) => { const [a, b, p] = hardPair(r); return num(`${a} × ${b} = ___`, p, `${a} * ${b}`, "Split one number into 10 and a small part.", [`${a} × ${b} = ${p}.`]); },
  (r) => { const b = r.int(3, 12); return num(`Use 10 × ${b} = ${10 * b} to work out 9 × ${b}.`, 9 * b, `9 * ${b}`, "9 is one less than 10.", [`10 × ${b} = ${10 * b}.`, `Take away one ${b}: ${10 * b} − ${b} = ${9 * b}.`, `9 × ${b} = ${9 * b}.`]); },
  (r) => { const b = r.int(3, 12); return num(`Work out 12 × ${b}. Use 10 × ${b} = ${10 * b} and 2 × ${b} = ${2 * b}.`, 12 * b, `12 * ${b}`, "Add the two parts.", [`${10 * b} + ${2 * b} = ${12 * b}.`, `12 × ${b} = ${12 * b}.`]); },
  (r) => { const b = r.int(3, 12); return num(`11 × ${b} = ___`, 11 * b, `11 * ${b}`, "Use 10 × the number, then add one more group.", [`10 × ${b} = ${10 * b}.`, `${10 * b} + ${b} = ${11 * b}.`, `11 × ${b} = ${11 * b}.`]); },
  (r) => { const [a, b, p] = hardPair(r); return num(`${p} ÷ ${a} = ___`, b, `${p} // ${a}`, `Think: ${a} times what number makes ${p}?`, [`${a} × ${b} = ${p}.`, `${p} ÷ ${a} = ${b}.`]); },
  (r) => { const [a, b, p] = hardPair(r); return num(`___ × ${a} = ${p}`, b, `${p} // ${a}`, "Use the fact family and divide.", [`${p} ÷ ${a} = ${b}.`, `The missing number is ${b}.`]); },
  (r) => { const n = r.int(3, 12); return num(`${n} × ${n} = ___`, n * n, `${n} * ${n}`, "A number times itself is a square number.", [`${n} × ${n} = ${n * n}.`, `${n * n} is a square number.`]); },
  (r) => { const a = r.pick([6, 7, 8, 9, 11, 12]), s = a * r.int(1, 3); return num(`Count in ${a}s: ${s}, ${s + a}, ${s + 2 * a}, ___`, s + 3 * a, `${s} + 3 * ${a}`, `Add ${a} each time.`, [`${s + 2 * a} + ${a} = ${s + 3 * a}.`, `The next number is ${s + 3 * a}.`]); },
  (r) => { const [a, b, p] = hardPair(r); return num(`${a} × ${b} = ${p}. What is ${b} × ${a}?`, p, `${b} * ${a}`, "You can multiply in either order.", [`Turn the fact around: ${b} × ${a} = ${a} × ${b}.`, `${b} × ${a} = ${p}.`]); },
  (r) => { const a = r.pick([3, 5, 7, 9, 11]), b = r.pick([2, 4, 6, 8, 12]); const odd = a * b % 2; return word(`Is the product ${a} × ${b} odd or even? Type the word.`, [odd ? "odd" : "even"], "Is one of the numbers even?", [`${b} is even, so the product is even.`, `${a} × ${b} = ${a * b}.`]); },
  (r) => { const a = r.pick([6, 7, 8, 9, 12]), m = a * r.int(4, 11); return choice(r, `Which number is in the ${a} times table?`, m, [m + 1, m - 2, m + 3, m - 1], `Count in ${a}s or divide each number by ${a}.`, [`${m} ÷ ${a} = ${m / a}, with no remainder.`, `So ${m} is in the ${a} times table.`]); },
  (r) => { const [a, b, p] = hardPair(r); const [u, us, v] = r.pick([["box", "boxes", "pens"], ["tray", "trays", "buns"], ["bag", "bags", "mangoes"], ["row", "rows", "chairs"]]); return num(`Each ${u} holds ${a} ${v}. How many ${v} are in ${b} ${us}?`, p, `${a} * ${b}`, "Multiply the two numbers.", [`${b} × ${a} = ${p}.`, `There are ${p} ${v}.`]); },
  (r) => { const a = r.pick([7, 8, 9, 11, 12]), b = r.int(6, 12); return num(`A pack has ${a} stickers. ${nm(r)} buys ${b} packs. How many stickers is that?`, a * b, `${a} * ${b}`, "Groups of stickers: multiply.", [`${b} × ${a} = ${a * b}.`, `That is ${a * b} stickers.`]); },
];

export const r3 = [
  (r) => { const b = r.int(6, 12), a = r.pick([7, 8, 9]); const [x, y] = [a - 1, 1]; return num(`${x} × ${b} = ${x * b}. Use this to work out ${a} × ${b}.`, a * b, `${a} * ${b}`, "Add one more group.", [`${a} is one more than ${x}.`, `${x * b} + ${b} = ${a * b}.`, `${a} × ${b} = ${a * b}.`]); },
  (r) => { const [a, b, p] = hardPair(r); if (b < 6) return null; const bad = p + r.pick([-2, -1, 1, 2, 10, -10]); return num(`${nm(r)} says ${a} × ${b} = ${bad}. What is the correct answer?`, p, `${a} * ${b}`, "Check with a trick.", [`Work out ${a} × ${b} again with a trick.`, `The correct answer is ${p}.`]); },
  (r) => { const a = r.int(6, 9), b = r.int(6, 9), c = r.int(6, 9), d = r.int(6, 9); if (a * b === c * d || a === c || b === d || a === d || b === c) return null; const f = `${a} × ${b}`, s = `${c} × ${d}`; return choice(r, `Which is bigger: ${f} or ${s}?`, a * b > c * d ? f : s, [a * b > c * d ? s : f, "They are equal"], "Work out both products.", [`${f} = ${a * b}.`, `${s} = ${c * d}.`, `${a * b > c * d ? f : s} is bigger.`]); },
  (r) => { const [a, b, c, d] = r.pick([[6, 8, 4, 12], [9, 4, 6, 6], [12, 6, 8, 9], [9, 8, 6, 12], [12, 5, 6, 10], [8, 9, 12, 6], [6, 6, 4, 9], [7, 12, 14, 6]]); return num(`${a} × ${b} = ___ × ${d}`, (a * b) / d, `${a} * ${b} // ${d}`, `Work out ${a} × ${b} first.`, [`${a} × ${b} = ${a * b}.`, `${a * b} ÷ ${d} = ${(a * b) / d}.`, `The missing number is ${(a * b) / d}.`]); },
  (r) => { const a = r.pick([6, 7, 8, 9, 12]), b = r.int(4, 12), c = r.int(3, 9); return num(`${a} × ${b} + ${a} × ${c} = ___`, a * b + a * c, `${a} * ${b} + ${a} * ${c}`, "Work out each product, then add.", [`${a} × ${b} = ${a * b}.`, `${a} × ${c} = ${a * c}.`, `${a * b} + ${a * c} = ${a * b + a * c}.`]); },
  (r) => { const w = r.int(5, 12), d = 7; return num(`There are 7 days in a week. How many days are in ${w} weeks?`, w * d, `7 * ${w}`, "Multiply the weeks by 7.", [`${w} × 7 = ${w * d}.`, `${w} weeks have ${w * d} days.`]); },
  (r) => { const a = r.pick([6, 7, 8, 9]), b = r.int(6, 12); const p = a * b; return choice(r, `${p} ÷ ${a} = ${b}. Which multiplication fact is in the same family?`, `${b} × ${a} = ${p}`, [`${a} + ${b} = ${a + b}`, `${p} × ${a} = ${b}`, `${b} × ${a} = ${p + a}`], "A fact family uses the same three numbers.", [`${a}, ${b} and ${p} are the three numbers.`, `${b} × ${a} = ${p}.`]); },
  (r) => { const a = r.pick([4, 6, 8]), k = r.int(6, 12); return num(`Double the product of ${a} and ${k}.`, 2 * a * k, `2 * ${a} * ${k}`, "Multiply first, then double.", [`${a} × ${k} = ${a * k}.`, `Double ${a * k} is ${2 * a * k}.`]); },
  (r) => { const [a, b, c] = r.pick([[3, 4, 12], [2, 6, 12], [3, 8, 24], [4, 6, 24], [4, 9, 36], [6, 6, 36], [3, 12, 36], [6, 8, 48]]); const k = r.int(5, 12); return num(`${nm(r)} knows ${a} × ${b} = ${c}. What is ${c} × ${k}?`, c * k, `${c} * ${k}`, "Multiply the product by the new number.", [`${c} × ${k} = ${c * k}.`]); },
  (r) => { const n = r.int(6, 12); return num(`The square number ${n * n} is ${n} × ___.`, n, `${n}`, "A square number is a number times itself.", [`${n} × ${n} = ${n * n}.`, `The missing number is ${n}.`]); },
  (r) => { const t = r.pick([7, 8, 9, 11, 12]); const m = t * r.int(4, 10); const x = m + r.pick([-1, 1, 2]); return word(`Is ${x} in the ${t} times table? Type yes or no.`, [x % t === 0 ? "yes" : "no"], `Divide ${x} by ${t}.`, [`${x} ÷ ${t} = ${Math.floor(x / t)} r ${x % t}.`, x % t === 0 ? "No remainder, so yes." : "There is a remainder, so no."]); },
  (r) => { const [a, b, p] = hardPair(r); return num(`${a} children each have ${b} marbles. How many marbles do they have altogether?`, p, `${a} * ${b}`, "Equal groups: multiply.", [`${a} × ${b} = ${p}.`, `They have ${p} marbles.`]); },
];

export const r4 = [
  (r) => { const [a, b, p] = hardPair(r); if (b < 6) return null; return num(`${a} × ${b} = ___`, p, `${a} * ${b}`, "Use a trick if you need one.", [`${a} × ${b} = ${p}.`]); },
  (r) => { const [a, b, p] = hardPair(r); if (b < 6) return null; return num(`Work out ${p} ÷ ${a}.`, b, `${p} // ${a}`, `Think of the ${a} times table.`, [`${a} × ${b} = ${p}.`, `${p} ÷ ${a} = ${b}.`]); },
  (r) => { const a = r.pick([7, 8, 9, 12]), b = r.int(6, 12), c = r.int(2, 9); return num(`Work out ${a} × ${b} − ${c}.`, a * b - c, `${a} * ${b} - ${c}`, "Multiply first.", [`${a} × ${b} = ${a * b}.`, `${a * b} − ${c} = ${a * b - c}.`]); },
  (r) => { const [a, b, p] = hardPair(r); if (b < 6) return null; const bad = p + r.pick([-3, -2, 2, 3, 10]); return word(`Mali wrote ${a} × ${b} = ${bad}. Type the correct answer.`, [String(p)], "Check with a trick.", [`${a} × ${b} = ${p}.`]); },
  (r) => { const a = r.pick([6, 7, 8, 9]); const m = a * r.int(5, 11); return ch4(r, `Which number is NOT in the ${a} times table?`, m + 1, [m, m + a, m + 2 * a], `Divide each number by ${a}.`, [`${m}, ${m + a} and ${m + 2 * a} are all multiples of ${a}.`, `${m + 1} ÷ ${a} leaves a remainder of 1.`, `${m + 1} is not in the ${a} times table.`]); },
  once((r) => { const k = r.int(6, 12); return ch4(r, `Why is 9 × ${k} equal to 10 × ${k} − ${k}?`, "9 groups is 10 groups with one group taken away", ["9 is bigger than 10", `9 × ${k} and 10 × ${k} are the same`, "you take 9 away from each group"], "Think about 9 and 10 groups.", ["9 is one less than 10.", "So 9 groups of a number is 10 groups with one group taken away."]); }),
  (r) => { const a = r.pick([6, 7, 8, 9, 12]), b = r.int(3, 6), c = r.int(3, 9); return num(`${nm(r)} buys ${b} boxes of ${a} cakes and ${c} single cakes. How many cakes is that?`, a * b + c, `${a} * ${b} + ${c}`, "Find the cakes in boxes, then add the singles.", [`${b} × ${a} = ${a * b}.`, `${a * b} + ${c} = ${a * b + c}.`]); },
  (r) => { const a = r.int(5, 12), b = r.int(5, 12); const ans = 2 * (a + b); return num(`A rectangle is ${a} cm long and ${b} cm wide. What is its perimeter in cm?`, ans, `2 * (${a} + ${b})`, "Add all four sides.", [`${a} + ${b} + ${a} + ${b} = ${ans}.`, `The perimeter is ${ans} cm.`], { unit: "cm" }); },
  (r) => { const a = r.pick([6, 7, 8, 9]), b = r.int(8, 12); const n = a * b + r.int(1, a - 1); return num(`Work out the remainder when ${n} is divided by ${a}.`, n % a, `${n} % ${a}`, `Find the biggest multiple of ${a} that is not more than ${n}.`, [`${a} × ${b} = ${a * b}.`, `${n} − ${a * b} = ${n - a * b}.`, `The remainder is ${n % a}.`]); },
  (r) => { const x = r.int(1200, 4800), y = r.int(1100, 3900); return num(`Work out ${x.toLocaleString("en-US")} + ${y.toLocaleString("en-US")}.`, x + y, `${x} + ${y}`, "Add in columns, starting with the ones.", [`${x} + ${y} = ${x + y}.`]); },
  (r) => { const a = r.pick([6, 7, 8, 9]), b = r.int(6, 12); const p = a * b; return ch4(r, `Which fact is NOT true?`, `${p} ÷ ${b} = ${a + 1}`, [`${a} × ${b} = ${p}`, `${b} × ${a} = ${p}`, `${p} ÷ ${a} = ${b}`], "Check each fact with the times table.", [`${a} × ${b} = ${p}, ${b} × ${a} = ${p} and ${p} ÷ ${a} = ${b} are true.`, `${p} ÷ ${b} = ${a}, not ${a + 1}.`]); },
  (r) => { const w = r.int(6, 12), d = r.pick([6, 7, 8, 9]); return num(`There are ${d} rows of chairs. Each row has ${w} chairs. How many chairs are there?`, w * d, `${w} * ${d}`, "Rows times chairs in a row.", [`${d} × ${w} = ${w * d}.`, `There are ${w * d} chairs.`]); },
  (r) => { const a = r.pick([6, 7, 8, 9, 12]), k = r.int(3, 6); return num(`${a} × 8 = ${a * 8}. Use this to work out ${a} × ${8 + k}.`, a * (8 + k), `${a} * ${8 + k}`, `Add ${k} more groups of ${a}.`, [`${a} × 8 = ${a * 8}.`, `${k} × ${a} = ${a * k}.`, `${a * 8} + ${a * k} = ${a * (8 + k)}.`]); },
  (r) => { const t = r.pick([6, 7, 8, 9]); return word(`In the ${t} times table, what is the number after ${t * 6}? Type the number.`, [String(t * 7)], `Add ${t}.`, [`${t * 6} + ${t} = ${t * 7}.`]); },
];
