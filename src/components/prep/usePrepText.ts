"use client";

import { useEffect, useState } from "react";
import type { Language } from "@/types";
import { getActiveProfile } from "@/lib/storage";
import type { SubjectInfo } from "@/lib/prep/subjects";
import { type PrepText, prepText } from "@/lib/prep/ui";

/** The child's language (Thai until the profile loads after mount: localStorage). */
export function useChildLang(): Language {
  const [lang, setLang] = useState<Language>("th");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (getActiveProfile()?.language === "en") setLang("en");
  }, []);
  return lang;
}

/**
 * Chrome strings for a prep page. Regular-track subjects follow the child's language (the papers
 * themselves stay Thai: they are the Thai entrance exam); English Program subjects are English
 * throughout, by design.
 */
export function usePrepText(info: SubjectInfo): PrepText {
  const child = useChildLang();
  return prepText(info.lang === "en" ? "en" : child, info.track);
}
