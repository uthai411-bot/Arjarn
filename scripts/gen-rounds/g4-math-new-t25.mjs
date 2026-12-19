// t25: Line plots with fractions of a unit (halves, quarters, eighths)
import { num, word, choice, mc, ch4, nm, two, tbl, once, plotFracSvg } from "./g4-math-new-lib.mjs";

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** ticks (in 1/den units) -> inline text, e.g. 5/4 -> [[1 1/4]] */
const fmt = (t, den) => {
  const w = Math.floor(t / den), n = t % den;
  if (n === 0) return String(w);
  const g = gcd(n, den), a = n / g, b = den / g;
  return w ? `[[${w} ${a}/${b}]]` : `[[${a}/${b}]]`;
};
const plain = (t, den) => String(t / den);
const sorted = (d) => [...d].sort((a, b) => a - b);
const mk = (r, lo, hi, den, n) => Array.from({ length: n }, () => r.int(lo * den, hi * den));
const fig = (lo, hi, den, d, unit) => ({ figure: plotFracSvg(lo, hi, den, d, unit), figureAlt: `A line plot from ${lo} to ${hi} in steps of 1/${den}. Each X is one measurement: ${sorted(d).map((t) => plain(t, den)).join(", ")} ${unit}.` });
const count = (d, v) => d.filter((x) => x === v).length;
const mode = (d) => { const c = {}; d.forEach((x) => (c[x] = (c[x] ?? 0) + 1)); const m = Math.max(...Object.values(c)); const best = Object.keys(c).filter((k) => c[k] === m); return best.length === 1 ? +best[0] : null; };

export const topic = {
  title: "Line plots with fractions",
  goals: [
    "Read a line plot whose number line is marked in halves, quarters or eighths",
    "Make a line plot from a list of measurements",
    "Add and subtract the fractions shown on a line plot to answer questions",
    "Use a line plot to find the most common value and the range",
  ],
  standard: "CCSS 4.MD.4: make a line plot to display a data set of measurements in fractions of a unit (1/2, 1/4, 1/8) and solve problems by adding and subtracting fractions; NC Y5-6 statistics: solve comparison, sum and difference problems using information in line graphs and tables",
  lesson: [
    { type: "text", text: "A LINE PLOT shows data on a number line. Each measurement gets one X above its place on the line. Where the Xs pile up, many measurements are the same. Line plots are used when the data are numbers, like the lengths of pencils or the amount of rain. When the lengths are not whole numbers, the number line is marked with fractions: halves, quarters or eighths." },
    { type: "figure", svg: plotFracSvg(0, 2, 4, [3, 4, 4, 5, 6, 6, 6, 8], "length of leaves (cm)"), alt: "A line plot from 0 to 2 in quarters. Xs: one at three quarters, two at 1, one at 1 and a quarter, three at 1 and a half, one at 2." },
    { type: "text", text: "Reading this line plot: the number line goes from 0 to 2 and each whole is split into 4 equal parts, so each small mark is a quarter. There is 1 X at three quarters, 2 Xs at 1, 1 X at 1 and a quarter, 3 Xs at 1 and a half, and 1 X at 2. That is 1 + 2 + 1 + 3 + 1 = 8 leaves in all." },
    { type: "example", title: "How many leaves are longer than 1 cm?", steps: ["Look at the marks to the right of 1.", "There is 1 X at 1 and a quarter, 3 Xs at 1 and a half and 1 X at 2.", "1 + 3 + 1 = 5.", "5 leaves are longer than 1 cm."] },
    { type: "example", title: "What is the difference between the longest and the shortest leaf?", steps: ["The longest leaf is 2 cm. The shortest is three quarters of a cm: [[3/4]] cm.", "Change 2 to quarters: 2 = [[8/4]].", "[[8/4]] − [[3/4]] = [[5/4]], which is 1 [[1/4]].", "The difference is 1 [[1/4]] cm. This difference is called the RANGE."] },
    { type: "table", table: tbl(["Number line marked in", "Each small mark is", "Marks between 0 and 1"], [["halves", "[[1/2]]", "1 (at [[1/2]])"], ["quarters", "[[1/4]]", "3 (at [[1/4]], [[1/2]], [[3/4]])"], ["eighths", "[[1/8]]", "7 (at [[1/8]] up to [[7/8]])"]], "Sizes of the marks on a line plot") },
    { type: "text", text: "To MAKE a line plot, follow these steps. First, find the smallest and the biggest measurement, and draw a number line that covers them. Second, mark the line in equal steps (halves, quarters or eighths, whichever the data need). Third, put one X above the number line for each measurement. Fourth, give the plot a title and say what the unit is. Count the Xs at the end to check that you have as many as there are measurements." },
    { type: "example", title: "Make a line plot from these ribbon lengths (in metres): [[1/2]], 1, [[1/2]], [[3/4]], 1, [[1/2]]", steps: ["The smallest is [[1/2]] and the biggest is 1, so draw a line from 0 to 1.", "Mark it in quarters, because [[3/4]] is in the list.", "Put 3 Xs at [[1/2]], 1 X at [[3/4]] and 2 Xs at 1.", "Check: 3 + 1 + 2 = 6 Xs and there are 6 ribbons."] },
    { type: "terms", terms: [{ term: "line plot", meaning: "A graph that shows data as Xs above a number line." }, { term: "data", meaning: "The facts or measurements we collect." }, { term: "range", meaning: "The longest value minus the shortest value." }, { term: "most common value", meaning: "The value with the most Xs, also called the mode." }] },
    { type: "example", title: "Total length: three pieces of string are [[1/2]] m, [[1/2]] m and [[3/4]] m. How long are they together?", steps: ["Change all to quarters: [[1/2]] = [[2/4]] and [[3/4]] stays.", "[[2/4]] + [[2/4]] + [[3/4]] = [[7/4]].", "[[7/4]] = 1 [[3/4]].", "Together they are 1 [[3/4]] m long."] },
    { type: "tip", text: "Common mistakes. (1) Counting the marks instead of the Xs: the question is about the Xs. (2) Reading the wrong size for the marks: always check how many parts a whole is split into. (3) Forgetting to add the fractions with the same bottom number: [[1/4]] + [[1/4]] is [[2/4]], not [[2/8]]. (4) Putting two Xs at different spots for the same measurement: each measurement gets exactly one X." },
    { type: "text", text: "Go further: the line plot makes it easy to find the middle of the data. If there are 9 Xs, the middle one is the 5th X counted from the left. Count along the line until you reach it. That value is the median, and half of the measurements are below it and half are above." },
    { type: "think", text: "Measure 8 pencils in your house to the nearest quarter of a centimetre... or imagine you did. Which number line would you draw? What would the most common value tell you?" },
  ],
  practice: [
    num("A line plot is marked in quarters. How many equal parts is each whole split into?", 4, "4", "Quarter means one of four parts.", ["Quarters means 4 equal parts."]),
    mc("A line plot is marked in halves. Which mark is between 0 and 1?", ["[[1/4]]", "[[1/2]]", "[[3/4]]", "[[1/8]]"], 1, "Halves split the whole in two.", ["Halves split 0 to 1 in 2 equal parts.", "The middle mark is one half."]),
    num("A line plot has 3 Xs at 1, 2 Xs at 2 and 1 X at 3. How many measurements are there altogether?", 6, "3 + 2 + 1", "One X is one measurement.", ["3 + 2 + 1 = 6.", "There are 6 measurements."]),
    num("A line plot shows the lengths of 8 leaves. 5 of the leaves are 1 cm long or longer. How many leaves are shorter than 1 cm?", 3, "8 - 5", "Take away the longer leaves from all.", ["8 − 5 = 3.", "3 leaves are shorter than 1 cm."], { ...fig(0, 2, 4, [3, 4, 4, 5, 6, 6, 6, 8], "cm") }),
    num("Look at the line plot of leaves. How many leaves are exactly 1 and a half cm long?", 3, "3", "Count the Xs above 1 and a half.", ["There are 3 Xs above 1 and a half.", "3 leaves are that long."], { ...fig(0, 2, 4, [3, 4, 4, 5, 6, 6, 6, 8], "cm") }),
    num("In the leaf line plot, the longest leaf is 2 cm and the shortest is [[3/4]] cm. What is the range in cm? Give your answer as a decimal.", 1.25, "2 - 0.75", "Biggest minus smallest.", ["[[3/4]] = 0.75.", "2 − 0.75 = 1.25.", "The range is 1.25 cm."], { unit: "cm" }),
    mc("The tallest pile of Xs on a line plot is at [[1/2]]. What does that tell us?", ["The most common value is [[1/2]]", "The range is [[1/2]]", "There are [[1/2]] as many Xs as measurements", "The shortest value is [[1/2]]"], 0, "The tallest pile is the most common value.", ["The tallest pile of Xs shows the most common value.", "So the most common value is one half."]),
    num("Three strings are [[1/2]] m, [[1/2]] m and [[3/4]] m. How many quarters of a metre is that altogether?", 7, "2 + 2 + 3", "Change halves to quarters.", ["[[1/2]] = [[2/4]].", "2 + 2 + 3 = 7 quarters.", "That is [[7/4]] m."], { unit: "quarters" }),
    num("Two pieces of ribbon are [[1/4]] m and [[3/4]] m. How many metres altogether?", 1, "0.25 + 0.75", "Add the quarters.", ["[[1/4]] + [[3/4]] = [[4/4]].", "That is 1 whole metre."], { unit: "m" }),
    num("A plank is 2 m long. A piece [[1/2]] m long is cut off. How many metres are left? Give a decimal.", 1.5, "2 - 0.5", "Take away one half.", ["2 − [[1/2]] = 1 [[1/2]].", "1.5 m are left."], { unit: "m" }),
    mc("A line plot has numbers from 0 to 3 and the marks are in eighths. How many marks are between 0 and 1?", ["3", "4", "7", "8"], 2, "Eight equal parts have 7 marks inside.", ["Eighths split a whole into 8 equal parts.", "Between 0 and 1 there are 7 marks."]),
    num("A line plot of 9 plants has the Xs at heights 1, 1, [[1/2]], [[1/2]], [[1/2]], 2, 1, [[3/4]] and 1. How many plants are 1 m tall?", 4, "4", "Count the Xs above 1.", ["The values equal to 1 are: 1, 1, 1, 1.", "There are 4 plants 1 m tall."]),
    word("Mali made a line plot of 7 ribbons but drew only 6 Xs. Type the number of Xs that she should have drawn.", ["7", "seven"], "Each measurement gets one X.", ["There are 7 ribbons, so 7 Xs.", "She is missing 1."]),
  ],
  check: [
    num("A line plot has 4 Xs at [[1/2]] and 5 Xs at 1. How many measurements are there?", 9, "4 + 5", "Add the Xs.", ["4 + 5 = 9."]),
    num("The longest worm is 3 inches and the shortest is [[1/2]] inch. What is the range in inches? Give a decimal.", 2.5, "3 - 0.5", "Biggest minus smallest.", ["3 − [[1/2]] = 2 [[1/2]].", "The range is 2.5 inches."], { unit: "inches" }),
  ],
  quest: "The Garden Line Plot",
  story: {
    hook: [
      { who: "Hoot", text: "Ton measured the sunflowers in the garden. The list is long!", mood: "calm" },
      { who: "Ton", text: "Some are a half metre, some are three quarters.", mood: "curious" },
      { who: "Mali", text: "A line plot will show us all of them at a glance.", mood: "excited" },
      { who: "Hoot", text: "How many are taller than a half metre?", mood: "curious" },
    ],
    ending: [
      { who: "Mali", text: "I put one X per sunflower. The tallest pile is at three quarters.", mood: "calm" },
      { who: "Ton", text: "Count the Xs to the right of a half: 7 are taller!", mood: "excited" },
      { who: "teacher", text: "The line plot turned a long list into a picture. Great reading!", mood: "excited" },
    ],
  },
  facts: ["Many people measure with rulers marked in halves, quarters and eighths of an inch, so line plots with fractions are used by carpenters and tailors.", "A ruler in the USA is usually marked in sixteenths of an inch, so line plots with eighths are easy to read from it."],
};

const UNIT = ["cm", "metres", "inches"];

export const r2 = [
  (r) => { const den = r.pick([2, 4]), d = mk(r, 0, 2, den, r.int(7, 11)), v = r.pick(d), u = r.pick(UNIT); return num(`${nm(r)} measured ${d.length} things (in ${u}) and made this line plot. How many are exactly ${fmt(v, den)} ${u} long?`, count(d, v), `${count(d, v)}`, "Count the Xs above that mark.", [`There ${count(d, v) === 1 ? "is 1 X" : `are ${count(d, v)} Xs`} above ${fmt(v, den)}.`], { ...fig(0, 2, den, d, u) }); },
  (r) => { const den = r.pick([2, 4]), n = r.int(6, 12), d = mk(r, 0, 2, den, n), u = r.pick(UNIT); return num(`This line plot shows ${n} measurements in ${u}. How many Xs are there?`, n, `${n}`, "Count every X.", [`There are ${n} Xs.`], { ...fig(0, 2, den, d, u) }); },
  (r) => { const den = r.pick([2, 4]), d = mk(r, 0, 2, den, r.int(8, 12)), k = den * r.int(1, 1), u = r.pick(UNIT), c = d.filter((x) => x > k).length; return num(`${nm(r)}'s line plot shows ${d.length} lengths in ${u}. How many are longer than 1 ${u.replace(/s$/, "")}?`, c, `${c}`, "Count the Xs to the right of 1.", [`The Xs to the right of 1 number ${c}.`], { ...fig(0, 2, den, d, u) }); },
  (r) => { const den = r.pick([2, 4]), d = mk(r, 0, 2, den, r.int(8, 12)), c = d.filter((x) => x < den).length, u = r.pick(UNIT); return num(`${nm(r)} made a line plot of ${d.length} lengths in ${u}. How many are shorter than 1?`, c, `${c}`, "Count the Xs to the left of 1.", [`There are ${c} Xs to the left of 1.`], { ...fig(0, 2, den, d, u) }); },
  (r) => { const den = r.pick([4, 8]), a = r.int(1, den - 1), name = den === 4 ? "quarters" : "eighths"; const mkd = (x) => x < 1 ? 1 : x; const opts = [...new Set([a + 1, a + 2, den + a, mkd(a - 1) === a ? a + 3 : mkd(a - 1)])].filter((x) => x !== a).slice(0, 3); return choice(r, `A line plot is marked in ${name}. Which number is ${a} mark${a === 1 ? "" : "s"} after 0?`, fmt(a, den), opts.map((x) => fmt(x, den)), "Each mark is one part of the whole.", [`${a} mark${a === 1 ? "" : "s"} after 0 is [[${a}/${den}]].`]); },
  (r) => { const den = r.pick([2, 4]), d = mk(r, 0, 2, den, r.int(8, 12)), s = sorted(d), u = r.pick(UNIT); const range = (s[s.length - 1] - s[0]) / den; return num(`${nm(r)}'s ${d.length} plants are measured in ${u}. The tallest is ${plain(s[s.length - 1], den)} and the shortest is ${plain(s[0], den)}. What is the range? Give a decimal.`, range, `${plain(s[s.length - 1], den)} - ${plain(s[0], den)}`, "Biggest minus smallest.", [`${plain(s[s.length - 1], den)} − ${plain(s[0], den)} = ${range}.`], { unit: u, ...fig(0, 2, den, d, u) }); },
  (r) => { const den = 4, a = r.int(1, 3), b = r.int(1, 3); return num(`Two pieces of wood are ${fmt(a, den)} m and ${fmt(b, den)} m. How many quarters of a metre are there in all?`, a + b, `${a} + ${b}`, "Add the quarters.", [`${a} + ${b} = ${a + b} quarters.`], { unit: "quarters" }); },
  (r) => { const den = 4, a = r.int(5, 12), b = r.int(1, 4); return num(`A rope is ${a} quarters of a metre long. A piece of ${b} quarters is cut off. How many quarters are left?`, a - b, `${a} - ${b}`, "Subtract the quarters.", [`${a} − ${b} = ${a - b}.`], { unit: "quarters" }); },
  (r) => { const k = r.int(2, 6), den = 2; return num(`${k} ribbons are each [[1/2]] m long. How many metres is that altogether? Give a decimal.`, k / 2, `${k} * 0.5`, "Half a metre, many times.", [`${k} × [[1/2]] = [[${k}/2]].`, `${k / 2} m.`], { unit: "m" }); },
  (r) => { const den = 4, d = mk(r, 0, 2, den, r.int(8, 12)), u = r.pick(UNIT), mx = Math.max(...d); return choice(r, `${nm(r)} drew this plot of ${d.length} lengths in ${u}. What is the longest length?`, fmt(mx, den), [fmt(mx + 1, den), fmt(mx + 2, den), fmt(Math.max(1, mx - 1) === mx ? 3 : mx - 1, den)].filter((x, i, a) => x !== fmt(mx, den) && a.indexOf(x) === i), "Look at the Xs furthest to the right.", [`The furthest X is at ${fmt(mx, den)}.`], { ...fig(0, 2, den, d, u) }); },
];

export const r3 = [
  (r) => { const den = r.pick([2, 4]), d = mk(r, 0, 3, den, r.int(9, 13)), u = r.pick(UNIT), v = r.pick(d); return num(`This plot shows ${d.length} measurements in ${u}. How many measurements are ${fmt(v, den)} ${u.replace(/s$/, "")} long?`, count(d, v), `${count(d, v)}`, "Count the Xs at that mark.", [`${count(d, v)} Xs are above ${fmt(v, den)}.`], { ...fig(0, 3, den, d, u) }); },
  (r) => { const den = r.pick([2, 4]), d = mk(r, 0, 3, den, r.int(9, 13)), u = r.pick(UNIT), k = den * 2, c = d.filter((x) => x >= k).length; return num(`${nm(r)} made a line plot of ${d.length} lengths in ${u}. How many are 2 ${u} or longer?`, c, `${c}`, "Count the Xs at 2 and to the right.", [`There are ${c} Xs at 2 or beyond.`], { ...fig(0, 3, den, d, u) }); },
  (r) => { const den = r.pick([2, 4]), d = mk(r, 0, 3, den, r.int(9, 13)), s = sorted(d), u = r.pick(UNIT), range = (s[s.length - 1] - s[0]) / den; return num(`Find the range of the ${d.length} measurements in ${u} on this line plot. Give a decimal.`, range, `${plain(s[s.length - 1], den)} - ${plain(s[0], den)}`, "Longest minus shortest.", [`Longest: ${plain(s[s.length - 1], den)}. Shortest: ${plain(s[0], den)}.`, `${plain(s[s.length - 1], den)} − ${plain(s[0], den)} = ${range}.`], { unit: u, ...fig(0, 3, den, d, u) }); },
  (r) => { const den = r.pick([2, 4]), d = mk(r, 0, 2, den, r.int(9, 13)), m = mode(d), u = r.pick(UNIT); if (m === null) return null; return choice(r, `Which length is the most common on ${nm(r)}'s plot of ${d.length} measurements in ${u}?`, fmt(m, den), [fmt(m + 1, den), fmt(m + 2, den), fmt(m > 1 ? m - 1 : m + 3, den)].filter((x, i, a) => x !== fmt(m, den) && a.indexOf(x) === i), "Find the tallest pile of Xs.", [`The tallest pile is at ${fmt(m, den)}.`], { ...fig(0, 2, den, d, u) }); },
  (r) => { const den = 4, a = r.int(1, 3), b = r.int(1, 3), c = r.int(1, 3); return num(`Three pieces of string are ${fmt(a, den)} m, ${fmt(b, den)} m and ${fmt(c, den)} m long. How many metres is that together? Give a decimal.`, (a + b + c) / den, `${a + b + c} / 4`, "Add the quarters, then change to a decimal.", [`${a} + ${b} + ${c} = ${a + b + c} quarters.`, `${a + b + c} ÷ 4 = ${(a + b + c) / den}.`], { unit: "m" }); },
  (r) => { const den = 4, a = r.int(9, 20), b = r.int(1, 8); return num(`A ribbon is ${fmt(a, den)} m long. ${fmt(b, den)} m is used. How many metres are left? Give a decimal.`, (a - b) / den, `(${a} - ${b}) / 4`, "Subtract the quarters.", [`${a} − ${b} = ${a - b} quarters.`, `${a - b} ÷ 4 = ${(a - b) / den}.`], { unit: "m" }); },
  (r) => { const den = 4, x = r.int(2, 6), v = r.pick([1, 2, 3]); return num(`${x} nails each ${fmt(v + 4, den)} inches long are laid end to end. How many inches long is the line? Give a decimal.`, (x * (v + 4)) / den, `${x} * ${v + 4} / 4`, "Multiply the quarters, then change to inches.", [`${x} × ${v + 4} = ${x * (v + 4)} quarters.`, `${x * (v + 4)} ÷ 4 = ${(x * (v + 4)) / den}.`], { unit: "inches" }); },
  (r) => { const den = r.pick([2, 4]), d = mk(r, 0, 2, den, r.int(9, 13)), s = sorted(d), u = r.pick(UNIT), mid = s[(s.length - 1) / 2] ?? null; if (s.length % 2 === 0) return null; return choice(r, `The ${s.length} measurements on this line plot are in ${u}. What is the middle value (the median)?`, fmt(mid, den), [fmt(mid + 1, den), fmt(mid + 2, den), fmt(mid > 1 ? mid - 1 : mid + 3, den)].filter((x, i, a) => x !== fmt(mid, den) && a.indexOf(x) === i), "Put them in order, and take the one in the middle.", [`The ${(s.length + 1) / 2}th value from the left is ${fmt(mid, den)}.`], { ...fig(0, 2, den, d, u) }); },
  (r) => { const den = 8, a = r.int(1, 7), b = r.int(1, 7); return num(`Two nails are [[${a}/8]] of an inch and [[${b}/8]] of an inch. How many eighths of an inch are they together?`, a + b, `${a} + ${b}`, "Add the eighths.", [`${a} + ${b} = ${a + b} eighths.`], { unit: "eighths" }); },
  (r) => { const den = 8, d = mk(r, 0, 2, den, r.int(8, 12)), u = "inches", c = d.filter((x) => x % 2 === 1).length; return num(`The line plot (${d.length} nails, in inches) is marked in eighths. How many nails are an odd number of eighths long (not a whole number of quarters)?`, c, `${c}`, "Odd marks are at 1/8, 3/8, 5/8 and so on.", [`Count the Xs on the marks that are odd numbers of eighths.`, `There are ${c}.`], { ...fig(0, 2, den, d, u) }); },
  (r) => { const a = r.int(6, 12), b = r.int(2, 5); return num(`A plot shows ${a} plants of height 1 m and ${b} plants of height [[1/2]] m. How many plants are there in all?`, a + b, `${a + b}`, "Add the Xs.", [`${a} + ${b} = ${a + b}.`]); },
  (r) => { const den = 4, d = mk(r, 0, 2, den, r.int(8, 12)), tot = d.reduce((x, y) => x + y, 0), u = r.pick(UNIT); return num(`If the ${d.length} lengths on this line plot (in ${u}) were laid end to end, how many quarters long would the line be?`, tot, `${tot}`, "Add each value as quarters.", [`Add the quarters: the Xs total ${tot} quarters.`], { unit: "quarters", ...fig(0, 2, den, d, u) }); },
];

export const r4 = [
  (r) => { const den = r.pick([2, 4]), d = mk(r, 0, 3, den, r.int(9, 13)), u = r.pick(UNIT), v = r.pick(d); return num(`How many of the ${d.length} measurements (in ${u}) are ${fmt(v, den)}?`, count(d, v), `${count(d, v)}`, "Count the Xs at the mark.", [`${count(d, v)}.`], { ...fig(0, 3, den, d, u) }); },
  (r) => { const den = r.pick([2, 4]), d = mk(r, 0, 3, den, r.int(9, 13)), c = d.filter((x) => x > den).length, u = r.pick(UNIT); return ch4(r, `How many of ${nm(r)}'s ${d.length} lengths (in ${u}) are longer than 1?`, String(c), [String(c + 1), String(c + 2), String(Math.max(0, c - 1) === c ? c + 3 : Math.max(0, c - 1))], "Count the Xs to the right of 1.", [`${c} Xs are right of 1.`], { ...fig(0, 3, den, d, u) }); },
  (r) => { const den = r.pick([2, 4]), d = mk(r, 0, 3, den, r.int(9, 13)), s = sorted(d), u = r.pick(UNIT), rg = (s[s.length - 1] - s[0]) / den; return num(`What is the range of the data (${d.length} lengths in ${u})? Give a decimal.`, rg, `${plain(s[s.length - 1], den)} - ${plain(s[0], den)}`, "Longest minus shortest.", [`${plain(s[s.length - 1], den)} − ${plain(s[0], den)} = ${rg}.`], { unit: u, ...fig(0, 3, den, d, u) }); },
  (r) => { const den = 4, a = r.int(1, 3), b = r.int(1, 3); return num(`A line plot has 2 Xs at ${fmt(a, den)} and 3 Xs at ${fmt(b, den)} (in metres). How many quarters of a metre is the total length of all 5?`, 2 * a + 3 * b, `2 * ${a} + 3 * ${b}`, "Two of one, three of the other.", [`2 × ${a} = ${2 * a}. 3 × ${b} = ${3 * b}.`, `${2 * a} + ${3 * b} = ${2 * a + 3 * b} quarters.`], { unit: "quarters" }); },
  (r) => { const den = r.pick([2, 4]), d = mk(r, 0, 2, den, r.int(9, 13)), m = mode(d), u = r.pick(UNIT); if (m === null) return null; return ch4(r, `${nm(r)} made a plot of ${d.length} measurements in ${u}. Which length is the most common?`, fmt(m, den), [fmt(m + 1, den), fmt(m + 2, den), fmt(m > 1 ? m - 1 : m + 3, den)], "Find the tallest pile of Xs.", [`The tallest pile of Xs is at ${fmt(m, den)}.`], { ...fig(0, 2, den, d, u) }); },
  (r) => { const den = 4, a = r.int(9, 20), b = r.int(1, 8); return num(`${nm(r)} has ${a} quarter-metre sticks laid end to end and removes ${b}. How many quarters of a metre are left?`, a - b, `${a} - ${b}`, "Subtract.", [`${a} − ${b} = ${a - b}.`], { unit: "quarters" }); },
  (r) => { const den = 4, a = r.int(5, 15); return num(`A shelf is ${fmt(a, den)} m long. How many metres is that as a decimal?`, a / den, `${a} / 4`, "Divide the number of quarters by 4.", [`${a} ÷ 4 = ${a / den}.`], { unit: "m" }); },
  (r) => { const k = r.int(3, 7), den = 4; return num(`${k} pencil pieces are each [[3/4]] inch long. What is the total length in inches? Give a decimal.`, (3 * k) / 4, `${3 * k} / 4`, "Multiply the quarters.", [`${k} × 3 = ${3 * k} quarters.`, `${3 * k} ÷ 4 = ${(3 * k) / 4}.`], { unit: "inches" }); },
  (r) => { const x = nm(r), a = r.int(5, 9), b = a + r.int(2, 4); return word(`${x} drew ${b} Xs for ${a} measurements. Type how many Xs ${x} should remove.`, [String(b - a)], "Each measurement gets one X.", [`${b} − ${a} = ${b - a}.`]); },
  (r) => { const den = 8, a = r.int(1, 7), b = r.int(1, 7); return num(`A bolt is [[${a}/8]] of an inch and a washer is [[${b}/8]] of an inch thick. How many eighths of an inch is the pile of both?`, a + b, `${a} + ${b}`, "Add the eighths.", [`${a} + ${b} = ${a + b} eighths.`], { unit: "eighths" }); },
  (r) => { const den = r.pick([2, 4]), d = mk(r, 0, 2, den, r.int(8, 12)), u = r.pick(UNIT), s = sorted(d), lo = s[0]; return num(`How many of the ${d.length} lengths (in ${u}) are the shortest length on ${nm(r)}'s plot?`, count(d, lo), `${count(d, lo)}`, "Find the leftmost X.", [`The shortest length has ${count(d, lo)} X${count(d, lo) === 1 ? "" : "s"}.`], { ...fig(0, 2, den, d, u) }); },
  (r) => { const den = 2, a = r.int(2, 6); return num(`${a} bags each hold [[1/2]] kg of rice. How many kg of rice is that? Give a decimal.`, a / 2, `${a} / 2`, "Half a kilogram, many times.", [`${a} × [[1/2]] = ${a / 2}.`], { unit: "kg" }); },
];
