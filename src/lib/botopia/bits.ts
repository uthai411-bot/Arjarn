// Botopia — the "bits" level kind: data representation. Pure logic shared by BitsPanel and the
// verifier (scripts/verify-botopia.mjs imports this file with Node, so imports use ".ts").
//
// A bits level is a short list of rounds. Each round has one mode:
//   lamps    binary cards worth ... 8 4 2 1: light lamps to make a number (encode) or read them (decode)
//   pixels   a picture is rows of codes: paint the picture from its code (decode) or write the code (encode)
//   rle      run-length: each row is runs of [colour, count]: paint from runs (decode) or squeeze (encode)
//   letters  letters are numbers (A1: A=1, ascii: A=65): codes to letters (decode) or letters to codes (encode)
//   parity   even parity: add the parity bits (add) or find and flip the one wrong bit (fix)
//   rgb      a colour is three bytes: mix the target colour with red, green and blue steppers
// Every answer is plain data (a "BitsAnswer"), so the panel and the verifier judge it the same way.

import type { BitsLevelDef } from "./levels.ts";

/** Kid-friendly colours a pixel or run-length picture may use (index 0 is the background). */
export const COLOURS = {
  white: "#ffffff",
  black: "#1d2a36",
  red: "#e5383b",
  orange: "#ff8a1f",
  yellow: "#ffd23f",
  green: "#43c463",
  blue: "#2f80ed",
  sky: "#8fd3ff",
  purple: "#7c4dff",
  pink: "#ff6fb5",
  brown: "#8d5a3b",
} as const;
export type ColourName = keyof typeof COLOURS;
export type Rgb = [number, number, number];
/** One run in a run-length row: [palette index, how many squares]. */
export type Run = [number, number];

interface RoundBase {
  /** Short instruction for this round (shown big; Little Bots hear it). */
  say?: string;
}
/** Light the lamps that make `target`. `solution` is the lamp row, left lamp = biggest card. */
export interface LampsEncode extends RoundBase {
  mode: "lamps";
  task: "encode";
  /** number of cards, 1-8 (values ... 8 4 2 1) */
  cards: number;
  target: number;
  solution: string;
  /** lamps lit at the start (Tutorial help, or a Debug row with one wrong lamp) */
  starter?: string;
  /** show the solution as faint outlines to copy (faded Tutorial) */
  ghost?: boolean;
}
/** Read the lit lamps and answer their number. */
export interface LampsDecode extends RoundBase {
  mode: "lamps";
  task: "decode";
  cards: number;
  lit: string;
  solution: number;
}
/** Rows of palette digits are both the picture and its code ("0110" = background, colour 1, ...). */
export interface PixelsRound extends RoundBase {
  mode: "pixels";
  task: "encode" | "decode";
  palette: ColourName[];
  picture: string[];
  /** what the child starts with: the painted grid (decode) or the code rows (encode) */
  starter?: string[];
  ghost?: boolean;
}
export interface RleRound extends RoundBase {
  mode: "rle";
  task: "encode" | "decode";
  palette: ColourName[];
  picture: string[];
  /** the picture squeezed: one list of runs per row, neighbours never share a colour */
  runs: Run[][];
  /** decode: a painted grid (string[]); encode: run rows (Run[][]) */
  starter?: string[] | Run[][];
}
export interface LettersRound extends RoundBase {
  mode: "letters";
  task: "encode" | "decode";
  codeTable: "A1" | "ascii";
  word: string;
  /** the code of every letter of `word` (the verifier checks them against the table) */
  codes: number[];
  /** encode: starting codes; decode: starting letters ("" = empty slot) */
  starter?: number[] | string[];
}
export interface ParityRound extends RoundBase {
  mode: "parity";
  task: "add" | "fix";
  /** add: the data bits (no parity yet); fix: the full grid with exactly one flipped bit */
  bits: string[];
  /** the full grid with even parity: one extra column (add may also have one extra row) */
  solution: string[];
}
export interface RgbRound extends RoundBase {
  mode: "rgb";
  /** each tap changes a byte by this much; must divide 255 and be at least 15 (e.g. 51 gives 0, 51, ... 255) */
  step: number;
  target: Rgb;
  starter?: Rgb;
  /** show the target's three numbers (otherwise match it by eye) */
  showNumbers?: boolean;
}
export type BitsRound = LampsEncode | LampsDecode | PixelsRound | RleRound | LettersRound | ParityRound | RgbRound;
/** The child's current answer: lamps string, typed digits, grid rows, run rows, codes, letters, or a colour. */
export type BitsAnswer = string | string[] | number[] | Run[][] | Rgb;

// ---------------------------------------------------------------- helpers

/** Card values left to right: 4 cards -> [8, 4, 2, 1]. */
export const cardValues = (cards: number) => Array.from({ length: cards }, (_, i) => 2 ** (cards - 1 - i));
export const bitsValue = (lamps: string) => [...lamps].reduce((v, c) => v * 2 + (c === "1" ? 1 : 0), 0);
export const toBits = (n: number, cards: number) => n.toString(2).padStart(cards, "0").slice(-cards);
export const isBits = (s: unknown, len?: number) => typeof s === "string" && /^[01]*$/.test(s) && (len === undefined || s.length === len);

export function compressRow(row: string): Run[] {
  const out: Run[] = [];
  for (const ch of row) {
    const c = Number(ch);
    const last = out[out.length - 1];
    if (last && last[0] === c) last[1]++;
    else out.push([c, 1]);
  }
  return out;
}
export const expandRow = (runs: Run[]) => runs.map(([c, n]) => String(c).repeat(Math.max(0, n))).join("");

/** Letter codes: A1 is A=1 .. Z=26; ascii is the real character code. */
export const TABLE_RANGE = { A1: [1, 26], ascii: [32, 126] } as const;
export function letterCode(ch: string, table: "A1" | "ascii"): number {
  return table === "A1" ? ch.charCodeAt(0) - 64 : ch.charCodeAt(0);
}
export function codeLetter(n: number, table: "A1" | "ascii"): string {
  const [lo, hi] = TABLE_RANGE[table];
  if (n < lo || n > hi) return "?";
  return String.fromCharCode(table === "A1" ? n + 64 : n);
}
/** Letters the decode picker offers: capitals, plus small letters / digits and space when the word has them. */
export function letterChoices(r: LettersRound): string[] {
  const span = (a: string, b: string) => Array.from({ length: b.charCodeAt(0) - a.charCodeAt(0) + 1 }, (_, i) => String.fromCharCode(a.charCodeAt(0) + i));
  const out = span("A", "Z");
  if (/[a-z]/.test(r.word)) out.push(...span("a", "z"));
  if (/[0-9 ]/.test(r.word)) out.push(...span("0", "9"), " ");
  return out;
}

/** Rows and columns with an odd number of ones. */
export function oddLines(grid: string[]): { rows: number[]; cols: number[] } {
  const ones = (s: string) => [...s].filter((c) => c === "1").length;
  const rows = grid.flatMap((r, y) => (ones(r) % 2 ? [y] : []));
  const w = grid[0]?.length ?? 0;
  const cols = Array.from({ length: w }, (_, x) => x).filter((x) => ones(grid.map((r) => r[x]).join("")) % 2);
  return { rows, cols };
}
/** Parity add: is cell x,y one of the parity cells the child sets? */
export const isParityCell = (r: ParityRound, x: number, y: number) => x >= r.bits[0].length || y >= r.bits.length;

/** Taps to go from one code to another with -10, -1, +1, +10 buttons that never leave the table's range. */
export function stepTaps(from: number, to: number, lo: number, hi: number): number {
  const dist = new Map([[from, 0]]);
  const queue = [from];
  for (let i = 0; i < queue.length; i++) {
    const v = queue[i];
    if (v === to) return dist.get(v)!;
    for (const d of [-10, -1, 1, 10]) {
      const nv = v + d;
      if (nv >= lo && nv <= hi && !dist.has(nv)) {
        dist.set(nv, dist.get(v)! + 1);
        queue.push(nv);
      }
    }
  }
  return Infinity;
}

/** Screen language for the words bits.ts makes for the child (English unless the caller asks for Thai). */
export type BitsLang = "th" | "en";
const tx = (lang: BitsLang, th: string, en: string) => (lang === "th" ? th : en);
const COLOUR_TH: Record<ColourName, string> = {
  white: "ขาว",
  black: "ดำ",
  red: "แดง",
  orange: "ส้ม",
  yellow: "เหลือง",
  green: "เขียว",
  blue: "น้ำเงิน",
  sky: "ฟ้า",
  purple: "ม่วง",
  pink: "ชมพู",
  brown: "น้ำตาล",
};
export const colourName = (palette: ColourName[], i: number, lang: BitsLang = "en") => (palette[i] ? (lang === "th" ? COLOUR_TH[palette[i]] : palette[i]) : "?");
const listColours = (palette: ColourName[], row: string, lang: BitsLang = "en") => [...row].map((c) => colourName(palette, Number(c), lang)).join(", ");
export const runsText = (palette: ColourName[], runs: Run[], lang: BitsLang = "en") =>
  runs.length ? runs.map(([c, n]) => `${colourName(palette, c, lang)} ${n}`).join(", ") : tx(lang, "ไม่มีเลย", "nothing");
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// ---------------------------------------------------------------- answers

/** What the child starts with in a round. */
export function initialAnswer(r: BitsRound): BitsAnswer {
  switch (r.mode) {
    case "lamps":
      return r.task === "encode" ? (r.starter ?? "0".repeat(r.cards)) : "";
    case "pixels":
      return [...(r.starter ?? r.picture.map((row) => "0".repeat(row.length)))];
    case "rle":
      if (r.task === "decode") return [...((r.starter as string[] | undefined) ?? r.picture.map((row) => "0".repeat(row.length)))];
      return ((r.starter as Run[][] | undefined) ?? r.picture.map(() => [])).map((row) => row.map(([c, n]) => [c, n] as Run));
    case "letters":
      if (r.task === "encode") return [...((r.starter as number[] | undefined) ?? r.codes.map(() => letterCode("A", r.codeTable)))];
      return [...((r.starter as string[] | undefined) ?? r.codes.map(() => ""))];
    case "parity":
      if (r.task === "fix") return [...r.bits];
      return r.solution.map((row, y) => [...row].map((c, x) => (isParityCell(r, x, y) ? "0" : c)).join(""));
    case "rgb":
      return [...(r.starter ?? [0, 0, 0])] as Rgb;
  }
}

/** The answer that wins the round. */
export function solutionOf(r: BitsRound): BitsAnswer {
  switch (r.mode) {
    case "lamps":
      return r.task === "encode" ? r.solution : String(r.solution);
    case "pixels":
      return r.picture;
    case "rle":
      return r.task === "decode" ? r.picture : r.runs;
    case "letters":
      return r.task === "encode" ? r.codes : [...r.word];
    case "parity":
      return r.solution;
    case "rgb":
      return r.target;
  }
}

export function isSolved(r: BitsRound, a: BitsAnswer): boolean {
  if (r.mode === "lamps" && r.task === "decode") return a !== "" && Number(a) === r.solution;
  return same(a, solutionOf(r));
}

/** Is the round's answer a grid of rows (pixels, rle decode, parity)? */
const isGrid = (r: BitsRound) => r.mode === "pixels" || r.mode === "parity" || (r.mode === "rle" && r.task === "decode");

/** Keys of the items that are still wrong: "x,y" for a grid cell, "row y" for a run row, "i" for a lamp, letter or channel. */
export function wrongItems(r: BitsRound, a: BitsAnswer): string[] {
  if (r.mode === "lamps" && r.task === "decode") return isSolved(r, a) ? [] : ["answer"];
  if (r.mode === "rle" && r.task === "encode") return r.runs.flatMap((want, y) => (same((a as Run[][])[y], want) ? [] : [`row ${y}`]));
  const sol = solutionOf(r);
  if (isGrid(r)) return (sol as string[]).flatMap((row, y) => [...row].flatMap((c, x) => ((a as string[])[y]?.[x] === c ? [] : [`${x},${y}`])));
  return Array.from(sol as ArrayLike<string | number>).flatMap((v, i) => ((a as ArrayLike<string | number>)[i] === v ? [] : [String(i)]));
}

/** How many single items (lamps, cells, runs, letters, channels) differ between two answers, or null if their shapes differ. */
export function itemDiff(r: BitsRound, a: BitsAnswer, b: BitsAnswer): number | null {
  if (r.mode === "rle" && r.task === "encode") {
    const x = a as Run[][];
    const y = b as Run[][];
    if (x.length !== y.length || x.some((row, i) => row.length !== y[i].length)) return null;
    return x.reduce((s, row, i) => s + row.filter((run, j) => !same(run, y[i][j])).length, 0);
  }
  if (isGrid(r)) {
    const x = a as string[];
    const y = b as string[];
    if (x.length !== y.length || x.some((row, i) => row.length !== y[i].length)) return null;
    return x.reduce((s, row, i) => s + [...row].filter((c, j) => c !== y[i][j]).length, 0);
  }
  const x = a as ArrayLike<string | number>;
  const y = b as ArrayLike<string | number>;
  if (x.length !== y.length) return null;
  let d = 0;
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) d++;
  return d;
}

/** Fewest taps from the start to the solution, or null where a round has no exact count (rle encode). */
export function minMoves(r: BitsRound): number | null {
  const start = initialAnswer(r);
  switch (r.mode) {
    case "lamps":
      if (r.task === "decode") return 2 ** r.cards - 1 <= 15 ? 1 : String(r.solution).length;
      return itemDiff(r, start, r.solution);
    case "letters": {
      if (r.task === "decode") return itemDiff(r, start, [...r.word]);
      const [lo, hi] = TABLE_RANGE[r.codeTable];
      return r.codes.reduce((s, c, i) => s + stepTaps((start as number[])[i], c, lo, hi), 0);
    }
    case "rgb":
      return r.target.reduce((s, v, i) => s + Math.abs(v - (start as Rgb)[i]) / r.step, 0);
    case "rle":
      return r.task === "decode" ? itemDiff(r, start, r.picture) : null;
    default:
      return itemDiff(r, start, solutionOf(r));
  }
}

const CH: Array<[string, string]> = [
  ["แดง", "red"],
  ["เขียว", "green"],
  ["น้ำเงิน", "blue"],
];

/** The live read-out: what the child's answer makes right now. */
export function readout(r: BitsRound, a: BitsAnswer, lang: BitsLang = "en"): string {
  const L = (th: string, en: string) => tx(lang, th, en);
  switch (r.mode) {
    case "lamps":
      if (r.task === "encode") return L(`ไฟของเธอได้เลข ${bitsValue(a as string)}`, `Your lamps make ${bitsValue(a as string)}`);
      return a === "" ? L("แตะเลขหนึ่งตัว", "Tap a number") : L(`เธอตอบ ${a}`, `You say ${a}`);
    case "pixels":
      return r.task === "decode" ? L("ระบายช่องตามที่รหัสบอก", "Paint the squares the code tells you") : L("ตัวอย่างโชว์ว่ารหัสของเธอวาดอะไร", "The preview shows what your code draws");
    case "rle":
      return r.task === "decode" ? L("ระบายทีละแถว: สี แล้วจำนวน", "Paint each row: colour, then how many") : L("ตัวอย่างโชว์ว่ารหัสของเธอวาดอะไร", "The preview shows what your runs draw");
    case "letters": {
      if (r.task === "encode") return L(`รหัสของเธอสะกดว่า ${(a as number[]).map((n) => codeLetter(n, r.codeTable)).join("")}`, `Your codes spell ${(a as number[]).map((n) => codeLetter(n, r.codeTable)).join("")}`);
      const got = (a as string[]).map((c) => c || "_").join("");
      return L(`ตัวอักษรของเธอ: ${got}`, `Your letters: ${got}`);
    }
    case "parity": {
      const odd = oddLines(a as string[]);
      const n = odd.rows.length + (r.task === "fix" || r.solution.length > r.bits.length ? odd.cols.length : 0);
      return n ? L(`มีแถวคี่ ${n} แถว (สีส้ม)`, `${n} odd line${n > 1 ? "s" : ""} (orange)`) : L("ทุกแถวเป็นเลขคู่แล้ว", "Every line is even");
    }
    case "rgb":
      return L(`สีของเธอคือ (${(a as Rgb).join(", ")})`, `Your colour is (${(a as Rgb).join(", ")})`);
  }
}

/** After a wrong check: say what the answer makes, and how to get closer. Never just "wrong".
 *  `dots`: the level shows codes as colour dots, so name colours instead of digits. */
export function feedback(r: BitsRound, a: BitsAnswer, dots = false, lang: BitsLang = "en"): string {
  const L = (th: string, en: string) => tx(lang, th, en);
  switch (r.mode) {
    case "lamps": {
      if (r.task === "encode") {
        const v = bitsValue(a as string);
        return L(
          `ไฟของเธอได้เลข ${v} แต่เราต้องการ ${r.target} ${v > r.target ? "มากไปนะ ลองดับไฟสักดวง" : "ยังไม่พอ ลองเปิดไฟอีกดวง"}`,
          `Your lamps make ${v}, but we need ${r.target}. ${v > r.target ? "That's too many: turn a lamp off." : "Not enough yet: light another lamp."}`,
        );
      }
      if (a === "") return L("บวกเลขใต้ไฟที่ติดอยู่ แล้วแตะคำตอบ", "Add up the numbers under the lit lamps, then tap your answer.");
      const n = Number(a);
      return n > 2 ** r.cards - 1
        ? L(`${n} ใหญ่เกินไปสำหรับไฟ ${r.cards} ดวง บวกเฉพาะดวงที่ติดนะ`, `${n} is too big for ${r.cards} lamps. Add up only the lit ones.`)
        : L(`${n} จะทำให้ไฟเป็น ${toBits(n, r.cards)} แต่ไฟตอนนี้เป็น ${r.lit} ลองบวกดวงที่ติดอีกครั้ง`, `${n} would light ${toBits(n, r.cards)}, but these lamps are ${r.lit}. Add up the lit ones again.`);
    }
    case "pixels":
    case "rle": {
      if (r.mode === "rle" && r.task === "encode") {
        const rows = a as Run[][];
        const w = r.picture[0].length;
        const y = r.runs.findIndex((want, i) => !same(rows[i], want));
        const got = expandRow(rows[y]);
        if (got.length !== w) return L(`แถว ${y + 1} ได้ ${got.length} ช่อง แต่ภาพกว้าง ${w} ช่อง`, `Row ${y + 1} makes ${got.length} squares, but the picture is ${w} wide.`);
        if (got === r.picture[y]) return L(`แถว ${y + 1} วาดช่องถูกแล้ว! ทีนี้รวมสีเดียวกันที่อยู่ติดกัน รหัสจะสั้นลง`, `Row ${y + 1} draws the right squares! Now join runs of the same colour that sit side by side, so the code is short.`);
        return L(
          `แถว ${y + 1} ของเธอวาด ${listColours(r.palette, got, lang)} แต่ภาพมี ${listColours(r.palette, r.picture[y], lang)}`,
          `Your row ${y + 1} draws ${listColours(r.palette, got)}. The picture has ${listColours(r.palette, r.picture[y])}.`,
        );
      }
      const rows = a as string[];
      const y = r.picture.findIndex((row, i) => rows[i] !== row);
      const show = (lg: BitsLang) => {
        const bin = r.task === "decode" && r.palette.length === 2 && !dots;
        return {
          yours: r.mode === "rle" ? runsText(r.palette, compressRow(rows[y]), lg) : bin ? rows[y] : listColours(r.palette, rows[y], lg),
          want: r.mode === "rle" ? runsText(r.palette, r.runs[y], lg) : bin ? r.picture[y] : listColours(r.palette, r.picture[y], lg),
        };
      };
      const th = show("th");
      const en = show("en");
      return r.task === "decode"
        ? L(`แถว ${y + 1} ของเธอคือ ${th.yours} แต่รหัสบอกว่า ${th.want}`, `Your row ${y + 1} is ${en.yours}, but the code says ${en.want}.`)
        : L(
            `แถวรหัส ${y + 1} ของเธอวาด ${listColours(r.palette, rows[y], lang)} แต่ภาพมี ${listColours(r.palette, r.picture[y], lang)}`,
            `Your code row ${y + 1} draws ${listColours(r.palette, rows[y])}. The picture has ${listColours(r.palette, r.picture[y])}.`,
          );
    }
    case "letters": {
      if (r.task === "encode") {
        const spelt = (a as number[]).map((n) => codeLetter(n, r.codeTable)).join("");
        return L(`รหัสของเธอสะกดว่า "${spelt}" แต่คำคือ "${r.word}"`, `Your codes spell "${spelt}". The word is "${r.word}".`);
      }
      if (isEmpty(a)) return L("แตะรหัส หาในตารางรหัส แล้วเลือกตัวอักษร", "Tap a code, find it in the code table, then pick its letter.");
      const got = (a as string[]).map((c) => (c ? letterCode(c, r.codeTable) : "_"));
      return L(`ตัวอักษรของเธอมีรหัส ${got.join(", ")} แต่ข้อความคือ ${r.codes.join(", ")}`, `Your letters have the codes ${got.join(", ")}. The message is ${r.codes.join(", ")}.`);
    }
    case "parity": {
      const odd = oddLines(a as string[]);
      const wide = r.task === "fix" || r.solution.length > r.bits.length;
      const th = [...odd.rows.map((y) => `แถว ${y + 1}`), ...(wide ? odd.cols.map((x) => `คอลัมน์ ${x + 1}`) : [])];
      const en = [...odd.rows.map((y) => `row ${y + 1}`), ...(wide ? odd.cols.map((x) => `column ${x + 1}`) : [])];
      if (r.task === "add")
        return en.length
          ? L(`${th.join(tx(lang, " กับ ", " and "))} มีเลข 1 เป็นจำนวนคี่ ทุกแถวต้องเป็นจำนวนคู่`, `${cap(en.join(" and "))} ${en.length > 1 ? "have" : "has"} an odd number of ones. Every line needs an even number.`)
          : L("ทุกแถวเป็นเลขคู่ แต่บางบิตเปลี่ยนไป กดเริ่มใหม่นะ", "Every line is even, but some bits changed. Tap Start again.");
      if (en.length) return L(`${th.join(tx(lang, " กับ ", " and "))} เป็นเลขคี่ บิตที่ผิดอยู่ตรงที่แถวคี่กับคอลัมน์คี่มาเจอกัน`, `${cap(en.join(" and "))} ${en.length > 1 ? "are" : "is"} odd. The wrong bit sits where an odd row meets an odd column.`);
      return L("ทุกแถวเป็นเลขคู่อีกครั้ง แต่เปลี่ยนไปมากกว่าหนึ่งบิต กดเริ่มใหม่ แล้วพลิกแค่บิตเดียวนะ", "Every line is even again, but more than one bit changed. Tap Start again and flip just one bit.");
    }
    case "rgb": {
      const state = (v: number, i: number) => (v === r.target[i] ? 0 : v > r.target[i] ? 1 : 2);
      const thWords = ["ถูกแล้ว", "สูงไป", "ต่ำไป"];
      const enWords = ["right", "too high", "too low"];
      const parts = (a as Rgb).map((v, i) => L(`${CH[i][0]}${thWords[state(v, i)]}`, `${CH[i][1]} is ${enWords[state(v, i)]}`));
      return L(`สีของเธอคือ (${(a as Rgb).join(", ")}): ${parts.join(", ")}`, `Your colour is (${(a as Rgb).join(", ")}): ${parts.join(", ")}.`);
    }
  }
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Nothing answered yet (no number typed, no letter picked): Check explains instead of counting a slip. */
export const isEmpty = (a: BitsAnswer) => a === "" || (Array.isArray(a) && a.length > 0 && a.every((v) => v === ""));

// ---------------------------------------------------------------- verifier

/** Every problem a level author should fix (empty = the level is good). */
export function checkBitsLevel(lv: BitsLevelDef): string[] {
  const out: string[] = [];
  const bad = (m: string) => out.push(m);
  const rounds = lv.rounds ?? [];
  if (rounds.length < 1 || rounds.length > 6) bad(`needs 1-6 rounds, has ${rounds.length}`);
  if (lv.labels !== "dots" && lv.labels !== "numbers") bad(`labels must be "dots" or "numbers"`);
  if (lv.little) {
    if (lv.labels !== "dots") bad("Little Bots levels use dot labels");
    const words = lv.mission.split(/\s+/).length;
    if (words > 25) bad(`Little Bots mission has ${words} words; keep it to 25 so it reads aloud well`);
  }
  let par = 0;
  let parExact = true;
  rounds.forEach((r, i) => {
    const R = `round ${i + 1} (${r.mode}${"task" in r ? ` ${r.task}` : ""})`;
    const before = out.length;
    for (const m of checkRound(r, lv)) bad(`${R}: ${m}`);
    if (out.length > before) return;
    if (isSolved(r, initialAnswer(r))) bad(`${R}: the start already wins`);
    const hasStart = r.mode === "parity" ? r.task === "fix" : "starter" in r && r.starter !== undefined;
    if (lv.tag === "Debug") {
      if (!hasStart) bad(`${R}: Debug rounds need a starter with exactly one wrong item${r.mode === "parity" ? ' (use task "fix")' : ""}`);
      else {
        const d = itemDiff(r, initialAnswer(r), solutionOf(r));
        // a lamp row written back to front also counts as one mistake ("bit order reversed")
        const reversed = r.mode === "lamps" && r.task === "encode" && r.starter === [...r.solution].reverse().join("");
        if (d !== 1 && !reversed) bad(`${R}: a Debug starter must have exactly one wrong item (or, for lamps, the solution back to front), this one has ${d ?? "a different shape"}`);
      }
    }
    if (r.say && lv.little && r.say.split(/\s+/).length > 15) bad(`${R}: Little Bots round text should be 15 words or fewer`);
    const m = minMoves(r);
    if (m === null) parExact = false;
    else par += m;
  });
  rounds.forEach((r, i) => rounds.slice(0, i).forEach((q, j) => same(q, r) && bad(`rounds ${j + 1} and ${i + 1} are the same`)));
  if (lv.par !== undefined) {
    if (!parExact) bad("par can't be used with rle encode rounds (their taps have no exact count)");
    else if (!Number.isInteger(lv.par) || lv.par < par) bad(`par is ${lv.par} but the fewest taps are ${par}`);
  }
  return out;
}

function checkPalette(palette: ColourName[]): string[] {
  if (!Array.isArray(palette) || palette.length < 2 || palette.length > 4) return ["palette needs 2-4 colours"];
  const out = palette.filter((c) => !(c in COLOURS)).map((c) => `unknown colour "${c}" (use ${Object.keys(COLOURS).join(", ")})`);
  if (new Set(palette).size !== palette.length) out.push("palette has the same colour twice");
  return out;
}

/** Rows of digits 0 to digits-1, all the same width, at most 12 x 12. */
function checkGrid(rows: unknown, what: string, digits: number, size?: { w: number; h: number }): string[] {
  if (!Array.isArray(rows) || !rows.length) return [`${what} needs at least one row`];
  const w = String(rows[0]).length;
  const out: string[] = [];
  if (rows.length > 12 || w > 12 || w < 1) out.push(`${what} is ${w}x${rows.length}; grids are 1-12 wide and 1-12 tall`);
  if (size && (rows.length !== size.h || w !== size.w)) out.push(`${what} is ${w}x${rows.length}, expected ${size.w}x${size.h}`);
  rows.forEach((row, y) => {
    if (typeof row !== "string" || row.length !== w) out.push(`${what} row ${y + 1} is not ${w} wide`);
    else if ([...row].some((c) => !(c >= "0" && c < String(digits)))) out.push(`${what} row ${y + 1} "${row}" may only use digits 0-${digits - 1}`);
  });
  return out;
}

function checkRound(r: BitsRound, lv: BitsLevelDef): string[] {
  const out: string[] = [];
  const bad = (m: string) => out.push(m);
  switch (r.mode) {
    case "lamps": {
      if (!Number.isInteger(r.cards) || r.cards < 1 || r.cards > 8) return ["cards must be 1-8"];
      if (lv.labels === "dots" && r.cards > 4) bad("dot labels fit 4 cards at most (8 dots); use numbers");
      if (lv.little && r.cards > 3) bad("Little Bots use at most 3 lamps (numbers up to 7)");
      if (r.task === "encode") {
        if (!isBits(r.solution, r.cards)) return [`solution "${r.solution}" must be ${r.cards} characters of 0/1`];
        if (bitsValue(r.solution) !== r.target) bad(`target is ${r.target} but the solution lamps ${r.solution} make ${bitsValue(r.solution)}`);
        if (r.starter !== undefined && !isBits(r.starter, r.cards)) bad(`starter "${r.starter}" must be ${r.cards} characters of 0/1`);
      } else if (r.task === "decode") {
        if (!isBits(r.lit, r.cards)) return [`lit "${r.lit}" must be ${r.cards} characters of 0/1`];
        if (bitsValue(r.lit) !== r.solution) bad(`the lit lamps ${r.lit} make ${bitsValue(r.lit)}, but the solution says ${r.solution}`);
      } else bad(`lamps task must be "encode" or "decode"`);
      return out;
    }
    case "pixels":
    case "rle": {
      if (r.task !== "encode" && r.task !== "decode") return [`${r.mode} task must be "encode" or "decode"`];
      out.push(...checkPalette(r.palette));
      out.push(...checkGrid(r.picture, "picture", r.palette.length));
      if (out.length) return out;
      const size = { w: r.picture[0].length, h: r.picture.length };
      if (lv.little && (size.w > 6 || size.h > 6)) bad("Little Bots pictures are at most 6x6");
      if (r.mode === "pixels") {
        if (r.starter) out.push(...checkGrid(r.starter, "starter", r.palette.length, size));
        return out;
      }
      if (!Array.isArray(r.runs) || r.runs.length !== size.h) return [...out, `runs needs one row per picture row (${size.h})`];
      r.runs.forEach((row, y) => {
        if (row.some((run) => !Array.isArray(run) || run.length !== 2 || !Number.isInteger(run[1]) || run[1] < 1 || !(run[0] >= 0 && run[0] < r.palette.length)))
          return bad(`runs row ${y + 1} needs [colour 0-${r.palette.length - 1}, count 1 or more] pairs`);
        const made = expandRow(row);
        if (made !== r.picture[y]) bad(`runs row ${y + 1} (${runsText(r.palette, row)}) makes "${made}" but the picture row is "${r.picture[y]}"`);
        else if (!same(compressRow(made), row)) bad(`runs row ${y + 1} has two runs of the same colour side by side; join them`);
        if (lv.labels === "dots" && row.some(([, n]) => n > 12)) bad(`runs row ${y + 1} has a count over 12, too many dots`);
      });
      if (r.starter && r.task === "decode") out.push(...checkGrid(r.starter, "starter", r.palette.length, size));
      if (r.starter && r.task === "encode") {
        const st = r.starter as Run[][];
        const okRun = (run: unknown) => Array.isArray(run) && run.length === 2 && Number.isInteger(run[0]) && run[0] >= 0 && run[0] < r.palette.length && Number.isInteger(run[1]) && run[1] >= 1;
        if (!Array.isArray(st) || st.length !== size.h || st.some((row) => !Array.isArray(row) || !row.every(okRun)))
          bad("encode starter needs one row of [colour, count] runs per picture row");
      }
      return out;
    }
    case "letters": {
      if (r.task !== "encode" && r.task !== "decode") return [`letters task must be "encode" or "decode"`];
      if (r.codeTable !== "A1" && r.codeTable !== "ascii") return [`codeTable must be "A1" or "ascii"`];
      if (lv.labels === "dots") bad("letters need number labels");
      const ok = r.codeTable === "A1" ? /^[A-Z]{1,8}$/ : /^[A-Za-z0-9 ]{1,8}$/;
      if (!ok.test(r.word)) return [...out, `word "${r.word}" must be 1-8 ${r.codeTable === "A1" ? "capital letters" : "letters, digits or spaces"}`];
      if (!Array.isArray(r.codes) || r.codes.length !== r.word.length) return [...out, `codes needs one number per letter of "${r.word}"`];
      r.codes.forEach((c, i) => c !== letterCode(r.word[i], r.codeTable) && bad(`codes[${i}] is ${c} but "${r.word[i]}" is ${letterCode(r.word[i], r.codeTable)} in ${r.codeTable}`));
      if (r.starter !== undefined) {
        const st = r.starter as Array<number | string>;
        const [lo, hi] = TABLE_RANGE[r.codeTable];
        if (!Array.isArray(st) || st.length !== r.word.length) bad(`starter needs one item per letter of "${r.word}"`);
        else if (r.task === "encode" && st.some((n) => !Number.isInteger(n) || (n as number) < lo || (n as number) > hi)) bad(`encode starter codes must be whole numbers ${lo}-${hi}`);
        else if (r.task === "decode" && st.some((c) => c !== "" && !letterChoices(r).includes(c as string))) bad("decode starter letters must be single letters the picker offers, or \"\"");
      }
      return out;
    }
    case "parity": {
      if (r.task !== "add" && r.task !== "fix") return [`parity task must be "add" or "fix"`];
      out.push(...checkGrid(r.bits, "bits", 2), ...checkGrid(r.solution, "solution", 2));
      if (out.length) return out;
      const odd = oddLines(r.solution);
      if (odd.rows.length) bad(`solution rows ${odd.rows.map((y) => y + 1).join(", ")} have an odd number of ones`);
      const w = r.bits[0].length;
      const h = r.bits.length;
      if (r.task === "add") {
        const extraRow = r.solution.length === h + 1;
        if (r.solution[0].length !== w + 1 || (r.solution.length !== h && !extraRow)) return [...out, `solution must be ${w + 1} wide and ${h} or ${h + 1} tall (one parity column, maybe one parity row)`];
        if (extraRow && odd.cols.length) bad(`solution columns ${odd.cols.map((x) => x + 1).join(", ")} have an odd number of ones`);
        r.bits.forEach((row, y) => r.solution[y].slice(0, w) !== row && bad(`solution row ${y + 1} doesn't start with the data bits ${row}`));
      } else {
        if (w < 2 || h < 2) bad("fix grids need at least 2 rows and 2 columns (a parity row and column) to find the bit");
        if (r.solution.length !== h || r.solution[0].length !== w) return [...out, "fix: bits and solution must be the same size"];
        if (odd.cols.length) bad(`solution columns ${odd.cols.map((x) => x + 1).join(", ")} have an odd number of ones`);
        const diff = itemDiff(r, r.bits, r.solution);
        if (diff !== 1) bad(`fix: bits must differ from the solution in exactly one bit, they differ in ${diff}`);
        const seen = oddLines(r.bits);
        if (seen.rows.length !== 1 || seen.cols.length !== 1) bad("fix: the parity check must point at exactly one bit (one odd row, one odd column)");
      }
      return out;
    }
    case "rgb": {
      if (lv.labels === "dots") bad("rgb needs number labels");
      if (lv.little) bad("rgb is not a Little Bots mode");
      // big steps only: a channel takes at most 17 taps from 0 to 255
      if (!Number.isInteger(r.step) || r.step < 15 || 255 % r.step) return [...out, `step ${r.step} must divide 255 and be at least 15 (15, 17, 51, 85 or 255)`];
      for (const [what, c] of [["target", r.target], ["starter", r.starter]] as const) {
        if (c === undefined) continue;
        if (!Array.isArray(c) || c.length !== 3 || c.some((v) => !Number.isInteger(v) || v < 0 || v > 255)) bad(`${what} needs three bytes 0-255`);
        else if (c.some((v) => v % r.step)) bad(`${what} (${c.join(", ")}) can't be reached in steps of ${r.step}`);
      }
      return out;
    }
    default:
      return [`unknown mode "${(r as { mode: string }).mode}"`];
  }
}
