// Island 112 "Opcode Quarry" (G11, island 10 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Assembly language with branches: loops at machine level and addressing modes
// Strands: SYS, REP, ALG. Theme: mine. Full brief: docs/botopia-islands.json ("112").
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode, text view (assembly) with a py2 simulator reference: a 7-instruction countdown. Fill PC and ACC each cycle.
//   2. Practice (py2, write-program): Write a countdown from 5 to 0 with BRZ and BRA for the given run(program) simulator; OUT each value.
//   3. Twist (py2, refactor-to-par): Multiply by repeated addition under a 40-cycle par (parRequired).
//   4. Debug (py2, fix-bug): The loop branches to the wrong address (cycle-limit clue) and forgets to STA the decremented counter.
//   5. Boss (py2, mini-project): Add immediate (#5), direct (5) and indirect (@5) operands to the simulator; run a program whose OUT codes (1 forward, 2 left, 3 right, 4 mine) drive Nano out of the quarry.
//
// How the machine works on this island (a Little-Man-style computer written in py2):
//   - memory is a Python list: a text like "LDA 7" is an instruction, a plain number is a data cell (DAT)
//   - the list index is the address; pc = address of the next instruction, acc = the accumulator
//   - INP OUT LDA STA ADD SUB BRZ BRA HLT; the map variable `power` is how many cycles the battery gives
// Adaptations (the engine judges py2 levels by lines and printed output, not by machine cycles):
//   - Twist: the 40-cycle budget is the map's `power` variable, which the given simulator obeys (a slow
//     program prints OUT OF POWER and the cart never rolls), and parRequired adds a line budget, so the
//     level teaches both halves of a real chip's limits: time (cycles) and space (memory lines).
//   - Each py2 map gives its input through an `inbox` list read by INP, so every map needs a real loop.
import type { LevelDef } from "../levels.ts";

/** The fetch-decode-execute loop of the Practice / Twist / Debug simulator.
 *  step: OUT also moves Nano one tile forward (Practice); otherwise OUT only prints. */
const SIM = (step: boolean) => `def run(mem, inbox):
    pc = 0
    acc = 0
    cycles = 0
    while cycles < power:
        parts = mem[pc].split()
        op = parts[0]
        arg = 0
        if len(parts) > 1:
            arg = int(parts[1])
        pc += 1
        cycles += 1
        if op == "INP":
            acc = inbox.pop(0)
        elif op == "OUT":
            print(acc)${step ? "\n            forward()" : ""}
        elif op == "LDA":
            acc = mem[arg]
        elif op == "STA":
            mem[arg] = acc
        elif op == "ADD":
            acc += mem[arg]
        elif op == "SUB":
            acc -= mem[arg]
        elif op == "BRZ":
            if acc == 0:
                pc = arg
        elif op == "BRA":
            pc = arg
        elif op == "HLT":
            return True
    print("OUT OF POWER")
    return False`;

/** A program list, one cell per line with its address as a comment. */
const prog = (cells: Array<[string | number, string]>) =>
  "program = [\n" +
  cells
    .map(([c, note], i) => {
      const cell = typeof c === "number" ? `${c},` : `"${c}",`;
      return `    ${cell.padEnd(10)}# ${String(i).padStart(2)}  ${note}`;
    })
    .join("\n") +
  "\n]";

// ---------------------------------------------------------------- Practice: countdown

const COUNTDOWN: Array<[string | number, string]> = [
  ["INP", "ACC = the start number"],
  ["OUT", "loop: show ACC (Nano steps)"],
  ["BRZ 5", "ACC is 0? jump to the end"],
  ["SUB 6", "ACC = ACC - 1"],
  ["BRA 1", "back to the loop"],
  ["HLT", "stop"],
  [1, "data: the number 1"],
];
const PRACTICE = (cells: Array<[string | number, string]>) => `${SIM(true)}\n\n\n${prog(cells)}\nrun(program, inbox)`;

// ---------------------------------------------------------------- Twist: multiply under a cycle budget

const CART = (cells: Array<[string | number, string]>) =>
  `${SIM(false)}\n\n\n${prog(cells)}\nif run(program, inbox):\n    while not at_flag():\n        forward()`;
const MUL_SLOW: Array<[string | number, string]> = [
  ["INP", "ACC = a"],
  ["STA 16", "save a"],
  ["INP", "ACC = b"],
  ["STA 17", "count = b"],
  ["LDA 17", "loop: ACC = count"],
  ["BRZ 13", "count is 0? finished"],
  ["LDA 18", "ACC = total"],
  ["ADD 16", "total + a"],
  ["STA 18", "save total"],
  ["LDA 17", "ACC = count"],
  ["SUB 19", "count - 1"],
  ["STA 17", "save count"],
  ["BRA 4", "back to the test"],
  ["LDA 18", "ACC = total"],
  ["OUT", "show the answer"],
  ["HLT", "stop"],
  [0, "a"],
  [0, "count"],
  [0, "total"],
  [1, "the number 1"],
];
const MUL_FAST: Array<[string | number, string]> = [
  ["INP", "ACC = a"],
  ["STA 15", "save a"],
  ["INP", "ACC = b"],
  ["STA 16", "count = b"],
  ["LDA 17", "loop: ACC = total"],
  ["ADD 15", "total + a"],
  ["STA 17", "save total"],
  ["LDA 16", "ACC = count"],
  ["SUB 18", "count - 1"],
  ["STA 16", "save count"],
  ["BRZ 12", "count is 0? finished"],
  ["BRA 4", "back to the loop"],
  ["LDA 17", "ACC = total"],
  ["OUT", "show the answer"],
  ["HLT", "stop"],
  [0, "a"],
  [0, "count"],
  [0, "total"],
  [1, "the number 1"],
];
// fast enough (8b + 7 cycles) but one wasted instruction: the backpack (line budget) stops it
const MUL_PADDED: Array<[string | number, string]> = [
  ["INP", "ACC = a"],
  ["STA 16", "save a"],
  ["INP", "ACC = b"],
  ["STA 17", "count = b"],
  ["LDA 17", "ACC = count (already there!)"],
  ["LDA 18", "loop: ACC = total"],
  ["ADD 16", "total + a"],
  ["STA 18", "save total"],
  ["LDA 17", "ACC = count"],
  ["SUB 19", "count - 1"],
  ["STA 17", "save count"],
  ["BRZ 13", "count is 0? finished"],
  ["BRA 5", "back to the loop"],
  ["LDA 18", "ACC = total"],
  ["OUT", "show the answer"],
  ["HLT", "stop"],
  [0, "a"],
  [0, "count"],
  [0, "total"],
  [1, "the number 1"],
];

// ---------------------------------------------------------------- Debug: running total of a countdown

/** The tally program. sta: where the new count is saved (null = never saved); back: the loop's branch target. */
const TALLY = (sta: number | null, back: number) => {
  const cells: Array<[string | number, string]> = [
    ["BRA 5", "jump over the data"],
    ["HLT", "the exit"],
    [0, "count"],
    [0, "total"],
    [1, "the number 1"],
    ["INP", "ACC = n"],
    ["STA 2", "count = n"],
    ["LDA 2", "loop test: ACC = count"],
    ["BRZ 1", "count is 0? go to the exit"],
    ["LDA 3", "ACC = total"],
    ["ADD 2", "total + count"],
    ["STA 3", "save total"],
    ["OUT", "show the total"],
    ["LDA 2", "ACC = count"],
    ["SUB 4", "count - 1"],
  ];
  if (sta !== null) cells.push([`STA ${sta}`, "save count"]);
  cells.push([`BRA ${back}`, "back to the loop test"]);
  return CART(cells);
};

// ---------------------------------------------------------------- Boss: addressing modes + OUT codes

const OPERAND_OK = `def operand(mem, arg):
    if arg[0] == "#":
        return int(arg[1:])
    if arg[0] == "@":
        return mem[mem[int(arg[1:])]]
    return mem[int(arg)]`;
const MOVE_OK = `def move(code):
    print(code)
    if code == 1:
        forward()
    elif code == 2:
        left()
    elif code == 3:
        right()
    elif code == 4:
        mine()`;
const BOSS_RUN = `def run(mem):
    pc = 0
    acc = 0
    cycles = 0
    while cycles < power:
        parts = mem[pc].split()
        op = parts[0]
        pc += 1
        cycles += 1
        if op == "OUT":
            move(acc)
        elif op == "LDA":
            acc = operand(mem, parts[1])
        elif op == "STA":
            mem[int(parts[1])] = acc
        elif op == "ADD":
            acc += operand(mem, parts[1])
        elif op == "SUB":
            acc -= operand(mem, parts[1])
        elif op == "BRZ":
            if acc == 0:
                pc = int(parts[1])
        elif op == "BRA":
            pc = int(parts[1])
        elif op == "HLT":
            return
    print("OUT OF POWER")`;
const BOSS = (operand: string, move: string) => `${operand}\n\n\n${move}\n\n\n${BOSS_RUN}\n\n\nrun(rom)`;

// rom 1: walk a table of move codes with a pointer (indirect @8, immediate #1, direct 8)
const ROM_TABLE = (codes: number[]) => ["LDA @8", "BRZ 7", "OUT", "LDA 8", "ADD #1", "STA 8", "BRA 0", "HLT", 9, ...codes, 0];
// rom 2: a run-length route: pairs [times, code], ended by 0 times
const ROM_RUNS = (pairs: number[]) => [
  "LDA @18", "BRZ 17", "STA 19", "LDA 18", "ADD #1", "STA 20", "LDA @20", "OUT", "LDA 19", "SUB #1",
  "STA 19", "BRZ 13", "BRA 6", "LDA 18", "ADD #2", "STA 18", "BRA 0", "HLT", 21, 0, 0, ...pairs, 0,
];
// rom 3: a counted loop (steps read with direct addressing), then fixed moves with immediates
const ROM_LOOP = (steps: number) => [
  "LDA 22", "STA 23", "LDA #1", "OUT", "LDA 23", "SUB #1", "STA 23", "BRZ 9", "BRA 2",
  "LDA #3", "OUT", "LDA #1", "OUT", "LDA #4", "OUT", "LDA #1", "OUT", "LDA #2", "OUT", "LDA #1", "OUT", "HLT", steps, 0,
];

export const ISLAND_112: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial
  {
    kind: "predict",
    title: "Countdown Trace",
    tag: "Tutorial",
    theme: "mine",
    mission:
      "Welcome to Opcode Quarry! The quarry's tiny chip runs assembly: one simple instruction per address. Trace this countdown. Each row shows PC, the address of the instruction that just ran, and ACC, the accumulator after it ran. Fill in the empty rows.",
    learn: "A CPU has no while loop: a loop is just a branch. BRA always jumps back; BRZ jumps only when ACC is 0, and that is how the loop ends.",
    hints: [
      "Rows 0 to 4 show the first lap. After BRA 1 the next instruction to run is at address 1, not address 5.",
      "Only LDA and SUB change ACC. OUT, BRZ and BRA leave ACC as it is, so copy it down from the row above.",
      "Each lap is the rows for addresses 1, 2, 3, 4, and SUB takes 1 off ACC per lap. When SUB makes ACC 0, BRZ jumps: after the row 3 0 comes 5 0.",
    ],
    ai: {
      title: "Interpreters run a loop like yours",
      body:
        "When you run a .py file, Python first compiles it into bytecode, simple instructions for a virtual machine. Then an interpreter loop fetches, decodes and executes them one by one, exactly like the trace you are filling in.",
      question: "What does standard Python (CPython) do with your program before it runs?",
      options: [
        "Nothing: the CPU reads Python text directly",
        "It compiles it to bytecode, which its interpreter loop then executes",
        "It sends it to the internet to be run",
      ],
      answer: 1,
      why: "CPUs only understand machine instructions. CPython compiles source to bytecode, and its interpreter (a big fetch-decode-execute loop written in C) runs that bytecode.",
    },
    view: "text",
    lang: "asm",
    program:
      "0  LDA 7    ; ACC = mem[7]\n1  OUT      ; show ACC\n2  SUB 8    ; ACC = ACC - mem[8]\n3  BRZ 5    ; if ACC is 0, jump to 5\n4  BRA 1    ; jump back to 1\n5  OUT      ; show the 0\n6  HLT      ; stop\n7  DAT 3\n8  DAT 1",
    reference:
      'mem = ["LDA 7", "OUT", "SUB 8", "BRZ 5", "BRA 1", "OUT", "HLT", 3, 1]\npc = 0\nacc = 0\nwhile True:\n    parts = mem[pc].split()\n    op = parts[0]\n    here = pc\n    pc = pc + 1\n    if op == "LDA":\n        acc = mem[int(parts[1])]\n    elif op == "SUB":\n        acc = acc - mem[int(parts[1])]\n    elif op == "BRZ" and acc == 0:\n        pc = int(parts[1])\n    elif op == "BRA":\n        pc = int(parts[1])\n    print(here, acc)\n    if op == "HLT":\n        break',
    ask: "table",
    table: { cols: ["PC", "ACC"], fill: [5, 6, 7, 8, 11, 12] },
    heights: ["3333", "1111", "3333"],
    objects: ["....", "E..F", "...."],
  },

  // ------------------------------------------------------------ 2. Practice
  {
    kind: "code",
    title: "Lantern Countdown",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["list", "string", "algo"],
    mission:
      "The mine lift needs a countdown. run(program, inbox) is a working chip simulator: every OUT shows ACC and Nano steps one tile. Fill the program list so it reads the start number with INP, then OUTs it, counting down to 0 (5 4 3 2 1 0 on this map). Use BRZ to stop and BRA to loop. A plain number in the list is a data cell.",
    learn: "A counting loop in assembly: OUT, test with BRZ, change ACC, then BRA back. Where you put the test decides whether 0 is shown.",
    heights: ["2222222.", "1111111.", "2222222."],
    objects: ["........", "E.....F.", "........"],
    vars: { inbox: [5], power: 60 },
    out: ["5", "4", "3", "2", "1", "0"],
    tests: [
      { heights: ["3333..", "11111.", "......"], objects: ["......", "E...F.", "......"], vars: { inbox: [3], power: 60 }, out: ["3", "2", "1", "0"] },
      {
        heights: ["..........", "111111111.", "2.2.2.2.2."],
        objects: ["..........", "E.......F.", ".........."],
        vars: { inbox: [7], power: 60 },
        out: ["7", "6", "5", "4", "3", "2", "1", "0"],
      },
    ],
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 44,
    starter: `${SIM(true)}\n\n\nprogram = [\n    # write your countdown here, one cell per line\n    "HLT",\n]\nrun(program, inbox)`,
    solution: PRACTICE(COUNTDOWN),
    mustFail: [
      // tests before it shows: 0 is never shown and Nano stops one tile short
      PRACTICE([
        ["INP", "ACC = the start number"],
        ["BRZ 5", "loop: ACC is 0? jump to the end"],
        ["OUT", "show ACC (Nano steps)"],
        ["SUB 6", "ACC = ACC - 1"],
        ["BRA 1", "back to the loop"],
        ["HLT", "stop"],
        [1, "data: the number 1"],
      ]),
      // no BRZ: the loop never ends and Nano walks off the track
      PRACTICE([
        ["INP", "ACC = the start number"],
        ["OUT", "loop: show ACC (Nano steps)"],
        ["SUB 4", "ACC = ACC - 1"],
        ["BRA 1", "back to the loop"],
        [1, "data: the number 1"],
      ]),
    ],
    hints: [
      "Plan it in words first: read the number, then loop: show it, stop if it is 0, take 1 away, go back. Each instruction is one text in the list, and its index is its address.",
      "You need a data cell holding 1 for SUB to use: put the plain number 1 at the end of the list and SUB its address. BRZ needs the address of your HLT.",
      'One answer, by address: 0 "INP", 1 "OUT", 2 "BRZ 5", 3 "SUB 6", 4 "BRA 1", 5 "HLT", 6 the number 1.',
    ],
    ai: {
      title: "Compilers make the jumps",
      body:
        "When a compiler translates a while loop from C or Rust into machine code, it turns it into a test and a conditional jump, plus an unconditional jump back to the top. Python does the same in its bytecode. Every loop you have ever written became branches like BRZ and BRA.",
      question: "Which machine idea does a compiler use to build a while loop?",
      options: ["A special LOOP chip", "Conditional and unconditional branches (jumps)", "Copying the body a million times"],
      answer: 1,
      why: "Real CPUs loop with jumps: a conditional branch to leave (or stay in) the loop and a branch back. Some CPUs also have helper instructions, but they are branches in disguise.",
    },
  },

  // ------------------------------------------------------------ 3. Twist
  {
    kind: "code",
    title: "Crusher Budget",
    tag: "Twist",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["list", "algo", "logic"],
    parRequired: true,
    mission:
      "The ore crusher multiplies a × b by repeated addition. This program works, but its battery gives only power = 40 cycles, and on 7 × 4 it runs out. Make the loop faster: it may use at most 40 cycles AND the whole file must fit in Nano's backpack of 57 lines. Don't change run(); refactor the program list.",
    learn: "Every instruction in a loop costs a cycle every lap. Moving the test to the bottom, where ACC already holds the new count, saves a reload each lap: compilers call this loop inversion.",
    heights: ["3333333", "1111111", "3333333"],
    objects: [".......", "E.....F", "......."],
    vars: { inbox: [7, 4], power: 40 },
    out: ["28"],
    tests: [
      { heights: [".....", "11111", "2...2"], objects: [".....", "E...F", "....."], vars: { inbox: [9, 3], power: 40 }, out: ["27"] },
      { heights: ["2.2.2.2.", "11111111", "........"], objects: ["........", "E......F", "........"], vars: { inbox: [6, 4], power: 40 }, out: ["24"] },
    ],
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 57,
    starter: CART(MUL_SLOW),
    solution: CART(MUL_FAST),
    mustFail: [CART(MUL_SLOW), CART(MUL_PADDED)],
    hints: [
      "Count the cycles of one lap: the loop starts at address 4 and runs 9 instructions every lap. Which of them only exist to test the count?",
      "Move the test to the bottom: after STA saves the new count, ACC still holds it, so BRZ can jump out right there and BRA goes back to the top. Then LDA 17 and BRZ 13 at the top can go.",
      "Loop: LDA total, ADD a, STA total, LDA count, SUB one, STA count, BRZ (to the final LDA total), BRA (to the loop's LDA total). You delete two lines and add one, so renumber every address below the change.",
    ],
    ai: {
      title: "Why AI needs fast hardware",
      body:
        "A neural network spends most of its time on multiply-add operations, billions of them per answer. Adding in a loop like this would be hopeless, so chips have hardware multipliers, and AI chips such as GPUs and TPUs pack thousands of multiply-add units working in parallel.",
      question: "Why do AI systems run on GPUs or TPUs instead of one simple CPU core?",
      options: [
        "GPUs and TPUs do huge numbers of multiply-adds at the same time",
        "GPUs understand English",
        "CPUs cannot do multiplication",
      ],
      answer: 0,
      why: "Training and running models is mostly matrix maths. Doing thousands of multiply-adds in parallel is what makes modern AI fast enough to use.",
    },
  },

  // ------------------------------------------------------------ 4. Debug
  {
    kind: "code",
    title: "Runaway Tally",
    tag: "Debug",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["list", "algo", "logic"],
    mission:
      "The tally chip should add up a countdown: for n = 4 it shows the running totals 4, 7, 9, 10 (4 + 3 + 2 + 1), then halts so the cart can roll to the flag. Instead it prints OUT OF POWER. Find and fix the two bugs hiding in the program list. Don't change run().",
    learn: "Assembly bugs hide in addresses. A loop that never ends often means the branch skips its own test, or the counter in memory never changes.",
    heights: ["33333", "11111", "33333"],
    objects: [".....", "E...F", "....."],
    vars: { inbox: [4], power: 100 },
    out: ["4", "7", "9", "10"],
    tests: [
      { heights: ["2.2.2.", "111111", "......"], objects: ["......", "E....F", "......"], vars: { inbox: [6], power: 100 }, out: ["6", "11", "15", "18", "20", "21"] },
      { heights: ["....", "1111", "3..3"], objects: ["....", "E..F", "...."], vars: { inbox: [3], power: 100 }, out: ["3", "5", "6"] },
    ],
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 55,
    starter: TALLY(null, 9),
    solution: TALLY(2, 7),
    // only the branch fixed; only the STA added; the STA saves into total (address 3) instead of count
    mustFail: [TALLY(null, 7), TALLY(2, 9), TALLY(3, 7)],
    hints: [
      "Read the printed totals: 4, 8, 12, 16... The same count is added every lap, and the loop never stops. Compare each comment with what its instruction really does.",
      "After SUB 4 the smaller count is only in ACC: nothing writes it back to address 2. And the last BRA's comment says 'back to the loop test', but which address is the test?",
      'Add "STA 2" right after "SUB 4", and make the last line "BRA 7" so every lap runs LDA 2 and BRZ 1 again.',
    ],
    ai: {
      title: "Why assemblers have labels",
      body:
        "Early programmers wrote machine code with real addresses, so adding one instruction could break every jump below it. Kathleen Booth designed one of the first assembly languages in 1947. Later assemblers added labels like LOOP: so the computer works out the addresses.",
      question: "Why do assemblers let you write BRA LOOP instead of BRA 7?",
      options: [
        "Labels make the program run faster",
        "When lines are added or removed, the assembler recalculates the addresses, so jumps don't break",
        "Numbers are not allowed in assembly",
      ],
      answer: 1,
      why: "A label is a name for an address. The assembler turns it into the right number every time, which removes a whole family of wrong-address bugs like the one you just fixed.",
    },
  },

  // ------------------------------------------------------------ 5. Boss
  {
    kind: "code",
    title: "Quarry Escape",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["string", "param", "algo"],
    mission:
      "Final boss! Each map's control chip holds a program in rom. It uses three addressing modes: #5 means the number 5 (immediate), 5 means mem[5] (direct), and @5 means mem[mem[5]] (indirect: cell 5 holds the address to read). Finish operand(mem, arg) for all three, and make move(code) print the code and drive Nano: 1 forward, 2 left, 3 right, 4 mine. Then run(rom) leads Nano out of the quarry.",
    learn: "Addressing modes say where a value comes from: inside the instruction (#), from a memory cell (direct), or from the cell a pointer names (@). Indirect addressing is how machine code walks through a table.",
    heights: ["111.3", "3.1.3", "3.1..", "..111"],
    objects: ["E....", ".....", ".....", "..R.F"],
    vars: { rom: ROM_TABLE([1, 1, 3, 1, 1, 4, 1, 2, 1, 1]), power: 300 },
    out: ["1", "1", "3", "1", "1", "4", "1", "2", "1", "1"],
    tests: [
      {
        heights: ["3.....", "...111", "...1.3", "3..1..", "1111.."],
        objects: ["......", "...R.F", "......", "......", "E....."],
        vars: { rom: ROM_RUNS([3, 1, 1, 2, 2, 1, 1, 4, 1, 1, 1, 3, 2, 1]), power: 300 },
        out: ["1", "1", "1", "2", "1", "1", "4", "1", "3", "1", "1"],
      },
      {
        heights: ["11111.", "3...13", "3...11"],
        objects: ["E.....", "......", "....RF"],
        vars: { rom: ROM_LOOP(4), power: 300 },
        out: ["1", "1", "1", "1", "3", "1", "4", "1", "2", "1"],
      },
    ],
    palette: ["F", "L", "R", "M", "rep", "while", "ifelse", "fn"],
    conds: ["rockAhead", "atFlag"],
    par: 44,
    starter: BOSS(
      'def operand(mem, arg):\n    # "#5" is the number 5, "5" is mem[5], "@5" is mem[mem[5]]\n    return mem[int(arg)]',
      "def move(code):\n    # print the code, then: 1 forward, 2 left, 3 right, 4 mine\n    print(code)",
    ),
    solution: BOSS(OPERAND_OK, MOVE_OK),
    mustFail: [
      // @ read like a direct address: the pointer's value comes back instead of the code it points to
      BOSS(
        'def operand(mem, arg):\n    if arg[0] == "#":\n        return int(arg[1:])\n    if arg[0] == "@":\n        return mem[int(arg[1:])]\n    return mem[int(arg)]',
        MOVE_OK,
      ),
      // the mode symbol is stripped but every operand is read from memory
      BOSS('def operand(mem, arg):\n    if arg[0] == "#" or arg[0] == "@":\n        return mem[int(arg[1:])]\n    return mem[int(arg)]', MOVE_OK),
      // left and right swapped
      BOSS(OPERAND_OK, MOVE_OK.replace("left()", "TMP()").replace("right()", "left()").replace("TMP()", "right()")),
    ],
    hints: [
      "Look at arg[0], the first character of the operand text. arg[1:] is the rest, and int( ) turns it into a number.",
      "Immediate: the number itself. Direct: mem at that address. Indirect: first read the pointer p = mem[address], then read mem[p]. In move, an if / elif chain picks the action.",
      'operand: if arg[0] == "#": return int(arg[1:])   if arg[0] == "@": return mem[mem[int(arg[1:])]]   else return mem[int(arg)]. move: print(code), then if code == 1: forward() elif code == 2: left() and so on.',
    ],
    ai: {
      title: "From Python to the chip",
      body:
        "Your Python simulator is an interpreter: a program that runs another program. Real stacks have many layers: Python code becomes bytecode, the interpreter is compiled C, and that C became machine code with addressing modes like the ones you just built. AI frameworks hand the heavy maths to compiled code running on GPUs.",
      question: "Why do AI libraries written for Python run their maths in compiled code on GPUs?",
      options: [
        "Python is not allowed to do maths",
        "Compiled code on parallel hardware runs the huge number of multiply-adds far faster than interpreted Python",
        "GPUs can only run Python",
      ],
      answer: 1,
      why: "Interpreting one instruction at a time adds overhead to every step. Libraries like NumPy and PyTorch keep Python for the easy-to-read top layer and send the heavy number crunching to fast compiled kernels.",
    },
  },
];
