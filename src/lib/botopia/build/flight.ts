// Build Lab — the plane's ring flight. Pure and deterministic, like race.ts: the plane flies forward
// by itself; up/down and left/right steer it through the rings. The wind wobbles it (less with a
// steady plane). Every plane reaches the end of the course: the stars come from the rings and time.
//
// Stats: Lift = how fast it climbs (and how little it sinks), Thrust = how fast it flies,
// Steady (stability) = less wobble and quicker steering.

export interface Ring {
  z: number;
  x: number;
  y: number;
}

export interface Course {
  id: string;
  name: string;
  rings: Ring[];
  /** ring radius (metres) */
  radius: number;
  /** seconds: all rings and faster than this = 3 stars */
  par: number;
}

export const COURSES: Course[] = [
  {
    id: "rings",
    name: "Cloud Rings",
    radius: 2.4,
    par: 24,
    rings: [
      { z: 30, x: 0, y: 7 },
      { z: 55, x: 5, y: 12 },
      { z: 80, x: 8, y: 19 },
      { z: 105, x: 2, y: 25 },
      { z: 130, x: -5, y: 20 },
      { z: 155, x: -8, y: 12 },
      { z: 180, x: -3, y: 6 },
      { z: 205, x: 3, y: 9 },
      { z: 230, x: 8, y: 16 },
      { z: 255, x: 3, y: 23 },
      { z: 280, x: -4, y: 30 },
      { z: 305, x: -8, y: 24 },
      { z: 330, x: -2, y: 15 },
      { z: 355, x: 0, y: 8 },
    ],
  },
];

export const courseEnd = (c: Course) => c.rings[c.rings.length - 1].z + 20;

export interface PlaneStats {
  lift: number;
  thrust: number;
  stability: number;
}

export interface PlaneParams {
  speed: number;
  climb: number;
  sink: number;
  side: number;
  wobble: number;
}

export function planeParams(s: PlaneStats): PlaneParams {
  return {
    speed: 9 + s.thrust * 1.3,
    climb: 2 + s.lift * 0.75,
    sink: Math.max(0.2, 1.4 - s.lift * 0.15),
    side: 3 + s.stability * 0.45,
    wobble: (11 - s.stability) * 0.4,
  };
}

export interface PlaneState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  t: number;
  /** index of the next ring */
  next: number;
  passed: boolean[];
  done: boolean;
}

export const planeStart = (c: Course): PlaneState => ({ x: 0, y: 5, z: 0, vx: 0, vy: 0, t: 0, next: 0, passed: c.rings.map(() => false), done: false });

/** One step: input x (-1 left .. 1 right... positive = +x) and y (-1 down .. 1 up). Returns a new state. */
export function flyStep(c: Course, p: PlaneParams, s0: PlaneState, input: { x: number; y: number }, dt: number): PlaneState {
  const s = { ...s0, passed: s0.passed };
  if (s.done) return s;
  s.t += dt;
  const ix = Math.max(-1, Math.min(1, input.x)),
    iy = Math.max(-1, Math.min(1, input.y));
  // steering eases in (a steadier plane answers faster); the wind gusts add a wobble
  const k = Math.min(1, dt * (2 + p.side * 0.4));
  const gustX = (Math.sin(s.t * 1.7) + Math.sin(s.t * 2.9 + 1) * 0.6) * p.wobble;
  const gustY = (Math.sin(s.t * 2.3 + 2) + Math.sin(s.t * 3.7) * 0.5) * p.wobble * 0.6;
  s.vx += (ix * p.side + gustX - s.vx) * k;
  s.vy += ((iy >= 0 ? iy * p.climb : iy * p.climb * 1.4) - p.sink + gustY - s.vy) * k;
  const z0 = s.z;
  s.x = Math.max(-25, Math.min(25, s.x + s.vx * dt));
  s.y = Math.max(1, Math.min(40, s.y + s.vy * dt));
  s.z += p.speed * dt;
  // a ring counts when the plane crosses its plane inside it
  while (s.next < c.rings.length && s.z >= c.rings[s.next].z && z0 < c.rings[s.next].z + 1e-9) {
    const r = c.rings[s.next];
    if (Math.hypot(s.x - r.x, s.y - r.y) <= c.radius) {
      s.passed = [...s.passed];
      s.passed[s.next] = true;
    }
    s.next++;
  }
  if (s.z >= courseEnd(c)) s.done = true;
  return s;
}

export const ringsPassed = (s: PlaneState) => s.passed.filter(Boolean).length;

export function flightStars(c: Course, s: PlaneState): number {
  const n = ringsPassed(s);
  if (n === c.rings.length && s.t <= c.par) return 3;
  return n >= Math.ceil(c.rings.length * 0.6) ? 2 : 1;
}

/** Points for the best score: 100 per ring, plus a time bonus. */
export const flightScore = (c: Course, s: PlaneState) => ringsPassed(s) * 100 + Math.max(0, Math.round((c.par * 2 - s.t) * 10));

/** The helper (and the checks): aim at the next ring. */
export function autoFly(c: Course, s: PlaneState): { x: number; y: number } {
  const r = c.rings[Math.min(s.next, c.rings.length - 1)];
  return { x: Math.max(-1, Math.min(1, (r.x - s.x) * 0.9)), y: Math.max(-1, Math.min(1, (r.y - s.y) * 0.9)) };
}

export function autoFlight(c: Course, stats: PlaneStats, dt = 1 / 60): PlaneState {
  const p = planeParams(stats);
  let s = planeStart(c);
  while (!s.done && s.t < 300) s = flyStep(c, p, s, autoFly(c, s), dt);
  return s;
}
