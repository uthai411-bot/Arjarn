# UK maths review: g1-math (England Year 2) and g2-math (Year 3), BRIEF6

Reviewer role: England primary maths specialist (NC Y2/Y3, White Rose / NCETM mastery, Ofsted-style rigour). Report only; no course file was changed.
Findings file: `review-uk-math-g1-g2.json` (30 findings: 4 error, 26 improve).

## What was reviewed
- g1-math t15 to t21 and g2-math t15 to t21 (14 topics): goals, standard, lesson, practice, check, story, facts, episode, teach, watch.
- Questions checked: g1 7 x (8 + 2 + 75) = 595; g2 7 x (8 + 2 + 90) = 700; 1,295 in total. Every Round 2, 3 and 4 question was read, not just a sample, and every number/choice answer was re-derived by hand or with Node. All figure questions were checked by parsing the SVG (squares, bars, dots, crosses, arrow positions, ruler lengths) and comparing with the key: g1 t19, t20, t21; g2 t15, t19, t20, t21. All of them match except the three g1 t19 bar items below.
- An automatic pass confirmed every `check` expression equals its answer and that no choice question has duplicate options or a bad answer index.

## Verdict per course
- **g1-math: ready after fixes.** Maths is correct throughout. Three t19 bar-length questions cannot be answered from the picture (no unit marks) and must be redrawn; the rest are wording, duplicate-item and typing-load fixes.
- **g2-math: ready after fixes.** No wrong answers or wrong keys found in 700 questions. One visible template bug ("d parts" in three hints) must be fixed; the rest are polish (plurals, duplicates, read-aloud of fractions and blanks, typed-fraction matching).

## Top five strengths
1. Every key I checked is right, and the distractors are real misconceptions (10 + 2 = 102, counting marks not jumps, "adding" for outfits, "the first digit decides odd/even", 8 × 9 = 81, ฿4.7 for ฿4.07).
2. Concrete -> pictorial -> abstract is respected: ten frames, dot arrays, number lines with jumps, bar models, ruler figures, block diagrams; figures are drawn accurately to the numbers asked.
3. Worked examples and the "common mistake" tip in every lesson; teach check-ins use new numbers and the class lets the cartoon character make the typical error, then the teacher corrects it.
4. Round 2 -> 3 -> 4 ramp is real: recall, then two-step and find-the-mistake, then mixed review with earlier topics. Round 4 has many "who is right and why" items (good for UK reasoning/greater depth).
5. Episodes end on the open puzzle without giving the answer; watch questions can be answered from what was said; wellbeing "move" prompts are safe (clear space, gentle).

## Top five problems
1. g1 t19: three bar figures (t19-L3-p3, t19-L3-p4, t19-L4-p1) have no unit marks or numbers, so the answer cannot be read. Error.
2. g2 t19: three hints contain the unfilled placeholder "d parts" (t19-L3-p18 to p20). Error.
3. Typed True/False, yes/no and word answers for age 6-7 (g1 t17 has 11, t19 has 8, t21 about 15) cost marks for spelling; many should be two-option choices.
4. Read-aloud: fractions are spoken "3 over 4" instead of "three quarters"; blanks "___" are silent ("Find the missing number: times 4 equals 28"). Fixing `speakable()` in `src/lib/school/voice.ts` helps all grades.
5. Repeated items (same problem, new name) in Round 4, template plurals ("1 crosses", "1 blocks", "1 rulers"), and number-matching that accepts 6/8 or 0.75 for 3/4 where the skill is naming the denominator.

## Curriculum fit (England)
- g1 t15 to t21 are Year 1-2 NC items plus US Grade 1 standards; they fit Year 2 well. Counting to 120 and "teen numbers as ten and ones" are Year 1/US 1 items, correct as gap-closers, but they sit after t01 to t14 in the course order (see finding on structure).
- g2 t15 to t21: counting in 5s to 1,000, odd/even and arrays are Year 2/US 2 items taught in G2 (fine as gap-closers); 3, 4, 8 tables, money in £/p (here baht/satang), tenths by dividing by 10, scaled bar charts and pictograms and two-step data problems are Year 3 statutory items. Line plots (t21) and number-line addition for US 2.MD.6 are US-only; harmless and useful bridges.
- Terms used well: bar model, part-whole, number line, array, fact family, tenths, scaled bar chart, key. Missing or weak: "right angle" and "vertices" (g1 t20), "<, > =" with ruler measurement (g1 t19), "range" is introduced in teach only (not in the lesson terms).
- The CCSS Standards for Mathematical Practice are not named anywhere; the explain/critique items cover SMP 3 in practice.

## UK programme items still not covered by these new topics (existing t01 to t14 not reviewed)
- Y2: use a ruler/metre stick in cm and m, order lengths with < > =; line symmetry of 2-D shapes; the 3-D shape faces/edges/vertices link; number bonds to 20 as fluent recall (only make-ten partners are drilled); pictograms with scale 2/5/10 (only 1 block = 1 thing here).
- Y3: multiplying a 2-digit number by 1 digit (e.g. 13 x 4) with partitioning; scaling problems ("3 times as many"); fractions of a set beyond unit fractions (only in older topics); time (seconds, 12/24-hour, durations) and column-method links are in older topics only. Missing-number problems and correspondence problems are covered well by t17.

## What I could not check
- I did not play the topics in the app and did not hear the voice. Read-aloud comments come from reading `speakable()` in `src/lib/school/voice.ts` and from the text, not from listening.
- I could not hide the answer keys while solving: the question dump shows keys. I derived each answer myself and compared; I did not blind-test. Figure pixels were checked by script, not by eye in the app.
- g2 t17 number-line and bar-model figures: labels and answers were compared, but jump positions were not measured.
- Existing topics t01 to t14 of both courses, the story/quest maps and the quest/story scenes (`quest`) were outside this brief and not reviewed.
- The "UK teacher" view is my best professional judgement; no real class trial or Ofsted-style moderation was done.
