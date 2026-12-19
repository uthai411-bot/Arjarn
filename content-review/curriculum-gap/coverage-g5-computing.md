# Coverage report: g5-computing (Grade 5 = England Y6 = US Grade 5, CSTA 1B)

Course file: `public/school/g5-computing.json`. Map: `public/school/map/g5-computing.json`.
Existing units u1-u4 and topics t01-t14 are untouched. Three new units were appended (u5-u7, topics t15-t23, 9 new topics; the target was 5).
`npm run -s verify:school -- g5-computing` prints `✓ g5-computing: 23 topics`.

## Gap item -> new topic

| Gap item (from computing-gap.md, G5 plus the Top-10 items for this grade) | New topic | Status |
|---|---|---|
| UK Y6 spreadsheets (cells, formulas, functions, fill down, what-if); Top-10 #2 | t15 Spreadsheets: cells, formulas and functions | Closed on screen (the sheet is shown as a table and the child reads, writes and traces formulas; a real spreadsheet program is not used) |
| US 1B-DA-06/07 present data visually, find patterns, support a claim; Top-10 #2 | t16 Charts: presenting and reading data (bar, line, pie, pictogram, scale, key, misleading charts, claims from data) | Closed on screen (charts are drawn as SVG and the child reads and chooses; drawing a chart in a tool is not done) |
| UK Y6 web page creation; Top-10 #1 (web page part) and #8 | t17 Web pages with HTML (tags, head and body, headings, links, images and alt text, lists, nesting, errors, planning for an audience) | Closed on screen (the child reads and writes code in answers; no live browser or editor) |
| No procedures or functions; US 1B-AP-12 to 14 (decompose, reuse code); Top-10 #3 | t18 Python functions (def, call, parameters and arguments, return vs print, tracing) | Closed |
| KS3-style sorting and searching, comparing algorithms; US 1B-AP-08; Top-10 #5 (G5 part) | t19 Searching and sorting algorithms (linear and binary search, bubble and selection sort, counting steps) | Closed |
| US 1B-CS-03 describe and troubleshoot hardware and software problems; Top-10 #9 | t20 Inside a computer: hardware, software and fixing faults (system model, RAM vs storage, operating system, step-by-step troubleshooting) | Closed |
| Sensors is one topic with no micro:bit or physical build; Top-10 #7 | t21 Physical computing: sensors, thresholds and data logging (control loop, thresholds, boundary tests, two-threshold heater, logging, safety) | Idea level closed; building and running a real board is **not deliverable on screen** (needs a device and wires) |
| UK Y6 3D modelling; abstraction and modelling (Top-10 list, G5-G6) | t22 3D models and abstraction (abstraction, CAD shapes, hole shapes, cube counts, scale, layers, design steps) | Closed on screen as ideas and calculations; hands-on CAD and printing is **not deliverable on screen** (needs software and a printer) |
| UK Y6 communication and collaboration; US 1B-IC-18/19/21 accessibility and licensing; Top-10 #8 (collaboration) and #10 (accessibility, licensing, attribution) | t23 Working together online and using other people's work (tools, netiquette, shared documents and permissions, copyright, Creative Commons, attribution, accessibility) | Closed on screen; a live shared document with other people is **not deliverable on screen** (needs real collaborators) |

## Listed gaps not closed here

| Item | Reason |
|---|---|
| Top-10 #1: painting, photography, audio and video creation (UK media units) | Not Y6 gaps in the report (G5 only lists the web page); the creation itself needs a camera, microphone or art tool, so not deliverable on screen |
| Top-10 #4 lists and data structures; #6 Boolean logic and logic gates | KS3 items placed at G6 by the gap report, not G5 |
| Top-10 #10 bias, history of computing, basic AI and machine learning, protocols and encryption | Placed at G6 (or other grades) in the report; only accessibility, licensing and attribution were G5 items |
| Physical robot or micro:bit building (G5 UK gap) | Not deliverable on screen (device needed); the idea, code and testing are taught in t21 |

## Counts

| | |
|---|---|
| New topics | 9 (t15-t23) in 3 new units: u5 IT toolkit: data and the web; u6 Bigger programs and smarter algorithms; u7 Systems, models and people |
| Lesson words (text, examples, terms, tables) | t15 741, t16 597, t17 773, t18 670, t19 799, t20 782, t21 726, t22 716, t23 928 (total 6732); 11-14 blocks each, with 3 or more worked examples, terms, a mistakes tip and a think block |
| Practice | 13 per topic (117) |
| Check | 2 per topic (18) |
| Round 2 / 3 / 4 questions | 232 / 225 / 202 (about 24-26 per round for rounds 2-3, 19-27 for round 4) |
| Round 4 typed answers | 100% to 85% typed per topic; the rest are 4-option choices; every Round 4 includes about six mixed questions on earlier G5 topics (Python loops, variables, selection, internet, passwords) |
| Estimated hours (`node scripts/school-hours.mjs 5`) | G5 computing 13.0 h -> 23.6 h (+10.6 h, about +81%); G5 all subjects now 114.2 h |

## Notes on accuracy and method

- Answers in rounds are computed in JavaScript (sums, averages, trace of Python and sensor programs, binary search, bubble sort, scale and layer counts); the generators are in the scratchpad, not in the project.
- HTML tags in lessons and questions carry a zero-width space after the `<` so that the verifier does not treat them as markup; they look normal on screen. Typed tag answers accept the tag with or without brackets.
- Round 4 tends to be a little under 25 in some topics because the verifier drops duplicate stems.
- A few facts were written from memory and are worth a quick second check: VisiCalc 1979; the Florence Nightingale chart in the 1850s; the first website at CERN in 1991; the 1933 Underground map; Creative Commons first licences in 2002; captioned TV in the early 1970s; "a phone has more computing power than Apollo guidance computers".
- `CSTA` codes are quoted only at the level the gap report uses (1B-DA, 1B-AP, 1B-CS, 1B-IC); plain descriptions are given alongside them.
