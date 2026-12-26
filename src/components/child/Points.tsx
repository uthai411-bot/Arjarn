"use client";

// Learning points on screen: what a finished set earned, the child's level, and the family ranking.
import { useEffect, useState } from "react";
import { ACCOUNT_EVENT, api, localAccount } from "@/lib/account/client";
import { subscribeSync } from "@/lib/account/sync";
import { tx } from "@/lib/i18n";
import { getMode } from "@/lib/mode";
import { type PointReason, type Points, levelOf, pointsOf, rank, sum, weekPoints } from "@/lib/school/points";
import { lastAward, loadSchool, ymd } from "@/lib/school/progress";
import { loadProfiles } from "@/lib/storage";
import type { Language } from "@/types";

const WHY: Record<PointReason, { th: string; en: string }> = {
  answers: { th: "ตอบถูก", en: "Right answers" },
  finish: { th: "ทำจนจบ", en: "Finished it" },
  stars: { th: "ดาวดวงใหม่", en: "New stars" },
  extra: { th: "⚡ Extra: ฝึกเพิ่ม", en: "⚡ Extra: more practice" },
  review: { th: "⚡ Extra: ทบทวน", en: "⚡ Extra: review" },
  better: { th: "⚡ Extra: ดีกว่าเดิม", en: "⚡ Extra: better than before" },
  perfect: { th: "⚡ Extra: ถูกทุกข้อ", en: "⚡ Extra: all right" },
  first: { th: "⚡ Extra: ชุดแรกของวัน", en: "⚡ Extra: first set today" },
  check: { th: "ผ่านแบบทดสอบประจำชั้น", en: "Passed the grade check" },
  skip: { th: "ผ่านข้อสอบก่อนเรียน", en: "Passed the pre-test" },
  brave: { th: "กล้าลองทำข้อสอบก่อนเรียน", en: "Tried the pre-test" },
};

/** On a result page: the points of the set that was just saved. */
export function PointsEarned({ lang }: { lang: Language }) {
  const [lines] = useState(lastAward);
  if (!lines.length) return null;
  return (
    <section className="mt-4 rounded-3xl bg-[#ede9ff] p-4 text-navy">
      <p className="text-center text-2xl font-extrabold text-purple">
        💎 +{sum(lines)} {tx(lang, "แต้ม", "points")}
      </p>
      <ul className="mx-auto mt-2 max-w-xs space-y-1 text-sm font-bold">
        {lines.map((l) => (
          <li key={l.why} className="flex justify-between gap-3">
            <span>{WHY[l.why][lang]}</span>
            <span>+{l.n}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const TITLES: { from: number; icon: string; th: string; en: string }[] = [
  { from: 1, icon: "🌱", th: "นักสำรวจ", en: "Explorer" },
  { from: 3, icon: "🧭", th: "นักผจญภัย", en: "Adventurer" },
  { from: 6, icon: "🔥", th: "นักคิด", en: "Thinker" },
  { from: 10, icon: "🚀", th: "นักประดิษฐ์", en: "Inventor" },
  { from: 15, icon: "🦉", th: "ผู้รู้", en: "Scholar" },
  { from: 21, icon: "👑", th: "ปรมาจารย์", en: "Master" },
];

/** Level, title and the way to the next level. */
export function LevelBar({ points, lang }: { points: Points; lang: Language }) {
  const { level, from, to } = levelOf(points.total);
  const { icon, th, en } = [...TITLES].reverse().find((t) => level >= t.from)!;
  return (
    <div>
      <p className="flex items-baseline justify-between gap-3 text-navy">
        <span className="font-extrabold">
          <span aria-hidden>{icon}</span> {tx(lang, `เลเวล ${level} · ${th}`, `Level ${level} · ${en}`)}
        </span>
        <span className="shrink-0 font-extrabold text-purple">
          💎 {points.total.toLocaleString("en-US")} {tx(lang, "แต้ม", "points")}
        </span>
      </p>
      <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-[#ede9ff]">
        <div className="h-full rounded-full bg-purple" style={{ width: `${((points.total - from) / (to - from)) * 100}%` }} />
      </div>
      <p className="mt-1 text-sm text-muted">{tx(lang, `อีก ${to - points.total} แต้ม ถึงเลเวล ${level + 1}`, `${to - points.total} points to level ${level + 1}`)}</p>
    </div>
  );
}

interface Row {
  id: string;
  name: string;
  avatar: string;
  pts: Points;
}

/** The family's children with their points: from the server for accounts (points only), from this browser in demo mode. */
function useFamily(selfId?: string): Row[] | null {
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    let on = true;
    const load = async () => {
      if (getMode() !== "real") {
        const all = getMode() === "demo" ? loadProfiles().map((p) => ({ id: p.id, name: p.name, avatar: p.avatarEmoji, pts: pointsOf(loadSchool(p.id)) })) : [];
        if (on) setRows(all);
        return;
      }
      const me = localAccount();
      if (!me || me.independent || me.children.length < 2 || me.settings.ranking === false) {
        if (on) setRows([]);
        return;
      }
      const r = await api<{ members: { id: string; pts: Points }[] }>("GET", "family/ranking");
      if (!on || !r.ok) return;
      setRows(
        me.children.map((c) => ({
          id: c.id,
          name: c.name,
          avatar: c.avatar,
          // this device knows its own child's latest points before the next sync
          pts: c.id === selfId ? pointsOf(loadSchool(c.id)) : (r.members.find((m) => m.id === c.id)?.pts ?? { total: 0, days: {} }),
        })),
      );
    };
    void load();
    const again = () => void load();
    window.addEventListener(ACCOUNT_EVENT, again);
    const stop = subscribeSync(() => {
      if (getMode() !== "real") void load();
    });
    return () => {
      on = false;
      window.removeEventListener(ACCOUNT_EVENT, again);
      stop();
    };
  }, [selfId]);
  return rows;
}

/** This week (new every Monday, so everyone can win) or all time. Hidden with one child or when a parent switched it off. */
export function FamilyRanking({ selfId, lang }: { selfId?: string; lang: Language }) {
  const rows = useFamily(selfId);
  const [all, setAll] = useState(false);
  if (!rows || rows.length < 2) return null;
  const today = ymd(new Date());
  const list = rank(rows.map((r) => ({ ...r, points: all ? r.pts.total : weekPoints(r.pts.days, today) })));
  const top = Math.max(1, list[0].points);
  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm">
      <h2 className="text-lg font-extrabold text-navy">🏅 {tx(lang, "อันดับในบ้าน", "Family ranking")}</h2>
      <div role="group" aria-label={tx(lang, "ช่วงเวลา", "Period")} className="mt-2 flex rounded-2xl bg-soft p-1">
        {[false, true].map((v) => (
          <button key={String(v)} type="button" aria-pressed={all === v} onClick={() => setAll(v)} className={`min-h-11 flex-1 rounded-xl text-sm font-bold ${all === v ? "bg-white text-navy shadow-sm" : "text-muted"}`}>
            {v ? tx(lang, "ตั้งแต่เริ่ม", "All time") : tx(lang, "สัปดาห์นี้", "This week")}
          </button>
        ))}
      </div>
      <ol className="mt-3 space-y-2">
        {list.map((r) => (
          <li key={r.id} className={`flex items-center gap-3 rounded-2xl p-3 ${r.id === selfId ? "bg-[#ede9ff]" : "bg-soft"}`}>
            <span className="w-8 shrink-0 text-center text-xl font-extrabold text-navy">{r.points === 0 ? "–" : (["🥇", "🥈", "🥉"][r.place - 1] ?? r.place)}</span>
            <span className="text-2xl" aria-hidden>
              {r.avatar}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex justify-between gap-2 font-extrabold text-navy">
                <span className="truncate">{r.name}</span>
                <span className="shrink-0">{r.points === 0 ? tx(lang, "ยังไม่เริ่ม", "not yet") : `💎 ${r.points.toLocaleString("en-US")}`}</span>
              </span>
              <span className="mt-1 block h-2 overflow-hidden rounded-full bg-white">
                <span className="block h-full rounded-full bg-purple" style={{ width: `${(r.points / top) * 100}%` }} />
              </span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-sm text-muted">
        {all
          ? tx(lang, "แต้มทั้งหมดที่สะสมมา", "Every point collected so far.")
          : tx(lang, "เริ่มนับใหม่ทุกวันจันทร์ ทุกชั้นได้แต้มเท่ากัน ใครตั้งใจก็ขึ้นที่ 1 ได้", "Starts again every Monday. Every grade earns the same, so anyone who works hard can come first.")}
      </p>
    </section>
  );
}
