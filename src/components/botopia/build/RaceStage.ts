// Build Lab — the race track in 3D: road ribbon with kerbs, start line, trees, the player's car, the
// ghost of the best lap and (in a room) the other children's cars.

import * as THREE from "three";
import type { Blueprint } from "@/lib/botopia/build/blueprints";
import type { TrackPath } from "@/lib/botopia/build/race";
import { seeded } from "@/lib/botopia/build/crates";
import { buildModel, label, spin, type BuildLook, type Model } from "./model3d";
import { Stage, blockTree } from "./stage3d";

const CAR_SCALE = 1.5;

function ribbon(p: TrackPath, half: number, y: number, colour: (i: number) => THREE.Color): THREE.Mesh {
  const n = p.pts.length;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = p.pts[(i - 1 + n) % n],
      b = p.pts[(i + 1) % n];
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const l = Math.hypot(dx, dz) || 1;
    const nx = -dz / l,
      nz = dx / l;
    const [x, z] = p.pts[i];
    pos.push(x + nx * half, y, z + nz * half, x - nx * half, y, z - nz * half);
    const c = colour(i);
    col.push(c.r, c.g, c.b, c.r, c.g, c.b);
    const j = (i + 1) % n;
    idx.push(i * 2, j * 2, i * 2 + 1, i * 2 + 1, j * 2, j * 2 + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  m.receiveShadow = true;
  return m;
}

export interface CarPose {
  x: number;
  z: number;
  h: number;
}

export class RaceStage {
  private stage: Stage;
  private car: Model;
  private ghost: Model | null = null;
  private peers = new Map<string, { m: Model; to: CarPose; tag: THREE.Sprite }>();
  private camPos = new THREE.Vector3();
  private look: BuildLook;

  constructor(host: HTMLElement, private bp: Blueprint, look: BuildLook, private path: TrackPath) {
    this.look = look;
    this.stage = new Stage(host, { fov: 60, sky: "#8fd3ff", shadows: true });
    const s = this.stage.scene;
    s.fog = new THREE.Fog("#bfe6ff", 60, 220);
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshLambertMaterial({ color: "#6cc24a" }));
    grass.rotation.x = -Math.PI / 2;
    grass.receiveShadow = true;
    s.add(grass);
    const red = new THREE.Color("#e5383b"),
      white = new THREE.Color("#f2f4f7"),
      road = new THREE.Color("#59616b");
    s.add(ribbon(path, path.width / 2 + 0.8, 0.02, (i) => (Math.floor(i / 3) % 2 ? red : white)));
    s.add(ribbon(path, path.width / 2, 0.04, () => road));
    // the start line: a chequered strip across the road
    const [x0, z0] = path.pts[0];
    const [x1, z1] = path.pts[2];
    const ang = Math.atan2(x1 - x0, z1 - z0);
    const line = new THREE.Group();
    for (let k = 0; k < 8; k++)
      for (let r = 0; r < 2; r++) {
        const sq = new THREE.Mesh(new THREE.BoxGeometry(path.width / 8, 0.02, 0.6), new THREE.MeshLambertMaterial({ color: (k + r) % 2 ? "#1d2a36" : "#ffffff" }));
        sq.position.set(-path.width / 2 + (k + 0.5) * (path.width / 8), 0.06, r * 0.6);
        line.add(sq);
      }
    line.position.set(x0, 0, z0);
    line.rotation.y = ang;
    s.add(line);
    const arch = label("🏁 START", "#e5383b");
    arch.scale.set(6, 1.5, 1);
    arch.position.set(x0, 5, z0);
    s.add(arch);
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.6, 0.4), new THREE.MeshLambertMaterial({ color: "#ffd23f" }));
      post.position.set(x0 + Math.cos(ang) * side * (path.width / 2 + 1), 2.3, z0 - Math.sin(ang) * side * (path.width / 2 + 1));
      s.add(post);
    }
    // trees off the road (the same every time)
    const r = seeded("race-trees");
    let placed = 0;
    for (let k = 0; k < 400 && placed < 70; k++) {
      const x = -70 + r() * 190,
        z = -50 + r() * 160;
      const far = path.pts.every(([px, pz]) => Math.hypot(px - x, pz - z) > path.width + 3);
      if (!far) continue;
      s.add(blockTree(x, z, 0.8 + r() * 0.6));
      placed++;
    }
    this.car = this.makeCar(look, 1);
    s.add(this.car.group);
    this.sunFollow(x0, z0);
  }

  private makeCar(look: BuildLook, opacity: number): Model {
    const m = buildModel(this.bp, look);
    m.group.scale.setScalar(CAR_SCALE);
    if (opacity < 1)
      m.group.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mat = (mesh.material as THREE.MeshLambertMaterial).clone();
        mat.transparent = true;
        mat.opacity = opacity;
        mat.depthWrite = false;
        mesh.material = mat;
        mesh.castShadow = false;
      });
    return m;
  }

  private sunFollow(x: number, z: number) {
    this.stage.sun.position.set(x + 10, 25, z + 8);
    this.stage.sun.target.position.set(x, 0, z);
  }

  /** Show (or hide with null) the ghost of the best lap. */
  setGhost(on: boolean) {
    if (on && !this.ghost) {
      this.ghost = this.makeCar(this.look, 0.35);
      this.stage.scene.add(this.ghost.group);
    }
    if (!on && this.ghost) {
      this.stage.scene.remove(this.ghost.group);
      this.ghost.dispose();
      this.ghost = null;
    }
  }

  placeGhost(p: CarPose | null) {
    if (!this.ghost) return;
    this.ghost.group.visible = !!p;
    if (p) {
      this.ghost.group.position.set(p.x, 0, p.z);
      this.ghost.group.rotation.y = p.h;
    }
  }

  /** Other children's cars in a room race. */
  setPeers(list: Array<{ id: string; name: string; look: BuildLook; pose: CarPose }>) {
    const keep = new Set(list.map((p) => p.id));
    for (const [id, p] of this.peers)
      if (!keep.has(id)) {
        this.stage.scene.remove(p.m.group);
        p.m.dispose();
        this.peers.delete(id);
      }
    for (const q of list) {
      let p = this.peers.get(q.id);
      if (!p) {
        const m = this.makeCar(q.look, 0.92);
        const tag = label(q.name, "#1d2a36");
        tag.scale.set(3, 0.75, 1);
        tag.position.set(0, 1.9, 0);
        m.group.add(tag);
        m.group.position.set(q.pose.x, 0, q.pose.z);
        this.stage.scene.add(m.group);
        p = { m, to: q.pose, tag };
        this.peers.set(q.id, p);
      }
      p.to = q.pose;
    }
  }

  /** Draws one frame: the car where the physics says, the camera behind it. */
  frame(pose: CarPose, speed: number, dt: number) {
    const g = this.car.group;
    g.position.set(pose.x, 0, pose.z);
    g.rotation.y = pose.h;
    spin(this.car, (speed * dt) / 0.35);
    for (const p of this.peers.values()) {
      const pg = p.m.group;
      pg.position.lerp(new THREE.Vector3(p.to.x, 0, p.to.z), Math.min(1, dt * 8));
      let dh = p.to.h - pg.rotation.y;
      while (dh > Math.PI) dh -= Math.PI * 2;
      while (dh < -Math.PI) dh += Math.PI * 2;
      pg.rotation.y += dh * Math.min(1, dt * 8);
      spin(p.m, dt * 8);
    }
    if (this.ghost) spin(this.ghost, dt * 8);
    const fx = Math.sin(pose.h),
      fz = Math.cos(pose.h);
    const want = new THREE.Vector3(pose.x - fx * 9, 4.5, pose.z - fz * 9);
    if (this.camPos.lengthSq() === 0) this.camPos.copy(want);
    this.camPos.lerp(want, Math.min(1, dt * 4));
    const cam = this.stage.camera;
    cam.position.copy(this.camPos);
    cam.lookAt(pose.x + fx * 4, 1, pose.z + fz * 4);
    this.sunFollow(pose.x, pose.z);
  }

  set onFrame(f: ((dt: number, t: number, raw: number) => void) | null) {
    this.stage.onFrame = f;
  }

  dispose() {
    this.car.dispose();
    this.ghost?.dispose();
    for (const p of this.peers.values()) p.m.dispose();
    this.stage.dispose();
  }
}
