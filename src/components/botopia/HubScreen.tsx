"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BotopiaEngine } from "./engine";
import { BreakReminder, Hud, Modal, RewardToasts, StarRow, TouchControls, gradeLabel, tagLabel, useBotopiaSave, useCompact, usePlayClock, useSoundScene } from "./ui";
import HooksBar from "./HooksBar";
import { sfx } from "@/lib/botopia/sound";
import { type Lang, syncGameLang, tx, useGameLang } from "@/lib/botopia/lang";
import { ISLANDS, LOST_LEVELS, islandReady } from "@/lib/botopia/world";
import { BANDS, GRADES } from "@/lib/botopia/curriculum";
import { ARENAS, rivalEnergy } from "@/lib/botopia/arena";
import { CHIPS, type Chip } from "@/lib/botopia/chips";
import { ChipCard } from "./Chips";
import { FamilyIsland, SkillMap } from "./FamilyPanels";
import AvatarStudio from "./AvatarStudio";
import FashionShow, { useShowPrize } from "./FashionShow";
import { MyBlocksPanel } from "./MyBlocks";
import { PowersPanel } from "./PowersPanel";
import { ParksPanel } from "./ParksPanel";
import { parkOf } from "@/lib/botopia/parks";
import { coach } from "@/lib/botopia/voice";
import { ChatBox, InviteBanner, TeamPanel } from "./TogetherPanels";
import LiveTalk from "./LiveTalk";
import { BUILD_STATION } from "./build/plaza3d";
import { useBuildLabPlaza } from "./build/useBuildLabPlaza";
import { JOBS_STATION } from "./jobs/plaza3d";
import { useJobsPlaza } from "./jobs/useJobsPlaza";
import { onChat, onSay, resumeRoom, sendLevel, sendLook, sendPose, useTogether } from "@/lib/together/client";
import { cleanLook } from "@/lib/botopia/looks";
import { roomLooks } from "@/lib/together/protocol";
import { sayText } from "@/lib/together/protocol";
import {
  BADGES,
  QUEST_REWARD,
  type BotopiaSave,
  type Reward,
  finishSkyRun,
  MAX_STARS,
  ARENA_MAX_STARS,
  arenaOpen,
  arenaStars,
  chipUnlocked,
  continueLevel,
  islandOpen,
  islandStars,
  islandsCleared,
  isSideTrail,
  levelOpen,
  lockedHint,
  nextGoal,
  rankOf,
  todaysQuest,
  totalStars,
} from "@/lib/botopia/save";
import { reportPlay } from "@/lib/schedule/events";

const STATION_TEXT: Record<string, { th: string; en: string }> = {
  workshop: { th: "เปิดสตูดิโออวตาร", en: "Open the Avatar Studio" },
  trophies: { th: "ดูถ้วยรางวัล", en: "View trophies" },
  daily: { th: "ภารกิจประจำวัน", en: "Daily quest" },
  [BUILD_STATION]: { th: "🔧 เปิดห้องแล็บสร้าง", en: "🔧 Open the Build Lab" },
  [JOBS_STATION]: { th: "🏙️ เข้าเมืองอาชีพในฝัน", en: "🏙️ Enter Dream Jobs City" },
};

/** the coach greets once per visit, not every time the Plaza opens */
let greeted = false;

type Panel = null | "workshop" | "trophies" | "daily" | "help" | "family" | "skills" | "blocks" | "powers" | "team" | "parks" | "menu" | "show" | { island: number } | { locked: number };

const WORLD_TEXT: Record<number, { th: string; en: string }> = {
  2: { th: "ชั้น 7-8: เธอจะพิมพ์ Python จริงๆ ด้วยตัวแปร ลิสต์ และตรรกะ", en: "Grades 7-8: you type real Python with variables, lists and logic." },
  3: { th: "ชั้น 9-10: อัลกอริทึมจริงใน Python ทั้งฟังก์ชัน การเรียกซ้ำ การค้นหา การเรียงลำดับ และรหัสลับ", en: "Grades 9-10: real algorithms in Python: functions, recursion, searching, sorting and codes." },
  4: { th: "ชั้น 11-12: ดิกชันนารี การเรียกซ้ำ กราฟ และแมชชีนเลิร์นนิงจริงๆ เหมือนเรียนวิทยาการคอมพิวเตอร์", en: "Grades 11-12: dictionaries, recursion, graphs and real machine learning, like a computer science course." },
};

/** The Plaza keeps one portal for each of the 20 first islands; the east wing holds one Grade Gate per grade. */
const PORTAL_ISLANDS = 20;

/** The button text when you stand at a portal or a Grade Gate. */
function portalText(lang: Lang, save: BotopiaSave, station: string): string {
  if (station.startsWith("grade-")) return tx(lang, `🗺️ แผนที่${gradeLabel(lang, station.slice(6))}`, `🗺️ ${gradeLabel(lang, station.slice(6))} map`);
  const id = Number(station.slice(7));
  const name = ISLANDS[id - 1]?.name;
  if (!islandReady(id)) return `🚧 ${name}: ${tx(lang, "เร็วๆ นี้", "coming soon")}`;
  return `${islandOpen(save, id) ? tx(lang, "เข้าไป", "Enter") : "🔒"} ${name}`;
}

export default function HubScreen() {
  const router = useRouter();
  const lang = useGameLang();
  const { save, update } = useBotopiaSave();
  useSoundScene("hub", "hub", false, save);
  usePlayClock(update);
  const hostRef = useRef<HTMLDivElement>(null);
  const engRef = useRef<BotopiaEngine | null>(null);
  const [near, setNear] = useState<string | null>(null);
  // a soft shimmer when you walk up to a portal or a station
  useEffect(() => {
    if (near) sfx("near");
  }, [near]);
  const [panel, setPanel] = useState<Panel>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  // Fashion Show prizes arrive even when the show panel is closed
  useShowPrize(save, update, (r) => setRewards((x) => [...x, ...r]));
  const [sky, setSky] = useState<{ msg: string; t: number | null }>({ msg: "", t: null });
  const loaded = save !== null;
  const compact = useCompact();
  // the voice coach says hello once per visit (it waits for the first tap on a tablet)
  useEffect(() => {
    if (!loaded || greeted) return;
    greeted = true;
    coach("hello");
  }, [loaded]);

  // links back from Family Island levels and Creator Mode land on /botopia#family, Team Island on #team
  useEffect(() => {
    const h = window.location.hash;
    if (!loaded || (h !== "#family" && h !== "#team")) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPanel(h === "#team" ? "team" : "family");
    history.replaceState(null, "", "/botopia");
  }, [loaded]);

  // ---- play together: other children in the room walk around this Plaza too
  const live = useTogether();
  const room = live.room;
  useEffect(() => {
    void resumeRoom();
  }, []);
  // each child shows their own Avatar Studio look; children still in the default look get different colours
  const looks = useMemo(() => roomLooks(room?.players ?? []), [room]);
  useEffect(() => {
    const e = engRef.current;
    if (!e) return;
    const others = (room?.players ?? []).filter((p) => p.id !== live.me && live.poses[p.id]);
    e.setPeers(others.map((p) => ({ id: p.id, name: `${p.emoji} ${p.name}`, look: looks[p.id] ?? p.look, ...live.poses[p.id] })));
  }, [room, looks, live.poses, live.me, loaded]);
  // a little tune when someone arrives or leaves
  const ids = (room?.players ?? []).map((p) => p.id).join(",");
  const prevIds = useRef(ids);
  useEffect(() => {
    const before = prevIds.current ? prevIds.current.split(",").length : 0;
    const now = ids ? ids.split(",").length : 0;
    if (prevIds.current && ids && now !== before) sfx(now > before ? "friendJoin" : "friendLeave");
    prevIds.current = ids;
  }, [ids]);
  // send where I stand, a few times a second, only when it changed
  const inRoom = !!room;
  useEffect(() => {
    if (!inRoom) return;
    let last = "";
    const t = window.setInterval(() => {
      const p = engRef.current?.pose();
      if (!p) return;
      const k = JSON.stringify(p);
      if (k !== last) {
        last = k;
        sendPose(p);
      }
    }, 200);
    return () => window.clearInterval(t);
  }, [inRoom]);
  useEffect(
    () =>
      onSay((id, say) => {
        engRef.current?.peerSay(id === live.me ? null : id, sayText(say));
        sfx("sticker");
      }),
    [live.me],
  );
  useEffect(
    () =>
      onChat((m) => {
        engRef.current?.peerSay(m.id === live.me ? null : m.id, m.text);
        sfx("sticker");
      }),
    [live.me],
  );
  const playTeam = (id: number) => {
    if (room) sendLevel(id);
    router.push(`/botopia/team/${id}`);
  };

  // Build Lab: the booth and item crates in the Plaza
  const attachBuildLab = useBuildLabPlaza(save, update, (r) => setRewards((x) => [...x, ...r]));
  // Dream Jobs City: the city gate in the Plaza
  const attachJobs = useJobsPlaza();

  const skyRef = useRef<(ev: string, sec?: number) => void>(() => {});
  useEffect(() => {
    skyRef.current = (ev, sec) => {
      if (ev === "start") sfx("skyStart");
      if (ev === "checkpoint") sfx("checkpoint");
      if (ev === "fail") sfx("skyFail");
      if (ev === "finish") sfx("skyFinish");
      if (ev === "armed") setSky({ msg: tx(lang, "สกายรัน! กระโดดขึ้นแท่นแรกเพื่อเริ่มจับเวลา", "Sky Run! Jump onto the first platform to start the timer."), t: null });
      else if (ev === "start") setSky({ msg: "", t: 0 });
      else if (ev === "checkpoint") setSky((s) => ({ ...s, msg: tx(lang, "จุดเช็กพอยต์! ถ้าตก เธอจะกลับมาที่นี่นะ", "Checkpoint! If you fall, you'll come back here.") }));
      else if (ev === "fail") setSky({ msg: tx(lang, "ตกแล้ว! กลับไปที่แท่นสีเขียวแล้วลองอีกครั้งนะ", "You fell! Go back to the green pad to try again."), t: null });
      else if (ev === "finish" && sec !== undefined) {
        setSky({ msg: tx(lang, `เข้าเส้นชัยใน ${sec.toFixed(1)} วินาที!`, `Finished in ${sec.toFixed(1)} s!`), t: null });
        const r = update((s) => finishSkyRun(s, sec));
        reportPlay(`skyrun:${Date.now()}`);
        if (r) setRewards((x) => [...x, ...r]);
      }
    };
  });

  useEffect(() => {
    if (!loaded || !hostRef.current) return;
    const low = (navigator.hardwareConcurrency ?? 8) <= 4;
    const gl = syncGameLang();
    const e = new BotopiaEngine(hostRef.current, { onNear: setNear, onSky: (ev, sec) => skyRef.current(ev, sec) }, low);
    attachBuildLab(e);
    attachJobs(e);
    if (save)
      e.loadHub(
        save.look,
        [
          ...ISLANDS.slice(0, PORTAL_ISLANDS).map((i) => ({ name: i.name, color: i.color, open: islandOpen(save, i.id), soon: !islandReady(i.id) })),
          // Grade Gates: walk in to open the Grade Map at that grade
          ...GRADES.map((g) => ({
            name: gradeLabel(gl, g.id),
            label: `🚪 ${gradeLabel(gl, g.id)}`,
            station: `grade-${g.id}`,
            color: BANDS.find((b) => b.grades.includes(g.id))?.color ?? "#3a0ca3",
            open: g.islands.some((id) => islandOpen(save, id)),
            soon: !g.islands.some(islandReady),
          })),
        ],
        islandsCleared(save),
        parkOf(save.park).id,
      );
    engRef.current = e;
    if (process.env.NODE_ENV !== "production") (window as unknown as { __botopia?: BotopiaEngine }).__botopia = e;
    return () => {
      e.dispose();
      engRef.current = null;
    };
    // the engine is created once the save has loaded; later look changes only recolour (below)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  // a new park is built behind the Plaza as soon as the child picks it
  const park = parkOf(save?.park).id;
  useEffect(() => {
    engRef.current?.setPark(park);
  }, [park]);

  const look = save?.look;
  const lookKey = JSON.stringify(look);
  // in a room, the child sees themself as the others see them (a default look may get room colours)
  const shownLook = (live.me && looks[live.me]) || look;
  const shownKey = JSON.stringify(shownLook);
  useEffect(() => {
    if (shownLook) engRef.current?.setLook(shownLook);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownKey]);

  // play together: once the Avatar Studio closes, the room gets the new clothes (not every try-on)
  const roomLook = JSON.stringify(room?.players.find((p) => p.id === live.me)?.look ?? null);
  useEffect(() => {
    if (!look || roomLook === "null" || panel === "workshop") return;
    if (JSON.stringify(cleanLook(look)) !== JSON.stringify(cleanLook(JSON.parse(roomLook)))) sendLook(look);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lookKey, roomLook, panel]);

  useEffect(() => {
    if (!engRef.current) return;
    engRef.current.paused = panel !== null;
    // the Avatar Studio has its own 3D preview: the Plaza stops drawing behind it
    engRef.current.frozen = panel === "workshop" || panel === "show";
  }, [panel]);

  useEffect(() => {
    if (sky.t === null) return;
    const id = window.setInterval(() => setSky((s) => ({ ...s, t: engRef.current?.skyElapsed() ?? null })), 100);
    return () => window.clearInterval(id);
  }, [sky.t === null]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = (id: string | null) => {
    if (!id) return;
    if (id.startsWith("portal-")) {
      const i = Number(id.slice(7));
      setPanel(save && islandOpen(save, i) ? { island: i } : { locked: i });
    } else if (id === BUILD_STATION) {
      sfx("portal");
      router.push("/botopia/build");
    } else if (id === JOBS_STATION) {
      sfx("portal");
      router.push("/botopia/jobs");
    } else if (id.startsWith("grade-")) {
      sfx("portal");
      router.push(`/botopia/map?grade=${id.slice(6)}`);
    } else setPanel(id as Panel);
  };
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if ((e.key === "e" || e.key === "E" || e.key === "Enter") && panel === null && near) open(near);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  });

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#8fd3ff] select-none" lang={lang}>
      <div ref={hostRef} className="absolute inset-0" />
      {!loaded && <div className="absolute inset-0 flex items-center justify-center text-2xl font-extrabold text-white">{tx(lang, "กำลังโหลด Botopia…", "Loading Botopia…")}</div>}
      {save && (
        <>
          <Hud save={save}>
            {!compact && (
            <div className="pointer-events-auto order-last flex w-full flex-wrap items-center justify-center gap-2 sm:order-none sm:w-auto">
              {(() => {
                const next = continueLevel(save);
                return (
                  next && (
                    <button
                      type="button"
                      onClick={() => {
                        sfx("portal");
                        router.push(`/botopia/level/${next.n}`);
                      }}
                      className="min-h-12 rounded-2xl bg-[#43c463] px-5 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45] active:translate-y-0.5"
                    >
                      {tx(lang, "▶ เล่นต่อ", "▶ Continue")}
                    </button>
                  )
                );
              })()}
              <div className="rounded-2xl bg-[#1d2a36]/80 px-4 py-2 text-sm font-extrabold text-white shadow-lg">{nextGoal(save)}</div>
            </div>
            )}
          </Hud>
          {compact && (
            <>
              <button
                type="button"
                aria-label={tx(lang, "เมนู", "Menu")}
                onClick={() => setPanel("menu")}
                className="absolute left-2 top-16 z-20 flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-white bg-[#1d2a36]/90 text-2xl text-white shadow-lg active:scale-95"
              >
                ☰
              </button>
              {(() => {
                const next = continueLevel(save);
                return (
                  next &&
                  !near &&
                  panel === null && (
                    <div className="absolute inset-x-0 bottom-36 z-20 flex justify-center [@media(max-height:499px)]:bottom-4">
                      <button
                        type="button"
                        onClick={() => {
                          sfx("portal");
                          router.push(`/botopia/level/${next.n}`);
                        }}
                        className="min-h-12 rounded-2xl bg-[#43c463] px-5 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45] active:translate-y-0.5"
                      >
                        {tx(lang, "▶ เล่นต่อ", "▶ Continue")}
                      </button>
                    </div>
                  )
                );
              })()}
            </>
          )}
          <div className="absolute bottom-3 left-3 z-20 flex gap-2 any-pointer-coarse:hidden data-[compact=true]:hidden" data-compact={compact}>
            <Link href="/school" className="rounded-2xl bg-white/92 px-4 py-3 text-sm font-extrabold text-[#1d2a36] shadow-lg">
              🏫 {tx(lang, "โรงเรียน", "School")}
            </Link>
            <button type="button" onClick={() => setPanel("help")} className="rounded-2xl bg-white/92 px-4 py-3 text-sm font-extrabold text-[#1d2a36] shadow-lg">
              {tx(lang, "วิธีเล่น", "How to play")}
            </button>
          </div>
          <div data-compact={compact} className="absolute right-3 top-64 z-20 flex flex-col data-[compact=true]:hidden sm:top-[42%] sm:-translate-y-1/2 items-end gap-1.5 max-h-[78vh] overflow-y-auto any-pointer-coarse:top-auto! any-pointer-coarse:bottom-5! any-pointer-coarse:left-[232px]! any-pointer-coarse:right-[240px]! any-pointer-coarse:translate-y-0! any-pointer-coarse:max-h-none! any-pointer-coarse:flex-row! any-pointer-coarse:flex-wrap! any-pointer-coarse:justify-center! any-pointer-coarse:items-center! any-pointer-coarse:overflow-visible! any-pointer-coarse:[&>*]:px-2.5 any-pointer-coarse:[&>*]:text-[13px]">
            <Link href="/school" className="hidden min-h-11 items-center rounded-2xl bg-white/92 px-4 text-sm font-extrabold text-[#1d2a36] shadow-lg any-pointer-coarse:flex">
              🏫 {tx(lang, "โรงเรียน", "School")}
            </Link>
            <button type="button" onClick={() => setPanel("help")} className="hidden min-h-11 items-center rounded-2xl bg-white/92 px-4 text-sm font-extrabold text-[#1d2a36] shadow-lg any-pointer-coarse:flex">
              {tx(lang, "วิธีเล่น", "How to play")}
            </button>
            <Link href="/botopia/story" className="rounded-2xl bg-gradient-to-r from-[#ff9f1c] to-[#ff5d8f] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              📖 {tx(lang, "เรื่องราว", "Stories")}
            </Link>
            <Link href="/botopia/minigames" className="rounded-2xl bg-gradient-to-r from-[#2ec4a0] to-[#2f6fe0] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🎮 {tx(lang, "มินิเกม", "Mini-games")}
            </Link>
            <Link href="/botopia/create" className="rounded-2xl bg-[#ff7a45] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🛠 {tx(lang, "สร้าง", "Build")}
            </Link>
            <Link href="/botopia/build" className="rounded-2xl bg-gradient-to-r from-[#ff8a1f] to-[#e5383b] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🔧 {tx(lang, "แล็บสร้าง", "Build Lab")}
            </Link>
            <Link href="/botopia/jobs" className="rounded-2xl bg-gradient-to-r from-[#2f6fe0] to-[#7c4dff] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🏙️ {tx(lang, "อาชีพในฝัน", "Dream Jobs")}
            </Link>
            <Link href="/botopia/practice" className="rounded-2xl bg-[#7c4dff] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🎯 {tx(lang, "ฝึกซ้อม", "Practice")}
            </Link>
            <button type="button" onClick={() => setPanel("team")} className="rounded-2xl bg-[#2f6fe0] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🤝 {tx(lang, "ทีม", "Team")}{room ? ` · ${room.players.length}` : ""}
            </button>
            <button type="button" onClick={() => setPanel("family")} className="rounded-2xl bg-[#00a6a6] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🏝️ {tx(lang, "ครอบครัว", "Family")}
            </button>
            <button type="button" onClick={() => setPanel("powers")} className="rounded-2xl bg-gradient-to-r from-[#d6457a] to-[#ffb020] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              ⚡ {tx(lang, "พลัง", "Powers")}
            </button>
            <button type="button" onClick={() => setPanel("parks")} className="rounded-2xl bg-gradient-to-r from-[#00a6d6] to-[#43c463] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🎡 {tx(lang, "สวนสนุก", "Parks")}
            </button>
            <button type="button" onClick={() => setPanel("skills")} className="rounded-2xl bg-white/92 flex min-h-11 items-center px-4 text-sm font-extrabold text-[#1d2a36] shadow-lg">
              📈 {tx(lang, "ทักษะ", "Skills")}
            </button>
            <Link href="/botopia/map" className="rounded-2xl bg-white/92 flex min-h-11 items-center px-4 text-sm font-extrabold text-[#1d2a36] shadow-lg">
              🗺️ {tx(lang, "แผนที่ชั้น", "Grade Map")}
            </Link>
          </div>
          {sky.t !== null && (
            <div className="absolute left-1/2 top-24 z-30 -translate-x-1/2 rounded-2xl bg-[#7c4dff] px-5 py-2 text-3xl font-extrabold tabular-nums text-white shadow-xl">
              {sky.t.toFixed(1)} {tx(lang, "วิ", "s")}
            </div>
          )}
          {sky.msg && panel === null && (
            <div className="absolute inset-x-0 top-40 z-30 flex justify-center px-3">
              <div className="rounded-2xl bg-white/95 px-4 py-2 text-center font-extrabold text-[#1d2a36] shadow-lg">
                {sky.msg}
                {save.skyBest !== null && <span className="ml-2 text-[#7c4dff]">{tx(lang, "ดีที่สุด", "Best")}: {save.skyBest} {tx(lang, "วิ", "s")}</span>}
              </div>
            </div>
          )}
          {near && panel === null && (
            <div className="absolute inset-x-0 bottom-36 z-30 flex justify-center sm:bottom-24 any-pointer-coarse:bottom-32!">
              <button
                type="button"
                onClick={() => open(near)}
                className="botopia-pop rounded-2xl bg-[#ff8a1f] px-6 py-4 text-xl font-extrabold text-white shadow-2xl ring-4 ring-white active:scale-95"
              >
                {STATION_TEXT[near] ? tx(lang, STATION_TEXT[near].th, STATION_TEXT[near].en) : portalText(lang, save, near)}
                <span className="ml-2 hidden rounded-lg bg-white/25 px-2 py-0.5 text-sm sm:inline">E</span>
              </button>
            </div>
          )}
          <TouchControls
            onMove={(x, y) => {
              if (engRef.current) Object.assign(engRef.current.input, { x, y });
            }}
            onJump={(d) => {
              if (engRef.current) engRef.current.input.jump = d;
            }}
            onDash={(d) => {
              if (engRef.current) engRef.current.input.dash = d;
            }}
          />
          <RewardToasts rewards={rewards} />
          <BreakReminder save={save} />
          <HooksBar save={save} update={update} />
          {/* kept mounted (hidden) while a panel is open, so live talk keeps going */}
          {room && (
            <div className={panel === null ? "contents" : "hidden"}>
              <div className="pointer-events-none absolute inset-x-0 top-28 z-30 flex justify-center px-3 sm:top-24">
                <InviteBanner onJoin={(id) => router.push(`/botopia/team/${id}`)} />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-3 z-40 flex flex-col items-center gap-1 px-28">
                <LiveTalk />
                <ChatBox />
                <button
                  type="button"
                  onClick={() => setPanel("show")}
                  className={`pointer-events-auto flex min-h-11 items-center rounded-2xl px-4 text-sm font-extrabold text-white shadow-lg ${room.show ? "animate-pulse bg-[#c13fe0]" : "bg-[#ff5ca8]"}`}
                >
                  👗 {room.show ? tx(lang, "แฟชั่นโชว์เริ่มแล้ว!", "Fashion Show is on!") : tx(lang, "แฟชั่นโชว์", "Fashion Show")}
                </button>
                <span className="rounded-xl bg-[#1d2a36]/75 px-2.5 py-0.5 text-xs font-extrabold text-white">
                  🤝 {tx(lang, "ห้อง", "Room")} {room.code} · {tx(lang, `อยู่ที่นี่ ${room.players.length} คน`, `${room.players.length} here`)}{live.status === "reconnecting" ? tx(lang, " · กำลังเชื่อมต่อใหม่…", " · reconnecting…") : ""}
                </span>
              </div>
            </div>
          )}
          {panel === "team" && (
            <Modal label={tx(lang, "เกาะทีม", "Team Island")} onClose={() => setPanel(null)} wide>
              <TeamPanel save={save} onPlay={playTeam} />
            </Modal>
          )}

          {typeof panel === "object" && panel !== null && "island" in panel && (() => {
            const isl = ISLANDS[panel.island - 1];
            return (
              <Modal label={tx(lang, `ด่านของ ${isl.name}`, `${isl.name} levels`)} onClose={() => setPanel(null)} wide>
                <div className="flex flex-wrap items-baseline justify-between gap-2 pr-12">
                  <h2 className="text-2xl font-extrabold text-[#1d2a36]">
                    {isl.name} <span className="text-base text-[#6b7a88]">· {gradeLabel(lang, isl.gradeId)}</span>
                    {isSideTrail(save, isl.id) && <span className="ml-2 rounded-lg bg-[#fff1c9] px-2 py-0.5 align-middle text-xs font-extrabold text-[#8a6100]">{tx(lang, "ทางแยก", "Side trail")}</span>}
                  </h2>
                  <span className="rounded-xl px-2.5 py-1 text-sm font-extrabold text-white" style={{ background: isl.color }}>
                    ★ {islandStars(save, isl.id)}/15
                  </span>
                </div>
                <p className="text-sm font-bold text-[#6b7a88]">
                  {isl.cs} · {tx(lang, "ไอเดีย AI", "AI idea")}: {isl.ai}
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {isl.levels.map((l) => {
                    const rec = save.levels[l.n];
                    const ok = levelOpen(save, l.n);
                    const lab = l.kind !== "code" && l.kind !== "predict";
                    return (
                      <button
                        key={l.n}
                        type="button"
                        disabled={!ok}
                        onClick={() => {
                          sfx("portal");
                          router.push(`/botopia/level/${l.n}`);
                        }}
                        className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition ${
                          ok ? "border-[#e3e9ef] bg-white hover:-translate-y-0.5 hover:border-[#ff8a1f]" : "border-dashed border-[#d5dde5] bg-[#f4f6f8] opacity-70"
                        }`}
                      >
                        <span
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl font-extrabold text-white ${l.tag === "Boss" ? "bg-[#e5383b]" : lab ? "bg-[#7c4dff]" : "bg-[#43c463]"}`}
                        >
                          {ok ? l.idx : "🔒"}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-extrabold uppercase text-[#6b7a88]">
                            {tagLabel(lang, l.tag)}
                            {lab && (l.kind === "bits" ? tx(lang, " · แล็บบิต", " · Bits lab") : l.kind === "testlab" ? tx(lang, " · แล็บทดสอบ", " · Test Lab") : tx(lang, " · แล็บ AI", " · AI lab"))}
                            {l.kind === "predict" && tx(lang, " · ทำนาย", " · Predict")}
                            {l.kind === "code" && l.python && " · Python"}
                          </span>
                          <span className="block font-extrabold text-[#1d2a36]">{l.title}</span>
                          <span className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#6b7a88]">
                            <StarRow n={rec?.stars ?? 0} size={16} />
                            {rec?.lostGear && <span className="text-[#d4a017]">⚙ {tx(lang, "เฟืองที่หายไป", "Lost Gear")}</span>}
                            {rec?.bestBlocks != null && (l.kind === "code" ? <span>{tx(lang, `ดีที่สุด ${rec.bestBlocks} ${l.py2 ? "บรรทัด" : "บล็อก"} · เป้าหมาย ${l.par}`, `Best ${rec.bestBlocks} ${l.py2 ? "lines" : "blocks"} · par ${l.par}`)}</span> : l.kind === "testlab" ? <span>{tx(lang, `ดีที่สุด ${rec.bestBlocks} การทดสอบ · เป้าหมาย ${l.parCases}`, `Best ${rec.bestBlocks} tests · par ${l.parCases}`)}</span> : <span>{tx(lang, "ดีที่สุด", "Best")} {rec.bestBlocks}%</span>)}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                {(() => {
                  const a = ARENAS[isl.id - 1];
                  if (!a) return null;
                  const open = arenaOpen(save, a.id);
                  const ar = save.arena?.[a.id];
                  return (
                    <button
                      type="button"
                      disabled={!open}
                      onClick={() => {
                        sfx("portal");
                        router.push(`/botopia/arena/${a.id}`);
                      }}
                      className={`mt-3 flex w-full items-center gap-3 rounded-2xl border-4 p-3 text-left transition ${
                        open ? "border-[#e5383b] bg-gradient-to-r from-[#fff0f0] to-white hover:-translate-y-0.5" : "border-dashed border-[#d5dde5] bg-[#f4f6f8] opacity-75"
                      }`}
                    >
                      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${open ? "bg-[#e5383b]" : "bg-[#c9d3dc]"}`}>
                        {open ? a.rival.icon : "🔒"}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-extrabold uppercase text-[#e5383b]">{tx(lang, "⚔ ท้าสนามประลอง · ยากขึ้น!", "⚔ Arena challenge · harder!")}</span>
                        <span className="block font-extrabold text-[#1d2a36]">{a.name}</span>
                        <span className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#6b7a88]">
                          {open ? (
                            <>
                              <StarRow n={ar?.stars ?? 0} size={16} />
                              <span>{tx(lang, "ชิปพลัง", "Power Chips")} · {tx(lang, "คู่แข่งใช้", "rival used")} ⚡{rivalEnergy(a)}</span>
                              {ar?.best != null && <span>· {tx(lang, "ดีที่สุดของเธอ", "your best")} ⚡{ar.best}</span>}
                            </>
                          ) : (
                            <span>{tx(lang, "ชนะบอสเพื่อเปิดสนามประลอง", "Beat the boss to open the Arena")}</span>
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })()}
                <p className="mt-4 text-sm font-bold text-[#6b7a88]">
                  {tx(lang, "ดาว: เล่นด่านให้จบ · ไปให้ถึงเป้าหมายโบนัส · ตอบการ์ด AI ของนาโน", "Stars: finish the level · reach the bonus goal · answer Nano's AI card.")}{" "}
                  {isl.world === 1
                    ? tx(lang, `ชนะบอสเพื่อมอบชิ้นส่วนใหม่ให้นาโน: ${isl.part} เปิดสนามประลอง และปลดล็อกชิปพลังใหม่!`, `Beat the boss to give Nano a new part: ${isl.part}, open the Arena and unlock new Power Chips!`)
                    : `${WORLD_TEXT[isl.world] ? tx(lang, WORLD_TEXT[isl.world].th, WORLD_TEXT[isl.world].en) : ""} ${tx(lang, `ชนะบอสเพื่อรับเหรียญตรา ${isl.badge.name} และเปิดเกาะต่อไป!`, `Beat the boss to earn the ${isl.badge.name} badge and open the next island!`)}`}
                </p>
              </Modal>
            );
          })()}

          {typeof panel === "object" && panel !== null && "locked" in panel && (() => {
            const soon = !islandReady(panel.locked);
            return (
              <Modal label={soon ? tx(lang, "เร็วๆ นี้", "Coming soon") : tx(lang, "เกาะที่ล็อกอยู่", "Locked island")} onClose={() => setPanel(null)}>
                <h2 className="text-2xl font-extrabold text-[#1d2a36]">
                  {ISLANDS[panel.locked - 1]?.name}
                </h2>
                <p className="mt-1 text-sm font-extrabold text-[#7c4dff]">
                  {gradeLabel(lang, ISLANDS[panel.locked - 1]?.gradeId ?? "G4")} · {soon ? tx(lang, "เร็วๆ นี้", "coming soon") : tx(lang, "ล็อกอยู่", "locked")}
                </p>
                <p className="mt-3 text-[#1d2a36]">
                  {ISLANDS[panel.locked - 1]?.cs}. {ISLANDS[panel.locked - 1]?.ai}.
                </p>
                <p className="mt-3 text-sm font-bold text-[#6b7a88]">
                  {lockedHint(save, panel.locked)}
                </p>
                <Link href={`/botopia/map?grade=${ISLANDS[panel.locked - 1]?.gradeId ?? ""}`} className="mt-3 flex min-h-11 items-center justify-center rounded-2xl bg-[#7c4dff] px-4 font-extrabold text-white">
                  🗺️ {tx(lang, "ดูแผนที่ชั้น", "See the Grade Map")}
                </Link>
              </Modal>
            );
          })()}

          {panel === "show" && <FashionShow onClose={() => setPanel(null)} onStudio={() => setPanel("workshop")} />}
          {panel === "workshop" && <AvatarStudio save={save} update={update} onReward={(r) => setRewards((x) => [...x, ...r])} onClose={() => setPanel(null)} />}

          {panel === "trophies" && (
            <Modal label={tx(lang, "ถ้วยรางวัล", "Trophies")} onClose={() => setPanel(null)} wide>
              <Trophies save={save} />
            </Modal>
          )}

          {panel === "family" && (
            <Modal label={tx(lang, "เกาะครอบครัว", "Family Island")} onClose={() => setPanel(null)} wide>
              <FamilyIsland save={save} update={update} />
            </Modal>
          )}

          {(panel === "skills" || panel === "blocks" || panel === "powers") && (
            <Modal label={panel === "skills" ? tx(lang, "ทักษะของฉัน", "My skills") : panel === "powers" ? tx(lang, "พลังโค้ด", "Code Powers") : tx(lang, "บล็อกของฉัน", "My Blocks")} onClose={() => setPanel(null)} wide>
              <div className="mb-3 flex gap-2 pr-12" role="tablist">
                {(
                  [
                    ["powers", tx(lang, "⚡ พลัง", "⚡ Powers")],
                    ["skills", tx(lang, "📈 ทักษะ", "📈 Skills")],
                    ["blocks", tx(lang, `🧰 บล็อกของฉัน (${save.myBlocks?.length ?? 0})`, `🧰 My Blocks (${save.myBlocks?.length ?? 0})`)],
                  ] as const
                ).map(([id, text]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={panel === id}
                    onClick={() => setPanel(id)}
                    className={`min-h-11 rounded-xl px-4 text-sm font-extrabold ${panel === id ? "bg-[#1d2a36] text-white" : "bg-[#eef2f6] text-[#1d2a36]"}`}
                  >
                    {text}
                  </button>
                ))}
              </div>
              {panel === "skills" ? <SkillMap save={save} /> : panel === "powers" ? <PowersPanel save={save} /> : <MyBlocksPanel save={save} update={update} />}
            </Modal>
          )}

          {panel === "menu" && (
            <div className="absolute inset-0 z-40 flex items-end bg-black/35" onClick={() => setPanel(null)}>
              <div
                role="dialog"
                aria-label={tx(lang, "เมนู", "Menu")}
                onClick={(e) => e.stopPropagation()}
                className="botopia-pop max-h-[85%] w-full overflow-y-auto rounded-t-3xl bg-white p-3 pb-5 shadow-2xl"
              >
                <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[#d0d7de]" aria-hidden />
                <div className="grid grid-cols-3 gap-2 landscape:grid-cols-5">
                  {(
                    [
                      ["🛠", tx(lang, "สร้าง", "Build"), "#ffe7dc", () => router.push("/botopia/create")],
                      ["🔧", tx(lang, "แล็บสร้าง", "Build Lab"), "#ffe3d0", () => router.push("/botopia/build")],
                      ["🏙️", tx(lang, "อาชีพในฝัน", "Dream Jobs"), "#e3eaff", () => router.push("/botopia/jobs")],
                      ["🎯", tx(lang, "ฝึกซ้อม", "Practice"), "#ece6ff", () => router.push("/botopia/practice")],
                      ["📖", tx(lang, "หนังสือเรื่องราว", "Story Book"), "#fff1d6", () => router.push("/botopia/story")],
                      ["🎮", tx(lang, "มินิเกม", "Mini-games"), "#e0f5ff", () => router.push("/botopia/minigames")],
                      ["🤝", room ? `${tx(lang, "ทีม", "Team")} · ${room.players.length}` : tx(lang, "ทีม", "Team"), "#e3eeff", () => setPanel("team")],
                      ["🏝️", tx(lang, "ครอบครัว", "Family"), "#dcf5f3", () => setPanel("family")],
                      ["⚡", tx(lang, "พลัง", "Powers"), "#ffe3ee", () => setPanel("powers")],
                      ["🎡", tx(lang, "สวนสนุก", "Parks"), "#dcf5ec", () => setPanel("parks")],
                      ["📈", tx(lang, "ทักษะ", "Skills"), "#eef2f6", () => setPanel("skills")],
                      ["🏫", tx(lang, "โรงเรียน", "School"), "#e8e6ff", () => router.push("/school")],
                      ["🗺️", tx(lang, "แผนที่ชั้น", "Grade Map"), "#eef2f6", () => router.push("/botopia/map")],
                      ["❓", tx(lang, "วิธีเล่น", "How to play"), "#eef2f6", () => setPanel("help")],
                    ] as const
                  ).map(([icon, text, bg, go]) => (
                    <button
                      key={text}
                      type="button"
                      onClick={go}
                      style={{ background: bg }}
                      className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl text-sm font-extrabold text-[#1d2a36] active:scale-95"
                    >
                      <span className="text-3xl" aria-hidden>
                        {icon}
                      </span>
                      {text}
                    </button>
                  ))}
                </div>
                <div className="mt-3 rounded-2xl bg-[#1d2a36] px-4 py-2.5 text-center text-sm font-extrabold text-white">{nextGoal(save)}</div>
                <Link href="/journey" className="mt-2 flex min-h-11 items-center justify-center rounded-2xl bg-[#eef2f6] text-sm font-extrabold text-[#1d2a36]">
                  {tx(lang, "← เส้นทางของฉัน", "← My journey")}
                </Link>
              </div>
            </div>
          )}

          {panel === "parks" && (
            <Modal label={tx(lang, "สวนสนุก", "Parks")} onClose={() => setPanel(null)} wide>
              <ParksPanel
                save={save}
                onPick={(id) => {
                  sfx("portal");
                  update((s) => {
                    s.park = id;
                  });
                  setPanel(null);
                }}
              />
            </Modal>
          )}

          {panel === "daily" && (
            <Modal label={tx(lang, "ภารกิจประจำวัน", "Daily quest")} onClose={() => setPanel(null)}>
              <h2 className="text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "ภารกิจวันนี้", "Today's quest")}</h2>
              <div className={`mt-3 rounded-2xl p-4 ${save.daily.done ? "bg-[#e7f7ea]" : "bg-[#fff6e5]"}`}>
                <div className="text-lg font-extrabold text-[#1d2a36]">{todaysQuest().text}</div>
                <div className="mt-1 text-sm font-bold text-[#6b7a88]">
                  {tx(lang, `รางวัล: +${QUEST_REWARD.xp} XP และ +${QUEST_REWARD.bits} บิต`, `Reward: +${QUEST_REWARD.xp} XP and +${QUEST_REWARD.bits} Bits`)}
                </div>
                <div className="mt-2 font-extrabold">{save.daily.done ? <span className="text-[#43a047]">{tx(lang, "เสร็จแล้ว! เก่งมาก", "Done! Great work.")}</span> : <span className="text-[#ff8a1f]">{tx(lang, "ยังไม่เสร็จ", "Not done yet")}</span>}</div>
              </div>
              <p className="mt-3 text-sm font-bold text-[#6b7a88]">{tx(lang, "ภารกิจเป็นแค่โบนัส ข้ามวันไหนก็ไม่เป็นไร ไม่มีอะไรหายไปเลย", "Quests are just a bonus. Skipping a day is fine and nothing is ever lost.")}</p>
            </Modal>
          )}

          {panel === "help" && (
            <Modal label={tx(lang, "วิธีเล่น", "How to play")} onClose={() => setPanel(null)}>
              <h2 className="text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "วิธีเล่น", "How to play")}</h2>
              <ul className="mt-3 space-y-2 font-bold text-[#1d2a36]">
                <li>{tx(lang, "เดิน: ปุ่ม WASD หรือลูกศร (หรือจอยสติ๊กบนแท็บเล็ต)", "Walk: WASD or arrow keys (or the joystick on a tablet)")}</li>
                <li>{tx(lang, "กระโดด: ปุ่มเว้นวรรค (หรือปุ่มกระโดด)", "Jump: Space (or the Jump button)")}</li>
                <li>{tx(lang, "มองรอบๆ: ลากหน้าจอ ซูม: ใช้ล้อเมาส์", "Look around: drag the screen. Zoom: mouse wheel")}</li>
                <li>{tx(lang, "ใช้ของต่างๆ: เดินเข้าไปใกล้แล้วกด E หรือแตะปุ่มสีส้ม", "Use things: walk up to them and press E or tap the orange button")}</li>
                <li>{tx(lang, "ในด่าน: ต่อโปรแกรมของนาโนด้วยบล็อก (หรือ Python ที่เมืองอัจฉริยะ) แล้วกดเริ่ม", "In a level: build Nano's program with blocks (or Python on Smart City), then press Run")}</li>
                <li>{tx(lang, "พอร์ทัลแรกๆ คือ 20 เกาะคลาสสิก ตั้งแต่บล็อกชั้น 4 ไปจนถึง AI ชั้น 12 (เริ่มเขียน Python ตั้งแต่ชั้น 7)", "The first portals are the 20 classic islands, from Grade 4 blocks up to Grade 12 AI (Python from Grade 7)")}</li>
                <li>{tx(lang, "🚪 ประตูชั้นเรียน (ปีกตะวันออก เหนือทางเดิน): มีหนึ่งประตูต่อหนึ่งชั้น ตั้งแต่ชั้น 1 ถึงมหาวิทยาลัยปี 4 เดินเข้าไปเพื่อดูชั้นนั้นบนแผนที่ชั้น", "🚪 Grade Gates (the east wing, over the walkway): one gate for every grade, from Grade 1 to University Year 4. Walk in to see that grade on the Grade Map")}</li>
                <li>{tx(lang, "🗺️ แผนที่ชั้น: ทุกชั้นและทุกเกาะเรียงตามลำดับ ▶ เล่นต่อ จะพาเธอไปด่านถัดไปเสมอ ทางแยกคือเกาะเสริมไว้ทบทวน เกาะที่เขียนว่า เร็วๆ นี้ ยังสร้างไม่เสร็จนะ", "🗺️ Grade Map: every grade and island in order. ▶ Continue always takes you to your next level. Side trails are optional islands for review. Islands marked \"Coming soon\" are still being built")}</li>
                <li>{tx(lang, "แล็บ AI: สอนนาโนด้วยข้อมูล ตัวอย่าง รางวัล หรือคำสำคัญ แล้วลองทดสอบดู", "AI labs: teach Nano with data, examples, rewards or keywords, then test it")}</li>
                <li>{tx(lang, "แตะแร่ที่เรืองแสงเพื่อขุด และแตะจุดที่เรืองแสงเพื่อสร้าง", "Tap glowing ore to mine it, and tap glowing spots to build")}</li>
                <li>{tx(lang, "สนามประลอง: ชนะบอสของเกาะเพื่อเปิดสนามประลอง ใส่ชิปพลัง (บล็อกคำสั่งสำเร็จรูป) แล้วสู้กับหุ่นยนต์คู่แข่ง", "Arenas: beat an island boss to open its Arena. Equip Power Chips (ready-made command blocks) and beat the rival robot")}</li>
                <li>{tx(lang, "🏙️ เมืองอาชีพในฝัน: เดินผ่านประตูเมืองสีน้ำเงิน เป็นหมอที่คลินิกสัตว์น้อย เป็นนักเคมีที่ห้องแล็บน้ำยา เป็นนักฟิสิกส์ที่สวนอุปกรณ์ เป็นนักวิทยาศาสตร์ที่แล็บป่า หรือเป็นโปรแกรมเมอร์ที่ศูนย์บอท แล้วเก็บดาวอาชีพให้สว่างเลย", "🏙️ Dream Jobs City: walk through the blue city gate. Be a doctor in the Creature Clinic, a chemist in the Potion Lab, a physicist in Gadget Park, a scientist in the Wild Lab or a programmer in the Bot Agency, and light up your career stars")}</li>
                <li>{tx(lang, "🔧 แล็บสร้าง: หา 📦 ลังรอบลานกลางและสวนสนุก แล้วสร้างรถ บ้าน เครื่องบิน หรือยานอวกาศ จากนั้นลองทดสอบดู", "🔧 Build Lab: find 📦 crates around the Plaza and the park, build a car, a house, a plane or a spaceship, then test it")}</li>
                <li>{tx(lang, "🛠 สร้าง: ทำด่านของเธอเองและตั้งกติกา ลองเล่นด้วยโปรแกรม แล้วครอบครัวจะเล่นได้ที่ 🏝️ เกาะครอบครัว", "🛠 Build: make your own level and set its rules. Test it with a program, then your family can play it on 🏝️ Family Island")}</li>
                <li>{tx(lang, "🎮 เกม: เอาด่านของเธอ 2 ถึง 5 ด่านมารวมกับเรื่องราว ครอบครัวจะเล่นตามลำดับเพื่อรับถ้วยรางวัลของเธอ", "🎮 Games: put 2 to 5 of your levels together with a story. Your family plays them in order to win your trophy")}</li>
                <li>{tx(lang, "📈 ทักษะ: ดูว่าเธอเก่งเรื่องอะไรขึ้นบ้าง และรับอุปกรณ์พิเศษตามทักษะ", "📈 Skills: see what you are getting good at, and earn special gear by skill")}</li>
              </ul>
            </Modal>
          )}
        </>
      )}
    </div>
  );
}

function Trophies({ save }: { save: NonNullable<ReturnType<typeof useBotopiaSave>["save"]> }) {
  const lang = useGameLang();
  const r = rankOf(save.xp);
  const lost = LOST_LEVELS.filter((l) => save.levels[l.n]?.lostGear).length;
  return (
    <>
      <h2 className="text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "ถ้วยรางวัล", "Trophies")}</h2>
      <div className="mt-3 rounded-2xl bg-gradient-to-r from-[#7c4dff] to-[#b36bff] p-4 text-white">
        <div className="text-sm font-extrabold opacity-90">{tx(lang, "ระดับ", "Rank")} {r.level}</div>
        <div className="text-2xl font-extrabold">{r.title}</div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/30">
          <div className="h-full rounded-full bg-white" style={{ width: `${Math.round(r.pct * 100)}%` }} />
        </div>
        <div className="mt-1 text-sm font-bold">{r.next ? tx(lang, `อีก ${r.next.xp - save.xp} XP ถึง ${r.next.title}`, `${r.next.xp - save.xp} XP to ${r.next.title}`) : tx(lang, "ระดับสูงสุดแล้ว!", "Highest rank!")}</div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
        {[
          [tx(lang, "ดาว", "Stars"), `${totalStars(save)}/${MAX_STARS}`],
          [tx(lang, "ดาวสนามประลอง", "Arena stars"), `${arenaStars(save)}/${ARENA_MAX_STARS}`],
          [tx(lang, "เฟืองที่หายไป", "Lost Gears"), `${lost + (save.skyGear ? 1 : 0)}/${LOST_LEVELS.length + 1}`],
          [tx(lang, "สกายรันดีที่สุด", "Sky Run best"), save.skyBest !== null ? `${save.skyBest} ${tx(lang, "วิ", "s")}` : "—"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-[#eef2f6] p-3">
            <div className="text-xl font-extrabold text-[#1d2a36]">{v}</div>
            <div className="text-xs font-bold text-[#6b7a88]">{k}</div>
          </div>
        ))}
      </div>
      <ChipCollection save={save} />
      <h3 className="mt-4 font-extrabold text-[#1d2a36]">
        {tx(lang, "เหรียญตรา", "Badges")} {save.badges.length}/{BADGES.length}
      </h3>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {BADGES.map((b) => {
          const got = save.badges.includes(b.id);
          return (
            <div key={b.id} className={`flex items-center gap-2 rounded-2xl p-2 ${got ? "bg-white shadow" : "bg-[#f4f6f8]"}`}>
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-extrabold text-white"
                style={{ background: got ? b.color : "#c9d3dc" }}
              >
                {got ? "✓" : "?"}
              </span>
              <span className="min-w-0">
                <span className={`block text-sm font-extrabold ${got ? "text-[#1d2a36]" : "text-[#8a97a4]"}`}>{b.name}</span>
                <span className="block text-xs font-bold text-[#6b7a88]">{b.how}</span>
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}

function ChipCollection({ save }: { save: NonNullable<ReturnType<typeof useBotopiaSave>["save"]> }) {
  const lang = useGameLang();
  const [open, setOpen] = useState<Chip | null>(null);
  const got = CHIPS.filter((c) => chipUnlocked(save, c)).length;
  return (
    <>
      <h3 className="mt-4 font-extrabold text-[#1d2a36]">
        {tx(lang, "ชิปพลัง", "Power Chips")} {got}/{CHIPS.length}
      </h3>
      <p className="text-xs font-bold text-[#6b7a88]">{tx(lang, "บล็อกคำสั่งสำเร็จรูปสำหรับสนามประลอง ชนะบอสของเกาะเพื่อปลดล็อกเพิ่ม แตะชิปเพื่อดูข้างใน", "Ready-made command blocks for the Arenas. Beat island bosses to unlock more. Tap a chip to look inside.")}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {CHIPS.map((c) => {
          const ok = chipUnlocked(save, c);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setOpen(open?.id === c.id ? null : c)}
              className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-sm font-extrabold ${ok ? "bg-white text-[#1d2a36] shadow" : "bg-[#eef2f6] text-[#8a97a4]"}`}
              aria-label={`${c.name}${ok ? "" : tx(lang, " (ล็อกอยู่)", " (locked)")}`}
            >
              <span aria-hidden>{ok ? c.icon : "🔒"}</span>
              {c.name}
            </button>
          );
        })}
      </div>
      {open && (
        <div className="mt-2">
          <ChipCard chip={open} locked={!chipUnlocked(save, open)} onClose={() => setOpen(null)} />
        </div>
      )}
    </>
  );
}
