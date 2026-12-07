"use client";

import { useState } from "react";
import { CodeChallengeActivityData, Language } from "@/types";
import { t } from "@/lib/i18n";
import { CodeTestResult, runCodeChallenge } from "@/lib/codeSandbox";

interface CodeChallengeActivityProps {
  data: CodeChallengeActivityData;
  language: Language;
  onComplete: () => void;
}

export default function CodeChallengeActivity({
  data,
  language,
  onComplete,
}: CodeChallengeActivityProps) {
  const [code, setCode] = useState(data.starterCode);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<CodeTestResult[] | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);
  const hints = language === "th" ? data.hints_th : data.hints_en;

  const allPassed = results !== null && results.every((r) => r.passed);

  const handleRun = async () => {
    setRunning(true);
    setResults(null);
    setRunError(null);
    setTimedOut(false);
    const outcome = await runCodeChallenge(code, data.functionName, data.testCases);
    setRunning(false);
    if (outcome.timedOut) {
      setTimedOut(true);
      return;
    }
    if (!outcome.ok || !outcome.results) {
      setRunError(outcome.error ?? "unknown_error");
      return;
    }
    setResults(outcome.results);
    if (outcome.results.every((r) => r.passed)) {
      setTimeout(onComplete, 900);
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        spellCheck={false}
        rows={8}
        className="w-full rounded-2xl border-2 border-soft bg-navy p-4 font-mono text-sm text-white shadow-inner focus:border-purple focus:outline-none"
      />

      <div className="flex w-full items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setCode(data.starterCode)}
          className="rounded-full bg-soft px-4 py-2 text-sm font-bold text-navy transition active:scale-95"
        >
          {t("resetCode", language)}
        </button>
        <button
          type="button"
          onClick={handleRun}
          disabled={running}
          className="rounded-full bg-purple px-8 py-3 text-base font-bold text-white shadow-md transition active:scale-95 disabled:opacity-60"
        >
          {running ? t("running", language) : t("runCode", language)}
        </button>
      </div>

      {hints.length > 0 && (
        <div className="flex w-full flex-col items-center gap-2">
          {hintsShown < hints.length && (
            <button
              type="button"
              onClick={() => setHintsShown((n) => n + 1)}
              className="text-sm font-bold text-purple underline"
            >
              {t("showHint", language)}
            </button>
          )}
          {hints.slice(0, hintsShown).map((hint, i) => (
            <p key={i} className="w-full rounded-xl bg-[#FFF4D6] p-3 text-center text-sm text-[#8a6d1f]">
              💡 {hint}
            </p>
          ))}
        </div>
      )}

      {timedOut && (
        <div className="w-full rounded-2xl bg-red-50 p-4 text-center">
          <p className="text-sm font-bold text-red-600">{t("codeTimedOut", language)}</p>
        </div>
      )}

      {runError && (
        <div className="w-full rounded-2xl bg-red-50 p-4 text-center">
          <p className="text-sm font-bold text-red-600">{t("codeError", language)}</p>
          <p className="mt-1 font-mono text-xs text-red-500">{runError}</p>
        </div>
      )}

      {results && (
        <div className="flex w-full flex-col gap-2">
          {results.map((r) => (
            <div
              key={r.index}
              className={`rounded-xl p-3 text-sm ${
                r.passed ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
              }`}
            >
              <p className="font-bold">
                {r.passed ? "✅" : "❌"} {t("testCase", language)} {r.index + 1}
              </p>
              {!r.passed && (
                <p className="mt-1 font-mono text-xs">
                  {t("expectedValue", language)}: {r.expected}
                  {r.actual !== undefined && (
                    <>
                      {" · "}
                      {t("actualValue", language)}: {r.actual}
                    </>
                  )}
                  {r.error && <> · {r.error}</>}
                </p>
              )}
            </div>
          ))}

          {allPassed ? (
            <p className="mt-2 text-center text-base font-bold text-green-700">
              {t("allTestsPassed", language)}
            </p>
          ) : (
            <p className="mt-2 text-center text-sm font-semibold text-navy">
              {t("someTestsFailed", language)}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
