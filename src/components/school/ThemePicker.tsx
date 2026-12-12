"use client";

import { useState } from "react";
import { THEMES } from "@/lib/school/game";
import { updateSchool } from "@/lib/school/progress";
import type { Language } from "@/types";
import { tx } from "@/lib/i18n";

/**
 * The child picks up to 3 favourite things; teachers can retell level stories in them.
 * Interest-based, not gender-based (children's interests vary more within than between genders).
 */
export default function ThemePicker({ initial, onChange, lang }: { initial: string[]; onChange: () => void; lang: Language }) {
  const [sel, setSel] = useState<string[]>(initial);
  const [open, setOpen] = useState(initial.length === 0);
  const toggle = (id: string) => {
    const next = sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id].slice(-3);
    setSel(next);
    updateSchool((r) => {
      r.themes = next;
    });
    onChange();
  };
  const picked = THEMES.filter((t) => sel.includes(t.id));
  return (
    <section className="mt-4 rounded-3xl bg-white p-4 shadow-sm">
      <button type="button" onClick={() => setOpen(!open)} className="flex min-h-11 w-full items-center justify-between gap-2 text-left" aria-expanded={open}>
        <span className="font-extrabold text-navy">
          {tx(lang, "💖 สิ่งที่ฉันชอบ", "💖 My favourite things")}{" "}
          <span className="font-bold text-muted">{picked.length ? picked.map((t) => t.emoji).join(" ") : tx(lang, "· เลือกได้ 3 อย่าง", "· pick up to 3")}</span>
        </span>
        <span className="text-sm font-bold text-purple">{open ? tx(lang, "เสร็จแล้ว", "Done") : tx(lang, "เปลี่ยน", "Change")}</span>
      </button>
      {open && (
        <>
          <p className="mt-1 text-sm text-muted">{tx(lang, "คุณครูจะเล่าเรื่องในแต่ละด่านด้วยสิ่งที่เธอชอบได้", "Your teachers can tell each level's story with these.")}</p>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {THEMES.map((t) => {
              const on = sel.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(t.id)}
                  className={`flex min-h-16 flex-col items-center justify-center rounded-2xl text-xs font-extrabold transition active:scale-95 ${on ? "bg-purple text-white shadow-md" : "bg-[#eef0fb] text-navy"}`}
                >
                  <span className="text-2xl leading-none">{t.emoji}</span>
                  <span className="mt-1">{lang === "th" ? t.th : t.en}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
