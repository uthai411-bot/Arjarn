// Reference solutions, keyed by level id. Used only by scripts/verify-robot-levels.mjs —
// never imported by app code, so solutions are not shipped to the browser.
import type { Block, Cond, InnerBlock, PrimitiveBlock } from "./robotEngine";

let n = 0;
const id = () => `s${++n}`;
const F = (): PrimitiveBlock => ({ id: id(), type: "forward" });
const L = (): PrimitiveBlock => ({ id: id(), type: "left" });
const R = (): PrimitiveBlock => ({ id: id(), type: "right" });
/** "FFRFF" → [Forward, Forward, Right, Forward, Forward] */
const moves = (s: string): PrimitiveBlock[] => [...s].map((c) => (c === "F" ? F() : c === "L" ? L() : R()));
const rep = (count: number, body: InnerBlock[]): Block => ({ id: id(), type: "repeat", count, body });
const iff = (cond: Cond, body: string): InnerBlock => ({ id: id(), type: "if", cond, body: moves(body) });
const set = (value: number): InnerBlock => ({ id: id(), type: "set", value });
const change = (delta: 1 | -1): InnerBlock => ({ id: id(), type: "change", delta });
const FX = (): InnerBlock => ({ id: id(), type: "forwardX" });
const CALL = (): InnerBlock => ({ id: id(), type: "call" });

export const LOOP_ISLAND_SOLUTIONS: Record<string, Block[]> = {
  // Order Island
  "seq-01-first-steps": moves("FFFF"),
  "seq-02-corner": moves("FFRFF"),
  "seq-03-zigzag": moves("FLFRFFLFF"),
  "seq-04-rocky-road": moves("FLFRFFRFLF"),
  "seq-05-boss": moves("FFLFFRFFLFFLFFF"),

  // Loop Island
  "loops-01-straight": [rep(6, moves("F"))],
  "loops-02-pond": [rep(4, moves("FFFR"))],
  "loops-03-staircase": [rep(4, moves("FRFL"))],
  "loops-04-corner": [rep(5, moves("F")), R(), rep(4, moves("F"))],
  "loops-05-giant-stairs": [rep(3, moves("FFRFFL"))],
  "loops-06-boss": [rep(3, moves("FRFL")), rep(3, moves("F"))],

  // Bug Island (the fixed program)
  "bug-01-wrong-turn": moves("FFRFF"),
  "bug-02-count": [rep(6, moves("F"))],
  "bug-03-pond": [rep(4, moves("FFFR"))],
  "bug-04-long-road": moves("FLFRFFRFLF"),
  "bug-05-stairs": [rep(4, moves("FRFL"))],
  "bug-06-boss": [rep(3, moves("FRFL")), rep(3, moves("F"))],

  // If Island
  "if-01-rock-ahead": [rep(6, [iff("blocked", "R"), F()])],
  "if-02-red-flower": [rep(6, [F(), iff("red", "L")])],
  "if-03-two-colors": [rep(8, [F(), iff("red", "L"), iff("blue", "R")])],
  "if-04-three-maps": [rep(8, [iff("blocked", "L"), F()])],
  "if-05-boss": [rep(8, [iff("red", "L"), iff("blocked", "R"), F()])],

  // Number Island
  "var-01-remember": [set(3), FX(), R(), FX()],
  "var-02-square": [set(4), rep(4, [FX(), R()])],
  "var-03-snail": [rep(5, [change(1), FX(), R()])],
  "var-04-growing-stairs": [rep(3, [change(1), FX(), L(), FX(), R()])],
  "var-05-boss": [set(4), rep(4, [FX(), R(), FX(), R(), change(-1)])],

  // Build-a-Block Island (main program; My Block is in MY_BLOCK_SOLUTIONS)
  "fn-01-corners": [CALL(), CALL(), CALL()],
  "fn-02-stairs": [CALL(), CALL(), CALL()],
  "fn-03-hills": [CALL(), F(), F(), CALL()],
  "fn-04-dash": [rep(2, [CALL(), L(), CALL(), R()])],
  "fn-05-boss": [rep(2, [CALL(), F(), F(), F()]), CALL()],
};

/** Body of "My Block" for Build-a-Block Island levels. */
export const MY_BLOCK_SOLUTIONS: Record<string, Block[]> = {
  "fn-01-corners": moves("FFR"),
  "fn-02-stairs": moves("FLFR"),
  "fn-03-hills": moves("FRFFL"),
  "fn-04-dash": [rep(3, moves("F"))],
  "fn-05-boss": [rep(4, moves("FR"))],
};
