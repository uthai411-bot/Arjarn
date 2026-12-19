// t24: line plots with fraction scales, mode, range and the mean as a fair share
import { num, word, choice, mc, ch4, nm, two, tbl, sep, dec, nz, R, plotFracSvg } from "./g5-math-new-lib.mjs";

const g = (a, b) => (b ? g(b, a % b) : a);
/** text of k/den as a whole number, fraction or mixed number, for stems and options */
const ft = (k, den) => {
  const gg = g(k, den), n = k / gg, d = den / gg;
  if (d === 1) return String(n);
  const w = Math.floor(n / d), rem = n % d;
  return w ? `[[${w} ${rem}/${d}]]` : `[[${n}/${d}]]`;
};
/** answer text for a Fraction: "p/q" or integer */
const fa = (k, den) => {
  const gg = g(k, den), n = k / gg, d = den / gg;
  return d === 1 ? String(n) : `${n}/${d}`;
};
const plotFig = (lo, hi, den, data, what) => ({ figure: plotFracSvg(lo, hi, den, data, what), figureAlt: `A line plot of ${what}. Each X is one item. ${[...new Set(data)].sort((a, b) => a - b).map((v) => `${data.filter((d) => d === v).length} at ${v}/${den}`).join(", ")}.` });

const D1 = [1, 2, 2, 3, 3, 3, 4, 6];
const D2 = [1, 2, 2, 3, 3, 3, 5];

export const topic = {
  title: "Line plots, data and the mean",
  goals: [
    "Read and make line plots whose scale uses halves, quarters and eighths",
    "Find the mode, the range and the total from a line plot",
    "Use the mean as a fair share, by sharing the total equally",
    "Compare two data sets using their mean and range",
  ],
  standard: "CCSS 5.MD.2 (make and interpret a line plot to display measurements in fractions of a unit, and use operations on fractions to solve problems); NC Y6 Maths: calculate and interpret the mean as an average; solve problems using information presented in tables and graphs; CCSS 6.SP.5 (mode, range, mean as a fair share)",
  lesson: [
    { type: "text", text: "A line plot shows data above a number line. Each item gets an X above its value, so a tall stack of Xs means many items have that value. Line plots are very useful for measurements such as lengths and amounts, and the scale often uses fractions. If a ruler is marked in quarters, the marks on the line are 0, [[1/4]], [[1/2]], [[3/4]], 1 and so on. Every item of data is one X, so the number of Xs is the number of items." },
    { type: "figure", svg: plotFracSvg(0, 2, 4, D1, "ribbon length in metres"), alt: "A line plot of ribbon length in metres, with a scale in quarters from 0 to 2. There is 1 X at one quarter, 2 at one half, 3 at three quarters, 1 at 1 and 1 at one and a half." },
    { type: "text", text: "This plot shows the lengths of 8 pieces of ribbon, in metres. We can read lots of facts. The shortest piece is [[1/4]] m and the longest is [[1 1/2]] m. The most common length is [[3/4]] m, because it has the tallest stack of 3 Xs. The most common value is called the **mode**. The **range** is the longest minus the shortest: [[1 1/2]] − [[1/4]] = [[1 1/4]] m." },
    { type: "example", title: "Use the plot: how many pieces are longer than [[1/2]] m, and what is the total length of all the ribbon?", steps: ["Pieces longer than [[1/2]] m: the Xs at [[3/4]] (3), at 1 (1) and at [[1 1/2]] (1). That is 3 + 1 + 1 = 5 pieces.", "Total length: change everything to quarters. 1 piece of 1 quarter, 2 of 2 quarters, 3 of 3 quarters, 1 of 4 quarters and 1 of 6 quarters.", "That is 1 + 4 + 9 + 4 + 6 = 24 quarters.", "24 quarters = 24 ÷ 4 = 6 m in total."] },
    { type: "terms", terms: [{ term: "line plot", meaning: "A graph with a number line and an X above the line for each item of data." }, { term: "mode", meaning: "The value that appears most often in the data." }, { term: "range", meaning: "The largest value minus the smallest value. It shows how spread out the data is." }, { term: "mean", meaning: "The fair share: the total of the data divided by the number of items. It is what each item would be if they were all levelled out." }] },
    { type: "text", text: "The mean is a 'fair share'. Suppose 5 jugs hold [[1/4]], [[1/2]], [[1/2]], [[1/2]] and [[3/4]] litre of juice. If you pour all the juice together and share it equally among the jugs, how much goes in each? The total is 1 + 2 + 2 + 2 + 3 = 10 quarters = [[10/4]] litres. Dividing by 5 jugs: [[10/4]] ÷ 5 = [[2/4]] = [[1/2]] litre. So the mean is [[1/2]] litre. This uses the idea from earlier that a fraction is a division." },
    { type: "example", title: "Two teams score points in 4 games. Team A: 4, 6, 5, 5. Team B: 1, 9, 5, 5. Compare them", steps: ["Team A: total 4 + 6 + 5 + 5 = 20. Mean = 20 ÷ 4 = 5. Range = 6 − 4 = 2.", "Team B: total 1 + 9 + 5 + 5 = 20. Mean = 20 ÷ 4 = 5. Range = 9 − 1 = 8.", "The means are equal, so on average the teams score the same.", "Team B's range is much bigger, so its scores are more spread out and less steady."] },
    { type: "example", title: "The mean of 5 numbers is 6. Four of them are 3, 5, 8 and 9. What is the fifth number?", steps: ["If the mean is 6 for 5 numbers, the total must be 5 × 6 = 30.", "The four known numbers add to 3 + 5 + 8 + 9 = 25.", "The fifth number is 30 − 25 = 5.", "Check: (3 + 5 + 8 + 9 + 5) ÷ 5 = 30 ÷ 5 = 6."] },
    { type: "tip", text: "Common mistakes. (1) Reading the number under an X as the number of items. The height of the stack tells you how many items. (2) Mixing up the mode (most common value), the range (biggest − smallest) and the mean (total ÷ number of items). (3) Adding fractions by adding the numerators and denominators: [[1/2]] + [[1/4]] is [[3/4]], not [[2/6]]. (4) Forgetting to count every X when you divide to find the mean. (5) A mean that is bigger than the largest value or smaller than the smallest value must be wrong." },
    { type: "text", text: "Go further: you can make your own line plot from a table. Measure the lengths of ten leaves to the nearest quarter of a centimetre, draw a number line marked in quarters and put one X above each leaf's length. Then find the mode, the range and the mean. When you compare two plots, say what is the same (perhaps the mean) and what is different (perhaps the range)." },
    { type: "think", text: "Two classes have the same mean score on a quiz, but one class has a much bigger range. What does that tell you about the pupils in that class? Which class would you describe as more 'consistent'?" },
  ],
  practice: [
    num("The line plot shows ribbon lengths in metres. How many pieces are [[3/4]] m long?", 3, "3", "Count the Xs above [[3/4]].", ["There are 3 Xs above [[3/4]].", "So 3 pieces are [[3/4]] m long."], plotFig(0, 2, 4, D1, "ribbon length in metres")),
    num("The line plot shows ribbon lengths in metres. How many pieces of ribbon are there altogether?", 8, "8", "Count every X.", ["1 + 2 + 3 + 1 + 1 = 8.", "There are 8 pieces."], plotFig(0, 2, 4, D1, "ribbon length in metres")),
    mc("The line plot shows ribbon lengths in metres. What is the most common length?", ["[[1/4]] m", "[[1/2]] m", "[[3/4]] m", "1 m"], 2, "Find the tallest stack of Xs.", ["The tallest stack has 3 Xs, above [[3/4]].", "The mode is [[3/4]] m."], plotFig(0, 2, 4, D1, "ribbon length in metres")),
    num("The line plot shows ribbon lengths in metres. What is the range, in metres?", "5/4", "Fraction(5, 4)", "Longest minus shortest.", ["The longest is [[1 1/2]] and the shortest is [[1/4]].", "[[1 1/2]] − [[1/4]] = [[1 1/4]]."], plotFig(0, 2, 4, D1, "ribbon length in metres")),
    num("The line plot shows ribbon lengths in metres. How many pieces are longer than [[1/2]] m?", 5, "5", "Count the Xs to the right of [[1/2]].", ["3 at [[3/4]], 1 at 1 and 1 at [[1 1/2]].", "3 + 1 + 1 = 5 pieces."], plotFig(0, 2, 4, D1, "ribbon length in metres")),
    num("The line plot shows ribbon lengths in metres. What is the total length of all the ribbon, in metres?", 6, "(1 + 2 * 2 + 3 * 3 + 4 + 6) / 4", "Change every length to quarters and add.", ["1 + 4 + 9 + 4 + 6 = 24 quarters.", "24 ÷ 4 = 6.", "The total is 6 m."], plotFig(0, 2, 4, D1, "ribbon length in metres")),
    num("The line plot shows ribbon lengths in metres. If all 8 pieces were the same length with the same total, how long would each be, in metres?", "3/4", "Fraction(6, 8)", "Mean = total ÷ number of pieces.", ["The total is 6 m and there are 8 pieces.", "6 ÷ 8 = [[3/4]].", "Each piece would be [[3/4]] m."], plotFig(0, 2, 4, D1, "ribbon length in metres")),
    num("Five jugs hold [[1/4]], [[1/2]], [[1/2]], [[1/2]] and [[3/4]] litre. If the juice is shared equally, how much is in each jug, in litres?", "1/2", "Fraction(10, 4) / 5", "Add the quarters, then divide by 5.", ["1 + 2 + 2 + 2 + 3 = 10 quarters = [[10/4]] litres.", "[[10/4]] ÷ 5 = [[1/2]] litre."]),
    num("Find the mean of 3, 7, 8, 10 and 12.", 8, "(3 + 7 + 8 + 10 + 12) / 5", "Add them up and divide by how many there are.", ["3 + 7 + 8 + 10 + 12 = 40.", "40 ÷ 5 = 8."]),
    num("The mean of 5 numbers is 6. Four of them are 3, 5, 8 and 9. What is the fifth number?", 5, "5 * 6 - 3 - 5 - 8 - 9", "Find the total first.", ["The total is 5 × 6 = 30.", "3 + 5 + 8 + 9 = 25.", "30 − 25 = 5."]),
    mc("Team A scores 4, 6, 5, 5 and Team B scores 1, 9, 5, 5. Which statement is true?", ["The means are equal and Team B has the bigger range", "Team A has the bigger mean", "The ranges are equal", "Team B has the bigger mean"], 0, "Work out the mean and the range of each team.", ["Both totals are 20, so both means are 5.", "Team A's range is 2 and Team B's range is 8.", "The means are equal and Team B has the bigger range."]),
    num("What is the range of 12, 15, 9, 21 and 18?", 12, "21 - 9", "Biggest minus smallest.", ["The biggest is 21 and the smallest is 9.", "21 − 9 = 12."]),
    num("What is the mode of 2, 3, 3, 5, 3, 7, 5?", 3, "3", "Which value appears most often?", ["3 appears 3 times, 5 appears 2 times and the others once.", "The mode is 3."]),
    num("The line plot shows plant heights in centimetres, in halves. What is the total height of all the plants, in centimetres?", 9.5, "(1 + 2 * 2 + 3 * 3 + 5) / 2", "Change each height to halves and add.", ["1 + 4 + 9 + 5 = 19 halves.", "19 ÷ 2 = 9.5.", "The total is 9.5 cm."], plotFig(0, 3, 2, D2, "plant height in centimetres")),
  ],
  check: [
    num("Find the mean of 4, 9, 7, 6 and 9.", 7, "(4 + 9 + 7 + 6 + 9) / 5", "Add them and divide by 5.", ["4 + 9 + 7 + 6 + 9 = 35.", "35 ÷ 5 = 7."]),
    num("The line plot shows ribbon lengths in metres. How many pieces are shorter than [[3/4]] m?", 3, "3", "Count the Xs to the left of [[3/4]].", ["1 at [[1/4]] and 2 at [[1/2]].", "1 + 2 = 3 pieces."], plotFig(0, 2, 4, D1, "ribbon length in metres")),
  ],
  quest: "The Great Ribbon Race",
  story: {
    hook: [
      { who: "Fah", text: "The school fair is selling ribbon, and we measured every piece in quarters of a metre.", mood: "curious" },
      { who: "Krit", text: "The customers want equal pieces. Can we level them out?", mood: "curious" },
      { who: "Bit", text: "I counted every X. I got 8 pieces, and then I lost count of the metres.", mood: "sad" },
    ],
    ending: [
      { who: "Fah", text: "The pieces add up to 6 metres, and 6 ÷ 8 = 3/4.", mood: "excited" },
      { who: "Krit", text: "So fair-sharing makes 8 pieces of 3/4 m each.", mood: "excited" },
      { who: "Bit", text: "The mean is the fair share. I will never lose my metres again.", mood: "calm" },
      { who: "teacher", text: "You read the plot, added the quarters and shared equally. That is real data work!", mood: "excited" },
    ],
  },
  facts: ["A line plot is a quick way to see data without a lot of drawing, and you can make one on squared paper in a minute.", "The word 'average' comes from an old word for the damage shared out between ships' owners after a storm, so the idea of fair sharing is very old."],
};

const names = ["Mali", "Ton", "Fah", "Krit", "Nok", "Pim", "Ben", "Mia"];
const things = [["ribbon length", "m", "pieces of ribbon"], ["plant height", "cm", "plants"], ["rope length", "m", "ropes"], ["pencil length", "cm", "pencils"]];

/** random data in units of 1/den, between 1 and hi*den, n items, with a clear mode */
const mk = (r, den, hi, n) => {
  const maxv = hi * den - 1;
  const data = [];
  const mode = r.int(2, maxv - 1);
  for (let i = 0; i < 3; i++) data.push(mode);
  while (data.length < n) data.push(r.int(1, maxv));
  return data.sort((a, b) => a - b);
};
const cnt = (data, v) => data.filter((d) => d === v).length;
const setup = (r) => { const den = r.pick([2, 4, 4, 8]); const hi = den === 8 ? 1 : 2; const n = r.pick([7, 8, 9, 10]); const data = mk(r, den, hi, n); const [what, unit] = r.pick(things); return { den, hi, n, data, what: `${what} in ${unit === "m" ? "metres" : "centimetres"}`, unit, items: things.find((t) => t[0] === what)[2] }; };
const pf = (s) => plotFig(0, s.hi, s.den, s.data, s.what);
const sumQ = (d) => d.reduce((a, b) => a + b, 0);

export const r2 = [
  (r) => { const s = setup(r); const v = r.pick(s.data); return num(`The line plot shows ${s.what}. How many ${s.items} are ${ft(v, s.den)} ${s.unit} long?`.replace(/ long\?$/, "?"), cnt(s.data, v), `${cnt(s.data, v)}`, `Count the Xs above ${ft(v, s.den)}.`, [`There ${cnt(s.data, v) === 1 ? "is 1 X" : `are ${cnt(s.data, v)} Xs`} above ${ft(v, s.den)}.`], pf(s)); },
  (r) => { const s = setup(r); return num(`The line plot shows ${s.what}. How many ${s.items} are there altogether?`, s.n, `${s.n}`, "Count every X.", [`There are ${s.n} Xs, so ${s.n} ${s.items}.`], pf(s)); },
  (r) => { const s = setup(r); const mode = [...s.data].sort((a, b) => cnt(s.data, b) - cnt(s.data, a))[0]; const others = [...new Set(s.data)].filter((v) => v !== mode); if (others.length < 3) return null; return choice(r, `The line plot shows ${s.what}. What is the most common value?`, `${ft(mode, s.den)} ${s.unit}`, others.slice(0, 3).map((v) => `${ft(v, s.den)} ${s.unit}`), "Find the tallest stack of Xs.", [`The tallest stack is above ${ft(mode, s.den)}.`, `The mode is ${ft(mode, s.den)} ${s.unit}.`], pf(s)); },
  (r) => { const s = setup(r); const mx = Math.max(...s.data), mn = Math.min(...s.data); return num(`The line plot shows ${s.what}. What is the range, in ${s.unit}?`, fa(mx - mn, s.den), `Fraction(${mx - mn}, ${s.den})`, "Longest minus shortest.", [`The longest is ${ft(mx, s.den)} and the shortest is ${ft(mn, s.den)}.`, `${ft(mx, s.den)} − ${ft(mn, s.den)} = ${ft(mx - mn, s.den)}.`], pf(s)); },
  (r) => { const s = setup(r); const v = r.pick(s.data); const k = s.data.filter((d) => d > v).length; if (k === 0) return null; return num(`The line plot shows ${s.what}. How many ${s.items} are more than ${ft(v, s.den)} ${s.unit}?`, k, `${k}`, "Count the Xs to the right.", [`Count all the Xs to the right of ${ft(v, s.den)}: ${k}.`], pf(s)); },
  (r) => { const s = setup(r); return num(`The line plot shows ${s.what}. What is the total of all the values, in ${s.unit}?`, fa(sumQ(s.data), s.den), `Fraction(${sumQ(s.data)}, ${s.den})`, `Change all the values to ${s.den === 2 ? "halves" : s.den === 4 ? "quarters" : "eighths"} and add.`, [`${s.data.join(" + ")} = ${sumQ(s.data)} ${s.den === 2 ? "halves" : s.den === 4 ? "quarters" : "eighths"}.`, `${sumQ(s.data)} ÷ ${s.den} = ${ft(sumQ(s.data), s.den)}.`], pf(s)); },
  (r) => { const n = r.pick([4, 5]), m = r.int(4, 12); const data = []; let tot = m * n; for (let i = 0; i < n - 1; i++) { const a = r.int(Math.max(1, m - 4), m + 4); data.push(a); tot -= a; } if (tot < 1) return null; data.push(tot); const sh = r.shuffle(data); return num(`Find the mean of ${sh.join(", ")}.`, m, `${m}`, "Add them, then divide by how many there are.", [`${sh.join(" + ")} = ${m * n}.`, `${m * n} ÷ ${n} = ${m}.`]); },
  (r) => { const a = r.int(2, 9), vals = r.shuffle([a, a, a, r.int(1, 12), r.int(1, 12), r.int(1, 12)]); const ct = {}; vals.forEach((v) => (ct[v] = (ct[v] ?? 0) + 1)); const best = Object.entries(ct).sort((x, y) => y[1] - x[1]); if (best[1] && best[1][1] === best[0][1]) return null; return num(`What is the mode of ${vals.join(", ")}?`, Number(best[0][0]), `${best[0][0]}`, "Which value appears most often?", [`${best[0][0]} appears ${best[0][1]} times.`, `The mode is ${best[0][0]}.`]); },
  (r) => { const v = [r.int(5, 12), r.int(13, 20), r.int(21, 30), r.int(8, 15), r.int(10, 25)]; return num(`What is the range of ${v.join(", ")}?`, Math.max(...v) - Math.min(...v), `${Math.max(...v) - Math.min(...v)}`, "Biggest minus smallest.", [`The biggest is ${Math.max(...v)} and the smallest is ${Math.min(...v)}.`, `${Math.max(...v)} − ${Math.min(...v)} = ${Math.max(...v) - Math.min(...v)}.`]); },
];

export const r3 = [
  (r) => { const s = setup(r); const k = s.n; return num(`The line plot shows ${s.what}. If everything is shared out equally, what is the mean, in ${s.unit}?`, fa(sumQ(s.data), s.den * k), `Fraction(${sumQ(s.data)}, ${s.den * k})`, "Mean = total ÷ number of items.", [`Total = ${ft(sumQ(s.data), s.den)} ${s.unit}.`, `${ft(sumQ(s.data), s.den)} ÷ ${k} = ${ft(sumQ(s.data), s.den * k)}.`], pf(s)); },
  (r) => { const s = setup(r); const v = r.pick(s.data), w = r.pick(s.data); const a = s.data.filter((d) => d <= v).length; return num(`The line plot shows ${s.what}. How many ${s.items} are ${ft(v, s.den)} ${s.unit} or less?`, a, `${a}`, "Count every X at or to the left of that value.", [`${a} ${s.items} are ${ft(v, s.den)} ${s.unit} or less.`], pf(s)); },
  (r) => { const n = r.pick([4, 5, 6]), m = r.int(5, 15); const data = []; let tot = m * n; for (let i = 0; i < n - 1; i++) { const a = r.int(Math.max(1, m - 5), m + 5); data.push(a); tot -= a; } if (tot < 1) return null; return num(`The mean of ${n} numbers is ${m}. ${n - 1} of them are ${data.join(", ")}. What is the missing number?`, tot, `${n} * ${m} - ${data.reduce((a, b) => a + b, 0)}`, "Find the total from the mean first.", [`Total = ${n} × ${m} = ${n * m}.`, `${data.join(" + ")} = ${data.reduce((a, b) => a + b, 0)}.`, `${n * m} − ${data.reduce((a, b) => a + b, 0)} = ${tot}.`]); },
  (r) => { const d = r.pick([2, 4]); const a = [r.int(2, 9), r.int(2, 9), r.int(2, 9), r.int(2, 9)]; const who = r.pick(names); const tot = a.reduce((x, y) => x + y, 0); return num(`${who} has 4 pieces of rope with lengths ${a.map((v) => ft(v, d)).join(", ")} metres. If the ropes are joined, what is the total length, in metres?`, fa(tot, d), `Fraction(${tot}, ${d})`, `Add the ${d === 2 ? "halves" : "quarters"}.`, [`${a.join(" + ")} = ${tot} ${d === 2 ? "halves" : "quarters"}.`, `${tot} ÷ ${d} = ${ft(tot, d)}.`]); },
  (r) => { const A = [r.int(3, 6), r.int(4, 7), r.int(5, 8), r.int(4, 7)]; const B = [r.int(1, 4), r.int(8, 11), r.int(4, 7), r.int(4, 7)]; const ra = Math.max(...A) - Math.min(...A), rb = Math.max(...B) - Math.min(...B); const [x, y] = two(r); return num(`${x}'s game scores are ${A.join(", ")}. ${y}'s game scores are ${B.join(", ")}. How much bigger is the range of ${rb >= ra ? y : x}'s scores than the range of ${rb >= ra ? x : y}'s?`, Math.abs(rb - ra), `${Math.abs(rb - ra)}`, "Find each range, then subtract.", [`${x}: ${Math.max(...A)} − ${Math.min(...A)} = ${ra}. ${y}: ${Math.max(...B)} − ${Math.min(...B)} = ${rb}.`, `The difference is ${Math.abs(rb - ra)}.`]); },
  (r) => { const [x] = two(r), v = [r.int(2, 6), r.int(7, 12), r.int(3, 9), r.int(2, 11), r.int(4, 10)]; const mean = v.reduce((a, b) => a + b, 0) / 5; if (!Number.isInteger(mean)) return null; return num(`${x} says the mean of ${v.join(", ")} is ${Math.max(...v)}, because 'the mean is the biggest number'. What is the correct mean?`, mean, `${mean}`, "Add them and divide by how many there are.", [`${v.join(" + ")} = ${mean * 5}.`, `${mean * 5} ÷ 5 = ${mean}.`]); },
  (r) => { const n = r.pick([4, 5, 8]), tot = r.int(2, 5) * n; const who = r.pick(names); return num(`${who} pours ${tot} litres of juice into ${n} equal cups. How many litres go in each cup?`, fa(tot, n), `Fraction(${tot}, ${n})`, "The mean is the fair share: total ÷ number.", [`${tot} ÷ ${n} = ${ft(tot, n)}.`]); },
  (r) => { const s = setup(r); const mn = Math.min(...s.data); const k = cnt(s.data, mn); return num(`The line plot shows ${s.what}. How many ${s.items} are the shortest value, ${ft(mn, s.den)} ${s.unit}?`, k, `${k}`, "Find the left-most stack.", [`${k} Xs are above ${ft(mn, s.den)}.`], pf(s)); },
  (r) => { const a = r.int(4, 9), b = r.int(2, 5); const vals = [a, a + b, a - 1, a + 1, a]; const tot = vals.reduce((x, y) => x + y, 0); return choice(r, `The mean of ${vals.join(", ")} is ${tot / 5}. A new number is added and the mean stays the same. Which number was added?`, String(tot / 5), [String(tot / 5 + 3), String(tot / 5 - 3), String(tot)], "A number equal to the mean does not change the mean.", [`The total is ${tot} for 5 numbers.`, `Adding ${tot / 5} gives ${tot + tot / 5} for 6 numbers, and ${tot + tot / 5} ÷ 6 = ${tot / 5}.`]); },
];

const mixed = [
  (r) => { const a = r.pick([[1, 2, 1, 4], [3, 4, 1, 8], [1, 3, 1, 6], [2, 5, 1, 10]]); const n = a[0] * a[3] + a[2] * a[1], d = a[1] * a[3]; const gg = g(n, d); return num(`[[${a[0]}/${a[1]}]] + [[${a[2]}/${a[3]}]] = ___ (simplest form)`, `${n / gg}/${d / gg}`, `Fraction(${a[0]}, ${a[1]}) + Fraction(${a[2]}, ${a[3]})`, "Use a common denominator.", [`The common denominator is ${d}.`, `The sum is [[${n / gg}/${d / gg}]].`]); },
  (r) => { const a = r.int(2, 9), b = r.int(2, 9); return num(`Work out ${a} × (${b} + 4) − ${a}.`, a * (b + 4) - a, `${a} * (${b} + 4) - ${a}`, "Brackets first.", [`${b} + 4 = ${b + 4}.`, `${a} × ${b + 4} = ${a * (b + 4)}, then − ${a} = ${a * (b + 4) - a}.`]); },
  (r) => { const p = r.pick([10, 20, 25, 50]), a = r.int(2, 9) * 40; return num(`Find ${p}% of ${a}.`, (p * a) / 100, `${p} * ${a} / 100`, "Use a fraction or 10% first.", [`${p}% of ${a} = ${(p * a) / 100}.`]); },
];

export const r4 = [
  (r) => { const s = setup(r); return num(`The line plot shows ${s.what}. Find the total of all the values, in ${s.unit}.`, fa(sumQ(s.data), s.den), `Fraction(${sumQ(s.data)}, ${s.den})`, "Change to the smallest unit on the scale and add.", [`${s.data.join(" + ")} = ${sumQ(s.data)} ${s.den === 2 ? "halves" : s.den === 4 ? "quarters" : "eighths"}.`, `${ft(sumQ(s.data), s.den)} ${s.unit} in total.`], pf(s)); },
  (r) => { const s = setup(r); return num(`The line plot shows ${s.what}. What is the mean, in ${s.unit}?`, fa(sumQ(s.data), s.den * s.n), `Fraction(${sumQ(s.data)}, ${s.den * s.n})`, "Total ÷ number of items.", [`Total ${ft(sumQ(s.data), s.den)} ${s.unit}, with ${s.n} items.`, `Mean = ${ft(sumQ(s.data), s.den * s.n)} ${s.unit}.`], pf(s)); },
  (r) => { const s = setup(r); const mx = Math.max(...s.data), mn = Math.min(...s.data); return num(`The line plot shows ${s.what}. What is the range, in ${s.unit}?`, fa(mx - mn, s.den), `Fraction(${mx - mn}, ${s.den})`, "Largest minus smallest.", [`${ft(mx, s.den)} − ${ft(mn, s.den)} = ${ft(mx - mn, s.den)}.`], pf(s)); },
  (r) => { const s = setup(r); const mode = [...s.data].sort((a, b) => cnt(s.data, b) - cnt(s.data, a))[0]; const others = [...new Set(s.data)].filter((v) => v !== mode); if (others.length < 3) return null; return ch4(r, `The line plot shows ${s.what}. Which value is the mode?`, `${ft(mode, s.den)} ${s.unit}`, others.slice(0, 3).map((v) => `${ft(v, s.den)} ${s.unit}`), "The mode has the tallest stack.", [`The tallest stack is above ${ft(mode, s.den)}.`], pf(s)); },
  (r) => { const n = r.pick([5, 6]), m = r.int(8, 25); const data = []; let tot = m * n; for (let i = 0; i < n - 1; i++) { const a = r.int(m - 5, m + 5); data.push(a); tot -= a; } if (tot < 1) return null; return num(`The mean of ${n} numbers is ${m}. ${n - 1} of them are ${data.join(", ")}. Find the last number.`, tot, `${n} * ${m} - ${data.reduce((a, b) => a + b, 0)}`, "Total = mean × number of values.", [`${n} × ${m} = ${n * m}.`, `${n * m} − ${data.reduce((a, b) => a + b, 0)} = ${tot}.`]); },
  (r) => { const [x, y] = two(r), A = [r.int(3, 6), r.int(4, 7), r.int(5, 8)], B = [A[0] + r.int(1, 2), A[1] - 1, A[2] + r.int(0, 1)]; const ma = A.reduce((s, v) => s + v, 0), mb = B.reduce((s, v) => s + v, 0); return ch4(r, `${x}'s scores are ${A.join(", ")} and ${y}'s are ${B.join(", ")}. Who has the higher mean?`, ma > mb ? x : mb > ma ? y : "They have the same mean", [ma > mb ? y : x, "They have the same mean", "You cannot tell"].filter((o) => o !== (ma > mb ? x : mb > ma ? y : "They have the same mean")).concat(["The one with the bigger range"]), "Compare the totals, as both have 3 scores.", [`${x}: ${A.join(" + ")} = ${ma}. ${y}: ${B.join(" + ")} = ${mb}.`, "The bigger total, with the same number of scores, has the higher mean."]); },
  (r) => { const v = [r.int(5, 12), r.int(13, 20), r.int(21, 30), r.int(8, 15), r.int(10, 25), r.int(6, 18)]; return num(`What is the range of ${v.join(", ")}?`, Math.max(...v) - Math.min(...v), `${Math.max(...v) - Math.min(...v)}`, "Largest minus smallest.", [`${Math.max(...v)} − ${Math.min(...v)} = ${Math.max(...v) - Math.min(...v)}.`]); },
  (r) => { const [x] = two(r), v = [r.int(2, 6), r.int(7, 12), r.int(3, 9), r.int(2, 11), r.int(4, 10)]; const tot = v.reduce((a, b) => a + b, 0); if (tot % 5) return null; return word(`${x} divides the total of ${v.join(", ")} by 4 to find the mean. Type the correct mean.`.replace("word", ""), [String(tot / 5)], "How many numbers are there?", [`There are 5 numbers, so divide by 5.`, `${tot} ÷ 5 = ${tot / 5}.`]); },
  mixed[0], mixed[1], mixed[2],
];
