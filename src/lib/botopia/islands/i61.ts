// Island 61 "Driftwood Docks" (G6, island 4 of 11: Big Bots 3: Functions, Bytes and First Python).
// Topic: Review: functions, parameters, events, and testing a trained model
// Strands: PRG, AI, DBG, IMP. Theme: forest. Full brief: docs/botopia-islands.json ("61").
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: read-only Walk(2), right, Walk(3), Climb(1). Fill the tile after each call, then run.
//   2. Practice (blocks, parsons): A shuffled starter mixes the inside of Hop(n) and the main calls. Rebuild both parts to cross the docks.
//   3. Twist (train, test-cases): Driftwood or Shell? Add examples, then reach 85% on a hidden exam set you never trained on.
//   4. Debug (chat, fix-bug): The dock shop bot answers 'opening times' to 'can I return this?'. Remove the overlapping keyword and set the fallback.
//   5. Boss (blocks, mini-project): Dock Delivery: Walk(n) plus while/if-else reach 3 piers on 2 test maps, collecting crates.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

const UNKNOWN = { id: "unknown", label: "I can't help with that", reply: "Sorry, I can't help with that. Please ask a helper at the counter." };

// The trace program: the child reads it (py2 view). The tracing copy below adds one print per table row:
// the line that just ran, the number painted on the plank under Nano, and the way Nano faces.
const TRACE_PROGRAM = [
  "def walk(n):",
  "    for i in range(n):",
  "        forward()",
  "",
  "def climb(n):",
  "    for i in range(n):",
  "        jump()",
  "",
  "walk(2)",
  "right()",
  "walk(3)",
  "climb(1)",
].join("\n");
const TRACE_REFERENCE = [
  "def walk(n):",
  "    for i in range(n):",
  "        forward()",
  "",
  "def climb(n):",
  "    for i in range(n):",
  "        jump()",
  "",
  "walk(2)",
  "print(9, number(), facing())",
  "right()",
  "print(10, number(), facing())",
  "walk(3)",
  "print(11, number(), facing())",
  "climb(1)",
  'print(12, "flag" if at_flag() else number(), facing())',
].join("\n");

const WALK = "def walk(n):\n    for i in range(n):\n        forward()";

export const ISLAND_61: LevelDef[] = [
  // ---------------------------------------------------------------- 1. Tutorial: trace table
  {
    kind: "predict",
    title: "Plank by Plank",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Driftwood Docks! Every plank has a number painted on it. Read the program, then fill in the table: after each call, which line just ran, which plank is Nano on, and which way does it face? Type flag if Nano is on the flag.",
    learn: "Tracing means following a program one call at a time and writing down where Nano is after each call.",
    question: "After each call, write the line number, the plank under Nano and the way Nano faces (N, E, S or W).",
    view: "py2",
    program: TRACE_PROGRAM,
    reference: TRACE_REFERENCE,
    ask: "table",
    table: { cols: ["line", "plank", "faces"], fill: [1, 2, 3] },
    heights: [
      "11111",
      "1.1.1",
      "11111",
      "1.1.1",
      "..2..",
    ],
    objects: [
      "E86.9",
      ".....",
      "2.5.7",
      "3.4.1",
      "..F..",
    ],
    hints: [
      "The first row is done for you. Start on Nano's plank and follow the calls from line 9 down.",
      "right() turns Nano but does not move it, so the plank stays the same. walk(3) moves 3 planks in the way Nano faces.",
      "Line 10: plank 6, facing S. Line 11: Nano walks 3 planks south to plank 4. Line 12: climb(1) jumps onto the flag.",
    ],
    ai: {
      title: "AI in everyday apps",
      body:
        "Lots of apps you use every day have a little AI inside. A phone keyboard guesses your next word, a map app guesses how busy the roads are, and a music app guesses which song you'll like next. Each guess comes from patterns in lots of old examples.",
      question: "Which of these uses AI to make a guess?",
      options: [
        "A phone keyboard that suggests the next word",
        "A light switch that turns the lamp on",
        "A paper map in a drawer",
      ],
      answer: 0,
      why: "The keyboard learned from many sentences which words often come next. The switch and the paper map just do the same thing every time.",
    },
  },

  // ---------------------------------------------------------------- 2. Practice: parsons (shuffled starter)
  // Adapted: the block editor has no special Parsons mode, so the starter holds every block the answer
  // needs (and nothing more) in a shuffled order. The child moves the blocks into place.
  {
    kind: "code",
    title: "Crate Stack Shuffle",
    tag: "Practice",
    theme: "forest",
    mission:
      "A wave knocked Nano's program over and the blocks got mixed up! hop(n) should climb n crate steps, and the main program should use it to reach the top of the crate tower. Move the blocks back where they belong.",
    learn: "A function definition says HOW to do a job. A call says WHEN to do it, and the number in the call says how many times.",
    heights: [
      ".......",
      ".11223.",
      ".....3.",
      ".11..4.",
      ".12..4.",
      ".....5.",
      ".....5.",
      ".....6.",
      ".......",
    ],
    objects: [
      ".......",
      ".E.....",
      ".......",
      ".P.....",
      ".fL....",
      ".......",
      ".......",
      ".....F.",
      ".......",
    ],
    palette: ["F", "L", "R", "J", "rep", "fn"],
    // The lesson is definition vs calls, so the win needs hop(n) to be called: plain repeat loops
    // without the function (the mustFail below) reach the flag but do not win.
    check: { reach: true, uses: ["fn"] },
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "def hop(n):\n    for i in range(n):\n        jump()\n        jump()\n\nhop(2)\nright()\nhop(3)",
      "for i in range(2):\n    forward()\n    jump()\nright()\nfor i in range(3):\n    forward()\n    jump()",
    ],
    starter: "def hop(n):\n    right()\n    for i in range(n):\n        jump()\n        forward()\n\nhop(3)\nhop(2)",
    par: 6,
    solution: "def hop(n):\n    for i in range(n):\n        forward()\n        jump()\n\nhop(2)\nright()\nhop(3)",
    hints: [
      "Press Step and watch Nano at the first crate step. Does Nano need to walk or jump first?",
      "The turn is not part of every hop. Take right() out of hop(n) and put it between the two calls.",
      "hop(n) is: repeat n times { forward, jump }. The main program is: hop(2), turn right, hop(3).",
    ],
    ai: {
      title: "Working kindly on shared code",
      body:
        "Real programmers often work on the same project online. When they find a mistake in a teammate's part, they leave a kind comment that explains the problem, instead of deleting the work or making fun of it.",
      question: "Your teammate's part of a shared project has a bug. What is the best thing to do?",
      options: [
        "Leave a kind comment that shows where the bug is",
        "Delete their part without telling them",
        "Post a joke about the bug in the class chat",
      ],
      answer: 0,
      why: "A kind, clear comment helps your teammate fix it and learn. Teams build better things when everyone feels safe to make mistakes.",
    },
  },

  // ---------------------------------------------------------------- 3. Twist: hidden exam
  // Hidden rule: it is a shell when Shine is bigger than Wood grain (x > y), otherwise driftwood.
  // The visible test set lives mostly in the top half. The secret exam also has bottom-left items, so
  // fixing only the test set (one driftwood example near 5, 8) gets 100% on the test but 71% on the exam.
  {
    kind: "train",
    title: "Driftwood or Shell?",
    tag: "Twist",
    theme: "harbor",
    mission:
      "Nano sorts the beach finds: driftwood or shell? Add examples until Nano passes its test. But watch out: the judges also have a secret exam with beach finds you will never see. Nano needs 85% on both!",
    learn: "A model must be checked on a hidden exam it never trained on. Doing well on the test you can see is not enough.",
    axes: { x: "Shine", y: "Wood grain" },
    classes: [
      { id: "driftwood", label: "Driftwood", color: "#a0522d" },
      { id: "shell", label: "Shell", color: "#ff8fab" },
    ],
    k: 1,
    start: [
      { x: 2, y: 7, c: "driftwood" },
      { x: 7, y: 6, c: "shell" },
    ],
    test: [
      { x: 1, y: 8, c: "driftwood" },
      { x: 3, y: 9, c: "driftwood" },
      { x: 5, y: 8, c: "driftwood" },
      { x: 6, y: 9, c: "driftwood" },
      { x: 4, y: 6, c: "driftwood" },
      { x: 2, y: 5, c: "driftwood" },
      { x: 6, y: 7.5, c: "driftwood" },
      { x: 4.5, y: 9.5, c: "driftwood" },
      { x: 8, y: 7, c: "shell" },
      { x: 9, y: 5, c: "shell" },
      { x: 7, y: 4, c: "shell" },
      { x: 9, y: 8.5, c: "shell" },
      { x: 8, y: 3, c: "shell" },
      { x: 5.5, y: 4.5, c: "shell" },
    ],
    exam: [
      { x: 1, y: 3, c: "driftwood" },
      { x: 0.5, y: 1.5, c: "driftwood" },
      { x: 3, y: 5, c: "driftwood" },
      { x: 2, y: 9, c: "driftwood" },
      { x: 4.5, y: 7, c: "driftwood" },
      { x: 6.5, y: 8, c: "driftwood" },
      { x: 2, y: 1, c: "shell" },
      { x: 3.5, y: 2, c: "shell" },
      { x: 1.5, y: 0.5, c: "shell" },
      { x: 5, y: 3, c: "shell" },
      { x: 9, y: 2, c: "shell" },
      { x: 6, y: 1, c: "shell" },
      { x: 7.5, y: 6.5, c: "shell" },
      { x: 3, y: 2.5, c: "shell" },
    ],
    target: 0.85,
    maxAdd: 3,
    solution: {
      add: [
        { x: 5.5, y: 8, c: "driftwood" },
        { x: 2.5, y: 1, c: "shell" },
        { x: 1, y: 2.5, c: "driftwood" },
      ],
    },
    heights: [
      "...........",
      ".111111111.",
      ".111111111.",
      ".111221111.",
      ".111221111.",
      ".111111111.",
      ".111111123.",
      "...........",
    ],
    objects: [
      "...........",
      ".T.......T.",
      "...........",
      "....HH.....",
      "...........",
      ".P....E....",
      "........L..",
      "...........",
    ],
    hints: [
      "Press Test and look at the wrong answers. Then think: what kinds of beach finds does the test NOT show?",
      "Fix the top of the chart with a Driftwood example. Then look at the empty bottom-left corner: the secret exam has finds there too.",
      "Add Driftwood at shine 5.5, grain 8. Add Shell at shine 2.5, grain 1, and Driftwood at shine 1, grain 2.5.",
    ],
    ai: {
      title: "The secret exam",
      body:
        "A spam filter in your email learned from millions of old emails. Before it is used, engineers test it on new emails it has never seen. If it only works on emails it already knows, it has memorised them, not learned.",
      question: "Why do engineers test an AI on examples it never trained on?",
      options: [
        "To see if it works on new things, not just the ones it remembers",
        "Because old examples are boring",
        "To make the AI run faster",
      ],
      answer: 0,
      why: "Real users bring new things every day. A hidden exam shows how the AI will do in the real world.",
    },
  },

  // ---------------------------------------------------------------- 4. Debug: chat keyword overlap
  // Bugs in the start keywords: "return" is in BOTH Opening times and Returns (a tie goes to the first
  // intent, Opening times), and the greedy word "can" sends questions the shop can't answer to Opening
  // times instead of the fallback. Removing both lets those messages reach Returns or the fallback.
  {
    kind: "chat",
    title: "Return to Opening Times?",
    tag: "Debug",
    theme: "harbor",
    mission:
      "A customer asked the dock shop bot 'Can I return this?' and it told them the opening times! Find the keywords that are in the wrong place, so every question gets the right answer, or the honest 'I can't help' reply.",
    learn: "If the same keyword is in two intents, the bot can pick the wrong one. Each keyword should belong to just one intent.",
    heights: [
      "...........",
      ".111111111.",
      ".111111111.",
      ".111.11111.",
      ".111.11111.",
      ".111111111.",
      ".111111123.",
      "...........",
    ],
    objects: [
      "...........",
      ".H.H....T..",
      "...........",
      "...........",
      "......E....",
      ".P.........",
      "........L..",
      "...........",
    ],
    intents: [
      { id: "hours", label: "Opening times", reply: "We are open from 8 am to 6 pm. Lunch break is 12 to 1." },
      { id: "returns", label: "Returns", reply: "You can return or swap things within 7 days. Please bring your receipt." },
      { id: "price", label: "Prices", reply: "Prices are on the blue labels. Ask me about one thing at a time!" },
      UNKNOWN,
    ],
    train: [
      { text: "What time do you open?", intent: "hours" },
      { text: "When do you close today?", intent: "hours" },
      { text: "When do you return from lunch?", intent: "hours" },
      { text: "Can I return these boots?", intent: "returns" },
      { text: "I want a refund, please.", intent: "returns" },
      { text: "Can I swap this hat for a bigger one?", intent: "returns" },
      { text: "How much is the fishing net?", intent: "price" },
      { text: "What is the price of the rope?", intent: "price" },
      { text: "Does the bucket cost a lot?", intent: "price" },
      { text: "Can I bring my dog inside?", intent: "unknown" },
      { text: "Do you like pizza?", intent: "unknown" },
    ],
    test: [
      { text: "What time do you close?", intent: "hours" },
      { text: "Is the shop open now?", intent: "hours" },
      { text: "Are you back from lunch yet?", intent: "hours" },
      { text: "Can I return this?", intent: "returns" },
      { text: "This cup is broken. Can I have a refund?", intent: "returns" },
      { text: "Can I swap this for a red one?", intent: "returns" },
      { text: "How much are the boots?", intent: "price" },
      { text: "What does a paddle cost?", intent: "price" },
      { text: "Can I park my bike here?", intent: "unknown" },
      { text: "Do you sell ice cream?", intent: "unknown" },
      { text: "You are a silly robot!", intent: "unknown" },
    ],
    start: {
      hours: ["open", "close", "lunch", "return", "can"],
      returns: ["return", "refund", "swap"],
      price: ["how much", "price", "cost"],
    },
    // 100%, not 90%: with 11 customers a 90% target let a child remove only "can" and win while
    // "Can I return this?" (the bug in the title) still got the opening times.
    target: 1,
    maxWords: 9,
    solution: {
      hours: ["open", "close", "lunch"],
      returns: ["return", "refund", "swap"],
      price: ["how much", "price", "cost"],
    },
    hints: [
      "Press Test and read the wrong answers. Which keyword did Nano match in 'Can I return this?'",
      "'return' is in Opening times AND in Returns, and Opening times wins the tie. 'can' is in almost every question, even ones the shop can't answer.",
      "Remove 'return' and 'can' from Opening times. Keep 'lunch' there for 'When do you return from lunch?'.",
    ],
    ai: {
      title: "When a message is mean",
      body:
        "Shop bots and game chats sometimes get unkind messages. People get them too. Cyberbullying is when someone is mean to a person online again and again. The best response is not to be mean back: save the message, block or report the sender, and tell an adult you trust.",
      question: "A classmate keeps sending you mean messages in a game chat. What should you do?",
      options: [
        "Send something even meaner back",
        "Save the messages, block or report them, and tell a trusted adult",
        "Keep it a secret and hope it stops",
      ],
      answer: 1,
      why: "Being mean back makes it worse, and keeping it secret leaves you alone with it. Saving, reporting and telling an adult gets you real help.",
    },
  },

  // ---------------------------------------------------------------- 5. Boss: Dock Delivery
  // Every pier is 3 planks long, so walk(3) fits every map; only the turns change, so the program needs
  // if / else to choose the turn. Main map: right then left. Test 1: left then right. Test 2: right, right.
  {
    kind: "code",
    title: "Dock Delivery",
    tag: "Boss",
    theme: "harbor",
    mission:
      "Delivery day! Nano must walk along 3 piers and pick up a crate on each one. Every pier is 3 planks long, but the turns are different on each map. Write ONE program with walk(n), a loop and if / else that works on all 3 maps.",
    learn: "A function with an input does the same job again and again. A loop with if / else lets one program choose the right turn on any map.",
    ...trails(
      { moves: "E3 S3 E3", marks: { 2: "G", 5: "G", 8: "G" } },
      { moves: "E3 N3 E3", marks: { 2: "G", 4: "G", 8: "G" } },
      { moves: "E3 S3 W3", marks: { 1: "G", 6: "G", 8: "G" } },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    conds: ["atFlag", "pathAhead", "pathLeft", "pathRight"],
    par: 7,
    check: { reach: true, uses: ["fn", "ifelse"] },
    solution: `${WALK}\n\nwhile not at_flag():\n    walk(3)\n    if path_left():\n        left()\n    else:\n        right()`,
    mustFail: [
      // the turn never changes: right works on the main map's first corner but not on test 1
      `${WALK}\n\nwhile not at_flag():\n    walk(3)\n    right()`,
      // the main map's moves typed out: they miss the other maps
      `${WALK}\n\nwalk(3)\nright()\nwalk(3)\nleft()\nwalk(3)`,
      // skips walk(n): one step at a time with path sensors reaches every flag, but the open check
      // below asks for the function and the if / else this Boss is about
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
    ],
    hints: [
      "Each pier is 3 planks, so walk(3) gets Nano to the end of a pier. What changes from map to map?",
      "At the end of a pier, Nano must turn toward the next pier. Use if / else with a sensor to pick left or right.",
      "Repeat until at the flag: walk(3), then if path on the left: turn left, else: turn right.",
    ],
    ai: {
      title: "Should an AI decide alone?",
      body:
        "Many games use AI to spot mean messages in chat. It is fast and checks millions of messages. But it can make mistakes, like blocking a joke between friends or missing a mean message written in a clever way.",
      question: "Should an AI be allowed to ban a player by itself, with no person checking?",
      options: [
        "Yes, the AI is fast and fair enough",
        "No, a person should check before a ban",
        "The AI can act quickly, but a player can ask a person to check",
      ],
      answer: -1,
      whyEach: [
        "Speed helps stop bullying fast, but an AI can be wrong, and a wrong ban feels very unfair.",
        "A person can understand jokes and context better, but checking every message by hand is very slow.",
        "Many apps mix both: the AI acts fast, and people fix its mistakes when a player asks. Fast and fair together.",
      ],
      why: "There is no perfect answer. AI is fast but makes mistakes, people are careful but slow. Good apps use both.",
    },
  },
];
