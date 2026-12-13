# Brief add-on: Grade 11 (ม.5) courses

Use `COURSE-BRIEF.md` with `G10-BRIEF.md`, with these changes. Where they differ, this file wins.

## Models
- Same subject and track at Grade 10: `public/school/g10-<track>-<subject>.json` (Thai and Social: `g10-thai`,
  `g10-social`). No Grade 10 counterpart (Economics, ToK, AP US History, AP English Language, …): use the closest
  Grade 10 course as the model for shape. Build on Grade 10; do not re-teach it.
- This is year 1 of a two-year course (AS / DP1 / ม.5): cover the first year only, at full exam depth.
  Grade 12 will cover the rest. AP courses are one year: cover the whole AP course.

## Shape
- 4–5 units, 14–16 topics. Lessons 550–900 words. Practice per topic: **12** for maths, further maths, sciences,
  English/literature; **8** for CS, economics, ToK, history, Thai, social. Check: 2 new questions.
  Maths, science and English: ≥ 3 worked examples. Cast ages 16–17.
- `standard`: name the syllabus (e.g. "AS 9709: …", "IB DP: …", "AP Calculus AB: …", "สสวท. <วิชา> ม.5: …") and a
  plain statement; no invented codes. Thai IPST courses and `g11-thai` are written in Thai.
- Commit message "School G11: <course title> (<n> topics)" ending
  `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Videos (required, the parent asked for them)
- Also write `public/school/media/<id>.json` with **one teaching video per topic** wherever a good one exists
  (rules and format: `scripts/verify-media.mjs`, existing overlays). Only channels on the trusted list; confirm each
  id through YouTube oEmbed and store the returned title and author_name; `checked` is today's date. Never guess an id.
  Prefer a video that matches the topic and level; leave the topic without one rather than use a poor match.
- Videos only, no photos. Send no personal details in requests; User-Agent "BotopiaMediaBot/1.0".
- `node scripts/verify-media.mjs` must pass; then `git checkout -- public/school/media/index.json` and commit
  your three files (course, map, media).

## Choice options
The correct option must not stand out by length or detail: keep options similar in length, and make the correct one
the longest in no more than about a third of a topic's choice questions.
