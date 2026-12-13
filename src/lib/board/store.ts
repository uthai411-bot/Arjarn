// Working board (scratch paper) state, one board per question. Kept in memory while the tab is open and
// copied to sessionStorage so a reload brings the working back (this tab only; never synced, never sent
// anywhere unless the child presses "Ask the teacher to check my working"). docs/working-board.md

import { storageKey } from "@/lib/mode";

/** The board is a virtual page of W × H units; the canvas scales it to the screen. */
export const BOARD_W = 1000;
export const BOARD_H = 800;

export type Paper = "plain" | "grid" | "lines";

export interface Stroke {
  /** colour, or "erase" */
  c: string;
  /** flat x, y, width*10 triplets in board units */
  p: number[];
}

export interface BoardState {
  strokes: Stroke[];
  redo: Stroke[];
  paper: Paper;
  typed: string;
}

export const emptyBoard = (): BoardState => ({ strokes: [], redo: [], paper: "grid", typed: "" });

const mem = new Map<string, BoardState>();
const SS = "ajarn.board.v1";
const KEEP = 30;
const MAX_SAVED = 250_000;

const ssKey = (key: string) => `${storageKey(SS)}:${key}`;

export function loadBoard(key: string): BoardState {
  const hit = mem.get(key);
  if (hit) return hit;
  let s = emptyBoard();
  try {
    const raw = typeof window !== "undefined" ? window.sessionStorage.getItem(ssKey(key)) : null;
    if (raw) {
      const j = JSON.parse(raw) as Partial<BoardState>;
      s = {
        strokes: Array.isArray(j.strokes) ? j.strokes.filter((x) => x && typeof x.c === "string" && Array.isArray(x.p)) : [],
        redo: [],
        paper: j.paper === "plain" || j.paper === "lines" ? j.paper : "grid",
        typed: typeof j.typed === "string" ? j.typed.slice(0, 1500) : "",
      };
    }
  } catch {
    /* unreadable: start clean */
  }
  mem.set(key, s);
  return s;
}

const timers = new Map<string, number>();

export function saveBoard(key: string, s: BoardState) {
  mem.set(key, s);
  if (typeof window === "undefined") return;
  window.clearTimeout(timers.get(key));
  timers.set(
    key,
    window.setTimeout(() => {
      try {
        const ss = window.sessionStorage;
        const idxKey = `${storageKey(SS)}.index`;
        const idx = (JSON.parse(ss.getItem(idxKey) ?? "[]") as string[]).filter((k) => k !== key);
        const json = JSON.stringify({ strokes: s.strokes, paper: s.paper, typed: s.typed });
        if (json.length > MAX_SAVED || (!s.strokes.length && !s.typed)) ss.removeItem(ssKey(key));
        else {
          ss.setItem(ssKey(key), json);
          idx.push(key);
        }
        while (idx.length > KEEP) ss.removeItem(ssKey(idx.shift()!));
        ss.setItem(idxKey, JSON.stringify(idx));
      } catch {
        /* storage full or blocked: the board still lives in memory */
      }
    }, 400),
  );
}

export const hasWork = (s: BoardState) => s.strokes.some((x) => x.c !== "erase") || s.typed.trim().length > 0;

// ------------------------------------------------------------------ the teacher-check conversation per question

export interface CheckTurn {
  role: "user" | "assistant";
  content: string;
  /** thumbnail id (thumbs.ts) of the board sent with this turn */
  board?: string;
  /** the thumbnail itself, for the child's own view of the check */
  img?: string;
}

export interface CheckLog {
  sid: string | null;
  turns: CheckTurn[];
  attempts: number;
}

const logs = new Map<string, CheckLog>();
export const checkLog = (key: string): CheckLog => logs.get(key) ?? { sid: null, turns: [], attempts: 0 };
export const setCheckLog = (key: string, l: CheckLog) => void logs.set(key, l);

/** Whether the child last had the board open (kept for the tab, so it stays open from question to question). */
let open = false;
export const boardOpen = () => open;
export const setBoardOpen = (v: boolean) => {
  open = v;
  try {
    window.sessionStorage.setItem(`${storageKey(SS)}.open`, v ? "1" : "0");
  } catch {
    /* ignore */
  }
};
export const boardOpenSaved = () => {
  try {
    return open || window.sessionStorage.getItem(`${storageKey(SS)}.open`) === "1";
  } catch {
    return open;
  }
};
