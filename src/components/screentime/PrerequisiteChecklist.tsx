"use client";

import { useState } from "react";
import { Language, Prerequisite, Profile } from "@/types";
import { countAjarnMissionsToday, markPrerequisiteDone } from "@/lib/screentime";
import ActivityTimer from "./ActivityTimer";
import Link from "next/link";

interface Props {
  profile: Profile;
  prerequisites: Prerequisite[];
  completedIds: string[];
  language: Language;
  onAllDone: () => void;
}

export default function PrerequisiteChecklist({
  profile,
  prerequisites,
  completedIds,
  language,
  onAllDone,
}: Props) {
  const [localCompleted, setLocalCompleted] = useState<string[]>(completedIds);
  const [activeTimer, setActiveTimer] = useState<string | null>(null);

  const markDone = (id: string) => {
    markPrerequisiteDone(profile.id, id);
    const next = localCompleted.includes(id) ? localCompleted : [...localCompleted, id];
    setLocalCompleted(next);
    setActiveTimer(null);
    if (prerequisites.every((p) => next.includes(p.id))) {
      setTimeout(onAllDone, 600);
    }
  };

  const todayAjarnMissions = countAjarnMissionsToday(profile);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-extrabold text-navy">
        {language === "th" ? "กิจกรรมที่ต้องทำก่อนเล่นได้" : "Complete these first"}
      </h2>
      <p className="text-sm text-muted">
        {language === "th"
          ? "ทำครบทุกข้อแล้วจะได้เวลาอิสระ 🎉"
          : "Finish all activities to unlock your free time 🎉"}
      </p>

      <div className="flex flex-col gap-3">
        {prerequisites.map((prereq) => {
          const done = localCompleted.includes(prereq.id);
          const isActive = activeTimer === prereq.id;

          return (
            <div key={prereq.id}>
              {/* Header row */}
              <div
                className={`flex items-center gap-3 rounded-2xl p-4 transition ${
                  done ? "bg-green-50" : "bg-soft"
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg ${
                    done ? "bg-green-500 text-white" : "bg-white text-navy"
                  }`}
                >
                  {done ? "✓" : prereq.emoji}
                </div>

                <div className="flex-1">
                  <p className={`font-bold ${done ? "text-green-700 line-through" : "text-navy"}`}>
                    {prereq.label}
                  </p>

                  {prereq.type === "ajarn_mission" && !done && (
                    <p className="text-xs text-muted">
                      {language === "th"
                        ? `ทำแล้ว ${todayAjarnMissions}/${prereq.requiredCount ?? 1} ภารกิจวันนี้`
                        : `${todayAjarnMissions}/${prereq.requiredCount ?? 1} missions today`}
                    </p>
                  )}
                </div>

                {/* Action button */}
                {!done && prereq.type === "ajarn_mission" && (
                  <div className="flex flex-col items-end gap-1">
                    {todayAjarnMissions >= (prereq.requiredCount ?? 1) ? (
                      <button
                        type="button"
                        onClick={() => markDone(prereq.id)}
                        className="rounded-full bg-green-500 px-3 py-1 text-xs font-bold text-white"
                      >
                        {language === "th" ? "ยืนยัน ✓" : "Confirm ✓"}
                      </button>
                    ) : (
                      <Link
                        href="/journey"
                        className="rounded-full bg-purple px-3 py-1 text-xs font-bold text-white"
                      >
                        {language === "th" ? "ไปทำภารกิจ →" : "Go to missions →"}
                      </Link>
                    )}
                  </div>
                )}

                {!done && prereq.type === "timed_activity" && !isActive && (
                  <button
                    type="button"
                    onClick={() => setActiveTimer(prereq.id)}
                    className="rounded-full bg-purple px-3 py-1 text-xs font-bold text-white"
                  >
                    {language === "th" ? "▶ เริ่ม" : "▶ Start"}
                  </button>
                )}
              </div>

              {/* Inline timer (expands below the row) */}
              {!done && isActive && prereq.type === "timed_activity" && (
                <div className="mt-2 px-2">
                  <ActivityTimer
                    durationMinutes={prereq.durationMinutes ?? 10}
                    label={prereq.label}
                    emoji={prereq.emoji}
                    appName={prereq.appName}
                    appUrl={prereq.appUrl}
                    language={language}
                    onComplete={() => markDone(prereq.id)}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
