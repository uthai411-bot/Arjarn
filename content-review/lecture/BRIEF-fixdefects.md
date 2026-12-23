# Brief: fix the non-lecture defects found by the audit

An audit read every class line by line and also reported defects OUTSIDE the class: questions or story lines that point at a passage, poem, table, picture, code or "the story" that is not actually included. Reports: `content-review/audit/<course>.md` (read it first; each item names the topic and the field, e.g. `t13 practice[0]`, `levels[1].practice[9]`, `episode[6]`).

You fix them directly in `public/school/<course>.json` (only the courses you are given; other agents edit other course files). Rules:
1. Read `src/lib/school/types.ts` and `src/components/school/QuestionCard.tsx` first: see what a question can show (`stem`, `table`, `figure`, hint, solution) and what an episode/story line can show (`show`: big, table, blocks, line, emoji; story lines support `show`).
2. For a question that needs a passage/poem/text/code/table: put the needed content into the question itself (stem, with line breaks as the stem format allows, or `table`/`figure`), written in the course's language. If the passage must be written fresh (it only existed in the lesson), write a SHORT original one (poems 4–8 lines, passages 4–8 sentences) that makes every question that refers to it answerable and keep the existing answers/options/hints valid. Never change what the correct answer is; if a fix would change an answer key or the number of questions, reword instead.
   A sibling question that already carries the text (the report names one) is the model: copy its format.
3. For an episode / story line that says "look at / read / see ..." with nothing on screen: add `show` to that line (a table, big text, emoji) or reword the line so it carries the information in words. Prefer a `show`.
4. Keep ids, order, language rules (Thai lessons Thai; EP courses fully English), JSON valid, line endings of the file (CRLF if it uses CRLF: read bytes, detect `\r\n`, write back the same). Edit with a small node script in your private scratch folder (named after your courses); do not rewrite the whole file by hand. Do not touch `lecture` fields, `content-review/lecture`, other courses, git, or the inject script.
5. After editing run `node scripts/verify-school.mjs` if it exists, else `npm run -s verify:school`, and `node scripts/verify-spoken.mjs` (0 errors needed). If a check fails because of your edit, fix it.
6. Skip items marked "minor, not a defect" in the report. If something cannot be fixed safely, leave it and list it.

Hand back in max 100 words: how many items fixed per course, how many left and why.
