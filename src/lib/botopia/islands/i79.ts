// Island 79 "Clockwork Caves" (G8, island 5 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: Review: functions, lists, strings and return in mixed puzzles, with a program-counter preview
// Strands: DBG, PRG, SYS. Theme: maze. Full brief: docs/botopia-islands.json ("79").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 79.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: double(x) returns x*2 and a loop appends double(i) for i in range(4). Predict the printed list.
//   2. Practice (py2, parsons): Shuffled lines of average(nums) with one paired distractor (range(len(nums)+1) vs range(len(nums))). 3 test lists.
//   3. Twist (py2, trace-table): program = ['F','F','L','F']; pc = 0; a while loop fetches program[pc], Nano executes it, pc += 1. Print 'pc command' each tick; Nano must reach the flag.
//   4. Debug (py2, fix-bug): find_heaviest() returns inside the loop on the first item, and a later line reads xs[len(xs)]. Fix both.
//   5. Boss (py2, mini-project): Nano's route is a string like 'FFRFFLF'. Write run(commands) that calls the robot functions, mines when needed and returns gears collected; 2 maps.
import type { LevelDef } from "../levels.ts";
import { trail, trails, type TrailSpec } from "./trail.ts";

/** main map + test maps from a list of specs */
const maps = (m: TrailSpec[]) => trails(m[0], ...m.slice(1));

// Adaptations (the engine has no drag-the-lines Parsons kind and no gear sensor):
// - Practice: the shuffled lines are the starter program. It still parses: the right loop line
//   (range(len(nums))) and its paired distractor (range(len(nums) + 1)) are both in it, each with a
//   body, so the child reorders the lines and deletes the distractor.
// - Twist: the trace table is the printed "pc command" lines, which the level checks on every map.
// - Boss: Nano can't sense gears, so the route marks every step that lands on a gear with "G"
//   (a forward step that also counts a gear). Rocks are found with rock_ahead() and dug with mine().

const DIRS = "NESW";

/** Road moves ("E2 N1") from Nano's commands: F / G = forward, L / R = turn. Nano starts facing east. */
function movesOf(cmds: string[]): string {
  let d = 1;
  const out: string[] = [];
  for (const c of cmds) {
    if (c === "F" || c === "G") {
      const ch = DIRS[d];
      const last = out[out.length - 1];
      if (last && last[0] === ch) out[out.length - 1] = ch + (Number(last.slice(1)) + 1);
      else out.push(ch + "1");
    } else d = (d + (c === "R" ? 1 : 3)) % 4;
  }
  return out.join(" ");
}

// ---------------------------------------------------------------- Practice: average of the scouts
const AVERAGE = "def average(nums):\n    total = 0\n    for i in range(len(nums)):\n        total += nums[i]\n    return total // len(nums)";
const WALK_AVG = "\n\nsteps = average(scouts)\nprint(steps)\nfor i in range(steps):\n    forward()";
const SCOUTS = [
  { scouts: [3, 5, 4], moves: "E4" },
  { scouts: [6, 2, 7, 5], moves: "S5" },
  { scouts: [2, 4, 3, 1, 5], moves: "E3" },
];

// ---------------------------------------------------------------- Twist: the program counter
const PROGRAMS = [
  ["F", "F", "L", "F"],
  ["F", "R", "F", "F", "L", "F", "F"],
  ["F", "F", "F", "L", "F", "F", "L", "F", "R", "F", "F"],
];
const CPU = (start: string, cond: string) =>
  `pc = ${start}\nwhile ${cond}:\n    cmd = program[pc]\n    print(pc, cmd)\n    if cmd == "F":\n        forward()\n    elif cmd == "L":\n        left()\n    else:\n        right()\n    pc += 1`;

// ---------------------------------------------------------------- Debug: the heaviest crate
const HEAVIEST = (ret: string, last: string) =>
  `def find_heaviest(xs):\n    best = xs[0]\n    for x in xs:\n        if x > best:\n            best = x\n${ret}return best\n\nheavy = find_heaviest(crates)\nlast = crates[${last}]\nprint(heavy, last)\nfor i in range(heavy):\n    forward()\nright()\nfor i in range(last):\n    forward()`;
const CRATES = [
  [2, 5, 3, 4],
  [3, 1, 6, 2],
  [4, 7, 1, 3],
];
const crateMap = (xs: number[]) => ({ moves: `E${Math.max(...xs)} S${xs[xs.length - 1]}`, vars: { crates: xs }, out: [`${Math.max(...xs)} ${xs[xs.length - 1]}`] });

// ---------------------------------------------------------------- Boss: the command interpreter
/** Road from a route string; "G" steps land on gears, `rocks` are road cells (forward steps) with a rock. */
function routeMap(route: string, rocks: number[]) {
  const marks: Record<number, string> = {};
  let step = 0;
  for (const c of route) {
    if (c === "F" || c === "G") step++;
    if (c === "G") marks[step] = "G";
  }
  for (const r of rocks) {
    if (marks[r]) throw new Error(`rock and gear on the same cell ${r}`);
    marks[r] = "R";
  }
  const gears = [...route].filter((c) => c === "G").length;
  return trail({ moves: movesOf([...route]), marks, vars: { route }, out: [String(gears)] });
}
const BOSS_A = routeMap("FGFRGFFLFGF", [5, 7]);
const BOSS_B = routeMap("GFFLFGFRFGGFLFF", [3, 7, 11]);
const RUN = (forwardPart: string, ret = "    return gears") =>
  `def run(commands):\n    gears = 0\n    for c in commands:\n        if c == "L":\n            left()\n        elif c == "R":\n            right()\n        else:\n${forwardPart}\n${ret}\n\nprint(run(route))`;
const GOOD_STEP = '            if rock_ahead():\n                mine()\n            forward()\n            if c == "G":\n                gears += 1';

export const ISLAND_79: LevelDef[] = [
  {
    kind: "predict",
    title: "The Doubling Echo",
    tag: "Tutorial",
    theme: "maze",
    mission:
      "Welcome to Clockwork Caves, where old tricks tick together like gears! Every call to double() echoes back twice as loud, and a loop collects the echoes in a list. Read the program and type exactly what it prints.",
    learn: "A function call inside a loop runs once per round. Its return value can go straight into append(), so the list grows one result at a time.",
    hints: [
      "range(4) gives i = 0, 1, 2, 3. Work out double(i) for each one.",
      "The list starts empty and grows: [0], then [0, 2], and so on. Python prints a list with commas and spaces.",
      "double(0) is 0 and double(3) is 6, so the list holds four numbers. Then the slice [1:3] takes the items at index 1 and 2, but not index 3.",
    ],
    ai: {
      title: "The brain of the computer",
      body:
        "Every program, even this one, ends up as tiny instructions run by the CPU (Central Processing Unit). A modern CPU runs billions of simple steps every second, like 'add these two numbers' or 'copy this value'. Big ideas are built from very small steps.",
      question: "What does a CPU actually do with a program?",
      options: [
        "Understands the whole program at once, like a person reading a story",
        "Runs it as a long list of tiny, simple instructions, one after another, very fast",
        "Stores it forever without running it",
      ],
      answer: 1,
      why: "A CPU is fast, not clever: it carries out very simple instructions one at a time, billions of times per second. That speed makes it look smart.",
    },
    view: "py2",
    program:
      "def double(x):\n    return x * 2\n\nechoes = []\nfor i in range(4):\n    echoes.append(double(i))\nprint(echoes)\nprint(echoes[1:3])",
    ask: "output",
    heights: ["11111"],
    objects: ["E...F"],
  },
  {
    kind: "code",
    title: "Scout Average",
    tag: "Practice",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["param", "list"],
    mission:
      "Some scouts measured how deep the tunnel goes, and each got a slightly different answer. Nano trusts the average. A rockfall jumbled the lines of average(), and one extra line sneaked in: there are two loop lines, and only one is right. Put the lines back in order, delete the wrong loop line, then walk the average.",
    learn: "The indexes of a list run from 0 to len(nums) - 1, so range(len(nums)) visits every item exactly once. Average = total // how many (the scouts' numbers always share out evenly here).",
    ...maps(
      SCOUTS.map((s) => ({ moves: s.moves, vars: { scouts: s.scouts }, out: [String(s.scouts.reduce((a, b) => a + b, 0) / s.scouts.length)] })),
    ),
    palette: ["F", "rep", "fn"],
    par: 9,
    starter:
      "def average(nums):\n    for i in range(len(nums)):\n        total = 0\n    return total // len(nums)\n    for i in range(len(nums) + 1):\n        total += nums[i]" +
      WALK_AVG,
    solution: AVERAGE + WALK_AVG,
    mustFail: [
      // the paired distractor: one index too many
      AVERAGE.replace("range(len(nums))", "range(len(nums) + 1)") + WALK_AVG,
      // total is reset in every round, so only the last scout counts
      "def average(nums):\n    for i in range(len(nums)):\n        total = 0\n        total += nums[i]\n    return total // len(nums)" + WALK_AVG,
    ],
    hints: [
      "Run the starter first and see what it prints. A total has to start at 0 once, before the loop, not in every round.",
      "Pick between the two loop lines: with 3 scouts the indexes are 0, 1 and 2. Which range gives exactly those? range(4) would ask for nums[3].",
      "Order: total = 0, then for i in range(len(nums)):, then total += nums[i] inside it, then return total // len(nums) after the loop. Delete the + 1 line.",
    ],
    ai: {
      title: "Tiny computers everywhere",
      body:
        "Not every computer has a screen. A washing machine has a tiny computer called a microcontroller that reads the water level and runs the wash program step by step. A modern car has dozens of them, often more than 50, for the brakes, the engine and the windows.",
      question: "Why does a washing machine use a small microcontroller instead of a laptop's powerful processor?",
      options: [
        "It runs one small program over and over, so a cheap chip that uses little power is enough",
        "Microcontrollers are much faster than laptop processors",
        "Laptop processors can't read sensors at all",
      ],
      answer: 0,
      why: "A microcontroller is a whole tiny computer on one cheap chip. It only needs to run one job, like a wash program, so a big, power-hungry laptop processor would be wasted.",
    },
  },
  {
    kind: "code",
    title: "The Clockwork Counter",
    tag: "Twist",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["list", "logic"],
    mission:
      "The caves have a clockwork brain! Nano's route is stored as a list of commands in program. Be the CPU: keep a program counter pc that starts at 0. On every tick, fetch program[pc], print pc and the command, do it (F, L or R), then move pc on by one. Stop when pc runs past the last command.",
    learn: "A CPU keeps a program counter: the place of the next instruction. Each tick it fetches that instruction, decodes it (which one is it?), executes it, then adds 1 to the counter.",
    ...maps(
      PROGRAMS.map((p) => ({ moves: movesOf(p), vars: { program: p }, out: p.map((c, i) => `${i} ${c}`) })),
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 11,
    solution: CPU("0", "pc < len(program)"),
    mustFail: [
      // the counter starts one too late, so the first command is skipped
      CPU("1", "pc < len(program)"),
      // one tick too many: program[len(program)] does not exist
      CPU("0", "pc <= len(program)"),
    ],
    hints: [
      "Start with pc = 0 and a while loop that keeps going while pc is a real index of program.",
      "Inside the loop: cmd = program[pc], then print(pc, cmd), then an if / elif / else that calls forward(), left() or right().",
      "while pc < len(program): fetch cmd = program[pc], print(pc, cmd), run it, and finish the round with pc += 1.",
    ],
    ai: {
      title: "Fetch, decode, execute",
      body:
        "Your loop is how a real CPU works. It fetches the instruction the program counter points at, decodes it to find out what kind it is, and executes it. Then the counter moves on and the cycle repeats, billions of times a second.",
      question: "In your loop, which part plays the DECODE step?",
      options: ["cmd = program[pc]", "the if / elif / else that checks which letter cmd is", "pc += 1"],
      answer: 1,
      why: "cmd = program[pc] is the fetch, the if / elif is the decode, calling forward() is the execute, and pc += 1 points the counter at the next instruction.",
    },
  },
  {
    kind: "code",
    title: "Crate Quarry Mix-up",
    tag: "Debug",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["param", "list"],
    mission:
      "Nano's route is hidden in the crates: walk as many steps as the HEAVIEST crate weighs, turn right, then walk as many steps as the LAST crate weighs. Someone's helper code has two bugs. Run it, read what goes wrong, and fix both.",
    learn: "A return inside a loop ends the whole function in the first round. The last item of a list is at index len(xs) - 1 (or simply xs[-1]), because counting starts at 0.",
    ...maps(CRATES.map(crateMap)),
    palette: ["F", "R", "rep", "if", "fn"],
    par: 14,
    starter: HEAVIEST("        ", "len(crates)"),
    solution: HEAVIEST("    ", "len(crates) - 1"),
    mustFail: [
      // only the return was fixed: the index is still one past the end
      HEAVIEST("    ", "len(crates)"),
      // only the index was fixed: the function still returns after the first crate
      HEAVIEST("        ", "len(crates) - 1"),
    ],
    hints: [
      "Run it and read the error message. Which line does it point to, and how many crates are in the list?",
      "4 crates have indexes 0, 1, 2 and 3, so crates[4] does not exist. After fixing that, print(heavy) shows the first crate, not the heaviest. Look at how far return is indented.",
      "Change the index to crates[len(crates) - 1], and move return best out of the loop so it lines up with the for.",
    ],
    ai: {
      title: "Bugs in tiny computers",
      body:
        "The computers inside cars run millions of lines of code, so they have bugs too. Car makers sometimes recall cars just to fix software, and many new cars can now get updates over the air, like a phone. Careful testing matters even more when the computer controls something that moves.",
      question: "Why should code that controls a car be tested more carefully than code for a simple game?",
      options: [
        "Car code is easier to write",
        "A bug in a car could put people in danger, not just lose a game",
        "Games never have bugs",
      ],
      answer: 1,
      why: "When software controls brakes or steering, a small bug can hurt people. That is why safety-critical code has extra testing rules and reviews.",
    },
  },
  {
    kind: "code",
    title: "The Clockwork Interpreter",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["string", "param", "logic"],
    mission:
      "Boss! Nano's route is one text, like \"FGFRGF\". F means step forward, L and R mean turn, and G means step forward onto a gear (count it!). Rocks block some tunnels. Write run(commands) that obeys every letter, digs away any rock that is ahead before each step, and returns how many gears it collected. Print run(route).",
    learn: "An interpreter reads instructions one at a time and does what each one says, just like a CPU and just like Python itself. A function can do work AND return an answer.",
    heights: BOSS_A.heights,
    objects: BOSS_A.objects,
    out: BOSS_A.out,
    vars: BOSS_A.vars,
    tests: [BOSS_B],
    palette: ["F", "L", "R", "M", "rep", "ifelse", "fn"],
    par: 15,
    solution: RUN(GOOD_STEP),
    mustFail: [
      // forgets the rocks: Nano bumps into the first one
      RUN('            forward()\n            if c == "G":\n                gears += 1'),
      // counts every step as a gear
      RUN("            if rock_ahead():\n                mine()\n            forward()\n            gears += 1"),
      // the too-early return from Crate Quarry: stops after the first letter
      RUN(GOOD_STEP, "        return gears"),
    ],
    hints: [
      "Start like this: def run(commands):, gears = 0, and for c in commands:. A for loop over a text gives you one letter at a time.",
      "L and R just turn. F and G both step forward, but check rock_ahead() first and mine() if it's True. Only a G adds 1 to gears.",
      "After the loop (lined up with the for, not inside it), return gears. Outside the function: print(run(route)).",
    ],
    ai: {
      title: "Chips built for AI",
      body:
        "A normal CPU runs instructions mostly one after another. AI models need huge numbers of small multiplications, so they run on chips like GPUs, and many phones have an NPU (Neural Processing Unit). These chips do thousands of simple sums at the same time.",
      question: "Why do AI models usually run on GPUs or NPUs instead of only on a normal CPU?",
      options: [
        "Those chips do many simple calculations at the same time",
        "Those chips understand English",
        "A normal CPU can't do multiplication",
      ],
      answer: 0,
      why: "AI is mostly lots of multiply-and-add steps that don't depend on each other, so a chip that does thousands at once is much faster. A CPU can multiply too, just not as many at the same time.",
    },
  },
];
