# Brief 8: make Round 4 harder (EP courses G1–G6)

Project D:\AI\Code\ajarn-demo (Botopia School). Children aged 6–12 learning in English. Your task names the courses you own.

## Background
Each topic has `levels[0..2].practice` = Rounds 2, 3, 4 (`levels[2]` is Round 4). Round 4 is meant to be the hardest, the "challenge" round:
it should stretch a child who has done the lesson, practice and Rounds 2–3. Reviewers found Round 4 often does not step up: it repeats
Round 3 with bigger numbers or the same recall question. Fix that.

## What to do, per topic of your courses
1. Read the topic (`title`, `goals`, `lesson`, `practice`, and `levels[0]`, `levels[1]`, `levels[2]`) in `public/school/<course>.json`.
2. Judge `levels[2].practice`. If it is already clearly harder than Round 3 (multi-step, applying the idea in a new situation, spotting an
   error, reasoning/explaining, combining with an earlier skill), leave it. Otherwise rewrite the weak questions in place.
3. A harder Round 4 question: needs 2+ steps or a new context; asks "why" or "which is wrong"; mixes this topic with an earlier one from the
   same course; uses a word problem with a small trap (units, extra information, an order of steps); for English, editing a paragraph,
   choosing between two near answers with a reason, inference not recall; for science, predict/explain/design a fair test; for computing,
   trace a short program, find the bug, predict output. Keep it fair: only things taught in the topic or an earlier topic of that grade or
   below. Not trick questions, not much harder than one grade up. Mix: roughly 40–50% should still be doable in one or two steps so the
   round is not discouraging; the rest are real challenges.
4. Round 4 must remain in the ladder: harder than Round 3 on average, easier than nothing beyond the grade.

## Hard rules (do not break)
- Keep the SAME number of questions in each `levels[2].practice` and keep every question `id` (e.g. `t03-L4-p1`).
- Keep each question's `kind` shape valid for the app (see `src/lib/school/types.ts` and a sibling question for `choice`, `number`, `text`, etc.):
  an answer field, `check`/`value` where the kind uses them, 4 options for `choice` where siblings have 4 (never fewer than siblings),
  a `hint` that guides without giving the answer, and a `solution` array of short steps that does NOT refer to option positions
  ("the first answer…"): write "The answer is: <text>".
- Questions are shuffled and shown alone: no stems that refer to a neighbouring question, table or passage that is not inside the stem.
- Answers must be right and unique; check arithmetic. `check` expressions must evaluate to `answer`/`value`. Accept UK and US spellings where it matters
  ("colour"/"color", "centre"/"center") by listing both accepted answers the way sibling questions do.
- Figures are inline SVG strings: no duplicate attributes, every tag closed, valid XML. Use a figure only when it helps.
- Child safety and tone as in `src/lib/school/AUTHORING.md`: baht for money where siblings use it, no scary content, no personal info.
- Do not touch lessons, practice, check, episode, teach, watch, Round 2/3 or any topic ids. Edit ONLY `levels[2].practice` of your courses' JSON.
  Keep each file's line endings (CRLF stays CRLF) and its JSON formatting; edit with a script that parses and re-serialises the same way, or minimal edits.
- No git, no servers, no new packages.

## Finish
1. `npm run -s verify:school -- <course>` for each of your courses must pass (it may rewrite `public/school/index.json`; that is expected).
   Also `node scripts/verify-spoken.mjs` is fine to run once for your courses if it takes a course arg; 0 errors.
2. Write `content-review/curriculum-gap/round4-<first course>.md`: per course, how many topics you rewrote and how many questions changed
   of the total, the kinds of challenge you added, and anything you left alone and why.
3. Final message (short): per course, topics rewritten / total, questions changed, verify result, any doubt about answer correctness.
