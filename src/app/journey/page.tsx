"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { careersData } from "@/lib/careers";
import { Profile } from "@/types";
import { deriveTierKey } from "@/lib/tiers";
import { allStars } from "@/lib/my-progress";
import { missionProgress } from "@/lib/progress";
import { getActiveProfile, saveProfile } from "@/lib/storage";
import { ProgressCard, ProgressDetails } from "@/components/child/MyProgress";
import TopBar from "@/components/TopBar";
import TutorChat from "@/components/tutor/TutorChat";
import { useActivityHeartbeat } from "@/hooks/useActivityHeartbeat";
import Link from "next/link";

/** The child's front page: School, the game, the dream job, English and entrance practice, one card each. */
export default function JourneyPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);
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

  // the missions of the child's own age group
  const missions = career.tiers[tierKey].stages.flatMap((s) => s.missions.map((m) => missionProgress(profile, profile.career, s.id, m.id)));
  const done = missions.filter((m) => m?.completed).length;

  const handleToggleLanguage = () => {
    const next: Profile = { ...profile, language: profile.language === "th" ? "en" : "th" };
    saveProfile(next);
    setProfile(next);
  };

  return (
    <div className="flex min-h-screen flex-col" style={{ background: `linear-gradient(180deg, ${career.color}14, transparent 40%)` }}>
      <TopBar profile={profile} totalStars={allStars(profile).total} onToggleLanguage={handleToggleLanguage} />

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center px-4 pb-16 pt-6 sm:px-8">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="text-5xl" aria-hidden>
            {profile.avatarEmoji}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">{lang === "th" ? `สวัสดี ${profile.name}!` : `Hi ${profile.name}!`}</h1>
          <p className="text-sm font-medium text-muted sm:text-base">{lang === "th" ? "วันนี้อยากทำอะไรดี" : "What would you like to do today?"}</p>
        </div>

        <div className="mb-4 w-full">
          <ProgressCard profile={profile} />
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

        {/* Botopia: 3D robot-coding game (EP, English) from Grade 1 (Little Bots, picture-first and read
            aloud) up to university level, so every child sees it. */}
        {profile.age >= 5 && (
          <Link
            href="/botopia"
            className="mb-4 flex w-full items-center gap-4 rounded-3xl bg-gradient-to-r from-[#7ed957] to-[#38b6ff] p-4 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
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

        {/* The career path is one card here; the stages are on their own page. */}
        <Link
          href="/journey/path"
          className="mb-4 flex w-full items-center gap-4 rounded-3xl bg-gradient-to-r from-[#C2410C] to-[#9A3412] p-4 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="text-4xl" aria-hidden>
            {career.emoji}
          </span>
          <span className="flex-1">
            <span className="block font-extrabold">
              {lang === "th" ? `อาชีพในฝัน · ${career.name_th}` : `My Dream Job · ${career.name_en}`}
            </span>
            <span className="block text-sm text-white/90">
              {lang === "th" ? `ภารกิจพาไปให้ถึงฝัน · ทำแล้ว ${done}/${missions.length}` : `Missions that take you there · ${done}/${missions.length} done`}
            </span>
          </span>
          <span className="text-xl" aria-hidden>
            ▶
          </span>
        </Link>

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
            className="mb-4 flex w-full items-center gap-4 rounded-3xl bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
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
        <div className="flex w-full flex-col gap-4">
          <ProgressDetails profile={profile} />
        </div>
      </main>


      <TutorChat profile={profile} context={{}} />
    </div>
  );
}
