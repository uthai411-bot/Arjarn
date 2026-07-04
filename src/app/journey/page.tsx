"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { careersData } from "@/lib/careers";
import { Profile, TIER_ORDER } from "@/types";
import { deriveTierKey } from "@/lib/tiers";
import { stageStatus, totalStars } from "@/lib/progress";
import { getActiveProfile, saveProfile } from "@/lib/storage";
import TopBar from "@/components/TopBar";
import StageNode from "@/components/StageNode";
import FutureMilestoneNode from "@/components/FutureMilestoneNode";
import TutorChat from "@/components/tutor/TutorChat";
import { useActivityHeartbeat } from "@/hooks/useActivityHeartbeat";
import { t } from "@/lib/i18n";

const ALIGN_CYCLE: Array<"start" | "center" | "end"> = ["center", "start", "end"];

export default function JourneyPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);
  const [expandedStageId, setExpandedStageId] = useState<string | null>(null);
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
    setReady(true);
  }, [router]);

  if (!ready || !profile) {
    return (
      <div className="flex flex-1 items-center justify-center text-navy">
        <p className="text-lg font-semibold">…</p>
      </div>
    );
  }

  const career = careersData[profile.career];
  const tierKey = deriveTierKey(profile.age);
  const lang = profile.language;

  // The roadmap shows the child's current tier through the last playable
  // tier — one continuous path toward actually becoming that career.
  const startIndex = TIER_ORDER.indexOf(tierKey);
  const roadmapStages = TIER_ORDER.slice(startIndex).flatMap((tk) => career.tiers[tk].stages);

  const handleToggleLanguage = () => {
    const next: Profile = { ...profile, language: profile.language === "th" ? "en" : "th" };
    saveProfile(next);
    setProfile(next);
  };

  return (
    <div className="flex min-h-screen flex-col" style={{ background: `linear-gradient(180deg, ${career.color}14, transparent 40%)` }}>
      <TopBar profile={profile} totalStars={totalStars(profile)} onToggleLanguage={handleToggleLanguage} />

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center px-4 pb-16 pt-6 sm:px-8">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="text-5xl">{career.emoji}</span>
          <h1 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">
            {lang === "th" ? career.name_th : career.name_en}
          </h1>
          <p className="text-sm font-medium text-muted sm:text-base">
            {lang === "th" ? career.tagline_th : career.tagline_en}
          </p>
        </div>

        <div className="relative flex w-full flex-col gap-10">
          <div
            aria-hidden
            className="absolute left-1/2 top-4 h-[calc(100%-2rem)] w-1 -translate-x-1/2 rounded-full"
            style={{
              backgroundImage: `repeating-linear-gradient(to bottom, ${career.color}55 0, ${career.color}55 10px, transparent 10px, transparent 20px)`,
            }}
          />
          {roadmapStages.map((stage, index) => {
            const status = stageStatus(profile, profile.career, roadmapStages, index);
            return (
              <StageNode
                key={stage.id}
                careerId={profile.career}
                stage={stage}
                status={status}
                profile={profile}
                align={ALIGN_CYCLE[index % ALIGN_CYCLE.length]}
                color={career.color}
                language={lang}
                expanded={expandedStageId === stage.id}
                onToggle={() =>
                  setExpandedStageId((current) => (current === stage.id ? null : stage.id))
                }
              />
            );
          })}
        </div>

        {career.futurePath.length > 0 && (
          <div className="mt-10 flex w-full flex-col items-center gap-4">
            <p className="text-sm font-bold text-navy/50">{t("roadmapContinues", lang)}</p>
            <div className="flex w-full flex-col gap-8">
              {career.futurePath.map((milestone, index) => (
                <FutureMilestoneNode
                  key={milestone.label_en}
                  milestone={milestone}
                  language={lang}
                  align={ALIGN_CYCLE[(roadmapStages.length + index) % ALIGN_CYCLE.length]}
                />
              ))}
            </div>
            <p className="text-xs font-semibold text-navy/40">{t("comingWhenOlder", lang)}</p>
          </div>
        )}
      </main>

      <TutorChat profile={profile} context={{}} />
    </div>
  );
}
