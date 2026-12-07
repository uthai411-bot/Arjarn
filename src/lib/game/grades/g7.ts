// Grade 7 (ม.1) islands, in play order. Value imports use explicit .ts extensions so the
// Node verifiers (scripts/verify-*.mjs) can load this file directly.
import type { Island } from "../world";
import { PRINT_PIER } from "./g7/printPier.ts";

export const G7_ISLANDS: Island[] = [
  {
    kind: "code",
    id: "g7-print",
    title: { en: "Print Pier", th: "ท่าเรือคำสั่งพิมพ์" },
    skill: { en: "print & text", th: "การพิมพ์และข้อความ" },
    emoji: "🖨️",
    levels: PRINT_PIER,
  },
];
