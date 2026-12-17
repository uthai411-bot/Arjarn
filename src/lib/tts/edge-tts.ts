// Thai read-aloud in the neural voice th-TH-NiwatNeural, from Microsoft Edge's online read-aloud service
// (the same route as the open-source edge-tts tool; the parent chose it on 2026-12-13). It is unofficial:
// Microsoft can change or block it, so the pages always fall back to the device's own voice.
// Only lesson text goes out (never names or answers typed by a child): see /api/tts in worker.ts.

import { secMsGec, TRUSTED_CLIENT_TOKEN } from "./edge-token.ts";

export const TTS_VOICE = "th-TH-NiwatNeural";
export const TTS_MAX_CHARS = 600;
/** English voices for the early-grade science lessons (voice.ts picks one per speaker). Anything else is refused. */
export const EN_VOICES = ["en-US-EmmaMultilingualNeural", "en-US-AvaMultilingualNeural", "en-US-AndrewNeural", "en-US-AnaNeural"] as const;
export const isVoice = (v: unknown): v is string => v === TTS_VOICE || (EN_VOICES as readonly string[]).includes(v as string);
const CHROMIUM_FULL = "143.0.3650.75";
const CHROMIUM_MAJOR = "143";
const HOST = "speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1";

export interface Prosody {
  /** "-20%" … "+30%" */
  rate: string;
  /** "-8Hz" … "+8Hz" */
  pitch: string;
  /** Defaults to the Thai voice. */
  voice?: string;
}

const hexId = () => crypto.randomUUID().replaceAll("-", "");
const muid = () => hexId().toUpperCase();

/** Same text as edge-tts: "Sun Dec 13 2026 12:00:00 GMT+0000 (Coordinated Universal Time)". */
export function stamp(d = new Date()): string {
  const D = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getUTCDay()];
  const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()];
  const p = (n: number) => String(n).padStart(2, "0");
  return `${D} ${M} ${p(d.getUTCDate())} ${d.getUTCFullYear()} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())} GMT+0000 (Coordinated Universal Time)`;
}

const escapeXml = (s: string) =>
  s
    // control characters the service rejects
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export const RATE_RE = /^[+-]\d{1,2}%$/;
export const PITCH_RE = /^[+-]\d{1,2}Hz$/;

/** The two text messages sent after connecting. */
export function requestMessages(text: string, p: Prosody, now = new Date()): [string, string] {
  const config =
    `X-Timestamp:${stamp(now)}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n` +
    `{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n`;
  const ssml =
    `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='${p.voice ?? TTS_VOICE}'>` +
    `<prosody pitch='${p.pitch}' rate='${p.rate}' volume='+0%'>${escapeXml(text)}</prosody></voice></speak>`;
  const body = `X-RequestId:${hexId()}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${stamp(now)}Z\r\nPath:ssml\r\n\r\n${ssml}`;
  return [config, body];
}

/** The connect URL (https form; a Worker opens it with an Upgrade: websocket fetch). */
export function connectUrl(unixSeconds: number, scheme: "https" | "wss" = "https"): string {
  return `${scheme}://${HOST}?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}&ConnectionId=${hexId()}&Sec-MS-GEC=${secMsGec(unixSeconds)}&Sec-MS-GEC-Version=2-${CHROMIUM_FULL}`;
}

export function connectHeaders(): Record<string, string> {
  return {
    Pragma: "no-cache",
    "Cache-Control": "no-cache",
    Origin: "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
    "User-Agent": `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROMIUM_MAJOR}.0.0.0 Safari/537.36 Edg/${CHROMIUM_MAJOR}.0.0.0`,
    "Accept-Language": "en-US,en;q=0.9",
    Cookie: `muid=${muid()};`,
  };
}

/** One binary frame: 2-byte big-endian header length, the header text, then the audio bytes. */
export function audioOf(frame: Uint8Array): Uint8Array | null {
  if (frame.length < 2) return null;
  const n = (frame[0] << 8) | frame[1];
  if (n + 2 > frame.length) return null;
  const head = new TextDecoder().decode(frame.subarray(2, 2 + n));
  if (!/(^|\r\n)Path:audio(\r\n|$)/.test(head)) return null;
  const body = frame.subarray(2 + n);
  return body.length ? body : null;
}

export const isTurnEnd = (msg: string) => /(^|\r\n)Path:turn\.end(\r\n|$)/.test(msg);

/** Rough clock skew from a server Date header (the token is time-based, 5-minute steps). */
let skew = 0;
export const clockNow = () => Date.now() / 1000 + skew;
export function adjustSkew(dateHeader: string | null) {
  const t = dateHeader ? Date.parse(dateHeader) : NaN;
  if (Number.isFinite(t)) skew = t / 1000 - Date.now() / 1000;
}

interface WsLike {
  accept(): void;
  send(data: string): void;
  close(code?: number): void;
  addEventListener(type: "message", fn: (e: { data: unknown }) => void): void;
  addEventListener(type: "close" | "error", fn: () => void): void;
}

/** Cloudflare Worker: one request → MP3 bytes. Throws on failure (the caller answers 502). */
export async function synthWorker(text: string, p: Prosody, timeoutMs = 15_000): Promise<Uint8Array<ArrayBuffer>> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(connectUrl(clockNow()), { headers: { ...connectHeaders(), Upgrade: "websocket" } });
    const ws = (res as unknown as { webSocket?: WsLike | null }).webSocket;
    if (!ws) {
      if (res.status === 403 && attempt === 0) {
        adjustSkew(res.headers.get("date"));
        continue;
      }
      throw new Error(`tts connect ${res.status}`);
    }
    ws.accept();
    return await new Promise<Uint8Array<ArrayBuffer>>((resolve, reject) => {
      // binary frames come as ArrayBuffer or (Workers client sockets) Blob: read them in arrival order
      const parts: Promise<Uint8Array | null>[] = [];
      let done = false;
      const finish = (err?: Error) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        try {
          ws.close(1000);
        } catch {
          /* already closed */
        }
        if (err) return reject(err);
        Promise.all(parts).then((got) => {
          const audio = got.filter((x): x is Uint8Array => !!x);
          const total = audio.reduce((s, x) => s + x.length, 0);
          if (!total) return reject(new Error("tts no audio"));
          const out = new Uint8Array(total);
          let at = 0;
          for (const x of audio) (out.set(x, at), (at += x.length));
          resolve(out);
        }, reject);
      };
      const timer = setTimeout(() => finish(new Error("tts timeout")), timeoutMs);
      ws.addEventListener("message", (e) => {
        const d = e.data;
        if (typeof d === "string") {
          if (isTurnEnd(d)) finish();
          return;
        }
        if (done || !d) return;
        const bytes: Promise<ArrayBuffer | Uint8Array> =
          typeof Blob !== "undefined" && d instanceof Blob
            ? d.arrayBuffer()
            : Promise.resolve(ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength) : (d as ArrayBuffer));
        parts.push(bytes.then((b) => audioOf(b instanceof Uint8Array ? b : new Uint8Array(b))));
      });
      ws.addEventListener("close", () => finish(parts.length ? undefined : new Error("tts closed")));
      ws.addEventListener("error", () => finish(new Error("tts socket error")));
      const [config, ssml] = requestMessages(text, p);
      ws.send(config);
      ws.send(ssml);
    });
  }
  throw new Error("tts forbidden");
}
