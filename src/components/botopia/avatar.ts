// Botopia models: the child's blocky avatar (every Style Studio item, see wear.ts) and Nano the robot.
// Relative imports only: the verify script builds avatars in Node (no WebGL is needed for that).

import * as THREE from "three";
import { type Look, type PoseId, DEFAULT_LOOK, cleanLook } from "../../lib/botopia/looks.ts";
import { COVERING, FULL_COVER, type Fx, type Kit, dress, noFx, part } from "./wear.ts";

export const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
};
export const lamb = (c: string, emissive?: string) =>
  new THREE.MeshLambertMaterial(emissive ? { color: c, emissive, emissiveIntensity: 0.9 } : { color: c });

// ---------------------------------------------------------------- the avatar

/** A happy little move (the Style Studio plays one when something new goes on). */
export type Reaction = "spin" | "jump" | "wave";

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
  private pants2 = lamb(DEFAULT_LOOK.pants);
  private hair = lamb(DEFAULT_LOOK.hair);
  private hairHi = lamb(DEFAULT_LOOK.hair);
  private hair2 = lamb(DEFAULT_LOOK.hair2);
  private shoes = lamb(DEFAULT_LOOK.shoes);
  private acc = lamb(DEFAULT_LOOK.acc);
  private acc2 = lamb(DEFAULT_LOOK.acc);
  private iris = lamb(DEFAULT_LOOK.iris);
  private glow = lamb(DEFAULT_LOOK.eyes, DEFAULT_LOOK.eyes);
  private fx: Fx = noFx();
  private phase = 0;
  private t = 0;
  /** a pose to hold while standing still (null = relaxed) */
  pose: PoseId | null = null;
  private react = 0;
  private reactKind: Reaction = "spin";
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
    this.shirt.emissive.set(l.fabric === "shiny" ? l.shirt : "#000000").multiplyScalar(l.fabric === "shiny" ? 0.22 : 0);
    this.pants.color.set(l.pants);
    this.pants2.color.set(l.pants).offsetHSL(0, 0, 0.1);
    this.hair.color.set(l.hair);
    this.hair.emissive.set(l.hairFx === "shiny" ? l.hair : "#000000").multiplyScalar(l.hairFx === "shiny" ? 0.15 : 0);
    this.hairHi.color.set(l.hair).offsetHSL(0, 0, 0.22);
    this.hair2.color.set(l.hair2);
    this.shoes.color.set(l.shoes);
    this.acc.color.set(l.acc);
    this.acc2.color.set(l.acc).offsetHSL(0, 0, -0.14);
    this.iris.color.set(l.iris);
    this.glow.color.set(l.eyes);
    this.glow.emissive.set(l.eyes);
    for (const g of [this.root, this.body, this.legL, this.legR, this.armL, this.armR, this.head])
      for (const c of [...g.children]) if (c.userData.part) g.remove(c);
    this.fx = noFx();
    const k: Kit = {
      l,
      root: this.root,
      body: this.body,
      head: this.head,
      legs: [this.legL, this.legR],
      arms: [this.armL, this.armR],
      armR: this.armR,
      armL: this.armL,
      skin: this.skin,
      shirt: this.shirt,
      shirt2: this.shirt2,
      pants: this.pants,
      pants2: this.pants2,
      hair: this.hair,
      hairHi: this.hairHi,
      hair2: this.hair2,
      shoes: this.shoes,
      acc: this.acc,
      acc2: this.acc2,
      iris: this.iris,
      glow: this.glow,
      lower: l.fabric === "ombre" ? this.acc : this.shirt,
      covered: COVERING.has(l.hat),
      hideHair: FULL_COVER.has(l.hat),
      hairBits: [],
      hairTop: 0.52,
      hairW: 0.26,
      fx: this.fx,
    };
    part(this.head, 0.46, 0.44, 0.44, this.skin, 0, 0.22, 0);
    dress(k);
  }
  /** Meshes in this avatar (the verifier checks that changing looks doesn't pile them up). */
  partCount(): number {
    let n = 0;
    this.root.traverse((o) => (n += o.userData.part && (o as THREE.Mesh).isMesh ? 1 : 0));
    return n;
  }
  /** Plays a happy little move. */
  cheer(kind?: Reaction) {
    this.reactKind = kind ?? (["spin", "jump", "wave"] as const)[Math.floor(Math.random() * 3)];
    this.react = 1;
  }
  animate(dt: number, speed: number, airborne: boolean) {
    const moving = speed > 0.2;
    this.t += dt;
    this.phase += dt * (moving ? 10 : 0);
    const t = this.t;
    const a = airborne ? 0.5 : moving ? Math.sin(this.phase) * 0.7 : 0;
    // where each joint wants to be: walking, jumping, standing or holding a pose
    const to = {
      legLx: a,
      legRx: airborne ? -0.3 : -a,
      armLx: airborne ? -2.4 : -a * 0.9,
      armRx: airborne ? -2.4 : a * 0.9,
      armLz: 0,
      armRz: 0,
      legLz: 0,
      legRz: 0,
      headZ: 0,
      bodyZ: 0,
      bodyY: 0,
    };
    const still = !moving && !airborne;
    if (still) {
      to.bodyY = Math.sin(t * 2.2) * 0.012; // breathing
      switch (this.pose) {
        case "wave":
          to.armRz = 2.7 + Math.sin(t * 10) * 0.25;
          break;
        case "hero":
          to.armLz = -0.55;
          to.armRz = 0.55;
          to.armLx = to.armRx = 0.25;
          break;
        case "star":
          to.armLz = -2.3;
          to.armRz = 2.3;
          to.legLz = -0.3;
          to.legRz = 0.3;
          break;
        case "peace":
          to.armLz = -2.9;
          to.armRz = 2.9;
          to.bodyY = Math.abs(Math.sin(t * 6)) * 0.05;
          break;
        case "twirl":
          to.armLz = -1.3;
          to.armRz = 1.3;
          break;
        case "think":
          to.armRx = -2.0;
          to.armRz = -0.6;
          to.armLx = -0.9;
          to.armLz = 0.6;
          to.headZ = 0.15;
          break;
        case "dance":
          to.armLz = -1.4 - Math.sin(t * 6) * 0.8;
          to.armRz = 1.4 + Math.cos(t * 6) * 0.8;
          to.bodyZ = Math.sin(t * 6) * 0.08;
          to.legLx = Math.sin(t * 6) * 0.3;
          to.legRx = -Math.sin(t * 6) * 0.3;
          break;
      }
    }
    // a happy reaction plays over everything for a moment
    if (this.react > 0) {
      this.react = Math.max(0, this.react - dt * 1.4);
      const r = this.react;
      if (this.reactKind === "jump") {
        to.bodyY += Math.sin(r * Math.PI) * 0.35;
        to.armLz = -2.6;
        to.armRz = 2.6;
      } else if (this.reactKind === "wave") to.armRz = 2.7 + Math.sin(t * 14) * 0.35;
      else {
        to.armLz = -0.8;
        to.armRz = 0.8;
      }
    }
    const k = moving || airborne ? 1 : Math.min(1, dt * 9);
    const ease = (o: THREE.Object3D, ax: "x" | "z", v: number) => (o.rotation[ax] += (v - o.rotation[ax]) * k);
    ease(this.legL, "x", to.legLx);
    ease(this.legR, "x", to.legRx);
    ease(this.armL, "x", to.armLx);
    ease(this.armR, "x", to.armRx);
    ease(this.armL, "z", to.armLz);
    ease(this.armR, "z", to.armRz);
    ease(this.legL, "z", to.legLz);
    ease(this.legR, "z", to.legRz);
    ease(this.head, "z", to.headZ);
    ease(this.body, "z", to.bodyZ);
    this.body.position.y += (to.bodyY - this.body.position.y) * Math.min(1, dt * 12);
    if (this.react > 0 && this.reactKind === "spin") this.body.rotation.y = (1 - this.react) * Math.PI * 2;
    else if (still && this.pose === "twirl") this.body.rotation.y = (this.body.rotation.y + dt * 3) % (Math.PI * 2);
    else this.body.rotation.y = 0;

    const fx = this.fx;
    for (const w of fx.wings) w.rotation.y = w.userData.side * (0.45 + Math.sin(t * (airborne ? 14 : 3)) * 0.2);
    if (fx.cape) fx.cape.rotation.x += ((moving || airborne ? 0.5 + Math.sin(t * 9) * 0.06 : 0.06) - fx.cape.rotation.x) * Math.min(1, dt * 6);
    fx.flames.forEach((f, i) => (f.scale.y = (airborne ? 1.8 : 1) * (0.75 + Math.sin(t * 30 + i * 2) * 0.25)));
    if (fx.balloon) fx.balloon.rotation.z = Math.sin(t * 1.5) * 0.08;
    // ponytails and braids swing a little, and fly back when running
    fx.swing.forEach((p, i) => {
      p.userData.bx ??= p.rotation.x;
      const goal = p.userData.bx + (moving ? 0.25 + Math.sin(this.phase + i) * 0.18 : Math.sin(t * 2 + i) * 0.04) + (airborne ? 0.4 : 0);
      p.rotation.x += (goal - p.rotation.x) * Math.min(1, dt * 8);
    });
    // the pet hops along, flies, wags and flaps
    if (fx.pet) {
      if (fx.petFly) fx.pet.position.y = 1.15 + Math.sin(t * 3) * 0.06;
      else if (fx.pet.parent === this.root) fx.pet.position.y = moving ? Math.abs(Math.sin(this.phase * 0.9)) * 0.1 : Math.max(0, Math.sin(t * 1.3)) * 0.02;
      for (const p of fx.petParts) {
        if (p.userData.side) p.rotation.z = p.userData.side * Math.sin(t * 16) * 0.6;
        else p.rotation.y = Math.sin(t * (moving ? 12 : 4)) * 0.5;
      }
    }
  }
  /** Frees this avatar's own colours (shared shapes and paints stay for other avatars). */
  dispose() {
    for (const m of [this.skin, this.shirt, this.shirt2, this.pants, this.pants2, this.hair, this.hairHi, this.hair2, this.shoes, this.acc, this.acc2, this.iris, this.glow]) m.dispose();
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
