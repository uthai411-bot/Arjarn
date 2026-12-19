# Coverage report: g6-english (G6 = England Y7 KS3 / US Grade 6)

New units appended to `public/school/g6-english.json` (existing units u1-u7 and topics t01-t26 unchanged, checked against a backup).
Map overlay `public/school/map/g6-english.json` updated (units u8-u10, topics t27-t36).

| Unit | Topic ids |
|---|---|
| u8 Reading range and comparing texts | t27 Reading across cultures and centuries; t28 Narrator, point of view and comparing texts |
| u9 Argument, research and real-world writing | t29 Evaluating arguments; t30 Writing an argument with counterclaims; t31 Research, notes and informative writing; t32 Letters, reports, reviews and instructions |
| u10 Language toolkit and speaking | t33 Pronoun case, agreement and connectives; t34 Punctuation and sentence variety; t35 Spelling, dictionaries, thesaurus and keyboarding; t36 Speaking, listening and performing |

## Gap item -> new topic

| Gap item (english-gap.md G6, Top-10, BRIEF3 list) | Where closed |
|---|---|
| UK Y7: a second or third text; pre-1914 and non-Western literature | t27 (myths, fables, folktales, epics from Greece, India, West Africa, China, Thailand; decoding pre-1914 prose). Short extracts only: see "not deliverable" |
| Reading range: myths, fables, plays and play scripts | t27 (script layout, acts, scenes, stage directions) |
| US RL.6.9 compare a text with a different form | t28 (same moment as prose, poem, script) |
| Narrator and point of view (RL.6.6, Top-10 #8) | t28 (first, second, third limited, omniscient, unreliable) |
| US RI.6.9 / comparing two accounts | t28 (two accounts of one event, comparison connectives) |
| US RI.6.6-8 author's point of view, claim and evidence evaluation | t29 (claim, reason, evidence, bias, loaded language, faulty reasoning) |
| US W.6.1 arguments with claims and counterclaims (Top-10 #4) | t30 (PEEL, counterclaim, concession, rebuttal, conclusion) |
| US W.6.2 informative writing; W.6.6-8 research, sources, citation (Top-10 #3, #7) | t31 (keywords, source reliability, notes, summary, paraphrase, plagiarism, citation, text structures) |
| UK Y7 transactional writing: letters, reports, reviews (also instructions, explanations, biographies) | t32 |
| US SL.6.2-4 and UK spoken-language standards (Top-10 #5) | t36 (register, Standard English vs accent and dialect, active listening, discussion, presentation planning, learning a poem by heart); builds on the existing t14 |
| US L.6.1 pronoun case and intensive pronouns | t33 |
| Missing grammar (Top-10 #9): subject-verb agreement, interjections, correlative conjunctions | t33 |
| US L.6.2 non-restrictive punctuation; ellipsis; titles; comma splices | t34 |
| US L.6.3 varying sentence style, consistent tone | t34 |
| Statutory spelling words, dictionary and thesaurus skills (Top-10 #6) | t35 (about 30 Y5/6-list words, patterns, dictionary entries and guide words, synonyms and connotation) |
| Keyboarding (Top-10 #10, W.6.6 technology) | t35 (home row, posture, shortcuts: knowledge only) |
| KS3 spelling and grammar consolidation | t33, t34, t35 (partial; the Power-up unit u6 stays as optional review) |

## Not deliverable on screen (taught as ideas and practised with questions)

- Real typing practice and handwriting (letter size, joins, speed): t35 teaches posture, home row and shortcuts; the physical practice needs a keyboard and pen.
- Speaking, performing a poem by heart, live discussion and debate: t36 gives plans, checklists and question practice; the performance itself needs a listener.
- A second or third full text (whole novel or play, pre-1914 novel, full non-Western text): t27 covers genres, short original extracts and reading strategies only. Reading a whole book is a teacher or parent task.
- The full Appendix 1 spelling list (about 100 words for Y5/6 plus Y3/4): only about 30 words and the main patterns are in t35.

## Counts

| Item | Value |
|---|---|
| New topics | 10 (target 8) |
| Lesson words (counting text, steps, terms and table cells) | t27 977, t28 883, t29 922, t30 798, t31 878, t32 907, t33 749, t34 770, t35 792, t36 878 (some above the 850 guide; the verifier only warns on short lessons) |
| Lesson blocks / worked examples | 11-12 blocks and 3-5 worked examples per lesson |
| Practice | 12 per topic (120) |
| Check | 2 per topic (20) |
| Round 2 / Round 3 / Round 4 | 21-25 / 22-25 / 23-25 per topic (about 730 in all) |
| Round 4 typed answers | 12-13 of 24-25 in every topic (at least half), all choice questions have 4 options |
| Questions in total | about 870 new |
| Estimated hours (`node scripts/school-hours.mjs 6`) | english 24.4 -> 36.2 h (+11.8 h); G6 total across subjects now 115.9 h in the table, of which english is 36.2 |

## Checks and caveats

- `npm run -s verify:school -- g6-english` prints the pass line `✓ g6-english: 36 topics`. Only the "no class yet" warnings remain (teach/episode/watch were not required). Other courses' map label-length errors are not from this work.
- Several generic stems (for example "Which is spelt correctly?") collided with existing stems or with each other, so the build adds a short label such as "Spelling check 12:" in front of repeats. They read slightly formulaic.
- About 10% of the questions were read again in a random sample and the lesson facts were re-read. Facts to know: Aesop about 2,500 years ago; Panchatantra from ancient India; Anansi from the Ashanti people of West Africa; Journey to the West a Chinese novel of the 1500s; Ramakien as a Thai telling of the Ramayana and its murals around Wat Phra Kaew; Marie Curie's Nobel Prizes (Physics 1903 shared with Pierre Curie and Henri Becquerel, Chemistry 1911); Mekong through six countries; Karl von Frisch and the waggle dance; sleep guidance of 9-12 hours for ages 6-12; about 120-150 spoken words a minute; coral reefs about a quarter of ocean species. All are from general knowledge and were not checked against an outside source in this session.
- The reading passages (myth of the Sea and the Moon, the Pennyfeather sentence, the honeybee passage and so on) are original text.
- The CCSS and NC citations in `standard` are plain descriptions plus the codes RL.6.6, RL.6.9, RI.6.6-9, W.6.1, W.6.2, W.6.7-8, L.6.1-3, SL.6.1-4 which I am fairly sure of; the L.6.2b and L.6.4 citation in t35 is the least certain.
