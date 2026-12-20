# US math review, G5 and G6 (US Grade 5 and Grade 6)

Reviewer role: US elementary/middle-school math teacher (CCSS-M, Standards for Mathematical Practice). Report only: no course or media file was changed. Findings are in `review-us-math-g5-g6.json` (95 items).

## What was reviewed

| Course | Topics | Questions solved by hand (no key) | Findings |
|---|---|---|---|
| g5-math (US Grade 5) | t15 to t24 (10 topics) | about 640 | 2 errors, 29 improve |
| g6-math (US Grade 6) | t19 to t33 (15 topics) | about 960 | 2 errors, 62 improve |

For every topic I read goals, standard, lesson, practice (13), check (2), the cartoon class (episode, teach, watch), story and facts. I solved all 25 questions of Round 4 and 12 or more from each of Rounds 2 and 3, including every figure, table and word-answer question. Separately a script checked every number question's `check` expression against `value`/`answer`, and parsed the SVGs (grid points, nets, protractor rays, line-plot dots, box plots, histograms, Venn counts, the rotation figure) against the stems and alt text. Every key I solved was correct, and every figure I parsed matched its stem.

## Verdicts

**g5-math: ready after fixes.** The arithmetic and the keys are sound. Two real defects: the g5 t21 story ("6 up and 3 across" lands on the same point, so Bit makes no mistake) and g5 t23 Round 4 items 1 and 2 (the stem and key contradict each other). The rest is teaching polish (US vocabulary, a few pictorial models missing, a few off-topic filler items).

**g6-math: ready after fixes, with more work than g5.** Two real defects: g6 t20 (Kaew says "8 zeros" for 150 000 000, which has 7, so the planted mistake vanishes) and g6 t28 Round 3 item 5 ("to 2 decimal places" but key 0.785). Beyond that, about 20 Round 4 items say "Show your working" above a single number box, several topics are above US Grade 6 (scientific notation, error intervals, cylinders, Pythagoras, scatter-plot association), and many topics have no figure questions.

## Top 5 strengths

1. Arithmetic is accurate everywhere: every key I solved matched, including long chains (compound interest, quartiles, MAD, surface areas).
2. Consistent, child-friendly structure: each episode ends on an open question without giving the answer, and the class gives a check-in with feedback after each idea.
3. A strong "estimate first, then check it makes sense" habit, and common-mistake lists that match real classroom errors (using the diameter in the circle area, adding instead of subtracting in Pythagoras, minutes in a speed formula).
4. Figures I parsed match their stems (grids, nets, protractors, line plots, box plots, histograms, Venn diagrams).
5. Safe and sensible contexts: the ladder rescue says "ask an adult", money contexts are concrete, and the classes keep "correlation is not causation" and "average is not the whole story" as explicit messages.

## Top 5 problems

1. Four genuine errors (g5 t21, g5 t23, g6 t20, g6 t28), all in text or stems, not in arithmetic.
2. "Show your working" on single-box questions (about 50 items, g6 t19 to t33 Round 4). The child cannot show anything, and the instruction misleads.
3. US vocabulary and grade placement: parentheses/exponents (PEMDAS), slope, standard form vs scientific notation, trapezoid, dilation, counterclockwise, vertical angles, same-side interior angles, "scatter plot/association". Several topics are above grade (error intervals, cylinders, Pythagoras, scientific notation, set notation).
4. Too few figure questions and pictorial models: no area model for decimals, no base-ten or fraction models, no figure at all in the parallel-line, rotation and Pythagoras questions, no double number line for unit rates, no triangular-prism net.
5. "Simplest form" and "simplify" are not enforced (numeric grading accepts any equivalent value), and some rounds hold filler items that do not match the topic (long divisions in a mental-math topic).

## US curriculum items still not covered (from what these topics show)

- 5.NBT.1 to 5.NBT.2 base-ten reasoning with place-value models and exponents of 10 as a pictorial idea; 5.NF.7 division with unit fractions is only in a "go further" box.
- 5.MD.3 to 5.MD.5 volume with unit cubes (counting cubes, packing), and 5.MD.1 conversions in the g5 topics I saw.
- 6.RP.3 double number lines and tape diagrams for ratios; 6.RP.3c percent as a rate with models.
- 6.NS.7 absolute value as distance (g6 t21) and 6.NS.8 distance on the coordinate plane; 6.G.1 area of triangles and polygons by decomposition; 6.G.4 nets of pyramids.
- 6.EE.9 (tables, equations and graphs of two related quantities) beyond the line-graph topic, and 6.SP.1 to 6.SP.2 (statistical questions, distribution shape), which have no lesson.
- The Standards for Mathematical Practice tasks (critique a worked answer is present; "construct and explain an argument" tasks are rare).

## What I could not check

TTS audio and video, in-app rendering of figures (I parsed SVG data only), the Thai interface, how a real child finds the difficulty, and rounds not sampled (Rounds 2 and 3 were sampled at 12 of 25 per topic).
