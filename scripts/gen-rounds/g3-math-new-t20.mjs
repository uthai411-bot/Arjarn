// t20: Baht and satang as decimals (money to 2 decimal places)
import { num, word, choice, mc, ch4, nm, two, tbl, once, baht, bw, dec2 } from "./g3-math-new-lib.mjs";

const C = (n) => n.toLocaleString("en-US");
const v = (s) => String(s / 100); // answer text from satang
const money = (s) => `฿${(s / 100).toFixed(2)}`;
const amt = (r, lo = 100, hi = 3000) => {
  let s = r.int(lo, hi);
  s = s - (s % 5); // prices end in 0 or 5 satang
  return s;
};

export const topic = {
  title: "Baht and satang with a decimal point",
  goals: [
    "Write amounts of baht and satang as decimals with 2 decimal places (฿12.05)",
    "Add and subtract money by lining up the decimal points",
    "Multiply a price by a whole number and work out change",
    "Compare, order and round amounts of money",
  ],
  standard: "NC Y4 Maths: solve simple measure and money problems involving fractions and decimals to two decimal places; CCSS 4.MD.2 and 4.NF.6 (money and decimal notation, a Grade 4 extension); money in baht and satang",
  lesson: [
    { type: "text", text: "Thai money has two units: the baht and the satang. There are 100 satang in 1 baht. That is why money is written with a decimal point and TWO digits after it. The digits before the point are the baht. The two digits after the point are the satang. So ฿3.50 means 3 baht and 50 satang." },
    {
      type: "table",
      table: tbl(
        ["Satang", "Baht and satang", "As a decimal"],
        [
          ["5 satang", "0 baht 5 satang", "฿0.05"],
          ["50 satang", "0 baht 50 satang", "฿0.50"],
          ["125 satang", "1 baht 25 satang", "฿1.25"],
          ["1,205 satang", "12 baht 5 satang", "฿12.05"],
        ],
        "From satang to a decimal: divide by 100",
      ),
    },
    { type: "text", text: "To change satang into baht, divide by 100. To change baht into satang, multiply by 100. For example, ฿4.08 is 4 × 100 + 8 = 408 satang. Always write both decimal places for money. ฿3.50 is right and ฿3.5 is untidy. And be careful: ฿4.05 is 4 baht and 5 satang, not 4 baht and 50 satang. The zero holds the place." },
    { type: "example", title: "Write 275 satang in baht", steps: ["Divide by 100: 275 ÷ 100 = 2.75.", "That is 2 baht and 75 satang.", "275 satang = ฿2.75."] },
    { type: "example", title: "Write ฿4.08 in satang", steps: ["4 baht is 4 × 100 = 400 satang.", "Add 8 satang: 400 + 8 = 408.", "฿4.08 = 408 satang."] },
    { type: "text", text: "To add or subtract money, line up the decimal points so that baht sit under baht and satang sit under satang. Then add the satang first. If you get 100 satang or more, exchange 100 satang for 1 baht, just like exchanging 10 ones for a ten." },
    { type: "example", title: "Add ฿12.75 + ฿8.40", steps: ["Satang: 75 + 40 = 115 satang. That is 1 baht and 15 satang. Write 15 and carry 1 baht.", "Baht: 12 + 8 + 1 = 21.", "The total is ฿21.15."] },
    { type: "example", title: "Subtract ฿20.00 − ฿13.65 by counting up", steps: ["From ฿13.65 up to ฿14.00 is 35 satang, or ฿0.35.", "From ฿14.00 up to ฿20.00 is ฿6.", "฿0.35 + ฿6.00 = ฿6.35.", "The change is ฿6.35."] },
    { type: "example", title: "Multiply: 4 notebooks cost ฿7.50 each", steps: ["Split the price: ฿7.50 is 7 baht and 50 satang.", "4 × 7 = 28 baht and 4 × 50 = 200 satang, which is 2 baht.", "28 + 2 = 30.", "The total is ฿30.00."] },
    {
      type: "terms",
      terms: [
        { term: "decimal point", meaning: "The dot that separates the baht from the satang in an amount like ฿3.50." },
        { term: "satang", meaning: "A small Thai coin. 100 satang make 1 baht." },
        { term: "change", meaning: "The money you get back when you pay with more than the price." },
        { term: "round to the nearest baht", meaning: "Give the baht that is closest. 50 satang or more rounds up. 49 satang or less rounds down." },
      ],
    },
    { type: "text", text: "To compare money, look at the baht first. If they are equal, look at the satang. ฿5.40 is bigger than ฿5.04, because 40 satang is more than 4 satang. To round, look at the satang: ฿7.50 rounds up to ฿8 and ฿7.49 rounds down to ฿7." },
    { type: "example", title: "Mali buys a pen for ฿12.50 and a ruler for ฿8.25, and pays with ฿50", steps: ["Total: ฿12.50 + ฿8.25 = ฿20.75.", "Change: ฿50.00 − ฿20.75.", "Count up: ฿20.75 to ฿21.00 is ฿0.25, then ฿21.00 to ฿50.00 is ฿29.", "The change is ฿29.25."] },
    { type: "tip", text: "Common mistakes. (1) Writing ฿4.5 when you mean 4 baht and 5 satang (it is ฿4.05). (2) Adding digits without lining up the points. (3) Thinking 10 satang make a baht: it is 100. (4) Forgetting the carry when the satang add to 100 or more. Check by estimating: ฿12.75 + ฿8.40 is about ฿13 + ฿8 = ฿21, so ฿21.15 is sensible." },
    { type: "text", text: "Go further: a 25-satang coin is a quarter of a baht, because 4 × 25 = 100. How many 25-satang coins make ฿7? Think: there are 4 in every baht, so 7 baht have 7 × 4 = 28 coins. Try it with 50 satang coins too." },
    { type: "think", text: "Why do we always write two digits after the decimal point for money, but not for a length like 2.5 m? What would go wrong if we wrote ฿2.5 and someone read it as 2 baht and 5 satang?" },
  ],
  practice: [
    num("Write 85 satang as baht with a decimal point: ฿___", 0.85, "85/100", "Divide by 100.", ["85 ÷ 100 = 0.85.", "85 satang = ฿0.85."]),
    num("Write 4 baht and 5 satang with a decimal point: ฿___", 4.05, "405/100", "5 satang is 0.05 baht, so the satang digits are 05.", ["4 baht is 4.", "5 satang is 0.05.", "4 baht 5 satang = ฿4.05."]),
    num("How many satang is ฿3.40?", 340, "3 * 100 + 40", "Change the baht into satang, then add the satang.", ["3 baht = 300 satang.", "300 + 40 = 340.", "฿3.40 = 340 satang."], { unit: "satang" }),
    num("฿6.25 + ฿2.50 = ฿___", 8.75, "(625 + 250)/100", "Add the satang first, then the baht.", ["Satang: 25 + 50 = 75.", "Baht: 6 + 2 = 8.", "฿6.25 + ฿2.50 = ฿8.75."]),
    num("฿14.80 + ฿5.35 = ฿___", 20.15, "(1480 + 535)/100", "The satang add to more than 100. Carry 1 baht.", ["Satang: 80 + 35 = 115, which is 1 baht and 15 satang.", "Baht: 14 + 5 + 1 = 20.", "The total is ฿20.15."]),
    num("฿20.00 − ฿7.45 = ฿___", 12.55, "(2000 - 745)/100", "Count up from ฿7.45 to ฿20.", ["฿7.45 to ฿8.00 is ฿0.55.", "฿8.00 to ฿20.00 is ฿12.", "฿0.55 + ฿12 = ฿12.55."]),
    num("฿50.00 − ฿36.75 = ฿___", 13.25, "(5000 - 3675)/100", "Count up from ฿36.75.", ["฿36.75 to ฿37.00 is ฿0.25.", "฿37.00 to ฿50.00 is ฿13.", "฿0.25 + ฿13 = ฿13.25."]),
    num("A pen costs ฿3.50. How many baht do 4 pens cost?", 14, "4 * 350/100", "Multiply: 4 × 3 baht and 4 × 50 satang.", ["4 × ฿3 = ฿12.", "4 × 50 satang = 200 satang = ฿2.", "12 + 2 = 14.", "4 pens cost ฿14.00."], { unit: "baht" }),
    mc("Which amount is the greatest?", ["฿4.05", "฿4.50", "฿0.45", "฿4.15"], 1, "Compare the baht first, then the satang.", ["฿0.45 has the fewest baht.", "The other three have 4 baht. Compare satang: 05, 50 and 15.", "50 satang is the most, so ฿4.50 is the greatest."]),
    mc("Which amount is 7 baht and 8 satang?", ["฿7.80", "฿78.00", "฿7.08", "฿7.008"], 2, "8 satang is 0.08 baht.", ["The baht part is 7.", "8 satang needs two digits: 08.", "7 baht 8 satang = ฿7.08."]),
    num("Round ฿8.65 to the nearest baht. Answer in baht.", 9, "9", "Look at the satang: is it 50 or more?", ["65 satang is more than 50.", "Round up to the next baht.", "฿8.65 rounds to ฿9."], { unit: "baht" }),
    num("A bus ticket costs ฿12.50. How much do 3 tickets cost in baht?", 37.5, "3 * 1250/100", "3 × ฿12 and 3 × 50 satang.", ["3 × 12 = 36.", "3 × 50 satang = 150 satang = ฿1.50.", "36 + 1.50 = 37.50.", "3 tickets cost ฿37.50."], { unit: "baht" }),
    num("Mali buys a pen for ฿12.50 and a ruler for ฿8.25. She pays with ฿50. How much change does she get in baht?", 29.25, "(5000 - 1250 - 825)/100", "Find the total first.", ["Total: 12.50 + 8.25 = ฿20.75.", "Change: ฿50.00 − ฿20.75 = ฿29.25.", "She gets ฿29.25."], { unit: "baht" }),
    num("Ton wrote ฿3.40 + ฿2.80 = ฿5.20. What is the correct total in baht?", 6.2, "(340 + 280)/100", "Did Ton carry the 100 satang?", ["Satang: 40 + 80 = 120, which is 1 baht and 20 satang.", "Baht: 3 + 2 + 1 = 6.", "The correct total is ฿6.20."], { unit: "baht" }),
    num("How many 25-satang coins make ฿7?", 28, "7 * 4", "How many 25-satang coins make 1 baht?", ["4 coins make ฿1.", "7 × 4 = 28.", "28 coins make ฿7."], { unit: "coins" }),
  ],
  check: [
    num("฿15.60 + ฿9.75 = ฿___", 25.35, "(1560 + 975)/100", "Add the satang first and watch the carry.", ["Satang: 60 + 75 = 135, which is 1 baht and 35 satang.", "Baht: 15 + 9 + 1 = 25.", "The total is ฿25.35."]),
    num("A bag costs ฿45.80. Nok pays with ฿50. How much change does she get in baht?", 4.2, "(5000 - 4580)/100", "Count up from ฿45.80 to ฿50.", ["฿45.80 to ฿46.00 is ฿0.20.", "฿46.00 to ฿50.00 is ฿4.", "฿0.20 + ฿4 = ฿4.20."], { unit: "baht" }),
  ],
  quest: "The Night Market Stall",
  story: {
    hook: [
      { who: "narrator", text: "Treasure Isle II has a glowing night market with lanterns everywhere.", mood: "excited" },
      { who: "Win", text: "A lantern costs ฿14.75 and a map case costs ฿6.50.", mood: "curious" },
      { who: "Nok", text: "I only have a ฿20 note. Is that enough for both?", mood: "suspense" },
      { who: "Hoot", text: "Hoo! Careful with those satang!", mood: "curious" },
    ],
    ending: [
      { who: "Nok", text: "Satang first: 75 + 50 is 125. That's 1 baht and 25 satang.", mood: "calm" },
      { who: "Win", text: "Baht: 14 + 6 + 1 = 21. The total is ฿21.25.", mood: "calm" },
      { who: "Nok", text: "So ฿20 is not enough. We need ฿1.25 more!", mood: "excited" },
      { who: "teacher", text: "You lined up the points and carried the baht. Careful and correct!", mood: "excited" },
    ],
  },
  facts: ["The baht was once a unit of weight as well as money. In Thailand, gold is still sold by the baht, which is about 15 grams.", "There are 100 satang in a baht, just as there are 100 cents in a dollar."],
};

export const r2 = [
  (r) => { const s = r.int(1, 99); return num(`Write ${s} satang as baht with a decimal point: ฿___`, s / 100, `${s}/100`, "Divide by 100.", [`${s} ÷ 100 = ${(s / 100).toFixed(2)}.`, `${s} satang = ${money(s)}.`]); },
  (r) => { const b = r.int(2, 30), s = r.int(1, 99); return num(`Write ${b} baht and ${s} satang with a decimal point: ฿___`, (b * 100 + s) / 100, `${b * 100 + s}/100`, "The satang need two digits.", [`${b} baht = ${b}.`, `${s} satang = ${(s / 100).toFixed(2)} baht.`, `${b} baht ${s} satang = ${money(b * 100 + s)}.`]); },
  (r) => { const s = r.int(105, 2999); return num(`How many satang is ${money(s)}?`, s, `${s}`, "Multiply the baht by 100 and add the satang.", [`${Math.floor(s / 100)} baht = ${Math.floor(s / 100) * 100} satang.`, `${Math.floor(s / 100) * 100} + ${s % 100} = ${s}.`], { unit: "satang" }); },
  (r) => { const a = amt(r, 200, 1500), b = amt(r, 100, 1200); if ((a % 100) + (b % 100) >= 100) return null; return num(`${money(a)} + ${money(b)} = ฿___`, (a + b) / 100, `(${a} + ${b})/100`, "Add the satang, then the baht.", [`Satang: ${a % 100} + ${b % 100} = ${(a % 100) + (b % 100)}.`, `Baht: ${Math.floor(a / 100)} + ${Math.floor(b / 100)} = ${Math.floor(a / 100) + Math.floor(b / 100)}.`, `The total is ${money(a + b)}.`]); },
  (r) => { const a = amt(r, 200, 1500), b = amt(r, 100, 1200); if ((a % 100) + (b % 100) < 100) return null; return num(`${money(a)} + ${money(b)} = ฿___`, (a + b) / 100, `(${a} + ${b})/100`, "The satang add to 100 or more. Carry 1 baht.", [`Satang: ${a % 100} + ${b % 100} = ${(a % 100) + (b % 100)}, which is 1 baht and ${(a % 100) + (b % 100) - 100} satang.`, `Baht: ${Math.floor(a / 100)} + ${Math.floor(b / 100)} + 1 = ${Math.floor(a / 100) + Math.floor(b / 100) + 1}.`, `The total is ${money(a + b)}.`]); },
  (r) => { const t = r.pick([2000, 5000, 10000]), a = amt(r, 105, t - 300); return num(`${money(t)} − ${money(a)} = ฿___`, (t - a) / 100, `(${t} - ${a})/100`, "Count up from the smaller amount.", [`${money(t)} − ${money(a)} = ${money(t - a)}.`, `Check: ${money(a)} + ${money(t - a)} = ${money(t)}.`]); },
  (r) => { const a = amt(r, 600, 2500), b = amt(r, 100, 500); if (a % 100 === 0 && b % 100 === 0) return null; return num(`${money(a)} − ${money(b)} = ฿___`, (a - b) / 100, `(${a} - ${b})/100`, "Line up the decimal points and subtract.", [`${money(a)} − ${money(b)} = ${money(a - b)}.`]); },
  (r) => { const p = r.pick([150, 250, 350, 450, 550, 750, 225, 275, 325]), k = r.int(2, 8); const it = r.pick(["pens", "notebooks", "buns", "stickers"]); return num(`${it[0].toUpperCase() + it.slice(1)} cost ${money(p)} each. How many baht do ${k} ${it} cost?`, (p * k) / 100, `${p * k}/100`, "Multiply the baht and the satang separately, or work in satang.", [`${k} × ${p} satang = ${p * k} satang.`, `${p * k} satang = ${money(p * k)}.`], { unit: "baht" }); },
  (r) => { const t = r.pick([2000, 5000, 10000]), a = amt(r, 105, t - 300), n1 = nm(r); return num(`${n1} buys a toy for ${money(a)} and pays with ${money(t)}. How much change does ${n1} get in baht?`, (t - a) / 100, `(${t} - ${a})/100`, "Take the price from the money paid.", [`${money(t)} − ${money(a)} = ${money(t - a)}.`, `The change is ${money(t - a)}.`], { unit: "baht" }); },
  (r) => { const x = r.int(2, 9); const opts = r.shuffle([5, 50, 15, 45, 8, 80]).slice(0, 4).map((c) => x * 100 + c); const best = Math.max(...opts); return choice(r, `Four amounts all have ${x} baht, but different satang. Which amount is the greatest?`, money(best), opts.filter((o) => o !== best).map(money), "Same baht: compare the satang.", [`${opts.map(money).join(", ")}.`, `${money(best)} has the most satang.`]); },
  (r) => { const x = r.int(2, 9); const opts = r.shuffle([5, 50, 15, 45, 8, 80]).slice(0, 4).map((c) => x * 100 + c); const best = Math.min(...opts); return choice(r, `Four amounts all have ${x} baht, but different satang. Which amount is the smallest?`, money(best), opts.filter((o) => o !== best).map(money), "Same baht: compare the satang.", [`${opts.map(money).join(", ")}.`, `${money(best)} has the fewest satang.`]); },
  (r) => { const s = r.int(105, 2995); const rd = Math.round(s / 100); if (s % 100 === 0) return null; return num(`Round ${money(s)} to the nearest baht. Answer in baht.`, rd, `${rd}`, "Look at the satang: 50 or more rounds up.", [`The satang are ${s % 100}.`, s % 100 >= 50 ? "50 or more, so round up." : "Less than 50, so round down.", `${money(s)} rounds to ฿${rd}.`], { unit: "baht" }); },
  (r) => { const a = amt(r, 300, 1500), b = amt(r, 300, 1500), n1 = nm(r); return num(`${n1} buys a book for ${money(a)} and a pencil for ${money(b)}. What is the total cost in baht?`, (a + b) / 100, `(${a} + ${b})/100`, "Add the two prices.", [`${money(a)} + ${money(b)} = ${money(a + b)}.`], { unit: "baht" }); },
  (r) => { const b = r.int(2, 12); return num(`How many 25-satang coins make ฿${b}?`, b * 4, `${b} * 4`, "4 coins of 25 satang make 1 baht.", [`${b} × 4 = ${b * 4}.`, `${b * 4} coins make ฿${b}.`], { unit: "coins" }); },
  (r) => { const s = r.int(11, 94); return num(`How many more satang make ${money(s)} up to ฿1.00?`, 100 - s, `${100 - s}`, "Count up from the satang to 100.", [`100 − ${s} = ${100 - s}.`, `${100 - s} more satang are needed.`], { unit: "satang" }); },
];

export const r3 = [
  (r) => { const a = amt(r, 300, 1200), b = amt(r, 300, 1200), c = amt(r, 100, 800); const t = 10000; return num(`${nm(r)} buys items for ${money(a)}, ${money(b)} and ${money(c)}. What is the total in baht?`, (a + b + c) / 100, `(${a} + ${b} + ${c})/100`, "Add the first two, then add the third.", [`${money(a)} + ${money(b)} = ${money(a + b)}.`, `${money(a + b)} + ${money(c)} = ${money(a + b + c)}.`], { unit: "baht" }); },
  (r) => { const a = amt(r, 300, 1200), b = amt(r, 300, 1200), n1 = nm(r); return num(`${n1} buys two toys costing ${money(a)} and ${money(b)} and pays with a ฿100 note. How much change does ${n1} get in baht?`, (10000 - a - b) / 100, `(10000 - ${a} - ${b})/100`, "Find the total first.", [`Total: ${money(a)} + ${money(b)} = ${money(a + b)}.`, `Change: ฿100.00 − ${money(a + b)} = ${money(10000 - a - b)}.`], { unit: "baht" }); },
  (r) => { const a = amt(r, 105, 1500), b = amt(r, 105, 1500), [n1, n2] = two(r); if (a === b) return null; const hi = a > b ? a : b, lo = a > b ? b : a; return num(`${n1} spends ${money(a)}. ${n2} spends ${money(b)}. How much more does the person who spends more pay, in baht?`, (hi - lo) / 100, `(${hi} - ${lo})/100`, "Subtract the smaller amount from the bigger amount.", [`${money(hi)} − ${money(lo)} = ${money(hi - lo)}.`], { unit: "baht" }); },
  (r) => { const a = amt(r, 105, 1500), t = a + r.pick([5, 15, 25, 35, 45, 55, 75, 95]) + r.int(1, 8) * 100; if (t % 5 !== 0) return null; return num(`${money(a)} + ฿___ = ${money(t)}`, (t - a) / 100, `(${t} - ${a})/100`, "Subtract to find the missing amount.", [`${money(t)} − ${money(a)} = ${money(t - a)}.`, `The missing amount is ${money(t - a)}.`]); },
  (r) => { const k = r.int(3, 6), p = r.pick([150, 250, 325, 450, 125]), n1 = nm(r); return num(`${n1} buys ${k} stickers for ${money(p)} each and pays with a ฿50 note. How much change does ${n1} get in baht?`, (5000 - k * p) / 100, `(5000 - ${k} * ${p})/100`, "Find the cost of the stickers first.", [`${k} × ${money(p)} = ${money(k * p)}.`, `฿50.00 − ${money(k * p)} = ${money(5000 - k * p)}.`], { unit: "baht" }); },
  (r) => { const p = r.pick([150, 250, 350, 450, 125, 225]), k = r.int(2, 6); if ((p * k) % 5 !== 0) return null; return num(`${k} notebooks cost ${money(p * k)} altogether. They cost the same each. How much does one notebook cost in baht?`, p / 100, `${p}/100`, `Think of it in satang. Divide by ${k}.`, [`${money(p * k)} = ${p * k} satang.`, `${p * k} ÷ ${k} = ${p} satang.`, `One notebook costs ${money(p)}.`], { unit: "baht" }); },
  (r) => { const x = r.int(2, 9), n1 = nm(r); const big = x * 100 + 40, small = x * 100 + 4; const truth = r.next() < 0.5; const [p, q] = truth ? [big, small] : [small, big]; return word(`${n1} says ${money(p)} is bigger than ${money(q)}. Is ${n1} right? Type yes or no.`, [truth ? "yes" : "no"], "Same baht: compare the satang. Remember 04 is only 4 satang.", [`Both amounts have ${x} baht.`, `40 satang is more than 4 satang, so ${money(big)} is bigger than ${money(small)}.`, truth ? `${n1} is right.` : `${n1} is not right.`]); },
  (r) => { const s = r.int(3, 9), b = r.int(2, 9); const bad = b * 10 + s; return word(`Pim writes ${b} baht and ${s} satang as ฿${b}.${s}. Is this correct? Type yes or no.`, ["no"], "How many digits should there be after the point?", [`${s} satang is 0.0${s} baht.`, `The correct amount is ฿${b}.0${s}, not ฿${b}.${s}.`, "So Pim is not correct."]); },
  (r) => { const x = r.int(2, 9), s = r.pick([5, 25, 50, 75]); const t = x * 100 + s; return choice(r, `Which is the same as ${t} satang?`, money(t), [`฿${t}.00`, `฿${(t / 10).toFixed(2)}`, `฿${(t / 1000).toFixed(2)}`], "Divide satang by 100.", [`${t} ÷ 100 = ${(t / 100).toFixed(2)}.`, `${t} satang = ${money(t)}.`]); },
  (r) => { const a = r.int(2, 9), b = amt(r, 105, 995); return num(`A rope costs ${money(b)} for each metre. How much do ${a} m cost in baht?`, (b * a) / 100, `${b * a}/100`, "Work in satang, then change to baht.", [`${a} × ${b} satang = ${a * b} satang.`, `${a * b} satang = ${money(a * b)}.`], { unit: "baht" }); },
];

export const r4 = [
  (r) => { const a = amt(r, 200, 2500), b = amt(r, 200, 2500); return num(`Work out ${money(a)} + ${money(b)}. Answer in baht.`, (a + b) / 100, `(${a} + ${b})/100`, "Line up the decimal points.", [`${money(a)} + ${money(b)} = ${money(a + b)}.`], { unit: "baht" }); },
  (r) => { const a = amt(r, 2000, 5000), b = amt(r, 200, 1900); return num(`Work out ${money(a)} − ${money(b)}. Answer in baht.`, (a - b) / 100, `(${a} - ${b})/100`, "Line up the decimal points.", [`${money(a)} − ${money(b)} = ${money(a - b)}.`], { unit: "baht" }); },
  (r) => { const a = amt(r, 105, 1200), b = amt(r, 105, 1200), c = a + b + 1000; return ch4(r, `${nm(r)} buys two things costing ${money(a)} and ${money(b)}. Which is the total?`, money(a + b), [money(a + b + 100), money(a + b - 100), money(Math.abs(a - b))], "Add the satang, then the baht, and carry if needed.", [`${money(a)} + ${money(b)} = ${money(a + b)}.`]); },
  (r) => { const a = amt(r, 105, 1200), b = amt(r, 105, 1200), tot = a + b, wrong = tot + (r.pick([100, -100, 1000])); return word(`Krit says ${money(a)} + ${money(b)} = ${money(wrong)}. Type the correct total in baht.`, [v(tot), dec2(tot)], "Add the satang first. Did Krit carry correctly?", [`${money(a)} + ${money(b)} = ${money(tot)}.`]); },
  (r) => { const p = r.pick([250, 350, 450, 125, 275, 575]), k = r.int(3, 9); return num(`A bun costs ${money(p)}. How much do ${k} buns cost in baht?`, (p * k) / 100, `${p * k}/100`, "Multiply in satang, then change to baht.", [`${k} × ${p} = ${p * k} satang.`, `${p * k} satang = ${money(p * k)}.`], { unit: "baht" }); },
  (r) => { const s = r.int(105, 2995); if (s % 100 === 0 || s % 100 === 50) return null; const rd = Math.round(s / 100); return ch4(r, `What is ${money(s)} rounded to the nearest baht?`, `฿${rd}`, [`฿${rd + 1}`, `฿${rd - 1}`, `฿${Math.floor(s / 100) * 10}`], "Look at the satang: 50 or more rounds up.", [`The satang are ${s % 100}.`, `${money(s)} rounds to ฿${rd}.`]); },
  (r) => { const x = r.int(2, 9), n1 = nm(r), a = x * 100 + 40, b = x * 100 + 4; return word(`${n1} has ${money(a)} and Ton has ${money(b)}. Who has more money? Type ${n1} or Ton.`, [n1], "Same baht: compare the satang.", [`40 satang is more than 4 satang.`, `${money(a)} is bigger than ${money(b)}.`, `${n1} has more.`]); },
  (r) => { const a = amt(r, 105, 1500), t = r.pick([5000, 10000]), n1 = nm(r), k = r.int(2, 3); if (a * k >= t) return null; return num(`${n1} buys ${k} cakes at ${money(a)} each and pays with ${money(t)}. How much change does ${n1} get in baht?`, (t - k * a) / 100, `(${t} - ${k} * ${a})/100`, "Total cost first, then change.", [`${k} × ${money(a)} = ${money(k * a)}.`, `${money(t)} − ${money(k * a)} = ${money(t - k * a)}.`], { unit: "baht" }); },
  (r) => { const x = r.int(2, 9), y = r.int(2, 9); return num(`Work out ${x} × ${y * 10}.`, x * y * 10, `${x} * ${y * 10}`, "Use a times-table fact, then tens.", [`${x} × ${y} = ${x * y}.`, `${x * y} tens = ${x * y * 10}.`]); },
  (r) => { const a = r.int(2000, 5999), b = r.int(1100, 3999); return num(`Work out ${C(a)} + ${C(b)}.`, a + b, `${a} + ${b}`, "Add in columns.", [`${C(a)} + ${C(b)} = ${C(a + b)}.`]); },
  (r) => { const kg = r.pick([1.5, 2.5, 3.5, 4.5, 2.25, 3.75]); const g = Math.round(kg * 1000); return num(`A bag of rice weighs ${kg} kg. How many grams is that?`, g, `${g}`, "1 kg is 1,000 g.", [`${kg} × 1,000 = ${C(g)}.`, `${kg} kg = ${C(g)} g.`], { unit: "g" }); },
  (r) => { const a = r.int(2, 9), s = r.pick([25, 50, 75]), k = r.int(2, 6), n1 = nm(r); return num(`${n1} saves ฿${a}.${s} every week. How much does ${n1} save in ${k} weeks, in baht?`, (a * 100 + s) * k / 100, `${(a * 100 + s) * k}/100`, "Work in satang, then change to baht.", [`${a * 100 + s} satang × ${k} = ${(a * 100 + s) * k} satang.`, `${(a * 100 + s) * k} satang = ${money((a * 100 + s) * k)}.`], { unit: "baht" }); },
];
