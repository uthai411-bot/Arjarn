# Brief 7: apply the expert-teacher review findings (edit course JSON)

Two review files per course pair (UK teacher and US teacher) are in `content-review/curriculum-gap/`:
`review-uk-<subject>-<band>.json|.md` and `review-us-<subject>-<band>.json|.md` (band = g1-g2, g3-g4, g5-g6).
Findings have severity "error" or "improve", exact locations (course, topic, question id) and suggested fixes.
Only edit the two course files `public/school/g<A>-<subject>.json` and `public/school/g<B>-<subject>.json` of your task.
Do not touch media files, `src/`, `public/school/index.json` (the verifier rewrites it; leave it), other courses, or git.

## Do
1. Fix EVERY "error" finding (both reviewers). Locate by question id (ids are stable; re-check the text, the files were edited recently).
2. Fix "improve" findings that are concrete, safe and clearly better for a Thai child learning in English. Skip vague ones; list skips.
3. Where UK and US disagree (spelling/term: colour/color, full stop/period, Mum/Mom, Yours sincerely/Sincerely, torch/flashlight, lorry/truck, maths/math):
   do NOT rewrite the whole course into one variant. (a) In typed `answers` lists add the other variant (log out/sign out, period/full stop,
   quotation marks/speech marks/inverted commas, neighbour/neighbor, "฿6.83"). (b) Where a read-aloud line or a lesson has a word only one side
   knows and a neutral word exists (torch -> flashlight is NOT neutral; prefer "light" / "lamp" etc.), use the neutral word or "X (US: Y)".
   (c) Never change a correct existing spelling into a wrong one for the course's own variant.
4. Orphan stems: a stem that says "above", "the passage", "that table", "using the same table", "the circuit", "In that web" without the material
   in the same question is an error, because the app shuffles single questions in the grade check, review and test-out screens.
   Make every question self-contained (put the table/figure/passage in the stem, or rewrite). Do this for every such question you see in your topics.
5. Solutions/hints that name an option by position ("the first option is right") are wrong after shuffling: rewrite to name the answer text.
6. Template grammar slips ("1 wholes", "2 bodys", "1 inche", "3th", "a input", "1 children"): fix the strings.
   Remove developer notes shown to children (e.g. "Not deliverable on screen"). Remove "check N:" / "Grammar check 9:" counters in stems.
7. Questions with two right options, no right option, a wrong key, an ambiguous stem, or untaught content tested: fix the question
   (change stem/options/key) or replace it with a better question for the same skill in the same slot. Keep the number of questions per set and
   every question id, so that progress records stay valid. Keep 3-4 options for a choice question, exactly one right, answer index valid.
8. Hints must not give the answer. Solutions must teach (not just "Me." or "Were.") when you touch them.
9. Lesson/story/fact errors (wrong numbers, wrong facts, "hundreds of built-in functions", durian pollinated by insects, etc.): correct them
   in the lesson, practice, episode, teach, watch and facts, everywhere the same claim appears.
10. Safety lines the reviewers asked for (adult for pond or bug hunts, no lid on the vinegar bottle, eye protection, hand washing,
    online-safety) - add them briefly in the lesson or the teach.
11. If you change the `episode`, `teach` or `watch` text, keep the verifier rules: teach has exactly 2 `part` beats and >=3 check-ins, speakers are
    teacher/narrator/cast names, no IPA symbols, lines short enough to be read aloud, maths symbols in words where possible.
12. SVG figures: no duplicate attributes on a tag (XML breaks the image), make sure numbers asked are readable in the drawing (axis marks, labels,
    title), and the figure agrees with the stem and key.

## Files and format
Course JSON files may use CRLF or LF: keep each file's own line endings. Edit with a Node script that does JSON.parse / JSON.stringify(c, null, 2)
and rewrites line endings to the file's original style, or with exact-string edits. Don't reformat unrelated parts (keep the git diff small).

## Verify (required before you report)
- `npm run -s verify:school -- <course>` for each of your two courses: must print a tick with no errors.
- `npm run -s verify:spoken` (look at your courses' lines: no errors) and `npm run -s verify:i18n`.
- A quick Node scan of your changed topics: every choice question has exactly one `answer` index inside the options, no duplicate options, no solution naming an
  option by position, no stem containing "above"/"that table"/"the passage" without material.
- Report (concise, English): per course the counts of errors fixed / improve fixed / skipped, a list of anything skipped with the reason,
  and anything you think needs a human or needs new content. Do not paste whole files.
