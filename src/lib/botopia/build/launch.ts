// Build Lab — the spaceship: launch to orbit, then land softly on the moon. Pure and deterministic.
//
// Launch: hold Thrust; the rocket climbs while it has fuel. Reach ORBIT to go on. If it runs out
// and falls back, Nano refuels it on the pad and the child tries again (nobody gets stuck: the
// checks prove even the weakest ship reaches orbit at full thrust).
// Landing: the moon pulls gently; burn the engine to slow down. Land slower than the safe speed for
// a soft landing (more Safety = a faster landing is still safe). A hard landing still ends the run
// (the crew bounces and is fine), with 1 star.

export const ORBIT = 120;
export const EARTH_G = 9;
export const MOON_G = 1.6;
export const MOON_START = { h: 50, v: -6 };

export interface ShipStats {
  thrust: number;
  fuel: number;
  safety: number;
}

export interface ShipParams {
  /** launch engine push (m/s²) and burn time (s) */
  lift: number;
  burn: number;
  /** landing engine push and burn time */
  brake: number;
  landBurn: number;
  /** fastest safe touchdown (m/s) */
  safe: number;
}

export function shipParams(s: ShipStats): ShipParams {
  return {
    lift: 10 + s.thrust * 1.6,
    burn: 3 + s.fuel * 0.8,
    brake: 2.5 + s.thrust * 0.35,
    landBurn: 4 + s.fuel * 0.8,
    safe: 1.5 + s.safety * 0.35,
  };
}

export interface LaunchState {
  h: number;
  v: number;
  fuel: number;
  t: number;
  /** reached orbit */
  orbit: boolean;
  /** fell back to the pad (Nano refuels it) */
  fell: boolean;
}

export const launchStart = (p: ShipParams): LaunchState => ({ h: 0, v: 0, fuel: p.burn, t: 0, orbit: false, fell: false });

export function launchStep(p: ShipParams, s0: LaunchState, thrust: boolean, dt: number): LaunchState {
  const s = { ...s0 };
  if (s.orbit) return s;
  s.t += dt;
  const on = thrust && s.fuel > 0;
  if (on) s.fuel = Math.max(0, s.fuel - dt);
  s.v += ((on ? p.lift : 0) - EARTH_G) * dt;
  s.h += s.v * dt;
  if (s.h <= 0) {
    s.h = 0;
    if (s.v < 0) {
      s.v = 0;
      if (s.fuel <= 0) s.fell = true;
    }
  }
  if (s.h >= ORBIT) s.orbit = true;
  return s;
}

export interface LandState {
  h: number;
  v: number;
  fuel: number;
  t: number;
  landed: boolean;
  /** touchdown speed (m/s, positive) */
  touch: number;
}

export const landStart = (p: ShipParams): LandState => ({ h: MOON_START.h, v: MOON_START.v, fuel: p.landBurn, t: 0, landed: false, touch: 0 });

export function landStep(p: ShipParams, s0: LandState, burn: boolean, dt: number): LandState {
  const s = { ...s0 };
  if (s.landed) return s;
  s.t += dt;
  const on = burn && s.fuel > 0;
  if (on) s.fuel = Math.max(0, s.fuel - dt);
  s.v += ((on ? p.brake : 0) - MOON_G) * dt;
  // the engine can't push the ship back up into space: it hovers at most
  if (s.h >= MOON_START.h && s.v > 0) s.v = 0;
  s.h += s.v * dt;
  if (s.h <= 0) {
    s.h = 0;
    s.landed = true;
    s.touch = Math.round(-s.v * 100) / 100;
    s.v = 0;
  }
  return s;
}

/** 3 = perfect (under half the safe speed, with fuel to spare), 2 = soft, 1 = bumpy but safe. */
export function landStars(p: ShipParams, s: LandState): number {
  if (s.touch <= p.safe * 0.5 && s.fuel >= p.landBurn * 0.2) return 3;
  return s.touch <= p.safe ? 2 : 1;
}

/** Points: a soft touchdown and fuel left over. */
export const landScore = (p: ShipParams, s: LandState) => Math.round(Math.max(0, p.safe * 2 - s.touch) * 100 + (s.fuel / p.landBurn) * 200);

/** The helper's landing: burn whenever it falls faster than it should for its height. */
export function autoBurn(p: ShipParams, s: LandState): boolean {
  const want = -Math.max(p.safe * 0.4, Math.sqrt(Math.max(0, s.h)) * 0.9);
  return s.v < want;
}

/** The checks: launch at full thrust, then land with the helper. */
export function autoMission(stats: ShipStats, dt = 1 / 60): { orbit: boolean; launch: LaunchState; land: LandState; stars: number } {
  const p = shipParams(stats);
  let l = launchStart(p);
  while (!l.orbit && !l.fell && l.t < 60) l = launchStep(p, l, true, dt);
  let m = landStart(p);
  while (!m.landed && m.t < 120) m = landStep(p, m, autoBurn(p, m), dt);
  return { orbit: l.orbit, launch: l, land: m, stars: landStars(p, m) };
}
