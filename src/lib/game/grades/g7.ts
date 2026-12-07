// Grade 7 (ม.1) islands, in play order. Value imports use explicit .ts extensions so the
// Node verifiers (scripts/verify-*.mjs) can load this file directly.
import type { Island } from "../world";
import { PRINT_PIER } from "./g7/printPier.ts";
import { INPUT_INLET } from "./g7/inputInlet.ts";
import { DECISION_DOCKS } from "./g7/decisionDocks.ts";
import { FOR_LOOP_FERRY } from "./g7/forLoopFerry.ts";
import { WHILE_WHARF } from "./g7/whileWharf.ts";
import { BUG_BUOY } from "./g7/bugBuoy.ts";
import { BINARY_BEACON } from "./g7/binaryBeacon.ts";
import { LOGIC_LIGHTHOUSE } from "./g7/logicLighthouse.ts";

export const G7_ISLANDS: Island[] = [
  {
    kind: "code",
    id: "g7-print",
    title: { en: "Print Pier", th: "ท่าเรือคำสั่งพิมพ์" },
    skill: { en: "print & text", th: "การพิมพ์และข้อความ" },
    emoji: "🖨️",
    levels: PRINT_PIER,
  },
  {
    kind: "code",
    id: "g7-input",
    title: { en: "Input Inlet", th: "อ่าวรับข้อมูล" },
    skill: { en: "input & maths", th: "รับข้อมูลและคำนวณ" },
    emoji: "⌨️",
    levels: INPUT_INLET,
  },
  {
    kind: "code",
    id: "g7-if",
    title: { en: "Decision Docks", th: "อู่เรือตัดสินใจ" },
    skill: { en: "if / elif / else", th: "เงื่อนไข if / elif / else" },
    emoji: "🔀",
    levels: DECISION_DOCKS,
  },
  {
    kind: "code",
    id: "g7-for",
    title: { en: "For-Loop Ferry", th: "เรือข้ามฟากวนซ้ำ for" },
    skill: { en: "for loops", th: "การวนซ้ำด้วย for" },
    emoji: "⛴️",
    levels: FOR_LOOP_FERRY,
  },
  {
    kind: "code",
    id: "g7-while",
    title: { en: "While Wharf", th: "ท่าเทียบเรือ while" },
    skill: { en: "while loops", th: "การวนซ้ำด้วย while" },
    emoji: "🔁",
    levels: WHILE_WHARF,
  },
  {
    kind: "code",
    id: "g7-debug",
    title: { en: "Bug Buoy", th: "ทุ่นจับบั๊ก" },
    skill: { en: "debugging", th: "การหาและแก้ข้อผิดพลาด" },
    emoji: "🐞",
    levels: BUG_BUOY,
  },
  {
    kind: "puzzle",
    id: "g7-binary",
    title: { en: "Binary Beacon", th: "ประภาคารเลขฐานสอง" },
    skill: { en: "binary & data", th: "เลขฐานสองและข้อมูล" },
    emoji: "💡",
    levels: BINARY_BEACON,
  },
  {
    kind: "logic",
    id: "g7-gates",
    title: { en: "Logic Gate Lighthouse", th: "ประภาคารเกตตรรกะ" },
    skill: { en: "logic gates", th: "เกตตรรกะ" },
    emoji: "🗼",
    levels: LOGIC_LIGHTHOUSE,
  },
];
