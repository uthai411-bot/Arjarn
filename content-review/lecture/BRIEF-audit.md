# Audit brief: "does the child ever see what the teacher talks about?"

Background. A parent found a class that said "which clue is the strongest: her shoes, or what she does for the puppy?" while no clue list was on screen: the class had shown the list earlier, then moved on, and the board went blank. Other levels may tell the child to read a story, look at a table or picture, or use a passage that is not there at all. We need a careful, line-by-line audit of every level of one course.

## How a teacher-led class works on screen (read src/components/school/Classroom.tsx and Scene.tsx, 5 minutes)
- Beats are in `content-review/lecture/<course>/tNN.json` (merged into `public/school/<course>.json` as `topic.lecture`).
- The child sees ONE speaker line at a time in a speech bubble, plus the beat's `show` (a board under the stage): `big` text, a `table`, `emoji`, a number `line`, or `blocks`. As of today the board is STICKY: it stays up from the beat that sets it until another beat sets a new `show` or the next part (`{"part": ...}`) begins. An ask can set its own `show`.
- Nothing else exists on screen: no pictures, no diagram, no audio clips, no earlier lines (the bubble only shows the current line).
- Voice reads text aloud; symbols are said as words.

## What to check, beat by beat, in every topic of your course
1. POINTING WITHOUT A BOARD. Any beat (text, ask, yes, no) that tells the child to read, look at, see, count, compare, or use something ("the passage", "this sentence", "the table", "the five clues", "the picture", "the code", "as shown", "here are the options", "above/below", "this word") must have that thing visible NOW: in the beat's own `show`, or in the still-standing sticky board from earlier in the SAME part. If not: add the exact content as a `show` (table/big/emoji/line) on that beat or on the earlier beat that introduces it, or reword so the beat carries the needed information in the words/options themselves.
2. THE BOARD MATCHES THE WORDS. Numbers, words, rows and orders in the board must equal what the teacher says and what the ask assumes. A sticky board from an earlier example must not contradict a later beat (for example a worked example's board still showing while the teacher starts a different example: give the new example its own `show`).
3. THE BOARD MUST NOT GIVE AWAY AN ASK. If the sticky board still shows the answer to a check-in question (a worked solution, a completed table), give that ask its own `show` with only the question's material (or reword), so the child must think.
4. ASKS ARE SELF-CONTAINED. Every ask must be answerable from its own wording + options + the visible board. Passages, data tables, code, equations the ask needs must be on the board. Options must make sense without a picture.
5. EMPTY PROMISES. "Let's read the story", "watch this", "look at the picture", "listen to this" when nothing follows. Remove or provide the content on the board.
6. ORDER AND CONTINUITY. A beat must not refer to something said "earlier" that is a whole part away; restate briefly. Parts start with a clean board.
7. Keep everything else working: valid JSON, same beat format, `answer` index right, one correct option, words (not symbols) in spoken text, line length limits. After edits run `node scripts/check-lecture.mjs <course>` until 0 errors. Run `node scripts/audit-board.mjs <course>` as a hint list only (it has false alarms and cannot see context).

## Beyond the lecture (REPORT only, do not edit public/school)
For each topic also read, in `public/school/<course>.json`, the parts a child meets around the class: `episode` / `story` / `watch` (the cartoon story and its lines), `teach` (the older cartoon class, only used when there is no lecture), `lesson` blocks, `practice`, `check`, `levels[].practice` questions. Look for the same kind of defect: a line or question that refers to a passage, table, picture, figure, graph, code, "the story", "this sentence", "above" etc. that is not actually included in the same question/line (check the fields: a question's `stem`, `options`, any `visual`/`table`/`passage`-like fields; read src/lib/school/types.ts and src/components/school/QuestionCard.tsx to see what a question can display). Do NOT edit public/school; write findings (topic id, location such as practice[3] or episode[7], quote, why it is a problem, suggested fix) to `content-review/audit/<course>.md`. Keep that file short: only real defects, no style notes.

## Rules
Edit only `content-review/lecture/<course>/*.json` and write only `content-review/audit/<course>.md`. No git, no inject, no other files. Use a private scratch folder named after your course in the scratchpad for helper scripts. Work through ALL topics of your course; do not stop early.
Hand back in max 120 words: number of lecture beats fixed by kind (1–6 above), number of reported non-lecture defects, and the worst remaining doubt.
