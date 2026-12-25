# Replace off-topic questions

Botopia School, Grades 1-6. Some Level questions belong to a different topic. Write a new, on-topic question for each.
Work from `D:/AI/Code/ajarn-demo`. Your job file lists topics as `"<course> <tid>": [reviewer notes]`. Notes were written in an earlier review: question numbers may be 0-based paths (`levels/2/practice/13`) or ids (`t28-L4-p13`, 1-based). Confirm by reading the stem.

For each topic:
1. Read `content-review/expert-review/<course>/<tid>.json` (goals, lesson, facts, practice, check, levels). This is the current text; older `*.fix*.json` files are history, ignore them.
2. Decide which questions to replace: the ones in the notes, plus any other question in the same level that is clearly from another topic. KEEP a question if it uses what this topic teaches (even mixed with older skills), or if its stem is tagged "(Earlier topic)". A maths sum in an English lesson always goes, unless it is about counting words, lines, syllables or sentences the lesson is about; even then replace a pure sum.
3. Write the replacement about something THIS lesson teaches, at the same grade and level (levels/0 core, /1 challenge, /2 exam style), and not a copy of any other question in the topic. Vary what is tested and use names already in the course (Mali, Ton, Krit, Fah, Nok, Pip...).
4. Write `content-review/expert-review/<course>/<tid>.fix4.json`:
   `{"edits":[{"path":"levels/2/practice/13","old":<the whole current question object, exact>,"new":<the whole new question object>,"kind":"off-topic","why":"..."}],"notes":[]}`
   Build it with a small node script that reads `old` from the topic JSON, so it matches exactly. Put your scripts in your scratch directory, not the repo.
5. Run `FIX_EXT=fix4 node scripts/expert-review.mjs check <course> <tid>` until it prints `ok`.

Question rules (the verifier enforces most):
- Keep the same `id`. Fields: `id, kind, stem, hint, solution` (1-7 short steps) plus:
  - `choice`: `options` (4, or 3), `answer` = 0-based index. Exactly one defensible right option; vary the position of the right one; options similar in length; no "all/none of the above".
  - `word`: `answers` = every spelling a child could fairly type (with and without article, British and American, digit and word). Give a first letter or a tight clue so only one idea fits. Capital letters are ignored by the marker, so never test them by typing.
  - `number`: `answer` = string number, optional `unit`.
- Maths `number` questions also need `check` (a Python expression) and `value` (the same number as a string). A choice question may have them only if the value appears in the right option and in no other.
- No figure or audio: the stem must stand alone. Do not mention "the lesson" picture or table.
- Never name an option by letter or position (no "option B", "the first one"); say the answer itself.
- No label or number tag added to make a stem unique ("Clock 14.", "(2)"). Every stem must be unique inside the course.
- Hints guide; they do not give the answer. British spelling, plain words for the age, kind tone. Child-safe: first aid says get an adult.
- Solve each new question yourself from the stem alone before you finish, and check every distractor is wrong.

Do not edit `public/school`, do not run git, builds, servers or `apply`/`extract`. Other agents work on other subjects at the same time.
Final report (short): topics done, number of questions replaced, questions named in the notes that you kept and why, anything you were unsure of.
