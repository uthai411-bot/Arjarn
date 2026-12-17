"use client";

// Typed Python for Smart City. Helper buttons insert lines with the right indentation, so a
// child on a tablet never has to type everything. While Nano runs, the current line lights up.
// On levels with functions, saved My Blocks can be added as ready-made defs at the top.

import { useMemo, useRef, useState } from "react";
import type { CodeLevel } from "@/lib/botopia/levels";
import { type Program, PyError, countBlocks, parsePython, pathLines } from "@/lib/botopia/program";
import { type MyBlock, fitsLevel, loadMyBlock } from "@/lib/botopia/myblocks";
import { tx, useGameLang } from "@/lib/botopia/lang";

interface Props {
  level: CodeLevel;
  running: boolean;
  active: string | null;
  failPath: string | null;
  onRun: (p: Program) => void;
  onStop: () => void;
  onEdit: () => void;
  fast: boolean;
  setFast: (f: boolean) => void;
  myBlocks?: MyBlock[];
}

const SNIPPETS: Array<{ need: string; label: string; code: string }> = [
  { need: "F", label: "forward()", code: "forward()" },
  { need: "L", label: "left()", code: "left()" },
  { need: "R", label: "right()", code: "right()" },
  { need: "J", label: "jump()", code: "jump()" },
  { need: "M", label: "mine()", code: "mine()" },
  { need: "rep", label: "for … range", code: "for i in range(3):\n    " },
  { need: "until", label: "while not at_flag()", code: "while not at_flag():\n    " },
  { need: "while", label: "while not at_flag()", code: "while not at_flag():\n    " },
  { need: "if", label: "if …:", code: "if path_ahead():\n    " },
  { need: "ifelse", label: "if … else", code: "if path_ahead():\n    forward()\nelse:\n    " },
  { need: "fn", label: "def …", code: "def deliver():\n    " },
  { need: "count", label: "counter += 1", code: "counter += 1" },
];

export default function PyPanel({ level, running, active, failPath, onRun, onStop, onEdit, fast, setFast, myBlocks = [] }: Props) {
  const lang = useGameLang();
  const [code, setCode] = useState(level.starter ?? "");
  const [err, setErr] = useState<PyError | null>(null);
  const [ran, setRan] = useState<Program | null>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const lines = useMemo(() => (ran ? pathLines(ran) : new Map<string, number>()), [ran]);
  const activeLine = active ? lines.get(active) : undefined;
  const failLine = failPath ? lines.get(failPath) : undefined;
  let blocks: number | null = null;
  try {
    blocks = countBlocks(parsePython(code));
  } catch {
    blocks = null;
  }
  const parOk = blocks !== null && blocks > 0 && blocks <= level.par;
  const snippets = SNIPPETS.filter((s, i, all) => level.palette.includes(s.need as never) && all.findIndex((x) => x.code === s.code) === i);

  const insert = (snippet: string) => {
    const el = ta.current;
    const pos = el ? el.selectionStart : code.length;
    const lineStart = code.lastIndexOf("\n", pos - 1) + 1;
    const indent = /^ */.exec(code.slice(lineStart))?.[0] ?? "";
    const atLineStart = code.slice(lineStart, pos).trim() === "";
    const text = snippet.replace(/\n/g, "\n" + indent);
    const before = atLineStart ? code.slice(0, pos) : code.slice(0, pos) + "\n" + indent;
    const next = before + text + (snippet.endsWith(" ") ? "" : "\n" + indent) + code.slice(pos);
    setCode(next);
    setErr(null);
    onEdit();
    const caret = before.length + text.length + (snippet.endsWith(" ") ? 0 : 1 + indent.length);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(caret, caret);
    });
  };

  // saved blocks this level can use (they still count as commands toward par)
  const usable = level.palette.includes("fn")
    ? myBlocks.filter((b) => {
        const p = loadMyBlock(b);
        return !!p && fitsLevel(p, level.palette, level.conds ?? []);
      })
    : [];
  /** put a saved block's defs at the top, skipping any function the code already defines */
  const addSaved = (b: MyBlock) => {
    const has = (def: string) => new RegExp(`^def\\s+${/^def\s+(\w+)/.exec(def)?.[1]}\\s*\\(`, "m").test(code);
    const missing = b.code.split("\n\n").filter((d) => !has(d));
    if (!missing.length) return;
    setCode(missing.join("\n\n") + "\n\n" + code);
    setErr(null);
    onEdit();
  };

  const run = () => {
    try {
      const p = parsePython(code);
      setErr(null);
      setRan(p);
      onRun(p);
    } catch (e) {
      if (e instanceof PyError) setErr(e);
      else throw e;
    }
  };

  const codeLines = code.split("\n");

  return (
    <div className="flex flex-1 shrink-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-[#1d2a36]">{tx(lang, "Python สำหรับนาโน", "Python for Nano")}</h2>
        <span className={`rounded-xl px-2.5 py-1 text-sm font-extrabold ${parOk ? "bg-[#fff1c7] text-[#9a6b00]" : "bg-white text-[#1d2a36]"}`}>
          {blocks ?? "?"} {tx(lang, "คำสั่ง", "commands")} · {tx(lang, "เป้าหมาย", "par")} {level.par} {parOk && "★"}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {snippets.map((s) => (
          <button
            key={s.label}
            type="button"
            disabled={running}
            onClick={() => insert(s.code)}
            className="min-h-10 rounded-xl bg-[#3776ab] px-2.5 py-1 font-mono text-sm font-bold text-white shadow-[0_3px_0_#22507a] active:translate-y-0.5 disabled:opacity-50"
          >
            {s.label}
          </button>
        ))}
        {usable.map((b) => (
          <button
            key={b.id}
            type="button"
            disabled={running}
            onClick={() => addSaved(b)}
            className="min-h-11 rounded-xl px-2.5 py-1 font-mono text-sm font-bold text-white shadow-[0_3px_0_rgba(0,0,0,.25)] active:translate-y-0.5 disabled:opacity-50"
            style={{ background: b.color }}
            aria-label={tx(lang, `เพิ่มบล็อกของฉัน ${b.name} ไว้ด้านบน`, `Add my block ${b.name} at the top`)}
          >
            {b.icon} def {b.name}({b.params.join(", ")})
          </button>
        ))}
        {(level.conds ?? []).length > 0 && (
          <span className="w-full text-xs font-bold text-[#6b7a88]">
            {tx(lang, "เซนเซอร์", "Sensors")}: {(level.conds ?? []).map((c) => c.replace(/[A-Z]/g, (m) => "_" + m.toLowerCase()) + "()").join("  ")}
          </span>
        )}
      </div>

      {running ? (
        <pre className="min-h-32 flex-1 overflow-auto rounded-2xl bg-[#1d2a36] p-3 font-mono text-sm leading-relaxed text-[#d7ecff]" aria-label={tx(lang, "โปรแกรมที่กำลังทำงาน", "Running program")}>
          {codeLines.map((l, i) => (
            <div key={i} className={activeLine === i + 1 ? "rounded bg-[#ffd23f] text-[#1d2a36]" : ""}>
              <span className="mr-3 inline-block w-5 text-right text-[#6b8aa8]">{i + 1}</span>
              {l || " "}
            </div>
          ))}
        </pre>
      ) : (
        <div className="relative flex min-h-32 flex-1 overflow-hidden rounded-2xl bg-[#1d2a36]">
          <div className="select-none py-3 pl-2 pr-1 text-right font-mono text-sm leading-6 text-[#6b8aa8]" aria-hidden>
            {codeLines.map((_, i) => (
              <div key={i} className={err?.line === i + 1 || failLine === i + 1 ? "rounded bg-[#e5383b] px-1 text-white" : ""}>
                {i + 1}
              </div>
            ))}
          </div>
          <textarea
            ref={ta}
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setErr(null);
              onEdit();
            }}
            onKeyDown={(e) => {
              if (e.key === "Tab") {
                e.preventDefault();
                insert("    ");
              }
            }}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            className="min-h-32 flex-1 resize-none bg-transparent py-3 pr-3 font-mono text-sm leading-6 text-[#d7ecff] outline-none"
            aria-label={tx(lang, "โค้ด Python", "Python code")}
            placeholder={tx(lang, "# พิมพ์ Python ตรงนี้ หรือแตะปุ่มสีฟ้า", "# Type Python here, or tap the blue buttons")}
          />
        </div>
      )}

      {err && (
        <div className="rounded-2xl border-2 border-[#e5383b] bg-[#fff0f0] p-3 text-sm font-bold text-[#8c1d1f]" role="status">
          {err.message}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {running ? (
          <button type="button" onClick={onStop} className="min-h-12 flex-1 rounded-2xl bg-[#e5383b] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#a52628]">
            {tx(lang, "■ หยุด", "■ Stop")}
          </button>
        ) : (
          <button type="button" onClick={run} className="min-h-12 flex-1 rounded-2xl bg-[#43c463] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45]">
            {tx(lang, "▶ เริ่ม", "▶ Run")}
          </button>
        )}
        <button type="button" onClick={() => setFast(!fast)} className="min-h-12 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#1d2a36] shadow">
          {fast ? tx(lang, "เร็ว", "Fast") : tx(lang, "ปกติ", "Normal")}
        </button>
        <button
          type="button"
          disabled={running}
          onClick={() => {
            setCode(level.starter ?? "");
            setErr(null);
            onEdit();
          }}
          className="min-h-12 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#6b7a88] shadow disabled:opacity-40"
        >
          {level.starter ? tx(lang, "รีเซ็ตโค้ด", "Reset code") : tx(lang, "ล้าง", "Clear")}
        </button>
      </div>
    </div>
  );
}
