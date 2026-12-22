# Level 4 ("Olympiad stretch") math papers — authoring addendum

Read `AUTHORING.md` first: every hard rule there still applies (original questions, one right answer,
distractors from real mistakes, no option letters in solutions, no calculator, correct Thai, `check`/`value`).
This file adds what is different for **sets 101+**. Why these sets exist: the real papers we prepare for
(ASMOPSS Thailand national round, สตรีวิทยา/สาธิต ม.1 special classes) use **4–6 reasoning steps, 2–3 concepts
per item, and an insight** ("ข้อสังเกต"); our level 1–3 papers average ~3 steps and the curriculum practice ~2.
See `content-review/UPGRADE-PLAN.md` and `content-review/asmopss/analysis-MATH-G4.md`, `analysis-MATH-G6.md`,
`content-review/entrance-exam/analysis-A.md/-B.md/-C.md`, `content-review/m1-exams/analysis-MATH.md` for the skills.

## Set layout
- Numbers: **101–110 = grade 4 ladder** (set `"grade": 4`), **111–120 = grade 5**, **121–130 = grade 6**. `"level": 4`.
- 25 questions, `"timeMinutes": 90`, file `public/prep/math/set-101.json` (Thai). Ids `math-101-01`…
- **Marks** (field `marks`, per question; the set must add up to exactly 100):
  Q1–10 = 2.5 each, Q11–20 = 4.5 each, Q21–25 = 6 each (25 + 45 + 30).
  Marks are about the *steps and insight needed*, so keep them honest: a 6-mark item needs 5–7 steps and 2–3 concepts.
- **Format**: at least **15 of the 25 are `kind: "number"`** (like the real paper: type the number, no guessing).
  The rest are 4-option choice (answer balance rule applies to the choice ones if there are ≥ 8; with fewer
  choice items the balance check is skipped, still spread the letters).
- Difficulty field: Q1–10 mostly 2, Q11–20 mostly 3, Q21–25 all 3.
- **Step targets** (count real reasoning steps, not lines): Q1–10 about 3, Q11–20 about 4, Q21–25 about 5–6.
  At least 60% of the items must mix two or more concepts. Do not pad: a step is a decision or an inference.

## Every question needs (checked by `npm run verify:prep -- math <n>`)
- `check` (Python, real working) and `value` (choice) / `answer` (number). If the problem is a search or counting
  problem, make `check` brute-force it (e.g. `sum(1 for n in range(...) if ...)`) so the answer is *proved*, not
  assumed. Pyodide has `Fraction`, `math`; nothing else is imported by default (you may `import itertools` inline in
  a lambda is awkward — use comprehensions, `sum`, `max`, `len`, `sorted`, `next`, generator expressions).
- `marks`, `difficulty`, `topic` (existing topic id, or a new `ch-…` topic you add, see below).
- `hints`: **2–3 progressive hints**, never the answer: (1) the idea / what to notice, (2) the first step, (3) optional:
  the key move. Written to a child, in Thai.
- `solution`: **at least 4 steps**, Thai, each step one idea with its *reason*. Use this skeleton
  (labels in bold, adapt freely, drop a label that adds nothing):
  1. `**โจทย์ให้ / ถาม:** ...` — what we know and what we must find
  2. `**แผน:** ...` — which idea we use and *why it fits* ("มีเศษเหลือเท่ากัน จึงนึกถึง ห.ร.ม. ของส่วนต่าง")
  3. `ขั้นที่ 1 ...`, `ขั้นที่ 2 ...` — calculations with the reason for each move
  4. `**ตรวจคำตอบ:** ...` — substitute back or estimate
  5. last line ends with the answer itself: `ตอบ **...**` (no option letters).
- `trap` (required): the commonest wrong path and why it fails; for choice items say how each wrong option arises.
- `figure` (SVG, `figureAlt`) whenever the item is geometric or a diagram is natural.

## Originality
The skills come from real papers; the problems must be **new**: different numbers, story, structure. Never
copy or lightly reword a problem from the analysis reports or the source books. Do not reuse a question from
another set (the checker blocks identical stems and same topic + same numbers).

## Lessons for taught-nowhere techniques
If a technique has no lesson (e.g. remainder-based HCF, divisibility by 11, telescoping series, profit/loss
chains, custom operations, factorial notation), add a **new topic** to `public/prep/math/topics.json` with id
`ch-<short-name>`, `grade` 4/5/6 (where it is first needed), th+en title, **≥3 points**, **≥1 worked example with
steps**, 2–3 tips. Keep it short (a one-screen lesson). Append to the file with an **atomic** Python script that
re-reads `topics.json` immediately before writing (other authors add topics too): never rewrite the whole file from an
old copy. At least one question in your set must use each topic you add.

## Review
A different agent will solve the paper blind (`node scripts/prep-blind.mjs math <n>`) and write
`content-review/prep/math-<n>.json`; the checker fails on any disagreement. Make the items unambiguous.

---

# Science and English level-4 papers (sets 101 / 111 / 121 per grade 4 / 5 / 6)

Same philosophy as math: the real papers (ASMOPSS science/English, สตรีวิทยา ม.1 science/English) test
**reasoning on a stimulus** (figure, table, graph, claim, passage), not recall. Reports to mine for skills and gaps:
`content-review/asmopss/analysis-SCI-G4.md`, `analysis-SCI-G6.md`, `analysis-ENG.md`,
`content-review/entrance-exam/analysis-SC-A/B/C.md`, `analysis-EN-A/B.md`, `content-review/m1-exams/analysis-SCI.md`,
`content-review/UPGRADE-PLAN.md` (Phase 2 Science, Phase 3 English). Read the matching `AUTHORING.md` section too.
Never copy real exam items; write new ones.

## Layout (checked by `node scripts/verify-prep.mjs <subject> <n>`)
- Files `public/prep/science/set-101.json` etc. (Thai programme subjects `science`, `english`), `"level":4`, `"grade":4|5|6` by number
  (101→4, 111→5, 121→6; 102/112/122 are second sets), `"timeMinutes":90`.
- **science: 40 questions**, marks exactly 16 x 1.25 (Q1-16), 16 x 2.5 (Q17-32), 8 x 5 (Q33-40) = 100.
  **english: 30 questions**, marks 10 x 2 (Q1-10), 10 x 3 (Q11-20), 10 x 5 (Q21-30) = 100.
- Every question has `marks`, `hints` (1-3, progressive, never the answer), `trap` (the commonest wrong idea and how each
  wrong option arises), `solution` of **3+ steps** (state what the stimulus shows, the science/grammar idea and why, eliminate the
  wrong options by reason, end with `ตอบ **...**`, never an option letter), `difficulty` (mostly 2-3), `topic` (existing id).
- Choice items by default (4 options, one clearly right, wrong options from real misconceptions, similar length; "combination"
  options such as "1 and 3 only" are welcome for science). A few `kind:"number"` are fine in science (reading a value from a graph).
- **science**: at least **12 of 40** marked `"process": true`; at least **14 of 40 have a `figure`** (SVG with `figureAlt`:
  circuits, apparatus, graphs, food webs, life cycles, moon/orbit diagrams, lever/pulley, rock layers, plant parts, pedigrees...)
  or a `table`; include student-claim items ("who is correct"), NOT-correct (negation, bold the **NOT** as `**ไม่**`) items,
  two-experiment comparison, anomalous data point. Plants and Earth science are heavily weighted in the real papers.
  Science accuracy list in `AUTHORING.md` applies. M.1-level ideas only if the stem supplies what the child needs.
- **english** (the `english` subject = English-language papers for Thai children; stems/options in English, solutions explain in Thai
  quoting the English): CEFR **B1-B2** (ป.4 set about B1, ป.5 B1+, ป.6 B1-B2). 2-4 passages (150-320 words, news/science/world-topic
  style, readability about FK 6-9: main purpose, cause/effect, phrase-in-context, writer's attitude, inference) with 12-16 passage
  questions in total, plus vocabulary in context (abstract near-synonyms: prevention, essential, alternative, exhibition, humidity...),
  grammar (whole-sentence correct/incorrect, embedded questions, connectors, enough/too/a little, conditionals, passive), long dialogues
  (4-6 lines, choose the best reply or the missing line), cloze as a passage with numbered blanks, notice/chart reading with a `table`.
  Passages go in `set.passages` (id, text) and questions point to them with `"passage":"<id>"`.
- Original content, child-safe, Thai-contexts for names/situations in English texts are fine; no brands.
- Lessons: if a concept (e.g. moments/latent heat/dominant-recessive for science; embedded questions, B2 vocabulary for English) has no lesson,
  add a topic `ch-...` to that subject's `topics.json` (>=3 points, >=1 example, tips) with an ATOMIC read-modify-write; each added topic must
  be asked in your set. Look at the existing topics.json entries for the exact shape (science lessons are Thai; English lessons explain in Thai).
- A different agent solves each paper blind (`node scripts/prep-blind.mjs <subject> <n>`); keys must survive that.

---

# English Program (EP) level-4 papers — adaptation of the Thai-programme L4 sets

EP subjects: `ep-math`, `ep-science`, `ep-english`. Read `src/lib/prep/AUTHORING-EP.md` too: **everything is in English**
(stems, options, passages, hints, solutions, traps, lesson text), British spelling (colour, metre, trapezium), CEFR A2-B1 wording even in
math/science, define harder words in the stem, units cm/m/kg/ml/°C, money in baht, "Answer: **...**" at the end of solutions (never an option
letter), "Common mistake: ..." for traps, point/town labels P, Q, R, S (never A-D in stems that also have lettered options),
avoid Thai nicknames that are English words (the verifier rejects a list: Bee, Ice, Sun, Rain, ...). Thai and international names mixed.

**Job = faithful adaptation, not new problems.** For each Thai level-4 set `<subject>/set-N.json` write `ep-<subject>/set-N.json`:
same question order, marks, tiers, difficulty, numbers, answers, options order (so the answer index is unchanged), `check`/`value`/`answer`,
figures (translate labels, `figureAlt` in English; keep the SVG geometry), tables. Translate stem, options, hints, solution steps,
trap, and lesson topics. Changes that ARE allowed/required: `id` `ep-<subject>-NNN-QQ`, `subject` `ep-<subject>`, topic ids stay the same
(add the English lesson for every `ch-...` topic the set uses to `public/prep/ep-<subject>/topics.json` with an ATOMIC read-modify-write;
topics that only exist in the Thai bank must be added there with `subject: "ep-<subject>"`, `title.en` English, `title.th` Thai name,
points/examples/tips in English with Thai terms in brackets on first use, copying the shape of existing entries). Replace Thai-only
cultural references with natural English-friendly ones when needed, but do not change numbers/answers. For math items that use `**..**`
inside or Thai units, convert (บาท -> baht, ซม. -> cm, ตารางเซนติเมตร -> cm², ก ข ค letters in cryptarithms -> P Q R S or A B C used as digit letters only when no
option letters conflict: prefer P, Q, R). Update `"multiStep": true` on at least 5 of the longer word problems (verifier requires it for ep-math)
and the `"process": true` flags stay for ep-science. ep-english: the grammar/vocabulary/cloze/reading items are already English; translate only
hints, solutions (written in English explaining the rule), traps and lessons; keep each passage unchanged (or lightly adapted).
Verify with `node scripts/verify-prep.mjs ep-<subject> <n>` (the verifier recomputes math checks and enforces marks/tiers/hints/solutions).
Blind review will be run afterwards on the English papers.
