// Botopia wardrobe in 3D: every Style Studio item, built from boxes in the avatar's blocky style.
// Relative imports only: the verify script builds avatars in Node (no WebGL is needed for that).
//
// Coordinates (avatar body): the torso spans y 0.72..1.34 (front at z = 0.16), legs hang from
// y 0.72 (leg space: 0 down to -0.72), arms from y 1.3 (arm space: 0 down to -0.6, hand at -0.53).
// The head spans x ±0.23, y 0..0.44, z ±0.22 in head space; the face is at z = 0.22.

import * as THREE from "three";
import type {
  Back,
  Band,
  Bottom,
  Clip,
  Ears,
  EyeStyle,
  Face,
  Fabric,
  Glasses,
  HairFx,
  HairStyle,
  Hat,
  Held,
  Look,
  Neck,
  Pet,
  ShoeStyle,
  Sticker,
  Top,
  Wrist,
} from "../../lib/botopia/looks.ts";

// ---------------------------------------------------------------- shared shapes and paints

// Every avatar shares its box shapes and fixed-colour materials, so changing a look only makes meshes
// (nothing to leak). Disposing them (when an engine closes) is safe: three.js uploads them again.
const geos = new Map<string, THREE.BoxGeometry>();
const paints = new Map<string, THREE.MeshLambertMaterial>();

/** A shared fixed-colour material (glow = emissive colour). */
export function paint(c: string, glow?: string, opacity = 1): THREE.MeshLambertMaterial {
  const k = `${c}|${glow ?? ""}|${opacity}`;
  let m = paints.get(k);
  if (!m) {
    m = new THREE.MeshLambertMaterial({ color: c, ...(glow ? { emissive: glow, emissiveIntensity: 0.9 } : {}), ...(opacity < 1 ? { transparent: true, opacity } : {}) });
    paints.set(k, m);
  }
  return m;
}

/** Adds one box to a body part. Parts are marked so the next look can take them off again. */
export function part(to: THREE.Object3D, w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const k = `${w.toFixed(4)},${h.toFixed(4)},${d.toFixed(4)}`;
  let g = geos.get(k);
  if (!g) {
    g = new THREE.BoxGeometry(w, h, d);
    geos.set(k, g);
  }
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.userData.part = true;
  to.add(m);
  return m;
}

/** A hinge for parts that move on their own (wings, cape, balloon, tails, pets). */
export function pivot(to: THREE.Object3D, x: number, y: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.userData.part = true;
  to.add(g);
  return g;
}

/**
 * Pixel art from boxes: rows top to bottom, "." is empty, each other letter a paint from `mats`.
 * Runs of one letter become one box. plane "x" faces front/back; plane "z" faces sideways.
 */
export function pix(
  to: THREE.Object3D,
  rows: readonly string[],
  cell: number,
  mats: Record<string, THREE.Material>,
  x: number,
  y: number,
  z: number,
  opt: { d?: number; plane?: "x" | "z"; flip?: boolean } = {},
) {
  const d = opt.d ?? 0.02;
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  rows.forEach((row, r) => {
    let c = 0;
    while (c < row.length) {
      const ch = row[c];
      if (ch === "." || ch === " " || !mats[ch]) {
        c++;
        continue;
      }
      let e = c;
      while (e + 1 < row.length && row[e + 1] === ch) e++;
      const n = e - c + 1;
      const cx = ((c + e) / 2 - (w - 1) / 2) * cell * (opt.flip ? -1 : 1);
      const cy = ((h - 1) / 2 - r) * cell;
      if (opt.plane === "z") part(to, d, cell, n * cell, mats[ch], x, y + cy, z + cx);
      else part(to, n * cell, cell, d, mats[ch], x + cx, y + cy, z);
      c = e + 1;
    }
  });
}

/** Fixed pseudo-random points in 0..1 (the same on every tablet, so a look draws the same). */
function scatter(n: number, seed: number): Array<[number, number]> {
  let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: n }, () => [r(), r()]);
}

/** Shared paints for details. */
export const C = {
  dark: "#1d2a36",
  mouth: "#b5523b",
  inner: "#5a2320",
  tongue: "#ff7a8a",
  white: "#ffffff",
  cloth: "#f2f4f7",
  metal: "#aab6c4",
  steel: "#4a5563",
  gold: "#ffc928",
  pink: "#ff5ca8",
  blush: "#ff9aa8",
  yellow: "#ffd23f",
  green: "#3fae4a",
  brown: "#7a4e2d",
};
const RAINBOW = ["#e5383b", "#ff8a1f", "#ffd23f", "#3fae4a", "#29a8e8", "#8e4fe0"];

/** What the style builders work on: the body parts, the look's colours and the parts that move. */
export interface Kit {
  l: Required<Look>;
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  legs: THREE.Group[];
  arms: THREE.Group[];
  armR: THREE.Group;
  armL: THREE.Group;
  skin: THREE.Material;
  shirt: THREE.Material;
  shirt2: THREE.Material;
  pants: THREE.Material;
  pants2: THREE.Material;
  hair: THREE.Material;
  hairHi: THREE.Material;
  hair2: THREE.Material;
  shoes: THREE.Material;
  acc: THREE.Material;
  acc2: THREE.Material;
  iris: THREE.Material;
  /** glows in Nano's eye colour (robot armor's chest light) */
  glow: THREE.Material;
  /** dress skirts: the top colour, or the second colour for a colour fade */
  lower: THREE.Material;
  /** a hat covers the top of the head: tall hair stays underneath */
  covered: boolean;
  /** a helmet or hood covers all the hair */
  hideHair: boolean;
  /** hair boxes (hair effects decorate them) */
  hairBits: THREE.Mesh[];
  /** the top of the hair and its half width at the temples (for headbands and clips) */
  hairTop: number;
  hairW: number;
  fx: Fx;
}

export interface Fx {
  wings: THREE.Object3D[];
  cape: THREE.Object3D | null;
  flames: THREE.Object3D[];
  balloon: THREE.Object3D | null;
  /** ponytails, braids and tails that swing */
  swing: THREE.Object3D[];
  pet: THREE.Object3D | null;
  petFly: boolean;
  petParts: THREE.Object3D[];
}
export const noFx = (): Fx => ({ wings: [], cape: null, flames: [], balloon: null, swing: [], pet: null, petFly: false, petParts: [] });

// ---------------------------------------------------------------- little pictures

const ICONS: Record<string, readonly string[]> = {
  star: ["...y...", "..yyy..", "yyyyyyy", ".yyyyy.", "..yyy..", ".yy.yy.", "y.....y"],
  heart: [".rr.rr.", "rwrrrrr", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."],
  rocket: ["...r...", "..rwr..", "..wbw..", "..www..", ".rwwwr.", ".r.o.r.", "...o..."],
  robot: ["...d...", ".ggggg.", ".gcgcg.", ".ggggg.", ".gdddg.", "ggggggg", ".g...g."],
  rainbow: ["..rrr..", ".rooor.", "royyyor", "roy.yor", "roy.yor"],
  dino: ["....ggg", "....gdg", "g...gg.", "gg.ggg.", ".ggggg.", "..gggg.", "..g..g."],
  cat: ["o.....o", "oo...oo", "ooooooo", "odooodo", "ooopooo", ".ooooo."],
  ball: ["..www..", ".wdwdw.", "wwdddww", "wdwwwdw", "wwdddww", ".wdwdw.", "..www.."],
  bolt: ["....yy.", "...yy..", "..yy...", ".yyyyy.", "...yy..", "..yy...", ".y....."],
  tiny_star: [".y.", "yyy", ".y."],
  tiny_heart: ["r.r", "rrr", ".r."],
};
const ICON_PAINTS = () => ({
  y: paint(C.yellow),
  r: paint("#ff4f7b"),
  w: paint(C.white),
  b: paint("#29a8e8"),
  o: paint("#ff8a1f"),
  d: paint(C.dark),
  g: paint("#8a96a3"),
  c: paint("#26e6ff", "#26e6ff"),
  p: paint(C.blush),
});

// ---------------------------------------------------------------- tops

const sleeves = (k: Kit, mat: THREE.Material, long: boolean, cuff?: THREE.Material) => {
  for (const a of k.arms) {
    if (long) {
      part(a, 0.2, 0.5, 0.24, mat, 0, -0.22, 0);
      part(a, 0.2, 0.14, 0.24, k.skin, 0, -0.53, 0);
      if (cuff) part(a, 0.21, 0.05, 0.25, cuff, 0, -0.45, 0);
    } else {
      part(a, 0.22, 0.22, 0.26, mat, 0, -0.08, 0);
      part(a, 0.2, 0.42, 0.24, k.skin, 0, -0.39, 0);
    }
  }
};
const bareArms = (k: Kit) => {
  for (const a of k.arms) part(a, 0.2, 0.6, 0.24, k.skin, 0, -0.27, 0);
};
const puffSleeves = (k: Kit, mat: THREE.Material) => {
  for (const a of k.arms) {
    part(a, 0.26, 0.2, 0.3, mat, 0, -0.06, 0);
    part(a, 0.2, 0.44, 0.24, k.skin, 0, -0.38, 0);
  }
};
const torso = (k: Kit, mat: THREE.Material) => part(k.body, 0.58, 0.62, 0.32, mat, 0, 1.03, 0);
// the front of the torso is at z = 0.16: thin details sit at z = 0.17
export const FRONT = 0.17;
const icon = (k: Kit, name: string, cell = 0.045, y = 1.06) => pix(k.body, ICONS[name], cell, ICON_PAINTS(), 0, y, FRONT + 0.012);
const tee = (k: Kit) => {
  torso(k, k.shirt);
  sleeves(k, k.shirt, false);
  part(k.body, 0.2, 0.04, 0.02, k.shirt2, 0, 1.31, FRONT);
};
/** A flared skirt hanging from the waist (dresses). */
const skirtFlare = (k: Kit, mat: THREE.Material, hem: THREE.Material, long = false) => {
  part(k.body, 0.62, 0.14, 0.36, mat, 0, 0.7, 0);
  part(k.body, 0.7, 0.16, 0.42, mat, 0, 0.57, 0);
  if (long) part(k.body, 0.76, 0.16, 0.46, mat, 0, 0.43, 0);
  part(k.body, long ? 0.8 : 0.74, 0.05, long ? 0.5 : 0.46, hem, 0, long ? 0.34 : 0.48, 0);
};

const TOPS: Record<Top, (k: Kit) => void> = {
  tee,
  hoodie: (k) => {
    torso(k, k.shirt);
    sleeves(k, k.shirt, true);
    part(k.body, 0.5, 0.22, 0.16, k.shirt2, 0, 1.4, -0.2);
    part(k.body, 0.36, 0.14, 0.02, k.shirt2, 0, 0.86, FRONT);
    for (const x of [-0.07, 0.07]) part(k.body, 0.03, 0.14, 0.02, paint(C.white), x, 1.2, FRONT);
  },
  overalls: (k) => {
    torso(k, k.shirt);
    sleeves(k, k.shirt, false);
    part(k.body, 0.59, 0.16, 0.33, k.pants, 0, 0.8, 0);
    part(k.body, 0.4, 0.3, 0.02, k.pants, 0, 0.93, FRONT);
    for (const x of [-0.16, 0.16]) {
      part(k.body, 0.07, 0.26, 0.02, k.pants, x, 1.2, FRONT);
      part(k.body, 0.07, 0.5, 0.02, k.pants, x, 1.08, -FRONT);
      part(k.body, 0.05, 0.05, 0.02, paint(C.gold), x, 1.07, FRONT + 0.015);
    }
  },
  jacket: (k) => {
    torso(k, k.shirt);
    sleeves(k, k.shirt, true);
    part(k.body, 0.16, 0.6, 0.02, paint(C.cloth), 0, 1.03, FRONT);
    for (const s of [-1, 1]) {
      part(k.body, 0.14, 0.1, 0.06, k.shirt2, s * 0.13, 1.32, 0.15);
      part(k.body, 0.12, 0.03, 0.02, k.shirt2, s * 0.19, 0.9, FRONT);
    }
    for (const a of k.arms) part(a, 0.21, 0.05, 0.25, k.shirt2, 0, -0.45, 0);
  },
  jersey: (k) => {
    torso(k, k.shirt);
    sleeves(k, k.shirt, false);
    const w = paint(C.white);
    for (const a of k.arms) part(a, 0.23, 0.04, 0.27, w, 0, -0.17, 0);
    part(k.body, 0.18, 0.04, 0.02, w, 0, 1.31, FRONT);
    // a big number 1
    part(k.body, 0.06, 0.26, 0.02, w, 0.02, 1.03, FRONT);
    part(k.body, 0.06, 0.05, 0.02, w, -0.04, 1.13, FRONT);
    part(k.body, 0.16, 0.04, 0.02, w, 0.02, 0.9, FRONT);
    for (const s of [-1, 1]) part(k.body, 0.02, 0.6, 0.33, w, s * 0.29, 1.03, 0);
  },
  labcoat: (k) => {
    const coat = paint("#f4f6f8");
    torso(k, coat);
    sleeves(k, coat, true);
    part(k.body, 0.14, 0.42, 0.02, k.shirt, 0, 1.12, FRONT);
    for (const s of [-1, 1]) part(k.body, 0.08, 0.16, 0.02, paint("#dfe5ec"), s * 0.1, 1.22, FRONT + 0.01);
    part(k.body, 0.6, 0.32, 0.34, coat, 0, 0.58, 0);
    part(k.body, 0.12, 0.1, 0.02, paint("#dfe5ec"), 0.17, 1.1, FRONT);
    part(k.body, 0.03, 0.1, 0.02, paint("#3d6fe0"), 0.2, 1.16, FRONT + 0.015);
  },
  // Dream Jobs City: a long white doctor's coat with a stethoscope round the neck
  doctorcoat: (k) => {
    const coat = paint("#fbfcfd");
    torso(k, coat);
    sleeves(k, coat, true);
    part(k.body, 0.16, 0.42, 0.02, k.shirt, 0, 1.12, FRONT);
    part(k.body, 0.62, 0.34, 0.34, coat, 0, 0.56, 0);
    const tube = paint("#3a3f4a");
    for (const s of [-1, 1]) part(k.body, 0.03, 0.3, 0.02, tube, s * 0.1, 1.17, FRONT + 0.012);
    part(k.body, 0.09, 0.09, 0.03, paint("#c9d2dc"), 0.1, 1.0, FRONT + 0.02);
    part(k.body, 0.12, 0.1, 0.02, paint("#e3e9ef"), -0.17, 1.1, FRONT);
    part(k.body, 0.06, 0.06, 0.02, paint("#e5383b"), -0.17, 1.12, FRONT + 0.012);
  },
  armor: (k) => {
    const metal = paint(C.metal);
    const steel = paint(C.steel);
    torso(k, k.shirt);
    sleeves(k, k.shirt, true);
    part(k.body, 0.64, 0.36, 0.36, metal, 0, 1.14, 0);
    part(k.body, 0.14, 0.14, 0.03, k.glow, 0, 1.14, 0.19);
    for (const y of [0.9, 0.82]) part(k.body, 0.5, 0.05, 0.34, metal, 0, y, 0);
    part(k.body, 0.6, 0.06, 0.34, steel, 0, 0.75, 0);
    for (const a of k.arms) {
      part(a, 0.28, 0.14, 0.32, metal, 0, 0.02, 0);
      part(a, 0.24, 0.16, 0.28, metal, 0, -0.38, 0);
    }
  },
  teestar: (k) => (tee(k), icon(k, "star")),
  teeheart: (k) => (tee(k), icon(k, "heart")),
  teerocket: (k) => (tee(k), icon(k, "rocket")),
  teerobot: (k) => (tee(k), icon(k, "robot")),
  teerainbow: (k) => (tee(k), icon(k, "rainbow", 0.05)),
  teedino: (k) => (tee(k), icon(k, "dino")),
  teecat: (k) => (tee(k), icon(k, "cat")),
  teeball: (k) => (tee(k), icon(k, "ball")),
  teebolt: (k) => (tee(k), icon(k, "bolt")),
  teestripe: (k) => {
    tee(k);
    const w = paint(C.white);
    for (const y of [0.82, 0.97, 1.12]) part(k.body, 0.585, 0.06, 0.325, w, 0, y, 0);
    for (const a of k.arms) part(a, 0.225, 0.05, 0.265, w, 0, -0.1, 0);
  },
  polo: (k) => {
    tee(k);
    for (const s of [-1, 1]) part(k.body, 0.12, 0.05, 0.08, k.shirt2, s * 0.08, 1.33, 0.14);
    part(k.body, 0.05, 0.16, 0.02, k.shirt2, 0, 1.24, FRONT);
    for (const y of [1.27, 1.21]) part(k.body, 0.025, 0.025, 0.02, paint(C.white), 0, y, FRONT + 0.012);
  },
  sweater: (k) => {
    torso(k, k.shirt);
    sleeves(k, k.shirt, true, k.shirt2);
    part(k.body, 0.6, 0.07, 0.34, k.shirt2, 0, 0.75, 0);
    part(k.body, 0.3, 0.05, 0.3, k.shirt2, 0, 1.335, 0);
    pix(k.body, ["w.w.w.w.w", ".w.w.w.w."], 0.06, { w: paint(C.white) }, 0, 1.12, FRONT + 0.005);
  },
  cardigan: (k) => {
    torso(k, paint(C.white));
    sleeves(k, k.shirt, true, k.shirt2);
    for (const s of [-1, 1]) {
      part(k.body, 0.2, 0.62, 0.34, k.shirt, s * 0.195, 1.03, 0);
      part(k.body, 0.03, 0.6, 0.02, k.shirt2, s * 0.09, 1.03, FRONT + 0.005);
    }
    part(k.body, 0.58, 0.62, 0.04, k.shirt, 0, 1.03, -0.16);
    for (const y of [1.2, 1.05, 0.9]) part(k.body, 0.03, 0.03, 0.02, paint(C.gold), -0.12, y, FRONT + 0.012);
  },
  puffer: (k) => {
    part(k.body, 0.64, 0.66, 0.38, k.shirt, 0, 1.03, 0);
    for (const y of [0.84, 0.98, 1.12, 1.26]) part(k.body, 0.65, 0.025, 0.385, k.shirt2, 0, y, 0);
    for (const a of k.arms) {
      part(a, 0.26, 0.52, 0.3, k.shirt, 0, -0.22, 0);
      part(a, 0.27, 0.025, 0.31, k.shirt2, 0, -0.2, 0);
      part(a, 0.2, 0.12, 0.24, k.skin, 0, -0.54, 0);
    }
    part(k.body, 0.42, 0.1, 0.36, k.shirt2, 0, 1.38, 0);
    part(k.body, 0.03, 0.6, 0.02, paint(C.cloth), 0, 1.03, 0.195);
  },
  raincoat: (k) => {
    torso(k, k.shirt);
    sleeves(k, k.shirt, true);
    part(k.body, 0.62, 0.22, 0.36, k.shirt, 0, 0.62, 0);
    part(k.body, 0.48, 0.24, 0.14, k.shirt2, 0, 1.42, -0.22);
    for (const y of [1.2, 1.02, 0.84]) part(k.body, 0.1, 0.03, 0.02, paint(C.dark), 0, y, 0.19);
  },
  vest: (k) => {
    torso(k, k.shirt);
    bareArms(k);
    const w = paint(C.white);
    for (const s of [-1, 1]) part(k.body, 0.04, 0.6, 0.33, w, s * 0.29, 1.03, 0);
    part(k.body, 0.24, 0.04, 0.02, w, 0, 1.3, FRONT);
    pix(k.body, ["ww.ww", "..w.w", "ww.ww", "w...w", "ww.ww"], 0.04, { w }, 0, 1.04, FRONT + 0.005);
  },
  gi: (k) => {
    const white = paint("#f7f7fb");
    const fold = paint("#d6dbe2");
    torso(k, white);
    for (const a of k.arms) {
      part(a, 0.24, 0.44, 0.28, white, 0, -0.18, 0);
      part(a, 0.2, 0.2, 0.24, k.skin, 0, -0.5, 0);
    }
    for (let i = 0; i < 5; i++) part(k.body, 0.05, 0.06, 0.02, fold, -0.1 + i * 0.05, 1.3 - i * 0.07, FRONT);
    part(k.body, 0.6, 0.07, 0.34, k.shirt, 0, 0.82, 0);
    for (const x of [-0.08, 0.06]) part(k.body, 0.06, 0.2, 0.03, k.shirt, x, 0.7, FRONT + 0.02);
  },
  apron: (k) => {
    tee(k);
    const w = paint("#fdf6e3");
    part(k.body, 0.4, 0.56, 0.02, w, 0, 0.98, FRONT + 0.005);
    part(k.body, 0.04, 0.2, 0.02, w, -0.13, 1.33, FRONT);
    part(k.body, 0.04, 0.2, 0.02, w, 0.13, 1.33, FRONT);
    for (const [x, y, c] of [[-0.1, 1.1, "#e5383b"], [0.08, 0.96, "#29a8e8"], [-0.03, 0.82, C.yellow], [0.12, 1.16, "#3fae4a"]] as const)
      part(k.body, 0.07, 0.06, 0.02, paint(c), x, y, FRONT + 0.015);
  },
  scrubs: (k) => {
    tee(k);
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) part(k.body, 0.04, 0.04, 0.02, k.shirt2, s * (0.1 - i * 0.035), 1.31 - i * 0.04, FRONT);
    part(k.body, 0.12, 0.12, 0.02, k.shirt2, -0.15, 1.1, FRONT);
    part(k.body, 0.02, 0.1, 0.02, paint("#3d6fe0"), -0.13, 1.17, FRONT + 0.012);
  },
  dress: (k) => {
    part(k.body, 0.56, 0.5, 0.31, k.shirt, 0, 1.08, 0);
    bareArms(k);
    for (const s of [-1, 1]) part(k.body, 0.06, 0.1, 0.32, k.shirt, s * 0.16, 1.36, 0);
    part(k.body, 0.58, 0.04, 0.33, k.shirt2, 0, 0.84, 0);
    skirtFlare(k, k.lower, k.shirt2);
  },
  partydress: (k) => {
    part(k.body, 0.56, 0.48, 0.31, k.shirt, 0, 1.09, 0);
    puffSleeves(k, k.shirt);
    part(k.body, 0.6, 0.06, 0.34, k.acc, 0, 0.84, 0);
    part(k.body, 0.12, 0.1, 0.06, k.acc, -0.2, 0.84, 0.17);
    pix(k.body, ["w.w", ".w.", "w.w"], 0.035, { w: paint(C.white, "#ffffff") }, 0, 1.15, FRONT + 0.005);
    part(k.body, 0.62, 0.12, 0.38, k.lower, 0, 0.74, 0);
    part(k.body, 0.7, 0.12, 0.44, k.shirt2, 0, 0.64, 0);
    part(k.body, 0.8, 0.12, 0.5, k.lower, 0, 0.53, 0);
    part(k.body, 0.82, 0.04, 0.52, paint(C.white), 0, 0.46, 0);
  },
  tutu: (k) => {
    part(k.body, 0.56, 0.52, 0.31, k.shirt, 0, 1.06, 0);
    bareArms(k);
    for (const s of [-1, 1]) part(k.body, 0.05, 0.1, 0.32, k.shirt, s * 0.15, 1.36, 0);
    part(k.body, 0.86, 0.06, 0.6, k.lower, 0, 0.76, 0);
    part(k.body, 0.94, 0.06, 0.66, paint(C.white, undefined, 0.8), 0, 0.71, 0);
    part(k.body, 0.82, 0.06, 0.58, k.lower, 0, 0.66, 0);
    pix(k.body, ["y.y.y"], 0.05, { y: paint(C.gold, "#b88a00") }, 0, 0.82, FRONT + 0.005);
  },
  gown: (k) => {
    part(k.body, 0.54, 0.46, 0.31, k.shirt, 0, 1.1, 0);
    puffSleeves(k, k.shirt);
    part(k.body, 0.58, 0.06, 0.34, k.acc, 0, 0.86, 0);
    pix(k.body, [".w.", "wcw", ".w."], 0.04, { w: paint(C.white, "#ffffff"), c: k.acc }, 0, 1.18, FRONT + 0.005);
    part(k.body, 0.66, 0.14, 0.4, k.lower, 0, 0.76, 0);
    part(k.body, 0.78, 0.18, 0.5, k.lower, 0, 0.6, 0);
    part(k.body, 0.9, 0.2, 0.6, k.lower, 0, 0.42, 0);
    part(k.body, 1.0, 0.2, 0.68, k.lower, 0, 0.22, 0);
    part(k.body, 1.02, 0.06, 0.7, k.shirt2, 0, 0.1, 0);
    for (const [u, v] of scatter(8, 7)) part(k.body, 0.03, 0.03, 0.02, paint(C.white, "#ffffff"), (u - 0.5) * 0.7, 0.3 + v * 0.4, 0.27 + v * 0.04);
  },
  pinafore: (k) => {
    torso(k, paint(C.white));
    sleeves(k, paint(C.white), false);
    part(k.body, 0.42, 0.34, 0.02, k.shirt, 0, 0.94, FRONT + 0.004);
    part(k.body, 0.42, 0.34, 0.02, k.shirt, 0, 0.94, -FRONT - 0.004);
    for (const s of [-1, 1]) part(k.body, 0.06, 0.28, 0.33, k.shirt, s * 0.15, 1.2, 0);
    part(k.body, 0.07, 0.07, 0.02, k.acc, 0, 1.08, FRONT + 0.016);
    skirtFlare(k, k.lower, k.shirt2);
  },
  suit: (k) => {
    torso(k, k.shirt);
    sleeves(k, k.shirt, true, paint(C.white));
    part(k.body, 0.16, 0.34, 0.02, paint(C.white), 0, 1.17, FRONT);
    part(k.body, 0.05, 0.28, 0.02, k.acc, 0, 1.15, FRONT + 0.01);
    for (const s of [-1, 1]) part(k.body, 0.06, 0.3, 0.02, k.shirt2, s * 0.11, 1.18, FRONT + 0.006);
    for (const y of [0.98, 0.88]) part(k.body, 0.03, 0.03, 0.02, paint(C.dark), 0, y, FRONT + 0.006);
    part(k.body, 0.6, 0.18, 0.34, k.shirt, 0, 0.68, 0);
  },
  school: (k) => {
    const w = paint("#f7f7fb");
    torso(k, w);
    sleeves(k, w, false);
    for (const s of [-1, 1]) part(k.body, 0.12, 0.05, 0.08, w, s * 0.08, 1.33, 0.14);
    part(k.body, 0.06, 0.06, 0.03, k.shirt, 0, 1.28, FRONT + 0.01);
    part(k.body, 0.05, 0.3, 0.02, k.shirt, 0, 1.1, FRONT + 0.006);
    part(k.body, 0.1, 0.1, 0.02, k.shirt2, -0.16, 1.14, FRONT);
    part(k.body, 0.04, 0.04, 0.02, paint(C.gold), -0.16, 1.15, FRONT + 0.01);
  },
  spacesuit: (k) => {
    const w = paint("#eef2f6");
    torso(k, w);
    for (const a of k.arms) {
      part(a, 0.22, 0.6, 0.26, w, 0, -0.27, 0);
      part(a, 0.23, 0.06, 0.27, k.shirt, 0, -0.42, 0);
    }
    part(k.body, 0.26, 0.18, 0.02, paint("#5b6676"), 0, 1.1, FRONT);
    for (const [x, c] of [[-0.07, "#e5383b"], [0, "#3fae4a"], [0.07, "#29a8e8"]] as const) part(k.body, 0.04, 0.04, 0.02, paint(c, c), x, 1.1, FRONT + 0.012);
    part(k.body, 0.6, 0.06, 0.34, k.shirt, 0, 0.84, 0);
    for (const s of [-1, 1]) part(k.body, 0.12, 0.06, 0.34, k.shirt, s * 0.24, 1.32, 0);
    part(k.body, 0.08, 0.05, 0.02, k.shirt, 0.16, 1.24, FRONT);
  },
  hero: (k) => {
    torso(k, k.shirt);
    for (const a of k.arms) {
      part(a, 0.2, 0.46, 0.24, k.shirt, 0, -0.2, 0);
      part(a, 0.22, 0.16, 0.26, k.acc, 0, -0.51, 0);
    }
    pix(k.body, ICONS.star, 0.04, { y: k.acc }, 0, 1.1, FRONT + 0.006);
    part(k.body, 0.6, 0.06, 0.34, paint(C.gold), 0, 0.82, 0);
  },
  thai: (k) => {
    // a fitted silk top with a gold border and a sash over one shoulder (inspired by Thai dress)
    const gold = paint("#e0b040", "#7a5a00");
    torso(k, k.shirt);
    sleeves(k, k.shirt, false);
    part(k.body, 0.3, 0.04, 0.33, gold, 0, 1.33, 0);
    part(k.body, 0.59, 0.04, 0.33, gold, 0, 0.75, 0);
    const sash = part(k.body, 0.16, 0.78, 0.34, k.acc, 0.02, 1.04, 0);
    sash.rotation.z = 0.62;
    const edge = part(k.body, 0.03, 0.78, 0.345, gold, 0.09, 1.08, 0);
    edge.rotation.z = 0.62;
    pix(k.body, ["y.y", ".y.", "y.y"], 0.035, { y: gold }, -0.15, 0.98, FRONT + 0.005);
  },
};

/** Tops drawn in their own fixed colours: the cloth pattern would hide what they are. */
const NO_FABRIC: ReadonlySet<string> = new Set<Top>(["labcoat", "doctorcoat", "armor", "spacesuit", "gi", "school", "cardigan", "pinafore"]);

/** The cloth of the top: pattern, shine or a colour fade, on the front and back of the body. */
const FABRIC: Record<Fabric, (k: Kit) => void> = {
  plain: () => {},
  stripes: (k) => {
    for (const y of [0.8, 0.94, 1.08, 1.22]) part(k.body, 0.59, 0.05, 0.33, k.shirt2, 0, y, 0);
  },
  dots: (k) => {
    for (const z of [FRONT + 0.004, -FRONT - 0.004]) pix(k.body, ["w.w.w", ".....", ".w.w.", ".....", "w.w.w"], 0.06, { w: paint(C.white) }, 0, 1.0, z);
  },
  hearts: (k) => {
    for (const [x, y] of [[-0.16, 1.2], [0.15, 0.92], [-0.12, 0.86], [0.16, 1.22]]) pix(k.body, ICONS.tiny_heart, 0.025, { r: paint(C.white) }, x, y, FRONT + 0.004);
    for (const [x, y] of [[0, 1.1], [-0.15, 0.88], [0.15, 0.95]]) pix(k.body, ICONS.tiny_heart, 0.025, { r: paint(C.white) }, x, y, -FRONT - 0.004);
  },
  stars: (k) => {
    for (const [x, y] of [[-0.16, 1.2], [0.15, 0.92], [-0.12, 0.86], [0.16, 1.22]]) pix(k.body, ICONS.tiny_star, 0.025, { y: paint(C.yellow) }, x, y, FRONT + 0.004);
    for (const [x, y] of [[0, 1.1], [-0.15, 0.88], [0.15, 0.95]]) pix(k.body, ICONS.tiny_star, 0.025, { y: paint(C.yellow) }, x, y, -FRONT - 0.004);
  },
  checks: (k) => {
    for (const z of [FRONT + 0.003, -FRONT - 0.003]) pix(k.body, ["s.s.s.s", ".s.s.s.", "s.s.s.s", ".s.s.s.", "s.s.s.s", ".s.s.s.", "s.s.s.s"], 0.08, { s: k.shirt2 }, 0, 1.03, z);
  },
  shiny: (k) => {
    const shine = paint(C.white, undefined, 0.45);
    for (const [x, y, h] of [[-0.14, 1.12, 0.3], [-0.06, 1.0, 0.18]] as const) {
      const m = part(k.body, 0.04, h, 0.02, shine, x, y, FRONT + 0.006);
      m.rotation.z = -0.4;
    }
  },
  glitter: (k) => {
    const g = [paint(C.white, "#ffffff"), paint("#ffe680", "#ffd23f"), paint("#ffc2e6", "#ff8ad8")];
    scatter(26, 3).forEach(([u, v], i) => part(k.body, 0.025, 0.025, 0.02, g[i % 3], (u - 0.5) * 0.5, 0.78 + v * 0.52, i % 2 ? FRONT + 0.006 : -FRONT - 0.006));
  },
  ombre: (k) => {
    part(k.body, 0.586, 0.18, 0.326, k.acc2, 0, 0.82, 0);
    part(k.body, 0.586, 0.1, 0.326, k.acc, 0, 0.96, 0);
  },
};

// ---------------------------------------------------------------- bottoms

const BOTTOMS: Record<Bottom, (k: Kit) => void> = {
  pants: (k) => {
    for (const g of k.legs) part(g, 0.26, 0.6, 0.28, k.pants, 0, -0.3, 0);
  },
  shorts: (k) => {
    for (const g of k.legs) {
      part(g, 0.27, 0.26, 0.29, k.pants, 0, -0.13, 0);
      part(g, 0.24, 0.34, 0.26, k.skin, 0, -0.43, 0);
    }
  },
  skirt: (k) => {
    for (const g of k.legs) part(g, 0.24, 0.6, 0.26, k.skin, 0, -0.3, 0);
    part(k.body, 0.64, 0.22, 0.38, k.pants, 0, 0.68, 0);
    part(k.body, 0.72, 0.08, 0.44, k.pants, 0, 0.55, 0);
  },
  jeans: (k) => {
    for (const g of k.legs) {
      part(g, 0.26, 0.54, 0.28, k.pants, 0, -0.27, 0);
      part(g, 0.28, 0.07, 0.3, k.pants2, 0, -0.56, 0);
      part(g, 0.015, 0.5, 0.015, paint("#e0b040"), 0.06, -0.27, 0.142);
    }
    part(k.body, 0.6, 0.05, 0.34, paint("#5a3a22"), 0, 0.74, 0);
    part(k.body, 0.06, 0.05, 0.02, paint(C.gold), 0, 0.74, FRONT + 0.004);
  },
  leggings: (k) => {
    for (const g of k.legs) part(g, 0.24, 0.6, 0.26, k.pants, 0, -0.3, 0);
  },
  tutu: (k) => {
    for (const g of k.legs) part(g, 0.24, 0.6, 0.26, k.skin, 0, -0.3, 0);
    part(k.body, 0.84, 0.06, 0.6, k.pants, 0, 0.72, 0);
    part(k.body, 0.92, 0.06, 0.66, paint(C.white, undefined, 0.8), 0, 0.67, 0);
    part(k.body, 0.8, 0.06, 0.56, k.pants, 0, 0.62, 0);
  },
  pleated: (k) => {
    for (const g of k.legs) part(g, 0.24, 0.6, 0.26, k.skin, 0, -0.3, 0);
    part(k.body, 0.64, 0.24, 0.38, k.pants, 0, 0.66, 0);
    for (let i = 0; i < 5; i++) part(k.body, 0.03, 0.22, 0.02, k.pants2, -0.24 + i * 0.12, 0.65, 0.195);
    for (let i = 0; i < 5; i++) part(k.body, 0.03, 0.22, 0.02, k.pants2, -0.24 + i * 0.12, 0.65, -0.195);
  },
  longskirt: (k) => {
    for (const g of k.legs) part(g, 0.24, 0.6, 0.26, k.skin, 0, -0.3, 0);
    part(k.body, 0.62, 0.2, 0.36, k.pants, 0, 0.66, 0);
    part(k.body, 0.68, 0.2, 0.42, k.pants, 0, 0.46, 0);
    part(k.body, 0.74, 0.16, 0.46, k.pants, 0, 0.28, 0);
    part(k.body, 0.75, 0.04, 0.47, k.pants2, 0, 0.21, 0);
  },
  cargo: (k) => {
    for (const g of k.legs) {
      part(g, 0.28, 0.36, 0.3, k.pants, 0, -0.18, 0);
      part(g, 0.24, 0.24, 0.26, k.skin, 0, -0.48, 0);
    }
    for (const [g, s] of [[k.legs[0], -1], [k.legs[1], 1]] as const) part(g, 0.03, 0.12, 0.14, k.pants2, s * 0.15, -0.22, 0);
  },
  sweats: (k) => {
    for (const [g, s] of [[k.legs[0], -1], [k.legs[1], 1]] as const) {
      part(g, 0.26, 0.56, 0.28, k.pants, 0, -0.28, 0);
      part(g, 0.24, 0.06, 0.26, k.pants2, 0, -0.58, 0);
      part(g, 0.02, 0.54, 0.06, paint(C.white), s * 0.135, -0.28, 0);
    }
  },
  sportshorts: (k) => {
    for (const [g, s] of [[k.legs[0], -1], [k.legs[1], 1]] as const) {
      part(g, 0.28, 0.2, 0.3, k.pants, 0, -0.1, 0);
      part(g, 0.02, 0.18, 0.06, paint(C.white), s * 0.145, -0.1, 0);
      part(g, 0.24, 0.4, 0.26, k.skin, 0, -0.4, 0);
    }
  },
  wrap: (k) => {
    // an ankle-long wrap skirt with a woven hem band (inspired by the Thai pha sin)
    const gold = paint("#e0b040", "#7a5a00");
    for (const g of k.legs) part(g, 0.24, 0.6, 0.26, k.skin, 0, -0.3, 0);
    part(k.body, 0.62, 0.66, 0.36, k.pants, 0, 0.45, 0);
    part(k.body, 0.63, 0.04, 0.37, gold, 0, 0.76, 0);
    part(k.body, 0.63, 0.1, 0.37, k.acc, 0, 0.17, 0);
    pix(k.body, ["y.y.y.y.y"], 0.06, { y: gold }, 0, 0.17, 0.19);
    part(k.body, 0.03, 0.62, 0.02, k.pants2, 0.12, 0.46, 0.19);
  },
  fisher: (k) => {
    for (const g of k.legs) {
      part(g, 0.3, 0.52, 0.32, k.pants, 0, -0.26, 0);
      part(g, 0.24, 0.06, 0.26, k.pants2, 0, -0.55, 0);
    }
    part(k.body, 0.62, 0.08, 0.36, k.pants, 0, 0.74, 0);
    part(k.body, 0.2, 0.12, 0.03, k.pants2, 0.05, 0.7, FRONT + 0.02);
  },
};

// ---------------------------------------------------------------- shoes

const sole = (g: THREE.Object3D, c = "#e9edf2", h = 0.04) => part(g, 0.28, h, 0.33, paint(c), 0, -0.72 + h / 2, 0.02);

const SHOES: Record<ShoeStyle, (k: Kit) => void> = {
  trainers: (k) => {
    for (const g of k.legs) {
      part(g, 0.27, 0.12, 0.32, k.shoes, 0, -0.66, 0.02);
      part(g, 0.28, 0.04, 0.33, paint("#e9edf2"), 0, -0.7, 0.02);
    }
  },
  boots: (k) => {
    for (const g of k.legs) {
      part(g, 0.28, 0.14, 0.33, k.shoes, 0, -0.65, 0.025);
      part(g, 0.28, 0.24, 0.3, k.shoes, 0, -0.48, 0);
      part(g, 0.29, 0.04, 0.31, paint("#5a3a22"), 0, -0.38, 0);
      sole(g, "#3a2a1e");
    }
  },
  sandals: (k) => {
    for (const g of k.legs) {
      part(g, 0.24, 0.08, 0.3, k.skin, 0, -0.66, 0.03);
      sole(g, "#c99a63", 0.035);
      part(g, 0.25, 0.03, 0.06, k.shoes, 0, -0.655, 0.1);
      part(g, 0.25, 0.03, 0.06, k.shoes, 0, -0.64, -0.06);
    }
  },
  hightops: (k) => {
    for (const g of k.legs) {
      part(g, 0.27, 0.12, 0.32, k.shoes, 0, -0.66, 0.02);
      part(g, 0.28, 0.14, 0.29, k.shoes, 0, -0.55, 0);
      part(g, 0.28, 0.05, 0.08, paint(C.white), 0, -0.68, 0.16);
      for (const y of [-0.6, -0.55, -0.5]) part(g, 0.08, 0.015, 0.02, paint(C.white), 0, y, 0.15);
      sole(g);
    }
  },
  rainboots: (k) => {
    const shine = paint(C.white, undefined, 0.5);
    for (const g of k.legs) {
      part(g, 0.28, 0.13, 0.33, k.shoes, 0, -0.65, 0.025);
      part(g, 0.29, 0.38, 0.3, k.shoes, 0, -0.42, 0);
      part(g, 0.3, 0.04, 0.31, paint(C.white), 0, -0.23, 0);
      part(g, 0.03, 0.22, 0.02, shine, -0.07, -0.42, 0.152);
      sole(g, "#3a3f4a");
    }
  },
  flats: (k) => {
    for (const g of k.legs) {
      part(g, 0.26, 0.07, 0.31, k.shoes, 0, -0.68, 0.02);
      part(g, 0.1, 0.05, 0.03, k.acc, 0, -0.66, 0.17);
      sole(g, "#c9ced6", 0.02);
    }
  },
  skates: (k) => {
    for (const g of k.legs) {
      part(g, 0.27, 0.14, 0.32, k.shoes, 0, -0.62, 0.02);
      part(g, 0.28, 0.12, 0.29, paint(C.white), 0, -0.5, 0);
      part(g, 0.26, 0.04, 0.34, paint("#5b6676"), 0, -0.705, 0.02);
      for (const z of [-0.1, 0.12]) part(g, 0.22, 0.08, 0.08, paint(C.pink), 0, -0.74, z);
      part(g, 0.08, 0.06, 0.05, paint("#e5383b"), 0, -0.7, 0.2);
    }
  },
  slippers: (k) => {
    const fluff = paint("#fbfbff");
    for (const g of k.legs) {
      part(g, 0.3, 0.14, 0.36, fluff, 0, -0.65, 0.03);
      for (const x of [-0.07, 0.07]) {
        part(g, 0.05, 0.14, 0.04, fluff, x, -0.52, 0.12);
        part(g, 0.03, 0.1, 0.045, paint(C.blush), x, -0.52, 0.125);
      }
      for (const x of [-0.05, 0.05]) part(g, 0.03, 0.03, 0.02, paint(C.dark), x, -0.62, 0.215);
      part(g, 0.04, 0.03, 0.02, paint(C.blush), 0, -0.66, 0.215);
    }
  },
  lightup: (k) => {
    for (const g of k.legs) {
      part(g, 0.27, 0.12, 0.32, k.shoes, 0, -0.66, 0.02);
      RAINBOW.slice(0, 4).forEach((c, i) => part(g, 0.285, 0.04, 0.085, paint(c, c), 0, -0.7, -0.11 + i * 0.087));
    }
  },
  studs: (k) => {
    for (const g of k.legs) {
      part(g, 0.27, 0.12, 0.32, k.shoes, 0, -0.65, 0.02);
      for (const z of [-0.08, 0.04, 0.14]) for (const x of [-0.07, 0.07]) part(g, 0.03, 0.04, 0.03, paint(C.white), x, -0.735, z);
      part(g, 0.28, 0.03, 0.33, paint("#3a3f4a"), 0, -0.705, 0.02);
      part(g, 0.02, 0.06, 0.2, paint(C.white), 0.14, -0.65, 0.02);
    }
  },
};

// ---------------------------------------------------------------- hair

/** One box of hair (hair effects decorate these). */
const H = (k: Kit, w: number, h: number, d: number, x: number, y: number, z: number, to: THREE.Object3D = k.head) => {
  const m = part(to, w, h, d, k.hair, x, y, z);
  k.hairBits.push(m);
  return m;
};
const tie = (k: Kit, to: THREE.Object3D, w: number, x: number, y: number, z: number) => part(to, w, 0.045, w, k.acc, x, y, z);
const capHair = (k: Kit, fringe = true) => {
  H(k, 0.48, 0.1, 0.48, 0, 0.47, 0);
  H(k, 0.48, 0.3, 0.08, 0, 0.3, -0.22);
  for (const s of [-1, 1]) H(k, 0.04, 0.22, 0.3, s * 0.24, 0.32, -0.06);
  if (fringe) H(k, 0.48, 0.06, 0.04, 0, 0.4, 0.22);
};
const buzzHair = (k: Kit) => {
  H(k, 0.47, 0.05, 0.46, 0, 0.45, 0);
  H(k, 0.47, 0.2, 0.03, 0, 0.34, -0.225);
  for (const s of [-1, 1]) H(k, 0.03, 0.12, 0.3, s * 0.235, 0.38, -0.05);
};
/** A part in the middle of the hair (a thin skin line on top). */
const centrePart = (k: Kit) => part(k.head, 0.025, 0.012, 0.3, k.skin, 0, 0.525, 0.06);
/** Long hair down the back (y from the top of the back panel down to `bottom`). */
const backFall = (k: Kit, bottom: number, w = 0.48) => H(k, w, 0.5 - bottom, 0.1, 0, (0.5 + bottom) / 2, -0.22);
/** A braid hanging from a hinge: little crossing boxes, a tie and a tuft. */
const braid = (k: Kit, to: THREE.Object3D, n: number, w = 0.12) => {
  for (let i = 0; i < n; i++) {
    const y = -0.06 - i * 0.1;
    H(k, w, 0.1, w * 0.85, i % 2 ? 0.012 : -0.012, y, 0, to);
    H(k, w * 0.7, 0.04, w * 0.95, 0, y - 0.05, 0, to);
  }
  const end = -0.06 - n * 0.1;
  tie(k, to, w * 0.9, 0, end + 0.02, 0);
  H(k, w * 0.7, 0.08, w * 0.6, 0, end - 0.04, 0, to);
};
/** A hanging tail (ponytail, pigtail) from a hinge that swings when walking. */
const tail = (k: Kit, x: number, y: number, z: number, len: number, w = 0.14, lean = 0) => {
  const p = pivot(k.head, x, y, z);
  tie(k, p, w + 0.02, 0, 0, 0);
  H(k, w, 0.1, w, 0, 0.05, 0, p);
  const n = Math.max(2, Math.round(len / 0.12));
  for (let i = 0; i < n; i++) {
    const f = i / n;
    H(k, w * (1 - f * 0.4), 0.13, w * (1 - f * 0.4), lean * (i + 1) * 0.03, -0.08 - i * 0.12, -f * 0.02, p);
  }
  k.fx.swing.push(p);
  return p;
};
const bunAt = (k: Kit, x: number, y: number, z: number, s = 0.2) => {
  H(k, s, s * 0.9, s, x, y, z);
  H(k, s * 0.8, s * 0.2, s * 0.8, x, y + s * 0.5, z);
};

const HAIR: Record<HairStyle, (k: Kit) => void> = {
  short: (k) => capHair(k),
  buzz: (k) => {
    buzzHair(k);
    k.hairTop = 0.475;
  },
  spiky: (k) => {
    capHair(k);
    if (k.covered) return;
    for (const [x, z, h] of [[-0.15, -0.1, 0.16], [0, 0.05, 0.2], [0.15, -0.1, 0.14], [-0.08, 0.15, 0.12], [0.1, 0.13, 0.15], [0, -0.16, 0.13]])
      H(k, 0.12, h, 0.12, x, 0.52 + h / 2, z);
  },
  long: (k) => {
    capHair(k);
    H(k, 0.48, 0.66, 0.1, 0, 0.17, -0.22);
    for (const s of [-1, 1]) H(k, 0.05, 0.5, 0.34, s * 0.25, 0.2, -0.04);
  },
  bun: (k) => {
    capHair(k);
    // under a hat the bun sits low at the back
    const [y, z] = k.covered ? [0.3, -0.3] : [0.62, -0.08];
    H(k, 0.22, 0.2, 0.22, 0, y, z);
    if (!k.covered) part(k.head, 0.24, 0.04, 0.24, k.acc, 0, 0.54, z);
  },
  curly: (k) => {
    H(k, 0.5, 0.12, 0.5, 0, 0.48, 0);
    H(k, 0.5, 0.36, 0.1, 0, 0.27, -0.22);
    for (const x of [-0.16, 0, 0.16]) H(k, 0.14, 0.14, 0.14, x, 0.43, 0.2);
    for (const s of [-1, 1]) for (const z of [-0.12, 0.08]) H(k, 0.14, 0.14, 0.14, s * 0.23, 0.38, z);
    if (!k.covered) for (const [x, z] of [[-0.12, -0.08], [0.12, 0.05], [0, -0.18], [0.02, 0.12]]) H(k, 0.15, 0.13, 0.15, x, 0.58, z);
    k.hairTop = k.covered ? 0.54 : 0.64;
    k.hairW = 0.3;
  },
  mohawk: (k) => {
    buzzHair(k);
    if (k.covered) return;
    H(k, 0.1, 0.18, 0.5, 0, 0.56, -0.01);
    H(k, 0.1, 0.1, 0.08, 0, 0.62, 0.22);
  },
  bob: (k) => {
    capHair(k);
    H(k, 0.5, 0.42, 0.1, 0, 0.22, -0.22);
    for (const s of [-1, 1]) {
      H(k, 0.06, 0.38, 0.36, s * 0.255, 0.22, -0.02);
      H(k, 0.07, 0.06, 0.38, s * 0.26, 0.05, -0.02);
    }
    k.hairW = 0.29;
  },
  pixie: (k) => {
    capHair(k, false);
    H(k, 0.3, 0.08, 0.05, -0.08, 0.41, 0.225);
    H(k, 0.12, 0.1, 0.05, -0.18, 0.35, 0.225);
    H(k, 0.1, 0.06, 0.1, 0.16, 0.53, 0.1);
  },
  sidepart: (k) => {
    capHair(k, false);
    H(k, 0.5, 0.06, 0.5, 0.02, 0.53, 0);
    part(k.head, 0.025, 0.012, 0.3, k.skin, -0.1, 0.565, 0.06);
    H(k, 0.36, 0.09, 0.06, 0.05, 0.43, 0.215);
    H(k, 0.14, 0.06, 0.06, 0.19, 0.38, 0.215);
    k.hairTop = 0.56;
  },
  bangs: (k) => {
    capHair(k, false);
    H(k, 0.5, 0.11, 0.05, 0, 0.375, 0.225);
    backFall(k, -0.18);
    for (const s of [-1, 1]) H(k, 0.06, 0.6, 0.36, s * 0.255, 0.16, -0.02);
    k.hairW = 0.29;
  },
  shoulder: (k) => {
    capHair(k);
    backFall(k, -0.02);
    for (const s of [-1, 1]) {
      H(k, 0.05, 0.42, 0.32, s * 0.25, 0.2, -0.04);
      H(k, 0.08, 0.06, 0.3, s * 0.29, -0.02, -0.06);
    }
  },
  messy: (k) => {
    capHair(k);
    if (!k.covered) for (const [x, y, z] of [[-0.14, 0.55, 0.08], [0.12, 0.56, -0.04], [0.02, 0.57, 0.16], [-0.04, 0.55, -0.16]]) H(k, 0.1, 0.08, 0.1, x, y, z);
    for (const [x, y] of [[-0.13, 0.36], [0.06, 0.35], [0.18, 0.37]]) H(k, 0.08, 0.08, 0.05, x, y, 0.225);
    for (const s of [-1, 1]) H(k, 0.06, 0.08, 0.08, s * 0.27, 0.22, -0.12);
  },
  bowl: (k) => {
    H(k, 0.52, 0.12, 0.52, 0, 0.48, 0);
    for (const s of [-1, 1]) H(k, 0.06, 0.2, 0.5, s * 0.255, 0.36, 0);
    H(k, 0.52, 0.26, 0.06, 0, 0.33, -0.24);
    H(k, 0.52, 0.1, 0.06, 0, 0.38, 0.235);
    k.hairTop = 0.54;
    k.hairW = 0.29;
  },
  quiff: (k) => {
    buzzHair(k);
    if (k.covered) return;
    H(k, 0.38, 0.12, 0.3, 0, 0.52, 0.06);
    H(k, 0.34, 0.1, 0.16, 0, 0.6, 0.16);
    H(k, 0.28, 0.06, 0.08, 0, 0.66, 0.22);
    k.hairTop = 0.6;
  },
  flicks: (k) => {
    capHair(k);
    H(k, 0.5, 0.36, 0.1, 0, 0.25, -0.22);
    for (const s of [-1, 1]) {
      H(k, 0.06, 0.32, 0.34, s * 0.255, 0.25, -0.02);
      H(k, 0.1, 0.06, 0.14, s * 0.3, 0.08, 0.02);
      H(k, 0.12, 0.06, 0.12, s * 0.27, 0.08, -0.2);
    }
  },
  pony: (k) => {
    capHair(k);
    tail(k, 0, 0.36, -0.3, 0.5);
  },
  highpony: (k) => {
    capHair(k);
    if (k.covered) tail(k, 0, 0.36, -0.3, 0.5);
    else {
      const p = tail(k, 0, 0.58, -0.16, 0.6, 0.14);
      p.rotation.x = -0.35;
    }
  },
  sidepony: (k) => {
    capHair(k);
    H(k, 0.12, 0.12, 0.16, 0.26, 0.34, -0.08);
    tail(k, 0.3, 0.32, -0.04, 0.48, 0.13);
  },
  pigtails: (k) => {
    capHair(k);
    centrePart(k);
    for (const s of [-1, 1]) {
      const p = tail(k, s * 0.3, 0.32, -0.08, 0.36, 0.12);
      p.rotation.z = s * 0.35;
    }
  },
  braid: (k) => {
    capHair(k);
    const p = pivot(k.head, 0, 0.3, -0.28);
    braid(k, p, 7);
    k.fx.swing.push(p);
  },
  twinbraids: (k) => {
    capHair(k, false);
    centrePart(k);
    H(k, 0.22, 0.06, 0.04, -0.12, 0.4, 0.22);
    H(k, 0.22, 0.06, 0.04, 0.12, 0.4, 0.22);
    for (const s of [-1, 1]) {
      H(k, 0.08, 0.2, 0.18, s * 0.27, 0.22, 0.0);
      const p = pivot(k.head, s * 0.28, 0.12, 0.04);
      braid(k, p, 5, 0.1);
      k.fx.swing.push(p);
    }
  },
  braidcrown: (k) => {
    capHair(k);
    if (k.covered) return;
    for (let i = 0; i < 5; i++) H(k, 0.1, 0.07, 0.05, -0.2 + i * 0.1, 0.5 + (i % 2) * 0.012, 0.21);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) H(k, 0.05, 0.07, 0.1, s * 0.25, 0.5 + (i % 2) * 0.012, 0.15 - i * 0.12);
    for (let i = 0; i < 5; i++) H(k, 0.1, 0.07, 0.05, -0.2 + i * 0.1, 0.5 + (i % 2) * 0.012, -0.25);
    k.hairTop = 0.54;
    k.hairW = 0.28;
  },
  braidbun: (k) => {
    capHair(k);
    const [y, z] = k.covered ? [0.28, -0.3] : [0.5, -0.24];
    H(k, 0.22, 0.2, 0.18, 0, y, z);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      H(k, 0.08, 0.06, 0.06, Math.cos(a) * 0.12, y + Math.sin(a) * 0.11, z - 0.07);
    }
    part(k.head, 0.03, 0.12, 0.03, k.acc, 0.08, y + 0.08, z - 0.1);
  },
  spacebuns: (k) => {
    capHair(k);
    centrePart(k);
    for (const s of [-1, 1]) {
      if (k.covered) bunAt(k, s * 0.28, 0.28, -0.08, 0.15);
      else {
        bunAt(k, s * 0.16, 0.6, -0.02, 0.17);
        tie(k, k.head, 0.18, s * 0.16, 0.52, -0.02);
      }
    }
  },
  afropuffs: (k) => {
    capHair(k, false);
    centrePart(k);
    H(k, 0.48, 0.05, 0.04, 0, 0.42, 0.22);
    for (const s of [-1, 1]) {
      const [x, y] = k.covered ? [s * 0.3, 0.26] : [s * 0.3, 0.52];
      H(k, 0.26, 0.24, 0.26, x, y, -0.04);
      for (const [dx, dy, dz] of [[0.06, 0.12, 0], [0.12, 0, 0.04], [0, -0.1, 0.08], [0.02, 0.04, -0.13]]) H(k, 0.12, 0.12, 0.12, x + s * dx, y + dy, -0.04 + dz);
      tie(k, k.head, 0.12, s * 0.19, y - 0.06, -0.04);
    }
    k.hairW = 0.3;
  },
  afro: (k) => {
    if (k.covered) {
      H(k, 0.6, 0.24, 0.52, 0, 0.32, -0.06);
      H(k, 0.5, 0.06, 0.04, 0, 0.4, 0.23);
      k.hairW = 0.32;
      return;
    }
    H(k, 0.66, 0.42, 0.58, 0, 0.5, -0.05);
    H(k, 0.56, 0.12, 0.5, 0, 0.75, -0.05);
    for (const s of [-1, 1]) {
      H(k, 0.12, 0.3, 0.46, s * 0.36, 0.48, -0.05);
      H(k, 0.08, 0.24, 0.3, s * 0.27, 0.24, -0.08);
    }
    H(k, 0.56, 0.32, 0.1, 0, 0.42, -0.36);
    H(k, 0.5, 0.06, 0.04, 0, 0.4, 0.23);
    k.hairTop = 0.82;
    k.hairW = 0.4;
  },
  curlylong: (k) => {
    capHair(k);
    for (const x of [-0.16, 0, 0.16]) H(k, 0.13, 0.13, 0.13, x, 0.43, 0.2);
    for (let r = 0; r < 5; r++)
      for (const x of [-0.18, -0.06, 0.06, 0.18]) H(k, 0.14, 0.14, 0.12, x + (r % 2 ? 0.03 : -0.03), 0.3 - r * 0.13, -0.25);
    for (const s of [-1, 1]) for (let r = 0; r < 4; r++) H(k, 0.12, 0.14, 0.14, s * (0.27 + (r % 2) * 0.02), 0.3 - r * 0.13, -0.06);
    k.hairW = 0.31;
  },
  wavy: (k) => {
    capHair(k);
    for (let r = 0; r < 6; r++) H(k, 0.48 + (r % 2) * 0.04, 0.12, 0.1, (r % 2 ? 0.02 : -0.02), 0.36 - r * 0.11, -0.22);
    for (const s of [-1, 1]) for (let r = 0; r < 5; r++) H(k, 0.06, 0.12, 0.32, s * (0.25 + (r % 2) * 0.025), 0.3 - r * 0.11, -0.04);
  },
  twists: (k) => {
    capHair(k);
    const strands: Array<[number, number]> = [];
    for (let i = 0; i < 7; i++) strands.push([-0.21 + i * 0.07, -0.27]);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) strands.push([s * 0.27, -0.16 + i * 0.09]);
    strands.forEach(([x, z], i) => {
      const len = 0.42 + (i % 3) * 0.06;
      H(k, 0.06, len, 0.06, x, 0.44 - len / 2, z);
      if (i % 3 === 0) part(k.head, 0.07, 0.04, 0.07, k.acc, x, 0.44 - len + 0.02, z);
    });
    if (!k.covered) for (const [x, z] of [[-0.12, 0.08], [0.1, -0.06], [0, 0.14], [0.14, 0.1]]) H(k, 0.06, 0.1, 0.06, x, 0.56, z);
  },
  rows: (k) => {
    buzzHair(k);
    for (let i = 0; i < 5; i++) {
      const x = -0.18 + i * 0.09;
      H(k, 0.05, 0.035, 0.46, x, 0.49, 0);
      H(k, 0.05, 0.22, 0.035, x, 0.36, -0.245);
    }
    H(k, 0.14, 0.24, 0.1, 0, 0.12, -0.26);
    tie(k, k.head, 0.15, 0, 0.24, -0.26);
    k.hairTop = 0.5;
  },
  halfup: (k) => {
    capHair(k);
    backFall(k, -0.16);
    for (const s of [-1, 1]) H(k, 0.05, 0.52, 0.34, s * 0.25, 0.19, -0.04);
    const [y, z] = k.covered ? [0.36, -0.3] : [0.52, -0.16];
    H(k, 0.14, 0.13, 0.14, 0, y, z);
    tie(k, k.head, 0.15, 0, y - 0.07, z);
  },
  superlong: (k) => {
    capHair(k);
    backFall(k, -0.72, 0.5);
    for (const s of [-1, 1]) {
      H(k, 0.06, 0.5, 0.34, s * 0.255, 0.2, -0.04);
      H(k, 0.08, 0.5, 0.14, s * 0.25, -0.2, 0.06);
      H(k, 0.06, 0.06, 0.1, s * 0.25, -0.48, 0.06);
    }
    H(k, 0.44, 0.06, 0.1, 0, -0.75, -0.22);
  },
};

/** Where a hair box's bottom is, in head space (boxes on a hinge count from the hinge). */
const bottomOf = (m: THREE.Mesh, head: THREE.Object3D) => {
  const g = m.geometry as THREE.BoxGeometry;
  return m.position.y - g.parameters.height / 2 + (m.parent && m.parent !== head ? m.parent.position.y : 0);
};
/** Paints the lowest part of the long hair boxes (dip-dye), each in the colour `paintOf` gives. */
const tipHair = (k: Kit, paintOf: (i: number) => THREE.Material) => {
  let low = k.hairBits.filter((m) => bottomOf(m, k.head) < 0.2 || m.parent !== k.head);
  if (!low.length) low = [...k.hairBits].sort((a, b) => bottomOf(a, k.head) - bottomOf(b, k.head)).slice(0, 3);
  low.forEach((m, i) => {
    const g = (m.geometry as THREE.BoxGeometry).parameters;
    const th = Math.min(0.14, g.height * 0.45);
    part(m.parent!, g.width + 0.008, th, g.depth + 0.008, paintOf(i), m.position.x, m.position.y - g.height / 2 + th / 2 - 0.002, m.position.z);
  });
};

const HAIR_FXS: Record<HairFx, (k: Kit) => void> = {
  none: () => {},
  shiny: (k) => {
    part(k.head, 0.3, 0.012, 0.05, k.hairHi, -0.04, k.hairTop + 0.006, 0.08);
    part(k.head, 0.12, 0.012, 0.05, k.hairHi, 0.12, k.hairTop + 0.006, -0.02);
    const back = k.hairBits.find((m) => m.position.z < -0.2 && m.parent === k.head);
    if (back) part(k.head, 0.3, 0.04, 0.012, k.hairHi, 0, back.position.y + 0.06, back.position.z - (back.geometry as THREE.BoxGeometry).parameters.depth / 2 - 0.006);
  },
  tips: (k) => tipHair(k, () => k.hair2),
  rainbow: (k) => tipHair(k, (i) => paint(RAINBOW[i % RAINBOW.length])),
  streak: (k) => {
    part(k.head, 0.08, 0.13, 0.05, k.hair2, -0.13, 0.41, 0.235);
    part(k.head, 0.08, 0.014, 0.34, k.hair2, -0.13, k.hairTop + 0.007, 0.04);
    if (k.hairBits.some((m) => bottomOf(m, k.head) < 0)) part(k.head, 0.065, 0.4, 0.065, k.hair2, -0.265, 0.15, 0.1);
  },
  glitter: (k) => {
    const g = [paint(C.white, "#ffffff"), paint("#ffe680", "#ffd23f"), paint("#ffc2e6", "#ff8ad8")];
    scatter(12, 11).forEach(([u, v], i) => part(k.head, 0.025, 0.025, 0.025, g[i % 3], (u - 0.5) * 0.44, k.hairTop + 0.012, (v - 0.5) * 0.44));
    k.hairBits
      .filter((m) => m.parent !== k.head || bottomOf(m, k.head) < 0.2)
      .forEach((m, i) => {
        const p = (m.geometry as THREE.BoxGeometry).parameters;
        part(m.parent!, 0.025, 0.025, p.depth + 0.012, g[i % 3], m.position.x + (i % 2 ? 0.03 : -0.03), m.position.y, m.position.z);
      });
  },
};

// ---------------------------------------------------------------- hair bits

/** A tiny picture on each side of the head (clips), facing sideways. */
const onSides = (k: Kit, rows: readonly string[], mats: Record<string, THREE.Material>, cell = 0.03, y = 0.38, z = 0.06, both = true) => {
  for (const s of both ? [-1, 1] : [-1]) pix(k.head, rows, cell, mats, s * (k.hairW + 0.012), y, z, { plane: "z", flip: s < 0 });
};

const CLIPS: Record<Clip, (k: Kit) => void> = {
  none: () => {},
  stars: (k) => {
    onSides(k, ICONS.tiny_star, { y: k.acc }, 0.035);
    onSides(k, ICONS.tiny_star, { y: k.acc }, 0.025, 0.3, 0.13, false);
  },
  hearts: (k) => onSides(k, ICONS.tiny_heart, { r: k.acc }, 0.035),
  bows: (k) => onSides(k, ["a...a", "aaaaa", "a.k.a"].map((r) => r), { a: k.acc, k: k.acc2 }, 0.03),
  bigbow: (k) => {
    const y = Math.min(k.hairTop, 0.5) - 0.06;
    pix(k.head, ["aa...aa", "aaaaaaa", "aaakaaa", "aaaaaaa", "aa...aa", "..a.a..", ".a...a."], 0.045, { a: k.acc, k: k.acc2 }, 0, y, -0.3, { d: 0.06 });
  },
  flowers: (k) => onSides(k, [".p.", "pyp", ".p."], { p: k.acc, y: paint(C.yellow) }, 0.035),
  butterflies: (k) => onSides(k, ["aa.aa", "aakaa", ".a.a."], { a: k.acc, k: paint(C.dark) }, 0.03),
  pearls: (k) => {
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) part(k.head, 0.035, 0.035, 0.035, paint("#fdfaf2"), s * (k.hairW + 0.015), 0.42 - i * 0.05, 0.1 - i * 0.04);
  },
  moons: (k) => onSides(k, [".aa", "aa.", "aa.", ".aa"], { a: k.acc }, 0.03),
  bolts: (k) => onSides(k, ["..a", ".a.", "aaa", ".a.", "a.."], { a: k.acc }, 0.028),
  rainbows: (k) => onSides(k, ["rrr", "o.o", "y.y"], { r: paint("#e5383b"), o: paint("#ff8a1f"), y: paint(C.yellow) }, 0.03),
  cherries: (k) => onSides(k, [".g.", "g.g", "r.r"], { g: paint(C.green), r: paint("#e5383b") }, 0.035),
};

/** A plain headband over the top of the hair (in the accessory colour). */
const headband = (k: Kit, mat = k.acc) => {
  const t = k.hairTop;
  part(k.head, k.hairW * 2 + 0.02, 0.04, 0.08, mat, 0, t + 0.02, 0.06);
  for (const s of [-1, 1]) part(k.head, 0.04, t - 0.24, 0.08, mat, s * (k.hairW + 0.01), (t + 0.24) / 2 + 0.02, 0.06);
};
const earPair = (k: Kit, rows: readonly string[], mats: Record<string, THREE.Material>, cell: number, dx = 0.15) => {
  for (const s of [-1, 1]) pix(k.head, rows, cell, mats, s * dx, k.hairTop + 0.04 + (rows.length * cell) / 2, 0.06, { d: 0.05 });
};

const BANDS: Record<Band, (k: Kit) => void> = {
  none: () => {},
  band: (k) => headband(k),
  bowband: (k) => {
    headband(k);
    pix(k.head, ["a...a", "aaaaa", "a.k.a"], 0.035, { a: k.acc, k: k.acc2 }, -0.12, k.hairTop + 0.07, 0.08, { d: 0.05 });
  },
  flowercrown: (k) => {
    headband(k, paint(C.green));
    const cols = [k.acc, paint(C.white), paint(C.yellow), paint("#ff9fd1"), k.acc, paint(C.white)];
    cols.forEach((m, i) => {
      const x = -k.hairW + (i * (k.hairW * 2)) / 5;
      part(k.head, 0.07, 0.07, 0.07, m, x, k.hairTop + 0.05, 0.08 + (i % 2 ? 0.01 : 0));
      part(k.head, 0.03, 0.03, 0.03, paint(C.yellow), x, k.hairTop + 0.05, 0.12);
    });
  },
  tiara: (k) => {
    const g = paint("#ffe27a", "#b88a00");
    headband(k, g);
    pix(k.head, ["...g...", "..ggg..", "g.gcg.g", "ggggggg"], 0.03, { g, c: k.acc }, 0, k.hairTop + 0.09, 0.08, { d: 0.03 });
  },
  catears: (k) => {
    headband(k, paint(C.dark));
    earPair(k, ["..a..", ".aaa.", ".apa.", "aaaaa"], { a: k.acc, p: paint(C.blush) }, 0.03);
  },
  bunnyears: (k) => {
    headband(k);
    earPair(k, [".aa.", "apa.", "apa.", "apa.", "apa.", ".aa."].map((r) => r), { a: paint("#fbfbff"), p: k.acc }, 0.03, 0.1);
  },
  bearears: (k) => {
    headband(k, paint(C.brown));
    earPair(k, [".aa.", "apaa", "aaaa"], { a: paint(C.brown), p: k.acc }, 0.035, 0.17);
  },
  foxears: (k) => {
    headband(k, paint("#e8742a"));
    earPair(k, ["..w..", ".aaa.", ".aWa.", "aaaaa"], { a: paint("#e8742a"), w: paint(C.dark), W: paint(C.white) }, 0.032);
  },
  sweatband: (k) => {
    const y = 0.38;
    part(k.head, 0.5, 0.07, 0.04, k.acc, 0, y, 0.235);
    part(k.head, 0.5, 0.07, 0.04, k.acc, 0, y, -0.245);
    for (const s of [-1, 1]) part(k.head, 0.04, 0.07, 0.5, k.acc, s * 0.255, y, 0);
    part(k.head, 0.5, 0.02, 0.045, paint(C.white), 0, y, 0.236);
  },
  boppers: (k) => {
    headband(k);
    for (const s of [-1, 1]) {
      part(k.head, 0.02, 0.18, 0.02, paint(C.steel), s * 0.12, k.hairTop + 0.12, 0.06);
      pix(k.head, ICONS.tiny_star, 0.04, { y: paint(C.yellow, "#ffb020") }, s * 0.12, k.hairTop + 0.24, 0.06, { d: 0.04 });
    }
  },
  halo: (k) => {
    const g = paint("#fff3a0", "#ffd23f");
    const y = (k.covered ? 0.85 : k.hairTop) + 0.2;
    for (const s of [-1, 1]) {
      part(k.head, 0.36, 0.04, 0.05, g, 0, y, s * 0.16);
      part(k.head, 0.05, 0.04, 0.28, g, s * 0.18, y, 0);
    }
  },
  unicorn: (k) => {
    headband(k);
    const w = paint("#fff8fc");
    const g = paint(C.gold, "#b88a00");
    [0.1, 0.08, 0.06, 0.04, 0.025].forEach((s, i) => part(k.head, s, 0.06, s, i % 2 ? g : w, 0, k.hairTop + 0.06 + i * 0.055, 0.16));
  },
};

// ---------------------------------------------------------------- hats

/** Hats that cover the top of the head. */
export const COVERING: ReadonlySet<string> = new Set<Hat>([
  "helmet", "cap", "beanie", "antenna", "crown", "sunhat", "wizard", "chef", "astro", "party", "tophat", "beret", "bucket", "ranch", "captain", "knight", "dino", "grad", "bandana",
]);
/** Hats that hide all the hair. */
export const FULL_COVER: ReadonlySet<string> = new Set<Hat>(["astro", "knight", "dino"]);

const HATS: Record<Hat, (k: Kit) => void> = {
  none: () => {},
  helmet: ({ head: h }) => {
    const y = paint(C.gold);
    part(h, 0.52, 0.16, 0.52, y, 0, 0.54, 0);
    part(h, 0.56, 0.04, 0.2, y, 0, 0.47, 0.3);
    part(h, 0.08, 0.1, 0.54, paint("#f0a800"), 0, 0.62, 0);
  },
  cap: ({ head: h }) => {
    const c = paint("#2f6fe0");
    part(h, 0.5, 0.13, 0.5, c, 0, 0.53, 0);
    part(h, 0.4, 0.04, 0.24, c, 0, 0.47, 0.34);
  },
  beanie: ({ head: h }) => {
    part(h, 0.5, 0.18, 0.5, paint("#29a8e8"), 0, 0.55, 0);
    part(h, 0.52, 0.08, 0.52, paint("#1f86bd"), 0, 0.46, 0);
    part(h, 0.14, 0.14, 0.14, paint(C.white), 0, 0.71, 0);
  },
  phones: ({ head: h }) => {
    part(h, 0.56, 0.06, 0.1, paint("#30343b"), 0, 0.56, 0);
    for (const s of [-1, 1]) part(h, 0.08, 0.22, 0.2, paint("#ff5ca8"), s * 0.27, 0.26, 0);
  },
  antenna: ({ head: h }) => {
    part(h, 0.5, 0.08, 0.5, paint("#9aa7b6"), 0, 0.52, 0);
    part(h, 0.04, 0.35, 0.04, paint("#5b6676"), 0, 0.72, 0);
    part(h, 0.12, 0.12, 0.12, paint("#ff4d4d", "#ff2a2a"), 0, 0.94, 0);
  },
  visor: ({ head: h }) => {
    part(h, 0.5, 0.14, 0.06, paint("#3fd3e6", "#1aa9c0", 0.85), 0, 0.26, 0.25);
    part(h, 0.5, 0.06, 0.48, paint("#2b2f36"), 0, 0.33, 0);
  },
  crown: ({ head: h }) => {
    const g = paint("#ffd23f", "#b88a00");
    part(h, 0.5, 0.12, 0.5, g, 0, 0.54, 0);
    for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) part(h, 0.1, 0.14, 0.1, g, x, 0.66, z);
    part(h, 0.1, 0.1, 0.04, paint("#e5383b"), 0, 0.55, 0.26);
  },
  sunhat: (k) => {
    const straw = paint("#f3d78a");
    part(k.head, 0.84, 0.03, 0.84, straw, 0, 0.49, 0);
    part(k.head, 0.48, 0.16, 0.48, straw, 0, 0.58, 0);
    part(k.head, 0.49, 0.05, 0.49, k.acc, 0, 0.53, 0);
    pix(k.head, [".p.", "pyp", ".p."], 0.035, { p: k.acc2, y: paint(C.yellow) }, 0.2, 0.56, 0.25);
  },
  wizard: ({ head: h }) => {
    const p = paint("#5b3cc4");
    part(h, 0.68, 0.04, 0.68, p, 0, 0.5, 0);
    [[0.46, 0.14], [0.36, 0.14], [0.26, 0.14], [0.16, 0.12], [0.08, 0.1]].forEach(([s, ht], i) => part(h, s, ht, s, p, 0, 0.58 + i * 0.13, -i * 0.02));
    pix(h, ICONS.tiny_star, 0.035, { y: paint(C.yellow, "#ffb020") }, 0.06, 0.62, 0.235);
    pix(h, ICONS.tiny_star, 0.025, { y: paint(C.yellow, "#ffb020") }, -0.08, 0.76, 0.18);
  },
  chef: ({ head: h }) => {
    const w = paint("#fbfbff");
    part(h, 0.5, 0.14, 0.5, w, 0, 0.54, 0);
    part(h, 0.6, 0.18, 0.6, w, 0, 0.7, 0);
    for (const [x, z] of [[-0.18, 0.12], [0.16, -0.1], [0, 0.18], [0.08, 0.06]]) part(h, 0.2, 0.12, 0.2, w, x, 0.82, z);
  },
  astro: ({ head: h }) => {
    const w = paint("#eef2f6");
    part(h, 0.64, 0.12, 0.62, w, 0, 0.56, 0);
    part(h, 0.64, 0.6, 0.1, w, 0, 0.24, -0.27);
    for (const s of [-1, 1]) part(h, 0.08, 0.6, 0.6, w, s * 0.3, 0.24, 0);
    part(h, 0.56, 0.42, 0.03, paint("#9fe6ff", "#1aa9c0", 0.35), 0, 0.26, 0.29);
    part(h, 0.64, 0.08, 0.62, paint("#c9d3dc"), 0, -0.04, 0);
    part(h, 0.08, 0.1, 0.08, paint("#e5383b", "#ff2a2a"), 0.2, 0.66, 0);
  },
  party: (k) => {
    [0.3, 0.22, 0.14, 0.07].forEach((s, i) => part(k.head, s, 0.11, s, i % 2 ? paint(C.white) : k.acc, 0.06, 0.52 + i * 0.1, 0));
    part(k.head, 0.1, 0.1, 0.1, paint(C.yellow), 0.06, 0.94, 0);
    part(k.head, 0.02, 0.32, 0.02, paint(C.dark), 0.24, 0.3, 0.1);
  },
  tophat: (k) => {
    const b = paint("#22252b");
    part(k.head, 0.64, 0.03, 0.64, b, 0, 0.49, 0);
    part(k.head, 0.42, 0.36, 0.42, b, 0, 0.69, 0);
    part(k.head, 0.43, 0.06, 0.43, k.acc, 0, 0.55, 0);
  },
  beret: (k) => {
    part(k.head, 0.56, 0.08, 0.56, k.acc, 0.04, 0.52, 0);
    part(k.head, 0.03, 0.05, 0.03, k.acc, 0.04, 0.58, 0);
  },
  bucket: (k) => {
    part(k.head, 0.5, 0.16, 0.5, k.acc, 0, 0.56, 0);
    part(k.head, 0.64, 0.04, 0.64, k.acc2, 0, 0.47, 0);
  },
  ranch: ({ head: h }) => {
    const b = paint("#9a6b3f");
    part(h, 0.7, 0.03, 0.62, b, 0, 0.49, 0);
    for (const s of [-1, 1]) part(h, 0.08, 0.08, 0.62, b, s * 0.37, 0.53, 0);
    part(h, 0.42, 0.18, 0.4, b, 0, 0.6, 0);
    part(h, 0.43, 0.04, 0.41, paint("#5a3a22"), 0, 0.53, 0);
  },
  captain: ({ head: h }) => {
    part(h, 0.5, 0.1, 0.5, paint("#253a7a"), 0, 0.53, 0);
    part(h, 0.56, 0.08, 0.58, paint("#fbfbff"), 0, 0.62, 0);
    part(h, 0.4, 0.03, 0.14, paint("#1d2a36"), 0, 0.48, 0.3);
    part(h, 0.08, 0.06, 0.02, paint(C.gold, "#b88a00"), 0, 0.56, 0.26);
  },
  knight: (k) => {
    const m = paint("#c9d3dc");
    part(k.head, 0.56, 0.14, 0.56, m, 0, 0.53, 0);
    part(k.head, 0.56, 0.56, 0.06, m, 0, 0.22, -0.27);
    for (const s of [-1, 1]) part(k.head, 0.06, 0.56, 0.56, m, s * 0.27, 0.22, 0);
    part(k.head, 0.48, 0.12, 0.04, m, 0, 0.4, 0.25);
    part(k.head, 0.48, 0.18, 0.04, m, 0, 0.06, 0.25);
    for (const x of [-0.12, 0.12]) part(k.head, 0.04, 0.2, 0.04, m, x, 0.22, 0.25);
    part(k.head, 0.08, 0.2, 0.3, k.acc, 0, 0.7, -0.05);
  },
  dino: ({ head: h }) => {
    const g = paint("#4cbf5a");
    const cream = paint("#fff1c4");
    part(h, 0.54, 0.12, 0.54, g, 0, 0.5, 0);
    part(h, 0.54, 0.5, 0.06, g, 0, 0.22, -0.27);
    for (const s of [-1, 1]) part(h, 0.06, 0.5, 0.5, g, s * 0.27, 0.22, -0.02);
    part(h, 0.54, 0.06, 0.08, g, 0, 0.43, 0.25);
    for (const [y, z, s] of [[0.6, 0.12, 0.1], [0.6, -0.06, 0.12], [0.56, -0.24, 0.1], [0.36, -0.32, 0.09]] as const) part(h, 0.04, s, s, cream, 0, y, z);
    for (const x of [-0.14, 0.14]) {
      part(h, 0.08, 0.06, 0.04, paint(C.white), x, 0.53, 0.26);
      part(h, 0.04, 0.04, 0.02, paint(C.dark), x, 0.53, 0.285);
    }
  },
  grad: ({ head: h }) => {
    const b = paint("#22252b");
    part(h, 0.5, 0.12, 0.5, b, 0, 0.53, 0);
    part(h, 0.64, 0.03, 0.64, b, 0, 0.61, 0);
    part(h, 0.02, 0.02, 0.3, paint(C.gold), 0.2, 0.635, 0.05);
    part(h, 0.04, 0.16, 0.04, paint(C.gold), 0.2, 0.54, 0.2);
  },
  bandana: (k) => {
    part(k.head, 0.5, 0.1, 0.5, k.acc, 0, 0.5, 0);
    part(k.head, 0.5, 0.18, 0.04, k.acc, 0, 0.38, -0.245);
    pix(k.head, ["w..w..w", "..w..w.", "w..w..w"], 0.05, { w: paint(C.white) }, 0, 0.5, 0.255, { d: 0.01 });
    part(k.head, 0.08, 0.08, 0.06, k.acc2, 0.12, 0.34, -0.28);
    part(k.head, 0.05, 0.16, 0.03, k.acc2, 0.14, 0.24, -0.29);
    part(k.head, 0.05, 0.12, 0.03, k.acc2, 0.08, 0.26, -0.29);
  },
};

// ---------------------------------------------------------------- face

const FACE_Z = 0.23;
const dotEyes = (k: Kit) => {
  for (const s of [-1, 1]) part(k.head, 0.07, 0.08, 0.02, paint(C.dark), s * 0.1, 0.25, FACE_Z);
};
const shine = (k: Kit, x: number, y: number, s = 0.025) => part(k.head, s, s, 0.02, paint(C.white), x, y, FACE_Z + 0.008);
const roundEye = (k: Kit, x: number, w = 0.1, h = 0.1, sparkle = false) => {
  part(k.head, w, h, 0.02, paint(C.white), x, 0.25, FACE_Z);
  part(k.head, w * 0.66, h * 0.72, 0.02, k.iris, x, 0.24, FACE_Z + 0.003);
  part(k.head, w * 0.3, h * 0.36, 0.02, paint(C.dark), x, 0.24, FACE_Z + 0.006);
  shine(k, x - w * 0.15, 0.27, sparkle ? 0.03 : 0.022);
  if (sparkle) shine(k, x + w * 0.18, 0.215, 0.016);
};

const EYES: Record<EyeStyle, (k: Kit) => void> = {
  dots: dotEyes,
  round: (k) => {
    for (const s of [-1, 1]) roundEye(k, s * 0.1);
  },
  sparkle: (k) => {
    for (const s of [-1, 1]) {
      roundEye(k, s * 0.1, 0.12, 0.12, true);
      pix(k.head, ICONS.tiny_star, 0.012, { y: paint("#fff7c2", "#ffd23f") }, s * 0.1 + 0.025, 0.225, FACE_Z + 0.01);
    }
  },
  lashes: (k) => {
    for (const s of [-1, 1]) {
      roundEye(k, s * 0.1);
      part(k.head, 0.12, 0.022, 0.02, paint(C.dark), s * 0.1, 0.305, FACE_Z + 0.004);
      part(k.head, 0.03, 0.022, 0.02, paint(C.dark), s * 0.17, 0.32, FACE_Z + 0.004);
    }
  },
  happy: (k) => {
    for (const s of [-1, 1]) {
      part(k.head, 0.03, 0.03, 0.02, paint(C.dark), s * 0.1, 0.27, FACE_Z);
      for (const d of [-1, 1]) part(k.head, 0.03, 0.03, 0.02, paint(C.dark), s * 0.1 + d * 0.035, 0.245, FACE_Z);
    }
  },
  sleepy: (k) => {
    for (const s of [-1, 1]) {
      part(k.head, 0.09, 0.025, 0.02, paint(C.dark), s * 0.1, 0.24, FACE_Z);
      part(k.head, 0.06, 0.03, 0.02, paint(C.blush), s * 0.15, 0.16, FACE_Z);
    }
  },
  wink: (k) => {
    roundEye(k, -0.1);
    part(k.head, 0.03, 0.03, 0.02, paint(C.dark), 0.1, 0.27, FACE_Z);
    for (const d of [-1, 1]) part(k.head, 0.03, 0.03, 0.02, paint(C.dark), 0.1 + d * 0.035, 0.245, FACE_Z);
  },
  stars: (k) => {
    const g = paint("#ffd23f", "#ffb020");
    for (const s of [-1, 1]) {
      part(k.head, 0.04, 0.13, 0.02, g, s * 0.1, 0.25, FACE_Z);
      part(k.head, 0.13, 0.04, 0.02, g, s * 0.1, 0.25, FACE_Z + 0.004);
    }
  },
  hearts: (k) => {
    for (const s of [-1, 1]) pix(k.head, ["r.r", "rrr", ".r."], 0.035, { r: paint("#ff3d7f", "#c2185b") }, s * 0.1, 0.25, FACE_Z);
  },
  anime: (k) => {
    for (const s of [-1, 1]) {
      part(k.head, 0.12, 0.15, 0.02, paint(C.white), s * 0.1, 0.25, FACE_Z);
      part(k.head, 0.09, 0.12, 0.02, k.iris, s * 0.1, 0.24, FACE_Z + 0.003);
      part(k.head, 0.05, 0.07, 0.02, paint(C.dark), s * 0.1, 0.235, FACE_Z + 0.006);
      shine(k, s * 0.1 - 0.025, 0.28, 0.035);
      shine(k, s * 0.1 + 0.025, 0.205, 0.018);
      part(k.head, 0.13, 0.02, 0.02, paint(C.dark), s * 0.1, 0.33, FACE_Z + 0.004);
    }
  },
  robot: (k) => {
    const c = (k.iris as THREE.MeshLambertMaterial).color.getStyle();
    for (const s of [-1, 1]) {
      part(k.head, 0.13, 0.07, 0.02, paint("#16243a"), s * 0.1, 0.25, FACE_Z);
      part(k.head, 0.09, 0.03, 0.02, paint(c, c), s * 0.1, 0.25, FACE_Z + 0.004);
    }
  },
};

const mouth = (k: Kit, x = 0) => {
  const m = paint(C.mouth);
  part(k.head, 0.14, 0.03, 0.02, m, x, 0.12, FACE_Z);
  for (const s of [-1, 1]) part(k.head, 0.03, 0.03, 0.02, m, x + s * 0.085, 0.14, FACE_Z);
};
const FACES: Record<Face, (k: Kit) => void> = {
  smile: (k) => mouth(k),
  grin: (k) => {
    part(k.head, 0.22, 0.09, 0.02, paint(C.inner), 0, 0.12, FACE_Z);
    part(k.head, 0.2, 0.03, 0.02, paint(C.white), 0, 0.15, FACE_Z + 0.005);
  },
  open: (k) => part(k.head, 0.1, 0.07, 0.02, paint(C.inner), 0, 0.12, FACE_Z),
  tongue: (k) => {
    mouth(k);
    part(k.head, 0.06, 0.05, 0.02, paint(C.tongue), 0.02, 0.09, FACE_Z + 0.003);
  },
  cat: (k) => {
    const m = paint(C.mouth);
    for (const s of [-1, 1]) {
      part(k.head, 0.05, 0.025, 0.02, m, s * 0.035, 0.11, FACE_Z);
      part(k.head, 0.025, 0.03, 0.02, m, s * 0.07, 0.13, FACE_Z);
    }
    part(k.head, 0.025, 0.03, 0.02, m, 0, 0.13, FACE_Z);
  },
  laugh: (k) => {
    part(k.head, 0.2, 0.11, 0.02, paint(C.inner), 0, 0.11, FACE_Z);
    part(k.head, 0.18, 0.03, 0.02, paint(C.white), 0, 0.155, FACE_Z + 0.005);
    part(k.head, 0.1, 0.04, 0.02, paint(C.tongue), 0, 0.075, FACE_Z + 0.005);
  },
  smirk: (k) => {
    part(k.head, 0.12, 0.03, 0.02, paint(C.mouth), 0.03, 0.12, FACE_Z);
    part(k.head, 0.03, 0.03, 0.02, paint(C.mouth), 0.1, 0.14, FACE_Z);
  },
  calm: (k) => part(k.head, 0.1, 0.025, 0.02, paint(C.mouth), 0, 0.12, FACE_Z),
  sleepy: (k) => part(k.head, 0.06, 0.05, 0.02, paint(C.mouth), 0, 0.12, FACE_Z),
  toothy: (k) => {
    part(k.head, 0.2, 0.07, 0.02, paint(C.inner), 0, 0.12, FACE_Z);
    for (const x of [-0.06, 0.06]) part(k.head, 0.08, 0.035, 0.02, paint(C.white), x, 0.135, FACE_Z + 0.005);
  },
};

const cheeks = (k: Kit, rows: readonly string[], mats: Record<string, THREE.Material>, cell: number, both = true, y = 0.16) => {
  for (const s of both ? [-1, 1] : [1]) pix(k.head, rows, cell, mats, s * 0.155, y, FACE_Z + 0.002);
};
const STICKERS: Record<Sticker, (k: Kit) => void> = {
  none: () => {},
  freckles: (k) => {
    for (const s of [-1, 1]) for (const [x, y] of [[0.14, 0.17], [0.1, 0.15], [0.16, 0.14]]) part(k.head, 0.03, 0.03, 0.02, paint("#b5713f"), s * x, y, FACE_Z);
  },
  blush: (k) => {
    for (const s of [-1, 1]) part(k.head, 0.08, 0.04, 0.02, paint(C.blush), s * 0.155, 0.165, FACE_Z);
  },
  glitter: (k) => {
    const g = [paint(C.white, "#ffffff"), paint("#ffe680", "#ffd23f"), paint("#ffc2e6", "#ff8ad8")];
    for (const s of [-1, 1]) scatter(5, s > 0 ? 5 : 9).forEach(([u, v], i) => part(k.head, 0.02, 0.02, 0.02, g[i % 3], s * (0.11 + u * 0.09), 0.13 + v * 0.07, FACE_Z + 0.002));
  },
  stars: (k) => {
    pix(k.head, ICONS.tiny_star, 0.022, { y: paint(C.yellow, "#ffb020") }, 0.16, 0.16, FACE_Z + 0.002);
    pix(k.head, ICONS.tiny_star, 0.015, { y: paint(C.yellow, "#ffb020") }, 0.19, 0.31, FACE_Z + 0.002);
  },
  hearts: (k) => cheeks(k, ICONS.tiny_heart, { r: paint("#ff4f7b") }, 0.02),
  flower: (k) => cheeks(k, [".p.", "pyp", ".p."], { p: k.acc, y: paint(C.yellow) }, 0.022, false),
  rainbow: (k) => cheeks(k, ["rrrr", "o..o", "y..y"], { r: paint("#e5383b"), o: paint("#ff8a1f"), y: paint(C.yellow) }, 0.018, false),
  bolt: (k) => cheeks(k, ["..y", ".y.", "yyy", ".y.", "y.."], { y: paint(C.yellow) }, 0.018, false),
  whiskers: (k) => {
    for (const s of [-1, 1]) for (const y of [0.14, 0.175]) part(k.head, 0.1, 0.012, 0.02, paint(C.dark), s * 0.17, y, FACE_Z);
    part(k.head, 0.04, 0.03, 0.02, paint(C.blush), 0, 0.18, FACE_Z);
  },
  tiger: (k) => {
    const o = paint("#e8742a");
    for (const s of [-1, 1]) for (const y of [0.13, 0.17, 0.21]) part(k.head, 0.06, 0.02, 0.02, o, s * 0.19, y, FACE_Z);
    for (const x of [-0.05, 0, 0.05]) part(k.head, 0.02, 0.05, 0.02, o, x, 0.38, FACE_Z);
  },
  butterfly: (k) => {
    for (const s of [-1, 1]) pix(k.head, ["aab", "aa.", "bb."], 0.03, { a: k.acc, b: paint("#8e4fe0") }, s * 0.17, 0.2, FACE_Z + 0.001, { flip: s < 0 });
  },
  moon: (k) => {
    pix(k.head, [".yy", "yy.", "yy.", ".yy"], 0.016, { y: paint(C.yellow, "#ffb020") }, 0.17, 0.17, FACE_Z + 0.002);
    pix(k.head, ICONS.tiny_star, 0.012, { y: paint(C.white, "#ffffff") }, 0.2, 0.2, FACE_Z + 0.002);
  },
  plaster: (k) => {
    const m = part(k.head, 0.1, 0.035, 0.02, paint("#f3c9a0"), 0.15, 0.16, FACE_Z + 0.002);
    m.rotation.z = 0.4;
    part(k.head, 0.03, 0.03, 0.02, paint("#e7b083"), 0.15, 0.16, FACE_Z + 0.006);
  },
};

const temples = (k: Kit, mat: THREE.Material = paint(C.dark)) => {
  for (const s of [-1, 1]) part(k.head, 0.02, 0.03, 0.2, mat, s * 0.235, 0.27, 0.12);
};
const GZ = FACE_Z + 0.012;
const GLASSES: Record<Glasses, (k: Kit) => void> = {
  none: () => {},
  round: (k) => {
    for (const s of [-1, 1]) {
      part(k.head, 0.15, 0.13, 0.02, paint(C.dark), s * 0.1, 0.25, GZ);
      part(k.head, 0.11, 0.09, 0.02, paint("#bfe9ff", undefined, 0.55), s * 0.1, 0.25, GZ + 0.005);
    }
    part(k.head, 0.06, 0.02, 0.02, paint(C.dark), 0, 0.27, GZ);
    temples(k);
  },
  square: (k) => {
    for (const s of [-1, 1]) {
      part(k.head, 0.16, 0.12, 0.02, k.acc, s * 0.1, 0.25, GZ);
      part(k.head, 0.12, 0.08, 0.02, paint("#d8f1ff", undefined, 0.55), s * 0.1, 0.25, GZ + 0.005);
    }
    part(k.head, 0.05, 0.02, 0.02, k.acc, 0, 0.27, GZ);
    temples(k, k.acc);
  },
  pointy: (k) => {
    for (const s of [-1, 1]) {
      part(k.head, 0.15, 0.11, 0.02, k.acc, s * 0.1, 0.25, GZ);
      part(k.head, 0.05, 0.04, 0.02, k.acc, s * 0.18, 0.3, GZ);
      part(k.head, 0.11, 0.07, 0.02, paint("#ffe0f0", undefined, 0.55), s * 0.1, 0.25, GZ + 0.005);
    }
    part(k.head, 0.05, 0.02, 0.02, k.acc, 0, 0.27, GZ);
    temples(k, k.acc);
  },
  shades: (k) => {
    part(k.head, 0.44, 0.1, 0.02, paint("#14181f"), 0, 0.26, GZ);
    for (const s of [-1, 1]) part(k.head, 0.05, 0.03, 0.02, paint("#6b7a88"), s * 0.13, 0.28, GZ + 0.005);
    temples(k);
  },
  starshades: (k) => {
    for (const s of [-1, 1]) pix(k.head, ["..a..", "aaaaa", ".aka.", "a...a"], 0.035, { a: k.acc, k: paint("#14181f") }, s * 0.1, 0.26, GZ);
    part(k.head, 0.04, 0.02, 0.02, k.acc, 0, 0.27, GZ);
    temples(k, k.acc);
  },
  heartshades: (k) => {
    for (const s of [-1, 1]) pix(k.head, ["aa.aa", "aaaaa", ".aaa.", "..a.."], 0.032, { a: paint("#ff3d7f") }, s * 0.11, 0.25, GZ);
    part(k.head, 0.04, 0.02, 0.02, paint("#ff3d7f"), 0, 0.27, GZ);
    temples(k, paint("#ff3d7f"));
  },
  sporty: (k) => {
    part(k.head, 0.46, 0.08, 0.02, paint("#3d5afe", undefined, 0.85), 0, 0.26, GZ);
    part(k.head, 0.46, 0.03, 0.02, paint("#8e4fe0", undefined, 0.85), 0, 0.235, GZ + 0.004);
    part(k.head, 0.48, 0.02, 0.02, k.acc, 0, 0.305, GZ);
    temples(k, k.acc);
  },
  threed: (k) => {
    part(k.head, 0.42, 0.11, 0.02, paint(C.white), 0, 0.26, GZ);
    part(k.head, 0.13, 0.07, 0.02, paint("#e5383b", undefined, 0.85), -0.1, 0.26, GZ + 0.005);
    part(k.head, 0.13, 0.07, 0.02, paint("#29c5e8", undefined, 0.85), 0.1, 0.26, GZ + 0.005);
    temples(k, paint(C.white));
  },
  // Dream Jobs City: clear lab safety goggles with a purple strap
  safety: (k) => {
    const rim = paint("#7c4dff");
    part(k.head, 0.46, 0.15, 0.03, rim, 0, 0.27, GZ + 0.01);
    part(k.head, 0.4, 0.1, 0.02, paint("#e6f6ff", "#9fdcff", 0.6), 0, 0.27, GZ + 0.03);
    for (const s of [-1, 1]) part(k.head, 0.02, 0.06, 0.48, rim, s * 0.245, 0.3, 0);
    part(k.head, 0.48, 0.06, 0.02, rim, 0, 0.3, -0.235);
  },
  goggles: (k) => {
    const o = paint("#ff8a1f");
    for (const s of [-1, 1]) {
      part(k.head, 0.16, 0.15, 0.04, o, s * 0.1, 0.27, GZ + 0.01);
      part(k.head, 0.11, 0.1, 0.02, paint("#9fe6ff", "#1aa9c0", 0.7), s * 0.1, 0.27, GZ + 0.03);
      part(k.head, 0.02, 0.06, 0.48, paint("#3a3f4a"), s * 0.245, 0.3, 0);
    }
    part(k.head, 0.48, 0.06, 0.02, paint("#3a3f4a"), 0, 0.3, -0.235);
  },
};

// ---------------------------------------------------------------- jewellery

/** A small shape hanging from each ear (built sideways, so it shows from the front and the side). */
const dangle = (k: Kit, rows: readonly string[], mats: Record<string, THREE.Material>, cell = 0.025, y = 0.1) => {
  for (const s of [-1, 1]) {
    part(k.head, 0.02, 0.03, 0.02, paint(C.gold), s * 0.24, 0.17, 0.02);
    pix(k.head, rows, cell, mats, s * 0.245, y, 0.02, { plane: "z", d: 0.025 });
  }
};
const EARS: Record<Ears, (k: Kit) => void> = {
  none: () => {},
  studs: (k) => {
    for (const s of [-1, 1]) part(k.head, 0.035, 0.035, 0.035, paint("#e6f6ff", "#9fdcff"), s * 0.24, 0.17, 0.02);
  },
  hoops: (k) => dangle(k, ["aaa", "a.a", "a.a", "aaa"], { a: k.acc }, 0.025),
  stars: (k) => dangle(k, ICONS.tiny_star, { y: paint(C.yellow, "#b88a00") }, 0.025),
  hearts: (k) => dangle(k, ICONS.tiny_heart, { r: k.acc }, 0.025),
  cherries: (k) => dangle(k, [".g.", "g.g", "r.r"], { g: paint(C.green), r: paint("#e5383b") }, 0.025),
  moons: (k) => dangle(k, [".a", "a.", "a.", ".a"], { a: paint(C.yellow, "#b88a00") }, 0.025),
  pearls: (k) => dangle(k, ["p", "p"], { p: paint("#fdfaf2") }, 0.035),
  flowers: (k) => dangle(k, [".p.", "pyp", ".p."], { p: k.acc, y: paint(C.yellow) }, 0.022),
  bolts: (k) => dangle(k, [".a", "a.", "aa", ".a", "a."], { a: k.acc }, 0.022),
};

const NZ = FRONT + 0.012;
/** A string of beads around the front of the neck, dipping in the middle. */
const beadRow = (k: Kit, mats: THREE.Material[], n = 7, w = 0.3, dip = 0.08, s = 0.035) => {
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1) - 0.5;
    part(k.body, s, s, s, mats[i % mats.length], f * w, 1.32 - (1 - (2 * f) ** 2) * dip, NZ);
  }
};
const NECKS: Record<Neck, (k: Kit) => void> = {
  none: () => {},
  beads: (k) => beadRow(k, [k.acc, paint(C.white), paint(C.yellow)], 9),
  heart: (k) => {
    beadRow(k, [paint(C.gold)], 7, 0.24, 0.06, 0.02);
    pix(k.body, ["r.r", "rrr", ".r."], 0.03, { r: k.acc }, 0, 1.2, NZ + 0.004);
  },
  star: (k) => {
    beadRow(k, [paint("#c9d3dc")], 7, 0.24, 0.06, 0.02);
    pix(k.body, ICONS.tiny_star, 0.032, { y: paint(C.yellow, "#b88a00") }, 0, 1.2, NZ + 0.004);
  },
  pearls: (k) => beadRow(k, [paint("#fdfaf2")], 11, 0.34, 0.09, 0.03),
  bowtie: (k) => pix(k.body, ["aa.aa", "aakaa", "aa.aa"], 0.03, { a: k.acc, k: k.acc2 }, 0, 1.3, NZ + 0.004),
  tie: (k) => {
    part(k.body, 0.06, 0.05, 0.03, k.acc2, 0, 1.31, NZ);
    part(k.body, 0.06, 0.26, 0.02, k.acc, 0, 1.15, NZ);
    part(k.body, 0.04, 0.03, 0.02, k.acc, 0, 1.01, NZ);
  },
  medal: (k) => {
    for (const s of [-1, 1]) {
      const r = part(k.body, 0.05, 0.18, 0.02, paint("#e5383b"), s * 0.06, 1.25, NZ);
      r.rotation.z = s * 0.35;
    }
    part(k.body, 0.1, 0.1, 0.03, paint(C.gold, "#b88a00"), 0, 1.13, NZ + 0.004);
    pix(k.body, ICONS.tiny_star, 0.02, { y: paint("#fff3a0") }, 0, 1.13, NZ + 0.02);
  },
  garland: (k) => {
    const cols = [paint(C.white), paint("#ffd23f"), paint("#ff9fd1"), k.acc];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      part(k.body, 0.07, 0.07, 0.07, cols[i % 4], Math.sin(a) * 0.26, 1.33 - (Math.cos(a) > 0 ? 0.04 : 0), Math.cos(a) * 0.19);
    }
    part(k.body, 0.06, 0.12, 0.04, paint(C.green), 0, 1.22, 0.2);
  },
  shells: (k) => {
    beadRow(k, [paint("#fdf1e2"), paint("#f9c9b6")], 9, 0.3, 0.07, 0.03);
    pix(k.body, [".s.", "sss", "s.s"], 0.03, { s: paint("#ffd0b5") }, 0, 1.21, NZ + 0.004);
  },
  bandana: (k) => {
    part(k.body, 0.4, 0.06, 0.34, k.acc, 0, 1.33, 0);
    pix(k.body, ["aaaaa", ".aaa.", "..a.."], 0.05, { a: k.acc }, 0, 1.24, NZ);
  },
  whistle: (k) => {
    beadRow(k, [paint("#e5383b")], 7, 0.22, 0.12, 0.02);
    part(k.body, 0.08, 0.05, 0.04, paint("#c9d3dc"), 0, 1.17, NZ + 0.01);
  },
  bell: (k) => {
    part(k.body, 0.34, 0.05, 0.34, k.acc, 0, 1.33, 0);
    part(k.body, 0.07, 0.07, 0.05, paint(C.gold, "#b88a00"), 0, 1.27, NZ + 0.01);
  },
  sash: (k) => {
    const s = part(k.body, 0.12, 0.8, 0.345, paint("#ff5ca8"), 0, 1.04, 0);
    s.rotation.z = -0.62;
    pix(k.body, ICONS.tiny_star, 0.03, { y: paint(C.gold, "#b88a00") }, 0.08, 1.12, NZ + 0.02);
  },
};

/** Something around the left wrist (and sometimes both). */
const band = (a: THREE.Object3D, mat: THREE.Material, y = -0.44, w = 0.225) => part(a, w, 0.05, w + 0.04, mat, 0, y, 0);
const WRISTS: Record<Wrist, (k: Kit) => void> = {
  none: () => {},
  watch: (k) => {
    band(k.armL, paint("#5a3a22"));
    part(k.armL, 0.02, 0.07, 0.08, paint("#fbfbff"), -0.125, -0.44, 0);
  },
  smartwatch: (k) => {
    band(k.armL, k.acc);
    part(k.armL, 0.025, 0.08, 0.09, paint("#14181f"), -0.125, -0.44, 0);
    part(k.armL, 0.01, 0.05, 0.06, paint("#26e6ff", "#26e6ff"), -0.14, -0.44, 0);
  },
  friendship: (k) => {
    for (const a of k.arms) {
      band(a, k.acc, -0.43);
      band(a, paint(C.yellow), -0.47, 0.215);
    }
  },
  beads: (k) => {
    for (const [i, c] of [k.acc, paint(C.white), k.acc, paint(C.yellow)].entries()) part(k.armR, 0.04, 0.04, 0.04, c, 0.11, -0.45, -0.09 + i * 0.06);
    band(k.armR, k.acc, -0.45, 0.205);
  },
  bangles: (k) => {
    for (const y of [-0.41, -0.46]) band(k.armR, paint(C.gold, "#7a5a00"), y, 0.23);
  },
  sweatband: (k) => {
    for (const a of k.arms) band(a, k.acc, -0.44, 0.235);
  },
  starband: (k) => {
    band(k.armL, k.acc);
    pix(k.armL, ICONS.tiny_star, 0.022, { y: paint(C.yellow, "#b88a00") }, -0.13, -0.44, 0, { plane: "z" });
  },
  showband: (k) => {
    band(k.armR, paint("#ff5ca8"), -0.42);
    band(k.armR, paint(C.gold, "#7a5a00"), -0.47, 0.215);
  },
};

// ---------------------------------------------------------------- on your back and in your hand

// The back of the torso is at z = -0.16.
const straps = (k: Kit, c = "#2b2f36") => {
  for (const s of [-1, 1]) part(k.body, 0.06, 0.5, 0.02, paint(c), s * 0.17, 1.07, FRONT);
};
/** Flapping wings from a picture (each side a hinge). */
const wingPair = (k: Kit, rows: readonly string[], mats: Record<string, THREE.Material>, cell: number, y = 1.12) => {
  for (const s of [-1, 1]) {
    const p = pivot(k.body, s * 0.06, y, -0.2);
    const w = Math.max(...rows.map((r) => r.length));
    pix(p, rows, cell, mats, s * ((w * cell) / 2 + 0.02), 0, 0, { flip: s < 0, d: 0.03 });
    p.userData.side = s;
    k.fx.wings.push(p);
  }
};

const BACKS: Record<Back, (k: Kit) => void> = {
  none: () => {},
  scarf: (k) => {
    const red = paint("#e5383b");
    const white = paint(C.white);
    part(k.body, 0.58, 0.1, 0.46, red, 0, 1.36, 0);
    part(k.body, 0.59, 0.03, 0.47, white, 0, 1.36, 0);
    part(k.body, 0.12, 0.34, 0.04, red, -0.14, 1.14, 0.2);
    part(k.body, 0.13, 0.03, 0.05, white, -0.14, 1.05, 0.2);
  },
  backpack: (k) => {
    const dark = paint("#b8501f");
    part(k.body, 0.42, 0.44, 0.16, paint("#ff7a45"), 0, 1.04, -0.24);
    part(k.body, 0.3, 0.16, 0.04, dark, 0, 0.92, -0.33);
    part(k.body, 0.42, 0.08, 0.18, dark, 0, 1.24, -0.24);
    straps(k);
  },
  cape: (k) => {
    const p = pivot(k.body, 0, 1.33, -0.19);
    part(p, 0.56, 0.9, 0.04, paint("#e5383b"), 0, -0.45, 0);
    part(k.body, 0.6, 0.06, 0.1, paint("#ffd23f"), 0, 1.33, -0.15);
    k.fx.cape = p;
  },
  wings: (k) => {
    const white = paint(C.white);
    const tip = paint("#9fdcff");
    for (const s of [-1, 1]) {
      const p = pivot(k.body, s * 0.06, 1.15, -0.19);
      part(p, 0.3, 0.14, 0.04, white, s * 0.16, 0.05, 0);
      part(p, 0.34, 0.12, 0.04, white, s * 0.28, -0.07, 0);
      part(p, 0.26, 0.1, 0.04, tip, s * 0.38, -0.18, 0);
      p.userData.side = s;
      k.fx.wings.push(p);
    }
  },
  jetpack: (k) => {
    const metal = paint("#c9d3dc");
    for (const s of [-1, 1]) {
      const x = s * 0.1;
      part(k.body, 0.16, 0.42, 0.16, metal, x, 1.06, -0.25);
      part(k.body, 0.17, 0.06, 0.17, paint("#e5383b"), x, 1.29, -0.25);
      part(k.body, 0.1, 0.08, 0.1, paint("#2b2f36"), x, 0.81, -0.25);
      const f = pivot(k.body, x, 0.77, -0.25);
      part(f, 0.07, 0.14, 0.07, paint("#ffb020", "#ff7a00"), 0, -0.07, 0);
      k.fx.flames.push(f);
    }
    straps(k);
  },
  fairy: (k) =>
    wingPair(k, ["..aaaa", ".aawwa", "aawwwa", ".aaaa.", "..bbb.", ".bbwb.", "..bb.."], { a: paint("#bfe9ff", "#3aa9d8", 0.6), b: paint("#ffc2e6", "#e0409f", 0.6), w: paint(C.white, "#ffffff", 0.7) }, 0.07),
  butterfly: (k) =>
    wingPair(k, ["aaaaa.", "aakaaa", "aaaay.", ".aaaa.", "..bbb.", ".bbkb.", "..bb.."], { a: k.acc, b: k.acc2, k: paint(C.dark), y: paint(C.yellow) }, 0.075),
  dragon: (k) => wingPair(k, ["....dd", "...ddd", "..dddd", ".ddmdd", "dd.m.d", "d..m.."], { d: paint("#7c4dff"), m: paint("#4a2aa0") }, 0.075, 1.18),
  bunnypack: (k) => {
    const w = paint("#fbfbff");
    part(k.body, 0.4, 0.42, 0.16, w, 0, 1.04, -0.24);
    for (const x of [-0.1, 0.1]) {
      part(k.body, 0.08, 0.22, 0.06, w, x, 1.36, -0.24);
      part(k.body, 0.04, 0.16, 0.065, k.acc, x, 1.36, -0.24);
      part(k.body, 0.04, 0.04, 0.02, paint(C.dark), x * 0.8, 1.08, -0.33);
    }
    part(k.body, 0.05, 0.04, 0.02, paint(C.blush), 0, 1.02, -0.33);
    straps(k, "#ff9fd1");
  },
  guitar: (k) => {
    const wood = paint("#c8562a");
    part(k.body, 0.34, 0.26, 0.1, wood, 0.04, 0.9, -0.24);
    part(k.body, 0.26, 0.2, 0.1, wood, 0.04, 1.1, -0.24);
    part(k.body, 0.08, 0.08, 0.02, paint(C.dark), 0.04, 0.98, -0.3);
    const neck = part(k.body, 0.06, 0.5, 0.05, paint("#5a3a22"), -0.08, 1.38, -0.24);
    neck.rotation.z = 0.35;
    const strap = part(k.body, 0.05, 0.8, 0.36, paint(C.dark), 0, 1.04, 0);
    strap.rotation.z = -0.62;
  },
  skateboard: (k) => {
    part(k.body, 0.24, 0.72, 0.04, k.acc, 0, 1.0, -0.22);
    for (const y of [0.74, 1.26]) part(k.body, 0.2, 0.05, 0.08, paint(C.dark), 0, y, -0.27);
    straps(k);
  },
  bigbow: (k) => pix(k.body, ["aaa...aaa", "aaaa.aaaa", "aaaakaaaa", "aaaa.aaaa", "aaa...aaa", "...a.a...", "..a...a.."], 0.05, { a: k.acc, k: k.acc2 }, 0, 0.92, -0.2, { d: 0.06 }),
  cattail: (k) => {
    const p = pivot(k.body, 0, 0.8, -0.18);
    [[0, -0.05, -0.08], [0, -0.04, -0.18], [0, 0.04, -0.26], [0, 0.14, -0.3], [0, 0.25, -0.3]].forEach(([x, y, z]) => H(k, 0.07, 0.11, 0.1, x, y, z, p));
    k.fx.swing.push(p);
  },
  dinotail: (k) => {
    const g = paint("#4cbf5a");
    const p = pivot(k.body, 0, 0.82, -0.18);
    [0.24, 0.2, 0.15, 0.1].forEach((s, i) => {
      part(p, s, s * 0.8, 0.14, g, 0, -0.04 - i * 0.05, -0.06 - i * 0.12);
      part(p, 0.03, 0.06, 0.05, paint("#fff1c4"), 0, -0.04 - i * 0.05 + s * 0.45, -0.06 - i * 0.12);
    });
    k.fx.swing.push(p);
  },
  shell: (k) => {
    part(k.body, 0.5, 0.52, 0.14, paint("#3c8f3a"), 0, 1.03, -0.24);
    pix(k.body, [".y.y.", "y.y.y", ".y.y."], 0.09, { y: paint("#9ad67a") }, 0, 1.03, -0.32);
    straps(k, "#5a3a22");
  },
};

const HELD: Record<Held, (k: Kit) => void> = {
  none: () => {},
  wrench: ({ armR: a }) => {
    const m = paint("#9aa7b6");
    part(a, 0.05, 0.05, 0.34, m, 0, -0.56, 0.2);
    part(a, 0.16, 0.06, 0.06, m, 0, -0.56, 0.38);
    for (const s of [-1, 1]) part(a, 0.05, 0.06, 0.08, m, s * 0.055, -0.56, 0.44);
  },
  book: ({ armR: a }) => {
    part(a, 0.12, 0.3, 0.24, paint("#3d6fe0"), 0.16, -0.5, 0);
    part(a, 0.1, 0.27, 0.02, paint("#fdf6e3"), 0.16, -0.5, 0.12);
  },
  balloon: (k) => {
    // tied at the right hand; it floats beside the body so walking doesn't fling it about
    const p = pivot(k.body, 0.42, 0.78, 0.1);
    const red = paint("#ff5c8a");
    part(p, 0.015, 1.1, 0.015, paint(C.white), 0, 0.55, 0);
    part(p, 0.06, 0.05, 0.06, red, 0, 1.12, 0);
    part(p, 0.3, 0.34, 0.3, red, 0, 1.3, 0);
    k.fx.balloon = p;
  },
  wand: ({ armR: a }) => {
    part(a, 0.03, 0.03, 0.34, paint("#fbfbff"), 0, -0.56, 0.18);
    pix(a, ICONS.star, 0.03, { y: paint("#ffe680", "#ffd23f") }, 0, -0.56, 0.37, { plane: "x" });
  },
  brush: (k) => {
    part(k.armR, 0.03, 0.03, 0.3, paint("#c99a63"), 0, -0.56, 0.16);
    part(k.armR, 0.05, 0.05, 0.06, paint("#c9d3dc"), 0, -0.56, 0.33);
    part(k.armR, 0.06, 0.06, 0.08, k.acc, 0, -0.56, 0.39);
  },
  mic: ({ armR: a }) => {
    part(a, 0.05, 0.05, 0.2, paint("#2b2f36"), 0, -0.56, 0.12);
    part(a, 0.09, 0.09, 0.09, paint("#c9d3dc"), 0, -0.56, 0.26);
  },
  flowers: (k) => {
    const a = k.armR;
    part(a, 0.1, 0.18, 0.1, k.acc, 0, -0.58, 0.12);
    for (const [x, z, c] of [[-0.04, 0.1, C.white], [0.04, 0.14, C.yellow], [0, 0.08, "#ff9fd1"], [0.03, 0.06, "#e5383b"]] as const) {
      part(a, 0.015, 0.14, 0.015, paint(C.green), x, -0.42, z);
      part(a, 0.07, 0.07, 0.07, paint(c), x, -0.34, z);
    }
  },
  icecream: ({ armR: a }) => {
    [0.08, 0.06, 0.04].forEach((s, i) => part(a, s, 0.06, s, paint("#e3b46a"), 0, -0.6 + i * 0.06 + 0.06, 0.14));
    part(a, 0.11, 0.09, 0.11, paint("#ffb3d1"), 0, -0.4, 0.14);
    part(a, 0.1, 0.08, 0.1, paint("#a8f0d0"), 0, -0.32, 0.14);
    part(a, 0.035, 0.035, 0.035, paint("#e5383b"), 0, -0.26, 0.14);
  },
  tablet: (k) => {
    part(k.armR, 0.03, 0.28, 0.2, paint("#2b2f36"), 0.12, -0.5, 0.06);
    part(k.armR, 0.01, 0.24, 0.16, paint("#5fd3ff", "#1aa9c0"), 0.137, -0.5, 0.06);
  },
  ball: ({ armR: a }) => {
    part(a, 0.22, 0.22, 0.22, paint("#ff8a1f"), 0.08, -0.62, 0.08);
    part(a, 0.225, 0.015, 0.225, paint(C.dark), 0.08, -0.62, 0.08);
    part(a, 0.015, 0.225, 0.225, paint(C.dark), 0.08, -0.62, 0.08);
  },
  telescope: ({ armR: a }) => {
    [0.1, 0.08, 0.06].forEach((s, i) => part(a, s, s, 0.16, paint(i % 2 ? "#e0b040" : "#9a6b3f"), 0, -0.56, 0.1 + i * 0.14));
  },
  lantern: ({ armR: a }) => {
    part(a, 0.02, 0.02, 0.3, paint("#5a3a22"), 0, -0.56, 0.16);
    part(a, 0.01, 0.12, 0.01, paint(C.dark), 0, -0.62, 0.3);
    part(a, 0.18, 0.2, 0.18, paint("#ff4d4d", "#e5383b"), 0, -0.78, 0.3);
    for (const y of [-0.67, -0.89]) part(a, 0.14, 0.03, 0.14, paint(C.gold), 0, y, 0.3);
  },
  teddy: ({ armR: a }) => {
    const b = paint("#b07a45");
    part(a, 0.16, 0.18, 0.14, b, 0.04, -0.6, 0.14);
    part(a, 0.14, 0.12, 0.12, b, 0.04, -0.44, 0.14);
    for (const x of [-0.03, 0.11]) part(a, 0.05, 0.05, 0.04, b, x, -0.37, 0.14);
    part(a, 0.05, 0.04, 0.02, paint("#e9c99a"), 0.04, -0.46, 0.205);
    for (const x of [0.01, 0.07]) part(a, 0.02, 0.02, 0.02, paint(C.dark), x, -0.42, 0.205);
  },
  umbrella: (k) => {
    const a = k.armR;
    part(a, 0.025, 1.0, 0.025, paint(C.dark), 0, -0.1, 0.14);
    part(a, 0.9, 0.06, 0.9, k.acc, -0.25, 0.42, 0.14);
    part(a, 0.6, 0.06, 0.6, k.acc2, -0.25, 0.48, 0.14);
    part(a, 0.04, 0.08, 0.04, paint(C.dark), -0.25, 0.54, 0.14);
  },
  flag: ({ armR: a }) => {
    part(a, 0.025, 0.9, 0.025, paint("#c9d3dc"), 0, -0.2, 0.14);
    part(a, 0.02, 0.24, 0.34, paint("#ff8a1f"), 0, 0.12, 0.32);
    pix(a, ["..w", ".w.", "www", ".w.", "w.."], 0.035, { w: paint(C.white) }, 0.014, 0.12, 0.32, { plane: "z" });
  },
  magnifier: ({ armR: a }) => {
    part(a, 0.04, 0.04, 0.2, paint("#5a3a22"), 0, -0.56, 0.12);
    for (const [y, z, w, h] of [[-0.56, 0.36, 0.03, 0.16], [-0.56, 0.24, 0.03, 0.03]] as const) part(a, w, h, w, paint(C.gold), 0, y, z);
    part(a, 0.03, 0.16, 0.03, paint(C.gold), 0, -0.48, 0.3);
    part(a, 0.03, 0.16, 0.03, paint(C.gold), 0, -0.64, 0.3);
    part(a, 0.02, 0.12, 0.12, paint("#bfe9ff", undefined, 0.5), 0, -0.56, 0.3);
  },
  doctorkit: ({ armR: a }) => {
    part(a, 0.12, 0.2, 0.28, paint("#fbfbff"), 0.12, -0.66, 0.04);
    part(a, 0.04, 0.04, 0.12, paint(C.dark), 0.12, -0.54, 0.04);
    pix(a, ICONS.tiny_heart, 0.04, { r: paint("#ff4f7b") }, 0.185, -0.66, 0.04, { plane: "z" });
  },
};

// ---------------------------------------------------------------- pets

/** A pet friend that stays by the avatar's side (a hinge on the avatar, so it follows everywhere). */
const PETS: Record<Pet, (k: Kit) => void> = {
  none: () => {},
  cat: (k) => {
    const p = petBase(k);
    const o = paint("#f29a3a");
    part(p, 0.18, 0.16, 0.34, o, 0, 0.16, 0);
    part(p, 0.2, 0.18, 0.18, o, 0, 0.3, 0.2);
    for (const x of [-0.06, 0.06]) {
      part(p, 0.05, 0.06, 0.04, o, x, 0.42, 0.2);
      part(p, 0.03, 0.03, 0.02, paint(C.dark), x * 0.9, 0.32, 0.3);
    }
    part(p, 0.03, 0.02, 0.02, paint(C.blush), 0, 0.28, 0.3);
    for (const z of [-0.06, 0.06]) part(p, 0.185, 0.02, 0.04, paint("#c8701e"), 0, 0.22, z);
    const t = pivot(p, 0, 0.2, -0.17);
    part(t, 0.05, 0.24, 0.05, o, 0, 0.12, -0.02);
    k.fx.petParts.push(t);
    legs4(p, o, 0.06, 0.12);
  },
  dog: (k) => {
    const p = petBase(k);
    const b = paint("#b07a45");
    part(p, 0.2, 0.18, 0.36, b, 0, 0.17, 0);
    part(p, 0.2, 0.2, 0.2, b, 0, 0.33, 0.2);
    part(p, 0.12, 0.08, 0.1, paint("#e9c99a"), 0, 0.29, 0.33);
    part(p, 0.04, 0.03, 0.02, paint(C.dark), 0, 0.32, 0.385);
    for (const s of [-1, 1]) {
      part(p, 0.04, 0.14, 0.08, paint("#7a4e2d"), s * 0.12, 0.33, 0.18);
      part(p, 0.03, 0.03, 0.02, paint(C.dark), s * 0.05, 0.37, 0.305);
    }
    part(p, 0.21, 0.04, 0.06, k.acc, 0, 0.25, 0.14);
    const t = pivot(p, 0, 0.24, -0.18);
    part(t, 0.05, 0.16, 0.05, b, 0, 0.07, -0.03);
    k.fx.petParts.push(t);
    legs4(p, b, 0.07, 0.13);
  },
  robo: (k) => {
    const p = petBase(k);
    const m = paint("#c9d3dc");
    part(p, 0.26, 0.2, 0.24, m, 0, 0.18, 0);
    part(p, 0.2, 0.08, 0.02, paint("#16243a"), 0, 0.2, 0.125);
    for (const x of [-0.05, 0.05]) part(p, 0.04, 0.04, 0.02, paint("#26e6ff", "#26e6ff"), x, 0.2, 0.135);
    part(p, 0.02, 0.12, 0.02, paint(C.steel), 0, 0.34, 0);
    part(p, 0.06, 0.06, 0.06, k.acc, 0, 0.42, 0);
    for (const x of [-0.14, 0.14]) part(p, 0.04, 0.08, 0.08, paint(C.dark), x, 0.05, 0);
  },
  bird: (k) => {
    const p = petBase(k, true);
    const b = paint("#29a8e8");
    part(p, 0.14, 0.14, 0.18, b, 0, 0, 0);
    part(p, 0.12, 0.12, 0.12, b, 0, 0.1, 0.08);
    part(p, 0.04, 0.03, 0.06, paint(C.yellow), 0, 0.09, 0.17);
    for (const x of [-0.04, 0.04]) part(p, 0.02, 0.02, 0.02, paint(C.dark), x, 0.12, 0.145);
    for (const s of [-1, 1]) {
      const w = pivot(p, s * 0.07, 0.02, 0);
      part(w, 0.14, 0.03, 0.12, paint("#1f86bd"), s * 0.07, 0, 0);
      w.userData.side = s;
      k.fx.petParts.push(w);
    }
  },
  bunny: (k) => {
    const p = petBase(k);
    const w = paint("#fbfbff");
    part(p, 0.2, 0.18, 0.26, w, 0, 0.12, 0);
    part(p, 0.16, 0.16, 0.16, w, 0, 0.26, 0.12);
    for (const x of [-0.04, 0.04]) {
      part(p, 0.04, 0.18, 0.04, w, x, 0.42, 0.1);
      part(p, 0.02, 0.12, 0.045, paint(C.blush), x, 0.42, 0.1);
      part(p, 0.025, 0.025, 0.02, paint(C.dark), x, 0.28, 0.2);
    }
    part(p, 0.08, 0.08, 0.06, w, 0, 0.14, -0.15);
  },
  turtle: (k) => {
    const p = petBase(k);
    part(p, 0.28, 0.12, 0.32, paint("#3c8f3a"), 0, 0.12, 0);
    pix(p, [".y.", "y.y", ".y."], 0.07, { y: paint("#9ad67a") }, 0, 0.185, 0, { d: 0.2 });
    part(p, 0.1, 0.09, 0.1, paint("#7dcf6a"), 0, 0.1, 0.2);
    for (const x of [-0.025, 0.025]) part(p, 0.02, 0.02, 0.02, paint(C.dark), x, 0.12, 0.25);
    legs4(p, paint("#7dcf6a"), 0.06, 0.1);
  },
  hamster: (k) => {
    const p = petBase(k);
    part(p, 0.2, 0.16, 0.22, paint("#e9b06a"), 0, 0.09, 0);
    part(p, 0.14, 0.08, 0.04, paint("#fff1dc"), 0, 0.08, 0.11);
    for (const x of [-0.06, 0.06]) {
      part(p, 0.05, 0.04, 0.03, paint("#e9b06a"), x, 0.19, 0.04);
      part(p, 0.025, 0.025, 0.02, paint(C.dark), x * 0.7, 0.13, 0.115);
    }
  },
  owl: (k) => {
    // sits on the avatar's left shoulder
    const p = pivot(k.body, -0.3, 1.38, -0.02);
    k.fx.pet = p;
    const b = paint("#8a6a4a");
    part(p, 0.16, 0.2, 0.14, b, 0, 0.1, 0);
    for (const x of [-0.04, 0.04]) {
      part(p, 0.06, 0.06, 0.02, paint(C.white), x, 0.14, 0.075);
      part(p, 0.03, 0.03, 0.02, paint(C.yellow), x, 0.14, 0.08);
      part(p, 0.04, 0.05, 0.03, b, x * 1.5, 0.22, 0);
    }
    part(p, 0.03, 0.03, 0.03, paint("#e8742a"), 0, 0.1, 0.08);
  },
  fish: (k) => {
    const p = petBase(k, true);
    part(p, 0.3, 0.26, 0.3, paint("#bfe9ff", undefined, 0.35), 0, 0, 0);
    part(p, 0.28, 0.05, 0.28, paint("#e3c79a"), 0, -0.1, 0);
    const f = pivot(p, 0, 0.02, 0);
    part(f, 0.05, 0.07, 0.12, paint("#ff8a1f"), 0, 0, 0);
    part(f, 0.02, 0.06, 0.05, paint("#ffb020"), 0, 0, -0.08);
    k.fx.petParts.push(f);
  },
  dragon: (k) => {
    const p = petBase(k, true);
    const g = paint("#5fc46a");
    part(p, 0.16, 0.16, 0.24, g, 0, 0, 0);
    part(p, 0.14, 0.14, 0.14, g, 0, 0.12, 0.14);
    part(p, 0.1, 0.06, 0.08, paint("#fff1c4"), 0, 0.08, 0.22);
    for (const x of [-0.04, 0.04]) {
      part(p, 0.025, 0.025, 0.02, paint(C.dark), x, 0.15, 0.215);
      part(p, 0.03, 0.06, 0.03, paint("#fff1c4"), x, 0.22, 0.12);
    }
    part(p, 0.05, 0.05, 0.14, g, 0, -0.02, -0.18);
    for (const s of [-1, 1]) {
      const w = pivot(p, s * 0.08, 0.06, 0);
      pix(w, ["..dd", ".ddd", "dddd"], 0.04, { d: paint("#8e4fe0") }, s * 0.09, 0, 0, { flip: s < 0 });
      w.userData.side = s;
      k.fx.petParts.push(w);
    }
  },
};
function petBase(k: Kit, fly = false): THREE.Group {
  const p = pivot(k.root, -0.62, fly ? 1.15 : 0, 0.28);
  k.fx.pet = p;
  k.fx.petFly = fly;
  return p;
}
function legs4(p: THREE.Object3D, mat: THREE.Material, w: number, h: number) {
  for (const x of [-0.06, 0.06]) for (const z of [-0.1, 0.1]) part(p, w * 0.7, h, w * 0.7, mat, x, h / 2, z);
}

// ---------------------------------------------------------------- dressing up

const pick = <T extends string>(table: Record<T, (k: Kit) => void>, id: string, fallback: T) => table[(Object.hasOwn(table, id) ? id : fallback) as T];

/** Puts the whole look on (the head box and the body groups are already there). */
export function dress(k: Kit) {
  const l = k.l;
  pick(TOPS, l.top, "tee")(k);
  if (!NO_FABRIC.has(l.top)) pick(FABRIC, l.fabric, "plain")(k);
  pick(BOTTOMS, l.bottom, "pants")(k);
  pick(SHOES, l.shoeStyle, "trainers")(k);
  pick(EYES, l.eyeStyle, "dots")(k);
  pick(FACES, l.face, "smile")(k);
  pick(STICKERS, l.sticker, "none")(k);
  if (!k.hideHair) {
    pick(HAIR, l.hairStyle, "short")(k);
    pick(HAIR_FXS, l.hairFx, "none")(k);
    pick(CLIPS, l.clip, "none")(k);
    if (!k.covered || l.band === "sweatband" || l.band === "halo") pick(BANDS, l.band, "none")(k);
  }
  pick(GLASSES, l.glasses, "none")(k);
  pick(EARS, l.ears, "none")(k);
  pick(HATS, l.hat, "none")(k);
  pick(NECKS, l.neck, "none")(k);
  pick(WRISTS, l.wrist, "none")(k);
  pick(BACKS, l.back, "none")(k);
  pick(HELD, l.held, "none")(k);
  pick(PETS, l.pet, "none")(k);
}

/** Style ids each table draws (the verify script checks every catalogue id has a renderer). */
export const RENDERERS: Record<string, readonly string[]> = {
  top: Object.keys(TOPS),
  fabric: Object.keys(FABRIC),
  bottom: Object.keys(BOTTOMS),
  shoeStyle: Object.keys(SHOES),
  eyeStyle: Object.keys(EYES),
  face: Object.keys(FACES),
  sticker: Object.keys(STICKERS),
  hairStyle: Object.keys(HAIR),
  hairFx: Object.keys(HAIR_FXS),
  clip: Object.keys(CLIPS),
  band: Object.keys(BANDS),
  glasses: Object.keys(GLASSES),
  ears: Object.keys(EARS),
  hat: Object.keys(HATS),
  neck: Object.keys(NECKS),
  wrist: Object.keys(WRISTS),
  back: Object.keys(BACKS),
  held: Object.keys(HELD),
  pet: Object.keys(PETS),
};
