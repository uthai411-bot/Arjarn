# Brief add-on: Grade 10 (ม.4) courses

Use `COURSE-BRIEF.md` (written for Grades 7–9) with these Grade 10 changes. Where they differ, this file wins.

## Models
- Same subject one grade lower: `public/school/g9-<family>.json` (g9-math, g9-english, g9-science, g9-computing,
  g9-thai, g9-social). Read at least 3 whole topics and the whole topic list. Do not repeat Grade 9 content as new
  teaching: build on it (a short recap inside a lesson is fine).
- IGCSE is a two-year course. Grade 9 covered year 1 (see the g9 course's topic list); your Grade 10 course covers
  the **rest of the named syllabus** so that, together with Grade 9, the whole syllabus is covered, plus exam-style
  practice. Courses with no Grade 9 counterpart (0606 Additional Maths, 0475 Literature, single sciences that were
  combined at Grade 9) cover the whole syllabus at exam depth, leaning on Grade 9 for basics.
- Map overlay model: `public/school/map/g9-<family>.json` (rules: `verifyMaps` in `scripts/verify-school.mjs`).

## Shape
- 4–5 units, **14–16 topics** (verifier allows 10–20).
- Lesson: 8–12 blocks, **500–850 words** (verifier warns below 450), proper exam terminology. Maths, science and
  English (incl. Literature): **≥ 3 worked examples** per lesson (separate `example` blocks or one with clearly
  separated parts — follow the g9 model).
- Practice: **Maths, Additional Maths, Biology, Chemistry, Physics, English Language and Literature: exactly 12
  per topic** (easiest first, building to exam-style questions; mixed kinds where the subject allows).
  Computer Science, Thai and Social Studies: 8 per topic. Check: exactly 2 new questions.
- Cast: girl, boy and an animal/robot friend, ages 15–16.
- `standard`: "IGCSE 0580: …", "IGCSE 0606: …", "IGCSE 0500: …", "IGCSE 0475: …", "IGCSE 0610: …",
  "IGCSE 0620: …", "IGCSE 0625: …", "IGCSE 0478: …" + a plain statement (no invented sub-numbers if unsure).
  Thai: "หลักสูตรแกนกลางฯ ท x.x ม.4–6: …". Social: "Thai core curriculum ส x.x M.4–6: …".
- Voice: upper-secondary, respectful, exam-ready; episodes stay fun (game world) but never childish.
- Calculator allowed in Grade 10 maths/science, but keep numbers tidy; give π as 3.142 or "use the π button" and
  make `check` expressions use the same value (math.pi if "π button"). Round answers as IGCSE does (3 s.f. unless
  stated) and say the rounding in the question; `value` must match that rounding.
- Money: Thai baht (฿).

## Map overlay (required)
Write `public/school/map/<id>.json` like the g9 model: every unit a `land` + one emoji `icon`; every topic an
emoji `icon`, a short `label` (≤ the length the verifier allows) and real `needs` prerequisites (earlier topics only).

## Worktree, verify, commit
- You run in your own git worktree (ROOT = your current working directory). Write only
  `public/school/<id>.json` and `public/school/map/<id>.json` (plus scratch scripts in your scratch folder).
- `node scripts/verify-school.mjs <id>` must print `✓ <id>` with no errors and no warnings, and the map check for
  your course must be clean.
- Then restore the generated index (`git checkout -- public/school/index.json`), and commit only your two files:
  `git add public/school/<id>.json public/school/map/<id>.json` and
  `git commit -m "School G10: <course title> (<n> topics)"` with the line
  `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` at the end of the message. No push, no other git commands
  that change history.

## US track (g10-us-*) and Thai IPST track (g10-th-*)
- There is no Grade 9 course in the same track: use `g9-<family>` as the model and prior knowledge
  (`g9-math`, `g9-english`, `g9-science`, `g9-computing`, `g9-social`). Cover the whole named course.
- Practice per topic: **12** for Algebra II, English 10, US Chemistry, Thai maths, physics, chemistry and biology;
  **8** for AP CSP and AP World History. Maths, science and English lessons: ≥ 3 worked examples.
- US `standard`: "US Algebra II: …", "US English 10: …", "US Chemistry: …", "AP CSP: …", "AP World History: …"
  (plain statement; no invented standard codes). US units may use lb/ft where natural, otherwise SI.
- Thai IPST track: **everything a child reads is in Thai** (lesson, episode, practice, answers shown), with the
  English term in brackets for key vocabulary. Follow หลักสูตร สสวท. / หลักสูตรแกนกลางฯ 2551 (ฉบับปรับปรุง 2560),
  ม.4 รายวิชาเพิ่มเติม. `standard`: "สสวท. <วิชา> ม.4: …". Do not invent ผลการเรียนรู้ numbers.
  Model an existing Thai-language course for how Thai text answers are checked (`g9-thai`).
