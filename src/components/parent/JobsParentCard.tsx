"use client";

// Dream Jobs City for parents (read-only): which real subjects each finished case touched (biology,
// chemistry, first aid, measurement...), and each job's real-world path. The Doctor card says plainly
// that becoming a real doctor needs medical school and a licence, which the game can't replace.
// Self-contained (props: profile id and language), so it can sit in any parent page.

import { useEffect, useState } from "react";
import { peekSave } from "@/lib/botopia/save";
import { JOBS, TITLES } from "@/lib/botopia/jobs/jobs";
import { cleanJobs, jobStats, recOf, titleIdx, TIER_NAME, type JobsState } from "@/lib/botopia/jobs/state";
import type { SubjectId } from "@/lib/botopia/jobs/types";

const SUBJECT: Record<SubjectId, { en: string; th: string; icon: string }> = {
  biology: { en: "Biology", th: "ชีววิทยา", icon: "🧬" },
  chemistry: { en: "Chemistry", th: "เคมี", icon: "⚗️" },
  firstaid: { en: "First aid", th: "การปฐมพยาบาล", icon: "🩹" },
  measurement: { en: "Measurement", th: "การวัด", icon: "📏" },
  reasoning: { en: "Reasoning", th: "การใช้เหตุผล", icon: "🧠" },
  health: { en: "Health", th: "สุขภาพ", icon: "💚" },
};

export default function JobsParentCard({ profileId, language }: { profileId: string; language: "th" | "en" }) {
  const [st, setSt] = useState<JobsState | null>(null);
  useEffect(() => {
    // localStorage only exists in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSt(cleanJobs(peekSave(profileId)?.jobs));
  }, [profileId]);
  if (!st) return null;
  const th = language === "th";
  const any = JOBS.some((j) => jobStats(st, j).done > 0);

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <p className="font-extrabold text-navy">🏙️ {th ? "เมืองอาชีพในฝัน (Dream Jobs City)" : "Dream Jobs City"}</p>
      <p className="mt-1 text-xs text-muted">
        {th
          ? "เกมสมมติเป็นหมอและนักเคมี ความรู้จริงซ่อนอยู่ในเกม ด้านล่างคือวิชาที่แต่ละเคสได้แตะ (ดูอย่างเดียว)"
          : "Make-believe doctor and chemist play with real ideas hidden inside. Below: the real subjects each finished case touched (read-only)."}
        {st.tier !== null && (th ? ` · ระดับที่เลือก: ${TIER_NAME[st.tier].name}` : ` · Level chosen: ${TIER_NAME[st.tier].name}`)}
      </p>
      {!any && <p className="mt-3 text-sm text-muted">{th ? "ยังไม่ได้เล่นเคสใด" : "No cases played yet."}</p>}
      {JOBS.map((j) => {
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
