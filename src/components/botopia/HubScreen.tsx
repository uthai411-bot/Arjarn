"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BotopiaEngine } from "./engine";
import { BreakReminder, Hud, Modal, RewardToasts, StarRow, TouchControls, useBotopiaSave, useCompact, usePlayClock, useSoundScene } from "./ui";
import { sfx } from "@/lib/botopia/sound";
import { ISLANDS, LOST_LEVELS, gradeName, islandReady } from "@/lib/botopia/world";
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

const STATION_TEXT: Record<string, string> = {
  workshop: "Open the Avatar Studio",
  trophies: "View trophies",
  daily: "Daily quest",
  [BUILD_STATION]: "🔧 Open the Build Lab",
  [JOBS_STATION]: "🏙️ Enter Dream Jobs City",
};

/** the coach greets once per visit, not every time the Plaza opens */
let greeted = false;

type Panel = null | "workshop" | "trophies" | "daily" | "help" | "family" | "skills" | "blocks" | "powers" | "team" | "parks" | "menu" | "show" | { island: number } | { locked: number };

const WORLD_TEXT: Record<number, string> = {
  2: "Grades 7-8: you type real Python with variables, lists and logic.",
  3: "Grades 9-10: real algorithms in Python: functions, recursion, searching, sorting and codes.",
  4: "Grades 11-12: dictionaries, recursion, graphs and real machine learning, like a computer science course.",
};

/** The Plaza keeps one portal for each of the 20 first islands; the east wing holds one Grade Gate per grade. */
const PORTAL_ISLANDS = 20;

/** The button text when you stand at a portal or a Grade Gate. */
function portalText(save: BotopiaSave, station: string): string {
  if (station.startsWith("grade-")) return `🗺️ ${gradeName(station.slice(6))} map`;
  const id = Number(station.slice(7));
  const name = ISLANDS[id - 1]?.name;
  if (!islandReady(id)) return `🚧 ${name}: coming soon`;
  return `${islandOpen(save, id) ? "Enter" : "🔒"} ${name}`;
}

export default function HubScreen() {
  const router = useRouter();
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
  const firstVisit = loaded && save.xp === 0 && Object.keys(save.levels).length === 0;
  // the first-visit tip: small, closable, and gone by itself after 15 seconds so it never blocks the view
  const [hintClosed, setHintClosed] = useState(false);
  useEffect(() => {
    if (!firstVisit || hintClosed) return;
    const t = window.setTimeout(() => setHintClosed(true), 15000);
    return () => window.clearTimeout(t);
  }, [firstVisit, hintClosed]);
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
      if (ev === "armed") setSky({ msg: "Sky Run! Jump onto the first platform to start the timer.", t: null });
      else if (ev === "start") setSky({ msg: "", t: 0 });
      else if (ev === "checkpoint") setSky((s) => ({ ...s, msg: "Checkpoint! If you fall, you'll come back here." }));
      else if (ev === "fail") setSky({ msg: "You fell! Go back to the green pad to try again.", t: null });
      else if (ev === "finish" && sec !== undefined) {
        setSky({ msg: `Finished in ${sec.toFixed(1)} s!`, t: null });
        const r = update((s) => finishSkyRun(s, sec));
        reportPlay(`skyrun:${Date.now()}`);
        if (r) setRewards((x) => [...x, ...r]);
      }
    };
  });

  useEffect(() => {
    if (!loaded || !hostRef.current) return;
    const low = (navigator.hardwareConcurrency ?? 8) <= 4;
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
            name: gradeName(g.id),
            label: `🚪 ${gradeName(g.id)}`,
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
    <div className="fixed inset-0 overflow-hidden bg-[#8fd3ff] select-none" lang="en">
      <div ref={hostRef} className="absolute inset-0" />
      {!loaded && <div className="absolute inset-0 flex items-center justify-center text-2xl font-extrabold text-white">Loading Botopia…</div>}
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
                      ▶ Continue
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
                aria-label="Menu"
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
                        ▶ Continue
                      </button>
                    </div>
                  )
                );
              })()}
            </>
          )}
          <div className="absolute bottom-3 left-3 z-20 flex gap-2 pointer-coarse:bottom-44 pointer-coarse:flex-col pointer-coarse:items-start data-[compact=true]:hidden" data-compact={compact}>
            <Link href="/school" className="rounded-2xl bg-white/92 px-4 py-3 text-sm font-extrabold text-[#1d2a36] shadow-lg">
              🏫 School
            </Link>
            <button type="button" onClick={() => setPanel("help")} className="rounded-2xl bg-white/92 px-4 py-3 text-sm font-extrabold text-[#1d2a36] shadow-lg">
              How to play
            </button>
          </div>
          <div data-compact={compact} className="absolute right-3 top-64 z-20 flex flex-col data-[compact=true]:hidden sm:top-[42%] sm:-translate-y-1/2 items-end gap-1.5">
            <Link href="/botopia/create" className="rounded-2xl bg-[#ff7a45] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🛠 Build
            </Link>
            <Link href="/botopia/build" className="rounded-2xl bg-gradient-to-r from-[#ff8a1f] to-[#e5383b] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🔧 Build Lab
            </Link>
            <Link href="/botopia/jobs" className="rounded-2xl bg-gradient-to-r from-[#2f6fe0] to-[#7c4dff] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🏙️ Dream Jobs
            </Link>
            <Link href="/botopia/practice" className="rounded-2xl bg-[#7c4dff] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🎯 Practice
            </Link>
            <button type="button" onClick={() => setPanel("team")} className="rounded-2xl bg-[#2f6fe0] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🤝 Team{room ? ` · ${room.players.length}` : ""}
            </button>
            <button type="button" onClick={() => setPanel("family")} className="rounded-2xl bg-[#00a6a6] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🏝️ Family
            </button>
            <button type="button" onClick={() => setPanel("powers")} className="rounded-2xl bg-gradient-to-r from-[#d6457a] to-[#ffb020] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              ⚡ Powers
            </button>
            <button type="button" onClick={() => setPanel("parks")} className="rounded-2xl bg-gradient-to-r from-[#00a6d6] to-[#43c463] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🎡 Parks
            </button>
            <button type="button" onClick={() => setPanel("skills")} className="rounded-2xl bg-white/92 flex min-h-11 items-center px-4 text-sm font-extrabold text-[#1d2a36] shadow-lg">
              📈 Skills
            </button>
            <Link href="/botopia/map" className="rounded-2xl bg-white/92 flex min-h-11 items-center px-4 text-sm font-extrabold text-[#1d2a36] shadow-lg">
              🗺️ Grade Map
            </Link>
          </div>
          {sky.t !== null && (
            <div className="absolute left-1/2 top-24 z-30 -translate-x-1/2 rounded-2xl bg-[#7c4dff] px-5 py-2 text-3xl font-extrabold tabular-nums text-white shadow-xl">
              {sky.t.toFixed(1)} s
            </div>
          )}
          {sky.msg && panel === null && (
            <div className="absolute inset-x-0 top-40 z-30 flex justify-center px-3">
              <div className="rounded-2xl bg-white/95 px-4 py-2 text-center font-extrabold text-[#1d2a36] shadow-lg">
                {sky.msg}
                {save.skyBest !== null && <span className="ml-2 text-[#7c4dff]">Best: {save.skyBest} s</span>}
              </div>
            </div>
          )}
          {near && panel === null && (
            <div className="absolute inset-x-0 bottom-36 z-30 flex justify-center sm:bottom-24">
              <button
                type="button"
                onClick={() => open(near)}
                className="botopia-pop rounded-2xl bg-[#ff8a1f] px-6 py-4 text-xl font-extrabold text-white shadow-2xl ring-4 ring-white active:scale-95"
              >
                {STATION_TEXT[near] ?? portalText(save, near)}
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
                  👗 {room.show ? "Fashion Show is on!" : "Fashion Show"}
                </button>
                <span className="rounded-xl bg-[#1d2a36]/75 px-2.5 py-0.5 text-xs font-extrabold text-white">
                  🤝 Room {room.code} · {room.players.length} here{live.status === "reconnecting" ? " · reconnecting…" : ""}
                </span>
              </div>
            </div>
          )}
          {panel === "team" && (
            <Modal label="Team Island" onClose={() => setPanel(null)} wide>
              <TeamPanel save={save} onPlay={playTeam} />
            </Modal>
          )}

          {firstVisit && !hintClosed && panel === null && !near && !room && (
            <div className="pointer-events-none absolute inset-x-0 bottom-20 z-20 flex justify-center px-3 pointer-coarse:bottom-52 [@media(max-height:499px)]:bottom-auto [@media(max-height:499px)]:top-16">
              <div className="pointer-events-auto relative max-w-xs rounded-2xl bg-white/90 py-1.5 pl-3 pr-9 text-center text-xs font-bold text-[#1d2a36] shadow-lg sm:text-sm">
                Tap <span className="text-[#2cc767]">▶ Continue</span> for your first mission, or walk to a glowing portal.
                <div className="mt-0.5 text-[11px] text-[#6b7a88] pointer-coarse:hidden">Move: WASD / arrows · Jump: Space · Look around: drag</div>
                <div className="mt-0.5 hidden text-[11px] text-[#6b7a88] pointer-coarse:block">Move: joystick · Look around: drag</div>
                <button
                  type="button"
                  aria-label="Close the tip"
                  onClick={() => setHintClosed(true)}
                  className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-base text-[#6b7a88] active:bg-black/10"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {typeof panel === "object" && panel !== null && "island" in panel && (() => {
            const isl = ISLANDS[panel.island - 1];
            return (
              <Modal label={`${isl.name} levels`} onClose={() => setPanel(null)} wide>
                <div className="flex flex-wrap items-baseline justify-between gap-2 pr-12">
                  <h2 className="text-2xl font-extrabold text-[#1d2a36]">
                    {isl.name} <span className="text-base text-[#6b7a88]">· {gradeName(isl.gradeId)}</span>
                    {isSideTrail(save, isl.id) && <span className="ml-2 rounded-lg bg-[#fff1c9] px-2 py-0.5 align-middle text-xs font-extrabold text-[#8a6100]">Side trail</span>}
                  </h2>
                  <span className="rounded-xl px-2.5 py-1 text-sm font-extrabold text-white" style={{ background: isl.color }}>
                    ★ {islandStars(save, isl.id)}/15
                  </span>
                </div>
                <p className="text-sm font-bold text-[#6b7a88]">
                  {isl.cs} · AI idea: {isl.ai}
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
                            {l.tag}
                            {lab && (l.kind === "bits" ? " · Bits lab" : l.kind === "testlab" ? " · Test Lab" : " · AI lab")}
                            {l.kind === "predict" && " · Predict"}
                            {l.kind === "code" && l.python && " · Python"}
                          </span>
                          <span className="block font-extrabold text-[#1d2a36]">{l.title}</span>
                          <span className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#6b7a88]">
                            <StarRow n={rec?.stars ?? 0} size={16} />
                            {rec?.lostGear && <span className="text-[#d4a017]">⚙ Lost Gear</span>}
                            {rec?.bestBlocks != null && (l.kind === "code" ? <span>Best {rec.bestBlocks} {l.py2 ? "lines" : "blocks"} · par {l.par}</span> : l.kind === "testlab" ? <span>Best {rec.bestBlocks} tests · par {l.parCases}</span> : <span>Best {rec.bestBlocks}%</span>)}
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
                        <span className="block text-xs font-extrabold uppercase text-[#e5383b]">⚔ Arena challenge · harder!</span>
                        <span className="block font-extrabold text-[#1d2a36]">{a.name}</span>
                        <span className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#6b7a88]">
                          {open ? (
                            <>
                              <StarRow n={ar?.stars ?? 0} size={16} />
                              <span>Power Chips · rival used ⚡{rivalEnergy(a)}</span>
                              {ar?.best != null && <span>· your best ⚡{ar.best}</span>}
                            </>
                          ) : (
                            <span>Beat the boss to open the Arena</span>
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })()}
                <p className="mt-4 text-sm font-bold text-[#6b7a88]">
                  Stars: finish the level · reach the bonus goal · answer Nano&apos;s AI card.{" "}
                  {isl.world === 1
                    ? `Beat the boss to give Nano a new part: ${isl.part}, open the Arena and unlock new Power Chips!`
                    : `${WORLD_TEXT[isl.world] ?? ""} Beat the boss to earn the ${isl.badge.name} badge and open the next island!`}
                </p>
              </Modal>
            );
          })()}

          {typeof panel === "object" && panel !== null && "locked" in panel && (() => {
            const soon = !islandReady(panel.locked);
            return (
              <Modal label={soon ? "Coming soon" : "Locked island"} onClose={() => setPanel(null)}>
                <h2 className="text-2xl font-extrabold text-[#1d2a36]">
                  {ISLANDS[panel.locked - 1]?.name}
                </h2>
                <p className="mt-1 text-sm font-extrabold text-[#7c4dff]">
                  {gradeName(ISLANDS[panel.locked - 1]?.gradeId ?? "G4")} · {soon ? "coming soon" : "locked"}
                </p>
                <p className="mt-3 text-[#1d2a36]">
                  {ISLANDS[panel.locked - 1]?.cs}. {ISLANDS[panel.locked - 1]?.ai}.
                </p>
                <p className="mt-3 text-sm font-bold text-[#6b7a88]">
                  {lockedHint(save, panel.locked)}
                </p>
                <Link href={`/botopia/map?grade=${ISLANDS[panel.locked - 1]?.gradeId ?? ""}`} className="mt-3 flex min-h-11 items-center justify-center rounded-2xl bg-[#7c4dff] px-4 font-extrabold text-white">
                  🗺️ See the Grade Map
                </Link>
              </Modal>
            );
          })()}

          {panel === "show" && <FashionShow onClose={() => setPanel(null)} onStudio={() => setPanel("workshop")} />}
          {panel === "workshop" && <AvatarStudio save={save} update={update} onReward={(r) => setRewards((x) => [...x, ...r])} onClose={() => setPanel(null)} />}

          {panel === "trophies" && (
            <Modal label="Trophies" onClose={() => setPanel(null)} wide>
              <Trophies save={save} />
            </Modal>
          )}

          {panel === "family" && (
            <Modal label="Family Island" onClose={() => setPanel(null)} wide>
              <FamilyIsland save={save} update={update} />
            </Modal>
          )}

          {(panel === "skills" || panel === "blocks" || panel === "powers") && (
            <Modal label={panel === "skills" ? "My skills" : panel === "powers" ? "Code Powers" : "My Blocks"} onClose={() => setPanel(null)} wide>
              <div className="mb-3 flex gap-2 pr-12" role="tablist">
                {(
                  [
                    ["powers", "⚡ Powers"],
                    ["skills", "📈 Skills"],
                    ["blocks", `🧰 My Blocks (${save.myBlocks?.length ?? 0})`],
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
                aria-label="Menu"
                onClick={(e) => e.stopPropagation()}
                className="botopia-pop max-h-[85%] w-full overflow-y-auto rounded-t-3xl bg-white p-3 pb-5 shadow-2xl"
              >
                <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[#d0d7de]" aria-hidden />
                <div className="grid grid-cols-3 gap-2 landscape:grid-cols-5">
                  {(
                    [
                      ["🛠", "Build", "#ffe7dc", () => router.push("/botopia/create")],
                      ["🔧", "Build Lab", "#ffe3d0", () => router.push("/botopia/build")],
                      ["🏙️", "Dream Jobs", "#e3eaff", () => router.push("/botopia/jobs")],
                      ["🎯", "Practice", "#ece6ff", () => router.push("/botopia/practice")],
                      ["🤝", room ? `Team · ${room.players.length}` : "Team", "#e3eeff", () => setPanel("team")],
                      ["🏝️", "Family", "#dcf5f3", () => setPanel("family")],
                      ["⚡", "Powers", "#ffe3ee", () => setPanel("powers")],
                      ["🎡", "Parks", "#dcf5ec", () => setPanel("parks")],
                      ["📈", "Skills", "#eef2f6", () => setPanel("skills")],
                      ["🏫", "School", "#e8e6ff", () => router.push("/school")],
                      ["🗺️", "Grade Map", "#eef2f6", () => router.push("/botopia/map")],
                      ["❓", "How to play", "#eef2f6", () => setPanel("help")],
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
                  ← My journey
                </Link>
              </div>
            </div>
          )}

          {panel === "parks" && (
            <Modal label="Parks" onClose={() => setPanel(null)} wide>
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
            <Modal label="Daily quest" onClose={() => setPanel(null)}>
              <h2 className="text-2xl font-extrabold text-[#1d2a36]">Today&apos;s quest</h2>
              <div className={`mt-3 rounded-2xl p-4 ${save.daily.done ? "bg-[#e7f7ea]" : "bg-[#fff6e5]"}`}>
                <div className="text-lg font-extrabold text-[#1d2a36]">{todaysQuest().text}</div>
                <div className="mt-1 text-sm font-bold text-[#6b7a88]">
                  Reward: +{QUEST_REWARD.xp} XP and +{QUEST_REWARD.bits} Bits
                </div>
                <div className="mt-2 font-extrabold">{save.daily.done ? <span className="text-[#43a047]">Done! Great work.</span> : <span className="text-[#ff8a1f]">Not done yet</span>}</div>
              </div>
              <p className="mt-3 text-sm font-bold text-[#6b7a88]">Quests are just a bonus. Skipping a day is fine and nothing is ever lost.</p>
            </Modal>
          )}

          {panel === "help" && (
            <Modal label="How to play" onClose={() => setPanel(null)}>
              <h2 className="text-2xl font-extrabold text-[#1d2a36]">How to play</h2>
              <ul className="mt-3 space-y-2 font-bold text-[#1d2a36]">
                <li>Walk: WASD or arrow keys (or the joystick on a tablet)</li>
                <li>Jump: Space (or the Jump button)</li>
                <li>Look around: drag the screen. Zoom: mouse wheel</li>
                <li>Use things: walk up to them and press E or tap the orange button</li>
                <li>In a level: build Nano&apos;s program with blocks (or Python on Smart City), then press Run</li>
                <li>The first portals are the 20 classic islands, from Grade 4 blocks up to Grade 12 AI (Python from Grade 7)</li>
                <li>🚪 Grade Gates (the east wing, over the walkway): one gate for every grade, from Grade 1 to University Year 4. Walk in to see that grade on the Grade Map</li>
                <li>🗺️ Grade Map: every grade and island in order. ▶ Continue always takes you to your next level. Side trails are optional islands for review. Islands marked &quot;Coming soon&quot; are still being built</li>
                <li>AI labs: teach Nano with data, examples, rewards or keywords, then test it</li>
                <li>Tap glowing ore to mine it, and tap glowing spots to build</li>
                <li>Arenas: beat an island boss to open its Arena. Equip Power Chips (ready-made command blocks) and beat the rival robot</li>
                <li>🏙️ Dream Jobs City: walk through the blue city gate. Be a doctor in the Creature Clinic, a chemist in the Potion Lab, a physicist in Gadget Park, a scientist in the Wild Lab or a programmer in the Bot Agency, and light up your career stars</li>
                <li>🔧 Build Lab: find 📦 crates around the Plaza and the park, build a car, a house, a plane or a spaceship, then test it</li>
                <li>🛠 Build: make your own level and set its rules. Test it with a program, then your family can play it on 🏝️ Family Island</li>
                <li>🎮 Games: put 2 to 5 of your levels together with a story. Your family plays them in order to win your trophy</li>
                <li>📈 Skills: see what you are getting good at, and earn special gear by skill</li>
              </ul>
            </Modal>
          )}
        </>
      )}
    </div>
  );
}

function Trophies({ save }: { save: NonNullable<ReturnType<typeof useBotopiaSave>["save"]> }) {
  const r = rankOf(save.xp);
  const lost = LOST_LEVELS.filter((l) => save.levels[l.n]?.lostGear).length;
  return (
    <>
      <h2 className="text-2xl font-extrabold text-[#1d2a36]">Trophies</h2>
      <div className="mt-3 rounded-2xl bg-gradient-to-r from-[#7c4dff] to-[#b36bff] p-4 text-white">
        <div className="text-sm font-extrabold opacity-90">Rank {r.level}</div>
        <div className="text-2xl font-extrabold">{r.title}</div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/30">
          <div className="h-full rounded-full bg-white" style={{ width: `${Math.round(r.pct * 100)}%` }} />
        </div>
        <div className="mt-1 text-sm font-bold">{r.next ? `${r.next.xp - save.xp} XP to ${r.next.title}` : "Highest rank!"}</div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
        {[
          ["Stars", `${totalStars(save)}/${MAX_STARS}`],
          ["Arena stars", `${arenaStars(save)}/${ARENA_MAX_STARS}`],
          ["Lost Gears", `${lost + (save.skyGear ? 1 : 0)}/${LOST_LEVELS.length + 1}`],
          ["Sky Run best", save.skyBest !== null ? `${save.skyBest} s` : "—"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-[#eef2f6] p-3">
            <div className="text-xl font-extrabold text-[#1d2a36]">{v}</div>
            <div className="text-xs font-bold text-[#6b7a88]">{k}</div>
          </div>
        ))}
      </div>
      <ChipCollection save={save} />
      <h3 className="mt-4 font-extrabold text-[#1d2a36]">
        Badges {save.badges.length}/{BADGES.length}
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
  const [open, setOpen] = useState<Chip | null>(null);
  const got = CHIPS.filter((c) => chipUnlocked(save, c)).length;
  return (
    <>
      <h3 className="mt-4 font-extrabold text-[#1d2a36]">
        Power Chips {got}/{CHIPS.length}
      </h3>
      <p className="text-xs font-bold text-[#6b7a88]">Ready-made command blocks for the Arenas. Beat island bosses to unlock more. Tap a chip to look inside.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {CHIPS.map((c) => {
          const ok = chipUnlocked(save, c);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setOpen(open?.id === c.id ? null : c)}
              className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-sm font-extrabold ${ok ? "bg-white text-[#1d2a36] shadow" : "bg-[#eef2f6] text-[#8a97a4]"}`}
              aria-label={`${c.name}${ok ? "" : " (locked)"}`}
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
