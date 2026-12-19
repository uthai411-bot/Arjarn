# Round 2 / Round 3 practice (pilot G1–G3, all six subjects)

Goal: every topic of a G1–G3 course gets two extra practice sets, **Round 2 (core)** and **Round 3 (challenge)**,
20 questions each, so a child can keep practising a topic until it is solid. This is where the extra learning
hours come from (about 45 s per question), so the questions must be real learning, not filler.

Read first: `src/lib/school/AUTHORING.md` (question rules, inline text, hard rules), `src/lib/school/types.ts`
(`Topic.levels`), and the course file `public/school/<course>.json` (every topic's lesson, practice and check,
so you match its words, level and style). The reference example for generated maths is
`scripts/gen-rounds/g1-math.mjs` with helpers in `scripts/gen-rounds/lib.mjs`.

## What to write

For **every topic** in your course: `levels = [ {practice: [...]}, {practice: [...]} ]`.
- Round 2 ("Core"): 20 questions that practise exactly the topic's goals with fresh numbers, words and
  contexts. Easiest first, same level as the topic's practice.
- Round 3 ("Challenge"): 20 questions that go further: two steps, word problems, "what is wrong here?",
  mixed with earlier topics of the same course, a little beyond the check questions, still grade-appropriate.
- Between 15 and 30 per round is accepted; aim for 20. Mix `choice`, `number` and `word` questions
  (all-choice sets are poor). Every question: `stem`, `hint`, `solution` (1–6 steps, last step states the answer).
- **Never reuse a stem** from the topic's practice/check, from another topic, or inside your own sets (the
  verifier rejects the same stem anywhere in the course, case-insensitive). If a stem is naturally the same
  (e.g. "7 + 5 = ___"), change the numbers or the wording.
- Ids are assigned for you: `tNN-L2-pK`, `tNN-L3-pK`.
- Choice questions: 3 or 4 options, exactly one right, wrong options from real mistakes, vary the position of
  the right answer, no "all/none of the above", never name an option letter in a hint or solution.
- Everything accurate. If you are not sure of a fact, use a different one. Facts you are unsure about are the
  worst bug. Stay inside the topic's goals; do not teach new content in a question.
- Voice by grade: G1–G2 stems ≤ 12 words, simple words (they are read aloud); G3 short clear sentences.
  Child-safe, no brands, Thai names (Mali, Ton, Fah, Krit, Nok, Pim) and international names, baht for money.
- Language: the course language (English; Thai courses are Thai: correct spelling, IPST/curriculum terms; an
  English phrase inside a Thai course needs a Thai pair only where the course already does that).
- Use `figure` (a small plain SVG string, `figureAlt` required) or `table` only where a picture really helps.
- No calculator-sized numbers: G1 numbers to 100, G2 to 1000, G3 as in the topic.

## Maths (generators, exact answers)

Write `scripts/gen-rounds/<course>.mjs` like `g1-math.mjs`: one generator per topic and round, computing the
answer in JS, and give every `num` question a Python `check` expression (the verifier re-runs it). Use `rng`
pickers so a re-run is identical. Cover every goal of the topic with *varied* templates, not one template
repeated, and make Round 3 clearly harder. Run: `node scripts/gen-rounds/<course>.mjs`.

## Everything else (written banks)

Write the questions as plain JS data in a script in your scratchpad folder that ends with
`applyRounds("<course>", banks)` (import from
`file:///D:/AI/Code/ajarn-demo/scripts/gen-rounds/lib.mjs`; `banks = { t01: {2: [q...], 3: [q...]}, ... }`
and the question helpers `choice(r, ...)`, `num(...)`, `word(...)` are optional: plain objects work too).
`applyRounds` assigns ids, drops duplicate stems (and tells you how many) and writes the course file. Re-run
it until the notes are empty; it rewrites the levels each time.

## Check

`npm run -s verify:school -- <course>` must print `✓ <course>`; other courses may show errors while other
agents work, ignore those. Also run `node scripts/school-hours.mjs <grade>` to see your course's hours.
Then reread a random 10% of your questions for correctness and a child's point of view.

## Rules

- Only edit your own course file (and your own generator / scratch scripts). Do not touch other files, do not
  commit, do not deploy, do not run the dev server.
- Python/`npm` are available; no new packages.
- Final report (under 150 words): questions written per round, anything you were unsure about, any topic you
  could not make 15+ questions for.
