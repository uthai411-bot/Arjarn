"use client";

// Build Lab — the house storm test (wind and rain meters, the house shakes if the wind is stronger
// than it), then the Open House tour: little visitors walk up and give hearts.

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { statsOf, type Blueprint } from "@/lib/botopia/build/blueprints";
import { STORM_SECONDS, openHouse, shakeAt, stormResult, windAt, type HouseStats } from "@/lib/botopia/build/storm";
import type { BuildRec, TestOutcome } from "@/lib/botopia/build/state";
import { seeded } from "@/lib/botopia/build/crates";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { buildModel, label } from "./model3d";
import { Stage, blockTree, dragTurn } from "./stage3d";
import { BigButton, Say } from "./parts";

function visitor(r: () => number): THREE.Group {
  const g = new THREE.Group();
  const shirt = ["#e5383b", "#2f6fe0", "#43c463", "#ffd23f", "#7c4dff", "#ff8a1f"][Math.floor(r() * 6)];
  const skin = ["#f1c7a5", "#d9a27a", "#a8704a", "#7a4a2b"][Math.floor(r() * 4)];
  const add = (w: number, h: number, d: number, c: string, y: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: c }));
    m.position.y = y;
    m.castShadow = true;
    g.add(m);
  };
  add(0.36, 0.5, 0.2, "#3b4a5a", 0.25);
  add(0.44, 0.5, 0.26, shirt, 0.75);
  add(0.36, 0.36, 0.36, skin, 1.2);
  return g;
}

export default function StormTest({ bp, rec, onDone, onBack }: { bp: Blueprint; rec: BuildRec; onDone: (o: TestOutcome) => void; onBack: () => void }) {
  const lang = useGameLang();
  const stats = statsOf(bp, rec.picks) as unknown as HouseStats;
  const hostRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"storm" | "result" | "tour">("storm");
  const [wind, setWind] = useState(0);
  const [hearts, setHearts] = useState(0);
  const [run, setRun] = useState(0);
  const result = stormResult(stats);
  const tour = openHouse(stats);
  const modeRef = useRef(mode);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    if (!hostRef.current) return;
    let st: Stage;
    try {
      st = new Stage(hostRef.current, { fov: 45, sky: "#8fd3ff", shadows: true });
    } catch {
      return;
    }
    const s = st.scene;
    const sky = new THREE.Color("#8fd3ff"),
      storm = new THREE.Color("#4b5866");
    const island = new THREE.Mesh(new THREE.CylinderGeometry(13, 14, 1, 40), new THREE.MeshLambertMaterial({ color: "#6cc24a" }));
    island.position.y = -0.5;
    island.receiveShadow = true;
    s.add(island);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshLambertMaterial({ color: "#2f9fe0" }));
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -0.8;
    s.add(sea);
    const trees = [blockTree(-8, -5), blockTree(8, -6, 1.2), blockTree(-9, 5, 0.9), blockTree(9, 4)];
    s.add(...trees);
    const house = buildModel(bp, { picks: rec.picks, main: rec.main, accent: rec.accent });
    s.add(house.group);
    // rain
    const N = 900;
    const drops = new Float32Array(N * 3);
    const r = seeded("rain");
    for (let i = 0; i < N; i++) drops.set([-14 + r() * 28, r() * 16, -14 + r() * 28], i * 3);
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute("position", new THREE.BufferAttribute(drops, 3));
    const rainMat = new THREE.PointsMaterial({ color: "#dff3ff", size: 0.12, transparent: true, opacity: 0 });
    const rain = new THREE.Points(rainGeo, rainMat);
    s.add(rain);
    // visitors for the Open House
    const vr = seeded(`visitors-${run}`);
    const people = Array.from({ length: tour.visitors }, (_, i) => {
      const v = visitor(vr);
      const a = (i / tour.visitors) * Math.PI - Math.PI / 2;
      const gx = tour.visitors > 1 ? -2.6 + (i * 5.2) / (tour.visitors - 1) : 0;
      v.userData = { start: new THREE.Vector3(Math.sin(a) * 11, 0, 6 + Math.cos(a) * 5), goal: new THREE.Vector3(gx, 0, 4.9 + (i % 2) * 0.6), delay: i * 0.7, heart: null };
      v.position.copy(v.userData.start);
      v.visible = false;
      s.add(v);
      return v;
    });
    let yaw = 0.5;
    let dragged = 0;
    const off = dragTurn(st.renderer.domElement, (dx) => {
      yaw += dx * 0.01;
      dragged = 2;
    });
    let t = 0;
    let tourT = 0;
    let lastUi = 0;
    let given = 0;
    let finished = false;
    let thunder = 4;
    st.onFrame = (dt, now, raw) => {
      const m = modeRef.current;
      if (m === "storm") t += raw;
      const w = m === "storm" ? windAt(t) : 0;
      const k = w / 10;
      st.scene.background = sky.clone().lerp(storm, k);
      rainMat.opacity = Math.min(0.85, k * 1.2);
      const pos = rainGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < N; i++) {
        let y = pos.getY(i) - dt * (8 + k * 10);
        let x = pos.getX(i) + dt * k * 9;
        if (y < 0) y += 16;
        if (x > 14) x -= 28;
        pos.setXY(i, x, y);
      }
      pos.needsUpdate = true;
      for (const tr of trees) tr.rotation.z = -Math.sin(now * 3) * 0.05 * k - k * 0.12;
      const sh = shakeAt(w, stats.strength);
      house.group.position.x = Math.sin(now * 37) * sh * 0.12;
      house.group.rotation.z = Math.sin(now * 23) * sh * 0.03;
      if (m === "storm" && w > 7 && (thunder -= dt) < 0) {
        thunder = 3 + Math.random() * 2;
        sfx("nanoBump");
      }
      if (m === "storm" && t >= STORM_SECONDS && !finished) {
        finished = true;
        sfx("skyFinish");
        setMode("result");
        onDoneRef.current({ stars: result.stars, score: result.score });
      }
      if (m === "tour") {
        tourT += raw;
        for (const p of people) {
          const d = p.userData as { start: THREE.Vector3; goal: THREE.Vector3; delay: number; heart: THREE.Sprite | null };
          const k2 = Math.max(0, Math.min(1, (tourT - d.delay) / 3));
          p.visible = tourT > d.delay;
          const goal = d.goal;
          p.position.lerpVectors(d.start, goal, k2);
          p.rotation.y = Math.atan2(goal.x - d.start.x, goal.z - d.start.z);
          p.position.y = k2 < 1 ? Math.abs(Math.sin(tourT * 9)) * 0.08 : 0;
          if (k2 >= 1 && !d.heart) {
            d.heart = label("❤️", "rgba(255,255,255,0.9)", "#e5383b");
            d.heart.scale.set(2, 0.5, 1);
            d.heart.position.set(0, 2, 0);
            p.add(d.heart);
            p.rotation.y = Math.PI;
            given++;
            sfx("star");
          }
          if (d.heart) d.heart.position.y = 2 + Math.sin(tourT * 4) * 0.1;
        }
      }
      // the camera circles slowly (drag to look around yourself)
      dragged = Math.max(0, dragged - dt);
      if (!dragged) yaw += dt * (m === "tour" ? 0.25 : 0.08);
      const dist = m === "tour" ? 14 : 16;
      st.camera.position.set(Math.sin(yaw) * dist, 6 + (m === "tour" ? 0 : 1), Math.cos(yaw) * dist);
      st.camera.lookAt(0, 1.6, 0);
      if (now - lastUi > 0.1) {
        lastUi = now;
        setWind(w);
        if (m === "tour") setHearts(Math.round((tour.hearts * given) / Math.max(1, people.length)));
      }
    };
    return () => {
      off();
      house.dispose();
      st.dispose();
    };
    // a new run rebuilds the scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const meter = (icon: string, name: string, v: number, color: string) => (
    <div className="flex items-center gap-2">
      <span className="w-20 text-sm font-extrabold text-white">
        {icon} {name}
      </span>
      <span className="h-4 w-32 overflow-hidden rounded-full bg-white/30 sm:w-48">
        <span className="block h-full rounded-full transition-all" style={{ width: `${v * 10}%`, background: color }} />
      </span>
    </div>
  );

  return (
    <div className="fixed inset-0 z-40 select-none bg-[#8fd3ff]" lang={lang}>
      <div ref={hostRef} className="absolute inset-0" />
      <button type="button" onClick={onBack} className="absolute left-2 top-2 min-h-11 rounded-2xl bg-white/92 px-4 text-sm font-extrabold text-[#1d2a36] shadow">
        ← {tx(lang, "อู่", "Garage")}
      </button>
      {mode === "storm" && (
        <div className="absolute right-2 top-2 space-y-1.5 rounded-2xl bg-[#1d2a36]/75 p-3">
          {meter("🌬️", tx(lang, "ลม", "Wind"), wind, "#8fd3ff")}
          {meter("🌧️", tx(lang, "ฝน", "Rain"), wind, "#2f6fe0")}
          {meter("🛡️", tx(lang, "บ้าน", "House"), stats.strength, "#43c463")}
          <div className="text-xs font-bold text-white/85">{tx(lang, "ลมแรงกว่าบ้านของเธอ บ้านจะสั่น!", "Wind stronger than your house makes it shake!")}</div>
        </div>
      )}
      {mode === "tour" && (
        <div className="absolute inset-x-0 top-2 flex justify-center">
          <div className="rounded-2xl bg-white/92 px-4 py-2 text-2xl font-extrabold text-[#e5383b]">❤️ {tx(lang, `${hearts} หัวใจ`, `${hearts} hearts`)}</div>
        </div>
      )}
      {mode === "result" && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0d1b2a]/40 p-3">
          <div className="botopia-pop w-full max-w-md rounded-3xl bg-white p-5 text-center shadow-2xl">
            <div className="text-5xl" aria-hidden>
              🏠🌈
            </div>
            <h2 className="mt-1 flex items-center justify-center gap-2 text-3xl font-extrabold text-[#1d2a36]">
              {tx(lang, "บ้านของเธอแข็งแรงมาก!", "Your house stood strong!")} <Say text={tx(lang, `บ้านของเธอแข็งแรงมาก! ได้ ${result.stars} ดาว`, `Your house stood strong! ${result.stars} stars.`)} />
            </h2>
            <div className="mt-1 text-4xl text-[#ffb020]" aria-label={tx(lang, `${result.stars} ดาว`, `${result.stars} stars`)}>
              {"★".repeat(result.stars)}
              <span className="text-[#d5dde5]">{"★".repeat(3 - result.stars)}</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="rounded-2xl bg-[#e7f7ea] p-2">
                <div className="text-2xl font-extrabold text-[#2c8c45]">{result.safe}%</div>
                <div className="text-xs font-bold text-[#6b7a88]">🛡️ {tx(lang, "ปลอดภัยและนิ่ง", "Safe and still")}</div>
              </div>
              <div className="rounded-2xl bg-[#eef9ff] p-2">
                <div className="text-2xl font-extrabold text-[#0b5f86]">{result.dry}%</div>
                <div className="text-xs font-bold text-[#6b7a88]">🧸 {tx(lang, "แห้งและอุ่น", "Dry and warm")}</div>
              </div>
            </div>
            {result.stars < 3 && <p className="mt-2 rounded-2xl bg-[#fff6e5] p-2 text-sm font-bold text-[#8a4b00]">{tx(lang, "เคล็ดลับ: 🧱 ผนังอิฐและหลังคากระเบื้องช่วยเพิ่ม 🛡️ ความแข็งแรง", "Tip: 🧱 brick walls and a tile roof add 🛡️ Strength.")}</p>}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <BigButton onClick={() => setMode("tour")} color="#ff5ca8" shadow="#c43d7a">
                🏡 {tx(lang, "เปิดบ้านต้อนรับ", "Open House")}
              </BigButton>
              <BigButton
                onClick={() => {
                  setMode("storm");
                  setRun((x) => x + 1);
                }}
              >
                🔁 {tx(lang, "ทดสอบพายุอีกครั้ง", "Storm again")}
              </BigButton>
            </div>
          </div>
        </div>
      )}
      {mode === "tour" && (
        <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2 px-3">
          <BigButton onClick={onBack} color="#2f6fe0" shadow="#1d4fa8">
            🔧 {tx(lang, "กลับไปที่อู่", "Back to the garage")}
          </BigButton>
        </div>
      )}
    </div>
  );
}
