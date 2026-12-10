// Island 133 "Flip-Flop Foundry" (Y1, island 9 of 13: University Year 1: Foundations of Computer Science).
// Topic: Sequential logic: latches, flip-flops, registers, a clock, a counter and a datapath, up to a tiny gate-level CPU
// Strands: SYS, REP, MTH. Theme: mine. Full brief: docs/botopia-islands.json ("133").
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: a gate-level SR latch over 6 input pairs. Fill Q after each tick.
//   2. Practice (py2, write-program): Simulate a D flip-flop that copies D only on the clock edge; build a 4-bit register and print its value each tick.
//   3. Twist (py2, write-program): Chain 4 flip-flops into a counter; print 0..15 in binary and the wrap to 0.
//   4. Debug (py2, fix-bug): The register updates on every tick, not only on the edge, and the counter's carry is wired to the wrong bit. Fix both.
//   5. Boss (py2, mini-project): Connect your ALU, registers and a program counter; run an 8-instruction program whose OUT codes move Nano out of the foundry.
// Notes: the Tutorial is a py2 trace table of two cross-coupled NOR gates; the two (0, 0) rows give different Q,
// which is the whole point of memory. In the Practice and Debug levels the clock arrives as a list of samples
// (0 = low, 1 = high), so "the edge" is a sample that is 1 while the one before it was 0. Nano rides the mine
// rails: one step per rising edge (Practice, Debug) or per tick (Twist), and a right turn when the counter wraps
// to 0000. In the Boss, every program is exactly 8 instructions for a tiny 4-bit CPU, and its OUT codes drive Nano
// (1 forward, 2 left, 3 right, anything else does nothing).
import type { LevelDef, Pal, PyData } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

type D = "N" | "E" | "S" | "W";
const DIRS = "NESW";

/** Road moves ("E2 S3") from actions (F = one step, L / R = turn), starting in direction `start`. */
function movesOf(acts: string[], start: D): string {
  let d = DIRS.indexOf(start);
  const out: string[] = [];
  for (const a of acts) {
    if (a === "F") {
      const ch = DIRS[d];
      const last = out[out.length - 1];
      if (last && last[0] === ch) out[out.length - 1] = ch + (Number(last.slice(1)) + 1);
      else out.push(ch + "1");
    } else if (a === "L" || a === "R") d = (d + (a === "R" ? 1 : 3)) % 4;
  }
  return out.join(" ");
}
const bits = (s: string) => [...s].map(Number);
/** one tick of a 4-bit ripple counter, top bit first: toggle the lowest bit, carry while a bit falls to 0 */
function countUp(q: number[]) {
  let i = 3;
  q[i] ^= 1;
  while (q[i] === 0 && i > 0) {
    i--;
    q[i] ^= 1;
  }
}

const PAL: Pal[] = ["F", "L", "R", "rep", "ifelse", "fn"];
const SHOW = 'print("".join(str(b) for b in q))';

// ---------------------------------------------------------------- 1. Tutorial: the NOR latch

const LATCH =
  "def nor(a, b):\n    return 1 - (a | b)\n\nq, nq = 0, 1                  # the latch starts reset\nfor s, r in [(0, 0), (1, 0), (0, 0), (0, 1), (0, 0), (1, 0)]:\n    for settle in range(3):   # let the two gates settle\n        q = nor(r, nq)\n        nq = nor(s, q)\n    print(s, r, q, nq)";

// ---------------------------------------------------------------- 2. Practice: the D register

interface Bus {
  dir: D;
  clock: number[];
  data: string[];
}
const BUSES: Bus[] = [
  {
    dir: "E",
    clock: [0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1],
    data: ["0011", "1010", "1111", "0001", "0110", "1000", "1001", "0101", "0111", "1100", "0010", "1110"],
  },
  { dir: "S", clock: [1, 1, 0, 1, 0, 1, 1, 0], data: ["1101", "0100", "0010", "1011", "0110", "0001", "1111", "1000"] },
  { dir: "N", clock: [0, 0, 1, 0, 1, 1, 1, 0, 1], data: ["1111", "0000", "0110", "1001", "1100", "0011", "1010", "0101", "0111"] },
];
const bus = (b: Bus): TrailSpec => {
  let prev = 0,
    reg = "0000",
    steps = 0;
  const out: string[] = [];
  b.clock.forEach((c, t) => {
    if (prev === 0 && c === 1) {
      reg = b.data[t];
      steps++;
    }
    prev = c;
    out.push(reg);
  });
  return { moves: `${b.dir}${steps}`, vars: { clock: b.clock, data: b.data }, out };
};
const DFF = "def dff(d, q, edge):\n    if edge:\n        return d\n    return q";
const REGISTER = (edge: string, printFirst = false) =>
  `${DFF}\n\nreg = ["0", "0", "0", "0"]\nprev = 0\nfor t in range(len(clock)):\n    edge = ${edge}\n` +
  (printFirst ? '    print("".join(reg))\n' : "") +
  "    reg = [dff(data[t][i], reg[i], edge) for i in range(4)]\n    if edge:\n        forward()\n    prev = clock[t]" +
  (printFirst ? "" : '\n    print("".join(reg))');

// ---------------------------------------------------------------- 3. Twist: the ripple counter

interface Lift {
  dir: D;
  start: string;
  ticks: number;
}
const LIFTS: Lift[] = [
  { dir: "E", start: "0000", ticks: 18 },
  { dir: "N", start: "1010", ticks: 9 },
  { dir: "W", start: "0111", ticks: 12 },
];
const lift = (l: Lift): TrailSpec => {
  const q = bits(l.start);
  const out = [l.start];
  const acts: string[] = [];
  for (let t = 0; t < l.ticks; t++) {
    countUp(q);
    acts.push("F");
    if (q.every((b) => b === 0)) acts.push("R");
    out.push(q.join(""));
  }
  return { moves: movesOf(acts, l.dir), vars: { start: l.start, ticks: l.ticks }, out };
};
const COUNTER = (opts: { fall?: string; noFirst?: boolean; show?: string } = {}) =>
  "q = [int(c) for c in start]     # q[0] is the top bit, q[3] the lowest\n" +
  (opts.noFirst ? "" : "print(start)\n") +
  `for t in range(ticks):\n    i = 3\n    q[i] = 1 - q[i]\n    while q[i] == ${opts.fall ?? "0"} and i > 0:\n        i -= 1\n        q[i] = 1 - q[i]\n    forward()\n    if q == [0, 0, 0, 0]:\n        right()\n    ${opts.show ?? SHOW}`;

// ---------------------------------------------------------------- 4. Debug: the jittery shaft counter

interface Shaft {
  dir: D;
  start: string;
  clock: number[];
}
const SHAFTS: Shaft[] = [
  { dir: "E", start: "0000", clock: [0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0] },
  { dir: "S", start: "1101", clock: [1, 1, 0, 1, 0, 0, 1, 1, 0, 1] },
  { dir: "N", start: "0110", clock: [0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1] },
];
const shaft = (s: Shaft): TrailSpec => {
  const q = bits(s.start);
  const out: string[] = [];
  const acts: string[] = [];
  let prev = 0;
  for (const level of s.clock) {
    if (prev === 0 && level === 1) {
      countUp(q);
      acts.push("F");
      if (q.every((b) => b === 0)) acts.push("R");
    }
    prev = level;
    out.push(q.join(""));
  }
  return { moves: movesOf(acts, s.dir), vars: { start: s.start, clock: s.clock }, out };
};
const SHAFT_CODE = (trigger: string, carry: string) =>
  `def count_up(q):              # q[0] is the top bit, q[3] the lowest\n    q[3] = 1 - q[3]\n    if q[3] == 0:\n        q[2] = 1 - q[2]\n        if ${carry} == 0:\n            q[1] = 1 - q[1]\n            if q[1] == 0:\n                q[0] = 1 - q[0]\n\n` +
  `q = [int(c) for c in start]\nprev = 0\nfor level in clock:\n    if ${trigger}:\n        count_up(q)\n        forward()\n        if q == [0, 0, 0, 0]:\n            right()\n    prev = level\n    ${SHOW}`;

// ---------------------------------------------------------------- 5. Boss: the foundry CPU

type Ins = Array<string | number>;
/** run one program on the tiny 4-bit CPU: the OUT codes it prints and Nano's actions */
function cpu(program: Ins[]): { out: string[]; acts: string[] } {
  const reg: Record<string, number> = {};
  const out: string[] = [];
  const acts: string[] = [];
  let pc = 0;
  for (let guard = 0; pc < program.length; guard++) {
    if (guard > 500) throw new Error("i133: boss program never halts");
    const ins = program[pc++];
    const [op, a, b, c] = ins;
    if (op === "LDI") reg[a as string] = b as number;
    else if (op === "OUT") {
      const code = reg[a as string];
      out.push(String(code));
      acts.push(code === 1 ? "F" : code === 2 ? "L" : code === 3 ? "R" : "-");
    } else if (op === "JNZ") {
      if (reg[a as string] !== 0) pc = b as number;
    } else {
      const x = reg[b as string],
        y = reg[c as string];
      reg[a as string] = op === "ADD" ? (x + y) % 16 : op === "SUB" ? (((x - y) % 16) + 16) % 16 : op === "AND" ? x & y : x ^ y;
    }
  }
  return { out, acts };
}
const PROGRAMS: Array<{ dir: D; program: Ins[] }> = [
  {
    // the low two bits of a countdown pick the move: 1 forward, 3 right, 2 left, 0 nothing
    dir: "E",
    program: [["LDI", "K", 1], ["LDI", "M", 3], ["LDI", "N", 6], ["OUT", "K"], ["SUB", "N", "N", "K"], ["AND", "T", "N", "M"], ["OUT", "T"], ["JNZ", "N", 3]],
  },
  {
    // a staircase: XOR flips the turn code between left (2) and right (3)
    dir: "N",
    program: [["LDI", "K", 1], ["LDI", "T", 3], ["LDI", "N", 6], ["OUT", "K"], ["OUT", "T"], ["XOR", "T", "T", "K"], ["SUB", "N", "N", "K"], ["JNZ", "N", 3]],
  },
  {
    // counts UP from 13 until the 4-bit register overflows to 0, like the Twist counter
    dir: "W",
    program: [["LDI", "K", 1], ["LDI", "R", 3], ["LDI", "N", 13], ["OUT", "K"], ["OUT", "K"], ["OUT", "R"], ["ADD", "N", "N", "K"], ["JNZ", "N", 3]],
  },
];
const foundry = (p: (typeof PROGRAMS)[number]): TrailSpec => {
  const { out, acts } = cpu(p.program);
  return { moves: movesOf(acts, p.dir), vars: { program: p.program as PyData[] }, out };
};
const DRIVE = "def drive(code):\n    if code == 1:\n        forward()\n    elif code == 2:\n        left()\n    elif code == 3:\n        right()";
const BOSS = (opts: { noWrap?: boolean; swapSub?: boolean; lateStep?: boolean } = {}) =>
  `${DRIVE}\n\ndef alu(op, x, y):\n    if op == "ADD":\n        return ${opts.noWrap ? "x + y" : "(x + y) % 16"}\n    if op == "SUB":\n        return ${opts.swapSub ? "(y - x) % 16" : opts.noWrap ? "x - y" : "(x - y) % 16"}\n    if op == "AND":\n        return x & y\n    return x ^ y\n\n` +
  `reg = {}\npc = 0\nwhile pc < len(program):\n    ins = program[pc]\n${opts.lateStep ? "" : "    pc += 1\n"}    if ins[0] == "LDI":\n        reg[ins[1]] = ins[2]\n    elif ins[0] == "OUT":\n        print(reg[ins[1]])\n        drive(reg[ins[1]])\n    elif ins[0] == "JNZ":\n        if reg[ins[1]] != 0:\n            pc = ins[2]\n    else:\n        reg[ins[1]] = alu(ins[0], reg[ins[2]], reg[ins[3]])${opts.lateStep ? "\n    pc += 1" : ""}`;

export const ISLAND_133: LevelDef[] = [
  {
    kind: "predict",
    title: "The Latch That Remembers",
    tag: "Tutorial",
    theme: "mine",
    mission:
      "Deep in the foundry, two NOR gates are wired in a loop: each gate's output feeds the other gate's input. That loop is an SR latch, the smallest circuit that remembers. Trace the program for six input pairs (S, R) and fill in the empty rows. Row 0 is done for you.",
    learn:
      "An SR latch is two cross-coupled NOR gates. S = 1 sets Q to 1, R = 1 resets Q to 0, and S = R = 0 holds whatever Q was, so the same inputs can give different outputs: the circuit has memory.",
    view: "py2",
    program: LATCH,
    ask: "table",
    table: { cols: ["S", "R", "Q", "not Q"], fill: [1, 2, 3, 4, 5] },
    question: "Fill in Q and not Q after each input pair settles.",
    heights: ["1111111"],
    objects: ["E.....F"],
    hints: [
      "nor(a, b) is 1 only when both inputs are 0. Start each row from the q and nq left by the row above.",
      "Row 1 has S = 1, so nq = nor(1, q) becomes 0 whatever q is. On the next settle pass q = nor(0, 0) becomes 1. The latch is SET.",
      "With S = R = 0, q = nor(0, nq) just copies the old state back, so rows 2 and 4 repeat the row above them. R = 1 forces q to 0 (row 3).",
    ],
    ai: {
      title: "The switch that started it all",
      body:
        "In 1947, John Bardeen and Walter Brattain, in William Shockley's group at Bell Labs, built the first transistor. A transistor is a tiny switch with no moving parts: a small signal on one terminal turns the current between the other two on or off. Every gate in this latch is a handful of transistors.",
      question: "Why did transistors replace vacuum tubes in computers?",
      options: [
        "They are smaller, use far less power and rarely burn out",
        "They can store more than two values in one switch",
        "Vacuum tubes could not compute NOR",
      ],
      answer: 0,
      why: "Vacuum tubes can make the same logic gates, but they are big, hot and fail often. Transistors did the same job smaller, cooler and far more reliably, which let computers shrink from rooms to desks.",
    },
  },
  {
    kind: "code",
    title: "Edge of the Clock",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["list", "param", "comp"],
    mission:
      "The foundry clock arrives as samples in the list clock (0 = low, 1 = high), and data[t] is the 4-bit value on the data wires at sample t. Build a 4-bit register from four D flip-flops: each one copies its D input ONLY on a rising edge (this sample is 1, the one before was 0; before sample 0 the clock was 0). Print the register after every sample, and step Nano one rail forward on every rising edge.",
    learn:
      "A D flip-flop copies D to Q only at the clock's rising edge and holds Q the rest of the time. Four of them sharing one clock form a 4-bit register: the whole word changes at the same instant.",
    ...trails(bus(BUSES[0]), bus(BUSES[1]), bus(BUSES[2])),
    palette: PAL,
    par: 13,
    starter: `${DFF}\n\nreg = ["0", "0", "0", "0"]\nprev = 0\nfor t in range(len(clock)):\n    edge = False    # True only when the clock rises: was 0, is now 1\n    # update all four flip-flops with dff( ), step forward on an edge,\n    # remember this sample in prev, then print the register\n    print("".join(reg))`,
    solution: REGISTER("prev == 0 and clock[t] == 1"),
    mustFail: [REGISTER("clock[t] == 1"), REGISTER("prev == 1 and clock[t] == 0"), REGISTER("prev == 0 and clock[t] == 1", true)],
    hints: [
      "A rising edge needs two samples: the one before (keep it in prev) and this one. Only the change from 0 to 1 counts.",
      "edge = prev == 0 and clock[t] == 1. Then each bit is dff(data[t][i], reg[i], edge), for i from 0 to 3. A comprehension builds all four at once.",
      'Loop body: edge = ..., reg = [dff(data[t][i], reg[i], edge) for i in range(4)], if edge: forward(), prev = clock[t], print("".join(reg)).',
    ],
    ai: {
      title: "Printing with light",
      body:
        "Chips are made by photolithography. A silicon wafer is coated with a light-sensitive film, light is shone through a mask with the circuit pattern, and the film is developed so the pattern can be etched into the layer below. This is repeated dozens of times, layer by layer, to build billions of transistors at once.",
      question: "Why does a shorter wavelength of light let factories print smaller transistors?",
      options: [
        "Light can only draw details roughly as small as its wavelength allows",
        "Shorter waves are hotter and melt the silicon faster",
        "Shorter waves travel faster, so the chip is finished sooner",
      ],
      answer: 0,
      why: "Diffraction blurs details much smaller than the wavelength. That is why the newest machines use extreme ultraviolet light at 13.5 nm instead of the 193 nm deep-ultraviolet light used before.",
    },
  },
  {
    kind: "code",
    title: "Ripple Lift",
    tag: "Twist",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["list", "logic", "algo"],
    mission:
      "The mine lift counts its trips with 4 flip-flops in a chain, a ripple counter. q holds the 4 bits, top bit first, read from the string start. Print start, then for each of ticks clock pulses: toggle the lowest bit; whenever a bit falls from 1 to 0, its carry toggles the next bit up. Print the 4 bits after every tick. Nano moves one rail per tick and turns right every time the counter wraps to 0000.",
    learn:
      "In a ripple counter each flip-flop toggles when the bit below it falls from 1 to 0. Four bits count 0000 to 1111, and one more tick wraps them to 0000: a 4-bit counter counts modulo 16.",
    ...trails(lift(LIFTS[0]), lift(LIFTS[1]), lift(LIFTS[2])),
    palette: PAL,
    par: 12,
    starter: `q = [int(c) for c in start]     # q[0] is the top bit, q[3] the lowest\nprint(start)\nfor t in range(ticks):\n    # toggle q[3]; while the bit you just toggled fell to 0, carry into the bit above it\n    forward()\n    # turn right when q is back to [0, 0, 0, 0]\n    ${SHOW}`,
    solution: COUNTER(),
    mustFail: [COUNTER({ fall: "1" }), COUNTER({ noFirst: true }), COUNTER({ show: 'print("".join(str(b) for b in reversed(q)))' })],
    hints: [
      "Count by hand: 0011 + 1 is 0100. The lowest bit fell, so it carried; the next bit fell too, so it carried again; then one bit rose and the ripple stopped.",
      "Use an index i that starts at 3. Toggle with q[i] = 1 - q[i]. While q[i] is now 0 and i > 0, move up with i -= 1 and toggle again.",
      "After the ripple: forward(), then  if q == [0, 0, 0, 0]: right(),  then print the bits joined into text. The carry must follow a FALLING bit (== 0), not a rising one.",
    ],
    ai: {
      title: "Moore's law",
      body:
        "In 1965 Gordon Moore noticed that the number of transistors on a chip was doubling every year; in 1975 he revised it to about every two years. The Intel 4004 of 1971 had about 2,300 transistors. Big chips today have tens of billions.",
      question: "Doubling every two years for 50 years multiplies the count by about how much?",
      options: ["About 50 times", "About 1,000 times", "About 33 million times"],
      answer: 2,
      why: "50 years is 25 doublings, and 2 to the power 25 is about 33.5 million. Repeated doubling is exponential growth, just like each extra counter bit doubling how far it can count.",
    },
  },
  {
    kind: "code",
    title: "Jittery Shaft Counter",
    tag: "Debug",
    theme: "mine",
    night: true,
    python: true,
    py2: true,
    py2Tags: ["list", "logic", "param"],
    mission:
      "The shaft counter should count rising edges of the clock samples, step Nano one rail per edge and turn right when it wraps to 0000. Instead it races ahead: it counts again on every high sample, and from the second count on it skips numbers. Two bugs, one timing and one wiring. Find and fix both.",
    learn:
      "Registers must change only on the clock edge, not for as long as the clock is high. In a ripple counter each stage is clocked by the stage just below it, so a carry wired to the wrong bit breaks the count.",
    ...trails(shaft(SHAFTS[0]), shaft(SHAFTS[1]), shaft(SHAFTS[2])),
    palette: PAL,
    par: 18,
    starter: SHAFT_CODE("level == 1", "q[3]"),
    solution: SHAFT_CODE("prev == 0 and level == 1", "q[2]"),
    mustFail: [SHAFT_CODE("level == 1", "q[2]"), SHAFT_CODE("prev == 0 and level == 1", "q[3]")],
    hints: [
      "Compare the printed counts with the clock list on map 1: how many times does the count change while the clock stays at 1? And what comes after 0001?",
      "prev is saved on every sample but never read: which test on prev and level means the clock has just risen? And after 0001 should come 0010, but you get 0110: which stage toggled when it should not?",
      "Trigger with  if prev == 0 and level == 1:  and in count_up the third stage must watch the stage just below it: if q[2] == 0. Each stage carries only when the stage BELOW it fell to 0.",
    ],
    ai: {
      title: "What does 3 nm mean?",
      body:
        "Chip makers name each process generation, like 7 nm, 5 nm or 3 nm. Once these numbers matched the length of a transistor's gate. Today they are mostly labels: no feature on a 3 nm chip is actually 3 nanometres, and different companies' 5 nm processes are not the same size.",
      question: "How should you compare two chips from different factories?",
      options: [
        "Trust the smaller nm name",
        "Compare measured facts like transistor density, speed and power",
        "Count the pins on the package",
      ],
      answer: 1,
      why: "Like a bug that hides behind a label, the node name can mislead. Engineers compare transistors per square millimetre and benchmark speed and energy instead.",
    },
  },
  {
    kind: "code",
    title: "Foundry CPU",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["dict", "list", "logic", "algo"],
    mission:
      "Boss! Build a tiny 4-bit CPU and let its program drive Nano out of the foundry. program is a list of 8 instructions: [\"LDI\", r, n] loads n into register r; [\"OUT\", r] prints r and sends it to drive( ); [\"JNZ\", r, k] jumps to instruction k if r is not 0; any other op (ADD, SUB, AND, XOR) is [op, d, a, b]: the ALU combines registers a and b and writes d. Registers hold 4 bits, so ADD and SUB wrap modulo 16. A program counter pc picks the next instruction, and the CPU halts when pc runs past the end.",
    learn:
      "A datapath is registers feeding an ALU whose result is written back to a register, and a program counter steps through the instructions, jumping when told to. With a clock, that is a whole CPU.",
    ...trails(foundry(PROGRAMS[0]), foundry(PROGRAMS[1]), foundry(PROGRAMS[2])),
    palette: PAL,
    par: 30,
    starter: `${DRIVE}\n\ndef alu(op, x, y):\n    # ADD and SUB wrap modulo 16; AND is x & y; XOR is x ^ y\n    return 0\n\nreg = {}\npc = 0\nwhile pc < len(program):\n    ins = program[pc]\n    # fetch done: step pc, then decode ins[0] and execute LDI, OUT, JNZ or the ALU\n    pc += 1\n`,
    solution: BOSS(),
    mustFail: [BOSS({ noWrap: true }), BOSS({ swapSub: true }), BOSS({ lateStep: true })],
    hints: [
      "Fetch, then decode, then execute: read ins = program[pc], move pc on by 1 straight away, and only then look at ins[0].",
      "reg is a dictionary from register name to value. LDI sets reg[ins[1]] = ins[2]; OUT prints reg[ins[1]] and calls drive( ); JNZ sets pc = ins[2] when reg[ins[1]] != 0.",
      "Everything else goes through the ALU: reg[ins[1]] = alu(ins[0], reg[ins[2]], reg[ins[3]]). In alu, ADD is (x + y) % 16 and SUB is (x - y) % 16, so 15 + 1 wraps to 0.",
    ],
    ai: {
      title: "Who makes the chips?",
      body:
        "Most of the world's most advanced chips are made by one company, TSMC, in Taiwan, and the machines that print them with extreme ultraviolet light come from one company, ASML, in the Netherlands. During the 2021 chip shortage, car factories around the world had to pause because they could not get chips.",
      question: "Should countries pay to build their own chip factories, even if it costs more?",
      options: [
        "Yes, so a single disaster cannot stop everything",
        "No, the cheapest maker should build them",
        "Share the work among several friendly countries",
      ],
      answer: -1,
      whyEach: [
        "A fair view: spreading factories out makes supply safer, and the US, Europe and Japan now fund new fabs for that reason. The price is higher costs and years of building.",
        "Also a real argument: specialising keeps chips cheap and makes the best use of rare skills. The risk is that one earthquake, blockade or fire can halt supply for everyone.",
        "A middle path many governments try: partners share the cost and the risk, but they must agree on rules for exports and secrets.",
      ],
      why: "Smaller transistors made chips cheap and powerful, but making them is now so hard that only a few places can. That turns chips into a question of economics, safety and politics, not only engineering.",
    },
  },
];
