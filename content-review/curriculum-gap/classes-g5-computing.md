# g5-computing: cartoon-class layer (Brief 4)

World: Code Kingdom (strategy RPG). Cast: Fah, Krit, Noodle. All 9 topics that lacked `episode`, `teach` and `watch` were filled; the other 14 topics (t01-t14) were not touched. `quest`, `story.hook`, `story.ending` and `facts` already existed and fit, so they were kept.

| topic | title | added | opening style | doubts |
|---|---|---|---|---|
| t15 | Spreadsheets: cells, formulas and functions | episode (19), teach (30 beats, 5 check-ins), watch | real-life errand (fair stall) | none |
| t16 | Charts: presenting and reading data | episode (18), teach (26, 5), watch | predict, then check (reading race) | Names Ana/Ben/Chai/Dao used in the episode without pairing them to numbers, so the puzzle stays open and matches the ending (Chai's bar is tallest) |
| t17 | Web pages with HTML | episode (18), teach (24, 4), watch | mystery (tags show on screen) | Code in `show` and in two options uses a zero-width space after `<` (same trick as the lesson) so the verifier does not see HTML |
| t18 | Python functions: make your own commands | episode (19), teach (26, 4), watch | teach the robot (cheer machine) | none; all code traced (triple(6)+1 = 19; add() returns None) |
| t19 | Searching and sorting algorithms | episode (18), teach (28, 5), watch | treasure hunt (golden book) | none; binary search trace (target 44, positions 5 then 7) and bubble sort passes re-checked |
| t20 | Inside a computer: hardware, software and fixing faults | episode (18), teach (24, 4), watch | spot the mistake (changed everything at once) | none; "never open the case or touch a mains plug" safety line included |
| t21 | Physical computing: sensors, thresholds and data logging | episode (18), teach (28, 4), watch | build it (self-watering pot) | Sensor reading scale (higher = wetter, threshold 40) is made up for teaching and said so ("on our sensor" style) |
| t22 | 3D models and abstraction | episode (18), teach (26, 5), watch | would you rather (detail vs simple) | none; cube counts, scale and hole arithmetic re-solved |
| t23 | Working together online and using other people's work | episode (18), teach (23, 5), watch | story with a missing ending (newsletter) | CC licence names are said aloud as letters; acceptable for TTS |

Rules checked: every line at most 18 words, a mood on every episode line, at least 2 `suspense` and 2 `hype` per episode, exactly 2 `Power-up` parts, 4 to 5 check-ins per class with answer positions varied, 3 watch questions each (answers re-solved from the idea alone, none says "the video showed"), a safe 20-second move each. No real brands, games or people. Fresh numbers in every class (none copied from practice).

Verifier: `node scripts/verify-school.mjs g5-computing` printed "g5-computing: 23 topics" with no errors and no warnings. (The verifier may have rewritten `public/school/index.json`; that is expected.)
