// Build Lab — the car race: a time trial on a closed track. Pure and deterministic: the 3D race
// (RaceTest.tsx) calls step() every frame, and scripts/verify-botopia.mjs drives the weakest and the
// strongest car with the same autopilot to prove every car can finish and that stats matter.
//
// Stats: Speed = top speed and pick-up, Grip = how hard the car can turn at speed (too fast in a bend
// and it runs wide), Weight = heavy cars lose less speed on the grass but pick up speed more slowly.
// There are no walls: off the road the car is just slower, and far off the road Nano puts it back.

export interface Track {
  id: string;
  name: string;
  /** closed loop of control points (metres, x and z); the race starts at the first one */
  points: Array<[number, number]>;
  /** road width in metres */
  width: number;
  /** lap times (seconds) for 3 and 2 stars; finishing at all is 1 star */
  stars3: number;
  stars2: number;
  /** a lap slower than this means something is broken (the checks use it) */
  limit: number;
}

export const TRACKS: Track[] = [
  {
    id: "loop",
    name: "Botopia Loop",
    points: [
      [0, 0], [40, 0], [70, 10], [82, 35], [66, 56], [42, 50], [26, 66], [0, 72], [-26, 58], [-32, 28], [-20, 6],
    ],
    width: 8,
    stars3: 17,
    stars2: 20.5,
    limit: 90,
  },
];

export interface CarStats {
  speed: number;
  grip: number;
  weight: number;
}

export interface CarParams {
  vmax: number;
  accel: number;
  turn: number;
  lat: number;
  offFactor: number;
}

export function carParams(s: CarStats): CarParams {
  return {
    vmax: 11 + s.speed * 1.5,
    accel: Math.max(3, 7 + s.speed * 0.45 - s.weight * 0.35),
    turn: 1.6 + s.grip * 0.12,
    lat: 7 + s.grip * 1.7,
    offFactor: Math.min(0.75, 0.4 + s.weight * 0.035),
  };
}

export interface TrackPath {
  /** samples about 1 m apart */
  pts: Array<[number, number]>;
  /** arc length at each sample */
  cum: number[];
  length: number;
  width: number;
}

/** A smooth closed curve through the control points (Catmull-Rom), sampled about every metre. */
export function trackPath(t: Track): TrackPath {
  const P = t.points;
  const n = P.length;
  const raw: Array<[number, number]> = [];
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n],
      p1 = P[i],
      p2 = P[(i + 1) % n],
      p3 = P[(i + 2) % n];
    const seg = Math.max(4, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1])));
    for (let k = 0; k < seg; k++) {
      const u = k / seg,
        u2 = u * u,
        u3 = u2 * u;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
      raw.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  const cum = [0];
  for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const last = raw[raw.length - 1];
  const length = cum[cum.length - 1] + Math.hypot(raw[0][0] - last[0], raw[0][1] - last[1]);
  return { pts: raw, cum, length, width: t.width };
}

export interface CarState {
  x: number;
  z: number;
  /** heading in radians: 0 = +z, turning left is positive */
  h: number;
  v: number;
  /** nearest sample index */
  i: number;
  /** distance driven along the track this lap (can go down when driving backwards) */
  dist: number;
  t: number;
  off: boolean;
  done: boolean;
  /** Nano put the car back on the road this many times */
  rescues: number;
}

export function startState(p: TrackPath): CarState {
  const [x, z] = p.pts[0];
  const [x2, z2] = p.pts[3];
  return { x, z, h: Math.atan2(x2 - x, z2 - z), v: 0, i: 0, dist: 0, t: 0, off: false, done: false, rescues: 0 };
}

const wrapAngle = (a: number) => {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
};

/** Nearest sample to (x, z), searching near the last one. */
function nearest(p: TrackPath, x: number, z: number, from: number): { i: number; d: number } {
  const n = p.pts.length;
  let best = from,
    bd = Infinity;
  for (let k = -15; k <= 40; k++) {
    const j = (((from + k) % n) + n) % n;
    const d = Math.hypot(p.pts[j][0] - x, p.pts[j][1] - z);
    if (d < bd) {
      bd = d;
      best = j;
    }
  }
  return { i: best, d: bd };
}

/** The helper's steering: aim at a point a little ahead on the road. -1..1 (positive = left). */
export function autoSteer(p: TrackPath, s: CarState): number {
  const n = p.pts.length;
  const ahead = Math.round(5 + s.v * 0.35);
  const [tx, tz] = p.pts[(s.i + ahead) % n];
  const want = Math.atan2(tx - s.x, tz - s.z);
  return Math.max(-1, Math.min(1, wrapAngle(want - s.h) * 2.2));
}

export interface CarInput {
  /** -1..1, positive = left */
  steer: number;
  /** 1 = go, 0 = coast, -1 = brake */
  gas: number;
}

/** One physics step of dt seconds. Returns the new state (the old one is not changed). */
export function step(p: TrackPath, c: CarParams, s0: CarState, input: CarInput, dt: number): CarState {
  const s = { ...s0 };
  if (s.done) return s;
  s.t += dt;
  const top = s.off ? c.vmax * c.offFactor : c.vmax;
  if (input.gas > 0) s.v += c.accel * dt * (s.v > top ? -1.5 : 1);
  else if (input.gas < 0) s.v -= 14 * dt;
  else s.v -= 2 * dt;
  if (s.v > top) s.v = Math.max(top, s.v - 9 * dt);
  s.v = Math.max(0, s.v);
  // turning: the most the tyres allow at this speed (too fast in a bend and the car runs wide)
  const maxTurn = Math.min(c.turn, c.lat / Math.max(s.v, 1));
  const steer = Math.max(-1, Math.min(1, input.steer));
  s.h = wrapAngle(s.h + steer * maxTurn * dt);
  s.x += Math.sin(s.h) * s.v * dt;
  s.z += Math.cos(s.h) * s.v * dt;
  const n = p.pts.length;
  const near = nearest(p, s.x, s.z, s.i);
  // distance along the track: forward steps add, backward steps take away (wrapping at the start)
  let di = near.i - s.i;
  if (di < -n / 2) di += n;
  if (di > n / 2) di -= n;
  const segLen = p.length / n;
  s.dist += di * segLen;
  s.i = near.i;
  s.off = near.d > p.width / 2;
  // far off the road: Nano lifts the car back onto it, facing the right way
  if (near.d > p.width * 2.5) {
    const [x, z] = p.pts[s.i];
    const [x2, z2] = p.pts[(s.i + 3) % n];
    s.x = x;
    s.z = z;
    s.h = Math.atan2(x2 - x, z2 - z);
    s.v *= 0.3;
    s.rescues++;
  }
  if (s.dist >= p.length - segLen * 1.5 && s.i < n / 4) s.done = true;
  return s;
}

export function raceStars(t: Track, seconds: number): number {
  return seconds <= t.stars3 ? 3 : seconds <= t.stars2 ? 2 : 1;
}

/** Drives a whole lap with the helper's steering and full gas (the checks, and the "Nano drives" demo). */
export function autoLap(t: Track, stats: CarStats, dt = 1 / 60): { time: number; done: boolean; rescues: number } {
  const p = trackPath(t);
  const c = carParams(stats);
  let s = startState(p);
  while (!s.done && s.t < t.limit) s = step(p, c, s, { steer: autoSteer(p, s), gas: 1 }, dt);
  return { time: Math.round(s.t * 100) / 100, done: s.done, rescues: s.rescues };
}
