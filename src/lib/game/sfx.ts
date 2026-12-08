// Tiny synthesized sound effects (Web Audio) — no audio files to license or ship.
// The AudioContext is created on the first user gesture, as browsers require.

let ctx: AudioContext | null = null;

export function unlockAudio(): void {
  if (typeof window === "undefined") return;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
}

function tone(freq: number, start: number, duration: number, type: OscillatorType, gain = 0.12, slideTo?: number) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

export type Sfx = "step" | "turn" | "coin" | "bump" | "win" | "tap";

export function playSfx(kind: Sfx, muted: boolean): void {
  if (muted || !ctx) return;
  switch (kind) {
    case "tap":
      tone(520, 0, 0.05, "triangle", 0.06);
      break;
    case "step":
      tone(330, 0, 0.07, "triangle", 0.07);
      break;
    case "turn":
      tone(440, 0, 0.08, "sine", 0.06, 560);
      break;
    case "coin":
      tone(988, 0, 0.08, "square", 0.07);
      tone(1319, 0.07, 0.16, "square", 0.07);
      break;
    case "bump":
      tone(180, 0, 0.25, "sawtooth", 0.1, 70);
      break;
    case "win":
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.22, "triangle", 0.1));
      break;
  }
}
