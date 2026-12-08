"use client";

// Plain-text code editor shared by the code levels (CodeLevel) and the typed robot levels
// (TextRobotLevel): line numbers, Tab = 4 spaces, Shift+Tab removes 4, and (with
// autoIndent) Enter keeps the indentation and adds 4 more after a line ending in ":".
// An optional key bar gives tablets the keys an on-screen keyboard lacks.

import { KeyboardEvent, useRef } from "react";

const INDENT = "    ";

export type EditorKey = { label: string; aria: string } & (
  | { kind: "text"; text: string }
  | { kind: "indent" | "dedent" | "newline" }
);

export function CodeEditor({
  value,
  onChange,
  ariaLabel,
  autoIndent,
  errorLine,
  activeLine = null,
  readOnly = false,
  large = false,
  keys,
}: {
  value: string;
  onChange: (v: string) => void;
  ariaLabel: string;
  autoIndent: boolean;
  /** Line number to mark red (1-based). */
  errorLine: number | null;
  /** Line number to light up while the program runs (1-based). */
  activeLine?: number | null;
  readOnly?: boolean;
  /** Bigger text (16px stops phones and tablets zooming in on focus). */
  large?: boolean;
  keys?: EditorKey[];
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const lineCount = Math.max(value.split("\n").length, 8);
  const lineH = large ? 28 : 24;
  const text = large ? "text-base leading-7" : "text-[13px] leading-6";

  const apply = (el: HTMLTextAreaElement, next: string, cursor: number) => {
    onChange(next);
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = cursor;
    });
  };
  const insert = (el: HTMLTextAreaElement, t: string) => {
    const { selectionStart: s, selectionEnd: e } = el;
    apply(el, value.slice(0, s) + t + value.slice(e), s + t.length);
  };
  const newline = (el: HTMLTextAreaElement) => {
    const before = value.slice(0, el.selectionStart);
    const line = before.slice(before.lastIndexOf("\n") + 1);
    let indent = line.match(/^\s*/)?.[0] ?? "";
    if (line.trimEnd().endsWith(":")) indent += INDENT;
    insert(el, "\n" + indent);
  };
  const dedent = (el: HTMLTextAreaElement) => {
    const s = el.selectionStart;
    const lineStart = value.lastIndexOf("\n", s - 1) + 1;
    const n = /^ {1,4}/.exec(value.slice(lineStart))?.[0].length ?? 0;
    if (n) apply(el, value.slice(0, lineStart) + value.slice(lineStart + n), Math.max(lineStart, s - n));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (readOnly) return;
    const el = e.currentTarget;
    if (e.key === "Tab") {
      e.preventDefault();
      if (e.shiftKey) dedent(el);
      else insert(el, INDENT);
    } else if (e.key === "Enter" && autoIndent) {
      e.preventDefault();
      newline(el);
    }
  };

  const press = (k: EditorKey) => {
    const el = ref.current;
    if (!el || readOnly) return;
    if (k.kind === "text") insert(el, k.text);
    else if (k.kind === "indent") insert(el, INDENT);
    else if (k.kind === "dedent") dedent(el);
    else newline(el);
    el.focus();
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex overflow-hidden rounded-2xl bg-[#1E2761] shadow-inner">
        <div
          ref={gutter}
          aria-hidden
          className={`select-none overflow-hidden bg-[#161D4A] py-3 pl-3 pr-2 text-right font-mono ${text} text-[#7C86C2]`}
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div
              key={i}
              className={
                errorLine === i + 1
                  ? "rounded bg-[#E11D48] px-1 text-white"
                  : activeLine === i + 1
                    ? "rounded bg-[#FFD166] px-1 text-[#1E2761]"
                    : ""
              }
            >
              {i + 1}
            </div>
          ))}
        </div>
        <div className="relative min-w-0 flex-1 overflow-hidden">
          {activeLine !== null && (
            <div ref={glow} aria-hidden className="pointer-events-none absolute inset-x-0 top-0">
              <div
                className="absolute inset-x-0 bg-[#FFD166]/20 motion-safe:transition-[top] motion-safe:duration-150"
                style={{ top: 12 + (activeLine - 1) * lineH, height: lineH }}
              />
            </div>
          )}
          <textarea
            ref={ref}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            onScroll={(e) => {
              const top = e.currentTarget.scrollTop;
              if (gutter.current) gutter.current.scrollTop = top;
              if (glow.current) glow.current.style.transform = `translateY(${-top}px)`;
            }}
            readOnly={readOnly}
            aria-label={ariaLabel}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            wrap="off"
            rows={lineCount}
            className={`relative min-h-[220px] w-full resize-y bg-transparent px-3 py-3 font-mono ${text} text-[#E8ECFF] caret-[#FFD166] outline-none`}
          />
        </div>
      </div>
      {keys && keys.length > 0 && (
        <div className="flex flex-wrap gap-1.5" role="toolbar" aria-label="Code keys">
          {keys.map((k) => (
            <button
              key={k.label}
              type="button"
              aria-label={k.aria}
              disabled={readOnly}
              // Keep the cursor in the editor when a key is tapped.
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => press(k)}
              className="min-h-11 min-w-11 rounded-xl bg-white px-3 font-mono text-sm font-bold text-navy shadow-sm active:scale-95 disabled:opacity-40"
            >
              {k.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
