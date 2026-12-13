# Brief: write ONE complete Botopia School course (content + story + episode + class), Grades 7–9

Project root: the git worktree you are told in your task (call it ROOT). Work only inside ROOT. Your course id
and game world are in your task. Earlier courses were made in three passes (WRITER-BRIEF.md, STORY-BRIEF.md,
EPISODE-BRIEF.md in this folder); you do all three layers in one go, at the same quality.

## Read first (all in ROOT)
- `src/lib/school/AUTHORING.md` — rules, shape, lengths, question rules, language, voice by grade band. Binding.
- `src/lib/school/types.ts` — the JSON type `CourseContent` (Topic, Question, StoryLine, Beat, Visual, Mood).
- `src/lib/school/catalog.ts` — your course entry (grade, family, lang) and teacher (speaker id is always `"teacher"`).
- `scripts/verify-school.mjs` — what is checked.
- `content-review/school/SYLLABUS.md` — the parent's topic list for your grade and subject. Cover all of it, plus
  the rest of that year's official programme (named there) so the year is complete.
- `content-review/school/WRITER-BRIEF.md`, `STORY-BRIEF.md`, `EPISODE-BRIEF.md` — subject notes, story and
  episode/class rules. Follow them, with the Grade 7–9 adjustments below.
- The model: `public/school/g6-<your subject>.json` (same subject, one grade lower; finished and approved).
  Read at least 3 whole topics. Match its structure, depth and quality, one grade harder. Also skim
  `public/school/g2-math.json` t01 episode/teach for the episode format. Do not reuse its content.

## Shape (every topic has every field — no verifier warnings allowed)
- 4–5 units, **13–14 topics**. Per topic: `id, title, goals (2–4), standard, lesson (7–10 blocks, 400–700 words,
  ≥1 text, ≥1 worked example, a terms block when vocabulary is new, a tip, end with a think), practice (7 or 8,
  easiest first, mixed kinds where the subject allows), check (exactly 2 new questions), quest, story {hook 3 lines,
  ending 4–6 lines}, facts (1–2, true and checkable), episode, teach`.
- Course: `id, lang, intro, cast (3: a girl, a boy and an animal/robot friend, ages 12–13 for Grade 7, +1 per grade),
  units`.
- `standard`: Grade 7–8 Maths/English/Science/Computing: "NC KS3 <subject>: <plain statement>". Grade 9:
  "IGCSE 0580 …" / "IGCSE 0500 …" / "IGCSE 0610/0620/0625 …" / "IGCSE 0478 …" with a plain description (never invent
  a syllabus number you are unsure of). Thai: "หลักสูตรแกนกลางฯ ท x.x ม.N: …". Social: "Thai core curriculum
  ส x.x M.N: …" (Social Studies at Grades 7–9 is written in English with Thai words in brackets where helpful).
  Add "· UK Year N" nowhere — the app shows the mapping itself.

## Grade 7–9 voice and lengths
- Reading level: textbook-clear, proper terminology, respectful, not babyish (AUTHORING "7–9" band).
- Episode: 24–34 lines, ≤ 22 words per line, narrator ≤ 1/3 of lines, moods on most lines (≥ 2 suspense, ≥ 2 hype,
  some curious); ends on the level's open puzzle with no answer or giveaway hint; teacher's last line sends them to
  "power up". Max 2 `show` pictures, never showing the answer.
- Class (`teach`): exactly 2 `{part}` beats ("Power-up 1 · …", "Power-up 2 · …"; Thai course: "พลังที่ 1 · …",
  "พลังที่ 2 · …"), 20–34 beats total, ≥ 4 check-ins spread over both pages, `no` replies explain without just
  giving the answer. It must really teach the goals (definitions, steps, a worked example) with numbers/words
  different from the practice questions. Last beat links back to the game world.
- story.hook 3 lines (same puzzle as the episode, short); story.ending 4–6 lines solving it correctly in the world,
  praising strategy/effort.
- Game world: the original world named in your task, used for every episode (game words welcome: quest, level,
  checkpoint, loot, boss, leaderboard, respawn). Never a real game, brand, YouTuber, or living person as a
  character.

## Quality bar (the most important part)
- **Accurate.** Every fact, date, definition, spelling, grammar rule and answer must be right. If unsure, pick an
  example you are sure of. Wrong content is the worst bug.
- Questions: solve every one yourself without the key. Exactly one correct option; distractors from real mistakes;
  vary answer positions; never name an option letter in hint/solution; hint nudges without giving it away; word
  answers list every acceptable form. Maths: every `number` question needs `check` (Python) + `value`; add
  check/value to calculation choice questions too (value must appear only in the correct option). Science/computing
  calculations: add check/value too. Computing code: trace every program by hand; indent code with U+00A0 ×4 as the
  model does.
- Original text only (no textbook/past-paper copying; literature: discuss, quote ≤ one short public-domain line).
- Child safety (CLAUDE.md): never ask for personal information (name, school, address, photos, passwords) in
  questions, think prompts or stories; experiments at home are done "with an adult"; anything with heat, chemicals,
  electricity from the mains, or sharp tools: say an adult must do/supervise it, or describe it as a demonstration
  only; first aid always starts with "get an adult / call for help first". Online-safety topics: tell a trusted
  adult. No scary content beyond mild game suspense; history and biology factual and calm; no political or
  religious opinion; Thai nation, religion and monarchy taught factually and respectfully as in Thai schools.
- No calculator needed below Grade 7; from Grade 7 keep numbers reasonable and state π's value when needed
  (use 3.14 or 22/7 and say which; check expressions must use the same value).
- Money in Grades 7–9: Thai baht (฿).

## Steps
1. Write the course with a script in your own scratch folder (named in your task), building the JSON object and
   writing `ROOT/public/school/<id>.json` as UTF-8, 2-space indent, `ensure_ascii=False` (or JSON.stringify(x,null,2)).
   Writing it in several parts (e.g. one unit per script part, merged at the end) is fine and recommended.
2. Run `node scripts/verify-school.mjs <id>` in ROOT until it prints `✓ <id>` with **no errors and no warnings**
   (it also rewrites public/school/index.json; that is expected — other writers run it too).
3. Re-read everything as a strict examiner and editor: answers, facts, safety, language, puzzle not leaked,
   ending solves it, class teaches the goals, check-in answers right. Fix and re-verify.

Edit no other file. No git commands, no npm install, no dev server.

Final message (short): units and topic titles, question counts, the verifier's line for your course, anything a
teacher should double-check (be honest about any fact or literature placement you were less than certain of).
