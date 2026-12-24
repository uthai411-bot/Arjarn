# Topic check questions: raise every topic to at least 5

Project D:\AI\Code\ajarn-demo. Read src/lib/school/AUTHORING.md (rules for questions) and src/lib/school/types.ts first.
Each topic in `public/school/<course>.json` has `check`: today 2 questions (ids `tNN-c1`, `tNN-c2`). The parent wants AT LEAST 5
per topic, in every course, so a child who passes is really competent. You add NEW check questions `tNN-c3`, `tNN-c4`, `tNN-c5`
(exactly 3 new ones is the target; never touch c1/c2 or change any other field).

Rules for each new check question:
- It is an exam-style question at the level of the topic's goals, NOT a copy or light rewording of any practice, Round 2/3/4 or
  existing check question of that topic (read them: `practice`, `levels[].practice`, `check`). Different numbers, context, or angle.
- Together, the 5 check questions of a topic should cover EVERY goal of the topic (see `goals`); your 3 new ones must cover the goals
  the 2 old ones miss, and at least one should test application / multi-step reasoning, not recall.
- Kinds: `choice` (3–4 options, exactly one correct, plausible distractors from real misconceptions), `number`, `word` (typed short answer, list every accepted form),
  and the new `write` kind (below). Mix kinds sensibly; the course's existing check questions show the house style.
- Maths and calculation questions (any course) carry `check` (a Python expression) and `value`, exactly like existing ones; the verifier runs them.
  Compute every answer with code (node or Python via the verifier), never in your head.
- Language of the question = the course language (`lang` at top of the course file: Thai-programme courses and Thai subject are Thai,
  EP/English courses are English). Use the course's register and level for the grade. Thai money is baht; follow the AUTHORING.md rules.
- Each question needs `hint` (a gentle nudge that does not give the answer) and `solution` (1–7 steps ending with the answer). No option letters in hints/solutions.
- Do not put the answer in the stem; choice questions must not be answerable from the other options alone.
- Facts must be correct. For anything not certain, ask a question about what is certain. No made-up statistics presented as real.

NEW kind `write` (open writing, self-checked; use it where the topic's goal is producing text — writing, composing, explaining in words,
describing a design or an argument, plans for a program, short essays; in English/Thai/social/ computing-design / science "explain" goals; at most 1 per topic and only where it truly fits; skip for pure-calculation topics):
```json
{ "id": "t07-c4", "kind": "write", "stem": "Write two sentences about ...", "hint": "...", "solution": ["A model answer: ..."],
  "checklist": ["I wrote a full sentence with a capital letter and a full stop", "I used the word 'because'", "I ..."],   // 3–5 lines, each starts with "I", concrete and checkable
  "model": "A good answer could be: ...", "minWords": 8 }
```
`minWords` 1–60 (default 6): a realistic floor for an honest attempt. The child ticks the checklist honestly; 80% ticks + minWords counts as right.

How to work: write a small node script in YOUR OWN folder (create `C:\Users\USER\AppData\Local\Temp\claude\s\309040487147\scratchpad\<your-batch-id>\`; never put files loose in the scratchpad root: other agents share it)
that reads each course JSON, appends your questions to `t.check` of the right topic (find topics by id), and writes the file back with
`JSON.stringify(data, null, 2)`, keeping the file's existing line endings (CRLF if the file has \r\n). Only edit the courses of your batch.
Do not edit lecture files, scripts or the map. No git.
When done: `CHECK_MIN=5 npm run -s verify:school -- <your courses>` must show 0 errors for check-related and question errors in your courses
(other courses' errors are not yours), and `node scripts/verify-spoken.mjs` must show 0 errors. Fix anything it reports in your questions.
Report: courses done, number of questions added, how many `write` ones, anything you skipped and why.
