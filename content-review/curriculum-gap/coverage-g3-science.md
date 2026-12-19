# Coverage report: g3-science (Grade 3 = England Year 4 = US Grade 3)

New units appended to `public/school/g3-science.json` (existing units u1-u6 and topics t01-t17 untouched):
- u7 "Forces, motion and design": t18, t19, t20
- u8 "Climate, survival and change": t21, t22, t23

Map overlay `public/school/map/g3-science.json`: u7 (mountain), u8 (desert) and six topic entries added.

## Gap item -> new topic

| Gap item (science-gap.md, G3 row and Top-10) | New topic | Notes |
|---|---|---|
| NGSS 3-PS2 balanced/unbalanced forces and predicting motion (missing; Top-10 #9) | t18 Balanced and unbalanced forces | force arrows, newtons, overall force, friction, cyclist and tug-of-war cases |
| NGSS 3-PS2-2 patterns of motion used to predict (missing) | t19 Patterns in motion: predicting what happens next | steady speed tables, pendulum swings, ramp trials and means |
| Recording data with graphs and keys, repeat readings (UK thin; Top-10 #10) | t19 (tables, means, fair tests), t21 (bar chart, tables), t23 (survey tables) | data handling practised in three topics |
| NGSS 3-ESS2 climate data and regional climate (missing; Top-10 #8) | t21 Weather data and climate | weather vs climate, reading tables and a bar chart, tropical/dry/temperate/polar, Thailand's three seasons |
| NGSS 3-LS4 adaptation and variation (thin) | t22 Adaptation: traits that help living things survive | variation, camouflage, desert/cold/mangrove adaptations, claim-evidence-conclusion |
| UK Y4 "environments change and endanger living things" (thin, one topic) and NGSS 3-LS4-4 (merit of a solution) | t23 When environments change: dangers and solutions | natural vs human change, survey data, endangered/extinct, scoring solutions |
| K-2-ETS1 / 3-5-ETS1 engineering design (absent) | t20 Engineering design: define, plan, test, improve | criteria, constraints, comparing designs, fair test, improving; rain cover for seedlings in baht |
| 3-LS3 inheritance | not in scope | gap report places it at G5 |
| Making and testing a real prototype (cover, bridge, pendulum, ramp) | not deliverable on screen | the ideas are taught with worked data and questions; the physical build and test is for a teacher or parent at home |
| Handling real weather instruments (thermometer, rain gauge, wind sock) | not deliverable on screen | taught and practised with data; hands-on use needs the instruments |

## Counts

| | |
|---|---|
| New topics | 6 (target 6) |
| Lesson words per topic (text, examples, terms, tables) | t18 681, t19 655, t20 584, t21 672, t22 642, t23 768 (total about 4,000) |
| Lesson blocks per topic | 12 to 15 |
| Practice per topic | 14 each (84) |
| Check per topic | 2 each (12) |
| Round 2 questions | 148 (24 to 26 per topic) |
| Round 3 questions | 153 (25 to 28 per topic) |
| Round 4 questions | 161 (26 to 30 per topic; at least half typed answers, all choices have 4 options) |
| New questions in total | 558 |
| Estimated science hours (`node scripts/school-hours.mjs 3`) | 24.1 (was 16.7 in the gap report) |

`npm run -s verify:school -- g3-science` prints `✓ g3-science: 23 topics`.

## Not verified / watch

- Facts to double-check by a human: Mawsynram "more than 10 metres of rain a year"; dugongs near Trang eating seagrass; "about 1 newton is a small apple"; Thailand's three seasons (hot March-May, rainy June-October, cool November-February; far south two seasons).
- Data tables (weather in Town A, bird survey, frog counts, design tests) are invented for teaching and are labelled as made-up where they appear.
- The new topics have no `teach`, `episode` or `watch` (the checker shows "no class yet").
- Round 4 "mix earlier topics" items reuse t01-t17 facts (food chains, states of matter, the water cycle, sound, circuits, magma) and were written from the existing lessons.
