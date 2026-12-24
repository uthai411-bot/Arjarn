// Browser side of the JavaScript Code Lab: a worker per run, stopped after 5 seconds (an endless loop).
// The worker file is public/js-worker.mjs (no page, no network, own Content-Security-Policy).
import type { HarnessResult } from "../python/harness";

const RUN_TIMEOUT_MS = 5000;

export type JsPayload = { code: string; tests?: { call: string; expect: string }[]; run?: boolean };
export type JsOutcome = { ok: true; result: Omit<HarnessResult, "lines" | "missing" | "forbidden"> & Partial<HarnessResult> } | { ok: false; timedOut?: boolean; error: string };

export function runJsLab(payload: JsPayload): Promise<JsOutcome> {
  return new Promise((resolve) => {
    let w: Worker;
    try {
      w = new Worker("/js-worker.mjs", { type: "module" });
    } catch (e) {
      return resolve({ ok: false, error: String(e) });
    }
    const timer = setTimeout(() => {
      w.terminate();
      resolve({ ok: false, timedOut: true, error: "timeout" });
    }, RUN_TIMEOUT_MS);
    w.onmessage = (e: MessageEvent) => {
      const m = e.data;
      if (m.type === "ready") w.postMessage({ id: 1, payload });
      else if (m.type === "result") {
        clearTimeout(timer);
        w.terminate();
        resolve(m.ok ? { ok: true, result: m.result } : { ok: false, error: m.error });
      }
    };
    w.onerror = () => {
      clearTimeout(timer);
      w.terminate();
      resolve({ ok: false, error: "worker" });
    };
  });
}
