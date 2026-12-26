"use client";

// Dream Jobs City for parents (read-only): which real subjects each finished case touched (biology,
// chemistry, physics, coding...), and each job's real-world path. Job, place and case names stay in
// English in both languages (the owner's choice: names are part of the game); the sentences around
// them follow the parent's language. The Doctor card says plainly
// that becoming a real doctor needs medical school and a licence, which the game can't replace.
// Self-contained (props: profile id and language), so it can sit in any parent page.
// With `career` given it also shows the Career Fair favourite and, when that job points to a different
// Career Journey career (src/lib/careers.ts JOB_TO_JOURNEY_CAREER), a parent-only button to switch it.
// Children never change their career from the game.

import { useEffect, useState } from "react";
import { peekSave } from "@/lib/botopia/save";
import { JOBS, TITLES } from "@/lib/botopia/jobs/jobs";
import { cleanJobs, favourite, jobStats, recOf, titleIdx, TIER_NAME, type JobsState } from "@/lib/botopia/jobs/state";
import { journeyCareerForJob } from "@/lib/careers";
import { loadProfiles, saveProfile } from "@/lib/storage";
import type { SubjectId } from "@/lib/botopia/jobs/types";

const SUBJECT: Record<SubjectId, { en: string; th: string; icon: string }> = {
  biology: { en: "Biology", th: "ชีววิทยา", icon: "🧬" },
  chemistry: { en: "Chemistry", th: "เคมี", icon: "⚗️" },
  firstaid: { en: "First aid", th: "การปฐมพยาบาล", icon: "🩹" },
  measurement: { en: "Measurement", th: "การวัด", icon: "📏" },
  reasoning: { en: "Reasoning", th: "การใช้เหตุผล", icon: "🧠" },
  health: { en: "Health", th: "สุขภาพ", icon: "💚" },
  physics: { en: "Physics", th: "ฟิสิกส์", icon: "⚡" },
  ecology: { en: "Ecology", th: "นิเวศวิทยา", icon: "🌳" },
  coding: { en: "Coding", th: "การเขียนโปรแกรม", icon: "💻" },
};

export default function JobsParentCard({
  profileId,
  language,
  name,
  career,
  onCareerSet,
}: {
  profileId: string;
  language: "th" | "en";
  /** child's nickname, for the Career Fair line */
  name?: string;
  /** child's current Career Journey career; enables the Career Fair suggestion */
  career?: string;
  /** called after the parent switched the career (the profile is already saved) */
  onCareerSet?: () => void;
}) {
  const [st, setSt] = useState<JobsState | null>(null);
  useEffect(() => {
    // localStorage only exists in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSt(cleanJobs(peekSave(profileId)?.jobs));
  }, [profileId]);
  if (!st) return null;
  const th = language === "th";
  // jobs the child has not tried yet stay out of the list
  const any = JOBS.some((j) => jobStats(st, j).done > 0);
  const fav = career !== undefined ? favourite(st) : null;
  const suggest = fav ? journeyCareerForJob(fav.id) : undefined;
  const setCareer = (id: string) => {
    const p = loadProfiles().find((x) => x.id === profileId);
    if (!p || p.career === id) return;
    saveProfile({ ...p, career: id });
    onCareerSet?.();
  };

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <p className="font-extrabold text-navy">🏙️ {th ? "เมืองอาชีพในฝัน (Dream Jobs City)" : "Dream Jobs City"}</p>
      <p className="mt-1 text-xs text-muted">
        {th
          ? `เกมสมมติเล่นเป็นอาชีพต่าง ๆ (${JOBS.map((j) => j.name).join(", ")}) ความรู้จริงซ่อนอยู่ในเกม เคสในเมืองนี้ไม่นับเป็นเวลาเรียนในตารางครอบครัว ด้านล่างคือวิชาที่แต่ละเคสได้แตะ (ดูอย่างเดียว)`
          : `Make-believe job play (${JOBS.map((j) => j.name).join(", ")}) with real ideas hidden inside. Cases here never count as learning time in the Family Schedule. Below: the real subjects each finished case touched (read-only).`}
        {st.tier !== null && (th ? ` · ระดับที่เลือก: ${TIER_NAME[st.tier].name}` : ` · Level chosen: ${TIER_NAME[st.tier].name}`)}
      </p>
      {fav && (
        <div className="mt-3 rounded-2xl bg-soft p-3">
          <p className="text-sm font-bold text-navy">
            🎪 {th ? `งานแสดงอาชีพ: ${name ?? "ลูก"} ดูเหมือนจะชอบ ${fav.icon} ${fav.name}` : `Career Fair: ${name ?? "your child"} seems to love ${fav.icon} ${fav.name}`}
          </p>
          {suggest && suggest.id !== career && (
            <button type="button" onClick={() => setCareer(suggest.id)} className="mt-2 min-h-11 rounded-xl bg-purple px-4 text-sm font-bold text-white">
              {suggest.emoji} {th ? `ตั้งเส้นทางอาชีพเป็น ${suggest.name_th}` : `Set Career Journey to ${suggest.name_en}`}
            </button>
          )}
          {suggest && suggest.id === career && (
            <p className="mt-1 text-xs text-muted">
              {th ? `เส้นทางอาชีพตอนนี้คือ ${suggest.emoji} ${suggest.name_th} อยู่แล้ว` : `The Career Journey is already ${suggest.emoji} ${suggest.name_en}.`}
            </p>
          )}
        </div>
      )}
      {!any && <p className="mt-3 text-sm text-muted">{th ? "ยังไม่ได้เล่นเคสใด" : "No cases played yet."}</p>}
      {JOBS.filter((j) => jobStats(st, j).done > 0).map((j) => {
        const s = jobStats(st, j);
        const done = j.cases.filter((c) => recOf(st, c.id).done);
        return (
          <div key={j.id} className="mt-4 rounded-2xl bg-soft p-3">
            <p className="text-sm font-extrabold text-navy">
              {j.icon} {j.name} · {j.district} · {TITLES[titleIdx(st, j)].name} · {s.done}/{j.cases.length} {th ? "เคส" : "cases"} · ★ {s.stars}/{s.max}
            </p>
            {done.length > 0 && (
              <ul className="mt-2 space-y-1 text-sm text-navy">
                {done.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-center gap-1">
                    <span className="font-bold">
                      {c.icon} {c.title}:
                    </span>
                    {c.subjects.map((k) => (
                      <span key={k} className="rounded-full bg-white px-2 py-0.5 text-xs">
                        {SUBJECT[k].icon} {th ? SUBJECT[k].th : SUBJECT[k].en}
                      </span>
                    ))}
                  </li>
                ))}
              </ul>
            )}
            <p className={`mt-2 text-xs ${j.id === "doctor" ? "font-bold text-navy" : "text-muted"}`}>
              {j.id === "doctor" ? "⚠️ " : "ℹ️ "}
              {th ? j.realPath.th : j.realPath.en}
            </p>
          </div>
        );
      })}
    </div>
  );
}
