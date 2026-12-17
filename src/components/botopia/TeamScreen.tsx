"use client";

// Team Island: two robots, Nano and Bolt, each with its own program, on one map. One child can build
// both programs; in a Play-together room each child drives one robot from their own tablet, and the
// run starts on every tablet when both drivers press Ready.
//   ★ both robots reach their flags (with every gear)   ★ both programs together use par blocks or fewer

import { coach } from "@/lib/botopia/voice";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BotopiaEngine } from "./engine";
import CodePanel from "./CodePanel";
import { ChatBox, Spinner } from "./TogetherPanels";
import LiveTalk from "./LiveTalk";
import {
  Hud,
  Modal,
  Recap,
  RewardToasts,
  StopHere,
  TouchControls,
  nextClass,
  playedEnough,
  useBotopiaSave,
  usePlayClock,
  useSoundScene,
} from "./ui";
import { sfx } from "@/lib/botopia/sound";
import { type CodeLevel, type Cell, type ParsedLevel, avatarStart } from "@/lib/botopia/levels";
import { CMD_LABEL } from "@/lib/botopia/levels";
import {
  type Block,
  type Program,
  countBlocks,
  emptyProgram,
  parsePython,
  toPython,
} from "@/lib/botopia/program";
import {
  BOT_COLORS,
  BOT_NAMES,
  parseTeam,
  runTeam,
  teamBlocks,
  type TeamResult,
} from "@/lib/botopia/team";
import { TEAM_COUNT, TEAM_LEVELS_TH, teamLevel } from "@/lib/botopia/team-levels";
import { type Lang, tx, useGameLang } from "@/lib/botopia/lang";
import {
  type Look,
  type Reward,
  completeTeamLevel,
  islandsCleared,
  teamOpen,
} from "@/lib/botopia/save";
import {
  clearError,
  onRun,
  resumeRoom,
  sendLevel,
  sendProg,
  sendReady,
  sendSeat,
  useTogether,
} from "@/lib/together/client";
import { roomLooks } from "@/lib/together/protocol";
import { reportCoding } from "@/lib/schedule/events";

const BOT_TH = ["นาโน", "โบลต์"] as const;

const boltLook = (l: Look): Look => ({
  ...l,
  nano: "#5a9bff",
  eyes: "#ffd23f",
});

/** Free land next to the player's start, nearest first: where teammates' avatars stand on Team Island. */
function besideSpots(bots: [ParsedLevel, ParsedLevel], n: number): Cell[] {
  const lv = bots[0];
  const me = avatarStart(lv);
  const blocked = [...lv.trees, ...lv.walls, ...lv.rocks, ...lv.ore, ...lv.build, me, lv.flag, ...bots.flatMap((b) => [b.nano, b.flag])];
  const spots: Array<Cell & { d: number }> = [];
  for (let z = 0; z < lv.d; z++)
    for (let x = 0; x < lv.w; x++)
      if ((lv.h[z]?.[x] ?? 0) > 0 && !blocked.some((c) => c.x === x && c.z === z))
        spots.push({ x, z, d: Math.abs(x - me.x) + Math.abs(z - me.z) });
  return spots.sort((a, b) => a.d - b.d).slice(0, n);
}

function parseOr(text: string): Program {
  try {
    return text.trim() ? parsePython(text) : emptyProgram();
  } catch {
    return emptyProgram();
  }
}

const CMD_TH: Record<string, string> = { F: "เดินหน้า", L: "เลี้ยวซ้าย", R: "เลี้ยวขวา", J: "กระโดดไปข้างหน้า", M: "ขุด", Z: "รอ" };

/** A teammate's program, read-only (it updates live while they build it). */
function ProgramView({
  prog,
  active,
  lang,
}: {
  prog: Program;
  active: string | null;
  lang: Lang;
}) {
  const rows: Array<{ b: Block; path: string; depth: number }> = [];
  const walk = (list: Block[], id: string, depth: number) =>
    list.forEach((b, i) => {
      const path = `${id}:${i}`;
      rows.push({ b, path, depth });
      if (b.k === "rep") walk(b.body, `${path}/b`, depth + 1);
    });
  walk(prog.main, "m", 0);
  if (!rows.length)
    return (
      <p className="p-2 text-center text-sm font-bold text-[#8a97a4]">
        {tx(lang, "ยังไม่มีบล็อก", "No blocks yet.")}
      </p>
    );
  return (
    <ol className="space-y-1">
      {rows.map(({ b, path, depth }) => (
        <li
          key={path}
          className={`rounded-lg px-2 py-1 text-sm font-extrabold text-white ${active === path ? "ring-4 ring-[#ffd23f]" : ""}`}
          style={{
            marginLeft: depth * 16,
            background:
              b.k === "rep"
                ? "#f0a020"
                : b.k === "act"
                  ? b.c === "Z"
                    ? "#5b6b7a"
                    : b.c === "J"
                      ? "#ef7d14"
                      : b.c === "F"
                        ? "#3d6fe0"
                        : "#7c4dff"
                  : "#d6457a",
          }}
        >
          {b.k === "rep"
            ? tx(lang, `ทำซ้ำ ${b.n} ครั้ง`, `Repeat ${b.n} times`)
            : b.k === "act"
              ? lang === "th"
                ? CMD_TH[b.c]
                : CMD_LABEL[b.c]
              : tx(lang, "บล็อก", "Block")}
        </li>
      ))}
    </ol>
  );
}

export default function TeamScreen({ id }: { id: number }) {
  const router = useRouter();
  const lang = useGameLang();
  const def = teamLevel(id)!;
  const dt = TEAM_LEVELS_TH[id];
  const bn = (i: 0 | 1) => tx(lang, BOT_TH[i], BOT_NAMES[i]);
  const team = useMemo(() => parseTeam(def), [def]);
  const { save, update } = useBotopiaSave();
  useSoundScene(1, def.theme ?? "meadow", false, save);
  usePlayClock(update);
  const hostRef = useRef<HTMLDivElement>(null);
  const engRef = useRef<BotopiaEngine | null>(null);
  const loaded = save !== null;

  const live = useTogether();
  const room = live.room;
  const me = live.me;
  const inRoom = !!room && room.team.level === id;
  const seats = useMemo<[string | null, string | null]>(
    () => room?.team.seats ?? [null, null],
    [room],
  );
  const nameOf = (pid: string | null) =>
    room?.players.find((p) => p.id === pid);
  /** robots this tablet drives: both when playing alone */
  const mine = useMemo<Array<0 | 1>>(
    () => (inRoom ? ([0, 1] as const).filter((i) => seats[i] === me) : [0, 1]),
    [inRoom, seats, me],
  );

  const [progs, setProgs] = useState<[Program, Program]>([
    emptyProgram(),
    emptyProgram(),
  ]);
  const progsRef = useRef(progs);
  useEffect(() => {
    progsRef.current = progs;
  }, [progs]);
  const [tab, setTab] = useState<0 | 1>(0);
  const [running, setRunning] = useState(false);
  const [active, setActive] = useState<[string | null, string | null]>([
    null,
    null,
  ]);
  const [fail, setFail] = useState<{
    msg: string;
    bot: 0 | 1;
    path: string | null;
  } | null>(null);
  const [fast, setFast] = useState(false);
  const [intro, setIntro] = useState(true);
  const [won, setWon] = useState<{ blocks: number; rewards: Reward[] } | null>(
    null,
  );
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [recap, setRecap] = useState(false);
  const [ready, setReadyState] = useState(false);
  const sendTimer = useRef<Array<ReturnType<typeof setTimeout> | null>>([
    null,
    null,
  ]);

  // back from another page with a room open: pick it up again
  useEffect(() => {
    void resumeRoom();
  }, []);
  // a room with no level yet plays this one. Never take over a room that already plays another
  // level: two children on different team levels used to switch the room back and forth many times
  // a second (wiping seats and rebuilding the 3D scene on every tablet), so nothing could be pressed.
  // Switching levels is a button press now (the banner below).
  const roomLevel = room?.team.level ?? null;
  const claimed = useRef<string | null>(null);
  useEffect(() => {
    if (!room || roomLevel !== null || claimed.current === `${room.code}:${id}`) return;
    claimed.current = `${room.code}:${id}`;
    sendLevel(id);
  }, [room, roomLevel, id]);
  const otherLevel = room && roomLevel !== null && roomLevel !== id ? teamLevel(roomLevel) : null;
  const roomBusy = !!room && room.team.seats.some(Boolean);

  // every child as their own avatar; in a room each robot wears its driver's robot colours
  const looks = useMemo(() => roomLooks(room?.players ?? []), [room]);
  const myLook = (inRoom && me && looks[me]) || save?.look;
  const nanoLook = (inRoom && seats[0] && looks[seats[0]]) || myLook;
  const boltDriver = inRoom && seats[1] ? looks[seats[1]] : undefined;
  const botLook = myLook && (boltDriver && boltDriver.nano !== nanoLook?.nano ? boltDriver : boltLook(boltDriver ?? myLook));
  const looksKey = JSON.stringify([myLook, nanoLook, botLook]);

  const names: [string, string] = [0, 1].map((i) => {
    const p = inRoom ? nameOf(seats[i]) : null;
    return p ? `${BOT_NAMES[i]} · ${p.name}` : BOT_NAMES[i];
  }) as [string, string];
  const namesKey = names.join("|");

  useEffect(() => {
    if (!save || !hostRef.current) return;
    const low = (navigator.hardwareConcurrency ?? 8) <= 4;
    const e = new BotopiaEngine(hostRef.current, {}, low);
    engRef.current = e;
    if (process.env.NODE_ENV !== "production") (window as unknown as { __botopia?: BotopiaEngine }).__botopia = e;
    return () => {
      e.dispose();
      engRef.current = null;
    };
    // built once the save is ready
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  useEffect(() => {
    const e = engRef.current;
    if (!e || !save) return;
    e.setParts(islandsCleared(save));
    if (!myLook || !botLook) return;
    e.loadLevel(team.bots[0], myLook, {
      placed: new Set(),
      mined: new Set(),
      lostTaken: true,
      theme: def.theme ?? "meadow",
      swarm: [team.bots[1]],
      team: {
        buttons: team.buttons,
        gates: team.gates,
        botLook,
        names,
        nanoLook,
      },
    });
    // rebuilt when the drivers' names or looks change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, team, namesKey, looksKey]);

  // the other children in the room stand next to the player, each in their own look
  const peersKey = JSON.stringify(
    inRoom ? room.players.filter((p) => p.id !== me).map((p) => [p.id, p.emoji, p.name, looks[p.id]]) : [],
  );
  useEffect(() => {
    const e = engRef.current;
    if (!e) return;
    const others = inRoom ? room.players.filter((p) => p.id !== me) : [];
    const spots = besideSpots(team.bots, others.length);
    const lv = team.bots[0];
    e.setPeers(
      others.flatMap((p, i) => {
        const c = spots[i];
        if (!c) return [];
        return [{ id: p.id, name: `${p.emoji} ${p.name}`, look: looks[p.id] ?? p.look, x: c.x + 0.5, y: lv.h[c.z][c.x], z: c.z + 0.5, yaw: 0 }];
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, team, peersKey]);

  useEffect(() => {
    if (engRef.current) engRef.current.paused = intro || won !== null;
  }, [intro, won]);

  const play = async (p: [Program, Program], rewarded: boolean) => {
    const e = engRef.current;
    if (!e) return;
    setFail(null);
    const r: TeamResult = runTeam(team, p, 300, lang);
    if (!r.frames.length)
      return setFail({ msg: r.message, bot: r.bot ?? 0, path: null });
    setRunning(true);
    sfx("run");
    e.resetNano();
    const finished = await e.playTeam(r.frames, fast ? 260 : 520, (bot, path) =>
      setActive((a) => (bot === 0 ? [path, a[1]] : [a[0], path])),
    );
    setActive([null, null]);
    setRunning(false);
    if (!finished) return;
    if (!r.win) {
      sfx("oops");
      return setFail({
        msg: r.message,
        bot: r.bot ?? 0,
        path: r.failPath ?? null,
      });
    }
    sfx("win");
    window.setTimeout(() => coach("win"), 500);
    reportCoding(`team:${id}`);
    const blocks = teamBlocks(p);
    const out = rewarded
      ? (update((s) => completeTeamLevel(s, id, blocks, def.par, TEAM_COUNT)) ??
        [])
      : [];
    setRewards((x) => [...x, ...out]);
    window.setTimeout(() => setWon({ blocks, rewards: out }), 700);
  };
  const playRef = useRef(play);
  useEffect(() => {
    playRef.current = play;
  });

  // a run started by the room: everyone (drivers and watchers) plays the same programs
  useEffect(
    () =>
      onRun((ev) => {
        if (ev.level !== id) return;
        setReadyState(false);
        const p: [Program, Program] = [
          parseOr(ev.progs[0]),
          parseOr(ev.progs[1]),
        ];
        void playRef.current(p, mine.length > 0);
      }),
    [id, mine.length],
  );

  // the teammate's program, as the room has it
  const shown: [Program, Program] = [0, 1].map((i) =>
    inRoom && !mine.includes(i as 0 | 1)
      ? parseOr(room!.team.progs[i])
      : progs[i],
  ) as [Program, Program];

  const change = (i: 0 | 1, p: Program) => {
    setProgs((x) => (i === 0 ? [p, x[1]] : [x[0], p]));
    setFail(null);
    setReadyState(false);
    if (!running) engRef.current?.resetNano();
    if (inRoom) {
      const t = sendTimer.current;
      if (t[i]) clearTimeout(t[i]!);
      t[i] = setTimeout(() => sendProg(i, toPython(p)), 300);
    }
  };

  // the seat being asked for right now: the button shows a spinner until the server answers
  const [seatBusy, setSeatBusy] = useState<0 | 1 | null>(null);
  const takeSeat = async (i: 0 | 1, take: boolean) => {
    if (seatBusy !== null) return;
    setSeatBusy(i);
    try {
      await sendSeat(i, take);
    } finally {
      setSeatBusy(null);
    }
    if (take) sendProg(i, toPython(progsRef.current[i]));
    if (take) setTab(i);
  };

  // leaving the level gives the robots back
  useEffect(
    () => () => {
      for (const i of [0, 1] as const)
        if (mine.includes(i) && inRoom) void sendSeat(i, false);
    },
    // only on leaving the page
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const run = () => {
    if (running) return;
    if (!inRoom) return void play(progs, true);
    // in a room the server starts the run once both drivers are ready (instantly if you drive both)
    const next = !ready;
    setReadyState(next);
    if (next) sfx("ready");
    sendReady(next);
  };

  const stop = () => {
    engRef.current?.resetNano();
    setRunning(false);
    setActive([null, null]);
  };

  const level = useMemo(
    () =>
      ({
        palette: def.palette,
        par: def.par,
        conds: [],
      }) as unknown as CodeLevel,
    [def],
  );
  const rec = save?.team?.[id];
  const total = teamBlocks(shown);
  const otherReady = inRoom
    ? ([0, 1] as const)
        .filter((i) => !mine.includes(i))
        .every((i) => room!.team.ready[i])
    : false;
  const waitingFor = inRoom ? ([0, 1] as const).filter((i) => !seats[i]) : [];
  const runLabel = !inRoom
    ? tx(lang, "▶ เริ่มทั้งสองตัว", "▶ Run both robots")
    : waitingFor.length
      ? tx(lang, "รอคนขับ…", "Waiting for a driver…")
      : ready
        ? tx(lang, "✓ พร้อมแล้ว! (แตะเพื่อยกเลิก)", "✓ Ready! (tap to undo)")
        : tx(lang, "▶ ฉันพร้อมแล้ว", "▶ I'm ready");
  const locked = save !== null && !teamOpen(save, id) && !inRoom;

  if (!save) return <div className="fixed inset-0 bg-[#8fd3ff]" />;
  if (locked)
    return (
      <div
        className="fixed inset-0 flex items-center justify-center bg-[#8fd3ff] p-4"
        lang={lang}
      >
        <div className="max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
          <h1 className="text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "ล็อกอยู่", "Locked")}</h1>
          <p className="mt-2 font-bold text-[#6b7a88]">
            {id === 1
              ? tx(lang, "ผ่านเกาะต้นอ่อนก่อน (ด่าน 1 ถึง 5)", "Finish Sprout Isle first (levels 1 to 5).")
              : tx(lang, `ผ่านด่านทีม ${id - 1} ก่อน`, `Finish Team level ${id - 1} first.`)}
          </p>
          <Link
            href="/botopia#team"
            className="mt-4 inline-block rounded-2xl bg-[#2f6fe0] px-5 py-3 font-extrabold text-white"
          >
            {tx(lang, "กลับไปลานกลาง", "Back to the Plaza")}
          </Link>
        </div>
      </div>
    );

  const seatButton = (i: 0 | 1) => {
    const holder = seats[i];
    const p = nameOf(holder);
    const isMe = holder === me;
    return (
      <button
        key={i}
        type="button"
        disabled={running || (!!holder && !isMe) || seatBusy !== null}
        aria-busy={seatBusy === i}
        onClick={() => void takeSeat(i, !isMe)}
        className="min-h-11 flex-1 rounded-xl px-3 py-2 text-sm font-extrabold text-white shadow disabled:opacity-60"
        style={{ background: BOT_COLORS[i] }}
      >
        {seatBusy === i ? (
          <Spinner label={isMe ? tx(lang, "กำลังออก…", "Leaving…") : tx(lang, "กำลังนั่งที่…", "Taking seat…")} />
        ) : isMe
          ? tx(lang, `เธอขับ${bn(i)} ✓`, `You drive ${BOT_NAMES[i]} ✓`)
          : holder
            ? tx(lang, `${p?.emoji ?? ""} ${p?.name ?? tx(lang, "ใครบางคน", "Someone")} ขับ${bn(i)}`, `${p?.emoji ?? ""} ${p?.name ?? "Someone"} drives ${BOT_NAMES[i]}`)
            : tx(lang, `ขับ${bn(i)}`, `Drive ${BOT_NAMES[i]}`)}
      </button>
    );
  };

  return (
    <div
      className="fixed inset-0 flex flex-col overflow-hidden bg-[#8fd3ff] select-none lg:flex-row"
      lang={lang}
    >
      <div className="relative min-h-0 flex-1">
        <div ref={hostRef} className="absolute inset-0" />
        <Hud save={save}>
          <div className="pointer-events-auto order-last flex w-full justify-center gap-2 sm:order-none sm:w-auto">
            <Link
              href="/botopia#team"
              className="rounded-2xl bg-white/92 px-4 py-2 text-sm font-extrabold text-[#1d2a36] shadow-lg"
            >
              {tx(lang, "← ลานกลาง", "← Plaza")}
            </Link>
            <button
              type="button"
              onClick={() => setIntro(true)}
              className="rounded-2xl bg-[#2f6fe0]/95 px-4 py-2 text-sm font-extrabold text-white shadow-lg"
            >
              {tx(lang, `ทีม ${id}. ${dt.nameTh}`, `Team ${id}. ${def.name}`)}
            </button>
          </div>
        </Hud>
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
      </div>

      <section
        aria-label={tx(lang, "โปรแกรมของหุ่นยนต์", "Robot programs")}
        className="flex h-[52%] w-full shrink-0 flex-col gap-2 overflow-y-auto border-t-4 border-[#1d2a36] bg-[#f4f7fb] p-3 lg:h-full lg:w-[440px] lg:border-l-4 lg:border-t-0 lg:p-4"
      >
        {room && (
          <div className="rounded-2xl bg-[#e8f0ff] p-2 text-sm font-bold text-[#1d2a36]">
            <div className="mb-1 flex items-center justify-between">
              <span>{tx(lang, "🤝 ห้อง", "🤝 Room")} {room.code}</span>
              <span className="text-xs text-[#6b7a88]">
                {live.status === "reconnecting"
                  ? tx(lang, "กำลังเชื่อมต่อใหม่…", "Reconnecting…")
                  : tx(lang, `อยู่ที่นี่ ${room.players.length} คน`, `${room.players.length} here`)}
              </span>
            </div>
            {inRoom && (
              <div className="flex gap-2">
                {([0, 1] as const).map(seatButton)}
              </div>
            )}
            {live.error && (
              <p
                className="mt-1 rounded-xl bg-[#fff0f0] px-2 py-1.5 text-sm font-bold text-[#8c1d1f]"
                role="status"
                onClick={clearError}
              >
                {live.error}
              </p>
            )}
            {otherLevel && (
              <div className="mt-1 rounded-xl bg-white p-2" role="status">
                <p className="text-sm font-extrabold text-[#1d2a36]">
                  {tx(lang, `ห้องของเธอกำลังเล่นทีม ${otherLevel.id}: ${TEAM_LEVELS_TH[otherLevel.id]?.nameTh ?? otherLevel.name}`, `Your room is playing Team ${otherLevel.id}: ${otherLevel.name}.`)}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => router.push(`/botopia/team/${otherLevel.id}`)}
                    className="min-h-11 flex-1 rounded-xl bg-[#2f6fe0] px-3 text-sm font-extrabold text-white shadow"
                  >
                    {tx(lang, `ไปที่ทีม ${otherLevel.id}`, `Go to Team ${otherLevel.id}`)}
                  </button>
                  <button
                    type="button"
                    disabled={roomBusy}
                    onClick={() => sendLevel(id)}
                    className="min-h-11 flex-1 rounded-xl bg-white px-3 text-sm font-extrabold text-[#2f6fe0] shadow ring-2 ring-[#2f6fe0] disabled:opacity-50"
                  >
                    {tx(lang, `เล่นทีม ${id} แทน`, `Play Team ${id} instead`)}
                  </button>
                </div>
                {roomBusy && <p className="mt-1 text-xs font-bold text-[#6b7a88]">{tx(lang, "มีคนกำลังขับอยู่ที่นั่น สลับได้เมื่อเขาเล่นเสร็จ หรือไปเล่นด้วยกันก็ได้", "Someone is driving there. Switch when they are done, or join them.")}</p>}
              </div>
            )}
            <div className="mt-2 flex flex-wrap items-start justify-center gap-2">
              <LiveTalk up={false} />
              <ChatBox up={false} />
            </div>
          </div>
        )}
        <div
          className="flex gap-2"
          role="tablist"
          aria-label={tx(lang, "โปรแกรมของหุ่นยนต์ตัวไหน", "Which robot's program")}
        >
          {([0, 1] as const).map((i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={tab === i}
              onClick={() => setTab(i)}
              className={`min-h-11 flex-1 rounded-xl px-3 text-base font-extrabold ${tab === i ? "text-white shadow" : "bg-white text-[#1d2a36]"}`}
              style={tab === i ? { background: BOT_COLORS[i] } : undefined}
            >
              {i === 0 ? "🔴" : "🔵"} {bn(i)} · {countBlocks(shown[i])}
            </button>
          ))}
        </div>
        <p className="text-xs font-extrabold text-[#6b7a88]">
          {tx(lang, `ทั้งสองโปรแกรม: ${total} บล็อก · ค่ามาตรฐาน ${def.par}`, `Both programs: ${total} blocks · par ${def.par}`)}{" "}
          {total > 0 && total <= def.par && "★"}
        </p>
        {([0, 1] as const).map((i) => (
          <div
            key={i}
            className={
              tab === i ? "flex min-h-0 flex-1 flex-col gap-2" : "hidden"
            }
          >
            {mine.includes(i) ? (
              <CodePanel
                level={level}
                running={running}
                active={active[i]}
                failPath={fail?.bot === i ? fail.path : null}
                onRun={run}
                onStop={stop}
                onEdit={() => {}}
                onChange={(p) => change(i, p)}
                initial={progs[i]}
                runLabel={runLabel}
                bot={BOT_NAMES[i]}
                fast={fast}
                setFast={setFast}
                noPar
              />
            ) : (
              <div className="rounded-2xl bg-white p-2 shadow-inner">
                <div className="mb-1 text-xs font-extrabold uppercase text-[#6b7a88]">
                  {seats[i]
                    ? tx(lang, `${nameOf(seats[i])?.name ?? tx(lang, "เพื่อนร่วมทีม", "Your teammate")} กำลังสร้างโปรแกรมของ${bn(i)}`, `${nameOf(seats[i])?.name ?? "Your teammate"} is building ${BOT_NAMES[i]}'s program`)
                    : tx(lang, `ยังไม่มีใครขับ${bn(i)}`, `Nobody drives ${BOT_NAMES[i]} yet`)}
                </div>
                <ProgramView prog={shown[i]} active={active[i]} lang={lang} />
                {inRoom && !seats[i] && (
                  <button
                    type="button"
                    onClick={() => void takeSeat(i, true)}
                    className="mt-2 w-full rounded-xl py-2 font-extrabold text-white"
                    style={{ background: BOT_COLORS[i] }}
                  >
                    {tx(lang, `ขับ${bn(i)}ด้วย`, `Drive ${BOT_NAMES[i]} too`)}
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
        {inRoom && mine.length === 0 && (
          <p className="text-sm font-bold text-[#6b7a88]">
            {tx(lang, "เธอกำลังดูอยู่ แตะหุ่นยนต์ที่ว่างด้านบนเพื่อขับได้เลย", "You are watching. Tap a free robot above to drive it.")}
          </p>
        )}
        {inRoom && mine.length > 0 && mine.length < 2 && !waitingFor.length && (
          <p className="text-sm font-bold text-[#6b7a88]">
            {otherReady
              ? tx(lang, "เพื่อนร่วมทีมพร้อมแล้ว! กดพร้อมเพื่อเริ่ม", "Your teammate is ready! Press Ready to run.")
              : tx(lang, "เมื่อพร้อมกันทั้งคู่ หุ่นยนต์จะวิ่งบนทุกแท็บเล็ต", "When you are both ready, the robots run on every tablet.")}
          </p>
        )}
        {fail && (
          <div
            className="rounded-2xl border-2 border-[#e5383b] bg-[#fff0f0] p-3 text-sm font-bold text-[#8c1d1f]"
            role="status"
          >
            {fail.msg}
          </div>
        )}
        {rec?.done && (
          <p className="text-xs font-bold text-[#6b7a88]">
            {tx(lang, "ดีที่สุดของเธอ:", "Your best:")} {"★".repeat(rec.stars)}
            {"☆".repeat(2 - rec.stars)} · {rec.best} {tx(lang, "บล็อก", "blocks")}
          </p>
        )}
      </section>

      {intro && (
        <Modal label={tx(lang, "ด่านทีม", "Team level")} onClose={() => setIntro(false)}>
          <span className="inline-block rounded-lg bg-[#2f6fe0] px-2 py-0.5 text-xs font-extrabold uppercase text-white">
            {tx(lang, `เกาะทีม ${id}`, `Team Island ${id}`)}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-[#1d2a36]">
            {tx(lang, dt.nameTh, def.name)}
          </h1>
          <p className="mt-2 font-bold text-[#1d2a36]">{tx(lang, dt.missionTh, def.mission)}</p>
          <p className="mt-2 rounded-2xl bg-[#e8f0ff] p-3 text-sm font-bold text-[#1d3f8a]">
            💡 {tx(lang, dt.learnTh, def.learn)}
          </p>
          <ul className="mt-3 space-y-1 text-sm font-bold text-[#1d2a36]">
            <li>
              {tx(lang, "🔴 นาโนไปที่ธงสีแดง 🔵 โบลต์ไปที่ธงสีน้ำเงิน", "🔴 Nano goes to the red flag. 🔵 Bolt goes to the blue flag.")}
            </li>
            {team.gates.length > 0 && (
              <li>{tx(lang, "🟡 ประตูจะเปิดตอนที่มีหุ่นยนต์ยืนบนปุ่ม", "🟡 A gate is open while a robot stands on a button.")}</li>
            )}
            <li>{tx(lang, `★ หุ่นยนต์ทั้งสองถึงบ้าน · ★ รวมกัน ${def.par} บล็อกหรือน้อยกว่า`, `★ Both robots home · ★ ${def.par} blocks or fewer in total`)}</li>
          </ul>
          <p className="mt-2 text-sm font-bold text-[#6b7a88]">
            {tx(lang, "เคล็ดลับ:", "Tip:")} {tx(lang, dt.tipTh ?? def.tip, def.tip)}
          </p>
          {room && inRoom && (
            <div className="mt-3 flex gap-2">
              {([0, 1] as const).map(seatButton)}
            </div>
          )}
          <button
            type="button"
            onClick={() => setIntro(false)}
            className="mt-4 w-full rounded-2xl bg-[#2f6fe0] py-3 text-xl font-extrabold text-white shadow-[0_4px_0_#1d4fb0]"
          >
            {tx(lang, "ไปกันเลย!", "Let's go!")}
          </button>
        </Modal>
      )}

      {won && (
        <Modal label={tx(lang, "จบด่านทีม", "Team level finished")}>
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-[#1d2a36]">
              {tx(lang, "ทำงานเป็นทีมสุดยอด!", "Teamwork!")}
            </h2>
            <div className="mt-2 flex justify-center gap-2 text-6xl">
              {[true, won.blocks <= def.par].map((ok, i) => (
                <span
                  key={i}
                  className="botopia-star"
                  style={{
                    color: ok ? "#ffb020" : "#d5dde5",
                    animationDelay: `${i * 0.25}s`,
                  }}
                  aria-hidden
                >
                  ★
                </span>
              ))}
            </div>
            <p className="mt-2 font-bold text-[#1d2a36]">
              {tx(lang, `หุ่นยนต์ทั้งสองถึงแล้วด้วย ${won.blocks} บล็อก`, `Both robots made it with ${won.blocks} blocks`)}
              {won.blocks <= def.par
                ? "!"
                : tx(lang, ` ค่ามาตรฐานคือ ${def.par} ลองหาทางที่สั้นกว่านี้ได้ไหม?`, `. Par is ${def.par}: can you find a shorter way?`)}
            </p>
          </div>
          {won.rewards.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {won.rewards.map((r, i) => (
                <span
                  key={i}
                  className="rounded-xl bg-[#f0ebff] px-3 py-1 text-sm font-extrabold text-[#5530c4]"
                >
                  {r.kind === "badge" ? `${tx(lang, "เหรียญตรา", "Badge")}: ${r.text}` : r.text}
                </span>
              ))}
            </div>
          )}
          <StopHere save={save} onStop={() => setRecap(true)} />
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {id < TEAM_COUNT ? (
              <button
                type="button"
                className={nextClass(playedEnough(save))}
                onClick={() => {
                  if (inRoom) sendLevel(id + 1);
                  router.push(`/botopia/team/${id + 1}`);
                }}
              >
                {tx(lang, "ด่านทีมต่อไป", "Next team level")}
              </button>
            ) : (
              <Link
                href="/botopia#team"
                className={nextClass(playedEnough(save))}
              >
                {tx(lang, "กลับไปลานกลาง", "Back to the Plaza")}
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                setWon(null);
                stop();
              }}
              className="rounded-2xl bg-white py-3 text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]"
            >
              {tx(lang, "เล่นอีกครั้ง", "Play again")}
            </button>
          </div>
        </Modal>
      )}
      {recap && <Recap save={save} onClose={() => setRecap(false)} />}
    </div>
  );
}
