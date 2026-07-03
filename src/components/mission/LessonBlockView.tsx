"use client";

import { Language, LessonBlock } from "@/types";
import { t } from "@/lib/i18n";

interface LessonBlockViewProps {
  block: LessonBlock;
  titleTh: string;
  titleEn: string;
  language: Language;
  onNext: () => void;
}

export default function LessonBlockView({
  block,
  titleTh,
  titleEn,
  language,
  onNext,
}: LessonBlockViewProps) {
  return (
    <div className="flex w-full flex-col items-center gap-5 text-center">
      <span className="text-7xl">{block.emoji_visual}</span>
      <h2 className="text-2xl font-extrabold text-navy">
        {language === "th" ? titleTh : titleEn}
      </h2>
      <p className="max-w-md text-lg leading-relaxed text-muted">
        {language === "th" ? block.body_th : block.body_en}
      </p>
      <button
        type="button"
        onClick={onNext}
        className="mt-4 rounded-full bg-purple px-10 py-4 text-lg font-bold text-white shadow-md transition active:scale-95"
      >
        {t("next", language)}
      </button>
    </div>
  );
}
