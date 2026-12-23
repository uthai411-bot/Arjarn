# g2-science: non-lecture defects (public/school/g2-science.json)

Scanned all 27 topics: practice, check, levels[].practice (L2-L4), lesson, episode, story hook/ending, watch. Every question that says "the table", "the map", "in the picture" has its `table` or `figure` (t09, t11, t12, t19-t22, t24-t27 tables; t23 map figures checked against the figure text). "Picture/stars/blocks" stems carry their numbers in the words. No hard defects found.

1. t23 episode[0]-[12] (and story.hook[0]-[1]) - "Look what fell out of the dino statue!", "The map has little pictures, a blue shape and a path.", "Which symbols? There are pictures everywhere!" The story is about a torn treasure map but no map is ever shown (no `show` on any episode line). Low severity (the narration describes it, nothing is asked about it). Fix: give episode[1] a `show` table map (a small grid with a blue shape, a path and a red X, no key).
2. t27 levels[2].practice[16]... (lv4[16]) "Why does a map have a key?" - copy of a t23 idea inside the engineering topic; not a pointing defect, only off-topic. Suggest replacing with an engineering question.
