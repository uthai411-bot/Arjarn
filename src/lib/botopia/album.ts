// Botopia photo album: Style Studio photos, kept on this device only (per child profile, never uploaded
// or sent to a room). Photos are small JPEGs; the album keeps the newest few so storage stays small.

import { getActiveProfileId } from "@/lib/storage";
import { storageKey } from "@/lib/mode";

export const ALBUM_MAX = 12;

export interface Photo {
  id: string;
  /** a data:image/jpeg URL */
  src: string;
  at: number;
}

const key = () => storageKey(`ajarn.botopia.album.v1.${getActiveProfileId() ?? "guest"}`);

export function loadAlbum(): Photo[] {
  if (typeof window === "undefined") return [];
  try {
    const v = JSON.parse(window.localStorage.getItem(key()) ?? "[]");
    return Array.isArray(v) ? v.filter((p) => p && typeof p.src === "string" && p.src.startsWith("data:image/jpeg") && typeof p.id === "string") : [];
  } catch {
    return [];
  }
}

function store(list: Photo[]): boolean {
  // if the device is full, drop the oldest photos until it fits
  for (let n = list.length; n > 0; n--) {
    try {
      window.localStorage.setItem(key(), JSON.stringify(list.slice(0, n)));
      return n === list.length;
    } catch {
      /* too big: try with fewer */
    }
  }
  return false;
}

/** Adds a photo (newest first). False when the device had no room for it. */
export function addPhoto(src: string): boolean {
  if (!src.startsWith("data:image/jpeg")) return false;
  const list = [{ id: `p${Date.now().toString(36)}`, src, at: Date.now() }, ...loadAlbum()].slice(0, ALBUM_MAX);
  return store(list);
}

export function deletePhoto(id: string) {
  store(loadAlbum().filter((p) => p.id !== id));
  if (!loadAlbum().length) window.localStorage.removeItem(key());
}
