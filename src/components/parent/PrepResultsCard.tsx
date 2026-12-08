"use client";

import { useEffect, useState } from "react";
import { SUBJECTS, isSetOf, parseSetId } from "@/lib/prep/subjects";
import { type Attempt, loadAttemptsFor } from "@/lib/prep/progress";

/** Satit M.1 practice results for one child: sets done, average, latest papers. */
export default function PrepResultsCard({ profileId, name, language }: { profileId: string; name: string; language: "th" | "en" }) {
  const [attempts, setAttempts] = useState<Record<string, Attempt[]>>({});

  useEffect(() => {
    // localStorage only exists in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAttempts(loadAttemptsFor(profileId));
  }, [profileId]);

  const all = Object.entries(attempts).flatMap(([id, list]) => list.map((a) => ({ id, a })));
  if (all.length === 0) return null;
  const th = language === "th";
  const recent = all.sort((x, y) => y.a.at.localeCompare(x.a.at)).slice(0, 5);

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <p className="font-extrabold text-navy">
        📝 {th ? `ฝึกสอบเข้า ม.1 สาธิต · ${name}` : `Satit M.1 practice · ${name}`}
      </p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-3">
        {SUBJECTS.map((s) => {
          const latest = Object.entries(attempts)
            .filter(([id]) => isSetOf(id, s.id))
            .map(([, list]) => list[0])
            .filter(Boolean);
          // Regular subjects always show; EP subjects only once the child has tried them.
          if (s.track === "ep" && latest.length === 0) return null;
          const avg = latest.length ? Math.round((latest.reduce((sum, a) => sum + a.score / a.total, 0) / latest.length) * 100) : null;
          return (
            <li key={s.id} className="rounded-2xl p-3" style={{ background: s.tint }}>
              <p className="text-sm font-bold text-navy">
                {s.emoji} {th ? s.title.th : s.title.en}
              </p>
              <p className="text-xs text-muted">
                {th ? `ทำแล้ว ${latest.length} ชุด` : `${latest.length} sets done`}
                {avg !== null && (th ? ` · เฉลี่ย ${avg}%` : ` · average ${avg}%`)}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs font-bold uppercase tracking-wide text-muted">{th ? "ล่าสุด" : "Latest"}</p>
      <ul className="mt-1 flex flex-col gap-1 text-sm text-navy">
        {recent.map(({ id, a }) => {
          // Subject ids contain dashes ("ep-english-007"), so never split the key on "-".
          const parsed = parseSetId(id);
          const info = parsed?.subject;
          return (
            <li key={`${id}-${a.at}`} className="flex justify-between gap-2">
              <span>
                {info?.emoji} {th ? info?.title.th : info?.title.en} · {th ? "ชุดที่" : "Set"} {parsed?.number ?? "?"}
              </span>
              <span className="font-bold">
                {a.score}/{a.total} · {new Date(a.at).toLocaleDateString(th ? "th-TH" : "en-GB")}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
