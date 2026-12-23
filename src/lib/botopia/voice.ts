// Botopia — Little Bots read-aloud. The lessons' neural voices (Thai Niwat, English Emma, from /api/tts for
// signed-in members) read, else the browser's own voice reads missions, hints, mistakes
// and AI cards to children who can't read much yet. iPad Safari only speaks after a tap, so text
// that arrives earlier waits for the first tap. Parents can switch it off (saved on this device).

import { type Mood, getSoundPrefs, nanoMood } from "./sound";
import { getLang } from "./langstate.ts";
import { playClips, serverVoiceUsable, stopServerVoice } from "../school/server-voice.ts";
import { type Tone, deviceMood, moodParts, partClips, speakEnglishNeural } from "../game/narrate.ts";

const KEY = "ajarn.botopia.voice";
let on: boolean | null = null;

const hasDevice = () => typeof window !== "undefined" && "speechSynthesis" in window;
const thai = () => getLang() === "th";
/** Both languages can also be spoken by the server voice, on devices with no speech engine of their own. */
const supported = () => hasDevice() || serverVoiceUsable();

/** Read-aloud is on unless a parent switched it off. */
export function voiceOn(): boolean {
  if (on === null) {
    try {
      on = typeof window === "undefined" || window.localStorage.getItem(KEY) !== "off";
    } catch {
      on = true;
    }
  }
  return on;
}

export function setVoiceOn(v: boolean): void {
  on = v;
  try {
    if (v) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, "off");
  } catch {
    // private mode: the switch still works for this visit
  }
  if (!v) stopVoice();
}

// clear, friendly voices first (Apple, Google, Microsoft "natural" voices), US or UK English
const NICE = /samantha|ava|allison|susan|karen|serena|moira|kate|google us english|google uk english female|aria|jenny|libby|sonia|natural/i;
let chosen: SpeechSynthesisVoice | null = null;

function pickVoice(): SpeechSynthesisVoice | null {
  if (chosen) return chosen;
  const all = window.speechSynthesis.getVoices();
  const en = all.filter((v) => /^en[-_](US|GB)/i.test(v.lang));
  chosen = en.find((v) => NICE.test(v.name)) ?? en.find((v) => v.localService) ?? en[0] ?? all.find((v) => v.lang.startsWith("en")) ?? null;
  return chosen;
}

/** The child is typing (a chat box or a name field): never talk over them. */
function childBusy(): boolean {
  const el = document.activeElement;
  if (el instanceof HTMLTextAreaElement) return true;
  if (el instanceof HTMLInputElement) return !["button", "checkbox", "radio", "range", "submit"].includes(el.type);
  return el instanceof HTMLElement && el.isContentEditable;
}

/** Emoji are pictures for the eyes: the voice would read their names ("red apple emoji"). */
const forEars = (t: string) =>
  t
    .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}‍️⃣]/gu, "")
    .replace(/[→←↑↓·]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const android = () => /Android/i.test(navigator.userAgent);
let speakTimer: ReturnType<typeof setTimeout> | undefined;

/** Thai: the Niwat neural voice from the server, a little higher and slower so it sounds like a friendly teenager
 *  (the parent chose this on 2026-12-18); the device's own Thai voice when the server can't answer. */
function speakThaiServer(text: string, rate: number, pitch: number, tone?: Tone): void {
  stopServerVoice();
  if (hasDevice()) window.speechSynthesis.cancel();
  // base voice, then each sentence's mood moves it a little (game/narrate.ts, tables shared with the lessons)
  const pct = Math.max(-30, Math.min(30, Math.round((rate - 0.9) * 100) - 4));
  const hz = Math.max(0, Math.min(20, Math.round((pitch - 1) * 60) + 8));
  const parts = moodParts(text, "th", tone);
  void playClips(partClips(parts, "th", { rate: pct, pitch: hz })).then((r) => {
    if (typeof r === "object" && hasDevice()) speakDevice(parts.slice(r.failedAt), rate, pitch, "th-TH");
  });
}

/** tone: the mood when the caller knows it (a win, a hint); otherwise every sentence's mood is read from its words. */
function speakNow(text: string, rate = 0.86, pitch = 1.1, tone?: Tone) {
  if (thai() && serverVoiceUsable()) return speakThaiServer(text, rate, pitch, tone);
  // English: the lessons' teacher voice (Emma); the device voice when the server can't answer
  if (serverVoiceUsable()) return speakEnglishNeural(text, tone);
  speakDevice(moodParts(text, thai() ? "th" : "en", tone), rate, pitch, thai() ? "th-TH" : "en-US");
}

function speakDevice(parts: { text: string; tone: Tone }[], rate: number, pitch: number, lang: string) {
  if (!hasDevice() || !parts.length) return;
  const s = window.speechSynthesis;
  const busy = s.speaking || s.pending;
  s.cancel();
  clearTimeout(speakTimer);
  const v = lang === "th-TH" ? (s.getVoices().find((x) => /^th/i.test(x.lang)) ?? null) : pickVoice();
  const us = parts.map((p) => {
    const u = new SpeechSynthesisUtterance(p.text);
    // Android: forcing a voice object often gives silence; let the phone's engine pick its voice for the language
    if (v && !android()) u.voice = v;
    u.lang = v?.lang.replace("_", "-") ?? lang;
    [u.rate, u.pitch] = deviceMood(p.tone, lang === "th-TH" ? "th" : "en", rate, pitch);
    return u;
  });
  const go = () => {
    us.forEach((u) => s.speak(u));
    if (s.paused) s.resume();
  };
  // Android Chrome swallows a speak() that comes right after cancel()
  if (busy || android()) speakTimer = setTimeout(go, 120);
  else go();
}

let tapped = false;
let waiting = "";
let waitingTone: Tone | undefined;
const UNLOCK = ["touchend", "click", "keydown"]; // events Safari counts as a real tap

function onFirstTap() {
  if (tapped) return;
  tapped = true;
  UNLOCK.forEach((ev) => window.removeEventListener(ev, onFirstTap, true));
  if (waiting && voiceOn()) speakNow(waiting, undefined, undefined, waitingTone);
  waiting = "";
  waitingTone = undefined;
}

/** Read a text aloud now, or at the first tap if the browser doesn't allow sound yet.
 *  tone: the mood when the caller knows it ("excited" for a level intro, "calm" for a hint); left out, each sentence's
 *  mood is read from its words and ! ? ... */
export function sayAloud(text: string, tone?: Tone): void {
  const t = forEars(text);
  if (!t || !supported() || !voiceOn() || childBusy()) return;
  if (tapped) return speakNow(t, undefined, undefined, tone);
  if (!waiting) UNLOCK.forEach((ev) => window.addEventListener(ev, onFirstTap, true));
  waiting = t;
  waitingTone = tone;
}

export function stopVoice(): void {
  waiting = "";
  waitingTone = undefined;
  clearTimeout(speakTimer);
  stopServerVoice();
  if (hasDevice()) window.speechSynthesis.cancel();
}

if (hasDevice()) window.speechSynthesis.addEventListener?.("voiceschanged", () => (chosen = null));

// ------------------------------------------------------------ the voice coach
// Nano cheers at big moments. What we learnt from the children: a grown-up voice talking at every
// win gets annoying fast. So, like the characters in many children's games, Nano "talks" in a short
// cute tune by default (its mood is in the melody) and a little speech bubble shows the words. A
// child (or parent) can switch to spoken words or to quiet with the 🗣️ button in the top bar.
// Rules that keep it from nagging:
//  - hello once a day, not every visit
//  - an ordinary win speaks at most once a minute; perfect code, a power, a rank or a badge always do
//  - mistakes never get a voice: after a few misses in a row, only a kind bubble and a soft tune
//  - never the same line twice in a row, never "hurry", never streak pressure
//  - the parent's read-aloud switch still turns every spoken word off


export type CoachMoment = "hello" | "start" | "win" | "perfect" | "fail" | "power" | "rank" | "badge";

const LINES_TH: Record<CoachMoment, string[]> = {
  hello: ["เฮ้! นาโนคิดถึงนะเนี่ย", "ยินดีต้อนรับกลับมานะ นักสร้าง!", "สวัสดี! มาสร้างอะไรกันดี?"],
  start: ["เธอทำได้อยู่แล้ว!"],
  win: ["เย้! ใช้ได้แล้ว!", "โค้ดเจ๋งมาก!", "เธอทำได้แล้ว!", "คิดเก่งจัง!", "ตะ-ดา!"],
  perfect: ["โค้ดสมบูรณ์แบบ! สั้นและฉลาดมาก", "ว้าว ได้สองดาวเลย!", "เหมือนโปรแกรมเมอร์ตัวจริงเลย!"],
  fail: ["มาดูด้วยกันนะ", "บั๊กช่วยให้เราเรียนรู้", "ลองเปลี่ยนบล็อกสักอันดูสิ", "ใกล้แล้วล่ะ!"],
  power: ["พลังอัปเกรด!"],
  rank: ["เลื่อนระดับ!"],
  badge: ["ได้เหรียญตรา!"],
};

const LINES: Record<CoachMoment, string[]> = {
  hello: ["Hi! Nano missed you!", "Welcome back, builder!", "Hello! Let's make something."],
  start: ["You've got this!"],
  win: ["Yay! It works!", "Nice coding!", "You did it!", "Great thinking!", "Ta-da!"],
  perfect: ["Perfect code! Short and smart.", "Wow, two stars!", "Just like a real programmer!"],
  fail: ["Let's look at it together.", "Bugs help us learn.", "Try changing one block.", "Almost there!"],
  power: ["Power up!"],
  rank: ["Rank up!"],
  badge: ["New badge!"],
};

/** How Nano's spoken line sounds: cheers lively, a miss kind and calm. */
const TONE: Record<CoachMoment, Tone> = {
  hello: "excited",
  start: "excited",
  win: "hype",
  perfect: "hype",
  fail: "calm",
  power: "hype",
  rank: "hype",
  badge: "excited",
};

const MOOD: Record<CoachMoment, Mood> = {
  hello: "hello",
  start: "happy",
  win: "happy",
  perfect: "cheer",
  fail: "comfort",
  power: "proud",
  rank: "proud",
  badge: "cheer",
};

export interface CoachLine {
  text: string;
  moment: CoachMoment;
}

/** The speech bubble listens here (ui.tsx). */
export const COACH_EVENT = "botopia-coach";

let lastLine = "";
let lastWin = 0;
let misses = 0;
const HELLO_KEY = "ajarn.botopia.hello";

function dayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function pick(pool: string[]) {
  const choices = pool.length > 1 ? pool.filter((l) => l !== lastLine) : pool;
  const l = choices[Math.floor(Math.random() * choices.length)];
  lastLine = l;
  return l;
}

/** Nano reacts to a moment (extra: what was won, like a power or a rank name). */
export function coach(moment: CoachMoment, extra = ""): void {
  if (typeof window === "undefined") return;
  const talk = getSoundPrefs().talk;
  if (talk === "off") return;
  const nowMs = Date.now();
  if (moment === "fail") {
    // the first misses are part of coding: no comment at all
    if (++misses < 3) return;
    misses = 0;
  } else if (moment !== "start") misses = 0;
  if (moment === "start") return;
  if (moment === "hello") {
    try {
      if (window.localStorage.getItem(HELLO_KEY) === dayKey()) return;
      window.localStorage.setItem(HELLO_KEY, dayKey());
    } catch {
      // private mode: say hello anyway
    }
  }
  if (moment === "win") {
    if (nowMs - lastWin < 60_000) return;
    lastWin = nowMs;
  }
  const th = thai();
  let text = pick((th ? LINES_TH : LINES)[moment]);
  const what = forEars(extra);
  if (moment === "power" && what) text = th ? `ได้พลังใหม่! ${what}!` : `Power up! ${what}!`;
  else if (moment === "rank" && what) text = th ? `เลื่อนระดับ! เธอคือ ${what}!` : `Rank up! You're ${what}!`;
  else if (moment === "badge" && what) text = th ? `ได้เหรียญตรา: ${what}!` : `New badge: ${what}!`;
  window.dispatchEvent(new CustomEvent<CoachLine>(COACH_EVENT, { detail: { text, moment } }));
  // spoken words: a calm, natural voice (not squeaky), and only if the parent allows read-aloud
  if (talk === "words" && supported() && voiceOn() && !childBusy()) {
    const t = forEars(text);
    if (tapped) speakNow(t, 0.95, 1.05, TONE[moment]);
    else {
      if (!waiting) UNLOCK.forEach((ev) => window.addEventListener(ev, onFirstTap, true));
      waiting = t;
      waitingTone = TONE[moment];
    }
  } else nanoMood(MOOD[moment]);
}
