# Coverage report: g2-english (Grade 2 = England Year 3 = US Grade 2)

Course file `public/school/g2-english.json`, map `public/school/map/g2-english.json`.
Three new units appended after the Word Ladder unit (existing units, topics and ids untouched):

- u6 Reading around the world: t21, t22, t23, t24
- u7 Writing and research: t25, t26, t27
- u8 Spelling, words and speaking: t28, t29, t30

## Gap item -> new topic

| Gap item (from english-gap.md, G2) | New topic | Note |
|---|---|---|
| UK: reading plays, themes and conventions in a range of books | t22 Plays and poems by heart; t21 Fables, folktales and myths | scripts, cast, stage directions; morals and themes |
| UK: Appendix 1 Y3/4 statutory word list | t29 Tricky spellings and the dictionary | partial: about 25 of the roughly 100 words taught with memory tricks (believe, build, busy, February, island, library, minute, separate, straight, strange, surprise, weight, heart, answer, often, perhaps, special, different, important, popular, strength, length, woman/women, and others). The remaining words are NOT covered. |
| UK: dictionary use beyond alphabetical order | t29 | guide words, headwords, word type, several meanings, checking spelling |
| UK: handwriting joins | t27 (last part of the lesson) | idea only: size, tall and tailed letters, spacing, joins. Physical practice is not deliverable on screen |
| UK: non-narrative writing beyond headings | t25 opinion, t26 informative and research notes, t27 instructions and letters | |
| UK: spoken performance | t22 (voice, face, actions, poems by heart), t30 (talk plan) | planning and questions only; see not deliverable |
| US RL.2.2 fables and folktales from different cultures | t21 | Aesop (Greece), Panchatantra (India), Anansi (West Africa) named; own original tales |
| US RL.2.5 story structure | t21 | beginning, middle, end, problem, setting, retelling in order |
| US RL.2.9 compare two versions (listed under Top-10 reading range) | t21 | The Proud Turtle against The Proud Buffalo |
| US RI.2.5-7 text features (headings, captions, diagrams, glossary) | t23 | labelled page figure, captions, labels, diagrams, bold words; contents/index/glossary were already in t14 |
| US RF.2.3-4 decoding and fluency | t24 | syllables, blending, segmenting, tricky (exception) words, reading with punctuation. Hearing the child read aloud is not deliverable |
| US W.2.1 opinion pieces | t25 | |
| US W.2.2 informative writing | t26 | |
| US W.2.7-8 shared research, recalling information | t26 | question, sources, key words, notes, own words, naming the source; the "shared" group part is not deliverable |
| US SL.2 speaking and listening | t30 | listening for detail, question words, turn-taking, planning a talk |
| US L.2.1 collective and irregular plural nouns, reflexive pronouns | t28 | |
| US L.2.2 contractions and apostrophes | t28 | |
| US L.2.4 root words and compound words | t29 | |
| Top-10 #1 phonics and fluency | t24 | on-screen part only |
| Top-10 #2 reading range | t21, t22, t23 | whole books and class novels are not on screen |
| Top-10 #3 research and informative writing | t26 | |
| Top-10 #4 opinion writing and other text types | t25, t27 | biographies, reports and reviews are for later grades |
| Top-10 #5 spoken language | t22, t30 | |
| Top-10 #6 spelling lists, dictionary | t29 | partial, see above |
| Top-10 #7 informational text skills | t23 | charts and graphs are US Gr 4 (G4) |
| Top-10 #9 missing grammar | t28 | reflexive pronouns, plural forms. The other items (correlative conjunctions, relative adverbs, and so on) belong to later grades |
| Top-10 #10 handwriting and keyboarding | t27 | handwriting idea only. Keyboarding is a G4 item (US W.4.6) |

### Not deliverable on screen (taught as an idea and practised with questions)

- Handwriting joins: forming and joining the letters needs pen and paper (t27).
- Reading aloud to an adult, so that the adult can hear fluency and correct decoding (t24).
- Acting out a play and reciting a poem from memory in front of people (t22).
- Giving a talk, listening to a real speaker, group turn-taking, class discussion (t30).
- Shared research in a group, a library visit, using real books and websites with an adult (t26).
- Writing and sending a real letter by hand (t27).

### Not covered (outside G2 or too large for a topic)

- About 75 of the Appendix 1 Y3/4 words (only about 25 are taught).
- Reading and discussing whole books, and comparing two books by one author (RL.3.9 is G3).
- Narrator and point of view (RL.3.6 is G3; first and third person is G4).

## Counts

| Item | Number |
|---|---|
| New topics | 10 (target 7) |
| New units | 3 |
| Lesson words (all 10 lessons, including reading passages) | about 3,960 (400 to 570 per topic, 11 to 14 blocks, 3 to 4 worked examples each) |
| Practice per topic | 8 |
| Check per topic | 2 |
| Round 2, Round 3, Round 4 per topic | 20, 20, 20 |
| New questions in total | 700 (80 practice, 20 check, 600 in rounds) |
| Round 4: typed answers per topic | 10 to 14 of 20; every choice has 4 options; 5 questions per topic mix in earlier topics t01 to t14 |

Hours from `node scripts/school-hours.mjs 2`: G2 English 17.5 h before, 26.7 h now (+9.2 h, about +53%).
All G2 subjects now: base 18.3 h, rounds 74.6 h, total 92.9 h.

Checks: `npm run -s verify:school -- g2-english` prints `✓ g2-english: 30 topics`; the map overlay verifies.

## Review notes

- A random sample of 75 round questions (about 11%) was reread for answer and wording, and every new fact in the lessons was checked.
- Lessons for t21 and t22 are a little over the 500-word guide (571 and 563 words) because the reading passage and script are counted.
- Reading passages, scripts, poems and fables are all original; the tales named as folktales from other cultures are only mentioned by name.
- Options were shuffled with a fixed seed so the right answer position varies.
- Not verified by anyone but me: accuracy of the memory tricks (for example, "a rat in separate"), and the claims that Aesop's fables are over 2,000 years old and that an early English dictionary of 1604 had about 2,500 hard words.
