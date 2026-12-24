"use client";

// "Say it" (design E9): the learner says a phrase into the microphone and the browser's speech recogniser (en-US)
// compares what it heard with the target text. Friendly, never graded, never blocks progress. Audio is never stored
// or sent by Botopia; but Chrome sends the audio to the browser maker's speech service, so a notice (Thai + English)
// shows before the first use and there is a switch to turn the button off (the learner's, and the parent's).
import { useEffect, useRef, useState } from "react";
import { recCtor } from "@/components/botopia/VoiceTyping";
import { micNoticeSeen, setMicDevice, setMicNoticeSeen } from "@/lib/school/english";
import { tx } from "@/lib/i18n";
import type { Language } from "@/types";

const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9' ]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);

/** Share of the target's words that were heard (order ignored: a recogniser may join or split words). */
export function heardShare(target: string, heard: string): number {
  const want = words(target);
  if (!want.length) return 0;
  const got = [...words(heard)];
  let hit = 0;
  for (const w of want) {
    const i = got.indexOf(w);
    if (i >= 0) {
      hit++;
      got.splice(i, 1);
    }
  }
  return hit / want.length;
}

export const SAY_OK = 0.7;

export default function SayIt({ target, ui, onOff }: { target: string; ui: Language; onOff?: () => void }) {
  const [noticed, setNoticed] = useState(true);
  const [state, setState] = useState<"idle" | "listening" | "good" | "again" | "error">("idle");
  const [heard, setHeard] = useState("");
  const [err, setErr] = useState("");
  const rec = useRef<{ abort(): void } | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNoticed(micNoticeSeen());
    return () => rec.current?.abort();
  }, []);
  const Ctor = typeof window === "undefined" ? null : recCtor();
  if (!Ctor) return null; // this browser has no speech recognition: no button, nothing else changes

  const start = () => {
    const r = new Ctor();
    r.lang = "en-US";
    r.interimResults = false;
    r.continuous = false;
    r.maxAlternatives = 3;
    let got = "";
    let best = 0;
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const alt = e.results[i] as unknown as ArrayLike<{ transcript: string }>;
        for (let k = 0; k < alt.length; k++) {
          const s = heardShare(target, alt[k].transcript);
          if (s >= best) {
            best = s;
            got = alt[k].transcript;
          }
        }
      }
    };
    r.onerror = (e) => {
      setErr(e.error);
      setState("error");
    };
    r.onend = () => {
      setHeard(got);
      setState((s) => (s === "error" ? s : !got ? "again" : best >= SAY_OK ? "good" : "again"));
    };
    rec.current = r;
    setState("listening");
    try {
      r.start();
    } catch {
      setState("error");
    }
  };

  if (!noticed)
    return (
      <div className="mt-3 rounded-2xl bg-[#eef6ff] p-3 text-sm text-navy">
        <p className="font-extrabold">🎤 {tx(ui, "ปุ่มพูดตาม ใช้ไมโครโฟน", "The Say it button uses the microphone")}</p>
        <p className="mt-1">
          {tx(
            ui,
            "เบราว์เซอร์ Chrome จะส่งเสียงที่พูดไปให้ผู้พัฒนาเบราว์เซอร์ (Google) เพื่อแปลงเป็นข้อความ Botopia ไม่เก็บเสียงเลย และไม่ตัดสินคะแนน ปิดปุ่มนี้ได้ตลอดเวลา",
            "Chrome sends what you say to the browser's maker (Google) to turn it into text. Botopia never stores audio, and it is never marked. You can turn this button off at any time.",
          )}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMicNoticeSeen();
              setNoticed(true);
            }}
            className="min-h-11 rounded-full bg-purple px-4 font-extrabold text-white"
          >
            {tx(ui, "เข้าใจแล้ว ใช้ปุ่มนี้", "OK, use the button")}
          </button>
          <button
            type="button"
            onClick={() => {
              setMicDevice(false);
              onOff?.();
            }}
            className="min-h-11 rounded-full bg-white px-4 font-bold text-navy shadow-sm"
          >
            {tx(ui, "ไม่ใช้ ปิดปุ่มนี้", "No thanks, turn it off")}
          </button>
        </div>
      </div>
    );

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2" aria-live="polite">
      <button
        type="button"
        onClick={() => (state === "listening" ? rec.current?.abort() : start())}
        aria-pressed={state === "listening"}
        className={`flex min-h-12 items-center gap-2 rounded-full px-4 font-extrabold shadow-sm ${state === "listening" ? "bg-[#ff6b6b] text-white" : "bg-white text-navy"}`}
      >
        <span aria-hidden>🎤</span>
        {state === "listening" ? tx(ui, "กำลังฟัง… แตะเพื่อหยุด", "Listening… tap to stop") : tx(ui, "พูดตาม", "Say it")}
      </button>
      {state === "good" && <span className="font-extrabold text-[#1f7a43]">😊 {tx(ui, "ได้ยินแล้ว เก่งมาก!", "I heard you. Great!")}</span>}
      {state === "again" && <span className="font-bold text-[#8a5a00]">{heard ? tx(ui, "เกือบแล้ว ลองอีกครั้งนะ", "Almost! Try once more.") : tx(ui, "ยังไม่ได้ยิน ลองอีกครั้งนะ", "I did not hear you. Try again.")}</span>}
      {state === "error" && (
        <span className="text-sm font-bold text-muted">
          {err === "not-allowed" || err === "service-not-allowed"
            ? tx(ui, "ไมโครโฟนถูกปิดอยู่ ข้ามข้อนี้ได้เลย", "The microphone is blocked. You can skip this.")
            : err === "network"
              ? tx(ui, "ปุ่มนี้ต้องใช้อินเทอร์เน็ต ข้ามได้เลย", "This button needs the internet. You can skip it.")
              : tx(ui, "ใช้ไมโครโฟนไม่ได้ตอนนี้ ข้ามได้เลย", "The microphone did not work. You can skip this.")}
        </span>
      )}
      <button
        type="button"
        onClick={() => {
          setMicDevice(false);
          onOff?.();
        }}
        className="min-h-11 rounded-full px-3 text-xs font-bold text-muted underline"
      >
        {tx(ui, "ปิดปุ่มพูดตาม", "Turn off the mic button")}
      </button>
    </div>
  );
}
