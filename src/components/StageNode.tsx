"use client";

import Link from "next/link";
import { CareerId, Language, Profile, Stage } from "@/types";
import { StageStatus, missionProgress, stageMaxStars, stageStars } from "@/lib/progress";
import { t } from "@/lib/i18n";

interface StageNodeProps {
  careerId: CareerId;
  stage: Stage;
  status: StageStatus;
  profile: Profile;
  align: "start" | "center" | "end";
  color: string;
  language: Language;
  expanded: boolean;
  onToggle: () => void;
}

const ALIGN_CLASS: Record<StageNodeProps["align"], string> = {
  start: "self-start ml-2 sm:ml-6",
  center: "self-center",
  end: "self-end mr-2 sm:mr-6",
};

export default function StageNode({
  careerId,
  stage,
  status,
  profile,
  align,
  color,
  language,
  expanded,
  onToggle,
}: StageNodeProps) {
  const locked = status === "locked";
  const stars = stageStars(profile, careerId, stage);
  const maxStars = stageMaxStars(stage);

  return (
    <div className={`relative z-10 flex w-fit flex-col items-center ${ALIGN_CLASS[align]}`}>
      <button
        type="button"
        disabled={locked}
        onClick={onToggle}
        className={`flex h-24 w-24 flex-col items-center justify-center rounded-full border-4 text-3xl shadow-lg transition-transform sm:h-28 sm:w-28 ${
          locked
            ? "cursor-not-allowed border-soft bg-white text-navy/30 grayscale"
            : "border-white bg-white hover:-translate-y-1 hover:shadow-xl active:scale-95"
        }`}
        style={!locked ? { boxShadow: `0 6px 0 ${color}55` } : undefined}
      >
        <span>{locked ? "🔒" : stage.emoji}</span>
      </button>
      {status === "completed" && (
        <span className="absolute -right-1 top-0 flex h-9 w-9 items-center justify-center rounded-full bg-white text-xl shadow-md">
          🏅
        </span>
      )}

      <div className="mt-2 max-w-[9rem] text-center sm:max-w-[10rem]">
        <p className={`text-sm font-bold sm:text-base ${locked ? "text-navy/40" : "text-navy"}`}>
          {language === "th" ? stage.title_th : stage.title_en}
        </p>
        <p className="text-xs font-semibold" style={{ color: locked ? "#9aa3b5" : color }}>
          {status === "completed"
            ? `⭐ ${stars}/${maxStars}`
            : status === "available"
              ? stars > 0
                ? `⭐ ${stars}/${maxStars}`
                : t("available", language)
              : t("locked", language)}
        </p>
      </div>

      {expanded && !locked && (
        <div className="mt-3 flex w-60 flex-col gap-2 rounded-2xl bg-white p-3 text-left shadow-lg sm:w-72">
          {stage.missions.map((mission) => {
            const progress = missionProgress(profile, careerId, stage.id, mission.id);
            const [lessonBlock] = mission.blocks;
            return (
              <Link
                key={mission.id}
                href={`/mission?career=${careerId}&stage=${stage.id}&mission=${mission.id}`}
                className="flex items-center gap-2 rounded-xl bg-soft px-3 py-2 text-sm text-navy transition hover:bg-purple/10"
              >
                <span className="text-lg">{lessonBlock.emoji_visual}</span>
                <span className="flex-1 font-semibold">
                  {language === "th" ? mission.title_th : mission.title_en}
                </span>
                {progress?.completed ? (
                  <span className="text-xs font-bold text-amber-500">
                    {"⭐".repeat(progress.stars)}
                  </span>
                ) : (
                  <span className="text-xs text-muted">▶</span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
