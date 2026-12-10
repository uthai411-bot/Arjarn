// Island 148 "Register Reef" (Y2, island 11 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Memory up close: addresses, pointers, stack frames, caches, and how a buffer overflow hijacks a program
// Strands: SYS, SEC, PRG. Theme: harbor. Full brief: docs/botopia-islands.json ("148").
//   1. Tutorial (NEW_KIND:predict, predict-output): Text view: a 10-line C function with pointers and an array, with a py2 reference. Predict its printed output.
//   2. Practice (py2, write-program): Build a linked list inside a RAM list (value, next address); walk and print it.
//   3. Twist (py2, write-program): Simulate a 4-line direct-mapped cache for row-by-row and column-by-column array walks; print the hit counts.
//   4. Debug (py2, fix-bug): Copying a 10-byte name into an 8-byte buffer overwrites the saved return address; print the final pc, then add a bounds check so the attack map prints SAFE.
//   5. Boss (py2, mini-project): Run nested calls on a RAM stack with frames; print each frame and return value; the return values drive Nano out of the reef.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

// ---------------------------------------------------------------- 2. linked list in RAM
// "Build" is done by pushing one new node onto the front of a list that already lives in RAM (the
// verifier can only see what is printed, so the new node must be linked in for the walk to show it).

const WALK = (insert: string, start: string, next: string) =>
  `${insert}addr = ${start}\nwhile addr != -1:\n    print(addr, ram[addr])\n    forward()\n    addr = ${next}`;
const PUSH = "ram[spot] = new\nram[spot + 1] = head\n";

// ---------------------------------------------------------------- 3. direct-mapped cache

const CACHE_TAIL =
  '\n\nby_rows = [r * cols + c for r in range(rows) for c in range(cols)]\nby_cols = [r * cols + c for c in range(cols) for r in range(rows)]\nprint("rows", count_hits(by_rows))\nprint("cols", count_hits(by_cols))\nfor r in range(rows):\n    forward()';
const CACHE = (body: string, global = false) =>
  (global ? "cache = [-1, -1, -1, -1]\n\n\n" : "") +
  `def count_hits(order):\n${global ? "" : "    cache = [-1, -1, -1, -1]   # the block each of the 4 lines holds (-1 = empty)\n"}    hits = 0\n${body}    return hits${CACHE_TAIL}`;
const LOOKUP = (find: string, hit: string, store: string) =>
  `    for addr in order:\n        block = addr // size\n        line = ${find}\n        if ${hit}:\n            hits += 1\n        else:\n            ${store}\n`;

// ---------------------------------------------------------------- 4. buffer overflow

const OVERFLOW = (loop: string) =>
  `ram = [0] * 12\nSIZE = 8          # the name buffer is addresses 0 to 7\nRET = 8           # the saved return address sits right after it\nram[RET] = ret\n\n\ndef copy_name(text):\n${loop}\n\n\ncopy_name(name)\npc = ram[RET]     # the function returns: jump to the saved address\nprint("pc", pc)\nif pc == ret:\n    print("SAFE")\n    while not at_flag():\n        forward()\nelse:\n    print("HIJACKED")`;
const COPY_ALL = "    for i in range(len(text)):\n        ram[i] = ord(text[i])";

// ---------------------------------------------------------------- 5. call stack machine

const MACHINE = (call: string, ret: string) =>
  `ram = [0] * 16     # the stack lives here\npc = 0             # address of the next instruction\nsp = 0             # stack pointer: the next free stack cell\na = 0              # the return-value register\nwhile code[pc][0] != "halt":\n    op = code[pc]\n    if op[0] == "call":\n${call}\n    elif op[0] == "ret":\n${ret}\n    else:\n        if op[0] == "add":\n            a += op[1]\n        elif op[0] == "sail":\n            for i in range(a):\n                forward()\n            a = 0\n        elif op[0] == "left":\n            left()\n        elif op[0] == "right":\n            right()\n        pc += 1`;
const CALL_OK = '        ram[sp] = pc + 1\n        print("frame", sp, "ret", pc + 1)\n        sp += 1\n        pc = op[1]';
const RET_OK = '        sp -= 1\n        pc = ram[sp]\n        print("return", a, "to", pc)';

export const ISLAND_148: LevelDef[] = [
  {
    kind: "predict",
    title: "Pointer Pier",
    tag: "Tutorial",
    mission:
      "Welcome to Register Reef, where we dive below Python and look at memory itself! Here is a short C program. In C an array is a row of numbered memory cells, and a pointer is a variable that holds the address of one cell. *p means 'the cell p points at'. Read it line by line and predict the three lines it prints. Open the Python version if you want to see the same steps with addresses as list indexes.",
    learn:
      "A pointer is just an address. p + 2 moves it two cells along (not two bytes), *p reads or writes the cell it points at, p[1] means *(p + 1), and q - p counts the cells between two pointers.",
    view: "text",
    lang: "c",
    program:
      '#include <stdio.h>\n\nint main(void) {\n    int reef[5] = {4, 8, 15, 16, 23};\n    int *p = reef;            /* p points at reef[0] */\n    int *q = &reef[4];        /* q points at reef[4] */\n    p = p + 2;\n    *p = *p + *q;\n    q--;\n    *q = *q * 2;\n    printf("%d %d\\n", reef[2], *q);\n    printf("%d\\n", (int)(q - p));\n    printf("%d\\n", p[1]);\n    return 0;\n}',
    reference:
      "reef = [4, 8, 15, 16, 23]   # memory: the list index is the address\np = 0                       # int *p = reef;\nq = 4                       # int *q = &reef[4];\np = p + 2\nreef[p] = reef[p] + reef[q]\nq = q - 1\nreef[q] = reef[q] * 2\nprint(reef[2], reef[q])\nprint(q - p)\nprint(reef[p + 1])",
    ask: "output",
    heights: [".......", "1111111", "......."],
    objects: [".......", "E.....F", "......."],
    hints: [
      "Keep a little table: the five cells reef[0] to reef[4], and which cell p and q point at. Update it after every line.",
      "After p = p + 2, p points at reef[2] (15). *p = *p + *q adds reef[4] (23) into reef[2]. Then q-- moves q back one cell, to reef[3].",
      "reef[2] becomes 38 and reef[3] becomes 32. q is one cell after p, and p[1] is the cell after p, which is the same cell q points at.",
    ],
    ai: {
      title: "Power with no seat belt",
      body:
        "C lets a program write to any address it can compute, which makes it fast and close to the hardware: operating systems, browsers and game engines are full of C and C++. But nothing stops a pointer from wandering outside its array. Microsoft and the Chrome team have each reported that about 70% of their serious security bugs are memory-safety mistakes like this.",
      question: "Why do so many security bugs come from languages like C and C++?",
      options: [
        "The programmers who use them are careless",
        "The language does not check that a pointer stays inside the memory it should use, so one slip can touch other data",
        "C programs are always slower",
        "They have no way to print numbers",
      ],
      answer: 1,
      why: "Even expert teams make memory mistakes in huge code bases. The language trusts every pointer, so a single wrong address can leak or overwrite data an attacker cares about.",
    },
  },
  {
    kind: "code",
    title: "Linked Lagoon",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["list", "logic", "print", "var"],
    mission:
      "The harbor keeps its boat queue as a linked list inside one RAM list. Every node takes two cells: ram[addr] is the boat's number and ram[addr + 1] is the address of the next node, with -1 meaning 'end of list'. head is the address of the first node. First push a new node at the front: store new at address spot, and point its next cell at the old head. Then walk the list from spot, printing each node's address and value, and Nano sails one tile per node.",
    learn:
      "A linked list needs no neighbours: each node stores the address of the next one. To walk it, start at the head and keep following next pointers until you reach -1 (NULL). To add at the front, point the new node at the old head.",
    ...trails(
      {
        moves: "E5",
        vars: { ram: [17, -1, 42, 8, 99, 99, 5, 2, 23, 0, 0, 0], head: 6, spot: 10, new: 31 },
        out: ["10 31", "6 5", "2 42", "8 23", "0 17"],
      },
      { moves: "S4", vars: { ram: [12, 6, 55, 0, 7, 0, 3, -1, 0, 0], head: 4, spot: 8, new: 64 }, out: ["8 64", "4 7", "0 12", "6 3"] },
      { moves: "N4", vars: { ram: [9, 2, 14, 4, 1, -1, 0, 0], head: 0, spot: 6, new: 30 }, out: ["6 30", "0 9", "2 14", "4 1"] },
    ),
    palette: ["F", "while", "if"],
    par: 7,
    solution: WALK(PUSH, "spot", "ram[addr + 1]"),
    mustFail: [
      // walks the old list: the new node was never pushed
      WALK("", "head", "ram[addr + 1]"),
      // pushes the node but never links it to the old head
      WALK("ram[spot] = new\nram[spot + 1] = -1\n", "spot", "ram[addr + 1]"),
      // treats the list like an array: the next node is "just after" this one
      WALK(PUSH, "spot", "addr + 2 if addr + 2 < len(ram) else -1"),
      // storage order instead of pointer order (and it prints the junk cells too)
      `${PUSH}for addr in range(0, len(ram), 2):\n    print(addr, ram[addr])\n    forward()`,
    ],
    hints: [
      "Draw the RAM as pairs of cells: (value, next). Start at head and follow the next numbers with your finger. Notice the list order is not the storage order, and some cells are junk.",
      "Pushing takes two writes: ram[spot] = new and ram[spot + 1] = head. Then the list starts at spot. Walk with addr = spot and a while loop that stops when addr is -1.",
      "Inside the loop:  print(addr, ram[addr])  then  forward()  then  addr = ram[addr + 1]  (the next pointer lives one cell after the value).",
    ],
    ai: {
      title: "Dangling pointers",
      body:
        "In C a program must free memory itself. If it frees a node but some pointer still holds that address, the pointer 'dangles'. Using it later is a use-after-free bug: the cell may already hold someone else's data. Use-after-free bugs are among the most common serious bugs patched in web browsers.",
      question: "A node is freed, then the program follows an old pointer to it. What can happen?",
      options: [
        "Nothing, freed memory is wiped and locked",
        "It reads or writes whatever now lives at that address, which an attacker may control",
        "The computer refuses to run C",
      ],
      answer: 1,
      why: "Freed memory is quickly reused. A dangling pointer lets old code touch new data, which attackers can arrange on purpose. Memory-safe languages prevent this, for example with garbage collection or Rust's ownership rules.",
    },
  },
  {
    kind: "code",
    title: "Cache Cove",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["list", "comp", "param", "algo"],
    mission:
      "Reading RAM is slow, so the CPU keeps a tiny cache: here just 4 lines, and each line holds one block of size neighbouring words (each map gives its own size). A grid of rows x cols numbers is stored row after row, so cell (r, c) lives at address r * cols + c. The cache is direct-mapped: block = addr // size, and that block may only sit in line block % 4. A hit is when that line already holds the block; otherwise it's a miss and the block is loaded there, kicking out the old one. Finish count_hits(order) and compare walking the grid row by row with walking it column by column.",
    learn:
      "Caches load whole blocks of neighbouring addresses. Walking memory in storage order reuses each block (many hits); jumping a whole row at a time keeps throwing blocks out before they are reused. A direct-mapped cache gives every block exactly one possible line.",
    ...trails(
      { moves: "E8", vars: { rows: 8, cols: 8, size: 4 }, out: ["rows 48", "cols 0"] },
      { moves: "S5", vars: { rows: 5, cols: 4, size: 4 }, out: ["rows 15", "cols 9"] },
      // bigger blocks (size 8): the whole grid fits in the 4 lines, so the order no longer matters
      { moves: "E4", vars: { rows: 4, cols: 8, size: 8 }, out: ["rows 28", "cols 28"] },
    ),
    palette: ["F", "rep", "ifelse", "fn"],
    par: 17,
    starter: CACHE("    # for each address in order: find its block and its line, then count a hit or load the block\n"),
    solution: CACHE(LOOKUP("block % 4", "cache[line] == block", "cache[line] = block")),
    mustFail: [
      CACHE(""),
      // one cache shared by both walks: the column walk starts warm from the row walk
      CACHE(LOOKUP("block % 4", "cache[line] == block", "cache[line] = block"), true),
      // forgets blocks: looks up single addresses, so nothing is ever reused
      CACHE(LOOKUP("addr % 4", "cache[line] == addr", "cache[line] = addr")),
      // an endless cache: every block ever loaded stays, so there are no conflicts
      CACHE(LOOKUP("block % 4", "block in cache", "cache.append(block)")),
      // block size fixed at 4 instead of using size: wrong on the size-8 map
      CACHE(LOOKUP("block % 4", "cache[line] == block", "cache[line] = block").replace("addr // size", "addr // 4")),
    ],
    hints: [
      "Loop over the addresses in order. For each one work out two numbers: which block it is in, and which of the 4 lines that block must use.",
      "block = addr // size and line = block % 4. If cache[line] == block it's a hit (hits += 1). Otherwise it's a miss: store the block in that line.",
      "The body is:  for addr in order:  block = addr // size,  line = block % 4,  if cache[line] == block: hits += 1,  else: cache[line] = block.",
    ],
    ai: {
      title: "When the cache tells secrets",
      body:
        "A hit is much faster than a miss, and that time difference can be measured. In 2018 researchers revealed Spectre and Meltdown: attacks that trick the CPU into touching secret data, then time cache hits to learn what it was. Fixing them took changes to operating systems, browsers and new chip designs.",
      question: "How did Spectre and Meltdown read secrets they were not allowed to see?",
      options: [
        "They guessed passwords very fast",
        "They measured how long memory reads took, because cached data comes back faster",
        "They used AI to read the screen",
        "They unplugged the RAM",
      ],
      answer: 1,
      why: "Speed itself leaked information: which blocks were in the cache revealed the secret values. This is called a side channel, and caches are one of the most famous ones.",
    },
  },
  {
    kind: "code",
    title: "Overflow Jetty",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["list", "string", "logic", "param"],
    mission:
      "Inside a function, an 8-byte name buffer (addresses 0 to 7) sits right next to the saved return address (address 8): the place the CPU jumps back to when the function ends. copy_name copies every byte of the name, however long it is. A 10-byte name like QQQQQQQQZZ writes past the buffer and replaces the return address with 90 (the letter Z), the address of an attacker's code. Run it and read the printed pc. Then add a bounds check: copy at most SIZE bytes and cut the rest, so every map prints SAFE and Nano sails home.",
    learn:
      "A buffer overflow writes past the end of an array into whatever sits next to it in memory. On the stack that is the saved return address, so the attacker chooses where the program jumps. Always copy at most the buffer's size.",
    ...trails(
      { moves: "E5", vars: { name: "PEARL", ret: 40 }, out: ["pc 40", "SAFE"] },
      { moves: "S6", vars: { name: "QQQQQQQQZZ", ret: 52 }, out: ["pc 52", "SAFE"] },
      { moves: "E7", vars: { name: "STARFISH!", ret: 64 }, out: ["pc 64", "SAFE"] },
    ),
    palette: ["F", "while", "ifelse", "fn"],
    par: 16,
    starter: OVERFLOW(COPY_ALL),
    solution: OVERFLOW("    for i in range(min(len(text), SIZE)):\n        ram[i] = ord(text[i])"),
    mustFail: [
      OVERFLOW(COPY_ALL),
      // off by one: index 8 is already the return address
      OVERFLOW("    for i in range(min(len(text), SIZE + 1)):\n        ram[i] = ord(text[i])"),
      OVERFLOW("    for i in range(len(text)):\n        if i <= SIZE:\n            ram[i] = ord(text[i])"),
      // only blocks the one attack it has seen (10 bytes), not every name that is too long
      OVERFLOW("    if len(text) == 10:\n        text = text[:SIZE]\n    for i in range(len(text)):\n        ram[i] = ord(text[i])"),
    ],
    hints: [
      "Run it. PEARL is fine, but QQQQQQQQZZ prints pc 90: the copy loop wrote 10 bytes into a buffer that holds only 8. Which line decides how many bytes are copied?",
      "The loop runs len(text) times. It must stop after SIZE bytes, even when the name is longer. Careful: address 8 is already the return address, so the last safe index is 7.",
      "Change the loop to  for i in range(min(len(text), SIZE)):  so it copies at most 8 bytes (this is what strncpy-style copies do).",
    ],
    ai: {
      title: "The worm that crawled through a buffer",
      body:
        "In 1988 the Morris worm spread across the early internet. One of its tricks was exactly this level: it sent a too-long message to a server program that used gets(), which copies with no size limit, and overwrote the return address. Today stack canaries, address randomisation and non-executable stacks make this harder, but the real fix is code that never writes out of bounds.",
      question: "What is the most reliable defence against buffer overflows?",
      options: [
        "Hope nobody sends a long name",
        "Check sizes on every copy, or use a memory-safe language that checks bounds for you",
        "Make the buffer a little bigger",
        "Only block the attack strings you have already seen",
      ],
      answer: 1,
      why: "A bigger buffer or a blocklist only moves the problem: attackers just send a longer or different input. A bounds check (or a language that always does it) stops every too-long input.",
    },
  },
  {
    kind: "code",
    title: "Stack Harbor Escape",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["list", "logic", "algo", "var"],
    mission:
      "Boss! Nano's escape route is a toy CPU program in code. Each instruction is a list: [\"add\", n] adds n to the register a, [\"sail\"] moves Nano forward a tiles then sets a to 0, [\"left\"] and [\"right\"] turn, and [\"halt\"] stops. Functions call each other, so finish the two missing instructions using a stack in ram. [\"call\", addr]: push a frame holding the return address pc + 1 at ram[sp], print \"frame\", sp, \"ret\", pc + 1, add 1 to sp, then jump to addr. [\"ret\"]: pop the top frame into pc and print \"return\", a, \"to\", pc. The return values in a then drive Nano out of the reef.",
    learn:
      "Every call pushes a stack frame with its return address, and every return pops the newest frame. That is why one function can be called from many places and nested calls still come back in the right order. The return value travels back in a register.",
    ...trails(
      {
        moves: "E3 N2",
        vars: { code: [["call", 6], ["sail"], ["left"], ["call", 9], ["sail"], ["halt"], ["add", 1], ["call", 9], ["ret"], ["add", 2], ["ret"]] },
        out: ["frame 0 ret 1", "frame 1 ret 8", "return 3 to 8", "return 3 to 1", "frame 0 ret 4", "return 2 to 4"],
      },
      {
        moves: "S2 E4 S3",
        vars: {
          code: [
            ["call", 9], ["sail"], ["left"], ["call", 11], ["sail"], ["right"], ["call", 16], ["sail"], ["halt"],
            ["add", 2], ["ret"], ["add", 1], ["call", 14], ["ret"], ["call", 16], ["ret"], ["add", 3], ["ret"],
          ],
        },
        out: [
          "frame 0 ret 1", "return 2 to 1", "frame 0 ret 4", "frame 1 ret 13", "frame 2 ret 15", "return 4 to 15",
          "return 4 to 13", "return 4 to 4", "frame 0 ret 7", "return 3 to 7",
        ],
      },
      {
        moves: "N3 E3",
        vars: { code: [["call", 6], ["sail"], ["right"], ["call", 6], ["sail"], ["halt"], ["add", 1], ["call", 10], ["call", 10], ["ret"], ["add", 1], ["ret"]] },
        out: [
          "frame 0 ret 1", "frame 1 ret 8", "return 2 to 8", "frame 1 ret 9", "return 3 to 9", "return 3 to 1",
          "frame 0 ret 4", "frame 1 ret 8", "return 2 to 8", "frame 1 ret 9", "return 3 to 9", "return 3 to 4",
        ],
      },
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 27,
    starter: MACHINE("        pc += 1    # TODO: push a frame, then jump", "        pc += 1    # TODO: pop the frame, then jump back"),
    solution: MACHINE(CALL_OK, RET_OK),
    mustFail: [
      MACHINE("        pc += 1", "        pc += 1"),
      // one fixed return slot instead of a stack: a nested call overwrites it
      MACHINE('        ram[0] = pc + 1\n        print("frame", 0, "ret", pc + 1)\n        pc = op[1]', '        pc = ram[0]\n        print("return", a, "to", pc)'),
      // saves the call itself as the return address, so ret runs the call again
      MACHINE('        ram[sp] = pc\n        print("frame", sp, "ret", pc)\n        sp += 1\n        pc = op[1]', RET_OK),
      // pops in the wrong order: reads the free cell above the top frame
      MACHINE(CALL_OK, '        pc = ram[sp]\n        sp -= 1\n        print("return", a, "to", pc)'),
    ],
    hints: [
      "Run the starter: call and ret just step to the next line, so Nano never sails. A call must remember where to come back to (pc + 1) before it jumps, and nested calls need a whole stack of those.",
      "call: ram[sp] = pc + 1, print the frame, sp += 1, pc = op[1]. ret is the mirror image: move sp down first, then read the return address from ram[sp].",
      "ret:  sp -= 1,  pc = ram[sp],  print(\"return\", a, \"to\", pc). Don't add 1 to pc after a ret: the saved address already points at the next instruction.",
    ],
    ai: {
      title: "Rewrite it in a safe language?",
      body:
        "Memory-safe languages such as Rust, Go, Java, C# and Python check bounds and manage memory for you. Google reported that as Android wrote new code in memory-safe languages, memory-safety bugs fell from 76% of its vulnerabilities in 2019 to 24% in 2024, and in 2024 the US government urged software makers to move that way. But billions of lines of C and C++ still run the world, and AI tools are now used both to find memory bugs and, if unchecked, to write new ones.",
      question: "A team has a huge, working C program. What should they do about memory safety?",
      options: [
        "Rewrite everything in Rust at once",
        "Write new parts in a memory-safe language and add checks and testing to the old code",
        "Change nothing: it works today",
        "Let an AI rewrite it and ship without review",
      ],
      answer: -1,
      whyEach: [
        "Bold and sometimes right for small, risky parts, but a full rewrite of a huge program is slow and can add new bugs.",
        "This is what many teams, including Android, actually do: new code is safe by default and old code gets fuzzing, sanitizers and review.",
        "Working today is not the same as safe: attackers look for the overflow nobody has found yet.",
        "AI can speed up translation and bug finding, but its code still needs tests and human review before it ships.",
      ],
      why: "There is no single right answer, but safe-by-default new code plus careful testing of old code is a common, realistic plan.",
    },
  },
];
