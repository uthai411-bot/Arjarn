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

Blueprint (±1): numbers & operations 5 · fractions/decimals/percent 7 · ratio & proportion 2 ·
algebra/equations 3 · geometry & measurement 7 · coordinates 1 · data & probability 2 ·
patterns & logic 3. Level 1 (sets 1–20): fewer heavy items; percent, ratio, equations,
circles and probability may appear at most 4 times in total, at difficulty 1–2.
About 1 in 5 questions should be a Singapore/Cambridge-style multi-step word problem.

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
