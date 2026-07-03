"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { careersData } from "@/lib/careers";
import { Profile } from "@/types";
import { deriveTierKey } from "@/lib/tiers";
import { getActiveProfile } from "@/lib/storage";
import { isStageComplete, stageStars, totalMissionsCompleted, totalStars } from "@/lib/progress";
import { currentStreak } from "@/lib/streaks";
import { t } from "@/lib/i18n";

export default function TrophiesPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);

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

  const lang = profile.language;
  const career = careersData[profile.career];
  const tierKey = deriveTierKey(profile.age);
  const stages = career.tiers[tierKey].stages;
  const badges = stages.filter((stage) => isStageComplete(profile, profile.career, stage));
  const streak = currentStreak(profile);

  return (
    <div className="flex min-h-screen flex-col items-center bg-background px-4 py-8 sm:py-12">
      <div className="flex w-full max-w-2xl items-center gap-3">
        <Link href="/journey" className="flex h-10 w-10 items-center justify-center rounded-full bg-soft text-xl">
          ←
        </Link>
        <h1 className="text-2xl font-extrabold text-navy sm:text-3xl">{t("trophyShelf", lang)}</h1>
      </div>

      <div className="mt-6 grid w-full max-w-2xl grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="flex flex-col items-center gap-1 rounded-2xl bg-[#FFF4D6] p-5">
          <span className="text-3xl">⭐</span>
          <span className="text-2xl font-extrabold text-[#B8860B]">{totalStars(profile)}</span>
          <span className="text-xs font-semibold text-[#B8860B]">{t("stars", lang)}</span>
        </div>
        <div className="flex flex-col items-center gap-1 rounded-2xl bg-[#FFE3DC] p-5">
          <span className="text-3xl">🔥</span>
          <span className="text-2xl font-extrabold text-[#D2603A]">{streak}</span>
          <span className="text-xs font-semibold text-[#D2603A]">{t("dayStreak", lang)}</span>
        </div>
        <div className="flex flex-col items-center gap-1 rounded-2xl bg-[#E1F0FF] p-5">
          <span className="text-3xl">🎯</span>
          <span className="text-2xl font-extrabold text-[#2E75B6]">{totalMissionsCompleted(profile)}</span>
          <span className="text-xs font-semibold text-[#2E75B6]">{t("missionsCompleted", lang)}</span>
        </div>
      </div>

      <div className="mt-8 w-full max-w-2xl">
        <h2 className="mb-3 text-lg font-bold text-navy">{t("badgesEarned", lang)}</h2>
        {badges.length === 0 ? (
          <p className="rounded-2xl bg-soft p-6 text-center text-sm text-muted">
            {t("noBadgesYet", lang)}
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {badges.map((stage) => (
              <div
                key={stage.id}
                className="flex flex-col items-center gap-2 rounded-2xl bg-white p-4 text-center shadow-sm"
              >
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-soft text-3xl">
                  {stage.emoji}
                  <span className="absolute -right-1 -top-1 text-xl">🏅</span>
                </div>
                <span className="text-sm font-bold text-navy">
                  {lang === "th" ? stage.title_th : stage.title_en}
                </span>
                <span className="text-xs font-semibold text-amber-500">
                  ⭐ {stageStars(profile, profile.career, stage)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
