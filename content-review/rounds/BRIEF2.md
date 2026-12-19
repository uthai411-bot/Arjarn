# Round 4 (exam style) and deeper lessons: EP subjects, G1-G6

Read `content-review/rounds/BRIEF.md` first (rules for questions, helpers, checks) and `src/lib/school/AUTHORING.md`.
Your course is one of math, english, science, computing at G1-G6. Two jobs, one agent per course.

## Job A: questions

- **G1-G3 courses:** Rounds 2 and 3 already exist. Write **Round 4 only** for every topic.
- **G4-G6 courses:** no rounds exist yet. Write **Round 2 (core), Round 3 (challenge) and Round 4** for every topic
  (read BRIEF.md for what Round 2 and 3 are; 20 questions each, 15-30 accepted).
- **Round 4 = exam style**, 15-20 questions per topic, written the way a real school exam asks, harder than Round 3:
  - at least half are typed answers (`number` or `word`), the rest `choice` with **4 options** (never 3);
  - mix earlier topics of the same course in (a quarter of the questions), two- and three-step problems,
    "find the mistake" (word answer: the wrong word/number), short reading or data contexts (a table, a mini
    passage, a log), explain-by-choosing-the-reason items, and for maths "show the working" questions whose last
    step is the typed answer;
  - no question may be answerable by guessing: no obviously silly options; typed answers list every accepted form;
  - hints may point at the method but never give the answer; solutions show the full working.
- Maths: generators in `scripts/gen-rounds/<course>.mjs` using `lib.mjs` helpers (`writeRounds` rewrites rounds 2
  and 3; for G1-G3 maths use `applyRounds` with generated banks so existing rounds 2 and 3 stay untouched).
  Every `num` has a Python `check`. Other subjects: banks + `applyRounds` (it only writes the rounds present in
  the banks, and keeps the others). Scratch scripts for banks go in your scratchpad folder.

## Job B: deeper lessons

Add teaching blocks to every topic's `lesson` with `deepen(courseId, {tNN: [blocks]})` from `lib.mjs`.
For each topic add 3-6 blocks that a child who struggles or a child who is curious both need:
- one or two more **worked examples** (`example`, graded: one easier than the existing ones, one harder),
- a **common mistakes** `tip` (what children really get wrong, and how to check),
- extra **terms** or a small `table` where the topic has vocabulary or a rule to compare,
- one "go further" `text` or `example` that stretches beyond the goals by one step (still inside the topic's
  standard; mark it with the title/lead-in "Go further:").
Target about +120 words per topic for G1-G2, +250-400 for G3-G6. Same language level as the existing blocks. Never
repeat an existing block, never change existing blocks, keep facts you are sure of (a wrong fact is the worst bug).
Max 20 blocks per lesson (the helper stops there and tells you).

## Check and report

`npm run -s verify:school -- <course>` must print `✓ <course>`. Reread a sample (at least 8%) of both jobs.
Only edit your own course file (and your generator). No commits, deploys or dev servers.
Final report under 120 words: counts per round, blocks added, anything uncertain (list facts you could not verify).
