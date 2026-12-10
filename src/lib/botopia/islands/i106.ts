// Island 106 "Pancake Pantry" (G11, island 3 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Stacks and queues: push, pop, enqueue, dequeue
// Strands: ALG, PRG, SYS. Theme: hall. Full brief: docs/botopia-islands.json ("106").
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: operations ['push 3','push 5','pop','push 2'] on a pancake stack; fill the stack after each.
//   2. Practice (py2, write-program): Nano's move log has 'U' for undo, which pops the last move. Build the final move stack and run it to the pantry flag.
//   3. Twist (py2, write-program): For recipe strings like '([]{})' or '(]', print OK or 'ERROR at i' using a stack and a dict of pairs.
//   4. Debug (py2, fix-bug): A customer queue serves with pop() instead of popleft(), and serving an empty queue crashes. Fix both.
//   5. Boss (py2, mini-project): Kitchen sim: orders wait in a deque, clean plates sit on a stack; each tick serves one order. Print who was served and their wait; print 'WASH' when plates run out.
// Build notes:
// - Tutorial: the brief's four operations, then three more (push 4, pop, pop), so the pops really test
//   last-in-first-out. Each table row is the stack written as digits from the bottom up ("35") and the
//   top pancake; rows 0 and 1 are worked examples.
// - Debug and Boss import collections.deque, and Nano's Python only allows import on "uni" levels, so
//   those two levels set py2Mode: "uni" (nothing else about the language changes for the child here).
// - In the Boss, Nano carries each served order one step and turns right on a WASH tick, so the
//   kitchen route has corners.
import type { LevelDef, Pal, PyData } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

const DIRS = "NESW";

/** Road moves ("E3 S2") from move letters (F = one step, L / R = turn), starting in direction `start`. */
function movesOf(letters: string[], start: string): string {
  let d = DIRS.indexOf(start);
  const out: string[] = [];
  for (const m of letters) {
    if (m === "F") {
      const ch = DIRS[d];
      const last = out[out.length - 1];
      if (last && last[0] === ch) out[out.length - 1] = ch + (Number(last.slice(1)) + 1);
      else out.push(ch + "1");
    } else d = (d + (m === "R" ? 1 : 3)) % 4;
  }
  return out.join(" ");
}

const PAL: Pal[] = ["F", "L", "R", "rep", "ifelse", "fn"];

// ---------------------------------------------------------------- 1. Tutorial: the pancake stack

const STACK_OPS = ["stack.append(3)", "stack.append(5)", "stack.pop()", "stack.append(2)", "stack.append(4)", "stack.pop()", "stack.pop()"];
const TRACE_PRINT = 'print("".join([str(p) for p in stack]), stack[-1])';

// ---------------------------------------------------------------- 2. Practice: the undo log

const DO = 'def do(m):\n    if m == "F":\n        forward()\n    elif m == "L":\n        left()\n    else:\n        right()';

/** the final move stack after every "U" pops the last move */
function undo(log: string[]): string[] {
  const st: string[] = [];
  for (const m of log) {
    if (m === "U") st.pop();
    else st.push(m);
  }
  return st;
}
const UNDO_LOGS: Array<{ start: string; log: string }> = [
  { start: "E", log: "F F L U F R F F U F L F F" },
  { start: "S", log: "F R U U F F L F U F F R U R F F" },
  { start: "N", log: "F F F U R F F L U L F F R F U U F" },
];
const undoMap = (u: (typeof UNDO_LOGS)[number]): TrailSpec => {
  const log = u.log.split(" ");
  return { moves: movesOf(undo(log), u.start), vars: { log } };
};
const UNDO_RUN = (build: string, run = "moves") => `${DO}\n\nmoves = []\nfor m in log:\n${build}\nfor m in ${run}:\n    do(m)`;
const UNDO_BUILD = (take = "moves.pop()") => `    if m == "U":\n        ${take}\n    else:\n        moves.append(m)`;

// ---------------------------------------------------------------- 3. Twist: bracket recipes

const PAIRS: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
/** -1 when the recipe is balanced, else the index of the first bad closer (or the length, if openers are left over) */
function badAt(r: string): number {
  const st: string[] = [];
  for (let i = 0; i < r.length; i++) {
    const c = r[i];
    if ("([{".includes(c)) st.push(c);
    else if (c in PAIRS) {
      if (!st.length || st.pop() !== PAIRS[c]) return i;
    }
  }
  return st.length ? r.length : -1;
}
const RECIPE_SETS: Array<{ dir: string; recipes: string[] }> = [
  { dir: "E", recipes: ["([]{})", "(]", "{[()]}", "((", "[jam(egg)]", "{}"] },
  { dir: "S", recipes: ["(flour[egg]}", "{}[]()", "())", "[{milk}]", ")("] },
  { dir: "W", recipes: ["[[]]", "{(})", "(((sugar)))", "[", "{cream}", "(oil]"] },
];
const recipeMap = (s: (typeof RECIPE_SETS)[number]): TrailSpec => ({
  moves: `${s.dir}${s.recipes.filter((r) => badAt(r) < 0).length}`,
  vars: { recipes: s.recipes },
  out: s.recipes.map((r) => (badAt(r) < 0 ? "OK" : `ERROR at ${badAt(r)}`)),
});
const REPORT = '    if bad == -1:\n        print("OK")\n        forward()\n    else:\n        print("ERROR at", bad)';
const TWIST_SOLUTION =
  'pairs = {")": "(", "]": "[", "}": "{"}\nfor r in recipes:\n    stack = []\n    bad = -1\n    for i in range(len(r)):\n        c = r[i]\n        if c in "([{":\n            stack.append(c)\n        elif c in pairs:\n            if not stack or stack.pop() != pairs[c]:\n                bad = i\n                break\n    if bad == -1 and stack:\n        bad = len(r)\n' +
  REPORT;
// a depth counter instead of a stack: it never checks WHICH bracket closes
const TWIST_COUNTER =
  'for r in recipes:\n    depth = 0\n    bad = -1\n    for i in range(len(r)):\n        if r[i] in "([{":\n            depth += 1\n        elif r[i] in ")]}":\n            depth -= 1\n            if depth < 0:\n                bad = i\n                break\n    if bad == -1 and depth > 0:\n        bad = len(r)\n' +
  REPORT;
// forgets the openers still waiting on the stack at the end
const TWIST_LEFTOVER = TWIST_SOLUTION.replace("    if bad == -1 and stack:\n        bad = len(r)\n", "");
// quietly skips a closer that arrives when the stack is empty
const TWIST_SKIP_EMPTY = TWIST_SOLUTION.replace("if not stack or stack.pop() != pairs[c]:", "if stack and stack.pop() != pairs[c]:");

// ---------------------------------------------------------------- 4. Debug: the breakfast queue

function serveAll(events: string[]): string[] {
  const q: string[] = [];
  const out: string[] = [];
  for (const e of events) {
    if (e === "serve") out.push(q.length ? `served ${q.shift()}` : "no one waiting");
    else q.push(e);
  }
  return out;
}
const QUEUE_DAYS: Array<{ dir: string; events: string[] }> = [
  { dir: "E", events: ["Ann", "Ben", "serve", "Cy", "serve", "serve", "serve", "Dev", "serve"] },
  { dir: "N", events: ["serve", "Eli", "Fay", "Gus", "serve", "serve", "Hal", "serve", "serve", "serve"] },
  { dir: "W", events: ["Ivy", "Jo", "Kai", "serve", "Lu", "serve", "serve", "Max", "serve", "serve", "serve", "serve"] },
];
const queueMap = (d: (typeof QUEUE_DAYS)[number]): TrailSpec => {
  const out = serveAll(d.events);
  return { moves: `${d.dir}${out.filter((l) => l.startsWith("served")).length}`, vars: { events: d.events }, out };
};
const QUEUE = (take: string, guard: boolean) =>
  "from collections import deque\n\nline = deque()\nfor e in events:\n    if e == \"serve\":\n" +
  (guard
    ? `        if line:\n            name = line.${take}()\n            print("served", name)\n            forward()\n        else:\n            print("no one waiting")\n`
    : `        name = line.${take}()\n        print("served", name)\n        forward()\n`) +
  "    else:\n        line.append(e)";

// ---------------------------------------------------------------- 5. Boss: the kitchen

interface Shift {
  dir: string;
  plates: string[];
  orders: Array<[string, number]>;
}
/** the printed lines and Nano's moves for one shift */
function kitchen(s: Shift): { out: string[]; moves: string[] } {
  const incoming = s.orders.map((o) => [...o] as [string, number]);
  const waiting: Array<[string, number]> = [];
  const plates = [...s.plates];
  const dirty: string[] = [];
  const out: string[] = [];
  const moves: string[] = [];
  for (let tick = 0; incoming.length || waiting.length; tick++) {
    while (incoming.length && incoming[0][1] === tick) waiting.push(incoming.shift()!);
    if (!waiting.length) continue;
    if (!plates.length) {
      out.push("WASH");
      while (dirty.length) plates.push(dirty.pop()!);
      moves.push("R");
    } else {
      const [name, came] = waiting.shift()!;
      const plate = plates.pop()!;
      dirty.push(plate);
      out.push(`${name} ${tick - came} ${plate}`);
      moves.push("F");
    }
  }
  return { out, moves };
}
const SHIFTS: Shift[] = [
  { dir: "E", plates: ["white", "blue", "red"], orders: [["Ann", 0], ["Ben", 0], ["Cy", 1], ["Dev", 1], ["Eve", 4]] },
  { dir: "S", plates: ["green", "gold"], orders: [["Fay", 0], ["Gus", 2], ["Hal", 2], ["Ivy", 3], ["Jo", 5], ["Kim", 9]] },
  { dir: "N", plates: ["pink", "gray", "teal", "navy"], orders: [["Lu", 0], ["Max", 0], ["Ned", 0], ["Oli", 1], ["Pam", 1], ["Quin", 6]] },
];
const shiftMap = (s: Shift): TrailSpec => {
  const k = kitchen(s);
  return { moves: movesOf(k.moves, s.dir), vars: { plates: s.plates, orders: s.orders as unknown as PyData }, out: k.out };
};
const BOSS = (o: { lifo?: boolean; bottomPlate?: boolean; freeWash?: boolean; lateArrivals?: boolean } = {}) => {
  const arrive = "    while incoming and incoming[0][1] == tick:\n        waiting.append(incoming.popleft())\n";
  const serve =
    `        name, came = waiting.${o.lifo ? "pop" : "popleft"}()\n        plate = plates.pop(${o.bottomPlate ? "0" : ""})\n` +
    "        dirty.append(plate)\n        print(name, tick - came, plate)\n        forward()\n";
  const body = o.freeWash
    ? "    if waiting:\n        if not plates:\n            print(\"WASH\")\n            right()\n            while dirty:\n                plates.append(dirty.pop())\n" +
      serve.replace(/^ {8}/gm, "        ")
    : "    if waiting:\n        if not plates:\n            print(\"WASH\")\n            right()\n            while dirty:\n                plates.append(dirty.pop())\n        else:\n" +
      serve.replace(/^ {8}/gm, "            ");
  return (
    "from collections import deque\n\nincoming = deque(orders)\nwaiting = deque()\ndirty = []\ntick = 0\nwhile incoming or waiting:\n" +
    (o.lateArrivals ? body + arrive : arrive + body) +
    "    tick += 1"
  );
};

export const ISLAND_106: LevelDef[] = [
  {
    kind: "predict",
    title: "Pancake Tower",
    tag: "Tutorial",
    theme: "hall",
    mission:
      "Welcome to the Pancake Pantry! The cook keeps pancakes in a stack: append puts a pancake on top, and pop takes the top one off. Trace the program and fill in the empty rows. Each row shows the stack after one line, written as digits from the bottom up (35 means 3 at the bottom, 5 on top), and the pancake on top.",
    learn: "A stack is last in, first out: append (push) adds to the top and pop takes from the top, so pop always removes the newest item still on the stack.",
    view: "py2",
    program: `stack = []\n${STACK_OPS.join("\n")}`,
    reference: `stack = []\n${STACK_OPS.map((l) => `${l}\n${TRACE_PRINT}`).join("\n")}`,
    ask: "table",
    table: { cols: ["stack (bottom to top)", "top"], fill: [2, 3, 4, 5, 6] },
    heights: ["1111111"],
    objects: ["E.....F"],
    hints: [
      "Draw the stack on paper as a tower and change it one line at a time.",
      "append puts a new pancake on TOP. pop takes off whatever is on top right now, which is the newest pancake still there.",
      "After the first pop the 5 is gone, so the stack is 3 again. Keep going the same way: each pop removes the pancake that went on most recently.",
    ],
    ai: {
      title: "The undo stack",
      body:
        "Text editors, drawing apps and spreadsheets keep every change you make on a stack. Pressing Ctrl+Z pops the newest change and reverses it, so undo always goes backwards from your latest action.",
      question: "You type A, then B, then C, and press undo twice. What is left?",
      options: ["A", "C", "A and B"],
      answer: 0,
      why: "Undo pops the newest change first: C goes, then B. Only A, the oldest change, is still there.",
    },
  },
  {
    kind: "code",
    title: "Undo Trail",
    tag: "Practice",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["list", "algo"],
    mission:
      "Nano wrote down every move on the way to the pantry in the list log, but kept changing its mind: \"U\" means undo, which cancels the last move that is still kept. Build the list of moves that survive, using it as a stack, then run them with do(m) to reach the flag.",
    learn: "Undo is a stack: every move is pushed with append, and each undo pops the newest move still kept, even after several undos in a row.",
    ...trails(undoMap(UNDO_LOGS[0]), undoMap(UNDO_LOGS[1]), undoMap(UNDO_LOGS[2])),
    palette: PAL,
    par: 15,
    starter: `${DO}\n\nmoves = []\nfor m in log:\n    # "U": take the newest move off the stack\n    # anything else: push the move onto the stack\n    pass\nfor m in moves:\n    do(m)`,
    solution: UNDO_RUN(UNDO_BUILD()),
    mustFail: [
      `${DO}\n\nfor m in log:\n    if m != "U":\n        do(m)`,
      UNDO_RUN(UNDO_BUILD("moves.pop(0)")),
      UNDO_RUN(UNDO_BUILD(), "reversed(moves)"),
    ],
    hints: [
      "Don't move while you read the log. First build the list of moves that survive, then run them all at the end.",
      "For each m in log: if m is \"U\", pop the last move off moves; otherwise append m. Two U's in a row take off two moves.",
      "Inside the loop:  if m == \"U\":  moves.pop()  else:  moves.append(m).  The second loop runs  do(m)  for m in moves, from first to last.",
    ],
    ai: {
      title: "Not everything can be undone",
      body:
        "Undo only works inside the app that remembers your changes. Once a message has really been sent, it is on someone else's device, and they may have read it or taken a screenshot. The \"undo send\" button in many email apps works only because the app waits a few seconds before really sending.",
      question: "Why should you think before you post a photo online?",
      options: ["Undo can't pull back copies other people already saved or shared", "Photos can always be deleted from every device", "Posts disappear by themselves after a day"],
      answer: 0,
      why: "Deleting your post doesn't delete screenshots or copies on other devices. Online, some actions have no real undo.",
    },
  },
  {
    kind: "code",
    title: "Bracket Batter",
    tag: "Twist",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["dict", "string", "algo"],
    mission:
      "The pantry's recipe cards nest their steps in brackets, like ([]{}). For each recipe in recipes, print OK if every bracket closes with its own partner in the right order, and Nano carries the card one step forward. Otherwise print ERROR at i, where i is the index of the first closer that doesn't fit, or the length of the recipe if some brackets are never closed. Letters are ingredients: skip them.",
    learn: "To match brackets, push every opener on a stack; each closer must match the opener on top (a dictionary maps ) to ( and so on), and the stack must be empty at the end.",
    ...trails(recipeMap(RECIPE_SETS[0]), recipeMap(RECIPE_SETS[1]), recipeMap(RECIPE_SETS[2])),
    palette: PAL,
    par: 19,
    starter:
      'pairs = {")": "(", "]": "[", "}": "{"}\nfor r in recipes:\n    stack = []\n    bad = -1\n    # walk through r with an index i:\n    #   an opener goes on the stack\n    #   a closer must match the top of the stack, or bad = i\n    # brackets left on the stack at the end: bad = len(r)\n' +
      REPORT,
    solution: TWIST_SOLUTION,
    mustFail: [TWIST_COUNTER, TWIST_LEFTOVER, TWIST_SKIP_EMPTY],
    hints: [
      "Counting brackets is not enough: (] has one opener and one closer but is wrong. You need to remember WHICH opener is waiting.",
      "Push each opener. For a closer c, the top of the stack must be pairs[c]: pop it and compare. An empty stack means the closer has no partner.",
      "In the loop:  if c in \"([{\": stack.append(c)  elif c in pairs:  if not stack or stack.pop() != pairs[c]:  bad = i and break.  After the loop, if bad == -1 and stack: bad = len(r).",
    ],
    ai: {
      title: "The call stack",
      body:
        "Every running program has a call stack. When a function calls another one, a frame with its variables is pushed; when it returns, the frame is popped. Your code editor also uses a stack to show which bracket closes which.",
      question: "A function keeps calling itself and never stops. What happens in Python?",
      options: ["The call stack fills up and Python stops with a RecursionError", "It runs forever with no problem", "Python deletes the function"],
      answer: 0,
      why: "Each call pushes a frame. Python allows about 1000 frames by default, then raises RecursionError instead of letting the stack overflow.",
    },
  },
  {
    kind: "code",
    title: "Breakfast Line",
    tag: "Debug",
    theme: "hall",
    night: true,
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["module", "error", "list"],
    mission:
      "Guests join the breakfast line in events, and \"serve\" means the cook serves one guest: print served and the name, and Nano carries the plate one step. If nobody is waiting, print no one waiting. The program serves the wrong guests, and it crashes when the line is empty. Find both bugs.",
    learn: "A queue is first in, first out: append adds at the back and deque.popleft() takes from the front in O(1) time (list.pop(0) has to shift every item). Always check that a queue is not empty before you take from it.",
    ...trails(queueMap(QUEUE_DAYS[0]), queueMap(QUEUE_DAYS[1]), queueMap(QUEUE_DAYS[2])),
    palette: PAL,
    par: 12,
    starter: QUEUE("pop", false),
    solution: QUEUE("popleft", true),
    mustFail: [QUEUE("popleft", false), QUEUE("pop", true)],
    hints: [
      "Run it and look at the first serve on map 1: Ann joined first, so who should get breakfast first?",
      "pop() takes from the back of the deque, which is the newest guest. Then think about what pop does when the deque is empty.",
      "Use  name = line.popleft()  and wrap it:  if line:  serve the guest  else:  print(\"no one waiting\").",
    ],
    ai: {
      title: "Print queues",
      body:
        "A shared printer keeps a print queue: jobs are printed in the order they arrive, first in, first out. Busy web servers queue up requests in the same way so that nobody waits forever.",
      question: "What would happen if a busy printer printed the NEWEST job first?",
      options: ["The first job could wait forever while new jobs keep arriving", "Everything would print faster", "Nothing would change"],
      answer: 0,
      why: "Last in, first out lets new jobs push ahead again and again, so an old job may never get its turn. A queue is fair to the earliest arrival.",
    },
  },
  {
    kind: "code",
    title: "Kitchen Rush",
    tag: "Boss",
    theme: "hall",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["module", "tuple", "algo"],
    mission:
      "Boss! orders is a list of [name, arrival tick], in arrival order, and plates is a stack of clean plates (the last one is on top). Each tick, starting at 0: first every order arriving now joins the waiting queue. Then, if someone is waiting: with a clean plate, serve the front order on the top plate, print name, wait (tick minus arrival) and plate, and Nano steps forward; with no clean plates, print WASH, Nano turns right, and the whole tick is spent moving the dirty plates back, popping each one onto the clean stack. Run until every order is served.",
    learn: "Pick the structure by the order you need: a queue (deque) keeps people fair, first come first served, while a stack hands out the newest item first, like the top plate.",
    ...trails(shiftMap(SHIFTS[0]), shiftMap(SHIFTS[1]), shiftMap(SHIFTS[2])),
    palette: PAL,
    par: 21,
    starter:
      "from collections import deque\n\nincoming = deque(orders)\nwaiting = deque()\ndirty = []\ntick = 0\nwhile incoming or waiting:\n    # 1. move every order that arrives at this tick from incoming to waiting\n    # 2. if someone waits: no clean plates? WASH (turn right, move dirty back)\n    #    otherwise serve the front order on the top plate and step forward\n    tick += 1",
    solution: BOSS(),
    mustFail: [BOSS({ lifo: true }), BOSS({ bottomPlate: true }), BOSS({ freeWash: true }), BOSS({ lateArrivals: true })],
    hints: [
      "Two different orders matter here: guests are served first come, first served (a queue), but plates come off the top (a stack).",
      "Arrivals: while incoming and incoming[0][1] == tick: waiting.append(incoming.popleft()). Serving: name, came = waiting.popleft() and plate = plates.pop().",
      "If waiting and not plates: print(\"WASH\"), right(), and while dirty: plates.append(dirty.pop()). Else serve, dirty.append(plate), print(name, tick - came, plate) and forward(). End each tick with tick += 1.",
    ],
    ai: {
      title: "Who goes first?",
      body:
        "Busy online services, AI chat apps included, put requests in a queue when too many arrive at once. Some let paying users skip ahead, while hospitals use triage: the most urgent patient goes first, not the earliest.",
      question: "Should paying users be able to jump the queue for an AI service?",
      options: ["Yes, they help pay for the servers", "No, first come, first served is fairest", "Only for urgent things like school deadlines or health"],
      answer: -1,
      whyEach: [
        "A real argument: paid plans fund the computers. The risk is that free users, often students, wait much longer.",
        "A plain queue treats everyone the same, but it ignores that some requests matter more than others.",
        "Like hospital triage, this puts need first. The hard part is deciding fairly who counts as urgent.",
      ],
      why: "Every queue has a rule for who goes next, and that rule is a choice about fairness made by people, not by the computer.",
    },
  },
];
