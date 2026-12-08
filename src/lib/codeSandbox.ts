import { CodeTestCase } from "@/types";

export interface CodeTestResult {
  index: number;
  passed: boolean;
  actual?: string;
  expected: string;
  error?: string;
}

export interface CodeRunResult {
  ok: boolean;
  results?: CodeTestResult[];
  error?: string;
  timedOut?: boolean;
}

const RUN_TIMEOUT_MS = 3000;

/** Worker body, stringified — never runs on the main thread. */
const WORKER_SOURCE = `
self.onmessage = function (e) {
  const { code, functionName, testCases } = e.data;
  const results = [];
  try {
    (0, eval)(code);
    const fn = self[functionName];
    if (typeof fn !== "function") {
      throw new Error(functionName + " is not defined");
    }
    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i];
      try {
        const args = (0, eval)("[" + tc.input.replace(/^\\(|\\)$/g, "") + "]");
        const actual = fn.apply(null, args);
        const expected = (0, eval)(tc.expectedOutput);
        const passed = JSON.stringify(actual) === JSON.stringify(expected);
        results.push({
          index: i,
          passed,
          actual: JSON.stringify(actual),
          expected: tc.expectedOutput,
        });
      } catch (err) {
        results.push({
          index: i,
          passed: false,
          expected: tc.expectedOutput,
          error: String(err && err.message ? err.message : err),
        });
      }
    }
    self.postMessage({ ok: true, results: results });
  } catch (err) {
    self.postMessage({ ok: false, error: String(err && err.message ? err.message : err) });
  }
};
`;

/**
 * Runs child-written code against test cases inside a sandboxed Web Worker —
 * arbitrary code never touches the main thread or app state, and a fresh
 * worker per run means no state leaks between attempts.
 */
export function runCodeChallenge(
  code: string,
  functionName: string,
  testCases: CodeTestCase[]
): Promise<CodeRunResult> {
  return new Promise((resolve) => {
    const blob = new Blob([WORKER_SOURCE], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };

    const timeout = setTimeout(() => {
      cleanup();
      resolve({ ok: false, timedOut: true, error: "timeout" });
    }, RUN_TIMEOUT_MS);

    worker.onmessage = (e: MessageEvent<CodeRunResult>) => {
      clearTimeout(timeout);
      cleanup();
      resolve(e.data);
    };

    worker.onerror = (e) => {
      clearTimeout(timeout);
      cleanup();
      resolve({ ok: false, error: e.message || "worker_error" });
    };

    worker.postMessage({ code, functionName, testCases });
  });
}
