"use client";

import { t } from "@/lib/i18n";
import { Language } from "@/types";

interface AjarnButtonProps {
  language: Language;
  onClick: () => void;
}

export default function AjarnButton({ language, onClick }: AjarnButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={t("chatWithAjarn", language)}
      className="fixed bottom-5 right-5 z-40 flex h-16 w-16 items-center justify-center rounded-full bg-purple text-3xl text-white shadow-xl transition hover:-translate-y-1 active:scale-95 sm:h-18 sm:w-18"
    >
      🦉
    </button>
  );
}
