// Island 59 "Maker Meadow" (G5, island 10 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: Grade 5 science fair: collect data, sort it, train Nano, program the show, as a team
// Strands: DES, DAT, AI, PRG, ALG. Theme: meadow. Full brief: docs/botopia-islands.json ("59").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 59.
//   1. Tutorial (sort, write-program): Survey Stand: favourite-fruit survey with sweetness and crunch. Sort into 3 groups; the conclusion is an AI-card multiple choice.
//   2. Practice (train, write-program): Prize Pumpkin Judge: add at most 4 examples to reach 90% on the test set.
//   3. Twist (team, mini-project): Stage Crew: one robot collects lights while the other waits, then both reach their flags without bumping.
//   4. Debug (blocks, fix-bug): The robot dance show has a wrong nested-loop count and an If with the wrong sensor.
//   5. Boss (blocks, mini-project): Grand Show: search two rows for 3 gears, mining crates, ending on the stage; the counter shows crates checked. 3 test maps.
import type { LevelDef } from "../levels.ts";

// Twist: two robots that each run their own program only exist on Team Island, so Stage Crew is a
// swarm level (both robots run ONE program at the same time). The roles come from where each robot
// stands: Robot 1 has a clear path and collects the 3 lights, Robot 2 faces the backstage wall and
// waits 3 steps. The swarm engine does not check bumping, so the map is built so the honest solution
// never puts both robots on one square at the same step (Robot 2 walks down the same column 3 steps
// behind Robot 1); without the wait, Robot 2 would bump the wall straight away.
const STAGE_HEIGHTS = [
  ".........",
  ".1111111.",
  ".1111111.",
  ".1111111.",
  ".1111111.",
  ".1111111.",
  ".1111123.",
  ".1111111.",
  ".........",
];

const SHOW_HEIGHTS = [
  "..........",
  ".11111111.",
  ".11111111.",
  ".11111111.",
  ".11111111.",
  ".11111123.",
  "..........",
];

export const ISLAND_59: LevelDef[] = [
  // ---------------------------------------------------------------- 1. Tutorial: sort lab
  {
    kind: "sort",
    title: "Survey Stand",
    tag: "Tutorial",
    theme: "meadow",
    mission:
      "Our class did a fruit survey! Each card is one child's favourite fruit. Help Nano sort the 12 votes into 3 groups: Crunchy, Sweet and soft, and Sour.",
    learn: "To investigate data, sort it into groups, count each group, and then say only what the data really shows.",
    heights: [
      "...........",
      ".111111111.",
      ".111111111.",
      ".112221111.",
      ".112221111.",
      ".111111123.",
      ".111111111.",
      "...........",
    ],
    objects: [
      "...........",
      ".T..fff..T.",
      "..P.....C..",
      "...HHH..C..",
      "...HHH.E...",
      ".f.......L.",
      ".T.....f.T.",
      "...........",
    ],
    features: [
      { id: "sweet", label: "Sweetness", unit: "/10", step: 1, min: 0, max: 10 },
      { id: "crunch", label: "Crunch", unit: "/10", step: 1, min: 0, max: 10 },
    ],
    baskets: [
      { id: "crunchy", label: "Crunchy", emoji: "💥" },
      { id: "sweet", label: "Sweet and soft", emoji: "🍯" },
      { id: "sour", label: "Sour", emoji: "😝" },
    ],
    items: [
      { name: "Apple", emoji: "🍎", f: { sweet: 6, crunch: 8 }, truth: "crunchy" },
      { name: "Mango", emoji: "🥭", f: { sweet: 9, crunch: 1 }, truth: "sweet" },
      { name: "Lemon", emoji: "🍋", f: { sweet: 1, crunch: 2 }, truth: "sour" },
      { name: "Green apple", emoji: "🍏", f: { sweet: 4, crunch: 8 }, truth: "crunchy" },
      { name: "Banana", emoji: "🍌", f: { sweet: 8, crunch: 1 }, truth: "sweet" },
      { name: "Kiwi", emoji: "🥝", f: { sweet: 4, crunch: 2 }, truth: "sour" },
      { name: "Grapes", emoji: "🍇", f: { sweet: 7, crunch: 3 }, truth: "sweet" },
      { name: "Pear", emoji: "🍐", f: { sweet: 6, crunch: 7 }, truth: "crunchy" },
      { name: "Strawberry", emoji: "🍓", f: { sweet: 8, crunch: 2 }, truth: "sweet" },
      { name: "Star fruit", emoji: "⭐", f: { sweet: 3, crunch: 5 }, truth: "sour" },
      { name: "Cucumber", emoji: "🥒", f: { sweet: 2, crunch: 9 }, truth: "crunchy" },
      { name: "Watermelon", emoji: "🍉", f: { sweet: 7, crunch: 5 }, truth: "sweet" },
    ],
    target: 1,
    maxRules: 2,
    solution: {
      rules: [
        { feat: "crunch", op: ">", val: 6, basket: "crunchy" },
        { feat: "sweet", op: ">", val: 5, basket: "sweet" },
      ],
      otherwise: "sour",
    },
    hints: [
      "Tap the Crunch header to sort the table. Which fruits are very crunchy?",
      "Put the Crunchy rule first, so a fruit that is crunchy AND sweet, like an apple, still goes to Crunchy. Then look at Sweetness.",
      "Rule 1: If Crunch > 6 → Crunchy. Rule 2: If Sweetness > 5 → Sweet and soft. Otherwise → Sour.",
    ],
    ai: {
      title: "What does our survey say?",
      body:
        "Sweet and soft got 5 votes, Crunchy got 4 and Sour got 3. A fruit shop app could use data like this to recommend fruit. But remember: we only asked 12 children in one class.",
      question: "What is an honest conclusion from our survey?",
      options: [
        "In our class, sweet and soft fruit got the most votes",
        "Every child in the world likes mango best",
        "Sour fruit is bad fruit",
      ],
      answer: 0,
      why: "Honest results say only what the data shows. We asked one class, so we can talk about our class, not the whole world. And 'fewest votes' does not mean 'bad'.",
    },
  },

  // ---------------------------------------------------------------- 2. Practice: train lab
  // Hidden rule: a pumpkin wins a prize ribbon when it is heavy (weight > 6) AND round (roundness > 5).
  {
    kind: "train",
    title: "Prize Pumpkin Judge",
    tag: "Practice",
    theme: "farm",
    mission:
      "It's the pumpkin contest! Nano is the judge, but it gives prizes to the wrong pumpkins. Add at most 4 examples so Nano judges at least 90% of the test pumpkins right.",
    learn: "To train an AI for a real job, add examples where it makes mistakes, then test it on pumpkins it has never seen.",
    axes: { x: "Weight", y: "Roundness" },
    classes: [
      { id: "prize", label: "Prize ribbon", color: "#f4a300" },
      { id: "grow", label: "Keep growing", color: "#6a994e" },
    ],
    k: 1,
    start: [
      { x: 9, y: 9, c: "prize" },
      { x: 2, y: 3, c: "grow" },
    ],
    test: [
      { x: 8, y: 8, c: "prize" },
      { x: 9, y: 6.5, c: "prize" },
      { x: 7.5, y: 9, c: "prize" },
      { x: 7, y: 6.5, c: "prize" },
      { x: 3, y: 8, c: "grow" },
      { x: 9, y: 3, c: "grow" },
      { x: 5, y: 5, c: "grow" },
      { x: 2, y: 2, c: "grow" },
      { x: 5.5, y: 9, c: "grow" },
      { x: 9.5, y: 1.5, c: "grow" },
    ],
    target: 0.9,
    maxAdd: 4,
    solution: {
      add: [
        { x: 4, y: 8, c: "grow" },
        { x: 8, y: 3, c: "grow" },
      ],
    },
    heights: [
      "..........",
      ".11111111.",
      ".11111111.",
      ".11211111.",
      ".11111111.",
      ".11111123.",
      ".11111111.",
      "..........",
    ],
    objects: [
      "..........",
      ".CC.CC.CC.",
      ".CC.CC.CC.",
      "...H....P.",
      ".E........",
      ".f.....CL.",
      ".T..ff..T.",
      "..........",
    ],
    hints: [
      "Press Test Nano. Look at the pumpkins it gets wrong. Where are they on the chart?",
      "A prize pumpkin must be heavy AND round. Nano gives prizes to pumpkins that are only round, or only heavy. Show it some of those as Keep growing.",
      "Add a Keep growing example at weight 4, roundness 8. Add another Keep growing example at weight 8, roundness 3.",
    ],
    ai: {
      title: "Learning what you like",
      body:
        "A music or video app works a bit like Nano. It learns from examples: what you played, liked and skipped. Then it guesses what you will like next. This is called a recommendation system.",
      question: "How does a video app learn what to recommend to you?",
      options: ["From what you watched, liked and skipped", "It reads your mind", "It asks your teacher every day"],
      answer: 0,
      why: "Recommendation systems learn from examples of what you did. Just like Nano, better examples help them make better guesses, and they are still only guesses.",
    },
  },

  // ---------------------------------------------------------------- 3. Twist: team (swarm)
  {
    kind: "code",
    title: "Stage Crew",
    tag: "Twist",
    theme: "meadow",
    swarm: true,
    mission:
      "Showtime! Two robots share one stage and ONE program. Robot 1 is the light crew: it collects the 3 light gears. Robot 2 is the dancer: it waits backstage. Then both walk to their own flag without bumping.",
    learn: "In a team, everyone can follow the same plan but do a different job, and waiting your turn stops crashes.",
    heights: STAGE_HEIGHTS,
    objects: [
      ".........",
      ".f....H..",
      ".P.......",
      "..EGGG...",
      ".T.....f.",
      ".........",
      ".....F.L.",
      ".ff...T..",
      ".........",
    ],
    tests: [
      {
        heights: STAGE_HEIGHTS,
        objects: [
          ".........",
          ".f...EH..",
          ".P.......",
          ".........",
          ".T.....f.",
          ".....F...",
          ".......L.",
          ".ff...T..",
          ".........",
        ],
      },
    ],
    palette: ["F", "L", "R", "Z", "rep", "ifelse", "until"],
    conds: ["pathAhead"],
    par: 7,
    solution:
      "for i in range(3):\n    if path_ahead():\n        forward()\n    else:\n        wait()\nright()\nwhile not at_flag():\n    forward()",
    mustFail: [
      // no waiting: the dancer walks straight into the backstage wall
      "for i in range(3):\n    forward()\nright()\nwhile not at_flag():\n    forward()",
      // no light crew job: Robot 1 skips the lights and walks off the stage
      "right()\nwhile not at_flag():\n    forward()",
    ],
    hints: [
      "Robot 2 starts facing the backstage wall, so it can't move yet. Which block lets a robot stay still for one step?",
      "Repeat 3 times: if the path ahead is clear, move forward, else wait. Robot 1 collects the lights while Robot 2 waits.",
      "Repeat 3 { if path ahead → forward(), else → wait() }. Then right(), then repeat until the flag: forward().",
    ],
    ai: {
      title: "Every team needs roles",
      body:
        "Big apps, like the ones that recommend videos, are built by teams. Some people collect data, some write code, some test it and some check that it is fair to everyone.",
      question: "Your team is building a fruit-recommending app. Why give each person a role?",
      options: [
        "So the work is shared and nothing is forgotten",
        "So one person can do everything alone",
        "So nobody needs to talk to each other",
      ],
      answer: 0,
      why: "Clear roles share the work and make sure every job gets done, like testing and fairness checks. Team members still talk a lot, so their parts fit together.",
    },
  },

  // ---------------------------------------------------------------- 4. Debug: two bugs
  {
    kind: "code",
    title: "Dance Floor Bugs",
    tag: "Debug",
    theme: "hall",
    mission:
      "Nano's dance show goes wrong! The program has TWO bugs: one loop count is wrong, and one If checks the wrong sensor. Fix both so Nano collects the 2 spotlight gears and dances to the flag.",
    learn: "Fix bugs one at a time: find where Nano first goes wrong, fix that line, and run again.",
    heights: [
      "..........",
      ".22222223.",
      ".22222222.",
      ".22111222.",
      ".22121222.",
      ".11121112.",
      ".22222222.",
      "..........",
    ],
    objects: [
      "..........",
      ".T.ff..fL.",
      ".P......T.",
      "......f...",
      "...G.G....",
      ".E.....F..",
      ".f..T..f..",
      "..........",
    ],
    palette: ["F", "L", "R", "rep", "ifelse"],
    conds: ["pathAhead", "pathLeft", "pathRight"],
    par: 6,
    starter:
      "for i in range(5):\n    for j in range(3):\n        forward()\n    if path_ahead():\n        left()\n    else:\n        right()",
    solution:
      "for i in range(5):\n    for j in range(2):\n        forward()\n    if path_left():\n        left()\n    else:\n        right()",
    mustFail: [
      // only the loop count fixed: the wrong sensor still turns Nano the wrong way
      "for i in range(5):\n    for j in range(2):\n        forward()\n    if path_ahead():\n        left()\n    else:\n        right()",
      // only the sensor fixed: Nano still walks 3 squares and hits the seats
      "for i in range(5):\n    for j in range(3):\n        forward()\n    if path_left():\n        left()\n    else:\n        right()",
    ],
    hints: [
      "Run it and watch the very first dance step. Does Nano walk too far before it turns?",
      "Each dance step is 2 squares long, so the inner Repeat must be 2. After that, look at the If: Nano should turn left when there is a path on its LEFT.",
      "Change the inner Repeat from 3 to 2. Change the If sensor from 'path ahead' to 'path left'. Keep left() in Then and right() in Else.",
    ],
    ai: {
      title: "Checking the wrong thing",
      body:
        "Some apps mostly check how long you watch. But watching for a long time is not the same as liking something. An app that checks the wrong signal is like an If with the wrong sensor.",
      question: "An app only counts how long you watch. What could go wrong?",
      options: [
        "It may show videos you watch but don't really enjoy",
        "It will always know exactly what you love",
        "Nothing can go wrong",
      ],
      answer: 0,
      why: "How long you watch is not the same as how much you like it. Good apps check better signals, and let you say 'not interested'.",
    },
  },

  // ---------------------------------------------------------------- 5. Boss: the whole grade
  {
    kind: "code",
    title: "Grand Show",
    tag: "Boss",
    theme: "meadow",
    night: true,
    mission:
      "Tonight is the Grand Show! Search both rows for the 3 gears, mine every crate (rock) on the way, and finish on the stage flag. Nano's counter must show how many crates it opened. One program must work on all 3 maps.",
    learn: "A big program joins small ideas: a function for one row, a loop, an If, and a counter that counts only what is real.",
    heights: SHOW_HEIGHTS,
    objects: [
      "..........",
      ".T..f..fT.",
      ".E.RG.R...",
      ".FG.R..G..",
      ".P..f..f..",
      ".f.....TL.",
      "..........",
    ],
    counterGoal: 3,
    tests: [
      {
        heights: SHOW_HEIGHTS,
        objects: [
          "..........",
          ".T..f..fT.",
          ".EG..R.G..",
          ".F.R.G....",
          ".P..f..f..",
          ".f.....TL.",
          "..........",
        ],
        counterGoal: 2,
      },
      {
        heights: SHOW_HEIGHTS,
        objects: [
          "..........",
          ".T..f..fT.",
          ".ERGR..G..",
          ".F.RG.R...",
          ".P..f..f..",
          ".f.....TL.",
          "..........",
        ],
        counterGoal: 4,
      },
    ],
    palette: ["F", "L", "R", "M", "rep", "if", "fn", "count"],
    conds: ["pathAhead", "rockAhead"],
    par: 10,
    solution:
      "def lane():\n    for i in range(6):\n        if rock_ahead():\n            mine()\n            counter += 1\n        forward()\n\nlane()\nright()\nforward()\nright()\nlane()",
    mustFail: [
      // counts every square it checks, not the crates it opens
      "def lane():\n    for i in range(6):\n        if rock_ahead():\n            mine()\n        counter += 1\n        forward()\n\nlane()\nright()\nforward()\nright()\nlane()",
      // forgets the counter
      "def lane():\n    for i in range(6):\n        if rock_ahead():\n            mine()\n        forward()\n\nlane()\nright()\nforward()\nright()\nlane()",
      // forgets to check for crates
      "def lane():\n    for i in range(6):\n        forward()\n\nlane()\nright()\nforward()\nright()\nlane()",
    ],
    hints: [
      "Both rows are 6 steps long. Make a function lane() that walks one row, and call it twice with a U-turn in between.",
      "Inside lane(): repeat 6 times. If there is a rock ahead, mine it and add 1 to the counter. Then move forward. Count only real crates!",
      "def lane(): repeat 6 { if rock ahead: mine(), counter += 1 }, then forward(). Main program: lane(), right(), forward(), right(), lane().",
    ],
    ai: {
      title: "Only what you already like?",
      body:
        "A recommendation app could show you only things like the ones you already liked. That is easy and fun, but you might never find anything new. Some people call this a 'bubble'.",
      question: "Should an app show you only things like the ones you already like?",
      options: ["Yes, only what I already like", "Mostly what I like, plus some new surprises", "Totally random things"],
      answer: -1,
      why: "There is no single right answer. Good apps should tell you why they recommend something, and let you choose what you see.",
      whyEach: [
        "Comfy and fun, but you may never discover a new hobby, song or idea.",
        "A balance: you still get what you enjoy, and you sometimes find something new to love.",
        "Lots of surprises, but most of them may not fit you at all, so it gets boring fast.",
      ],
    },
  },
];
