# Coverage report: g2-computing (Grade 2 = England Year 3 / US Grade 2)

Course file: `public/school/g2-computing.json`. Map: `public/school/map/g2-computing.json`.
New units appended: **u5 "IT toolkit: data and media"** (t13-t16) and **u6 "Variables and fixing computers"** (t17-t18).
Existing topics t01-t12 are unchanged (checked against a backup copy). `npm run -s verify:school -- g2-computing` prints `✓ g2-computing: 18 topics`.

## Gap item to new topic

| Gap item (computing-gap.md, G2 and Top 10) | New topic | Notes |
|---|---|---|
| UK: Y3 media unit "Animation" missing | t14 Animation: pictures that move | Frames, costumes, next costume + wait, timing, flipbook and stop-motion idea. |
| UK: Y3 media unit "Sequencing sounds" missing | t15 Sound and music sequences | Record and play (input and output), sound order, play until done vs start sound, volume and pitch, layered scripts. |
| UK: Y3 media unit "Desktop publishing" missing | t16 Posters and desktop publishing | Audience and purpose, layout, title, fonts, colour contrast, what/when/where, file names. |
| Top 1: creating digital media (the IT strand, G2 share) | t14, t15, t16 | Three of the Y3 media units covered on screen. |
| US 1A-DA-06/07 and Top 2: data presentation, pictograms (IT toolkit strand for G2) | t13 Pictograms and tally charts | Tally to table to pictogram, key of 1 and 2, half symbols, most/least, simple predictions from a chart. |
| US 1A-AP-09 variables (and US 1B-AP-09 early start) | t17 Variables: boxes with names | Name and value, set vs change, loops with variables, text values, set a start value. |
| US 1A-CS-02/03: hardware terms and troubleshooting; Top 9 (system model, troubleshooting) | t18 Hardware, software and fixing problems | Hardware vs software, hardware vs software problems, a four-step fix routine, electrical safety (tell an adult). |
| US 1A-IC-17/18: log off, work respectfully | t18 (shared computers section and Round 2-4 questions) | Log off, keep passwords secret, take turns. |
| US 1A-AP-13: attribution | t16 (giving credit lesson and questions) | Ask first, write who made it, own work vs others' work. |
| UK: networks ("Connecting computers") pushed to our G3 | not added | The gap report says this is already taught at G3. Networks are not a G2 gap in our mapping, so no topic. |
| UK: selection not taught at G2 | not added | Gap report: "which is fine for Y3". |
| Top 3 procedures/functions, Top 4 lists, Top 5 sorting and searching algorithms, Top 6 Boolean logic, Top 8 HTML and Top 10 society/AI | not G2 | They belong to G3-G6 (see their reports). |

### Not deliverable on screen
- Real animation and photo work: drawing frames on paper, taking stop-motion photos with a camera. t14 teaches the idea and practises it with questions about frames, costumes and timing.
- Recording a sound with a real microphone and editing it. t15 teaches record, play, order and volume, and practises them by tracing scripts.
- Making a real poster in a desktop publishing tool and printing it. t16 teaches layout, contrast, credit and file names, and practises them with choices and typed answers.
- Using real hardware: swapping a cable, charging a battery, restarting a real device. t18 teaches the routine and the safety rule, and practises it with scenarios.

## Counts

| | t13 | t14 | t15 | t16 | t17 | t18 | Total |
|---|---|---|---|---|---|---|---|
| Lesson blocks | 13 | 11 | 11 | 11 | 11 | 10 | 67 |
| Lesson words (text, steps, terms, table cells) | 446 | 395 | 409 | 427 | 374 | 379 | 2,430 |
| Practice questions | 8 | 8 | 8 | 8 | 8 | 8 | 48 |
| Check questions | 2 | 2 | 2 | 2 | 2 | 2 | 12 |
| Round 2 (core) | 22 | 19 | 20 | 21 | 20 | 19 | 121 |
| Round 3 (challenge) | 20 | 19 | 19 | 19 | 18 | 20 | 115 |
| Round 4 (exam style) | 22 | 20 | 20 | 19 | 20 | 21 | 122 |

- New topics: 6 (target for G2 computing was 4; 2 extra were added to close the data, media, variables, troubleshooting and attribution gaps).
- Round 4 has 11 to 18 typed answers per topic out of 19 to 22 (at least half in every topic), all choices have 4 options, and each topic mixes in earlier topics (loops, input and output, animation, variables, pictograms, searching).
- Each topic has a quest, a story (hook and ending using the existing cast Fah, Krit and Pip), and two facts.
- Hours from `node scripts/school-hours.mjs 2` (counts words and questions only): Grade 2 computing went from **10.3 h to 15.8 h** (+5.5 h, +53%). Total for the six computing topics is about 0.9 h each.

## Checks done
- Existing topics t01-t12 compared with a backup before and after: identical.
- Generated questions (tally counts, pictogram readings, animation and sound timings, variable traces) compute their answers in JavaScript, so the numbers are exact.
- I read through all 120 or so Round 4 questions and a sample of about 25 more from Rounds 2 and 3, and all lesson facts.

## Not verified
- Facts that come from outside the course and should be double-checked by a person: the 1947 moth in a computer logbook (t18), "24 frames each second in cinemas" (t14), tally-marked bones "over 20,000 years old" (t13, worded as "may be"), "desktop publishing" name from the 1980s and hand-set metal type "over 500 years ago" (t16).
- Standard codes cited: CSTA 1A-DA-06/07, 1A-AP-09, 1A-AP-13, 1A-CS-02/03, 1A-IC-17/18. I used them as the gap report lists them and put a plain description beside each; check the exact wording against the CSTA document if needed.
- No class (`teach`), `episode` or `watch` was written for the new topics (the checker only warns).
- Pictograms use circles in SVG; they were not looked at in a browser.
- `npm run verify:school` for g2-science map overlay shows an error that belongs to another agent's work (label over 22 characters), not to this course.
