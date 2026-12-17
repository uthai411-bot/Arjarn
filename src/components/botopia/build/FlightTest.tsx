"use client";

// Build Lab — the plane's ring flight: fly through the cloud rings. The helper (on by default)
// aims at the next ring; older children turn it off and steer with the arrows.

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { statsOf, type Blueprint } from "@/lib/botopia/build/blueprints";
import { COURSES, autoFly, courseEnd, flightScore, flightStars, flyStep, planeParams, planeStart, ringsPassed, type PlaneStats } from "@/lib/botopia/build/flight";
import type { BuildRec, TestOutcome } from "@/lib/botopia/build/state";
import { seeded } from "@/lib/botopia/build/crates";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { buildModel, spin } from "./model3d";
import { Stage, blockTree } from "./stage3d";
import { BigButton, Say } from "./parts";

type Keys = { up: boolean; down: boolean; left: boolean; right: boolean };

export default function FlightTest({ bp, rec, onDone, onBack }: { bp: Blueprint; rec: BuildRec; onDone: (o: TestOutcome) => void; onBack: () => void }) {
  const lang = useGameLang();
  const course = COURSES[0];
  const hostRef = useRef<HTMLDivElement>(null);
  const keys = useRef<Keys>({ up: false, down: false, left: false, right: false });
  const [helper, setHelper] = useState(true);
  const helperRef = useRef(helper);
  useEffect(() => {
    helperRef.current = helper;
  }, [helper]);
  const [hud, setHud] = useState({ rings: 0, t: 0, alt: 5 });
  const [result, setResult] = useState<{ rings: number; t: number; stars: number } | null>(null);
  const [run, setRun] = useState(0);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    if (!hostRef.current) return;
    let st: Stage;
    try {
      st = new Stage(hostRef.current, { fov: 62, sky: "#8fd3ff", shadows: false });
    } catch {
      return;
    }
    const s = st.scene;
    s.fog = new THREE.Fog("#cfeaff", 60, 200);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 800), new THREE.MeshLambertMaterial({ color: "#6cc24a" }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.z = 200;
    s.add(ground);
    const r = seeded("flight");
    for (let i = 0; i < 80; i++) s.add(blockTree(-60 + r() * 120, -20 + r() * 420, 1 + r()));
    const cloudMat = new THREE.MeshLambertMaterial({ color: "#ffffff", transparent: true, opacity: 0.9 });
    for (let i = 0; i < 30; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(4 + r() * 6, 1.4, 3 + r() * 4), cloudMat);
      c.position.set(-40 + r() * 80, 14 + r() * 26, r() * 400);
      s.add(c);
    }
    const rings = course.rings.map((rg) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(course.radius, 0.25, 8, 28), new THREE.MeshLambertMaterial({ color: "#ff8a1f", emissive: "#ff8a1f", emissiveIntensity: 0.3 }));
      m.position.set(rg.x, rg.y, rg.z);
      s.add(m);
      return m;
    });
    const finish = new THREE.Mesh(new THREE.BoxGeometry(30, 0.3, 2), new THREE.MeshLambertMaterial({ color: "#ffd23f" }));
    finish.position.set(0, 0.2, courseEnd(course));
    s.add(finish);
    const plane = buildModel(bp, { picks: rec.picks, main: rec.main, accent: rec.accent });
    plane.group.scale.setScalar(0.8);
    const holder = new THREE.Group();
    plane.group.position.y = -1;
    holder.add(plane.group);
    s.add(holder);

    const p = planeParams(statsOf(bp, rec.picks) as unknown as PlaneStats);
    let ps = planeStart(course);
    let acc = 0;
    let lastUi = 0;
    let finished = false;
    let seen = 0;
    const camPos = new THREE.Vector3(0, 8, -10);
    st.onFrame = (dt, now, raw) => {
      if (!finished) {
        acc += raw;
        while (acc >= 1 / 60 && !ps.done) {
          acc -= 1 / 60;
          const k = keys.current;
          // on screen, left is +x (the camera looks down +z from behind)
          const mine = { x: (k.left ? 1 : 0) - (k.right ? 1 : 0), y: (k.up ? 1 : 0) - (k.down ? 1 : 0) };
          const auto = autoFly(course, ps);
          const inp = helperRef.current ? { x: mine.x || auto.x, y: mine.y || auto.y } : mine;
          ps = flyStep(course, p, ps, inp, 1 / 60);
        }
        // ring colours: green when flown through, grey when missed
        while (seen < ps.next) {
          const m = rings[seen].material as THREE.MeshLambertMaterial;
          const ok = ps.passed[seen];
          m.color.set(ok ? "#43c463" : "#9aa7b4");
          m.emissive.set(ok ? "#43c463" : "#000000");
          sfx(ok ? "checkpoint" : "oops");
          seen++;
        }
        if (ps.done) {
          finished = true;
          const stars = flightStars(course, ps);
          sfx("skyFinish");
          setResult({ rings: ringsPassed(ps), t: Math.round(ps.t * 10) / 10, stars });
          onDoneRef.current({ stars, score: flightScore(course, ps) });
        }
      }
      holder.position.set(ps.x, ps.y, ps.z);
      holder.rotation.z = -ps.vx * 0.07;
      holder.rotation.x = -ps.vy * 0.05;
      spin(plane, dt * 25);
      for (const m of rings) m.rotation.z += dt * 0.5;
      const want = new THREE.Vector3(ps.x * 0.7, ps.y + 2.6, ps.z - 9);
      camPos.lerp(want, Math.min(1, dt * 5));
      st.camera.position.copy(camPos);
      st.camera.lookAt(ps.x, ps.y, ps.z + 8);
      if (now - lastUi > 0.1) {
        lastUi = now;
        setHud({ rings: ringsPassed(ps), t: ps.t, alt: ps.y });
      }
    };
    return () => {
      plane.dispose();
      st.dispose();
    };
    // a new run rebuilds the scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  useEffect(() => {
    const set = (e: KeyboardEvent, on: boolean) => {
      const m: Record<string, keyof Keys> = { arrowup: "up", w: "up", arrowdown: "down", s: "down", arrowleft: "left", a: "left", arrowright: "right", d: "right" };
      const k = m[e.key.toLowerCase()];
      if (!k) return;
      keys.current[k] = on;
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

  const hold = (k: keyof Keys) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      keys.current[k] = true;
    },
    onPointerUp: () => (keys.current[k] = false),
    onPointerLeave: () => (keys.current[k] = false),
    onPointerCancel: () => (keys.current[k] = false),
  });
  const pad = "h-20 w-20 rounded-full bg-white/85 text-3xl font-extrabold text-[#1d2a36] shadow-xl active:scale-95";

  return (
    <div className="fixed inset-0 z-40 select-none bg-[#8fd3ff]" lang={lang}>
      <div ref={hostRef} className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 top-2 flex justify-center gap-2">
        <div className="rounded-2xl bg-[#1d2a36]/85 px-4 py-2 text-2xl font-extrabold tabular-nums text-white">
          ⭕ {hud.rings}/{course.rings.length}
        </div>
        <div className="rounded-2xl bg-white/90 px-3 py-2 text-lg font-extrabold tabular-nums text-[#1d2a36]">⏱ {hud.t.toFixed(1)} {tx(lang, "วิ", "s")}</div>
      </div>
      <div className="absolute left-2 top-2 flex flex-col gap-2">
        <button type="button" onClick={onBack} className="min-h-11 rounded-2xl bg-white/92 px-4 text-sm font-extrabold text-[#1d2a36] shadow">
          ← {tx(lang, "อู่", "Garage")}
        </button>
        <button type="button" onClick={() => setHelper((h) => !h)} aria-pressed={helper} className={`min-h-11 rounded-2xl px-3 text-sm font-extrabold shadow ${helper ? "bg-[#43c463] text-white" : "bg-white/92 text-[#1d2a36]"}`}>
          🤖 {tx(lang, `ตัวช่วย${helper ? "เปิด" : "ปิด"}`, `Helper ${helper ? "on" : "off"}`)}
        </button>
      </div>
      <div className="absolute right-2 top-2 rounded-2xl bg-white/90 px-3 py-1.5 text-right text-xs font-extrabold text-[#1d2a36]">
        {tx(lang, `★★★ ครบทุกห่วงใน ${course.par} วิ`, `★★★ all rings under ${course.par} s`)}
        <br />
        {tx(lang, `★★ ${Math.ceil(course.rings.length * 0.6)} ห่วง`, `★★ ${Math.ceil(course.rings.length * 0.6)} rings`)}
      </div>
      {!result && (
        <div className="absolute inset-x-0 bottom-3 flex items-end justify-between px-3">
          <div className="flex gap-2">
            <button type="button" aria-label={tx(lang, "ซ้าย", "Left")} {...hold("left")} className={pad}>
              ◀
            </button>
            <button type="button" aria-label={tx(lang, "ขวา", "Right")} {...hold("right")} className={pad}>
              ▶
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <button type="button" aria-label={tx(lang, "ขึ้น", "Up")} {...hold("up")} className={pad}>
              ▲
            </button>
            <button type="button" aria-label={tx(lang, "ลง", "Down")} {...hold("down")} className={pad}>
              ▼
            </button>
          </div>
        </div>
      )}
      {result && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0d1b2a]/40 p-3">
          <div className="botopia-pop w-full max-w-md rounded-3xl bg-white p-5 text-center shadow-2xl">
            <div className="text-5xl" aria-hidden>
              ✈️
            </div>
            <h2 className="mt-1 flex items-center justify-center gap-2 text-3xl font-extrabold text-[#1d2a36]">
              {tx(lang, "ลงจอดแล้ว!", "You landed!")} <Say text={tx(lang, `เธอบินผ่าน ${result.rings} ห่วง! ได้ ${result.stars} ดาว`, `You flew through ${result.rings} rings! ${result.stars} stars.`)} />
            </h2>
            <div className="mt-1 text-3xl font-extrabold text-[#ff8a1f]">
              ⭕ {result.rings}/{course.rings.length} {tx(lang, "ห่วง", "rings")} · {result.t} {tx(lang, "วิ", "s")}
            </div>
            <div className="mt-1 text-4xl text-[#ffb020]" aria-label={tx(lang, `${result.stars} ดาว`, `${result.stars} stars`)}>
              {"★".repeat(result.stars)}
              <span className="text-[#d5dde5]">{"★".repeat(3 - result.stars)}</span>
            </div>
            {result.stars < 3 && <p className="mt-2 rounded-2xl bg-[#eef9ff] p-2 text-sm font-bold text-[#0b5f86]">{tx(lang, "เคล็ดลับ: 🎈 แรงยกช่วยไต่ไปห่วงสูงๆ ⚖️ ความนิ่งช่วยลดอาการโคลง 💨 แรงขับช่วยชนะเวลา", "Tip: 🎈 Lift climbs to high rings, ⚖️ Steady stops the wobble, 💨 Thrust beats the clock.")}</p>}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <BigButton
                onClick={() => {
                  setResult(null);
                  setRun((x) => x + 1);
                }}
              >
                🔁 {tx(lang, "บินอีกครั้ง", "Fly again")}
              </BigButton>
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
