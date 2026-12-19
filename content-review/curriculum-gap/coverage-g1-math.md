# Coverage report: g1-math (Grade 1 = England Year 2 = US Grade 1)

Seven new topics were appended in three new units (u6, u7, u8). No existing unit, topic id or question id was changed.
Course file `public/school/g1-math.json`, map `public/school/map/g1-math.json`. Generators: `scripts/gen-rounds/g1-math-new*.mjs`
(`g1-math-new.mjs` = lessons, practice, check, story, map; `g1-math-new-rounds.mjs` = Rounds 2-4, with makers in `-a`, `-b`, `-c`, helpers in `-lib`).

## New topics

| id | Unit | Title |
|---|---|---|
| t15 | u6 Counting and making ten | Counting to 120 and teen numbers |
| t16 | u6 Counting and making ten | Make ten and add three numbers |
| t17 | u7 Number sentences and patterns | The equals sign and the missing number |
| t18 | u7 Number sentences and patterns | Odd, even, counting in 3s and fast facts |
| t19 | u8 Length, shapes and block diagrams | Comparing lengths, units and estimating |
| t20 | u8 Length, shapes and block diagrams | Joining shapes to make new shapes |
| t21 | u8 Length, shapes and block diagrams | Block diagrams |

## Gap item -> new topic

| Gap item (source) | Closed in | Notes |
|---|---|---|
| Count to 120 (US 1.NBT.1) | t15 | lesson table 100-119, counting on and back across 100, written numbers 101-120 |
| Numbers 11-19 as a ten and ones (US 1.NBT.2) | t15 | ten-and-ones picture, "10 + 3 = 13", warning about writing 10 + 2 as 102 |
| Mentally 10 more / 10 less (US 1.NBT.5) | t15 | including across 100 (96 + 10, 104 - 10) |
| Make ten and decompose to ten (US 1.OA.6) | t16 | ten frame, partners of 10 table, adding and taking away through ten |
| Adding three 1-digit numbers, mental strategy depth (UK Y2 gap, US 1.OA.2) | t16 | find the pair that makes 10 first |
| True/false equations and the meaning of = (US 1.OA.7) | t17 | balance picture, sums on both sides, "7 = 3 + 4" |
| Unknown in every position (US 1.OA.1, 1.OA.8; Top-10 #7, #8) | t17 | `___ + 4 = 9`, `8 + ___ = 12`, `14 - ___ = 6`, `___ - 3 = 9`, `11 = ___ + 6`; add-to, take-from, put-together/take-apart and compare stories with the unknown at the start, change or result |
| Odd and even, only lightly covered (UK Y2 gap) | t18 | pairing picture, last-digit rule, "32 is even although 3 is odd" |
| Counting in 3s (UK Y2 gap) | t18 | forwards and back to 36 |
| Times-table fluency for 2, 5, 10 and division facts (Top-10 #6) | t18 | tricks (double, put a 0, half of the 10s), fact families, 25 timed-style recall questions per round |
| Indirect length comparison (US 1.MD.1) | t19 | longer-than chains, "cannot tell" reasoning |
| Iterating length units, no gaps or overlaps (US 1.MD.2) | t19 | iterated-unit figures, count units, small unit gives bigger number |
| Estimating measures (UK Y2 gap) | t19 | door about 2 m, pencil about 18 cm, choose cm or m |
| Composing shapes (US 1.G.2) | t20 | squares to rectangle, 4 squares to a bigger square, 2 triangles to a square, 6 triangles to a hexagon, half-circles to a circle, 3 triangles to a trapezium; counting squares, sides and corners of joined shapes on a grid |
| Block diagrams (UK Y2 gap) | t21 | reading and making block diagrams from tally charts; most, least, more, fewer, totals |
| Counting in fractions (UK Y2 gap) | already in t08 (goal "Count on in halves and quarters") | not repeated |

## Not deliverable on screen

- Physically measuring objects with cubes, clips or a ruler (t19): taught with iterated-unit pictures; the child cannot lay real units on a real object here.
- Physically building shapes from tiles or tangram pieces (t20): taught with pictures and counting questions; no hands-on building.
- Drawing a block diagram by hand (t21): practised by reading diagrams and by questions about how many blocks to draw; no drawing canvas.
- Timed recall at "6 seconds a question" (Top-10 #6): the grade has no timer by project design (no pressure timers); fluency is practised with many short recall questions in Rounds 2-4.

## Counts

- New topics: 7 (target 6). Total topics in the course: 21.
- Lesson words: t15 358, t16 306, t17 387, t18 351, t19 344, t20 314, t21 326 (about 2,380 in all, 11-12 blocks each, at least 3 worked examples per topic, a terms block, a common-mistake tip, a figure or table, and a final think block).
- Questions per topic: 8 practice, 2 check, Round 2 / 3 / 4 = 25 / 25 / 25. Total new questions: 7 x (8 + 2 + 75) = 595.
- Round 4 is mostly typed (17-21 of 25 typed in every topic), with 4-option choices, find-the-mistake, table and figure contexts, and about a quarter mixing earlier topics (place value, 2-digit sums, tables, odd/even).
- Maths: every `number` question has a Python `check` computed from the same expression, all verified by the checker.
- Estimated hours (`node scripts/school-hours.mjs 1`): G1 maths 12.3 h before, now 20.0 h (+7.7 h, about 1.1 h per new topic). G1 total over the six subjects is now 93.0 h.

## Checks

- `npm run -s verify:school -- g1-math` prints `✓ g1-math: 21 topics`. Only warnings: "no class yet" (teach/episode/watch not required).
- Read-through of about 90 sampled questions, every sample answer re-derived by hand, plus all lesson facts: found and fixed the nonsense option text, plural errors and a figure caption that was wrong for non-isosceles triangles. Facts used: Robert Recorde 1557 (equals sign), eleven/twelve from "one left"/"two left", Playfair 1786 (first bar chart), Egyptian cubit, giraffe up to about 5 m, honeycomb hexagons, tangram 7 pieces, zero is even.

## Could not verify

- No user test with a child: the figures (SVG) were checked by the verifier only, not by eye in the app.
- Estimates (a bus about 12 m, a paper clip about 3 cm, a bed about 2 m) are everyday averages.
