// Island 93 "Register Refinery" (G9, island 10 of 12: Python World 3: Structure, Search and Safety).
// Topic: A toy CPU: memory list, PC and ACC registers, and the fetch-decode-execute loop
// Strands: SYS, REP, ALG. Theme: city. Full brief: docs/botopia-islands.json ("93").
//   1. Tutorial (py2, trace-table): A working simulator runs ['LOAD 5','ADD 3','PRINT','HALT']. Print 'PC instruction ACC' each cycle, then the output.
//   2. Practice (py2, write-program): Using LOAD, ADD, SUB, STORE, PRINT and HALT, print 7 + 8 - 2 and store it at address 9; the memory dump is checked.
//   3. Twist (NEW_KIND:predict, predict-output): Output mode: the ACC keeps (acc + n) % 256. Predict the ACC after ADD 200, ADD 100.
//   4. Debug (py2, fix-bug): The PC is not increased after normal instructions (step-limit clue), and STORE writes to the wrong address. Fix both.
//   5. Boss (py2, mini-project): An OUT instruction sends 1 = forward, 2 = left to Nano. Write a straight-line program that walks Nano to the flag, then print the memory dump in hex.
//
// Notes on the build:
// - Every py2 level must also end with Nano on the flag. In the Tutorial and Practice, Nano is the CPU's
//   clock: one step per cycle, so Clock Street is exactly as long as the number of cycles the program runs.
// - Practice: each map gives its own numbers (a + b - c, stored at addr); map 1 is the brief's 7 + 8 - 2 at
//   address 9. So the child "assembles" the program with f-strings instead of typing one fixed list.
// - Boss: the program is assembled into bytes (opcode * 16 + argument) and stored in the same memory the CPU
//   reads, Von Neumann style, so the hex memory dump is the machine code itself.
import type { LevelDef } from "../levels.ts";
import { trail, trails } from "./trail.ts";

// ---------------------------------------------------------------- Tutorial: the trace
const TRACE = "    print(pc, ins, acc)";
const TUT = (trace: { early?: boolean; late?: boolean; ok?: boolean; note?: boolean }) =>
  [
    ...(trace.note ? ["# Add ONE trace line inside the loop: print(pc, ins, acc). Where does it belong?"] : []),
    "pc = 0",
    "acc = 0",
    "outbox = []",
    "running = True",
    "while running:",
    "    forward()",
    "    ins = prog[pc]",
    ...(trace.early ? [TRACE] : []),
    "    parts = ins.split()",
    "    op = parts[0]",
    '    if op == "LOAD":',
    "        acc = int(parts[1])",
    '    elif op == "ADD":',
    "        acc = acc + int(parts[1])",
    '    elif op == "PRINT":',
    "        outbox.append(acc)",
    '    elif op == "HALT":',
    "        running = False",
    ...(trace.ok ? [TRACE] : []),
    "    pc = pc + 1",
    ...(trace.late ? [TRACE] : []),
    'print("output", outbox)',
  ].join("\n");

// ---------------------------------------------------------------- Practice: write machine code
const PRACTICE_SIM = (program: string) =>
  [
    "mem = [0] * 10",
    program,
    "pc = 0",
    "acc = 0",
    "running = True",
    "while running:",
    "    forward()",
    "    parts = prog[pc].split()",
    "    op = parts[0]",
    '    if op == "LOAD":',
    "        acc = int(parts[1])",
    '    elif op == "ADD":',
    "        acc = acc + int(parts[1])",
    '    elif op == "SUB":',
    "        acc = acc - int(parts[1])",
    '    elif op == "STORE":',
    "        mem[int(parts[1])] = acc",
    '    elif op == "PRINT":',
    '        print("OUT", acc)',
    '    elif op == "HALT":',
    "        running = False",
    "    pc = pc + 1",
    "print(mem)",
  ].join("\n");
const ASSEMBLED = 'prog = [f"LOAD {a}", f"ADD {b}", f"SUB {c}", f"STORE {addr}", "PRINT", "HALT"]';

// ---------------------------------------------------------------- Debug: two simulator bugs
const DEBUG_SIM = (pcFixed: boolean, storeFixed: boolean) =>
  [
    "mem = [0] * 8",
    "pc = 0",
    "acc = 0",
    "running = True",
    "while running:",
    "    parts = prog[pc].split()",
    "    op = parts[0]",
    '    if op == "LOAD":',
    "        acc = int(parts[1])",
    '    elif op == "ADD":',
    "        acc = (acc + int(parts[1])) % 256",
    '    elif op == "STORE":',
    storeFixed ? "        mem[int(parts[1])] = acc" : "        mem[pc] = acc",
    '    elif op == "PRINT":',
    '        print("OUT", acc)',
    ...(pcFixed ? [] : ["        pc = pc + 1"]),
    '    elif op == "HALT":',
    "        running = False",
    ...(pcFixed ? ["    pc = pc + 1"] : []),
    "print(mem)",
    "while not at_flag():",
    "    forward()",
  ].join("\n");

// ---------------------------------------------------------------- Boss: bytes in memory, OUT drives Nano
const ROUTE = '"LOAD 1", "OUT", "OUT", "OUT", "LOAD 2", "OUT", "LOAD 1", "OUT", "OUT", "LOAD 2", "OUT", "LOAD 1", "OUT", "OUT"';
const BOSS = (o: { prog: string; out: boolean; dump: string }) =>
  [
    'CODES = {"HALT": 0, "LOAD": 1, "OUT": 2}',
    o.prog,
    "mem = []",
    "for ins in prog:",
    "    parts = ins.split()",
    "    arg = 0",
    "    if len(parts) > 1:",
    "        arg = int(parts[1])",
    "    mem.append(CODES[parts[0]] * 16 + arg)",
    "pc = 0",
    "acc = 0",
    "running = True",
    "while running:",
    "    byte = mem[pc]",
    "    op = byte // 16",
    "    arg = byte % 16",
    "    pc = pc + 1",
    "    if op == 0:",
    "        running = False",
    "    elif op == 1:",
    "        acc = arg",
    ...(o.out
      ? ["    elif op == 2:", "        if acc == 1:", "            forward()", "        elif acc == 2:", "            left()"]
      : ["    # add OUT (opcode 2) here: ACC 1 = forward, ACC 2 = left"]),
    o.dump,
  ].join("\n");
const HEX_DUMP = 'print(" ".join([f"{b:02X}" for b in mem]))';

export const ISLAND_93: LevelDef[] = [
  {
    kind: "code",
    title: "Clock Street Trace",
    tag: "Tutorial",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["algo", "string", "print"],
    mission:
      "Welcome to the Register Refinery! This simulator is a tiny CPU. Each cycle it FETCHES the instruction at prog[pc], DECODES it with split(), and EXECUTES it on the ACC register. Nano is the clock: one step per cycle. Add one trace line so every cycle prints the PC, the instruction and the ACC after it runs. The output list is printed at the end.",
    learn:
      "A CPU repeats one loop forever: fetch the instruction the PC points to, decode it, execute it, then move the PC on. A trace table of PC and ACC shows exactly what happens in each cycle.",
    ...trails(
      { moves: "E4", vars: { prog: ["LOAD 5", "ADD 3", "PRINT", "HALT"] }, out: ["0 LOAD 5 5", "1 ADD 3 8", "2 PRINT 8", "3 HALT 8", "output [8]"] },
      {
        moves: "S5",
        vars: { prog: ["LOAD 2", "ADD 4", "ADD 1", "PRINT", "HALT"] },
        out: ["0 LOAD 2 2", "1 ADD 4 6", "2 ADD 1 7", "3 PRINT 7", "4 HALT 7", "output [7]"],
      },
      {
        moves: "N5",
        vars: { prog: ["LOAD 9", "PRINT", "ADD 6", "PRINT", "HALT"] },
        out: ["0 LOAD 9 9", "1 PRINT 9", "2 ADD 6 15", "3 PRINT 15", "4 HALT 15", "output [9, 15]"],
      },
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 20,
    starter: TUT({ note: true }),
    solution: TUT({ ok: true }),
    mustFail: [TUT({ late: true }), TUT({ early: true })],
    hints: [
      "The trace line is a print of three things: the PC, the instruction text and the ACC. Where in the loop is the ACC already updated, but the PC not yet moved on?",
      "Put it after the whole if / elif chain (so the instruction has run) and before pc = pc + 1 (so the PC still points at this instruction).",
      "Add  print(pc, ins, acc)  indented 4 spaces, on the line just above  pc = pc + 1  (below  running = False).",
    ],
    ai: {
      title: "The stored-program idea",
      body:
        "In 1945 John von Neumann described a computer that keeps its program in the same memory as its data, then fetches and runs one instruction at a time. Almost every computer since, from phones to the servers that run AI chatbots, still follows this design.",
      question: "In a von Neumann computer, where does the program live while it runs?",
      options: ["In the same memory as the data", "Only on the screen", "Inside the keyboard"],
      answer: 0,
      why: "Program and data share one memory. That is why you can load a new app without rewiring anything: the program is just more numbers in memory.",
    },
  },
  {
    kind: "code",
    title: "Assembly Line",
    tag: "Practice",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["list", "string", "algo"],
    mission:
      "Now you write the machine code! Each map gives you numbers a, b, c and an address addr. Build prog, a list of instruction texts using LOAD, ADD, SUB, STORE, PRINT and HALT, that works out a + b - c, stores it at address addr, prints it and halts. On map 1 that is 7 + 8 - 2 stored at address 9. The memory dump at the end is checked, and Clock Street is exactly 6 cycles long.",
    learn:
      "Machine code is a list of tiny steps: LOAD a value into the ACC, change it with ADD and SUB, STORE it in memory, and HALT. Building the instruction texts from data (like an assembler does) makes one program work for every map.",
    ...trails(
      { moves: "E6", vars: { a: 7, b: 8, c: 2, addr: 9 }, out: ["OUT 13", "[0, 0, 0, 0, 0, 0, 0, 0, 0, 13]"] },
      { moves: "S6", vars: { a: 20, b: 5, c: 9, addr: 3 }, out: ["OUT 16", "[0, 0, 0, 16, 0, 0, 0, 0, 0, 0]"] },
      { moves: "W6", vars: { a: 4, b: 30, c: 14, addr: 6 }, out: ["OUT 20", "[0, 0, 0, 0, 0, 0, 20, 0, 0, 0]"] },
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 23,
    starter: PRACTICE_SIM('prog = ["HALT"]  # write your machine code here, one text per instruction'),
    solution: PRACTICE_SIM(ASSEMBLED),
    mustFail: [
      PRACTICE_SIM('prog = ["LOAD 7", "ADD 8", "SUB 2", "STORE 9", "PRINT", "HALT"]'),
      PRACTICE_SIM('prog = [f"LOAD {a}", f"ADD {b}", f"SUB {c}", "PRINT", "HALT"]'),
      PRACTICE_SIM('prog = [f"LOAD {a}", f"ADD {b}", f"SUB {c}", f"STORE {addr}", "PRINT"]'),
    ],
    hints: [
      "Think like the CPU: first get a into the ACC, then change it, then save it, then show it, then stop. That is 6 instructions, one per step of Clock Street.",
      'Typing "LOAD 7" only works on map 1. Use an f-string like f"LOAD {a}" so each number comes from the map. Which instruction needs addr?',
      'prog = [f"LOAD {a}", f"ADD {b}", f"SUB {c}", f"STORE {addr}", "PRINT", "HALT"]',
    ],
    ai: {
      title: "Clock speed",
      body:
        "A CPU's clock ticks billions of times per second: 1 GHz is one billion ticks a second, and many laptops run at 3 to 5 GHz. The first microprocessor, the Intel 4004 from 1971, ticked at under 1 MHz. Modern CPUs can even finish several instructions in one tick.",
      question: "About how many times per second does a 3 GHz clock tick?",
      options: ["3 thousand", "3 million", "3 billion"],
      answer: 2,
      why: "Giga means billion, so 3 GHz is about 3,000,000,000 ticks per second. Your Clock Street had 6 ticks; a real CPU does that in about two billionths of a second.",
    },
  },
  {
    kind: "predict",
    title: "Odometer Overflow",
    tag: "Twist",
    theme: "city",
    mission:
      "This refinery's ACC is an 8-bit register: it can only hold 0 to 255, so every ADD keeps (acc + n) % 256. Read the machine code and predict what PRINT shows. Then run it and check!",
    learn:
      "A register has a fixed number of bits. 8 bits hold 0 to 255, so going past 255 wraps around to 0 and keeps counting, like a car's odometer rolling over.",
    view: "text",
    lang: "asm",
    program: "; the ACC is 8 bits: ADD keeps (acc + n) % 256\nLOAD 0\nADD 200\nADD 100\nPRINT\nHALT",
    reference: "acc = 0\nfor n in [200, 100]:\n    acc = (acc + n) % 256\nprint(acc)",
    ask: "output",
    question: "What number does PRINT show?",
    ...trail({ moves: "E2" }),
    hints: [
      "After ADD 200 the ACC is 200, which still fits in 8 bits. What happens on the next ADD?",
      "200 + 100 is 300, but the biggest 8-bit number is 255. The ACC keeps only the remainder after dividing by 256.",
      "To work out 300 % 256, take 256 away from 300 once. What is left is the ACC.",
    ],
    ai: {
      title: "From 8-bit to 64-bit CPUs",
      body:
        "Arcade games like Pac-Man (1980) ran on 8-bit CPUs such as the Zilog Z80. Pac-Man kept the level number in one byte, and on level 256 it wrapped past 255 and scrambled half the screen, so the level can't be finished. Today's laptop and phone CPUs have 64-bit registers, which count past 18 quintillion before they wrap.",
      question: "What is the biggest number one 8-bit byte can hold?",
      options: ["100", "255", "256", "1000"],
      answer: 1,
      why: "8 bits give 2^8 = 256 different values, from 0 to 255. One more wraps back to 0, which is exactly the bug Pac-Man players hit.",
    },
  },
  {
    kind: "code",
    title: "Stuck Program Counter",
    tag: "Debug",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["algo", "logic", "list"],
    mission:
      "This CPU simulator should run prog, print the memory dump, and then send Nano to the flag. But it never finishes: Nano hits the step limit without moving! There are two bugs: the PC only moves on after some instructions, and STORE saves the ACC at the wrong address. Fix both.",
    learn:
      "After EVERY instruction the PC must move to the next one, or the CPU runs the same instruction forever. STORE n means 'put the ACC in memory cell n': the address comes from the instruction, not from the PC.",
    ...trails(
      { moves: "E3", vars: { prog: ["LOAD 250", "ADD 10", "STORE 3", "PRINT", "HALT"] }, out: ["OUT 4", "[0, 0, 0, 4, 0, 0, 0, 0]"] },
      { moves: "S4", vars: { prog: ["LOAD 7", "STORE 5", "ADD 1", "STORE 6", "PRINT", "HALT"] }, out: ["OUT 8", "[0, 0, 0, 0, 0, 7, 8, 0]"] },
      { moves: "N2", vars: { prog: ["LOAD 100", "ADD 100", "ADD 100", "STORE 0", "PRINT", "HALT"] }, out: ["OUT 44", "[44, 0, 0, 0, 0, 0, 0, 0]"] },
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 21,
    starter: DEBUG_SIM(false, false),
    solution: DEBUG_SIM(true, true),
    mustFail: [DEBUG_SIM(true, false), DEBUG_SIM(false, true)],
    hints: [
      "A step-limit stop with no movement means the while loop never ends. Add print(pc, prog[pc]) as the loop's first line and watch: does the PC ever change after a LOAD?",
      "pc = pc + 1 is indented under the PRINT branch, so only PRINT moves the PC. And in STORE, mem[pc] uses the PC as the address instead of the number after STORE.",
      "Move pc = pc + 1 out of the PRINT branch so it sits at 4 spaces, after the whole if / elif chain. Change the STORE line to  mem[int(parts[1])] = acc.",
    ],
    ai: {
      title: "The von Neumann bottleneck",
      body:
        "Because instructions and data share one memory, a CPU must fetch both through the same path, and memory is much slower than the CPU. This 'von Neumann bottleneck' is why CPUs have caches: small, very fast memories that keep recently used values close by.",
      question: "What does a CPU cache do?",
      options: [
        "Keeps recently used instructions and data close, so the CPU waits less for memory",
        "Makes the clock tick faster",
        "Deletes old programs to save space",
      ],
      answer: 0,
      why: "Programs reuse the same instructions and data again and again, like your loop did. A cache serves those quickly instead of going all the way to main memory each time.",
    },
  },
  {
    kind: "code",
    title: "Register Refinery Run",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "algo", "string"],
    mission:
      "Boss time! This CPU stores its program as bytes in memory: each byte is opcode * 16 + argument (HALT = 0, LOAD = 1, OUT = 2), so LOAD 2 becomes 0x12. Three jobs: (1) add OUT to the CPU: if the ACC is 1, Nano goes forward; if it is 2, Nano turns left. (2) Write a straight-line prog that drives Nano along the refinery road to the flag. (3) Print the memory dump in hex, two digits per byte, separated by spaces.",
    learn:
      "In a von Neumann machine the program is just numbers in memory: fetch a byte, decode it into an opcode and an argument, execute. A hex dump shows each byte as two hex digits, so 0x12 reads straight off as 'opcode 1, argument 2'.",
    ...trail({ moves: "E3 N2 W2", out: ["11 20 20 20 12 20 11 20 20 12 20 11 20 20 00"] }),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 27,
    starter: BOSS({ prog: 'prog = ["HALT"]  # write the route here', out: false, dump: "print(mem)  # print this in hex instead" }),
    solution: BOSS({ prog: `prog = [${ROUTE}, "HALT"]`, out: true, dump: HEX_DUMP }),
    mustFail: [
      BOSS({ prog: `prog = [${ROUTE}, "HALT"]`, out: true, dump: "print(mem)" }),
      BOSS({ prog: `prog = [${ROUTE}, "HALT"]`, out: true, dump: 'print(" ".join([f"{b:X}" for b in mem]))' }),
      BOSS({ prog: `prog = [${ROUTE}]`, out: true, dump: HEX_DUMP }),
      BOSS({ prog: 'prog = ["LOAD 1", "OUT", "OUT", "OUT", "LOAD 2", "OUT", "OUT", "OUT", "LOAD 2", "OUT", "OUT", "OUT", "HALT"]', out: true, dump: HEX_DUMP }),
    ],
    hints: [
      "Walk the road in your head: 3 steps east, turn left, 2 steps, turn left, 2 steps. OUT sends whatever is in the ACC, so LOAD 1 before steps and LOAD 2 before a turn, and remember to LOAD 1 again after turning.",
      'Add  elif op == 2:  with an inner if: ACC 1 calls forward(), ACC 2 calls left(). End prog with "HALT" or the PC runs off the end of memory. For the dump, f"{b:02X}" turns 18 into "12" and 0 into "00".',
      'prog = ["LOAD 1", "OUT", "OUT", "OUT", "LOAD 2", "OUT", "LOAD 1", "OUT", "OUT", "LOAD 2", "OUT", "LOAD 1", "OUT", "OUT", "HALT"]  and the last line  print(" ".join([f"{b:02X}" for b in mem]))',
    ],
    ai: {
      title: "Cores, and why AI loves GPUs",
      body:
        "Around 2005 clock speeds stopped climbing, because faster clocks made chips too hot. Chip makers added more cores instead: several CPUs on one chip. Graphics chips (GPUs) take this further with thousands of simple cores, which is why AI models are trained on them.",
      question: "Why are AI models usually trained on GPUs instead of one fast CPU core?",
      options: [
        "GPUs have thousands of cores that do many multiplications at the same time",
        "A GPU's single clock is always much faster",
        "GPUs understand language better",
      ],
      answer: 0,
      why: "Training a neural network is mostly huge numbers of independent multiplications. Thousands of cores working in parallel finish them far sooner than one core, even a fast one.",
    },
  },
];
