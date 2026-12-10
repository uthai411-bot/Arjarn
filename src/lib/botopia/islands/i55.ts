// Island 55 "Paper Kite Cliffs" (G5, island 5 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: Mid-year review: counting, binary, data rules and AND in new places
// Strands: ALG, REP, DAT, PRG, IMP. Theme: mine. Full brief: docs/botopia-islands.json ("55").
// Levels (from the brief):
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: read-only linear search along a ledge. Fill the counter value and gears found after each of 4 checks.
//   2. Practice (NEW_KIND:bits, write-program): Kite tails carry 5-bit numbers: read 3 of them and make 2 (no dots).
//   3. Twist (sort, write-program): Kites fly when wind > 3 AND wind < 8. Two rules in the right order.
//   4. Debug (blocks, fix-bug): A cliff-climbing program with repeat + jump has a wrong count and a jump in the wrong place.
//   5. Boss (blocks, mini-project): Kite Rescue: collect 4 kites up a 3-level cliff with rocks; one program for 2 maps; the counter must show kites rescued.
// AI / society thread: misinformation. Before you share, ask who made it, when, and what the evidence is.
// Notes: the Tutorial trace table needs printed rows, so it uses a read-only pseudocode view (with a
// matching Python reference). In the Boss, mine() with no rock ahead stops the run, and the palette has
// no If, so both cliffs put a rock on the first step of each zigzag and none on the second (the loop
// is "mine, jump" then just "jump"); "mine before every jump" is a mustFail. The second map is the same
// climb turned a quarter turn, so the moves really differ.
import type { LevelDef } from "../levels.ts";

export const ISLAND_55: LevelDef[] = [
  // 1. Tutorial: trace a counting search along a ledge
  {
    kind: "predict",
    title: "Ledge Check",
    tag: "Tutorial",
    theme: "mine",
    mission:
      "Nano checks 4 spots on the cliff ledge, one by one, looking for gears. Read the program. After each check, what do counter and gears show? Fill in the empty rows.",
    learn: "A search checks one spot at a time, and a counter shows how many checks it has done so far.",
    view: "text",
    lang: "pseudocode",
    program:
      'counter ← 0\ngears ← 0\nFOR EACH spot IN ledge\n    counter ← counter + 1\n    IF spot = "gear" THEN\n        gears ← gears + 1\n    ENDIF\n    OUTPUT counter, gears\nENDFOR',
    reference:
      'counter = 0\ngears = 0\nfor spot in ledge:\n    counter = counter + 1\n    if spot == "gear":\n        gears = gears + 1\n    print(counter, gears)',
    vars: { ledge: ["rock", "gear", "rock", "gear"] },
    ask: "table",
    table: { cols: ["counter", "gears"], fill: [1, 2, 3] },
    heights: [
      "..........",
      ".44444444.",
      ".33333333.",
      ".33333333.",
      "..222222..",
      "..........",
    ],
    objects: [
      "..........",
      ".T......T.",
      "..........",
      ".ERGRGF...",
      "...f..f...",
      "..........",
    ],
    hints: [
      "The counter goes up on EVERY check, gear or not.",
      "The gears number only goes up when the spot is a gear. The ledge is rock, gear, rock, gear.",
      "Check 2 finds a gear, check 3 finds a rock, check 4 finds a gear. So gears goes 0, 1, 1, 2.",
    ],
    ai: {
      title: "Who made it?",
      body:
        "A message says: 'Kites are banned on the cliffs tomorrow!' Before you share it, ask who made it. A park ranger's page is a real source. A random post with no name could be a joke, a mistake, or even made by a bot.",
      question: "You see a surprising post with no name on it. What is the best first step?",
      options: [
        "Find out who made it, and check a source you trust",
        "Share it fast so everyone knows",
        "Believe it because lots of people liked it",
      ],
      answer: 0,
      why: "Lots of likes is not proof. Checking who made it is the first step before you share.",
    },
  },

  // 2. Practice: 5-bit numbers on kite tails
  {
    kind: "bits",
    title: "Kite Tail Codes",
    tag: "Practice",
    theme: "mine",
    mission:
      "Each kite tail has a row of 5 lamps. A lamp that is on is 1, a lamp that is off is 0. Read the numbers on 3 tails, then switch lamps on to make 2 new tails.",
    learn: "5 bits are worth 16, 8, 4, 2 and 1, so they can show any number from 0 to 31.",
    labels: "numbers",
    rounds: [
      { mode: "lamps", task: "decode", cards: 5, lit: "10110", solution: 22, say: "Tail 1: add up the lamps that are on." },
      { mode: "lamps", task: "decode", cards: 5, lit: "01101", solution: 13, say: "Tail 2: which lamps are on?" },
      { mode: "lamps", task: "decode", cards: 5, lit: "11011", solution: 27, say: "Tail 3: only one lamp is off." },
      { mode: "lamps", task: "encode", cards: 5, target: 9, solution: "01001", say: "Now make a tail that says 9." },
      { mode: "lamps", task: "encode", cards: 5, target: 30, solution: "11110", say: "Last one: make 30." },
    ],
    heights: [
      ".........",
      ".3333333.",
      ".2222222.",
      ".1111111.",
      ".........",
    ],
    objects: [
      ".........",
      ".T.....T.",
      "....P....",
      ".f.....f.",
      ".........",
    ],
    hints: [
      "Under each lamp is its number: 16, 8, 4, 2, 1. Only the lamps that are on count.",
      "To read: add the numbers under the lamps that are on. For 10110 that is 16 + 4 + 2.",
      "To make a number, switch on the biggest lamp that fits, then the next one that fits. 9 = 8 + 1, and 30 = 16 + 8 + 4 + 2.",
    ],
    ai: {
      title: "When was it made?",
      body:
        "Old photos and old news often get shared again as if they were new. A storm photo from 5 years ago can scare people today. Many photo files keep the date they were taken, saved in bits, but when a picture is shared in a post you usually cannot see that date.",
      question: "A friend sends a photo of a 'huge storm right now'. What should you ask?",
      options: [
        "When was this photo really taken?",
        "How many colours does it have?",
        "Nothing, photos are always new",
      ],
      answer: 0,
      why: "Old pictures shared as new are a common kind of misinformation. Check the date before you share.",
    },
  },

  // 3. Twist: wind > 3 AND wind < 8 with two rules in the right order
  {
    kind: "sort",
    title: "Just Right Wind",
    tag: "Twist",
    theme: "mine",
    mission:
      "A kite flies when the wind is more than 3 AND less than 8. Too little wind and it drops. Too much and the string snaps! Each rule checks only one thing, so use two rules in the right order.",
    learn: "Rules are checked from the top, and the first rule that matches wins. Two rules in the right order can make an AND.",
    features: [
      { id: "wind", label: "Wind", unit: "", step: 1, min: 0, max: 10 },
      { id: "tail", label: "Tail length", unit: "cm", step: 10, min: 0, max: 100 },
    ],
    baskets: [
      { id: "stay", label: "Stay home", emoji: "🏠" },
      { id: "fly", label: "Fly today", emoji: "🪁" },
    ],
    items: [
      { name: "Day 1", emoji: "🪁", f: { wind: 2, tail: 60 }, truth: "stay" },
      { name: "Day 2", emoji: "🪁", f: { wind: 5, tail: 30 }, truth: "fly" },
      { name: "Day 3", emoji: "🪁", f: { wind: 9, tail: 50 }, truth: "stay" },
      { name: "Day 4", emoji: "🪁", f: { wind: 4, tail: 80 }, truth: "fly" },
      { name: "Day 5", emoji: "🪁", f: { wind: 7, tail: 40 }, truth: "fly" },
      { name: "Day 6", emoji: "🪁", f: { wind: 1, tail: 70 }, truth: "stay" },
      { name: "Day 7", emoji: "🪁", f: { wind: 8, tail: 30 }, truth: "stay" },
      { name: "Day 8", emoji: "🪁", f: { wind: 6, tail: 60 }, truth: "fly" },
      { name: "Day 9", emoji: "🪁", f: { wind: 3, tail: 50 }, truth: "stay" },
      { name: "Day 10", emoji: "🪁", f: { wind: 10, tail: 90 }, truth: "stay" },
      { name: "Day 11", emoji: "🪁", f: { wind: 5, tail: 20 }, truth: "fly" },
      { name: "Day 12", emoji: "🪁", f: { wind: 7, tail: 70 }, truth: "fly" },
    ],
    target: 1,
    maxRules: 2,
    solution: {
      rules: [
        { feat: "wind", op: ">", val: 7, basket: "stay" },
        { feat: "wind", op: ">", val: 3, basket: "fly" },
      ],
      otherwise: "stay",
    },
    heights: [
      "...........",
      ".444444444.",
      ".333333333.",
      ".222222222.",
      ".111111111.",
      "...........",
    ],
    objects: [
      "...........",
      ".T...H...T.",
      "...........",
      "..P....f...",
      ".f.....E.F.",
      "...........",
    ],
    hints: [
      "Sort the table by Wind. Tail length does not matter today.",
      "Try one rule first: Wind > 3 → Fly. Which days are wrong now? The very windy ones!",
      "Catch the too-windy days FIRST. Rule 1: Wind > 7 → Stay home. Rule 2: Wind > 3 → Fly. Otherwise → Stay home.",
    ],
    ai: {
      title: "What is the evidence?",
      body:
        "A post says: 'Strong winds on the cliffs all week!' Is there evidence? A weather service measures wind with real tools. A guess in a post is not evidence. Look for facts you can check, like real measurements.",
      question: "Which one is real evidence about the wind?",
      options: [
        "A post that says 'trust me, it's windy'",
        "Wind numbers measured by a weather service",
        "A cool picture of a flying kite",
      ],
      answer: 1,
      why: "Measurements from a trusted source are evidence. A 'trust me' or a nice picture is not.",
    },
  },

  // 4. Debug: wrong repeat count and a jump in the wrong place
  {
    kind: "code",
    title: "Cliff Climber Fix",
    tag: "Debug",
    theme: "mine",
    mission:
      "Nano wants to climb the stair cliff to the flag, but this program has TWO bugs. One number is wrong, and one jump is in the wrong place. Find both and fix them.",
    learn: "Debug one bug at a time: run, see where it breaks, fix that step, then run again.",
    heights: [
      "............",
      ".112233445..",
      ".112233445..",
      ".........5..",
      ".........5..",
      "............",
    ],
    objects: [
      "............",
      ".P..f....L..",
      ".E..........",
      "............",
      ".........F..",
      "............",
    ],
    palette: ["F", "L", "R", "J", "rep"],
    starter: "for i in range(3):\n    jump()\n    forward()\nright()\nforward()\nforward()",
    par: 6,
    solution: "for i in range(4):\n    forward()\n    jump()\nright()\nforward()\nforward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(4):\n    jump()\n    jump()\nright()\njump()\njump()",
    ],
    hints: [
      "Press Run and watch the first jump. On a flat tile Nano only hops in place. What should Nano do first?",
      "Each stair is a flat block and then a higher block: walk first, then jump. Swap jump and forward in the loop.",
      "Count the high steps: there are 4. Change the repeat from 3 to 4.",
    ],
    ai: {
      title: "Check before you share",
      body:
        "Fixing a bug means checking, not guessing. Checking news is the same! Some pictures online are edited, or even made by AI, to look real. Before you share, check who made it, when, and what the evidence is.",
      question: "You are not sure if a funny kite video is real. What is a good choice?",
      options: [
        "Share it anyway, it is funny",
        "Don't share it until you have checked it",
        "Add a scary title to get more views",
      ],
      answer: 1,
      why: "If you can't check it, don't share it. That stops false stories from spreading.",
    },
  },

  // 5. Boss: Kite Rescue, one program for 2 maps, the counter shows kites rescued
  {
    kind: "code",
    title: "Kite Rescue",
    tag: "Boss",
    theme: "mine",
    mission:
      "4 kites are stuck on the zigzag cliff (each gear is a stuck kite). Climb up, rescue every kite, and add 1 to the counter for each one. A rock blocks the first step of each zigzag. One program must work on BOTH cliffs, and the counter must show 4 at the flag.",
    learn: "A loop, jumps, mining and a counter can work together, and a good program works on more than one map.",
    heights: [
      "........",
      "..34454.",
      "..33444.",
      ".233344.",
      ".12233..",
      ".1122...",
      ".111....",
      "........",
    ],
    objects: [
      "........",
      ".....FL.",
      ".....G..",
      "....GR..",
      "...G....",
      ".EGR....",
      ".P.T....",
      "........",
    ],
    tests: [
      {
        heights: [
          "........",
          "..4443..",
          "..5443..",
          "...3332.",
          "...3322.",
          "....211.",
          ".....11.",
          "........",
        ],
        objects: [
          "........",
          "........",
          "..FGR...",
          "...TG...",
          ".....GR.",
          "......G.",
          ".....PN.",
          "........",
        ],
      },
    ],
    palette: ["F", "L", "R", "J", "M", "rep", "count"],
    counterGoal: 4,
    par: 10,
    solution:
      "for i in range(2):\n    forward()\n    counter += 1\n    mine()\n    jump()\n    left()\n    forward()\n    counter += 1\n    jump()\n    right()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(2):\n    jump()\n    counter += 1\n    mine()\n    jump()\n    left()\n    jump()\n    counter += 1\n    jump()\n    right()",
      // Mine at every step: Mine with no rock ahead stops the run
      "for i in range(2):\n    mine()\n    forward()\n    counter += 1\n    mine()\n    jump()\n    left()\n    mine()\n    forward()\n    counter += 1\n    jump()\n    right()",
      // forgets the rocks
      "for i in range(2):\n    forward()\n    counter += 1\n    jump()\n    left()\n    forward()\n    counter += 1\n    jump()\n    right()",
      // forgets to count
      "for i in range(2):\n    forward()\n    mine()\n    jump()\n    left()\n    forward()\n    jump()\n    right()",
      // counts only once per loop round
      "for i in range(2):\n    forward()\n    counter += 1\n    mine()\n    jump()\n    left()\n    forward()\n    jump()\n    right()",
      // mines before every jump: there is no rock on the second step
      "for i in range(2):\n    forward()\n    counter += 1\n    mine()\n    jump()\n    left()\n    forward()\n    counter += 1\n    mine()\n    jump()\n    right()",
    ],
    hints: [
      "Watch the path: walk to a kite, jump up a step, turn, walk to a kite, jump, turn the other way. It repeats!",
      "A rock sits on the first step of each zigzag: Mine, then Jump. The second step has no rock, so just Jump.",
      "Repeat 2 times: forward, counter + 1, mine, jump, left, forward, counter + 1, jump, right.",
    ],
    ai: {
      title: "Rescue the truth",
      body:
        "False stories spread fast because people share before they think. You can stop them! Ask 3 questions: Who made it? When was it made? What is the evidence? AI chatbots can make mistakes too, so check their answers the same way.",
      question: "An AI chatbot tells you a fact for your school project. What should you do?",
      options: [
        "Copy it, AI is never wrong",
        "Check it with a trusted source first",
        "Ask the chatbot to say it louder",
      ],
      answer: 1,
      why: "AI chatbots can sound sure and still be wrong. Check facts with a trusted source, like a book or an expert website.",
    },
  },
];
