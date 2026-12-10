// Island 78 "Slice Orchard" (G8, island 3 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: Strings and slicing [a:b:step], and string methods (upper, lower, strip, split, join, replace)
// Strands: PRG, DAT, IMP. Theme: farm. Full brief: docs/botopia-islands.json ("78").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: word = 'PINEAPPLE'; print(word[0:4]), print(word[-5:]), print(word[::2]). Predict the 3 lines.
//   2. Practice (py2, write-program): A list of names with stray spaces and mixed case ('  mALi ', 'KHUN '). Print each cleaned to 'Mali', 'Khun'.
//   3. Twist (py2, write-program): Loop over the characters of s = '1011', doubling and adding 1 for '1'; print 11, and 255 for '11111111' (revisits Hex Hollow).
//   4. Debug (py2, fix-bug): A crate-code reader uses code[1:3] instead of code[0:3] and split(' ') on comma lines. Fix both.
//   5. Boss (py2, mini-project): Input lines like 'apple:5' with messy spacing: clean them, print the fruit with most crates and the total, and one summary line with ', '.join(). One hidden map has an empty line.
//
// Notes on building the briefs:
// - Practice switches off .capitalize( ) and .title( ), so the child cleans names with strip, lower,
//   upper and a slice, as the objectives ask.
// - Twist works on a list of binary codes per map (one tree row each), so '11111111' -> 255 can sit on a
//   test map. int( ) is switched off there, because int(code, 2) would skip the loop the lesson is about.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

export const ISLAND_78: LevelDef[] = [
  {
    kind: "predict",
    title: "Pineapple Pieces",
    tag: "Tutorial",
    theme: "farm",
    mission:
      "Welcome to Slice Orchard! Farmer Ploy cuts words like fruit. A slice word[a:b] takes the letters from index a up to, but not including, index b. Read the program and predict the 3 lines it prints.",
    learn:
      "word[a:b] keeps the letters from a up to (not including) b. A missing number means 'from the start' or 'to the end', a negative index counts from the end, and word[::2] takes every 2nd letter.",
    hints: [
      "Write PINEAPPLE out and number the letters 0 to 8 under it. P is 0, the last E is 8.",
      "word[0:4] stops just BEFORE index 4. word[-5:] starts 5 letters from the end and runs to the end.",
      "word[::2] starts at index 0 and jumps 2 each time: indexes 0, 2, 4, 6 and 8.",
    ],
    ai: {
      title: "Only a slice of the story",
      body:
        "A slice keeps part of a text and drops the rest. People do this with quotes too: a few words cut out of a long interview can seem to say the opposite of what the person meant. Before you share a short quote, find where it came from and read it in full.",
      question: "A post shows one shocking sentence 'from' a famous scientist. What is the best first step?",
      options: [
        "Share it fast, because a scientist said it",
        "Find the full interview or article it was cut from",
        "Believe it if the post has lots of likes",
      ],
      answer: 1,
      why: "Likes and speed say nothing about truth. Reading the original source shows who really said it, when, and what the words around it were.",
    },
    view: "py2",
    program: "word = 'PINEAPPLE'\nprint(word[0:4])\nprint(word[-5:])\nprint(word[::2])",
    ask: "output",
    heights: ["11111"],
    objects: ["E...F"],
  },
  {
    kind: "code",
    title: "Name Tag Tidy-Up",
    tag: "Practice",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["string", "list", "print"],
    mission:
      "The orchard workers typed their own name tags in a hurry: '  mALi ', 'KHUN '. Nano delivers one tag to each hut. For every name in names, print it cleaned up (no spaces around it, first letter capital, the rest small, like Mali), then step forward to the next hut. .capitalize( ) and .title( ) are switched off: build it yourself!",
    learn:
      "Text methods give back a NEW text: name.strip() removes spaces at both ends, .lower() and .upper() change the case. Chain them, then glue a slice back together: clean[0].upper() + clean[1:].",
    ...trails(
      { moves: "E4", vars: { names: ["  mALi ", "KHUN ", " somchai", "  NOK  "] }, out: ["Mali", "Khun", "Somchai", "Nok"] },
      { moves: "E5", vars: { names: ["ploy  ", " aRUN", "  BEN  ", "dao", " FAH "] }, out: ["Ploy", "Arun", "Ben", "Dao", "Fah"] },
      { moves: "E3", vars: { names: [" LEK", "pim   ", "  tAnA "] }, out: ["Lek", "Pim", "Tana"] },
    ),
    palette: ["F", "rep"],
    par: 4,
    py2Ban: [".capitalize", ".title"],
    starter: "for name in names:\n    print(name)\n    forward()",
    solution: "for name in names:\n    clean = name.strip().lower()\n    print(clean[0].upper() + clean[1:])\n    forward()",
    mustFail: [
      // strip only: the case is still mixed up
      "for name in names:\n    print(name.strip())\n    forward()",
      // forgot strip: the spaces stay, and a name that starts with a space gets no capital
      "for name in names:\n    clean = name.lower()\n    print(clean[0].upper() + clean[1:])\n    forward()",
      // shouting: the whole name in capitals
      "for name in names:\n    print(name.strip().upper())\n    forward()",
    ],
    hints: [
      "Do it in two steps: first make a tidy, all-small copy of the name, then fix its first letter.",
      "name.strip().lower() turns '  mALi ' into 'mali'. Save that in a variable called clean.",
      "Print clean[0].upper() + clean[1:]  (the first letter in capitals, then everything after it).",
    ],
    ai: {
      title: "Who wrote this?",
      body:
        "Text online can be typed by anyone, just like these name tags. To judge a page, look for its author. Is a name given? What do they know about the topic? A page by a plant scientist about fruit diseases is a better start than an anonymous post.",
      question: "Two pages give opposite advice about watering mango trees. Which clue helps you most?",
      options: [
        "Which page uses more capital letters and exclamation marks",
        "Which page has a named author with farming or plant science knowledge",
        "Which page you happened to open first",
      ],
      answer: 1,
      why: "A named author with real knowledge of the topic can be checked and is responsible for what they wrote. Loud formatting and being first tell you nothing.",
    },
  },
  {
    kind: "code",
    title: "Binary Barn Counters",
    tag: "Twist",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["string", "list", "algo"],
    mission:
      "Remember Hex Hollow? The old barn counters show crate numbers in binary, like '1011'. For each code in codes, read it left to right: start at 0, and for each character double the number, then add 1 if the character is '1'. Print the number ('1011' gives 11), then step forward to the next tree row. int( ) is switched off: you are building it!",
    learn:
      "A text is a sequence, so for ch in code walks its characters left to right. Reading binary: n = n * 2 for every digit, then + 1 when the digit is '1'. int(code, 2) gives the same answer in one call.",
    ...trails(
      { moves: "E3", vars: { codes: ["1011", "110", "1"] }, out: ["11", "6", "1"] },
      { moves: "E4", vars: { codes: ["11111111", "1010", "100", "111"] }, out: ["255", "10", "4", "7"] },
      { moves: "E5", vars: { codes: ["0110", "10000", "1100100", "11001", "0"] }, out: ["6", "16", "100", "25", "0"] },
    ),
    palette: ["F", "rep", "if"],
    par: 8,
    py2Ban: ["int"],
    solution:
      "for code in codes:\n    n = 0\n    for ch in code:\n        n = n * 2\n        if ch == '1':\n            n = n + 1\n    print(n)\n    forward()",
    mustFail: [
      // counts the 1s instead of reading the place values
      "for code in codes:\n    n = 0\n    for ch in code:\n        if ch == '1':\n            n = n + 1\n    print(n)\n    forward()",
      // doubles AFTER adding, so every answer is twice too big
      "for code in codes:\n    n = 0\n    for ch in code:\n        if ch == '1':\n            n = n + 1\n        n = n * 2\n    print(n)\n    forward()",
      // prints the code itself
      "for code in codes:\n    print(code)\n    forward()",
    ],
    hints: [
      "Try '1011' on paper. Start with n = 0 and go through the 4 characters one by one.",
      "For each character: first n = n * 2 (shift everything one place left), then if ch == '1', add 1. 0, 1, 2, 5, 11.",
      "Inside for code in codes: set n = 0, then for ch in code: n = n * 2 and if ch == '1': n = n + 1. After that loop, print(n) and forward().",
    ],
    ai: {
      title: "When was it written?",
      body:
        "Old information can look brand new when someone shares it again. A storm warning, a price or a 'new' record from 2015 may no longer be true. Check the date on a page, and for science and technology, look for the newest reliable update.",
      question: "A video says 'the world's fastest computer' but it was posted 8 years ago. What should you think?",
      options: [
        "It must still be the fastest, because it says so",
        "It may be out of date: check a recent, reliable source",
        "Dates never matter for facts about computers",
      ],
      answer: 1,
      why: "Records in computing are broken every few years. The claim may have been true when posted but be wrong now, so the date matters a lot.",
    },
  },
  {
    kind: "code",
    title: "Crate Code Mix-Up",
    tag: "Debug",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["string", "list", "logic"],
    mission:
      "Each line in lines is a crate label like 'MAN17,3,right': a crate code (fruit code + number), the steps to walk, and the turn to take. The reader should print the 3-letter fruit code (MAN), walk, then turn. But it prints the wrong letters AND crashes. Find and fix both bugs.",
    learn:
      "split(sep) cuts a text wherever sep appears, so the separator must match the data: 'a,b'.split(',') gives ['a', 'b']. Slices start counting at 0, so the first 3 letters are code[0:3] (or code[:3]).",
    ...trails(
      { moves: "E3 S2 E4", vars: { lines: ["MAN17,3,right", "DUR42,2,left", "LYC08,4,left"] }, out: ["MAN", "DUR", "LYC"] },
      {
        moves: "E2 N3 E2 S3",
        vars: { lines: ["BAN05,2,left", "PAP31,3,right", "COC77,2,right", "LON12,3,left"] },
        out: ["BAN", "PAP", "COC", "LON"],
      },
      {
        moves: "E4 S3 W2 S2",
        vars: { lines: ["PIN64,4,right", "MAN09,3,right", "DUR33,2,left", "BAN50,2,right"] },
        out: ["PIN", "MAN", "DUR", "BAN"],
      },
    ),
    palette: ["F", "L", "R", "rep", "ifelse"],
    par: 10,
    starter:
      "for line in lines:\n    parts = line.split(' ')\n    code = parts[0]\n    print(code[1:3])\n    for i in range(int(parts[1])):\n        forward()\n    if parts[2] == 'left':\n        left()\n    elif parts[2] == 'right':\n        right()",
    solution:
      "for line in lines:\n    parts = line.split(',')\n    code = parts[0]\n    print(code[0:3])\n    for i in range(int(parts[1])):\n        forward()\n    if parts[2] == 'left':\n        left()\n    elif parts[2] == 'right':\n        right()",
    mustFail: [
      // fixed the crash only: still prints 'AN' instead of 'MAN'
      "for line in lines:\n    parts = line.split(',')\n    code = parts[0]\n    print(code[1:3])\n    for i in range(int(parts[1])):\n        forward()\n    if parts[2] == 'left':\n        left()\n    elif parts[2] == 'right':\n        right()",
      // fixed the slice only: split(' ') still finds no spaces, so parts[1] does not exist
      "for line in lines:\n    parts = line.split(' ')\n    code = parts[0]\n    print(code[0:3])\n    for i in range(int(parts[1])):\n        forward()\n    if parts[2] == 'left':\n        left()\n    elif parts[2] == 'right':\n        right()",
      // stopped one letter too early
      "for line in lines:\n    parts = line.split(',')\n    code = parts[0]\n    print(code[0:2])\n    for i in range(int(parts[1])):\n        forward()\n    if parts[2] == 'left':\n        left()\n    elif parts[2] == 'right':\n        right()",
    ],
    hints: [
      "Run it and read the error. Which line crashes, and what does parts look like? Try print(parts) to see.",
      "The labels have commas, not spaces, between the parts. Also count: 'MAN17'[1:3] is 'AN', because index 0 is M.",
      "Change line 2 to  parts = line.split(',')  and line 4 to  print(code[0:3]).",
    ],
    ai: {
      title: "Where did it come from?",
      body:
        "Like a crate label, information has a source. A screenshot of a 'news story' can be edited in seconds. Go to the source itself: the news site, the official report or the researcher's own page, and check that the story is really there.",
      question: "A friend sends a screenshot of a headline saying school is cancelled tomorrow. What do you do?",
      options: [
        "Forward it to everyone right away",
        "Check the school's own website or message from the school",
        "Trust it, because screenshots are always real",
      ],
      answer: 1,
      why: "Screenshots are easy to fake, and they can be old. The school's own channel is the original source, so it is the place to check.",
    },
  },
  {
    kind: "code",
    title: "Harvest Report",
    tag: "Boss",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["string", "list", "logic", "print"],
    mission:
      "Harvest day! Pickers typed their crate counts as lines like '  Apple : 5' with messy spaces and capitals. Some maps even have an empty line. For each real line: clean the fruit name (no spaces, all small letters), read its number, and step forward. Then print 3 lines: the fruit with the most crates and its count ('mango 12'), the total crates ('27'), and all fruits joined with ', ' ('apple, mango, durian, lychee').",
    learn:
      "Cleaning data is real programming work: strip( ) the line, skip it if it is empty, split(':') it into parts, strip and lower( ) each part, then int( ) the number. ', '.join(names) glues a list of texts into one line.",
    ...trails(
      {
        moves: "E4",
        vars: { lines: ["  Apple : 5", "mango:12 ", " DURIAN :  3", "Lychee:7"] },
        out: ["mango 12", "27", "apple, mango, durian, lychee"],
      },
      {
        moves: "E5",
        vars: { lines: ["papaya: 4", "", "  BANANA:9", " longan : 11 ", "Coconut :2", "pineapple:6"] },
        out: ["longan 11", "32", "papaya, banana, longan, coconut, pineapple"],
      },
      {
        moves: "E3",
        vars: { lines: ["MANGO:8", "  rambutan:  15", "durian :10"] },
        out: ["rambutan 15", "33", "mango, rambutan, durian"],
      },
    ),
    palette: ["F", "rep", "if"],
    par: 20,
    solution:
      "names = []\ntotal = 0\nbest = ''\nmost = 0\nfor line in lines:\n    line = line.strip()\n    if line == '':\n        continue\n    parts = line.split(':')\n    name = parts[0].strip().lower()\n    count = int(parts[1].strip())\n    names.append(name)\n    total = total + count\n    if count > most:\n        best = name\n        most = count\n    forward()\nprint(best, most)\nprint(total)\nprint(', '.join(names))",
    mustFail: [
      // never skips the empty line: ''.split(':') has no parts[1], so the second map crashes
      "names = []\ntotal = 0\nbest = ''\nmost = 0\nfor line in lines:\n    parts = line.split(':')\n    name = parts[0].strip().lower()\n    count = int(parts[1].strip())\n    names.append(name)\n    total = total + count\n    if count > most:\n        best = name\n        most = count\n    forward()\nprint(best, most)\nprint(total)\nprint(', '.join(names))",
      // keeps the messy names: '  Apple ' is not 'apple'
      "names = []\ntotal = 0\nbest = ''\nmost = 0\nfor line in lines:\n    line = line.strip()\n    if line == '':\n        continue\n    parts = line.split(':')\n    name = parts[0]\n    count = int(parts[1].strip())\n    names.append(name)\n    total = total + count\n    if count > most:\n        best = name\n        most = count\n    forward()\nprint(best, most)\nprint(total)\nprint(', '.join(names))",
      // prints the list itself instead of joining it
      "names = []\ntotal = 0\nbest = ''\nmost = 0\nfor line in lines:\n    line = line.strip()\n    if line == '':\n        continue\n    parts = line.split(':')\n    name = parts[0].strip().lower()\n    count = int(parts[1].strip())\n    names.append(name)\n    total = total + count\n    if count > most:\n        best = name\n        most = count\n    forward()\nprint(best, most)\nprint(total)\nprint(names)",
      // picks the fruit that comes last in the alphabet, not the one with most crates
      "names = []\ntotal = 0\nmost = 0\nfor line in lines:\n    line = line.strip()\n    if line == '':\n        continue\n    parts = line.split(':')\n    name = parts[0].strip().lower()\n    count = int(parts[1].strip())\n    names.append(name)\n    total = total + count\n    if count > most:\n        most = count\n    forward()\nprint(max(names), most)\nprint(total)\nprint(', '.join(names))",
    ],
    hints: [
      "Plan it before you type: you need a list for the names, a running total, and the best fruit with its count so far.",
      "Inside the loop: line = line.strip(), and if line == '' then continue. Then parts = line.split(':'), and clean both parts with strip( ).",
      "After the loop: print(best, most), then print(total), then print(', '.join(names)). Remember forward() once for every real line.",
    ],
    ai: {
      title: "Check it in more than one place",
      body:
        "Professional fact-checkers do not stay on one page. They open new tabs to see what other trusted sources say about the claim and about the website itself. This matters for AI chatbots too: they can write sources that look real but do not exist, so check every link and quote.",
      question: "An AI chatbot gives you a fact and a book title as its source. What is the smart move?",
      options: [
        "Copy it into your homework: AI is always right",
        "Look the book and the fact up in other trusted sources first",
        "Ask the same chatbot if it is sure, and trust its yes",
      ],
      answer: 1,
      why: "Chatbots can make up facts and even whole books that sound real. Checking outside the chatbot, in sources with a known author and date, is how you find out.",
    },
  },
];
