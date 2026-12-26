"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { getCareer } from "@/lib/careers";
import { getActiveProfile, saveProfile } from "@/lib/storage";
import { saveMissionResult, starsFromScore } from "@/lib/progress";
import { t } from "@/lib/i18n";
import { TIER_LABEL } from "@/lib/tiers";
import { Mission, Profile, Stage, TierKey } from "@/types";
import LessonBlockView from "@/components/mission/LessonBlockView";
import ActivityBlockView from "@/components/mission/ActivityBlockView";
import QuizBlockView from "@/components/mission/QuizBlockView";
import DynamicQuizBlockView from "@/components/mission/DynamicQuizBlockView";
import ProgressDots from "@/components/mission/ProgressDots";
import Celebration from "@/components/mission/Celebration";
import TutorChat from "@/components/tutor/TutorChat";
import { useActivityHeartbeat } from "@/hooks/useActivityHeartbeat";

type Step = "lesson" | "activity" | "quiz" | "complete";

function MissionPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const careerId = searchParams.get("career") ?? "";
  const stageId = searchParams.get("stage") ?? "";
  const missionId = searchParams.get("mission") ?? "";

  const [profile, setProfile] = useState<Profile | null>(null);
  const [step, setStep] = useState<Step>("lesson");
  const [result, setResult] = useState<{ stars: number; correct: number; total: number } | null>(
    null
  );
  const [celebrationKey, setCelebrationKey] = useState(0);
  useActivityHeartbeat(profile?.id ?? null);

  useEffect(() => {
    const active = getActiveProfile();
    if (!active) {
      router.replace("/");
      return;
    }
    // localStorage isn't available during SSR, so the profile must load post-mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProfile(active);
  }, [router]);

  if (!profile) {
    return (
      <div className="flex flex-1 items-center justify-center text-navy">
        <p className="text-lg font-semibold">…</p>
      </div>
    );
  }

  const career = getCareer(careerId);
  let stage: Stage | undefined;
  let mission: Mission | undefined;
  let tierKey: TierKey | undefined;
  if (career) {
    for (const [tk, tierContent] of Object.entries(career.tiers)) {
      const found = tierContent.stages.find((s) => s.id === stageId);
      if (found) {
        stage = found;
        tierKey = tk as TierKey;
        break;
      }
    }
    mission = stage?.missions.find((m) => m.id === missionId);
  }

  if (!career || !stage || !mission) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-lg font-semibold text-navy">
          {profile.language === "th" ? "ไม่พบภารกิจนี้" : "Mission not found"}
        </p>
        <Link href="/journey/path" className="rounded-full bg-purple px-6 py-3 font-bold text-white">
          {t("backToJourney", profile.language)}
        </Link>
      </div>
    );
  }

  const lang = profile.language;
  const [lessonBlock, activityBlock, quizBlock] = mission.blocks;
  const stepIndex = { lesson: 0, activity: 1, quiz: 2, complete: 3 }[step];

  const handleQuizFinish = (correct: number, total: number) => {
    const stars = starsFromScore(correct, total);
    const updated = saveMissionResult(profile, careerId, stageId, mission!, stars);
    saveProfile(updated);
    setProfile(updated);
    setResult({ stars, correct, total });
    setCelebrationKey((k) => k + 1);
    setStep("complete");
  };

  const handlePlayAgain = () => {
    setResult(null);
    setStep("lesson");
  };

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ background: `linear-gradient(180deg, ${career.color}14, transparent 40%)` }}
    >
      {result && step === "complete" && <Celebration celebrationKey={celebrationKey} />}

      <header className="flex items-center justify-between px-4 py-4 sm:px-8">
        <Link
          href="/journey/path"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl shadow-sm"
          aria-label={t("backToJourney", lang)}
        >
          ←
        </Link>
        {step !== "complete" && <ProgressDots steps={["lesson", "activity", "quiz"]} currentIndex={stepIndex} />}
        <span className="w-11" />
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 pb-16">
        {step === "lesson" && (
          <LessonBlockView
            block={lessonBlock}
            titleTh={mission.title_th}
            titleEn={mission.title_en}
            language={lang}
            onNext={() => setStep("activity")}
          />
        )}

        {step === "activity" && (
          <div className="flex w-full flex-col items-center gap-4">
            <p className="text-center text-base font-semibold text-muted">
              {lang === "th" ? activityBlock.instructions_th : activityBlock.instructions_en}
            </p>
            <ActivityBlockView block={activityBlock} language={lang} onComplete={() => setStep("quiz")} />
          </div>
        )}

        {step === "quiz" &&
          (quizBlock.dynamic ? (
            <DynamicQuizBlockView
              career={career}
              tierLabel={tierKey ? TIER_LABEL[tierKey][lang] : ""}
              missionTitle_th={mission.title_th}
              missionTitle_en={mission.title_en}
              lessonSummary_th={mission.summary_th}
              lessonSummary_en={mission.summary_en}
              language={lang}
              onFinish={handleQuizFinish}
            />
          ) : (
            <QuizBlockView items={quizBlock.items} language={lang} onFinish={handleQuizFinish} />
          ))}

        {step === "complete" && result && (
          <div className="flex flex-col items-center gap-4 text-center">
            <h2 className="text-3xl font-extrabold text-navy">🎉 {t("missionComplete", lang)}</h2>
            <div className="flex gap-2 text-5xl">
              {[1, 2, 3].map((n) => (
                <span key={n}>{n <= result.stars ? "⭐" : "☆"}</span>
              ))}
            </div>
            <p className="text-lg font-semibold text-muted">
              {t("youEarned", lang)} {result.stars} {t("stars", lang)} · {result.correct}/
              {result.total}
            </p>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={handlePlayAgain}
                className="rounded-full bg-soft px-6 py-3 font-bold text-navy"
              >
                {t("playAgain", lang)}
              </button>
              <Link
                href="/journey/path"
                className="rounded-full bg-purple px-6 py-3 font-bold text-white shadow-md"
              >
                {t("backToJourney", lang)}
              </Link>
            </div>
          </div>
        )}
      </main>

      {step !== "complete" && (
        <TutorChat
          profile={profile}
          context={{
            stageTitle_th: stage.title_th,
            stageTitle_en: stage.title_en,
            missionTitle_th: mission.title_th,
            missionTitle_en: mission.title_en,
          }}
        />
      )}
    </div>
  );
}

export default function MissionPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-navy">
          <p className="text-lg font-semibold">…</p>
        </div>
      }
    >
      <MissionPageInner />
    </Suspense>
  );
}
