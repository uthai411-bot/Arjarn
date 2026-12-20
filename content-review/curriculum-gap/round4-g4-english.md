# Round 4 hardening: g4-english, g5-english, g6-english

All three courses: `npm run -s verify:school -- <course>` passes. Only `levels[2].practice` was edited. Ids, question counts, CRLF and JSON formatting are kept.

| Course | Topics rewritten | Questions changed (approx.) |
|---|---|---|
| g4-english | 39 / 39 | about 160 of about 800 |
| g5-english | 36 / 36 | about 161 of 595 |
| g6-english | 36 / 36 | 143 of about 700 |

## Challenge added
- Reason questions ("why is who wrong here", "why does the writer say crept") and find-the-error choices.
- Near-answer choices where only one option is fully correct (homophones, tenses, punctuation, adjective order, pronouns).
- Inference from a short passage included in the stem (feelings, theme, narrator knowledge, source reliability).
- Two-step number problems with a trap (copied sources count once, a quarter faster then time, unequal paragraphs, totals over two speeds).
- Mixing with earlier skills (relative clause plus modal, past perfect plus tension, relative adverb plus past progressive).
- Spelling in context: pick the sentence with two mistakes, replacing "clue then write the word" recall in g4 t36.
- About 40-50% of each topic was left alone (one- or two-step recall and find-the-mistake) so the round is not discouraging.

## Left alone and why
Questions that were already multi-step or reasoning-based; the g4 t36 clue-word questions that were already hard spellings; questions tied to figures or tables (bar charts, dictionary page) that need the original figure.

## Doubts
- g5/g6 subagent notes: open-theme word answers accept a list of synonyms (g5 t28 p1, t13 p1); g5 t26 p7 accepts take/have; g6 t33 p19 "faster than I" is formal only; g6 t10 p16 and t34 p14 count clauses by hand (worth a glance).
- Some stems were reworded to make them unique after the verifier flagged duplicate stems (many "Which sentence is correct?" stems).
- Many word questions became choice questions (reasons and near-answers fit choice better).
