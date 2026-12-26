"use client";

import { Fragment, createContext, useContext, useState, type ReactNode } from "react";
import type { PrepTable, RichText as RichTextValue } from "@/lib/prep/types";
import { type PrepLang, prepText } from "@/lib/prep/ui";
import { wordPic } from "@/lib/school/word-pics";

/** UI language for the screen-reader labels below; EP pages provide "en". */
export const PrepLangContext = createContext<PrepLang>("th");

/** Stacked fraction, optionally with a whole-number part ("2 3/4"). */
function Fraction({ whole, num, den }: { whole?: string; num: string; den: string }) {
  const t = prepText(useContext(PrepLangContext));
  return (
    <span className="mx-0.5 inline-flex items-center align-middle" aria-label={t.fractionAria(whole, num, den)}>
      {whole && <span className="mr-0.5">{whole}</span>}
      <span className="inline-flex flex-col items-center text-[0.8em] leading-none">
        <span className="px-0.5">{num}</span>
        <span className="w-full border-t border-current" />
        <span className="px-0.5">{den}</span>
      </span>
    </span>
  );
}

// Order matters: a run of 3+ underscores is an answer blank, `__word__` (no underscores inside)
// is an underlined word.
const TOKEN = /\[\[(-?\d+ )?(-?[\w.]+)\/([\w.]+)\]\]|\*\*(.+?)\*\*|(_{3,})|__([^_]+?)__|\{\{th:\s*([^}]+?)\s*\}\}|\{\{pic:\s*([a-z-]+)\s*\}\}/g;

/**
 * Inline Thai help for the English ladder: `{{th: คำแปล}}`. "on" shows it next to the English, "tap" shows a small button,
 * "off" hides it. Read-aloud skips it (voice.ts speakable). Only ladder pages provide a value; everywhere else it is off.
 */
export type ThaiHelpMode = "on" | "tap" | "off";
export const ThaiHelpContext = createContext<ThaiHelpMode>("off");

function ThaiNote({ text }: { text: string }) {
  const mode = useContext(ThaiHelpContext);
  const [open, setOpen] = useState(false);
  if (mode === "off") return null;
  if (mode === "tap" && !open)
    return (
      <button type="button" onClick={() => setOpen(true)} aria-label="ไทย · Thai help" className="mx-1 inline-flex min-h-6 items-center rounded-full bg-[#eef0fb] px-2 align-baseline text-[0.7em] font-extrabold text-[#5B4FCF]">
        ไทย
      </button>
    );
  return (
    <span lang="th" className="mx-1 inline rounded-md bg-[#eef0fb] px-1.5 align-baseline text-[0.85em] font-bold text-[#4a3fb5]">
      {text}
    </span>
  );
}

/** A small drawing in the line, the size of an emoji: `{{pic: towel}}` (word-pics.ts). */
function WordPic({ name }: { name: string }) {
  const src = wordPic(name);
  if (!src) return <>{name}</>;
  // eslint-disable-next-line @next/next/no-img-element -- inline data-URI SVG; next/image adds nothing here
  return <img src={src} alt={name} className="mx-0.5 inline-block h-[1.35em] w-[1.35em] align-[-0.3em]" />;
}

function Blank() {
  const t = prepText(useContext(PrepLangContext));
  return (
    <span aria-label={t.blankAria} className="mx-1 inline-block w-16 border-b-2 border-current align-baseline">
      &nbsp;
    </span>
  );
}

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    const key = `${keyBase}-${i++}`;
    if (m[3] !== undefined) out.push(<Fraction key={key} whole={m[1]?.trim()} num={m[2]} den={m[3]} />);
    else if (m[4] !== undefined) out.push(<strong key={key}>{inline(m[4], key)}</strong>);
    else if (m[5] !== undefined) out.push(<Blank key={key} />);
    else if (m[6] !== undefined) out.push(<u key={key} className="decoration-2 underline-offset-4">{m[6]}</u>);
    else if (m[7] !== undefined) out.push(<ThaiNote key={key} text={m[7]} />);
    else if (m[8] !== undefined) out.push(<WordPic key={key} name={m[8]} />);
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Renders the content text format (see RichText in lib/prep/types.ts). */
export function RichText({ text, className }: { text: RichTextValue; className?: string }) {
  const lines = text.split("\n");
  return (
    <span className={className}>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {inline(line, String(i))}
        </Fragment>
      ))}
    </span>
  );
}

export function PrepTableView({ table }: { table: PrepTable }) {
  return (
    <div className="my-3 overflow-x-auto">
      <table className="min-w-full border-collapse overflow-hidden rounded-xl text-sm">
        {table.caption && (
          <caption className="mb-1 text-left text-xs font-bold text-muted">
            <RichText text={table.caption} />
          </caption>
        )}
        <thead>
          <tr>
            {table.header.map((h, i) => (
              <th key={i} className="border border-navy/15 bg-soft px-3 py-2 text-left font-bold text-navy">
                <RichText text={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td key={c} className="border border-navy/15 bg-white px-3 py-2 text-navy">
                  <RichText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** An SVG figure, shown as an image so it can never run script. */
export function PrepFigure({ svg, alt }: { svg: string; alt?: string }) {
  const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const t = prepText(useContext(PrepLangContext));
  return (
    // eslint-disable-next-line @next/next/no-img-element -- inline data-URI SVG; next/image adds nothing here
    <img src={src} alt={alt ?? t.figureAlt} className="mx-auto my-3 max-h-72 w-auto max-w-full rounded-xl bg-white p-2" />
  );
}
