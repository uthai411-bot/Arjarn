// Botopia 3D engine: a small voxel world on three.js with a blocky avatar the child walks
// around (third-person camera), Nano the robot (replays simulator steps), the hub plaza with
// portals and the Sky Run obby, and level islands with ore to mine and bridge spots to build.
// No React in here; the screens talk to it through methods and callbacks.

import * as THREE from "three";
import type { Look } from "@/lib/botopia/save";
import { type Cell, type ParsedLevel, type Theme, avatarStart } from "@/lib/botopia/levels";
import type { SimStep } from "@/lib/botopia/sim";
import { type Surface, footstep, nanoSay, sfx } from "@/lib/botopia/sound";
import { type AvatarPowers, BASE_POWERS, avatarPowers } from "@/lib/botopia/powers";
import { loadSave } from "@/lib/botopia/save";
import type { Scene } from "@/lib/botopia/scenes";
import { Blocky, NanoBot, box, lamb } from "./avatar";
import { type CamMode, getCamMode, nextCamMode, onCamMode } from "@/lib/botopia/camera";
import { type ParkId, type ParkKit, buildPark, parkLandmark, PARK_SKY } from "./parks3d";

type BT =
  | "grass" | "dirt" | "stone" | "sand" | "log" | "leaves" | "ore" | "plank"
  | "tile" | "tile2" | "brick" | "metal" | "pad" | "check" | "gold"
  | "rock" | "road" | "glass" | "path" | "lava" | "roof";

/** One island portal in the Plaza (in island order). */
export interface HubPortal {
  name: string;
  color: string;
  open: boolean;
  /** the island has no levels yet */
  soon: boolean;
  /** sign text (default "N · name") and station id (default "portal-N"): Grade Gates set both */
  label?: string;
  station?: string;
}

export interface EngineEvents {
  onNear?: (id: string | null) => void;
  onPick?: (kind: "ore" | "build" | "nano", key: string, dist: number) => void;
  onLostGear?: () => void;
  onSplash?: () => void;
  onSky?: (ev: "armed" | "start" | "checkpoint" | "finish" | "fail", seconds?: number) => void;
}

/** What a footstep sounds like on each block. */
const SURFACE: Partial<Record<BT, Surface>> = {
  grass: "grass", dirt: "grass", leaves: "grass", path: "grass",
  sand: "sand",
  log: "wood", plank: "wood",
  tile: "tile", tile2: "tile", check: "tile", pad: "tile", glass: "tile", road: "tile", metal: "tile", gold: "tile",
};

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
  // a thin darker line on two edges of each walkable top: side by side they draw a grid, so a child
  // can count the steps Nano has to take
  const edge = (g: CanvasRenderingContext2D, line: string) => {
    g.fillStyle = line;
    g.fillRect(0, 0, 16, 1);
    g.fillRect(0, 0, 1, 16);
  };
  const grassTop = T(1, (g, r) => {
    speckle(g, r, GRASS);
    edge(g, "#46922b");
  });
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
    edge(g, "#767c83");
  });
  // no grid on sand: it is also the sea floor, and lines under the water would look walkable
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
  const rock = T(18, (g, r) => {
    speckle(g, r, ["#7d7368", "#6e655b", "#8a8075", "#5f574e"]);
    g.fillStyle = "#463f37";
    for (let i = 0; i < 5; i++) {
      const x = Math.floor(r() * 13),
        y = Math.floor(r() * 13);
      g.fillRect(x, y, 3, 1);
      g.fillRect(x + 2, y, 1, 3);
    }
  });
  const road = T(19, (g, r) => {
    speckle(g, r, ["#4a4f57", "#454a52", "#50565e"]);
    g.fillStyle = "#e8e8e8";
    g.fillRect(7, 1, 2, 5);
    g.fillRect(7, 10, 2, 5);
  });
  const glass = T(20, (g, r) => {
    speckle(g, r, ["#c9d1d9", "#bfc8d1"]);
    for (const y of [2, 9])
      for (const x of [2, 9]) {
        g.fillStyle = r() < 0.3 ? "#ffe9a8" : "#6fb7e8";
        g.fillRect(x, y, 5, 5);
      }
  });
  const path = T(21, (g, r) => {
    speckle(g, r, ["#ffcf5a", "#ffd977", "#f5bd3c"]);
    g.fillStyle = "#fff2b8";
    g.fillRect(0, 0, 16, 1);
    g.fillRect(0, 15, 16, 1);
  });
  const lava = T(22, (g, r) => speckle(g, r, ["#ff5a1f", "#ff7a1f", "#ffb020", "#e0401a"]));
  const roof = T(23, (g, r) => speckle(g, r, ["#5d6b7a", "#56636f", "#64727f"]));
  return {
    rock, road, glass, path, lava, roof,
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
    rock: six(lam(t.rock)),
    road: six(lam(t.stone), lam(t.road), lam(t.stone)),
    glass: six(lam(t.glass), lam(t.roof), lam(t.roof)),
    path: six(dirt, lam(t.path, 0.6), dirt),
    lava: six(lam(t.lava, 0.7)),
    roof: six(lam(t.roof)),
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
  let size = 58;
  g.font = `bold ${size}px 'Baloo 2', system-ui, sans-serif`;
  // long text (chat bubbles): shrink until it fits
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
  private extra: NanoBot[] = []; // swarm robots
  private extraStarts: ParsedLevel[] = [];
  private partCount = 0;
  private dug = new Set<string>();
  private hemi: THREE.HemisphereLight;
  private waterMat = new THREE.MeshLambertMaterial({ color: "#2f9fe0", transparent: true, opacity: 0.78 });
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
  /** camera views (camera.ts): the loader's own framing, and where the chosen view is easing to */
  private camMode: CamMode = "follow";
  private camBase = { pitch: 0.42, dist: 7.5 };
  private camGoal: { pitch: number; dist: number } | null = null;
  private offCam: (() => void) | null = null;
  /** themed parks (parks3d.ts): moving rides, trampolines, and where a splash in the park lands you */
  private anims: Array<(t: number, dt: number) => void> = [];
  private bouncers = new Set<string>();
  private parkArea: { x0: number; x1: number; z0: number; z1: number; spawn: THREE.Vector3 } | null = null;
  private hubArgs: { look: Look; portals: HubPortal[]; parts: number } | null = null;
  private park: ParkId = "meadow";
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
  private follow: "avatar" | "nano" | "team" = "avatar";
  private camT = new THREE.Vector3();
  /** A Jump tap shorter than one frame (slow tablets) must still jump: the press is latched until physics reads it. */
  private jumpTap = false;
  input = (() => {
    const tap = () => {
      this.jumpTap = true;
    };
    let j = false;
    return {
      x: 0,
      y: 0,
      dash: false,
      get jump() {
        return j;
      },
      set jump(v: boolean) {
        if (v && !j) tap();
        j = v;
      },
    };
  })();
  /** Code Powers (powers.ts): what the child's code has taught the avatar to do */
  private powers: AvatarPowers = BASE_POWERS;
  private jumpHeld = false;
  private jumpBuf = 0;
  private lastGround = -1;
  private airJumps = 0;
  private dashHeld = false;
  private dashT = 0;
  private dashCd = 0;
  private trailAcc = 0;
  /** frame-time samples, to lower the graphics on a slow tablet (see tuneQuality) */
  private perf = { frames: 0, sum: 0, stage: 0 };
  paused = false;
  /** a full-screen panel covers the world: skip moving and drawing it (saves an iPad's battery) */
  frozen = false;
  private stepAcc = 0;
  /** Team Island: gates, buttons and whether the gates are open */
  private team: { gates: THREE.Object3D[]; buttons: THREE.Mesh[]; open: boolean } | null = null;
  private tags: THREE.Sprite[] = [];
  /** counter levels: the little screen above Nano's head */
  private counterTag: THREE.Sprite | null = null;
  /** Play together: the other children walking around the Plaza */
  private peers = new Map<string, { av: Blocky; look: string; tag: THREE.Sprite; to: THREE.Vector3; yaw: number; last: THREE.Vector3; bubble: THREE.Sprite | null }>();

  constructor(private host: HTMLElement, private ev: EngineEvents, lowPower = false) {
    this.renderer = new THREE.WebGLRenderer({ antialias: !lowPower, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1 : 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = !lowPower;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    host.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.touchAction = "none";
    this.renderer.domElement.style.display = "block";
    this.perf.stage = lowPower ? 1 : 0;
    this.lowPower = lowPower;
    this.refreshPowers();
    window.addEventListener("botopia-powers", this.onPowers);
    this.camMode = getCamMode();
    try {
      this.park = loadSave().park ?? "meadow";
    } catch {
      // keep the meadow
    }
    this.offCam = onCamMode(() => {
      this.camMode = getCamMode();
      this.applyCamMode(false);
    });

    this.vox = new Voxels(blockMaterials(), !lowPower);
    const s = this.scene;
    s.background = new THREE.Color("#8fd3ff");
    s.fog = new THREE.Fog("#bfe6ff", 40, 110);
    this.hemi = new THREE.HemisphereLight("#ffffff", "#6d8a52", 1.9);
    s.add(this.hemi);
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
      this.waterMat,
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
    // a cancelled touch (the browser took it) or a lost capture only ends the drag: no tap
    el.addEventListener("pointercancel", this.pEnd);
    el.addEventListener("lostpointercapture", this.pEnd);
    el.addEventListener("wheel", this.wheel, { passive: false });
    window.addEventListener("keydown", this.kDown);
    window.addEventListener("keyup", this.kUp);
    window.addEventListener("blur", this.blur);
    this.loop();
  }
  private sun: THREE.DirectionalLight;
  private lowPower = false;
  /** island scene: one Points object of floating specks (fireflies, bubbles, petals ...) */
  private specks: { pts: THREE.Points; kind: Scene["ambient"]; base: Float32Array; seed: Float32Array; box: [number, number, number, number, number] } | null = null;

  private clearSpecks() {
    const s = this.specks;
    if (!s) return;
    this.scene.remove(s.pts);
    s.pts.geometry.dispose();
    (s.pts.material as THREE.Material).dispose();
    this.specks = null;
  }

  /** Add the floating specks of a Scene around an island of w x d cells (at most ~120 points, 50 on low power). */
  private addSpecks(sc: Scene, w: number, d: number) {
    if (sc.ambient === "none") return;
    const n = this.lowPower ? 50 : sc.ambient === "stars" ? 110 : 90;
    const x0 = -6, z0 = -6, sx = w + 12, sz = d + 12;
    const high = sc.ambient === "stars" ? 16 : sc.ambient === "snow" || sc.ambient === "leaves" || sc.ambient === "petals" ? 12 : 7;
    const r = rng(7 + n);
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = x0 + r() * sx;
      pos[i * 3 + 1] = 0.8 + r() * high;
      pos[i * 3 + 2] = z0 + r() * sz;
      seed[i] = r() * 6.283;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const big = sc.ambient === "bubbles" || sc.ambient === "petals" || sc.ambient === "leaves";
    const mat = new THREE.PointsMaterial({
      color: sc.ambientColor,
      size: big ? 0.34 : sc.ambient === "stars" ? 0.28 : 0.24,
      transparent: true,
      opacity: sc.ambient === "bubbles" ? 0.6 : 0.9,
      depthWrite: false,
      sizeAttenuation: true,
      fog: sc.ambient !== "stars",
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    this.scene.add(pts);
    this.specks = { pts, kind: sc.ambient, base: pos.slice(), seed, box: [x0, z0, sx, sz, high + 0.8] };
  }

  /** Gently move the specks (skipped when the child asked for reduced motion). */
  private speckTick(dt: number, t: number) {
    const s = this.specks;
    if (!s || this.reduceMotion) return;
    const a = (s.pts.geometry.getAttribute("position") as THREE.BufferAttribute).array as Float32Array;
    const [x0, z0, sx, sz, top] = s.box;
    for (let i = 0; i < s.seed.length; i++) {
      const k = i * 3;
      const ph = s.seed[i];
      switch (s.kind) {
        case "bubbles":
          a[k + 1] += dt * 0.7;
          a[k] = s.base[k] + Math.sin(t * 0.8 + ph) * 0.4;
          break;
        case "sparks":
          a[k + 1] += dt * 1.8;
          a[k] += Math.sin(t * 2 + ph) * dt * 0.8;
          break;
        case "snow":
          a[k + 1] -= dt * 1.1;
          a[k] = s.base[k] + Math.sin(t * 0.7 + ph) * 0.8;
          break;
        case "leaves":
        case "petals":
          a[k + 1] -= dt * 0.8;
          a[k] += (0.5 + Math.sin(t * 1.3 + ph) * 0.6) * dt;
          a[k + 2] += Math.cos(t * 1.1 + ph) * dt * 0.5;
          break;
        case "dust":
          a[k] += dt * 0.9;
          a[k + 1] = s.base[k + 1] + Math.sin(t * 0.6 + ph) * 0.5;
          break;
        case "stars":
          a[k + 1] = s.base[k + 1] + Math.sin(t * 0.5 + ph) * 0.25;
          break;
        default: // fireflies
          a[k] = s.base[k] + Math.sin(t * 0.5 + ph) * 1.2;
          a[k + 1] = s.base[k + 1] + Math.sin(t * 0.9 + ph * 2) * 0.6;
          a[k + 2] = s.base[k + 2] + Math.cos(t * 0.4 + ph) * 1.2;
      }
      // wrap round the island box
      if (a[k + 1] > top) a[k + 1] = 0.6;
      else if (a[k + 1] < 0.5) a[k + 1] = top - 0.2;
      if (a[k] > x0 + sx) {
        a[k] -= sx;
        s.base[k] -= sx;
      }
      if (a[k + 2] > z0 + sz) a[k + 2] -= sz;
      else if (a[k + 2] < z0) a[k + 2] += sz;
    }
    (s.pts.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
  }
  private reduceMotion = typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  /** Read the child's Code Powers from the save again (after a level is won). */
  refreshPowers() {
    try {
      this.powers = avatarPowers(loadSave().levels);
    } catch {
      this.powers = BASE_POWERS;
    }
  }

  /** Slow tablet? Lower the graphics step by step until it runs smoothly (about 50 frames a second, so touch controls feel sharp). */
  private tuneQuality(frameMs: number) {
    const p = this.perf;
    if (p.stage >= 2) return;
    p.frames++;
    if (p.frames < 30) return; // let the scene settle first
    p.sum += Math.min(frameMs, 200);
    if (p.frames < 150) return;
    const avg = p.sum / (p.frames - 29);
    p.frames = 0;
    p.sum = 0;
    if (avg < 20) {
      p.stage = 2; // fast enough: stop measuring
      return;
    }
    p.stage++;
    if (p.stage === 1) {
      // no shadows, normal resolution
      this.renderer.shadowMap.enabled = false;
      this.sun.castShadow = false;
      this.renderer.setPixelRatio(1);
      this.scene.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
        for (const x of Array.isArray(m) ? m : m ? [m] : []) x.needsUpdate = true;
      });
    } else {
      this.renderer.setPixelRatio(0.75);
    }
    this.resize();
  }

  private onPowers = () => this.refreshPowers();

  dispose() {
    window.removeEventListener("botopia-powers", this.onPowers);
    this.offCam?.();
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    window.removeEventListener("keydown", this.kDown);
    window.removeEventListener("keyup", this.kUp);
    window.removeEventListener("blur", this.blur);
    this.clearSpecks();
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
    // free the GPU context now, not at garbage collection: the Practice Arcade builds a scene per puzzle
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  // ------------------------------------------------------------ input

  private kDown = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    const k = e.key.toLowerCase();
    if (k === "v" && !e.repeat) nextCamMode();
    if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", " ", "shift"].includes(k)) {
      this.keys.add(k);
      if (k === " " || k.startsWith("arrow")) e.preventDefault();
    }
  };
  private kUp = (e: KeyboardEvent) => this.keys.delete(e.key.toLowerCase());
  private blur = () => this.keys.clear();
  private pDown = (e: PointerEvent) => {
    if (this.drag) return;
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
    try {
      this.renderer.domElement.setPointerCapture(e.pointerId);
    } catch {
      // capture can be refused (e.g. the finger already lifted): the control still works without it
    }
  };
  private pMove = (e: PointerEvent) => {
    const d = this.drag;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    d.moved += Math.abs(dx) + Math.abs(dy);
    d.x = e.clientX;
    d.y = e.clientY;
    this.cam.yaw -= dx * 0.009;
    this.cam.pitch = Math.min(this.camMode === "top" ? 1.48 : 1.25, Math.max(0.12, this.cam.pitch + dy * 0.005));
    this.camGoal = null;
  };
  private pUp = (e: PointerEvent) => {
    const d = this.drag;
    if (!d || d.id !== e.pointerId) return;
    this.drag = null;
    if (d.moved < 8) this.pick(e.clientX, e.clientY);
  };
  private pEnd = (e: PointerEvent) => {
    if (this.drag?.id === e.pointerId) this.drag = null;
  };
  private wheel = (e: WheelEvent) => {
    e.preventDefault();
    this.cam.dist = Math.min(26, Math.max(3, this.cam.dist + e.deltaY * 0.01));
    this.camGoal = null;
  };

  private pick(cx: number, cy: number) {
    const r = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    const targets: THREE.Object3D[] = [...this.ghosts.values(), this.nano.root, ...this.extra.map((b) => b.root)];
    const ore = this.vox.group.children.find((m) => m.userData.type === "ore");
    if (ore) targets.push(ore);
    const hit = ray.intersectObjects(targets, true).find((h) => h.object.type !== "LineSegments");
    if (!hit) return;
    const dist = hit.point.distanceTo(this.pos);
    let o: THREE.Object3D | null = hit.object;
    const bots: THREE.Object3D[] = [this.nano.root, ...this.extra.map((b) => b.root)];
    while (o && !bots.includes(o)) o = o.parent;
    if (o) return this.ev.onPick?.("nano", "", dist);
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
    this.clearSpecks();
    for (const c of [...this.dyn.children]) this.dyn.remove(c);
    this.spin = [];
    this.anims = [];
    this.bouncers.clear();
    this.parkArea = null;
    this.stations = [];
    this.ghosts.clear();
    this.gearMeshes = [];
    this.lostMesh = null;
    this.sky = null;
    this.level = null;
    for (const b of this.extra) this.scene.remove(b.root);
    this.extra = [];
    this.extraStarts = [];
    this.team = null;
    this.setCounter(null);
    for (const t of this.tags) t.parent?.remove(t);
    this.tags = [];
    this.dug.clear();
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
    for (const b of this.extra) b.setLook(l);
    this.avatar.root.traverse((o) => (o.castShadow = true));
  }

  /** Frame the camera for the chosen view (camera.ts), from the loader's own framing. */
  private applyCamMode(instant: boolean) {
    const b = this.camBase;
    const goal =
      this.camMode === "close"
        ? { pitch: Math.max(0.2, b.pitch * 0.6), dist: Math.max(3.4, b.dist * 0.55) }
        : this.camMode === "far"
          ? { pitch: Math.min(1, b.pitch + 0.25), dist: Math.min(24, b.dist * 1.75) }
          : this.camMode === "top"
            ? { pitch: 1.42, dist: Math.min(26, b.dist * 1.4 + 3) }
            : { ...b };
    if (instant) {
      Object.assign(this.cam, goal);
      this.camGoal = null;
    } else this.camGoal = goal;
  }

  /** Change the Plaza's park (the land north of the Plaza) without leaving the Plaza. */
  setPark(park: ParkId) {
    if (park === this.park || !this.hubArgs) return;
    const keep = { pos: this.pos.clone(), yaw: this.yaw, cam: { ...this.cam } };
    const a = this.hubArgs;
    this.loadHub(a.look, a.portals, a.parts, park);
    // stay where you were, unless you stood in the park itself (it was just rebuilt)
    if (keep.pos.z > -1) {
      this.pos.copy(keep.pos);
      this.yaw = keep.yaw;
      Object.assign(this.cam, keep.cam);
      this.camT.set(keep.pos.x, keep.pos.y + 1.3, keep.pos.z);
    } else if (this.parkArea) {
      this.pos.copy(this.parkArea.spawn);
    }
  }

  /** What parks3d.ts builds with. */
  private kit(): ParkKit {
    return {
      set: (x, y, z, t) => this.vox.set(x, y, z, t as BT),
      del: (x, y, z) => this.vox.del(x, y, z),
      add: (...os) => {
        for (const o of os) {
          o.traverse((c) => (c.castShadow = true));
          this.dyn.add(o);
        }
      },
      anim: (f) => this.anims.push(f),
      bounce: (x, z) => this.bouncers.add(`${x},${z}`),
      label: (text, bg) => makeLabel(text, bg),
      tree: (x, h, z) => this.tree(x, h, z),
      flowers: (x, h, z, seed) => this.flowers(x, h, z, seed),
    };
  }

  /** Hub plaza: island portals and Grade Gates, workshop, trophies, daily-quest Nano, Sky Run. */
  loadHub(look: Look, portals: HubPortal[], parts = 0, park: ParkId = this.park) {
    this.resetScene();
    this.applyTheme("meadow", false);
    this.hubArgs = { look, portals, parts };
    this.park = park;
    const sky = PARK_SKY[park];
    this.scene.background = new THREE.Color(sky.sky);
    this.scene.fog = new THREE.Fog(sky.fog, 45, 120);
    this.waterMat.color.set(sky.water);
    this.setParts(parts);
    this.setLook(look);
    const C = 17,
      R = 16.5;
    // the round plaza, a paved west wing for the Grade 11-12 portals, and the Grade Gates wing in the east
    // (one gate per grade, G1 to University Year 4) joined to the plaza by a walkway
    const wing = (x: number, z: number) =>
      (x >= -12 && x <= 0 && z >= 8 && z <= 24) || (x >= 36 && x <= 53 && z >= 0 && z <= 24) || (x >= 32 && x < 36 && z >= 11 && z <= 13);
    for (let x = -14; x < 56; x++)
      for (let z = -2; z < 42; z++) {
        const d = Math.hypot(x + 0.5 - C, z + 0.5 - C);
        if (wing(x, z)) {
          this.vox.set(x, -1, z, "stone");
          this.vox.set(x, 0, z, (x + z) % 2 ? "tile2" : "tile");
        } else if (d < R) {
          this.vox.set(x, -1, z, "stone");
          this.vox.set(x, 0, z, d < 3 ? "gold" : Math.floor(d / 3) % 2 ? "tile2" : "tile");
        } else this.vox.set(x, -1, z, "sand");
      }
    // Grade Gates wing: rows of 4 gates (rows at z 3, 9, 15, 21), grades left to right
    const UNI_X = [39, 43, 47, 51];
    const UNI_Z = [3, 9, 15, 21];
    for (const [text, x, y, z] of [
      ["Grades 7-8 · Python", 17, 8.2, 13.5],
      ["Grades 9-10 · Algorithms", 17, 8.2, 20.5],
      ["Grades 11-12 · AI & Data", -6, 7.6, 9],
      ["Grades 1-4 · Little & Big Bots", 45.5, 7.6, UNI_Z[0] + 0.5],
      ["Grades 5-8 · Big Bots & Python", 45.5, 7.6, UNI_Z[1] + 0.5],
      ["Grades 9-12 · Python & Code Craft", 45.5, 7.6, UNI_Z[2] + 0.5],
      ["🎓 University Years 1-4", 45.5, 7.6, UNI_Z[3] + 0.5],
    ] as const) {
      const l = makeLabel(text, "#1d3557");
      l.scale.set(4.6, 1.15, 1);
      l.position.set(x, y, z);
      this.dyn.add(l);
    }
    const uni = makeLabel("🚪 Grade Gates", "#3a0ca3");
    uni.scale.set(3.6, 0.9, 1);
    uni.position.set(33, 3.4, 12.5);
    this.dyn.add(uni);
    // portal spots: Grade 4-6 islands curve along the top, Grades 7-8 and 9-10 stand in rows two on each
    // side of the statue, Grades 11-12 are in the west wing, the 16 Grade Gates in the east wing
    const spot = (i: number): [number, number] =>
      i < 8
        ? [3 + i * 4, 5 + Math.round(((i - 3.5) / 3.5) ** 2 * 5)]
        : i < 12
          ? [[6, 10, 24, 28][i - 8], 13]
          : i < 16
            ? [[9, 13, 21, 25][i - 12], 20]
            : i < 20
              ? [[-9, -4, -9, -4][i - 16], [11, 11, 18, 18][i - 16]]
              : [UNI_X[(i - 20) % 4], UNI_Z[Math.floor((i - 20) / 4)]];
    // "Locked" / "Coming soon" tags share one texture each (up to 35 tags, so keep iPad memory low)
    const tags = new Map<string, THREE.Sprite>();
    const tag = (text: string, bg: string) => {
      if (!tags.has(text)) tags.set(text, makeLabel(text, bg));
      return (tags.get(text) as THREE.Sprite).clone();
    };
    // the Plaza has room for 36 portals
    for (let i = 0; i < Math.min(portals.length, 36); i++) {
      const [x, z] = spot(i);
      const { name, color, open, soon, label: sign, station } = portals[i];
      const mat: BT = open ? "metal" : "stone";
      for (let y = 1; y <= 3; y++) {
        this.vox.set(x - 1, y, z, mat);
        this.vox.set(x + 1, y, z, mat);
      }
      for (let dx = -1; dx <= 1; dx++) this.vox.set(x + dx, 4, z, open ? "gold" : mat);
      const pm = new THREE.MeshBasicMaterial({
        color: open ? color : "#5d6b7a",
        transparent: true,
        opacity: open ? 0.75 : 0.45,
        side: THREE.DoubleSide,
      });
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 3), pm);
      plane.position.set(x + 0.5, 2.5, z + 0.5);
      plane.userData.pulse = open;
      this.dyn.add(plane);
      this.spin.push(plane);
      const label = makeLabel(sign ?? `${i + 1} · ${name}`, open ? "#ff8a1f" : "rgba(30,45,60,.82)");
      label.position.set(x + 0.5, 5.6, z + 0.5);
      this.dyn.add(label);
      if (!open) {
        const lock = soon ? tag("Coming soon", "rgba(58,12,163,.7)") : tag("Locked", "rgba(0,0,0,.55)");
        lock.scale.set(2.6, 0.65, 1);
        lock.position.set(x + 0.5, 2.5, z + 0.9);
        this.dyn.add(lock);
      }
      this.stations.push({ id: station ?? `portal-${i + 1}`, p: new THREE.Vector3(x + 0.5, 1, z + 1.6), r: 1.7 });
    }
    // workshop booth
    for (let x = 3; x <= 7; x++)
      for (let z = 21; z <= 24; z++) {
        const wall = z === 24 || x === 3 || x === 7;
        if (wall) for (let y = 1; y <= 2; y++) this.vox.set(x, y, z, "brick");
        this.vox.set(x, 3, z, "plank");
      }
    const ws = makeLabel("Avatar Studio", "#7c4dff");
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
    for (const [x, z] of [[3, 18], [30, 9], [9, 30], [14, 31], [-12, 24]]) this.tree(x, 1, z);
    let seed = 1;
    for (const [x, z] of [[6, 17], [10, 25], [14, 27], [19, 28], [-11, 15], [-1, 22]]) this.flowers(x, 1, z, seed++);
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
    // the park north of the Plaza (a path joins it at x 15-19)
    for (let x = 15; x <= 19; x++)
      for (let z = -3; z <= 0; z++) {
        this.vox.set(x, -1, z, "stone");
        this.vox.set(x, 0, z, "plank");
      }
    buildPark(this.kit(), park, { x0: -8, x1: 42, z0: -26, z1: -4 });
    this.parkArea = { x0: -8, x1: 43, z0: -26, z1: -1, spawn: new THREE.Vector3(17.5, 1, -5) };
    this.vox.rebuild();
    this.nano.root.visible = false;
    this.placeAvatar(17.5, 1, 26.5, Math.PI);
    this.camBase = { pitch: 0.38, dist: 8 };
    this.applyCamMode(true);
    // the shadow box covers both wings (only this Plaza is that wide)
    const sc = this.sun.shadow.camera;
    sc.left = sc.bottom = -37;
    sc.right = sc.top = 37;
    sc.updateProjectionMatrix();
    this.sun.position.set(20 + 14, 30, 19 + 10);
    this.sun.target.position.set(20, 0, 19);
    this.onHubBuilt?.();
  }

  /** A level island. `taken` = lost gear already collected. */
  setParts(n: number) {
    this.partCount = n;
    this.nano.setParts(n);
    for (const b of this.extra) b.setParts(n);
  }

  private applyTheme(theme: Theme, night: boolean, sc?: Scene) {
    const s = this.scene;
    if (sc) {
      // island scene: own sky, fog, water and light; night scenes stay brighter than the old night so the map reads
      const nt = !!sc.night;
      const k = sc.light ?? 1;
      s.background = new THREE.Color(sc.sky);
      s.fog = new THREE.Fog(sc.fog, nt ? 26 : 40, nt ? 85 : 110);
      this.hemi.intensity = (nt ? 0.95 : 1.9) * k;
      this.waterMat.color.set(sc.water);
      this.hemi.color.set(nt ? "#b8c8ff" : "#ffffff");
      this.sun.intensity = (nt ? 0.8 : 2.3) * k;
      this.sun.color.set(sc.sun ?? (nt ? "#b8c6ff" : "#fff4dc"));
      for (const c of s.children) if (c.userData.cloud) c.visible = !nt;
      return;
    }
    const sky = night ? "#0e1a33" : theme === "mine" ? "#a8c4d8" : "#8fd3ff";
    s.background = new THREE.Color(sky);
    s.fog = new THREE.Fog(night ? "#14223f" : "#bfe6ff", night ? 18 : 40, night ? 60 : 110);
    this.hemi.intensity = night ? 0.55 : 1.9;
    this.waterMat.color.set(night ? "#0c2546" : "#2f9fe0");
    this.hemi.color.set(night ? "#9fb6ff" : "#ffffff");
    this.sun.intensity = night ? 0.45 : 2.3;
    this.sun.color.set(night ? "#a9bcff" : "#fff4dc");
    for (const c of s.children) if (c.userData.cloud) c.visible = !night;
  }

  private wallStack(theme: Theme, x: number, z: number): BT[] {
    switch (theme) {
      case "mine":
        return ["stone", "stone", "stone"];
      case "forest":
        return ["stone", "stone"];
      case "farm":
        return ["plank", "plank", "brick"];
      case "hall":
        return ["metal", "metal"];
      case "harbor":
        return ["plank", "plank"];
      case "city": {
        const h = 2 + ((x * 7 + z * 3) % 3);
        return [...Array(h - 1).fill("glass"), "roof"];
      }
      default:
        return ["brick", "brick"];
    }
  }

  private crop(x: number, h: number, z: number) {
    const stem = lamb("#7fbf3f");
    const top = lamb("#f2c94c");
    for (let i = 0; i < 4; i++) {
      const px = x + 0.25 + (i % 2) * 0.5,
        pz = z + 0.25 + Math.floor(i / 2) * 0.5;
      this.dyn.add(box(0.05, 0.4, 0.05, stem, px, h + 0.2, pz), box(0.1, 0.16, 0.1, top, px, h + 0.46, pz));
    }
  }

  /**
   * Build a level island. theme picks the blocks, night darkens the sky, swarm adds extra robots
   * (each with its own flag) that run at the same time, noFlag hides the flag (lab levels).
   */
  loadLevel(
    lv: ParsedLevel,
    look: Look,
    opts: {
      placed: Set<string>;
      mined: Set<string>;
      lostTaken: boolean;
      theme?: Theme;
      night?: boolean;
      swarm?: ParsedLevel[];
      noFlag?: boolean;
      keepAvatar?: boolean;
      /** island look: sky, fog, water, light and floating specks (sceneOf(island)); without it the level looks as before */
      scene?: Scene;
      /** Team Island: buttons and gates, a look for the second robot, and name tags */
      team?: { buttons: Cell[]; gates: Cell[]; botLook: Look; names: [string, string]; nanoLook?: Look };
    },
  ) {
    const keep = opts.keepAvatar && this.ready ? { pos: this.pos.clone(), yaw: this.yaw, cam: { ...this.cam } } : null;
    this.resetScene();
    this.level = lv;
    const theme = opts.theme ?? "meadow";
    this.applyTheme(theme, !!opts.night, opts.scene);
    if (opts.scene) this.addSpecks(opts.scene, lv.w, lv.d);
    const top: BT = theme === "mine" ? "stone" : theme === "hall" ? "tile" : theme === "maze" ? "tile2" : theme === "harbor" ? "sand" : theme === "city" ? "road" : "grass";
    const sub: BT = theme === "harbor" ? "sand" : theme === "mine" || theme === "city" || theme === "hall" || theme === "maze" ? "stone" : "dirt";
    const isIn = (cells: Array<{ x: number; z: number }>, x: number, z: number) => cells.some((c) => c.x === x && c.z === z);
    for (let z = -6; z < lv.d + 6; z++)
      for (let x = -6; x < lv.w + 6; x++) {
        const h = x >= 0 && z >= 0 && x < lv.w && z < lv.d ? lv.h[z][x] : 0;
        if (!h) {
          this.vox.set(x, -1, z, "sand");
          continue;
        }
        this.vox.set(x, -1, z, "stone");
        const t: BT = isIn(lv.line, x, z) ? "path" : isIn(lv.lava, x, z) ? "lava" : top;
        for (let y = 0; y < h; y++) this.vox.set(x, y, z, y === h - 1 ? t : y === h - 2 ? sub : "stone");
      }
    for (const t of lv.trees) this.tree(t.x, lv.h[t.z][t.x], t.z);
    for (const w of lv.walls) this.wallStack(theme, w.x, w.z).forEach((b, i) => this.vox.set(w.x, lv.h[w.z][w.x] + i, w.z, b));
    for (const r of lv.rocks) this.vox.set(r.x, lv.h[r.z][r.x], r.z, "rock");
    // World 2: number tiles and turn signs float a label over the tile; crystals spin on it
    for (const c of lv.nums) {
      const l = makeLabel(String(c.v), "#1d3557");
      l.scale.set(3.2, 0.8, 1);
      l.position.set(c.x + 0.5, lv.h[c.z][c.x] + 1.35, c.z + 0.5);
      this.dyn.add(l);
      this.vox.set(c.x, lv.h[c.z][c.x] - 1, c.z, "gold");
    }
    for (const c of lv.signs) {
      const l = makeLabel(c.v === "left" ? "◀ left" : "right ▶", "#e8590c");
      l.scale.set(3.4, 0.85, 1);
      l.position.set(c.x + 0.5, lv.h[c.z][c.x] + 1.3, c.z + 0.5);
      this.dyn.add(l);
      this.vox.set(c.x, lv.h[c.z][c.x] - 1, c.z, "plank");
    }
    for (const c of lv.crystals) {
      const m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.22),
        new THREE.MeshLambertMaterial({ color: "#7ff0ff", emissive: "#1cb5d6", emissiveIntensity: 0.6, transparent: true, opacity: 0.9 }),
      );
      const g = new THREE.Group();
      g.add(m);
      g.position.set(c.x + 0.5, lv.h[c.z][c.x] + 0.55, c.z + 0.5);
      this.dyn.add(g);
      this.spin.push(g);
    }
    lv.flowers.forEach((f, i) => this.flowers(f.x, lv.h[f.z][f.x], f.z, i));
    for (const c of lv.crops) this.crop(c.x, lv.h[c.z][c.x], c.z);
    for (const c of lv.coins) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 16), lamb("#ffd23f", "#c99a00"));
      m.rotation.x = Math.PI / 2;
      const g = new THREE.Group();
      g.add(m);
      g.position.set(c.x + 0.5, lv.h[c.z][c.x] + 0.5, c.z + 0.5);
      this.dyn.add(g);
      this.spin.push(g);
    }
    for (const o of lv.ore) if (!opts.mined.has(`${o.x},${o.z}`)) this.vox.set(o.x, lv.h[o.z][o.x], o.z, "ore");
    for (const b of lv.build) {
      const k = `${b.x},${b.z}`;
      if (opts.placed.has(k)) this.vox.set(b.x, 0, b.z, "plank");
      else this.addGhost(b.x, b.z, k);
    }
    const flagColors = ["#ff4d4d", "#3d8bff", "#2ec46b", "#ffb020"];
    const addFlag = (p: ParsedLevel, i: number) => {
      const flag = makeFlag(flagColors[i % 4]);
      flag.position.set(p.flag.x + 0.5, lv.h[p.flag.z][p.flag.x], p.flag.z + 0.5);
      this.dyn.add(flag);
      this.spin.push(flag);
    };
    if (!opts.noFlag) addFlag(lv, 0);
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
    this.extraStarts = opts.swarm ?? [];
    this.extra = this.extraStarts.map((p, i) => {
      const b = new NanoBot();
      b.setLook(look);
      b.setParts(this.partCount);
      b.root.traverse((o) => (o.castShadow = true));
      this.scene.add(b.root);
      addFlag(p, i + 1);
      return b;
    });
    if (opts.team) this.buildTeam(lv, opts.team);
    this.vox.rebuild();
    this.nano.root.visible = true;
    this.setLook(look);
    if (opts.team) for (const b of this.extra) b.setLook(opts.team.botLook);
    // Team Island in a room: Nano wears its driver's robot colours, the avatar keeps the player's look
    if (opts.team?.nanoLook) this.nano.setLook(opts.team.nanoLook);
    this.resetNano();
    // keep the player where they stand when the next test map has land there; otherwise back to its pad
    const kx = keep ? Math.floor(keep.pos.x) : -1,
      kz = keep ? Math.floor(keep.pos.z) : -1;
    if (keep && (lv.h[kz]?.[kx] ?? 0) > 0) {
      this.ready = true;
      this.pos.set(keep.pos.x, Math.max(keep.pos.y, lv.h[kz][kx]), keep.pos.z);
      const p = avatarStart(lv);
      this.spawn.set(p.x + 0.5, lv.h[p.z][p.x], p.z + 0.5);
      this.vel.set(0, 0, 0);
      this.yaw = keep.yaw;
      Object.assign(this.cam, keep.cam);
    } else if (keep) {
      const p = avatarStart(lv);
      this.placeAvatar(p.x + 0.5, lv.h[p.z][p.x], p.z + 0.5, keep.yaw);
      Object.assign(this.cam, keep.cam);
    } else {
      const p = avatarStart(lv);
      this.placeAvatar(p.x + 0.5, lv.h[p.z][p.x], p.z + 0.5, Math.PI);
      this.cam.yaw = 0.35;
      this.camBase = { pitch: 0.62, dist: Math.max(10, Math.min(15, Math.max(lv.w, lv.d) * 0.85)) };
      this.applyCamMode(true);
    }
    const cx = lv.w / 2,
      cz = lv.d / 2;
    // the child's park landmark (a Ferris wheel, a lighthouse, a rocket...) far away behind the island
    const far = Math.max(lv.w, lv.d) + 18;
    parkLandmark(this.kit(), this.park, cx - Math.sin(0.35) * far, cz - Math.cos(0.35) * far);
    this.sun.position.set(cx + 14, 30, cz + 10);
    this.sun.target.position.set(cx, 0, cz);
  }

  private buildTeam(lv: ParsedLevel, t: { buttons: Cell[]; gates: Cell[]; names: [string, string] }) {
    const buttons = t.buttons.map((c) => {
      const h = lv.h[c.z][c.x];
      this.dyn.add(box(0.8, 0.08, 0.8, lamb("#5b6676"), c.x + 0.5, h + 0.04, c.z + 0.5));
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 20), new THREE.MeshLambertMaterial({ color: "#ffb020", emissive: "#ff7a00", emissiveIntensity: 0.25 }));
      m.position.set(c.x + 0.5, h + 0.14, c.z + 0.5);
      this.dyn.add(m);
      return m;
    });
    const gates = t.gates.map((c) => {
      const h = lv.h[c.z][c.x];
      const g = new THREE.Group();
      const bar = lamb("#ffb020", "#c47a00");
      const post = lamb("#5b6676");
      g.add(box(0.12, 1.5, 0.12, post, 0.06, 0.75, 0.5), box(0.12, 1.5, 0.12, post, 0.94, 0.75, 0.5));
      for (const y of [0.35, 0.75, 1.15]) g.add(box(0.76, 0.16, 0.16, bar, 0.5, y, 0.5));
      // bars run across the way through: turn the gate when the path runs north-south
      const ns = (lv.h[c.z - 1]?.[c.x] ?? 0) > 0 || (lv.h[c.z + 1]?.[c.x] ?? 0) > 0;
      const ew = (lv.h[c.z]?.[c.x - 1] ?? 0) > 0 || (lv.h[c.z]?.[c.x + 1] ?? 0) > 0;
      if (ew && !ns) {
        g.rotation.y = Math.PI / 2;
        g.position.set(c.x, h, c.z + 1);
      } else g.position.set(c.x, h, c.z);
      g.userData.base = h;
      g.traverse((o) => (o.castShadow = true));
      // an orange pad under the gate, so it is easy to spot from any side
      this.dyn.add(box(0.92, 0.04, 0.92, lamb("#ffb020", "#7a4a00"), c.x + 0.5, h + 0.02, c.z + 0.5));
      this.dyn.add(g);
      return g;
    });
    this.team = { gates, buttons, open: false };
    // name tags so two players know which robot is theirs
    [this.nano, ...this.extra].forEach((b, i) => {
      const tag = makeLabel(t.names[i] ?? "", i === 0 ? "#e5383b" : "#2f6fe0");
      tag.scale.set(2.2, 0.55, 1);
      tag.position.set(0, 1.75, 0);
      b.root.add(tag);
      this.tags.push(tag);
    });
  }

  /** Team Island: lift (open) or drop (close) every gate, and light the buttons while open. */
  setGates(open: boolean, instant = false) {
    const t = this.team;
    if (!t || (t.open === open && !instant)) return;
    t.open = open;
    for (const b of t.buttons) {
      const m = b.material as THREE.MeshLambertMaterial;
      m.emissiveIntensity = open ? 0.9 : 0.25;
      b.scale.y = open ? 0.4 : 1;
    }
    if (!instant) sfx(open ? "gateOpen" : "gateClose");
    for (const g of t.gates) {
      const from = g.position.y;
      const to = g.userData.base + (open ? -1.45 : 0);
      if (instant) g.position.y = to;
      else void this.tween(0.25, (k) => (g.position.y = from + (to - from) * k));
    }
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
    sfx("mine");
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
    sfx("build");
    this.burst(new THREE.Vector3(x + 0.5, 1, z + 0.5), ["#c08a52", "#ffffff"], 10);
  }

  // ------------------------------------------------------------ Nano playback

  resetNano() {
    const lv = this.level;
    if (!lv) return;
    this.runToken++;
    this.tweens = [];
    if (this.dug.size) {
      for (const k of this.dug) {
        const [x, z] = k.split(",").map(Number);
        this.vox.set(x, lv.h[z][x], z, "rock");
      }
      this.dug.clear();
      this.vox.rebuild();
    }
    const place = (b: NanoBot, p: ParsedLevel) => {
      b.root.position.set(p.nano.x + 0.5, lv.h[p.nano.z][p.nano.x], p.nano.z + 0.5);
      b.root.rotation.set(0, YAW[p.nano.dir], 0);
      b.inner.rotation.set(0, 0, 0);
      b.inner.position.set(0, 0, 0);
    };
    place(this.nano, lv);
    this.extra.forEach((b, i) => place(b, this.extraStarts[i]));
    this.setCounter(lv.counterGoal !== null ? 0 : null);
    for (const g of this.gearMeshes) g.visible = true;
    if (this.team) this.setGates(false, true);
  }

  /** Show a number on Nano's counter screen (null removes the screen). */
  private setCounter(v: number | null) {
    const t = this.counterTag;
    if (t && t.userData.v === v) return;
    if (t) {
      t.parent?.remove(t);
      t.material.map?.dispose();
      t.material.dispose();
      this.counterTag = null;
    }
    if (v === null) return;
    const l = makeLabel(`🔢 ${v}`, "#12866c");
    l.scale.set(2.2, 0.55, 1);
    l.position.set(0, 1.75, 0);
    l.userData.v = v;
    this.nano.root.add(l);
    this.counterTag = l;
  }

  private tween(dur: number, fn: (k: number) => void) {
    return new Promise<void>((done) => this.tweens.push({ t: 0, dur, fn, done }));
  }

  /**
   * Replays simulator steps: one list per robot (the first is Nano, the rest are swarm robots, all
   * moving at the same time). Resolves false if interrupted by a reset.
   */
  async play(runs: SimStep[][], msPerStep: number, onStep?: (path: string) => void): Promise<boolean> {
    const token = ++this.runToken;
    this.follow = "nano";
    const d = msPerStep / 1000;
    const bots = [this.nano, ...this.extra];
    await Promise.all(runs.map((steps, i) => (bots[i] ? this.playOne(bots[i], i === 0, steps, token, d, i === 0 ? onStep : undefined) : null)));
    return token === this.runToken;
  }

  /**
   * Team Island: both robots move one step at a time, together. Each frame says whether the gates
   * are open during it. onStep gets the robot (0 / 1) and the block that made the step.
   */
  async playTeam(frames: Array<{ steps: Array<SimStep | null>; open: boolean }>, msPerStep: number, onStep?: (bot: number, path: string) => void): Promise<boolean> {
    const token = ++this.runToken;
    this.follow = "team";
    const d = msPerStep / 1000;
    const bots = [this.nano, ...this.extra];
    for (const f of frames) {
      if (token !== this.runToken) return false;
      if (this.team && f.open !== this.team.open) {
        this.setGates(f.open);
        await this.tween(0.12, () => {});
      }
      f.steps.forEach((st, i) => st && onStep?.(i, st.path));
      // one robot's sounds per step is enough; Bolt only sounds when Nano is quiet
      const voice = f.steps[0] && f.steps[0].event !== "wait" ? 0 : 1;
      await Promise.all(f.steps.map((st, i) => (st && bots[i] ? this.playStep(bots[i], i === voice, st, d, true) : null)));
    }
    return token === this.runToken;
  }

  private async playOne(bot: NanoBot, main: boolean, steps: SimStep[], token: number, d: number, onStep?: (path: string) => void) {
    for (const st of steps) {
      if (token !== this.runToken) return;
      onStep?.(st.path);
      await this.playStep(bot, main, st, d, false);
    }
  }

  private async playStep(bot: NanoBot, main: boolean, st: SimStep, d: number, team: boolean) {
    const n = bot.root;
    {
      if (main) nanoSound(st);
      const from = n.position.clone();
      const fromYaw = n.rotation.y;
      const s = st.state;
      const to = new THREE.Vector3(s.x + 0.5, s.y, s.z + 0.5);
      const ahead = new THREE.Vector3(Math.sin(fromYaw), 0, Math.cos(fromYaw));
      if (st.event === "wait") {
        await this.tween(d * 0.8, (k) => (bot.inner.position.y = 0.07 * Math.sin(k * Math.PI * 2)));
      } else if (st.event === "count") {
        // only levels with a counter goal show the screen (placed by resetNano)
        if (main && this.counterTag) this.setCounter(st.counter ?? 0);
        await this.tween(d * 0.6, (k) => (bot.inner.position.y = 0.12 * Math.sin(k * Math.PI)));
      } else if (st.event === "turn") {
        let dy = YAW[s.dir] - fromYaw;
        while (dy > Math.PI) dy -= Math.PI * 2;
        while (dy < -Math.PI) dy += Math.PI * 2;
        await this.tween(d * 0.7, (k) => (n.rotation.y = fromYaw + dy * k));
      } else if (st.event === "bump") {
        const dir = ahead.clone().multiplyScalar(0.3);
        await this.tween(d * 0.8, (k) => {
          const b = Math.sin(k * Math.PI);
          n.position.copy(from).addScaledVector(dir, b);
          bot.inner.rotation.z = Math.sin(k * 30) * 0.15 * b;
        });
        this.burst(from.clone().add(new THREE.Vector3(0, 0.8, 0)).addScaledVector(dir, 1.6), ["#ffd23f", "#ffffff"], 8);
      } else if (st.event === "dig") {
        await this.tween(d * 0.8, (k) => {
          const b = Math.sin(k * Math.PI);
          n.position.copy(from).addScaledVector(ahead, 0.18 * b);
          bot.inner.rotation.x = 0.25 * b;
        });
        const lv = this.level;
        if (st.rock && lv) {
          const [x, z] = st.rock.split(",").map(Number);
          this.vox.del(x, lv.h[z][x], z);
          this.vox.rebuild();
          this.dug.add(st.rock);
          this.burst(new THREE.Vector3(x + 0.5, lv.h[z][x] + 0.5, z + 0.5), ["#7d7368", "#a39686", "#ffd23f"], 16);
        } else this.burst(from.clone().add(new THREE.Vector3(0, 0.5, 0)).addScaledVector(ahead, 0.7), ["#ffffff"], 5, 2);
      } else if (st.event === "fall") {
        await this.tween(d, (k) => {
          n.position.lerpVectors(from, to, k);
          n.position.y = from.y + 0.4 * Math.sin(k * Math.PI) - k * (from.y - 0.1);
          bot.inner.rotation.x = k * 0.9;
        });
        this.burst(new THREE.Vector3(to.x, 0.7, to.z), ["#bfe9ff", "#ffffff", "#2f9fe0"], 16);
      } else {
        const arc = st.event === "jump" ? 0.9 : st.event === "drop" ? 0.25 : 0.06;
        await this.tween(d, (k) => {
          n.position.lerpVectors(from, to, k);
          n.position.y += arc * Math.sin(k * Math.PI);
        });
        if ((main || team) && st.event === "gear" && st.gear !== undefined) {
          const g = this.gearMeshes[st.gear];
          if (g) {
            sfx("gear");
            g.visible = false;
            this.burst(g.position.clone(), ["#c9d3dc", "#ffffff", "#ffd23f"], 12);
          }
        }
        if (st.event === "win") {
          if (main || team) sfx("flag");
          this.celebrate(to);
        }
        if (main && st.event === "print" && st.text !== undefined) this.speak(to, st.text);
      }
    }
  }

  /** World 2: what Nano printed pops up over its head for a moment */
  private speak(at: THREE.Vector3, text: string) {
    const t = text.length > 22 ? text.slice(0, 21) + "…" : text || " ";
    const l = makeLabel(t, "#ffffff", "#1d2a36");
    l.scale.set(4, 1, 1);
    l.position.set(at.x, at.y + 2.1, at.z);
    this.dyn.add(l);
    window.setTimeout(() => this.dyn.remove(l), 1600);
  }

  /** Predict levels: answer labels (A, B, C... or N, E, S, W) floating over tiles; [] removes them.
   *  x / z may lie outside the map (compass labels); they stay visible through trees. */
  setMarks(marks: Array<{ x: number; z: number; text: string; color: string; big?: boolean }>) {
    for (const c of this.dyn.children.filter((o) => o.userData.mark)) {
      this.dyn.remove(c);
      // each label owns a canvas texture: free it, or every re-shuffle leaks GPU memory
      const mat = (c as THREE.Sprite).material;
      mat.map?.dispose();
      mat.dispose();
    }
    const lv = this.level;
    for (const m of marks) {
      const inside = lv && m.x >= 0 && m.z >= 0 && m.x < lv.w && m.z < lv.d;
      const l = makeLabel(m.text, m.color);
      l.userData.mark = true;
      l.scale.set(m.big ? 6 : 4, m.big ? 1.5 : 1, 1);
      (l.material as THREE.SpriteMaterial).depthTest = false;
      l.renderOrder = 10;
      l.position.set(m.x + 0.5, (inside ? lv.h[Math.floor(m.z)][Math.floor(m.x)] : 1) + (m.big ? 1.9 : 1.5), m.z + 0.5);
      this.dyn.add(l);
    }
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

  /** How far the camera can sit along `dir` from `from` (up to `dist`) before a block gets in the way. */
  private camReach(from: THREE.Vector3, dir: THREE.Vector3, dist: number) {
    const step = 0.2,
      pad = 0.35;
    for (let s = 0.6; s <= dist + pad; s += step) {
      const x = from.x + dir.x * s,
        y = from.y + dir.y * s,
        z = from.z + dir.z * s;
      if (this.vox.solid(Math.floor(x), Math.floor(y), Math.floor(z))) return Math.max(0.6, s - pad);
    }
    return dist;
  }

  // ------------------------------------------------------------ physics

  private collides(px: number, py: number, pz: number) {
    for (let x = Math.floor(px - PW); x <= Math.floor(px + PW - 1e-6); x++)
      for (let y = Math.floor(py); y <= Math.floor(py + PH - 1e-6); y++)
        for (let z = Math.floor(pz - PW); z <= Math.floor(pz + PW - 1e-6); z++) if (this.vox.solid(x, y, z)) return true;
    return false;
  }

  /** Walking into a one-block step hops up onto it by itself (no Jump needed), like in block games. */
  private stepUp(nx: number, nz: number) {
    if (!this.onGround || this.paused) return;
    if (this.collides(nx, this.pos.y + 1.05, nz) || this.collides(this.pos.x, this.pos.y + 1.05, this.pos.z)) return;
    this.vel.y = Math.max(this.vel.y, 7.6);
    this.onGround = false;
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
    const pw = this.powers;
    const speed = 4.4 * pw.speed;
    this.vel.x = mx * speed;
    this.vel.z = mz * speed;
    // Dash power: a short burst forward
    const dashNow = (this.keys.has("shift") || this.input.dash) && !this.paused;
    this.dashCd = Math.max(0, this.dashCd - dt);
    if (dashNow && !this.dashHeld && pw.dash > 0 && this.dashCd <= 0) {
      this.dashT = 0.22;
      this.dashCd = 0.9;
      sfx("nanoJump");
      this.burst(this.pos.clone().add(new THREE.Vector3(0, 0.6, 0)), [pw.glow ?? "#ffd23f", "#ffffff"], 10, 3);
    }
    this.dashHeld = dashNow;
    if (this.dashT > 0) {
      this.dashT -= dt;
      this.vel.x = Math.sin(this.yaw) * pw.dash;
      this.vel.z = Math.cos(this.yaw) * pw.dash;
    }
    // Jumping: a press is remembered for a moment (so an early tap still jumps on landing), and a
    // jump still works just after walking off an edge. Double Jump power: once more in the air.
    const jumpNow = (this.keys.has(" ") || this.input.jump) && !this.paused;
    const tapped = this.jumpTap && !this.paused;
    this.jumpTap = false;
    const pressed = (jumpNow && !this.jumpHeld) || tapped;
    this.jumpHeld = jumpNow;
    if (this.onGround) {
      this.lastGround = this.elapsed;
      this.airJumps = 0;
    }
    this.jumpBuf = pressed ? 0.2 : Math.max(0, this.jumpBuf - dt);
    const grounded = this.lastGround >= 0 && this.elapsed - this.lastGround < 0.15 && this.vel.y <= 0.01;
    if (this.jumpBuf > 0 && grounded) {
      this.vel.y = pw.jump;
      this.onGround = false;
      this.lastGround = -1;
      this.jumpBuf = 0;
      sfx("jump");
    } else if (pressed && !grounded && pw.doubleJump && this.airJumps < 1) {
      this.airJumps++;
      this.vel.y = pw.jump * 0.92;
      this.jumpBuf = 0;
      sfx("jump");
      this.burst(this.pos.clone(), [pw.glow ?? "#bfe9ff", "#ffffff"], 10, 2.5);
    }
    const wasGround = this.onGround;
    const fallSpeed = -this.vel.y;
    this.vel.y = Math.max(-30, this.vel.y - 25 * dt);
    // Glider power: hold Jump while falling to float down
    if (pw.glide && jumpNow && !this.onGround && this.vel.y < -2.4) this.vel.y = -2.4;
    const steps = Math.max(1, Math.ceil((Math.max(Math.abs(this.vel.x), Math.abs(this.vel.y), Math.abs(this.vel.z)) * dt) / 0.3));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const nx = this.pos.x + this.vel.x * h;
      if (!this.collides(nx, this.pos.y, this.pos.z)) this.pos.x = nx;
      else this.stepUp(nx, this.pos.z);
      const nz = this.pos.z + this.vel.z * h;
      if (!this.collides(this.pos.x, this.pos.y, nz)) this.pos.z = nz;
      else this.stepUp(this.pos.x, nz);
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
    // park trampolines: landing on one throws you high
    if (this.onGround && this.bouncers.size && this.bouncers.has(`${Math.floor(this.pos.x)},${Math.floor(this.pos.z)}`)) {
      this.vel.y = 15;
      this.onGround = false;
      this.lastGround = -1;
      sfx("nanoJump");
      this.burst(this.pos.clone(), ["#ffd23f", "#ff5c8a", "#ffffff"], 8, 2.5);
    }
    if (!wasGround && this.onGround && fallSpeed > 9) sfx("land");
    if (moving && this.onGround) {
      this.stepAcc += speed * dt;
      if (this.stepAcc > 0.8) {
        this.stepAcc = 0;
        const under = this.vox.get(Math.floor(this.pos.x), Math.floor(this.pos.y - 0.5), Math.floor(this.pos.z));
        footstep((under && SURFACE[under]) || "stone");
      }
    }
    if (moving || this.vel.y > 0) this.follow = "avatar";
    if (moving) {
      const target = Math.atan2(mx, mz);
      let d = target - this.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * Math.min(1, dt * 30);
      // the camera eases round behind the avatar only while it runs (mostly) forward. It used to swing
      // on sideways input too, so holding the stick (or a key) to the right made the avatar run in a
      // circle instead of to the right: now the avatar always goes where the finger points on screen.
      if (!this.drag && this.follow === "avatar" && iy > 0.3 && Math.abs(ix) < 0.45 && this.camMode !== "top" && this.camMode !== "free") {
        let c = this.yaw + Math.PI - this.cam.yaw;
        while (c > Math.PI) c -= Math.PI * 2;
        while (c < -Math.PI) c += Math.PI * 2;
        this.cam.yaw += c * Math.min(1, dt * 1.2);
      }
      // Code Aura power: a glowing trail
      if (this.powers.glow && this.onGround) {
        this.trailAcc += dt;
        if (this.trailAcc > 0.09) {
          this.trailAcc = 0;
          this.burst(this.pos.clone().add(new THREE.Vector3(0, 0.15, 0)), [this.powers.glow], 1, 0.6);
        }
      }
    }
    this.avatar.animate(dt, moving ? speed : 0, !this.onGround);
    this.avatar.root.position.copy(this.pos);
    this.avatar.root.rotation.y = this.yaw;
    if (this.pos.y < 0.45) {
      this.burst(new THREE.Vector3(this.pos.x, 0.7, this.pos.z), ["#bfe9ff", "#ffffff"], 14);
      sfx("splash");
      this.ev.onSplash?.();
      if (this.sky && this.sky.state === "running" && this.sky.check) {
        const c = this.sky.pads[5];
        this.pos.set(c.x, c.top, c.z);
      } else {
        if (this.sky?.state === "running") this.skyFail();
        const pa = this.parkArea;
        // a splash in the park (the pool, the harbour) lands you back at the park gate, not the Plaza
        if (pa && this.pos.x >= pa.x0 && this.pos.x <= pa.x1 && this.pos.z >= pa.z0 && this.pos.z <= pa.z1) this.pos.copy(pa.spawn);
        else this.pos.copy(this.spawn);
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

  // ------------------------------------------------------------ add-ons (Build Lab booth and crates)

  /** Runs at the end of every loadHub (a park change rebuilds the Plaza too): add-ons put their things back. */
  onHubBuilt: (() => void) | null = null;

  /** A small toolkit for Plaza features built outside the engine (see build/plaza3d.ts). */
  addonKit() {
    return {
      add: (o: THREE.Object3D) => this.dyn.add(o),
      remove: (o: THREE.Object3D) => this.dyn.remove(o),
      block: (x: number, y: number, z: number, t: string) => this.vox.set(x, y, z, t as BT),
      blockAt: (x: number, y: number, z: number): string | undefined => this.vox.get(x, y, z),
      rebuild: () => this.vox.rebuild(),
      station: (id: string, x: number, y: number, z: number, r: number) => this.stations.push({ id, p: new THREE.Vector3(x, y, z), r }),
      label: (text: string, bg: string) => makeLabel(text, bg),
      anim: (f: (t: number, dt: number) => void) => this.anims.push(f),
      player: (): THREE.Vector3 => this.pos,
      burst: (p: THREE.Vector3, cols: string[]) => this.burst(p, cols, 24, 4),
    };
  }

  // ------------------------------------------------------------ play together (Plaza)

  /** Where the player stands, for sending to the other children in the room. */
  pose(): { x: number; y: number; z: number; yaw: number } | null {
    if (!this.ready) return null;
    return { x: Math.round(this.pos.x * 100) / 100, y: Math.round(this.pos.y * 100) / 100, z: Math.round(this.pos.z * 100) / 100, yaw: Math.round(this.yaw * 100) / 100 };
  }

  /** The other children in the room: added, moved (smoothly) and removed by id. */
  setPeers(list: Array<{ id: string; name: string; look: Look; x: number; y: number; z: number; yaw: number }>) {
    const keep = new Set(list.map((p) => p.id));
    for (const [id, p] of this.peers)
      if (!keep.has(id)) {
        this.scene.remove(p.av.root);
        p.av.dispose();
        this.peers.delete(id);
      }
    for (const q of list) {
      let p = this.peers.get(q.id);
      if (!p) {
        const av = new Blocky();
        av.setLook(q.look);
        av.root.traverse((o) => (o.castShadow = true));
        const tag = makeLabel(q.name, "#1d2a36");
        tag.scale.set(2.4, 0.6, 1);
        tag.position.set(0, 2.25, 0);
        av.root.add(tag);
        av.root.position.set(q.x, q.y, q.z);
        this.scene.add(av.root);
        p = { av, look: JSON.stringify(q.look), tag, to: new THREE.Vector3(q.x, q.y, q.z), yaw: q.yaw, last: new THREE.Vector3(q.x, q.y, q.z), bubble: null };
        this.peers.set(q.id, p);
      }
      // they changed clothes in their Avatar Studio
      const look = JSON.stringify(q.look);
      if (look !== p.look) {
        p.look = look;
        p.av.setLook(q.look);
      }
      p.to.set(q.x, q.y, q.z);
      p.yaw = q.yaw;
    }
  }

  /** A ready-made phrase or sticker pops up over someone's head (null id = the player). */
  peerSay(id: string | null, text: string) {
    const host = id === null ? this.avatar.root : this.peers.get(id)?.av.root;
    if (!host) return;
    const old = id === null ? (host.userData.bubble as THREE.Sprite | undefined) : this.peers.get(id)?.bubble;
    if (old) host.remove(old);
    const short = [...text].length > 26 ? [...text].slice(0, 25).join("") + "…" : text;
    const b = makeLabel(short, "#ffffff", "#1d2a36");
    b.scale.set(3.4, 0.85, 1);
    b.position.set(0, 2.95, 0);
    host.add(b);
    if (id === null) host.userData.bubble = b;
    else this.peers.get(id)!.bubble = b;
    window.setTimeout(() => host.remove(b), 3000);
  }

  private peerTick(dt: number) {
    for (const p of this.peers.values()) {
      const r = p.av.root;
      p.last.copy(r.position);
      r.position.lerp(p.to, Math.min(1, dt * 8));
      let dy = p.yaw - r.rotation.y;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      r.rotation.y += dy * Math.min(1, dt * 10);
      const speed = Math.hypot(r.position.x - p.last.x, r.position.z - p.last.z) / Math.max(dt, 0.001);
      p.av.animate(dt, speed, p.to.y - r.position.y > 0.3);
    }
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = this.last ? Math.min((now - this.last) / 1000, 0.05) : 0.016;
    if (this.last && !this.frozen && !document.hidden) this.tuneQuality(now - this.last);
    this.last = now;
    if (this.frozen) return;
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
    for (const b of [this.nano, ...this.extra]) for (const rt of b.rotors) rt.rotation.y += dt * 18;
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
    for (const a of this.anims) a(t, dt);
    this.speckTick(dt, t);
    if (this.camGoal) {
      const g = this.camGoal,
        k = Math.min(1, dt * 4);
      this.cam.pitch += (g.pitch - this.cam.pitch) * k;
      this.cam.dist += (g.dist - this.cam.dist) * k;
      if (Math.abs(g.pitch - this.cam.pitch) < 0.005 && Math.abs(g.dist - this.cam.dist) < 0.02) this.camGoal = null;
    }
    // camera
    const both = this.follow === "team" && this.extra[0] ? this.nano.root.position.clone().lerp(this.extra[0].root.position, 0.5) : null;
    const focus = both ?? (this.follow !== "avatar" && this.nano.root.visible ? this.nano.root.position : this.pos);
    const target = focus.clone().add(new THREE.Vector3(0, this.follow === "avatar" ? 1.3 : 0.6, 0));
    this.peerTick(dt);
    const { yaw, pitch, dist } = this.cam;
    this.camT.lerp(target, Math.min(1, dt * 7));
    const arm = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    // keep the camera out of walls: pull it in front of the first block between the player and the camera
    const reach = this.camReach(this.camT, arm, dist);
    const want = this.camT.clone().addScaledVector(arm, reach);
    this.camera.position.lerp(want, Math.min(1, reach < dist - 0.01 ? 1 : dt * 10));
    this.camera.lookAt(this.camT);
    this.renderer.render(this.scene, this.camera);
  };
}

/** Nano's sound for one replayed step (the main robot only, so a swarm doesn't become a din). */
function nanoSound(st: SimStep) {
  switch (st.event) {
    case "move":
      return sfx("nanoStep");
    case "turn":
      return sfx("nanoTurn");
    case "bump":
      return sfx("nanoBump");
    case "dig":
      return sfx(st.rock ? "rock" : "nanoDig");
    case "jump":
      return sfx("nanoJump");
    case "drop":
      return sfx("nanoDrop");
    case "fall":
      return sfx("nanoFall");
    case "gear":
      return sfx("nanoStep");
    case "count":
      return sfx("tap");
    case "print":
      sfx("print");
      return nanoSay(st.text ?? "");
  }
}
