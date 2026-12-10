// Play together: a live stream of room events (Server-Sent Events) for one child in one room.

import { attach } from "@/lib/together/rooms";
import { isCode, type ServerEvent } from "@/lib/together/protocol";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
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
