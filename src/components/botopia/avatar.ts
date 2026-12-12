// Botopia models: the child's blocky avatar (every Avatar Studio style, built from boxes), Nano the
// robot, and the Avatar Studio's small turntable preview.
// Relative imports only: the verify script builds avatars in Node (no WebGL is needed for that).

import * as THREE from "three";
import {
  type Back,
  type Bottom,
  type Face,
  type HairStyle,
  type Hat,
  type Held,
  type Look,
  type Top,
  DEFAULT_LOOK,
  cleanLook,
} from "../../lib/botopia/looks.ts";

export const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
};
export const lamb = (c: string, emissive?: string) =>
  new THREE.MeshLambertMaterial(emissive ? { color: c, emissive, emissiveIntensity: 0.9 } : { color: c });

// ---------------------------------------------------------------- avatar parts

// Every avatar shares its box shapes and fixed-colour materials, so changing a look only makes meshes
// (nothing to leak). Disposing them (when an engine closes) is safe: three.js uploads them again.
const geos = new Map<string, THREE.BoxGeometry>();
const paints = new Map<string, THREE.MeshLambertMaterial>();

/** A shared fixed-colour material (glow = emissive colour). */
function paint(c: string, glow?: string, opacity = 1): THREE.MeshLambertMaterial {
  const k = `${c}|${glow ?? ""}|${opacity}`;
  let m = paints.get(k);
  if (!m) {
    m = new THREE.MeshLambertMaterial({ color: c, ...(glow ? { emissive: glow, emissiveIntensity: 0.9 } : {}), ...(opacity < 1 ? { transparent: true, opacity } : {}) });
    paints.set(k, m);
  }
  return m;
}

/** Adds one box to a body part. Parts are marked so the next look can take them off again. */
function part(to: THREE.Object3D, w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const k = `${w},${h},${d}`;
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

/** A hinge for parts that move on their own (wings, cape, balloon). */
function pivot(to: THREE.Object3D, x: number, y: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.userData.part = true;
  to.add(g);
  return g;
}

/** Shared paints for details. */
const C = {
  dark: "#1d2a36",
  mouth: "#b5523b",
  inner: "#5a2320",
  white: "#ffffff",
  cloth: "#f2f4f7",
  metal: "#aab6c4",
  steel: "#4a5563",
  gold: "#ffc928",
};

/** What the style builders work on: the body parts, the look's colours and the parts that move. */
interface Kit {
  l: Required<Look>;
  body: THREE.Group;
  head: THREE.Group;
  legs: THREE.Group[];
  arms: THREE.Group[];
  armR: THREE.Group;
  skin: THREE.Material;
  shirt: THREE.Material;
  shirt2: THREE.Material;
  pants: THREE.Material;
  hair: THREE.Material;
  shoes: THREE.Material;
  /** glows in the eye colour (robot armor's chest light) */
  glow: THREE.Material;
  /** a hat that covers the top of the head: tall hair stays underneath */
  covered: boolean;
  fx: Fx;
}

interface Fx {
  wings: THREE.Object3D[];
  cape: THREE.Object3D | null;
  flames: THREE.Object3D[];
  balloon: THREE.Object3D | null;
}

const sleeves = (k: Kit, mat: THREE.Material, long: boolean) => {
  for (const a of k.arms) {
    if (long) {
      part(a, 0.2, 0.5, 0.24, mat, 0, -0.22, 0);
      part(a, 0.2, 0.14, 0.24, k.skin, 0, -0.53, 0);
    } else {
      part(a, 0.22, 0.22, 0.26, mat, 0, -0.08, 0);
      part(a, 0.2, 0.42, 0.24, k.skin, 0, -0.39, 0);
    }
  }
};
const torso = (k: Kit, mat: THREE.Material) => part(k.body, 0.58, 0.62, 0.32, mat, 0, 1.03, 0);
// the front of the torso is at z = 0.16: thin details sit at z = 0.17
const FRONT = 0.17;

const TOPS: Record<Top, (k: Kit) => void> = {
  tee: (k) => {
    torso(k, k.shirt);
    sleeves(k, k.shirt, false);
    part(k.body, 0.2, 0.04, 0.02, k.shirt2, 0, 1.31, FRONT);
  },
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
};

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
};

// The head spans x ±0.23, y 0..0.44, z ±0.22 (the face is at z = 0.22).
const capHair = (k: Kit, fringe = true) => {
  part(k.head, 0.48, 0.1, 0.48, k.hair, 0, 0.47, 0);
  part(k.head, 0.48, 0.3, 0.08, k.hair, 0, 0.3, -0.22);
  for (const s of [-1, 1]) part(k.head, 0.04, 0.22, 0.3, k.hair, s * 0.24, 0.32, -0.06);
  if (fringe) part(k.head, 0.48, 0.06, 0.04, k.hair, 0, 0.4, 0.22);
};
const buzzHair = (k: Kit) => {
  part(k.head, 0.47, 0.05, 0.46, k.hair, 0, 0.45, 0);
  part(k.head, 0.47, 0.2, 0.03, k.hair, 0, 0.34, -0.225);
  for (const s of [-1, 1]) part(k.head, 0.03, 0.12, 0.3, k.hair, s * 0.235, 0.38, -0.05);
};

const HAIR: Record<HairStyle, (k: Kit) => void> = {
  short: (k) => capHair(k),
  buzz: buzzHair,
  spiky: (k) => {
    capHair(k);
    if (k.covered) return;
    for (const [x, z, h] of [[-0.15, -0.1, 0.16], [0, 0.05, 0.2], [0.15, -0.1, 0.14], [-0.08, 0.15, 0.12], [0.1, 0.13, 0.15], [0, -0.16, 0.13]])
      part(k.head, 0.12, h, 0.12, k.hair, x, 0.52 + h / 2, z);
  },
  long: (k) => {
    capHair(k);
    part(k.head, 0.48, 0.66, 0.1, k.hair, 0, 0.17, -0.22);
    for (const s of [-1, 1]) part(k.head, 0.05, 0.5, 0.34, k.hair, s * 0.25, 0.2, -0.04);
  },
  bun: (k) => {
    capHair(k);
    // under a hat the bun sits low at the back
    const [y, z] = k.covered ? [0.3, -0.3] : [0.62, -0.08];
    part(k.head, 0.22, 0.2, 0.22, k.hair, 0, y, z);
    if (!k.covered) part(k.head, 0.24, 0.04, 0.24, paint("#ff5ca8"), 0, 0.54, z);
  },
  curly: (k) => {
    part(k.head, 0.5, 0.12, 0.5, k.hair, 0, 0.48, 0);
    part(k.head, 0.5, 0.36, 0.1, k.hair, 0, 0.27, -0.22);
    for (const x of [-0.16, 0, 0.16]) part(k.head, 0.14, 0.14, 0.14, k.hair, x, 0.43, 0.2);
    for (const s of [-1, 1]) for (const z of [-0.12, 0.08]) part(k.head, 0.14, 0.14, 0.14, k.hair, s * 0.23, 0.38, z);
    if (!k.covered) for (const [x, z] of [[-0.12, -0.08], [0.12, 0.05], [0, -0.18], [0.02, 0.12]]) part(k.head, 0.15, 0.13, 0.15, k.hair, x, 0.58, z);
  },
  mohawk: (k) => {
    buzzHair(k);
    if (k.covered) return;
    part(k.head, 0.1, 0.18, 0.5, k.hair, 0, 0.56, -0.01);
    part(k.head, 0.1, 0.1, 0.08, k.hair, 0, 0.62, 0.22);
  },
};

const FACE_Z = 0.23;
const eyes = (k: Kit) => {
  for (const s of [-1, 1]) part(k.head, 0.07, 0.08, 0.02, paint(C.dark), s * 0.1, 0.25, FACE_Z);
};
const smile = (k: Kit, x = 0) => {
  const m = paint(C.mouth);
  part(k.head, 0.14, 0.03, 0.02, m, x, 0.12, FACE_Z);
  for (const s of [-1, 1]) part(k.head, 0.03, 0.03, 0.02, m, x + s * 0.085, 0.14, FACE_Z);
};
const templeArms = (k: Kit) => {
  for (const s of [-1, 1]) part(k.head, 0.02, 0.03, 0.2, paint(C.dark), s * 0.235, 0.27, 0.12);
};

const FACES: Record<Face, (k: Kit) => void> = {
  smile: (k) => {
    eyes(k);
    smile(k);
  },
  grin: (k) => {
    eyes(k);
    part(k.head, 0.22, 0.09, 0.02, paint(C.inner), 0, 0.12, FACE_Z);
    part(k.head, 0.2, 0.03, 0.02, paint(C.white), 0, 0.15, FACE_Z + 0.005);
  },
  freckles: (k) => {
    eyes(k);
    smile(k);
    for (const s of [-1, 1]) for (const [x, y] of [[0.14, 0.17], [0.1, 0.15], [0.16, 0.14]]) part(k.head, 0.03, 0.03, 0.02, paint("#b5713f"), s * x, y, FACE_Z);
  },
  sleepy: (k) => {
    for (const s of [-1, 1]) {
      part(k.head, 0.09, 0.025, 0.02, paint(C.dark), s * 0.1, 0.24, FACE_Z);
      part(k.head, 0.06, 0.03, 0.02, paint("#ff9aa8"), s * 0.15, 0.16, FACE_Z);
    }
    part(k.head, 0.06, 0.05, 0.02, paint(C.mouth), 0, 0.12, FACE_Z);
  },
  glasses: (k) => {
    for (const s of [-1, 1]) {
      part(k.head, 0.15, 0.13, 0.02, paint(C.dark), s * 0.1, 0.25, FACE_Z);
      part(k.head, 0.11, 0.09, 0.02, paint("#bfe9ff"), s * 0.1, 0.25, FACE_Z + 0.005);
      part(k.head, 0.04, 0.05, 0.02, paint(C.dark), s * 0.1, 0.25, FACE_Z + 0.01);
    }
    part(k.head, 0.06, 0.02, 0.02, paint(C.dark), 0, 0.27, FACE_Z);
    templeArms(k);
    smile(k);
  },
  stars: (k) => {
    const g = paint("#ffd23f", "#ffb020");
    for (const s of [-1, 1]) {
      part(k.head, 0.04, 0.13, 0.02, g, s * 0.1, 0.25, FACE_Z);
      part(k.head, 0.13, 0.04, 0.02, g, s * 0.1, 0.25, FACE_Z + 0.004);
    }
    part(k.head, 0.1, 0.07, 0.02, paint(C.inner), 0, 0.12, FACE_Z);
  },
  shades: (k) => {
    part(k.head, 0.44, 0.1, 0.02, paint("#14181f"), 0, 0.26, FACE_Z);
    for (const s of [-1, 1]) part(k.head, 0.05, 0.03, 0.02, paint("#6b7a88"), s * 0.13, 0.28, FACE_Z + 0.005);
    templeArms(k);
    part(k.head, 0.12, 0.03, 0.02, paint(C.mouth), 0.03, 0.12, FACE_Z);
    part(k.head, 0.03, 0.03, 0.02, paint(C.mouth), 0.1, 0.14, FACE_Z);
  },
};

/** Hats that cover the top of the head. */
const COVERING: ReadonlySet<string> = new Set<Hat>(["helmet", "cap", "beanie", "antenna", "crown"]);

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
};

// The back of the torso is at z = -0.16.
const straps = (k: Kit) => {
  for (const s of [-1, 1]) part(k.body, 0.06, 0.5, 0.02, paint("#2b2f36"), s * 0.17, 1.07, FRONT);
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
};

const pick = <T extends string>(table: Record<T, (k: Kit) => void>, id: string, fallback: T) => table[(Object.hasOwn(table, id) ? id : fallback) as T];

export class Blocky {
  root = new THREE.Group();
  private body = new THREE.Group();
  private legL = new THREE.Group();
  private legR = new THREE.Group();
  private armL = new THREE.Group();
  private armR = new THREE.Group();
  private head = new THREE.Group();
  // this avatar's own colours (the rest are shared paints)
  private skin = lamb(DEFAULT_LOOK.skin);
  private shirt = lamb(DEFAULT_LOOK.shirt);
  private shirt2 = lamb(DEFAULT_LOOK.shirt);
  private pants = lamb(DEFAULT_LOOK.pants);
  private hair = lamb(DEFAULT_LOOK.hair);
  private shoes = lamb(DEFAULT_LOOK.shoes);
  private glow = lamb(DEFAULT_LOOK.eyes, DEFAULT_LOOK.eyes);
  private fx: Fx = { wings: [], cape: null, flames: [], balloon: null };
  private phase = 0;
  private t = 0;
  constructor() {
    this.legL.position.set(-0.14, 0.72, 0);
    this.legR.position.set(0.14, 0.72, 0);
    this.armL.position.set(-0.4, 1.3, 0);
    this.armR.position.set(0.4, 1.3, 0);
    this.head.position.set(0, 1.34, 0);
    this.body.add(this.legL, this.legR, this.armL, this.armR, this.head);
    this.root.add(this.body);
    this.setLook(DEFAULT_LOOK);
  }
  /** Rebuilds every style part (cheap: shapes and fixed paints are shared). */
  setLook(look: Look) {
    const l = cleanLook(look);
    this.skin.color.set(l.skin);
    this.shirt.color.set(l.shirt);
    this.shirt2.color.set(l.shirt).offsetHSL(0, 0, -0.12);
    this.pants.color.set(l.pants);
    this.hair.color.set(l.hair);
    this.shoes.color.set(l.shoes);
    this.glow.color.set(l.eyes);
    this.glow.emissive.set(l.eyes);
    for (const g of [this.body, this.legL, this.legR, this.armL, this.armR, this.head])
      for (const c of [...g.children]) if (c.userData.part) g.remove(c);
    this.fx = { wings: [], cape: null, flames: [], balloon: null };
    const k: Kit = {
      l,
      body: this.body,
      head: this.head,
      legs: [this.legL, this.legR],
      arms: [this.armL, this.armR],
      armR: this.armR,
      skin: this.skin,
      shirt: this.shirt,
      shirt2: this.shirt2,
      pants: this.pants,
      hair: this.hair,
      shoes: this.shoes,
      glow: this.glow,
      covered: COVERING.has(l.hat),
      fx: this.fx,
    };
    pick(TOPS, l.top, "tee")(k);
    pick(BOTTOMS, l.bottom, "pants")(k);
    for (const g of k.legs) {
      part(g, 0.27, 0.12, 0.32, this.shoes, 0, -0.66, 0.02);
      part(g, 0.28, 0.04, 0.33, paint("#e9edf2"), 0, -0.7, 0.02);
    }
    part(this.head, 0.46, 0.44, 0.44, this.skin, 0, 0.22, 0);
    pick(FACES, l.face, "smile")(k);
    pick(HAIR, l.hairStyle, "short")(k);
    pick(HATS, l.hat, "none")(k);
    pick(BACKS, l.back, "none")(k);
    pick(HELD, l.held, "none")(k);
  }
  /** Meshes in this avatar (the verifier checks that changing looks doesn't pile them up). */
  partCount(): number {
    let n = 0;
    this.root.traverse((o) => (n += o.userData.part && (o as THREE.Mesh).isMesh ? 1 : 0));
    return n;
  }
  animate(dt: number, speed: number, airborne: boolean) {
    const moving = speed > 0.2;
    this.t += dt;
    this.phase += dt * (moving ? 10 : 0);
    const a = airborne ? 0.5 : moving ? Math.sin(this.phase) * 0.7 : this.legL.rotation.x * 0.8;
    this.legL.rotation.x = a;
    this.legR.rotation.x = airborne ? -0.3 : -a;
    this.armL.rotation.x = airborne ? -2.4 : -a * 0.9;
    this.armR.rotation.x = airborne ? -2.4 : a * 0.9;
    const t = this.t;
    const fx = this.fx;
    for (const w of fx.wings) w.rotation.y = w.userData.side * (0.45 + Math.sin(t * (airborne ? 14 : 3)) * 0.2);
    if (fx.cape) fx.cape.rotation.x += ((moving || airborne ? 0.5 + Math.sin(t * 9) * 0.06 : 0.06) - fx.cape.rotation.x) * Math.min(1, dt * 6);
    fx.flames.forEach((f, i) => (f.scale.y = (airborne ? 1.8 : 1) * (0.75 + Math.sin(t * 30 + i * 2) * 0.25)));
    if (fx.balloon) fx.balloon.rotation.z = Math.sin(t * 1.5) * 0.08;
  }
  /** Frees this avatar's own colours (shared shapes and paints stay for other avatars). */
  dispose() {
    for (const m of [this.skin, this.shirt, this.shirt2, this.pants, this.hair, this.shoes, this.glow]) m.dispose();
  }
}

// ---------------------------------------------------------------- Nano

export class NanoBot {
  root = new THREE.Group();
  private paint = lamb("#d8e4ef");
  private paint2 = lamb("#c4d3e1");
  private eye = new THREE.MeshLambertMaterial({ color: "#26e6ff", emissive: "#26e6ff", emissiveIntensity: 1 });
  inner = new THREE.Group();
  private partsG = new THREE.Group();
  rotors: THREE.Object3D[] = [];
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
    i.add(this.partsG);
    this.root.add(i);
  }
  setLook(l: Look) {
    this.paint.color.set(l.nano);
    this.paint2.color.set(l.nano).offsetHSL(0, 0, -0.06);
    this.eye.color.set(l.eyes);
    this.eye.emissive.set(l.eyes);
  }
  /** Parts Nano earns by beating each island's boss (n = islands cleared). */
  setParts(n: number) {
    const g = this.partsG;
    for (const c of [...g.children]) g.remove(c);
    this.rotors = [];
    const gold = lamb("#ffc928", "#b88a00");
    const dark = lamb("#2b2f36");
    if (n >= 1) for (const x of [-0.39, 0.39]) for (const z of [-0.16, 0.16]) g.add(box(0.02, 0.12, 0.12, gold, x, 0.12, z));
    if (n >= 2) {
      g.add(box(0.06, 0.06, 0.3, dark, 0.38, 0.45, 0.2));
      const drill = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 8), lamb("#c9d3dc"));
      drill.rotation.x = Math.PI / 2;
      drill.position.set(0.38, 0.45, 0.45);
      g.add(drill);
    }
    if (n >= 3)
      for (const x of [-0.18, 0.18]) {
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10), lamb("#ff5c5c", "#ff2a2a"));
        s.rotation.x = Math.PI / 2;
        s.position.set(x, 0.32, 0.28);
        g.add(s);
      }
    if (n >= 4) g.add(box(0.26, 0.18, 0.03, lamb("#2ec46b", "#119a46"), 0, 0.72, -0.245));
    if (n >= 5) {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshLambertMaterial({ color: n >= 6 ? "#7ff0ff" : "#ff8ad8", emissive: n >= 6 ? "#22c7e0" : "#e0409f", emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }),
      );
      dome.position.set(0, 0.9, 0);
      g.add(dome);
    }
    if (n >= 6) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 20), gold);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, 0.92, 0);
      g.add(ring);
    }
    if (n >= 7) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 12), dark);
      sp.rotation.z = Math.PI / 2;
      sp.position.set(-0.31, 0.72, 0);
      g.add(sp, box(0.3, 0.12, 0.02, lamb("#4fc3f7", "#1f8fd0"), 0, 0.45, 0.27));
    }
    if (n >= 8)
      for (const [x, z] of [[-0.32, -0.26], [0.32, -0.26], [-0.32, 0.26], [0.32, 0.26]]) {
        g.add(box(0.04, 0.04, 0.04, dark, x, 1.0, z));
        const rot = box(0.3, 0.015, 0.05, lamb("#e8eef5"), x, 1.03, z);
        g.add(rot);
        this.rotors.push(rot);
      }
  }
}

// ---------------------------------------------------------------- Avatar Studio preview

/**
 * The Avatar Studio's live preview: a small renderer of its own with the avatar and Nano on a
 * turntable. Drag to turn it. It spins slowly until the child first touches it.
 */
export class AvatarStage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  private turn = new THREE.Group();
  private avatar = new Blocky();
  private nano = new NanoBot();
  private ro: ResizeObserver;
  private raf = 0;
  private last = 0;
  private yaw = -0.4;
  private spin = 0.35;
  private touched = false;
  private drag: { id: number; x: number } | null = null;
  private hop = 0;
  private nanoFocus = false;
  private host: HTMLElement;

  constructor(host: HTMLElement, look: Look, parts: number) {
    this.host = host;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    const el = this.renderer.domElement;
    Object.assign(el.style, { display: "block", width: "100%", height: "100%", touchAction: "none", cursor: "grab" });
    host.appendChild(el);
    this.scene.add(new THREE.HemisphereLight("#ffffff", "#8a9bb0", 2.2));
    const sun = new THREE.DirectionalLight("#fff4dc", 2);
    sun.position.set(2, 4, 3);
    this.scene.add(sun);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.16, 32), lamb("#dfe7ef"));
    stand.position.y = -0.08;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.04, 32), lamb("#ff8a1f"));
    rim.position.y = -0.14;
    this.nano.setParts(parts);
    this.turn.add(stand, rim, this.avatar.root, this.nano.root);
    this.scene.add(this.turn);
    this.camera.position.set(0, 1.3, 5.4);
    this.camera.lookAt(0, 0.95, 0);
    this.setLook(look);
    el.addEventListener("pointerdown", this.pDown);
    el.addEventListener("pointermove", this.pMove);
    el.addEventListener("pointerup", this.pUp);
    el.addEventListener("pointercancel", this.pUp);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.resize();
    this.loop();
  }

  setLook(l: Look) {
    this.avatar.setLook(l);
    this.nano.setLook(l);
    this.hop = 1;
  }

  /** Nano steps to the front while its paint and eyes are being chosen. */
  focusNano(on: boolean) {
    this.nanoFocus = on;
  }

  private resize() {
    const w = this.host.clientWidth || 1;
    const h = this.host.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private pDown = (e: PointerEvent) => {
    if (this.drag) return;
    this.drag = { id: e.pointerId, x: e.clientX };
    this.spin = 0;
    this.touched = true;
    try {
      this.renderer.domElement.setPointerCapture(e.pointerId);
    } catch {
      // capture can be refused (e.g. the finger already lifted): the control still works without it
    }
    this.renderer.domElement.style.cursor = "grabbing";
  };
  private pMove = (e: PointerEvent) => {
    const d = this.drag;
    if (!d || d.id !== e.pointerId) return;
    const turn = (e.clientX - d.x) * 0.012;
    d.x = e.clientX;
    this.yaw += turn;
    // let go while moving and it keeps turning a little
    this.spin = turn * 30;
  };
  private pUp = (e: PointerEvent) => {
    if (this.drag?.id !== e.pointerId) return;
    this.drag = null;
    this.renderer.domElement.style.cursor = "grab";
  };

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = this.last ? Math.min((now - this.last) / 1000, 0.05) : 0.016;
    this.last = now;
    if (!this.drag) {
      this.yaw += this.spin * dt;
      // after a flick it slows down and stops
      if (this.touched) this.spin *= Math.pow(0.08, dt);
    }
    this.turn.rotation.y = this.yaw;
    const a = this.avatar.root;
    const n = this.nano.root;
    const k = Math.min(1, dt * 6);
    a.position.x += ((this.nanoFocus ? -0.6 : -0.2) - a.position.x) * k;
    n.position.x += ((this.nanoFocus ? 0.25 : 0.72) - n.position.x) * k;
    n.position.z += ((this.nanoFocus ? 0.4 : 0.15) - n.position.z) * k;
    n.scale.setScalar(n.scale.x + ((this.nanoFocus ? 1.15 : 0.7) - n.scale.x) * k);
    // a little hop each time the look changes
    this.hop = Math.max(0, this.hop - dt * 3);
    a.position.y = Math.sin(this.hop * Math.PI) * 0.12;
    this.avatar.animate(dt, 0, false);
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    const el = this.renderer.domElement;
    el.removeEventListener("pointerdown", this.pDown);
    el.removeEventListener("pointermove", this.pMove);
    el.removeEventListener("pointerup", this.pUp);
    el.removeEventListener("pointercancel", this.pUp);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.geometry.dispose();
      for (const x of Array.isArray(m.material) ? m.material : [m.material]) x.dispose();
    });
    this.renderer.dispose();
    // iPad Safari allows only a few WebGL contexts: give this one back now
    this.renderer.forceContextLoss();
    el.remove();
  }
}
