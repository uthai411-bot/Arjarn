"use client";

import { useEffect, useState } from "react";
import { Career, Language, QuizItem } from "@/types";
import { fetchDynamicQuizItems } from "@/lib/quizGeneration";
import { t } from "@/lib/i18n";
import QuizBlockView from "./QuizBlockView";

interface DynamicQuizBlockViewProps {
  career: Career;
  tierLabel: string;
  missionTitle_th: string;
  missionTitle_en: string;
  lessonSummary_th: string;
  lessonSummary_en: string;
  language: Language;
  onFinish: (firstTryCorrect: number, total: number) => void;
}

export default function DynamicQuizBlockView({
  career,
  tierLabel,
  missionTitle_th,
  missionTitle_en,
  lessonSummary_th,
  lessonSummary_en,
  language,
  onFinish,
}: DynamicQuizBlockViewProps) {
  const [items, setItems] = useState<QuizItem[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchDynamicQuizItems({
      careerName_th: career.name_th,
      careerName_en: career.name_en,
      tierLabel,
      missionTitle_th,
      missionTitle_en,
      lessonSummary_th,
      lessonSummary_en,
    })
      .then((fetched) => {
        if (!cancelled) setItems(fetched);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  if (error) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="text-lg">{t("quizGenerationFailed", language)}</p>
        <button
          type="button"
          onClick={() => {
            setError(false);
            setAttempt((a) => a + 1);
          }}
          className="rounded-full bg-purple px-6 py-3 font-bold text-white"
        >
          {t("retryBtn", language)}
        </button>
      </div>
    );
  }

  if (!items) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="animate-bounce text-5xl">🦉</span>
        <p className="text-base font-semibold text-muted">{t("generatingQuiz", language)}</p>
      </div>
    );
  }

  return <QuizBlockView items={items} language={language} onFinish={onFinish} />;
}
