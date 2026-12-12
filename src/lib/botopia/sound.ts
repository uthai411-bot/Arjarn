// Botopia sound: every effect, Nano's voice, the music and the island ambience are made live
// with Web Audio, so there are no audio files to license or download. The music is a little
// kids' band: piano, guitar, ukulele (plucked-string synthesis), xylophone, bass and drums.
//
// One idea gives the game its own voice: the "Botopia motif", four notes (G C E D) that ask
// "ready?". It opens every level, comes back resolved (… G C) in the win fanfare, badges and
// the hub tune, and Nano's chirps are built from the same notes. Each world plays it on its
// own instrument: World 1 wooden marimba (blocks), World 2 kalimba (Python), World 3 chip-tune
// arpeggios (algorithms), World 4 glass bells over a soft pad (AI & data), and the university
// worlds: World 5 electric piano, World 6 synth lead, World 7 vibraphone, World 8 brass.
//
// Gentle by design: soft levels behind a limiter, no alarms, countdowns or harsh buzzers, the
// music ducks while Nano runs, pauses with the tab, and fades away once the 20-minute break
// time is reached. Effects and music each have their own switch (saved on this device).

import type { Theme } from "./levels";

// ------------------------------------------------------------ settings

/** How Nano talks at big moments: cute robot chirps (default), spoken words, or quiet. */
export type TalkMode = "chirps" | "words" | "off";

export interface SoundPrefs {
  sfx: boolean;
  music: boolean;
  talk: TalkMode;
}
const PREF_KEY = "ajarn.botopia.sound";
let prefs: SoundPrefs = { sfx: true, music: true, talk: "chirps" };
let prefsLoaded = false;
const prefListeners = new Set<() => void>();

function loadPrefs() {
  if (prefsLoaded || typeof window === "undefined") return;
  prefsLoaded = true;
  try {
    const p = JSON.parse(window.localStorage.getItem(PREF_KEY) ?? "null") as Partial<SoundPrefs> | null;
    if (p) prefs = { sfx: p.sfx !== false, music: p.music !== false, talk: p.talk === "words" || p.talk === "off" ? p.talk : "chirps" };
  } catch {
    // keep the defaults
  }
}

export function getSoundPrefs(): SoundPrefs {
  loadPrefs();
  return prefs;
}

export function setSoundPrefs(p: Partial<SoundPrefs>): void {
  loadPrefs();
  prefs = { ...prefs, ...p };
  try {
    window.localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
  } catch {
    // private mode: the switch still works for this visit
  }
  prefListeners.forEach((f) => f());
  applyScene();
}

export function onSoundPrefs(f: () => void): () => void {
  prefListeners.add(f);
  return () => prefListeners.delete(f);
}

// ------------------------------------------------------------ audio graph

let ctx: AudioContext | null = null;
let master: GainNode;
let sfxBus: GainNode;
let musicBus: GainNode;
let ambBus: GainNode;
let noiseBuf: AudioBuffer;
let meter: AnalyserNode | null = null;

const MUSIC_LEVEL = 0.12;
const AMB_LEVEL = 0.55;

function init(): boolean {
  if (ctx) return true;
  if (typeof window === "undefined") return false;
  const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!C) return false;
  const c = new C();
  ctx = c;
  const limiter = c.createDynamicsCompressor();
  limiter.threshold.value = -16;
  limiter.knee.value = 8;
  limiter.ratio.value = 8;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.25;
  master = c.createGain();
  master.gain.value = 0.85;
  master.connect(limiter).connect(c.destination);
  if (process.env.NODE_ENV !== "production") {
    meter = c.createAnalyser();
    meter.fftSize = 2048;
    limiter.connect(meter);
  }
  sfxBus = c.createGain();
  sfxBus.gain.value = 0.9;
  sfxBus.connect(master);
  musicBus = c.createGain();
  musicBus.gain.value = 0;
  musicBus.connect(master);
  ambBus = c.createGain();
  ambBus.gain.value = 0;
  ambBus.connect(master);
  noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.visibilityState === "hidden") void ctx.suspend();
    else if (unlocked) void ctx.resume();
  });
  return true;
}

let unlocked = false;
let unlockInstalled = false;

/** Browsers only allow sound after the first tap or key press: start the audio then. */
export function installAudioUnlock(): void {
  if (unlockInstalled || typeof window === "undefined") return;
  unlockInstalled = true;
  const go = () => {
    if (!init() || !ctx) return;
    unlocked = true;
    if (ctx.state === "running") applyScene();
    else void ctx.resume().then(applyScene);
  };
  for (const ev of ["pointerdown", "touchend", "keydown"]) window.addEventListener(ev, go, { capture: true, passive: true });
}

const live = () => !!ctx && unlocked && ctx.state === "running";
const now = () => (ctx as AudioContext).currentTime;

// ------------------------------------------------------------ building blocks

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** One enveloped oscillator; optional pitch slide and filter. */
function tone(
  type: OscillatorType,
  f: number,
  t: number,
  attack: number,
  decay: number,
  peak: number,
  out: AudioNode,
  o: { to?: number; slide?: number; filter?: BiquadFilterType; ff?: number; q?: number; ffTo?: number } = {},
) {
  const c = ctx as AudioContext;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.slide ?? attack + decay));
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  if (o.filter) {
    const fl = c.createBiquadFilter();
    fl.type = o.filter;
    fl.frequency.setValueAtTime(o.ff ?? 1000, t);
    if (o.ffTo) fl.frequency.exponentialRampToValueAtTime(o.ffTo, t + attack + decay);
    fl.Q.value = o.q ?? 0.7;
    osc.connect(fl).connect(g);
  } else osc.connect(g);
  g.connect(out);
  osc.start(t);
  osc.stop(t + attack + decay + 0.05);
}

/** A burst of filtered noise (steps, splashes, rocks, wind gusts). */
function noise(t: number, dur: number, peak: number, out: AudioNode, type: BiquadFilterType, f: number, o: { q?: number; fTo?: number; attack?: number } = {}) {
  const c = ctx as AudioContext;
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  const fl = c.createBiquadFilter();
  fl.type = type;
  fl.frequency.setValueAtTime(f, t);
  if (o.fTo) fl.frequency.exponentialRampToValueAtTime(o.fTo, t + dur);
  fl.Q.value = o.q ?? 0.7;
  const g = c.createGain();
  const a = o.attack ?? 0.004;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + dur);
  src.connect(fl).connect(g).connect(out);
  src.start(t, Math.random() * 1.5);
  src.stop(t + a + dur + 0.05);
}

// ------------------------------------------------------------ instruments

type Inst = (t: number, m: number, dur: number, vel: number, out: AudioNode) => void;

/** World 1: wooden marimba, like tapping toy blocks. */
const marimba: Inst = (t, m, dur, vel, out) => {
  const f = mtof(m);
  tone("sine", f, t, 0.004, 0.22 + Math.min(dur, 0.8) * 0.5, 0.5 * vel, out);
  tone("sine", f * 3.93, t, 0.002, 0.06, 0.14 * vel, out);
  noise(t, 0.012, 0.05 * vel, out, "bandpass", 2500, { q: 2 });
};

/** World 2: kalimba (thumb piano) with its little metal ping. */
const kalimba: Inst = (t, m, dur, vel, out) => {
  const f = mtof(m);
  tone("sine", f, t, 0.003, 0.45 + Math.min(dur, 0.8) * 0.4, 0.42 * vel, out);
  tone("sine", f * 5.95, t, 0.001, 0.035, 0.1 * vel, out);
  tone("triangle", f * 2, t, 0.003, 0.14, 0.07 * vel, out);
};

/** World 3: chip-tune square with a closing filter. */
const chip: Inst = (t, m, dur, vel, out) => {
  tone("square", mtof(m), t, 0.003, Math.min(0.1 + dur * 0.35, 0.4), 0.15 * vel, out, { filter: "lowpass", ff: 3600, ffTo: 800 });
};

/** World 4: glassy FM bell. */
const glass: Inst = (t, m, dur, vel, out) => {
  const c = ctx as AudioContext;
  const f = mtof(m);
  const car = c.createOscillator();
  const mod = c.createOscillator();
  const mg = c.createGain();
  const g = c.createGain();
  car.frequency.value = f;
  mod.frequency.value = f * 3.5;
  mg.gain.setValueAtTime(f * 1.6, t);
  mg.gain.exponentialRampToValueAtTime(f * 0.04, t + 0.7);
  mod.connect(mg).connect(car.frequency);
  const end = t + 0.8 + Math.min(dur, 1) * 0.5;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.3 * vel, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, end);
  car.connect(g).connect(out);
  car.start(t);
  mod.start(t);
  car.stop(end + 0.05);
  mod.stop(end + 0.05);
};

/** World 5: warm electric piano (lo-fi keys) with a gentle wobble. */
const epiano: Inst = (t, m, dur, vel, out) => {
  const f = mtof(m);
  const len = 0.5 + Math.min(dur, 1) * 0.6;
  tone("sine", f, t, 0.004, len, 0.3 * vel, out);
  tone("sine", f * 1.003, t, 0.004, len, 0.1 * vel, out);
  tone("triangle", f * 2, t, 0.002, 0.12, 0.06 * vel, out, { filter: "lowpass", ff: 2500 });
};

/** World 6: bright synth lead, two detuned saws through a closing filter. */
const synth: Inst = (t, m, dur, vel, out) => {
  const f = mtof(m);
  for (const det of [-0.004, 0.004]) tone("sawtooth", f * (1 + det), t, 0.004, Math.min(0.12 + dur * 0.5, 0.6), 0.07 * vel, out, { filter: "lowpass", ff: 4200, ffTo: 900 });
};

/** World 7: vibraphone, soft metal bars with a slow shimmer (tremolo). */
const vibes: Inst = (t, m, dur, vel, out) => {
  const c = ctx as AudioContext;
  const f = mtof(m);
  const end = t + 0.9 + Math.min(dur, 1) * 0.6;
  const o = c.createOscillator();
  o.frequency.value = f;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.28 * vel, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, end);
  const trem = c.createGain();
  trem.gain.value = 1;
  const lfo = c.createOscillator();
  lfo.frequency.value = 5.5;
  const depth = c.createGain();
  depth.gain.value = 0.3;
  lfo.connect(depth).connect(trem.gain);
  o.connect(g).connect(trem).connect(out);
  o.start(t);
  lfo.start(t);
  o.stop(end + 0.05);
  lfo.stop(end + 0.05);
  tone("sine", f * 4, t, 0.001, 0.05, 0.05 * vel, out);
};

/** World 8: bright brass, two saws with a filter that opens on the attack like a trumpet. */
const brass: Inst = (t, m, dur, vel, out) => {
  const f = mtof(m);
  const len = Math.min(0.15 + dur * 0.8, 1.2);
  for (const det of [-0.003, 0.003]) tone("sawtooth", f * (1 + det), t, 0.03, len, 0.075 * vel, out, { filter: "lowpass", ff: 2800, ffTo: 1000, q: 1.2 });
};

/** Soft sustained pad (World 4 chords, World 8 strings). */
const pad: Inst = (t, m, dur, vel, out) => {
  const c = ctx as AudioContext;
  const f = mtof(m);
  const fl = c.createBiquadFilter();
  fl.type = "lowpass";
  fl.frequency.value = 1000;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.09 * vel, t + 0.4);
  g.gain.setValueAtTime(0.09 * vel, t + Math.max(dur, 0.45));
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, 0.45) + 0.7);
  fl.connect(g).connect(out);
  for (const det of [-8, 8]) {
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = f;
    o.detune.value = det;
    o.connect(fl);
    o.start(t);
    o.stop(t + Math.max(dur, 0.45) + 0.8);
  }
};


// ------------------------------------------------------------ the kids' band

/** Xylophone: bright wooden bars (a little harder than the marimba). */
const xylo: Inst = (t, m, dur, vel, out) => {
  const f = mtof(m);
  tone("sine", f, t, 0.002, 0.28, 0.42 * vel, out);
  tone("sine", f * 3, t, 0.001, 0.08, 0.16 * vel, out);
  noise(t, 0.01, 0.07 * vel, out, "bandpass", 3500, { q: 2 });
};

/** Glockenspiel: little metal bars for sparkles. */
const glock: Inst = (t, m, dur, vel, out) => {
  const f = mtof(m);
  tone("sine", f, t, 0.001, 0.9, 0.2 * vel, out);
  tone("sine", f * 2.76, t, 0.001, 0.25, 0.07 * vel, out);
  tone("sine", f * 5.4, t, 0.001, 0.08, 0.04 * vel, out);
};

let pianoWave: PeriodicWave | null = null;

/** Piano: a hammered string with a bright attack that mellows, and a damper when the key lifts. */
const piano: Inst = (t, m, dur, vel, out) => {
  const c = ctx as AudioContext;
  if (!pianoWave) {
    const amps = [0, 1, 0.5, 0.3, 0.2, 0.13, 0.08, 0.05, 0.03];
    pianoWave = c.createPeriodicWave(new Float32Array(amps.length), Float32Array.from(amps));
  }
  const f = mtof(m);
  const ring = Math.max(0.6, 2.4 - (m - 60) * 0.035);
  const end = t + Math.min(ring, Math.max(dur, 0.15) + 0.35);
  const fl = c.createBiquadFilter();
  fl.type = "lowpass";
  fl.frequency.setValueAtTime(Math.min(f * 9, 12000), t);
  fl.frequency.exponentialRampToValueAtTime(Math.max(f * 2, 500), t + 1.2);
  const g = c.createGain();
  const peak = 0.2 * vel;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + 0.003);
  g.gain.exponentialRampToValueAtTime(peak * 0.4, Math.min(t + 0.3, end - 0.05));
  g.gain.exponentialRampToValueAtTime(0.0001, end);
  fl.connect(g).connect(out);
  for (const det of [-4, 4]) {
    const o = c.createOscillator();
    o.setPeriodicWave(pianoWave);
    o.frequency.value = f;
    o.detune.value = det;
    o.connect(fl);
    o.start(t);
    o.stop(end + 0.05);
  }
  noise(t, 0.02, 0.04 * vel, out, "bandpass", Math.min(f * 4, 6000), { q: 1 });
};

/** Plucked strings (Karplus-Strong): a burst of noise looping through a tiny delay rings like a real string. */
type StringKind = "guitar" | "uke" | "bass";
const STRINGS: Record<StringKind, { secs: number; decay: number; bright: number }> = {
  guitar: { secs: 1.8, decay: 0.996, bright: 0.5 },
  uke: { secs: 1.1, decay: 0.993, bright: 0.7 },
  bass: { secs: 1.5, decay: 0.995, bright: 0.22 },
};
const stringCache = new Map<string, { buf: AudioBuffer; rate: number }>();

function stringNote(kind: StringKind, m: number) {
  const key = kind + m;
  const hit = stringCache.get(key);
  if (hit) return hit;
  const c = ctx as AudioContext;
  const sr = c.sampleRate;
  const f = mtof(m);
  const { secs, decay, bright } = STRINGS[kind];
  const P = Math.max(2, Math.round(sr / f - 0.5));
  const len = Math.floor(sr * secs);
  const buf = c.createBuffer(1, len, sr);
  const y = buf.getChannelData(0);
  let lp = 0;
  for (let i = 0; i < P && i < len; i++) {
    lp += bright * (Math.random() * 2 - 1 - lp);
    y[i] = lp;
  }
  for (let i = P; i < len; i++) y[i] = decay * 0.5 * (y[i - P] + y[i - P - 1 >= 0 ? i - P - 1 : i - P]);
  let mx = 0;
  for (let i = 0; i < len; i++) mx = Math.max(mx, Math.abs(y[i]));
  if (mx > 0) for (let i = 0; i < len; i++) y[i] *= 0.8 / mx;
  // the loop is P + 0.5 samples long: nudge the playback rate so the note is exactly in tune
  const e = { buf, rate: f / (sr / (P + 0.5)) };
  stringCache.set(key, e);
  return e;
}

function pluck(kind: StringKind, t: number, m: number, dur: number, peak: number, out: AudioNode) {
  const c = ctx as AudioContext;
  const { buf, rate } = stringNote(kind, m);
  const src = c.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = rate;
  const g = c.createGain();
  const end = Math.min(t + buf.duration / rate, t + Math.max(dur, 0.1) + 0.3);
  g.gain.setValueAtTime(peak, t);
  g.gain.setValueAtTime(peak, Math.max(t, end - 0.12));
  g.gain.exponentialRampToValueAtTime(0.0001, end);
  if (kind === "bass") {
    const fl = c.createBiquadFilter();
    fl.type = "lowpass";
    fl.frequency.value = 1100;
    src.connect(fl).connect(g);
  } else src.connect(g);
  g.connect(out);
  src.start(t);
  src.stop(end + 0.02);
}

const guitar: Inst = (t, m, dur, vel, out) => pluck("guitar", t, m, dur, 0.32 * vel, out);
const uke: Inst = (t, m, dur, vel, out) => pluck("uke", t, m, dur, 0.28 * vel, out);
const bassGtr: Inst = (t, m, dur, vel, out) => pluck("bass", t, m, dur, 0.55 * vel, out);

/** A strum: the strings sound one after another, low to high going down, high to low (softer) going up. */
function strum(inst: Inst, t: number, notes: number[], dur: number, vel: number, down: boolean, out: AudioNode) {
  (down ? notes : [...notes].reverse()).forEach((m, i) => inst(t + i * 0.016, m, dur, down ? vel : vel * 0.65, out));
}

/** A small drum kit. */
const drums = {
  kick: (t: number, v: number, out: AudioNode) => {
    tone("sine", 150, t, 0.002, 0.2, 0.55 * v, out, { to: 45, slide: 0.12 });
    noise(t, 0.012, 0.1 * v, out, "lowpass", 3000);
  },
  snare: (t: number, v: number, out: AudioNode) => {
    noise(t, 0.14, 0.2 * v, out, "bandpass", 1900, { q: 0.8 });
    tone("triangle", 200, t, 0.002, 0.08, 0.16 * v, out, { to: 150 });
  },
  clap: (t: number, v: number, out: AudioNode) => {
    [0, 0.011, 0.022].forEach((d) => noise(t + d, 0.012, 0.15 * v, out, "bandpass", 1400, { q: 1.2 }));
    noise(t + 0.03, 0.12, 0.1 * v, out, "bandpass", 1300, { q: 1 });
  },
  hat: (t: number, v: number, out: AudioNode) => noise(t, 0.035, 0.06 * v, out, "highpass", 7500),
  openHat: (t: number, v: number, out: AudioNode) => noise(t, 0.22, 0.045 * v, out, "highpass", 7000),
  tamb: (t: number, v: number, out: AudioNode) => noise(t, 0.06, 0.05 * v, out, "bandpass", 8500, { q: 2 }),
  shaker: (t: number, v: number, out: AudioNode) => noise(t, 0.045, 0.04 * v, out, "highpass", 6500, { attack: 0.012 }),
  wood: (t: number, v: number, out: AudioNode) => tone("sine", 1250, t, 0.002, 0.035, 0.12 * v, out, { to: 900 }),
  tom: (t: number, f: number, v: number, out: AudioNode) => tone("sine", f, t, 0.002, 0.22, 0.4 * v, out, { to: f * 0.6 }),
  crash: (t: number, v: number, out: AudioNode) => noise(t, 1.2, 0.06 * v, out, "highpass", 5000, { attack: 0.002 }),
  /** a brush swept across the snare */
  brush: (t: number, v: number, out: AudioNode) => noise(t, 0.16, 0.07 * v, out, "bandpass", 3200, { q: 0.6, attack: 0.02 }),
  /** jazz ride cymbal: a ping with a long shimmer */
  ride: (t: number, v: number, out: AudioNode) => {
    noise(t, 0.35, 0.03 * v, out, "highpass", 6000);
    tone("sine", 3400, t, 0.001, 0.12, 0.012 * v, out);
  },
};

// ------------------------------------------------------------ the Botopia motif

const PENT = [0, 2, 4, 7, 9];
/** G C E D: "ready?" (relative to the key's C) */
const MOTIF = [-5, 0, 4, 2];
/** … G C: "done!" */
const MOTIF_END = [-5, 0, 4, 2, 7, 12];

// ------------------------------------------------------------ music

export type MusicId = "hub" | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
type Comp = "uke" | "bounce" | "pick" | "rock" | "piano" | "lofi" | "arp" | "jazz" | "orch";
type Beat = "pop" | "march" | "light" | "rock" | "soft" | "brush" | "synth" | "swing" | "anthem";

interface Style {
  key: number;
  bpm: number;
  prog: number[];
  /** the tune */
  lead: Inst;
  /** who plays the chords, and how */
  comp: Comp;
  beat: Beat;
  /** a glockenspiel doubles the motif */
  sparkle: boolean;
  pad: boolean;
  seed: number;
  /** the bass walks up the chord on every beat (jazz) */
  walk?: boolean;
  /** off-beat eighths come a little late, for a swing feel */
  swing?: boolean;
}

// Each world has its own little band (all built from the same tune, the Botopia motif):
//   plaza   piano + ukulele strum + bass + bouncy drums + glockenspiel
//   World 1 xylophone + piano "oom-pah" + bass + toy march drums       (blocks, the youngest)
//   World 2 piano + finger-picked guitar + bass + light drums          (Python)
//   World 3 chip-tune + strummed guitar + bass + full drum kit          (algorithms)
//   World 4 glass bells + soft piano chords + pad + soft drums         (AI & data)
//   World 5 lo-fi electric piano + lazy piano chords + bass + brushed drums  (university Year 1)
//   World 6 synthwave lead + synth arpeggios + bass + electronic drums      (Year 2)
//   World 7 jazz trio: vibraphone + piano comping + walking bass + swing ride (Year 3)
//   World 8 orchestral pop: brass + strings + piano + big drums + glockenspiel (Year 4, the finale)
const STYLES: Record<MusicId, Style> = {
  hub: { key: 72, bpm: 108, prog: [0, 4, 5, 3], lead: piano, comp: "uke", beat: "pop", sparkle: true, pad: false, seed: 11 },
  1: { key: 72, bpm: 100, prog: [0, 3, 0, 4], lead: xylo, comp: "bounce", beat: "march", sparkle: false, pad: false, seed: 21 },
  2: { key: 74, bpm: 96, prog: [0, 5, 3, 4], lead: piano, comp: "pick", beat: "light", sparkle: false, pad: false, seed: 31 },
  3: { key: 69, bpm: 112, prog: [5, 3, 0, 4], lead: chip, comp: "rock", beat: "rock", sparkle: false, pad: false, seed: 41 },
  4: { key: 71, bpm: 84, prog: [0, 2, 3, 4], lead: glass, comp: "piano", beat: "soft", sparkle: true, pad: true, seed: 51 },
  5: { key: 70, bpm: 80, prog: [0, 5, 1, 4], lead: epiano, comp: "lofi", beat: "brush", sparkle: false, pad: false, seed: 61 },
  6: { key: 73, bpm: 116, prog: [5, 3, 0, 4], lead: synth, comp: "arp", beat: "synth", sparkle: false, pad: false, seed: 71 },
  7: { key: 72, bpm: 104, prog: [1, 4, 0, 5], lead: vibes, comp: "jazz", beat: "swing", sparkle: false, pad: false, seed: 81, walk: true, swing: true },
  8: { key: 74, bpm: 96, prog: [0, 4, 5, 3], lead: brass, comp: "orch", beat: "anthem", sparkle: true, pad: true, seed: 91 },
};

const SCALE = [0, 2, 4, 5, 7, 9, 11];
function triad(deg: number) {
  return [0, 2, 4].map((k) => SCALE[(deg + k) % 7] + ((deg + k) >= 7 ? 12 : 0));
}
/** The chord's seventh, above its triad (lo-fi and jazz chords). */
const seventh = (deg: number) => SCALE[(deg + 6) % 7] + (deg + 6 >= 7 ? 12 : 0);

const RHYTHMS: Array<Array<[number, number]>> = [
  [[0, 2], [2, 2], [4, 2], [6, 2]],
  [[0, 3], [3, 1], [4, 4]],
  [[0, 1], [1, 1], [2, 2], [4, 1], [5, 3]],
  [[0, 2], [2, 1], [3, 1], [4, 4]],
  [[0, 4], [4, 2], [6, 2]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [4, 4]],
];

type Note = [start: number, len: number, rel: number];

/** The lead line for one bar, in eighths: the motif opens each 8-bar phrase, the rest is a pentatonic walk. */
function barMelody(st: Style, bar: number): Note[] {
  const pb = bar % 8;
  if (pb === 0) return MOTIF.map((n, i) => [i, i === 3 ? 4 : 1, n] as Note);
  if (pb === 4) return MOTIF.map((n, i) => [i, i === 3 ? 4 : 1, n + (i === 3 ? 5 : 2)] as Note);
  const r = mulberry(st.seed * 1000 + (bar % 32));
  const chordRoot = SCALE[st.prog[bar % st.prog.length]];
  const pool: number[] = [];
  for (const o of [-12, 0, 12]) for (const p of PENT) pool.push(p + o);
  let idx = pool.findIndex((p) => p >= chordRoot);
  if (idx < 0) idx = 5;
  if (pb === 7) return [[0, 2, pool[idx + 1] ?? 4], [2, 2, 2], [4, 4, 0]];
  const rhythm = RHYTHMS[Math.floor(r() * RHYTHMS.length)];
  const out: Note[] = [];
  for (const [s, l] of rhythm) {
    if (pb === 3 && s >= 4) break; // breathe at the half phrase
    idx = Math.max(2, Math.min(pool.length - 3, idx + Math.floor(r() * 5) - 2));
    out.push([s, l, pool[idx]]);
  }
  return out;
}

// drum patterns, one character per eighth note ("x" hit, "o" soft hit)
const BEATS: Record<Beat, Partial<Record<"kick" | "snare" | "clap" | "hat" | "tamb" | "shaker" | "wood" | "openHat" | "brush" | "ride", string>>> = {
  pop: { kick: "x..x.x..", clap: "..x...x.", hat: "xoxoxoxo", tamb: ".x.x.x.x" },
  march: { kick: "x...x...", snare: "..x...xo", wood: ".x.x.x.x" },
  light: { kick: "x.....x.", clap: "....x...", shaker: "oxoxoxox" },
  rock: { kick: "x..xx...", snare: "..x...x.", hat: "xxxxxxxx", openHat: ".......x" },
  soft: { kick: "x.......", hat: "..o...o.", shaker: "....o..." },
  brush: { kick: "x.....o.", brush: "..x...x.", shaker: "oooooooo" },
  synth: { kick: "x...x...", clap: "..x...x.", hat: ".x.x.x.x", openHat: ".......o" },
  swing: { kick: "x.......", ride: "x.xxx.xx", brush: "..o...o." },
  anthem: { kick: "x..xx...", snare: "..x...x.", hat: "xoxoxoxo", tamb: ".x.x.x.x" },
};

let music: { id: MusicId; st: Style; next: number; step: number; timer: number; melody: Note[] } | null = null;

function startMusic(id: MusicId) {
  if (!ctx) return;
  if (music?.id === id) return;
  stopMusic(0.6);
  const st = STYLES[id];
  const t0 = now() + 0.15;
  musicBus.gain.cancelScheduledValues(t0 - 0.1);
  musicBus.gain.setValueAtTime(0.0001, t0 - 0.1);
  musicBus.gain.linearRampToValueAtTime(duckTarget(), t0 + 1.5);
  const m = { id, st, next: t0, step: 0, timer: 0, melody: [] as Note[] };
  m.timer = window.setInterval(() => scheduleMusic(m), 50);
  music = m;
  musicBus.gain.linearRampToValueAtTime(duckTarget(), t0 + 1.5);
  scheduleMusic(m);
}

function stopMusic(fade = 1.2) {
  if (!music || !ctx) return;
  const m = music;
  music = null;
  const t = now();
  musicBus.gain.cancelScheduledValues(t);
  musicBus.gain.setValueAtTime(musicBus.gain.value, t);
  musicBus.gain.linearRampToValueAtTime(0.0001, t + fade);
  window.setTimeout(() => window.clearInterval(m.timer), fade * 1000);
}

function scheduleMusic(m: NonNullable<typeof music>) {
  if (!ctx || music !== m) return;
  const st = m.st;
  const eighth = 60 / st.bpm / 2;
  const out = musicBus;
  while (m.next < now() + 0.2) {
    const e = m.step % 8;
    const t = m.next + (st.swing && e % 2 ? eighth / 3 : 0);
    const bar = Math.floor(m.step / 8);
    const deg = st.prog[bar % st.prog.length];
    const tri = triad(deg).map((x) => x + st.key - 12); // around middle C
    const root = tri[0];
    if (e === 0) m.melody = bar % 16 >= 12 ? [] : barMelody(st, bar);

    // bass guitar: root, and the fifth on beat 3
    let bassNote = root - 24;
    if (bassNote < 40) bassNote += 12;
    if (st.walk) {
      // walking bass: root, third, fifth, then a step toward the next chord's root
      if (e % 2 === 0) {
        const nextRoot = SCALE[st.prog[(bar + 1) % st.prog.length]];
        const steps = [0, tri[1] - root, tri[2] - root, nextRoot - SCALE[deg] + (nextRoot >= SCALE[deg] ? -1 : 1)];
        const n = bassNote + steps[e / 2];
        bassGtr(t, n < 38 ? n + 12 : n, eighth * 2, e === 0 ? 1 : 0.85, out);
      }
    } else {
      if (e === 0) bassGtr(t, bassNote, eighth * 3, 1, out);
      if (e === 4) bassGtr(t, bassNote + (st.beat === "rock" ? 0 : 7), eighth * 3, 0.9, out);
      if (st.beat === "rock" && (e === 3 || e === 6)) bassGtr(t, bassNote, eighth, 0.7, out);
    }

    // chords
    const gtr = [root - 12, tri[2] - 12, root, tri[1], tri[2], root + 12];
    const ukeV = [tri[2], root + 12, tri[1] + 12, tri[2] + 12];
    if (st.comp === "uke") {
      const pat = "D.DU.UDU"[e];
      if (pat !== ".") strum(uke, t, ukeV, eighth * 1.5, 0.9, pat === "D", out);
    }
    if (st.comp === "bounce") {
      if (e === 0 || e === 4) piano(t, e === 0 ? root - 12 : tri[2] - 12, eighth * 1.5, 0.7, out);
      if (e === 2 || e === 6) for (const n of tri) piano(t, n, eighth * 1.2, 0.45, out);
    }
    if (st.comp === "pick") guitar(t, gtr[[0, 2, 3, 4, 1, 3, 4, 2][e]], eighth * 3, 0.75, out);
    if (st.comp === "rock") {
      const pat = "D.D.DUDU"[e];
      if (pat !== ".") strum(guitar, t, gtr.slice(0, 4), eighth * 1.2, 0.7, pat === "D", out);
    }
    if (st.comp === "piano" && (e === 0 || e === 3 || e === 6)) for (const n of tri) piano(t, n, eighth * 2.5, 0.4, out);
    const sev = seventh(deg) + st.key - 12;
    if (st.comp === "lofi" && (e === 0 || e === 5)) for (const n of [...tri, sev]) piano(t + 0.02, n, eighth * 3, e === 0 ? 0.32 : 0.22, out);
    if (st.comp === "arp") synth(t, [root, tri[1], tri[2], root + 12, tri[2], tri[1], root + 12, tri[2]][e] + 12, eighth * 0.8, 0.4, out);
    if (st.comp === "jazz" && (e === 0 || e === 3)) for (const n of [tri[1], tri[2], sev]) piano(t, n, eighth * 1.2, 0.3, out);
    if (st.comp === "orch") {
      // the strings: st.pad already holds the chord, so only add the octave on top (same loudness as World 4)
      if (e === 0) pad(t, root + 12, eighth * 8, 0.9, out);
      if (e % 2 === 0) for (const n of tri) piano(t, n, eighth * 1.5, 0.25, out);
    }
    if (st.pad && e === 0) for (const n of tri) pad(t, n, eighth * 8, 1, out);

    // the tune (and a glockenspiel on the motif)
    for (const [s, l, rel] of m.melody)
      if (s === e) {
        st.lead(t, st.key + rel, eighth * l, 0.75, out);
        if (st.sparkle && bar % 8 === 0) glock(t, st.key + 12 + rel, eighth * l, 0.6, out);
      }

    // drums: none in the very first bar, a crash to start each phrase, a tom fill to end it
    if (bar > 0) {
      const b = BEATS[st.beat];
      const hit = (pat: string | undefined) => (pat ? pat[e] : ".");
      const fill = bar % 8 === 7 && e >= 4;
      for (const [name, pat] of Object.entries(b) as Array<[keyof typeof drums, string]>) {
        const h = hit(pat);
        if (h === "." || (fill && name !== "kick")) continue;
        const v = h === "x" ? 1 : 0.5;
        (drums[name] as (t: number, v: number, out: AudioNode) => void)(t, v, out);
      }
      if (fill && st.beat !== "soft" && st.beat !== "brush" && st.beat !== "swing") {
        drums.tom(t, [220, 180, 150, 120][e - 4], 0.8, out);
        if (e === 7) drums.snare(t + eighth / 2, 0.7, out);
      }
      if (bar % 8 === 0 && e === 0 && st.beat !== "soft" && st.beat !== "brush") drums.crash(t, st.beat === "swing" ? 0.5 : 0.8, out);
    }
    m.next += eighth;
    m.step++;
  }
}

// ------------------------------------------------------------ ambience

type Ambient = { bed: [BiquadFilterType, number, number]; lfo?: [number, number]; events: Array<[() => void, number, number]> };

let amb: { key: string; src: AudioBufferSourceNode; lfo?: OscillatorNode; timer: number } | null = null;

function bird() {
  const t = now();
  const base = 2400 + Math.random() * 1800;
  const n = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) tone("sine", base, t + i * 0.11, 0.01, 0.07, 0.025, ambBus, { to: base * (1.2 + Math.random() * 0.4), slide: 0.06 });
}
function drip() {
  const t = now();
  const f = 1500 + Math.random() * 900;
  tone("sine", f, t, 0.002, 0.07, 0.05, ambBus, { to: f * 0.55, slide: 0.06 });
  tone("sine", f, t + 0.14, 0.002, 0.06, 0.015, ambBus, { to: f * 0.55, slide: 0.05 });
}
function cricket() {
  const t = now();
  for (let i = 0; i < 3; i++) tone("sine", 4600, t + i * 0.045, 0.004, 0.02, 0.015, ambBus);
}
function gull() {
  const t = now();
  tone("triangle", 1300, t, 0.03, 0.35, 0.018, ambBus, { to: 950, filter: "bandpass", ff: 1300, q: 2 });
}
function cityBeep() {
  const t = now();
  tone("sine", 880, t, 0.01, 0.12, 0.012, ambBus);
  tone("sine", 660, t + 0.16, 0.01, 0.16, 0.012, ambBus);
}
function gust() {
  noise(now(), 2.2, 0.03, ambBus, "bandpass", 500, { q: 1.5, fTo: 900, attack: 0.9 });
}

const AMBIENT: Record<Theme | "hub", Ambient> = {
  hub: { bed: ["lowpass", 500, 0.025], events: [[bird, 4, 9]] },
  meadow: { bed: ["lowpass", 500, 0.025], events: [[bird, 4, 9]] },
  forest: { bed: ["lowpass", 700, 0.03], lfo: [0.07, 0.015], events: [[bird, 2, 6], [gust, 10, 20]] },
  farm: { bed: ["lowpass", 550, 0.025], events: [[bird, 5, 10]] },
  harbor: { bed: ["lowpass", 620, 0.06], lfo: [0.11, 0.045], events: [[gull, 8, 16]] },
  mine: { bed: ["lowpass", 160, 0.06], events: [[drip, 2, 5]] },
  city: { bed: ["lowpass", 260, 0.045], events: [[cityBeep, 7, 14]] },
  hall: { bed: ["lowpass", 300, 0.015], events: [[drip, 6, 12]] },
  maze: { bed: ["bandpass", 700, 0.02], lfo: [0.05, 0.012], events: [[gust, 6, 12]] },
};

function startAmbience(theme: Theme | "hub", night: boolean) {
  if (!ctx) return;
  const key = `${theme}${night ? "-night" : ""}`;
  if (amb?.key === key) return;
  stopAmbience();
  const c = ctx;
  const a = AMBIENT[theme];
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const fl = c.createBiquadFilter();
  fl.type = a.bed[0];
  fl.frequency.value = a.bed[1];
  fl.Q.value = a.bed[0] === "bandpass" ? 3 : 0.7;
  const g = c.createGain();
  g.gain.value = a.bed[2];
  src.connect(fl).connect(g).connect(ambBus);
  let lfo: OscillatorNode | undefined;
  if (a.lfo) {
    lfo = c.createOscillator();
    lfo.frequency.value = a.lfo[0];
    const lg = c.createGain();
    lg.gain.value = a.lfo[1];
    lfo.connect(lg).connect(g.gain);
    lfo.start();
  }
  src.start();
  const t = now();
  ambBus.gain.cancelScheduledValues(t);
  ambBus.gain.setValueAtTime(0.0001, t);
  ambBus.gain.linearRampToValueAtTime(AMB_LEVEL, t + 2);
  const events = night ? [...a.events.filter(([f]) => f !== bird), [cricket, 1, 3] as [() => void, number, number]] : a.events;
  const due = events.map(([, lo, hi]) => performance.now() + (lo + Math.random() * (hi - lo)) * 1000);
  const timer = window.setInterval(() => {
    if (!live()) return;
    events.forEach(([f, lo, hi], i) => {
      if (performance.now() >= due[i]) {
        f();
        due[i] = performance.now() + (lo + Math.random() * (hi - lo)) * 1000;
      }
    });
  }, 400);
  amb = { key, src, lfo, timer };
}

function stopAmbience() {
  if (!amb || !ctx) return;
  const a = amb;
  amb = null;
  window.clearInterval(a.timer);
  const t = now();
  ambBus.gain.cancelScheduledValues(t);
  ambBus.gain.setValueAtTime(ambBus.gain.value, t);
  ambBus.gain.linearRampToValueAtTime(0.0001, t + 0.5);
  a.src.stop(t + 0.6);
  a.lfo?.stop(t + 0.6);
}

// ------------------------------------------------------------ scenes

let scene: { music: MusicId | null; theme: Theme | "hub"; night: boolean } = { music: null, theme: "hub", night: false };
let tired = false;
let ducked = false;

// styles with a sustained pad sound fuller, so they play a little quieter
const duckTarget = () => (ducked ? MUSIC_LEVEL * 0.45 : MUSIC_LEVEL) * (music?.st.pad ? 0.8 : 1);

/** What should be playing on this screen. Starts after the first tap if audio is still locked. */
export function setScene(musicId: MusicId | null, theme: Theme | "hub" = "hub", night = false): void {
  scene = { music: musicId, theme, night };
  applyScene();
}

function applyScene() {
  if (!live()) return;
  loadPrefs();
  if (prefs.music && !tired && scene.music !== null) startMusic(scene.music);
  else stopMusic();
  if (prefs.sfx) startAmbience(scene.theme, scene.night);
  else stopAmbience();
}

/** Family Schedule: the game is put away for a break (music and ambience stop; the next screen sets its own scene). */
export function hush(): void {
  scene = { music: null, theme: "hub", night: false };
  stopMusic();
  stopAmbience();
}

/** After the 20-minute mark the music fades out so the game feels like a good stopping point. */
export function setTired(t: boolean): void {
  if (t === tired) return;
  tired = t;
  if (t && live()) chime();
  applyScene();
}

/** Quieter music while Nano runs a program, so the robot's sounds come through. */
export function duck(on: boolean): void {
  ducked = on;
  if (!music || !ctx) return;
  const t = now();
  musicBus.gain.cancelScheduledValues(t);
  musicBus.gain.setValueAtTime(musicBus.gain.value, t);
  musicBus.gain.linearRampToValueAtTime(duckTarget(), t + 0.4);
}

function swell(seconds: number) {
  if (!music || !ctx) return;
  const t = now();
  musicBus.gain.cancelScheduledValues(t);
  musicBus.gain.setValueAtTime(musicBus.gain.value, t);
  musicBus.gain.linearRampToValueAtTime(MUSIC_LEVEL * 0.15, t + 0.1);
  musicBus.gain.setValueAtTime(MUSIC_LEVEL * 0.15, t + seconds);
  musicBus.gain.linearRampToValueAtTime(duckTarget(), t + seconds + 1.2);
}

const leadInst = (): Inst => (scene.music !== null ? STYLES[scene.music].lead : marimba);
const keyNote = () => (scene.music !== null ? STYLES[scene.music].key : 72);

function chime() {
  const t = now();
  [12, 7, 4, 0].forEach((n, i) => kalimba(t + i * 0.32, 72 + n, 0.6, 0.6, sfxBus));
}

// ------------------------------------------------------------ Nano's voice

let babbleUntil = 0;

/** Nano "talks" in robot chirps built from the motif's notes. The same words always sound the same. */
export function nanoSay(text: string): void {
  if (!live() || !prefs.sfx) return;
  const t0 = now();
  if (t0 < babbleUntil) return;
  const r = mulberry(hash(text));
  const n = Math.max(2, Math.min(7, Math.round(text.length / 8)));
  const notes = [79, 84, 88, 86, 91, 76];
  let t = t0 + 0.01;
  const ask = /\?\s*$/.test(text);
  for (let i = 0; i < n; i++) {
    const m = notes[Math.floor(r() * notes.length)];
    const f = mtof(m);
    const d = 0.045 + r() * 0.05;
    const last = i === n - 1;
    const to = last ? (ask ? f * 1.35 : f * 0.8) : f * (0.92 + r() * 0.16);
    tone("square", f, t, 0.006, d, 0.05, sfxBus, { to, slide: d, filter: "bandpass", ff: f * 2, q: 1.4 });
    tone("sine", f, t, 0.006, d, 0.04, sfxBus, { to, slide: d });
    t += d + 0.025 + r() * 0.035;
  }
  babbleUntil = t;
}

/**
 * Nano's feelings, without words: a short, soft little melody (like a cartoon robot), so the
 * meaning comes from the tune, and children who can't read yet still feel it. Quiet and short on
 * purpose: under a second, softer than the win jingle, never harsh.
 */
export type Mood = "hello" | "happy" | "cheer" | "proud" | "comfort";

const MOODS: Record<Mood, Array<[number, number]>> = {
  // [semitones above the key note, length in seconds]
  hello: [[7, 0.1], [12, 0.16]],
  happy: [[4, 0.08], [7, 0.08], [12, 0.16]],
  cheer: [[0, 0.07], [4, 0.07], [7, 0.07], [12, 0.07], [16, 0.22]],
  proud: [[7, 0.1], [12, 0.1], [16, 0.1], [19, 0.28]],
  comfort: [[12, 0.14], [9, 0.14], [7, 0.24]],
};

export function nanoMood(mood: Mood): void {
  if (!live() || !prefs.sfx) return;
  let t = now() + 0.02;
  const base = 72;
  for (const [n, d] of MOODS[mood]) {
    const f = mtof(base + n);
    // a rounded "boop": triangle + sine with a tiny upward slide, like a friendly robot voice
    tone("triangle", f * 0.97, t, 0.01, d, 0.05, sfxBus, { to: f, slide: d * 0.4 });
    tone("sine", f * 2, t, 0.01, d * 0.7, 0.015, sfxBus);
    t += d + 0.02;
  }
}

// ------------------------------------------------------------ effects

export type Surface = "grass" | "stone" | "sand" | "wood" | "tile";

export type SfxName =
  | "tap" | "open" | "close" | "toast"
  | "levelStart" | "run" | "stop"
  | "nanoStep" | "nanoTurn" | "nanoBump" | "nanoDig" | "rock" | "nanoJump" | "nanoDrop" | "nanoFall" | "gear" | "print" | "flag"
  | "oops" | "win" | "correct" | "wrong"
  | "star" | "xp" | "bits" | "badge" | "rank" | "quest"
  | "jump" | "land" | "splash" | "mine" | "build" | "lostGear"
  | "near" | "portal" | "checkpoint" | "skyStart" | "skyFinish" | "skyFail"
  | "gateOpen" | "gateClose" | "friendJoin" | "friendLeave" | "sticker" | "ready"
  | "sparkle" | "shutter" | "runway";

const lastPlayed = new Map<string, number>();
const MIN_GAP: Partial<Record<SfxName | "step", number>> = { tap: 0.05, nanoStep: 0.04, step: 0.12, xp: 0.08, near: 0.4, toast: 0.15 };

let stepAlt = false;

/** Footsteps under the player, by what they're standing on. */
export function footstep(surface: Surface): void {
  if (!live() || !prefs.sfx || gap("step")) return;
  const t = now();
  stepAlt = !stepAlt;
  const k = stepAlt ? 1 : 1.18;
  const out = sfxBus;
  if (surface === "grass") noise(t, 0.06, 0.07, out, "lowpass", 900 * k);
  else if (surface === "sand") noise(t, 0.07, 0.045, out, "highpass", 2400 * k);
  else if (surface === "wood") {
    noise(t, 0.03, 0.06, out, "bandpass", 1300 * k, { q: 2 });
    tone("sine", 260 * k, t, 0.002, 0.04, 0.06, out);
  } else {
    noise(t, 0.025, 0.07, out, "bandpass", (surface === "tile" ? 3000 : 1900) * k, { q: 3 });
    tone("sine", (surface === "tile" ? 420 : 230) * k, t, 0.002, 0.02, 0.04, out);
  }
}

function gap(name: string) {
  const g = MIN_GAP[name as SfxName] ?? 0;
  const t = now();
  if (g && t - (lastPlayed.get(name) ?? -1) < g) return true;
  lastPlayed.set(name, t);
  return false;
}

let starCount = 0;
let starReset = 0;

export function sfx(name: SfxName): void {
  if (!live() || !prefs.sfx || gap(name)) return;
  const t = now();
  const o = sfxBus;
  const K = keyNote();
  switch (name) {
    case "tap":
      tone("sine", 620, t, 0.003, 0.05, 0.07, o, { to: 900, slide: 0.03 });
      break;
    case "open":
      kalimba(t, K + 7, 0.2, 0.3, o);
      kalimba(t + 0.06, K + 12, 0.3, 0.3, o);
      break;
    case "close":
      kalimba(t, K + 12, 0.2, 0.28, o);
      kalimba(t + 0.06, K + 7, 0.3, 0.28, o);
      break;
    case "toast":
      tone("sine", 1046, t, 0.004, 0.08, 0.05, o);
      break;
    case "levelStart":
      MOTIF.forEach((n, i) => leadInst()(t + i * 0.13, K + n, i === 3 ? 0.5 : 0.12, 0.85, o));
      break;
    case "run":
      [0, 4, 7, 12].forEach((n, i) => chip(t + i * 0.05, K + n, 0.06, 0.7, o));
      tone("sawtooth", 180, t, 0.02, 0.28, 0.04, o, { to: 520, filter: "bandpass", ff: 900, q: 3 });
      break;
    case "stop":
      tone("sine", 620, t, 0.005, 0.28, 0.08, o, { to: 150 });
      break;
    case "nanoStep":
      noise(t, 0.03, 0.1, o, "bandpass", 2600, { q: 4 });
      tone("square", stepAlt ? 190 : 165, t, 0.002, 0.03, 0.045, o, { filter: "lowpass", ff: 900 });
      stepAlt = !stepAlt;
      break;
    case "nanoTurn":
      tone("sawtooth", 300, t, 0.02, 0.17, 0.16, o, { to: 540, filter: "bandpass", ff: 1000, q: 2 });
      break;
    case "nanoBump":
      tone("sine", 430, t, 0.003, 0.18, 0.2, o, { to: 150 });
      noise(t, 0.05, 0.1, o, "lowpass", 900);
      tone("square", mtof(K + 16), t + 0.2, 0.005, 0.08, 0.035, o, { filter: "bandpass", ff: mtof(K + 16) * 2, q: 1.4 });
      tone("square", mtof(K + 12), t + 0.31, 0.005, 0.12, 0.035, o, { to: mtof(K + 10), filter: "bandpass", ff: mtof(K + 12) * 2, q: 1.4 });
      break;
    case "nanoDig":
      tone("triangle", 2300, t, 0.002, 0.06, 0.07, o);
      noise(t, 0.04, 0.08, o, "highpass", 3000);
      break;
    case "rock":
      noise(t, 0.28, 0.2, o, "lowpass", 1400, { fTo: 250 });
      tone("sine", 95, t, 0.003, 0.16, 0.2, o, { to: 45 });
      kalimba(t + 0.08, K + 19, 0.2, 0.35, o);
      break;
    case "nanoJump":
      tone("sine", 240, t, 0.005, 0.17, 0.12, o, { to: 640 });
      break;
    case "nanoDrop":
      tone("sine", 520, t, 0.005, 0.1, 0.07, o, { to: 300 });
      break;
    case "nanoFall":
    case "splash":
      noise(t, 0.4, name === "splash" ? 0.24 : 0.2, o, "bandpass", 1300, { q: 0.8, fTo: 350 });
      [0.12, 0.2, 0.27].forEach((d) => {
        const f = 450 + Math.random() * 400;
        tone("sine", f, t + d, 0.003, 0.05, 0.05, o, { to: f * 1.8 });
      });
      break;
    case "gear":
      [0, 0.05, 0.1].forEach((d) => noise(t + d, 0.015, 0.08, o, "bandpass", 3600, { q: 6 }));
      glass(t + 0.12, K + 14, 0.2, 0.55, o);
      glass(t + 0.2, K + 19, 0.4, 0.55, o);
      break;
    case "print":
      noise(t, 0.02, 0.06, o, "highpass", 4000);
      break;
    case "flag":
      [7, 12, 16, 19].forEach((n, i) => glass(t + i * 0.06, K + n, 0.15, 0.32, o));
      break;
    case "oops":
      tone("triangle", mtof(K + 7), t, 0.01, 0.14, 0.09, o, { filter: "lowpass", ff: 1800 });
      tone("triangle", mtof(K + 6), t + 0.16, 0.01, 0.3, 0.09, o, { to: mtof(K + 3), filter: "lowpass", ff: 1500 });
      break;
    case "win": {
      swell(2.2);
      const lead = leadInst();
      MOTIF_END.forEach((n, i) => lead(t + i * 0.11, K + n, i >= 4 ? 0.6 : 0.1, 0.9, o));
      const c = t + 4 * 0.11;
      strum(uke, c + 0.11, [K - 5, K, K + 4, K + 7], 1, 1, true, o);
      piano(c + 0.11, K - 12, 1, 0.8, o);
      drums.kick(c + 0.11, 0.9, o);
      drums.crash(c + 0.11, 1, o);
      for (let i = 0; i < 6; i++) glass(c + 0.25 + i * 0.07, K + 24 + PENT[Math.floor(Math.random() * 5)], 0.1, 0.3, o);
      break;
    }
    case "correct":
      [12, 16, 19, 24].forEach((n, i) => glass(t + i * 0.07, K + n, 0.15, 0.55, o));
      break;
    case "wrong":
      tone("triangle", mtof(K + 4), t, 0.01, 0.3, 0.07, o, { to: mtof(K + 2), filter: "lowpass", ff: 1500 });
      break;
    case "star": {
      if (t > starReset) starCount = 0;
      starReset = t + 1.5;
      glass(t, K + [12, 16, 19, 24, 28][Math.min(starCount++, 4)], 0.3, 0.7, o);
      break;
    }
    case "xp":
      tone("sine", 1320, t, 0.003, 0.04, 0.04, o, { to: 1760 });
      break;
    case "bits":
      glass(t, K + 19, 0.1, 0.45, o);
      glass(t + 0.07, K + 24, 0.2, 0.45, o);
      break;
    case "quest":
      MOTIF.forEach((n, i) => kalimba(t + i * 0.09, K + 12 + n, 0.15, 0.55, o));
      break;
    case "badge":
      swell(1.8);
      MOTIF_END.forEach((n, i) => glass(t + i * 0.1, K + 12 + n, i >= 4 ? 0.6 : 0.1, 0.65, o));
      for (let i = 0; i < 5; i++) tone("sine", 3000 + Math.random() * 2000, t + 0.65 + i * 0.06, 0.003, 0.05, 0.02, o);
      break;
    case "rank":
      swell(2.6);
      MOTIF_END.forEach((n, i) => {
        marimba(t + i * 0.12, K + n, i >= 4 ? 0.7 : 0.12, 0.9, o);
        glass(t + i * 0.12, K + 12 + n, i >= 4 ? 0.7 : 0.12, 0.45, o);
      });
      [0.48, 0.54, 0.6, 0.66].forEach((d, i) => drums.snare(t + d, 0.4 + i * 0.15, o));
      strum(guitar, t + 0.72, [K - 12, K - 5, K, K + 4, K + 7, K + 12], 1.2, 1, true, o);
      drums.kick(t + 0.72, 1, o);
      drums.crash(t + 0.72, 1, o);
      break;
    case "jump":
      tone("sine", 300, t, 0.004, 0.12, 0.07, o, { to: 700 });
      break;
    case "land":
      noise(t, 0.08, 0.09, o, "lowpass", 500);
      tone("sine", 120, t, 0.003, 0.08, 0.1, o, { to: 70 });
      break;
    case "mine":
      noise(t, 0.2, 0.18, o, "lowpass", 1600, { fTo: 300 });
      glass(t + 0.06, K + 19, 0.3, 0.6, o);
      glass(t + 0.12, K + 26, 0.3, 0.4, o);
      break;
    case "build":
      tone("sine", 190, t, 0.003, 0.11, 0.22, o, { to: 120 });
      noise(t, 0.04, 0.1, o, "lowpass", 1500);
      tone("sine", 700, t + 0.08, 0.003, 0.05, 0.06, o, { to: 1000 });
      break;
    case "lostGear":
      swell(2);
      MOTIF_END.forEach((n, i) => glass(t + i * 0.09, K + 12 + n, i >= 4 ? 0.5 : 0.1, 0.6, o));
      [0.1, 0.2, 0.3].forEach((d) => noise(t + d, 0.015, 0.07, o, "bandpass", 3600, { q: 6 }));
      break;
    case "near":
      [0, 4, 7].forEach((n, i) => glass(t + i * 0.05, K + 24 + n, 0.1, 0.2, o));
      break;
    case "portal":
      noise(t, 0.5, 0.12, o, "bandpass", 300, { q: 2, fTo: 3200, attack: 0.15 });
      MOTIF.forEach((n, i) => glass(t + 0.15 + i * 0.07, K + 12 + n, 0.1, 0.4, o));
      break;
    case "gateOpen":
      // a clunk, then the bars sliding down
      drums.wood(t, 0.5, o);
      tone("square", 220, t + 0.03, 0.01, 0.22, 0.05, o, { to: 110, filter: "lowpass", ff: 900 });
      break;
    case "gateClose":
      tone("square", 110, t, 0.01, 0.18, 0.05, o, { to: 200, filter: "lowpass", ff: 900 });
      drums.wood(t + 0.17, 0.5, o);
      break;
    case "friendJoin":
      // the Botopia motif, bright: someone new is here
      MOTIF.forEach((n, i) => kalimba(t + i * 0.08, K + 12 + n, 0.25, 0.6, o));
      break;
    case "friendLeave":
      [7, 4, 0].forEach((n, i) => kalimba(t + i * 0.09, K + n, 0.25, 0.45, o));
      break;
    case "sticker":
      glass(t, K + 24, 0.12, 0.3, o);
      glass(t + 0.06, K + 31, 0.12, 0.3, o);
      break;
    case "ready":
      [0, 7].forEach((n, i) => chip(t + i * 0.07, K + 12 + n, 0.08, 0.6, o));
      break;
    case "sparkle":
      // a rising twinkle: something new is on
      [12, 16, 19, 24, 28].forEach((n, i) => glass(t + i * 0.045, K + 12 + n, 0.12, 0.28, o));
      break;
    case "shutter":
      noise(t, 0.05, 0.12, o, "highpass", 3000);
      noise(t + 0.07, 0.04, 0.08, o, "highpass", 2400);
      glass(t + 0.1, K + 31, 0.2, 0.3, o);
      break;
    case "runway":
      MOTIF.forEach((n, i) => chip(t + i * 0.1, K + 12 + n, 0.12, 0.6, o));
      glass(t + 0.45, K + 36, 0.3, 0.3, o);
      break;
    case "checkpoint":
      [12, 19, 24].forEach((n, i) => kalimba(t + i * 0.07, K + n, 0.2, 0.6, o));
      break;
    case "skyStart":
      chip(t, K + 7, 0.08, 0.6, o);
      chip(t + 0.1, K + 12, 0.15, 0.6, o);
      break;
    case "skyFinish":
      swell(1.6);
      MOTIF_END.forEach((n, i) => chip(t + i * 0.09, K + n, i >= 4 ? 0.4 : 0.08, 0.8, o));
      break;
    case "skyFail":
      tone("triangle", mtof(K + 7), t, 0.01, 0.4, 0.08, o, { to: mtof(K), filter: "lowpass", ff: 1500 });
      break;
  }
}

// dev only: lets a test check what is playing (window.__botopiaSound.state())
if (process.env.NODE_ENV !== "production" && typeof window !== "undefined")
  (window as unknown as { __botopiaSound?: unknown }).__botopiaSound = {
    state: () => ({ ctx: ctx?.state ?? "none", unlocked, music: music?.id ?? null, ambience: amb?.key ?? null, tired, ducked, prefs }),
    sfx,
    /** loudest sample and loudness while `play` runs (dev check that nothing is silent or too loud) */
    measure: async (play: () => void, ms = 1500) => {
      if (!meter) return null;
      const buf = new Float32Array(meter.fftSize);
      let peak = 0;
      let sum = 0;
      let n = 0;
      play();
      const end = performance.now() + ms;
      while (performance.now() < end) {
        meter.getFloatTimeDomainData(buf);
        for (const v of buf) {
          peak = Math.max(peak, Math.abs(v));
          sum += v * v;
          n++;
        }
        await new Promise((r) => setTimeout(r, 20));
      }
      return { peak: +peak.toFixed(3), rms: +Math.sqrt(sum / n).toFixed(4) };
    },
  };
