"use client";

import { Language, Stage } from "@/types";
import { StageStatus } from "@/lib/progress";
import { t } from "@/lib/i18n";

const MISSION_ICON: Record<string, string> = {
  lesson: "📖",
  activity: "🎮",
  quiz: "📝",
};

interface StageNodeProps {
  stage: Stage;
  status: StageStatus;
  stars: number;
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
  stage,
  status,
  stars,
  align,
  color,
  language,
  expanded,
  onToggle,
}: StageNodeProps) {
  const locked = status === "locked";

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

      <div className="mt-2 max-w-[9rem] text-center sm:max-w-[10rem]">
        <p className={`text-sm font-bold sm:text-base ${locked ? "text-navy/40" : "text-navy"}`}>
          {language === "th" ? stage.title_th : stage.title_en}
        </p>
        <p className="text-xs font-semibold" style={{ color: locked ? "#9aa3b5" : color }}>
          {status === "completed"
            ? `⭐ ${stars}/3`
            : status === "available"
              ? t("available", language)
              : t("locked", language)}
        </p>
      </div>

      {expanded && !locked && (
        <div className="mt-3 flex w-56 flex-col gap-2 rounded-2xl bg-white p-3 text-left shadow-lg sm:w-64">
          {stage.missions.map((mission) => (
            <div
              key={mission.id}
              className="flex items-center gap-2 rounded-xl bg-soft px-3 py-2 text-sm text-navy"
            >
              <span className="text-lg">{MISSION_ICON[mission.type]}</span>
              <span className="font-semibold">
                {language === "th" ? mission.title_th : mission.title_en}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
