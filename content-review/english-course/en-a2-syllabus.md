# Sky Bus English · A2 ("Explorer") · syllabus for the unit authors

READ FIRST, in this order:
1. `en-pre-syllabus.md` (recipe, JSON shape, Thai-help convention, verify commands) and `en-a1-syllabus.md` (A1 deltas). Everything applies to A2 except the DELTAS below.
2. One finished A1 level as model of shape and tone: `en-a1/u5.json` (t21). `DESIGN.md` 2.1.
3. Known words: `wordlists/en-pre/*.txt`, `wordlists/en-a1/*.txt` (ALL units), `wordlists/en-a2/base.txt`, and your own `wordlists/en-a2/uN.txt`.

## Learner
Finished A1 (about 600 words). Any age 5–80, same content, no baby talk, no adult-only topics. American English. Cast as before (`teacher`, `Bo`, `Mia`, `Dao`, `narrator`); the Sky Bus now explores places and history all over Thailand and nearby countries; Bo writes a travel blog, Mia records songs, Dao collects recipes. Stamp in the passport per unit.

## DELTAS from A1
- Course `en-a2`, 12 units × 5 levels = 60 levels, ids `t01..t60` (unit N: t(5N-4)..t(5N)). L5 of each unit is a STATION SHOW (review + longer story + a longer piece of writing).
- 10–14 new words per level, 40–60 per unit (`wordlists/en-a2/uN.txt`). -ing/-ed/-er/-est/-ly forms are NOT free: list them when you use them. Irregular past forms must be listed.
- Sentences 6–14 words. Episodes 15–19 lines but with short dialogues; short READING texts (60–120 words: a message, a sign, a menu, a blog post) appear in lessons and in practice stems. 
- Thai help: shown "tap" at A2 by default; still put `{{th: ...}}` in goals, terms, tips, hints for grammar. Thai less than in A1: tips English first (one clear sentence) + a SHORT Thai line.
- Practice: 12 questions: p1–p3 REMEMBER (older levels), 5+ listening (`audio`, with short dialogues up to 120 chars), 3–4 `say`, 6+ typed/write, p12 `write` (4–6 sentences, `minWords` 20–40, 4 checklist lines). Station Show writes 8–10 sentences (about 60 words).
- Include the Thai-speaker trap per level (past -ed endings /t/ /d/ /id/, missing be, 3rd-person s, plural s, th/v/r/l, comparatives, articles).
- No `levels` field.
- Dao's cake box was opened in Pre-A1; do not reuse that suspense.
- Question stems may repeat only if audio/options differ; avoid repeating the same exact question text more than a few times.
- Hints/solutions must never name an option letter (A/B/C) nor contain "answer is A". Do not put `...` or `___` inside `{{th: }}`. Do not use options that are the same text apart from case unless the level is about capital letters.

## Units (A2 = 12 stops; tNN permanent)
| Unit | Stop | Levels |
|---|---|---|
| u1 | Lampang: Last weekend | t01 Past simple was/were review + regular -ed verbs · t02 Past simple regular: pronunciation /t/ /d/ /id/ · t03 Irregular past verbs (went, ate, saw, had…) · t04 Past negatives and questions (didn't, Did you…?) · t05 STATION SHOW (my last holiday) |
| u2 | Mae Hong Son: Stories | t06 Time words for the past (yesterday, last, ago, in 2019, when) · t07 Telling a story (first, then, after that, finally) · t08 Past continuous (was walking, when/while) · t09 Reading a short story (understanding, sequencing, main idea) · t10 STATION SHOW (tell a story) |
| u3 | Rayong: Plans | t11 Going to for plans · t12 Will for decisions and predictions · t13 Present continuous for arrangements · t14 Making plans (invite, accept, refuse, suggest a time) · t15 STATION SHOW (plan a trip) |
| u4 | Trat: Comparing | t16 Comparatives (bigger, more expensive) · t17 Superlatives (the biggest, the most beautiful) · t18 As…as, the same as, different from · t19 Choosing: which is better? (describe and decide, product/place comparisons) · t20 STATION SHOW (compare two places) |
| u5 | Lopburi: People and places | t21 Describing people (appearance and personality) · t22 Describing places (adjectives, there is/are review, what is it like?) · t23 Relative clauses with who/that/which (simple) · t24 Countable/uncountable review: quantifiers (a few, a little, enough, too much) · t25 STATION SHOW (describe a person you admire) |
| u6 | Nakhon Ratchasima: Health | t26 Body and health words; What's the matter? · t27 Should / shouldn't (advice) · t28 Must / mustn't / have to / don't have to · t29 At the doctor and pharmacy (dialogues) · t30 STATION SHOW (give advice in a message) |
| u7 | Surat Thani: Travel | t31 Airports and hotels vocabulary · t32 Booking and asking for information (Could you tell me…?) · t33 Present perfect intro: ever / never (Have you ever…?) · t34 Present perfect with already / yet / just · t35 STATION SHOW (travel diary) |
| u8 | Trang: Work and study | t36 Jobs and workplaces; school subjects · t37 Present simple vs continuous (routines vs now vs temporary) · t38 Adverbs of manner and degree (carefully, very, quite, really) · t39 Writing a short email: formal vs informal openings and endings · t40 STATION SHOW (my job or school, a short email) |
| u9 | Phetchaburi: Food and culture | t41 Recipes (imperatives, quantities, sequence) · t42 Festivals and customs (Songkran, Loy Krathong; when/if) · t43 Zero and first conditional (If it rains, we…) · t44 Restaurant dialogues: complaints, requests, polite offers (Would you like…? Shall I…?) · t45 STATION SHOW (explain a festival to a visitor) |
| u10 | Songkhla: Technology and media | t46 Phones, apps and the internet vocabulary · t47 Giving opinions (I think, I agree, in my opinion) · t48 Reading online texts: posts, reviews, ads · t49 Talking about habits and used to · t50 STATION SHOW (write a review) |
| u11 | Satun: Nature and environment | t51 Animals, weather and the environment vocabulary · t52 Passive voice intro (is made, was built) · t53 Giving reasons: because, so, to + verb · t54 Describing a graph or a simple chart (rises, falls, most, least) · t55 STATION SHOW (an eco-poster text) |
| u12 | Bangkok: Explorer's finale | t56 Review of tenses in one story (spiral) · t57 Review: questions and answers (all question forms) · t58 Real-life reading: signs, notices, timetables · t59 The Explorer's quiz (spiral review, 12 practice from many units) · t60 FINAL STATION SHOW (boarding pass for B1: a short talk and a 10-sentence email or blog post) |

Files you produce (unit N): `wordlists/en-a2/uN.txt`, `en-a2/uN.json` = `{ "id":"uN", "title":"Sky Bus: <Stop>, <theme>", "topics":[5] }`.
Check: `node scripts/verify-english.mjs --file content-review/english-course/en-a2/uN.json --course en-a2` (word gate, Thai rule) until clean; also run `SCHOOL_PARTIAL=1 node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/verify-school.mjs en-a2` only after the lead has built it (skip). Do NOT touch other units, the engine, verifiers, base.txt, or run git. Use `node` for scripting (no python).
