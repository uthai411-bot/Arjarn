"use client";

// Botopia School for parents: the child's starting grade (default from age) and progress per course.
import { useEffect, useState } from "react";
import { COURSES, GRADES, TEACHERS, ageGrade, courseTitle, thaiGrade } from "@/lib/school/catalog";
import { type SchoolRecord, loadSchool, startGrade, topicsDone, updateSchool } from "@/lib/school/progress";

export default function SchoolParentCard({ profileId, name, age, language }: { profileId: string; name: string; age: number; language: "th" | "en" }) {
  const th = language === "th";
  const [rec, setRec] = useState<SchoolRecord | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRec(loadSchool(profileId));
  }, [profileId]);
  if (!rec) return null;

  const start = startGrade(rec, age);
  const active = COURSES.filter((c) => rec.topics[c.id] || rec.checks[c.id]);

  return (
    <div className="rounded-3xl bg-white p-4 shadow-sm">
      <p className="font-extrabold text-navy">🏫 {th ? `Botopia School · ${name}` : `Botopia School · ${name}`}</p>
      <label className="mt-2 flex flex-wrap items-center gap-2 text-sm text-navy">
        <span className="font-bold">{th ? "ชั้นเริ่มต้น" : "Starting grade"}</span>
        <select
          value={start}
          onChange={(e) => {
            const g = Number(e.target.value);
            setRec(
              updateSchool((r) => {
                r.grade = g === ageGrade(age) ? undefined : g;
                r.viewing = g;
              }, profileId),
            );
          }}
          className="min-h-11 rounded-xl border-2 border-soft bg-white px-3 font-bold"
        >
          {GRADES.map((g) => (
            <option key={g} value={g}>
              {th ? `${thaiGrade(g)} (Grade ${g})` : `Grade ${g}`}
              {g === ageGrade(age) ? (th ? " · ตามอายุ" : " · by age") : ""}
            </option>
          ))}
        </select>
      </label>
      <p className="mt-1 text-xs text-muted">
        {th
          ? "ลูกเลือกเรียนได้ทุกชั้นจนถึง 3 ชั้นเหนือชั้นเริ่มต้น ชั้นที่สูงกว่านั้นเปิดเมื่อสอบผ่านแบบทดสอบประจำชั้นของวิชานั้น"
          : "Every grade up to 3 above the start grade is open. Higher grades open in a subject when the child passes that subject's grade check."}
      </p>
      {active.length === 0 ? (
        <p className="mt-3 text-sm text-muted">{th ? "ยังไม่ได้เริ่มเรียน" : "Not started yet."}</p>
      ) : (
        <ul className="mt-3 space-y-1.5">
          {active.map((c) => {
            const check = rec.checks[c.id];
            const hard = Object.entries(rec.topics[c.id] ?? {}).filter(([, r]) => r.best[0] / r.best[1] < 0.6).length;
            return (
              <li key={c.id} className="flex flex-wrap items-center gap-x-2 text-sm text-navy">
                <span aria-hidden>{TEACHERS[c.family].emoji}</span>
                <span className="font-bold">{courseTitle(c, language)}</span>
                <span className="text-muted">
                  · {th ? "เรียนแล้ว" : "done"} {topicsDone(rec, c.id)} {th ? "บท" : "topics"}
                  {hard ? ` · ${th ? "ยังต้องฝึก" : "needs practice"} ${hard}` : ""}
                  {check ? ` · ${th ? "ทดสอบ" : "check"} ${check.best[0]}/${check.best[1]}${check.passed ? " ✓" : ""}` : ""}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-2 text-xs text-muted">{th ? "บทสนทนากับครู AI ทุกวิชาดูได้ในประวัติแชท" : "Every chat with the AI teachers appears in the chat history."}</p>
    </div>
  );
}
