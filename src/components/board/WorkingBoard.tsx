"use client";

// The working board: scratch paper for a question. Finger, stylus (pressure when the pen reports it) or
// mouse; pen colours, eraser, undo/redo, clear, plain / squared / lined paper, and a full-screen mode for
// phones. Only the canvas blocks page scrolling (touch-action: none), so the page still scrolls around it.

import { useCallback, useEffect, useRef, useState } from "react";
import { BOARD_H, BOARD_W, type BoardState, type Paper, type Stroke, loadBoard, saveBoard } from "@/lib/board/store";
import { drawAll, drawStroke } from "@/lib/board/render";

const COLORS = ["#1f2a44", "#2563eb", "#dc2626", "#16a34a"] as const;
const PEN = 4;
const ERASER = 30;

const L = {
  en: {
    board: "Working board",
    pen: "Pen",
    colour: ["Black pen", "Blue pen", "Red pen", "Green pen"],
    eraser: "Eraser",
    undo: "Undo",
    redo: "Redo",
    clear: "Clear",
    clearAsk: "Clear the whole board?",
    clearYes: "Yes, clear it",
    clearNo: "Keep it",
    paper: { plain: "Plain paper", grid: "Squared paper", lines: "Lined paper" },
    big: "Bigger board",
    done: "Done",
    canvas: "Working board: draw your working here with your finger, pen or mouse",
    typed: "Or type your working (optional)",
    typedPh: "e.g. 8 × 8 = 64, then 64 − 10 = …",
  },
  th: {
    board: "กระดานทดเลข",
    pen: "ปากกา",
    colour: ["ปากกาสีดำ", "ปากกาสีน้ำเงิน", "ปากกาสีแดง", "ปากกาสีเขียว"],
    eraser: "ยางลบ",
    undo: "ย้อนกลับ",
    redo: "ทำซ้ำ",
    clear: "ล้าง",
    clearAsk: "ล้างกระดานทั้งหมดเลยไหม?",
    clearYes: "ล้างเลย",
    clearNo: "ไม่ล้าง",
    paper: { plain: "กระดาษเปล่า", grid: "กระดาษตาราง", lines: "กระดาษมีเส้น" },
    big: "ขยายกระดาน",
    done: "เสร็จแล้ว",
    canvas: "กระดานทดเลข: เขียนวิธีคิดตรงนี้ด้วยนิ้ว ปากกา หรือเมาส์",
    typed: "หรือพิมพ์วิธีคิด (ไม่บังคับ)",
    typedPh: "เช่น 8 × 8 = 64 แล้ว 64 − 10 = …",
  },
};

const PAPERS: Paper[] = ["grid", "lines", "plain"];
const PAPER_ICON: Record<Paper, string> = { plain: "⬜", grid: "▦", lines: "☰" };

function paperStyle(paper: Paper, w: number): React.CSSProperties {
  const s = w / 25;
  if (paper === "grid")
    return {
      backgroundImage: "linear-gradient(#dfe5f0 1px, transparent 1px), linear-gradient(90deg, #dfe5f0 1px, transparent 1px)",
      backgroundSize: `${s}px ${s}px`,
    };
  if (paper === "lines") return { backgroundImage: "linear-gradient(transparent calc(100% - 1px), #c9d3e6 1px)", backgroundSize: `100% ${s * 1.6}px` };
  return {};
}

export default function WorkingBoard({
  boardKey,
  ui,
  typedBox = false,
  title,
  onChange,
}: {
  /** One board per question: also used as the React key by the parent. */
  boardKey: string;
  ui: "en" | "th";
  /** Show the optional typed-working box (older grades). */
  typedBox?: boolean;
  /** Shown at the top of the full-screen board (the question). */
  title?: React.ReactNode;
  onChange?: (s: BoardState) => void;
}) {
  const t = L[ui];
  const [board, setBoard] = useState<BoardState>(() => loadBoard(boardKey));
  const [tool, setTool] = useState<"pen" | "erase">("pen");
  const [color, setColor] = useState<string>(COLORS[0]);
  const [confirmClear, setConfirmClear] = useState(false);
  const [big, setBig] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cur = useRef<Stroke | null>(null);
  const pointer = useRef<number | null>(null);
  const penAt = useRef(0);
  // the newest board, for changes that arrive before React re-renders (two quick strokes)
  const latest = useRef(board);

  const update = useCallback(
    (next: BoardState) => {
      latest.current = next;
      setBoard(next);
      saveBoard(boardKey, next);
      onChange?.(next);
    },
    [boardKey, onChange],
  );

  // Fit the page (5:4) into the space we have; full screen uses the whole window.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const availW = el.clientWidth;
      const availH = big ? el.clientHeight : Math.max(260, window.innerHeight * 0.62);
      let w = availW;
      let h = (w * BOARD_H) / BOARD_W;
      if (h > availH) {
        h = availH;
        w = (h * BOARD_W) / BOARD_H;
      }
      setSize({ w: Math.floor(w), h: Math.floor(h) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [big]);

  const context = useCallback(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return null;
    const k = c.width / BOARD_W;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    return ctx;
  }, []);

  // Redraw everything when the size or the strokes change.
  useEffect(() => {
    const c = canvas.current;
    if (!c || !size.w) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    c.width = Math.round(size.w * dpr);
    c.height = Math.round(size.h * dpr);
    const ctx = context();
    if (!ctx) return;
    ctx.clearRect(0, 0, BOARD_W, BOARD_H);
    drawAll(ctx, board.strokes);
  }, [size, board.strokes, context, big]);

  // Full screen: the page behind must not scroll.
  useEffect(() => {
    if (!big) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => e.key === "Escape" && setBig(false);
    window.addEventListener("keydown", k);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", k);
    };
  }, [big]);

  const point = (e: { clientX: number; clientY: number; pressure: number; pointerType: string }) => {
    const r = canvas.current!.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) / r.width) * BOARD_W);
    const y = Math.round(((e.clientY - r.top) / r.height) * BOARD_H);
    let w = tool === "erase" ? ERASER : PEN;
    if (tool === "pen" && e.pointerType === "pen" && e.pressure > 0) w = PEN * (0.35 + 1.3 * e.pressure);
    return [x, y, Math.round(w * 10)];
  };

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "pen") penAt.current = Date.now();
    // palm rejection: while a stylus is in use, ignore touches
    if (e.pointerType === "touch" && Date.now() - penAt.current < 3000) return;
    if (pointer.current !== null || e.button > 0) return;
    e.preventDefault();
    pointer.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* not an active pointer (synthetic events): drawing still works without capture */
    }
    cur.current = { c: tool === "erase" ? "erase" : color, p: point(e) };
    setConfirmClear(false);
    const ctx = context();
    if (ctx) drawStroke(ctx, cur.current);
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerId !== pointer.current || !cur.current) return;
    if (e.pointerType === "pen") penAt.current = Date.now();
    const s = cur.current;
    const before = s.p.length / 3;
    const evs = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const ev of evs.length ? evs : [e.nativeEvent]) {
      const p = point(ev);
      const n = s.p.length;
      // skip points closer than ~1.5 units to the last one
      if (Math.abs(p[0] - s.p[n - 3]) + Math.abs(p[1] - s.p[n - 2]) < 2) continue;
      s.p.push(...p);
    }
    const ctx = context();
    if (ctx && s.p.length / 3 > before) drawStroke(ctx, s, before);
  };

  const up = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerId !== pointer.current) return;
    pointer.current = null;
    const s = cur.current;
    cur.current = null;
    if (!s || s.p.length > 60_000) return;
    const b = latest.current;
    update({ ...b, strokes: [...b.strokes, s], redo: [] });
  };

  const undo = () => {
    if (!board.strokes.length) return;
    update({ ...board, strokes: board.strokes.slice(0, -1), redo: [...board.redo, board.strokes[board.strokes.length - 1]] });
  };
  const redo = () => {
    if (!board.redo.length) return;
    update({ ...board, strokes: [...board.strokes, board.redo[board.redo.length - 1]], redo: board.redo.slice(0, -1) });
  };

  const btn = "flex h-12 min-w-12 items-center justify-center gap-1 rounded-2xl px-2 text-lg font-bold text-navy disabled:opacity-30";

  const tools = (
    <div className="flex flex-wrap items-center gap-1.5" role="toolbar" aria-label={t.board}>
      {COLORS.map((c, i) => (
        <button
          key={c}
          type="button"
          onClick={() => {
            setColor(c);
            setTool("pen");
          }}
          aria-label={t.colour[i]}
          aria-pressed={tool === "pen" && color === c}
          className={`${btn} ${tool === "pen" && color === c ? "bg-[#eef0f6] ring-2 ring-purple" : "bg-white"}`}
        >
          <span className="block h-7 w-7 rounded-full border-2 border-white shadow" style={{ background: c }} />
        </button>
      ))}
      <button type="button" onClick={() => setTool("erase")} aria-label={t.eraser} aria-pressed={tool === "erase"} className={`${btn} ${tool === "erase" ? "bg-[#eef0f6] ring-2 ring-purple" : "bg-white"}`}>
        🧽
      </button>
      <span className="mx-1 h-8 w-px bg-[#dfe3ec]" aria-hidden />
      <button type="button" onClick={undo} disabled={!board.strokes.length} aria-label={t.undo} title={t.undo} className={`${btn} bg-white`}>
        ↶
      </button>
      <button type="button" onClick={redo} disabled={!board.redo.length} aria-label={t.redo} title={t.redo} className={`${btn} bg-white`}>
        ↷
      </button>
      <button
        type="button"
        onClick={() => setConfirmClear(true)}
        disabled={!board.strokes.length}
        aria-label={t.clear}
        className={`${btn} bg-white text-base`}
      >
        🗑️ <span className="text-sm">{t.clear}</span>
      </button>
      <span className="mx-1 h-8 w-px bg-[#dfe3ec]" aria-hidden />
      {PAPERS.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => update({ ...board, paper: p })}
          aria-label={t.paper[p]}
          title={t.paper[p]}
          aria-pressed={board.paper === p}
          className={`${btn} ${board.paper === p ? "bg-[#eef0f6] ring-2 ring-purple" : "bg-white"}`}
        >
          {PAPER_ICON[p]}
        </button>
      ))}
      <button type="button" onClick={() => setBig(!big)} aria-label={big ? t.done : t.big} className={`${btn} ml-auto bg-white px-3 text-base`}>
        {big ? `✓ ${t.done}` : `⛶ ${t.big}`}
      </button>
    </div>
  );

  const sheet = (
    <div ref={wrap} className={big ? "relative flex min-h-0 flex-1 items-start justify-center" : "relative flex w-full justify-center"}>
      <canvas
        ref={canvas}
        aria-label={t.canvas}
        role="img"
        data-board={boardKey}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onContextMenu={(e) => e.preventDefault()}
        className="block rounded-2xl border-2 border-[#dfe3ec] bg-white"
        style={{
          width: size.w || "100%",
          height: size.h || 260,
          touchAction: "none",
          userSelect: "none",
          WebkitUserSelect: "none",
          WebkitTouchCallout: "none",
          cursor: tool === "erase" ? "cell" : "crosshair",
          ...paperStyle(board.paper, size.w),
        }}
      />
      {confirmClear && (
        <div className="absolute inset-x-0 top-3 mx-auto flex w-fit flex-wrap items-center gap-2 rounded-2xl bg-white p-3 shadow-xl ring-1 ring-[#dfe3ec]" role="alertdialog" aria-label={t.clearAsk}>
          <span className="font-bold text-navy">{t.clearAsk}</span>
          <button type="button" onClick={() => setConfirmClear(false)} className="min-h-11 rounded-xl bg-soft px-4 font-bold text-navy">
            {t.clearNo}
          </button>
          <button
            type="button"
            onClick={() => {
              update({ ...board, strokes: [], redo: [] });
              setConfirmClear(false);
            }}
            className="min-h-11 rounded-xl bg-[#dc2626] px-4 font-bold text-white"
          >
            {t.clearYes}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="mt-3">
      {big ? (
        <div className="fixed inset-0 z-[60] flex flex-col gap-2 bg-[#f6f7fb] p-3" role="dialog" aria-modal="true" aria-label={t.board}>
          {title && <div className="max-h-[22vh] overflow-y-auto rounded-2xl bg-white px-4 py-2 text-navy">{title}</div>}
          {tools}
          {sheet}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {tools}
          {sheet}
        </div>
      )}
      {typedBox && (
        <label className="mt-3 block">
          <span className="text-sm font-bold text-muted">{t.typed}</span>
          <textarea
            value={board.typed}
            onChange={(e) => update({ ...board, typed: e.target.value.slice(0, 1500) })}
            rows={3}
            maxLength={1500}
            placeholder={t.typedPh}
            className="mt-1 w-full rounded-2xl border-2 border-[#e2e5ee] bg-white px-4 py-3 text-base text-navy outline-none focus:border-purple"
          />
        </label>
      )}
    </div>
  );
}
