// Grade 10 (ม.4, GCSE Computer Science) islands, in play order. Value imports use explicit
// .ts extensions so the Node verifiers (scripts/verify-*.mjs) can load this file directly.
import type { Island } from "../world";
import { ALGORITHM_ASCENT } from "./g10/algorithmAscent.ts";
import { MERGE_RIDGE } from "./g10/mergeRidge.ts";
import { ROBUST_RANGE } from "./g10/robustRange.ts";
import { BOOLEAN_BLUFF } from "./g10/booleanBluff.ts";
import { DATA_REP_RIDGE } from "./g10/dataRepRidge.ts";
import { COMPRESSION_CRAG } from "./g10/compressionCrag.ts";
import { SYSTEMS_SUMMIT } from "./g10/systemsSummit.ts";
import { DATABASE_DEPOT } from "./g10/databaseDepot.ts";

export const G10_ISLANDS: Island[] = [
  {
    kind: "puzzle",
    id: "g10-algorithms",
    title: { en: "Algorithm Ascent", th: "ทางขึ้นเขาอัลกอริทึม" },
    skill: { en: "tracing standard algorithms", th: "การไล่อัลกอริทึมมาตรฐาน" },
    emoji: "🧗",
    levels: ALGORITHM_ASCENT,
  },
  {
    kind: "code",
    id: "g10-mergesort",
    title: { en: "Merge Ridge", th: "สันเขาการผสาน" },
    skill: { en: "merge sort & binary search", th: "การเรียงแบบผสานและการค้นหาแบบทวิภาค" },
    emoji: "🏔️",
    levels: MERGE_RIDGE,
  },
  {
    kind: "code",
    id: "g10-robust",
    title: { en: "Robust Range", th: "เทือกเขาโปรแกรมทนทาน" },
    skill: { en: "validation & testing", th: "การตรวจสอบข้อมูลและการทดสอบ" },
    emoji: "🛡️",
    levels: ROBUST_RANGE,
  },
  {
    kind: "logic",
    id: "g10-boolean",
    title: { en: "Boolean Bluff", th: "หน้าผาบูลีน" },
    skill: { en: "Boolean logic & adders", th: "ตรรกะบูลีนและวงจรบวก" },
    emoji: "🔌",
    levels: BOOLEAN_BLUFF,
  },
  {
    kind: "puzzle",
    id: "g10-datarep",
    title: { en: "Data Representation Ridge", th: "สันเขาการแทนข้อมูล" },
    skill: { en: "binary, hex, images & sound", th: "ฐานสอง ฐานสิบหก ภาพและเสียง" },
    emoji: "🔢",
    levels: DATA_REP_RIDGE,
  },
  {
    kind: "code",
    id: "g10-compression",
    title: { en: "Compression Crag", th: "ผาบีบอัดข้อมูล" },
    skill: { en: "RLE, dictionary & Huffman", th: "RLE พจนานุกรม และฮัฟฟ์แมน" },
    emoji: "🗜️",
    levels: COMPRESSION_CRAG,
  },
  {
    kind: "puzzle",
    id: "g10-systems",
    title: { en: "Systems Summit", th: "ยอดเขาระบบคอมพิวเตอร์" },
    skill: { en: "CPU, memory & software", th: "ซีพียู หน่วยความจำ และซอฟต์แวร์" },
    emoji: "🖥️",
    levels: SYSTEMS_SUMMIT,
  },
  {
    kind: "code",
    id: "g10-databases",
    title: { en: "Database Depot", th: "คลังฐานข้อมูล" },
    skill: { en: "SQL & keys", th: "SQL และคีย์" },
    emoji: "🗃️",
    levels: DATABASE_DEPOT,
  },
];
