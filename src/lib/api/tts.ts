// POST /api/tts {text, rate?, pitch?} → audio/mpeg in the Thai neural voice (src/lib/tts/edge-tts.ts).
// Signed-in family members only (worker.ts), our own pages only, one short piece of text per call.
// Each answer is kept in Cloudflare's cache for 30 days, so a lesson line is fetched from Microsoft once.

import { isVoice, PITCH_RE, RATE_RE, synthWorker, TTS_MAX_CHARS, TTS_VOICE } from "../tts/edge-tts.ts";

interface Ctx {
  waitUntil(p: Promise<unknown>): void;
}

const CACHE_DAYS = 30;

async function sha(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function handleTts(req: Request, ctx: Ctx): Promise<Response> {
  const url = new URL(req.url);
  const origin = req.headers.get("origin");
  const site = req.headers.get("sec-fetch-site");
  if ((origin && new URL(origin).host !== url.host) || (site && site !== "same-origin")) return Response.json({ error: "forbidden" }, { status: 403 });

  let body: { text?: unknown; rate?: unknown; pitch?: unknown; voice?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const text = typeof body.text === "string" ? body.text.replace(/\s+/g, " ").trim() : "";
  const rate = typeof body.rate === "string" && RATE_RE.test(body.rate) ? body.rate : "+0%";
  const pitch = typeof body.pitch === "string" && PITCH_RE.test(body.pitch) ? body.pitch : "+0Hz";
  const voice = body.voice === undefined ? TTS_VOICE : isVoice(body.voice) ? body.voice : "";
  if (!voice) return Response.json({ error: "bad_voice" }, { status: 400 });
  if (!text || text.length > TTS_MAX_CHARS) return Response.json({ error: "bad_text" }, { status: 400 });

  const cache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
  const key = new Request(`https://tts.cache/${await sha(`${voice}|${rate}|${pitch}|${text}`)}`);
  const hit = cache ? await cache.match(key) : undefined;
  if (hit) return hit;

  let audio: Uint8Array<ArrayBuffer>;
  try {
    audio = await synthWorker(text, { rate, pitch, voice });
  } catch (err) {
    console.log("tts failed", err instanceof Error ? err.message : String(err));
    return Response.json({ error: "tts_unavailable" }, { status: 502 });
  }
  const res = new Response(audio, {
    headers: { "content-type": "audio/mpeg", "cache-control": `private, max-age=${CACHE_DAYS * 86400}` },
  });
  if (cache) {
    const stored = new Response(audio, { headers: { "content-type": "audio/mpeg", "cache-control": `public, max-age=${CACHE_DAYS * 86400}` } });
    ctx.waitUntil(cache.put(key, stored).catch(() => undefined));
  }
  return res;
}
