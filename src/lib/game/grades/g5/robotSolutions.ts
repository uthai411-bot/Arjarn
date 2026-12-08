// Reference solutions for Grade 5 robot levels, keyed by level id. Used only by
// scripts/verify-g5-robot.mjs — never imported by app code, so solutions are not shipped.
import type { Block, PrimitiveBlock, Test } from "../../robotEngine";

let n = 0;
const id = () => `g5s${++n}`;
const F = (): PrimitiveBlock => ({ id: id(), type: "forward" });
const L = (): PrimitiveBlock => ({ id: id(), type: "left" });
const R = (): PrimitiveBlock => ({ id: id(), type: "right" });
/** "FFR" → [Forward, Forward, Right] */
const moves = (s: string): PrimitiveBlock[] => [...s].map((c) => (c === "F" ? F() : c === "L" ? L() : R()));
const rep = (count: number, body: Block[]): Block => ({ id: id(), type: "repeat", count, body });
const test = (t: Test | Test["cond"]): Test => (typeof t === "string" ? { cond: t } : t);
const until = (t: Test | Test["cond"], body: Block[]): Block => ({ id: id(), type: "until", ...test(t), body });
const iff = (t: Test | Test["cond"], body: string): Block => ({ id: id(), type: "if", ...test(t), body: moves(body) });
const repN = (body: Block[]): Block => ({ id: id(), type: "repeatN", body });
const call = (arg: number): Block => ({ id: id(), type: "call", arg });

export const G5_ROBOT_SOLUTIONS: Record<string, Block[]> = {
  // Nested Loop Island
  "g5-nested-01-big-square": [rep(4, [rep(4, moves("F")), R()])],
  "g5-nested-02-three-rooms": [rep(3, [rep(4, moves("FR")), F(), F()])],
  "g5-nested-03-giant-steps": [rep(2, [rep(3, moves("F")), R(), rep(3, moves("F")), L()])],
  "g5-nested-04-windmill": [rep(4, [rep(4, moves("FFR")), R()])],
  "g5-nested-05-castle": [rep(4, [rep(3, moves("F")), rep(5, moves("FR"))])],

  // Repeat-Until Island
  "g5-until-01-to-the-wall": [until("blocked", moves("F"))],
  "g5-until-02-corner-flag": [until("blocked", moves("F")), R(), until("goal", moves("F"))],
  "g5-until-03-stairs-flag": [until("goal", moves("FLFR"))],
  "g5-until-04-spiral": [until("goal", [until("blocked", moves("F")), R()])],
  "g5-until-05-flower-trail": [until("goal", [F(), iff("red", "L"), iff("blue", "R")])],

  // Input Block Island (main program; My Block is in G5_MY_BLOCK_SOLUTIONS)
  "g5-inputs-01-walk-n": [call(4), R(), call(2), L(), call(5)],
  "g5-inputs-02-rectangle": [rep(2, [call(5), call(2)])],
  "g5-inputs-03-wide-steps": [call(3), call(1), call(2)],
  "g5-inputs-04-two-squares": [call(3), call(2)],
  "g5-inputs-05-hooks": [rep(2, [call(3), call(1)])],

  // AND / OR / NOT Island
  "g5-logic-01-way-out": [until({ cond: "blocked", not: true }, moves("R")), until("goal", moves("F"))],
  "g5-logic-02-any-flower": [until("goal", [F(), iff({ cond: "red", op: "or", cond2: "blue" }, "L")])],
  "g5-logic-03-red-rock": [
    until("goal", [iff({ cond: "red", op: "and", cond2: "blocked" }, "L"), iff("blocked", "R"), F()]),
  ],
  "g5-logic-04-red-open": [
    until("goal", [iff({ cond: "red", op: "and", cond2: "blocked", not2: true }, "L"), iff("blocked", "R"), F()]),
  ],
  "g5-logic-05-boss": [
    until({ cond: "blocked", not: true }, moves("R")),
    until("goal", [F(), iff({ cond: "red", op: "or", cond2: "blue" }, "L")]),
  ],
};

/** Body of "My Block" for Input Block Island levels. */
export const G5_MY_BLOCK_SOLUTIONS: Record<string, Block[]> = {
  "g5-inputs-01-walk-n": [repN(moves("F"))],
  "g5-inputs-02-rectangle": [repN(moves("F")), R()],
  "g5-inputs-03-wide-steps": [repN(moves("F")), L(), F(), R()],
  "g5-inputs-04-two-squares": [rep(4, [repN(moves("F")), R()])],
  "g5-inputs-05-hooks": [rep(2, [repN(moves("F")), R()])],
};
