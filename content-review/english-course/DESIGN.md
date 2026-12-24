# Sky Bus English: an English-from-zero course for Botopia School

Status: DESIGN + PILOT, 2026-12-24. Working title "Sky Bus English" (teacher: Teacher Wren, the existing English teacher).
Files here: `DESIGN.md` (this), `pilot-level.json` (one full Pre-A1 level, `en-pre` t01), `pilot-placement.json` (12 of ~120 placement items).
Nothing outside `content-review/english-course/` was touched. Read with `CLAUDE.md` (hooks are the parent's choice, gentle by default, no pressure timers, no paid loot).

## 0. Decisions in one page

| # | Decision |
|---|---|
| D1 | One ladder, not one course per age: Pre-A1 -> A1 -> A2 -> B1 (-> B2 optional). Age changes the skin and the defaults, never the level. |
| D2 | Five School courses on the existing engine: `en-pre` (30 levels), `en-a1` (60), `en-a2` (60), `en-b1` (60), `en-b2` (60, optional). 210 levels to B1, 270 to B2. One level = one `Topic` = 15-20 min. |
| D3 | Every level reuses the existing episode -> class -> notes -> practice -> reward flow (`episode`+`teach`+`lesson`+`practice`+`check`+`story`+`facts`). No new level format. |
| D4 | Placement test: adaptive, 12-14 questions, ~10 min, a new page + a JSON bank of Questions (same shapes as lessons). Gives no rewards, so there is nothing to cheat for. |
| D5 | One story world for all ages: the Sky Bus and its three passengers (Bo 8, Mia 15, Dao 34) plus Teacher Wren. Everyone finds a character who looks like them. |
| D6 | Thai explanations on by default for Pre-A1 and A1, fading out by B1 (child can switch on screen). |
| D7 | Pronunciation: model voice + slow replay + say-it-aloud self-check. Speech recognition is optional, off by default, parent switch (audio goes to the browser vendor). |
| D8 | Engagement is the gentle default (stars, word cards, stamps, spaced "Remember" items, weekly station show). Day-chain and daily chest are the existing per-child parent hooks, extended to this course. |
| D9 | Engine work is small: 3 needed changes (E1 question audio, E2 catalog + home card, E4 placement page) + 5 optional (section 7). |

## 1. Learners and age bands

| Band | Typical learner | What they need | Defaults the app sets (all changeable) |
|---|---|---|---|
| 5-8 | cannot read well yet, even in Thai | pictures, sound, songs-and-chants, big buttons, no typing early | Pre-A1 first; read-aloud on every line; voice speed 0.8; Thai help on; emoji pictures in every question; "write" tasks become pick-and-say |
| 9-12 | reads Thai, learns English at school | clear rules, small wins, jokes, collecting | speed 0.9; Thai help on to A1, "tap to show" in A2; short write tasks |
| 13-17 | school English, exams, games, music | real texts (chat, menus, signs, songs), fast progress, no baby tone | speed 1.0; Thai help "tap to show" from A1 high; "Your turn" writing about their own life |
| Adult / parent | learning for work, travel, helping a child | respect for their time, grammar in one clear sentence, real situations | speed 1.0; Thai help fades after A1; chrome uses the app's "senior" look; same levels, no cartoon tone beyond the story |

How one course serves all four:
1. **Shared skill ladder.** The language content (words, grammar, functions) of a level is identical for everyone. The CEFR descriptor decides the content, not the age.
2. **Universal themes.** Topics are things every age needs: greetings, family, food, shopping, routines, travel, health, work, plans, opinions. No school-only or baby-only vocabulary in the spine.
3. **Mixed-age cast** (Bo 8, Mia 15, Dao 34, Teacher Wren a songbird) so story lines are not childish for adults and not adult-only for children.
4. **Skins are presentation defaults** (voice speed, Thai help, chrome band, write prompts). v1 has no age-specific content. v2 option (E6): a `for: ["kid"|"teen"|"adult"]` tag on practice questions so a unit can carry two or three flavours of the same drill.
5. A parent can follow the same ladder on their own profile and learn together (open question Q5).

## 2. The level ladder

CEFR is used as a content scale ("aligned to the descriptors"), not a certificate. Honest hours: the app covers a core spine of about 60 hours to B1 at 17 min a level; real CEFR guided hours are 3-6 times larger, so speaking with real people is still needed (the closing screen of each stage says so).

| Stage | Course id | Levels | Units | ~Hours | What the learner can do at the end |
|---|---|---|---|---|---|
| Pre-A1 "Hello" | `en-pre` | 30 | 6 x 5 | 9 | Alphabet + letter sounds, 150 first words, greetings, name, numbers 1-20, colours, family, "I like", "this is" |
| A1 "Traveller" | `en-a1` | 60 | 12 x 5 | 17 | Daily routine, food and shopping, directions, can/can't, present simple/continuous, there is/are, simple forms and messages (about 600 words) |
| A2 "Explorer" | `en-a2` | 60 | 12 x 5 | 17 | Past simple, future plans, comparing, describing people and places, short emails, understanding short real texts (about 1,500 words) |
| B1 "Speaker" | `en-b1` | 60 | 12 x 5 | 17 | Present perfect, conditionals, opinions and reasons, longer texts and talks, stories and emails (about 2,500 words) |
| B2 "Fluent" (optional) | `en-b2` | 60 | 12 x 5 | 17 | Arguments, formal and informal register, passive, reported speech, nuance. After this the child is ready for the EP-style `g7`-`g12` English courses |

Unit pattern (5 levels): L1-L4 teach new language (one function + one grammar point + 8-12 words each); L5 is the **Station Show**: a review level that remixes the unit (words recycled from L1-L4 and from earlier units) with a longer story and a "write about yourself" finale. Each unit is one stop on the Sky Bus route (a city/place) with a stamp in the passport.

Map overlay (existing `public/school/map/<course>.json`): `land` per unit (e.g. city, beach, mountain), one emoji icon per level, `labelTh`, and `needs` only inside a unit (L2 needs L1, ...), so a child can still jump between units.

### 2.1 One level, minute by minute (target 17 min, range 15-20)

Written to the existing step order in `TopicView.buildSteps` (episode -> class -> notes -> practice -> end), so no engine change.

| Clock | Part | Engine field / step | Skill | Notes |
|---|---|---|---|---|
| (before) | Warm-up "Remember" (optional, 2-3 min) | `/school/<course>/review` (Leitner, REVIEW_DAYS 1,3,7,14,30,60) and the "today" mix | review | Suggested on the course page when something is due; never forced |
| 0:00-2:30 | Story episode | `episode` (15-19 voiced lines, cast) | listen | New language appears in context first, recycles 3 old words |
| 2:30-7:30 | Class in 4 parts | `teach` (20-24 beats, 3-7 `ask`) | listen, speak | Part 1-3 new language; every part has a picture (`show`); 2 "say it out loud" self-check asks; Part 4 = a move beat (stand up, wave, point) |
| 7:30-8:30 | Notes | `lesson` blocks (text, table, example, terms, tip, think) | read | Thai meanings in `terms`; a pronunciation `tip` for the Thai-speaker trap of this level |
| 8:30-14:30 | Practice, 12 questions | `practice` (12) | listen, read, write | p1-p3 "Remember" (old words); p4-p7 listen/vocab; p8-p10 grammar and word order; p11 dictation (listen and type); p12 `write` with checklist. Easiest first |
| 14:30-16:00 | Exit check | the practice score itself | | 90% = 3 stars, 75% = 2, 60% = 1 (existing `stars()`); a missed question shows hint then solution |
| 16:00-17:00 | Reward | end page: stars, `story.ending`, `facts` ("Did you know?"), Botopia Bits via the existing report path | | Word cards of the level shown ("6 new words"); no loot box |
| (not in the level) | `check` (6 questions) | course check test and unit test-out | | Different questions from practice |
| optional | `levels` Rounds 2-4 (10-30 questions each) | extra practice | | Authored from A2 on only |

Mini-game: v1 = the **move beat** in Part 4 and the existing Botopia "Take a break" card. A language mini-game (match/listen-tap) is a later add (outside this plan).

Authoring rules per level: 8-12 new words, 1 grammar point, 1 function; each new word appears in at least 3 different places (episode, class, practice); at most 1 new sound trap; every English word used must be in the cumulative word list of that level or an earlier one (section 8).

## 3. Placement test

Purpose: put every learner (a 5-year-old and a 40-year-old) on the right first level in about 10 minutes, without a bad feeling.

**Bank.** `public/school/en-placement.json`: ~120 items, 12 per band, 10 bands (0 Pre-A1 first words ... 9 B2). Each item is a normal `Question` (choice, or word for B-bands) + `band` + `skill` (sound, vocab, grammar, listen, read). Shape and 12 samples: `pilot-placement.json`. Listening items use the `audio` field (E1). Writing and speaking are not tested (too slow and not auto-markable), so the test tops out at B2 and says so.

**Flow (all on one page, no timer shown).**
1. "How much English do you know?" Four big buttons with pictures: never / a little / some / a lot -> start band 0 / 1 / 3 / 5. The parent can set it first.
2. Each item has the answer buttons and one friendly button, **"I haven't learned this yet"** (skip). Skips are not shamed and not marked wrong in the message; they count as a miss for the maths.
3. Staircase: right -> band +1 (two rights in a row at the same band -> +2); wrong or skip -> band -1. Pick a random unseen item of the new band; keep the skill rotating so no one skill decides the result.
4. Stop at 14 items, or after 10 items once there have been 2 up-down reversals, or after 3 skips in a row (then: "That is totally fine, we start with the very first words").
5. Estimate = the mean of the bands at the reversals (rounded down); if too few reversals, the highest band with 2 of the last 3 right.
6. **Start band = estimate - 1** (a warm landing: the first level feels easy). The result card shows the stage in friendly words ("You are an A1 Traveller"), the first level, and two buttons: "Start one stage lower" and "Start here". The parent card can override.

**Avoiding frustration.** Cap of 14 items; the first two items are always easy (band 0-1 or self-reported band -1); no red marks (the answer is revealed softly: "It was *went*. We'll learn it."); no stars, Bits or badges for the placement (nothing to chase, nothing to fake); a visible "Stop for now" that keeps the answers and lets the learner continue later.

**Re-test.** A button "Check my level again" on the course page, any time, always. It prefers unseen items (the seen ids are saved). A result lower than the child's real progress changes nothing ("keep going!"); a higher result moves the start forward and marks the skipped levels as done by placement (E5). Levels already played are never taken away. Unit "test out" (existing, 10 questions, 80%) stays as the way to skip single units later.

**Mapping to levels.** `start` table in the placement file (band -> `{course, topic}`); band 0 = `en-pre/t01`, 1 = `en-pre/t09`, 2 = `en-a1/t01`, 3 = `en-a1/t13`, 4 = `en-a1/t37`, 5 = `en-a2/t01`, 6 = `en-a2/t31`, 7 = `en-b1/t01`, 8 = `en-b1/t31`, 9 = `en-b2/t01`. The topic ids after `t01` are placeholders until each course exists; `verify-english.mjs` checks every id in `start` exists.

## 4. Engagement and daily habit

Principles from `CLAUDE.md`: the parent decides how hard the game pulls; default gentle; no streak loss, no pressure timers, no real-money items, no paid or random-paid loot.

| Layer | What the child sees | Cost / default |
|---|---|---|
| Story arc | The Sky Bus route: each unit is a stop (Bangkok market, a beach, a snowy village ...), each level a short chapter with a cliffhanger line in `story.hook` that the next level resolves. Recurring cast, a running joke per unit (Dao's cake box, Mia's songs, Bo's pet bird-spotting) | free, always on |
| Stars and passport | 1-3 stars per level (existing); a stamp per finished unit (map overlay icon changes); stage "boarding pass" at the end of Pre-A1/A1/A2/B1 | free, always on |
| Word cards | Each level lists its new words as cards ("6 new words"); collected into a Word Album per stage | free; v1 = the `terms` list on the end page, album page is optional |
| Spaced "Remember" | 3 old words in every level's practice (p1-p3) + the existing Leitner review page; the course page says "3 words are waiting" (suggestion, not a debt) | free, on, no penalty if skipped |
| Mini-challenges | Station Show each unit; a weekly "Echo Challenge" = the existing mixed round ("today" mix / Round 5 per unit) of 10 questions | free, optional |
| Variety inside a level | listen -> look -> say -> tap -> type -> write -> move: no two consecutive steps of the same kind for more than ~3 minutes | free |
| Cosmetic rewards | Botopia Bits and stickers through the existing reward path; unit stamp art; Wren stickers; nothing buys power | free |
| Day-chain and daily chest | existing per-child parent hooks (`motivation.hooks`): finishing a ladder level counts as a day (E8); chain restarts quietly at 1 | OFF by default; parent switch |
| Soft end | existing "good stopping point" after ~20 min; one level is already 17 min | existing |
| Family Schedule | "Brain break" suggests the next ladder level when English is one of the parent's chosen subjects (E2) | existing |

What we deliberately do not do: lives, hearts, timers, leaderboards between siblings, daily-loss streaks, "buy back your streak", random loot with money, nagging notifications.

Daily rhythm that works for every age: 1 level a day, 15-20 min. A missed day costs nothing; the next session opens with 3 "Remember" questions to bring old words back.

## 5. Pronunciation and listening (what the app can really do)

What exists now: English read-aloud through browser voices, and the cast voices (`BANK_E`: teacher Emma, girl Ava, boy Andrew, small Ana) from `voice.ts`/`server-voice.ts`; speed setting 0.7-1.2; Thai neural voice for Thai. A speech-recognition wrapper already exists (`VoiceTyping.tsx`, `SpeechRecognition` en-US/th-TH) in Botopia chat. Lesson blocks, episode lines and class beats are voiced; **practice questions have no audio button today**.

Plan:
- **Listening (core).** E1 adds `audio` to a question: the stem shows "Listen", the 🔊 speaks `audio` (also slow: a "turtle" button speaks at 0.7). Every level has at least 4 listening items; Pre-A1 has them in almost every question. Dictation (listen and type) from Pre-A1 L8.
- **Speaking, default = self-check.** Class beats ask the learner to say a line out loud, then tap "I said it" or "play it again" (this works today, see the pilot). The model voice is one accent (US, as the voice banks pick `en-US` first), consistent all through.
- **Speaking, optional = recognised.** E9 adds a small "Say it" button using the same browser recognition as `VoiceTyping`: it compares what was heard with the target (>= 70% of words) and answers with a smile or "try once more". Not graded, never blocks progress, **off by default**, parent switch, because Chrome sends audio to the browser vendor's server; the screen says so in Thai and English. Same safety wording as the chat voice typing.
- **Sound traps get their own mini-levels** (see section 6): minimal-pair listening (ship/sheep, rice/lice, sing/sink), final-consonant listening ("hat/ha", "ten/te"), stress and the sentence rise for questions.
- **Honest limits.** TTS is not a person; a browser cannot judge an accent. The course teaches to be understood, not to sound native, and the parent page says so.

## 6. Thai-speaking learners

**Thai help.** A Thai gloss next to new words and a short Thai explanation of each grammar point. Today (no engine change) Thai goes in `terms.meaning`, `tip`, `hint` and `solution` (the pilot does this). E3 adds an inline marker `{{th: ...}}` that the page shows or hides by the learner's Thai-help setting and that read-aloud skips (otherwise the English voice would try to read Thai). Default by stage: Pre-A1 on, A1 on (tap to show for age 13+), A2 tap to show, B1 off. Explanations are Thai-first only where English would be too hard; they are never a translation of every line.

**Known Thai-speaker difficulties, each owned by a level or mini-level:**

| Area | Typical error | Where it is taught |
|---|---|---|
| Final consonants | "name" -> "nay", "hat" -> "ha", missing -s, -t, -k, -d | Pre-A1 unit 3 and every level's pronunciation `tip` ("close your lips for m"); final-sound listening items |
| Tones leaking | rising or falling pitch on the wrong word; Thai tone on English words | Unit "Melody": sentence stress, question rise vs statement fall, chunking |
| Consonant clusters | street -> "sa-treet", plan, school | A1 unit "Blends" |
| Sounds with no Thai twin | /th/, /v/, /z/, /sh/ vs /ch/, /r/ vs /l/, short vs long vowels (ship/sheep) | Minimal-pair mini-levels in Pre-A1 and A1 |
| Plurals | "two book", "many people(s)" | A1 u4 (a/an, plurals, much/many) |
| Articles a/an/the | omitted or overused | A1 u3, revisited A2 (the zero article) |
| Verb be | "She very tall", "He go school" | A1 u1-u2 (be, then "does/doesn't") |
| Third person -s | "She like" | A1 u5, tag in Remember items |
| Tenses | no change of verb for time ("Yesterday I go") | A2 u1-u3 with a time-line picture; present perfect in B1 |
| Word order | adjective after noun, question order | A1 u2, u6 |
| Politeness | khrap/kha, "please" over-used or missing | A1 functional units |

Each level has one "Thai-speaker trap" `tip` block; the authoring checklist asks for it (section 8).

## 7. Data model and engine changes

**Reused unchanged:** `CourseContent`/`Unit`/`Topic` JSON (the pilot is exactly this shape); `episode`/`teach`/`lesson`/`practice`/`check`/`story`/`facts`/`quest`; question kinds `choice`/`word`/`write`; cast with `look`; `levels` rounds; map overlays with `needs`; stars, Leitner review, unit test-out, `saveTestOut`; Family Schedule; voice banks; parent card pattern (profile flags like `aiAllowed`); Botopia motivation hooks and Bits.

**Ids.** Courses `en-pre`, `en-a1`, `en-a2`, `en-b1`, `en-b2`; files `public/school/<id>.json`; topic ids `t01..t60` are permanent (existing rule); unit ids `u1..u12`; placement bank `public/school/en-placement.json` (not a course, not in `index.json`).

**Engine changes, precisely:**

| # | Change | Files | Size | Needed? |
|---|---|---|---|---|
| E1 | `audio?: string` on `QuestionBase`; `QuestionBody` shows a 🔊 button (and a slow 🐢 button) that speaks `audio` (or the stem for English-language questions when no `audio` is given); `speak()` already exists. Verifier: `audio` is a non-empty string up to 200 characters, and an `ladder` listening stem must have `audio` | `src/lib/school/types.ts`, `src/components/school/QuestionCard.tsx`, `scripts/verify-school.mjs` | ~40 lines | YES (Pre-A1 cannot work without it) |
| E2 | Five catalog entries with `ladder: true`, `grade: 3` (a technical value: gives practice 5-15 and lesson rules), `family: "english"`, `lang: "en"`; hidden from the grade shelf (`coursesOf` filter); one "English from zero" card on `SchoolHome` with the placement entry; `TopicView` uses `band(ageGrade(age))` for ladder courses instead of `band(course.grade)`; `suggestLevel` also looks at the ladder when English is chosen | `catalog.ts`, `SchoolHome.tsx`, `TopicView.tsx`, `src/lib/schedule/suggest.ts` | ~60 lines | YES |
| E3 | Inline Thai help `{{th: ...}}` hidden or shown by a setting, skipped by `speakable()` and `lessonText()`; verifier checks it is balanced and contains Thai | rich-text renderer used by `Rich`, `voice.ts`, `shared.tsx`, `verify-school.mjs`, profile flag `thaiHelp` | ~50 lines | Recommended before A1; the pilot works without it |
| E4 | Placement page `/school/english-placement` (static), pure algorithm `src/lib/school/placement.ts` (node-testable like `motivation.ts`), result saved as `rec.placement = {band, at, version, seen[]}`, start level stored as `rec.english = {start: {course, topic}}`; the course page highlights the start level | new `src/app/school/english-placement/page.tsx`, `src/components/school/PlacementView.tsx`, `placement.ts`, `progress.ts` (type) | ~250 lines | YES |
| E5 | `TopicResult.via` also `"placement"`; `stars()` shows 0 stars for it; `levelOpen`/`missingNeeds` and `topicsDone` treat it as done; `saveTestOut`-style `savePlacement(course, topics)` | `progress.ts`, `game.ts` | ~25 lines | Recommended (otherwise skipped levels look unplayed) |
| E6 | Age flavour: `for?: ("kid"|"teen"|"adult")[]` on a `Question`, filtered in `quizOf` by the profile age | `types.ts`, `TopicView.tsx`, verifier | ~20 lines | v2, optional |
| E7 | Parent card section "English": Thai help (on / tap to show / off), default speed, recognised-speech switch (default off), "re-test allowed" is always on; same style as `aiAllowed` | `SchoolParentCard.tsx`, new `english-switch.ts` | ~80 lines | Recommended |
| E8 | Finishing a ladder level calls `touchChain` / chest when the child's hooks are on (the same call Botopia makes) | `TopicView.tsx` end step, `motivation.ts` import | ~10 lines | Optional, matches the parent's hook choice |
| E9 | "Say it" button: recognised speech against target text, reusing `recCtor` from `VoiceTyping.tsx` (export it) | new `SayIt.tsx`, `QuestionCard.tsx` or `teach` beat | ~120 lines | Optional |

New verifier `scripts/verify-english.mjs` (run with `verify:school`): placement bank (items per band >= 12, skills mix, `checkQuestion` rules exported from `verify-school.mjs`, `start` ids exist) and the lexical gate (section 8). No existing source file was edited by this design job.

**Dependencies on other jobs.** `verify-school.mjs` currently needs every course id in `catalog.ts`, so no ladder file can pass the real verifier before E2. The two pilot files were validated with a scratch copy of the verifier (section 9).

## 8. Quality checks and build plan

**Automatic (existing + new):**
- `verify-school` rules for every level: 8-60 topics and 3-14 units per course; 5-15 practice, 5+ check; ids `tNN-pK`/`tNN-cK`; unique stems; no "all of the above"; no option letters in hints; episode 15-45 lines, class 15-45 beats with 3+ asks.
- **Lexical gate** (new): each course has `wordlist-<id>.txt`, cumulative per unit. Every word in `episode`, `teach`, `lesson` and `practice` must be in the list up to that level, plus names. A level that uses an unseen word fails. This is the main guard against content that is too hard for the stage.
- Per-level counts: 8-12 new words, at least 4 listening items, at least 1 `write`, 1 Thai-speaker `tip`, 3 "Remember" items.
- Answer-position balance (existing warning), duplicate-stem check across the course.

**Human/agent review (per stage):**
- A native-level English proofreader agent on 100% of Pre-A1 and A1 text, 20% sample after that.
- A "Thai-speaker" reviewer agent checks every Thai gloss and the trap `tip`.
- A 10-minute listen-through of the TTS for each unit (flag words the voice mispronounces; fix with respelling in `audio`).
- Real-child pilot: one child plays `en-pre` t01-t05 and the parent reports time per level (target 15-20) and boredom points.

**Sizes.** One level JSON is about 14-18 KB (pilot ~17 KB); `en-pre` ~0.5 MB, each of the others ~1 MB. The static site's file-count limit is not an issue (5 files).

**Order and splitting across agents.**
1. Parent approves this design and the pilot (a tablet check of `pilot-level.json` after E1/E2).
2. Engine E1, E2, E4 (+E5, E7) by one engineer agent.
3. `en-pre` (30 levels): 1 author agent per unit (6 agents x 5 levels), a unit brief per agent (word list, grammar point per level, story beat, trap tip, previous unit's last words). Then one editor agent for the whole course (voice consistency, lexical gate, story continuity).
4. Placement bank: 120 items (12 per band) by 2 authors; calibrate with the lexical gate and a real child run.
5. `en-a1`, `en-a2`, `en-b1`: 12 unit-agents each in 2-3 waves, then an editor agent per course. `en-b2` only if the parent wants it.
6. Map overlays, `labelTh`, cast art can run in parallel with the next stage.

Rough effort by units of "one level = one agent task": 270 levels, 54 unit tasks, about 6-8 waves.

## 9. Pilot validation (what was checked)

`pilot-level.json`: Pre-A1 `en-pre/u1/t01`, "Hello, I'm Bo": 7 lesson blocks, episode 18 lines, class 21 beats (5 `ask`, 2 of them say-it-aloud checks, 1 move beat), 12 practice (4 listening with `audio`, 3 word/typing, 1 `write`), 6 check, quest, story, facts. Run through a scratch copy of `scripts/verify-school.mjs` (same rules, course stub grade 3): the only errors are the course-level counts that one level cannot meet ("needs 3-14 units", "needs 8-60 topics"). No warnings after a few lesson words were added. `audio` is an unknown field to the verifier (ignored) and to the app today (needs E1).

`pilot-placement.json`: 12 items over bands 0-8, run through the same `checkQuestion`: 0 errors. 5 skills present (sound, vocab, grammar, read, listen).

Known limitation of the pilot until E1/E3: listening questions have no 🔊 in the app yet, and Thai text in `terms`/`tip`/`hint` would be read aloud by the English voice if "Read to me" is tapped on the notes page.

## 10. Risks and open questions for the parent

Risks: (1) 270 levels is a large authoring job; B2 and age skins are the first to cut. (2) TTS accent and some words may sound wrong; needs a listen-through. (3) Speech recognition sends audio out of the app (hence off by default). (4) A self-study app cannot replace speaking with people; the course says so. (5) The placement bank needs real-child calibration, the first bands especially.

Open questions (the parent decides):
1. Where to show it: a card "English from zero" next to the grades (recommended), or inside Grade 1 only?
2. Accent: US everywhere (what the voice banks pick today), or UK?
3. Mic and recognised speech: allow as an optional parent switch, or keep self-check only?
4. Thai help default: on for Pre-A1 and A1 for all ages, or off for teens and adults from the start?
5. Can the parent (or another adult) learn on a profile of their own, and is the senior look OK? Does a profile allow an adult age?
6. B2: build it now or after B1 is in use?
7. Cast: keep Bo, Mia, Dao and Teacher Wren, or use other (for example Thai) names and faces?
8. Day-chain and daily chest for English: use the same per-child hooks as Botopia (recommended)?
9. Should finishing a stage show a "certificate"? Recommended wording: "I finished A1 in Botopia", never an official CEFR claim.
