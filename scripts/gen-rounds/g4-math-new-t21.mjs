// t21: Imperial units (inches, feet, yards, miles, ounces, pounds, pints, gallons) and approximate metric equivalents
import { num, word, choice, mc, ch4, nm, two, tbl, once, dec, sep } from "./g4-math-new-lib.mjs";

export const topic = {
  title: "Imperial units: inches, pounds and pints",
  goals: [
    "Know the imperial units for length, mass and capacity and how they relate (12 inches in a foot, 16 ounces in a pound, 8 pints in a gallon)",
    "Convert between imperial units using the exact relationships",
    "Use the approximate metric equivalents (1 inch is about 2.5 cm, 1 pound is about 450 g, 1 pint is about 570 ml)",
    "Choose a sensible unit to measure something, and estimate with imperial units",
  ],
  standard: "NC Y5 Maths: understand and use approximate equivalences between metric units and common imperial units such as inches, pounds and pints; solve problems involving converting between units of measure",
  lesson: [
    { type: "text", text: "Most countries use the metric system: metres, grams and litres. But in the United States, and in everyday life in the United Kingdom, you will also meet older imperial units. Thailand uses metric units, but you will see imperial units on TV screens (inches), in recipes, on aeroplanes (feet of height), and in books and films from England and America. It is good to know them." },
    {
      type: "table",
      table: tbl(["Measure", "Imperial units", "Exact relationships"], [["Length", "inch (in), foot (ft), yard (yd), mile", "12 in = 1 ft, 3 ft = 1 yd, 1,760 yd = 1 mile"], ["Mass", "ounce (oz), pound (lb)", "16 oz = 1 lb"], ["Capacity", "fluid ounce, pint, gallon", "20 fluid oz = 1 UK pint, 8 pints = 1 gallon"]], "Imperial units and how they fit together"),
    },
    {
      type: "table",
      table: tbl(["Imperial", "Approximately", "Metric"], [["1 inch", "≈", "2.5 cm"], ["1 foot", "≈", "30 cm"], ["1 mile", "≈", "1.6 km (5 miles ≈ 8 km)"], ["1 pound", "≈", "450 g"], ["1 pint (UK)", "≈", "570 ml"], ["1 gallon", "≈", "4.5 litres"]], "Approximate equivalents. The sign ≈ means 'is about equal to'."),
    },
    { type: "text", text: "The signs ≈ mean the numbers are not exact. 1 inch is really 2.54 cm, so 2.5 cm is close enough for everyday use. The approximate values help you estimate and compare, not measure exactly. A helpful picture: a child's ruler is 12 inches (1 foot) long and about 30 cm. A pint of milk is a bit more than half a litre." },
    { type: "example", title: "How many inches are in 5 feet?", steps: ["1 foot = 12 inches.", "5 feet is 5 groups of 12 inches.", "5 × 12 = 60.", "There are 60 inches in 5 feet."] },
    { type: "example", title: "A bag of flour weighs 3 pounds. How many ounces is that, and about how many grams?", steps: ["1 pound = 16 ounces. 3 × 16 = 48, so the bag weighs 48 ounces.", "1 pound ≈ 450 g, so 3 pounds ≈ 3 × 450 g.", "3 × 450 = 1,350.", "The bag is 48 oz, which is about 1,350 g (1.35 kg)."] },
    { type: "example", title: "A jug holds 2 pints of milk. About how many millilitres is that?", steps: ["1 pint ≈ 570 ml.", "2 pints ≈ 2 × 570 ml.", "2 × 570 = 1,140.", "The jug holds about 1,140 ml, which is a little over 1 litre."] },
    { type: "example", title: "A film screen is 50 inches wide. About how many centimetres is that?", steps: ["1 inch ≈ 2.5 cm.", "50 inches ≈ 50 × 2.5 cm.", "50 × 2 = 100 and 50 × 0.5 = 25, so 100 + 25 = 125.", "The screen is about 125 cm wide."] },
    { type: "terms", terms: [{ term: "imperial units", meaning: "Older units of measure, such as inches, pounds and pints, used in the UK and the USA." }, { term: "metric units", meaning: "Units based on tens, such as centimetres, kilograms and litres." }, { term: "approximately equal (≈)", meaning: "Close to, but not exactly the same as." }, { term: "equivalence", meaning: "A statement that two measures are about the same, such as 1 foot ≈ 30 cm." }] },
    { type: "example", title: "Going the other way: about how many pounds is 900 g?", steps: ["1 pound ≈ 450 g.", "How many 450s are in 900?", "900 ÷ 450 = 2.", "900 g is about 2 pounds."] },
    { type: "tip", text: "Common mistakes. (1) Mixing up the relationships. There are 12 inches in a foot but 16 ounces in a pound and 8 pints in a gallon. Learn them as a set. (2) Multiplying when you should divide. A pound is about 450 g, so a number of grams is a LOT bigger than the same number of pounds. To go from pounds to grams multiply, and to go from grams to pounds divide. (3) Treating ≈ as exact: say 'about'. (4) The US pint is smaller than the UK pint (about 470 ml compared with 570 ml), so check which one a recipe uses." },
    { type: "text", text: "Go further: to estimate in your head, round the equivalents. 1 mile is about 1.6 km, so 10 miles is about 16 km, and 5 miles is about 8 km. A road sign saying 30 miles per hour means about 48 kilometres per hour. A baby that weighs 8 pounds weighs about 8 × 450 g = 3,600 g, or 3.6 kg." },
    { type: "think", text: "Why do you think some people still use pints and pounds, even though the metric system is simpler? Which is easier to convert: 12 inches to feet, or 100 cm to metres? Why?" },
  ],
  practice: [
    num("There are 12 inches in 1 foot. How many inches are in 5 feet?", 60, "5 * 12", "5 groups of 12.", ["5 × 12 = 60.", "5 feet = 60 inches."], { unit: "inches" }),
    num("There are 3 feet in 1 yard. How many feet are in 4 yards?", 12, "4 * 3", "4 groups of 3.", ["4 × 3 = 12.", "4 yards = 12 feet."], { unit: "feet" }),
    num("There are 16 ounces in 1 pound. How many ounces are in 3 pounds?", 48, "3 * 16", "3 groups of 16.", ["3 × 16 = 48.", "3 pounds = 48 ounces."], { unit: "oz" }),
    num("There are 8 pints in 1 gallon. How many pints are in 5 gallons?", 40, "5 * 8", "5 groups of 8.", ["5 × 8 = 40.", "5 gallons = 40 pints."], { unit: "pints" }),
    num("24 inches = ___ feet", 2, "24 // 12", "How many 12s are in 24?", ["24 ÷ 12 = 2.", "24 inches = 2 feet."], { unit: "feet" }),
    num("Use 1 inch ≈ 2.5 cm. About how many centimetres is 10 inches?", 25, "10 * 2.5", "Multiply by 2.5, or double and halve.", ["10 × 2.5 = 25.", "10 inches is about 25 cm."], { unit: "cm" }),
    num("Use 1 foot ≈ 30 cm. About how many centimetres is 4 feet?", 120, "4 * 30", "Multiply by 30.", ["4 × 30 = 120.", "4 feet is about 120 cm."], { unit: "cm" }),
    num("Use 1 pound ≈ 450 g. About how many grams is 3 pounds?", 1350, "3 * 450", "Multiply by 450.", ["3 × 450 = 1,350.", "3 pounds is about 1,350 g."], { unit: "g" }),
    num("Use 1 pint ≈ 570 ml. About how many millilitres is 2 pints?", 1140, "2 * 570", "Double 570.", ["2 × 570 = 1,140.", "2 pints is about 1,140 ml."], { unit: "ml" }),
    num("Use 5 miles ≈ 8 km. About how many kilometres is 15 miles?", 24, "3 * 8", "15 is 3 times 5.", ["15 ÷ 5 = 3, so multiply 8 by 3.", "3 × 8 = 24.", "15 miles is about 24 km."], { unit: "km" }),
    num("Use 1 pound ≈ 450 g. About how many pounds is 900 g?", 2, "900 // 450", "How many 450s fit in 900?", ["900 ÷ 450 = 2.", "900 g is about 2 pounds."], { unit: "pounds" }),
    mc("Which unit is best for measuring the mass of a bag of rice?", ["inches", "pounds", "pints", "miles"], 1, "Mass is how heavy something is.", ["Inches and miles measure length, and pints measure capacity.", "Pounds measure mass.", "Pounds is the best unit."]),
    mc("Which is the longest?", ["1 yard", "2 feet", "30 inches", "1 foot"], 0, "Change them all to inches.", ["1 yard = 36 inches.", "2 feet = 24 inches, 30 inches, and 1 foot = 12 inches.", "36 is the biggest, so 1 yard is the longest."]),
    word("Ton says there are 10 inches in 1 foot. Type the correct number of inches in 1 foot.", ["12", "twelve"], "Think of a ruler.", ["A foot is 12 inches long, like a school ruler.", "The correct number is 12."]),
  ],
  check: [
    num("Use 1 inch ≈ 2.5 cm. About how many centimetres is 30 inches?", 75, "30 * 2.5", "Multiply by 2.5.", ["30 × 2 = 60 and 30 × 0.5 = 15.", "60 + 15 = 75.", "30 inches is about 75 cm."], { unit: "cm" }),
    num("A baby weighs 8 pounds. Use 1 pound ≈ 450 g. About how many grams is that?", 3600, "8 * 450", "Multiply 450 by 8.", ["8 × 450 = 3,600.", "The baby weighs about 3,600 g."], { unit: "g" }),
  ],
  quest: "The Old Sea Chart",
  story: {
    hook: [
      { who: "Hoot", text: "The old sea chart is from England. The distances are in miles!", mood: "curious" },
      { who: "Ton", text: "The first island is 5 miles away. My map shows kilometres.", mood: "curious" },
      { who: "Mali", text: "And the shopkeeper sells flour by the pound.", mood: "curious" },
      { who: "Hoot", text: "Can you turn the old units into ours?", mood: "suspense" },
    ],
    ending: [
      { who: "Mali", text: "5 miles is about 8 kilometres.", mood: "calm" },
      { who: "Ton", text: "And 1 pound of flour is about 450 grams.", mood: "calm" },
      { who: "narrator", text: "The boat sets off. The old chart is no longer a mystery.", mood: "excited" },
      { who: "teacher", text: "You used the equivalents and remembered they are only 'about'. Great thinking!", mood: "excited" },
    ],
  },
  facts: ["The 'foot' was once based on the length of a person's foot, but kings later fixed a standard length so everyone measured the same.", "The word 'mile' comes from the Latin 'mille passus', meaning a thousand paces, which was how far a Roman army marched in 1000 double steps."],
};

const U = {
  inFt: { from: "inches", to: "feet", k: 12 },
};

export const r2 = [
  (r) => { const n = r.int(2, 9); return num(`There are 12 inches in 1 foot. How many inches are in ${n} feet?`, 12 * n, `12 * ${n}`, `${n} groups of 12.`, [`${n} × 12 = ${12 * n}.`], { unit: "inches" }); },
  (r) => { const n = r.int(2, 9); return num(`There are 3 feet in 1 yard. How many feet are in ${n} yards?`, 3 * n, `3 * ${n}`, `${n} groups of 3.`, [`${n} × 3 = ${3 * n}.`], { unit: "feet" }); },
  (r) => { const n = r.int(2, 9); return num(`There are 16 ounces in 1 pound. How many ounces are in ${n} pounds?`, 16 * n, `16 * ${n}`, `${n} groups of 16.`, [`${n} × 16 = ${16 * n}.`], { unit: "oz" }); },
  (r) => { const n = r.int(2, 9); return num(`There are 8 pints in 1 gallon. How many pints are in ${n} gallons?`, 8 * n, `8 * ${n}`, `${n} groups of 8.`, [`${n} × 8 = ${8 * n}.`], { unit: "pints" }); },
  (r) => { const n = r.int(2, 9); return num(`${12 * n} inches = ___ feet`, n, `${n}`, "How many 12s fit in the number?", [`${12 * n} ÷ 12 = ${n}.`], { unit: "feet" }); },
  (r) => { const n = r.int(2, 9); return num(`${16 * n} ounces = ___ pounds`, n, `${n}`, "How many 16s fit in the number?", [`${16 * n} ÷ 16 = ${n}.`], { unit: "pounds" }); },
  (r) => { const n = r.int(2, 9) * 2; return num(`Use 1 inch ≈ 2.5 cm. About how many centimetres is ${n} inches?`, n * 2.5, `${n} * 2.5`, "Multiply by 2.5: double, then add half of the number.", [`${n} × 2.5 = ${n * 2.5}.`, `${n} inches is about ${n * 2.5} cm.`], { unit: "cm" }); },
  (r) => { const n = r.int(2, 9); return num(`Use 1 foot ≈ 30 cm. About how many centimetres is ${n} feet?`, 30 * n, `30 * ${n}`, "Multiply by 30.", [`${n} × 30 = ${30 * n}.`], { unit: "cm" }); },
  (r) => { const n = r.int(2, 9); return num(`Use 1 pound ≈ 450 g. About how many grams is ${n} pounds?`, 450 * n, `450 * ${n}`, "Multiply by 450.", [`${n} × 450 = ${sep(450 * n)}.`], { unit: "g" }); },
  (r) => { const n = r.int(2, 6); return num(`Use 1 pint ≈ 570 ml. About how many millilitres is ${n} pints?`, 570 * n, `570 * ${n}`, "Multiply by 570.", [`${n} × 570 = ${sep(570 * n)}.`], { unit: "ml" }); },
  (r) => { const n = r.int(2, 8); return num(`Use 5 miles ≈ 8 km. About how many kilometres is ${5 * n} miles?`, 8 * n, `${8 * n}`, `${5 * n} is ${n} times 5.`, [`${5 * n} ÷ 5 = ${n}.`, `${n} × 8 = ${8 * n}.`], { unit: "km" }); },
  (r) => { const n = r.int(2, 8); return num(`Use 1 pound ≈ 450 g. About how many pounds is ${450 * n} g?`, n, `${n}`, "How many 450s fit in the number?", [`${sep(450 * n)} ÷ 450 = ${n}.`], { unit: "pounds" }); },
  (r) => { const [a, b, wr] = r.pick([["the length of a classroom", "yards", ["ounces", "pints", "pounds"]], ["the mass of a bag of sugar", "pounds", ["yards", "gallons", "inches"]], ["the capacity of a bottle of milk", "pints", ["inches", "pounds", "miles"]], ["the distance between two towns", "miles", ["ounces", "pints", "pounds"]]]); return choice(r, `Which unit is best for measuring ${a}?`, b, wr, "Is it length, mass or capacity?", [`First decide: is it length, mass or capacity?`, `${b} is the unit that fits ${a}.`]); },
  (r) => { const n = r.int(2, 6); return mc(`Which is longer: ${n} feet or ${12 * n - 6} inches?`, [`${n} feet`, `${12 * n - 6} inches`, "They are the same length"], 0, "Change the feet into inches.", [`${n} feet = ${12 * n} inches.`, `${12 * n} is more than ${12 * n - 6}.`, `${n} feet is longer.`]); },
];

export const r3 = [
  (r) => { const a = r.int(2, 5), b = r.int(1, 11); return num(`How many inches are in ${a} feet ${b} inches?`, 12 * a + b, `12 * ${a} + ${b}`, "Change the feet to inches, then add.", [`${a} × 12 = ${12 * a}.`, `${12 * a} + ${b} = ${12 * a + b}.`], { unit: "inches" }); },
  (r) => { const a = r.int(2, 5), b = r.int(1, 15); return num(`A parcel weighs ${a} pounds ${b} ounces. How many ounces is that altogether?`, 16 * a + b, `16 * ${a} + ${b}`, "1 pound = 16 ounces.", [`${a} × 16 = ${16 * a}.`, `${16 * a} + ${b} = ${16 * a + b}.`], { unit: "oz" }); },
  (r) => { const n = r.int(3, 9) * 12 + r.int(0, 1) * 6; return num(`${n} inches = ___ feet. (Give a decimal if needed.)`, n / 12, `${n} / 12`, "Divide by 12.", [`${n} ÷ 12 = ${n / 12}.`], { unit: "feet" }); },
  (r) => { const n = r.int(4, 9) * 5; return num(`A road is ${n} miles long. Use 5 miles ≈ 8 km. About how long is the road in km?`, (n / 5) * 8, `${n} // 5 * 8`, "Find how many 5-mile groups there are.", [`${n} ÷ 5 = ${n / 5}.`, `${n / 5} × 8 = ${(n / 5) * 8}.`], { unit: "km" }); },
  (r) => { const [x] = two(r), n = r.int(2, 4); return num(`${x} drinks ${n} pints of water in a day. Use 1 pint ≈ 570 ml. About how many litres is that? (Use 1,000 ml = 1 litre.)`, (570 * n) / 1000, `${570 * n} / 1000`, "Find the ml first, then change to litres.", [`${n} × 570 = ${570 * n} ml.`, `${570 * n} ÷ 1000 = ${(570 * n) / 1000} litres.`], { unit: "litres" }); },
  (r) => { const n = r.int(3, 7); return mc(`Which is heavier: ${n} pounds or ${n} kilograms?`, [`${n} pounds`, `${n} kilograms`, "They are the same"], 1, "A pound is about 450 g, less than a kilogram.", [`${n} pounds ≈ ${sep(450 * n)} g.`, `${n} kilograms = ${sep(1000 * n)} g.`, `${n} kilograms is heavier.`]); },
  (r) => { const n = r.int(2, 5); return num(`A recipe needs ${n} pounds of potatoes. Use 1 pound ≈ 450 g. About how many kilograms is that? (1,000 g = 1 kg.)`, (450 * n) / 1000, `${450 * n} / 1000`, "Find the grams first.", [`${n} × 450 = ${450 * n} g.`, `${450 * n} ÷ 1000 = ${(450 * n) / 1000} kg.`], { unit: "kg" }); },
  (r) => { const n = r.int(2, 8) * 10; return num(`A rope is ${n} inches long. Use 1 inch ≈ 2.5 cm. About how many metres is that? (100 cm = 1 m.)`, (n * 2.5) / 100, `${n} * 2.5 / 100`, "Find the cm first, then change to metres.", [`${n} × 2.5 = ${n * 2.5} cm.`, `${n * 2.5} ÷ 100 = ${(n * 2.5) / 100} m.`], { unit: "m" }); },
  (r) => { const n = r.int(4, 10); return num(`A ladder is ${n} feet long. Use 1 foot ≈ 30 cm. About how many metres long is the ladder? (100 cm = 1 m.)`, (n * 30) / 100, `${n * 30} / 100`, "Find the cm first, then change to metres.", [`${n} × 30 = ${n * 30} cm.`, `${n * 30} ÷ 100 = ${(n * 30) / 100} m.`], { unit: "m" }); },
  (r) => { const a = r.int(3, 6); return num(`A tank holds ${a} gallons. How many pints is that, and then about how many millilitres? Give the ml. (1 gallon = 8 pints; 1 pint ≈ 570 ml.)`, a * 8 * 570, `${a * 8 * 570}`, "Change gallons to pints first.", [`${a} × 8 = ${a * 8} pints.`, `${a * 8} × 570 = ${sep(a * 8 * 570)} ml.`], { unit: "ml" }); },
  (r) => { const n = r.int(2, 6); return word(`Nok says ${n} pounds is about ${n * 450 / 1000} grams. What unit should Nok have used? Type the unit.`, ["kilograms", "kg", "kilogram"], "A number as small as that must be in a bigger unit.", [`${n} pounds ≈ ${n * 450} g = ${(n * 450) / 1000} kg.`, "So the unit should be kilograms."]); },
  (r) => { const f = r.int(5, 6), i = r.int(0, 11); return num(`A boy is ${f} feet ${i} inches tall. How many inches tall is he?`, 12 * f + i, `${12 * f + i}`, "Feet to inches, then add.", [`${f} × 12 = ${12 * f}.`, `${12 * f} + ${i} = ${12 * f + i}.`], { unit: "inches" }); },
];

export const r4 = [
  (r) => { const n = r.int(3, 9); return num(`Work out the number of inches in ${n} yards. (1 yard = 3 feet, 1 foot = 12 inches.)`, 36 * n, `36 * ${n}`, "Yards to feet, then feet to inches.", [`${n} × 3 = ${3 * n} feet.`, `${3 * n} × 12 = ${36 * n} inches.`], { unit: "inches" }); },
  (r) => { const n = r.int(3, 9); return num(`How many ounces are in ${n} pounds and 5 ounces?`, 16 * n + 5, `${16 * n + 5}`, "Pounds to ounces, then add.", [`${n} × 16 = ${16 * n}.`, `${16 * n} + 5 = ${16 * n + 5}.`], { unit: "oz" }); },
  (r) => { const n = r.int(4, 12) * 2; return num(`Use 1 inch ≈ 2.5 cm. About how long in cm is a ${n}-inch ruler?`, n * 2.5, `${n} * 2.5`, "Multiply by 2.5.", [`${n} × 2.5 = ${n * 2.5}.`], { unit: "cm" }); },
  (r) => { const n = r.int(2, 8); return num(`Use 1 pound ≈ 450 g. A bag of rice weighs ${n} pounds. About how many grams is that?`, 450 * n, `450 * ${n}`, "Multiply by 450.", [`${n} × 450 = ${sep(450 * n)}.`], { unit: "g" }); },
  (r) => { const n = r.int(2, 9) * 5; return ch4(r, `Use 5 miles ≈ 8 km. About how many kilometres is ${n} miles?`, String((n / 5) * 8), [String(n * 8), String(n / 5), String(n + 8)], "Find how many 5-mile groups fit.", [`${n} ÷ 5 = ${n / 5}.`, `${n / 5} × 8 = ${(n / 5) * 8}.`]); },
  (r) => { const n = r.int(2, 5); return ch4(r, `Which is the best estimate for ${n} pints in millilitres? (1 pint ≈ 570 ml.)`, sep(570 * n), [sep(57 * n), sep(5700 * n), sep(570 + n)], "Multiply by 570.", [`${n} × 570 = ${sep(570 * n)}.`]); },
  (r) => { const n = r.int(2, 6); return ch4(r, `Which of these is about ${n * 30} cm?`, `${n} feet`, [`${n} inches`, `${n} yards`, `${n} miles`], "1 foot is about 30 cm.", [`${n} feet ≈ ${n} × 30 = ${n * 30} cm.`]); },
  (r) => { const [x] = two(r), n = r.int(3, 9); return word(`${x} says that ${n} feet is ${n * 10} inches. Type the correct number of inches.`, [String(n * 12)], "Use 12 inches in 1 foot.", [`${n} × 12 = ${n * 12}.`]); },
  (r) => { const n = r.int(2, 3); return num(`A jug holds ${n} pints. How many more millilitres would you need to make 2 litres? (1 pint ≈ 570 ml.)`, 2000 - 570 * n, `2000 - ${570 * n}`, "Find the ml in the jug, then subtract from 2,000.", [`${n} × 570 = ${570 * n} ml.`, `2,000 − ${570 * n} = ${2000 - 570 * n}.`], { unit: "ml" }); },
  (r) => { const a = r.int(2, 9), b = r.int(2, 9); return num(`Fah is ${a} feet tall. Her cousin is ${a * 12 + b} inches tall. How many inches taller is the cousin?`, b, `${b}`, "Change Fah's height into inches.", [`${a} feet = ${a * 12} inches.`, `${a * 12 + b} − ${a * 12} = ${b}.`], { unit: "inches" }); },
  (r) => { const k = r.int(2, 5); return num(`A brick weighs ${k} pounds. 8 bricks are packed in a box. Use 1 pound ≈ 450 g. About how many kilograms do the bricks weigh? (1,000 g = 1 kg.)`, (k * 8 * 450) / 1000, `${k * 8 * 450} / 1000`, "Find the pounds first.", [`${k} × 8 = ${8 * k} pounds.`, `${8 * k} × 450 = ${sep(8 * k * 450)} g = ${(k * 8 * 450) / 1000} kg.`], { unit: "kg" }); },
  (r) => { const n = r.int(2, 5); return word(`Which is bigger: ${n} litres or ${n} gallons? Type litres or gallons. (1 gallon ≈ 4.5 litres.)`, ["gallons", "gallon"], "A gallon is about 4.5 litres.", [`1 gallon ≈ 4.5 litres, so ${n} gallons ≈ ${n * 4.5} litres.`, `${n * 4.5} is more than ${n}, so gallons is bigger.`]); },
];
