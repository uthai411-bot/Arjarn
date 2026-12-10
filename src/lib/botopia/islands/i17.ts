// Island 17 "Dictionary Delta" (World 4, Grade 11): dictionaries (key -> value) as lookup tables
// and counters, then cleaning messy data and summarising it, the everyday work of data science.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

export const ISLAND_17: LevelDef[] = [
  {
    kind: "code",
    title: "Signal Lookup",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["dict", "var"],
    mission:
      "Welcome to the Delta! Number tiles mark the corners, but every harbour uses its own code. Each map gives you a dictionary called turns, like {\"4\": \"left\", \"8\": \"right\", \"2\": \"go\"}. Look up the number Nano is standing on and do what the dictionary says. One line on the starter needs fixing.",
    learn:
      "A dictionary stores key: value pairs. turns[\"4\"] finds the value for the key \"4\". turns.get(key, \"go\") does the same, but gives \"go\" when the key is missing. The keys here are text, so turn the number into text first with str( ).",
    ...trails(
      {
        moves: "E3 S3 E2 N2 E2",
        marks: { 1: "2", 3: "8", 5: "2", 6: "4", 8: "4", 10: "8", 11: "2" },
        stubs: true,
        vars: { turns: { "4": "left", "8": "right", "2": "go" } },
      },
      {
        moves: "S2 E3 N2 E3 S3",
        marks: { 1: "9", 2: "6", 4: "9", 5: "6", 7: "4", 8: "9", 10: "4" },
        stubs: true,
        vars: { turns: { "4": "right", "6": "left", "9": "go" } },
      },
      {
        moves: "E2 N3 E4 S2 W1",
        marks: { 1: "3", 2: "1", 3: "7", 5: "5", 7: "3", 9: "5", 11: "5" },
        stubs: true,
        vars: { turns: { "1": "left", "5": "right", "3": "go", "7": "go" } },
      },
    ),
    palette: ["F", "L", "R", "while", "if"],
    par: 7,
    starter:
      'while not at_flag():\n    forward()\n    action = "go"  # look up str(number()) in the turns dictionary instead\n    if action == "left":\n        left()\n    if action == "right":\n        right()',
    solution:
      'while not at_flag():\n    forward()\n    action = turns.get(str(number()), "go")\n    if action == "left":\n        left()\n    if action == "right":\n        right()',
    mustFail: [
      "while not at_flag():\n    forward()\n    if number() == 1:\n        right()\n    elif number() == 3:\n        left()",
      'while not at_flag():\n    forward()\n    action = turns.get(number(), "go")\n    if action == "left":\n        left()\n    if action == "right":\n        right()',
    ],
    hints: [
      "Print the dictionary first: print(turns). On map 2, \"4\" means right, but on map 1 it means left. The data decides, not your code.",
      "number() gives a number like 4, but the keys are text like \"4\". str(number()) turns it into text. Plain tiles give 0, which is not a key.",
      'Use  action = turns.get(str(number()), "go")  so a missing key just means "go".',
    ],
    ai: {
      title: "Lookup tables everywhere",
      body:
        "A dictionary is a lookup table: give it a key, get the value back in one step, even with millions of keys. Search engines, phone contacts and the 'vocabulary' of a language model (word -> number) are all giant dictionaries.",
      question: "Why use turns.get(key, \"go\") instead of turns[key] here?",
      options: ["get is faster than [ ]", "Most tiles have no key, and get gives a default instead of a KeyError", "get sorts the dictionary"],
      answer: 1,
      why: "turns[key] crashes with a KeyError when the key is missing. get(key, default) returns the default, which is exactly right for plain road tiles.",
    },
  },
  {
    kind: "code",
    title: "Most Common Cargo",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["dict", "print"],
    mission:
      "Ships unload a list called cargo. Count how many times each item appears using a dictionary, then print the most common item and its count (for example: fish 3). Then drive Nano to the flag. The .count( ) shortcut is switched off: build the counter yourself.",
    learn:
      "Counting with a dictionary: counts[item] = counts.get(item, 0) + 1. After one pass through the list, counts holds every item's total. Then loop over the keys to find the biggest.",
    ...trails(
      { moves: "E6", vars: { cargo: ["fish", "rice", "fish", "salt", "rice", "fish", "tea"] }, out: ["fish 3"] },
      { moves: "E4", vars: { cargo: ["salt", "tea", "tea", "rice", "tea", "salt"] }, out: ["tea 3"] },
      { moves: "S5", vars: { cargo: ["rice", "coal", "coal", "fish", "coal", "rice", "coal", "rice"] }, out: ["coal 4"] },
    ),
    palette: ["F", "rep", "while", "if"],
    par: 10,
    py2Ban: [".count"],
    solution:
      "counts = {}\nfor item in cargo:\n    counts[item] = counts.get(item, 0) + 1\nbest = cargo[0]\nfor item in counts:\n    if counts[item] > counts[best]:\n        best = item\nprint(best, counts[best])\n\nwhile not at_flag():\n    forward()",
    mustFail: [
      "counts = {}\nfor item in cargo:\n    counts[item] = 1\nbest = cargo[0]\nprint(best, counts[best])\nwhile not at_flag():\n    forward()",
      "best = cargo[0]\nn = 0\nfor item in cargo:\n    if item == best:\n        n += 1\nprint(best, n)\nwhile not at_flag():\n    forward()",
    ],
    hints: [
      "Start with an empty dictionary: counts = {}. Then go through cargo one item at a time.",
      "counts.get(item, 0) is the count so far (0 the first time). Add 1 and store it back in counts[item].",
      "Find the biggest: best = cargo[0], then  for item in counts: if counts[item] > counts[best]: best = item. Finally print(best, counts[best]).",
    ],
    ai: {
      title: "Counting words trained the first AIs",
      body:
        "Early spam filters and translation programs were built on word counts: how often does 'prize' appear in spam compared with normal mail? A dictionary of counts is still the first step when a language model's vocabulary is built.",
      question: "In counts[item] = counts.get(item, 0) + 1, what does the 0 do?",
      options: ["It resets every count to zero", "It removes the item", "It is the starting count for an item seen for the first time"],
      answer: 2,
      why: "The first time an item appears it isn't a key yet, so get returns 0, and 0 + 1 = 1. After that get returns the real count.",
    },
  },
  {
    kind: "code",
    title: "Clean the Readings",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["string", "var", "print"],
    mission:
      "A tide sensor sends readings as text, and some are broken (\"err\", \"--\", \"?\"). Skip the broken ones, then print the mean (whole number, use //) and the highest reading. The mean is also how many steps Nano must go before turning right: one step too many or too few and Nano ends up in the water!",
    learn:
      "Real data is messy. Data scientists clean it first: text.isdigit( ) is True only for text made of digits, so int( ) is safe. The mean is the total divided by how many GOOD readings there are, not how many readings arrived.",
    ...trails(
      {
        moves: "E4 S3",
        branches: [{ at: 4, moves: "E2" }],
        vars: { readings: ["4", "7", "err", "2", "--", "5", "3"] },
        out: ["4 7"],
      },
      {
        moves: "E6 S2",
        branches: [{ at: 6, moves: "E2" }],
        vars: { readings: ["6", "x", "5", "9", "4", ""] },
        out: ["6 9"],
      },
      {
        moves: "E3 S4",
        branches: [{ at: 3, moves: "E2" }],
        vars: { readings: ["3", "3", "?", "2", "8", "bad", "4", "1"] },
        out: ["3 8"],
      },
    ),
    palette: ["F", "R", "rep", "while", "if"],
    par: 15,
    solution:
      "total = 0\ncount = 0\ntop = 0\nfor r in readings:\n    if r.isdigit():\n        total += int(r)\n        count += 1\n        top = max(top, int(r))\nmean = total // count\nprint(mean, top)\n\nfor i in range(mean):\n    forward()\nright()\nwhile not at_flag():\n    forward()",
    mustFail: [
      "total = 0\ntop = 0\nfor r in readings:\n    total += int(r)\n    top = max(top, int(r))\nmean = total // len(readings)\nprint(mean, top)\nfor i in range(mean):\n    forward()\nright()\nwhile not at_flag():\n    forward()",
      "total = 0\ntop = 0\nfor r in readings:\n    if r.isdigit():\n        total += int(r)\n        top = max(top, int(r))\nmean = total // len(readings)\nprint(mean, top)\nfor i in range(mean):\n    forward()\nright()\nwhile not at_flag():\n    forward()",
    ],
    hints: [
      "int(\"err\") is a Python error. Check each reading with r.isdigit( ) before you turn it into a number.",
      "Keep three variables: total, count (good readings only) and top. The mean is total // count.",
      "After print(mean, top): for i in range(mean): forward()  then right(), then drive on until the flag.",
    ],
    ai: {
      title: "Garbage in, garbage out",
      body:
        "If broken readings are counted as zeros, the average drops and every decision built on it goes wrong. AI systems trained on messy, unchecked data make the same kind of mistake at a much bigger scale. Cleaning data is often most of a data scientist's job.",
      question: "Why divide by count and not len(readings)?",
      options: ["len( ) doesn't work on lists of text", "Broken readings are not measurements, so they mustn't be part of the mean", "It makes the answer bigger, which is safer"],
      answer: 1,
      why: "The mean should describe the real measurements. Dividing by every reading, broken ones included, pulls the answer down for no real reason.",
    },
  },
  {
    kind: "code",
    title: "KeyError at the Docks",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["dict", "logic", "print"],
    mission:
      "This program should follow the turn signs AND keep a tally of how many left and right signs Nano passes, printing the dictionary ONCE when Nano is at the flag. It crashes with a KeyError, and even then it prints far too much. Find both bugs.",
    learn:
      "seen[s] += 1 only works if the key s is already in the dictionary. Use seen[s] = seen.get(s, 0) + 1 instead. And where a print sits (inside or after the loop) decides how many times it runs.",
    ...trails(
      { moves: "E3 S2 W2 S2 E3", corners: "signs", stubs: true, out: ["{'right': 2, 'left': 2}"] },
      { moves: "S2 E3 N2 E2", corners: "signs", stubs: true, out: ["{'left': 2, 'right': 1}"] },
      { moves: "E4 N2 W2 N2 E3", corners: "signs", stubs: true, out: ["{'left': 2, 'right': 2}"] },
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 11,
    starter:
      'seen = {}\nwhile not at_flag():\n    forward()\n    s = sign()\n    if s != "":\n        seen[s] += 1\n        if s == "left":\n            left()\n        else:\n            right()\n    print(seen)',
    solution:
      'seen = {}\nwhile not at_flag():\n    forward()\n    s = sign()\n    if s != "":\n        seen[s] = seen.get(s, 0) + 1\n        if s == "left":\n            left()\n        else:\n            right()\nprint(seen)',
    mustFail: [
      'seen = {}\nwhile not at_flag():\n    forward()\n    s = sign()\n    if s != "":\n        seen[s] = seen.get(s, 0) + 1\n        if s == "left":\n            left()\n        else:\n            right()\n    print(seen)',
      'seen = {}\nwhile not at_flag():\n    forward()\n    s = sign()\n    if s != "":\n        seen[s] = 1\n        if s == "left":\n            left()\n        else:\n            right()\nprint(seen)',
    ],
    hints: [
      "Run it and read the error: KeyError means you asked the dictionary for a key it doesn't have yet. The first sign is never in seen.",
      "Change line 6 so a new key starts at 0: seen.get(s, 0) + 1. Then look at line 11: is print( ) inside the while loop?",
      "Line 6:  seen[s] = seen.get(s, 0) + 1  and move print(seen) all the way left, so it runs once after the loop.",
    ],
    ai: {
      title: "Reading error messages",
      body:
        "Professional programmers read error messages first: the error type (KeyError, IndexError) and the line number usually point straight at the bug. Tools that use AI to suggest fixes start from exactly the same information.",
      question: "What does a KeyError tell you?",
      options: ["The program used a key that isn't in the dictionary", "The keyboard is broken", "The dictionary is full"],
      answer: 0,
      why: "A KeyError happens when you read d[key] (or change it with +=) and that key was never stored.",
    },
  },
  {
    kind: "code",
    title: "Harbour Master",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["dict", "string", "list", "print"],
    mission:
      "Boss! The harbour log is a list of entries like \"A:5\" (dock A unloaded 5 crates). Some entries are broken. Total the crates for every dock, print the busiest dock and its total, then drive to it: routes[dock] is that dock's list of turns, one for each crystal junction. The wrong dock means the wrong turns, and a cliff!",
    learn:
      "A full data pipeline: parse each entry with split(\":\"), clean out the broken ones, group the totals in a dictionary, pick the winner, then act on the result. The busiest dock is the one with the most crates, not the most entries.",
    ...trails(
      {
        moves: "E3 S3 E3",
        marks: { 3: "k", 6: "k" },
        branches: [
          { at: 3, moves: "N2" },
          { at: 6, moves: "W2" },
        ],
        vars: {
          log: ["A:5", "B:3", "A:4", "C:7", "bad", "B:2", "C:1", "B:2", "A:x", "B:1"],
          routes: { A: ["right", "left"], B: ["left", "left"], C: ["right", "right"] },
        },
        out: ["A 9"],
      },
      {
        moves: "S2 E3 N3 E2",
        marks: { 2: "k", 5: "k", 8: "k" },
        branches: [
          { at: 2, moves: "W2" },
          { at: 5, moves: "S2" },
          { at: 8, moves: "W2" },
        ],
        vars: {
          log: ["K:4", "N:6", "P:2", "K:3", "N:7", "P:9", "K:2", "oops", "N:x", "K:1"],
          routes: { K: ["left", "right", "right"], N: ["left", "left", "right"], P: ["right", "left", "right"] },
        },
        out: ["N 13"],
      },
      {
        moves: "N3 E3 S2 E2",
        marks: { 3: "k", 6: "k", 8: "k" },
        branches: [
          { at: 3, moves: "W2" },
          { at: 6, moves: "N2" },
          { at: 8, moves: "W1" },
        ],
        vars: {
          log: ["Z:8", "M:3", "Q:5", "M:4", "Q:6", "Q-5", "M:1", "M:?", "Z:1"],
          routes: { Q: ["right", "right", "left"], Z: ["right", "left", "left"], M: ["left", "right", "left"] },
        },
        out: ["Q 11"],
      },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse"],
    par: 18,
    solution:
      'totals = {}\nfor entry in log:\n    parts = entry.split(":")\n    if len(parts) == 2 and parts[1].isdigit():\n        totals[parts[0]] = totals.get(parts[0], 0) + int(parts[1])\nbest = ""\nfor dock in totals:\n    if best == "" or totals[dock] > totals[best]:\n        best = dock\nprint(best, totals[best])\n\nturns = routes[best]\nwhile not at_flag():\n    forward()\n    if on_crystal():\n        if turns.pop(0) == "left":\n            left()\n        else:\n            right()',
    mustFail: [
      'counts = {}\nfor entry in log:\n    dock = entry[0]\n    counts[dock] = counts.get(dock, 0) + 1\nbest = ""\nfor dock in counts:\n    if best == "" or counts[dock] > counts[best]:\n        best = dock\nprint(best, counts[best])\nturns = routes[best]\nwhile not at_flag():\n    forward()\n    if on_crystal():\n        if turns.pop(0) == "left":\n            left()\n        else:\n            right()',
      'totals = {}\nfor entry in log:\n    parts = entry.split(":")\n    totals[parts[0]] = totals.get(parts[0], 0) + int(parts[1])\nbest = log[0][0]\nprint(best, totals[best])\nturns = routes[best]\nwhile not at_flag():\n    forward()\n    if on_crystal():\n        if turns.pop(0) == "left":\n            left()\n        else:\n            right()',
    ],
    hints: [
      "\"A:5\".split(\":\") gives [\"A\", \"5\"]. A good entry splits into exactly 2 parts and the second part isdigit( ).",
      "Add each good amount to totals[dock] with get( ). Then loop over totals to find the dock with the biggest total and print(best, totals[best]).",
      "turns = routes[best], then drive: forward(), and on a crystal  if turns.pop(0) == \"left\": left()  else: right().",
    ],
    ai: {
      title: "From data to decisions",
      body:
        "Companies use pipelines like yours every day: collect logs, clean them, group and total them, then let the result decide what happens next, like which warehouse gets more trucks. When one step is wrong (counting entries instead of crates), every decision after it is wrong too.",
      question: "Your program picks the dock with the most crates. What would counting entries measure instead?",
      options: ["Exactly the same thing", "How often a dock was busy, not how much it unloaded", "Which entries were broken"],
      answer: 1,
      why: "Many small deliveries can mean more entries but fewer crates. Choosing the right measure (the metric) matters as much as the code.",
    },
  },
];
