# Coverage report: g3-computing (G3 = England Y4 = US Grade 3)

Nine new topics in three new units appended to the course (u6 to u8, topics t15 to t23). Existing topics t01 to t14 are untouched. Map overlay `public/school/map/g3-computing.json` has the new units and topics with prerequisites.

## Gap item -> new topic

| Gap item (computing-gap.md G3, Top-10, brief list) | New topic | Status |
|---|---|---|
| US 1B-AP-09 variables (G3 variables in the brief) | t15 Variables: a box with a name | Closed. Set, change by, counters in loops, initialising, clear names |
| UK "repetition in games" only touched | t15 (variable counters in loops) and t16 (loops that call procedures) | Closed on screen |
| UK "no procedures"; US 1B-AP-11/12 modularity and remixing | t16 My own blocks: procedures | Closed. Define and call, decomposition, fix in one place, remix with credit, inputs as go-further |
| US 1B-AP-08 compare and refine algorithms | t17 Which algorithm is better? | Closed. Step counting, worst case, halving search vs one-by-one, refining |
| UK Y4 media: audio production | t18 Sound: record, edit and mix | Idea, tools and arithmetic of editing covered. Actual recording and editing in a real editor: not deliverable on screen (needs a microphone and an editing program) |
| UK Y4 media: photo editing | t19 Photos: pixels and picture editing | Pixels, crop, rotate, brightness, resize, honesty and sharing safely covered. Using a real photo editor: not deliverable on screen |
| UK email and communication services | t20 Email and messages | Closed. Parts of an email, Reply vs Reply all, manners, spam and tricks, chat and video call safety. Sending a real email: not deliverable on screen |
| US 1B-DA-06/07 visualise data, find patterns, cause and effect; IT toolkit (G2 pictograms carried on) | t21 Charts, patterns and cause and effect | Closed on screen. Making a chart in a real spreadsheet: not deliverable on screen (spreadsheet cells and formulas taught as go-further) |
| US 1B-CS-01/02 devices as a system; Top-10 #9 troubleshooting and the system model | t22 Computers as systems: hardware, software and fixing problems | Closed. Input, processor, memory, storage, output, operating system, troubleshooting plan |
| US 1B-CS-03 troubleshooting simple problems | t22 | Closed on screen. Hands-on fixing of a real device: not deliverable on screen |
| US 1B-IC-18 to 21 (technologies that changed the world, accessibility, diverse views, ownership, Creative Commons); Top-10 #10 computing and society | t23 Computing and people: fair, open and respectful | Closed. Benefit and problem, accessibility, credit and permission, Creative Commons, testing with different people |
| Brief: IT toolkit G3 "audio and sound, email and communication" | t18, t20 | Closed |
| Brief: abstraction and modelling (G4-G6) | not in G3 scope | n/a |
| Physical computing and micro:bit (Top-10 #7) | not a G3 gap item | Not deliverable on screen (needs a device) |
| Debugging, networks, search (already covered in t08 to t14) | not changed | n/a |

## Counts

| | |
|---|---|
| New topics | 9 (u6: t15-t17, u7: t18-t20, u8: t21-t23) |
| Lesson blocks per topic | 11 to 12 |
| Lesson words (as counted by me, all blocks) | t15 648, t16 636, t17 605, t18 579, t19 580, t20 581, t21 600, t22 604, t23 677 = 5510 |
| Practice questions | 12 per topic, 108 in all (kinds mixed) |
| Check questions | 2 per topic, 18 in all |
| Round 2 questions | 197 (about 22 per topic) |
| Round 3 questions | 194 (about 21 per topic) |
| Round 4 questions | 190 (about 21 per topic); every choice has 4 options; typed answers are more than half in every topic |
| Total new questions | 707 |
| Hours (node scripts/school-hours.mjs 3) | course computing 22.1 h (before the new topics the gap report puts G3 at about 10.3 to 13 h); grade total 117.8 h, of which base 31.4 h and rounds 86.4 h |

Note: the Round 2 to 4 sets are 20 to 23 questions each, a little under the 25 target but inside the 15-30 the checker accepts. Stems for generated questions carry their numbers, so no stem repeats.

## Not deliverable on screen

- Recording real sound, editing in a real audio program.
- Editing a real photo in a photo program.
- Sending a real email, joining a real video call.
- Building a real chart in a spreadsheet.
- Opening up or fixing a real device.

For each of these the topic teaches the idea, the tools and the safe way to do it, and practises it with questions (counting lengths and sizes, choosing the right edit, tracing, choosing the safe action).

## Check

- `npm run -s verify:school -- g3-computing` prints `✓ g3-computing: 23 topics` (only "no class yet" warnings for the new topics: teach, episode and watch are not required here).
- Map: no error for g3-computing (the map check lists an error in g2-science, which is not mine).
- Reread about 10% of the new questions (70 of 707) for correctness and wording, and every fact in the lessons and facts lists.
- Facts to double-check by a human, because I could not look them up here: first digital picture 1957, 176 by 176 pixels (Kirsch); first email 1971 with the @ sign (Tomlinson); Ada Lovelace's notes of 1843; the Web proposed 1989 (Berners-Lee); Nightingale's coloured charts 1850s; CD audio measured 44,100 times a second; halving search worst cases (7 -> 3, 15 -> 4, 31 -> 5, 63 -> 6, 100 -> 7, 1000 -> 10, one million -> 20).
- CSTA codes cited: 1B-AP-08, 1B-AP-09, 1B-AP-11, 1B-AP-12, 1B-DA-06, 1B-DA-07, 1B-CS-01 to 03, 1B-IC-18 to 21 (the last group is described, not quoted).
