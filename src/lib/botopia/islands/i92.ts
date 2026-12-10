// Island 92 "Remix Yard" (G9, island 9 of 12: Python World 3: Structure, Search and Safety).
// Topic: Breather island: no new idea. Upgrade old programs, remix a level, play a team challenge
// Strands: PRG, DES, IMP. Theme: city. Full brief: docs/botopia-islands.json ("92").
//   1. Tutorial (py2, refactor-to-par): An old Nesting Nook block program is shown; rewrite it in Python in 5 lines or fewer (parRequired).
//   2. Practice (py2, write-program): Pip's yard program is given with a credit comment. Extend it to collect 2 new gears, keeping the credit line.
//   3. Twist (team, mini-project): Two robots pass a crate at a meeting point; one waits for the other.
//   4. Debug (py2, fix-bug): A Python port of an old program forgot a turn inside the loop. Fix it.
//   5. Boss (py2, mini-project): Any program that wins the yard map, with stars for a dict, a set and a helper.
//
// Adaptations (the verifier is the judge):
// - Practice: a comment can't be checked, so Pip's credit is also a print( ) line the map expects.
//   Dropping the credit loses the level, the way a licence breaks when its notice is removed.
// - Twist: swarm robots run side by side but the engine doesn't make them interact, so "waiting" is
//   shown by timing: both robots run ONE relay program, the receiver's road is shorter, so it reaches
//   the meeting point first and stands there until the carrier brings the crate (a gear).
//   Typed blocks (not py2), because only block and typed-block levels play a swarm.
// - Boss: stars can't be tied to features and the open check has no "set" feature, so the check asks
//   for a helper (def) and a dictionary; the one-time notes rule makes a set the natural tool
//   (a dict pop works too, and that's fine for a free build).
import type { LevelDef } from "../levels.ts";
import { trail, trails } from "./trail.ts";

// Twist: one shared road from the crate depot (west) to the receiver's corner (east).
// The carrier's flag and the receiver's flag sit side by side at the meeting point.
const RELAY_HEIGHTS = [
  "............",
  ".11111......",
  ".....1..111.",
  ".....1..1...",
  ".....1111...",
  "............",
  ".11.........",
];

export const ISLAND_92: LevelDef[] = [
  {
    kind: "code",
    title: "Nook Upgrade",
    tag: "Tutorial",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["algo", "var"],
    parRequired: true,
    mission:
      "Welcome to Remix Yard, where old programs get a second life! Back in Grade 4 you drove this route with a Repeat inside a Repeat. Someone ported it to Python one block per line: 16 lines. Upgrade it to 5 lines or fewer with a loop inside a loop. (Comments don't count.)",
    learn:
      "A nested loop is a loop inside a loop. The inner loop's lines are indented twice, and the line after the inner loop (one indent) runs once per outer round.",
    ...trail({ moves: "E4 S4 W4 N1", stubs: true }),
    palette: ["F", "L", "R", "rep"],
    par: 5,
    starter:
      "# The old Nesting Nook blocks (Grade 4):\n#   Repeat 3 times:\n#       Repeat 4 times: Move\n#       Turn right\n#   Move\n# The first port to Python, one block per line (16 lines):\nforward()\nforward()\nforward()\nforward()\nright()\nforward()\nforward()\nforward()\nforward()\nright()\nforward()\nforward()\nforward()\nforward()\nright()\nforward()",
    solution: "for i in range(3):\n    for j in range(4):\n        forward()\n    right()\nforward()",
    mustFail: [
      "forward()\nforward()\nforward()\nforward()\nright()\nforward()\nforward()\nforward()\nforward()\nright()\nforward()\nforward()\nforward()\nforward()\nright()\nforward()",
      "for i in range(3):\n    forward()\n    forward()\n    forward()\n    forward()\n    right()\nforward()",
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        right()",
    ],
    hints: [
      "Read the old blocks at the top. Each Repeat becomes a for loop in Python.",
      "The outer loop runs 3 times. Inside it: a second for loop with forward( ), then right( ) one indent in.",
      "for i in range(3):  then (indented)  for j in range(4):  forward( )  and  right( ). Last line, not indented: forward( ).",
    ],
    ai: {
      title: "Old code, new life",
      body:
        "Python itself is open source: anyone can read its code. Guido van Rossum first released it in 1991, and volunteers around the world have been improving it ever since. Much of their work is just like yours: making old code shorter and clearer.",
      question: "Why can open source projects like Python keep improving for decades?",
      options: [
        "A robot rewrites them every year",
        "Many people can read the code, find better ways and share their changes",
        "Open source code never needs changes",
      ],
      answer: 1,
      why: "Because the code is open, thousands of people can study it, spot improvements and send them in. The project keeps getting better long after its first author.",
    },
  },
  {
    kind: "code",
    title: "Pip's Yard, Remixed",
    tag: "Practice",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["param", "print"],
    mission:
      "Pip shared a Yard Sweep program and asked: remix it, but keep my credit! The yard has grown: the road goes further and 2 new gears wait on it. Extend Pip's program to collect every gear and reach the new flag, and keep the credit line printing.",
    learn:
      "Remixing means reading someone's code, reusing what works (Pip's go(n) helper) and adding your part. Good remixers always keep the original credit.",
    ...trail({ moves: "E3 S2 E3 N2 E2", marks: { 2: "G", 7: "G", 10: "G" }, out: ["Yard Sweep by Pip"] }),
    palette: ["F", "L", "R", "rep", "fn"],
    par: 13,
    starter:
      '# Yard Sweep by Pip. Shared so others can learn.\n# Remix it if you like, but please keep this credit!\ndef go(n):\n    for i in range(n):\n        forward()\n\nprint("Yard Sweep by Pip")\ngo(3)\nright()\ngo(2)',
    solution:
      '# Yard Sweep by Pip. Shared so others can learn.\n# Remix it if you like, but please keep this credit!\n# Remix: the road goes on to 2 new gears.\ndef go(n):\n    for i in range(n):\n        forward()\n\nprint("Yard Sweep by Pip")\ngo(3)\nright()\ngo(2)\nleft()\ngo(3)\nleft()\ngo(2)\nright()\ngo(2)',
    mustFail: [
      'def go(n):\n    for i in range(n):\n        forward()\n\nprint("Yard Sweep by Pip")\ngo(3)\nright()\ngo(2)',
      "def go(n):\n    for i in range(n):\n        forward()\n\ngo(3)\nright()\ngo(2)\nleft()\ngo(3)\nleft()\ngo(2)\nright()\ngo(2)",
    ],
    hints: [
      "Run Pip's program first. It stops where the old yard ended. Where does the road go after that?",
      "Pip's go(n) moves n steps. Keep using it: turn, then go( ) for each new part of the road.",
      "After go(2) add: left( ), go(3), left( ), go(2), right( ), go(2). Keep the print line!",
    ],
    ai: {
      title: "Licences and credit",
      body:
        "Open source code comes with a licence: the rules for sharing it. The popular MIT Licence lets anyone use, change and share the code, even in products they sell, as long as they keep the original copyright and licence notice in their copy.",
      question: "You remix Pip's open source program. What does a licence like MIT ask you to do?",
      options: [
        "Delete Pip's name so the program looks like yours",
        "Pay Pip before you change any line",
        "Keep Pip's credit and licence notice in your remix",
      ],
      answer: 2,
      why: "The licence lets you change and share the code freely, but the credit notice has to stay. That way everyone can see who built the first version.",
    },
  },
  {
    kind: "code",
    title: "Crate Relay",
    tag: "Twist",
    theme: "city",
    python: true,
    swarm: true,
    py2Tags: ["logic"],
    mission:
      "Team job! Robot 1 picks up the crate (the gear) at the depot and carries it to the meeting point. Robot 2 has a shorter road, so it gets there first and waits. Both robots run ONE program, and each stops at its own flag.",
    learn:
      "Partners share one plan, so it must work from both ends of the road. Counting Robot 1's steps strands Robot 2; reading the road works for both.",
    heights: RELAY_HEIGHTS,
    objects: [
      "............",
      ".E.G........",
      "............",
      "............",
      ".......F....",
      "............",
      ".P..........",
    ],
    tests: [
      {
        heights: RELAY_HEIGHTS,
        objects: [
          "............",
          "............",
          "..........W.",
          "............",
          "........F...",
          "............",
          ".P..........",
        ],
      },
    ],
    palette: ["F", "L", "R", "while", "ifelse", "fn"],
    conds: ["pathAhead", "pathLeft", "pathRight", "atFlag"],
    par: 6,
    solution:
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
    mustFail: [
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        right()",
      "for i in range(4):\n    forward()\nright()\nfor i in range(3):\n    forward()\nleft()\nfor i in range(2):\n    forward()",
    ],
    hints: [
      "Counting steps can't work: the two robots have different roads. Each robot has to look at the road in front of it.",
      "Inside while not at_flag( ): go forward if the road ahead is open. If not, choose a turn by checking path_left( ).",
      "while not at_flag( ):  if path_ahead( ): forward( )  else: if path_left( ): left( )  else: right( ).",
    ],
    ai: {
      title: "Thousands of teammates",
      body:
        "Linux, the system inside most web servers and Android phones, is open source. Thousands of programmers in many countries change it every year. They use version control (git) and code review to fit their work together, a bit like your two robots sharing one plan.",
      question: "How do thousands of strangers work on one program without breaking it?",
      options: [
        "Everyone edits the same file at the same time and hopes",
        "Each change is proposed, reviewed and tested before it joins the main code",
        "Only one person is allowed to write code",
      ],
      answer: 1,
      why: "Version control keeps every change separate until it is checked. Reviewers and tests catch problems first, and then the change is merged into the main code.",
    },
  },
  {
    kind: "code",
    title: "Lost in Translation",
    tag: "Debug",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["logic", "var"],
    mission:
      "Stair Street zigzags up the map. The old block program had a Repeat with four blocks inside. Its Python port falls into the water after the first stair. Each map gives the number of stairs in a variable called stairs. Find the bug and fix it!",
    learn:
      "In blocks you can see which blocks sit inside a Repeat. In Python only the indentation says it. A turn that slips out of the loop runs once, after the loop, instead of every round.",
    ...trails(
      { moves: "E1 N1 E1 N1 E1 N1 E1 N1", vars: { stairs: 4 } },
      { moves: "E1 N1 E1 N1 E1 N1 E1 N1 E1 N1 E1 N1", vars: { stairs: 6 } },
      { moves: "E1 N1 E1 N1 E1 N1", vars: { stairs: 3 } },
    ),
    palette: ["F", "L", "R", "rep"],
    par: 5,
    starter:
      "# Python port of the old Stair Street blocks:\n#   Repeat (stairs): Move, Turn left, Move, Turn right\nfor i in range(stairs):\n    forward()\n    left()\n    forward()\nright()",
    solution: "for i in range(stairs):\n    forward()\n    left()\n    forward()\n    right()",
    mustFail: [
      "for i in range(stairs):\n    right()\n    forward()\n    left()\n    forward()",
      "for i in range(4):\n    forward()\n    left()\n    forward()\n    right()",
    ],
    hints: [
      "Run it and watch the second stair. Which way is Nano facing when it starts round 2?",
      "Compare with the old blocks: four blocks repeat. Count the lines that are indented under the for line.",
      "right( ) is not indented, so it runs only once, at the end. Indent it four spaces so it is the last line inside the loop.",
    ],
    ai: {
      title: "Many eyes, but only if they look",
      body:
        "People say that with open source, 'given enough eyeballs, all bugs are shallow'. But in 2014 the Heartbleed bug was found in OpenSSL, open source code that kept much of the web safe. It had been hiding in plain sight for about two years, because very few people were checking that code.",
      question: "Does open source code get its bugs fixed automatically?",
      options: [
        "Yes, open code can't have bugs",
        "Only if people actually read and test it, like you just did",
        "No, open source bugs can never be fixed",
      ],
      answer: 1,
      why: "Open code makes it possible for anyone to find bugs, but someone still has to look. That's why projects need testers and reviewers, not just users.",
    },
  },
  {
    kind: "code",
    title: "Yard Master",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "set", "param", "string"],
    check: { reach: true, uses: ["def", "dict"] },
    mission:
      "Boss! The yard foreman leaves notes like \"4 right\": on number tile 4, turn right. Each note works only once: if that number shows up again later, drive straight on. Any program that gets Nano to the flag on all 3 yards wins, but the showcase needs a helper (def) and a dictionary. Bonus: remember used notes in a set!",
    learn:
      "Big programs are built from the ideas you already know: a helper turns the notes into a dictionary (number -> turn), and a set remembers which notes are used up.",
    ...trails(
      {
        moves: "E3 S3 E3 N2 E2",
        marks: { 1: "9", 3: "4", 5: "4", 6: "7", 9: "2", 11: "5", 12: "3" },
        stubs: true,
        vars: { notes: ["4 right", "7 left", "2 left", "5 right"] },
      },
      {
        moves: "S2 E3 S2 W2 S2 E4",
        marks: { 1: "2", 2: "6", 4: "7", 5: "3", 7: "8", 8: "3", 9: "1", 11: "9", 13: "6" },
        stubs: true,
        vars: { notes: ["6 left", "3 right", "8 right", "1 left", "9 left"] },
      },
      {
        moves: "N3 E2 S2 E3 N4 E2",
        marks: { 3: "5", 5: "2", 7: "7", 9: "5", 10: "4", 12: "2", 14: "8", 15: "3" },
        stubs: true,
        vars: { notes: ["5 right", "2 right", "7 left", "4 left", "8 right"] },
      },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 17,
    solution:
      'def read_notes(notes):\n    turns = {}\n    for note in notes:\n        parts = note.split()\n        turns[int(parts[0])] = parts[1]\n    return turns\n\nturns = read_notes(notes)\nused = set()\nwhile not at_flag():\n    forward()\n    n = number()\n    if n in turns and n not in used:\n        used.add(n)\n        if turns[n] == "left":\n            left()\n        else:\n            right()',
    mustFail: [
      "def drive():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()\n\nturns = {}\nwhile not at_flag():\n    drive()",
      'def read_notes(notes):\n    turns = {}\n    for note in notes:\n        parts = note.split()\n        turns[int(parts[0])] = parts[1]\n    return turns\n\nturns = read_notes(notes)\nwhile not at_flag():\n    forward()\n    n = number()\n    if n in turns:\n        if turns[n] == "left":\n            left()\n        else:\n            right()',
      'turns = {}\nfor note in notes:\n    parts = note.split()\n    turns[int(parts[0])] = parts[1]\nused = set()\nwhile not at_flag():\n    forward()\n    n = number()\n    if n in turns and n not in used:\n        used.add(n)\n        if turns[n] == "left":\n            left()\n        else:\n            right()',
    ],
    hints: [
      "Print the notes first. \"4 right\".split( ) gives [\"4\", \"right\"]. A dictionary from number to turn makes each lookup one step.",
      "Write def read_notes(notes): that builds and returns the dictionary. number( ) gives a whole number, so store int(\"4\") as the key. Then drive: forward( ), read number( ), and turn if that number has a note you haven't used yet.",
      "used = set( ). On each tile: if n in turns and n not in used: used.add(n), then left( ) or right( ) as turns[n] says.",
    ],
    ai: {
      title: "Should AI be open source?",
      body:
        "Some AI companies share their models' weights (the numbers the AI learned), so anyone can download, study and improve them. Others keep their models closed and only let people use them through an app. Both choices have good reasons and real risks.",
      question: "Should powerful AI models be shared openly, like open source code?",
      options: ["Yes, share them openly", "Share them, but with safety rules", "No, keep them closed"],
      answer: -1,
      why: "Experts disagree on this. Open models help people learn, check for problems and build new things; closed models make misuse harder to spread. What matters is thinking about both sides.",
      whyEach: [
        "More people can learn from the model, check it for bias and fix problems. But anyone can also misuse it, and it can't be taken back once shared.",
        "A middle way: share for learning and research, with licences and safety checks. Rules only work if people follow them, though.",
        "Harder to misuse and easier to control. But fewer people can check how it works, and a few companies keep all the power.",
      ],
    },
  },
];
