"use client";

// "Look!" photo cards and "Watch" video buttons for a level (media from public/school/media/<course>.json).
// Photos are stored with the site; videos play inside the app (youtube-nocookie.com) in a modal.
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { pauseNarration } from "@/lib/school/voice";
import { tx } from "@/lib/i18n";
import { embedUrl, licenceUrl, loadMedia, mediaUrl, type MediaPhoto, type MediaVideo, type TopicMedia } from "@/lib/school/media";

const subscribeOnline = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};
/** True while the device has a connection (videos need one; photos are part of the site). */
export const useOnline = () =>
  useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );

/** The small credit line every photo needs (author, licence, link to the file page). */
export function Credit({ p, ui }: { p: MediaPhoto; ui: "th" | "en" }) {
  const lic = licenceUrl(p.licence);
  return (
    <p className="mt-1.5 text-[11px] leading-snug text-muted">
      {tx(ui, "ภาพ: ", "Photo: ")}
      {p.author || tx(ui, "ไม่ทราบชื่อ", "unknown")} ·{" "}
      {lic ? (
        <a href={lic} target="_blank" rel="noopener noreferrer" className="underline">
          {p.licence}
        </a>
      ) : (
        p.licence
      )}{" "}
      ·{" "}
      <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
        Wikimedia Commons
      </a>
    </p>
  );
}

function Lightbox({ p, ui, onClose }: { p: MediaPhoto; ui: "th" | "en"; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const alt = ui === "th" && p.alt_th ? p.alt_th : p.alt_en;
  return (
    <div role="dialog" aria-modal="true" aria-label={alt} className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3" onClick={onClose}>
      <figure className="max-h-full w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mediaUrl(p.src)} alt={alt} className="mx-auto max-h-[78vh] w-auto rounded-2xl object-contain" />
        <figcaption className="mt-2 rounded-2xl bg-white p-3 text-navy">
          <p className="font-bold">{ui === "th" && p.caption_th ? p.caption_th : p.caption_en}</p>
          <Credit p={p} ui={ui} />
        </figcaption>
        <button type="button" onClick={onClose} className="mx-auto mt-3 block min-h-12 rounded-full bg-white px-6 font-extrabold text-navy">
          ✕ {tx(ui, "ปิด", "Close")}
        </button>
      </figure>
    </div>
  );
}

/** The in-app video player. Only youtube-nocookie.com, never a link out to YouTube. */
export function VideoModal({ v, ui, onClose }: { v: MediaVideo; ui: "th" | "en"; onClose: () => void }) {
  // the story voice must not talk over the video; the child presses ▶ to go on afterwards
  useEffect(() => pauseNarration(), []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div role="dialog" aria-modal="true" aria-label={v.title} className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3" onClick={onClose}>
      <div className="w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="relative w-full overflow-hidden rounded-2xl bg-black" style={{ paddingTop: "56.25%" }}>
          <iframe
            src={embedUrl(v.id)}
            title={v.title}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white p-3">
          <p className="min-w-0 text-sm text-navy">
            <span className="font-extrabold">{v.title}</span>
            <span className="text-muted"> · {v.channel}</span>
          </p>
          <button type="button" onClick={onClose} className="min-h-12 rounded-full bg-soft px-5 font-extrabold text-navy">
            ✕ {tx(ui, "ปิด", "Close")}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Photos and videos for one level. Renders nothing when the topic has no media. */
export default function LessonMedia({
  courseId,
  topicId,
  ui,
  color,
  videos: videosOn,
}: {
  courseId: string;
  topicId: string;
  ui: "th" | "en";
  color: string;
  /** The parent's "Videos in lessons" switch for this child. */
  videos: boolean;
}) {
  const [media, setMedia] = useState<TopicMedia | null>(null);
  const [big, setBig] = useState<MediaPhoto | null>(null);
  const [playing, setPlaying] = useState<MediaVideo | null>(null);
  const online = useOnline();
  useEffect(() => {
    let live = true;
    loadMedia(courseId).then((m) => live && setMedia(m[topicId] ?? null));
    return () => {
      live = false;
    };
  }, [courseId, topicId]);
  const photos = media?.photos ?? [];
  const videos = videosOn && online ? (media?.videos ?? []) : [];
  if (!photos.length && !videos.length) return null;
  return (
    <section className="mb-4 rounded-3xl bg-white p-4 shadow-sm" aria-label={tx(ui, "ดูภาพและวิดีโอ", "Look and watch")}>
      {photos.length > 0 && (
        <>
          <p className="mb-2 font-extrabold" style={{ color }}>
            👀 {tx(ui, "ดูสิ!", "Look!")}
          </p>
          <div className={`grid gap-3 ${photos.length > 1 ? "sm:grid-cols-2" : ""}`}>
            {photos.map((p) => (
              <figure key={p.src} className="min-w-0">
                <button
                  type="button"
                  onClick={() => setBig(p)}
                  className="block w-full overflow-hidden rounded-2xl bg-soft"
                  aria-label={tx(ui, `ขยายภาพ: ${p.alt_th ?? p.alt_en}`, `Enlarge picture: ${p.alt_en}`)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mediaUrl(p.src)}
                    alt={ui === "th" && p.alt_th ? p.alt_th : p.alt_en}
                    width={p.width}
                    height={p.height}
                    loading="lazy"
                    className="aspect-[4/3] h-auto w-full bg-white object-contain"
                  />
                </button>
                <figcaption className="mt-1.5 text-[15px] font-bold text-navy">
                  {ui === "th" && p.caption_th ? p.caption_th : p.caption_en}
                  <Credit p={p} ui={ui} />
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      )}
      {videos.length > 0 && (
        <div className={`flex flex-wrap gap-2 ${photos.length ? "mt-3" : ""}`}>
          {videos.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setPlaying(v)}
              className="flex min-h-14 max-w-full items-center gap-2 rounded-2xl px-5 text-left font-extrabold text-white shadow-md active:scale-[0.98]"
              style={{ background: color }}
            >
              <span aria-hidden>▶</span>
              <span className="min-w-0">
                {tx(ui, "ดูวิดีโอ", "Watch")}
                <span className="block truncate text-xs font-bold opacity-90">
                  {v.title.split(" | ")[0]}
                  {v.minutes ? ` · ${v.minutes} ${tx(ui, "นาที", "min")}` : ""}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
      {photos.length > 0 && (
        <p className="mt-2 text-right text-[11px] text-muted">
          <Link href="/school/credits" className="underline">
            {tx(ui, "เครดิตภาพ", "Picture credits")}
          </Link>
        </p>
      )}
      {big && <Lightbox p={big} ui={ui} onClose={() => setBig(null)} />}
      {playing && <VideoModal v={playing} ui={ui} onClose={() => setPlaying(null)} />}
    </section>
  );
}

/** Header button for a level: "📷 Photos · ▶️ Videos", visible from the first screen; opens the same panel. */
export function MediaButton({
  courseId,
  topicId,
  ui,
  color,
  videos: videosOn,
}: {
  courseId: string;
  topicId: string;
  ui: "th" | "en";
  color: string;
  videos: boolean;
}) {
  const [media, setMedia] = useState<TopicMedia | null>(null);
  const [open, setOpen] = useState(false);
  const online = useOnline();
  useEffect(() => {
    let live = true;
    loadMedia(courseId).then((m) => live && setMedia(m[topicId] ?? null));
    return () => {
      live = false;
    };
  }, [courseId, topicId]);
  const nPhotos = media?.photos?.length ?? 0;
  const nVideos = videosOn && online ? (media?.videos?.length ?? 0) : 0;
  if (!nPhotos && !nVideos) return null;
  const parts = [nPhotos ? `📷 ${tx(ui, "รูป", "Photos")}` : "", nVideos ? `▶️ ${tx(ui, "วิดีโอ", "Videos")}` : ""].filter(Boolean);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="min-h-12 rounded-full bg-white px-4 text-sm font-extrabold shadow-sm ring-2 active:scale-95 sm:text-base"
        style={{ color, ["--tw-ring-color" as string]: `${color}55` }}
      >
        {parts.join(" · ")}
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label={tx(ui, "ดูภาพและวิดีโอ", "Look and watch")}
          onClick={() => setOpen(false)}
        >
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#f6f7fb] p-3" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-11 min-w-11 rounded-full bg-white px-4 font-extrabold text-navy shadow-sm"
                aria-label={tx(ui, "ปิด", "Close")}
              >
                ✕
              </button>
            </div>
            <LessonMedia courseId={courseId} topicId={topicId} ui={ui} color={color} videos={videosOn} />
          </div>
        </div>
      )}
    </>
  );
}
