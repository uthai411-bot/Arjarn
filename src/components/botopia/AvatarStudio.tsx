"use client";

// The Style Studio (the Workshop booth in the Plaza): dress up the avatar in a cosy studio with a
// mirror. The camera comes close for hair, face and jewellery, and steps back for outfits. Tapping
// something you don't own yet tries it on; buying is a separate, clear button. Bits are earned by
// playing only; some things are earned by skills, badges or the family. Poses and photos too: photos
// stay in a small album on this device.

import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { StyleStage, type Focus } from "./stylestage";
import type { useBotopiaSave } from "./ui";
import { sfx } from "@/lib/botopia/sound";
import { family, teamStars } from "@/lib/botopia/family";
import { ALBUM_MAX, addPhoto, deletePhoto, loadAlbum, type Photo } from "@/lib/botopia/album";
import { BACKDROPS, POSES, SHOWS_COLOUR, type BackdropId, type PoseId } from "@/lib/botopia/looks";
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
type Tab = { id: string; label: string; icon: string; focus: Focus; sections: Section[] };

const TABS: Tab[] = [
  {
    id: "hair",
    label: "Hair",
    icon: "💇",
    focus: "face",
    sections: [
      { kind: "hairStyle", title: "Hair style" },
      { kind: "hair", title: "Hair colour" },
      { kind: "hairFx", title: "Shine and tips" },
      { kind: "hair2", title: "Tips colour" },
    ],
  },
  { id: "clips", label: "Clips", icon: "🎀", focus: "face", sections: [{ kind: "clip", title: "Hair clips" }, { kind: "band", title: "Headbands and ears" }, { kind: "acc", title: "Clip colour" }] },
  { id: "hat", label: "Hats", icon: "🎩", focus: "face", sections: [{ kind: "hat" }] },
  {
    id: "face",
    label: "Face",
    icon: "😊",
    focus: "face",
    sections: [
      { kind: "eyeStyle", title: "Eyes" },
      { kind: "iris", title: "Eye colour" },
      { kind: "face", title: "Mouth" },
      { kind: "sticker", title: "Face stickers" },
      { kind: "skin", title: "Skin" },
    ],
  },
  { id: "glasses", label: "Glasses", icon: "🕶️", focus: "face", sections: [{ kind: "glasses" }, { kind: "acc", title: "Frame colour" }] },
  {
    id: "jewels",
    label: "Jewels",
    icon: "💎",
    focus: "upper",
    sections: [
      { kind: "ears", title: "Earrings" },
      { kind: "neck", title: "Necklaces and ties" },
      { kind: "wrist", title: "Bracelets and watches" },
      { kind: "acc", title: "Jewel colour" },
    ],
  },
  { id: "top", label: "Outfits", icon: "👗", focus: "body", sections: [{ kind: "top", title: "Tops and dresses" }, { kind: "shirt", title: "Colour" }, { kind: "fabric", title: "Pattern and sparkle" }] },
  { id: "bottom", label: "Bottoms", icon: "👖", focus: "body", sections: [{ kind: "bottom", title: "Trousers and skirts" }, { kind: "pants", title: "Colour" }] },
  { id: "shoes", label: "Shoes", icon: "👟", focus: "body", sections: [{ kind: "shoeStyle", title: "Shoes" }, { kind: "shoes", title: "Colour" }] },
  { id: "extras", label: "Extras", icon: "🎒", focus: "body", sections: [{ kind: "back", title: "On your back" }, { kind: "held", title: "In your hand" }, { kind: "acc", title: "Extra colour" }] },
  { id: "pets", label: "Pets", icon: "🐾", focus: "body", sections: [{ kind: "pet", title: "A pet friend" }] },
  { id: "nano", label: "Nano", icon: "🤖", focus: "nano", sections: [{ kind: "nano", title: "Nano's paint" }, { kind: "eyes", title: "Nano's eyes" }] },
];

/** Colour fields are shown as swatches; everything else as picture cards. */
const COLOUR_KINDS: ReadonlySet<string> = new Set(["hair", "hair2", "shirt", "pants", "shoes", "acc", "iris", "nano", "eyes"]);

/** Why locked gear is locked, in words a child can act on. */
function lockText(item: ShopItem, lock: string, team: number): string {
  if (item.team) return `Team gear: your family needs ${lock.replace("Team ", "")} stars together (now ★${team}).`;
  if (item.badge) {
    const b = BADGES.find((x) => x.id === item.badge);
    return `Trophy gear: earn the ${b?.name} badge to get it. How: ${b?.how}. Bits can't buy it!`;
  }
  return `Skill gear: reach ${lock} to earn it. Bits can't buy it!`;
}

/** When trying on a colour that only shows with a certain style, try that style on too. */
function helpersFor(kind: ShopKind, look: Required<Look>): Partial<Look> {
  if (kind === "hair2" && look.hairFx !== "tips" && look.hairFx !== "streak") return { hairFx: "tips" };
  if (kind === "iris" && ["dots", "happy", "sleepy", "stars", "hearts"].includes(look.eyeStyle)) return { eyeStyle: SHOWS_COLOUR.iris?.eyeStyle };
  if (kind === "acc" && [look.clip, look.band, look.ears, look.neck, look.wrist].every((v) => v === "none")) return { clip: SHOWS_COLOUR.acc?.clip };
  return {};
}

export default function AvatarStudio({ save, update, onReward, onClose }: { save: BotopiaSave; update: Update; onReward: (r: Reward[]) => void; onClose: () => void }) {
  const [tab, setTab] = useState(TABS[0]);
  const [mode, setMode] = useState<"dress" | "photo" | "album">("dress");
  const [trial, setTrial] = useState<Partial<Look>>({});
  const [msg, setMsg] = useState("");
  const [team] = useState(() => teamStars(family(save)));
  const look = save.look as Required<Look>;
  const preview: Look = { ...look, ...trial };

  useEffect(() => sfx("open"), []);
  useEffect(() => {
    const f = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [onClose]);

  // ---- the live 3D studio (its own small renderer; the Plaza stops drawing while this is open)
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<StyleStage | null>(null);
  const popRef = useRef(false);
  const previewKey = JSON.stringify(preview);
  useEffect(() => {
    if (!hostRef.current) return;
    let st: StyleStage;
    try {
      st = new StyleStage(hostRef.current, JSON.parse(previewKey) as Look, islandsCleared(save));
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
  useEffect(() => {
    stageRef.current?.setLook(JSON.parse(previewKey) as Look, popRef.current);
    popRef.current = false;
  }, [previewKey]);
  useEffect(() => stageRef.current?.setFocus(mode === "dress" ? tab.focus : "body"), [tab, mode]);

  /** Something new goes on: sparkles, a happy move and a twinkle sound. */
  const pop = () => {
    popRef.current = true;
    sfx("sparkle");
  };

  const wear = (kind: ShopKind | "skin", value: string) => {
    pop();
    update((s) => (s.look[kind] = value));
    setTrial((t) => {
      const rest = { ...t };
      delete rest[kind];
      return rest;
    });
    setMsg("");
  };

  const pick = (item: ShopItem) => {
    const lock = itemLock(save, item, team);
    if (!lock && isOwned(save, item, team)) return wear(item.kind, item.value);
    // not yours yet: try it on in the studio
    pop();
    setTrial((t) => ({ ...t, ...helpersFor(item.kind, { ...look, ...t } as Required<Look>), [item.kind]: item.value }));
    setMsg(lock ? lockText(item, lock, team) : `Trying on: ${item.name}. Like it? Buy it for ${item.price} Bits.`);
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
    setTrial((t) => {
      const rest = { ...t };
      delete rest[item.kind];
      return rest;
    });
    sfx("bits");
    popRef.current = true;
    setMsg(`You got the ${item.name}! You're wearing it now.`);
  };

  const random = () => {
    pop();
    update((s) => (s.look = surpriseLook(s, team)));
    setTrial({});
    setMsg("Ta-da! A random mix of things you own.");
  };

  const trying = Object.keys(trial).length > 0;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#2a1f4a]/60 p-2 sm:p-3" role="dialog" aria-modal="true" aria-label="Style Studio">
      <div className="botopia-pop relative flex max-h-full w-full max-w-5xl flex-col overflow-y-auto rounded-3xl bg-white p-3 shadow-2xl sm:p-4 lg:overflow-hidden">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-[#eef2f6] text-2xl font-extrabold text-[#1d2a36]"
        >
          ×
        </button>
        <div className="flex flex-wrap items-center gap-2 pr-14">
          <h2 className="text-2xl font-extrabold text-[#1d2a36]">🪞 Style Studio</h2>
          <span className="rounded-xl bg-[#e3faf4] px-3 py-1 font-extrabold text-[#12866c]">◆ {save.bits} Bits</span>
        </div>
        <p className="pr-14 text-sm font-bold text-[#6b7a88]">Lots of things are free! Earn Bits by playing levels to get more. Never real money.</p>

        <div className="mt-2 flex min-h-0 flex-1 flex-col gap-3 lg:flex-row">
          {/* the studio: stays in view while the item list scrolls */}
          <div className="flex shrink-0 flex-col gap-2 lg:w-[44%]">
            <div className="relative h-72 overflow-hidden rounded-2xl bg-gradient-to-b from-[#ffe3ef] to-[#fff6fa] sm:h-96 lg:h-[30rem]">
              <div ref={hostRef} className="absolute inset-0" aria-label="Your avatar in the Style Studio. Drag to turn it." role="img" />
              {trying && <span className="pointer-events-none absolute left-2 top-2 rounded-lg bg-[#7c4dff] px-2 py-0.5 text-sm font-extrabold text-white">Trying on</span>}
              <span className="pointer-events-none absolute bottom-2 right-2 rounded-lg bg-white/80 px-2 py-0.5 text-xs font-bold text-[#6b7a88]">↔ drag to turn</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button type="button" onClick={random} className="min-h-14 rounded-2xl bg-[#ff8a1f] px-2 text-sm font-extrabold text-white shadow active:scale-95">
                🎲 Random look
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "photo" ? "dress" : "photo");
                  sfx("tap");
                }}
                aria-pressed={mode === "photo"}
                className={`min-h-14 rounded-2xl px-2 text-sm font-extrabold shadow active:scale-95 ${mode === "photo" ? "bg-[#1d2a36] text-white" : "bg-[#ff5ca8] text-white"}`}
              >
                📸 Pose & photo
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "album" ? "dress" : "album");
                  sfx("tap");
                }}
                aria-pressed={mode === "album"}
                className={`min-h-14 rounded-2xl px-2 text-sm font-extrabold shadow active:scale-95 ${mode === "album" ? "bg-[#1d2a36] text-white" : "bg-[#7c4dff] text-white"}`}
              >
                🖼️ My album
              </button>
            </div>
            {trying && mode === "dress" && (
              <button
                type="button"
                onClick={() => {
                  setTrial({});
                  setMsg("");
                }}
                className="min-h-12 rounded-2xl bg-[#eef2f6] px-3 text-sm font-extrabold text-[#1d2a36] active:scale-95"
              >
                ↩ Back to my look
              </button>
            )}
            <Outfits
              save={save}
              update={update}
              team={team}
              onDone={(m, wore) => {
                if (wore) pop();
                setTrial({});
                setMsg(m);
              }}
            />
          </div>

          <div className="min-w-0 flex-1 lg:overflow-y-auto lg:pr-1">
            {mode === "photo" && <PhotoPanel stage={stageRef} onSaved={(ok) => setMsg(ok ? "Photo saved in your album! 🖼️" : "Your album is full. Delete an old photo first.")} msg={msg} />}
            {mode === "album" && <AlbumPanel />}
            {mode === "dress" && (
              <>
                <div className="sticky top-0 z-10 -mx-1 bg-white px-1 pb-1">
                  <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible" role="tablist" aria-label="Wardrobe">
                    {TABS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        aria-selected={tab.id === t.id}
                        onClick={() => {
                          setTab(t);
                          sfx("tap");
                        }}
                        className={`flex min-h-14 min-w-16 shrink-0 flex-col items-center justify-center rounded-2xl px-2 text-xs font-extrabold ${tab.id === t.id ? "bg-[#1d2a36] text-white" : "bg-[#fdeef5] text-[#1d2a36]"}`}
                      >
                        <span className="text-2xl leading-none" aria-hidden>
                          {t.icon}
                        </span>
                        {t.label}
                      </button>
                    ))}
                  </div>
                  {msg && <p className="mt-1 rounded-xl bg-[#f3efff] px-3 py-2 text-sm font-extrabold text-[#5b3cc4]">{msg}</p>}
                </div>
                {tab.sections.map((sec) => (
                  <section key={sec.kind} className="mt-3">
                    {sec.title && <h3 className="mb-1.5 text-sm font-extrabold text-[#6b7a88]">{sec.title}</h3>}
                    {sec.kind === "skin" ? (
                      <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
                        {SKIN_TONES.map((c, i) => (
                          <button
                            key={c}
                            type="button"
                            aria-label={`Skin tone ${i + 1}`}
                            aria-pressed={look.skin === c}
                            onClick={() => wear("skin", c)}
                            className={`flex min-h-16 items-center justify-center rounded-2xl border-4 ${look.skin === c ? "border-[#ff8a1f] bg-[#fff6e5]" : "border-[#eef2f6] bg-white"}`}
                          >
                            <span className="h-9 w-9 rounded-xl border-2 border-black/10" style={{ background: c }} />
                          </button>
                        ))}
                      </div>
                    ) : COLOUR_KINDS.has(sec.kind) ? (
                      <div className="grid grid-cols-4 gap-2 min-[480px]:grid-cols-5 sm:grid-cols-6">
                        {SHOP.filter((i) => i.kind === sec.kind).map((item) => (
                          <Swatch key={item.id} item={item} save={save} team={team} trying={trial[item.kind] === item.value} onPick={pick} onBuy={buy} />
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2 min-[480px]:grid-cols-4">
                        {SHOP.filter((i) => i.kind === sec.kind).map((item) => (
                          <ItemCard key={item.id} item={item} save={save} team={team} trying={trial[item.kind] === item.value} onPick={pick} onBuy={buy} />
                        ))}
                      </div>
                    )}
                  </section>
                ))}
                <p className="mt-4 rounded-xl bg-[#f4f6f8] px-3 py-2 text-xs font-bold text-[#6b7a88]">
                  ◆ = costs Bits (earn them by playing). 🔒 = earned with a badge, a skill or your family&apos;s team stars. Tap anything to try it on first!
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function status(item: ShopItem, save: BotopiaSave, team: number) {
  const owned = isOwned(save, item, team);
  const lock = itemLock(save, item, team);
  const worn = save.look[item.kind] === item.value;
  return { owned, lock, worn, label: worn ? "Wearing ✓" : owned ? (item.price === 0 && !item.badge && !item.skill && !item.team ? "Free" : "Yours") : lock ? `🔒 ${lock}` : `◆ ${item.price}` };
}

function BuyButton({ item, save, onBuy }: { item: ShopItem; save: BotopiaSave; onBuy: (i: ShopItem) => void }) {
  const short = item.price - save.bits;
  return (
    <button
      type="button"
      onClick={() => onBuy(item)}
      className={`mx-1.5 mb-1.5 min-h-11 rounded-xl px-2 text-sm font-extrabold active:scale-95 ${short > 0 ? "bg-[#eef2f6] text-[#6b7a88]" : "bg-[#12866c] text-white shadow"}`}
    >
      {short > 0 ? `Need ${short} more` : `Buy ◆ ${item.price}`}
    </button>
  );
}

function ItemCard({ item, save, team, trying, onPick, onBuy }: { item: ShopItem; save: BotopiaSave; team: number; trying: boolean; onPick: (i: ShopItem) => void; onBuy: (i: ShopItem) => void }) {
  const { owned, lock, worn, label } = status(item, save, team);
  return (
    <div className={`flex flex-col rounded-2xl border-4 ${worn ? "border-[#ff8a1f] bg-[#fff6e5]" : trying ? "border-[#7c4dff] bg-[#f6f2ff]" : "border-[#eef2f6] bg-white"}`}>
      <button type="button" aria-pressed={worn} onClick={() => onPick(item)} className="flex min-h-24 flex-1 flex-col items-center justify-center gap-1 p-1.5 text-center">
        <span className="text-3xl leading-none" aria-hidden>
          {item.icon}
        </span>
        <span className="text-xs font-extrabold leading-tight text-[#1d2a36]">{item.name}</span>
        <span className={`text-xs font-extrabold leading-tight ${worn || owned ? "text-[#43a047]" : lock ? "text-[#8a97a4]" : "text-[#12866c]"}`}>{label}</span>
      </button>
      {trying && !owned && !lock && <BuyButton item={item} save={save} onBuy={onBuy} />}
    </div>
  );
}

function Swatch({ item, save, team, trying, onPick, onBuy }: { item: ShopItem; save: BotopiaSave; team: number; trying: boolean; onPick: (i: ShopItem) => void; onBuy: (i: ShopItem) => void }) {
  const { owned, lock, worn, label } = status(item, save, team);
  return (
    <div className={`flex flex-col rounded-2xl border-4 ${worn ? "border-[#ff8a1f] bg-[#fff6e5]" : trying ? "border-[#7c4dff] bg-[#f6f2ff]" : "border-[#eef2f6] bg-white"}`}>
      <button type="button" aria-pressed={worn} aria-label={`${item.name}: ${label}`} onClick={() => onPick(item)} className="flex min-h-20 flex-col items-center justify-center gap-1 p-1 text-center">
        <span className="h-9 w-9 rounded-full border-2 border-black/10" style={{ background: `radial-gradient(circle at 30% 30%, #ffffffaa 0 18%, ${item.value} 19%)` }} />
        <span className="text-[11px] font-extrabold leading-tight text-[#1d2a36]">{item.name}</span>
        <span className={`text-[11px] font-extrabold leading-tight ${worn || owned ? "text-[#43a047]" : lock ? "text-[#8a97a4]" : "text-[#12866c]"}`}>{worn ? "✓" : label}</span>
      </button>
      {trying && !owned && !lock && <BuyButton item={item} save={save} onBuy={onBuy} />}
    </div>
  );
}

/** Three outfit slots: save the whole look, put it back on later. */
function Outfits({ save, update, team, onDone }: { save: BotopiaSave; update: Update; team: number; onDone: (msg: string, wore: boolean) => void }) {
  const icon = (kind: ShopKind, v?: string) => SHOP.find((i) => i.kind === kind && i.value === v)?.icon ?? "";
  return (
    <div className="rounded-2xl bg-[#fdf4f8] p-2">
      <div className="px-1 text-sm font-extrabold text-[#6b7a88]">My outfits</div>
      <div className="mt-1 grid grid-cols-3 gap-1.5">
        {Array.from({ length: OUTFIT_SLOTS }, (_, i) => {
          const o = save.outfits?.[i] ?? null;
          return (
            <div key={i} className="flex flex-col gap-1 rounded-xl bg-white p-1.5 text-center">
              <span className="flex h-7 items-center justify-center gap-0.5 text-lg" aria-hidden>
                {o ? (
                  <>
                    {icon("hairStyle", o.hairStyle)}
                    {icon("top", o.top)}
                    <span className="h-4 w-3 rounded-sm" style={{ background: o.shirt }} />
                  </>
                ) : (
                  <span className="text-xs font-bold text-[#8a97a4]">Empty</span>
                )}
              </span>
              {o && (
                <button
                  type="button"
                  onClick={() => {
                    update((s) => wearOutfit(s, i, team));
                    onDone(`Outfit ${i + 1} is on!`, true);
                  }}
                  className="min-h-11 rounded-lg bg-[#2f6fe0] text-sm font-extrabold text-white active:scale-95"
                >
                  Wear {i + 1}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  update((s) => saveOutfit(s, i));
                  sfx("tap");
                  onDone(`Saved what you're wearing as outfit ${i + 1}.`, false);
                }}
                className="min-h-11 rounded-lg bg-[#eef2f6] text-sm font-extrabold text-[#1d2a36] active:scale-95"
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

/** Pick a pose and a backdrop, then take a photo for the album (kept on this device only). */
function PhotoPanel({ stage, onSaved, msg }: { stage: RefObject<StyleStage | null>; onSaved: (ok: boolean) => void; msg: string }) {
  const [pose, setPose] = useState<PoseId>("stand");
  const [bg, setBg] = useState<BackdropId>("studio");
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    const st = stage.current;
    return () => {
      // back to the studio when the photo panel closes
      st?.setPose(null);
      st?.setBackdrop("studio");
    };
  }, [stage]);
  const shoot = () => {
    const src = stage.current?.photo();
    if (!src) return;
    sfx("shutter");
    setFlash(true);
    window.setTimeout(() => setFlash(false), 250);
    onSaved(addPhoto(src));
  };
  return (
    <div className="relative">
      {flash && <div className="pointer-events-none fixed inset-0 z-[60] bg-white/80" aria-hidden />}
      <h3 className="text-lg font-extrabold text-[#1d2a36]">Strike a pose!</h3>
      <div className="mt-1 grid grid-cols-4 gap-2">
        {POSES.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={pose === p.id}
            onClick={() => {
              setPose(p.id);
              stage.current?.setPose(p.id);
              sfx("tap");
            }}
            className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border-4 text-xs font-extrabold ${pose === p.id ? "border-[#ff5ca8] bg-[#fff0f7]" : "border-[#eef2f6] bg-white"}`}
          >
            <span className="text-3xl leading-none" aria-hidden>
              {p.icon}
            </span>
            {p.name}
          </button>
        ))}
      </div>
      <h3 className="mt-3 text-lg font-extrabold text-[#1d2a36]">Pick a place</h3>
      <div className="mt-1 grid grid-cols-4 gap-2">
        {BACKDROPS.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={bg === b.id}
            onClick={() => {
              setBg(b.id);
              stage.current?.setBackdrop(b.id);
              sfx("tap");
            }}
            className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border-4 text-xs font-extrabold ${bg === b.id ? "border-[#7c4dff] bg-[#f6f2ff]" : "border-[#eef2f6] bg-white"}`}
          >
            <span className="text-3xl leading-none" aria-hidden>
              {b.icon}
            </span>
            {b.name}
          </button>
        ))}
      </div>
      <button type="button" onClick={shoot} className="mt-4 min-h-16 w-full rounded-2xl bg-[#ff5ca8] text-xl font-extrabold text-white shadow-lg active:scale-95">
        📸 Take a photo
      </button>
      {msg && <p className="mt-2 rounded-xl bg-[#f3efff] px-3 py-2 text-sm font-extrabold text-[#5b3cc4]">{msg}</p>}
      <p className="mt-2 text-xs font-bold text-[#6b7a88]">Photos stay on this tablet, in your album. They are never sent anywhere.</p>
    </div>
  );
}

/** The child's photos (newest first): look at one big, or delete it. */
function AlbumPanel() {
  const [photos, setPhotos] = useState<Photo[]>(loadAlbum);
  const [big, setBig] = useState<Photo | null>(null);
  const [ask, setAsk] = useState<string | null>(null);
  const reload = useCallback(() => setPhotos(loadAlbum()), []);
  return (
    <div>
      <h3 className="text-lg font-extrabold text-[#1d2a36]">
        My album <span className="text-sm text-[#6b7a88]">({photos.length} of {ALBUM_MAX})</span>
      </h3>
      {!photos.length && <p className="mt-2 rounded-xl bg-[#f4f6f8] p-3 text-sm font-bold text-[#6b7a88]">No photos yet. Tap 📸 Pose & photo to take one!</p>}
      {big && (
        <div className="mt-2 rounded-2xl bg-[#fdf4f8] p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={big.src} alt="Your photo" className="mx-auto max-h-80 rounded-xl" />
          <button type="button" onClick={() => setBig(null)} className="mt-2 min-h-11 w-full rounded-xl bg-white text-sm font-extrabold text-[#1d2a36]">
            Close
          </button>
        </div>
      )}
      <div className="mt-2 grid grid-cols-3 gap-2">
        {photos.map((p) => (
          <div key={p.id} className="flex flex-col gap-1 rounded-xl bg-[#f4f6f8] p-1">
            <button type="button" onClick={() => setBig(p)} aria-label="Look at this photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt="" className="w-full rounded-lg" />
            </button>
            {ask === p.id ? (
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    deletePhoto(p.id);
                    setAsk(null);
                    if (big?.id === p.id) setBig(null);
                    reload();
                  }}
                  className="min-h-11 rounded-lg bg-[#e5383b] text-xs font-extrabold text-white"
                >
                  Delete
                </button>
                <button type="button" onClick={() => setAsk(null)} className="min-h-11 rounded-lg bg-white text-xs font-extrabold text-[#1d2a36]">
                  Keep
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setAsk(p.id)} className="min-h-11 rounded-lg bg-white text-xs font-extrabold text-[#6b7a88]">
                🗑️ Delete
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
