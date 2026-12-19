// t18: Money with a decimal point (baht and satang)
import { num, word, choice, mc, ch4, nm, two } from "./g2-math-new-lib.mjs";

const pad = (n) => String(n).padStart(2, "0");
const B = (satang) => `฿${(satang / 100).toFixed(2)}`; // 275 -> ฿2.75
const V = (satang) => (satang / 100).toFixed(2); // answer text
const PY = (satang) => `${satang} / 100`; // python
const nmx = (r) => nm(r);

export const topic = {
  title: "Baht and satang with a decimal point",
  goals: ["Write baht and satang with a decimal point, such as ฿3.25", "Change satang to baht and baht to satang", "Add and take away amounts of money, and find change", "Compare amounts of money"],
  standard: "NC Y3 Maths: add and subtract amounts of money to give change, using both £ and p in practical contexts (baht and satang here); CCSS 2.MD.8 money problems",
  lesson: [
    { type: "text", text: "In Thailand we use baht (฿) and satang. 100 satang make ฿1." },
    { type: "text", text: "We can write baht and satang with a decimal point. The numbers before the point are baht. The two numbers after the point are satang." },
    { type: "table", table: { header: ["In words", "With a decimal point"], rows: [["3 baht 25 satang", "฿3.25"], ["12 baht 50 satang", "฿12.50"], ["7 baht 5 satang", "฿7.05"], ["50 satang", "฿0.50"]], caption: "Writing money" } },
    { type: "terms", terms: [{ term: "decimal point", meaning: "The dot that separates the baht from the satang." }, { term: "satang", meaning: "A small coin. 100 satang make ฿1." }, { term: "change", meaning: "The money you get back when you pay with too much." }] },
    { type: "example", title: "Write 4 baht 75 satang with a decimal point", steps: ["Baht go before the point: 4.", "Satang go after the point, always with two digits: 75.", "The amount is ฿4.75."] },
    { type: "example", title: "Write 8 baht 5 satang with a decimal point", steps: ["Baht: 8.", "Satang need two digits, so 5 satang is 05.", "The amount is ฿8.05."] },
    { type: "tip", text: "Common mistake: writing 8 baht 5 satang as ฿8.5. That means ฿8.50, which is 50 satang. Always write two digits after the point: ฿8.05." },
    { type: "example", title: "Change 275 satang to baht", steps: ["100 satang = ฿1.", "275 = 200 + 75.", "200 satang = ฿2.", "275 satang = ฿2.75."] },
    { type: "example", title: "Add ฿2.75 and ฿1.50", steps: ["Add the satang: 75 + 50 = 125 satang.", "125 satang = ฿1 and 25 satang.", "Add the baht: 2 + 1 + 1 = 4.", "฿2.75 + ฿1.50 = ฿4.25."] },
    { type: "example", title: "Find the change from ฿10 for a bun that costs ฿6.40", steps: ["From ฿6.40 up to ฿7.00 is 60 satang.", "From ฿7 up to ฿10 is ฿3.", "60 satang + ฿3 = ฿3.60.", "The change is ฿3.60."] },
    { type: "example", title: "Which is more: ฿3.40 or ฿3.04?", steps: ["Both have 3 baht.", "Compare the satang: 40 and 04.", "40 satang is more than 4 satang.", "฿3.40 is more."] },
    { type: "text", text: "Thai coins are worth 25 satang, 50 satang, ฿1, ฿2, ฿5 and ฿10. Make an amount by adding the coins." },
    { type: "think", text: "Is ฿2.50 the same as ฿2.5? What do you think the last 0 does?" },
  ],
  practice: [
    mc("Which one is 5 baht 20 satang?", ["฿5.20", "฿5.02", "฿0.52"], 0, "Baht go before the point and satang go after it.", ["The baht number is 5, so it is written before the point.", "The satang number is 20, written after the point.", "5 baht 20 satang is ฿5.20."]),
    num("How many satang are in ฿2.50?", 250, "2 * 100 + 50", "Change the baht to satang first.", ["฿2 is 200 satang.", "200 + 50 = 250.", "฿2.50 is 250 satang."]),
    num("Write 175 satang in baht. ฿___", "1.75", "175 / 100", "175 = 100 + 75.", ["100 satang = ฿1.", "75 satang left over.", "175 satang = ฿1.75."]),
    num("฿2.75 + ฿1.50 = ฿___", "4.25", "2.75 + 1.50", "Add the satang first.", ["75 + 50 = 125 satang = ฿1.25.", "2 + 1 + 1 = 4 baht.", "฿2.75 + ฿1.50 = ฿4.25."]),
    num("฿5.00 − ฿1.25 = ฿___", "3.75", "5 - 1.25", "Count up from ฿1.25 to ฿5.00.", ["฿1.25 up to ฿2.00 is 75 satang.", "฿2.00 up to ฿5.00 is ฿3.", "฿3.75."]),
    num("A bun costs ฿6.40. Mali pays ฿10. How much change does she get? ฿___", "3.60", "10 - 6.40", "Count up from ฿6.40 to ฿10.", ["฿6.40 to ฿7 is 60 satang.", "฿7 to ฿10 is ฿3.", "The change is ฿3.60."]),
    mc("Which amount is the biggest?", ["฿3.04", "฿0.34", "฿3.40"], 2, "Compare the baht first, then the satang.", ["฿3.04 and ฿3.40 have 3 baht. ฿0.34 has 0 baht.", "40 satang is more than 4 satang.", "฿3.40 is the biggest."]),
    num("Ton buys 2 stickers. Each costs ฿1.50. How much does he pay? ฿___", "3.00", "2 * 1.50", "Add the price two times.", ["฿1.50 + ฿1.50.", "50 + 50 = 100 satang = ฿1.", "1 + 1 + 1 = 3. He pays ฿3.00."]),
  ],
  check: [
    num("฿3.60 + ฿2.45 = ฿___", "6.05", "3.60 + 2.45", "Add the satang first.", ["60 + 45 = 105 satang = ฿1.05.", "3 + 2 + 1 = 6 baht.", "฿3.60 + ฿2.45 = ฿6.05."]),
    num("A kite costs ฿7.50. Ana pays ฿10. How much change does she get? ฿___", "2.50", "10 - 7.50", "Count up from ฿7.50 to ฿10.", ["฿7.50 to ฿8 is 50 satang.", "฿8 to ฿10 is ฿2.", "The change is ฿2.50."]),
  ],
  quest: "The Night Market Shopping Spree",
  story: {
    hook: [
      { who: "Mali", text: "At the night market, a bun costs ฿6.40!" },
      { who: "Ton", text: "What does the point in the price mean?" },
      { who: "Dot", text: "I pay ฿10. How much will I get back?" },
    ],
    ending: [
      { who: "Mali", text: "Baht before the point, satang after it." },
      { who: "Ton", text: "From ฿6.40 up to ฿7 is 60 satang. Then ฿3 more." },
      { who: "Dot", text: "I get ฿3.60 change. Thank you, shopkeeper!" },
      { who: "teacher", text: "You counted on to find change. That is a great shop skill.", mood: "excited" },
    ],
  },
  facts: ["Thai coins include 25 satang and 50 satang, as well as ฿1, ฿2, ฿5 and ฿10.", "The word baht is also an old Thai word for a unit of weight."],
};

const names = (r) => nm(r);
// amounts in satang (multiples of 5)
const amt = (r, lo, hi) => 5 * r.int(Math.ceil(lo / 5), Math.floor(hi / 5));
const cn = (s) => `${Math.floor(s / 100)} baht ${s % 100} satang`;

export const r2 = [
  (r) => { const b = r.int(1, 49), s = r.int(1, 99); return num(`Write ${b} baht ${s} satang with a decimal point. ฿___`, V(b * 100 + s), PY(b * 100 + s), "Satang always have two digits after the point.", [`Baht: ${b}. Satang: ${pad(s)}.`, `The amount is ${B(b * 100 + s)}.`]); },
  (r) => { const x = amt(r, 105, 995); return num(`How many satang are in ${B(x)}?`, x, `${x}`, "Change the baht to satang, then add the satang.", [`${Math.floor(x / 100)} baht is ${Math.floor(x / 100) * 100} satang.`, `${Math.floor(x / 100) * 100} + ${x % 100} = ${x}.`, `${B(x)} is ${x} satang.`]); },
  (r) => { const x = r.int(101, 999); return num(`Write ${x} satang in baht. ฿___`, V(x), PY(x), "100 satang make ฿1.", [`${x} = ${Math.floor(x / 100) * 100} + ${x % 100}.`, `${Math.floor(x / 100)} baht and ${x % 100} satang.`, `${x} satang = ${B(x)}.`]); },
  (r) => { const b = r.int(2, 30), s = r.int(1, 99); const x = b * 100 + s; const wr = s < 10 ? [`฿${b}.${s}`, `฿${s}.${pad(b)}`, `฿${b}${s}.00`] : [`฿${s}.${pad(b)}`, `฿${b + s}.00`, `฿${b}${s}.00`]; return choice(r, `Which amount is ${cn(x)}?`, B(x), wr.filter((w) => w !== B(x)), "Baht go before the point. Satang go after it with two digits.", [`${b} baht goes before the point.`, `${s} satang goes after the point as ${pad(s)}.`, `The amount is ${B(x)}.`]); },
  (r) => { const a = amt(r, 105, 495), b = amt(r, 105, 495); return num(`${B(a)} + ${B(b)} = ฿___`, V(a + b), `${a + b} / 100`, "Add the satang first, then the baht.", [`${a % 100} + ${b % 100} = ${a % 100 + b % 100} satang.`, `${Math.floor(a / 100)} + ${Math.floor(b / 100)} baht, plus any extra baht.`, `${B(a)} + ${B(b)} = ${B(a + b)}.`]); },
  (r) => { const a = amt(r, 505, 995), b = amt(r, 105, 495); return num(`${B(a)} − ${B(b)} = ฿___`, V(a - b), `${a - b} / 100`, "Count up from the small amount to the big amount.", [`Take away ${B(b)} from ${B(a)}.`, `${a} − ${b} = ${a - b} satang.`, `${B(a)} − ${B(b)} = ${B(a - b)}.`]); },
  (r) => { const n = nmx(r), cost = amt(r, 105, 895), pay = cost < 500 ? 5 : 10; const pb = pay * 100; return num(`${n} buys a snack for ${B(cost)} and pays with a ฿${pay} coin. How much change does ${n} get? ฿___`, V(pb - cost), `${pb - cost} / 100`, "Count up from the cost to the money you paid.", [`${B(pb)} − ${B(cost)} = ${B(pb - cost)}.`, `The change is ${B(pb - cost)}.`]); },
  (r) => { const a = r.int(1, 12), b = r.int(1, 12), c = r.int(5, 95); const x = [a * 100 + 4, b * 100 + 40, c + 300]; const vals = [`${B(r.pick([205, 340, 404]))}`]; const A = amt(r, 105, 995), Bb = amt(r, 105, 995), C = amt(r, 105, 995); if (A === Bb || A === C || Bb === C) return null; const mx = Math.max(A, Bb, C); return choice(r, "Which amount is the biggest?", B(mx), [A, Bb, C].filter((v) => v !== mx).map(B), "Compare the baht first, then the satang.", [`${B(A)}, ${B(Bb)} and ${B(C)}.`, `${B(mx)} is the biggest.`]); },
  (r) => { const f = r.int(1, 4), t = r.int(1, 3), q = r.int(1, 3), n = nmx(r); const total = f * 100 + t * 50 + q * 25; return num(`${n} has ${f} one-baht coin${f > 1 ? "s" : ""}, ${t} 50-satang coin${t > 1 ? "s" : ""} and ${q} 25-satang coin${q > 1 ? "s" : ""}. How much money is that? ฿___`, V(total), `${total} / 100`, "Change each kind of coin to satang, then add.", [`${f} × 100 = ${f * 100}, ${t} × 50 = ${t * 50}, ${q} × 25 = ${q * 25}.`, `${f * 100} + ${t * 50} + ${q * 25} = ${total} satang.`, `${total} satang = ${B(total)}.`]); },
];

export const r3 = [
  (r) => { const a = amt(r, 205, 595), b = amt(r, 105, 395), n = nmx(r); return num(`${n} buys a drink for ${B(a)} and a biscuit for ${B(b)}. How much does ${n} spend? ฿___`, V(a + b), `${a + b} / 100`, "Add the two prices.", [`${B(a)} + ${B(b)} = ${B(a + b)}.`, `${n} spends ${B(a + b)}.`]); },
  (r) => { const p = amt(r, 105, 395), k = r.int(2, 4), n = nmx(r); return num(`One pencil costs ${B(p)}. How much do ${k} pencils cost? ฿___`, V(p * k), `${p * k} / 100`, "Add the price again and again.", [`${k} × ${p} satang = ${p * k} satang.`, `${p * k} satang = ${B(p * k)}.`, `${k} pencils cost ${B(p * k)}.`]); },
  (r) => { const a = amt(r, 105, 395), b = amt(r, 105, 395), n = nmx(r), pay = 20; const t = a + b; return num(`${n} buys items for ${B(a)} and ${B(b)} and pays with a ฿${pay} note. How much change does ${n} get? ฿___`, V(pay * 100 - t), `${pay * 100 - t} / 100`, "Add the prices, then find the change.", [`${B(a)} + ${B(b)} = ${B(t)}.`, `${B(pay * 100)} − ${B(t)} = ${B(pay * 100 - t)}.`]); },
  (r) => { const a = amt(r, 105, 395), b = amt(r, 405, 895), n = nmx(r); return num(`A bag costs ${B(b)} and a hat costs ${B(a)}. How much more does the bag cost? ฿___`, V(b - a), `${b - a} / 100`, "Take the small price from the big price.", [`${B(b)} − ${B(a)} = ${B(b - a)}.`, `The bag costs ${B(b - a)} more.`]); },
  (r) => { const a = amt(r, 105, 495), tot = Math.ceil((a + 100) / 100) * 100 + 200; return num(`${B(a)} + ฿___ = ${B(tot)}`, V(tot - a), `${tot - a} / 100`, "Count up from the first amount to the total.", [`${B(tot)} − ${B(a)} = ${B(tot - a)}.`, `The missing amount is ${B(tot - a)}.`]); },
  (r) => { const x = r.int(105, 995), n = nmx(r); const wrongAns = `${Math.floor(x / 10)}.${x % 10}`; return word(`${n} says ${x} satang is ฿${(x / 10).toFixed(1)}. Type the correct amount in baht, like 2.75.`, [V(x), (x / 100).toString()], "100 satang make ฿1.", [`${x} = ${Math.floor(x / 100) * 100} + ${x % 100}.`, `${x} satang = ${B(x)}.`]); },
  (r) => { const a = amt(r, 105, 395), b = amt(r, 105, 395), c = amt(r, 105, 395); return num(`A juice costs ${B(a)}, a bun costs ${B(b)} and a banana costs ${B(c)}. How much is one of each? ฿___`, V(a + b + c), `${a + b + c} / 100`, "Add the three prices.", [`${B(a)} + ${B(b)} = ${B(a + b)}.`, `${B(a + b)} + ${B(c)} = ${B(a + b + c)}.`]); },
  (r) => { const x = amt(r, 205, 995), n = nmx(r); return choice(r, `${n} sees a price of ${B(x)}. Which amount is the same?`, `${x} satang`, [`${Math.floor(x / 10)} satang`, `${x * 10} satang`, `${Math.floor(x / 100) + (x % 100)} satang`], "100 satang make ฿1.", [`${B(x)} is ${Math.floor(x / 100)} baht and ${x % 100} satang.`, `${Math.floor(x / 100)} × 100 = ${Math.floor(x / 100) * 100}.`, `${Math.floor(x / 100) * 100} + ${x % 100} = ${x} satang.`]); },
  (r) => { const h = amt(r, 105, 295), n = nmx(r); const tot = 2 * h; return num(`${n} pays ${B(tot)} for 2 snacks that cost the same. How much does one snack cost? ฿___`, V(h), `${h} / 100`, "Share the total into two equal parts.", [`${B(tot)} ÷ 2 = ${B(h)}.`, `One snack costs ${B(h)}.`]); },
  (r) => { const a = r.int(4, 9), b = amt(r, 5, 95), n = nmx(r); const t = a * 100 + b; return num(`${n} has ${B(t)}. ${n} spends ${B(100 * 2)}. How much money is left? ฿___`, V(t - 200), `${t - 200} / 100`, "Take away ฿2.", [`${B(t)} − ฿2.00 = ${B(t - 200)}.`]); },
];

export const r4 = [
  (r) => { const b = r.int(1, 99), s = r.int(1, 9); return num(`Write ${b} baht ${s} satang with a decimal point. ฿___`, V(b * 100 + s), PY(b * 100 + s), "Satang need two digits.", [`${s} satang is written ${pad(s)}.`, `${b} baht ${s} satang = ${B(b * 100 + s)}.`]); },
  (r) => { const x = r.int(201, 999); return num(`Type the number of satang in ${B(x)}.`, x, `${x}`, "Change the baht to satang first.", [`${Math.floor(x / 100)} baht = ${Math.floor(x / 100) * 100} satang.`, `${Math.floor(x / 100) * 100} + ${x % 100} = ${x}.`]); },
  (r) => { const a = amt(r, 305, 895), b = amt(r, 305, 895); return num(`${B(a)} + ${B(b)} = ฿___`, V(a + b), `${a + b} / 100`, "Add the satang, then the baht.", [`${B(a)} + ${B(b)} = ${B(a + b)}.`]); },
  (r) => { const a = amt(r, 805, 1995), b = amt(r, 205, 795); return num(`${B(a)} − ${B(b)} = ฿___`, V(a - b), `${a - b} / 100`, "Count up from the small amount.", [`${B(a)} − ${B(b)} = ${B(a - b)}.`]); },
  (r) => { const p = amt(r, 305, 895), n = nmx(r), pay = 20; return num(`${n} buys a toy for ${B(p)} and pays with a ฿${pay} note. How much change does ${n} get? ฿___`, V(pay * 100 - p), `${pay * 100 - p} / 100`, "Count on from the price to ฿20.", [`${B(pay * 100)} − ${B(p)} = ${B(pay * 100 - p)}.`]); },
  (r) => { const b = r.int(1, 9), s = r.int(1, 9); const x = b * 100 + s; return ch4(r, `Which amount is ${b} baht ${s} satang?`, B(x), [`฿${b}.${s}0`, `฿${s}.${pad(b)}`, `฿${b}${s}.00`], "Satang need two digits after the point.", [`${s} satang is 0${s}.`, `${B(x)} is ${b} baht ${s} satang.`]); },
  (r) => { const a = amt(r, 105, 395), b = amt(r, 405, 895), tot = a + b; return num("Using the price list, how much do a notebook and a ruler cost together? ฿___", V(tot), `${tot} / 100`, "Add the two prices from the table.", [`${B(a)} + ${B(b)} = ${B(tot)}.`], { table: { header: ["Item", "Price"], rows: [["Ruler", B(a)], ["Notebook", B(b)]] } }); },
  (r) => { const a = amt(r, 105, 395), k = r.int(3, 6); return num(`A pen costs ${B(a)}. How much do ${k} pens cost? ฿___`, V(a * k), `${a * k} / 100`, "Add the price several times, or multiply.", [`${k} × ${a} = ${a * k} satang.`, `${a * k} satang = ${B(a * k)}.`]); },
  (r) => { const h = 2 * r.int(2, 9), n = nmx(r); return num(`${n} has ฿${h}.50. ${n} gives half of the money to a friend. How much does the friend get? ฿___`, V(h * 50 + 25), `(${h} * 100 + 50) / 2 / 100`, "Half of ฿" + h + " is easy. Then half of 50 satang.", [`Half of ฿${h} is ฿${h / 2}.`, "Half of 50 satang is 25 satang.", `The friend gets ${B(h * 50 + 25)}.`]); },
  (r) => { const k = r.int(3, 8), n = nmx(r); return num(`${n} counts 50-satang coins in 50s: 50, 100, 150, ... ${n} has ${k} coins. How many satang is that?`, 50 * k, `50 * ${k}`, "Count in 50s.", [`${k} × 50 = ${50 * k}.`, `${n} has ${50 * k} satang.`]); },
  (r) => { const p = r.int(2, 9), n = nmx(r); return num(`A stamp costs ฿${p}.50. ${n} buys 2 stamps. How much is that in baht?`, V(2 * p * 100 + 100), `2 * ${p}.5`, `Double ฿${p}.50.`, [`Two ฿${p} make ฿${2 * p}.`, "Two 50-satang amounts make ฿1.", `฿${2 * p} + ฿1 = ${B(2 * p * 100 + 100)}.`]); },
  (r) => { const x = amt(r, 505, 995), y = amt(r, 105, 395); const who = nmx(r); const wrong = x + y + 10; return word(`${who} works out ${B(x)} + ${B(y)} and gets ${B(wrong)}. Type the correct total in baht, like 4.25.`, [V(x + y), ((x + y) / 100).toString()], "Add the satang carefully.", [`${B(x)} + ${B(y)} = ${B(x + y)}.`, `The correct total is ${V(x + y)}.`]); },
  (r) => { const a = amt(r, 105, 495), b = amt(r, 105, 495); const t = 1000; return ch4(r, `${nmx(r)} spends ${B(a)} and ${B(b)} and pays with ฿10. Which is the change?`, B(t - a - b), [B(t - a - b + 100), B(t - a - b - 100), B(a + b)], "Add the prices first, then subtract from ฿10.", [`${B(a)} + ${B(b)} = ${B(a + b)}.`, `฿10.00 − ${B(a + b)} = ${B(t - a - b)}.`]); },
  (r) => { const x = r.int(2, 9); return num(`Mali has ฿10. A pencil costs ฿${x}.50. How many satang does Mali have left after buying one pencil?`, 1000 - (x * 100 + 50), `1000 - ${x * 100 + 50}`, "Change the money to satang or count up to ฿10.", [`฿10 − ฿${x}.50 = ฿${((1000 - x * 100 - 50) / 100).toFixed(2)}.`, `That is ${1000 - x * 100 - 50} satang.`]); },
  (r) => { const a = r.pick([3, 4, 8]), k = r.int(3, 9), n = nmx(r); return num(`${n} buys ${k} packs of stickers at ฿${a} each. How many baht does ${n} pay?`, a * k, `${a} * ${k}`, "Use your times table.", [`${k} × ${a} = ${a * k}.`, `${n} pays ฿${a * k}.`]); },
];
