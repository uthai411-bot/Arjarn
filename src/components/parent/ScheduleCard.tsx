"use client";

// Family Schedule settings for one child (parent area, demo parent page, and "My settings" for a
// self-managed child): switch on, quick presets, the play/learn block list for weekdays and weekends,
// daily maximum, bedtime, which subjects count, and (parents only) today's controls: +15 min, pause,
// "real homework done". Real mode: saved into the child's profile and sent to the cloud right away;
// the child's devices pick it up at their next sync (within about a minute).

import { useEffect, useState } from "react";
import type { Language, Profile } from "@/types";
import {
  MAX_BLOCKS,
  PRESETS,
  clock,
  presetForAge,
  presetRules,
  type Block,
  type DayPlan,
  type PresetId,
  type ScheduleRules,
} from "@/lib/schedule/core";
import { changeControl, childStatus, controlOf, rulesOf, saveRules } from "@/lib/schedule/engine";
import { FAMILY_ORDER } from "@/lib/school/catalog";
import type { Family } from "@/lib/school/types";
import { getMode } from "@/lib/mode";
import { loadProfiles } from "@/lib/storage";

const tx = (lang: Language, th: string, en: string) => (lang === "th" ? th : en);

// typed by Family: a new subject without a name here fails the type check instead of crashing the page
const SUBJECTS: Record<Family, { th: string; en: string }> = {
  math: { th: "คณิตศาสตร์", en: "Maths" },
  english: { th: "ภาษาอังกฤษ", en: "English" },
  science: { th: "วิทยาศาสตร์", en: "Science" },
  computing: { th: "คอมพิวเตอร์", en: "Computing" },
  thai: { th: "ภาษาไทย", en: "Thai" },
  social: { th: "สังคมศึกษา", en: "Social studies" },
  ai: { th: "ปัญญาประดิษฐ์ (AI)", en: "AI" },
};

const btn = "min-h-11 rounded-xl px-3 py-2 text-sm font-bold";
const soft = `${btn} bg-soft text-navy`;

export default function ScheduleCard({ profile, language: lang, onChange, self = false }: { profile: Profile; language: Language; onChange?: (p: Profile) => void; self?: boolean }) {
  const [rules, setRules] = useState<ScheduleRules>(() => rulesOf(profile) ?? presetRules(presetForAge(profile.age), false));
  const [day, setDay] = useState<"weekday" | "weekend">("weekday");
  const [saved, setSaved] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  const edit = (f: (r: ScheduleRules) => void) => {
    const r = JSON.parse(JSON.stringify(rules)) as ScheduleRules;
    f(r);
    delete r.preset;
    setRules(r);
    setDirty(true);
    setSaved(null);
  };
  const plan = rules[day];
  const editPlan = (f: (p: DayPlan) => void) => edit((r) => f(r[day]));
  const editBlock = (i: number, f: (b: Block) => void) => editPlan((p) => f(p.blocks[i]));
  const move = (i: number, d: number) =>
    editPlan((p) => {
      const j = i + d;
      if (j < 0 || j >= p.blocks.length) return;
      [p.blocks[i], p.blocks[j]] = [p.blocks[j], p.blocks[i]];
    });

  const save = (next = rules) => {
    saveRules(profile.id, next);
    onChange?.({ ...profile, schedule: next });
    setDirty(false);
    setSaved(
      getMode() === "real"
        ? tx(lang, `บันทึกแล้ว ✅ จะถึงเครื่องของ ${profile.name} ภายในประมาณ 1 นาที`, `Saved ✅ It reaches ${profile.name}'s devices within about a minute.`)
        : tx(lang, "บันทึกแล้ว ✅", "Saved ✅"),
    );
  };

  const applyPreset = (id: PresetId) => {
    const r = presetRules(id, true);
    r.subjects = rules.subjects;
    r.botopia = rules.botopia;
    setRules(r);
    setDirty(true);
    setSaved(null);
  };

  return (
    <div className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-sm" data-testid="schedule-card-parent">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-extrabold text-navy">
            🎮📚 {tx(lang, "ตารางเล่น-เรียน", "Family Schedule")} — {profile.avatarEmoji} {profile.name}
          </h3>
          <p className="text-xs text-muted">
            {tx(lang, "สลับเวลาเล่นกับเรียน เช่น เล่น 30 นาที → ทำบทเรียน 2 ด่าน → เล่น 20 นาที", "Take turns between play and learning, e.g. play 30 min → 2 School levels → play 20 min.")}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={rules.enabled}
          aria-label={tx(lang, "เปิดตารางเล่น-เรียน", "Turn on the Family Schedule")}
          onClick={() => edit((r) => void (r.enabled = !r.enabled))}
          className={`relative h-8 w-14 shrink-0 rounded-full transition ${rules.enabled ? "bg-purple" : "bg-gray-300"}`}
        >
          <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${rules.enabled ? "left-7" : "left-1"}`} />
        </button>
      </div>

      {!self && rules.enabled && <p className="text-sm text-muted">{tx(lang, "ปุ่มเพิ่มเวลา หยุดชั่วคราว และการบ้านเสร็จ อยู่ในแท็บภาพรวม", "The buttons for more time, pause and homework done are in the Overview tab.")}</p>}

            <div>
        <p className="mb-2 text-sm font-bold text-navy">{tx(lang, "ตั้งค่าเร็ว", "Quick setup")}</p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(PRESETS) as PresetId[]).map((id) => (
            <button key={id} type="button" onClick={() => applyPreset(id)} className={`${btn} ${rules.preset === id ? "bg-purple text-white" : "bg-soft text-navy"}`}>
              {tx(lang, PRESETS[id].th, PRESETS[id].en)}
            </button>
          ))}
        </div>
      </div>

      <div role="tablist" className="flex gap-2 rounded-2xl bg-soft p-1">
        {(["weekday", "weekend"] as const).map((d) => (
          <button key={d} role="tab" type="button" aria-selected={day === d} onClick={() => setDay(d)} className={`min-h-11 flex-1 rounded-xl text-sm font-bold ${day === d ? "bg-white text-navy shadow-sm" : "text-muted"}`}>
            {d === "weekday" ? tx(lang, "จันทร์–ศุกร์", "Weekdays") : tx(lang, "เสาร์–อาทิตย์", "Weekends")}
          </button>
        ))}
      </div>

      <ol className="flex flex-col gap-2">
        {plan.blocks.map((b, i) => (
          <li key={i} className="flex flex-wrap items-center gap-2 rounded-2xl bg-soft p-3">
            <span className="w-6 text-center text-sm font-bold text-muted">{i + 1}</span>
            <select
              aria-label={tx(lang, "ประเภท", "Kind")}
              value={b.kind}
              onChange={(e) =>
                editBlock(i, (x) => {
                  x.kind = e.target.value as Block["kind"];
                  if (x.kind === "learn") {
                    x.by = "levels";
                    x.n = 2;
                  } else {
                    delete x.by;
                    x.n = 20;
                  }
                })
              }
              className="min-h-11 rounded-xl bg-white px-2 text-sm font-bold text-navy"
            >
              <option value="play">🎮 {tx(lang, "เล่น", "Play")}</option>
              <option value="learn">📚 {tx(lang, "เรียน", "Learn")}</option>
            </select>
            <Stepper
              value={b.n}
              min={1}
              max={b.kind === "learn" && b.by !== "minutes" ? 10 : b.kind === "learn" ? 120 : 240}
              step={b.kind === "learn" && b.by !== "minutes" ? 1 : 5}
              onChange={(n) => editBlock(i, (x) => void (x.n = n))}
              label={tx(lang, "จำนวน", "Amount")}
            />
            {b.kind === "learn" ? (
              <select
                aria-label={tx(lang, "นับเป็น", "Count by")}
                value={b.by ?? "levels"}
                onChange={(e) => editBlock(i, (x) => {
                  x.by = e.target.value as "levels" | "minutes";
                  x.n = x.by === "levels" ? 2 : 15;
                })}
                className="min-h-11 rounded-xl bg-white px-2 text-sm font-bold text-navy"
              >
                <option value="levels">{tx(lang, "ด่าน (บทเรียน)", "levels")}</option>
                <option value="minutes">{tx(lang, "นาที", "minutes")}</option>
              </select>
            ) : (
              <span className="text-sm font-bold text-navy">{tx(lang, "นาที", "minutes")}</span>
            )}
            <span className="ml-auto flex gap-1">
              <button type="button" className={soft} aria-label={tx(lang, "เลื่อนขึ้น", "Move up")} disabled={i === 0} onClick={() => move(i, -1)}>
                ↑
              </button>
              <button type="button" className={soft} aria-label={tx(lang, "เลื่อนลง", "Move down")} disabled={i === plan.blocks.length - 1} onClick={() => move(i, 1)}>
                ↓
              </button>
              <button type="button" className={`${btn} bg-[#fff0f0] text-[#c0262a]`} aria-label={tx(lang, "ลบ", "Remove")} onClick={() => editPlan((p) => void p.blocks.splice(i, 1))}>
                🗑️
              </button>
            </span>
          </li>
        ))}
        <li className="text-center text-sm font-bold text-muted">🌙 {tx(lang, "จบวัน", "End of the day")}</li>
      </ol>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={soft} disabled={plan.blocks.length >= MAX_BLOCKS} onClick={() => editPlan((p) => void p.blocks.push({ kind: "play", n: 20 }))}>
          ➕ 🎮 {tx(lang, "เพิ่มเวลาเล่น", "Add play")}
        </button>
        <button type="button" className={soft} disabled={plan.blocks.length >= MAX_BLOCKS} onClick={() => editPlan((p) => void p.blocks.push({ kind: "learn", n: 2, by: "levels" }))}>
          ➕ 📚 {tx(lang, "เพิ่มเวลาเรียน", "Add learning")}
        </button>
        <button type="button" className={soft} onClick={() => edit((r) => void (r[day === "weekday" ? "weekend" : "weekday"] = JSON.parse(JSON.stringify(r[day]))))}>
          📋 {day === "weekday" ? tx(lang, "ใช้แบบนี้กับเสาร์–อาทิตย์ด้วย", "Copy to weekends") : tx(lang, "ใช้แบบนี้กับวันธรรมดาด้วย", "Copy to weekdays")}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 rounded-2xl bg-soft p-3">
          <span className="text-sm font-bold text-navy">{tx(lang, "รวมสูงสุดต่อวัน (นาที, 0 = ไม่จำกัด)", "Daily maximum (minutes, 0 = none)")}</span>
          <Stepper value={plan.max} min={0} max={600} step={15} onChange={(n) => editPlan((p) => void (p.max = n))} label={tx(lang, "นาทีต่อวัน", "Minutes per day")} />
        </label>
        <label className="flex flex-col gap-1 rounded-2xl bg-soft p-3">
          <span className="text-sm font-bold text-navy">{tx(lang, "เวลานอน (ว่าง = ไม่มี)", "Bedtime (empty = none)")}</span>
          <input type="time" value={plan.bedtime} onChange={(e) => editPlan((p) => void (p.bedtime = e.target.value))} className="min-h-11 rounded-xl bg-white px-3 text-base font-bold text-navy" />
        </label>
      </div>

      <div className="rounded-2xl bg-soft p-3">
        <p className="mb-2 text-sm font-bold text-navy">{tx(lang, "วิชาที่นับเป็นเวลาเรียน (ไม่เลือก = ทุกวิชา)", "Subjects that count for learning (none ticked = all)")}</p>
        <div className="flex flex-wrap gap-2">
          {FAMILY_ORDER.map((f) => {
            const on = rules.subjects.includes(f);
            return (
              <button
                key={f}
                type="button"
                aria-pressed={on}
                onClick={() => edit((r) => void (r.subjects = on ? r.subjects.filter((x) => x !== f) : [...r.subjects, f]))}
                className={`${btn} ${on ? "bg-purple text-white" : "bg-white text-navy"}`}
              >
                {tx(lang, SUBJECTS[f].th, SUBJECTS[f].en)}
              </button>
            );
          })}
        </div>
        <label className="mt-3 flex min-h-11 items-center gap-3 text-sm font-bold text-navy">
          <input type="checkbox" className="h-5 w-5" checked={rules.botopia} onChange={(e) => edit((r) => void (r.botopia = e.target.checked))} />
          {tx(lang, "ด่านเขียนโค้ดใน Botopia นับเป็นเวลาเรียนด้วย", "Botopia coding levels count as learning")}
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => save()} disabled={!dirty} className="min-h-12 rounded-2xl bg-purple px-6 font-extrabold text-white disabled:opacity-50">
          {tx(lang, "บันทึก", "Save")}
        </button>
        {saved && <span role="status" className="text-sm font-bold text-[#23703a]">{saved}</span>}
      </div>
      <p className="text-xs text-muted">
        {tx(
          lang,
          "นับเวลาเฉพาะตอนที่หน้าจอเปิดและเด็กกำลังใช้งาน เกมไม่ตัดกลางด่าน (ให้เล่นจบได้อีกไม่เกิน 3 นาที) ทำบทเรียนครบได้โบนัส Bits เล็กน้อย ไม่ใช่การลงโทษ",
          "Time only counts while the screen is on and the child is active. A level is never cut in the middle (up to 3 extra minutes to finish). Learning blocks give a small Bits bonus, never a punishment.",
        )}
      </p>
    </div>
  );
}

function Stepper({ value, min, max, step, onChange, label }: { value: number; min: number; max: number; step: number; onChange: (n: number) => void; label: string }) {
  const set = (n: number) => onChange(Math.min(max, Math.max(min, n)));
  return (
    <span className="flex items-center gap-1">
      <button type="button" className={soft} aria-label={`− ${label}`} onClick={() => set(value - step)}>
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        aria-label={label}
        value={value}
        min={min}
        max={max}
        onChange={(e) => set(Number(e.target.value) || 0)}
        className="min-h-11 w-16 rounded-xl bg-white px-2 text-center text-base font-bold text-navy"
      />
      <button type="button" className={soft} aria-label={`+ ${label}`} onClick={() => set(value + step)}>
        +
      </button>
    </span>
  );
}

/** Today: what the child is doing, and the parent's buttons (+15 min, pause, homework done). */
export function Today({ profile, lang, onChange }: { profile: Profile; lang: Language; onChange?: (p: Profile) => void }) {
  const [, setTick] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 15_000);
    return () => window.clearInterval(id);
  }, []);
  const rules = rulesOf(profile);
  if (!rules?.enabled) return null;
  const { st, day } = childStatus(profile);
  const control = controlOf(profile);
  const paused = !!control?.paused;
  const real = getMode() === "real";
  const sent = (th: string, en: string) =>
    setMsg(real ? tx(lang, `${th} จะมีผลบนเครื่องของ ${profile.name} ภายในประมาณ 1 นาที`, `${en} It takes effect on ${profile.name}'s devices within about a minute.`) : tx(lang, th, en));
  const act = (f: Parameters<typeof changeControl>[1], th: string, en: string) => {
    changeControl(profile.id, f);
    const p = loadProfiles().find((x) => x.id === profile.id);
    if (p) onChange?.(p);
    sent(th, en);
  };
  const what: Record<string, [string, string]> = {
    play: [`กำลังเล่น เหลือ ${clock(st.left)}`, `Playing, ${clock(st.left)} left`],
    bonus: [`เวลาพิเศษ เหลือ ${clock(st.left)}`, `Bonus time, ${clock(st.left)} left`],
    learn: [`ช่วงเรียน ${st.learn?.got ?? 0}/${st.learn?.need ?? 0}`, `Learning ${st.learn?.got ?? 0}/${st.learn?.need ?? 0}`],
    done: ["ทำครบตารางวันนี้แล้ว", "Today's plan is done"],
    bedtime: ["ถึงเวลานอน", "Bedtime"],
    max: ["ครบเวลาสูงสุดของวันนี้", "Daily maximum reached"],
    paused: ["หยุดชั่วคราวอยู่", "Paused"],
  };
  const [th, en] = what[st.kind] ?? ["", ""];
  return (
    <div className="flex flex-col gap-2 rounded-3xl bg-[#f3f0ff] p-4" data-testid="schedule-today">
      <p className="text-sm font-bold text-navy">
        {tx(lang, "วันนี้", "Today")}: {tx(lang, th, en)} · {tx(lang, `ใช้ไป ${Math.round(day.total / 60)} นาที`, `${Math.round(day.total / 60)} min used`)}
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${btn} bg-white text-navy`} onClick={() => act((c) => void (c.extra += 15), "ให้เวลาเพิ่ม 15 นาทีแล้ว", "Added 15 minutes.")}>
          ⏱️ +15 {tx(lang, "นาที", "min")}
        </button>
        <button
          type="button"
          className={`${btn} ${paused ? "bg-purple text-white" : "bg-white text-navy"}`}
          onClick={() => act((c) => void (c.paused = !paused), paused ? "เล่นต่อได้แล้ว" : "หยุดชั่วคราวแล้ว", paused ? "Resumed." : "Paused.")}
        >
          {paused ? `▶️ ${tx(lang, "เล่นต่อ", "Resume")}` : `⏸️ ${tx(lang, "หยุดตอนนี้", "Pause now")}`}
        </button>
        <button type="button" className={`${btn} bg-white text-navy`} onClick={() => act((c) => void (c.homework += 1), "บันทึกว่าทำการบ้านแล้ว ปลดล็อกเวลาเล่น 1 ช่วง", "Homework ticked: one play block unlocked.")}>
          ✅ {tx(lang, "ทำการบ้านจริงเสร็จแล้ว", "Real homework done")}
        </button>
      </div>
      {msg && <p role="status" className="text-xs font-bold text-[#23703a]">{msg}</p>}
    </div>
  );
}
