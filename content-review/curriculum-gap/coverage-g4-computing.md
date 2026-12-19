# Coverage report: g4-computing (G4 = England Y5 = US Grade 4)

Seven new topics in three new units appended to the course (u6 to u8, topics t15 to t21). Existing topics t01 to t14 are untouched. Map overlay `public/school/map/g4-computing.json` has the new units (lab, sky, river) and topics; t17 needs t09, t20 needs t13, t21 needs t14, the others have no prerequisites. `npm run -s verify:school -- g4-computing` prints `✓ g4-computing: 21 topics`.

## Gap item -> new topic

| Gap item (computing-gap.md G4, Top-10, brief list) | New topic | Status |
|---|---|---|
| US 1B-AP-12 to 14 procedures and modularity; Top-10 #3 | t15 Procedures: build your own blocks | Closed. Define, call, parameters, tracing, decomposition, fix once. |
| US 1B-AP-08 compare algorithms; Top-10 #5 (G4 part) | t16 Comparing algorithms | Closed. Step counting, worst and best case, linear vs halving search, fair comparison, correct first. Sorting algorithms are a G5-G6 item and are not included. |
| US 1B-CS-02/03 troubleshooting; Top-10 #9 system model | t17 Troubleshooting and the system model | Closed. Input, process, output, storage, hardware and software, sensors, troubleshooting steps. |
| UK "selection in physical computing" deferred to G5; Top-10 #7 physical computing | t17 (sensor + if/else traced on paper) | Idea level closed. A real micro:bit or controller board: not deliverable on screen (needs a device). |
| UK Y5 video production; IT toolkit G4 "presentation slides and planning video" | t18 Slides and video: plan, make, share | Planning, slide design, storyboards, shot sizes, timing and frames covered. Real filming and editing: not deliverable on screen (needs a camera and an editing program). |
| UK Y5 vector graphics | t19 Pictures: bitmap and vector graphics | Closed on screen. Pixels, resolution, objects, groups, layers, choosing a type. Using real drawing software: not deliverable on screen. |
| Flat-file databases with no spreadsheet or chart; US 1B-DA-06/07 charts and cause and effect; Top-10 #2 (G4 part) | t20 Spreadsheets, charts and cause and effect | Closed on screen. Cells, ranges, formulas, SUM, choosing and reading charts, pictograms, pattern vs cause, fair tests. Using a real spreadsheet: not deliverable on screen. |
| US 1B-IC-19/21 accessibility and creative commons; Top-10 #10 (G4 part) | t21 Technology for everyone: accessibility and fair sharing | Closed. Accessibility features, alt text, captions, copyright, CC licences, attribution, plagiarism. Testing with a real screen reader: not deliverable on screen. |
| Brief: abstraction and modelling | not in G4 scope (listed for G5-G6) | n/a |
| Networks and search repeating the G3 content | not changed | Left as is; the new units add fresh material instead. |
| Top-10 #1 audio/photo/web page (not G4), #4 lists, #6 Boolean logic, #8 HTML | not G4 items | n/a |

## Counts

| | |
|---|---|
| New topics | 7 (u6: t15-t17, u7: t18-t19, u8: t20-t21) |
| Lesson blocks per topic | 10 to 11 (at least 3 worked examples each, terms, tip, table or figure, final think) |
| Lesson words per topic | 622, 641, 641, 672, 652, 696, 633 (by the hours script's word count) |
| Practice per topic | 14 |
| Check per topic | 2 |
| Questions per round | Round 2: 25, Round 3: 25, Round 4: 25 for every new topic |
| New questions in all | 7 x (14 + 2 + 75) = 637 |
| Round 4 typed answers | 20 to 22 of 25 per topic; all choices have 4 options |
| Estimated hours of the new topics | about 8.4 h (about 1.2 h per topic) |
| Course total from `node scripts/school-hours.mjs 4` | computing 19.9 h (the course was about 10-13 h before) |

## Notes

- The per-topic estimate (1.2 h) is a little under the 1.3-1.6 aim because the lessons are 620-700 words, near the low end of the G3-G6 range.
- Round 4 has about 4 to 5 questions per topic that mix earlier topics (earlier new topics, variables and loops, networks, search, databases, safety); this is nearer one fifth than a quarter.
- Many Round 2 to Round 4 numeric questions are generated from templates with random numbers (deterministic seeds), so some templates repeat with different numbers. Answers are computed in code.
- Standards fields use plain descriptions, not codes, because I could not check the exact CSTA code numbers.
- Facts I could not check against a source: the exact year of the first Creative Commons licences (2002) and of VisiCalc (1979) are from memory. All other facts and the 20-check figure for a million items follow from the arithmetic (2^20 > 1 000 000 > 2^19).
- The scripts are in the scratchpad folder `C:\Users\USER\AppData\Local\Temp\claude\s\309040487147\scratchpad\gap-g4-computing\` (`build.mjs` and `t15.mjs` to `t21.mjs`); re-running `build.mjs` rewrites the same topics and keeps their ids.
