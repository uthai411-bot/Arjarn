// Shared structural checks for Grade 5–12 levels (used by verify-code-levels / verify-puzzle-levels).

export function lineOk(line) {
  return line && typeof line.en === "string" && line.en.trim() && typeof line.th === "string" && line.th.trim();
}

/** Problems common to every island kind: ids, 5 levels, rising difficulty, boss last, bilingual text. */
export function islandProblems(gradeId, island, levelIds) {
  const p = [];
  const at = `${gradeId}/${island.id}`;
  if (!island.id.startsWith(gradeId + "-")) p.push(`${at}: island id must start with "${gradeId}-"`);
  if (!lineOk(island.title) || !lineOk(island.skill)) p.push(`${at}: title/skill must have en and th`);
  if (island.levels.length !== 5) p.push(`${at}: has ${island.levels.length} levels, expected 5`);
  let prev = 0;
  island.levels.forEach((lvl, i) => {
    const id = lvl.id ?? lvl.level?.id;
    if (!id?.startsWith(gradeId + "-")) p.push(`${at}: level id ${id} must start with "${gradeId}-"`);
    if (levelIds.has(id)) p.push(`${at}: duplicate level id ${id}`);
    levelIds.add(id);
    if (lvl.difficulty < prev) p.push(`${id}: difficulty goes down`);
    prev = lvl.difficulty;
    const last = i === island.levels.length - 1;
    if (last && (!lvl.boss || lvl.difficulty !== 5)) p.push(`${id}: last level must be a difficulty-5 boss`);
    if (!last && lvl.boss) p.push(`${id}: only the last level is a boss`);
    for (const k of ["title", "intro", "win", "lesson"]) if (!lineOk(lvl[k])) p.push(`${id}: ${k} needs en and th`);
    if (lvl.learn) {
      if (!lineOk(lvl.learn.title)) p.push(`${id}: learn.title needs en and th`);
      if (!lvl.learn.points?.length || !lvl.learn.points.every(lineOk)) p.push(`${id}: learn.points need en and th`);
    }
  });
  return p;
}
