// t23: Line plots with halves and quarters
import { num, word, choice, mc, ch4, nm, two, tbl, once, plotFracSvg } from "./g3-math-new-lib.mjs";

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** value v/den as plain text: "1 1/2", "3/4", "2" */
const fv = (v, den) => {
  const w = Math.floor(v / den), rem = v % den;
  if (!rem) return String(w);
  const g = gcd(rem, den), p = rem / g, q = den / g;
  return w ? `${w} ${p}/${q}` : `${p}/${q}`;
};
const fvr = (v, den) => (v % den === 0 ? String(v / den) : `[[${fv(v, den)}]]`); // rich text
const rv = (x) => (x.includes("/") ? `[[${x}]]` : x);
const FR = (v, den) => `Fraction(${v},${den})`;

const CTX = [
  { what: "ribbons", measure: "lengths of ribbons in metres", unit: "m", title: "length (m)", item: "ribbon", den: 4 },
  { what: "pieces of rope", measure: "lengths of pieces of rope in metres", unit: "m", title: "length (m)", item: "piece of rope", den: 4 },
  { what: "bags of rice", measure: "weights of bags of rice in kilograms", unit: "kg", title: "weight (kg)", item: "bag of rice", den: 4 },
  { what: "jugs of juice", measure: "amounts of juice in jugs, in litres", unit: "l", title: "amount (l)", item: "jug", den: 2 },
  { what: "bottles of water", measure: "amounts of water in bottles, in litres", unit: "l", title: "amount (l)", item: "bottle", den: 4 },
  { what: "bunches of bananas", measure: "weights of bunches of bananas in kilograms", unit: "kg", title: "weight (kg)", item: "bunch", den: 2 },
];

/** Random data set: values in 1/den units, a unique mode, a spread of at least 3 steps. */
function dataset(r, ctx = r.pick(CTX), hiWhole = null) {
  const den = ctx.den, hi = hiWhole ?? (den === 2 ? r.int(2, 3) : 2), maxv = hi * den;
  for (let tries = 0; tries < 200; tries++) {
    const n = r.int(8, 11), m = r.int(2, maxv - 1);
    const data = Array(r.int(3, 4)).fill(m);
    while (data.length < n) {
      const v = r.int(1, maxv);
      if (data.filter((x) => x === v).length >= (v === m ? 99 : 2)) continue;
      data.push(v);
    }
    const cnt = {};
    data.forEach((d) => (cnt[d] = (cnt[d] ?? 0) + 1));
    const mx = Math.max(...Object.values(cnt));
    if (Object.values(cnt).filter((c) => c === mx).length !== 1) continue;
    if (Math.max(...data) - Math.min(...data) < 3) continue;
    return { ctx, den, hi, data: r.shuffle(data), mode: +Object.keys(cnt).find((k) => cnt[k] === mx), cnt };
  }
  return null;
}
const figOf = (d) => ({ figure: plotFracSvg(0, d.hi, d.den, d.data, d.ctx.title), figureAlt: `A line plot of ${d.data.length} ${d.ctx.measure}. The scale runs from 0 to ${d.hi} with marks every ${d.den === 2 ? "1/2" : "1/4"}. Each X is one measurement.` });
const intro = (d) => `The line plot shows ${d.ctx.measure}.`;
const present = (d) => Object.keys(d.cnt).map(Number).sort((a, b) => a - b);

export const topic = {
  title: "Line plots with halves and quarters",
  goals: [
    "Make a line plot from a list of measurements in halves and quarters",
    "Read a line plot: count, find the most common measurement, and find the range",
    "Solve problems such as 'how many are longer than 3/4 m?' and 'what is the total?'",
    "Choose a sensible scale for a line plot",
  ],
  standard: "CCSS 3.MD.4 (measure lengths to halves and fourths and show data on a line plot); NC Y4 Maths: interpret and present discrete and continuous data using appropriate graphical methods",
  lesson: [
    { type: "text", text: "A line plot shows how many times each measurement happens. It is a number line with a small X above the number for every measurement. Line plots are great for measurements like lengths, weights and amounts of liquid, because those are often halves and quarters: 1/2 m of ribbon, 3/4 kg of rice, 1 1/4 litres of juice." },
    { type: "text", text: "Mali measured 9 ribbons in metres: 1/2, 3/4, 1/2, 1 1/4, 3/4, 3/4, 1, 1/2, 3/4. It is hard to see a pattern in a list. A line plot makes the pattern clear." },
    { type: "text", text: "To make a line plot: Step 1, find the smallest and the largest measurement (here 1/2 and 1 1/4). Step 2, draw a number line that covers them, with a mark for every quarter, because the smallest step in the data is a quarter. Label the whole numbers. Step 3, put one X above the correct mark for each measurement. Step 4, give the plot a title and say the unit." },
    { type: "figure", svg: plotFracSvg(0, 2, 4, [2, 3, 2, 5, 3, 3, 4, 2, 3], "length of ribbon (m)"), alt: "A line plot from 0 to 2 metres with marks every quarter. There are three X above 1/2, four X above 3/4, one X above 1 and one X above 1 1/4." },
    { type: "example", title: "Read the plot: how many ribbons are 3/4 m long?", steps: ["Find 3/4 on the number line. It is the third mark after 0.", "Count the X above it: there are 4.", "4 ribbons are 3/4 m long."] },
    { type: "example", title: "Most common, longer than 3/4, and the difference", steps: ["The tallest stack of X is above 3/4, so 3/4 m is the most common length (the mode).", "Longer than 3/4 m: the X above 1 and above 1 1/4. That is 1 + 1 = 2 ribbons.", "Longest is 1 1/4 m and shortest is 1/2 m. The difference is 1 1/4 − 1/2 = 3/4 m. This difference is called the range."] },
    { type: "example", title: "Find the total length of all 9 ribbons", steps: ["Think in quarters. 1/2 = 2 quarters, 3/4 = 3 quarters, 1 = 4 quarters, 1 1/4 = 5 quarters.", "Count × value: 3 × 2 + 4 × 3 + 1 × 4 + 1 × 5 = 6 + 12 + 4 + 5 = 27 quarters.", "27 quarters = 27/4 = 6 3/4 m.", "The ribbons are 6 3/4 m long in all."] },
    {
      type: "terms",
      terms: [
        { term: "line plot", meaning: "A graph with a number line and an X above the number for every measurement. It is also called a dot plot." },
        { term: "scale", meaning: "The marks on the number line and what they stand for, such as a mark for every 1/4." },
        { term: "mode", meaning: "The measurement that happens most often. It has the tallest stack of X." },
        { term: "range", meaning: "The difference between the largest and the smallest measurement." },
      ],
    },
    { type: "text", text: "Choosing the scale matters. If the data has halves, put a mark for every 1/2. If it has quarters, put a mark for every 1/4. All the marks must be the same distance apart, and every X must sit exactly above its mark, in neat columns. To find the mark for 1 1/4, start at the 1 and go ONE quarter further, not one mark past the end." },
    { type: "example", title: "Make a plot from a table: juice in 7 jugs (litres)", steps: ["Data: 1/2, 1, 1 1/2, 1, 1/2, 1, 2.", "Smallest is 1/2 and largest is 2, and the data has halves, so mark every 1/2 from 0 to 2.", "Count: 1/2 has 2 X, 1 has 3 X, 1 1/2 has 1 X and 2 has 1 X.", "Check: 2 + 3 + 1 + 1 = 7 X, one for every jug."] },
    { type: "tip", text: "Common mistakes. (1) Counting the height of a stack as the measurement. The height only says HOW MANY, while the position says the size. (2) Putting an X on the wrong mark when counting quarters. Start at the nearest whole number and count the marks. (3) Forgetting to check that the number of X equals the number of measurements." },
    { type: "text", text: "Go further: in the USA, rulers show inches with marks at 1/2, 1/4 and 1/8 of an inch. People there make line plots of lengths in inches, and they read them in just the same way. You could try this with a real ruler: measure ten leaves to the nearest half or quarter of a unit, and plot your own data." },
    { type: "think", text: "If a line plot has 12 X in total and the mode has 5 X, what do you know about the other measurements? What could you not know without looking at the plot?" },
  ],
  practice: [
    { kind: "number", stem: "The line plot shows amounts of water in 8 jugs, in litres. How many jugs hold exactly 1 litre?", answer: "3", check: "3", value: "3", hint: "Find 1 on the number line and count the X above it.", solution: ["Find the mark for 1.", "Count the X above it: 3.", "3 jugs hold exactly 1 litre."], unit: "jugs", figure: plotFracSvg(0, 3, 2, [1, 2, 2, 2, 3, 4, 4, 5], "amount (l)"), figureAlt: "A line plot from 0 to 3 litres with marks every half. X: one above 1/2, three above 1, one above 1 1/2, two above 2, one above 2 1/2." },
    { kind: "number", stem: "The line plot shows the amounts of water in the jugs. How many jugs are there altogether?", answer: "8", check: "1 + 3 + 1 + 2 + 1", value: "8", hint: "Count every X on the plot.", solution: ["Count the X: 1 + 3 + 1 + 2 + 1.", "That is 8.", "There are 8 jugs."], unit: "jugs", figure: plotFracSvg(0, 3, 2, [1, 2, 2, 2, 3, 4, 4, 5], "amount (l)"), figureAlt: "A line plot from 0 to 3 litres with marks every half. X: one above 1/2, three above 1, one above 1 1/2, two above 2, one above 2 1/2." },
    { kind: "choice", stem: "The line plot shows amounts of water in jugs. Which amount is the most common?", options: ["[[1/2]] l", "1 l", "[[1 1/2]] l", "2 l"], answer: 1, hint: "Look for the tallest stack of X.", solution: ["The tallest stack is above 1.", "It has 3 X.", "1 litre is the most common amount."], figure: plotFracSvg(0, 3, 2, [1, 2, 2, 2, 3, 4, 4, 5], "amount (l)"), figureAlt: "A line plot from 0 to 3 litres with marks every half. X: one above 1/2, three above 1, one above 1 1/2, two above 2, one above 2 1/2." },
    { kind: "number", stem: "How many jugs hold more than 1 litre?", answer: "4", check: "1 + 2 + 1", value: "4", hint: "Count the X to the right of the mark for 1.", solution: ["Above 1 1/2: 1 X.", "Above 2: 2 X. Above 2 1/2: 1 X.", "1 + 2 + 1 = 4.", "4 jugs hold more than 1 litre."], unit: "jugs", figure: plotFracSvg(0, 3, 2, [1, 2, 2, 2, 3, 4, 4, 5], "amount (l)"), figureAlt: "A line plot from 0 to 3 litres with marks every half. X: one above 1/2, three above 1, one above 1 1/2, two above 2, one above 2 1/2." },
    { kind: "number", stem: "What is the difference between the largest and the smallest amount, in litres?", answer: "2", check: "Fraction(5,2) - Fraction(1,2)", value: "2", hint: "Largest is the right-most X and smallest is the left-most X.", solution: ["Largest: 2 1/2 litres.", "Smallest: 1/2 litre.", "2 1/2 − 1/2 = 2.", "The difference is 2 litres."], unit: "litres", figure: plotFracSvg(0, 3, 2, [1, 2, 2, 2, 3, 4, 4, 5], "amount (l)"), figureAlt: "A line plot from 0 to 3 litres with marks every half. X: one above 1/2, three above 1, one above 1 1/2, two above 2, one above 2 1/2." },
    { kind: "number", stem: "The line plot shows 9 lengths of rope in metres. How many pieces are 1 1/4 m long?", answer: "3", check: "3", value: "3", hint: "Find the mark one quarter after 1.", solution: ["1 1/4 is one mark after 1.", "Count the X above it: 3.", "3 pieces are 1 1/4 m long."], unit: "pieces", figure: plotFracSvg(0, 2, 4, [3, 4, 4, 5, 5, 5, 6, 7, 8], "length (m)"), figureAlt: "A line plot from 0 to 2 metres with marks every quarter. X: one above 3/4, two above 1, three above 1 1/4, one above 1 1/2, one above 1 3/4, one above 2." },
    { kind: "number", stem: "How many of these pieces of rope are shorter than 1 1/4 m?", answer: "3", check: "1 + 2", value: "3", hint: "Count the X to the left of 1 1/4.", solution: ["Above 3/4: 1 X.", "Above 1: 2 X.", "1 + 2 = 3.", "3 pieces are shorter than 1 1/4 m."], unit: "pieces", figure: plotFracSvg(0, 2, 4, [3, 4, 4, 5, 5, 5, 6, 7, 8], "length (m)"), figureAlt: "A line plot from 0 to 2 metres with marks every quarter. X: one above 3/4, two above 1, three above 1 1/4, one above 1 1/2, one above 1 3/4, one above 2." },
    { kind: "number", stem: "What is the difference between the longest and the shortest piece of rope, in metres?", answer: "1 1/4", check: "Fraction(8,4) - Fraction(3,4)", value: "5/4", hint: "Longest is 2 m. Find the shortest.", solution: ["Longest: 2 m. Shortest: 3/4 m.", "2 − 3/4 = 1 1/4.", "The difference is 1 1/4 m."], unit: "m", figure: plotFracSvg(0, 2, 4, [3, 4, 4, 5, 5, 5, 6, 7, 8], "length (m)"), figureAlt: "A line plot from 0 to 2 metres with marks every quarter. X: one above 3/4, two above 1, three above 1 1/4, one above 1 1/2, one above 1 3/4, one above 2." },
    { kind: "number", stem: "Mali measures 6 ribbons: 1/2 m, 3/4 m, 3/4 m, 1 m, 1/2 m, 3/4 m. On a line plot, how many X are above 3/4?", answer: "3", check: "3", value: "3", hint: "Count how many times 3/4 appears in the list.", solution: ["The list has 3/4 three times.", "Each measurement gets one X.", "There are 3 X above 3/4."], table: { header: ["Ribbon", "1", "2", "3", "4", "5", "6"], rows: [["Length (m)", "[[1/2]]", "[[3/4]]", "[[3/4]]", "1", "[[1/2]]", "[[3/4]]"]] } },
    { kind: "number", stem: "A line plot has marks for every quarter. How many marks are there between 0 and 1, not counting 0 and 1?", answer: "3", check: "3", value: "3", hint: "List them: 1/4, ...", solution: ["The marks between 0 and 1 are 1/4, 1/2 and 3/4.", "There are 3 marks."] },
    { kind: "choice", stem: "The lengths are 1/2 m, 3/4 m, 1 m and 1 1/4 m. Which scale should the line plot use?", options: ["A mark for every 1 m", "A mark for every 1/2 m", "A mark for every 1/4 m", "A mark for every 3/4 m"], answer: 2, hint: "The smallest step in the data decides the scale.", solution: ["The data includes quarters (3/4 and 1 1/4).", "So marks are needed at every quarter.", "A mark for every 1/4 m is the best scale."] },
    { kind: "number", stem: "The line plot shows the weights of 8 bags of sugar in kilograms. What is the total weight of all the bags in kg?", answer: "6", check: "(1 + 2 + 2 + 2 + 3 + 4 + 4 + 6) / 4", value: "6", hint: "Count in quarters first: 1/4, 1/2, 1/2, 1/2, 3/4, 1, 1, 1 1/2.", solution: ["In quarters the bags weigh 1, 2, 2, 2, 3, 4, 4 and 6 quarters.", "1 + 2 + 2 + 2 + 3 + 4 + 4 + 6 = 24 quarters.", "24 quarters = 24/4 = 6 kg.", "The total weight is 6 kg."], unit: "kg", figure: plotFracSvg(0, 2, 4, [1, 2, 2, 2, 3, 4, 4, 6], "weight (kg)"), figureAlt: "A line plot from 0 to 2 kilograms with marks every quarter. X: one above 1/4, three above 1/2, one above 3/4, two above 1, one above 1 1/2." },
    { kind: "word", stem: "Ton says the tallest stack of X on a line plot shows the biggest measurement. Is Ton right? Type yes or no.", answers: ["no"], hint: "What does the height of a stack tell you?", solution: ["The height of a stack shows how MANY times a measurement happens.", "The biggest measurement is the right-most X.", "So Ton is not right."] },
    { kind: "number", stem: "Three pieces of ribbon are each 1 1/4 m long. They are joined end to end. What is the total length in metres?", answer: "3 3/4", check: "3 * Fraction(5,4)", value: "15/4", hint: "Count in quarters: each piece is 5 quarters.", solution: ["Each piece is 5 quarters.", "3 × 5 = 15 quarters.", "15/4 = 3 3/4.", "The total length is 3 3/4 m."], unit: "m" },
    { kind: "number", stem: "On the rope line plot, how many more pieces are 1 1/4 m long than 3/4 m long?", answer: "2", check: "3 - 1", value: "2", hint: "Count the X for each length, then subtract.", solution: ["1 1/4 m has 3 X.", "3/4 m has 1 X.", "3 − 1 = 2.", "2 more pieces are 1 1/4 m long."], unit: "pieces", figure: plotFracSvg(0, 2, 4, [3, 4, 4, 5, 5, 5, 6, 7, 8], "length (m)"), figureAlt: "A line plot from 0 to 2 metres with marks every quarter. X: one above 3/4, two above 1, three above 1 1/4, one above 1 1/2, one above 1 3/4, one above 2." },
  ],
  check: [
    { kind: "number", stem: "The line plot shows 7 lengths of string in metres. How many pieces are longer than 3/4 m?", answer: "3", check: "1 + 2", value: "3", hint: "Count the X to the right of the mark for 3/4.", solution: ["Above 1: 1 X.", "Above 1 1/4: 2 X.", "1 + 2 = 3.", "3 pieces are longer than 3/4 m."], unit: "pieces", figure: plotFracSvg(0, 2, 4, [2, 3, 3, 3, 4, 5, 5], "length (m)"), figureAlt: "A line plot from 0 to 2 metres with marks every quarter. X: one above 1/2, three above 3/4, one above 1, two above 1 1/4." },
    { kind: "number", stem: "Mali measures 5 pieces of string: 1/2 m, 1/4 m, 3/4 m, 1/2 m and 1/2 m. On a line plot, how many X are above 1/2?", answer: "3", check: "3", value: "3", hint: "Count how many times 1/2 is in the list.", solution: ["The list has 1/2 three times.", "So there are 3 X above 1/2."], table: { header: ["String", "1", "2", "3", "4", "5"], rows: [["Length (m)", "[[1/2]]", "[[1/4]]", "[[3/4]]", "[[1/2]]", "[[1/2]]"]] } },
  ],
  quest: "The Banana Weigh-In",
  story: {
    hook: [
      { who: "narrator", text: "On Treasure Isle II, Hoot weighs bunches of bananas for the fair.", mood: "calm" },
      { who: "Hoot", text: "My list says 3/4 kg, 1 kg, 3/4 kg, 1/2 kg... I can't see a pattern.", mood: "sad" },
      { who: "Win", text: "Which weight do most bunches have? Which is the heaviest?", mood: "curious" },
      { who: "Nok", text: "A list is messy. Could we draw it on a number line?", mood: "curious" },
    ],
    ending: [
      { who: "Nok", text: "One X above each weight. The tallest stack is at 3/4 kg!", mood: "excited" },
      { who: "Win", text: "Now it is clear. Most bunches weigh 3/4 kg.", mood: "calm" },
      { who: "narrator", text: "Hoot packs the 3/4 kg bunches into the fair baskets.", mood: "hype" },
      { who: "teacher", text: "You turned a messy list into a picture. That is what data scientists do!", mood: "excited" },
    ],
  },
  facts: ["A line plot is also called a dot plot.", "In the USA, rulers show inches with marks at halves, quarters and eighths of an inch, so line plots there often use fractions of an inch."],
};

const withFig = (d, extra = {}) => ({ ...figOf(d), ...extra });
const ct = (d, v) => d.cnt[v] ?? 0;
const count = (d, f) => d.data.filter(f).length;

export const r2 = [
  (r) => { const d = dataset(r); if (!d) return null; const v = r.pick(present(d)); return num(`${intro(d)} How many X are above ${fvr(v, d.den)}?`, ct(d, v), `${ct(d, v)}`, "Find the mark on the number line and count the X above it.", [`Find the mark for ${fv(v, d.den)}.`, `Count the X above it: ${ct(d, v)}.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; return num(`${intro(d)} How many ${d.ctx.what} are there altogether?`, d.data.length, `${d.data.length}`, "Count every X on the plot.", [`Add up the X above every mark.`, `There are ${d.data.length} ${d.ctx.what}.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; const opts = present(d); const wr = opts.filter((x) => x !== d.mode).slice(0, 3); if (wr.length < 2) return null; return choice(r, `${intro(d)} Which measurement is the most common?`, `${fvr(d.mode, d.den)} ${d.ctx.unit}`, wr.map((x) => `${fvr(x, d.den)} ${d.ctx.unit}`), "Look for the tallest stack of X.", [`The tallest stack is above ${fv(d.mode, d.den)}.`, `It has ${ct(d, d.mode)} X.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; const ps = present(d); const v = ps[r.int(1, ps.length - 2)]; const n = count(d, (x) => x > v); return num(`${intro(d)} How many measurements are more than ${fvr(v, d.den)} ${d.ctx.unit}?`, n, `${n}`, "Count the X to the right of that mark.", [`Count the X to the right of ${fv(v, d.den)}.`, `There are ${n}.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; const ps = present(d); const v = ps[r.int(1, ps.length - 2)]; const n = count(d, (x) => x < v); return num(`${intro(d)} How many measurements are less than ${fvr(v, d.den)} ${d.ctx.unit}?`, n, `${n}`, "Count the X to the left of that mark.", [`Count the X to the left of ${fv(v, d.den)}.`, `There are ${n}.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; const mx = Math.max(...d.data), mn = Math.min(...d.data); return num(`${intro(d)} What is the difference between the largest and the smallest measurement, in ${d.ctx.unit}?`, fv(mx - mn, d.den), FR(mx - mn, d.den), "Find the right-most X and the left-most X.", [`Largest: ${fv(mx, d.den)}.`, `Smallest: ${fv(mn, d.den)}.`, `${fv(mx, d.den)} − ${fv(mn, d.den)} = ${fv(mx - mn, d.den)}.`], withFig(d, { unit: d.ctx.unit })); },
  (r) => { const d = dataset(r); if (!d) return null; const ps = present(d); const a = ps[r.int(0, ps.length - 1)]; let b = ps[r.int(0, ps.length - 1)]; if (a === b) return null; const hi = ct(d, a) >= ct(d, b) ? a : b, lo = hi === a ? b : a; if (ct(d, hi) === ct(d, lo)) return null; return num(`${intro(d)} How many more X are above ${fvr(hi, d.den)} than above ${fvr(lo, d.den)}?`, ct(d, hi) - ct(d, lo), `${ct(d, hi) - ct(d, lo)}`, "Count the X for each mark and subtract.", [`${fv(hi, d.den)} has ${ct(d, hi)} X.`, `${fv(lo, d.den)} has ${ct(d, lo)} X.`, `${ct(d, hi)} − ${ct(d, lo)} = ${ct(d, hi) - ct(d, lo)}.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; return num(`${intro(d)} How many different measurements are shown?`, present(d).length, `${present(d).length}`, "Count the marks that have at least one X.", [`The marks with X are ${present(d).map((x) => fv(x, d.den)).join(", ")}.`, `There are ${present(d).length} different measurements.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; const tot = d.data.reduce((a, b) => a + b, 0); return num(`${intro(d)} What is the total of all the measurements in ${d.ctx.unit}?`, fv(tot, d.den), FR(tot, d.den), `Add them in ${d.den === 2 ? "halves" : "quarters"} and then change back.`, [`In ${d.den === 2 ? "halves" : "quarters"} the measurements are ${d.data.slice().sort((a, b) => a - b).join(", ")}.`, `They add to ${tot} ${d.den === 2 ? "halves" : "quarters"}.`, `${tot}/${d.den} = ${fv(tot, d.den)} ${d.ctx.unit}.`], withFig(d, { unit: d.ctx.unit })); },
  (r) => { const den = r.pick([2, 4]); const k = den === 2 ? r.int(4, 7) : r.int(4, 6); const hi = r.int(1, 2); const lst = Array.from({ length: k }, () => r.int(1, den * (den === 2 ? 2 : 1))); const vals = lst.map((x) => fvr(x, den)); const target = r.pick(lst); const c = lst.filter((x) => x === target).length; return num(`The measurements are ${vals.join(", ")} (in metres). On a line plot, how many X will be above ${fvr(target, den)}?`, c, `${c}`, "Count how many times it appears in the list.", [`${fv(target, den)} appears ${c} time${c > 1 ? "s" : ""}.`, `There will be ${c} X.`]); },
  (r) => { const sc = r.pick([[[1, 2, 3], "1/2 m, 1 m and 1 1/2 m", 2, "every 1/2 m"], [[1, 3, 4], "1/4 m, 3/4 m and 1 m", 4, "every 1/4 m"], [[2, 3, 5], "1/2 m, 3/4 m and 1 1/4 m", 4, "every 1/4 m"], [[2, 4, 6], "1/2 m, 1 m and 1 1/2 m", 2, "every 1/2 m"]]); const [, txt, den, good] = sc; const wrongs = ["every 1 m", "every 1/4 m", "every 1/2 m", "every 3/4 m"].filter((x) => x !== good); return choice(r, `A line plot will show the lengths ${txt}. Which scale is best?`, `A mark ${good}`, wrongs.slice(0, 3).map((x) => `A mark ${x}`), "The smallest step in the data decides.", [`The data uses ${den === 2 ? "halves" : "quarters"}.`, `A mark ${good} lets you show every length.`]); },
  (r) => { const d = dataset(r); if (!d) return null; const ps = present(d); const v = ps[r.int(0, ps.length - 1)]; const t = (ct(d, v) * v); return num(`${intro(d)} All the ${d.ctx.what} that measure ${fvr(v, d.den)} ${d.ctx.unit} are put together. What is their total in ${d.ctx.unit}?`, fv(t, d.den), FR(t, d.den), `Multiply the number of X by the measurement.`, [`There are ${ct(d, v)} X above ${fv(v, d.den)}.`, `${ct(d, v)} × ${v}/${d.den} = ${t}/${d.den}.`, `${t}/${d.den} = ${fv(t, d.den)} ${d.ctx.unit}.`], withFig(d, { unit: d.ctx.unit })); },
  (r) => { const d = dataset(r); if (!d) return null; return num(`${intro(d)} How many measurements are the same as the most common one?`, ct(d, d.mode), `${ct(d, d.mode)}`, "Find the tallest stack and count its X.", [`The mode is ${fv(d.mode, d.den)}.`, `It has ${ct(d, d.mode)} X.`], withFig(d)); },
];

export const r3 = [
  (r) => { const d = dataset(r); if (!d) return null; const ps = present(d); const a = ps[0], b = ps[ps.length - 1]; const n = count(d, (x) => x === a || x === b); return num(`${intro(d)} How many measurements are the smallest or the largest value?`, n, `${n}`, "Count the X above the left-most and the right-most marks.", [`Smallest ${fv(a, d.den)}: ${ct(d, a)} X.`, `Largest ${fv(b, d.den)}: ${ct(d, b)} X.`, `${ct(d, a)} + ${ct(d, b)} = ${n}.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; const ps = present(d); const lo = ps[1], hi = ps[ps.length - 2]; if (lo > hi) return null; const n = count(d, (x) => x >= lo && x <= hi); return num(`${intro(d)} How many measurements are from ${fvr(lo, d.den)} to ${fvr(hi, d.den)} ${d.ctx.unit}, including both ends?`, n, `${n}`, "Count the X from the first mark to the last mark.", [`Count the X above the marks from ${fv(lo, d.den)} to ${fv(hi, d.den)}.`, `There are ${n}.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; const tot = d.data.reduce((a, b) => a + b, 0); const n = d.data.length; return num(`${intro(d)} ${nm(r)} says the total is ${fv(tot + d.den, d.den)} ${d.ctx.unit}. What is the correct total in ${d.ctx.unit}?`, fv(tot, d.den), FR(tot, d.den), "Count in the smallest unit and add carefully.", [`In ${d.den === 2 ? "halves" : "quarters"}, add all ${n} measurements: ${tot}.`, `${tot}/${d.den} = ${fv(tot, d.den)}.`], withFig(d, { unit: d.ctx.unit })); },
  (r) => { const d = dataset(r); if (!d) return null; const ps = present(d); const v = ps[r.int(1, ps.length - 1)]; const n = count(d, (x) => x >= v); return num(`${intro(d)} How many measurements are at least ${fvr(v, d.den)} ${d.ctx.unit}?`, n, `${n}`, "'At least' includes that mark and everything to its right.", [`Count the X from ${fv(v, d.den)} to the right end.`, `There are ${n}.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; const ps = present(d); const a = ps[0]; const n = d.data.length; const p = count(d, (x) => x > d.mode); return num(`${intro(d)} How many measurements are longer or heavier than the most common one?`, p, `${p}`, "Find the mode first, then count the X to its right.", [`The mode is ${fv(d.mode, d.den)}.`, `Count the X to its right: ${p}.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; const mx = Math.max(...d.data), mn = Math.min(...d.data); const mx2 = fv(mx, d.den), mn2 = fv(mn, d.den); const [n1, n2] = two(r); return word(`${n1} says the range is ${fv(mx + mn, d.den)}. ${n2} says the range is ${fv(mx - mn, d.den)}. Who is right? Type ${n1} or ${n2}.`, [n2], "The range is the difference between the largest and the smallest.", [`Largest ${mx2}, smallest ${mn2}.`, `The range is ${mx2} − ${mn2} = ${fv(mx - mn, d.den)}.`, `${n2} is right.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; const k = d.data.length, c = ct(d, d.mode); return num(`${intro(d)} What fraction of all the measurements are the most common one? Write it as a fraction.`, `${c}/${k}`, FR(c, k), "Count the X in the tallest stack and the X in all.", [`The mode has ${c} X.`, `All together there are ${k} X.`, `The fraction is ${c}/${k}.`], withFig(d)); },
  (r) => { const den = r.pick([2, 4]); const n = r.int(5, 8); const lst = Array.from({ length: n }, () => r.int(1, den * 2)); const mx = Math.max(...lst), mn = Math.min(...lst); return num(`A table shows ${n} lengths, in metres: ${lst.map((x) => fvr(x, den)).join(", ")}. A line plot of these will have X in a row from the smallest to the largest. What is the range in metres?`, fv(mx - mn, den), FR(mx - mn, den), "Largest minus smallest.", [`Largest ${fv(mx, den)}, smallest ${fv(mn, den)}.`, `${fv(mx, den)} − ${fv(mn, den)} = ${fv(mx - mn, den)}.`], { unit: "m" }); },
  (r) => { const d = dataset(r); if (!d) return null; const [a, b] = present(d).slice(-2); const t = ct(d, a) * a + ct(d, b) * b; return num(`${intro(d)} What is the total of the two biggest measurements' stacks, that is, all the ${fvr(a, d.den)} and all the ${fvr(b, d.den)} ${d.ctx.unit}? Answer in ${d.ctx.unit}.`, fv(t, d.den), FR(t, d.den), `Count × value for each, in ${d.den === 2 ? "halves" : "quarters"}.`, [`${ct(d, a)} × ${a} + ${ct(d, b)} × ${b} = ${t} ${d.den === 2 ? "halves" : "quarters"}.`, `${t}/${d.den} = ${fv(t, d.den)}.`], withFig(d, { unit: d.ctx.unit })); },
];

export const r4 = [
  (r) => { const d = dataset(r); if (!d) return null; const v = r.pick(present(d)); return num(`${intro(d)} How many X are above ${fvr(v, d.den)}?`, ct(d, v), `${ct(d, v)}`, "Count the X above the mark.", [`There are ${ct(d, v)} X above ${fv(v, d.den)}.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; const ps = present(d); const wr = ps.filter((x) => x !== d.mode); if (wr.length < 3) return null; return ch4(r, `${intro(d)} Which measurement happens most often?`, `${fvr(d.mode, d.den)} ${d.ctx.unit}`, wr.slice(0, 3).map((x) => `${fvr(x, d.den)} ${d.ctx.unit}`), "The tallest stack.", [`The tallest stack is above ${fv(d.mode, d.den)}.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; const mx = Math.max(...d.data), mn = Math.min(...d.data); const right = fv(mx - mn, d.den); const w = [fv(mx + mn, d.den), fv(mx, d.den), fv(mx - mn + d.den, d.den), fv(mx - mn + 1, d.den)].filter((x, i, a) => x !== right && a.indexOf(x) === i); if (w.length < 3) return null; return ch4(r, `${intro(d)} What is the range in ${d.ctx.unit}?`, rv(right), w.slice(0, 3).map(rv), "Largest minus smallest.", [`Largest ${fv(mx, d.den)}, smallest ${fv(mn, d.den)}.`, `The range is ${right}.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; const ps = present(d); const v = ps[r.int(1, ps.length - 1)]; const n = count(d, (x) => x >= v); return num(`${intro(d)} How many measurements are ${fvr(v, d.den)} ${d.ctx.unit} or more?`, n, `${n}`, "Count that mark and everything to its right.", [`Count the X from ${fv(v, d.den)} to the end.`, `The answer is ${n}.`], withFig(d)); },
  (r) => { const d = dataset(r); if (!d) return null; const tot = d.data.reduce((a, b) => a + b, 0); return num(`${intro(d)} What is the total of all the measurements, in ${d.ctx.unit}?`, fv(tot, d.den), FR(tot, d.den), "Add in halves or quarters, then change back.", [`Total = ${tot}/${d.den}.`, `${tot}/${d.den} = ${fv(tot, d.den)} ${d.ctx.unit}.`], withFig(d, { unit: d.ctx.unit })); },
  (r) => { const d = dataset(r); if (!d) return null; return word(`${nm(r)} counted ${d.data.length + 1} X on this plot, but there are ${d.data.length} ${d.ctx.what}. Is the count right? Type yes or no.`, ["no"], "Each X stands for one measurement.", [`There are ${d.data.length} ${d.ctx.what}, so there should be ${d.data.length} X.`, "The count of one extra X is not right."], withFig(d)); },
  (r) => { const den = r.pick([4, 8]), a = r.int(1, den - 1), b = r.int(1, den - 1); if (a === b) return null; const mx = Math.max(a, b), mn = Math.min(a, b); return choice(r, `Which is greater: [[${a}/${den}]] or [[${b}/${den}]]?`, `[[${mx}/${den}]]`, [`[[${mn}/${den}]]`, "They are equal"], "Same denominator: compare the numerators.", [`${mx} is more than ${mn}.`, `[[${mx}/${den}]] is greater.`]); },
  (r) => { const den = r.pick([4, 8]), a = r.int(2, den - 1), b = r.int(2, den - 1); return num(`[[${a}/${den}]] + [[${b}/${den}]] = ___`, a + b >= den ? fv(a + b, den) : `${a + b}/${den}`, FR(a + b, den), "Add the numerators and keep the denominator.", [`${a} + ${b} = ${a + b}.`, `${a + b}/${den} = ${fv(a + b, den)}.`]); },
  (r) => { const a = r.int(3, 9), b = r.int(3, 9); return num(`A bar chart shows ${a * 10} visitors on Monday and ${b * 10} on Tuesday. How many visitors came on the two days?`, (a + b) * 10, `${(a + b) * 10}`, "Add the two numbers.", [`${a * 10} + ${b * 10} = ${(a + b) * 10}.`]); },
  (r) => { const d = dataset(r); if (!d) return null; const ps = present(d); const v = ps[0]; const c = ct(d, v); return num(`${intro(d)} The smallest measurement is shown by the left-most X. How many X are above it?`, c, `${c}`, "Find the left-most mark with an X and count.", [`The smallest is ${fv(v, d.den)}.`, `${c} X are above it.`], withFig(d)); },
];
