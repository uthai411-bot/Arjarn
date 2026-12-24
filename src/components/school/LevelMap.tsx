"use client";

import { useEffect, useMemo, useState } from "react";
import type { Course } from "@/lib/school/catalog";
import type { Band } from "@/lib/school/game";
import { type CourseMap, loadMap } from "@/lib/school/map";
import type { TopicResult } from "@/lib/school/progress";
import type { CourseContent } from "@/lib/school/types";
import { useAccess } from "@/lib/account/access";
import { tx } from "@/lib/i18n";
import type { Language } from "@/types";
import AgentMap from "./map/AgentMap";
import ExplorerMap from "./map/ExplorerMap";
import LittleMap from "./map/LittleMap";
import TopicGrid from "./map/TopicGrid";
import { type Spot, TryFirstSheet, buildModel } from "./map/common";

/**
 * The course map, one design per age band: a picture-book island path (G1–2), an adventure world map
 * (G3–4), a mission board (G5–6) and a clean topic grid (G7–12). Every topic shows a picture and a short
 * label (public/school/map/<course>.json); topics are open unless they truly build on another one.
 * `uiLang` (the child's language) drives the chrome; unit and topic titles keep content.lang.
 */
export default function LevelMap({ uiLang, course, content, results, band, openAll }: {
  uiLang: Language;
  course: Course;
  content: CourseContent;
  results: Record<string, TopicResult>;
  band: Band;
  openAll?: boolean;
}) {
  const [map, setMap] = useState<CourseMap | null | undefined>(undefined);
  const [sheet, setSheet] = useState<Spot | null>(null);
  const access = useAccess();
  useEffect(() => {
    let live = true;
    loadMap(course.id).then((m) => live && setMap(m));
    return () => {
      live = false;
    };
  }, [course.id]);
  const model = useMemo(
    () => (map === undefined ? null : buildModel({ course, content, map, results, band, uiLang, access, openAll })),
    [course, content, map, results, band, uiLang, access, openAll],
  );

  if (!model) return <p className="p-6 text-center text-muted">{tx(uiLang, "กำลังโหลดแผนที่…", "Loading the map…")}</p>;
  const props = { model, course, content, lang: uiLang, onLocked: setSheet };
  return (
    <>
      {band === "little" ? <LittleMap {...props} /> : band === "explorer" ? <ExplorerMap {...props} /> : band === "agent" ? <AgentMap {...props} /> : <TopicGrid model={model} course={course} content={content} lang={uiLang} results={results} />}
      {sheet && <TryFirstSheet spot={sheet} model={model} course={course} lang={uiLang} onClose={() => setSheet(null)} />}
    </>
  );
}
