# Brief: strengthen EXISTING topics so a passing child really reaches the benchmark

An audit compared our EP courses with US / UK / Cambridge / IB programmes. Besides new topics (already written) it lists existing topics that need strengthening
(section "strengthen existing topics" for each grade in `content-review/curriculum-gap/audit2-<subject>-<grades>.md`). You apply those strengthening items to
`public/school/<course>.json` for the courses in your task (only those; other agents edit other course files at the same time).

Do, for each listed item (and any `shallow` rows of the audit that point at an existing topic and are not covered by a new topic):
- Read the topic first (lesson, practice, levels, check). Add exactly what the audit asks: a harder Round 4, extra word-problem or multi-step questions, more typed-answer (`number`/`word`) items, a worked-example block, missing vocabulary, or a missing sub-skill. Typically 3–8 new questions or 1–3 lesson blocks per item; put new questions in the right `levels[].practice` (Round 4 for harder items) with new ids that continue that level's numbering (`tNN-L4-pK`), unique stems across the whole course.
- Follow `src/lib/school/AUTHORING.md` (question rules, `check`+`value` for calculations, no option letters named, exactly one correct option, original text, passages inside the stem that refers to them). Solve every new question blind.
- Do NOT change existing question ids, answers or order; do not touch `lecture` fields or the `check` array (exactly 2 check questions per topic stays); do not touch other courses, `content-review/lecture`, git, or scripts.
- Keep the file's line endings (CRLF if it has them), write with a small node script in a private scratch folder, valid JSON.
- Then run `npm run -s verify:school -- <course>` and `node scripts/verify-spoken.mjs`; fix errors you caused. (Errors in other agents' courses are not yours.)
- Skip items you cannot do safely or that belong to the screen-limits section; list them.

Hand back (max 100 words): per course, topics strengthened, questions/blocks added, items skipped and why.
