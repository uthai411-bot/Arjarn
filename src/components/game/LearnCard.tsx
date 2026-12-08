"use client";

// The mini-lesson shown before a code or puzzle level (and again from "📘 Lesson").

import type { LearnCard } from "@/lib/game/codeLevels";

export function CodeBox({ code, className = "" }: { code: string; className?: string }) {
  return (
    <pre
      className={`overflow-x-auto rounded-2xl bg-[#1E2761] px-4 py-3 text-left font-mono text-[13px] leading-relaxed text-[#E8ECFF] ${className}`}
    >
      <code>{code}</code>
    </pre>
  );
}

export function LearnOverlay({ card, onClose }: { card: LearnCard; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2761]/55 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={card.title.en}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[32px] bg-white p-6 shadow-2xl"
      >
        <p className="text-xs font-extrabold uppercase tracking-wider text-purple">📘 Lesson · บทเรียน</p>
        <h2 className="mt-1 text-2xl font-extrabold text-navy">{card.title.en}</h2>
        <p className="font-semibold text-muted">{card.title.th}</p>
        <ul className="mt-4 space-y-3">
          {card.points.map((p, i) => (
            <li key={i} className="flex gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EDE9FE] text-xs font-extrabold text-purple">
                {i + 1}
              </span>
              <div>
                <p className="text-sm font-bold text-navy">{p.en}</p>
                <p className="text-sm text-muted">{p.th}</p>
              </div>
            </li>
          ))}
        </ul>
        {card.example && (
          <div className="mt-4">
            <p className="mb-1 text-xs font-extrabold uppercase tracking-wide text-purple">Example · ตัวอย่าง</p>
            <CodeBox code={card.example} />
          </div>
        )}
        <button type="button" onClick={onClose} className="k-btn k-purple mt-5 w-full px-6 py-2.5 text-lg font-extrabold">
          Got it! · เข้าใจแล้ว ▶
        </button>
      </div>
    </div>
  );
}
