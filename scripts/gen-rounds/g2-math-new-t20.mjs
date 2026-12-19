// t20: Tenths from dividing by 10, and millimetres (plus feet and inches)
import { num, word, choice, mc, ch4, nm, rulerSvg, fracLineSvg } from "./g2-math-new-lib.mjs";

const F = (k, d) => `[[${k}/${d}]]`;
const cmmm = (mm) => `${Math.floor(mm / 10)} cm ${mm % 10} mm`;
const rl = (mm) => ({ figure: rulerSvg(mm), figureAlt: `A ruler marked in centimetres and millimetres. The orange bar is ${mm} mm long.` });

export const topic = {
  title: "Dividing by 10: tenths and millimetres",
  goals: ["Divide a 1-digit number by 10 and write the answer as tenths", "Know that 10 mm make 1 cm and that 1 mm is one tenth of a cm", "Measure and write lengths in cm and mm, and change between them", "Add and compare lengths in mm"],
  standard: "NC Y3 Maths: recognise that tenths arise from dividing an object into 10 equal parts and in dividing one-digit numbers or quantities by 10; measure lengths (m/cm/mm); CCSS 2.MD.1 to 2.MD.4 (measure, compare and convert lengths)",
  lesson: [
    { type: "text", text: "Share 1 pizza between 10 children. Each child gets one tenth: [[1/10]]. What if you share 3 pizzas between 10 children?" },
    { type: "example", title: "Work out 3 ÷ 10", steps: ["Cut each of the 3 pizzas into 10 equal slices.", "Give each child 1 slice from every pizza. That is 3 slices.", "Each slice is a tenth, so each child gets [[3/10]].", "3 ÷ 10 = [[3/10]]."] },
    { type: "text", text: "This works for any 1-digit number. 7 ÷ 10 = [[7/10]]. 9 ÷ 10 = [[9/10]]. The answer is always smaller than 1, because you cannot give each of 10 children a whole pizza." },
    { type: "terms", terms: [{ term: "tenth", meaning: "One of 10 equal parts of a whole." }, { term: "millimetre (mm)", meaning: "A tiny length. 10 mm make 1 cm." }, { term: "centimetre (cm)", meaning: "100 cm make 1 metre. 1 cm = 10 mm." }] },
    { type: "text", text: "Tenths and millimetres belong together. 1 cm is cut into 10 tiny parts. Each part is 1 mm. So 1 mm is one tenth of a centimetre." },
    { type: "table", table: { header: ["Length", "In mm", "As a fraction of 1 cm"], rows: [["1 mm", "1", "[[1/10]] cm"], ["5 mm", "5", "[[5/10]] cm (half a cm)"], ["1 cm", "10", "[[10/10]] cm (1 whole)"]], caption: "cm and mm" } },
    { type: "figure", svg: rulerSvg(37), alt: "A ruler marked in centimetres and millimetres. An orange bar is 37 mm long." },
    { type: "example", title: "Read the bar", steps: ["The bar ends after 3 big marks and 7 small marks.", "3 cm = 30 mm.", "30 + 7 = 37.", "The bar is 3 cm 7 mm, which is 37 mm."] },
    { type: "example", title: "Change 45 mm to cm and mm", steps: ["10 mm = 1 cm.", "45 = 40 + 5.", "40 mm = 4 cm.", "45 mm = 4 cm 5 mm."] },
    { type: "example", title: "Which is longer: 6 cm or 58 mm?", steps: ["Change 6 cm to mm: 6 × 10 = 60 mm.", "Compare 60 mm and 58 mm.", "60 is more than 58.", "6 cm is longer."] },
    { type: "tip", text: "Common mistake: thinking 10 cm is 1 mm. A mm is smaller than a cm, so you need 10 mm to make 1 cm. Small unit, big number." },
    { type: "text", text: "Go further: some rulers use inches. 1 foot = 12 inches, and 1 inch is about 2.5 cm. So 2 feet = 2 × 12 = 24 inches." },
    { type: "think", text: "Is 3 ÷ 10 bigger or smaller than 1? How do you know?" },
  ],
  practice: [
    num("3 ÷ 10 = ___", "3/10", "Fraction(3, 10)", "Share 3 wholes between 10. Each share is some tenths.", ["Cut each whole into 10 equal parts.", "Each share gets 3 tenths.", "3 ÷ 10 = [[3/10]]."]),
    mc("5 pizzas are shared equally between 10 children. How much pizza does each child get?", ["[[1/5]]", "[[5/10]]", "[[10/5]]"], 1, "Each pizza is cut into tenths.", ["Each pizza is cut into 10 slices.", "Each child gets 5 slices.", "Each child gets [[5/10]] of a pizza."]),
    num("How many mm are in 1 cm?", 10, "10", "A cm is cut into tiny equal parts.", ["1 cm is 10 mm.", "The answer is 10."]),
    num("How many mm long is the bar?", 24, "24", "Count the big marks (cm) and then the small marks (mm).", ["The bar is 2 cm 4 mm.", "2 cm = 20 mm.", "20 + 4 = 24 mm."], rl(24)),
    num("4 cm 6 mm = ___ mm", 46, "4 * 10 + 6", "Change the cm to mm first.", ["4 cm = 40 mm.", "40 + 6 = 46.", "4 cm 6 mm = 46 mm."]),
    num("58 mm = 5 cm and ___ mm", 8, "58 - 50", "5 cm is 50 mm.", ["5 cm = 50 mm.", "58 − 50 = 8.", "58 mm = 5 cm 8 mm."]),
    mc("7 mm is what fraction of 1 cm?", ["[[1/7]]", "[[10/7]]", "[[7/10]]"], 2, "How many mm make 1 cm?", ["1 cm is 10 mm.", "7 mm is 7 of the 10 parts.", "7 mm is [[7/10]] of a cm."]),
    num("A snail crawls 25 mm. It must crawl 4 cm. How many more mm must it crawl?", 15, "40 - 25", "Change 4 cm to mm.", ["4 cm = 40 mm.", "40 − 25 = 15.", "It must crawl 15 mm more."]),
  ],
  check: [
    num("9 ÷ 10 = ___", "9/10", "Fraction(9, 10)", "Share 9 wholes between 10. Each share is some tenths.", ["Cut each whole into 10 equal parts.", "Each share gets 9 tenths.", "9 ÷ 10 = [[9/10]]."]),
    num("7 cm 3 mm = ___ mm", 73, "7 * 10 + 3", "Change the cm to mm first.", ["7 cm = 70 mm.", "70 + 3 = 73.", "7 cm 3 mm = 73 mm."]),
  ],
  quest: "The Snail Race",
  story: {
    hook: [
      { who: "Ton", text: "Two snails race along a ruler!" },
      { who: "Mali", text: "One crawled 5 cm. The other crawled 48 mm." },
      { who: "Dot", text: "Which is further? I need the same unit!" },
    ],
    ending: [
      { who: "Mali", text: "10 mm make 1 cm. So 5 cm is 50 mm." },
      { who: "Ton", text: "50 is more than 48. The first snail won!" },
      { who: "teacher", text: "You changed to the same unit before comparing. Good thinking!", mood: "excited" },
    ],
  },
  facts: ["The thickness of a coin is about 2 millimetres.", "The word milli comes from the Latin word for thousand. A millimetre is one thousandth of a metre."],
};

export const r2 = [
  (r) => { const n = r.int(1, 9); return num(`${n} ÷ 10 = ___`, `${n}/10`, `Fraction(${n}, 10)`, `Share ${n} wholes between 10.`, [`Cut each whole into 10 equal parts.`, `Each share gets ${n} tenths.`, `${n} ÷ 10 = ${F(n, 10)}.`]); },
  (r) => { const n = r.int(2, 9), w = r.pick(["pizzas", "cakes", "pies"]), c = nm(r); return choice(r, `${n} ${w} are shared equally between 10 children. How much does each child get?`, F(n, 10), [F(10, n), F(1, n), F(n, 100)], "Each one is cut into 10 equal slices.", [`Each ${w.slice(0, -1)} is cut into 10 equal slices.`, `Each child gets ${n} slices, which is ${F(n, 10)}.`]); },
  (r) => { const k = r.int(1, 9); return num(`___ ÷ 10 = ${F(k, 10)}`, k, `${k}`, "How many wholes are shared between 10?", [`${k} ÷ 10 = ${F(k, 10)}.`, `The missing number is ${k}.`]); },
  (r) => { const c = r.int(2, 15); return num(`${c} cm = ___ mm`, c * 10, `${c} * 10`, "1 cm = 10 mm.", [`${c} × 10 = ${c * 10}.`, `${c} cm = ${c * 10} mm.`]); },
  (r) => { const c = r.int(2, 12), m = r.int(1, 9); return num(`${c} cm ${m} mm = ___ mm`, c * 10 + m, `${c} * 10 + ${m}`, "Change the cm to mm first.", [`${c} cm = ${c * 10} mm.`, `${c * 10} + ${m} = ${c * 10 + m}.`]); },
  (r) => { const c = r.int(2, 12), m = r.int(1, 9); return num(`${c * 10 + m} mm = ${c} cm and ___ mm`, m, `${m}`, `${c} cm is ${c * 10} mm.`, [`${c} cm = ${c * 10} mm.`, `${c * 10 + m} − ${c * 10} = ${m}.`]); },
  (r) => { const m = r.int(1, 9); return num(`${m} mm is what fraction of 1 cm? Type it.`, `${m}/10`, `Fraction(${m}, 10)`, "1 cm is 10 mm.", [`1 cm is 10 mm.`, `${m} mm is ${m} of the 10 parts.`, `${m} mm = ${F(m, 10)} cm.`]); },
  (r) => { const m = r.int(12, 98); if (m % 10 === 0) return null; const n = nm(r); return num(`${n} measures the bar. How many mm long is it?`, m, `${m}`, "Count the big marks (cm) and then the small marks (mm).", [`The bar is ${cmmm(m)}.`, `${Math.floor(m / 10)} cm = ${Math.floor(m / 10) * 10} mm.`, `${Math.floor(m / 10) * 10} + ${m % 10} = ${m}.`], rl(m)); },
  (r) => { const c = r.int(3, 9), m = r.int(1, 9); const other = c * 10 + r.pick([-7, -4, 3, 6]); if (other === c * 10 + m || other < 10) return null; const first = `${c} cm ${m} mm`, second = `${other} mm`; const A = c * 10 + m; const best = A > other ? first : second; return choice(r, `Which is longer: ${first} or ${second}?`, best, [A > other ? second : first, "They are the same length"], "Change both to mm.", [`${first} = ${A} mm.`, `${second} = ${other} mm.`, `${best} is longer.`]); },
];

export const r3 = [
  (r) => { const a = r.int(12, 48), b = r.int(12, 48), n = nm(r); return num(`${n} has two pieces of ribbon: ${a} mm and ${b} mm. How many mm is that altogether?`, a + b, `${a} + ${b}`, "Add the two lengths.", [`${a} + ${b} = ${a + b}.`, `The ribbon is ${a + b} mm in all.`]); },
  (r) => { const c = r.int(5, 12), m = r.int(11, 49), n = nm(r); return num(`A stick is ${c} cm long. ${n} cuts off ${m} mm. How many mm are left?`, c * 10 - m, `${c} * 10 - ${m}`, "Change the cm to mm first.", [`${c} cm = ${c * 10} mm.`, `${c * 10} − ${m} = ${c * 10 - m}.`, `${c * 10 - m} mm are left.`]); },
  (r) => { const n = r.int(2, 9), who = nm(r); return num(`${who} says ${n} ÷ 10 = ${n * 10}. What is the correct answer?`, `${n}/10`, `Fraction(${n}, 10)`, "Dividing by 10 makes a number smaller, not bigger.", [`${n} ÷ 10 means ${n} wholes shared by 10.`, `Each share is less than 1 whole.`, `${n} ÷ 10 = ${F(n, 10)}.`]); },
  (r) => { const n = r.int(2, 9), w = r.pick(["cakes", "pizzas", "pies"]); return num(`${n} ${w} are shared equally between 10 children. How many tenths of a ${w.slice(0, -1)} does each child get?`, n, `${n}`, "Each child gets some slices. Each slice is a tenth.", [`Each ${w.slice(0, -1)} is cut into 10 slices.`, `Each child gets ${n} slices.`, `That is ${n} tenths.`]); },
  (r) => { const w = r.int(2, 3); return num(`How many tenths are in ${w} wholes?`, 10 * w, `${10 * w}`, "There are 10 tenths in each whole.", [`1 whole = 10 tenths.`, `${w} × 10 = ${10 * w}.`]); },
  (r) => { const c = r.int(2, 9); return num(`${c} cm 5 mm is the same as ${c} and a half cm. How many mm is that?`, c * 10 + 5, `${c} * 10 + 5`, "Half a cm is 5 mm.", [`${c} cm = ${c * 10} mm.`, `Half a cm = 5 mm.`, `${c * 10} + 5 = ${c * 10 + 5} mm.`]); },
  (r) => { const f = r.int(1, 4); return num(`A ruler is 1 foot long. How many inches long are ${f} rulers laid end to end?`, 12 * f, `${12 * f}`, "1 foot = 12 inches.", [`1 foot = 12 inches.`, `${f} × 12 = ${12 * f}.`, `They are ${12 * f} inches long.`]); },
  (r) => { const n = nm(r); return choice(r, `${n} says 1 inch is shorter than 1 cm. Which is true?`, "1 inch is longer than 1 cm", ["1 inch is shorter than 1 cm", "1 inch and 1 cm are the same", "1 inch is exactly 10 cm"], "1 inch is about 2.5 cm.", ["1 inch is about 2.5 cm.", "So 1 inch is longer than 1 cm."]); },
  (r) => { const k = r.int(2, 9); return num(`The arrow is at the ${k === 2 ? "2nd" : k === 3 ? "3rd" : k + "th"} mark on a number line from 0 to 1 cut into tenths. Write the fraction.`, `${k}/10`, `Fraction(${k}, 10)`, "Each part is one tenth.", [`Each part is ${F(1, 10)}.`, `${k} jumps from 0 is ${F(k, 10)}.`], { figure: fracLineSvg(10, 1, k), figureAlt: `A number line from 0 to 1 cut into tenths, with an arrow at the ${k}th mark.` }); },
  (r) => { const a = r.int(12, 30), b = r.int(12, 30), c = r.int(12, 30); return num(`Three pencils are ${a} mm, ${b} mm and ${c} mm long. How many mm long are they all together?`, a + b + c, `${a} + ${b} + ${c}`, "Add the three lengths.", [`${a} + ${b} = ${a + b}.`, `${a + b} + ${c} = ${a + b + c}.`]); },
];

export const r4 = [
  (r) => { const n = r.int(1, 9); return num(`Type the fraction: ${n} ÷ 10 = ___`, `${n}/10`, `Fraction(${n}, 10)`, "Think of sharing.", [`${n} ÷ 10 = ${F(n, 10)}.`]); },
  (r) => { const c = r.int(3, 15), m = r.int(1, 9); return num(`Change ${c} cm ${m} mm to mm.`, c * 10 + m, `${c} * 10 + ${m}`, "Change the cm to mm first.", [`${c} cm = ${c * 10} mm.`, `${c * 10} + ${m} = ${c * 10 + m} mm.`]); },
  (r) => { const c = r.int(3, 15), m = r.int(1, 9); return num(`Write ${c * 10 + m} mm as cm and mm. Type the number of mm left over after taking out the cm.`, m, `${m}`, `Take out ${c} cm.`, [`${c * 10 + m} = ${c * 10} + ${m}.`, `${c * 10} mm = ${c} cm.`, `${m} mm are left over.`]); },
  (r) => { const c = r.int(3, 9), m = r.int(1, 9); const x = c * 10 + m; const who = nm(r); const wrong = c * 100 + m; return word(`${who} says ${c} cm ${m} mm = ${wrong} mm. Type the correct number of mm.`, [String(x)], "1 cm is 10 mm, not 100 mm.", [`${c} cm = ${c * 10} mm.`, `${c * 10} + ${m} = ${x}.`]); },
  (r) => { const m = r.int(21, 97); if (m % 10 === 0) return null; const who = nm(r); return num(`${who} measures a leaf. How long is the leaf in mm?`, m, `${m}`, "Read the big marks and the small marks.", [`The bar is ${cmmm(m)}.`, `${Math.floor(m / 10) * 10} + ${m % 10} = ${m} mm.`], rl(m)); },
  (r) => { const a = r.int(3, 9), b = r.int(3, 9); const lens = [`${a} cm ${b} mm`, `${a * 10 + b + 8} mm`, `${a * 10 + b - 8} mm`, `${a} cm`]; const best = a * 10 + b + 8; return ch4(r, `Which length is the longest: ${lens.join(", ")}?`, `${best} mm`, [lens[0], lens[2], lens[3]], "Change every length to mm first.", [`${lens[0]} = ${a * 10 + b} mm, ${lens[3]} = ${a * 10} mm.`, `The lengths in mm are ${a * 10 + b}, ${best}, ${a * 10 + b - 8} and ${a * 10}.`, `${best} mm is the longest.`]); },
  (r) => { const n = r.int(2, 9); return ch4(r, `Which is the same as ${n} ÷ 10?`, F(n, 10), [F(10, n), `${n * 10}`, F(1, n)], "Think about sharing wholes between 10.", [`${n} wholes shared between 10 gives ${n} tenths each.`, `${n} ÷ 10 = ${F(n, 10)}.`]); },
  (r) => { const a = r.int(14, 38), b = r.int(14, 38), who = nm(r); return num(`${who} joins a ${a} mm piece of wire to a ${b} mm piece. How many mm long is the wire now?`, a + b, `${a} + ${b}`, "Add the two lengths.", [`${a} + ${b} = ${a + b}.`, `The wire is ${a + b} mm long.`]); },
  (r) => { const l = r.int(4, 9), w = r.int(3, 6); return num(`A rectangle is ${l} cm long and ${w} cm wide. What is its perimeter in mm?`, 2 * (l + w) * 10, `2 * (${l} + ${w}) * 10`, "Find the perimeter in cm, then change to mm.", [`${l} + ${w} + ${l} + ${w} = ${2 * (l + w)} cm.`, `${2 * (l + w)} cm = ${2 * (l + w) * 10} mm.`]); },
  (r) => { const k = r.int(3, 9), a = r.pick([4, 8]); return num(`A beetle is ${a} mm long. ${k} beetles stand nose to tail in a line. How many mm long is the line?`, a * k, `${a} * ${k}`, "Use your times table.", [`${k} × ${a} = ${a * k}.`, `The line is ${a * k} mm long.`]); },
  (r) => { const t = r.int(12, 15), who = nm(r); return ch4(r, `${who} has a string ${t} inches long. About how many cm is that? (1 inch is about 2.5 cm)`, `about ${t * 5 / 2} cm`, [`about ${t} cm`, `about ${t * 10} cm`, `about ${Math.round(t / 2.5)} cm`], "Each inch is about 2 and a half cm.", [`${t} × 2 = ${t * 2} and half of ${t} = ${t / 2}.`, `${t * 2} + ${t / 2} = ${t * 5 / 2}.`]); },
  (r) => { const k = r.int(2, 9), who = nm(r); return num(`${who} cuts ${k} apples into tenths. How many tenths are there altogether?`, k * 10, `${k * 10}`, "Each apple makes 10 tenths.", [`${k} × 10 = ${k * 10}.`, `There are ${k * 10} tenths.`]); },
  (r) => { const x = 5 * r.int(10, 150), who = nm(r); const k = r.int(3, 9); return num(`${who} counts in 5s from ${x} and says ${k} numbers after ${x}. What is the last number?`, x + 5 * k, `${x} + 5 * ${k}`, "Add 5 each time.", [`${k} × 5 = ${5 * k}.`, `${x} + ${5 * k} = ${x + 5 * k}.`]); },
  (r) => { const s = 10 * r.int(2, 9), who = nm(r); return word(`Half of ${s / 10} cm is how many mm? Type the number.`, [String(s / 2)], "1 cm = 10 mm. Take half.", [`${s / 10} cm = ${s} mm.`, `Half of ${s} is ${s / 2}.`]); },
];
