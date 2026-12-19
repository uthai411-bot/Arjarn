// t17: Multiplying by multiples of 10 and 100
import { num, word, choice, mc, ch4, nm, two, tbl, once, baht } from "./g3-math-new-lib.mjs";

const C = (n) => n.toLocaleString("en-US");

export const topic = {
  title: "Multiplying by multiples of 10",
  goals: [
    "Multiply a 1-digit number by a multiple of 10, such as 7 × 60",
    "Multiply a 1-digit number by a multiple of 100, such as 4 × 300",
    "Explain the method using place value (tens and hundreds), not just 'add a zero'",
    "Use the skill to estimate and to solve word problems",
  ],
  standard: "CCSS 3.NBT.3 (multiply one-digit numbers by multiples of 10 from 10 to 90); NC Y4 Maths: use place value, known and derived facts to multiply mentally",
  lesson: [
    { type: "text", text: "You know that 6 × 4 = 24. Can you use that fact to work out 6 × 40, without adding forty six times? Yes! The secret is place value. The number 40 is 4 tens, so 6 × 40 means 6 groups of 4 tens. That is 6 × 4 = 24 tens. And 24 tens is 240." },
    {
      type: "table",
      table: tbl(
        ["Fact", "Multiple of 10", "Multiple of 100"],
        [
          ["6 × 4 = 24", "6 × 40 = 24 tens = 240", "6 × 400 = 24 hundreds = 2,400"],
          ["3 × 7 = 21", "3 × 70 = 21 tens = 210", "3 × 700 = 21 hundreds = 2,100"],
          ["5 × 8 = 40", "5 × 80 = 40 tens = 400", "5 × 800 = 40 hundreds = 4,000"],
        ],
        "Use a times-table fact, then say how many tens or hundreds",
      ),
    },
    { type: "text", text: "The method has two steps. Step 1: cover up the zeros and multiply the digits that are left, using a times-table fact. Step 2: put the zeros back, and say whether the answer is in tens or hundreds." },
    { type: "example", title: "7 × 60", steps: ["Fact: 7 × 6 = 42.", "60 is 6 tens, so the answer is 42 tens.", "42 tens = 420.", "7 × 60 = 420."] },
    { type: "example", title: "5 × 80", steps: ["Fact: 5 × 8 = 40.", "80 is 8 tens, so the answer is 40 tens.", "40 tens = 400. Notice the answer has two zeros: one from the fact 40 and one from the tens.", "5 × 80 = 400."] },
    { type: "example", title: "9 × 300", steps: ["Fact: 9 × 3 = 27.", "300 is 3 hundreds, so the answer is 27 hundreds.", "27 hundreds = 2,700.", "9 × 300 = 2,700."] },
    { type: "example", title: "30 × 4 (the tens number comes first)", steps: ["Multiplying works in either order, so 30 × 4 = 4 × 30.", "Fact: 4 × 3 = 12, so the answer is 12 tens.", "12 tens = 120.", "30 × 4 = 120."] },
    {
      type: "terms",
      terms: [
        { term: "multiple of 10", meaning: "A number in the 10 times table: 10, 20, 30, and so on. They all end in 0." },
        { term: "multiple of 100", meaning: "A number such as 100, 200, 300 or 1,200. They all end in 00." },
        { term: "place value", meaning: "The value of a digit because of where it sits. In 240 the 4 stands for 4 tens, which is 40." },
        { term: "derived fact", meaning: "A new fact worked out from a fact you already know. 6 × 40 is derived from 6 × 4." },
      ],
    },
    { type: "text", text: "Many people say 'just add a zero'. That shortcut works here, but it hides the real reason. Multiplying by 10 makes a number ten times bigger, so each digit moves one place to the left. 24 becomes 240. The shortcut can fail later, for example with decimals, so keep thinking 'how many tens?' or 'how many hundreds?'." },
    { type: "example", title: "Money: 8 notebooks cost ฿30 each. How much in all?", steps: ["Write 8 × 30.", "8 × 3 = 24, so the answer is 24 tens.", "24 tens = 240.", "The cost is ฿240."] },
    { type: "example", title: "Estimate 6 × 58", steps: ["Round 58 to the nearest 10. It is 60.", "6 × 60: fact 6 × 6 = 36, so 36 tens = 360.", "6 × 58 is about 360. (The exact answer is 348, which is close.)"] },
    { type: "tip", text: "Common mistakes. (1) Counting zeros and forgetting one: 5 × 80 is 400, not 40. (2) Stopping at the fact: 7 × 60 is 420, not 42. (3) Writing the wrong place value: 9 × 300 is 2,700, not 270. Check the size: 9 × 300 is about 10 × 300 = 3,000, so 2,700 is sensible." },
    { type: "text", text: "Go further: what about 20 × 30? Think of it as 2 tens × 3 tens. 2 × 3 = 6, and tens times tens makes hundreds, so the answer is 6 hundreds = 600. Try 40 × 50. Is the answer 200, 2,000 or 20,000? Remember that 4 × 5 = 20." },
    { type: "think", text: "How many seconds are in 5 minutes? There are 60 seconds in a minute. Which times-table fact do you use, and how many tens do you get?" },
  ],
  practice: [
    num("3 × 20 = ___", 60, "3 * 20", "3 × 2 = 6. How many tens?", ["3 × 2 = 6.", "20 is 2 tens, so the answer is 6 tens.", "3 × 20 = 60."]),
    num("5 × 60 = ___", 300, "5 * 60", "Use 5 × 6 = 30, then say how many tens.", ["5 × 6 = 30.", "30 tens = 300.", "5 × 60 = 300."]),
    num("8 × 40 = ___", 320, "8 * 40", "Use 8 × 4 = 32.", ["8 × 4 = 32.", "32 tens = 320.", "8 × 40 = 320."]),
    num("70 × 6 = ___", 420, "70 * 6", "Turn it round: 6 × 70.", ["70 × 6 = 6 × 70.", "6 × 7 = 42, so the answer is 42 tens.", "42 tens = 420."]),
    num("9 × 80 = ___", 720, "9 * 80", "Use 9 × 8 = 72.", ["9 × 8 = 72.", "72 tens = 720.", "9 × 80 = 720."]),
    num("4 × 300 = ___", 1200, "4 * 300", "4 × 3 = 12. Now count hundreds.", ["4 × 3 = 12.", "300 is 3 hundreds, so the answer is 12 hundreds.", "12 hundreds = 1,200."]),
    num("7 × 500 = ___", 3500, "7 * 500", "7 × 5 = 35. How many hundreds?", ["7 × 5 = 35.", "35 hundreds = 3,500.", "7 × 500 = 3,500."]),
    num("Ton says 5 × 80 = 40. What is the correct answer?", 400, "5 * 80", "5 × 8 = 40 is how many tens?", ["5 × 8 = 40.", "80 is 8 tens, so the answer is 40 tens.", "40 tens = 400."]),
    mc("6 × 30 is the same as 6 × 3 and then ...", ["add 0", "multiply by 10", "multiply by 100", "add 10"], 1, "30 is 3 tens, or 3 × 10.", ["30 = 3 × 10.", "So 6 × 30 = 6 × 3 × 10.", "After 6 × 3 you multiply by 10."]),
    num("7 × 60 is the same as ___ tens.", 42, "7 * 6", "Use 7 × 6.", ["7 × 6 = 42.", "60 is 6 tens.", "So 7 × 60 is 42 tens."]),
    num("A notebook costs ฿30. Mali buys 8 notebooks. How many baht does she pay?", 240, "8 * 30", "Multiply 8 × 3, then say how many tens.", ["8 × 3 = 24.", "24 tens = 240.", "She pays ฿240."], { unit: "baht" }),
    mc("About how much is 6 × 58? Round 58 to the nearest 10 first.", ["About 300", "About 360", "About 480", "About 3,600"], 1, "58 is close to 60.", ["58 rounds to 60.", "6 × 60 = 360.", "6 × 58 is about 360."]),
    num("A box holds 40 pencils. How many pencils are in 9 boxes?", 360, "9 * 40", "9 × 4 = 36. Then tens.", ["9 × 4 = 36.", "36 tens = 360.", "9 boxes hold 360 pencils."], { unit: "pencils" }),
    num("___ × 6 = 420", 70, "420 // 6", "Divide 420 by 6. Think 42 ÷ 6 first.", ["42 ÷ 6 = 7.", "420 is 42 tens, so the missing number is 7 tens.", "7 tens = 70."]),
    num("There are 60 seconds in a minute. How many seconds are in 7 minutes?", 420, "7 * 60", "7 groups of 60.", ["7 × 6 = 42, so 7 × 60 = 42 tens.", "42 tens = 420.", "There are 420 seconds."], { unit: "seconds" }),
  ],
  check: [
    num("6 × 80 = ___", 480, "6 * 80", "Use 6 × 8, then say how many tens.", ["6 × 8 = 48.", "48 tens = 480.", "6 × 80 = 480."]),
    num("A tray holds 50 eggs. How many eggs are in 8 trays?", 400, "8 * 50", "Use 8 × 5 = 40, then tens.", ["8 × 5 = 40.", "40 tens = 400.", "8 trays hold 400 eggs."], { unit: "eggs" }),
  ],
  quest: "The Coin Mountain",
  story: {
    hook: [
      { who: "narrator", text: "On Treasure Isle II stands a mountain with three iron chests.", mood: "calm" },
      { who: "Win", text: "Each chest holds 700 coins. How many coins in all?", mood: "curious" },
      { who: "Nok", text: "I don't want to add 700 three times. That takes ages!", mood: "sad" },
      { who: "Hoot", text: "Hoo! A times-table fact and place value make it quick.", mood: "curious" },
    ],
    ending: [
      { who: "Nok", text: "3 × 7 = 21. And 700 is 7 hundreds.", mood: "calm" },
      { who: "Win", text: "So 21 hundreds. That is 2,100 coins!", mood: "excited" },
      { who: "narrator", text: "The chests spring open and the coins sparkle.", mood: "hype" },
      { who: "teacher", text: "You used a fact you know to solve a new problem. That is smart!", mood: "excited" },
    ],
  },
  facts: ["Minutes and seconds use 60 because the Babylonians, thousands of years ago, counted in sixties.", "One million seconds is about 11 and a half days."],
};

const d1 = (r) => r.int(2, 9);
const d2 = (r) => r.int(2, 9);

export const r2 = [
  (r) => { const a = d1(r), b = d2(r); return num(`${a} × ${b * 10} = ___`, a * b * 10, `${a} * ${b * 10}`, `Use ${a} × ${b}, then say how many tens.`, [`${a} × ${b} = ${a * b}.`, `${b * 10} is ${b} tens, so the answer is ${a * b} tens.`, `${a} × ${b * 10} = ${a * b * 10}.`]); },
  (r) => { const a = d1(r), b = d2(r); return num(`${b * 10} × ${a} = ___`, a * b * 10, `${b * 10} * ${a}`, "Turn the multiplication round.", [`${b * 10} × ${a} = ${a} × ${b * 10}.`, `${a} × ${b} = ${a * b}, so ${a * b} tens.`, `The answer is ${a * b * 10}.`]); },
  (r) => { const a = d1(r), b = d2(r); return num(`${a} × ${b * 100} = ___`, a * b * 100, `${a} * ${b * 100}`, `Use ${a} × ${b}, then say how many hundreds.`, [`${a} × ${b} = ${a * b}.`, `${b * 100} is ${b} hundreds, so the answer is ${a * b} hundreds.`, `${a} × ${b * 100} = ${C(a * b * 100)}.`]); },
  (r) => { const a = d1(r), b = d2(r); return num(`${a} × ${b} = ${a * b}. Use this to work out ${a} × ${b * 10}.`, a * b * 10, `${a} * ${b * 10}`, "Ten times bigger.", [`${b * 10} is 10 times ${b}.`, `So the answer is 10 times ${a * b}.`, `${a} × ${b * 10} = ${a * b * 10}.`]); },
  (r) => { const a = d1(r), b = d2(r); return num(`${a} × ${b} is ${a * b}. How many tens is ${a} × ${b * 10}?`, a * b, `${a} * ${b}`, "Use the fact.", [`${b * 10} is ${b} tens.`, `${a} × ${b} = ${a * b} tens.`, `The answer is ${a * b}.`]); },
  (r) => { const a = d1(r), b = d2(r); return num(`___ × ${a} = ${a * b * 10}`, b * 10, `${b * 10}`, `Divide ${a * b * 10} by ${a}. Start with ${a * b} ÷ ${a}.`, [`${a * b} ÷ ${a} = ${b}.`, `${a * b * 10} is ${a * b} tens, so the missing number is ${b} tens.`, `${b} tens = ${b * 10}.`]); },
  (r) => { const a = d1(r), b = d2(r), n1 = nm(r); const price = b * 10; return num(`${n1} buys ${a} toys. Each toy costs ฿${price}. How many baht does ${n1} pay?`, a * price, `${a} * ${price}`, `Multiply ${a} × ${b}, then tens.`, [`${a} × ${b} = ${a * b}.`, `${a * b} tens = ${a * price}.`, `${n1} pays ฿${a * price}.`], { unit: "baht" }); },
  (r) => { const a = d1(r), b = d2(r); const per = b * 10; const [u, us, it] = r.pick([["box", "boxes", "pencils"], ["bag", "bags", "marbles"], ["tray", "trays", "eggs"], ["pack", "packs", "stickers"]]); return num(`Each ${u} holds ${per} ${it}. How many ${it} are in ${a} ${us}?`, a * per, `${a} * ${per}`, `Use ${a} × ${b} and then tens.`, [`${a} × ${b} = ${a * b}.`, `${a * b} tens = ${a * per}.`, `There are ${a * per} ${it}.`]); },
  (r) => { const a = d1(r), b = r.int(21, 98); if (b % 10 === 0) return null; const rd = Math.round(b / 10) * 10; return num(`Round ${b} to the nearest 10, then estimate ${a} × ${b}.`, a * rd, `${a} * ${rd}`, "Round first, then multiply the rounded number.", [`${b} rounds to ${rd}.`, `${a} × ${rd} = ${a * rd}.`, `The estimate is ${a * rd}.`]); },
  (r) => { const b = d2(r), a = d1(r), k = r.pick([10, 100]), w = k === 10 ? "tens" : "hundreds"; return word(`${a} × ${b * k}: is the answer ${a * b} tens or ${a * b} hundreds? Type tens or hundreds.`, [w], `${b * k} is ${b} ${w}.`, [`${b * k} is ${b} ${w}.`, `${a} × ${b} = ${a * b}, so the answer is ${a * b} ${w}.`]); },
  (r) => { const a = d1(r), b = d2(r); return choice(r, `Which is the same as ${a} × ${b * 10}?`, `${a} × ${b} × 10`, [`${a} × ${b} + 10`, `${a} + ${b} × 10`, `${a} × ${b} × 100`], "Write the multiple of 10 as a digit times 10.", [`${b * 10} = ${b} × 10.`, `So ${a} × ${b * 10} = ${a} × ${b} × 10.`]); },
  (r) => { const a = d1(r), b = d2(r); return num(`${a * b * 10} ÷ 10 = ___`, a * b, `${a * b * 10} // 10`, "Dividing by 10 moves each digit one place right.", [`${a * b * 10} ÷ 10 = ${a * b}.`]); },
  (r) => { const a = r.int(2, 5), b = d2(r); return num(`${a * 100} × ${b} = ___`, a * b * 100, `${a * 100} * ${b}`, `Use ${a} × ${b} and hundreds.`, [`${a} × ${b} = ${a * b}.`, `${a * b} hundreds = ${C(a * b * 100)}.`]); },
  (r) => { const a = r.int(2, 9); return num(`How many seconds are in ${a} minutes? (There are 60 seconds in a minute.)`, a * 60, `${a} * 60`, `${a} × 6 and then tens.`, [`${a} × 6 = ${a * 6}.`, `${a * 6} tens = ${a * 60}.`, `${a} minutes = ${a * 60} seconds.`], { unit: "seconds" }); },
];

export const r3 = [
  (r) => { const a = d1(r), b = r.int(3, 9), c = r.int(2, 6) * 10; return num(`${a} × ${b * 10} + ${c} = ___`, a * b * 10 + c, `${a} * ${b * 10} + ${c}`, "Multiply first, then add.", [`${a} × ${b * 10} = ${a * b * 10}.`, `${a * b * 10} + ${c} = ${a * b * 10 + c}.`]); },
  (r) => { const a = r.int(3, 9), b = r.int(3, 9); const x = `${a} × ${b * 10}`; const c = r.int(3, 9), e = r.int(3, 9); const y = `${c} × ${e * 10}`; if (a * b === c * e) return null; return choice(r, `Which is bigger: ${x} or ${y}?`, a * b > c * e ? x : y, [a * b > c * e ? y : x, "They are equal"], "Work out both products.", [`${x} = ${a * b * 10}.`, `${y} = ${c * e * 10}.`, `${a * b > c * e ? x : y} is bigger.`]); },
  (r) => { const a = d1(r), b = d2(r), bad = a * b * r.pick([1, 100]); return num(`${nm(r)} says ${a} × ${b * 10} = ${bad}. What is the correct answer?`, a * b * 10, `${a} * ${b * 10}`, `${a} × ${b} is ${a * b} tens.`, [`${a} × ${b} = ${a * b}.`, `${a * b} tens = ${a * b * 10}.`]); },
  (r) => { const a = d1(r), b = d2(r), c = d1(r), e = d2(r); return num(`${a} × ${b * 10} + ${c} × ${e * 10} = ___`, (a * b + c * e) * 10, `${a} * ${b * 10} + ${c} * ${e * 10}`, "Work out each part, then add.", [`${a} × ${b * 10} = ${a * b * 10}.`, `${c} × ${e * 10} = ${c * e * 10}.`, `${a * b * 10} + ${c * e * 10} = ${(a * b + c * e) * 10}.`]); },
  (r) => { const a = r.int(2, 5), b = r.int(2, 5); return num(`${a * 10} × ${b * 10} = ___`, a * b * 100, `${a * 10} * ${b * 10}`, `${a * 10} is ${a} tens. Tens times tens make hundreds.`, [`${a} × ${b} = ${a * b}.`, `Tens times tens give hundreds: ${a * b} hundreds.`, `${a * 10} × ${b * 10} = ${C(a * b * 100)}.`]); },
  (r) => { const b = r.int(2, 9), a = r.int(3, 9), n1 = nm(r); return num(`${n1} walks ${b * 10} m every day. How many metres does ${n1} walk in ${a} days?`, a * b * 10, `${a} * ${b * 10}`, `Use ${a} × ${b}, then tens.`, [`${a} × ${b} = ${a * b}.`, `${a * b} tens = ${a * b * 10}.`], { unit: "m" }); },
  (r) => { const a = d1(r), b = d2(r); const total = a * b * 10; return num(`${total} stickers are shared equally among ${a} children. How many stickers does each child get?`, b * 10, `${total} // ${a}`, `Start with ${a * b} ÷ ${a}.`, [`${a * b} ÷ ${a} = ${b}.`, `${total} is ${a * b} tens, so each child gets ${b} tens.`, `Each child gets ${b * 10}.`]); },
  (r) => { const a = d1(r), b = r.int(2, 6), c = r.int(2, 9); return num(`A pencil case costs ฿${b * 10} and a ruler costs ฿${c}. ${nm(r)} buys ${a} pencil cases and ${a} rulers. How many baht is that?`, a * b * 10 + a * c, `${a} * ${b * 10} + ${a} * ${c}`, "Find the cost of the cases and the rulers.", [`Cases: ${a} × ${b * 10} = ${a * b * 10}.`, `Rulers: ${a} × ${c} = ${a * c}.`, `${a * b * 10} + ${a * c} = ${a * b * 10 + a * c}.`], { unit: "baht" }); },
  (r) => { const b = d2(r), a = d1(r); return choice(r, `Which statement is true?`, `${a} × ${b * 100} = ${C(a * b * 100)}`, [`${a} × ${b * 100} = ${C(a * b * 10)}`, `${a} × ${b * 100} = ${C(a * b)}`, `${a} × ${b * 100} = ${C(a * b * 1000)}`], `Use ${a} × ${b} and count hundreds.`, [`${a} × ${b} = ${a * b}.`, `${a * b} hundreds = ${C(a * b * 100)}.`]); },
  (r) => { const a = d1(r), b = d2(r); const p = a * b * 10; return num(`${a} × n = ${p}. What is n?`, b * 10, `${b * 10}`, `Divide ${p} by ${a}.`, [`${p} ÷ ${a} = ${b * 10}.`, `n = ${b * 10}.`]); },
  (r) => { const a = r.int(2, 9); return num(`There are 60 minutes in an hour. How many minutes are in ${a} hours?`, a * 60, `${a} * 60`, `${a} × 6, then tens.`, [`${a} × 6 = ${a * 6}.`, `${a * 6} tens = ${a * 60}.`, `${a} hours = ${a * 60} minutes.`], { unit: "minutes" }); },
];

export const r4 = [
  (r) => { const a = d1(r), b = d2(r); return num(`Work out ${a} × ${b * 10}.`, a * b * 10, `${a} * ${b * 10}`, "Use a times-table fact and place value.", [`${a} × ${b} = ${a * b}.`, `${a * b} tens = ${a * b * 10}.`]); },
  (r) => { const a = d1(r), b = d2(r); return num(`Work out ${b * 100} × ${a}.`, a * b * 100, `${b * 100} * ${a}`, "Use a times-table fact and hundreds.", [`${a} × ${b} = ${a * b}.`, `${a * b} hundreds = ${C(a * b * 100)}.`]); },
  (r) => { const a = d1(r), b = d2(r), bad = a * b * 10 + r.pick([-10, 10, 100, -100]); return word(`Krit wrote ${a} × ${b * 10} = ${bad}. Type the correct answer.`, [String(a * b * 10), C(a * b * 10)], `${a} × ${b} gives how many tens?`, [`${a} × ${b} = ${a * b}.`, `${a * b} tens = ${a * b * 10}.`]); },
  (r) => { const a = d1(r), b = d2(r); const p = a * b * 10; return ch4(r, `Which number sentence is correct?`, `${a} × ${b * 10} = ${C(p)}`, [`${a} × ${b * 10} = ${C(p * 10)}`, `${a} × ${b * 10} = ${C(a * b)}`, `${a} × ${b * 10} = ${C(p + 10)}`], "Use place value.", [`${a} × ${b} = ${a * b}.`, `${a * b} tens = ${p}.`]); },
  (r) => { const a = r.int(3, 9), b = r.int(3, 9), n1 = nm(r); const tot = a * b * 10; return num(`${n1} buys ${a} books at ฿${b * 10} each and pays with a ฿1,000 note. How much change does ${n1} get in baht?`, 1000 - tot, `1000 - ${a} * ${b * 10}`, "Find the cost first, then take it from ฿1,000.", [`${a} × ${b * 10} = ${tot}.`, `1,000 − ${tot} = ${1000 - tot}.`, `The change is ฿${1000 - tot}.`], { unit: "baht" }); },
  (r) => { const a = d1(r), b = r.int(21, 97); if (b % 10 === 0) return null; const rd = Math.round(b / 10) * 10; return ch4(r, `Which is the best estimate for ${a} × ${b}?`, a * rd, [a * rd * 10, Math.round(a * rd / 10), a * rd + 100], "Round the 2-digit number to the nearest 10.", [`${b} rounds to ${rd}.`, `${a} × ${rd} = ${a * rd}.`]); },
  (r) => { const a = d1(r), b = d2(r); const per = b * 10; return num(`A school buys ${a} boxes of chalk. Each box has ${per} sticks. 20 sticks break. How many sticks are left?`, a * per - 20, `${a} * ${per} - 20`, "Total first, then take away.", [`${a} × ${per} = ${a * per}.`, `${a * per} − 20 = ${a * per - 20}.`]); },
  (r) => { const a = r.int(3, 9), b = r.int(3, 9), c = r.int(1, a * b - 1); return num(`Work out ${a} × ${C(b * 100)} − ${C(c * 100)}.`, (a * b - c) * 100, `${a} * ${b * 100} - ${c * 100}`, "Multiply first, then subtract.", [`${a} × ${C(b * 100)} = ${C(a * b * 100)}.`, `${C(a * b * 100)} − ${C(c * 100)} = ${C((a * b - c) * 100)}.`]); },
  (r) => { const a = r.int(3, 9), n1 = nm(r); const mins = r.int(2, 9); return num(`${n1} jumps ${a * 10} times in 1 minute. How many jumps is that in ${mins} minutes at the same speed?`, a * 10 * mins, `${a * 10} * ${mins}`, "Multiply the jumps per minute by the minutes.", [`${a} × ${mins} = ${a * mins}.`, `${a * mins} tens = ${a * mins * 10}.`, `${n1} jumps ${a * mins * 10} times.`]); },
  (r) => { const x = r.int(4000, 8999), y = r.int(1100, 3999); return num(`Work out ${C(x)} − ${C(y)}.`, x - y, `${x} - ${y}`, "Subtract in columns, exchanging when you need to.", [`${C(x)} − ${C(y)} = ${C(x - y)}.`]); },
  (r) => { const a = d1(r), b = r.int(2, 9); const dd = a * b * 10; return word(`${dd} ÷ ${a} = ${b * 10}. Is this true or false? Type true or false.`, ["true"], `Check: ${b * 10} × ${a}.`, [`${b * 10} × ${a} = ${dd}.`, "So the division is true."]); },
  (r) => { const a = d1(r), b = d2(r); return num(`${a * b * 10} is ${a} × ___.`, b * 10, `${b * 10}`, `Divide ${a * b * 10} by ${a}.`, [`${a * b * 10} ÷ ${a} = ${b * 10}.`]); },
];
