"use client";

import { createContext, useContext, useState } from "react";
import { speakListen, stopSpeaking } from "@/lib/school/voice";
import type { Language } from "@/types";
import SayIt from "./SayIt";
import { type Answer, answerText, isCorrect, splitWrite } from "@/lib/school/content";
import type { Question } from "@/lib/school/types";
import { Rich } from "./shared";
import { tx } from "@/lib/i18n";

// Chrome strings, in the child's language (`ui`); question text keeps the course's `lang`.
const L = {
  en: { check: "Check", next: "Next", hint: "Hint", tryAgain: "Not quite. Read the hint and try once more.", right: "Correct! 🎉", answerWas: "The answer is", how: "How to solve it", type: "Type your answer", showSolution: "Show me how", write: "Write your answer here", tick: "Tick what your writing has:", modelWas: "A good answer could look like this" },
  th: { check: "ตรวจคำตอบ", next: "ข้อต่อไป", hint: "คำใบ้", tryAgain: "ยังไม่ใช่ อ่านคำใบ้แล้วลองอีกครั้งนะ", right: "ถูกต้อง! 🎉", answerWas: "คำตอบคือ", how: "วิธีคิด", type: "พิมพ์คำตอบ", showSolution: "ดูวิธีทำ", write: "เขียนคำตอบตรงนี้", tick: "ติ๊กสิ่งที่งานเขียนของเธอมี:", modelWas: "คำตอบที่ดีอาจเป็นแบบนี้" },
};

/** English ladder pages provide this: the child's language for the chrome, and whether the "Say it" mic button may show. */
export const LadderContext = createContext<{ ui: Language; mic: boolean; micOff: () => void } | null>(null);

/** 🔊 listen and 🐢 slow buttons for a listening item (the words are in `audio`; the stem is not read). */
function ListenBar({ q, ui }: { q: Question; ui: Language }) {
  const [on, setOn] = useState<"" | "fast" | "slow">("");
  if (!q.audio) return null;
  const play = (slow: boolean) => {
    if (on) {
      stopSpeaking();
      setOn("");
      return;
    }
    setOn(slow ? "slow" : "fast");
    speakListen(q.audio!, slow, () => setOn(""));
  };
  const cls = "flex min-h-14 items-center gap-2 rounded-full px-5 text-base font-extrabold shadow-sm active:scale-95";
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" onClick={() => play(false)} aria-label={tx(ui, "ฟังเสียง", "Listen")} className={`${cls} bg-purple text-white`}>
        <span aria-hidden>{on === "fast" ? "⏹" : "🔊"}</span> {tx(ui, "ฟัง", "Listen")}
      </button>
      <button type="button" onClick={() => play(true)} aria-label={tx(ui, "ฟังช้า ๆ", "Listen slowly")} className={`${cls} bg-white text-navy`}>
        <span aria-hidden>{on === "slow" ? "⏹" : "🐢"}</span> {tx(ui, "ช้า ๆ", "Slowly")}
      </button>
    </div>
  );
}

export function QuestionBody({ q, lang }: { q: Question; lang: "en" | "th" }) {
  const ladder = useContext(LadderContext);
  return (
    <>
      <Rich text={q.stem} lang={lang} className="text-lg font-bold leading-relaxed text-navy" />
      {q.audio && <ListenBar q={q} ui={ladder?.ui ?? "en"} />}
      {q.say && ladder?.mic && <SayIt target={q.say} ui={ladder.ui} onOff={ladder.micOff} />}
      {q.table && (
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr>
                {q.table.header.map((h, i) => (
                  <th key={i} className="border border-[#d9dde7] bg-[#f3f5fa] px-3 py-2 text-left">
                    <Rich text={h} lang={lang} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {q.table.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j} className="border border-[#d9dde7] px-3 py-2">
                      <Rich text={c} lang={lang} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {q.figure && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`data:image/svg+xml;utf8,${encodeURIComponent(q.figure)}`} alt={q.figureAlt ?? ""} className="mx-auto mt-3 max-h-64" />
      )}
    </>
  );
}

/** Answer input: option buttons, or a text box for number / word questions. */
export function AnswerInput({ q, value, onChange, locked, lang, ui = lang, onEnter }: {
  q: Question;
  value: Answer;
  onChange: (a: Answer) => void;
  locked: boolean;
  lang: "en" | "th";
  ui?: "en" | "th";
  onEnter?: () => void;
}) {
  if (q.kind === "choice")
    return (
      <div className="mt-4 grid gap-2">
        {q.options.map((o, i) => {
          const sel = value === i;
          return (
            <button
              key={i}
              type="button"
              disabled={locked}
              aria-pressed={sel}
              onClick={() => onChange(i)}
              className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-2 text-left text-base font-bold transition ${
                sel ? "border-purple bg-[#f0eeff] text-navy" : "border-[#e2e5ee] bg-white text-navy"
              } disabled:cursor-default`}
            >
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${sel ? "bg-purple text-white" : "bg-[#eef0f6] text-muted"}`}>
                {String.fromCharCode(65 + i)}
              </span>
              <Rich text={o} lang={lang} />
            </button>
          );
        })}
      </div>
    );
  if (q.kind === "write") {
    const { ticks, text } = splitWrite(typeof value === "string" ? value : "");
    const bits = q.checklist.map((_, i) => (ticks[i] === "1" ? "1" : "0")).join("");
    const set = (nb: string, nt: string) => onChange(nb + "|" + nt);
    return (
      <div className="mt-4">
        <textarea
          value={text}
          disabled={locked}
          onChange={(e) => set(bits, e.target.value)}
          rows={5}
          placeholder={L[ui].write}
          aria-label={L[ui].write}
          className="w-full rounded-2xl border-2 border-[#e2e5ee] bg-white p-4 text-lg font-bold text-navy outline-none focus:border-purple"
        />
        <p className="mt-3 text-sm font-extrabold text-muted">{L[ui].tick}</p>
        <div className="mt-1 grid gap-2">
          {q.checklist.map((c, i) => {
            const on = bits[i] === "1";
            return (
              <button
                key={i}
                type="button"
                disabled={locked}
                role="checkbox"
                aria-checked={on}
                onClick={() => set(bits.slice(0, i) + (on ? "0" : "1") + bits.slice(i + 1), text)}
                className={`flex min-h-12 items-center gap-3 rounded-2xl border-2 px-4 py-2 text-left text-base font-bold ${on ? "border-purple bg-[#f0eeff] text-navy" : "border-[#e2e5ee] bg-white text-navy"}`}
              >
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm ${on ? "bg-purple text-white" : "bg-[#eef0f6] text-muted"}`}>{on ? "✓" : ""}</span>
                <Rich text={c} lang={lang} />
              </button>
            );
          })}
        </div>
      </div>
    );
  }
  return (
    <div className="mt-4 flex items-center gap-2">
      <input
        value={typeof value === "string" ? value : ""}
        disabled={locked}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onEnter?.()}
        inputMode={q.kind === "number" ? "decimal" : "text"}
        autoComplete="off"
        placeholder={L[ui].type}
        aria-label={L[ui].type}
        className="min-h-14 w-full max-w-xs rounded-2xl border-2 border-[#e2e5ee] bg-white px-4 text-lg font-bold text-navy outline-none focus:border-purple"
      />
      {q.kind === "number" && q.unit && <span className="font-bold text-muted">{q.unit}</span>}
    </div>
  );
}

export function Solution({ q, lang, ui = lang, showAnswer = true }: { q: Question; lang: "en" | "th"; ui?: "en" | "th"; showAnswer?: boolean }) {
  return (
    <div className="mt-4 rounded-2xl bg-[#f4f6fb] p-4">
      {showAnswer && (
        <p className="font-extrabold text-navy">
          {q.kind === "write" ? L[ui].modelWas : L[ui].answerWas}: <Rich text={answerText(q)} lang={lang} />
        </p>
      )}
      <p className="mt-2 text-sm font-extrabold text-muted">{L[ui].how}</p>
      <ol className="mt-1 list-decimal space-y-1 pl-5 text-[15px] text-navy">
        {q.solution.map((s, i) => (
          <li key={i}>
            <Rich text={s} lang={lang} />
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * One practice question with feedback: a wrong first answer shows the hint and allows one more try,
 * then the worked solution. Reports whether the FIRST try was right.
 */
export function PracticeQuestion({ q, lang, ui = lang, onDone, onStuck, board }: {
  q: Question;
  lang: "en" | "th";
  ui?: "en" | "th";
  onDone: (firstTryRight: boolean) => void;
  /** Called when the child gets it wrong, so the page can offer the teacher. */
  onStuck?: () => void;
  /** The working board under the question, given the child's current answer as text. */
  board?: (answer: string) => React.ReactNode;
}) {
  const t = L[ui];
  const [value, setValue] = useState<Answer>(null);
  const [tries, setTries] = useState(0);
  const [state, setState] = useState<"answering" | "retry" | "right" | "shown">("answering");
  const [firstRight, setFirstRight] = useState<boolean | null>(null);

  const submit = () => {
    if (value === null || value === "") return;
    const ok = isCorrect(q, value);
    const n = tries + 1;
    setTries(n);
    if (n === 1) setFirstRight(ok);
    if (ok) setState("right");
    else if (n === 1) {
      setState("retry");
      onStuck?.();
    } else setState("shown");
  };
  const finished = state === "right" || state === "shown";

  return (
    <div>
      <QuestionBody q={q} lang={lang} />
      <AnswerInput q={q} value={value} onChange={setValue} locked={finished} lang={lang} ui={ui} onEnter={submit} />
      {state === "retry" && (
        <div className="mt-4 rounded-2xl bg-[#fff6dd] p-4 text-[15px] text-[#6b4f00]">
          <p className="font-extrabold">{t.tryAgain}</p>
          <p className="mt-1">
            <span className="font-extrabold">💡 {t.hint}: </span>
            <Rich text={q.hint} lang={lang} />
          </p>
        </div>
      )}
      {state === "right" && <p className="mt-4 rounded-2xl bg-[#e6f7ec] p-4 text-lg font-extrabold text-[#1f7a43]">{t.right}</p>}
      {state === "right" && tries > 1 && <Solution q={q} lang={lang} ui={ui} showAnswer={false} />}
      {state === "shown" && <Solution q={q} lang={lang} ui={ui} />}
      <div className="mt-5 flex gap-2">
        {!finished ? (
          <button type="button" onClick={submit} disabled={value === null || value === ""} className="min-h-14 rounded-2xl bg-purple px-7 text-lg font-extrabold text-white disabled:opacity-40">
            {t.check}
          </button>
        ) : (
          <button type="button" onClick={() => onDone(!!firstRight)} className="min-h-14 rounded-2xl bg-navy px-7 text-lg font-extrabold text-white">
            {t.next} →
          </button>
        )}
        {state === "retry" && (
          <button type="button" onClick={() => setState("shown")} className="min-h-14 rounded-2xl bg-white px-5 font-bold text-navy shadow-sm">
            {t.showSolution}
          </button>
        )}
      </div>
      {board?.(answerOf(q, value))}
    </div>
  );
}

/** The child's answer as text, for the teacher check ("" when none yet). */
export function answerOf(q: Question, value: Answer): string {
  if (value === null || value === "") return "";
  if (q.kind === "choice" && typeof value === "number") return `${String.fromCharCode(65 + value)}. ${q.options[value] ?? ""}`;
  if (q.kind === "write") return splitWrite(String(value)).text;
  return String(value);
}

/** The expected answer as text, for the teacher's system prompt only. */
export function expectedOf(q: Question): string {
  return q.kind === "choice" ? `${String.fromCharCode(65 + q.answer)}. ${answerText(q)}` : answerText(q);
}
