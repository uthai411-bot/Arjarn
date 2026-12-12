# Brief: add story episodes and cartoon classes to one AJARN School course

Project: D:\AI\Code\ajarn-demo. Your course id (and, for g2-math, which topics) is in your task.
The course file `public/school/<id>.json` is finished and approved. Your job is ONLY to add the
"episode + class" layer to EVERY topic (except the ones your task says to skip):

| field | what |
|---|---|
| `quest` | short exciting level title in the game world (replace the old one) |
| `episode` | the 2–3 minute story that opens the level (StoryLine[]) |
| `story.hook` | 3 lines: the same puzzle, short (used by "tell it another way") |
| `story.ending` | 4–6 lines: solves the puzzle inside the game world, celebration, teacher praise |
| `teach` | the cartoon class: exactly 2 pages (2 `{part}` beats) |

Change nothing else (lesson, practice, goals, facts, ids, titles, cast, intro stay exactly as they are).

## Read first
- The finished example: `public/school/g2-math.json`, topics t01–t03 (`episode`, `teach`, `story`, `quest`).
  Match its shape, energy and quality. This is the bar.
- `src/lib/school/types.ts` (StoryLine, Beat, Visual, Mood, RichText) and `scripts/verify-school.mjs`
  (what is checked).
- `src/lib/school/catalog.ts`: your course's grade, subject, teacher (speaker id is always `"teacher"`), language.
- Every topic in your course: goals, lesson, practice, the old `story` (its puzzle), `facts`.

## How the level plays (so you write for it)
1. **Episode** plays by itself like a game cutscene on a stage: teacher on the left, the student who talks
   on the right, one line at a time in a speech bubble, read aloud. Each line's `mood` changes the voice
   energy and the cartoon face, like a game YouTuber: `hype` (huge, "Let's GOOO!"), `excited`, `curious`
   (questions), `suspense` (slow, low: "Then the lights go out…"), `calm`, `sad`. No mood = guessed from
   punctuation. Narrator lines (`"narrator"`) are captions.
2. **Class** (`teach`): the same stage, 2 pages. It plays by itself and stops at each check-in question.
   The child taps only to turn the page.
3. **Quiz**: 5 of the existing practice questions (automatic).
4. **Ending** (`story.ending`) plays on the stage after the quiz.

## Your game world (original, never a real game)
Use ONE original game-like world for the whole course: the one in your task. The cast plays it, and the
teacher is the in-game guide. Use game words kids love (level, checkpoint, coins, power-up, boss,
leaderboard, loot chest, skin, respawn, quest, team-up), but never a real game, brand, YouTuber or
character name (no Minecraft, Roblox, Pokémon, Mario, Fortnite, Among Us, etc.) and no copied looks.
Each topic is a new episode in the same world, with a fresh situation.

## Episode rules
- Length: G1–2: 25–32 lines, 230–330 words, max ~12 words per line. G5: 28–36 lines, 300–420 words,
  max ~18 words per line. Thai courses: 25–34 lines, short lines (about 2–3 minutes read aloud).
- Speakers: only the course cast names, `"teacher"`, `"narrator"`. Narrator at most a third of the lines.
  Girls and boys equally active. Animal friends have their own personality.
- Put a `mood` on most lines and make the energy rise and fall: excited start → action/adventure →
  a problem (suspense) → characters disagree or try a wrong idea → the puzzle appears → end on the
  open question (curious), then the teacher's last line sends them to "power up" (learn). Include at least
  2 `suspense`, 2 `hype`, and a couple of `curious` lines.
- The episode ends on the level's puzzle with **no answer and no hint that gives it away**.
- Keep the topic's existing puzzle (from the old story) but move it into the game world. Copy every
  number and puzzle word EXACTLY (including a character's deliberate mistake). If the old puzzle cannot
  fit, make a new one that this topic's lesson solves.
- `show` (a picture under the stage) is optional, 0–2 per episode: `big`, `emoji`, `table`, `line`,
  `blocks` (place value only). Never show the answer.

## Class (`teach`) rules
- Exactly 2 pages: start with `{part: "Power-up 1 · …"}`, a second `{part: "Power-up 2 · …"}` in the middle
  (Thai: `"พลังที่ 1 · …"`, `"พลังที่ 2 · …"`). Total 18–34 beats.
- It TEACHES the topic properly: cover the goals and the key ideas of the lesson (definitions, steps,
  worked examples), as a dialogue. The teacher explains; the cast tries, makes a common mistake, gets
  corrected. Short lines (same word limits as the episode).
- At least 3 check-ins (`{who, ask, options (2–4), answer (index), yes, no}`), spread over both pages.
  `no` gently explains the mistake without just saying the answer; `yes` praises and says why.
- Use pictures where they help (`show`).
- Use different numbers/words from the practice questions, so the quiz is not a copy.
- The last beat links back: e.g. "Now you know … Back to the <world thing>!".
- Facts must be correct for the grade. If unsure of a fact, leave it out.

## Language and safety
- English courses: simple, natural English for the grade. Thai courses (g1-thai, g2-thai, g5-thai):
  everything in natural Thai for children (names in Thai as in the cast).
- Child safety: no personal info, no secrets from parents, nothing dangerous to copy; first aid always
  "tell a grown-up" first. No scary content beyond mild game suspense. No dark patterns.

## Steps
1. Write a Node or Python script in C:\Users\USER\AppData\Local\Temp\claude\s\618950114588\scratchpad
   (name it `<id>_episodes.*`) that loads the JSON, sets the fields, and writes it back keeping the file
   format: UTF-8, 2-space indent, CRLF line endings, same trailing newline. Assert every other field is
   unchanged.
2. Run `node scripts/verify-school.mjs <id>` until it shows no errors (it may rewrite
   public/school/index.json; that is expected).
3. Re-read everything as a strict editor: puzzle not leaked, ending solves it correctly, class teaches the
   goals, check-in answers correct, moods varied, line lengths OK, facts true, language right for the grade.
Edit no other file. No git.

Final message (short): game world, number of topics done, one example episode opening (3 lines), the
verifier's last line, anything you were unsure of.
