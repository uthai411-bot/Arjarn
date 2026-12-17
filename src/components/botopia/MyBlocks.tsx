"use client";

// My Blocks: making a new named block in the editor, saving blocks after a win, and the library
// panel (rename, change the look, delete) that opens from the plaza's Skills button.

import { useState } from "react";
import type { Program } from "@/lib/botopia/program";
import {
  BLOCK_COLORS,
  BLOCK_ICONS,
  type BlockLook,
  MAX_MY_BLOCKS,
  PARAM_CHOICES,
  blockLabel,
  checkBlockName,
  makeMyBlock,
  normName,
  sameAsSaved,
} from "@/lib/botopia/myblocks";
import { type BotopiaSave, type Reward, deleteMyBlock, renameMyBlock, saveMyBlock, setMyBlockLook } from "@/lib/botopia/save";
import type { useBotopiaSave } from "./ui";
import { tx, useGameLang, type Lang } from "@/lib/botopia/lang";

type Update = ReturnType<typeof useBotopiaSave>["update"];

const pick = (on: boolean) => `flex min-h-11 min-w-11 items-center justify-center rounded-xl text-sm font-extrabold ${on ? "ring-4 ring-[#ff8a1f]" : ""}`;

function LookPicker({ look, onPick, lang }: { look: BlockLook; onPick: (l: Partial<BlockLook>) => void; lang: Lang }) {
  return (
    <>
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={tx(lang, "ไอคอน", "Icon")}>
        {BLOCK_ICONS.map((i) => (
          <button key={i} type="button" onClick={() => onPick({ icon: i })} className={`${pick(look.icon === i)} bg-[#eef2f6] text-xl`} aria-pressed={look.icon === i}>
            {i}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={tx(lang, "สี", "Colour")}>
        {BLOCK_COLORS.map((c) => (
          <button key={c} type="button" onClick={() => onPick({ color: c })} className={pick(look.color === c)} style={{ background: c }} aria-pressed={look.color === c} aria-label={tx(lang, `สี ${c}`, `Colour ${c}`)} />
        ))}
      </div>
    </>
  );
}

/** The "+ New block" card: a name, up to 2 number inputs, an icon and a colour. */
export function NewBlockForm({ taken, onMake, onCancel }: { taken: string[]; onMake: (name: string, params: string[], look: BlockLook) => void; onCancel: () => void }) {
  const lang = useGameLang();
  const [raw, setRaw] = useState("");
  const [params, setParams] = useState<string[]>([]);
  const [look, setLook] = useState<BlockLook>({ icon: BLOCK_ICONS[1], color: BLOCK_COLORS[1] });
  const [err, setErr] = useState("");
  const name = normName(raw);

  const make = () => {
    const e = params.includes(name) ? tx(lang, "ตั้งชื่อบล็อกให้ต่างจากชื่อช่องรับค่านะ", "Give the block a different name from its input.") : checkBlockName(name, taken, lang);
    if (e) return setErr(e);
    onMake(name, params, look);
  };
  // tap an input to add it (at most 2), tap again to take it away
  const toggle = (p: string) => setParams((ps) => (ps.includes(p) ? ps.filter((x) => x !== p) : [...ps, p].slice(-2)));

  return (
    <div className="rounded-2xl bg-white p-3 shadow" aria-label={tx(lang, "สร้างบล็อกใหม่", "Make a new block")}>
      <label className="text-sm font-extrabold text-[#1d2a36]" htmlFor="new-block-name">
        {tx(lang, "ตั้งชื่อบล็อกของเธอ", "Name your block")}
      </label>
      <input
        id="new-block-name"
        value={raw}
        onChange={(e) => {
          setRaw(e.target.value.slice(0, 16));
          setErr("");
        }}
        onKeyDown={(e) => e.key === "Enter" && make()}
        maxLength={16}
        autoCapitalize="none"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="done"
        placeholder={tx(lang, "เช่น hop หรือ zigzag", "like hop or zigzag")}
        className="mt-1 min-h-11 w-full rounded-xl border-2 border-[#d5dde5] px-3 font-mono text-base font-bold text-[#1d2a36] outline-none focus:border-[#ff8a1f]"
      />
      <div className="mt-2 text-sm font-extrabold text-[#1d2a36]">{tx(lang, "ช่องรับตัวเลข (ไม่ใส่ก็ได้)", "Number input (optional)")}</div>
      <p className="text-xs font-bold text-[#6b7a88]">{tx(lang, "ถ้ามีช่องรับค่า บล็อกเดียวทำได้หลายจำนวน เช่น hop(3) หรือ hop(5)", "With an input, one block can do different amounts, like hop(3) or hop(5).")}</p>
      <div className="mt-1 flex flex-wrap gap-1.5">
        <button type="button" onClick={() => setParams([])} className={`${pick(params.length === 0)} bg-[#eef2f6] px-3 text-[#1d2a36]`} aria-pressed={params.length === 0}>
          {tx(lang, "ไม่มีช่องรับค่า", "No input")}
        </button>
        {PARAM_CHOICES.map((p) => (
          <button key={p} type="button" onClick={() => toggle(p)} className={`${pick(params.includes(p))} bg-[#efe8ff] px-3 font-mono text-[#5530c4]`} aria-pressed={params.includes(p)}>
            🔢 {p}
          </button>
        ))}
      </div>
      <div className="mt-2 text-sm font-extrabold text-[#1d2a36]">{tx(lang, "ไอคอนและสี", "Icon and colour")}</div>
      <LookPicker look={look} onPick={(l) => setLook({ ...look, ...l })} lang={lang} />
      <div className="mt-3 flex items-center gap-2 rounded-xl px-3 py-2 font-extrabold text-white" style={{ background: look.color }}>
        <span className="text-lg leading-none">{look.icon}</span>
        <span className="font-mono">
          {name || "my_block"}({params.join(", ")})
        </span>
      </div>
      {err && (
        <p className="mt-2 rounded-xl bg-[#fff0f0] px-3 py-2 text-sm font-bold text-[#8c1d1f]" role="status">
          {err}
        </p>
      )}
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={make} className="min-h-11 flex-1 rounded-xl bg-[#43c463] px-3 font-extrabold text-white shadow-[0_3px_0_#2c8c45]">
          {tx(lang, "สร้างบล็อก ✓", "Make block ✓")}
        </button>
        <button type="button" onClick={onCancel} className="min-h-11 rounded-xl bg-[#eef2f6] px-3 font-extrabold text-[#6b7a88]">
          {tx(lang, "ยกเลิก", "Cancel")}
        </button>
      </div>
    </div>
  );
}

/** After a win: save the blocks of the winning program to My Blocks. */
export function SaveBlocksRow({ prog, save, update, onReward }: { prog: Program; save: BotopiaSave; update: Update; onReward?: (r: Reward[]) => void }) {
  const lang = useGameLang();
  const [got, setGot] = useState<Reward[]>([]);
  const names = Object.keys(prog.fns).filter((f) => prog.fns[f].length > 0);
  if (!names.length) return null;
  const lib = save.myBlocks ?? [];
  return (
    <div className="mt-3 rounded-2xl bg-[#fde8f0] p-3">
      <h3 className="font-extrabold text-[#a3285a]">🧰 {tx(lang, "เก็บบล็อกของเธอไว้", "Keep your blocks")}</h3>
      <p className="text-sm font-bold text-[#6b7a88]">{tx(lang, "บันทึกบล็อกที่ใช้ได้ผล แล้วเอามาใช้ซ้ำในด่านต่อๆ ไปและในโหมดสร้างเกม", "Save a block that worked, then use it again in later levels and in Creator Mode.")}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {names.map((f) => {
          const b = makeMyBlock(prog, f);
          const saved = sameAsSaved(lib, b);
          const update_ = !saved && lib.some((x) => x.name === f);
          const full = !saved && !update_ && lib.length >= MAX_MY_BLOCKS;
          return (
            <button
              key={f}
              type="button"
              disabled={saved || full}
              onClick={() => {
                const r = update((s) => saveMyBlock(s, b));
                if (!r) return;
                setGot((g) => [...g, ...r]);
                onReward?.(r);
              }}
              className="flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-extrabold text-white shadow-[0_3px_0_rgba(0,0,0,.25)] disabled:opacity-60 disabled:shadow-none"
              style={{ background: b.color }}
            >
              <span className="text-lg leading-none">{b.icon}</span>
              {saved
                ? tx(lang, `${blockLabel(f, lang)} อยู่ในบล็อกของฉันแล้ว ✓`, `${blockLabel(f)} is in My Blocks ✓`)
                : full
                  ? tx(lang, `บล็อกของฉันเต็มแล้ว (${MAX_MY_BLOCKS})`, `My Blocks is full (${MAX_MY_BLOCKS})`)
                  : update_
                    ? tx(lang, `อัปเดต ${blockLabel(f, lang)} ในบล็อกของฉัน`, `Update ${blockLabel(f)} in My Blocks`)
                    : tx(lang, `บันทึก ${blockLabel(f, lang)} ไว้ในบล็อกของฉัน`, `Save ${blockLabel(f)} to My Blocks`)}
            </button>
          );
        })}
      </div>
      {got.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {got.map((r, i) => (
            <span key={i} className="rounded-xl bg-white px-2.5 py-1 text-sm font-extrabold text-[#5530c4]">
              {r.kind === "badge" ? `${tx(lang, "เหรียญตรา", "Badge")}: ${r.text}` : r.text}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** The library: every saved block with its Python, and rename / look / delete. */
export function MyBlocksPanel({ save, update }: { save: BotopiaSave; update: Update }) {
  const lang = useGameLang();
  const [open, setOpen] = useState<{ id: string; what: "rename" | "look" | "delete" } | null>(null);
  const [raw, setRaw] = useState("");
  const [err, setErr] = useState("");
  const lib = save.myBlocks ?? [];
  const toggle = (id: string, what: "rename" | "look" | "delete", name = "") => {
    setErr("");
    setRaw(name);
    setOpen(open?.id === id && open.what === what ? null : { id, what });
  };
  const btn = "min-h-11 rounded-xl bg-[#eef2f6] px-3 text-sm font-extrabold text-[#1d2a36]";

  return (
    <>
      <h2 className="text-2xl font-extrabold text-[#1d2a36]">🧰 {tx(lang, "บล็อกของฉัน", "My Blocks")}</h2>
      <p className="text-sm font-bold text-[#6b7a88]">
        {tx(lang, `บล็อกที่เธอสร้างและบันทึกไว้: ${lib.length}/${MAX_MY_BLOCKS} ในด่านที่มีท่าของฉัน เปิด 🧰 บล็อกของฉัน เพื่อคัดลอกมาใช้ได้เลย`, `Blocks you made and saved: ${lib.length}/${MAX_MY_BLOCKS}. On levels with My Move, open 🧰 My Blocks to copy one in.`)}
      </p>
      {lib.length === 0 && (
        <p className="mt-3 rounded-2xl bg-[#fde8f0] p-3 text-sm font-bold text-[#a3285a]">
          {tx(lang, "ยังไม่มีบล็อกเลย! ในด่านที่มี ⭐ ท่าของฉัน ลองสร้างบล็อกด้วย + บล็อกใหม่ พอนาโนถึงธงแล้ว แตะบันทึกไว้ในบล็อกของฉัน", "No blocks yet! On a level with ⭐ My Move, make a block with + New block. When Nano reaches the flag, tap Save to My Blocks.")}
        </p>
      )}
      <div className="mt-3 space-y-2">
        {lib.map((b) => (
          <div key={b.id} className="rounded-2xl bg-white p-3 shadow">
            <div className="flex items-center gap-2">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl" style={{ background: b.color }} aria-hidden>
                {b.icon}
              </span>
              <span className="font-mono text-lg font-extrabold text-[#1d2a36]">
                {b.name}({b.params.join(", ")})
              </span>
            </div>
            <pre className="mt-2 max-h-32 overflow-auto rounded-xl bg-[#1d2a36] p-2 text-xs font-bold leading-relaxed text-[#bde8ff]">{b.code}</pre>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => toggle(b.id, "rename", b.name)} className={btn} aria-expanded={open?.id === b.id && open.what === "rename"}>
                {tx(lang, "✏️ เปลี่ยนชื่อ", "✏️ Rename")}
              </button>
              <button type="button" onClick={() => toggle(b.id, "look")} className={btn} aria-expanded={open?.id === b.id && open.what === "look"}>
                {tx(lang, "🎨 ไอคอนและสี", "🎨 Icon and colour")}
              </button>
              <button type="button" onClick={() => toggle(b.id, "delete")} className={`${btn} text-[#8c1d1f]`} aria-expanded={open?.id === b.id && open.what === "delete"}>
                {tx(lang, "🗑 ลบ", "🗑 Delete")}
              </button>
            </div>
            {open?.id === b.id && open.what === "rename" && (
              <div className="mt-2 flex flex-wrap gap-2">
                <input
                  value={raw}
                  onChange={(e) => {
                    setRaw(e.target.value.slice(0, 16));
                    setErr("");
                  }}
                  maxLength={16}
                  autoCapitalize="none"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  aria-label={tx(lang, "ชื่อใหม่", "New name")}
                  className="min-h-11 min-w-0 flex-1 rounded-xl border-2 border-[#d5dde5] px-3 font-mono text-base font-bold text-[#1d2a36] outline-none focus:border-[#ff8a1f]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const name = normName(raw);
                    const e = b.params.includes(name) ? tx(lang, "ตั้งชื่อบล็อกให้ต่างจากชื่อช่องรับค่านะ", "Give the block a different name from its input.") : update((s) => renameMyBlock(s, b.id, name));
                    if (e) setErr(e);
                    else setOpen(null);
                  }}
                  className="min-h-11 rounded-xl bg-[#43c463] px-4 font-extrabold text-white"
                >
                  {tx(lang, "บันทึกชื่อ", "Save name")}
                </button>
              </div>
            )}
            {open?.id === b.id && open.what === "look" && <LookPicker look={b} onPick={(l) => update((s) => setMyBlockLook(s, b.id, l))} lang={lang} />}
            {open?.id === b.id && open.what === "delete" && (
              <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-[#fff0f0] p-2">
                <span className="text-sm font-bold text-[#8c1d1f]">{tx(lang, `ลบ ${b.name} ออกจากบล็อกของฉันไหม? ด่านที่ชนะไปแล้วยังได้ดาวเหมือนเดิมนะ`, `Delete ${b.name} from My Blocks? Levels you already won keep their stars.`)}</span>
                <button type="button" onClick={() => update((s) => deleteMyBlock(s, b.id))} className="min-h-11 rounded-xl bg-[#e5383b] px-4 font-extrabold text-white">
                  {tx(lang, "ลบเลย", "Yes, delete")}
                </button>
                <button type="button" onClick={() => setOpen(null)} className={btn}>
                  {tx(lang, "เก็บไว้", "Keep it")}
                </button>
              </div>
            )}
            {open?.id === b.id && err && (
              <p className="mt-2 rounded-xl bg-[#fff0f0] px-3 py-2 text-sm font-bold text-[#8c1d1f]" role="status">
                {err}
              </p>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
