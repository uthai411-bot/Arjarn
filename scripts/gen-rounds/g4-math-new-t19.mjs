// t19: Patterns from a rule (number and shape patterns, function machines)
import { num, word, choice, mc, ch4, nm, two, tbl, once, sep, S, TXT } from "./g4-math-new-lib.mjs";

/** n squares in a row made of matchsticks (shared sides). */
export function sticksSvg(n) {
  const s = 34;
  let d = "";
  for (let i = 0; i <= n; i++) d += `M${12 + i * s} 12v${s}`;
  for (let i = 0; i < n; i++) d += `M${12 + i * s} 12h${s}M${12 + i * s} ${12 + s}h${s}`;
  return S(24 + n * s, 24 + s, `<path d="${d}" stroke="#a65a1e" stroke-width="4" stroke-linecap="round" fill="none"/>`);
}

/** Function machine picture: in -> rule -> out. */
export function machineSvg(rule, inV, outV) {
  return S(300, 80, `<rect x="104" y="14" width="92" height="46" rx="8" fill="#e8f1fb" stroke="#333" stroke-width="2"/>${TXT(150, 42, rule, 'font-weight="bold"')}<path d="M20 37h80M92 31l8 6-8 6" stroke="#333" stroke-width="2" fill="none"/><path d="M200 37h80M272 31l8 6-8 6" stroke="#333" stroke-width="2" fill="none"/>${TXT(40, 28, inV)}${TXT(250, 28, outV)}`);
}

export const topic = {
  title: "Patterns from a rule",
  goals: [
    "Make a number pattern from a rule, such as 'start at 3 and add 4'",
    "Find the rule of a pattern and use it to find missing terms and later terms",
    "Spot features a rule does not state, such as always odd or always a multiple of 5",
    "Use input-output rules and shape patterns to link a term's position to its value",
  ],
  standard: "CCSS 4.OA.5 (generate a number or shape pattern that follows a given rule; identify features of the pattern that the rule does not state); NC Y6 Maths: generate and describe linear number sequences",
  lesson: [
    { type: "text", text: "A pattern follows a rule. The rule tells you where to start and what to do each time to get the next number. For example, 'start at 3 and add 4' gives 3, 7, 11, 15, 19, and so on. Each number in the pattern is called a term. The first term is 3, the second term is 7, and the fifth term is 19." },
    { type: "example", title: "Make the first five terms of: start at 5, add 6", steps: ["First term: 5.", "Second term: 5 + 6 = 11.", "Third term: 11 + 6 = 17. Fourth term: 17 + 6 = 23. Fifth term: 23 + 6 = 29.", "The pattern is 5, 11, 17, 23, 29."] },
    { type: "text", text: "A rule can also multiply. 'Start at 2 and multiply by 3' gives 2, 6, 18, 54, 162. The terms grow faster and faster. A rule can take away, too: 'start at 50 and subtract 7' gives 50, 43, 36, 29, 22." },
    { type: "text", text: "Sometimes the pattern shows features that the rule never says. Look at 5, 11, 17, 23, 29. Every term is odd. Why? Because we start with an odd number and add an even number (6), and odd + even is always odd. Look at 10, 20, 30, 40: every term is a multiple of 10. Spotting features like these helps you check your work." },
    { type: "figure", svg: sticksSvg(3), alt: "Three squares in a row made of matchsticks. Neighbouring squares share a stick. There are 10 sticks in all." },
    { type: "table", table: tbl(["Squares", "1", "2", "3", "4", "5"], [["Matchsticks", "4", "7", "10", "13", "16"]], "Matchsticks needed for a row of squares") },
    { type: "example", title: "Matchstick squares: find the rule and the 10th term", steps: ["1 square needs 4 sticks, 2 squares need 7, 3 squares need 10. Each new square adds 3 sticks.", "Term-to-term rule: start at 4 and add 3.", "Another way: take 3 sticks for each square, then add 1 extra stick. So sticks = 3 × squares + 1.", "10 squares need 3 × 10 + 1 = 31 sticks."] },
    { type: "example", title: "Find the rule: 4, 9, 14, 19, ___", steps: ["Look at the jumps: 9 − 4 = 5, 14 − 9 = 5, 19 − 14 = 5.", "The rule is 'start at 4 and add 5'.", "The next term is 19 + 5 = 24.", "To find the 10th term without writing them all: it is the first term plus 9 jumps of 5, so 4 + 9 × 5 = 49."] },
    { type: "figure", svg: machineSvg("× 3, then + 1", "in", "out"), alt: "A function machine. A number goes in on the left, the machine multiplies it by 3 and then adds 1, and the answer comes out on the right." },
    { type: "terms", terms: [{ term: "term", meaning: "One number in a pattern. The first term is the first number." }, { term: "rule", meaning: "The instruction that makes each term from the one before, or from its position." }, { term: "input and output", meaning: "The number that goes into a function machine, and the number that comes out." }, { term: "feature", meaning: "A fact about all the terms, such as 'always odd' or 'always ends in 5 or 0'." }] },
    { type: "example", title: "Use the machine '× 3, then + 1'", steps: ["Input 1: 1 × 3 = 3, then 3 + 1 = 4. Output 4.", "Input 2: 2 × 3 = 6, then 6 + 1 = 7. Output 7.", "Input 5: 5 × 3 = 15, then 15 + 1 = 16. Output 16.", "To find the input for output 22, go backwards: 22 − 1 = 21, then 21 ÷ 3 = 7. The input is 7."] },
    { type: "tip", text: "Common mistakes. (1) Adding the wrong jump: in 3, 6, 12, 24 the terms DOUBLE; they do not go up by 3. Check the jump between each pair of neighbours. (2) Running the machine backwards in the wrong order: to undo '× 3, then + 1' you first take away 1, then divide by 3. (3) Thinking the 10th term is 10 × the jump. For '4, 9, 14, ...' the 10th term is 4 + 9 × 5, because there are only 9 jumps between 10 terms." },
    { type: "text", text: "Go further: not every pattern adds the same amount. Look at the square numbers: 1, 4, 9, 16, 25. The jumps are 3, 5, 7, 9, so the jumps themselves grow by 2 each time. A pattern where the jump changes is not a simple 'add the same number' pattern." },
    { type: "think", text: "In the pattern 5, 11, 17, 23, ... will the number 100 ever appear? Use the feature 'always odd' to decide without writing out the terms." },
  ],
  practice: [
    num("A pattern starts at 3 and adds 4 each time: 3, 7, 11, 15, ___", 19, "15 + 4", "Add the jump to the last term.", ["15 + 4 = 19.", "The next term is 19."]),
    num("Start at 5 and add 6. What is the third term?", 17, "5 + 6 + 6", "Second term 11, third term ...", ["5 + 6 = 11.", "11 + 6 = 17.", "The third term is 17."]),
    num("Start at 50 and subtract 7 each time: 50, 43, 36, ___", 29, "36 - 7", "Take away the jump.", ["36 − 7 = 29.", "The next term is 29."]),
    num("Start at 2 and multiply by 3 each time: 2, 6, 18, ___", 54, "18 * 3", "Multiply the last term by 3.", ["18 × 3 = 54.", "The next term is 54."]),
    num("What number is missing? 4, 9, 14, ___, 24", 19, "14 + 5", "Find the jump between 4 and 9.", ["9 − 4 = 5, so the rule is add 5.", "14 + 5 = 19.", "The missing term is 19."]),
    num("The rule is 'start at 10 and add 10'. What is the 6th term?", 60, "10 + 5 * 10", "List the terms: 10, 20, 30, ...", ["10, 20, 30, 40, 50, 60.", "The 6th term is 60."]),
    mc("Which rule makes the pattern 3, 6, 12, 24?", ["Add 3", "Add 6", "Multiply by 2", "Multiply by 3"], 2, "Check the jump between each pair of neighbours.", ["6 ÷ 3 = 2, 12 ÷ 6 = 2 and 24 ÷ 12 = 2.", "Each term is double the one before.", "The rule is multiply by 2."]),
    word("The pattern is 5, 11, 17, 23, 29. Is every term odd or even? Type the word.", ["odd"], "An odd number plus an even number is ...", ["The first term 5 is odd and we add 6, which is even.", "Odd + even is odd, so every term is odd."]),
    num("A row of 4 squares is made of matchsticks. 1 square needs 4 sticks, 2 need 7 and 3 need 10. How many sticks do 4 squares need?", 13, "10 + 3", "Each new square adds 3 sticks.", ["The rule is add 3.", "10 + 3 = 13.", "4 squares need 13 sticks."]),
    num("Matchsticks: sticks = 3 × squares + 1. How many sticks do 10 squares need?", 31, "3 * 10 + 1", "Put 10 in place of 'squares'.", ["3 × 10 = 30.", "30 + 1 = 31.", "10 squares need 31 sticks."]),
    num("A machine does '× 3, then + 1'. The input is 5. What is the output?", 16, "5 * 3 + 1", "Multiply first, then add.", ["5 × 3 = 15.", "15 + 1 = 16.", "The output is 16."]),
    num("A machine does '× 3, then + 1'. The output is 22. What was the input?", 7, "(22 - 1) // 3", "Work backwards: undo the + 1 first.", ["22 − 1 = 21.", "21 ÷ 3 = 7.", "The input was 7."]),
    num("Find the 10th term of 4, 9, 14, 19, ... (add 5 each time).", 49, "4 + 9 * 5", "There are 9 jumps from the first term to the tenth.", ["9 jumps of 5 is 45.", "4 + 45 = 49.", "The 10th term is 49."]),
    mc("Look at the pattern 10, 20, 30, 40, ... Which feature is always true?", ["Every term ends in 0", "Every term is odd", "Every term is a multiple of 3", "Every term is a square number"], 0, "Look at the last digit of each term.", ["10, 20, 30, 40 all end in 0.", "They are multiples of 10, so they end in 0.", "The feature is that every term ends in 0."]),
  ],
  check: [
    num("Start at 7 and add 8 each time. What is the 4th term?", 31, "7 + 3 * 8", "List the terms: 7, 15, ...", ["7, 15, 23, 31.", "The 4th term is 31."]),
    num("A machine does '× 4, then − 2'. The input is 6. What is the output?", 22, "6 * 4 - 2", "Multiply first, then subtract.", ["6 × 4 = 24.", "24 − 2 = 22.", "The output is 22."]),
  ],
  quest: "The Lantern Path",
  story: {
    hook: [
      { who: "Hoot", text: "The path to the Star Map hut has glowing lanterns: 4, 9, 14, 19.", mood: "calm" },
      { who: "Mali", text: "The next lantern is missing! And so is the 10th.", mood: "curious" },
      { who: "Ton", text: "Do I have to walk to every one to find out?", mood: "sad" },
      { who: "Hoot", text: "There must be a rule hiding in the numbers.", mood: "suspense" },
    ],
    ending: [
      { who: "Mali", text: "The jump is 5 every time. The next one is 24.", mood: "excited" },
      { who: "Ton", text: "The 10th is 4 plus nine jumps of 5. That is 49!", mood: "excited" },
      { who: "narrator", text: "Lantern 24 flickers on. The path glows to the hut.", mood: "calm" },
      { who: "teacher", text: "You found the rule, then used it to skip ahead. That is how mathematicians work!", mood: "excited" },
    ],
  },
  facts: ["The Fibonacci pattern 1, 1, 2, 3, 5, 8, 13, ... adds the two terms before. It appears in the spirals of sunflower seeds and pine cones.", "Patterns help scientists make predictions: the number of rings in a tree trunk, for example, grows by one every year."],
};

export const r2 = [
  (r) => { const a = r.int(2, 9), d = r.int(2, 9), n = r.int(3, 4); const t = Array.from({ length: n }, (_, i) => a + i * d); return num(`A pattern starts at ${a} and adds ${d} each time: ${t.join(", ")}, ___`, a + n * d, `${a} + ${n * d}`, "Add the jump to the last term.", [`${t[n - 1]} + ${d} = ${a + n * d}.`, `The next term is ${a + n * d}.`]); },
  (r) => { const a = r.int(2, 9), d = r.int(3, 9), k = r.int(3, 5); return num(`Start at ${a} and add ${d}. What is term number ${k}?`, a + (k - 1) * d, `${a} + ${(k - 1) * d}`, "List the terms one by one.", [`Terms: ${Array.from({ length: k }, (_, i) => a + i * d).join(", ")}.`, `Term ${k} is ${a + (k - 1) * d}.`]); },
  (r) => { const d = r.int(3, 9), a = r.int(6, 9) * 10; return num(`Start at ${a} and subtract ${d} each time: ${a}, ${a - d}, ${a - 2 * d}, ___`, a - 3 * d, `${a} - ${3 * d}`, "Take the jump away from the last term.", [`${a - 2 * d} − ${d} = ${a - 3 * d}.`]); },
  (r) => { const a = r.int(1, 4), m = r.int(2, 4); const t = [a, a * m, a * m * m]; return num(`Start at ${a} and multiply by ${m} each time: ${t.join(", ")}, ___`, a * m ** 3, `${a * m ** 3}`, `Multiply the last term by ${m}.`, [`${t[2]} × ${m} = ${a * m ** 3}.`]); },
  (r) => { const a = r.int(2, 9), d = r.int(3, 9); const t = [a, a + d, a + 2 * d, a + 3 * d, a + 4 * d]; return num(`What number is missing? ${t[0]}, ${t[1]}, ___, ${t[3]}, ${t[4]}`, t[2], `${t[2]}`, "Find the jump between neighbours.", [`${t[1]} − ${t[0]} = ${d}.`, `${t[1]} + ${d} = ${t[2]}.`]); },
  (r) => { const a = r.int(2, 9), d = r.int(3, 9); const t = [a, a + d, a + 2 * d, a + 3 * d]; return num(`What number is added each time? ${t.join(", ")}, ...`, d, `${d}`, "Subtract neighbouring terms.", [`${t[1]} − ${t[0]} = ${d}.`, `${t[2]} − ${t[1]} = ${d}.`, `The rule is add ${d}.`]); },
  (r) => { const d = r.int(2, 5), a = r.int(2, 6); const t = [a, a + d, a + 2 * d, a + 3 * d]; return choice(r, `Which rule makes ${t.join(", ")}?`, `Start at ${a} and add ${d}`, [`Start at ${a} and add ${d + 1}`, `Start at ${a} and multiply by ${d}`, `Start at ${d} and add ${a}`], "Check the jumps.", [`The first term is ${a}.`, `${t[1]} − ${t[0]} = ${d}, so the rule is add ${d}.`]); },
  (r) => { const a = r.pick([1, 3, 5, 7, 9]), d = r.pick([2, 4, 6, 8]); return word(`A pattern starts at ${a} and adds ${d}. Is every term odd or even? Type the word.`, ["odd"], "Odd plus even is ...", [`${a} is odd and ${d} is even.`, "Odd + even = odd, so every term is odd."]); },
  (r) => { const a = r.int(2, 5), n = r.int(5, 9); return num(`Matchstick squares in a row: sticks = 3 × squares + 1. How many sticks make ${n} squares?`, 3 * n + 1, `3 * ${n} + 1`, `Put ${n} in place of squares.`, [`3 × ${n} = ${3 * n}.`, `${3 * n} + 1 = ${3 * n + 1}.`]); },
  (r) => { const m = r.int(2, 6), c = r.int(1, 5), x = r.int(2, 9); return num(`A machine does '× ${m}, then + ${c}'. The input is ${x}. What is the output?`, m * x + c, `${m} * ${x} + ${c}`, "Multiply first, then add.", [`${x} × ${m} = ${m * x}.`, `${m * x} + ${c} = ${m * x + c}.`]); },
  (r) => { const m = r.int(2, 6), c = r.int(1, 5), x = r.int(3, 12); return num(`A machine does '× ${m}, then + ${c}'. The output is ${m * x + c}. What was the input?`, x, `${x}`, "Work backwards: undo the + first.", [`${m * x + c} − ${c} = ${m * x}.`, `${m * x} ÷ ${m} = ${x}.`, `The input was ${x}.`]); },
  (r) => { const a = r.int(2, 9), d = r.int(3, 7), k = r.int(8, 12); return num(`Start at ${a} and add ${d} each time. What is term number ${k}?`, a + (k - 1) * d, `${a} + ${(k - 1) * d}`, `There are ${k - 1} jumps between term 1 and term ${k}.`, [`${k - 1} jumps of ${d} is ${(k - 1) * d}.`, `${a} + ${(k - 1) * d} = ${a + (k - 1) * d}.`]); },
  (r) => { const d = r.pick([5, 10]); const t = Array.from({ length: 4 }, (_, i) => d * (i + 1)); const f = d === 10 ? "0" : "0 or 5"; return choice(r, `Which feature is always true for ${t.join(", ")}, ...?`, `Every term ends in ${f}`, ["Every term is odd", "Every term is a square number", "Every term is a multiple of 7"], "Look at the last digit.", [`The terms are multiples of ${d}.`, `So every term ends in ${f}.`]); },
];

export const r3 = [
  (r) => { const a = r.int(2, 9), d = r.int(3, 9), k = r.int(9, 20); return num(`The first term is ${a} and the rule is add ${d}. What is the ${k}th term?`, a + (k - 1) * d, `${a} + ${(k - 1) * d}`, `Between term 1 and term ${k} there are ${k - 1} jumps.`, [`${k - 1} × ${d} = ${(k - 1) * d}.`, `${a} + ${(k - 1) * d} = ${a + (k - 1) * d}.`]); },
  (r) => { const a = r.int(60, 99), d = r.int(3, 8), k = r.int(6, 10); return num(`The first term is ${a} and the rule is subtract ${d}. What is the ${k}th term?`, a - (k - 1) * d, `${a} - ${(k - 1) * d}`, `There are ${k - 1} jumps.`, [`${k - 1} × ${d} = ${(k - 1) * d}.`, `${a} − ${(k - 1) * d} = ${a - (k - 1) * d}.`]); },
  (r) => { const a = r.int(3, 9), d = r.int(4, 9); const t = [a, a + d, a + 2 * d, a + 3 * d, a + 4 * d]; return num(`Fill the gaps: ${t[0]}, ___, ${t[2]}, ___, ${t[4]}. What is the sum of the two missing numbers?`, t[1] + t[3], `${t[1] + t[3]}`, "Find the rule, then fill in both gaps.", [`The jump is (${t[4]} − ${t[0]}) ÷ 4 = ${d}.`, `The missing numbers are ${t[1]} and ${t[3]}.`, `${t[1]} + ${t[3]} = ${t[1] + t[3]}.`]); },
  (r) => { const a = r.int(3, 9), m = r.int(2, 4); const t = [a, a * m, a * m * m, a * m ** 3]; return num(`The pattern ${t.join(", ")}, ... multiplies by ${m}. What is the 5th term?`, a * m ** 4, `${a * m ** 4}`, `Multiply the 4th term by ${m}.`, [`${t[3]} × ${m} = ${a * m ** 4}.`]); },
  (r) => { const a = r.int(2, 9), d = r.int(3, 9); const k = r.int(15, 40); const val = a + (k - 1) * d; return choice(r, `Will ${val} appear in the pattern that starts at ${a} and adds ${d}?`, "Yes", ["No, it is too big", "No, it is not in the same times table", "Only if you start at 0"], `Check that the jumps of ${d} land on ${val}.`, [`${val} − ${a} = ${val - a}.`, `${val - a} ÷ ${d} = ${k - 1}, a whole number of jumps.`, "So yes, it appears."]); },
  (r) => { const v = r.int(20, 90); const yes = v % 4 === 1; return word(`Will ${v} appear in the pattern 1, 5, 9, 13, ...? Type yes or no.`, [yes ? "yes" : "no"], "Every term in this pattern is 1 more than a multiple of 4.", ["The terms 1, 5, 9, 13 each leave remainder 1 when divided by 4.", `${v} ÷ 4 leaves remainder ${v % 4}.`, yes ? "The remainder is 1, so yes." : "The remainder is not 1, so no."]); },
  (r) => { const n = r.int(8, 14); return num(`Matchstick squares in a row: 1 square needs 4 sticks, 2 need 7, 3 need 10. How many sticks do ${n} squares need?`, 3 * n + 1, `3 * ${n} + 1`, "Each extra square adds 3 sticks.", [`Sticks = 3 × squares + 1.`, `3 × ${n} + 1 = ${3 * n + 1}.`]); },
  (r) => { const n = r.int(8, 20); return num(`Tables are pushed together in a row. 1 table seats 4 people, 2 tables seat 6, 3 tables seat 8. How many people can ${n} tables seat?`, 2 * n + 2, `2 * ${n} + 2`, "Each extra table adds 2 seats. Find a rule with the number of tables.", ["The rule is: seats = 2 × tables + 2.", `2 × ${n} + 2 = ${2 * n + 2}.`]); },
  (r) => { const m = r.int(2, 7), c = r.int(2, 9), x = r.int(5, 12); return num(`A machine does '× ${m}, then − ${c}'. The input is ${x}. What is the output?`, m * x - c, `${m} * ${x} - ${c}`, "Multiply first, then subtract.", [`${x} × ${m} = ${m * x}.`, `${m * x} − ${c} = ${m * x - c}.`]); },
  (r) => { const m = r.int(3, 8), c = r.int(2, 9), x = r.int(6, 15); return num(`A machine does '× ${m}, then − ${c}'. The output is ${m * x - c}. What was the input?`, x, `${x}`, "Undo the subtraction first.", [`${m * x - c} + ${c} = ${m * x}.`, `${m * x} ÷ ${m} = ${x}.`]); },
  (r) => { const a = r.int(3, 8), d = r.int(2, 6); return word(`Dao says the pattern ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d} has the rule 'multiply by ${d}'. Is she right? Type yes or no.`, ["no"], "Check the first jump.", [`${a + d} − ${a} = ${d} and ${a + 2 * d} − ${a + d} = ${d}.`, `The terms go up by ${d} each time. They do not multiply.`, "So no."]); },
  (r) => { const a = r.int(2, 5), c = r.int(1, 4); const n = r.int(10, 20); return num(`A pattern's rule is 'term number × ${a + 1}, then + ${c}'. What is the ${n}th term?`, n * (a + 1) + c, `${n} * ${a + 1} + ${c}`, `Put ${n} in the rule.`, [`${n} × ${a + 1} = ${n * (a + 1)}.`, `${n * (a + 1)} + ${c} = ${n * (a + 1) + c}.`]); },
];

export const r4 = [
  (r) => { const a = r.int(2, 9), d = r.int(3, 9), k = r.int(10, 25); return num(`Work out the ${k}th term of the pattern that starts at ${a} and adds ${d}.`, a + (k - 1) * d, `${a} + ${(k - 1) * d}`, `Count the jumps: ${k - 1}.`, [`${k - 1} × ${d} = ${(k - 1) * d}.`, `${a} + ${(k - 1) * d} = ${a + (k - 1) * d}.`]); },
  (r) => { const a = r.int(4, 12), d = r.int(3, 8); const t = [a, a + d, a + 2 * d, a + 3 * d, a + 4 * d, a + 5 * d]; return num(`Complete the pattern: ${t[0]}, ${t[1]}, ${t[2]}, ___, ${t[4]}, ${t[5]}`, t[3], `${t[3]}`, "Look at the jumps.", [`The jump is ${d}.`, `${t[2]} + ${d} = ${t[3]}.`]); },
  (r) => { const a = r.int(3, 9), m = r.int(2, 3); const t = [a, a * m, a * m ** 2]; return ch4(r, `What is the next term of ${t.join(", ")}, ...?`, String(a * m ** 3), [String(t[2] + (t[2] - t[1])), String(t[2] + a), String(t[2] * (m + 1))], "Check whether the terms add or multiply.", [`${t[1]} ÷ ${t[0]} = ${m} and ${t[2]} ÷ ${t[1]} = ${m}.`, `${t[2]} × ${m} = ${a * m ** 3}.`]); },
  (r) => { const m = r.int(3, 9), c = r.int(2, 9), x = r.int(5, 14); return num(`A machine does '× ${m}, then + ${c}'. The output is ${m * x + c}. What was the input?`, x, `${x}`, "Work backwards.", [`${m * x + c} − ${c} = ${m * x}.`, `${m * x} ÷ ${m} = ${x}.`]); },
  (r) => { const a = r.pick([3, 5, 7, 9]), d = r.pick([2, 4, 6, 8]); return ch4(r, `A pattern starts at ${a} and adds ${d}. Which is TRUE of every term?`, "It is odd", ["It is even", `It is a multiple of ${d}`, "It is a square number"], "Odd plus even is ...", [`${a} is odd and ${d} is even.`, "Odd + even = odd, so every term is odd."]); },
  (r) => { const a = r.pick([5, 10, 15]), n = r.int(6, 12); return num(`The pattern ${a}, ${2 * a}, ${3 * a}, ... continues. What is the ${n}th term?`, a * n, `${a * n}`, "Each term is the term number times " + a + ".", [`The ${n}th term is ${n} × ${a} = ${a * n}.`]); },
  (r) => { const n = r.int(12, 30); return num(`A row of ${n} matchstick squares uses 3 × ${n} + 1 sticks. How many sticks is that?`, 3 * n + 1, `3 * ${n} + 1`, "Work out the rule.", [`3 × ${n} = ${3 * n}.`, `${3 * n} + 1 = ${3 * n + 1}.`]); },
  (r) => { const n = r.int(9, 20), t = r.int(2, 4); return num(`One triangle needs 3 sticks, 2 triangles in a row need 5, and 3 need 7. How many sticks do ${n} triangles need?`, 2 * n + 1, `2 * ${n} + 1`, "Each new triangle adds 2 sticks.", ["The rule is sticks = 2 × triangles + 1.", `2 × ${n} + 1 = ${2 * n + 1}.`]); },
  (r) => { const a = r.int(5, 9), d = r.int(4, 9), k = r.int(5, 9); const x = a + k * d; return num(`The pattern starts at ${a} and adds ${d}. Which term number is ${x}?`, k + 1, `${k + 1}`, `Find how many jumps from ${a} to ${x}.`, [`${x} − ${a} = ${k * d}.`, `${k * d} ÷ ${d} = ${k} jumps, so ${x} is term number ${k + 1}.`]); },
  (r) => { const [x] = two(r), a = r.int(11, 19), d = r.int(2, 5); return num(`${x} saves ฿${a} in week 1 and ฿${d} more each week after that. How many baht does ${x} save in week 6?`, a + 5 * d, `${a} + ${5 * d}`, "Week 1 is the first term.", [`There are 5 jumps from week 1 to week 6.`, `${a} + 5 × ${d} = ${a + 5 * d}.`], { unit: "baht" }); },
  (r) => { const a = r.int(3, 9), d = r.int(3, 8); const bad = a + 5 * d + d; return word(`Nok says the 6th term of the pattern that starts at ${a} and adds ${d} is ${bad}. Type the correct 6th term.`, [String(a + 5 * d)], "How many jumps are there between the 1st and 6th terms?", [`There are only 5 jumps, not 6.`, `${a} + 5 × ${d} = ${a + 5 * d}.`]); },
  (r) => { const a = r.int(2, 6), d = r.int(2, 6); const e = a + 7 * d; return num(`Work out the 8th term of ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, ...`, e, `${a} + 7 * ${d}`, "Find the jump, then count 7 jumps from the first term.", [`The jump is ${d}.`, `${a} + 7 × ${d} = ${e}.`]); },
];
