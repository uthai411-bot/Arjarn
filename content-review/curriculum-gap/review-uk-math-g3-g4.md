# UK primary maths review: g3-math (Year 4) and g4-math (Year 5)

Reviewer role: experienced UK KS2 teacher (NC, White Rose / NCETM, bar model, column method, MTC). Date of review: 2026-12-20. Report only; no course file was changed.

## What was reviewed
- g3-math, 9 topics: t15, t16, t17, t18, t19, t20, t21, t22, t23. Roughly 540 questions solved by me: all of the practice and check sets, all 25 Round 4 questions per topic, about half of Rounds 2 and 3, and every one of the 58 line-plot figure questions in t23 (answers re-derived from the drawn Xs).
- g4-math, 11 topics: t15 to t25. Roughly 750 questions solved: the same coverage per topic, and every figure question in t25 (42 line plots re-derived from the drawing).
- For every topic I also read goals, standard, lesson, story, facts, episode, teach (with the ASK check-ins) and watch.
- Machine checks over all questions: every `check` expression equals the stored answer, no option index out of range, no duplicate options, no choice question with fewer than 3 options. I also tested all figure SVGs for repeated attributes.
- Findings: 44 (g3-math 5 error and 12 improve; g4-math 7 error and 20 improve). See review-uk-math-g3-g4.json.

## Verdict
- g3-math: ready after fixes. Arithmetic and the times-table / MTC content are sound. Fix the two "could be its area" questions (t18-L4-p24 and p25), the two "closer to 0 or 1" questions where the answer is exactly halfway (t21-L3-p17 and p18), and the six lesson figures that have repeated SVG attributes.
- g4-math: ready after fixes. No wrong arithmetic in any topic. Fix t25-p4 (the stem contradicts the figure), the unit-spelling bug in four t25 questions ("1 inche", "2 metre"), the false equation "2 = 0.20" in t16-L2-p7, and three lesson figures with repeated SVG attributes.

## Top five strengths
1. Content is correct and well sequenced: the worked examples, tables and tips are accurate, and the Round 2 to 4 questions give a real range of difficulty.
2. UK fit is strong where it matters: the MTC format and 12 times table (g3 t15), imperial/metric equivalences and the UK pint (g4 t21), regular and irregular polygons and rectangle properties (g4 t24), and scaling and rates (g4 t20) follow NC Y4 and Y5 closely.
3. Misconception-based wrong answers and "spot the mistake" items appear everywhere (adding instead of scaling, 3 faces instead of 6, a rectangle has 4 lines of symmetry). The teach scripts let a character make the mistake first.
4. Word problems use baht, real Thai markets, boats and mangoes, which fits the children and does not look imported.
5. Figures match the numbers in the stems in all the line-plot, array, L-shape, jug and cube questions I re-derived (one exception, g4 t25-p4).

## Top five problems
1. SVG figures with a repeated attribute in a `<text>` tag (9 lesson figures). Figures load as `<img>` of an SVG data URI, which parses as strict XML, so the picture probably does not draw. I could not test this in a browser.
2. Questions with no single correct answer or with a wrong claim: g3 t18-L4-p24/p25, g3 t21-L3-p17/p18, g4 t25-p4, g4 t16-L2-p7.
3. Generated-text bugs that a child will see: "1 inche", "2 metre long", "0 metre long" (g4 t25), "2th mark" (g3 t21), "1 tins / 1 pieces / 1 jumps" (g3 t18, t21), "a equilateral" (g4 t24).
4. Near-duplicate questions, where only the name or letter changes (g3 t16-L4-p1/p3, t17-L4-p9/p10; g4 t22-L4-p18/p19, t19 three "yes" answers in a row), and many Round 2 to 4 solutions that only repeat the arithmetic ("10 × 6 = 60") instead of showing a method.
5. Topics that go beyond the UK year group without saying so: Euler's formula in the g4 t23 rounds, decimals times whole numbers in the g4 t16 rounds before t17, and multiplying a two-digit number by 9 in g3 t15 Round 3.

## UK curriculum items still not covered in these topics
- Year 4: bar charts, pictograms, tables and time graphs (the course teaches only line plots); the formal written column method for 3-digit by 1-digit multiplication and short division (checked only as far as the t17 area model); Roman numerals to 100 (assumed to be in an earlier topic, not checked); telling time on 12- and 24-hour clocks (not in this band).
- Year 5: angles at a point, on a straight line and the 360 degree rule, and measuring and drawing angles with a protractor; reflection and translation of shapes on a coordinate grid; converting between 12- and 24-hour times; prime numbers, square and cube numbers (not seen in t15 to t25); mean average is correctly left for Year 6.

## What I could not check
- No browser test: I did not see any figure drawn, so the claim that repeated SVG attributes break the picture rests on XML rules, not on a screenshot. Figure checks are from the SVG numbers, not by eye.
- Text-to-speech: I could not hear the voices. I found that the text cleaner removes `**` and keeps `[[a/b]]` as "a/b", but I did not check how the voice reads "3/4", "฿14.75", "×" or "=". The audio files were not compared with the lesson text.
- Rounds 2 and 3 were sampled (every second question, plus every figure, word and number-answer question), not read in full; Round 4 was read in full.
- Some Python-style `check` expressions (Fraction, round) could not run in JavaScript and were checked by hand.
- The course files were being edited while I worked (changed at 09:22 on 2026-12-20). Findings refer to the files as they stood at about 09:23. The duplicate-attribute problem in practice figures had already been fixed by then.
