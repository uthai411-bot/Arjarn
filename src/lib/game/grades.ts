// Every grade of the Computer Science game world, Grade 4 (age 10) to Grade 12 (age 18).
// Each grade is 8 islands × 5 levels; the last level of an island is its boss.
// Island ids and level ids are unique across all grades (progress is keyed by level id).
import type { Line } from "./robotLevels";
import { Island, WORLD } from "./world";
import { GRADE_ISLANDS } from "./grades/all";

export interface Grade {
  id: string;
  number: number;
  /** Thai school year label. */
  thai: string;
  age: number;
  title: Line;
  /** One line about what this grade covers. */
  focus: Line;
  emoji: string;
  islands: Island[];
}

export const GRADES: Grade[] = [
  {
    id: "g4",
    number: 4,
    thai: "ป.4",
    age: 10,
    title: { en: "Code Islands", th: "หมู่เกาะนักโค้ด" },
    focus: { en: "Order, loops, bugs, if, variables, My Blocks, lists, data", th: "ลำดับ วนซ้ำ บั๊ก เงื่อนไข ตัวแปร บล็อกของฉัน ลิสต์ ข้อมูล" },
    emoji: "🏝️",
    islands: WORLD,
  },
  {
    id: "g5",
    number: 5,
    thai: "ป.5",
    age: 11,
    title: { en: "Logic Archipelago", th: "หมู่เกาะตรรกะ" },
    focus: { en: "Nested loops, repeat-until, inputs, AND/OR/NOT, search, sort, bytes, the internet", th: "วนซ้อน วนจนกว่า บล็อกรับค่า และ/หรือ/ไม่ ค้นหา เรียงลำดับ ไบต์ อินเทอร์เน็ต" },
    emoji: "🧭",
    islands: GRADE_ISLANDS.g5,
  },
  {
    id: "g6",
    number: 6,
    thai: "ป.6",
    age: 12,
    title: { en: "Bridge to Text Code", th: "สะพานสู่โค้ดตัวอักษร" },
    focus: { en: "Typed robot code, tracing, sorting algorithms, spreadsheets, ciphers, staying safe", th: "พิมพ์โค้ดสั่งหุ่นยนต์ อ่านโค้ด อัลกอริทึมเรียงลำดับ ตารางข้อมูล รหัสลับ ความปลอดภัย" },
    emoji: "🌉",
    islands: GRADE_ISLANDS.g6,
  },
  {
    id: "g7",
    number: 7,
    thai: "ม.1",
    age: 13,
    title: { en: "Python Harbor", th: "ท่าเรือไพทอน" },
    focus: { en: "Python: print, input, if, for, while, debugging · binary · logic gates", th: "ไพทอน: print input if for while หาบั๊ก · เลขฐานสอง · ลอจิกเกต" },
    emoji: "🐍",
    islands: GRADE_ISLANDS.g7,
  },
  {
    id: "g8",
    number: 8,
    thai: "ม.2",
    age: 14,
    title: { en: "Function Forest", th: "ป่าฟังก์ชัน" },
    focus: { en: "Functions, lists, strings, grids, search & sort code, networks, web pages", th: "ฟังก์ชัน ลิสต์ ข้อความ ตาราง 2 มิติ โค้ดค้นหาและเรียง เครือข่าย หน้าเว็บ" },
    emoji: "🌲",
    islands: GRADE_ISLANDS.g8,
  },
  {
    id: "g9",
    number: 9,
    thai: "ม.3",
    age: 15,
    title: { en: "Data Delta", th: "สามเหลี่ยมปากแม่น้ำข้อมูล" },
    focus: { en: "Dictionaries, recursion, simulation, data analysis, SQL, security, efficiency", th: "ดิกชันนารี การเรียกตัวเอง การจำลอง วิเคราะห์ข้อมูล SQL ความปลอดภัย ประสิทธิภาพ" },
    emoji: "📊",
    islands: GRADE_ISLANDS.g9,
  },
  {
    id: "g10",
    number: 10,
    thai: "ม.4",
    age: 16,
    title: { en: "Algorithm Peaks (GCSE)", th: "ยอดเขาอัลกอริทึม (GCSE)" },
    focus: { en: "Standard algorithms, robust code, Boolean logic, data representation, compression, CPU, SQL", th: "อัลกอริทึมมาตรฐาน โค้ดที่ทนทาน ตรรกะบูลีน การแทนข้อมูล การบีบอัด ซีพียู SQL" },
    emoji: "⛰️",
    islands: GRADE_ISLANDS.g10,
  },
  {
    id: "g11",
    number: 11,
    thai: "ม.5",
    age: 17,
    title: { en: "Structure Station", th: "สถานีโครงสร้างข้อมูล" },
    focus: { en: "Classes, inheritance, stacks, queues, linked lists, files, SQL joins, Big-O, ethics & law", th: "คลาส การสืบทอด สแตก คิว ลิงก์ลิสต์ ไฟล์ SQL JOIN Big-O จริยธรรมและกฎหมาย" },
    emoji: "🏗️",
    islands: GRADE_ISLANDS.g11,
  },
  {
    id: "g12",
    number: 12,
    thai: "ม.6",
    age: 18,
    title: { en: "Theory Summit (A-level)", th: "ยอดเขาทฤษฎี (A-level)" },
    focus: { en: "Trees, graphs, shortest paths, hashing, automata, Turing machines, assembly, number systems", th: "ต้นไม้ กราฟ เส้นทางสั้นสุด แฮช ออโตมาตา เครื่องทัวริง แอสเซมบลี ระบบตัวเลข" },
    emoji: "🎓",
    islands: GRADE_ISLANDS.g12,
  },
];

export const GRADES_HREF = "/prototype/world";
export const gradeHref = (id: string) => `/prototype/world/${id}`;

export function findGrade(id: string): Grade | null {
  return GRADES.find((g) => g.id === id) ?? null;
}

export function findIsland(id: string): { grade: Grade; island: Island; index: number } | null {
  for (const grade of GRADES) {
    const index = grade.islands.findIndex((i) => i.id === id);
    if (index !== -1) return { grade, island: grade.islands[index], index };
  }
  return null;
}
