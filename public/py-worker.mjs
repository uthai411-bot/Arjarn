// Python runner for code levels. Runs in a module Web Worker so a child's infinite loop
// can be stopped by terminating the worker (the page stays responsive).
// The main thread sends { id, harness, payload }; the harness is Python source that
// reads PAYLOAD_JSON and returns a JSON string (see src/lib/game/python/harness.ts).
import { loadPyodide } from "/pyodide/pyodide.mjs";

const ready = loadPyodide({ indexURL: "/pyodide/" });
// A child's code must not reach the network (the cookie of this site would go with a same-site request).
// Once Pyodide has loaded its own files, every way out is replaced by one that refuses. The site also sends a
// Content-Security-Policy for this file (public/_headers: connect-src 'self'), so other sites are closed twice.
function closeNetwork() {
  const refuse = () => {
    throw new Error("The network is switched off for code levels.");
  };
  for (const name of ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "Worker", "SharedWorker", "WebTransport", "RTCPeerConnection"]) {
    try {
      Object.defineProperty(self, name, { value: refuse, writable: false, configurable: false });
    } catch {
      /* not present in this browser */
    }
  }
  try {
    Object.defineProperty(self.navigator, "sendBeacon", { value: refuse, configurable: false });
  } catch {
    /* ignore */
  }
}

ready.then(
  () => {
    closeNetwork();
    self.postMessage({ type: "ready" });
  },
  (err) => self.postMessage({ type: "load-error", error: String(err) }),
);

self.onmessage = async (e) => {
  const { id, harness, payload } = e.data;
  try {
    const py = await ready;
    py.globals.set("PAYLOAD_JSON", JSON.stringify(payload));
    const out = await py.runPythonAsync(harness);
    self.postMessage({ type: "result", id, ok: true, result: JSON.parse(out) });
  } catch (err) {
    self.postMessage({ type: "result", id, ok: false, error: String(err) });
  }
};
