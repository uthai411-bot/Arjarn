"use client";

// Power Chip cards: the "gear rack" of Botopia. A chip card shows what the chip does, what it is
// strong and weak at, its energy cost, and the program inside it.

import { type Chip, CHIP_TH, TIER_STYLE, TIER_TH, rawEnergy } from "@/lib/botopia/chips";
import { type Lang, tx, useGameLang } from "@/lib/botopia/lang";

const chipName = (c: Chip, lang: Lang) => tx(lang, CHIP_TH[c.id]?.name ?? c.name, c.name);

function Bars({ label, n }: { label: string; n: number }) {
  const lang = useGameLang();
  return (
    <div className="flex items-center gap-2 text-xs font-extrabold text-[#45535f]">
      <span className="w-12">{label}</span>
      <span className="flex gap-0.5" aria-label={tx(lang, `${label} ${n} จาก 5`, `${label} ${n} of 5`)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className="h-2.5 w-4 rounded-sm" style={{ background: i <= n ? "#ff8a1f" : "#dfe5eb" }} />
        ))}
      </span>
    </div>
  );
}

/** Full chip card with stats and the code inside. */
export function ChipCard({ chip, locked, onClose }: { chip: Chip; locked?: boolean; onClose?: () => void }) {
  const lang = useGameLang();
  const th = CHIP_TH[chip.id];
  const t = TIER_STYLE[chip.tier];
  const saves = rawEnergy(chip) - chip.energy;
  return (
    <div className="rounded-2xl border-4 bg-white p-3" style={{ borderColor: t.color, background: `linear-gradient(160deg, ${t.glow}, #fff 60%)` }}>
      <div className="flex items-start gap-3">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl shadow-inner" style={{ background: t.color }} aria-hidden>
          {locked ? "🔒" : chip.icon}
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-extrabold uppercase" style={{ color: t.color }}>
            {tx(lang, `ชิป${TIER_TH[chip.tier].th}`, `${t.label} chip`)}
          </div>
          <div className="text-xl font-extrabold text-[#1d2a36]">{chipName(chip, lang)}</div>
          <div className="text-sm font-extrabold text-[#9a6b00]">⚡ {chip.energy} {tx(lang, "พลังงาน", "energy")}</div>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} aria-label={tx(lang, "ปิดการ์ดชิป", "Close chip card")} className="h-9 w-9 shrink-0 rounded-xl bg-[#eef2f6] text-lg font-extrabold text-[#6b7a88]">
            ×
          </button>
        )}
      </div>
      {locked ? (
        <p className="mt-2 text-sm font-bold text-[#6b7a88]">{tx(lang, `ชนะบอสเกาะ ${chip.unlock} ตัว เพื่อปลดล็อกชิปนี้`, `Beat ${chip.unlock} island boss${chip.unlock > 1 ? "es" : ""} to unlock this chip.`)}</p>
      ) : (
        <>
          <p className="mt-2 font-bold text-[#1d2a36]">{tx(lang, th?.does ?? chip.does, chip.does)}</p>
          <div className="mt-2 space-y-1">
            <Bars label={tx(lang, "ไกล", "Reach")} n={chip.reach} />
            <Bars label={tx(lang, "ฉลาด", "Smart")} n={chip.smart} />
          </div>
          <p className="mt-2 text-sm font-bold text-[#2c8c45]">💪 {tx(lang, "เก่ง", "Strong")}: {tx(lang, th?.strong ?? chip.strong, chip.strong)}</p>
          <p className="text-sm font-bold text-[#b04345]">⚠️ {tx(lang, "ข้อจำกัด", "Weak")}: {tx(lang, th?.weak ?? chip.weak, chip.weak)}</p>
          <div className="mt-2 text-xs font-extrabold uppercase text-[#6b7a88]">{tx(lang, "ข้างในชิป", "Inside the chip")}</div>
          <pre className="mt-1 overflow-x-auto rounded-xl bg-[#1d2a36] p-2 text-xs font-bold leading-relaxed text-[#bde8ff]">
            {`def ${chip.id}():\n${chip.code
              .split("\n")
              .map((l) => "    " + l)
              .join("\n")}`}
          </pre>
          {saves > 0 && (
            <p className="mt-1 text-xs font-bold text-[#6b7a88]">
              {tx(lang, `ถ้าสร้างจากบล็อกจะใช้ ⚡${rawEnergy(chip)} ชิปช่วยประหยัด ⚡${saves}`, `Built from blocks this would cost ⚡${rawEnergy(chip)}. The chip saves ⚡${saves}.`)}
            </p>
          )}
        </>
      )}
    </div>
  );
}

/** Small chip button for the rack. */
export function ChipButton({ chip, disabled, onAdd, onInfo }: { chip: Chip; disabled?: boolean; onAdd: () => void; onInfo: () => void }) {
  const lang = useGameLang();
  const t = TIER_STYLE[chip.tier];
  const name = chipName(chip, lang);
  return (
    <span className="flex overflow-hidden rounded-xl shadow-[0_3px_0_rgba(0,0,0,.25)]" style={{ background: t.color }}>
      <button
        type="button"
        disabled={disabled}
        onClick={onAdd}
        className="flex min-h-11 items-center gap-1 px-2 py-1 text-xs font-extrabold text-white active:translate-y-0.5 disabled:opacity-50 sm:gap-1.5 sm:px-2.5 sm:text-sm"
        aria-label={tx(lang, `ใส่ชิป${name} พลังงาน ${chip.energy}`, `Add ${chip.name} chip, ${chip.energy} energy`)}
      >
        <span className="text-lg leading-none" aria-hidden>
          {chip.icon}
        </span>
        {name}
        <span className="rounded-md bg-white/25 px-1 text-xs">⚡{chip.energy}</span>
      </button>
      <button type="button" onClick={onInfo} className="border-l border-white/30 px-2.5 text-sm font-extrabold text-white" aria-label={tx(lang, `เกี่ยวกับชิป${name}`, `About the ${chip.name} chip`)}>
        ⓘ
      </button>
    </span>
  );
}
