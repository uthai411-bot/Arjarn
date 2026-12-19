// t18: Area by tiling and length x width
import { num, word, choice, mc, ch4, nm, two, tbl, once, gridSvg, rectSvg } from "./g3-math-new-lib.mjs";

const C = (n) => n.toLocaleString("en-US");

export const topic = {
  title: "Area by tiling: length × width",
  goals: [
    "Find area by covering a shape with unit squares and counting them by rows and columns",
    "Find the area of a rectangle by multiplying length × width, in cm² and m²",
    "Find a missing side when you know the area and the other side",
    "Tell area and perimeter apart, and solve area word problems",
  ],
  standard: "CCSS 3.MD.5, 3.MD.6, 3.MD.7a-b (area by tiling with unit squares, and multiplying side lengths); NC Y4 Maths: find the area of rectilinear shapes",
  lesson: [
    { type: "text", text: "Area tells you how much flat surface a shape covers. When a builder tiles a floor, the tiles must cover the floor with no gaps and no overlaps. If every tile is a square of the same size, then the area is simply the number of tiles. A square that measures 1 cm on each side is a unit square. It has an area of 1 square centimetre, written 1 cm²." },
    { type: "figure", svg: gridSvg(3, 5, 15), alt: "A rectangle of 15 equal squares in 3 rows and 5 columns, all shaded." },
    { type: "text", text: "You do not need to count the squares one by one. The squares are in equal rows, so multiply. This rectangle has 3 rows with 5 squares in each row. 3 × 5 = 15, so its area is 15 square units. If each square is 1 cm by 1 cm, the area is 15 cm²." },
    { type: "example", title: "Count by rows: 4 rows of 6 square-centimetre tiles", steps: ["There are 4 rows, and each row has 6 tiles.", "4 × 6 = 24.", "The area is 24 cm²."] },
    { type: "text", text: "Now picture a rectangle that is 8 cm long and 5 cm wide. If you lay unit squares along the length, 8 fit in one row. The width of 5 cm means 5 such rows fit. So the number of squares is 8 × 5 = 40. This is the rule for every rectangle: area = length × width." },
    { type: "figure", svg: rectSvg("8 cm", "5 cm", 1.7), alt: "A rectangle labelled 8 cm along the top and 5 cm down the right side." },
    { type: "example", title: "A classroom floor is 7 m long and 6 m wide", steps: ["Use area = length × width.", "7 × 6 = 42.", "Big floors use square metres. One square metre is a square 1 m by 1 m.", "The area is 42 m²."] },
    { type: "example", title: "Find a missing side: area 36 cm², length 9 cm", steps: ["Write 9 × n = 36, where n is the width.", "Use division: 36 ÷ 9 = 4.", "n = 4, so the width is 4 cm.", "Check: 9 × 4 = 36."] },
    {
      type: "terms",
      terms: [
        { term: "area", meaning: "The amount of flat surface a shape covers, measured in square units." },
        { term: "square centimetre (cm²)", meaning: "The area of a square that is 1 cm long and 1 cm wide." },
        { term: "square metre (m²)", meaning: "The area of a square that is 1 m long and 1 m wide." },
        { term: "perimeter", meaning: "The distance around the edge of a shape, measured in cm or m." },
      ],
    },
    { type: "text", text: "Area and perimeter are different. Perimeter is a LENGTH, the distance around the outside, so it is in cm or m. Area is a SURFACE, so it is in cm² or m². Rectangles that have the same area can have different perimeters. Look at three rectangles that each have an area of 12 cm²." },
    {
      type: "table",
      table: tbl(
        ["Length", "Width", "Area", "Perimeter"],
        [
          ["12 cm", "1 cm", "12 cm²", "26 cm"],
          ["6 cm", "2 cm", "12 cm²", "16 cm"],
          ["4 cm", "3 cm", "12 cm²", "14 cm"],
        ],
        "Same area, different perimeters",
      ),
    },
    { type: "example", title: "A square with sides of 6 cm", steps: ["A square has equal sides, so length = width = 6 cm.", "Area = 6 × 6 = 36 cm².", "Perimeter = 4 × 6 = 24 cm.", "Remember: the area is in cm² and the perimeter is in cm."] },
    { type: "example", title: "Cost: a floor is 5 m by 4 m, and tiles cost ฿50 for each square metre", steps: ["Area = 5 × 4 = 20 m².", "Cost = 20 × ฿50.", "20 × 50 = 1,000.", "The tiles cost ฿1,000."] },
    { type: "tip", text: "Common mistakes. (1) Adding instead of multiplying: a 7 cm by 5 cm rectangle has area 7 × 5 = 35 cm², not 12. (2) Writing cm instead of cm² for an area. (3) Mixing up area and perimeter. Ask yourself: am I covering the inside (area) or walking round the edge (perimeter)?" },
    { type: "text", text: "Go further: suppose a rectangle has a perimeter of 20 cm. A 5 cm by 5 cm square has area 25 cm². A 6 cm by 4 cm rectangle has area 24 cm². A 9 cm by 1 cm rectangle has area only 9 cm². The same perimeter can give very different areas, and the square holds the most. Can you find another rectangle with perimeter 20 cm?" },
    { type: "think", text: "Why do we use square units for area but ordinary units like cm for length? Draw a 3 cm by 2 cm rectangle and explain." },
  ],
  practice: [
    num("The rectangle is made of unit squares. How many squares cover it?", 12, "3 * 4", "Count the rows and the squares in a row, then multiply.", ["There are 3 rows with 4 squares in each row.", "3 × 4 = 12.", "12 squares cover it."], { figure: gridSvg(3, 4, 12), figureAlt: "A rectangle of equal squares with 3 rows and 4 columns." }),
    num("Each square is 1 cm by 1 cm. What is the area of the rectangle in cm²?", 30, "5 * 6", "Rows times squares in a row.", ["There are 5 rows of 6 squares.", "5 × 6 = 30.", "The area is 30 cm²."], { unit: "cm²", figure: gridSvg(5, 6, 30), figureAlt: "A rectangle of equal squares with 5 rows and 6 columns." }),
    num("A rectangle is 7 cm long and 3 cm wide. What is its area in cm²?", 21, "7 * 3", "Area = length × width.", ["7 × 3 = 21.", "The area is 21 cm²."], { unit: "cm²" }),
    num("A garden is 9 m long and 4 m wide. What is its area in m²?", 36, "9 * 4", "Multiply the length by the width.", ["9 × 4 = 36.", "The area is 36 m²."], { unit: "m²" }),
    num("A square has sides of 8 cm. What is its area in cm²?", 64, "8 * 8", "In a square, the length and width are the same.", ["Length = width = 8 cm.", "8 × 8 = 64.", "The area is 64 cm²."], { unit: "cm²" }),
    num("A rectangle has an area of 48 cm² and a length of 8 cm. What is its width in cm?", 6, "48 // 8", "Write 8 × n = 48.", ["8 × n = 48.", "48 ÷ 8 = 6.", "The width is 6 cm."], { unit: "cm" }),
    mc("Which unit is best for the area of a book cover?", ["cm", "cm²", "m", "ml"], 1, "Area is measured in square units.", ["Area is a surface, so it needs square units.", "A book cover is small, so use square centimetres.", "The unit is cm²."]),
    num("A rectangle is 6 cm long and 4 cm wide. What is its perimeter in cm?", 20, "2 * (6 + 4)", "Perimeter is the distance all the way round.", ["6 + 4 + 6 + 4 = 20.", "The perimeter is 20 cm."], { unit: "cm" }),
    mc("Which rectangle has an area of 24 cm²?", ["5 cm by 5 cm", "6 cm by 4 cm", "7 cm by 4 cm", "8 cm by 4 cm"], 1, "Multiply the two sides of each rectangle.", ["5 × 5 = 25, 7 × 4 = 28 and 8 × 4 = 32.", "6 × 4 = 24.", "The rectangle 6 cm by 4 cm has an area of 24 cm²."]),
    num("A floor has 8 rows of 9 square tiles. How many tiles cover the floor?", 72, "8 * 9", "Rows times tiles in a row.", ["8 × 9 = 72.", "72 tiles cover the floor."], { unit: "tiles" }),
    num("A floor is 6 m by 5 m. Tiles cost ฿40 for each square metre. How much do the tiles cost in baht?", 1200, "6 * 5 * 40", "Find the area first, then multiply by the price.", ["Area = 6 × 5 = 30 m².", "30 × 40 = 1,200.", "The tiles cost ฿1,200."], { unit: "baht" }),
    num("Krit says a 7 cm by 5 cm rectangle has an area of 24 cm². What is the correct area in cm²?", 35, "7 * 5", "He added the sides and doubled. Multiply instead.", ["Area = length × width.", "7 × 5 = 35.", "The area is 35 cm²."], { unit: "cm²" }),
    mc("Three rectangles each have an area of 16 cm². Which has the smallest perimeter?", ["1 cm by 16 cm", "2 cm by 8 cm", "4 cm by 4 cm"], 2, "Work out the perimeter of each rectangle.", ["1 by 16: perimeter 34 cm. 2 by 8: perimeter 20 cm.", "4 by 4: perimeter 16 cm.", "The square, 4 cm by 4 cm, has the smallest perimeter."]),
    num("A rectangular garden is 12 m long and 5 m wide. How many square metres of grass cover it?", 60, "12 * 5", "Area = length × width.", ["12 × 5 = 60.", "60 m² of grass cover it."], { unit: "m²" }),
    num("A rectangle has an area of 54 cm² and a length of 9 cm. What is its perimeter in cm?", 30, "2 * (9 + 54 // 9)", "Find the width first.", ["9 × n = 54, so n = 54 ÷ 9 = 6.", "Perimeter = 9 + 6 + 9 + 6 = 30.", "The perimeter is 30 cm."], { unit: "cm" }),
  ],
  check: [
    num("A rectangle is 11 m long and 6 m wide. What is its area in m²?", 66, "11 * 6", "Area = length × width.", ["11 × 6 = 66.", "The area is 66 m²."], { unit: "m²" }),
    num("A rectangle has an area of 42 cm² and a width of 6 cm. What is its length in cm?", 7, "42 // 6", "Write n × 6 = 42.", ["n × 6 = 42.", "42 ÷ 6 = 7.", "The length is 7 cm."], { unit: "cm" }),
  ],
  quest: "Tile the Treasure Room",
  story: {
    hook: [
      { who: "narrator", text: "The treasure room on Treasure Isle II has a bare stone floor.", mood: "calm" },
      { who: "Win", text: "It is 8 m long and 7 m wide. Each tile is 1 m by 1 m.", mood: "curious" },
      { who: "Nok", text: "How many tiles do we need? I don't want to count them one by one!", mood: "sad" },
      { who: "Hoot", text: "Hoo! Is there a quicker way than counting?", mood: "curious" },
    ],
    ending: [
      { who: "Nok", text: "There are 7 rows of 8 tiles. We multiply!", mood: "excited" },
      { who: "Win", text: "8 × 7 = 56 tiles. The area is 56 m².", mood: "calm" },
      { who: "narrator", text: "The last tile clicks into place and the treasure chest rises.", mood: "hype" },
      { who: "teacher", text: "You used rows and columns instead of counting one by one. Clever strategy!", mood: "excited" },
    ],
  },
  facts: ["A square kilometre is 1,000,000 square metres, because 1,000 × 1,000 = 1,000,000.", "In Thailand, land is often measured in rai. One rai is 1,600 square metres, a square about 40 m by 40 m."],
};

const dims = (r, lo = 3, hi = 12) => [r.int(lo, hi), r.int(lo, hi)];

export const r2 = [
  (r) => { const a = r.int(2, 6), b = r.int(3, 8); const n0 = nm(r); return num(`${n0} covers a rectangle with unit squares, as in the picture. How many squares are there?`, a * b, `${a} * ${b}`, "Rows times columns.", [`There are ${a} rows with ${b} squares in each row.`, `${a} × ${b} = ${a * b}.`], { figure: gridSvg(a, b, a * b), figureAlt: `A rectangle of equal squares with ${a} rows and ${b} columns.` }); },
  (r) => { const a = r.int(2, 6), b = r.int(3, 8); const n0 = nm(r); return num(`${n0} draws a rectangle on squared paper. Each square is 1 cm by 1 cm. What is the area of the rectangle in cm²?`, a * b, `${a} * ${b}`, "Count rows and columns, then multiply.", [`${a} rows of ${b} squares.`, `${a} × ${b} = ${a * b}.`, `The area is ${a * b} cm².`], { unit: "cm²", figure: gridSvg(a, b, a * b), figureAlt: `A rectangle of equal squares with ${a} rows and ${b} columns.` }); },
  (r) => { const [a, b] = dims(r, 3, 9); return num(`A rectangle is ${a} cm long and ${b} cm wide. What is its area in cm²?`, a * b, `${a} * ${b}`, "Area = length × width.", [`${a} × ${b} = ${a * b}.`, `The area is ${a * b} cm².`], { unit: "cm²" }); },
  (r) => { const [a, b] = dims(r, 4, 12); return num(`A playground is ${a} m long and ${b} m wide. What is its area in m²?`, a * b, `${a} * ${b}`, "Multiply the length by the width.", [`${a} × ${b} = ${a * b}.`, `The area is ${a * b} m².`], { unit: "m²" }); },
  (r) => { const a = r.int(3, 12); return num(`A square has sides of ${a} cm. What is its area in cm²?`, a * a, `${a} * ${a}`, "Length and width are the same in a square.", [`${a} × ${a} = ${a * a}.`, `The area is ${a * a} cm².`], { unit: "cm²" }); },
  (r) => { const [a, b] = dims(r, 3, 9); return num(`A rectangle has an area of ${a * b} cm² and a length of ${a} cm. What is its width in cm?`, b, `${a * b} // ${a}`, `Write ${a} × n = ${a * b}.`, [`${a} × n = ${a * b}.`, `${a * b} ÷ ${a} = ${b}.`, `The width is ${b} cm.`], { unit: "cm" }); },
  (r) => { const [a, b] = dims(r, 3, 9); return num(`A rectangle has an area of ${a * b} m² and a width of ${b} m. What is its length in m?`, a, `${a * b} // ${b}`, `Write n × ${b} = ${a * b}.`, [`n × ${b} = ${a * b}.`, `${a * b} ÷ ${b} = ${a}.`, `The length is ${a} m.`], { unit: "m" }); },
  (r) => { const [a, b] = dims(r, 3, 9); return num(`A floor has ${a} rows of ${b} square tiles. How many tiles cover the floor?`, a * b, `${a} * ${b}`, "Rows times tiles in a row.", [`${a} × ${b} = ${a * b}.`, `${a * b} tiles cover the floor.`], { unit: "tiles" }); },
  (r) => { const [a, b] = dims(r, 3, 9); return num(`A rectangle is ${a} cm long and ${b} cm wide. What is its perimeter in cm?`, 2 * (a + b), `2 * (${a} + ${b})`, "Add all four sides.", [`${a} + ${b} + ${a} + ${b} = ${2 * (a + b)}.`, `The perimeter is ${2 * (a + b)} cm.`], { unit: "cm" }); },
  (r) => { const [a, b] = dims(r, 3, 9); return choice(r, `A rectangle is ${a} cm by ${b} cm. Which gives its area?`, `${a} × ${b} = ${a * b} cm²`, [`${a} + ${b} = ${a + b} cm²`, `${a} + ${b} + ${a} + ${b} = ${2 * (a + b)} cm²`, `${a} × ${b} = ${a * b} cm`], "Area is length × width, in square units.", [`Area = ${a} × ${b} = ${a * b}.`, "Area is measured in cm²."]); },
  (r) => { const [a, b] = dims(r, 4, 9), n1 = nm(r), price = r.pick([20, 30, 40, 50]); return num(`${n1}'s floor is ${a} m by ${b} m. Floor tiles cost ฿${price} for each square metre. How much do the tiles cost in baht?`, a * b * price, `${a} * ${b} * ${price}`, "Find the area, then multiply by the price.", [`Area = ${a} × ${b} = ${a * b} m².`, `${a * b} × ${price} = ${a * b * price}.`, `The tiles cost ฿${a * b * price}.`], { unit: "baht" }); },
  (r) => { const [a, b] = dims(r, 3, 9); return word(`Is the perimeter or the area of a ${a} cm by ${b} cm rectangle measured in cm²? Type perimeter or area.`, ["area"], "Which one measures the surface?", ["Area measures the surface and uses square units.", "Perimeter is a length and uses cm.", "The answer is area."]); },
  (r) => { const [a, b] = dims(r, 3, 9); const c = a + b; return num(`A rectangle is ${a} m long and ${b} m wide. What is its area in m²?`, a * b, `${a} * ${b}`, "Multiply, do not add.", [`${a} × ${b} = ${a * b}.`, `The area is ${a * b} m².`], { unit: "m²", figure: rectSvg(`${a} m`, `${b} m`, Math.max(1.2, Math.min(2.2, a / b))), figureAlt: `A rectangle ${a} m long and ${b} m wide.` }); },
  (r) => { const [a, b] = dims(r, 3, 9); const [u1, u2] = [`${a} cm by ${b} cm`, `${b + 1} cm by ${a} cm`]; return choice(r, `Which rectangle has the bigger area: ${u1} or ${u2}?`, u2, [u1, "They are the same"], "Work out both areas.", [`${u1}: ${a * b} cm².`, `${u2}: ${(b + 1) * a} cm².`, `${u2} is bigger.`]); },
];

export const r3 = [
  (r) => { const [a, b] = dims(r, 3, 9), [c, d] = dims(r, 3, 9); return num(`A rectangle is ${a} cm by ${b} cm. A second rectangle is ${c} cm by ${d} cm. What is their total area in cm²?`, a * b + c * d, `${a} * ${b} + ${c} * ${d}`, "Find each area, then add.", [`${a} × ${b} = ${a * b}.`, `${c} × ${d} = ${c * d}.`, `${a * b} + ${c * d} = ${a * b + c * d}.`], { unit: "cm²" }); },
  (r) => { const [a, b] = dims(r, 4, 9), [c, d] = dims(r, 4, 9); if (a * b === c * d) return null; const x = `${a} cm by ${b} cm`, y = `${c} cm by ${d} cm`; return choice(r, `Which rectangle has the bigger area: ${x} or ${y}?`, a * b > c * d ? x : y, [a * b > c * d ? y : x, "They have the same area"], "Work out both areas.", [`${x}: ${a * b} cm².`, `${y}: ${c * d} cm².`, `${a * b > c * d ? x : y} is bigger.`]); },
  (r) => { const [a, b] = dims(r, 3, 9); const c = a * b; return num(`A rectangle has an area of ${c} cm² and a length of ${a} cm. What is its perimeter in cm?`, 2 * (a + b), `2 * (${a} + ${c} // ${a})`, "Find the width first.", [`${a} × n = ${c}, so n = ${c} ÷ ${a} = ${b}.`, `Perimeter = ${a} + ${b} + ${a} + ${b} = ${2 * (a + b)}.`], { unit: "cm" }); },
  (r) => { const s = r.int(3, 9); return num(`A square has a perimeter of ${4 * s} cm. What is its area in cm²?`, s * s, `${s} * ${s}`, "Find one side first.", [`Side = ${4 * s} ÷ 4 = ${s} cm.`, `Area = ${s} × ${s} = ${s * s}.`], { unit: "cm²" }); },
  (r) => { const [a, b] = dims(r, 4, 9); const bad = a + b; return num(`${nm(r)} says the area of a ${a} cm by ${b} cm rectangle is ${bad} cm². What is the correct area in cm²?`, a * b, `${a} * ${b}`, "Do we add or multiply for area?", [`Area = ${a} × ${b} = ${a * b}.`, `The area is ${a * b} cm².`], { unit: "cm²" }); },
  (r) => { const [a, b] = dims(r, 4, 9); const t = r.pick([2, 3, 4]); return num(`A rectangular lawn is ${a} m by ${b} m. A path of area ${t * 3} m² cuts across it. How many m² of grass are left?`, a * b - t * 3, `${a} * ${b} - ${t * 3}`, "Total area minus the path.", [`Lawn: ${a} × ${b} = ${a * b} m².`, `${a * b} − ${t * 3} = ${a * b - t * 3}.`], { unit: "m²" }); },
  (r) => { const p = r.pick([12, 16, 20, 24]); const w = r.int(2, p / 4 - 1); const l = p / 2 - w; return num(`A rectangle has a perimeter of ${p} cm and a length of ${l} cm. What is its area in cm²?`, l * w, `${l} * ${w}`, "Find the width using the perimeter.", [`Length + width = ${p} ÷ 2 = ${p / 2}.`, `Width = ${p / 2} − ${l} = ${w}.`, `Area = ${l} × ${w} = ${l * w}.`], { unit: "cm²" }); },
  (r) => { const [a, b] = dims(r, 4, 10); const tile = r.pick([2, 3]); return num(`A floor is ${a * tile} m by ${b * tile} m. It is covered with square tiles that are ${tile} m by ${tile} m. How many tiles are needed?`, a * b, `${a} * ${b}`, `How many tiles fit along each side?`, [`Along the length: ${a * tile} ÷ ${tile} = ${a} tiles.`, `Along the width: ${b * tile} ÷ ${tile} = ${b} tiles.`, `${a} × ${b} = ${a * b} tiles.`]); },
  (r) => { const a = r.int(2, 5), b = r.int(3, 9); const [n1] = two(r); return num(`${n1} paints a wall that is ${b} m long and ${a} m high. One tin covers 10 m². How many tins does ${n1} need? (Tins cannot be shared.)`, Math.ceil((a * b) / 10), `-(-${a * b} // 10)`, "Find the area, then think about whole tins.", [`Area = ${b} × ${a} = ${a * b} m².`, `${a * b} ÷ 10 = ${(a * b) / 10}, so you need whole tins.`, `${Math.ceil((a * b) / 10)} tins are needed.`], { unit: "tins" }); },
  (r) => { const [a, b] = dims(r, 3, 9); return word(`A ${a} cm by ${b} cm rectangle has area ${a * b} cm². A 1 cm by ${a * b} cm rectangle has the same area. Which has the bigger perimeter? Type the first or the second.`, ["second", "the second", "2nd"], "Work out both perimeters.", [`First: 2 × (${a} + ${b}) = ${2 * (a + b)} cm.`, `Second: 2 × (1 + ${a * b}) = ${2 * (1 + a * b)} cm.`, "The second has the bigger perimeter."]); },
  (r) => { const a = r.int(3, 9), b = r.int(2, 5); return num(`A rectangle is ${a} cm long and ${b} cm wide. A rectangle that is twice as long and the same width has what area in cm²?`, 2 * a * b, `2 * ${a} * ${b}`, "Double the length first.", [`New length = ${2 * a} cm.`, `Area = ${2 * a} × ${b} = ${2 * a * b}.`], { unit: "cm²" }); },
];

export const r4 = [
  (r) => { const [a, b] = dims(r, 6, 15); return num(`Find the area of a rectangle that is ${a} cm long and ${b} cm wide.`, a * b, `${a} * ${b}`, "Area = length × width.", [`${a} × ${b} = ${a * b}.`, `The area is ${a * b} cm².`], { unit: "cm²" }); },
  (r) => { const [a, b] = dims(r, 4, 12); return num(`A hall floor is ${a} m by ${b} m. What is its perimeter in m?`, 2 * (a + b), `2 * (${a} + ${b})`, "Add all four sides.", [`${a} + ${b} + ${a} + ${b} = ${2 * (a + b)}.`], { unit: "m" }); },
  (r) => { const [a, b] = dims(r, 5, 12); const bad = 2 * (a + b); return word(`Fah says the area of a ${a} cm by ${b} cm rectangle is ${bad} cm². What did she work out by mistake? Type perimeter or area.`, ["perimeter"], "Look at what she calculated: 2 × (length + width).", [`2 × (${a} + ${b}) = ${bad}.`, "That is the distance round the edge.", "She worked out the perimeter."]); },
  (r) => { const [a, b] = dims(r, 5, 9); const c = a * b; return ch4(r, `A rectangle has area ${c} cm² and one side of ${a} cm. What is the other side?`, `${b} cm`, [`${c - a} cm`, `${c + a} cm`, `${a * 2} cm`], `Write ${a} × n = ${c}.`, [`${c} ÷ ${a} = ${b}.`, `The other side is ${b} cm.`]); },
  (r) => { const [a, b] = dims(r, 4, 9), p = r.pick([30, 40, 50, 60]); return num(`${nm(r)} wants to cover a ${a} m by ${b} m floor with carpet at ฿${p} for each m². What is the total cost in baht?`, a * b * p, `${a} * ${b} * ${p}`, "Area first, then cost.", [`Area = ${a} × ${b} = ${a * b} m².`, `${a * b} × ${p} = ${C(a * b * p)}.`], { unit: "baht" }); },
  (r) => { const [a, b] = dims(r, 3, 9), [c, d] = dims(r, 3, 9); return num(`An L-shaped garden is made of two rectangles: ${a} m by ${b} m and ${c} m by ${d} m. What is the total area in m²?`, a * b + c * d, `${a} * ${b} + ${c} * ${d}`, "Find the area of each rectangle and add.", [`${a} × ${b} = ${a * b}.`, `${c} × ${d} = ${c * d}.`, `${a * b} + ${c * d} = ${a * b + c * d}.`], { unit: "m²" }); },
  (r) => { const s = r.int(4, 12); return ch4(r, `A square has a side of ${s} cm. Which pair is its area and perimeter?`, `area ${s * s} cm², perimeter ${4 * s} cm`, [`area ${4 * s} cm², perimeter ${s * s} cm`, `area ${2 * s} cm², perimeter ${s * s} cm`, `area ${s * s} cm, perimeter ${4 * s} cm²`], `Area is s × s. Perimeter is 4 × s.`, [`Area = ${s} × ${s} = ${s * s} cm².`, `Perimeter = 4 × ${s} = ${4 * s} cm.`]); },
  (r) => { const a = r.int(3, 9), b = r.int(3, 9), k = r.int(2, 4); return num(`Rectangle A is ${a} cm by ${b} cm. Rectangle B has ${k} times the area of A. What is the area of B in cm²?`, k * a * b, `${k} * ${a} * ${b}`, "Find the area of A first.", [`A: ${a} × ${b} = ${a * b} cm².`, `B: ${k} × ${a * b} = ${k * a * b} cm².`], { unit: "cm²" }); },
  (r) => { const y = r.pick([4, 5, 8]), x = r.int(2, y - 1), k = r.int(3, 9); return num(`Work out [[${x}/${y}]] of ${y * k}.`, x * k, `${x} * ${k}`, `Find one part first: ${y * k} ÷ ${y}.`, [`${y * k} ÷ ${y} = ${k}.`, `${x} × ${k} = ${x * k}.`]); },
  (r) => { const a = r.int(2, 9), b = r.int(100, 400); return num(`Work out ${a} × ${b}.`, a * b, `${a} * ${b}`, "Multiply each part: hundreds, tens and ones.", [`${a} × ${b} = ${a * b}.`]); },
  (r) => { const [a, b] = dims(r, 5, 12); return num(`A rectangle is ${a} cm by ${b} cm. By how many cm is its perimeter greater than the length of its longer side?`, 2 * (a + b) - Math.max(a, b), `2 * (${a} + ${b}) - ${Math.max(a, b)}`, "Find the perimeter, then take away the longer side.", [`Perimeter = ${2 * (a + b)} cm.`, `Longer side = ${Math.max(a, b)} cm.`, `${2 * (a + b)} − ${Math.max(a, b)} = ${2 * (a + b) - Math.max(a, b)}.`], { unit: "cm" }); },
  (r) => { const p = r.pick([14, 18, 22, 26]), h = p / 2; const w = r.int(2, h - 3), l = h - w; const valid = new Set(); for (let i = 1; i < h; i++) valid.add(i * (h - i)); const wr = [l * w + 1, l * w + 2, l * w - 1, l * w + 3, p, p + 1, l * w + 5].filter((x) => !valid.has(x)); return ch4(r, `A rectangle has perimeter ${p} cm. Which could be its area in cm²?`, l * w, wr.slice(0, 3), `Try pairs of sides that add to ${h}.`, [`Length + width = ${h}.`, `${l} + ${w} = ${h}, and ${l} × ${w} = ${l * w}.`, `The area could be ${l * w} cm².`]); },
];
