"use client";

import { useEffect, useState } from "react";
import { Language, TapPartsActivityData } from "@/types";

interface TapPartsActivityProps {
  data: TapPartsActivityData;
  language: Language;
  onComplete: () => void;
}

export default function TapPartsActivity({ data, language, onComplete }: TapPartsActivityProps) {
  const correctTotal = data.options.filter((o) => o.correct).length;
  const [found, setFound] = useState<Set<string>>(new Set());
  const [shakeId, setShakeId] = useState<string | null>(null);

  useEffect(() => {
    if (found.size === correctTotal) {
      const timeout = setTimeout(onComplete, 500);
      return () => clearTimeout(timeout);
    }
  }, [found, correctTotal, onComplete]);

  const handleTap = (option: TapPartsActivityData["options"][number]) => {
    if (option.correct) {
      setFound((prev) => new Set(prev).add(option.id));
    } else {
      setShakeId(option.id);
      setTimeout(() => setShakeId(null), 400);
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <p className="text-center text-base font-bold text-navy">
        {language === "th" ? data.prompt_th : data.prompt_en}
      </p>
      <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
        {data.options.map((option) => {
          const isFound = found.has(option.id);
          return (
            <button
              key={option.id}
              type="button"
              disabled={isFound}
              onClick={() => handleTap(option)}
              className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-3 transition active:scale-95 ${
                isFound
                  ? "border-transparent bg-green-100 opacity-70"
                  : shakeId === option.id
                    ? "animate-pulse border-red-300 bg-red-50"
                    : "border-soft bg-white hover:border-purple"
              }`}
            >
              <span className="text-3xl">{option.emoji}</span>
              <span className="text-xs font-semibold text-navy">
                {language === "th" ? option.label_th : option.label_en}
              </span>
              {isFound && <span className="text-lg">✅</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
