"use client";

import { useEffect, useMemo, useState } from "react";
import { Language, SequenceActivityData } from "@/types";
import { shuffle } from "@/lib/shuffle";

interface SequenceActivityProps {
  data: SequenceActivityData;
  language: Language;
  onComplete: () => void;
}

export default function SequenceActivity({ data, language, onComplete }: SequenceActivityProps) {
  const shuffled = useMemo(() => shuffle(data.items), [data.items]);
  const [chosenIds, setChosenIds] = useState<string[]>([]);
  const [shakeId, setShakeId] = useState<string | null>(null);

  useEffect(() => {
    if (chosenIds.length === data.items.length) {
      const timeout = setTimeout(onComplete, 500);
      return () => clearTimeout(timeout);
    }
  }, [chosenIds.length, data.items.length, onComplete]);

  const handleTap = (itemId: string) => {
    const expectedNext = data.items[chosenIds.length]?.id;
    if (itemId === expectedNext) {
      setChosenIds((prev) => [...prev, itemId]);
    } else {
      setShakeId(itemId);
      setTimeout(() => setShakeId(null), 400);
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex min-h-[3.5rem] w-full flex-wrap items-center justify-center gap-2 rounded-2xl bg-soft p-3">
        {chosenIds.length === 0 && (
          <span className="text-sm text-muted">
            {language === "th" ? "แตะเรียงตามลำดับที่ถูกต้อง" : "Tap them in the right order"}
          </span>
        )}
        {chosenIds.map((id, index) => {
          const item = data.items.find((i) => i.id === id)!;
          return (
            <div
              key={id}
              className="flex items-center gap-1 rounded-full bg-white px-3 py-2 shadow-sm"
            >
              <span className="text-xs font-bold text-purple">{index + 1}</span>
              <span className="text-xl">{item.emoji}</span>
            </div>
          );
        })}
      </div>

      <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
        {shuffled
          .filter((item) => !chosenIds.includes(item.id))
          .map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTap(item.id)}
              className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-3 transition active:scale-95 ${
                shakeId === item.id
                  ? "animate-pulse border-red-300 bg-red-50"
                  : "border-soft bg-white hover:border-purple"
              }`}
            >
              <span className="text-3xl">{item.emoji}</span>
              <span className="text-xs font-semibold text-navy">
                {language === "th" ? item.label_th : item.label_en}
              </span>
            </button>
          ))}
      </div>
    </div>
  );
}
