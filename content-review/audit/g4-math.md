# g4-math: non-lecture defects (report only, public/school not edited)

Scan: every `practice`, `check`, `levels[].practice` question (stem, options, hint, solution vs `table` / `figure`), plus `episode`, `story`, `watch`. Questions that say "the graph / table / L-shape" all carry a `table` or `figure`, so those are fine.

## Hints that point at a table the child cannot see
- t23 levels[1].practice[3] (hint): "Use the table, or Euler's rule." The stem ("How many edges does a hexagonal prism have?") has no table. Fix: add the faces/edges/vertices table as the question `table`, or change the hint to "Use F + V - E = 2, or count the edges of the two hexagons plus the sides."
- t23 levels[1].practice[19] and [20] (hint): "Compare the numbers with the table in the lesson." The table is not on the question screen. Fix: attach the table (Solid | Faces | Edges | Vertices) as `table`, or reword the hint.
- t23 levels[2].practice[0], [2], [3], [4] (hint): "Check each pair of numbers against the table." Same defect. Same fix.

## Episode lines that point at a picture that is not shown
- t07 episode[5] (Hoot): "Is that fair? Look at the sizes of the slices." Nothing on the board shows the two plates or slices (episode[3] board is only "4 out of 6"). Fix: add a `show` (e.g. emoji of two plates with labelled slices) or reword to say the slices are the same size.
- t08 episode[7] (Mali): "But look at those jugs..." No jug is shown. Fix: add an emoji `show` (jugs, label "5/6 of a litre") or drop "look at those jugs".
- t14 episode[9] (Mali): "Let's draw the water heights as a line graph." No graph or data follows. Low priority; fix by adding a table of tide heights as `show`.

## Not defects (checked)
t02 episode[8] "Look at the back" is followed by the MCMXC board. t12 episode[2], t13 episode[3] and t22 episode[8] carry a `show`. t25 practice[11] gives its data in the stem.
