"use client";

// Grades 3–4: an adventure world map. Each unit is a land (forest, sea, space…) drawn in CSS with its
// own scenery, and each topic is a landmark on a winding trail. Any open landmark can be explored first.
import Link from "next/link";
import { type Course, TEACHERS } from "@/lib/school/catalog";
import type { Land } from "@/lib/school/map";
import type { CourseContent } from "@/lib/school/types";
import { tx } from "@/lib/i18n";
import type { Language } from "@/types";
import { Rich } from "../shared";
import { type MapModel, type Spot, Stars, TopicPicture, spotAria } from "./common";

/** Scenery per land: background, decorations and the land's name. */
const LAND: Record<Land, { bg: string; deco: string[]; th: string; en: string; ink?: string }> = {
  meadow: { bg: "linear-gradient(160deg,#d9f7c4,#a8e28a)", deco: ["🌼", "🦋", "🌾"], th: "ทุ่งหญ้า", en: "Meadow" },
  forest: { bg: "linear-gradient(160deg,#b6e3a8,#5fae6b)", deco: ["🌲", "🍄", "🌳"], th: "ป่าใหญ่", en: "Forest" },
  jungle: { bg: "linear-gradient(160deg,#a7e8b0,#2f9e6e)", deco: ["🌴", "🦜", "🌿"], th: "ป่าดงดิบ", en: "Jungle" },
  sea: { bg: "linear-gradient(160deg,#a9e4ff,#3d8fe0)", deco: ["🌊", "🐟", "⛵"], th: "ทะเลกว้าง", en: "Sea" },
  beach: { bg: "linear-gradient(160deg,#fff1b8,#7fd3f0)", deco: ["🐚", "🦀", "⛱️"], th: "ชายหาด", en: "Beach" },
  river: { bg: "linear-gradient(160deg,#c9f0ff,#79c7a5)", deco: ["🐸", "🪷", "🛶"], th: "ริมแม่น้ำ", en: "River" },
  island: { bg: "linear-gradient(160deg,#c2f1ff,#ffe6a3)", deco: ["🏝️", "🐢", "🌺"], th: "เกาะ", en: "Island" },
  mountain: { bg: "linear-gradient(160deg,#e3ecf7,#9fb6d6)", deco: ["⛰️", "🦅", "🏔️"], th: "ภูเขา", en: "Mountains" },
  desert: { bg: "linear-gradient(160deg,#ffe9b0,#f2b866)", deco: ["🌵", "🐪", "🏜️"], th: "ทะเลทราย", en: "Desert" },
  snow: { bg: "linear-gradient(160deg,#f2f8ff,#bcd9f5)", deco: ["❄️", "🐧", "⛄"], th: "ดินแดนหิมะ", en: "Snowland" },
  volcano: { bg: "linear-gradient(160deg,#ffd2b0,#e0764f)", deco: ["🌋", "🔥", "🦖"], th: "ภูเขาไฟ", en: "Volcano" },
  space: { bg: "linear-gradient(160deg,#3b3f8f,#151a45)", deco: ["✨", "🪐", "🌟"], th: "อวกาศ", en: "Space", ink: "white" },
  sky: { bg: "linear-gradient(160deg,#dff3ff,#a7c8ff)", deco: ["☁️", "🎈", "🕊️"], th: "เมืองบนฟ้า", en: "Sky" },
  city: { bg: "linear-gradient(160deg,#e9e6ff,#b4b0f0)", deco: ["🏙️", "🚲", "🚦"], th: "เมือง", en: "City" },
  castle: { bg: "linear-gradient(160deg,#fde3f1,#c9a5e8)", deco: ["🏰", "🚩", "🐉"], th: "ปราสาท", en: "Castle" },
  cave: { bg: "linear-gradient(160deg,#d8cfc4,#8c7b6b)", deco: ["🦇", "💎", "🕯️"], th: "ถ้ำลึกลับ", en: "Cave" },
  farm: { bg: "linear-gradient(160deg,#fff4c2,#c6e48b)", deco: ["🐄", "🌻", "🚜"], th: "ฟาร์ม", en: "Farm" },
  garden: { bg: "linear-gradient(160deg,#ffe4ef,#b8e6a0)", deco: ["🌸", "🐝", "🌷"], th: "สวน", en: "Garden" },
  lab: { bg: "linear-gradient(160deg,#e0fbff,#9fd8e8)", deco: ["⚗️", "🔭", "🧪"], th: "ห้องทดลอง", en: "Lab" },
  temple: { bg: "linear-gradient(160deg,#fff0cf,#f0c27a)", deco: ["🛕", "🪷", "🏮"], th: "เมืองเก่า", en: "Old Town" },
};

// Landmark x positions (% of the land's width): big swings so neighbours never overlap on a phone
const XS = [20, 72, 30, 80, 24, 68, 36, 78];
const ROW = 128;

export default function ExplorerMap({ model, course, content, lang, onLocked }: {
  model: MapModel;
  course: Course;
  content: CourseContent;
  lang: Language;
  onLocked: (s: Spot) => void;
}) {
  const color = TEACHERS[course.family].color;
  return (
    <>
      <p className="mt-5 rounded-2xl bg-white/80 px-4 py-3 text-center font-extrabold text-navy shadow-sm">
        🗺️ {tx(lang, "สำรวจที่ไหนก่อนก็ได้! แตะสถานที่ที่อยากไป", "Explore in any order! Tap a landmark you want to visit.")}
      </p>
      {model.units.map((u, ui) => {
        const land = LAND[u.land];
        const height = u.spots.length * ROW + 60;
        const pts = u.spots.map((_, k) => {
          const x = XS[k % XS.length];
          return { x: ui % 2 ? 100 - x : x, y: 95 + k * ROW };
        });
        const trail = pts.map((p, k) => `${k ? "L" : "M"} ${p.x} ${p.y}`).join(" ");
        const done = u.spots.filter((s) => s.stars > 0).length;
        return (
          <section key={u.id} className="relative mt-6 overflow-hidden rounded-[2rem] shadow-md" style={{ background: land.bg }}>
            {land.deco.map((d, k) => (
              <span key={k} className="pointer-events-none absolute text-4xl opacity-50" style={{ left: `${[6, 78, 40][k]}%`, top: `${[22, 48, 82][k]}%` }} aria-hidden>
                {d}
              </span>
            ))}
            <h2 className="relative m-3 flex items-center gap-3 rounded-2xl bg-white/90 px-4 py-2 shadow-sm">
              <span className="text-3xl" aria-hidden>
                {land.deco[0]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-extrabold uppercase tracking-wide" style={{ color }}>
                  {tx(lang, `ดินแดนที่ ${ui + 1} · ${land.th}`, `Land ${ui + 1} · ${land.en}`)}
                </span>
                <span className="block text-lg font-extrabold leading-tight text-navy">
                  <Rich text={u.title} lang={content.lang} />
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-[#fff3c4] px-3 py-1 text-sm font-extrabold text-[#6b5000]">
                🚩 {done}/{u.spots.length}
              </span>
            </h2>
            <div className="relative mx-auto w-full max-w-[640px]" style={{ height }}>
              <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden>
                <path d={trail} fill="none" stroke={land.ink ? "#ffffff66" : "#ffffffaa"} strokeWidth="5" strokeDasharray="10 10" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </svg>
              {u.spots.map((s, k) => (
                <Landmark key={s.id} s={s} x={pts[k].x} y={pts[k].y} color={color} lang={lang} model={model} onLocked={onLocked} />
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}

function Landmark({ s, x, y, color, lang, model, onLocked }: { s: Spot; x: number; y: number; color: string; lang: Language; model: MapModel; onLocked: (s: Spot) => void }) {
  const done = s.stars > 0;
  const need = !s.open ? model.byId[s.tryFirst[0]] : undefined;
  const body = (
    <>
      {s.suggested && (
        <span className="school-anim mb-1 whitespace-nowrap rounded-full bg-[#ffcc3a] px-3 py-1 text-xs font-extrabold text-[#5c4300] shadow" style={{ animation: "map-bob 1.6s ease-in-out infinite" }}>
          📍 {tx(lang, "แนะนำต่อไป", "Suggested next")}
        </span>
      )}
      <span
        className="school-anim relative flex h-[88px] w-[88px] items-center justify-center rounded-[1.6rem] bg-white shadow-lg"
        style={{
          boxShadow: s.suggested ? `0 0 0 5px #ffcc3a, 0 0 24px #ffcc3a` : `0 0 0 4px ${done ? "#ffcc3a" : s.open ? color : "#cfd4df"}, 0 6px 12px rgb(0 0 0 / 0.15)`,
          animation: s.suggested ? "level-pulse 1.8s ease-in-out infinite" : undefined,
          filter: s.open ? undefined : "grayscale(0.8)",
        }}
      >
        <TopicPicture spot={s} className="h-14 w-14 text-5xl" />
        {done && (
          <span className="absolute -right-2 -top-2 text-2xl" aria-hidden>
            🚩
          </span>
        )}
        {!s.open && (
          <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-base shadow" aria-hidden>
            🔒
          </span>
        )}
        {s.members && s.open && (
          <span className="absolute -left-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-base shadow" aria-hidden>
            🎟️
          </span>
        )}
      </span>
      <span className="mt-1.5 block w-36 rounded-xl bg-white/90 px-2 py-1 text-center shadow-sm">
        <span className="line-clamp-2 block text-sm font-extrabold leading-tight text-navy">{s.label}</span>
        {s.played && <Stars n={s.stars} size="text-xs" lang={lang} />}
        {need && (
          <span className="block text-[11px] font-bold leading-tight text-muted">
            {tx(lang, `ต่อจาก ${need.icon} ${need.label}`, `After ${need.icon} ${need.label}`)}
          </span>
        )}
      </span>
    </>
  );
  const cls = "absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center active:scale-95";
  const style = { left: `clamp(76px, ${x}%, calc(100% - 76px))`, top: y };
  return s.open ? (
    <Link href={s.href} aria-label={spotAria(s, lang)} className={cls} style={style}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={() => onLocked(s)} aria-label={spotAria(s, lang)} className={cls} style={style}>
      {body}
    </button>
  );
}
