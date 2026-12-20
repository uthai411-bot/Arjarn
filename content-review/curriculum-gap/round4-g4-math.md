# Round 4 harder pass: g4-math, g5-math, g6-math

Only `levels[2].practice` was edited. Question counts and ids are unchanged. `verify:school` passes for all three courses
and `verify-spoken` reports 0 errors.

Pattern found: in these courses the first ~10 Round 4 questions were already multi-step, so they were kept. The weak ones
were the later questions: near-identical copies of an earlier question with new numbers, off-topic review fillers (the same
"charity raises baht", "lift goes down floors", "minibuses needed" stems repeated in many topics) and one-step recall.
Those were replaced with new on-topic challenges. Roughly half of each Round 4 stays one- or two-step.

| Course | Topics rewritten | Questions changed |
|---|---|---|
| g4-math | 25 / 25 | 104 / 513 |
| g5-math | 24 / 24 | 96 / 480 |
| g6-math | 33 / 33 | 132 / 681 |

## Kinds of challenge added
- Multi-step word problems with a small trap (units, extra information, order of steps, leftover or "whole items only").
- Working backwards (undo operations, find the original price or number, find a missing mean or term).
- Spot the error and give the correct value; "which statement is true" with a reason built into the options.
- Combining the topic with an earlier skill: ratio with fractions, percentages with money, mean with totals, areas with costs,
  Pythagoras with area, standard form with ratio.
- Comparing options by reasoning (best buy, which rule fits, which is NOT equivalent, closest estimate).
- Grade 6: inverse proportion with worker-days, circles with paths and semicircles, prisms and cylinders from volume,
  exterior and interior angles with algebra, quartile and MAD reasoning, extrapolation and Venn counting.

## Left alone
- Round 4 questions that already used figures or tables (their SVGs and data were not touched).
- The first ~10 questions of each topic, which were already two-step or "spot the mistake" style.
- Lessons, practice, check, Round 2 and 3, episodes, ids.

## Notes
- A few stems were reworded where the verifier flagged a duplicate stem in another round or topic.
- Answers were computed by a `check` expression that the build script evaluated before writing.
