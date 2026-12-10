// Island 116 "Circuit Cellar" (G12, island 2 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: How a CPU adds: full adders, ripple carry, two's complement and bit masks
// Strands: SYS, REP, MTH. Theme: mine. Full brief: docs/botopia-islands.json ("116").
//   1. Tutorial (py2, faded-copy): Worked half adder; build full_adder(a, b, cin) from two half adders and print its 8-row table.
//   2. Practice (py2, write-program): Add two 8-bit strings right to left; print the result and 'OVERFLOW' if a carry is left.
//   3. Twist (py2, write-program): Nano's status byte: bit 0 low battery, bit 1 carrying, bit 2 rock ahead. Test, set and clear with & | and & ~ (needs bitwise ops in the py2 upgrade; fallback // 2**k and % 2). Act on 3 maps.
//   4. Debug (py2, fix-bug): to_twos(n) forgets the +1 after inverting and masks with 15 instead of 255. Tests use -1, -128, 127 and 0.
//   5. Boss (py2, mini-project): alu(op, a, b) for ADD, SUB, AND, OR, XOR, SHL with 8-bit wrap and zero/negative flags. Run an instruction list; the final result is Nano's step count.
// Notes: every map must print a different answer, so the Tutorial prints the full 8-row table on map 1 and
// shorter, shuffled tables (rows given as map data) on the two test maps.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

const HALF = "def half_adder(a, b):\n    return a ^ b, a & b";
const TABLE = "for r in rows:\n    s, c = full_adder(r[0], r[1], r[2])\n    print(r[0], r[1], r[2], s, c)\nwhile not at_flag():\n    forward()";
const FULL = (body: string) => `${HALF}\n\ndef full_adder(a, b, cin):\n${body}\n\n${TABLE}`;

const RIPPLE = (range: string, join: string, total: string, over: string) =>
  `carry = 0\nresult = ""\nfor i in ${range}:\n    total = ${total}\n    result = ${join}\n    carry = total // 2\nprint(result)${over}\nwhile not at_flag():\n    if rock_ahead():\n        mine()\n    forward()`;
const OVER = '\nif carry == 1:\n    print("OVERFLOW")';

const STATUS = (test4: string, clear4: string, set2: string, test1: string, clear1: string) =>
  `if ${test4}:\n    mine()\n    status = ${clear4}\n    status = ${set2}\nforward()\nforward()\nif ${test1}:\n    left()\n    status = ${clear1}\nelse:\n    right()\nwhile not at_flag():\n    forward()\nprint(f"{status:08b}")`;

const TWOS = (invert: string, mask: string) =>
  `def to_twos(n):\n    if n < 0:\n        n = ${invert}\n    return n & ${mask}\n\ndef from_twos(x):\n    if x & 128:\n        return x - 256\n    return x\n\nfor n in nums:\n    t = to_twos(n)\n    print(n, f"{t:08b}", from_twos(t))\nwhile not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()`;

const ALU = (wrap: string, flags: string) =>
  `def alu(op, a, b):\n    if op == "ADD":\n        r = a + b\n    elif op == "SUB":\n        r = a - b\n    elif op == "AND":\n        r = a & b\n    elif op == "OR":\n        r = a | b\n    elif op == "XOR":\n        r = a ^ b\n    else:\n        r = a << b\n${wrap}${flags}\n\nacc = 0\nfor ins in prog:\n    acc, z, n = alu(ins[0], acc, ins[1])\n    print(ins[0], acc, z, n)\nfor i in range(acc):\n    if rock_ahead():\n        mine()\n    forward()`;
const WRAP = "    r = r & 255\n";
const FLAGS = "    return r, int(r == 0), r >> 7";

export const ISLAND_116: LevelDef[] = [
  {
    kind: "code",
    title: "Two Halves Make a Whole",
    tag: "Tutorial",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["param", "tuple", "logic"],
    mission:
      "Deep in the Circuit Cellar sits the adding machine of an old CPU. half_adder(a, b) is already wired: its sum is a ^ b (XOR) and its carry is a & b (AND). Finish full_adder(a, b, cin) using TWO half adders, so it can also add a carry coming in. The program prints one table row (a b cin sum carry) for every input in rows, then Nano rides the tunnel to the flag.",
    learn:
      "A full adder adds three bits: a, b and a carry in. Chain two half adders: add a and b, then add the carry in to that sum. The carry out is 1 if either half adder carried, so it is c1 | c2.",
    ...trails(
      {
        moves: "E6",
        vars: { rows: [[0, 0, 0], [0, 0, 1], [0, 1, 0], [0, 1, 1], [1, 0, 0], [1, 0, 1], [1, 1, 0], [1, 1, 1]] },
        out: ["0 0 0 0 0", "0 0 1 1 0", "0 1 0 1 0", "0 1 1 0 1", "1 0 0 1 0", "1 0 1 0 1", "1 1 0 0 1", "1 1 1 1 1"],
      },
      { moves: "S4", vars: { rows: [[1, 1, 1], [0, 1, 1], [1, 0, 0], [1, 1, 0]] }, out: ["1 1 1 1 1", "0 1 1 0 1", "1 0 0 1 0", "1 1 0 0 1"] },
      { moves: "N5", vars: { rows: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 0], [0, 0, 0]] }, out: ["0 0 1 1 0", "1 0 1 0 1", "1 1 1 1 1", "0 1 0 1 0", "0 0 0 0 0"] },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    conds: ["atFlag"],
    par: 11,
    starter: FULL("    s1, c1 = half_adder(a, b)\n    # add cin to s1 with a second half adder, then combine the two carries\n    return s1, c1"),
    solution: FULL("    s1, c1 = half_adder(a, b)\n    s, c2 = half_adder(s1, cin)\n    return s, c1 | c2"),
    mustFail: [
      FULL("    s1, c1 = half_adder(a, b)\n    s, c2 = half_adder(s1, cin)\n    return s, c1 & c2"),
      FULL("    s1, c1 = half_adder(a, b)\n    s, c2 = half_adder(s1, cin)\n    return s, c1"),
    ],
    hints: [
      "The first half adder has added a and b into s1 and c1. Which input has not been added yet?",
      "Use a second half adder for the carry in: s, c2 = half_adder(s1, cin). Now both c1 and c2 could make a carry out.",
      "Return s and the two carries joined with OR:  return s, c1 | c2  (they can never both be 1).",
    ],
    ai: {
      title: "Every bit flip costs energy",
      body:
        "Each time a transistor switches, it uses a tiny bit of energy. A tiny bit, billions of times a second, on millions of chips, adds up. Measurements of chips show that fetching a number from main memory can use over 100 times more energy than adding two numbers.",
      question: "Which usually uses MORE energy inside a computer?",
      options: ["Adding two numbers in the CPU", "Fetching those numbers from main memory", "They use exactly the same"],
      answer: 1,
      why: "Moving data along long wires to and from memory costs far more than the adder itself. That is why chip designers, and AI chips especially, work hard to keep data close to where it is used.",
    },
  },
  {
    kind: "code",
    title: "Ripple Rail",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["string", "algo", "var"],
    mission:
      "The mine carts count ore in 8-bit binary. Each map gives two 8-bit strings, a and b, like \"00101101\". Add them the way the hardware does: start at the RIGHT end, add the two bits and the carry, keep total % 2 as the new bit and total // 2 as the next carry. Print the 8-bit result, then print OVERFLOW if a carry is left at the end. Then mine your way to the flag.",
    learn:
      "Ripple-carry addition: eight full adders in a row, each passing its carry to the next one on the left. For unsigned numbers (0 to 255), a carry left over after bit 7 means the answer did not fit in 8 bits: overflow.",
    ...trails(
      { moves: "S7", marks: { 2: "R", 5: "R" }, vars: { a: "00101101", b: "01011011" }, out: ["10001000"] },
      { moves: "E5", marks: { 3: "R" }, vars: { a: "11001010", b: "01110011" }, out: ["00111101", "OVERFLOW"] },
      { moves: "N6", marks: { 1: "R", 4: "R" }, vars: { a: "11111111", b: "00000001" }, out: ["00000000", "OVERFLOW"] },
    ),
    palette: ["F", "L", "R", "M", "rep", "while", "ifelse", "fn"],
    conds: ["rockAhead", "atFlag"],
    par: 13,
    solution: RIPPLE("range(7, -1, -1)", "str(total % 2) + result", "int(a[i]) + int(b[i]) + carry", OVER),
    mustFail: [
      RIPPLE("range(8)", "result + str(total % 2)", "int(a[i]) + int(b[i]) + carry", OVER),
      RIPPLE("range(7, -1, -1)", "str(total % 2) + result", "int(a[i]) + int(b[i]) + carry", ""),
      RIPPLE("range(7, -1, -1)", "str(total % 2) + result", "int(a[i]) + int(b[i])", OVER),
    ],
    hints: [
      "Column addition goes from right to left. Which index is the rightmost bit of an 8-character string?",
      "Loop i over range(7, -1, -1). total = int(a[i]) + int(b[i]) + carry. Put str(total % 2) in FRONT of result, and set carry = total // 2.",
      "Start with carry = 0 and result = \"\". After the loop: print(result), then  if carry == 1: print(\"OVERFLOW\").",
    ],
    ai: {
      title: "Power for the cloud",
      body:
        "Data centres used roughly 1.5% of the world's electricity in 2024, and the International Energy Agency expects that to about double by 2030, largely because of AI. Engineers measure efficiency with PUE: total power divided by the power that reaches the computers.",
      question: "A data centre has a PUE of 1.5: it uses 150 units of power for every 100 that reach the computers. Where do the other 50 go?",
      options: ["Nowhere, PUE is just a score", "Mostly cooling, plus power conversion and lighting", "Into the internet cables"],
      answer: 1,
      why: "Every bit of electricity a chip uses becomes heat, and that heat must be removed. Cooling and power losses are the overhead; the best sites get PUE close to 1.1.",
    },
  },
  {
    kind: "code",
    title: "Status Byte",
    tag: "Twist",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["logic", "var", "print"],
    mission:
      "Nano keeps eight yes/no flags in ONE number, status. Bit 0 = low battery, bit 1 = carrying ore, bit 2 = rock ahead. The other bits belong to the lamps and radio, so never change them. If the rock bit is on: mine(), clear bit 2 and set bit 1. Walk two steps to the junction. Low battery? Turn left to the charger and clear bit 0. Otherwise turn right to the ore cart. Ride to the flag, then print status as 8 bits with f\"{status:08b}\".",
    learn:
      "Bit masks: test a bit with status & 4, set it with status | 2, clear it with status & ~1. Each touches one bit and leaves every other bit exactly as it was.",
    ...trails(
      { moves: "E2 N3", branches: [{ at: 2, moves: "S2" }], marks: { 1: "R" }, vars: { status: 133 }, out: ["10000010"] },
      { moves: "E2 N2", branches: [{ at: 2, moves: "S3" }], vars: { status: 67 }, out: ["01000010"] },
      { moves: "E2 S3", branches: [{ at: 2, moves: "N2" }], marks: { 1: "R" }, vars: { status: 38 }, out: ["00100010"] },
    ),
    palette: ["F", "L", "R", "M", "rep", "while", "ifelse", "fn"],
    conds: ["rockAhead", "atFlag"],
    par: 14,
    solution: STATUS("status & 4", "status & ~4", "status | 2", "status & 1", "status & ~1"),
    mustFail: [
      STATUS("status == 4", "status & ~4", "status | 2", "status == 1", "status & ~1"),
      STATUS("status & 4", "status - 4", "status + 2", "status & 1", "status - 1"),
      STATUS("status & 4", "status & ~4", "status ^ 2", "status & 1", "status & ~1"),
    ],
    hints: [
      "status is a number, but think of it as 8 switches. status & 4 is not 0 exactly when bit 2 (worth 4) is on, whatever the other bits are.",
      "Testing with == fails as soon as another bit is on. Adding 2 to set a bit breaks if it was already on. Use | to set and & ~ to clear.",
      "if status & 4: mine(), status = status & ~4, status = status | 2. Then forward() twice. if status & 1: left() and status = status & ~1, else: right().",
    ],
    ai: {
      title: "Thirsty computers",
      body:
        "Many data centres cool their chips by evaporating water, and chip factories need huge amounts of ultra-pure water to rinse wafers. In dry places this competes with farms and homes. Some new sites use closed-loop or air cooling, which uses less water but often more electricity.",
      question: "A town in a dry region is offered a big new data centre. What should matter most in the decision?",
      options: ["The new jobs and taxes", "How much water and power it will use", "Whether it can reuse its heat or water"],
      answer: -1,
      whyEach: [
        "Jobs and taxes are real benefits, but data centres employ fewer people than their size suggests, so the town should weigh them against the costs.",
        "Water and power are shared by everyone in town. Asking for real numbers before saying yes is how communities protect them.",
        "Good thinking: some data centres heat homes with their waste heat or recycle water. Asking for this can turn a cost into a benefit.",
      ],
      why: "There is no single right answer. Good decisions weigh the benefits against the water and energy cost, using real numbers from the company.",
    },
  },
  {
    kind: "code",
    title: "The Missing One",
    tag: "Debug",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["param", "logic", "print"],
    mission:
      "to_twos(n) should turn a number from -128 to 127 into its 8-bit two's complement pattern, and from_twos(x) turns it back. The table should show each number, its 8 bits, and the same number again. But -1 comes back as 14! Two small bugs hide in to_twos. Run it, read the table, and fix both so every number makes the round trip.",
    learn:
      "Two's complement: to store -n in 8 bits, invert the bits of n (n ^ 255) and add 1, then keep 8 bits with & 255. So -1 is 11111111 and -128 is 10000000. Bit 7 tells you the number is negative.",
    ...trails(
      { moves: "E3 S2 E2 N2 E2", vars: { nums: [-1, -128, 127, 0] }, out: ["-1 11111111 -1", "-128 10000000 -128", "127 01111111 127", "0 00000000 0"] },
      { moves: "N3 E2 S2 E2", vars: { nums: [-5, 100, -100, 64] }, out: ["-5 11111011 -5", "100 01100100 100", "-100 10011100 -100", "64 01000000 64"] },
      { moves: "S3 E4 N1 E2", vars: { nums: [-2, -64, 5, -127] }, out: ["-2 11111110 -2", "-64 11000000 -64", "5 00000101 5", "-127 10000001 -127"] },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    conds: ["pathAhead", "pathLeft", "atFlag"],
    par: 18,
    starter: TWOS("(-n) ^ 255", "15"),
    solution: TWOS("((-n) ^ 255) + 1", "255"),
    mustFail: [TWOS("(-n) ^ 255", "255"), TWOS("((-n) ^ 255) + 1", "15")],
    hints: [
      "Run it and read the table. Look at 127: it should print 01111111, but it prints 00001111. Which number in to_twos decides how many bits are kept?",
      "15 is 00001111, so & 15 keeps only 4 bits; an 8-bit mask is 255. Then check -1: inverting 00000001 gives 11111110, which is still not -1.",
      "Change line 3 to  n = ((-n) ^ 255) + 1  and line 4 to  return n & 255.",
    ],
    ai: {
      title: "Smaller numbers, less energy",
      body:
        "Many AI models are trained with 16- or 32-bit numbers but run with 8-bit integers, a trick called quantization. Each number is a quarter of the size of a 32-bit one, so less data moves through memory and each multiply is cheaper, often with only a small loss in accuracy.",
      question: "Why does running an AI model with 8-bit numbers usually save energy?",
      options: ["8-bit chips are made of greener materials", "Fewer bits are stored, moved and multiplied for every number", "The model skips half of its questions"],
      answer: 1,
      why: "Energy follows the bits: smaller numbers mean less memory traffic and simpler arithmetic. The same two's complement bytes you just fixed run inside real AI accelerators.",
    },
  },
  {
    kind: "code",
    title: "The Cellar ALU",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["param", "tuple", "algo"],
    mission:
      "Build the heart of a CPU! Write alu(op, a, b) for ADD, SUB, AND, OR, XOR and SHL (shift left by b). Every result wraps to 8 bits. Return the result, the zero flag (1 if the result is 0) and the negative flag (bit 7 of the result). Start with acc = 0, run every [op, value] in prog through the ALU, and print op, acc and both flags after each one. The final acc is how many steps Nano walks down the shaft, mining any rocks.",
    learn:
      "An ALU (arithmetic logic unit) does a CPU's maths and logic. Everything wraps to the register size, and flags record facts about each result (zero, negative) so later instructions can make decisions.",
    ...trails(
      {
        moves: "E6",
        marks: { 3: "R" },
        vars: { prog: [["ADD", 200], ["ADD", 100], ["SUB", 44], ["SUB", 6], ["AND", 15], ["SHL", 2], ["XOR", 46]] },
        out: ["ADD 200 0 1", "ADD 44 0 0", "SUB 0 1 0", "SUB 250 0 1", "AND 10 0 0", "SHL 40 0 0", "XOR 6 0 0"],
      },
      {
        moves: "S8",
        marks: { 2: "R", 6: "R" },
        vars: { prog: [["ADD", 3], ["SHL", 7], ["OR", 1], ["XOR", 255], ["SUB", 118]] },
        out: ["ADD 3 0 0", "SHL 128 0 1", "OR 129 0 1", "XOR 126 0 0", "SUB 8 0 0"],
      },
      {
        moves: "W4",
        marks: { 2: "R" },
        vars: { prog: [["SUB", 1], ["AND", 240], ["ADD", 16], ["OR", 5], ["SHL", 1], ["XOR", 14]] },
        out: ["SUB 255 0 1", "AND 240 0 1", "ADD 0 1 0", "OR 5 0 0", "SHL 10 0 0", "XOR 4 0 0"],
      },
    ),
    palette: ["F", "L", "R", "M", "rep", "while", "ifelse", "fn"],
    conds: ["rockAhead", "atFlag"],
    par: 23,
    solution: ALU(WRAP, FLAGS),
    mustFail: [
      ALU("", FLAGS),
      ALU(WRAP, "    return r, int(r == 0), int(r < 0)"),
      ALU("", "    z = int(r == 0)\n    r = r & 255\n    return r, z, r >> 7"),
    ],
    hints: [
      "Use if / elif on op to compute r with +, -, &, |, ^ or <<. Then wrap it: r = r & 255 keeps 8 bits, so 300 becomes 44 and -6 becomes 250.",
      "Work out the flags AFTER wrapping: zero is int(r == 0), and negative is bit 7, which is r >> 7 for an 8-bit value. return r, zero, negative.",
      "Main program: acc = 0, then  for ins in prog:  acc, z, n = alu(ins[0], acc, ins[1])  and print(ins[0], acc, z, n). Finally repeat acc times: mine a rock if one is ahead, then forward().",
    ],
    ai: {
      title: "The whole life of a chip",
      body:
        "A chip's footprint starts long before it is switched on: mining, ultra-pure water and huge amounts of energy go into making it. For a phone, most of its lifetime emissions come from manufacturing. The world made about 62 million tonnes of e-waste in 2022, and less than a quarter was properly recycled.",
      question: "What is usually the best way to cut the footprint of a phone or laptop?",
      options: ["Buy a new one every year", "Use it for longer, repair it, then recycle it properly", "Turn the brightness down a little"],
      answer: 1,
      why: "Because making the device causes most of its emissions, every extra year of use spreads that cost out. Repairing and recycling keep rare metals in use and out of landfill.",
    },
  },
];
