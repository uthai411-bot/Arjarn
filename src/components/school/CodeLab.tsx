"use client";

// Code Lab: the child edits a small Python task and runs it for real in the browser (Pyodide in a worker, network off,
// stopped after 5 seconds). "Check" runs the tests in the same harness as the Botopia code levels. The worked solution
// appears only after three checks that did not pass.
import { useEffect, useState } from "react";
import { tx } from "@/lib/i18n";
import type { Profile } from "@/types";
import { CODE_LAB_MAX_CHARS, codeLabFor } from "@/lib/school/codelab-core";
import { aiAllowed } from "@/lib/school/ai-switch";
import { testLabel } from "@/lib/game/codeLevels";
import { runHarness, warmPython } from "@/lib/game/python/pyRunner";
import { runJsLab } from "@/lib/game/js/jsRunner";
import type { HarnessResult } from "@/lib/game/python/harness";

type Shown = { kind: "run"; r: HarnessResult } | { kind: "check"; r: HarnessResult } | { kind: "msg"; text: string };

export default function CodeLab({ courseId, topicId, profile, color }: { courseId: string; topicId: string; profile: Profile; color: string }) {
  const def = codeLabFor(courseId, topicId);
  const lang = profile.language === "en" ? "en" : "th";
  const [code, setCode] = useState(def?.starter ?? "");
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState<Shown | null>(null);
  const [fails, setFails] = useState(0);
  const [solved, setSolved] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  useEffect(() => {
    if (def && def.lang !== "js") void warmPython();
  }, [def]);
  if (!def || !aiAllowed(profile)) return null;

  const go = async (check: boolean) => {
    if (busy) return;
    setBusy(true);
    setShown({ kind: "msg", text: tx(lang, "กำลังรัน…", "Running…") });
    const js = def.lang === "js";
    const out = js
      ? await runJsLab({ code, tests: check ? def.tests.flatMap((t) => (t.kind === "call" ? [{ call: t.call, expect: t.expect }] : [])) : [], run: !check })
      : await runHarness({ mode: "python", code, tests: check ? def.tests : [], mustUse: [], mustNotUse: [], runOnly: check ? undefined : {} });
    setBusy(false);
    if (!out.ok) {
      return setShown({
        kind: "msg",
        text: out.timedOut
          ? tx(lang, "โค้ดทำงานนานเกินไป เลยหยุดไว้ก่อน มีลูปที่ไม่มีวันจบหรือเปล่า?", "Your code ran for too long, so I stopped it. Is there a loop that never ends?")
          : tx(lang, "ยังรันโค้ดไม่ได้ ลองใหม่อีกครั้งนะ", "The code could not run. Try again in a moment."),
      });
    }
    const r = out.result as HarnessResult;
    if (check) {
      const pass = !r.syntaxError && r.tests.every((t) => t.pass);
      if (pass) setSolved(true);
      else setFails((n) => n + 1);
      setShown({ kind: "check", r });
    } else setShown({ kind: "run", r });
  };

  const checkPassed = shown?.kind === "check" && !shown.r.syntaxError && shown.r.tests.every((t) => t.pass);
  return (
    <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-2" style={{ borderColor: color }} aria-label="Code Lab">
      <h2 className="text-lg font-extrabold text-navy">💻 {tx(lang, "ห้องทดลองโค้ด (Code Lab)", "Code Lab")}</h2>
      <p className="mt-1 text-[15px] text-navy">{def.task[lang]}</p>
      <p className="mt-1 text-xs text-muted">
        {tx(lang, "โค้ดรันบนเครื่องของเธอ ไม่ส่งออกอินเทอร์เน็ต หยุดเองถ้านานเกิน 5 วินาที", "Your code runs on your own device and cannot use the internet. It stops by itself after 5 seconds.")}
      </p>
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value.slice(0, CODE_LAB_MAX_CHARS))}
        onKeyDown={(e) => {
          if (e.key === "Tab") {
            e.preventDefault();
            const el = e.currentTarget;
            const { selectionStart: a, selectionEnd: b } = el;
            setCode(code.slice(0, a) + "    " + code.slice(b));
            requestAnimationFrame(() => el.setSelectionRange(a + 4, a + 4));
          }
        }}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        rows={Math.min(18, Math.max(8, code.split("\n").length + 1))}
        aria-label={def.lang === "js" ? tx(lang, "โค้ด JavaScript ของฉัน", "My JavaScript code") : tx(lang, "โค้ดไพทอนของฉัน", "My Python code")}
        className="mt-3 w-full rounded-2xl border-2 border-[#e2e5ee] bg-[#0f172a] p-3 font-mono text-[14px] leading-relaxed text-[#e2e8f0]"
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => go(false)} disabled={busy} className="min-h-12 rounded-2xl bg-[#eef0fb] px-5 font-extrabold text-navy disabled:opacity-50">
          ▶ {tx(lang, "รัน", "Run")}
        </button>
        <button type="button" onClick={() => go(true)} disabled={busy} className="min-h-12 rounded-2xl px-5 font-extrabold text-white disabled:opacity-50" style={{ background: color }}>
          ✅ {tx(lang, "ตรวจ", "Check")}
        </button>
        <button type="button" onClick={() => { setCode(def.starter); setShown(null); }} disabled={busy} className="min-h-12 rounded-2xl px-3 text-sm font-bold text-muted">
          ↺ {tx(lang, "เริ่มใหม่", "Start again")}
        </button>
      </div>
      {shown?.kind === "msg" && <p role="status" className="mt-3 text-sm font-bold text-navy">{shown.text}</p>}
      {shown?.kind === "run" && (
        <div className="mt-3 rounded-2xl bg-[#f3f5fb] p-3">
          <p className="text-xs font-extrabold uppercase text-muted">{tx(lang, "ผลลัพธ์", "Output")}</p>
          {shown.r.syntaxError && <p className="mt-1 text-sm font-bold text-[#b42318]">{tx(lang, `ไวยากรณ์ผิดที่บรรทัด ${shown.r.syntaxError.line}`, `Syntax error on line ${shown.r.syntaxError.line}`)}: {shown.r.syntaxError.msg}</p>}
          <pre className="mt-1 whitespace-pre-wrap font-mono text-[14px] text-navy">{shown.r.stdout || (shown.r.syntaxError ? "" : tx(lang, "(ไม่มีอะไรพิมพ์ออกมา)", "(nothing printed)"))}</pre>
          {shown.r.error && <p className="mt-1 text-sm font-bold text-[#b42318]">{shown.r.error.type}: {shown.r.error.msg}{shown.r.error.line ? ` (${tx(lang, "บรรทัด", "line")} ${shown.r.error.line})` : ""}</p>}
        </div>
      )}
      {shown?.kind === "check" && (
        <div className="mt-3 rounded-2xl bg-[#f3f5fb] p-3" aria-live="polite">
          {shown.r.syntaxError && <p className="text-sm font-bold text-[#b42318]">{tx(lang, `ไวยากรณ์ผิดที่บรรทัด ${shown.r.syntaxError.line}`, `Syntax error on line ${shown.r.syntaxError.line}`)}: {shown.r.syntaxError.msg}</p>}
          <ul className="space-y-1">
            {def.tests.map((t, i) => {
              const o = shown.r.tests[i];
              if (!o) return null;
              const label = t.kind !== "html" && "hidden" in t && t.hidden ? tx(lang, "ทดสอบที่ซ่อนไว้", "A hidden test") : testLabel(t, i)[lang];
              return (
                <li key={i} className="text-[14px] text-navy">
                  <span aria-hidden>{o.pass ? "✅" : "❌"}</span> <code className="font-mono">{label}</code>
                  {!o.pass && o.error && <span className="block pl-6 text-xs text-[#b42318]">{o.error}</span>}
                  {!o.pass && !o.error && o.got !== undefined && !(t.kind !== "html" && "hidden" in t && t.hidden) && (
                    <span className="block pl-6 text-xs text-[#b42318]">{tx(lang, "ได้", "got")} {o.got}</span>
                  )}
                </li>
              );
            })}
          </ul>
          {checkPassed && <p className="mt-2 font-extrabold text-[#067647]">🎉 {tx(lang, "ผ่านทุกการทดสอบ! อธิบายให้ผู้ใหญ่ฟังได้ไหมว่าโค้ดทำงานอย่างไร", "All tests pass! Can you explain to a grown-up how your code works?")}</p>}
        </div>
      )}
      {!solved && fails >= 1 && (
        <p className="mt-3 text-sm text-navy">
          💡 <b>{tx(lang, "คำใบ้", "Hint")}:</b> {def.hint[lang]}
        </p>
      )}
      {!solved && fails >= 3 && !showSolution && (
        <button type="button" onClick={() => setShowSolution(true)} className="mt-3 min-h-11 rounded-2xl bg-[#fff6dd] px-4 text-sm font-extrabold text-[#4a3700]">
          {tx(lang, "ลองมาหลายครั้งแล้ว ดูเฉลยไหม", "Tried a few times. Show me a worked solution?")}
        </button>
      )}
      {showSolution && (
        <div className="mt-3 rounded-2xl bg-[#fff6dd] p-3">
          <p className="text-xs font-extrabold uppercase text-[#4a3700]">{tx(lang, "เฉลย: อ่านแล้วลองพิมพ์เอง", "Worked solution: read it, then type it yourself")}</p>
          <pre className="mt-1 whitespace-pre-wrap font-mono text-[13px] text-[#4a3700]">{def.solution}</pre>
        </div>
      )}
    </section>
  );
}
