"use client";

// Build Lab — the spaceship: hold the button to fly up to orbit, then land softly on the moon.
// The helper (on by default) flies for the youngest; the stats decide how much fuel is left and
// how fast a landing is still safe.

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { statsOf, type Blueprint } from "@/lib/botopia/build/blueprints";
import { ORBIT, MOON_START, autoBurn, landScore, landStars, landStart, landStep, launchStart, launchStep, shipParams, type ShipStats } from "@/lib/botopia/build/launch";
import type { BuildRec, TestOutcome } from "@/lib/botopia/build/state";
import { seeded } from "@/lib/botopia/build/crates";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { buildModel } from "./model3d";
import { Stage } from "./stage3d";
import { BigButton, Say } from "./parts";

type Phase = "launch" | "space" | "land" | "done";

export default function LaunchTest({ bp, rec, onDone, onBack }: { bp: Blueprint; rec: BuildRec; onDone: (o: TestOutcome) => void; onBack: () => void }) {
  const lang = useGameLang();
  const hostRef = useRef<HTMLDivElement>(null);
  const hold = useRef(false);
  const [helper, setHelper] = useState(true);
  const helperRef = useRef(helper);
  useEffect(() => {
    helperRef.current = helper;
  }, [helper]);
  const [phase, setPhase] = useState<Phase>("launch");
  const [hud, setHud] = useState({ h: 0, v: 0, fuel: 1, msg: "" });
  const [result, setResult] = useState<{ touch: number; stars: number; fuel: number } | null>(null);
  const [run, setRun] = useState(0);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });
  const p = shipParams(statsOf(bp, rec.picks) as unknown as ShipStats);

  useEffect(() => {
    if (!hostRef.current) return;
    let st: Stage;
    try {
      st = new Stage(hostRef.current, { fov: 55, sky: "#8fd3ff", shadows: false });
    } catch {
      return;
    }
    const s = st.scene;
    const day = new THREE.Color("#8fd3ff"),
      night = new THREE.Color("#050816");
    // Earth: grass, the launch pad and a tower
    const earth = new THREE.Group();
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshLambertMaterial({ color: "#6cc24a" }));
    grass.rotation.x = -Math.PI / 2;
    const padMesh = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 0.4, 24), new THREE.MeshLambertMaterial({ color: "#9aa7b4" }));
    padMesh.position.y = 0.2;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.6, 8, 0.6), new THREE.MeshLambertMaterial({ color: "#e5383b" }));
    tower.position.set(-2.6, 4, 0);
    earth.add(grass, padMesh, tower);
    s.add(earth);
    // stars for space
    const r = seeded("stars");
    const sp = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      const a = r() * Math.PI * 2,
        b = r() * Math.PI - Math.PI / 2;
      sp.set([Math.cos(a) * Math.cos(b) * 150, Math.sin(b) * 150, Math.sin(a) * Math.cos(b) * 150], i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    const starMat = new THREE.PointsMaterial({ color: "#ffffff", size: 0.8, transparent: true, opacity: 0 });
    const stars = new THREE.Points(starGeo, starMat);
    s.add(stars);
    // the moon surface (shown for the landing)
    const moon = new THREE.Group();
    const surface = new THREE.Mesh(new THREE.CylinderGeometry(60, 60, 2, 48), new THREE.MeshLambertMaterial({ color: "#b8bcc4" }));
    surface.position.y = -1;
    moon.add(surface);
    for (let i = 0; i < 18; i++) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(1 + r() * 3, 1.5 + r() * 3, 0.3, 20), new THREE.MeshLambertMaterial({ color: "#9a9ea6" }));
      c.position.set(-40 + r() * 80, 0.05, -40 + r() * 80);
      if (Math.hypot(c.position.x, c.position.z) > 6) moon.add(c);
    }
    const landPad = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.12, 24), new THREE.MeshLambertMaterial({ color: "#ffd23f", emissive: "#ffd23f", emissiveIntensity: 0.3 }));
    landPad.position.y = 0.06;
    moon.add(landPad);
    moon.visible = false;
    s.add(moon);
    const planet = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 16), new THREE.MeshLambertMaterial({ color: "#2f6fe0" }));
    planet.position.set(-50, 30, -80);
    planet.visible = false;
    s.add(planet);
    // the ship and its flame
    const ship = buildModel(bp, { picks: rec.picks, main: rec.main, accent: rec.accent });
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.6, 12), new THREE.MeshBasicMaterial({ color: "#ffb020", transparent: true, opacity: 0.9 }));
    flame.rotation.x = Math.PI;
    flame.position.y = -0.6;
    ship.group.add(flame);
    s.add(ship.group);

    let launch = launchStart(p);
    let land = landStart(p);
    let ph: Phase = "launch";
    let acc = 0;
    let lastUi = 0;
    let spaceT = 0;
    let fellT = 0;
    let rumble = 0;
    const toLand = () => {
      ph = "land";
      setPhase("land");
      earth.visible = false;
      moon.visible = true;
      planet.visible = true;
      starMat.opacity = 1;
      st.scene.background = night.clone();
    };
    st.onFrame = (dt, now, raw) => {
      let firing = false;
      if (ph === "launch") {
        if (fellT > 0) {
          fellT -= raw;
          if (fellT <= 0) launch = launchStart(p);
        } else {
          acc += raw;
          while (acc >= 1 / 60) {
            acc -= 1 / 60;
            const on = hold.current || helperRef.current;
            launch = launchStep(p, launch, on, 1 / 60);
            firing = on && launch.fuel > 0;
          }
          if (launch.fell) {
            fellT = 2.2;
            sfx("oops");
          }
          if (launch.orbit) {
            ph = "space";
            setPhase("space");
            sfx("skyFinish");
          }
        }
        const k = Math.min(1, launch.h / ORBIT);
        st.scene.background = day.clone().lerp(night, k);
        starMat.opacity = Math.max(0, k * 1.4 - 0.4);
        ship.group.position.set(0, launch.h + 0.3, 0);
        st.camera.position.set(9, launch.h + 4, 12);
        st.camera.lookAt(0, launch.h + 2, 0);
      } else if (ph === "space") {
        spaceT += raw;
        ship.group.rotation.z = Math.min(Math.PI / 2, spaceT);
        ship.group.position.y += dt * 6;
        st.camera.lookAt(ship.group.position);
        if (spaceT > 2.5) {
          ship.group.rotation.z = 0;
          toLand();
        }
      } else if (ph === "land") {
        acc += raw;
        while (acc >= 1 / 60 && !land.landed) {
          acc -= 1 / 60;
          const on = hold.current || (helperRef.current && autoBurn(p, land));
          land = landStep(p, land, on, 1 / 60);
          firing = on && land.fuel > 0;
        }
        ship.group.position.set(0, land.h + 0.02, 0);
        st.camera.position.set(10, land.h * 0.6 + 4, 14);
        st.camera.lookAt(0, land.h * 0.7 + 1, 0);
        if (land.landed) {
          ph = "done";
          setPhase("done");
          const stars = landStars(p, land);
          sfx(stars >= 2 ? "skyFinish" : "nanoBump");
          setResult({ touch: land.touch, stars, fuel: Math.round((land.fuel / p.landBurn) * 100) });
          onDoneRef.current({ stars, score: landScore(p, land) });
        }
      }
      flame.visible = firing;
      flame.scale.setScalar(0.85 + Math.sin(now * 40) * 0.15);
      if (firing && (rumble -= dt) < 0) {
        rumble = 0.25;
        sfx("nanoStep");
      }
      if (now - lastUi > 0.1) {
        lastUi = now;
        if (ph === "launch") setHud({ h: launch.h, v: launch.v, fuel: launch.fuel / p.burn, msg: fellT > 0 ? "Out of fuel! Nano refuels your rocket. Hold longer!" : "" });
        else if (ph === "land") setHud({ h: land.h, v: land.v, fuel: land.fuel / p.landBurn, msg: "" });
      }
    };
    return () => {
      ship.dispose();
      st.dispose();
    };
    // a new run rebuilds the scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  useEffect(() => {
    const set = (e: KeyboardEvent, on: boolean) => {
      if (e.key !== " " && e.key !== "ArrowUp") return;
      hold.current = on;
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

  const speed = Math.abs(hud.v);
  const tooFast = phase === "land" && -hud.v > p.safe;
  return (
    <div className="fixed inset-0 z-40 select-none bg-[#050816]" lang={lang}>
      <div ref={hostRef} className="absolute inset-0" />
      <div className="absolute left-2 top-2 flex flex-col gap-2">
        <button type="button" onClick={onBack} className="min-h-11 rounded-2xl bg-white/92 px-4 text-sm font-extrabold text-[#1d2a36] shadow">
          ← {tx(lang, "อู่", "Garage")}
        </button>
        <button type="button" onClick={() => setHelper((h) => !h)} aria-pressed={helper} className={`min-h-11 rounded-2xl px-3 text-sm font-extrabold shadow ${helper ? "bg-[#43c463] text-white" : "bg-white/92 text-[#1d2a36]"}`}>
          🤖 {tx(lang, `ตัวช่วย${helper ? "เปิด" : "ปิด"}`, `Helper ${helper ? "on" : "off"}`)}
        </button>
      </div>
      {(phase === "launch" || phase === "land") && (
        <div className="absolute right-2 top-2 w-56 space-y-1.5 rounded-2xl bg-[#1d2a36]/80 p-3 text-sm font-extrabold text-white">
          <div>{phase === "launch" ? tx(lang, "🚀 บินขึ้นสู่อวกาศ!", "🚀 Fly up to space!") : tx(lang, "🌕 ลงจอดเบาๆ บนแท่น!", "🌕 Land softly on the pad!")}</div>
          <div className="flex items-center gap-2">
            ⛽
            <span className="h-3 flex-1 overflow-hidden rounded-full bg-white/25">
              <span className="block h-full rounded-full bg-[#b6e33a]" style={{ width: `${Math.round(hud.fuel * 100)}%` }} />
            </span>
          </div>
          <div className="flex items-center gap-2">
            {phase === "launch" ? "🛰️" : "📏"}
            <span className="h-3 flex-1 overflow-hidden rounded-full bg-white/25">
              <span className="block h-full rounded-full bg-[#8fd3ff]" style={{ width: `${Math.min(100, phase === "launch" ? (hud.h / ORBIT) * 100 : (hud.h / MOON_START.h) * 100)}%` }} />
            </span>
          </div>
          {phase === "land" && (
            <div className={tooFast ? "text-[#ff8a8a]" : "text-[#8bf0a0]"}>
              {tx(lang, `ความเร็ว ${speed.toFixed(1)} · ปลอดภัยเมื่อต่ำกว่า ${p.safe.toFixed(1)} ${tooFast ? "🔥 ช้าลงหน่อย!" : "👍"}`, `Speed ${speed.toFixed(1)} · safe under ${p.safe.toFixed(1)} ${tooFast ? "🔥 slow down!" : "👍"}`)}
            </div>
          )}
        </div>
      )}
      {hud.msg && (
        <div className="absolute inset-x-0 top-24 flex justify-center px-3">
          <div className="rounded-2xl bg-white/95 px-4 py-2 text-center font-extrabold text-[#1d2a36] shadow-lg">{tx(lang, "เชื้อเพลิงหมด! นาโนเติมเชื้อเพลิงให้จรวด กดค้างให้นานขึ้นนะ!", hud.msg)}</div>
        </div>
      )}
      {phase === "space" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="botopia-pop rounded-3xl bg-white/95 px-6 py-4 text-center text-3xl font-extrabold text-[#1d2a36] shadow-2xl">🛰️ {tx(lang, "เธอไปถึงอวกาศแล้ว!", "You made it to space!")}<div className="text-lg text-[#6b7a88]">{tx(lang, "ต่อไปลงจอดบนดวงจันทร์…", "Now land on the moon…")}</div></div>
        </div>
      )}
      {(phase === "launch" || phase === "land") && (
        <div className="absolute inset-x-0 bottom-4 flex justify-center">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              hold.current = true;
            }}
            onPointerUp={() => (hold.current = false)}
            onPointerLeave={() => (hold.current = false)}
            onPointerCancel={() => (hold.current = false)}
            className="h-28 w-56 rounded-full bg-[#ff5d3a] text-2xl font-extrabold text-white shadow-[0_6px_0_#c43d1f] active:translate-y-1"
          >
            🔥 {phase === "launch" ? tx(lang, "กดค้างเพื่อบิน!", "Hold to fly!") : tx(lang, "กดค้างเพื่อชะลอ", "Hold to slow down")}
          </button>
        </div>
      )}
      {result && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0d1b2a]/40 p-3">
          <div className="botopia-pop w-full max-w-md rounded-3xl bg-white p-5 text-center shadow-2xl">
            <div className="text-5xl" aria-hidden>
              🌕🚀
            </div>
            <h2 className="mt-1 flex items-center justify-center gap-2 text-2xl font-extrabold text-[#1d2a36]">
              {result.stars >= 2 ? tx(lang, "ลงจอดบนดวงจันทร์เบาๆ!", "A soft landing on the moon!") : tx(lang, "กึก! ลงจอดแล้ว ทุกคนปลอดภัยดี", "Bump! You landed, and everyone is fine.")}
              <Say text={result.stars >= 2 ? tx(lang, `ลงจอดบนดวงจันทร์เบาๆ! ได้ ${result.stars} ดาว`, `A soft landing on the moon! ${result.stars} stars.`) : tx(lang, "กึก! ลงจอดแล้ว ทุกคนปลอดภัยดี ได้ 1 ดาว", "Bump! You landed, and everyone is fine. 1 star.")} />
            </h2>
            <div className="mt-1 text-4xl text-[#ffb020]" aria-label={tx(lang, `${result.stars} ดาว`, `${result.stars} stars`)}>
              {"★".repeat(result.stars)}
              <span className="text-[#d5dde5]">{"★".repeat(3 - result.stars)}</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="rounded-2xl bg-[#eef9ff] p-2">
                <div className="text-2xl font-extrabold text-[#0b5f86]">{result.touch.toFixed(1)}</div>
                <div className="text-xs font-bold text-[#6b7a88]">{tx(lang, `ความเร็วตอนแตะพื้น (ปลอดภัยเมื่อต่ำกว่า ${p.safe.toFixed(1)})`, `Touchdown speed (safe under ${p.safe.toFixed(1)})`)}</div>
              </div>
              <div className="rounded-2xl bg-[#f3fbe0] p-2">
                <div className="text-2xl font-extrabold text-[#5b7d00]">{result.fuel}%</div>
                <div className="text-xs font-bold text-[#6b7a88]">⛽ {tx(lang, "เชื้อเพลิงที่เหลือ", "Fuel left")}</div>
              </div>
            </div>
            {result.stars < 3 && <p className="mt-2 rounded-2xl bg-[#fff6e5] p-2 text-sm font-bold text-[#8a4b00]">{tx(lang, "เคล็ดลับ: ⛽ ถังใหญ่ขึ้นเหลือเชื้อเพลิงเยอะ 🛡️ ความปลอดภัยทำให้ลงเร็วขึ้นก็ยังนุ่มนวล", "Tip: ⛽ a bigger tank leaves fuel to spare, 🛡️ Safety makes a faster landing still soft.")}</p>}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <BigButton
                onClick={() => {
                  setResult(null);
                  setPhase("launch");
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
