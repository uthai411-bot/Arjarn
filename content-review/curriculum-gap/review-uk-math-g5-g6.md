# UK maths review: G5 (Year 6) and G6 (Year 7), new topics

Reviewer role: experienced England primary/KS3 teacher. Report only, no course, media or source file was edited. Findings are in `review-uk-math-g5-g6.json` (77 entries).

## What was reviewed

- g5-math t15 to t24 (10 topics) and g6-math t19 to t33 (15 topics): goals, standard, lesson, practice, check, story, facts, class (episode, teach, watch) and the Round 2, 3, 4 banks.
- Questions read and solved independently (Node arithmetic; Python is not installed): about 720 of the 910 question slots in g5 and about 1020 of 1350 in g6 (every Round 4 item, at least 12 from each of Round 2 and Round 3, every practice and check item, every figure, table, word and non-integer item). About 200 g5 and 52 g6 number items were also re-evaluated mechanically from the stem. All 116 figures were loaded as images and the geometry of every box plot, histogram, Venn diagram, scatter graph, graph, protractor and line plot was checked against its figAlt.
- Not read line by line: the remaining Round 2 and 3 items (generated variants of the ones read; the auto-check found no stem/answer mismatch among those it could parse).
- Note: the course files were rewritten at 09:22 on 2026-12-20 while the review ran (question-bank figures repaired, some hints added). Content findings were re-checked against the new files; the figure finding reflects the state at 09:26.

## Verdicts

- **g5-math: ready after fixes.** Arithmetic and keys are right everywhere except 3 items. Must fix: t23-L4-p1/p2 (protractor ray at 90 degrees, stem says the child misread it, solution is nonsense), t24-L2-p7 (two modes, 1/2 and 1 both have 3 Xs, only 1/2 is a key), t24-L3-p24 (option "6.800000000000001"), and the 5 lesson figures that do not display. 4 errors, 16 improvements.
- **g6-math: ready after fixes.** No wrong key found in the roughly 1020 items solved. Must fix: the 12 lesson figures that do not display, and t29-L4-p21..p23 (a triangle "in a diagram" with no diagram). 2 errors, 55 improvements, mostly polish: raw floats in solutions, "Show your working" in typed-number boxes, near-duplicate items, hint that gives the answer (t22-p11, t29-L3-p24).

## Top 5 strengths

1. Mathematical accuracy: every key, accepted-answer list and figure value agreed with independent calculation outside the items listed above.
2. The story, episode and class share one puzzle and the episode ends on the question without giving the answer (pizza value, ladder, marble spread, lollies and sunburn are all good hooks with a built-in misconception for the parrot or Kaew to voice).
3. Distractors are mostly real misconceptions (adding instead of subtracting squares, using the diameter in pi r squared, area scaled by k, co-interior treated as equal, Q1 minus Q3).
4. Child safety is handled well: the ladder rescue says "only a grown-up climbs a real ladder", the 3-4-5 rope is "made with a grown-up", the topics never ask for personal data.
5. Good UK fit in most topics: bar-plot style figures, F/Z/C shapes, co-interior, hypotenuse, "interpolation / extrapolation", "correlation is not causation", capacity in mL and litres, map scales 1 : 25 000 and 1 : 50 000.

## Top 5 problems

1. 17 lesson-block figures (5 g5, 12 g6) are invalid XML (repeated font-size, fill, text-anchor on one tag) and show as broken images; at the start of the review 102 of 116 failed. Question figures were fixed during the review; lesson figures remain.
2. Raw floating-point text reaches children: "n = 11.3333333333", "0.333333333333 hours", "70.771408351", option "6.800000000000001" (17 places across g5 t24 and g6 t21, t22, t25, t28).
3. Pictures missing where UK teaching is pictorial: g6 t29 (none of 90 parallel-lines questions has a diagram), t30, t31, t28 class, t25 and t22; g5 t21 and t22 classes never show a grid or a net.
4. Typed-number boxes cannot take "Show your working" (about 70 items in g6, most in t33, t32, t27, t31, t26) and many items repeat the same template 3 to 6 times in one round (t30, t32, t33, t26).
5. Curriculum fit drift: MAD (US only), error intervals and simple-interest formula, Pythagoras and quartiles are above Year 7; the quartile method is not stated and differs from the (n + 1) / 4 rule; |A| set notation instead of n(A); "line plot", "mantissa" and 22/7 are not the UK words or methods; reflection and translation are claimed as known (last taught in G4 t13).

## UK-expected items still uncovered in these topics

- G5 (Year 6): translation and reflection of shapes in all four quadrants; drawing angles and shapes with a protractor (declared not deliverable on screen; reading only); bar model problems for ratio and proportion in t15 to t24; median is KS3 so its absence is fine; negative numbers in context were not seen in t15 to t24 (check t01 to t14).
- G6 (Year 7): reflection, translation and enlargement about a centre other than the origin (and negative scale factors); plotting graphs from a table of values; stem-and-leaf diagrams, pie charts, grouped frequency tables with estimated mean; answers in terms of pi and use of the calculator pi key; Pythagoras with non-whole answers (rounded to 1 d.p.); constructing and measuring with ruler, compasses and protractor (declared not on screen); picture-pattern nth term; speed-distance-time triangle and bar model or double number line for rates and proportion.

## What could not be checked

Whether the pace and difficulty suit real children (no pupils involved); how the voice sounds (read-aloud risk was judged from `voice.ts` rules, not heard); the app pages themselves (figures were tested by loading them as images, not by opening each lesson in the app); the Thai-language side (outside this review).
