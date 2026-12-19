// t15: powers of ten, exponents, moving digits, decimal place value to thousandths
import { num, word, choice, mc, ch4, nm, two, tbl, sep, dec, nz, mulP, divP, sup, pow10, R } from "./g5-math-new-lib.mjs";

export const topic = {
  title: "Powers of ten and decimal places",
  goals: [
    "Write 10, 100, 1,000 and bigger as powers of 10 and read an exponent",
    "Multiply and divide whole numbers and decimals by 10, 100 and 1,000 by moving the digits",
    "Read, order and round decimals up to thousandths",
    "Use powers of 10 to change between metric units",
  ],
  standard: "CCSS 5.NBT.1, 5.NBT.2 and 5.NBT.4 (place value, powers of 10 and exponents, rounding decimals); NC Y5/Y6 Maths: multiply and divide numbers by 10, 100 and 1,000 giving answers up to three decimal places; read, write, order and compare decimals",
  lesson: [
    { type: "text", text: "Every digit in a number has a place, and each place is worth 10 times the place to its right. After the decimal point the places keep going the other way: tenths, hundredths, thousandths. The number 3,472.508 has 3 thousands, 4 hundreds, 7 tens, 2 ones, then 5 tenths, 0 hundredths and 8 thousandths. The digit 8 is worth 8 thousandths, which is 0.008." },
    { type: "table", table: { header: ["thousands", "hundreds", "tens", "ones", "tenths", "hundredths", "thousandths"], rows: [["3", "4", "7", "2", "5", "0", "8"], ["3,000", "400", "70", "2", "0.5", "0.00", "0.008"]], caption: "3,472.508 in a place-value table. The decimal point sits between the ones and the tenths." } },
    { type: "text", text: "Powers of 10 are a short way to write 10, 100, 1,000 and so on. 10 × 10 is written 10² and is read 'ten squared' or 'ten to the power 2'. The small raised number is the **exponent**. It tells you how many 10s are multiplied together. So 10² = 10 × 10 = 100, 10³ = 10 × 10 × 10 = 1,000 and 10⁶ = 1,000,000. The exponent is also the number of zeros after the 1." },
    { type: "terms", terms: [{ term: "power of 10", meaning: "A number made by multiplying 10 by itself, such as 10, 100, 1,000 or 10,000." }, { term: "exponent", meaning: "The small raised number that says how many 10s are multiplied. In 10⁴ the exponent is 4." }, { term: "thousandth", meaning: "One part when a whole is split into 1,000 equal parts. 0.001 is one thousandth." }, { term: "place value", meaning: "What a digit is worth because of where it sits in the number." }] },
    { type: "text", text: "Now the key idea. When you multiply by 10, every digit moves ONE place to the left, so each digit becomes 10 times bigger. Multiply by 100 and the digits move TWO places left. Multiply by 1,000 and they move THREE places left. Dividing is the opposite: the digits move to the right, so they become smaller. The decimal point does not move. The digits move past it. Any empty place is filled with a zero." },
    { type: "example", title: "Work out 3.47 × 100, 4.2 × 10 and 0.056 × 1,000", steps: ["3.47 × 100: move each digit 2 places left. 3.47 becomes 347.", "4.2 × 10: move each digit 1 place left. 4.2 becomes 42.", "0.056 × 1,000: move each digit 3 places left. The 5 goes from hundredths to ones, so 0.056 becomes 56.", "Answers: 347, 42 and 56."] },
    { type: "example", title: "Work out 85 ÷ 100, 6.3 ÷ 10 and 4 ÷ 1,000", steps: ["85 ÷ 100: move each digit 2 places right. The 8 moves from tens to tenths. 85 becomes 0.85.", "6.3 ÷ 10: move 1 place right. 6.3 becomes 0.63.", "4 ÷ 1,000: move 3 places right. 4 ones become 4 thousandths, and empty places get zeros: 0.004.", "Check by estimating: 4 split into 1,000 parts must be tiny, so 0.004 is sensible."] },
    { type: "example", title: "Change units with powers of 10", steps: ["2.5 km to metres: 1 km = 1,000 m, so multiply by 1,000. 2.5 × 1,000 = 2,500 m.", "450 g to kilograms: 1,000 g = 1 kg, so divide by 1,000. 450 ÷ 1,000 = 0.45 kg.", "Powers of 10 also shorten big numbers: 3.2 × 10⁴ = 3.2 × 10,000 = 32,000."] },
    { type: "tip", text: "Common mistakes. (1) 'Just add a zero' only works for whole numbers. 2.5 × 10 is 25, not 2.50 (2.50 is the same size as 2.5). (2) Forgetting the zero placeholders: 0.7 × 1,000 = 700, not 7. (3) Moving the wrong way: dividing makes a number smaller, so 5 ÷ 10 = 0.5, not 50. Always ask: should my answer be bigger or smaller?" },
    { type: "text", text: "Comparing decimals: line up the places and compare from the left. 0.45 and 0.405 both have 4 tenths. Then 0.45 has 5 hundredths and 0.405 has 0 hundredths, so 0.45 is bigger. A longer decimal is not always bigger. Adding zeros to the end does not change the value, so writing 0.45 as 0.450 makes the comparison easy: 450 thousandths against 405 thousandths." },
    { type: "example", title: "Put 0.6, 0.065, 0.56 and 0.605 in order, smallest first", steps: ["Give each three decimal places: 0.600, 0.065, 0.560, 0.605.", "Compare them as if they were 600, 65, 560 and 605 thousandths.", "Smallest first: 65, 560, 600, 605.", "So the order is 0.065, 0.56, 0.6, 0.605."] },
    { type: "example", title: "Round 3.846 to the nearest tenth and to the nearest hundredth", steps: ["Nearest tenth: look at the hundredths digit, which is 4. It is less than 5, so round down. 3.846 ≈ 3.8.", "Nearest hundredth: look at the thousandths digit, which is 6. It is 5 or more, so round up. 3.846 ≈ 3.85.", "Rule: look one place to the right of where you are rounding."] },
    { type: "text", text: "Go further: powers of 10 let you write big numbers in a short, exact way. 5.2 million is 5.2 × 10⁶ = 5,200,000. Scientists use this idea all the time, because 10⁹ (a billion) has nine zeros but takes only two symbols to write." },
    { type: "think", text: "Why does multiplying by 10 move the digits left instead of 'moving the decimal point'? Explain it using the value of the 4 in 0.45 when you multiply by 10." },
  ],
  practice: [
    num("10³ = ___", 1000, "10 ** 3", "10³ means 10 × 10 × 10.", ["10 × 10 = 100.", "100 × 10 = 1,000."]),
    num("Write 100,000 as a power of 10: 10 to the power ___", 5, "5", "Count the zeros after the 1.", ["100,000 has 5 zeros.", "So 100,000 = 10⁵.", "The exponent is 5."]),
    num("4.7 × 10 = ___", 47, "4.7 * 10", "Each digit moves 1 place left.", ["The 4 goes from ones to tens and the 7 from tenths to ones.", "4.7 × 10 = 47."]),
    num("0.38 × 100 = ___", 38, "0.38 * 100", "Move each digit 2 places left.", ["0.38 × 100: the 3 goes from tenths to tens, the 8 from hundredths to ones.", "0.38 × 100 = 38."]),
    num("560 ÷ 1,000 = ___", 0.56, "560 / 1000", "Move each digit 3 places right.", ["560 = 560.0. Moving 3 places right: the 5 goes from hundreds to tenths.", "560 ÷ 1,000 = 0.56."]),
    num("6.3 ÷ 10 = ___", 0.63, "6.3 / 10", "Dividing makes the number smaller. Move 1 place right.", ["The 6 moves from ones to tenths, and the 3 from tenths to hundredths.", "6.3 ÷ 10 = 0.63."]),
    num("0.7 × 1,000 = ___", 700, "0.7 * 1000", "Move 3 places left and fill empty places with zeros.", ["The 7 goes from tenths to hundreds.", "Two empty places (tens and ones) are filled with zeros.", "0.7 × 1,000 = 700."]),
    num("0.052 × ___ = 52", 1000, "52 / 0.052", "How many places does the 5 move from hundredths to tens?", ["The 5 moves from hundredths to tens: 3 places left.", "That is × 1,000.", "Check: 0.052 × 1,000 = 52."]),
    num("A rope is 3.4 m long. How many centimetres is that?", 340, "3.4 * 100", "1 m = 100 cm, so multiply by 100.", ["3.4 × 100 = 340.", "The rope is 340 cm long."], { unit: "cm" }),
    num("A bag of rice weighs 2,500 g. What is its mass in kilograms?", 2.5, "2500 / 1000", "1,000 g = 1 kg, so divide by 1,000.", ["2,500 ÷ 1,000 = 2.5.", "The bag weighs 2.5 kg."], { unit: "kg" }),
    mc("Which is the largest: 0.4, 0.38, 0.409 or 0.4009?", ["0.4", "0.38", "0.409", "0.4009"], 2, "Give each number three decimal places.", ["0.400, 0.380, 0.409 and 0.401 (0.4009 is a little over 0.400).", "0.409 has the most thousandths.", "0.409 is the largest."]),
    num("Round 5.268 to the nearest hundredth: ___", 5.27, "round(5.268, 2)", "Look at the thousandths digit.", ["The thousandths digit is 8, which is 5 or more.", "Round the hundredths digit up: 6 becomes 7.", "5.268 ≈ 5.27."]),
    num("3.2 × 10⁴ = ___", 32000, "3.2 * 10 ** 4", "10⁴ = 10,000.", ["10⁴ = 10,000.", "3.2 × 10,000 = 32,000."]),
    num("In the number 7.314, the value of the 1 is ___", 0.01, "0.01", "Name the place of the digit 1 first.", ["7 ones, 3 tenths, 1 hundredth, 4 thousandths.", "The 1 is in the hundredths place.", "Its value is 0.01."]),
  ],
  check: [
    num("9.6 × 100 = ___", 960, "9.6 * 100", "Move each digit 2 places left and fill the empty place with a zero.", ["9.6 × 100: the 9 goes to the hundreds and the 6 to the tens.", "The ones place is filled with a zero.", "9.6 × 100 = 960."]),
    num("Write 0.9 ÷ 1,000 as a decimal: ___", 0.0009, "0.9 / 1000", "Move each digit 3 places right.", ["0.9 has 9 tenths. Moving 3 places right makes 9 ten-thousandths.", "0.9 ÷ 1,000 = 0.0009."]),
  ],
  quest: "The Giant Zero Machine",
  story: {
    hook: [
      { who: "Bit", text: "My Zero Machine multiplies by 10. I fed it 2.5 and it printed 2.50!", mood: "curious" },
      { who: "Krit", text: "That is the same number. A machine that does nothing is not much use.", mood: "curious" },
      { who: "Fah", text: "What should come out when you multiply 2.5 by 10, and by 1,000?", mood: "suspense" },
    ],
    ending: [
      { who: "Fah", text: "Multiplying by 10 moves every digit one place left. The 2 becomes 20 and the 5 becomes 5 ones.", mood: "excited" },
      { who: "Krit", text: "So 2.5 × 10 = 25 and 2.5 × 1,000 = 2,500.", mood: "excited" },
      { who: "Bit", text: "I will fix my machine. I have been adding zeros like a toddler.", mood: "calm" },
      { who: "teacher", text: "You asked 'which way should the number go?' before you moved a digit. That is smart checking.", mood: "excited" },
    ],
  },
  facts: ["A googol is a 1 followed by 100 zeros, which is 10¹⁰⁰. The name was invented by a nine-year-old boy in 1920 and later inspired the name Google.", "There are about 10²¹ (a sextillion) stars in the observable universe, according to common estimates."],
};

const scale = [
  { big: "m", small: "cm", f: 100, big_: (a) => `A rope is ${a} m long.`, small_: (n) => `A rope is ${n} cm long.` },
  { big: "km", small: "m", f: 1000, big_: (a) => `A path is ${a} km long.`, small_: (n) => `A path is ${n} m long.` },
  { big: "kg", small: "g", f: 1000, big_: (a) => `A bag of rice weighs ${a} kg.`, small_: (n) => `A bag of rice weighs ${n} g.` },
  { big: "m", small: "mm", f: 1000, big_: (a) => `A plank is ${a} m long.`, small_: (n) => `A plank is ${n} mm long.` },
  { big: "litres", small: "ml", f: 1000, big_: (a) => `A jug holds ${a} litres.`, small_: (n) => `A jug holds ${n} ml.` },
];

export const r2 = [
  (r) => { const p = r.pick([1, 2]), v = nz(r, 11, p === 1 ? 99 : 999), k = r.pick([1, 2]); const sv = dec(v, p); return num(`${sv} × ${10 ** k} = ___`, mulP(v, p, k), `${sv} * ${10 ** k}`, "Each digit moves to the left.", [`${sv} × ${10 ** k}: move each digit ${k} place${k > 1 ? "s" : ""} left.`, `${sv} × ${10 ** k} = ${mulP(v, p, k)}.`]); },
  (r) => { const v = r.int(12, 98), k = r.pick([1, 2, 3]); const ans = dec(v, k); return num(`${v} ÷ ${10 ** k} = ___`, ans, `${v} / ${10 ** k}`, "Dividing makes the number smaller. Move each digit right.", [`${v} ÷ ${10 ** k}: move each digit ${k} place${k > 1 ? "s" : ""} right.`, `${v} ÷ ${10 ** k} = ${ans}.`]); },
  (r) => { const k = r.int(2, 7); return num(`${pow10(k)} = ___`, 10 ** k, `10 ** ${k}`, "The exponent is the number of 10s multiplied together.", [`${pow10(k)} is a 1 followed by ${k} zeros.`, `${pow10(k)} = ${sep(10 ** k)}.`]); },
  (r) => { const k = r.int(2, 7); return num(`Write ${sep(10 ** k)} as a power of 10: 10 to the power ___`, k, `${k}`, "Count the zeros.", [`${sep(10 ** k)} has ${k} zeros after the 1.`, `${sep(10 ** k)} = ${pow10(k)}. The exponent is ${k}.`]); },
  (r) => { const v = nz(r, 11, 99), k = r.pick([2, 3]); return num(`${dec(v, 2)} × ___ = ${mulP(v, 2, k)}`, 10 ** k, `${10 ** k}`, "How many places did the digits move?", [`The digits moved ${k} places left.`, `So the multiplier is ${sep(10 ** k)}.`]); },
  (r) => { const s = r.pick(scale), v = nz(r, 12, 99), d = Math.log10(s.f), a = dec(v, 1); return num(`${s.big_(a)} How many ${s.small} is that?`, mulP(v, 1, d), `${a} * ${s.f}`, `1 ${s.big} = ${s.f} ${s.small}, so multiply by ${s.f}.`, [`${a} × ${s.f} = ${mulP(v, 1, d)}.`, `That is ${mulP(v, 1, d)} ${s.small}.`], { unit: s.small }); },
  (r) => { const s = r.pick(scale), v = r.int(120, 960), d = Math.log10(s.f); const ans = dec(v, d); return num(`${s.small_(sep(v))} How many ${s.big} is that?`, ans, `${v} / ${s.f}`, `${s.f} ${s.small} = 1 ${s.big}, so divide by ${s.f}.`, [`${sep(v)} ÷ ${s.f} = ${ans}.`, `That is ${ans} ${s.big}.`], { unit: s.big }); },
  (r) => { const a = r.int(111, 989), b = r.int(111, 989); if (a === b || a % 10 === 0 || b % 10 === 0) return null; const A = dec(a, 3), B = dec(b, 3); const big = a > b ? A : B, sm = a > b ? B : A; return choice(r, `Which is larger, ${A} or ${B}?`, big, [sm, `They are equal`, `You cannot tell`], "Compare the tenths first, then the hundredths.", [`Compare ${A} and ${B} place by place from the left.`, `${big} is larger.`]); },
  (r) => { const w = r.int(1, 9), t = r.int(1, 9), h = r.int(1, 9), th = r.int(1, 9); const n = `${w}.${t}${h}${th}`; const pl = r.pick(["tenths", "hundredths", "thousandths"]); const digit = pl === "tenths" ? t : pl === "hundredths" ? h : th; const val = dec(digit, pl === "tenths" ? 1 : pl === "hundredths" ? 2 : 3); return num(`In ${n}, the digit ${digit} is in the ${pl} place. Its value is ___`, val, val, "Say how many tenths, hundredths or thousandths it is.", [`${digit} ${pl} is ${val}.`]); },
  (r) => { const w = r.int(1, 9), t = r.int(1, 8), h = r.int(1, 8), th = r.int(1, 9); const n = `${w}.${t}${h}${th}`; const d = r.pick([1, 2]); const ans = d === 1 ? (th >= 5 ? `${w}.${t}${h + 1}` : `${w}.${t}${h}`) : h >= 5 ? `${w}.${t + 1}` : `${w}.${t}`; return num(`Round ${n} to the nearest ${d === 1 ? "hundredth" : "tenth"}: ___`, ans, ans, d === 1 ? "Look at the thousandths digit." : "Look at the hundredths digit.", [`Look at the digit to the right of the place you are rounding to.`, `${n} ≈ ${ans}.`]); },
];

export const r3 = [
  (r) => { const v = nz(r, 111, 999), k = r.pick([2, 3]); return num(`${dec(v, 3)} × ${sep(10 ** k)} = ___`, mulP(v, 3, k), `${dec(v, 3)} * ${10 ** k}`, "Move each digit left.", [`${dec(v, 3)} × ${sep(10 ** k)} = ${mulP(v, 3, k)}.`]); },
  (r) => { const v = r.int(101, 989), k = r.pick([2, 3]); return num(`${v} ÷ ${sep(10 ** k)} = ___`, divP(v, 0, k), `${v} / ${10 ** k}`, "Move each digit right and fill empty places with zeros.", [`${v} ÷ ${sep(10 ** k)} = ${divP(v, 0, k)}.`]); },
  (r) => { const a = nz(r, 12, 99), x = r.pick([10, 100, 1000]), y = r.pick([10, 100]); const out = R((a * x) / (10 * y)); return num(`${dec(a, 1)} × ${sep(x)} ÷ ${y} = ___`, out, `${dec(a, 1)} * ${x} / ${y}`, "Do the multiplication first, then the division.", [`${dec(a, 1)} × ${sep(x)} = ${R((a * x) / 10)}.`, `${R((a * x) / 10)} ÷ ${y} = ${out}.`]); },
  (r) => { const k = r.int(2, 6), m = r.int(2, 9); return num(`${m} × ${pow10(k)} = ___`, m * 10 ** k, `${m} * 10 ** ${k}`, "Work out the power of 10 first.", [`${pow10(k)} = ${sep(10 ** k)}.`, `${m} × ${sep(10 ** k)} = ${sep(m * 10 ** k)}.`]); },
  (r) => { const v = r.int(21, 98), k = r.int(3, 6); if (v % 10 === 0) return null; return num(`Write ${sep(v * 10 ** k)} as ${v} × 10 to the power ___`, k, `${k}`, "Take out the digits you can and count the zeros left.", [`${sep(v * 10 ** k)} = ${v} × ${sep(10 ** k)}.`, `${sep(10 ** k)} = ${pow10(k)}, so the exponent is ${k}.`]); },
  (r) => { const k = r.pick([100, 1000]), c = nz(r, 11, 99) * 50, d = Math.log10(k); const each = dec(c, d); return num(`A box of ${sep(k)} beads costs ฿${sep(c)}. How much does one bead cost, in baht?`, each, `${c} / ${k}`, `Divide the cost by ${sep(k)}.`, [`${sep(c)} ÷ ${sep(k)} = ${each}.`, `One bead costs ฿${each}.`], { unit: "baht" }); },
  (r) => { const [x] = two(r), v = nz(r, 12, 99), d = r.pick([2, 3]); return num(`${x} says: '${dec(v, 1)} × ${sep(10 ** d)} = ${dec(v, 1)}${"0".repeat(d)}.' Type the correct answer.`, mulP(v, 1, d), `${dec(v, 1)} * ${10 ** d}`, "Move the digits, do not just add zeros.", [`${dec(v, 1)} × ${sep(10 ** d)}: move each digit ${d} places left.`, `The correct answer is ${mulP(v, 1, d)}.`]); },
  (r) => { const vals = new Set(); while (vals.size < 3) vals.add(r.int(11, 99) * 10 + r.int(1, 9)); const nums = [...vals].sort((a, b) => a - b); const asc = nums.map((n) => dec(n, 3)); const orders = [[2, 1, 0], [1, 0, 2], [0, 2, 1], [1, 2, 0], [2, 0, 1]]; const ok = asc.join(", "); const opts = r.shuffle(orders).slice(0, 3).map((o) => o.map((i) => asc[i]).join(", ")); return ch4(r, "Which list has the decimals in order, smallest first?", ok, opts, "Give each number three decimal places and compare.", [`Compare ${asc.join(", ")} place by place.`, `Smallest first: ${ok}.`]); },
  (r) => { const s = r.pick(scale), v = nz(r, 12, 98), A = v * (s.f / 10), B = A + r.pick([-1, 1]) * r.int(1, 9) * (s.f / 10); const a = dec(v, 1); if (B <= 0 || A === B) return null; const bigger = A > B ? `${a} ${s.big}` : `${sep(B)} ${s.small}`, other = A > B ? `${sep(B)} ${s.small}` : `${a} ${s.big}`; return choice(r, `Which is the greater amount: ${a} ${s.big} or ${sep(B)} ${s.small}?`, bigger, [other, "They are equal", "You cannot tell"], `Change both to ${s.small}.`, [`${a} ${s.big} = ${sep(A)} ${s.small}.`, `Compare ${sep(A)} and ${sep(B)}.`, `The greater amount is ${bigger}.`]); },
  (r) => { const v = r.int(2, 9) * 100 + r.int(1, 9) * 10 + r.int(1, 9), k = r.pick([10, 100]); return num(`Work out ${sep(v)} ÷ 1,000 × ${k}.`, R((v / 1000) * k), `${v} / 1000 * ${k}`, "Do the division, then the multiplication.", [`${sep(v)} ÷ 1,000 = ${dec(v, 3)}.`, `${dec(v, 3)} × ${k} = ${R((v / 1000) * k)}.`]); },
];

const mixed = [
  (r) => { const a = r.int(3, 9), b = r.int(2, 9), c = r.int(2, 9); return num(`Work out ${a} + ${b} × ${c}.`, a + b * c, `${a} + ${b} * ${c}`, "Multiply before you add.", [`${b} × ${c} = ${b * c}.`, `${a} + ${b * c} = ${a + b * c}.`]); },
  (r) => { const p = r.pick([10, 20, 25, 50]), a = r.int(2, 9) * 40; return num(`Find ${p}% of ${a}.`, (p * a) / 100, `${p} * ${a} / 100`, "Find 10% first, or use a fraction.", [`${p}% of ${a} = ${(p * a) / 100}.`]); },
  (r) => { const l = r.int(6, 15), w = r.int(3, 9); return num(`A rectangle is ${l} cm by ${w} cm. What is its area, in square centimetres?`, l * w, `${l} * ${w}`, "Multiply length by width.", [`${l} × ${w} = ${l * w}.`], { unit: "cm²" }); },
];

export const r4 = [
  (r) => { const p = r.pick([1, 2]), v = nz(r, 111, p === 1 ? 999 : 9999), k = r.pick([1, 2, 3]); return num(`${dec(v, p)} × ${sep(10 ** k)} = ___`, mulP(v, p, k), `${dec(v, p)} * ${10 ** k}`, "Move each digit left; fill empty places with zeros.", [`${dec(v, p)} × ${sep(10 ** k)} = ${mulP(v, p, k)}.`]); },
  (r) => { const v = r.int(1001, 9999), k = r.pick([1, 2, 3]); return num(`${sep(v)} ÷ ${sep(10 ** k)} = ___`, divP(v, 0, k), `${v} / ${10 ** k}`, "Move each digit right.", [`${sep(v)} ÷ ${sep(10 ** k)} = ${divP(v, 0, k)}.`]); },
  (r) => { const k = r.int(3, 6), v = r.int(2, 9); return ch4(r, `Which is the same as ${v} × ${pow10(k)}?`, sep(v * 10 ** k), [sep(v * 10 * k), sep(v * 10 ** (k - 1)), sep(v * 10 ** (k + 1))], "The exponent counts the zeros.", [`${pow10(k)} = ${sep(10 ** k)}.`, `${v} × ${sep(10 ** k)} = ${sep(v * 10 ** k)}.`]); },
  (r) => { const v = nz(r, 11, 99), k = r.pick([2, 3]); const [x] = two(r); return num(`${x} multiplies ${dec(v, 1)} by ${sep(10 ** k)} by 'adding ${k} zeros' and gets ${dec(v, 1)}${"0".repeat(k)}. Type the correct answer.`, mulP(v, 1, k), `${dec(v, 1)} * ${10 ** k}`, "Move the digits instead.", [`${dec(v, 1)} × ${sep(10 ** k)}: move each digit ${k} places left.`, `The answer is ${mulP(v, 1, k)}.`]); },
  (r) => { const v = r.int(2, 9) * 100 + r.int(1, 9) * 10 + r.int(1, 9), k = r.pick([1, 2, 3]); return num(`The price of ${sep(10 ** k)} pencils is ฿${sep(v)}. How much is one pencil, in baht?`, divP(v, 0, k), `${v} / ${10 ** k}`, `Divide by ${sep(10 ** k)}.`, [`${sep(v)} ÷ ${sep(10 ** k)} = ${divP(v, 0, k)}.`], { unit: "baht" }); },
  (r) => { const s = r.pick(scale), v = nz(r, 21, 99), d = Math.log10(s.f); return num(`${s.big_(dec(v, 1))} Write this in ${s.small}, as a number only.`, mulP(v, 1, d), `${dec(v, 1)} * ${s.f}`, `Multiply by ${s.f}.`, [`${dec(v, 1)} × ${s.f} = ${mulP(v, 1, d)}.`]); },
  (r) => { const w = r.int(2, 9), t = r.int(1, 9), h = r.int(1, 8), th = r.int(5, 9); const n = `${w}.${t}${h}${th}`; const ans = `${w}.${t}${h + 1}`; return num(`Round ${n} to the nearest hundredth.`, ans, ans, "Look at the thousandths digit.", [`The thousandths digit is ${th}, which is 5 or more, so round up.`, `${n} ≈ ${ans}.`]); },
  (r) => { const k = r.int(3, 6), v = r.int(2, 9); return ch4(r, `A scientist writes a distance as ${v} × ${pow10(k)} metres. How many zeros come after the ${v} when it is written in full?`, String(k), [String(k - 1), String(k + 1), String(v)], "The exponent counts the zeros.", [`${pow10(k)} = ${sep(10 ** k)}, which has ${k} zeros.`, `${v} × ${sep(10 ** k)} = ${sep(v * 10 ** k)}, with ${k} zeros after the ${v}.`]); },
  (r) => { const a = nz(r, 12, 98), b = nz(r, 12, 98); const x = a * 10, y = b; return num(`${dec(a, 1)} × 100 + ${dec(b, 1)} × 10 = ___`, x + y, `${dec(a, 1)} * 100 + ${dec(b, 1)} * 10`, "Work out each product first.", [`${dec(a, 1)} × 100 = ${x}.`, `${dec(b, 1)} × 10 = ${y}.`, `${x} + ${y} = ${x + y}.`]); },
  mixed[0], mixed[1], mixed[2],
  (r) => { const x = r.int(2, 9), y = r.int(2, 6); return num(`Work out (${x} + ${y}) × 100 ÷ 10.`, (x + y) * 10, `(${x} + ${y}) * 100 / 10`, "Brackets first.", [`${x} + ${y} = ${x + y}.`, `${x + y} × 100 = ${(x + y) * 100}.`, `${(x + y) * 100} ÷ 10 = ${(x + y) * 10}.`]); },
];
