# Sky Bus English · B2 ("Fluent") · syllabus for the unit authors

READ FIRST: `en-pre-syllabus.md` (recipe, JSON shape, Thai-help convention, verify commands), `en-b1-syllabus.md` (B1 deltas; B2 follows them with the changes below). Model level: `en-b1/u5.json` (t21). `DESIGN.md` 2.1.
Known words: `wordlists/en-pre/*`, `en-a1/*`, `en-a2/*`, `en-b1/*` (all), `en-b2/base.txt`, your own `en-b2/uN.txt`.

## Learner
Finished B1 (about 2,500 words). Any age. Cast as before (`teacher`, `Bo`, `Mia`, `Dao`, `narrator`; lowercase `teacher`). The Sky Bus now flies around the world; the unit stops are cities. Bo is a teen travel writer, Mia a songwriter on tour, Dao runs a pop-up café. Texts are authentic-style: articles, essays, interviews, talks, formal letters.

## DELTAS from B1
- Course `en-b2`, 12 units × 5 levels = 60 levels, ids t01..t60 (unit N: t(5N-4)..t(5N)); L5 is a STATION SHOW.
- 14–18 new words per level (academic/topic words, collocations, phrasal verbs), list every new word and inflection in `wordlists/en-b2/uN.txt`.
- Sentences up to 25 words; reading texts 150–250 words in lessons and checks; listening `audio` up to 200 chars.
- Thai help OFF by default; keep `{{th: ...}}` only for goals and a few terms; hints/solutions in English. No Thai required in `tip`s except one short trap line per level.
- `write` questions: `minWords` MUST be ≤ 60 (verifier cap), p12 minWords 50–60; the model answer may be longer (80–150 words). Checklist 4–5 lines. Station Shows ask for a longer text but keep minWords 60.
- Practice 12: p1–p3 REMEMBER older units, 5+ listening, 3–4 `say`, 6+ typed/write. Add error-correction and transformation items (type the corrected sentence, rewrite with a given word).
- Rules: hints never name an option letter; no `...`/`___` inside `{{th: }}`; no options differing only by case unless about capitals; every lesson has an `example` block; stems may repeat only when audio/options/hint differ; speakers only the cast.

## Units (tNN permanent)
| Unit | Stop | Levels |
|---|---|---|
| u1 | London: Tenses in depth | t01 Tense review and contrast · t02 Present perfect continuous vs simple, stative verbs · t03 Narrative: past perfect continuous, used to/would · t04 Future in the past and future perfect continuous · t05 STATION SHOW (an anecdote with mixed tenses) |
| u2 | Paris: Conditionals and wishes | t06 Mixed conditionals · t07 Inversion in conditionals; as long as, provided that · t08 Wish, if only, would rather · t09 Hypothesising in a debate (listening) · t10 STATION SHOW (what if...?) |
| u3 | Berlin: Passive and causative | t11 Passive with modals and continuous · t12 Impersonal passives (it is said that) · t13 Causative: have, get, make, let · t14 Reporting structures: they say, he is believed to · t15 STATION SHOW (a news report) |
| u4 | Rome: Reported speech and reporting | t16 Reported speech review (tense shifts, time words) · t17 Reporting verbs with patterns · t18 Summarising and paraphrasing · t19 Quoting and attributing sources · t20 STATION SHOW (summarise an interview) |
| u5 | Madrid: Modality and nuance | t21 Modals of speculation, past and present · t22 Hedging and softening · t23 Degrees of certainty (adverbs, probably, doubtless) · t24 Tone: formal, neutral, informal · t25 STATION SHOW (rewrite in a different tone) |
| u6 | Athens: Complex sentences | t26 Relative clauses with prepositions, reduced clauses · t27 Participle and absolute clauses · t28 Cleft sentences (It was…that, What I need is…) · t29 Inversion for emphasis (Never have I…) · t30 STATION SHOW (a descriptive piece) |
| u7 | Cairo: Argument | t31 Structure of an argument essay · t32 Linking devices: contrast, addition, result · t33 Counter-arguments and concession · t34 Evaluating evidence and bias · t35 STATION SHOW (an argument essay) |
| u8 | Istanbul: Work and professional English | t36 Meetings and negotiations · t37 Formal emails and reports · t38 Presentations and Q&A · t39 Job interviews and CVs at B2 · t40 STATION SHOW (a report summary) |
| u9 | Mumbai: Society and culture | t41 Education and learning · t42 Health and lifestyle · t43 Cities and the environment · t44 Language, identity and culture · t45 STATION SHOW (a discussion text) |
| u10 | Nairobi: Science and the future | t46 Technology and AI: vocabulary and views · t47 Gerunds and infinitives, advanced patterns · t48 Describing trends and data · t49 Reading a science article · t50 STATION SHOW (explain a graph) |
| u11 | Sydney: Words in use | t51 Collocations and word families · t52 Phrasal verbs, advanced · t53 Idioms and expressions · t54 Pronunciation: stress, rhythm and connected speech · t55 STATION SHOW (a talk script with idioms) |
| u12 | New York: Fluent finale | t56 Error correction clinic · t57 Writing: review and story · t58 Speaking: long turns and discussion · t59 The Fluent quiz (spiral review, 12 practice from many units) · t60 FINAL STATION SHOW (graduation: a 2-minute talk script and a formal letter) |

Files per unit N: `wordlists/en-b2/uN.txt`, `en-b2/uN.json` = `{ "id":"uN", "title":"Sky Bus: <Stop>, <theme>", "topics":[5] }`.
Check: `node scripts/verify-english.mjs --file content-review/english-course/en-b2/uN.json --course en-b2`. Do NOT touch other units/engine/verifiers/base.txt, no git, do NOT run build-english or verify-school. Use node for scripting.
