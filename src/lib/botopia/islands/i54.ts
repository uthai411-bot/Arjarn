// Island 54 "Twin Gate Glade" (G5, island 4 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: AND, OR, NOT: join two checks into one decision
// Strands: ALG, MTH, SYS, DAT. Theme: meadow. Full brief: docs/botopia-islands.json ("54").
// The 5 levels follow these briefs:
//   1. Tutorial (sort, fill-gap): Jam fruit must be ripe AND soft. Rule 1 sends ripeness < 5 to 'wait'; add rule 2 (softness > 6 to 'jam'); otherwise goes to 'shop'. (The lab has no AND operator, so order does the work.)
//   2. Practice (sort, write-program): Parcels go on the truck if weight > 8 OR size > 7, otherwise on the bike. Build two rules that point to the same basket.
//   3. Twist (blocks, test-cases): T-junction maps where only 'if path_left: if path_right: ...' wins all 3 test maps; a single If is a mustFail.
//   4. Debug (sort, fix-bug): The 'safe to swim' rule uses > where it needs <, so every stormy day says 'swim'. Fix the comparison.
//   5. Boss (sort, mini-project): Glade Gatekeeper: sort tickets into 'ride', 'kids' ride' and 'sorry' using age and height (AND) or a helper pass (OR). Bonus star for 3 rules or fewer; the AI card has a 4-row truth table.
// Notes:
//   - Twist: two maps use a 4-way crossing and one a T-junction. With only T-junctions, "walk until blocked,
//     then turn left" would also win without any If, so the crossings make the AND check really needed.
//   - Debug: a correct jellyfish rule sits above the buggy wind rule, so "safe to swim" is an AND by rule order.
//   - Boss: the Height buttons move in 5s, so "140 cm+" is written "Height > 135" (no 10+ ticket is 136-139).
import type { LevelDef } from "../levels.ts";

export const ISLAND_54: LevelDef[] = [
  // ------------------------------------------------------------------ 1. Tutorial: AND by rule order
  {
    kind: "sort",
    title: "Jam Jar Gate",
    tag: "Tutorial",
    theme: "meadow",
    mission:
      "Granny Glade makes jam, but only from fruit that is ripe AND soft. Rule 1 already sends unripe fruit to Wait. Add rule 2 so the soft fruit goes in the Jam pot!",
    learn: "AND by rule order: rule 1 takes away fruit that fails one check, so rule 2 only sees fruit that passed it.",
    heights: [
      "............",
      ".1111111111.",
      ".1111111111.",
      ".1111122111.",
      ".1111122111.",
      ".1111111111.",
      ".1111111112.",
      "............",
    ],
    objects: [
      "............",
      ".T..CC..f.T.",
      "..P.CC..ff..",
      "....E..HH...",
      ".f.....HH...",
      "...CCC....T.",
      ".T.CCC....L.",
      "............",
    ],
    features: [
      { id: "ripe", label: "Ripeness", unit: "/10", step: 1, min: 0, max: 10 },
      { id: "soft", label: "Softness", unit: "/10", step: 1, min: 0, max: 10 },
    ],
    baskets: [
      { id: "shop", label: "Fresh for the shop", emoji: "🧺" },
      { id: "wait", label: "Wait - not ripe", emoji: "🌱" },
      { id: "jam", label: "Jam pot", emoji: "🍯" },
    ],
    items: [
      { name: "Strawberry 1", emoji: "🍓", f: { ripe: 8, soft: 9 }, truth: "jam" },
      { name: "Strawberry 2", emoji: "🍓", f: { ripe: 3, soft: 2 }, truth: "wait" },
      { name: "Blueberry 1", emoji: "🫐", f: { ripe: 7, soft: 4 }, truth: "shop" },
      { name: "Blueberry 2", emoji: "🫐", f: { ripe: 2, soft: 8 }, truth: "wait" },
      { name: "Peach 1", emoji: "🍑", f: { ripe: 9, soft: 7 }, truth: "jam" },
      { name: "Peach 2", emoji: "🍑", f: { ripe: 6, soft: 3 }, truth: "shop" },
      { name: "Fig 1", emoji: "🟣", f: { ripe: 4, soft: 9 }, truth: "wait" },
      { name: "Fig 2", emoji: "🟣", f: { ripe: 8, soft: 8 }, truth: "jam" },
      { name: "Cherry", emoji: "🍒", f: { ripe: 1, soft: 5 }, truth: "wait" },
      { name: "Apricot 1", emoji: "🟠", f: { ripe: 5, soft: 6 }, truth: "shop" },
      { name: "Apricot 2", emoji: "🟠", f: { ripe: 10, soft: 10 }, truth: "jam" },
      { name: "Blueberry 3", emoji: "🫐", f: { ripe: 7, soft: 1 }, truth: "shop" },
    ],
    target: 1,
    maxRules: 2,
    starter: {
      rules: [{ feat: "ripe", op: "<", val: 5, basket: "wait" }],
      otherwise: "shop",
    },
    solution: {
      rules: [
        { feat: "ripe", op: "<", val: 5, basket: "wait" },
        { feat: "soft", op: ">", val: 6, basket: "jam" },
      ],
      otherwise: "shop",
    },
    hints: [
      "Press Test. Which fruit lands in the wrong basket? Look at how soft it is.",
      "Add rule 2 under rule 1. Sort by Softness and find where the very soft fruit starts.",
      "Rule 2: If Softness > 6 → Jam pot. Keep it UNDER rule 1, so soft fruit that is not ripe still waits.",
    ],
    ai: {
      title: "Tiny switches called gates",
      body:
        "A computer chip is full of tiny switches. Groups of switches make logic gates. An AND gate gives 1 (yes) only when BOTH of its inputs are 1. Your two rules work like an AND gate: ripe AND soft makes jam.",
      question: "An AND gate gets a 1 and a 0. What comes out?",
      options: ["0 (no)", "1 (yes)", "2"],
      answer: 0,
      why: "AND needs both inputs to be 1. One of them is 0, so the answer is 0. Gates only ever give 0 or 1.",
    },
  },

  // ------------------------------------------------------------------ 2. Practice: OR = two rules, one basket
  {
    kind: "sort",
    title: "Truck or Bike?",
    tag: "Practice",
    theme: "meadow",
    mission:
      "The Glade post office has a bike and a truck. A parcel goes on the truck if it is heavy OR big. Everything else rides on the bike. Write the rules!",
    learn: "OR means two rules that point to the same basket: if either one matches, the parcel goes there.",
    heights: [
      ".............",
      ".11111111111.",
      ".11111111111.",
      ".11111111111.",
      ".11111111111.",
      ".11111111111.",
      ".11111111123.",
      ".............",
    ],
    objects: [
      ".............",
      ".T...HH...T..",
      "..P..HH......",
      ".............",
      "..E......ff..",
      ".ff...T......",
      "..T.......TL.",
      ".............",
    ],
    features: [
      { id: "weight", label: "Weight", unit: "kg", step: 1, min: 0, max: 20 },
      { id: "size", label: "Size", unit: "/10", step: 1, min: 0, max: 10 },
    ],
    baskets: [
      { id: "bike", label: "Bike", emoji: "🚲" },
      { id: "truck", label: "Truck", emoji: "🚚" },
    ],
    items: [
      { name: "Letters", emoji: "✉️", f: { weight: 3, size: 2 }, truth: "bike" },
      { name: "Bricks", emoji: "🧱", f: { weight: 12, size: 3 }, truth: "truck" },
      { name: "Pillow", emoji: "🛏️", f: { weight: 2, size: 9 }, truth: "truck" },
      { name: "Bookcase", emoji: "📚", f: { weight: 10, size: 9 }, truth: "truck" },
      { name: "Shoes", emoji: "👟", f: { weight: 6, size: 5 }, truth: "bike" },
      { name: "Lamp", emoji: "💡", f: { weight: 8, size: 7 }, truth: "bike" },
      { name: "Paint tins", emoji: "🪣", f: { weight: 15, size: 6 }, truth: "truck" },
      { name: "Beach ball", emoji: "🏐", f: { weight: 1, size: 8 }, truth: "truck" },
      { name: "Toy car", emoji: "🚗", f: { weight: 5, size: 3 }, truth: "bike" },
      { name: "Gold bar", emoji: "🪙", f: { weight: 9, size: 1 }, truth: "truck" },
      { name: "Kite", emoji: "🪁", f: { weight: 4, size: 10 }, truth: "truck" },
      { name: "Teapot", emoji: "🫖", f: { weight: 7, size: 6 }, truth: "bike" },
    ],
    target: 1,
    maxRules: 2,
    solution: {
      rules: [
        { feat: "weight", op: ">", val: 8, basket: "truck" },
        { feat: "size", op: ">", val: 7, basket: "truck" },
      ],
      otherwise: "bike",
    },
    hints: [
      "Try one rule for Weight. Some parcels are still wrong. Which ones? They are light but very big!",
      "You need a second rule that ALSO points to the Truck. Two rules to one basket make an OR.",
      "Rule 1: If Weight > 8 kg → Truck. Rule 2: If Size > 7 → Truck. Otherwise → Bike.",
    ],
    ai: {
      title: "The OR gate",
      body:
        "An OR gate gives 1 (yes) when at least one of its inputs is 1. A doorbell with a front button and a back button is an OR: press either one and it rings. Your truck rules are an OR too.",
      question: "An OR gate gets a 0 and a 1. What comes out?",
      options: ["0 (no)", "1 (yes)", "It waits for another input"],
      answer: 1,
      why: "OR only needs one input to be 1. Here one input is 1, so the answer is 1.",
    },
  },

  // ------------------------------------------------------------------ 3. Twist: nested If = AND in blocks
  {
    kind: "code",
    title: "Crossroads Pond",
    tag: "Twist",
    theme: "meadow",
    mission:
      "Stepping-stone paths cross the pond. Nano must turn left only where a path goes left AND right. Side nooks are traps! One program must win all 3 maps.",
    learn: "An If inside an If is an AND: the inside block runs only when both checks are true.",
    heights: [
      "............",
      "......1.....",
      "......1.....",
      "...1..1.....",
      ".111111112..",
      "....1.1.....",
      "............",
    ],
    objects: [
      "............",
      "......F.....",
      "............",
      "...f........",
      ".E......PL..",
      "....f.......",
      "............",
    ],
    tests: [
      {
        heights: [
          ".........",
          ".........",
          ".111111..",
          "....1....",
          "....1....",
          "...11....",
          "....11...",
          "....1....",
          ".........",
        ],
        objects: [
          ".........",
          ".........",
          ".F.......",
          ".........",
          ".........",
          "...f.....",
          ".....f...",
          "....N....",
          ".........",
        ],
      },
      {
        heights: [
          "...........",
          "...1..1....",
          ".111111111.",
          "...1...1...",
          "...1.......",
          "...1.......",
          "...........",
        ],
        objects: [
          "...........",
          "......f....",
          ".........W.",
          ".......f...",
          "...........",
          "...F.......",
          "...........",
        ],
      },
    ],
    palette: ["F", "L", "R", "until", "if"],
    conds: ["pathAhead", "pathLeft", "pathRight"],
    par: 5,
    solution: "while not at_flag():\n    if path_left():\n        if path_right():\n            left()\n    forward()",
    mustFail: [
      "while not at_flag():\n    if path_left():\n        left()\n    forward()",
      "while not at_flag():\n    if path_right():\n        left()\n    forward()",
      "while path_ahead():\n    forward()\nleft()\nwhile not at_flag():\n    forward()",
      "while not at_flag():\n    if not path_ahead():\n        left()\n    forward()",
    ],
    hints: [
      "A side nook has a path on ONE side only. The real crossing has a path on the left AND on the right.",
      "One If checks one sensor. Put an If 'path right?' inside an If 'path left?', so both must be true.",
      "Repeat until flag: If path left: If path right: Turn left. After the Ifs, still inside the loop: Move forward.",
    ],
    ai: {
      title: "Billions of switches",
      body:
        "The switches inside a chip are called transistors. A modern phone chip has billions of them, each smaller than a germ. Joined together they make AND, OR and NOT gates, and gates make everything a computer does.",
      question: "About how many tiny switches are inside a modern phone chip?",
      options: ["About ten", "About a thousand", "Billions"],
      answer: 2,
      why: "Phone chips today hold billions of transistors. They are so tiny that you need a special microscope to see them.",
    },
  },

  // ------------------------------------------------------------------ 4. Debug: NOT mixed up (> vs <)
  {
    kind: "sort",
    title: "Swim Flag Mix-Up",
    tag: "Debug",
    theme: "meadow",
    mission:
      "The lake lifeguard bot is saying 'Safe to swim' on stormy days! A day is safe only with few jellyfish AND a calm wind. Find the bug in the rules and fix it.",
    learn: "Otherwise is a NOT: it catches every day the rules above did NOT match. Check that > and < point the right way.",
    heights: [
      "............",
      ".1111111111.",
      ".111....111.",
      ".11......11.",
      ".11......11.",
      ".111....111.",
      ".1111111111.",
      ".1111111112.",
      "............",
    ],
    objects: [
      "............",
      ".T.ff....T..",
      "..P.....E...",
      ".f........T.",
      "............",
      ".T........f.",
      "...CC..CC...",
      ".T........L.",
      "............",
    ],
    features: [
      { id: "jelly", label: "Jellyfish", unit: "", step: 1, min: 0, max: 10 },
      { id: "wind", label: "Wind", unit: "km/h", step: 5, min: 0, max: 60 },
    ],
    baskets: [
      { id: "sand", label: "Stay on the sand", emoji: "🏖️" },
      { id: "swim", label: "Safe to swim", emoji: "🏊" },
    ],
    items: [
      { name: "Day 1", emoji: "☀️", f: { jelly: 0, wind: 10 }, truth: "swim" },
      { name: "Day 2", emoji: "⛈️", f: { jelly: 1, wind: 45 }, truth: "sand" },
      { name: "Day 3", emoji: "🌤️", f: { jelly: 6, wind: 15 }, truth: "sand" },
      { name: "Day 4", emoji: "⛈️", f: { jelly: 0, wind: 55 }, truth: "sand" },
      { name: "Day 5", emoji: "☀️", f: { jelly: 2, wind: 5 }, truth: "swim" },
      { name: "Day 6", emoji: "🌬️", f: { jelly: 2, wind: 35 }, truth: "sand" },
      { name: "Day 7", emoji: "🌤️", f: { jelly: 1, wind: 20 }, truth: "swim" },
      { name: "Day 8", emoji: "🌬️", f: { jelly: 8, wind: 30 }, truth: "sand" },
      { name: "Day 9", emoji: "☀️", f: { jelly: 3, wind: 0 }, truth: "swim" },
      { name: "Day 10", emoji: "⛈️", f: { jelly: 4, wind: 50 }, truth: "sand" },
      { name: "Day 11", emoji: "🌤️", f: { jelly: 1, wind: 15 }, truth: "swim" },
      { name: "Day 12", emoji: "🌬️", f: { jelly: 0, wind: 40 }, truth: "sand" },
    ],
    target: 1,
    maxRules: 2,
    starter: {
      rules: [
        { feat: "jelly", op: ">", val: 3, basket: "sand" },
        { feat: "wind", op: ">", val: 25, basket: "swim" },
      ],
      otherwise: "sand",
    },
    solution: {
      rules: [
        { feat: "jelly", op: ">", val: 3, basket: "sand" },
        { feat: "wind", op: "<", val: 25, basket: "swim" },
      ],
      otherwise: "sand",
    },
    hints: [
      "Press Test. Look at the windy, stormy days. Which basket did they land in?",
      "Rule 1 (jellyfish) is fine. Read rule 2 out loud: 'If Wind is MORE than 25, swim'. Is that safe?",
      "Flip rule 2 to: If Wind < 25 km/h → Safe to swim. Every other day falls to Otherwise → Stay on the sand.",
    ],
    ai: {
      title: "The NOT gate",
      body:
        "A NOT gate has one input and flips it: 1 becomes 0, and 0 becomes 1. In 1854 George Boole wrote rules for true and false. In 1937 Claude Shannon showed that switches can follow those rules. That idea is inside every computer and every AI today.",
      question: "A NOT gate gets a 1. What comes out?",
      options: ["1", "0", "Both"],
      answer: 1,
      why: "NOT flips its input: 1 (yes) becomes 0 (no), and 0 becomes 1. Your bug flipped the wind check the same way.",
    },
  },

  // ------------------------------------------------------------------ 5. Boss: AND + OR + NOT together
  {
    kind: "sort",
    title: "Glade Gatekeeper",
    tag: "Boss",
    theme: "meadow",
    mission:
      "The Glade Fair is open! Sort 16 tickets. The Dragon ride needs age 10+ AND 140 cm+, OR a helper pass. Other under-10s go to the Kids' ride. Everyone else: sorry.",
    learn: "AND, OR and NOT work together: put your rules in the right order, so each rule only sees the tickets it should.",
    heights: [
      "..............",
      "..1111111111..",
      ".111111111111.",
      ".111112221111.",
      ".111112221111.",
      ".111111111111.",
      ".111111111111.",
      ".111111111111.",
      "..11111111123.",
      "..............",
    ],
    objects: [
      "..............",
      "..T..ff....T..",
      ".P..........T.",
      "....HH.HHH....",
      "...E...HHH..f.",
      ".ff...........",
      "......T...CC..",
      ".T...CC.......",
      "..T........L..",
      "..............",
    ],
    features: [
      { id: "age", label: "Age", unit: "years", step: 1, min: 0, max: 16 },
      { id: "height", label: "Height", unit: "cm", step: 5, min: 80, max: 180 },
      { id: "pass", label: "Helper pass", unit: "", step: 1, min: 0, max: 1 },
    ],
    baskets: [
      { id: "ride", label: "Dragon ride", emoji: "🐉" },
      { id: "kids", label: "Kids' ride", emoji: "🎠" },
      { id: "sorry", label: "Sorry, not today", emoji: "🙏" },
    ],
    items: [
      { name: "Ana", emoji: "🎟️", f: { age: 12, height: 150, pass: 0 }, truth: "ride" },
      { name: "Ben", emoji: "🎟️", f: { age: 7, height: 120, pass: 0 }, truth: "kids" },
      { name: "Chai", emoji: "🎟️", f: { age: 11, height: 131, pass: 0 }, truth: "sorry" },
      { name: "Dao", emoji: "🎫", f: { age: 9, height: 128, pass: 1 }, truth: "ride" },
      { name: "Eli", emoji: "🎟️", f: { age: 5, height: 105, pass: 0 }, truth: "kids" },
      { name: "Fern", emoji: "🎟️", f: { age: 14, height: 165, pass: 0 }, truth: "ride" },
      { name: "Gus", emoji: "🎟️", f: { age: 10, height: 135, pass: 0 }, truth: "sorry" },
      { name: "Hana", emoji: "🎟️", f: { age: 8, height: 145, pass: 0 }, truth: "kids" },
      { name: "Ivy", emoji: "🎫", f: { age: 11, height: 132, pass: 1 }, truth: "ride" },
      { name: "Jay", emoji: "🎟️", f: { age: 13, height: 142, pass: 0 }, truth: "ride" },
      { name: "Kim", emoji: "🎟️", f: { age: 6, height: 112, pass: 0 }, truth: "kids" },
      { name: "Leo", emoji: "🎟️", f: { age: 12, height: 128, pass: 0 }, truth: "sorry" },
      { name: "Mia", emoji: "🎟️", f: { age: 9, height: 141, pass: 0 }, truth: "kids" },
      { name: "Nok", emoji: "🎟️", f: { age: 10, height: 140, pass: 0 }, truth: "ride" },
      { name: "Om", emoji: "🎟️", f: { age: 4, height: 98, pass: 0 }, truth: "kids" },
      { name: "Pim", emoji: "🎫", f: { age: 15, height: 136, pass: 1 }, truth: "ride" },
    ],
    target: 1,
    maxRules: 3,
    solution: {
      rules: [
        { feat: "pass", op: ">", val: 0, basket: "ride" },
        { feat: "age", op: "<", val: 10, basket: "kids" },
        { feat: "height", op: ">", val: 135, basket: "ride" },
      ],
      otherwise: "sorry",
    },
    hints: [
      "Start with the easy OR part: anyone with a helper pass rides the Dragon. Which rule should come first?",
      "Next, send the under-10s to the Kids' ride. Now only older kids are left, so one height rule finishes the AND. Height jumps in 5s.",
      "Rule 1: Helper pass > 0 → Dragon. Rule 2: Age < 10 → Kids' ride. Rule 3: Height > 135 cm → Dragon (140 and up). Otherwise → Sorry.",
    ],
    ai: {
      title: "Truth tables",
      body:
        "A truth table lists every mix of inputs. AND for 'old enough' and 'tall enough' has 4 rows: no + no = no. no + yes = no. yes + no = no. yes + yes = YES! Chip makers check tables like this for every gate.",
      question: "In the AND truth table, how many of the 4 rows say YES?",
      options: ["Only 1", "2", "All 4"],
      answer: 0,
      why: "AND says yes only when both inputs are yes. That is just 1 row out of 4. An OR table would have 3 yes rows.",
    },
  },
];
