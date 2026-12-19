# Coverage report: g5-english (Grade 5 English = England Year 6 = US Grade 5)

Course file: `public/school/g5-english.json` (36 topics now, 26 before). Map: `public/school/map/g5-english.json`.
Three units were appended (u8, u9, u10). No existing unit, topic id or save was changed. `npm run -s verify:school -- g5-english` prints `✓ g5-english: 36 topics`.

## New topics

| Unit | Topic id | Title | Map label |
|---|---|---|---|
| u8 Reading widely and comparing | t27 | Narrator and point of view | Narrator and views |
| u8 | t28 | Comparing stories, themes and book recommendations | Comparing stories |
| u8 | t29 | Comparing accounts and using several sources | Accounts and sources |
| u8 | t30 | Plays, scripts and poems by heart | Plays and poems |
| u9 Research and speaking | t31 | Research, notes and summaries | Research and notes |
| u9 | t32 | Speaking: reports, presentations and debate | Talks and debate |
| u10 Grammar gaps and word skills | t33 | Conjunctions, prepositions, interjections and paired words | Joining words |
| u10 | t34 | Ellipsis, question tags, titles and layout | Dots, tags, titles |
| u10 | t35 | Tricky spellings, dictionaries and thesauruses | Spelling and lookup |
| u10 | t36 | Idioms, proverbs, dialects and registers | Sayings and registers |

Ten topics were added (target 8). None has a `needs` prerequisite, so all are open from the start.

## Gap item -> new topic

| Gap item (english-gap.md, G5) | Where closed | Status |
|---|---|---|
| UK Y6: reading range, recommending books, comparing themes across texts | t28 | closed on screen (genre, theme vs topic vs plot, comparison, spoiler-free recommendation). Reading whole real books is not deliverable on screen. |
| UK Y6: learning poems and plays by heart and performing | t30 | taught and practised with questions (script layout, chunking, performance planning). The actual memorising and performing is not deliverable on screen. |
| UK Y6: summarising long passages (precis) | t31 | closed (notes, paraphrase, summary rules) |
| UK Y6: debate and formal presentations | t32 | planning, signposts, self-check list, debate phrases and rebuttal on screen. Live speaking and listening to peers is not deliverable on screen. |
| UK Y6: thesaurus and dictionary skills | t35 | closed (guide words, entry parts, synonyms and shades of meaning) |
| UK Y6: Appendix 1 Y5/Y6 word list | t35 | PARTLY. About 45 words from the list are taught and practised with memory strategies (double letters, silent letters, endings, odd vowels). The full list (about 100 words) is not covered; a second word-list topic would finish it. |
| UK Y6: ellipsis, question tags, layout devices | t34 | closed |
| UK Y6: handwriting | none | NOT deliverable on screen (needs pen and paper). |
| UK Y6: evaluating authors' choices beyond figurative language | t27, t28 | closed for narrator, viewpoint and theme choices |
| US RL.5.6 narrator or speaker point of view | t27 | closed |
| US RL.5.9 comparing stories in the same genre | t28 | closed with described story pairs (own original texts) |
| US RI.5.6 comparing multiple accounts | t29 | closed (first-hand vs second-hand, what each leaves out) |
| US RI.5.7-9 several sources, reasons linked to evidence | t29 | closed (reliability checks, claim, reason, evidence) |
| US W.5.2 informative writing; W.5.7-8 research projects | t31 | closed on screen (questions, keywords, notes, topic sentence, source list). The writing itself is practised through questions, not free text. |
| US W.5.6 technology and keyboarding | t31 | PARTLY. Posture, home-row finger positions and saving files are taught as ideas; real typing practice needs a keyboard and is not deliverable on screen. |
| US SL.5.4 reports | t32 | closed as planning and self-check; delivery not deliverable on screen |
| US L.5.1a conjunctions, prepositions, interjections | t33 | closed |
| US L.5.1e correlative conjunctions (either/or) | t33 | closed, with neither/nor agreement |
| US L.5.2d titles (underlining, quotation marks, italics) | t34 | closed |
| US L.5.3b dialects and registers | t36 | closed |
| US L.5.5b idioms and proverbs | t36 | closed |
| Top-10 #2 reading range (fables, plays, poems by heart, comparing texts) | t28, t29, t30 | closed except whole-book reading |
| Top-10 #3 research and informative writing | t31 | closed |
| Top-10 #4 opinion/argument writing at every grade and wider text types (letters, instructions, explanations) | none | NOT closed here. G5 already has t12 (argument writing). Letters, instructions and explanations were not in the G5 gap lines and were left out. |
| Top-10 #5 spoken language | t32 | closed on screen |
| Top-10 #6 word lists, dictionary and thesaurus | t35 | partly (see above) |
| Top-10 #7 informational text skills | t29, t31 | closed |
| Top-10 #8 narrator, point of view, structure across genres | t27, t28, t30 | closed |
| Top-10 #9 missing grammar | t33, t34, t36 | closed for G5 items |
| Top-10 #10 handwriting and keyboarding | t31 | keyboarding partly; handwriting not deliverable |

Not closed by this course: the "Power-up" block below grade level was left as it is (it is flagged optional). Pronoun case, non-restrictive punctuation and subject-verb agreement for G6 are in the G6 plan, not here.

## Counts

- New topics: 10 (t27-t36), three units.
- Lesson words (new topics): 5,790 in total, 539-633 per topic (11-12 blocks each, at least four worked examples, terms, table, common-mistake tip, go-further text, final think).
- Questions per topic: 12 practice, 2 check, Round 2: 19-20, Round 3: 19-20, Round 4: 20 (at least 10 typed answers, 4-option or 3-option choices elsewhere). Round sets are 19-20 rather than 25 (15-30 accepted).
- Totals: 120 practice, 20 check, 586 round questions = 726 new questions.
- Hours: `node scripts/school-hours.mjs 5` gives English 34.9 hours now (it was 25.1 before the new units), so about +9.8 estimated hours. Grade 5 total with rounds: 93.5 hours.

## Checks and doubts

- Duplicate stems: where a generic stem (for example "Which is the correct spelling?") repeated, the build script added a hint such as the length and first letter, or a short cue in brackets, so every stem is unique.
- A sample of 60 randomly chosen new questions was re-read for answer correctness. A few questions are weak in style (short typed words) but were not found wrong.
- Things I could not verify against outside sources: the exact wording of the Appendix 1 word list (the words used are from memory of the list), the figure of about 4,350 km for the Mekong's length, the estimate that a honeybee makes about a twelfth of a teaspoon of honey in its life, and the "break the ice" origin comment (stated as unproven). Idioms, proverbs and grammar rules were written from standard usage.
- Capitalisation of titles cannot be tested by multiple choice in this checker (options that differ only by case count as duplicates), so t34 tests it by asking which word is NOT capitalised.
