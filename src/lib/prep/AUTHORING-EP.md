# English Program (EP) track — authoring guide

The EP track prepares Grade 4–6 children for the M.1 entrance tests of Satit English-medium
programmes (e.g. สาธิตประสานมิตร Trilingual/SPIP, สาธิตปทุมวัน EPTS, สาธิตเกษตร IP). Subjects:
`ep-math`, `ep-science`, `ep-english`. **Everything is in English**: stems, options, passages,
solutions, traps and lessons.

Read `AUTHORING.md` first — every rule there applies here too (original questions only, one
right answer, distractors from real mistakes, `trap`, step solutions, child-appropriate,
no calculator, answer balance, no option letters in solutions, no length give-away, duplicate
and near-duplicate checks, blind review, levels by set number, difficulty mix). This file only
lists what is different.

Checker: `npm run verify:prep -- ep-math [set numbers]` (likewise `ep-science`, `ep-english`).
Blind paper: `node scripts/prep-blind.mjs ep-math 7`.

## Evidence (style and scope only)

- SPIP (Satit Prasarnmit International Programme) Year 8 entry: Maths, English, Science; Maths
  and Science follow Cambridge Primary / Lower Secondary Checkpoint style; English at Cambridge
  PET (B1) level; pass marks above 60–70%.
- สาธิตประสานมิตร Trilingual: Math 60 min and Science 60 min papers, bilingual.
- สาธิตปทุมวัน EPTS: regular papers plus an English paper that counts double.
- Tutor-school EP mocks: reading/signs ~30%, conversation ~27%, grammar ~27%, vocabulary ~17%.
Our format is auto-marked (multiple choice + numeric answers): no writing, listening or interview.

## Language and solutions

- Clear, child-friendly English (CEFR A2–B1 wording even in Math/Science). Short sentences.
  Define any word a Thai Grade 6 child may not know inside the stem, e.g. "the *perimeter*
  (distance all the way round)".
- British or American spelling — pick British (colour, metre, centimetre) and stay consistent.
- Units: cm, m, km, g, kg, ml, l, °C, minutes; money in baht (e.g. "450 baht").
- Solutions: 2–6 English steps, one idea each, ending with `Answer: **…**` (the answer itself,
  never a letter). Traps in English: "Common mistake: …".
- Thai names and Thai settings are welcome (Thai children are the audience), mixed with some
  international names and settings.

## Lessons (topics.json)

One `PrepTopic` per topic id, in the order listed below, `subject` = the EP subject id.
`title.en` is the English title; `title.th` the Thai name of the topic. Points, examples and
tips in English; the first time a key term appears, add the Thai term in brackets, e.g.
"the denominator (ตัวส่วน)". 4–7 points, 2 worked examples with steps, 2–4 tips.

## ep-math — 30 questions, 60 minutes

Questions 1–24: four-option choice. Questions 25–30: `kind: "number"` short answers (single
number; fractions as a/b). `check`/`value` exactly as in AUTHORING.md (Python, text values
allowed for choice questions). Fraction notation `[[3/4]]` works as before; π = 22/7 unless the
stem says 3.14.

Blueprint (±1), levels 2–3: numbers & operations 5 · fractions/decimals/percent 7 ·
ratio & proportion 2 · algebra/equations 3 · geometry & measurement 7 · coordinates 1 ·
data & probability 2 · patterns & logic 3.
**Level 1 (sets 1–20)** blueprint: numbers 6 · fractions/decimals/percent 7 · ratio 1 ·
equations 1 · geometry & measurement 8 · coordinates 1 · data & probability 2 · patterns &
logic 4; percent, ratio, equations, circles and probability at most 4 in total, difficulty 1–2.
Groups → topic ids: numbers = whole-numbers, order-of-operations, factors-multiples;
fractions/decimals/percent = fractions, fraction-problems, decimals, percent; ratio =
ratio-proportion; equations = equations; geometry & measurement = angles-lines,
triangles-polygons, area-perimeter, circles, volume-capacity, measurement-units;
coordinates = coordinates; data & probability = data-graphs, probability; patterns & logic =
patterns-sequences, logic-counting.
Q25–30 (numeric) are a mixed section at the end, any topic; they need `check` (and `value`
is optional). About 1 in 5 questions should be a Singapore/Cambridge-style multi-step word
problem — mark them `"multiStep": true` (≥ 5 per paper at levels 2–3, ≥ 3 at level 1).

Conventions (keep all 100 papers consistent):
- Times as text values `"7:36 a.m."` / `"12:35 p.m."`; coordinates `"(3, 5)"`.
- `figureAlt` in English. Name points/towns P, Q, R, S… (never A–D, which are option labels),
  and never write "option a / answer b" in solutions.
- British terms: trapezium, dice, metre. Thai titles for the new topics: `coordinates` =
  "พิกัดและคู่อันดับ", `probability` = "ความน่าจะเป็น".
- Beyond the Thai syllabus, allowed when defined in the stem: squares/cubes of small numbers
  (3², 2³), "BIDMAS" order, simple probability as a fraction, parallel-line angle names
  (corresponding, alternate — level 3 only).

Topic ids: all 18 math ids from AUTHORING.md, plus:

| topic id | grade | scope |
|---|---|---|
| `coordinates` | 6 | reading/plotting points in the first quadrant, shapes on a grid, translations |
| `probability` | 6 | likelihood words (impossible … certain), simple chance as a fraction |

(`topics.json` therefore has 20 topics, in the AUTHORING.md order with these two last.)

## ep-science — 40 questions, 50 minutes

All four-option choice. Blueprint (±2): life 12 · matter 8 · physical 10 · earth & space 6 ·
investigation 4, in that section order, easy → hard inside each. At least **12** questions
marked `"process": true` (variables, fair tests, predictions, reading tables/graphs,
conclusions — Cambridge "Thinking and Working Scientifically" style). Topic ids: the 22 science
ids from AUTHORING.md. The science-accuracy list in AUTHORING.md applies. Use correct English
scientific vocabulary (photosynthesis, condensation, conductor, friction, orbit …) and explain
harder words in the stem.

Details (from the pilot — follow them in every paper):
- Topic coverage: 22 topics in 40 slots, so every topic appears at least once and the busiest
  (food chains, plants, materials/states, forces, electricity, Earth & Moon) get 2–3. Rotate which
  topics get the extra slots from set to set.
- Level 1 (sets 1–20) stays inside Grade 5–6 content; at most 2 stretch ideas per paper
  (weight vs mass on the Moon, parallel circuits, law of reflection …). Levels 2–3 may use up to
  M.1 ideas when the stem gives what is needed.
- Process questions name the question being tested ("a fair test of whether light affects…") so
  an option can't be a fair test of something else. Conclusions must stay inside the data.
- Option length: the correct option should be the longest (or tied) in no more than ~30% of
  questions; the checker warns above that.
- Thai terms in lessons: use the IPST textbook term (ตัวอ่อน for larva, ดักแด้ pupa, เครื่องวัด
  ความเร็วลม anemometer, การคายน้ำ transpiration, การควบแน่น condensation). `title.th` is the
  IPST chapter-style name.
- Figures: SVG labels and `figureAlt` in English. Render each figure to PNG and look at it.
- Names: avoid Thai nicknames that are English words (Earth, Ice, Sun, First, Fern …) — they
  read as part of the sentence. One name = one person and one pronoun throughout a paper.
- Passage-free sets: no `passages`. Answer letters balanced (each letter 8–12 times).

## ep-english — 60 questions, 75 minutes, CEFR B1 target

Paper layout (fixed order, ±1):
1. **Conversation** — 10: short dialogue with a gap (`A: …\nB: ______`).
2. **Grammar** — 15: sentence completion; level 2–3 papers include passive voice, reported
   speech (simple), second conditional (level 3), relative clauses, gerund/infinitive.
3. **Vocabulary & word forms** — 10: words in context, collocations, phrasal verbs, suffixes.
4. **Cloze** — 10: one passage (`passages`, 150–220 words) with ten numbered gaps written
   `(1) ______`, `(2) ______` …; each question's stem is `Gap (1)` … with four options and
   `passage` set to the cloze passage. Mix grammar and vocabulary gaps.
5. **Signs & notices** — 3: a short notice in the stem.
6. **Reading** — 12: two passages of 200–350 words (one story/email, one factual article),
   6 questions each: main idea, detail, inference, vocabulary in context, reference words,
   writer's purpose.
Passage questions total ≈ 22 (checked: 20–28); 3–4 passages per paper (checked).

Topic ids: the 17 English ids from AUTHORING.md, plus `cloze` (grade 6: gap-fill passages,
using grammar and vocabulary in context). `topics.json` has 18 topics, `cloze` last; add
lessons on passive voice, relative clauses and conditionals inside the matching grammar
topics' points.

Level guide: level 1 ≈ A2+ (warm-up), level 2 ≈ B1, level 3 ≈ strong B1 with some B1+.

Details (from the pilot — follow them in every paper):
- Grammar 15 = 12 sentence completions + **3 error-identification** items at the end (same
  rules as AUTHORING.md: four underlined parts in sentence order, only one fixable). Never
  underline both halves of an agreement pair (subject + verb, "last" + tense) — either could be
  "the" error. Make the other three underlines clearly correct.
- Vocabulary & word forms 10 = about 6 vocabulary + 4 word forms.
- Topic ids for grammar beyond the list: passive → `present-tenses` / `past-tenses` (by tense),
  reported speech → `past-tenses`, relative clauses → `pronouns`, conditionals and `unless` →
  `connectors`, gerund/infinitive → `word-forms`.
- Cloze: gap questions use topic `cloze`; gaps numbered (1)–(10) in passage order; every gap has
  exactly one answer that is both grammatical and logical. Usual traps to avoid: "by/at + time"
  both fitting, "who" vs "which/that" for a named pet, "that" alongside "which", stative verbs in
  -ing forms, "is/was" both fitting in reported speech, "it/its" (or "him/his") both fitting after
  hear/see/watch + -ing. A grammar/vocabulary item must not contain the answer to a cloze gap
  (e.g. "tell the difference between" vs a gap before "paper and cloth").
- Error identification: if the error is a missing word, it must not sit between two underlined
  parts (underline "will be" + "open", not "will" + "open"). Notices that count days ("3 working
  days") must say when counting starts.
- Passage ids: `s001-cloze`, `s001-r1`, `s001-r2` (set number inside the id). Before choosing
  themes, list existing titles: `grep -h '"title"' public/prep/ep-english/set-*.json`.
- Word counts: cloze 150–220, reading 200–350 (checker allows 140–360).
- Lesson examples end with `Answer: **…**` and must not mirror paper items.
- `index.json` is rebuilt by a full run (`npm run verify:prep -- ep-english`); the editor runs it.
