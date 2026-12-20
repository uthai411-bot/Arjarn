# Round 4 (levels[2].practice) harder pass: g3-english

Brief: content-review/rounds/BRIEF8.md. Course: g3-english, 35 topics, 697 Round 4 questions.

## Result
- Topics rewritten: 35 of 35 (every topic had at least 3 weak recall questions).
- Questions changed: 179 of 697 (about 26%). Ids, count per topic and option count (4) kept. Some questions changed kind
  (mostly word to choice or number) so a single-step recall became a reasoning or multi-step item.
- Only `levels[2].practice` edited. CRLF and JSON formatting kept (re-serialised, round trip checked identical before writing).
- `npm run -s verify:school -- g3-english`: pass (35 topics). `node scripts/verify-spoken.mjs g3-english`: 0 errors, 2 pre-existing warnings.

## Challenge types added
- Two-gap words in order (was/were + saw/seen, who's/whose, weather/whether, comparing + verb forms, past forms of two verbs).
- Spotting which sentence has two errors, or which inference has no evidence in the text.
- "Why" items: doubling by stress (beginning vs happening), -ssion root, folktale retelling, plagiarism.
- Mixing with earlier topics: fronted adverbials plus speech punctuation, a/an plus job words, apostrophes plus plurals, joining words plus comparing words.
- Multi-step baht problems (several prices, discount on each item, satang to baht, working backwards from change).
- Reading inference with evidence (best detail that proves a trait, what happens next, best summary).
- Poetry/syllables: simile plus alliteration, finding the wrong haiku line, onomatopoeia purpose.
- Talks and research: choosing reliable sources, paraphrase, trimming a long talk, polite disagreement, time totals.
- Counting with a trap (paragraphs that change time and place, paragraphs in a report, different facts across two accounts).

## Left alone and why
- Topics t27-t35 (reading, scripts, research, opinion, speaking, dictionary, figurative language) already had many multi-step
  and reasoning items; only the pure recall or one-word terms were upgraded.
- About 74% of questions were kept: in each topic these are the one- or two-step items the brief asks to keep so the round is not discouraging,
  plus items that already mix an earlier skill or ask "why" or "find the mistake".
- Passage-based items were kept when the passage is in the stem. One lesson-dependent item (t34 "bark" dictionary entry) was rewritten with the entry inside the stem.

## Answer-correctness doubts (none blocking)
- t04-L4-p13 counts "the" as a determiner (3 determiners: Those, their, the).
- t20-L4-p4 expects 2 sentences for a run-on with "because it is Monday I will see Pim".
- t26-L4-p16 / t30-L4-p15 depend on accepting standard possessive and -ful spellings as taught.
- Verifier rule found: stems must be unique across the whole course and options must differ by more than case, so generic stems such as "Which sentence is correct?" were made specific.
