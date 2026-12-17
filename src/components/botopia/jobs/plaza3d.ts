// Dream Jobs City in the Plaza: a sky-blue city gate west of the spawn point (walk in to open the
// city). Added through the engine's add-on kit, like the Build Lab booth, so engine.ts is unchanged.

import * as THREE from "three";
import { tx } from "@/lib/botopia/lang";
import { levelLang } from "@/lib/botopia/world";
import type { BotopiaEngine } from "../engine";
import { JOBS } from "@/lib/botopia/jobs/jobs";

export const JOBS_STATION = "jobscity";

/** Builds the gate: two tower pillars, an arch, a glowing doorway, a sign and little job icons. */
export function addJobsGate(engine: BotopiaEngine) {
  const kit = engine.addonKit();
  const X = 6,
    Z = 27;
  for (let y = 1; y <= 4; y++) {
    kit.block(X - 2, y, Z, y === 4 ? "gold" : "glass");
    kit.block(X + 2, y, Z, y === 4 ? "gold" : "glass");
  }
  for (let dx = -2; dx <= 2; dx++) kit.block(X + dx, 5, Z, dx === 0 ? "gold" : "metal");
  kit.rebuild();
  const door = new THREE.Mesh(
    new THREE.PlaneGeometry(3, 4),
    new THREE.MeshBasicMaterial({ color: "#5ab8ff", transparent: true, opacity: 0.7, side: THREE.DoubleSide }),
  );
  door.position.set(X + 0.5, 3, Z + 0.5);
  kit.add(door);
  kit.anim((t) => {
    (door.material as THREE.MeshBasicMaterial).opacity = 0.55 + Math.sin(t * 2) * 0.15;
  });
  const sign = kit.label(tx(levelLang(), "🏙️ เมืองอาชีพในฝัน", "🏙️ Dream Jobs City"), "#2f6fe0");
  sign.scale.set(4.2, 1.05, 1);
  sign.position.set(X + 0.5, 6.7, Z + 0.5);
  kit.add(sign);
  // the open jobs float over the gate
  const gap = 4 / Math.max(1, JOBS.length - 1);
  const icons = JOBS.map((j, i) => {
    const s = kit.label(j.icon, "rgba(255,255,255,0.9)");
    s.scale.set(0.8, 0.4, 1);
    s.position.set(X - 1.5 + i * gap, 5.9, Z + 0.7);
    kit.add(s);
    return s;
  });
  kit.anim((t) => icons.forEach((s, i) => (s.position.y = 5.9 + Math.sin(t * 2 + i) * 0.12)));
  kit.station(JOBS_STATION, X + 0.5, 1, Z - 1.2, 1.8);
}
