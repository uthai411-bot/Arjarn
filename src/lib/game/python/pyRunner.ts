// Browser side of code levels: one Pyodide worker, started on demand and kept warm.
// A run that takes too long (an infinite loop) is stopped by terminating the worker;
// the next run starts a fresh one.
import { PY_HARNESS, HarnessPayload, HarnessResult } from "./harness";

const RUN_TIMEOUT_MS = 5000;

type Pending = { resolve: (r: RunOutcome) => void; timer: ReturnType<typeof setTimeout> | null };

export type RunOutcome =
  | { ok: true; result: HarnessResult }
  | { ok: false; timedOut?: boolean; loadFailed?: boolean; error: string };

let worker: Worker | null = null;
let ready: Promise<boolean> | null = null;
let nextId = 1;
const pending = new Map<number, Pending>();

function start(): Promise<boolean> {
  if (ready) return ready;
  worker = new Worker("/py-worker.mjs", { type: "module" });
  const w = worker;
  ready = new Promise<boolean>((resolve) => {
    w.onmessage = (e: MessageEvent) => {
      const msg = e.data;
      if (msg.type === "ready") resolve(true);
      else if (msg.type === "load-error") resolve(false);
      else if (msg.type === "result") {
        const p = pending.get(msg.id);
        if (!p) return;
        pending.delete(msg.id);
        if (p.timer) clearTimeout(p.timer);
        p.resolve(msg.ok ? { ok: true, result: msg.result } : { ok: false, error: msg.error });
      }
    };
    w.onerror = () => resolve(false);
  });
  return ready;
}

function kill() {
  worker?.terminate();
  worker = null;
  ready = null;
  for (const [, p] of pending) {
    if (p.timer) clearTimeout(p.timer);
    p.resolve({ ok: false, error: "stopped" });
  }
  pending.clear();
}

/** Start loading Python in the background (a few seconds the first time). */
export function warmPython(): Promise<boolean> {
  return start();
}

export async function runHarness(payload: HarnessPayload, timeoutMs = RUN_TIMEOUT_MS): Promise<RunOutcome> {
  const ok = await start();
  if (!ok || !worker) {
    kill();
    return { ok: false, loadFailed: true, error: "Python could not load" };
  }
  const id = nextId++;
  const w = worker;
  return new Promise<RunOutcome>((resolve) => {
    const entry: Pending = { resolve, timer: null };
    entry.timer = setTimeout(() => {
      pending.delete(id);
      kill();
      resolve({ ok: false, timedOut: true, error: "timeout" });
    }, timeoutMs);
    pending.set(id, entry);
    w.postMessage({ id, harness: PY_HARNESS, payload });
  });
}
