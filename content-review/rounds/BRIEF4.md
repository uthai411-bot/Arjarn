# Brief 4: finish the cartoon-class layer (episode + teach + watch) for every topic of one EP course

Project D:\AI\Code\ajarn-demo (Botopia School). Children aged 6–12, Thai children learning in English. Your task names
ONE course `<c>` (grade G, subject S). Course file `public/school/<c>.json`. Scratchpad: your own folder, named in your task.

## Goal
EVERY topic of the course must have all of: `quest`, `story {hook, ending}`, `facts`, `episode`, `teach`, `watch`.
Today some topics (mostly the newest ones, t15 and later, and in English the "Grammar Power-up" / "Word Ladder" units)
lack `episode`, `teach` and/or `watch`. Find them with a small Node script (topic has no `teach`, `episode` or `watch`)
and write the missing pieces. Do not touch topics that already have all three, except to fix an error you find.
Do NOT change `lesson`, `practice`, `check`, `levels`, goals, standard, ids or titles of any topic. Do not change `facts` unless
it refers to an old story that no longer fits.

## Read first
- `content-review/school/EPISODE-BRIEF.md` (episode and class rules; the bar for quality) and
  `content-review/school/WATCH-BRIEF.md` (G1–3) or `WATCH-BRIEF-G4-6.md` (G4–6): follow the rules for your grade band for
  lengths, mood tags, variety of openings and watch questions. Where those briefs say "rewrite", you only WRITE
  what is missing.
- `content-review/school/EPISODE-WORLDS.md`: the game world of your course. Also read the course's `cast` and TWO existing
  complete topics (episode + teach + watch) in your file to match world, voices, humour and length. The new episodes are new
  adventures in the SAME world with the SAME cast.
- `src/lib/school/types.ts` (Beat, StoryLine, Visual, Mood, Watch), `src/lib/school/AUTHORING.md`, and `scripts/verify-school.mjs`.
- For each topic you write: its `goals`, the whole `lesson`, `practice`, `check`, `story`, `facts`. The class (`teach`) must
  TEACH what the lesson teaches (same definitions, same method, same vocabulary), with different numbers or words.

## Per topic
| field | rules |
|---|---|
| `episode` | G1–2: 16–20 lines (≤ 12 words each); G3–4: 16–22 lines; G5–6: 18–24 lines (≤ 18 words). Moods on most lines, at least 2 `suspense`, 2 `hype`. Ends on the puzzle, with NO answer or giveaway hint. |
| `story.hook` | 3 lines, same puzzle, short. Add if missing; keep if present and consistent. |
| `story.ending` | 4–6 lines that solve the puzzle correctly, praise effort and strategy. Keep if present and consistent. |
| `quest` | short exciting level title ≤ 40 chars; keep if present. |
| `teach` | EXACTLY 2 `{part}` beats ("Power-up 1 · …", "Power-up 2 · …"), 18–30 beats, at least 3 check-ins (`ask`, 2–4 options, `answer`, `yes`, `no`; `no` explains the mistake without just giving the answer), pictures (`show`) where they help. Covers every goal of the topic: definition, steps, a worked example, a common mistake. Last beat links back to the game world. |
| `watch` | `mission` (what to look for), 3 `questions` (never graded; answerable from the idea itself because nobody can see the video; never say "the video showed"), `move` (a safe 20-second movement game using the idea). |

Variety: rotate openings (mystery, predict-then-check, spot the mistake, teach the robot, real-life errand, treasure hunt,
would-you-rather, build it, safe mini experiment with a grown-up, story with a missing ending); never the same twice in a
row; no "friends log into a game" opening. Teacher talks like a kind older brother or sister. Real things before symbols. No countdown or
loss pressure. No real brands, games, YouTubers or living people. Girls and boys equally active.

## Read-aloud (everything you write is spoken by a text-to-speech voice, so write for the ear)
- Write words, not symbols, where speech would stumble: say "times" or "multiplied by" in `who`-spoken text only when the visual
  carries the symbol; avoid unpronounceable strings (ids like t14, long URLs, code in spoken lines). Numbers and simple equations
  like "6 + 4 = 10" are fine. Keep one idea per line, no line over the word limit, no emoji-only lines, no markdown tables in spoken text.
- Speakers (`who`) are ONLY `"teacher"`, `"narrator"` or a cast name spelled exactly as in the course `cast`.
- English phonics / spelling topics: when a line is about a sound, write the letters in quotes ('sh'), not IPA.

## Accuracy (the most important part)
Every fact, definition, spelling, grammar rule, calculation and answer key must be correct and match the grade. If unsure
of a fact, use one you are sure of. Re-solve every check-in and every watch question without looking at the key. Exactly one
right option; options not nearly identical; vary the answer positions. Never ask for personal information. Experiments:
"with a grown-up" whenever anything could hurt. Computing: trace any code you show.
Maths class check-ins: do not copy a practice question; use fresh numbers; show the working.

## Mechanics
1. Write a script in your scratchpad that loads the JSON, sets only the missing fields, and writes it back keeping the file's
   own line endings (check for CRLF) and 2-space indent. Assert every other field is unchanged (deep-equal before/after).
   Work in batches of 3–4 topics and save as you go.
2. Run `node scripts/verify-school.mjs <c>` until it shows no errors AND no warnings for your course
   (`npm run -s verify:school -- <c>`; do not run it for other courses).
3. Re-read what you wrote as a strict editor, including the line lengths, the moods, whether the puzzle is leaked, whether the
   ending solves it, whether the class covers all goals, and whether each check-in is correct. Re-read at least 25% of the beats aloud in your head
   for pronounceability.
4. Edit only `public/school/<c>.json`. Do not edit media files (another agent finds the videos). No git, no builds, no servers.
5. Write `content-review/curriculum-gap/classes-<c>.md`: a table of topic id, title, which pieces you added, and any doubt.
Final message (short): topics done / total, the verifier's last line for your course, anything you were unsure about.
