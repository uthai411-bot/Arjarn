// Island 53 "Tally Trail" (G5, island 2 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: A counter remembers a number: count steps to compare programs, and linear search checks each spot in turn
// Strands: ALG, MTH, PRG. Theme: maze. Full brief: docs/botopia-islands.json ("53").
// The 5 levels:
//   1. Tutorial (blocks, faded-copy): NEW counter block (set to 0 / change by 1, shown on Nano's screen). Count the gears Nano collects; the starter has 'set counter 0' and the child adds 'change by 1' after each pickup. The level checks the final counter.
//   2. Practice (blocks, write-program): Count every forward Nano makes until the flag on 2 maps; the counter must equal the real number of moves.
//   3. Twist (NEW_KIND:predict, predict-output): Choose mode: the same search program on 3 maps where the lost gear is first, middle or last. Tap the map that needs the most moves, then watch the counters.
//   4. Debug (blocks, fix-bug): The search uses 'repeat 4' instead of 'until at_flag', so it fails when the gear is far. Fix the loop.
//   5. Boss (blocks, mini-project): Search Party: check two rows of crates (turn at the end of row 1) until the flag is found, mining crates, with the counter showing crates checked. 3 test maps.
import type { LevelDef } from "../levels.ts";
import { grid } from "./trail.ts";

// In every search level the flag is the lost gear Nano is looking for, and each tile on the way is
// one spot Nano checks. Crates (rocks) hide spots: Nano mines a crate to look inside.

const SEARCH = "while not at_flag():\n    if rock_ahead():\n        mine()\n    forward()\n    counter += 1";

const TWO_ROW_SEARCH =
  "while not at_flag():\n    if rock_ahead():\n        mine()\n        counter += 1\n    if path_ahead():\n        forward()\n    else:\n        right()\n        forward()\n        right()";

export const ISLAND_53: LevelDef[] = [
  // ---------------------------------------------------------------- 1. Tutorial: the counter block
  {
    kind: "code",
    title: "Gear Tally",
    tag: "Tutorial",
    theme: "maze",
    mission:
      "Nano has a new screen that can count! The program already walks Nano through the maze. It starts with 'Set counter to 0'. Add an 'Add 1 to counter' block right after each gear Nano picks up, so the screen shows 3 at the flag.",
    learn: "A counter remembers a number. Set it to 0 at the start, then add 1 each time something happens.",
    ...grid(["SG.G.", "####G", "####F"], "E"),
    counterGoal: 3,
    palette: ["F", "L", "R", "count"],
    par: 11,
    // A straight-line program counts the same on any map, so the level cannot force where the
    // 'Add 1 to counter' blocks go; the mission and hints teach "right after each pickup".
    starter: "counter = 0\nforward()\nforward()\nforward()\nforward()\nright()\nforward()\nforward()",
    solution:
      "counter = 0\nforward()\ncounter += 1\nforward()\nforward()\ncounter += 1\nforward()\nright()\nforward()\ncounter += 1\nforward()",
    mustFail: ["counter = 0\nforward()\nforward()\nforward()\nforward()\nright()\nforward()\nforward()"],
    hints: [
      "Watch Nano's screen as it walks. When does the number need to go up?",
      "Find each forward block that lands Nano on a gear. The 'Add 1 to counter' block goes just below it.",
      "There are 3 gears: on the 1st, the 3rd and the 5th forward. Put one 'Add 1 to counter' after each of those.",
    ],
    ai: {
      title: "Search engines count too",
      body:
        "When you search the web, a search engine looks through an index: a giant list of words and the pages that use them. It counts things like how many pages use your words, to help it choose what to show.",
      question: "What is a search engine's index most like?",
      options: ["The index at the back of a book", "A drawing of the internet", "A list of your friends"],
      answer: 0,
      why: "A book's index tells you which pages talk about a word. A search index does the same for billions of web pages.",
    },
  },

  // ---------------------------------------------------------------- 2. Practice: counting steps
  {
    kind: "code",
    title: "Step Counter",
    tag: "Practice",
    theme: "maze",
    mission:
      "How long is each maze hall? Walk Nano to the flag and count every step on its screen. One program must work in both halls, and they are not the same length!",
    learn: "Put 'Add 1 to counter' inside the loop, next to forward, and the counter tells you exactly how many steps Nano took.",
    ...grid(["S......F"], "E"),
    counterGoal: 7,
    tests: [{ ...grid(["S", ".", ".", ".", ".", ".", ".", ".", ".", "F"], "S"), counterGoal: 9 }],
    palette: ["F", "L", "R", "rep", "until", "count"],
    par: 3,
    solution: "while not at_flag():\n    forward()\n    counter += 1",
    // Note: the game keeps going until Nano is on the flag with the right count, so a big
    // 'repeat 9' would also pass both halls; hint 1 steers the child to 'Repeat until flag'.
    mustFail: [
      "for i in range(7):\n    forward()\n    counter += 1",
      "while not at_flag():\n    forward()",
      "while not at_flag():\n    forward()\ncounter += 1",
    ],
    hints: [
      "The halls are not the same length. Which loop keeps going until Nano reaches the flag, however long the hall is?",
      "Use 'Repeat until flag'. What should happen every time Nano takes one step?",
      "Repeat until flag: forward, then 'Add 1 to counter'. Both blocks go inside the loop.",
    ],
    ai: {
      title: "Counting makes search fast",
      body:
        "Computer scientists count steps to compare programs. A program that needs 10 steps beats one that needs 1000. Search engines answer in less than a second because their programs are built to need as few steps as possible.",
      question: "Program A takes 12 steps. Program B takes 30 steps for the same job. Which is faster?",
      options: ["Program A", "Program B", "They are the same"],
      answer: 0,
      why: "Fewer steps for the same job means a faster program. Counting is how we can tell.",
    },
  },

  // ---------------------------------------------------------------- 3. Twist: best and worst case
  // Adapted: predict levels can't ask "which of 3 maps", so the child predicts the moves on the
  // worst-case map (gear in the last spot) after the mission shows the best case (1 move).
  {
    kind: "predict",
    title: "Worst Case Walk",
    tag: "Twist",
    theme: "maze",
    mission:
      "This search checks spots one by one until it finds the lost gear (the flag). If the gear is in the first spot, it needs just 1 move: the best case. Here the gear hides in the very last spot. How many moves now?",
    learn: "A search that checks each spot in turn is fastest when the item is first (best case) and slowest when it is last (worst case).",
    view: "blocks",
    program: SEARCH,
    ask: "count",
    metric: "moves",
    question: "How many moves will Nano make before it finds the gear?",
    ...grid(["S.R..RR.R..F"], "E"),
    hints: [
      "Mining a crate is not a move. Only stepping forward is a move.",
      "Nano steps onto every spot until it reaches the flag. Count the spots, not the crates.",
      "Count each tile after Nano's start, up to and including the flag tile.",
    ],
    ai: {
      title: "Too many pages to check",
      body:
        "There are billions of web pages. Checking them one by one for every search would be far too slow, like the worst case every time. So search engines build their index before you even ask.",
      question: "Why does a search engine build its index before you search?",
      options: ["So it doesn't check every page each time", "So pages look prettier", "So the internet gets smaller"],
      answer: 0,
      why: "With the index ready, the engine jumps straight to pages with your words instead of checking every page.",
    },
  },

  // ---------------------------------------------------------------- 4. Debug: the search stops too early
  {
    kind: "code",
    title: "Stopped Too Soon",
    tag: "Debug",
    theme: "maze",
    mission:
      "Nano's search party works when the gear is close, but in the long halls it gives up before it finds the flag! Run it on all 3 maps, find the bug and fix the loop.",
    learn: "A search must keep going until it finds the item. 'Repeat until flag' fits any length; 'Repeat 4' only fits 4 spots.",
    ...grid(["S.R.F"], "E"),
    counterGoal: 4,
    tests: [
      { ...grid(["S", ".", "R", "R", ".", ".", "R", ".", "F"], "S"), counterGoal: 8 },
      { ...grid(["SR..R.RR..R.F"], "E"), counterGoal: 12 },
    ],
    palette: ["F", "L", "R", "M", "rep", "until", "if", "count"],
    conds: ["rockAhead"],
    par: 5,
    // Note: the game stops on the flag once the count is right, so 'repeat 12' would also pass;
    // the 12-spot map and hint 2 steer the child to 'Repeat until flag'.
    starter: "for i in range(4):\n    if rock_ahead():\n        mine()\n    forward()\n    counter += 1",
    solution: SEARCH,
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "while not at_flag():\n    mine()\n    forward()\n    counter += 1",
      "for i in range(4):\n    if rock_ahead():\n        mine()\n    forward()\n    counter += 1",
      "while not at_flag():\n    forward()\n    counter += 1",
    ],
    hints: [
      "Run it and watch the long halls. Where does Nano stop, and why there?",
      "The loop always runs 4 times. A bigger number only helps until an even longer hall comes along.",
      "Swap 'Repeat 4' for 'Repeat until flag'. Keep the blocks inside it the same.",
    ],
    ai: {
      title: "Why the top results matter",
      body:
        "Most people click one of the first few results and never look further down. So the order a search engine picks is powerful: a page that is not near the top is rarely found.",
      question: "The best answer to your question is on page 5 of the results. What usually happens?",
      options: ["Most people never see it", "Everyone reads all 5 pages", "The computer moves it up by magic"],
      answer: 0,
      why: "People stop looking early, just like Nano's buggy search. That is why ranking, the order of results, matters so much.",
    },
  },

  // ---------------------------------------------------------------- 5. Boss: Search Party
  {
    kind: "code",
    title: "Search Party",
    tag: "Boss",
    theme: "maze",
    mission:
      "The lost gear (the flag) hides somewhere in two rows of crates. Check the crates in turn until Nano finds it: mine each crate and count it. At the end of row 1, turn into row 2. One program, 3 maps, and the counter must show how many crates Nano checked!",
    learn: "A linear search checks every spot in order and can count its work as it goes.",
    ...grid(["SR.RR.RR", "##RFR.R."], "E"),
    counterGoal: 7,
    tests: [
      { ...grid(["SR.RFR.R", "RR.RR.R."], "E"), counterGoal: 2 },
      { ...grid(["S.RRR.RR", "FRR.RR.."], "E"), counterGoal: 9 },
    ],
    palette: ["F", "L", "R", "M", "until", "if", "ifelse", "count"],
    conds: ["rockAhead", "pathAhead"],
    par: 9,
    solution: TWO_ROW_SEARCH,
    mustFail: [
      // counts steps instead of crates
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n        counter += 1\n    else:\n        right()\n        forward()\n        right()",
      // forgets to turn into row 2
      "while not at_flag():\n    if rock_ahead():\n        mine()\n        counter += 1\n    forward()",
    ],
    hints: [
      "Break the job into parts: check for a crate, then move on, and turn when row 1 ends.",
      "Inside 'Repeat until flag': if a crate is ahead, mine it and add 1 to the counter. Then if there is a path ahead, go forward.",
      "Else (no path ahead): turn right, forward, turn right. That turns Nano into row 2.",
    ],
    ai: {
      title: "Who decides what shows first?",
      body:
        "A search engine's ranking rules are written by people at the company, and AI learns from what users click. Some top results are ads, marked 'Sponsored'. These choices shape what millions of people see first.",
      question: "Who do you think should decide what shows first in search results?",
      options: ["The company alone", "Rules anyone can read and check", "Each user, with their own settings"],
      answer: -1,
      whyEach: [
        "The company knows its system best, but then nobody outside can check if the order is fair.",
        "Open rules let people check for fairness, but bad actors could also use them to trick the ranking.",
        "You get more control, but you might only see what you already agree with.",
      ],
      why: "There is no perfect answer. Good ranking should be useful, fair, and honest about ads.",
    },
  },
];
