"use client";

// Build Lab — the car race: 3, 2, 1, go! One lap against the clock and the ghost of your best lap.
// The helper steers along the road (on by default, so the youngest just watch their car go and
// press Brake); older children turn it off and steer themselves to beat it.

import { useEffect, useRef, useState } from "react";
import type { Blueprint } from "@/lib/botopia/build/blueprints";
import { statsOf } from "@/lib/botopia/build/blueprints";
import { TRACKS, autoSteer, carParams, raceStars, startState, step, trackPath, type CarState } from "@/lib/botopia/build/race";
import { GHOST_STEP, type BuildRec, type TestOutcome } from "@/lib/botopia/build/state";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { RaceStage, type CarPose } from "./RaceStage";
import { BigButton, Say } from "./parts";

export interface RacePeer {
  id: string;
  name: string;
  look: { picks: Record<string, string>; main: string; accent: string };
  pose: CarPose;
}

export default function RaceTest({
  bp,
  rec,
  onDone,
  onBack,
  peers,
  onPose,
}: {
  bp: Blueprint;
  rec: BuildRec;
  onDone: (o: TestOutcome) => void;
  onBack: () => void;
  /** a room race: the other children's cars, live */
  peers?: RacePeer[];
  /** a room race: where my car is (sent a few times a second) */
  onPose?: (p: CarPose & { lap: number; done: boolean; time: number }) => void;
}) {
  const lang = useGameLang();
  const track = TRACKS[0];
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<RaceStage | null>(null);
  const [phase, setPhase] = useState<"count" | "go" | "done">("count");
  const [count, setCount] = useState(3);
  const [time, setTime] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [helper, setHelper] = useState(true);
  const [result, setResult] = useState<{ time: number; stars: number; best: boolean } | null>(null);
  const [run, setRun] = useState(0);
  const input = useRef({ left: false, right: false, brake: false });
  const helperRef = useRef(helper);
  useEffect(() => {
    helperRef.current = helper;
  }, [helper]);
  const onDoneRef = useRef(onDone);
  const onPoseRef = useRef(onPose);
  useEffect(() => {
    onDoneRef.current = onDone;
    onPoseRef.current = onPose;
  });

  // the stage lives for the whole visit; each run resets the car
  useEffect(() => {
    if (!hostRef.current) return;
    let st: RaceStage;
    try {
      st = new RaceStage(hostRef.current, bp, { picks: rec.picks, main: rec.main, accent: rec.accent }, trackPath(track));
    } catch {
      return;
    }
    stageRef.current = st;
    return () => {
      st.dispose();
      stageRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    stageRef.current?.setPeers(peers ?? []);
  }, [peers]);

  // one run: countdown, then the physics every frame
  useEffect(() => {
    const st = stageRef.current;
    if (!st) return;
    const path = trackPath(track);
    const params = carParams(statsOf(bp, rec.picks) as { speed: number; grip: number; weight: number });
    let car: CarState = startState(path);
    let going = false;
    let finished = false;
    const ghost = rec.ghost;
    st.setGhost(!!ghost && ghost.length > 4);
    const rec2: number[] = [];
    let nextSample = 0;
    let lastUi = 0;
    let lastPose = 0;
    let acc = 0;
    const STEP = 1 / 60;
    st.onFrame = (dt, _t, raw) => {
      if (going && !finished) {
        const inp = input.current;
        const mine = (inp.left ? 1 : 0) - (inp.right ? 1 : 0);
        // fixed physics steps for the real time that passed (a slow tablet gets the same race)
        acc += raw;
        while (acc >= STEP && !car.done) {
          acc -= STEP;
          const steer = helperRef.current ? Math.max(-1, Math.min(1, autoSteer(path, car) * (mine ? 0.35 : 1) + mine)) : mine;
          car = step(path, params, car, { steer, gas: inp.brake ? -1 : 1 }, STEP);
        }
        while (car.t >= nextSample) {
          rec2.push(Math.round(car.x * 10), Math.round(car.z * 10));
          nextSample += GHOST_STEP;
        }
        if (ghost) {
          const k = Math.floor(car.t / GHOST_STEP) * 2;
          st.placeGhost(k + 1 < ghost.length ? { x: ghost[k] / 10, z: ghost[k + 1] / 10, h: Math.atan2(ghost[Math.min(k + 2, ghost.length - 2)] - ghost[k], ghost[Math.min(k + 3, ghost.length - 1)] - ghost[k + 1]) } : null);
        }
        if (car.done) {
          finished = true;
          const t = Math.round(car.t * 100) / 100;
          const stars = raceStars(track, t);
          const best = rec.best === null || t < rec.best;
          sfx("skyFinish");
          setResult({ time: t, stars, best });
          setPhase("done");
          onDoneRef.current({ stars, score: t, lowerBetter: true, ghost: rec2 });
        }
      }
      st.frame({ x: car.x, z: car.z, h: car.h }, car.v, dt);
      const now = performance.now();
      if (now - lastUi > 100) {
        lastUi = now;
        setTime(car.t);
        setSpeed(car.v);
      }
      if (onPoseRef.current && now - lastPose > 200) {
        lastPose = now;
        onPoseRef.current({ x: Math.round(car.x * 10) / 10, z: Math.round(car.z * 10) / 10, h: Math.round(car.h * 100) / 100, lap: Math.round((car.dist / path.length) * 100) / 100, done: car.done, time: Math.round(car.t * 10) / 10 });
      }
    };
    // 3, 2, 1, go!
    let n = 3;
    sfx("checkpoint");
    const id = window.setInterval(() => {
      n--;
      setCount(n);
      if (n > 0) sfx("checkpoint");
      else {
        sfx("skyStart");
        going = true;
        setPhase("go");
        window.clearInterval(id);
      }
    }, 800);
    return () => {
      window.clearInterval(id);
      st.onFrame = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  // keyboard: arrows / A D steer, S or Down brakes
  useEffect(() => {
    const set = (e: KeyboardEvent, on: boolean) => {
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") input.current.left = on;
      else if (k === "arrowright" || k === "d") input.current.right = on;
      else if (k === "arrowdown" || k === "s" || k === " ") input.current.brake = on;
      else return;
      e.preventDefault();
    };
    const dn = (e: KeyboardEvent) => set(e, true);
    const up = (e: KeyboardEvent) => set(e, false);
    window.addEventListener("keydown", dn);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", dn);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const hold = (k: "left" | "right" | "brake") => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      input.current[k] = true;
    },
    onPointerUp: () => (input.current[k] = false),
    onPointerLeave: () => (input.current[k] = false),
    onPointerCancel: () => (input.current[k] = false),
  });

  const again = () => {
    setResult(null);
    setCount(3);
    setPhase("count");
    setTime(0);
    setRun((r) => r + 1);
  };

  return (
    <div className="fixed inset-0 z-40 select-none bg-[#8fd3ff]" lang={lang}>
      <div ref={hostRef} className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 top-2 flex justify-center gap-2">
        <div className="rounded-2xl bg-[#1d2a36]/85 px-4 py-2 text-3xl font-extrabold tabular-nums text-white">⏱ {time.toFixed(1)} {tx(lang, "วิ", "s")}</div>
        <div className="rounded-2xl bg-white/90 px-3 py-2 text-lg font-extrabold tabular-nums text-[#1d2a36]">💨 {Math.round(speed * 3.6)} {tx(lang, "กม./ชม.", "km/h")}</div>
      </div>
      <div className="absolute left-2 top-2 flex flex-col gap-2">
        <button type="button" onClick={onBack} className="min-h-11 rounded-2xl bg-white/92 px-4 text-sm font-extrabold text-[#1d2a36] shadow">
          ← {tx(lang, "อู่", "Garage")}
        </button>
        <button
          type="button"
          onClick={() => setHelper((h) => !h)}
          aria-pressed={helper}
          className={`min-h-11 rounded-2xl px-3 text-sm font-extrabold shadow ${helper ? "bg-[#43c463] text-white" : "bg-white/92 text-[#1d2a36]"}`}
        >
          🤖 {tx(lang, `ตัวช่วย${helper ? "เปิด" : "ปิด"}`, `Helper ${helper ? "on" : "off"}`)}
        </button>
      </div>
      <div className="absolute right-2 top-2 rounded-2xl bg-white/90 px-3 py-1.5 text-right text-xs font-extrabold text-[#1d2a36]">
        <div>
          {tx(lang, `★★★ ต่ำกว่า ${track.stars3} วิ · ★★ ต่ำกว่า ${track.stars2} วิ`, `★★★ under ${track.stars3} s · ★★ under ${track.stars2} s`)}
        </div>
        {rec.best !== null && <div className="text-[#7c4dff]">{tx(lang, `ดีที่สุดของเธอ: ${rec.best} วิ ${rec.ghost ? "(👻 ผี)" : ""}`, `Your best: ${rec.best} s ${rec.ghost ? "(👻 ghost)" : ""}`)}</div>}
      </div>
      {phase === "count" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div key={count} className="botopia-pop text-9xl font-extrabold text-white drop-shadow-[0_6px_0_rgba(0,0,0,0.25)]">
            {count > 0 ? count : tx(lang, "ไป!", "GO!")}
          </div>
        </div>
      )}
      {phase !== "done" && (
        <div className="absolute inset-x-0 bottom-4 flex items-end justify-between px-4">
          <div className="flex gap-3">
            <button type="button" aria-label={tx(lang, "เลี้ยวซ้าย", "Steer left")} {...hold("left")} className="h-24 w-24 rounded-full bg-white/85 text-4xl font-extrabold text-[#1d2a36] shadow-xl active:scale-95">
              ◀
            </button>
            <button type="button" aria-label={tx(lang, "เลี้ยวขวา", "Steer right")} {...hold("right")} className="h-24 w-24 rounded-full bg-white/85 text-4xl font-extrabold text-[#1d2a36] shadow-xl active:scale-95">
              ▶
            </button>
          </div>
          <button type="button" aria-label={tx(lang, "เบรก", "Brake")} {...hold("brake")} className="h-24 w-24 rounded-full bg-[#e5383b] text-lg font-extrabold text-white shadow-xl active:scale-95">
            🛑 {tx(lang, "เบรก", "Brake")}
          </button>
        </div>
      )}
      {result && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0d1b2a]/45 p-3">
          <div className="botopia-pop w-full max-w-md rounded-3xl bg-white p-5 text-center shadow-2xl">
            <div className="text-5xl" aria-hidden>
              🏁
            </div>
            <h2 className="mt-1 flex items-center justify-center gap-2 text-3xl font-extrabold text-[#1d2a36]">
              {tx(lang, "เข้าเส้นชัย!", "Finished!")} <Say text={tx(lang, `เข้าเส้นชัยใน ${result.time} วินาที! ได้ ${result.stars} ดาว`, `Finished in ${result.time} seconds! ${result.stars} stars.`)} />
            </h2>
            <div className="mt-1 text-4xl font-extrabold tabular-nums text-[#7c4dff]">{result.time} {tx(lang, "วิ", "s")}</div>
            <div className="mt-1 text-4xl text-[#ffb020]" aria-label={tx(lang, `${result.stars} ดาว`, `${result.stars} stars`)}>
              {"★".repeat(result.stars)}
              <span className="text-[#d5dde5]">{"★".repeat(3 - result.stars)}</span>
            </div>
            {result.best && <p className="mt-1 font-extrabold text-[#2c8c45]">{tx(lang, "รอบที่ดีที่สุดใหม่! ครั้งหน้าผีของเธอจะแข่งกับเธอ 👻", "New best lap! Your ghost will race you next time. 👻")}</p>}
            {result.stars < 3 && (
              <p className="mt-2 rounded-2xl bg-[#eef9ff] p-2 text-sm font-bold text-[#0b5f86]">
                {tx(lang, "เคล็ดลับ: 💨 ความเร็วมาก วิ่งทางตรงเร็วขึ้น 🧲 การยึดเกาะมาก ช่วยให้รถเกาะถนนในโค้ง", "Tip: more 💨 Speed is faster on the straights. More 🧲 Grip keeps the car on the road in the bends.")}
              </p>
            )}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <BigButton onClick={again}>🔁 {tx(lang, "แข่งอีกรอบ", "Race again")}</BigButton>
              <BigButton onClick={onBack} color="#2f6fe0" shadow="#1d4fa8">
                🔧 {tx(lang, "อู่", "Garage")}
              </BigButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
