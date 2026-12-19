// Round makers for g1-math t18 (odd/even, 3s, fast facts) and t19 (comparing lengths).
import { n, ch3, ch4, word, THINGS, cap, iterFig, barsFig } from "./g1-math-new-lib.mjs";

const NM = ["Mali", "Ton", "Fah", "Krit", "Ana", "Leo", "Sam", "Mia", "Nok", "Ben", "Pim", "Jay"];
const pickName = (r) => r.pick(NM);
const two = (r) => {
  const a = pickName(r);
  let b = pickName(r);
  while (b === a) b = pickName(r);
  return [a, b];
};
const par = (v) => (v % 2 ? "odd" : "even");
const ord = (k) => `${k}${k === 1 ? "st" : k === 2 ? "nd" : k === 3 ? "rd" : "th"}`;

// ===================================================================== t18
const t18 = {
  2: [
    (r) => { const a = r.int(10, 99); return word(`Is ${a} odd or even?`, [par(a)], "Look at the last digit.", [`${a} ends in ${a % 10}.`, `${a} is ${par(a)}.`]); },
    (r) => { const odd = r.int(5, 49) * 2 + 1; const ev = [r.int(5, 49) * 2, r.int(5, 49) * 2, r.int(5, 49) * 2]; return ch4(r, "Which number is odd?", `${odd}`, ev, "Odd numbers end in 1, 3, 5, 7 or 9.", [`${odd} ends in ${odd % 10}.`, `${odd} is odd.`]); },
    (r) => { const k = r.int(0, 9); return n(`Count in 3s: ${3 * k}, ${3 * k + 3}, ${3 * k + 6}, ___`, `${3 * k + 9}`, "Add 3 each time.", [`${3 * k + 6} + 3 = ${3 * k + 9}.`, `The answer is ${3 * k + 9}.`]); },
    (r) => { const k = r.int(0, 10); return n(`Count in 3s: ${3 * k}, ___, ${3 * k + 6}`, `${3 * k + 3}`, "What is one jump of 3 from the first number?", [`${3 * k} + 3 = ${3 * k + 3}.`, `The missing number is ${3 * k + 3}.`]); },
    (r) => { const k = r.int(3, 12); return n(`Count back in 3s: ${3 * k}, ${3 * k - 3}, ${3 * k - 6}, ___`, `${3 * k - 9}`, "Take 3 away each time.", [`${3 * k - 6} − 3 = ${3 * k - 9}.`, `The answer is ${3 * k - 9}.`]); },
    (r) => { const m = r.int(2, 12); return ch4(r, "Which number is in the 3s count?", `${3 * m}`, [`${3 * m + 1}`, `${3 * m + 2}`, `${3 * m - 1}`], "Count in 3s to check each one.", [`The 3s count includes ${3 * m}.`, `${3 * m} is in the 3s count.`]); },
    (r) => { const a = r.int(2, 10); return n(`${a} × 10 = ___`, `${a}*10`, "Put a 0 after the number.", [`${a} tens make ${a * 10}.`, `${a} × 10 = ${a * 10}.`]); },
    (r) => { const a = r.int(3, 10); return n(`${a} × 2 = ___`, `${a}*2`, "Double the number.", [`Double ${a} is ${a * 2}.`, `${a} × 2 = ${a * 2}.`]); },
    (r) => { const a = r.int(3, 10); return n(`${a} × 5 = ___`, `${a}*5`, "Count in 5s.", [`${a} fives make ${a * 5}.`, `${a} × 5 = ${a * 5}.`]); },
    (r) => { const a = r.int(2, 10); return n(`${a * 10} ÷ 10 = ___`, `${a}`, "How many tens make the number?", [`${a} tens make ${a * 10}.`, `${a * 10} ÷ 10 = ${a}.`]); },
    (r) => { const a = r.int(3, 10); return n(`${a * 5} ÷ 5 = ___`, `${a}`, "How many 5s are in the number?", [`${a} × 5 = ${a * 5}.`, `${a * 5} ÷ 5 = ${a}.`]); },
    (r) => { const a = r.int(3, 10); return n(`${a * 2} ÷ 2 = ___`, `${a}`, "Share into 2 equal groups.", [`Half of ${a * 2} is ${a}.`, `${a * 2} ÷ 2 = ${a}.`]); },
    (r) => { const a = r.int(2, 9), k = r.pick([0, 1]); return k ? n(`What is double ${a * 2 + 1}?`, `${(a * 2 + 1) * 2}`, "Add the number to itself.", [`${a * 2 + 1} + ${a * 2 + 1} = ${(a * 2 + 1) * 2}.`]) : n(`What is half of ${a * 2 + 2}?`, `${a + 1}`, "Share into 2 equal parts.", [`${a + 1} + ${a + 1} = ${a * 2 + 2}.`, `Half is ${a + 1}.`]); },
    (r) => { const nm = pickName(r), k = r.int(3, 9); return n(`${nm} has ${k} boxes. Each box has 5 pencils. How many pencils?`, `${k}*5`, "Count in 5s.", [`${k} groups of 5.`, `${k} × 5 = ${k * 5}.`]); },
    (r) => { const nm = pickName(r), k = r.int(4, 9); return n(`${nm} has ${k * 2} shoes. They make pairs. How many pairs?`, `${k}`, "Share into 2s.", [`${k * 2} ÷ 2 = ${k}.`, `${k} pairs.`]); },
  ],
  3: [
    (r) => { const a = r.int(1, 20), b = r.int(1, 20); return word(`Is ${a} + ${b} odd or even?`, [par(a + b)], "Work out the sum first.", [`${a} + ${b} = ${a + b}.`, `${a + b} is ${par(a + b)}.`]); },
    (r) => { const nm = pickName(r), N = r.int(11, 39); return n(`${nm} has ${N} socks. ${nm} puts them in pairs. How many socks are left alone?`, `${N} % 2`, "Odd numbers leave one over.", [`${N} is ${par(N)}.`, `${N % 2} sock${N % 2 === 1 ? " is" : "s are"} left alone.`]); },
    (r) => { const k = r.int(5, 12); return n(`What is the ${ord(k)} number when you count in 3s from 3?`, `${3 * k}`, "Count in 3s and keep track of how many numbers.", [`3, 6, 9, ... the ${ord(k)} number is ${3 * k}.`]); },
    (r) => { const k = r.int(4, 12); return n(`How many jumps of 3 does it take to get from 0 to ${3 * k}?`, `${3 * k} / 3`, "Count in 3s and count the jumps.", [`${k} jumps of 3 make ${3 * k}.`, `The answer is ${k}.`]); },
    (r) => { const a = r.int(3, 9), b = r.int(2, 9); return n(`What is ${a} × 5, plus ${b} more?`, `${a}*5+${b}`, "Do the times first.", [`${a} × 5 = ${a * 5}.`, `${a * 5} + ${b} = ${a * 5 + b}.`]); },
    (r) => { const a = r.int(3, 9), b = r.pick([2, 5, 10]); return n(`${a} × ${b} = ${a * b}. So ${a * b} ÷ ${b} = ___`, `${a}`, "Use the same fact the other way.", [`${a} groups of ${b} make ${a * b}.`, `${a * b} ÷ ${b} = ${a}.`]); },
    (r) => { const a = r.int(3, 9), b = r.pick([2, 5, 10]); if (a === b) return null; return ch4(r, `${a} × ${b} = ${a * b}. Which fact is in the same family?`, `${a * b} ÷ ${a} = ${b}`, [`${a * b} − ${a} = ${b}`, `${a * b} ÷ ${b} = ${b}`, `${a} + ${b} = ${a * b}`], "Which fact uses the same three numbers by sharing?", [`${a} × ${b} = ${a * b}, so ${a * b} ÷ ${a} = ${b}.`]); },
    (r) => { const nm = pickName(r), t = r.pick([3, 5, 7, 9]) * 10 + r.pick([2, 4, 6, 8]); return word(`${nm} says ${t} is odd because ${Math.floor(t / 10)} is odd. Is ${nm} right? Say yes or no.`, ["no"], "Which digit tells you if a number is odd or even?", [`Look at the last digit: ${t % 10}.`, `${t % 10} is even, so ${t} is even. ${nm} is not right.`]); },
    (r) => { const a = r.int(3, 20); return word(`Double ${a}, then add 1. Is the answer odd or even?`, ["odd"], "Doubling always gives an even number.", [`Double ${a} is ${a * 2}, which is even.`, `Adding 1 makes ${a * 2 + 1}, which is odd.`]); },
    (r) => { const nm = pickName(r), k = r.int(3, 9); return n(`A tray holds 10 buns. ${nm} bakes ${k} trays. How many buns?`, `${k}*10`, "Put a 0 after the number of trays.", [`${k} × 10 = ${k * 10}.`]); },
    (r) => { const k = r.int(4, 9), t = r.pick(["pencils", "stickers", "cards", "shells"]); return n(`${k * 5} ${t} are shared equally among 5 children. How many does each child get?`, `${k}`, "Share into 5 equal groups.", [`${k * 5} ÷ 5 = ${k}.`, `Each child gets ${k}.`]); },
    (r) => { const a = r.pick([10, 20, 30, 40]); return ch4(r, "Which number is in both the 2s count and the 5s count?", `${a}`, [`${a + 2}`, `${a + 5}`, `${a + 1}`], "It must be even and end in 0 or 5.", [`${a} ends in 0.`, `${a} is in both counts.`]); },
    (r) => { const m = r.pick([2, 5, 10]), k = r.int(3, 9); return n(`___ × ${m} = ${k * m}`, `${k}`, `How many ${m}s make ${k * m}?`, [`${k} × ${m} = ${k * m}.`, `The missing number is ${k}.`]); },
  ],
  4: [
    (r) => { const nm = pickName(r), a = r.int(3, 8), b = r.int(2, 9); return n(`${nm} has ${a} bags with 5 stickers in each bag, and ${b} loose stickers. How many stickers in all?`, `${a}*5+${b}`, "Find the stickers in bags first.", [`${a} × 5 = ${a * 5}.`, `${a * 5} + ${b} = ${a * 5 + b}.`]); },
    (r) => { const k = r.int(4, 9); return n(`${k * 5} sweets are shared equally between 5 children. How many sweets does each child get?`, `${k}`, "Divide by 5.", [`${k * 5} ÷ 5 = ${k}.`]); },
    (r) => { const m = r.pick([2, 5, 10]), k = r.int(3, 9); return n(`___ ÷ ${m} = ${k}`, `${k * m}`, `${m} times ${k} gives the number.`, [`${k} × ${m} = ${k * m}.`, `The missing number is ${k * m}.`]); },
    (r) => { const k = r.int(2, 7), pos = r.int(2, 4); const seq = Array.from({ length: 6 }, (_, i) => 3 * (k + i)); const bad = seq[pos] + 2; const shown = seq.map((x, i) => (i === pos ? bad : x)); return word(`Pip counts in 3s: ${shown.join(", ")}. Which number is wrong?`, [String(bad)], "Each number should be 3 more than the one before.", [`The count should be ${seq.join(", ")}.`, `The wrong number is ${bad}.`]); },
    (r) => { const k = r.int(2, 5); return n(`Each bag has 5 oranges. Fill in the missing number.`, `${k * 2 * 5}`, "Each bag adds 5 oranges.", [`${k * 2} bags of 5 oranges: count in 5s.`, `${k * 2} × 5 = ${k * 2 * 5}.`], { table: { header: ["Bags", "Oranges"], rows: [["1", "5"], ["2", "10"], [String(k * 2), "?"]] } }); },
    (r) => { const t = r.int(2, 9), o = r.int(1, 9); return word(`A number is ${t} tens and ${o} ones. Is it odd or even?`, [par(o)], "Which digit decides?", [`The ones digit is ${o}.`, `The number is ${par(o)}.`]); },
    (r) => { const a = r.int(6, 9), b = r.int(6, 9); return n(`Make ten first. ${a} + ${b} = ___`, `${a}+${b}`, `${a} needs ${10 - a} to make ten.`, [`${a} + ${10 - a} = 10.`, `${a} + ${b} = ${a + b}.`]); },
    (r) => { const x = r.int(3, 9), a = r.int(2, 2 * x - 2), bb = 2 * x - a; return n(`___ × 2 = ${a} + ${bb}`, `${x}`, "Work out the right side, then halve it.", [`${a} + ${bb} = ${2 * x}.`, `Half of ${2 * x} is ${x}.`]); },
    (r) => { const k = r.int(0, 8); return n(`What number is 3 jumps of 3 after ${3 * k}?`, `${3 * k + 9}`, "Count on in 3s three times.", [`${3 * k + 3}, ${3 * k + 6}, ${3 * k + 9}.`, `The answer is ${3 * k + 9}.`]); },
    (r) => { const odd = r.pick([33, 35, 51, 53, 71, 75, 91, 97]); const evs = [r.pick([32, 34, 36, 38]), r.pick([52, 54, 56, 58]), r.pick([72, 74, 76, 78])]; return ch4(r, "Which number is odd?", `${odd}`, evs, "Check the last digit, not the first.", [`${odd} ends in ${odd % 10}.`, `${odd} is odd.`]); },
    (r) => { const odd = [9, 15, 21, 27, 33]; const ev = r.pick([6, 12, 18, 24, 30, 36]); return ch4(r, "Which number is even and is in the 3s count?", `${ev}`, r.shuffle(odd).slice(0, 3), "It must end in 0, 2, 4, 6 or 8 and be in the 3s.", [`${ev} is in the 3s count.`, `${ev} is also even.`]); },
    (r) => { const k = r.int(1, 8); const a = 3 * k; return ch4(r, `Pip counts ${a}, ${a + 3}, ${a + 6}, ${a + 9}. What is the rule?`, "Add 3 each time", ["Add 2 each time", "Add 4 each time", "Take away 3 each time"], "How far is it from one number to the next?", [`${a + 3} − ${a} = 3.`, "The rule is add 3 each time."]); },
    (r) => { const k = r.int(2, 9), m = r.pick([2, 5, 10]); return ch4(r, `Which fact has the same answer as ${m} × ${k}?`, `${k} × ${m}`, [`${k} + ${m}`, `${k} − ${m < k ? m : 1}`, `${m} ÷ ${k}`], "You can multiply in any order.", [`${m} × ${k} = ${k} × ${m}.`]); },
  ],
};

// ===================================================================== t19
const OBJ = ["pencil", "straw", "ribbon", "leaf", "stick", "shoe", "book", "crayon", "feather", "spoon"];
const iter = (r, len, obj, tail = "") => ({ figure: iterFig(len), figureAlt: `A ${obj} lies above a row of ${len} touching squares. ${tail}`.trim() });
const three = (r) => { const s = r.shuffle(OBJ).slice(0, 3); return s; };
const CMLIST = [["a crayon", "centimetres"], ["a book", "centimetres"], ["your thumb", "centimetres"], ["a coin", "centimetres"]];
const MLIST = [["a bus", "metres"], ["a swimming pool", "metres"], ["a school playground", "metres"], ["a tall tree", "metres"]];
const EST = [
  ["the height of a classroom door", "2 m", ["2 cm", "20 m", "200 m"]],
  ["the length of a new pencil", "18 cm", ["18 m", "180 m", "1 cm"]],
  ["the length of a bus", "12 m", ["12 cm", "120 m", "1 m"]],
  ["the length of a paper clip", "3 cm", ["3 m", "30 cm", "30 m"]],
  ["the length of a bed", "2 m", ["2 cm", "20 m", "200 m"]],
];
const t19 = {
  2: [
    (r) => { const len = r.int(3, 9), o = r.pick(OBJ), nm = pickName(r); return n(`${nm} measures a ${o} with square tiles. How many tiles long is it?`, `${len}`, "Count the tiles from one end of the object to the other.", [`Count the squares: ${len}.`, `The ${o} is ${len} tiles long.`], iter(r, len, o)); },
    (r) => { const [a, b, c] = three(r); const ask = r.pick(["longest", "shortest", "in the middle"]); const ans = ask === "longest" ? a : ask === "shortest" ? c : b; return ch4(r, `The ${a} is longer than the ${b}. The ${b} is longer than the ${c}. Which is ${ask === "in the middle" ? "in the middle" : "the " + ask}?`, `The ${ans}`, [a, b, c].filter((x) => x !== ans).map((x) => `The ${x}`).concat(["They are the same"]), "Put the three in order from longest to shortest.", [`In order: ${a}, ${b}, ${c}.`, `The ${ans} is ${ask === "in the middle" ? "in the middle" : ask}.`]); },
    (r) => { const a = r.int(4, 12), b = r.int(4, 12); if (a === b) return null; const [o1, o2] = r.shuffle(OBJ).slice(0, 2); return ch3(r, `A ${o1} is ${a} cubes long. A ${o2} is ${b} cubes long. Which is longer?`, a > b ? `The ${o1}` : `The ${o2}`, [a > b ? `The ${o2}` : `The ${o1}`, "They are the same"], "Compare the two numbers.", [`${a} and ${b}: the bigger number is longer.`, `The ${a > b ? o1 : o2} is longer.`]); },
    (r) => { const a = r.int(5, 14), b = r.int(2, a - 2); const [o1, o2] = r.shuffle(OBJ).slice(0, 2); return n(`A ${o1} is ${a} cubes long. A ${o2} is ${b} cubes long. How many cubes longer is the ${o1}?`, `${a}-${b}`, "Take away the smaller number.", [`${a} − ${b} = ${a - b}.`, `The ${o1} is ${a - b} cubes longer.`]); },
    (r) => { const [x, y] = two(r); return word(`${x} measures a table with big cubes. ${y} measures it with small cubes. Who gets the bigger number?`, [y.toLowerCase()], "Small cubes fit more times along the table.", ["Small units fit more times.", `${y} gets the bigger number.`]); },
    (r) => { const [it, u] = r.pick([...CMLIST, ...MLIST]); return ch3(r, `Which unit is best to measure the length of ${it}?`, u, ["litres", u === "metres" ? "centimetres" : "metres"], "Is it short or long?", [`${cap(it)} is ${u === "metres" ? "long" : "short"}.`, `The best unit is ${u}.`]); },
    (r) => { const [it, ok, wr] = r.pick(EST); return ch3(r, `What is a good estimate for ${it}?`, ok, wr.slice(0, 2), "Think of how long it feels.", [`${cap(it)}: about ${ok}.`]); },
    (r) => { const nm = pickName(r), bad = r.pick([["leaves a gap between the cubes", "no"], ["lets the cubes overlap", "no"], ["starts in the middle of the object", "no"], ["lays the cubes end to end with no gaps, starting at one end", "yes"]]); return word(`${nm} ${bad[0]} when measuring. Is this a fair way to measure? Say yes or no.`, [bad[1]], "A fair measure has no gaps, no overlaps, and starts at one end.", [bad[1] === "yes" ? "That is how to measure." : "That breaks the rules of measuring.", `The answer is ${bad[1]}.`]); },
    (r) => { const v = r.shuffle([r.int(3, 6), r.int(7, 10), r.int(11, 14)]); const nm = ["A", "B", "C"]; const mi = v.indexOf(Math.min(...v)); return ch3(r, `Rope A is ${v[0]} cubes long. Rope B is ${v[1]} cubes. Rope C is ${v[2]} cubes. Which rope is the shortest?`, `Rope ${nm[mi]}`, nm.filter((x, i) => i !== mi).map((x) => `Rope ${x}`), "Find the smallest number.", [`The smallest number is ${Math.min(...v)}.`, `Rope ${nm[mi]} is the shortest.`]); },
    (r) => { const p = r.pick([["hand-spans", "fingers", ["hand-spans", "hand spans", "hand-span", "spans"]], ["big blocks", "small blocks", ["big blocks", "big", "the big blocks"]], ["footsteps", "finger widths", ["footsteps", "foot steps", "steps"]]]); return word(`A table is measured with ${p[0]} and with ${p[1]}. Which gives the smaller number?`, p[2], "The bigger unit fits fewer times.", [`${p[0]} are bigger.`, `Big units give a smaller number.`]); },
  ],
  3: [
    (r) => { const L = r.shuffle([r.int(3, 5), r.int(6, 9), r.int(10, 13)]); const nm = r.shuffle(["A", "B", "C"]); const ask = r.pick(["longest", "shortest"]); const items = nm.map((x, i) => ({ name: x, len: L[i], color: ["#4f8ef7", "#f7a24f", "#5fbf7f"][i] })); const m = ask === "longest" ? Math.max(...L) : Math.min(...L); const w = items.find((i) => i.len === m).name; return word(`Which bar is the ${ask}? Say A, B or C.`, [w.toLowerCase(), `bar ${w.toLowerCase()}`], "Compare how far each bar reaches.", [`Look at the ends of the bars.`, `Bar ${w} is the ${ask}.`], { figure: barsFig(items), figureAlt: `Three bars. ${items.map((i) => `Bar ${i.name} is ${i.len} units long`).join(". ")}.` }); },
    (r) => { const L = r.shuffle([r.int(3, 5), r.int(6, 9), r.int(10, 13)]); const nm = ["A", "B", "C"]; const items = nm.map((x, i) => ({ name: x, len: L[i], color: ["#4f8ef7", "#f7a24f", "#5fbf7f"][i] })); const hi = r.pick([0, 1, 2]); let lo = r.pick([0, 1, 2]); if (lo === hi || L[hi] <= L[lo]) return null; return n(`How many units longer is bar ${nm[hi]} than bar ${nm[lo]}?`, `${L[hi]}-${L[lo]}`, "Count the extra units, or take away.", [`${L[hi]} − ${L[lo]} = ${L[hi] - L[lo]}.`], { figure: barsFig(items), figureAlt: `Three bars. ${items.map((i) => `Bar ${i.name} is ${i.len} units long`).join(". ")}.` }); },
    (r) => { const a = r.int(7, 11), b = r.int(2, 5), o = r.pick(OBJ); return n(`The ${o} is ${a} cubes long. A crayon is ${b} cubes shorter. How long is the crayon?`, `${a}-${b}`, "Shorter means take away.", [`${a} − ${b} = ${a - b}.`], iter(r, a, o)); },
    (r) => { const a = r.int(3, 8), b = r.int(3, 8); return n(`Two ribbons lie end to end. One is ${a} cubes long. The other is ${b} cubes long. How long are they together?`, `${a}+${b}`, "Add the two lengths.", [`${a} + ${b} = ${a + b}.`]); },
    (r) => { const [x] = two(r), [o1, o2, o3] = three(r); return word(`${x} says: the ${o1} is longer than the ${o2}, and the ${o3} is longer than the ${o2}, so the ${o1} is longer than the ${o3}. Is ${x} right? Say yes or no.`, ["no"], "Both are longer than the same thing. Does that tell you which is longer?", [`We only know both are longer than the ${o2}.`, `We cannot tell. The answer is no.`]); },
    (r) => { const a = r.int(3, 9), k = r.pick([2, 3]); return n(`A table is ${a * k} small cubes long. ${k} small cubes are as long as 1 big cube. How many big cubes long is the table?`, `${a * k} / ${k}`, "Group the small cubes.", [`${a * k} ÷ ${k} = ${a}.`, `The table is ${a} big cubes long.`]); },
    (r) => { const m = r.pick(MLIST), cs = r.shuffle(CMLIST).slice(0, 3); return ch4(r, "Which of these is best measured in metres?", m[0].replace(/^a /, "A "), cs.map((c) => c[0].replace(/^a /, "A ").replace(/^your/, "Your")), "Long things are measured in metres.", [`${cap(m[0])} is long.`, `${cap(m[0])} is measured in metres.`]); },
    (r) => { const k = r.int(2, 5); return n(`A door is about 2 m tall. About how tall are ${k} doors on top of each other?`, `${k}*2`, "Count in 2s.", [`${k} doors of 2 m each.`, `${k} × 2 = ${k * 2}.`], { unit: "m" }); },
    (r) => { const a = r.int(4, 9), d = r.int(2, 5), [o1, o2] = r.shuffle(OBJ).slice(0, 2); return n(`A ${o1} is ${a} cubes long. A ${o2} is ${d} cubes longer. How long is the ${o2}?`, `${a}+${d}`, "Longer means add.", [`${a} + ${d} = ${a + d}.`]); },
    (r) => { const len = r.int(8, 12), o = r.pick(OBJ), nm = pickName(r); return n(`${nm} lines up cubes under a ${o}. How many cubes long is the ${o}?`, `${len}`, "Count carefully from the left end.", [`Count the squares: ${len}.`], iter(r, len, o)); },
    (r) => { const L = r.shuffle([r.int(3, 5), r.int(6, 9), r.int(10, 13)]); const nm = ["A", "B", "C"]; const order = [0, 1, 2].sort((x, y) => L[x] - L[y]).map((i) => nm[i]); const mk = (a) => a.join(", "); const wrong = [[...order].reverse(), [order[1], order[0], order[2]], [order[0], order[2], order[1]]]; return ch4(r, `Rope A is ${L[0]} cubes. Rope B is ${L[1]} cubes. Rope C is ${L[2]} cubes. Which list goes from shortest to longest?`, mk(order), wrong.map(mk), "Put the numbers in order, smallest first.", [`Smallest to biggest: ${order.map((x) => L[nm.indexOf(x)]).join(", ")}.`, `So the ropes go ${mk(order)}.`]); },
  ],
  4: [
    (r) => { const L = r.shuffle([r.int(3, 5), r.int(6, 9), r.int(10, 13)]); const nm = ["A", "B", "C"]; const items = nm.map((x, i) => ({ name: x, len: L[i], color: ["#4f8ef7", "#f7a24f", "#5fbf7f"][i] })); return n(`The three bars are laid end to end. How many units long are they in all?`, `${L[0]}+${L[1]}+${L[2]}`, "Add the three lengths.", [`${L[0]} + ${L[1]} + ${L[2]} = ${L[0] + L[1] + L[2]}.`], { figure: barsFig(items), figureAlt: `Three bars. ${items.map((i) => `Bar ${i.name} is ${i.len} units long`).join(". ")}.` }); },
    (r) => { const v = r.shuffle([r.int(3, 6), r.int(7, 10), r.int(11, 14)]); const hi = Math.max(...v), lo = Math.min(...v); return n(`How many cubes longer is the longest ribbon than the shortest ribbon?`, `${hi}-${lo}`, "Find the longest and the shortest in the table.", [`Longest ${hi}, shortest ${lo}.`, `${hi} − ${lo} = ${hi - lo}.`], { table: { header: ["Ribbon", "Length (cubes)"], rows: [["Red", String(v[0])], ["Blue", String(v[1])], ["Green", String(v[2])]] } }); },
    (r) => { const d1 = r.int(2, 6), d2 = r.int(2, 6); return n(`Rope A is ${d1} cubes longer than rope B. Rope B is ${d2} cubes longer than rope C. How many cubes longer is rope A than rope C?`, `${d1}+${d2}`, "Put both gaps together.", [`${d1} + ${d2} = ${d1 + d2}.`]); },
    (r) => { const len = r.int(4, 11), o = r.pick(OBJ), nm = pickName(r); return n(`${nm} counts the squares under a ${o} and says ${len + 1}. Count again. How many squares is the ${o} really?`, `${len}`, "Count each square once.", [`There are ${len} squares.`], iter(r, len, o)); },
    (r) => { const a = r.pick([20, 25, 30, 35, 40, 45]), b = r.pick([10, 20, 30]); return n(`Two strips are ${a} cm and ${b} cm long. How long are they end to end?`, `${a}+${b}`, "Add the two lengths.", [`${a} + ${b} = ${a + b}.`], { unit: "cm" }); },
    (r) => { const d = r.int(3, 7), s = r.int(14, 22); return n(`A rope is ${d} cubes longer than a stick. The rope is ${s} cubes long. How long is the stick?`, `${s}-${d}`, `Write ___ + ${d} = ${s}.`, [`${s} − ${d} = ${s - d}.`]); },
    (r) => { const [x] = two(r), [o1, o2, o3] = three(r); return word(`The ${o1} is longer than the ${o2}. The ${o2} is longer than the ${o3}. Is the ${o1} longer than the ${o3}? Say yes or no.`, ["yes"], "Use the thing in the middle.", [`${o1} beats ${o2}, and ${o2} beats ${o3}.`, "So the answer is yes."]); },
    (r) => { const k = r.int(2, 6), b = r.int(2, 7); return n(`A ruler is ${k * 10} cm long. A pen is ${b * 2} cm long. How many centimetres longer is the ruler?`, `${k * 10}-${b * 2}`, "Take the pen from the ruler.", [`${k * 10} − ${b * 2} = ${k * 10 - b * 2}.`], { unit: "cm" }); },
    (r) => { const [it, ok, wr] = r.pick(EST); return ch4(r, `Which is the best estimate for ${it}?`, ok, wr, "Think of what you know. Is it short or long?", [`${cap(it)}: about ${ok}.`]); },
    (r) => { const o = r.pick(OBJ); return ch4(r, `Which way is the correct way to measure a ${o} with cubes?`, "Cubes touching end to end, no gaps, from one end", ["Cubes with gaps between them", "Cubes lying on top of each other", "Cubes starting in the middle"], "Remember the rules of measuring.", ["No gaps and no overlaps.", "Start at one end."]); },
    (r) => { const [o1, o2, o3] = three(r); return ch4(r, `The ${o1} is longer than the ${o2}. The ${o3} is longer than the ${o2}. What is true?`, `You cannot tell which of the ${o1} and the ${o3} is longer`, [`The ${o1} is longer than the ${o3}`, `The ${o3} is longer than the ${o1}`, `The ${o1} and the ${o3} are the same`], "Both are longer than the same third thing.", [`We only know both are longer than the ${o2}.`, "We cannot tell which is longer."]); },
    (r) => { const [it, u] = r.pick([...CMLIST, ...MLIST]); return ch4(r, `Which unit is best to measure the length of ${it}?`, u, ["litres", "kilograms", u === "metres" ? "centimetres" : "metres"], "A length unit, short or long?", [`${cap(it)} is ${u === "metres" ? "long" : "short"}.`, `The best unit is ${u}.`]); },
  ],
};

export default { t18, t19 };
