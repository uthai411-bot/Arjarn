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
  doctor: { th: "หมอ", en: "Doctor" },
  it_engineer: { th: "วิศวกรไอที", en: "IT Engineer" },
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
} as const;

export type DictKey = keyof typeof dict;

export function t(key: DictKey, lang: Language): string {
  return dict[key][lang];
}
