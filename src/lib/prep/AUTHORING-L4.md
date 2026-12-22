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
