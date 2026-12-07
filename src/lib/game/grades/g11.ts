// Grade 11 (ม.5) islands, in play order: object-oriented programming, data structures,
// files, multi-table SQL, algorithm efficiency, and computing ethics & law. Pitched at
// GCSE (end) → AS Computer Science and สสวท. วิทยาการคำนวณ ม.5.
// Value imports use explicit .ts extensions so the Node verifiers (scripts/verify-*.mjs)
// can load this file directly.
import type { Island } from "../world";
import { CLASS_STATION } from "./g11/classStation.ts";
import { INHERITANCE_INTERCHANGE } from "./g11/inheritanceInterchange.ts";
import { STACK_QUEUE_YARD } from "./g11/stackQueueYard.ts";
import { LINKED_LIST_LINE } from "./g11/linkedListLine.ts";
import { FILE_FREIGHT } from "./g11/fileFreight.ts";
import { JOIN_JUNCTION } from "./g11/joinJunction.ts";
import { BIG_O_BRIDGE } from "./g11/bigOBridge.ts";
import { ETHICS_LAW_LANE } from "./g11/ethicsLawLane.ts";

export const G11_ISLANDS: Island[] = [
  {
    kind: "code",
    id: "g11-classes",
    title: { en: "Class Station", th: "สถานีคลาส" },
    skill: { en: "classes & objects", th: "คลาสและออบเจกต์" },
    emoji: "🚉",
    levels: CLASS_STATION,
  },
  {
    kind: "code",
    id: "g11-inheritance",
    title: { en: "Inheritance Interchange", th: "ชุมทางการสืบทอด" },
    skill: { en: "inheritance & polymorphism", th: "การสืบทอดและพหุสัณฐาน" },
    emoji: "🧬",
    levels: INHERITANCE_INTERCHANGE,
  },
  {
    kind: "code",
    id: "g11-stacks",
    title: { en: "Stack & Queue Yard", th: "ลานสแตกและคิว" },
    skill: { en: "stacks & queues", th: "สแตกและคิว" },
    emoji: "🥞",
    levels: STACK_QUEUE_YARD,
  },
  {
    kind: "code",
    id: "g11-linked",
    title: { en: "Linked List Line", th: "สายลิงก์ลิสต์" },
    skill: { en: "linked lists", th: "ลิงก์ลิสต์" },
    emoji: "🔗",
    levels: LINKED_LIST_LINE,
  },
  {
    kind: "code",
    id: "g11-files",
    title: { en: "File Freight", th: "ขนส่งแฟ้มข้อมูล" },
    skill: { en: "files & error handling", th: "ไฟล์และการจัดการข้อผิดพลาด" },
    emoji: "📦",
    levels: FILE_FREIGHT,
  },
  {
    kind: "code",
    id: "g11-sql",
    title: { en: "Join Junction", th: "ชุมทางเชื่อมตาราง" },
    skill: { en: "SQL joins & grouping", th: "SQL เชื่อมตารางและจัดกลุ่ม" },
    emoji: "🔀",
    levels: JOIN_JUNCTION,
  },
  {
    kind: "puzzle",
    id: "g11-bigo",
    title: { en: "Big-O Bridge", th: "สะพานบิ๊กโอ" },
    skill: { en: "algorithm efficiency", th: "ประสิทธิภาพของอัลกอริทึม" },
    emoji: "🌉",
    levels: BIG_O_BRIDGE,
  },
  {
    kind: "puzzle",
    id: "g11-ethics",
    title: { en: "Ethics & Law Lane", th: "ถนนจริยธรรมและกฎหมาย" },
    skill: { en: "ethics, law & society", th: "จริยธรรม กฎหมาย และสังคม" },
    emoji: "⚖️",
    levels: ETHICS_LAW_LANE,
  },
];
