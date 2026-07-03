import { Language } from "@/types";

const dict = {
  appName: { th: "AJARN", en: "AJARN" },
  whoIsLearning: { th: "ใครกำลังจะเรียนวันนี้?", en: "Who's learning today?" },
  addProfile: { th: "เพิ่มโปรไฟล์", en: "Add profile" },
  editProfiles: { th: "แก้ไขโปรไฟล์", en: "Edit profiles" },
  done: { th: "เสร็จแล้ว", en: "Done" },
  yourJourney: { th: "เส้นทางของเธอ", en: "Your journey" },
  backToProfiles: { th: "กลับไปเลือกโปรไฟล์", en: "Back to profiles" },
  stars: { th: "ดาว", en: "stars" },
  locked: { th: "ล็อกอยู่", en: "Locked" },
  available: { th: "พร้อมเล่น", en: "Ready" },
  completed: { th: "สำเร็จแล้ว", en: "Completed" },
  parentDashboard: { th: "สำหรับผู้ปกครอง", en: "Parent dashboard" },
  askAjarn: { th: "ถาม AJARN", en: "Ask AJARN" },
  save: { th: "บันทึก", en: "Save" },
  cancel: { th: "ยกเลิก", en: "Cancel" },
  name: { th: "ชื่อ", en: "Name" },
  age: { th: "อายุ", en: "Age" },
  career: { th: "อาชีพในฝัน", en: "Dream career" },
  avatar: { th: "อวตาร", en: "Avatar" },
  language: { th: "ภาษา", en: "Language" },
  removeProfile: { th: "ลบโปรไฟล์", en: "Remove profile" },
  longPressHint: {
    th: "กดค้างที่โปรไฟล์เพื่อแก้ไข",
    en: "Long-press a profile to edit",
  },
  next: { th: "ต่อไป", en: "Next" },
  startActivity: { th: "เริ่มกิจกรรม", en: "Start activity" },
  startQuiz: { th: "เริ่มตอบคำถาม", en: "Start quiz" },
  tryAgain: { th: "ลองอีกครั้งนะ", en: "Try again" },
  greatJob: { th: "เก่งมาก!", en: "Great job!" },
  checkAnswer: { th: "ตรวจคำตอบ", en: "Check" },
  continueBtn: { th: "ไปต่อ", en: "Continue" },
  missionComplete: { th: "ทำภารกิจสำเร็จ!", en: "Mission complete!" },
  backToJourney: { th: "กลับไปที่เส้นทาง", en: "Back to journey" },
  playAgain: { th: "เล่นอีกครั้ง", en: "Play again" },
  youEarned: { th: "เธอได้รับ", en: "You earned" },
  missionsInStage: { th: "ภารกิจ", en: "Missions" },
  goodStoppingPoint: {
    th: "จุดพักที่ดีเลย! 🌟",
    en: "Good stopping point! 🌟",
  },
} as const;

export type DictKey = keyof typeof dict;

export function t(key: DictKey, lang: Language): string {
  return dict[key][lang];
}
