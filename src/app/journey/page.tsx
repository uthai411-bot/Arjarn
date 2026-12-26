"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { careersData } from "@/lib/careers";
import { Profile, Stage, TIER_ORDER, TierKey } from "@/types";
import { deriveTierKey, TIER_AGE_RANGE_LABEL, TIER_LABEL } from "@/lib/tiers";
import { stageStatus, totalStars } from "@/lib/progress";
import { getActiveProfile, saveProfile } from "@/lib/storage";
import TopBar from "@/components/TopBar";
import StageNode from "@/components/StageNode";
import FutureMilestoneNode from "@/components/FutureMilestoneNode";
import TutorChat from "@/components/tutor/TutorChat";
import { useActivityHeartbeat } from "@/hooks/useActivityHeartbeat";
import { t } from "@/lib/i18n";
import Link from "next/link";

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
  // `roadmapStages` stays one flat sequence (unlock logic needs a single
  // continuous array); `segments` groups the same stages by tier purely
  // for rendering a header between subject groups.
  const startIndex = TIER_ORDER.indexOf(tierKey);
  const tiersFromCurrent = TIER_ORDER.slice(startIndex);
  const roadmapStages = tiersFromCurrent.flatMap((tk) => career.tiers[tk].stages);

  const segments = tiersFromCurrent.reduce<
    Array<{ tierKey: TierKey; stages: Array<{ stage: Stage; globalIndex: number }> }>
  >((acc, tk) => {
    const precedingCount = acc.reduce((sum, seg) => sum + seg.stages.length, 0);
    const stagesWithIndex = career.tiers[tk].stages.map((stage, i) => ({
      stage,
      globalIndex: precedingCount + i,
    }));
    return [...acc, { tierKey: tk, stages: stagesWithIndex }];
  }, []);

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

        {/* Botopia School: the full Grade 1–12 curriculum, six subjects with an AI teacher each. */}
        {profile.age >= 5 && (
          <Link
            href="/school"
            className="mb-4 flex w-full items-center gap-4 rounded-3xl bg-gradient-to-r from-[#5B4FCF] to-[#8f6bff] p-4 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="text-4xl" aria-hidden>
              🏫
            </span>
            <span className="flex-1">
              <span className="block font-extrabold">{lang === "th" ? "โรงเรียน Botopia · ป.1–ม.6" : "Botopia School · Grade 1–12"}</span>
              <span className="block text-sm text-white/90">
                {lang === "th" ? "วิชาหลักครบทุกชั้น · มีครู AI ประจำแต่ละวิชา" : "The main subjects for every grade, each with its own AI teacher"}
              </span>
            </span>
            <span className="text-xl" aria-hidden>
              ▶
            </span>
          </Link>
        )}

        {/* Sky Bus English: from the first word to B2, any age and grade, so it sits beside School, not inside a grade. */}
        <Link
          href="/english?from=journey"
          className="mb-4 flex w-full items-center gap-4 rounded-3xl bg-gradient-to-r from-[#2e6fd8] to-[#4f8ef7] p-4 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="text-4xl" aria-hidden>
            🐦
          </span>
          <span className="flex-1">
            <span className="block font-extrabold">{lang === "th" ? "ภาษาอังกฤษตั้งแต่ศูนย์ · Sky Bus English" : "English from zero · Sky Bus English"}</span>
            <span className="block text-sm text-white/90">
              {lang === "th" ? "สำหรับทุกวัย ตั้งแต่คำแรก ๆ ถึงระดับ B2" : "For every age, from the first word to B2"}
            </span>
          </span>
          <span className="text-xl" aria-hidden>
            ▶
          </span>
        </Link>

        {/* Satit M.1 entrance practice: for children in Grade 4–6 (about age 9–12). */}
        {profile.age >= 9 && profile.age <= 12 && (
          <Link
            href="/prep"
            className="mb-8 flex w-full items-center gap-4 rounded-3xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="text-4xl" aria-hidden>
              📝
            </span>
            <span className="flex-1">
              <span className="block font-extrabold text-navy">
                {lang === "th" ? "ฝึกสอบเข้า ม.1 โรงเรียนสาธิต" : "Satit M.1 entrance practice"}
              </span>
              <span className="block text-sm text-muted">
                {lang === "th" ? "คณิต วิทย์ อังกฤษ · บทสรุป + ข้อสอบพร้อมเฉลย" : "Math, science, English · lessons + papers with solutions"}
              </span>
            </span>
            <span className="text-xl text-purple" aria-hidden>
              ▶
            </span>
          </Link>
        )}

        {/* Botopia: 3D robot-coding game (EP, English) from Grade 1 (Little Bots, picture-first and read
            aloud) up to university level, so every child sees it. It tucks under the prep card for ages
            9-12 (the only ages with a prep card above it). */}
        {profile.age >= 5 && (
          <Link
            href="/botopia"
            className={`${profile.age >= 9 && profile.age <= 12 ? "-mt-4 " : ""}mb-8 flex w-full items-center gap-4 rounded-3xl bg-gradient-to-r from-[#7ed957] to-[#38b6ff] p-4 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md`}
          >
            <span className="text-4xl" aria-hidden>
              🤖
            </span>
            <span className="flex-1">
              <span className="block font-extrabold">{lang === "th" ? "Botopia · นักสร้างหุ่นยนต์ (EP)" : "Botopia · Robot Builders (EP)"}</span>
              <span className="block text-sm text-white/90">
                {lang === "th" ? "เกม 3D เขียนโปรแกรมสั่งหุ่นยนต์ · เรียนรู้ AI ระหว่างเล่น" : "3D game: code robots, learn about AI as you play"}
              </span>
            </span>
            <span className="text-xl" aria-hidden>
              ▶
            </span>
          </Link>
        )}

        <div className="flex w-full flex-col gap-8">
          {segments.map((segment) => (
            <section key={segment.tierKey} className="flex w-full flex-col gap-4">
              <div className="flex flex-col items-center text-center">
                <span className="rounded-full bg-white px-4 py-1 text-sm font-extrabold text-navy shadow-sm">
                  {TIER_LABEL[segment.tierKey][lang]}
                </span>
                <span className="mt-1 text-xs font-semibold text-navy/40">
                  {TIER_AGE_RANGE_LABEL[segment.tierKey][lang]}
                </span>
              </div>

              <div className="relative flex w-full flex-col gap-10 py-2">
                <div
                  aria-hidden
                  className="absolute left-1/2 top-4 h-[calc(100%-2rem)] w-1 -translate-x-1/2 rounded-full"
                  style={{
                    backgroundImage: `repeating-linear-gradient(to bottom, ${career.color}55 0, ${career.color}55 10px, transparent 10px, transparent 20px)`,
                  }}
                />
                {segment.stages.map(({ stage, globalIndex }) => {
                  const status = stageStatus(profile, profile.career, roadmapStages, globalIndex);
                  return (
                    <StageNode
                      key={stage.id}
                      careerId={profile.career}
                      stage={stage}
                      status={status}
                      profile={profile}
                      align={ALIGN_CYCLE[globalIndex % ALIGN_CYCLE.length]}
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
            </section>
          ))}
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
