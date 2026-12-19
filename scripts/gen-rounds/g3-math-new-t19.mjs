// t19: Splitting areas: the distributive model and L-shaped (compound) shapes
import { num, word, choice, mc, ch4, nm, two, tbl, once, splitRectSvg, lShapeSvg } from "./g3-math-new-lib.mjs";

const C = (n) => n.toLocaleString("en-US");
const lab = (v, u) => `${v} ${u}`;

export const topic = {
  title: "Splitting areas: the area model and L-shapes",
  goals: [
    "Split a rectangle into two smaller rectangles and add their areas (a × (b + c) = a × b + a × c)",
    "Use the area model to multiply, for example 6 × 14 = 6 × 10 + 6 × 4",
    "Find the area of an L-shape by splitting it or by subtracting a corner",
    "Find missing side lengths on a shape made of rectangles",
  ],
  standard: "CCSS 3.MD.7c-d (the distributive property and the area of rectilinear shapes made of rectangles); NC Y4 Maths: solve problems using the distributive law and find the area of rectilinear shapes",
  lesson: [
    { type: "text", text: "Some multiplications are hard to do in one step. 7 × 8 might not come to you at once. But a rectangle can be cut into two smaller rectangles, and the area of the whole is the area of the two parts added together. This idea is called the distributive property. It lets you split a number into friendlier pieces." },
    { type: "figure", svg: splitRectSvg("5 cm", "3 cm", "7 cm", "7 × 5", "7 × 3", 5, 3), alt: "A rectangle 8 cm long and 7 cm high is split by a vertical line into a part 5 cm wide and a part 3 cm wide. The parts are marked 7 × 5 and 7 × 3." },
    { type: "text", text: "The whole rectangle is 8 cm long and 7 cm high, so its area is 7 × 8. We split the length 8 into 5 and 3. The left part has area 7 × 5 = 35 and the right part has area 7 × 3 = 21. Together, 35 + 21 = 56. So 7 × 8 = 7 × 5 + 7 × 3 = 56." },
    { type: "example", title: "Use the area model for 6 × 14", steps: ["Split 14 into 10 and 4, because tens are easy.", "6 × 10 = 60.", "6 × 4 = 24.", "Add the parts: 60 + 24 = 84.", "6 × 14 = 84."] },
    { type: "example", title: "Use the area model for 9 × 17", steps: ["Split 17 into 10 and 7.", "9 × 10 = 90 and 9 × 7 = 63.", "90 + 63 = 153.", "9 × 17 = 153."] },
    { type: "text", text: "Always multiply BOTH parts by the number outside. It is a very common slip to write 6 × 14 = 6 × 10 + 4. That forgets that the 4 also needs to be multiplied by 6. The correct way is 6 × 10 + 6 × 4." },
    {
      type: "terms",
      terms: [
        { term: "distributive property", meaning: "A number multiplied by a sum can be multiplied part by part: 6 × (10 + 4) = 6 × 10 + 6 × 4." },
        { term: "area model", meaning: "A picture of a multiplication as a rectangle that is split into parts." },
        { term: "rectilinear shape", meaning: "A shape with only straight sides that meet at right angles, such as an L-shape." },
        { term: "compound shape", meaning: "A shape that is made by joining simpler shapes, such as two rectangles." },
      ],
    },
    { type: "text", text: "Now think about an L-shaped garden. You cannot use length × width for the whole shape. But there are two good plans. Plan A: cut the L into two rectangles and add their areas. Plan B: imagine the missing corner is filled in, find the area of the big rectangle, and take the corner away." },
    { type: "figure", svg: lShapeSvg(10, 8, 4, 3, { top: "6 m", notchW: "4 m", notchH: "3 m", right: "5 m", bottom: "10 m", left: "8 m" }), alt: "An L-shaped garden. The left side is 8 m, the bottom is 10 m, the top is 6 m, the notch is 4 m wide and 3 m high, and the right side is 5 m." },
    { type: "example", title: "Plan A: split the L-shape above into two rectangles", steps: ["Cut straight down from the notch. The left rectangle is 6 m by 8 m: 6 × 8 = 48 m².", "The right rectangle is 4 m wide and 5 m high: 4 × 5 = 20 m².", "Add the parts: 48 + 20 = 68.", "The area is 68 m²."] },
    { type: "example", title: "Plan B: subtract the corner from the same L-shape", steps: ["The big rectangle is 10 m by 8 m: 10 × 8 = 80 m².", "The missing corner is 4 m by 3 m: 4 × 3 = 12 m².", "Take it away: 80 − 12 = 68.", "The area is 68 m², the same answer."] },
    { type: "example", title: "Find a missing length: the bottom is 10 m and the notch is 4 m wide", steps: ["The top edge of the tall part and the notch together are as wide as the bottom.", "Top + 4 = 10.", "10 − 4 = 6.", "The top edge is 6 m long."] },
    { type: "tip", text: "Common mistakes. (1) Forgetting to multiply both parts: 6 × 14 is 6 × 10 + 6 × 4, not 6 × 10 + 4. (2) Using a length that is not on the shape. Work out a missing side by adding or subtracting the sides you know. (3) Forgetting the last step: after finding the areas of the parts, you must add them (or subtract the corner). Check with the other plan." },
    { type: "text", text: "Go further: you can split BOTH numbers. To work out 13 × 12, think of a rectangle 13 long and 12 high. Split 13 into 10 + 3 and 12 into 10 + 2. You get four small rectangles: 10 × 10 = 100, 10 × 2 = 20, 3 × 10 = 30 and 3 × 2 = 6. Add them: 100 + 20 + 30 + 6 = 156." },
    { type: "think", text: "In the L-shape you can cut the shape in two different ways. Does the area change if you choose a different cut? Why or why not?" },
  ],
  practice: [
    num("6 × 5 + 6 × 2 = ___", 42, "6 * 5 + 6 * 2", "Work out each part, then add.", ["6 × 5 = 30.", "6 × 2 = 12.", "30 + 12 = 42."]),
    num("The rectangle is split into two parts. What is the area of the whole rectangle in cm²?", 50, "5 * 6 + 5 * 4", "Find the area of each part, then add.", ["Left part: 5 × 6 = 30.", "Right part: 5 × 4 = 20.", "30 + 20 = 50.", "The area is 50 cm²."], { unit: "cm²", figure: splitRectSvg("6 cm", "4 cm", "5 cm", "", "", 6, 4), figureAlt: "A rectangle 5 cm high split into a part 6 cm wide and a part 4 cm wide." }),
    num("8 × 13 = 8 × 10 + 8 × 3 = ___", 104, "8 * 10 + 8 * 3", "80 + 24.", ["8 × 10 = 80.", "8 × 3 = 24.", "80 + 24 = 104."]),
    num("Work out 7 × 15 by splitting 15 into 10 and 5.", 105, "7 * 10 + 7 * 5", "7 × 10 and 7 × 5.", ["7 × 10 = 70.", "7 × 5 = 35.", "70 + 35 = 105."]),
    num("Work out 6 × 16 using 6 × 10 and 6 × 6.", 96, "6 * 10 + 6 * 6", "Split 16 into 10 and 6.", ["6 × 10 = 60.", "6 × 6 = 36.", "60 + 36 = 96."]),
    mc("Which is a correct way to work out 6 × 14?", ["6 × 10 + 4", "6 × 10 + 6 × 4", "6 + 10 × 4", "6 × 4 + 10"], 1, "Multiply both parts of 14 by 6.", ["14 = 10 + 4.", "Both the 10 and the 4 are multiplied by 6.", "6 × 14 = 6 × 10 + 6 × 4."]),
    num("Work out 4 × 23 using 4 × 20 and 4 × 3.", 92, "4 * 20 + 4 * 3", "Add the two products.", ["4 × 20 = 80.", "4 × 3 = 12.", "80 + 12 = 92."]),
    num("This L-shape is made of rectangles. What is its area in m²?", 68, "10 * 8 - 4 * 3", "Split it into two rectangles, or take the notch away from a big rectangle.", ["Big rectangle: 10 × 8 = 80.", "Corner: 4 × 3 = 12.", "80 − 12 = 68.", "The area is 68 m²."], { unit: "m²", figure: lShapeSvg(10, 8, 4, 3, { top: "6 m", notchW: "4 m", notchH: "3 m", right: "5 m", bottom: "10 m", left: "8 m" }), figureAlt: "An L-shape with left side 8 m, bottom 10 m, top 6 m, a notch 4 m wide and 3 m high, and right side 5 m." }),
    num("How long is the top edge of this L-shape in m?", 7, "11 - 4", "The top edge and the notch together make the bottom length.", ["Top + 4 = 11.", "11 − 4 = 7.", "The top edge is 7 m."], { unit: "m", figure: lShapeSvg(11, 8, 4, 3, { top: "?", notchW: "4 m", notchH: "3 m", right: "5 m", bottom: "11 m", left: "8 m" }), figureAlt: "An L-shape with bottom 11 m, a notch 4 m wide, and the top edge marked with a question mark." }),
    num("A garden is 12 m by 7 m. Split 12 into 10 and 2. What is the area of the garden in m²?", 84, "7 * 10 + 7 * 2", "Find the area of each part.", ["10 × 7 = 70 and 2 × 7 = 14.", "70 + 14 = 84.", "The area is 84 m²."], { unit: "m²" }),
    mc("Which does NOT equal 7 × 14?", ["7 × 10 + 7 × 4", "7 × 7 + 7 × 7", "7 × 12 + 7 × 3", "7 × 9 + 7 × 5"], 2, "Check that the two parts add up to 14.", ["12 + 3 = 15, not 14, so 7 × 12 + 7 × 3 is too big.", "The other three splits (10 + 4, 7 + 7 and 9 + 5) all make 14.", "7 × 12 + 7 × 3 does not equal 7 × 14."]),
    num("Mali says 8 × 14 = 8 × 10 + 4. What is the correct answer?", 112, "8 * 14", "Multiply BOTH parts by 8.", ["8 × 10 = 80.", "8 × 4 = 32.", "80 + 32 = 112."]),
    num("An L-shaped room is made of a 9 m by 5 m rectangle and a 3 m by 4 m rectangle. What is its area in m²?", 57, "9 * 5 + 3 * 4", "Add the two areas.", ["9 × 5 = 45.", "3 × 4 = 12.", "45 + 12 = 57.", "The area is 57 m²."], { unit: "m²" }),
    num("A card is 10 cm by 7 cm. A corner 3 cm by 2 cm is cut off. What is the area left in cm²?", 64, "10 * 7 - 3 * 2", "Area of the card minus the area of the corner.", ["Card: 10 × 7 = 70.", "Corner: 3 × 2 = 6.", "70 − 6 = 64.", "The area left is 64 cm²."], { unit: "cm²" }),
  ],
  check: [
    num("Work out 8 × 15 by splitting 15 into 10 and 5.", 120, "8 * 10 + 8 * 5", "8 × 10 and 8 × 5.", ["8 × 10 = 80.", "8 × 5 = 40.", "80 + 40 = 120."]),
    num("A rectangular field is 11 m by 7 m. A corner 5 m by 3 m is a pond. What is the area of the field without the pond in m²?", 62, "11 * 7 - 5 * 3", "Whole field minus the pond.", ["Field: 11 × 7 = 77.", "Pond: 5 × 3 = 15.", "77 − 15 = 62.", "The area is 62 m²."], { unit: "m²" }),
  ],
  quest: "The Zigzag Garden",
  story: {
    hook: [
      { who: "narrator", text: "Hoot's bean garden on Treasure Isle II is shaped like the letter L.", mood: "calm" },
      { who: "Nok", text: "I want to know how much soil to buy. But it isn't a rectangle!", mood: "sad" },
      { who: "Win", text: "One part is 6 m by 5 m. The other part is 2 m by 4 m.", mood: "curious" },
      { who: "Hoot", text: "Hoo! Can I find the area of a shape that is not a rectangle?", mood: "curious" },
    ],
    ending: [
      { who: "Nok", text: "We cut the L into two rectangles. 6 × 5 is 30.", mood: "calm" },
      { who: "Win", text: "And 2 × 4 is 8. Add them: 38 square metres!", mood: "excited" },
      { who: "narrator", text: "The soil arrives, and the beans start to sprout.", mood: "hype" },
      { who: "teacher", text: "You split a hard shape into easy ones. That is a powerful strategy!", mood: "excited" },
    ],
  },
  facts: ["The word geometry comes from Greek words meaning 'earth measure'. Many historians think it began with surveyors in ancient Egypt who re-measured farm fields after the Nile flooded each year."],
};

const lsh = (r) => {
  const W = r.int(8, 13), H = r.int(6, 10), nw = r.int(3, 5), nh = r.int(2, 4);
  return { W, H, nw, nh, area: W * H - nw * nh };
};
const lfig = (o, hide = null) => {
  const l = { top: `${o.W - o.nw} m`, notchW: `${o.nw} m`, notchH: `${o.nh} m`, right: `${o.H - o.nh} m`, bottom: `${o.W} m`, left: `${o.H} m` };
  if (hide) l[hide] = "?";
  return lShapeSvg(o.W, o.H, o.nw, o.nh, l);
};
const lalt = (o, hide = null) => `An L-shape: left side ${o.H} m, bottom ${o.W} m, notch ${o.nw} m wide and ${o.nh} m high${hide ? `, with one side marked by a question mark` : ""}.`;

export const r2 = [
  (r) => { const a = r.int(3, 9), b = r.int(2, 9), c = r.int(2, 9); return num(`${a} × ${b} + ${a} × ${c} = ___`, a * (b + c), `${a} * ${b} + ${a} * ${c}`, "Work out each product, then add.", [`${a} × ${b} = ${a * b}.`, `${a} × ${c} = ${a * c}.`, `${a * b} + ${a * c} = ${a * (b + c)}.`]); },
  (r) => { const h = r.int(3, 9), a = r.int(3, 8), b = r.int(2, 6); return num(`The rectangle is ${h} cm high and is split into two parts. What is the area of the whole rectangle in cm²?`, h * (a + b), `${h} * ${a} + ${h} * ${b}`, "Find the area of each part, then add.", [`Left part: ${h} × ${a} = ${h * a}.`, `Right part: ${h} × ${b} = ${h * b}.`, `${h * a} + ${h * b} = ${h * (a + b)}.`], { unit: "cm²", figure: splitRectSvg(`${a} cm`, `${b} cm`, `${h} cm`, "", "", a, b), figureAlt: `A rectangle ${h} cm high split into a part ${a} cm wide and a part ${b} cm wide.` }); },
  (r) => { const a = r.int(3, 9), t = r.int(1, 3) * 10, o = r.int(2, 9); return num(`Work out ${a} × ${t + o} by splitting ${t + o} into ${t} and ${o}.`, a * (t + o), `${a} * ${t + o}`, "Multiply each part and add.", [`${a} × ${t} = ${a * t}.`, `${a} × ${o} = ${a * o}.`, `${a * t} + ${a * o} = ${a * (t + o)}.`]); },
  (r) => { const a = r.int(3, 9), n = r.int(12, 29); if (n % 10 === 0) return null; const t = n - (n % 10); return num(`Use the area model to work out ${a} × ${n}.`, a * n, `${a} * ${n}`, `Split ${n} into ${t} and ${n % 10}.`, [`${a} × ${t} = ${a * t}.`, `${a} × ${n % 10} = ${a * (n % 10)}.`, `${a * t} + ${a * (n % 10)} = ${a * n}.`]); },
  (r) => { const a = r.int(5, 9), b = r.int(6, 9), c = r.int(2, b - 2); return num(`Work out ${a} × ${b} by using ${a} × ${c} and ${a} × ${b - c}.`, a * b, `${a} * ${c} + ${a} * ${b - c}`, "Add the two products.", [`${a} × ${c} = ${a * c}.`, `${a} × ${b - c} = ${a * (b - c)}.`, `${a * c} + ${a * (b - c)} = ${a * b}.`]); },
  (r) => { const o = lsh(r); return num(`This L-shape is ${o.W} m wide and ${o.H} m tall at its longest sides. What is its area in m²?`, o.area, `${o.W} * ${o.H} - ${o.nw} * ${o.nh}`, "Take the missing corner away from the big rectangle, or split the L in two.", [`Big rectangle: ${o.W} × ${o.H} = ${o.W * o.H}.`, `Missing corner: ${o.nw} × ${o.nh} = ${o.nw * o.nh}.`, `${o.W * o.H} − ${o.nw * o.nh} = ${o.area}.`], { unit: "m²", figure: lfig(o), figureAlt: lalt(o) }); },
  (r) => { const o = lsh(r); return num(`The bottom edge of this L-shape is ${o.W} m and the notch is ${o.nw} m wide. How long is the top edge in m?`, o.W - o.nw, `${o.W} - ${o.nw}`, "The top edge and the notch together make the bottom length.", [`Top + ${o.nw} = ${o.W}.`, `${o.W} − ${o.nw} = ${o.W - o.nw}.`, `The top edge is ${o.W - o.nw} m.`], { unit: "m", figure: lfig(o, "top"), figureAlt: lalt(o, "top") }); },
  (r) => { const o = lsh(r); return num(`The left edge of this L-shape is ${o.H} m and the notch is ${o.nh} m high. How long is the right edge in m?`, o.H - o.nh, `${o.H} - ${o.nh}`, "The right edge and the notch height together make the left side.", [`Right + ${o.nh} = ${o.H}.`, `${o.H} − ${o.nh} = ${o.H - o.nh}.`, `The right edge is ${o.H - o.nh} m.`], { unit: "m", figure: lfig(o, "right"), figureAlt: lalt(o, "right") }); },
  (r) => { const a = r.int(4, 9), n = r.int(3, 9) * 10 + r.int(2, 9); const t = n - (n % 10); return choice(r, `Which is a correct way to work out ${a} × ${n}?`, `${a} × ${t} + ${a} × ${n % 10}`, [`${a} × ${t} + ${n % 10}`, `${a} + ${t} × ${n % 10}`, `${a} × ${t} × ${n % 10}`], "Multiply both parts by the number outside.", [`${n} = ${t} + ${n % 10}.`, `Both parts are multiplied by ${a}.`]); },
  (r) => { const a = r.int(5, 12), b = r.int(4, 9), c = r.int(2, 6), d = r.int(2, 6); return num(`A shape is made of two rectangles: ${a} m by ${b} m, and ${c} m by ${d} m. What is the total area in m²?`, a * b + c * d, `${a} * ${b} + ${c} * ${d}`, "Add the two areas.", [`${a} × ${b} = ${a * b}.`, `${c} × ${d} = ${c * d}.`, `${a * b} + ${c * d} = ${a * b + c * d}.`], { unit: "m²" }); },
  (r) => { const a = r.int(8, 14), b = r.int(6, 10), c = r.int(2, 4), d = r.int(2, 4); return num(`A card is ${a} cm by ${b} cm. A corner ${c} cm by ${d} cm is cut off. What area is left in cm²?`, a * b - c * d, `${a} * ${b} - ${c} * ${d}`, "Take the corner's area from the card's area.", [`${a} × ${b} = ${a * b}.`, `${c} × ${d} = ${c * d}.`, `${a * b} − ${c * d} = ${a * b - c * d}.`], { unit: "cm²" }); },
  (r) => { const a = r.int(6, 9), n = r.int(13, 19); return num(`${nm(r)} says ${a} × ${n} = ${a * 10} + ${n - 10}. What is the correct answer?`, a * n, `${a} * ${n}`, `Multiply BOTH parts of ${n} by ${a}.`, [`${a} × 10 = ${a * 10}.`, `${a} × ${n - 10} = ${a * (n - 10)}.`, `${a * 10} + ${a * (n - 10)} = ${a * n}.`]); },
  once((r) => { const a = r.int(11, 15), b = r.int(11, 14); return num(`Work out ${a} × ${b} by splitting both numbers into tens and ones.`, a * b, `${a} * ${b}`, "Make four small rectangles and add them.", [`${a} = 10 + ${a - 10} and ${b} = 10 + ${b - 10}.`, `100 + ${10 * (b - 10)} + ${10 * (a - 10)} + ${(a - 10) * (b - 10)} = ${a * b}.`]); }),
  (r) => { const h = r.int(3, 8), a = r.int(4, 9), b = r.int(2, 8); const [n1] = two(r); return num(`${n1}'s vegetable plot is ${h} m wide. It has a bean part ${a} m long and a pepper part ${b} m long, side by side. What is the whole plot's area in m²?`, h * (a + b), `${h} * ${a} + ${h} * ${b}`, "Area of each part, then add.", [`Beans: ${h} × ${a} = ${h * a}.`, `Peppers: ${h} × ${b} = ${h * b}.`, `${h * a} + ${h * b} = ${h * (a + b)}.`], { unit: "m²" }); },
];

export const r3 = [
  (r) => { const a = r.int(4, 9), n = r.int(4, 9) * 10 + r.int(3, 9); return num(`Work out ${a} × ${n} with the area model.`, a * n, `${a} * ${n}`, "Split into tens and ones.", [`${a} × ${n - (n % 10)} = ${a * (n - (n % 10))}.`, `${a} × ${n % 10} = ${a * (n % 10)}.`, `Add: ${a * n}.`]); },
  (r) => { const a = r.int(3, 9), b = r.int(100, 109); return num(`Work out ${a} × ${b} by splitting ${b} into 100 and ${b - 100}.`, a * b, `${a} * ${b}`, "Multiply each part and add.", [`${a} × 100 = ${a * 100}.`, `${a} × ${b - 100} = ${a * (b - 100)}.`, `${a * 100} + ${a * (b - 100)} = ${a * b}.`]); },
  (r) => { const o = lsh(r); const a = o.W - o.nw; return num(`An L-shaped path has a left rectangle ${a} m by ${o.H} m and a right rectangle ${o.nw} m by ${o.H - o.nh} m. What is its area in m²?`, a * o.H + o.nw * (o.H - o.nh), `${a} * ${o.H} + ${o.nw} * ${o.H - o.nh}`, "Add the two rectangles.", [`${a} × ${o.H} = ${a * o.H}.`, `${o.nw} × ${o.H - o.nh} = ${o.nw * (o.H - o.nh)}.`, `${a * o.H} + ${o.nw * (o.H - o.nh)} = ${o.area}.`], { unit: "m²" }); },
  (r) => { const o = lsh(r); return num(`The L-shape is ${o.W} m wide and ${o.H} m tall at its longest sides. What is its perimeter in m?`, 2 * (o.W + o.H), `2 * (${o.W} + ${o.H})`, "The perimeter of an L-shape equals the perimeter of the big rectangle around it.", [`Add all six edges: ${o.H} + ${o.W} + ${o.H - o.nh} + ${o.nw} + ${o.nh} + ${o.W - o.nw}.`, `That equals ${2 * (o.W + o.H)}.`, `The perimeter is ${2 * (o.W + o.H)} m.`], { unit: "m", figure: lfig(o), figureAlt: lalt(o) }); },
  (r) => { const o = lsh(r); const price = r.pick([20, 30, 40]); return num(`The L-shaped floor is ${o.W} m wide and ${o.H} m tall at its longest sides. Tiles cost ฿${price} for each square metre. How much do the tiles cost in baht?`, o.area * price, `(${o.W} * ${o.H} - ${o.nw} * ${o.nh}) * ${price}`, "Find the area first.", [`Area = ${o.W * o.H} − ${o.nw * o.nh} = ${o.area} m².`, `${o.area} × ${price} = ${o.area * price}.`, `The tiles cost ฿${o.area * price}.`], { unit: "baht", figure: lfig(o), figureAlt: lalt(o) }); },
  (r) => { const a = r.int(4, 9), b = r.int(12, 19); const x = a * (b - 3) + a * 3; return choice(r, `Which equals ${a} × ${b}?`, `${a} × ${b - 3} + ${a} × 3`, [`${a} × ${b - 3} + 3`, `${a} × ${b - 2} + ${a} × 3`, `${a} × ${b - 3} + ${a} × 4`], `The two parts must add up to ${b}.`, [`${b - 3} + 3 = ${b}.`, `So ${a} × ${b} = ${a} × ${b - 3} + ${a} × 3.`]); },
  (r) => { const a = r.int(3, 6), b = r.int(7, 9), c = r.int(2, 5); return num(`${a} × ${b * 10 + c} = ___`, a * (b * 10 + c), `${a} * ${b * 10 + c}`, "Split into tens and ones.", [`${a} × ${b * 10} = ${a * b * 10}.`, `${a} × ${c} = ${a * c}.`, `${a * b * 10} + ${a * c} = ${a * (b * 10 + c)}.`]); },
  (r) => { const a = r.int(8, 12), b = r.int(5, 9), c = r.int(2, 4), d = r.int(2, 4); const area = a * b - c * d; return num(`A rectangular lawn is ${a} m by ${b} m. A flower bed ${c} m by ${d} m is in one corner. How much of the lawn is grass in m²?`, area, `${a} * ${b} - ${c} * ${d}`, "Whole lawn minus the flower bed.", [`${a} × ${b} = ${a * b}.`, `${c} × ${d} = ${c * d}.`, `${a * b} − ${c * d} = ${area}.`], { unit: "m²" }); },
  once((r) => { const o = lsh(r); const alt = o.area; const [n1, n2] = two(r); return choice(r, `${n1} cuts the L-shape into two rectangles. ${n2} subtracts a corner from a big rectangle. Who gets the right area?`, "Both get the same area", [`Only ${n1}`, `Only ${n2}`, "Neither of them"], "Think about whether the shape changes.", [`The shape is the same, so its area is the same.`, `Both plans give ${alt} m².`], { figure: lfig(o), figureAlt: lalt(o) }); }),
  (r) => { const a = r.int(5, 9), n = r.int(14, 19); const bad = a * 10 + n - 10; return word(`Ben works out ${a} × ${n} as ${bad}. What is the correct answer?`, [String(a * n)], `Multiply both parts of ${n}.`, [`${a} × 10 = ${a * 10}.`, `${a} × ${n - 10} = ${a * (n - 10)}.`, `${a * 10} + ${a * (n - 10)} = ${a * n}.`]); },
  (r) => { const s = r.int(4, 9), t = r.int(2, 4); return num(`A square of side ${s} cm has a smaller square of side ${t} cm cut out of one corner. What area is left in cm²?`, s * s - t * t, `${s} * ${s} - ${t} * ${t}`, "Take the small square's area from the big square's area.", [`Big square: ${s} × ${s} = ${s * s}.`, `Small square: ${t} × ${t} = ${t * t}.`, `${s * s} − ${t * t} = ${s * s - t * t}.`], { unit: "cm²" }); },
];

export const r4 = [
  (r) => { const a = r.int(4, 9), n = r.int(3, 9) * 10 + r.int(2, 9); return num(`Work out ${a} × ${n}.`, a * n, `${a} * ${n}`, "Use the area model.", [`${a} × ${n - (n % 10)} = ${a * (n - (n % 10))}.`, `${a} × ${n % 10} = ${a * (n % 10)}.`, `${a * n}.`]); },
  (r) => { const o = lsh(r); return num(`Find the area of this L-shape, which is ${o.W} m by ${o.H} m at its longest sides, in m².`, o.area, `${o.W} * ${o.H} - ${o.nw} * ${o.nh}`, "Use either plan: split it, or subtract the corner.", [`${o.W} × ${o.H} = ${o.W * o.H}.`, `${o.nw} × ${o.nh} = ${o.nw * o.nh}.`, `${o.W * o.H} − ${o.nw * o.nh} = ${o.area}.`], { unit: "m²", figure: lfig(o), figureAlt: lalt(o) }); },
  (r) => { const o = lsh(r); return ch4(r, `The L-shape is ${o.W} m by ${o.H} m with a corner ${o.nw} m by ${o.nh} m missing. Which expression gives its area in m²?`, `${o.W} × ${o.H} − ${o.nw} × ${o.nh}`, [`${o.W} × ${o.H} + ${o.nw} × ${o.nh}`, `${o.W} + ${o.H} − ${o.nw} − ${o.nh}`, `${o.W} × ${o.nh} − ${o.nw} × ${o.H}`], "Big rectangle minus the missing corner.", [`The big rectangle is ${o.W} × ${o.H}.`, `The missing corner is ${o.nw} × ${o.nh}.`, "Subtract the corner."], { figure: lfig(o), figureAlt: lalt(o) }); },
  (r) => { const o = lsh(r); return num(`The bottom of this L-shape is ${o.W} m and the notch is ${o.nw} m wide. What is the length of the missing top edge in m?`, o.W - o.nw, `${o.W} - ${o.nw}`, "Use the bottom length and the notch width.", [`Top + ${o.nw} = ${o.W}.`, `Top = ${o.W} − ${o.nw} = ${o.W - o.nw}.`], { unit: "m", figure: lfig(o, "top"), figureAlt: lalt(o, "top") }); },
  (r) => { const a = r.int(4, 9), n = r.int(13, 19); const bad = a * n + r.pick([-a, a, 4, -4]); return word(`Pim says ${a} × ${n} = ${bad}. Type the correct answer.`, [String(a * n)], "Use 10 + the ones digit.", [`${a} × 10 = ${a * 10}.`, `${a} × ${n - 10} = ${a * (n - 10)}.`, `${a * n}.`]); },
  (r) => { const a = r.int(3, 9), b = r.int(4, 9), p = a * b * 10; const [n1] = two(r); return num(`${n1} buys ${a} pens at ฿${b * 10 + 5} each. How many baht does ${n1} pay?`, a * (b * 10 + 5), `${a} * ${b * 10 + 5}`, "Split the price into tens and 5.", [`${a} × ${b * 10} = ${a * b * 10}.`, `${a} × 5 = ${a * 5}.`, `${a * b * 10} + ${a * 5} = ${a * (b * 10 + 5)}.`], { unit: "baht" }); },
  (r) => { const a = r.int(4, 9), c = r.int(3, 9), d = r.int(2, 6), e = r.int(2, 6); return num(`A shed floor is ${a} m by ${c} m. A porch ${d} m by ${e} m is added. What is the total area of shed and porch in m²?`, a * c + d * e, `${a} * ${c} + ${d} * ${e}`, "Add the two areas.", [`${a} × ${c} = ${a * c}.`, `${d} × ${e} = ${d * e}.`, `${a * c} + ${d * e} = ${a * c + d * e}.`], { unit: "m²" }); },
  (r) => { const a = r.int(5, 12), b = r.int(5, 9); const p = a * b; return num(`A rectangle is ${a} cm by ${b} cm. A second rectangle of exactly the same size is joined to it side by side. What is the total area of the shape in cm²?`, 2 * p, `2 * ${a} * ${b}`, "Two equal rectangles make double the area.", [`One rectangle: ${a} × ${b} = ${p} cm².`, `${p} + ${p} = ${2 * p}.`], { unit: "cm²" }); },
  (r) => { const a = r.int(3, 9), b = r.int(3, 9), n1 = nm(r); return num(`${n1} walks ${a * 100} m to school and then ${b * 100} m to the market. What is the total distance in m?`, a * 100 + b * 100, `${a * 100} + ${b * 100}`, "Add the two distances.", [`${a * 100} + ${b * 100} = ${(a + b) * 100}.`], { unit: "m" }); },
  (r) => { const a = r.int(6, 9), k = r.int(3, 6); return num(`${a} × ${k * 10} + ${a} × ${k} = ___`, a * k * 11, `${a} * ${k * 10} + ${a} * ${k}`, "Work out each part, then add.", [`${a} × ${k * 10} = ${a * k * 10}.`, `${a} × ${k} = ${a * k}.`, `${a * k * 10} + ${a * k} = ${a * k * 11}.`]); },
  (r) => { const o = lsh(r); return ch4(r, `The L-shape is ${o.W} m by ${o.H} m at its longest sides, with a ${o.nw} m by ${o.nh} m corner cut out. Which is its area in m²?`, o.area, [o.W * o.H, o.area + o.nw, o.area - o.nh], "Subtract the corner from the big rectangle.", [`${o.W} × ${o.H} = ${o.W * o.H}.`, `${o.nw} × ${o.nh} = ${o.nw * o.nh}.`, `${o.W * o.H} − ${o.nw * o.nh} = ${o.area}.`], { figure: lfig(o), figureAlt: lalt(o) }); },
];
