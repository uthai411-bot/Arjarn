// t21: number patterns, rules, ordered pairs and graphs in the first quadrant
import { num, word, choice, mc, ch4, nm, two, tbl, sep, dec, nz, R, gridPtsSvg } from "./g5-math-new-lib.mjs";

export const topic = {
  title: "Patterns and ordered pairs",
  goals: [
    "Make two number patterns from two rules and compare matching terms",
    "Write the pairs as ordered pairs and plot them in the first quadrant",
    "Read coordinates from a graph, putting the x-number before the y-number",
    "Use a rule to predict a number far along a pattern and to work backwards",
  ],
  standard: "CCSS 5.OA.3 (generate two numerical patterns using two given rules; form ordered pairs and graph them on the coordinate plane) and 5.G.1, 5.G.2 (coordinate system, plotting points in the first quadrant); NC Y6 Maths: generate and describe linear number sequences; describe positions on the first quadrant",
  lesson: [
    { type: "text", text: "A rule can make a pattern of numbers. Rule A is 'start at 0 and add 3 each time': 0, 3, 6, 9, 12. Rule B is 'start at 0 and add 6 each time': 0, 6, 12, 18, 24. Put the two patterns side by side and compare the matching numbers. The first terms are 0 and 0. Then 3 and 6, then 6 and 12, then 9 and 18, then 12 and 24. Every number in Rule B is twice the matching number in Rule A, because Rule B adds twice as much each time." },
    { type: "text", text: "A matching pair of numbers can be written as an **ordered pair** (x, y). Order matters: the first number x says how far to go across (along the x-axis), and the second number y says how far to go up (along the y-axis). The pair (3, 6) means 3 across and 6 up. The pair (6, 3) is a different point. The place where the axes meet is the **origin**, (0, 0)." },
    { type: "figure", svg: gridPtsSvg(10, [{ x: 0, y: 0 }, { x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 6 }, { x: 4, y: 8 }, { x: 5, y: 10, label: "(5, 10)" }], true), alt: "A graph with x across and y up. Points at (0, 0), (1, 2), (2, 4), (3, 6), (4, 8) and (5, 10) lie on a straight line rising from the origin." },
    { type: "terms", terms: [{ term: "ordered pair", meaning: "Two numbers (x, y) that give a position. The order matters." }, { term: "coordinates", meaning: "The numbers in an ordered pair. The x-coordinate is across and the y-coordinate is up." }, { term: "origin", meaning: "The point (0, 0), where the x-axis and y-axis meet." }, { term: "term", meaning: "One number in a pattern. 'The 4th term' is the fourth number." }] },
    { type: "example", title: "Rule A: start at 0, add 2. Rule B: start at 0, add 4. Make ordered pairs and describe the pattern", steps: ["Rule A: 0, 2, 4, 6, 8. Rule B: 0, 4, 8, 12, 16.", "Ordered pairs (A, B): (0, 0), (2, 4), (4, 8), (6, 12), (8, 16).", "Each y is twice its x, so the points lie on a straight line.", "Next pair: A = 10, B = 20, so (10, 20)."] },
    { type: "text", text: "A function machine is another way to see a rule. You put a number in (the input), the machine does the same steps every time, and a number comes out (the output). Machine: 'multiply by 3, then add 1'. Input 1 gives 4, input 2 gives 7, input 3 gives 10 and input 4 gives 13. The ordered pairs (1, 4), (2, 7), (3, 10), (4, 13) make a straight line going up, but it does not pass through the origin, because the '+ 1' lifts it." },
    { type: "example", title: "Use the machine 'multiply by 3, then add 1'", steps: ["Input 5: 5 × 3 = 15, then 15 + 1 = 16. The ordered pair is (5, 16).", "Output 22: work backwards. Undo the + 1: 22 − 1 = 21. Undo the × 3: 21 ÷ 3 = 7. The input was 7.", "Check: 7 × 3 + 1 = 22.", "Predict the output for input 20: 20 × 3 + 1 = 61, without listing every term."] },
    { type: "example", title: "Mali saves ฿5 a week and Ton saves ฿10 a week, both starting from 0. Compare their savings", steps: ["Mali after 1, 2, 3, 4, 5, 6 weeks: 5, 10, 15, 20, 25, 30.", "Ton after the same weeks: 10, 20, 30, 40, 50, 60.", "Ordered pairs (Mali, Ton): (5, 10), (10, 20), (15, 30), (20, 40).", "Ton always has twice as much. After 6 weeks Ton has 60 − 30 = ฿30 more."] },
    { type: "tip", text: "Common mistakes. (1) Putting y before x: (2, 7) is 2 across and 7 up, not 7 across and 2 up. A good memory trick is 'along the corridor, then up the stairs'. (2) Joining the points in the wrong order or forgetting that the pattern often starts at 0. (3) Using the wrong operation to work backwards: undo the last step first. (4) Calling a pattern 'times 2' when it really 'adds 2'. Test your rule on two or three terms." },
    { type: "text", text: "Go further: if the numbers in a rule go up by the same amount each time, the points are always in a straight line. The steeper the line, the bigger the amount added each time. You can use the line to predict numbers beyond the ones you plotted. Always check a prediction against the rule." },
    { type: "think", text: "If Rule B adds three times as much as Rule A each time, how would the points of the ordered pairs (A, B) look on a graph? What would the 10th pair be if Rule A adds 2?" },
  ],
  practice: [
    num("Rule A: start at 0, add 3. Complete the pattern: 0, 3, 6, 9, ___", 12, "9 + 3", "Add 3 to the last number.", ["9 + 3 = 12."]),
    num("Rule B: start at 0, add 6. Complete the pattern: 0, 6, 12, 18, ___", 24, "18 + 6", "Add 6 to the last number.", ["18 + 6 = 24."]),
    mc("Rule A is 0, 3, 6, 9, 12. Rule B is 0, 6, 12, 18, 24. How is each number in Rule B related to the matching number in Rule A?", ["It is twice as big", "It is 3 more", "It is half as big", "It is the same"], 0, "Compare 6 with 3, then 12 with 6.", ["6 is twice 3, 12 is twice 6 and 18 is twice 9.", "Each number in Rule B is twice the matching number in Rule A."]),
    num("In the ordered pair (4, 9), the x-coordinate is ___", 4, "4", "The first number is the x-coordinate.", ["In (x, y) the x-coordinate comes first.", "The x-coordinate is 4."]),
    mc("Which ordered pair means 2 across and 7 up?", ["(7, 2)", "(2, 7)", "(9, 0)", "(0, 9)"], 1, "Across (x) first, then up (y).", ["2 across is x = 2 and 7 up is y = 7.", "The ordered pair is (2, 7)."]),
    num("Look at the graph. Point A is at (4, ___)", 8, "8", "Read how far up the point is.", ["Go along to 4 on the x-axis, then up to the point.", "The point is at 8 on the y-axis, so A is (4, 8)."], { figure: gridPtsSvg(10, [{ x: 4, y: 8, label: "A" }]), figureAlt: "A grid with x across and y up from 0 to 10. Point A is at 4 across and 8 up." }),
    num("A machine multiplies the input by 3 and then adds 1. The input is 5. What is the output?", 16, "5 * 3 + 1", "Multiply first, then add.", ["5 × 3 = 15.", "15 + 1 = 16."]),
    num("A machine multiplies the input by 4 and then subtracts 2. The input is 6. What is the output?", 22, "6 * 4 - 2", "Multiply first, then subtract.", ["6 × 4 = 24.", "24 − 2 = 22."]),
    num("A machine multiplies the input by 3 and then adds 1. The output is 22. What was the input?", 7, "(22 - 1) / 3", "Work backwards. Undo the last step first.", ["Undo + 1: 22 − 1 = 21.", "Undo × 3: 21 ÷ 3 = 7.", "The input was 7."]),
    num("Mali saves ฿5 a week and Ton saves ฿10 a week, both starting from 0. After 6 weeks, how many more baht has Ton saved than Mali?", 30, "6 * 10 - 6 * 5", "Find each total after 6 weeks.", ["Mali: 6 × 5 = 30. Ton: 6 × 10 = 60.", "60 − 30 = 30.", "Ton has saved ฿30 more."], { unit: "baht" }),
    mc("The points (1, 2), (2, 4) and (3, 6) are on a line. Which point is also on it?", ["(4, 8)", "(4, 6)", "(5, 8)", "(6, 9)"], 0, "Each y is twice its x.", ["y = 2 × x for the three points.", "For x = 4, y = 8.", "So (4, 8) is on the line."]),
    num("The pairs (1, 5), (2, 10) and (3, 15) follow a rule. Each y is ___ times its x.", 5, "5", "Divide y by x.", ["5 ÷ 1 = 5, 10 ÷ 2 = 5 and 15 ÷ 3 = 5.", "Each y is 5 times its x."]),
    num("A pattern starts at 2 and adds 5 each time: the pairs are (1, 2), (2, 7), (3, 12). What is y when x = 6?", 27, "2 + 5 * 5", "From x = 1 to x = 6 there are 5 steps of adding 5.", ["Five steps of 5 is 25.", "2 + 25 = 27.", "So y = 27 when x = 6."]),
    num("Rule: start at 0, add 4. How many terms are there up to 20, counting the start? (0, 4, 8, ...)", 6, "20 // 4 + 1", "List them: 0, 4, 8, 12, 16, 20.", ["0, 4, 8, 12, 16, 20.", "That is 6 terms."]),
  ],
  check: [
    num("Rule A: start at 0, add 4. Rule B: start at 0, add 8. After 5 steps, Rule A is 20. What is Rule B?", 40, "5 * 8", "Rule B adds 8 five times.", ["Rule B: 8, 16, 24, 32, 40.", "After 5 steps Rule B is 40."]),
    num("A machine multiplies the input by 5 and then subtracts 3. The input is 7. What is the output?", 32, "7 * 5 - 3", "Multiply first, then subtract.", ["7 × 5 = 35.", "35 − 3 = 32."]),
  ],
  quest: "The Treasure Map Pattern",
  story: {
    hook: [
      { who: "Fah", text: "The treasure map says: go 3 across and 6 up, then 6 across and 12 up.", mood: "curious" },
      { who: "Krit", text: "The next marker will be 9 across. How far up?", mood: "curious" },
      { who: "Bit", text: "I walked 6 up and 3 across. Now I am in the swamp.", mood: "sad" },
    ],
    ending: [
      { who: "Fah", text: "Across first, then up. The pairs are (3, 6), (6, 12), (9, 18).", mood: "excited" },
      { who: "Krit", text: "Each 'up' is twice the 'across'. So 9 across means 18 up.", mood: "excited" },
      { who: "Bit", text: "I have drained the swamp and found the chest. Sorry, boss.", mood: "calm" },
      { who: "teacher", text: "You spotted the pattern, then used it to predict. That is exactly what mathematicians do.", mood: "excited" },
    ],
  },
  facts: ["The coordinate grid is often called the Cartesian plane after the French thinker René Descartes, who is said to have thought of it about 400 years ago.", "Every pixel on a phone screen has an ordered pair that tells the phone where to colour it."],
};

const names = ["Mali", "Ton", "Fah", "Krit", "Nok", "Pim", "Ben", "Mia"];

const pts = (r, n, maxv, spread = true) => {
  const used = new Set(), out = [];
  while (out.length < n) {
    const x = r.int(1, maxv), y = r.int(1, maxv), k = `${x},${y}`;
    if (used.has(k) || (spread && out.some((o) => o.x === x || o.y === y))) continue;
    used.add(k);
    out.push({ x, y, label: "ABCD"[out.length] });
  }
  return out;
};

export const r2 = [
  (r) => { const a = r.int(2, 9), k = r.int(4, 8); return num(`Rule: start at 0 and add ${a} each time. What is the number after ${k} steps?`, a * k, `${a} * ${k}`, `${k} steps of ${a}.`, [`${k} × ${a} = ${a * k}.`]); },
  (r) => { const a = r.int(2, 6), m = r.int(2, 4), k = r.int(3, 7); return num(`Rule A: start at 0, add ${a}. Rule B: start at 0, add ${a * m}. After ${k} steps Rule A is ${a * k}. What is Rule B?`, a * m * k, `${a * m * k}`, `Rule B adds ${a * m} each step.`, [`${k} × ${a * m} = ${a * m * k}.`, `Check: ${a * m * k} is ${m} times ${a * k}.`]); },
  (r) => { const x = r.int(1, 9), y = r.int(1, 9); return num(`In the ordered pair (${x}, ${y}), how many units across is the point?`, x, `${x}`, "Across is the x-coordinate, which comes first.", [`The x-coordinate is ${x}.`]); },
  (r) => { const x = r.int(1, 9), y = r.int(1, 9); if (x === y) return null; return choice(r, `Which ordered pair means ${x} across and ${y} up?`, `(${x}, ${y})`, [`(${y}, ${x})`, `(${x + y}, 0)`, `(0, ${x + y})`], "Across (x) first, then up (y).", [`Across is x = ${x} and up is y = ${y}.`, `The ordered pair is (${x}, ${y}).`]); },
  (r) => { const p = pts(r, 3, 9), q = r.pick(p); return num(`Look at the graph. What is the y-coordinate of point ${q.label}?`, q.y, `${q.y}`, "Find the point, then read across to the y-axis.", [`Point ${q.label} is at (${q.x}, ${q.y}).`, `The y-coordinate is ${q.y}.`], { figure: gridPtsSvg(10, p), figureAlt: `A grid with x across and y up from 0 to 10. Points ${p.map((o) => `${o.label} at (${o.x}, ${o.y})`).join(", ")}.` }); },
  (r) => { const p = pts(r, 3, 9), q = r.pick(p); return num(`Look at the graph. What is the x-coordinate of point ${q.label}?`, q.x, `${q.x}`, "Find the point, then read down to the x-axis.", [`Point ${q.label} is at (${q.x}, ${q.y}).`, `The x-coordinate is ${q.x}.`], { figure: gridPtsSvg(10, p), figureAlt: `A grid with x across and y up from 0 to 10. Points ${p.map((o) => `${o.label} at (${o.x}, ${o.y})`).join(", ")}.` }); },
  (r) => { const a = r.int(2, 6), b = r.int(1, 5), x = r.int(3, 9); return num(`A machine multiplies the input by ${a} and then adds ${b}. The input is ${x}. What is the output?`, a * x + b, `${a} * ${x} + ${b}`, "Multiply first, then add.", [`${x} × ${a} = ${a * x}.`, `${a * x} + ${b} = ${a * x + b}.`]); },
  (r) => { const a = r.int(2, 6), b = r.int(1, 5), x = r.int(3, 12); return num(`A machine multiplies the input by ${a} and then adds ${b}. The output is ${a * x + b}. What was the input?`, x, `${x}`, "Work backwards: undo the addition first.", [`${a * x + b} − ${b} = ${a * x}.`, `${a * x} ÷ ${a} = ${x}.`]); },
  (r) => { const [u, v] = two(r), a = r.int(2, 8), m = r.int(2, 3), k = r.int(4, 9); return num(`${u} saves ฿${a} a week and ${v} saves ฿${a * m} a week, both starting from 0. After ${k} weeks, how many more baht has ${v} saved than ${u}?`, a * (m - 1) * k, `${k} * ${a * m} - ${k} * ${a}`, "Find each total after the weeks.", [`${u}: ${k} × ${a} = ${a * k}. ${v}: ${k} × ${a * m} = ${a * m * k}.`, `${a * m * k} − ${a * k} = ${a * (m - 1) * k}.`], { unit: "baht" }); },
  (r) => { const m = r.int(2, 9); return num(`The pairs (1, ${m}), (2, ${2 * m}) and (3, ${3 * m}) follow a rule. Each y is ___ times its x.`, m, `${m}`, "Divide y by x.", [`${m} ÷ 1 = ${m}, ${2 * m} ÷ 2 = ${m}.`, `Each y is ${m} times its x.`]); },
];

export const r3 = [
  (r) => { const a = r.int(2, 6), b = r.int(2, 6), k = r.int(4, 9); if (a === b) return null; return num(`Rule A: start at 0, add ${a}. Rule B: start at 0, add ${b}. After ${k} steps, how much bigger is Rule ${b > a ? "B" : "A"} than Rule ${b > a ? "A" : "B"}?`, Math.abs(a - b) * k, `${Math.abs(a - b) * k}`, "Find both numbers after the steps.", [`A = ${a * k}, B = ${b * k}.`, `The difference is ${Math.abs(a - b) * k}.`]); },
  (r) => { const m = r.int(2, 6), x = r.int(5, 9); const pts4 = [1, 2, 3, 4].map((i) => ({ x: i, y: i * m })); return num(`The points on the graph lie on a straight line from the origin. What is the y-coordinate of the point with x = ${x}?`, m * x, `${m * x}`, "Find the rule from the points first.", [`The points are (1, ${m}), (2, ${2 * m}), (3, ${3 * m}), (4, ${4 * m}), so y = ${m} × x.`, `For x = ${x}, y = ${m * x}.`], { figure: gridPtsSvg(Math.max(10, 4 * m + 2) > 20 ? 24 : Math.max(10, 4 * m + 2), pts4, true), figureAlt: `A graph with points (1, ${m}), (2, ${2 * m}), (3, ${3 * m}) and (4, ${4 * m}) joined by a straight line.` }); },
  (r) => { const a = r.int(2, 5), b = r.int(1, 6), x = r.int(8, 20); return num(`The pairs follow the rule 'y = ${a} × x + ${b}'. What is y when x = ${x}?`, a * x + b, `${a} * ${x} + ${b}`, "Multiply first, then add.", [`${a} × ${x} = ${a * x}.`, `${a * x} + ${b} = ${a * x + b}.`]); },
  (r) => { const a = r.int(2, 5), b = r.int(1, 6), x = r.int(8, 15); const xs = [1, 2, 3, 4]; return num(`The table shows pairs from a rule. What is y when x = ${x}?`, a * x + b, `${a} * ${x} + ${b}`, "Find how much y goes up each time, then the starting value.", [`y goes up by ${a} each time x goes up by 1.`, `The rule is y = ${a} × x + ${b}.`, `For x = ${x}, y = ${a * x + b}.`], { table: { header: ["x", ...xs.map(String)], rows: [["y", ...xs.map((i) => String(a * i + b))]] } }); },
  (r) => { const a = r.int(2, 6), b = r.int(1, 8), x = r.int(6, 20); return num(`A machine multiplies by ${a} and then adds ${b}. The output is ${a * x + b}. What was the input?`, x, `${x}`, "Undo the last step first.", [`${a * x + b} − ${b} = ${a * x}.`, `${a * x} ÷ ${a} = ${x}.`]); },
  (r) => { const a = r.pick([20, 25, 30, 35]), b = r.pick([5, 6, 8]), k = r.int(6, 15), who = r.pick(names); return num(`A taxi charges ฿${a} to start and then ฿${b} for each kilometre. How much does a ride of ${k} km cost, in baht?`, a + b * k, `${a} + ${b} * ${k}`, "Multiply the distance by the price per kilometre, then add the start charge.", [`${b} × ${k} = ${b * k}.`, `${a} + ${b * k} = ${a + b * k}.`], { unit: "baht" }); },
  (r) => { const [u] = two(r), x = r.int(2, 8), y = r.int(2, 9); if (x === y) return null; return num(`${u} says the point ${x} across and ${y} up is (${y}, ${x}). What should its y-coordinate be?`, y, `${y}`, "Across (x) first, then up (y).", [`${x} across is x = ${x}. ${y} up is y = ${y}.`, `The point is (${x}, ${y}), so y = ${y}.`]); },
  (r) => { const m = r.int(2, 8), x1 = r.int(1, 4), x2 = r.int(5, 9); return num(`Two points on a line are (${x1}, ${m * x1}) and (${x2}, ${m * x2}). By how much does y go up each time x goes up by 1?`, m, `${m}`, "Divide the change in y by the change in x.", [`y changes by ${m * x2} − ${m * x1} = ${m * (x2 - x1)}.`, `x changes by ${x2 - x1}.`, `${m * (x2 - x1)} ÷ ${x2 - x1} = ${m}.`]); },
  (r) => { const a = r.int(2, 5), b = r.int(1, 5); return choice(r, `Which rule makes the pairs (1, ${a + b}), (2, ${2 * a + b}) and (3, ${3 * a + b})?`, `Multiply x by ${a}, then add ${b}`, [`Multiply x by ${a + b}`, `Add ${a} to x, then multiply by ${b}`, `Multiply x by ${b}, then add ${a}`], "Test each rule on the first pair.", [`y goes up by ${a} each time, so the rule multiplies x by ${a}.`, `x = 1 gives ${a} so we must add ${b} to reach ${a + b}.`]); },
];

const mixed = [
  (r) => { const a = r.int(4, 12), b = r.int(2, 9); return num(`A parallelogram has a base of ${a} cm and a height of ${b} cm. What is its area, in square centimetres?`, a * b, `${a} * ${b}`, "Area = base × height.", [`${a} × ${b} = ${a * b}.`], { unit: "cm²" }); },
  (r) => { const a = r.int(2, 9), q = r.int(11, 49); return num(`${a * q * 12} ÷ 12 = ___`, a * q, `${a * q * 12} // 12`, "Use long division.", [`${a * q * 12} ÷ 12 = ${a * q}.`]); },
  (r) => { const p = r.pick([10, 20, 25, 50]), a = r.int(2, 9) * 40; return num(`Find ${p}% of ${a}.`, (p * a) / 100, `${p} * ${a} / 100`, "Use a fraction or 10% first.", [`${p}% of ${a} = ${(p * a) / 100}.`]); },
];

export const r4 = [
  (r) => { const a = r.int(2, 9), b = r.int(2, 4), k = r.int(6, 15); return num(`Rule A: start at 0, add ${a}. Rule B: start at 0, add ${a * b}. After ${k} steps, what is Rule B?`, a * b * k, `${a * b * k}`, "Rule B adds more each step.", [`${k} × ${a * b} = ${a * b * k}.`]); },
  (r) => { const a = r.int(2, 6), b = r.int(1, 9), x = r.int(10, 40); return num(`A machine multiplies by ${a} and then adds ${b}. What is the output when the input is ${x}?`, a * x + b, `${a} * ${x} + ${b}`, "Multiply, then add.", [`${a} × ${x} = ${a * x}.`, `${a * x} + ${b} = ${a * x + b}.`]); },
  (r) => { const a = r.int(2, 6), b = r.int(1, 9), x = r.int(10, 40); return num(`A machine multiplies by ${a} and then adds ${b}. The output is ${a * x + b}. What was the input?`, x, `${x}`, "Work backwards.", [`${a * x + b} − ${b} = ${a * x}.`, `${a * x} ÷ ${a} = ${x}.`]); },
  (r) => { const p = pts(r, 3, 9), q = r.pick(p); return num(`Read the graph. Point ${q.label} is at (${q.x}, y). What is y?`, q.y, `${q.y}`, "Find the point and read up to the y-axis.", [`Point ${q.label} is at (${q.x}, ${q.y}).`], { figure: gridPtsSvg(10, p), figureAlt: `A grid with x across and y up from 0 to 10. Points ${p.map((o) => `${o.label} at (${o.x}, ${o.y})`).join(", ")}.` }); },
  (r) => { const a = r.int(3, 9), b = r.int(2, 9); if (a === b) return null; return ch4(r, `Which point is ${a} across and ${b} up?`, `(${a}, ${b})`, [`(${b}, ${a})`, `(${a + b}, 0)`, `(0, ${a + b})`], "x first, then y.", [`x = ${a} and y = ${b}.`]); },
  (r) => { const a = r.pick([20, 25, 30, 35]), b = r.pick([5, 6, 8]), k = r.int(6, 15); const total = a + b * k; return num(`A taxi charges ฿${a} to start plus ฿${b} for each kilometre. A ride costs ฿${total}. How many kilometres was the ride?`, k, `${k}`, "Take off the start charge, then divide.", [`${total} − ${a} = ${b * k}.`, `${b * k} ÷ ${b} = ${k}.`]); },
  (r) => { const a = r.int(2, 5), b = r.int(1, 6); return ch4(r, `The pairs (1, ${a + b}), (2, ${2 * a + b}), (3, ${3 * a + b}) follow which rule?`, `y = ${a} × x + ${b}`, [`y = ${a + b} × x`, `y = x + ${a + b}`, `y = ${b} × x + ${a}`], "Check each rule on x = 1 and x = 2.", [`y goes up by ${a} each time, so multiply x by ${a}.`, `At x = 1, ${a} + ${b} = ${a + b}. The rule is y = ${a} × x + ${b}.`]); },
  (r) => { const a = r.int(2, 6), b = r.int(1, 6), xs = [1, 2, 3, 4], x = r.int(12, 30); return num(`The table shows a pattern. Find y when x = ${x}.`, a * x + b, `${a} * ${x} + ${b}`, "Find the rule from the table.", [`y goes up by ${a} each time x goes up by 1, and y = ${a + b} when x = 1.`, `The rule is y = ${a} × x + ${b}.`, `y = ${a * x + b} when x = ${x}.`], { table: { header: ["x", ...xs.map(String)], rows: [["y", ...xs.map((i) => String(a * i + b))]] } }); },
  (r) => { const [u] = two(r), a = r.int(3, 9), b = r.int(2, 9); if (a === b) return null; return num(`${u} wants to plot the point (${a}, ${b}). ${u} goes ${b} across and ${a} up. How many units to the right should ${u} actually go?`, a, `${a}`, "x is the first number.", [`The x-coordinate is ${a}, so go ${a} to the right.`, `Then go ${b} up.`]); },
  mixed[0], mixed[1], mixed[2],
];
