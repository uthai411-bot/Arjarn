// UI chrome strings for the prep pages. Chrome follows the child's language (usePrepText), except
// English Program subjects, which are English throughout by design. A regular-track (Thai) paper
// keeps its Thai questions in English mode, with English chrome around it (EN_REGULAR). Pick the
// table with prepText()/usePrepText() instead of writing language ternaries in components. Content text (stems, solutions, lessons) comes
// from the JSON and is never translated here.
import type { SubjectInfo } from "./subjects";

export type PrepLang = "th" | "en";

export interface PrepText {
  // ---- shared ----
  loading: string;
  /** Main title of a subject in this language. */
  subjectTitle: (info: SubjectInfo) => string;
  /** Title of a topic (topics.json has both). */
  topicTitle: (title: { th: string; en: string }) => string;
  levelName: (level: 1 | 2 | 3 | 4 | 5) => string;
  /** Level-4 (Olympiad) sets: marks per question, points total, progressive hints. */
  marksLabel: (marks: number) => string;
  pointsLine: (earned: number, possible: number) => string;
  hintBtn: (shown: number, total: number) => string;

  // ---- subject home ----
  backToSubjectsAria: string;
  homeKicker: (info: SubjectInfo) => string;
  /** Second line under the subject title (null = none). */
  homeSubtitle: (info: SubjectInfo) => string | null;
  tabSets: string;
  tabLessons: string;
  notReady: string;
  setRange: (from: number, to: number) => string;
  setTileAria: (n: number, questions: number, minutes: number, pct: number | null) => string;
  questionsShort: (n: number) => string;
  gradeHeading: (grade: number) => string;
  topicScoreTitle: string;
  needsReview: string;

  // ---- lesson ----
  backToSubjectAria: string;
  lessonKicker: (subjectTitle: string, grade: number | null) => string;
  lessonFallbackTitle: string;
  /** Show the other language's topic title under the heading. */
  showAltTopicTitle: boolean;
  topicNotFound: string;
  keyPoints: string;
  exampleN: (n: number) => string;
  tryFirst: string;
  examTips: string;
  nextTopic: (title: string) => string;

  // ---- exam: shell / intro ----
  setTitle: (n: number) => string;
  resultTitle: (n: number) => string;
  backToSetsAria: string;
  loadingPaper: string;
  setMissingTitle: string;
  setMissingBody: string;
  backToSets: string;
  questionsUnit: string;
  minutesUnit: string;
  rules: string[];
  timedLabel: string;
  resume: (answered: number) => string;
  restart: string;
  start: string;

  // ---- exam: paper ----
  progress: (current: number, total: number, answered: number) => string;
  timeLeftAria: (time: string) => string;
  untimed: (elapsed: string) => string;
  flagTitle: string;
  answerLabel: string;
  numberPlaceholder: string;
  answerSheetAria: string;
  sheetItemAria: (n: number, done: boolean, flagged: boolean) => string;
  prev: string;
  next: string;
  submitFull: string;
  submitShort: string;
  confirmAria: string;
  confirmTitle: string;
  confirmBody: (answered: number, total: number) => string;
  keepGoing: string;
  submitNow: string;

  // ---- results ----
  timeUp: string;
  scoreLine: (pct: number, time: string) => string;
  message: (pct: number) => string;
  retry: string;
  nextSet: string;
  byTopic: string;
  byTopicHint: string;
  solutions: string;
  filterWrong: string;
  filterAll: string;
  allCorrect: string;

  // ---- review card ----
  noAnswer: string;
  correctAria: string;
  wrongAria: string;
  topicLabel: (title: string) => string;
  showPassage: string;
  correctOption: string;
  chosenOption: string;
  yourAnswerLabel: string;
  correctAnswerLabel: string;
  showSteps: string;
  hideSteps: string;
  trapLabel: string;
  wrongSummary: (yours: string, correct: string) => string;

  // ---- rich text (screen-reader labels) ----
  fractionAria: (whole: string | undefined, num: string, den: string) => string;
  blankAria: string;
  figureAlt: string;
}

const TH: PrepText = {
  loading: "กำลังโหลด…",
  subjectTitle: (info) => info.title.th,
  topicTitle: (title) => title.th,
  levelName: (level) => ({ 1: "อุ่นเครื่อง", 2: "มาตรฐานสาธิต", 3: "ท้าทาย", 4: "โอลิมปิก (ท้าทายสูง)", 5: "O-NET ป.6 จำลอง (ข้อสอบกลางประเทศ)" })[level],
  marksLabel: (m) => `${m} คะแนน`,
  pointsLine: (e, p) => `ได้ ${e} จาก ${p} คะแนน`,
  hintBtn: (shown, total) => (shown === 0 ? `💡 ขอใบ้ (1/${total})` : shown < total ? `💡 ใบ้เพิ่ม (${shown + 1}/${total})` : "💡 ใบ้ครบแล้ว"),

  backToSubjectsAria: "กลับไปเลือกวิชา",
  homeKicker: (info) => `ฝึกสอบเข้า ม.1 สาธิต · ${info.title.en}`,
  homeSubtitle: () => null,
  tabSets: "📝 ชุดข้อสอบ",
  tabLessons: "📘 บทสรุปเนื้อหา",
  notReady: "ยังไม่มีเนื้อหาของวิชานี้ หรือโหลดไม่สำเร็จ ลองใหม่อีกครั้งนะ",
  setRange: (from, to) => `· ชุดที่ ${from}–${to}`,
  setTileAria: (n, questions, minutes, pct) =>
    `ชุดที่ ${n}, ${questions} ข้อ, ${minutes} นาที${pct !== null ? `, คะแนนดีที่สุด ${pct}%` : ""}`,
  questionsShort: (n) => `${n} ข้อ`,
  gradeHeading: (grade) => `เนื้อหา ป.${grade}`,
  topicScoreTitle: "ตอบถูกในหัวข้อนี้",
  needsReview: "ควรทบทวน · ",

  backToSubjectAria: "กลับไปหน้าวิชา",
  lessonKicker: (subjectTitle, grade) => `📘 บทสรุปเนื้อหา · ${subjectTitle}${grade !== null ? ` · ป.${grade}` : ""}`,
  lessonFallbackTitle: "บทเรียน",
  showAltTopicTitle: true,
  topicNotFound: "ไม่พบหัวข้อนี้",
  keyPoints: "สรุปสั้น ๆ",
  exampleN: (n) => `ตัวอย่างที่ ${n}`,
  tryFirst: "ลองคิดก่อน แล้วกดดูวิธีทำ ▼",
  examTips: "💡 เคล็ดลับทำข้อสอบ",
  nextTopic: (title) => `หัวข้อถัดไป: ${title}`,

  setTitle: (n) => `ชุดที่ ${n}`,
  resultTitle: (n) => `ชุดที่ ${n} · ผลสอบ`,
  backToSetsAria: "กลับไปเลือกชุดข้อสอบ",
  loadingPaper: "กำลังโหลดข้อสอบ…",
  setMissingTitle: "ชุดนี้ยังไม่พร้อม",
  setMissingBody: "ข้อสอบชุดนี้กำลังจัดทำอยู่ ลองชุดอื่นก่อนนะ",
  backToSets: "กลับไปเลือกชุด",
  questionsUnit: "ข้อ",
  minutesUnit: "นาที",
  rules: [
    "เลือกคำตอบที่ถูกที่สุดเพียงข้อเดียว ข้อเติมคำตอบให้พิมพ์เป็นตัวเลข",
    "ทำข้อไหนก่อนก็ได้ กด 🚩 เพื่อทำเครื่องหมายข้อที่จะกลับมาดู",
    "ห้ามใช้เครื่องคิดเลข เตรียมกระดาษทดไว้ข้าง ๆ เหมือนสอบจริง",
    "ส่งแล้วจะเห็นคะแนนและเฉลยวิธีทำทุกข้อ",
  ],
  timedLabel: "จับเวลาเหมือนสอบจริง",
  resume: (answered) => `ทำต่อจากที่ค้างไว้ (${answered} ข้อ)`,
  restart: "เริ่มใหม่",
  start: "เริ่มทำข้อสอบ",

  progress: (current, total, answered) => `ข้อ ${current} / ${total} · ตอบแล้ว ${answered}`,
  timeLeftAria: (time) => `เหลือเวลา ${time}`,
  untimed: (elapsed) => `ไม่จับเวลา · ${elapsed}`,
  flagTitle: "ทำเครื่องหมายไว้กลับมาดู",
  answerLabel: "ตอบ:",
  numberPlaceholder: "พิมพ์ตัวเลข เช่น 36, 2.5 หรือ 3/4",
  answerSheetAria: "กระดาษคำตอบ",
  sheetItemAria: (n, done, flagged) => `ข้อ ${n}${done ? " ตอบแล้ว" : ""}${flagged ? " ทำเครื่องหมายไว้" : ""}`,
  prev: "◀ ก่อนหน้า",
  next: "ถัดไป ▶",
  submitFull: "ส่งคำตอบ ✓",
  submitShort: "ส่ง",
  confirmAria: "ยืนยันการส่งคำตอบ",
  confirmTitle: "ส่งคำตอบเลยไหม?",
  confirmBody: (answered, total) =>
    `ตอบแล้ว ${answered} จาก ${total} ข้อ${answered < total ? ` · ยังไม่ได้ตอบ ${total - answered} ข้อ` : ""}`,
  keepGoing: "กลับไปทำต่อ",
  submitNow: "ส่งเลย",

  timeUp: "หมดเวลาแล้ว ระบบส่งคำตอบให้อัตโนมัติ",
  scoreLine: (pct, time) => `${pct}% · ใช้เวลา ${time}`,
  message: (pct) =>
    pct >= 80
      ? "เยี่ยมมาก! พร้อมสอบจริงแล้ว 🎉"
      : pct >= 60
        ? "ดีมาก! ทบทวนหัวข้อที่พลาดอีกนิดนะ 💪"
        : pct >= 40
          ? "มาถูกทางแล้ว ลองอ่านเฉลยแล้วทำชุดถัดไป 📘"
          : "ไม่เป็นไรนะ ทุกข้อที่ผิดคือสิ่งที่ได้เรียนรู้ ลองอ่านบทสรุปก่อน 🌱",
  retry: "↺ ทำชุดนี้อีกครั้ง",
  nextSet: "ชุดถัดไป ▶",
  byTopic: "คะแนนตามหัวข้อ",
  byTopicHint: "กดชื่อหัวข้อเพื่ออ่านบทสรุปเนื้อหา",
  solutions: "เฉลยวิธีทำ",
  filterWrong: "เฉพาะข้อที่พลาด",
  filterAll: "ทุกข้อ",
  allCorrect: "ถูกทุกข้อเลย! 🎉",

  noAnswer: "ไม่ได้ตอบ",
  correctAria: "ถูก",
  wrongAria: "ผิด",
  topicLabel: (title) => `หัวข้อ: ${title}`,
  showPassage: "ดูบทอ่าน",
  correctOption: "คำตอบที่ถูก",
  chosenOption: "ที่เลือก",
  yourAnswerLabel: "คำตอบของเรา:",
  correctAnswerLabel: "คำตอบที่ถูก:",
  showSteps: "ดูวิธีทำ ▼",
  hideSteps: "ซ่อนวิธีทำ ▲",
  trapLabel: "กับดักที่พบบ่อย:",
  wrongSummary: (yours, correct) => `ตอบ ${yours} · ที่ถูกคือ ${correct}`,

  fractionAria: (whole, num, den) => `${whole ? whole + " และ " : ""}${num} ส่วน ${den}`,
  blankAria: "ช่องว่าง",
  figureAlt: "รูปประกอบ",
};

const EN: PrepText = {
  loading: "Loading…",
  subjectTitle: (info) => info.title.en,
  topicTitle: (title) => title.en,
  levelName: (level) => ({ 1: "Warm-up", 2: "Satit EP standard", 3: "Challenge", 4: "Olympiad (stretch)", 5: "O-NET Grade 6 mock (national test)" })[level],
  marksLabel: (m) => `${m} marks`,
  pointsLine: (e, p) => `${e} of ${p} marks`,
  hintBtn: (shown, total) => (shown === 0 ? `💡 Hint (1/${total})` : shown < total ? `💡 Another hint (${shown + 1}/${total})` : "💡 All hints shown"),

  backToSubjectsAria: "Back to subjects",
  homeKicker: () => "Satit M.1 Entrance Prep · English Program",
  homeSubtitle: (info) => info.blurb.en,
  tabSets: "📝 Practice papers",
  tabLessons: "📘 Lessons",
  notReady: "This subject isn't ready yet, or it didn't load. Please try again later!",
  setRange: (from, to) => `· Sets ${from}–${to}`,
  setTileAria: (n, questions, minutes, pct) =>
    `Set ${n}, ${questions} questions, ${minutes} minutes${pct !== null ? `, best score ${pct}%` : ""}`,
  questionsShort: (n) => `${n} Qs`,
  gradeHeading: (grade) => `Primary ${grade} (P.${grade}) topics`,
  topicScoreTitle: "Correct answers in this topic",
  needsReview: "Review · ",

  backToSubjectAria: "Back to the subject",
  lessonKicker: (subjectTitle, grade) => `📘 Lesson · ${subjectTitle}${grade !== null ? ` · P.${grade}` : ""}`,
  lessonFallbackTitle: "Lesson",
  showAltTopicTitle: false,
  topicNotFound: "We couldn't find this topic.",
  keyPoints: "Key points",
  exampleN: (n) => `Example ${n}`,
  tryFirst: "Have a go first, then tap to see the steps ▼",
  examTips: "💡 Exam tips",
  nextTopic: (title) => `Next topic: ${title}`,

  setTitle: (n) => `Set ${n}`,
  resultTitle: (n) => `Set ${n} · Results`,
  backToSetsAria: "Back to the practice papers",
  loadingPaper: "Loading the paper…",
  setMissingTitle: "This set isn't ready yet",
  setMissingBody: "We're still writing this paper. Try another set for now!",
  backToSets: "Back to the sets",
  questionsUnit: "questions",
  minutesUnit: "minutes",
  rules: [
    "Choose the one best answer. For fill-in questions, type a number.",
    "Answer in any order. Tap 🚩 to flag a question to come back to.",
    "No calculators. Keep some scrap paper next to you, just like the real exam.",
    "After you hand in, you'll see your score and worked solutions for every question.",
  ],
  timedLabel: "Time me, like the real exam",
  resume: (answered) => `Carry on where I left off (${answered} answered)`,
  restart: "Start again",
  start: "Start the paper",

  progress: (current, total, answered) => `Question ${current} / ${total} · ${answered} answered`,
  timeLeftAria: (time) => `${time} left`,
  untimed: (elapsed) => `Untimed · ${elapsed}`,
  flagTitle: "Flag to come back to",
  answerLabel: "Answer:",
  numberPlaceholder: "Type a number, e.g. 36, 2.5 or 3/4",
  answerSheetAria: "Answer sheet",
  sheetItemAria: (n, done, flagged) => `Question ${n}${done ? ", answered" : ""}${flagged ? ", flagged" : ""}`,
  prev: "◀ Back",
  next: "Next ▶",
  submitFull: "Hand in ✓",
  submitShort: "Hand in",
  confirmAria: "Confirm handing in",
  confirmTitle: "Hand in your answers now?",
  confirmBody: (answered, total) =>
    `${answered} of ${total} answered${answered < total ? ` · ${total - answered} still blank` : ""}`,
  keepGoing: "Keep working",
  submitNow: "Hand in now",

  timeUp: "Time's up! Your answers were handed in automatically.",
  scoreLine: (pct, time) => `${pct}% · Time taken ${time}`,
  message: (pct) =>
    pct >= 80
      ? "Brilliant! You're ready for the real exam 🎉"
      : pct >= 60
        ? "Great work! Go over the topics you missed a little more 💪"
        : pct >= 40
          ? "You're on the right track. Read the solutions, then try the next set 📘"
          : "That's okay! Every mistake is something new learned. Try reading the lessons first 🌱",
  retry: "↺ Try this set again",
  nextSet: "Next set ▶",
  byTopic: "Score by topic",
  byTopicHint: "Tap a topic name to open its lesson.",
  solutions: "Worked solutions",
  filterWrong: "Only the ones I missed",
  filterAll: "All questions",
  allCorrect: "Every answer correct! 🎉",

  noAnswer: "No answer",
  correctAria: "Correct",
  wrongAria: "Wrong",
  topicLabel: (title) => `Topic: ${title}`,
  showPassage: "Show the passage",
  correctOption: "Correct answer",
  chosenOption: "Your choice",
  yourAnswerLabel: "Your answer:",
  correctAnswerLabel: "Correct answer:",
  showSteps: "Show steps ▼",
  hideSteps: "Hide steps ▲",
  trapLabel: "Common trap:",
  wrongSummary: (yours, correct) => `Your answer: ${yours} · Correct answer: ${correct}`,

  fractionAria: (whole, num, den) => `${whole ? whole + " and " : ""}${num} over ${den}`,
  blankAria: "blank",
  figureAlt: "Figure",
};

/** English chrome around a regular-track (Thai) paper, for a child who uses Botopia in English. */
const EN_REGULAR: PrepText = {
  ...EN,
  levelName: (level) => ({ 1: "Warm-up", 2: "Satit standard", 3: "Challenge", 4: "Olympiad (stretch)", 5: "O-NET Grade 6 mock (national test)" })[level],
  marksLabel: (m) => `${m} marks`,
  pointsLine: (e, p) => `${e} of ${p} marks`,
  hintBtn: (shown, total) => (shown === 0 ? `💡 Hint (1/${total})` : shown < total ? `💡 Another hint (${shown + 1}/${total})` : "💡 All hints shown"),
  homeKicker: () => "Satit M.1 Entrance Prep · Thai programme (papers in Thai)",
};

/** Chrome strings in this language. EP subjects are English throughout; a regular-track subject in
 *  English keeps its Thai papers but gets English chrome. */
export function prepText(lang: PrepLang, track: "regular" | "ep" = lang === "en" ? "ep" : "regular"): PrepText {
  if (lang === "th") return TH;
  return track === "ep" ? EN : EN_REGULAR;
}
