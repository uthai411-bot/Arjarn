// Island 11 "List Canyon" (World 2, Grade 8): lists, append, indexes and data the map hands to the program.
import type { LevelDef } from "../levels.ts";
import { trail, trails } from "./trail.ts";

export const ISLAND_11: LevelDef[] = [
  {
    kind: "code",
    title: "A List of Legs",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["list"],
    mission:
      "In the canyon, Nano keeps its route in a LIST: [6, 4] means 'walk 6, turn right, walk 4, turn right'. The list is too short! Count the rest of the road and finish the list.",
    learn: "A list stores many values in order, inside [ ]. for n in legs: runs once for every value, with n set to that value.",
    ...trail({ moves: "E6 S4 W4 N2 E2" }),
    palette: ["F", "R", "rep"],
    par: 5,
    starter: "legs = [6, 4]\nfor n in legs:\n    for i in range(n):\n        forward()\n    right()",
    solution: "legs = [6, 4, 4, 2, 2]\nfor n in legs:\n    for i in range(n):\n        forward()\n    right()",
    hints: [
      "Run it first. Nano walks 6, turns, walks 4, turns, and then the list ends. What comes next?",
      "Count each straight part of the road after the first two. Add those numbers to the list, with commas.",
      "legs = [6, 4, 4, 2, 2]",
    ],
    ai: {
      title: "A dataset is a list",
      body:
        "AI learns from datasets: long lists of examples, like a list of a million photos or sentences. The AI goes through the list again and again, a bit like your for loop.",
      question: "What does  for n in [6, 4, 4]:  do?",
      options: ["Runs the loop 3 times, with n = 6, then 4, then 4", "Runs the loop 14 times", "Makes a list of 3 robots"],
      answer: 0,
      why: "A for loop over a list runs once for each item, and the loop variable takes each value in order.",
    },
  },
  {
    kind: "code",
    title: "Number Log",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["list", "print"],
    mission:
      "Canyon engineers want a log of the numbers painted on each road. Start with an empty list, add every number Nano steps on with .append(), and print the whole list at the flag.",
    learn: "seen = [] makes an empty list. seen.append(x) adds x to the end. print(seen) shows the list like [3, 1, 4].",
    ...trails(
      { moves: "E7", marks: { 2: "3", 4: "1", 5: "4" }, out: ["[3, 1, 4]"] },
      { moves: "E5", marks: { 1: "9", 3: "2" }, out: ["[9, 2]"] },
      { moves: "E8", marks: { 2: "5", 3: "5", 6: "7" }, out: ["[5, 5, 7]"] },
    ),
    palette: ["F", "while", "if"],
    par: 6,
    solution: "seen = []\nwhile not at_flag():\n    forward()\n    if number() > 0:\n        seen.append(number())\nprint(seen)",
    hints: [
      "number() is 0 on a tile with no number. Only add the number when it is bigger than 0.",
      "Make the empty list BEFORE the loop, and print it AFTER the loop.",
      "seen = []  while not at_flag(): forward()  if number() > 0: seen.append(number())  then print(seen) after the loop.",
    ],
    ai: {
      title: "Collecting data",
      body:
        "Before an AI can learn, someone has to collect data, like your number log. If the data has mistakes or misses things, the AI learns the wrong lessons. Good data matters more than a clever program!",
      question: "Why does Nano only append when number() > 0?",
      options: ["So plain tiles (0) don't fill the log with useless zeros", "Because append only works with big numbers", "To make the program slower"],
      answer: 0,
      why: "Plain tiles give 0. Logging them would add zeros that aren't real data. Cleaning data like this is a big part of AI work.",
    },
  },
  {
    kind: "code",
    title: "Route List",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["list", "logic"],
    mission:
      "Every map gives Nano a list called route, like [\"left\", \"right\"]. At each crossroads (a road on the left AND on the right), take the next turn from the list. Use a variable i to remember your place in the list.",
    learn: "route[0] is the FIRST item of a list, route[1] the second. An index variable keeps track of where you are.",
    ...trails(
      {
        moves: "E3 N3 E4 S3 E2",
        branches: [{ at: 3, moves: "S2" }, { at: 6, moves: "W2" }, { at: 10, moves: "N2" }, { at: 13, moves: "W1" }],
        vars: { route: ["left", "right", "right", "left"] },
      },
      {
        moves: "E2 S2 E3 N4 E2",
        branches: [{ at: 2, moves: "N1" }, { at: 4, moves: "W2" }, { at: 7, moves: "S2" }, { at: 11, moves: "W2" }],
        vars: { route: ["right", "left", "left", "right"] },
      },
      {
        moves: "S3 E3 N2 E2",
        branches: [{ at: 3, moves: "W2" }, { at: 6, moves: "S2" }, { at: 8, moves: "W1" }],
        vars: { route: ["left", "left", "right"] },
      },
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    conds: ["pathLeft", "pathRight", "atFlag"],
    par: 9,
    solution:
      'i = 0\nwhile not at_flag():\n    if path_left() and path_right():\n        if route[i] == "left":\n            left()\n        else:\n            right()\n        i = i + 1\n    forward()',
    mustFail: ['while not at_flag():\n    if path_left() and path_right():\n        if route[0] == "left":\n            left()\n        else:\n            right()\n    forward()'],
    hints: [
      "Look at the map data under the code: each map has its own route. Your program must read it, not copy it.",
      "Start with i = 0. At each crossroads, check route[i], turn that way, then add 1 to i so the next crossroads uses the next item.",
      'i = 0, then while not at_flag(): if path_left() and path_right(): (if route[i] == "left": left() else: right()) and i = i + 1, then forward().',
    ],
    ai: {
      title: "Counting from zero",
      body:
        "Python, like most programming languages, numbers list items from 0. The first item is route[0]. AI engineers working with huge datasets use these index numbers to find any example in a flash.",
      question: "If route = [\"left\", \"right\", \"right\"], what is route[1]?",
      options: ['"right"', '"left"', "There is no route[1]"],
      answer: 0,
      why: 'Lists start at 0: route[0] is "left", route[1] is "right" and route[2] is "right".',
    },
  },
  {
    kind: "code",
    title: "Index Out of Range",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["list"],
    mission:
      "Each map gives Nano a list of legs to walk, turning right after each one. This program has two bugs: Python stops with an error at the end, and Nano turns the wrong way. Read the error message, it tells you the line!",
    learn: "A list with 4 items has indexes 0 to 3. range(len(legs)) gives exactly those indexes. Asking for legs[4] is an error.",
    ...trails(
      { moves: "E3 S2 W4 N1", vars: { legs: [3, 2, 4, 1] } },
      { moves: "E2 S4 W3 N2", vars: { legs: [2, 4, 3, 2] } },
      { moves: "E5 S2 W2", vars: { legs: [5, 2, 2] } },
    ),
    palette: ["F", "R", "rep"],
    par: 4,
    starter: "for i in range(len(legs) + 1):\n    for s in range(legs[i]):\n        forward()\n    left()",
    solution: "for i in range(len(legs)):\n    for s in range(legs[i]):\n        forward()\n    right()",
    hints: [
      "Fix one bug at a time. Nano falls straight away: which way should it turn after the first leg?",
      "When Nano is at the flag, Python says 'list index out of range'. How many times does range(len(legs) + 1) repeat?",
      "Change left() to right(), and change range(len(legs) + 1) to range(len(legs)).",
    ],
    ai: {
      title: "Off-by-one errors",
      body:
        "'Off by one' is one of the most common bugs in the world. Even experienced engineers make it! Python stops with an error instead of guessing, which helps you find the bug quickly.",
      question: "legs has 3 items. Which indexes can you use?",
      options: ["0, 1 and 2", "1, 2 and 3", "0, 1, 2 and 3"],
      answer: 0,
      why: "Indexes start at 0, so a list of 3 items has indexes 0, 1 and 2. len(legs) is 3, and range(3) gives 0, 1, 2.",
    },
  },
  {
    kind: "code",
    title: "Canyon Survey",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["list", "print", "logic"],
    mission:
      "Boss! Survey 3 winding canyon roads. Follow the road, mine the rocks, and log every ore number you find in a list. At the flag print three things: how many numbers, their total and the biggest, like print(len(ore), sum(ore), max(ore)).",
    learn: "len(), sum() and max() work on a whole list, so you don't have to write those loops yourself.",
    ...trails(
      { moves: "E4 S3 E3 N2 E2", marks: { 2: "4", 5: "2", 9: "R", 13: "7" }, out: ["3 13 7"] },
      { moves: "S2 E5 N3 W2", marks: { 1: "R", 3: "5", 5: "9", 6: "R", 9: "1", 11: "3" }, out: ["4 18 9"] },
      { moves: "E3 N4 E3 S1", marks: { 1: "6", 5: "R", 6: "6", 9: "2" }, out: ["3 14 6"] },
    ),
    palette: ["F", "L", "R", "M", "while", "ifelse"],
    conds: ["pathAhead", "pathLeft", "rockAhead", "atFlag"],
    par: 13,
    solution:
      "ore = []\nwhile not at_flag():\n    if rock_ahead():\n        mine()\n    elif path_ahead():\n        forward()\n        if number() > 0:\n            ore.append(number())\n    elif path_left():\n        left()\n    else:\n        right()\nprint(len(ore), sum(ore), max(ore))",
    hints: [
      "Combine two things you know: the elif road-follower from the Lighthouse, and the number log from this canyon.",
      "Only read number() right after a forward(), so each tile is logged once. Put the print after the loop.",
      "ore = [], then while not at_flag(): if rock_ahead(): mine()  elif path_ahead(): forward() and if number() > 0: ore.append(number())  elif path_left(): left()  else: right(). Then print(len(ore), sum(ore), max(ore)).",
    ],
    ai: {
      title: "Statistics",
      body:
        "Count, total, biggest, average: these simple statistics are the first thing a data scientist looks at in a new dataset. They quickly show if something looks wrong before any AI is trained.",
      question: "ore = [5, 9, 1, 3]. What does max(ore) give?",
      options: ["9", "4", "18"],
      answer: 0,
      why: "max gives the biggest value in the list, 9. len(ore) is 4 and sum(ore) is 18.",
    },
  },
];
