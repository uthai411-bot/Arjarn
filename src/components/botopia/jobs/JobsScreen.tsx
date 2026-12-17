"use client";

// Dream Jobs City (/botopia/jobs): the city hub with its districts, each job's star road map, the
// cases, the Career Fair and the Discovery Book. Sub-pages are hash routes (static export):
// #doctor (road map), #doctor/3 (case 3), #fair, #book.

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { BreakReminder, Hud, RewardToasts, useBotopiaSave, usePlayClock, useSoundScene } from "../ui";
import { activeProfile, profileAge, type Reward } from "@/lib/botopia/save";
import { FUTURE, JOBS, TITLES, jobOf } from "@/lib/botopia/jobs/jobs";
import { TASTERS, TIER_NAME, autoTier, cleanJobs, fairDone, favourite, jobStats, nextCase, recOf, titleIdx } from "@/lib/botopia/jobs/state";
import { finishCase, jobsOf } from "@/lib/botopia/jobs/rewards";
import type { Job, JobCase, Tier } from "@/lib/botopia/jobs/types";
import { sfx } from "@/lib/botopia/sound";
import { jt } from "@/lib/botopia/jobs/th";
import { tx, useGameLang } from "@/lib/botopia/lang";
import CaseRunner from "./CaseRunner";
import { useAccess } from "@/lib/account/access";
import { can } from "@/lib/account/membership";
import MembersLock from "@/components/account/MembersLock";
import RoadMap, { JobCard } from "./RoadMap";
import DiscoveryBook from "./DiscoveryBook";
import { Say } from "./bits";
import { StarRow } from "../ui";
import { reportPlay } from "@/lib/schedule/events";

const subscribe = (f: () => void) => {
  window.addEventListener("hashchange", f);
  window.addEventListener("popstate", f);
  return () => {
    window.removeEventListener("hashchange", f);
    window.removeEventListener("popstate", f);
  };
};
const useHash = () =>
  useSyncExternalStore(
    subscribe,
    () => decodeURIComponent(window.location.hash.slice(1)),
    () => "",
  );

export default function JobsScreen() {
  const lang = useGameLang();
  const { save, update } = useBotopiaSave();
  useSoundScene("hub", "hub", false, save);
  usePlayClock(update);
  const hash = useHash();
  const access = useAccess();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [fromFair, setFromFair] = useState(false);
  const st = useMemo(() => cleanJobs(save?.jobs), [save?.jobs]);
  const auto = useMemo<Tier>(() => (save ? autoTier(profileAge(activeProfile()), save.startGrade) : 2), [save]);
  const tier: Tier = st.tier ?? auto;

  const go = (r: string) => {
    sfx("open");
    history.pushState(null, "", r === "" ? window.location.pathname : `#${r}`);
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo(0, 0);
  };
  const setTier = (t: Tier | null) => update((s) => void (jobsOf(s).tier = t));

  if (!save) return <div className="fixed inset-0 flex items-center justify-center bg-[#e8f0ff] text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "กำลังโหลดเมืองอาชีพในฝัน…", "Loading Dream Jobs City…")}</div>;

  const [a, b] = hash.split("/");
  const job = jobOf(a);
  const kase = job && b ? job.cases.find((c) => String(c.n) === b) : undefined;
  const play = (j: Job, c: JobCase, fair = false) => {
    setFromFair(fair);
    go(`${j.id}/${c.n}`);
  };

  // ---------- a case
  if (job && kase) {
    const done = (stars: number) => {
      const r = update((s) => finishCase(s, kase.id, stars, tier, lang));
      reportPlay(`case:${kase.id}`);
      if (r?.length) setRewards((x) => [...x, ...r]);
    };
    // what comes next: the next taster (Career Fair) or the next case of this job
    let next: { label: string; go: () => void } | null = null;
    const after = cleanJobs(save.jobs);
    if (fromFair) {
      const t = TASTERS.find((c) => !recOf(after, c.id).done && c.id !== kase.id);
      const tj = t ? JOBS.find((j) => j.cases.includes(t)) : undefined;
      next = t && tj ? { label: tx(lang, `ชิมลางต่อไป: ${jt(lang, tj.name)}`, `Next taster: ${tj.name}`), go: () => play(tj, t, true) } : { label: tx(lang, "🎪 ผลงานอาชีพ", "🎪 Career Fair results"), go: () => go("fair") };
    } else {
      const n = nextCase(after, job.id);
      if (n && n.id !== kase.id) next = { label: tx(lang, `เคสต่อไป: ${n.title}`, `Next case: ${n.title}`), go: () => play(job, n) };
    }
    return (
      <Frame lang={lang} save={save} rewards={rewards} bg={job.bg} back={{ label: `← ${jt(lang, job.district)}`, go: () => go(job.id) }} title={`${job.icon} ${jt(lang, job.district)}`}>
        {!can(access, { kind: "job_case", id: kase.id }) ? (
          <div className="py-6">
            <MembersLock what={kase.title} onBack={() => go(fromFair ? "fair" : job.id)} />
          </div>
        ) : (
        <CaseRunner key={`${kase.id}`} job={job} c={kase} tier={tier} onTier={(t) => setTier(t === auto ? null : t)} onFinish={done} onBack={() => go(fromFair ? "fair" : job.id)} next={next} />
        )}
      </Frame>
    );
  }

  // ---------- a job's road map
  if (job)
    return (
      <Frame lang={lang} save={save} rewards={rewards} bg={job.bg} back={{ label: tx(lang, "← เมือง", "← City"), go: () => go("") }} title={`${job.icon} ${jt(lang, job.district)}`}>
        <JobCard job={job} st={st} />
        <div className="mt-3">
          <RoadMap job={job} st={st} onPlay={(c) => play(job, c)} />
        </div>
      </Frame>
    );

  // ---------- Discovery Book
  if (a === "book")
    return (
      <Frame lang={lang} save={save} rewards={rewards} bg="#fff8e6" back={{ label: tx(lang, "← เมือง", "← City"), go: () => go("") }} title={tx(lang, "📖 สมุดการค้นพบ", "📖 Discovery Book")}>
        <DiscoveryBook st={st} tier={tier} />
      </Frame>
    );

  // ---------- Career Fair
  if (a === "fair") {
    const fav = favourite(st);
    return (
      <Frame lang={lang} save={save} rewards={rewards} bg="#fff1e0" back={{ label: tx(lang, "← เมือง", "← City"), go: () => go("") }} title={tx(lang, "🎪 งานอาชีพ", "🎪 Career Fair")}>
        <div className="mb-3 flex items-center gap-2 rounded-2xl bg-white p-3 shadow">
          <Say text={tx(lang, "ยินดีต้อนรับสู่งานอาชีพ! ลองเคสชิมลางสั้นๆ จากทุกอาชีพ แล้วดูว่าชอบอันไหนที่สุด", "Welcome to the Career Fair! Try a short taster case from every job, then see which one you love.")} />
          <p className="font-extrabold text-[#1d2a36]">{tx(lang, "ลองเคสชิมลางสั้นๆ จากทุกอาชีพ แล้วดูว่าเธอชอบอันไหนที่สุด!", "Try a short taster case from every job. Then see which one you love!")}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {TASTERS.map((c) => {
            const j = JOBS.find((x) => x.cases.includes(c))!;
            const r = recOf(st, c.id);
            return (
              <button key={c.id} type="button" onClick={() => play(j, c, true)} className="flex items-center gap-3 rounded-3xl p-4 text-left shadow transition hover:-translate-y-0.5" style={{ background: j.bg }}>
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-4xl" aria-hidden>
                  {j.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-extrabold uppercase" style={{ color: j.color }}>
                    {tx(lang, `ชิมลาง${jt(lang, j.name)}`, `${j.name} taster`)}
                  </span>
                  <span className="block text-xl font-extrabold text-[#1d2a36]">
                    {c.icon} {c.title}
                  </span>
                  <span className="block text-sm font-bold text-[#6b7a88]">{jt(lang, j.pitch)}</span>
                </span>
                {r.done ? <StarRow n={r.stars} size={18} /> : <span className="rounded-full bg-white px-3 py-1 text-sm font-extrabold text-[#1d2a36]">{tx(lang, "ลองเลย!", "Try it!")}</span>}
              </button>
            );
          })}
        </div>
        {fairDone(st) && (
          <div className="mt-4 rounded-3xl bg-white p-4 text-center shadow">
            {fav ? (
              <>
                <div className="text-5xl" aria-hidden>
                  {fav.icon}
                </div>
                <p className="mt-1 flex items-center justify-center gap-2 text-xl font-extrabold text-[#1d2a36]">
                  <Say text={jt(lang, fav.love)} /> {jt(lang, fav.love)}
                </p>
                <button type="button" onClick={() => go(fav.id)} className="mt-3 min-h-14 rounded-2xl px-6 text-lg font-extrabold text-white" style={{ background: fav.color }}>
                  {tx(lang, `ไปที่${jt(lang, fav.district)}`, `Go to the ${fav.district}`)} →
                </button>
              </>
            ) : (
              <p className="flex items-center justify-center gap-2 text-xl font-extrabold text-[#1d2a36]">
                <Say text={tx(lang, "เธอลองครบทุกอาชีพแล้ว! ชอบไปหมดเลย เลือกย่านไหนก็ได้เพื่อเล่นต่อ", "You tried every job! You like them all. Pick any district to keep going.")} /> 🌟 {tx(lang, "เธอลองครบทุกอาชีพแล้ว! เลือกย่านไหนก็ได้เพื่อเล่นต่อ", "You tried every job! Pick any district to keep going.")}
              </p>
            )}
          </div>
        )}
      </Frame>
    );
  }

  // ---------- the city hub
  const fav = favourite(st);
  return (
    <Frame lang={lang} save={save} rewards={rewards} bg="#e8f0ff" back={{ label: tx(lang, "← ลานกลาง", "← Plaza"), href: "/botopia" }} title={tx(lang, "🏙️ เมืองอาชีพในฝัน", "🏙️ Dream Jobs City")}>
      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => go("fair")} className="min-h-12 rounded-2xl bg-[#ff8a1f] px-4 font-extrabold text-white shadow-[0_3px_0_#c96a10]">
          {tx(lang, "🎪 งานอาชีพ", "🎪 Career Fair")}
        </button>
        <button type="button" onClick={() => go("book")} className="min-h-12 rounded-2xl bg-[#12a689] px-4 font-extrabold text-white shadow-[0_3px_0_#0b7a64]">
          {tx(lang, "📖 สมุดการค้นพบ", "📖 Discovery Book")}
        </button>
        <div className="ml-auto flex flex-wrap items-center gap-1 rounded-2xl bg-white px-2 py-1 shadow" role="group" aria-label={tx(lang, "ระดับ", "Level")}>
          <span className="px-1 text-xs font-extrabold text-[#6b7a88]">{tx(lang, "ระดับ", "Level")}</span>
          {([0, 1, 2] as Tier[]).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={t === tier}
              title={jt(lang, TIER_NAME[t].who)}
              onClick={() => setTier(t === auto ? null : t)}
              className={`min-h-10 rounded-xl px-2.5 text-sm font-extrabold ${t === tier ? "bg-[#7c4dff] text-white" : "text-[#1d2a36]"}`}
            >
              {TIER_NAME[t].icon} {jt(lang, TIER_NAME[t].name)}
            </button>
          ))}
        </div>
      </div>
      {!fairDone(st) ? (
        <Banner icon="🎪" text={tx(lang, "งานอาชีพ! ลองเคสชิมลางสั้นๆ จากทุกอาชีพ", "Career Fair! Try a short taster case from every job.")} action={tx(lang, "ลองชิมลาง", "Try the tasters")} onClick={() => go("fair")} />
      ) : fav ? (
        <Banner icon={fav.icon} text={jt(lang, fav.love)} action={tx(lang, `ไปที่${jt(lang, fav.district)}`, `Go to the ${fav.district}`)} onClick={() => go(fav.id)} />
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        {JOBS.map((j) => {
          const s = jobStats(st, j);
          const t = TITLES[titleIdx(st, j)];
          return (
            <button key={j.id} type="button" onClick={() => go(j.id)} className="flex items-center gap-3 rounded-3xl p-4 text-left shadow transition hover:-translate-y-0.5" style={{ background: j.bg }}>
              <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white text-5xl shadow" aria-hidden>
                {j.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-2xl font-extrabold text-[#1d2a36]">{jt(lang, j.district)}</span>
                <span className="block text-sm font-bold text-[#5b6b7a]">{jt(lang, j.pitch)}</span>
                <span className="mt-1 flex flex-wrap items-center gap-2 text-sm font-extrabold text-[#1d2a36]">
                  <span className="rounded-full bg-white px-2 py-0.5">
                    {t.icon} {jt(lang, j.name)} {jt(lang, t.name)}
                  </span>
                  <span>📋 {s.done}/{j.cases.length}</span>
                  <span className="text-[#e09a00]">★ {s.stars}</span>
                </span>
              </span>
            </button>
          );
        })}
        <Link href="/botopia/build" className="flex items-center gap-3 rounded-3xl bg-[#ffe7dc] p-4 shadow transition hover:-translate-y-0.5">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white text-5xl shadow" aria-hidden>
            🔧
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "ห้องแล็บสร้าง", "Build Lab")}</span>
            <span className="block text-sm font-bold text-[#5b6b7a]">{tx(lang, "วิศวกร: สร้างรถ บ้าน เครื่องบิน และยานอวกาศ", "Engineer: build cars, houses, planes and spaceships")}</span>
          </span>
        </Link>
        {FUTURE.map((f) => (
          <div key={f.name} className="flex items-center gap-3 rounded-3xl bg-[#f1f3f5] p-4 opacity-80 shadow">
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white text-5xl grayscale" aria-hidden>
              {f.icon}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-2xl font-extrabold text-[#5b6b7a]">{jt(lang, f.name)}</span>
              <span className="block text-sm font-bold text-[#8a99a8]">
                {jt(lang, f.job)}: {jt(lang, f.pitch)}
              </span>
              <span className="mt-1 inline-block rounded-full bg-[#3a0ca3]/70 px-2 py-0.5 text-xs font-extrabold text-white">{tx(lang, "เร็วๆ นี้", "Coming soon")}</span>
            </span>
          </div>
        ))}
      </div>
      {!st.fairSeen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1b2a]/55 p-3" role="dialog" aria-modal="true" aria-label={tx(lang, "งานอาชีพ", "Career Fair")}>
          <div className="botopia-pop w-full max-w-md rounded-3xl bg-white p-5 text-center shadow-2xl">
            <div className="text-6xl" aria-hidden>
              🎪
            </div>
            <h2 className="mt-1 flex items-center justify-center gap-2 text-2xl font-extrabold text-[#1d2a36]">
              {tx(lang, "ยินดีต้อนรับสู่เมืองอาชีพในฝัน!", "Welcome to Dream Jobs City!")} <Say text={tx(lang, "ยินดีต้อนรับสู่เมืองอาชีพในฝัน! วันนี้เป็นวันงานอาชีพ ลองเคสชิมลางสั้นๆ จากทุกอาชีพ", "Welcome to Dream Jobs City! It's Career Fair day. Try a short taster case from every job.")} />
            </h2>
            <p className="mt-1 font-bold text-[#6b7a88]">{tx(lang, "วันนี้เป็นวันงานอาชีพ! ลองเคสชิมลางสั้นๆ จากทุกอาชีพ", "It's Career Fair day! Try a short taster case from every job.")}</p>
            <div className="mt-3 flex justify-center gap-3 text-4xl" aria-hidden>
              {JOBS.map((j) => (
                <span key={j.id}>{j.icon}</span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                update((s) => void (jobsOf(s).fairSeen = true));
                go("fair");
              }}
              className="mt-4 w-full rounded-2xl bg-[#ff8a1f] py-3 text-lg font-extrabold text-white shadow-[0_4px_0_#c96a10]"
            >
              {tx(lang, "🎪 ไปลองกัน!", "🎪 Let's try them!")}
            </button>
            <button type="button" onClick={() => update((s) => void (jobsOf(s).fairSeen = true))} className="mt-2 w-full rounded-2xl py-2 font-extrabold text-[#6b7a88]">
              {tx(lang, "ไว้ทีหลัง", "Maybe later")}
            </button>
          </div>
        </div>
      )}
    </Frame>
  );
}

function Banner({ icon, text, action, onClick }: { icon: string; text: string; action: string; onClick: () => void }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-3 rounded-3xl bg-white p-3 shadow">
      <span className="text-4xl" aria-hidden>
        {icon}
      </span>
      <p className="flex min-w-[60%] flex-1 items-center gap-2 font-extrabold text-[#1d2a36]">
        <Say text={text} /> {text}
      </p>
      <button type="button" onClick={onClick} className="min-h-12 w-full rounded-2xl bg-[#7c4dff] px-4 font-extrabold text-white shadow-[0_3px_0_#5a32c8] sm:w-auto">
        {action} →
      </button>
    </div>
  );
}

function Frame({
  lang,
  save,
  rewards,
  bg,
  back,
  title,
  children,
}: {
  lang: "th" | "en";
  save: NonNullable<ReturnType<typeof useBotopiaSave>["save"]>;
  rewards: Reward[];
  bg: string;
  back: { label: string; go?: () => void; href?: string };
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 overflow-y-auto" style={{ background: `linear-gradient(${bg}, #ffffff)` }} lang={lang}>
      <Hud save={save} />
      <div className="mx-auto max-w-5xl px-3 pb-10 pt-20 sm:pt-24">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {back.href ? (
            <Link href={back.href} className="flex min-h-11 items-center rounded-2xl bg-white px-4 text-sm font-extrabold text-[#1d2a36] shadow">
              {back.label}
            </Link>
          ) : (
            <button type="button" onClick={back.go} className="min-h-11 rounded-2xl bg-white px-4 text-sm font-extrabold text-[#1d2a36] shadow">
              {back.label}
            </button>
          )}
          <h1 className="text-2xl font-extrabold text-[#1d2a36] sm:text-3xl">{title}</h1>
        </div>
        {children}
      </div>
      <RewardToasts rewards={rewards} />
      <BreakReminder save={save} />
    </div>
  );
}
