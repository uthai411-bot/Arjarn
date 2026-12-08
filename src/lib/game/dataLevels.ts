// Data & Network Island: Grade 4 "data and networks" skills (binary numbers, pixel
// pictures, routing packets across a network). Pure data + pure logic, no React, so
// scripts/verify-data-levels.mjs can prove every level before it ships.
import type { Line } from "./robotLevels";

export type BitsLook = "cards" | "bulbs";

export type NetNodeKind = "home" | "computer" | "router" | "school" | "library" | "grandma";

export interface NetNode {
  id: string;
  name: Line;
  kind: NetNodeKind;
  /** Integer position inside the NETWORK_VIEW box. */
  x: number;
  y: number;
}

export interface Network {
  nodes: NetNode[];
  /** Cables (undirected). */
  links: [string, string][];
  /** Cables (also listed in `links`) that are cut: drawn, but packets can't use them. */
  broken?: [string, string][];
}

/** Coordinate box every network is drawn in. */
export const NETWORK_VIEW = { width: 600, height: 400 } as const;

/** One task inside a level. A level is a short sequence of these. */
export type DataPhase =
  | {
      /** Turn cards over / switch bulbs on until the shown values add up to `target`. */
      kind: "make";
      look: BitsLook;
      /** Place values, biggest first (powers of two). */
      bits: number[];
      target: number;
      prompt: Line;
    }
  | {
      /** Read a lit-bulb pattern and pick the number it stands for. */
      kind: "read";
      bits: number[];
      /** 1 = lit, same order as `bits`. */
      pattern: (0 | 1)[];
      choices: number[];
      prompt: Line;
    }
  | {
      /** Colour the grid from run-length codes (white first, then black, taking turns). */
      kind: "pixels";
      name: Line;
      width: number;
      codes: number[][];
      /** The picture the codes decode to: "#" black, "." white. Proven by the verifier. */
      picture: string[];
      prompt: Line;
    }
  | {
      /** Move the packet node-to-node along cables from `from` to `to`. */
      kind: "route";
      network: Network;
      from: string;
      to: string;
      /** Fewest hops avoiding broken cables (BFS); proven by the verifier. */
      optimalHops: number;
      prompt: Line;
    }
  | {
      /** Packets arrived out of order: tap them in number order to rebuild the message. */
      kind: "packets";
      /** Words in the correct order; packet number = index + 1. */
      words: string[];
      /** Arrival order, as indexes into `words`. A real shuffle; proven by the verifier. */
      arrival: number[];
      /** Show packet numbers as 3 bulbs (4·2·1) instead of digits. */
      binaryLabels: boolean;
      /** The rebuilt message, read out at the end. */
      message: Line;
      prompt: Line;
    };

export interface DataLevelData {
  id: string;
  title: Line;
  /** 1 (easiest) to 5 (boss). Must never go down from one level to the next. */
  difficulty: 1 | 2 | 3 | 4 | 5;
  boss?: boolean;
  intro: Line;
  /** One line about the rules, shown on the intro card. */
  detail: Line;
  win: Line;
  /** The one idea this level teaches, shown on the win screen. */
  lesson: Line;
  /** Hint ladder: nudge → the pattern → the answer. Hint 3 contains "{answer}", filled live. */
  hints: [Line, Line, Line];
  phases: DataPhase[];
}

// ── pure helpers ─────────────────────────────────────────────────────────────

/** Sum of the place values that are switched on. */
export function bitsValue(bits: number[], on: boolean[]): number {
  return bits.reduce((sum, b, i) => sum + (on[i] ? b : 0), 0);
}

/** Which place values make `n` (greedy, biggest first). */
export function toBits(n: number, bits: number[]): boolean[] {
  let rest = n;
  return bits.map((b) => {
    if (rest >= b) {
      rest -= b;
      return true;
    }
    return false;
  });
}

/** Fewest flips from all-off: one per place value that must be on. */
export function fewestFlips(bits: number[], target: number): number {
  return toBits(target, bits).filter(Boolean).length;
}

/** Decode one run-length row (white, black, white, …) into cells; true = black. */
export function decodeRow(code: number[]): boolean[] {
  const cells: boolean[] = [];
  code.forEach((run, i) => {
    for (let k = 0; k < run; k++) cells.push(i % 2 === 1);
  });
  return cells;
}

/** Encode a row of cells as run lengths, always starting with a white run (may be 0). */
export function encodeRow(cells: boolean[]): number[] {
  const code: number[] = [];
  let colour = false;
  let run = 0;
  for (const c of cells) {
    if (c === colour) {
      run += 1;
    } else {
      code.push(run);
      colour = c;
      run = 1;
    }
  }
  code.push(run);
  return code;
}

/** "#" / "." rows → cells; true = black. */
export function pictureCells(picture: string[]): boolean[][] {
  return picture.map((row) => [...row].map((ch) => ch === "#"));
}

/** Black runs of a row as 1-based [first, last] column ranges. */
export function blackRanges(code: number[]): [number, number][] {
  const ranges: [number, number][] = [];
  let col = 1;
  code.forEach((run, i) => {
    if (i % 2 === 1 && run > 0) ranges.push([col, col + run - 1]);
    col += run;
  });
  return ranges;
}

function linkKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function isBroken(network: Network, a: string, b: string): boolean {
  return (network.broken ?? []).some(([x, y]) => linkKey(x, y) === linkKey(a, b));
}

export function isLinked(network: Network, a: string, b: string): boolean {
  return network.links.some(([x, y]) => linkKey(x, y) === linkKey(a, b));
}

/** Nodes joined to `id` by a cable (working cables only unless `includeBroken`). */
export function neighbours(network: Network, id: string, includeBroken = false): string[] {
  const out: string[] = [];
  for (const [a, b] of network.links) {
    if (!includeBroken && isBroken(network, a, b)) continue;
    if (a === id) out.push(b);
    else if (b === id) out.push(a);
  }
  return out;
}

/** Breadth-first shortest route (node ids, from → to), or null if unreachable. */
export function shortestRoute(network: Network, from: string, to: string, includeBroken = false): string[] | null {
  const prev = new Map<string, string | null>([[from, null]]);
  let frontier = [from];
  while (frontier.length) {
    const next: string[] = [];
    for (const id of frontier) {
      if (id === to) {
        const route: string[] = [];
        let cur: string | null = id;
        while (cur !== null) {
          route.unshift(cur);
          cur = prev.get(cur) ?? null;
        }
        return route;
      }
      for (const n of neighbours(network, id, includeBroken)) {
        if (!prev.has(n)) {
          prev.set(n, id);
          next.push(n);
        }
      }
    }
    frontier = next;
  }
  return null;
}

export function nodeById(network: Network, id: string): NetNode {
  const node = network.nodes.find((n) => n.id === id);
  if (!node) throw new Error(`Unknown network node ${id}`);
  return node;
}

// ── networks ─────────────────────────────────────────────────────────────────

const router = (id: string, letter: string, x: number, y: number): NetNode => ({
  id,
  name: { en: `Router ${letter}`, th: `เราเตอร์ ${letter}` },
  kind: "router",
  x,
  y,
});

/** Level 4, task 1: home to school. */
const SCHOOL_NET: Network = {
  nodes: [
    { id: "home", name: { en: "Home", th: "บ้าน" }, kind: "home", x: 60, y: 200 },
    router("a", "A", 180, 90),
    router("b", "B", 180, 310),
    router("c", "C", 300, 200),
    router("d", "D", 420, 90),
    router("e", "E", 420, 310),
    { id: "school", name: { en: "School", th: "โรงเรียน" }, kind: "school", x: 540, y: 200 },
  ],
  links: [
    ["home", "a"],
    ["home", "b"],
    ["a", "c"],
    ["b", "c"],
    ["a", "d"],
    ["c", "e"],
    ["b", "e"],
    ["d", "school"],
    ["e", "school"],
  ],
};

/** Level 4, task 2: home to the library; the shortest route starts by going the "wrong" way. */
const LIBRARY_NET: Network = {
  nodes: [
    { id: "home", name: { en: "Home", th: "บ้าน" }, kind: "home", x: 70, y: 320 },
    router("p", "P", 90, 140),
    router("q", "Q", 220, 60),
    router("r", "R", 240, 230),
    router("s", "S", 380, 330),
    router("t", "T", 380, 140),
    { id: "library", name: { en: "Library", th: "ห้องสมุด" }, kind: "library", x: 530, y: 70 },
  ],
  links: [
    ["home", "p"],
    ["p", "q"],
    ["q", "library"],
    ["home", "r"],
    ["r", "t"],
    ["t", "library"],
    ["home", "s"],
    ["s", "t"],
    ["s", "library"],
    ["p", "r"],
  ],
};

/** Boss: Bit's computer to Grandma's tablet. The direct cable C–Grandma is cut. */
const GRANDMA_NET: Network = {
  nodes: [
    { id: "home", name: { en: "Bit's computer", th: "คอมพิวเตอร์ของบิต" }, kind: "computer", x: 50, y: 200 },
    router("a", "A", 160, 100),
    router("b", "B", 160, 300),
    router("c", "C", 300, 200),
    router("d", "D", 310, 50),
    router("e", "E", 310, 350),
    router("f", "F", 450, 80),
    { id: "grandma", name: { en: "Grandma's tablet", th: "แท็บเล็ตของคุณยาย" }, kind: "grandma", x: 550, y: 200 },
  ],
  links: [
    ["home", "a"],
    ["home", "b"],
    ["a", "c"],
    ["b", "c"],
    ["c", "grandma"],
    ["a", "d"],
    ["d", "f"],
    ["f", "grandma"],
    ["b", "e"],
    ["e", "c"],
  ],
  broken: [["c", "grandma"]],
};

const CARD_BITS = [8, 4, 2, 1];
const BULB_BITS = [16, 8, 4, 2, 1];

// ── levels ───────────────────────────────────────────────────────────────────

export const DATA_ISLAND: DataLevelData[] = [
  {
    id: "data-01-dot-cards",
    title: { en: "Level 1: Dot Cards", th: "ด่าน 1: การ์ดจุด" },
    difficulty: 1,
    intro: {
      en: "Welcome to Data Island! Computers only know two things: on and off. Let's make numbers with dot cards. A card is on when its dots show.",
      th: "ยินดีต้อนรับสู่เกาะข้อมูล! คอมพิวเตอร์รู้จักแค่สองอย่าง คือเปิดกับปิด มาสร้างตัวเลขด้วยการ์ดจุดกัน การ์ดจะ “เปิด” เมื่อเห็นจุด",
    },
    detail: {
      en: "Turn cards over so the dots add up to the number. 3 rounds.",
      th: "พลิกการ์ดให้จำนวนจุดรวมกันได้เท่ากับตัวเลข มี 3 รอบ",
    },
    win: { en: "You made numbers just like a computer does!", th: "เธอสร้างตัวเลขได้เหมือนคอมพิวเตอร์เลย!" },
    lesson: {
      en: "Each card is either on or off. Computers store every number with on/off switches called bits.",
      th: "การ์ดแต่ละใบมีแค่เปิดหรือปิด คอมพิวเตอร์เก็บตัวเลขทุกตัวด้วยสวิตช์เปิด/ปิดที่เรียกว่า “บิต”",
    },
    hints: [
      { en: "Count only the dots you can see.", th: "นับเฉพาะจุดที่มองเห็น" },
      {
        en: "Start with the biggest card that fits, then add smaller cards.",
        th: "เริ่มจากการ์ดใบใหญ่ที่สุดที่ไม่เกิน แล้วค่อยเติมใบเล็ก",
      },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      {
        kind: "make",
        look: "cards",
        bits: CARD_BITS,
        target: 6,
        prompt: { en: "Show exactly 6 dots!", th: "เปิดการ์ดให้เห็นจุด 6 จุดพอดี!" },
      },
      {
        kind: "make",
        look: "cards",
        bits: CARD_BITS,
        target: 9,
        prompt: { en: "Now show 9 dots.", th: "คราวนี้ 9 จุด" },
      },
      {
        kind: "make",
        look: "cards",
        bits: CARD_BITS,
        target: 13,
        prompt: { en: "Last one: 13 dots!", th: "ข้อสุดท้าย: 13 จุด!" },
      },
    ],
  },
  {
    id: "data-02-bulb-code",
    title: { en: "Level 2: Light Bulb Code", th: "ด่าน 2: รหัสหลอดไฟ" },
    difficulty: 2,
    intro: {
      en: "Bit wrote numbers with light bulbs. A lit bulb means 1, a dark bulb means 0. Add up the lit bulbs to read the number!",
      th: "บิตเขียนตัวเลขด้วยหลอดไฟ หลอดที่ติดคือ 1 หลอดที่ดับคือ 0 บวกค่าของหลอดที่ติดเพื่ออ่านตัวเลข!",
    },
    detail: {
      en: "Read 3 bulb codes, then write one yourself.",
      th: "อ่านรหัสหลอดไฟ 3 ข้อ แล้วเขียนเองอีก 1 ข้อ",
    },
    win: { en: "You can read and write binary code!", th: "เธออ่านและเขียนรหัสเลขฐานสองได้แล้ว!" },
    lesson: {
      en: "This is binary: only 1s and 0s. Five bulbs can show any number from 0 to 31.",
      th: "นี่คือเลขฐานสอง ใช้แค่ 1 กับ 0 หลอดไฟ 5 ดวงแสดงตัวเลขได้ตั้งแต่ 0 ถึง 31",
    },
    hints: [
      { en: "Only the lit bulbs count.", th: "นับเฉพาะหลอดที่ติด" },
      {
        en: "Add the numbers above the lit bulbs together.",
        th: "บวกตัวเลขที่อยู่เหนือหลอดที่ติดเข้าด้วยกัน",
      },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      {
        kind: "read",
        bits: BULB_BITS,
        pattern: [0, 0, 1, 0, 1],
        choices: [3, 5, 6, 9],
        prompt: { en: "Which number do these bulbs show?", th: "หลอดไฟนี้คือเลขอะไร?" },
      },
      {
        kind: "read",
        bits: BULB_BITS,
        pattern: [0, 1, 1, 0, 0],
        choices: [24, 3, 12, 6],
        prompt: { en: "And this one?", th: "แล้วอันนี้ล่ะ?" },
      },
      {
        kind: "read",
        bits: BULB_BITS,
        pattern: [1, 0, 1, 1, 0],
        choices: [11, 26, 13, 22],
        prompt: { en: "A big one! Which number is it?", th: "เลขใหญ่แล้ว! คือเลขอะไร?" },
      },
      {
        kind: "make",
        look: "bulbs",
        bits: BULB_BITS,
        target: 19,
        prompt: { en: "Your turn! Switch on bulbs to make 19.", th: "ตาเธอแล้ว! เปิดหลอดไฟให้ได้เลข 19" },
      },
    ],
  },
  {
    id: "data-03-pixels",
    title: { en: "Level 3: Pixel Pictures", th: "ด่าน 3: ภาพพิกเซล" },
    difficulty: 3,
    intro: {
      en: "Computers store pictures as numbers too! Each row has a code: first how many white squares, then how many black, taking turns.",
      th: "คอมพิวเตอร์เก็บรูปภาพเป็นตัวเลขด้วยนะ! แต่ละแถวมีรหัส ตัวแรกคือช่องสีขาวกี่ช่อง ต่อไปคือสีดำกี่ช่อง สลับกันไปเรื่อยๆ",
    },
    detail: {
      en: "Tap squares to colour them black. Decode 2 secret pictures.",
      th: "แตะช่องเพื่อระบายสีดำ ถอดรหัสภาพลับ 2 ภาพ",
    },
    win: { en: "You turned numbers into pictures!", th: "เธอเปลี่ยนตัวเลขให้กลายเป็นรูปภาพได้!" },
    lesson: {
      en: "A picture is made of tiny squares called pixels. Numbers can describe every pixel.",
      th: "รูปภาพประกอบด้วยช่องเล็กๆ ที่เรียกว่า “พิกเซล” ตัวเลขบอกได้ว่าแต่ละพิกเซลเป็นสีอะไร",
    },
    hints: [
      {
        en: "The first number is always white squares. It can be 0!",
        th: "ตัวเลขแรกคือช่องสีขาวเสมอ และอาจเป็น 0 ก็ได้!",
      },
      {
        en: "The numbers take turns: white, black, white, black…",
        th: "ตัวเลขสลับกัน: ขาว ดำ ขาว ดำ…",
      },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      {
        kind: "pixels",
        name: { en: "a plus sign", th: "เครื่องหมายบวก" },
        width: 5,
        codes: [[2, 1, 2], [2, 1, 2], [0, 5], [2, 1, 2], [2, 1, 2]],
        picture: ["..#..", "..#..", "#####", "..#..", "..#.."],
        prompt: { en: "Decode the first secret picture!", th: "ถอดรหัสภาพลับภาพแรก!" },
      },
      {
        kind: "pixels",
        name: { en: "a heart", th: "รูปหัวใจ" },
        width: 7,
        codes: [[1, 2, 1, 2, 1], [0, 7], [0, 7], [1, 5, 1], [2, 3, 2], [3, 1, 3]],
        picture: [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."],
        prompt: { en: "A bigger one. What will it be?", th: "ภาพใหญ่ขึ้นแล้ว จะเป็นรูปอะไรนะ?" },
      },
    ],
  },
  {
    id: "data-04-packet-post",
    title: { en: "Level 4: Packet Post", th: "ด่าน 4: ส่งแพ็กเก็ต" },
    difficulty: 4,
    intro: {
      en: "Computers talk through a network. Messages travel in little parcels called packets, hopping from router to router along cables.",
      th: "คอมพิวเตอร์คุยกันผ่านเครือข่าย ข้อความเดินทางเป็นห่อเล็กๆ ที่เรียกว่า “แพ็กเก็ต” กระโดดจากเราเตอร์หนึ่งไปอีกเราเตอร์ตามสายเคเบิล",
    },
    detail: {
      en: "Tap the next stop to move the packet. Use the fewest hops! 2 deliveries.",
      th: "แตะจุดถัดไปเพื่อส่งแพ็กเก็ต ใช้จำนวนกระโดดให้น้อยที่สุด! ส่ง 2 ครั้ง",
    },
    win: { en: "Delivered! You found the fastest routes.", th: "ส่งถึงแล้ว! เธอหาเส้นทางที่เร็วที่สุดได้" },
    lesson: {
      en: "A network joins computers with cables. Packets hop along cables, and fewer hops means a faster trip.",
      th: "เครือข่ายเชื่อมคอมพิวเตอร์ด้วยสายเคเบิล แพ็กเก็ตกระโดดไปตามสาย ยิ่งกระโดดน้อยครั้งยิ่งถึงเร็ว",
    },
    hints: [
      { en: "Packets can only travel along cables.", th: "แพ็กเก็ตเดินทางได้เฉพาะตามสายเคเบิล" },
      {
        en: "Count the hops on each path. Pick the path with the fewest stops.",
        th: "นับจำนวนกระโดดของแต่ละเส้นทาง แล้วเลือกเส้นที่แวะน้อยที่สุด",
      },
      { en: "Try this route: {answer}", th: "ลองเส้นทางนี้: {answer}" },
    ],
    phases: [
      {
        kind: "route",
        network: SCHOOL_NET,
        from: "home",
        to: "school",
        optimalHops: 3,
        prompt: { en: "Send Bit's homework from Home to School!", th: "ส่งการบ้านของบิตจากบ้านไปโรงเรียน!" },
      },
      {
        kind: "route",
        network: LIBRARY_NET,
        from: "home",
        to: "library",
        optimalHops: 2,
        prompt: { en: "Now send a book request to the Library.", th: "คราวนี้ส่งคำขอยืมหนังสือไปห้องสมุด" },
      },
    ],
  },
  {
    id: "data-05-boss",
    title: { en: "Boss: Message to Grandma", th: "บอส: ข้อความถึงคุณยาย" },
    difficulty: 5,
    boss: true,
    intro: {
      en: "Bit is sending Grandma a birthday message! But a cable is broken, and the packets will arrive all mixed up. Can you fix it?",
      th: "บิตจะส่งข้อความวันเกิดถึงคุณยาย! แต่มีสายเคเบิลขาด และแพ็กเก็ตจะมาถึงแบบสลับกันหมด เธอช่วยแก้ได้ไหม?",
    },
    detail: {
      en: "Route around the broken cable, then put the packets back in order. Their numbers are in binary!",
      th: "หาทางอ้อมสายที่ขาด แล้วเรียงแพ็กเก็ตกลับให้ถูกลำดับ เลขของแพ็กเก็ตเขียนเป็นเลขฐานสอง!",
    },
    win: { en: "Grandma got the message! She's so happy!", th: "คุณยายได้รับข้อความแล้ว! คุณยายดีใจมาก!" },
    lesson: {
      en: "Networks find another way when a cable breaks. Packets carry numbers so the message can be put back in order.",
      th: "เมื่อสายขาด เครือข่ายจะหาทางอื่นไป แพ็กเก็ตมีเลขกำกับ ข้อความจึงเรียงกลับได้ถูกลำดับ",
    },
    hints: [
      {
        en: "A broken cable can't carry packets. Look for another way around.",
        th: "สายที่ขาดส่งแพ็กเก็ตไม่ได้ มองหาทางอ้อมอื่น",
      },
      {
        en: "Read each packet's bulbs: 4, 2, 1. Add the lit ones to get its number.",
        th: "อ่านหลอดไฟของแต่ละแพ็กเก็ต: 4, 2, 1 บวกค่าหลอดที่ติดจะได้เลขของมัน",
      },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      {
        kind: "route",
        network: GRANDMA_NET,
        from: "home",
        to: "grandma",
        optimalHops: 4,
        prompt: {
          en: "Send the message to Grandma's tablet. Watch out for the broken cable!",
          th: "ส่งข้อความไปแท็บเล็ตของคุณยาย ระวังสายที่ขาดด้วยนะ!",
        },
      },
      {
        kind: "packets",
        words: ["HAPPY", "BIRTHDAY", "GRANDMA", "LOVE", "BIT"],
        arrival: [2, 4, 0, 3, 1],
        binaryLabels: true,
        message: {
          en: "Happy birthday, Grandma! Love, Bit.",
          th: "สุขสันต์วันเกิดนะคุณยาย! รักนะ จากบิต",
        },
        prompt: {
          en: "The packets arrived mixed up! Tap them in number order: 1, 2, 3, 4, 5.",
          th: "แพ็กเก็ตมาถึงแบบสลับกัน! แตะเรียงตามเลข 1, 2, 3, 4, 5",
        },
      },
    ],
  },
];
