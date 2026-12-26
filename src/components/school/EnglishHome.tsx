"use client";

// /english: the front door of Sky Bus English (Pre-A1 to B2). Works three ways:
//  - a signed-in child of a family: their own profile and cloud save;
//  - a local-only guest (no sign-up; progress only in this browser, never synced; no AI teacher);
//  - nobody yet: the door asks for an age and starts a guest, or sends the person to sign in.
import Link from "next/link";
import { useEffect, useState } from "react";
import { LADDER, LADDER_STAGES, TEACHERS, courseTitle, playHref } from "@/lib/school/catalog";
import { type SchoolIndex, loadIndex } from "@/lib/school/content";
import { clearGuestData, leaveGuest, startGuest } from "@/lib/school/guest";
import { micDeviceOn, setMicDevice } from "@/lib/school/english";
import { topicsDone } from "@/lib/school/progress";
import { tx } from "@/lib/i18n";
import { getMode } from "@/lib/mode";
import { loadProfiles, saveProfile } from "@/lib/storage";
import type { Language } from "@/types";
import { Bar, Page, useSchool } from "./shared";

const STAGE_TH: Record<string, string> = { "en-pre": "สวัสดี", "en-a1": "นักเดินทาง", "en-a2": "นักสำรวจ", "en-b1": "นักพูด", "en-b2": "คล่องแคล่ว" };
const STAGE_NAME: Record<string, string> = { "en-pre": "Hello", "en-a1": "Traveller", "en-a2": "Explorer", "en-b1": "Speaker", "en-b2": "Fluent" };

export default function EnglishHome() {
  const { profile, rec, ready, reload, lang } = useSchool();
  const [index, setIndex] = useState<SchoolIndex | null>(null);
  const [doorLang, setDoorLang] = useState<Language>("th");
  const [age, setAge] = useState("");
  const [mic, setMic] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  useEffect(() => {
    loadIndex().then(setIndex);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMic(micDeviceOn());
  }, []);
  if (!ready) return null;
  const T = (th: string, en: string) => tx(profile ? lang : doorLang, th, en);
  const guest = getMode() === "guest";
  const wren = TEACHERS.english;

  // ---- the door: nobody is learning yet ----
  if (!profile) {
    const n = Number(age);
    const okAge = Number.isFinite(n) && n >= 5 && n <= 99;
    return (
      <Page back="/" backLabel={T("กลับ", "Back")} kicker={`${wren.emoji} Teacher Wren`} title={T("เรียนภาษาอังกฤษตั้งแต่ศูนย์", "English from zero")}>
        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <div className="mb-3 flex gap-2">
            {(["th", "en"] as const).map((l) => (
              <button key={l} type="button" aria-pressed={doorLang === l} onClick={() => setDoorLang(l)} className={`min-h-11 rounded-full px-4 font-extrabold ${doorLang === l ? "bg-navy text-white" : "bg-[#eef0fb] text-navy"}`}>
                {l === "th" ? "ไทย" : "English"}
              </button>
            ))}
          </div>
          <p className="text-lg font-extrabold text-navy">{T("Sky Bus English: เรียนฟรี ทุกวัย เรียนด้วยตัวเอง", "Sky Bus English: free, for every age, at your own pace")}</p>
          <p className="mt-2 text-navy">
            {T(
              "ขึ้นรถบัสลอยฟ้ากับโบ เมีย และดาว เรียนทีละด่าน ด่านละประมาณ 15–20 นาที เริ่มจากคำแรก ๆ ไปจนถึงระดับ B2 ไม่ต้องสมัครสมาชิก และไม่มีค่าใช้จ่าย",
              "Ride the Sky Bus with Bo, Mia and Dao. One level at a time, about 15 to 20 minutes each, from the very first word up to B2. No sign-up and no cost.",
            )}
          </p>
          <label className="mt-4 block font-bold text-navy" htmlFor="age">
            {T("อายุของคุณ (ตัวเลขเท่านั้น)", "Your age (a number only)")}
          </label>
          <input
            id="age"
            inputMode="numeric"
            value={age}
            onChange={(e) => setAge(e.target.value.replace(/\D/g, "").slice(0, 2))}
            className="mt-1 min-h-14 w-28 rounded-2xl border-2 border-[#e2e5ee] px-4 text-lg font-bold text-navy outline-none focus:border-purple"
          />
          {n > 0 && n < 13 && <p className="mt-2 text-sm font-bold text-[#8a5a00]">{T("อายุต่ำกว่า 13 ปี ให้ผู้ใหญ่ช่วยดูแลนะ", "Under 13: please learn with a grown-up nearby.")}</p>}
          <button
            type="button"
            disabled={!okAge}
            onClick={() => {
              startGuest(n, doorLang);
              location.reload();
            }}
            className="mt-4 flex min-h-14 w-full items-center justify-center rounded-2xl bg-purple px-6 text-lg font-extrabold text-white disabled:opacity-40"
          >
            {T("เริ่มเรียนเลย (ไม่ต้องสมัคร)", "Start learning (no sign-up)")}
          </button>
          <p className="mt-3 text-sm text-muted">
            {T(
              "ความก้าวหน้าเก็บไว้ในเครื่องนี้เท่านั้น ไม่ส่งไปที่ไหน และไม่มีครู AI ในโหมดนี้ ถ้าต้องการเรียนต่อได้ทุกเครื่อง อายุ 12 ปีขึ้นไปสร้างบัญชีของตัวเองได้ฟรี",
              "Your progress stays on this device only and is never sent anywhere. There is no AI teacher in this mode. To carry on from any device, anyone 12 or older can make a free account of their own.",
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-x-5">
            <Link href="/?own=1" className="inline-flex min-h-11 items-center font-bold text-purple underline">
              {T("สร้างบัญชีของฉันเอง (อายุ 12 ปีขึ้นไป)", "Make my own account (12 and up)")}
            </Link>
            <Link href="/" className="inline-flex min-h-11 items-center font-bold text-purple underline">
              {T("มีบัญชีแล้ว เข้าสู่ระบบ", "I have an account: sign in")}
            </Link>
          </div>
        </section>
      </Page>
    );
  }

  // ---- the hub ----
  const placed = rec.placement;
  const stages = LADDER.map((c) => {
    const r = index?.courses[c.id];
    return { c, ready: !!r, topics: r?.topics ?? 0, done: topicsDone(rec, c.id) };
  });
  const next = stages.find((s) => s.ready && s.done < s.topics);
  const allDone = stages.filter((s) => s.ready).length > 0 && !next;

  return (
    <Page back={guest ? "/english" : getMode() === "demo" || window.location.search.includes("from=journey") ? "/journey" : "/home"} backLabel={T("กลับ", "Back")} kicker={`${profile.avatarEmoji} ${profile.name} · ${wren.emoji} Teacher Wren`} title={T("ภาษาอังกฤษตั้งแต่ศูนย์ · Sky Bus English", "English from zero · Sky Bus English")}>
      <section className="rounded-3xl bg-white p-5 shadow-sm">
        <p className="font-extrabold text-navy">{T("เริ่มตรงไหนดี?", "Where do I start?")}</p>
        <p className="mt-1 text-sm text-muted">
          {placed
            ? T("ทำแบบวัดระดับแล้ว ทำซ้ำได้ทุกเมื่อ ผลที่ต่ำกว่าความก้าวหน้าจริงไม่เปลี่ยนอะไร", "You did the level check. Do it again any time. A lower result never changes your progress.")
            : T("แบบวัดระดับสั้น ๆ ประมาณ 10 นาที ไม่มีเวลาจับ ไม่มีคะแนนให้เก็บ ข้ามข้อที่ยังไม่เคยเรียนได้", "A short level check, about 10 minutes. No timer, no points to chase, and you can skip what you have not learned yet.")}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/school/english-placement" className="inline-flex min-h-14 items-center rounded-2xl bg-purple px-6 text-lg font-extrabold text-white">
            {placed ? T("ตรวจระดับอีกครั้ง", "Check my level again") : T("ตรวจระดับของฉัน", "Check my level")}
          </Link>
          {next && (
            <Link href={playHref(next.c.id) + "#"} className="inline-flex min-h-14 items-center rounded-2xl bg-white px-6 text-lg font-extrabold text-navy shadow-sm ring-2 ring-[#e2e5ee]">
              {next.done > 0 || placed ? T("เรียนต่อ", "Continue") : T("เริ่มจากคำแรก", "Start at the first word")}
            </Link>
          )}
        </div>
      </section>

      <div className="mt-4 grid gap-3">
        {stages.map(({ c, ready: ok, topics, done }, i) => {
          const finished = ok && done >= topics;
          return (
            <div key={c.id} className="rounded-3xl bg-white p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#eef0fb] text-xl font-extrabold text-navy" aria-hidden>
                  {LADDER_STAGES[i].stage.replace("Pre-", "P")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-navy">{courseTitle(c, lang)}</p>
                  <p className="text-xs text-muted">{T(`${LADDER_STAGES[i].levels} ด่าน · ${STAGE_TH[c.id]}`, `${LADDER_STAGES[i].levels} levels · ${STAGE_NAME[c.id]}`)}</p>
                  {ok ? (
                    <>
                      <div className="mb-1 mt-2 flex justify-between text-xs font-bold text-muted">
                        <span>{done}/{topics} {T("ด่าน", "levels")}</span>
                        {finished && <span className="text-[#2f9e5b]">🎫 {T(`ฉันเรียน ${LADDER_STAGES[i].stage} ใน Botopia จบแล้ว`, `I finished ${LADDER_STAGES[i].stage} in Botopia`)}</span>}
                      </div>
                      <Bar value={done / Math.max(1, topics)} color={TEACHERS.english.color} />
                      <Link href={`/school/${c.id}`} className="mt-3 inline-flex min-h-11 items-center rounded-full bg-soft px-4 font-bold text-navy">
                        {T("เปิดแผนที่", "Open the map")}
                      </Link>
                    </>
                  ) : (
                    <p className="mt-2 text-sm font-bold text-[#b7791f]">{T("คุณครูกำลังเขียนบทเรียนชุดนี้อยู่", "Teacher Wren is still writing these lessons")}</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {allDone && <p className="mt-3 rounded-2xl bg-[#e6f7ec] p-3 text-center font-bold text-[#1f7a43]">{T("เรียนครบทุกด่านที่เขียนไว้แล้ว เก่งมาก! ด่านใหม่กำลังมา", "You finished every level written so far. Well done! More are coming.")}</p>}

      <section className="mt-4 rounded-3xl bg-white p-5 text-sm text-navy shadow-sm">
        <p className="font-extrabold">{T("ควรรู้", "Good to know")}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>{T("บทเรียนเทียบกับระดับ CEFR (Pre-A1 ถึง B2) เป็นเครื่องมือฝึกเท่านั้น ไม่ใช่ใบรับรองอย่างเป็นทางการ", "The levels follow CEFR descriptors (Pre-A1 to B2). They are practice, not an official certificate.")}</li>
          <li>{T("แอปช่วยเรื่องฟังและอ่านได้ดี แต่การพูดกับคนจริง ๆ ยังสำคัญมาก", "The app is good for listening and reading, but speaking with real people still matters a lot.")}</li>
          <li>{T("เสียงอ่านเป็นสำเนียงอเมริกัน เสียงเครื่องอาจออกเสียงบางคำผิดเล็กน้อย", "The voices speak American English. A computer voice may mispronounce a word now and then.")}</li>
        </ul>
        <label className="mt-3 flex min-h-11 items-center gap-3 font-bold">
          <input type="checkbox" checked={mic} onChange={(e) => { setMicDevice(e.target.checked); setMic(e.target.checked); }} className="h-6 w-6" />
          {T("ปุ่ม “พูดตาม” (ใช้ไมโครโฟน Chrome ส่งเสียงให้ผู้พัฒนาเบราว์เซอร์ Botopia ไม่เก็บเสียง)", "“Say it” microphone button (Chrome sends audio to its maker; Botopia never stores audio)")}
        </label>
      </section>

      {guest && (
        <section className="mt-4 rounded-3xl bg-[#fff6dd] p-5 text-sm text-[#6b4f00] shadow-sm">
          <p className="font-extrabold">🔒 {T("โหมดผู้เรียนอิสระ (ไม่ต้องสมัคร)", "Guest mode (no sign-up)")}</p>
          <p className="mt-1">
            {T(
              "ความก้าวหน้าเก็บในเบราว์เซอร์นี้เท่านั้น ล้างข้อมูลเบราว์เซอร์แล้วจะหาย และไม่มีครู AI ในโหมดนี้",
              "Your progress lives only in this browser. Clearing the browser data erases it. There is no AI teacher in this mode.",
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const p = loadProfiles()[0];
                if (p) saveProfile({ ...p, language: p.language === "th" ? "en" : "th" });
                reload();
              }}
              className="min-h-11 rounded-full bg-white px-4 font-bold text-navy shadow-sm"
            >
              {lang === "th" ? "Switch to English" : "เปลี่ยนเป็นภาษาไทย"}
            </button>
            {profile.age >= 12 && (
              <button
                type="button"
                onClick={() => {
                  leaveGuest();
                  location.href = "/?own=1";
                }}
                className="min-h-11 rounded-full bg-purple px-4 font-extrabold text-white shadow-sm"
              >
                {T("สร้างบัญชีของฉัน เก็บความก้าวหน้าไว้", "Make my own account and keep my progress")}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                leaveGuest();
                location.href = "/";
              }}
              className="min-h-11 rounded-full bg-white px-4 font-bold text-navy shadow-sm"
            >
              {T("สมัคร / เข้าสู่ระบบบัญชีครอบครัว", "Create or sign in to a family account")}
            </button>
            {!confirmDelete ? (
              <button type="button" onClick={() => setConfirmDelete(true)} className="min-h-11 rounded-full bg-white px-4 font-bold text-[#a33] shadow-sm">
                {T("ลบข้อมูลของฉันในเครื่องนี้", "Delete my data on this device")}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  clearGuestData();
                  location.href = "/english";
                }}
                className="min-h-11 rounded-full bg-[#a33] px-4 font-extrabold text-white"
              >
                {T("แน่ใจนะ? ลบเลย (กู้คืนไม่ได้)", "Sure? Delete now (cannot be undone)")}
              </button>
            )}
          </div>
        </section>
      )}
    </Page>
  );
}
