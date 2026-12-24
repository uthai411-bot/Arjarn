// Botopia School media: real photos (Wikimedia Commons, stored with the site) and short videos from
// trusted channels (played in the app through youtube-nocookie.com). Course files stay untouched:
// media lives in overlay files, public/school/media/<courseId>.json, keyed by topic id. A course
// without an overlay simply shows no media. scripts/verify-media.mjs checks every overlay.
import type { Profile } from "@/types";
import { aiBase } from "./ai-base";
import { getMode } from "@/lib/mode";
import { loadProfiles, saveProfile } from "@/lib/storage";
import { schedule as syncSoon } from "@/lib/account/sync";

export interface MediaPhoto {
  /** Path relative to the media base, e.g. "g2-science/t08-ammonite.webp" (never an absolute URL). */
  src: string;
  alt_en: string;
  alt_th?: string;
  caption_en: string;
  caption_th?: string;
  /** Who made the picture (from its Commons page). */
  author: string;
  /** "CC BY-SA 4.0", "CC BY 2.0", "CC0", "Public domain" ... */
  licence: string;
  /** The file page on Wikimedia Commons. */
  sourceUrl: string;
  width?: number;
  height?: number;
}

export interface MediaVideo {
  /** YouTube video id (11 characters). */
  id: string;
  /** Title and channel as YouTube's oEmbed reported them on `checked`. */
  title: string;
  channel: string;
  minutes?: number;
  /** Date the video was checked (YYYY-MM-DD). */
  checked: string;
}

export interface TopicMedia {
  photos?: MediaPhoto[];
  videos?: MediaVideo[];
}

export type CourseMedia = Record<string, TopicMedia>;

/** Which courses have an overlay, written by verify:media. */
export interface MediaIndex {
  courses: Record<string, { photos: number; videos: number; topics: number }>;
}

// One base for every photo, so the pictures can move (e.g. to a Cloudflare R2 bucket on
// media.botopia.samud.ai) by setting NEXT_PUBLIC_MEDIA_BASE at build time; see docs/cloudflare.md.
const BASE = (process.env.NEXT_PUBLIC_MEDIA_BASE || "/school/media/img/").replace(/\/?$/, "/");

/** The URL of a photo stored under the media base. */
export const mediaUrl = (path: string) => BASE + path.replace(/^\/+/, "");

/** The in-app player: privacy-enhanced mode, no related videos from other channels at the end. */
export const embedUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1&playsinline=1&iv_load_policy=3`;

/** The deed page of a Creative Commons licence ("CC BY-SA 4.0" → creativecommons.org/licenses/by-sa/4.0/). */
export function licenceUrl(licence: string): string | null {
  const m = /^CC (BY(?:-SA)?) (\d\.\d)/i.exec(licence.trim());
  if (m) return `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/`;
  if (/^CC0/i.test(licence)) return "https://creativecommons.org/publicdomain/zero/1.0/";
  return null;
}

const cache = new Map<string, Promise<CourseMedia>>();
export function loadMedia(courseId: string): Promise<CourseMedia> {
  let p = cache.get(courseId);
  if (!p) {
    p = fetch(`/school/media/${aiBase(courseId)}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<CourseMedia>) : {}))
      .catch(() => ({}));
    cache.set(courseId, p);
  }
  return p;
}

let indexP: Promise<MediaIndex> | null = null;
export function loadMediaIndex(): Promise<MediaIndex> {
  indexP ??= fetch("/school/media/index.json")
    .then((r) => (r.ok ? (r.json() as Promise<MediaIndex>) : { courses: {} }))
    .catch(() => ({ courses: {} }));
  return indexP;
}

/** "Videos in lessons": on unless a parent switched it off for this child. */
export const videosAllowed = (p: Profile | null | undefined) => p?.lessonVideos !== false;

/** Parent area only (the server refuses this value from a child's own device). */
export function setVideosAllowed(profileId: string, on: boolean) {
  const p = loadProfiles().find((x) => x.id === profileId);
  if (!p) return;
  const next: Profile = { ...p };
  if (on) delete next.lessonVideos;
  else next.lessonVideos = false;
  saveProfile(next);
  if (getMode() === "real") syncSoon(300);
}
