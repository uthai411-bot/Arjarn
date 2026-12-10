// Island 71 "Tracer's Labyrinth" (G7, island 6 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: Review: trace, predict, shorten and fix using everything so far in Python
// Strands: DBG, PRG, ALG, IMP. Theme: maze. Full brief: docs/botopia-islands.json ("71").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a 10-line program mixing variables, % and if/elif. Type the printed lines you expect.
//   2. Practice (py2, trace-table): total = 0; for i in range(1, 5): total = total + i * 2. Print 'i total' each round, then the final total.
//   3. Twist (py2, refactor-to-par): A working 20-line program walks Nano through 4 identical rooms. Shrink it to 8 lines or fewer (parRequired) with a def plus a for loop.
//   4. Debug (py2, fix-bug): The wall-follower checks path_left() after path_ahead(), so Nano loops (the step-limit message is framed as a clue). Reorder the branches.
//   5. Boss (py2, write-program): A labyrinth with turn signs and number tiles: read sign() and number() to steer and count, then print the total steps at the flag. 2 test maps.
//
// Build notes:
// - Practice: every map gives `rounds` (the brief's range(1, 5) is the 4-round map), because one fixed
//   answer could simply be typed in. Each round Nano also walks i * 2 squares of a spiral, so the
//   running total is the distance walked so far.
// - Twist: a plain for loop (6 lines) would also fit 8 lines, so the level uses the open check
//   (reach the flag + use def and for) on top of parRequired, as the brief asks for a def plus a for loop.
// - Boss: number tiles are turn codes (how many quarter turns to the right: 1 = right, 3 = left),
//   mixed with '<' '>' signs on the corners; the main map plus 2 test maps.
import type { LevelDef } from "../levels.ts";
import { trail, trails } from "./trail.ts";

/** Twist: one room = two steps in, turn left, one step through the door, turn right */
const ROOM = "forward()\nforward()\nleft()\nforward()\nright()";
const LONG_ROOMS = [ROOM, ROOM, ROOM, ROOM].join("\n");

/** Debug: the left-hand wall follower, right and wrong */
const FOLLOW_OK = "while not at_flag():\n    if path_left():\n        left()\n        forward()\n    elif path_ahead():\n        forward()\n    else:\n        right()";
const FOLLOW_BUG = "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n        forward()\n    else:\n        right()";
const FOLLOW_NO_STEP = "while not at_flag():\n    if path_left():\n        left()\n    elif path_ahead():\n        forward()\n    else:\n        right()";

/** Boss: steer by signs and turn codes, count every step */
const BOSS = (turnCode: string, count: string, end: string) =>
  `steps = 0\nwhile not at_flag():\n    if sign() == "left":\n        left()\n    elif sign() == "right":\n        right()\n${turnCode}    forward()\n${count}${end}`;
const CODE_OK = "    for turn in range(number()):\n        right()\n";
const COUNT_OK = "    steps = steps + 1\n";


export const ISLAND_71: LevelDef[] = [
  {
    kind: "predict",
    title: "Echoes in the Maze",
    tag: "Tutorial",
    theme: "maze",
    mission:
      "Welcome to Tracer's Labyrinth! Nano found a note on the wall: a 10-line Python program. Before anyone runs it, read it like a detective and type every line it will print.",
    learn: "To predict output, keep a note of each variable's value, work out % and // first, then check if / elif / else from the top: only the first true branch runs.",
    question: "What will this program print? Type each printed line.",
    view: "py2",
    program:
      'steps = 23\nroom = steps % 5\nprint("room", room)\nif room == 0:\n    print("dead end")\nelif room > 2:\n    print("turn left")\nelse:\n    print("turn right")\nprint(steps // 5 + room)',
    ask: "output",
    ...trail({ moves: "E2 N2 E3" }),
    hints: [
      "Start with line 2: steps % 5 is the remainder when you share 23 into groups of 5.",
      "23 is 4 groups of 5 with 3 left over, so room is 3. Which of the three branches is the FIRST one that is true?",
      "room is 3, so it prints room 3, then turn left (3 > 2), then 23 // 5 + 3, which is 4 + 3.",
    ],
    ai: {
      title: "Predict before you post",
      body:
        "You just predicted what a program will do before running it. Posting online needs the same habit: a post can be copied, screenshotted and forwarded, so it can reach far more people than the friends you sent it to.",
      question: "You post a photo for 10 friends. Who might end up seeing it?",
      options: ["Only those 10 friends, always", "Anyone they share it with, and anyone those people share it with", "Only my friends, if the app is set to 'friends only'"],
      answer: 1,
      why: "Privacy settings help, but anyone who can see a post can screenshot or forward it. Predict the widest audience before you press Post.",
    },
  },
  {
    kind: "code",
    title: "Spiral Tally",
    tag: "Practice",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["var", "print"],
    mission:
      "The spiral corridor gets longer each round: round i is i * 2 squares long. The walking code is ready. Keep a running total of the squares walked: after each round print i and total, and at the end print the final total. Each map gives you a variable called rounds with its number of rounds.",
    learn: "An accumulator starts at 0 and grows inside the loop: total = total + i * 2. Printing i and total every round makes a trace table, one row per round.",
    ...trails(
      { moves: "E2 S4 W6 N8", vars: { rounds: 4 }, out: ["1 2", "2 6", "3 12", "4 20", "20"] },
      { moves: "E2 S4 W6", vars: { rounds: 3 }, out: ["1 2", "2 6", "3 12", "12"] },
      { moves: "E2 S4 W6 N8 E10", vars: { rounds: 5 }, out: ["1 2", "2 6", "3 12", "4 20", "5 30", "30"] },
    ),
    palette: ["F", "R", "rep", "fn"],
    par: 8,
    starter:
      "total = 0\nfor i in range(1, rounds + 1):\n    for step in range(i * 2):\n        forward()\n    right()\n    # add i * 2 to total, then print i and total\n# print the final total",
    solution:
      "total = 0\nfor i in range(1, rounds + 1):\n    for step in range(i * 2):\n        forward()\n    right()\n    total = total + i * 2\n    print(i, total)\nprint(total)",
    mustFail: [
      // forgets to ADD: total only ever holds the last round
      "total = 0\nfor i in range(1, rounds + 1):\n    for step in range(i * 2):\n        forward()\n    right()\n    total = i * 2\n    print(i, total)\nprint(total)",
      // prints the row before updating it, so every row is one round behind
      "total = 0\nfor i in range(1, rounds + 1):\n    for step in range(i * 2):\n        forward()\n    right()\n    print(i, total)\n    total = total + i * 2\nprint(total)",
      // off by one: range stops before the last round, so Nano stops short
      "total = 0\nfor i in range(1, rounds):\n    for step in range(i * 2):\n        forward()\n    right()\n    total = total + i * 2\n    print(i, total)\nprint(total)",
    ],
    hints: [
      "Draw a table with columns i and total on paper. Round 1 adds 2, so the first row is 1 2.",
      "Inside the for loop, under right(), add  total = total + i * 2  and then  print(i, total). Both lines need 4 spaces.",
      "After the loop, with NO spaces in front, add  print(total)  so the final total is printed once.",
    ],
    ai: {
      title: "Your trace table online",
      body:
        "Many apps and websites keep logs: which pages you opened, what you searched, when, and on which device. Like your trace table, each row looks small, but together they show a clear picture of your habits.",
      question: "An app stores one row for every video you watch, with the time. What can a company learn from the whole table?",
      options: ["Nothing, it is just a list of times", "Only how many videos you watched", "Your interests, your daily routine and when you are usually awake"],
      answer: 2,
      why: "Lots of small rows add up to a pattern. That is why logs are valuable to advertisers, and why it is worth checking an app's privacy settings.",
    },
  },
  {
    kind: "code",
    title: "Four Rooms, One Name",
    tag: "Twist",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["param"],
    mission:
      "This 20-line program works, but it repeats the same 5 lines for each of the 4 rooms. Nano's backpack only holds 8 lines! Wrap one room in a function with def, then call it from a for loop. Same walk, far fewer lines.",
    learn: "When the same lines appear again and again, give them a name with def and call the name in a loop. Shorter code is easier to read and to fix in one place.",
    ...trail({ moves: "E2 N1 E2 N1 E2 N1 E2 N1" }),
    palette: ["F", "L", "R", "rep", "fn"],
    par: 8,
    parRequired: true,
    check: { reach: true, uses: ["def", "for"] },
    starter: LONG_ROOMS,
    solution: `def room():\n${ROOM.split("\n").map((l) => "    " + l).join("\n")}\n\nfor i in range(4):\n    room()`,
    mustFail: [
      // the long program: it reaches the flag, but 20 lines don't fit the backpack
      LONG_ROOMS,
      // a function, but called four times by hand: 10 lines
      `def room():\n${ROOM.split("\n").map((l) => "    " + l).join("\n")}\n\nroom()\nroom()\nroom()\nroom()`,
      // a loop with no function: it fits, but the brief asks you to name the room
      `for i in range(4):\n${ROOM.split("\n").map((l) => "    " + l).join("\n")}`,
    ],
    hints: [
      "Find the 5 lines that repeat. They are one room: forward, forward, left, forward, right.",
      "Write  def room():  and put those 5 lines under it, indented by 4 spaces. Then delete the other copies.",
      "After the function, add  for i in range(4):  and inside it call  room()  (def line + 5 room lines + for line + room() = 8 lines).",
    ],
    ai: {
      title: "Copies everywhere",
      body:
        "Your program had 4 copies of the same room. The internet makes copies too: when you post, the app's servers, backups, search engines and other people's screenshots can all keep a copy. Deleting your post removes only one of them.",
      question: "You delete an embarrassing post after one hour. What is true?",
      options: ["It is gone forever from everywhere", "Copies may still exist, like screenshots, shares or archives", "Only the police can still see it"],
      answer: 1,
      why: "Delete removes the post from your page, but anyone who saved or shared it still has a copy. The safest delete is not posting it in the first place.",
    },
  },
  {
    kind: "code",
    title: "Lost in the Loop",
    tag: "Debug",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["logic"],
    mission:
      "Nano follows the left-hand wall: at every square, turn left if you can, else go straight, else turn right. But with this program Nano marches back and forth until the game stops it and says the loop never ended. That message is a clue: Nano keeps walking the same squares! Find the order mistake and fix it.",
    learn: "In an if / elif chain, Python checks the conditions from the top and runs only the FIRST true one. The order of the branches is part of the plan.",
    ...trails({ moves: "E3 N3 E3 S2 E2 N4 E2", stubs: true }, { moves: "N2 E3 S4 E3 N2 E2", stubs: true }),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 8,
    starter: FOLLOW_BUG,
    solution: FOLLOW_OK,
    mustFail: [
      FOLLOW_BUG,
      // turns left but forgets to step, so the next check sees the road it came from
      FOLLOW_NO_STEP,
    ],
    hints: [
      "Press Run and watch the first corner. Does Nano turn left when it could, or does it go straight on into the dead end?",
      "The rule says LEFT first. Which condition does the program check first right now?",
      "Swap the two branches: check  if path_left():  (left() then forward()) first, then  elif path_ahead():  forward().",
    ],
    ai: {
      title: "Following the trail",
      body:
        "A wall follower leaves a trail you can trace back. Your online trail works the same way: usernames, tagged photos and old comments can be followed back to you, even years later and on other sites.",
      question: "Which of these is part of your digital footprint?",
      options: ["Only the posts you write yourself", "Posts, likes, comments, searches and photos others tag you in", "Nothing, if you use a nickname"],
      answer: 1,
      why: "Your footprint is everything that leaves a trace, including things other people post about you. A nickname helps, but details like your school or a photo can still point back to you.",
    },
  },
  {
    kind: "code",
    title: "The Tracer's Exit",
    tag: "Boss",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["logic", "var", "print"],
    mission:
      'The last labyrinth! Corners show a sign ("left" or "right" from sign()) or a turn code from number(): the number of quarter turns to the RIGHT (1 = right, 3 = three rights, which faces left). Steer through every map without wandering into a dead end, count every forward step, and print the total once you reach the flag.',
    learn: "Big programs are small ideas combined: a while loop to keep going, if / elif to read signs, a for loop for the turn code, and an accumulator to count.",
    ...trails(
      { moves: "E3 N3 E4 S2 E3 N4 E2", corners: "mixed", stubs: true, out: ["21"] },
      { moves: "S2 E3 N4 E3 S2 E2", corners: "mixed", stubs: true, out: ["16"] },
      { moves: "E4 S3 W2 S2 E5 N2 E4", corners: "mixed", stubs: true, out: ["22"] },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse"],
    par: 11,
    solution: BOSS(CODE_OK, COUNT_OK, "print(steps)"),
    mustFail: [
      // reads the signs but ignores the turn codes, so it walks into a dead end
      BOSS("", COUNT_OK, "print(steps)"),
      // reads the turn code as LEFT turns: 3 lefts face right, the wrong way
      BOSS("    for turn in range(number()):\n        left()\n", COUNT_OK, "print(steps)"),
      // prints inside the loop: a line per step instead of one total
      BOSS(CODE_OK, COUNT_OK + "    print(steps)\n", ""),
    ],
    hints: [
      "Start like the wall follower: steps = 0 and  while not at_flag():  with forward() and  steps = steps + 1  inside.",
      'Before forward(), read the corner: if sign() == "left": left(), elif sign() == "right": right(). number() is 0 on squares without a code.',
      "For the code, add  for turn in range(number()):  with right() inside, still before forward(). Print steps after the loop, with no spaces in front. (An or works too: number() == 3 means left.)",
    ],
    ai: {
      title: "The trail you choose",
      body:
        "Your footprint can also help you. Coders share projects online, and a trail of things you built, fixed and explained can show schools and future teams what you can do. You get to choose what you add to it.",
      question: "In five years, what would you most like your digital footprint to show?",
      options: ["Projects I made and things I learned", "Kind comments and help I gave others", "As little as possible: I like to stay private"],
      answer: -1,
      whyEach: [
        "A portfolio of projects is a great trail: it shows real skills. Keep personal details like your address out of it.",
        "Kindness is remembered too. Helpful answers and fair comments build a reputation people trust.",
        "Privacy is a smart choice. A small, careful footprint means fewer surprises later.",
      ],
      why: "There is no single right answer. What matters is that you choose your trail on purpose, because it can last a very long time.",
    },
  },
];
