// Computing lessons (Grade 3–11) that have a matching Botopia game island: after the level, the child can
// take a break by using the same commands in the game. Only islands of the course grade or below.

import type { TopicId } from "@/lib/botopia/practice-topics";

export interface GameLink {
  island: number;
  /** a practice topic for the same skill, used when the island is not open yet */
  practice?: TopicId;
  th: string;
  en: string;
}

export const GAME_LINKS: Record<string, Record<string, GameLink>> = {
  "g3-computing": {
    t01: { island: 29, practice: "tinyloops", th: "สั่ง Nano ใช้บล็อกทำซ้ำ เหมือนในบทเรียน", en: "Make Nano use the Repeat block, just like the lesson." },
    t03: { island: 35, th: "ให้ Nano ทำซ้ำจนกว่าจะถึงธง", en: "Make Nano repeat until it reaches the flag." },
    t05: { island: 38, th: "ใช้ “ถ้า…ให้ทำ” กับเซนเซอร์ของ Nano", en: "Use if–then with Nano's sensor." },
    t07: { island: 40, th: "ใช้ลูปกับเงื่อนไขด้วยกัน", en: "Use loops and choices together." },
    t08: { island: 43, practice: "tinybugs", th: "เป็นนักสืบจับบั๊ก: ดู เดา ลอง แก้", en: "Be a bug detective: watch, guess, test, fix." },
    t11: { island: 41, th: "ส่งข้อความเป็นแพ็กเก็ตผ่านเราเตอร์", en: "Send messages as packets through routers." },
  },
  "g4-computing": {
    t02: { island: 2, practice: "loops", th: "หารูปแบบที่ซ้ำ แล้วใส่ในลูป", en: "Spot the pattern and put it in a loop." },
    t04: { island: 3, practice: "sensors", th: "ให้เซนเซอร์เลือกทางด้วย if / else", en: "Let sensors choose the way with if / else." },
    t05: { island: 47, th: "วางแผนก่อน แล้วเลือกคำสั่งให้เหมาะ", en: "Plan first, then pick the right command." },
    t08: { island: 50, practice: "debug", th: "ทดสอบและแก้บั๊กทีละอย่าง", en: "Test and fix one bug at a time." },
    t14: { island: 49, th: "เล่นด่านกลางคืน และทบทวนการอยู่ออนไลน์อย่างปลอดภัย", en: "Play the night levels and think about staying safe online." },
  },
  "g5-computing": {
    t01: { island: 53, th: "ใช้ตัวนับจำค่าตัวเลข เหมือนตัวแปร", en: "Use a counter to remember a number, like a variable." },
    t02: { island: 54, practice: "sensors", th: "ตัดสินใจด้วย AND, OR, NOT", en: "Make choices with AND, OR, NOT." },
    t03: { island: 47, practice: "until", th: "เลือกว่าจะใช้ลูปแบบนับหรือลูปแบบเช็ก", en: "Choose a counting loop or a checking loop." },
    t06: { island: 50, practice: "debug", th: "ล่าบั๊ก: เดา ทดสอบ แก้", en: "Hunt bugs: predict, test, fix." },
    t12: { island: 57, th: "ดูข้อความเดินทางเป็นแพ็กเก็ต", en: "See messages travel as packets." },
    t13: { island: 58, th: "สร้างกฎตรวจรหัสผ่านให้ปลอดภัย", en: "Build rules that check passwords and messages." },
  },
  "g6-computing": {
    t01: { island: 63, th: "อ่านโค้ดแบบ Python ก่อนลงมือเขียน", en: "Read Python-shaped code before you write it." },
    t04: { island: 8, practice: "python", th: "เขียน while กับ if / else สั่ง Nano", en: "Command Nano with while and if / else." },
    t05: { island: 64, practice: "python", th: "พิมพ์คำสั่งลูปเป็นโค้ดจริง", en: "Type loops as real code." },
    t07: { island: 65, practice: "debug", th: "อ่านข้อความ error แล้วแก้โค้ด", en: "Read error messages and fix the code." },
    t09: { island: 62, th: "เล่นกับบิตและไบต์", en: "Play with bits and bytes." },
  },
  "g7-computing": {
    t01: { island: 9, practice: "vars", th: "เก็บและเปลี่ยนค่าในตัวแปรด้วย Python", en: "Store and change values in Python variables." },
    t02: { island: 9, th: "เก็บและเปลี่ยนค่าในตัวแปรด้วย Python", en: "Store and change values in Python variables." },
    t06: { island: 72, th: "ใช้ while แล้วทดสอบด้วยข้อมูลหลายแบบ", en: "Use while loops and test with different kinds of data." },
    t07: { island: 53, th: "ค้นหาทีละช่อง แล้วนับจำนวนก้าว", en: "Search one spot at a time and count the steps." },
    t13: { island: 57, th: "ดูข้อความเดินทางเป็นแพ็กเก็ต", en: "See messages travel as packets." },
  },
  "g8-computing": {
    t02: { island: 10, th: "เลือกทางด้วย if / elif / else ใน Python", en: "Choose with if / elif / else in Python." },
    t05: { island: 11, practice: "lists", th: "เก็บค่าในลิสต์ แล้ววนลูปอ่าน", en: "Keep values in a list and loop over them." },
    t07: { island: 73, th: "แปลงเลขฐานสองและฐานสิบหกด้วยโค้ด", en: "Turn numbers into binary and hex with code." },
    t08: { island: 70, th: "ใช้ AND, OR, NOT และ XOR", en: "Use AND, OR, NOT and XOR." },
    t09: { island: 70, th: "ใช้ AND, OR, NOT และ XOR", en: "Use AND, OR, NOT and XOR." },
  },
  "g9-computing": {
    t01: { island: 73, th: "แปลงเลขฐานสองและฐานสิบหกด้วยโค้ด", en: "Turn numbers into binary and hex with code." },
    t04: { island: 80, th: "เสียงและภาพเป็นข้อมูล และการบีบอัด", en: "Sound and pictures as data, and compression." },
    t05: { island: 82, th: "แยก เรียง และประกอบแพ็กเก็ตใหม่", en: "Split, reorder and rebuild packets." },
    t09: { island: 91, th: "ป้องกันโปรแกรมจากข้อมูลที่ไม่ปลอดภัย", en: "Protect a program from unsafe input." },
    t11: { island: 72, th: "ใช้ while แล้วทดสอบด้วยข้อมูลหลายแบบ", en: "Use while loops and test with different kinds of data." },
    t12: { island: 86, th: "ใช้ลิสต์สองมิติกับลูปซ้อน", en: "Use 2D lists with nested loops." },
  },
  "g10-uk-cs": {
    t01: { island: 93, th: "สร้าง CPU จำลอง: ดึง ถอดรหัส ทำงาน", en: "Build a toy CPU: fetch, decode, execute." },
    t09: { island: 104, th: "วางแผนโครงงาน ทดสอบ แล้วสร้างจริง", en: "Plan a project, test it and build it." },
    t10: { island: 15, practice: "search", th: "เขียนการเรียงลำดับแล้วนับขั้นตอน", en: "Code sorting and count its steps." },
    t11: { island: 11, practice: "lists", th: "เก็บค่าในลิสต์ แล้ววนลูปอ่าน", en: "Keep values in a list and loop over them." },
    t13: { island: 86, th: "ใช้ลิสต์สองมิติกับลูปซ้อน", en: "Use 2D lists with nested loops." },
    t15: { island: 101, th: "ต่อวงจรตรรกะจนเป็นวงจรบวก", en: "Build logic circuits up to an adder." },
    t16: { island: 101, th: "ต่อวงจรตรรกะจนเป็นวงจรบวก", en: "Build logic circuits up to an adder." },
  },
  "g10-us-csp": {
    t03: { island: 73, th: "แปลงเลขฐานสองและฐานสิบหกด้วยโค้ด", en: "Turn numbers into binary and hex with code." },
    t04: { island: 98, th: "ทำให้ข้อมูลเล็กลงด้วยการบีบอัด", en: "Make data smaller with compression." },
    t07: { island: 70, th: "ใช้ AND, OR, NOT และ XOR", en: "Use AND, OR, NOT and XOR." },
    t08: { island: 10, th: "เลือกทางด้วย if / elif / else ใน Python", en: "Choose with if / elif / else in Python." },
    t09: { island: 11, practice: "lists", th: "เก็บค่าในลิสต์ แล้ววนลูปอ่าน", en: "Keep values in a list and loop over them." },
    t11: { island: 14, practice: "search", th: "เขียนการค้นหาแบบเส้นตรงและแบบแบ่งครึ่ง", en: "Code linear search and binary search." },
    t15: { island: 16, practice: "strings", th: "เข้ารหัสและถอดรหัสข้อความ", en: "Encode and decode secret messages." },
  },
  "g11-uk-cs": {
    t07: { island: 112, th: "เขียนภาษาแอสเซมบลีที่มีการกระโดด", en: "Write assembly with branches." },
    t11: { island: 113, th: "เชื่อมตารางและสรุปข้อมูล", en: "Join tables and summarise data." },
    t12: { island: 105, th: "นับขั้นตอนว่าโปรแกรมช้าลงอย่างไร", en: "Count steps to see how programs grow." },
    t14: { island: 106, th: "ใช้สแตกและคิว", en: "Use stacks and queues." },
  },
  "g11-ib-cs": {
    t01: { island: 93, th: "สร้าง CPU จำลอง: ดึง ถอดรหัส ทำงาน", en: "Build a toy CPU: fetch, decode, execute." },
    t04: { island: 73, th: "แปลงเลขฐานสองและฐานสิบหกด้วยโค้ด", en: "Turn numbers into binary and hex with code." },
    t05: { island: 101, th: "ต่อวงจรตรรกะจนเป็นวงจรบวก", en: "Build logic circuits up to an adder." },
    t13: { island: 77, th: "แบ่งงานเป็นฟังก์ชันช่วย", en: "Split a task into helper functions." },
    t14: { island: 106, th: "ใช้สแตกและคิว", en: "Use stacks and queues." },
    t15: { island: 97, th: "เรียงแบบ merge sort", en: "Sort with merge sort." },
  },
};
