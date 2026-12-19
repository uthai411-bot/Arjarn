# Coverage report: g1-english (Grade 1 = England Year 2 = US Grade 1)

Course file: `public/school/g1-english.json` (new units u7, u8, u9 appended; t01-t20 untouched).
Map: `public/school/map/g1-english.json` (3 new units, 10 new topics).
`npm run -s verify:school -- g1-english` prints `✓ g1-english: 30 topics`.

## New topics

| Unit | Topic id | Title |
|---|---|---|
| u7 Sounds, Words and Spelling | t21 | Print, sounds and syllables |
| u7 | t22 | Tricky words and the or sound |
| u7 | t23 | ABC order, the dictionary and word groups |
| u7 | t24 | Plurals, group words and short forms |
| u8 Fables, Folktales and Story Parts | t25 | Fables and folktales |
| u8 | t26 | Story parts and two characters |
| u9 Facts, Opinions and Talk | t27 | Text features and pictures |
| u9 | t28 | Find facts and write them down |
| u9 | t29 | Opinion writing: I think, because |
| u9 | t30 | Listening, speaking and poems |

Map prerequisites: t22 needs t21, t28 needs t27. All other new topics are open.

## Gap item -> new topic

| Gap item (english-gap.md, G1) | Closed by | Notes |
|---|---|---|
| UK Y2: exception words | t22 | Teaches 10 common exception words with chunk and look-cover-write method (because, people, could, would, should, who, again, many, water, every). Not the whole Y2 list, see "Not fully closed". |
| UK Y2: decoding fluency | t21, t22 | Blending, segmenting, reading with pauses and expression. Reading aloud to a listener is not deliverable on screen. |
| UK Y2: /ɔː/ sound-to-spelling sets | t22 | or, ore, aw, au, a before l/ll. Other Y2 sound sets (for example /ɜː/ after w) are not covered. |
| UK Y2: poetry and non-fiction listening | t30, t27 | Poems (rhyme, beat), listening for detail; non-fiction text features. |
| UK Y2: writing real-event accounts | t28 | True account with who, where, when and order words. |
| UK Y2: writing poetry | t30 | Find rhymes, write a rhyming couplet from a plan. |
| UK Y2: handwriting (letter size, joins) | t28 (size, line, tall letters, tails, finger spaces) | Joins and real pencil work: not deliverable on screen. |
| UK Y2: spoken language | t30 | Question words, full-sentence answers, taking turns, explaining in order, planning a talk. The live talking is not deliverable on screen. |
| UK Y2: contractions in depth | t24 | 10 contractions, won't, can't, he's (is or has), apostrophe placement, find-the-mistake. |
| US RF.1.1 print concepts | t21 | Left to right, spaces, capitals, end marks, title. |
| US RF.1.2 syllables, blending, segmenting | t21 | Counting sounds (digraphs, 3 to 5 sounds), clapping syllables up to 5. |
| US RF.1.3 phonics and word recognition | t22 | Tricky words and spelling choices for one sound. |
| US RF.1.4 fluency | t22, t21 | Pauses at stops and commas, voice for ? and !. Real fluency practice needs an adult listening. |
| US RL.1.2 retell fables and folktales | t25 | About a dozen original tales (fables and pourquoi folktales), retell with key details, find the moral. |
| US RL.1.9 compare characters | t26 | Same and different, using tables and text. |
| US RL.1.3 story parts (story structure) | t26 | Beginning, middle, end, problem, solution, traits from actions. |
| US RI.1.5 text features | t27 | Title, heading, contents, glossary, index, caption, label, diagram. |
| US RI.1.6, RI.1.7 pictures and words | t27 | Diagram figure, "which fact comes only from the words". |
| US W.1.1 opinion | t29 | Fact vs opinion, because, topic, reasons, ending, strong vs weak reasons. |
| US W.1.2 informative writing | t28 | Start, facts, ending; own words. |
| US W.1.7 shared research | t28 | Ask a question, find the answer, notes. A real shared class project is not deliverable. |
| US SL.1.1-1.6 | t30 | Listening for detail, good questions, full sentences, turns. Real conversations, describing to a class and adding drawings: not deliverable. |
| US L.1.5 sort words into categories | t23 | Groups, odd one out. |
| Dictionary use (brief list) | t23 | ABC order by first and second letter, entries with two meanings. No real printed dictionary. |
| Collective and irregular plurals (brief list) | t24 | 10 irregular plurals, 7 group words. |
| Top-10 #1 phonics and fluency | t21, t22 | |
| Top-10 #2 reading range | t25, t26, t30 | Fables, folktales, poems. Plays and whole books are not covered at G1. |
| Top-10 #3 research and informative writing | t27, t28 | |
| Top-10 #4 opinion and other text types | t29, t28, t30 | Opinion piece, true account, instructions (how to wash hands). Letters and biographies are for later grades. |
| Top-10 #5 spoken language | t30 | |
| Top-10 #6 statutory spelling and dictionary skills | t22, t23 | Partial, see below. |
| Top-10 #7 informational text skills | t27 | |
| Top-10 #10 handwriting | t28 | Idea level only. |

## Not deliverable on screen
- Real handwriting, letter joins and posture (taught as ideas and checked with questions only).
- Reading aloud to an adult for fluency feedback, learning a poem by heart and performing it.
- Live speaking, turn-taking and conversations with classmates; showing and telling a class.
- Building a shared research project with real books, a real printed dictionary, a real library visit.
- Whole-book reading and comparing whole books.

## Not fully closed (honest list)
- The Y2 statutory exception-word list is long (about 45 words). The topic teaches the method and 10 words. Words such as door, floor and poor are not taught explicitly. A later topic could cover the rest.
- Y2 spelling sets other than /ɔː/ are not covered.
- Plays and play-scripts (G3+ in the brief), letters and biographies are left to later grades.

## Counts
- New topics: 10 (brief target 7). New units: 3 (u7, u8, u9).
- Lesson words per topic: t21 426, t22 428, t23 402, t24 373, t25 525, t26 412, t27 459, t28 441, t29 335, t30 459; total 4,260. Blocks per lesson 11 to 14, at least 3 worked examples each (3 to 6).
- Practice: 8 per topic (80), check: 2 per topic (20).
- Rounds: 20 questions in each of Round 2, 3 and 4 for every new topic (600). Round 4 has at least 10 typed answers per topic and 4-option choices only.
- Total new questions: 700.
- Hours (`node scripts/school-hours.mjs 1`): English G1 17.2 h before, 26.3 h now (+9.1 h, about 0.9 h per new topic). Total G1 across subjects in the tool output: 102.2 h. This is below the 1.3 to 1.6 h per topic aim because G1 rounds use 20 questions (allowed for G1). Rounds of 25 to 30 would lift each topic to about 1.1 to 1.3 h.

## Review notes
- Questions re-read: a random sample of 40 questions (5.7%) plus every question in the pronunciation and counting topics (t21, t22, t30) and all facts.
- Facts checked against what I am sure of: strengths (9 letters, one syllable), Orbis Pictus (1658), owl head turn (about 270 degrees), a group of frogs as an army, honey bees have five eyes, frogs take in water through the skin, Twinkle Twinkle (poem of 1806), alphabet from alpha and beta, because from by and cause, won't from will not, English has about 44 sounds.
- Not independently verified (accent or opinion-dependent): water spelt with a (British /ɔː/; American speakers say it differently), syllable counts of tomato, rooster, helmet, vowel (counted as British and American agree), the set of accepted rhymes in t30 Round 3 and 4 (listed generously), tricky-word chunking helpers.
