// Build Lab — draws a blueprint build from its shape data (blueprints.ts) as a blocky three.js group.
// Used by the garage preview and by every test course.

import * as THREE from "three";
import type { Blueprint, Paint, Shape } from "@/lib/botopia/build/blueprints";

export interface BuildLook {
  picks: Record<string, string | undefined>;
  main: string;
  accent: string;
}

const FIXED: Record<string, string> = { dark: "#2b333b", metal: "#b8c4cf", glass: "#9fe3ff", light: "#ffe066" };

export interface Model {
  group: THREE.Group;
  /** parts that spin while testing (wheels around x, propellers around z) */
  spinners: Array<{ o: THREE.Object3D; axis: "x" | "y" | "z" }>;
  /** slot id -> its meshes (the garage makes a new part pop) */
  slots: Map<string, THREE.Object3D>;
  dispose: () => void;
}

function geometry(s: Shape): THREE.BufferGeometry {
  if (s.k === "box") return new THREE.BoxGeometry(s.s[0], s.s[1], s.s[2]);
  if (s.k === "cyl") return new THREE.CylinderGeometry(s.s[0], s.s[0], s.s[1], 16);
  if (s.k === "cone") return new THREE.ConeGeometry(s.s[0], s.s[1], s.seg ?? 16);
  return new THREE.SphereGeometry(s.s[0], 16, 12);
}

/** Builds the model. `only` draws just one slot's variant (the garage's floating "try" part). */
export function buildModel(bp: Blueprint, look: BuildLook, only?: { slot: string; variant: string }): Model {
  const group = new THREE.Group();
  const mats = new Map<string, THREE.Material>();
  const geos: THREE.BufferGeometry[] = [];
  const spinners: Model["spinners"] = [];
  const slots = new Map<string, THREE.Object3D>();
  const mat = (p: Paint) => {
    const c = p === "main" ? look.main : p === "accent" ? look.accent : (FIXED[p] ?? p);
    const k = `${p}|${c}`;
    let m = mats.get(k);
    if (!m) {
      m =
        p === "glass"
          ? new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: 0.55 })
          : p === "light"
            ? new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.8 })
            : new THREE.MeshLambertMaterial({ color: c });
      mats.set(k, m);
    }
    return m;
  };
  for (const slot of bp.slots) {
    const vid = only ? (only.slot === slot.id ? only.variant : undefined) : look.picks[slot.id];
    const v = vid ? slot.variants.find((x) => x.id === vid) : undefined;
    if (!v) continue;
    const sg = new THREE.Group();
    sg.name = slot.id;
    for (const s of v.shapes) {
      const g = geometry(s);
      geos.push(g);
      const copies: Array<[number, number]> = [[1, 1]];
      if (s.mx) copies.push([-1, 1]);
      if (s.mz) copies.push(...copies.map(([x]) => [x, -1] as [number, number]));
      for (const [fx, fz] of copies) {
        const m = new THREE.Mesh(g, mat(s.c));
        m.castShadow = true;
        m.receiveShadow = true;
        const holder = new THREE.Group();
        holder.position.set(s.at[0] * fx, s.at[1], s.at[2] * fz);
        holder.rotation.y = (s.rot ?? 0) * fx * fz;
        if (s.axis === "x") m.rotation.z = s.k === "cone" ? -Math.PI / 2 : Math.PI / 2;
        if (s.axis === "z") m.rotation.x = Math.PI / 2;
        if (s.k === "cone" && s.axis === "x" && fx < 0) m.rotation.z = Math.PI / 2;
        if (s.k === "cone" && s.axis === "z" && fz < 0) m.rotation.x = -Math.PI / 2;
        holder.add(m);
        sg.add(holder);
        if (s.spin) spinners.push({ o: holder, axis: s.axis === "x" ? "x" : s.k === "box" ? "z" : (s.axis ?? "y") });
      }
    }
    slots.set(slot.id, sg);
    group.add(sg);
  }
  return {
    group,
    spinners,
    slots,
    dispose: () => {
      for (const g of geos) g.dispose();
      for (const m of mats.values()) m.dispose();
    },
  };
}

/** Turns the spinning parts (wheels by distance driven, propellers by time). */
export function spin(model: Model, amount: number) {
  for (const s of model.spinners) {
    if (s.axis === "x") s.o.rotation.x += amount;
    else if (s.axis === "z") s.o.rotation.z += amount;
    else s.o.rotation.y += amount;
  }
}

/** A canvas label sprite (the same look as the Plaza's signs). */
export function label(text: string, bg: string, fg = "#ffffff"): THREE.Sprite {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const g = c.getContext("2d") as CanvasRenderingContext2D;
  let size = 58;
  g.font = `bold ${size}px 'Baloo 2', system-ui, sans-serif`;
  while (size > 30 && g.measureText(text).width > 440) {
    size -= 4;
    g.font = `bold ${size}px 'Baloo 2', system-ui, sans-serif`;
  }
  const w = Math.min(500, g.measureText(text).width + 64);
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect((512 - w) / 2, 14, w, 100, 50);
  g.fill();
  g.fillStyle = fg;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 256, 66);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false }));
  s.scale.set(4, 1, 1);
  return s;
}

/** Frees every mesh, material and texture under an object. */
export function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    const mat = (m as unknown as { material?: THREE.Material | THREE.Material[] }).material;
    for (const x of mat ? (Array.isArray(mat) ? mat : [mat]) : []) {
      (x as THREE.MeshBasicMaterial).map?.dispose();
      x.dispose();
    }
  });
}
