// Grade 8 (ม.2) islands, in play order. Value imports use explicit .ts extensions so the
// Node verifiers (scripts/verify-*.mjs) can load this file directly.
// Aligned to สสวท. ม.2 วิทยาการคำนวณ (functions, lists, strings, 2D data, search & sort
// algorithms, networks and the internet, web pages) and England KS3 Computing.
import type { Island } from "../world";
import { FUNCTION_FOREST } from "./g8/functionForest.ts";
import { LIST_LAGOON } from "./g8/listLagoon.ts";
import { STRING_SPRINGS } from "./g8/stringSprings.ts";
import { GRID_GROVE } from "./g8/gridGrove.ts";
import { SEARCH_SUMMIT } from "./g8/searchSummit.ts";
import { SORTING_SAWMILL } from "./g8/sortingSawmill.ts";
import { NETWORK_NEST } from "./g8/networkNest.ts";
import { WEB_WORKSHOP } from "./g8/webWorkshop.ts";

export const G8_ISLANDS: Island[] = [
  {
    kind: "code",
    id: "g8-functions",
    title: { en: "Function Forest", th: "ป่าฟังก์ชัน" },
    skill: { en: "functions & return", th: "ฟังก์ชันและการคืนค่า" },
    emoji: "🌳",
    levels: FUNCTION_FOREST,
  },
  {
    kind: "code",
    id: "g8-lists",
    title: { en: "List Lagoon", th: "ทะเลสาบลิสต์" },
    skill: { en: "lists & loops", th: "ลิสต์และการวนซ้ำ" },
    emoji: "🏝️",
    levels: LIST_LAGOON,
  },
  {
    kind: "code",
    id: "g8-strings",
    title: { en: "String Springs", th: "น้ำพุสตริง" },
    skill: { en: "working with text", th: "การจัดการข้อความ" },
    emoji: "♨️",
    levels: STRING_SPRINGS,
  },
  {
    kind: "code",
    id: "g8-grids",
    title: { en: "Grid Grove", th: "สวนตาราง" },
    skill: { en: "2D lists", th: "ลิสต์สองมิติ" },
    emoji: "🔲",
    levels: GRID_GROVE,
  },
  {
    kind: "code",
    id: "g8-search",
    title: { en: "Search Summit", th: "ยอดเขาการค้นหา" },
    skill: { en: "linear & binary search", th: "การค้นหาแบบลำดับและแบบทวิภาค" },
    emoji: "🔍",
    levels: SEARCH_SUMMIT,
  },
  {
    kind: "code",
    id: "g8-sort",
    title: { en: "Sorting Sawmill", th: "โรงเลื่อยเรียงลำดับ" },
    skill: { en: "sorting algorithms", th: "อัลกอริทึมการเรียงลำดับ" },
    emoji: "🪵",
    levels: SORTING_SAWMILL,
  },
  {
    kind: "puzzle",
    id: "g8-network",
    title: { en: "Network Nest", th: "รังเครือข่าย" },
    skill: { en: "networks & the internet", th: "เครือข่ายและอินเทอร์เน็ต" },
    emoji: "🌐",
    levels: NETWORK_NEST,
  },
  {
    kind: "code",
    id: "g8-web",
    title: { en: "Web Workshop", th: "โรงงานเว็บ" },
    skill: { en: "HTML pages", th: "หน้าเว็บ HTML" },
    emoji: "🧱",
    levels: WEB_WORKSHOP,
  },
];
