// Dream Jobs City badges (shown on the Trophies wall with every other Botopia badge). Made from the job
// list, so a new job gets its badges with no code. Fixed rules, never random, never bought.

import { JOBS } from "./jobs.ts";

export const BOOK_GOAL = 10;

export const JOB_BADGES: Array<{ id: string; name: string; how: string; color: string }> = [
  ...JOBS.flatMap((j) => [
    { id: `job-${j.id}-first`, name: `First ${j.name} Case`, how: `Finish your first case in the ${j.district}`, color: j.color },
    { id: `job-${j.id}-pro`, name: `${j.district} Pro`, how: `Finish 6 cases in the ${j.district}`, color: j.color },
    { id: `job-${j.id}-expert`, name: `${j.name} Expert`, how: `Finish all ${j.cases.length} cases in the ${j.district}`, color: j.color },
    { id: `job-${j.id}-legend`, name: `${j.name} Legend`, how: `Get 27 stars in the ${j.district}`, color: "#d4a017" },
  ]),
  { id: "job-fair", name: "Career Fair Explorer", how: "Try a taster case from every job at the Career Fair", color: "#ff8a1f" },
  { id: "job-book", name: "Discovery Collector", how: `Collect ${BOOK_GOAL} pages in the Discovery Book`, color: "#12a689" },
];
