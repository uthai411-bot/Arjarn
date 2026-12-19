// t17: Number-line jumps, missing numbers, bar models, "how many ways"
import { num, word, choice, mc, ch4, nm, two, hopsSvg, modelSvg } from "./g2-math-new-lib.mjs";

export const topic = {
  title: "Number lines, missing numbers and bar models",
  goals: ["Add and take away on a number line by jumping in tens and ones", "Find the missing number in a sum or a take-away", "Draw a bar model to show a story problem", "Count all the ways to pair two sets of things"],
  standard: "CCSS 2.MD.6, 2.OA.1 (unknown in every position) and NC Y3 Maths: solve problems, including missing number problems and 'n objects are connected to m objects' problems",
  lesson: [
    { type: "text", text: "A number line helps you add and take away. You make jumps along the line. Jump in tens first, then in ones." },
    { type: "figure", svg: hopsSvg([37, 57, 60, 62], ["+20", "+3", "+2"]), alt: "A number line from 37 to 62 with three jumps: plus 20, plus 3 and plus 2." },
    { type: "example", title: "Add 37 + 25 on a number line", steps: ["Start at 37.", "Jump +20 to land on 57.", "Jump +3 to reach 60, the next ten.", "Jump +2 more to reach 62.", "20 + 3 + 2 = 25, so 37 + 25 = 62."] },
    { type: "example", title: "Take away 83 − 27 by jumping back", steps: ["Start at 83.", "Jump −20 to land on 63.", "Jump −3 to reach 60.", "Jump −4 to reach 56.", "20 + 3 + 4 = 27, so 83 − 27 = 56."] },
    { type: "terms", terms: [{ term: "missing number", meaning: "A blank or a box in a sum. You must find the number that fits." }, { term: "bar model", meaning: "A picture with bars. It shows the whole and the parts of a story." }, { term: "difference", meaning: "How far apart two numbers are on a number line." }] },
    { type: "example", title: "Find the missing number: 27 + ___ = 50", steps: ["Start at 27 on the number line.", "Jump up to 30. That is 3.", "Jump from 30 up to 50. That is 20.", "3 + 20 = 23.", "The missing number is 23."] },
    { type: "example", title: "Find the missing number: ___ − 15 = 30", steps: ["Work backwards. The opposite of taking away is adding.", "30 + 15 = 45.", "Check: 45 − 15 = 30. It works.", "The missing number is 45."] },
    { type: "text", text: "A bar model shows a story. The long bar is the whole. The small bars are the parts. A question mark shows the part you need to find." },
    { type: "figure", svg: modelSvg("85", [{ w: 50, t: "50" }, { w: 35, t: "?" }]), alt: "A bar model. The whole bar says 85. It is split into a part of 50 and a part with a question mark." },
    { type: "example", title: "Use a bar model", steps: ["Mali has 85 beads. 50 are red. The rest are blue.", "The whole bar is 85. One part is 50. The other part is ?.", "85 − 50 = 35.", "Mali has 35 blue beads."] },
    { type: "text", text: "Some problems ask: how many ways can we pair things? Make a list, or multiply." },
    { type: "example", title: "How many outfits?", steps: ["Mali has 3 tops: red, blue and green. She has 2 hats: yellow and white.", "List them: red + yellow, red + white, blue + yellow, blue + white, green + yellow, green + white.", "That is 6 outfits.", "Check: 3 tops × 2 hats = 6."] },
    { type: "tip", text: "Common mistake: adding 3 + 2 = 5 outfits. Each top can go with each hat, so multiply: 3 × 2 = 6." },
    { type: "think", text: "In 62 − ___ = 40, do you add or take away to find the missing number? Why?" },
  ],
  practice: [
    num("Start at 46. Jump +10 three times. Where do you land?", 76, "46 + 30", "Each jump adds 10.", ["46, 56, 66, 76.", "You land on 76."]),
    num("Mali jumps on the number line. What number does she land on?", 61, "37 + 24", "Add the jumps: 20 and 4.", ["Start at 37. Jump +20 to 57.", "Jump +4 to 61.", "37 + 24 = 61."], { figure: hopsSvg([37, 57, 61], ["+20", "+4"], true), figureAlt: "A number line from 37 with a jump of plus 20 and then plus 4. The end number is hidden." }),
    num("Jump back on a number line to work out 83 − 25.", 58, "83 - 25", "Jump back 20, then back 5.", ["83 − 20 = 63.", "63 − 5 = 58.", "83 − 25 = 58."]),
    num("27 + ___ = 50", 23, "50 - 27", "Count up from 27 to 30, then to 50.", ["27 to 30 is 3.", "30 to 50 is 20.", "3 + 20 = 23."]),
    num("___ − 15 = 30", 45, "30 + 15", "Work backwards. Add 15 to 30.", ["30 + 15 = 45.", "Check: 45 − 15 = 30."]),
    num("The whole bar is 85. One part is 50. What is the other part?", 35, "85 - 50", "Take the known part from the whole.", ["85 − 50 = 35.", "The missing part is 35."], { figure: modelSvg("85", [{ w: 50, t: "50" }, { w: 35, t: "?" }]), figureAlt: "A bar model with the whole 85 split into 50 and a part with a question mark." }),
    mc("Mali has 3 tops and 2 hats. How many different outfits can she make?", ["5", "6", "8"], 1, "Each top can go with each hat.", ["List the pairs, or multiply.", "3 × 2 = 6.", "She can make 6 outfits."]),
    num("52 − ___ = 37", 15, "52 - 37", "Count up from 37 to 52.", ["37 to 40 is 3.", "40 to 52 is 12.", "3 + 12 = 15."]),
  ],
  check: [
    num("Use jumps to work out 64 + 28.", 92, "64 + 28", "Jump 20 first, then 8.", ["64 + 20 = 84.", "84 + 8 = 92.", "64 + 28 = 92."]),
    num("Ton has 4 shirts and 3 pairs of shorts. How many different outfits can he make?", 12, "4 * 3", "Each shirt goes with each pair of shorts.", ["4 × 3 = 12.", "Ton can make 12 outfits."]),
  ],
  quest: "The Kangaroo Number Line",
  story: {
    hook: [
      { who: "Ton", text: "A kangaroo jumps along a giant number line!" },
      { who: "Mali", text: "It starts at 37 and jumps +20, then +3." },
      { who: "Dot", text: "Where does it land after one more +2?" },
    ],
    ending: [
      { who: "Mali", text: "37, then 57, then 60. One more +2 makes 62." },
      { who: "Ton", text: "Jumping to the next ten made it easy." },
      { who: "teacher", text: "You chose a good strategy and checked each jump. Well done!", mood: "excited" },
    ],
  },
  facts: ["A big red kangaroo can leap up to about 8 metres in one jump.", "On a number line, the distance between two numbers is called their difference."],
};

const hs = (pts, lab, hide = true) => hopsSvg(pts, lab, hide);
const nz = (r, lo, hi) => { let v; do v = r.int(lo, hi); while (v % 10 === 0); return v; };
const addSteps = (a, b) => { const t = b - (b % 10), o = b % 10; return [`${a} + ${t} = ${a + t}.`, `${a + t} + ${o} = ${a + b}.`, `${a} + ${b} = ${a + b}.`]; };
const subSteps = (a, b) => { const t = b - (b % 10), o = b % 10; return [`${a} − ${t} = ${a - t}.`, `${a - t} − ${o} = ${a - b}.`, `${a} − ${b} = ${a - b}.`]; };

export const r2 = [
  (r) => { const a = r.int(11, 59), t = 10 * r.int(1, 3), o = r.int(2, 9), n = nm(r); return num(`${n} jumps on the number line. What number does ${n} land on?`, a + t + o, `${a} + ${t} + ${o}`, `Add the two jumps: ${t} and ${o}.`, [`Start at ${a}. Jump +${t} to ${a + t}.`, `Jump +${o} to ${a + t + o}.`, `${n} lands on ${a + t + o}.`], { figure: hs([a, a + t, a + t + o], [`+${t}`, `+${o}`]), figureAlt: `A number line from ${a}. Jump plus ${t}, then plus ${o}. The end number is hidden.` }); },
  (r) => { const a = r.int(21, 69), b = nz(r, 12, 38); return num(`Use jumps to work out ${a} + ${b}.`, a + b, `${a} + ${b}`, "Jump the tens first, then the ones.", [`${a} + ${10 * Math.floor(b / 10)} = ${a + 10 * Math.floor(b / 10)}.`, `${a + 10 * Math.floor(b / 10)} + ${b % 10} = ${a + b}.`, `${a} + ${b} = ${a + b}.`]); },
  (r) => { const a = r.int(61, 99), t = 10 * r.int(1, 3), o = r.int(2, 9), n = nm(r); return num(`${n} jumps back on the number line. What number does ${n} land on?`, a - t - o, `${a} - ${t} - ${o}`, `Take away ${t}, then ${o}.`, [`Start at ${a}. Jump −${t} to ${a - t}.`, `Jump −${o} to ${a - t - o}.`, `${n} lands on ${a - t - o}.`], { figure: hs([a, a - t, a - t - o], [`−${t}`, `−${o}`]), figureAlt: `A number line with two jumps back from ${a}. The end number is hidden.` }); },
  (r) => { const a = r.int(61, 99), b = nz(r, 12, 38); return num(`Jump back to work out ${a} − ${b}.`, a - b, `${a} - ${b}`, "Take away the tens first, then the ones.", [`${a} − ${10 * Math.floor(b / 10)} = ${a - 10 * Math.floor(b / 10)}.`, `${a - 10 * Math.floor(b / 10)} − ${b % 10} = ${a - b}.`, `${a} − ${b} = ${a - b}.`]); },
  (r) => { const a = r.int(12, 48), c = a + r.int(11, 45); return num(`${a} + ___ = ${c}`, c - a, `${c} - ${a}`, `Count up from ${a} to ${c}.`, [`${c} − ${a} = ${c - a}.`, `Check: ${a} + ${c - a} = ${c}.`]); },
  (r) => { const c = r.int(20, 60), b = r.int(11, 35); return num(`___ − ${b} = ${c}`, c + b, `${c} + ${b}`, "Work backwards. Add.", [`${c} + ${b} = ${c + b}.`, `Check: ${c + b} − ${b} = ${c}.`]); },
  (r) => { const a = r.int(60, 99), c = r.int(20, a - 11); return num(`${a} − ___ = ${c}`, a - c, `${a} - ${c}`, `How far is it from ${c} up to ${a}?`, [`${a} − ${c} = ${a - c}.`, `Check: ${a} − ${a - c} = ${c}.`]); },
  (r) => { const tot = r.int(60, 99), p = r.int(21, tot - 15), n = nm(r); return num(`The whole bar is ${tot}. One part is ${p}. What is the other part?`, tot - p, `${tot} - ${p}`, "Take the known part from the whole.", [`${tot} − ${p} = ${tot - p}.`, `The missing part is ${tot - p}.`], { figure: modelSvg(String(tot), [{ w: p, t: String(p) }, { w: tot - p, t: "?" }]), figureAlt: `A bar model. The whole is ${tot}. One part is ${p}. The other part is a question mark.` }); },
  (r) => { const a = r.int(2, 5), b = r.int(2, 5), n = nm(r); const it = r.pick([["tops", "hats", "outfits"], ["shirts", "scarves", "outfits"], ["cones", "flavours", "ice creams"]]); return choice(r, `${n} has ${a} ${it[0]} and ${b} ${it[1]}. How many different ${it[2]} can ${n} make?`, a * b, [a + b, a * b + a, a * b - 1], "Each one can go with each of the others.", ["List the pairs, or multiply.", `${a} × ${b} = ${a * b}.`, `${n} can make ${a * b}.`]); },
];

export const r3 = [
  (r) => { const a = r.int(120, 480), b = nz(r, 21, 69); return num(`Use jumps to work out ${a} + ${b}.`, a + b, `${a} + ${b}`, "Jump the tens first, then the ones.", addSteps(a, b)); },
  (r) => { const a = r.int(301, 502), b = nz(r, 14, 48); return num(`Use jumps to work out ${a} − ${b}.`, a - b, `${a} - ${b}`, "Jump back the tens first, then the ones.", subSteps(a, b)); },
  (r) => { const b = r.int(21, 79); return num(`___ + ${b} = 100`, 100 - b, `100 - ${b}`, "How far is it from the number up to 100?", [`${b} + ${100 - b} = 100.`, `100 − ${b} = ${100 - b}.`]); },
  (r) => { const b = r.int(21, 79); return num(`100 − ___ = ${b}`, 100 - b, `100 - ${b}`, "Count up from the answer to 100.", [`100 − ${100 - b} = ${b}.`, `The missing number is ${100 - b}.`]); },
  (r) => { const [x, y] = two(r), a = r.int(51, 95), b = r.int(21, 49); return num(`${x} has ${a} stickers. ${y} has ${b}. How many more stickers does ${x} have?`, a - b, `${a} - ${b}`, "Find the difference between the two numbers.", [`${a} − ${b} = ${a - b}.`, `${x} has ${a - b} more stickers.`]); },
  (r) => { const a = r.int(20, 50), b = r.int(15, 40), c = r.int(10, 30), tot = a + b + c; return num(`The whole bar is ${tot}. The parts are ${a}, ${b} and one more part. What is the missing part?`, c, `${tot} - ${a} - ${b}`, "Take away both known parts from the whole.", [`${a} + ${b} = ${a + b}.`, `${tot} − ${a + b} = ${c}.`, `The missing part is ${c}.`], { figure: modelSvg(String(tot), [{ w: a, t: String(a) }, { w: b, t: String(b) }, { w: c, t: "?" }]), figureAlt: `A bar model. The whole is ${tot}. Three parts: ${a}, ${b} and a question mark.` }); },
  (r) => { const a = r.int(3, 5), b = r.int(3, 5), n = nm(r); return num(`${n} can choose 1 filling from ${a} fillings and 1 drink from ${b} drinks. How many different meals can ${n} choose?`, a * b, `${a} * ${b}`, "Each filling goes with each drink.", [`${a} × ${b} = ${a * b}.`, `${n} can choose ${a * b} meals.`]); },
  (r) => { const a = r.int(36, 68), t = 10 * r.int(1, 2), o = r.int(3, 8), n = nm(r); const wrong = a + t + o + 1; return word(`${n} works out ${a} + ${t + o} like this: ${a} + ${t} = ${a + t}, then ${a + t} + ${o} = ${wrong}. Which number is wrong?`, [String(wrong)], "Check each jump.", [`${a + t} + ${o} = ${a + t + o}.`, `${n} wrote ${wrong}.`, `The wrong number is ${wrong}.`]); },
  (r) => { const a = r.int(41, 88), b = r.int(12, 35); const bad = a - b + 10; return num(`Ben says ${a} − ${b} = ${bad}. Check by adding ${b} to ${bad}. What is the correct answer to ${a} − ${b}?`, a - b, `${a} - ${b}`, "Does adding the small number to his answer give back the start?", [`${bad} + ${b} = ${bad + b}, not ${a}.`, `${a} − ${b} = ${a - b}.`]); },
  (r) => { const n = r.int(21, 60), a = r.int(15, 38); return num(`${nm(r)} thinks of a number and adds ${a}. The answer is ${n + a}. What was the number?`, n, `${n}`, "Work backwards. Take away.", [`${n + a} − ${a} = ${n}.`, `The number was ${n}.`]); },
];

export const r4 = [
  (r) => { const a = r.int(26, 64), b = nz(r, 27, 38); return num(`Work out ${a} + ${b}. Show your jumps and type the answer.`, a + b, `${a} + ${b}`, "Jump to the next ten to make it easy.", addSteps(a, b)); },
  (r) => { const a = r.int(71, 98), b = nz(r, 24, 39); return num(`Work out ${a} − ${b}. Type the answer.`, a - b, `${a} - ${b}`, "Jump back in tens, then ones.", subSteps(a, b)); },
  (r) => { const a = r.int(150, 460), b = nz(r, 28, 59); return num(`Use jumps to work out ${a} + ${b}.`, a + b, `${a} + ${b}`, "Add the tens, then the ones.", addSteps(a, b)); },
  (r) => { const a = r.int(34, 68), c = a + r.int(25, 36); return num(`${a} + ___ = ${c}`, c - a, `${c} - ${a}`, "Count up or subtract.", [`${c} − ${a} = ${c - a}.`]); },
  (r) => { const c = r.int(25, 65), b = r.int(26, 38); return num(`___ − ${b} = ${c}`, c + b, `${c} + ${b}`, "Work backwards.", [`${c} + ${b} = ${c + b}.`]); },
  (r) => { const a = r.int(61, 99), c = r.int(25, 40); return num(`${a} − ___ = ${c}`, a - c, `${a} - ${c}`, "The missing number is the difference.", [`${a} − ${c} = ${a - c}.`]); },
  (r) => { const a = r.int(36, 55), b = r.int(24, 28); return ch4(r, `Which jumps show ${a} + ${b}?`, `+20, then +${b - 20}`, [`+20, then +${b}`, `+30, then +${b}`, `+${b - 20}, then +${b - 20}`], "The jumps must add up to the number being added.", [`${b} = 20 + ${b - 20}.`, `So ${a} + ${b} is +20 and then +${b - 20}.`]); },
  (r) => { const [x, y] = two(r), a = r.int(55, 90), b = r.int(18, 35), c = r.int(10, 20); return num(`${x} has ${a} stickers. ${x} gives ${b} to ${y} and ${c} to a friend. How many stickers does ${x} have left?`, a - b - c, `${a} - ${b} - ${c}`, "Take away the two gifts one at a time.", [`${a} − ${b} = ${a - b}.`, `${a - b} − ${c} = ${a - b - c}.`, `${x} has ${a - b - c} stickers left.`]); },
  (r) => { const a = r.int(30, 60), b = r.int(15, 35), c = r.int(10, 25); return num(`The bar model shows the whole ${a + b + c}. Two parts are ${a} and ${b}. What is the third part?`, c, `${a + b + c} - ${a} - ${b}`, "Take both known parts away from the whole.", [`${a} + ${b} = ${a + b}.`, `${a + b + c} − ${a + b} = ${c}.`], { figure: modelSvg(String(a + b + c), [{ w: a, t: String(a) }, { w: b, t: String(b) }, { w: c, t: "?" }]), figureAlt: `A bar model. The whole is ${a + b + c}. Parts: ${a}, ${b} and a question mark.` }); },
  (r) => { const a = r.int(3, 6), b = r.int(3, 6), c = r.int(2, 3); return num(`A café has ${a} kinds of bread and ${b} fillings. How many different sandwiches can you make with one bread and one filling?`, a * b, `${a} * ${b}`, "Pair each bread with each filling.", [`${a} × ${b} = ${a * b}.`, `You can make ${a * b} sandwiches.`]); },
  (r) => { const a = r.int(3, 6), b = r.int(3, 6), who = nm(r); return ch4(r, `${who} has ${a} shirts and ${b} skirts. ${who} says: "I can make ${a + b} outfits." What is the mistake?`, `${who} added. Each shirt goes with every skirt, so multiply.`, [`${who} should subtract ${b} from ${a}.`, `${who} counted correctly.`, `${who} should multiply ${a} × ${a}.`], "Think about pairs.", [`Each shirt can go with every skirt.`, `${a} × ${b} = ${a * b}, not ${a + b}.`, `The mistake is adding instead of multiplying.`]); },
  (r) => { const a = r.int(5, 9), b = r.int(34, 58); return num(`${nm(r)} reads ${a} pages each day for 4 days and then reads ${b} more pages. How many pages is that altogether?`, a * 4 + b, `4 * ${a} + ${b}`, "Find the pages for the 4 days first.", [`4 × ${a} = ${4 * a}.`, `${4 * a} + ${b} = ${4 * a + b}.`]); },
  (r) => { const a = 5 * r.int(20, 180); const t = a + 15; return word(`Count on in 5s from ${a}. Is the 3rd number you say odd or even?`, [t % 2 ? "odd" : "even"], "Add 5 three times.", [`${a} + 5 = ${a + 5}, then ${a + 10}, then ${a + 15}.`, `${t} ends in ${t % 10}, so it is ${t % 2 ? "odd" : "even"}.`]); },
  (r) => { const a = r.pick([3, 4, 8]), b = r.int(5, 9), c = r.int(10, 50); return num(`${nm(r)} has ${a} bags with ${b} beads in each bag, and ${c} loose beads. How many beads are there altogether?`, a * b + c, `${a} * ${b} + ${c}`, "Find the beads in the bags first.", [`${a} × ${b} = ${a * b}.`, `${a * b} + ${c} = ${a * b + c}.`]); },
  (r) => { const h = r.int(2, 8), t = r.int(1, 9), o = r.int(1, 9), k = r.int(21, 49); return num(`Write ${h} hundreds, ${t} ${t === 1 ? "ten" : "tens"} and ${o} ${o === 1 ? "one" : "ones"} as a number. Then add ${k}. What is the answer?`, 100 * h + 10 * t + o + k, `${100 * h + 10 * t + o} + ${k}`, "Make the number first.", [`${h} hundreds, ${t} ${t === 1 ? "ten" : "tens"} and ${o} ${o === 1 ? "one" : "ones"} = ${100 * h + 10 * t + o}.`, `${100 * h + 10 * t + o} + ${k} = ${100 * h + 10 * t + o + k}.`]); },
  (r) => { const h = r.int(1, 11), m = 5 * r.int(1, 11); const mm = String(m).padStart(2, "0"); return num(`The clock shows ${h}:${mm}. How many minutes is it until ${h + 1}:00?`, 60 - m, `60 - ${m}`, `Jump from ${m} minutes up to 60 minutes.`, [`The next hour is at 60 minutes.`, `60 − ${m} = ${60 - m}.`, `It is ${60 - m} minutes until ${h + 1}:00.`]); },
];
