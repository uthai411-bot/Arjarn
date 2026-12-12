// Play together: the two room endpoints, written once and used in two places:
// - on the home computer, by the Next.js route handlers (rooms live in the dev server's memory);
// - on Cloudflare, inside the RoomsHub Durable Object (see hub-do.ts), so every tablet talks to
//   the same rooms even though Cloudflare runs the site on many machines.
// Relative imports only: wrangler bundles this file for the Durable Object.

import { attach, handle } from "./rooms";
import { isCode, type ServerEvent } from "./protocol";

/** One action from a child (POST body: a ClientOp). */
export async function serveOp(req: Request): Promise<Response> {
  let body: unknown;
  try {
    const text = await req.text();
    if (text.length > 16000) return Response.json({ ok: false, error: "Too big." }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return Response.json({ ok: false, error: "Bad request." }, { status: 400 });
  }
  const r = handle(body);
  return Response.json(r, { status: r.ok ? 200 : 400 });
}

/** A live stream of room events (Server-Sent Events) for one child in one room. */
export function serveEvents(req: Request): Response {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const id = url.searchParams.get("id") ?? "";
  if (!isCode(code) || !/^[a-z0-9]{8,24}$/i.test(id)) return new Response("Bad request", { status: 400 });
  const enc = new TextEncoder();
  let detach: (() => void) | null = null;
  let beat: ReturnType<typeof setInterval> | null = null;
  const stop = () => {
    if (beat) clearInterval(beat);
    beat = null;
    detach?.();
    detach = null;
  };
  const stream = new ReadableStream<Uint8Array>({
    start(ctl) {
      const send = (e: ServerEvent) => {
        try {
          ctl.enqueue(enc.encode(`data: ${JSON.stringify(e)}\n\n`));
        } catch {
          stop();
        }
      };
      detach = attach(code, id, send);
      if (!detach) {
        send({ type: "closed", reason: "That room is gone." });
        ctl.close();
        return;
      }
      // a comment line every 15 s keeps phones and proxies from closing a quiet stream
      beat = setInterval(() => {
        try {
          ctl.enqueue(enc.encode(": beat\n\n"));
        } catch {
          stop();
        }
      }, 15_000);
      req.signal.addEventListener("abort", () => {
        stop();
        try {
          ctl.close();
        } catch {}
      });
    },
    cancel: stop,
  });
  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive", "X-Accel-Buffering": "no" },
  });
}
