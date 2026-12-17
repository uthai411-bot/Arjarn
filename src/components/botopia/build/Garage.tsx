"use client";

// Build Lab — the garage: snap parts into slots (making them from items the first time), watch the
// stats change, paint the build and name it. When every slot has a part, it can be tested.

import { useEffect, useMemo, useRef, useState } from "react";
import type { BotopiaSave } from "@/lib/botopia/save";
import { statsOf, type Blueprint, type Variant } from "@/lib/botopia/build/blueprints";
import { canMake, cleanBuild, filled, isComplete, isMade, missing, fitPart, MAX_NAME, type BuildRec } from "@/lib/botopia/build/state";
import { buildOf } from "@/lib/botopia/build/rewards";
import type { ItemId } from "@/lib/botopia/build/items";
import { checkChat } from "@/lib/together/protocol";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang, type Lang } from "@/lib/botopia/lang";
import { bt } from "@/lib/botopia/build/th";
import { GarageStage } from "./GarageStage";
import { BigButton, ItemChip, MissingHint, Say, StatBars } from "./parts";

type Update = <T>(fn: (s: BotopiaSave) => T) => T | undefined;

const TEST_TEXT: Record<string, { th: string; en: string }> = {
  race: { th: "🏁 แข่งเลย!", en: "🏁 Race it!" },
  storm: { th: "⛈️ ทดสอบพายุ!", en: "⛈️ Storm test!" },
  flight: { th: "✈️ บินเลย!", en: "✈️ Fly it!" },
  launch: { th: "🚀 ปล่อยเลย!", en: "🚀 Launch it!" },
};

/** A name typed by a child goes through the room chat filter; anything it had to hide is refused. */
export function checkBuildName(raw: string, lang: Lang = "en"): { ok: true; text: string } | { ok: false; error: string } {
  if (!raw.trim()) return { ok: true, text: "" };
  const c = checkChat(raw.slice(0, MAX_NAME));
  if (!c.ok) return c;
  if (c.text.includes("★")) return { ok: false, error: tx(lang, "ตั้งชื่อน่ารักๆ ดีกว่านะ 🙂", "Let's pick a kind name. 🙂") };
  return { ok: true, text: c.text.slice(0, MAX_NAME) };
}

export default function Garage({
  bp,
  save,
  update,
  onTest,
  shared,
}: {
  bp: Blueprint;
  save: BotopiaSave;
  update: Update;
  onTest: () => void;
  /** team build: the room's shared build replaces the child's own (TeamBuild.tsx) */
  shared?: { rec: BuildRec; bag: Record<string, number>; canUse: (slot: string) => string | null; use: (slot: string, variant: string) => void; paint: (main: string, accent: string) => void };
}) {
  const lang = useGameLang();
  const st = useMemo(() => cleanBuild(save.build), [save.build]);
  const bpName = bt(lang, bp.name);
  const own = st.builds[bp.id];
  const rec: BuildRec = shared?.rec ?? own ?? { picks: {}, made: [], main: bp.main, accent: bp.accent, name: "", stars: 0, best: null, tests: 0 };
  const bag = (shared?.bag ?? st.bag) as Record<ItemId, number>;
  const [slotId, setSlotId] = useState(() => bp.slots.find((s) => !rec.picks[s.id])?.id ?? bp.slots[0].id);
  const [trial, setTrial] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [name, setName] = useState(rec.name);
  const slot = bp.slots.find((s) => s.id === slotId) ?? bp.slots[0];
  const trialV = trial ? slot.variants.find((v) => v.id === trial) : undefined;
  const stats = statsOf(bp, rec.picks);
  const next = trialV ? statsOf(bp, { ...rec.picks, [slot.id]: trialV.id }) : null;
  const complete = isComplete(bp, rec);

  // ---- 3D preview
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<GarageStage | null>(null);
  useEffect(() => {
    if (!hostRef.current) return;
    let g: GarageStage;
    try {
      g = new GarageStage(hostRef.current);
    } catch {
      return; // no WebGL left: the garage still works without the preview
    }
    stageRef.current = g;
    return () => {
      g.dispose();
      stageRef.current = null;
    };
  }, []);
  const lookKey = JSON.stringify({ picks: trialV ? { ...rec.picks, [slot.id]: trialV.id } : rec.picks, main: rec.main, accent: rec.accent });
  useEffect(() => stageRef.current?.setBuild(bp, JSON.parse(lookKey)), [bp, lookKey]);

  const put = (v: Variant) => {
    if (shared) {
      const why = shared.canUse(slot.id);
      if (why) return setMsg(why);
      if (!isMade(rec, slot.id, v.id) && !canMake(bag, v.recipe)) return setMsg(tx(lang, "กระเป๋าทีมต้องมีของเพิ่มสำหรับชิ้นส่วนนี้", "The team bag needs more items for this part."));
      shared.use(slot.id, v.id);
      stageRef.current?.pop(slot.id);
      sfx("build");
      setTrial(null);
      return;
    }
    const r = update((s) => fitPart(buildOf(s), bp, slot.id, v.id));
    if (!r) return setMsg(tx(lang, "ต้องมีของเพิ่มสำหรับชิ้นส่วนนี้ ไปหามาเลย!", "You need more items for this part. Go and find them!"));
    sfx(r === "made" ? "build" : "tap");
    stageRef.current?.pop(slot.id);
    setTrial(null);
    setMsg(r === "made" && Object.keys(v.recipe).length ? tx(lang, `เธอทำ${bt(lang, v.name)}สำเร็จ! ติดเข้าไปแล้ว`, `You made the ${v.name}! It snaps on.`) : tx(lang, `${bt(lang, v.name)}: ติดแล้ว`, `${v.name}: it is on.`));
    // jump to the next empty slot, so a young child just keeps tapping
    const nextEmpty = bp.slots.find((s) => s.id !== slot.id && !rec.picks[s.id]);
    if (r === "made" && nextEmpty) window.setTimeout(() => setSlotId(nextEmpty.id), 500);

  };

  const paint = (which: "main" | "accent", c: string) => {
    sfx("tap");
    if (shared) return shared.paint(which === "main" ? c : rec.main, which === "accent" ? c : rec.accent);
    update((s) => {
      const r = buildOf(s);
      const b = (r.builds[bp.id] ??= { picks: {}, made: [], main: bp.main, accent: bp.accent, name: "", stars: 0, best: null, tests: 0 });
      b[which] = c;
    });
  };

  const saveName = () => {
    const c = checkBuildName(name, lang);
    if (!c.ok) return setMsg(c.error);
    setName(c.text);
    update((s) => {
      const r = buildOf(s);
      const b = (r.builds[bp.id] ??= { picks: {}, made: [], main: bp.main, accent: bp.accent, name: "", stars: 0, best: null, tests: 0 });
      b.name = c.text;
    });
    setMsg(c.text ? tx(lang, `${bpName}ของเธอชื่อ "${c.text}"`, `Your ${bp.name.toLowerCase()} is called "${c.text}".`) : tx(lang, "ลบชื่อแล้ว", "Name cleared."));
  };

  return (
    <div className="grid gap-3 lg:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col gap-2">
        <div className="relative h-64 overflow-hidden rounded-3xl bg-gradient-to-b from-[#cfeaff] to-[#f4f9ff] shadow-inner sm:h-80">
          <div ref={hostRef} className="absolute inset-0" />
          <div className="pointer-events-none absolute left-3 top-3 rounded-xl bg-white/90 px-2.5 py-1 text-sm font-extrabold text-[#1d2a36]">
            {bp.icon} {rec.name || tx(lang, `${bpName}${shared ? "ของทีม" : "ของฉัน"}`, `${shared ? "Team" : "My"} ${bp.name.toLowerCase()}`)} · {tx(lang, `${filled(bp, rec)}/${bp.slots.length} ชิ้น`, `${filled(bp, rec)}/${bp.slots.length} parts`)}
          </div>
          {trialV && <div className="pointer-events-none absolute right-3 top-3 rounded-xl bg-[#ffd23f] px-2.5 py-1 text-sm font-extrabold text-[#1d2a36]">{tx(lang, `ลองใส่: ${bt(lang, trialV.name)}`, `Trying: ${trialV.name}`)}</div>}
          <div className="pointer-events-none absolute bottom-2 right-3 text-xs font-bold text-[#6b7a88]">{tx(lang, "ลากเพื่อหมุน", "Drag to turn")}</div>
        </div>
        <div className="rounded-2xl bg-white p-3 shadow">
          <StatBars bp={bp} stats={stats} next={next} />
        </div>
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 shadow">
          {(["main", "accent"] as const).map((which) => (
            <div key={which} className="flex flex-wrap items-center gap-1.5">
              <span className="w-16 text-sm font-extrabold text-[#1d2a36]">{which === "main" ? tx(lang, "🎨 สีหลัก", "🎨 Main") : tx(lang, "🖌️ สีขอบ", "🖌️ Trim")}</span>
              {bp.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={tx(lang, `${which === "main" ? "สีหลัก" : "สีขอบ"} ${c}`, `${which} colour ${c}`)}
                  aria-pressed={rec[which] === c}
                  onClick={() => paint(which, c)}
                  className={`h-9 w-9 rounded-full border-2 ${rec[which] === c ? "border-[#1d2a36] ring-2 ring-[#ff8a1f]" : "border-white shadow"}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          ))}
          {!shared && (
            <div className="flex w-full items-center gap-2">
              <input
                value={name}
                maxLength={MAX_NAME}
                onChange={(e) => setName(e.target.value)}
                placeholder={tx(lang, `ตั้งชื่อ${bpName}ของเธอ`, `Name your ${bp.name.toLowerCase()}`)}
                aria-label={tx(lang, "ชื่อ", "Name")}
                className="min-h-11 min-w-0 flex-1 rounded-xl border-2 border-[#e3e9ef] px-3 font-bold text-[#1d2a36]"
              />
              <button type="button" onClick={saveName} className="min-h-11 rounded-xl bg-[#1d2a36] px-4 text-sm font-extrabold text-white">
                {tx(lang, "บันทึกชื่อ", "Save name")}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={tx(lang, "ชิ้นส่วน", "Parts")}>
          {bp.slots.map((s) => {
            const v = rec.picks[s.id] ? s.variants.find((x) => x.id === rec.picks[s.id]) : undefined;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={s.id === slot.id}
                onClick={() => {
                  sfx("tap");
                  setSlotId(s.id);
                  setTrial(null);
                  setMsg("");
                }}
                className={`flex min-h-14 flex-col items-center justify-center rounded-2xl px-3 text-xs font-extrabold ${
                  s.id === slot.id ? "bg-[#1d2a36] text-white" : v ? "bg-[#e7f7ea] text-[#1d2a36]" : "bg-white text-[#1d2a36] ring-2 ring-dashed ring-[#ffb020]"
                }`}
              >
                <span className="text-2xl" aria-hidden>
                  {v ? v.icon : s.icon}
                </span>
                {bt(lang, s.name)}
                {v ? " ✓" : ""}
              </button>
            );
          })}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {slot.variants.map((v) => {
            const made = isMade(rec, slot.id, v.id);
            const on = rec.picks[slot.id] === v.id;
            const can = made || canMake(bag, v.recipe);
            const miss = made ? {} : missing(bag, v.recipe);
            const fx = Object.entries(v.fx).filter(([, d]) => d !== 0);
            return (
              <div
                key={v.id}
                className={`flex flex-col gap-1.5 rounded-2xl border-2 bg-white p-3 ${on ? "border-[#43c463]" : trial === v.id ? "border-[#ffb020]" : "border-[#e3e9ef]"}`}
              >
                <button
                  type="button"
                  onClick={() => {
                    sfx("tap");
                    setTrial(on ? null : v.id);
                    setMsg("");
                  }}
                  className="flex items-center gap-2 text-left"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#eef2f6] text-2xl" aria-hidden>
                    {v.icon}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-extrabold text-[#1d2a36]">{bt(lang, v.name)}</span>
                    <span className="block text-xs font-bold text-[#6b7a88]">
                      {fx.length
                        ? fx.map(([k, d]) => {
                            const sd = bp.stats.find((x) => x.id === k);
                            return (
                              <span key={k} className={`mr-1.5 ${d > 0 ? "text-[#2c8c45]" : "text-[#c92a2a]"}`}>
                                {sd?.icon} {d > 0 ? "+" : ""}
                                {d}
                              </span>
                            );
                          })
                        : tx(lang, "เรียบง่าย", "Plain and simple")}
                    </span>
                  </span>
                </button>
                {!made && (
                  <div className="flex flex-wrap gap-1">
                    {Object.keys(v.recipe).length === 0 ? (
                      <span className="text-xs font-extrabold text-[#2c8c45]">{tx(lang, "ฟรี!", "Free!")}</span>
                    ) : (
                      (Object.entries(v.recipe) as Array<[ItemId, number]>).map(([id, k]) => <ItemChip key={id} id={id} have={bag[id] ?? 0} need={k} />)
                    )}
                  </div>
                )}
                {!made && <MissingHint missing={miss} />}
                {on ? (
                  <span className="rounded-xl bg-[#e7f7ea] py-2 text-center text-sm font-extrabold text-[#2c8c45]">{tx(lang, `ติดบน${bpName}ของเธอแล้ว ✓`, `On your ${bp.name.toLowerCase()} ✓`)}</span>
                ) : (
                  <button
                    type="button"
                    disabled={!can}
                    onClick={() => put(v)}
                    className={`min-h-11 rounded-xl text-sm font-extrabold ${can ? (made ? "bg-[#2f6fe0] text-white" : "bg-[#43c463] text-white shadow-[0_3px_0_#2c8c45]") : "bg-[#eef2f6] text-[#8a97a4]"}`}
                  >
                    {made ? tx(lang, "ติดเลย", "Put it on") : can ? tx(lang, "🔨 สร้างเลย!", "🔨 Build it!") : tx(lang, "🔍 ต้องมีของเพิ่ม", "🔍 Need more items")}
                  </button>
                )}
              </div>
            );
          })}
        </div>
        {msg && (
          <div className="flex items-center gap-2 rounded-2xl bg-[#fff6e5] px-3 py-2 text-sm font-extrabold text-[#8a4b00]" role="status">
            <Say text={msg} />
            {msg}
          </div>
        )}
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <BigButton onClick={onTest} disabled={!complete} color="#ff5d3a" shadow="#c43d1f" className="flex-1">
            {complete ? tx(lang, TEST_TEXT[bp.test].th, TEST_TEXT[bp.test].en) : tx(lang, `ใส่ชิ้นส่วนให้ครบก่อนทดสอบ (${filled(bp, rec)}/${bp.slots.length})`, `Fill every part to test (${filled(bp, rec)}/${bp.slots.length})`)}
          </BigButton>
          {rec.stars > 0 && <span className="text-2xl text-[#ffb020]" aria-label={tx(lang, `${rec.stars} ดาว`, `${rec.stars} stars`)}>{"★".repeat(rec.stars)}<span className="text-[#d5dde5]">{"★".repeat(3 - rec.stars)}</span></span>}
        </div>
      </div>
    </div>
  );
}
