// JavaScript runner for the Code Lab (AI subject, Grades 8–9). Runs in a module Web Worker: a child's infinite loop is
// stopped by terminating the worker, and the worker has no page (no document, no cookies). The site sends an enforcing
// Content-Security-Policy for this file (scripts/cf-build.mjs: connect-src 'none'), and the network functions are also
// replaced here, so a child's code cannot reach any site.
//
// runJs({ code, tests, run }) → { syntaxError?, stdout, error?, tests: [{ pass, expected?, got?, error? }] }
//   tests: [{ call: "add(1, 2)", expect: "3" }]  (`expect` is a JavaScript literal; compared as JSON)
const show = (v) => {
  try {
    return typeof v === "string" ? v : JSON.stringify(v) ?? String(v);
  } catch {
    return String(v);
  }
};

export function runJs({ code, tests = [], run = false }) {
  const out = [];
  const fakeConsole = { log: (...a) => out.push(a.map(show).join(" ")), error: (...a) => out.push(a.map(show).join(" ")), warn: (...a) => out.push(a.map(show).join(" ")) };
  const res = { stdout: "", tests: [] };
  const build = (extra) => new Function("console", `"use strict";\n${code}\n${extra}`);
  try {
    build("");
  } catch (e) {
    if (e instanceof SyntaxError) {
      res.syntaxError = { line: null, msg: e.message };
      return res;
    }
  }
  if (run) {
    try {
      build("")(fakeConsole);
    } catch (e) {
      res.error = { type: e?.name ?? "Error", msg: e?.message ?? String(e) };
    }
    res.stdout = out.join("\n");
    return res;
  }
  for (const t of tests) {
    try {
      const got = build(`\nreturn (${t.call});`)(fakeConsole);
      const want = new Function(`return (${t.expect});`)();
      const g = JSON.stringify(got);
      const w = JSON.stringify(want);
      res.tests.push(g === w ? { pass: true } : { pass: false, expected: w, got: g === undefined ? "undefined" : g });
    } catch (e) {
      res.tests.push({ pass: false, error: `${e?.name ?? "Error"}: ${e?.message ?? e}` });
    }
  }
  res.stdout = out.join("\n");
  return res;
}

if (typeof WorkerGlobalScope !== "undefined" && typeof self !== "undefined" && self instanceof WorkerGlobalScope) {
  const refuse = () => {
    throw new Error("The network is switched off in the Code Lab.");
  };
  for (const name of ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "Worker", "SharedWorker", "WebTransport", "RTCPeerConnection", "indexedDB", "caches"]) {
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
  self.onmessage = (e) => {
    const { id, payload } = e.data;
    try {
      self.postMessage({ type: "result", id, ok: true, result: runJs(payload) });
    } catch (err) {
      self.postMessage({ type: "result", id, ok: false, error: String(err) });
    }
  };
  self.postMessage({ type: "ready" });
}
