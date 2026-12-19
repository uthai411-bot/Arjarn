// t22: Volume (counting unit cubes) and capacity (litres and millilitres)
import { num, word, choice, mc, ch4, nm, two, tbl, once, dec, sep, cuboidSvg, jugSvg } from "./g4-math-new-lib.mjs";

const cub = (l, w, h) => ({ figure: cuboidSvg(l, w, h), figureAlt: `A cuboid made of small cubes: ${l} cubes long, ${w} cubes deep and ${h} cubes high.` });
const jug = (cap, k, n, capLab) => ({ figure: jugSvg(capLab, k / n, ""), figureAlt: `A jug that holds ${capLab} when full. The water level is at ${k} of ${n} equal marks.` });

export const topic = {
  title: "Volume and capacity",
  goals: [
    "Explain that volume is the amount of space a solid takes up, and measure it by counting 1 cm³ cubes",
    "Find the volume of a cuboid by counting cubes in a layer and multiplying by the number of layers",
    "Use litres and millilitres, convert between them and read jug scales",
    "Estimate the capacity of everyday containers",
  ],
  standard: "NC Y5 Maths: estimate volume (e.g. using 1 cm³ blocks to build cuboids, including cubes) and capacity (e.g. using water); convert between litres and millilitres; CCSS 5.MD.3-4 (volume measured by counting unit cubes)",
  lesson: [
    { type: "text", text: "Area tells you how much flat surface a shape covers. VOLUME tells you how much SPACE a solid takes up. To measure volume we use cubes. A cube with sides of 1 cm is a 1 cm cube, and it has a volume of 1 cubic centimetre, written 1 cm³. The volume of a solid is the number of 1 cm cubes it takes to build it." },
    { type: "figure", svg: cuboidSvg(4, 3, 2), alt: "A cuboid made of 1 cm cubes. It is 4 cubes long, 3 cubes deep and 2 cubes high." },
    { type: "text", text: "Counting every single cube takes a long time and you cannot see the cubes at the back. Use layers. This cuboid is 4 cubes long and 3 cubes deep. One layer on the bottom has 4 × 3 = 12 cubes. The cuboid is 2 layers high, so it has 2 layers of 12 cubes: 12 × 2 = 24 cubes. Its volume is 24 cm³." },
    { type: "example", title: "Find the volume of a cuboid that is 5 cm long, 2 cm wide and 3 cm high", steps: ["The bottom layer has 5 × 2 = 10 cubes.", "There are 3 layers because the cuboid is 3 cm high.", "10 × 3 = 30.", "The volume is 30 cm³."] },
    { type: "example", title: "Different shapes, the same volume", steps: ["A cuboid 4 cm × 3 cm × 2 cm has 12 × 2 = 24 cm³.", "A cuboid 6 cm × 4 cm × 1 cm has 24 × 1 = 24 cm³.", "A cuboid 12 cm × 2 cm × 1 cm has 24 × 1 = 24 cm³.", "All three have a volume of 24 cm³, but they look very different. Volume only counts how much space is filled."] },
    { type: "text", text: "CAPACITY is how much a container can hold, such as water in a bottle. We measure capacity in litres (l) and millilitres (ml). 1 litre = 1,000 millilitres. A small spoonful is about 5 ml, a drinking glass is about 250 ml, a big bottle of water is 1 litre or 1.5 litres, and a bucket is about 10 litres." },
    { type: "table", table: tbl(["Container", "Sensible capacity"], [["Teaspoon", "about 5 ml"], ["Cup", "about 250 ml"], ["Water bottle", "about 1 l"], ["Bucket", "about 10 l"], ["Fish tank", "about 100 l"]], "Estimating capacity with everyday containers") },
    { type: "example", title: "Change 2.5 litres to millilitres, and 3,400 ml to litres", steps: ["1 litre = 1,000 ml. To go from litres to millilitres, multiply by 1,000.", "2.5 × 1,000 = 2,500, so 2.5 litres = 2,500 ml.", "To go from millilitres to litres, divide by 1,000.", "3,400 ÷ 1,000 = 3.4, so 3,400 ml = 3.4 litres."] },
    { type: "example", title: "A 1.5 litre bottle is used to fill cups that hold 250 ml. How many cups can be filled?", steps: ["Change the litres to millilitres: 1.5 × 1,000 = 1,500 ml.", "Divide by the size of one cup: 1,500 ÷ 250.", "250 × 6 = 1,500, so 1,500 ÷ 250 = 6.", "The bottle fills 6 cups."] },
    { type: "terms", terms: [{ term: "volume", meaning: "The amount of space a solid takes up, measured in cubic units such as cm³." }, { term: "capacity", meaning: "How much a container can hold, measured in litres and millilitres." }, { term: "cubic centimetre (cm³)", meaning: "The volume of a cube with 1 cm sides." }, { term: "layer", meaning: "One flat level of cubes in a cuboid." }] },
    { type: "text", text: "Here is a surprising link between the two. A cube 10 cm long, 10 cm wide and 10 cm high has a volume of 10 × 10 × 10 = 1,000 cm³. It can hold exactly 1 litre of water. So 1 litre = 1,000 cm³, and 1 ml of water takes up 1 cm³." },
    { type: "tip", text: "Common mistakes. (1) Counting only the cubes you can see. Always count a whole layer and multiply by the number of layers. (2) Adding the lengths instead of multiplying: a 5 × 2 × 3 cuboid has volume 30, not 10. (3) Confusing area and volume: area is in cm² (flat squares), volume is in cm³ (cubes). (4) Reading a jug scale from the wrong line: look at what each small mark is worth first." },
    { type: "text", text: "Go further: you can find a missing side. A cuboid has a volume of 60 cm³. Its bottom layer is 5 cm by 4 cm, which is 20 cm². How high is it? The number of layers is 60 ÷ 20 = 3, so it is 3 cm high." },
    { type: "think", text: "A tall thin box and a short wide box both hold 1 litre. How can that be? Draw two different cuboids that each have a volume of 1,000 cm³." },
  ],
  practice: [
    num("A cuboid is made of 1 cm cubes. One layer has 12 cubes and there are 2 layers. What is the volume in cm³?", 24, "12 * 2", "Multiply the cubes in one layer by the number of layers.", ["12 × 2 = 24.", "The volume is 24 cm³."], { unit: "cm³" }),
    num("A cuboid is 4 cubes long and 3 cubes deep. How many cubes are in one layer?", 12, "4 * 3", "Length times depth.", ["4 × 3 = 12.", "There are 12 cubes in one layer."]),
    num("A cuboid is 5 cm long, 2 cm wide and 3 cm high. What is its volume in cm³?", 30, "5 * 2 * 3", "One layer is 5 × 2 cubes.", ["5 × 2 = 10 cubes in a layer.", "10 × 3 = 30.", "The volume is 30 cm³."], { unit: "cm³" }),
    num("A cube has sides of 3 cm. What is its volume in cm³?", 27, "3 * 3 * 3", "A cube is as long as it is wide and high.", ["3 × 3 = 9 cubes in one layer.", "9 × 3 = 27.", "The volume is 27 cm³."], { unit: "cm³" }),
    num("A cuboid is 4 cm by 3 cm by 2 cm. A second cuboid is 6 cm by 4 cm by 1 cm. How many cm³ is the volume of the second cuboid?", 24, "6 * 4 * 1", "One layer is 6 × 4.", ["6 × 4 = 24 in a layer.", "There is only 1 layer.", "The volume is 24 cm³."], { unit: "cm³" }),
    num("1 litre = ___ millilitres", 1000, "1000", "Think of 'milli' meaning one thousandth.", ["There are 1,000 ml in 1 litre."], { unit: "ml" }),
    num("3 litres = ___ millilitres", 3000, "3 * 1000", "Multiply by 1,000.", ["3 × 1,000 = 3,000.", "3 litres = 3,000 ml."], { unit: "ml" }),
    num("4,500 ml = ___ litres", 4.5, "4500 / 1000", "Divide by 1,000.", ["4,500 ÷ 1,000 = 4.5.", "4,500 ml = 4.5 litres."], { unit: "litres" }),
    num("2.5 litres = ___ ml", 2500, "2.5 * 1000", "Multiply by 1,000.", ["2.5 × 1,000 = 2,500.", "2.5 litres = 2,500 ml."], { unit: "ml" }),
    mc("Which is the most sensible capacity for a cup of tea?", ["25 ml", "250 ml", "2.5 litres", "25 litres"], 1, "Think of a drinking glass.", ["A cup is about the size of a small glass.", "250 ml is about a cup.", "The sensible capacity is 250 ml."]),
    num("A 1.5 litre bottle fills cups of 250 ml. How many cups can be filled?", 6, "1500 // 250", "Change 1.5 litres into ml first.", ["1.5 litres = 1,500 ml.", "1,500 ÷ 250 = 6.", "6 cups can be filled."], { unit: "cups" }),
    num("A cuboid has a volume of 60 cm³. Its bottom layer is 5 cm by 4 cm. How high is it, in cm?", 3, "60 // (5 * 4)", "Find the cubes in one layer, then divide.", ["5 × 4 = 20 cubes in a layer.", "60 ÷ 20 = 3 layers.", "The cuboid is 3 cm high."], { unit: "cm" }),
    mc("A cube 10 cm long, 10 cm wide and 10 cm high holds how much water?", ["10 ml", "100 ml", "1 litre", "10 litres"], 2, "Find the volume, then use 1 cm³ = 1 ml.", ["10 × 10 × 10 = 1,000 cm³.", "1,000 cm³ is 1,000 ml.", "That is 1 litre."]),
    word("Mali says the volume of a 5 × 2 × 3 cuboid is 10 cm³ because 5 + 2 + 3 = 10. Type the correct volume in cm³ as a number.", ["30"], "Multiply, not add.", ["One layer is 5 × 2 = 10 cubes.", "3 layers: 10 × 3 = 30.", "The correct volume is 30 cm³."]),
  ],
  check: [
    num("A cuboid is 6 cm long, 3 cm wide and 2 cm high. What is its volume in cm³?", 36, "6 * 3 * 2", "One layer is 6 × 3.", ["6 × 3 = 18 cubes in a layer.", "18 × 2 = 36.", "The volume is 36 cm³."], { unit: "cm³" }),
    num("A jug holds 3.2 litres of juice. How many millilitres is that?", 3200, "3.2 * 1000", "Multiply by 1,000.", ["3.2 × 1,000 = 3,200.", "The jug holds 3,200 ml."], { unit: "ml" }),
  ],
  quest: "The Treasure Chest Fill-Up",
  story: {
    hook: [
      { who: "Hoot", text: "The treasure chest is 5 cubes long, 4 deep and 3 high.", mood: "calm" },
      { who: "Ton", text: "I have a box of 1 cm gold cubes. Will they all fit?", mood: "curious" },
      { who: "Mali", text: "And the well beside it holds 1.5 litres. How many cups is that?", mood: "curious" },
      { who: "Hoot", text: "I cannot count the cubes at the back!", mood: "sad" },
    ],
    ending: [
      { who: "Mali", text: "One layer is 5 × 4 = 20 cubes.", mood: "calm" },
      { who: "Ton", text: "Three layers: 60 cubes. They all fit!", mood: "excited" },
      { who: "Mali", text: "1.5 litres is 1,500 ml. That fills 6 cups of 250 ml.", mood: "excited" },
      { who: "teacher", text: "You counted a layer and multiplied. Smart way to see inside a solid!", mood: "excited" },
    ],
  },
  facts: ["A cube of water 10 cm on each side weighs about 1 kilogram, because 1 litre of water has a mass of 1 kg.", "An Olympic swimming pool holds about 2.5 million litres of water."],
};



export const r2 = [
  (r) => { const l = r.int(2, 6), w = r.int(2, 4), h = r.int(2, 3); return num(`A cuboid is ${l} cubes long and ${w} cubes deep. How many cubes are in one layer?`, l * w, `${l} * ${w}`, "Length times depth.", [`${l} × ${w} = ${l * w}.`], {}); },
  (r) => { const l = r.int(2, 6), w = r.int(2, 4), h = r.int(2, 3); return num(`The cuboid is ${l} cubes long, ${w} cubes deep and ${h} cubes high. Each cube is 1 cm³. What is its volume in cm³?`, l * w * h, `${l} * ${w} * ${h}`, "Count one layer, then multiply by the layers.", [`One layer: ${l} × ${w} = ${l * w}.`, `${h} layers: ${l * w} × ${h} = ${l * w * h}.`, `The volume is ${l * w * h} cm³.`], { unit: "cm³", ...cub(l, w, h) }); },
  (r) => { const l = r.int(3, 8), w = r.int(2, 5), h = r.int(2, 4); return num(`A box is ${l} cm long, ${w} cm wide and ${h} cm high. What is its volume in cm³?`, l * w * h, `${l} * ${w} * ${h}`, "One layer is length × width.", [`${l} × ${w} = ${l * w} cubes in a layer.`, `${l * w} × ${h} = ${l * w * h}.`], { unit: "cm³" }); },
  (r) => { const a = r.int(2, 5); return num(`A cube has sides of ${a} cm. What is its volume in cm³?`, a ** 3, `${a} ** 3`, "A cube has the same length, width and height.", [`${a} × ${a} = ${a * a} cubes in a layer.`, `${a * a} × ${a} = ${a ** 3}.`], { unit: "cm³" }); },
  (r) => { const l = r.int(2, 5), w = r.int(2, 4), h = r.int(2, 4); return num(`${nm(r)} builds a ${l} by ${w} by ${h} block out of 1 cm cubes. How many cubes are needed?`, l * w * h, `${l} * ${w} * ${h}`, "Cubes in a layer times layers.", [`${l} × ${w} × ${h} = ${l * w * h}.`]); },
  (r) => { const n = r.int(2, 9); return num(`${n} litres = ___ millilitres`, n * 1000, `${n} * 1000`, "Multiply by 1,000.", [`${n} × 1,000 = ${sep(n * 1000)}.`], { unit: "ml" }); },
  (r) => { const n = r.int(2, 9), m = r.int(1, 9) * 100; return num(`${sep(n * 1000 + m)} ml = ___ litres`, dec(n * 10 + m / 100, 1), `${n * 1000 + m} / 1000`, "Divide by 1,000.", [`${sep(n * 1000 + m)} ÷ 1,000 = ${dec(n * 10 + m / 100, 1)}.`], { unit: "litres" }); },
  (r) => { const n = r.int(11, 49); if (n % 10 === 0) return null; return num(`${dec(n, 1)} litres = ___ millilitres`, n * 100, `${n / 10} * 1000`, "Multiply by 1,000.", [`${dec(n, 1)} × 1,000 = ${sep(n * 100)}.`], { unit: "ml" }); },
  (r) => { const c = r.pick([2, 3, 4, 5]) * 250, [x] = two(r); const n = r.int(3, 8); return num(`${x} fills ${n} glasses of 250 ml from a jug. How many millilitres of water does ${x} use?`, 250 * n, `250 * ${n}`, "Multiply the glasses by 250.", [`${n} × 250 = ${sep(250 * n)}.`], { unit: "ml" }); },
  (r) => { const s = r.pick([200, 250, 500]), n = r.int(2, 4); return num(`A ${n}-litre bottle fills cups of ${s} ml. How many cups can be filled?`, (n * 1000) / s, `${n * 1000} / ${s}`, "Change litres into ml first.", [`${n} litres = ${sep(n * 1000)} ml.`, `${sep(n * 1000)} ÷ ${s} = ${(n * 1000) / s}.`], { unit: "cups" }); },
  (r) => { const [a, b, c, d, e] = r.pick([["a bucket", "10 litres", "10 ml", "1 ml", "1,000 litres"], ["a teaspoon", "5 ml", "5 litres", "500 ml", "50 litres"], ["a cup", "250 ml", "25 ml", "2.5 litres", "25 litres"], ["a fish tank", "100 litres", "1 ml", "10 ml", "1 litre"]]); return choice(r, `Which is the most sensible capacity for ${a}?`, b, [c, d, e], "Compare with something you know.", [`${a[0].toUpperCase() + a.slice(1)} holds about ${b}.`]); },
  (r) => { const cap = r.pick([1000, 2000]), n = 4, k = r.int(1, 3), x = nm(r); const per = cap / n; return num(`${x} pours water into a jug. The jug holds ${sep(cap)} ml when full and has 4 equal parts. The water is at the ${k === 1 ? "first" : k === 2 ? "second" : "third"} mark. How many ml of water are in the jug?`, per * k, `${per * k}`, "Find what each part is worth.", [`${sep(cap)} ÷ 4 = ${per} ml for each part.`, `${k} × ${per} = ${per * k}.`], { unit: "ml", ...jug(cap, k, n, `${sep(cap)} ml`) }); },
  (r) => { const l = r.int(2, 4), w = r.int(2, 4), h = r.int(2, 4); const v = l * w * h; return num(`A cuboid has volume ${v} cm³ and its bottom layer has ${l * w} cubes. How many layers high is it?`, h, `${h}`, "Divide the volume by the cubes in one layer.", [`${v} ÷ ${l * w} = ${h}.`, `It is ${h} layers (${h} cm) high.`]); },
];

export const r3 = [
  (r) => { const l = r.int(4, 9), w = r.int(3, 6), h = r.int(3, 6); return num(`A tank is ${l} cm long, ${w} cm wide and ${h} cm high. What is its volume in cm³?`, l * w * h, `${l} * ${w} * ${h}`, "Layer, then layers.", [`${l} × ${w} = ${l * w}.`, `${l * w} × ${h} = ${l * w * h}.`], { unit: "cm³" }); },
  (r) => { const l = r.int(3, 6), w = r.int(3, 5), h = r.int(2, 4); return num(`The cuboid is ${l} cubes long, ${w} cubes deep and ${h} cubes high. What is the volume in cm³? Each cube is 1 cm³.`, l * w * h, `${l} * ${w} * ${h}`, "A layer is length × depth.", [`${l} × ${w} = ${l * w}.`, `${l * w} × ${h} = ${l * w * h}.`], { unit: "cm³", ...cub(l, w, h) }); },
  (r) => { const a = r.int(4, 9); return num(`Find the volume of a cube with ${a} cm sides, in cm³.`, a ** 3, `${a} ** 3`, "Multiply the side by itself three times.", [`${a} × ${a} × ${a} = ${a ** 3}.`], { unit: "cm³" }); },
  (r) => { const [l, w, h] = r.pick([[4, 3, 2], [6, 2, 2], [12, 1, 2], [8, 3, 1], [6, 4, 1]]); const v = l * w * h; return choice(r, `Which cuboid has a volume of ${v} cm³?`, `${l} cm by ${w} cm by ${h} cm`, [`${l + 1} cm by ${w} cm by ${h} cm`, `${l} cm by ${w + 1} cm by ${h} cm`, `${l} cm by ${w} cm by ${h + 2} cm`], "Multiply the three sides of each.", [`${l} × ${w} × ${h} = ${v}.`]); },
  (r) => { const v = r.pick([24, 36, 48, 60]), l = r.pick([2, 3, 4]); const w = r.pick([3, 4, 6].filter((x) => v % (l * x) === 0)); if (!w) return null; return num(`A cuboid has volume ${v} cm³. It is ${l} cm long and ${w} cm wide. How high is it, in cm?`, v / (l * w), `${v} / (${l} * ${w})`, "Find the cubes in one layer first.", [`${l} × ${w} = ${l * w} in a layer.`, `${v} ÷ ${l * w} = ${v / (l * w)}.`], { unit: "cm" }); },
  (r) => { const a = r.int(2, 8), b = r.int(1, 9) * 100; return num(`${sep(a * 1000 + b)} ml = ___ litres`, dec(a * 10 + b / 100, 1), `${a * 1000 + b} / 1000`, "Divide by 1,000.", [`${sep(a * 1000 + b)} ÷ 1,000 = ${dec(a * 10 + b / 100, 1)}.`], { unit: "litres" }); },
  (r) => { const a = r.int(11, 99); if (a % 10 === 0) return null; return num(`${dec(a, 2)} litres = ___ ml`, a * 10, `${a / 100} * 1000`, "Multiply by 1,000.", [`${dec(a, 2)} × 1,000 = ${sep(a * 10)}.`], { unit: "ml" }); },
  (r) => { const [x] = two(r), a = r.int(2, 4) * 250 + 750, c = r.int(2, 5); return num(`${x} drinks ${a} ml of water in the morning and ${c * 250} ml in the afternoon. How many litres of water is that altogether?`, (a + c * 250) / 1000, `${a + c * 250} / 1000`, "Add the ml, then change to litres.", [`${a} + ${c * 250} = ${a + c * 250} ml.`, `${sep(a + c * 250)} ÷ 1,000 = ${(a + c * 250) / 1000} litres.`], { unit: "litres" }); },
  (r) => { const n = r.int(3, 8), s = r.pick([200, 250, 300, 400]); return num(`${n} jugs hold ${s} ml each. How many litres of water do they hold together?`, (n * s) / 1000, `${n * s} / 1000`, "Multiply, then change to litres.", [`${n} × ${s} = ${n * s} ml.`, `${n * s} ÷ 1,000 = ${(n * s) / 1000} litres.`], { unit: "litres" }); },
  (r) => { const a = r.int(2, 4); return num(`A fish tank is ${a * 10} cm long, ${a * 5} cm wide and ${a * 5} cm high. How many litres does it hold when full? (1,000 cm³ = 1 litre.)`, (a * 10 * a * 5 * a * 5) / 1000, `${a * 10 * a * 5 * a * 5} / 1000`, "Find the volume in cm³ first.", [`${a * 10} × ${a * 5} × ${a * 5} = ${sep(a * 10 * a * 5 * a * 5)} cm³.`, `${sep(a * 10 * a * 5 * a * 5)} ÷ 1,000 = ${(a * 10 * a * 5 * a * 5) / 1000} litres.`], { unit: "litres" }); },
  (r) => { const cap = r.pick([1000, 2000]), x = nm(r), k = r.int(1, 3); const per = cap / 4; return num(`The jug holds ${sep(cap)} ml when full and has 4 equal parts. The water is at the mark number ${k}. How many more ml are needed to fill it?`, cap - per * k, `${cap - per * k}`, "Find the water in the jug, then subtract from the full amount.", [`Each part is ${per} ml. The jug has ${per * k} ml.`, `${sep(cap)} − ${per * k} = ${cap - per * k}.`], { unit: "ml", ...jug(cap, k, 4, `${sep(cap)} ml`) }); },
  (r) => { const l = r.int(3, 6), w = r.int(3, 5), h = r.int(2, 4), l2 = l * 2; return num(`Box A is ${l} cm by ${w} cm by ${h} cm. Box B is twice as long (${l2} cm), with the same width and height. How many more cm³ does Box B hold than Box A?`, l * w * h, `${l2 * w * h} - ${l * w * h}`, "Find both volumes.", [`Box A: ${l} × ${w} × ${h} = ${l * w * h}.`, `Box B: ${l2} × ${w} × ${h} = ${l2 * w * h}.`, `${l2 * w * h} − ${l * w * h} = ${l * w * h}.`], { unit: "cm³" }); },
];

export const r4 = [
  (r) => { const l = r.int(4, 12), w = r.int(3, 9), h = r.int(2, 8); return num(`Find the volume of a cuboid ${l} cm by ${w} cm by ${h} cm.`, l * w * h, `${l} * ${w} * ${h}`, "Layer times layers.", [`${l} × ${w} × ${h} = ${l * w * h}.`], { unit: "cm³" }); },
  (r) => { const a = r.int(3, 10); return num(`Find the volume of a cube with sides of ${a} cm.`, a ** 3, `${a} ** 3`, "Multiply three equal numbers.", [`${a} × ${a} × ${a} = ${a ** 3}.`], { unit: "cm³" }); },
  (r) => { const v = r.pick([48, 72, 90, 120, 144]), l = r.pick([3, 4, 6]), w = r.pick([2, 3, 4, 5].filter((x) => v % (l * x) === 0)); if (!w) return null; return num(`A cuboid has volume ${v} cm³. Its base is ${l} cm by ${w} cm. What is its height in cm?`, v / (l * w), `${v} / (${l * w})`, "Divide by the cubes in one layer.", [`${l} × ${w} = ${l * w}.`, `${v} ÷ ${l * w} = ${v / (l * w)}.`], { unit: "cm" }); },
  (r) => { const l = r.int(3, 6), w = r.int(2, 4), h = r.int(2, 4); const v = l * w * h; return ch4(r, `Which is the volume of a cuboid ${l} cm by ${w} cm by ${h} cm?`, `${v} cm³`, [`${l + w + h} cm³`, `${v} cm²`, `${l * w} cm³`], "Multiply, and remember the unit for volume is cm³.", [`${l} × ${w} × ${h} = ${v}.`, "Volume is measured in cm³."]); },
  (r) => { const a = r.int(2, 9), b = r.int(1, 9) * 100; return num(`Change ${a} litres ${b} ml to millilitres.`, a * 1000 + b, `${a * 1000 + b}`, "Litres to ml, then add.", [`${a} × 1,000 = ${sep(a * 1000)}.`, `${sep(a * 1000)} + ${b} = ${sep(a * 1000 + b)}.`], { unit: "ml" }); },
  (r) => { const x = r.int(3, 9), y = r.int(3, 6) * 50; return num(`A kettle holds ${dec(x * 10 + 5, 1)} litres. ${y} ml is poured out. How many ml are left?`, (x * 10 + 5) * 100 - y, `${(x * 10 + 5) * 100} - ${y}`, "Change litres to ml first.", [`${dec(x * 10 + 5, 1)} litres = ${sep((x * 10 + 5) * 100)} ml.`, `${sep((x * 10 + 5) * 100)} − ${y} = ${sep((x * 10 + 5) * 100 - y)}.`], { unit: "ml" }); },
  (r) => { const n = r.int(3, 9), s = r.pick([150, 200, 250]); return num(`${n} glasses hold ${s} ml each. How many litres is that altogether?`, (n * s) / 1000, `${n * s} / 1000`, "Multiply, then divide by 1,000.", [`${n} × ${s} = ${n * s} ml.`, `${n * s} ÷ 1,000 = ${(n * s) / 1000}.`], { unit: "litres" }); },
  (r) => { const a = r.int(2, 5); const x = nm(r); return word(`${x} says the volume of a ${a} cm by ${a} cm by ${a} cm cube is ${3 * a} cm³. Type the correct volume as a number.`, [String(a ** 3)], "Multiply the three sides.", [`${a} × ${a} × ${a} = ${a ** 3}.`, `${x} added instead of multiplying.`]); },
  (r) => { const a = r.int(2, 4), c = r.int(1, 3); return num(`A tank is ${a * 10} cm long, ${a * 10} cm wide and ${c * 10} cm high. How many litres does it hold? (1,000 cm³ = 1 litre.)`, (a * 10 * a * 10 * c * 10) / 1000, `${a * 10 * a * 10 * c * 10} / 1000`, "Find the volume, then change to litres.", [`${a * 10} × ${a * 10} × ${c * 10} = ${sep(a * 10 * a * 10 * c * 10)} cm³.`, `${sep(a * 10 * a * 10 * c * 10)} ÷ 1,000 = ${(a * 10 * a * 10 * c * 10) / 1000} litres.`], { unit: "litres" }); },
  (r) => { const l = r.int(3, 5), w = r.int(2, 4), h = r.int(2, 3), k = r.int(2, 4); return num(`A crate holds ${l * w * h} small cubes. How many cubes do ${k} crates hold?`, l * w * h * k, `${l * w * h * k}`, "Multiply by the number of crates.", [`${k} × ${l * w * h} = ${l * w * h * k}.`]); },
  (r) => { const a = r.int(2, 5), b = r.int(2, 5); return num(`How many 1 cm cubes fit inside a box that is ${a} cm long, ${b} cm wide and 2 cm high?`, a * b * 2, `${a * b * 2}`, "One layer first.", [`${a} × ${b} = ${a * b}.`, `${a * b} × 2 = ${a * b * 2}.`]); },
];
