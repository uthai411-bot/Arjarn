// t17: multiplying and dividing decimals (by whole numbers and by decimals)
import { num, word, choice, mc, ch4, nm, two, tbl, sep, dec, nz, R } from "./g5-math-new-lib.mjs";

export const topic = {
  title: "Multiplying and dividing decimals",
  goals: [
    "Multiply a decimal by a whole number or by another decimal, and place the decimal point correctly",
    "Divide a decimal by a whole number, and divide by a decimal by scaling both numbers",
    "Estimate first to check that an answer is sensible",
    "Solve money and measures problems with decimal multiplication and division",
  ],
  standard: "CCSS 5.NBT.7 (multiply and divide decimals to hundredths using place value and the relationship between the operations); NC Y6 Maths: multiply one-digit numbers with up to two decimal places by whole numbers; identify the value of each digit in numbers given to three decimal places and solve division problems with decimals",
  lesson: [
    { type: "text", text: "To multiply decimals, first forget the decimal points and multiply the digits as if they were whole numbers. Then put the decimal point back: count the decimal places in BOTH numbers, add them up, and give the answer that many decimal places. Why does this work? 0.3 × 0.4 means 3 tenths × 4 tenths. 3 × 4 = 12, and a tenth of a tenth is a hundredth, so the answer is 12 hundredths, which is 0.12." },
    { type: "example", title: "Work out 0.3 × 0.4", steps: ["Ignore the points: 3 × 4 = 12.", "0.3 has 1 decimal place and 0.4 has 1 decimal place. 1 + 1 = 2 places.", "Give 12 two decimal places: 0.12.", "Check by estimating: a bit less than half of a bit less than half... 0.3 × 0.4 should be small, and 0.12 is small."] },
    { type: "example", title: "Work out 2.4 × 0.6", steps: ["Ignore the points: 24 × 6 = 144.", "Count the decimal places: 1 in 2.4 and 1 in 0.6, so 2 altogether.", "Put the point so 144 has 2 decimal places: 1.44.", "Estimate: 2.4 is about 2.5, and 2.5 × 0.6 = 1.5. The answer 1.44 is close, so it is sensible."] },
    { type: "example", title: "Work out 1.5 × 2.4", steps: ["Ignore the points: 15 × 24. 15 × 20 = 300 and 15 × 4 = 60, so 15 × 24 = 360.", "There are 1 + 1 = 2 decimal places, so 360 becomes 3.60.", "3.60 is the same as 3.6.", "Estimate: 1.5 × 2 = 3, and 3.6 is close to it."] },
    { type: "tip", text: "Common mistakes. (1) Thinking multiplying always makes a number bigger. If you multiply by a number less than 1, the answer is smaller: 8 × 0.5 = 4. (2) Lining the numbers up like an addition. For multiplication you do NOT line up the points. (3) Counting the decimal places in only one of the numbers. (4) Forgetting that a zero at the end can be dropped: 3.60 = 3.6." },
    { type: "text", text: "Dividing a decimal by a whole number is like short division, with the decimal point carried straight up into the answer. It also helps to use place value. 7.2 ÷ 4 means 72 tenths shared into 4 groups. 72 ÷ 4 = 18, so the answer is 18 tenths, which is 1.8. In the same way 0.84 ÷ 6 is 84 hundredths ÷ 6 = 14 hundredths = 0.14." },
    { type: "example", title: "Work out 7.2 ÷ 4 and 0.84 ÷ 6", steps: ["7.2 is 72 tenths. 72 ÷ 4 = 18, so the answer is 18 tenths = 1.8.", "Check: 1.8 × 4 = 7.2.", "0.84 is 84 hundredths. 84 ÷ 6 = 14, so the answer is 14 hundredths = 0.14.", "Check: 0.14 × 6 = 0.84."] },
    { type: "text", text: "To divide by a decimal, change the problem so you divide by a whole number. If you multiply BOTH numbers by 10 (or by 100), the answer stays the same, because the question 'how many times does one number fit into the other?' does not change when both are scaled equally. So 6 ÷ 0.5 becomes 60 ÷ 5 = 12. That makes sense: there are 12 halves in 6." },
    { type: "example", title: "Work out 4.8 ÷ 0.2 and 1.44 ÷ 0.12", steps: ["4.8 ÷ 0.2: multiply both by 10 to get 48 ÷ 2 = 24.", "1.44 ÷ 0.12: multiply both by 100 to get 144 ÷ 12 = 12.", "Check by multiplying: 0.2 × 24 = 4.8 and 0.12 × 12 = 1.44.", "So 4.8 ÷ 0.2 = 24 and 1.44 ÷ 0.12 = 12."] },
    { type: "terms", terms: [{ term: "product", meaning: "The answer to a multiplication." }, { term: "quotient", meaning: "The answer to a division." }, { term: "divisor", meaning: "The number you divide by. In 6 ÷ 0.5 the divisor is 0.5." }, { term: "scaling", meaning: "Multiplying both numbers of a division by the same number, such as 10 or 100, so the answer stays the same." }] },
    { type: "example", title: "Rice costs ฿18.50 for each kilogram. How much do 3.5 kg cost? And how many 0.75 m pieces can be cut from a 4.5 m ribbon?", steps: ["Cost: 18.5 × 3.5. Ignore the points: 185 × 35 = 5,550 + 925 = 6,475. There are 2 decimal places, so the cost is ฿64.75.", "Estimate: 20 × 3.5 = 70, so 64.75 is sensible.", "Pieces: 4.5 ÷ 0.75. Multiply both by 100: 450 ÷ 75 = 6.", "6 pieces can be cut. Check: 6 × 0.75 = 4.5."] },
    { type: "text", text: "Go further: multiplying and dividing by 0.1 and 0.01 follow a pattern you already know. Multiplying by 0.1 is the same as dividing by 10, and dividing by 0.1 is the same as multiplying by 10. So 35 × 0.1 = 3.5 and 35 ÷ 0.1 = 350. Always estimate first, then check your final answer by doing the inverse operation." },
    { type: "think", text: "Why is 6 ÷ 0.5 bigger than 6, when dividing usually makes things smaller? Think about how many halves fit into 6." },
  ],
  practice: [
    num("0.3 × 0.4 = ___", 0.12, "0.3 * 0.4", "3 × 4 = 12, then count the decimal places.", ["3 × 4 = 12.", "There are 1 + 1 = 2 decimal places.", "0.3 × 0.4 = 0.12."]),
    mc("Which is the best estimate for 3.9 × 2.1?", ["8", "6", "80", "4"], 0, "Round each number to the nearest whole number.", ["3.9 is about 4 and 2.1 is about 2.", "4 × 2 = 8.", "The best estimate is 8."]),
    num("3.6 × 4 = ___", 14.4, "3.6 * 4", "36 × 4 = 144, then 1 decimal place.", ["36 × 4 = 144.", "One decimal place: 14.4.", "3.6 × 4 = 14.4."]),
    num("2.4 × 0.6 = ___", 1.44, "2.4 * 0.6", "24 × 6 = 144, then 2 decimal places.", ["24 × 6 = 144.", "1 + 1 = 2 decimal places.", "2.4 × 0.6 = 1.44."]),
    num("1.5 × 2.4 = ___", 3.6, "1.5 * 2.4", "15 × 24 = 360.", ["15 × 24 = 360.", "2 decimal places: 3.60.", "1.5 × 2.4 = 3.6."]),
    num("A 1.25 m ribbon costs ฿8 for each metre. How much does it cost, in baht?", 10, "1.25 * 8", "Multiply 1.25 by 8.", ["125 × 8 = 1,000.", "2 decimal places: 10.00.", "It costs ฿10."], { unit: "baht" }),
    num("7.2 ÷ 4 = ___", 1.8, "7.2 / 4", "72 tenths ÷ 4.", ["72 tenths ÷ 4 = 18 tenths.", "7.2 ÷ 4 = 1.8."]),
    num("0.84 ÷ 6 = ___", 0.14, "0.84 / 6", "84 hundredths ÷ 6.", ["84 hundredths ÷ 6 = 14 hundredths.", "0.84 ÷ 6 = 0.14."]),
    num("9.36 ÷ 4 = ___", 2.34, "9.36 / 4", "Divide like short division and keep the point in line.", ["936 hundredths ÷ 4 = 234 hundredths.", "9.36 ÷ 4 = 2.34."]),
    num("6 ÷ 0.5 = ___", 12, "6 / 0.5", "How many halves are in 6? Or multiply both numbers by 10.", ["Multiply both numbers by 10: 60 ÷ 5.", "60 ÷ 5 = 12.", "6 ÷ 0.5 = 12."]),
    num("4.8 ÷ 0.2 = ___", 24, "4.8 / 0.2", "Multiply both numbers by 10.", ["48 ÷ 2 = 24.", "4.8 ÷ 0.2 = 24."]),
    num("1.44 ÷ 0.12 = ___", 12, "1.44 / 0.12", "Multiply both numbers by 100.", ["144 ÷ 12 = 12.", "1.44 ÷ 0.12 = 12."]),
    num("Rice costs ฿18.50 for each kilogram. How much do 3.5 kg cost, in baht?", 64.75, "18.5 * 3.5", "185 × 35, then 2 decimal places.", ["185 × 35 = 6,475.", "2 decimal places: 64.75.", "3.5 kg cost ฿64.75."], { unit: "baht" }),
    num("A 4.5 m ribbon is cut into pieces that are each 0.75 m long. How many pieces can be cut?", 6, "4.5 / 0.75", "Multiply both numbers by 100.", ["450 ÷ 75 = 6.", "6 pieces can be cut. Check: 6 × 0.75 = 4.5."]),
  ],
  check: [
    num("0.7 × 0.9 = ___", 0.63, "0.7 * 0.9", "7 × 9 = 63, then 2 decimal places.", ["7 × 9 = 63.", "2 decimal places: 0.63.", "0.7 × 0.9 = 0.63."]),
    num("5.6 ÷ 0.4 = ___", 14, "5.6 / 0.4", "Multiply both numbers by 10.", ["56 ÷ 4 = 14.", "5.6 ÷ 0.4 = 14."]),
  ],
  quest: "The Shrinking Machine Shop",
  story: {
    hook: [
      { who: "Bit", text: "I multiplied 8 by 0.5 to make my robot bigger. It got smaller!", mood: "sad" },
      { who: "Krit", text: "And when I divided 6 by 0.5, the answer was bigger than 6.", mood: "curious" },
      { who: "Fah", text: "Multiplying is not always growing, and dividing is not always shrinking. But why?", mood: "suspense" },
    ],
    ending: [
      { who: "Fah", text: "Half of 8 is 4, so 8 × 0.5 is smaller than 8.", mood: "calm" },
      { who: "Krit", text: "And there are 12 halves in 6, so 6 ÷ 0.5 = 12.", mood: "excited" },
      { who: "Bit", text: "I will use the estimate trick before pressing buttons.", mood: "calm" },
      { who: "teacher", text: "You asked 'what does this mean?' before calculating. That is how mathematicians think.", mood: "excited" },
    ],
  },
  facts: ["Decimals let shopkeepers charge fair prices per kilogram. In 1795 France chose the kilogram as its unit of mass, and today almost every country uses the metric system.", "A calculator rounds long decimals, but 0.1 + 0.2 is stored in many computers as 0.30000000000000004 because computers use base 2, not base 10."],
};

const names = ["Mali", "Ton", "Fah", "Krit", "Nok", "Pim", "Ben", "Mia"];
const foods = [["rice", "kg"], ["mangoes", "kg"], ["fish", "kg"], ["sugar", "kg"], ["ribbon", "m"], ["cloth", "m"]];
const hund = (r, lo, hi) => { let v; do v = r.int(lo, hi); while (v % 10 === 0); return v; };
const d = (v, p) => dec(v, p);

export const r2 = [
  (r) => { const a = r.int(2, 9), b = r.int(2, 9); return num(`${d(a, 1)} × ${d(b, 1)} = ___`, d(a * b, 2), `${d(a, 1)} * ${d(b, 1)}`, "Multiply the digits, then count the decimal places.", [`${a} × ${b} = ${a * b}.`, `1 + 1 = 2 decimal places: ${d(a * b, 2)}.`]); },
  (r) => { const a = nz(r, 12, 99), b = r.int(2, 9); return num(`${d(a, 1)} × ${b} = ___`, d(a * b, 1), `${d(a, 1)} * ${b}`, "Ignore the point, multiply, then put it back.", [`${a} × ${b} = ${a * b}.`, `One decimal place: ${d(a * b, 1)}.`]); },
  (r) => { const a = nz(r, 12, 99), b = r.int(2, 9); return num(`${d(a, 2)} × ${b} = ___`, d(a * b, 2), `${d(a, 2)} * ${b}`, "Multiply the digits first.", [`${a} × ${b} = ${a * b}.`, `Two decimal places: ${d(a * b, 2)}.`]); },
  (r) => { const a = nz(r, 12, 59), b = r.int(2, 9); return num(`${d(a, 1)} × 0.${b} = ___`, d(a * b, 2), `${d(a, 1)} * 0.${b}`, "Count 1 + 1 decimal places.", [`${a} × ${b} = ${a * b}.`, `2 decimal places: ${d(a * b, 2)}.`]); },
  (r) => { const q = nz(r, 12, 99), v = r.int(2, 9); return num(`${d(q * v, 1)} ÷ ${v} = ___`, d(q, 1), `${d(q * v, 1)} / ${v}`, "Use tenths: divide the tenths by the whole number.", [`${q * v} tenths ÷ ${v} = ${q} tenths.`, `${d(q * v, 1)} ÷ ${v} = ${d(q, 1)}.`]); },
  (r) => { const q = hund(r, 101, 399), v = r.int(2, 5); return num(`${d(q * v, 2)} ÷ ${v} = ___`, d(q, 2), `${d(q * v, 2)} / ${v}`, "Use hundredths.", [`${q * v} hundredths ÷ ${v} = ${q} hundredths.`, `${d(q * v, 2)} ÷ ${v} = ${d(q, 2)}.`]); },
  (r) => { const q = r.int(3, 30), t = r.pick([2, 4, 5, 8]); return num(`${d(q * t, 1)} ÷ 0.${t} = ___`, q, `${R(q * t / 10)} / 0.${t}`, "Multiply both numbers by 10 first.", [`Multiply both by 10: ${q * t} ÷ ${t}.`, `${q * t} ÷ ${t} = ${q}.`]); },
  (r) => { const q = r.int(2, 9), t = r.pick([2, 5, 4]); return num(`${q} ÷ 0.${t} = ___`, R((q * 10) / t), `${q} / 0.${t}`, `Multiply both numbers by 10 to make ${t} the divisor.`, [`${q * 10} ÷ ${t} = ${R((q * 10) / t)}.`]); },
  (r) => { const n = r.pick(names), [f, u] = r.pick(foods), p = r.int(8, 40) * 5 + r.pick([0, 0, 5]), w = r.pick([2.5, 3.5, 1.5, 4.5]); const price = d(p * 10, 2); return num(`${f[0].toUpperCase() + f.slice(1)} costs ฿${R(p)} for each ${u}. ${n} buys ${w} ${u}. How much does ${n} pay, in baht?`, R(p * w), `${p} * ${w}`, `Multiply the price by ${w}.`, [`${p} × ${w} = ${R(p * w)}.`], { unit: "baht" }); },
  (r) => { const a = r.int(2, 9), b = r.int(2, 9); return num(`0.${a} × ___ = ${d(a * b, 2)}`, d(b, 1), `${d(b, 1)}`, "What times 0.a gives the product? Think of the digits.", [`${a} × ${b} = ${a * b}, and 1 + 1 = 2 places, so the missing number is 0.${b}.`]); },
];

export const r3 = [
  (r) => { const a = nz(r, 12, 99), b = r.int(12, 59); if (b % 10 === 0) return null; return num(`${d(a, 1)} × ${d(b, 1)} = ___`, d(a * b, 2), `${d(a, 1)} * ${d(b, 1)}`, "Multiply the digits as whole numbers.", [`${a} × ${b} = ${a * b}.`, `1 + 1 = 2 decimal places: ${d(a * b, 2)}.`]); },
  (r) => { const a = hund(r, 101, 499), b = r.int(2, 9); return num(`${d(a, 2)} × 0.${b} = ___`, d(a * b, 3), `${d(a, 2)} * 0.${b}`, "2 + 1 = 3 decimal places.", [`${a} × ${b} = ${a * b}.`, `Three decimal places: ${d(a * b, 3)}.`]); },
  (r) => { const q = hund(r, 101, 999), v = r.int(3, 9); return num(`${d(q * v, 2)} ÷ ${v} = ___`, d(q, 2), `${R((q * v) / 100)} / ${v}`, "Divide the hundredths.", [`${q * v} hundredths ÷ ${v} = ${q} hundredths.`, `${d(q * v, 2)} ÷ ${v} = ${d(q, 2)}.`]); },
  (r) => { const q = r.int(4, 40), t = r.pick([4, 5, 6, 8, 25, 15, 12]); const dv = t < 10 ? 100 : 100; return num(`${R((q * t) / 100)} ÷ ${d(t, 2)} = ___`, q, `${R((q * t) / 100)} / ${t / 100}`, "Multiply both numbers by 100.", [`Multiply both by 100: ${q * t} ÷ ${t}.`, `${q * t} ÷ ${t} = ${q}.`]); },
  (r) => { const n = r.pick(names), [f, u] = r.pick(foods), p = r.int(10, 60) * 5, w = r.pick([0.25, 0.75, 1.25, 2.75, 0.5, 1.5]); return num(`${f[0].toUpperCase() + f.slice(1)} costs ฿${p} for each ${u}. ${n} buys ${w} ${u}. How much does ${n} pay, in baht?`, R(p * w), `${p} * ${w}`, `Multiply the price by ${w}.`, [`${p} × ${w} = ${R(p * w)}.`], { unit: "baht" }); },
  (r) => { const len = r.pick([3.6, 4.5, 6, 7.2, 9]), pc = r.pick([0.3, 0.6, 0.9, 1.5, 0.45]); const ans = R(len / pc); if (!Number.isInteger(ans)) return null; return num(`A ribbon is ${len} m long. It is cut into pieces that are each ${pc} m long. How many pieces are there?`, ans, `${len} / ${pc}`, "Divide the whole length by the length of one piece.", [`${len} ÷ ${pc} = ${ans}.`, `There are ${ans} pieces.`]); },
  (r) => { const [x] = two(r), a = r.int(2, 9), b = r.int(2, 9); return num(`${x} says 0.${a} × 0.${b} = ${d(a * b, 1)}. Type the correct answer.`, d(a * b, 2), `0.${a} * 0.${b}`, "Count the decimal places in both numbers.", [`${a} × ${b} = ${a * b}.`, `1 + 1 = 2 decimal places: ${d(a * b, 2)}.`]); },
  (r) => { const a = r.int(2, 9), b = r.pick([2, 4, 5, 8]); const x = d(a * 10, 1), y = `0.${b}`; const mul = R(a * 10 * b / 100), div = R(a * 10 / b); return choice(r, `Which is bigger: ${x} × ${y} or ${x} ÷ ${y}?`, `${x} ÷ ${y}`, [`${x} × ${y}`, "They are the same", "You cannot tell"], "Estimate each one. Dividing by a number less than 1 makes the answer bigger.", [`${x} × ${y} = ${mul}, which is less than ${x}.`, `${x} ÷ ${y} = ${div}, which is more than ${x}.`, `So ${x} ÷ ${y} is bigger.`]); },
  (r) => { const n = r.pick(names), p = r.int(4, 20) * 5, w = r.pick([0.5, 1.5, 2.5]), pay = 500; const cost = R(p * w); return num(`${n} buys ${w} kg of fish at ฿${p} per kg and pays with ฿${pay}. How much change does ${n} get, in baht?`, R(pay - cost), `${pay} - ${p} * ${w}`, "Find the cost first, then take it from the money paid.", [`${p} × ${w} = ${cost}.`, `${pay} − ${cost} = ${R(pay - cost)}.`], { unit: "baht" }); },
  (r) => { const a = hund(r, 11, 99), v = r.int(2, 5); const total = a * v; return num(`${v} equal bottles hold ${d(total, 2)} litres altogether. How many litres does one bottle hold?`, d(a, 2), `${total / 100} / ${v}`, "Divide the total by the number of bottles.", [`${d(total, 2)} ÷ ${v} = ${d(a, 2)}.`], { unit: "litres" }); },
];

const mixed = [
  (r) => { const l = r.int(11, 49), w = r.int(2, 9); return num(`A rectangle is ${d(l, 1)} cm long and ${w} cm wide. What is its area, in square centimetres?`, d(l * w, 1), `${l / 10} * ${w}`, "Area is length × width.", [`${d(l, 1)} × ${w} = ${d(l * w, 1)}.`], { unit: "cm²" }); },
  (r) => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 5); return num(`Work out ${a} + ${b} × ${c}².`, a + b * c * c, `${a} + ${b} * ${c} ** 2`, "Powers first, then multiply, then add.", [`${c}² = ${c * c}.`, `${b} × ${c * c} = ${b * c * c}.`, `${a} + ${b * c * c} = ${a + b * c * c}.`]); },
  (r) => { const p = r.pick([10, 20, 25, 50]), a = r.int(2, 9) * 40; return num(`A shirt costs ฿${a}. It is ${p}% off. What is the discount, in baht?`, (p * a) / 100, `${p} * ${a} / 100`, "Find the percentage of the price.", [`${p}% of ${a} = ${(p * a) / 100}.`], { unit: "baht" }); },
];

export const r4 = [
  (r) => { const a = nz(r, 12, 99), b = r.int(12, 59); if (b % 10 === 0) return null; return num(`${d(a, 1)} × ${d(b, 1)} = ___`, d(a * b, 2), `${d(a, 1)} * ${d(b, 1)}`, "Multiply the digits, then count the decimal places.", [`${a} × ${b} = ${a * b}.`, `2 decimal places: ${d(a * b, 2)}.`]); },
  (r) => { const a = hund(r, 101, 499), b = r.int(2, 9); return num(`${d(a, 2)} × ${b} = ___`, d(a * b, 2), `${d(a, 2)} * ${b}`, "Multiply the digits first.", [`${a} × ${b} = ${a * b}.`, `Two decimal places: ${d(a * b, 2)}.`]); },
  (r) => { const q = hund(r, 101, 999), v = r.int(3, 9); return num(`${d(q * v, 2)} ÷ ${v} = ___`, d(q, 2), `${R((q * v) / 100)} / ${v}`, "Divide the hundredths.", [`${d(q * v, 2)} ÷ ${v} = ${d(q, 2)}.`]); },
  (r) => { const q = r.int(4, 50), t = r.pick([2, 4, 5, 6, 8]); return num(`${R((q * t) / 100)} ÷ 0.0${t} = ___`, q, `${R((q * t) / 100)} / 0.0${t}`, "Multiply both numbers by 100.", [`Multiply both by 100: ${q * t} ÷ ${t} = ${q}.`]); },
  (r) => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9); return ch4(r, `Which calculation gives the same answer as 0.${a} × 0.${b}?`, `${a * b} ÷ 100`, [`${a * b} ÷ 10`, `${a * b} × 10`, `${a + b} ÷ 100`], "Count the decimal places.", [`${a} × ${b} = ${a * b} and there are 2 decimal places.`, `So 0.${a} × 0.${b} = ${a * b} ÷ 100.`]); },
  (r) => { const n = r.pick(names), rows = [["Mangoes", r.int(3, 8) * 5 + 5], ["Rice", r.int(2, 5) * 5 + 3], ["Fish", r.int(5, 9) * 10]]; const w = [r.pick([1.5, 2.5, 0.5]), r.pick([2, 3, 4]), r.pick([0.5, 1.5, 2.5])]; const tot = rows.reduce((s, x, i) => s + x[1] * w[i], 0); return num(`${n} buys the amounts in the table. How much does ${n} pay in all, in baht?`, R(tot), rows.map((x, i) => `${x[1]} * ${w[i]}`).join(" + "), "Find the cost of each item, then add.", [...rows.map((x, i) => `${x[0]}: ${x[1]} × ${w[i]} = ${R(x[1] * w[i])}.`), `Total: ${R(tot)}.`], { unit: "baht", table: { header: ["Item", "Price per kg (baht)", "Amount (kg)"], rows: rows.map((x, i) => [x[0], String(x[1]), String(w[i])]) } }); },
  (r) => { const a = nz(r, 11, 99), b = r.int(3, 9); const [x] = two(r); return num(`${x} works out ${d(a, 1)} × ${b} and gets ${d(a * b, 2)}. Type the correct answer.`, d(a * b, 1), `${a / 10} * ${b}`, "Estimate first: is the answer about the right size?", [`${a} × ${b} = ${a * b}, and there is 1 decimal place.`, `The correct answer is ${d(a * b, 1)}.`]); },
  (r) => { const q = r.int(4, 24), t = r.pick([2, 4, 5]); const cap = R((q * t) / 10); return num(`A jug holds ${cap} litres of juice. Each cup holds 0.${t} litres. How many cups can be filled?`, q, `${cap} / 0.${t}`, "How many times does one cup fit into the jug?", [`Multiply both numbers by 10: ${q * t} ÷ ${t} = ${q}.`, `${q} cups can be filled.`]); },
  (r) => { const a = hund(r, 101, 499), b = r.int(2, 9); const t = a * b; return num(`Work out (${d(t, 2)} + ${d(t, 2)}) ÷ ${b * 2}.`, d(a, 2), `(${t / 100} + ${t / 100}) / ${b * 2}`, "Add inside the brackets first.", [`${d(t, 2)} + ${d(t, 2)} = ${d(2 * t, 2)}.`, `${d(2 * t, 2)} ÷ ${b * 2} = ${d(a, 2)}.`]); },
  mixed[0], mixed[1], mixed[2],
  (r) => { const a = r.int(11, 49), c = r.int(2, 5), b = c + r.int(1, 4); return num(`Work out ${d(a, 1)} × ${b} − ${d(a, 1)} × ${c}.`, d(a * (b - c), 1), `${a / 10} * ${b} - ${a / 10} * ${c}`, "Work out each product, or take the difference of the multipliers first.", [`${d(a, 1)} × ${b} = ${d(a * b, 1)} and ${d(a, 1)} × ${c} = ${d(a * c, 1)}.`, `${d(a * b, 1)} − ${d(a * c, 1)} = ${d(a * (b - c), 1)}.`].filter(Boolean)); },
];
