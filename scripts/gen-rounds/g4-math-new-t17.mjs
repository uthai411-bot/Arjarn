// t17: Multiplying and dividing decimals (by 10, 100, 1000 and by whole numbers)
import { num, word, choice, mc, ch4, nm, two, fx, tbl, once, dec } from "./g4-math-new-lib.mjs";

export const topic = {
  title: "Multiplying and dividing decimals",
  goals: [
    "Multiply and divide decimals by 10, 100 and 1000 by moving the digits",
    "Multiply a decimal by a whole number",
    "Divide a decimal by a whole number, and write a whole number division as a decimal",
    "Solve money and measure problems that use these skills",
  ],
  standard: "NC Y5 Maths: multiply and divide whole numbers and those involving decimals by 10, 100 and 1000; NC Y6 Maths: multiply one-digit numbers with up to two decimal places by whole numbers; CCSS 5.NBT.2 and 5.NBT.7 (decimals with whole-number multipliers and divisors)",
  lesson: [
    { type: "text", text: "Our number system is built on tens. When you multiply a number by 10, every digit moves one place to the LEFT and becomes 10 times bigger. When you divide by 10, every digit moves one place to the RIGHT and becomes 10 times smaller. The decimal point stays where it is; it is the digits that move. For 100 the digits move two places, and for 1000 they move three places." },
    {
      type: "table",
      table: tbl(["Hundreds", "Tens", "Ones", ".", "tenths", "hundredths", "thousandths"], [["", "", "3", ".", "7", "", ""], ["", "3", "7", ".", "", "", ""], ["3", "7", "0", ".", "", "", ""], ["", "", "0", ".", "3", "7", ""]], "3.7, then 3.7 × 10 = 37, 3.7 × 100 = 370, and 3.7 ÷ 10 = 0.37"),
    },
    { type: "example", title: "Work out 3.7 × 100 and 6.2 ÷ 10", steps: ["× 100: move every digit two places left. 3.7 becomes 370 (we fill the empty place with a zero).", "3.7 × 100 = 370.", "÷ 10: move every digit one place right. 6.2 becomes 0.62.", "6.2 ÷ 10 = 0.62."] },
    { type: "example", title: "Work out 45 ÷ 1000 and 0.052 × 1000", steps: ["÷ 1000: move the digits three places right. 45 = 45.0 becomes 0.045.", "45 ÷ 1000 = 0.045.", "× 1000: move the digits three places left. 0.052 becomes 52.", "0.052 × 1000 = 52."] },
    { type: "text", text: "This helps with units. There are 100 cm in 1 m, so 3.6 m = 3.6 × 100 = 360 cm. There are 1000 g in 1 kg, so 2450 g = 2450 ÷ 1000 = 2.45 kg. Multiply to go from a big unit to a small unit, and divide to go from a small unit to a big unit." },
    { type: "text", text: "To multiply a decimal by a whole number, first ignore the decimal point and multiply as if both were whole numbers. Then put the point back so the answer has the SAME number of decimal places as the decimal you started with." },
    { type: "example", title: "Work out 2.45 × 6", steps: ["Ignore the point: 245 × 6 = 1470.", "2.45 has two decimal places, so the answer has two: 14.70.", "2.45 × 6 = 14.7.", "Estimate to check: 2.45 is about 2.5, and 2.5 × 6 = 15. So 14.7 is sensible."] },
    { type: "example", title: "Work out 0.8 × 7", steps: ["Think 8 × 7 = 56.", "0.8 has one decimal place, so the answer has one: 5.6.", "0.8 × 7 = 5.6.", "Check: 8 tenths, seven times, is 56 tenths = 5.6."] },
    { type: "terms", terms: [{ term: "product", meaning: "The answer to a multiplication." }, { term: "quotient", meaning: "The answer to a division." }, { term: "place value", meaning: "The value of a digit depends on its place, such as tenths or hundreds." }, { term: "equal sharing", meaning: "Dividing an amount into groups that are the same size." }] },
    { type: "text", text: "To divide a decimal by a whole number, use short division, and bring the decimal point straight up into the answer. If the division does not come out evenly, add zeros after the last decimal digit and keep going." },
    { type: "example", title: "Work out 13.5 ÷ 5 and 3 ÷ 4", steps: ["13.5 ÷ 5: 13 ÷ 5 = 2 remainder 3. Bring the point up. 35 tenths ÷ 5 = 7 tenths.", "13.5 ÷ 5 = 2.7.", "3 ÷ 4: write 3 as 3.00. 3 ÷ 4 = 0 remainder 3, then 30 tenths ÷ 4 = 7 tenths remainder 2, then 20 hundredths ÷ 4 = 5.", "3 ÷ 4 = 0.75."] },
    { type: "example", title: "Four friends share a bill of ฿45.60 equally", steps: ["Share ฿45.60 into 4: 45.60 ÷ 4.", "45 ÷ 4 = 11 remainder 1; then 16 tenths ÷ 4 = 4 tenths; then 0 hundredths.", "45.60 ÷ 4 = 11.40.", "Each friend pays ฿11.40. Check: 4 × 11.40 = 45.60."] },
    { type: "tip", text: "Common mistakes. (1) 'Multiplying by 10 just adds a zero' is wrong for decimals: 3.5 × 10 = 35, not 3.50 or 30.5. Say 'the digits move', not 'add a zero'. (2) Moving the wrong way: dividing makes a number smaller, so 6.2 ÷ 10 is 0.62, not 62. (3) Putting the point in the wrong place after multiplying. Always estimate: 2.45 × 6 must be close to 15, so 1.47 or 147 would be wrong." },
    { type: "text", text: "Go further: you can multiply and divide in two steps. To work out 4.5 × 20, do 4.5 × 2 = 9 and then × 10 = 90. To work out 7.2 ÷ 20, do 7.2 ÷ 10 = 0.72 and then ÷ 2 = 0.36." },
    { type: "think", text: "A snail moves 0.35 m every minute. How far does it go in 10 minutes, in 100 minutes? What do you notice about the digits 3 and 5 each time?" },
  ],
  practice: [
    num("4.6 × 10 = ___", 46, "4.6 * 10", "The digits move one place to the left.", ["Each digit moves one place left.", "4.6 × 10 = 46."]),
    num("52 ÷ 10 = ___", 5.2, "52 / 10", "The digits move one place to the right.", ["Each digit moves one place right.", "52 ÷ 10 = 5.2."]),
    num("0.37 × 100 = ___", 37, "0.37 * 100", "Move the digits two places to the left.", ["0.37 becomes 37.", "0.37 × 100 = 37."]),
    num("8.5 × 1000 = ___", 8500, "8.5 * 1000", "Move the digits three places left, using zeros.", ["8.5 becomes 8500 (the digits 8 and 5 move three places left).", "8.5 × 1000 = 8500."]),
    num("640 ÷ 100 = ___", 6.4, "640 / 100", "Move the digits two places to the right.", ["640 becomes 6.40.", "640 ÷ 100 = 6.4."]),
    num("A rope is 3.6 m long. How many centimetres is that?", 360, "3.6 * 100", "There are 100 cm in 1 m. Multiply.", ["3.6 × 100 = 360.", "The rope is 360 cm long."], { unit: "cm" }),
    num("2450 g = ___ kg", 2.45, "2450 / 1000", "There are 1000 g in 1 kg. Divide.", ["2450 ÷ 1000 = 2.45.", "2450 g is 2.45 kg."], { unit: "kg" }),
    num("0.8 × 7 = ___", 5.6, "0.8 * 7", "Think 8 × 7, then fix the decimal point.", ["8 × 7 = 56.", "0.8 has one decimal place, so the answer is 5.6."]),
    num("2.45 × 6 = ___", 14.7, "2.45 * 6", "Think 245 × 6.", ["245 × 6 = 1470.", "Two decimal places: 14.70.", "2.45 × 6 = 14.7."]),
    num("7.2 ÷ 3 = ___", 2.4, "7.2 / 3", "Short division. 72 tenths ÷ 3.", ["72 tenths ÷ 3 = 24 tenths.", "7.2 ÷ 3 = 2.4."]),
    num("13.5 ÷ 5 = ___", 2.7, "13.5 / 5", "Bring the decimal point straight up.", ["13 ÷ 5 = 2 remainder 3.", "35 tenths ÷ 5 = 7 tenths.", "13.5 ÷ 5 = 2.7."]),
    num("3 ÷ 4 = ___ (as a decimal)", 0.75, "3 / 4", "Write 3 as 3.00 and divide.", ["3.00 ÷ 4: 30 tenths ÷ 4 = 7 tenths remainder 2 tenths.", "20 hundredths ÷ 4 = 5 hundredths.", "3 ÷ 4 = 0.75."]),
    num("Four friends share a bill of ฿45.60 equally. How much does each pay, in baht?", 11.4, "45.6 / 4", "Divide 45.60 by 4.", ["45.60 ÷ 4 = 11.40.", "Each friend pays ฿11.40."], { unit: "baht" }),
    mc("Which answer to 3.5 × 10 is correct?", ["3.50", "35", "30.5", "350"], 1, "The digits move one place left.", ["3.5 × 10: the 3 moves to the tens and the 5 to the ones.", "3.5 × 10 = 35."]),
  ],
  check: [
    num("0.065 × 1000 = ___", 65, "0.065 * 1000", "Move the digits three places to the left.", ["0.065 becomes 65.", "0.065 × 1000 = 65."]),
    num("Mali buys 6 pens at ฿3.75 each. How much do they cost altogether, in baht?", 22.5, "3.75 * 6", "Multiply 375 by 6, then fix the point.", ["375 × 6 = 2250.", "Two decimal places: 22.50.", "The pens cost ฿22.50."], { unit: "baht" }),
  ],
  quest: "The Giant Garden Scale",
  story: {
    hook: [
      { who: "Hoot", text: "The garden scale says one mango weighs 0.35 kg.", mood: "calm" },
      { who: "Ton", text: "The market wants 100 mangoes. Will our boat carry them?", mood: "curious" },
      { who: "Mali", text: "And 4 friends must share the prize money of ฿45.60.", mood: "curious" },
      { who: "Hoot", text: "Can you do it without a calculator?", mood: "suspense" },
    ],
    ending: [
      { who: "Mali", text: "0.35 × 100: the digits move two places. 35 kg!", mood: "excited" },
      { who: "Ton", text: "And 45.60 ÷ 4 is 11.40 baht each.", mood: "calm" },
      { who: "narrator", text: "The scale clicks. The boat sinks only a little.", mood: "calm" },
      { who: "teacher", text: "You moved the digits and checked with an estimate. Strong work!", mood: "excited" },
    ],
  },
  facts: ["A kilometre is 1000 metres and a milligram is one thousandth of a gram. 'Kilo' and 'milli' are the same powers of ten used in the metric system.", "The metric system was designed in France in the 1790s so that all conversions could be done by moving digits."],
};

const D = (n, p) => dec(n, p);
const T = (n, p) => dec(n, p, true);
const P10 = { 10: 1, 100: 2, 1000: 3 };

const mk = (r, p, big) => {
  // a decimal with p places as an integer count with no trailing zero; small = 1.01-9.99 style, big = up to 99.99 style
  let n;
  do n = r.int(p === 0 ? 11 : 10 ** p + 1, 10 ** (p + (big ? 2 : 1)) - 1);
  while (n % 10 === 0);
  return n;
};
const dig = (r, p) => mk(r, p, false);
const digB = (r, p) => mk(r, p, true);

export const r2 = [
  (r) => { const p = r.int(1, 2), n = dig(r, p); const k = r.pick([10, 100]); return num(`${D(n, p)} × ${k} = ___`, D(n * k, p), `${n / 10 ** p} * ${k}`, "The digits move to the left.", [`Multiply by ${k}: the digits move ${P10[k]} place${P10[k] > 1 ? "s" : ""} left.`, `${D(n, p)} × ${k} = ${D(n * k, p)}.`]); },
  (r) => { const n = r.int(11, 999), k = r.pick([10, 100]); if (n % 10 === 0) return null; return num(`${n} ÷ ${k} = ___`, D(n, P10[k]), `${n} / ${k}`, "The digits move to the right.", [`Divide by ${k}: the digits move ${P10[k]} place${P10[k] > 1 ? "s" : ""} right.`, `${n} ÷ ${k} = ${D(n, P10[k])}.`]); },
  (r) => { const p = r.int(1, 3), n = dig(r, p); return num(`${D(n, p)} × 1000 = ___`, D(n * 1000, p), `${n / 10 ** p} * 1000`, "Move the digits three places left.", [`The digits move three places left.`, `${D(n, p)} × 1000 = ${D(n * 1000, p)}.`]); },
  (r) => { const n = r.int(11, 9999); if (n % 10 === 0) return null; return num(`${n} ÷ 1000 = ___`, D(n, 3), `${n} / 1000`, "Move the digits three places right.", [`The digits move three places right.`, `${n} ÷ 1000 = ${D(n, 3)}.`]); },
  (r) => { const m = dig(r, 1); return num(`A ribbon is ${D(m, 1)} m long. How many centimetres is that?`, D(m * 10, 0), `${m / 10} * 100`, "There are 100 cm in 1 m.", [`${D(m, 1)} × 100 = ${m * 10}.`, `The ribbon is ${m * 10} cm long.`], { unit: "cm" }); },
  (r) => { const g = r.int(1101, 9899); if (g % 10 === 0) return null; return num(`${g} g = ___ kg`, D(g, 3), `${g} / 1000`, "There are 1000 g in 1 kg.", [`${g} ÷ 1000 = ${D(g, 3)}.`], { unit: "kg" }); },
  (r) => { const a = r.int(2, 9), b = r.int(2, 9); return num(`0.${a} × ${b} = ___`, D(a * b, 1), `0.${a} * ${b}`, `Think ${a} × ${b}, then fix the decimal point.`, [`${a} × ${b} = ${a * b}.`, `One decimal place: ${D(a * b, 1)}.`]); },
  (r) => { const n = r.int(11, 99), m = r.int(2, 9); if (n % 10 === 0) return null; return num(`${D(n, 1)} × ${m} = ___`, D(n * m, 1), `${n / 10} * ${m}`, "Ignore the point, multiply, then put it back.", [`${n} × ${m} = ${n * m}.`, `One decimal place: ${D(n * m, 1)}.`]); },
  (r) => { const n = dig(r, 2), m = r.int(3, 9); return num(`${D(n, 2)} × ${m} = ___`, D(n * m, 2), `${n / 100} * ${m}`, "Two decimal places in the answer.", [`${n} × ${m} = ${n * m}.`, `Two decimal places: ${D(n * m, 2)}.`]); },
  (r) => { const d = r.int(2, 9), q = r.int(11, 99); if (q % 10 === 0) return null; return num(`${D(q * d, 1)} ÷ ${d} = ___`, D(q, 1), `${(q * d) / 10} / ${d}`, "Use short division and bring the point up.", [`${q * d} tenths ÷ ${d} = ${q} tenths.`, `${D(q * d, 1)} ÷ ${d} = ${D(q, 1)}.`]); },
  (r) => { const d = r.pick([2, 4, 5, 8]), w = r.int(1, d - 1); return num(`${w} ÷ ${d} = ___ (as a decimal)`, D((w * 1000) / d, 3), `${w} / ${d}`, `Write ${w} as ${w}.000 and divide.`, [`${w}.000 ÷ ${d} = ${D((w * 1000) / d, 3)}.`]); },
  (r) => { const [x] = two(r); const price = r.int(2, 9) * 100 + r.int(1, 9) * 25, n = r.int(3, 9); return num(`${x} buys ${n} notebooks at ฿${T(price, 2)} each. What is the total in baht?`, D(price * n, 2), `${price / 100} * ${n}`, "Multiply the price by the number of notebooks.", [`${price} satang × ${n} = ${price * n} satang.`, `The total is ฿${T(price * n, 2)}.`], { unit: "baht" }); },
  (r) => { const d = r.int(3, 6), q = r.int(150, 950); const tot = q * d; return num(`${d} friends share ฿${T(tot, 2)} equally. How many baht does each friend get?`, D(q, 2), `${tot / 100} / ${d}`, "Divide the total by the number of friends.", [`${T(tot, 2)} ÷ ${d} = ${T(q, 2)}.`, `Each friend gets ฿${T(q, 2)}.`], { unit: "baht" }); },
];

export const r3 = [
  (r) => { const p = r.int(1, 3), n = digB(r, p), k = r.pick([10, 100, 1000]); return num(`${D(n, p)} × ${k} = ___`, D(n * k, p), `${n / 10 ** p} * ${k}`, "Move the digits left. Fill empty places with zeros.", [`${D(n, p)} × ${k} = ${D(n * k, p)}.`]); },
  (r) => { const n = r.int(101, 9999), k = r.pick([10, 100, 1000]); if (n % 10 === 0) return null; return num(`${n} ÷ ${k} = ___`, D(n, P10[k]), `${n} / ${k}`, "Move the digits right.", [`${n} ÷ ${k} = ${D(n, P10[k])}.`]); },
  (r) => { const p = r.int(1, 2), n = digB(r, p), k = r.pick([10, 100, 1000]); return num(`${D(n, p)} × ___ = ${D(n * k, p)}`, k, `${k}`, "How many places have the digits moved?", [`The digits moved ${P10[k]} place${P10[k] > 1 ? "s" : ""} to the left.`, `So the missing number is ${k}.`]); },
  (r) => { const n = r.int(11, 999), k = r.pick([10, 100, 1000]); if (n % 10 === 0) return null; return num(`${n} ÷ ___ = ${D(n, P10[k])}`, k, `${k}`, "How many places have the digits moved right?", [`The digits moved ${P10[k]} place${P10[k] > 1 ? "s" : ""} to the right.`, `So the missing number is ${k}.`]); },
  (r) => { const n = digB(r, 2), m = r.int(3, 9); return num(`${D(n, 2)} × ${m} = ___`, D(n * m, 2), `${n / 100} * ${m}`, "Multiply the whole numbers, then place the point.", [`${n} × ${m} = ${n * m}.`, `${D(n * m, 2)}.`]); },
  (r) => { const n = digB(r, 1), m = r.int(11, 19); return num(`${D(n, 1)} × ${m} = ___`, D(n * m, 1), `${n / 10} * ${m}`, "Long multiplication, then one decimal place.", [`${n} × ${m} = ${n * m}.`, `One decimal place: ${D(n * m, 1)}.`]); },
  (r) => { const d = r.int(3, 9), q = digB(r, 2); return num(`${D(q * d, 2)} ÷ ${d} = ___`, D(q, 2), `${(q * d) / 100} / ${d}`, "Short division, bringing the point up.", [`${T(q * d, 2)} ÷ ${d} = ${T(q, 2)}.`, `Check: ${T(q, 2)} × ${d} = ${T(q * d, 2)}.`]); },
  (r) => { const d = r.pick([4, 5, 8]), w = r.int(5, 40); const v = (w * 1000) / d; if (!Number.isInteger(v) || v % 1000 === 0) return null; return num(`${w} ÷ ${d} = ___ (as a decimal)`, D(v, 3), `${w} / ${d}`, `Write ${w} as ${w}.000.`, [`${w}.000 ÷ ${d} = ${D(v, 3)}.`]); },
  (r) => { const [x] = two(r); const L = r.int(15, 95) / 10; const n = r.pick([10, 100]); return num(`A lap of the school field is ${L} km. ${x} runs ${n} laps in a charity day. How far is that in km?`, D(Math.round(L * 10) * n, 1), `${L} * ${n}`, "Multiply by 10 or 100: the digits move.", [`${L} × ${n} = ${D(Math.round(L * 10) * n, 1)}.`], { unit: "km" }); },
  (r) => { const k = r.int(2, 9), L = r.int(31, 98); if (L % 10 === 0) return null; return num(`Ribbon costs ฿${k} per metre. How much does ${D(L, 1)} m of ribbon cost, in baht?`, D(L * k, 1), `${L / 10} * ${k}`, "Multiply the length by the price per metre.", [`${D(L, 1)} × ${k} = ${D(L * k, 1)}.`, `The ribbon costs ฿${D(L * k, 1)}.`], { unit: "baht" }); },
  (r) => { const [x] = two(r); const g = r.int(2, 9) * 100 + r.int(1, 9) * 10 + r.int(1, 9); return word(`${x} says ${D(g, 2)} × 10 = ${D(g, 2)}0. Type the correct answer.`, [D(g * 10, 2)], "The digits move; the point does not.", [`${D(g, 2)} × 10: the digits move one place left.`, `${D(g, 2)} × 10 = ${D(g * 10, 2)}.`]); },
  (r) => { const d = r.int(3, 8), q = r.int(250, 780); if (q % 10 === 0) return null; const tot = q * d; return num(`${d} packs of rice have a total mass of ${D(tot, 2)} kg. Each pack has the same mass. What is the mass of one pack in kg?`, D(q, 2), `${tot / 100} / ${d}`, "Equal sharing: divide.", [`${T(tot, 2)} ÷ ${d} = ${T(q, 2)}.`], { unit: "kg" }); },
  (r) => { const m = r.int(101, 989); if (m % 10 === 0) return null; return num(`${D(m, 2)} m = ___ cm`, m, `${m / 100} * 100`, "There are 100 cm in 1 m. Multiply.", [`${D(m, 2)} × 100 = ${m}.`, `${D(m, 2)} m = ${m} cm.`], { unit: "cm" }); },
];

export const r4 = [
  (r) => { const p = r.int(1, 3), n = digB(r, p), k = r.pick([10, 100, 1000]); return num(`Work out ${D(n, p)} × ${k}.`, D(n * k, p), `${n / 10 ** p} * ${k}`, "Move the digits left.", [`${D(n, p)} × ${k} = ${D(n * k, p)}.`]); },
  (r) => { const n = r.int(101, 9999), k = r.pick([10, 100, 1000]); if (n % 10 === 0) return null; return num(`Work out ${n} ÷ ${k}.`, D(n, P10[k]), `${n} / ${k}`, "Move the digits right.", [`${n} ÷ ${k} = ${D(n, P10[k])}.`]); },
  (r) => { const n = digB(r, 2), m = r.int(4, 9); return num(`Work out ${D(n, 2)} × ${m}.`, D(n * m, 2), `${n / 100} * ${m}`, "Multiply as whole numbers first.", [`${n} × ${m} = ${n * m}.`, `${D(n * m, 2)}.`]); },
  (r) => { const d = r.int(3, 9), q = digB(r, 1); return num(`Work out ${D(q * d, 1)} ÷ ${d}.`, D(q, 1), `${(q * d) / 10} / ${d}`, "Short division.", [`${D(q * d, 1)} ÷ ${d} = ${D(q, 1)}.`]); },
  (r) => { const p = r.int(1, 2), n = digB(r, p), k = r.pick([10, 100, 1000]); const bad = [D(n * k * 10, p), D(n * k, p + 1), D(n, p + P10[k])]; return ch4(r, `Which is the value of ${D(n, p)} × ${k}?`, D(n * k, p), bad, "Which way do the digits move?", [`The digits move ${P10[k]} place${P10[k] > 1 ? "s" : ""} to the left.`, `${D(n, p)} × ${k} = ${D(n * k, p)}.`]); },
  (r) => { const p = r.int(1, 2), n = digB(r, p), k = r.pick([10, 100]); return ch4(r, `Which calculation gives ${D(n, p + P10[k])}?`, `${D(n, p)} ÷ ${k}`, [`${D(n, p)} × ${k}`, `${D(n, p)} ÷ ${k * 10}`, `${D(n, p)} × ${k * 10}`], "Dividing makes the number smaller.", [`${D(n, p)} ÷ ${k} moves each digit ${P10[k]} place${P10[k] > 1 ? "s" : ""} right.`, `${D(n, p)} ÷ ${k} = ${D(n, p + P10[k])}.`]); },
  (r) => { const [x] = two(r); const price = r.int(3, 9) * 100 + r.int(1, 3) * 25, n = r.int(11, 19); return num(`${x} buys ${n} stickers at ฿${T(price, 2)} each. What is the total cost in baht?`, D(price * n, 2), `${price / 100} * ${n}`, "Long multiplication, then place the point.", [`${price} × ${n} = ${price * n} satang.`, `The total is ฿${T(price * n, 2)}.`], { unit: "baht" }); },
  (r) => { const d = r.int(3, 8), q = r.int(125, 640); if (q % 10 === 0) return null; const tot = q * d; return num(`A bill of ฿${T(tot, 2)} is shared equally by ${d} people. How many baht does each person pay?`, D(q, 2), `${tot / 100} / ${d}`, "Divide the bill by the number of people.", [`${T(tot, 2)} ÷ ${d} = ${T(q, 2)}.`], { unit: "baht" }); },
  (r) => { const n = digB(r, 2); const x = D(n, 2); return word(`Ton says ${x} × 100 = ${x}00. Type the correct answer.`, [D(n * 100, 2)], "Move the digits two places left.", [`${x} × 100: the digits move two places left.`, `${x} × 100 = ${D(n * 100, 2)}.`]); },
  (r) => { const k = r.pick([10, 100, 1000]), n = r.int(11, 99); if (n % 10 === 0) return null; return word(`A number is multiplied by ${k} and the answer is ${D(n * k, 0)}. Type the starting number.`, [D(n, 0)], "Do the inverse operation.", [`Divide by ${k}: ${D(n * k, 0)} ÷ ${k} = ${n}.`]); },
  (r) => { const w = r.int(11, 49); return num(`Work out ${w} ÷ 4, then multiply the answer by 10. Give the final answer.`, D(w * 25, 1), `${w} / 4 * 10`, "Divide first.", [`${w} ÷ 4 = ${D(w * 25, 2)}.`, `Multiply by 10: ${D(w * 25, 2)} × 10 = ${D(w * 25, 1)}.`]); },
  (r) => { const a = r.int(11, 99), b = r.int(101, 499); return num(`Work out ${D(a, 1)} × 10 + ${D(b, 2)}.`, D(a * 100 + b, 2), `${a / 10} * 10 + ${b / 100}`, "Multiply first, then add.", [`${D(a, 1)} × 10 = ${a}.`, `${a} + ${T(b, 2)} = ${T(a * 100 + b, 2)}.`]); },
  (r) => { const a = r.int(21, 99), c = r.int(2, 9); return num(`Work out ${a * 10} ÷ 100 + ${D(c, 1)}.`, D(a + c, 1), `${a * 10} / 100 + ${c / 10}`, "Divide first, then add.", [`${a * 10} ÷ 100 = ${D(a, 1)}.`, `${D(a, 1)} + ${D(c, 1)} = ${D(a + c, 1)}.`]); },
];
