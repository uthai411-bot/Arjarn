// Build Lab — a small three.js stage: one renderer, scene, camera and frame loop, used by the garage
// preview and every test course. Disposes everything (iPad Safari allows only a few WebGL contexts).

import * as THREE from "three";
import { disposeTree } from "./model3d";

export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly sun: THREE.DirectionalLight;
  /** dt is capped for drawing; raw is the real time since the last frame (up to 1 s), for physics that catches up in small steps */
  onFrame: ((dt: number, t: number, raw: number) => void) | null = null;
  private ro: ResizeObserver;
  private raf = 0;
  private last = 0;
  private t = 0;
  private gone = false;

  constructor(
    private host: HTMLElement,
    opts: { fov?: number; sky?: string | null; shadows?: boolean } = {},
  ) {
    const low = (navigator.hardwareConcurrency ?? 8) <= 4;
    this.renderer = new THREE.WebGLRenderer({ antialias: !low, alpha: opts.sky === null });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, low ? 1 : 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = !!opts.shadows && !low;
    const el = this.renderer.domElement;
    Object.assign(el.style, { display: "block", width: "100%", height: "100%", touchAction: "none" });
    host.appendChild(el);
    if (opts.sky) this.scene.background = new THREE.Color(opts.sky);
    this.camera = new THREE.PerspectiveCamera(opts.fov ?? 50, 1, 0.1, 600);
    this.scene.add(new THREE.HemisphereLight("#ffffff", "#7d8f6a", 1.9));
    this.sun = new THREE.DirectionalLight("#fff4dc", 2.1);
    this.sun.position.set(8, 16, 6);
    if (this.renderer.shadowMap.enabled) {
      this.sun.castShadow = true;
      this.sun.shadow.mapSize.set(1024, 1024);
      const c = this.sun.shadow.camera;
      c.left = c.bottom = -14;
      c.right = c.top = 14;
      c.far = 60;
    }
    this.scene.add(this.sun, this.sun.target);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.resize();
    this.loop();
  }

  private resize() {
    const w = this.host.clientWidth || 1,
      h = this.host.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private loop = () => {
    if (this.gone) return;
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const raw = this.last ? Math.min((now - this.last) / 1000, 1) : 0.016;
    const dt = Math.min(raw, 0.05);
    this.last = now;
    this.t += dt;
    this.onFrame?.(dt, this.t, raw);
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this.gone = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    disposeTree(this.scene);
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}

/** Lets a finger or mouse drag turn something around (garage turntable, test cameras). */
export function dragTurn(el: HTMLElement, onTurn: (dx: number, dy: number) => void): () => void {
  let drag: { id: number; x: number; y: number } | null = null;
  const down = (e: PointerEvent) => {
    if (drag) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // capture can be refused: dragging still works without it
    }
  };
  const move = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return;
    onTurn(e.clientX - drag.x, e.clientY - drag.y);
    drag.x = e.clientX;
    drag.y = e.clientY;
  };
  const up = (e: PointerEvent) => {
    if (drag?.id === e.pointerId) drag = null;
  };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  return () => {
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
  };
}

/** A blocky tree (the Plaza's style). */
export function blockTree(x: number, z: number, s = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.5 * s, 2 * s, 0.5 * s), new THREE.MeshLambertMaterial({ color: "#8a5a2b" }));
  trunk.position.y = s;
  const top = new THREE.Mesh(new THREE.BoxGeometry(2 * s, 1.6 * s, 2 * s), new THREE.MeshLambertMaterial({ color: "#3c9a3a" }));
  top.position.y = 2.5 * s;
  trunk.castShadow = top.castShadow = true;
  g.add(trunk, top);
  g.position.set(x, 0, z);
  return g;
}
