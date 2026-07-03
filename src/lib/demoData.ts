import { CareerId, Profile, Progress } from "@/types";
import { careersData } from "@/lib/careers";
import { deriveTierKey } from "@/lib/tiers";
import { seedProfiles, saveProfiles } from "@/lib/storage";
import { createTranscriptSession, appendTranscriptMessage } from "@/lib/transcripts";

const DEMO_SEEDED_KEY = "ajarn.demoSeeded";

function isoDateDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

/** How many of the single seeded stage's missions are "done" for each demo profile, and over how many recent days. */
const DEMO_PLAN: Record<string, { missionsDone: number; spanDays: number; starsPattern: number[] }> = {
  "profile-1": { missionsDone: 2, spanDays: 2, starsPattern: [3, 2, 0] },
  "profile-2": { missionsDone: 3, spanDays: 4, starsPattern: [3, 3, 2] },
  "profile-3": { missionsDone: 2, spanDays: 3, starsPattern: [2, 3, 0] },
  "profile-4": { missionsDone: 1, spanDays: 1, starsPattern: [3, 0, 0] },
};

function buildRichDemoProfiles(): Profile[] {
  const base = seedProfiles();
  return base.map((profile) => {
    const career = careersData[profile.career as CareerId];
    const tierKey = deriveTierKey(profile.age);
    const stage = career.tiers[tierKey].stages[0];
    const plan = DEMO_PLAN[profile.id] ?? { missionsDone: 1, spanDays: 1, starsPattern: [2, 0, 0] };

    const progress: Progress = { [profile.career]: { [stage.id]: {} } };
    stage.missions.slice(0, plan.missionsDone).forEach((mission, i) => {
      const daysAgo = Math.round((i / Math.max(plan.missionsDone - 1, 1)) * plan.spanDays);
      progress[profile.career][stage.id][mission.id] = {
        completed: true,
        stars: plan.starsPattern[i] || 2,
        completedAt: isoDateDaysAgo(plan.spanDays - daysAgo),
      };
    });

    return { ...profile, progress };
  });
}

const SAMPLE_TOPICS: Record<string, { topic: string; user: string; assistant: string }[]> = {
  "profile-1": [
    {
      topic: "ทำไมเลือดถึงเป็นสีแดง",
      user: "ทำไมเลือดสีแดงคะ",
      assistant: "เลือดมีสีแดงเพราะมีสารพิเศษที่พาออกซิเจนไปทั่วร่างกายค่ะ 🩸 ลองแตะข้อมือดูสิ รู้สึกชีพจรไหม?",
    },
  ],
  "profile-2": [
    {
      topic: "หุ่นยนต์ทำงานยังไง",
      user: "หุ่นยนต์รู้ได้ยังไงว่าต้องทำอะไร",
      assistant: "หุ่นยนต์ทำตามคำสั่งที่คนเขียนไว้ทีละขั้นตอนเลย เหมือนสูตรอาหาร! อยากลองเขียนคำสั่งง่ายๆ ดูไหม?",
    },
    {
      topic: "เกมเขาวงกตหุ่นยนต์",
      user: "ทำไมหุ่นยนต์เดินผิดทางในเกม",
      assistant: "อาจเป็นเพราะคำสั่งเรียงผิดลำดับนิดหน่อย ลองดูว่าขั้นแรกที่บอกหุ่นยนต์คืออะไรนะ",
    },
  ],
  "profile-3": [
    {
      topic: "ลูปคืออะไร",
      user: "ลูปในโปรแกรมมิ่งคืออะไรคะ",
      assistant: "ลูปคือคำสั่งที่ทำซ้ำๆ ค่ะ เหมือนกระโดดเชือก 10 ครั้งโดยไม่ต้องพิมพ์คำว่ากระโดดสิบครั้ง ลองนึกดูว่าจะใช้ลูปตอนไหนได้อีก?",
    },
  ],
  "profile-4": [
    {
      topic: "หมอเรียนอะไรบ้าง",
      user: "อยากเป็นหมอต้องเรียนวิชาอะไรบ้างครับ",
      assistant: "วิชาชีววิทยากับเคมีสำคัญมากเลยครับ เพราะช่วยให้เข้าใจร่างกายมนุษย์ อยากรู้เรื่องระบบไหนของร่างกายเพิ่มไหม?",
    },
  ],
};

export function ensureDemoDataSeeded(): void {
  if (typeof window === "undefined") return;
  if (window.localStorage.getItem(DEMO_SEEDED_KEY) === "true") return;

  const richProfiles = buildRichDemoProfiles();
  saveProfiles(richProfiles);

  for (const profile of richProfiles) {
    const samples = SAMPLE_TOPICS[profile.id] ?? [];
    for (const sample of samples) {
      const session = createTranscriptSession(profile.id, sample.topic);
      appendTranscriptMessage(profile.id, session.id, {
        role: "user",
        content: sample.user,
        timestamp: new Date().toISOString(),
      });
      appendTranscriptMessage(profile.id, session.id, {
        role: "assistant",
        content: sample.assistant,
        timestamp: new Date().toISOString(),
      });
    }
  }

  window.localStorage.setItem(DEMO_SEEDED_KEY, "true");
}
