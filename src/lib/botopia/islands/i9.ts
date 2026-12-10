// Island 9 "Variable Valley" (World 2, Grade 7): variables, print, number sensors and functions with inputs.
import type { LevelDef } from "../levels.ts";
import { trail, trails } from "./trail.ts";

export const ISLAND_9: LevelDef[] = [
  {
    kind: "code",
    title: "Count the Steps",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["var", "print"],
    mission:
      "Welcome to World 2! The valley needs to know how long each road is. Nano counts its steps in a VARIABLE, then prints the number at the flag. Finish line 4 so steps goes up by 1 after every step.",
    learn: "A variable is a named box that stores a value. steps = steps + 1 takes the old value, adds 1 and stores the result.",
    ...trails({ moves: "E5", out: ["5"] }, { moves: "E3", out: ["3"] }, { moves: "E8", out: ["8"] }),
    palette: ["F", "while", "if"],
    par: 5,
    starter: "steps = 0\nwhile not at_flag():\n    forward()\n    # add 1 to steps on this line\nprint(steps)",
    solution: "steps = 0\nwhile not at_flag():\n    forward()\n    steps = steps + 1\nprint(steps)",
    hints: [
      "Every map has a different road length, so you can't just type print(5). Let the variable do the counting.",
      "Replace the comment on line 4 with a line that makes steps one bigger.",
      "Line 4 should be:  steps = steps + 1  (indented with 4 spaces, so it is inside the loop).",
    ],
    ai: {
      title: "AI is full of variables",
      body:
        "An AI model keeps everything it learned in variables called parameters. A small AI has thousands of them. The biggest chat AIs have billions! Each one is just a number, like your steps.",
      question: "What is a variable in a program?",
      options: ["A named box that stores a value", "A robot part that moves", "A kind of error"],
      answer: 0,
      why: "A variable has a name and stores a value. The program can read it and change it while it runs.",
    },
  },
  {
    kind: "code",
    title: "Spiral Express",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["param"],
    mission:
      "The express road spirals into the middle of the valley. Write a function with an INPUT: leg(n) walks n steps and then turns right. Then call it with the right number for every part of the spiral.",
    learn: "A function can take inputs (parameters). def leg(n): means 'when you call leg(4), n is 4'.",
    ...trail({ moves: "E6 S6 W6 N4 E4 S2 W2" }),
    palette: ["F", "R", "rep", "fn"],
    par: 11,
    solution:
      "def leg(n):\n    for i in range(n):\n        forward()\n    right()\n\nleg(6)\nleg(6)\nleg(6)\nleg(4)\nleg(4)\nleg(2)\nleg(2)",
    hints: [
      "Count the squares of each straight part of the spiral, from Nano to the flag.",
      "Inside the function, use range(n) so the loop repeats as many times as the number you give it.",
      "def leg(n): with for i in range(n): forward() inside, then right(). Call leg(6) three times, leg(4) twice and leg(2) twice.",
    ],
    ai: {
      title: "Functions with inputs",
      body:
        "AI engineers write functions like train(data, steps) or predict(photo). The same function works for any input you give it. That is how one program can handle millions of different photos.",
      question: "You wrote def leg(n). What happens when you call leg(4)?",
      options: ["Nano walks 4 steps, then turns right", "Nano walks n steps forever", "Python makes 4 copies of the function"],
      answer: 0,
      why: "When you call leg(4), the input n becomes 4 inside the function, so the loop runs 4 times.",
    },
  },
  {
    kind: "code",
    title: "Turn Codes",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["var"],
    mission:
      "Some road tiles have a number painted on them: the TURN CODE. 1 means turn right once. 3 means turn right three times (which is a left turn!). Read the code with number() and turn that many times. One program must work on all 3 maps.",
    learn: "A sensor can give a number, not just True or False. Store it in a variable and use it in range().",
    ...trails(
      { moves: "E3 S3 E3 N2 E2", corners: "codes" },
      { moves: "E2 N2 E3 S4 W2 S1", corners: "codes" },
      { moves: "E1 S2 E3 N4 E2 S1", corners: "codes" },
    ),
    palette: ["F", "R", "rep", "while"],
    par: 5,
    solution: "while not at_flag():\n    forward()\n    turns = number()\n    for i in range(turns):\n        right()",
    hints: [
      "number() is 0 on a plain tile, so range(0) means 'turn 0 times'. That's handy!",
      "After each step forward, read the code into a variable, then repeat right() that many times.",
      "while not at_flag():  forward()  turns = number()  for i in range(turns):  right()",
    ],
    ai: {
      title: "Sensors give numbers",
      body:
        "A self-driving car's sensors don't just say yes or no. They measure distances, speeds and colours as numbers, many times every second. The AI reads those numbers to decide what to do.",
      question: "Why does three right turns work like one left turn?",
      options: ["Three quarter-turns to the right point the same way as one quarter-turn to the left", "Nano is broken", "Because 3 is bigger than 1"],
      answer: 0,
      why: "Each right turn is a quarter-turn. Three of them make three quarters of a circle, which faces the same way as one quarter to the left.",
    },
  },
  {
    kind: "code",
    title: "Crystal Count Bug",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["var", "print"],
    mission:
      "Nano should print how many crystals are on each road, ONCE, at the flag. But the program has two bugs: the count starts wrong, and the print is in the wrong place. Fix them!",
    learn: "Always start a counter at the right value. Indentation decides which lines are inside the loop.",
    ...trails(
      { moves: "E7", marks: { 2: "k", 4: "k", 5: "k" }, out: ["3"] },
      { moves: "E5", marks: { 1: "k" }, out: ["1"] },
      { moves: "E9", marks: { 3: "k", 6: "k", 7: "k", 8: "k" }, out: ["4"] },
    ),
    palette: ["F", "while", "if"],
    par: 6,
    starter: "crystals = 1\nwhile not at_flag():\n    forward()\n    if on_crystal():\n        crystals = crystals + 1\n    print(crystals)",
    solution: "crystals = 0\nwhile not at_flag():\n    forward()\n    if on_crystal():\n        crystals = crystals + 1\nprint(crystals)",
    hints: [
      "Run it and read what Nano prints. How many numbers does it print? Is the first one right?",
      "Before Nano has seen any crystal, how many has it counted? That's the starting value.",
      "Change line 1 to crystals = 0, and remove the spaces in front of print(crystals) so it runs after the loop.",
    ],
    ai: {
      title: "Counting is how AI is tested",
      body:
        "To check an AI, engineers count: how many answers were right? If the counter starts at 1 instead of 0, the AI looks better than it really is. Small bugs can hide big problems!",
      question: "Why did print(crystals) inside the loop print many numbers?",
      options: ["Lines inside the loop run again on every lap", "print always prints three times", "Crystals make Nano talk"],
      answer: 0,
      why: "The indented lines belong to the loop, so they run every time the loop goes round. Move print out of the loop to print once.",
    },
  },
  {
    kind: "code",
    title: "Valley Census",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["var", "print"],
    mission:
      "Boss! The valley needs a report for 3 roads. Follow the turn codes AND count two things: the steps Nano takes and the crystals it passes. At the flag, print both on one line, like print(steps, crystals).",
    learn: "A program can keep several variables at once, and print(a, b) prints them on one line with a space between.",
    ...trails(
      { moves: "E4 S3 W2 S2 E5", corners: "codes", marks: { 2: "k", 6: "k", 12: "k", 14: "k" }, out: ["16 4"] },
      { moves: "E2 N3 E4 S5 W1", corners: "codes", marks: { 1: "k", 7: "k", 11: "k", 12: "k", 13: "k" }, out: ["15 5"] },
      { moves: "S3 E3 N1 E3", corners: "codes", marks: { 2: "k", 5: "k", 9: "k" }, out: ["10 3"] },
    ),
    palette: ["F", "R", "rep", "while", "if"],
    par: 10,
    solution:
      "steps = 0\ncrystals = 0\nwhile not at_flag():\n    forward()\n    steps = steps + 1\n    if on_crystal():\n        crystals = crystals + 1\n    for i in range(number()):\n        right()\nprint(steps, crystals)",
    hints: [
      "Start with two variables, both 0. Which one changes after EVERY step, and which one only sometimes?",
      "Use your Turn Codes loop from level 3, and add the counting lines from level 4 inside it.",
      "steps = 0, crystals = 0, then a while not at_flag() loop: forward(), steps = steps + 1, if on_crystal(): crystals = crystals + 1, then for i in range(number()): right(). After the loop: print(steps, crystals).",
    ],
    ai: {
      title: "Data makes a report",
      body:
        "Robots that inspect farms or roads collect numbers as they move: distances, counts, temperatures. People then use those numbers to make decisions, so the counting has to be right.",
      question: "Why does your census program work on all 3 roads?",
      options: ["It reads the turn codes and counts as it goes, instead of using numbers you typed", "It remembers the answers", "All 3 roads are the same"],
      answer: 0,
      why: "The program uses sensors and variables, so it works out the answer for any road. A program with typed-in answers only works for one road.",
    },
  },
];
