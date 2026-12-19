# Brief: add "Grammar Power-up" and "Word Ladder" units to one G10-G12 English course

Read `content-review/grammar/BRIEF.md`, `content-review/grammar/VOCAB-BRIEF.md` and `src/lib/school/AUTHORING.md` (G10-12 depth: lessons 600-1100 words, exam-course precision, practice 10-15, 10+ worked-example density, real-world 1-3 line stories), `content-review/grammar/RESEARCH.md` (rows for G10, G11, G12) and `content-review/school/EPISODE-BRIEF.md`. Read your course file first: match its game world, cast, tone, track (IGCSE / IB / AP) and spelling convention (UK: IGCSE and IB; US: US and AP).

You ADD two units at the end and change nothing else (write with a node script as in BRIEF.md, assert old units unchanged, CRLF/2-space):
- `Grammar Power-up`: 4 topics chosen from the research rows for your grade, tuned to the course's exam skills (the research rows are guidance; choose what most helps this course's writing/analysis tasks), each with the full layer (goals, standard, lesson, 10-15 practice, 2 new check questions, quest, story, facts, episode, 2-page teach with 3+ check-ins; skip `watch`).
- `Word Ladder`: 3 topics of exam-level vocabulary suited to the course. Suggested pool, pick by course: command words and task verbs for the exam; academic words and nominalisation; language-analysis / rhetorical terminology used correctly; discourse and cohesion vocabulary; precise word choice and connotation; collocations and register; Greek/Latin roots of abstract words; vocabulary for describing literature, argument, data.
- Map overlay entries for both units and all 7 topics (`public/school/map/<course>.json`; icon, label <= 22 chars, Thai `labelTh`).
Ids continue from the course's last topic. Run `node scripts/verify-school.mjs <course-id>` until clean. Use scratchpad subfolder `<scratchpad>\hs-<course-id>\`.

Courses and tracks: g10-uk-english (IGCSE First Language English), g10-us-english, g11-ib-english, g11-us-englang (AP Lang), g12-ib-english, g12-us-englit (AP Lit).
Accuracy is a hard rule; avoid disputed usage; never copy exam text. Final message (3-5 lines): topics, verifier last line, anything doubtful.
