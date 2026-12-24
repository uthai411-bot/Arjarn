# Sky Bus English · Pre-A1 ("Hello") · syllabus for the unit authors

READ FIRST: DESIGN.md (sections 2.1, 5, 6, 8), pilot-level.json (the model of one finished level; it becomes en-pre/t01),
and the existing course files for the exact JSON shape (e.g. public/school/g1-english.json, only for shape).

## The learner
Anyone from age 5 to 80 who has never learned English. Content is identical for all ages: no baby talk, no adult-only topics.
Thai is the learner's language (Thai help shows by default in Pre-A1). The voice is American English (US).

## The cast (use ONLY these speakers)
- `teacher` = Teacher Wren, a warm songbird teacher (speaks in class beats; in episodes she may appear as `teacher`).
- `Bo` (boy, 8, new on the Sky Bus), `Mia` (girl, 15, loves music), `Dao` (woman, 34, baker with a big cake box), `narrator`.
- The Sky Bus flies a route over Thailand; every unit is one stop with a stamp in the passport.
- Running jokes: Dao's cake box (what is inside? revealed at the end of the course), Mia's songs, Bo's bird spotting.
- Episode: 15-19 lines, short (4-9 words), narrator + cast; new language appears in context FIRST. Never use a word outside the lists.

## Units, stops, levels (30 levels: tNN ids are permanent)
| Unit | Stop | Levels (id: title: function / grammar point) |
|---|---|---|
| u1 | Bangkok: first words | t01 Hello, I'm Bo (hello/goodbye, I'm, My name is, What's your name?, Nice to meet you) [pilot exists] · t02 How are you? (How are you? I'm fine/happy/tired/hungry/sad. Thank you. Please.) · t03 The first letters A-H (alphabet song, letter names and first sounds, Bo's name spelling) · t04 Numbers 1-10 (count, How many? one to ten, Dao's cakes) · t05 STATION SHOW (review unit; the Sky Bus door opens: say your name, ask a name, how are you, count to ten) |
| u2 | Chiang Mai: family | t06 My family (mum, dad, brother, sister; This is my ___.) · t07 Big family (grandma, grandpa, baby, friend, he/she: He is ___. She is ___.) · t08 Letters I-Q (names + sounds) · t09 Numbers 11-20 and age (How old are you? I'm eight.) · t10 STATION SHOW |
| u3 | Phuket: colours and things | t11 Colours (red, blue, green, yellow, black, white, pink, orange; It's red.) · t12 What is it? (It's a ___. ball, bag, book, pen, hat, cup, box; a/an) · t13 Letters R-Z (names + sounds; spelling short words) · t14 Final sounds (name/nay, hat/ha: listen for the last sound; minimal pairs; this level has NEW sound-trap focus; cat, hat, bed, bag, cup, dog, pig) · t15 STATION SHOW |
| u4 | Ayutthaya: food | t16 Fruit (apple, banana, mango, orange, grapes; I like ___.) · t17 I like / I don't like (do/don't like; rice, egg, fish, chicken, soup) · t18 Drinks and snacks (water, milk, juice, tea, cake, bread; Can I have ___, please?) · t19 How many? (numbers with food: two apples, plural -s sound, How many ___? ) · t20 STATION SHOW |
| u5 | Khao Yai: animals | t21 Animals (cat, dog, bird, fish, elephant, monkey, tiger, duck; What is it? It's a ___.) · t22 Big and small (big, small, long, short, tall; It is big. It has ___: legs, tail, wings) · t23 Where is it? (in, on, under, next to; Where's the ___? It's on the ___.) · t24 I can... (jump, run, swim, fly, climb, dance; I can ___. I can't ___.) · t25 STATION SHOW |
| u6 | Bangkok again: me and my day | t26 My body (head, hand, eye, ear, nose, mouth, leg, foot; touch your ___) · t27 My home (house, room, bed, door, window, table, chair; There is a ___.) · t28 Days and weather (Monday-Sunday, sunny, rainy, hot, cold; Today is ___. It's ___.) · t29 About me (Where are you from? I'm from Thailand. I'm a student/teacher/baker; I'm ___ years old; What do you like?) · t30 FINAL STATION SHOW (Dao's cake box opens; the learner introduces themselves in 5 sentences; WRITE a short self-introduction) |

Per unit the NEW words are exactly the unit's word list file `wordlists/en-pre/uN.txt` (you create it): about 25-40 words
per unit, 4-8 new words per level. A "level" teaches 4-8 new words (Pre-A1 only; the later stages teach 8-12).
Every English word in your level (episode, class, notes, practice, check, story, quest, audio) must be in base.txt, in
the lists of units 1..N, so plan your words first, write uN.txt, then author. Plurals with -s, 's and 3rd-person -s are
accepted automatically. Facts ("Did you know?") are exempt from the word gate but keep them short; Thai help allowed.
Letter levels (t03, t08, t13): the new "words" are letters and example words (A as in apple); list the example words.

## Level recipe (see DESIGN.md 2.1; it is the pilot's shape)
`id`, `title` (English), `goals` (2-4, English, with {{th: ...}}), `standard` ("CEFR Pre-A1 (aligned): can ..."), `quest` (<= 40 chars),
`lesson` blocks: text(s), table, example, terms (new words, 4-8 terms: `term` English; `meaning` = a picture emoji + {{th: Thai}}),
one `tip` (the Thai-speaker trap of the level: final consonant, ch/sh, th, v/w, r/l, plural -s, a/an... English + {{th: Thai}}),
and optionally `think`. `episode` 15-19 lines. `teach` 20-24 beats in 4 parts: first beat `{part}`, 3-7 `ask` check-ins (never graded),
2 "say it out loud" asks (`Did you say it out loud?` style), a `show` picture on most beats (emoji / big / table), part 4 has a
move beat (stand up, wave, point). `practice` = 12 questions, easiest first: p1-p3 REMEMBER (old words from earlier levels),
p4-p7 listening/vocab (at least 4 with `audio`: the English text the 🔊 button speaks; the stem must NOT contain the audio words
when the task is "which word did you hear?"), p8-p10 grammar/word order, p11 dictation (word question with `audio`), p12 one `write`
(2-3 simple sentences; checklist of 3 lines; `model`; `minWords` 2-6). `check` = 6 different questions (ids tNN-c1...). `story` {hook, ending}
(1-6 lines each), `facts` 1-2.
Question ids: tNN-p1..p12 and tNN-c1..c6. Unique stems. Mix answer positions. `hint` and `solution` steps in simple English,
each with an optional {{th: ...}} line help. NO option letters in hints.
Optional `say`: on a few questions (3-4 per level) a short phrase the learner can say aloud into the microphone ("Say it" button).
Optional but good: `levels` is NOT needed in Pre-A1.

## Thai help (mandatory convention)
ALL Thai text goes inside `{{th: ...}}` (the verifier fails Thai letters outside it). In `terms.meaning` use an emoji or short
picture-word plus the marker, e.g. `"meaning": "👋 {{th: สวัสดี}}"`. Hints and tips: English first, then `{{th: ...}}`.
Thai must be natural, short and correct. `speakable()` removes markers, so English voices never read Thai.

## Pre-A1 style
Sentences of 3-7 words. Present tense only (be, like, have, can, there is). Pictures: emoji everywhere. Warm, funny, no pressure.
No "wrong" in red: hints say "Almost! ..." Use "Listen, then tap." style stems with 🔊.

## Files you produce (unit N)
- `content-review/english-course/wordlists/en-pre/uN.txt` (new words, one per line, lower case)
- `content-review/english-course/en-pre/uN.json` = `{ "id": "uN", "title": "Sky Bus: ...", "topics": [ 5 topics ] }`
- check: `node scripts/verify-english.mjs --file content-review/english-course/en-pre/uN.json --course en-pre` (word gate, Thai rule, counts)
- full check: `node scripts/build-english.mjs en-pre` (assembles public/school/en-pre.json from all existing unit files) then
  `SCHOOL_PARTIAL=1 node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/verify-school.mjs en-pre` (general rules; the other units may be missing).
Do NOT edit other units, the engine, or the verifiers. Do not run git commands.
