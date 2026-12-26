"use client";

import type { Visual as V } from "@/lib/school/types";
import { Rich } from "./shared";

function Caption({ text, lang }: { text?: string; lang: "en" | "th" }) {
  return text ? (
    <figcaption className="mt-2 text-center text-[15px] font-extrabold text-navy">
      <Rich text={text} lang={lang} />
    </figcaption>
  ) : null;
}

/** Hundreds squares, tens sticks and ones cubes, the way teachers draw them on the board. */
function Blocks({ h, t, o, color }: { h: number; t: number; o: number; color: string }) {
  const c = 7; // cell size
  const items: { x: number; w: number; hgt: number; kind: "h" | "t" | "o" }[] = [];
  let x = 0;
  for (let i = 0; i < h; i++) {
    items.push({ x, w: c * 10, hgt: c * 10, kind: "h" });
    x += c * 10 + 8;
  }
  if (h) x += 6;
  for (let i = 0; i < t; i++) {
    items.push({ x, w: c, hgt: c * 10, kind: "t" });
    x += c + 5;
  }
  if (t) x += 6;
  for (let i = 0; i < o; i++) {
    const col = Math.floor(i / 5);
    items.push({ x: x + col * (c + 4), w: c, hgt: c, kind: "o" });
  }
  if (o) x += Math.ceil(o / 5) * (c + 4);
  const width = Math.max(x, 10);
  return (
    <svg viewBox={`-2 -2 ${width + 4} ${c * 10 + 4}`} className="mx-auto h-auto max-h-28 w-full" style={{ maxWidth: Math.min(width * 1.6, 560) }} aria-hidden>
      {items.map((b, i) => {
        if (b.kind === "o") {
          const row = items.slice(0, i + 1).filter((y) => y.kind === "o").length - 1;
          return <rect key={i} x={b.x} y={c * 10 - c - (row % 5) * (c + 3)} width={c} height={c} rx={1.5} fill={color} />;
        }
        const lines = [];
        for (let k = 1; k < 10; k++) {
          lines.push(<line key={`r${k}`} x1={b.x} x2={b.x + b.w} y1={k * c} y2={k * c} stroke="white" strokeWidth={0.8} />);
          if (b.kind === "h") lines.push(<line key={`c${k}`} y1={0} y2={b.hgt} x1={b.x + k * c} x2={b.x + k * c} stroke="white" strokeWidth={0.8} />);
        }
        return (
          <g key={i}>
            <rect x={b.x} y={0} width={b.w} height={b.hgt} rx={2} fill={color} opacity={b.kind === "h" ? 0.85 : 0.95} />
            {lines}
          </g>
        );
      })}
    </svg>
  );
}

function NumberLine({ from, to, step, hops, names, color }: { from: number; to: number; step: number; hops?: number[]; names?: string[]; color: string }) {
  const W = 320;
  const pad = 16;
  const pos = (n: number) => pad + ((n - from) / (to - from)) * (W - pad * 2);
  const ticks: number[] = [];
  for (let n = from; n <= to + 1e-9; n += step) ticks.push(Math.round(n * 1000) / 1000);
  const every = ticks.length > 12 ? Math.ceil(ticks.length / 11) : 1;
  return (
    <svg viewBox={`0 0 ${W} 70`} className="mx-auto h-auto w-full max-w-lg" aria-hidden>
      <line x1={pad - 6} x2={W - pad + 6} y1={45} y2={45} stroke="#1f2a44" strokeWidth={2} />
      {ticks.map((n, i) => (
        <g key={n}>
          <line x1={pos(n)} x2={pos(n)} y1={39} y2={51} stroke="#1f2a44" strokeWidth={1.5} />
          {i % every === 0 && (
            <text x={pos(n)} y={65} fontSize={10} textAnchor="middle" fill="#1f2a44" fontWeight={700}>
              {names?.[i] ?? n}
            </text>
          )}
        </g>
      ))}
      {hops?.slice(1).map((n, i) => {
        const a = pos(hops[i]);
        const b = pos(n);
        const mid = (a + b) / 2;
        return <path key={i} d={`M ${a} 40 Q ${mid} ${10} ${b} 40`} fill="none" stroke={color} strokeWidth={2.5} markerEnd="url(#hop)" />;
      })}
      <defs>
        <marker id="hop" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 z" fill={color} />
        </marker>
      </defs>
    </svg>
  );
}

export default function Visual({ v, lang, color }: { v: V; lang: "en" | "th"; color: string }) {
  const box = "mt-2 rounded-2xl bg-white p-3 ring-2";
  const ring = { ["--tw-ring-color" as string]: `${color}33` };
  switch (v.type) {
    case "big":
      // Indented lines are program code: keep them left-aligned in a fixed-width font so the indent shows.
      return (
        <div className={`${box} font-extrabold text-navy ${/\n[ \u00a0]{2}/.test(v.text) ? "overflow-x-auto whitespace-pre-wrap text-left font-mono text-xl" : "text-center text-2xl tracking-wide sm:text-3xl"}`} style={ring}>
          <Rich text={v.text} lang={lang} />
        </div>
      );
    case "emoji":
      return (
        <figure className={box} style={ring}>
          <div className="text-center text-4xl leading-snug tracking-wider">
            <Rich text={v.text} lang={lang} />
          </div>
          <Caption text={v.label} lang={lang} />
        </figure>
      );
    case "figure":
      return (
        <figure className={box} style={ring}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/svg+xml;utf8,${encodeURIComponent(v.svg)}`} alt={v.alt} className="mx-auto max-h-80" />
        </figure>
      );
    case "blocks":
      return (
        <figure className={box} style={ring}>
          <Blocks h={v.h} t={v.t} o={v.o} color={color} />
          <Caption text={v.label} lang={lang} />
        </figure>
      );
    case "line":
      return (
        <figure className={box} style={ring}>
          <NumberLine from={v.from} to={v.to} step={v.step} hops={v.hops} names={v.names} color={color} />
          <Caption text={v.label} lang={lang} />
        </figure>
      );
    case "table":
      return (
        <div className={`${box} overflow-x-auto`} style={ring}>
          <table className="mx-auto border-collapse text-[17px]">
            <thead>
              <tr>
                {v.table.header.map((h, i) => (
                  <th key={i} className="border border-[#d9dde7] px-4 py-1.5 text-navy" style={{ background: `${color}1a` }}>
                    <Rich text={h} lang={lang} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {v.table.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j} className="border border-[#d9dde7] px-4 py-1.5 text-center font-extrabold text-navy">
                      <Rich text={c} lang={lang} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {v.table.caption && (
            <p className="mt-1 text-center text-sm font-bold text-muted">
              <Rich text={v.table.caption} lang={lang} />
            </p>
          )}
        </div>
      );
  }
}
