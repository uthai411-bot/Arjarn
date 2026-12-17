// Dream Jobs City: Thai screen words. The English text (job names, pitches, titles) stays the data and the key;
// the screens ask jt(lang, english). Case files (cases/*.ts) are not translated here. No imports (Node loads this).

export type JLang = "th" | "en";

/** Thai for the Dream Jobs City data words, keyed by the English text. */
export const JOBS_TH: Record<string, string> = {
  "Doctor": "หมอ",
  "Chemist": "นักเคมี",
  "Physicist": "นักฟิสิกส์",
  "Scientist": "นักวิทยาศาสตร์",
  "Programmer": "โปรแกรมเมอร์",
  "Astronaut": "นักบินอวกาศ",
  "Vet": "สัตวแพทย์",
  "Creature Clinic": "คลินิกสัตว์ประหลาด",
  "Potion Lab": "ห้องยาวิเศษ",
  "Gadget Park": "สวนแกดเจ็ต",
  "Wild Lab": "แล็บป่า",
  "Bot Agency": "เอเจนซีบอท",
  "Star Port": "ท่าอวกาศ",
  "Pet Hospital": "โรงพยาบาลสัตว์เลี้ยง",
  "Help cute monsters, robots and people feel better.": "ช่วยสัตว์ประหลาดน่ารัก หุ่นยนต์ และผู้คนให้หายป่วย",
  "Brew magic potions that are really chemistry.": "ต้มยาวิเศษที่จริงๆ แล้วคือเคมี",
  "Build gadgets and stunts that run on real physics.": "สร้างแกดเจ็ตและผาดโผนที่ทำงานด้วยฟิสิกส์จริง",
  "Watch and study strange creatures and plants in the wild.": "สังเกตและศึกษาสัตว์และพืชแปลกๆ ในป่า",
  "Code and debug robots that help the whole city.": "เขียนโค้ดและแก้บั๊กหุ่นยนต์ที่ช่วยทั้งเมือง",
  "Fly rockets and explore space": "ขับจรวดและสำรวจอวกาศ",
  "Care for animals big and small": "ดูแลสัตว์ตัวใหญ่ตัวเล็ก",
  "Welcome to the Creature Clinic, Doctor! Patients are waiting.": "ยินดีต้อนรับสู่คลินิกสัตว์ประหลาด คุณหมอ! คนไข้รออยู่แล้ว",
  "Welcome to the Potion Lab, Chemist! The cauldrons are bubbling.": "ยินดีต้อนรับสู่ห้องยาวิเศษ นักเคมี! หม้อต้มกำลังเดือดปุดๆ",
  "Welcome to Gadget Park, Physicist! The rides are waiting for your ideas.": "ยินดีต้อนรับสู่สวนแกดเจ็ต นักฟิสิกส์! เครื่องเล่นรอไอเดียของเธออยู่",
  "Welcome to the Wild Lab, Scientist! Grab your magnifier and tread softly.": "ยินดีต้อนรับสู่แล็บป่า นักวิทยาศาสตร์! หยิบแว่นขยายแล้วเดินเบาๆ นะ",
  "Welcome to the Bot Agency, Programmer! The city's robots need your code.": "ยินดีต้อนรับสู่เอเจนซีบอท โปรแกรมเมอร์! หุ่นยนต์ของเมืองรอโค้ดของเธออยู่",
  "You seem to love helping patients! Try more Creature Clinic cases.": "เธอน่าจะชอบช่วยคนไข้นะ! ลองเคสในคลินิกสัตว์ประหลาดเพิ่มสิ",
  "You seem to love potions! Try more Potion Lab cases.": "เธอน่าจะชอบยาวิเศษนะ! ลองเคสในห้องยาวิเศษเพิ่มสิ",
  "You seem to love gadgets! Try more Gadget Park cases.": "เธอน่าจะชอบแกดเจ็ตนะ! ลองเคสในสวนแกดเจ็ตเพิ่มสิ",
  "You seem to love wild creatures! Try more Wild Lab cases.": "เธอน่าจะชอบสัตว์ป่านะ! ลองเคสในแล็บป่าเพิ่มสิ",
  "You seem to love coding! Try more Bot Agency cases.": "เธอน่าจะชอบเขียนโค้ดนะ! ลองเคสในเอเจนซีบอทเพิ่มสิ",
  "This is a make-believe clinic. If you feel poorly or get hurt in real life, tell an adult.": "นี่คือคลินิกสมมติ ถ้าเธอไม่สบายหรือบาดเจ็บจริงๆ ให้บอกผู้ใหญ่นะ",
  "Gadget Park is make-believe. Use toy batteries only, never the plugs in the wall.": "สวนแกดเจ็ตเป็นของสมมติ ใช้แค่แบตเตอรี่ของเล่น ห้ามเล่นปลั๊กไฟที่ผนังเด็ดขาด",
  "Wild Lab rule: watch animals gently, never hurt them, and put them back where you found them.": "กฎแล็บป่า: ดูสัตว์เบาๆ ห้ามทำร้าย และเอาไปวางคืนที่เดิมนะ",
  "🧪 Start brewing": "🧪 เริ่มต้มยา",
  "⚙️ Start": "⚙️ เริ่ม",
  "🔬 Start": "🔬 เริ่ม",
  "💻 Start": "💻 เริ่ม",
  "🧩 Start": "🧩 เริ่ม",
  "🔍 Start the case": "🔍 เริ่มไขคดี",
  "🎚️ Start": "🎚️ เริ่ม",
  "Trainee": "ฝึกหัด",
  "Apprentice": "ลูกมือ",
  "Pro": "มือโปร",
  "Expert": "ผู้เชี่ยวชาญ",
  "Legend": "ตำนาน",
  "Little": "เด็กเล็ก",
  "Middle": "กลาง",
  "Big": "ใหญ่",
  "pictures and voice": "รูปภาพและเสียง",
  "simple rules": "กฎง่ายๆ",
  "numbers and reasoning": "ตัวเลขและการใช้เหตุผล",
  "Clue Detective": "นักสืบเบาะแส",
  "Mix & Measure": "ผสมและตวง",
  "Step Sequence": "เรียงขั้นตอน",
  "Slider Sim": "จำลองด้วยแถบเลื่อน",
  "muddy brown": "สีน้ำตาลขุ่น",
  "Career Fair Explorer": "นักสำรวจงานอาชีพ",
  "Try a taster case from every job at the Career Fair": "ลองเคสชิมลางจากทุกอาชีพที่งานอาชีพ",
  "Discovery Collector": "นักสะสมการค้นพบ",
};

/** The text in the child's language (English when there is no Thai pair). */
export const jt = (lang: JLang, en: string): string => (lang === "th" ? JOBS_TH[en] ?? en : en);

/** Thai or English by the child's language, for sentences with numbers or names. */
export const jx = (lang: JLang, th: string, en: string): string => (lang === "th" ? th : en);
