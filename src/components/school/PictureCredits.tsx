"use client";

// /school/credits: who made every photo in Botopia School lessons, and under which licence
// (CC BY and CC BY-SA ask for this credit; public-domain pictures are listed too, as thanks).
import { useEffect, useState } from "react";
import { SCHOOL_HREF, courseTitle, findCourse, gradeLabel } from "@/lib/school/catalog";
import { tx } from "@/lib/i18n";
import { loadMedia, loadMediaIndex, mediaUrl, type MediaPhoto } from "@/lib/school/media";
import { Credit } from "./LessonMedia";
import { Page, useSchool } from "./shared";

export default function PictureCredits() {
  const { lang: ui, ready } = useSchool();
  const [list, setList] = useState<{ courseId: string; photos: MediaPhoto[] }[] | null>(null);
  useEffect(() => {
    let live = true;
    (async () => {
      const idx = await loadMediaIndex();
      const out: { courseId: string; photos: MediaPhoto[] }[] = [];
      for (const id of Object.keys(idx.courses)) {
        const m = await loadMedia(id);
        const photos = Object.values(m).flatMap((t) => t.photos ?? []);
        if (photos.length) out.push({ courseId: id, photos });
      }
      if (live) setList(out);
    })();
    return () => {
      live = false;
    };
  }, []);
  if (!ready) return null;
  return (
    <Page back={SCHOOL_HREF} backLabel={tx(ui, "กลับไปที่โรงเรียน", "Back to school")} title={tx(ui, "เครดิตภาพ", "Picture credits")}>
      <p className="mb-4 rounded-3xl bg-white p-5 text-[15px] text-navy shadow-sm">
        {tx(
          ui,
          "ภาพถ่ายในบทเรียนมาจาก Wikimedia Commons ใช้ตามสัญญาอนุญาตเสรีของเจ้าของภาพ (สาธารณสมบัติ, CC0, CC BY, CC BY-SA) ขอบคุณช่างภาพทุกคน! กดชื่อสัญญาอนุญาตหรือ Wikimedia Commons เพื่อดูรายละเอียด",
          "The photos in the lessons come from Wikimedia Commons and are used under their makers' free licences (public domain, CC0, CC BY, CC BY-SA). Thank you to every photographer! Tap a licence or Wikimedia Commons for details.",
        )}
      </p>
      {!list ? (
        <p className="text-muted">{tx(ui, "กำลังโหลด…", "Loading…")}</p>
      ) : (
        list.map(({ courseId, photos }) => {
          const c = findCourse(courseId);
          return (
            <section key={courseId} className="mb-4 rounded-3xl bg-white p-4 shadow-sm">
              <h2 className="mb-2 font-extrabold text-navy">{c ? `${gradeLabel(c.grade, ui)} · ${courseTitle(c, ui)}` : courseId}</h2>
              <ul className="space-y-2">
                {photos.map((p) => (
                  <li key={p.src} className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={mediaUrl(p.src)} alt="" loading="lazy" className="h-12 w-16 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0 text-sm text-navy">
                      <p className="font-bold">{ui === "th" && p.caption_th ? p.caption_th : p.caption_en}</p>
                      <Credit p={p} ui={ui} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </Page>
  );
}
