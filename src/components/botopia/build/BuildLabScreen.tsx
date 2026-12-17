"use client";

// Build Lab (/botopia/build): pick a blueprint, build it in the garage from the items you found,
// then test it. Also the item bag (what you have and where to find more), the Scout Bot and, in a
// play-together room, the team build and Show & Vote.

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BreakReminder, Hud, RewardToasts, useBotopiaSave, usePlayClock, useSoundScene } from "../ui";
import type { Reward } from "@/lib/botopia/save";
import { BLUEPRINTS, blueprintOf, type Blueprint, type BlueprintId, type TestKind } from "@/lib/botopia/build/blueprints";
import { useAccess } from "@/lib/account/access";
import { can } from "@/lib/account/membership";
import MembersLock from "@/components/account/MembersLock";
import { ITEMS, ZONE_TEXT, whereFound } from "@/lib/botopia/build/items";
import { minutesToNextWave } from "@/lib/botopia/build/crates";
import { bagTotal, cleanBuild, filled, giveStarter, recOf } from "@/lib/botopia/build/state";
import { buildOf, finishBuildTest, finishScout } from "@/lib/botopia/build/rewards";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang, type Lang } from "@/lib/botopia/lang";
import { bt } from "@/lib/botopia/build/th";
import Garage from "./Garage";
import RaceTest from "./RaceTest";
import StormTest from "./StormTest";
import FlightTest from "./FlightTest";
import LaunchTest from "./LaunchTest";
import ScoutBot, { ScoutList } from "./ScoutBot";
import TogetherBuild from "./TogetherBuild";
import { missionOf } from "@/lib/botopia/build/scout";
import { todayKey } from "@/lib/botopia/save";
import { ItemChip, Say } from "./parts";
import { reportPlay } from "@/lib/schedule/events";

type View = { v: "home" } | { v: "bag" } | { v: "scout"; m?: string } | { v: "room" } | { v: "garage"; bp: BlueprintId } | { v: "test"; bp: BlueprintId };

/** Tests that exist so far (a blueprint whose test is missing shows "coming soon"). */
const READY_TESTS: TestKind[] = ["race", "storm", "flight", "launch"];

export default function BuildLabScreen() {
  const lang = useGameLang();
  const { save, update } = useBotopiaSave();
  const access = useAccess();
  useSoundScene("hub", "hub", false, save);
  usePlayClock(update);
  const [view, setView] = useState<View>({ v: "home" });
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [welcome, setWelcome] = useState(false);
  const st = useMemo(() => cleanBuild(save?.build), [save?.build]);

  // the first visit: Nano hands over a starter box (enough for a simple car)
  const loaded = save !== null;
  useEffect(() => {
    if (!loaded) return;
    const given = update((s) => giveStarter(buildOf(s)));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (given) setWelcome(true);
    // a link like /botopia/build#car opens that garage
    const h = window.location.hash.slice(1);
    if (blueprintOf(h)) setView({ v: "garage", bp: h as BlueprintId });
  }, [loaded, update]);

  if (!save) return <div className="fixed inset-0 flex items-center justify-center bg-[#ffe7dc] text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "กำลังเปิดห้องแล็บสร้าง…", "Loading the Build Lab…")}</div>;

  const open = (v: View) => {
    sfx("open");
    setView(v);
    if (v.v === "garage") history.replaceState(null, "", `/botopia/build#${v.bp}`);
    else if (v.v === "home") history.replaceState(null, "", "/botopia/build");
  };

  // membership on and this blueprint isn't in the family's plan: the gentle members card (off: no change)
  const locked = (bp: BlueprintId) => !can(access, { kind: "build", blueprint: bp });

  if (view.v === "test" && !locked(view.bp)) {
    const bp = blueprintOf(view.bp) as Blueprint;
    const rec = st.builds[bp.id] ?? recOf(cleanBuild(undefined), bp);
    const done = (o: Parameters<typeof finishBuildTest>[2]) => {
      const r = update((s) => finishBuildTest(s, bp.id, o, lang));
      reportPlay(`build:${bp.id}:${Date.now()}`);
      if (r?.length) setRewards((x) => [...x, ...r]);
    };
    const back = () => open({ v: "garage", bp: bp.id });
    return (
      <>
        {bp.test === "race" && <RaceTest bp={bp} rec={rec} onDone={done} onBack={back} />}
        {bp.test === "storm" && <StormTest bp={bp} rec={rec} onDone={done} onBack={back} />}
        {bp.test === "flight" && <FlightTest bp={bp} rec={rec} onDone={done} onBack={back} />}
        {bp.test === "launch" && <LaunchTest bp={bp} rec={rec} onDone={done} onBack={back} />}
        <div className="pointer-events-none fixed inset-x-0 top-16 z-50">
          <RewardToasts rewards={rewards} />
        </div>
      </>
    );
  }

  return (
    <div className="fixed inset-0 overflow-y-auto bg-gradient-to-b from-[#ffe7dc] to-[#fff8f2]" lang={lang}>
      <Hud save={save} />
      <div className="mx-auto max-w-5xl px-3 pb-10 pt-20 sm:pt-24">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {view.v === "home" ? (
            <Link href="/botopia" className="min-h-11 rounded-2xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#1d2a36] shadow">
              ← {tx(lang, "ลานกลาง", "Plaza")}
            </Link>
          ) : (
            <button type="button" onClick={() => open({ v: "home" })} className="min-h-11 rounded-2xl bg-white px-4 text-sm font-extrabold text-[#1d2a36] shadow">
              ← {tx(lang, "ห้องแล็บสร้าง", "Build Lab")}
            </button>
          )}
          <h1 className="text-3xl font-extrabold text-[#1d2a36]">🔧 {tx(lang, "ห้องแล็บสร้าง", "Build Lab")}</h1>
          <button type="button" onClick={() => open({ v: "bag" })} className="ml-auto min-h-11 rounded-2xl bg-[#ff8a1f] px-4 text-sm font-extrabold text-white shadow-[0_3px_0_#c96a10]">
            🎒 {tx(lang, "กระเป๋าฉัน", "My bag")} · {bagTotal(st.bag)}
          </button>
          <button type="button" onClick={() => open({ v: "scout" })} className="min-h-11 rounded-2xl bg-[#12a689] px-4 text-sm font-extrabold text-white shadow-[0_3px_0_#0b7a64]">
            🤖 {tx(lang, "หุ่นสอดแนม", "Scout Bot")}
          </button>
          <button type="button" onClick={() => open({ v: "room" })} className="min-h-11 rounded-2xl bg-[#7c4dff] px-4 text-sm font-extrabold text-white shadow-[0_3px_0_#5a32c8]">
            🤝 {tx(lang, "เล่นด้วยกัน", "Together")}
          </button>
        </div>

        {view.v === "home" && (
          <>
            <div className="mb-3 flex items-center gap-2 rounded-2xl bg-white p-3 shadow">
              <Say text={tx(lang, "เลือกอะไรสักอย่างมาสร้าง หาของจากลังรอบลานกลางและสวน แล้วลองทดสอบสิ่งที่สร้างนะ!", "Pick something to build. Find items in crates around the Plaza and the park. Then test what you built!")} />
              <p className="text-sm font-bold text-[#1d2a36]">
                {tx(lang, "เลือกอะไรสักอย่างมาสร้าง หาของจากลัง 📦 รอบลานกลางและสวน แล้วลองทดสอบนะ!", "Pick something to build. Find items in 📦 crates around the Plaza and the park. Then test it!")}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {BLUEPRINTS.map((bp) => {
                const rec = st.builds[bp.id];
                const ready = READY_TESTS.includes(bp.test);
                return (
                  <button
                    key={bp.id}
                    type="button"
                    disabled={!ready}
                    onClick={() => open({ v: "garage", bp: bp.id })}
                    className={`flex items-center gap-3 rounded-3xl p-4 text-left shadow transition ${ready ? "bg-white hover:-translate-y-0.5" : "bg-[#f4f6f8] opacity-75"}`}
                  >
                    <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl text-5xl" style={{ background: ready ? (rec?.main ?? bp.main) + "33" : "#e3e9ef" }} aria-hidden>
                      {bp.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-2xl font-extrabold text-[#1d2a36]">{rec?.name || bt(lang, bp.name)}</span>
                      <span className="block text-sm font-bold text-[#6b7a88]">{ready ? bt(lang, bp.pitch) : tx(lang, "เร็วๆ นี้", "Coming soon")}{ready && locked(bp.id) ? tx(lang, " · ⭐ สมาชิก", " · ⭐ Members") : ""}</span>
                      {ready && (
                        <span className="mt-1 flex items-center gap-2 text-sm font-extrabold text-[#1d2a36]">
                          🔩 {filled(bp, rec)}/{bp.slots.length} {tx(lang, "ชิ้น", "parts")}
                          <span className="text-[#ffb020]">
                            {"★".repeat(rec?.stars ?? 0)}
                            <span className="text-[#d5dde5]">{"★".repeat(3 - (rec?.stars ?? 0))}</span>
                          </span>
                          {rec?.best != null && <span className="text-[#7c4dff]">{tx(lang, "ดีที่สุด", "Best")} {rec.best}{bp.test === "race" ? tx(lang, " วิ", " s") : ""}</span>}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {view.v === "bag" && <BagView st={st} />}

        {view.v === "room" && <TogetherBuild save={save} update={update} onRewards={(r) => setRewards((x) => [...x, ...r])} />}

        {view.v === "scout" && !view.m && <ScoutList st={st} onPick={(m) => open({ v: "scout", m: m.id })} />}
        {view.v === "scout" && view.m && missionOf(view.m) && (
          <ScoutBot
            key={view.m}
            m={missionOf(view.m)!}
            st={st}
            onBack={() => open({ v: "scout" })}
            onWin={(blocks) => {
              const m = missionOf(view.m!)!;
              const r = update((s) => finishScout(s, m, blocks, todayKey(), lang));
              if (r?.length) setRewards((x) => [...x, ...r]);
            }}
          />
        )}

        {(view.v === "garage" || view.v === "test") && locked(view.bp) && (
          <div className="py-4">
            <MembersLock lang={lang} what={bt(lang, blueprintOf(view.bp)?.name ?? view.bp)} onBack={() => open({ v: "home" })} backLabel={`← ${tx(lang, "ห้องแล็บสร้าง", "Build Lab")}`} />
          </div>
        )}

        {view.v === "garage" && !locked(view.bp) && (
          <Garage
            key={view.bp}
            bp={blueprintOf(view.bp) as Blueprint}
            save={save}
            update={update}
            onTest={() => {
              sfx("portal");
              setView({ v: "test", bp: view.bp });
            }}
          />
        )}
      </div>
      <RewardToasts rewards={rewards} />
      <BreakReminder save={save} />
      {welcome && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1b2a]/55 p-3" role="dialog" aria-modal="true" aria-label={tx(lang, "กล่องของขวัญเริ่มต้น", "Starter box")}>
          <div className="botopia-pop w-full max-w-md rounded-3xl bg-white p-5 text-center shadow-2xl">
            <div className="text-6xl" aria-hidden>
              📦
            </div>
            <h2 className="mt-1 flex items-center justify-center gap-2 text-2xl font-extrabold text-[#1d2a36]">
              {tx(lang, "กล่องเริ่มต้นจากนาโน!", "A starter box from Nano!")} <Say text={tx(lang, "กล่องเริ่มต้นจากนาโน! มีของพอสร้างรถคันแรกของเธอ หาของเพิ่มได้จากลังรอบลานกลางนะ", "A starter box from Nano! It has just enough to build your first car. Find more items in crates around the Plaza.")} />
            </h2>
            <p className="mt-1 font-bold text-[#6b7a88]">{tx(lang, "มีของพอสร้างรถคันแรกของเธอ หาของเพิ่มได้จากลังรอบลานกลางนะ!", "Just enough to build your first car. Find more items in crates around the Plaza!")}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {ITEMS.filter((i) => (st.bag[i.id] ?? 0) > 0).map((i) => (
                <ItemChip key={i.id} id={i.id} have={st.bag[i.id] ?? 0} big />
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setWelcome(false);
                open({ v: "garage", bp: "car" });
              }}
              className="mt-4 w-full rounded-2xl bg-[#43c463] py-3 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45]"
            >
              🚗 {tx(lang, "สร้างรถของฉัน!", "Build my car!")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function BagView({ st }: { st: ReturnType<typeof cleanBuild> }) {
  const lang: Lang = useGameLang();
  const mins = minutesToNextWave();
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 rounded-2xl bg-white p-3 shadow">
        <Say text={tx(lang, `ของทั้งหมดในกระเป๋าของเธออยู่ตรงนี้ ลังใหม่จะมาในอีก ${mins} นาที`, `Here is everything in your bag. New crates come in ${mins} minutes.`)} />
        <p className="text-sm font-bold text-[#1d2a36]">
          {tx(lang, `เดินชนลัง 📦 เพื่อเก็บของ ลังใหม่มาทุก 30 นาที (ครั้งต่อไปอีก ${mins} นาที) รอบนี้เธอเปิดลังไปแล้ว ${st.taken.length} ลัง`, `Walk into a 📦 crate to pick it up. New crates come every 30 minutes (next in ${mins} min). You opened ${st.taken.length} crates this time.`)}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {ITEMS.map((i) => {
          const n = st.bag[i.id] ?? 0;
          return (
            <div key={i.id} className={`rounded-2xl p-3 shadow ${n ? "bg-white" : "bg-white/60"}`}>
              <div className="flex items-center gap-2">
                <span className="text-3xl" aria-hidden>
                  {i.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold text-[#1d2a36]">{bt(lang, i.name)}</span>
                  <span className="block text-2xl font-extrabold tabular-nums text-[#ff8a1f]">× {n}</span>
                </span>
              </div>
              <div className="mt-1 text-xs font-bold text-[#6b7a88]">
                {tx(lang, "หาได้ที่:", "Found at:")}{" "}
                {whereFound(i.id)
                  .map((z) => `${ZONE_TEXT[z].icon} ${bt(lang, ZONE_TEXT[z].name)}`)
                  .join(", ")}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-sm font-bold text-[#6b7a88]">{tx(lang, "ของทั้งหมดฟรีและหาได้จากการสำรวจ ที่นี่ไม่มีอะไรให้ซื้อ", "Items are free and found by exploring. Nothing here can be bought.")}</p>
    </div>
  );
}
