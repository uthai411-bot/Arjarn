# Coverage report: g3-english (Grade 3 English = England Year 4 = US Grade 3)

Course file: `public/school/g3-english.json` (35 topics now, 26 before). Map: `public/school/map/g3-english.json`.
Three new units were appended at the end (u8, u9, u10). No existing unit, topic id or save was changed.

## New topics

| Unit | Topic id | Title | Map label |
|---|---|---|---|
| u8 Reading widely | t27 | Fables, folktales and myths | Fables and myths |
| u8 | t28 | Plays, scripts and poems by heart | Plays and poems |
| u8 | t29 | Narrator, point of view and comparing texts | Narrator and views |
| u9 Writing for a purpose | t30 | Research, notes and summaries | Research and notes |
| u9 | t31 | Opinion writing: say it and prove it | Opinion writing |
| u9 | t32 | Letters, instructions and explanations | Letters and steps |
| u10 Speaking, words and grammar | t33 | Speaking and listening | Speaking and listening |
| u10 | t34 | Word lists, dictionaries and thesauruses | Word lists, dictionary |
| u10 | t35 | Abstract nouns, agreement and figurative language | Nouns, agreement, idioms |

Nine topics were added (target was 8). None of the new topics has a `needs` prerequisite, so all are open from the start.

## Gap item -> new topic

| Gap item (from english-gap.md, G3) | Where closed | Status |
|---|---|---|
| UK Y4: plays and play-scripts as reading texts (only a short script goal before) | t28 | closed on screen (reading, features, stage directions, setting out a script) |
| UK Y4: reading across a wider range (myths, plays) | t27, t28 | closed |
| UK Y4: summarising across paragraphs | t30 | closed |
| UK Y4: spoken language | t33 | planning, checklists and questions on screen; the speaking itself is not deliverable (see below) |
| UK Y4: Appendix 1 Y3/4 word list "in full" | t34 | PARTLY. Teaches the method (memory tricks, silent letters, look-say-cover-write-check) and practises about 35 of the roughly 100 words. The rest of the list is not covered. A second word-list topic would finish it. |
| UK Y4: prefix/suffix spellings beyond those taught (-ous, -ation) | none | NOT closed. The gap report itself says these are in G2/G3 already; no new topic was written. |
| UK: use the first two or three letters to check spelling in a dictionary | t34 | closed |
| US RL.3.6 point of view | t29 | closed |
| US RL.3.9 comparing books by the same author | t29 | closed with described book pairs (settings, characters, plots); real whole books are not deliverable |
| US RL.3.2 fables, folktales, myths from different cultures; central message (Top-10 #2) | t27 | closed |
| US RI.3.8 text structure | t30 | closed (description, sequence, cause and effect, compare and contrast, problem and solution) |
| US RI.3.9 comparing two texts on a topic | t29, t30 | closed |
| US W.3.1 opinion writing (Top-10 #4) | t31 | closed |
| US W.3.7-8 short research and note-taking (Top-10 #3) | t30 | closed (notes, paraphrase, plagiarism, two-source rule, source list) |
| US SL.3 | t33 | planning, listening-for-detail passages, discussion and debate phrases on screen; live speaking not deliverable |
| US L.3.1 abstract nouns | t35 | closed |
| US L.3.1 subject-verb agreement | t35 | closed |
| US L.3.2 titles (capital letters) and commas in addresses | t32 | closed |
| US L.3.4 multiple-meaning words and context clues; dictionary use | t34 | closed |
| US L.3.5 figurative language (idioms, personification; simile already in t14) | t35 | closed |
| Top-10 #4 other text types: letters, instructions, explanations | t32 | closed. Biographies and reviews are not in the G3 gap lists and were not written. |
| Top-10 #6 dictionary and thesaurus skills | t34 | closed |
| Top-10 #7 informational text skills (text structure, comparing sources) | t29, t30 | closed. Charts and graphs (RI.4.7) belong to G4. |
| Top-10 #8 narrator and point of view | t29 | closed |
| Top-10 #9 missing grammar: interjections, subject-verb agreement | t35 | closed. Correlative conjunctions, relative adverbs, ellipsis, pronoun case and non-restrictive punctuation are listed for G4-G6 and were not written here. |
| Top-10 #10 handwriting and keyboarding | t32 (one section) | idea level only; practice itself is not deliverable on screen |
| Extra: poems learned by heart | t28 | method and rehearsal planning on screen; the memorising itself is not deliverable |

## Not deliverable on screen
- Speaking aloud, being listened to, debating live and performing a play or poem (t28, t33). The topics teach the plan, checklists and judging questions only.
- Handwriting joins and real touch typing (t32). Only the habits and the idea are taught.
- Reading whole books by one author, or whole books for pleasure (t27, t29). The topics compare short original passages and described book pairs.
- The rest of the Y3/4 word list (t34, see above).

## Counts
- New topics: 9 (t27-t35), in 3 new units.
- Lesson blocks per topic: 13 to 19. Worked examples per topic: 3 to 5. Lesson length is about 700-850 words per topic (including tables and terms), 7,000 words in total. Every lesson has a terms block, a common-mistakes tip, a table or figure, a "go further" paragraph and ends with a `think` block.
- Practice: 13 per topic (117), check: 2 per topic (18).
- Rounds (R2 core / R3 challenge / R4 exam style): 206 / 211 / 254 questions, per topic 19-25 / 20-25 / 26-30. Round 4 has at least half typed answers in every topic (14-15 of 26-30), every choice question there has 4 options, and about a quarter mix earlier topics (fronted adverbials, speech punctuation, possessive apostrophes and others). Some questions were dropped by `applyRounds` because the stem was already used in the course (t35 R2 and R3 ended at 19 and 20).
- New questions in total: 806 (117 + 18 + 671).
- Hours from `node scripts/school-hours.mjs 3`: English 25.9 h before, now 36.8 h (base 33.4 h in total for the grade, rounds 93.7 h).

## What was checked and what was not
- `npm run -s verify:school -- g3-english` prints `✓ g3-english: 35 topics`. Only the "no class yet" warnings remain for the new topics (teach/episode/watch are optional).
- About 10% of the new questions (74 sampled) were reread, plus every new fact in the lessons and `facts` fields. Facts used: fabula = story, Aesop in ancient Greece (>2,000 years), narrare = to tell, Greek theatre masks, Shakespeare's plays >400 years old, honeybee dance and hive jobs, Aristotle's Rhetoric, persuadere, Penny Black 1840, QWERTY, Earth turning about every 24 hours, about 120-150 words per minute in conversation, Athens assemblies, Cawdrey's dictionary of 1604, thesauros = treasure.
- Not independently verified: the exact membership of the Appendix 1 Y3/4 list (about 35 words were used from memory of the list; all were checked against the common list but not against the gov.uk page), and the Thai folk hero Sri Thanonchai being called a trickster (a widely used description). The Persephone myth and the "monster swallows the moon" eclipse story are told in general terms only.
- Scripts: `C:\Users\USER\AppData\Local\Temp\claude\s\309040487147\scratchpad\gap-g3-english\` (t27-t35.mjs, extra.mjs, build.mjs, h.mjs). Re-running `node build.mjs` there rewrites the new units with the same ids.
