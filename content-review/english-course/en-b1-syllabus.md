# Sky Bus English · B1 ("Speaker") · syllabus for the unit authors

READ FIRST: `en-pre-syllabus.md` (recipe, JSON shape, Thai-help convention, verify commands), `en-a1-syllabus.md`, `en-a2-syllabus.md` (A2 deltas apply and grow here). Model level: `en-a2/u5.json` (t21). `DESIGN.md` 2.1.
Known words: `wordlists/en-pre/*`, `en-a1/*`, `en-a2/*` (all), `en-b1/base.txt`, your own `en-b1/uN.txt`.

## Learner
Finished A2 (about 1,500 words). Any age. Cast as before; Sky Bus finale across Asia: Bo (now confident), Mia (songwriter), Dao (café owner), Teacher Wren. Authentic-feeling texts (blog posts, news items, emails, interviews).

## DELTAS from A2
- Course `en-b1`, 12 units × 5 levels = 60 levels, ids t01..t60 (unit N: t(5N-4)..t(5N)); L5 is a STATION SHOW.
- 12–16 new words per level, 50–70 per unit; list all new words and any -ing/-ed/-er/-est/-ly/irregular forms you use in `wordlists/en-b1/uN.txt`.
- Sentences 8–18 words. Reading texts 100–180 words in lessons and checks. Listening `audio` up to 200 chars (short dialogues/announcements).
- Thai help: OFF by default at B1, but still write `{{th: ...}}` in goals, terms (short), and ONE short grammar `tip` line per level (English first). Hints and solutions are English (Thai marker optional). Explain grammar in clear English; Thai only for traps.
- Practice 12: p1–p3 REMEMBER older units; 5+ listening; 3–4 `say`; 6+ typed/write; p12 `write` (6–8 sentences, minWords 50–80, 4–5 checklist lines). Station Show writes a 120–160-word text (minWords 100).
- Add `terms` with collocations and word families; use phrasal verbs where listed.
- Traps: articles, tenses with since/for, prepositions after verbs, word order in questions/reported speech, false friends, -ed/-ing adjectives, stress and weak forms.
- Rules as A2: hints never name an option letter; no `...`/`___` inside `{{th: }}`; no options differing only by case unless about capitals; speakers only `teacher`, `Bo`, `Mia`, `Dao`, `narrator`; every lesson needs an `example` block; stems may repeat only when audio/options/hint differ.

## Units (tNN permanent)
| Unit | Stop | Levels |
|---|---|---|
| u1 | Hanoi: Experiences | t01 Present perfect: for and since · t02 Present perfect vs past simple · t03 Life experiences (Have you ever…? been/gone) · t04 Present perfect continuous · t05 STATION SHOW (my life so far) |
| u2 | Luang Prabang: Stories and memories | t06 Past perfect · t07 Narrative tenses together · t08 Used to / would · t09 Reading and retelling a news story · t10 STATION SHOW (tell a memorable story) |
| u3 | Siem Reap: The future | t11 Future forms review (will, going to, present continuous) · t12 Future continuous and future perfect (intro) · t13 Predictions and probability (might, may, could, probably) · t14 Time clauses with future (when, as soon as, until) · t15 STATION SHOW (my future) |
| u4 | Yangon: Conditions | t16 Zero and first conditionals review + unless · t17 Second conditional (If I were…) · t18 Third conditional (If I had…) · t19 Wishes and regrets (I wish…, if only) · t20 STATION SHOW (advice and what-ifs) |
| u5 | Kuala Lumpur: Modals | t21 Modals of obligation, permission, prohibition · t22 Modals of deduction (must be, can't be, might be) · t23 Past modals (should have, could have, must have) · t24 Polite and indirect requests, offers and suggestions · t25 STATION SHOW (give advice in a letter) |
| u6 | Singapore: Describing the world | t26 Relative clauses (defining and non-defining) · t27 Participle clauses and -ed/-ing adjectives · t28 Quantifiers and determiners (each, every, both, neither) · t29 Describing places and cultures (long texts) · t30 STATION SHOW (describe a city for a guide) |
| u7 | Manila: Opinions | t31 Giving and asking for opinions, agreeing and disagreeing · t32 Linking words (although, however, because of, so that) · t33 Discussions: for and against (listening to a discussion) · t34 Writing an opinion paragraph · t35 STATION SHOW (an opinion essay, 120 words) |
| u8 | Jakarta: Work and money | t36 Jobs, interviews and CVs · t37 Passive voice (all main tenses) · t38 Causative and have/get something done · t39 Money, banks and shopping online (vocabulary + dialogues) · t40 STATION SHOW (a job application email) |
| u9 | Bali: Reported speech | t41 Reported statements (say/tell, backshift) · t42 Reported questions and requests · t43 Reporting verbs (suggest, promise, advise, admit) · t44 Gossip, interviews and news (listening) · t45 STATION SHOW (report a conversation) |
| u10 | Taipei: Science and technology | t46 Technology and innovation vocabulary · t47 Gerunds and infinitives (verb patterns) · t48 Cause and effect, purpose, result · t49 Reading an article: skimming and scanning · t50 STATION SHOW (an article summary) |
| u11 | Seoul: Society and media | t51 Media, social media, advertising · t52 Questions tags and short replies; natural spoken English (fillers, hedging) · t53 Phrasal verbs (common 30) · t54 Idioms and fixed phrases (common 20) · t55 STATION SHOW (a podcast script) |
| u12 | Tokyo: Speaker's finale | t56 Writing an email or formal letter (complaint, request) · t57 Presentations (structure, signposting) · t58 Mixed grammar review: error correction · t59 The Speaker's quiz (spiral review, 12 practice from many units) · t60 FINAL STATION SHOW (boarding pass for B2: a short talk script + a formal email) |

Files per unit N: `wordlists/en-b1/uN.txt`, `en-b1/uN.json` = `{ "id":"uN", "title":"Sky Bus: <Stop>, <theme>", "topics":[5] }`.
Check: `node scripts/verify-english.mjs --file content-review/english-course/en-b1/uN.json --course en-b1`. Do NOT touch other units/engine/verifiers/base.txt, no git. Use node for scripting.
