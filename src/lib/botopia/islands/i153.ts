// Island 153 "Paging Plateau" (Y3, island 2 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Virtual memory: pages and frames, address translation, TLBs, multi-level page tables and page replacement
// Strands: SYS, ALG. Theme: mine. Full brief: docs/botopia-islands.json ("153").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: page size 256; addresses 1000, 513 and 4095. Predict (page, offset) pairs.
//   2. Practice (py2, write-program): Translate 12 addresses with a 4-entry TLB (LRU) in front of a page table; print hits, misses and physical addresses.
//   3. Twist (py2, write-program): Count page faults for FIFO, LRU and optimal on 3 reference strings with 3 frames.
//   4. Debug (py2, fix-bug): A FIFO simulator evicts the newest page; fix it, then print faults for 3 and 4 frames on the classic string to show the anomaly.
//   5. Boss (py2, mini-project): Translate addresses through a two-level table (bits via // and %, or bit operators after the upgrade); invalid pages print FAULT; valid ones give Nano's steps.
//
// Notes on how the briefs were built:
// - py2 maps carry plain JSON data, which has no None and only text keys, so the page tables are lists of
//   numbers with -1 meaning "not present".
// - Practice: Nano walks one step down the mine for every TLB miss (a miss costs a trip to the page table).
// - Twist: the 3 reference strings are the 3 maps (one string each, 3 frames); Nano then follows a winding
//   tunnel with a ready-made walker, so the work is in the three algorithms.
// - Debug: the classic string is map 1; the other maps add a string without the anomaly and a relabelled
//   classic string. The verdict sends Nano left (ANOMALY) or right (NORMAL) at a T-junction.
// - Boss: 12-bit addresses, so each hex digit is one part: outer index, inner index, offset (16-byte pages).
//   Physical memory (ram) is one 16-letter string per frame, and the letter at the physical address is
//   Nano's step (F forward, L left, R right).
import type { LevelDef } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- Practice: TLB in front of a page table

const TLB_LOOP = (hit: string, evict: string, phys = "frame * page_size + offset") =>
  `tlb = {}\nhits = 0\nmisses = 0\nfor addr in addrs:\n    page = addr // page_size\n    offset = addr % page_size\n    if page in tlb:\n        hits += 1\n        ${hit}\n        print("HIT", ${phys})\n    else:\n        misses += 1\n        frame = table[page]\n        if len(tlb) == 4:\n            ${evict}\n        print("MISS", ${phys})\n        forward()\n    tlb[page] = frame\nprint("hits", hits, "misses", misses)`;
const HIT_LRU = "frame = tlb.pop(page)";
const HIT_FIFO = "frame = tlb[page]";
const EVICT_OLDEST = "del tlb[list(tlb)[0]]";
const EVICT_NEWEST = "del tlb[list(tlb)[-1]]";

/** a straight mine corridor: one step per TLB miss */
function tlbMap(pageSize: number, table: number[], addrs: number[]): TrailSpec {
  const tlb: number[] = []; // pages, least recently used first
  const out: string[] = [];
  let hits = 0;
  for (const a of addrs) {
    const page = Math.floor(a / pageSize);
    const phys = table[page] * pageSize + (a % pageSize);
    if (tlb.includes(page)) {
      hits++;
      tlb.splice(tlb.indexOf(page), 1);
      out.push(`HIT ${phys}`);
    } else {
      if (tlb.length === 4) tlb.shift();
      out.push(`MISS ${phys}`);
    }
    tlb.push(page);
  }
  const misses = addrs.length - hits;
  out.push(`hits ${hits} misses ${misses}`);
  return { moves: `E${misses}`, vars: { page_size: pageSize, table, addrs }, out };
}

// ---------------------------------------------------------------- Twist: FIFO, LRU and optimal

const FIFO_FN =
  "from collections import deque\n\ndef fifo(refs, n):\n    frames = deque()\n    faults = 0\n    for p in refs:\n        if p not in frames:\n            faults += 1\n            if len(frames) == n:\n                frames.popleft()\n            frames.append(p)\n    return faults";
const LRU_FN = (hit: string) =>
  `def lru(refs, n):\n    frames = []\n    faults = 0\n    for p in refs:\n        if p in frames:\n            ${hit}\n        else:\n            faults += 1\n            if len(frames) == n:\n                frames.pop(0)\n        frames.append(p)\n    return faults`;
const LRU_HIT = "frames.remove(p)";
const OPT_FN = (never: string, far0 = "-1") =>
  `def opt(refs, n):\n    frames = []\n    faults = 0\n    for i in range(len(refs)):\n        p = refs[i]\n        if p in frames:\n            continue\n        faults += 1\n        if len(frames) == n:\n            rest = refs[i + 1:]\n            victim = frames[0]\n            far = ${far0}\n            for q in frames:\n                d = rest.index(q) if q in rest else ${never}\n                if d > far:\n                    far = d\n                    victim = q\n            frames.remove(victim)\n        frames.append(p)\n    return faults`;
const WALKER = "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()";
const REPORT = 'print("FIFO", fifo(refs, 3))\nprint("LRU", lru(refs, 3))\nprint("OPT", opt(refs, 3))';
const TWIST = (lru: string, opt: string) => `${FIFO_FN}\n\n${lru}\n\n${opt}\n\n${REPORT}\n\n${WALKER}`;

function twistMap(moves: string, refs: number[], fifo: number, lru: number, opt: number): TrailSpec {
  return { moves, vars: { refs }, out: [`FIFO ${fifo}`, `LRU ${lru}`, `OPT ${opt}`] };
}

// ---------------------------------------------------------------- Debug: Belady's anomaly

const BELADY = (evict: string, fault = "faults += 1\n            if len(frames) == n:") =>
  `from collections import deque\n\ndef fifo_faults(refs, n):\n    frames = deque()\n    faults = 0\n    for p in refs:\n        if p not in frames:\n            ${fault}\n                ${evict}\n            frames.append(p)\n    return faults\n\nf3 = fifo_faults(refs, 3)\nf4 = fifo_faults(refs, 4)\nprint("3 frames", f3, "faults")\nprint("4 frames", f4, "faults")\nanomaly = f4 > f3\nif anomaly:\n    print("ANOMALY")\nelse:\n    print("NORMAL")\nwhile path_ahead():\n    forward()\nif anomaly:\n    left()\nelse:\n    right()\nwhile not at_flag():\n    forward()`;
// the realistic "fix" that turns FIFO into LRU: refresh a page when it is used again
const BELADY_LRU =
  'from collections import deque\n\ndef fifo_faults(refs, n):\n    frames = deque()\n    faults = 0\n    for p in refs:\n        if p in frames:\n            frames.remove(p)\n        else:\n            faults += 1\n            if len(frames) == n:\n                frames.popleft()\n        frames.append(p)\n    return faults\n\nf3 = fifo_faults(refs, 3)\nf4 = fifo_faults(refs, 4)\nprint("3 frames", f3, "faults")\nprint("4 frames", f4, "faults")\nanomaly = f4 > f3\nif anomaly:\n    print("ANOMALY")\nelse:\n    print("NORMAL")\nwhile path_ahead():\n    forward()\nif anomaly:\n    left()\nelse:\n    right()\nwhile not at_flag():\n    forward()';

/** a T-junction: ANOMALY = left (north) to the flag, NORMAL = right (south) */
function junction(refs: number[], f3: number, f4: number, a: number, b: number): TrailSpec {
  const anomaly = f4 > f3;
  return {
    moves: anomaly ? `E${a} N${b}` : `E${a} S${b}`,
    branches: [{ at: a, moves: anomaly ? "S2" : "N2" }],
    vars: { refs },
    out: [`3 frames ${f3} faults`, `4 frames ${f4} faults`, anomaly ? "ANOMALY" : "NORMAL"],
  };
}

// ---------------------------------------------------------------- Boss: a two-level page table

const OUTER = [-1, 0, -1, 1, -1, -1, 2, -1, -1, -1, 3, -1, -1, -1, -1, -1];
const INNER = [
  [-1, -1, 5, -1, -1, -1, -1, -1, -1, 1, -1, -1, -1, -1, -1, -1],
  [4, -1, -1, -1, -1, 3, -1, -1, -1, -1, -1, -1, 2, -1, -1, -1],
  [-1, -1, -1, -1, -1, -1, -1, 6, -1, -1, -1, -1, -1, -1, -1, -1],
  [-1, -1, -1, 0, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 7, -1],
];
const RAM = [
  "LFRRLRRFFFLRRRFR",
  "LFLRLFLRLRLRFFRF",
  "RFRLLRFFFLFLRLRL",
  "RFRFLRFLLLLRFFLR",
  "LLFLRRLLRRRFLFRF",
  "FFLFRLRRFLLRFLLR",
  "FLLRFRRRFLRFFRRL",
  "FRLRFFFFLRRFRRFL",
];
const STEP_FN = 'def step(letter):\n    if letter == "F":\n        forward()\n    elif letter == "L":\n        left()\n    else:\n        right()';
const TRANSLATE = (o: { split?: string; check?: string; phys?: string } = {}) =>
  `def translate(addr):\n    ${o.split ?? "hi = addr // 256\n    mid = addr // 16 % 16"}\n    offset = addr % 16\n    t = outer[hi]\n    if t == -1:\n        return -1\n    frame = inner[t][mid]\n    ${o.check ?? "if frame == -1:\n        return -1\n    "}return ${o.phys ?? "frame * 16 + offset"}`;
const BOSS_LOOP =
  'for addr in addrs:\n    phys = translate(addr)\n    if phys == -1:\n        print(addr, "FAULT")\n    else:\n        letter = ram[phys // 16][phys % 16]\n        print(addr, "->", phys, letter)\n        step(letter)';
const BOSS = (translate: string) => `${STEP_FN}\n\n${translate}\n\n${BOSS_LOOP}`;

/** the map follows the letters the correct translation reads, so a wrong translation walks Nano off the road */
function bossMap(addrs: number[]): TrailSpec {
  const DIRS = ["N", "E", "S", "W"];
  let d = 1;
  const legs: Array<[string, number]> = [];
  const out: string[] = [];
  for (const a of addrs) {
    const t = OUTER[a >> 8];
    const frame = t === -1 ? -1 : INNER[t][(a >> 4) & 15];
    if (frame === -1) {
      out.push(`${a} FAULT`);
      continue;
    }
    const phys = frame * 16 + (a & 15);
    const letter = RAM[frame][a & 15];
    out.push(`${a} -> ${phys} ${letter}`);
    if (letter === "L") d = (d + 3) % 4;
    else if (letter === "R") d = (d + 1) % 4;
    else if (legs.length && legs[legs.length - 1][0] === DIRS[d]) legs[legs.length - 1][1]++;
    else legs.push([DIRS[d], 1]);
  }
  if (!legs.length || legs[0][0] !== "E") throw new Error("boss map: the first step must be F (Nano starts facing east)");
  return { moves: legs.map(([dir, n]) => `${dir}${n}`).join(" "), vars: { outer: OUTER, inner: INNER, ram: RAM, addrs }, out };
}

export const ISLAND_153: LevelDef[] = [
  {
    kind: "predict",
    title: "Split the Address",
    tag: "Tutorial",
    theme: "mine",
    mission:
      "Welcome to Paging Plateau! The mine's memory is cut into pages of 256 bytes. Every address a program uses is really two numbers: which page, and how far into that page. Read the program and predict exactly what it prints.",
    learn:
      "A virtual address splits into a page number and an offset: page = address // page_size and offset = address % page_size. The offset never changes during translation; only the page is looked up.",
    view: "py2",
    program:
      "PAGE = 256\n\nfor addr in [1000, 513, 4095]:\n    page = addr // PAGE\n    offset = addr % PAGE\n    print(page, offset)",
    ask: "output",
    hints: [
      "// counts how many whole pages fit before the address; % is what is left over inside the page.",
      "1000: three pages are 768 bytes and four would be 1024, so the page is 3. What is 1000 - 768?",
      "1000 is page 3, offset 232. 513 is 2 * 256 + 1. 4095 is the very last byte of page 15, because 16 * 256 = 4096.",
    ],
    ai: {
      title: "Where your open tabs live",
      body:
        "Every running program gets its own virtual address space, cut into pages. When RAM is full, the operating system moves pages nobody used lately to the disk (the swap file on Linux and macOS, the page file on Windows) and brings them back when they are needed.",
      question: "Your laptop crawls after you open 60 browser tabs. What is the most likely reason?",
      options: [
        "The tabs no longer fit in RAM, so pages keep moving to and from the much slower disk",
        "The screen has too many pixels to draw",
        "The internet connection is shared between the tabs",
      ],
      answer: 0,
      why: "Once the pages in use no longer fit in RAM, the computer spends its time copying pages between RAM and disk instead of doing your work.",
    },
    heights: ["111111", "1....1", "111111", "......", ".11..."],
    objects: ["E.....", ".....F", "......", "......", ".P...."],
  },
  {
    kind: "code",
    title: "The Shortcut Book",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["dict", "algo", "var"],
    mission:
      "The page table lives deep in the mine, so the CPU keeps a tiny shortcut book: a TLB with room for 4 pages. For each address, split it, then look in the TLB. HIT: use the frame it remembers (that entry is now the most recently used). MISS: read table[page], evict the least recently used entry if the book is full, and walk one step (forward()) down to the table. Print HIT or MISS with the physical address, then the totals.",
    learn:
      "A TLB caches recent page-to-frame translations. A hit skips the page-table walk; a miss pays for it. With LRU, every use makes an entry the newest again, so the entry evicted is the one unused for longest.",
    ...trails(
      tlbMap(256, [5, 9, 2, 7, 0, 3, 8, 1], [933, 845, 458, 792, 549, 48, 955, 1053, 365, 787, 556, 990]),
      tlbMap(512, [3, 0, 6, 1, 7, 2], [428, 583, 246, 1116, 1970, 60, 2174, 228, 575, 2966, 50, 1250]),
      tlbMap(1024, [4, 1, 6, 0, 2, 7, 3], [2143, 2320, 5713, 1882, 2343, 6385, 631, 2418, 5331, 1408, 3834, 4247]),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 19,
    starter:
      '# page_size, table (table[page] is its frame) and addrs come with the map\ntlb = {}    # page -> frame, at most 4 entries, least recently used first\nhits = 0\nmisses = 0\nfor addr in addrs:\n    page = addr // page_size\n    offset = addr % page_size\n    # HIT:  count it and take the frame from the TLB (it becomes the newest entry)\n    # MISS: count it, frame = table[page], evict the least recently used entry if there are 4,\n    #       and forward() one step down to the page table\n    # print HIT or MISS and the physical address\nprint("hits", hits, "misses", misses)',
    solution: TLB_LOOP(HIT_LRU, EVICT_OLDEST),
    mustFail: [
      // FIFO, not LRU: reading tlb[page] and writing it back keeps the entry in its old place
      TLB_LOOP(HIT_FIFO, EVICT_OLDEST),
      // evicts the most recently added page instead of the least recently used one
      TLB_LOOP(HIT_LRU, EVICT_NEWEST),
      // forgets to scale the frame number into an address
      TLB_LOOP(HIT_LRU, EVICT_OLDEST, "frame + offset"),
    ],
    hints: [
      "A Python dict keeps its keys in the order they were added, so the first key can be the least recently used page, if every hit moves its page to the end.",
      "Moving a page to the end: frame = tlb.pop(page), then tlb[page] = frame again. Writing tlb[page] = frame on its own does NOT move an existing key. The oldest key is list(tlb)[0].",
      "Physical address = frame * page_size + offset. On a hit: frame = tlb.pop(page). On a miss: frame = table[page], and if len(tlb) == 4: del tlb[list(tlb)[0]]. After either branch: tlb[page] = frame.",
    ],
    ai: {
      title: "How much slower is the disk?",
      body:
        "Reading RAM takes roughly 100 nanoseconds. A random read from an SSD takes roughly 10 to 100 microseconds, and from a spinning hard disk about 10 milliseconds. A TLB hit is faster still: it saves even the page-table reads in RAM.",
      question: "About how many RAM reads fit in the time of one random SSD read of 100 microseconds?",
      options: ["About 10", "About 1,000", "About 1,000,000"],
      answer: 1,
      why: "100 microseconds / 100 nanoseconds = 1,000. That is why one page fault to disk costs as much as a thousand normal memory reads, and why a full RAM feels so slow.",
    },
  },
  {
    kind: "code",
    title: "Three Ways to Choose",
    tag: "Twist",
    theme: "mine",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["list", "algo", "module"],
    mission:
      "Only 3 frames of RAM are free, and refs is the order pages are used. FIFO is written for you. Write lru (evict the page unused for longest) and opt (evict the page whose next use is furthest away, or never comes). Print the faults of all three; Nano's walker then leads it out of the tunnel.",
    learn:
      "Replacement policy changes the fault count. OPT (Belady's optimal) evicts the page needed furthest in the future, so nothing can beat it; it needs the future, so real systems approximate it with LRU, which looks at the past.",
    ...trails(
      twistMap("E2 N2 E3 S3 E1", [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1], 15, 12, 9),
      twistMap("S2 E4 N1", [2, 3, 2, 1, 5, 2, 4, 5, 3, 2, 5, 2], 9, 7, 6),
      twistMap("E3 S2 W1 S2 E3", [1, 2, 3, 1, 4, 1, 5, 2, 1, 6, 3, 1], 10, 8, 7),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 53,
    starter: `${FIFO_FN}\n\ndef lru(refs, n):\n    # like fifo, but a page that is used again becomes the newest\n    return 0\n\ndef opt(refs, n):\n    # on a fault with full frames, evict the page whose next use is furthest away\n    # (a page that is never used again is the best victim)\n    return 0\n\n${REPORT}\n\n${WALKER}`,
    solution: TWIST(LRU_FN(LRU_HIT), OPT_FN("len(rest)")),
    mustFail: [
      // "LRU" that never refreshes a page on a hit is just FIFO again
      TWIST(LRU_FN("pass"), OPT_FN("len(rest)")),
      // a page that is never used again treated as needed soonest, the opposite of the truth
      TWIST(LRU_FN(LRU_HIT), OPT_FN("-1", "-2")),
      // looks at the past instead of the future: evicts the page used longest ago (that is LRU, not OPT)
      TWIST(LRU_FN(LRU_HIT), OPT_FN("len(rest)").replace("rest = refs[i + 1:]", "rest = refs[:i][::-1]")),
    ],
    hints: [
      "Trace the first string by hand for a few steps: write the 3 frames after every page and mark each fault. LRU and OPT only differ from FIFO in WHICH page leaves.",
      "lru: keep frames in order of last use; on a hit, frames.remove(p) and append it again. opt: on a fault with full frames, look at rest = refs[i + 1:] and find, for each page in frames, where it next appears.",
      "In opt, the distance is rest.index(q) if q in rest else len(rest), so a page never used again counts as furthest. Evict the page with the biggest distance: frames.remove(victim).",
    ],
    ai: {
      title: "Thrashing",
      body:
        "In 1968 Peter Denning described the working set: the pages a program is actively using. If the working sets of all running programs do not fit in RAM, nearly every access faults and the machine spends its time moving pages. This is called thrashing.",
      question: "A computer is thrashing. Which change helps most?",
      options: [
        "A faster processor",
        "Closing programs or adding RAM, so the working sets fit",
        "A brighter screen",
      ],
      answer: 1,
      why: "The processor is mostly waiting for the disk. Only making the active pages fit in RAM removes the waiting.",
    },
  },
  {
    kind: "code",
    title: "More Frames, More Faults?",
    tag: "Debug",
    theme: "mine",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["module", "algo", "logic"],
    mission:
      "Bolt's FIFO simulator should show a famous surprise: on the classic string, 4 frames can fault MORE than 3. But it evicts the wrong page, so the numbers come out wrong and Nano turns the wrong way. Find the bug and fix it. Print ANOMALY when 4 frames fault more, and Nano takes the left tunnel.",
    learn:
      "FIFO evicts the page that came in FIRST (the oldest), never the newest. And with FIFO, more frames can mean more faults: Belady's anomaly (1969). LRU and OPT never do this.",
    ...trails(
      junction([1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], 9, 10, 3, 3),
      junction([2, 3, 2, 1, 5, 2, 4, 5, 3, 2, 5, 2], 9, 6, 2, 3),
      junction([3, 2, 1, 0, 3, 2, 4, 3, 2, 1, 0, 4, 3], 10, 11, 4, 2),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 28,
    starter: BELADY("frames.pop()"),
    solution: BELADY("frames.popleft()"),
    mustFail: [
      BELADY("frames.pop()"),
      // "fix" that refreshes pages on a hit: that is LRU, which never shows the anomaly
      BELADY_LRU,
      // counts a fault only when a page must be evicted, so the first loads are missing
      BELADY("frames.popleft()", "if len(frames) == n:\n                faults += 1"),
    ],
    hints: [
      "Trace the classic string with 3 frames: after 1, 2, 3 the frames are full. Page 4 arrives: which page SHOULD leave in FIFO, and which does the code remove?",
      "A deque has two ends. append adds on the right, so the oldest page sits on the left. pop() takes from the right: that is the page that arrived last.",
      "Change frames.pop() to frames.popleft(). Then the classic string gives 9 faults with 3 frames and 10 with 4.",
    ],
    ai: {
      title: "AI models need memory too",
      body:
        "A language model's weights must be in memory while it runs. 7 billion weights at 16 bits (2 bytes) each need about 14 GB. On a laptop with 8 GB of RAM the pages keep swapping and the model crawls, so people quantise: storing each weight in fewer bits.",
      question: "The same 7-billion-weight model is stored at 4 bits per weight. About how much memory do the weights need?",
      options: ["About 3.5 GB", "About 14 GB", "About 28 GB"],
      answer: 0,
      why: "4 bits is half a byte, and 7 billion * 0.5 bytes = 3.5 GB. Small enough to fit in RAM, which matters more for speed than almost anything else.",
    },
  },
  {
    kind: "code",
    title: "Two Levels Down",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["list", "algo", "param"],
    mission:
      "Final boss! Addresses have 12 bits: the top 4 pick an entry in outer, the middle 4 an entry in that inner table, the low 4 are the offset in a 16-byte frame (in hex, 0x3A7 is outer 3, inner 10, offset 7). -1 anywhere means FAULT. Write translate(addr); the loop prints each result and Nano takes the step stored at that physical address.",
    learn:
      "A two-level page table splits the page number in two: the outer index picks an inner table, the inner index picks the frame. Unused regions need no inner table at all, which saves memory, and a -1 at either level is a page fault.",
    ...trails(
      bossMap([0xaeb, 0x195, 0x2c4, 0x301, 0x3c8, 0x1a3, 0xae0, 0x308, 0x353, 0x128]),
      bossMap([0x35d, 0x121, 0x36e, 0x352, 0x35d, 0xa31, 0xf00, 0x194, 0x195, 0x19c, 0xae6]),
      bossMap([0x605, 0xaeb, 0x3cf, 0x356, 0x191, 0x5a1, 0xae1, 0x120, 0x670, 0x30a, 0xa59, 0x670, 0x120]),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 26,
    starter: `# outer: 16 numbers, -1 = no inner table, otherwise an index into inner\n# inner: a list of inner tables, 16 frame numbers each (-1 = page not in RAM)\n# ram:   one 16-letter string per frame; the letter is Nano's step\n\n${STEP_FN}\n\ndef translate(addr):\n    # split addr: outer index (top 4 bits), inner index (middle 4), offset (low 4)\n    # return the physical address, or -1 for a page fault\n    return -1\n\n${BOSS_LOOP}`,
    solution: BOSS(TRANSLATE()),
    mustFail: [
      // the two indexes swapped
      BOSS(TRANSLATE({ split: "hi = addr // 16 % 16\n    mid = addr // 256" })),
      // only the outer level is checked: a missing page reads frame -1
      BOSS(TRANSLATE({ check: "" })),
      // forgets to scale the frame number by the frame size
      BOSS(TRANSLATE({ phys: "frame + offset" })),
    ],
    hints: [
      "Start with the split. 16 * 16 = 256, so the outer index is addr // 256, the offset is addr % 16, and the inner index is what lies between.",
      "Inner index: addr // 16 % 16 (or with bit operators: addr >> 4 & 15; the outer index is addr >> 8 and the offset addr & 15). Then t = outer[hi] and frame = inner[t][mid].",
      "Return -1 if t == -1, and also if frame == -1 (both levels can fault). Otherwise return frame * 16 + offset.",
    ],
    ai: {
      title: "Paging for AI chatbots",
      body:
        "When a chatbot answers many people at once, each conversation keeps a growing cache in GPU memory. In 2023 the vLLM project's PagedAttention stored that cache in fixed-size blocks with a block table, exactly like pages and a page table, and so wasted far less memory and served more users on the same GPU.",
      question: "Your laptop slows down when it runs an AI model locally. Would you rather run AI on your own device or in the cloud?",
      options: [
        "On my device: my data stays with me, even if it is slower",
        "In the cloud: big servers have the memory, so it is fast",
        "It depends on the task and how private the data is",
      ],
      answer: -1,
      why: "Both choices trade something. Local AI keeps data private but is limited by your RAM; cloud AI is fast but your data travels to someone else's computer.",
      whyEach: [
        "Privacy and offline use are real benefits, but a model that does not fit in RAM swaps and becomes very slow.",
        "Servers with large memory run big models quickly, but you must trust the provider with what you type.",
        "Many people choose per task: private notes on the device, heavy questions in the cloud.",
      ],
    },
  },
];
