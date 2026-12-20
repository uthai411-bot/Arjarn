# US maths review: g1-math (Grade 1) and g2-math (Grade 2), new topics t15-t21 in each

Reviewer role: elementary teacher, CCSS / CSTA lens (US). Findings are in `review-us-math-g1-g2.json` (43 findings: 6 errors, 37 improve).

## What I reviewed
- g1-math t15, t16, t17, t18, t19, t20, t21 and g2-math t15, t16, t17, t18, t19, t20, t21 (14 topics). For each: goals, standard, lesson, practice, check, story, facts, episode, teach, watch.
- Questions solved: all of Round 2, Round 3 and Round 4 in every topic. g1: 25 + 25 + 25 per topic (525 questions); g2: 30 + 30 + 30 per topic (630 questions). Total about 1,155 round questions, plus 8 practice and 2 check per topic (140). I checked the arithmetic with Node and by hand, and checked my answers against the keys (I read the stem first, then compared with the key line, so this was not a fully blind solve).
- Figures: I parsed the SVG of every figure that carries the answer and compared it with the key: g1 t20 (tile shapes: tiles, sides, corners, missing squares), g1 t21 (block-diagram columns), g2 t15 (arrays, grids), g2 t19 (arrow positions on number lines), g2 t20 (bar lengths on mm ruler), g2 t21 (line plots, bar charts, pictograms). All matched the keys. The g1 t19 length-bar figures are the exception (see problems).

## Verdict per course
- **g1-math: ready after fixes.** All answer keys I solved were right. Two things must be fixed before release: three t19 "units" questions whose figure has no unit marks, and one t15 "which number is wrong" item that has the same wrong-looking number twice. Also one two-correct-options choice in t16.
- **g2-math: ready after fixes.** All keys were right. Fix the ambiguous "3rd number you say" items in t17, the "1 rulers" stem in t20, and the "rubbers" wording in t16. The rest is fit and pedagogy.

## Top five strengths
1. Every key I checked is correct, including all figure-based items. The generated Round 4 questions are well mixed (find-the-mistake, tables, typed answers) and distractors come from real misconceptions (adding instead of multiplying outfits, 8 sides for a joined rectangle, 10 and 2 as 102, counting the label as a block).
2. Teach classes really teach: each has a worked beat, a misconception from a character (Beep, Dot, Ton) that the teacher corrects, and 5-6 check-ins with fresh numbers. The episodes pose the problem without giving the answer.
3. Strong coverage of the "counting the gaps, not the marks" idea (number lines), the shared side that is hidden inside a joined shape, and "read the key first" for scaled graphs.
4. Good local flavour (baht and satang, mango, papaya, octopus café), safe content and no personal-information requests.
5. Reading level is steady: short sentences, one idea per line, fact boxes that are true (Recorde 1557, honeycomb, coin thickness, baht as an old weight unit).

## Top five problems
1. g1 t19: "How many units longer is bar C than bar A?" (2 items) and a "laid end to end" total (Round 4) use bars with no unit marks; the answer is only in the alt text.
2. g1 t15 Round 4 "Which number is wrong?": "101, 104, 103, 104" has 104 twice (one right, one wrong).
3. g1 t16 Round 2: "Which split of 3 helps make ten with 9?" has two correct options ("1 and 2" and "2 and 1").
4. g2 t17 Round 4: "Count on in 5s from 215. Is the 3rd number you say odd or even?" is ambiguous (215 may count as the first number).
5. US fit: much of this runs a grade or two early for US children (times tables in Grade 1/2, decimal money, number-line fractions, scaled graphs), with only NC standards cited. UK terms (trapezium, block diagram, rubbers, maths) appear where the US uses trapezoid, bar/picture graph, erasers, math. No CCSS Standards for Mathematical Practice are named.

## Curriculum items a US programme expects at these grades that are not in t15-t21
(Not checked against t01-t14, which I did not read in full; the titles suggest several are there.)
- Grade 1: compare two 2-digit numbers with <, > and = symbols (1.NBT.3); add within 100 with place-value strategies (1.NBT.4); subtract multiples of 10 (1.NBT.6); telling time to the hour and half hour (1.MD.3, t10 probably); halves and quarters of shapes (1.G.3, t08 probably); properties of operations / commutative and associative with three addends (1.OA.3).
- Grade 2: write an even number as a sum of two equal addends (2.OA.3) (missing in t15); explain why add/subtract strategies work (2.NBT.9); fluently add and subtract within 20 mentally and within 100 (2.OA.2, 2.NBT.5); inches and feet as real measuring units (2.MD.1-4, only a side note in t20); a.m./p.m. (2.MD.7); recognising shapes by attributes (pentagon, hexagon, cube, 2.G.1); partition circles and rectangles into halves, thirds, fourths (2.G.3) before fractions on a number line.
- Both grades: no lesson or check-in asks children to explain or critique reasoning in words beyond "find the mistake" (CCSS MP3); most word problems are single-context; CSTA-style items do not apply to these maths courses.

## What I could not check
- I could not run the app, so I did not hear the text-to-speech voice (baht sign, decimals, [[3/4]] markup, "3 x 5 = 15" lines) or test whether typed answers are normalised (case, "T"/"yes", "฿6.83", "2/4").
- I did not review g1/g2 t01-t14 or the question banks outside Rounds 2-4, and I did not look at pictures of the SVG on a screen (I parsed them as data).
