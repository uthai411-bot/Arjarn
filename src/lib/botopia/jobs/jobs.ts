// Dream Jobs City: the list of jobs (districts) and the titles. Adding a job = a new cases file and one
// entry here (data only). Adding a case = one more entry in a cases file plus a star in `stars`.

import type { FutureDistrict, Job, JobCase } from "./types.ts";
import { DOCTOR_CASES } from "./cases/doctor.ts";
import { CHEMIST_CASES } from "./cases/chemist.ts";
import { PHYSICIST_CASES } from "./cases/physicist.ts";
import { SCIENTIST_CASES } from "./cases/scientist.ts";
import { PROGRAMMER_CASES } from "./cases/programmer.ts";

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
    safety: "This is a make-believe clinic. If you feel poorly or get hurt in real life, tell an adult.",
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
    mixStart: "🧪 Start brewing",
  },
  {
    id: "physicist",
    name: "Physicist",
    district: "Gadget Park",
    icon: "⚡",
    color: "#f08c00",
    bg: "#fff1d6",
    pitch: "Build gadgets and stunts that run on real physics.",
    hello: "Welcome to Gadget Park, Physicist! The rides are waiting for your ideas.",
    cases: PHYSICIST_CASES,
    // a lightning bolt, zig-zagging down
    stars: [
      [62, 10], [48, 24], [36, 38], [52, 40], [66, 42],
      [54, 56], [42, 68], [56, 70], [44, 82], [32, 92],
    ],
    realPath: {
      en: "Real physicists study physics and maths at university, often up to a PhD, and test ideas with careful experiments. Here the gadgets are make-believe; real experiments at home only with an adult.",
      th: "นักฟิสิกส์จริงเรียนฟิสิกส์และคณิตศาสตร์ในมหาวิทยาลัย หลายคนเรียนถึงปริญญาเอก และทดสอบแนวคิดด้วยการทดลองอย่างรอบคอบ อุปกรณ์ในเกมเป็นของสมมติ การทดลองจริงที่บ้านควรทำกับผู้ใหญ่เสมอ",
    },
    love: "You seem to love gadgets! Try more Gadget Park cases.",
    safety: "Gadget Park is make-believe. Use toy batteries only, never the plugs in the wall.",
    mixStart: "⚙️ Start",
  },
  {
    id: "scientist",
    name: "Scientist",
    district: "Wild Lab",
    icon: "🔬",
    color: "#2e9e4f",
    bg: "#e2f6e5",
    pitch: "Watch and study strange creatures and plants in the wild.",
    hello: "Welcome to the Wild Lab, Scientist! Grab your magnifier and tread softly.",
    cases: SCIENTIST_CASES,
    // a leaf: the stem at the bottom, the edges round to the tip
    stars: [
      [50, 92], [50, 76], [34, 66], [24, 50], [30, 32],
      [50, 12], [70, 32], [76, 50], [66, 66], [50, 50],
    ],
    realPath: {
      en: "Real scientists who study living things (biologists, ecologists) learn at university and do fieldwork with care for animals and nature. Here the creatures are make-believe; explore outdoors with an adult.",
      th: "นักวิทยาศาสตร์ที่ศึกษาสิ่งมีชีวิตจริง (นักชีววิทยา นักนิเวศวิทยา) เรียนในมหาวิทยาลัยและออกภาคสนามโดยดูแลสัตว์และธรรมชาติอย่างระมัดระวัง สัตว์ในเกมเป็นของสมมติ การสำรวจนอกบ้านควรไปกับผู้ใหญ่",
    },
    love: "You seem to love wild creatures! Try more Wild Lab cases.",
    safety: "Wild Lab rule: watch animals gently, never hurt them, and put them back where you found them.",
    mixStart: "🔬 Start",
  },
  {
    id: "programmer",
    name: "Programmer",
    district: "Bot Agency",
    icon: "💻",
    color: "#3a86ff",
    bg: "#e3eeff",
    pitch: "Code and debug robots that help the whole city.",
    hello: "Welcome to the Bot Agency, Programmer! The city's robots need your code.",
    cases: PROGRAMMER_CASES,
    // a laptop: the screen on top, the keyboard below
    stars: [
      [22, 18], [50, 14], [78, 18], [80, 46], [64, 52],
      [36, 52], [20, 46], [12, 72], [50, 80], [88, 72],
    ],
    realPath: {
      en: "Programmers learn by building things: many study computer science at university, and many teach themselves. The coding levels in Botopia are real practice; these cases are make-believe agency work.",
      th: "โปรแกรมเมอร์เรียนรู้จากการลงมือสร้าง หลายคนเรียนวิทยาการคอมพิวเตอร์ในมหาวิทยาลัย และหลายคนเรียนด้วยตัวเอง ด่านเขียนโค้ดใน Botopia เป็นการฝึกจริง ส่วนเคสเหล่านี้เป็นงานสมมติของเอเจนซี",
    },
    love: "You seem to love coding! Try more Bot Agency cases.",
    mixStart: "💻 Start",
  },
];

/** Districts shown as "coming soon" on the city hub. */
export const FUTURE: FutureDistrict[] = [
  { icon: "🚀", name: "Star Port", job: "Astronaut", pitch: "Fly rockets and explore space" },
  { icon: "🐾", name: "Pet Hospital", job: "Vet", pitch: "Care for animals big and small" },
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
