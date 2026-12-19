// t19: Fractions on a number line
import { num, word, choice, mc, ch4, nm, fracLineSvg } from "./g2-math-new-lib.mjs";

const F = (k, d) => `[[${k}/${d}]]`;
const FA = (k, d) => `${k}/${d}`;
const PYF = (k, d) => `Fraction(${k}, ${d})`;
const DEN = [2, 3, 4, 5, 10];
const alt = (d, w, k) => `A number line from 0 to ${w}, cut into equal parts of size 1/${d}. An arrow points at the ${k}${k === 1 ? "st" : k === 2 ? "nd" : k === 3 ? "rd" : "th"} mark after 0.`;
const read = (d, w, k, extra = {}) => ({ figure: fracLineSvg(d, w, k), figureAlt: alt(d, w, k), ...extra });
const ordWord = (k) => ({ 1: "1st", 2: "2nd", 3: "3rd" }[k] ?? `${k}th`);

export const topic = {
  title: "Fractions on a number line",
  goals: ["Mark and read halves, thirds, quarters, fifths and tenths on a number line from 0 to 1", "Read fractions bigger than 1 on a number line from 0 to 2", "See that two fractions can be at the same place", "Compare fractions using a number line"],
  standard: "CCSS 3.NF.2 (a first look) and NC Y3 Maths: count up and down in tenths; recognise and show, using diagrams, equivalent fractions with small denominators; compare and order unit fractions",
  lesson: [
    { type: "text", text: "A fraction is a number. It has a place on a number line, just like 1, 2 and 3 do." },
    { type: "text", text: "Draw a line from 0 to 1. Cut it into equal parts. Each part is one jump. The bottom number of the fraction tells you how many equal jumps fill the line from 0 to 1." },
    { type: "figure", svg: fracLineSvg(4, 1, null, true), alt: "A number line from 0 to 1 cut into 4 equal parts. The marks are labelled 1/4, 2/4 and 3/4." },
    { type: "terms", terms: [{ term: "denominator", meaning: "The bottom number. It tells you how many equal parts fill the line from 0 to 1." }, { term: "numerator", meaning: "The top number. It tells you how many jumps to count from 0." }, { term: "equal parts", meaning: "Parts that are exactly the same size." }] },
    { type: "example", title: "Where is [[3/4]] on the number line?", steps: ["The bottom number is 4. Cut the line from 0 to 1 into 4 equal parts.", "The top number is 3. Count 3 jumps from 0.", "Mark the 3rd mark. It is just before 1.", "So [[3/4]] is one jump before 1."] },
    { type: "figure", svg: fracLineSvg(5, 1, 3), alt: "A number line from 0 to 1 cut into 5 equal parts. An arrow points at the 3rd mark after 0." },
    { type: "example", title: "Read the arrow", steps: ["The line from 0 to 1 has 5 equal parts, so each part is [[1/5]].", "The arrow is at the 3rd mark. Count 3 jumps from 0.", "The arrow shows [[3/5]]."] },
    { type: "tip", text: "Common mistake: counting the marks instead of the jumps. 0 is not a jump. Count the gaps between the marks." },
    { type: "example", title: "Two fractions in the same place", steps: ["On a line cut into halves, [[1/2]] is in the middle.", "On a line cut into quarters, the middle is the 2nd mark: [[2/4]].", "They are in the same place.", "So [[1/2]] = [[2/4]]."] },
    { type: "text", text: "Fractions can be bigger than 1. Keep counting the same size jumps past 1. On a line cut into halves, the marks are 0, [[1/2]], 1, [[3/2]] and 2." },
    { type: "figure", svg: fracLineSvg(2, 2, 3, true), alt: "A number line from 0 to 2 cut into halves. An arrow points at 3/2." },
    { type: "example", title: "What is [[3/2]]?", steps: ["Count 3 jumps of one half from 0.", "2 jumps of [[1/2]] reach 1.", "1 more jump reaches [[1 1/2]].", "So [[3/2]] = [[1 1/2]]."] },
    { type: "example", title: "Which is bigger: [[1/3]] or [[1/4]]?", steps: ["Cut a line from 0 to 1 into thirds. Cut another into quarters.", "A third is a longer jump than a quarter.", "So [[1/3]] is further from 0.", "[[1/3]] is bigger than [[1/4]]."] },
    { type: "think", text: "Is [[4/4]] the same as 1? Where is it on the number line?" },
  ],
  practice: [
    num("Look at the arrow. What fraction does it show?", "3/4", PYF(3, 4), "Count the jumps from 0, then count how many parts fill the line.", ["The line from 0 to 1 has 4 equal parts.", "The arrow is at the 3rd mark.", "The arrow shows 3/4."], read(4, 1, 3)),
    num("What fraction does the arrow on this fifths line show?", "2/5", PYF(2, 5), "Count the jumps from 0.", ["The line from 0 to 1 has 5 equal parts.", "The arrow is at the 2nd mark.", "The arrow shows 2/5."], read(5, 1, 2)),
    mc("A number line from 0 to 1 is cut into quarters. Which mark is the same place as [[1/2]]?", ["[[1/4]]", "[[2/4]]", "[[3/4]]"], 1, "[[1/2]] is in the middle of the line.", ["The middle of the quarters line is the 2nd mark.", "The 2nd mark is [[2/4]].", "[[1/2]] = [[2/4]]."]),
    num("Count on in tenths: [[1/10]], [[2/10]], [[3/10]], ___", "4/10", PYF(4, 10), "Add one more tenth.", ["Each mark adds [[1/10]].", "[[3/10]] + [[1/10]] = [[4/10]]."]),
    mc("Which is bigger: [[1/3]] or [[1/4]]?", ["[[1/4]]", "[[1/3]]", "They are the same"], 1, "Which jump is longer, a third or a quarter?", ["A line cut into 3 parts has longer jumps than a line cut into 4 parts.", "[[1/3]] is the bigger fraction."]),
    num("What fraction does the arrow show on the line from 0 to 2?", "3/2", PYF(3, 2), "Count the jumps of one half from 0.", ["Each jump is [[1/2]].", "The arrow is at the 3rd mark.", "It shows [[3/2]], which is [[1 1/2]]."], read(2, 2, 3)),
    num("How many quarters make 1 whole?", 4, "4", "Count the jumps from 0 to 1 on a quarters line.", ["A quarters line has 4 jumps from 0 to 1.", "4 quarters make 1 whole."]),
    num("A number line from 0 to 1 is cut into 10 equal parts. The arrow is at the 7th mark. What fraction does it show?", "7/10", PYF(7, 10), "Count the jumps from 0.", ["Each part is [[1/10]].", "The arrow is 7 jumps from 0.", "It shows [[7/10]]."]),
  ],
  check: [
    num("Which fraction is the arrow pointing at?", "2/3", PYF(2, 3), "Count the jumps from 0, then count how many parts fill the line.", ["The line from 0 to 1 has 3 equal parts.", "The arrow is at the 2nd mark.", "The arrow shows 2/3."], read(3, 1, 2)),
    mc("A number line from 0 to 1 is cut into tenths. Which fraction is in the same place as [[1/2]]?", ["[[2/10]]", "[[5/10]]", "[[10/2]]"], 1, "[[1/2]] is in the middle of the line.", ["The middle of a tenths line is the 5th mark.", "The 5th mark is [[5/10]].", "[[1/2]] = [[5/10]]."]),
  ],
  quest: "The Giant's Ruler",
  story: {
    hook: [
      { who: "Dot", text: "A giant dropped his ruler in the garden!" },
      { who: "Mali", text: "It runs from 0 to 1, with a mark at the arrow." },
      { who: "Ton", text: "Is the arrow at a half, a third or a quarter?" },
    ],
    ending: [
      { who: "Mali", text: "I counted the gaps: 4 equal parts from 0 to 1." },
      { who: "Ton", text: "The arrow is at the 3rd mark. That is three quarters!" },
      { who: "teacher", text: "You counted jumps, not marks. Careful counting wins.", mood: "excited" },
    ],
  },
  facts: ["Fractions have been used for thousands of years. Ancient Egyptians wrote most fractions as unit fractions, like one half and one quarter.", "Between 0 and 1 on a number line there are many, many fractions. You can always cut the line into smaller parts."],
};

const nameQ = (r) => nm(r);
const U = (d, k) => ({ 3: ["third", "thirds"], 4: ["quarter", "quarters"], 5: ["fifth", "fifths"] }[d][k === 1 ? 0 : 1]);

export const r2 = [
  (r) => { const d = r.pick(DEN), k = r.int(1, d - 1), n = nameQ(r); return num(`${n} puts an arrow on the number line. What fraction does the arrow show?`, FA(k, d), PYF(k, d), "Count the jumps from 0. Count how many equal parts fill the line.", [`The line from 0 to 1 has ${d} equal parts.`, `The arrow is at the ${ordWord(k)} mark.`, `The arrow shows ${F(k, d)}.`], read(d, 1, k)); },
  (r) => { const d = r.pick(DEN), k = r.int(2, d - 1); return num(`A number line from 0 to 1 is cut into ${d} equal parts. Which fraction is at the ${ordWord(k)} mark?`, FA(k, d), PYF(k, d), "Count jumps from 0.", [`Each part is ${F(1, d)}.`, `${k} jumps from 0 is ${F(k, d)}.`]); },
  (r) => { const d = r.pick([3, 4, 5, 8, 10]), k = r.int(1, d - 3); return num(`Count on: ${F(k, d)}, ${F(k + 1, d)}, ${F(k + 2, d)}, ___`, FA(k + 3, d), PYF(k + 3, d), "Add one more part each time.", [`Each step adds ${F(1, d)}.`, `${F(k + 2, d)} + ${F(1, d)} = ${F(k + 3, d)}.`]); },
  (r) => { const d = r.pick([4, 5, 6, 8, 10]), k = r.int(2, d - 1); const wr = [F(k, d - 1), F(d, k), F(k + 1, d)].filter((x) => x !== F(k, d)); return choice(r, `A number line from 0 to 1 has ${d} equal parts. Which fraction is at the ${ordWord(k)} mark?`, F(k, d), wr, "The bottom number is the number of parts. The top number counts jumps.", [`There are ${d} parts, so the bottom number is ${d}.`, `${k} jumps from 0 is ${F(k, d)}.`]); },
  (r) => { const a = r.pick([2, 3, 4, 5, 8]); let b = r.pick([2, 3, 4, 5, 8, 10]); if (a === b) return null; const [big, small] = a < b ? [a, b] : [b, a]; return choice(r, `Which is bigger: ${F(1, a)} or ${F(1, b)}?`, F(1, big), [F(1, small), "They are equal"], "A bigger bottom number means smaller parts.", [`The line is cut into ${big} parts or ${small} parts.`, `${big} parts are bigger than ${small} parts.`, `${F(1, big)} is bigger.`]); },
  (r) => { const d = r.pick([2, 3, 4]), k = r.int(d + 1, 2 * d - 1); return num(`What fraction does the arrow show on this number line from 0 to 2?`, FA(k, d), PYF(k, d), "Each jump is the same size. Keep counting past 1.", [`Each jump is ${F(1, d)}.`, `The arrow is ${k} jumps from 0.`, `It shows ${F(k, d)}.`], read(d, 2, k)); },
  (r) => { const d = r.pick([4, 6, 8, 10]); const half = d / 2; return choice(r, `On a number line cut into ${d === 4 ? "quarters" : d === 6 ? "sixths" : d === 8 ? "eighths" : "tenths"}, which fraction is at the same place as ${F(1, 2)}?`, F(half, d), [F(half + 1, d), F(half - 1, d), F(d, half)], "[[1/2]] is in the middle.", [`The middle of ${d} parts is after ${half} jumps.`, `${F(1, 2)} = ${F(half, d)}.`]); },
  (r) => { const d = r.pick([3, 4, 5, 6, 8, 10]); return num(`How many ${d === 3 ? "thirds" : d === 4 ? "quarters" : d === 5 ? "fifths" : d === 6 ? "sixths" : d === 8 ? "eighths" : "tenths"} make 1 whole?`, d, `${d}`, "Count the jumps from 0 to 1.", [`The line from 0 to 1 has ${d} equal jumps.`, `${d} parts make 1 whole.`]); },
];

export const r3 = [
  (r) => { const d = r.pick([2, 3, 4, 5]), k = r.int(d + 1, 2 * d - 1), n = nameQ(r); return num(`${n} points at a mark on a number line from 0 to 2. What fraction does the arrow show?`, FA(k, d), PYF(k, d), "Count equal jumps from 0.", [`Each jump is ${F(1, d)}.`, `The arrow is ${k} jumps from 0.`, `It shows ${F(k, d)}.`], read(d, 2, k)); },
  (r) => { const d = r.pick([3, 4, 5, 8]), k = r.int(1, d - 1); return num(`${F(k, d)} + ___ = 1`, FA(d - k, d), `Fraction(${d - k}, ${d})`, "How many more parts reach 1?", [`1 is ${F(d, d)}.`, `${d} − ${k} = ${d - k}.`, `The missing fraction is ${F(d - k, d)}.`]); },
  (r) => { const d = r.pick([4, 5, 8, 10]), k = r.int(1, d - 2), n = nameQ(r); return num(`${n} walks ${F(k, d)} of a path. The whole path is the number line from 0 to 1. How many ${d === 4 ? "quarters" : d === 5 ? "fifths" : d === 8 ? "eighths" : "tenths"} are left?`, d - k, `${d - k}`, "How many parts fill the whole line?", [`The whole line is ${d} parts.`, `${d} − ${k} = ${d - k}.`, `${d - k} parts are left.`]); },
  (r) => { const d = r.pick([3, 4, 5, 8]), k = r.int(2, d - 1); const a = r.int(1, 2); return choice(r, `Which is bigger: ${F(k, d)} or ${F(k, d + 1)}?`, F(k, d), [F(k, d + 1), "They are equal"], "Same top number: compare the size of the parts.", [`Parts of ${d} are bigger than parts of ${d + 1}.`, `${F(k, d)} is bigger.`]); },
  (r) => { const d = r.pick([4, 5, 8, 10]), a = r.int(1, d - 3), b = r.int(a + 1, d - 1); return choice(r, `Which is bigger: ${F(a, d)} or ${F(b, d)}?`, F(b, d), [F(a, d), "They are equal"], "Same bottom number: the bigger top number is further along the line.", [`The ${ordWord(b)} mark is further from 0 than the ${ordWord(a)} mark.`, `${F(b, d)} is bigger.`]); },
  (r) => { const d = r.pick([3, 4, 5]), k = r.int(1, d - 1); const t = d + k; return num(`${F(t, d)} is 1 whole and ___ ${U(d, 2)}.`, k, `${k}`, "1 whole is the same as d parts. Take it away.", [`1 whole = ${F(d, d)}.`, `${t} − ${d} = ${k}.`, `${F(t, d)} is 1 whole and ${k} ${U(d, k)}.`]); },
  (r) => { const d = r.pick([3, 4, 5, 8]), k = r.int(2, d - 1), n = nameQ(r); const wrong = `${k}/${k}`; return num(`The arrow is at the ${ordWord(k)} mark on a line cut into ${d} equal parts. ${n} says it shows ${F(k, k)}. What should it be?`, FA(k, d), PYF(k, d), "The bottom number is the number of equal parts on the whole line.", [`The line has ${d} equal parts, so the bottom number is ${d}.`, `${k} jumps from 0 is ${F(k, d)}.`]); },
  (r) => { const d = r.pick([6, 8, 10]), k = r.pick(d === 6 ? [3] : d === 8 ? [4, 2] : [5, 2]); const eq = { 6: [3, 6], 8: [4, 8], 10: [5, 10] }; const half = d / 2; return num(`On a line cut into ${d} equal parts, ${F(half, d)} is the same place as which fraction with a bottom number of 2? Type it.`, "1/2", "Fraction(1, 2)", "Which fraction is in the middle?", [`${half} jumps out of ${d} is half way.`, `${F(half, d)} = ${F(1, 2)}.`]); },
  (r) => { const d = r.pick([4, 5, 10]), k = r.int(1, d - 1), m = r.pick([10, 20, 50, 100]); if (d === 5 && m === 50) return null; if (d === 4 && ![20, 100].includes(m)) return null; if (d === 10 && m === 100 && false) return null; const per = m / d; if (!Number.isInteger(per)) return null; return num(`A rope is ${m} cm long. A mark is at ${F(k, d)} of the rope from one end. How many cm from the end is the mark?`, k * per, `${k * per}`, `Find ${F(1, d)} of ${m} first.`, [`${F(1, d)} of ${m} cm = ${per} cm.`, `${k} × ${per} = ${k * per}.`, `The mark is ${k * per} cm from the end.`]); },
];

export const r4 = [
  (r) => { const d = r.pick(DEN), k = r.int(1, d - 1); return num(`${nm(r)} drew this arrow. Type the fraction it shows.`, FA(k, d), PYF(k, d), "Count the equal parts, then the jumps to the arrow.", [`There are ${d} equal parts from 0 to 1.`, `The arrow is at the ${ordWord(k)} mark.`, `The fraction is ${F(k, d)}.`], read(d, 1, k)); },
  (r) => { const d = r.pick([2, 3, 4, 5]), k = r.int(d + 1, 2 * d - 1); return num("Type the fraction shown by the arrow on the line from 0 to 2.", FA(k, d), PYF(k, d), "Each jump is the same size. Keep counting past 1.", [`Each jump is ${F(1, d)}.`, `The arrow is ${k} jumps from 0.`, `The fraction is ${F(k, d)}.`], read(d, 2, k)); },
  (r) => { const d = r.pick([3, 4, 5, 8, 10]), k = r.int(1, d - 4 > 0 ? d - 4 : 1); return num(`Count back: ${F(k + 3, d)}, ${F(k + 2, d)}, ${F(k + 1, d)}, ___`, FA(k, d), PYF(k, d), "Take one part away each time.", [`Each step takes away ${F(1, d)}.`, `${F(k + 1, d)} − ${F(1, d)} = ${F(k, d)}.`]); },
  (r) => { const d = r.pick([3, 4, 5, 6, 8]), k = r.int(1, d - 1); return num(`${F(k, d)} + ${F(d - k, d)} = ___`, 1, "1", "Together they make a whole.", [`${k} + ${d - k} = ${d}.`, `${F(d, d)} = 1.`]); },
  (r) => { const a = r.int(1, 3), d = r.pick([4, 5, 10]), b = r.int(a + 1, d - 1); const [n1, n2, n3] = [nm(r), nm(r), nm(r)]; if (n1 === n2 || n2 === n3 || n1 === n3) return null; const ks = [a, b, Math.max(1, Math.min(d - 1, Math.floor((a + b) / 2)))]; if (new Set(ks).size < 3) return null; const best = Math.max(...ks); const who = [n1, n2, n3][ks.indexOf(best)]; return word(`Three children run along a track marked in ${d === 4 ? "quarters" : d === 5 ? "fifths" : "tenths"}. ${n1} stops at ${F(ks[0], d)}, ${n2} stops at ${F(ks[1], d)} and ${n3} stops at ${F(ks[2], d)}. Who ran the furthest? Type the name.`, [who], "The biggest top number is furthest along when the bottom numbers match.", [`All the fractions are in ${d === 4 ? "quarters" : d === 5 ? "fifths" : "tenths"}.`, `${best} is the biggest top number.`, `${who} ran the furthest.`]); },
  (r) => { const d = r.pick([3, 4, 5, 8]), k = r.int(1, d - 1); return ch4(r, `Which fraction is at the ${ordWord(k)} mark on a number line from 0 to 1 cut into ${d} equal parts?`, F(k, d), [F(d, k), F(k, k + d), F(k + 1, d)].map((x) => x), "Bottom number: number of parts. Top number: jumps counted.", [`The bottom number is ${d}.`, `The top number is ${k}.`, `The fraction is ${F(k, d)}.`]); },
  (r) => { const d = r.pick([4, 6, 8, 10]), n = nm(r); return ch4(r, `${n} says ${F(1, 2)} and ${F(d / 2, d)} are in the same place on a number line. Is ${n} right, and why?`, `Yes, half of the ${d} parts is ${d / 2} parts`, ["No, the top numbers 1 and " + d / 2 + " are different, so the fractions are different", "Yes, because they have the same bottom number", "No, bigger bottom numbers are always bigger fractions"], "Think about the middle of the line.", [`The middle of ${d} equal parts is ${d / 2} parts from 0.`, `So ${F(d / 2, d)} is in the middle, the same place as ${F(1, 2)}.`]); },
  (r) => { const d = r.pick([3, 4, 5, 8]), k = r.int(1, d - 1); const u = r.pick([[2, "m"]]); return ch4(r, `Which is the biggest? ${F(1, d)}, ${F(1, d + 2)}, ${F(1, d + 5)} or ${F(1, d + 8)}`, F(1, d), [F(1, d + 2), F(1, d + 5), F(1, d + 8)], "Smaller bottom number means bigger parts.", [`Parts get smaller as the bottom number gets bigger.`, `${d} is the smallest bottom number.`, `${F(1, d)} is the biggest.`]); },
  (r) => { const d = r.pick([5, 10]), k = r.int(2, 9); if (k >= d) return null; const tot = d * r.int(2, 5) * (d === 10 ? 1 : 2); return num(`Find ${F(k, d)} of ${tot}.`, (tot / d) * k, `${tot} // ${d} * ${k}`, `Find ${F(1, d)} first.`, [`${F(1, d)} of ${tot} = ${tot / d}.`, `${k} × ${tot / d} = ${(tot / d) * k}.`]); },
  (r) => { const m = r.pick([100, 200]), d = r.pick([4, 10]), k = r.int(1, d - 1); const per = m / d; return num(`A track is ${m} metres long. Mali stops at ${F(k, d)} of the track. How many metres has she run?`, k * per, `${k * per}`, `Find ${F(1, d)} of ${m} first.`, [`${F(1, d)} of ${m} = ${per}.`, `${k} × ${per} = ${k * per}.`]); },
  (r) => { const a = 5 * r.int(2, 18); const k = r.int(2, 6); const d = 10; return num(`A ruler is 1 metre long, which is 100 cm. How many cm long is ${F(k, d)} of the ruler?`, 10 * k, `${10 * k}`, "Each tenth is 10 cm.", [`${F(1, 10)} of 100 cm = 10 cm.`, `${k} × 10 = ${10 * k}.`]); },
  (r) => { const d = r.pick([3, 4, 5]), k = r.int(1, d - 1), t = d + k; return num(`Write ${F(t, d)} as a mixed number. Type the whole number part only.`, 1, "1", "Subtract one whole.", [`${F(t, d)} = ${F(d, d)} + ${F(k, d)}.`, `${F(d, d)} is 1 whole.`, "The whole number part is 1."]); },
  (r) => { const x = 5 * r.int(10, 150), k = r.int(3, 9); return num(`${nm(r)} counts in 5s from ${x}. What is the ${k}th number after ${x}?`, x + 5 * k, `${x} + 5 * ${k}`, "Add 5 each time.", [`${k} jumps of 5 is ${5 * k}.`, `${x} + ${5 * k} = ${x + 5 * k}.`]); },
  (r) => { const d = r.pick([4, 5, 8, 10]), a = r.int(1, d - 3), b = r.int(1, d - 1 - a); return num(`${F(a, d)} + ${F(b, d)} = ___`, FA(a + b, d), PYF(a + b, d), "Jump along the number line: add the top numbers.", [`${a} + ${b} = ${a + b}.`, `${F(a, d)} + ${F(b, d)} = ${F(a + b, d)}.`]); },
];
