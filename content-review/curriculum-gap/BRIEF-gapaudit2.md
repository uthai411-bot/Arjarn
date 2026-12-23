# Brief: audit Botopia EP courses (G1–G6) against US, UK and international-school curricula

Project: D:\AI\Code\ajarn-demo (Botopia School). You audit ONLY the English-language "EP" courses `public/school/gN-<subject>.json` for the grades and
subject in your task (G1 = age 6–7 ≈ US Grade 1 ≈ England Year 2 ≈ Cambridge Primary Stage 2 ≈ IB PYP year 2; … G6 = age 11–12 ≈ US 6 ≈ Year 7 ≈ Cambridge Stage 7 / end of Primary Checkpoint level).
Do NOT touch Thai courses. Do NOT edit `public/school` or any course JSON in this task: this task is the audit and the plan only.

## The question the parent asks
"If a child completes Botopia G_n and passes its checks, do they really know everything a child in a good US school, a UK school and an international school
(Cambridge Primary / IB PYP) is expected to know at the end of that year? If not, what is missing?" Judge by what the lessons, practice and checks
actually teach and test, not by topic titles.

## Sources (read the real documents, do not rely on memory alone)
Use WebFetch / WebSearch. Cite what you used in the report.
- US: Common Core (CCSS-M, CCSS-ELA), NGSS, CSTA K-12 computer science standards (for the matching subject).
- UK: National Curriculum in England programmes of study (gov.uk) incl. English Appendix 1 spelling and Appendix 2 grammar, science, computing, maths. G6 may use KS3 Year 7 where it fits.
- International: Cambridge Primary curriculum frameworks (maths, science, English, computing) and what the Cambridge Primary Checkpoint tests; IB PYP (scope and sequence for the subject). Use the public syllabus/framework documents; say if one could not be read.
Earlier audits exist (content-review/curriculum-gap/*-gap.md, coverage-gN-*.md, classes-*.md). Read them to avoid repeating work, but TRUST THE CURRENT COURSE FILES: topics were added since.

## How to read our courses
`node -e` over `public/school/gN-<subject>.json`: `units[].topics[]` each with title, goals, standard, lesson (blocks), practice (levels), check, rounds (levels 2–4), story, episode, lecture. Count questions per topic and note the
difficulty of the hardest round. `src/lib/school/AUTHORING.md` explains the shape and what a topic must contain.

## What to produce
Write `content-review/curriculum-gap/audit2-<subject>-<grades>.md` (e.g. audit2-math-g1-g3.md):
1. Per grade, a table of the benchmark items (group by strand/domain): item | which frameworks require it (US/UK/Cambridge/IB) | where we teach it (topic id) | verdict `full` / `shallow` (taught, but too little practice or too low a level to be real mastery) / `missing`.
   Be specific about items: e.g. "compare fractions with unlike denominators using benchmarks", "write a persuasive paragraph with a topic sentence", not just "fractions".
2. Per grade, a prioritised list of NEW topics to add for every `missing` item and the important `shallow` ones: proposed id (continue numbering after the last topic), title, 3–5 goals, which unit it belongs in (existing or new), what must come before it.
   Only real gaps. Merge small items into one topic. Aim for the minimum set that makes a passing child genuinely equivalent; likely 2–8 topics per grade, fewer if the grade is already complete.
3. Existing topics that need strengthening (not a whole new topic): topic id, what to add (e.g. a harder Round 4, word problems, a worked-example block).
4. A one-paragraph honest verdict per grade: percentage coverage against each of US / UK / Cambridge / IB, and whether a passing child is equivalent.
5. Things that cannot be delivered on a screen (hands-on experiments, handwriting, speaking, real labs) and the nearest on-screen substitute.
Be honest about items you could not verify. Do not pad the table with items we obviously cover; show the full list for traceability but keep each row to one line.

## Hand-back
Reply (max 150 words): the report path, counts per grade of missing/shallow items, the number of new topics you propose, and your doubts.
