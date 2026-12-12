// Build Lab — the garage's 3D preview: the build on a turntable. Drag to turn it; a new part pops in.

import * as THREE from "three";
import type { Blueprint } from "@/lib/botopia/build/blueprints";
import { buildModel, spin, type BuildLook, type Model } from "./model3d";
import { Stage, dragTurn } from "./stage3d";

export class GarageStage {
  private stage: Stage;
  private turn = new THREE.Group();
  private model: Model | null = null;
  private yaw = -0.6;
  private auto = 0.25;
  private popSlot: string | null = null;
  private popT = 0;
  private offDrag: () => void;
  private key = "";

  constructor(host: HTMLElement) {
    this.stage = new Stage(host, { fov: 35, sky: null, shadows: true });
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.2, 40), new THREE.MeshLambertMaterial({ color: "#dfe7ef" }));
    floor.position.y = -0.1;
    floor.receiveShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 3.85, 0.08, 40), new THREE.MeshLambertMaterial({ color: "#ff8a1f" }));
    rim.position.y = -0.17;
    this.turn.add(floor, rim);
    this.stage.scene.add(this.turn);
    this.offDrag = dragTurn(this.stage.renderer.domElement, (dx) => {
      this.yaw += dx * 0.012;
      this.auto = 0;
    });
    this.stage.onFrame = (dt) => {
      this.yaw += this.auto * dt;
      this.turn.rotation.y = this.yaw;
      if (this.model) spin(this.model, dt * 2);
      if (this.popSlot && this.model) {
        this.popT = Math.max(0, this.popT - dt * 2.5);
        const o = this.model.slots.get(this.popSlot);
        if (o) o.scale.setScalar(1 + Math.sin(this.popT * Math.PI) * 0.25);
        if (this.popT <= 0) this.popSlot = null;
      }
    };
  }

  /** Draws the build (only rebuilt when something changed). */
  setBuild(bp: Blueprint, look: BuildLook) {
    const key = JSON.stringify([bp.id, look]);
    if (key === this.key) return;
    this.key = key;
    if (this.model) {
      this.turn.remove(this.model.group);
      this.model.dispose();
    }
    this.model = buildModel(bp, look);
    this.turn.add(this.model.group);
    // frame the whole blueprint (all slots with their biggest parts), so the camera doesn't jump
    const big = bp.id === "house" ? { d: 15, y: 1.6 } : bp.id === "spaceship" ? { d: 12, y: 2.4 } : bp.id === "plane" ? { d: 11, y: 1 } : { d: 7, y: 0.6 };
    const cam = this.stage.camera;
    cam.position.set(0, big.y + big.d * 0.45, big.d);
    cam.lookAt(0, big.y, 0);
  }

  /** Makes one slot's part bounce (it was just put on). */
  pop(slot: string) {
    this.popSlot = slot;
    this.popT = 1;
  }

  dispose() {
    this.offDrag();
    this.model?.dispose();
    this.stage.dispose();
  }
}
