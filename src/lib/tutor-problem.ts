// Why a teacher could not answer, in plain words for the child. The codes come from worker.ts and lib/api/tutor.ts.
import { tx } from "@/lib/i18n";
import type { Language } from "@/types";

export class TutorError extends Error {}

/** Throws a TutorError with the server's reason when the reply is not a good one. */
export async function checkTutorReply(res: Response): Promise<void> {
  if (res.ok && res.body) return;
  const j = (await res.json().catch(() => null)) as { error?: unknown } | null;
  throw new TutorError(typeof j?.error === "string" ? j.error : "server");
}

/** The daily counts start again at midnight UTC (7 in the morning in Thailand), shown on the child's own clock. */
export function resetClock(lang: Language, now = new Date()): string {
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  return next.toLocaleTimeString(lang === "th" ? "th-TH" : "en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function tutorProblem(err: unknown, teacher: string, lang: Language): string {
  switch (err instanceof TutorError ? err.message : "") {
    case "daily_limit":
      return tx(
        lang,
        `วันนี้ถาม ${teacher} ครบจำนวนแล้ว ถามได้อีกครั้งตอน ${resetClock(lang)} น. ระหว่างนี้เรียนและทำแบบฝึกหัดต่อได้ตามปกติ หรือถามผู้ใหญ่ที่บ้านก็ได้นะ`,
        `All of today's questions for ${teacher} are used up. You can ask again at ${resetClock(lang)}. Lessons and practice still work, or you can ask a grown-up at home.`,
      );
    case "plan_daily_limit":
      return tx(
        lang,
        `วันนี้ถาม ${teacher} ครบจำนวนแล้ว พรุ่งนี้ถามได้อีกนะ ระหว่างนี้เรียนและทำแบบฝึกหัดต่อได้ตามปกติ`,
        `All of today's questions for ${teacher} are used up. You can ask again tomorrow. Lessons and practice still work.`,
      );
    case "monthly_budget":
      return tx(
        lang,
        `เดือนนี้ถาม ${teacher} ครบจำนวนแล้ว ถามได้อีกครั้งต้นเดือนหน้า บอกผู้ปกครองให้ช่วยดูนะ บทเรียนและแบบฝึกหัดยังใช้ได้ตามปกติ`,
        `All of this month's questions for ${teacher} are used up. You can ask again at the start of next month. Please tell a grown-up. Lessons and practice still work.`,
      );
    case "signed_out":
      return tx(lang, `ต้องเข้าสู่ระบบก่อนจึงจะถาม ${teacher} ได้ ให้ผู้ใหญ่ช่วยเข้าสู่ระบบอีกครั้งนะ`, `You need to sign in before you can ask ${teacher}. Ask a grown-up to help you sign in again.`);
    default:
      return tx(
        lang,
        `${teacher} ยังตอบไม่ได้ตอนนี้ ลองส่งใหม่อีกครั้งนะ ถ้ายังไม่ได้ ให้ผู้ใหญ่ช่วยดูอินเทอร์เน็ต`,
        `${teacher} can't answer right now. Please send it again. If it still doesn't work, ask a grown-up to check the internet.`,
      );
  }
}
