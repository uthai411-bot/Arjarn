# Addendum: write the teacher-led class for NEW topics (curriculum-gap topics)

You write `content-review/lecture/<course>/<tNN>.json` for the topics in your task. These topics were added recently to `public/school/<course>.json` and have no `lecture` yet.
Follow the SUBJECT brief in this folder for the format, shape, language limits and models: maths = `BRIEF.md`, science = `BRIEF-science.md`, computing = `BRIEF-computing.md`, English = `BRIEF-english.md`. Everything in those briefs applies. The lessons learnt from the last audit are binding too:

1. The board is STICKY: a beat's `show` stays on screen until a later beat sets a new `show` or a new `{part}` starts. So (a) when the teacher starts a new example, give it its own `show`; (b) a beat that tells the child to read/look at/compare something must have it visible (own `show` or still standing in the same part); (c) NEVER leave a worked answer or a completed table standing under an `ask` whose answer it shows: give that ask its own `show` with only the question's material (or a plain "?" cell); (d) an ask is answerable from its own words + options + the visible board (passages, code, data, equations it needs must be on the board).
2. No cut-off lines: every spoken line is a complete sentence with all its numbers. Never split a decimal at its point. Re-read each line.
3. Teach exactly what the topic's goals say, at the level of its `standard`, with its methods and vocabulary (read the whole topic first: `lesson`, `practice`, `levels`, `check`), and cover EVERY goal in order. Asks must differ from the topic's practice/check/rounds questions.
4. Verify every number, fact and answer with code or by solving blind. A wrong fact is the worst mistake.
5. Run `node scripts/check-lecture.mjs <course> <tNN> ...` until 0 errors (one course per run), then `node scripts/audit-board.mjs <course>` as a hint list only. Do not edit public/school, do not run inject, polish or shuffle scripts, do not use git. Other agents write other topics at the same time.

Hand back (max 100 words): files written, checker result, topics where you doubt level, facts or wording.
