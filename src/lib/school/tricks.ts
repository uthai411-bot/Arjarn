import type { Beat, ExamCoach, Topic, Trick } from "./types";

/** The class with its "Trick time" page: just before the recap, or at the end when the class has no recap page. */
export function classBeats(topic: Topic, lang: "en" | "th"): Beat[] {
  const beats = (topic.lecture?.length ? topic.lecture : topic.teach) ?? [];
  if (!topic.tricks?.length || !beats.length) return beats;
  const page: Beat[] = [{ part: lang === "th" ? "🪄 เวลาเคล็ดลับ" : "🪄 Trick time" }, ...topic.tricks.flatMap((k) => k.class)];
  const recap = beats.findLastIndex((b) => "part" in b && /recap|สรุป|ทบทวน/i.test(b.part));
  return recap > 0 ? [...beats.slice(0, recap), ...page, ...beats.slice(recap)] : [...beats, ...page];
}

type ExamMove = { emoji: string; name: string; text: string };

const MOVES_EN: ExamMove[] = [
  { emoji: "🔍", name: "Read it two times", text: "Underline what the question asks for. It is often in the last sentence. Circle small words such as NOT, left, altogether and more than." },
  { emoji: "🚦", name: "Two rounds", text: "Round 1: do every question you can do quickly. Put a star beside the hard ones. Round 2: go back to the stars." },
  { emoji: "🎯", name: "Guess the size first", text: "Round the numbers and make a quick guess. If your answer is far from the guess, look for the mistake." },
  { emoji: "✂️", name: "Cross out, then choose", text: "In a multiple-choice question, cross out answers that are too big, too small or have the wrong unit. Then work out which one is right." },
  { emoji: "📏", name: "Finish the job", text: "Is the unit right? Does the question want simplest form, a decimal or a whole number? Did you do every step?" },
  { emoji: "⏰", name: "Save time to check", text: "Keep the last few minutes. Look for empty boxes first. Then use the 10-second checks on the answers you are not sure of." },
];

const MOVES_TH: ExamMove[] = [
  { emoji: "🔍", name: "อ่านโจทย์สองรอบ", text: "ขีดเส้นใต้สิ่งที่โจทย์ถาม ซึ่งมักอยู่ประโยคสุดท้าย แล้ววงคำสำคัญ เช่น ไม่ อย่างน้อย จำนวนเต็ม และเงื่อนไขของตัวแปร" },
  { emoji: "🚦", name: "ทำสองรอบ", text: "รอบแรกทำทุกข้อที่ทำได้เร็ว ข้อยากให้ใส่ดาวไว้ก่อน รอบสองค่อยกลับมาทำข้อที่มีดาว" },
  { emoji: "🎯", name: "กะคำตอบก่อน", text: "ประมาณคร่าว ๆ ว่าคำตอบเป็นบวกหรือลบ มากหรือน้อย ถ้าคำตอบจริงต่างจากที่กะไว้มาก ให้กลับไปหาจุดผิด" },
  { emoji: "✂️", name: "ตัดก่อนเลือก", text: "ข้อเลือกตอบ ให้ตัดตัวเลือกที่เป็นไปไม่ได้ออกก่อน เช่น ผิดเครื่องหมาย หรืออยู่นอกโดเมน แล้วจึงคิดหาข้อที่ถูก" },
  { emoji: "📏", name: "ทำให้จบ", text: "ตรวจหน่วย รูปที่โจทย์ต้องการ และคำตอบที่ต้องตัดทิ้ง ข้อแสดงวิธีทำต้องเขียนเหตุผลให้ครบทุกขั้น" },
  { emoji: "⏰", name: "เหลือเวลาไว้ตรวจ", text: "เก็บเวลาช่วงท้ายไว้ ดูข้อที่ยังไม่ได้ตอบก่อน แล้วใช้วิธีตรวจใน 10 วินาทีกับข้อที่ไม่มั่นใจ" },
];

/** Six habits for any maths test, shown at the top of the trick book, in the language of the course. */
export const examMoves = (lang: "en" | "th"): ExamMove[] => (lang === "th" ? MOVES_TH : MOVES_EN);

/** The exam coach's advice as plain text for the AI teacher (without the questions to try). */
export function examText(exam: ExamCoach | undefined): string {
  if (!exam) return "";
  return `\n\nExam advice for this topic:\n${exam.spot.map((x) => `- See ${x.see} → ${x.use}`).join("\n")}\nCommon mistakes:\n${exam.traps.map((x) => `- ${x.wrong} → ${x.fix}`).join("\n")}\nQuick check: ${exam.check}`;
}

/** The tricks as plain text for the AI teacher, so its hints use the same ones the class taught. */
export function tricksText(tricks: Trick[] | undefined): string {
  if (!tricks?.length) return "";
  return `\n\nTricks taught in this topic (remind the child of these when they fit):\n${tricks.map((k) => `- ${k.name}: "${k.say}" ${k.steps.join(" ")} Use when ${k.when}`).join("\n")}`;
}
