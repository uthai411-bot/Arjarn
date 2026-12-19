// t15: Counting in 5s, odd and even, arrays
import { num, word, choice, mc, ch4, nm, dotsSvg, gridSvg } from "./g2-math-new-lib.mjs";

const par = (n) => (n % 2 ? "odd" : "even");
const ODDW = (n) => (n % 2 ? ["odd"] : ["even"]);
const eo = (r, n) => word(`Is ${n} odd or even?`, ODDW(n), "Look at the ones digit.", [`The ones digit of ${n} is ${n % 10}.`, `Even numbers end in 0, 2, 4, 6 or 8; odd numbers end in 1, 3, 5, 7 or 9.`, `${n} is ${par(n)}.`]);
const seq5 = (a, n) => Array.from({ length: n }, (_, i) => a + 5 * i);

export const topic = {
  title: "Counting in 5s, odd and even, and arrays",
  goals: ["Count on and back in 5s to 1,000, even across a hundred", "Tell odd numbers from even numbers", "Show equal rows as an array and write an add sentence", "Cut a rectangle into equal rows and columns of squares"],
  standard: "NC Y2 Maths: count in steps of 2, 3 and 5 from 0 and recognise odd and even numbers; CCSS 2.NBT.2 (count within 1000, skip-count by 5s), 2.OA.3, 2.OA.4 (arrays) and 2.G.2 (partition a rectangle into rows and columns)",
  lesson: [
    { type: "text", text: "Counting in 5s is fast. Think of one hand: 5 fingers. Two hands: 10. Every number you say ends in 5 or 0." },
    { type: "text", text: "You can count in 5s past 100, past 500 and up to 1,000. The hundreds digit changes. The ones keep the same pattern." },
    { type: "example", title: "Count on in 5s from 485", steps: ["Add 5 each time.", "485, 490, 495.", "495 + 5 = 500. The hundreds digit changes.", "Then 505, 510.", "485, 490, 495, 500, 505, 510."] },
    { type: "example", title: "Count back in 5s from 620", steps: ["Take away 5 each time.", "620, 615, 610.", "610 − 5 = 605. Then 600.", "620, 615, 610, 605, 600."] },
    { type: "terms", terms: [{ term: "even number", meaning: "A number you can share into two equal groups, or put in pairs with none left over." }, { term: "odd number", meaning: "A number that leaves 1 over when you make pairs." }, { term: "array", meaning: "Objects in equal rows and equal columns." }, { term: "row and column", meaning: "Rows go across. Columns go down." }] },
    { type: "text", text: "Put objects in pairs. If none is left over, the number is even. If one is left over, the number is odd. Look at the ones digit. 0, 2, 4, 6 and 8 are even. 1, 3, 5, 7 and 9 are odd." },
    { type: "example", title: "Is 47 odd or even?", steps: ["Look at the ones digit: 7.", "7 is not 0, 2, 4, 6 or 8.", "Check with pairs: 23 pairs and 1 left over.", "47 is odd."] },
    { type: "tip", text: "Look only at the ones digit. 238 has a 3 in it, but it ends in 8, so it is even. Zero is even too." },
    { type: "text", text: "An array puts objects in equal rows. Rows go across. Columns go down." },
    { type: "figure", svg: dotsSvg(3, 4), alt: "An array of 3 rows with 4 dots in each row." },
    { type: "example", title: "Write the array as an add sentence", steps: ["There are 3 rows. Each row has 4 dots.", "Add the rows: 4 + 4 + 4 = 12.", "Multiply: 3 × 4 = 12.", "The array has 12 dots."] },
    { type: "example", title: "Turn the array on its side", steps: ["The same dots make 4 columns of 3.", "3 + 3 + 3 + 3 = 12.", "So 3 × 4 and 4 × 3 both make 12."] },
    { type: "figure", svg: gridSvg(2, 5), alt: "A rectangle cut into 2 rows and 5 columns of equal squares." },
    { type: "example", title: "Cut a rectangle into squares", steps: ["The rectangle has 2 equal rows. Each row has 5 squares.", "5 + 5 = 10.", "The rectangle has 10 squares."] },
    { type: "tip", text: "Common mistake: mixing up rows and columns. Say it out loud first: '3 rows of 4' means 4 in each row." },
    { type: "think", text: "Can you share 9 counters into two equal groups? Why or why not?" },
  ],
  practice: [
    num("Count on in 5s: 25, 30, 35, ___", 40, "35 + 5", "Add 5 to the last number.", ["35 + 5 = 40.", "The next number is 40."]),
    num("Count on in 5s: 485, 490, 495, ___", 500, "495 + 5", "Which hundred comes after 495 + 5?", ["495 + 5 = 500.", "The hundreds digit changes from 4 to 5.", "The next number is 500."]),
    mc("Which number is even?", ["17", "24", "39"], 1, "Look at the ones digit.", ["24 ends in 4, so it makes pairs with none left over.", "24 is even."]),
    num("How many dots are in the array?", 15, "3 * 5", "Count the dots in one row, then add the rows.", ["There are 3 rows with 5 dots in each row.", "5 + 5 + 5 = 15.", "There are 15 dots."], { figure: dotsSvg(3, 5), figureAlt: "An array of 3 rows with 5 dots in each row." }),
    word("Is 83 odd or even?", ["odd"], "Look at the ones digit.", ["The ones digit is 3.", "3 is an odd digit.", "83 is odd."]),
    num("Count back in 5s: 620, 615, 610, ___", 605, "610 - 5", "Take away 5.", ["610 − 5 = 605.", "The next number is 605."]),
    num("A tray has 4 rows of 5 muffins. How many muffins are on the tray?", 20, "4 * 5", "Add 5 four times, or count in 5s.", ["Count in 5s four times: 5, 10, 15, 20.", "4 × 5 = 20.", "There are 20 muffins."]),
    mc("An array has 3 rows with 4 dots in each row. Which add sentence matches?", ["3 + 4", "3 + 3 + 3", "4 + 4 + 4"], 2, "Add the number in each row.", ["Each row has 4 dots, and there are 3 rows.", "So add 4 three times: 4 + 4 + 4.", "The sentence is 4 + 4 + 4 = 12."]),
  ],
  check: [
    num("Count on in 5s: 975, 980, 985, ___", 990, "985 + 5", "Add 5 to the last number.", ["985 + 5 = 990.", "The next number is 990."]),
    mc("Which number is odd?", ["38", "71", "56"], 1, "Look at the ones digit.", ["71 ends in 1, an odd digit.", "38 and 56 end in 8 and 6, which are even.", "71 is odd."]),
  ],
  quest: "The Egg Box Mystery",
  story: {
    hook: [
      { who: "Ton", text: "Dot found an egg box with no lid!" },
      { who: "Dot", text: "I see rows of eggs. How many in all?" },
      { who: "Mali", text: "Counting one by one is slow. Can we count in 5s?" },
    ],
    ending: [
      { who: "Ton", text: "4 rows of 5 eggs. We counted in 5s: 5, 10, 15, 20!" },
      { who: "Dot", text: "20 is even, so we can share them fairly." },
      { who: "teacher", text: "You spotted the rows and used a pattern. Great thinking!", mood: "excited" },
    ],
  },
  facts: ["Zero is an even number. You can make 0 pairs and have nothing left over.", "A chess board is an array with 8 rows and 8 columns, so it has 64 squares."],
};

// ---------- rounds ----------
const ten = (r, lo, hi) => 5 * r.int(lo / 5, hi / 5);
const rowsum = (a, b) => Array(a).fill(b).join(" + ");
const evenPick = (r, lo, hi) => { let v; do v = r.int(lo, hi); while (v % 2); return v; };
const oddPick = (r, lo, hi) => { let v; do v = r.int(lo, hi); while (!(v % 2)); return v; };

export const r2 = [
  (r) => { const a = ten(r, 5, 900); return num(`Count on in 5s: ${a}, ${a + 5}, ${a + 10}, ___`, a + 15, `${a} + 15`, "Add 5 to the last number.", [`${a + 10} + 5 = ${a + 15}.`, `The next number is ${a + 15}.`]); },
  (r) => { const a = ten(r, 200, 995); return num(`Count back in 5s: ${a}, ${a - 5}, ${a - 10}, ___`, a - 15, `${a} - 15`, "Take away 5 from the last number.", [`${a - 10} − 5 = ${a - 15}.`, `The next number is ${a - 15}.`]); },
  (r) => { const a = ten(r, 100, 900), s = seq5(a, 5); return num(`Fill the gap in 5s: ${s[0]}, ${s[1]}, ___, ${s[3]}, ${s[4]}`, s[2], `${s[1]} + 5`, "Add 5 to the number before the gap.", [`${s[1]} + 5 = ${s[2]}.`, `The missing number is ${s[2]}.`]); },
  (r) => { const e = [evenPick(r, 10, 99)]; while (e.length < 2) { const v = evenPick(r, 10, 99); if (!e.includes(v)) e.push(v); } const o = oddPick(r, 10, 99); const who = nm(r); return r.next() < 0.5 ? choice(r, `${who} is looking for an odd number. Which number should ${who} pick?`, o, e, "Look at the ones digit of each number.", ["An odd number ends in 1, 3, 5, 7 or 9.", `${o} ends in ${o % 10}.`, `${o} is odd.`]) : choice(r, `${who} is looking for an even number. Which number should ${who} pick?`, e[0], [o, o + 2], "Look at the ones digit of each number.", ["An even number ends in 0, 2, 4, 6 or 8.", `${e[0]} ends in ${e[0] % 10}.`, `${e[0]} is even.`]); },
  (r) => eo(r, r.int(100, 999)),
  (r) => { const a = r.int(2, 5), b = r.int(2, 5); return num(`${nm(r)} made this array of ${r.pick(["beads", "buttons", "seeds", "coins", "shells"])}. How many are there?`, a * b, `${a} * ${b}`, "Count the items in one row, then count the rows.", [`There are ${a} rows with ${b} dots in each row.`, `${rowsum(a, b)} = ${a * b}.`, `There are ${a * b} dots.`], { figure: dotsSvg(a, b), figureAlt: `An array of ${a} rows with ${b} dots in each row.` }); },
  (r) => { const a = r.int(2, 5), b = r.int(2, 5); if (a === b) return null; return choice(r, `An array has ${a} rows with ${b} dots in each row. Which add sentence matches?`, rowsum(a, b), [rowsum(a, b + 1), `${a} + ${b}`], "Add the number in one row, once for each row.", [`There are ${a} rows, and each row has ${b} dots.`, `So add ${b} a total of ${a} times.`, `${rowsum(a, b)} = ${a * b}.`]); },
  (r) => { const a = r.int(2, 5), b = r.int(2, 5), n = nm(r); const it = r.pick(["muffins", "stickers", "plants", "chairs", "eggs"]); return num(`${n} puts ${a} rows of ${b} ${it} in a box. How many ${it} are in the box?`, a * b, `${a} * ${b}`, "Add the same number again and again.", [`${rowsum(a, b)} = ${a * b}.`, `There are ${a * b} ${it}.`]); },
  (r) => { const a = r.int(2, 4), b = r.int(3, 5); return num(`A rectangle is cut into ${a} rows and ${b} columns of equal squares. How many squares are there?`, a * b, `${a} * ${b}`, "Count the squares in one row, then add the rows.", [`One row has ${b} squares.`, `${rowsum(a, b)} = ${a * b}.`, `There are ${a * b} squares.`], { figure: gridSvg(a, b), figureAlt: `A rectangle cut into ${a} rows and ${b} columns of squares.` }); },
];

export const r3 = [
  (r) => { const a = ten(r, 20, 900) + r.int(1, 4); return num(`Count on in 5s: ${a}, ${a + 5}, ${a + 10}, ___`, a + 15, `${a} + 15`, "The ones digit goes back and forth. Add 5 each time.", [`${a + 10} + 5 = ${a + 15}.`, `The next number is ${a + 15}.`]); },
  (r) => { const a = ten(r, 960, 985), s = seq5(a, 4); return num(`Count on in 5s: ${s.slice(0, 3).join(", ")}, ___`, s[3], `${s[2]} + 5`, "Add 5 to the last number. Watch for 1,000.", [`${s[2]} + 5 = ${s[3]}.`, `The next number is ${s[3]}.`]); },
  (r) => { const a = 100 * r.int(1, 7) + 5 * r.int(0, 19); return num(`Count in 100s: ${a}, ${a + 100}, ${a + 200}, ___`, a + 300, `${a} + 300`, "Which digit changes when you add 100?", ["Adding 100 adds 1 to the hundreds digit.", `${a + 200} + 100 = ${a + 300}.`]); },
  (r) => { const k = r.int(8, 16); return num(`How many jumps of 5 does it take to get from 0 to ${5 * k}?`, k, `${5 * k} // 5`, "Divide by 5, or count in 5s and keep track.", [`Count in 5s until you reach ${5 * k}.`, `${5 * k} ÷ 5 = ${k}.`, `It takes ${k} jumps.`]); },
  (r) => { const a = ten(r, 100, 800), s = seq5(a, 4), bad = s[2] + r.pick([1, 2, 3]); return word(`${nm(r)} counted in 5s: ${s[0]}, ${s[1]}, ${bad}, ${s[3]}. Which number is wrong?`, [String(bad)], "Add 5 each time. Check the ones digit.", [`Counting in 5s, ${s[1]} + 5 = ${s[2]}.`, `${bad} should be ${s[2]}.`, `The wrong number is ${bad}.`]); },
  (r) => { const x = r.int(11, 49), y = r.int(11, 49), t = x + y; return word(`${nm(r)} adds ${x} + ${y}. Is the answer odd or even?`, ODDW(t), "Work out the answer first, then look at its ones digit.", [`${x} + ${y} = ${t}.`, `${t} ends in ${t % 10}.`, `The answer is ${par(t)}.`]); },
  (r) => { const o = oddPick(r, 100, 999), e = []; while (e.length < 3) { const v = evenPick(r, 100, 999); if (!e.includes(v)) e.push(v); } return choice(r, `${nm(r)} is looking for an odd number. Which of these is odd?`, o, e, "Look at the ones digit only.", ["Even numbers end in 0, 2, 4, 6 or 8.", `${o} ends in ${o % 10}.`, `${o} is odd.`]); },
  (r) => { const a = r.int(3, 5), b = r.int(6, 8); return num(`${nm(r)} puts ${b} stickers in each of ${a} rows. How many stickers is that?`, a * b, `${a} * ${b}`, "Add the rows.", [`${rowsum(a, b)} = ${a * b}.`, `That is ${a * b} stickers.`]); },
  (r) => { const a = r.int(3, 5), b = r.int(3, 6); return num(`${a * b} chairs are in ${a} equal rows. How many chairs are in each row?`, b, `${a * b} // ${a}`, "Share the chairs into equal rows.", [`${a * b} ÷ ${a} = ${b}.`, `There are ${b} chairs in each row.`]); },
  (r) => { const a = r.int(2, 4), b = r.int(4, 6), c = r.int(1, 3); return num(`An array has ${a} rows of ${b} dots. ${nm(r)} adds ${c} more ${c === 1 ? "row" : "rows"} of ${b}. How many dots are there now?`, (a + c) * b, `(${a} + ${c}) * ${b}`, "How many rows are there now?", [`${a} + ${c} = ${a + c} rows.`, `${a + c} × ${b} = ${(a + c) * b}.`, `There are ${(a + c) * b} dots.`]); },
  (r) => { const a = r.int(3, 5), b = r.int(4, 6), k = r.int(a, a * b - 2); return num(`${nm(r)} coloured ${k} squares of this ${a} by ${b} grid. How many squares are NOT coloured?`, a * b - k, `${a} * ${b} - ${k}`, "Find the total number of squares first.", [`${a} rows of ${b} make ${a * b} squares.`, `${k} are coloured, so ${a * b} − ${k} = ${a * b - k}.`, `${a * b - k} squares are not coloured.`], { figure: gridSvg(a, b, k), figureAlt: `A rectangle with ${a} rows and ${b} columns. ${k} squares are coloured.` }); },
];

export const r4 = [
  (r) => { const a = ten(r, 100, 900); return num(`Count on in 5s from ${a}. What is the 4th number you say after ${a}?`, a + 20, `${a} + 20`, "Add 5 four times.", [`${a} + 5 = ${a + 5}, then ${a + 10}, ${a + 15}, ${a + 20}.`, `The 4th number is ${a + 20}.`]); },
  (r) => { const a = ten(r, 300, 990); return num(`Count back in 5s from ${a}. Write the number after 5 steps.`, a - 25, `${a} - 25`, "Take away 5 five times, or take away 25.", ["5 steps of 5 is 25.", `${a} − 25 = ${a - 25}.`]); },
  (r) => { const a = ten(r, 200, 800), s = seq5(a, 6); return num(`Fill the gap: ${s[0]}, ${s[1]}, ${s[2]}, ___, ___, ${s[5]}. Type the first missing number.`, s[3], `${s[2]} + 5`, "Find how much the numbers go up by.", ["The numbers go up by 5.", `${s[2]} + 5 = ${s[3]}.`, `The first missing number is ${s[3]}.`]); },
  (r) => { const a = ten(r, 100, 800), s = seq5(a, 4), bad = s[1] + r.pick([-1, 1, 2]); return word(`Dan counts in 5s: ${s[0]}, ${bad}, ${s[2]}, ${s[3]}. Which number does he get wrong?`, [String(bad)], "Add 5 to the first number and compare.", [`${s[0]} + 5 = ${s[1]}.`, `Dan wrote ${bad}.`, `The wrong number is ${bad}.`]); },
  (r) => { const n = r.int(300, 998); return word(`Type odd or even: ${n}`, ODDW(n), "Look at the ones digit.", [`The ones digit of ${n} is ${n % 10}.`, `${n} is ${par(n)}.`]); },
  (r) => { const n = r.int(11, 99), e = n % 2 === 0; return ch4(r, `Why is ${n} ${e ? "even" : "odd"}?`, e ? `It ends in ${n % 10}, an even digit.` : `It ends in ${n % 10}, an odd digit.`, [e ? "It has an odd number of tens." : "It has an even number of tens.", "Big numbers are always even.", e ? "It ends in an odd digit." : "It ends in an even digit."], "Which digit decides if a number is odd or even?", ["Only the ones digit matters.", `${n} ends in ${n % 10}.`, `So ${n} is ${par(n)}.`]); },
  (r) => { const a = r.int(2, 5), b = r.int(3, 5), c = r.int(2, 5); return num(`Tray A has ${a} rows of ${b} muffins. Tray B has ${c} rows of ${b} muffins. How many muffins are on both trays?`, (a + c) * b, `(${a} + ${c}) * ${b}`, "Find each tray, then add the two totals.", [`Tray A: ${a} × ${b} = ${a * b}.`, `Tray B: ${c} × ${b} = ${c * b}.`, `${a * b} + ${c * b} = ${(a + c) * b}.`]); },
  (r) => { const a = r.int(2, 5), b = r.int(4, 6); return ch4(r, `${nm(r)} drew this tile pattern with ${a} rows. How many squares are in it?`, a * b, [a + b, a * b + b, a * b - 1, (a + 1) * b - 1], "Add the squares in each row.", [`${rowsum(a, b)} = ${a * b}.`, `There are ${a * b} squares.`], { figure: gridSvg(a, b), figureAlt: `A rectangle with ${a} rows and ${b} columns of squares.` }); },
  (r) => { const a = r.int(3, 5), b = r.int(4, 8); return num(`Mali says: "I have ${a * b} beads in ${a} equal rows." How many beads are in each row?`, b, `${a * b} // ${a}`, `Think: what number times ${a} makes ${a * b}?`, [`${a} × ${b} = ${a * b}.`, `So ${a * b} ÷ ${a} = ${b}.`, `Each row has ${b} beads.`]); },
  (r) => { const h = r.int(3, 5), s = r.int(4, 8), g = r.int(2, 4), u = r.int(5, 9); return num(`${nm(r)} reads the seat plan. How many seats are in Hall 2?`, g * u, `${g} * ${u}`, "Multiply the rows by the seats in each row.", [`Hall 2 has ${g} rows with ${u} seats in each row.`, `${rowsum(g, u)} = ${g * u}.`, `Hall 2 has ${g * u} seats.`], { table: { header: ["Hall", "Rows", "Seats in each row"], rows: [["Hall 1", String(h), String(s)], ["Hall 2", String(g), String(u)]] } }); },
  (r) => { const a = r.int(3, 5), b = r.int(4, 5); return num(`Ton says: "${a} rows of ${b} dots is ${a} + ${b} = ${a + b}." He is wrong. What is the correct number of dots?`, a * b, `${a} * ${b}`, "Rows of dots means adding the same number again and again.", [`${a} rows of ${b} is ${rowsum(a, b)}.`, `${rowsum(a, b)} = ${a * b}.`, `The correct number is ${a * b}.`]); },
  (r) => { const t = r.int(1, 9); return num(`Write 4 hundreds, ${t} tens and 5 ones as a number. Then count on 3 jumps of 5. What number do you reach?`, 400 + 10 * t + 20, `400 + 10 * ${t} + 5 + 15`, "Make the number first.", [`4 hundreds, ${t} tens and 5 ones = ${400 + 10 * t + 5}.`, "3 jumps of 5 is 15.", `${400 + 10 * t + 5} + 15 = ${400 + 10 * t + 20}.`]); },
  (r) => { const base = 10 * r.int(21, 79) + 6, d = r.int(3, 5); const who = nm(r); return num(`${who} has ${base} stickers and gets 5 more each day for ${d} days. How many stickers does ${who} have then?`, base + 5 * d, `${base} + 5 * ${d}`, `Count on in 5s ${d} times.`, [`${d} days of 5 is ${5 * d}.`, `${base} + ${5 * d} = ${base + 5 * d}.`]); },
  (r) => { const a = r.int(3, 4), c = r.pick([4, 8]); return num(`A box has ${a} rows of ${c} eggs. How many eggs are in 2 boxes?`, 2 * a * c, `2 * ${a} * ${c}`, "Find one box first.", [`One box: ${a} × ${c} = ${a * c}.`, `2 boxes: ${a * c} + ${a * c} = ${2 * a * c}.`]); },
  (r) => { const a = r.int(3, 5), b = r.int(4, 7); return num(`A rectangle is made of ${a} rows of ${b} squares. Each square has sides of 1 cm. What is the perimeter of the rectangle in cm?`, 2 * (a + b), `2 * (${a} + ${b})`, "The perimeter is the distance all the way round.", [`The rectangle is ${b} cm long and ${a} cm wide.`, `${b} + ${a} + ${b} + ${a} = ${2 * (a + b)}.`, `The perimeter is ${2 * (a + b)} cm.`], { figure: gridSvg(a, b), figureAlt: `A rectangle made of ${a} rows of ${b} squares.` }); },
  (r) => { const k = r.int(4, 9); const who = nm(r); return num(`A ticket costs ฿5. ${who} buys ${k} tickets. How many baht does ${who} pay?`, 5 * k, `5 * ${k}`, "Count in 5s.", [`Count in 5s ${k} times.`, `${k} × 5 = ${5 * k}.`, `${who} pays ฿${5 * k}.`]); },
  (r) => { const a = ten(r, 200, 700), s = seq5(a, 6); return ch4(r, `Mali counts in 5s starting at ${s[0]}. Which number does she say?`, s[3], [s[3] + 1, s[3] - 1, s[3] + 3, s[3] + 2], "Add 5 each time and see which number appears.", [`${s[0]}, ${s[1]}, ${s[2]}, ${s[3]}...`, `She says ${s[3]}.`]); },
  (r) => { const ee = 2 * r.int(6, 49) + 10 * 0; const e = ee % 20 === 0 ? ee + 2 : ee; const c = []; while (c.length < 3) { const v = oddPick(r, 10, 99); if (!c.includes(v)) c.push(v); } return ch4(r, `${nm(r)} wants an even number. Which of these numbers is even?`, e, c, "Look at the ones digit of each number, not the tens digit.", ["Even numbers end in 0, 2, 4, 6 or 8.", `${e} ends in ${e % 10}.`, `${e} is even.`]); },
];
