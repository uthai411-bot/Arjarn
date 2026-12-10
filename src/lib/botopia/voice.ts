// Botopia — Little Bots read-aloud. The browser's own English voice reads missions, hints, mistakes
// and AI cards to children who can't read much yet. iPad Safari only speaks after a tap, so text
// that arrives earlier waits for the first tap. Parents can switch it off (saved on this device).

const KEY = "ajarn.botopia.voice";
let on: boolean | null = null;

const supported = () => typeof window !== "undefined" && "speechSynthesis" in window;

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

function speakNow(text: string) {
  const s = window.speechSynthesis;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice();
  if (v) u.voice = v;
  u.lang = v?.lang ?? "en-US";
  u.rate = 0.86;
  u.pitch = 1.1;
  s.speak(u);
}

let tapped = false;
let waiting = "";
const UNLOCK = ["touchend", "click", "keydown"]; // events Safari counts as a real tap

function onFirstTap() {
  if (tapped) return;
  tapped = true;
  UNLOCK.forEach((ev) => window.removeEventListener(ev, onFirstTap, true));
  if (waiting && voiceOn()) speakNow(waiting);
  waiting = "";
}

/** Read a text aloud now, or at the first tap if the browser doesn't allow sound yet. */
export function sayAloud(text: string): void {
  const t = forEars(text);
  if (!t || !supported() || !voiceOn() || childBusy()) return;
  if (tapped) return speakNow(t);
  if (!waiting) UNLOCK.forEach((ev) => window.addEventListener(ev, onFirstTap, true));
  waiting = t;
}

export function stopVoice(): void {
  waiting = "";
  if (supported()) window.speechSynthesis.cancel();
}

if (supported()) window.speechSynthesis.addEventListener?.("voiceschanged", () => (chosen = null));
