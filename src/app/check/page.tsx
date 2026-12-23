"use client";

// /check — a device check a parent can open on a phone that has trouble (no sound, sign-in stuck).
// Reads only what the browser says about itself; sends nothing anywhere except one harmless
// GET to /api/account/features to see that the server answers.

import { useEffect, useState } from "react";
import { clientKey } from "@/lib/account/crypto";
import { tx } from "@/lib/i18n";

type Row = { label: string; value: string; ok: boolean | null };

const lang = (): "th" | "en" => (typeof navigator !== "undefined" && !navigator.language.startsWith("th") ? "en" : "th");

function voicesSoon(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const s = window.speechSynthesis;
    const now = s.getVoices();
    if (now.length) return resolve(now);
    const done = () => resolve(s.getVoices());
    s.addEventListener?.("voiceschanged", done, { once: true });
    setTimeout(done, 3000);
  });
}

export default function CheckPage() {
  const L = lang();
  const [rows, setRows] = useState<Row[]>([]);
  const [speakLog, setSpeakLog] = useState<string>("");

  useEffect(() => {
    let alive = true;
    const out: Row[] = [];
    const push = (r: Row) => {
      out.push(r);
      if (alive) setRows([...out]);
    };
    (async () => {
      push({ label: tx(L, "เบราว์เซอร์", "Browser"), value: navigator.userAgent, ok: null });
      push({ label: tx(L, "คุกกี้", "Cookies"), value: navigator.cookieEnabled ? "on" : "OFF", ok: navigator.cookieEnabled });
      try {
        const t = performance.now();
        const r = await fetch("/api/account/features", { cache: "no-store", signal: AbortSignal.timeout(15000) });
        push({ label: tx(L, "เซิร์ฟเวอร์", "Server"), value: `${r.status} · ${Math.round(performance.now() - t)} ms`, ok: r.ok });
      } catch (e) {
        push({ label: tx(L, "เซิร์ฟเวอร์", "Server"), value: String(e), ok: false });
      }
      push({ label: "WebCrypto", value: window.crypto?.subtle ? "on" : tx(L, "ไม่มี (ใช้ตัวสำรอง ช้ากว่า)", "missing (using the slower backup)"), ok: window.crypto?.subtle ? true : null });
      {
        try {
          const t = performance.now();
          await Promise.race([clientKey("check.test", "abcd"), new Promise((_, no) => setTimeout(() => no(new Error("timeout 60 s")), 60000))]);
          const ms = Math.round(performance.now() - t);
          push({ label: tx(L, "เข้ารหัสรหัสผ่าน", "Password key"), value: `${ms} ms`, ok: ms < 20000 });
        } catch (e) {
          push({ label: tx(L, "เข้ารหัสรหัสผ่าน", "Password key"), value: String(e), ok: false });
        }
      }
      if (!("speechSynthesis" in window)) push({ label: tx(L, "เสียงอ่าน", "Read-aloud"), value: "MISSING", ok: false });
      else {
        const v = await voicesSoon();
        const th = v.filter((x) => x.lang.replace("_", "-").toLowerCase().startsWith("th"));
        const en = v.filter((x) => x.lang.toLowerCase().startsWith("en"));
        push({ label: tx(L, "เสียงทั้งหมด", "Voices"), value: String(v.length), ok: v.length > 0 });
        push({ label: tx(L, "เสียงภาษาไทย", "Thai voice"), value: th.map((x) => x.name).join(", ") || "NONE", ok: th.length > 0 });
        push({ label: tx(L, "เสียงอังกฤษ", "English voice"), value: en.slice(0, 3).map((x) => x.name).join(", ") || "NONE", ok: en.length > 0 });
      }
    })();
    return () => {
      alive = false;
    };
  }, [L]);

  const test = (code: "th-TH" | "en-US") => {
    const s = window.speechSynthesis;
    if (!s) return setSpeakLog("speechSynthesis missing");
    s.cancel();
    const u = new SpeechSynthesisUtterance(code === "th-TH" ? "สวัสดีครับ ทดสอบเสียง หนึ่ง สอง สาม" : "Hello! Testing sound, one, two, three.");
    u.lang = code;
    const log: string[] = [];
    const show = (m: string) => {
      log.push(m);
      setSpeakLog(`${code}: ${log.join(" → ")}`);
    };
    u.onstart = () => show("start");
    u.onend = () => show("end");
    u.onerror = (e) => show(`error: ${(e as SpeechSynthesisErrorEvent).error}`);
    show("speak");
    setTimeout(() => s.speak(u), 120);
    setTimeout(() => !log.includes("start") && show("no start after 4 s"), 4000);
  };

  const text = rows.map((r) => `${r.ok === false ? "❌" : r.ok ? "✅" : "•"} ${r.label}: ${r.value}`).join("\n") + (speakLog ? `\n🔊 ${speakLog}` : "");

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col gap-4 bg-[#f6f4ff] p-5 text-navy">
      <h1 className="text-2xl font-extrabold">{tx(L, "🔧 ตรวจเครื่องนี้", "🔧 Check this device")}</h1>
      <p className="text-base text-muted">{tx(L, "ใช้เมื่อเครื่องไม่มีเสียง หรือเข้าสู่ระบบไม่ได้ ถ่ายภาพหน้าจอนี้ส่งให้ผู้ดูแลได้เลย", "Use this when a device has no sound or can't sign in. Take a screenshot of this page and send it.")}</p>
      <ul className="flex flex-col gap-2">
        {rows.map((r) => (
          <li key={r.label} className="rounded-2xl bg-white p-3 shadow-sm">
            <div className="font-bold">{r.ok === false ? "❌" : r.ok ? "✅" : "•"} {r.label}</div>
            <div className="break-all text-sm text-muted">{r.value}</div>
          </li>
        ))}
        {rows.length < 6 && <li className="p-3 text-muted">⏳ {tx(L, "กำลังตรวจ…", "Checking…")}</li>}
      </ul>
      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => test("th-TH")} className="min-h-14 rounded-2xl bg-purple px-4 font-extrabold text-white">{tx(L, "🔊 ทดสอบเสียงไทย (เสียงในเครื่อง)", "🔊 Test Thai (device voice)")}</button>
        <button onClick={() => test("en-US")} className="min-h-14 rounded-2xl bg-purple px-4 font-extrabold text-white">{tx(L, "🔊 ทดสอบเสียงอังกฤษ (เสียงในเครื่อง)", "🔊 Test English (device voice)")}</button>
      </div>
      {speakLog && <p className="rounded-2xl bg-white p-3 text-sm">🔊 {speakLog}</p>}
      <button onClick={() => navigator.clipboard?.writeText(text)} className="min-h-12 rounded-2xl bg-white px-4 font-bold shadow-sm">{tx(L, "📋 คัดลอกผลตรวจ", "📋 Copy the results")}</button>
    </main>
  );
}
