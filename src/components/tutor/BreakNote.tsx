"use client";

// The gentle "good stopping point" note in every chat with a teacher. It never stops the child from asking.
import { closeBreak } from "@/lib/session-break";
import { tx } from "@/lib/i18n";
import type { Language } from "@/types";

export default function BreakNote({ profileId, minutes, lang, onClose }: { profileId: string; minutes: number; lang: Language; onClose: () => void }) {
  return (
    <div role="status" className="mt-2 flex items-start gap-2 rounded-2xl bg-[#fff6dd] py-2 pl-4 pr-2 text-sm font-bold text-[#7a5a00]">
      <p className="flex-1 py-1">
        {tx(
          lang,
          `เรียนมา ${minutes} นาทีแล้ว เก่งมาก! พักสักหน่อยก็ดีนะ แต่ถ้ายังสงสัยอยู่ ถามครูต่อได้เลย 😊`,
          `You've studied for ${minutes} minutes. Well done! A little break is a good idea, but you can keep asking if you like. 😊`,
        )}
      </p>
      <button
        type="button"
        onClick={() => {
          closeBreak(profileId);
          onClose();
        }}
        aria-label={tx(lang, "ปิดข้อความชวนพัก", "Close the break note")}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white"
      >
        ✕
      </button>
    </div>
  );
}
