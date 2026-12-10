"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BotopiaEngine } from "./engine";
import { BreakReminder, Hud, Modal, RewardToasts, StarRow, TouchControls, useBotopiaSave, usePlayClock, useSoundScene } from "./ui";
import { sfx } from "@/lib/botopia/sound";
import { ISLANDS, LOST_LEVELS, islandReady } from "@/lib/botopia/world";
import { ARENAS, rivalEnergy } from "@/lib/botopia/arena";
import { CHIPS, type Chip } from "@/lib/botopia/chips";
import { ChipCard } from "./Chips";
import { FamilyIsland, SkillMap } from "./FamilyPanels";
import { ChatBox, InviteBanner, TeamPanel } from "./TogetherPanels";
import { onChat, onSay, resumeRoom, sendLevel, sendPose, useTogether } from "@/lib/together/client";
import { sayText } from "@/lib/together/protocol";
import { family, teamStars } from "@/lib/botopia/family";
import {
  BADGES,
  QUEST_REWARD,
  SHOP,
  SKIN_TONES,
  type BotopiaSave,
  type Reward,
  type ShopKind,
  buyItem,
  finishSkyRun,
  isOwned,
  itemLock,
  MAX_STARS,
  ARENA_MAX_STARS,
  arenaOpen,
  arenaStars,
  chipUnlocked,
  islandOpen,
  islandStars,
  islandsCleared,
  levelOpen,
  nextGoal,
  rankOf,
  todaysQuest,
  totalStars,
} from "@/lib/botopia/save";

const STATION_TEXT: Record<string, string> = {
  workshop: "Open the Workshop",
  trophies: "View trophies",
  daily: "Daily quest",
};

type Panel = null | "workshop" | "trophies" | "daily" | "help" | "family" | "skills" | "islands" | "team" | { island: number } | { locked: number };

const WORLD_NAME: Record<number, string> = {
  1: "World 1 · Blocks to Python",
  2: "World 2 · Python",
  3: "World 3 · Algorithms",
  4: "World 4 · AI & Data",
  5: "World 5 · University Year 1 · Foundations",
  6: "World 6 · University Year 2 · Algorithms & Machines",
  7: "World 7 · University Year 3 · Systems & Theory",
  8: "World 8 · University Year 4 · Specialisms & Capstone",
};
const WORLD_TEXT: Record<number, string> = {
  2: "World 2: you type real Python with variables, lists and logic.",
  3: "World 3: real algorithms in Python: functions, recursion, searching, sorting and codes.",
  4: "World 4: dictionaries, recursion, graphs and real machine learning, like a computer science course.",
  5: "World 5 is university Year 1: the same logic, objects, data structures and Big-O that computer science students learn first.",
  6: "World 6 is university Year 2: trees, graphs, clever optimising and how a real computer chip works.",
  7: "World 7 is university Year 3: operating systems, networks, databases, and what computers can never do.",
  8: "World 8 is university Year 4: security, compilers, machine learning and your own capstone project. Finish it to become a Bachelor of Botopia!",
};

/** The button text when you stand at a portal. */
function portalText(save: BotopiaSave, id: number): string {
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
  const [sky, setSky] = useState<{ msg: string; t: number | null }>({ msg: "", t: null });
  const loaded = save !== null;
  const firstVisit = loaded && save.xp === 0 && Object.keys(save.levels).length === 0;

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
  useEffect(() => {
    const e = engRef.current;
    if (!e) return;
    const others = (room?.players ?? []).filter((p) => p.id !== live.me && live.poses[p.id]);
    e.setPeers(others.map((p) => ({ id: p.id, name: `${p.emoji} ${p.name}`, look: p.look, ...live.poses[p.id] })));
  }, [room, live.poses, live.me, loaded]);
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
        if (r) setRewards((x) => [...x, ...r]);
      }
    };
  });

  useEffect(() => {
    if (!loaded || !hostRef.current) return;
    const low = (navigator.hardwareConcurrency ?? 8) <= 4;
    const e = new BotopiaEngine(hostRef.current, { onNear: setNear, onSky: (ev, sec) => skyRef.current(ev, sec) }, low);
    if (save)
      e.loadHub(
        save.look,
        ISLANDS.map((i) => ({ name: i.name, color: i.color, open: islandOpen(save, i.id), soon: !islandReady(i.id) })),
        islandsCleared(save),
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

  const look = save?.look;
  const lookKey = JSON.stringify(look);
  useEffect(() => {
    if (look) engRef.current?.setLook(look);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lookKey]);

  useEffect(() => {
    if (engRef.current) engRef.current.paused = panel !== null;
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
    }
    else setPanel(id as Panel);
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
            <div className="pointer-events-auto order-last flex w-full justify-center sm:order-none sm:w-auto">
              <div className="rounded-2xl bg-[#1d2a36]/80 px-4 py-2 text-sm font-extrabold text-white shadow-lg">{nextGoal(save)}</div>
            </div>
          </Hud>
          <div className="absolute bottom-3 left-3 z-20 flex gap-2 pointer-coarse:bottom-44 pointer-coarse:flex-col pointer-coarse:items-start">
            <Link href="/journey" className="rounded-2xl bg-white/92 px-4 py-3 text-sm font-extrabold text-[#1d2a36] shadow-lg">
              ← AJARN
            </Link>
            <button type="button" onClick={() => setPanel("help")} className="rounded-2xl bg-white/92 px-4 py-3 text-sm font-extrabold text-[#1d2a36] shadow-lg">
              How to play
            </button>
          </div>
          <div className="absolute right-3 top-64 z-20 flex flex-col sm:top-[42%] sm:-translate-y-1/2 items-end gap-1.5">
            <Link href="/botopia/create" className="rounded-2xl bg-[#ff7a45] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🛠 Build
            </Link>
            <button type="button" onClick={() => setPanel("team")} className="rounded-2xl bg-[#2f6fe0] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🤝 Team{room ? ` · ${room.players.length}` : ""}
            </button>
            <button type="button" onClick={() => setPanel("family")} className="rounded-2xl bg-[#00a6a6] flex min-h-11 items-center px-4 text-sm font-extrabold text-white shadow-lg">
              🏝️ Family
            </button>
            <button type="button" onClick={() => setPanel("skills")} className="rounded-2xl bg-white/92 flex min-h-11 items-center px-4 text-sm font-extrabold text-[#1d2a36] shadow-lg">
              📈 Skills
            </button>
            <button type="button" onClick={() => setPanel("islands")} className="rounded-2xl bg-white/92 flex min-h-11 items-center px-4 text-sm font-extrabold text-[#1d2a36] shadow-lg">
              🗺️ Islands
            </button>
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
                {STATION_TEXT[near] ?? portalText(save, Number(near.slice(7)))}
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
          />
          <RewardToasts rewards={rewards} />
          <BreakReminder save={save} />
          {room && panel === null && (
            <>
              <div className="pointer-events-none absolute inset-x-0 top-28 z-30 flex justify-center px-3 sm:top-24">
                <InviteBanner onJoin={(id) => router.push(`/botopia/team/${id}`)} />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-3 z-40 flex flex-col items-center gap-1 px-28">
                <ChatBox />
                <span className="rounded-xl bg-[#1d2a36]/75 px-2.5 py-0.5 text-xs font-extrabold text-white">
                  🤝 Room {room.code} · {room.players.length} here{live.status === "reconnecting" ? " · reconnecting…" : ""}
                </span>
              </div>
            </>
          )}
          {panel === "team" && (
            <Modal label="Team Island" onClose={() => setPanel(null)} wide>
              <TeamPanel save={save} onPlay={playTeam} />
            </Modal>
          )}

          {firstVisit && panel === null && !near && !room && (
            <div className="absolute inset-x-0 bottom-20 z-20 flex justify-center px-3 pointer-coarse:bottom-auto pointer-coarse:top-40">
              <div className="max-w-xs rounded-2xl bg-white/95 px-3 py-2 text-center text-sm font-bold text-[#1d2a36] shadow-xl">
                Welcome to Botopia! Walk to the <span className="text-[#2cc767]">glowing green portal</span> to start your first mission.
                <div className="mt-1 text-xs text-[#6b7a88]">Move: WASD / arrows or the joystick · Jump: Space · Look around: drag</div>
              </div>
            </div>
          )}

          {typeof panel === "object" && panel !== null && "island" in panel && (() => {
            const isl = ISLANDS[panel.island - 1];
            return (
              <Modal label={`${isl.name} levels`} onClose={() => setPanel(null)} wide>
                <div className="flex flex-wrap items-baseline justify-between gap-2 pr-12">
                  <h2 className="text-2xl font-extrabold text-[#1d2a36]">
                    Island {isl.id} · {isl.name}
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
                    const lab = l.kind !== "code";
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
                            {lab && " · AI lab"}
                            {l.kind === "code" && l.python && " · Python"}
                          </span>
                          <span className="block font-extrabold text-[#1d2a36]">{l.title}</span>
                          <span className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#6b7a88]">
                            <StarRow n={rec?.stars ?? 0} size={16} />
                            {rec?.lostGear && <span className="text-[#d4a017]">⚙ Lost Gear</span>}
                            {rec?.bestBlocks != null && (l.kind === "code" ? <span>Best {rec.bestBlocks} {l.py2 ? "lines" : "blocks"} · par {l.par}</span> : <span>Best {rec.bestBlocks}%</span>)}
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
                    : `${WORLD_TEXT[isl.world]} Beat the boss to earn the ${isl.badge.name} badge${islandReady(isl.id + 1) ? " and open the next island" : ""}!`}
                </p>
              </Modal>
            );
          })()}

          {panel === "islands" && (
            <Modal label="All islands" onClose={() => setPanel(null)} wide>
              <h2 className="pr-12 text-2xl font-extrabold text-[#1d2a36]">🗺️ Islands</h2>
              <p className="text-sm font-bold text-[#6b7a88]">Tap an island to see its levels. You can also walk to its portal in the plaza.</p>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((w) => {
                const list = ISLANDS.filter((i) => i.world === w);
                if (!list.length) return null;
                return (
                  <section key={w} className="mt-4">
                    <h3 className="text-sm font-extrabold uppercase text-[#7c4dff]">{WORLD_NAME[w]}</h3>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {list.map((isl) => {
                        const ok = islandOpen(save, isl.id);
                        const soon = !islandReady(isl.id);
                        return (
                          <button
                            key={isl.id}
                            type="button"
                            onClick={() => setPanel(ok ? { island: isl.id } : { locked: isl.id })}
                            className={`flex min-h-12 items-center gap-3 rounded-2xl border-2 p-2 text-left ${ok ? "border-transparent bg-[#f4f6f8] hover:-translate-y-0.5" : `border-dashed border-[#d5dde5] ${soon ? "opacity-50" : "opacity-70"}`}`}
                          >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-extrabold text-white" style={{ background: ok ? isl.color : soon ? "#c9d3dc" : "#9aa7b6" }}>
                              {ok ? isl.id : soon ? "🚧" : "🔒"}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-extrabold text-[#1d2a36]">{isl.name}</span>
                              <span className="block text-xs font-bold text-[#6b7a88]">
                                {isl.grade} · {soon ? "Coming soon" : `★ ${islandStars(save, isl.id)}/15`}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </Modal>
          )}

          {typeof panel === "object" && panel !== null && "locked" in panel && (() => {
            const soon = !islandReady(panel.locked);
            return (
              <Modal label={soon ? "Coming soon" : "Locked island"} onClose={() => setPanel(null)}>
                <h2 className="text-2xl font-extrabold text-[#1d2a36]">
                  Island {panel.locked} · {ISLANDS[panel.locked - 1]?.name}
                </h2>
                <p className="mt-1 text-sm font-extrabold text-[#7c4dff]">
                  {ISLANDS[panel.locked - 1]?.grade} · {soon ? "coming soon" : "locked"}
                </p>
                <p className="mt-3 text-[#1d2a36]">
                  {ISLANDS[panel.locked - 1]?.cs}. {ISLANDS[panel.locked - 1]?.ai}.
                </p>
                <p className="mt-3 text-sm font-bold text-[#6b7a88]">
                  {soon
                    ? "Our builders are still making this island's levels. Its portal will open here as soon as it is ready."
                    : `To open it: beat the boss of ${ISLANDS[panel.locked - 2]?.name}.`}
                </p>
              </Modal>
            );
          })()}

          {panel === "workshop" && <Workshop save={save} update={update} onReward={(r) => setRewards((x) => [...x, ...r])} onClose={() => setPanel(null)} />}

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

          {panel === "skills" && (
            <Modal label="My skills" onClose={() => setPanel(null)} wide>
              <SkillMap save={save} />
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
                <li>World 2 (the row in front of the statue): after Smart City, type real Python with variables, lists, logic and even a learning neuron</li>
                <li>World 3 (the row next to where you start) and World 4 (the west wing): algorithms, recursion, dictionaries, graphs and machine learning, up to high-school computer science</li>
                <li>Worlds 5-8 (the 🎓 University wing in the east, over the walkway): university computer science, one world for each year. Islands marked &quot;Coming soon&quot; are still being built</li>
                <li>🗺️ Islands: see every island and jump straight to its levels</li>
                <li>AI labs: teach Nano with data, examples, rewards or keywords, then test it</li>
                <li>Tap glowing ore to mine it, and tap glowing spots to build</li>
                <li>Arenas: beat an island boss to open its Arena. Equip Power Chips (ready-made command blocks) and beat the rival robot</li>
                <li>🛠 Build: make your own level. Test it with a program, then your family can play it on 🏝️ Family Island</li>
                <li>📈 Skills: see what you are getting good at, and earn special gear by skill</li>
              </ul>
            </Modal>
          )}
        </>
      )}
    </div>
  );
}

const TABS: Array<{ kind: ShopKind | "skin"; label: string }> = [
  { kind: "hat", label: "Hats" },
  { kind: "shirt", label: "Shirts" },
  { kind: "pants", label: "Pants" },
  { kind: "hair", label: "Hair" },
  { kind: "skin", label: "Skin" },
  { kind: "nano", label: "Nano paint" },
  { kind: "eyes", label: "Nano eyes" },
];

function Workshop({
  save,
  update,
  onReward,
  onClose,
}: {
  save: NonNullable<ReturnType<typeof useBotopiaSave>["save"]>;
  update: ReturnType<typeof useBotopiaSave>["update"];
  onReward: (r: Reward[]) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<ShopKind | "skin">("hat");
  const [msg, setMsg] = useState("");
  const [team] = useState(() => teamStars(family(save)));
  return (
    <Modal label="Workshop" onClose={onClose} wide>
      <div className="flex flex-wrap items-center justify-between gap-2 pr-12">
        <h2 className="text-2xl font-extrabold text-[#1d2a36]">Workshop</h2>
        <span className="rounded-xl bg-[#e3faf4] px-3 py-1 font-extrabold text-[#12866c]">◆ {save.bits} Bits</span>
      </div>
      <p className="text-sm font-bold text-[#6b7a88]">Earn Bits by playing. Everything here is bought with Bits only, never real money.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.kind}
            type="button"
            onClick={() => setTab(t.kind)}
            className={`min-h-11 rounded-xl px-3 py-2 text-sm font-extrabold ${tab === t.kind ? "bg-[#1d2a36] text-white" : "bg-[#eef2f6] text-[#1d2a36]"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {tab === "skin"
          ? SKIN_TONES.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Skin tone ${c}`}
                onClick={() => update((s) => (s.look.skin = c))}
                className={`flex h-16 items-center justify-center rounded-2xl border-4 ${save.look.skin === c ? "border-[#ff8a1f]" : "border-transparent"}`}
                style={{ background: c }}
              />
            ))
          : SHOP.filter((i) => i.kind === tab).map((item) => {
              const owned = isOwned(save, item, team);
              const lock = itemLock(save, item, team);
              const kind = item.kind as keyof typeof save.look;
              const worn = save.look[kind] === item.value;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (lock)
                      return setMsg(
                        item.team ? `Team gear: your family needs ${lock.replace("Team ", "")} stars together (now ★${team}).` : `Skill gear: reach ${lock} to earn it. Bits can't buy it!`,
                      );
                    if (!owned) {
                      const r = update((s) => buyItem(s, item));
                      if (r === null) return setMsg(`You need ${item.price - save.bits} more Bits. Play levels to earn them!`);
                      if (r) onReward(r);
                      setMsg(`You bought the ${item.name}!`);
                    }
                    update((s) => (s.look[kind] = item.value));
                  }}
                  className={`flex flex-col items-center gap-1 rounded-2xl border-4 p-2 text-center ${worn ? "border-[#ff8a1f] bg-[#fff6e5]" : "border-[#eef2f6] bg-white"}`}
                >
                  {item.kind === "hat" ? (
                    <span className="flex h-10 items-center text-sm font-extrabold text-[#1d2a36]">{item.name}</span>
                  ) : (
                    <span className="h-10 w-10 rounded-xl border-2 border-black/10" style={{ background: item.value }} />
                  )}
                  {item.kind !== "hat" && <span className="text-xs font-bold text-[#1d2a36]">{item.name}</span>}
                  <span className={`text-xs font-extrabold ${owned ? "text-[#43a047]" : "text-[#12866c]"}`}>
                    {worn ? "Wearing" : owned ? (item.skill ? "Earned ✓" : item.team ? "Team ✓" : "Owned") : lock ? `🔒 ${lock}` : `◆ ${item.price}`}
                  </span>
                </button>
              );
            })}
      </div>
      {msg && <p className="mt-3 font-extrabold text-[#7c4dff]">{msg}</p>}
      <p className="mt-2 text-xs font-bold text-[#6b7a88]">Close the Workshop to see your new look in the world.</p>
    </Modal>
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
