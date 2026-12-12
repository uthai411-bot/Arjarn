// Dream Jobs City: the list of jobs (districts) and the titles. Adding a job = a new cases file and one
// entry here (data only). Adding a case = one more entry in a cases file plus a star in `stars`.

import type { FutureDistrict, Job, JobCase } from "./types.ts";
import { DOCTOR_CASES } from "./cases/doctor.ts";
import { CHEMIST_CASES } from "./cases/chemist.ts";

export const JOBS: Job[] = [
  {
    id: "doctor",
    name: "Doctor",
    district: "Creature Clinic",
    icon: "🩺",
    color: "#e5383b",
    bg: "#ffe3e6",
    pitch: "Help cute monsters, robots and people feel better.",
    hello: "Welcome to the Creature Clinic, Doctor! Patients are waiting.",
    cases: DOCTOR_CASES,
    // a stethoscope: the ear pieces at the top, the tube curving down to the bell
    stars: [
      [18, 14], [30, 26], [38, 42], [44, 58], [52, 72],
      [64, 80], [76, 72], [82, 58], [78, 44], [70, 34],
    ],
    realPath: {
      en: "Real doctors study at medical school, pass licensing exams and train in hospitals for years. This game is make-believe play and can't replace any of that.",
      th: "การเป็นแพทย์จริงต้องเรียนแพทยศาสตร์ สอบใบประกอบวิชาชีพ และฝึกในโรงพยาบาลหลายปี เกมนี้เป็นการเล่นสมมติ ทดแทนสิ่งเหล่านี้ไม่ได้",
    },
    love: "You seem to love helping patients! Try more Creature Clinic cases.",
  },
  {
    id: "chemist",
    name: "Chemist",
    district: "Potion Lab",
    icon: "🧪",
    color: "#7c4dff",
    bg: "#ece6ff",
    pitch: "Brew magic potions that are really chemistry.",
    hello: "Welcome to the Potion Lab, Chemist! The cauldrons are bubbling.",
    cases: CHEMIST_CASES,
    // a round potion flask with a long neck
    stars: [
      [44, 12], [56, 12], [56, 30], [72, 46], [80, 64],
      [68, 82], [50, 86], [32, 82], [20, 64], [28, 46],
    ],
    realPath: {
      en: "Real chemists study chemistry at university and work in safe labs with training. Kitchen chemistry at home should always be done with an adult.",
      th: "นักเคมีจริงเรียนเคมีในมหาวิทยาลัยและทำงานในห้องแล็บที่ปลอดภัยหลังผ่านการฝึก การทดลองเคมีในครัวที่บ้านควรทำกับผู้ใหญ่เสมอ",
    },
    love: "You seem to love potions! Try more Potion Lab cases.",
  },
];

/** Districts shown as "coming soon" on the city hub. */
export const FUTURE: FutureDistrict[] = [
  { icon: "⚡", name: "Gadget Park", job: "Physicist", pitch: "Build gadgets and stunts" },
  { icon: "🔬", name: "Wild Lab", job: "Scientist", pitch: "Study strange creatures and plants" },
  { icon: "💻", name: "Bot Agency", job: "Programmer", pitch: "Code robots that help the whole city" },
];

/** Game titles (not real ranks): reached by finishing cases, Legend by collecting stars. */
export const TITLES: Array<{ name: string; icon: string; cases: number; stars: number }> = [
  { name: "Trainee", icon: "🌱", cases: 0, stars: 0 },
  { name: "Apprentice", icon: "⭐", cases: 3, stars: 0 },
  { name: "Pro", icon: "🌟", cases: 6, stars: 0 },
  { name: "Expert", icon: "🏅", cases: 10, stars: 0 },
  { name: "Legend", icon: "👑", cases: 10, stars: 27 },
];

export const jobOf = (id: string): Job | undefined => JOBS.find((j) => j.id === id);
export const ALL_CASES: Array<JobCase & { job: string }> = JOBS.flatMap((j) => j.cases.map((c) => ({ ...c, job: j.id })));
export const caseOf = (id: string) => ALL_CASES.find((c) => c.id === id);
export const jobOfCase = (id: string): Job | undefined => JOBS.find((j) => j.cases.some((c) => c.id === id));
