"use client";

// Shared pieces of the four course maps: the per-topic model (picture, short label, stars, open or
// waiting on a real prerequisite, suggested next), the topic picture, stars and the "Try … first" sheet.
import Link from "next/link";
import { type Course, TEACHERS, topicHref } from "@/lib/school/catalog";
import { type Band, missingNeeds, stars } from "@/lib/school/game";
import { type CourseMap, FAMILY_ICON, LANDS, type Land, needsOf } from "@/lib/school/map";
import type { TopicResult } from "@/lib/school/progress";
import type { CourseContent, RichText } from "@/lib/school/types";
import type { Access } from "@/lib/account/membership";
import { can } from "@/lib/account/membership";
import { tx } from "@/lib/i18n";
import type { Language } from "@/types";

/** One topic on the map. */
export interface Spot {
  id: string;
  /** 0-based position in the course. */
  index: number;
  unit: number;
  title: RichText;
  quest?: string;
  icon: string;
  img?: string;
  /** Short label under the button (full title inside the level). */
  label: string;
  stars: number;
  played: boolean;
  open: boolean;
  /** Earlier topics this one builds on. */
  needs: string[];
  /** For a locked topic: open topics to try first (prerequisites, followed back to ones that are open). */
  tryFirst: string[];
  /** Outside the family's plan (membership on): the level shows the gentle members card. */
  members: boolean;
  suggested: boolean;
  href: string;
}

export interface MapUnit {
  id: string;
  title: RichText;
  icon: string;
  land: Land;
  spots: Spot[];
}

export interface MapModel {
  units: MapUnit[];
  byId: Record<string, Spot>;
  suggested: Spot | null;
}

/** Plain text of a rich-text title (no ** or __ marks), for labels and aria-labels. */
export const plain = (t: string) => t.replace(/\*\*|__|\[\[|\]\]/g, "").replace(/\s+/g, " ").trim();

export function buildModel(opts: {
  course: Course;
  content: CourseContent;
  map: CourseMap | null;
  results: Record<string, TopicResult>;
  band: Band;
  uiLang: Language;
  access: Access | null;
  openAll?: boolean;
}): MapModel {
  const { course, content, map, results, band, uiLang, access, openAll } = opts;
  const byId: Record<string, Spot> = {};
  let index = 0;
  // Never a mix of Thai and English names on one map: Thai ones only when every topic has one.
  const allThai = content.units.every((u) => u.topics.every((t) => map?.topics[t.id]?.labelTh));
  const units: MapUnit[] = content.units.map((u, ui) => {
    const ua = map?.units?.[u.id];
    const spots = u.topics.map((t) => {
      const art = map?.topics[t.id] ?? {};
      const needs = needsOf(map, content, t.id);
      const missing = missingNeeds(band, t.id, results, needs, openAll);
      const label = (uiLang === "th" && allThai && art.labelTh) || art.label || plain(t.title);
      const s: Spot = {
        id: t.id,
        index,
        unit: ui,
        title: t.title,
        quest: t.quest,
        icon: art.icon || FAMILY_ICON[course.family],
        img: art.img,
        label,
        stars: stars(results[t.id]),
        played: !!results[t.id],
        open: missing.length === 0,
        needs,
        tryFirst: missing,
        members: !can(access, { kind: "school", course: course.id, level: index }),
        suggested: false,
        href: topicHref(course.id, t.id),
      };
      index++;
      byId[t.id] = s;
      return s;
    });
    return { id: u.id, title: u.title, icon: ua?.icon || FAMILY_ICON[course.family], land: ua?.land ?? LANDS[(ui * 7 + course.grade) % LANDS.length], spots };
  });
  // A locked topic's "try first" list: follow prerequisites back until each one is open.
  for (const s of Object.values(byId)) {
    if (s.open) continue;
    const out: string[] = [];
    const seen = new Set<string>();
    const walk = (id: string) => {
      if (seen.has(id)) return;
      seen.add(id);
      const n = byId[id];
      if (!n) return;
      if (n.open) out.push(id);
      else n.tryFirst.forEach(walk);
    };
    s.tryFirst.forEach(walk);
    s.tryFirst = out;
  }
  // Suggested next: the first open level without a star (a glow, never forced).
  const suggested = Object.values(byId).find((s) => s.open && !s.members && s.stars === 0) ?? null;
  if (suggested) suggested.suggested = true;
  return { units, byId, suggested };
}

/** The topic's picture: custom sticker art when the overlay has it, else its emoji. */
export function TopicPicture({ spot, className = "" }: { spot: Pick<Spot, "icon" | "img">; className?: string }) {
  if (spot.img)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={spot.img} alt="" className={`object-contain ${className}`} draggable={false} />;
  return (
    <span className={`inline-flex items-center justify-center leading-none ${className}`} aria-hidden>
      {spot.icon}
    </span>
  );
}

export function Stars({ n, size = "text-sm", lang, dim = false }: { n: number; size?: string; lang: Language; dim?: boolean }) {
  return (
    <span className={`${size} whitespace-nowrap leading-none tracking-tight`} aria-label={tx(lang, `${n} จาก 3 ดาว`, `${n} of 3 stars`)}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={i < n ? undefined : { filter: `grayscale(1) opacity(${dim ? 0.5 : 0.3})` }}>
          ⭐
        </span>
      ))}
    </span>
  );
}

/** Words for a spot, for screen readers. */
export function spotAria(s: Spot, lang: Language): string {
  const bits = [s.label];
  if (s.played) bits.push(tx(lang, `${s.stars} ดาว`, `${s.stars} stars`));
  if (!s.open) bits.push(tx(lang, "ต้องลองด่านอื่นก่อน", "try another level first"));
  else if (s.suggested) bits.push(tx(lang, "แนะนำต่อไป", "suggested next"));
  if (s.members) bits.push(tx(lang, "สำหรับสมาชิก", "for members"));
  return bits.join(", ");
}

/** "Try ➕ Addition first": shown when a child taps a topic that builds on one they haven't done yet. */
export function TryFirstSheet({ spot, model, course, lang, onClose }: { spot: Spot; model: MapModel; course: Course; lang: Language; onClose: () => void }) {
  const color = TEACHERS[course.family].color;
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-navy/40 p-3 sm:items-center" onClick={onClose} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={tx(lang, `${spot.label}: ลองด่านนี้ก่อน`, `${spot.label}: try this first`)}
        className="school-anim w-full max-w-md rounded-[2rem] bg-white p-6 text-center shadow-2xl"
        style={{ animation: "story-in 0.25s ease-out" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full text-5xl" style={{ background: `${color}1f` }}>
          <TopicPicture spot={spot} className="h-16 w-16 text-5xl" />
          <span className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg shadow" aria-hidden>
            🔒
          </span>
        </div>
        <p className="mt-3 text-xl font-extrabold text-navy">{spot.label}</p>
        <p className="mt-1 font-bold text-muted">{tx(lang, "ด่านนี้ต่อยอดจากด่านอื่น ลองด่านนี้ก่อนนะ", "This one builds on another level. Try this first:")}</p>
        <div className="mt-4 flex flex-col gap-2">
          {spot.tryFirst.map((id) => {
            const n = model.byId[id];
            return (
              <Link key={id} href={n.href} className="flex min-h-14 items-center justify-center gap-3 rounded-2xl px-5 text-lg font-extrabold text-white shadow-md active:scale-[0.98]" style={{ background: color }}>
                <TopicPicture spot={n} className="h-8 w-8 text-2xl" />
                {tx(lang, `ลอง ${n.label} ก่อน`, `Try ${n.label} first`)}
              </Link>
            );
          })}
        </div>
        <button type="button" onClick={onClose} className="mt-3 min-h-12 w-full rounded-2xl font-extrabold text-muted">
          {tx(lang, "ไว้ทีหลัง", "Maybe later")}
        </button>
      </div>
    </div>
  );
}

/** The labels of the topics a spot builds on, e.g. "➕ 2-digit sums". */
export const needLabels = (s: Spot, model: MapModel) => s.needs.map((id) => model.byId[id]).filter(Boolean);
