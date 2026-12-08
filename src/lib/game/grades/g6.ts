// Grade 6 (ป.6) islands, in play order. Value imports use explicit .ts extensions so the
// Node verifiers (scripts/verify-*.mjs) can load this file directly.
import type { Island } from "../world";
import { TRACE_TRAIL } from "./g6/traceTrail.ts";
import { SORTING_STATION } from "./g6/sortingStation.ts";
import { SPREADSHEET_SQUARE } from "./g6/spreadsheetSquare.ts";
import { SECRET_CODE_COVE } from "./g6/secretCodeCove.ts";
import { SAFE_SURFER_SOUND } from "./g6/safeSurferSound.ts";

export const G6_ISLANDS: Island[] = [
  // Islands 1–3 (typed robot code) go first, added later.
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
