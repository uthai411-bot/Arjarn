"use client";

// The Avatar Studio (the Workshop booth in the Plaza): dress the avatar and paint Nano, with a live
// 3D preview you can turn. Tapping something you don't own yet tries it on; buying is a separate,
// clear button. Bits are earned by playing only; some gear is earned by skills, badges or the family.

import { useEffect, useRef, useState } from "react";
import { AvatarStage } from "./avatar";
import { Modal, type useBotopiaSave } from "./ui";
import { sfx } from "@/lib/botopia/sound";
import { family, teamStars } from "@/lib/botopia/family";
import {
  BADGES,
  OUTFIT_SLOTS,
  SHOP,
  SKIN_TONES,
  type BotopiaSave,
  type Look,
  type Reward,
  type ShopItem,
  type ShopKind,
  buyItem,
  isOwned,
  islandsCleared,
  itemLock,
  saveOutfit,
  surpriseLook,
  wearOutfit,
} from "@/lib/botopia/save";

type Update = ReturnType<typeof useBotopiaSave>["update"];
type Section = { kind: ShopKind | "skin"; title?: string };

const TABS: Array<{ id: string; label: string; icon: string; sections: Section[] }> = [
  { id: "hair", label: "Hair", icon: "💇", sections: [{ kind: "hairStyle" }] },
  { id: "face", label: "Face", icon: "🙂", sections: [{ kind: "face" }] },
  { id: "top", label: "Top", icon: "👕", sections: [{ kind: "top" }] },
  { id: "bottom", label: "Bottom", icon: "👖", sections: [{ kind: "bottom" }] },
  { id: "shoes", label: "Shoes", icon: "👟", sections: [{ kind: "shoes" }] },
  { id: "back", label: "Back", icon: "🎒", sections: [{ kind: "back", title: "On your back" }, { kind: "held", title: "In your hand" }] },
  { id: "hat", label: "Hat", icon: "🧢", sections: [{ kind: "hat" }] },
  {
    id: "colours",
    label: "Colours",
    icon: "🎨",
    sections: [
      { kind: "skin", title: "Skin" },
      { kind: "hair", title: "Hair colour" },
      { kind: "shirt", title: "Top colour" },
      { kind: "pants", title: "Bottom colour" },
    ],
  },
  { id: "nano", label: "Nano", icon: "🤖", sections: [{ kind: "nano", title: "Nano's paint" }, { kind: "eyes", title: "Nano's eyes" }] },
];

/** Why locked gear is locked, in words a child can act on. */
function lockText(item: ShopItem, lock: string, team: number): string {
  if (item.team) return `Team gear: your family needs ${lock.replace("Team ", "")} stars together (now ★${team}).`;
  if (item.badge) {
    const b = BADGES.find((x) => x.id === item.badge);
    return `Trophy gear: earn the ${b?.name} badge to unlock it. How: ${b?.how}. Bits can't buy it!`;
  }
  return `Skill gear: reach ${lock} to earn it. Bits can't buy it!`;
}

export default function AvatarStudio({ save, update, onReward, onClose }: { save: BotopiaSave; update: Update; onReward: (r: Reward[]) => void; onClose: () => void }) {
  const [tab, setTab] = useState(TABS[0]);
  const [trial, setTrial] = useState<Partial<Look>>({});
  const [msg, setMsg] = useState("");
  const [team] = useState(() => teamStars(family(save)));
  const preview: Look = { ...save.look, ...trial };

  // ---- the live 3D preview (its own small renderer; the Plaza stops drawing while this is open)
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<AvatarStage | null>(null);
  const previewKey = JSON.stringify(preview);
  useEffect(() => {
    if (!hostRef.current) return;
    let st: AvatarStage;
    try {
      st = new AvatarStage(hostRef.current, JSON.parse(previewKey) as Look, islandsCleared(save));
    } catch {
      return; // no WebGL left (an iPad allows only a few): the cards still work without the preview
    }
    stageRef.current = st;
    return () => {
      st.dispose();
      stageRef.current = null;
    };
    // created once; later looks go through setLook (below)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => stageRef.current?.setLook(JSON.parse(previewKey) as Look), [previewKey]);
  useEffect(() => stageRef.current?.focusNano(tab.id === "nano"), [tab]);

  const untry = (kind: ShopKind | "skin") =>
    setTrial((t) => {
      const rest = { ...t };
      delete rest[kind];
      return rest;
    });

  const wear = (kind: ShopKind | "skin", value: string) => {
    update((s) => (s.look[kind] = value));
    untry(kind);
    setMsg("");
    sfx("tap");
  };

  const pick = (item: ShopItem) => {
    const lock = itemLock(save, item, team);
    if (!lock && isOwned(save, item, team)) return wear(item.kind, item.value);
    // not yours yet: try it on in the preview
    setTrial((t) => ({ ...t, [item.kind]: item.value }));
    sfx("tap");
    setMsg(lock ? lockText(item, lock, team) : `Trying on the ${item.name}. Like it? Buy it for ${item.price} Bits.`);
  };

  const buy = (item: ShopItem) => {
    if (save.bits < item.price) return setMsg(`You need ${item.price - save.bits} more Bits. Play levels to earn them!`);
    const r = update((s) => {
      const out = buyItem(s, item);
      if (out) s.look[item.kind] = item.value;
      return out;
    });
    if (!r) return;
    onReward(r);
    untry(item.kind);
    sfx("bits");
    setMsg(`You bought the ${item.name}! You're wearing it now.`);
  };

  const surprise = () => {
    update((s) => (s.look = surpriseLook(s, team)));
    setTrial({});
    sfx("sticker");
    setMsg("Ta-da! A surprise mix of things you own.");
  };

  const trying = Object.keys(trial).length > 0;

  return (
    <Modal label="Avatar Studio" onClose={onClose} wide>
      <div className="flex flex-wrap items-center justify-between gap-2 pr-12">
        <h2 className="text-2xl font-extrabold text-[#1d2a36]">Avatar Studio</h2>
        <span className="rounded-xl bg-[#e3faf4] px-3 py-1 font-extrabold text-[#12866c]">◆ {save.bits} Bits</span>
      </div>
      <p className="text-sm font-bold text-[#6b7a88]">Earn Bits by playing. Everything here is bought with Bits only, never real money.</p>

      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start">
        {/* preview, surprise and outfits: stays in view while the item list scrolls */}
        <div className="flex shrink-0 flex-col gap-2 sm:sticky sm:top-0 sm:w-60">
          <div className="relative h-60 overflow-hidden rounded-2xl bg-gradient-to-b from-[#bfe6ff] to-[#eef7ff] sm:h-72">
            <div ref={hostRef} className="absolute inset-0" aria-label="Your avatar. Drag to turn it." role="img" />
            {trying && <span className="pointer-events-none absolute left-2 top-2 rounded-lg bg-[#7c4dff] px-2 py-0.5 text-xs font-extrabold text-white">Trying on</span>}
            <span className="pointer-events-none absolute bottom-2 right-2 rounded-lg bg-white/80 px-2 py-0.5 text-xs font-bold text-[#6b7a88]">↔ drag to turn</span>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={surprise} className="min-h-12 flex-1 rounded-2xl bg-[#ff8a1f] px-3 text-sm font-extrabold text-white shadow active:scale-95">
              🎲 Surprise me
            </button>
            {trying && (
              <button
                type="button"
                onClick={() => {
                  setTrial({});
                  setMsg("");
                }}
                className="min-h-12 flex-1 rounded-2xl bg-[#eef2f6] px-3 text-sm font-extrabold text-[#1d2a36] active:scale-95"
              >
                ↩ My look
              </button>
            )}
          </div>
          <Outfits save={save} update={update} team={team} onDone={(m) => {
              setTrial({});
              setMsg(m);
            }} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Avatar parts">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab.id === t.id}
                onClick={() => setTab(t)}
                className={`flex min-h-12 min-w-14 flex-col items-center justify-center rounded-xl px-2 text-xs font-extrabold ${tab.id === t.id ? "bg-[#1d2a36] text-white" : "bg-[#eef2f6] text-[#1d2a36]"}`}
              >
                <span className="text-lg leading-none" aria-hidden>
                  {t.icon}
                </span>
                {t.label}
              </button>
            ))}
          </div>
          {msg && <p className="mt-2 rounded-xl bg-[#f3efff] px-3 py-2 text-sm font-extrabold text-[#5b3cc4]">{msg}</p>}
          {tab.sections.map((sec) => (
            <section key={sec.kind} className="mt-3">
              {sec.title && <h3 className="mb-1.5 text-xs font-extrabold uppercase text-[#6b7a88]">{sec.title}</h3>}
              <div className="grid grid-cols-2 gap-2 min-[480px]:grid-cols-3">
                {sec.kind === "skin"
                  ? SKIN_TONES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Skin tone ${SKIN_TONES.indexOf(c) + 1}`}
                        aria-pressed={save.look.skin === c}
                        onClick={() => wear("skin", c)}
                        className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border-4 p-2 ${save.look.skin === c ? "border-[#ff8a1f] bg-[#fff6e5]" : "border-[#eef2f6] bg-white"}`}
                      >
                        <span className="h-10 w-10 rounded-xl border-2 border-black/10" style={{ background: c }} />
                        <span className="text-xs font-extrabold text-[#43a047]">{save.look.skin === c ? "Wearing ✓" : "Free"}</span>
                      </button>
                    ))
                  : SHOP.filter((i) => i.kind === sec.kind).map((item) => (
                      <ItemCard key={item.id} item={item} save={save} team={team} trying={trial[item.kind] === item.value} onPick={pick} onBuy={buy} />
                    ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </Modal>
  );
}

function ItemCard({
  item,
  save,
  team,
  trying,
  onPick,
  onBuy,
}: {
  item: ShopItem;
  save: BotopiaSave;
  team: number;
  trying: boolean;
  onPick: (i: ShopItem) => void;
  onBuy: (i: ShopItem) => void;
}) {
  const owned = isOwned(save, item, team);
  const lock = itemLock(save, item, team);
  const worn = save.look[item.kind] === item.value;
  const short = item.price - save.bits;
  const status = worn ? "Wearing ✓" : owned ? "Wear" : lock ? `🔒 ${lock}` : `◆ ${item.price}`;
  return (
    <div className={`flex flex-col rounded-2xl border-4 ${worn ? "border-[#ff8a1f] bg-[#fff6e5]" : trying ? "border-[#7c4dff] bg-[#f6f2ff]" : "border-[#eef2f6] bg-white"}`}>
      <button type="button" aria-pressed={worn} onClick={() => onPick(item)} className="flex min-h-24 flex-1 flex-col items-center justify-center gap-1 p-2 text-center">
        {item.icon ? (
          <span className="text-3xl leading-none" aria-hidden>
            {item.icon}
          </span>
        ) : (
          <span className="h-9 w-9 rounded-xl border-2 border-black/10" style={{ background: item.value }} />
        )}
        <span className="text-xs font-extrabold leading-tight text-[#1d2a36]">{item.name}</span>
        <span className={`text-xs font-extrabold ${worn || owned ? "text-[#43a047]" : lock ? "text-[#8a97a4]" : "text-[#12866c]"}`}>{status}</span>
      </button>
      {trying && !owned && !lock && (
        <button
          type="button"
          onClick={() => onBuy(item)}
          className={`mx-1.5 mb-1.5 min-h-11 rounded-xl px-2 text-sm font-extrabold active:scale-95 ${short > 0 ? "bg-[#eef2f6] text-[#6b7a88]" : "bg-[#12866c] text-white shadow"}`}
        >
          {short > 0 ? `Need ${short} more Bits` : `Buy for ${item.price} Bits`}
        </button>
      )}
    </div>
  );
}

/** Three outfit slots: save the whole look, put it back on later. */
function Outfits({ save, update, team, onDone }: { save: BotopiaSave; update: Update; team: number; onDone: (msg: string) => void }) {
  return (
    <div className="rounded-2xl bg-[#f4f6f8] p-2">
      <div className="px-1 text-xs font-extrabold uppercase text-[#6b7a88]">My outfits</div>
      <div className="mt-1 grid grid-cols-3 gap-1.5">
        {Array.from({ length: OUTFIT_SLOTS }, (_, i) => {
          const o = save.outfits?.[i] ?? null;
          return (
            <div key={i} className="flex flex-col gap-1 rounded-xl bg-white p-1.5 text-center">
              <span className="flex h-5 items-center justify-center gap-0.5" aria-hidden>
                {o ? [o.hair, o.shirt, o.pants, o.shoes ?? o.pants].map((c, j) => <span key={j} className="h-4 w-3 rounded-sm" style={{ background: c }} />) : <span className="text-xs font-bold text-[#8a97a4]">Empty</span>}
              </span>
              {o && (
                <button
                  type="button"
                  onClick={() => {
                    update((s) => wearOutfit(s, i, team));
                    sfx("tap");
                    onDone(`Outfit ${i + 1} is on!`);
                  }}
                  className="min-h-11 rounded-lg bg-[#2f6fe0] text-xs font-extrabold text-white active:scale-95"
                >
                  Wear {i + 1}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  update((s) => saveOutfit(s, i));
                  sfx("tap");
                  onDone(`Saved what you're wearing as outfit ${i + 1}.`);
                }}
                className="min-h-11 rounded-lg bg-[#eef2f6] text-xs font-extrabold text-[#1d2a36] active:scale-95"
              >
                {o ? "Replace" : `Save ${i + 1}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
