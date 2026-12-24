# Brief: write the AI subject topics (courses g3-ai … g12-ai)

Project D:\AI\Code\ajarn-demo (Botopia School). The parent asked for a new subject, **AI**, Grades 3–12, written like the Computing
subject: same voice, same teaching method, same kinds of questions and tests. It is NOT going on the website yet; it is written first and published all
at once. Your job: write the topics assigned to you (course + topic ids in your task) as complete topics of the same quality as the computing topics.

Teacher: **Teacher Echo** 🦜, "a clever parrot who copies patterns very well, says 'I might be wrong, how can we check?', and never does your
thinking for you". In `teach`/`episode`/`lecture` the speaker is `"teacher"`. Echo is humble about AI, curious, never preachy.

## Read first (in this order)
1. `content-review/ai/<course>/_plan.json` (units and topics for your course: the one-line goal of every topic with its markers) and `_course.json`
   (cast, intro, unit lands/icons). Do not edit these two files.
2. `docs/AI-SUBJECT-DESIGN.md`: section 0–2 (aims, the ladder, the prompt method that grows each year, "no duplication with computing"), section 3
   (exercise types: you must turn them into questions, see below), section 4 (child safety, binding), section 5 (frameworks to map the standards to).
3. `src/lib/school/AUTHORING.md` (binding: shape, lengths, question rules, language, stories, safety) and `src/lib/school/types.ts`.
4. Two or three late topics of the matching computing course, as the MODEL for structure, depth, story voice, `episode`, `teach`, `watch`, `levels`:
   - your grade 3–4: `public/school/g4-computing.json`; grade 5–6: `g5-computing.json` / `g6-computing.json` (these have `levels` Round 2/3/4 and `watch`);
   - grade 7–9: `g7-computing.json` / `g8-computing.json` / `g9-computing.json` (no `levels`, no `watch`);
   - grade 10–12: `public/school/g10-uk-cs.json` and `g11-ib-cs.json` for depth and tone (exam-course precision, no cartoon tone).
   Copy the structure exactly: which fields exist, how many blocks, how long, how questions look. Use
   `node -e "const c=require('./public/school/g5-computing.json');const t=c.units.flatMap(u=>u.topics).slice(-3);console.log(JSON.stringify(t,null,1))"`.
5. Before you write a topic, search the computing and CS courses for the concept (`grep -il "<word>" public/school/*computing*.json public/school/*cs*.json`).
   If Computing already taught it, write one line "Remember from Computing: ..." and go on to the AI-specific, applied part. Never re-teach syntax.

## What a topic contains
Same fields as the computing topics of your grade band (see model): `id, title, goals (2–4), standard, lesson, practice, check, quest, story, facts, episode, teach`
and, for grades 3–6 only, `watch` and `levels` (Round 2 core, Round 3 challenge, Round 4 typed/multi-step/find-the-mistake, about 20 questions each, exactly as the
model topics do it). Grades 7–12: no `levels`, no `watch`.
- **Do NOT write a `lecture` field.** The teacher-led class is written in a later pass.
- `practice`: grade 3–6: 8–10; grade 7–9: 8–12; grade 10–12: 8–12. Easiest first, every goal covered, kinds mixed.
- `check`: **exactly 5 NEW questions** (ids `tNN-c1` … `tNN-c5`), not copies of practice, covering every goal, at least one application or multi-step question.
- Every topic has the `story` (hook ends on a puzzle, ending solves it with the skill and praises strategy), `quest` (≤ 40 characters), `facts` (1–2 true, checkable).
  Use the course cast from `_course.json`. Voice by grade band: see AUTHORING.md table. Grades 10–12: 1–3 lines, a real-world scenario, no cartoon tone.
- Reading level and tone: grade 3–5 short clear sentences, each new term explained; 6–9 textbook-clear; 10–12 precise.
- Standard line: cite a real framework only when you are sure of the wording; otherwise "AI4K12 Big Idea …" or a plain description after the source name
  (e.g. `"AI4K12 Big Idea 3 (Learning): machines learn from data"`, `"Botopia AI strand P (Prompt craft), prompt method: Task + Audience + Format"`).

## The most important rule: no new engine, no live model
The app has only question kinds `choice`, `number`, `word` and `write`. There is no live AI and no code runner in lessons. So:
- **Simulated labs [S] and live labs [L]** become *recorded* material: put the "AI answer" (written by you, plausible, labelled "A model answered:") inside the
  question stem and ask the child to judge, compare two answers, find the made-up claim, pick the better prompt, fix the prompt, or predict what changes.
- **Writing a prompt**: use a `write` question (the child writes the prompt in a box, ticks a 3–5 line checklist of features it must have, then sees a model
  prompt). Checklist lines must be checkable features ("It says who the answer is for", "It says how long the answer should be", "It contains no personal details").
  `minWords` 6–15. This is the signature exercise of the subject; use it where it fits (about one per topic in the prompt-craft units).
- **Code [C]**: show the Python (or JS/SQL/HTML) in the stem or a lesson block (indent with non-breaking spaces, see AUTHORING.md) and ask the child to read, trace,
  predict output, find the bug, or choose the fix. Answers are `number`, `word` or `choice`. Run your code in node/python to get the answers right when Python is
  available (it may not be: then trace by hand twice). Never ask the child to write a whole program.
- **Portfolio topics [P]** (projects): lesson = a guided plan (spec, steps, review checklist, AI-use statement); questions test the process; one or two `write`
  questions where the child plans or reflects. No auto-scoring of the project itself.
- Never tell a child to open, sign in to or type into a real AI product. No links. No API keys. No brand or product names, no model names, no versions, no
  prices, no benchmark numbers, no "this year AI can …" claims: teach durable ideas ("models often …", "can …").
- Recorded model answers: keep them short and realistic. A hallucination example must be a harmless, plainly checkable falsehood (and the lesson or solution says
  exactly which part is false and how to check), never a false claim about a real person, health, law or safety.

## Accuracy and safety (a wrong fact is the worst bug)
- Use only ideas you are certain of: next-word prediction, training vs testing data, features and labels, overfitting, tokens, context window, temperature,
  hallucination, prompt anatomy, few-shot, retrieval (RAG), tool calling, evaluation sets, prompt injection, privacy, bias, copyright basics. Embeddings and neural
  networks by intuition only (no maths).
- Child safety (binding, CLAUDE.md + design section 4): no personal information in any example (use clearly fake placeholders), never suggest keeping secrets from
  parents, AI is not a friend or a person (no role-play as a friend), first-aid or emotional topics say "talk to a trusted adult now". Prompt-injection and security
  topics are defensive only: no working attack strings, no jailbreak text, no malware. Real laws only in outline and only if sure (e.g. Thailand's Personal Data
  Protection Act B.E. 2562 (2019), the EU GDPR); otherwise say "privacy laws".
- Original text only. Neutral, no religion or politics. Thai and international names, baht for money (G3–9), no brands, no real living people.
- Honesty about uncertainty is part of the voice: Echo says "I might be wrong, how can we check?"

## Where to write (many agents work at the same time)
ONE file per topic: `content-review/ai/<course>/<tNN>.json`:
```
{ "unit": "u2",                 // the unit id from _plan.json (a string)
  "unitIntro": "2–3 sentences to the child",   // ONLY in the file of the FIRST topic of each unit
  "topic": { "id":"t05", "title":..., "goals":[..], "standard":"...", "lesson":[..], "practice":[..], "check":[..5..], "quest":..,
             "story":{..}, "facts":[..], "episode":[..], "teach":[..], "watch":{..}, "levels":[..] },   // watch/levels only grades 3–6
  "map": { "icon":"💬", "label":"Short label", "labelTh":"ชื่อสั้นภาษาไทย", "needs":["t04"] } }
```
`topic.id` equals the file name. Keep the topic titles of `_plan.json` (you may sharpen wording but keep the idea and the order). `map.needs`: only earlier
topics that really are prerequisites (a chain is fine; the first topic of a course has none; labels ≤ ~16 characters; `labelTh` is a short Thai label).
Then, from D:\AI\Code\ajarn-demo (it is safe to re-run; other agents' topics are kept; the course file is created from `_course.json`):
```
node scripts/add-topics.mjs <course>
npm run -s verify:school -- <course>
node scripts/verify-spoken.mjs
```
Fix every error in YOUR topics (verify-spoken warnings in old topics are not yours; unit text of units whose first topic is not yet written by another agent shows a
default: ignore). Write JSON with a script in your scratchpad (node), valid UTF-8; do not hand-type huge JSON. Do not edit other files in public/school, do not run
git, do not touch lecture folders, scripts or src. Never run `add-topics` for a course that is not yours.

## Self-check before you finish
- Every goal of every topic is tested by at least 2 questions across practice, rounds and check. The check questions are new and cover the goals.
- Answer key cannot be guessed from the hint; exactly one correct option; `word` answers list all acceptable forms; calculations have `check` + `value`.
- No stems repeated anywhere in the course (the verifier rejects same stems). Story lines contain no answers. Spoken lines (`episode`, `teach`) read well aloud
  (words, not symbols).
- Fact check: reread every sentence you wrote about how AI works. If you are not sure it is durable and true, replace it.

## Hand-back (max 150 words)
Topics written (ids), counts of practice/check/levels questions, how many `write` questions, last verify line, anything you could not cover and why, any
accuracy doubt a human should check.
