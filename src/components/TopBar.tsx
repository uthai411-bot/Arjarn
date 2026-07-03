"use client";

import Link from "next/link";
import { Profile } from "@/types";
import { t } from "@/lib/i18n";

interface TopBarProps {
  profile: Profile;
  totalStars: number;
  onToggleLanguage: () => void;
}

export default function TopBar({ profile, totalStars, onToggleLanguage }: TopBarProps) {
  const lang = profile.language;

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-2 bg-white/90 px-3 py-2 shadow-sm backdrop-blur sm:px-6 sm:py-3">
      <Link
        href="/"
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 hover:bg-soft"
        title={t("backToProfiles", lang)}
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-soft text-2xl sm:h-11 sm:w-11">
          {profile.avatarEmoji}
        </span>
        <span className="hidden text-sm font-bold text-navy sm:inline">{profile.name}</span>
      </Link>

      <div className="flex items-center gap-2">
        <Link
          href="/trophies"
          title={t("trophyShelf", lang)}
          className="flex items-center gap-1 rounded-full bg-[#FFF4D6] px-3 py-2 text-sm font-bold text-[#B8860B] transition hover:bg-[#FCE8B8] sm:px-4"
        >
          <span>⭐</span>
          <span>{totalStars}</span>
        </Link>

        <button
          type="button"
          onClick={onToggleLanguage}
          className="rounded-full bg-soft px-3 py-2 text-sm font-bold text-navy hover:bg-purple/20 sm:px-4"
        >
          {lang === "th" ? "TH" : "EN"}
        </button>

        <Link
          href="/parent"
          title={t("parentDashboard", lang)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-soft text-xl text-navy/60 hover:bg-purple/20 sm:h-11 sm:w-11"
        >
          👪
        </Link>
      </div>
    </header>
  );
}
