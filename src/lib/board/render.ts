// Drawing the board's strokes, and turning the board into a small picture for the teacher check.

import { BOARD_H, BOARD_W, type Stroke } from "./store";

/** Draws one stroke (or its newest segment from point index `from`) onto a 2D context in board units. */
export function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke, from = 0) {
  const p = s.p;
  const n = p.length / 3;
  if (!n) return;
  ctx.save();
  ctx.globalCompositeOperation = s.c === "erase" ? "destination-out" : "source-over";
  ctx.strokeStyle = s.c === "erase" ? "#000" : s.c;
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (n === 1) {
    ctx.beginPath();
    ctx.arc(p[0], p[1], p[2] / 20, 0, Math.PI * 2);
    ctx.fill();
  } else {
    for (let i = Math.max(1, from); i < n; i++) {
      ctx.beginPath();
      ctx.lineWidth = (p[i * 3 - 1] + p[i * 3 + 2]) / 20;
      ctx.moveTo(p[i * 3 - 3], p[i * 3 - 2]);
      ctx.lineTo(p[i * 3], p[i * 3 + 1]);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawAll(ctx: CanvasRenderingContext2D, strokes: Stroke[]) {
  for (const s of strokes) drawStroke(ctx, s);
}

const bytesOf = (dataUrl: string) => Math.floor(((dataUrl.length - dataUrl.indexOf(",") - 1) * 3) / 4);

/** Encodes a canvas as WebP (JPEG where the browser can't write WebP, e.g. Safari) under a byte budget. */
function encode(c: HTMLCanvasElement, budget: number, q0: number): string {
  let q = q0;
  let url = c.toDataURL("image/webp", q);
  const webp = url.startsWith("data:image/webp");
  if (!webp) url = c.toDataURL("image/jpeg", q);
  while (bytesOf(url) > budget && q > 0.3) {
    q -= 0.1;
    url = c.toDataURL(webp ? "image/webp" : "image/jpeg", q);
  }
  return url;
}

export interface BoardPicture {
  /** sent to the teacher: white background, cropped to the drawing, ≤1024 px, ~<300 KB */
  full: string;
  /** kept for the parent's transcript: ≤360 px, ~<60 KB */
  thumb: string;
}

/** The drawn part of the board as pictures, or null when nothing is drawn. */
export function boardPicture(strokes: Stroke[]): BoardPicture | null {
  if (!strokes.some((s) => s.c !== "erase")) return null;
  const ink = document.createElement("canvas");
  ink.width = BOARD_W;
  ink.height = BOARD_H;
  const ictx = ink.getContext("2d");
  if (!ictx) return null;
  drawAll(ictx, strokes);
  // crop to what is really there (after erasing)
  const a = ictx.getImageData(0, 0, BOARD_W, BOARD_H).data;
  let x0 = BOARD_W,
    y0 = BOARD_H,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < BOARD_H; y++) {
    const row = y * BOARD_W * 4;
    for (let x = 0; x < BOARD_W; x++) {
      if (a[row + x * 4 + 3] > 24) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        y1 = y;
      }
    }
  }
  if (x1 < 0) return null;
  const padPx = 24;
  x0 = Math.max(0, x0 - padPx);
  y0 = Math.max(0, y0 - padPx);
  x1 = Math.min(BOARD_W, x1 + padPx);
  y1 = Math.min(BOARD_H, y1 + padPx);
  // small drawings are scaled up a little so the teacher can read them (never past 1024 px)
  const w = x1 - x0,
    h = y1 - y0;
  const scale = Math.min(1024 / Math.max(w, h), Math.max(1, 480 / Math.max(w, h)));
  const out = (k: number) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * k));
    c.height = Math.max(1, Math.round(h * k));
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(ink, x0, y0, w, h, 0, 0, c.width, c.height);
    return c;
  };
  const full = encode(out(scale), 300_000, 0.85);
  const thumb = encode(out(Math.min(scale, 360 / Math.max(w, h))), 60_000, 0.6);
  return { full, thumb };
}
