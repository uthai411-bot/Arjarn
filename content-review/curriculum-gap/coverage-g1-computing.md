# Coverage report: g1-computing (G1 = England Year 2 = US Grade 1)

Eight new topics in two new units at the end of `public/school/g1-computing.json` (units u6, u7; topics t14-t21). Existing topics and ids are unchanged (checked by comparing the old topic list with the new file). `npm run -s verify:school -- g1-computing` prints `✓ g1-computing: 21 topics`.

## Gap item -> new topic

| Gap item (computing-gap.md, G1 + Top-10 + BRIEF3 list) | New topic | Notes |
|---|---|---|
| UK KS1 "create, organise, store, manipulate" digital content: writing | t14 Typing and the keyboard | Keys, capitals, full stops, Backspace, posture. Typing practice is by questions, not live keys. |
| IT toolkit G1: drawing and typing/keyboard skills | t14 + t15 | |
| UK Y2 digital photography, painting | t15 Paint, photos and who made it | Paint tools, undo, taking and cropping a photo. |
| UK Y2 digital music | t16 Making music on a computer | Pitch, volume, tempo, patterns, loops, record and play. |
| UK Y2 pictograms; US 1A-DA-06/07 present data visually and find patterns | t17 Pictograms | Reading, making, key, most/fewest/how many more, number patterns. Figures are SVG circles. |
| US 1A-AP-09 programs store data as numbers or symbols | t18 Programs remember | Named score/lives box, + and - symbol programs, number-letter code. |
| US 1A-CS-03 hardware and software problems (1A-CS-02 terms) | t19 When a computer has a problem | Hardware v software, check simple things first, describe a problem, safety. |
| US 1A-NI-04 passwords (thin) and 1A-IC-17 log off | t20 Passwords | Strong v weak, keep secret, log off. |
| US 1A-IC-16 before and after technology | t21 Technology then and now (also t15, t16 examples) | |
| US 1A-AP-12/13 plan and attribute work | t15 | Plan a picture first; credit the maker ("Picture by Mali"). |
| Top-10 #1 digital media | t14-t16 | |
| Top-10 #2 spreadsheets, charts, data | t17 (G1 level: pictograms) | |
| Top-10 #9 troubleshooting and system model | t19 | |
| Top-10 #10 computing and society (attribution, history) | t15, t20, t21 | |
| Robot programming has no physical device (UK gap, Top-10 #7) | **not deliverable on screen** | Needs a floor robot (Bee-Bot style). Arrow programs and prediction are already taught in t06-t09; t18 adds stored numbers. |
| Typing speed and touch-typing habit | **partly not deliverable** | The idea and the keys are taught; real finger practice needs a real keyboard. |
| Real painting, photo and sound recording tools | **not deliverable on screen** | Taught as ideas and tool choices; the child needs a paint app, a camera and a microphone. |
| Top-10 #3-#6, #8 (functions, lists, sorting, Boolean logic, HTML) | not G1 | Belong to G4-G6 in the BRIEF3 table. |

## Counts

- New topics: 8 (target 4). New units: 2.
- Lesson words per topic (blocks 10-11 each, 3 worked examples, terms, tip, table or figure, final think): t14 351, t15 381, t16 326, t17 307, t18 305, t19 378, t20 349, t21 342.
- Practice: 8 per topic. Check: 2 per topic.
- Round questions (R2 / R3 / R4): t14 20/20/20, t15 19/19/20, t16 19/20/20, t17 20/19/20, t18 20/20/20, t19 18/20/19, t20 20/20/19, t21 19/20/20 (471 in all). Duplicate stems were dropped by the helper, none below 18.
- Round 4: at least half typed (number or word), 4-option choices, find-the-mistake, data (pictogram) and mixed earlier-topic items.
- Estimated hours (`node scripts/school-hours.mjs 1`): G1 computing is now 18.1 h in total (lessons, practice and rounds). Other subjects in the same table are still being changed by other agents. The count only uses words and questions.
- Map: units u6 (beach) and u7 (lab); eight topic icons with English and Thai labels; `needs` only to t01, t02, t06, t10, t11, t12.

## Review and what I could not verify

- Programmatic check: all 16 "Start: score N, program of + and -" number questions in t18 were recomputed and match. Pictogram answers in t17 are computed from the data used to draw each figure.
- Read about 10% of the round questions (49) plus all lesson facts. Fixed case-only duplicate options, a nonsense stem, and weak items found on the way.
- Facts used: F and J keys have bumps on most keyboards; pixels; film cameras and waiting; sound is vibration; moth found in a computer in 1947; first email in 1971; early computers filled a room; computers store everything as 0 and 1. These are standard, but I had no web access to re-check dates.
- Not verified on a screen: how the SVG keyboard, pictograms and score boxes look in the app (no dev server allowed). Figures are plain SVG under 4 KB.
- The hint "a red light often means a low battery" appears as a hedged answer; devices differ.
- The `teach`, `episode` and `watch` fields were not written (the checker only warns "no class yet").
