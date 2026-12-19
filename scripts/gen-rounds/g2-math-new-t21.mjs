// t21: Line plots, scaled bar charts and pictograms, two-step data problems
import { num, word, choice, mc, ch4, nm, plotSvg, barsSvg, pictoSvg } from "./g2-math-new-lib.mjs";

const SETS = [
  ["Favourite fruit", ["mango", "banana", "apple", "papaya"]],
  ["Favourite pet", ["dog", "cat", "fish", "bird"]],
  ["Favourite sport", ["football", "tennis", "swimming", "running"]],
  ["Favourite drink", ["milk", "juice", "water", "tea"]],
  ["Favourite colour", ["red", "blue", "green", "yellow"]],
  ["Favourite animal", ["monkey", "tiger", "turtle", "panda"]],
];
const THINGS = [["leaf", "leaves", "leaves"], ["pencil", "pencils", "pencils"], ["shell", "shells", "shells"], ["feather", "feathers", "feathers"], ["carrot", "carrots", "carrots"], ["seed pod", "seed pods", "seed pods"]];
const cnt = (data, v) => data.filter((x) => x === v).length;
const mkPlot = (r, n0 = 8, n1 = 12) => {
  const lo = r.int(3, 14), n = r.int(n0, n1);
  const w = [1, 2, 3, 3, 2, 1].map((x) => x + r.int(0, 1));
  const pool = [];
  w.forEach((x, i) => { for (let k = 0; k < x; k++) pool.push(lo + i); });
  const data = [];
  for (let i = 0; i < n; i++) data.push(r.pick(pool));
  while (Math.max(...Object.values(data.reduce((a, v) => ((a[v] = (a[v] || 0) + 1), a), {}))) > 6) data[0] = r.pick(pool);
  return { lo, hi: lo + 5, data: data.sort((a, b) => a - b) };
};
const plotFig = (p, thing = "leaf") => ({ figure: plotSvg(p.lo, p.hi, p.data), figureAlt: `A line plot of lengths in cm for ${p.data.length} ${thing === "leaf" ? "leaves" : thing + "s"}. The number line runs from ${p.lo} to ${p.hi}. Each X is one measurement.` });
const mkBars = (r, step) => {
  const [title, cats] = r.pick(SETS);
  const vals = [];
  while (vals.length < 4) { const v = step * r.int(1, 7) + (step % 2 === 0 && r.next() < 0.3 ? 0 : 0); if (!vals.includes(v)) vals.push(v); }
  return { title, cats, vals, step };
};
const barFig = (b) => ({ figure: barsSvg(b.title, b.cats, b.vals, b.step), figureAlt: `A bar chart called ${b.title}. It has 4 bars: ${b.cats.join(", ")}. The scale goes up in ${b.step}s.` });
const mkPicto = (r, per) => {
  const [title, cats] = r.pick(SETS);
  const rows = cats.map((c) => [c, r.int(2, 7)]);
  return { title, rows, per };
};
const pictoFig = (p, what = "children") => ({ figure: pictoSvg(p.rows, p.per, what), figureAlt: `A pictogram. Each dot stands for ${p.per} ${what}. The rows are ${p.rows.map((x) => x[0]).join(", ")}.` });

export const topic = {
  title: "Line plots, scaled charts and two-step data problems",
  goals: ["Make and read a line plot of measurements in cm", "Read bar charts and pictograms with a scale of 2, 5, 10 or other keys", "Solve two-step questions: totals, differences and 'how many more'", "Say which is most, least and the range of a set of data"],
  standard: "CCSS 2.MD.9 and 2.MD.10; NC Y3 Maths: interpret and present data using bar charts, pictograms and tables; solve one-step and two-step questions using scaled bar charts and pictograms",
  lesson: [
    { type: "text", text: "A line plot shows measurements. We draw a number line. We put one cross, X, above the line for each thing we measure." },
    { type: "figure", svg: plotSvg(4, 9, [5, 6, 6, 7, 7, 7, 8, 9]), alt: "A line plot of 8 leaf lengths in cm. The number line runs from 4 to 9. The crosses are: one above 5, two above 6, three above 7, one above 8 and one above 9." },
    { type: "example", title: "Make a line plot", steps: ["Mali measures 8 leaves in cm: 5, 6, 6, 7, 7, 7, 8, 9.", "Draw a number line from 4 to 9 with equal gaps.", "For each leaf, draw an X above its length. Two leaves are 6 cm, so two Xs go above 6.", "Count the Xs: there are 8, one for each leaf."] },
    { type: "example", title: "Read a line plot", steps: ["How many leaves are 7 cm long? Count the Xs above 7. There are 3.", "How many leaves are longer than 7 cm? Count the Xs above 8 and 9: 1 + 1 = 2.", "The shortest leaf is 5 cm. The longest leaf is 9 cm.", "9 − 5 = 4, so the lengths are spread over 4 cm."] },
    { type: "terms", terms: [{ term: "line plot", meaning: "A graph with a number line and a cross for each measurement." }, { term: "scale", meaning: "The numbers up the side of a bar chart. They may go up in 2s, 5s or 10s." }, { term: "key", meaning: "In a pictogram, the key says how many things one picture means." }, { term: "data", meaning: "Facts and numbers that we collect." }] },
    { type: "text", text: "Bar charts and pictograms can show big numbers. First read the scale or the key. Then read each bar or row. Many questions have two steps: find the numbers, then add or subtract." },
    { type: "figure", svg: barsSvg("Favourite fruit", ["mango", "banana", "apple", "papaya"], [25, 15, 10, 20], 5), alt: "A bar chart called Favourite fruit with four bars: mango, banana, apple and papaya. The scale goes up in 5s." },
    { type: "example", title: "A two-step bar chart question", steps: ["How many more children chose mango and papaya together than banana and apple together?", "Mango + papaya: 25 + 20 = 45.", "Banana + apple: 15 + 10 = 25.", "45 − 25 = 20, so 20 more children chose mango and papaya."] },
    { type: "figure", svg: pictoSvg([["Mon", 3], ["Tue", 5], ["Wed", 4]], 5, "books"), alt: "A pictogram of books read. Each dot stands for 5 books. Monday has 3 dots, Tuesday has 5 dots and Wednesday has 4 dots." },
    { type: "example", title: "Use a pictogram key", steps: ["The key says each dot is 5 books.", "Monday has 3 dots: 3 × 5 = 15 books.", "Tuesday has 5 dots: 5 × 5 = 25 books.", "Together: 15 + 25 = 40 books."] },
    { type: "tip", text: "Common mistake: forgetting the key. Three dots do not mean 3 if each dot is 5. Always read the key or the scale first." },
    { type: "think", text: "What two-step question could you ask about the line plot of leaves?" },
  ],
  practice: [
    num("How many leaves are 7 cm long?", 3, "3", "Count the crosses above 7.", ["There are 3 crosses above 7.", "3 leaves are 7 cm long."], { figure: plotSvg(4, 9, [5, 6, 6, 7, 7, 7, 8, 9]), figureAlt: "A line plot of 8 leaf lengths from 4 to 9 cm. One cross above 5, two above 6, three above 7, one above 8 and one above 9." }),
    num("How many leaves are longer than 7 cm?", 2, "2", "Count the crosses to the right of 7.", ["There is 1 cross above 8 and 1 cross above 9.", "1 + 1 = 2.", "2 leaves are longer than 7 cm."], { figure: plotSvg(4, 9, [5, 6, 6, 7, 7, 7, 8, 9]), figureAlt: "A line plot of 8 leaf lengths from 4 to 9 cm. One cross above 5, two above 6, three above 7, one above 8 and one above 9." }),
    num("Mali measures 6 pencils: 12 cm, 13 cm, 13 cm, 14 cm, 14 cm and 15 cm. What is the difference between the longest and the shortest?", 3, "15 - 12", "Find the longest and the shortest first.", ["The longest is 15 cm. The shortest is 12 cm.", "15 − 12 = 3.", "The difference is 3 cm."]),
    num("How many children chose bananas?", 15, "15", "Read the number next to the top of the banana bar.", ["The scale goes up in 5s.", "The banana bar ends at 15.", "15 children chose bananas."], { figure: barsSvg("Favourite fruit", ["mango", "banana", "apple", "papaya"], [25, 15, 10, 20], 5), figureAlt: "A bar chart of favourite fruit with four bars: mango, banana, apple and papaya. The scale goes up in 5s." }),
    num("How many more children chose mango than apple?", 15, "25 - 10", "Read both bars and take away.", ["Mango: 25. Apple: 10.", "25 − 10 = 15.", "15 more children chose mango."], { figure: barsSvg("Favourite fruit", ["mango", "banana", "apple", "papaya"], [25, 15, 10, 20], 5), figureAlt: "A bar chart of favourite fruit with four bars: mango, banana, apple and papaya. The scale goes up in 5s." }),
    num("How many children voted altogether?", 75, "30 + 20 + 10 + 15", "Read each bar, then add all four.", ["Dog 30, cat 20, fish 10, bird 15.", "30 + 20 = 50. 10 + 15 = 25.", "50 + 25 = 75 children."], { figure: barsSvg("Favourite pet", ["dog", "cat", "fish", "bird"], [30, 20, 10, 15], 5), figureAlt: "A bar chart of favourite pet with four bars: dog, cat, fish and bird. The scale goes up in 5s." }),
    num("How many books were read on Tuesday?", 25, "5 * 5", "Count the dots, then use the key.", ["The key says each dot is 5 books.", "Tuesday has 5 dots.", "5 × 5 = 25 books."], { figure: pictoSvg([["Mon", 3], ["Tue", 5], ["Wed", 4]], 5, "books"), figureAlt: "A pictogram of books read. Each dot stands for 5 books. Monday 3 dots, Tuesday 5 dots, Wednesday 4 dots." }),
    mc("The scale goes up in 10s. A bar ends halfway between 20 and 30. How many does the bar show?", ["25", "23", "35"], 0, "Find the number halfway between 20 and 30.", ["Halfway between 20 and 30 is 25.", "The bar shows 25."]),
  ],
  check: [
    num("How many shells are 12 cm long?", 4, "4", "Count the crosses above 12.", ["There are 4 crosses above 12.", "4 shells are 12 cm long."], { figure: plotSvg(10, 15, [10, 11, 12, 12, 12, 12, 13, 14, 14]), figureAlt: "A line plot of 9 shell lengths from 10 to 15 cm. One cross above 10, one above 11, four above 12, one above 13 and two above 14." }),
    num("How many more children chose dogs and cats together than birds and fish together?", 25, "30 + 20 - 15 - 10", "Add each pair of bars first. Then take away.", ["Dogs 30 + cats 20 = 50.", "Birds 15 + fish 10 = 25.", "50 − 25 = 25. So 25 more children chose dogs and cats."], { figure: barsSvg("Favourite pet", ["dog", "cat", "fish", "bird"], [30, 20, 10, 15], 5), figureAlt: "A bar chart of favourite pet with four bars: dog, cat, fish and bird. The scale goes up in 5s." }),
  ],
  quest: "The Leaf Detectives",
  story: {
    hook: [
      { who: "Mali", text: "We measured 12 leaves from the garden." },
      { who: "Ton", text: "Which length is the most common?" },
      { who: "Dot", text: "I can't see it in a long list!" },
    ],
    ending: [
      { who: "Ton", text: "We put an X above each length on a line plot." },
      { who: "Mali", text: "The tallest pile of Xs is 7 cm. That is the most common!" },
      { who: "teacher", text: "You turned a messy list into a clear picture. Great detective work!", mood: "excited" },
    ],
  },
  facts: ["A line plot is also called a dot plot in many countries.", "Some palm leaves, such as the raffia palm, are more than 20 metres long."],
};

const ords = (n) => n;
const thingOf = (r) => r.pick(THINGS);

export const r2 = [
  (r) => { const p = mkPlot(r), v = r.int(p.lo, p.hi), t = thingOf(r), n = nm(r); if (!cnt(p.data, v)) return null; return num(`${n} measured ${p.data.length} ${t[1]} and made a line plot. How many ${t[1]} are ${v} cm long?`, cnt(p.data, v), `${cnt(p.data, v)}`, `Count the crosses above ${v}.`, [`Look above ${v} on the number line.`, `There are ${cnt(p.data, v)} crosses.`, `${cnt(p.data, v)} ${t[1]} are ${v} cm long.`], plotFig(p, t[0])); },
  (r) => { const p = mkPlot(r), t = thingOf(r), n = nm(r); return num(`${n}'s line plot shows the length of some ${t[1]}. How many ${t[1]} did ${n} measure altogether?`, p.data.length, `${p.data.length}`, "Each cross is one measurement. Count them all.", [`Count the crosses above every number.`, `${p.data.length} crosses.`, `${n} measured ${p.data.length} ${t[1]}.`], plotFig(p, t[0])); },
  (r) => { const p = mkPlot(r), v = r.int(p.lo + 1, p.hi - 1), t = thingOf(r); const k = p.data.filter((x) => x > v).length; return num(`How many of these ${p.data.length} ${t[1]} are longer than ${v} cm?`, k, `${k}`, `Count the crosses to the right of ${v}.`, [`Look at the numbers bigger than ${v}.`, `Count their crosses: ${k}.`], plotFig(p, t[0])); },
  (r) => { const p = mkPlot(r), t = thingOf(r); const mn = Math.min(...p.data), mx = Math.max(...p.data); return num(`What is the difference between the longest and the shortest of these ${p.data.length} ${t[1]}? Type the number of cm.`, mx - mn, `${mx - mn}`, "Find the shortest and the longest first.", [`Shortest: ${mn} cm. Longest: ${mx} cm.`, `${mx} − ${mn} = ${mx - mn}.`], plotFig(p, t[0])); },
  (r) => { const b = mkBars(r, r.pick([2, 5, 10])), i = r.int(0, 3), n = nm(r); return num(`${n} reads the bar chart. How many chose ${b.cats[i]}?`, b.vals[i], `${b.vals[i]}`, "Read the number on the scale where the bar ends.", [`The scale goes up in ${b.step}s.`, `The ${b.cats[i]} bar ends at ${b.vals[i]}.`], barFig(b)); },
  (r) => { const b = mkBars(r, r.pick([2, 5, 10])), n = nm(r); const idx = [0, 1, 2, 3].sort((x, y) => b.vals[y] - b.vals[x]); const [i, j] = [idx[0], idx[r.int(1, 3)]]; return num(`${n} asks how many more chose ${b.cats[i]} than ${b.cats[j]}. What is the answer?`, b.vals[i] - b.vals[j], `${b.vals[i]} - ${b.vals[j]}`, "Read both bars, then take away.", [`${b.cats[i]}: ${b.vals[i]}. ${b.cats[j]}: ${b.vals[j]}.`, `${b.vals[i]} − ${b.vals[j]} = ${b.vals[i] - b.vals[j]}.`], barFig(b)); },
  (r) => { const b = mkBars(r, r.pick([2, 5, 10])); const best = b.vals.indexOf(Math.max(...b.vals)); return choice(r, `${nm(r)} looks at the chart called "${b.title}". Which was chosen by the most children?`, b.cats[best], b.cats.filter((c, i) => i !== best), "Find the tallest bar.", [`The tallest bar is ${b.cats[best]}.`, `${b.cats[best]} was chosen by the most children.`], barFig(b)); },
  (r) => { const per = r.pick([2, 5, 10]), p = mkPicto(r, per), i = r.int(0, 3); return num(`${nm(r)} reads this pictogram. How many are in the row for ${p.rows[i][0]}?`, p.rows[i][1] * per, `${p.rows[i][1]} * ${per}`, "Count the dots, then use the key.", [`The key says each dot is ${per}.`, `${p.rows[i][0]} has ${p.rows[i][1]} dots.`, `${p.rows[i][1]} × ${per} = ${p.rows[i][1] * per}.`], pictoFig(p)); },
  (r) => { const per = r.pick([2, 5, 10]), p = mkPicto(r, per); const idx = [0, 1, 2, 3].sort((a, b) => p.rows[b][1] - p.rows[a][1]); const i = idx[0], j = idx[r.int(1, 3)]; const d = (p.rows[i][1] - p.rows[j][1]) * per; if (d <= 0) return null; return num(`How many more are in the ${p.rows[i][0]} row than the ${p.rows[j][0]} row?`, d, `${d}`, "Read both rows using the key.", [`${p.rows[i][0]}: ${p.rows[i][1]} × ${per} = ${p.rows[i][1] * per}.`, `${p.rows[j][0]}: ${p.rows[j][1]} × ${per} = ${p.rows[j][1] * per}.`, `${p.rows[i][1] * per} − ${p.rows[j][1] * per} = ${d}.`], pictoFig(p)); },
];

export const r3 = [
  (r) => { const p = mkPlot(r, 9, 12), t = thingOf(r), a = r.int(p.lo, p.hi - 1); const k = cnt(p.data, a) + cnt(p.data, a + 1); if (!k) return null; return num(`How many of these ${t[1]} are ${a} cm or ${a + 1} cm long?`, k, `${k}`, "Count the crosses above both numbers and add.", [`${a} cm: ${cnt(p.data, a)}. ${a + 1} cm: ${cnt(p.data, a + 1)}.`, `${cnt(p.data, a)} + ${cnt(p.data, a + 1)} = ${k}.`], plotFig(p, t[0])); },
  (r) => { const p = mkPlot(r, 9, 12), t = thingOf(r); const best = Math.max(...Object.values(p.data.reduce((a, v) => ((a[v] = (a[v] || 0) + 1), a), {}))); const modes = [...new Set(p.data)].filter((v) => cnt(p.data, v) === best); if (modes.length !== 1) return null; return num(`Which length is the most common in this line plot of ${t[1]}? Type the number of cm.`, modes[0], `${modes[0]}`, "Find the tallest pile of crosses.", [`The tallest pile is above ${modes[0]}.`, `The most common length is ${modes[0]} cm.`], plotFig(p, t[0])); },
  (r) => { const p = mkPlot(r, 9, 12), t = thingOf(r); const a = p.lo + 1, b = p.hi - 1; const k1 = p.data.filter((x) => x < a).length, k2 = p.data.filter((x) => x > b).length; if (!k1 || !k2) return null; return num(`How many of these ${p.data.length} ${t[1]} are shorter than ${a} cm or longer than ${b} cm?`, k1 + k2, `${k1 + k2}`, "Count the two groups, then add.", [`Shorter than ${a} cm: ${k1}.`, `Longer than ${b} cm: ${k2}.`, `${k1} + ${k2} = ${k1 + k2}.`], plotFig(p, t[0])); },
  (r) => { const b = mkBars(r, r.pick([5, 10])); const [i, j, k] = r.shuffle([0, 1, 2, 3]); const tot = b.vals[i] + b.vals[j]; return num(`How many children chose ${b.cats[i]} and ${b.cats[j]} together?`, tot, `${b.vals[i]} + ${b.vals[j]}`, "Read each bar, then add.", [`${b.cats[i]}: ${b.vals[i]}.`, `${b.cats[j]}: ${b.vals[j]}.`, `${b.vals[i]} + ${b.vals[j]} = ${tot}.`], barFig(b)); },
  (r) => { const b = mkBars(r, r.pick([5, 10])); const [i, j, k, l] = r.shuffle([0, 1, 2, 3]); const d = b.vals[i] + b.vals[j] - b.vals[k] - b.vals[l]; if (d < 0) return null; return num(`How many more children chose ${b.cats[i]} and ${b.cats[j]} together than ${b.cats[k]} and ${b.cats[l]} together?`, d, `${b.vals[i]} + ${b.vals[j]} - ${b.vals[k]} - ${b.vals[l]}`, "Find each pair total first, then take away.", [`${b.vals[i]} + ${b.vals[j]} = ${b.vals[i] + b.vals[j]}.`, `${b.vals[k]} + ${b.vals[l]} = ${b.vals[k] + b.vals[l]}.`, `${b.vals[i] + b.vals[j]} − ${b.vals[k] + b.vals[l]} = ${d}.`], barFig(b)); },
  (r) => { const b = mkBars(r, 10); const i = r.int(0, 3); const half = b.vals[i] - 5; if (half < 5) return null; const b2 = { ...b, vals: b.vals.map((v, k) => (k === i ? half : v)) }; return num(`The ${b2.cats[i]} bar ends halfway between two lines on a scale that goes up in 10s. How many children chose ${b2.cats[i]}?`, half, `${half}`, "Half of 10 is 5. Count 5 from the lower line.", [`The bar is halfway between ${half - 5} and ${half + 5}.`, `Halfway is ${half}.`], barFig(b2)); },
  (r) => { const per = r.pick([2, 5, 10]), p = mkPicto(r, per); const tot = p.rows.reduce((a, x) => a + x[1] * per, 0); return num(`How many are there in all four rows of this pictogram?`, tot, `${tot}`, "Read each row with the key, then add all four.", p.rows.map((x) => `${x[0]}: ${x[1]} × ${per} = ${x[1] * per}.`).concat([`The total is ${tot}.`]), pictoFig(p)); },
  (r) => { const per = r.pick([3, 4, 8]), p = mkPicto(r, per, "children"), i = r.int(0, 3); return num(`Each dot stands for ${per} children. How many children chose ${p.rows[i][0]}?`, p.rows[i][1] * per, `${p.rows[i][1] * per}`, "Use your times table.", [`${p.rows[i][1]} dots × ${per}.`, `${p.rows[i][1]} × ${per} = ${p.rows[i][1] * per}.`], pictoFig(p, "children")); },
  (r) => { const p = mkPlot(r, 9, 12), n = nm(r), t = thingOf(r); const v = r.int(p.lo, p.hi); const k = cnt(p.data, v); return num(`${n} finds 3 more ${t[1]} that are ${v} cm long and adds them to the line plot. How many crosses are above ${v} now?`, k + 3, `${k + 3}`, "Count the crosses already there, then add 3.", [`There ${k === 1 ? "is" : "are"} ${k} ${k === 1 ? "cross" : "crosses"} above ${v} now.`, `${k} + 3 = ${k + 3}.`], plotFig(p, t[0])); },
  (r) => { const p = mkPlot(r, 9, 12), t = thingOf(r), v = r.int(p.lo + 1, p.hi); const k = p.data.filter((x) => x < v).length; return num(`How many of these ${t[1]} are shorter than ${v} cm?`, k, `${k}`, `Count all the crosses to the left of ${v}.`, [`Add the crosses above each number less than ${v}.`, `The total is ${k}.`], plotFig(p, t[0])); },
  (r) => { const b = mkBars(r, r.pick([2, 5, 10])); const low = b.vals.indexOf(Math.min(...b.vals)); return choice(r, `${nm(r)} reads the chart called "${b.title}". Which was chosen by the fewest children?`, b.cats[low], b.cats.filter((c, i) => i !== low), "Find the shortest bar.", [`The shortest bar is ${b.cats[low]}.`, `${b.cats[low]} was chosen by the fewest children.`], barFig(b)); },
  (r) => { const b = mkBars(r, r.pick([5, 10])); const [i, j] = r.shuffle([0, 1, 2, 3]); const tot = b.vals[i] + b.vals[j]; return word(`${nm(r)} adds the ${b.cats[i]} bar and the ${b.cats[j]} bar. Is the total odd or even? Type the word.`, [tot % 2 ? "odd" : "even"], "Add the two bars first.", [`${b.vals[i]} + ${b.vals[j]} = ${tot}.`, `${tot} is ${tot % 2 ? "odd" : "even"}.`], barFig(b)); },
];

export const r4 = [
  (r) => { const p = mkPlot(r, 10, 14), v = r.int(p.lo, p.hi), t = thingOf(r); if (!cnt(p.data, v)) return null; return num(`How many ${t[1]} are ${v} cm long? Type the number.`, cnt(p.data, v), `${cnt(p.data, v)}`, `Count the crosses above ${v}.`, [`There are ${cnt(p.data, v)} crosses above ${v}.`], plotFig(p, t[0])); },
  (r) => { const p = mkPlot(r, 10, 14), t = thingOf(r), n = nm(r); const a = r.int(p.lo, p.hi - 1); const k = cnt(p.data, a) + cnt(p.data, a + 1); if (!k) return null; return num(`${n} measured ${p.data.length} ${t[1]}. How many are ${a} cm or ${a + 1} cm long?`, k, `${k}`, "Count the crosses above both numbers and add.", [`${a} cm: ${cnt(p.data, a)}. ${a + 1} cm: ${cnt(p.data, a + 1)}.`, `Total: ${k}.`], plotFig(p, t[0])); },
  (r) => { const p = mkPlot(r, 10, 14), t = thingOf(r); const mn = Math.min(...p.data), mx = Math.max(...p.data); return num(`The shortest ${t[0]} is a gift for Mali. The longest ${t[0]} is a gift for Ton. How many cm longer is Ton's?`, mx - mn, `${mx - mn}`, "Find the longest and shortest lengths.", [`Shortest: ${mn} cm. Longest: ${mx} cm.`, `${mx} − ${mn} = ${mx - mn}.`], plotFig(p, t[0])); },
  (r) => { const p = mkPlot(r, 10, 14), t = thingOf(r); const best = Math.max(...Object.values(p.data.reduce((a, v) => ((a[v] = (a[v] || 0) + 1), a), {}))); const modes = [...new Set(p.data)].filter((v) => cnt(p.data, v) === best); if (modes.length !== 1) return null; const wrong = [p.lo, p.hi, p.lo + 1].filter((x) => x !== modes[0]); return ch4(r, `Which is the most common length of these ${t[1]}?`, `${modes[0]} cm`, wrong.concat([modes[0] + 1 > p.hi ? modes[0] - 1 : modes[0] + 1]).map((x) => `${x} cm`).filter((x, i, a) => a.indexOf(x) === i && x !== `${modes[0]} cm`), "Find the tallest pile of crosses.", [`The tallest pile is above ${modes[0]}.`, `The most common length is ${modes[0]} cm.`], plotFig(p, t[0])); },
  (r) => { const b = mkBars(r, r.pick([2, 5, 10])), i = r.int(0, 3); return num(`Type the number of children who chose ${b.cats[i]}.`, b.vals[i], `${b.vals[i]}`, "Read the scale carefully.", [`The scale goes up in ${b.step}s.`, `The ${b.cats[i]} bar ends at ${b.vals[i]}.`], barFig(b)); },
  (r) => { const b = mkBars(r, r.pick([5, 10])); const tot = b.vals.reduce((a, v) => a + v, 0); return num(`How many children took part in the vote altogether?`, tot, `${tot}`, "Add all four bars.", [`${b.cats.map((c, i) => `${c} ${b.vals[i]}`).join(", ")}.`, `${b.vals.join(" + ")} = ${tot}.`], barFig(b)); },
  (r) => { const b = mkBars(r, r.pick([5, 10])); const [i, j, k] = r.shuffle([0, 1, 2, 3]); const n = nm(r); const d = b.vals[i] - b.vals[j]; if (d <= 0) return null; return word(`${n} says that ${b.vals[i] - b.vals[j] + b.step} more children chose ${b.cats[i]} than ${b.cats[j]}. Type the correct difference.`, [String(d)], "Read both bars and take away.", [`${b.cats[i]}: ${b.vals[i]}. ${b.cats[j]}: ${b.vals[j]}.`, `${b.vals[i]} − ${b.vals[j]} = ${d}.`], barFig(b)); },
  (r) => { const b = mkBars(r, 10); const i = r.int(0, 3); const half = b.vals[i] - 5; const b2 = { ...b, vals: b.vals.map((v, k) => (k === i ? half : v)) }; return ch4(r, `The ${b2.cats[i]} bar ends halfway between two lines on a scale of 10s. How many is that?`, half, [half + 5, half - 5, half + 10], "Find the number halfway between two lines.", [`The bar is halfway between ${half - 5} and ${half + 5}.`, `Halfway is ${half}.`], barFig(b2)); },
  (r) => { const per = r.pick([3, 4, 8]), p = mkPicto(r, per, "children"), i = r.int(0, 3), j = (i + 1) % 4; return num(`Each dot stands for ${per} children. How many children chose ${p.rows[i][0]} or ${p.rows[j][0]}?`, (p.rows[i][1] + p.rows[j][1]) * per, `(${p.rows[i][1]} + ${p.rows[j][1]}) * ${per}`, "Count the dots in both rows, then use the key.", [`${p.rows[i][1]} + ${p.rows[j][1]} = ${p.rows[i][1] + p.rows[j][1]} dots.`, `${p.rows[i][1] + p.rows[j][1]} × ${per} = ${(p.rows[i][1] + p.rows[j][1]) * per}.`], pictoFig(p, "children")); },
  (r) => { const per = r.pick([2, 5, 10]), p = mkPicto(r, per), i = r.int(0, 3); const v = p.rows[i][1] * per; return word(`Is the number in the ${p.rows[i][0]} row odd or even? Type the word.`, [v % 2 ? "odd" : "even"], "Work out the number first using the key.", [`${p.rows[i][1]} × ${per} = ${v}.`, `${v} is ${v % 2 ? "odd" : "even"}.`], pictoFig(p)); },
  (r) => { const a = 5 * r.int(2, 8), b = 5 * r.int(2, 8), c = 5 * r.int(2, 8), n = nm(r); const tab = { header: ["Day", "Pages read"], rows: [["Monday", String(a)], ["Tuesday", String(b)], ["Wednesday", String(c)]] }; return num(`${n} read pages each day. How many pages did ${n} read in the three days?`, a + b + c, `${a + b + c}`, "Add the three numbers.", [`${a} + ${b} = ${a + b}.`, `${a + b} + ${c} = ${a + b + c}.`], { table: tab }); },
  (r) => { const x = r.int(2, 6), y = r.int(2, 6), per = r.pick([4, 8]), n = nm(r); return num(`${n} makes a pictogram. Each dot stands for ${per} apples. ${n} draws ${x} dots for Monday and ${y} dots for Tuesday. How many apples is that in all?`, (x + y) * per, `${(x + y) * per}`, "Count all the dots, then use the key.", [`${x} + ${y} = ${x + y} dots.`, `${x + y} × ${per} = ${(x + y) * per}.`]); },
  (r) => { const ln = r.int(5, 9), n = nm(r), k = r.int(3, 8); return num(`A line plot has ${k} crosses above ${ln} cm and ${k + 2} crosses above ${ln + 1} cm. How many items are in these two piles together?`, 2 * k + 2, `${2 * k + 2}`, "Add the crosses in the two piles.", [`${k} + ${k + 2} = ${2 * k + 2}.`]); },
  (r) => { const a = r.int(21, 49), b = r.int(21, 49), n = nm(r); const m = r.int(3, 9); return num(`In a vote, ${a} children chose cats and ${b} chose dogs. ${m} children changed their minds from cats to dogs. How many chose dogs now?`, b + m, `${b + m}`, "Add the children who changed.", [`${b} + ${m} = ${b + m}.`, `${b + m} children chose dogs now.`]); },
];
