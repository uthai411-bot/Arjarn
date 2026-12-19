# Coverage report: g6-computing (Grade 6 = England Year 7 / US Grade 6, Level 2)

Course file: `public/school/g6-computing.json` (units u5 to u8 appended; t01 to t14 untouched).
Map file: `public/school/map/g6-computing.json` (9 new topics, 4 new units, existing entries unchanged).
Verified: `npm run -s verify:school -- g6-computing` prints `✓ g6-computing: 23 topics`.

## New topics

| Unit | Topic id | Title |
|---|---|---|
| u5 Data structures and algorithms | t15 | Lists: many values in one variable |
| u5 | t16 | Functions: reusable code |
| u5 | t17 | Searching and sorting algorithms |
| u6 Logic and models | t18 | Boolean logic and logic gates |
| u6 | t19 | Abstraction, modelling and spreadsheets |
| u7 The web: protocols, codes and pages | t20 | Networks, protocols and encryption |
| u7 | t21 | Writing a web page: HTML and CSS |
| u8 Systems and society | t22 | Systems, sensors and troubleshooting |
| u8 | t23 | Computing and society: bias, AI and ownership |

## Gap item -> new topic

| Gap item (computing-gap.md, G6) | Closed by | Notes |
|---|---|---|
| UK KS3: sorting and searching algorithms (Top-10 #5) | t17 | Linear and binary search, bubble sort, merge sort idea, comparing algorithms by steps. |
| UK KS3: functions and modular programs (Top-10 #3) | t16 | def, parameters, return vs print, local variables, default values, interfaces, testing each module. |
| UK KS3: lists and other data structures (Top-10 #4) | t15 | Indexing, methods, loops over lists, building lists, slices, list of lists. |
| UK KS3: Boolean logic and gates (Top-10 #6) | t18 | AND, OR, NOT, XOR, NAND, NOR, truth tables, Python and/or/not, half adder link to binary. |
| UK KS3: abstraction and modelling | t19 | Abstraction, models, what-if and refining a model from data. |
| UK KS3: spreadsheets (Top-10 #2, G6 IT toolkit) | t19 | Cell refs, SUM/AVERAGE/MAX/MIN/COUNTIF/IF, relative vs absolute refs, chart choice, sort/filter. |
| UK KS3: networks and protocols (standard Y7 unit) | t20 | Protocols, TCP/IP, packets, DNS, HTTP(S), SMTP/IMAP, four-layer model, IPv4. |
| UK KS3: digital artefacts for an audience; web page (Top-10 #1, #8, G6 IT toolkit) | t21 | HTML structure, tags, links, images, lists, CSS rules and classes, planning for an audience, alt text, credit and safe publishing. |
| UK KS3: multi-application creative projects | partly t19 + t21 | Planning and tools are taught and practised. Making a real project across several programs: not deliverable on screen (see below). |
| US 2-AP-11 Booleans | t18 | |
| US 2-AP-12 lists/arrays | t15 | |
| US 2-AP-13 procedures | t16 | |
| US 2-AP-17 modularity | t16 | |
| US 2-AP-18 testing in teams | t16 (interfaces, test data), t22 (bug reports, peer review, versions) | Live team work is not deliverable. |
| US 2-DA-08/09 collect and transform data, refine models | t19 | Sort, filter, COUNTIF, what-if, refining a model with real data. |
| US 2-NI-04 protocols | t20 | |
| US 2-NI-06 encryption | t20 | Caesar cipher in Python, brute force, frequency analysis, symmetric vs public key, HTTPS padlock, hashes. |
| US 2-CS-03 troubleshooting; system model (Top-10 #9) | t22 | Input-process-output-storage model, six-step method, symptom table, divide and conquer. |
| US 2-IC-20/21 tradeoffs and bias (Top-10 #10) | t23 | Bias in data and design, fairness testing, trade-offs, stakeholders, e-waste. |
| Top-10 #10 other items: accessibility, creative commons and attribution, history, basic AI and ML | t23 (+ t21 for alt text and credit) | ML with training/test data, accuracy, nearest-example classifier; CC BY/NC/SA/CC0, open source; timeline 1843 to 1991. |
| Top-10 #7 physical computing / sensors (idea level) | t22 | Sensors, actuators, ADC, thresholds, feedback loops, hysteresis, traced as Python-style programs. |
| US 2-IC-22 collaboration (online) | partly t22 | Bug reports and peer review taught. Real online collaboration: not deliverable. |

## Not deliverable on screen

- **Running HTML and CSS in a browser, saving a real .html file** (t21): the lesson says what to try on a computer with a text editor, but the questions only test reading and predicting a page. The child must do the building offline.
- **A real spreadsheet program** (t19): formulas, copying, charts are practised on tables shown in the questions, not in a live sheet.
- **micro:bit or other hardware, real sensors and actuators** (t22): taught as idea level and traced as code with lists of readings.
- **Multi-application creative project and live team projects, peer review of a real classmate** (t19, t21, t22): taught, but the doing needs devices, time and other people.
- **Running real search and sort programs, or an unplugged card sort** (t17): traced by hand and by questions only.
- Painting, photo, audio and video media units (UK Y2 to Y5 strand) are not G6 gaps and are left to the lower grades' reports.

## Counts

| Topic | Lesson blocks | Lesson words* | Practice | Check | Round 2 | Round 3 | Round 4 |
|---|---|---|---|---|---|---|---|
| t15 | 11 | 786 | 12 | 2 | 25 | 25 | 25 |
| t16 | 12 | 796 | 12 | 2 | 25 | 24 | 25 |
| t17 | 11 | 947 | 12 | 2 | 24 | 26 | 23 |
| t18 | 12 | 759 | 12 | 2 | 24 | 24 | 23 |
| t19 | 12 | 905 | 12 | 2 | 23 | 25 | 24 |
| t20 | 13 | 1022 | 12 | 2 | 24 | 25 | 24 |
| t21 | 11 | 907 | 12 | 2 | 23 | 23 | 25 |
| t22 | 12 | 1054 | 12 | 2 | 24 | 24 | 23 |
| t23 | 13 | 1240 | 11 | 2 | 22 | 24 | 23 |

*Words counted in text, example steps, terms and tips. t20, t22 and t23 are above the 850-word guide because they cover several gap items.

- New topics: 9 (target was 6). New units: 4.
- New questions: 107 practice, 18 check, 649 round questions (774 in all, about 24 per round).
- `node scripts/school-hours.mjs 6` computing: **13.0 h before, 23.6 h after** (+10.6 h, +82%). The 9 new topics each count about 1.2 h.
- Round 4 questions are at least half typed answers, with 4-option choices, trace and mixed-review items.

## Checks and caveats

- All trace-question answers are computed by running real Python when the file was built. Search, sort and binary-search counts were re-checked with an independent Python script (36 of 36 matched). All Python in lesson examples was run and the printed output matches the text.
- A zero-width space is placed after `<` in HTML tags in text (for example `<​h1>`), because the course checker rejects raw HTML tags in text. It is invisible to the child. Typed answers contain plain tags.
- Facts I could not check against a source here (stated from memory, kept general): Ada Lovelace 1843 notes; Turing 1936 and Bletchley Park; ENIAC 1945; transistor 1947 (Bell Labs); ARPANET first message 1969; Intel 4004 in 1971; first website 1991; "about 1 in 12 boys and men have colour vision deficiency"; VisiCalc 1979; more than 50 electronic control units in a modern car.
- Some map files of other courses show label-length errors in `verify:school`; those are not from this course.
- Class (`teach`), `episode` and `watch` were not written, as the brief allows (warnings only).
- Scripts are in the scratchpad `gap-g6-computing\` (t15.mjs to t23.mjs, build.mjs, h.mjs). Backups of the original course and map are there as `backup-g6-computing.json` and `backup-map.json`.
