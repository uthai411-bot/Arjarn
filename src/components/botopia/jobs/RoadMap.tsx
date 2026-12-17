"use client";

// A job's career road map: its cases as a star constellation. Finishing a case lights its star. The
// job card shows the title ladder Trainee -> Apprentice -> Pro -> Expert -> Legend.

import { TITLES } from "@/lib/botopia/jobs/jobs";
import { jt } from "@/lib/botopia/jobs/th";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { caseOpen, jobStats, recOf, titleIdx, type JobsState } from "@/lib/botopia/jobs/state";
import { ENGINE_NAME, type Job, type JobCase } from "@/lib/botopia/jobs/types";
import { StarRow } from "../ui";
import { Say } from "./bits";

export function JobCard({ job, st }: { job: Job; st: JobsState }) {
  const lang = useGameLang();
  const s = jobStats(st, job);
  const ti = titleIdx(st, job);
  return (
    <div className="rounded-3xl p-4 shadow" style={{ background: job.bg }}>
      <div className="flex items-center gap-3">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-4xl shadow" aria-hidden>
          {job.icon}
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-extrabold uppercase" style={{ color: job.color }}>
            {jt(lang, job.district)}
          </div>
          <div className="text-2xl font-extrabold text-[#1d2a36]">
            {jt(lang, job.name)} {jt(lang, TITLES[ti].name)} {TITLES[ti].icon}
          </div>
          <div className="text-sm font-extrabold text-[#1d2a36]">
            📋 {s.done}/{job.cases.length} {tx(lang, "เคส", "cases")} · <span className="text-[#e09a00]">★ {s.stars}/{s.max}</span>
          </div>
        </div>
      </div>
      <ol className="mt-3 flex flex-wrap gap-1" aria-label={tx(lang, "ตำแหน่ง", "Titles")}>
        {TITLES.map((t, i) => (
          <li
            key={t.name}
            title={t.stars ? tx(lang, `${t.stars} ดาว`, `${t.stars} stars`) : tx(lang, `${t.cases} เคส`, `${t.cases} cases`)}
            className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${i <= ti ? "bg-white text-[#1d2a36] shadow" : "bg-white/40 text-[#8a99a8]"}`}
          >
            {t.icon} {jt(lang, t.name)}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function RoadMap({ job, st, onPlay }: { job: Job; st: JobsState; onPlay: (c: JobCase) => void }) {
  const lang = useGameLang();
  const hello = `${jt(lang, job.hello)} ${tx(lang, "แตะดาวเพื่อเปิดเคส", "Tap a star to open a case.")}`;
  const pts = job.stars;
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 rounded-2xl bg-white p-3 shadow">
        <Say text={hello} />
        <p className="font-extrabold text-[#1d2a36]">{hello}</p>
      </div>
      <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-3xl bg-gradient-to-b from-[#141b3a] to-[#2b1d5c] shadow-lg">
        {/* twinkly background */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
          {Array.from({ length: 40 }, (_, i) => (
            <circle key={i} cx={(i * 37) % 100} cy={(i * 61) % 100} r={i % 5 === 0 ? 0.5 : 0.25} fill="#ffffff" opacity={0.5} />
          ))}
          {pts.slice(1).map(([x, y], i) => {
            const [px, py] = pts[i];
            const lit = recOf(st, job.cases[i].id).done && recOf(st, job.cases[i + 1].id).done;
            return <line key={i} x1={px} y1={py} x2={x} y2={y} stroke={lit ? "#ffd23f" : "#ffffff"} strokeOpacity={lit ? 0.9 : 0.25} strokeWidth={lit ? 0.9 : 0.5} strokeDasharray={lit ? undefined : "1.5 1.5"} />;
          })}
        </svg>
        {job.cases.map((c, i) => {
          const [x, y] = pts[i] ?? [50, 50];
          const r = recOf(st, c.id);
          const open = caseOpen(st, job, c);
          return (
            <button
              key={c.id}
              type="button"
              disabled={!open}
              onClick={() => onPlay(c)}
              aria-label={tx(lang, `เคส ${c.n}: ${c.title}${r.done ? ` ${r.stars} ดาว` : open ? " เปิดอยู่" : " ล็อกอยู่"}`, `Case ${c.n}: ${c.title}${r.done ? `, ${r.stars} stars` : open ? ", open" : ", locked"}`)}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-full text-2xl ${
                  r.done ? "bg-[#ffd23f] shadow-[0_0_18px_#ffd23f]" : open ? "animate-pulse bg-white shadow-[0_0_14px_#ffffff]" : "bg-[#3b4470] opacity-70"
                } ${c.boss ? "ring-4 ring-[#ff5ca8]" : ""}`}
              >
                {r.done ? "★" : open ? c.icon : "🔒"}
              </span>
              <span className="mt-0.5 rounded-full bg-black/45 px-1.5 text-[10px] font-extrabold text-white">{c.n}</span>
            </button>
          );
        })}
      </div>
      <ol className="mt-4 grid gap-2 sm:grid-cols-2">
        {job.cases.map((c) => {
          const r = recOf(st, c.id);
          const open = caseOpen(st, job, c);
          return (
            <li key={c.id}>
              <button
                type="button"
                disabled={!open}
                onClick={() => onPlay(c)}
                className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left shadow ${open ? "bg-white" : "bg-white/50 opacity-70"}`}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-3xl" style={{ background: job.bg }} aria-hidden>
                  {open ? c.icon : "🔒"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold text-[#1d2a36]">
                    {c.n}. {c.title}
                  </span>
                  <span className="block text-xs font-bold text-[#6b7a88]">
                    {jt(lang, ENGINE_NAME[c.puzzle.engine])}
                    {c.boss ? tx(lang, " · บอส", " · Boss") : ""}
                    {!open ? tx(lang, " · ไขเคสก่อนหน้าให้เสร็จก่อน", " · finish the case before") : ""}
                  </span>
                </span>
                {r.done && <StarRow n={r.stars} size={18} />}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
