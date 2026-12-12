// Botopia Style Studio stages: the cosy dress-up studio (mirror, lights, turntable, close-ups, sparkles,
// poses and photos) and the Fashion Show runway. Each has its own small renderer; the Plaza stops
// drawing while one is open. Browser only.

import * as THREE from "three";
import { Blocky, NanoBot, lamb } from "./avatar";
import type { BackdropId, Look, PoseId } from "@/lib/botopia/looks";

export type Focus = "face" | "upper" | "body" | "nano";

const SPARKLE_COLOURS = ["#ffffff", "#ffe680", "#ffc2e6", "#bfe9ff", "#d9c2ff"];

/** Little glowing bits that pop out when something new goes on (and fall gently). */
class Sparkles {
  group = new THREE.Group();
  private bits: Array<{ m: THREE.Mesh; v: THREE.Vector3; life: number }> = [];
  private mats = SPARKLE_COLOURS.map((c) => new THREE.MeshBasicMaterial({ color: c }));
  private geo = new THREE.BoxGeometry(0.05, 0.05, 0.05);
  pop(at: THREE.Vector3, n = 18) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(this.geo, this.mats[i % this.mats.length]);
      m.position.copy(at);
      const a = Math.random() * Math.PI * 2;
      const up = 0.6 + Math.random() * 1.4;
      const v = new THREE.Vector3(Math.cos(a) * (0.6 + Math.random()), up, Math.sin(a) * (0.6 + Math.random()) + 0.4);
      this.group.add(m);
      this.bits.push({ m, v, life: 0.7 + Math.random() * 0.5 });
    }
  }
  /** confetti falling over the whole stage (the Fashion Show winner) */
  rain(n = 40, w = 4) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(this.geo, this.mats[i % this.mats.length]);
      m.position.set((Math.random() - 0.5) * w, 3 + Math.random() * 1.5, (Math.random() - 0.5) * w);
      this.group.add(m);
      this.bits.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * 0.3, -0.6 - Math.random() * 0.6, 0), life: 4 + Math.random() * 2 });
    }
  }
  tick(dt: number) {
    this.bits = this.bits.filter((b) => {
      b.life -= dt;
      if (b.life <= 0) {
        this.group.remove(b.m);
        return false;
      }
      b.v.y -= dt * 1.6;
      b.m.position.addScaledVector(b.v, dt);
      b.m.rotation.x += dt * 6;
      b.m.rotation.y += dt * 4;
      b.m.scale.setScalar(Math.min(1, b.life * 1.6));
      return true;
    });
  }
  dispose() {
    this.geo.dispose();
    for (const m of this.mats) m.dispose();
  }
}

const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
};
const cube = (w: number, h: number, d: number, c: string | THREE.Material, x = 0, y = 0, z = 0) =>
  mesh(new THREE.BoxGeometry(w, h, d), typeof c === "string" ? lamb(c) : c, x, y, z);
const glowMat = (c: string) => new THREE.MeshBasicMaterial({ color: c });

/** The scenery behind the avatar: the cosy studio, or a photo backdrop. */
function buildBackdrop(id: BackdropId): { group: THREE.Group; bg: string; twinkle: THREE.Mesh[] } {
  const g = new THREE.Group();
  const twinkle: THREE.Mesh[] = [];
  const floor = (c: string) => g.add(cube(9, 0.1, 6, c, 0, -0.23, -1));
  const rnd = (() => {
    let s = 17;
    return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  })();
  switch (id) {
    case "studio": {
      // pastel wall with stripes, a vanity mirror with round bulbs, a clothes rail and a plant
      g.add(cube(9, 5, 0.1, "#ffe3ef", 0, 2, -2.6));
      for (let i = -8; i <= 8; i += 2) g.add(cube(0.35, 5, 0.02, "#ffd0e4", i * 0.28, 2, -2.54));
      floor("#f4dcc0");
      g.add(mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.02, 40), lamb("#d9c2ff"), 0, -0.17, 0));
      const gold = lamb("#e8c25a");
      g.add(cube(1.5, 1.9, 0.08, gold, -1.65, 1.55, -2.4));
      g.add(cube(1.3, 1.7, 0.04, new THREE.MeshLambertMaterial({ color: "#dff4ff", emissive: "#9fd3ff", emissiveIntensity: 0.35 }), -1.65, 1.55, -2.34));
      g.add(cube(0.5, 1.7, 0.02, new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.35 }), -1.95, 1.55, -2.31));
      const bulb = new THREE.SphereGeometry(0.07, 10, 8);
      for (let i = 0; i < 6; i++)
        for (const s of [-1, 1]) {
          const b = mesh(bulb, glowMat("#fff4cc"), -1.65 + s * 0.8, 0.75 + i * 0.32, -2.32);
          g.add(b);
          twinkle.push(b);
        }
      g.add(cube(1.8, 0.08, 0.5, "#ffffff", -1.65, 0.35, -2.2));
      g.add(cube(1.6, 0.5, 0.45, "#ffc2dc", -1.65, 0.06, -2.2));
      // clothes rail with colourful tops
      g.add(cube(0.05, 1.8, 0.05, "#c9d3dc", 1.4, 0.75, -2.0), cube(0.05, 1.8, 0.05, "#c9d3dc", 2.6, 0.75, -2.0), cube(1.3, 0.05, 0.05, "#c9d3dc", 2.0, 1.65, -2.0));
      ["#ff8ac0", "#8ad1ff", "#ffe27a", "#b5ecc0", "#d9c2ff"].forEach((c, i) => g.add(cube(0.22, 0.42, 0.05, c, 1.55 + i * 0.25, 1.38, -2.0)));
      g.add(cube(0.36, 0.34, 0.36, "#e8a598", 2.4, -0.02, -1.0));
      for (const [x, y, z] of [[2.4, 0.3, -1.0], [2.3, 0.42, -0.95], [2.5, 0.4, -1.05]]) g.add(cube(0.24, 0.24, 0.24, "#5fc46a", x, y, z));
      // little hanging stars
      for (const x of [-0.6, 0.2, 1.0]) {
        g.add(cube(0.01, 0.6, 0.01, "#ffffff", x, 3.0, -2.3));
        const st = cube(0.14, 0.14, 0.03, glowMat("#ffe680"), x, 2.65, -2.3);
        st.rotation.z = Math.PI / 4;
        g.add(st);
        twinkle.push(st);
      }
      return { group: g, bg: "#ffeef6", twinkle };
    }
    case "beach":
      floor("#f3dca0");
      g.add(cube(9, 0.12, 2, "#3fb7e0", 0, -0.2, -3));
      g.add(mesh(new THREE.SphereGeometry(0.5, 20, 14), glowMat("#ffe27a"), 2.2, 3, -3.5));
      for (let i = 0; i < 5; i++) g.add(cube(0.16, 0.4, 0.16, "#9a6b3f", -2.2 + i * 0.05, i * 0.38, -1.8));
      for (let i = 0; i < 4; i++) {
        const leaf = cube(0.9, 0.06, 0.25, "#3fae4a", -2.0, 1.9, -1.8);
        leaf.rotation.y = (i * Math.PI) / 2;
        leaf.rotation.z = -0.3;
        g.add(leaf);
      }
      g.add(cube(0.6, 0.04, 0.6, "#ff8ac0", 1.6, -0.15, -0.8));
      return { group: g, bg: "#9fdcff", twinkle };
    case "space": {
      floor("#9aa3b0");
      for (let i = 0; i < 60; i++) {
        const s = mesh(new THREE.BoxGeometry(0.04, 0.04, 0.04), glowMat("#ffffff"), (rnd() - 0.5) * 9, rnd() * 4.5, -2.5 - rnd() * 1.5);
        g.add(s);
        if (i % 4 === 0) twinkle.push(s);
      }
      g.add(mesh(new THREE.SphereGeometry(0.55, 20, 14), lamb("#ff9f6b"), -2, 2.6, -3));
      const ring = mesh(new THREE.TorusGeometry(0.85, 0.06, 6, 30), lamb("#ffe27a"), -2, 2.6, -3);
      ring.rotation.x = 1.2;
      g.add(ring);
      for (const [x, z] of [[1.4, -1], [-1.2, -0.6], [2.2, 0.2]]) g.add(mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 16), lamb("#7a8494"), x, -0.16, z));
      return { group: g, bg: "#161c3d", twinkle };
    }
    case "garden":
      floor("#7fcf6a");
      g.add(cube(9, 1, 0.6, "#3c8f3a", 0, 0.3, -2.6));
      for (let i = 0; i < 14; i++) {
        const x = (rnd() - 0.5) * 6;
        const z = -2.1 + rnd() * 2.5;
        if (Math.abs(x) < 1.2 && z > -1.2) continue;
        g.add(cube(0.03, 0.3, 0.03, "#2f7a2f", x, -0.05, z));
        g.add(cube(0.14, 0.14, 0.14, ["#ff8ac0", "#ffe27a", "#ffffff", "#d9c2ff"][i % 4], x, 0.14, z));
      }
      g.add(mesh(new THREE.SphereGeometry(0.4, 16, 12), glowMat("#fff3a0"), 2.4, 3.2, -3.5));
      return { group: g, bg: "#bfe9ff", twinkle };
    case "city":
      floor("#3a3f5c");
      for (let i = 0; i < 9; i++) {
        const h = 1.5 + rnd() * 2.5;
        const x = -4 + i;
        g.add(cube(0.85, h, 0.6, "#2a2f4a", x, h / 2 - 0.2, -2.8));
        for (let w = 0; w < h * 2; w++)
          if (rnd() > 0.4) {
            const win = cube(0.12, 0.12, 0.02, glowMat(rnd() > 0.5 ? "#ffe27a" : "#9fd3ff"), x - 0.2 + (w % 3) * 0.2, 0.1 + Math.floor(w / 3) * 0.4, -2.49);
            g.add(win);
            if (w % 5 === 0) twinkle.push(win);
          }
      }
      g.add(mesh(new THREE.SphereGeometry(0.35, 16, 12), glowMat("#fff7d6"), 2.5, 3.4, -3.4));
      return { group: g, bg: "#1b2350", twinkle };
    case "rainbow":
      floor("#ffffff");
      ["#e5383b", "#ff8a1f", "#ffd23f", "#3fae4a", "#29a8e8", "#8e4fe0"].forEach((c, i) => {
        const arc = mesh(new THREE.TorusGeometry(2.6 - i * 0.18, 0.09, 6, 40, Math.PI), lamb(c), 0, 0, -2.6);
        g.add(arc);
      });
      for (const x of [-2.4, 2.4]) for (const [dx, dy] of [[0, 0], [0.3, 0.1], [-0.3, 0.05]]) g.add(mesh(new THREE.SphereGeometry(0.3, 12, 10), lamb("#ffffff"), x + dx, dy + 0.1, -2.4));
      return { group: g, bg: "#fff4fb", twinkle };
    case "snow":
      floor("#f4f8ff");
      for (const x of [-2.4, 2.2, -1.6]) {
        g.add(cube(0.12, 0.3, 0.12, "#7a4e2d", x, -0.05, -2));
        [0.9, 0.7, 0.5, 0.3].forEach((s, i) => g.add(cube(s, 0.3, s, "#2f7a4f", x, 0.25 + i * 0.28, -2)));
      }
      for (let i = 0; i < 40; i++) {
        const f = cube(0.05, 0.05, 0.05, glowMat("#ffffff"), (rnd() - 0.5) * 8, rnd() * 4, -1 - rnd() * 2);
        g.add(f);
        twinkle.push(f);
      }
      g.add(mesh(new THREE.SphereGeometry(0.3, 12, 10), lamb("#ffffff"), 1.6, 0.1, -1.2), mesh(new THREE.SphereGeometry(0.22, 12, 10), lamb("#ffffff"), 1.6, 0.5, -1.2));
      return { group: g, bg: "#cfe8ff", twinkle };
  }
}

function disposeTree(o: THREE.Object3D) {
  o.traverse((x) => {
    const m = x as THREE.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) mat.dispose();
  });
}

/** Shared renderer setup for both stages. */
function makeRenderer(host: HTMLElement) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  const el = r.domElement;
  Object.assign(el.style, { display: "block", width: "100%", height: "100%", touchAction: "none", cursor: "grab" });
  host.appendChild(el);
  return r;
}

/**
 * The Style Studio: the avatar (and Nano) on a turntable in a cosy studio. Drag to turn it. The camera
 * moves in close for hair, face and jewellery, and back out for outfits.
 */
export class StyleStage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  private turn = new THREE.Group();
  private avatar = new Blocky();
  private nano = new NanoBot();
  private sparkles = new Sparkles();
  private backdrop: { group: THREE.Group; bg: string; twinkle: THREE.Mesh[] } | null = null;
  private ro: ResizeObserver;
  private raf = 0;
  private last = 0;
  private yaw = -0.4;
  private spin = 0.35;
  private touched = false;
  private drag: { id: number; x: number } | null = null;
  private hop = 0;
  private focus: Focus = "body";
  private front = false;
  private host: HTMLElement;
  private camAt = new THREE.Vector3(0, 0.95, 0);
  private camPos = new THREE.Vector3(0, 1.3, 5.4);

  constructor(host: HTMLElement, look: Look, parts: number) {
    this.host = host;
    this.renderer = makeRenderer(host);
    const el = this.renderer.domElement;
    this.scene.add(new THREE.HemisphereLight("#ffffff", "#9a8bb0", 2.1));
    const sun = new THREE.DirectionalLight("#fff4dc", 2);
    sun.position.set(2, 4, 3);
    this.scene.add(sun);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.16, 32), lamb("#ffffff"));
    stand.position.y = -0.08;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.04, 32), lamb("#ff8ac0"));
    rim.position.y = -0.14;
    this.nano.setParts(parts);
    this.turn.add(stand, rim, this.avatar.root, this.nano.root);
    this.scene.add(this.turn, this.sparkles.group);
    this.setBackdrop("studio");
    this.avatar.setLook(look);
    this.nano.setLook(look);
    el.addEventListener("pointerdown", this.pDown);
    el.addEventListener("pointermove", this.pMove);
    el.addEventListener("pointerup", this.pUp);
    el.addEventListener("pointercancel", this.pUp);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.resize();
    this.loop();
  }

  /** A new look; `pop` adds sparkles and a happy move (something new was put on). */
  setLook(l: Look, pop = false) {
    this.avatar.setLook(l);
    this.nano.setLook(l);
    if (!pop) return;
    this.hop = 1;
    // close up, a jump would leave the picture: spin or wave instead
    this.avatar.cheer(this.focus === "face" ? (Math.random() < 0.5 ? "spin" : "wave") : undefined);
    const at = new THREE.Vector3();
    this.avatar.root.getWorldPosition(at);
    at.y += this.focus === "face" ? 1.6 : this.focus === "upper" ? 1.3 : 1.0;
    at.z += 0.3;
    this.sparkles.pop(at);
  }

  setFocus(f: Focus) {
    if (f === this.focus) return;
    this.focus = f;
    // close-ups turn the avatar to face you
    this.front = f !== "body";
  }

  setPose(p: PoseId | null) {
    this.avatar.pose = p === "stand" ? null : p;
    this.avatar.cheer("jump");
  }

  setBackdrop(id: BackdropId) {
    if (this.backdrop) {
      this.scene.remove(this.backdrop.group);
      disposeTree(this.backdrop.group);
    }
    this.backdrop = buildBackdrop(id);
    this.scene.add(this.backdrop.group);
    this.scene.background = new THREE.Color(this.backdrop.bg);
  }

  /** A photo of what is on screen right now, as a small JPEG data URL (kept on this device only). */
  photo(): string {
    this.renderer.render(this.scene, this.camera);
    const src = this.renderer.domElement;
    const w = Math.min(480, src.width);
    const h = Math.round((w * src.height) / Math.max(1, src.width));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    if (!ctx) return "";
    ctx.drawImage(src, 0, 0, w, h);
    this.sparkles.pop(this.camAt.clone().add(new THREE.Vector3(0, 0.6, 0.5)), 24);
    return c.toDataURL("image/jpeg", 0.8);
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
    this.front = false;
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
    const k = Math.min(1, dt * 5);
    if (this.front && !this.drag) {
      // turn to the nearest "facing you" angle (the avatar faces you at yaw 0)
      const target = Math.round(this.yaw / (Math.PI * 2)) * Math.PI * 2;
      this.yaw += (target - this.yaw) * k;
      this.spin = 0;
    } else if (!this.drag) {
      this.yaw += (this.focus === "body" ? this.spin : this.spin * 0.3) * dt;
      if (this.touched) this.spin *= Math.pow(0.08, dt);
    }
    this.turn.rotation.y = this.yaw;
    const a = this.avatar.root;
    const n = this.nano.root;
    const nano = this.focus === "nano";
    a.position.x += ((nano ? -0.6 : -0.2) - a.position.x) * k;
    n.position.x += ((nano ? 0.25 : 0.72) - n.position.x) * k;
    n.position.z += ((nano ? 0.4 : 0.15) - n.position.z) * k;
    n.scale.setScalar(n.scale.x + ((nano ? 1.15 : 0.7) - n.scale.x) * k);
    this.hop = Math.max(0, this.hop - dt * 3);
    a.position.y = Math.sin(this.hop * Math.PI) * 0.08;
    this.avatar.animate(dt, 0, false);
    // the camera glides between the full body and a close-up of the face
    const at = new THREE.Vector3();
    (nano ? n : a).getWorldPosition(at);
    const f = this.focus;
    const wantAt =
      f === "face" ? new THREE.Vector3(at.x, 1.5, 0) : f === "upper" ? new THREE.Vector3(at.x, 1.25, 0) : nano ? new THREE.Vector3(at.x, 0.6, 0) : new THREE.Vector3(0, 0.95, 0);
    const wantPos =
      f === "face" ? new THREE.Vector3(at.x * 0.6, 1.62, 2.9) : f === "upper" ? new THREE.Vector3(at.x * 0.6, 1.45, 3.3) : nano ? new THREE.Vector3(at.x * 0.5, 1.1, 3.4) : new THREE.Vector3(0, 1.3, 5.4);
    this.camAt.lerp(wantAt, k);
    this.camPos.lerp(wantPos, k);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camAt);
    const tw = this.backdrop?.twinkle ?? [];
    tw.forEach((b, i) => b.scale.setScalar(0.85 + Math.sin(now / 400 + i * 1.7) * 0.2));
    this.sparkles.tick(dt);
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
    this.sparkles.dispose();
    disposeTree(this.scene);
    this.avatar.dispose();
    this.renderer.dispose();
    // iPad Safari allows only a few WebGL contexts: give this one back now
    this.renderer.forceContextLoss();
    el.remove();
  }
}

/** A player on the runway. */
export interface Walker {
  id: string;
  look: Look;
}

/**
 * The Fashion Show runway: the player whose turn it is walks to the front, strikes a pose, then walks
 * back; everyone else watches from the sides and cheers.
 */
export class RunwayStage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  private ro: ResizeObserver;
  private raf = 0;
  private last = 0;
  private host: HTMLElement;
  private avatars = new Map<string, { av: Blocky; look: string }>();
  private walker: string | null = null;
  private step: { phase: "in" | "pose" | "out" | "wait"; t: number } = { phase: "wait", t: 0 };
  private sparkles = new Sparkles();
  private lights: THREE.Mesh[] = [];
  private poses: PoseId[] = ["hero", "star", "peace", "twirl", "wave", "dance"];
  private poseN = 0;

  constructor(host: HTMLElement) {
    this.host = host;
    this.renderer = makeRenderer(host);
    this.renderer.domElement.style.cursor = "default";
    this.scene.background = new THREE.Color("#2a1f4a");
    this.scene.add(new THREE.HemisphereLight("#ffffff", "#5a4a8a", 2));
    const spot = new THREE.DirectionalLight("#fff0f8", 2.2);
    spot.position.set(0, 5, 3);
    this.scene.add(spot);
    // the runway, its edge lights, the curtain and a big star
    this.scene.add(cube(1.6, 0.2, 6, "#ffffff", 0, -0.1, -2), cube(1.7, 0.16, 6.1, "#ff8ac0", 0, -0.13, -2), cube(12, 0.1, 10, "#3a2d63", 0, -0.25, -2));
    for (let i = 0; i < 10; i++)
      for (const s of [-1, 1]) {
        const b = cube(0.08, 0.06, 0.08, glowMat(i % 2 ? "#ffe680" : "#bfe9ff"), s * 0.84, 0.03, 0.8 - i * 0.6);
        this.scene.add(b);
        this.lights.push(b);
      }
    this.scene.add(cube(6, 4, 0.1, "#7c4dff", 0, 1.8, -5.1));
    for (let i = -5; i <= 5; i++) this.scene.add(cube(0.2, 4, 0.04, "#6a3be0", i * 0.55, 1.8, -5.03));
    const star = cube(0.6, 0.6, 0.05, glowMat("#ffe680"), 0, 3.0, -4.95);
    star.rotation.z = Math.PI / 4;
    this.scene.add(star, this.sparkles.group);
    this.camera.position.set(0, 2.1, 4.6);
    this.camera.lookAt(0, 0.9, -1.4);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.resize();
    this.loop();
  }

  /** Everyone in the show (the walker comes from this list too). */
  setPlayers(list: Walker[]) {
    const keep = new Set(list.map((p) => p.id));
    for (const [id, a] of this.avatars)
      if (!keep.has(id)) {
        this.scene.remove(a.av.root);
        a.av.dispose();
        this.avatars.delete(id);
      }
    list.forEach((p) => {
      let a = this.avatars.get(p.id);
      if (!a) {
        a = { av: new Blocky(), look: "" };
        this.avatars.set(p.id, a);
        this.scene.add(a.av.root);
      }
      const key = JSON.stringify(p.look);
      if (a.look !== key) {
        a.av.setLook(p.look);
        a.look = key;
      }
    });
    this.place();
  }

  /** Whose turn it is to walk (null: nobody, everyone stands at the sides). */
  setWalker(id: string | null) {
    if (id === this.walker) return;
    this.walker = id;
    this.step = { phase: "in", t: 0 };
    this.poseN++;
    this.place();
  }

  /** Confetti for the winners. */
  celebrate(ids: string[]) {
    this.sparkles.rain(60);
    for (const id of ids) this.avatars.get(id)?.av.cheer("jump");
  }

  /** Watchers stand at both sides of the runway, facing it. */
  private place() {
    let i = 0;
    for (const [id, a] of this.avatars) {
      const r = a.av.root;
      if (id === this.walker) {
        r.position.set(0, 0, -4.2);
        r.rotation.y = 0;
        continue;
      }
      const s = i % 2 ? 1 : -1;
      r.position.set(s * 1.5, 0, -0.6 - Math.floor(i / 2) * 1.3);
      r.rotation.y = -s * 1.2;
      a.av.pose = null;
      i++;
    }
  }

  private resize() {
    const w = this.host.clientWidth || 1;
    const h = this.host.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = this.last ? Math.min((now - this.last) / 1000, 0.05) : 0.016;
    this.last = now;
    const w = this.walker ? this.avatars.get(this.walker) : undefined;
    for (const [id, a] of this.avatars) {
      if (id === this.walker) continue;
      if (Math.random() < dt * 0.15) a.av.cheer(Math.random() < 0.5 ? "jump" : "wave");
      a.av.animate(dt, 0, false);
    }
    if (w) {
      const r = w.av.root;
      const st = this.step;
      st.t += dt;
      let speed = 0;
      if (st.phase === "in") {
        r.rotation.y = 0;
        r.position.z += dt * 1.3;
        speed = 1;
        if (r.position.z >= 0.4) {
          st.phase = "pose";
          st.t = 0;
          w.av.pose = this.poses[this.poseN % this.poses.length];
          w.av.cheer("spin");
          const at = r.position.clone();
          at.y += 1.2;
          this.sparkles.pop(at, 24);
        }
      } else if (st.phase === "pose" && st.t > 2.6) {
        st.phase = "out";
        w.av.pose = null;
      } else if (st.phase === "out") {
        r.rotation.y = Math.PI;
        r.position.z -= dt * 1.3;
        speed = 1;
        if (r.position.z <= -4.2) {
          st.phase = "wait";
          st.t = 0;
        }
      } else if (st.phase === "wait" && st.t > 1.2) {
        st.phase = "in";
        st.t = 0;
        this.poseN++;
      }
      w.av.animate(dt, speed, false);
    }
    this.lights.forEach((b, i) => b.scale.setScalar(0.8 + Math.max(0, Math.sin(now / 180 - i * 0.6)) * 0.5));
    this.sparkles.tick(dt);
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    for (const a of this.avatars.values()) a.av.dispose();
    this.sparkles.dispose();
    disposeTree(this.scene);
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}
