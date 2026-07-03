"use client";

import { useState } from "react";
import { Language, QuizItem } from "@/types";
import { t } from "@/lib/i18n";

interface QuizBlockViewProps {
  items: QuizItem[];
  language: Language;
  onFinish: (firstTryCorrect: number, total: number) => void;
}

export default function QuizBlockView({ items, language, onFinish }: QuizBlockViewProps) {
  const [index, setIndex] = useState(0);
  const [triedWrong, setTriedWrong] = useState<Set<number>>(new Set());
  const [answeredCorrect, setAnsweredCorrect] = useState(false);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);

  const item = items[index];

  const handleChoice = (choiceIndex: number) => {
    if (answeredCorrect) return;
    if (choiceIndex === item.answerIndex) {
      setAnsweredCorrect(true);
      if (triedWrong.size === 0) {
        setFirstTryCorrect((n) => n + 1);
      }
    } else {
      setTriedWrong((prev) => new Set(prev).add(choiceIndex));
    }
  };

  const handleContinue = () => {
    if (index + 1 < items.length) {
      setIndex((i) => i + 1);
      setTriedWrong(new Set());
      setAnsweredCorrect(false);
    } else {
      onFinish(firstTryCorrect, items.length);
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex gap-1.5">
        {items.map((_, i) => (
          <span
            key={i}
            className={`h-2 w-2 rounded-full ${i <= index ? "bg-purple" : "bg-soft"}`}
          />
        ))}
      </div>

      <p className="text-center text-lg font-bold text-navy">
        {language === "th" ? item.question_th : item.question_en}
      </p>

      <div className="grid w-full grid-cols-2 gap-3">
        {item.choices.map((choice, choiceIndex) => {
          const isWrongTried = triedWrong.has(choiceIndex);
          const isCorrectRevealed = answeredCorrect && choiceIndex === item.answerIndex;
          return (
            <button
              key={choiceIndex}
              type="button"
              disabled={isWrongTried || answeredCorrect}
              onClick={() => handleChoice(choiceIndex)}
              className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-4 text-center transition active:scale-95 ${
                isCorrectRevealed
                  ? "border-transparent bg-green-100"
                  : isWrongTried
                    ? "border-transparent bg-red-50 opacity-50"
                    : "border-soft bg-white hover:border-purple"
              }`}
            >
              {choice.emoji && <span className="text-3xl">{choice.emoji}</span>}
              <span className="text-sm font-semibold text-navy">
                {language === "th" ? choice.th : choice.en}
              </span>
            </button>
          );
        })}
      </div>

      {triedWrong.size > 0 && !answeredCorrect && (
        <div className="w-full rounded-2xl bg-[#FFF4D6] p-4 text-center">
          <p className="text-sm font-bold text-[#B8860B]">{t("tryAgain", language)}</p>
          <p className="mt-1 text-sm text-navy">
            {language === "th" ? item.explain_th : item.explain_en}
          </p>
        </div>
      )}

      {answeredCorrect && (
        <div className="w-full rounded-2xl bg-green-50 p-4 text-center">
          <p className="text-sm font-bold text-green-700">🎉 {t("greatJob", language)}</p>
          <p className="mt-1 text-sm text-navy">
            {language === "th" ? item.explain_th : item.explain_en}
          </p>
        </div>
      )}

      {answeredCorrect && (
        <button
          type="button"
          onClick={handleContinue}
          className="rounded-full bg-purple px-10 py-4 text-lg font-bold text-white shadow-md transition active:scale-95"
        >
          {t("continueBtn", language)}
        </button>
      )}
    </div>
  );
}
