// t18: "Times as many" (multiplicative comparison) and mental calculation with large numbers
import { num, word, choice, mc, ch4, nm, two, tbl, once, sep, timesBarsSvg } from "./g4-math-new-lib.mjs";

export const topic = {
  title: "Times as many, and mental maths",
  goals: [
    "Tell the difference between 'more than' and 'times as many as'",
    "Solve comparison problems with bar models: multiply to find the bigger amount, divide to find the smaller one or the number of times",
    "Add, subtract, multiply and divide large numbers in your head using partitioning, compensating and halving and doubling",
    "Check answers by estimating",
  ],
  standard: "CCSS 4.OA.1 and 4.OA.2 (multiplicative comparison: 'times as many', as opposed to additive comparison); NC Y5 Maths: add and subtract numbers mentally with increasingly large numbers; multiply and divide numbers mentally drawing upon known facts",
  lesson: [
    { type: "text", text: "There are two ways to compare numbers. 'Ton has 4 MORE stickers than Mali' compares by adding: take the smaller number and add 4. 'Ton has 4 TIMES AS MANY stickers as Mali' compares by multiplying: take the smaller number and multiply by 4. They are very different. If Mali has 6 stickers, 4 more is 10, but 4 times as many is 24." },
    { type: "figure", svg: timesBarsSvg([{ label: "Mali", units: 2, after: "" }, { label: "Ton", units: 6, after: "3 times as many" }], "each box = 1 sticker pack"), alt: "Two bars. Mali's bar has 2 equal boxes. Ton's bar has 6 equal boxes, which is 3 times as long." },
    { type: "text", text: "A bar model shows this well. Draw a short bar for the smaller amount. Then draw a longer bar that is made of the same-sized boxes. If one amount is 3 times as many, its bar has 3 boxes for every 1 box in the other bar. Always check which amount is the smaller one, because 'times as many' counts the smaller amount as one box." },
    { type: "example", title: "Mali has 7 shells. Ton has 5 times as many. How many shells does Ton have?", steps: ["Mali's bar is 1 box of 7.", "Ton's bar is 5 boxes of 7.", "Multiply: 5 × 7 = 35.", "Ton has 35 shells. In symbols, 35 = 5 × 7."] },
    { type: "example", title: "Fah has 48 stamps. That is 6 times as many as Nok has. How many stamps does Nok have?", steps: ["Fah's bar is 6 boxes. Nok's bar is 1 box.", "The 6 boxes together are 48, so find the size of 1 box: divide.", "48 ÷ 6 = 8.", "Nok has 8 stamps. Check: 6 × 8 = 48."] },
    { type: "example", title: "A tree is 36 m tall and a house is 9 m tall. How many times as tall as the house is the tree?", steps: ["Ask: how many boxes of 9 fit in 36?", "36 ÷ 9 = 4.", "The tree is 4 times as tall as the house.", "Compare: the tree is also 27 m taller (36 − 9 = 27). 'Times as tall' and 'taller by' are different."] },
    { type: "terms", terms: [{ term: "times as many", meaning: "A comparison by multiplying: '6 times as many as 5' means 6 × 5." }, { term: "more than", meaning: "A comparison by adding: '6 more than 5' means 6 + 5." }, { term: "bar model", meaning: "A drawing that uses bars of equal boxes to show amounts and how they compare." }, { term: "compensate", meaning: "Change a number to make it easier, then fix the answer by the same amount." }] },
    { type: "text", text: "Now for mental maths with big numbers. You do not need a pencil for every sum. There are three useful tricks. PARTITION: split a number into parts, such as 4,500 + 3,800 = 45 hundreds + 38 hundreds = 83 hundreds = 8,300. COMPENSATE: change a number to a round one and fix it, such as 6,997 + 2,400 = 7,000 + 2,400 − 3 = 9,397. DOUBLE AND HALVE: change a multiplication into an easier one, such as 25 × 16 = 50 × 8 = 100 × 4 = 400." },
    { type: "example", title: "Work out 6,000 − 2,700 by counting up", steps: ["Start at 2,700. Count up to the next thousand: 2,700 + 300 = 3,000.", "Count from 3,000 up to 6,000: that is 3,000.", "Add the jumps: 300 + 3,000 = 3,300.", "6,000 − 2,700 = 3,300."] },
    { type: "example", title: "Work out 36 × 50 and 4,500 ÷ 50", steps: ["36 × 50 is half of 36 × 100. 36 × 100 = 3,600, and half of 3,600 is 1,800.", "36 × 50 = 1,800.", "4,500 ÷ 50 is the same as 450 ÷ 5, because you divide both numbers by 10.", "450 ÷ 5 = 90. So 4,500 ÷ 50 = 90."] },
    { type: "tip", text: "Common mistakes. (1) Adding when the problem says 'times as many': '5 times as many as 8' is 40, not 13. (2) Dividing the wrong way: if Fah has 6 times as many as Nok, Nok has fewer, so divide Fah's number. (3) Skipping the estimate. 4,500 + 3,800 must be close to 4,000 + 4,000 = 8,000, so 830 or 83,000 would be wrong." },
    { type: "text", text: "Go further: you can combine both ideas. 'A pencil case holds 5 times as many pens as Sam has, and Sam has 12 pens. How many more pens does the case hold than Sam has?' The case holds 5 × 12 = 60 pens, which is 60 − 12 = 48 more." },
    { type: "think", text: "Why is 'Ton has 4 more than Mali' very different from 'Ton has 4 times as many as Mali'? When would the two give the same number of items?" },
  ],
  practice: [
    num("Mali has 6 stickers. Ton has 4 times as many. How many stickers does Ton have?", 24, "4 * 6", "Multiply the smaller number by 4.", ["4 × 6 = 24.", "Ton has 24 stickers."]),
    num("Mali has 6 stickers. Ton has 4 more. How many stickers does Ton have?", 10, "6 + 4", "'More than' means add.", ["6 + 4 = 10.", "Ton has 10 stickers."]),
    mc("'Nok has 5 times as many marbles as Dao.' Dao has 8 marbles. Which sum finds Nok's marbles?", ["8 + 5", "8 × 5", "8 ÷ 5", "8 − 5"], 1, "Times as many means multiply.", ["Dao's 8 marbles are 1 box. Nok has 5 boxes.", "8 × 5 = 40.", "The sum is 8 × 5."]),
    num("A giraffe is 5 m tall. A tree is 3 times as tall. How tall is the tree, in metres?", 15, "3 * 5", "Multiply by 3.", ["3 × 5 = 15.", "The tree is 15 m tall."], { unit: "m" }),
    num("Fah has 48 stamps. That is 6 times as many as Nok has. How many stamps does Nok have?", 8, "48 // 6", "Divide to find one box.", ["48 ÷ 6 = 8.", "Nok has 8 stamps."]),
    num("A tree is 36 m tall and a house is 9 m tall. The tree is ___ times as tall as the house.", 4, "36 // 9", "How many nines make 36?", ["36 ÷ 9 = 4.", "The tree is 4 times as tall as the house."]),
    num("Sam has 12 pens. A pencil case holds 5 times as many pens. How many more pens does the case hold than Sam has?", 48, "5 * 12 - 12", "Find the case first, then the difference.", ["5 × 12 = 60 pens in the case.", "60 − 12 = 48.", "The case holds 48 more pens."]),
    num("4,500 + 3,800 = ___", 8300, "4500 + 3800", "Think 45 hundreds + 38 hundreds.", ["45 + 38 = 83, so 45 hundreds + 38 hundreds = 83 hundreds.", "4,500 + 3,800 = 8,300."]),
    num("6,000 − 2,700 = ___", 3300, "6000 - 2700", "Count up from 2,700 to 3,000, then to 6,000.", ["2,700 + 300 = 3,000.", "3,000 + 3,000 = 6,000.", "300 + 3,000 = 3,300."]),
    num("6,997 + 2,400 = ___", 9397, "6997 + 2400", "Use 7,000 and then take 3 away.", ["7,000 + 2,400 = 9,400.", "6,997 is 3 less than 7,000, so take 3 away.", "9,400 − 3 = 9,397."]),
    num("25 × 16 = ___", 400, "25 * 16", "Double 25 and halve 16.", ["25 × 16 = 50 × 8.", "50 × 8 = 100 × 4 = 400."]),
    num("36 × 50 = ___", 1800, "36 * 50", "Multiply by 100, then halve.", ["36 × 100 = 3,600.", "Half of 3,600 is 1,800."]),
    mc("Which is the best estimate for 4,500 + 3,800?", ["8,000", "800", "80,000", "9,000"], 0, "Round to the nearest 1,000.", ["4,500 is about 4,000 or 5,000, and 3,800 is about 4,000.", "4,000 + 4,000 = 8,000.", "The estimate is 8,000."]),
    num("A rope is 8 m long. Another rope is 4 times as long. How much longer is the second rope, in metres?", 24, "4 * 8 - 8", "Find the second rope, then the difference.", ["4 × 8 = 32 m.", "32 − 8 = 24.", "The second rope is 24 m longer."], { unit: "m" }),
  ],
  check: [
    num("Ben has 9 cards. Lina has 7 times as many. How many cards does Lina have?", 63, "7 * 9", "Multiply the smaller number by 7.", ["7 × 9 = 63.", "Lina has 63 cards."]),
    num("5,200 + 3,900 = ___", 9100, "5200 + 3900", "Think 52 hundreds + 39 hundreds.", ["52 + 39 = 91.", "91 hundreds = 9,100.", "5,200 + 3,900 = 9,100."]),
  ],
  quest: "The Giant Beanstalk Race",
  story: {
    hook: [
      { who: "Hoot", text: "My bean plant is 12 cm tall. Ton's plant is 5 times as tall.", mood: "curious" },
      { who: "Ton", text: "Mali says mine is only 5 cm taller. Who is right?", mood: "curious" },
      { who: "Mali", text: "Five more and five times are not the same!", mood: "suspense" },
      { who: "Hoot", text: "How tall is Ton's plant, really?", mood: "curious" },
    ],
    ending: [
      { who: "Mali", text: "Five times as tall means 5 boxes of 12. 5 × 12 = 60 cm.", mood: "excited" },
      { who: "Ton", text: "That is 48 cm taller, not 5 cm!", mood: "excited" },
      { who: "narrator", text: "The beanstalk waves above the Star Map hut.", mood: "calm" },
      { who: "teacher", text: "You drew a bar model and read the words carefully. Excellent!", mood: "excited" },
    ],
  },
  facts: ["A blue whale can be about 30 metres long, more than 15 times as long as a tall adult.", "A bar model is used in Singapore's maths lessons to help children see how amounts are related."],
};

const stuff = [["stickers", "sticker"], ["marbles", "marble"], ["stamps", "stamp"], ["shells", "shell"], ["cards", "card"], ["beads", "bead"], ["coins", "coin"], ["books", "book"]];
const more = [["taller", "tall", "m"], ["longer", "long", "m"], ["heavier", "heavy", "kg"]];

export const r2 = [
  (r) => { const [x, y] = two(r), [s] = r.pick(stuff), a = r.int(3, 9), k = r.int(2, 6); return num(`${x} has ${a} ${s}. ${y} has ${k} times as many. How many ${s} does ${y} have?`, a * k, `${k} * ${a}`, "Times as many means multiply.", [`${k} × ${a} = ${a * k}.`, `${y} has ${a * k} ${s}.`]); },
  (r) => { const [x, y] = two(r), [s] = r.pick(stuff), a = r.int(3, 9), k = r.int(2, 6); return num(`${x} has ${a} ${s}. ${y} has ${k} more. How many ${s} does ${y} have?`, a + k, `${a} + ${k}`, "'More' means add.", [`${a} + ${k} = ${a + k}.`]); },
  (r) => { const [x, y] = two(r), [s] = r.pick(stuff), a = r.int(4, 9), k = r.int(2, 6); return choice(r, `${y} has ${k} times as many ${s} as ${x}, and ${x} has ${a}. Which sum finds ${y}'s ${s}?`, `${a} × ${k}`, [`${a} + ${k}`, `${a} ÷ ${k}`, `${a} − ${k}`], "Times as many means multiply.", [`${x}'s ${a} ${s} are 1 box. ${y} has ${k} boxes.`, `${a} × ${k} = ${a * k}.`]); },
  (r) => { const a = r.int(2, 9), k = r.int(3, 9), [w, , u] = r.pick(more); return num(`A rope is ${a} m long. A second rope is ${k} times as long. How long is the second rope, in metres?`, a * k, `${k} * ${a}`, "Multiply the first length.", [`${k} × ${a} = ${a * k}.`, `The second rope is ${a * k} m long.`], { unit: "m" }); },
  (r) => { const [x, y] = two(r), [s] = r.pick(stuff), b = r.int(3, 9), k = r.int(3, 8); return num(`${x} has ${b * k} ${s}. That is ${k} times as many as ${y} has. How many ${s} does ${y} have?`, b, `${b * k} // ${k}`, "Divide to find one box.", [`${b * k} ÷ ${k} = ${b}.`, `${y} has ${b} ${s}.`]); },
  (r) => { const b = r.int(3, 9), k = r.int(3, 9); return num(`A tree is ${b * k} m tall and a post is ${b} m tall. The tree is ___ times as tall as the post.`, k, `${k}`, `How many ${b}s fit in ${b * k}?`, [`${b * k} ÷ ${b} = ${k}.`, `The tree is ${k} times as tall.`]); },
  (r) => { const a = r.int(3, 6) * 100 + r.int(1, 9) * 100, b = r.int(2, 6) * 100 + r.int(1, 9) * 100; return num(`${sep(a)} + ${sep(b)} = ___`, a + b, `${a} + ${b}`, "Add the hundreds: think of the numbers as hundreds.", [`${a / 100} hundreds + ${b / 100} hundreds = ${(a + b) / 100} hundreds.`, `${sep(a)} + ${sep(b)} = ${sep(a + b)}.`]); },
  (r) => { const a = r.int(4, 9) * 1000, b = r.int(1, 3) * 1000 + r.int(1, 9) * 100; return num(`${sep(a)} − ${sep(b)} = ___`, a - b, `${a} - ${b}`, "Count up from the smaller number to the next thousand.", [`${sep(a)} − ${sep(b)} = ${sep(a - b)}.`]); },
  (r) => { const a = r.int(3, 9) * 1000 + 997, k = r.int(1, 5) * 100 + r.int(0, 4) * 1000; return num(`${sep(a)} + ${sep(k)} = ___`, a + k, `${a} + ${k}`, "Use the next thousand, then take 3 away.", [`${sep(a + 3)} + ${sep(k)} = ${sep(a + 3 + k)}.`, `Take 3 away: ${sep(a + k)}.`]); },
  (r) => { const a = r.pick([12, 14, 16, 18, 24, 32, 36]); return num(`${a} × 50 = ___`, a * 50, `${a} * 50`, "Multiply by 100, then halve.", [`${a} × 100 = ${sep(a * 100)}.`, `Half of ${sep(a * 100)} is ${sep(a * 50)}.`]); },
  (r) => { const a = r.pick([12, 16, 24, 32, 44, 48]); return num(`25 × ${a} = ___`, 25 * a, `25 * ${a}`, "Four 25s make 100. Divide the number by 4 first.", [`${a} ÷ 4 = ${a / 4}, so 25 × ${a} = ${a / 4} × 100.`, `= ${sep(25 * a)}.`]); },
  (r) => { const k = r.int(2, 9), a = r.int(8, 15) * 100; return num(`A pencil case holds ${k} times as many pens as Sam has, and Sam has ${a / 100}. How many pens does the case hold?`, k * (a / 100), `${k} * ${a / 100}`, "Multiply Sam's pens by the number of times.", [`${k} × ${a / 100} = ${k * (a / 100)}.`]); },
  (r) => { const a = r.int(3, 9) * 1000 + r.int(1, 9) * 100 + r.int(1, 9) * 10, b = r.int(2, 9) * 1000 + r.int(1, 9) * 100 + r.int(1, 9) * 10; const e = Math.round(a / 1000) * 1000 + Math.round(b / 1000) * 1000; return choice(r, `Which is the best estimate for ${sep(a)} + ${sep(b)}?`, sep(e), [sep(e + 1000), sep(e - 1000), sep(e * 10)], "Round each number to the nearest 1,000.", [`${sep(a)} is about ${sep(Math.round(a / 1000) * 1000)} and ${sep(b)} is about ${sep(Math.round(b / 1000) * 1000)}.`, `The estimate is ${sep(e)}.`]); },
];

export const r3 = [
  (r) => { const [x, y] = two(r), [s] = r.pick(stuff), a = r.int(6, 15), k = r.int(3, 9); return num(`${x} has ${a} ${s}. ${y} has ${k} times as many. How many more ${s} does ${y} have than ${x}?`, a * k - a, `${k} * ${a} - ${a}`, "Find the bigger number first, then subtract.", [`${k} × ${a} = ${a * k}.`, `${a * k} − ${a} = ${a * k - a}.`]); },
  (r) => { const [x, y] = two(r), [s] = r.pick(stuff), b = r.int(6, 15), k = r.int(3, 9); return num(`${x} has ${b * k} ${s}. That is ${k} times as many as ${y} has. How many fewer ${s} does ${y} have than ${x}?`, b * k - b, `${b * k} - ${b * k} // ${k}`, "Find the smaller number first.", [`${b * k} ÷ ${k} = ${b}.`, `${b * k} − ${b} = ${b * k - b}.`]); },
  (r) => { const b = r.int(6, 15), k = r.int(3, 9); return num(`A kitten weighs ${b} hundred grams and a dog weighs ${b * k} hundred grams. The dog is ___ times as heavy as the kitten.`, k, `${k}`, "Divide the dog's number by the kitten's number.", [`${b * k} ÷ ${b} = ${k}.`]); },
  (r) => { const [x] = two(r), a = r.int(4, 9), k = r.int(3, 8); return choice(r, `${x} says: '${a + k} is ${k} times as many as ${a}.' Which is the mistake?`, `${x} added instead of multiplying`, [`${x} divided instead of multiplying`, `${x} used the wrong number of times`, "There is no mistake"], "Check the sum for 'times as many'.", [`${k} times as many as ${a} is ${k} × ${a} = ${k * a}.`, `${x} worked out ${a} + ${k} = ${a + k}, which is the 'more than' answer.`]); },
  (r) => { const a = r.int(4, 9), k = r.int(3, 9), m = r.int(2, 5); return num(`Dao has ${a} shells. Mali has ${k} times as many as Dao. Ton has ${m} more than Mali. How many shells does Ton have?`, a * k + m, `${a} * ${k} + ${m}`, "Find Mali's shells first.", [`${k} × ${a} = ${a * k} shells for Mali.`, `${a * k} + ${m} = ${a * k + m}.`]); },
  (r) => { const k = r.int(3, 8), b = r.int(12, 40); return num(`A book has ${b * k} pages. It is ${k} times as long as a comic. A story is twice as long as the comic. How many pages does the story have?`, 2 * b, `2 * ${b}`, "Find the comic's pages first.", [`${b * k} ÷ ${k} = ${b} pages in the comic.`, `2 × ${b} = ${2 * b}.`]); },
  (r) => { const a = r.int(41, 98) * 100, b = r.int(21, 89) * 100; return num(`${sep(a)} + ${sep(b)} = ___`, a + b, `${a} + ${b}`, "Add the hundreds as small numbers.", [`${a / 100} + ${b / 100} = ${(a + b) / 100}.`, `${(a + b) / 100} hundreds = ${sep(a + b)}.`]); },
  (r) => { const a = r.int(5, 9) * 10000, b = r.int(11, 49) * 100; return num(`${sep(a)} − ${sep(b)} = ___`, a - b, `${a} - ${b}`, "Count up to the next ten thousand.", [`${sep(a)} − ${sep(b)} = ${sep(a - b)}.`, `Check: ${sep(a - b)} + ${sep(b)} = ${sep(a)}.`]); },
  (r) => { const a = r.int(4, 8) * 1000 + 998, b = r.int(11, 49) * 100 + 5; return num(`${sep(a)} + ${sep(b)} = ___`, a + b, `${a} + ${b}`, "Add 2 to make 998 a round number, then take 2 off.", [`${sep(a + 2)} + ${sep(b)} = ${sep(a + 2 + b)}.`, `${sep(a + 2 + b)} − 2 = ${sep(a + b)}.`]); },
  (r) => { const a = r.pick([14, 18, 22, 26, 34, 42, 46]), b = r.pick([25, 50]); return num(`${a} × ${b} = ___`, a * b, `${a} * ${b}`, b === 50 ? "Times 100, then halve." : "Times 100, then divide by 4.", [`${a} × 100 = ${sep(a * 100)}.`, `${b === 50 ? "Half" : "A quarter"} of ${sep(a * 100)} is ${sep(a * b)}.`]); },
  (r) => { const a = r.pick([16, 24, 32, 36, 44, 48]); return num(`${a} × 25 = ___`, a * 25, `${a} * 25`, "Double one number and halve the other until it is easy.", [`${a} × 25 = ${a * 25}.`]); },
  (r) => { const a = r.int(8, 40) * 50; return num(`${sep(a)} ÷ 50 = ___`, a / 50, `${a} / 50`, "Divide both numbers by 10, then divide by 5.", [`${sep(a)} ÷ 50 = ${a / 10} ÷ 5.`, `${a / 10} ÷ 5 = ${a / 50}.`]); },
  (r) => { const [x, y] = two(r), a = r.int(15, 40), k = r.int(3, 5); return num(`${x} saves ฿${a} each week. ${y} saves ${k} times as much each week. How much more does ${y} save in 4 weeks, in baht?`, 4 * (k * a - a), `4 * (${k} * ${a} - ${a})`, "Find the weekly difference, then multiply by 4.", [`${y} saves ${k} × ${a} = ${k * a} baht a week.`, `The difference is ${k * a} − ${a} = ${k * a - a} baht a week.`, `${k * a - a} × 4 = ${4 * (k * a - a)}.`], { unit: "baht" }); },
];

export const r4 = [
  (r) => { const [x, y] = two(r), [s] = r.pick(stuff), a = r.int(6, 19), k = r.int(3, 9); return num(`${x} has ${a} ${s}. ${y} has ${k} times as many. How many ${s} does ${y} have?`, a * k, `${k} * ${a}`, "Multiply the smaller amount.", [`${k} × ${a} = ${a * k}.`]); },
  (r) => { const [x, y] = two(r), [s] = r.pick(stuff), b = r.int(6, 19), k = r.int(3, 9); return num(`${x} has ${b * k} ${s}, which is ${k} times as many as ${y} has. How many ${s} does ${y} have?`, b, `${b * k} // ${k}`, "Divide to find the smaller amount.", [`${b * k} ÷ ${k} = ${b}.`]); },
  (r) => { const a = r.int(5, 12), k = r.int(3, 9); return word(`Start with ${a}. Which gives the bigger number: '${k} times as many' or '${k} more'? Type times or more.`, ["times", "times as many"], "Work out both.", [`${k} times as many: ${k} × ${a} = ${k * a}.`, `${k} more: ${a} + ${k} = ${a + k}.`, `${k * a} is bigger, so the answer is times.`]); },
  (r) => { const a = r.int(7, 14), k = r.int(3, 9), m = r.int(2, 6); return ch4(r, `Pim has ${a} beads. Nok has ${k} times as many as Pim. Mali has ${m} fewer than Nok. How many beads does Mali have?`, String(a * k - m), [String(a * k + m), String(a + k - m), String(a * (k - m))], "Find Nok's beads first.", [`${k} × ${a} = ${a * k}.`, `${a * k} − ${m} = ${a * k - m}.`]); },
  (r) => { const a = r.int(41, 99) * 100, b = r.int(21, 89) * 100; return num(`Work out ${sep(a)} + ${sep(b)} in your head.`, a + b, `${a} + ${b}`, "Think in hundreds.", [`${a / 100} + ${b / 100} = ${(a + b) / 100}, so the answer is ${sep(a + b)}.`]); },
  (r) => { const a = r.int(6, 9) * 1000, b = r.int(11, 49) * 100; return num(`Work out ${sep(a)} − ${sep(b)} in your head.`, a - b, `${a} - ${b}`, "Count up from the smaller number.", [`${sep(a)} − ${sep(b)} = ${sep(a - b)}.`]); },
  (r) => { const a = r.pick([28, 34, 38, 44, 62, 74]); return num(`Work out ${a} × 50 using halving.`, a * 50, `${a} * 50`, "Times 100 first.", [`${a} × 100 = ${sep(a * 100)}.`, `Half is ${sep(a * 50)}.`]); },
  (r) => { const a = r.pick([12, 16, 28, 36, 44, 52]); return ch4(r, `Which is the same as ${a} × 25?`, `${sep(a * 25)}`, [sep(a * 20), sep(a * 5 + 20), sep(a * 250)], "A quarter of 100 is 25.", [`${a} × 100 = ${sep(a * 100)}.`, `A quarter of ${sep(a * 100)} is ${sep(a * 25)}.`]); },
  (r) => { const [x] = two(r), k = r.int(3, 6), a = r.int(25, 90); return num(`A new bike costs ${k} times as much as ${x}'s old one. The old bike cost ฿${a * 10}. How much more does the new bike cost, in baht?`, (k - 1) * a * 10, `${k} * ${a * 10} - ${a * 10}`, "Find the new price, then subtract.", [`${k} × ${a * 10} = ${sep(k * a * 10)}.`, `${sep(k * a * 10)} − ${sep(a * 10)} = ${sep((k - 1) * a * 10)}.`], { unit: "baht" }); },
  (r) => { const [x] = two(r), a = r.int(6, 9) * 1000 + 997, b = r.int(11, 39) * 100; const bad = a + b + 3; return word(`${x} works out ${sep(a)} + ${sep(b)} and gets ${sep(bad)}. Type the correct answer.`, [String(a + b), sep(a + b)], "Use the next thousand, then take 3 off.", [`${sep(a + 3)} + ${sep(b)} = ${sep(a + 3 + b)}.`, `Take 3 off: ${sep(a + b)}.`]); },
  (r) => { const [x, y] = two(r), a = r.int(15, 45), k = r.int(3, 7); const t = a + k * a; return num(`${x} and ${y} have ${t} stickers together. ${y} has ${k} times as many as ${x}. How many stickers does ${y} have?`, k * a, `${k} * ${a}`, "Together they make 1 box plus several more boxes.", [`${x}'s stickers are 1 box and ${y}'s are ${k} boxes, so there are ${k + 1} boxes.`, `${t} ÷ ${k + 1} = ${a} in one box.`, `${y} has ${k} × ${a} = ${k * a} stickers.`]); },
  (r) => { const a = r.int(11, 39) * 10, b = r.int(2, 9); return num(`Work out ${sep(a * b)} ÷ ${b}, then multiply the answer by 5.`, a * 5, `${a * b} // ${b} * 5`, "Divide first.", [`${sep(a * b)} ÷ ${b} = ${a}.`, `${a} × 5 = ${a * 5}.`]); },
  (r) => { const a = r.int(2, 9), k = r.int(3, 9); return num(`A bridge is ${a * k} m long and a bus is ${a} m long. The bridge is ___ times as long as the bus.`, k, `${k}`, "Divide the bridge length by the bus length.", [`${a * k} ÷ ${a} = ${k}.`, `The bridge is ${k} times as long as the bus.`]); },
];
