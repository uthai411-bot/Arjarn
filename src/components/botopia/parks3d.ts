// Botopia parks in 3D: the land north of the Plaza, rebuilt for the park the child picked (parks.ts),
// plus each park's landmark, which also stands far behind every level island. Rides move, trampolines
// throw you high, and splashing into a pool or the harbour lands you back at the park gate.
// Meshes only decorate; anything the child can stand on or bump into is a voxel (kit.set).

import * as THREE from "three";
import type { ParkId } from "@/lib/botopia/parks";

export type { ParkId };

/** What the engine lends a park builder. */
export interface ParkKit {
  set: (x: number, y: number, z: number, t: string) => void;
  del: (x: number, y: number, z: number) => void;
  add: (...o: THREE.Object3D[]) => void;
  anim: (f: (t: number, dt: number) => void) => void;
  /** a trampoline cell */
  bounce: (x: number, z: number) => void;
  label: (text: string, bg: string) => THREE.Sprite;
  tree: (x: number, h: number, z: number) => void;
  flowers: (x: number, h: number, z: number, seed: number) => void;
}

export interface Area {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

export const PARK_SKY: Record<ParkId, { sky: string; fog: string; water: string }> = {
  meadow: { sky: "#8fd3ff", fog: "#bfe6ff", water: "#2f9fe0" },
  splash: { sky: "#7fdcff", fog: "#c4f1ff", water: "#1fb8e8" },
  fair: { sky: "#9fd0ff", fog: "#ffe3c4", water: "#2f9fe0" },
  bricks: { sky: "#8ccfff", fog: "#d8ecff", water: "#2a8fe0" },
  harbor: { sky: "#a3d4f5", fog: "#d6e9f5", water: "#1f7fc4" },
  future: { sky: "#9fb2ff", fog: "#d4c8ff", water: "#3b6fd8" },
};

// ------------------------------------------------------------ shared pieces

const mats = new Map<string, THREE.MeshLambertMaterial>();
function mat(c: string, glow = false): THREE.MeshLambertMaterial {
  const k = `${c}|${glow}`;
  let m = mats.get(k);
  if (!m) {
    m = new THREE.MeshLambertMaterial(glow ? { color: c, emissive: c, emissiveIntensity: 0.85 } : { color: c });
    mats.set(k, m);
  }
  return m;
}
const geos = new Map<string, THREE.BufferGeometry>();
function boxGeo(w: number, h: number, d: number) {
  const k = `b${w},${h},${d}`;
  let g = geos.get(k);
  if (!g) geos.set(k, (g = new THREE.BoxGeometry(w, h, d)));
  return g;
}
function bx(w: number, h: number, d: number, c: string, x = 0, y = 0, z = 0, glow = false) {
  const m = new THREE.Mesh(boxGeo(w, h, d), mat(c, glow));
  m.position.set(x, y, z);
  return m;
}
function cyl(rt: number, rb: number, h: number, c: string, x = 0, y = 0, z = 0, seg = 12, glow = false) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(c, glow));
  m.position.set(x, y, z);
  return m;
}
function group(x = 0, y = 0, z = 0, ...kids: THREE.Object3D[]) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  if (kids.length) g.add(...kids);
  return g;
}

const RAINBOW = ["#e5383b", "#ff8a1f", "#ffcf33", "#43a047", "#2f6fe0", "#7c4dff"];

/** Fill the land: `top` says the surface block of each cell (null = water). */
function ground(k: ParkKit, a: Area, top: (x: number, z: number) => string | null) {
  for (let x = a.x0; x <= a.x1; x++)
    for (let z = a.z0; z <= a.z1; z++) {
      const t = top(x, z);
      if (!t) continue;
      k.set(x, -1, z, "stone");
      k.set(x, 0, z, t);
    }
}

/** A column of blocks from y 1 up to h (walls, stairs). */
function stack(k: ParkKit, x: number, z: number, h: number, t: string, from = 1) {
  for (let y = from; y <= h; y++) k.set(x, y, z, t);
}

/** Trampoline: a bright mat on the ground and a bounce cell. */
function trampoline(k: ParkKit, x: number, z: number, color: string) {
  k.bounce(x, z);
  const g = group(x + 0.5, 1, z + 0.5, cyl(0.48, 0.48, 0.08, color, 0, 0.05, 0, 16), cyl(0.52, 0.52, 0.05, "#1d2a36", 0, 0.01, 0, 16));
  k.add(g);
}

function sign(k: ParkKit, text: string, bg: string, x: number, y: number, z: number, w = 3.6) {
  const l = k.label(text, bg);
  l.scale.set(w, w / 4, 1);
  l.position.set(x, y, z);
  k.add(l);
}

// ------------------------------------------------------------ landmarks (meshes only)

function windmill(k: ParkKit) {
  const g = group();
  g.add(cyl(1.1, 1.6, 7, "#f2e6d0", 0, 3.5, 0, 8), new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.8, 8), mat("#c0392b")));
  g.children[1].position.y = 7.9;
  const blades = group(0, 6.2, 1.25);
  for (let i = 0; i < 4; i++) {
    const arm = group();
    arm.rotation.z = (i * Math.PI) / 2;
    arm.add(bx(0.25, 4.2, 0.08, "#8a5d39", 0, 2.1, 0), bx(0.9, 3, 0.05, "#ffffff", 0.55, 2.4, 0));
    blades.add(arm);
  }
  g.add(blades, cyl(0.25, 0.25, 0.4, "#8a5d39", 0, 6.2, 1.1, 8));
  k.anim((_, dt) => (blades.rotation.z += dt * 0.8));
  return g;
}

function slideTower() {
  const g = group();
  g.add(bx(2.6, 7, 2.6, "#f4f4f4", 0, 3.5, 0), bx(3.2, 0.3, 3.2, "#ff5c8a", 0, 7.15, 0));
  // a spiral tube slide around the tower
  for (let i = 0; i < 28; i++) {
    const a = i * 0.45,
      y = 7 - i * 0.24;
    const p = bx(1, 0.35, 0.9, RAINBOW[i % 6], Math.cos(a) * 2.4, y, Math.sin(a) * 2.4);
    p.rotation.y = -a;
    g.add(p);
  }
  const umb = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.2, 8), mat("#ffcf33"));
  umb.position.y = 8.3;
  g.add(umb, cyl(0.12, 0.12, 1.2, "#ffffff", 0, 7.7, 0, 6));
  return g;
}

function ferris(k: ParkKit, r = 7) {
  const g = group();
  const wheel = group(0, r + 2.2, 0);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.16, 6, 40), mat("#e5383b"));
  const rim2 = rim.clone();
  rim.position.z = 0.5;
  rim2.position.z = -0.5;
  wheel.add(rim, rim2, cyl(0.5, 0.5, 1.4, "#ffcf33", 0, 0, 0, 10));
  wheel.children[2].rotation.x = Math.PI / 2;
  const cabins: THREE.Object3D[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const spoke = bx(0.12, r, 0.12, "#f4f4f4", (Math.cos(a) * r) / 2, (Math.sin(a) * r) / 2, 0);
    spoke.rotation.z = a - Math.PI / 2;
    wheel.add(spoke);
    const cab = group(Math.cos(a) * r, Math.sin(a) * r, 0);
    cab.add(bx(0.06, 0.6, 0.06, "#555555", 0, -0.3, 0), bx(1.1, 0.8, 0.9, RAINBOW[i % 6], 0, -1, 0), bx(1.2, 0.12, 1, "#ffffff", 0, -0.55, 0));
    wheel.add(cab);
    cabins.push(cab);
  }
  for (const s of [-1, 1]) {
    for (const zz of [-0.9, 0.9]) {
      const leg = bx(0.3, r + 3, 0.3, "#9aa0a6", s * 2.2, (r + 2.2) / 2, zz);
      leg.rotation.z = s * 0.3;
      g.add(leg);
    }
  }
  g.add(wheel);
  k.anim((_, dt) => {
    wheel.rotation.z += dt * 0.22;
    for (const c of cabins) c.rotation.z = -wheel.rotation.z;
  });
  return g;
}

function lighthouse(k: ParkKit) {
  const g = group();
  for (let i = 0; i < 6; i++) g.add(cyl(1.55 - i * 0.12, 1.65 - i * 0.12, 2, i % 2 ? "#e5383b" : "#f4f4f4", 0, 1 + i * 2, 0, 14));
  g.add(cyl(1.2, 1.2, 1.4, "#bfe9ff", 0, 12.7, 0, 10), cyl(1.4, 1.4, 0.2, "#1d2a36", 0, 12, 0, 14));
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.2, 12), mat("#e5383b"));
  cap.position.y = 14;
  g.add(cap);
  const lamp = group(0, 12.7, 0);
  const beamMat = new THREE.MeshBasicMaterial({ color: "#fff6b0", transparent: true, opacity: 0.35, depthWrite: false });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.6, 12, 12, 1, true), beamMat);
  beam.rotation.z = Math.PI / 2;
  beam.position.x = 6.5;
  lamp.add(beam, cyl(0.5, 0.5, 0.6, "#fff6b0", 0, 0, 0, 8, true));
  g.add(lamp);
  k.anim((_, dt) => (lamp.rotation.y += dt * 0.9));
  return g;
}

function rocket(k: ParkKit, launches: boolean) {
  const g = group();
  const ship = group();
  ship.add(cyl(0.85, 0.85, 5, "#f4f4f4", 0, 3.2, 0, 14), cyl(0.36, 0.36, 0.12, "#7fdcff", 0, 4.2, 0.82, 10, true));
  ship.children[1].rotation.x = Math.PI / 2;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.8, 14), mat("#e5383b"));
  nose.position.y = 6.6;
  ship.add(nose);
  for (let i = 0; i < 3; i++) {
    const fin = bx(0.12, 1.4, 1, "#e5383b", Math.cos((i * Math.PI * 2) / 3) * 0.95, 1.3, Math.sin((i * Math.PI * 2) / 3) * 0.95);
    fin.rotation.y = (-i * Math.PI * 2) / 3;
    ship.add(fin);
  }
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.8, 10), mat("#ff8a1f", true));
  flame.rotation.x = Math.PI;
  flame.position.y = 0;
  ship.add(flame);
  g.add(ship);
  k.anim((t) => {
    flame.scale.set(1, 0.6 + Math.sin(t * 30) * 0.15, 1);
    if (!launches) return;
    // a launch every 50 s: lift off, fly out of sight, land back gently
    const c = t % 50;
    let y = 0;
    if (c > 30 && c < 36) y = ((c - 30) / 6) ** 2 * 70;
    else if (c >= 36 && c < 40) y = 70;
    else if (c >= 40 && c < 48) y = (1 - (c - 40) / 8) ** 2 * 70;
    ship.position.y = y;
    const burning = c > 29 && c < 48;
    flame.scale.multiplyScalar(burning ? 2.2 : 1);
    ship.position.x = c > 29 && c < 31 ? Math.sin(t * 60) * 0.05 : 0;
  });
  return g;
}

/** Toy bricks: voxels for walking on, wrapped in shiny coloured bricks with studs (two draw calls per colour). */
class Toys {
  private cells = new Map<string, { x: number; y: number; z: number; c: string }>();
  constructor(private k: ParkKit, private solid = true) {}
  put(x: number, y: number, z: number, c: string) {
    this.cells.set(`${x},${y},${z}`, { x, y, z, c });
    if (this.solid) this.k.set(x, y, z, "stone");
  }
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, c: string) {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.put(x, y, z, c);
  }
  build(offset = new THREE.Vector3()) {
    const byColor = new Map<string, Array<{ x: number; y: number; z: number; c: string }>>();
    for (const v of this.cells.values()) {
      const list = byColor.get(v.c) ?? [];
      list.push(v);
      byColor.set(v.c, list);
    }
    const g = group(offset.x, offset.y, offset.z);
    const m = new THREE.Matrix4();
    const cube = boxGeo(1.03, 1.03, 1.03);
    const stud = new THREE.CylinderGeometry(0.14, 0.14, 0.14, 8);
    for (const [c, list] of byColor) {
      const cubes = new THREE.InstancedMesh(cube, mat(c), list.length);
      const tops = list.filter((v) => !this.cells.has(`${v.x},${v.y + 1},${v.z}`));
      const studs = new THREE.InstancedMesh(stud, mat(c), Math.max(1, tops.length * 4));
      list.forEach((v, i) => cubes.setMatrixAt(i, m.makeTranslation(v.x + 0.5, v.y + 0.5, v.z + 0.5)));
      let n = 0;
      for (const v of tops)
        for (const [dx, dz] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) studs.setMatrixAt(n++, m.makeTranslation(v.x + dx, v.y + 1.07, v.z + dz));
      studs.count = tops.length * 4;
      g.add(cubes, studs);
    }
    this.k.add(g);
    return g;
  }
}

function toyCastle(t: Toys, x0: number, z0: number, w: number, d: number) {
  const x1 = x0 + w - 1,
    z1 = z0 + d - 1;
  const gx = Math.floor((x0 + x1) / 2);
  for (let x = x0; x <= x1; x++)
    for (let z = z0; z <= z1; z++) {
      const edge = x === x0 || x === x1 || z === z0 || z === z1;
      if (!edge) continue;
      const gate = z === z1 && Math.abs(x - gx) <= 1;
      for (let y = gate ? 3 : 1; y <= 3; y++) t.put(x, y, z, y === 3 ? "#ffcf33" : "#e5383b");
      if ((x + z) % 2 === 0) t.put(x, 4, z, "#ffcf33");
    }
  for (const [tx, tz] of [[x0, z0], [x1 - 1, z0], [x0, z1 - 1], [x1 - 1, z1 - 1]]) {
    t.box(tx, 1, tz, tx + 1, 6, tz + 1, "#2f6fe0");
    t.put(tx, 7, tz, "#f4f4f4");
    t.put(tx + 1, 7, tz + 1, "#f4f4f4");
  }
}

function castleTower(k: ParkKit) {
  const t = new Toys(k, false);
  toyCastle(t, -4, -3, 9, 7);
  t.box(-1, 1, -1, 1, 9, 1, "#7c4dff");
  t.put(0, 10, 0, "#ffcf33");
  return t.build();
}

/** A park's landmark, standing on a little island far behind a level. */
export function parkLandmark(k: ParkKit, park: ParkId, x: number, z: number) {
  const isle = cyl(6, 6.5, 1.2, "#d8c07a", x, 0.2, z, 20);
  k.add(isle);
  let lm: THREE.Object3D;
  switch (park) {
    case "splash":
      lm = slideTower();
      break;
    case "fair":
      lm = ferris(k, 6);
      break;
    case "bricks":
      lm = castleTower(k);
      break;
    case "harbor":
      lm = lighthouse(k);
      break;
    case "future":
      lm = group(0, 0, 0, rocket(k, true), glowTower(2.5, 0, 11));
      break;
    default:
      lm = windmill(k);
  }
  lm.position.add(new THREE.Vector3(x, 0.8, z));
  lm.scale.setScalar(1.3);
  k.add(lm);
}

function glowTower(x: number, z: number, h: number) {
  const g = group(x, 0, z, bx(2, h, 2, "#c9d6ff", 0, h / 2, 0), bx(2.2, 0.3, 2.2, "#7fdcff", 0, h + 0.15, 0, true));
  for (let y = 2; y < h; y += 2) g.add(bx(2.05, 0.12, 2.05, "#b388ff", 0, y, 0, true));
  return g;
}

// ------------------------------------------------------------ the parks

export function buildPark(k: ParkKit, park: ParkId, a: Area) {
  switch (park) {
    case "splash":
      return splashPark(k, a);
    case "fair":
      return funFair(k, a);
    case "bricks":
      return brickTown(k, a);
    case "harbor":
      return harbourBay(k, a);
    case "future":
      return futureCity(k, a);
    default:
      return meadow(k, a);
  }
}

function meadow(k: ParkKit, a: Area) {
  const pond = (x: number, z: number) => ((x - 3.5) / 5.5) ** 2 + ((z + 15.5) / 4.5) ** 2 < 1;
  ground(k, a, (x, z) => (pond(x, z) ? null : "grass"));
  for (let i = 0; i < 6; i++) k.add(cyl(0.45, 0.45, 0.04, "#3c8f3a", -1 + i * 1.7, 0.66, -15 + Math.sin(i * 2.1) * 2.5, 10));
  // tree house: stairs up to a deck round a big tree
  for (let i = 0; i < 5; i++) stack(k, 22 + i, -13, i + 1, "plank");
  for (let x = 27; x <= 34; x++) for (let z = -20; z <= -12; z++) k.set(x, 5, z, "plank");
  for (let y = 1; y <= 9; y++) for (const [x, z] of [[30, -17], [31, -17], [30, -16], [31, -16]]) k.set(x, y, z, "log");
  for (let x = 27; x <= 34; x++)
    for (let z = -20; z <= -12; z++) {
      const d = Math.hypot(x - 30.5, z + 16.5);
      if (d < 4.2) k.set(x, 10, z, "leaves");
      if (d < 3) k.set(x, 11, z, "leaves");
    }
  for (let x = 27; x <= 34; x++) for (const z of [-20, -12]) if (!(z === -12 && x === 27)) k.add(bx(0.12, 0.7, 1, "#8a5d39", x + 0.5, 6.35, z + 0.5));
  sign(k, "🌳 Tree House", "#43a047", 30.5, 13, -16.5);
  const wm = windmill(k);
  wm.position.set(9, 1, -22);
  k.add(wm);
  for (const [x, z] of [[-5, -7], [-3, -24], [38, -7], [40, -24], [16, -24], [22, -22], [-6, -12]]) k.tree(x, 1, z);
  let seed = 30;
  for (const [x, z] of [[12, -8], [13, -10], [20, -9], [22, -7], [25, -24], [36, -14], [-4, -20], [10, -14]]) k.flowers(x, 1, z, seed++);
  // a picnic blanket and mushroom trampolines
  k.add(bx(3, 0.05, 2, "#e5383b", 17.5, 1.03, -12), bx(1, 0.06, 2, "#ffffff", 17.5, 1.04, -12));
  for (const [x, z] of [[11, -7], [23, -9], [14, -18]]) {
    trampoline(k, x, z, "#e5383b");
    for (let i = 0; i < 3; i++) k.add(cyl(0.08, 0.08, 0.03, "#ffffff", x + 0.3 + i * 0.2, 1.11, z + 0.4 + (i % 2) * 0.2, 6));
  }
  sign(k, "🌳 Sunny Meadow", "#43a047", 17.5, 3.6, -4.5);
}

function splashPark(k: ParkKit, a: Area) {
  const pool = (x: number, z: number) => x >= 3 && x <= 15 && z >= -21 && z <= -10;
  ground(k, a, (x, z) => (pool(x, z) ? null : z > -8 || x < 1 || x > 34 ? "sand" : (x + z) % 2 ? "tile" : "tile2"));
  // bright pool water over the lagoon
  const water = new THREE.Mesh(new THREE.PlaneGeometry(13, 12), new THREE.MeshLambertMaterial({ color: "#39e0f0", transparent: true, opacity: 0.75 }));
  water.rotation.x = -Math.PI / 2;
  water.position.set(9.5, 0.7, -15);
  k.add(water);
  // the giant slide: climb the tower, run down the slide, splash into the pool
  for (let y = 1; y <= 6; y++) for (const [x, z] of [[23, -16], [24, -16], [23, -15], [24, -15]]) k.set(x, y, z, "metal");
  for (let i = 0; i < 6; i++) stack(k, 25 + 0, -20 + i, i + 1, "plank"); // stairs up the back
  for (let i = 0; i < 7; i++) {
    const x = 22 - i,
      h = 6 - i;
    if (h >= 1) stack(k, x, -15, h, "glass");
    k.add(bx(1, 0.5, 0.12, RAINBOW[i % 6], x + 0.5, h + 1.25, -14.94), bx(1, 0.5, 0.12, RAINBOW[i % 6], x + 0.5, h + 1.25, -14.06));
  }
  const top = slideTower();
  top.scale.setScalar(0.35);
  top.position.set(24, 7, -15);
  k.add(top);
  sign(k, "💦 Big Slide", "#00a6d6", 24, 11, -15.5);
  // fountains that jump
  for (const [x, z, ph] of [[29, -9, 0], [32, -9, 1.3], [30.5, -12, 2.6]]) {
    const jet = cyl(0.12, 0.25, 1, "#bff6ff", x, 1.5, z, 8);
    (jet.material as THREE.Material).transparent = true;
    k.add(jet, cyl(0.9, 0.9, 0.12, "#7fdcff", x, 1.06, z, 14));
    k.anim((t) => {
      const h = 1 + Math.max(0, Math.sin(t * 2 + ph)) * 3;
      jet.scale.y = h;
      jet.position.y = 1 + h / 2;
    });
  }
  // floating rings, palms, umbrellas
  for (let i = 0; i < 5; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.2, 8, 16), mat(RAINBOW[i]));
    ring.rotation.x = Math.PI / 2;
    const bx0 = 5 + (i % 3) * 3.5,
      bz0 = -19 + Math.floor(i / 2) * 3.5;
    ring.position.set(bx0, 0.8, bz0);
    k.add(ring);
    k.anim((t) => {
      ring.position.y = 0.8 + Math.sin(t * 1.6 + i) * 0.06;
      ring.position.x = bx0 + Math.sin(t * 0.3 + i) * 0.6;
    });
  }
  for (const [x, z] of [[0, -8], [0, -22], [36, -8], [38, -22], [18, -24], [27, -24]]) {
    stack(k, x, z, 4, "log");
    for (let i = 0; i < 5; i++) {
      const f = bx(2.2, 0.08, 0.6, "#3fa34d", x + 0.5, 5.1, z + 0.5);
      f.rotation.y = (i / 5) * Math.PI * 2;
      f.rotation.z = 0.35;
      f.position.x += Math.cos(f.rotation.y) * 0.8;
      f.position.z -= Math.sin(f.rotation.y) * 0.8;
      k.add(f);
    }
  }
  for (const [x, z, c] of [[19, -7, "#ff5c8a"], [26, -7, "#ffcf33"], [35, -14, "#2f6fe0"]] as const) {
    const u = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.7, 10), mat(c));
    u.position.set(x + 0.5, 3.2, z + 0.5);
    k.add(u, cyl(0.06, 0.06, 2.3, "#ffffff", x + 0.5, 2.1, z + 0.5, 6));
  }
  trampoline(k, 12, -7, "#00a6d6");
  trampoline(k, 22, -8, "#ff5c8a");
  sign(k, "💦 Splash Park", "#00a6d6", 17.5, 3.6, -4.5);
}

function funFair(k: ParkKit, a: Area) {
  ground(k, a, (x, z) => (Math.abs(x - 17) <= 2 || z === -9 ? "path" : "grass"));
  const fw = ferris(k);
  fw.position.set(17.5, 1, -22);
  k.add(fw);
  sign(k, "🎡 Ferris Wheel", "#e5383b", 17.5, 19.5, -22);
  // carousel
  const car = group(5.5, 1, -14.5);
  car.add(cyl(3.2, 3.2, 0.4, "#ffcf33", 0, 0.2, 0, 20), cyl(0.25, 0.25, 3.6, "#f4f4f4", 0, 2, 0, 8));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.6, 12), mat("#e5383b"));
  roof.position.y = 4.4;
  car.add(roof, cyl(3.6, 3.6, 0.3, "#f4f4f4", 0, 3.5, 0, 20));
  const horses: THREE.Object3D[] = [];
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const h = group(Math.cos(ang) * 2.3, 1.4, Math.sin(ang) * 2.3);
    h.rotation.y = -ang;
    h.add(bx(0.3, 0.45, 0.95, RAINBOW[i], 0, 0, 0), bx(0.25, 0.45, 0.3, RAINBOW[i], 0, 0.35, 0.5), cyl(0.04, 0.04, 3, "#ffcf33", 0, 0.6, 0, 6));
    car.add(h);
    horses.push(h);
  }
  k.add(car);
  k.anim((t, dt) => {
    car.rotation.y += dt * 0.6;
    horses.forEach((h, i) => (h.position.y = 1.4 + Math.sin(t * 2.4 + i) * 0.35));
  });
  sign(k, "🎠 Carousel", "#e5383b", 5.5, 7, -14.5);
  // roller coaster: a cart racing round a hilly loop
  const cx = 31,
    cz = -15;
  const at = (u: number) => {
    const ang = u * Math.PI * 2;
    return new THREE.Vector3(cx + Math.cos(ang) * 7.5, 3.4 + Math.sin(ang * 2) * 1.8 + Math.sin(ang * 3) * 0.8, cz + Math.sin(ang) * 5);
  };
  for (let i = 0; i < 60; i++) {
    const p = at(i / 60),
      q = at((i + 1) / 60);
    const seg = bx(0.9, 0.12, 0.25, "#7c4dff", p.x, p.y, p.z);
    seg.lookAt(q);
    seg.rotateY(Math.PI / 2);
    k.add(seg);
    if (i % 5 === 0) k.add(bx(0.15, p.y - 1, 0.15, "#9aa0a6", p.x, (p.y + 1) / 2, p.z));
  }
  const cart = group();
  cart.add(bx(0.8, 0.5, 1.4, "#e5383b", 0, 0.35, 0), bx(0.82, 0.2, 0.3, "#ffcf33", 0, 0.65, 0.45));
  k.add(cart);
  let u = 0;
  k.anim((_, dt) => {
    const p = at(u),
      q = at(u + 0.01);
    u = (u + dt * (0.05 + Math.max(0, p.y - q.y) * 0.25)) % 1;
    cart.position.copy(p);
    cart.lookAt(q);
  });
  sign(k, "🎢 Coaster", "#7c4dff", cx, 8, cz);
  // striped tents and balloons
  for (const [x, z, c] of [[-4, -22, "#e5383b"], [-4, -8, "#2f6fe0"], [39, -8, "#43a047"]] as const) {
    const tent = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.4, 8), mat(c));
    tent.position.set(x + 0.5, 2.7, z + 0.5);
    k.add(tent, cyl(2.5, 2.5, 1, "#f4f4f4", x + 0.5, 1.5, z + 0.5, 8));
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) if (Math.hypot(dx, dz) < 2.4) k.set(x + dx, 1, z + dz, "stone");
  }
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), mat(RAINBOW[i]));
    const bxp = 13 + (i % 3) * 0.5,
      bzp = -6 - Math.floor(i / 3) * 0.4;
    k.add(b, bx(0.02, 2, 0.02, "#ffffff", bxp, 2.2, bzp));
    k.anim((t) => b.position.set(bxp + Math.sin(t + i) * 0.1, 3.4 + Math.sin(t * 1.5 + i) * 0.15, bzp));
  }
  for (const [x, z] of [[10, -7], [11, -7], [23, -7], [24, -7]]) trampoline(k, x, z, "#2f6fe0");
  for (const [x, z] of [[-6, -14], [41, -14], [40, -25]]) k.tree(x, 1, z);
  sign(k, "🎡 Fun Fair", "#e5383b", 17.5, 3.6, -4.5);
}

function brickTown(k: ParkKit, a: Area) {
  ground(k, a, (x, z) => (Math.abs(x - 17) <= 1 && z > -18 ? "road" : "grass"));
  const t = new Toys(k);
  toyCastle(t, 10, -25, 15, 8);
  // stairs inside the castle up to the wall walk
  for (let i = 0; i < 3; i++) t.box(11, 1, -21 + i, 11, i + 1, -21 + i, "#f4f4f4");
  // a big toy friend you can climb
  t.box(31, 1, -14, 31, 3, -14, "#2f6fe0");
  t.box(33, 1, -14, 33, 3, -14, "#2f6fe0");
  t.box(31, 4, -14, 33, 6, -14, "#e5383b");
  t.box(30, 5, -14, 30, 6, -14, "#ffcf33");
  t.box(34, 5, -14, 34, 6, -14, "#ffcf33");
  t.box(31, 7, -14, 33, 8, -14, "#ffcf33");
  k.add(bx(0.2, 0.2, 0.05, "#1d2a36", 31.7, 8.1, -12.95), bx(0.2, 0.2, 0.05, "#1d2a36", 33.3, 8.1, -12.95), bx(0.8, 0.12, 0.05, "#1d2a36", 32.5, 7.6, -12.95));
  // little houses, a brick tree, steps of every colour
  for (const [hx, hz, c] of [[-5, -10, "#ff8a1f"], [-5, -20, "#43a047"], [36, -22, "#2f6fe0"]] as const) {
    for (let x = hx; x <= hx + 3; x++)
      for (let z = hz; z <= hz + 3; z++) {
        const edge = x === hx || x === hx + 3 || z === hz || z === hz + 3;
        const door = z === hz + 3 && x === hx + 1;
        if (edge) for (let y = door ? 3 : 1; y <= 2; y++) t.put(x, y, z, c);
        t.put(x, 3, z, "#e5383b");
      }
    t.box(hx + 1, 4, hz + 1, hx + 2, 4, hz + 2, "#e5383b");
  }
  t.box(3, 1, -15, 3, 3, -15, "#8a5d39");
  t.box(2, 4, -16, 4, 5, -14, "#43a047");
  t.put(3, 6, -15, "#43a047");
  for (let i = 0; i < 6; i++) t.box(24 + i, 1, -8, 24 + i, i + 1, -8, RAINBOW[i]);
  t.build();
  // a toy train running round the grass
  const train = group();
  ["#e5383b", "#2f6fe0", "#ffcf33"].forEach((c, i) => train.add(bx(0.9, 0.7, 1.6, c, 0, 0.55, -i * 1.8), cyl(0.25, 0.25, 0.95, "#1d2a36", 0, 0.25, -i * 1.8 + 0.5, 8)));
  train.children.filter((_, i) => i % 2).forEach((w) => (w.rotation.z = Math.PI / 2));
  k.add(train);
  let u = 0;
  const path = (v: number) => new THREE.Vector3(17.5 + Math.cos(v * Math.PI * 2) * 20, 1, -13 + Math.sin(v * Math.PI * 2) * 4.5);
  k.anim((_, dt) => {
    u = (u + dt * 0.03) % 1;
    train.position.copy(path(u));
    train.lookAt(path(u + 0.01));
  });
  for (const [x, z] of [[8, -7], [26, -11], [5, -24]]) trampoline(k, x, z, "#ffcf33");
  sign(k, "🧱 Brick Town", "#ff8a1f", 17.5, 3.6, -4.5);
}

function harbourBay(k: ParkKit, a: Area) {
  const sea = (x: number, z: number) => x <= 12 && z <= -6;
  const pier = (x: number, z: number) => (z >= -9 && z <= -8 && x >= -2) || ((x === 4 || x === 5) && z >= -24) || (z === -16 && x >= -3 && x <= 5);
  ground(k, a, (x, z) => (sea(x, z) && !pier(x, z) ? null : pier(x, z) && sea(x, z) ? "plank" : z > -10 ? "sand" : "path"));
  for (const [x, z] of [[-2, -9], [5, -24], [-3, -16], [4, -24]]) k.add(cyl(0.15, 0.15, 1.6, "#6b4a2b", x + 0.5, 0.6, z + 0.5, 6));
  // boats
  const boat = (c: string, sail: boolean) => {
    const g = group();
    g.add(bx(1.6, 0.6, 3.4, c, 0, 0.3, 0), bx(1.2, 0.2, 2.8, "#f2e6d0", 0, 0.62, 0));
    if (sail) {
      g.add(bx(0.1, 3.4, 0.1, "#8a5d39", 0, 2.3, 0.2));
      const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 2.8), new THREE.Vector2(1.6, 0)]);
      const sm = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshLambertMaterial({ color: "#ffffff", side: THREE.DoubleSide }));
      sm.rotation.y = Math.PI / 2;
      sm.position.set(0, 0.9, 0.2);
      g.add(sm);
    } else g.add(bx(1, 0.8, 1.2, "#f4f4f4", 0, 1.1, -0.4), bx(0.25, 0.6, 0.25, "#e5383b", 0, 1.8, -0.4));
    return g;
  };
  const boats: Array<[THREE.Object3D, number, number, number]> = [];
  for (const [x, z, c, s] of [[1.5, -13, "#e5383b", true], [8, -19, "#2f6fe0", false], [-3, -21, "#ffcf33", true], [9, -12, "#43a047", false]] as const) {
    const b = boat(c, s);
    b.position.set(x, 0.55, z);
    k.add(b);
    boats.push([b, x, z, boats.length]);
  }
  k.anim((t) =>
    boats.forEach(([b, , z, i]) => {
      b.position.y = 0.5 + Math.sin(t * 1.3 + i) * 0.08;
      b.rotation.z = Math.sin(t * 1.1 + i) * 0.06;
      if (i === 2) b.position.z = z + Math.sin(t * 0.15) * 3;
    }),
  );
  // the lighthouse
  for (const [x, z] of [[37, -22], [36, -22], [38, -22], [37, -23], [37, -21]]) stack(k, x, z, 12, "stone");
  const lh = lighthouse(k);
  lh.position.set(37.5, 1, -21.5);
  k.add(lh);
  sign(k, "⚓ Lighthouse", "#2f6fe0", 37.5, 17, -21.5);
  // shipping containers to climb
  const boxes: Array<[number, number, number, string]> = [
    [22, 1, -22, "#e5383b"], [22, 1, -20, "#2f6fe0"], [22, 2, -22, "#ffcf33"], [26, 1, -22, "#43a047"], [26, 2, -22, "#ff8a1f"], [26, 3, -22, "#7c4dff"], [30, 1, -22, "#2f6fe0"],
  ];
  for (const [x, y, z, c] of boxes) {
    for (let dx = 0; dx < 3; dx++) k.set(x + dx, y, z, "metal");
    k.add(bx(3.04, 1.04, 1.04, c, x + 1.5, y + 0.5, z + 0.5));
    for (let i = 0; i < 6; i++) k.add(bx(0.05, 0.9, 1.06, "#1d2a36", x + 0.25 + i * 0.5, y + 0.5, z + 0.5));
  }
  stack(k, 21, -20, 1, "plank");
  // seagulls
  for (let i = 0; i < 4; i++) {
    const gull = group();
    const wl = bx(0.7, 0.05, 0.2, "#ffffff", -0.35, 0, 0),
      wr = bx(0.7, 0.05, 0.2, "#ffffff", 0.35, 0, 0);
    gull.add(bx(0.18, 0.18, 0.5, "#ffffff"), wl, wr);
    k.add(gull);
    k.anim((t) => {
      const ang = t * 0.4 + i * 1.6;
      gull.position.set(4 + Math.cos(ang) * (7 + i), 9 + i * 0.8 + Math.sin(t * 2 + i) * 0.3, -15 + Math.sin(ang) * 6);
      gull.rotation.y = -ang;
      wl.rotation.z = Math.sin(t * 8 + i) * 0.5;
      wr.rotation.z = -wl.rotation.z;
    });
  }
  for (const [x, z] of [[24, -8], [30, -9]]) trampoline(k, x, z, "#ff8a1f");
  for (const [x, z] of [[40, -8], [33, -12]]) k.tree(x, 1, z);
  sign(k, "⚓ Harbour Bay", "#2f6fe0", 17.5, 3.6, -4.5);
}

function futureCity(k: ParkKit, a: Area) {
  ground(k, a, (x, z) => ((x + z) % 2 ? "tile" : "tile2"));
  // glowing towers along the back, each one a tall glass block you can stand behind
  const r = (i: number) => ((i * 7919) % 13) / 13;
  for (let i = 0; i < 9; i++) {
    const x = -6 + i * 5 + (i === 4 ? 2 : 0),
      h = 6 + Math.round(r(i) * 8);
    for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) stack(k, x + dx, -26 + dz, h, "glass");
    k.add(bx(2.1, 0.3, 2.1, "#7fdcff", x + 1, h + 1.15, -25), bx(2.06, 0.12, 2.06, "#b388ff", x + 1, Math.round(h / 2) + 0.5, -25, true));
  }
  // glowing lines on the floor
  for (const z of [-10, -18]) k.add(bx(48, 0.04, 0.15, "#7fdcff", 17, 1.03, z, true));
  for (const x of [4, 30]) k.add(bx(0.15, 0.04, 20, "#b388ff", x, 1.03, -15, true));
  // monorail on pillars, the train gliding round
  const at = (u: number) => new THREE.Vector3(17.5 + Math.cos(u * Math.PI * 2) * 19, 7, -15 + Math.sin(u * Math.PI * 2) * 7.5);
  for (let i = 0; i < 72; i++) {
    const p = at(i / 72),
      q = at((i + 1) / 72);
    const seg = bx(1.8, 0.3, 0.5, "#e8eefc", p.x, p.y - 0.4, p.z);
    seg.lookAt(q.x, p.y - 0.4, q.z);
    seg.rotateY(Math.PI / 2);
    k.add(seg);
    if (i % 9 === 0) k.add(bx(0.4, p.y - 1.5, 0.4, "#c9d6ff", p.x, (p.y - 0.5) / 2 + 0.5, p.z));
  }
  const train = group();
  for (let i = 0; i < 3; i++) train.add(bx(1, 1, 2.2, i ? "#f4f4f4" : "#7c4dff", 0, 0.3, -i * 2.4), bx(1.02, 0.3, 1.8, "#7fdcff", 0, 0.5, -i * 2.4, true));
  k.add(train);
  let u = 0;
  k.anim((_, dt) => {
    u = (u + dt * 0.025) % 1;
    train.position.copy(at(u));
    train.lookAt(at(u + 0.005));
  });
  // the rocket on its pad
  for (let x = 32; x <= 34; x++) for (let z = -20; z <= -18; z++) k.set(x, 1, z, "metal");
  const rk = rocket(k, true);
  rk.position.set(33.5, 2, -18.5);
  k.add(rk);
  sign(k, "🚀 Rocket", "#7c4dff", 33.5, 12, -18.5);
  // hover cars
  for (let i = 0; i < 4; i++) {
    const car = group();
    car.add(bx(1, 0.4, 1.8, RAINBOW[(i * 2) % 6], 0, 0, 0), bx(0.8, 0.35, 0.9, "#bfe9ff", 0, 0.35, -0.1), bx(0.9, 0.06, 1.6, "#7fdcff", 0, -0.25, 0, true));
    k.add(car);
    const ccx = [8, 26, 17, 12][i],
      ccz = [-14, -14, -20, -9][i];
    k.anim((t) => {
      const ang = t * (0.35 + i * 0.07) + i;
      car.position.set(ccx + Math.cos(ang) * 4, 3.5 + i * 0.9 + Math.sin(t * 2 + i) * 0.2, ccz + Math.sin(ang) * 3);
      car.rotation.y = -ang;
    });
  }
  // holo rings over the gate
  const rings = group(17.5, 4.5, -7);
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4 + i * 0.5, 0.06, 6, 30), mat(["#7fdcff", "#b388ff", "#ff7ad9"][i], true));
    rings.add(ring);
  }
  k.add(rings);
  k.anim((_, dt) =>
    rings.children.forEach((c, i) => {
      c.rotation.x += dt * (0.4 + i * 0.3);
      c.rotation.y += dt * 0.5;
    }),
  );
  for (const [x, z] of [[10, -8], [24, -8], [17, -14]]) {
    trampoline(k, x, z, "#7fdcff");
    k.add(cyl(0.5, 0.5, 0.04, "#7fdcff", x + 0.5, 1.12, z + 0.5, 16, true));
  }
  sign(k, "🚀 Future City", "#7c4dff", 17.5, 2.4, -4.5);
}
