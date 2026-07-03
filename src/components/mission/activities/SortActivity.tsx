"use client";

import { useEffect, useState } from "react";
import { Language, SortActivityData } from "@/types";

interface SortActivityProps {
  data: SortActivityData;
  language: Language;
  onComplete: () => void;
}

export default function SortActivity({ data, language, onComplete }: SortActivityProps) {
  const [placed, setPlaced] = useState<Record<string, boolean>>({});
  const [shakeId, setShakeId] = useState<string | null>(null);

  const placedCount = Object.values(placed).filter(Boolean).length;

  useEffect(() => {
    if (placedCount === data.items.length) {
      const timeout = setTimeout(onComplete, 500);
      return () => clearTimeout(timeout);
    }
  }, [placedCount, data.items.length, onComplete]);

  const handleTap = (itemId: string, categoryId: string, correctCategoryId: string) => {
    if (categoryId === correctCategoryId) {
      setPlaced((prev) => ({ ...prev, [itemId]: true }));
    } else {
      setShakeId(itemId);
      setTimeout(() => setShakeId(null), 400);
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="grid w-full grid-cols-2 gap-3">
        {data.categories.map((cat) => (
          <div
            key={cat.id}
            className="flex flex-col items-center gap-1 rounded-2xl bg-soft py-3 text-center"
          >
            <span className="text-3xl">{cat.emoji}</span>
            <span className="text-sm font-bold text-navy">
              {language === "th" ? cat.label_th : cat.label_en}
            </span>
          </div>
        ))}
      </div>

      <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
        {data.items.map((item) => {
          const isPlaced = placed[item.id];
          return (
            <div
              key={item.id}
              className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-3 transition ${
                isPlaced
                  ? "border-transparent bg-green-100 opacity-60"
                  : shakeId === item.id
                    ? "animate-pulse border-red-300 bg-red-50"
                    : "border-soft bg-white"
              }`}
            >
              <span className="text-3xl">{item.emoji}</span>
              <span className="text-xs font-semibold text-navy">
                {language === "th" ? item.label_th : item.label_en}
              </span>
              {!isPlaced && (
                <div className="flex gap-1">
                  {data.categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleTap(item.id, cat.id, item.categoryId)}
                      className="rounded-full bg-soft px-2 py-1 text-lg hover:bg-purple/20 active:scale-90"
                      aria-label={language === "th" ? cat.label_th : cat.label_en}
                    >
                      {cat.emoji}
                    </button>
                  ))}
                </div>
              )}
              {isPlaced && <span className="text-lg">✅</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
