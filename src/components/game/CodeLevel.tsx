"use client";

// Code level: write Python (or SQL / HTML), run it, and pass the tests.
// Code runs in a Pyodide Web Worker (src/lib/game/python/pyRunner.ts).

import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { CodeLevelData, isCodeOptimal, testLabel } from "@/lib/game/codeLevels";
import type { HarnessPayload, HarnessResult } from "@/lib/game/python/harness";
import { runHarness, warmPython } from "@/lib/game/python/pyRunner";
import type { Line } from "@/lib/game/robotLevels";
import { unlockAudio } from "@/lib/game/sfx";
import { GameHeader, IntroOverlay, LevelShellProps, SpeechBubble, WinOverlay, starsFor, useGameVoice } from "./GameChrome";
import { CodeBox, LearnOverlay } from "./LearnCard";

const INDENT = "    ";

type Output =
  | { kind: "none" }
  | { kind: "busy"; what: Line }
  | { kind: "run"; result: HarnessResult }
  | { kind: "message"; line: Line; bad?: boolean };

function payloadFor(entry: CodeLevelData, code: string, runOnly?: { stdin?: string }): HarnessPayload {
  return {
    mode: entry.mode,
    code,
    setup: entry.setup,
    tests: entry.tests,
    mustUse: (entry.mustUse ?? []).map((r) => r.key),
    mustNotUse: (entry.mustNotUse ?? []).map((r) => r.key),
    runOnly,
  };
}

function langLabel(mode: CodeLevelData["mode"]): string {
  return mode === "python" ? "Python" : mode === "sql" ? "SQL" : "HTML";
}

/** Plain-text editor with line numbers, Tab = 4 spaces, Enter keeps (and after ":" adds) indentation. */
function CodeEditor({
  value,
  onChange,
  mode,
  errorLine,
}: {
  value: string;
  onChange: (v: string) => void;
  mode: CodeLevelData["mode"];
  errorLine: number | null;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const lineCount = Math.max(value.split("\n").length, 8);

  const replaceSelection = (text: string, el: HTMLTextAreaElement, cursorOffset = text.length) => {
    const { selectionStart: s, selectionEnd: e } = el;
    const next = value.slice(0, s) + text + value.slice(e);
    onChange(next);
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = s + cursorOffset;
    });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      replaceSelection(INDENT, el);
    } else if (e.key === "Enter" && mode === "python") {
      e.preventDefault();
      const before = value.slice(0, el.selectionStart);
      const line = before.slice(before.lastIndexOf("\n") + 1);
      let indent = line.match(/^\s*/)?.[0] ?? "";
      if (line.trimEnd().endsWith(":")) indent += INDENT;
      replaceSelection("\n" + indent, el);
    }
  };

  return (
    <div className="flex overflow-hidden rounded-2xl bg-[#1E2761] shadow-inner">
      <div
        ref={gutter}
        aria-hidden
        className="select-none overflow-hidden bg-[#161D4A] py-3 pl-3 pr-2 text-right font-mono text-[13px] leading-6 text-[#7C86C2]"
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i} className={errorLine === i + 1 ? "rounded bg-[#E11D48] px-1 text-white" : ""}>
            {i + 1}
          </div>
        ))}
      </div>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        onScroll={(e) => {
          if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop;
        }}
        aria-label={`${langLabel(mode)} code editor`}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        wrap="off"
        rows={lineCount}
        className="min-h-[220px] w-full resize-y bg-transparent px-3 py-3 font-mono text-[13px] leading-6 text-[#E8ECFF] caret-[#FFD166] outline-none"
      />
    </div>
  );
}

function ResultTable({ columns, rows }: { columns: string[]; rows: (string | number | null)[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#E3E7F1]">
      <table className="w-full text-left font-mono text-xs">
        <thead className="bg-[#F5F3FF] text-purple">
          <tr>
            {columns.map((c) => (
              <th key={c} className="px-2 py-1">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-[#E3E7F1] text-navy">
              {r.map((v, j) => (
                <td key={j} className="px-2 py-1">
                  {v === null ? "NULL" : String(v)}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td className="px-2 py-1 text-muted" colSpan={columns.length || 1}>
                (no rows · ไม่มีแถว)
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function CodeLevel({
  entry,
  levelNumber,
  totalLevels,
  islandTitle,
  skillLabel,
  levelMap,
  hasNext,
  nextIsland,
  worldHref,
  onWin,
  onNext,
}: LevelShellProps & { entry: CodeLevelData }) {
  const voice = useGameVoice(entry.intro);
  const [started, setStarted] = useState(false);
  const [showLearn, setShowLearn] = useState(false);
  const [code, setCode] = useState(entry.starter);
  const [output, setOutput] = useState<Output>({ kind: "none" });
  const [checked, setChecked] = useState<HarnessResult | null>(null);
  const [hintsShown, setHintsShown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState<{ stars: number; lines: number } | null>(null);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [tables, setTables] = useState<{ name: string; columns: string[]; rows: (string | number | null)[][] }[] | null>(
    null,
  );

  useEffect(() => {
    if (entry.mode !== "html") void warmPython();
  }, [entry.mode]);

  const { say, sfx } = voice;
  const tableNames = entry.mode === "sql" ? [...(entry.setup ?? "").matchAll(/CREATE TABLE\s+(\w+)/gi)].map((m) => m[1]) : [];

  const start = () => {
    unlockAudio();
    setStarted(true);
    setShowLearn(true);
    say(entry.intro);
  };

  const run = async (payload: HarnessPayload) => {
    setBusy(true);
    const outcome = await runHarness(payload);
    setBusy(false);
    if (outcome.ok) return outcome.result;
    if (outcome.timedOut) {
      const line = {
        en: "Your code ran for too long, so I stopped it. Is there a loop that never ends?",
        th: "โค้ดทำงานนานเกินไป เลยหยุดไว้ก่อน มีลูปที่ไม่มีวันจบหรือเปล่า?",
      };
      setOutput({ kind: "message", line, bad: true });
      say(line);
    } else {
      const line = {
        en: "Python didn't start. Check your internet and try again.",
        th: "ไพทอนยังไม่เริ่มทำงาน ลองเช็กอินเทอร์เน็ตแล้วลองใหม่",
      };
      setOutput({ kind: "message", line, bad: true });
    }
    sfx("bump");
    return null;
  };

  const runCode = async () => {
    sfx("tap");
    setOutput({ kind: "busy", what: { en: "Running…", th: "กำลังรัน…" } });
    const result = await run(payloadFor(entry, code, { stdin: entry.sampleInput }));
    if (!result) return;
    setOutput({ kind: "run", result });
    if (result.syntaxError) say(syntaxLine(result.syntaxError));
  };

  const loadTables = async () => {
    sfx("tap");
    const out: NonNullable<typeof tables> = [];
    for (const name of tableNames) {
      const result = await run({ ...payloadFor(entry, `SELECT * FROM ${name}`, {}), tests: [] });
      if (result?.table) out.push({ name, ...result.table });
    }
    setTables(out);
  };

  const check = async () => {
    sfx("tap");
    setOutput({ kind: "busy", what: { en: "Checking with the tests…", th: "กำลังตรวจด้วยชุดทดสอบ…" } });
    const result = await run(payloadFor(entry, code));
    if (!result) return;
    setChecked(result);
    if (result.syntaxError) {
      setOutput({ kind: "message", line: syntaxLine(result.syntaxError), bad: true });
      say(syntaxLine(result.syntaxError));
      sfx("bump");
      return;
    }
    if (result.missing.length || result.forbidden.length) {
      const req = [
        ...(entry.mustUse ?? []).filter((r) => result.missing.includes(r.key)).map((r) => r.label),
      ];
      const ban = (entry.mustNotUse ?? []).filter((r) => result.forbidden.includes(r.key)).map((r) => r.label);
      const line: Line = req.length
        ? { en: `Almost! This level asks you to use: ${req.map((r) => r.en).join(", ")}.`, th: `เกือบแล้ว! ด่านนี้ต้องใช้: ${req.map((r) => r.th).join(", ")}` }
        : { en: `This level says don't use: ${ban.map((r) => r.en).join(", ")}.`, th: `ด่านนี้ห้ามใช้: ${ban.map((r) => r.th).join(", ")}` };
      setOutput({ kind: "message", line, bad: true });
      say(line);
      sfx("bump");
      return;
    }
    const passed = result.tests.filter((t) => t.pass).length;
    if (passed === result.tests.length) {
      const stars = starsFor(hintsShown >= 3, isCodeOptimal(entry, result.lines));
      setOutput({ kind: "message", line: { en: "All tests passed! 🎉", th: "ผ่านทุกการทดสอบ! 🎉" } });
      sfx("win");
      say(entry.win);
      setWon({ stars, lines: result.lines });
      setCelebrationKey((k) => k + 1);
      onWin(stars);
    } else {
      const firstFail = result.tests.findIndex((t) => !t.pass);
      const line = {
        en: `${passed} of ${result.tests.length} tests passed. Look at test ${firstFail + 1}.`,
        th: `ผ่าน ${passed} จาก ${result.tests.length} การทดสอบ ลองดูการทดสอบที่ ${firstFail + 1}`,
      };
      setOutput({ kind: "message", line, bad: true });
      say(line);
      sfx("bump");
    }
  };

  const showHint = () => {
    if (hintsShown >= entry.hints.length) return;
    sfx("tap");
    say(entry.hints[hintsShown]);
    setHintsShown((n) => n + 1);
  };

  const reset = () => {
    sfx("tap");
    setCode(entry.starter);
    setChecked(null);
    setOutput({ kind: "none" });
  };

  const playAgain = () => {
    setWon(null);
    setCode(entry.starter);
    setChecked(null);
    setHintsShown(0);
    setOutput({ kind: "none" });
    say(entry.intro);
  };

  const errorLine =
    output.kind === "run"
      ? (output.result.syntaxError?.line ?? output.result.error?.line ?? null)
      : (checked?.syntaxError?.line ?? null);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#BDE7FF] via-[#E6F6FF] to-[#FFF7E6] pb-10">
      <GameHeader
        islandTitle={islandTitle}
        title={entry.title}
        skillLabel={skillLabel}
        difficulty={entry.difficulty}
        muted={voice.muted}
        onToggleMute={voice.toggleMute}
        worldHref={worldHref}
      />

      <div className="mx-auto max-w-6xl px-4 pb-3 sm:px-6">{levelMap}</div>

      <main className="mx-auto grid max-w-6xl gap-5 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <section className="flex min-w-0 flex-col gap-3">
          <div className="rounded-2xl bg-white px-4 py-3 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-extrabold uppercase tracking-wide text-purple">📋 Task · ภารกิจ</p>
              <button
                type="button"
                onClick={() => setShowLearn(true)}
                className="shrink-0 rounded-full bg-soft px-3 py-1 text-xs font-bold text-purple"
              >
                📘 Lesson · บทเรียน
              </button>
            </div>
            <p className="mt-1 whitespace-pre-line text-base font-extrabold text-navy">{entry.task.en}</p>
            <p className="whitespace-pre-line text-sm text-muted">{entry.task.th}</p>
            {(entry.mustUse?.length || entry.mustNotUse?.length) && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {entry.mustUse?.map((r) => (
                  <span key={r.key} className="rounded-full bg-[#E3F9E5] px-2.5 py-0.5 text-xs font-bold text-[#15803D]">
                    ✔ use {r.label.en} · ใช้ {r.label.th}
                  </span>
                ))}
                {entry.mustNotUse?.map((r) => (
                  <span key={r.key} className="rounded-full bg-[#FFE4EC] px-2.5 py-0.5 text-xs font-bold text-[#BE123C]">
                    ✘ no {r.label.en} · ห้ามใช้ {r.label.th}
                  </span>
                ))}
              </div>
            )}
          </div>

          {entry.mode === "sql" && (
            <div className="rounded-2xl bg-white px-4 py-3 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold uppercase tracking-wide text-purple">
                  📋 Tables: {tableNames.join(", ")}
                </p>
                <button
                  type="button"
                  onClick={loadTables}
                  disabled={busy}
                  className="rounded-full bg-soft px-3 py-1 text-xs font-bold text-purple disabled:opacity-50"
                >
                  {tables ? "↻ Refresh" : "👀 Show tables · ดูตาราง"}
                </button>
              </div>
              {tables?.map((t) => (
                <div key={t.name} className="mt-2">
                  <p className="font-mono text-xs font-bold text-navy">{t.name}</p>
                  <ResultTable columns={t.columns} rows={t.rows} />
                </div>
              ))}
            </div>
          )}

          <CodeEditor value={code} onChange={setCode} mode={entry.mode} errorLine={errorLine} />

          <div className="flex flex-wrap gap-2">
            {entry.mode !== "html" && (
              <button type="button" onClick={runCode} disabled={busy || !started} className="k-btn k-blue px-5 py-2 font-extrabold disabled:opacity-50">
                ▶ Run · รัน
              </button>
            )}
            <button type="button" onClick={check} disabled={busy || !started} className="k-btn k-green px-5 py-2 font-extrabold disabled:opacity-50">
              ✅ Check · ตรวจคำตอบ
            </button>
            <button type="button" onClick={reset} disabled={busy} className="k-btn k-grey px-4 py-2 font-extrabold disabled:opacity-50">
              ↺ Reset
            </button>
          </div>

          <OutputPanel entry={entry} output={output} code={code} />
        </section>

        <section className="flex flex-col gap-4">
          <SpeechBubble caption={voice.caption} onListen={voice.listenAgain} />

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-wide text-purple">🧪 Tests · การทดสอบ</p>
            <ul className="mt-2 space-y-1.5">
              {entry.tests.map((t, i) => {
                const r = checked?.tests[i];
                const hidden = "hidden" in t && t.hidden;
                const label = hidden ? { en: `Hidden test ${i + 1}`, th: `การทดสอบลับ ${i + 1}` } : testLabel(t, i);
                return (
                  <li key={i} className="rounded-xl bg-[#F7F8FC] px-3 py-2 text-xs">
                    <div className="flex items-start gap-2">
                      <span aria-hidden>{r ? (r.pass ? "✅" : "❌") : "⚪"}</span>
                      <span className="font-bold text-navy">
                        {label.en}
                        <span className="font-semibold text-muted"> · {label.th}</span>
                      </span>
                    </div>
                    {r && !r.pass && !hidden && (
                      <div className="mt-1 space-y-1 pl-6 font-mono text-[11px]">
                        {r.expected !== undefined && (
                          <p className="whitespace-pre-wrap text-[#15803D]">expected: {r.expected || "(nothing)"}</p>
                        )}
                        {r.got !== undefined && <p className="whitespace-pre-wrap text-[#BE123C]">got: {r.got || "(nothing)"}</p>}
                        {r.error && <p className="whitespace-pre-wrap text-[#BE123C]">{r.error}</p>}
                      </div>
                    )}
                    {r && !r.pass && hidden && r.error && (
                      <p className="mt-1 pl-6 font-mono text-[11px] text-[#BE123C]">{r.error}</p>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <button
              type="button"
              onClick={showHint}
              disabled={busy || hintsShown >= entry.hints.length}
              className="k-btn k-yellow w-full px-4 py-1.5 text-sm font-extrabold disabled:opacity-50"
            >
              💡 Hint {Math.min(hintsShown + 1, entry.hints.length)}/{entry.hints.length} · คำใบ้
            </button>
            {hintsShown > 0 && (
              <ol className="mt-3 space-y-2">
                {entry.hints.slice(0, hintsShown).map((h, i) => (
                  <li key={i} className="rounded-xl bg-[#FFF8E1] px-3 py-2 text-xs">
                    <p className="whitespace-pre-wrap font-bold text-navy">{h.en}</p>
                    <p className="whitespace-pre-wrap text-muted">{h.th}</p>
                  </li>
                ))}
              </ol>
            )}
            {hintsShown === 2 && (
              <p className="mt-2 text-[11px] text-muted">
                The last hint shows the answer (costs a star). · คำใบ้สุดท้ายเฉลยเลย (เสียดาว 1 ดวง)
              </p>
            )}
          </div>
        </section>
      </main>

      {!started && (
        <IntroOverlay
          islandTitle={islandTitle}
          levelNumber={levelNumber}
          totalLevels={totalLevels}
          title={entry.title}
          boss={entry.boss}
          difficulty={entry.difficulty}
          detail={{
            en: `Write ${langLabel(entry.mode)} that passes ${entry.tests.length} tests.`,
            th: `เขียน ${langLabel(entry.mode)} ให้ผ่านการทดสอบ ${entry.tests.length} ข้อ`,
          }}
          onStart={start}
        />
      )}

      {showLearn && started && <LearnOverlay card={entry.learn} onClose={() => setShowLearn(false)} />}

      {won && (
        <WinOverlay
          celebrationKey={celebrationKey}
          earnedStars={won.stars}
          hasNext={hasNext}
          islandTitle={islandTitle}
          lesson={entry.lesson}
          stat={
            entry.optimalLines !== undefined
              ? {
                  en: `Your code: ${won.lines} lines · Shortest: ${entry.optimalLines}`,
                  th: `โค้ดของเรา ${won.lines} บรรทัด · สั้นสุด ${entry.optimalLines} บรรทัด`,
                }
              : undefined
          }
          tip={
            hintsShown >= 3
              ? { en: "try again without the last hint for 3 stars.", th: "ลองใหม่โดยไม่ใช้คำใบ้สุดท้ายเพื่อรับ 3 ดาว" }
              : { en: "try to write it in fewer lines.", th: "ลองเขียนให้สั้นลงอีก" }
          }
          nextIsland={nextIsland}
          worldHref={worldHref}
          onPlayAgain={playAgain}
          onNext={onNext}
        />
      )}
    </div>
  );
}

function syntaxLine(err: { line: number; msg: string }): Line {
  return {
    en: `Python can't read line ${err.line}: ${err.msg}. Check brackets, quotes, colons and spaces.`,
    th: `ไพทอนอ่านบรรทัดที่ ${err.line} ไม่ออก (${err.msg}) ลองเช็กวงเล็บ เครื่องหมายคำพูด โคลอน และการเว้นวรรค`,
  };
}

function OutputPanel({ entry, output, code }: { entry: CodeLevelData; output: Output; code: string }) {
  if (entry.mode === "html") {
    return (
      <div className="rounded-2xl bg-white p-3 shadow-sm">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-purple">🖥️ Your page · หน้าเว็บของเรา</p>
        <iframe title="Your web page" sandbox="" srcDoc={code} className="h-64 w-full rounded-xl border border-[#E3E7F1] bg-white" />
        {output.kind === "message" && (
          <p className={`mt-2 text-sm font-bold ${output.bad ? "text-[#BE123C]" : "text-[#15803D]"}`}>
            {output.line.en} <span className="font-semibold text-muted">· {output.line.th}</span>
          </p>
        )}
      </div>
    );
  }
  return (
    <div className="rounded-2xl bg-white p-3 shadow-sm" aria-live="polite">
      <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-purple">🖨️ Output · ผลลัพธ์</p>
      {output.kind === "none" && (
        <p className="text-sm text-muted">
          Press ▶ Run to try your code{entry.sampleInput ? " (with sample input)" : ""}, or ✅ Check to test it.
          <br />
          กด ▶ รัน เพื่อลองโค้ด หรือ ✅ ตรวจคำตอบ เพื่อทดสอบ
        </p>
      )}
      {output.kind === "busy" && (
        <p className="animate-pulse text-sm font-bold text-purple">
          ⏳ {output.what.en} · {output.what.th}
        </p>
      )}
      {output.kind === "message" && (
        <p className={`text-sm font-bold ${output.bad ? "text-[#BE123C]" : "text-[#15803D]"}`}>
          {output.line.en} <span className="font-semibold text-muted">· {output.line.th}</span>
        </p>
      )}
      {output.kind === "run" && (
        <div className="space-y-2">
          {entry.sampleInput && (
            <p className="text-[11px] text-muted">
              Sample input · ข้อมูลตัวอย่าง: <span className="font-mono">{entry.sampleInput.split("\n").join(" ⏎ ")}</span>
            </p>
          )}
          {output.result.syntaxError ? (
            <p className="text-sm font-bold text-[#BE123C]">{syntaxLine(output.result.syntaxError).en}</p>
          ) : output.result.table ? (
            <ResultTable columns={output.result.table.columns} rows={output.result.table.rows} />
          ) : (
            <CodeBox code={output.result.stdout || "(nothing printed · ไม่มีอะไรพิมพ์ออกมา)"} />
          )}
          {output.result.error && (
            <p className="whitespace-pre-wrap font-mono text-xs font-bold text-[#BE123C]">
              {output.result.error.line ? `Line ${output.result.error.line}: ` : ""}
              {output.result.error.type}: {output.result.error.msg}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
