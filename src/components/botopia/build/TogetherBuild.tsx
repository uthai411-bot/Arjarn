"use client";

// Build Lab — together in a room: build one thing as a team (task board + shared team bag), race
// your cars live, and Show & Vote. The room itself is the Play together room from the Plaza; the
// server checks every action (src/lib/together/build-room.ts). Contest results and build names are
// written to the parent page's chat log.

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { BotopiaSave, Reward } from "@/lib/botopia/save";
import { BLUEPRINTS, blueprintOf, type Blueprint, type BlueprintId } from "@/lib/botopia/build/blueprints";
import { ITEMS, type ItemId } from "@/lib/botopia/build/items";
import { cleanBuild, isComplete, type BuildRec, type TestOutcome } from "@/lib/botopia/build/state";
import { buildOf, finishBuildTest, finishShow, finishTeamBuild } from "@/lib/botopia/build/rewards";
import { average, type BuildRoomView, type ShowLook } from "@/lib/together/build-room";
import { logRoomNote, onRoomEvent, resumeRoom, sendBuildOp, togetherAllowed, useTogether } from "@/lib/together/client";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { bt } from "@/lib/botopia/build/th";
import Garage, { checkBuildName } from "./Garage";
import { GarageStage } from "./GarageStage";
import RaceTest, { type RacePeer } from "./RaceTest";
import StormTest from "./StormTest";
import FlightTest from "./FlightTest";
import LaunchTest from "./LaunchTest";
import { BigButton, ItemChip, Say } from "./parts";
import { reportPlay } from "@/lib/schedule/events";
import { useAccess } from "@/lib/account/access";
import { can } from "@/lib/account/membership";
import MembersLock from "@/components/account/MembersLock";

type Update = <T>(fn: (s: BotopiaSave) => T) => T | undefined;

// ---- the room's Build Lab state, kept for the whole visit (events can arrive before this view opens)
let view: BuildRoomView | null = null;
let poses: Record<string, [number, number, number, number]> = {};
const subs = new Set<() => void>();
const tell = () => subs.forEach((f) => f());
let hooked = false;
function hook() {
  if (hooked || typeof window === "undefined") return;
  hooked = true;
  onRoomEvent((e) => {
    if (e.type === "build") {
      view = e.build;
      if (e.build.race.phase !== "count") poses = {};
      tell();
    } else if (e.type === "bpose") {
      poses = { ...poses, [e.id]: e.p };
      tell();
    } else if (e.type === "closed") {
      view = null;
      tell();
    }
  });
}
function useBuildRoom() {
  hook();
  const v = useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => view,
    () => null,
  );
  const p = useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => poses,
    () => poses,
  );
  return { b: v, poses: p };
}

type Tab = "team" | "race" | "show";

export default function TogetherBuild({ save, update, onRewards }: { save: BotopiaSave; update: Update; onRewards: (r: Reward[]) => void }) {
  const lang = useGameLang();
  const tg = useTogether();
  const { b, poses: carPoses } = useBuildRoom();
  const [tab, setTab] = useState<Tab>("team");
  const [msg, setMsg] = useState("");
  const [playing, setPlaying] = useState<null | { kind: "team" } | { kind: "race"; n: number }>(null);
  const st = useMemo(() => cleanBuild(save.build), [save.build]);
  const room = tg.room;
  const me = tg.me;
  const host = !!room && room.host === me;
  const allowed = typeof window !== "undefined" && togetherAllowed();
  const rooms = can(useAccess(), { kind: "live_rooms" });

  useEffect(() => {
    void resumeRoom();
  }, []);
  // ask for the room's Build Lab state once we are in
  const code = room?.code;
  useEffect(() => {
    if (code && tg.status === "live") void sendBuildOp("sync");
  }, [code, tg.status]);

  const act = async (a: string, data: Record<string, unknown> = {}) => {
    const e = await sendBuildOp(a, data);
    setMsg(e ?? "");
    if (e) sfx("oops");
    return e;
  };
  const who = (id: string) => room?.players.find((p) => p.id === id);
  const nameOf = (id: string) => (who(id) ? `${who(id)!.emoji} ${who(id)!.name}` : tx(lang, "ใครสักคน", "Someone"));

  // ---- prizes and the parent log (each once)
  const team = b?.team;
  const teamBp = team?.bp ? blueprintOf(team.bp) : undefined;
  const teamRec: BuildRec | null = team && teamBp ? { picks: team.picks, made: team.made, main: team.main, accent: team.accent, name: team.name, stars: 0, best: null, tests: 0 } : null;
  const teamDone = !!teamBp && !!teamRec && isComplete(teamBp, teamRec);
  const helped = !!me && !!team && ((team.gave[me] ?? 0) > 0 || Object.values(team.by).includes(me));
  const teamKey = code && team?.bp ? `${code}:team:${team.bp}:${team.made.length}` : "";
  useEffect(() => {
    if (!teamDone || !helped || !teamKey) return;
    const r = update((s) => finishTeamBuild(s, teamKey, lang));
    if (r?.length) {
      onRewards(r);
      sfx("win");
      logRoomNote(`Team build finished: ${teamBp?.name}${team?.name ? ` "${team.name}"` : ""}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamDone, helped, teamKey]);

  const show = b?.show;
  const showKey = code && show && show.phase === "done" ? `${code}:show:${show.n}` : "";
  useEffect(() => {
    if (!showKey || !show || !me) return;
    const entered = show.entries.some((e) => e.owner === me);
    const r = update((s) => finishShow(s, showKey, entered, show.winners.includes(me), lang));
    if (r?.length) onRewards(r);
    if (entered) {
      sfx("win");
      logRoomNote(
        `Show & Vote: ${show.entries.map((e) => `${blueprintOf(e.bp)?.icon} ${e.name || blueprintOf(e.bp)?.name} by ${who(e.owner)?.name ?? "a player"} ${average(show, e.owner)}★`).join(", ")}. Winner: ${show.winners.map((w) => who(w)?.name ?? "a player").join(" & ") || "none"}`,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showKey]);

  const race = b?.race;
  const raceKey = code && race && race.phase === "done" ? `${code}:race:${race.n}` : "";
  const logged = useRef("");
  useEffect(() => {
    if (!raceKey || !race || !me || logged.current === raceKey || !race.racers.includes(me)) return;
    logged.current = raceKey;
    const order = Object.entries(race.times).sort((a, b2) => a[1] - b2[1]);
    logRoomNote(`Car race: ${order.map(([id, t], i) => `${i + 1}. ${who(id)?.name ?? "a player"} ${t} s`).join(", ")}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raceKey]);

  // the live race starts on every racer's tablet at once
  const raceN = race?.n ?? 0;
  const racing = race?.phase === "count" && !!me && race.racers.includes(me) && race.times[me] == null;
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (racing) setPlaying({ kind: "race", n: raceN });
  }, [racing, raceN]);

  if (!allowed) return <Notice text={tx(lang, "ปิดการเล่นด้วยกันอยู่ ให้ผู้ปกครองเปิดที่หน้าผู้ปกครองนะ", "Play together is switched off. Ask a parent to switch it on in the parent page.")} />;
  // membership on and the plan has no play-together rooms: a gentle card instead (off: no change)
  if (!rooms) return <MembersLock lang={lang} what={tx(lang, "การสร้างด้วยกันในห้อง", "Building together in a room")} compact />;
  if (!room || !me) return <Notice text={tx(lang, "สร้างด้วยกันในห้อง! ไปที่ลานกลาง แตะ 🤝 ทีม แล้วสร้างหรือเข้าห้อง จากนั้นกลับมาที่นี่นะ", "Build together in a room! Go to the Plaza, tap 🤝 Team, and start or join a room. Then come back here.")} />;

  // ---- full-screen tests
  if (playing?.kind === "team" && teamBp && teamRec) {
    const back = () => setPlaying(null);
    const done = (o: TestOutcome) => {
      onRewards([{ kind: "star", text: tx(lang, `ผลของทีม: ${o.stars} ดาว!`, `Team result: ${o.stars} star${o.stars === 1 ? "" : "s"}!`) }]);
    };
    return (
      <>
        {teamBp.test === "race" && <RaceTest bp={teamBp} rec={teamRec} onDone={done} onBack={back} />}
        {teamBp.test === "storm" && <StormTest bp={teamBp} rec={teamRec} onDone={done} onBack={back} />}
        {teamBp.test === "flight" && <FlightTest bp={teamBp} rec={teamRec} onDone={done} onBack={back} />}
        {teamBp.test === "launch" && <LaunchTest bp={teamBp} rec={teamRec} onDone={done} onBack={back} />}
      </>
    );
  }
  if (playing?.kind === "race" && race) {
    const car = blueprintOf("car") as Blueprint;
    const mine = st.builds.car;
    const peers: RacePeer[] = race.racers
      .filter((id) => id !== me && carPoses[id] && race.cars[id])
      .map((id) => ({ id, name: who(id)?.name ?? tx(lang, "ผู้เล่น", "Player"), look: race.cars[id], pose: { x: carPoses[id][0], z: carPoses[id][1], h: carPoses[id][2] } }));
    return (
      <RaceTest
        bp={car}
        rec={mine ?? { picks: race.cars[me]?.picks ?? {}, made: [], main: car.main, accent: car.accent, name: "", stars: 0, best: null, tests: 0 }}
        peers={peers}
        onPose={(p) => void sendBuildOp("race-pose", { p: [p.x, p.z, p.h, p.lap] })}
        onDone={(o) => {
          void act("race-done", { time: o.score });
          const r = update((s) => finishBuildTest(s, "car", o, lang));
          reportPlay(`race:${Date.now()}`);
          if (r?.length) onRewards(r);
        }}
        onBack={() => setPlaying(null)}
      />
    );
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 shadow">
        <span className="rounded-xl bg-[#eef2f6] px-3 py-1.5 font-extrabold tracking-widest text-[#1d2a36]">🤝 {room.code}</span>
        <span className="flex flex-wrap gap-1">
          {room.players.map((p) => (
            <span key={p.id} className={`rounded-full px-2 py-1 text-sm font-extrabold ${p.id === me ? "bg-[#e3f7f1] text-[#0b7a64]" : "bg-[#f4f6f8] text-[#1d2a36]"}`}>
              {p.emoji} {p.name}
              {p.id === room.host ? " 👑" : ""}
            </span>
          ))}
        </span>
        {tg.status !== "live" && <span className="text-sm font-bold text-[#b45309]">{tx(lang, "กำลังเชื่อมต่อ…", "Connecting…")}</span>}
      </div>
      <div className="mb-3 grid grid-cols-3 gap-2" role="tablist" aria-label={tx(lang, "เล่นด้วยกัน", "Together")}>
        {(
          [
            ["team", "🧩", tx(lang, "สร้างเป็นทีม", "Team build")],
            ["race", "🏁", tx(lang, "แข่งรถ", "Car race")],
            ["show", "🏆", tx(lang, "โชว์และโหวต", "Show & Vote")],
          ] as const
        ).map(([id, icon, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => {
              sfx("tap");
              setTab(id);
              setMsg("");
            }}
            className={`flex min-h-14 flex-col items-center justify-center rounded-2xl font-extrabold shadow sm:flex-row sm:gap-2 ${tab === id ? "bg-[#1d2a36] text-white" : "bg-white text-[#1d2a36]"}`}
          >
            <span className="text-2xl" aria-hidden>
              {icon}
            </span>
            <span className="text-sm">{label}</span>
          </button>
        ))}
      </div>
      {msg && (
        <p role="status" className="mb-3 rounded-2xl bg-[#fff6e5] p-2 text-center text-sm font-extrabold text-[#8a4b00]">
          {msg}
        </p>
      )}
      {!b && <Notice text={tx(lang, "กำลังเตรียมห้อง…", "Getting the room ready…")} />}

      {b && tab === "team" && (
        <TeamTab
          b={b}
          me={me}
          host={host}
          st={st}
          save={save}
          update={update}
          nameOf={nameOf}
          act={act}
          isMember={(id) => !!who(id)}
          onTest={() => {
            sfx("portal");
            setPlaying({ kind: "team" });
          }}
        />
      )}
      {b && tab === "race" && <RaceTab b={b} me={me} host={host} own={st.builds.car} nameOf={nameOf} act={act} />}
      {b && tab === "show" && <ShowTab b={b} me={me} host={host} st={st} nameOf={nameOf} act={act} />}
    </div>
  );
}

function Notice({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 rounded-3xl bg-white p-5 shadow">
      <Say text={text} />
      <p className="text-lg font-bold text-[#1d2a36]">{text}</p>
    </div>
  );
}

type Act = (a: string, data?: Record<string, unknown>) => Promise<string | null>;

function TeamTab({
  b,
  me,
  host,
  st,
  save,
  update,
  nameOf,
  act,
  isMember,
  onTest,
}: {
  b: BuildRoomView;
  me: string;
  host: boolean;
  st: ReturnType<typeof cleanBuild>;
  save: BotopiaSave;
  update: Update;
  nameOf: (id: string) => string;
  act: Act;
  isMember: (id: string) => boolean;
  onTest: () => void;
}) {
  const lang = useGameLang();
  const t = b.team;
  const bp = t.bp ? blueprintOf(t.bp) : undefined;
  const [name, setName] = useState("");
  if (!bp) {
    return (
      <div>
        <Notice text={tx(lang, "ทีมของเราจะสร้างอะไรด้วยกันดี? เลือกเลย!", "What will your team build together? Pick one!")} />
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {BLUEPRINTS.map((x) => (
            <button key={x.id} type="button" onClick={() => void act("team", { bp: x.id })} className="flex flex-col items-center gap-1 rounded-3xl bg-white p-4 shadow hover:-translate-y-0.5">
              <span className="text-5xl" aria-hidden>
                {x.icon}
              </span>
              <span className="text-lg font-extrabold text-[#1d2a36]">{bt(lang, x.name)}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
  const rec: BuildRec = { picks: t.picks, made: t.made, main: t.main, accent: t.accent, name: t.name, stars: 0, best: null, tests: 0 };
  const give = async (id: ItemId) => {
    if ((st.bag[id] ?? 0) < 1) return;
    const e = await act("give", { items: { [id]: 1 } });
    if (!e) {
      sfx("gear");
      update((s) => {
        const x = buildOf(s);
        x.bag[id] = Math.max(0, (x.bag[id] ?? 0) - 1);
      });
    }
  };
  const helpers = Object.entries(t.gave).sort((a, c) => c[1] - a[1]);
  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-3xl bg-white p-3 shadow">
          <h2 className="mb-2 flex items-center gap-2 text-xl font-extrabold text-[#1d2a36]">
            📋 {tx(lang, "กระดานงาน", "Task board")} <Say text={tx(lang, "เลือกชิ้นส่วนที่เธอจะทำ แตะ ฉันทำเอง เพื่อนแต่ละคนทำชิ้นส่วนไม่ซ้ำกัน", "Pick a part you will make. Tap I'll do it. Each friend makes different parts.")} />
          </h2>
          <div className="flex flex-col gap-1.5">
            {bp.slots.map((s) => {
              const holder = t.claims[s.id];
              const mine = holder === me;
              const busy = !!holder && !mine && isMember(holder);
              const v = t.picks[s.id] ? s.variants.find((x) => x.id === t.picks[s.id]) : undefined;
              return (
                <div key={s.id} className={`flex items-center gap-2 rounded-2xl p-2 ${v ? "bg-[#e7f8ec]" : mine ? "bg-[#fff6d6]" : "bg-[#f4f6f8]"}`}>
                  <span className="text-2xl" aria-hidden>
                    {s.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-extrabold text-[#1d2a36]">
                      {bt(lang, s.name)}
                      {v ? ` · ${bt(lang, v.name)} ✓` : ""}
                    </span>
                    <span className="block text-xs font-bold text-[#6b7a88]">
                      {t.by[s.id] ? tx(lang, `ติดโดย ${nameOf(t.by[s.id])}`, `Put on by ${nameOf(t.by[s.id])}`) : busy ? tx(lang, `${nameOf(holder!)} กำลังทำอยู่`, `${nameOf(holder!)} is on it`) : mine ? tx(lang, "ส่วนของเธอ!", "Your part!") : tx(lang, "ยังไม่มีใคร", "Nobody yet")}
                    </span>
                  </span>
                  {!busy && (
                    <button
                      type="button"
                      onClick={() => void act("claim", { slot: s.id, take: !mine })}
                      className={`min-h-11 rounded-xl px-3 text-sm font-extrabold ${mine ? "bg-white text-[#6b7a88]" : "bg-[#ff8a1f] text-white"}`}
                    >
                      {mine ? tx(lang, "ปล่อยไป", "Let go") : tx(lang, "ฉันทำเอง", "I'll do it")}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {host && (
            <button type="button" onClick={() => void act("team", { bp: null })} className="mt-2 text-xs font-bold text-[#6b7a88] underline">
              {tx(lang, "เริ่มการสร้างเป็นทีมใหม่ (กระเป๋าทีมยังอยู่)", "Start a new team build (the team bag stays)")}
            </button>
          )}
        </div>
        <div className="rounded-3xl bg-white p-3 shadow">
          <h2 className="mb-2 flex items-center gap-2 text-xl font-extrabold text-[#1d2a36]">
            🎒 {tx(lang, "กระเป๋าทีม", "Team bag")} <Say text={tx(lang, "ให้ของจากกระเป๋าของเธอใส่กระเป๋าทีม แล้วใครๆ ก็ใช้ทำชิ้นส่วนได้", "Give items from your bag to the team bag. Then anyone can make parts with them.")} />
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {ITEMS.filter((i) => (t.bag[i.id] ?? 0) > 0).map((i) => (
              <ItemChip key={i.id} id={i.id} have={t.bag[i.id] ?? 0} />
            ))}
            {!ITEMS.some((i) => (t.bag[i.id] ?? 0) > 0) && <p className="text-sm font-bold text-[#6b7a88]">{tx(lang, "ว่างเปล่า ให้ของมาหน่อยนะ!", "Empty. Give some items!")}</p>}
          </div>
          <h3 className="mb-1 mt-3 text-sm font-extrabold text-[#1d2a36]">{tx(lang, "แตะเพื่อให้ 1 ชิ้นจากกระเป๋าของเธอ:", "Tap to give 1 from your bag:")}</h3>
          <div className="flex flex-wrap gap-1.5">
            {ITEMS.filter((i) => (st.bag[i.id] ?? 0) > 0).map((i) => (
              <button key={i.id} type="button" onClick={() => void give(i.id)} className="rounded-full active:scale-95" aria-label={tx(lang, `ให้ ${bt(lang, i.name)} 1 ชิ้น`, `Give 1 ${i.name}`)}>
                <ItemChip id={i.id} have={st.bag[i.id] ?? 0} />
              </button>
            ))}
          </div>
          {helpers.length > 0 && (
            <p className="mt-3 text-sm font-bold text-[#1d2a36]">
              💝 {tx(lang, "ให้แล้ว", "Given")}: {helpers.map(([id, n]) => `${nameOf(id)} ${n}`).join(" · ")}
            </p>
          )}
          {t.log.length > 0 && (
            <ul className="mt-2 max-h-28 overflow-y-auto rounded-xl bg-[#f4f6f8] p-2 text-xs font-bold text-[#6b7a88]">
              {t.log
                .slice()
                .reverse()
                .map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
            </ul>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-2xl bg-white p-3 shadow">
        <input
          value={name}
          maxLength={24}
          onChange={(e) => setName(e.target.value)}
          placeholder={t.name || tx(lang, `ตั้งชื่อ${bt(lang, bp.name)}ของทีม`, `Name your team ${bp.name.toLowerCase()}`)}
          aria-label={tx(lang, "ชื่อของที่ทีมสร้าง", "Team build name")}
          className="min-h-11 min-w-0 flex-1 rounded-xl border-2 border-[#e3e9ef] px-3 font-bold text-[#1d2a36]"
        />
        <button
          type="button"
          onClick={async () => {
            const c = checkBuildName(name, lang);
            if (!c.ok || !c.text) return;
            if (!(await act("name", { name: c.text }))) setName("");
          }}
          className="min-h-11 rounded-xl bg-[#1d2a36] px-4 text-sm font-extrabold text-white"
        >
          {tx(lang, "บันทึกชื่อ", "Save name")}
        </button>
      </div>
      <Garage
        key={`team-${bp.id}`}
        bp={bp}
        save={save}
        update={update}
        onTest={onTest}
        shared={{
          rec,
          bag: t.bag as Record<string, number>,
          canUse: (slot) => {
            const h = t.claims[slot];
            return h && h !== me && isMember(h) ? tx(lang, `${nameOf(h)} กำลังทำชิ้นส่วนนี้อยู่ เลือกชิ้นอื่นจากกระดานงานนะ!`, `${nameOf(h)} is working on that part. Pick another on the task board!`) : null;
          },
          use: (slot, variant) => void act("make", { slot, variant }),
          paint: (main, accent) => void act("paint", { main, accent }),
        }}
      />
    </div>
  );
}

function RaceTab({ b, me, host, own, nameOf, act }: { b: BuildRoomView; me: string; host: boolean; own: BuildRec | undefined; nameOf: (id: string) => string; act: Act }) {
  const lang = useGameLang();
  const r = b.race;
  const car = blueprintOf("car") as Blueprint;
  const ready = !!own && isComplete(car, own);
  const order = Object.entries(r.times).sort((a, c) => a[1] - c[1]);
  return (
    <div className="rounded-3xl bg-white p-4 shadow">
      {r.phase === "idle" && (host ? <BigButton onClick={() => void act("race-open")}>🏁 {tx(lang, "เปิดการแข่งรถ", "Open a car race")}</BigButton> : <Notice text={tx(lang, "รอเจ้าของห้องเปิดการแข่งรถนะ", "Wait for the room owner to open a car race.")} />)}
      {r.phase === "lobby" && (
        <div className="flex flex-col gap-3">
          <Notice text={tx(lang, "เปิดแข่งรถแล้ว! เข้าร่วมด้วยรถของเธอเลย", "A car race is open! Join with your car.")} />
          <div className="flex flex-wrap gap-2">
            {r.racers.map((id) => (
              <span key={id} className="rounded-full bg-[#e3f7f1] px-3 py-1.5 font-extrabold text-[#0b7a64]">
                🚗 {nameOf(id)}
                {r.cars[id]?.name ? ` · ${r.cars[id].name}` : ""}
              </span>
            ))}
            {!r.racers.length && <span className="font-bold text-[#6b7a88]">{tx(lang, "ยังไม่มีใคร", "Nobody yet.")}</span>}
          </div>
          {!r.racers.includes(me) &&
            (ready ? (
              <BigButton onClick={() => void act("race-join", { car: { bp: "car", picks: own!.picks, main: own!.main, accent: own!.accent, name: own!.name } })}>🚗 {tx(lang, "เข้าร่วมด้วยรถของฉัน", "Join with my car")}</BigButton>
            ) : (
              <p className="font-bold text-[#b45309]">{tx(lang, "สร้างรถของเธอที่อู่ให้เสร็จก่อน (ครบทุกชิ้นส่วน)", "Finish your own car in the garage first (every part).")}</p>
            ))}
          {host && (
            <BigButton onClick={() => void act("race-go")} color="#ff5d3a" shadow="#c43d1f" disabled={!r.racers.length}>
              🚦 {tx(lang, "เริ่มแข่ง!", "Start the race!")}
            </BigButton>
          )}
        </div>
      )}
      {r.phase === "count" && (
        <Notice text={r.racers.includes(me) ? (r.times[me] != null ? tx(lang, "เธอเข้าเส้นชัยแล้ว! รอคนอื่นอยู่…", "You finished! Waiting for the others…") : tx(lang, "เตรียมตัวนะ!", "Get ready!")) : tx(lang, "กำลังแข่งอยู่! ดูเวลาที่เข้ามาได้เลย", "A race is on! Watch the times come in.")} />
      )}
      {(r.phase === "count" || r.phase === "done") && order.length > 0 && (
        <ol className="mt-3 flex flex-col gap-1.5">
          {order.map(([id, t], i) => (
            <li key={id} className={`flex items-center gap-2 rounded-2xl p-2 font-extrabold ${i === 0 ? "bg-[#fff1b8]" : "bg-[#f4f6f8]"}`}>
              <span className="text-2xl" aria-hidden>
                {["🥇", "🥈", "🥉", "🏅"][i] ?? "🏅"}
              </span>
              <span className="flex-1 text-[#1d2a36]">{nameOf(id)}</span>
              <span className="tabular-nums text-[#7c4dff]">{t} {tx(lang, "วิ", "s")}</span>
            </li>
          ))}
        </ol>
      )}
      {r.phase === "done" && (
        <div className="mt-3 text-center">
          <p className="text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "🎉 แข่งสนุกมาก ทุกคน!", "🎉 Great race, everyone!")}</p>
          {host && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <BigButton onClick={() => void act("race-open")}>🔁 {tx(lang, "แข่งอีกรอบ", "Race again")}</BigButton>
              <BigButton onClick={() => void act("race-end")} color="#9aa7b4" shadow="#6b7a88">
                {tx(lang, "ปิด", "Close")}
              </BigButton>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ShowTab({ b, me, host, st, nameOf, act }: { b: BuildRoomView; me: string; host: boolean; st: ReturnType<typeof cleanBuild>; nameOf: (id: string) => string; act: Act }) {
  const lang = useGameLang();
  const s = b.show;
  const mine = s.entries.find((e) => e.owner === me);
  const complete = BLUEPRINTS.filter((bp) => st.builds[bp.id] && isComplete(bp, st.builds[bp.id]));
  const cur = s.phase === "show" ? s.entries[s.turn] : undefined;
  const ranked = s.entries.map((e) => ({ e, avg: average(s, e.owner) })).sort((a, c) => c.avg - a.avg);
  return (
    <div className="rounded-3xl bg-white p-4 shadow">
      {s.phase === "idle" && (host ? <BigButton onClick={() => void act("show-open")}>🏆 {tx(lang, "เริ่มโชว์และโหวต", "Start Show & Vote")}</BigButton> : <Notice text={tx(lang, "รอเจ้าของห้องเริ่มโชว์และโหวตนะ", "Wait for the room owner to start Show & Vote.")} />)}
      {s.phase === "collect" && (
        <div className="flex flex-col gap-3">
          <Notice text={tx(lang, "โชว์และโหวต! เลือกของที่สร้างสักชิ้นไปโชว์ทุกคน", "Show & Vote! Pick one of your builds to show everyone.")} />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {complete.map((bp) => {
              const r = st.builds[bp.id]!;
              const chosen = mine?.bp === bp.id;
              return (
                <button
                  key={bp.id}
                  type="button"
                  onClick={() => void act("show-enter", { entry: { bp: bp.id, picks: r.picks, main: r.main, accent: r.accent, name: r.name } })}
                  className={`flex flex-col items-center rounded-2xl p-3 font-extrabold shadow ${chosen ? "bg-[#43c463] text-white" : "bg-[#f4f6f8] text-[#1d2a36]"}`}
                >
                  <span className="text-4xl" aria-hidden>
                    {bp.icon}
                  </span>
                  {r.name || bt(lang, bp.name)}
                  {chosen && " ✓"}
                </button>
              );
            })}
            {!complete.length && <p className="col-span-full font-bold text-[#b45309]">{tx(lang, "สร้างของที่อู่ให้เสร็จก่อน (ครบทุกชิ้นส่วน)", "Finish a build in the garage first (every part).")}</p>}
          </div>
          <p className="font-extrabold text-[#1d2a36]">
            {tx(lang, "ในโชว์", "In the show")}: {s.entries.map((e) => `${blueprintOf(e.bp)?.icon} ${nameOf(e.owner)}`).join(" · ") || tx(lang, "ยังไม่มีใคร", "nobody yet")}
          </p>
          {host && (
            <BigButton onClick={() => void act("show-start")} disabled={s.entries.length < 2}>
              🎬 {tx(lang, `โชว์ของที่สร้าง! (${s.entries.length})`, `Show the builds! (${s.entries.length})`)}
            </BigButton>
          )}
        </div>
      )}
      {cur && (
        <div className="flex flex-col items-center gap-2">
          <p className="text-sm font-extrabold text-[#6b7a88]">
            {tx(lang, `ชิ้นที่ ${s.turn + 1} จาก ${s.entries.length}`, `Build ${s.turn + 1} of ${s.entries.length}`)}
          </p>
          <ShowStage look={cur} />
          <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[#1d2a36]">
            {blueprintOf(cur.bp)?.icon} {cur.name || bt(lang, blueprintOf(cur.bp)?.name ?? "")} <Say text={tx(lang, `${cur.name || bt(lang, blueprintOf(cur.bp)?.name ?? "")} โดย ${nameOf(cur.owner).replace(/^\S+\s/, "")}`, `${cur.name || blueprintOf(cur.bp)?.name} by ${nameOf(cur.owner).replace(/^\S+\s/, "")}`)} />
          </h2>
          <p className="font-bold text-[#6b7a88]">{tx(lang, "โดย", "by")} {nameOf(cur.owner)}</p>
          {cur.owner === me ? (
            <p className="rounded-2xl bg-[#eef9ff] p-2 font-extrabold text-[#0b5f86]">{tx(lang, "นี่คือของที่เธอสร้าง! เพื่อนๆ กำลังโหวตอยู่ 🙂", "This is your build! Your friends are voting. 🙂")}</p>
          ) : (
            <div className="flex gap-1" role="group" aria-label={tx(lang, "ดาวของเธอ", "Your stars")}>
              {[1, 2, 3, 4, 5].map((n) => {
                const mineV = s.votes[cur.owner]?.[me] ?? 0;
                return (
                  <button key={n} type="button" aria-label={tx(lang, `${n} ดาว`, `${n} stars`)} onClick={() => void act("vote", { stars: n }).then((e) => !e && sfx("star"))} className={`h-14 w-14 rounded-2xl text-4xl ${n <= mineV ? "text-[#ffb020]" : "text-[#d5dde5]"}`}>
                    ★
                  </button>
                );
              })}
            </div>
          )}
          <p className="text-sm font-bold text-[#6b7a88]">🗳️ {tx(lang, `${Object.keys(s.votes[cur.owner] ?? {}).length} โหวต`, `${Object.keys(s.votes[cur.owner] ?? {}).length} votes`)}</p>
          {host && <BigButton onClick={() => void act("show-next")}>{s.turn < s.entries.length - 1 ? tx(lang, "▶ ชิ้นต่อไป", "▶ Next build") : tx(lang, "🏆 ดูว่าใครชนะ", "🏆 See who won")}</BigButton>}
        </div>
      )}
      {s.phase === "done" && (
        <div className="flex flex-col gap-2 text-center">
          <p className="text-3xl font-extrabold text-[#1d2a36]">{tx(lang, "🎉 ขอบคุณที่โชว์ของที่สร้างนะ!", "🎉 Thank you for showing your builds!")}</p>
          <ol className="flex flex-col gap-1.5 text-left">
            {ranked.map(({ e, avg }) => (
              <li key={e.owner} className={`flex items-center gap-2 rounded-2xl p-2 font-extrabold ${s.winners.includes(e.owner) ? "bg-[#fff1b8]" : "bg-[#f4f6f8]"}`}>
                <span className="text-2xl" aria-hidden>
                  {s.winners.includes(e.owner) ? "🏆" : blueprintOf(e.bp)?.icon}
                </span>
                <span className="flex-1 text-[#1d2a36]">
                  {e.name || bt(lang, blueprintOf(e.bp)?.name ?? "")} · {nameOf(e.owner)}
                </span>
                <span className="text-[#ffb020]">{avg}★</span>
              </li>
            ))}
          </ol>
          <p className="text-sm font-bold text-[#6b7a88]">{tx(lang, "ทุกคนที่โชว์ของที่สร้างจะได้รางวัล 🎁", "Everyone who showed a build gets a prize. 🎁")}</p>
          {host && (
            <BigButton onClick={() => void act("show-end")} color="#9aa7b4" shadow="#6b7a88">
              {tx(lang, "ปิด", "Close")}
            </BigButton>
          )}
        </div>
      )}
    </div>
  );
}

function ShowStage({ look }: { look: ShowLook }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<GarageStage | null>(null);
  useEffect(() => {
    if (!hostRef.current) return;
    let g: GarageStage;
    try {
      g = new GarageStage(hostRef.current);
    } catch {
      return;
    }
    stageRef.current = g;
    return () => {
      g.dispose();
      stageRef.current = null;
    };
  }, []);
  const key = JSON.stringify(look);
  useEffect(() => {
    const l = JSON.parse(key) as ShowLook;
    const bp = blueprintOf(l.bp as BlueprintId);
    if (bp) stageRef.current?.setBuild(bp, { picks: l.picks, main: l.main, accent: l.accent });
  }, [key]);
  return <div ref={hostRef} className="relative h-64 w-full max-w-lg overflow-hidden rounded-3xl bg-gradient-to-b from-[#dff3ff] to-[#fff8f2]" />;
}
