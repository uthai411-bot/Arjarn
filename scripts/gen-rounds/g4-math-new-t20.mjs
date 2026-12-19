// t20: Scaling (by whole numbers and simple fractions) and simple rates
import { num, word, choice, mc, ch4, nm, two, fx, tbl, once, dec, sep } from "./g4-math-new-lib.mjs";

export const topic = {
  title: "Scaling and simple rates",
  goals: [
    "Scale a quantity up or down by a whole number or a simple fraction, such as a recipe for more or fewer people",
    "Find a unit rate, such as the price of one item or the distance in one hour",
    "Use a unit rate to find a different total",
    "Compare two offers by finding the cost of one",
  ],
  standard: "NC Y5 Maths: solve problems involving multiplication and division, including scaling by simple fractions and problems involving simple rates; CCSS 4.OA.2 (multiplication as scaling)",
  lesson: [
    { type: "text", text: "To SCALE something means to make it bigger or smaller by multiplying everything in the same way. A recipe for 4 people can be scaled up to feed 12 people by multiplying every amount by 3, because 12 is 3 times 4. It can be scaled down for 2 people by taking half of every amount. The scale factor is the number you multiply by." },
    {
      type: "table",
      table: tbl(["", "Recipe for 4", "For 12 (× 3)", "For 2 (half)"], [["Rice", "300 g", "900 g", "150 g"], ["Eggs", "2", "6", "1"], ["Water", "600 ml", "1,800 ml", "300 ml"]], "Scaling a recipe: every amount changes in the same way"),
    },
    { type: "example", title: "A recipe for 8 people uses 600 g of rice. How much rice for 6 people?", steps: ["Scale down: 6 is three quarters of 8, but it is easier to find the rice for 2 people first.", "8 people ÷ 4 = 2 people, so 600 g ÷ 4 = 150 g for 2 people.", "6 people is 3 times as many as 2 people, so 150 g × 3 = 450 g.", "The recipe needs 450 g of rice for 6 people. In fractions, 6 people is [[3/4]] of 8 people, and [[3/4]] of 600 is 450."] },
    { type: "text", text: "A scale factor can be a fraction. 'Half as long' means the length is multiplied by [[1/2]]. 'A third as tall' means the height is multiplied by [[1/3]], so you divide by 3. 'Three quarters as much' means you divide by 4 and then multiply by 3." },
    { type: "example", title: "A tree is 24 m tall. A young tree is a third as tall. How tall is the young tree?", steps: ["A third as tall means multiply by [[1/3]].", "[[1/3]] of 24 = 24 ÷ 3.", "24 ÷ 3 = 8.", "The young tree is 8 m tall."] },
    { type: "text", text: "A RATE compares two different kinds of things. We use the word 'per', which means 'for each'. ฿8 per pen means each pen costs ฿8. 60 km per hour means the car goes 60 km in each hour. Rates stay steady, so you can scale them." },
    { type: "terms", terms: [{ term: "scale factor", meaning: "The number you multiply every amount by when you scale something up or down." }, { term: "rate", meaning: "A comparison of two different things, such as baht and kilograms, or kilometres and hours." }, { term: "unit rate", meaning: "The rate for exactly one of something, such as the cost of 1 pen or the distance in 1 hour." }, { term: "per", meaning: "A word that means 'for each' or 'in each', as in 'metres per second'." }] },
    { type: "example", title: "5 pens cost ฿40. How much do 8 pens cost?", steps: ["First find the unit rate: the price of 1 pen.", "฿40 ÷ 5 = ฿8 for 1 pen.", "Now scale up: 8 pens cost 8 × ฿8 = ฿64.", "Check: 8 pens is more than 5 pens, so the cost should be more than ฿40. ฿64 is sensible."] },
    { type: "example", title: "A train travels 240 km in 3 hours at a steady speed. How far does it travel in 5 hours?", steps: ["Find the distance in 1 hour: 240 km ÷ 3 = 80 km per hour.", "In 5 hours it travels 5 × 80 km = 400 km.", "The train's speed is 80 km per hour (80 km/h).", "In 5 hours it travels 400 km."] },
    { type: "example", title: "Which is the better buy: 3 notebooks for ฿45, or 5 notebooks for ฿70?", steps: ["Find the price of ONE notebook for each offer.", "Offer 1: ฿45 ÷ 3 = ฿15 each.", "Offer 2: ฿70 ÷ 5 = ฿14 each.", "฿14 is less than ฿15, so 5 notebooks for ฿70 is the better buy."] },
    { type: "tip", text: "Common mistakes. (1) Adding instead of scaling: if 3 cakes need 6 eggs, 6 cakes need 12 eggs (6 × 2), not 9 eggs (6 + 3). Both numbers must be multiplied by the same factor. (2) Dividing the wrong way round. If 5 pens cost ฿40, one pen costs ฿40 ÷ 5, NOT 5 ÷ 40. The answer for 1 pen is smaller than the total. (3) Forgetting that a rate must stay steady. A runner cannot keep a sprint speed for a whole hour." },
    { type: "text", text: "Go further: the unit rate can be turned around. If a machine makes 12 cups in 3 minutes, it makes 4 cups per minute. It also takes [[1/4]] of a minute, which is 15 seconds, to make 1 cup. Both are true. Choose the one that helps you answer the question." },
    { type: "think", text: "A shop sells 2 mangoes for ฿30 and 5 mangoes for ฿70. Which is cheaper per mango? How could you check using the cost of one mango?" },
  ],
  practice: [
    num("A recipe for 4 people uses 300 g of rice. How much rice for 12 people? Answer in grams.", 900, "300 * 3", "12 is 3 times 4.", ["12 ÷ 4 = 3, so multiply by 3.", "300 × 3 = 900.", "12 people need 900 g."], { unit: "g" }),
    num("A recipe for 4 people uses 600 ml of water. How much water for 2 people, in ml?", 300, "600 // 2", "2 is half of 4.", ["Half of 600 is 300.", "2 people need 300 ml."], { unit: "ml" }),
    num("A tree is 24 m tall. A young tree is a third as tall. How tall is the young tree, in metres?", 8, "24 // 3", "A third means divide by 3.", ["24 ÷ 3 = 8.", "The young tree is 8 m tall."], { unit: "m" }),
    num("A path is 40 m long. A smaller path is half as long. How long is the smaller path, in metres?", 20, "40 // 2", "Half means divide by 2.", ["40 ÷ 2 = 20.", "The smaller path is 20 m long."], { unit: "m" }),
    num("A recipe for 8 people uses 600 g of rice. How much rice for 2 people, in grams?", 150, "600 // 4", "2 people is a quarter of 8 people.", ["8 ÷ 2 = 4, so divide by 4.", "600 ÷ 4 = 150."], { unit: "g" }),
    num("A recipe for 8 people uses 600 g of rice. How much rice for 6 people, in grams?", 450, "600 // 8 * 6", "Find the rice for 1 person first, or use 2 people.", ["600 ÷ 8 = 75 g for 1 person.", "75 × 6 = 450.", "6 people need 450 g."], { unit: "g" }),
    num("5 pens cost ฿40. What is the cost of 1 pen, in baht?", 8, "40 // 5", "Divide the total cost by the number of pens.", ["40 ÷ 5 = 8.", "1 pen costs ฿8."], { unit: "baht" }),
    num("5 pens cost ฿40. How much do 8 pens cost, in baht?", 64, "40 // 5 * 8", "Find the cost of 1 pen first.", ["1 pen costs 40 ÷ 5 = 8.", "8 × 8 = 64.", "8 pens cost ฿64."], { unit: "baht" }),
    num("A train goes 240 km in 3 hours at a steady speed. How many kilometres does it go in 1 hour?", 80, "240 // 3", "Divide the distance by the time.", ["240 ÷ 3 = 80.", "The speed is 80 km per hour."], { unit: "km" }),
    num("A train goes 80 km every hour. How far does it go in 5 hours, in kilometres?", 400, "80 * 5", "Multiply the distance in 1 hour by 5.", ["5 × 80 = 400.", "The train goes 400 km."], { unit: "km" }),
    num("3 notebooks cost ฿45. What is the cost of 1 notebook, in baht?", 15, "45 // 3", "Divide the cost by the number of notebooks.", ["45 ÷ 3 = 15.", "1 notebook costs ฿15."], { unit: "baht" }),
    mc("Which is the better buy: 3 notebooks for ฿45, or 5 notebooks for ฿70?", ["3 for ฿45", "5 for ฿70", "They cost the same per notebook", "You cannot tell"], 1, "Find the cost of 1 notebook in each offer.", ["฿45 ÷ 3 = ฿15 each.", "฿70 ÷ 5 = ฿14 each.", "฿14 is cheaper, so 5 for ฿70 is the better buy."]),
    num("A machine makes 12 cups in 3 minutes. How many cups does it make in 8 minutes?", 32, "12 // 3 * 8", "Find the cups in 1 minute first.", ["12 ÷ 3 = 4 cups per minute.", "8 × 4 = 32.", "It makes 32 cups."]),
    word("Ton says that if 3 cakes need 6 eggs, then 6 cakes need 9 eggs. Is he right? Type yes or no.", ["no"], "Scale both numbers by the same factor.", ["6 cakes is 2 times 3 cakes, so multiply the eggs by 2.", "6 × 2 = 12 eggs, not 9.", "Ton is not right."]),
  ],
  check: [
    num("4 packs of rice cost ฿180. How much do 7 packs cost, in baht?", 315, "180 // 4 * 7", "Find the cost of 1 pack first.", ["180 ÷ 4 = 45 for 1 pack.", "7 × 45 = 315.", "7 packs cost ฿315."], { unit: "baht" }),
    num("A recipe for 6 people needs 480 g of flour. How much flour is needed for 9 people, in grams?", 720, "480 // 6 * 9", "Find the flour for 1 person, or use 3 people.", ["480 ÷ 6 = 80 g for 1 person.", "9 × 80 = 720.", "9 people need 720 g."], { unit: "g" }),
  ],
  quest: "The Market Day Challenge",
  story: {
    hook: [
      { who: "Hoot", text: "The market stall has two offers on mangoes.", mood: "calm" },
      { who: "Ton", text: "2 mangoes for ฿30, or 5 mangoes for ฿70!", mood: "curious" },
      { who: "Mali", text: "We need to feed 12 hungry sailors, too.", mood: "curious" },
      { who: "Hoot", text: "Which offer is cheaper, and how many do we need?", mood: "suspense" },
    ],
    ending: [
      { who: "Mali", text: "One mango costs ฿15 in the first offer.", mood: "calm" },
      { who: "Ton", text: "And ฿14 in the second. The 5-for-฿70 offer wins!", mood: "excited" },
      { who: "narrator", text: "The seller laughs and wraps the mangoes.", mood: "calm" },
      { who: "teacher", text: "You found the cost of ONE to compare fairly. Very smart shopping!", mood: "excited" },
    ],
  },
  facts: ["The fastest land animal, the cheetah, can run about 100 kilometres per hour for a short burst, but it cannot keep that speed up for long.", "Supermarkets in many countries show a 'unit price', such as the price per kilogram, so you can compare different pack sizes."],
};

const goods = [["notebooks", "notebook"], ["pens", "pen"], ["bananas", "banana"], ["pencils", "pencil"], ["stickers", "sticker"], ["rulers", "ruler"]];

export const r2 = [
  (r) => { const k = r.int(2, 5), b = r.int(2, 6) * 50, p = r.pick([2, 4, 6]); return num(`A recipe for ${p} people uses ${b} g of flour. How much flour is needed for ${p * k} people, in grams?`, b * k, `${b} * ${k}`, `${p * k} is ${k} times ${p}.`, [`${p * k} ÷ ${p} = ${k}, so multiply by ${k}.`, `${b} × ${k} = ${b * k}.`], { unit: "g" }); },
  (r) => { const b = r.int(2, 6) * 100, p = r.pick([4, 6, 8]); return num(`A recipe for ${p} people uses ${b} ml of milk. How much milk is needed for ${p / 2} people, in ml?`, b / 2, `${b} // 2`, "Half as many people needs half as much.", [`Half of ${b} is ${b / 2}.`], { unit: "ml" }); },
  (r) => { const t = r.int(2, 9) * 6, k = r.pick([2, 3, 6]); return num(`A tree is ${t} m tall. A young tree is [[1/${k}]] as tall. How tall is the young tree, in metres?`, t / k, `${t} // ${k}`, `[[1/${k}]] means divide by ${k}.`, [`${t} ÷ ${k} = ${t / k}.`], { unit: "m" }); },
  (r) => { const [x] = two(r), [gs, g] = r.pick(goods), n = r.int(3, 9), c = r.int(4, 12); return num(`${n} ${gs} cost ฿${n * c}. What is the cost of 1 ${g}, in baht?`, c, `${n * c} // ${n}`, "Divide the total cost by the number of items.", [`${n * c} ÷ ${n} = ${c}.`, `1 ${g} costs ฿${c}.`], { unit: "baht" }); },
  (r) => { const [gs, g] = r.pick(goods), n = r.int(3, 6), c = r.int(4, 12), m = r.int(7, 12); return num(`${n} ${gs} cost ฿${n * c}. How much do ${m} ${gs} cost, in baht?`, m * c, `${n * c} // ${n} * ${m}`, `Find the cost of 1 ${g} first.`, [`${n * c} ÷ ${n} = ${c} for 1 ${g}.`, `${m} × ${c} = ${m * c}.`], { unit: "baht" }); },
  (r) => { const s = r.int(3, 9) * 10, h = r.int(2, 6); return num(`A bus travels ${s * h} km in ${h} hours at a steady speed. How many km does it travel in 1 hour?`, s, `${s * h} // ${h}`, "Divide the distance by the number of hours.", [`${s * h} ÷ ${h} = ${s}.`, `The speed is ${s} km per hour.`], { unit: "km" }); },
  (r) => { const s = r.int(3, 9) * 10, h = r.int(3, 8); return num(`A bus travels ${s} km every hour. How far does it travel in ${h} hours, in kilometres?`, s * h, `${s} * ${h}`, "Multiply the speed by the hours.", [`${h} × ${s} = ${s * h}.`], { unit: "km" }); },
  (r) => { const [gs] = r.pick(goods), a = r.int(2, 5), c = r.int(8, 15), b = a + r.int(2, 4); const p2 = (c - 1) * b; return choice(r, `Which is the better buy: ${a} ${gs} for ฿${a * c}, or ${b} ${gs} for ฿${p2}?`, `${b} for ฿${p2}`, [`${a} for ฿${a * c}`, "They cost the same per item", "You cannot tell"], "Find the cost of 1 in each offer.", [`฿${a * c} ÷ ${a} = ฿${c} each.`, `฿${p2} ÷ ${b} = ฿${c - 1} each.`, `฿${c - 1} is cheaper, so ${b} for ฿${p2} is the better buy.`]); },
  (r) => { const c = r.int(3, 6), m = r.int(2, 5), t = r.int(4, 9); return num(`A machine makes ${c * m} cups in ${m} minutes. How many cups does it make in ${t} minutes?`, c * t, `${c} * ${t}`, "Find the cups made in 1 minute first.", [`${c * m} ÷ ${m} = ${c} cups per minute.`, `${t} × ${c} = ${c * t}.`]); },
  (r) => { const a = r.int(2, 5), e = r.int(2, 4), k = r.int(2, 4); return num(`${a} cakes need ${a * e} eggs. How many eggs do ${a * k} cakes need?`, a * k * e, `${a * k * e}`, `${a * k} cakes is ${k} times as many as ${a} cakes.`, [`Multiply the eggs by ${k}: ${a * e} × ${k} = ${a * k * e}.`]); },
  (r) => { const [x] = two(r), k = r.pick([2, 3, 4, 5]), l = r.int(3, 9) * k; return num(`${x}'s pencil is ${l} cm long. A stub is [[1/${k}]] as long. How long is the stub, in cm?`, l / k, `${l} // ${k}`, `Divide by ${k}.`, [`${l} ÷ ${k} = ${l / k}.`], { unit: "cm" }); },
  (r) => { const c = r.int(3, 9) * 25, n = r.int(2, 4); return num(`1 kg of rice costs ฿${c}. How much does ${n} kg cost, in baht?`, c * n, `${c} * ${n}`, "A rate: multiply the price of 1 kg.", [`${n} × ${c} = ${c * n}.`], { unit: "baht" }); },
];

export const r3 = [
  (r) => { const p = r.pick([4, 6, 8]), b = r.int(3, 9) * 40; const q = (p * 3) / 2; return num(`A recipe for ${p} people uses ${b} g of flour. How much flour is needed for ${q} people, in grams?`, (b * 3) / 2, `${b} * 3 / 2`, `${q} people is one and a half times ${p} people.`, [`Half of ${b} is ${b / 2}.`, `${b} + ${b / 2} = ${b + b / 2}.`], { unit: "g" }); },
  (r) => { const p = r.pick([4, 8, 12]), b = r.int(2, 8) * 60; const q = (p * 3) / 4; return num(`A recipe for ${p} people uses ${b} g of sugar. How much sugar is needed for ${q} people, in grams?`, (b * 3) / 4, `${b} * 3 / 4`, `${q} people is three quarters of ${p} people.`, [`${b} ÷ 4 = ${b / 4}.`, `${b / 4} × 3 = ${(3 * b) / 4}.`], { unit: "g" }); },
  (r) => { const n = r.int(3, 8), c = r.int(7, 19), m = r.int(11, 19); return num(`${n} bottles of juice cost ฿${n * c}. How much do ${m} bottles cost, in baht?`, m * c, `${n * c} // ${n} * ${m}`, "Find the cost of 1 bottle first.", [`${n * c} ÷ ${n} = ${c}.`, `${m} × ${c} = ${m * c}.`], { unit: "baht" }); },
  (r) => { const s = r.int(4, 9) * 10 + 5, h = r.int(3, 5); const d = s * h; return num(`A cyclist rides ${d} km in ${h} hours at a steady speed. How far does the cyclist ride in 2 hours, in kilometres?`, s * 2, `${d} // ${h} * 2`, "Find the distance in 1 hour first.", [`${d} ÷ ${h} = ${s} km per hour.`, `2 × ${s} = ${2 * s}.`], { unit: "km" }); },
  (r) => { const s = r.int(4, 9) * 10, d = s * r.int(4, 8); return num(`A boat goes at ${s} km per hour. How many hours does it take to go ${d} km?`, d / s, `${d} // ${s}`, "How many 'speeds' fit in the distance?", [`${d} ÷ ${s} = ${d / s}.`, `It takes ${d / s} hours.`], { unit: "hours" }); },
  (r) => { const a = r.int(3, 5), c = r.int(12, 20), b = a * 2 + r.int(0, 1), cheapB = r.int(0, 1) === 1; const cb = c - r.int(1, 2); const pa = cheapB ? a * c : a * cb, pb = cheapB ? b * cb : b * c; const win = cheapB ? "Offer B" : "Offer A"; return choice(r, `Offer A: ${a} mangoes for ฿${pa}. Offer B: ${b} mangoes for ฿${pb}. Which offer is cheaper per mango?`, win, [cheapB ? "Offer A" : "Offer B", "They are the same per mango", "You cannot tell"], "Find the price of 1 mango in each offer.", [`Offer A: ${pa} ÷ ${a} = ${pa / a}.`, `Offer B: ${pb} ÷ ${b} = ${pb / b}.`, `${win} is cheaper per mango.`]); },
  (r) => { const x = r.int(2, 4), y = r.int(3, 6), k = r.int(2, 5); return num(`${x} pens and ${y} pencils make one set. How many pencils are in ${k * 3} sets?`, y * k * 3, `${y * k * 3}`, "Each set has the same number of pencils.", [`${k * 3} × ${y} = ${y * k * 3}.`]); },
  (r) => { const [x] = two(r), n = r.int(3, 6), c = r.int(8, 14), extra = r.int(5, 20); return num(`${n} tickets cost ฿${n * c}. ${x} buys ${n * 2} tickets and a ฿${extra} snack. How much does ${x} spend altogether, in baht?`, 2 * n * c + extra, `${2 * n * c} + ${extra}`, "Double the tickets, then add the snack.", [`${n * 2} tickets cost 2 × ${n * c} = ${2 * n * c}.`, `${2 * n * c} + ${extra} = ${2 * n * c + extra}.`], { unit: "baht" }); },
  (r) => { const k = r.pick([2, 3, 4]), t = r.int(3, 9) * k; return num(`A rope is ${t} m long. A second rope is [[1/${k}]] as long. How many metres shorter is the second rope?`, t - t / k, `${t} - ${t} // ${k}`, "Find the second rope, then take it from the first.", [`${t} ÷ ${k} = ${t / k} m.`, `${t} − ${t / k} = ${t - t / k}.`], { unit: "m" }); },
  (r) => { const c = r.int(4, 9), m = r.int(3, 6), t = m * r.int(2, 4); return num(`A tap fills ${c * m} litres in ${m} minutes. How many minutes does it take to fill ${c * t} litres?`, t, `${t}`, "Find the litres in 1 minute first.", [`${c * m} ÷ ${m} = ${c} litres per minute.`, `${c * t} ÷ ${c} = ${t}.`], { unit: "minutes" }); },
  (r) => { const [x, y] = two(r), a = r.int(3, 6), c = r.int(10, 18); return num(`${x} buys ${a} books for ฿${a * c}. ${y} buys twice as many of the same book. How much more does ${y} pay than ${x}, in baht?`, a * c, `${a * c}`, "Twice as many costs twice as much.", [`${y} buys ${2 * a} books for ${2 * a * c}.`, `${2 * a * c} − ${a * c} = ${a * c}.`], { unit: "baht" }); },
  (r) => { const a = r.int(2, 5), e = r.int(2, 4), k = r.int(2, 3), c = r.int(2, 5); return num(`${a} loaves need ${a * e} cups of flour. A baker makes ${a * k} loaves a day for ${c} days. How many cups of flour are needed?`, a * k * e * c, `${a * k * e * c}`, "Find the flour for one day, then for all days.", [`${a * k} loaves need ${k} × ${a * e} = ${k * a * e} cups a day.`, `${k * a * e} × ${c} = ${a * k * e * c}.`]); },
];

export const r4 = [
  (r) => { const k = r.int(3, 9), b = r.int(12, 40) * 5, p = r.pick([4, 6]); return num(`A recipe for ${p} people uses ${b} g of rice. How much rice is needed for ${p * k} people, in grams?`, b * k, `${b} * ${k}`, "Multiply every amount by the scale factor.", [`${p * k} ÷ ${p} = ${k}.`, `${b} × ${k} = ${b * k}.`], { unit: "g" }); },
  (r) => { const p = r.pick([8, 12]), b = r.int(2, 9) * 60; const q = (p * 3) / 4; return num(`A recipe for ${p} people uses ${b} ml of coconut milk. How much is needed for ${q} people, in ml?`, (b * 3) / 4, `${b} * 3 / 4`, "Find a quarter, then three quarters.", [`${b} ÷ 4 = ${b / 4}.`, `${b / 4} × 3 = ${(3 * b) / 4}.`], { unit: "ml" }); },
  (r) => { const n = r.int(4, 9), c = r.int(11, 29), m = r.int(11, 19); return num(`${n} kg of mangoes cost ฿${n * c}. How much do ${m} kg cost, in baht?`, m * c, `${n * c} // ${n} * ${m}`, "Find the price of 1 kg first.", [`${n * c} ÷ ${n} = ${c} baht per kg.`, `${m} × ${c} = ${m * c}.`], { unit: "baht" }); },
  (r) => { const s = r.int(5, 12) * 10, h = r.int(3, 8); return num(`A van goes ${s * h} km in ${h} hours at a steady speed. How far will it go in ${h + 2} hours at the same speed, in kilometres?`, s * (h + 2), `${s * h} // ${h} * ${h + 2}`, "Find the speed first.", [`${s * h} ÷ ${h} = ${s} km per hour.`, `${h + 2} × ${s} = ${s * (h + 2)}.`], { unit: "km" }); },
  (r) => { const a = r.int(2, 6), c = r.int(10, 20), b = a + r.int(2, 4), d = c - r.int(1, 3); const ua = c, ub = d; return ch4(r, `Shop A sells ${a} cartons of milk for ฿${a * ua}. Shop B sells ${b} cartons for ฿${b * ub}. Which shop is cheaper per carton?`, "Shop B", ["Shop A", "They cost the same", "Not enough information"], "Find the price of 1 carton at each shop.", [`Shop A: ${a * ua} ÷ ${a} = ${ua}.`, `Shop B: ${b * ub} ÷ ${b} = ${ub}.`, `${ub} is less than ${ua}, so Shop B is cheaper.`]); },
  (r) => { const s = r.int(3, 9) * 10, h = r.int(3, 9), d = s * h; return ch4(r, `A truck goes ${d} km in ${h} hours. Which of these is its speed?`, `${s} km per hour`, [`${d * h} km per hour`, `${d + h} km per hour`, `${h} km per hour`], "Speed is distance divided by time.", [`${d} ÷ ${h} = ${s}.`, `The speed is ${s} km per hour.`]); },
  (r) => { const [x] = two(r), a = r.int(3, 6), c = r.int(12, 25); return word(`${x} says 'if ${a} books cost ฿${a * c}, then ${a * 2} books cost ฿${a * c + a}'. Type the correct cost in baht of ${a * 2} books.`, [String(2 * a * c)], "Double the books means double the cost.", [`${a * 2} is twice ${a}, so the cost is twice ${a * c}.`, `2 × ${a * c} = ${2 * a * c}.`]); },
  (r) => { const c = r.int(3, 9) * 5, n = r.int(2, 5), p = r.int(2, 5); return num(`Tickets cost ฿${c} each. A group buys ${n * p} tickets and gets ฿${n * 10} off. How much does the group pay, in baht?`, n * p * c - n * 10, `${n * p * c} - ${n * 10}`, "Find the full price, then take the discount away.", [`${n * p} × ${c} = ${n * p * c}.`, `${n * p * c} − ${n * 10} = ${n * p * c - n * 10}.`], { unit: "baht" }); },
  (r) => { const x = r.int(10, 29), n = r.int(2, 6), tenths = x * 10 + 5, p = dec(tenths * 10, 2, true); return num(`1 kg of grapes costs ฿${p}. How much do ${n} kg cost, in baht?`, dec(tenths * n, 1), `${tenths / 10} * ${n}`, "Multiply the price of 1 kg by the number of kilograms.", [`${n} × ${p} = ${dec(tenths * n * 10, 2, true)}.`], { unit: "baht" }); },
  (r) => { const k = r.int(3, 8), a = r.int(6, 15), c = r.int(2, 5); return num(`Mali has ${a} stickers. Ben has ${k} times as many. Each sticker costs ฿${c}. How much do all of Ben's stickers cost, in baht?`, k * a * c, `${k} * ${a} * ${c}`, "Find Ben's stickers first.", [`${k} × ${a} = ${k * a} stickers.`, `${k * a} × ${c} = ${k * a * c}.`], { unit: "baht" }); },
  (r) => { const m = r.int(3, 9), t = r.int(3, 8), c = r.int(3, 6); return num(`A machine fills ${m} bottles in ${t} minutes. In ${t * c} minutes it fills ___ bottles.`, m * c, `${m * c}`, `${t * c} minutes is ${c} times ${t} minutes.`, [`${t * c} ÷ ${t} = ${c}.`, `${m} × ${c} = ${m * c}.`]); },
  (r) => { const a = r.int(3, 8), b = r.int(2, 5); return num(`A rope makes ${a} loops in 1 metre. How many loops are in ${b * 10} metres?`, a * b * 10, `${a * b * 10}`, "Multiply the loops in 1 metre.", [`${b * 10} × ${a} = ${a * b * 10}.`]); },
];
