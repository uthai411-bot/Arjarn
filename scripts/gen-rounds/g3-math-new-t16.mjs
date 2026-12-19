// t16: Multiplication and division problems: the unknown in any position, arrays, bar models, two-step problems
import { num, word, choice, mc, ch4, nm, two, tbl, once, modelSvg, dotsSvg } from "./g3-math-new-lib.mjs";

export const topic = {
  title: "Multiplication and division problems: find the unknown",
  goals: [
    "Solve equal-groups, array and 'times as many' problems",
    "Find the unknown in any place: a × n = p, n × b = p, p ÷ n = b, n ÷ a = b",
    "Use a letter and a bar model to show a problem",
    "Solve two-step problems and check that the answer makes sense",
  ],
  standard: "CCSS 3.OA.3, 3.OA.4 and 3.OA.8 (unknown in any position; two-step problems with a letter for the unknown); NC Y4 Maths: solve problems involving multiplying and dividing, including harder correspondence problems",
  lesson: [
    { type: "text", text: "Many maths stories are about equal groups. A story might talk about bags with the same number of mangoes in each, trays of buns, or rows of chairs. Every one of these stories joins three numbers: the number of groups, the size of each group, and the total. In a problem, one of these three is hidden. Your job is to find it." },
    {
      type: "table",
      table: tbl(
        ["What is hidden?", "Story", "Equation", "Which operation?"],
        [
          ["The total", "4 trays with 6 buns on each. How many buns?", "4 × 6 = n", "multiply"],
          ["The size of each group", "24 buns shared equally onto 4 trays. How many on each tray?", "4 × n = 24", "divide: 24 ÷ 4"],
          ["The number of groups", "24 buns, 6 on each tray. How many trays?", "n × 6 = 24", "divide: 24 ÷ 6"],
        ],
        "Three kinds of equal-groups problem",
      ),
    },
    { type: "text", text: "We write the hidden number as a letter, such as n, or as a box or a blank. The unknown can sit anywhere in an equation: 4 × n = 24, n × 6 = 24, 24 ÷ n = 6, or n ÷ 4 = 6. The way to solve each one is to look at the three numbers and think of the fact family. If you know 4 × 6 = 24, then you also know 24 ÷ 4 = 6 and 24 ÷ 6 = 4." },
    { type: "figure", svg: modelSvg("35", [{ w: 1, t: "?" }, { w: 1, t: "?" }, { w: 1, t: "?" }, { w: 1, t: "?" }, { w: 1, t: "?" }]), alt: "A bar model: a long bar labelled 35 sits above five equal short bars, each marked with a question mark." },
    { type: "text", text: "A bar model is a picture of the story. The long bar is the total. The short bars are the equal groups. The bar above shows 35 shared into 5 equal parts, so 5 × n = 35 and 35 ÷ 5 = n." },
    { type: "example", title: "The size of each group: 36 sweets shared equally among 4 children", steps: ["The total is 36. There are 4 equal groups. We want the size of each group.", "Write 4 × n = 36.", "Think of the fact family: 4 × 9 = 36, so n = 9.", "Each child gets 9 sweets."] },
    { type: "example", title: "The number of groups: 42 stickers, 6 stickers on each page", steps: ["The total is 42. Each group has 6. We want the number of groups.", "Write n × 6 = 42.", "42 ÷ 6 = 7, so n = 7.", "Check: 7 × 6 = 42. The stickers fill 7 pages."] },
    { type: "example", title: "The unknown comes first: n ÷ 5 = 8", steps: ["Read it as: some number shared into 5 equal groups gives 8 in each group.", "To find the total, multiply: 5 × 8 = 40.", "n = 40.", "Check: 40 ÷ 5 = 8."] },
    {
      type: "terms",
      terms: [
        { term: "unknown", meaning: "The number you do not know yet. It is shown as a letter, a box or a blank." },
        { term: "equation", meaning: "A number sentence with an equals sign, like 4 × n = 24." },
        { term: "array", meaning: "Items in equal rows and columns, like the windows of a building. 3 rows of 5 is a 3 × 5 array." },
        { term: "times as many", meaning: "A comparison by multiplying. If Ben has 3 marbles, then 4 times as many is 4 × 3 = 12 marbles." },
      ],
    },
    { type: "text", text: "Some problems need two steps. First find one hidden number, then use it to find the answer. Write the plan as one equation with a letter. For example, if a shop has 6 shelves with 9 jars on each and sells 14 jars, the number left is n = 6 × 9 − 14." },
    { type: "example", title: "Two steps: 6 shelves with 9 jars each, then 14 jars are sold", steps: ["Step 1: the jars at first. 6 × 9 = 54.", "Step 2: take away the jars sold. 54 − 14 = 40.", "n = 40, so 40 jars are left.", "Is it sensible? 40 is less than 54, so yes."] },
    { type: "example", title: "Two steps: Ton has 50 stamps, gives away 8, and puts the rest in 6 equal rows", steps: ["Step 1: the stamps he keeps. 50 − 8 = 42.", "Step 2: share 42 into 6 equal rows. 42 ÷ 6 = 7.", "n = (50 − 8) ÷ 6 = 7.", "There are 7 stamps in each row."] },
    { type: "example", title: "Times as many: Win has 7 marbles and Nok has 4 times as many", steps: ["Nok has 4 × 7 = 28 marbles.", "Together they have 7 + 28 = 35 marbles.", "Draw a short bar for Win and a bar four times as long for Nok to see it."] },
    { type: "tip", text: "Common mistakes. (1) Dividing the wrong way: in n ÷ 5 = 8 the answer is 5 × 8 = 40, not 8 ÷ 5. (2) Answering with the first step only, such as 54 jars when the question asks how many are LEFT. (3) Not checking. Multiply back to test a division, and ask: does my answer make sense in the story?" },
    { type: "text", text: "Go further: one equation can tell many stories. 6 × n = 48 can be 6 boxes with n pencils in each, or 6 friends who each save n baht. Pick a story you like and solve it. Then write a different story for 48 ÷ n = 6." },
    { type: "think", text: "In the equation 24 ÷ n = 6, why do we divide 24 by 6 to find n and not the other way round? Draw a bar model to show what is happening." },
  ],
  practice: [
    num("4 × n = 28. What is n?", 7, "28 // 4", "Think of the fact family: 28 ÷ 4.", ["4 × n = 28, so n = 28 ÷ 4.", "28 ÷ 4 = 7.", "n = 7."]),
    num("n × 6 = 54. What is n?", 9, "54 // 6", "Divide 54 by 6.", ["n × 6 = 54, so n = 54 ÷ 6.", "6 × 9 = 54.", "n = 9."]),
    num("40 ÷ n = 8. What is n?", 5, "40 // 8", "Which number do you divide 40 by to get 8?", ["40 ÷ n = 8 means n × 8 = 40.", "5 × 8 = 40.", "n = 5."]),
    num("n ÷ 7 = 6. What is n?", 42, "6 * 7", "n is shared into 7 equal groups of 6. Multiply to find n.", ["n shared into 7 groups gives 6 in each.", "n = 7 × 6 = 42.", "Check: 42 ÷ 7 = 6."]),
    num("There are 8 bags with 5 oranges in each bag. How many oranges are there?", 40, "8 * 5", "Number of groups times size of a group.", ["8 × 5 = 40.", "There are 40 oranges."], { unit: "oranges" }),
    num("36 pencils are shared equally into 4 boxes. How many pencils are in each box?", 9, "36 // 4", "Write 4 × n = 36.", ["4 × n = 36.", "36 ÷ 4 = 9.", "Each box has 9 pencils."], { unit: "pencils" }),
    num("56 children go on a trip. Each minibus holds 8 children. How many minibuses are needed?", 7, "56 // 8", "Write n × 8 = 56.", ["n × 8 = 56.", "56 ÷ 8 = 7.", "7 minibuses are needed."], { unit: "minibuses" }),
    mc("A farmer plants 9 rows of 7 trees. Which equation finds the number of trees, n?", ["9 + 7 = n", "9 × 7 = n", "9 ÷ 7 = n", "n × 9 = 7"], 1, "Equal rows: how many groups, and how big is each?", ["There are 9 equal rows with 7 trees in each row.", "The total is found by multiplying.", "9 × 7 = n is the matching equation."]),
    mc("35 stickers are shared equally among 5 children. Which equation finds n, the stickers each child gets?", ["35 × 5 = n", "5 × n = 35", "n ÷ 5 = 35", "n + 5 = 35"], 1, "Five groups of n make 35.", ["5 children each get n stickers.", "The total is 5 × n = 35.", "5 × n = 35 is the matching equation."]),
    num("The array shows rows of dots. How many dots are there?", 24, "4 * 6", "Count the rows and the dots in each row, then multiply.", ["There are 4 rows with 6 dots in each row.", "4 × 6 = 24.", "There are 24 dots."], { figure: dotsSvg(4, 6), figureAlt: "An array of dots with 4 rows and 6 columns." }),
    num("63 chairs stand in 9 equal rows. How many chairs are in each row?", 7, "63 // 9", "Write 9 × n = 63.", ["9 × n = 63.", "63 ÷ 9 = 7.", "Each row has 7 chairs."], { unit: "chairs" }),
    num("n ÷ 4 = 6. Ton says n = 2. What is the correct value of n?", 24, "4 * 6", "n is shared into 4 groups of 6. Multiply to find n.", ["n shared into 4 groups gives 6 in each.", "n = 4 × 6 = 24.", "Check: 24 ÷ 4 = 6."]),
    num("Mali has 5 packs of 6 pens. She gives 7 pens away. How many pens does she have left?", 23, "5 * 6 - 7", "Step 1: find the pens in the packs.", ["5 × 6 = 30.", "30 − 7 = 23.", "She has 23 pens left."], { unit: "pens" }),
    num("A book page holds 8 stickers. Win has 31 stickers. How many more does he need to fill 6 pages?", 17, "6 * 8 - 31", "Find how many stickers 6 pages hold first.", ["6 pages hold 6 × 8 = 48 stickers.", "48 − 31 = 17.", "Win needs 17 more stickers."], { unit: "stickers" }),
    num("Win has 7 marbles. Nok has 4 times as many. How many marbles do they have altogether?", 35, "7 + 4 * 7", "First find how many Nok has.", ["Nok has 4 × 7 = 28 marbles.", "28 + 7 = 35.", "Together they have 35 marbles."], { unit: "marbles" }),
  ],
  check: [
    num("n × 9 = 72. What is n?", 8, "72 // 9", "Think of the 9 times table.", ["n × 9 = 72, so n = 72 ÷ 9.", "9 × 8 = 72.", "n = 8."]),
    num("A baker makes 6 trays of 8 rolls and sells 19 rolls. How many rolls are left?", 29, "6 * 8 - 19", "Find the rolls baked first.", ["6 × 8 = 48.", "48 − 19 = 29.", "29 rolls are left."], { unit: "rolls" }),
  ],
  quest: "The Lantern Bridge Riddle",
  story: {
    hook: [
      { who: "narrator", text: "The Lantern Bridge on Treasure Isle II has a guard who loves riddles.", mood: "calm" },
      { who: "Hoot", text: "The guard says: 30 coins sit in 5 equal bags. How many coins in one bag?", mood: "curious" },
      { who: "Win", text: "30 is the total. So which number am I hunting for?", mood: "curious" },
      { who: "Nok", text: "A hidden number can be anywhere in the equation!", mood: "suspense" },
    ],
    ending: [
      { who: "Nok", text: "We write 5 × n = 30. The fact family says 30 ÷ 5.", mood: "calm" },
      { who: "Win", text: "n = 6! Each bag holds 6 coins.", mood: "excited" },
      { who: "narrator", text: "The lanterns glow and the bridge opens.", mood: "hype" },
      { who: "teacher", text: "You named the unknown and chose the right operation. That is careful thinking!", mood: "excited" },
    ],
  },
  facts: ["The equals sign = was first used in a book by the Welsh mathematician Robert Recorde in 1557. He chose two parallel lines because, he said, no two things can be more equal.", "The multiplication sign × was first printed in a book by the English mathematician William Oughtred in 1631."],
};

const CTX = [
  ["bag", "bags", "mangoes"], ["tray", "trays", "buns"], ["box", "boxes", "pencils"], ["shelf", "shelves", "books"],
  ["plate", "plates", "dumplings"], ["jar", "jars", "marbles"], ["basket", "baskets", "lychees"], ["pack", "packs", "stickers"],
];
const ctx = (r) => r.pick(CTX);
const fct = (r, lo = 3, hi = 9) => {
  const a = r.int(lo, hi), b = r.int(lo, hi);
  return [a, b, a * b];
};
const L = ["n", "m", "k"];

export const r2 = [
  (r) => { const [a, b, p] = fct(r); const v = r.pick(L); return num(`${a} × ${v} = ${p}. What is ${v}?`, b, `${p} // ${a}`, "Use the fact family: divide the total by the known number.", [`${a} × ${v} = ${p}, so ${v} = ${p} ÷ ${a}.`, `${v} = ${b}.`]); },
  (r) => { const [a, b, p] = fct(r); const v = r.pick(L); return num(`${v} × ${a} = ${p}. What is ${v}?`, b, `${p} // ${a}`, "Divide the total by the known number.", [`${v} × ${a} = ${p}, so ${v} = ${p} ÷ ${a}.`, `${v} = ${b}.`]); },
  (r) => { const [a, b, p] = fct(r); const v = r.pick(L); return num(`${p} ÷ ${v} = ${a}. What is ${v}?`, b, `${p} // ${a}`, `${v} is the number you divide ${p} by to get ${a}.`, [`${p} ÷ ${v} = ${a} means ${v} × ${a} = ${p}.`, `${p} ÷ ${a} = ${b}, so ${v} = ${b}.`]); },
  (r) => { const [a, b, p] = fct(r, 3, 9); const v = r.pick(L); return num(`${v} ÷ ${a} = ${b}. What is ${v}?`, p, `${a} * ${b}`, `${v} is shared into ${a} groups of ${b}. Multiply.`, [`${v} shared into ${a} equal groups gives ${b} in each.`, `${v} = ${a} × ${b} = ${p}.`]); },
  (r) => { const [g, gs, it] = ctx(r), [a, b, p] = fct(r); return num(`There are ${a} ${gs} with ${b} ${it} in each ${g}. How many ${it} are there?`, p, `${a} * ${b}`, "Number of groups times the size of a group.", [`${a} × ${b} = ${p}.`, `There are ${p} ${it}.`]); },
  (r) => { const [g, gs, it] = ctx(r), [a, b, p] = fct(r); return num(`${p} ${it} are shared equally into ${a} ${gs}. How many ${it} are in each ${g}?`, b, `${p} // ${a}`, `Write ${a} × n = ${p}.`, [`${a} × n = ${p}.`, `${p} ÷ ${a} = ${b}.`, `Each ${g} has ${b} ${it}.`]); },
  (r) => { const [g, gs, it] = ctx(r), [a, b, p] = fct(r); return num(`${p} ${it} are packed with ${b} in each ${g}. How many ${gs} are needed?`, a, `${p} // ${b}`, `Write n × ${b} = ${p}.`, [`n × ${b} = ${p}.`, `${p} ÷ ${b} = ${a}.`, `${a} ${gs} are needed.`]); },
  (r) => { const a = r.int(3, 8), b = r.int(4, 9); return num(`The array has ${a} rows and ${b} columns. How many dots are there?`, a * b, `${a} * ${b}`, "Rows times columns.", [`${a} × ${b} = ${a * b}.`, `There are ${a * b} dots.`], { figure: dotsSvg(a, b), figureAlt: `An array of dots with ${a} rows and ${b} columns.` }); },
  (r) => { const a = r.int(4, 9), b = r.int(5, 9), p = a * b; return num(`A hall has ${p} chairs in equal rows of ${b}. How many rows are there?`, a, `${p} // ${b}`, `Write n × ${b} = ${p}.`, [`n × ${b} = ${p}.`, `${p} ÷ ${b} = ${a}.`, `There are ${a} rows.`]); },
  (r) => { const [g, gs, it] = ctx(r), [a, b, p] = fct(r); return choice(r, `There are ${a} ${gs} with ${b} ${it} in each. Which equation finds the total, n?`, `${a} × ${b} = n`, [`${a} + ${b} = n`, `${a} ÷ ${b} = n`, `n × ${a} = ${b}`], "The groups are equal, so think multiplication.", [`${a} equal groups of ${b}.`, `The total is ${a} × ${b}.`]); },
  (r) => { const [g, gs, it] = ctx(r), [a, b, p] = fct(r); return choice(r, `${p} ${it} are shared equally into ${a} ${gs}. Which equation finds n, the number in each ${g}?`, `${a} × n = ${p}`, [`${a} + n = ${p}`, `n ÷ ${a} = ${p}`, `${p} × ${a} = n`], "Groups times the size of one group makes the total.", [`${a} equal groups of n make ${p}.`, `${a} × n = ${p} is the matching equation.`]); },
  (r) => { const k = r.int(3, 6), b = r.int(4, 9), n1 = nm(r); return num(`${n1} has ${b} stickers. A friend has ${k} times as many. How many stickers does the friend have?`, k * b, `${k} * ${b}`, "Times as many means multiply.", [`${k} × ${b} = ${k * b}.`, `The friend has ${k * b} stickers.`]); },
  (r) => { const a = r.int(3, 7), b = r.int(4, 8), c = r.int(2, 9); const [g, gs, it] = ctx(r); return num(`${nm(r)} has ${a} ${gs} of ${it} with ${b} in each ${g}, and gets ${c} more ${it}. How many ${it} is that?`, a * b + c, `${a} * ${b} + ${c}`, "Find the ones in the groups first.", [`${a} × ${b} = ${a * b}.`, `${a * b} + ${c} = ${a * b + c}.`]); },
  (r) => { const a = r.int(3, 7), b = r.int(5, 9), c = r.int(2, 9); const [g, gs, it] = ctx(r); return num(`There are ${a} ${gs} with ${b} ${it} in each ${g}. ${c} ${it} are used. How many ${it} are left?`, a * b - c, `${a} * ${b} - ${c}`, "Total first, then take away.", [`${a} × ${b} = ${a * b}.`, `${a * b} − ${c} = ${a * b - c}.`, `${a * b - c} ${it} are left.`]); },
  (r) => { const f = r.pick([6, 7, 8, 9]), t = f * r.int(4, 9); return num(`A ribbon ${t} cm long is cut into pieces of ${f} cm. How many pieces are there?`, t / f, `${t} // ${f}`, `Write n × ${f} = ${t}.`, [`n × ${f} = ${t}.`, `${t} ÷ ${f} = ${t / f}.`, `There are ${t / f} pieces.`], { unit: "pieces" }); },
];

export const r3 = [
  (r) => { const a = r.int(3, 9), b = r.int(3, 9), c = r.int(3, 9), v = r.pick(L); return num(`${v} = ${a} × ${b} + ${c}. What is ${v}?`, a * b + c, `${a} * ${b} + ${c}`, "Multiply first, then add.", [`${a} × ${b} = ${a * b}.`, `${a * b} + ${c} = ${a * b + c}.`]); },
  (r) => { const a = r.int(4, 9), b = r.int(4, 9), c = r.int(3, 9); const [g, gs, it] = ctx(r); const n1 = nm(r); return num(`${n1} had some ${it}, then got ${a} more ${gs} with ${b} in each ${g}. Now ${n1} has ${a * b + c}. How many ${it} did ${n1} have at the start?`, c, `${c}`, "Find the new ones first, then take them from the total.", [`New ones: ${a} × ${b} = ${a * b}.`, `${a * b + c} − ${a * b} = ${c}.`, `${n1} started with ${c}.`]); },
  (r) => { const a = r.int(3, 9), b = r.int(6, 9), k = r.int(2, 5), p = a * b; return num(`${p} cards are shared equally among ${a} children. Then each child gives ${k} cards to a teacher. How many cards does each child have now?`, b - k, `${p} // ${a} - ${k}`, "Share first, then take away.", [`${p} ÷ ${a} = ${b}.`, `${b} − ${k} = ${b - k}.`]); },
  (r) => { const a = r.pick([12, 16, 18, 20, 24, 30, 36, 40, 48]); let c = 0; for (let i = 1; i <= a; i++) if (a % i === 0) c++; return num(`${a} chairs are put in equal rows with none left over. How many different row lengths are possible? (A row of 1 chair counts.)`, c, `sum(1 for i in range(1, ${a} + 1) if ${a} % i == 0)`, `List the pairs of numbers that multiply to ${a}.`, [`List the factors of ${a}.`, `There are ${c} different row lengths.`]); },
  (r) => { const a = r.int(4, 9), c = r.int(3, 6); const [n1, n2] = two(r); return num(`${n1} has ${a} stamps. ${n2} has ${c} times as many as ${n1}. How many more stamps does ${n2} have than ${n1}?`, a * c - a, `${a} * ${c} - ${a}`, "Find the bigger number first, then compare.", [`${n2} has ${c} × ${a} = ${a * c} stamps.`, `${a * c} − ${a} = ${a * c - a}.`, `${n2} has ${a * c - a} more.`]); },
  (r) => { const [a, b, p] = fct(r, 5, 9); const bad = p + r.pick([-2, 2, 3, 5]); return num(`${nm(r)} says n × ${a} = ${p} means n = ${bad}. What is the correct value of n?`, b, `${p} // ${a}`, "Divide the total by the known number.", [`n = ${p} ÷ ${a}.`, `n = ${b}.`]); },
  (r) => { const a = r.int(3, 8), b = r.int(3, 8), c = r.int(2, 6); const t = a * b + a * c; return num(`${a} children each have ${b} red and ${c} blue beads. How many beads is that altogether?`, t, `${a} * ${b} + ${a} * ${c}`, "Find the red beads and the blue beads.", [`Red: ${a} × ${b} = ${a * b}.`, `Blue: ${a} × ${c} = ${a * c}.`, `${a * b} + ${a * c} = ${t}.`]); },
  (r) => { const [a, b, p] = fct(r, 4, 9); return choice(r, `Which story matches ${p} ÷ ${a} = ${b}?`, `${p} cards are shared equally among ${a} children, so each gets ${b}.`, [`${a} children each get ${p} cards, so there are ${b} cards.`, `${p} cards are added to ${a} cards to make ${b} cards.`, `${a} groups of ${b} cards make ${p + 1} cards.`], "Division shares a total into equal groups.", [`${p} is the total.`, `${a} is the number of groups.`, `${b} is the amount in each group.`]); },
  (r) => { const a = r.int(2, 4), b = r.int(5, 9), c = r.int(3, 8), cost = r.pick([2, 3, 4, 5]); const n1 = nm(r); const t = (a * b + c) * cost; return num(`${n1} buys ${a} packs of ${b} pens and ${c} single pens. Each pen costs ฿${cost}. How much does ${n1} pay in baht?`, t, `(${a} * ${b} + ${c}) * ${cost}`, "Count all the pens first.", [`Pens: ${a} × ${b} + ${c} = ${a * b + c}.`, `${a * b + c} × ${cost} = ${t}.`, `The cost is ฿${t}.`], { unit: "baht" }); },
  (r) => { const b = r.int(4, 9), a = r.int(3, 6), k = r.int(2, 5); const n1 = nm(r); return num(`${n1} makes ${a} bracelets with ${b} beads each. ${n1} uses ${k} more beads for a necklace. How many beads does ${n1} use altogether?`, a * b + k, `${a} * ${b} + ${k}`, "Bracelets first, then the necklace.", [`${a} × ${b} = ${a * b}.`, `${a * b} + ${k} = ${a * b + k}.`]); },
  (r) => { const [a, b] = r.pick([[6, 4], [8, 5], [7, 6], [9, 4], [8, 7]]); const e = r.pick([0, 1, 2]); const t = a * b + e; return word(`Can ${t} sweets be shared equally among ${a} children with none left over? Type yes or no.`, [e === 0 ? "yes" : "no"], `Divide ${t} by ${a} and look for a remainder.`, e === 0 ? [`${t} ÷ ${a} = ${b} exactly.`, "There is no remainder, so the answer is yes."] : [`${t} ÷ ${a} = ${b} remainder ${e}.`, "There is a remainder, so the answer is no."]); },
];

export const r4 = [
  (r) => { const [a, b, p] = fct(r, 4, 9); const v = r.pick(L); return num(`${p} ÷ ${v} = ${b}. What is ${v}?`, a, `${p} // ${b}`, "Think of the fact family.", [`${p} ÷ ${v} = ${b} means ${v} × ${b} = ${p}.`, `${v} = ${a}.`]); },
  (r) => { const [a, b, p] = fct(r, 4, 9); return num(`Solve n ÷ ${a} = ${b}.`, p, `${a} * ${b}`, "Multiply to undo the division.", [`n ÷ ${a} = ${b}, so n = ${a} × ${b}.`, `n = ${p}.`]); },
  (r) => { const a = r.int(4, 9), b = r.int(6, 9), c = r.int(3, 9); const [g, gs, it] = ctx(r); return num(`A shop has ${a} ${gs} with ${b} ${it} in each ${g}. It sells ${c} ${it}. How many ${it} are left?`, a * b - c, `${a} * ${b} - ${c}`, "Total first, then take away.", [`${a} × ${b} = ${a * b}.`, `${a * b} − ${c} = ${a * b - c}.`]); },
  (r) => { const a = r.int(3, 9), k = r.int(3, 6); const [n1, n2] = two(r); return num(`${n1} has ${a} stickers. ${n2} has ${k} times as many. How many stickers do they have together?`, a + k * a, `${a} + ${k} * ${a}`, "Find the bigger number first.", [`${n2} has ${k} × ${a} = ${k * a}.`, `${a} + ${k * a} = ${a + k * a}.`]); },
  (r) => { const a = r.int(6, 9), b = r.int(6, 9); const p = a * b; return ch4(r, `Which equation matches the story? ${p} sweets are put in bags of ${a}, and n bags are filled.`, `n × ${a} = ${p}`, [`n + ${a} = ${p}`, `${a} × ${p} = n`, `n ÷ ${p} = ${a}`], "Number of bags times the sweets in a bag is the total.", [`n bags of ${a} sweets make ${p} sweets.`, `n × ${a} = ${p}.`]); },
  once((r) => { const b = r.int(4, 9); return word(`Fah solves 7 × n = ${7 * b} and writes n = ${7 * b - 7}. Which operation should she have used? Type multiply or divide.`, ["divide", "divided", "division"], "7 × n = total, so how do you find n?", [`7 × n = ${7 * b}, so n = ${7 * b} ÷ 7.`, `n = ${b}.`, "She should have divided."]); }),
  (r) => { const a = r.int(4, 9), b = r.int(4, 9), k = r.int(2, 5); const t = a * b; return num(`There are ${a} tables with ${b} children at each table. ${k} children leave. How many children are left?`, t - k, `${a} * ${b} - ${k}`, "Find the total, then subtract.", [`${a} × ${b} = ${t}.`, `${t} − ${k} = ${t - k}.`]); },
  (r) => { const x = r.int(2400, 7899); const rr = Math.round(x / 100) * 100; return num(`Round ${x.toLocaleString("en-US")} to the nearest 100.`, rr, `round(${x} / 100) * 100`, "Look at the tens digit.", [`The tens digit decides whether to round up or down.`, `${x.toLocaleString("en-US")} rounds to ${rr.toLocaleString("en-US")}.`]); },
  (r) => { const a = r.int(4, 9), b = r.int(4, 9), c = r.int(3, 9); return num(`Work out n when n = ${a} × ${b} + ${c}.`, a * b + c, `${a} * ${b} + ${c}`, "Multiplication first.", [`${a} × ${b} = ${a * b}.`, `${a * b} + ${c} = ${a * b + c}.`]); },
  (r) => { const t = r.pick([24, 36, 48]); const [n] = two(r); let c = 0; for (let i = 1; i <= t; i++) if (t % i === 0) c++; return ch4(r, `${n} sets out ${t} chairs in equal rows with none left over. How many different row lengths can ${n} use?`, c, [c - 1, c + 1, c + 2], `List every pair of numbers that multiply to ${t}.`, [`List the factor pairs of ${t}.`, `There are ${c} row lengths.`]); },
  (r) => { const a = r.int(3, 6), b = r.int(6, 9), x = r.int(2, 5); return num(`${a} friends share ${a * b} marbles equally. Each friend then gives ${x} marbles away. How many marbles does each friend have left?`, b - x, `${b} - ${x}`, "Share first, then subtract.", [`${a * b} ÷ ${a} = ${b}.`, `${b} − ${x} = ${b - x}.`]); },
  (r) => { const a = r.int(3, 6), n = r.int(5, 9); const t = a * n * 2; return num(`A farmer packs ${t} eggs into boxes of ${n * 2}. How many boxes does the farmer fill?`, a, `${t} // ${n * 2}`, "Write n × box size = total.", [`n × ${n * 2} = ${t}.`, `${t} ÷ ${n * 2} = ${a}.`]); },
];
