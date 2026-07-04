"use client";

import { FutureMilestone, Language } from "@/types";

interface FutureMilestoneNodeProps {
  milestone: FutureMilestone;
  language: Language;
  align: "start" | "center" | "end";
}

const ALIGN_CLASS: Record<FutureMilestoneNodeProps["align"], string> = {
  start: "self-start ml-2 sm:ml-6",
  center: "self-center",
  end: "self-end mr-2 sm:mr-6",
};

export default function FutureMilestoneNode({ milestone, language, align }: FutureMilestoneNodeProps) {
  return (
    <div className={`relative z-10 flex w-fit flex-col items-center opacity-60 ${ALIGN_CLASS[align]}`}>
      <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-dashed border-soft bg-white text-2xl grayscale sm:h-24 sm:w-24">
        {milestone.emoji}
      </div>
      <div className="mt-2 max-w-[8rem] text-center sm:max-w-[9rem]">
        <p className="text-xs font-bold text-navy/50 sm:text-sm">
          {language === "th" ? milestone.label_th : milestone.label_en}
        </p>
      </div>
    </div>
  );
}
