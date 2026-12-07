// Grade 9 (ม.3) islands, in play order. Value imports use explicit .ts extensions so the
// Node verifiers (scripts/verify-*.mjs) can load this file directly.
import type { Island } from "../world";
import { DICTIONARY_DELTA } from "./g9/dictDelta.ts";
import { RECURSION_RAPIDS } from "./g9/recursionRapids.ts";
import { SIMULATION_SHOALS } from "./g9/simulationShoals.ts";
import { DATA_DOCK } from "./g9/dataDock.ts";
import { SQL_SPRINGS } from "./g9/sqlSprings.ts";
import { CIPHER_COVE } from "./g9/cipherCove.ts";
import { EFFICIENCY_ESTUARY } from "./g9/efficiencyEstuary.ts";
import { PROJECT_PENINSULA } from "./g9/projectPeninsula.ts";

export const G9_ISLANDS: Island[] = [
  {
    kind: "code",
    id: "g9-dicts",
    title: { en: "Dictionary Delta", th: "สามเหลี่ยมปากแม่น้ำดิกชันนารี" },
    skill: { en: "dictionaries", th: "ดิกชันนารี" },
    emoji: "📖",
    levels: DICTIONARY_DELTA,
  },
  {
    kind: "code",
    id: "g9-recursion",
    title: { en: "Recursion Rapids", th: "แก่งเรียกซ้ำ" },
    skill: { en: "recursion", th: "การเรียกซ้ำ" },
    emoji: "🌀",
    levels: RECURSION_RAPIDS,
  },
  {
    kind: "code",
    id: "g9-simulation",
    title: { en: "Simulation Shoals", th: "สันดอนจำลอง" },
    skill: { en: "random & simulation", th: "การสุ่มและการจำลอง" },
    emoji: "🎲",
    levels: SIMULATION_SHOALS,
  },
  {
    kind: "code",
    id: "g9-data",
    title: { en: "Data Dock", th: "ท่าข้อมูล" },
    skill: { en: "CSV data & statistics", th: "ข้อมูล CSV และสถิติ" },
    emoji: "📊",
    levels: DATA_DOCK,
  },
  {
    kind: "code",
    id: "g9-sql",
    title: { en: "SQL Springs", th: "น้ำพุ SQL" },
    skill: { en: "SQL queries", th: "คำสั่ง SQL" },
    emoji: "🗄️",
    levels: SQL_SPRINGS,
  },
  {
    kind: "code",
    id: "g9-security",
    title: { en: "Cipher Cove", th: "อ่าวรหัสลับ" },
    skill: { en: "ciphers & passwords", th: "รหัสลับและรหัสผ่าน" },
    emoji: "🔐",
    levels: CIPHER_COVE,
  },
  {
    kind: "puzzle",
    id: "g9-efficiency",
    title: { en: "Efficiency Estuary", th: "ปากน้ำประสิทธิภาพ" },
    skill: { en: "algorithm efficiency", th: "ประสิทธิภาพของอัลกอริทึม" },
    emoji: "⏱️",
    levels: EFFICIENCY_ESTUARY,
  },
  {
    kind: "code",
    id: "g9-project",
    title: { en: "Project Peninsula", th: "แหลมโปรเจกต์" },
    skill: { en: "multi-function programs", th: "โปรแกรมหลายฟังก์ชัน" },
    emoji: "🏗️",
    levels: PROJECT_PENINSULA,
  },
];
