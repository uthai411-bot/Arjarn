# Coverage report: g4-english (G4 = England Year 5 = US Grade 4)

Course file: `public/school/g4-english.json`, map: `public/school/map/g4-english.json`.
New units appended (existing topics t01-t26 untouched): u8 (t27-t30), u9 (t31-t34), u10 (t35-t39). `npm run -s verify:school -- g4-english` prints `✓ g4-english: 39 topics`.

## Gap item -> new topic

| Gap item (english-gap.md, G4) | New topic | Note |
|---|---|---|
| UK: reading range, recommending and discussing books | t30 Same theme, different stories (book recommendation section) | on screen: writing a recommendation; real reading of whole books is not deliverable on screen |
| UK: plays | t27 Plays and play scripts | |
| UK: learning poetry by heart | t28 Poems: stanzas, rhyme and learning by heart | strategies and questions on screen; the actual memorising and reciting is not deliverable on screen |
| US RL.4.5 poetry, drama and prose structure | t27 (drama), t28 (poems, comparison table of poem/prose/play) | |
| US RL.4.6 first- and third-person narration | t29 Who is telling the story? | |
| US RL.4.9 compare treatment of a theme across myths from different cultures | t30 | Persephone and Amaterasu retold in original words, plus two original tales |
| UK: non-fiction purposes | t31 Reading charts, graphs and non-fiction features (purpose of a text) | |
| US RI.4.7 charts and graphs | t31 | bar chart and line graph SVGs, tables, contents and index |
| UK: précis / summarising | t32 Research: notes, summaries and information writing | |
| US W.4.2 informative writing; W.4.7-9 research and evidence | t32 | notes, paraphrase, source reliability, source list |
| US W.4.1 opinion with facts (also Top-10 #4 text types: letters) | t33 Opinion writing: reasons and evidence | includes persuasive letter layout (Yours sincerely / faithfully) |
| UK spoken language, debate, formal talk; US SL.4 | t34 Speaking and listening: talks and debates | planning, cue cards, listening for detail, debate rules, Standard English; delivering a live talk or debate is not deliverable on screen |
| UK: thesaurus use | t35 Dictionary, thesaurus and sayings | |
| US L.4.5 adages and proverbs | t35 | |
| UK: Appendix 1 Y5/6 word list | t36 Year 5 and 6 spelling words | 48 statutory words practised (about 45 distinct in questions) |
| US L.4.1 relative adverbs, progressive tenses, order of adjectives | t37 Relative adverbs, adjective order and progressive tenses | |
| UK: ellipsis and further cohesion devices | t38 Ellipsis, speech marks, titles and linking adverbs | |
| US L.4.2 quotation marks for titles (and direct speech) | t38 | |
| UK: handwriting speed and choice; US W.4.6 keyboarding | t39 Keyboarding and neat handwriting | ideas, words-per-minute sums, shortcuts, legibility questions; the physical typing and pencil practice is not deliverable on screen |

Gap items not closed: none left uncovered on screen. Physical parts listed above (reading whole books, reciting a poem, giving a live talk, hands-on typing and handwriting) are taught as ideas and practised with questions only.

## Counts

| | |
|---|---|
| New topics | 13 (target 8) in 3 new units |
| Lesson words (all 13) | about 8,350 (468 to 920 per topic; t30 is over the 850 guide, t36 is just under 500) |
| Lesson blocks | 10-14 per topic, 4-5 worked examples each |
| Practice questions | 169 (13 per topic) |
| Check questions | 26 (2 per topic) |
| Round 2 / Round 3 / Round 4 questions | 313 / 316 / 301 (22-27 per round) |
| Total new questions | 1,125 |
| Round 4 | at least half typed answers in every topic, all choices have 4 options, about a quarter mix earlier topics (relative clauses, parenthesis, commas, modals, prefixes, homophones, myths, figurative language) |

Hours from `node scripts/school-hours.mjs 4`: English G4 now 38.3 h (gap report listed 23.3 h before this work). Whole grade total 114.5 h.

## What could not be verified
- Facts in the "Did you know" lines and lessons that rely on memory: Playfair's first bar charts (1786), Johnson's Dictionary (1755), Aristotle's Rhetoric (over 2,300 years ago), the Kojiki as source of the Amaterasu myth, the Persephone and Amaterasu retellings (simplified), honey bee figures (up to 2,000 eggs a day, workers female, drones male), the word origins of drama, thesaurus and ellipsis, QWERTY layout older than 100 years.
- Original passages, scripts, poems and the survey numbers (18 of 24 pupils) are invented for teaching and not real data.
- Syllable counts and rhymes were checked by hand; "every" and similar words with a variable syllable count were avoided.
- A reread of about 7% of the questions (about 80) found no errors; the other questions were checked once while writing.
