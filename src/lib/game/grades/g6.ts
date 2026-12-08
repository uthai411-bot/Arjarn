// Grade 6 (ป.6) islands, in play order. Value imports use explicit .ts extensions so the
// Node verifiers (scripts/verify-*.mjs) can load this file directly.
import type { Island } from "../world";
import { TYPING_TOWN } from "./g6/typingTown.ts";
import { LOOP_LAGOON } from "./g6/loopLagoon.ts";
import { CHOICE_CANYON } from "./g6/choiceCanyon.ts";
import { TRACE_TRAIL } from "./g6/traceTrail.ts";
import { SORTING_STATION } from "./g6/sortingStation.ts";
import { SPREADSHEET_SQUARE } from "./g6/spreadsheetSquare.ts";
import { SECRET_CODE_COVE } from "./g6/secretCodeCove.ts";
import { SAFE_SURFER_SOUND } from "./g6/safeSurferSound.ts";

export const G6_ISLANDS: Island[] = [
  // Islands 1–3: typed robot code (a strict Python subset, src/lib/game/textRobot.ts) on the
  // same boards as the G4/G5 block islands, bridging to real Python in G7.
  {
    kind: "textrobot",
    id: "g6-textmoves",
    title: { en: "Typing Town", th: "เมืองนักพิมพ์" },
    skill: { en: "typing commands", th: "พิมพ์คำสั่งเป็นตัวอักษร" },
    emoji: "⌨️",
    levels: TYPING_TOWN,
  },
  {
    kind: "textrobot",
    id: "g6-textloops",
    title: { en: "Loop Lagoon", th: "ลากูนลูป" },
    skill: { en: "for & while loops", th: "ลูป for และ while" },
    emoji: "🔁",
    levels: LOOP_LAGOON,
  },
  {
    kind: "textrobot",
    id: "g6-textif",
    title: { en: "Choice Canyon", th: "หุบเขาทางเลือก" },
    skill: { en: "if, elif, else & functions", th: "if, elif, else และฟังก์ชัน" },
    emoji: "🔀",
    levels: CHOICE_CANYON,
  },
  {
    kind: "puzzle",
    id: "g6-trace",
    title: { en: "Trace Trail", th: "เส้นทางไล่โค้ด" },
    skill: { en: "reading code", th: "อ่านและไล่โค้ด" },
    emoji: "🔍",
    levels: TRACE_TRAIL,
  },
  {
    kind: "puzzle",
    id: "g6-sortalgo",
    title: { en: "Sorting Algorithm Station", th: "สถานีอัลกอริทึมเรียงลำดับ" },
    skill: { en: "bubble & selection sort", th: "การเรียงแบบบับเบิลและแบบเลือก" },
    emoji: "🚉",
    levels: SORTING_STATION,
  },
  {
    kind: "puzzle",
    id: "g6-sheets",
    title: { en: "Spreadsheet Square", th: "ลานสเปรดชีต" },
    skill: { en: "spreadsheets & data", th: "สเปรดชีตและข้อมูล" },
    emoji: "📊",
    levels: SPREADSHEET_SQUARE,
  },
  {
    kind: "puzzle",
    id: "g6-cipher",
    title: { en: "Secret Code Cove", th: "อ่าวรหัสลับ" },
    skill: { en: "codes & ciphers", th: "รหัสลับและการเข้ารหัส" },
    emoji: "🗝️",
    levels: SECRET_CODE_COVE,
  },
  {
    kind: "puzzle",
    id: "g6-safety",
    title: { en: "Safe Surfer Sound", th: "ช่องแคบท่องเน็ตปลอดภัย" },
    skill: { en: "online safety", th: "ความปลอดภัยออนไลน์" },
    emoji: "🛟",
    levels: SAFE_SURFER_SOUND,
  },
];
