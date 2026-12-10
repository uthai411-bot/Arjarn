// Island 76 "Festival Flats" (G7, island 11 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: G7 capstone: design brief, success criteria and versions in a small Python program
// Strands: DES, PRG, DBG, IMP. Theme: city. Full brief: docs/botopia-islands.json ("76").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a 3-point brief and a 10-line booth program. Predict what it prints, then tick which criteria it meets (it misses criterion 3).
//   2. Practice (py2, parsons): Lines of a pattern printer (while, %, if/else) are out of order. Arrange them so lanterns print 'on off on off on' for n = 5.
//   3. Twist (py2, write-program): Nano walks a street lighting lanterns on crystal tiles, counts them and prints the count in binary for the scoreboard.
//   4. Debug (py2, fix-bug): The mission shows Version 1 (works); the starter is Version 2, where one changed line broke the child price. Fix it so old and new tests pass.
//   5. Boss (py2, mini-project): Inputs age, day, is_member: compute the price with elif/and/or and print a 3-line receipt. Hidden normal, boundary and invalid maps.
//
// Adaptations (the engine has no separate "tick the criteria" step and no Parsons kind):
// - Tutorial: the child predicts the printed output (ask "output"); the criteria check is done in the
//   mission, hints and question text: the output shows that criterion 3 is never printed.
// - Practice: a Parsons puzzle is built as a py2 level whose starter holds the right lines in a mixed-up
//   order, each switched off with a # placed right before its indent (so deleting just the # leaves the
//   right indent; the editor is a plain textarea). The child cuts and pastes the lines into order and
//   deletes each #. Each lantern is printed on its own line (on, off, on, off, on), which keeps every
//   line a whole Parsons piece.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

// ---------------------------------------------------------------- Practice: lantern pattern
const LANTERNS =
  'i = 0\nwhile i < n:\n    forward()\n    if i % 2 == 0:\n        print("on")\n    else:\n        print("off")\n    i += 1';
/** what the lantern printer prints for n lanterns */
const pattern = (n: number) => Array.from({ length: n }, (_, i) => (i % 2 === 0 ? "on" : "off"));

// ---------------------------------------------------------------- Twist: crystal lanterns in binary
const BINARY =
  'count = 0\nwhile not at_flag():\n    forward()\n    if on_crystal():\n        count += 1\nbits = ""\nfor i in range(4):\n    bits = str(count % 2) + bits\n    count = count // 2\nprint(bits)';

// ---------------------------------------------------------------- Debug: Version 1 and Version 2
const V2_FIXED =
  'price = 10\nif age < 12:\n    price = 5\nelif age < 18:\n    price = 8\nelif age >= 65:\n    price = 6\nprint("Ticket:", price)\nfor i in range(price):\n    forward()';

// ---------------------------------------------------------------- Boss: the ticket booth
const BOOTH = (rules: string) =>
  `if age < 0 or age > 120:\n    print("Invalid age:", age)\nelse:\n${rules}\n    print("FESTIVAL FLATS")\n    print(group, day)\n    print("Price:", price)\nwhile not at_flag():\n    forward()`;
const GROUPS = (childTest: string) =>
  `    if ${childTest}:\n        group = "child"\n        price = 4\n    elif age >= 65:\n        group = "senior"\n        price = 5\n    else:\n        group = "adult"\n        price = 8`;
const WEEKEND = (test: string, member: string) =>
  `    weekend = ${test}\n    if weekend:\n        price += 2\n    if ${member}:\n        price -= 3`;
const receipt = (group: string, day: string, price: number) => ["FESTIVAL FLATS", `${group} ${day}`, `Price: ${price}`];

export const ISLAND_76: LevelDef[] = [
  // 1. Tutorial: read a design brief, predict the output, check it against the criteria
  {
    kind: "predict",
    title: "The Booth Brief",
    tag: "Tutorial",
    theme: "city",
    mission:
      "Welcome to Festival Flats, the last stop of Python World 1! Mira wrote a design brief for her lantern booth. Her program must: (1) greet people with the booth name, (2) print the total price for the lanterns they want, (3) print how many lanterns are left. Read her program and predict exactly what it prints.",
    learn:
      "A design brief lists success criteria: things you can check. Run (or predict) the program, then check each criterion against what it really prints.",
    question:
      "What does Mira's booth program print? Type every line. Then look back at the brief: which criterion is missing?",
    view: "py2",
    program:
      'booth = "Lantern Booth"\nprice = 12\nstock = 20\nwanted = 3\ntotal = price * wanted\nstock = stock - wanted\nprint("Welcome to", booth)\nprint("Total:", total)\nif stock < 5:\n    print("Hurry, almost gone!")',
    ask: "output",
    heights: ["11111", "11111"],
    objects: ["E...F", "....."],
    hints: [
      "Only print( ) lines make output. Find them first, then work out each value.",
      "print(\"Welcome to\", booth) puts a space between its two parts. total is 12 * 3. stock becomes 17, so is stock < 5 true?",
      "Two lines: Welcome to Lantern Booth, then Total: 36. The program works out stock but never prints it, so criterion 3 is missed.",
    ],
    ai: {
      title: "Whose lantern photo is it?",
      body:
        "Mira wants a lantern photo for her booth poster. Anything someone creates, like a photo, song or drawing, is protected by copyright from the moment it is made. A Creative Commons (CC) licence is the creator saying: you may reuse this, if you follow my conditions.",
      question: "Mira finds a photo marked CC BY. What must she do to use it on her poster?",
      options: [
        "Nothing: if it is online, it is free",
        "Credit the photographer, as the licence asks",
        "Pay the photographer before using it",
      ],
      answer: 1,
      why:
        "BY means attribution: anyone may use and change the work, even for money, as long as they credit the creator. Being online does not make a work free to take.",
    },
  },

  // 2. Practice: a Parsons puzzle (mixed-up lines) for the lantern pattern
  {
    kind: "code",
    title: "Lantern Line-Up",
    tag: "Practice",
    theme: "city",
    night: true,
    python: true,
    py2: true,
    py2Tags: ["logic", "print"],
    mission:
      "Night falls on the festival street. Nano passes n lanterns and must switch them on, off, on, off... For n = 5 it prints on, off, on, off, on (one per line). All 8 right lines are in the editor, but they are mixed up and switched off with a # in front. Put them in the right order, then delete only the # at the start of each line (the spaces after it are already right).",
    learn:
      "A Parsons puzzle: the lines are given, you choose the order. Set up the counter first, then the loop, then decide with % 2 and update the counter last.",
    ...trails(
      { moves: "E5", vars: { n: 5 }, out: pattern(5) },
      { moves: "E4", vars: { n: 4 }, out: pattern(4) },
      { moves: "S7", vars: { n: 7 }, out: pattern(7) },
    ),
    palette: ["F", "while", "if", "ifelse"],
    par: 8,
    // Parsons pieces: Python can't run lines in a broken order, so the pieces start as comments
    starter:
      '# Put the 8 lines below in order, then delete the # at the start of each one.\n#        print("off")\n#    i += 1\n#while i < n:\n#    if i % 2 == 0:\n#    else:\n#i = 0\n#        print("on")\n#    forward()',
    solution: LANTERNS,
    mustFail: [
      // the counter moves on too early: the pattern starts with "off"
      'i = 0\nwhile i < n:\n    forward()\n    i += 1\n    if i % 2 == 0:\n        print("on")\n    else:\n        print("off")',
      // the if and else bodies swapped
      'i = 0\nwhile i < n:\n    forward()\n    if i % 2 == 0:\n        print("off")\n    else:\n        print("on")\n    i += 1',
      // the counter is created inside the loop: i does not exist yet when while first tests it
      'while i < n:\n    i = 0\n    forward()\n    if i % 2 == 0:\n        print("on")\n    else:\n        print("off")\n    i += 1',
    ],
    hints: [
      "A variable must exist before the loop can test it. Which line creates i?",
      "Inside the loop: move first, then the if with print(\"on\") under it, then else with print(\"off\") under it.",
      "Order: i = 0, while i < n:, forward(), if i % 2 == 0:, print(\"on\"), else:, print(\"off\"), and i += 1 last.",
    ],
    ai: {
      title: "The four CC building blocks",
      body:
        "Every Creative Commons licence is built from parts, like lines in a program. BY = credit the creator. SA = share your remix under the same licence. NC = no commercial use. ND = no changed versions. CC BY-NC-SA, for example, uses three parts.",
      question: "A lantern song is marked CC BY-ND. Can the booth share a remix with new drums added?",
      options: [
        "Yes, as long as the creator is credited",
        "No: ND means no changed versions may be shared",
        "Yes, because a remix is a new song",
      ],
      answer: 1,
      why:
        "ND (NoDerivatives) lets you share the song unchanged, with credit, but not an adapted version. A remix is a change, so it needs the creator's permission.",
    },
  },

  // 3. Twist: count crystal lanterns and show the count in binary on a 4-lamp scoreboard
  {
    kind: "code",
    title: "Binary Scoreboard",
    tag: "Twist",
    theme: "city",
    night: true,
    python: true,
    py2: true,
    py2Tags: ["var", "logic", "print"],
    mission:
      "The lantern parade! Nano walks the street and lights a lantern on every crystal tile. Count the crystals, then show the count on the scoreboard. The scoreboard has 4 lamps, so print the count as 4 binary digits: 5 crystals is 0101, 9 is 1001. Then make sure Nano ends on the flag.",
    learn:
      "count % 2 is the last binary digit and count // 2 drops it. Do that 4 times, putting each new digit in FRONT, to build a 4-bit number.",
    ...trails(
      { moves: "E9", marks: { 1: "k", 3: "k", 4: "k", 6: "k", 8: "k" }, out: ["0101"] },
      { moves: "S8", marks: { 2: "k", 5: "k" }, out: ["0010"] },
      { moves: "E12", marks: { 1: "k", 2: "k", 3: "k", 5: "k", 6: "k", 8: "k", 9: "k", 10: "k", 11: "k" }, out: ["1001"] },
      { moves: "N8", marks: { 1: "k", 2: "k", 3: "k", 4: "k", 5: "k", 6: "k", 7: "k" }, out: ["0111"] },
    ),
    palette: ["F", "while", "if"],
    par: 10,
    py2Ban: ["format", ".format", ".zfill"],
    solution: BINARY,
    mustFail: [
      // digits added at the back: the binary number comes out back to front
      'count = 0\nwhile not at_flag():\n    forward()\n    if on_crystal():\n        count += 1\nbits = ""\nfor i in range(4):\n    bits = bits + str(count % 2)\n    count = count // 2\nprint(bits)',
      // every tile counted, not only crystals
      'count = 0\nwhile not at_flag():\n    forward()\n    count += 1\nbits = ""\nfor i in range(4):\n    bits = str(count % 2) + bits\n    count = count // 2\nprint(bits)',
      // the count printed in normal (decimal) numbers
      "count = 0\nwhile not at_flag():\n    forward()\n    if on_crystal():\n        count += 1\nprint(count)",
    ],
    hints: [
      "Two jobs, one after the other: first walk and count crystals (on_crystal( ) is True on one), then turn the count into binary.",
      "For the binary part, repeat 4 times: take count % 2 as the next digit, then count = count // 2. Remember Hex Hollow: the last digit comes out first.",
      "bits = \"\" then  for i in range(4):  bits = str(count % 2) + bits  and  count = count // 2. Finally print(bits).",
    ],
    ai: {
      title: "Crediting the right way",
      body:
        "The parade music is CC BY. A good credit has four parts, easy to remember as TASL: Title, Author, Source (a link) and Licence. A short, clear credit is better than a long, messy one.",
      question: "Which credit is best for the parade music?",
      options: [
        "\"Music from the internet\"",
        "\"Night Lanterns\" by Ana Ruiz, from freemusic.example, CC BY 4.0",
        "\"Thanks to everyone who makes music\"",
      ],
      answer: 1,
      why:
        "It gives the Title, Author, Source and Licence. Anyone can find the original and see they may reuse it too. The other two credit nobody.",
    },
  },

  // 4. Debug: Version 1 worked, Version 2 changed one line and broke the child price
  {
    kind: "code",
    title: "Version 2 Broke It",
    tag: "Debug",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["logic", "var"],
    mission:
      "The ticket gate ran Version 1 all summer. Version 1: price = 10; if age < 12: price = 5; elif age >= 65: price = 6. Version 2 adds a teen price (8 for ages 12 to 17), but now a 7-year-old pays 8! Nano walks one tile per coin of the price to the gate, so a wrong price ends in the canal. Compare the versions and fix the ONE wrong line. Old and new tests must all pass.",
    learn:
      "Version thinking: when a new version breaks something that used to work, compare it with the old version. The bug is almost always in what changed.",
    ...trails(
      { moves: "E5", vars: { age: 7 }, out: ["Ticket: 5"] },
      { moves: "S8", vars: { age: 12 }, out: ["Ticket: 8"] },
      { moves: "E6", vars: { age: 65 }, out: ["Ticket: 6"] },
      { moves: "N10", vars: { age: 18 }, out: ["Ticket: 10"] },
    ),
    palette: ["F", "rep", "if", "ifelse"],
    par: 10,
    starter:
      'price = 10\nif age < 12:\n    price = 5\nif age < 18:\n    price = 8\nelif age >= 65:\n    price = 6\nprint("Ticket:", price)\nfor i in range(price):\n    forward()',
    solution: V2_FIXED,
    mustFail: [
      // Version 2 as shipped: a separate if, so children get the teen price too
      'price = 10\nif age < 12:\n    price = 5\nif age < 18:\n    price = 8\nelif age >= 65:\n    price = 6\nprint("Ticket:", price)\nfor i in range(price):\n    forward()',
      // "just go back to Version 1": the old tests pass, the new teen test fails
      'price = 10\nif age < 12:\n    price = 5\nelif age >= 65:\n    price = 6\nprint("Ticket:", price)\nfor i in range(price):\n    forward()',
      // conditions in the wrong order: age < 18 catches the children first
      'price = 10\nif age < 18:\n    price = 8\nelif age < 12:\n    price = 5\nelif age >= 65:\n    price = 6\nprint("Ticket:", price)\nfor i in range(price):\n    forward()',
    ],
    hints: [
      "Put Version 1 and Version 2 side by side. Which lines are new? Which line changed?",
      "Follow age = 7 through Version 2: price becomes 5... and then does the next test run too? Two separate ifs both run.",
      "Line 4 should be part of the same chain: change  if age < 18:  to  elif age < 18:",
    ],
    ai: {
      title: "Remix rules: ShareAlike",
      body:
        "Version 2 of a program builds on Version 1. Remixes work the same way: you build on someone else's work. If that work is CC BY-SA, your new version must also be shared under CC BY-SA, so others can build on yours too.",
      question: "You remix a CC BY-SA festival map into a new version. What must you do?",
      options: [
        "Credit the creator and share your version under CC BY-SA",
        "Keep your version secret",
        "Remove the creator's name, since it is now your work",
      ],
      answer: 0,
      why:
        "BY means you credit the creator; SA means your remix uses the same licence. This is how Wikipedia works: every edit stays free for the next person to improve.",
    },
  },

  // 5. Boss: the full ticket booth with elif, and, or, a 3-line receipt and invalid input
  {
    kind: "code",
    title: "Festival Ticket Booth",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["logic", "var", "print"],
    mission:
      "Build the real festival booth! Each map gives age, day (like \"Sat\") and is_member (True or False). Brief: child (under 12) pays 4, senior (65 and over) pays 5, adult pays 8. Saturday or Sunday adds 2. Members get 3 off, but only on weekdays. Print 3 lines: FESTIVAL FLATS, then the group and day (child Sat), then Price: 6. An age below 0 or above 120 prints only Invalid age: and the age (Invalid age: 130). Then walk Nano to the flag. Hidden maps test the edges!",
    learn:
      "A capstone: turn each line of the brief into code. elif picks just one group; or is True if either side is True; and needs both sides True. Test the edges: 11 and 12, 64 and 65, -1 and 121.",
    ...trails(
      { moves: "E5", vars: { age: 10, day: "Sat", is_member: false }, out: receipt("child", "Sat", 6) },
      { moves: "E4", vars: { age: 30, day: "Tue", is_member: true }, out: receipt("adult", "Tue", 5) },
      { moves: "S5", vars: { age: 12, day: "Sun", is_member: true }, out: receipt("adult", "Sun", 10) },
      { moves: "N4", vars: { age: 65, day: "Mon", is_member: false }, out: receipt("senior", "Mon", 5) },
      { moves: "E6", vars: { age: 64, day: "Wed", is_member: true }, out: receipt("adult", "Wed", 5) },
      { moves: "S3", vars: { age: 11, day: "Fri", is_member: true }, out: receipt("child", "Fri", 1) },
      { moves: "E3", vars: { age: -1, day: "Sat", is_member: false }, out: ["Invalid age: -1"] },
      { moves: "W4", vars: { age: 121, day: "Mon", is_member: true }, out: ["Invalid age: 121"] },
      { moves: "E7", vars: { age: 120, day: "Thu", is_member: false }, out: receipt("senior", "Thu", 5) },
    ),
    palette: ["F", "while", "if", "ifelse"],
    par: 22,
    solution: BOOTH(GROUPS("age < 12") + "\n" + WEEKEND('day == "Sat" or day == "Sun"', "is_member and not weekend")),
    mustFail: [
      // the classic: or "Sun" is always true, so every day counts as the weekend
      BOOTH(GROUPS("age < 12") + "\n" + WEEKEND('day == "Sat" or "Sun"', "is_member and not weekend")),
      // a boundary slip: a 12-year-old gets the child price
      BOOTH(GROUPS("age <= 12") + "\n" + WEEKEND('day == "Sat" or day == "Sun"', "is_member and not weekend")),
      // members get money off every day, weekends too
      BOOTH(GROUPS("age < 12") + "\n" + WEEKEND('day == "Sat" or day == "Sun"', "is_member")),
      // no check for impossible ages: -1 still gets a receipt
      `${GROUPS("age < 12").replace(/^ {4}/gm, "")}\n${WEEKEND('day == "Sat" or day == "Sun"', "is_member and not weekend").replace(/^ {4}/gm, "")}\nprint("FESTIVAL FLATS")\nprint(group, day)\nprint("Price:", price)\nwhile not at_flag():\n    forward()`,
    ],
    hints: [
      "Plan first: list the brief as checks (invalid age? which group? weekend? member?). Write one small part, run it, then add the next.",
      "weekend = day == \"Sat\" or day == \"Sun\" (both sides need day ==). The member discount needs is_member and not weekend.",
      "Start with  if age < 0 or age > 120: print(\"Invalid age:\", age)  then  else:  with if age < 12 / elif age >= 65 / else for the group, +2 if weekend, -3 if is_member and not weekend, then the 3 prints.",
    ],
    ai: {
      title: "AI, remixes and credit",
      body:
        "Some AI image tools learned from millions of pictures found online, including CC-licensed ones whose creators asked for credit. People still debate whether that training is fair use of the work and how creators should be credited or paid.",
      question: "If you use an AI image on your festival poster, what do you think is the fair thing to do?",
      options: [
        "Say the image was made with AI",
        "Use only AI tools trained on work the creators agreed to share",
        "Draw it yourself or use a credited CC image instead",
      ],
      answer: -1,
      why: "There is no single right answer yet. Being honest about where a picture came from is a good habit with any choice.",
      whyEach: [
        "Honest: viewers know how the poster was made, even if the original artists are not named.",
        "This respects the people whose work the AI learned from, because they chose to take part.",
        "You know exactly who made the image, and the creator gets the credit they asked for.",
      ],
    },
  },
];
