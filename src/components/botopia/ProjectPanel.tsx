"use client";

// Project levels: a small codebase in tabs (one tab per file). Locked files are other people's code
// and can only be read; the child edits their own module (and sometimes their own test file).
// "Run tests" shows every test green or red; "Run" checks the tests first and, when all are green,
// lets the entry file drive Nano on every map. The editable files are kept as a draft on this
// device, so a long project survives leaving the level.

import { useEffect, useMemo, useRef, useState } from "react";
import type { CodeLevel, MapSpec, ProjectSpec } from "@/lib/botopia/levels";
import { type ProjectReport, type TestResult, checkProject, isTestFile, joinFiles, splitFiles, whereIs } from "@/lib/botopia/project";
import { activeProfile } from "@/lib/botopia/save";
import { storageKey } from "@/lib/mode";
import { showVar } from "./Py2Panel";
import { tx, useGameLang } from "@/lib/botopia/lang";

interface Props {
  level: CodeLevel;
  maps: MapSpec[];
  running: boolean;
  active: string | null;
  failPath: string | null;
  output: string[][] | null;
  onRun: (r: ProjectReport) => void;
  onStop: () => void;
  onEdit: () => void;
  fast: boolean;
  setFast: (f: boolean) => void;
}

const draftKey = (n: number) => storageKey(`ajarn.botopia.draft.${activeProfile()}.L${n}`);

function startEdits(spec: ProjectSpec): Record<string, string> {
  return Object.fromEntries(spec.files.filter((f) => f.editable).map((f) => [f.name, f.code]));
}

function loadDraft(n: number, spec: ProjectSpec): Record<string, string> {
  const out = startEdits(spec);
  try {
    const raw = window.localStorage.getItem(draftKey(n));
    if (raw) for (const [k, v] of Object.entries(splitFiles(raw))) if (k in out) out[k] = v;
  } catch {
    /* no storage: start fresh */
  }
  return out;
}

const icon = (f: { name: string; editable?: boolean }, entry: string) => (f.name === entry ? "🤖" : isTestFile(f.name) ? "🧪" : f.editable ? "✏️" : "🔒");

export default function ProjectPanel({ level, maps, running, active, failPath, output, onRun, onStop, onEdit, fast, setFast }: Props) {
  const spec = level.project!;
  const lang = useGameLang();
  const [edits, setEdits] = useState<Record<string, string>>(() => startEdits(spec));
  const [tab, setTab] = useState(() => spec.files.find((f) => f.editable)?.name ?? spec.files[0].name);
  const [report, setReport] = useState<ProjectReport | null>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const loadedDraft = useRef(false);

  // the draft is read after the first render (localStorage is not there while the page is built)
  useEffect(() => {
    if (loadedDraft.current) return;
    loadedDraft.current = true;
    const d = loadDraft(level.n, spec);
    setEdits(d);
  }, [level.n, spec]);
  const text = useMemo(() => joinFiles(edits), [edits]);
  useEffect(() => {
    if (!loadedDraft.current) return;
    try {
      window.localStorage.setItem(draftKey(level.n), text);
    } catch {
      /* storage full or blocked */
    }
  }, [text, level.n]);

  // the running line and the failing line belong to one file of the joined program
  const parts = report?.run?.parts ?? [];
  const at = (path: string | null) => (path?.startsWith("py:") ? whereIs(parts, Number(path.slice(3))) : null);
  const act = at(active);
  // while Nano runs, the tab follows the running line
  const shownTab = running && act ? act.file : tab;
  const files = spec.files.map((f) => (f.editable ? { ...f, code: edits[f.name] ?? f.code } : f));
  const file = files.find((f) => f.name === shownTab) ?? files[0];
  const lines = file.code.split("\n");
  const failAt = report?.error ? { file: report.error.file, line: report.error.line } : at(failPath);

  const edit = (code: string) => {
    setEdits((e) => ({ ...e, [file.name]: code }));
    setReport(null);
    onEdit();
  };

  const insertTab = () => {
    const el = ta.current;
    if (!el) return;
    const pos = el.selectionStart;
    edit(file.code.slice(0, pos) + "    " + file.code.slice(pos));
    requestAnimationFrame(() => el.setSelectionRange(pos + 4, pos + 4));
  };

  const runTests = () => {
    const r = checkProject(level as Parameters<typeof checkProject>[0], text, { maps: false, lang });
    setReport(r);
    if (r.error) setTab(r.error.file);
  };
  const run = () => {
    const r = checkProject(level as Parameters<typeof checkProject>[0], text, { lang });
    setReport(r);
    if (r.error) setTab(r.error.file);
    else if (r.maps) setTab(spec.entry);
    onRun(r);
  };

  const testsIn = (name: string): TestResult[] => report?.tests.filter((t) => t.file === name) ?? [];
  const withVars = maps.map((m, i) => ({ i, vars: Object.entries(m.vars ?? {}) })).filter((m) => m.vars.length);
  const editable = !!file.editable && !running;
  const red = report?.tests.filter((t) => !t.pass).length ?? 0;

  return (
    <div className="flex flex-1 shrink-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-[#1d2a36]">{tx(lang, "โปรเจกต์ 🗂️", "Project 🗂️")}</h2>
        <span className={`rounded-xl px-2.5 py-1 text-sm font-extrabold ${report && report.lines > 0 && report.lines <= level.par ? "bg-[#fff1c7] text-[#9a6b00]" : "bg-white text-[#1d2a36]"}`}>
          {tx(lang, `โค้ดของเธอ: ${report ? report.lines : "?"} บรรทัด · ค่ามาตรฐาน ${level.par}`, `your code: ${report ? report.lines : "?"} lines · par ${level.par}`)}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={tx(lang, "ไฟล์ของโปรเจกต์", "Project files")}>
        {files.map((f) => {
          const ts = testsIn(f.name);
          const dot = ts.length ? (ts.every((t) => t.pass) ? "bg-[#43c463]" : "bg-[#e5383b]") : null;
          return (
            <button
              key={f.name}
              type="button"
              role="tab"
              aria-selected={f.name === file.name}
              onClick={() => setTab(f.name)}
              className={`flex min-h-11 items-center gap-1.5 rounded-xl px-3 font-mono text-sm font-bold shadow ${
                f.name === file.name ? "bg-[#1d2a36] text-white" : f.editable ? "bg-white text-[#1d2a36]" : "bg-[#e6ebf1] text-[#4a5a6a]"
              }`}
            >
              <span aria-hidden>{icon(f, spec.entry)}</span>
              {f.name}
              {dot && <span className={`inline-block h-2.5 w-2.5 rounded-full ${dot}`} aria-label={ts.every((t) => t.pass) ? tx(lang, "เทสต์ผ่านหมด", "tests green") : tx(lang, "เทสต์ยังไม่ผ่าน", "tests red")} />}
            </button>
          );
        })}
      </div>
      <p className="-mt-1 text-xs font-bold text-[#6b7a88]">
        {file.name === spec.entry
          ? tx(lang, "🤖 ไฟล์เริ่มต้นควบคุมนาโนบนแผนที่ แก้ไม่ได้", "🤖 The entry file drives Nano on the maps. It is locked.")
          : file.editable
            ? isTestFile(file.name)
              ? tx(lang, "🧪 เทสต์ของเธอ: เขียน def test_something(): พร้อม assert ข้างใน", "🧪 Your tests: write def test_something(): with an assert inside.")
              : tx(lang, "✏️ โมดูลของเธอ: แก้ไฟล์นี้ได้เลย", "✏️ Your module: you can change this file.")
            : isTestFile(file.name)
              ? tx(lang, "🧪 เทสต์ของทีม (แก้ไม่ได้) ต้องผ่านทุกอัน", "🧪 The team's tests (locked). Every one must be green.")
              : tx(lang, "🔒 โมดูลของเพื่อนร่วมทีม (แก้ไม่ได้) อ่านและใช้ได้ แต่ห้ามแก้", "🔒 A teammate's module (locked). Read it, use it, don't change it.")}
      </p>

      {withVars.length > 0 && (
        <details className="rounded-2xl bg-[#fff8e6] p-2.5 font-mono text-xs font-bold break-all whitespace-pre-wrap text-[#7a5200]">
          <summary className="cursor-pointer font-sans font-extrabold">{tx(lang, "ข้อมูลแผนที่ (ตัวแปรที่เตรียมไว้ให้)", "Map data (ready-made variables)")}</summary>
          {withVars.map(({ i, vars }) => (
            <div key={i} className="mt-1">
              <span className="font-sans">{tx(lang, "แผนที่", "Map")} {i + 1}:</span> {vars.map(([k, v]) => showVar(k, v)).join("   ")}
            </div>
          ))}
        </details>
      )}

      <div className="relative flex min-h-40 flex-1 overflow-hidden rounded-2xl bg-[#1d2a36]">
        <div className="select-none py-3 pl-2 pr-1 text-right font-mono text-sm leading-6 text-[#6b8aa8]" aria-hidden>
          {lines.map((_, i) => (
            <div
              key={i}
              className={
                running && act?.file === file.name && act.line === i + 1
                  ? "rounded bg-[#ffd23f] px-1 text-[#1d2a36]"
                  : !running && failAt?.file === file.name && failAt.line === i + 1
                    ? "rounded bg-[#e5383b] px-1 text-white"
                    : ""
              }
            >
              {i + 1}
            </div>
          ))}
        </div>
        {editable ? (
          <textarea
            ref={ta}
            value={file.code}
            onChange={(e) => edit(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Tab") {
                e.preventDefault();
                insertTab();
              }
            }}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            className="min-h-40 flex-1 resize-none overflow-x-auto whitespace-pre bg-transparent py-3 pr-3 font-mono text-sm leading-6 text-[#d7ecff] outline-none"
            aria-label={tx(lang, `${file.name} (โค้ดของเธอ)`, `${file.name} (your code)`)}
          />
        ) : (
          <pre className="min-h-40 flex-1 overflow-auto py-3 pr-3 font-mono text-sm leading-6 text-[#b9c9da]" aria-label={tx(lang, `${file.name} (แก้ไม่ได้)`, `${file.name} (locked)`)}>
            {lines.map((l, i) => (
              <div key={i} className={running && act?.file === file.name && act.line === i + 1 ? "rounded bg-[#ffd23f] text-[#1d2a36]" : ""}>
                {l || " "}
              </div>
            ))}
          </pre>
        )}
      </div>

      {report?.error && (
        <div className="rounded-2xl border-2 border-[#e5383b] bg-[#fff0f0] p-3 text-sm font-bold text-[#8c1d1f]" role="status">
          {report.error.message}
        </div>
      )}

      {report && !report.error && (
        <div className="rounded-2xl bg-white p-2.5 text-sm shadow" aria-label={tx(lang, "ผลการทดสอบ", "Test results")} role="status">
          <div className="mb-1 font-extrabold text-[#1d2a36]">
            {report.tests.length === 0 ? tx(lang, "ยังไม่มีเทสต์", "No tests yet.") : red ? tx(lang, `🧪 เทสต์ผ่าน ${report.tests.length - red} จาก ${report.tests.length} อัน`, `🧪 ${report.tests.length - red} of ${report.tests.length} tests green`) : tx(lang, `🧪 เทสต์ผ่านครบทั้ง ${report.tests.length} อัน!`, `🧪 All ${report.tests.length} tests green!`)}
          </div>
          <ul className="flex flex-col gap-1">
            {report.tests.map((t) => (
              <li key={t.file + t.name} className={`rounded-lg px-2 py-1 font-mono text-xs font-bold ${t.pass ? "bg-[#e9f9ee] text-[#1f7a3a]" : "bg-[#fff0f0] text-[#8c1d1f]"}`}>
                {t.pass ? "✓" : "✗"} {t.name}
                {t.own && <span className="font-sans"> {tx(lang, "(ของเธอ)", "(yours)")}</span>}
                {!t.pass && <span className="block font-sans font-semibold">{t.message}</span>}
              </li>
            ))}
            {report.missing.map((m) => (
              <li key={m} className="rounded-lg bg-[#fff0f0] px-2 py-1 font-mono text-xs font-bold text-[#8c1d1f]">
                ✗ {m} <span className="font-sans">{tx(lang, "ถูกลบไป: ใส่กลับมานะ", "was deleted: put it back")}</span>
              </li>
            ))}
          </ul>
          {report.ownProblem && <p className="mt-1 text-xs font-bold text-[#9a6b00]">{report.ownProblem}</p>}
        </div>
      )}

      {output?.some((o) => o.length) && (
        <div className="rounded-2xl bg-[#0f1720] p-2.5 font-mono text-xs text-[#9ff2b0]" aria-label={tx(lang, "ผลลัพธ์ของโปรแกรม", "Program output")}>
          <div className="mb-1 font-sans font-extrabold text-[#8fa3b8]">{tx(lang, "ผลลัพธ์", "Output")}</div>
          {output.map((o, i) => (
            <div key={i}>
              {maps.length > 1 && <span className="font-sans text-[#8fa3b8]">{tx(lang, "แผนที่", "Map")} {i + 1}: </span>}
              {o.length ? o.join(" ⏎ ") : <span className="text-[#6b8aa8]">{tx(lang, "(ไม่ได้พิมพ์อะไร)", "(nothing printed)")}</span>}
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {running ? (
          <button type="button" onClick={onStop} className="min-h-12 flex-1 rounded-2xl bg-[#e5383b] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#a52628]">
            {tx(lang, "■ หยุด", "■ Stop")}
          </button>
        ) : (
          <>
            <button type="button" onClick={runTests} className="min-h-12 rounded-2xl bg-[#3776ab] px-4 text-base font-extrabold text-white shadow-[0_4px_0_#22507a]">
              {tx(lang, "🧪 รันเทสต์", "🧪 Run tests")}
            </button>
            <button type="button" onClick={run} className="min-h-12 flex-1 rounded-2xl bg-[#43c463] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45]">
              {tx(lang, "▶ เริ่ม", "▶ Run")}
            </button>
          </>
        )}
        <button type="button" onClick={() => setFast(!fast)} className="min-h-12 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#1d2a36] shadow">
          {fast ? tx(lang, "เร็ว", "Fast") : tx(lang, "ปกติ", "Normal")}
        </button>
        <button
          type="button"
          disabled={running || !file.editable}
          onClick={() => edit(spec.files.find((f) => f.name === file.name)?.code ?? "")}
          className="min-h-12 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#6b7a88] shadow disabled:opacity-40"
        >
          {tx(lang, "รีเซ็ตไฟล์นี้", "Reset this file")}
        </button>
      </div>
    </div>
  );
}
