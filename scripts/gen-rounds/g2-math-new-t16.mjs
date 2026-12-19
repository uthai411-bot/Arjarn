// t16: Fast 3, 4 and 8 times tables (fluency, tricks, fact families, missing numbers)
import { num, word, choice, mc, ch4, nm, two } from "./g2-math-new-lib.mjs";

export const topic = {
  title: "Fast 3, 4 and 8 times tables",
  goals: ["Recall the 3, 4 and 8 times tables and their division facts quickly", "Use doubling to work out a fact you forget", "Use a fact family to find a missing number", "Solve short word problems with these tables"],
  standard: "NC Y3 Maths: recall and use multiplication and division facts for the 3, 4 and 8 multiplication tables; CCSS 3.OA.7 fluency (a start in Grade 2)",
  lesson: [
    { type: "text", text: "You know the 3, 4 and 8 times tables. Now make them fast. Fast facts help with all your maths." },
    { type: "text", text: "Good mathematicians use tricks. If you forget a fact, use a trick to find it." },
    { type: "table", table: { header: ["Table", "Trick", "Example"], rows: [["× 4", "Double, then double again", "4 × 6: 6, 12, 24"], ["× 8", "Double three times", "8 × 6: 6, 12, 24, 48"], ["× 3", "Double, then add one more", "3 × 7: 14 + 7 = 21"]], caption: "Three tricks" } },
    { type: "example", title: "Use a trick for 4 × 7", steps: ["Double 7 to get 14.", "Double 14 to get 28.", "4 × 7 = 28."] },
    { type: "example", title: "Use a trick for 8 × 6", steps: ["Double 6 to get 12.", "Double 12 to get 24.", "Double 24 to get 48.", "8 × 6 = 48."] },
    { type: "example", title: "Use a trick for 3 × 8", steps: ["Two 8s make 16.", "Add one more 8: 16 + 8 = 24.", "3 × 8 = 24."] },
    { type: "terms", terms: [{ term: "product", meaning: "The answer to a multiplication. The product of 3 and 8 is 24." }, { term: "fact family", meaning: "Four facts that use the same three numbers, like 3 × 4 = 12, 4 × 3 = 12, 12 ÷ 3 = 4 and 12 ÷ 4 = 3." }, { term: "missing number", meaning: "A blank in a sum that you must find, like ___ × 4 = 36." }] },
    { type: "text", text: "Multiplying works both ways. 3 × 8 is the same as 8 × 3. So you only have to learn half of the facts." },
    { type: "example", title: "Find the missing number: ___ × 4 = 36", steps: ["Think: what number times 4 makes 36?", "Use the fact family. 36 ÷ 4 = 9.", "9 × 4 = 36, so the missing number is 9."] },
    { type: "example", title: "Divide by thinking of a table: 56 ÷ 8", steps: ["Think: 8 times what number makes 56?", "8 × 7 = 56.", "So 56 ÷ 8 = 7."] },
    { type: "tip", text: "Common mistake: 7 × 8. Many children say 54. Check with a trick: 4 × 7 = 28, and double 28 is 56. So 7 × 8 = 56." },
    { type: "text", text: "Practise a little every day. Try to answer each fact in about 6 seconds, without counting on your fingers. Tricks are for when you forget." },
    { type: "think", text: "Why is 8 × 5 the same as 4 × 10? Try doubling and halving." },
  ],
  practice: [
    num("4 × 6 = ___", 24, "4 * 6", "Double 6, then double again.", ["Double 6 is 12.", "Double 12 is 24.", "4 × 6 = 24."]),
    num("3 × 9 = ___", 27, "3 * 9", "Two 9s plus one more 9.", ["2 × 9 = 18.", "18 + 9 = 27.", "3 × 9 = 27."]),
    num("8 × 7 = ___", 56, "8 * 7", "Do 4 × 7 first, then double it.", ["4 × 7 = 28.", "Double 28 is 56.", "8 × 7 = 56."]),
    num("27 ÷ 3 = ___", 9, "27 // 3", "Think: 3 times what number makes 27?", ["3 × 9 = 27.", "So 27 ÷ 3 = 9."]),
    num("32 ÷ 4 = ___", 8, "32 // 4", "Think: 4 times what number makes 32?", ["4 × 8 = 32.", "So 32 ÷ 4 = 8."]),
    num("___ × 4 = 36", 9, "36 // 4", "Use the fact family. Divide 36 by 4.", ["36 ÷ 4 = 9.", "So 9 × 4 = 36.", "The missing number is 9."]),
    mc("How can you work out 4 × 8 by doubling?", ["Double 8, then double again", "Double 8 once", "Add 8 and 4"], 0, "4 is double double 1.", ["4 × 8 means four 8s.", "Double 8 is 16. Double 16 is 32.", "Double 8, then double again."]),
    num("56 ÷ 8 = ___", 7, "56 // 8", "Think: 8 times what number makes 56?", ["8 × 7 = 56.", "So 56 ÷ 8 = 7."]),
  ],
  check: [
    num("6 × 8 = ___", 48, "6 * 8", "Use 6 × 4, then double.", ["6 × 4 = 24.", "Double 24 is 48.", "6 × 8 = 48."]),
    num("___ × 4 = 44", 11, "44 // 4", "Use the fact family. Divide 44 by 4.", ["44 ÷ 4 = 11.", "So 11 × 4 = 44.", "The missing number is 11."]),
  ],
  quest: "The Octopus Café",
  story: {
    hook: [
      { who: "Ton", text: "The octopus café has big orders today!" },
      { who: "Mali", text: "Each octopus needs 8 cups. We have 7 octopuses." },
      { who: "Dot", text: "I forgot 8 × 7! Can a trick help?" },
    ],
    ending: [
      { who: "Mali", text: "4 × 7 is 28. Double it!" },
      { who: "Ton", text: "56 cups! The tray is full." },
      { who: "teacher", text: "You used a trick when memory ran out. That is smart.", mood: "excited" },
    ],
  },
  facts: ["In England, children in Year 4 take a times tables check with 25 questions and 6 seconds for each one.", "An octopus has 8 arms, so 7 octopuses have 56 arms."],
};

const FAC = [3, 4, 8];
const pf = (r) => { const a = r.pick(FAC), b = r.int(2, 12); return [a, b, a * b]; };
const withUnits = [["octopus", "arms", 8], ["spider", "legs", 8], ["car", "wheels", 4], ["dog", "legs", 4], ["tricycle", "wheels", 3], ["clover", "leaves", 3]];

export const r2 = [
  (r) => { const [a, b, p] = pf(r); return num(`${a} × ${b} = ___`, p, `${a} * ${b}`, "Use a trick or count in steps.", [`${a} × ${b} = ${p}.`]); },
  (r) => { const [a, b, p] = pf(r); return num(`${b} × ${a} = ___`, p, `${b} * ${a}`, "Turn it round: the answer is the same.", [`${b} × ${a} is the same as ${a} × ${b}.`, `${a} × ${b} = ${p}.`]); },
  (r) => { const [a, b, p] = pf(r); return num(`${p} ÷ ${a} = ___`, b, `${p} // ${a}`, `Think: ${a} times what number makes ${p}?`, [`${a} × ${b} = ${p}.`, `So ${p} ÷ ${a} = ${b}.`]); },
  (r) => { const [a, b, p] = pf(r); return num(`___ × ${a} = ${p}`, b, `${p} // ${a}`, "Use the fact family and divide.", [`${p} ÷ ${a} = ${b}.`, `The missing number is ${b}.`]); },
  (r) => { const a = r.pick([4, 8]), b = r.int(3, 9); const [x, y] = [b, 2 * b]; return num(`Double ${b} to get ${y}. Double ${y} again. What is 4 × ${b}?`, 4 * b, `4 * ${b}`, "Double the answer you just found.", [`Double ${b} is ${y}.`, `Double ${y} is ${4 * b}.`, `4 × ${b} = ${4 * b}.`]); },
  (r) => { const [u, p2, n] = r.pick(withUnits); const k = r.int(3, 9); return num(`Each ${u} has ${n} ${p2}. How many ${p2} do ${k} ${u === "octopus" ? "octopuses" : u + "s"} have?`, n * k, `${n} * ${k}`, "Multiply the number of animals by the number each has.", [`${k} × ${n} = ${n * k}.`, `There are ${n * k} ${p2}.`]); },
  (r) => { const [a, b, p] = pf(r); const w = [`${p} ÷ ${a} = ${b}`]; return choice(r, `Which fact is in the same family as ${a} × ${b} = ${p}?`, `${p} ÷ ${a} = ${b}`, [`${a} + ${b} = ${a + b}`, `${p} − ${a} = ${p - a}`, `${p} ÷ ${a} = ${b + 1}`], "A fact family uses the same three numbers.", [`${a}, ${b} and ${p} make a fact family.`, `${a} × ${b} = ${p}, so ${p} ÷ ${a} = ${b}.`]); },
  (r) => { const a = r.pick(FAC), s = a * r.int(1, 4); return num(`Count in ${a}s: ${s}, ${s + a}, ${s + 2 * a}, ___`, s + 3 * a, `${s} + 3 * ${a}`, `Add ${a} each time.`, [`${s + 2 * a} + ${a} = ${s + 3 * a}.`, `The next number is ${s + 3 * a}.`]); },
];

export const r3 = [
  (r) => { const [u, v] = [r.pick([4, 8]), r.pick([3, 4])]; const a = r.int(2, 5), b = r.int(2, 5); return num(`${nm(r)} buys ${a} packs of ${u} pencils and ${b} packs of ${v} rubbers. How many things is that altogether?`, a * u + b * v, `${a} * ${u} + ${b} * ${v}`, "Find each part first, then add.", [`Pencils: ${a} × ${u} = ${a * u}.`, `Rubbers: ${b} × ${v} = ${b * v}.`, `${a * u} + ${b * v} = ${a * u + b * v}.`]); },
  (r) => { const [a, b, p] = pf(r); if (b < 6) return null; const bad = p + r.pick([-2, -1, 1, 2]); return num(`${nm(r)} says ${a} × ${b} = ${bad}. What is the correct answer?`, p, `${a} * ${b}`, "Check with a doubling trick.", [`Work out ${a} × ${b} with a trick.`, `The correct answer is ${p}.`]); },
  (r) => { const x = r.int(5, 12), y = r.int(5, 12), a = 4, b = 3; const p1 = a * x, p2 = b * y; if (p1 === p2) return null; const first = `${a} × ${x}`, second = `${b} × ${y}`; return choice(r, `Which is bigger: ${first} or ${second}?`, p1 > p2 ? first : second, [p1 > p2 ? second : first, "They are equal"], "Work out both answers.", [`${first} = ${p1}.`, `${second} = ${p2}.`, `${p1 > p2 ? first : second} is bigger.`]); },
  (r) => { const pairs = [[3, 8, 4, 6], [3, 12, 4, 9], [4, 10, 8, 5], [4, 6, 8, 3], [4, 12, 8, 6], [3, 4, 4, 3], [8, 4, 4, 8]]; const [a, b, c, d] = r.pick(pairs); return num(`${a} × ___ = ${c} × ${d}`, b, `${c} * ${d} // ${a}`, `Work out ${c} × ${d} first.`, [`${c} × ${d} = ${c * d}.`, `${a} × ${b} = ${c * d}.`, `The missing number is ${b}.`]); },
  (r) => { const a = r.pick(FAC), b = r.int(4, 12); return num(`___ ÷ ${a} = ${b}`, a * b, `${a} * ${b}`, "Do the opposite: multiply.", [`${b} × ${a} = ${a * b}.`, `The missing number is ${a * b}.`]); },
  (r) => { const b = r.int(3, 9); return num(`4 × ${b} = ${4 * b}. Use this to work out 8 × ${b}.`, 8 * b, `8 * ${b}`, "8 is double 4.", [`8 × ${b} is double 4 × ${b}.`, `Double ${4 * b} is ${8 * b}.`, `8 × ${b} = ${8 * b}.`]); },
  (r) => { const m = r.pick([[12, 16, 20, 28], [24, 32, 40, 44], [8, 12, 24, 32]]); const odd = r.pick([14, 22, 30, 34, 42, 26]); const opts = [m[0], m[1], m[2], odd]; return ch4(r, "Which number is NOT in the 4 times table?", odd, [m[0], m[1], m[2]], "Count in 4s, or divide each number by 4.", [`${m[0]}, ${m[1]} and ${m[2]} are all in the 4 times table.`, `${odd} ÷ 4 leaves a remainder.`, `${odd} is not in the 4 times table.`]) ?? null; },
  (r) => { const d = r.int(2, 6), s = r.int(2, 5); return num(`${nm(r)} has ${d} dogs (4 legs each) and ${s} spiders (8 legs each). How many legs are there?`, 4 * d + 8 * s, `4 * ${d} + 8 * ${s}`, "Find the legs of the dogs and the legs of the spiders.", [`Dogs: ${d} × 4 = ${4 * d}.`, `Spiders: ${s} × 8 = ${8 * s}.`, `${4 * d} + ${8 * s} = ${4 * d + 8 * s}.`]); },
  (r) => { const a = r.pick([3, 4, 8]), k = r.int(3, 8); return num(`${a * k} stickers are shared between ${a} children. How many stickers does each child get?`, k, `${k}`, `Think: ${a} times what number makes ${a * k}?`, [`${a * k} ÷ ${a} = ${k}.`, `Each child gets ${k} stickers.`]); },
  (r) => { const a = r.pick([4, 8]), s = a * r.int(3, 9); return num(`Count in ${a}s: ${s}, ${s + a}, ___, ${s + 3 * a}. What is the missing number?`, s + 2 * a, `${s} + 2 * ${a}`, `Add ${a} to ${s + a}.`, [`${s + a} + ${a} = ${s + 2 * a}.`, `The missing number is ${s + 2 * a}.`]); },
];

export const r4 = [
  (r) => { const [a, b, p] = pf(r); if (b < 6) return null; return num(`${a} × ${b} = ___`, p, `${a} * ${b}`, "Use a doubling trick if you need one.", [`${a} × ${b} = ${p}.`]); },
  (r) => { const [a, b, p] = pf(r); if (b < 6) return null; return num(`Work out ${p} ÷ ${a}.`, b, `${p} // ${a}`, `Think of the ${a} times table.`, [`${a} × ${b} = ${p}.`, `${p} ÷ ${a} = ${b}.`]); },
  (r) => { const a = r.pick([3, 4]), b = r.int(5, 9), c = r.int(5, 9); return num(`Work out ${a} × ${b} + ${a} × ${c}.`, a * b + a * c, `${a} * ${b} + ${a} * ${c}`, "Do each multiplication, then add.", [`${a} × ${b} = ${a * b}.`, `${a} × ${c} = ${a * c}.`, `${a * b} + ${a * c} = ${a * b + a * c}.`]); },
  (r) => { const b = r.int(5, 9); return num(`${nm(r)} knows 4 × ${b} = ${4 * b}. Use this fact to find 8 × ${b}. Show it by typing the answer.`, 8 * b, `8 * ${b}`, "Double.", [`8 is double 4.`, `Double ${4 * b} is ${8 * b}.`, `8 × ${b} = ${8 * b}.`]); },
  (r) => { const [a, b, p] = pf(r); if (b < 6) return null; const bad = p + r.pick([-4, -2, 2, 4]); return word(`Fah wrote ${a} × ${b} = ${bad}. Type the correct answer.`, [String(p)], "Check with a doubling trick.", [`Work out ${a} × ${b} again.`, `${a} × ${b} = ${p}.`]); },
  (r) => { const k = r.int(4, 9); return ch4(r, `Why is 8 × ${k} double 4 × ${k}?`, "8 is double 4, so there are twice as many", ["8 is bigger than 4, so we add them", "8 × " + k + " and 4 × " + k + " are the same", "8 is 4 more than 4"], "Think about 8 and 4.", ["8 is double 4.", `So 8 groups of ${k} is twice as many as 4 groups of ${k}.`, "That is why you double the 4 times fact."]); },
  (r) => { const a = r.pick([3, 4, 8]), k = r.int(4, 9), n = nm(r); return num(`${n} has ${a * k} beads and puts ${a} beads on each string. How many strings does ${n} make?`, k, `${k}`, "Share the beads into groups.", [`${a * k} ÷ ${a} = ${k}.`, `${n} makes ${k} strings.`]); },
  (r) => { const x = r.int(2, 6), y = r.int(2, 6), z = r.int(2, 6); const it = r.pick(["pens", "pencils", "crayons"]); return num(`${nm(r)} buys packs of ${it}, as shown in the table. How many ${it} is that in all?`, 8 * x + 4 * y + 3 * z, `8 * ${x} + 4 * ${y} + 3 * ${z}`, "Find the pens in each kind of pack, then add.", [`Red: ${x} × 8 = ${8 * x}.`, `Blue: ${y} × 4 = ${4 * y}.`, `Green: ${z} × 3 = ${3 * z}.`, `${8 * x} + ${4 * y} + ${3 * z} = ${8 * x + 4 * y + 3 * z}.`], { table: { header: ["Colour", "Packs", "Pens in each pack"], rows: [["Red", String(x), "8"], ["Blue", String(y), "4"], ["Green", String(z), "3"]] } }); },
  (r) => { const a = r.pick([4, 8]), k = r.int(4, 10); return num(`A rectangle is ${a} cm long and ${k} cm wide. What is its perimeter in cm?`, 2 * (a + k), `2 * (${a} + ${k})`, "Add all four sides.", [`${a} + ${k} + ${a} + ${k} = ${2 * (a + k)}.`, `The perimeter is ${2 * (a + k)} cm.`]); },
  (r) => { const k = r.int(5, 9); const who = nm(r); return num(`A pencil costs ฿4. ${who} buys ${k} pencils with a ฿50 note. How much change does ${who} get in baht?`, 50 - 4 * k, `50 - 4 * ${k}`, "Find the cost first, then take it from ฿50.", [`${k} × 4 = ${4 * k}.`, `50 − ${4 * k} = ${50 - 4 * k}.`, `The change is ฿${50 - 4 * k}.`]); },
  (r) => { const a = r.pick([3, 4, 8]), b = r.int(5, 9); const p = a * b; return word(`Is ${a} × ${b} odd or even? Type the word.`, [p % 2 ? "odd" : "even"], "Work out the answer first, then look at the ones digit.", [`${a} × ${b} = ${p}.`, `${p} is ${p % 2 ? "odd" : "even"}.`]); },
  (r) => { const a = r.pick([4, 8]), k = r.int(3, 6); const tot = a * k * r.int(2, 4); return num(`${fx(1, a)} of ${a * k * 1} is ${k}. What is ${fx(3, a)} of ${a * k}?`, 3 * k, `3 * ${k}`, "Find three of the equal parts.", [`${fx(1, a)} of ${a * k} is ${k}.`, `${fx(3, a)} is 3 of those parts: 3 × ${k} = ${3 * k}.`]); },
  (r) => { const base = r.int(120, 480), a = r.pick([4, 8]), k = r.int(3, 9); return num(`${nm(r)} has ${base} stickers and gets ${k} packs of ${a}. How many stickers is that altogether?`, base + a * k, `${base} + ${a} * ${k}`, "Find the new stickers first.", [`${k} × ${a} = ${a * k}.`, `${base} + ${a * k} = ${base + a * k}.`]); },
  (r) => { const [a, b, p] = pf(r); if (b < 7) return null; return ch4(r, `Which fact is NOT true?`, `${a} × ${b} = ${p + a}`, [`${a} × ${b} = ${p}`, `${b} × ${a} = ${p}`, `${p} ÷ ${a} = ${b}`], "Work out each fact.", [`${a} × ${b} = ${p}.`, `${b} × ${a} = ${p} and ${p} ÷ ${a} = ${b} are true.`, `${a} × ${b} = ${p + a} is not true.`]); },
  (r) => { const a = r.pick([3, 4, 8]); const m = a * r.int(4, 8); return ch4(r, `Which number is in the ${a} times table?`, m, [m + 1, m - 1, m + 2].map((x) => x), `Count in ${a}s.`, [`${m} ÷ ${a} = ${m / a}.`, `${m} is in the ${a} times table.`]); },
];
const fx = (n, d) => `[[${n}/${d}]]`;
