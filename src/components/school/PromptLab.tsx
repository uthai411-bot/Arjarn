"use client";

// Prompt Lab: the child writes a short prompt, a real model answers, and they improve the prompt.
// Safety: 300 characters, no personal details (checked here and on the server), one prompt at a time with no memory,
// a few tries per visit, every try saved to the transcripts the parent reads. A parent can switch the lab off.
import { useRef, useState } from "react";
import { tx } from "@/lib/i18n";
import type { Profile } from "@/types";
import { LAB_MAX_TRIES, labMaxChars, labAllowed, labFor, looksPersonal } from "@/lib/school/lab";
import { aiAllowed } from "@/lib/school/ai-switch";
import { appendTranscriptMessage, createTranscriptSession } from "@/lib/transcripts";
import { findCourse } from "@/lib/school/catalog";

type Try = { prompt: string; reply: string };

export default function PromptLab({ courseId, topicId, topicTitle, profile, color }: { courseId: string; topicId: string; topicTitle: string; profile: Profile; color: string }) {
  const def = labFor(courseId, topicId);
  const max = labMaxChars(courseId);
  const lang = profile.language === "en" ? "en" : "th";
  const [text, setText] = useState("");
  const [tries, setTries] = useState<Try[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<"" | "personal" | "error" | "limit">("");
  const [ticks, setTicks] = useState<boolean[]>([]);
  const sid = useRef<string | null>(null);
  if (!def || !labAllowed(profile) || !aiAllowed(profile)) return null;

  const send = async () => {
    const prompt = text.trim();
    if (!prompt || busy) return;
    if (tries.length >= LAB_MAX_TRIES) return setMsg("limit");
    if (looksPersonal(prompt)) return setMsg("personal");
    setMsg("");
    setBusy(true);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lab: { courseId, topicId, prompt }, profile: { age: profile.age, language: profile.language }, context: {}, messages: [] }),
      });
      const reply = (await res.text()).trim();
      if (res.status === 422) return setMsg("personal");
      if (!res.ok || !reply) throw new Error("no reply");
      if (!sid.current) sid.current = createTranscriptSession(profile.id, `Prompt Lab · ${findCourse(courseId)?.title ?? courseId} · ${topicTitle}`).id;
      const now = () => new Date().toISOString();
      appendTranscriptMessage(profile.id, sid.current, { role: "user", content: prompt, timestamp: now() });
      appendTranscriptMessage(profile.id, sid.current, { role: "assistant", content: reply, timestamp: now() });
      setTries((t) => [...t, { prompt, reply }]);
      setTicks(def.checks.map(() => false));
    } catch {
      setMsg("error");
    } finally {
      setBusy(false);
    }
  };

  const last = tries[tries.length - 1];
  return (
    <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-2" style={{ borderColor: color }} aria-label="Prompt Lab">
      <h2 className="text-lg font-extrabold text-navy">🧪 {tx(lang, "ห้องทดลองคำสั่ง (Prompt Lab)", "Prompt Lab")}</h2>
      <p className="mt-1 text-[15px] text-navy">{def.task[lang]}</p>
      <p className="mt-1 text-xs text-muted">
        {tx(lang, "AI ตอบจริง ๆ และอาจผิดได้ อย่าใส่ชื่อจริง ที่อยู่ เบอร์โทร หรืออีเมล ผู้ปกครองอ่านได้ทุกครั้งที่ลอง", "A real AI answers, and it can be wrong. Never type your real name, address, phone or e-mail. Your grown-up can read every try.")}
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, max))}
        placeholder={def.example}
        rows={3}
        aria-label={tx(lang, "เขียนคำสั่งของฉัน", "Write my prompt")}
        className="mt-3 w-full rounded-2xl border-2 border-[#e2e5ee] p-3 text-[16px] text-navy"
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button type="button" onClick={send} disabled={busy || !text.trim() || tries.length >= LAB_MAX_TRIES} className="min-h-12 rounded-2xl px-5 font-extrabold text-white disabled:opacity-50" style={{ background: color }}>
          {busy ? "⏳" : tx(lang, "ลองเลย", "Try it")}
        </button>
        <span className="text-xs text-muted">
          {text.length}/{max} · {tries.length}/{LAB_MAX_TRIES}
        </span>
      </div>
      {msg === "personal" && <p role="alert" className="mt-2 text-sm font-bold text-[#b42318]">{tx(lang, "ดูเหมือนมีข้อมูลส่วนตัวในคำสั่ง ลองเขียนใหม่โดยไม่ใส่ชื่อ ที่อยู่ เบอร์ หรืออีเมลนะ", "That looks like it has private details. Write it again without names, addresses, numbers or e-mail.")}</p>}
      {msg === "error" && <p role="alert" className="mt-2 text-sm font-bold text-[#b42318]">{tx(lang, "ตอนนี้ลองไม่ได้ ลองใหม่อีกครั้งนะ", "It can't answer right now. Try again in a moment.")}</p>}
      {msg === "limit" && <p role="status" className="mt-2 text-sm font-bold text-navy">{tx(lang, "ลองครบแล้วสำหรับรอบนี้ เก่งมาก! ไปต่อกันเลย", "That is all the tries for now. Well done! Let's move on.")}</p>}
      {last && (
        <div className="mt-4 space-y-3">
          <div className="rounded-2xl bg-[#fff6dd] p-4 text-[16px] leading-relaxed text-[#4a3700]">
            <p className="text-xs font-extrabold uppercase">🤖 {tx(lang, "คำตอบจาก AI", "The AI's answer")}</p>
            <p className="mt-1 whitespace-pre-wrap">{last.reply}</p>
          </div>
          <div className="rounded-2xl bg-[#f3f5fb] p-4">
            <p className="font-extrabold text-navy">🦜 {tx(lang, "ครู Echo ถาม: คำสั่งของเธอมีอะไรบ้าง? แล้วลองแก้ให้ดีขึ้น", "Teacher Echo asks: what did your prompt have? Then make it better and try again.")}</p>
            <ul className="mt-2 space-y-1">
              {def.checks.map((c, i) => (
                <li key={i}>
                  <button type="button" role="checkbox" aria-checked={!!ticks[i]} onClick={() => setTicks((t) => t.map((v, j) => (j === i ? !v : v)))} className="flex min-h-11 w-full items-center gap-2 text-left text-[15px] text-navy">
                    <span aria-hidden>{ticks[i] ? "✅" : "⬜"}</span>
                    {c[lang]}
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">{tx(lang, "ตรวจคำตอบเสมอ ก่อนเชื่อ AI", "Always check an answer before you trust it.")}</p>
          </div>
        </div>
      )}
    </section>
  );
}
