"use client";

// Small building blocks of the parent area: one child at a time, one question per tab, details folded away.
import type { ReactNode } from "react";
import { tx } from "@/lib/i18n";
import type { Language } from "@/types";

/** A closed box with a title and one line about what is inside. */
export function Fold({ title, hint, children, open }: { title: string; hint?: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group rounded-3xl bg-white shadow-sm">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-extrabold text-navy">{title}</span>
          {hint && <span className="block text-sm text-muted">{hint}</span>}
        </span>
        <span aria-hidden className="text-muted transition group-open:rotate-180">
          ▼
        </span>
      </summary>
      <div className="px-5 pb-5 [&>div]:rounded-none [&>div]:p-0 [&>div]:shadow-none">{children}</div>
    </details>
  );
}

/** One short line, with the long explanation behind "read more". */
export function Explain({ short, lang, children }: { short: string; lang: Language; children: ReactNode }) {
  return (
    <>
      <p className="text-sm text-muted">{short}</p>
      <details>
        <summary className="inline-block cursor-pointer py-1.5 text-xs font-bold text-purple underline underline-offset-4">{tx(lang, "อ่านเพิ่ม", "Read more")}</summary>
        <div className="text-xs text-muted">{children}</div>
      </details>
    </>
  );
}

/** Pick whose page to look at: one child at a time. Hidden when there is only one child and nothing to add. */
export function ChildPicker({ items, value, onPick, onAdd, lang }: { items: { id: string; name: string; avatar: string }[]; value: string | null; onPick: (id: string) => void; onAdd?: () => void; lang: Language }) {
  if (items.length < 2 && !onAdd) return null;
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={tx(lang, "เลือกลูก", "Choose a child")}>
      {items.map((c) => (
        <button
          key={c.id}
          type="button"
          aria-pressed={c.id === value}
          onClick={() => onPick(c.id)}
          className={`flex min-h-12 items-center gap-2 rounded-full border-2 bg-white py-1 pl-2 pr-4 font-extrabold text-navy ${c.id === value ? "border-purple" : "border-transparent"}`}
        >
          <span aria-hidden className="text-2xl">
            {c.avatar}
          </span>
          {c.name}
        </button>
      ))}
      {onAdd && (
        <button type="button" onClick={onAdd} className="min-h-12 rounded-full bg-soft px-4 text-sm font-bold text-navy">
          ➕ {tx(lang, "เพิ่มลูก", "Add a child")}
        </button>
      )}
    </div>
  );
}
