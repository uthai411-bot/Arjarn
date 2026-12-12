"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Profile } from "@/types";
import {
  allPrerequisitesDone,
  completedPrerequisiteIds,
  defaultScreenTimeSettings,
  getRemainingFreeMinutes,
} from "@/lib/screentime";
import { getActiveProfile } from "@/lib/storage";
import PrerequisiteChecklist from "@/components/screentime/PrerequisiteChecklist";
import FreeTimeTimer from "@/components/screentime/FreeTimeTimer";
import Link from "next/link";

type Phase = "checklist" | "timer" | "expired" | "disabled";

export default function ScreenTimePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [phase, setPhase] = useState<Phase | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  useEffect(() => {
    const active = getActiveProfile();
    if (!active) {
      router.replace("/");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProfile(active);

    const settings = active.screenTime;
    if (!settings?.enabled) {
      setPhase("disabled");
      return;
    }

    const done = completedPrerequisiteIds(active.id);
    setCompletedIds(done);

    const remaining = getRemainingFreeMinutes(active.id, settings.dailyFreeMinutes);

    if (remaining <= 0) {
      setPhase("expired");
    } else if (allPrerequisitesDone(active.id, settings.prerequisites)) {
      setPhase("timer");
    } else {
      setPhase("checklist");
    }
  }, [router]);

  if (!profile || phase === null) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg font-semibold text-navy">…</p>
      </div>
    );
  }

  const settings = profile.screenTime ?? defaultScreenTimeSettings();
  const lang = profile.language;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top bar */}
      <header className="flex items-center gap-3 border-b border-gray-100 px-4 py-4">
        <Link
          href="/journey"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-soft text-xl"
        >
          ←
        </Link>
        <h1 className="text-lg font-extrabold text-navy">
          {lang === "th" ? "⏰ เวลาอิสระ" : "⏰ Free Time"}
        </h1>
        <span className="ml-auto text-sm text-muted">
          {profile.avatarEmoji} {profile.name}
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col px-4 py-8">
        {phase === "disabled" && (
          <div className="flex flex-col items-center gap-4 text-center">
            <span className="text-6xl">😴</span>
            <p className="text-lg font-bold text-navy">
              {lang === "th"
                ? "ผู้ปกครองยังไม่ได้เปิดระบบควบคุมเวลา"
                : "Screen time control is not enabled"}
            </p>
            <Link
              href="/journey"
              className="rounded-full bg-purple px-6 py-3 font-bold text-white"
            >
              {lang === "th" ? "กลับไปเรียน" : "Back to Journey"}
            </Link>
          </div>
        )}

        {phase === "checklist" && (
          <PrerequisiteChecklist
            profile={profile}
            prerequisites={settings.prerequisites}
            completedIds={completedIds}
            language={lang}
            onAllDone={() => setPhase("timer")}
          />
        )}

        {phase === "timer" && (
          <FreeTimeTimer
            profileId={profile.id}
            totalMinutes={getRemainingFreeMinutes(profile.id, settings.dailyFreeMinutes)}
            language={lang}
            onExpired={() => setPhase("expired")}
            onGoBack={() => setPhase("checklist")}
          />
        )}

        {phase === "expired" && (
          <div className="flex flex-col items-center gap-6 text-center py-8">
            <span className="text-6xl">🔔</span>
            <h2 className="text-2xl font-extrabold text-navy">
              {lang === "th" ? "หมดเวลาอิสระแล้ว!" : "Free time is up!"}
            </h2>
            <p className="text-muted">
              {lang === "th"
                ? "วันนี้ทำได้ดีมาก! ทำกิจกรรมเพิ่มพรุ่งนี้จะได้เวลาใหม่นะ"
                : "Great day! Come back tomorrow or complete more activities for bonus time."}
            </p>
            <Link
              href="/journey"
              className="rounded-full bg-purple px-8 py-4 text-lg font-bold text-white"
            >
              {lang === "th" ? "กลับไปเรียน Botopia 🎓" : "Back to Botopia 🎓"}
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
