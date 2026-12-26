"use client";

// Botopia for parents: play time over the last 7 days, progress per grade (with the start grade and an
// optional grade limit the parent can set), skills, levels the child built, and
// conversation starters taken from what the child actually did. Starters are fixed templates
// (no AI call). The weekly note is an invitation to talk, never an alarm: play time alone says
// nothing about why a child plays more.

import { useEffect, useState } from "react";
import { type BotopiaSave, type Motivation, arenaStars, dayKey, gradeProgress, motivationOf, peekSave, planOf, setGradePlan, setMotivation, totalStars } from "@/lib/botopia/save";
import { type SkillId, growth, skillScores } from "@/lib/botopia/skills";
import { ALL_LEVELS, gradeName } from "@/lib/botopia/world";
import type { BotLevel } from "@/lib/botopia/levels";
import { useFullLevels } from "@/components/botopia/useFullLevels";
import { GRADES, type GradeId } from "@/lib/botopia/curriculum";
import { gradeIdx } from "@/lib/botopia/progress";

const SKILL_TH: Record<SkillId, string> = {
  sequence: "เรียงคำสั่งเป็นลำดับ",
  loops: "การวนซ้ำ (Loop)",
  conditions: "เงื่อนไข If / else",
  functions: "ฟังก์ชัน",
  debugging: "หาและแก้บั๊ก",
  efficiency: "เขียนโค้ดให้สั้น",
  ai: "สอน AI ด้วยข้อมูล",
  variables: "ตัวแปรและลิสต์ (Python)",
  logic: "ตรรกะ and / or / elif",
  ml: "การเรียนรู้ของเครื่อง (Machine learning)",
  algorithms: "อัลกอริทึม: ค้นหา เรียงลำดับ เรียกซ้ำ เส้นทางสั้นสุด",
  structures: "โครงสร้างข้อมูล: ข้อความ ดิกชันนารี กริด กราฟ",
  aieng: "วิศวกรรม AI: สร้าง ฝึก และทดสอบโมเดล",
  reasoning: "ตรรกศาสตร์ เซต และการพิสูจน์",
  oop: "การเขียนโปรแกรมเชิงวัตถุ (คลาสและออบเจกต์)",
  dsa: "โครงสร้างข้อมูล: สแตก คิว แฮช ต้นไม้ ฮีป",
  complexity: "ความซับซ้อนของอัลกอริทึม (Big-O) และอัลกอริทึมที่เร็วขึ้น",
  graphs: "กราฟและการหาเส้นทาง",
  systems: "ระบบคอมพิวเตอร์: ชิป ระบบปฏิบัติการ เครือข่าย",
  databases: "ฐานข้อมูลและการสืบค้น",
  security: "ความปลอดภัย: แฮช การเข้ารหัส กุญแจ",
  compilers: "ภาษาโปรแกรมและคอมไพเลอร์",
  mleng: "วิศวกรรมการเรียนรู้ของเครื่อง (ML)",
  softeng: "วิศวกรรมซอฟต์แวร์: ทดสอบ ดีบัก ออกแบบ",
  reading: "อ่านโค้ด ทำนายผล และทดสอบโปรแกรม",
  bits: "เลขฐานสองและการแทนข้อมูลด้วย 0 กับ 1",
  networks: "เครือข่ายและอินเทอร์เน็ต",
  safety: "ความปลอดภัยออนไลน์: รหัสผ่าน ความเป็นส่วนตัว",
  computers: "การทำงานของคอมพิวเตอร์",
  data: "ข้อมูล: เก็บ จัดกลุ่ม และตั้งคำถามกับข้อมูล",
  maths: "คณิตศาสตร์สำหรับการเขียนโปรแกรม",
  design: "การออกแบบและทำโปรเจกต์ร่วมกับผู้อื่น",
  society: "เทคโนโลยี AI กับสังคมและจริยธรรม",
};

/** Thai grade names for the parent: ป.1-ม.6, then university years. */
const gradeTh = (g: string) => {
  const n = Number(g.slice(1));
  if (g.startsWith("Y")) return `มหาวิทยาลัยปี ${n}`;
  return n <= 6 ? `ป.${n}` : `ม.${n - 6}`;
};

/** The level the child played last (its number), for the "latest level taught" starter. */
function lastPlayed(s: BotopiaSave): number | null {
  const recentDay = Object.keys(s.log ?? {})
    .sort()
    .reverse()
    .find((d) => s.log[d].levels.length);
  return recentDay ? s.log[recentDay].levels[s.log[recentDay].levels.length - 1] : null;
}

function starters(s: BotopiaSave, th: boolean, lastLevel: BotLevel | null): string[] {
  const out: string[] = [];
  if (lastLevel)
    out.push(
      th
        ? `ด่านล่าสุดสอนว่า "${lastLevel.learn}" ลองให้ลูกอธิบายประโยคนี้เป็นภาษาไทยพร้อมยกตัวอย่าง`
        : `The latest level taught: "${lastLevel.learn}" Ask your child to explain it with an example.`,
    );
  const made = s.made?.[s.made.length - 1];
  const game = s.games?.[s.games.length - 1];
  if (game)
    out.push(
      th
        ? `ขอเล่นเกม "${game.name}" ที่ลูกสร้างจากด่านของตัวเอง แล้วถามว่าตั้งกติกาแต่ละด่านไว้อย่างไร`
        : `Ask to play "${game.name}", the game your child made from their levels, and ask about the rules they chose.`,
    );
  else if (made)
    out.push(
      th
        ? `ขอเล่นด่าน "${made.name}" ที่ลูกสร้างเอง แล้วให้ลูกเป็นคนสอนวิธีผ่านด่าน`
        : `Ask to play "${made.name}", the level your child built, and let them coach you.`,
    );
  else if (Object.values(s.arena ?? {}).some((a) => a.done))
    out.push(
      th ? "ถามว่าใน Arena ลูกเลือก Power Chip ตัวไหน และทำไมตัวที่ดูเก่งที่สุดถึงไม่ได้เหมาะเสมอไป" : "Ask which Power Chip they picked in an Arena, and why the strongest-looking chip is not always best.",
    );
  const best = skillScores(s.levels)
    .filter((k) => k.pct > 0 && !k.skill.soon && k.skill.id !== "efficiency")
    .sort((a, b) => b.pct - a.pct)[0];
  if (best)
    out.push(
      th
        ? `ทักษะที่ลูกทำได้ดีที่สุดตอนนี้คือ ${SKILL_TH[best.skill.id]} ถามว่าใช้ทำอะไร และให้โชว์ด่านที่ภูมิใจที่สุด`
        : `Their strongest skill is ${best.skill.name}. Ask what it is for, and to show the level they are proudest of.`,
    );
  const g = growth(s.levels).pop();
  if (g)
    out.push(
      th
        ? `ลูกลดจำนวนบล็อกในด่าน "${g.level.title}" จาก ${g.first} เหลือ ${g.now} ชมที่ความพยายามคิดหาทางที่สั้นกว่า`
        : `They cut "${g.level.title}" from ${g.first} to ${g.now} blocks. Praise the effort of finding a shorter way.`,
    );
  out.push(th ? "ถามว่าตอนติดด่านยาก ๆ ลูกทำอย่างไรให้ผ่านไปได้" : "Ask what they did the last time a level felt too hard.");
  return out.slice(0, 3);
}

export default function BotopiaParentCard({ part, profileId, name, language }: { part: "report" | "settings"; profileId: string; name: string; language: "th" | "en" }) {
  const [save, setSave] = useState<BotopiaSave | null>(null);
  useEffect(() => {
    // localStorage only exists in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSave(peekSave(profileId));
  }, [profileId]);
  const lastN = save ? lastPlayed(save) : null;
  const lastLevel = useFullLevels(lastN ? [lastN] : [])[0] ?? null;
  const th = language === "th";
  if (!save)
    return part === "settings" ? (
      <p className="text-sm text-muted">{th ? `ตั้งค่าได้หลัง ${name} เปิดเกม Botopia ครั้งแรก ระหว่างนี้ระบบจะชวนพักทุก 20 นาที` : `You can change these after ${name} opens the Botopia game for the first time. Until then a break is suggested every 20 minutes.`}</p>
    ) : null;

  const days = Array.from({ length: 7 }, (_, i) => dayKey(6 - i));
  const mins = (d: string) => Math.round((save.log?.[d]?.ms ?? 0) / 60000);
  const week = days.reduce((t, d) => t + mins(d), 0);
  const lastWeek = Array.from({ length: 7 }, (_, i) => dayKey(13 - i)).reduce((t, d) => t + mins(d), 0);
  const top = Math.max(20, ...days.map(mins));
  const more = lastWeek > 0 && week > lastWeek * 1.5 && week >= 60;
  const done = ALL_LEVELS.filter((l) => save.levels[l.n]?.done).length;
  const plan = planOf(save);
  const setPlan = (start: GradeId, max: GradeId | null) => {
    const s = setGradePlan(profileId, start, max);
    if (s) setSave(s);
  };
  const mot = motivationOf(save);
  const setMot = (m: Motivation) => {
    const s = setMotivation(profileId, m);
    if (s) setSave(s);
  };
  const gName = (g: string) => (th ? `${gradeTh(g)} (${g})` : gradeName(g));
  const arenas = Object.values(save.arena ?? {}).filter((a) => a.done).length;
  const weekday = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(th ? "th-TH" : "en-GB", { weekday: "short" });

  if (part === "settings")
    return (
      <div className="rounded-3xl bg-white p-5 shadow-sm">
      <div className="mt-3 grid gap-3 rounded-2xl bg-soft p-3 sm:grid-cols-2">
        <label className="text-sm font-bold text-navy">
          {th ? "ชั้นเริ่มต้น" : "Start grade"}
          <select
            value={plan.startGrade}
            onChange={(e) => {
              const start = e.target.value as GradeId;
              setPlan(start, plan.maxGrade && gradeIdx(plan.maxGrade) < gradeIdx(start) ? start : plan.maxGrade);
            }}
            className="mt-1 block min-h-11 w-full rounded-xl border border-black/10 bg-white px-2 text-sm"
          >
            {GRADES.map((g) => (
              <option key={g.id} value={g.id}>
                {gName(g.id)} · {th ? "อายุ" : "age"} {g.age}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs font-normal text-muted">
            {th
              ? "เกาะของชั้นก่อนหน้าจะเป็นทางเลือกเสริม (Side trail) เล่นทบทวนได้ ไม่บังคับ ความคืบหน้าเดิมไม่หาย"
              : "Islands of earlier grades become optional Side trails for review. No progress is ever lost."}
          </span>
        </label>
        <label className="text-sm font-bold text-navy">
          {th ? "จำกัดชั้นสูงสุด (ไม่บังคับ)" : "Grade limit (optional)"}
          <select
            value={plan.maxGrade ?? ""}
            onChange={(e) => setPlan(plan.startGrade, (e.target.value || null) as GradeId | null)}
            className="mt-1 block min-h-11 w-full rounded-xl border border-black/10 bg-white px-2 text-sm"
          >
            <option value="">{th ? "ไม่จำกัด" : "No limit"}</option>
            {GRADES.filter((g) => gradeIdx(g.id) >= gradeIdx(plan.startGrade)).map((g) => (
              <option key={g.id} value={g.id}>
                {th ? `ถึง ${gName(g.id)}` : `Up to ${gName(g.id)}`}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs font-normal text-muted">
            {th
              ? "เกาะใหม่ที่สูงกว่าชั้นนี้จะยังไม่เปิด (เกาะที่เล่นไปแล้วยังเล่นได้ตามเดิม)"
              : "New islands above this grade stay closed (islands already started stay open)."}
          </span>
        </label>
      </div>

      <div className="mt-3 rounded-2xl bg-soft p-3">
        <p className="text-sm font-bold text-navy">{th ? "รางวัลและเวลาเล่น" : "Rewards and play time"}</p>
        <label className="mt-2 flex min-h-11 items-start gap-3 text-sm font-bold text-navy">
          <input
            type="checkbox"
            checked={mot.hooks}
            onChange={(e) => setMot({ ...mot, hooks: e.target.checked })}
            className="mt-0.5 h-6 w-6 shrink-0"
          />
          <span>
            {th ? "รางวัลเต็มรูปแบบ (หีบสมบัติรายวัน, เล่นติดกันหลายวัน, รางวัลมินิเกมใหญ่ขึ้น)" : "Stronger rewards (daily chest, days-in-a-row chain, bigger mini-game rewards)"}
            <span className="mt-1 block text-xs font-normal text-muted">
              {th
                ? "ไม่บังคับ ปิดไว้เป็นค่าเริ่มต้น เมื่อเปิด ลูกจะได้เปิดหีบสมบัติวันละครั้ง (Bits และบางครั้งมีสติกเกอร์) นับวันที่เล่นติดกัน มีโบนัสวันที่ 3 และ 7 และมินิเกมให้ Bits มากขึ้น วันไหนไม่ได้เล่น แค่เริ่มนับใหม่เบา ๆ ไม่มีโทษ ท่านเลือกได้ตามที่เหมาะกับลูก เช่นใช้กระตุ้นให้อยากเรียน"
                : "Optional, off by default. When on, your child can open one treasure chest a day (Bits, sometimes a sticker), counts days played in a row with bonuses on days 3 and 7, and mini-games give more Bits. A missed day just starts the count again, with no penalty. You choose what suits your child, for example to motivate learning."}
            </span>
          </span>
        </label>
        <label className="mt-3 block text-sm font-bold text-navy">
          {th ? "ชวนพักหลังเรียนหรือเล่น" : "Suggest a break after"}
          <select
            value={mot.breakMin}
            onChange={(e) => setMot({ ...mot, breakMin: Number(e.target.value) })}
            className="mt-1 block min-h-11 w-full rounded-xl border border-black/10 bg-white px-2 text-sm sm:w-64"
          >
            {[20, 30, 45, 60].map((m) => (
              <option key={m} value={m}>
                {th ? `${m} นาที` : `${m} minutes`}
              </option>
            ))}
            <option value={0}>{th ? "ไม่เตือน" : "Off"}</option>
          </select>
          <span className="mt-1 block text-xs font-normal text-muted">
            {th ? "เป็นข้อความชวนพักเท่านั้น ลูกยังเรียน เล่น และถามครูต่อได้ พักเกิน 10 นาทีแล้วเริ่มนับใหม่" : "Only a friendly suggestion: your child can go on learning, playing and asking the teacher. After a 10-minute break the count starts again."}
          </span>
        </label>
      </div>

      </div>
    );

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <p className="font-extrabold text-navy">🤖 {th ? `เกมเขียนโปรแกรม Botopia ของ ${name}` : `${name} in the Botopia coding game`}</p>

      <div className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
        {[
          [th ? "ด่านที่ผ่าน" : "Levels", `${done}/${ALL_LEVELS.length}`],
          [th ? "ดาว" : "Stars", String(totalStars(save) + arenaStars(save))],
          [th ? "Arena ที่ชนะ" : "Arenas won", String(arenas)],
          [th ? "ด่าน / เกมที่สร้างเอง" : "Levels / games built", `${save.made?.length ?? 0} / ${save.games?.length ?? 0}`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-soft p-2">
            <p className="text-lg font-extrabold text-navy">{v}</p>
            <p className="text-xs text-muted">{k}</p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-sm font-bold text-navy">
        {th ? `เวลาเล่น 7 วันล่าสุด: ${week} นาที` : `Play time, last 7 days: ${week} min`}
        {lastWeek > 0 && <span className="font-normal text-muted">{th ? ` (สัปดาห์ก่อน ${lastWeek} นาที)` : ` (week before: ${lastWeek} min)`}</span>}
      </p>
      <div className="mt-2 flex h-24 items-end gap-2" role="img" aria-label={days.map((d) => `${weekday(d)} ${mins(d)}`).join(", ")}>
        {days.map((d) => (
          <div key={d} className="flex flex-1 flex-col items-center gap-1">
            <span className="text-[10px] text-muted">{mins(d) || ""}</span>
            <div className="w-full rounded-t-md bg-purple/70" style={{ height: `${(mins(d) / top) * 64}px`, minHeight: mins(d) ? 3 : 0 }} />
            <span className="text-[10px] text-muted">{weekday(d)}</span>
          </div>
        ))}
      </div>
      {more && (
        <p className="mt-2 rounded-2xl bg-soft p-3 text-sm text-navy">
          {th
            ? "💬 สัปดาห์นี้ลูกเล่นมากกว่าสัปดาห์ก่อนพอสมควร อาจเป็นเพราะสนุกกับด่านใหม่ ลองชวนคุยเบา ๆ ว่าช่วงนี้เป็นอย่างไรบ้าง ทั้งที่โรงเรียนและกับเพื่อน (เป็นข้อสังเกต ไม่ใช่สัญญาณอันตราย)"
            : "💬 Your child played quite a bit more than last week. It may just be an exciting new level. A gentle chat about how school and friends are going can help. (An observation, not a warning sign.)"}
        </p>
      )}

      <p className="mt-4 text-sm font-bold text-navy">{th ? "ชวนลูกคุย" : "Things to talk about"}</p>
      <ul className="mt-1 space-y-1.5">
        {starters(save, th, lastLevel).map((t) => (
          <li key={t} className="rounded-2xl bg-soft p-2.5 text-sm text-navy">
            💬 {t}
          </li>
        ))}
      </ul>

      <details className="mt-4">
        <summary className="min-h-11 cursor-pointer py-2.5 text-sm font-bold text-purple">{th ? "ดูความคืบหน้าแต่ละชั้น" : "Progress by grade"}</summary>
      <p className="text-xs text-muted">
        {th
          ? "ตัวเลขคือจำนวนเกาะที่ผ่านด่านบอสแล้ว เกาะที่ยังสร้างไม่เสร็จจะแสดงเป็น 'เร็ว ๆ นี้'"
          : "Islands whose boss is beaten. Islands still being built show as coming soon."}
      </p>
      <ul className="mt-1 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {gradeProgress(save).map(({ grade, ready, cleared, total }) => (
          <li key={grade.id} className={`rounded-xl p-2 text-xs ${grade.id === plan.startGrade ? "bg-purple/15 ring-2 ring-purple" : "bg-soft"}`}>
            <div className="flex justify-between font-bold text-navy">
              <span>{gName(grade.id)}</span>
              <span>
                {cleared}/{total}
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white">
              <div className="h-full rounded-full bg-purple" style={{ width: `${(cleared / total) * 100}%` }} />
            </div>
            {ready < total && <p className="mt-0.5 text-[10px] text-muted">{th ? `เร็ว ๆ นี้ ${total - ready} เกาะ` : `${total - ready} coming soon`}</p>}
          </li>
        ))}
      </ul>

      </details>
      <details className="mt-4">
        <summary className="min-h-11 cursor-pointer py-2.5 text-sm font-bold text-purple">{th ? "ดูทักษะทั้งหมด" : "All skills"}</summary>
      <ul className="mt-1 grid gap-1.5 sm:grid-cols-2">
        {skillScores(save.levels).filter((k) => !k.skill.soon).map(({ skill, pct }) => (
          <li key={skill.id} className="text-xs text-navy">
            <div className="flex justify-between">
              <span>
                {skill.icon} {th ? SKILL_TH[skill.id] : skill.name}
              </span>
              <span className="text-muted">{pct}%</span>
            </div>
            <div className="mt-0.5 h-2 overflow-hidden rounded-full bg-soft">
              <div className="h-full rounded-full" style={{ width: `${pct}%`, background: skill.color }} />
            </div>
          </li>
        ))}
      </ul>

      </details>
    </div>
  );
}
