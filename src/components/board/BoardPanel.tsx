"use client";

// "✏️ Working board" button + the board (and, where allowed, "Ask the teacher to check my working").
// One board per question (boardKey); it opens again on the next question if the child left it open.

import { useEffect, useState } from "react";
import type { Profile } from "@/types";
import { boardOpenSaved, hasWork, loadBoard, setBoardOpen } from "@/lib/board/store";
import WorkingBoard from "./WorkingBoard";
import BoardCheck, { type CheckPersona, type CheckTarget } from "./BoardCheck";

const L = {
  en: { open: "✏️ Working board", close: "Hide the board", hint: "Write your working here, like on paper." },
  th: { open: "✏️ กระดานทดเลข", close: "ซ่อนกระดาน", hint: "เขียนวิธีคิดตรงนี้ได้เลย เหมือนเขียนบนกระดาษ" },
};

export default function BoardPanel({
  boardKey,
  ui,
  typedBox,
  title,
  check,
  opens = "remember",
}: {
  boardKey: string;
  ui: "en" | "th";
  typedBox?: boolean;
  title?: React.ReactNode;
  /** Present when the teacher check is allowed here (never during a timed exam). */
  check?: {
    profile: Profile | null;
    persona: CheckPersona;
    teacher: { name: string; emoji: string; color: string };
    target: CheckTarget;
    topicLabel: string;
  };
  /** "remember": open if the child left the board open; "work": open only if this board has working on it (review lists). */
  opens?: "remember" | "work";
}) {
  const t = L[ui];
  const [open, setOpen] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage is only readable after mount
    if (opens === "work" ? hasWork(loadBoard(boardKey)) : boardOpenSaved()) setOpen(true);
  }, [opens, boardKey]);
  const toggle = () => {
    if (opens === "remember") setBoardOpen(!open);
    setOpen(!open);
  };
  return (
    <div className="mt-5" data-board-panel={boardKey}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="min-h-12 rounded-2xl border-2 border-[#dfe3ec] bg-white px-5 text-base font-extrabold text-navy shadow-sm active:scale-[0.98]"
      >
        {open ? t.close : t.open}
      </button>
      {open && (
        <div className="mt-2 rounded-3xl bg-[#f6f7fb] p-2 sm:p-3">
          <p className="text-sm font-bold text-muted">{t.hint}</p>
          <WorkingBoard key={boardKey} boardKey={boardKey} ui={ui} typedBox={typedBox} title={title} />
          {check && <BoardCheck key={`c-${boardKey}`} boardKey={boardKey} ui={ui} {...check} />}
        </div>
      )}
    </div>
  );
}
