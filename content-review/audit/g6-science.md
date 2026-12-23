# g6-science: non-lecture audit (report only)

Scanned `practice`, `check`, `levels[].practice`, `lesson`, `episode`, `watch`, `story`, `teach` of all 28 topics for references to a passage, table, picture, graph or "this/above" that is not carried by the question or line. Almost every graph/table question states its values in the stem. Real defects only:

- **t15 episode[0]** "Look at this photo! My cousin is swimming at a beach in Australia." Episode lines have no `show`, so no photo appears. Fix: reword to "My cousin sent me a photo. She is swimming at a beach in Australia." or add a `show` emoji (for example the swimmer and sun).
- **t28 practice[9]** "On the filter graph the line of best fit reads 60% at 6 cm and 71% at 8 cm..." No filter graph is shown with the question. The values in the stem are enough to answer. Fix: drop "On the filter graph" and write "A line of best fit for a sand filter reads...".
- **t28 levels[2].practice[10]** "A student claims 'sand depth causes more dirt removal' from the scatter graph." No graph is shown, and the question is answerable without one. Fix: write "from a scatter graph of dirt removed against sand depth".
- **t12 levels[1].practice[8]** "Which graph line shows a runner going at the fastest speed?" The options are words ("the steepest straight line"), so it is answerable. The stem implies a graph with several lines. Fix: "On a distance-time graph, which line shows the fastest runner?".
- **t11 episode[11]** "Look at both sides at once. What do you notice?" It points at a tug-of-war scene that the episode only describes by narration. Minor. Fix: reword to "Think about both teams at once. What do you notice?"

No missing story, passage or table was found in `lesson`, `check` or `watch`. The `table` and `figure` fields on questions are used wherever a question needs one.
