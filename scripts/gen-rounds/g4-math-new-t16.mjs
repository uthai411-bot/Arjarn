// t16: Adding and subtracting decimals
import { num, word, choice, mc, ch4, nm, two, fx, tbl, once, dec, dec2 } from "./g4-math-new-lib.mjs";

export const topic = {
  title: "Adding and subtracting decimals",
  goals: [
    "Add decimals with up to three decimal places, lining up the decimal points",
    "Subtract decimals, using zeros as place holders",
    "Solve money and measurement problems with decimals",
    "Estimate by rounding to check that an answer is sensible",
  ],
  standard: "NC Y5-Y6 Maths: add and subtract numbers with up to three decimal places using a formal written method and mentally, and solve measure and money problems (the same ideas as CCSS 5.NBT.7)",
  lesson: [
    { type: "text", text: "Adding and subtracting decimals works just like adding and subtracting whole numbers. The only new rule is this: **line up the decimal points**. When the points are in a straight line, tenths sit under tenths, hundredths under hundredths, and so on. Then you add or subtract each column, starting from the right, and put the decimal point straight down into the answer." },
    {
      type: "example",
      title: "Work out 3.46 + 2.7",
      steps: ["Write the numbers with the decimal points in a line. 2.7 has no hundredths digit, so write a zero: 2.70.", "Add the hundredths: 6 + 0 = 6. Add the tenths: 4 + 7 = 11. Write 1 and carry 1 to the ones.", "Add the ones: 3 + 2 + 1 = 6.", "Put the point in the answer: 3.46 + 2.70 = 6.16."],
    },
    { type: "text", text: "A zero at the end of a decimal does not change its value (2.7 = 2.70 = 2.700), so you can add zeros to make every number have the same number of decimal places. A whole number has a hidden decimal point at its end: 5 is 5.0 or 5.00." },
    {
      type: "example",
      title: "Work out 12.5 − 4.78",
      steps: ["Line up the points and write 12.5 as 12.50.", "Hundredths: 0 − 8 cannot be done, so exchange 1 tenth for 10 hundredths. Now 10 − 8 = 2.", "Tenths: 4 tenths are left. 4 − 7 cannot be done, so exchange 1 one for 10 tenths. Now 14 − 7 = 7.", "Ones: 1 one is left. 1 − 4 cannot be done, so exchange 1 ten for 10 ones. Now 11 − 4 = 7. Tens: 0.", "So 12.50 − 4.78 = 7.72. Check by adding: 7.72 + 4.78 = 12.50."],
    },
    {
      type: "example",
      title: "Work out 2.4 + 0.865 + 5",
      steps: ["Give every number three decimal places: 2.400, 0.865 and 5.000.", "Add the thousandths: 0 + 5 + 0 = 5. Hundredths: 0 + 6 + 0 = 6. Tenths: 4 + 8 + 0 = 12, so write 2 and carry 1.", "Ones: 2 + 0 + 5 + 1 = 8.", "The total is 8.265."],
    },
    {
      type: "terms",
      terms: [
        { term: "decimal point", meaning: "The dot that separates the whole number from the parts less than one." },
        { term: "place holder", meaning: "A zero that keeps the other digits in the right columns, such as the zero in 4.05." },
        { term: "estimate", meaning: "A quick answer that is close to the real one, found by rounding." },
        { term: "inverse operation", meaning: "An operation that undoes another. Addition is the inverse of subtraction, so you can check a subtraction by adding." },
      ],
    },
    {
      type: "table",
      table: tbl(["Question", "Round to", "Estimate", "Exact answer"], [["4.87 + 3.14", "5 + 3", "8", "8.01"], ["9.2 − 3.85", "9 − 4", "5", "5.35"], ["6.5 + 2.78", "7 + 3", "10", "9.28"]], "Rounding to check. The exact answer should be near the estimate."),
    },
    { type: "text", text: "Estimating helps you catch mistakes. If you work out 6.5 + 2.78 and get 92.8, the estimate 7 + 3 = 10 shows that the decimal point is in the wrong place. Round each number to the nearest whole number (or nearest ten) and do the sum in your head." },
    {
      type: "example",
      title: "A rope is 5.2 m long. Tan cuts off 1.85 m. How much is left?",
      steps: ["This is a subtraction: 5.2 − 1.85.", "Write 5.2 as 5.20 and line up the points.", "5.20 − 1.85: hundredths 10 − 5 = 5 after an exchange, tenths 11 − 8 = 3 after an exchange, ones 4 − 1 = 3.", "3.35 m is left. Estimate: 5 − 2 = 3. Yes, close."],
    },
    {
      type: "example",
      title: "Easier: work out 0.4 + 0.3, and then 1 − 0.37 in your head",
      steps: ["0.4 + 0.3 is 4 tenths + 3 tenths = 7 tenths = 0.7.", "1 − 0.37: think what to add to 0.37 to make 1.", "0.37 + 0.03 = 0.40, then 0.40 + 0.60 = 1.", "0.03 + 0.60 = 0.63, so 1 − 0.37 = 0.63."],
    },
    { type: "tip", text: "Common mistakes. (1) Not lining up the points. 3.4 + 2.67 is not 3.01 or 2.01: 4 tenths and 67 hundredths are in different places. Write 3.40 + 2.67 = 6.07. (2) Writing 5 − 2.3 as 3.3. Write 5.0 − 2.3 and exchange: 5.0 − 2.3 = 2.7. (3) Forgetting to carry or exchange across the decimal point: 10 tenths make 1 one, just as 10 ones make 1 ten." },
    { type: "text", text: "Go further: money is decimals with two places. Prices in baht can have satang, and 100 satang make 1 baht. ฿12.50 + ฿7.75 = ฿20.25. When you have to find change, subtract: ฿50 − ฿37.25 = ฿12.75. You can also count up from ฿37.25 to ฿40 (฿2.75), then to ฿50 (฿10), so the change is ฿12.75." },
    { type: "think", text: "Why does a zero on the end of a decimal not change it, but a zero put in the middle (4.5 and 4.05) does? Use tenths and hundredths to explain." },
  ],
  practice: [
    num("0.6 + 0.3 = ___", 0.9, "0.6 + 0.3", "6 tenths and 3 tenths.", ["6 tenths + 3 tenths = 9 tenths.", "0.6 + 0.3 = 0.9."]),
    num("2.5 + 1.8 = ___", 4.3, "2.5 + 1.8", "Add the tenths, carry to the ones.", ["5 tenths + 8 tenths = 13 tenths = 1 one and 3 tenths.", "2 + 1 + 1 = 4 ones.", "2.5 + 1.8 = 4.3."]),
    num("3.46 + 2.7 = ___", 6.16, "3.46 + 2.7", "Write 2.7 as 2.70 and line up the points.", ["3.46 + 2.70: hundredths 6, tenths 11 (write 1, carry 1), ones 6.", "3.46 + 2.7 = 6.16."]),
    num("7.84 − 3.5 = ___", 4.34, "7.84 - 3.5", "Write 3.5 as 3.50.", ["7.84 − 3.50: hundredths 4, tenths 8 − 5 = 3, ones 7 − 3 = 4.", "7.84 − 3.5 = 4.34."]),
    num("5 − 2.3 = ___", 2.7, "5 - 2.3", "Write 5 as 5.0.", ["5.0 − 2.3: exchange 1 one for 10 tenths.", "10 − 3 = 7 tenths; 4 − 2 = 2 ones.", "5 − 2.3 = 2.7."]),
    num("12.5 − 4.78 = ___", 7.72, "12.5 - 4.78", "Write 12.5 as 12.50, then exchange.", ["12.50 − 4.78 = 7.72.", "Check: 7.72 + 4.78 = 12.50."]),
    num("A pen costs ฿14.75 and a ruler costs ฿8.50. What is the total cost in baht?", 23.25, "14.75 + 8.5", "Line up the satang and baht.", ["14.75 + 8.50 = 23.25.", "The total is ฿23.25."], { unit: "baht" }),
    num("Ton pays ฿50 for a book that costs ฿37.25. How much change does he get, in baht?", 12.75, "50 - 37.25", "Subtract the price from 50.00.", ["50.00 − 37.25 = 12.75.", "Ton gets ฿12.75 change."], { unit: "baht" }),
    mc("Which is the best estimate for 6.92 + 3.08?", ["7", "10", "11", "9"], 1, "Round each number to the nearest whole number.", ["6.92 is about 7 and 3.08 is about 3.", "7 + 3 = 10.", "The best estimate is 10."]),
    num("0.375 + 0.4 = ___", 0.775, "0.375 + 0.4", "Write 0.4 as 0.400.", ["0.375 + 0.400 = 0.775."]),
    num("2.4 + 0.865 + 5 = ___", 8.265, "2.4 + 0.865 + 5", "Give every number three decimal places.", ["2.400 + 0.865 + 5.000.", "= 8.265."]),
    mc("Mali works out 3.4 + 2.67 and gets 2.01. Which of these is the correct answer?", ["6.07", "5.01", "5.7", "6.7"], 0, "Write 3.4 as 3.40 first.", ["3.40 + 2.67: hundredths 7, tenths 4 + 6 = 10 (write 0, carry 1), ones 3 + 2 + 1 = 6.", "3.4 + 2.67 = 6.07."]),
    num("A rope is 5.2 m long. A piece of 1.85 m is cut off. How many metres are left?", 3.35, "5.2 - 1.85", "Write 5.2 as 5.20.", ["5.20 − 1.85 = 3.35.", "3.35 m is left."], { unit: "m" }),
    num("What must be added to 0.37 to make 1?", 0.63, "1 - 0.37", "Count up to the next tenth, then to 1.", ["0.37 + 0.03 = 0.40.", "0.40 + 0.60 = 1.", "0.03 + 0.60 = 0.63."]),
  ],
  check: [
    num("8.6 − 3.47 = ___", 5.13, "8.6 - 3.47", "Write 8.6 as 8.60 and line up the points.", ["8.60 − 3.47: hundredths 10 − 7 = 3 (exchange), tenths 5 − 4 = 1, ones 8 − 3 = 5.", "8.6 − 3.47 = 5.13."]),
    num("Fah has ฿100. She buys a toy for ฿64.90. How many baht does she have left?", 35.1, "100 - 64.9", "Subtract 64.90 from 100.00.", ["100.00 − 64.90 = 35.10.", "Fah has ฿35.10 left."], { unit: "baht" }),
  ],
  quest: "The Rope Bridge Repair",
  story: {
    hook: [
      { who: "Hoot", text: "The rope bridge to the Star Map cave is 8.6 metres long.", mood: "calm" },
      { who: "Ton", text: "We have 5.75 metres of good rope in the boat.", mood: "curious" },
      { who: "Mali", text: "How much more rope must we buy from the market?", mood: "curious" },
      { who: "Hoot", text: "And I forgot where to put the decimal point!", mood: "sad" },
    ],
    ending: [
      { who: "Mali", text: "Line up the points: 8.60 − 5.75.", mood: "calm" },
      { who: "Ton", text: "Exchange, subtract, point straight down: 2.85 metres!", mood: "excited" },
      { who: "narrator", text: "The market seller cuts the rope. The bridge is safe.", mood: "calm" },
      { who: "teacher", text: "You lined up the points and checked with an estimate. Good habits!", mood: "excited" },
    ],
  },
  facts: ["The decimal point was popularised in Europe by the mathematician John Napier in the early 1600s.", "In many countries, such as France and Germany, a comma is used instead of a point: 3,5 means 3.5."],
};

const D = (n, p) => dec(n, p); // trimmed
const T = (n, p) => dec(n, p, true); // keep trailing zeros

export const r2 = [
  (r) => { const a = r.int(1, 8), b = r.int(1, 9 - a); return num(`${D(a, 1)} + ${D(b, 1)} = ___`, D(a + b, 1), `${a / 10} + ${b / 10}`, "Tenths plus tenths.", [`${a} tenths + ${b} tenths = ${a + b} tenths.`, `${D(a, 1)} + ${D(b, 1)} = ${D(a + b, 1)}.`]); },
  (r) => { const a = r.int(11, 99), b = r.int(11, 99); return num(`${D(a, 1)} + ${D(b, 1)} = ___`, D(a + b, 1), `${a / 10} + ${b / 10}`, "Add the tenths, then carry if you can.", [`${T(a, 1)} + ${T(b, 1)}: tenths ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}.`, `The total is ${D(a + b, 1)}.`]); },
  (r) => { const a = r.int(101, 899), b = r.int(101, 899); return num(`${D(a, 2)} + ${D(b, 2)} = ___`, D(a + b, 2), `${a / 100} + ${b / 100}`, "Line up the decimal points and add in columns.", [`${T(a, 2)} + ${T(b, 2)} = ${T(a + b, 2)}.`, `The answer is ${D(a + b, 2)}.`]); },
  (r) => { const a = r.int(101, 899), b = r.int(1, 9) * 10; return num(`${D(a, 2)} + ${D(b, 2)} = ___`, D(a + b, 2), `${a / 100} + ${b / 100}`, `Write ${D(b, 1)} with two decimal places.`, [`${D(b, 1)} = ${T(b, 2)}.`, `${T(a, 2)} + ${T(b, 2)} = ${T(a + b, 2)}.`]); },
  (r) => { const a = r.int(51, 99), b = r.int(11, 49); return num(`${D(a, 1)} − ${D(b, 1)} = ___`, D(a - b, 1), `${a / 10} - ${b / 10}`, "Line up the points, then subtract.", [`${T(a, 1)} − ${T(b, 1)} = ${T(a - b, 1)}.`]); },
  (r) => { const a = r.int(2, 9), t = r.int(1, 9); return num(`${a} − ${D(t, 1)} = ___`, D(a * 10 - t, 1), `${a} - ${t / 10}`, `Write ${a} as ${a}.0.`, [`${a}.0 − ${D(t, 1)}: exchange 1 one for 10 tenths.`, `${a * 10} tenths − ${t} tenths = ${a * 10 - t} tenths.`, `The answer is ${D(a * 10 - t, 1)}.`]); },
  (r) => { const a = r.int(500, 999), b = r.int(101, 499); return num(`${D(a, 2)} − ${D(b, 2)} = ___`, D(a - b, 2), `${a / 100} - ${b / 100}`, "Line up the points. Exchange when needed.", [`${T(a, 2)} − ${T(b, 2)} = ${T(a - b, 2)}.`, `Check by adding: ${T(a - b, 2)} + ${T(b, 2)} = ${T(a, 2)}.`]); },
  (r) => { const a = r.int(1200, 4800), b = r.int(105, 995); return num(`${D(a, 2)} + ${D(b, 2)} = ___`, D(a + b, 2), `${a / 100} + ${b / 100}`, "Both have two decimal places.", [`${T(a, 2)} + ${T(b, 2)} = ${T(a + b, 2)}.`]); },
  (r) => { const [x] = two(r); const a = r.int(500, 2500), b = r.int(150, 1500); return num(`A notebook costs ฿${T(a, 2)} and a pencil costs ฿${T(b, 2)}. What is the total cost in baht?`, D(a + b, 2), `${a / 100} + ${b / 100}`, "Add the baht and the satang.", [`${T(a, 2)} + ${T(b, 2)} = ${T(a + b, 2)}.`, `The total is ฿${T(a + b, 2)}.`], { unit: "baht" }); },
  (r) => { const [x] = two(r); const pay = r.pick([20, 50, 100]); const c = r.int(Math.round(pay * 100 * 0.3), Math.round(pay * 100 * 0.9)); return num(`${x} pays ฿${pay} for a snack that costs ฿${T(c, 2)}. How much change is that, in baht?`, D(pay * 100 - c, 2), `${pay} - ${c / 100}`, "Subtract the price from the amount paid.", [`${pay}.00 − ${T(c, 2)} = ${T(pay * 100 - c, 2)}.`, `${x} gets ฿${T(pay * 100 - c, 2)} change.`], { unit: "baht" }); },
  (r) => { const a = r.int(1, 99); return num(`What must be added to ${D(a, 2)} to make 1?`, D(100 - a, 2), `1 - ${a / 100}`, "1 whole is 100 hundredths.", [`1 = 1.00.`, `1.00 − ${T(a, 2)} = ${T(100 - a, 2)}.`]); },
  (r) => { const a = r.int(3, 9) * 100 + r.int(1, 99), b = r.int(100, 300); const e = Math.round(a / 100) + Math.round(b / 100); return choice(r, `Which is the best estimate for ${D(a, 2)} + ${D(b, 2)}?`, String(e), [String(e + 1), String(e - 1), String(e * 10)], "Round each number to the nearest whole number.", [`${D(a, 2)} is about ${Math.round(a / 100)}, and ${D(b, 2)} is about ${Math.round(b / 100)}.`, `${Math.round(a / 100)} + ${Math.round(b / 100)} = ${e}.`]); },
  (r) => { const a = r.int(10, 90), b = r.int(100, 900); return num(`${D(a, 2)} + ${D(b, 3)} = ___`, D(a * 10 + b, 3), `${a / 100} + ${b / 1000}`, "Write both numbers with three decimal places.", [`${D(a, 2)} = ${T(a * 10, 3)}.`, `${T(a * 10, 3)} + ${T(b, 3)} = ${T(a * 10 + b, 3)}.`]); },
];

export const r3 = [
  (r) => { const a = r.int(101, 899), b = r.int(11, 99); return num(`${D(a, 2)} + ${D(b, 1)} = ___`, D(a + b * 10, 2), `${a / 100} + ${b / 10}`, "Give 1 decimal place numbers a zero on the end first.", [`${D(b, 1)} = ${T(b * 10, 2)}.`, `${T(a, 2)} + ${T(b * 10, 2)} = ${T(a + b * 10, 2)}.`]); },
  (r) => { const a = r.int(1001, 8999), b = r.int(1001, 4999); return num(`${D(a, 3)} + ${D(b, 3)} = ___`, D(a + b, 3), `${a / 1000} + ${b / 1000}`, "Line up the points and add the thousandths first.", [`${T(a, 3)} + ${T(b, 3)} = ${T(a + b, 3)}.`]); },
  (r) => { const a = r.int(5001, 9999), b = r.int(1001, 4999); return num(`${D(a, 3)} − ${D(b, 3)} = ___`, D(a - b, 3), `${a / 1000} - ${b / 1000}`, "Subtract from the right: thousandths first.", [`${T(a, 3)} − ${T(b, 3)} = ${T(a - b, 3)}.`, `Check: ${T(a - b, 3)} + ${T(b, 3)} = ${T(a, 3)}.`]); },
  (r) => { const w = r.int(3, 9), a = r.int(11, 99); return num(`${w} − ${D(a, 2)} = ___`, D(w * 100 - a, 2), `${w} - ${a / 100}`, `Write ${w} as ${w}.00.`, [`${w}.00 − ${T(a, 2)} = ${T(w * 100 - a, 2)}.`]); },
  (r) => { const x = r.int(401, 899), y = r.int(11, 39); return num(`${D(x, 2)} − ${D(y, 1)} = ___`, D(x - y * 10, 2), `${x / 100} - ${y / 10}`, "Write the second number with two decimal places.", [`${D(y, 1)} = ${T(y * 10, 2)}.`, `${T(x, 2)} − ${T(y * 10, 2)} = ${T(x - y * 10, 2)}.`]); },
  (r) => { const [x] = two(r); const a = r.int(2000, 6000), b = r.int(1500, 4000), c = r.int(500, 2500); return num(`${x} spends ฿${T(a, 2)} on food, ฿${T(b, 2)} on a shirt and ฿${T(c, 2)} on a book. How many baht does ${x} spend in total?`, D(a + b + c, 2), `${a / 100} + ${b / 100} + ${c / 100}`, "Add all three prices.", [`${T(a, 2)} + ${T(b, 2)} + ${T(c, 2)} = ${T(a + b + c, 2)}.`], { unit: "baht" }); },
  (r) => { const [x] = two(r); const tot = r.int(6, 9) * 100 + r.int(10, 90), a = r.int(150, 300), b = r.int(100, 200); return num(`${x} has a ${D(tot, 2)} m ribbon. ${x} cuts off ${D(a, 2)} m, then another ${D(b, 2)} m. How many metres of ribbon are left?`, D(tot - a - b, 2), `${tot / 100} - ${a / 100} - ${b / 100}`, "Take away both pieces, one after the other.", [`${T(a, 2)} + ${T(b, 2)} = ${T(a + b, 2)} m cut off.`, `${T(tot, 2)} − ${T(a + b, 2)} = ${T(tot - a - b, 2)}.`], { unit: "m" }); },
  (r) => { const a = r.int(11, 99), s = r.int(101, 399); return num(`Ton says ${D(a, 1)} + ${D(s, 2)} = ${D(a + s, 2)}. Work out the correct answer.`, D(a * 10 + s, 2), `${a / 10} + ${s / 100}`, "He did not line up the decimal points.", [`${D(a, 1)} = ${T(a * 10, 2)}.`, `${T(a * 10, 2)} + ${T(s, 2)} = ${T(a * 10 + s, 2)}.`]); },
  (r) => { const a = r.int(21, 89), t = r.int(101, 299); return num(`___ + ${D(t, 2)} = ${D(a * 10 + t, 2)}`, D(a, 1), `${a / 10}`, "Subtract to find the missing number.", [`${T(a * 10 + t, 2)} − ${T(t, 2)} = ${T(a * 10, 2)}.`, `The missing number is ${D(a, 1)}.`]); },
  (r) => { const a = r.int(3, 9) * 100 + r.int(10, 95), b = r.int(1, 9) * 100 + r.int(10, 95), c = r.int(1, 5) * 100 + r.int(10, 95); return num(`Work out ${D(a, 2)} + ${D(b, 2)} − ${D(c, 2)}.`, D(a + b - c, 2), `${a / 100} + ${b / 100} - ${c / 100}`, "Add first, then subtract.", [`${T(a, 2)} + ${T(b, 2)} = ${T(a + b, 2)}.`, `${T(a + b, 2)} − ${T(c, 2)} = ${T(a + b - c, 2)}.`]); },
  (r) => { const [x, y] = two(r); const a = r.int(1500, 3500), d = r.int(200, 900); return num(`${x} runs ${D(a, 2)} km. ${y} runs ${D(d, 2)} km less than ${x}. How far does ${y} run, in km?`, D(a - d, 2), `${a / 100} - ${d / 100}`, "Less than means subtract.", [`${T(a, 2)} − ${T(d, 2)} = ${T(a - d, 2)}.`], { unit: "km" }); },
  (r) => { const [x, y] = two(r); const a = r.int(2, 6) * 100 + r.int(10, 90), b = r.int(2, 6) * 100 + r.int(10, 90); return num(`${x} weighs a bag of rice as ${D(a, 2)} kg and ${y} weighs another bag as ${D(b, 2)} kg. What is the total mass of the two bags in kg?`, D(a + b, 2), `${a / 100} + ${b / 100}`, "Add the two masses.", [`${T(a, 2)} + ${T(b, 2)} = ${T(a + b, 2)}.`], { unit: "kg" }); },
  (r) => { const a = r.int(2, 8) * 10 + r.int(1, 9), b = r.int(11, 99); const A = a * 10 + 5; return num(`Add the decimals ${D(A, 2)} and ${D(b, 3)}.`, D(A * 10 + b, 3), `${A / 100} + ${b / 1000}`, "Change the numbers to three decimal places.", [`${T(A * 10, 3)} + ${T(b, 3)} = ${T(A * 10 + b, 3)}.`]); },
];

export const r4 = [
  (r) => { const a = r.int(101, 899), b = r.int(101, 899); return num(`Work out ${D(a, 2)} + ${D(b, 2)}.`, D(a + b, 2), `${a / 100} + ${b / 100}`, "Line up the decimal points.", [`${T(a, 2)} + ${T(b, 2)} = ${T(a + b, 2)}.`]); },
  (r) => { const a = r.int(501, 999), b = r.int(101, 499); return num(`Work out ${D(a, 2)} − ${D(b, 2)}.`, D(a - b, 2), `${a / 100} - ${b / 100}`, "Line up the decimal points.", [`${T(a, 2)} − ${T(b, 2)} = ${T(a - b, 2)}.`]); },
  (r) => { const a = r.int(11, 99), b = r.int(100, 900); return num(`Work out ${D(a, 1)} + ${D(b, 3)}.`, D(a * 100 + b, 3), `${a / 10} + ${b / 1000}`, "Three decimal places for both.", [`${D(a, 1)} = ${T(a * 100, 3)}.`, `${T(a * 100, 3)} + ${T(b, 3)} = ${T(a * 100 + b, 3)}.`]); },
  (r) => { const w = r.int(2, 9), a = r.int(101, 999); return num(`Work out ${w} − ${D(a, 3)}.`, D(w * 1000 - a, 3), `${w} - ${a / 1000}`, `Write ${w} as ${w}.000.`, [`${w}.000 − ${T(a, 3)} = ${T(w * 1000 - a, 3)}.`]); },
  (r) => { const a = r.int(301, 899), b = r.int(101, 299); const e = a + b; const wrong = [e + 10, e - 10, e + 100]; return ch4(r, `${D(a, 2)} + ${D(b, 2)} = ?`, D(e, 2), wrong.map((x) => D(x, 2)), "Line up the points and add.", [`${T(a, 2)} + ${T(b, 2)} = ${T(e, 2)}.`]); },
  (r) => { const a = r.int(101, 499), b = r.int(1, 9) * 10 + r.int(1, 9); const ok = a + b; return ch4(r, `Which is the correct answer to ${D(a, 2)} + ${D(b, 1)}?`, D(a + b * 10, 2), [D(a + b, 2), D(a + b, 1), D(a * 10 + b, 3)], "Make the decimal places the same first.", [`${D(b, 1)} = ${T(b * 10, 2)}.`, `${T(a, 2)} + ${T(b * 10, 2)} = ${T(a + b * 10, 2)}.`]); },
  (r) => { const [x] = two(r); const price = r.int(1, 4) * 1000 + r.int(1, 9) * 100 + 50; const q = r.int(2, 3); const paid = (Math.ceil((price * q) / 5000) + r.int(0, 1)) * 5000; if (paid <= price * q) return null; return num(`${x} buys ${q} books at ฿${T(price, 2)} each and pays ฿${paid / 100}. How much change does ${x} get, in baht?`, D(paid - price * q, 2), `${paid / 100} - ${q} * ${price / 100}`, "Find the total cost first.", [`${q} × ${T(price, 2)} = ${T(price * q, 2)}.`, `${paid / 100}.00 − ${T(price * q, 2)} = ${T(paid - price * q, 2)}.`], { unit: "baht" }); },
  (r) => { const a = r.int(2, 5) * 100 + r.int(10, 99), b = r.int(1, 4) * 100 + r.int(10, 99), c = r.int(101, 199); return num(`A recipe needs ${D(a, 2)} kg of flour, ${D(b, 2)} kg of sugar and ${D(c, 2)} kg of butter. What is the total mass in kg?`, D(a + b + c, 2), `${a / 100} + ${b / 100} + ${c / 100}`, "Add the three masses.", [`${T(a, 2)} + ${T(b, 2)} + ${T(c, 2)} = ${T(a + b + c, 2)}.`], { unit: "kg" }); },
  (r) => { const a = r.int(1, 9) * 100 + r.int(11, 89), b = r.int(1, 5) * 100 + r.int(11, 89); return word(`Nok works out ${D(a + b, 2)} − ${D(b, 2)} and gets ${D(a + 10, 2)}. Type the correct answer.`, [D(a, 2), T(a, 2)], "Add back to check.", [`${T(a + b, 2)} − ${T(b, 2)} = ${T(a, 2)}.`, `Check: ${T(a, 2)} + ${T(b, 2)} = ${T(a + b, 2)}.`]); },
  (r) => { const rows = [["Rice", r.int(2, 5) * 1000 + r.int(1, 9) * 100 + 50], ["Eggs", r.int(2, 6) * 1000 + 75], ["Milk", r.int(1, 3) * 1000 + 25]]; const tot = rows.reduce((s, x) => s + x[1], 0); return num(`A shop receipt shows rice ฿${T(rows[0][1], 2)}, eggs ฿${T(rows[1][1], 2)} and milk ฿${T(rows[2][1], 2)}. What is the total in baht?`, D(tot, 2), `${rows[0][1] / 100} + ${rows[1][1] / 100} + ${rows[2][1] / 100}`, "Add the three prices.", [`${T(rows[0][1], 2)} + ${T(rows[1][1], 2)} + ${T(rows[2][1], 2)} = ${T(tot, 2)}.`], { unit: "baht" }); },
  (r) => { const f = r.int(1, 4), h = r.int(11, 49); return num(`Work out [[${f}/10]] + 0.${h}, giving a decimal.`, D(f * 10 + h, 2), `${f / 10} + ${h / 100}`, "Change the fraction to a decimal first.", [`[[${f}/10]] = ${D(f, 1)}.`, `${T(f * 10, 2)} + ${T(h, 2)} = ${T(f * 10 + h, 2)}.`]); },
  (r) => { const a = r.int(11, 99), n = a * 10 + 7, t = Math.round(n / 10); return num(`Round ${D(n, 2)} to 1 decimal place, then add 0.8. What is the total?`, D(t + 8, 1), `round(${n / 100}, 1) + 0.8`, "Round first, then add.", [`${D(n, 2)} rounds to ${D(t, 1)}.`, `${D(t, 1)} + 0.8 = ${D(t + 8, 1)}.`]); },
  (r) => { const a = r.int(3, 9) * 100 + r.int(11, 89), b = r.int(1, 2) * 100 + r.int(11, 89); const e = Math.round(a / 100) + Math.round(b / 100); return ch4(r, `Which is the best estimate for ${D(a, 2)} + ${D(b, 2)}?`, String(e), [String(e + 2), String(e - 2), String(e * 10)], "Round each number to the nearest whole number.", [`${Math.round(a / 100)} + ${Math.round(b / 100)} = ${e}.`]); },
];
