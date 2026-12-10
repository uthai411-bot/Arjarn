// Island 125 "Freshers' Wharf" (Y1, island 1 of 13: University Year 1: Foundations of Computer Science).
// Topic: Orientation: professional Python habits: style, docstrings, small functions, reading a stack trace, aliasing
// Strands: PRG, DBG, DES, IMP. Theme: harbor. Full brief: docs/botopia-islands.json ("125").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode with a traceback view: three nested calls end in a KeyError. Tap which function and line caused it, then predict what a fixed version prints.
//   2. Practice (py2, refactor-to-par): A 40-line route-planning script must become 5 functions with docstrings; hidden tests call each one (parRequired on the longest function's length).
//   3. Twist (py2, write-program): Make a grid copy so editing the copy leaves the original unchanged (row lists too); print both after 3 edits.
//   4. Debug (py2, fix-bug): b = a; b.append(x) changes the caller's route, and a nested list is copied with list(grid) (shallow). Fix both so 2 test maps stay independent.
//   5. Boss (py2, mini-project): Refactor a messy wharf-inventory program into tested functions; the golden output must stay identical and 6 hidden unit checks must pass.
//
// Adaptations (the engine's limits):
// - Tutorial: a predict level's program must run without an uncaught error, so the KeyError is caught by
//   try / except and the traceback Python gives for it is shown as comments under the code. The child taps
//   the line that raised it (tap_lines); the fixed program then runs and its output is shown.
// - Practice and Boss: tests cannot call functions directly, so each map gives a `checks` list and three
//   "unit check" lines in the starter call every function by name with that map's data and print the result.
//   parRequired limits the whole program (28 lines), not the longest function.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

// ---------------------------------------------------------------- Tutorial: a traceback, read bottom-up
const FEES_BUGGY = [
  "def fee_for(boat):",
  '    fees = {"small": 2, "medium": 5, "large": 9}',
  '    return fees[boat["sise"]]',
  "",
  "def day_total(boats):",
  "    total = 0",
  "    for boat in boats:",
  "        total += fee_for(boat)",
  "    return total",
  "",
  "def report(boats):",
  '    print("Boats:", len(boats))',
  '    print("Fees:", day_total(boats))',
  "",
  'boats = [{"name": "Gull", "size": "small"}, {"name": "Orca", "size": "large"}, {"name": "Tern", "size": "medium"}]',
  "try:",
  "    report(boats)",
  "except KeyError as err:",
  '    print("Crashed! KeyError:", err)',
  "",
  "# The traceback of that KeyError. Read it from the bottom up:",
  "# Traceback (most recent call last):",
  '#   File "wharf.py", line 17, in <module>',
  "#     report(boats)",
  '#   File "wharf.py", line 13, in report',
  '#     print("Fees:", day_total(boats))',
  '#   File "wharf.py", line 8, in day_total',
  "#     total += fee_for(boat)",
  '#   File "wharf.py", line 3, in fee_for',
  '#     return fees[boat["sise"]]',
  "# KeyError: 'sise'",
].join("\n");

const FEES_FIXED = FEES_BUGGY.replace('boat["sise"]]\n', 'boat["size"]]\n');

// ---------------------------------------------------------------- Practice: refactor a long script to 5 functions
const CHECK_LINES_ROUTE = [
  "# unit checks with data from the map: keep these 3 lines",
  'tools = {"parse_leg": parse_leg, "turns_needed": turns_needed, "total_steps": total_steps, "fuel_for": fuel_for, "summary": summary}',
  "for name, args in checks:",
  "    print(name, tools[name](*args))",
].join("\n");

const ROUTE_STARTER = [
  "# Route planner v0: one long script. Refactor it into 5 small functions!",
  "# 1) sail the route",
  "i = 0",
  "total = 0",
  "while i < len(route):",
  "    leg = route[i]",
  "    d = leg[0]",
  "    n = int(leg[1:])",
  '    if facing() == "N":',
  "        now = 0",
  '    elif facing() == "E":',
  "        now = 1",
  '    elif facing() == "S":',
  "        now = 2",
  "    else:",
  "        now = 3",
  '    if d == "N":',
  "        goal = 0",
  '    elif d == "E":',
  "        goal = 1",
  '    elif d == "S":',
  "        goal = 2",
  "    else:",
  "        goal = 3",
  "    t = (goal - now) % 4",
  "    while t > 0:",
  "        right()",
  "        t = t - 1",
  "    s = 0",
  "    while s < n:",
  "        forward()",
  "        s = s + 1",
  "    total = total + n",
  "    i = i + 1",
  "# 2) the log line for the harbour master",
  "fuel = 2 * total + len(route)",
  'print(str(len(route)) + " legs, " + str(total) + " steps, " + str(fuel) + " fuel")',
  CHECK_LINES_ROUTE,
].join("\n");

const ROUTE_FUNCTIONS = [
  "def parse_leg(leg):",
  '    """Split a leg like "E3" into its direction and its steps."""',
  "    return leg[0], int(leg[1:])",
  "",
  "def turns_needed(now, goal):",
  '    """Count the right turns that take Nano from facing now to facing goal."""',
  '    return ("NESW".index(goal) - "NESW".index(now)) % 4',
  "",
  "def total_steps(route):",
  '    """Add up the steps of every leg."""',
  "    total = 0",
  "    for leg in route:",
  "        total += parse_leg(leg)[1]",
  "    return total",
  "",
  "def fuel_for(route):",
  '    """Fuel: 2 per step, plus 1 to set off on each leg."""',
  "    return 2 * total_steps(route) + len(route)",
  "",
  "def summary(route):",
  '    """The one-line log for the harbour master."""',
  '    return f"{len(route)} legs, {total_steps(route)} steps, {fuel_for(route)} fuel"',
  "",
].join("\n");

const ROUTE_SOLUTION = [
  ROUTE_FUNCTIONS,
  "for leg in route:",
  "    direction, steps = parse_leg(leg)",
  "    for i in range(turns_needed(facing(), direction)):",
  "        right()",
  "    for i in range(steps):",
  "        forward()",
  "print(summary(route))",
  CHECK_LINES_ROUTE,
].join("\n");

// The realistic half-refactor: the 5 functions exist, but the old inline sailing code was kept.
// It works everywhere, but at 42 lines it is too long for the 28-line backpack.
const ROUTE_HALF_REFACTOR = [
  ROUTE_FUNCTIONS,
  "i = 0",
  "while i < len(route):",
  "    leg = route[i]",
  "    d = leg[0]",
  "    n = int(leg[1:])",
  '    if facing() == "N":',
  "        now = 0",
  '    elif facing() == "E":',
  "        now = 1",
  '    elif facing() == "S":',
  "        now = 2",
  "    else:",
  "        now = 3",
  '    t = ("NESW".index(d) - now) % 4',
  "    while t > 0:",
  "        right()",
  "        t = t - 1",
  "    for s in range(n):",
  "        forward()",
  "    i = i + 1",
  "print(summary(route))",
  CHECK_LINES_ROUTE,
].join("\n");

// ---------------------------------------------------------------- Twist: copy a grid (rows too)
const DOCK_TAIL = [
  "for r, c, mark in edits:",
  "    plan[r][c] = mark",
  "for row in plan:",
  '    print("".join(row))',
  'print("--")',
  "for row in dock:",
  '    print("".join(row))',
  "while not at_flag():",
  "    forward()",
].join("\n");
const dockWith = (copyLine: string) => `${copyLine}\n${DOCK_TAIL}`;

// ---------------------------------------------------------------- Debug: two aliasing bugs
const debugProgram = (routeLine: string, chartLine: string) =>
  [
    "def with_stop(route, stop):",
    '    """Return a NEW route with one extra stop at the end."""',
    `    ${routeLine}`,
    "    new_route.append(stop)",
    "    return new_route",
    "",
    "def mark_spot(chart, r, c):",
    '    """Return a NEW chart with an X at row r, column c."""',
    `    ${chartLine}`,
    '    new_chart[r][c] = "X"',
    "    return new_chart",
    "",
    "longer = with_stop(route, extra)",
    "marked = mark_spot(chart, spot[0], spot[1])",
    'print("planned:", " ".join(longer))',
    "for row in marked:",
    '    print("".join(row))',
    'print("--")',
    "for row in chart:",
    '    print("".join(row))',
    "for step in route:",
    "    while facing() != step:",
    "        right()",
    "    forward()",
  ].join("\n");

// ---------------------------------------------------------------- Boss: wharf inventory, refactored and tested
const CHECK_LINES_STOCK = [
  "# 6 unit checks with data from the map: keep these 3 lines",
  'tools = {"count_of": count_of, "can_fill": can_fill, "restock": restock, "fill": fill, "low_items": low_items, "report": report}',
  "for name, args in checks:",
  "    print(name, tools[name](stock, *args))",
].join("\n");

const STOCK_STARTER = [
  "# Wharf inventory v0. It works, but it is one tangle.",
  "# The lines it prints first are the golden output: keep them EXACTLY the same.",
  "evening = stock",
  "for order in orders:",
  "    item = order[0]",
  "    if item in stock:",
  "        have = stock[item]",
  "    else:",
  "        have = 0",
  "    if have >= order[1]:",
  "        evening[item] = have - order[1]",
  "names = []",
  "for item in evening:",
  "    names.append(item)",
  "names.sort()",
  "for item in names:",
  '    print(item + ": " + str(evening[item]))',
  "low = []",
  "for item in names:",
  "    if evening[item] < 3:",
  "        low.append(item)",
  'print("Low:", ", ".join(low))',
  CHECK_LINES_STOCK,
  "while not at_flag():",
  "    forward()",
].join("\n");

const stockProgram = (restockCopy: string, fillCopy: string, reportLoop: string) =>
  [
    "def count_of(stock, item):",
    '    """How many of item the wharf holds (0 when it has none)."""',
    "    return stock.get(item, 0)",
    "",
    "def can_fill(stock, order):",
    '    """True when there is enough stock for an order [item, amount]."""',
    "    return count_of(stock, order[0]) >= order[1]",
    "",
    "def restock(stock, item, n):",
    '    """Return a NEW stock dictionary with n more of item."""',
    `    ${restockCopy}`,
    "    new[item] = count_of(stock, item) + n",
    "    return new",
    "",
    "def fill(stock, orders):",
    '    """Return a NEW stock dictionary after every order that can be filled."""',
    `    ${fillCopy}`,
    "    for order in orders:",
    "        if can_fill(new, order):",
    "            new[order[0]] -= order[1]",
    "    return new",
    "",
    "def low_items(stock, limit):",
    '    """The names of items with fewer than limit left, A to Z."""',
    "    return sorted(item for item in stock if stock[item] < limit)",
    "",
    "def report(stock):",
    '    """One line per item, A to Z."""',
    `    return [f"{item}: {stock[item]}" for item in ${reportLoop}]`,
    "",
    "evening = fill(stock, orders)",
    "for line in report(evening):",
    "    print(line)",
    'print("Low:", ", ".join(low_items(evening, 3)))',
    CHECK_LINES_STOCK,
    "while not at_flag():",
    "    forward()",
  ].join("\n");

export const ISLAND_125: LevelDef[] = [
  // ---------------------------------------------------------------- 1. Tutorial
  {
    kind: "predict",
    title: "Read the Traceback",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Freshers' Wharf, your first university island! The harbour's fee program crashed with a KeyError. Under the code is the traceback Python printed. Read it from the bottom up, tap the line that raised the error, then see what the fixed program prints.",
    learn:
      "A traceback lists the calls that led to an error, oldest first. The last frame is the line that actually failed, and the last line names the error.",
    question: "Tap the line that raised the KeyError. Then check what the fixed program prints: Boats, then the total fee.",
    view: "py2",
    program: FEES_BUGGY,
    reference: FEES_FIXED,
    ask: "tap_lines",
    bugLines: [3],
    fixes: ['return fees[boat["size"]]'],
    heights: ["11111", "..1..", "..1.."],
    objects: ["E...F", ".....", "....."],
    hints: [
      "A traceback grows downwards: the top is where the program started, the bottom is where it broke.",
      "The last File line says line 3, in fee_for. The KeyError names the key that was missing: 'sise'.",
      'Line 3 asks each boat for the key "sise", but the boats only have "name" and "size". Tap line 3.',
    ],
    ai: {
      title: "Asking AI about an error",
      body:
        "Many universities allow AI tools for some tasks, such as explaining an error message, as long as you follow the course rules and say how you used them. Understanding the fix is still your job: you will need it in the exam.",
      question: "Your course allows AI help if you say how you used it. An AI chat explained this KeyError to you. What is the honest next step?",
      options: [
        "Fix it yourself and note: \"Used an AI chat to explain a KeyError\"",
        "Fix it and keep quiet: nobody will ever know",
        "Ask the AI to rewrite the whole program and hand that in as yours",
      ],
      answer: 0,
      why: "When AI help is allowed, honesty means saying what you used it for. A short note keeps you inside the rules, and fixing it yourself means you really learned it.",
    },
  },

  // ---------------------------------------------------------------- 2. Practice
  {
    kind: "code",
    title: "Route Planner Refit",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["param", "string", "tuple"],
    mission:
      "The harbour's route planner is one long 34-line script. Rebuild it as 5 small functions, each with a one-line docstring: parse_leg, turns_needed, total_steps, fuel_for and summary. The unit checks at the bottom call every function with data from the map. Nano's backpack holds only 28 lines.",
    learn:
      "Small functions do one job each, have a docstring that says what they return, and reuse each other, so the whole program gets shorter and every part can be tested on its own.",
    ...trails(
      {
        moves: "E3 S2 E4",
        vars: {
          route: ["E3", "S2", "E4"],
          checks: [
            ["parse_leg", ["W12"]],
            ["turns_needed", ["N", "W"]],
            ["total_steps", [["E1", "N6"]]],
            ["fuel_for", [["S2", "E2", "N1"]]],
            ["summary", [["E5", "S1"]]],
          ],
        },
        out: ["3 legs, 9 steps, 21 fuel", "parse_leg ('W', 12)", "turns_needed 3", "total_steps 7", "fuel_for 13", "summary 2 legs, 6 steps, 14 fuel"],
      },
      {
        moves: "S3 E2 N1 E2",
        vars: {
          route: ["S3", "E2", "N1", "E2"],
          checks: [
            ["parse_leg", ["N7"]],
            ["turns_needed", ["E", "S"]],
            ["total_steps", [["W3", "W3", "S1"]]],
            ["fuel_for", [["E9"]]],
            ["summary", [["N1", "E1", "S1"]]],
          ],
        },
        out: ["4 legs, 8 steps, 20 fuel", "parse_leg ('N', 7)", "turns_needed 1", "total_steps 7", "fuel_for 19", "summary 3 legs, 3 steps, 9 fuel"],
      },
      {
        moves: "N2 E3 S4 W1",
        vars: {
          route: ["N2", "E3", "S4", "W1"],
          checks: [
            ["parse_leg", ["S10"]],
            ["turns_needed", ["W", "W"]],
            ["total_steps", [["N2"]]],
            ["fuel_for", [["W4", "S4"]]],
            ["summary", [["E2", "N2", "W2", "S1"]]],
          ],
        },
        out: ["4 legs, 10 steps, 24 fuel", "parse_leg ('S', 10)", "turns_needed 0", "total_steps 2", "fuel_for 18", "summary 4 legs, 7 steps, 18 fuel"],
      },
    ),
    palette: ["F", "R", "while", "if"],
    par: 28,
    parRequired: true,
    starter: ROUTE_STARTER,
    solution: ROUTE_SOLUTION,
    mustFail: [ROUTE_HALF_REFACTOR, ROUTE_STARTER],
    hints: [
      "Run the starter first: the unit checks stop with a NameError, because parse_leg does not exist yet. Each check names one function you must write.",
      'Give each job its own function: parse_leg("E3") returns ("E", 3); turns_needed(now, goal) can use "NESW".index( ); total_steps and fuel_for should reuse parse_leg and total_steps; summary builds its text from the other two.',
      'turns_needed is  return ("NESW".index(goal) - "NESW".index(now)) % 4. The sailing part is: for leg in route:, then direction, steps = parse_leg(leg), then right( ) turns_needed(facing( ), direction) times and forward( ) steps times. Finish with print(summary(route)).',
    ],
    ai: {
      title: "Saying how you used AI",
      body:
        "Courses that allow AI help usually ask for an acknowledgement: which tool you used, what you asked it, and what you did with its answer. Rules differ between courses, so read each module's policy before you start.",
      question: "You asked an AI tool to suggest function names for this refactor. What should your acknowledgement include?",
      options: [
        "Just the words \"I used AI\"",
        "The tool, what you asked it, and what you changed or wrote yourself",
        "Nothing: names are too small to count",
      ],
      answer: 1,
      why: "A useful acknowledgement lets a marker see exactly which ideas came from the tool and which work is yours. \"I used AI\" alone does not say that.",
    },
  },

  // ---------------------------------------------------------------- 3. Twist
  {
    kind: "code",
    title: "Two Copies of the Dock",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["list", "comp"],
    mission:
      "The harbour master wants a plan for tomorrow, but today's dock chart must stay exactly as it is. Copy dock into plan, apply the 3 edits [row, col, mark] to plan only, then print plan's rows, a line \"--\", and dock's rows. Then walk Nano to the flag.",
    learn:
      "plan = dock copies nothing: both names point at the same list. dock[:] copies the outer list but shares the rows. [row[:] for row in dock] copies every row too.",
    ...trails(
      {
        moves: "E5",
        vars: {
          dock: [
            [".", ".", "B", "."],
            ["B", ".", ".", "."],
            [".", ".", ".", "B"],
          ],
          edits: [
            [0, 0, "B"],
            [1, 0, "."],
            [2, 2, "B"],
          ],
        },
        out: ["B.B.", "....", "..BB", "--", "..B.", "B...", "...B"],
      },
      {
        moves: "S4",
        vars: {
          dock: [
            ["B", "B", "."],
            [".", ".", "."],
          ],
          edits: [
            [1, 1, "B"],
            [0, 0, "."],
            [1, 2, "B"],
          ],
        },
        out: [".B.", ".BB", "--", "BB.", "..."],
      },
      {
        moves: "W6",
        vars: {
          dock: [
            [".", "B"],
            [".", "."],
            ["B", "B"],
          ],
          edits: [
            [0, 0, "B"],
            [2, 1, "."],
            [1, 1, "B"],
          ],
        },
        out: ["BB", ".B", "B.", "--", ".B", "..", "BB"],
      },
    ),
    palette: ["F", "while"],
    par: 10,
    solution: dockWith("plan = [row[:] for row in dock]"),
    mustFail: [dockWith("plan = dock"), dockWith("plan = dock[:]"), dockWith("plan = list(dock)")],
    hints: [
      "Try plan = dock first and look at what dock prints. Both names lead to the same list, so editing one edits \"both\".",
      "dock[:] and list(dock) make a new outer list, but its rows are still the very same row lists. Editing plan[r][c] changes a row that dock shares.",
      "Copy each row as well:  plan = [row[:] for row in dock]. Then loop  for r, c, mark in edits:  and set  plan[r][c] = mark.",
    ],
    ai: {
      title: "Your name, your code",
      body:
        "AI tools write code that looks right but can be subtly wrong, like copying a grid with grid[:] and sharing the rows. Under university rules, the work you hand in is your responsibility, including any mistakes a tool made.",
      question: "An AI tool suggests plan = dock[:] to copy the chart. What do you do?",
      options: [
        "Trust it: AI tools never make mistakes with lists",
        "Test it: edit plan, then check that dock did not change",
        "Hand it in and blame the tool if it is wrong",
      ],
      answer: 1,
      why: "A quick test shows dock[:] shares the rows. Checking a tool's code is part of doing honest, careful work, because you answer for what you submit.",
    },
  },

  // ---------------------------------------------------------------- 4. Debug
  {
    kind: "code",
    title: "Leaky Helpers",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["list", "param"],
    mission:
      "Two helpers promise to return NEW lists, but they quietly change the caller's lists. with_stop adds a stop to Nano's own route, so Nano sails too far, and mark_spot scribbles an X on the original chart. Fix one line in each helper so every map stays independent.",
    learn:
      "Passing a list to a function passes the same list, not a copy. new = old is an alias; old + [x] or old[:] makes a new list, and a list of rows needs every row copied.",
    ...trails(
      {
        moves: "E2 S2 E1",
        vars: {
          route: ["E", "E", "S", "S", "E"],
          extra: "N",
          chart: [
            [".", ".", "."],
            [".", ".", "."],
          ],
          spot: [1, 2],
        },
        out: ["planned: E E S S E N", "...", "..X", "--", "...", "..."],
      },
      {
        moves: "S3 E2",
        vars: {
          route: ["S", "S", "S", "E", "E"],
          extra: "W",
          chart: [
            [".", "."],
            [".", "."],
            [".", "."],
          ],
          spot: [2, 0],
        },
        out: ["planned: S S S E E W", "..", "..", "X.", "--", "..", "..", ".."],
      },
      {
        moves: "E1 N2 E3",
        vars: {
          route: ["E", "N", "N", "E", "E", "E"],
          extra: "S",
          chart: [[".", ".", ".", "."]],
          spot: [0, 3],
        },
        out: ["planned: E N N E E E S", "...X", "--", "...."],
      },
    ),
    palette: ["F", "R", "while"],
    par: 22,
    starter: debugProgram("new_route = route", "new_chart = list(chart)"),
    solution: debugProgram("new_route = route[:]", "new_chart = [row[:] for row in chart]"),
    mustFail: [
      debugProgram("new_route = route[:]", "new_chart = list(chart)"),
      debugProgram("new_route = route", "new_chart = [row[:] for row in chart]"),
      debugProgram("new_route = route[:]", "new_chart = chart[:]"),
    ],
    hints: [
      "Run it and watch Nano: it sails one step past the flag. Then compare the two charts that get printed. Which lists changed that should not have?",
      "new_route = route does not copy anything, so append( ) adds the stop to Nano's own route. list(chart) copies only the outer list: the rows are still shared.",
      "Change line 3 to  new_route = route[:]  (or route + [ ]) and line 9 to  new_chart = [row[:] for row in chart].",
    ],
    ai: {
      title: "Can a detector prove it?",
      body:
        "Some people hope an \"AI detector\" can show who used AI. In tests, these tools often get it wrong: they flag honest work and miss AI text. OpenAI withdrew its own AI text classifier in 2023 because it was not accurate enough.",
      question: "Why do universities rely on honest acknowledgement more than on AI detectors?",
      options: [
        "Detectors make too many mistakes to prove anything on their own",
        "Detectors are always right, but they are expensive",
        "AI-written work is always obvious to a reader",
      ],
      answer: 0,
      why: "A detector's guess can wrongly accuse an honest student. Clear rules plus your own honest note about how you used AI are far more reliable.",
    },
  },

  // ---------------------------------------------------------------- 5. Boss
  {
    kind: "code",
    title: "Wharf Inventory Overhaul",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["dict", "param", "comp"],
    mission:
      "Boss of the Wharf! The inventory program works, but it is one tangle. Refactor it into 6 small functions with docstrings: count_of, can_fill, restock, fill, low_items and report. Its golden output must stay identical, and 6 unit checks call your functions with the map's own stock. Then walk Nano to the flag.",
    learn:
      "A refactor changes the shape of code, never its behaviour: keep the golden output identical, test every function, and never change a caller's data unless the docstring says so.",
    ...trails(
      {
        moves: "E5",
        vars: {
          stock: { rope: 4, nets: 2, buoys: 7, oars: 5 },
          orders: [
            ["rope", 3],
            ["oars", 6],
            ["buoys", 2],
          ],
          checks: [
            ["restock", ["nets", 4]],
            ["count_of", ["nets"]],
            ["can_fill", [["oars", 5]]],
            ["fill", [[["rope", 4], ["rope", 1]]]],
            ["low_items", [5]],
            ["report", []],
          ],
        },
        out: [
          "buoys: 5",
          "nets: 2",
          "oars: 5",
          "rope: 1",
          "Low: nets, rope",
          "restock {'rope': 4, 'nets': 6, 'buoys': 7, 'oars': 5}",
          "count_of 2",
          "can_fill True",
          "fill {'rope': 0, 'nets': 2, 'buoys': 7, 'oars': 5}",
          "low_items ['nets', 'rope']",
          "report ['buoys: 7', 'nets: 2', 'oars: 5', 'rope: 4']",
        ],
      },
      {
        moves: "S6",
        vars: {
          stock: { tar: 1, chain: 9, anchor: 3 },
          orders: [
            ["chain", 4],
            ["tar", 2],
            ["anchor", 3],
          ],
          checks: [
            ["count_of", ["sail"]],
            ["restock", ["sail", 2]],
            ["can_fill", [["tar", 2]]],
            ["low_items", [4]],
            ["fill", [[["chain", 9], ["anchor", 1]]]],
            ["report", []],
          ],
        },
        out: [
          "anchor: 0",
          "chain: 5",
          "tar: 1",
          "Low: anchor, tar",
          "count_of 0",
          "restock {'tar': 1, 'chain': 9, 'anchor': 3, 'sail': 2}",
          "can_fill False",
          "low_items ['anchor', 'tar']",
          "fill {'tar': 1, 'chain': 0, 'anchor': 2}",
          "report ['anchor: 3', 'chain: 9', 'tar: 1']",
        ],
      },
      {
        moves: "W4",
        vars: {
          stock: { lamps: 6, hooks: 2, crates: 8, flags: 0 },
          orders: [
            ["crates", 8],
            ["lamps", 2],
            ["flags", 1],
          ],
          checks: [
            ["fill", [[["hooks", 2]]]],
            ["count_of", ["hooks"]],
            ["restock", ["flags", 5]],
            ["can_fill", [["flags", 1]]],
            ["report", []],
            ["low_items", [1]],
          ],
        },
        out: [
          "crates: 0",
          "flags: 0",
          "hooks: 2",
          "lamps: 4",
          "Low: crates, flags, hooks",
          "fill {'lamps': 6, 'hooks': 0, 'crates': 8, 'flags': 0}",
          "count_of 2",
          "restock {'lamps': 6, 'hooks': 2, 'crates': 8, 'flags': 5}",
          "can_fill False",
          "report ['crates: 8', 'flags: 0', 'hooks: 2', 'lamps: 6']",
          "low_items ['flags']",
        ],
      },
    ),
    palette: ["F", "while"],
    par: 33,
    starter: STOCK_STARTER,
    solution: stockProgram("new = dict(stock)", "new = dict(stock)", "sorted(stock)"),
    mustFail: [
      STOCK_STARTER,
      // the faithful copy of the old code: fill works on the caller's own dictionary
      stockProgram("new = dict(stock)", "new = stock", "sorted(stock)"),
      // restock changes the caller's stock, so a later check sees the wrong count
      stockProgram("new = stock", "new = dict(stock)", "sorted(stock)"),
      // "tidied" report forgets the A to Z order, so the golden output changes
      stockProgram("new = dict(stock)", "new = dict(stock)", "stock"),
    ],
    hints: [
      "Start with the functions the checks name, and keep the old program's printed lines as your golden output. The starter even hides an alias: evening = stock is not a copy!",
      "restock and fill must start from a copy, new = dict(stock), so the map's stock never changes. report sorts the names; low_items uses < limit, also sorted.",
      'fill is: new = dict(stock), then for order in orders: if can_fill(new, order): new[order[0]] -= order[1], then return new. The main part is evening = fill(stock, orders), print each line of report(evening), then print("Low:", ", ".join(low_items(evening, 3))).',
    ],
    ai: {
      title: "Should AI be banned?",
      body:
        "Universities disagree. Some ban AI tools in first-year programming so students build the basics first; others allow them with an acknowledgement, because professional programmers use them every day.",
      question: "What rule would you choose for a first-year programming course?",
      options: [
        "Ban AI tools in the first year",
        "Allow them, with an honest note on how they were used",
        "Allow them for explaining, not for writing graded code",
      ],
      answer: -1,
      whyEach: [
        "This protects practice of the basics, but students may miss learning to use common tools wisely.",
        "This matches how many workplaces use AI, and the note keeps marking fair, but students must still learn the skills themselves.",
        "This middle path keeps AI as a tutor while the graded work shows your own skill, though the line can be hard to check.",
      ],
      why: "There is no single right rule. What matters everywhere is following your course's policy and being honest about any help you used.",
    },
  },
];

