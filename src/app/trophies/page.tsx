"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import MyProgress from "@/components/child/MyProgress";
import { useDocTitle } from "@/hooks/useDocTitle";
import { tx } from "@/lib/i18n";
import { getMode, soloLearner } from "@/lib/mode";
import { getActiveProfile } from "@/lib/storage";
import type { Profile } from "@/types";

/** "My progress": the child's own dashboard, with the trophies at the end. */
export default function TrophiesPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  useDocTitle(profile ? tx(profile.language, "ความก้าวหน้าของฉัน — Botopia", "My progress — Botopia") : null);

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
  const mode = getMode();
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#EEF2FF] to-[#FFF7E6] px-4 pb-16 pt-6">
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <div className="flex items-center gap-3">
          <Link
            href={mode === "real" ? "/home" : mode === "guest" ? "/english" : "/journey"}
            aria-label={tx(lang, "กลับหน้าแรก", "Back to the front page")}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl shadow-sm"
          >
            ←
          </Link>
          <h1 className="text-2xl font-extrabold text-navy sm:text-3xl">
            {profile.avatarEmoji} {tx(lang, "ความก้าวหน้าของฉัน", "My progress")}
          </h1>
        </div>
        <MyProgress profile={profile} solo={soloLearner()} />
      </div>
    </div>
  );
}
