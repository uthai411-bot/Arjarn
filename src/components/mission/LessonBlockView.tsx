"use client";

import { useState } from "react";
import { Language, LessonBlock } from "@/types";
import { t } from "@/lib/i18n";
import ProgressDots from "@/components/mission/ProgressDots";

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
  const [sceneIndex, setSceneIndex] = useState(0);
  const scene = block.scenes[sceneIndex];
  const isLast = sceneIndex === block.scenes.length - 1;

  const handleAdvance = () => {
    if (isLast) {
      onNext();
      return;
    }
    setSceneIndex((i) => i + 1);
  };

  return (
    <div className="flex w-full flex-col items-center gap-5 text-center">
      <span className="text-7xl">{scene.emoji}</span>
      <h2 className="text-2xl font-extrabold text-navy">
        {language === "th" ? titleTh : titleEn}
      </h2>
      <p className="max-w-md text-lg leading-relaxed text-muted">
        {language === "th" ? scene.text_th : scene.text_en}
      </p>
      {block.scenes.length > 1 && (
        <ProgressDots steps={block.scenes.map((_, i) => String(i))} currentIndex={sceneIndex} />
      )}
      <button
        type="button"
        onClick={handleAdvance}
        className="mt-4 rounded-full bg-purple px-10 py-4 text-lg font-bold text-white shadow-md transition active:scale-95"
      >
        {isLast ? t("startActivity", language) : t("next", language)}
      </button>
    </div>
  );
}
