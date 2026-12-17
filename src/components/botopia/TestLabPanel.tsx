"use client";

// Test Lab: the child writes tests. Kill mode: each test is an input plus the expected answer, and
// "Run tests" sends every broken robot (a mutant of the function) through them. Break mode: find one
// input that makes the function break its claim. The logic lives in src/lib/botopia/testlab.ts.

import { useMemo, useState } from "react";
import type { TestCase, TestLabLevelDef } from "@/lib/botopia/levels";
import { type LabRun, missingPartition, parseSignature, readCase, runLab } from "@/lib/botopia/testlab";
import { tx, useGameLang } from "@/lib/botopia/lang";
import type { LabProps } from "./Labs";

const field = "min-h-11 min-w-0 flex-1 basis-24 rounded-xl border-2 border-[#d5dde5] bg-white px-2 font-mono text-base text-[#1d2a36] focus:border-[#7c4dff] focus:outline-none";
const typing = { autoCapitalize: "off", autoCorrect: "off", autoComplete: "off", spellCheck: false } as const;

export default function TestLabPanel({ level, onWin, say }: LabProps<TestLabLevelDef>) {
  const lang = useGameLang();
  const sig = useMemo(() => parseSignature(level.signature)!, [level.signature]);
  const kill = level.mode === "kill";
  const blank = (): TestCase => ({ args: sig.params.map(() => ""), want: "" });
  const [cases, setCases] = useState<TestCase[]>(() => level.starter?.map((c) => ({ args: sig.params.map((_, k) => c.args[k] ?? ""), want: c.want ?? "" })) ?? [blank()]);
  const [result, setResult] = useState<LabRun | null>(null);
  const [runs, setRuns] = useState(0);
  /** kill mode: which robots were still hiding after the last run (kept for the hints while editing) */
  const [hiding, setHiding] = useState<number[]>([]);
  const reads = cases.map((c) => readCase(level, sig, c));
  const robots = level.mutants ?? [];

  const change = (next: TestCase[]) => {
    setCases(next);
    setResult(null);
  };
  const edit = (i: number, k: number | "want", v: string) =>
    change(cases.map((c, j) => (j !== i ? c : k === "want" ? { ...c, want: v } : { ...c, args: c.args.map((a, n) => (n === k ? v : a)) })));

  const run = () => {
    const bad = reads.findIndex((r) => r.error);
    if (bad >= 0) return say(tx(lang, `ข้อสอบที่ ${bad + 1} ยังไม่พร้อมนะ: ${reads[bad].error}`, `Test ${bad + 1} isn't ready yet: ${reads[bad].error}`));
    const r = runLab(level, cases);
    setResult(r);
    setRuns((n) => n + 1);
    setHiding(r.caughtBy.flatMap((by, i) => (by < 0 ? [i] : [])));
    if (r.win) return onWin(cases.length <= level.parCases, cases.length);
    if (!kill) return say(tx(lang, "คำกล่าวนี้รอดจากข้อสอบพวกนี้ ลองใส่ค่าที่แสบกว่านี้นะ!", "The claim survived these tests. Try a sneakier input!"));
    const wrong = r.rows.filter((x) => x.res?.wrong).length;
    const left = r.caughtBy.filter((by) => by < 0).length;
    say(
      wrong
        ? tx(lang, `มี ${wrong} ข้อสอบที่คาดคำตอบผิด ดูแถวสีเหลืองนะ!`, `${wrong} test${wrong > 1 ? "s expect" : " expects"} the wrong answer. Look at the yellow ${wrong > 1 ? "rows" : "row"}!`)
        : tx(lang, `ยังมีหุ่นยนต์เสีย ${left} ตัวที่แอบอยู่ เพิ่มข้อสอบที่จับมันให้ได้นะ!`, `${left} broken robot${left > 1 ? "s are" : " is"} still hiding. Add a test that catches ${left > 1 ? "them" : "it"}!`),
    );
  };

  // hints from play: after 2 runs a hiding robot's hint, after 4 the kind of input no test tries yet
  const tips: string[] = [];
  if (!result?.win) {
    if (kill && runs >= 2 && hiding.length) tips.push(robots[hiding[0]].hint);
    if (runs >= (kill ? 4 : 2)) {
      const part = missingPartition(level, reads);
      if (part) tips.push(part);
      else if (kill && hiding.length > 1) tips.push(robots[hiding[1]].hint);
      else if (!kill) tips.push(tx(lang, "ลองคิดถึงค่าที่เล็กที่สุด ใหญ่ที่สุด และแปลกที่สุดที่พิมพ์ได้", "Think about the smallest, biggest and strangest inputs you are allowed to type."));
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-[#1d2a36]">🧪 {tx(lang, "ห้องทดสอบ", "Test Lab")}</h2>
        <span className="rounded-xl bg-white px-2.5 py-1 text-xs font-extrabold text-[#1d2a36]">
          {kill ? tx(lang, `จับหุ่นยนต์เสียให้ครบ ${robots.length} ตัว`, `Catch all ${robots.length} broken robots`) : tx(lang, "ทำลายคำกล่าว", "Break the claim")} · ★ {tx(lang, `ถ้าใช้ไม่เกิน ${level.parCases} ข้อสอบ`, `with ≤ ${level.parCases} test${level.parCases > 1 ? "s" : ""}`)}
        </span>
      </div>

      <div className="rounded-2xl bg-white p-3 shadow-sm">
        <div className="font-mono text-base font-bold text-[#5530c4]">{level.signature}</div>
        <p className="mt-1 text-sm font-bold text-[#1d2a36]">{level.spec}</p>
        <p className="mt-1 text-xs font-bold text-[#6b7a88]">{tx(lang, "ค่าที่ใส่ได้", "Inputs")}: {level.domain.text}</p>
        {!kill && level.claim && <p className="mt-2 rounded-xl bg-[#fff1c7] p-2 text-sm font-extrabold text-[#9a6b00]">🗣 {tx(lang, "คำกล่าว", "The claim")}: {level.claim}</p>}
      </div>

      {kill && (
        <div className="flex flex-wrap gap-2" aria-label={tx(lang, "หุ่นยนต์เสีย", "Broken robots")}>
          {robots.map((_, i) => {
            const by = result?.caughtBy[i] ?? -1;
            const caught = !!result && by >= 0;
            return (
              <div
                key={i}
                className={`flex min-h-11 items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-extrabold ${caught ? "bg-[#ffe3e3] text-[#b04345]" : "bg-white text-[#1d2a36] shadow-sm"}`}
              >
                <span className="text-xl leading-none" aria-hidden>
                  {caught ? "💥" : "🤖"}
                </span>
                {tx(lang, `หุ่นยนต์ ${i + 1}`, `Robot ${i + 1}`)}
                {result && (caught ? tx(lang, ` · ข้อสอบที่ ${by + 1} จับได้`, ` · caught by test ${by + 1}`) : tx(lang, " · ยังแอบอยู่", " · still hiding"))}
              </div>
            );
          })}
        </div>
      )}

      <div className="space-y-2">
        {cases.map((c, i) => {
          const read = reads[i];
          const res = result?.rows[i]?.res;
          const tone = read.error && c.args.some(Boolean) ? "border-[#e5383b]" : res?.wrong ? "border-[#ffb020] bg-[#fff8e1]" : res?.breaks ? "border-[#43c463] bg-[#e7f7ea]" : "border-transparent";
          const real = res && ("out" in res.real ? res.real.out : null);
          return (
            <div key={i} className={`rounded-2xl border-4 bg-white p-2 shadow-sm ${tone}`}>
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-base font-bold text-[#1d2a36]">
                <span className="mr-1 font-sans text-xs font-extrabold text-[#6b7a88]">{tx(lang, `ข้อสอบที่ ${i + 1}`, `Test ${i + 1}`)}</span>
                <span>{sig.name}(</span>
                {sig.params.map((p, k) => (
                  <input
                    key={p}
                    value={c.args[k] ?? ""}
                    onChange={(e) => edit(i, k, e.target.value)}
                    placeholder={p}
                    aria-label={tx(lang, `ข้อสอบที่ ${i + 1}: ${p}`, `Test ${i + 1}: ${p}`)}
                    className={field}
                    {...typing}
                  />
                ))}
                <span>)</span>
                {kill && (
                  <>
                    <span aria-hidden>→</span>
                    <input value={c.want ?? ""} onChange={(e) => edit(i, "want", e.target.value)} placeholder={tx(lang, "คำตอบ", "answer")} aria-label={tx(lang, `ข้อสอบที่ ${i + 1}: คำตอบที่คาดไว้`, `Test ${i + 1}: expected answer`)} className={field} {...typing} />
                  </>
                )}
                <button
                  type="button"
                  disabled={cases.length <= 1}
                  onClick={() => change(cases.filter((_, j) => j !== i))}
                  className="h-11 w-11 shrink-0 rounded-xl bg-[#eef2f6] font-sans text-lg font-extrabold text-[#6b7a88] disabled:opacity-40"
                  aria-label={tx(lang, `ลบข้อสอบที่ ${i + 1}`, `Remove test ${i + 1}`)}
                >
                  ×
                </button>
              </div>
              {read.error && c.args.some(Boolean) && <p className="mt-1 text-xs font-bold text-[#b04345]">{read.error}</p>}
              {res && (
                <p className="mt-1 text-sm font-bold" role="status">
                  {kill ? (
                    res.wrong ? (
                      <span className="text-[#9a6b00]">{tx(lang, `ฟังก์ชันจริงให้ ${real ?? tx(lang, "ข้อผิดพลาด", "an error")} ข้อสอบต้องคาดคำตอบที่ถูกนะ!`, `The real function gives ${real ?? "an error"}. A test must expect the right answer!`)}</span>
                    ) : (
                      <span className="text-[#2c8c45]">✓ {tx(lang, "ฟังก์ชันจริงตรงกัน", "The real function agrees.")}</span>
                    )
                  ) : res.breaks ? (
                    <span className="text-[#2c8c45]">💥 {tx(lang, "ทำลายคำกล่าวได้แล้ว!", "Claim broken!")} {real === null ? `${tx(lang, "โปรแกรมพัง", "It crashed")}: ${"crash" in res.real ? res.real.crash : ""}` : tx(lang, `ได้ ${real}`, `It gives ${real}.`)}</span>
                  ) : (
                    <span className="text-[#6b7a88]">{tx(lang, `ได้ ${real} คำกล่าวยังจริงตรงนี้`, `It gives ${real}. The claim holds here.`)}</span>
                  )}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          disabled={cases.length >= level.maxCases}
          onClick={() => change([...cases, blank()])}
          className="min-h-12 flex-1 rounded-2xl bg-white px-3 text-lg font-extrabold text-[#5530c4] shadow disabled:opacity-40"
          aria-label={tx(lang, "เพิ่มข้อสอบ", "Add a test")}
        >
          + {tx(lang, "ข้อสอบ", "Test")} ({cases.length}/{level.maxCases})
        </button>
        <button
          type="button"
          disabled={cases.length <= 1}
          onClick={() => change(cases.slice(0, -1))}
          className="min-h-12 rounded-2xl bg-white px-5 text-lg font-extrabold text-[#6b7a88] shadow disabled:opacity-40"
          aria-label={tx(lang, "ลบข้อสอบสุดท้าย", "Remove the last test")}
        >
          −
        </button>
      </div>

      {tips.length > 0 && (
        <ul className="space-y-1 rounded-2xl bg-[#eef9ff] p-3 text-sm font-bold text-[#0b5f86]">
          {tips.map((t) => (
            <li key={t}>💡 {t}</li>
          ))}
        </ul>
      )}

      <button type="button" onClick={run} className="min-h-12 rounded-2xl bg-[#43c463] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45] active:translate-y-0.5">
        ▶ {tx(lang, "รันข้อสอบ", "Run tests")}
      </button>
    </div>
  );
}
