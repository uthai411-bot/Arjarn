"use client";

import { useEffect, useMemo, useState } from "react";
import { Language, MatchActivityData } from "@/types";
import { shuffle } from "@/lib/shuffle";

interface MatchActivityProps {
  data: MatchActivityData;
  language: Language;
  onComplete: () => void;
}

export default function MatchActivity({ data, language, onComplete }: MatchActivityProps) {
  const leftItems = useMemo(() => shuffle(data.pairs), [data.pairs]);
  const rightItems = useMemo(() => shuffle(data.pairs), [data.pairs]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [wrongPair, setWrongPair] = useState<{ left: string; right: string } | null>(null);

  useEffect(() => {
    if (matched.size === data.pairs.length) {
      const timeout = setTimeout(onComplete, 500);
      return () => clearTimeout(timeout);
    }
  }, [matched, data.pairs.length, onComplete]);

  const resolvePair = (leftId: string, rightId: string) => {
    if (leftId === rightId) {
      setMatched((prev) => new Set(prev).add(leftId));
      setSelectedLeft(null);
      setSelectedRight(null);
    } else {
      setWrongPair({ left: leftId, right: rightId });
      setTimeout(() => {
        setWrongPair(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 500);
    }
  };

  const handleLeftClick = (id: string) => {
    if (matched.has(id) || wrongPair) return;
    if (selectedRight) {
      resolvePair(id, selectedRight);
    } else {
      setSelectedLeft(id);
    }
  };

  const handleRightClick = (id: string) => {
    if (matched.has(id) || wrongPair) return;
    if (selectedLeft) {
      resolvePair(selectedLeft, id);
    } else {
      setSelectedRight(id);
    }
  };

  return (
    <div className="grid w-full grid-cols-2 gap-3">
      <div className="flex flex-col gap-2">
        {leftItems.map((pair) => {
          const isMatched = matched.has(pair.id);
          const isSelected = selectedLeft === pair.id;
          const isWrong = wrongPair?.left === pair.id;
          return (
            <button
              key={`left-${pair.id}`}
              type="button"
              disabled={isMatched}
              onClick={() => handleLeftClick(pair.id)}
              className={`flex items-center gap-2 rounded-xl border-2 px-3 py-3 text-left transition ${
                isMatched
                  ? "border-transparent bg-green-100 opacity-50"
                  : isWrong
                    ? "border-red-300 bg-red-50"
                    : isSelected
                      ? "border-purple bg-purple/10"
                      : "border-soft bg-white hover:border-purple"
              }`}
            >
              <span className="text-2xl">{pair.leftEmoji}</span>
              <span className="text-sm font-semibold text-navy">
                {language === "th" ? pair.left_th : pair.left_en}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2">
        {rightItems.map((pair) => {
          const isMatched = matched.has(pair.id);
          const isSelected = selectedRight === pair.id;
          const isWrong = wrongPair?.right === pair.id;
          return (
            <button
              key={`right-${pair.id}`}
              type="button"
              disabled={isMatched}
              onClick={() => handleRightClick(pair.id)}
              className={`flex items-center gap-2 rounded-xl border-2 px-3 py-3 text-left transition ${
                isMatched
                  ? "border-transparent bg-green-100 opacity-50"
                  : isWrong
                    ? "border-red-300 bg-red-50"
                    : isSelected
                      ? "border-purple bg-purple/10"
                      : "border-soft bg-white hover:border-purple"
              }`}
            >
              <span className="text-2xl">{pair.rightEmoji}</span>
              <span className="text-sm font-semibold text-navy">
                {language === "th" ? pair.right_th : pair.right_en}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
