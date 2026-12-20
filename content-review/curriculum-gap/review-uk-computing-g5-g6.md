# UK expert review: Computing, G5 (Year 6) and G6 (Year 7)

Reviewer role: experienced England primary and KS3 computing teacher (National Curriculum, Teach Computing, Switched on Computing).
Findings file: `review-uk-computing-g5-g6.json` (61 findings: 11 error, 50 improve). Report only; no course file was changed.

## What I reviewed
- g5-computing t15 to t23 and g6-computing t15 to t23 (18 new topics): goals, standard, lesson, practice, check, episode, teach, watch, story, facts.
- Question banks: about 260 practice and check questions read in full; Round 4 read in full (202 + 215); Rounds 2 and 3 read as a spread (every third question plus all with figures or tables, about 330 in all). Rounds 2 and 3 are therefore read at about 9 to 10 per topic, a little under the "12 each" asked for. To make up for it I ran scripts that re-solved whole families of questions (not only the ones I read): all 43 chart-figure items (drawn bars and points measured against the stated values), 59 search and sort items in g5 t19, 56 in g6 t17, 52 Caesar, packet and key items in g6 t20, and an arithmetic check of every worked solution in all 18 topics (about 1,300 questions). All other numeric keys I checked by hand or by that solution check.
- The spreadsheet, HTML and Boolean items were solved by hand or by reading generated tables; not every one was recomputed by script.

## Verdict per course
- **g5-computing: ready after fixes.** Content is mostly correct and well graded for Year 6. Needs 7 "error" fixes (a wrong formula example, three chart questions with the direction reversed, a story that gives the wrong cause for a bug, a fact error, a fan that switches on when cold, a non-typeable answer, a wrong caption fact), then the Round 4 refresh.
- **g6-computing: ready after fixes.** Four errors (a wrong list question stem, a wrong built-in-function fact, a garbled story line, a wrong frequency-analysis sentence). The bigger issue is overlap with Grade 5 (functions, spreadsheets, search and sort, sensors, copyright and accessibility are taught again with almost the same examples), so Year 7 does not feel like a step forward.

## Top five strengths
1. Worked examples are correct and traced step by step (binary search, bubble sort, Caesar cipher, nearest example, hysteresis); I found no wrong arithmetic in the lessons.
2. Real programming taught with the right words: parameter vs argument, return vs None, boundary testing, normal, boundary and erroneous data.
3. Misconceptions are named in a "Common mistakes" block in every lesson (binary search on an unsorted list, one bubble pass is not a sort, the padlock is not trust, h1 chosen for size).
4. Safety is consistent: no mains electricity, no opening cases, no personal details on pages, ask a trusted adult before publishing.
5. The cartoon classes teach with check-ins and traces rather than chatting, and episodes end on the puzzle without giving the answer.

## Top five problems
1. Question keys that contradict their stem or cannot be typed: three chart items ask "how many more points does Chai have" when Chai has fewer; "How many numbers are printed?" is keyed to the printed values; a print-time item has the key 33.333333333333336.
2. Wrong or loose facts: "hundreds of built-in functions" (about 70); captions "closed captions in the early 1970s"; "most common ciphertext letter is E"; HTML story blames a missing slash for tags showing on screen; the discount example uses a formula that gives the discount, not the new price.
3. Round 4 is not harder than Round 2 in most topics (the same two or three generated templates, plus the same "Go printed / x y swap / score if" mixed review copied into every topic). The ramp 2, 3, 4 is weak.
4. Grade 6 repeats Grade 5 (same stall, same readings 28, 31, 33, 29, same CC licences, same library hunt). Nothing wrong, but a child doing both courses sees the same lesson twice.
5. Practice outruns the lesson in places: untaught list methods (sort, index, +, *), nested loops and string loops in g6 t15; 3D coordinates in g5 t22; and a "fan on when below" template that contradicts the lesson's own bug example in g5 t21.

## Curriculum items still not covered (UK England)
- **Year 6 NC computing:** online safety beyond privacy (report, block, what to do when someone is unkind or a stranger messages); effective searching and judging a source (spiral from G4 only); drawing a chart or building a spreadsheet in real software (not deliverable on screen, acknowledged).
- **Year 6 programming:** Scratch or block-based procedures and variables (G5 jumps to Python def); selection and repetition in physical computing with MakeCode blocks (G5 t21 uses MicroPython only).
- **KS3 (Year 7):** networks LAN/WAN, hardware (router, switch), topologies; data representation (binary, text, images, sound) beyond earlier topics; programming with 2D lists and string handling; validation and simple error trapping; flowcharts and pseudocode for algorithms; computational thinking vocabulary (decomposition, pattern recognition, abstraction) as a stand-alone strand.
- **Both:** the "greater depth" strand (open problems, write your own program) is mostly absent; the practice is nearly all "predict the output", with almost no "write this line" questions.
- **Media creation** (Teach Computing painting, photo, audio, video) is a known not-deliverable-on-screen gap (see computing-gap.md).

## Biggest fix list (copy-paste fixes are in the JSON)
1. g5 t16: swap names in L2-p3, L2-p12, L4-p10. 2. g5 t22: change t22-L3-p23 to a whole number of minutes. 3. g5 t21: change "fan below" to "heater below". 4. g6 t15: p8 (the "How many numbers are printed?" item). 5. Fact fixes in g5 t18, g6 t16 (built-in functions), g5 t23 (captions). 6. g6 t20 lesson[7] frequency analysis wording. 7. g5 t15 lesson[11] discount formula. 8. g5 t17 ending (saved as .txt, not "closing slash"). 9. g6 t19 story ending.

## What I could not check
- I did not hear any audio or watch any cartoon; "read-aloud" comments come from the text only.
- I could not run Python or a spreadsheet; traces were done by hand and Node.
- I did not verify the accepted-answer matching rules (case, spaces); my comments about missing variants assume exact string matching after a trim.
- Date facts (VisiCalc 1979, ENIAC 1945, ARPANET 1969, Intel 4004 1971, Tim Berners-Lee 1991, CC 2002) are consistent with what I know; the closed-captions date in g5 t23 is the only one I flagged. I changed no course file.
