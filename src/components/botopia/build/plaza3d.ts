// Build Lab in the Plaza: the Build Lab booth (walk in to open the Build Lab) and the item crates
// in the Plaza, the park and on top of the Sky Run. Walk into a crate to pick it up. Added through
// the engine's add-on kit, so engine.ts only needs a tiny hook.

import * as THREE from "three";
import { tx } from "@/lib/botopia/lang";
import { levelLang } from "@/lib/botopia/world";
import type { BotopiaEngine } from "../engine";
import { cratesOf, seeded, waveKey, type Crate } from "@/lib/botopia/build/crates";
import { itemDef } from "@/lib/botopia/build/items";

type Kit = ReturnType<BotopiaEngine["addonKit"]>;

export const BUILD_STATION = "buildlab";

/** The booth: a workbench with a sign, beside the path from the spawn point. */
function booth(kit: Kit) {
  for (let x = 10; x <= 13; x++) {
    kit.block(x, 1, 29, "plank");
    kit.block(x, 2, 30, "metal");
    kit.block(x, 3, 30, "metal");
  }
  kit.block(10, 1, 30, "brick");
  kit.block(13, 1, 30, "brick");
  kit.block(11, 1, 30, "brick");
  kit.block(12, 1, 30, "brick");
  const sign = kit.label(tx(levelLang(), "🔧 ห้องแล็บสร้าง", "🔧 Build Lab"), "#ff7a45");
  sign.scale.set(3.6, 0.9, 1);
  sign.position.set(12, 4.9, 30.2);
  kit.add(sign);
  // a big turning gear over the bench
  const gear = new THREE.Group();
  const m = new THREE.MeshLambertMaterial({ color: "#f5b80f", emissive: "#f5b80f", emissiveIntensity: 0.3 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.15, 14), m);
  disc.rotation.x = Math.PI / 2;
  gear.add(disc);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.15), m);
    tooth.position.set(Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0);
    tooth.rotation.z = a;
    gear.add(tooth);
  }
  gear.position.set(12, 3.3, 29.4);
  kit.add(gear);
  kit.anim((_, dt) => (gear.rotation.z += dt));
  // a little pile of crates on the bench
  for (const [x, c] of [[10.6, "#c8553d"], [11.4, "#2f6fe0"], [12.9, "#43c463"]] as const) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.4), new THREE.MeshLambertMaterial({ color: c }));
    b.position.set(x, 2.2, 29.5);
    b.castShadow = true;
    kit.add(b);
  }
  kit.station(BUILD_STATION, 12, 1, 27.6, 2);
}

/** Free ground (two empty blocks above a solid one) near the top of the world, or null. */
function ground(kit: Kit, x: number, z: number, maxY: number): number | null {
  for (let y = maxY; y >= 0; y--) {
    const t = kit.blockAt(x, y, z);
    if (!t) continue;
    if (t === "leaves" || t === "log" || t === "lava" || t === "glass") return null;
    if (kit.blockAt(x, y + 1, z) || kit.blockAt(x, y + 2, z)) return null;
    return y + 1;
  }
  return null;
}

function spots(kit: Kit, zone: "plaza" | "park", wave: string, n: number): Array<[number, number, number]> {
  const cands: Array<[number, number, number]> = [];
  if (zone === "plaza") {
    for (let x = 1; x < 34; x++)
      for (let z = 1; z < 34; z++) {
        const d = Math.hypot(x + 0.5 - 17, z + 0.5 - 17);
        if (d < 3.5 || d > 15) continue;
        // keep the Sky Run, the booth and the portal doorways clear
        if (x >= 20 && z >= 23) continue;
        if (x >= 9 && x <= 14 && z >= 26) continue;
        const y = ground(kit, x, z, 3);
        if (y === 1 && !kit.blockAt(x, 1, z - 1) && !kit.blockAt(x, 1, z + 1)) cands.push([x + 0.5, y, z + 0.5]);
      }
  } else {
    for (let x = -7; x < 42; x++)
      for (let z = -25; z < -4; z++) {
        const y = ground(kit, x, z, 6);
        if (y !== null && y <= 3) cands.push([x + 0.5, y, z + 0.5]);
      }
  }
  // the same shuffle for everyone on this wave
  const r = seeded(`${wave}/spots/${zone}`);
  for (let i = cands.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [cands[i], cands[j]] = [cands[j], cands[i]];
  }
  // spread them out: skip spots too close to one already chosen
  const out: Array<[number, number, number]> = [];
  for (const c of cands) {
    if (out.every((o) => Math.hypot(o[0] - c[0], o[2] - c[2]) > 5)) out.push(c);
    if (out.length >= n) break;
  }
  return out;
}

function crateMesh(kit: Kit, c: Crate): THREE.Group {
  const d = itemDef(c.item);
  const g = new THREE.Group();
  const wood = new THREE.MeshLambertMaterial({ color: c.zone === "sky" ? "#ffd23f" : "#b07a3c", emissive: c.zone === "sky" ? "#ffb020" : "#000000", emissiveIntensity: 0.4 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), wood);
  box.castShadow = true;
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.16, 0.74), new THREE.MeshLambertMaterial({ color: d?.color ?? "#ffffff" }));
  g.add(box, band);
  const tag = kit.label(d?.icon ?? "📦", "rgba(255,255,255,0.92)");
  tag.scale.set(1.6, 0.4, 1);
  tag.position.set(0, 0.95, 0);
  g.add(tag);
  return g;
}

export interface BuildLabPlaza {
  /** crates opened on the current wave (from the save) */
  taken: () => { wave: string; ids: string[] };
  /** the player walked into a crate */
  onTake: (c: Crate, wave: string) => void;
}

/** Adds the booth and the crates; call from engine.onHubBuilt (it runs again after a park change). */
export function addBuildLab(engine: BotopiaEngine, opts: BuildLabPlaza) {
  const kit = engine.addonKit();
  booth(kit);
  kit.rebuild();
  let wave = "";
  let live: Array<{ c: Crate; g: THREE.Group; y: number }> = [];
  const place = () => {
    for (const l of live) kit.remove(l.g);
    live = [];
    wave = waveKey();
    const t = opts.taken();
    const taken = t.wave === wave ? t.ids : [];
    for (const zone of ["plaza", "park", "sky"] as const) {
      const crates = cratesOf(zone, wave);
      const where: Array<[number, number, number]> = zone === "sky" ? [[22.4, 11, 27.4]] : spots(kit, zone, wave, crates.length);
      crates.forEach((c, i) => {
        if (taken.includes(c.id) || !where[i]) return;
        const [x, y, z] = where[i];
        const g = crateMesh(kit, c);
        g.position.set(x, y + 0.35, z);
        kit.add(g);
        live.push({ c, g, y: y + 0.35 });
      });
    }
  };
  place();
  let check = 0;
  kit.anim((t, dt) => {
    const p = kit.player();
    for (let i = live.length - 1; i >= 0; i--) {
      const l = live[i];
      l.g.rotation.y += dt * 0.8;
      l.g.position.y = l.y + Math.sin(t * 2.5 + i) * 0.06;
      if (Math.hypot(p.x - l.g.position.x, p.z - l.g.position.z) < 0.95 && Math.abs(p.y + 0.4 - l.y) < 1.4) {
        kit.burst(l.g.position.clone(), [itemDef(l.c.item)?.color ?? "#ffd23f", "#ffffff", "#ffd23f"]);
        kit.remove(l.g);
        live.splice(i, 1);
        opts.onTake(l.c, wave);
      }
    }
    // a new half hour: new crates
    check -= dt;
    if (check < 0) {
      check = 5;
      if (waveKey() !== wave) place();
    }
  });
}
