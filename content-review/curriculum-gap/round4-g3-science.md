# Round 4 (harder) - g3-science

Brief: BRIEF8. Only `levels[2].practice` of public/school/g3-science.json was edited (CRLF and 2-space JSON kept).

## g3-science
- Topics rewritten: 23 of 23.
- Questions changed: 188 of 433 (about 43%). Same question count and ids per topic; same kinds where possible (a few recall `word` and one-step `number` questions became `choice` or multi-step `number`).
- Kinds of challenge added:
  - Multi-step word problems with a trap (units, two groups, a step in the middle): sorting counts, pond and beach surveys, force totals with several pushes and pulls, pendulum and ramp rates, rainfall totals and means.
  - Explain-why and best-reply questions (why a key question is poor, why a reserve helps, why a thermometer in the sun misleads).
  - Fair-test design and predictions (salt water freezing, open and covered bowls, pendulum string length, ball timing).
  - Evidence, claim and conclusion (what data would support a claim, before-and-after litter counts).
  - Following a key or a circuit fault step by step, spotting a mistake in an explanation.
  - Mixing with earlier topics (sound and thunder distance, water cycle and rain, forces and pendulums, states of matter in water).
- Left alone: all questions that use a `table` or `figure` (they would lose their data), and Round 4 questions that were already multi-step or reasoning (about 55% of the set), so the round keeps one- and two-step items.
- Checks: `npm run -s verify:school -- g3-science` passes; `node scripts/verify-spoken.mjs g3-science` 0 errors (1 existing cast warning).
- Doubts: mostly small; a few topic facts assumed from the earlier text (mantle 2900 km and crust 30 km are rounded "about" values; Venus-style facts were not added).
