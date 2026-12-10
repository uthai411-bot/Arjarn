// Botopia 3D engine: a small voxel world on three.js with a blocky avatar the child walks
// around (third-person camera), Nano the robot (replays simulator steps), the hub plaza with
// portals and the Sky Run obby, and level islands with ore to mine and bridge spots to build.
// No React in here; the screens talk to it through methods and callbacks.

import * as THREE from "three";
import type { Look } from "@/lib/botopia/save";
import type { ParsedLevel } from "@/lib/botopia/levels";
import type { SimStep } from "@/lib/botopia/sim";

type BT =
  | "grass" | "dirt" | "stone" | "sand" | "log" | "leaves" | "ore" | "plank"
  | "tile" | "tile2" | "brick" | "metal" | "pad" | "check" | "gold";

export interface EngineEvents {
  onNear?: (id: string | null) => void;
  onPick?: (kind: "ore" | "build" | "nano", key: string, dist: number) => void;
  onLostGear?: () => void;
  onSplash?: () => void;
  onSky?: (ev: "armed" | "start" | "checkpoint" | "finish" | "fail", seconds?: number) => void;
}

// ---------------------------------------------------------------- textures

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function canvasTex(seed: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const g = c.getContext("2d") as CanvasRenderingContext2D;
  draw(g, rng(seed));
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestMipmapLinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function speckle(g: CanvasRenderingContext2D, r: () => number, cols: string[], y0 = 0, y1 = 16) {
  for (let y = y0; y < y1; y++)
    for (let x = 0; x < 16; x++) {
      g.fillStyle = cols[Math.floor(r() * cols.length)];
      g.fillRect(x, y, 1, 1);
    }
}

const GRASS = ["#6cc644", "#5fb83a", "#77d14d", "#57a834"];
const DIRT = ["#9b6b43", "#8a5d39", "#a8774c", "#7d5333"];
const STONE = ["#9aa0a6", "#8c9299", "#a7adb3", "#7f858c"];

function buildTextures() {
  const T = (seed: number, f: (g: CanvasRenderingContext2D, r: () => number) => void) => canvasTex(seed, f);
  const grassTop = T(1, (g, r) => speckle(g, r, GRASS));
  const dirt = T(2, (g, r) => speckle(g, r, DIRT));
  const grassSide = T(3, (g, r) => {
    speckle(g, r, DIRT);
    for (let x = 0; x < 16; x++) {
      const d = 3 + Math.floor(r() * 3);
      for (let y = 0; y < d; y++) {
        g.fillStyle = GRASS[Math.floor(r() * 4)];
        g.fillRect(x, y, 1, 1);
      }
    }
  });
  const stone = T(4, (g, r) => {
    speckle(g, r, STONE);
    for (let i = 0; i < 7; i++) {
      g.fillStyle = "#6d737a";
      g.fillRect(Math.floor(r() * 15), Math.floor(r() * 15), 2, 1);
    }
  });
  const sand = T(5, (g, r) => speckle(g, r, ["#ecd593", "#e3ca85", "#f2dea2", "#d9bd74"]));
  const logSide = T(6, (g, r) => {
    for (let x = 0; x < 16; x++) {
      const c = ["#7a5130", "#6a4527", "#8a5c37"][x % 3 === 0 ? 1 : Math.floor(r() * 3)];
      for (let y = 0; y < 16; y++) {
        g.fillStyle = r() < 0.12 ? "#5a391f" : c;
        g.fillRect(x, y, 1, 1);
      }
    }
  });
  const logTop = T(7, (g) => {
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
        g.fillStyle = d > 6.5 ? "#6a4527" : Math.floor(d) % 2 ? "#c9a06a" : "#b48a55";
        g.fillRect(x, y, 1, 1);
      }
  });
  const leaves = T(8, (g, r) => speckle(g, r, ["#2f9e4a", "#278a3f", "#37b355", "#1f7535", "#3fc45f"]));
  const ore = T(9, (g, r) => {
    speckle(g, r, STONE);
    for (let i = 0; i < 9; i++) {
      g.fillStyle = i % 2 ? "#3fd3e6" : "#ffb020";
      const x = Math.floor(r() * 14),
        y = Math.floor(r() * 14);
      g.fillRect(x, y, 2, 2);
    }
  });
  const plank = T(10, (g, r) => {
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        g.fillStyle = y % 4 === 3 ? "#7d5631" : ["#c08a52", "#b07c47", "#c99560"][Math.floor(r() * 3)];
        g.fillRect(x, y, 1, 1);
      }
  });
  const tileOf = (a: string, b: string, line: string, seed: number) =>
    T(seed, (g, r) => {
      speckle(g, r, [a, a, b]);
      g.fillStyle = line;
      g.fillRect(0, 0, 16, 1);
      g.fillRect(0, 0, 1, 16);
    });
  const tile = tileOf("#eef2f6", "#e3e9ef", "#c3cdd7", 11);
  const tile2 = tileOf("#ffd77a", "#f8cd66", "#dcae45", 12);
  const brick = T(13, (g, r) => {
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const row = Math.floor(y / 4);
        const mortar = y % 4 === 3 || (x + (row % 2) * 4) % 8 === 7;
        g.fillStyle = mortar ? "#d8cfc4" : ["#c4553a", "#b84d33", "#cf5f43"][Math.floor(r() * 3)];
        g.fillRect(x, y, 1, 1);
      }
  });
  const metal = T(14, (g, r) => {
    speckle(g, r, ["#b9c4cf", "#b2bdc8", "#c1cbd5"]);
    g.fillStyle = "#8795a7";
    for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) g.fillRect(x, y, 1, 1);
    g.fillRect(0, 15, 16, 1);
  });
  const glowTile = (a: string, b: string, seed: number) =>
    T(seed, (g) => {
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          g.fillStyle = (x + y) % 6 < 3 ? a : b;
          g.fillRect(x, y, 1, 1);
        }
    });
  return {
    grassTop, grassSide, dirt, stone, sand, logSide, logTop, leaves, ore, plank, tile, tile2, brick, metal,
    pad: glowTile("#43e97b", "#2cc767", 15),
    check: glowTile("#4fc3f7", "#2aa5df", 16),
    gold: glowTile("#ffd23f", "#f2b705", 17),
  };
}

function blockMaterials(): Record<BT, THREE.Material[]> {
  const t = buildTextures();
  const lam = (map: THREE.Texture, glow = 0) =>
    new THREE.MeshLambertMaterial(
      glow ? { map, emissive: new THREE.Color("#ffffff"), emissiveMap: map, emissiveIntensity: glow } : { map },
    );
  const six = (side: THREE.Material, top: THREE.Material = side, bottom: THREE.Material = side) => [
    side, side, top, bottom, side, side,
  ];
  const dirt = lam(t.dirt);
  const logTop = lam(t.logTop);
  return {
    grass: six(lam(t.grassSide), lam(t.grassTop), dirt),
    dirt: six(dirt),
    stone: six(lam(t.stone)),
    sand: six(lam(t.sand)),
    log: six(lam(t.logSide), logTop, logTop),
    leaves: six(lam(t.leaves)),
    ore: six(lam(t.ore, 0.35)),
    plank: six(lam(t.plank)),
    tile: six(lam(t.tile)),
    tile2: six(lam(t.tile2)),
    brick: six(lam(t.brick)),
    metal: six(lam(t.metal)),
    pad: six(lam(t.pad, 0.45)),
    check: six(lam(t.check, 0.45)),
    gold: six(lam(t.gold, 0.4)),
  };
}

// ---------------------------------------------------------------- voxel store

const vkey = (x: number, y: number, z: number) => `${x},${y},${z}`;

class Voxels {
  map = new Map<string, BT>();
  group = new THREE.Group();
  private geo = new THREE.BoxGeometry(1, 1, 1);
  constructor(private mats: Record<BT, THREE.Material[]>, private shadows: boolean) {}
  set(x: number, y: number, z: number, t: BT) {
    this.map.set(vkey(x, y, z), t);
  }
  del(x: number, y: number, z: number) {
    this.map.delete(vkey(x, y, z));
  }
  get(x: number, y: number, z: number) {
    return this.map.get(vkey(x, y, z));
  }
  solid(x: number, y: number, z: number) {
    return this.map.has(vkey(x, y, z));
  }
  rebuild() {
    for (const m of [...this.group.children]) {
      this.group.remove(m);
      (m as THREE.InstancedMesh).dispose();
    }
    const byType = new Map<BT, string[]>();
    for (const [k, t] of this.map) {
      if (!byType.has(t)) byType.set(t, []);
      (byType.get(t) as string[]).push(k);
    }
    const m4 = new THREE.Matrix4();
    for (const [t, keys] of byType) {
      const mesh = new THREE.InstancedMesh(this.geo, this.mats[t], keys.length);
      keys.forEach((k, i) => {
        const [x, y, z] = k.split(",").map(Number);
        mesh.setMatrixAt(i, m4.makeTranslation(x + 0.5, y + 0.5, z + 0.5));
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.castShadow = this.shadows;
      mesh.receiveShadow = this.shadows;
      mesh.userData = { type: t, keys };
      this.group.add(mesh);
    }
  }
}

// ---------------------------------------------------------------- models

const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
};
const lamb = (c: string, emissive?: string) =>
  new THREE.MeshLambertMaterial(emissive ? { color: c, emissive, emissiveIntensity: 0.9 } : { color: c });

class Blocky {
  root = new THREE.Group();
  private body = new THREE.Group();
  private legL = new THREE.Group();
  private legR = new THREE.Group();
  private armL = new THREE.Group();
  private armR = new THREE.Group();
  private head = new THREE.Group();
  private hat = new THREE.Group();
  private skin = lamb("#f1c27d");
  private shirt = lamb("#ff8a1f");
  private pants = lamb("#2f5fb8");
  private hair = lamb("#3b2a20");
  private phase = 0;
  constructor() {
    const shoe = lamb("#2b2f36");
    const dark = lamb("#1d2a36");
    for (const [leg, x] of [[this.legL, -0.14], [this.legR, 0.14]] as const) {
      leg.position.set(x, 0.72, 0);
      leg.add(box(0.26, 0.6, 0.28, this.pants, 0, -0.3, 0), box(0.27, 0.12, 0.32, shoe, 0, -0.66, 0.02));
      this.body.add(leg);
    }
    this.body.add(box(0.58, 0.62, 0.32, this.shirt, 0, 1.03, 0));
    for (const [arm, x] of [[this.armL, -0.4], [this.armR, 0.4]] as const) {
      arm.position.set(x, 1.3, 0);
      arm.add(box(0.2, 0.5, 0.24, this.shirt, 0, -0.22, 0), box(0.2, 0.14, 0.24, this.skin, 0, -0.53, 0));
      this.body.add(arm);
    }
    this.head.position.set(0, 1.34, 0);
    this.head.add(box(0.46, 0.44, 0.44, this.skin, 0, 0.22, 0));
    this.head.add(box(0.07, 0.08, 0.02, dark, -0.1, 0.25, 0.225), box(0.07, 0.08, 0.02, dark, 0.1, 0.25, 0.225));
    this.head.add(box(0.14, 0.03, 0.02, lamb("#b5523b"), 0, 0.12, 0.225));
    this.head.add(box(0.48, 0.1, 0.48, this.hair, 0, 0.47, 0), box(0.48, 0.3, 0.08, this.hair, 0, 0.3, -0.22));
    this.head.add(this.hat);
    this.body.add(this.head);
    this.root.add(this.body);
  }
  setLook(l: Look) {
    this.skin.color.set(l.skin);
    this.shirt.color.set(l.shirt);
    this.pants.color.set(l.pants);
    this.hair.color.set(l.hair);
    this.hat.clear();
    const h = this.hat;
    if (l.hat === "helmet") {
      const y = lamb("#ffc928");
      h.add(box(0.52, 0.16, 0.52, y, 0, 0.54, 0), box(0.56, 0.04, 0.2, y, 0, 0.47, 0.3), box(0.08, 0.1, 0.54, lamb("#f0a800"), 0, 0.62, 0));
    } else if (l.hat === "cap") {
      const c = lamb("#2f6fe0");
      h.add(box(0.5, 0.13, 0.5, c, 0, 0.53, 0), box(0.4, 0.04, 0.24, c, 0, 0.47, 0.34));
    } else if (l.hat === "phones") {
      const c = lamb("#30343b");
      h.add(box(0.56, 0.06, 0.1, c, 0, 0.56, 0), box(0.08, 0.22, 0.2, lamb("#ff5ca8"), -0.27, 0.26, 0), box(0.08, 0.22, 0.2, lamb("#ff5ca8"), 0.27, 0.26, 0));
    } else if (l.hat === "antenna") {
      h.add(box(0.5, 0.08, 0.5, lamb("#9aa7b6"), 0, 0.52, 0), box(0.04, 0.35, 0.04, lamb("#5b6676"), 0, 0.72, 0));
      h.add(box(0.12, 0.12, 0.12, lamb("#ff4d4d", "#ff2a2a"), 0, 0.94, 0));
    } else if (l.hat === "visor") {
      const v = new THREE.MeshLambertMaterial({ color: "#3fd3e6", emissive: "#1aa9c0", transparent: true, opacity: 0.85 });
      h.add(box(0.5, 0.14, 0.06, v, 0, 0.26, 0.25), box(0.5, 0.06, 0.48, lamb("#2b2f36"), 0, 0.33, 0));
    } else if (l.hat === "crown") {
      const g = lamb("#ffd23f", "#b88a00");
      h.add(box(0.5, 0.12, 0.5, g, 0, 0.54, 0));
      for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) h.add(box(0.1, 0.14, 0.1, g, x, 0.66, z));
      h.add(box(0.1, 0.1, 0.04, lamb("#e5383b"), 0, 0.55, 0.26));
    }
  }
  animate(dt: number, speed: number, airborne: boolean) {
    const moving = speed > 0.2;
    this.phase += dt * (moving ? 10 : 0);
    const a = airborne ? 0.5 : moving ? Math.sin(this.phase) * 0.7 : this.legL.rotation.x * 0.8;
    this.legL.rotation.x = a;
    this.legR.rotation.x = airborne ? -0.3 : -a;
    this.armL.rotation.x = airborne ? -2.4 : -a * 0.9;
    this.armR.rotation.x = airborne ? -2.4 : a * 0.9;
  }
}

class NanoBot {
  root = new THREE.Group();
  private paint = lamb("#d8e4ef");
  private paint2 = lamb("#c4d3e1");
  private eye = new THREE.MeshLambertMaterial({ color: "#26e6ff", emissive: "#26e6ff", emissiveIntensity: 1 });
  inner = new THREE.Group();
  constructor() {
    const dark = lamb("#2b2f36");
    const i = this.inner;
    i.add(box(0.62, 0.36, 0.52, this.paint, 0, 0.3, 0));
    for (const x of [-0.34, 0.34])
      for (const z of [-0.16, 0.16]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 10), dark);
        w.rotation.z = Math.PI / 2;
        w.position.set(x, 0.12, z);
        i.add(w);
      }
    i.add(box(0.56, 0.4, 0.46, this.paint2, 0, 0.7, 0));
    i.add(box(0.44, 0.24, 0.02, lamb("#16243a"), 0, 0.72, 0.235));
    i.add(box(0.08, 0.1, 0.02, this.eye, -0.1, 0.73, 0.25), box(0.08, 0.1, 0.02, this.eye, 0.1, 0.73, 0.25));
    i.add(box(0.04, 0.22, 0.04, dark, 0, 1.0, 0), box(0.11, 0.11, 0.11, this.eye, 0, 1.15, 0));
    i.add(box(0.08, 0.2, 0.12, this.paint, -0.35, 0.36, 0.05), box(0.08, 0.2, 0.12, this.paint, 0.35, 0.36, 0.05));
    this.root.add(i);
  }
  setLook(l: Look) {
    this.paint.color.set(l.nano);
    this.paint2.color.set(l.nano).offsetHSL(0, 0, -0.06);
    this.eye.color.set(l.eyes);
    this.eye.emissive.set(l.eyes);
  }
}

function makeGear(color: string, size = 1) {
  const g = new THREE.Group();
  const m = new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.35 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * size, 0.2 * size, 0.09 * size, 12), m);
  disc.rotation.x = Math.PI / 2;
  g.add(disc);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const t = box(0.09 * size, 0.09 * size, 0.09 * size, m, Math.cos(a) * 0.25 * size, Math.sin(a) * 0.25 * size, 0);
    t.rotation.z = a;
    g.add(t);
  }
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * size, 0.07 * size, 0.1 * size, 10), lamb("#4a3a12"));
  hole.rotation.x = Math.PI / 2;
  g.add(hole);
  return g;
}

function makeFlag(color = "#ff4d4d") {
  const g = new THREE.Group();
  g.add(box(0.06, 1.7, 0.06, lamb("#f2f4f7"), 0, 0.85, 0));
  const cloth = box(0.62, 0.4, 0.04, lamb(color), 0.33, 1.45, 0);
  cloth.name = "cloth";
  g.add(cloth, box(0.12, 0.12, 0.12, lamb("#ffd23f"), 0, 1.74, 0));
  return g;
}

function makeLabel(text: string, bg: string, fg = "#ffffff") {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const g = c.getContext("2d") as CanvasRenderingContext2D;
  g.font = "bold 58px 'Baloo 2', system-ui, sans-serif";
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

// ---------------------------------------------------------------- engine

interface Tween {
  t: number;
  dur: number;
  fn: (k: number) => void;
  done: () => void;
}

interface Particle {
  m: THREE.Mesh;
  v: THREE.Vector3;
  life: number;
}

const YAW = [Math.PI, Math.PI / 2, 0, -Math.PI / 2];
const PW = 0.3;
const PH = 1.7;

export class BotopiaEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
  private last = 0;
  private elapsed = 0;
  private raf = 0;
  private ro: ResizeObserver;
  private vox: Voxels;
  private avatar = new Blocky();
  private nano = new NanoBot();
  private dyn = new THREE.Group(); // per-scene meshes (flags, gears, labels, ghosts)
  private spin: THREE.Object3D[] = [];
  private tweens: Tween[] = [];
  private parts: Particle[] = [];
  private partGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  private keys = new Set<string>();
  private pos = new THREE.Vector3();
  private vel = new THREE.Vector3();
  private onGround = false;
  private yaw = 0;
  private spawn = new THREE.Vector3();
  private cam = { yaw: 0.7, pitch: 0.42, dist: 7.5 };
  private drag: { id: number; x: number; y: number; moved: number } | null = null;
  private stations: Array<{ id: string; p: THREE.Vector3; r: number }> = [];
  private near: string | null = null;
  private ghosts = new Map<string, THREE.Mesh>();
  private gearMeshes: THREE.Object3D[] = [];
  private lostMesh: THREE.Object3D | null = null;
  private level: ParsedLevel | null = null;
  private runToken = 0;
  private sky: {
    pads: Array<{ x: number; z: number; top: number }>;
    pad: { x0: number; z0: number };
    state: "idle" | "armed" | "running";
    t0: number;
    check: boolean;
    gear: THREE.Object3D | null;
  } | null = null;
  private ready = false;
  private follow: "avatar" | "nano" = "avatar";
  private camT = new THREE.Vector3();
  input = { x: 0, y: 0, jump: false };
  paused = false;

  constructor(private host: HTMLElement, private ev: EngineEvents, lowPower = false) {
    this.renderer = new THREE.WebGLRenderer({ antialias: !lowPower, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1 : 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = !lowPower;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    host.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.touchAction = "none";
    this.renderer.domElement.style.display = "block";

    this.vox = new Voxels(blockMaterials(), !lowPower);
    const s = this.scene;
    s.background = new THREE.Color("#8fd3ff");
    s.fog = new THREE.Fog("#bfe6ff", 40, 110);
    s.add(new THREE.HemisphereLight("#ffffff", "#6d8a52", 1.9));
    const sun = new THREE.DirectionalLight("#fff4dc", 2.3);
    sun.position.set(18, 30, 12);
    sun.castShadow = !lowPower;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = sc.bottom = -28;
    sc.right = sc.top = 28;
    sc.far = 90;
    sun.shadow.bias = -0.0008;
    s.add(sun, sun.target);
    this.sun = sun;
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(400, 400),
      new THREE.MeshLambertMaterial({ color: "#2f9fe0", transparent: true, opacity: 0.78 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.62;
    water.receiveShadow = true;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), lamb("#d8c07a"));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1;
    s.add(water, floor, this.vox.group, this.dyn, this.avatar.root, this.nano.root);
    this.avatar.root.traverse((o) => (o.castShadow = true));
    this.addClouds();

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.resize();
    const el = this.renderer.domElement;
    el.addEventListener("pointerdown", this.pDown);
    el.addEventListener("pointermove", this.pMove);
    el.addEventListener("pointerup", this.pUp);
    el.addEventListener("pointercancel", this.pUp);
    el.addEventListener("wheel", this.wheel, { passive: false });
    window.addEventListener("keydown", this.kDown);
    window.addEventListener("keyup", this.kUp);
    window.addEventListener("blur", this.blur);
    this.loop();
  }
  private sun: THREE.DirectionalLight;

  dispose() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    window.removeEventListener("keydown", this.kDown);
    window.removeEventListener("keyup", this.kUp);
    window.removeEventListener("blur", this.blur);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      for (const x of Array.isArray(mat) ? mat : mat ? [mat] : []) {
        for (const v of Object.values(x)) if (v instanceof THREE.Texture) v.dispose();
        x.dispose();
      }
    });
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  // ------------------------------------------------------------ input

  private kDown = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    const k = e.key.toLowerCase();
    if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
      this.keys.add(k);
      if (k === " " || k.startsWith("arrow")) e.preventDefault();
    }
  };
  private kUp = (e: KeyboardEvent) => this.keys.delete(e.key.toLowerCase());
  private blur = () => this.keys.clear();
  private pDown = (e: PointerEvent) => {
    if (this.drag) return;
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
    this.renderer.domElement.setPointerCapture(e.pointerId);
  };
  private pMove = (e: PointerEvent) => {
    const d = this.drag;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    d.moved += Math.abs(dx) + Math.abs(dy);
    d.x = e.clientX;
    d.y = e.clientY;
    this.cam.yaw -= dx * 0.0075;
    this.cam.pitch = Math.min(1.25, Math.max(0.12, this.cam.pitch + dy * 0.005));
  };
  private pUp = (e: PointerEvent) => {
    const d = this.drag;
    if (!d || d.id !== e.pointerId) return;
    this.drag = null;
    if (d.moved < 8) this.pick(e.clientX, e.clientY);
  };
  private wheel = (e: WheelEvent) => {
    e.preventDefault();
    this.cam.dist = Math.min(16, Math.max(3.5, this.cam.dist + e.deltaY * 0.01));
  };

  private pick(cx: number, cy: number) {
    const r = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    const targets: THREE.Object3D[] = [...this.ghosts.values(), this.nano.root];
    const ore = this.vox.group.children.find((m) => m.userData.type === "ore");
    if (ore) targets.push(ore);
    const hit = ray.intersectObjects(targets, true).find((h) => h.object.type !== "LineSegments");
    if (!hit) return;
    const dist = hit.point.distanceTo(this.pos);
    let o: THREE.Object3D | null = hit.object;
    while (o && o !== this.nano.root) o = o.parent;
    if (o === this.nano.root) return this.ev.onPick?.("nano", "", dist);
    if (hit.object.userData.type === "ore" && hit.instanceId !== undefined) {
      const [x, , z] = (hit.object.userData.keys[hit.instanceId] as string).split(",").map(Number);
      return this.ev.onPick?.("ore", `${x},${z}`, dist);
    }
    const ghost = hit.object.userData.ghost ?? hit.object.parent?.userData.ghost;
    if (ghost) this.ev.onPick?.("build", ghost, dist);
  }

  // ------------------------------------------------------------ world building

  private resetScene() {
    this.vox.map.clear();
    for (const c of [...this.dyn.children]) this.dyn.remove(c);
    this.spin = [];
    this.stations = [];
    this.ghosts.clear();
    this.gearMeshes = [];
    this.lostMesh = null;
    this.sky = null;
    this.level = null;
    this.near = null;
    this.tweens = [];
    this.runToken++;
  }

  private addClouds() {
    const m = new THREE.MeshLambertMaterial({ color: "#ffffff", transparent: true, opacity: 0.92 });
    const r = rng(42);
    for (let i = 0; i < 9; i++) {
      const g = new THREE.Group();
      for (let j = 0; j < 4; j++) g.add(box(3 + r() * 4, 1, 2 + r() * 3, m, r() * 4, 0, r() * 3));
      g.position.set(-40 + r() * 100, 22 + r() * 6, -40 + r() * 100);
      g.userData.cloud = 0.4 + r() * 0.6;
      this.scene.add(g);
    }
  }

  private tree(x: number, h: number, z: number) {
    for (let y = h; y < h + 3; y++) this.vox.set(x, y, z, "log");
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++) {
        if (dx || dz) this.vox.set(x + dx, h + 2, z + dz, "leaves");
        if (!dx || !dz) this.vox.set(x + dx, h + 3, z + dz, "leaves");
      }
  }

  private flowers(x: number, h: number, z: number, seed: number) {
    const r = rng(seed + 7);
    for (let i = 0; i < 3; i++) {
      const c = ["#ff5c8a", "#ffd23f", "#ffffff", "#b36bff"][Math.floor(r() * 4)];
      const px = x + 0.2 + r() * 0.6,
        pz = z + 0.2 + r() * 0.6;
      this.dyn.add(box(0.04, 0.28, 0.04, lamb("#3c8f3a"), px, h + 0.14, pz), box(0.16, 0.12, 0.16, lamb(c), px, h + 0.32, pz));
    }
  }

  private placeAvatar(x: number, y: number, z: number, faceYaw: number) {
    this.ready = true;
    this.spawn.set(x, y, z);
    this.pos.copy(this.spawn);
    this.vel.set(0, 0, 0);
    this.yaw = faceYaw;
    this.cam.yaw = faceYaw + Math.PI;
    this.follow = "avatar";
    this.camT.set(x, y + 1.3, z);
  }

  setLook(l: Look) {
    this.avatar.setLook(l);
    this.nano.setLook(l);
    this.avatar.root.traverse((o) => (o.castShadow = true));
  }

  /** Hub plaza: portals (island 1 open), workshop, trophies, daily-quest Nano, Sky Run. */
  loadHub(look: Look) {
    this.resetScene();
    this.setLook(look);
    const C = 17,
      R = 16.5;
    for (let x = -2; x < 42; x++)
      for (let z = -2; z < 42; z++) {
        const d = Math.hypot(x + 0.5 - C, z + 0.5 - C);
        if (d < R) {
          this.vox.set(x, -1, z, "stone");
          this.vox.set(x, 0, z, d < 3 ? "gold" : Math.floor(d / 3) % 2 ? "tile2" : "tile");
        } else this.vox.set(x, -1, z, "sand");
      }
    const names = ["Sprout Isle", "Loop Mines", "Sensor Forest", "Data Farm", "Nano's Training Hall", "Reward Maze", "Chatty Harbor", "Smart City"];
    const colors = ["#43e97b", "#9aa7b6", "#2f9e4a", "#f5c02a", "#3fd3e6", "#ff8a1f", "#4fc3f7", "#b36bff"];
    for (let i = 0; i < 8; i++) {
      const x = 3 + i * 4,
        z = 5 + Math.round(((i - 3.5) / 3.5) ** 2 * 5);
      const open = i === 0;
      const mat: BT = open ? "metal" : "stone";
      for (let y = 1; y <= 3; y++) {
        this.vox.set(x - 1, y, z, mat);
        this.vox.set(x + 1, y, z, mat);
      }
      for (let dx = -1; dx <= 1; dx++) this.vox.set(x + dx, 4, z, open ? "gold" : mat);
      const pm = new THREE.MeshBasicMaterial({
        color: open ? colors[i] : "#5d6b7a",
        transparent: true,
        opacity: open ? 0.75 : 0.45,
        side: THREE.DoubleSide,
      });
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 3), pm);
      plane.position.set(x + 0.5, 2.5, z + 0.5);
      plane.userData.pulse = open;
      this.dyn.add(plane);
      this.spin.push(plane);
      const label = makeLabel(`${i + 1} · ${names[i]}`, open ? "#ff8a1f" : "rgba(30,45,60,.82)");
      label.position.set(x + 0.5, 5.6, z + 0.5);
      this.dyn.add(label);
      if (!open) {
        const lock = makeLabel("Coming soon", "rgba(0,0,0,.55)");
        lock.scale.set(2.6, 0.65, 1);
        lock.position.set(x + 0.5, 2.5, z + 0.9);
        this.dyn.add(lock);
      }
      this.stations.push({ id: open ? "portal-1" : `portal-${i + 1}`, p: new THREE.Vector3(x + 0.5, 1, z + 1.6), r: 1.7 });
    }
    // workshop booth
    for (let x = 3; x <= 7; x++)
      for (let z = 21; z <= 24; z++) {
        const wall = z === 24 || x === 3 || x === 7;
        if (wall) for (let y = 1; y <= 2; y++) this.vox.set(x, y, z, "brick");
        this.vox.set(x, 3, z, "plank");
      }
    const ws = makeLabel("Workshop", "#7c4dff");
    ws.position.set(5.5, 4.6, 22.5);
    this.dyn.add(ws);
    this.stations.push({ id: "workshop", p: new THREE.Vector3(5.5, 1, 21.5), r: 2.2 });
    // trophy wall
    for (let z = 15; z <= 19; z++) for (let y = 1; y <= 3; y++) this.vox.set(31, y, z, y === 3 ? "gold" : "metal");
    const tr = makeLabel("Trophies", "#d4a017");
    tr.position.set(31.5, 4.8, 17.5);
    this.dyn.add(tr);
    this.stations.push({ id: "trophies", p: new THREE.Vector3(29.4, 1, 17.5), r: 2.2 });
    // daily-quest Nano statue
    this.vox.set(16, 1, 16, "metal");
    this.vox.set(17, 1, 16, "metal");
    this.vox.set(16, 1, 17, "metal");
    this.vox.set(17, 1, 17, "metal");
    const statue = new NanoBot();
    statue.setLook(look);
    statue.root.scale.setScalar(1.6);
    statue.root.position.set(17, 2, 17);
    statue.root.traverse((o) => (o.castShadow = true));
    this.dyn.add(statue.root);
    this.spin.push(statue.root);
    statue.root.userData.statue = true;
    const dq = makeLabel("Daily quest", "#43a047");
    dq.position.set(17, 5.4, 17);
    this.dyn.add(dq);
    this.stations.push({ id: "daily", p: new THREE.Vector3(17, 1, 19.4), r: 1.8 });
    // trees and flowers around the edge
    for (const [x, z] of [[3, 18], [30, 9], [9, 30], [14, 31], [10, 19], [26, 20]]) this.tree(x, 1, z);
    let seed = 1;
    for (const [x, z] of [[6, 17], [27, 13], [10, 25], [21, 21], [14, 27], [19, 28], [8, 11]]) this.flowers(x, 1, z, seed++);
    // Sky Run: start pad + 10 rising platforms in a ring
    const pads: Array<{ x: number; z: number; top: number }> = [];
    const pad = { x0: 23, z0: 25 };
    for (const [x, z] of [[23, 25], [24, 25], [23, 26], [24, 26]]) this.vox.set(x, 0, z, "pad");
    // 2x2 platforms (cells px-1..px, pz-1..pz), each one block higher; gaps of at most 1 block
    const ring = [[27, 26], [30, 27], [32, 29], [33, 32], [31, 35], [28, 36], [25, 36], [23, 34], [22, 31], [23, 28]];
    for (let i = 0; i < ring.length; i++) {
      const [px, pz] = ring[i];
      const t: BT = i === 9 ? "gold" : i === 5 ? "check" : "plank";
      for (const [dx, dz] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) this.vox.set(px + dx, i + 1, pz + dz, t);
      pads.push({ x: px, z: pz, top: i + 2 });
    }
    const last = pads[9];
    const flag = makeFlag("#7c4dff");
    flag.position.set(last.x - 0.5, last.top, last.z - 1);
    this.dyn.add(flag);
    const sg = makeGear("#ffd23f", 1.6);
    sg.position.set(last.x, last.top + 0.9, last.z);
    this.dyn.add(sg);
    this.spin.push(sg);
    const sl = makeLabel("Sky Run", "#7c4dff");
    sl.scale.set(3, 0.75, 1);
    sl.position.set(24, 3.6, 26);
    this.dyn.add(sl);
    this.sky = { pads, pad, state: "idle", t0: 0, check: false, gear: sg };
    this.vox.rebuild();
    this.nano.root.visible = false;
    this.placeAvatar(17.5, 1, 23.5, Math.PI);
    this.cam.pitch = 0.38;
    this.cam.dist = 8;
    this.sun.position.set(C + 14, 30, C + 10);
    this.sun.target.position.set(C, 0, C);
  }

  /** A level island. `taken` = lost gear already collected. */
  loadLevel(lv: ParsedLevel, look: Look, opts: { placed: Set<string>; mined: Set<string>; lostTaken: boolean }) {
    this.resetScene();
    this.level = lv;
    this.setLook(look);
    for (let z = -6; z < lv.d + 6; z++)
      for (let x = -6; x < lv.w + 6; x++) {
        const h = x >= 0 && z >= 0 && x < lv.w && z < lv.d ? lv.h[z][x] : 0;
        if (!h) {
          this.vox.set(x, -1, z, "sand");
          continue;
        }
        this.vox.set(x, -1, z, "stone");
        for (let y = 0; y < h; y++) this.vox.set(x, y, z, y === h - 1 ? "grass" : y === h - 2 ? "dirt" : "stone");
      }
    for (const t of lv.trees) this.tree(t.x, lv.h[t.z][t.x], t.z);
    lv.flowers.forEach((f, i) => this.flowers(f.x, lv.h[f.z][f.x], f.z, i));
    for (const o of lv.ore) if (!opts.mined.has(`${o.x},${o.z}`)) this.vox.set(o.x, lv.h[o.z][o.x], o.z, "ore");
    for (const b of lv.build) {
      const k = `${b.x},${b.z}`;
      if (opts.placed.has(k)) this.vox.set(b.x, 0, b.z, "plank");
      else this.addGhost(b.x, b.z, k);
    }
    const flag = makeFlag();
    flag.position.set(lv.flag.x + 0.5, lv.h[lv.flag.z][lv.flag.x], lv.flag.z + 0.5);
    this.dyn.add(flag);
    this.spin.push(flag);
    this.gearMeshes = lv.gears.map((g) => {
      const m = makeGear("#c9d3dc");
      m.position.set(g.x + 0.5, lv.h[g.z][g.x] + 0.55, g.z + 0.5);
      this.dyn.add(m);
      this.spin.push(m);
      return m;
    });
    if (lv.lost && !opts.lostTaken) {
      const m = makeGear("#ffd23f", 1.4);
      m.position.set(lv.lost.x + 0.5, lv.h[lv.lost.z][lv.lost.x] + 0.8, lv.lost.z + 0.5);
      this.dyn.add(m);
      this.spin.push(m);
      this.lostMesh = m;
    }
    this.vox.rebuild();
    this.nano.root.visible = true;
    this.resetNano();
    const p = lv.player;
    this.placeAvatar(p.x + 0.5, lv.h[p.z][p.x], p.z + 0.5, Math.PI);
    this.cam.yaw = 0.35;
    this.cam.pitch = 0.62;
    this.cam.dist = 10;
    const cx = lv.w / 2,
      cz = lv.d / 2;
    this.sun.position.set(cx + 14, 30, cz + 10);
    this.sun.target.position.set(cx, 0, cz);
  }

  private addGhost(x: number, z: number, k: string) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.98, 0.98, 0.98),
      new THREE.MeshBasicMaterial({ color: "#3fd3e6", transparent: true, opacity: 0.35, depthWrite: false }),
    );
    m.position.set(x + 0.5, 0.5, z + 0.5);
    m.userData.ghost = k;
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: "#c8fbff" })));
    this.dyn.add(m);
    this.ghosts.set(k, m);
  }

  mineOre(k: string) {
    const lv = this.level;
    if (!lv) return;
    const [x, z] = k.split(",").map(Number);
    const y = lv.h[z][x];
    this.vox.del(x, y, z);
    this.vox.rebuild();
    this.burst(new THREE.Vector3(x + 0.5, y + 0.5, z + 0.5), ["#9aa0a6", "#3fd3e6", "#ffb020"], 14);
  }

  placeBlock(k: string) {
    const g = this.ghosts.get(k);
    if (!g) return;
    this.dyn.remove(g);
    this.ghosts.delete(k);
    const [x, z] = k.split(",").map(Number);
    this.vox.set(x, 0, z, "plank");
    this.vox.rebuild();
    this.burst(new THREE.Vector3(x + 0.5, 1, z + 0.5), ["#c08a52", "#ffffff"], 10);
  }

  // ------------------------------------------------------------ Nano playback

  resetNano() {
    const lv = this.level;
    if (!lv) return;
    this.runToken++;
    this.tweens = [];
    const n = this.nano.root;
    n.position.set(lv.nano.x + 0.5, lv.h[lv.nano.z][lv.nano.x], lv.nano.z + 0.5);
    n.rotation.set(0, YAW[lv.nano.dir], 0);
    this.nano.inner.rotation.set(0, 0, 0);
    this.nano.inner.position.set(0, 0, 0);
    for (const g of this.gearMeshes) g.visible = true;
  }

  private tween(dur: number, fn: (k: number) => void) {
    return new Promise<void>((done) => this.tweens.push({ t: 0, dur, fn, done }));
  }

  /** Replays simulator steps. Resolves false if interrupted by a reset. */
  async play(steps: SimStep[], msPerStep: number, onStep?: (index: number) => void): Promise<boolean> {
    const token = ++this.runToken;
    const n = this.nano.root;
    this.follow = "nano";
    const d = msPerStep / 1000;
    for (const st of steps) {
      if (token !== this.runToken) return false;
      onStep?.(st.index);
      const from = n.position.clone();
      const fromYaw = n.rotation.y;
      const s = st.state;
      const to = new THREE.Vector3(s.x + 0.5, s.y, s.z + 0.5);
      if (st.event === "turn") {
        let dy = YAW[s.dir] - fromYaw;
        while (dy > Math.PI) dy -= Math.PI * 2;
        while (dy < -Math.PI) dy += Math.PI * 2;
        await this.tween(d * 0.7, (k) => (n.rotation.y = fromYaw + dy * k));
      } else if (st.event === "bump") {
        const dir = new THREE.Vector3(Math.sin(fromYaw), 0, Math.cos(fromYaw)).multiplyScalar(0.3);
        await this.tween(d * 0.8, (k) => {
          const b = Math.sin(k * Math.PI);
          n.position.copy(from).addScaledVector(dir, b);
          this.nano.inner.rotation.z = Math.sin(k * 30) * 0.15 * b;
        });
        this.burst(from.clone().add(new THREE.Vector3(0, 0.8, 0)).addScaledVector(dir, 1.6), ["#ffd23f", "#ffffff"], 8);
      } else if (st.event === "fall") {
        await this.tween(d, (k) => {
          n.position.lerpVectors(from, to, k);
          n.position.y = from.y + 0.4 * Math.sin(k * Math.PI) - k * (from.y - 0.1);
          this.nano.inner.rotation.x = k * 0.9;
        });
        this.burst(new THREE.Vector3(to.x, 0.7, to.z), ["#bfe9ff", "#ffffff", "#2f9fe0"], 16);
      } else {
        const arc = st.event === "jump" ? 0.9 : st.event === "drop" ? 0.25 : 0.06;
        await this.tween(d, (k) => {
          n.position.lerpVectors(from, to, k);
          n.position.y += arc * Math.sin(k * Math.PI);
        });
        if (st.event === "gear" && st.gear !== undefined) {
          const g = this.gearMeshes[st.gear];
          if (g) {
            g.visible = false;
            this.burst(g.position.clone(), ["#c9d3dc", "#ffffff", "#ffd23f"], 12);
          }
        }
        if (st.event === "win") this.celebrate(to);
      }
    }
    return token === this.runToken;
  }

  celebrate(at?: THREE.Vector3) {
    const p = at ?? this.nano.root.position.clone();
    this.burst(p.clone().add(new THREE.Vector3(0, 1.5, 0)), ["#ff4d4d", "#ffd23f", "#43e97b", "#3fd3e6", "#b36bff"], 60, 7);
  }

  private burst(p: THREE.Vector3, cols: string[], n: number, power = 4) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(this.partGeo, new THREE.MeshBasicMaterial({ color: cols[i % cols.length] }));
      m.position.copy(p);
      const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8 + 0.6, Math.random() - 0.5).multiplyScalar(power);
      this.scene.add(m);
      this.parts.push({ m, v, life: 0.9 + Math.random() * 0.5 });
    }
  }

  // ------------------------------------------------------------ physics

  private collides(px: number, py: number, pz: number) {
    for (let x = Math.floor(px - PW); x <= Math.floor(px + PW - 1e-6); x++)
      for (let y = Math.floor(py); y <= Math.floor(py + PH - 1e-6); y++)
        for (let z = Math.floor(pz - PW); z <= Math.floor(pz + PW - 1e-6); z++) if (this.vox.solid(x, y, z)) return true;
    return false;
  }

  private physics(dt: number) {
    let ix = this.input.x,
      iy = this.input.y;
    if (this.keys.has("a") || this.keys.has("arrowleft")) ix -= 1;
    if (this.keys.has("d") || this.keys.has("arrowright")) ix += 1;
    if (this.keys.has("w") || this.keys.has("arrowup")) iy += 1;
    if (this.keys.has("s") || this.keys.has("arrowdown")) iy -= 1;
    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }
    if (this.paused) ix = iy = 0;
    const cy = this.cam.yaw;
    const mx = -Math.sin(cy) * iy + Math.cos(cy) * ix;
    const mz = -Math.cos(cy) * iy - Math.sin(cy) * ix;
    const speed = 4.4;
    this.vel.x = mx * speed;
    this.vel.z = mz * speed;
    if ((this.keys.has(" ") || this.input.jump) && this.onGround && !this.paused) {
      this.vel.y = 8.7;
      this.onGround = false;
    }
    this.vel.y = Math.max(-30, this.vel.y - 25 * dt);
    const steps = Math.max(1, Math.ceil((Math.max(Math.abs(this.vel.x), Math.abs(this.vel.y), Math.abs(this.vel.z)) * dt) / 0.3));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const nx = this.pos.x + this.vel.x * h;
      if (!this.collides(nx, this.pos.y, this.pos.z)) this.pos.x = nx;
      const nz = this.pos.z + this.vel.z * h;
      if (!this.collides(this.pos.x, this.pos.y, nz)) this.pos.z = nz;
      const ny = this.pos.y + this.vel.y * h;
      if (this.collides(this.pos.x, ny, this.pos.z)) {
        if (this.vel.y < 0) {
          this.pos.y = Math.floor(ny) + 1;
          this.onGround = true;
        } else this.pos.y = Math.floor(ny + PH) - PH - 0.001;
        this.vel.y = 0;
      } else {
        this.pos.y = ny;
        this.onGround = false;
      }
    }
    const moving = Math.hypot(mx, mz) > 0.1;
    if (moving || this.vel.y > 0) this.follow = "avatar";
    if (moving) {
      const target = Math.atan2(mx, mz);
      let d = target - this.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * Math.min(1, dt * 12);
    }
    this.avatar.animate(dt, moving ? speed : 0, !this.onGround);
    this.avatar.root.position.copy(this.pos);
    this.avatar.root.rotation.y = this.yaw;
    if (this.pos.y < 0.45) {
      this.burst(new THREE.Vector3(this.pos.x, 0.7, this.pos.z), ["#bfe9ff", "#ffffff"], 14);
      this.ev.onSplash?.();
      if (this.sky && this.sky.state === "running" && this.sky.check) {
        const c = this.sky.pads[5];
        this.pos.set(c.x, c.top, c.z);
      } else {
        if (this.sky?.state === "running") this.skyFail();
        this.pos.copy(this.spawn);
      }
      this.vel.set(0, 0, 0);
    }
  }

  private skyFail() {
    if (!this.sky) return;
    this.sky.state = "idle";
    this.sky.check = false;
    this.ev.onSky?.("fail");
  }

  private skyTick() {
    const s = this.sky;
    if (!s) return;
    const onPad =
      this.onGround && this.pos.y < 1.2 && this.pos.x >= s.pad.x0 && this.pos.x < s.pad.x0 + 2 && this.pos.z >= s.pad.z0 && this.pos.z < s.pad.z0 + 2;
    if (onPad) {
      if (s.state !== "armed") {
        s.state = "armed";
        s.check = false;
        this.ev.onSky?.("armed");
      }
      return;
    }
    if (s.state === "armed" && this.pos.y > 1.4) {
      s.state = "running";
      s.t0 = performance.now();
      this.ev.onSky?.("start");
    }
    if (s.state === "armed" && this.onGround && this.pos.y < 1.2) s.state = "idle";
    if (s.state !== "running") return;
    if (this.onGround && this.pos.y < 1.2) {
      if (s.check) {
        const c = s.pads[5];
        this.pos.set(c.x, c.top, c.z);
        this.vel.set(0, 0, 0);
      } else this.skyFail();
      return;
    }
    const on = (i: number) => {
      const p = s.pads[i];
      return this.onGround && Math.abs(this.pos.y - p.top) < 0.05 && this.pos.x >= p.x - 1 && this.pos.x < p.x + 1 && this.pos.z >= p.z - 1 && this.pos.z < p.z + 1;
    };
    if (!s.check && on(5)) {
      s.check = true;
      this.ev.onSky?.("checkpoint");
    }
    if (on(9)) {
      s.state = "idle";
      s.check = false;
      this.celebrate(this.pos.clone());
      this.ev.onSky?.("finish", (performance.now() - s.t0) / 1000);
    }
  }

  skyElapsed(): number | null {
    return this.sky?.state === "running" ? (performance.now() - this.sky.t0) / 1000 : null;
  }

  /** Test and debug helper. */
  teleport(x: number, y: number, z: number) {
    this.pos.set(x, y, z);
    this.vel.set(0, 0, 0);
  }

  get playerPos() {
    return this.pos.clone();
  }

  respawn() {
    this.pos.copy(this.spawn);
    this.vel.set(0, 0, 0);
    if (this.sky) {
      this.sky.state = "idle";
      this.sky.check = false;
    }
  }

  // ------------------------------------------------------------ loop

  private resize() {
    const w = this.host.clientWidth || 1,
      h = this.host.clientHeight || 1;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 72 : 60;
    this.camera.updateProjectionMatrix();
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = this.last ? Math.min((now - this.last) / 1000, 0.05) : 0.016;
    this.last = now;
    this.elapsed += dt;
    const t = this.elapsed;
    if (this.ready) {
      this.physics(dt);
      this.skyTick();
    }
    // proximity
    let near: string | null = null;
    for (const s of this.stations)
      if (Math.hypot(this.pos.x - s.p.x, this.pos.z - s.p.z) < s.r && Math.abs(this.pos.y - s.p.y) < 1.5) near = s.id;
    if (near !== this.near) {
      this.near = near;
      this.ev.onNear?.(near);
    }
    if (this.lostMesh) {
      const m = this.lostMesh;
      if (Math.hypot(this.pos.x - m.position.x, this.pos.z - m.position.z) < 0.75 && Math.abs(this.pos.y + 0.8 - m.position.y) < 1.3) {
        this.burst(m.position.clone(), ["#ffd23f", "#fff3b0", "#ffffff"], 30, 5);
        this.dyn.remove(m);
        this.lostMesh = null;
        this.ev.onLostGear?.();
      }
    }
    // animations
    for (const o of this.spin) {
      if (o.userData.pulse !== undefined) {
        const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial;
        if (o.userData.pulse) m.opacity = 0.55 + Math.sin(t * 3) * 0.2;
      } else if (o.userData.statue) o.rotation.y = Math.sin(t * 0.6) * 0.5;
      else if (o.getObjectByName("cloth")) (o.getObjectByName("cloth") as THREE.Object3D).rotation.y = Math.sin(t * 3) * 0.25;
      else {
        o.rotation.y += dt * 2;
        o.position.y += Math.sin(t * 3) * 0.002;
      }
    }
    for (const c of this.scene.children) if (c.userData.cloud) c.position.x = ((c.position.x + dt * c.userData.cloud + 60) % 120) - 60;
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      const tw = this.tweens[i];
      tw.t += dt;
      const k = Math.min(1, tw.t / tw.dur);
      tw.fn(k < 1 ? k * k * (3 - 2 * k) : 1);
      if (k >= 1) {
        this.tweens.splice(i, 1);
        tw.done();
      }
    }
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.life -= dt;
      p.v.y -= 12 * dt;
      p.m.position.addScaledVector(p.v, dt);
      p.m.rotation.x += dt * 6;
      if (p.life <= 0) {
        this.scene.remove(p.m);
        (p.m.material as THREE.Material).dispose();
        this.parts.splice(i, 1);
      }
    }
    // camera
    const focus = this.follow === "nano" && this.nano.root.visible ? this.nano.root.position : this.pos;
    const target = focus.clone().add(new THREE.Vector3(0, this.follow === "nano" ? 0.6 : 1.3, 0));
    const { yaw, pitch, dist } = this.cam;
    this.camT.lerp(target, Math.min(1, dt * 7));
    const want = this.camT
      .clone()
      .add(new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist));
    this.camera.position.lerp(want, Math.min(1, dt * 10));
    this.camera.lookAt(this.camT);
    this.renderer.render(this.scene, this.camera);
  };
}
