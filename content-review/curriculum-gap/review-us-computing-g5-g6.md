# US review: computing, g5-computing and g6-computing (Round 5-6 topics t15-t23)

Reviewer role: US elementary and middle-school computing teacher (CCSS math fit, CSTA K-12 CS standards). Report only; no course file was changed. Findings are in `review-us-computing-g5-g6.json` (58 findings).

## What was reviewed
- 18 topics: g5-computing t15-t23 and g6-computing t15-t23. For each: goals, standard, lesson, practice (12), check (2), story, facts, episode, teach (all ask check-ins), watch (3 questions), and the Round 2, 3 and 4 banks.
- About 1,200 questions read and solved independently (all practice and check items; all of Round 4; Rounds 2 and 3 all or about half each, including every figure, table, number and word-answer item). About 320 of these were also machine-checked in Node (binary and linear search counts, bubble-sort passes, Boolean tables, spreadsheet totals and COUNTIF/IF, Caesar shifts, packet counts, sensor loops, nearest-example distances, accuracy percentages, bar and line values in figures): 0 answer-key errors in those.
- Counts by severity: g5-computing 4 error, 27 improve; g6-computing 2 error, 25 improve.

## Verdict
- g5-computing: READY AFTER FIXES. Four real errors (a false-premise question template in t16, a wrong fact in t18, an ambiguous keyed answer in t20, a floating-point answer in t22). All arithmetic and trace answers checked are correct.
- g6-computing: READY AFTER FIXES. Two real errors (a stem that does not match its answer key in t15, a wrong fact in t16). Everything else computed correctly; the rest is wording, standards labels and variety.

## Top five strengths
1. Answer keys are very reliable: no wrong number, trace, truth-table count, cipher or distance was found in about 320 machine-checked and the hand-solved items.
2. Pedagogy is sound: worked examples, "common mistakes" tips, boundary testing (above versus at least), "find the mistake" items and check-ins in the teach beats that give a hint on a wrong answer without giving away the key.
3. Strong US-relevant content in Grade 6: bias and fairness, accuracy by group, Creative Commons attribution, alt text and contrast, troubleshooting one change at a time, hysteresis, public-key versus the padlock.
4. Child safety is handled well: do not post address, phone or school with a full name; ask a trusted adult before publishing; do not give chatbots personal information; "never open mains equipment".
5. Local fit and clarity: baht, Thai-friendly names, skytrain maps and fair stalls; lesson text is plain and mostly read-aloud friendly; figures match their stems.

## Top five problems
1. Wrong or mismatched answer keys: g5 t16 ("how many more" asked about the child who has fewer), g5 t20 (hardware or software has two defensible answers), g5 t22 (33.333333333333336), g6 t15 (stem asks how many, key is the values).
2. Two wrong facts: "hundreds of built-in functions" in Python (about 70), in g5 t18 and g6 t16.
3. Wrong cast in the wrong grade (Mali, Ton in Grade 5 t15, t19, t21, t23) and CSTA labels that do not match the code (2-AP-12/11, 2-AP-17/14, 2-AP-18/17, 2-IC-23/2-AP-16).
4. Rounds are templated and Round 4 is often not harder than Round 2 or 3, with unrelated mixed-review items; some items test things not yet taught (3D coordinates in g5 t22; sort(), slicing and list.index() in g6 t15).
5. Read-aloud and grammar defects that TTS will speak: "2th item" (9 places), "a input/output", "It is a actuator", "1 readings", "4 500 bytes", the snack named "Pie" beside pie charts; UK spelling (colour, licence, artefact, pupil) in a US edition.

## US-expected items not covered or thin
- Hands-on build and run: no block-to-text bridge (Scratch to Python), no real HTML file or micro:bit exercise (CSTA 2-AP-13 to 2-AP-17 practice with a running program).
- Cybersecurity habits: passwords, phishing, two-step sign-in (CSTA 2-NI-05); privacy settings and what is safe to post (2-IC-23).
- Flowcharts and pseudocode (2-AP-10); using test cases and a project timeline in a team (2-AP-17, 2-AP-18).
- Cyberbullying, respectful online behavior and digital citizenship scenarios.
- Fair use for school work in US law; data collection by apps and sensors (2-DA-07, 2-DA-08 beyond spreadsheets); misleading graphs.
- Open-ended "claim, evidence, reasoning" writing tasks; every item is auto-marked.

## What could not be checked
- Audio, video and cartoon playback were not reviewed: only the text (episode, teach, watch, story, facts) was read. TTS pronunciation was judged from the text only.
- Figure SVGs were checked by their numbers and text (bar and line values matched the answers), not by looking at the rendered images.
- Rounds 2 and 3 were read in full for g6 and about half for g5; any template flaw in the unread half will be repeated by the same generator.
- CSTA code numbers are from memory of the CSTA 2017 document; please verify against the official list before editing the standard strings.
