import { Language } from "@/types";
import { TutorContext } from "@/lib/tutor-prompt";

export interface SuggestionChip {
  label: string;
  message: string;
}

export function buildSuggestionChips(
  context: TutorContext,
  careerName: string,
  language: Language
): SuggestionChip[] {
  const missionTitle = language === "th" ? context.missionTitle_th : context.missionTitle_en;

  if (missionTitle) {
    return language === "th"
      ? [
          { label: "อธิบายอีกครั้งได้ไหม", message: `ช่วยอธิบายเรื่อง "${missionTitle}" อีกครั้งได้ไหม` },
          { label: "ทำไมถึงสำคัญ", message: `ทำไมเรื่อง "${missionTitle}" ถึงสำคัญ` },
          { label: "หนูไม่เข้าใจโจทย์", message: "หนูไม่เข้าใจคำถามข้อนี้ ช่วยหน่อยได้ไหม" },
        ]
      : [
          { label: "Explain again", message: `Can you explain "${missionTitle}" again?` },
          { label: "Why does it matter?", message: `Why does "${missionTitle}" matter?` },
          { label: "I don't understand the quiz", message: "I don't understand this quiz question, can you help?" },
        ];
  }

  return language === "th"
    ? [
        { label: `เล่าเรื่อง${careerName}เพิ่ม`, message: `เล่าเรื่องอาชีพ${careerName}ให้ฟังเพิ่มหน่อยได้ไหม` },
        { label: "ควรเริ่มตรงไหนดี", message: "หนูควรเริ่มเล่นภารกิจไหนก่อนดี" },
        { label: "ทำงานยังไง", message: `${careerName}ทำงานอย่างไรบ้าง` },
      ]
    : [
        { label: `Tell me about ${careerName}`, message: `Tell me more about being a ${careerName}` },
        { label: "Where should I start?", message: "Which mission should I start with?" },
        { label: "How does it work?", message: `How does a ${careerName} work day to day?` },
      ];
}
