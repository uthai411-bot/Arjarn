# Brief: write NEW topics that close the curriculum gaps (EP courses G1–G6)

Project D:\AI\Code\ajarn-demo (Botopia School). A gap audit compared our English-language EP courses with US, UK and Cambridge/IB programmes and proposed new
topics. Your job: write the topics assigned to you (course + topic ids in your task) as complete topics of the same quality as the existing ones, so a child who
passes them really has the knowledge of a child in a good US / UK / international school at that grade.

## Read first
1. The audit file for your subject and grade: `content-review/curriculum-gap/audit2-<subject>-g1-g3.md` or `-g4-g6.md`. Find the "new topics" section for your grade and your topic ids: it gives title, goals, what must come before, which unit, and WHAT BENCHMARK ITEMS the topic must cover. Cover every listed item. Also read the "strengthen existing topics" notes for your grade if they touch your topic, so you do not duplicate.
2. `src/lib/school/AUTHORING.md` (binding: shape, lengths, question rules, language, stories, safety) and `src/lib/school/types.ts`.
3. Two or three finished topics of the SAME course from the end of the file (these are the newest and the model): e.g. the last topics in `public/school/<course>.json`. Copy their structure and depth exactly: `lesson` (many blocks, worked examples), `practice`, `check` (2 new questions), `levels` (Round 2/3/4, ~20–25 questions each, Round 4 with typed answers / multi-step / find-the-mistake), `quest`, `story`, `facts`, `episode`, `teach`, `watch`.
   Do NOT write a `lecture` field: the teacher-led class is written in a later pass.
4. Existing topics of the course that you build on (read their titles/goals, and the real questions, so the level and vocabulary match and nothing is repeated).

## Rules specific to this task
- Content is in English, British spelling for everything except where a US term is the point. Money: baht. No brands, no links, child-safe.
- Level: the topic must be at the benchmark level of the grade (US grade n / England year n+1 / Cambridge stage n+1), not easier. A passing child must meet the audit's listed items. Questions must really test the items (use `number` and `word` kinds and multi-step/find-the-mistake questions where possible; `choice` with real-mistake distractors otherwise). Accuracy is the first rule: solve every question without the key; maths/physics calculations get `check` + `value`.
- English-language topics (reading and writing): original passages written by you; reading questions on passages of the lengths the audit asks for (put the whole passage in the stem or in a `table` block that every question of the set can point to is NOT possible: each question that refers to a text must contain that text, or the short extract it needs, in its own stem). Writing skills are tested by recognition/editing/ordering/completing/choosing the best sentence and by typed `word` answers where the answer really is short.
- Where the audit says something cannot be delivered on a screen, use the nearest on-screen substitute it names.
- Pace: spread the new topics' difficulty like the neighbours, and make Round 4 clearly harder than Round 3.
- Names, cast and story world: reuse the course `cast`.

## Where to write (IMPORTANT, many agents work at the same time)
Write ONE file per topic: `content-review/curriculum-gap/new/<course>/<tNN>.json` (create the folder), shaped:
```
{ "unit": "u9"            // an existing unit id, or an object for a new unit:
          // {"id":"u11","title":"...","intro":"2-3 sentences to the child","land":"sky","icon":"📊"}
  "topic": { "id":"t26", "title":..., "goals":[..], "standard":"...", "lesson":[..], "practice":[..], "check":[..], "quest":..,
             "story":{..}, "facts":[..], "levels":[..], "episode":[..], "teach":[..], "watch":{..} },
  "map": { "icon":"📊", "label":"Short label", "labelTh":"ชื่อสั้นภาษาไทย", "needs":["t08"] } }
```
`topic.id` must equal the file name. If a new unit is needed and another agent in your batch might create the same unit, use the unit name the audit proposed and give the unit as an object in EVERY file of that unit (identical text).
Then merge and check, from D:\AI\Code\ajarn-demo:
```
node scripts/add-topics.mjs <course>
npm run -s verify:school -- <course>
node scripts/verify-spoken.mjs
```
Fix every error (verify-spoken warnings in old topics are not yours). Re-running add-topics is safe (same id = replaced; other agents' topics are kept).
Do not edit any other file in public/school, do not run git, do not touch the lecture folders. Write JSON with a script (a node or python script in your scratchpad), valid UTF-8; do not hand-type huge JSON.

## Self-check before you finish
- Every audit item you were asked to cover has at least 2 questions that test it, across practice/rounds/check.
- Check questions are NEW (not in practice), exactly 2 per topic, and cover the main goals.
- No answer key can be guessed from the hint; exactly one correct option; words lists complete.
- Story hook/ending do not contain answers; episode lines are readable aloud (no symbols in spoken lines: write words).

## Hand-back (max 120 words)
Topics written, counts of practice/rounds questions, last verify line, items you could not cover and why, any doubt on accuracy.
