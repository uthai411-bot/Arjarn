"use client";

// Voice typing for the room chat: the child taps 🎤 and talks, the browser's own speech recognition
// (SpeechRecognition / webkitSpeechRecognition, no packages, no paid service) turns it into text, the
// text shows in the chat box and is sent like typed chat, through the same checks and into the same
// parent chat log. Thai by default (the children speak Thai at home), EN by a toggle; the choice is
// remembered per child. Browsers without speech recognition get a short note instead of the button.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { storageKey } from "@/lib/mode";
import { getActiveProfileId } from "@/lib/storage";

const failMsg = { th: "การพิมพ์ด้วยเสียงไม่สำเร็จ ลองอีกครั้งหรือพิมพ์แทนนะ", en: "Voice typing didn't work. Try again or type instead." };

export type MicLang = "th-TH" | "en-US";

interface RecResult {
  isFinal: boolean;
  0: { transcript: string };
}
export interface Rec {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<RecResult> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
export type RecCtor = new () => Rec;

export function recCtor(): RecCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const noSubscribe = () => () => {};
/** null while the page is built ahead of time, then whether this browser can do voice typing */
export const useVoiceTypingSupported = () => useSyncExternalStore(noSubscribe, () => recCtor() !== null, () => null);

const langKey = () => storageKey(`ajarn.botopia.micLang.${getActiveProfileId() ?? "guest"}`);
function readLang(): MicLang {
  try {
    return window.localStorage.getItem(langKey()) === "en-US" ? "en-US" : "th-TH";
  } catch {
    return "th-TH";
  }
}

const blocked = { th: "ไมโครโฟนถูกปิดอยู่ ให้ผู้ใหญ่ช่วยเปิดให้นะ 🎤", en: "The microphone is blocked. Ask a grown-up to allow it. 🎤" };
const ERRORS: Record<string, { th: string; en: string }> = {
  "not-allowed": blocked,
  "service-not-allowed": blocked,
  "no-speech": { th: "ไม่ได้ยินเสียงเลย แตะ 🎤 แล้วลองใหม่นะ", en: "I didn't hear anything. Tap 🎤 and try again!" },
  "audio-capture": { th: "ไม่เจอไมโครโฟนในเครื่องนี้", en: "No microphone found on this device." },
  network: { th: "การพิมพ์ด้วยเสียงต้องใช้อินเทอร์เน็ต ลองพิมพ์แทนนะ", en: "Voice typing needs the internet. Try typing instead." },
};

/**
 * The 🎤 button and the ไทย / EN toggle. While listening, onText gets the words so far (final=false);
 * when the child stops talking it gets the whole sentence once (final=true).
 */
export function VoiceTyping({ onText, onError, disabled }: { onText: (text: string, final: boolean) => void; onError: (msg: string) => void; disabled?: boolean }) {
  const supported = useVoiceTypingSupported();
  const ui = useGameLang();
  const [lang, setLang] = useState<MicLang>("th-TH");
  const [listening, setListening] = useState(false);
  const recRef = useRef<Rec | null>(null);
  const cb = useRef({ onText, onError });
  useEffect(() => {
    cb.current = { onText, onError };
  });

  // the child's last choice (read in the browser only)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLang(readLang());
  }, []);
  // closing the chat (or leaving the page) stops the microphone
  useEffect(() => () => recRef.current?.abort(), []);

  if (supported === null) return null;
  if (!supported)
    return <p className="text-center text-[11px] font-bold text-[#8a97a4]">{tx(ui, "🎤 เบราว์เซอร์นี้พิมพ์ด้วยเสียงไม่ได้ ลองใช้ Chrome หรือ Edge นะ", "🎤 Voice typing isn't supported on this browser. Try Chrome or Edge.")}</p>;

  const pickLang = (l: MicLang) => {
    setLang(l);
    try {
      window.localStorage.setItem(langKey(), l);
    } catch {
      /* the choice lasts for this visit only */
    }
  };

  const toggle = () => {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const Ctor = recCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = lang;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    let finalText = "";
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interim += r[0].transcript;
      }
      cb.current.onText((finalText + interim).trim(), false);
    };
    rec.onerror = (e) => {
      if (e.error !== "aborted") cb.current.onError(tx(ui, (ERRORS[e.error] ?? failMsg).th, (ERRORS[e.error] ?? failMsg).en));
    };
    rec.onend = () => {
      setListening(false);
      recRef.current = null;
      if (finalText.trim()) cb.current.onText(finalText.trim(), true);
    };
    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      recRef.current = null;
      cb.current.onError(tx(ui, failMsg.th, failMsg.en));
    }
  };

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={toggle}
        disabled={disabled && !listening}
        aria-pressed={listening}
        aria-label={listening ? tx(ui, "กำลังฟังอยู่ แตะเพื่อหยุด", "Listening. Tap to stop") : tx(ui, `พูดเพื่อพิมพ์ (${lang === "th-TH" ? "ไทย" : "อังกฤษ"})`, `Talk to type (${lang === "th-TH" ? "Thai" : "English"})`)}
        className={`flex min-h-14 min-w-14 items-center justify-center rounded-2xl text-3xl shadow disabled:opacity-40 ${listening ? "animate-pulse bg-[#e5383b] text-white" : "bg-[#ffe1e1]"}`}
      >
        🎤
      </button>
      <div className="flex flex-col gap-1" role="group" aria-label={tx(ui, "ภาษาที่พิมพ์ด้วยเสียง", "Voice typing language")}>
        {(["th-TH", "en-US"] as const).map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => pickLang(l)}
            disabled={listening}
            aria-pressed={lang === l}
            className={`min-h-7 rounded-lg px-2.5 text-xs font-extrabold ${lang === l ? "bg-[#2f6fe0] text-white" : "bg-[#eef2f6] text-[#1d2a36]"}`}
          >
            {l === "th-TH" ? "ไทย" : "EN"}
          </button>
        ))}
      </div>
      {listening && <span className="text-xs font-extrabold text-[#e5383b]">{tx(ui, "กำลังฟัง… พูดได้เลย แตะ 🎤 เพื่อหยุด", "Listening… talk now, tap 🎤 to stop")}</span>}
    </div>
  );
}
