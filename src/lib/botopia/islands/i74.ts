// Island 74 "Rewind Rapids" (G7, island 9 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: Review 2: while counters, booleans, binary and hex mixed together
// Strands: DBG, PRG, ALG. Theme: maze. Full brief: docs/botopia-islands.json ("74").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 74.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a 9-line loop that prints only numbers where n % 3 == 0 and stops at a counter. Predict the lines.
//   2. Practice (py2, parsons): The lines of a decimal-to-binary function are shuffled (no distractors). Arrange them; 3 test numbers.
//   3. Twist (py2, test-cases): while not at_flag() and steps < limit: Nano must stop at the flag on map 1 and at the limit on map 2; print why it stopped.
//   4. Debug (py2, fix-bug): A rapids loop uses or where and is needed, so Nano never stops at the limit. Fix it.
//   5. Boss (py2, write-program): Read number() tiles along the rapids, add them up, print the total in binary and hex at the flag. 2 maps.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

// Adaptations (the engine has no drag-the-lines Parsons kind, and a py2 run only wins when Nano FINISHES
// on the flag):
// - Practice: the "shuffled lines" are the starter program. The lines are in the wrong order (but still
//   valid Python), and the child moves them back into place. No line is extra and none is missing.
// - Twist: on map 2 Nano stops at the limit, prints why, takes a rest and then paddles on. So every map
//   still ends on the flag, and the printed "rest" / "flag" lines show why each burst stopped.
// - Practice and Boss switch off format( ) / .format( ), so the child really writes the converter.

const TO_BINARY = 'def to_binary(n):\n    bits = ""\n    while n > 0:\n        bits = str(n % 2) + bits\n        n = n // 2\n    return bits';
const WALK = "while not at_flag():\n    forward()";

const BURSTS = (inner: string, report: string) =>
  `while not at_flag():\n    steps = 0\n    while ${inner}:\n        forward()\n        steps += 1\n${report}`;
const WHY = '    if at_flag():\n        print("flag", steps)\n    else:\n        print("rest", steps)';

const BANK = (cond: string) =>
  `steps = 0\nwhile ${cond}:\n    forward()\n    steps += 1\nright()\n${WALK}\nprint(steps)`;

const TO_BASE = (join: string) =>
  `def to_base(n, base):\n    digits = "0123456789ABCDEF"\n    text = ""\n    while n > 0:\n        text = ${join}\n        n = n // base\n    return text`;
const RIDE = (add: string) =>
  `total = 0\nwhile not at_flag():\n    forward()\n${add}\n    if sign() == "left":\n        left()\n    elif sign() == "right":\n        right()\nprint(to_base(total, 2))\nprint(to_base(total, 16))`;
const GOOD_BASE = TO_BASE("digits[n % base] + text");

export const ISLAND_74: LevelDef[] = [
  {
    kind: "predict",
    title: "Threes in the Foam",
    tag: "Tutorial",
    mission:
      "Welcome to Rewind Rapids, where we look back at old tricks! This loop counts up from 10 and only shouts the numbers that 3 divides exactly. It stops after it has found three of them. Read it slowly and type every line it prints.",
    learn: "Trace a while loop one round at a time: write down the counter and n after each round, and check the stop condition at the top.",
    hints: [
      "n goes up by 1 BEFORE the if. So the first number checked is 11, not 10.",
      "n % 3 == 0 means 3 goes into n with nothing left over: 12, 15 and 18 do, 11 and 13 don't.",
      "It prints 12, 15 and 18. Then found is 3, so the loop stops with n still at 18. Then come the two last lines.",
    ],
    ai: {
      title: "The tomato timer",
      body:
        "Many programmers work in short blocks: about 25 minutes of focus, then a 5-minute break. It is called the Pomodoro Technique, after a tomato-shaped kitchen timer (pomodoro is Italian for tomato). A rested brain spots mistakes a tired one misses.",
      question: "Why does a short break often help you find a bug faster?",
      options: [
        "Your fresh eyes notice things your tired eyes skipped",
        "The computer fixes bugs while you are away",
        "Breaks make the program run faster",
      ],
      answer: 0,
      why: "The code doesn't change while you rest, but you do. After a break you read what is really there, not what you think you wrote.",
    },
    view: "py2",
    program:
      'n = 10\nfound = 0\nwhile found < 3:\n    n = n + 1\n    if n % 3 == 0:\n        print(n)\n        found = found + 1\nprint("found", found)\nprint("n is", n)',
    ask: "output",
    heights: ["1111111"],
    objects: ["E.....F"],
  },
  {
    kind: "code",
    title: "Shuffled Binary",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["param", "string"],
    py2Ban: ["format", ".format"],
    mission:
      "A wave shook up Nano's binary helper! Every line is still there, but they're in the wrong order. Move the lines inside to_binary back into place (no new lines needed), so the sign at the flag shows the number of jumping fish in binary.",
    learn: "Decimal to binary: start with empty text, then while n > 0, put n % 2 at the FRONT and halve n with //. The order of the lines is part of the program.",
    ...trails(
      { moves: "E4", vars: { fish: 6 }, out: ["110"] },
      { moves: "S5", vars: { fish: 11 }, out: ["1011"] },
      { moves: "E3", vars: { fish: 20 }, out: ["10100"] },
    ),
    palette: ["F", "while", "fn"],
    par: 9,
    starter: `def to_binary(n):\n    while n > 0:\n        n = n // 2\n        bits = str(n % 2) + bits\n    return bits\n    bits = ""\n\nprint(to_binary(fish))\n${WALK}`,
    solution: `${TO_BINARY}\n\nprint(to_binary(fish))\n${WALK}`,
    mustFail: [
      // the bit is read AFTER n was halved
      `def to_binary(n):\n    bits = ""\n    while n > 0:\n        n = n // 2\n        bits = str(n % 2) + bits\n    return bits\n\nprint(to_binary(fish))\n${WALK}`,
      // the text is emptied again in every round
      `def to_binary(n):\n    while n > 0:\n        bits = ""\n        bits = str(n % 2) + bits\n        n = n // 2\n    return bits\n\nprint(to_binary(fish))\n${WALK}`,
    ],
    hints: [
      "Run it and read the error. A variable has to get a value before any line can use it.",
      'bits = "" belongs at the top of the function, before the loop. Inside the loop, which must come first: reading n % 2 or halving n?',
      'Order: bits = ""  then  while n > 0:  then  bits = str(n % 2) + bits  then  n = n // 2  and last  return bits.',
    ],
    ai: {
      title: "Talk to the duck",
      body:
        "Rubber duck debugging is a real trick from the book The Pragmatic Programmer. You explain your code, line by line, out loud to a toy duck. Halfway through you often hear yourself say something that the code does not actually do.",
      question: "Why does explaining code to a rubber duck help?",
      options: [
        "The duck knows Python",
        "Saying each line out loud shows where your idea and the code are different",
        "It makes the code shorter",
      ],
      answer: 1,
      why: "The duck just listens. Explaining slowly makes you check every step, and that is where the bug shows itself. A friend or a teacher works even better.",
    },
  },
  {
    kind: "code",
    title: "Paddle and Rest",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["logic", "var"],
    mission:
      "Paddling the rapids is tiring! Each map gives Nano a limit: the most strokes it can paddle before it needs a rest. Keep paddling while Nano is not at the flag AND still has strokes left. When a burst stops, print why: \"flag\" or \"rest\", and the strokes in that burst. After a rest, paddle on.",
    learn: "while not at_flag() and steps < limit keeps going only while BOTH are True, so it stops at whichever comes first. An if after the loop tells you which one it was.",
    ...trails(
      { moves: "E5", vars: { limit: 8 }, out: ["flag 5"] },
      { moves: "S7", vars: { limit: 3 }, out: ["rest 3", "rest 3", "flag 1"] },
      { moves: "E8", vars: { limit: 4 }, out: ["rest 4", "flag 4"] },
    ),
    palette: ["F", "while", "ifelse"],
    par: 9,
    solution: BURSTS("not at_flag() and steps < limit", WHY),
    mustFail: [
      // only the limit: Nano paddles straight past the flag on map 1
      BURSTS("steps < limit", WHY),
      // only the flag: Nano never rests
      'steps = 0\nwhile not at_flag():\n    forward()\n    steps += 1\nprint("flag", steps)',
    ],
    hints: [
      "You need two loops: an outer one for the whole trip, and an inner one for one burst of paddling. Start steps at 0 for every burst.",
      "The inner loop needs two stop reasons joined with and: not at the flag, and steps still below limit.",
      'After the inner loop:  if at_flag(): print("flag", steps)  else: print("rest", steps). Both lines go inside the outer loop.',
    ],
    ai: {
      title: "Rest your eyes",
      body:
        "Eye doctors suggest the 20-20-20 rule for screen time: every 20 minutes, look at something about 20 feet (6 metres) away for 20 seconds. Like Nano's rests, it is a tiny pause that lets you keep going longer.",
      question: "What does the 20-20-20 rule ask you to do?",
      options: [
        "Code for 20 hours, then sleep",
        "Every 20 minutes, look at something far away for 20 seconds",
        "Write 20 lines, then test 20 times",
      ],
      answer: 1,
      why: "Staring at a close screen tires the eye muscles. A 20-second look into the distance lets them relax.",
    },
  },
  {
    kind: "code",
    title: "The Mill Bend",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["logic"],
    starter: BANK("not at_flag() or steps < limit"),
    mission:
      "Nano should paddle along the bank for at most limit strokes, then turn right at the old mill into the side channel. On a short river the flag comes first, and Nano must stop there. But Nano never stops at the limit and splashes into the water! Find the wrong word and fix it.",
    learn: "or is True when just ONE side is True, so the loop only stops when both reasons hold at once. To stop at the first reason, join the 'keep going' tests with and.",
    ...trails(
      { moves: "E4 S3", vars: { limit: 4 }, out: ["4"] },
      { moves: "N3", vars: { limit: 5 }, out: ["3"] },
      { moves: "E6 S2", vars: { limit: 6 }, out: ["6"] },
    ),
    palette: ["F", "R", "while"],
    par: 8,
    solution: BANK("not at_flag() and steps < limit"),
    mustFail: [
      // drop the flag test: on the short river Nano paddles past the flag
      BANK("steps < limit"),
      // drop the limit: Nano never turns at the mill
      BANK("not at_flag()"),
    ],
    hints: [
      "Press Run and watch map 1. Nano reaches the 4th stroke but keeps going. Which line decides when the first loop ends?",
      "With or, the loop keeps going while Nano is not at the flag, even after steps reaches limit. Truth table: True or False is True.",
      "Change or to and:  while not at_flag() and steps < limit:",
    ],
    ai: {
      title: "How to ask for help",
      body:
        "Good programmers ask for help all the time. A great question says what you expected, what happened instead, the exact error message, and what you already tried. Often you find the answer while you write the question!",
      question: "Which is the best way to ask a friend for help with a bug?",
      options: [
        "\"It doesn't work.\"",
        "\"Nano should stop after 4 strokes, but it keeps going. I checked limit is 4. Here is my loop line.\"",
        "\"Can you just do it for me?\"",
      ],
      answer: 1,
      why: "Saying what you expected, what happened and what you checked lets your helper see the problem fast. And it is still your fix to make.",
    },
  },
  {
    kind: "code",
    title: "Rapids Run",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["param", "string", "logic"],
    py2Ban: ["format", ".format"],
    mission:
      "The big run! Ride the whole rapids, following the turn signs, and add up every number tile Nano passes. At the flag, print the total twice: first in binary, then in hex (like 1E). Write ONE helper, to_base(n, base), that works for both. No bin( ), hex( ) or format( ) here!",
    learn: "Binary and hex use the same loop: take n % base as the next digit (from the FRONT), then n // base, until n is 0. A digit text like \"0123456789ABCDEF\" turns 14 into E.",
    ...trails(
      { moves: "E4 S3 E3", corners: "signs", marks: { 1: "7", 3: "9", 5: "8", 8: "6" }, out: ["11110", "1E"] },
      { moves: "S3 E4 N2 E2", corners: "signs", marks: { 1: "9", 2: "8", 5: "9", 6: "7", 8: "5", 10: "7" }, out: ["101101", "2D"] },
    ),
    palette: ["F", "L", "R", "while", "ifelse", "fn"],
    par: 17,
    solution: `${GOOD_BASE}\n\n${RIDE("    total += number()")}`,
    mustFail: [
      // digits added at the END: the answer comes out backwards
      `${TO_BASE("text + digits[n % base]")}\n\n${RIDE("    total += number()")}`,
      // counts the number tiles instead of adding their values
      `${GOOD_BASE}\n\n${RIDE("    if number() > 0:\n        total += 1")}`,
    ],
    hints: [
      "Split the job: first a loop that rides to the flag and adds number() after each step, turning at the signs. Then the helper.",
      'In to_base, keep digits = "0123456789ABCDEF". While n > 0, digits[n % base] is the next digit and n // base is what is left.',
      "text = digits[n % base] + text  (new digit at the FRONT), then  n = n // base. Print to_base(total, 2) and to_base(total, 16).",
    ],
    ai: {
      title: "AI helpers need checking",
      body:
        "AI chatbots can explain error messages and suggest code, which is a real kind of help. But they can be confidently wrong, and code you don't understand is code you can't fix. Use them like a helpful friend: ask, then check.",
      question: "An AI chatbot gives you code that seems to fix your bug. What should you do next?",
      options: [
        "Paste it in and never look at it again",
        "Read it, run it on every map, and make sure you understand why it works",
        "Give up learning to code, since AI can do it",
      ],
      answer: 1,
      why: "Testing and understanding are your job as the programmer. The AI might be right, but only you can check that it fits your problem.",
    },
  },
];
