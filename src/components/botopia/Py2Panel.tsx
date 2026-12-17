"use client";

// World 2+: full typed Python (variables, print, lists, and / or / elif, def with inputs; on
// university levels also classes, try / except, import and decimal numbers). Helper
// buttons insert snippets with the right indentation, the running line lights up, and an output box
// shows what the program printed, like a real Python console.

import { useMemo, useRef, useState } from "react";
import type { CodeLevel, MapSpec } from "@/lib/botopia/levels";
import { type Py2Program, Py2Error, parsePy2, py2Options } from "@/lib/botopia/py2";
import { ISLANDS, gradeName } from "@/lib/botopia/world";
import { tx, useGameLang } from "@/lib/botopia/lang";

interface Props {
  level: CodeLevel;
  maps: MapSpec[];
  running: boolean;
  active: string | null;
  failPath: string | null;
  /** what the last run printed, per map (null = not run yet) */
  output: string[][] | null;
  /** the parsed program, and the text it was read from */
  onRun: (p: Py2Program, src: string) => void;
  onStop: () => void;
  onEdit: () => void;
  fast: boolean;
  setFast: (f: boolean) => void;
  /** Creator Mode: no par yet (the maker's own line count becomes the par) */
  noPar?: boolean;
  /** Family levels with a backpack rule: the most lines a winning program may have */
  backpack?: number | null;
}

/** inline snippets go where the cursor is (inside a line); the rest start a new line */
type Snip = { label: string; code: string; inline?: boolean };

function snippets(level: CodeLevel): Snip[] {
  const p = level.palette;
  const t = level.py2Tags ?? [];
  const out: Snip[] = [];
  const add = (ok: boolean, label: string, code: string, inline = false) => ok && out.push({ label, code, inline });
  add(p.includes("F"), "forward()", "forward()");
  add(p.includes("L"), "left()", "left()");
  add(p.includes("R"), "right()", "right()");
  add(p.includes("J"), "jump()", "jump()");
  add(p.includes("M"), "mine()", "mine()");
  add(p.includes("while") || p.includes("until"), "while not at_flag():", "while not at_flag():\n    ");
  add(p.includes("rep"), "for … range", "for i in range(3):\n    ");
  add(p.includes("if") && !p.includes("ifelse"), "if …:", "if on_crystal():\n    ");
  add(p.includes("ifelse"), "if / elif / else", "if path_ahead():\n    forward()\nelif path_left():\n    left()\nelse:\n    ");
  add(t.includes("var"), "x = 0", "count = 0");
  add(t.includes("var"), "x = x + 1", "count = count + 1");
  add(t.includes("print"), "print( )", "print(count)");
  add(t.includes("list"), "xs = [ ]", "items = []");
  add(t.includes("list"), ".append( )", "items.append(number())");
  add(t.includes("list"), "for x in list", "for n in items:\n    ");
  add(t.includes("logic"), "and", " and ", true);
  add(t.includes("logic"), "or", " or ", true);
  add(t.includes("logic"), '== "left"', 'sign() == "left"', true);
  add(p.includes("fn") || t.includes("param"), "def f(n):", "def walk(n):\n    ");
  add(t.includes("param") || t.includes("recursion"), "return", "return ");
  add(t.includes("string"), "for ch in text", "for ch in text:\n    ");
  add(t.includes("string"), "ord / chr", "chr(ord(ch) + 1)", true);
  add(t.includes("string"), ".upper( )", ".upper()", true);
  add(t.includes("dict"), "d = { }", "counts = {}");
  add(t.includes("dict"), "if key in d", "if key in counts:\n    counts[key] += 1\nelse:\n    counts[key] = 1");
  add(t.includes("dict"), "for k in d", "for key in counts:\n    ");
  add(t.includes("recursion"), "recursive def", "def solve(n):\n    if n == 0:\n        return 0\n    return n + solve(n - 1)");
  add(t.includes("algo"), "for i in range(len)", "for i in range(len(xs)):\n    ");
  add(t.includes("algo"), "swap", "tmp = xs[i]\nxs[i] = xs[j]\nxs[j] = tmp");
  add(t.includes("graph"), "queue (BFS)", "queue = [start]\nseen = {}\nwhile len(queue) > 0:\n    cell = queue.pop(0)\n    ");
  add(t.includes("graph"), "facing()", "facing()", true);
  add(t.includes("ml"), "nearest", "best = 0\nfor i in range(len(xs)):\n    if abs(xs[i] - x) < abs(xs[best] - x):\n        best = i");
  add(t.includes("tuple"), "a, b = b, a", "a, b = b, a");
  add(t.includes("tuple"), "for i, x in enumerate", "for i, x in enumerate(xs):\n    ");
  add(t.includes("tuple"), "for k, v in d.items()", "for key, value in counts.items():\n    ");
  add(t.includes("comp"), "[x for x in xs]", "[x * 2 for x in xs if x > 0]", true);
  add(t.includes("comp"), "{k: v for …}", "{x: x * x for x in xs}", true);
  add(t.includes("lambda"), "lambda", "lambda p: p[1]", true);
  add(t.includes("lambda"), "sorted(key=…)", "sorted(pairs, key=lambda p: p[1], reverse=True)", true);
  add(t.includes("set"), "seen = set()", "seen = set()");
  add(t.includes("set"), ".add( )", "seen.add(x)");
  add(t.includes("float"), "round(x, 2)", "round(x, 2)", true);
  add(t.includes("float"), 'f"{x:.2f}"', 'print(f"{x:.2f}")');
  add(t.includes("class"), "class", "class Robot:\n    def __init__(self, name):\n        self.name = name\n\n    def hello(self):\n        return \"Hi, I'm \" + self.name");
  add(t.includes("class"), "class Child(Parent)", "class Rover(Robot):\n    def __init__(self, name, wheels):\n        super().__init__(name)\n        self.wheels = wheels");
  add(t.includes("error"), "try / except", "try:\n    n = int(text)\nexcept ValueError:\n    n = 0");
  add(t.includes("error"), "raise", 'raise ValueError("bad value")');
  add(t.includes("module"), "import math", "import math");
  add(t.includes("module"), "deque", "from collections import deque\nqueue = deque([start])");
  add(t.includes("module"), "heapq", "import heapq\nheap = []\nheapq.heappush(heap, (0, start))");
  return out;
}

/** Nano's sensors that matter on this level's maps. */
function sensorList(level: CodeLevel, maps: MapSpec[]): string[] {
  const all = maps.map((m) => m.objects.join("")).join("");
  const out = ["at_flag()"];
  for (const c of level.conds ?? []) {
    const name = c.replace(/[A-Z]/g, (m) => "_" + m.toLowerCase()) + "()";
    if (!out.includes(name)) out.push(name);
  }
  if (/[1-9]/.test(all)) out.push("number()");
  if (/[<>]/.test(all)) out.push("sign()");
  if (all.includes("k")) out.push("on_crystal()");
  if (all.includes("R") && !out.includes("rock_ahead()")) out.push("rock_ahead()");
  if (level.py2Tags?.includes("graph")) out.push("facing()");
  return out;
}

/** Python-style text for map data (lists, dictionaries, texts, numbers). */
const showVal = (v: unknown): string =>
  Array.isArray(v)
    ? `[${v.map(showVal).join(", ")}]`
    : typeof v === "string"
      ? `"${v}"`
      : typeof v === "boolean"
        ? (v ? "True" : "False")
        : v !== null && typeof v === "object"
          ? `{${Object.entries(v).map(([k, x]) => `"${k}": ${showVal(x)}`).join(", ")}}`
          : String(v);
/** a grid of texts reads best one row per line */
export const showVar = (k: string, v: unknown): string =>
  Array.isArray(v) && v.length > 2 && v.every((r) => typeof r === "string" && r.length > 2 && r.length === (v[0] as string).length)
    ? `${k} = [\n${v.map((r) => `  "${r}",`).join("\n")}\n]`
    : `${k} = ${showVal(v)}`;

export default function Py2Panel({ level, maps, running, active, failPath, output, onRun, onStop, onEdit, fast, setFast, noPar, backpack = null }: Props) {
  const lang = useGameLang();
  const [code, setCode] = useState(level.starter ?? "");
  const [err, setErr] = useState<Py2Error | null>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const activeLine = active?.startsWith("py:") ? Number(active.slice(3)) : undefined;
  const failLine = err?.line ?? (failPath?.startsWith("py:") ? Number(failPath.slice(3)) : undefined);
  const snips = useMemo(() => snippets(level), [level]);
  const sensors = useMemo(() => sensorList(level, maps), [level, maps]);
  let lines: number | null = null;
  try {
    lines = parsePy2(code, py2Options(level)).lines;
  } catch {
    lines = null;
  }
  const parOk = lines !== null && lines > 0 && lines <= level.par;
  const withVars = maps.map((m, i) => ({ i, vars: Object.entries(m.vars ?? {}) })).filter((m) => m.vars.length);
  const wantsPrint = maps.some((m) => m.out?.length);

  const insert = (snippet: string, inline = false) => {
    const el = ta.current;
    const pos = el ? el.selectionStart : code.length;
    const lineStart = code.lastIndexOf("\n", pos - 1) + 1;
    const indent = /^ */.exec(code.slice(lineStart))?.[0] ?? "";
    const atLineStart = code.slice(lineStart, pos).trim() === "";
    let next: string;
    let caret: number;
    if (inline && !atLineStart) {
      next = code.slice(0, pos) + snippet + code.slice(pos);
      caret = pos + snippet.length;
    } else {
      const text = snippet.replace(/\n/g, "\n" + indent);
      const before = atLineStart ? code.slice(0, pos) : code.slice(0, pos) + "\n" + indent;
      const open = snippet.endsWith(" ");
      next = before + text + (open ? "" : "\n" + indent) + code.slice(pos);
      caret = before.length + text.length + (open ? 0 : 1 + indent.length);
    }
    setCode(next);
    setErr(null);
    onEdit();
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(caret, caret);
    });
  };

  const run = () => {
    try {
      const p = parsePy2(code, py2Options(level));
      setErr(null);
      onRun(p, code);
    } catch (e) {
      if (e instanceof Py2Error) setErr(e);
      else throw e;
    }
  };

  const codeLines = code.split("\n");

  return (
    <div className="flex flex-1 shrink-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-[#1d2a36]">Python 🐍 {ISLANDS[level.island - 1] ? (lang === "th" ? `ชั้น ${ISLANDS[level.island - 1].gradeId.slice(1)}` : gradeName(ISLANDS[level.island - 1].gradeId)) : tx(lang, "ฝึกซ้อม", "Practice")}</h2>
        <span className="flex flex-wrap justify-end gap-1.5">
          <span className={`rounded-xl px-2.5 py-1 text-sm font-extrabold ${parOk && !noPar ? "bg-[#fff1c7] text-[#9a6b00]" : "bg-white text-[#1d2a36]"}`}>
            {noPar ? `${lines ?? "?"} ${tx(lang, "บรรทัด", "lines")}` : <>{lines ?? "?"} {tx(lang, "บรรทัด", "lines")} · {tx(lang, "เป้าหมาย", "par")} {level.par} {parOk && "★"}</>}
          </span>
          {backpack !== null && (
            <span className={`rounded-xl px-2.5 py-1 text-sm font-extrabold ${(lines ?? 0) > backpack ? "bg-[#fff0f0] text-[#b04345]" : "bg-[#e6fafa] text-[#007a7a]"}`}>
              🎒 {lines ?? "?"}/{backpack}
            </span>
          )}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {snips.map((s) => (
          <button
            key={s.label}
            type="button"
            disabled={running}
            onClick={() => insert(s.code, s.inline)}
            className="min-h-11 rounded-xl bg-[#3776ab] px-2.5 py-1 font-mono text-sm font-bold text-white shadow-[0_3px_0_#22507a] active:translate-y-0.5 disabled:opacity-50"
          >
            {s.label}
          </button>
        ))}
        <span className="w-full text-xs font-bold text-[#6b7a88]">{tx(lang, "เซนเซอร์", "Sensors")}: {sensors.join("  ")}</span>
      </div>

      {withVars.length > 0 && (
        <div
          className="max-h-48 overflow-auto rounded-2xl bg-[#fff8e6] p-2.5 font-mono text-xs font-bold break-all whitespace-pre-wrap text-[#7a5200]"
          aria-label={tx(lang, "ข้อมูลที่แต่ละแผนที่ส่งให้โปรแกรมของเธอ", "Data each map gives your program")}
        >
          <div className="mb-1 font-sans font-extrabold">{tx(lang, "ข้อมูลแผนที่ (ตัวแปรที่เตรียมไว้ให้):", "Map data (ready-made variables):")}</div>
          {withVars.map(({ i, vars }) => (
            <div key={i} className="mb-1">
              <span className="font-sans">{tx(lang, "แผนที่", "Map")} {i + 1}:</span> {vars.map(([k, v]) => showVar(k, v)).join("   ")}
            </div>
          ))}
        </div>
      )}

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
              <div key={i} className={failLine === i + 1 ? "rounded bg-[#e5383b] px-1 text-white" : ""}>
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
                insert("    ", true);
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

      {(wantsPrint || output?.some((o) => o.length)) && (
        <div className="rounded-2xl bg-[#0f1720] p-2.5 font-mono text-xs text-[#9ff2b0]" aria-label={tx(lang, "ผลลัพธ์ของโปรแกรม", "Program output")}>
          <div className="mb-1 font-sans font-extrabold text-[#8fa3b8]">{tx(lang, "ผลลัพธ์", "Output")}</div>
          {!output && <div className="text-[#6b8aa8]">{tx(lang, "กดเริ่มเพื่อดูว่าโปรแกรมพิมพ์อะไร", "Run your program to see what it prints.")}</div>}
          {output?.map((o, i) => (
            <div key={i}>
              {maps.length > 1 && <span className="font-sans text-[#8fa3b8]">{tx(lang, "แผนที่", "Map")} {i + 1}: </span>}
              {o.length ? o.join(" ⏎ ") : <span className="text-[#6b8aa8]">{tx(lang, "(ยังไม่ได้พิมพ์อะไร)", "(nothing printed)")}</span>}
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
